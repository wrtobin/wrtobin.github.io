#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"

if [[ $# -ne 1 ]]; then
  echo "usage: $0 <experiment-slug>" >&2
  exit 2
fi

TARGET_SLUG="$1"

experiment_info="$(
  python3 - "$ROOT_DIR" "$TARGET_SLUG" <<'PY'
import glob
import json
import os
import sys

root_dir, target_slug = sys.argv[1], sys.argv[2]
patterns = [
    "lab-src/*/manifest.json",
    "lab-src/*/labs/*/manifest.json",
    "lab-src/public-samples/*/*/manifest.json",
]

for pattern in patterns:
    for manifest_path in sorted(glob.glob(os.path.join(root_dir, pattern))):
        with open(manifest_path, encoding="utf-8") as handle:
            manifest = json.load(handle)
        if manifest.get("slug") != target_slug:
            continue
        build = manifest.get("build") or {}
        print("\t".join([
            os.path.relpath(os.path.dirname(manifest_path), root_dir),
            build.get("script", ""),
            "1" if build.get("optional", False) else "0",
        ]))
        sys.exit(0)

sys.exit(1)
PY
)" || {
  echo "[lab] experiment not found: $TARGET_SLUG" >&2
  exit 1
}

IFS=$'\t' read -r package_dir build_script build_optional <<< "$experiment_info"

if [[ -z "$build_script" ]]; then
  if [[ "$build_optional" == "1" ]]; then
    echo "[lab] $TARGET_SLUG has no build script; skipping optional build"
    exit 0
  fi
  echo "[lab] $TARGET_SLUG manifest does not declare a build script" >&2
  exit 1
fi

if [[ ! -f "$ROOT_DIR/$package_dir/$build_script" ]]; then
  if [[ "$build_optional" == "1" ]]; then
    echo "[lab] $TARGET_SLUG optional build script is missing: $build_script"
    exit 0
  fi
  echo "[lab] $TARGET_SLUG build script is missing: $build_script" >&2
  exit 1
fi

echo "[lab] building $TARGET_SLUG with $package_dir/$build_script"
(
  cd "$ROOT_DIR/$package_dir"
  bash "$build_script"
)
