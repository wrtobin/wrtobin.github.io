// Entry point for the thermal-2d Lab experiment.
// Loaded as an ES module by the Jekyll page.

import { loadThermal2D, createSim, getTempView, getAlphaView, getSourceView } from "./wasm-loader.js";
import { WebGL2Renderer, isWebGL2Available } from "./renderer-webgl2.js";
import { Canvas2DRenderer } from "./renderer-canvas2d.js";
import { DemoControls } from "./controls.js";
import { getColormapNames } from "./colormap.js";

// ---- constants --------------------------------------------------------------

const DEFAULT_NX = 128;
const DEFAULT_NY = 128;
const DEFAULT_DT = 1.0;
const DEFAULT_DX = 1.0;
const DEFAULT_ALPHA = 0.1;
const DEFAULT_PRESET = 0;
const DEFAULT_BOUNDARY = 0;
const DEFAULT_SPF = 8;
const DEFAULT_COLORMAP = "plasma";

// ---- state ------------------------------------------------------------------

let _module     = null;
let _sim        = null;
let _renderer   = null;
let _controls   = null;
let _animId     = null;
let _running    = false;
let _nx         = DEFAULT_NX;
let _ny         = DEFAULT_NY;
let _dt         = DEFAULT_DT;
let _spf        = DEFAULT_SPF;
let _autoscale  = true;
let _tMin       = 0.0;
let _tMax       = 1.0;
let _viewMode   = "temperature";
let _colormap   = DEFAULT_COLORMAP;
let _allowUnstable = false;

let _lastFrameTime   = 0;
let _msPerStep       = 0;
let _frameCount      = 0;
let _lastFpsTime     = 0;

// ---- initialisation ---------------------------------------------------------

async function init(container) {
    const canvas      = container.querySelector("[data-sim-canvas]");
    const metadataUrl = container.dataset.metadataUrl;

    if (!canvas || !metadataUrl) return;

    const controls = new DemoControls(container, {
        onRun:           () => toggleRun(),
        onStep:          () => singleStep(),
        onReset:         () => resetSim(),
        onClearSource:   () => clearSource(),
        onResize:        (nx, ny) => resizeSim(nx, ny),
        onPreset:        (id) => applyPreset(id),
        onSetDt:         (dt) => setDt(dt),
        onSetStepsPerFrame: (n) => { _spf = Math.max(1, n); },
        onSetAlpha:      (a) => setAlpha(a),
        onSetBoundary:   (m) => setBoundary(m),
        onSetColormap:   (name) => setColormap(name),
        onSetViewMode:   (m) => { _viewMode = m; },
        onSetAutoscale:  (b) => { _autoscale = b; },
        onSetAllowUnstable: (b) => { _allowUnstable = b; },
        onPaint:         (mode, px, py, brushPx, value, cw, ch) =>
                             paint(mode, px, py, brushPx, value, cw, ch),
        onExport:        () => exportConfig(controls),
        onImport:        (text) => importConfig(text),
    });
    _controls = controls;

    controls.setControlsEnabled(false);
    controls.setStatus("Loading Wasm artifact…");

    // Set up renderer.
    setupRenderer(canvas);

    // Load Wasm.
    const { module, error } = await loadThermal2D(metadataUrl);
    if (error || !module) {
        const detail = error ? error.message : "artifact unavailable";
        controls.setStatus(
            `Wasm artifact not built yet — ${detail}. ` +
            `Build with: ./scripts/lab/build-experiment.sh thermal-2d && ./scripts/lab/collect-artifacts.sh thermal-2d`,
            "warn");
        return;
    }
    _module = module;

    // Create simulation.
    _sim = createSim(module, _nx, _ny);
    _sim.setDt(_dt);
    _sim.setDx(DEFAULT_DX);
    _sim.setBoundaryMode(DEFAULT_BOUNDARY);
    _sim.setUniformAlpha(DEFAULT_ALPHA);
    _sim.reset(DEFAULT_PRESET);

    controls.setControlsEnabled(true);
    controls.setStatus("Ready. Wasm artifact loaded.");
    checkStability(controls);
    renderFrame();
}

