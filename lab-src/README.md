# Lab source roots

Keep Lab build inputs under `lab-src/`.

- Public samples can live here directly.
- Optional private source repositories can be added as Git submodules.
- The public site should only serve collected artifacts from `assets/`, not these source trees.

Typical submodule commands:

```bash
git submodule add <repo-url> lab-src/<name>
git submodule update --init --recursive
git submodule update --remote --merge
```
