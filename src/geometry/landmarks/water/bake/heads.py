"""Ground between the ends of the footbridges over the Wien and the street, where the survey has the river's bed; and slits of the cut beside the Radetzkybrücke that only show water below the pavement.
Usage: heads.py <checkout>, after b4.py. Changes wienfluss/plan.json and wienfluss.json; a second run changes nothing."""
import json, re, sys
from pathlib import Path
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union
M = Path(sys.argv[1]) / 'src/geometry/landmarks'
def undo(v, k):
    at, o = [0] * k, []
    for i, c in enumerate(v): at[i % k] += c; o.append(at[i % k])
    return [tuple(c / 100 for c in o[i:i + k]) for i in range(0, len(o), k)]
def code(rows):
    k, at, o = len(rows[0]), [0] * len(rows[0]), []
    for r in rows:
        for i in range(k): j = round(r[i] * 100); o.append(j - at[i]); at[i] = j
    return o
polys = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']
plan = json.loads((M / 'wienfluss/plan.json').read_text())
text = (M / 'wienfluss.json').read_text(); cuts = [Polygon(r).buffer(0) for r in json.loads(text)['cuts']]
low = unary_union(cuts); n = 0
# half its width, how far from the middle the drawn deck reaches
ENDS = {'5574434': (3.8, 15.2), '5566781': (5.7, 13.32), '5566767': (1.75, 20.25)}
floors = {json.dumps(f) for f in plan['floors']}
for d in plan['decks']:
    if d['id'] not in ENDS: continue
    (w, e), (x, z), (u, v), c = ENDS[d['id']], d['o'], d['u'], d['co']
    for s in (-1, 1):
        at = lambda a, t: (x + a * s * u - t * v, z + a * s * v + t * u)
        # to where the cut ends, at most 3 m
        for g in polys(low.buffer(.05).intersection(Polygon([at(e, -w), at(e + 3, -w), at(e + 3, w), at(e, w)]))):
            if g.area < .3 or g.distance(LineString([at(e, -w), at(e, w)])) > .1: continue
            a = lambda q: ((q[0] - x) * u + (q[1] - z) * v) * s
            t = lambda q: -(q[0] - x) * v + (q[1] - z) * u
            far = max(map(a, g.exterior.coords)); k = lambda q: min(1, (a(q) - e) / max(.2, far - e))
            y = lambda q: c[0] + c[1] * s * e / 30 + c[2] * (e / 30) ** 2 + c[3] * (s * e / 30) ** 3 + (0 if d['id'] == '5566767' else c[4] * t(q) / 30 + c[5] * s * e / 30 * t(q) / 30 + c[6] * (t(q) / 30) ** 2)
            f = [1, code([(q[0], q[1], y(q) * (1 - k(q)) + .2 * k(q)) for q in g.exterior.coords[:-1]])]
            if json.dumps(f) in floors: continue
            plan['floors'].append(f); n += 1; print(d['id'], s, 'm2', round(g.area, 1), 'length', round(far - e, 2), 'from', round(y(at(e, 0)), 2))
slit = box(1099.5, -584.4, 1106, -556)
# across the end of the Marxer Brücke, and of the bridge at the Stubentor side, where the deck meets the street
ends = unary_union([Polygon([(1023.2, -239.35), (1033.0, -258.4), (1036, -258.4), (1026.2, -239.35)]), Polygon([(942.9, -71.8), (944.6, -71.8), (941.6, -65.8), (939.6, -65.8)])])
new = [p for c in cuts for p in (polys(c.difference(slit)) if c.area < 100 else polys(c.difference(ends)) if c.intersection(ends).area > .5 else [c]) if p.area > 3]
if len(new) != len(cuts) or abs(sum(c.area for c in new) - sum(c.area for c in cuts)) > .01:
    n += 1; print('cuts', len(cuts), '->', len(new), 'less', round(sum(c.area for c in cuts) - sum(c.area for c in new), 1), 'm2')
if n:
    (M / 'wienfluss/plan.json').write_text(json.dumps(plan, separators=(',', ':'), ensure_ascii=False))
    rings = [[[round(a, 2), round(b, 2)] for a, b in c.exterior.coords[:-1]] for c in new]
    (M / 'wienfluss.json').write_text(re.sub(r'("cuts": ).*?(\n)', lambda m: m[1] + json.dumps(rings, separators=(',', ':')) + m[2], text, count=1, flags=re.S))
print(n, 'changes')
