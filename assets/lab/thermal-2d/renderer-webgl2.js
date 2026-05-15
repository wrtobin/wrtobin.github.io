// WebGL2 renderer for the thermal-2d field.
// Uploads Float32 data as an R32F texture and renders a full-screen quad
// with a colormap applied in the fragment shader.

import { buildColormapLUT } from "./colormap.js";

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
    // Flip y so row 0 of the field data appears at the top of the canvas,
    // matching canvas/DOM coordinates (y increases downward).
    vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uField;
uniform sampler2D uColormap;
uniform float uTMin;
uniform float uTMax;
void main() {
    float raw = texture(uField, vUv).r;
    float range = uTMax - uTMin;
    float t = (range > 0.0) ? clamp((raw - uTMin) / range, 0.0, 1.0) : 0.5;
    outColor = texture(uColormap, vec2(t, 0.5));
}`;

function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error(`Shader compile error: ${log}`);
    }
    return sh;
}

function linkProgram(gl, vSrc, fSrc) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER, vSrc));
    gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, fSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        const log = gl.getProgramInfoLog(prog);
        gl.deleteProgram(prog);
        throw new Error(`Program link error: ${log}`);
    }
    return prog;
}

export class WebGL2Renderer {
    constructor(canvas) {
        // getContext may return an existing context if isWebGL2Available already
        // called it; options are honoured only on the first call per canvas, so
        // we request the context without specifying attributes here and instead
        // set clearColor explicitly in render().
        const gl = canvas.getContext("webgl2");
        if (!gl) throw new Error("WebGL2 not available");
        this.gl = gl;
        this.canvas = canvas;
        this._init();
    }

    _init() {
        const gl = this.gl;

        // Attempt to enable linear filtering for float textures.
        // Without this extension, LINEAR filter on R32F returns undefined values
        // (silently zero on most browsers), making the canvas appear as a solid
        // cold colour. We use NEAREST unconditionally so we never depend on it.
        this._floatLinear = !!gl.getExtension("OES_texture_float_linear");

        this.prog = linkProgram(gl, VERT_SRC, FRAG_SRC);

        // Full-screen quad (two triangles).
        const verts = new Float32Array([-1,-1, 1,-1, -1,1, 1,-1, 1,1, -1,1]);
        this.vao = gl.createVertexArray();
        gl.bindVertexArray(this.vao);
        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(this.prog, "aPos");
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);

        // Field texture (R32F).
        // Always use NEAREST — LINEAR on float textures requires
        // OES_texture_float_linear and silently breaks without it.
        this.fieldTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.fieldTex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        // Colormap texture: RGBA 1D LUT stored as 256x1 texture.
        this.colormapTex = gl.createTexture();
        this._currentColormap = null;
        this.setColormap("plasma");

        this.uField    = gl.getUniformLocation(this.prog, "uField");
        this.uColormap = gl.getUniformLocation(this.prog, "uColormap");
        this.uTMin     = gl.getUniformLocation(this.prog, "uTMin");
        this.uTMax     = gl.getUniformLocation(this.prog, "uTMax");

        this._nx = 0;
        this._ny = 0;
    }

    setColormap(name) {
        if (name === this._currentColormap) return;
        this._currentColormap = name;
        const gl  = this.gl;
        const lut = buildColormapLUT(name);
        gl.bindTexture(gl.TEXTURE_2D, this.colormapTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0,
                      gl.RGBA, gl.UNSIGNED_BYTE, lut);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    // Upload Float32Array field data. Call whenever the grid changes size.
    uploadField(data, nx, ny) {
        const gl = this.gl;
        gl.bindTexture(gl.TEXTURE_2D, this.fieldTex);
        if (nx !== this._nx || ny !== this._ny) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, nx, ny, 0,
                          gl.RED, gl.FLOAT, data);
            this._nx = nx;
            this._ny = ny;
        } else {
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, ny,
                             gl.RED, gl.FLOAT, data);
        }
    }

    render(tMin, tMax) {
        const gl = this.gl;
        const w  = this.canvas.width;
        const h  = this.canvas.height;
        gl.viewport(0, 0, w, h);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(this.prog);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.fieldTex);
        gl.uniform1i(this.uField, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.colormapTex);
        gl.uniform1i(this.uColormap, 1);

        gl.uniform1f(this.uTMin, tMin);
        gl.uniform1f(this.uTMax, tMax);

        gl.bindVertexArray(this.vao);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.bindVertexArray(null);
    }

    destroy() {
        const gl = this.gl;
        gl.deleteTexture(this.fieldTex);
        gl.deleteTexture(this.colormapTex);
        gl.deleteProgram(this.prog);
    }
}

export function isWebGL2Available(canvas) {
    try {
        return !!canvas.getContext("webgl2");
    } catch {
        return false;
    }
}
