# Lab build architecture

## Goals

- Keep the public website as a static Jekyll site.
- Keep Lab build inputs separate from served Lab artifacts.
- Allow one or more Lab source repositories under `lab-src/`, including private submodules.
- Ensure normal site preview still works when optional private submodules are absent.
- Publish only browser-ready assets such as HTML, CSS, JavaScript, WebAssembly, metadata, and optional Pyodide assets.

These are public-safe toy experiments for demonstrating numerical and scientific-computing concepts in the browser. They are not derived from controlled work, production systems, or non-public datasets.

## Repository model

```text
lab/
  index.md
  cxx-wasm.md
  python-pyodide.md
  experiments/
    floating-point-summation.md

assets/
  css/
    lab.css
  js/
    lab/
      lab-common.js
      cxx-wasm-loader.js
      pyodide-loader.js
  wasm/
    floating-point-summation/
      metadata.json
      experiment.js
      experiment.wasm
  pyodide/
    demos/
      floating_point_lab.py
    wheels/

lab-src/
  public-samples/
  <optional-private-submodule>/

scripts/
  lab/
    build-all.sh
    build-cxx-wasm.sh
    build-python-pyodide.sh
    collect-artifacts.sh
    clean-lab-artifacts.sh
    check-lab-artifacts.sh
```

The page tree under `lab/` contains only Jekyll content and lightweight loaders. All served runtime artifacts live under `assets/`.

## Runtime tracks

### Direct compiled Wasm kernels

Pipeline:

```text
C or C++ source
  -> emcc
  -> experiment.js + experiment.wasm
  -> assets/wasm/<experiment>/
  -> static Jekyll page
```

Current sample:

- `lab-src/public-samples/cxx-wasm/floating-point-summation/summation.cpp`
- exported functions: `naive_sum`, `pairwise_sum`, `kahan_sum`
- metadata path: `assets/wasm/floating-point-summation/metadata.json`

If `emcc` is not available, the main site still builds. The direct Wasm page falls back to a browser-side implementation and reports that the compiled artifact is missing.

### Python in the browser with Pyodide

Pipeline:

```text
Python source
  -> copied into assets/pyodide/demos/
  -> loaded by Pyodide after user interaction
  -> static Jekyll page
```

Current sample:

- `lab-src/public-samples/python/floating_point_lab.py`
- copied artifact: `assets/pyodide/demos/floating_point_lab.py`
- runtime loaded only after clicking the start button on `/lab/python-pyodide/`

The baseline example is pure Python. No extra packages are required.

### Optional advanced Python native extensions

Optional path only:

```text
Cython or pybind11 source
  -> Pyodide-compatible wheel build
  -> assets/pyodide/wheels/
  -> installed inside Pyodide with micropip
```

This repository only scaffolds the wheel location and collection path. A package-specific Pyodide native-extension build is not mandatory for the baseline Lab setup.

## Local workflows

### Initialize submodules

```bash
git submodule add <repo-url> lab-src/<name>
git submodule update --init --recursive
git submodule update --remote --merge
```

Notes:

- Private submodules are only required if you need to rebuild their public artifacts.
- GitHub Pages can serve the generated artifacts without cloning private submodules.
- Do not expose private repository URLs or local filesystem paths in public metadata.

### Build all available Lab artifacts

```bash
./scripts/lab/build-all.sh
```

This script:

- builds any supported direct Wasm source found under `lab-src/`
- stages the pure-Python demo asset
- collects staged artifacts into `assets/`
- runs the artifact checker in non-strict mode

### Build direct Wasm artifacts

```bash
./scripts/lab/build-cxx-wasm.sh
./scripts/lab/collect-artifacts.sh
```

Expected toolchain:

- active Emscripten environment
- `emcc` available on `PATH`

Default build flags:

```text
-O3
-std=c++17
-s MODULARIZE=1
-s EXPORT_ES6=1
-s ENVIRONMENT=web
-s ALLOW_MEMORY_GROWTH=1
-s EXPORTED_FUNCTIONS=["_malloc","_free","_naive_sum","_kahan_sum","_pairwise_sum"]
```

The current sample writes its build output into `.lab-build/cxx-wasm/floating-point-summation/` before collection.

### Prepare Python and Pyodide artifacts

```bash
./scripts/lab/build-python-pyodide.sh
./scripts/lab/collect-artifacts.sh
```

What this does today:

- copies the public-safe pure-Python demo into `.lab-build/python-pyodide/demos/`
- copies any prebuilt Pyodide-compatible wheels from `lab-src/python-kernels/dist/` when present
- does not require `pyodide-build` or `micropip` for the baseline demo

Pyodide runtime notes:

- the page uses a CDN-hosted Pyodide runtime by default
- the first start has visible startup latency
- subsequent loads are usually faster because the browser caches the runtime assets
- vendor the runtime locally if you need offline behavior

### Collect artifacts

```bash
./scripts/lab/collect-artifacts.sh
```

Safety rules:

- copies only `experiment.js`, `experiment.wasm`, `metadata.json`, `.py`, and `.whl` artifacts
- does not copy `.git/`, source trees, docs, secrets, or build logs
- keeps public page content under `lab/` separate from runtime assets under `assets/`

### Check artifacts

```bash
./scripts/lab/check-lab-artifacts.sh
./scripts/lab/check-lab-artifacts.sh --strict
```

- non-strict mode reports missing optional Wasm artifacts without failing
- strict mode fails if expected compiled artifacts are missing

### Clean generated artifacts

```bash
./scripts/lab/clean-lab-artifacts.sh
```

This removes generated direct Wasm runtime artifacts, optional wheels, and the `.lab-build/` staging tree. It does not delete hand-written Jekyll pages.

## Local preview

Use the normal Jekyll server:

```bash
bundle exec jekyll serve --livereload
```

Preview URLs:

- `http://127.0.0.1:4000/lab/`
- `http://127.0.0.1:4000/lab/cxx-wasm/`
- `http://127.0.0.1:4000/lab/python-pyodide/`
- `http://127.0.0.1:4000/lab/experiments/floating-point-summation/`

Do not open Wasm pages with `file://`; fetch-based and module-based assets should be served over HTTP.

## Deployment modes

### Mode 1: commit built artifacts

Preferred for this repository.

- local machine with submodule access builds Lab artifacts
- build scripts copy the public runtime assets into `assets/`
- the website repository commits those public artifacts
- GitHub Pages serves the committed static files without private-submodule access

### Mode 2: CI builds artifacts

Not implemented in this pass.

- CI checks out private submodules using configured credentials
- CI builds the public Lab artifacts and deploys Pages
- this requires careful secrets management and explicit artifact-safety review

## Artifact-safety rules

- Do not copy private source into `assets/`.
- Do not expose private repository URLs in public metadata unless explicitly configured.
- Do not embed local filesystem paths in HTML, JavaScript, or metadata.
- Do not include build logs or environment variables in public pages.
- Avoid source maps for private compiled artifacts unless explicitly requested.

## Expected committed outputs

Mode 1 usually commits:

- `lab/` pages
- `assets/css/lab.css`
- `assets/js/lab/*.js`
- `assets/pyodide/demos/floating_point_lab.py`
- `assets/wasm/<experiment>/metadata.json`
- built `experiment.js` and `experiment.wasm` files when available and intended to be served
- optional Pyodide-compatible `.whl` files when they are public-safe and intentionally deployed
