#!/bin/bash
# Run from the checkout root. Mesa GLES, glslang, Python with OpenCV, Pillow and numpy.
set -eu
root=$PWD
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
node_modules/.bin/esbuild scripts/stone/probe.mjs --bundle --platform=node --format=esm --outfile="$out/probe.mjs"
cc scripts/stone/draw.c -lEGL -lGLESv2 -o "$out/draw"
cc -DGRANITE scripts/stone/draw.c -lEGL -lGLESv2 -o "$out/granite"
cd "$out"
node "$root/scripts/stone/decode.cjs"
node probe.mjs "$root"
glslangValidator city.frag
for k in 1 2 3 4 5 6; do glslangValidator -l -DG_MINERAL="$k" city.frag; done
glslangValidator -l -q full.frag > linked || { cat linked; exit 1; }
count=$(grep -Ec 'type (8b5[e-f]|8b6[0-4]|8dc[1-5]|8dd2)' linked)
echo "Active facade samplers: $count"
test "$count" -le 16
export LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 EGL_PLATFORM=surfaceless
./draw wall
./granite granite
OPENBLAS_NUM_THREADS=1 "${PYTHON:-python3}" -I "$root/scripts/stone/measure.py" "$@"
