#!/usr/bin/env bash
# Rebuild behind the display, then light its instanced meshes in the same
# scene. Primary visibility is suppressed for display items. Diffuse
# bounces and shadow rays still see their surfaces.
set -euo pipefail
slug=${1:?Usage: interiors/display.sh slug}
[[ "$slug" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 2
scratch="$HOME/.cache/tw-scratch"
export CAPTURE_DIR=${CAPTURE_DIR:-"$scratch/interiors/engine/display-$slug"}
export BASISU=${BASISU:-"$scratch/surfaces/src/basis_universal/bin/basisu"}
export TRACE="$CAPTURE_DIR/trace" MAGICK_THREAD_LIMIT=1 OMP_NUM_THREADS=2
export OUTPUT="$CAPTURE_DIR/results"
REAR_ONLY=1 bash interiors/render.sh "$slug" bake
bash interiors/pack.sh "$slug" bake
cmp "$OUTPUT/room.json" "interiors/registry/$slug.json"
flock -w 7000 "$HOME/.cache/tw-render-small.lock" "$scratch/room.sh" 790 taskset -c 6,7 nice node scripts/pack_shop_display.mjs "$slug"
cp "$OUTPUT/"{range.webp,day.ktx2,lamp.ktx2} "public/data/interiors/$slug/display/"
