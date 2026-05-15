# Lab package architecture

The Lab is a static Jekyll area for browser-runnable experiments. The website repository owns generic discovery, build orchestration, artifact collection, index rendering, and static serving. Each experiment package owns its page content, styles, JavaScript, WebAssembly outputs, examples, docs, and build details.

## Package contract

Experiment packages are discovered from `manifest.json` files under `lab-src/`:

```text
lab-src/<slug>/manifest.json
lab-src/<group>/labs/<slug>/manifest.json
lab-src/public-samples/<runtime>/<slug>/manifest.json
```

A package should look like:

```text
manifest.json
pages/index.md
assets/css/experiment.css
assets/js/main.js
dist/
examples/
docs/
scripts/build.sh
scripts/check.sh
scripts/clean.sh
```

The manifest is the only contract the website scripts read. Per-experiment filenames, source paths, renderer details, and build flags belong in the package, not in top-level scripts.

## Manifest schema

Required or commonly used fields:

```json
{
  "schema_version": 1,
  "slug": "example-slug",
  "title": "Example Experiment",
  "summary": "Short public description.",
  "category": "cxx-wasm",
  "runtime": "direct-wasm",
  "language": "c++",
  "renderer": "html",
  "public_safe": true,
  "source_public": false,
  "page": {
    "source": "pages/index.md",
    "destination": "lab/experiments/example-slug/index.md"
  },
  "assets": [
    {
      "source": "assets/js/main.js",
      "destination": "assets/lab/example-slug/main.js",
      "type": "js"
    },
    {
      "source": "dist/experiment.wasm",
      "destination": "assets/lab/example-slug/experiment.wasm",
      "type": "wasm",
      "optional": true
    }
  ],
  "artifacts": {
    "js": "experiment.js",
    "wasm": "experiment.wasm"
  },
  "build": {
    "script": "scripts/build.sh",
    "optional": true
  },
  "check": {
    "script": "scripts/check.sh",
    "optional": true
  },
  "clean": {
    "script": "scripts/clean.sh",
    "optional": true
  },
  "tags": ["wasm"],
  "order": 10
}
```

`source` paths are relative to the package directory. `destination` paths are relative to the website repository root. Optional assets may be absent without breaking collection; required assets fail collection if missing.

## Lifecycle

Discover packages:

```bash
./scripts/lab/discover-experiments.sh
```

Build one package:

```bash
./scripts/lab/build-experiment.sh <slug>
```

Build every discovered package and collect outputs:

```bash
./scripts/lab/build-all.sh
```

Collect one package, or all packages:

```bash
./scripts/lab/collect-artifacts.sh <slug>
./scripts/lab/collect-artifacts.sh
```

Check collected public artifacts:

```bash
./scripts/lab/check-lab-artifacts.sh
./scripts/lab/check-lab-artifacts.sh --strict
```

Clean collected Lab outputs under constrained generated paths:

```bash
./scripts/lab/clean-lab-artifacts.sh <slug>
./scripts/lab/clean-lab-artifacts.sh
```

## Generated outputs

Collection writes:

```text
lab/experiments/<slug>/index.md
assets/lab/<slug>/manifest.json
assets/lab/<slug>/<declared public assets>
_data/lab_experiments.json
```

Collected pages receive a generated-file comment and should not be edited directly. Edit the package page under `lab-src/` and run collection again.

For GitHub Pages deployment, commit the collected static outputs that should be served. GitHub Pages does not need access to private submodules if the generated files are already committed.

## Privacy and safety rules

- Do not copy private source directories into `assets/`.
- Do not declare source maps, build logs, credentials, local paths, or repository URLs as public assets.
- Keep package-specific numerical models, renderer internals, and build flags in the package README/docs.
- Keep top-level scripts generic and manifest-driven.
- Missing private submodules should not prevent Jekyll from building already-collected pages and assets.

## Local preview

```bash
git submodule update --init --recursive
./scripts/lab/discover-experiments.sh
./scripts/lab/build-experiment.sh thermal-2d
./scripts/lab/collect-artifacts.sh thermal-2d
bundle exec jekyll serve --livereload
```

The slug above is only an example. Any package with a valid manifest can use the same workflow.
