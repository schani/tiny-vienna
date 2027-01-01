#!/bin/bash
# regis.sh n : n times: bend the reliefs, look what lies beside each other, move the cameras
cd ~/.cache/tw-scratch/prunksaal/stat; export T=4 OMP_NUM_THREADS=4 OPENBLAS_NUM_THREADS=4; V="nice -n 10 $HOME/.cache/tw-scratch/venv/bin/python -W ignore"
for i in $(seq $1); do nice -n 10 ~/.cache/tw-scratch/photo3d/env/bin/python -W ignore -I align.py > out/align.log 2>&1; $V flow.py; [ $i = $1 ] || $V ba2.py flow | head -9; done; echo REGIS
