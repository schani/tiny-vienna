"""Encode the colour for ASTC/BC7 and deduplicate the lossless depth tiles."""
import gzip
import os
from pathlib import Path
import subprocess
import sys

import numpy as np
from PIL import Image


def compress(image, dest, work):
    basis = os.getenv('BASISU', str(Path.home()/'.cache/tw-scratch/surfaces/src/basis_universal/bin/basisu'))
    # Flip once at build time. The last 128 rows of the source are the signs.
    image = image.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    alpha = np.asarray(image.getchannel('A'))
    tiles = alpha[128:].reshape(880, 4, 960, 4).transpose(0, 2, 1, 3).copy()
    table, ids = np.unique(tiles.reshape(-1,16).view('V16'), return_inverse=True)
    if len(table) > 65536:
        raise ValueError('Too many distinct depth tiles')
    # One RG8 index per tile. R8 stores the sign distances then the dictionary.
    raw = table.view('u1')
    dictionary = np.pad(raw,(0,-len(raw)%1536)).reshape(-1,1536)
    masks = np.vstack((alpha[:128,:1536],dictionary))
    indices = ids.astype('<u2').tobytes()
    size = len(indices)+masks.size+image.width*image.height
    if size > 16*1024**2:
        raise ValueError(f'BC7 and depth need {size} bytes')
    print(dest, len(table), 'tiles,', size, 'GPU bytes', flush=True)
    dest.with_suffix('.depth').write_bytes(gzip.compress(indices+masks.tobytes(),mtime=0))
    source = work/'colour.png'
    image.convert('RGB').save(source)
    subprocess.run([basis,'-max_threads','1','-xuastc_ldr_6x6','-xuastc_arith',
                    '-effort','2','-quality','92','-output_file',str(dest.with_suffix('.ktx2')),
                    str(source)],check=True)


if __name__ == '__main__':
    for path in map(Path,sys.argv[1:]):
        compress(Image.open(path),path,Path(os.environ['TMPDIR']))
