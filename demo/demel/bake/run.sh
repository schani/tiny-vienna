#!/usr/bin/env bash
# Run from the repository root with the Python environment active. A new
# output directory starts a new bake. Reuse it to resume an interrupted one.
set -euo pipefail
src="$PWD/demo/demel/bake"
maps="$PWD/demo/demel/maps"
mkdir -p "${1:?pass a scratch directory}"
work=$(cd "$1" && pwd)
export TMPDIR="$work"
run() {
  local mb=$1
  shift
  if [[ -x "$HOME/.cache/tw-scratch/room.sh" ]]; then
    "$HOME/.cache/tw-scratch/room.sh" "$mb" nice "$@"
  else
    nice "$@"
  fi
}
m=$(python -I -c 'import importlib.util; print(next(iter(importlib.util.find_spec("mitsuba").submodule_search_locations)))')
run 550 g++ -O3 -ffast-math -std=c++20 -fopenmp -I"$m/include" -L"$m" -Wl,-rpath,"$m" \
  "$src/room.cpp" -lembree3 -lpng -lwebp -o "$work/bake"
run 400 node "$src/scans.cjs" "$work"
run 400 node_modules/.bin/esbuild "$src/street.ts" --bundle --platform=node --format=esm \
  --define:import.meta.glob='{}' --outfile="$work/street.mjs"
run 700 node "$work/street.mjs" "$work"
cd "$work"
run 500 python -I "$src/pack.py" "$maps" exterior
for i in {0..19}; do
  [[ -e done$i ]] && continue
  case $i in
    0|1|2) width=1280; samples=80;;
    3) width=2304; samples=54;;
    4|5|6|7) width=1536; samples=48;;
    19) width=2560; samples=64;;
    17|18) width=768; samples=84;;
    *) width=2048; samples=64;;
  esac
  run 780 ./bake "$i" "$i" "$width" "$samples"
  touch "done$i"
done
run 740 python -I "$src/pack.py" "$maps"
