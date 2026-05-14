import { formatDuration, formatNumber, setStatus, updateResultFields } from "./lab-common.js";

let pyodideScriptPromise;
let pyodideRuntimePromise;

function loadScriptOnce(url) {
  if (!pyodideScriptPromise) {
    pyodideScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = url;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Unable to load ${url}`));
      document.head.append(script);
    });
  }

  return pyodideScriptPromise;
}

async function loadPyodideRuntime(indexUrl) {
  if (!pyodideRuntimePromise) {
    pyodideRuntimePromise = (async () => {
      if (typeof window.loadPyodide !== "function") {
        await loadScriptOnce(`${indexUrl}pyodide.js`);
      }
      return window.loadPyodide({ indexURL: indexUrl });
    })();
  }

  return pyodideRuntimePromise;
}

async function bootRuntime(container) {
  const statusNode = container.querySelector("[data-status]");
  const runButton = container.querySelector("[data-run-demo]");
  const startButton = container.querySelector("[data-start-python]");
  const pythonUrl = container.dataset.pythonUrl;
  const indexUrl = container.dataset.pyodideIndexUrl;

  if (container.dataset.runtimeReady === "true") {
    return;
  }

  setStatus(statusNode, "Loading browser-side Python runtime. The first start may take a few seconds.");
  startButton.disabled = true;

  try {
    const pyodide = await loadPyodideRuntime(indexUrl);
    const response = await fetch(pythonUrl, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Unable to fetch Python demo source: ${response.status}`);
    }

    const source = await response.text();
    await pyodide.runPythonAsync(source);
    container.__pyodide = pyodide;
    container.dataset.runtimeReady = "true";
    runButton.disabled = false;
    setStatus(statusNode, "Python runtime ready. No extra packages were loaded for this baseline demo.");
  } catch (error) {
    startButton.disabled = false;
    setStatus(statusNode, `Unable to start Pyodide: ${error.message}`, "error");
  }
}

async function runDemo(container) {
  const statusNode = container.querySelector("[data-status]");
  const pyodide = container.__pyodide;
  if (!pyodide) {
    setStatus(statusNode, "Start the Python runtime first.", "warn");
    return;
  }

  const count = Number(container.querySelector("[data-sample-count]").value);
  const distribution = container.querySelector("[data-distribution]").value;
  const method = container.querySelector("[data-method]").value;

  setStatus(statusNode, "Running Python computation inside the browser runtime…");

  const runDemoFunction = pyodide.globals.get("run_demo");
  let rawResult;

  try {
    rawResult = runDemoFunction(count, distribution, method);
    const payload = JSON.parse(rawResult.toString());
    updateResultFields(container, {
      engine: payload.engine,
      result: formatNumber(payload.result),
      reference: formatNumber(payload.reference),
      error: formatNumber(payload.error),
      runtime: formatDuration(payload.runtime_ms),
    });
    setStatus(statusNode, "Python computation finished. Runtime assets stay in browser memory until the page is refreshed.");
  } catch (error) {
    setStatus(statusNode, `Unable to run Python demo: ${error.message}`, "error");
  } finally {
    if (rawResult && typeof rawResult.destroy === "function") {
      rawResult.destroy();
    }
    if (typeof runDemoFunction.destroy === "function") {
      runDemoFunction.destroy();
    }
  }
}

function initializeDemo(container) {
  container.querySelector("[data-start-python]").addEventListener("click", () => {
    void bootRuntime(container);
  });

  container.querySelector("[data-run-demo]").addEventListener("click", () => {
    void runDemo(container);
  });
}

for (const container of document.querySelectorAll("[data-pyodide-demo]")) {
  initializeDemo(container);
}
