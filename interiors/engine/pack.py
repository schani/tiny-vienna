"""Package 25 fixed-plane pinholes. Column zero is the left edge, row zero the top."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts'))
from pack_interior_depth import encode_exact

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
meta = json.loads(Path('room.json').read_text())
ap = meta['aperture']
w, h, d = ap['x1'] - ap['x0'], ap['y1'] - ap['y0'], meta['size'][2]
atlas_w, atlas_h = 1920, 1200
n = 48
occupied = np.zeros((n, n, n), bool)
depth = np.zeros((atlas_h+96, atlas_w), np.uint8)
day, lamp = [Image.new('RGB', (atlas_w, atlas_h)) for _ in range(2)]
if sys.argv[2] == 'close':
    for i in range(12):
        x, y = (i%4)*480, (i//4)*400
        for canvas, prefix in [(day, ''), (lamp, 'lamp')]:
            canvas.paste(Image.open(f'{prefix}{i+29}.png'), (x,y))
        depth[y:y+400,x:x+480] = np.asarray(Image.open(f'z{i+29}.png'))[::-1]
    (out/'range.webp').write_bytes(encode_exact(depth))
    day.save('day.png')
    lamp.save('lamp.png')
    sys.exit(0)
# A 5-by-5 block at the centre of a 7-by-7 atlas. The 24 remaining
# views sit on its rim. The same addresses serve colour and depth.
for i in range(25):
    col, row = i % 5, i // 5
    k = i - int(i > 12)
    if i == 12:
        tx, ty, cells = 1, 1, 5
    elif k < 14:
        tx, ty, cells = k % 7, k//7*6, 1
    else:
        tx, ty, cells = (k-14)//5*6, 1+(k-14)%5, 1
    x, y = tx*270, ty*168
    width, height = cells*270, cells*168
    u = (np.arange(width, dtype='f') + .5) / width
    v = 1 - (np.arange(height, dtype='f')[:, None] + .5) / height
    for canvas, prefix in [(day, ''), (lamp, 'lamp')]:
        tile = Image.open(f'{prefix}{i+4}.png').resize((width,height), Image.Resampling.LANCZOS)
        canvas.paste(tile, (x,y))
    raw = Image.open(f'z{i+4}.png').resize((width,height), Image.Resampling.NEAREST)
    depth[y:y+height, x:x+width] = np.asarray(raw)[::-1]
    t = (np.asarray(raw, dtype='f') / 255)**2
    px = u+t*(u-.5+[-1.5,-.5,0,.5,1.5][col])
    py = v+t*(v-(1.68-ap['y0'])/h+[-1.65,-.39,0,.39,1.65][row])
    occupied[tuple(np.clip(p*n,0,n-1).astype(int) for p in (t, py, px))] = True
# Exact squared Euclidean distance transform, separable by axis. Account for
# the full diagonal of a cell so that a step cannot cross a marked voxel.
dist = np.where(occupied, 0., np.inf).astype('f')
for axis, length in enumerate((d,h,w)):
    line = np.moveaxis(dist, axis, 0)
    cost = ((np.arange(n, dtype='f') * length/n) ** 2)
    result = np.empty_like(line)
    for j in range(n):
        result[j] = np.min(line+cost[np.abs(np.arange(n)-j),None,None], axis=0)
    dist = np.moveaxis(result, 0, axis)
guide = np.maximum(0, np.sqrt(dist)-np.linalg.norm([w,h,d])/n)
for i, layer in enumerate(guide):
    x, y = i%40*n, atlas_h+(i//40)*n
    depth[y:y+n, x:x+n] = np.floor(layer*255/max(w,h,d))
(out/'range.webp').write_bytes(encode_exact(depth))
day.save('day.png')
lamp.save('lamp.png')
