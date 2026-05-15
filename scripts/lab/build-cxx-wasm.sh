#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"

if [[ $# -gt 0 ]]; then
  "$ROOT_DIR/scripts/lab/build-experiment.sh" "$1"
  exit 0
fi

python3 - "$ROOT_DIR" <<'PY' | while IFS= read -r slug; do
import glob
import json
import os
import sys

root_dir = sys.argv[1]
patterns = [
    "lab-src/*/manifest.json",
    "lab-src/*/labs/*/manifest.json",
    "lab-src/public-samples/*/*/manifest.json",
]

items = []
for pattern in patterns:
    for manifest_path in sorted(glob.glob(os.path.join(root_dir, pattern))):
        with open(manifest_path, encoding="utf-8") as handle:
            manifest = json.load(handle)
        if manifest.get("category") == "cxx-wasm" or manifest.get("runtime") == "direct-wasm":
            items.append((manifest.get("order", 1000), manifest.get("slug")))

for _order, slug in sorted(item for item in items if item[1]):
    print(slug)
PY
  "$ROOT_DIR/scripts/lab/build-experiment.sh" "$slug"
done
