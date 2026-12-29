"""Two flights of stairs that the survey has as street: upper.py <checkout>, after climbs.py, heads.py and rings.py, before flights.py

Right bank of the Donaukanal above the Urania: the upper half of the flight along the quay wall, continued with its own tread (0.35 m) and riser
(0.11 m); its head comes out at the end of the OpenStreetMap stairs. Stadtpark: from the round path down to the promenade beside the Wien,
OpenStreetMap stairs, as wide as the gap in the wall there; number of steps assumed. A second run changes nothing.
"""
import json, re, sys
from pathlib import Path

from shapely.geometry import LineString, Polygon
from shapely.ops import linemerge, unary_union

M = Path(sys.argv[1]) / 'src/geometry/landmarks'


def undo(v, k):
    at, out = [0] * k, []
    for i, c in enumerate(v):
        at[i % k] += c
        out.append(at[i % k] / 100)
    return [tuple(out[i:i + k]) for i in range(0, len(out), k)]


def code(rows):
    at, out = [0] * len(rows[0]), []
    for r in rows:
        for i, c in enumerate(r):
            j = round(c * 100)
            out.append(j - at[i])
            at[i] = j
    return out


def lines(g):
    g = linemerge(g) if g.geom_type == 'MultiLineString' else g
    return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString']


# landmark, foot of the flight: its two corners, the way up, heights below and above, treads, sides that get a railing
FLIGHTS = [
    ('donaukanal', (1011.52, -617.69), (1011.81, -615.87), (-7.35, 1.13), -2.08, 0.2, 21, (1,)),
    ('wienfluss', (802.72, 142.12), (801.1, 145.42), (-4.45, -2.26), -1.02, 0.2, 8, (1,)),
]
for name in ('donaukanal', 'wienfluss'):
    plan = json.loads((M / name / 'plan.json').read_text())
    text = (M / f'{name}.json').read_text()
    cuts = [Polygon(r).buffer(0) for r in json.loads(text)['cuts']]
    treads = unary_union([Polygon(undo(s[1:], 2)).buffer(0) for s in plan['steps']])
    n = 0
    for owner, a, b, (dx, dz), low, high, count, railed in FLIGHTS:
        whole = Polygon([a, b, (b[0] + dx, b[1] + dz), (a[0] + dx, a[1] + dz)])
        if owner != name or whole.intersection(treads).area > .5 * whole.area: continue
        n += 1
        on = lambda p, k: (p[0] + dx * k, p[1] + dz * k)
        for i in range(count):
            # the last riser leads onto the street
            y = low + (high - low) * (i + 1) / (count + 1)
            plan['steps'].append([round(y * 100), *code([on(a, i / count), on(b, i / count), on(b, (i + 1) / count), on(a, (i + 1) / count)])])
        old = unary_union(cuts)
        room = whole.buffer(.03, join_style=2)
        i = min(range(len(cuts)), key=lambda i: cuts[i].distance(whole))
        joined = unary_union([cuts[i], room]).buffer(.06, join_style=2).buffer(-.06, join_style=2)
        cuts[i] = max(getattr(joined, 'geoms', [joined]), key=lambda g: g.area)
        # the earth held where the flight now is goes, but not along what stays the edge of the cut
        gone = whole.buffer(.2).difference(cuts[i].exterior.buffer(.12).difference(whole.buffer(.01)))
        faces = []
        for f in plan['face']:
            l = LineString(undo(f, 3))
            if l.distance(whole) > .2: faces.append(f); continue
            faces += [code(list(c.coords)) for c in lines(l.difference(gone)) if c.length > .1]
        for l in lines(whole.buffer(.02, join_style=2).exterior.difference(old.buffer(.1))):
            if l.length > .15: faces.append(code([(x, z, .2) for x, z in l.simplify(.01).coords]))
        plan['face'] = faces
        for side in railed:
            p = (a, b)[side]
            q = [on(p, k) for k in (.02, .7)]
            nx, nz = (b[0] - a[0], b[1] - a[1]) if side else (a[0] - b[0], a[1] - b[1])
            s = .15 / (nx * nx + nz * nz) ** .5
            plan['rails'].append([1, 0, code([(x + nx * s, z + nz * s, .2) for x, z in q])])
        print(name, 'flight of', count, 'from', on(a, 0), 'to', [round(c, 1) for c in on(a, 1)])
    if n:
        (M / name / 'plan.json').write_text(json.dumps(plan, separators=(',', ':'), ensure_ascii=False))
        rings = [[[round(x, 2), round(z, 2)] for x, z in c.exterior.coords[:-1]] for c in cuts]
        (M / f'{name}.json').write_text(re.sub(r'("cuts": ).*?(\n)', lambda m: m[1] + json.dumps(rings, separators=(',', ':')) + m[2], text, count=1, flags=re.S))
    print(name, n, 'flights added')
