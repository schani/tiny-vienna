"""Street name plates at the corners: `signs` of <checkout>/public/data/streetscape.json, as [x, z, yaw, name].

Usage: build_street_signs.py <checkout>
After merging any previous survey with keep_inner.py, run node --max-old-space-size=330 scripts/check_signs.mjs --write in the checkout to fit the plates to the modelled fronts.
Names and streets: OpenStreetMap; the corner of a crossing that carries the plate is a guess.
"""
import json
import math
import sys
from collections import defaultdict
from pathlib import Path

from outline import context_houses

data = Path(sys.argv[1]) / 'public/data'
city = json.loads((data / 'innere-stadt.json').read_text())
CELL = 12
walls = defaultdict(list)
for b in city['buildings'] + context_houses(json.loads((data / 'roads-detail.json').read_text())):
    # kiosks, station pavilions, shelters carry none
    if b['h'] < 7:
        continue
    ring = b['outer']
    for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
        n = max(1, int(math.hypot(bx - ax, bz - az) / 4))
        for c in {(int((ax + (bx - ax) * i / n) // CELL), int((az + (bz - az) * i / n) // CELL)) for i in range(n + 1)}:
            walls[c].append((ax, az, bx, bz))


def hit(x, z, dx, dz, reach):
    """Nearest wall on the ray: distance and wall."""
    best = None
    seen = {(int((x + dx * t) // CELL) + i, int((z + dz * t) // CELL) + j) for t in range(0, int(reach) + 4, 4) for i in (-1, 0, 1) for j in (-1, 0, 1)}
    for w in {w for c in seen for w in walls.get(c, ())}:
        ax, az, bx, bz = w
        ex, ez = bx - ax, bz - az
        d = dx * ez - dz * ex
        if abs(d) < 1e-9:
            continue
        t = ((ax - x) * ez - (az - z) * ex) / d
        s = ((ax - x) * dz - (az - z) * dx) / d
        if 0.5 < t < reach and 0 <= s <= 1 and (best is None or t < best[0]):
            best = (t, w)
    return best


meets = defaultdict(set)
for r in city['roads']:
    if r.get('name'):
        for x, z in r['pts']:
            meets[round(x, 1), round(z, 1)].add(r['name'])

signs = []
for r in city['roads']:
    name = r.get('name')
    if not name:
        continue
    pts = r['pts']
    for i, (x, z) in enumerate(pts):
        if len(meets[round(x, 1), round(z, 1)]) < 2:
            continue
        for j in (i - 1, i + 1):
            if not 0 <= j < len(pts):
                continue
            # along the street until the walls beside it run the same way
            dx, dz = pts[j][0] - x, pts[j][1] - z
            length = math.hypot(dx, dz)
            if length < 1:
                continue
            dx, dz = dx / length, dz / length
            side = 1 if (round(x) + round(z)) % 2 else -1
            for step in (6, 8, 10, 13, 16, 20):
                placed = False
                for s in (side, -side):
                    px, pz = x + dx * min(step, length + 4), z + dz * min(step, length + 4)
                    h = hit(px, pz, -dz * s, dx * s, 24)
                    if not h:
                        continue
                    t, (ax, az, bx, bz) = h
                    wall = math.hypot(bx - ax, bz - az)
                    if wall < 1.6 or abs((bx - ax) * dx + (bz - az) * dz) / wall < 0.94:
                        continue
                    hx, hz = px - dz * s * t, pz + dx * s * t
                    # clear of the ends of the wall
                    k = ((hx - ax) * (bx - ax) + (hz - az) * (bz - az)) / wall / wall
                    k = min(1 - 0.75 / wall, max(0.75 / wall, k))
                    hx, hz = ax + (bx - ax) * k, az + (bz - az) * k
                    nx, nz = (bz - az) / wall, -(bx - ax) / wall
                    if nx * (px - hx) + nz * (pz - hz) < 0:
                        nx, nz = -nx, -nz
                    if any(o[3] == name and math.hypot(o[0] - hx, o[1] - hz) < 45 or math.hypot(o[0] - hx, o[1] - hz) < 1.4 for o in signs):
                        placed = True
                        break
                    signs.append([round(hx, 2), round(hz, 2), round(math.atan2(nx, nz), 3), name])
                    placed = True
                    break
                if placed:
                    break

# The OSM outline misses the niches. Use the pier between Raab and Enns,
# 73 mm behind its face, matching the sign fitter in check_signs.mjs.
for sign in signs:
    if sign[3] == 'Albertinaplatz' and math.hypot(sign[0] + 101.5, sign[1] - 198.6) < 4:
        sign[:3] = [-100.771, 197.002, 1.261]

path = data / 'streetscape.json'
street = json.loads(path.read_text())
street['signs'] = signs
path.write_text(json.dumps(street, ensure_ascii=False, separators=(',', ':')))
print(len(signs), 'plates,', len({s[3] for s in signs}), 'names; named streets', len({r['name'] for r in city['roads'] if r.get('name')}))
