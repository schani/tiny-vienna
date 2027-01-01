#!/bin/bash
# head.sh name : only the head again, grafted onto the body that is there
cd ~/.cache/tw-scratch/prunksaal/stat; export TMPDIR=~/.cache/tw-scratch/prunksaal/tmp T=4 OMP_NUM_THREADS=4 FIG=$1; export P="nice -n 10 $HOME/.cache/tw-scratch/photo3d/env/bin/python -I"
~/.cache/tw-scratch/room.sh 2800 bash -c '$P -W ignore fuse.py $FIG-h && $P carve.py $FIG-h && $P graft.py $FIG && $P view.py out/$FIG-f.ply $FIG 0,30,-30,60,-60 head'; echo HEAD $1
