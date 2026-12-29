"""The two ramps from the quay of the Donaukanal up to the street, at the Salztorbrücke and round the Urania: b2.py stops where the ground is no longer low.
Usage: climbs.py donaukanal <checkout>, after landings.py. Adds the rest of each: floor, cut, earth wall and railing to the street. A second run changes nothing."""
import math, re, sys
from b1 import *
from shapely.geometry import LineString
from shapely.ops import linemerge, unary_union
from pathlib import Path
M = Path(sys.argv[2]) / 'src/geometry/landmarks'
def undo(v, k):
    at, o = [0] * k, []
    for i, c in enumerate(v): at[i % k] += c; o.append(at[i % k])
    return [tuple(c / 100 for c in o[i:i + k]) for i in range(0, len(o), k)]
def code(rows):
    k, at, o = len(rows[0]), [0] * len(rows[0]), []
    for r in rows:
        for i in range(k): j = round(r[i] * 100); o.append(j - at[i]); at[i] = j
    return o
poly = lambda rings: Polygon([q[:2] for q in rings[0]], [[q[:2] for q in h] for h in rings[1:]]).buffer(0)
polys = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']
lines = lambda g: [l for l in getattr(linemerge(g) if g.geom_type == 'MultiLineString' else g, 'geoms', [g]) if l.geom_type == 'LineString']
# way up the middle, from the network of paths; box that holds the pieces of the map it lies on, none: all that is free; how wide it is on both sides at most
WAYS = [([(265.26, -1016.48), (281, -982.2), (296.6, -948.3), (312.21, -914.25)], (264, -1016, 320, -901), 9, 9),
        ([(1017.77, -622.09), (1026.1, -622.6), (1036.2, -624.3), (1038.6, -624.2), (1041.6, -623.8), (1045, -623), (1050, -620.9), (1055.4, -617.2), (1060, -612.2), (1063.6, -605.6), (1065.6, -598), (1065.5, -593.5), (1064.11, -586.08)], None, 3.1, 5.2)]
