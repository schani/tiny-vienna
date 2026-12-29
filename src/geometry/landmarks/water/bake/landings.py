"""Landing stages at the foot of the boat stairs of the Donaukanal, which the survey has in one piece with the pontoon that ships.ts draws, and landings halfway down the stairs to the Donaukanal: the ground model has them at street level, so b4.py leaves them out of the cut.
Usage: landings.py <checkout>, after b4.py. Adds floors, cut and the wall to the street to donaukanal/plan.json and donaukanal.json; a second run changes nothing."""
import json, re, sys
from pathlib import Path
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, unary_union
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
poly = lambda rings: Polygon([q[:2] for q in rings[0]], [[q[:2] for q in h] for h in rings[1:]]).buffer(0)
polys = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']
plan = json.loads((M / 'donaukanal/plan.json').read_text())
text = (M / 'donaukanal.json').read_text(); cuts = [Polygon(r).buffer(0) for r in json.loads(text)['cuts']]
steps = [(poly([undo(s[1:], 2)]), s[0] / 100) for s in plan['steps']]
solid = [g for g, _ in steps] + [poly([undo(w[2], 3)]) for w in plan['walls']]
have = unary_union(cuts + [g for g, _ in steps] + [poly([undo(w[2], 3)]) for w in plan['walls']] + [poly([undo(r, 3) for r in f[1:]]) for f in plan['floors']])
old, n = unary_union(cuts), 0
# place of the stage, its gangway
for at, gang in (((704, -634.2, 718.5, -629.8), (708.6, -638, 711.4, -633.3)), ((843.7, -620, 863.6, -616.6), (858.9, -629, 861.2, -619.9)), ((927.9, -623.4, 931.2, -620.6), (928.9, -627, 929.8, -623.3))):
    whole = [poly([undo(r, 3) for r in f[1:]]) for f in plan['floors']]
    # the stages themselves are level
    big = [q for q, f in zip(whole, plan['floors']) if len({y for *_, y in undo(f[1], 3)}) > 1 and q.intersects(box(*at)) and q.intersects(box(*gang))]
    others = unary_union([q for q in whole if not any(q is b for b in big)] + [g for g, _ in steps] + [poly([undo(w[2], 3)]) for w in plan['walls']])
    for g in polys(unary_union(big).intersection(box(*at)).difference(box(*gang)).difference(others.buffer(.01))):
        y = [h for p, h in steps if p.distance(g) < .15]
        if g.area < 1.5 or not y: continue
        plan['floors'].append([1, code([(x, z, min(y) - .14) for x, z in g.buffer(.04, join_style=2).simplify(.02).exterior.coords[:-1]])]); n += 1
        print('stage', round(g.centroid.x, 1), round(g.centroid.y, 1), 'height', round(min(y) - .14, 2), 'm2', round(g.area, 1))
# what floats, and a hole of the survey beside the boats, is water below
afloat = [Polygon(r) for r in json.loads(re.search(r'AFLOAT[^=]*= (\[.*?\n\]);', (M / 'donaukanal/afloat.ts').read_text(), re.S)[1].replace(',\n]', '\n]'))]
def floats(f):
    c = poly([undo(f[1], 3)]).centroid; return any(a.contains(c) for a in afloat)
boats = [f for f in plan['floors'] if floats(f)]
for f in boats:
    # one of them reaches in between the boat stairs: the landing there stays
    g = poly([undo(r, 3) for r in f[1:]]); near = [(p, h) for p, h in steps if p.distance(g) < .3]
    if not near: continue
    for q in polys(g.intersection(unary_union([p for p, _ in near]).convex_hull).difference(unary_union(solid).buffer(.01))):
        if q.area < 1.5: continue
        y = min(h for _, h in near) - .14; n += 1
        plan['floors'].append([1, code([(x, z, y) for x, z in q.buffer(.04, join_style=2).simplify(.02).exterior.coords[:-1]])])
        print('landing of a float', round(q.centroid.x, 1), round(q.centroid.y, 1), 'height', round(y, 2), 'm2', round(q.area, 1))
