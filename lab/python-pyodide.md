---
title: Python and Pyodide
kicker: Lab runtime track
lede: Browser-side Python demos that start on demand and stay explicit about what gets loaded.
permalink: /lab/python-pyodide/
extra_css:
  - /assets/css/lab.css
extra_js:
  - type: module
    src: /assets/js/lab/pyodide-loader.js
---

<div class="lab-disclaimer">
  <p>These are public-safe toy experiments for demonstrating numerical and scientific-computing concepts in the browser. They are not derived from controlled work, production systems, or non-public datasets.</p>
</div>

Pyodide ships a browser-side Python runtime compiled to WebAssembly. This page does not load that runtime until you ask for it, and it keeps the first example intentionally small and pure-Python so the demo remains understandable even without heavy packages.

<div class="lab-callout">
  <p><strong>Startup note.</strong> The first start can take a few seconds because the browser must fetch the Python runtime. Repeat loads are usually faster once the browser cache is warm.</p>
</div>

## Floating-point toy demo

<div class="lab-demo" data-pyodide-demo data-python-url="{{ '/assets/pyodide/demos/floating_point_lab.py' | relative_url }}" data-pyodide-index-url="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/">
  <div class="lab-controls">
    <label>
      <span>Sample count</span>
      <input data-sample-count type="number" min="4" max="50000" step="4" value="12000">
    </label>
    <label>
      <span>Distribution</span>
      <select data-distribution>
        <option value="cancellation">cancellation-heavy</option>
        <option value="harmonic">alternating harmonic</option>
        <option value="clustered">clustered around 1</option>
      </select>
    </label>
    <label>
      <span>Method</span>
      <select data-method>
        <option value="naive">naive_sum</option>
        <option value="pairwise">pairwise_sum</option>
        <option value="kahan">kahan_sum</option>
      </select>
    </label>
  </div>
  <div class="demo-actions">
    <button type="button" data-start-python>Start Python runtime</button>
    <button type="button" data-run-demo disabled>Run computation</button>
  </div>
  <p class="lab-status" data-status>Ready. Python stays unloaded until you press “Start Python runtime”.</p>
  <div class="lab-result-grid">
    <article class="lab-result-card">
      <p class="lab-result-label">Implementation</p>
      <p class="lab-result-value" data-engine-value>Not run yet.</p>
    </article>
    <article class="lab-result-card">
      <p class="lab-result-label">Result</p>
      <p class="lab-result-value" data-result-value>Not run yet.</p>
    </article>
    <article class="lab-result-card">
      <p class="lab-result-label">Reference</p>
      <p class="lab-result-value" data-reference-value>Not run yet.</p>
    </article>
    <article class="lab-result-card">
      <p class="lab-result-label">Absolute error</p>
      <p class="lab-result-value" data-error-value>Not run yet.</p>
    </article>
    <article class="lab-result-card">
      <p class="lab-result-label">Runtime</p>
      <p class="lab-result-value" data-runtime-value>Not run yet.</p>
    </article>
  </div>
</div>
