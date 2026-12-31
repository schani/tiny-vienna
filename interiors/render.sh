#!/usr/bin/env bash
set -euo pipefail
slug=${1:?Usage: interiors/render.sh slug [quick]}
[[ "$slug" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 2
root="$HOME/.cache/tw-scratch"
tool=$(cd "$(dirname "$0")" && pwd)
dir="${CAPTURE_DIR:-$root/interiors/engine/$slug}"
mkdir -p "$dir"
export TMPDIR="$dir" MAGICK_THREAD_LIMIT=1
model="$PWD/interiors/$slug/room.ts"
test -f "$model" || { echo "Missing $model"; exit 1; }
m=${EMBREE_DIR:-"$root/interiors/engine/env/lib/python3.12/site-packages/mitsuba"}
if [[ ! -e "$m/libembree3.so" ]]; then
  for d in "$HOME"/.cache/uv/archive-v0/*/mitsuba; do
    if [[ -e "$d/libembree3.so" ]]; then m=$d; break; fi
  done
fi
run(){ "$root/room.sh" "$1" nice "${@:2}"; }
if [[ ! -x "$dir/trace" || "$tool/engine/trace.cpp" -nt "$dir/trace" ]]; then
  run 550 g++ -O3 -ffast-math -fopenmp -std=c++20 -I"$m/include" -L"$m" -Wl,-rpath,"$m" "$tool/engine/trace.cpp" -lembree3 -lpng -o "$dir/trace"
fi
run 350 node_modules/.bin/esbuild "$tool/engine/export.ts" --bundle --platform=node --format=esm --alias:shop-model="$model" --outfile="$dir/export.mjs"
run 800 node "$dir/export.mjs" "$dir"
echo "Pictures in $dir"
cd "$dir"
mb=$((320 + $(cat triangles) / 3600))
flock -w 7000 "$HOME/.cache/tw-render.lock" "$root/room.sh" "${RENDER_MB:-$mb}" nice ./trace "${2:-bake}"