function setupRenderer(canvas) {
    // Match canvas resolution to display size (device-pixel-aware).
    const dpr = window.devicePixelRatio || 1;
    const displayW = canvas.clientWidth  || 512;
    const displayH = canvas.clientHeight || 512;
    canvas.width  = Math.round(displayW * dpr);
    canvas.height = Math.round(displayH * dpr);

    try {
        if (isWebGL2Available(canvas)) {
            _renderer = new WebGL2Renderer(canvas);
        } else {
            throw new Error("WebGL2 not available");
        }
    } catch (e) {
        console.warn("[thermal-2d] WebGL2 unavailable, using Canvas2D:", e.message);
        _renderer = new Canvas2DRenderer(canvas);
    }
    _renderer.setColormap(_colormap);
}

// ---- simulation controls ----------------------------------------------------

function toggleRun() {
    if (!_sim) return;
    _running = !_running;
    _controls?.setRunning(_running);
    if (_running) {
        _lastFrameTime = performance.now();
        scheduleFrame();
    } else {
        cancelFrame();
    }
}

function singleStep() {
    if (!_sim) return;
    const wasRunning = _running;
    if (wasRunning) { _running = false; cancelFrame(); }
    const t0 = performance.now();
    _sim.step(1);
    _msPerStep = performance.now() - t0;
    renderFrame();
    if (wasRunning) { _running = true; scheduleFrame(); }
}

function resetSim() {
    if (!_sim) return;
    _running = false;
    cancelFrame();
    _controls?.setRunning(false);
    _sim.reset(DEFAULT_PRESET);
    renderFrame();
    _controls?.setStatus("Reset.");
}

function clearSource() {
    if (!_sim) return;
    _sim.clearSource();
    renderFrame();
}

function resizeSim(nx, ny) {
    if (!_sim || !_module) return;
    const wasRunning = _running;
    _running = false; cancelFrame();
    _sim.delete?.();
    _nx = nx; _ny = ny;
    _sim = createSim(_module, _nx, _ny);
    _sim.setDt(_dt);
    _sim.setDx(DEFAULT_DX);
    _sim.setBoundaryMode(DEFAULT_BOUNDARY);
    _sim.setUniformAlpha(DEFAULT_ALPHA);
    _sim.reset(DEFAULT_PRESET);
    // Force texture re-allocation.
    if (_renderer._nx !== undefined) { _renderer._nx = 0; _renderer._ny = 0; }
    checkStability(_controls);
    renderFrame();
    if (wasRunning) { _running = true; _controls?.setRunning(true); scheduleFrame(); }
}

function applyPreset(id) {
    if (!_sim) return;
    _sim.reset(id);
    renderFrame();
}

function setDt(dt) {
    if (!_sim) return;
    _dt = dt;
    _sim.setDt(dt);
    checkStability(_controls);
}

function setAlpha(a) {
    if (!_sim) return;
    _sim.setUniformAlpha(a);
    checkStability(_controls);
}

function setBoundary(m) {
    if (!_sim) return;
    _sim.setBoundaryMode(m);
}

function setColormap(name) {
    _colormap = name;
    _renderer?.setColormap(name);
}

function paint(mode, px, py, brushPx, value, canvasW, canvasH) {
    if (!_sim) return;
    // Map canvas pixel coords to grid coords.
    const gx = (px / canvasW) * _nx;
    const gy = (py / canvasH) * _ny;
    const gridBrush = brushPx * (_nx / canvasW);

    switch (mode) {
        case "temperature": _sim.paintTemperature(gx, gy, gridBrush, value); break;
        case "alpha":       _sim.paintAlpha(gx, gy, gridBrush, value);       break;
        case "source":      _sim.paintSource(gx, gy, gridBrush, value);       break;
        case "erase":
            _sim.paintTemperature(gx, gy, gridBrush, 0.0);
            _sim.paintSource(gx, gy, gridBrush, 0.0);
            break;
    }
    if (!_running) renderFrame();
}

// ---- animation loop ---------------------------------------------------------

function scheduleFrame() {
    if (_animId === null) {
        _animId = requestAnimationFrame(animFrame);
    }
}

