---
title: Floating-Point Summation
kicker: Experiment note
lede: A browser-runnable toy experiment comparing summation order and compensated accumulation.
permalink: /lab/experiments/floating-point-summation/
extra_css:
  - /assets/css/lab.css
extra_js:
  - type: module
    src: /assets/lab/floating-point-summation/main.js
---
<!-- Generated from lab-src/public-samples/cxx-wasm/floating-point-summation; do not edit directly. -->

<div class="lab-disclaimer">
  <p>These are public-safe toy experiments for demonstrating numerical and scientific-computing concepts in the browser. They are not derived from controlled work, production systems, or non-public datasets.</p>
</div>

This experiment compares three familiar summation strategies on deliberately awkward floating-point inputs.

- `naive_sum` adds values from left to right.
- `pairwise_sum` reduces values in pairs.
- `kahan_sum` tracks a compensation term for lost low-order bits.

The direct Wasm path uses a compiled C++ kernel when artifacts are present under `assets/lab/floating-point-summation/`. If those artifacts are absent, the page falls back to the same methods implemented in JavaScript so local site preview still works.

<div class="lab-demo" data-cxx-wasm-demo data-metadata-url="{{ '/assets/lab/floating-point-summation/manifest.json' | relative_url }}">
  <div class="lab-controls">
    <label>
      <span>Sample count</span>
      <input data-sample-count type="number" min="4" max="200000" step="4" value="24000">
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
    <button type="button" data-run-demo>Run experiment</button>
  </div>
  <p class="lab-status" data-status>Ready. Built artifacts are optional for local preview.</p>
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

## Interpretation

- The cancellation-heavy input makes summation order visible.
- Pairwise reduction usually behaves better than strict left-to-right accumulation.
- Compensated summation often tracks the reference value more closely on these toy inputs.
- This page is for inspection and comparison, not for production benchmarking claims.
