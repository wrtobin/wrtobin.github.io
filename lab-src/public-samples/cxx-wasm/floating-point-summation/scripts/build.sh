#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"

if ! command -v emcc >/dev/null 2>&1; then
  echo "[floating-point-summation] emcc not found; skipping Wasm build."
  exit 0
fi

mkdir -p "$DIST_DIR"

emcc "$ROOT_DIR/summation.cpp" \
  -O3 \
  -std=c++17 \
  -s MODULARIZE=1 \
  -s EXPORT_ES6=1 \
  -s ENVIRONMENT=web \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s EXPORTED_RUNTIME_METHODS='["HEAPF64"]' \
  -s EXPORTED_FUNCTIONS='["_malloc","_free","_naive_sum","_kahan_sum","_pairwise_sum"]' \
  -o "$DIST_DIR/experiment.js"

echo "[floating-point-summation] output: $DIST_DIR/experiment.js $DIST_DIR/experiment.wasm"
