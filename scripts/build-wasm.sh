#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CUBIOMES_DIR="$ROOT/vendor/cubiomes"
OUT_DIR="$ROOT/public/wasm"

if ! command -v emcc >/dev/null 2>&1; then
  echo "ERROR: emcc bulunamadi. Bu betik GitHub Actions uzerinde Emscripten ile calistirilmalidir." >&2
  exit 1
fi

if [ ! -f "$CUBIOMES_DIR/generator.c" ]; then
  mkdir -p "$(dirname "$CUBIOMES_DIR")"
  git clone --depth 1 https://github.com/Cubitect/cubiomes.git "$CUBIOMES_DIR"
fi

mkdir -p "$OUT_DIR"
mapfile -t SOURCES < <(find "$CUBIOMES_DIR" -maxdepth 1 -type f -name '*.c' ! -name 'main.c' ! -name 'test*.c' | sort)
if [ "${#SOURCES[@]}" -eq 0 ]; then
  echo "ERROR: Cubiomes C kaynaklari bulunamadi." >&2
  exit 1
fi

emcc "$ROOT/cubiomes/bridge.c" "${SOURCES[@]}" \
  -I"$CUBIOMES_DIR" \
  -O3 -std=c11 \
  -sMODULARIZE=1 \
  -sEXPORT_ES6=1 \
  -sEXPORT_NAME=createCubiomesModule \
  -sENVIRONMENT=web,worker \
  -sALLOW_MEMORY_GROWTH=1 \
  -sEXPORTED_FUNCTIONS='["_sv_init","_sv_biome_at"]' \
  -sEXPORTED_RUNTIME_METHODS='[]' \
  -o "$OUT_DIR/cubiomes.js"

echo "WASM hazir: $OUT_DIR/cubiomes.js ve $OUT_DIR/cubiomes.wasm"
