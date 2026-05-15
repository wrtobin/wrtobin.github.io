// Loads the thermal-2d Wasm module and wraps it with convenient accessors.
// Returns { sim, module, heapF32, error }.
//
// sim is a Thermal2D embind instance. heapF32 is module.HEAPF32 (may change
// after ALLOW_MEMORY_GROWTH resizes the heap — always re-derive slices after
// calling sim.step()).

import { loadJsonIfExists } from "../../js/lab/lab-common.js";

let _cached = null;

export async function loadThermal2D(metadataUrl) {
    if (_cached) return _cached;

    _cached = (async () => {
        const metadata = await loadJsonIfExists(metadataUrl);
        if (!metadata || !metadata.artifacts || !metadata.artifacts.js) {
            return { sim: null, module: null, heapF32: null,
                     error: new Error("Wasm metadata missing or incomplete") };
        }

        try {
            const base = new URL(metadataUrl, window.location.href);
            const jsUrl = new URL(metadata.artifacts.js, base).href;
            const imported = await import(jsUrl);
            const factory  = imported.default;
            if (typeof factory !== "function") {
                throw new Error("Emscripten module factory not found in artifact JS");
            }
            const mod = await factory();
            if (!mod.Thermal2D) {
                throw new Error("Thermal2D class not exported from Wasm module (embind missing?)");
            }
            return { sim: null, module: mod, heapF32: mod.HEAPF32, error: null, metadata };
        } catch (err) {
            return { sim: null, module: null, heapF32: null, error: err };
        }
    })();

    return _cached;
}

// Create a new Thermal2D instance from a loaded module.
export function createSim(module, nx, ny) {
    return new module.Thermal2D(nx, ny);
}

// Convenience: get a Float32Array view of the temperature field.
// Must be called after each step() because memory may have grown.
export function getTempView(module, sim) {
    const ptr = sim.getTemperaturePtr();
    const n   = sim.getNx() * sim.getNy();
    return new Float32Array(module.HEAPF32.buffer, ptr, n);
}

export function getAlphaView(module, sim) {
    const ptr = sim.getAlphaPtr();
    const n   = sim.getNx() * sim.getNy();
    return new Float32Array(module.HEAPF32.buffer, ptr, n);
}

export function getSourceView(module, sim) {
    const ptr = sim.getSourcePtr();
    const n   = sim.getNx() * sim.getNy();
    return new Float32Array(module.HEAPF32.buffer, ptr, n);
}
