"""Puts right what stands in the cuts of the Donaukanal, the Wien and the pond of the Stadtpark: `trees` in <checkout>/public/data/innere-stadt.json
and the street furniture in <checkout>/public/data/streetscape.json.

Usage: settle_water.py <checkout>
The sources know no heights, so what they hold may belong to the quay or to the street above it. What the landmarks draw at a place
(water, wall, bed of the Wien, quay, landing stage, stairs, lawn, bridge) comes from their plan.json and afloat.ts, the same data as in src/geometry/landmarks/water/level.ts.
- In the water, in a wall or in the bed of the Wien: goes, unless it stands less than EDGE metres inside the cut. Then it belongs to
  the street and moves out.
- Lamps of the street stand in the registers up to EDGE metres outside the railing of the Donaukanal, 8 m apart; the quay has its own,
  25 m apart, at the water or 3 m from those of the street. ABOVE and BELOW name those the distance does not tell.
- What the landmarks draw themselves goes (DRAWN), and a lamp moved onto another.
- Everything else keeps its place, and nothing outside the cuts is touched but DRAWN. Run after build_trees.py, build_streetscape.py and
  settle_furniture.py; a second run changes nothing.
"""
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path

from shapely.geometry import Point, Polygon
from shapely.ops import nearest_points, unary_union
from shapely.strtree import STRtree

root = Path(sys.argv[1])
data = root / 'public/data'
marks = root / 'src/geometry/landmarks'
EDGE = 1.65
# how far a thing in a wall below the street, or beside a narrow bridge, may be off
ASIDE = 1.0
# metres beyond the cut
OUT = {'lamps': 0.25, 'trees': 0.5, 'treeGrates': 0.5}
# lamps of the street that the cut leaves further inside, in one row with their neighbours
ABOVE = {(796.65, -610.82), (342.28, -865.82), (804.48, -610.42), (821.09, -609.53)}
# those of the quay close to its wall or below the Augartenbrücke, and two on the balustrade of the Wienflussportal
BELOW = {(664.64, 392.99), (667.8, 382.98), (515.6, -686.52), (2.05, -1370.38), (4.18, -1368.56), (5.26, -1370.93), (6.37, -1372.26), (8.2, -1374.43), (11.15, -1377.94)}
# corner lamps of the Kleine Ungarbrücke, twice in the register (the last of them just outside the cut); fountain beside the Wienflussportal
DRAWN = {(879.36, 58.28), (884.5, 47.5), (854.52, 46.17), (855.68, 46.88), (860.9, 36.07), (663.51, 348.01), (859.69, 35.43)}


def undo(v, k):
    """corners of a coded ring in metres"""
    at, out = [0] * k, []
    for i, c in enumerate(v):
        at[i % k] += c
        out.append(at[i % k] / 100)
    return [tuple(out[i:i + k]) for i in range(0, len(out), k)]


def area(rings):
    return Polygon([q[:2] for q in rings[0]], [[q[:2] for q in h] for h in rings[1:]]).buffer(0)


cuts, ground = [], []


def add(kind, rings, height):
    """height: one, or that of the nearest corner"""
    ground.append((kind, area(rings), height if height is not None else rings[0]))


for name in ('donaukanal', 'wienfluss', 'stadtpark-teich'):
    cuts += [Polygon(r).buffer(0) for r in json.loads((marks / f'{name}.json').read_text())['cuts']]
    p = json.loads((marks / name / 'plan.json').read_text())
    if name == 'stadtpark-teich':
        add('water', [p['ring'], p['island']], -0.1)
        add('island', [p['island']], 0.2)
        for r in p['decks']:
            add('bridge', [r], 0.26)
        continue
    for d in p['decks']:
        if d['id'] in ('5574434', '5566781'):
            add('bridge', [undo(d['ring'], 2)], 0.9)
        elif d['id'] == '5566767':
            (x, z), (u, v) = d['o'], d['u']
            add('bridge', [[(x + a * u - t * v, z + a * v + t * u) for a, t in ((-20.3, -1.75), (20.3, -1.75), (20.3, 1.75), (-20.3, 1.75))]], 1.4)
    for f in p['floors']:
        add('floor' if name == 'donaukanal' else 'floor of the Wien', [undo(r, 3) for r in f[1:]], None)
    for f in p['cap']:
        add('floor', [undo(r, 3) for r in f], None)
    for s in p['steps']:
        add('stairs', [undo(s[1:], 2)], s[0] / 100)
    for w in p['walls']:
        add('wall', [undo(w[2], 3)], None)
    for w in p['water']:
        add('water', [undo(r, 2) for r in w], -8.7)
# landing stages: corner, a point along the side, decks x0, x1, z0, z1, height over the water
afloat = re.findall(r'at: \[(\[.*?\]), (\[.*?\])\], decks: (\[\[.*?\]\]), ways', (marks / 'donaukanal/afloat.ts').read_text())
assert len(afloat) == 7
for at, along, decks in afloat:
    (x, z), (x1, z1) = json.loads(at), json.loads(along)
    n = math.dist((x, z), (x1, z1))
    c, s = (x1 - x) / n, (z1 - z) / n
    for x0, x9, z0, z9, up in json.loads(decks):
        add('floor', [[(x + c * a - s * b, z + s * a + c * b) for a, b in ((x0, z0), (x9, z0), (x9, z9), (x0, z9))]], up - 8.7)
