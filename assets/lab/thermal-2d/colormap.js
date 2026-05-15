// Colormap utilities for the thermal-2d renderer.
//
// Each colormap function maps a normalised value t in [0, 1] to [r, g, b] in [0, 1].

export const COLORMAPS = {
    plasma:   plasmaColor,
    inferno:  infernoColor,
    blueRed:  blueRedColor,
    coolwarm: coolwarmColor,
};

export function getColormapNames() {
    return Object.keys(COLORMAPS);
}

export function applyColormap(name, t) {
    const fn = COLORMAPS[name] || plasmaColor;
    return fn(Math.max(0, Math.min(1, t)));
}

// ---- plasma -----------------------------------------------------------------
// Approximation of the matplotlib "plasma" colormap.
// Control points sampled from the perceptually-uniform sequence.
const PLASMA_TABLE = [
    [0.050383, 0.029803, 0.527975],
    [0.254627, 0.013882, 0.615419],
    [0.387952, 0.001440, 0.641509],
    [0.472328, 0.110547, 0.625839],
    [0.558160, 0.148250, 0.582590],
    [0.636678, 0.195586, 0.524792],
    [0.716387, 0.214982, 0.447899],
    [0.793260, 0.277134, 0.358853],
    [0.857836, 0.359643, 0.266428],
    [0.911479, 0.456058, 0.176136],
    [0.948758, 0.557140, 0.089765],
    [0.972018, 0.659568, 0.026241],
    [0.978422, 0.763884, 0.011591],
    [0.962517, 0.868936, 0.054906],
    [0.940015, 0.975158, 0.131326],
];

function tableColormap(table, t) {
    const n = table.length - 1;
    const scaled = t * n;
    const i = Math.min(Math.floor(scaled), n - 1);
    const f = scaled - i;
    const a = table[i];
    const b = table[i + 1];
    return [a[0] + f * (b[0] - a[0]),
            a[1] + f * (b[1] - a[1]),
            a[2] + f * (b[2] - a[2])];
}

function plasmaColor(t) {
    return tableColormap(PLASMA_TABLE, t);
}

// ---- inferno ----------------------------------------------------------------
const INFERNO_TABLE = [
    [0.001462, 0.000466, 0.013866],
    [0.087411, 0.044556, 0.224944],
    [0.216877, 0.047269, 0.396152],
    [0.345379, 0.062325, 0.498860],
    [0.471457, 0.094955, 0.541675],
    [0.592298, 0.136424, 0.543075],
    [0.706651, 0.178485, 0.523085],
    [0.815921, 0.227088, 0.486590],
    [0.907931, 0.306476, 0.424280],
    [0.968443, 0.425309, 0.332861],
    [0.993248, 0.552461, 0.224834],
    [0.987053, 0.682312, 0.109883],
    [0.961877, 0.808508, 0.018017],
    [0.929016, 0.931993, 0.051743],
    [0.988362, 0.998364, 0.644924],
];

function infernoColor(t) {
    return tableColormap(INFERNO_TABLE, t);
}

// ---- blue-red ---------------------------------------------------------------
// Simple diverging colormap: blue (cold) -> white (mid) -> red (hot).
function blueRedColor(t) {
    if (t < 0.5) {
        const s = t * 2;
        return [s, s, 1.0];
    }
    const s = (t - 0.5) * 2;
    return [1.0, 1.0 - s, 1.0 - s];
}

// ---- coolwarm ---------------------------------------------------------------
// Blue -> grey -> red.
function coolwarmColor(t) {
    const r = t < 0.5 ? 0.23 + t * 1.54 : 0.77 + (t - 0.5) * 0.46;
    const g = 0.30 + Math.sin(t * Math.PI) * 0.40;
    const b = t < 0.5 ? 0.76 + t * (-0.54) : 0.46 - (t - 0.5) * 0.46;
    return [Math.min(1, Math.max(0, r)),
            Math.min(1, Math.max(0, g)),
            Math.min(1, Math.max(0, b))];
}

// Build a 256-entry RGBA Uint8Array LUT for a named colormap.
export function buildColormapLUT(name) {
    const fn = COLORMAPS[name] || plasmaColor;
    const lut = new Uint8Array(256 * 4);
    for (let i = 0; i < 256; i++) {
        const [r, g, b] = fn(i / 255);
        lut[i * 4 + 0] = Math.round(r * 255);
        lut[i * 4 + 1] = Math.round(g * 255);
        lut[i * 4 + 2] = Math.round(b * 255);
        lut[i * 4 + 3] = 255;
    }
    return lut;
}
