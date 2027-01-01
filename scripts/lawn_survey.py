"""Derive sparse turf samples from Vienna's 2025 aerial survey (CC BY 4.0).
Run from the project root. Nothing from a roof, parked car or tree should
become a persistent shadow on the turf. Colour is relative to local paving.
"""
import base64
import json
from pathlib import Path
import cv2 as cv
import numpy as np

cv.setNumThreads(1)
ref = Path('reference/streets/ortho')
x0, z0, kx, kz = json.loads((ref / 'district-z19.json').read_text())
kx, kz = kx / 2, kz / 2
pic = cv.imread(str(ref / 'district-z19.jpg'), cv.IMREAD_REDUCED_COLOR_2)
city = json.loads(Path('public/data/innere-stadt.json').read_text())
surfaces = json.loads(Path('public/data/roads-detail.json').read_text())['surfaces']
h, w = pic.shape[:2]
ids = np.zeros((h, w), np.uint16)
paved = np.zeros((h, w), np.uint8)


def pixels(r):
    return np.rint((np.reshape(r, (-1, 2)) - (x0, z0)) * (kx, kz)).astype(np.int32)


for i, park in enumerate(city['parks']):
    if park['kind'] == 'grass':
        cv.fillPoly(ids, [pixels(park['outer'])], 50000 + i)
for i, (_, m, y, angle, *rings) in enumerate(surfaces):
    if m == 'WI':
        cv.fillPoly(ids, list(map(pixels, rings)), i + 1)
    elif m in ('GA', 'AS', 'GP', 'SB', 'GM', 'GO', 'ZB', 'ZP'):
        cv.fillPoly(paved, list(map(pixels, rings)), 1)
# Half a metre clear of kerbs. Exclude crowns even on their sunlit side.
ids[cv.erode((ids != 0).astype('uint8'), np.ones((3, 3), np.uint8)) == 0] = 0
paved = cv.erode(paved, np.ones((3, 3), np.uint8))
for t in city['trees']:
    centre = tuple(pixels([t['x'], t['z']])[0])
    r = round((t['r'] + 0.6) * kx)
    for a in (ids, paved):
        cv.circle(a, centre, r, 0, -1)

# A bright neutral patch from the same neighbourhood gives a white balance
# and a common exposure. Reject shadows and textured foliage before pooling.
rows = []
for j in range(0, h, 200):
    for i in range(0, w, 200):
        sl = np.s_[j:j+200, i:i+200]
        lawn = ids[sl]
        if not lawn.any():
            continue
        rgb = pic[sl][:, :, ::-1].astype(np.float32)
        neutral = rgb[(paved[sl] > 0) & (np.ptp(rgb, axis=2) < 24) & (rgb[:, :, 1] > 96)]
        if len(neutral) < 100:
            continue
        ref_rgb = np.percentile(neutral, 65, axis=0)
        a = np.clip(rgb * (155 / ref_rgb), 0, 255).astype(np.float32)
        red, green, blue = a.transpose(2, 0, 1)
        rough = cv.blur(np.abs(green - cv.blur(green, (3, 3))), (5, 5))
        good = ((lawn > 0) & (green > 59) & (green < 148) & (green > red * 1.035)
                & (green > blue * 1.09) & (rough < 7))
        z, x = np.where(good)
        if not len(z):
            continue
        lab = cv.cvtColor(a / 255, cv.COLOR_RGB2Lab)[z, x]
        rows.append(np.column_stack((lawn[z, x], x0 + (i + x) / kx, z0 + (j + z) / kz, lab, np.broadcast_to(ref_rgb, lab.shape))))
del pic, ids, paved
a = np.vstack(rows)
print('lawn, point, paving RGB, balanced turf Lab (median, 10th and 90th L*)')
for ident in (22615, 22610, 22613, 22616, 22619, 22596, 22598, 22478, 22449, 22489, 22473, 22677, 22764, 22762, 22819):
    b = a[a[:, 0] == ident + 1]
    if len(b):
        print(ident, *np.round(np.r_[np.median(b[:, 1:3], axis=0), np.median(b[:, 6:], axis=0),
                                   np.median(b[:, 3:6], axis=0), np.percentile(b[:, 3], [10, 90])], 1))
print('District', len(a), np.percentile(a[:, 3:6], [10, 25, 50, 75, 90], axis=0).round(1))


# One signed, four-bit sample for each observed 4 m square. Both the red
# shift of dry patches and their lightness separate wear from shade.
# Discard low-chroma shadows, and never infer wear from dark pixels.
ix, iz = np.floor(a[:, 1:3].T / 4 + 0.5).astype(int)
assert max(abs(ix).max(), abs(iz).max()) < 384
keys = (iz + 384) * 768 + ix + 384
order = np.argsort(keys)
cells, starts, counts = np.unique(keys[order], return_index=True, return_counts=True)
lab = a[order, 3:6]
buf = bytearray()
last = 0
for cell, start, count in zip(cells, starts, counts):
    if count < 9:
        continue
    light, red, yellow = np.median(lab[start:start + count], axis=0)
    # Reject underexposure rather than baking the tree's shadow into the turf.
    if light < 26 or (light < 32 and yellow < 4):
        continue
    tone = round(max(-6, min(7, 0.49 * (light - 35) + 0.68 * (red + 11) + 0.3 * (yellow - 7))))
    if not tone:
        continue
    # Delta to next occupied cell. Zero low nibble skips 15 cells.
    while cell - last > 15:
        buf.append(0)
        last += 15
    buf.append(((cell - last) << 4) | (tone + 8))
    last = cell

target = Path('src/geometry/lawnSamples.json')
target.write_text(json.dumps(base64.b64encode(buf).decode()) + '\n')
print(target, len(buf), 'bytes before base64')
