#!/usr/bin/env bash
# Build the 奇門遁甲 interactive page for both Hermes hosts:
#   - Web UI dashboard plugin: dashboard/dist/index.js (IIFE)
#   - Desktop app plugin:      /opt/data/desktop-plugins/qimen/plugin.js (ESM)
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ESBUILD="${ESBUILD_BIN:-/opt/data/cache/scratch/arena-harness/node_modules/.bin/esbuild}"
if [ ! -x "$ESBUILD" ]; then ESBUILD="$(command -v esbuild || true)"; fi
if [ -z "$ESBUILD" ] || [ ! -x "$ESBUILD" ]; then echo "esbuild not found (set ESBUILD_BIN)" >&2; exit 1; fi
DESKTOP_OUT="${DESKTOP_PLUGIN_OUT:-/opt/data/desktop-plugins/qimen/plugin.js}"
mkdir -p "$(dirname "$DESKTOP_OUT")"

"$ESBUILD" "$ROOT/dashboard/src/index.jsx" \
  --bundle --format=iife \
  --jsx-factory=h --jsx-fragment=Fragment \
  --target=es2019 --minify --legal-comments=none \
  --outfile="$ROOT/dashboard/dist/index.js"
echo "built web bundle: $ROOT/dashboard/dist/index.js ($(wc -c < "$ROOT/dashboard/dist/index.js") bytes)"

"$ESBUILD" "$ROOT/desktop/src/plugin.jsx" \
  --bundle --format=esm \
  --external:react --external:@hermes/plugin-sdk \
  --jsx-factory=h --jsx-fragment=Fragment \
  --loader:.css=text \
  --target=es2020 --minify --legal-comments=none \
  --outfile="$DESKTOP_OUT"
echo "built desktop plugin: $DESKTOP_OUT ($(wc -c < "$DESKTOP_OUT") bytes)"
