#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
BUILD_ROOT="$ROOT_DIR/.lab-build"
PY_WHEEL_ASSET_ROOT="$ROOT_DIR/assets/pyodide/wheels"
TARGET_SLUG="${1:-}"

if [[ -d "$BUILD_ROOT" ]]; then
  rm -rf "$BUILD_ROOT"
  echo "[lab] removed $BUILD_ROOT"
fi

if [[ -n "$TARGET_SLUG" ]]; then
  rm -rf "$ROOT_DIR/assets/lab/$TARGET_SLUG" "$ROOT_DIR/lab/experiments/$TARGET_SLUG"
  echo "[lab] removed collected artifacts for $TARGET_SLUG"
else
  if [[ -d "$ROOT_DIR/assets/lab" ]]; then
    find "$ROOT_DIR/assets/lab" -mindepth 1 -maxdepth 1 -type d -print -exec rm -rf {} +
  fi
  if [[ -d "$ROOT_DIR/lab/experiments" ]]; then
    find "$ROOT_DIR/lab/experiments" -mindepth 1 -maxdepth 1 -type d -print -exec rm -rf {} +
  fi
  rm -f "$ROOT_DIR/_data/lab_experiments.json"
fi

if [[ -d "$PY_WHEEL_ASSET_ROOT" ]]; then
  find "$PY_WHEEL_ASSET_ROOT" -mindepth 1 -maxdepth 1 -type f -name '*.whl' -print -delete
fi
