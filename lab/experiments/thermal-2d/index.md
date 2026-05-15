---
title: 2D Thermal Diffusion
kicker: Experiment note
lede: A browser-runnable toy 2D heat equation solver with editable materials, boundary conditions, and heat sources.
permalink: /lab/experiments/thermal-2d/
extra_css:
  - /assets/css/lab.css
  - /assets/lab/thermal-2d/experiment.css
extra_js:
  - type: module
    src: /assets/lab/thermal-2d/main.js
---
<!-- Generated from lab-src/thermal-2d; do not edit directly. -->

<div class="lab-disclaimer">
  <p>This is a public-safe toy experiment for demonstrating numerical and scientific-computing concepts in the browser. It is not derived from controlled work, production systems, or non-public datasets.</p>
</div>

Explicit-Euler 2D heat equation on a uniform grid: _dT/dt = div(α · grad T) + q_. Kernel is C++ → WebAssembly via Emscripten; temperature rendered with a WebGL2 colormap shader. Paint temperature, diffusivity, or heat sources directly on the canvas.

**Stability:** dt ≤ dx² / (4 · α_max). The demo warns when dt exceeds this limit.

<div class="lab-demo thermal2d-demo" data-thermal2d-demo data-metadata-url="{{ '/assets/lab/thermal-2d/manifest.json' | relative_url }}">

  <p class="lab-status" data-status>Loading…</p>

  <div data-stability-warning class="thermal2d-stability-warning" hidden>
    <strong>Stability warning:</strong> dt exceeds the explicit limit
    (dt_max ≈ <span data-stability-limit>—</span>).
    Reduce dt, or tick <em>Allow unstable</em> to proceed.
  </div>

  <!-- ── two-column: [canvas] | [controls] ─────────────── -->
  <div class="thermal2d-main">

    <!-- left: canvas only -->
    <div class="thermal2d-canvas-wrap">
      <canvas data-sim-canvas width="320" height="320"
              aria-label="Temperature field visualisation"></canvas>
    </div>

    <!-- right: all controls -->
    <div class="thermal2d-controls-col">

      <div class="thermal2d-btn-row">
        <button type="button" data-btn-run    disabled>Run</button>
        <button type="button" data-btn-step   disabled>Step</button>
        <button type="button" data-btn-reset  disabled>Reset</button>
        <button type="button" data-btn-clear-source disabled>Clear src</button>
      </div>

      <div class="thermal2d-param-grid">

        <label class="thermal2d-param">
          <span>Grid</span>
          <select data-select-grid disabled>
            <option value="64x64">64 × 64</option>
            <option value="128x128" selected>128 × 128</option>
            <option value="192x192">192 × 192</option>
            <option value="256x256">256 × 256</option>
            <option value="384x384">384 × 384</option>
          </select>
        </label>

        <label class="thermal2d-param">
          <span>Preset</span>
          <select data-select-preset disabled>
            <option value="0" selected>Hot center</option>
            <option value="1">Hot left / cold right</option>
            <option value="2">Gaussian spot</option>
            <option value="3">Two spots</option>
            <option value="4">Random</option>
            <option value="5">Blank</option>
          </select>
        </label>

        <label class="thermal2d-param">
          <span>Boundary</span>
          <select data-select-boundary disabled>
            <option value="0" selected>All cold</option>
            <option value="1">Hot left / cold right</option>
            <option value="2">Insulated</option>
            <option value="3">Periodic</option>
          </select>
        </label>

        <label class="thermal2d-param">
          <span>dt</span>
          <input data-input-dt type="number" min="0.001" max="10" step="0.1" value="1.0" disabled>
        </label>

        <label class="thermal2d-param">
          <span>Diffusivity α</span>
          <input data-input-alpha type="number" min="0.001" max="5" step="0.01" value="0.1" disabled>
        </label>

        <label class="thermal2d-param">
          <span>Steps / frame</span>
          <input data-input-spf type="number" min="1" max="64" step="1" value="8" disabled>
        </label>

        <label class="thermal2d-param">
          <span>Paint mode</span>
          <select data-select-paint disabled>
            <option value="temperature" selected>Temperature</option>
            <option value="alpha">Diffusivity α</option>
            <option value="source">Heat source</option>
            <option value="erase">Erase</option>
          </select>
        </label>

        <label class="thermal2d-param">
          <span>Brush value</span>
          <input data-input-brush-value type="number" step="0.1" value="1.0" disabled>
        </label>

        <label class="thermal2d-param thermal2d-param--wide">
          <span>Brush size</span>
          <input data-input-brush-size type="range" min="2" max="60" step="1" value="8" disabled>
        </label>

        <label class="thermal2d-param">
          <span>Colormap</span>
          <select data-select-colormap disabled>
            <option value="plasma" selected>Plasma</option>
            <option value="inferno">Inferno</option>
            <option value="blueRed">Blue–Red</option>
            <option value="coolwarm">Coolwarm</option>
          </select>
        </label>

        <label class="thermal2d-param">
          <span>View</span>
          <select data-select-view disabled>
            <option value="temperature" selected>Temperature</option>
            <option value="alpha">Diffusivity</option>
            <option value="source">Heat source</option>
          </select>
        </label>

      </div><!-- param-grid -->

      <div class="thermal2d-checks">
        <label>
          <input data-cb-autoscale type="checkbox" checked disabled>
          Autoscale
        </label>
        <label>
          <input data-cb-allow-unstable type="checkbox" disabled>
          Allow unstable
        </label>
      </div>

    </div><!-- controls-col -->
  </div><!-- main -->

  <!-- ── info bar — full width below both columns ──────── -->
  <div class="thermal2d-info-bar">
    <div class="thermal2d-info-cell">
      <span class="thermal2d-info-lbl">Steps</span>
      <span class="thermal2d-info-val" data-info-steps>—</span>
    </div>
    <div class="thermal2d-info-cell">
      <span class="thermal2d-info-lbl">Sim time</span>
      <span class="thermal2d-info-val" data-info-time>—</span>
    </div>
    <div class="thermal2d-info-cell">
      <span class="thermal2d-info-lbl">T min</span>
      <span class="thermal2d-info-val" data-info-tmin>—</span>
    </div>
    <div class="thermal2d-info-cell">
      <span class="thermal2d-info-lbl">T max</span>
      <span class="thermal2d-info-val" data-info-tmax>—</span>
    </div>
    <div class="thermal2d-info-cell">
      <span class="thermal2d-info-lbl">ms / step</span>
      <span class="thermal2d-info-val" data-info-ms-step>—</span>
    </div>
    <div class="thermal2d-info-cell">
      <span class="thermal2d-info-lbl">steps / s</span>
      <span class="thermal2d-info-val" data-info-sps>—</span>
    </div>
  </div>

  <!-- ── config — collapsed by default ─────────────────── -->
  <details class="thermal2d-config">
    <summary>Configuration import / export</summary>
    <div class="thermal2d-config-inner">
      <textarea data-textarea-config
                placeholder="Paste exported JSON here to import…"
                disabled></textarea>
      <div class="thermal2d-config-btns">
        <button type="button" data-btn-export disabled>Export config</button>
        <button type="button" data-btn-import disabled>Import config</button>
      </div>
    </div>
  </details>

</div><!-- demo -->

## Notes

- **Run** starts the simulation; click again to pause. **Step** advances one step at a time.
- **Drag on the canvas** to paint the selected field. Use paint mode, brush value, and brush size to control what is written.
- **Reset** re-applies the current initial condition preset. **Clear src** zeroes all heat sources.
- Default dt = 1.0, α = 0.1 → stability limit ≈ 2.5, so the simulation runs at 40 % of the stability budget. Increase α or dt to see the warning.
- Simulation kernel: C++ explicit-Euler on Float32 row-major arrays (idx = y·nx + x), compiled with `emcc --bind -O3`.
