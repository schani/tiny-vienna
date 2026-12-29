#!/usr/bin/env python3
"""The surveyed surfaces and kerbs that the opening of the Hohe Brücke cuts out of the city's streets, sorted into its two levels: ../paving.json.

Usage: paving.py <roads-detail.json from before scripts/ramps.py cut it>
The survey (FMZK, Stadt Wien, CC BY 4.0) shows the deck from above; what lies below it is the lower street carried on between its two arms. Records are
those of roads-detail.json, laid by paving.ts with the paving of all other streets. The outline follows ../plan.ts.
"""
import json
import sys
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely import transform
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[4] / 'scripts'))
from ramps import ends_at  # noqa: E402
OX, OZ, C, S = -104, -739, 0.8196, 0.5729
local = lambda x, z: ((x - OX) * C + (z - OZ) * S, -(x - OX) * S + (z - OZ) * C)
world = lambda x, z: (OX + x * C - z * S, OZ + x * S + z * C)
near = lambda g: transform(g, lambda p: np.stack(local(*p.T), 1))
away = lambda g: transform(g, lambda p: np.stack(world(*p.T), 1))
two = lambda f: list(zip(f[::2], f[1::2]))
parts = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > 0.01]
flat = lambda ring: [round(c, 2) for p in ring.coords[:-1] for c in p]

# ../plan.ts: walls of the lower street by z; edges of the deck by x; head of the stairs
WEST = [(-5, -24), (-5.35, -19.6), (-5.85, -14.4), (-6.35, -8.5), (-8, 7.9), (-8.4, 11), (-9.1, 16.5), (-10.15, 24)]
EAST = [(9.75, -24), (9.25, -19.6), (8.85, -14.4), (8.5, -8.5), (6.95, 7.9), (6.6, 11), (5.85, 16.5), (4.85, 24)]
NORTH = [(-20, -8.35), (-6.5, -8.6), (-6.4, -8.65), (8.4, -8.65), (8.5, -8.95), (19.5, -9.05)]
SOUTH = [(-20, 8.4), (-10.7, 8.12), (-8.4, 10.55), (-8.3, 9.7), (-8.05, 7.7), (6.95, 7.7), (7, 7.85), (19.5, 7.7)]
STAIRS = box(14.4, 6.8 - 0.68, 19.2, 6.8 + 0.68)
# kerbs of the lower street where the deck hides them, the carriageway to the right
KERBS = [((-3.6, -8.4), (-5.1, 7.9)), ((4.2, 7.7), (5.8, -8.5))]

old = json.loads(Path(sys.argv[1]).read_text())
cut = near(Polygon(json.loads((HERE / '../../hohe-bruecke.json').read_text())['cuts'][0]).buffer(0))
deck = unary_union([Polygon(NORTH + SOUTH[::-1]), cut & box(-21, -10, -8.6, 10.5), cut & box(8.6, -10, 21, 8.5)])
lower = unary_union([Polygon(WEST + EAST[::-1]), cut & box(-11, -25, 11, -9.7), cut & box(-11, 11, 11, 25)])
levels = {'deck': deck - STAIRS, 'lower': lower}
found = {'deck': [], 'lower': []}
for t, m, y, ang, outer, *holes in old['surfaces']:
    shape = Polygon(two(outer), [two(h) for h in holes])
    if shape.distance(Point(OX, OZ)) > 45:
        continue
    for piece in parts(near(shape.buffer(0)) & cut):
        # granite cubes stand on the pavement
        if piece.area < 0.5:
            continue
        piece = Polygon(piece.exterior, [h for h in piece.interiors if Polygon(h).area > 0.5])
        c = piece.representative_point() if piece.area < 3 else piece.centroid
        inner = Polygon(WEST + EAST[::-1]).buffer(0.3).contains(c) and not -8.6 < c.y < 7.85
        found['lower' if inner else 'deck'].append([t, m, y, ang, piece])

out = {}
for name, area in levels.items():
    laid = found[name]
    for r in laid:
        r[4] = r[4] & area
    rest = area - unary_union([r[4] for r in laid])
    if name == 'lower':
        (a, b), (c, d) = KERBS
        road = rest & Polygon([a, b, c, d])
        rest = [road, rest - road]
    else:
        rest = [rest]
    for k, group in enumerate(g.buffer(-0.01).buffer(0.012) & area for g in rest):
        for gap in sorted(parts(group), key=lambda g: -g.area):
            # the lower street goes on as it comes from the south
            of = [r for r in laid if name == 'deck' or (r[0] == 'FF') == (k == 0)]
            if gap.area > 10:
                of = [r for r in of if r[4].centroid.y > 0]
            r = max(of, key=lambda r: r[4].buffer(0.02).intersection(gap).area)
            print(name, 'gap', round(gap.area, 2), 'to', r[0], r[1], r[3], [tuple(round(v, 1) for v in p) for p in gap.exterior.coords][:6] if gap.area > 1 else '')
            r[4] = r[4] | gap.buffer(0.004)
    surfaces = []
    for t, m, y, ang, shape in laid:
        for p in parts(away(shape.simplify(0.004))):
            if p.area > 0.05:
                surfaces.append([t, m, y, ang, flat(p.exterior), *[flat(h) for h in p.interiors if Polygon(h).area > 0.02]])
    out[name] = {'surfaces': surfaces, 'walls': []}
W = ends_at(old['walls'], [away(cut)], True)
for i in range(0, len(W), 7):
    a, b = local(*W[i:i + 2]), local(*W[i + 2:i + 4])
    x, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    if W[i + 6] != 0:
        continue
    # the edges of the deck are no kerbs
    if -7 < x < 7 and (abs(z + 8.45) < 0.15 or abs(z - 7.75) < 0.15) and abs(a[0] - b[0]) > 1:
        continue
    name = 'lower' if -7.5 < x < 7.5 and not -8.6 < z < 7.85 else 'deck'
    out[name]['walls'] += W[i:i + 7]
for a, b in KERBS:
    out['lower']['walls'] += [*(round(v, 2) for v in (*world(*a), *world(*b))), 0.2, 0.32, 0]
print({k: (len(v['surfaces']), round(sum(Polygon(two(s[4])).area for s in v['surfaces'])), len(v['walls']) // 7) for k, v in out.items()}, round(levels['deck'].area), round(levels['lower'].area))
(HERE / '../paving.json').write_text(json.dumps(out, separators=(',', ':')))
