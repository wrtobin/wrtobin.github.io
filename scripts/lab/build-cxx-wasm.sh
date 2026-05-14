#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
SOURCE_ROOT="$ROOT_DIR/lab-src"
BUILD_ROOT="$ROOT_DIR/.lab-build/cxx-wasm"

mkdir -p "$BUILD_ROOT"

if ! command -v emcc >/dev/null 2>&1; then
  echo "[lab] emcc not found; skipping direct Wasm builds. Activate Emscripten to build C/C++ artifacts."
  exit 0
fi

if [[ ! -d "$SOURCE_ROOT" ]]; then
  echo "[lab] no lab-src directory found; nothing to build."
  exit 0
fi

found_any=0
built_any=0

while IFS= read -r experiment_dir; do
  found_any=1
  slug="$(basename "$experiment_dir")"
  output_dir="$BUILD_ROOT/$slug"
  mkdir -p "$output_dir"

  if [[ -f "$experiment_dir/build-emcc.sh" ]]; then
    echo "[lab] building $slug with experiment-provided build-emcc.sh"
    bash "$experiment_dir/build-emcc.sh" "$output_dir"
    built_any=1
    continue
  fi

  source_file=""
  if [[ -f "$experiment_dir/experiment.cpp" ]]; then
    source_file="$experiment_dir/experiment.cpp"
  elif [[ -f "$experiment_dir/summation.cpp" ]]; then
    source_file="$experiment_dir/summation.cpp"
  fi

  if [[ -z "$source_file" ]]; then
    echo "[lab] skipping $slug: no build-emcc.sh, experiment.cpp, or summation.cpp found"
    continue
  fi

  echo "[lab] building $slug from $(basename "$source_file")"
  emcc "$source_file" \
    -O3 \
    -std=c++17 \
    -s MODULARIZE=1 \
    -s EXPORT_ES6=1 \
    -s ENVIRONMENT=web \
    -s ALLOW_MEMORY_GROWTH=1 \
    -s EXPORTED_RUNTIME_METHODS='["HEAPF64"]' \
    -s EXPORTED_FUNCTIONS='["_malloc","_free","_naive_sum","_kahan_sum","_pairwise_sum"]' \
    -o "$output_dir/experiment.js"
  built_any=1
done < <(find "$SOURCE_ROOT" -type d -path '*/cxx-wasm/*' | sort)

if [[ "$found_any" -eq 0 ]]; then
  echo "[lab] no cxx-wasm experiment directories found under lab-src/"
elif [[ "$built_any" -eq 0 ]]; then
  echo "[lab] no direct Wasm artifacts were built"
fi
