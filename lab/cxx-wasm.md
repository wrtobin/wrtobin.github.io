---
title: Direct Wasm Demos
kicker: Lab runtime track
lede: Small browser-runnable numerical kernels compiled from C or C++ with Emscripten.
permalink: /lab/cxx-wasm/
extra_css:
  - /assets/css/lab.css
extra_js:
  - type: module
    src: /assets/js/lab/cxx-wasm-loader.js
---

<div class="lab-disclaimer">
  <p>These are public-safe toy experiments for demonstrating numerical and scientific-computing concepts in the browser. They are not derived from controlled work, production systems, or non-public datasets.</p>
</div>

Direct Wasm pages use small compiled kernels for the numerical work while keeping the page itself simple and inspectable. If a compiled artifact is absent, the demo falls back to a browser-side implementation instead of breaking the rest of the site.

## Floating-point summation demo

<div class="lab-demo" data-cxx-wasm-demo data-metadata-url="{{ '/assets/wasm/floating-point-summation/metadata.json' | relative_url }}">
  <div class="lab-controls">
    <label>
      <span>Sample count</span>
      <input data-sample-count type="number" min="4" max="200000" step="4" value="20000">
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
    <button type="button" data-run-demo>Run demo</button>
  </div>
  <p class="lab-status" data-status>Ready. The page will check for built Wasm artifacts when you run the demo.</p>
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
