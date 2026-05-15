# wrtobin.github.io

This repository contains a static Jekyll site for public-facing material related to HPC, scientific software, computational science, technical writing, and browser-based Lab experiments.

## Structure

- `index.md`: homepage
- `capabilities.md`: technical areas
- `public-work.md`: open-source, talks, publications, and public artifacts
- `cv.md`: longer-form CV page
- `contact.md`: contact and profile links
- `assets/`: static site assets and collected Lab artifacts
- `cv/cv.tex`: source LaTeX CV retained in the repository but excluded from the published site output
- `docs/lab-build.md`: Lab package architecture, build, and deployment notes
- `_articles/`: self-published note drafts rendered as standalone pages
- `articles/index.md`: self-published notes index
- `lab/`: Lab landing page, runtime track pages, and collected experiment pages
- `lab-src/`: Lab source roots and optional Git submodules used to rebuild public-safe artifacts locally
- `scripts/lab/`: local Lab discovery, build, collection, cleanup, and validation scripts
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

Build the static output without serving:

```bash
bundle exec jekyll build
```

The generated site is written to `_site/`.

## Lab workflow

The main site remains plain static Jekyll. Lab experiments are packaged under `lab-src/` and collected into public static paths before deployment.

Initialize available submodules:

```bash
git submodule update --init --recursive
```

Discover Lab packages:

```bash
./scripts/lab/discover-experiments.sh
```

Build one Lab package by slug:

```bash
./scripts/lab/build-experiment.sh thermal-2d
```

Build all available Lab packages:

```bash
./scripts/lab/build-all.sh
```

Collect public artifacts for one package, or all packages:

```bash
./scripts/lab/collect-artifacts.sh thermal-2d
./scripts/lab/collect-artifacts.sh
```

Check collected artifacts:

```bash
./scripts/lab/check-lab-artifacts.sh
./scripts/lab/check-lab-artifacts.sh --strict
```

Serve locally after collection:

```bash
bundle exec jekyll serve --livereload
```

Useful preview paths:

- `http://127.0.0.1:4000/lab/`
- `http://127.0.0.1:4000/lab/cxx-wasm/`
- `http://127.0.0.1:4000/lab/python-pyodide/`
- `http://127.0.0.1:4000/lab/experiments/<slug>/`

Lab package details live in each package README and manifest. The top-level architecture contract is documented in `docs/lab-build.md`.

## Self-published notes

Add new notes under `_articles/` with frontmatter including at least `title`, `date`, `summary`, and `status`.

If a note should stay in the repository but not appear in the published site output yet, add:

```yaml
published: false
```

When that flag is present, a normal `bundle exec jekyll build` or `bundle exec jekyll serve` run will keep the note out of `_site/` until it is ready to be published.

## Deployment

This repository is already configured as a GitHub Pages site and includes a `CNAME` file for a custom domain.

For the current Lab setup:

- Build any required Lab artifacts locally on a machine with the needed package/submodule access.
- Run collection to copy only manifest-declared public files into `lab/experiments/`, `assets/lab/`, and `_data/lab_experiments.json`.
- Commit the generated static outputs that GitHub Pages should serve.
- Push the website repository normally.

GitHub Pages can serve already-collected files without access to private submodules.
