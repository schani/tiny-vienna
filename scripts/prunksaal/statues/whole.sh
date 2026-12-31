#!/bin/bash
# whole.sh name : from the decoded body to the finished figure. One job for room.sh, one step after the other; peak 4.1 GB in da3.py, else 2.8
cd ~/.cache/tw-scratch/prunksaal/stat; export TMPDIR=~/.cache/tw-scratch/prunksaal/tmp T=4 OMP_NUM_THREADS=4; P="nice -n 10 $HOME/.cache/tw-scratch/photo3d/env/bin/python -I"; R=~/.cache/tw-scratch/room.sh; n=$1
[ -f out/$n-depth.npz ] && [ -f out/$n-h-depth.npz ] || $R 4100 $P da3.py $n $n-h
[ -f out/$n-h.npz ] && [ -f out/$n-c.ply ] || $R 2700 $P clean2.py $n
export P; FIG=$n; export FIG
$R 2800 bash -c '{ [ -f out/$FIG-lay.npz ] || $P fuse.py $FIG; } && $P fuse.py $FIG-h && $P carve.py $FIG-h && $P carve.py $FIG && $P graft.py $FIG && $P view.py out/$FIG-f.ply $FIG && $P view.py out/$FIG-f.ply $FIG 0,30,-30,60,-60 head'; echo WHOLE $n
