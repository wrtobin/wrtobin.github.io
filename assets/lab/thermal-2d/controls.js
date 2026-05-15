// UI binding helpers for the thermal-2d demo.
// Reads/writes DOM state and fires callbacks into main.js.

export class DemoControls {
    constructor(container, callbacks) {
        this._c  = container;
        this._cb = callbacks;
        this._paintMode  = "temperature";
        this._brushValue = 1.0;
        this._brushSize  = 8;
        this._painting   = false;
        this._lastPx     = -1;
        this._lastPy     = -1;
        this._bindAll();
    }

    _q(sel) { return this._c.querySelector(sel); }

    _bindAll() {
        const q   = (s) => this._q(s);
        const cb  = this._cb;

        // Run / Pause / Step / Reset
        q("[data-btn-run]")   ?.addEventListener("click",  () => cb.onRun());
        q("[data-btn-step]")  ?.addEventListener("click",  () => cb.onStep());
        q("[data-btn-reset]") ?.addEventListener("click",  () => cb.onReset());
        q("[data-btn-clear-source]")?.addEventListener("click", () => cb.onClearSource());

        // Grid size
        q("[data-select-grid]")?.addEventListener("change", (e) => {
            const [nx, ny] = e.target.value.split("x").map(Number);
            cb.onResize(nx, ny);
        });

        // Preset
        q("[data-select-preset]")?.addEventListener("change", (e) => {
            cb.onPreset(Number(e.target.value));
        });

        // dt
        q("[data-input-dt]")?.addEventListener("change", (e) => {
            cb.onSetDt(Number(e.target.value));
        });

        // steps per frame
        q("[data-input-spf]")?.addEventListener("change", (e) => {
            cb.onSetStepsPerFrame(Number(e.target.value));
        });

        // alpha (diffusivity)
        q("[data-input-alpha]")?.addEventListener("change", (e) => {
            cb.onSetAlpha(Number(e.target.value));
        });

        // boundary mode
        q("[data-select-boundary]")?.addEventListener("change", (e) => {
            cb.onSetBoundary(Number(e.target.value));
        });

        // colormap
        q("[data-select-colormap]")?.addEventListener("change", (e) => {
            cb.onSetColormap(e.target.value);
        });

        // view mode
        q("[data-select-view]")?.addEventListener("change", (e) => {
            cb.onSetViewMode(e.target.value);
        });

        // autoscale checkbox
        q("[data-cb-autoscale]")?.addEventListener("change", (e) => {
            cb.onSetAutoscale(e.target.checked);
        });

        // paint mode
        q("[data-select-paint]")?.addEventListener("change", (e) => {
            this._paintMode = e.target.value;
        });

        // brush size
        q("[data-input-brush-size]")?.addEventListener("input", (e) => {
            this._brushSize = Number(e.target.value);
        });

        // brush value
        q("[data-input-brush-value]")?.addEventListener("input", (e) => {
            this._brushValue = Number(e.target.value);
        });

        // allow-unstable override
        q("[data-cb-allow-unstable]")?.addEventListener("change", (e) => {
            cb.onSetAllowUnstable(e.target.checked);
        });

        // config export/import
        q("[data-btn-export]")?.addEventListener("click", () => cb.onExport());
        q("[data-btn-import]")?.addEventListener("click", () => cb.onImport(
            q("[data-textarea-config]")?.value || ""));

        // Canvas paint
        const canvas = this._c.querySelector("[data-sim-canvas]");
        if (canvas) this._bindCanvas(canvas);
    }

    _bindCanvas(canvas) {
        const getGridPos = (e) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width  / rect.width;
            const scaleY = canvas.height / rect.height;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                px: (clientX - rect.left) * scaleX,
                py: (clientY - rect.top)  * scaleY,
            };
        };

        const startPaint = (e) => {
            e.preventDefault();
            this._painting = true;
            const { px, py } = getGridPos(e);
            this._cb.onPaint(this._paintMode, px, py, this._brushSize, this._brushValue, canvas.width, canvas.height);
            this._lastPx = px;
            this._lastPy = py;
        };

        const movePaint = (e) => {
            if (!this._painting) return;
            e.preventDefault();
            const { px, py } = getGridPos(e);
            if (px !== this._lastPx || py !== this._lastPy) {
                this._cb.onPaint(this._paintMode, px, py, this._brushSize, this._brushValue, canvas.width, canvas.height);
                this._lastPx = px;
                this._lastPy = py;
            }
        };

        const stopPaint = () => { this._painting = false; };

        canvas.addEventListener("mousedown",  startPaint, { passive: false });
        canvas.addEventListener("mousemove",  movePaint,  { passive: false });
        canvas.addEventListener("mouseup",    stopPaint);
        canvas.addEventListener("mouseleave", stopPaint);
        canvas.addEventListener("touchstart", startPaint, { passive: false });
        canvas.addEventListener("touchmove",  movePaint,  { passive: false });
        canvas.addEventListener("touchend",   stopPaint);
    }

    // Read current values from DOM.
    readDt()          { return Number(this._q("[data-input-dt]")?.value      ?? 1.0); }
    readAlpha()       { return Number(this._q("[data-input-alpha]")?.value   ?? 0.1);  }
    readStepsPerFrame(){ return Number(this._q("[data-input-spf]")?.value    ?? 8);    }
    readAllowUnstable(){ return !!(this._q("[data-cb-allow-unstable]")?.checked); }

    // Update DOM from state.
    setRunning(running) {
        const btn = this._q("[data-btn-run]");
        if (btn) btn.textContent = running ? "Pause" : "Run";
    }

    setControlsEnabled(enabled) {
        const disableable = this._c.querySelectorAll(
            "button, input, select, textarea");
        for (const el of disableable) {
            el.disabled = !enabled;
        }
    }

    setStatus(message, tone = "info") {
        const el = this._c.querySelector("[data-status]");
        if (!el) return;
        el.textContent = message;
        el.dataset.tone = tone;
    }

    setStabilityWarning(show, dtLimit) {
        const el = this._c.querySelector("[data-stability-warning]");
        if (!el) return;
        el.hidden = !show;
        if (show && dtLimit > 0) {
            const limitEl = el.querySelector("[data-stability-limit]");
            if (limitEl) limitEl.textContent = dtLimit.toExponential(3);
        }
    }

    updateInfo({ stepCount, simTime, tMin, tMax, msPerStep, stepsPerSec }) {
        const set = (sel, val) => {
            const el = this._c.querySelector(sel);
            if (el) el.textContent = val;
        };
        set("[data-info-steps]",   String(stepCount));
        set("[data-info-time]",    typeof simTime === "number" ? simTime.toFixed(3) : "—");
        set("[data-info-tmin]",    typeof tMin    === "number" ? tMin.toFixed(4)    : "—");
        set("[data-info-tmax]",    typeof tMax    === "number" ? tMax.toFixed(4)    : "—");
        set("[data-info-ms-step]", typeof msPerStep === "number" ? msPerStep.toFixed(2) + " ms" : "—");
        set("[data-info-sps]",     typeof stepsPerSec === "number" ? stepsPerSec.toFixed(0) : "—");
    }

    setConfigText(text) {
        const ta = this._c.querySelector("[data-textarea-config]");
        if (ta) ta.value = text;
    }
}
