#!/bin/bash
# solos.sh mm name... : rulers from one photograph each, and clay pictures of them
cd ~/.cache/tw-scratch/prunksaal/stat; export T=4 OMP_NUM_THREADS=4; P="nice -n 10 $HOME/.cache/tw-scratch/photo3d/env/bin/python -W ignore -I"; q=$1; shift
for n in "$@"; do ~/.cache/tw-scratch/room.sh ${MB:-1600} $P solo.py $n $q; Y=1.86 $P look.py out/$n-f.ply ../tmp/s-$n.jpg -60,-25,25,60; done; echo SOLOS
