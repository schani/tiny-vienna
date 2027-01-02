"""Encode the colour for ASTC/BC7 and deduplicate the depth tiles."""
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
    # Preserve exact depth unless the full dictionary would exceed the
    # BC7 budget. The rubble relief produces many single-use tiles which
    # differ only in the last bit. Merge only those with an existing tile,
    # keeping every depth edge and limiting error to one quantisation step.
    limit = (16*1024**2-image.width*image.height-ids.size*2-128*1536)//1536*96
    if len(table) > limit:
        freq = np.bincount(ids.ravel())
        order = np.argsort(-freq,kind='stable')
        coarse = (table[order].view('u1') >> 1).view('V16')
        _, first, group = np.unique(coarse,return_index=True,return_inverse=True)
        rep = np.arange(len(table))
        rep[order] = order[first[group]]
        candidates = order[::-1]
        replace = candidates[rep[candidates]!=candidates][:len(table)-limit]
        remap = np.arange(len(table))
        remap[replace] = rep[replace]
        keep, new = np.unique(remap,return_inverse=True)
        if np.any((table.view('u1') ^ table[remap].view('u1')) > 1):
            raise ValueError('Depth tile changed by more than one code')
        table, ids = table[keep], new[ids]
        print(len(replace), 'tiles merged, max depth error one code')
    if len(table) > min(limit,65536):
        raise ValueError('Too many distinct depth tiles for the station budget')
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
    colour = dest.with_suffix('.ktx2')
    for quality in (92, 86, 80):
        subprocess.run([basis,'-max_threads','1','-xuastc_ldr_6x6','-xuastc_arith',
                        '-effort','2','-quality',str(quality),'-output_file',str(colour),
                        str(source)],check=True)
        if colour.stat().st_size + dest.with_suffix('.depth').stat().st_size <= 3_000_000:
            return
    raise ValueError(f'{dest} exceeds the 3 MB station download budget')


if __name__ == '__main__':
    for path in map(Path,sys.argv[1:]):
        compress(Image.open(path),path,Path(os.environ['TMPDIR']))
