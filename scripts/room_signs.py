"""Called by node scripts/check_room_prints.mjs --pack. Pillow, SciPy and NumPy."""
import gzip
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_shop_colour import unpack

slug = sys.argv[2]
boards = json.load(sys.stdin)
if len(boards) > 12:
    raise ValueError('Room exceeds 72 plane vectors: '+slug)
# Each layer has 96 spare rows. Leave rows 1200 and 1295 untouched.
strip = np.zeros((4 * 94, 1920), np.uint8)
table = np.zeros((12, 6, 4), '<f4')
labels = {b['file']: Image.open(b['file']).convert('RGB') for b in boards}

def remove_rules(im):
    # Double gold rules on the menu paper, measured from the master
    # artwork. Store inset and width in 1/4096 of the shorter side. The
    # two inks share neither a threshold nor a prefiltered fringe.
    length = min(im.size)
    sample = [im.getpixel((im.width//2,j)) for j in range(length//6)]
    edge = [(194,154,84), (204,154,78)]
    hits = [i for i,c in enumerate(sample) if c in edge]
    if not hits:
        return 0
    start = hits[0]
    end = next(i for i in range(start,len(sample)) if sample[i] not in edge)
    if end == start or hits[-1] < end+1:
        return 0
    from PIL import ImageDraw
    draw = ImageDraw.Draw(im)
    for pad in hits:
        # Erase the horizontal and vertical rules only, preserving letters.
        draw.rectangle((pad,pad,im.width-pad,im.height-pad),outline=sample[0],width=2)
    return round(4096*start/length) + 1024*round(4096*(end-start)/length)


frames = {key: remove_rules(image) for key,image in labels.items()}

# Place the long dimension along each cell. Protect all four sides when
# manually filtering neighbouring distance values across layer boundaries.
def packing(cols):
    rows = (len(labels)+cols-1)//cols
    w, h = 1920//cols-4, 376//rows-4
    area = sum(min(w/max(im.size), h/min(im.size))**2*im.width*im.height for im in labels.values())
    return area, cols, w, h

_, cols, w, h = max(packing(c) for c in range(1, len(labels)+1))
packed = {}
for i, (key, image) in enumerate(labels.items()):
    if image.height > image.width:
        image = image.transpose(Image.Transpose.TRANSPOSE)
    ratio = min(w/image.width, h/image.height)
    size = (round(image.width*ratio), round(image.height*ratio))
    image = image.resize(size, Image.Resampling.LANCZOS)
    rgb = np.asarray(image, dtype=float)[::-1] / 255.
    page = np.median(rgb, axis=(0, 1))
    contrast = np.linalg.norm(rgb-page, axis=2)
    high = np.percentile(contrast, 99)
    if high < .05:
        raise ValueError('No ink on '+key)
    ink = np.median(rgb[contrast>=high],axis=0)
    mask = contrast > high*.46
    distance = distance_transform_edt(mask)-distance_transform_edt(~mask)
    distance -= np.sign(distance)*.5
    distance += np.clip(contrast/high,0,1)-mask
    left, bottom = 2+(i%cols)*(w+4), 2+(i//cols)*(h+4)
    strip[bottom:bottom+size[1], left:left+size[0]] = np.clip(128+distance*24,0,255)
    packed[key] = (left, bottom, size, page, ink)

for i, board in enumerate(boards):
    key = board['file']
    x, y, size, paper, ink = packed[key]
    table[i,0] = [*board['center'], x]
    table[i,1] = board['right']
    table[i,2] = board['up']
    table[i,3] = [y,*size,2*frames[key]+int(labels[key].height>labels[key].width)]
    table[i,4,:3] = paper**2
    table[i,5,:3] = ink**2

# Estimate the illumination on the paper from its own visible area in
# the far field. Use a median to reject text and the seam at the frame.
# Reproject packed depth exactly as in check_shop_colour.correspondences.
room = next(r for r in json.loads(Path('src/geometry/interiors.json').read_text()) if r['slug']==slug)
folder = Path('public/data/interiors').resolve()/slug
if (folder/'range.webp').exists():
    depth = np.asarray(Image.open(folder/'range.webp').convert('L'))
else:
    depth = np.frombuffer(gzip.decompress((folder/'range.gz').read_bytes()), 'u1').reshape(-1,1920)
j, i = np.mgrid[1:840:2, 1:1350:2]
z = room['d']*(depth[168+j,270+i]/255.)**2
width, height = room['projection']
x = width*(.5+((i+.5)/1350-.5)*(1+z/room['d']))
eye = (1.68-room['sill'])/room['h']
y = height*((j+.5)/840+((j+.5)/840-eye)*z/room['d']) + 1.70-(1.70-room['sill'])*height/room['h']
points = np.stack([x,y,z], axis=-1)
for channel, name in enumerate(['day','lamp']):
    field = (unpack(folder/(name+'.ktx2'))[1007-j,270+i]/255.)**2
    tint = np.array([1.1,.97,.78]) if channel else np.ones(3)
    gains = []
    for board in table[:len(boards)]:
        centre, right, up, _, paper, ink = board
        delta = points-centre[:3]
        mask = (np.abs(delta@right[:3]) < .46*right[3])
        mask &= np.abs(delta@up[:3]) < .46*up[3]
        mask &= np.abs(delta@np.cross(right[:3],up[:3])) < .035
        ref = paper[:3]*tint
        if mask.sum()<25 or ref.max()<.055:
            gains.append(np.nan)
            continue
        gains.append(np.median(field[mask]@ref/(ref@ref)))
    # Narrow and occluded boards use the same lighting as the other
    # boards in their room, or the middle of the room at eye height.
    if np.isfinite(gains).any():
        fallback = np.nanmedian(gains)
    else:
        fallback = np.percentile(field.mean(axis=-1),90)
    table[:len(boards),4+channel,3] = np.clip(np.nan_to_num(gains,nan=fallback),.08,1.2)


# Negative paper gain marks bare ink applied to the wall itself.
for i, board in enumerate(boards):
    if board.get('painted'):
        table[i, 4, 3] *= -1

out = Path('public/data/interiors')/slug/'detail'/'signs.gz'
out.write_bytes(gzip.compress(table.tobytes()+strip.tobytes(), compresslevel=9, mtime=0))
print(slug,len(boards),len(labels),out.stat().st_size)
