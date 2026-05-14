#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
WASM_STAGE_ROOT="$ROOT_DIR/.lab-build/cxx-wasm"
PY_STAGE_ROOT="$ROOT_DIR/.lab-build/python-pyodide"
WASM_ASSET_ROOT="$ROOT_DIR/assets/wasm"
PY_DEMO_ASSET_ROOT="$ROOT_DIR/assets/pyodide/demos"
PY_WHEEL_ASSET_ROOT="$ROOT_DIR/assets/pyodide/wheels"

mkdir -p "$WASM_ASSET_ROOT" "$PY_DEMO_ASSET_ROOT" "$PY_WHEEL_ASSET_ROOT"

if [[ -d "$WASM_STAGE_ROOT" ]]; then
  while IFS= read -r experiment_dir; do
    slug="$(basename "$experiment_dir")"
    destination_dir="$WASM_ASSET_ROOT/$slug"
    mkdir -p "$destination_dir"

    for artifact_name in experiment.js experiment.wasm metadata.json; do
      if [[ -f "$experiment_dir/$artifact_name" ]]; then
        cp "$experiment_dir/$artifact_name" "$destination_dir/$artifact_name"
        echo "[lab] collected $slug/$artifact_name"
      fi
    done

    metadata_path="$destination_dir/metadata.json"
    if [[ ! -f "$metadata_path" ]]; then
      cat > "$metadata_path" <<EOF
{
  "name": "$slug",
  "slug": "$slug",
  "runtime": "direct-wasm",
  "language": "c++",
  "source_public": false,
  "description": "Toy browser-runnable numerical demo.",
  "artifacts": {
    "js": "experiment.js",
    "wasm": "experiment.wasm"
  }
}
EOF
      echo "[lab] wrote default metadata for $slug"
    fi
  done < <(find "$WASM_STAGE_ROOT" -mindepth 1 -maxdepth 1 -type d | sort)
fi

if [[ -d "$PY_STAGE_ROOT/demos" ]]; then
  while IFS= read -r demo_path; do
    cp "$demo_path" "$PY_DEMO_ASSET_ROOT/$(basename "$demo_path")"
    echo "[lab] collected Python demo $(basename "$demo_path")"
  done < <(find "$PY_STAGE_ROOT/demos" -maxdepth 1 -type f -name '*.py' | sort)
fi

if [[ -d "$PY_STAGE_ROOT/wheels" ]]; then
  while IFS= read -r wheel_path; do
    cp "$wheel_path" "$PY_WHEEL_ASSET_ROOT/$(basename "$wheel_path")"
    echo "[lab] collected wheel $(basename "$wheel_path")"
  done < <(find "$PY_STAGE_ROOT/wheels" -maxdepth 1 -type f -name '*.whl' | sort)
fi