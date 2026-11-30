#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

VERSION="$(sed -n 's/^[[:space:]]*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' manifest.json | head -n 1)"
if [[ -z "$VERSION" ]]; then
  echo "Error: could not read version from manifest.json" >&2
  exit 1
fi

OUTPUT="timeworth-v${VERSION}.zip"
rm -f "$OUTPUT"

RUNTIME_PATHS=(
  "manifest.json"
  "popup.html"
  "popup.css"
  "popup-theme.js"
  "popup.js"
  "content.js"
  "content.css"
  "timeworth-calculations.js"
  "timeworth-storage.js"
  "timeworth-i18n.js"
  "_locales"
  "assets/icons"
)

if command -v zip >/dev/null 2>&1; then
  zip -r "$OUTPUT" "${RUNTIME_PATHS[@]}" -x "*.DS_Store" -x "*:Zone.Identifier"
elif command -v python3 >/dev/null 2>&1; then
  python3 - "$OUTPUT" "${RUNTIME_PATHS[@]}" <<'PY'
import os, sys, zipfile

output = sys.argv[1]
paths = sys.argv[2:]
with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as zf:
    for item in paths:
        if os.path.isdir(item):
            for root, _, files in os.walk(item):
                for file in sorted(files):
                    if file == ".DS_Store" or file.endswith(":Zone.Identifier"):
                        continue
                    full_path = os.path.join(root, file)
                    zf.write(full_path, full_path)
        else:
            zf.write(item, item)
PY
else
  echo "Error: neither 'zip' nor 'python3' is installed." >&2
  exit 1
fi

echo "Packaged: ${OUTPUT}"
