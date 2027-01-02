"""python -I scripts/check_shop_lighting.py /path/to/basisu [slug ...]
Measure visible rear surfaces of the central, eye-height shop captures.
Read the shipped depth and colour, including the shader's exposure, before
reflections. A range below 15 L* calls for comparison with the photographs
in interiors/<slug>/sources.md. Uniformly lit walls can be intentional.
"""
import gzip
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_shop_colour import root, unpack


def wall(room, folder):
    # iRect(2,2). Depth is stored bottom up and light top down.
    if (folder/'range.webp').exists():
        code = np.asarray(Image.open(folder/'range.webp').convert('L'), dtype=np.uint8)[168:1008:2, 270:1620:2]
    else:
        raw = gzip.decompress((folder/'range.gz').read_bytes())
        code = np.frombuffer(raw, 'u1').reshape(-1, 1920)[168:1008:2, 270:1620:2]
    j, i = np.mgrid[0:840:2, 0:1350:2]
    ratio = (code/255.)**2
    h = 1.68+((j+.5)/840*room['h']+room['sill']-1.68)*(1+ratio)
    visible = (h>.45) & (h<2.85) & (code>0)
    # The rear lining of a closed showcase can be well in front of the
    # shop's far wall. Select the most visible depth in the last 10% of
    # visible range. One bin of tolerance covers quantization at grazing rays.
    back = np.percentile(code[visible], 99.5)
    counts = np.bincount(code[visible], minlength=256)
    counts[:int(np.sqrt(.9)*back)] = 0
    plane = counts.argmax()
    mask = visible & (np.abs(code.astype(int)-plane)<=1)
    x = ((i[mask]+.5)/1350-.5)*room['w']*(1+ratio[mask])
    # Average light within 12 cm squares so individual bright decorations
    # and compression noise cannot supply all the apparent contrast.
    grid = np.floor(np.c_[x,h[mask]]/.12).astype(int)
    _, cells, count = np.unique(grid, axis=0, return_inverse=True, return_counts=True)
    return (1007-j[mask], 270+i[mask]), cells.ravel(), count, room['d']*(plane/255.)**2


def check(room):
    folder = root/'public/data/interiors'/room['slug']
    coords, cells, count, depth = wall(room, folder)
    spans = []
    for light, gain in [('day', .34), ('lamp', 1.08)]:
        rgb = (unpack(folder/(light+'.ktx2'))[coords]/255.)**2*gain
        bright = np.maximum(rgb-.76, 0)
        rgb += bright/(1+4*bright)-bright
        y = np.bincount(cells, weights=rgb @ [.2126,.7152,.0722])/count
        l = np.where(y>.008856, 116*np.cbrt(y)-16, 903.3*y)[count>=6]
        if len(l)<8:
            raise ValueError('Too little exposed backing in '+room['slug'])
        lo, hi = np.percentile(l, [5,95])
        spans.append(hi-lo)
    print(room['slug'], round(depth,2), len(l), *(round(v,2) for v in spans),
          'review' if min(spans)<15 else '', sep='\t', flush=True)


if __name__ == '__main__':
    print('shop\tdepth m\tfields\tday L* p95-p05\tlamp L* p95-p05')
    for room in json.loads((root/'src/geometry/interiors.json').read_text()):
        if len(sys.argv)<=2 or room['slug'] in sys.argv[2:]:
            check(room)
