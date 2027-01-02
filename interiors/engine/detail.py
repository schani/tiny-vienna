"""Pack twelve cropped views into four successive layers of the room arrays."""
import gzip
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts'))
from pack_interior_depth import encode_exact

wide = Path(sys.argv[1])
room = json.loads(Path('room.json').read_text())
other = json.loads((wide / 'room.json').read_text())
for key in ['slug', 'aperture', 'size']:
    if room[key] != other[key]:
        raise ValueError(f'Wide and detail captures disagree on {key}')
if abs(room['closeEye'] - other.get('closeEye', 1.7)) > .001:
    raise ValueError('Wide and detail cameras need the same eye height')

out = Path('fine')
out.mkdir(exist_ok=True)


def compress(name, data):
    (out / name).write_bytes(gzip.compress(data, compresslevel=9, mtime=0))


def depth_sheet(view):
    # Remove isolated far pinholes between foreground samples. Keep thin
    # foreground silhouettes, even if the neighbouring depths are all far.
    z = view.copy()
    near = np.maximum.reduce([view[:-2, 1:-1], view[2:, 1:-1],
                              view[1:-1, :-2], view[1:-1, 2:]])
    center = z[1:-1, 1:-1]
    mask = center.astype(np.int16) - near > 6
    center[mask] = near[mask]
    return z


def cards(source):
    table = np.zeros((24, 3, 4), '<f4')
    strip = np.zeros((96, 1920), np.uint8)
    for i, card in enumerate(source):
        x, y, z = card['center']
        label = int(card['name'][-5])
        table[i, 0] = [x, y, z, label]
        table[i, 1] = [*card['right'], card['w']]
        table[i, 2] = [*card['up'], card['h']]
        u, v = int((x + 1) * 64), int(y * 32)
        strip[v-2:v+3, max(0, u-7):min(256, u+8)] = i + 1
        image = Image.open(Path(__file__).resolve().parents[2] / card['name'])
        gray = np.array(image.convert('L').resize((192, 96), Image.Resampling.LANCZOS), dtype=float)[::-1]
        ink = np.clip((np.median(gray) - gray) * 2, 0, 255)
        # Leave the name and border. The second line is subpixel at street scale.
        ink[17:41, 18:-18] = 0
        strip[:, 256+label*192:448+label*192] = ink
    compress('cards.gz', table.tobytes() + strip.tobytes())


if Path('cards.json').exists():
    cards(json.loads(Path('cards.json').read_text()))
for prefix, name in [('z', 'depth'), ('', 'day'), ('lamp', 'lamp')]:
    atlas = np.zeros((4800, 1920) if prefix == 'z' else (4800, 1920, 3), np.uint8)
    for i in range(12):
        x, y = i % 2 * 960, i // 2 * 800
        # Keep the lower 24 cm of the wider, co-located camera. Its
        # 1.8 × 1.5 m image has 400 rows. Match the 1.152 m horizontal
        # field and never interpolate foreground and background ranges.
        source = f'{prefix}{i+29}.png'
        filt = Image.Resampling.NEAREST if prefix == 'z' else Image.Resampling.LANCZOS
        high = Image.open(source).resize((960, 736), filt)
        low = Image.open(wide / source).resize((960, 64), filt, (86.4, 328, 393.6, 392))
        view = np.concatenate((np.asarray(low)[::-1], np.asarray(high)[::-1]))
        atlas[y:y+800, x:x+960] = depth_sheet(view) if prefix == 'z' else view
    if prefix == 'z':
        for j, sl in enumerate(np.split(atlas, 4)):
            (out / f'range{j}.webp').write_bytes(encode_exact(sl))
    elif 'depth-only' not in sys.argv:
        for j, img in enumerate(np.split(atlas, 4)):
            Image.fromarray(img).save(f'{name}{j}.png')
