#!/bin/bash
# make.sh voxel_mm : reliefs bent and joined, clay pictures
cd ~/.cache/tw-scratch/prunksaal/stat; export T=4 OMP_NUM_THREADS=4 OPENBLAS_NUM_THREADS=4; P="nice -n 10 $HOME/.cache/tw-scratch/photo3d/env/bin/python -W ignore -I"; V="nice -n 10 $HOME/.cache/tw-scratch/venv/bin/python -W ignore"
[ -n "$SKIP" ] || { $P align.py > out/align.log 2>&1; $V flow.py; }; $P solid.py $1; $P look.py out/karl-f.ply ../tmp/karl-clay.jpg; $P look.py out/karl-f.ply ../tmp/karl-clay-h.jpg -40,-15,20,60 head; echo MADE
