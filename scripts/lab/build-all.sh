#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"

echo "[lab] building direct Wasm demos"
"$ROOT_DIR/scripts/lab/build-cxx-wasm.sh"

echo "[lab] preparing Python and Pyodide demos"
"$ROOT_DIR/scripts/lab/build-python-pyodide.sh"

echo "[lab] collecting artifacts"
"$ROOT_DIR/scripts/lab/collect-artifacts.sh"

echo "[lab] checking collected artifacts"
"$ROOT_DIR/scripts/lab/check-lab-artifacts.sh"