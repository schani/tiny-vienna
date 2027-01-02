#!/usr/bin/env bash
set -euo pipefail
slug=${1:?Usage: interiors/pack.sh slug}
[[ "$slug" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 2
scratch="$HOME/.cache/tw-scratch"
engine="$scratch/interiors/engine"
mode=${2:-bake}
[[ $mode == close || $mode == bake || $mode == detail ]] || exit 2
export TMPDIR="${CAPTURE_DIR:-$engine/$mode-$slug}"
src=$(cd "$(dirname "$0")" && pwd)
out="${OUTPUT:-$PWD/public/data/interiors/$slug}"
[[ $mode != close ]] || out=$out/close
repo=$PWD
cd "$TMPDIR"
outdir=$out
out="$TMPDIR/packed"
basis="${BASISU:-$scratch/surfaces/src/basis_universal/bin/basisu}"
metadata() {
  if [[ -z ${OUTPUT:-} ]]; then
    mkdir -p "$src/registry"
    cp room.json "$src/registry/$slug.json"
  else
    cp room.json "$1/"
  fi
}
if [[ $mode == detail ]]; then
  "$scratch/room.sh" 440 nice "${PYTHON:-$engine/env/bin/python}" -I "$src/engine/detail.py" "${CLOSE_DIR:-$engine/close-$slug}"
  for quality in ${DETAIL_QUALITY:-68 49 32}; do
    for tile in {day,lamp}{0,1,2,3}; do
      "$scratch/room.sh" 730 nice "$basis" -max_threads 4 -xuastc_ldr_6x6 -xuastc_arith -effort 2 -quality "$quality" -output_file "fine/$tile.ktx2" "$tile.png"
    done
    bytes=$(du -sb fine | cut -f1)
    echo "$quality $bytes bytes"
    if ((bytes <= 4120000)); then break; fi
  done
  test "$bytes" -le 6000000
  mkdir -p "$outdir/detail"
  cp fine/* "$outdir/detail/"
  metadata "$outdir/detail"
  if [[ -z ${OUTPUT:-} ]]; then
    cd "$repo"
    node "$src/engine/register.mjs"
    rm -f "$outdir/close/"{day.ktx2,lamp.ktx2,range.gz,range.webp,room.json}
  fi
  exit 0
fi
"$scratch/room.sh" 450 nice "${PYTHON:-$engine/env/bin/python}" -I "$src/engine/pack.py" "$out" "$mode"
for light in day lamp; do
  "$scratch/room.sh" 780 nice "$basis" -max_threads 4 -xuastc_ldr_6x6 -xuastc_arith -effort 2 -quality 89 -mipmap -mip_smallest 120 -output_file "$out/$light.ktx2" "$light.png"
done
bytes=$(stat -c %s "$out"/{range.webp,day.ktx2,lamp.ktx2} | awk '{n+=$1} END {print n}')
if [[ "$mode" == close ]]; then
  bytes=$((bytes + $(stat -c %s "${outdir%/close}"/{range.webp,day.ktx2,lamp.ktx2} | awk '{n+=$1} END {print n}')))
fi
echo "$bytes bytes"
test "$bytes" -le 5000000
mkdir -p "$outdir"
cp "$out"/{day.ktx2,lamp.ktx2,range.webp} "$outdir/"
metadata "$outdir"
if [[ -z ${OUTPUT:-} ]]; then
  cd "$repo"
  node "$src/engine/register.mjs"
fi
