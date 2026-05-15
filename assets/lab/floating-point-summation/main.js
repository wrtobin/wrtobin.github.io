import { formatDuration, formatNumber, loadJsonIfExists, setStatus, updateResultFields } from "../../js/lab/lab-common.js";

const moduleCache = new Map();

function generateData(count, distribution) {
  const values = [];

  if (distribution === "cancellation") {
    const pattern = [1e16, 1, -1e16, 1];
    for (let index = 0; index < count; index += 1) {
      values.push(pattern[index % pattern.length]);
    }
    return values;
  }

  if (distribution === "harmonic") {
    for (let index = 0; index < count; index += 1) {
      const sign = index % 2 === 0 ? 1 : -1;
      values.push(sign / (index + 1));
    }
    return values;
  }

  for (let index = 0; index < count; index += 1) {
    values.push(1 + (((index % 17) - 8) * 1e-10));
  }
  return values;
}

function naiveSum(values) {
  let total = 0;
  for (const value of values) {
    total += value;
  }
  return total;
}

function kahanSum(values) {
  let total = 0;
  let compensation = 0;

  for (const value of values) {
    const adjusted = value - compensation;
    const nextTotal = total + adjusted;
    compensation = (nextTotal - total) - adjusted;
    total = nextTotal;
  }

  return total;
}

function pairwiseSum(values) {
  if (values.length === 0) {
    return 0;
  }

  let working = values.slice();
  while (working.length > 1) {
    const next = [];
    for (let index = 0; index < working.length; index += 2) {
      if (index + 1 < working.length) {
        next.push(working[index] + working[index + 1]);
      } else {
        next.push(working[index]);
      }
    }
    working = next;
  }

  return working[0];
}

function referenceSum(values) {
  return kahanSum(values.slice().sort((left, right) => Math.abs(left) - Math.abs(right)));
}

function resolveArtifactUrl(metadataUrl, artifactPath) {
  return new URL(artifactPath, window.location.origin + metadataUrl).toString();
}

async function loadWasmModule(metadataUrl) {
  if (!moduleCache.has(metadataUrl)) {
    moduleCache.set(metadataUrl, (async () => {
      const metadata = await loadJsonIfExists(metadataUrl);
      if (!metadata || !metadata.artifacts || !metadata.artifacts.js) {
        return { metadata, module: null, error: new Error("metadata missing or incomplete") };
      }

      try {
        const scriptUrl = resolveArtifactUrl(metadataUrl, metadata.artifacts.js);
        const imported = await import(scriptUrl);
        const factory = imported.default;
        if (typeof factory !== "function") {
          throw new Error("Emscripten module factory export was not found");
        }
        const module = await factory();
        return { metadata, module, error: null };
      } catch (error) {
        return { metadata, module: null, error };
      }
    })());
  }

  return moduleCache.get(metadataUrl);
}

function getFloat64Heap(module) {
  if (module.HEAPF64 && typeof module.HEAPF64.set === "function") {
    return module.HEAPF64;
  }

  throw new Error("compiled artifact is missing the HEAPF64 runtime export; rebuild with scripts/lab/build-experiment.sh floating-point-summation");
}

function runWasmMethod(module, method, values) {
  const symbolMap = {
    naive: "_naive_sum",
    pairwise: "_pairwise_sum",
    kahan: "_kahan_sum",
  };

  const symbol = symbolMap[method];
  if (!symbol || typeof module[symbol] !== "function") {
    throw new Error(`missing export for ${method}`);
  }

  const valueBuffer = new Float64Array(values);
  const byteLength = valueBuffer.length * Float64Array.BYTES_PER_ELEMENT;
  const pointer = module._malloc(byteLength);
  const heapF64 = getFloat64Heap(module);

  try {
    heapF64.set(valueBuffer, pointer / Float64Array.BYTES_PER_ELEMENT);
    return module[symbol](pointer, valueBuffer.length);
  } finally {
    module._free(pointer);
  }
}

function runFallback(method, values) {
  if (method === "naive") {
    return naiveSum(values);
  }
  if (method === "pairwise") {
    return pairwiseSum(values);
  }
  return kahanSum(values);
}

async function runDemo(container) {
  const count = Number(container.querySelector("[data-sample-count]").value);
  const distribution = container.querySelector("[data-distribution]").value;
  const method = container.querySelector("[data-method]").value;
  const statusNode = container.querySelector("[data-status]");
  const metadataUrl = container.dataset.metadataUrl;
  const values = generateData(count, distribution);
  const reference = referenceSum(values);

  setStatus(statusNode, "Preparing runtime assets…");

  let engine = "JavaScript fallback";
  let result;
  let runtimeMs;

  const { metadata, module, error } = await loadWasmModule(metadataUrl);
  const startedAt = performance.now();

  if (module) {
    result = runWasmMethod(module, method, values);
    runtimeMs = performance.now() - startedAt;
    engine = `WebAssembly via Emscripten (${metadata.runtime || "direct-wasm"})`;
    setStatus(statusNode, `Using built Wasm artifact for ${metadata.name || "the selected demo"}.`);
  } else {
    result = runFallback(method, values);
    runtimeMs = performance.now() - startedAt;
    const detail = error ? error.message : "artifact unavailable";
    setStatus(statusNode, `Built artifact not available, using JavaScript fallback instead: ${detail}.`, "warn");
  }

  updateResultFields(container, {
    engine,
    result: formatNumber(result),
    reference: formatNumber(reference),
    error: formatNumber(Math.abs(result - reference)),
    runtime: formatDuration(runtimeMs),
  });
}

function initializeDemo(container) {
  container.querySelector("[data-run-demo]").addEventListener("click", () => {
    void runDemo(container).catch((error) => {
      setStatus(container.querySelector("[data-status]"), `Unable to run demo: ${error.message}`, "error");
    });
  });
}

for (const container of document.querySelectorAll("[data-cxx-wasm-demo]")) {
  initializeDemo(container);
}
