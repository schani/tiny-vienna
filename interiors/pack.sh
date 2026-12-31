#!/usr/bin/env bash
set -euo pipefail
slug=${1:?Usage: interiors/pack.sh slug}
[[ "$slug" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 2
scratch="$HOME/.cache/tw-scratch"
engine="$scratch/interiors/engine"
mode=${2:-bake}
[[ $mode == close || $mode == bake ]] || exit 2
export TMPDIR="${CAPTURE_DIR:-$engine/$mode-$slug}"
src=$(cd "$(dirname "$0")" && pwd)
out="${OUTPUT:-$PWD/public/data/interiors/$slug}"
[[ $mode != close ]] || out=$out/close
repo=$PWD
cd "$TMPDIR"
outdir=$out
out="$TMPDIR/packed"
basis="${BASISU:-$scratch/surfaces/src/basis_universal/bin/basisu}"
"$scratch/room.sh" 450 nice "${PYTHON:-$engine/env/bin/python}" -I "$src/engine/pack.py" "$out" "$mode"
for light in day lamp; do
  "$scratch/room.sh" 780 nice "$basis" -max_threads 4 -xuastc_ldr_6x6 -xuastc_arith -effort 2 -quality 89 -mipmap -output_file "$out/$light.ktx2" "$light.png"
done
bytes=$(stat -c %s "$out"/{range.gz,day.ktx2,lamp.ktx2} | awk '{n+=$1} END {print n}')
if [[ "$mode" == close ]]; then
  bytes=$((bytes + $(stat -c %s "${outdir%/close}"/{range.gz,day.ktx2,lamp.ktx2} | awk '{n+=$1} END {print n}')))
fi
echo "$bytes bytes"
test "$bytes" -le 5000000
mkdir -p "$outdir"
cp room.json "$out"/{day.ktx2,lamp.ktx2,range.gz} "$outdir/"
if [[ -z ${OUTPUT:-} ]]; then
  cd "$repo"
  node "$src/engine/register.mjs"
fi
