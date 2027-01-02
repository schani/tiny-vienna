#!/usr/bin/env bash
# Add two wall views to the source bake, without recapturing the other
# 25 views or any near crops. FRONTAL=1 adds a centre view at eye level. Use a separate directory for the new atlas.
set -euo pipefail
slug=${1:?Usage: interiors/sides.sh slug source-bake new-directory}
source_dir=$(realpath "${2:?Missing source bake}")
dest=$(realpath -m "${3:?Missing destination}")
[[ "$source_dir" != "$dest" && "$slug" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 2
base="$HOME/.cache/tw-scratch"
export CAPTURE_DIR="$dest" OUTPUT="$dest/results" MAGICK_THREAD_LIMIT=1
mkdir -p "$OUTPUT"
for i in {4..28}; do cp "$source_dir/"{,lamp,z}"$i.png" "$dest/"; done
if [[ -f "$source_dir/scene" && -f "$source_dir/triangles" ]]; then
  cp "$source_dir/"{room.json,scene,triangles} "$dest/"
else
  model="$slug"
  case "$slug" in diglas-centre|diglas-right) model=diglas ;; esac
  "$base/room.sh" 350 nice node_modules/.bin/esbuild interiors/engine/export.ts --bundle --platform=node --format=esm --alias:shop-model="$PWD/interiors/$model/room.ts" --outfile="$dest/export.mjs"
  "$base/room.sh" 800 nice node "$dest/export.mjs" "$dest" "$slug"

fi
read -r distance eye < <(node --input-type=module - "$slug" "$dest/room.json" "$source_dir/room.json" <<'JS'
import {readFileSync,writeFileSync} from 'node:fs';
const [slug, path, original]=process.argv.slice(2);
const meta=JSON.parse(readFileSync(path));
const r=JSON.parse(readFileSync('src/geometry/interiors.json')).find(r=>r.slug===slug);
if (!r || meta.slug!==slug) throw Error('Wrong source bake for '+slug);
const prior=JSON.parse(readFileSync(original));
const frame=({size,aperture,slug})=>JSON.stringify([size,aperture,slug]);
if(frame(meta)!==frame(prior)) throw Error('Aperture or room dimensions changed for '+slug);
const scale=r.w/r.projection[0];
meta.lateral=[1.5*scale, r.sill+(1.7-r.sill)*r.h/(r.top-r.sill)-.02*scale];
if(process.env.FRONTAL==="1") meta.lateral.push(1);
writeFileSync(path,JSON.stringify(meta));
console.log(...meta.lateral.slice(0,2));
JS
)
m=${EMBREE_DIR:-"$base/interiors/engine/env/lib/python3.12/site-packages/mitsuba"}
if [[ ! -e "$m/libembree3.so" ]]; then
  for d in "$HOME"/.cache/uv/archive-v0/*/mitsuba; do
    if [[ -e "$d/libembree3.so" ]]; then m=$d; break; fi
  done
fi
"$base/room.sh" 550 nice g++ -O3 -ffast-math -fopenmp -std=c++20 -I"$m/include" -L"$m" -Wl,-rpath,"$m" interiors/engine/trace.cpp -lembree3 -lpng -o "$dest/trace"
case "$slug" in heindl) export DAY_GAIN=.85 ;; aida) export DAY_GAIN=.92 ;; esac
mb=$((320 + $(cat "$dest/triangles") / 3600 + $(stat -c %s "$dest/scene") / 1048576))
if ((mb<=800)); then lock=tw-render-small.lock; cores=6,7; else lock=tw-render.lock; cores=4,5; fi
(cd "$dest"; flock -w 7000 "$HOME/.cache/$lock" "$base/room.sh" "$mb" taskset -c "$cores" nice ./trace sides "$distance" "$eye")
bash interiors/pack.sh "$slug" bake
