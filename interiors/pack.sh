#!/usr/bin/env bash
set -euo pipefail
slug=${1:?Usage: interiors/pack.sh slug}
[[ "$slug" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 2
scratch="$HOME/.cache/tw-scratch"
engine="$scratch/interiors/engine"
export TMPDIR="${CAPTURE_DIR:-$engine/$slug}"
src=$(cd "$(dirname "$0")" && pwd)
out="${OUTPUT:-$PWD/public/data/interiors/$slug}"
repo=$PWD
cd "$TMPDIR"
basis="${BASISU:-$scratch/surfaces/src/basis_universal/bin/basisu}"
"$scratch/room.sh" 450 nice "${PYTHON:-$engine/env/bin/python}" -I "$src/engine/pack.py" "$out"
for light in day lamp; do
  "$scratch/room.sh" 780 nice "$basis" -max_threads 4 -xuastc_ldr_6x6 -xuastc_arith -effort 2 -quality 89 -mipmap -output_file "$out/$light.ktx2" "$light.png"
done
bytes=$(stat -c %s "$out"/{range.gz,day.ktx2,lamp.ktx2} | awk '{n+=$1} END {print n}')
echo "$bytes bytes"
test "$bytes" -le 5000000
cp room.json "$out/room.json"
if [[ -z ${OUTPUT:-} ]]; then
  cd "$repo"
  node "$src/engine/register.mjs"
fi
