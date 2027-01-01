#!/bin/bash
# sides.sh : the wing's and the front photograph of Charles VI: cut out, on white, depth
cd ~/.cache/tw-scratch/prunksaal/stat; export TMPDIR=~/.cache/tw-scratch/prunksaal/tmp T=4 OMP_NUM_THREADS=4; V=~/.cache/tw-scratch/venv/bin/python; R=~/.cache/tw-scratch/room.sh
(cd ../matte; $R 6500 nice -n 10 env/bin/python matte.py karlw karlf) && $V compose.py karlw 0,0,1,.875 && $V compose.py karlf 0,0,1,.965 && $R 4100 nice -n 10 ~/.cache/tw-scratch/photo3d/env/bin/python -I da3.py karlw karlf; echo SIDES $?
