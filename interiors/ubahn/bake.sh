#!/bin/bash
# From the project root. Same inputs and tracer as interiors/render.sh.
set -eu
scratch=$HOME/.cache/tw-scratch
dir=${CAPTURE_DIR:-$scratch/interiors/engine/ubahn}
mkdir -p "$dir" public/data/ubahn
export TMPDIR=$dir OMP_THREAD_LIMIT=1 OPENBLAS_NUM_THREADS=1 GOMAXPROCS=1 MAGICK_THREAD_LIMIT=1
m=${EMBREE_DIR:-$scratch/interiors/engine/env/lib/python3.12/site-packages/mitsuba}
# A single CPU worker, including the export and the packer. The tracer
# holds about 78 MB. Reserve the larger compiler peak for the whole job.
if [[ ${1:-} != --worker ]]; then
  exec "$scratch/room.sh" 550 taskset -c 5 nice bash "$0" --worker "$@"
fi
shift
if [ ! -x "$dir/trace" ] || [ interiors/engine/trace.cpp -nt "$dir/trace" ];then
g++ -O3 -ffast-math -fopenmp -std=c++20 -I"$m/include" -L"$m" -Wl,-rpath,"$m" interiors/engine/trace.cpp -lembree3 -lpng -o "$dir/trace"
fi
node_modules/.bin/esbuild interiors/engine/export.ts --bundle --platform=node --format=esm --alias:shop-model="$PWD/interiors/ubahn/room.ts" --outfile="$dir/export.mjs"
if [ "$#" = 0 ]; then set -- dom oper u3 u2; fi
for k in "$@";do
  case "$k" in dom|oper|u2|u3) ;; *) exit 2;; esac
  mkdir -p "$dir/$k"
  "$scratch/venv/bin/python" interiors/ubahn/pack.py "$dir/$k" "$k"
  env HALL="$k" SIGN="$dir/$k/sign.png" node "$dir/export.mjs" "$dir/$k" "$k"
  (cd "$dir/$k"; ../trace concourse)
  "$scratch/venv/bin/python" interiors/ubahn/pack.py "$dir/$k" "$k" public/data/ubahn
done
