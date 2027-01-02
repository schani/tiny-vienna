"""Check the clipped crowns against lawn outlines and existing trees.
With --list print all planted centres and sizes. With --survey look for
unaccounted crowns in the district orthophoto (suggestions, not plantings).
"""
import json
from math import hypot
from pathlib import Path
import sys
from shapely.geometry import Point, Polygon
from shapely.strtree import STRtree

city = json.loads(Path('public/data/innere-stadt.json').read_text())
surfaces = json.loads(Path('public/data/roads-detail.json').read_text())['surfaces']
survey = json.loads(Path('src/geometry/lawnShrubs.json').read_text())
replaced = set(map(tuple, survey['replace']))
plants = survey['plants']
trees = {(t['x'], t['z']): t for t in city['trees']}
assert replaced <= trees.keys()
assert all(not trees[t].get('s') for t in replaced), 'check against the tree register before replacing a named tree'


def pairs(r):
    return list(zip(r[::2], r[1::2]))


lawns = {i: Polygon(pairs(outer), list(map(pairs, holes)))
         for i, (_, m, _, _, outer, *holes) in enumerate(surfaces) if m == 'WI'}
index = STRtree(list(lawns.values()))
keys = list(lawns)
counts = {}
for i, (x, z, r, h, tapered) in enumerate(plants):
    p = Point(x, z)
    ids = [keys[j] for j in index.query(p, predicate='within')]
    assert ids and max(lawns[j].boundary.distance(p) for j in ids) >= r - .02, (x, z, 'outside lawn')
    counts[ids[0]] = counts.get(ids[0], 0) + 1
    assert all(hypot(x - u, z - v) > r + q for u, v, q, *_ in plants[:i]), (x, z, 'overlap')
    assert not any(hypot(x - u, z - v) < r for u, v in trees.keys() - replaced), (x, z, 'trunk inside bush')
    if '--list' in sys.argv:
        print(ids[0], x, z, r, h, 'tapered' if tapered else 'round')
assert counts.get(22615) == 4
print(len(plants), 'clipped shrubs on', len(counts), 'lawns;', len(replaced), 'false trees replaced')
if '--survey' not in sys.argv:
    sys.exit()

# The dark crescent on the north side of a round crown is a useful clue
# even when it is the colour of the grass. Compare several diameters but
# only on parcels of turf, away from mapped crowns. Inspect hits manually:
# trees, urns and even part of a shadow can produce a similar response.
import cv2 as cv
import numpy as np
cv.setNumThreads(1)
ref = Path('reference/streets/ortho')
x0, z0, kx, kz = json.loads((ref / 'district-z19.json').read_text())
pic = cv.imread(str(ref / 'district-z19.jpg'), cv.IMREAD_REDUCED_COLOR_2)
height, width = pic.shape[:2]


def pixels(ring):
    return np.rint((np.reshape(ring, (-1, 2)) - (x0, z0)) * (kx / 2, kz / 2)).astype(np.int32)


mask = np.zeros((height, width), np.uint8)
for park in city['parks']:
    if park['kind'] == 'grass':
        cv.fillPoly(mask, [pixels(park['outer'])], 1)
for _, m, _, _, *rings in surfaces:
    cv.fillPoly(mask, list(map(pixels, rings)), int(m == 'WI'))
for (x, z), t in trees.items():
    if (x, z) not in replaced:
        cv.circle(mask, tuple(pixels([x, z])[0]), round(max(2, t['r'] + .25) * kx / 2), 0, -1)
samples = []
for x, z, r, *_ in plants:
    u, v = pixels([x, z])[0]
    if lawns[22615].contains(Point(x, z)):
        samples.append(pic[v-7:v+8, u-7:u+8, 1].astype('float32'))
    cv.circle(mask, (u, v), round((r + 1) * kx / 2), 0, -1)
template = np.mean(samples, axis=0)
hits = []
for j in range(0, height, 400):
    for i in range(0, width, 400):
        if not mask[j:j+400, i:i+400].any():
            continue
        top, left = max(0, j-26), max(0, i-26)
        sl = np.s_[top:j+426, left:i+426]
        b, g, r = pic[sl].astype('float32').transpose(2, 0, 1)
        leaf = ((g > r * 1.04) & (g > b * 1.035) & (g > 24)).astype('float32')
        for n in (9, 13, 15, 19, 23):
            q = n // 2
            score = cv.matchTemplate(g, cv.resize(template, (n, n)), cv.TM_CCOEFF_NORMED)
            score = cv.copyMakeBorder(score, q, q, q, q, cv.BORDER_CONSTANT)
            green = cv.blur(g, (q, q))
            north = np.roll(green, int(q * .68), axis=0)
            good = ((mask[sl] > 0) & (cv.blur(leaf, (q, q)) > .67) & (green > 43) & (green < 143)
                    & (cv.blur(g, (n, n)) - north > 5) & (score > .75))
            if not good.any():
                continue
            for y, x in zip(*np.where(good & (cv.dilate(score, np.ones((5, 5), np.uint8)) == score))):
                u, v = x + left, y + top
                if i <= u < i + 400 and j <= v < j + 400:
                    hits.append((score[y, x], x0 + u*2/kx, z0 + v*2/kz))
seen = []
for score, x, z in sorted(hits, reverse=True):
    if all(hypot(x-u, z-v) > 3 for u, v in seen):
        seen.append((x, z))
        print('inspect', round(x, 2), round(z, 2), round(float(score), 3))
