#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"

echo "[lab] building manifest-declared experiments"
while IFS=$'\t' read -r slug _manifest_path; do
  [[ -z "$slug" ]] && continue
  "$ROOT_DIR/scripts/lab/build-experiment.sh" "$slug"
done < <("$ROOT_DIR/scripts/lab/discover-experiments.sh")

echo "[lab] preparing Python and Pyodide demos"
"$ROOT_DIR/scripts/lab/build-python-pyodide.sh"

echo "[lab] collecting artifacts"
"$ROOT_DIR/scripts/lab/collect-artifacts.sh"

echo "[lab] checking collected artifacts"
"$ROOT_DIR/scripts/lab/check-lab-artifacts.sh"