plan = json.loads((M / 'donaukanal/plan.json').read_text())
text = (M / 'donaukanal.json').read_text(); cuts = [Polygon(r).buffer(0) for r in json.loads(text)['cuts']]
n = 0
for way, where, left, right in WAYS:
    way = LineString(way); k = int(way.length); at = [way.interpolate(i) for i in range(k + 1)]
    X, Z = np.array([p.x for p in at]), np.array([p.y for p in at])
    h = .2 + np.asarray(s.ground(X, Z)) - np.asarray(T(X, Z)); h = np.minimum(.2, np.maximum.accumulate(nd.gaussian_filter1d(h, 2.5, mode='nearest')))
    end = int(np.argmax(h > .1)) if (h > .1).any() else k
    h[end:] = .2
    height = lambda x, z: float(np.interp(way.project(Point(x, z)), range(k + 1), h))
    have = unary_union([poly([undo(r, 3) for r in f[1:]]) for f in plan['floors']] + [poly([undo(q[1:], 2)]) for q in plan['steps']] + [poly([undo(w[2], 3)]) for w in plan['walls']])
    old = unary_union(cuts)
    own = [way.buffer(20)] if not where else [q['g'] for q in G if q['l'] in ('Gehweg, Radweg', 'Befestigte Fläche') and not q['deck'] and box(*where).contains(q['g']) and q['g'].distance(way) < 4.5]
    strip = way.buffer(left, single_sided=True).union(way.buffer(-right, single_sided=True)).buffer(.05)
    lane = unary_union(own).intersection(strip).buffer(.1)
    top = way.interpolate(end); q = way.interpolate(end - 1); u = (top.x - q.x, top.y - q.y)
    beyond = Polygon([(top.x + a * u[0] - b * u[1], top.y + a * u[1] + b * u[0]) for a, b in ((0, -14), (30, -14), (30, 14), (0, 14))])
    g = unary_union([p.buffer(.03, join_style=2) for p in own]).intersection(strip).difference(have.buffer(.01)).difference(old.buffer(-.05)).difference(beyond).buffer(-.12).buffer(.15, join_style=2)
    g = [p for p in polys(g) if p.area > 12 and p.distance(way) < 1]
    if not g: continue
    g = max(g, key=lambda p: p.area).simplify(.03); n += 1
    # its lower part, which the survey has, was smoothed together with the quay beside it
    for f in plan['floors']:
        if f[0] == 2 or (q := poly([undo(r, 3) for r in f[1:]])).area < 8 or not q.intersects(lane.buffer(-.3)): continue
        for i, r in enumerate(f[1:], 1):
            f[i] = code([(x, z, height(x, z) if 3 < way.project(Point(x, z)) and lane.contains(Point(x, z)) and abs(height(x, z) - y) < 2.5 else y) for x, z, y in undo(r, 3)])
    # railings that ran round the block of street across the way
    rails = []
    for r in plan['rails']:
        l = LineString(undo(r[2], 3))
        if l.distance(g) > 4: rails.append(r); continue
        # the parts beside the ramp, without ends that plunge from the street to its floor
        for c in lines(l.difference(g.buffer(-.4))):
            c = list(c.coords); steep = lambda a, b: abs(a[2] - b[2]) > max(.4, math.dist(a[:2], b[:2]))
            while len(c) > 1 and steep(c[-1], c[-2]): c.pop()
            while len(c) > 1 and steep(c[0], c[1]): c.pop(0)
            if len(c) > 1 and LineString(c).length > 1.5: rails.append([r[0], r[1], code(c)])
    plan['rails'] = rails
    ring = list(LineString(g.exterior.coords).segmentize(2.5).coords)[:-1]
    plan['floors'].append([0, code([(x, z, height(x, z)) for x, z in ring])] + [code([(x, z, height(x, z)) for x, z in r.coords[:-1]]) for r in g.interiors])
    # what stood round the block of street goes
    faces = []
    for f in plan['face']:
        l = LineString(undo(f, 3))
        if l.distance(g) > .2: faces.append(f); continue
        faces += [code(list(c.coords)) for c in lines(l.difference(g.buffer(.2))) if c.length > .1]
    new = max(polys(unary_union([old, g.buffer(.12, join_style=2)]).buffer(.03).buffer(-.03)), key=lambda p: p.area) if old.geom_type == 'Polygon' else unary_union([old, g.buffer(.12, join_style=2)]).buffer(.03).buffer(-.03)
    # the side to the street: outside the new cut and with no wall of the survey in it
    side = g.buffer(.1, join_style=2).exterior.difference(old.buffer(.13)).difference(beyond.buffer(.3))
    for l in lines(side):
        if l.length < .5: continue
        faces.append(code([(x, z, .2) for x, z in l.simplify(.04).coords]))
        if l.length < 6: continue
        deep = [(x, z) for x, z in l.segmentize(2).coords if height(x, z) < -.7]
        if len(deep) > 2: plan['rails'].append([1, 0, code([(x, z, .2) for x, z in LineString(deep).simplify(.05).coords])])
    plan['face'] = faces
    cuts = polys(new)
    print('ramp', round(g.area), 'm2, from', round(min(height(*p) for p in ring), 2), 'to', round(max(height(*p) for p in ring), 2), 'ends at', (round(top.x, 1), round(top.y, 1)), 'cuts', len(cuts))
if n:
    (M / 'donaukanal/plan.json').write_text(json.dumps(plan, separators=(',', ':'), ensure_ascii=False))
    rings = [[[round(a, 2), round(b, 2)] for a, b in c.simplify(.03).exterior.coords[:-1]] for c in cuts]
    (M / 'donaukanal.json').write_text(re.sub(r'("cuts": ).*?(\n)', lambda m: m[1] + json.dumps(rings, separators=(',', ':')) + m[2], text, count=1, flags=re.S))
print(n, 'ramps completed')
