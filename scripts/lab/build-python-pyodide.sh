#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
STAGE_ROOT="$ROOT_DIR/.lab-build/python-pyodide"
DEMO_STAGE_DIR="$STAGE_ROOT/demos"
WHEEL_STAGE_DIR="$STAGE_ROOT/wheels"

mkdir -p "$DEMO_STAGE_DIR" "$WHEEL_STAGE_DIR"

SOURCE_DEMO="$ROOT_DIR/lab-src/public-samples/python/floating_point_lab.py"
if [[ -f "$SOURCE_DEMO" ]]; then
  cp "$SOURCE_DEMO" "$DEMO_STAGE_DIR/floating_point_lab.py"
  echo "[lab] staged pure-Python demo from lab-src/public-samples/python/"
else
  echo "[lab] no public-sample Python demo source found; skipping pure-Python staging"
fi

PREBUILT_WHEEL_DIR="$ROOT_DIR/lab-src/python-kernels/dist"
if [[ -d "$PREBUILT_WHEEL_DIR" ]]; then
  copied_wheel=0
  while IFS= read -r wheel_path; do
    cp "$wheel_path" "$WHEEL_STAGE_DIR/"
    echo "[lab] staged wheel $(basename "$wheel_path")"
    copied_wheel=1
  done < <(find "$PREBUILT_WHEEL_DIR" -maxdepth 1 -type f -name '*.whl' | sort)

  if [[ "$copied_wheel" -eq 0 ]]; then
    echo "[lab] no Pyodide-compatible wheels found in lab-src/python-kernels/dist/"
  fi
else
  echo "[lab] no optional python-kernels wheel directory found; skipping wheel staging"
fi