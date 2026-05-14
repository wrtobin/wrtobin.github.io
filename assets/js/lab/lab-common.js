export function formatNumber(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return String(value);
  }

  if (value === 0) {
    return "0";
  }

  const absolute = Math.abs(value);
  if (absolute >= 1e6 || absolute < 1e-4) {
    return value.toExponential(6);
  }

  return value.toPrecision(10).replace(/(?:\.0+|(?:(\.[0-9]*[1-9]))0+)$/, "$1");
}

export function formatDuration(milliseconds) {
  if (!Number.isFinite(milliseconds)) {
    return "n/a";
  }

  if (milliseconds < 1) {
    return `${(milliseconds * 1000).toFixed(1)} us`;
  }

  if (milliseconds < 1000) {
    return `${milliseconds.toFixed(3)} ms`;
  }

  return `${(milliseconds / 1000).toFixed(3)} s`;
}

export async function loadJsonIfExists(url) {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch (error) {
    return null;
  }
}

export function setStatus(node, message, tone = "info") {
  node.textContent = message;
  node.dataset.tone = tone;
}

export function updateResultFields(container, payload) {
  container.querySelector("[data-engine-value]").textContent = payload.engine;
  container.querySelector("[data-result-value]").textContent = payload.result;
  container.querySelector("[data-reference-value]").textContent = payload.reference;
  container.querySelector("[data-error-value]").textContent = payload.error;
  container.querySelector("[data-runtime-value]").textContent = payload.runtime;
}
