#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
STRICT=0
TARGET_SLUG=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --strict)
      STRICT=1
      ;;
    *)
      TARGET_SLUG="$1"
      ;;
  esac
  shift
done

python3 - "$ROOT_DIR" "$STRICT" "$TARGET_SLUG" <<'PY'
import glob
import json
import os
import sys

root_dir = sys.argv[1]
strict = sys.argv[2] == "1"
target_slug = sys.argv[3]
status = 0

def check_file(path, label, optional=False):
    global status
    if os.path.isfile(path):
        print(f"[lab] ok: {label}")
    elif optional:
        print(f"[lab] optional artifact missing: {label}")
        if strict:
            status = 1
    else:
        print(f"[lab] missing: {label}")
        status = 1

for manifest_path in sorted(glob.glob(os.path.join(root_dir, "assets", "lab", "*", "manifest.json"))):
    with open(manifest_path, encoding="utf-8") as handle:
        manifest = json.load(handle)

    slug = manifest.get("slug") or os.path.basename(os.path.dirname(manifest_path))
    if target_slug and slug != target_slug:
        continue

    check_file(manifest_path, f"manifest for {slug}")

    page = manifest.get("page") or {}
    if page.get("destination"):
        check_file(os.path.join(root_dir, page["destination"]), f"page for {slug}", page.get("optional", False))

    for asset in manifest.get("assets", []):
        destination = asset.get("destination")
        if not destination:
            continue
        check_file(
            os.path.join(root_dir, destination),
            f"{asset.get('type', 'asset')} for {slug}: {destination}",
            asset.get("optional", False),
        )

check_file(
    os.path.join(root_dir, "assets", "pyodide", "demos", "floating_point_lab.py"),
    "Python demo asset",
    optional=True,
)

sys.exit(status)
PY
