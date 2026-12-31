#!/usr/bin/env bash
set -euo pipefail
slug=${1:?Usage: interiors/render.sh slug [quick|bake|reference|close|detail]}
[[ "$slug" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 2
root="$HOME/.cache/tw-scratch"
tool=$(cd "$(dirname "$0")" && pwd)
mode=${2:-bake}
case $mode in
  quick) folder=$slug ;;
  detail) folder=detail-$slug ;;
  close) folder=close-$slug ;;
  reference) folder=reference-$slug ;;
  bake) folder=bake-$slug ;;
  *) exit 2 ;;
esac
dir="${CAPTURE_DIR:-$root/interiors/engine/$folder}"
mkdir -p "$dir"
export TMPDIR="$dir" MAGICK_THREAD_LIMIT=1
source_slug=$slug
case $slug in diglas-centre|diglas-right) source_slug=diglas ;; esac
model="$PWD/interiors/$source_slug/room.ts"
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
run 800 node "$dir/export.mjs" "$dir" "$slug"
echo "Pictures in $dir"
cd "$dir"
case $slug in
  heindl) gain=.85 ;;
  aida) gain=.92 ;;
  *) gain=1 ;;
esac
export DAY_GAIN=${DAY_GAIN:-$gain}
if [[ $mode == bake || $mode == close || $mode == detail ]]; then
  # Reuse only completed views of this exact scene with the same tracer and sample count.
  { sha256sum scene trace; echo "$mode ${SPP:-default} $DAY_GAIN"; } > signature.next
  if ! cmp -s signature.next signature; then rm -f -- *.png.done; fi
  mv signature.next signature
fi
mb=$((320 + $(cat triangles) / 3600 + $(stat -c %s scene) / 1048576))
if [[ $mode == detail ]]; then mb=$((mb + 120)); fi
flock -w 7000 "$HOME/.cache/tw-render.lock" "$root/room.sh" "${RENDER_MB:-$mb}" nice ./trace "$mode"
