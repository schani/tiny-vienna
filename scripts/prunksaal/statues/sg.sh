#!/bin/bash
# sg.sh name tokens steps : in portions; gives way while "hold" exists (mine.sh), in a quiet window
cd ~/.cache/tw-scratch/prunksaal/stat; export TMPDIR=~/.cache/tw-scratch/prunksaal/tmp OMP_NUM_THREADS=4 T=4 OPENBLAS_NUM_THREADS=1 HF_HUB_OFFLINE=1 PYTHONDONTWRITEBYTECODE=1
P="nice -n 10 $HOME/.cache/tw-scratch/photo3d/env/bin/python -I"; R=~/.cache/tw-scratch/room.sh
busy() { [ -f hold ] || [ -f ~/.cache/tw-scratch/quiet ]; }
stop() { pkill -TERM -P $1 2>/dev/null; kill $1 2>/dev/null; }
go() { while :; do while busy; do sleep 3; done; "$@" & c=$!; echo $c > job; g=0; while kill -0 $c 2>/dev/null; do busy && { stop $c; g=1; }; sleep 2; done; wait $c; e=$?; rm -f job; [ $e = 0 ] && return 0; [ $e = 3 ] || [ $e = 143 ] || [ $g = 1 ] || return $e; sleep 3; done; }
[ -f out/$1-dino.npz ] || go $R 2100 $P sg.py encode $1 || exit 1
export BITS=4; go $R 2100 $P sg.py flow $1 $2 $3 900 || exit 1; echo FLOWN
export BITS=0; go $R 1900 $P dec.py $1 $2 $3 ${GRID:-320} && echo MADE
