#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
STRICT=0

if [[ "${1:-}" == "--strict" ]]; then
  STRICT=1
fi

status=0

require_file() {
  local file_path="$1"
  local label="$2"

  if [[ -f "$file_path" ]]; then
    echo "[lab] ok: $label"
  else
    echo "[lab] missing: $label"
    status=1
  fi
}

optional_file() {
  local file_path="$1"
  local label="$2"

  if [[ -f "$file_path" ]]; then
    echo "[lab] ok: $label"
  else
    echo "[lab] optional artifact missing: $label"
    if [[ "$STRICT" -eq 1 ]]; then
      status=1
    fi
  fi
}

require_file "$ROOT_DIR/assets/pyodide/demos/floating_point_lab.py" "Python demo asset"

while IFS= read -r metadata_path; do
  experiment_dir="$(dirname "$metadata_path")"
  slug="$(basename "$experiment_dir")"
  require_file "$metadata_path" "metadata for $slug"
  optional_file "$experiment_dir/experiment.js" "direct Wasm JS for $slug"
  optional_file "$experiment_dir/experiment.wasm" "direct Wasm binary for $slug"
done < <(find "$ROOT_DIR/assets/wasm" -type f -name 'metadata.json' | sort)

if [[ ! -d "$ROOT_DIR/assets/pyodide/wheels" ]]; then
  echo "[lab] optional wheel directory missing: assets/pyodide/wheels/"
  if [[ "$STRICT" -eq 1 ]]; then
    status=1
  fi
fi

exit "$status"