cut = unary_union(cuts)
rim = cut.boundary
tree = STRtree([g[1] for g in ground])


def level(x, z):
    """(kind, height) of the highest surface, None outside the cuts; the shore of the pond is its bank"""
    q = Point(x, z)
    if not cut.contains(q):
        return None
    best = ('bank', -99)
    for i in tree.query(q):
        kind, shape, y = ground[i]
        if shape.covers(q):
            y = y if isinstance(y, (int, float)) else min(y, key=lambda c: (c[0] - x) ** 2 + (c[1] - z) ** 2)[2]
            if y > best[1]:
                best = (kind, y)
    # concrete just above the water
    return ('bank', best[1]) if best[0] == 'floor of the Wien' and best[1] < -6.5 else best


def outside(x, z, by):
    """the nearest place on the street"""
    q = Point(x, z)
    b = nearest_points(rim, q)[0]
    d = q.distance(b)
    if d < 1e-6:
        return None
    for extra in (by, by + 0.3, by + 0.8):
        x1, z1 = round(b.x + (b.x - x) / d * extra, 2), round(b.y + (b.y - z) / d * extra, 2)
        if not cut.covers(Point(x1, z1)):
            return x1, z1
    return None


def aside(x, z, kinds):
    """the nearest place on one of these kinds, a hand from its edge"""
    q = Point(x, z)
    best = None
    for i in tree.query(q.buffer(ASIDE)):
        shape = ground[i][1].buffer(-0.15)
        if ground[i][0] in kinds and not shape.is_empty:
            b = nearest_points(shape, q)[0]
            found = level(b.x, b.y)
            if q.distance(b) < ASIDE and found and found[0] in kinds and (best is None or q.distance(b) < best[0]):
                best = (q.distance(b), (round(b.x, 2), round(b.y, 2)))
    return best and best[1]


def settle(kind, x, z):
    """(x, z) to stay or move to, None to go, and the reason"""
    here = level(x, z)
    if (x, z) in DRAWN:
        return None, 'drawn by the landmark'
    if here is None:
        return (x, z), None
    if (x, z) in BELOW:
        return (x, z), None
    what, _ = here
    depth = rim.distance(Point(x, z))
    lost = what in ('water', 'wall', 'bank')
    street = depth <= EDGE and lost or kind == 'signals' or (x, z) in ABOVE
    if kind == 'lamps' and depth <= EDGE and canal.contains(Point(x, z)):
        street = True
    if kind in ('trees', 'treeGrates') and depth <= 0.5:
        street = True
    if street and (to := outside(x, z, OUT.get(kind, 0.4))):
        return to, 'out to the street'
    if not lost:
        return (x, z), None
    if what == 'wall' and (to := aside(x, z, ('floor', 'floor of the Wien'))):
        return to, 'out of the wall'
    if what == 'water' and kind == 'lamps' and (to := aside(x, z, ('bridge',))):
        return to, 'onto the footbridge'
    return None, f'in the {what}'


canal = unary_union([Polygon(r).buffer(0) for r in json.loads((marks / 'donaukanal.json').read_text())['cuts']])
count = Counter()


def through(kind, things, get, put):
    """settles a list in place"""
    kept = []
    # hung lamps are no neighbours
    others = [get(t) for t in things if kind == 'lamps' and t[0] not in ('cable', 'span', 'line', 'wall') and not cut.contains(Point(get(t)))]
    for t in things:
        x, z = get(t)
        to, why = settle(kind, x, z)
        if to and why == 'out to the street' and kind == 'lamps':
            if any(math.dist(to, o) < 1.5 for o in others):
                to, why = None, 'on another lamp'
            else:
                others.append(to)
        if why:
            count[kind, why] += 1
            print(f'{kind} {x}, {z}: {why}' + (f', {to[0]}, {to[1]}' if to else ''))
        if to:
            if why:
                put(t, *to)
            kept.append(t)
    things[:] = kept


def put_dict(t, x, z):
    t['x'], t['z'] = x, z


def put_list(at):
    def put(t, x, z):
        t[at], t[at + 1] = x, z
    return put


def save(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')))


path = data / 'innere-stadt.json'
city = json.loads(path.read_text())
through('trees', city['trees'], lambda t: (t['x'], t['z']), put_dict)
save(path, city)

path = data / 'streetscape.json'
street = json.loads(path.read_text())
for kind, things in street.items():
    # `off`: heights of the things, not things (settle_off.mjs)
    if not isinstance(things, list) or not things or kind == 'off':
        continue
    first = things[0]
    if isinstance(first, dict) and 'x' in first:
        through(kind, things, lambda t: (t['x'], t['z']), put_dict)
    elif kind == 'lamps':
        # a hung lamp also has the ends of its rope: none of them hangs in the cuts
        through(kind, things, lambda t: (t[1], t[2]), put_list(1))
    elif isinstance(first, list) and all(isinstance(v, (int, float)) for v in first[:2]):
        through(kind, things, lambda t: (t[0], t[1]), put_list(0))
save(path, street)
print(', '.join(f'{k} {why}: {n}' for (k, why), n in sorted(count.items())) or 'nothing to do')
