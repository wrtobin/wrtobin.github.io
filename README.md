# wrtobin.github.io

This repository contains a static Jekyll site for public-facing material related to HPC, scientific software, computational science, technical writing, and browser-based Lab experiments.

## Structure

- `index.md`: homepage
- `capabilities.md`: technical areas
- `public-work.md`: open-source, talks, publications, and public artifacts
- `cv.md`: longer-form CV page
- `contact.md`: contact and profile links
- `assets/`: static Lab runtime assets such as browser JavaScript, metadata, Wasm, and Pyodide files
- `cv/cv.tex`: source LaTeX CV retained in the repository but excluded from the published site output
- `docs/lab-build.md`: Lab architecture, build, and deployment notes
- `_articles/`: self-published note drafts rendered as standalone pages
- `articles/index.md`: self-published notes index
- `lab/`: Lab landing page and isolated demos
- `lab-src/`: Lab source roots and optional Git submodules used to rebuild public-safe artifacts locally
- `scripts/lab/`: local Lab build, collection, cleanup, and validation scripts
- `archive/legacy-homepage.md`: preserved content from the pre-refactor homepage
- `grad.md`: archived graduate and postdoctoral material

## Local development

Install Ruby and Bundler if they are not already available:

```bash
gem install bundler
bundle install
```

Run a local preview server:

```bash
bundle exec jekyll clean
bundle exec jekyll serve --livereload
```

The site will be available at `http://127.0.0.1:4000/`.

Lab pages can then be previewed at:

- `http://127.0.0.1:4000/lab/`
- `http://127.0.0.1:4000/lab/cxx-wasm/`
- `http://127.0.0.1:4000/lab/python-pyodide/`
- `http://127.0.0.1:4000/lab/experiments/floating-point-summation/`

Build the static output without serving:

```bash
bundle exec jekyll build
```

The generated site is written to `_site/`.

## Self-published notes

Add new notes under `_articles/` with frontmatter including at least `title`, `date`, `summary`, and `status`.

If a note should stay in the repository but not appear in the published site output yet, add:

```yaml
published: false
```

When that flag is present, a normal `bundle exec jekyll build` or `bundle exec jekyll serve` run will keep the note out of `_site/` until it is ready to be published.

## Lab

The main site remains plain static Jekyll. Lab demos are isolated so browser-side JavaScript and static experiment assets do not affect the rest of the site.

- Source lives under `lab-src/`, including optional private submodules.
- Served artifacts live under `assets/`.
- Jekyll pages live under `lab/` and do not inspect private submodule contents.
- The public site only serves browser-ready assets such as HTML, CSS, JavaScript, WebAssembly, and optional Pyodide files.

These demos are public-safe toy experiments for demonstrating numerical and scientific-computing concepts in the browser. They are not derived from controlled work, production systems, or non-public datasets.

### Submodules

Use `lab-src/` as the default parent directory for Lab source repositories:

```bash
git submodule add <repo-url> lab-src/<name>
git submodule update --init --recursive
git submodule update --remote --merge
```

Private submodules are optional for normal site preview. They are only needed when you want to rebuild artifacts from those sources locally.

### Build Lab artifacts locally

Build everything that is available locally:

```bash
./scripts/lab/build-all.sh
```

Build only the direct Wasm sample:

```bash
./scripts/lab/build-cxx-wasm.sh
./scripts/lab/collect-artifacts.sh
```

Prepare the Python and Pyodide sample assets:

```bash
./scripts/lab/build-python-pyodide.sh
./scripts/lab/collect-artifacts.sh
```

Check the collected assets:

```bash
./scripts/lab/check-lab-artifacts.sh
./scripts/lab/check-lab-artifacts.sh --strict
```

Cleanup only generated Lab runtime artifacts:

```bash
./scripts/lab/clean-lab-artifacts.sh
```

Notes:

- Do not open Wasm pages with `file://`; use the local Jekyll server.
- Direct C/C++ Wasm builds require an active Emscripten toolchain and `emcc` on `PATH`.
- Pyodide demos use network-loaded runtime assets by default unless you vendor them locally.
- Optional Pyodide-compatible wheels can be copied into `assets/pyodide/wheels/`, but they are not required for the baseline demo.

The direct Wasm floating-point summation page will still render and run with a JavaScript fallback when built Wasm artifacts are absent, so missing private submodules do not block normal site preview.

### Deployment modes

Mode 1 is preferred for this repository:

- Build Lab artifacts locally on a machine that has any required submodule access.
- Copy the public artifacts into `assets/`.
- Commit the generated runtime artifacts that should be served.
- Push the website repository normally. GitHub Pages only needs the static outputs.

Mode 2 is possible but not implemented here:

- CI checks out private submodules with configured credentials.
- CI builds Lab artifacts and deploys the resulting Pages site.
- This requires careful secrets management and explicit artifact-safety review.

## Deployment

This repository is already configured as a GitHub Pages site and includes a `CNAME` file for a custom domain.

If GitHub Pages remains configured to build from the default branch, deployment is simply:

```bash
git push origin <default-branch>
```

For the current Lab setup, GitHub Pages serves the already-generated files committed under `assets/`. It does not need access to private submodules unless you later choose to move Lab builds into CI.

If you want to verify the exact publishing configuration in GitHub, check the repository Pages settings after pushing.
