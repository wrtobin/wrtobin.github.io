#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
FORMAT="${1:-text}"

python3 - "$ROOT_DIR" "$FORMAT" <<'PY'
import glob
import json
import os
import sys

root_dir = sys.argv[1]
fmt = sys.argv[2]

patterns = [
    "lab-src/*/manifest.json",
    "lab-src/*/labs/*/manifest.json",
    "lab-src/public-samples/*/*/manifest.json",
]

seen = set()
experiments = []

for pattern in patterns:
    for manifest_path in sorted(glob.glob(os.path.join(root_dir, pattern))):
        manifest_path = os.path.abspath(manifest_path)
        if manifest_path in seen:
            continue
        seen.add(manifest_path)

        try:
            with open(manifest_path, encoding="utf-8") as handle:
                manifest = json.load(handle)
        except Exception as exc:
            print(f"[lab] skipping unreadable manifest {manifest_path}: {exc}", file=sys.stderr)
            continue

        slug = manifest.get("slug")
        if not slug:
            print(f"[lab] skipping manifest without slug: {manifest_path}", file=sys.stderr)
            continue

        experiments.append({
            "slug": slug,
            "manifest_path": os.path.relpath(manifest_path, root_dir),
            "package_dir": os.path.relpath(os.path.dirname(manifest_path), root_dir),
            "title": manifest.get("title") or manifest.get("name") or slug,
            "category": manifest.get("category", ""),
            "runtime": manifest.get("runtime", ""),
            "order": manifest.get("order", 1000),
        })

experiments.sort(key=lambda item: (item["order"], item["slug"]))

if fmt == "--json":
    json.dump(experiments, sys.stdout, indent=2)
    print()
else:
    for item in experiments:
        print(f"{item['slug']}\t{item['manifest_path']}")
PY
