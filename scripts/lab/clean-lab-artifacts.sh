#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
BUILD_ROOT="$ROOT_DIR/.lab-build"
WASM_ASSET_ROOT="$ROOT_DIR/assets/wasm"
PY_WHEEL_ASSET_ROOT="$ROOT_DIR/assets/pyodide/wheels"

if [[ -d "$BUILD_ROOT" ]]; then
  rm -rf "$BUILD_ROOT"
  echo "[lab] removed $BUILD_ROOT"
fi

if [[ -d "$WASM_ASSET_ROOT" ]]; then
  find "$WASM_ASSET_ROOT" -mindepth 2 -maxdepth 2 -type f \( -name 'experiment.js' -o -name 'experiment.wasm' \) -print -delete
fi

if [[ -d "$PY_WHEEL_ASSET_ROOT" ]]; then
  find "$PY_WHEEL_ASSET_ROOT" -mindepth 1 -maxdepth 1 -type f -name '*.whl' -print -delete
fi