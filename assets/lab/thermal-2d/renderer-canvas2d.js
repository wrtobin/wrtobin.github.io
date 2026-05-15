// Canvas2D fallback renderer for the thermal-2d field.
// Used when WebGL2 is not available.

import { applyColormap } from "./colormap.js";

export class Canvas2DRenderer {
    constructor(canvas) {
        this.canvas  = canvas;
        this.ctx     = canvas.getContext("2d");
        this._colormapName = "plasma";
        this._imgData = null;
        this._nx = 0;
        this._ny = 0;
    }

    setColormap(name) {
        this._colormapName = name;
    }

    // Upload Float32Array field data and render immediately.
    uploadField(data, nx, ny) {
        this._nx = nx;
        this._ny = ny;
        this._data = data;
    }

    render(tMin, tMax) {
        const { canvas, ctx, _colormapName, _nx: nx, _ny: ny, _data: data } = this;
        if (!data || nx === 0 || ny === 0) return;

        const cw = canvas.width;
        const ch = canvas.height;

        if (!this._imgData || this._imgData.width !== cw || this._imgData.height !== ch) {
            this._imgData = ctx.createImageData(cw, ch);
        }
        const imgData = this._imgData;
        const pixels  = imgData.data;
        const range   = tMax - tMin;

        for (let py = 0; py < ch; py++) {
            const gy = Math.min(ny - 1, Math.floor((py / ch) * ny));
            for (let px = 0; px < cw; px++) {
                const gx  = Math.min(nx - 1, Math.floor((px / cw) * nx));
                const raw = data[gy * nx + gx];
                const t   = range > 0 ? Math.max(0, Math.min(1, (raw - tMin) / range)) : 0.5;
                const [r, g, b] = applyColormap(_colormapName, t);
                const base = (py * cw + px) * 4;
                pixels[base]     = Math.round(r * 255);
                pixels[base + 1] = Math.round(g * 255);
                pixels[base + 2] = Math.round(b * 255);
                pixels[base + 3] = 255;
            }
        }
        ctx.putImageData(imgData, 0, 0);
    }

    destroy() {
        this._data    = null;
        this._imgData = null;
    }
}