stages = unary_union([poly([undo(r, 3) for r in f[1:]]) for f in plan['floors'] if len({y for *_, y in undo(f[1], 3)}) == 1 and f not in boats])
there = unary_union(solid + [poly([undo(r, 3) for r in f[1:]]) for f in plan['floors']] + [poly([undo(r, 2) for r in w]) for w in plan['water']])
under = [poly([undo(r, 3) for r in f[1:]]).difference(stages) for f in boats] + [g for g in polys(old.difference(there.buffer(.03))) if g.area > 30]
if under:
    plan['floors'] = [f for f in plan['floors'] if not any(f is b for b in boats)]; n += 1
    water = polys(unary_union([poly([undo(r, 2) for r in w]) for w in plan['water']] + under).buffer(.04, join_style=2).buffer(-.04, join_style=2))
    plan['water'] = [[code(list(r.coords)[:-1]) for r in [g.exterior, *[i for i in g.interiors if Polygon(i).area > .3]]] for g in water]
    print('water below', len(boats), 'floating floors, m2', round(sum(g.area for g in under)))
for g in polys(have.buffer(1.6, join_style=2).buffer(-1.6, join_style=2).difference(have).buffer(-.05).buffer(.05)):
    y = [h for p, h in steps if p.distance(g) < .1 and g.boundary.intersection(p.buffer(.12)).length > .8]
    # at the head of the stairs it is the street
    if not 1.5 < g.area < 8 or not y or max(y) > -1: continue
    y, g = sum(y) / len(y), g.buffer(.07, join_style=2).simplify(.04)
    # strips of it that the survey does have hang between its height and the quay's
    for f in plan['floors']:
        p = poly([undo(r, 3) for r in f[1:]])
        if p.area < 4 and p.distance(g) < .1 and len(f) == 2:
            # a little into the stairs and walls at its ends
            ends = [w for w in solid if w.distance(p) < .1 and p.boundary.intersection(w.buffer(.06)).length < .9]
            p = max(polys(unary_union([p, p.buffer(.1, join_style=2).intersection(unary_union(ends))]).buffer(.01).buffer(-.01)), key=lambda q: q.area); f[1] = code([(x, z, y) for x, z in p.exterior.coords[:-1]])
    plan['floors'].append([1, code([(x, z, y) for x, z in g.exterior.coords[:-1]])])
    n += 1
    print('landing', round(g.centroid.x, 1), round(g.centroid.y, 1), 'height', round(y, 2), 'm2', round(g.area, 1))
    # and the railing round what was taken for street
    zone = g.buffer(.7, join_style=2); rails = []
    for r in plan['rails']:
        l = LineString([q[:2] for q in undo(r[2], 3)])
        if l.intersection(zone).length > .6 * l.length: print('  railing', round(l.length, 1)); continue
        rails.append(r)
    plan['rails'] = rails
    # beyond the map nothing is cut
    if old.distance(g) > .2: continue
    # the earth held round the gap goes, but for the side to the street
    faces = []
    for f in plan['face']:
        l = LineString(undo(f, 3))
        if l.distance(g) > .15: faces.append(f); continue
        for s in getattr(l.difference(g.buffer(.15)), 'geoms', [l.difference(g.buffer(.15))]):
            if s.length > .1: faces.append(code(list(s.coords)))
    l = g.buffer(.02, join_style=2).exterior.difference(old.buffer(.12))
    for s in getattr(linemerge(l) if l.geom_type != 'LineString' else l, 'geoms', [l]):
        if s.length < .15: continue
        # on past both ends, so that no light comes through
        q = list(s.coords); far = lambda a, b: tuple(a[k] + (a[k] - b[k]) * .45 / max(.01, LineString([a, b]).length) for k in (0, 1))
        faces.append(code([(x, z, .2) for x, z in [far(q[0], q[1]), *q, far(q[-1], q[-2])]]))
    plan['face'] = faces
    i = min(range(len(cuts)), key=lambda i: cuts[i].distance(g))
    cuts[i] = max(polys(unary_union([cuts[i], g.buffer(.02)])), key=lambda p: p.area)
if n:
    (M / 'donaukanal/plan.json').write_text(json.dumps(plan, separators=(',', ':'), ensure_ascii=False))
    rings = [[[round(a, 2), round(b, 2)] for a, b in c.exterior.coords[:-1]] for c in cuts]
    (M / 'donaukanal.json').write_text(re.sub(r'("cuts": ).*?(\n)', lambda m: m[1] + json.dumps(rings, separators=(',', ':')) + m[2], text, count=1, flags=re.S))
print(n, 'landings and stages added')