function cancelFrame() {
    if (_animId !== null) {
        cancelAnimationFrame(_animId);
        _animId = null;
    }
}

function animFrame(now) {
    _animId = null;
    if (!_running || !_sim) return;

    const t0 = performance.now();
    _sim.step(_spf);
    _msPerStep = (performance.now() - t0) / _spf;

    renderFrame();

    scheduleFrame();
}

// ---- rendering --------------------------------------------------------------

function renderFrame() {
    if (!_renderer || !_sim || !_module) return;

    let fieldData;
    switch (_viewMode) {
        case "alpha":  fieldData = getAlphaView(_module, _sim);  break;
        case "source": fieldData = getSourceView(_module, _sim); break;
        default:       fieldData = getTempView(_module, _sim);   break;
    }

    let tMin = _tMin, tMax = _tMax;
    if (_autoscale || _viewMode !== "temperature") {
        tMin = Infinity; tMax = -Infinity;
        for (let i = 0; i < fieldData.length; i++) {
            if (fieldData[i] < tMin) tMin = fieldData[i];
            if (fieldData[i] > tMax) tMax = fieldData[i];
        }
        if (tMin === tMax) { tMax = tMin + 1e-6; }
    }

    _renderer.uploadField(fieldData, _nx, _ny);
    _renderer.render(tMin, tMax);

    // Update info display.
    const sps = _msPerStep > 0 ? 1000 / _msPerStep : 0;
    _controls?.updateInfo({
        stepCount:  _sim.getStepCount(),
        simTime:    _sim.getTime(),
        tMin:       _sim.getMinTemperature(),
        tMax:       _sim.getMaxTemperature(),
        msPerStep:  _msPerStep,
        stepsPerSec: sps,
    });
}

// ---- stability check --------------------------------------------------------

function checkStability(controls) {
    if (!_sim || !controls) return;
    const limit = _sim.getStabilityDtLimit();
    const dt    = _sim.getDt();
    const unstable = dt > limit;
    controls.setStabilityWarning(unstable && !_allowUnstable, limit);
    if (unstable && !_allowUnstable) {
        controls.setStatus(
            `dt=${dt.toExponential(2)} exceeds stability limit ${limit.toExponential(3)}. ` +
            `Reduce dt or enable "allow unstable" to proceed anyway.`, "warn");
    }
}

// ---- config import/export ---------------------------------------------------

function exportConfig(controls) {
    if (!_sim) return;
    const cfg = {
        nx: _nx, ny: _ny,
        dt: _dt, dx: DEFAULT_DX,
        boundary_mode: _sim.getBoundaryMode(),
        alpha_uniform: DEFAULT_ALPHA,
        steps_per_frame: _spf,
        colormap: _colormap,
        autoscale: _autoscale,
        t_min: _tMin,
        t_max: _tMax,
        view_mode: _viewMode,
    };
    controls.setConfigText(JSON.stringify(cfg, null, 2));
}

function importConfig(text) {
    if (!_sim) return;
    try {
        const cfg = JSON.parse(text);
        if (cfg.nx && cfg.ny) resizeSim(cfg.nx, cfg.ny);
        if (cfg.dt != null)         setDt(cfg.dt);
        if (cfg.boundary_mode != null) setBoundary(cfg.boundary_mode);
        if (cfg.alpha_uniform != null) setAlpha(cfg.alpha_uniform);
        if (cfg.steps_per_frame != null) _spf = cfg.steps_per_frame;
        if (cfg.colormap)  setColormap(cfg.colormap);
        if (cfg.autoscale != null) _autoscale = cfg.autoscale;
        if (cfg.view_mode) _viewMode = cfg.view_mode;
        _controls?.setStatus("Config imported.");
        renderFrame();
    } catch (e) {
        _controls?.setStatus(`Import failed: ${e.message}`, "error");
    }
}

// ---- boot -------------------------------------------------------------------

for (const container of document.querySelectorAll("[data-thermal2d-demo]")) {
    init(container).catch((err) => {
        console.error("[thermal-2d]", err);
        const status = container.querySelector("[data-status]");
        if (status) {
            status.textContent = `Unexpected error: ${err.message}`;
            status.dataset.tone = "error";
        }
    });
}
