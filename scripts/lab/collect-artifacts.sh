#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
TARGET_SLUG="${1:-}"

python3 - "$ROOT_DIR" "$TARGET_SLUG" <<'PY'
import glob
import json
import os
import shutil
import sys

root_dir, target_slug = sys.argv[1], sys.argv[2]

patterns = [
    "lab-src/*/manifest.json",
    "lab-src/*/labs/*/manifest.json",
    "lab-src/public-samples/*/*/manifest.json",
]

generated_pages = []
data_rows = []
status = 0
seen = set()

def rel(path):
    return os.path.relpath(path, root_dir)

def add_generated_header(content, header):
    lines = content.splitlines(keepends=True)
    if lines and lines[0].strip() == "---":
        for index in range(1, len(lines)):
            if lines[index].strip() == "---":
                return "".join(lines[:index + 1]) + header + "".join(lines[index + 1:])
    return header + content

def copy_file(source, destination, *, optional=False, generated_header=None):
    global status
    if not os.path.isfile(source):
        message = "optional artifact missing" if optional else "missing required artifact"
        print(f"[lab] {message}: {rel(source)}")
        if not optional:
            status = 1
        return False

    os.makedirs(os.path.dirname(destination), exist_ok=True)
    if generated_header:
        with open(source, encoding="utf-8") as src, open(destination, "w", encoding="utf-8") as dst:
            dst.write(add_generated_header(src.read(), generated_header))
    else:
        shutil.copy2(source, destination)
    print(f"[lab] collected {rel(destination)}")
    return True

for pattern in patterns:
    for manifest_path in sorted(glob.glob(os.path.join(root_dir, pattern))):
        manifest_path = os.path.abspath(manifest_path)
        if manifest_path in seen:
            continue
        seen.add(manifest_path)

        with open(manifest_path, encoding="utf-8") as handle:
            manifest = json.load(handle)

        slug = manifest.get("slug")
        if not slug:
            continue

        package_dir = os.path.dirname(manifest_path)
        page = manifest.get("page") or {}
        page_destination = page.get("destination")
        page_url = None
        media = manifest.get("media") or {}
        media_url = ""
        media_alt = media.get("alt", "")

        if page_destination:
            if page_destination.endswith("/index.md"):
                page_url = "/" + page_destination[:-len("index.md")]
            elif page_destination.endswith(".md"):
                page_url = "/" + page_destination[:-3] + "/"

        should_collect = not target_slug or slug == target_slug

        if page.get("source") and page_destination:
            source = os.path.join(package_dir, page["source"])
            destination = os.path.join(root_dir, page_destination)
            header = f"<!-- Generated from {rel(package_dir)}; do not edit directly. -->\n"
            if should_collect and copy_file(source, destination, optional=page.get("optional", False), generated_header=header):
                generated_pages.append(page_destination)

        if should_collect:
            if media.get("source") and media.get("destination"):
                media_source = os.path.join(package_dir, media["source"])
                media_destination = os.path.join(root_dir, media["destination"])
                if copy_file(media_source, media_destination, optional=media.get("optional", False)):
                    media_url = "/" + media["destination"]

            for asset in manifest.get("assets", []):
                source = os.path.join(package_dir, asset["source"])
                destination = os.path.join(root_dir, asset["destination"])
                copy_file(source, destination, optional=asset.get("optional", False))

            manifest_destination = os.path.join(root_dir, "assets", "lab", slug, "manifest.json")
            copy_file(manifest_path, manifest_destination)
        elif media.get("destination"):
            media_url = "/" + media["destination"]

        data_rows.append({
            "slug": slug,
            "title": manifest.get("title") or manifest.get("name") or slug,
            "summary": manifest.get("summary") or manifest.get("description") or "",
            "category": manifest.get("category", ""),
            "runtime": manifest.get("runtime", ""),
            "language": manifest.get("language", ""),
            "renderer": manifest.get("renderer", ""),
            "public_safe": bool(manifest.get("public_safe", False)),
            "source_public": bool(manifest.get("source_public", False)),
            "tags": manifest.get("tags", []),
            "order": manifest.get("order", 1000),
            "url": page_url or manifest.get("url") or f"/lab/experiments/{slug}/",
            "media": {
                "url": media_url,
                "alt": media_alt,
            } if media_url else {},
        })

data_rows.sort(key=lambda row: (row["order"], row["slug"]))
data_path = os.path.join(root_dir, "_data", "lab_experiments.json")
os.makedirs(os.path.dirname(data_path), exist_ok=True)
with open(data_path, "w", encoding="utf-8") as handle:
    json.dump(data_rows, handle, indent=2)
    handle.write("\n")
print(f"[lab] wrote {rel(data_path)}")

sys.exit(status)
PY

PY_STAGE_ROOT="$ROOT_DIR/.lab-build/python-pyodide"
PY_DEMO_ASSET_ROOT="$ROOT_DIR/assets/pyodide/demos"
PY_WHEEL_ASSET_ROOT="$ROOT_DIR/assets/pyodide/wheels"

mkdir -p "$PY_DEMO_ASSET_ROOT" "$PY_WHEEL_ASSET_ROOT"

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
