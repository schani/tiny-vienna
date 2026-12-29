"""Heights of the two curved stairs above the vault of the Wien: rings.py <checkout>

The laser fell through to the gallery or hit trees there (floors at -7 to -9 m between steps at -1), so the readings are no use one by one.
West: the good ones (-1.6, -2.0, -2.2, -2.8) lie on an even fall of 0.4 m per flight, three risers each. East: the promenade at the foot
is part of the terrain, which falls with the stairs; they keep to its height. Treads and landings end inside the wall over the arch.
A second run changes nothing. Needs shapely.
"""
import json, sys
import re
from pathlib import Path

from shapely.geometry import LineString, Polygon

plan_file = Path(sys.argv[1]) / 'src/geometry/landmarks/wienfluss/plan.json'
plan = json.loads(plan_file.read_text())


def undo(v, k):
    at, out = [0] * k, []
    for i, c in enumerate(v):
        at[i % k] += c
        out.append(at[i % k])
    return [out[i:i + k] for i in range(0, len(out), k)]


def centre(q):
    return sum(a[0] for a in q) / len(q) / 100, sum(a[1] for a in q) / len(q) / 100


def near(things, ring, x, z):
    """index of the piece round a place"""
    def within(q):
        hit = False
        for i in range(len(q)):
            (ax, az), (bx, bz) = q[i - 1][:2], q[i][:2]
            if (az > z * 100) != (bz > z * 100) and x * 100 < (bx - ax) * (z * 100 - az) / (bz - az) + ax: hit = not hit
        return hit
    found = [i for i, t in enumerate(things) if within(ring(t))]
    assert found, (x, z)
    return found[0]


floor = lambda x, z: near(plan['floors'], lambda f: undo(f[1], 3), x, z)
step = lambda x, z: near(plan['steps'], lambda s: undo(s[1:], 2), x, z)


def level(i, y):
    for ring in plan['floors'][i][1:]:
        last = 0
        for k in range(2, len(ring), 3):
            ring[k], last = y - last, y


# from the head of the stairs down: the landing, then the two treads of the flight below it
FALL = 40
west = [((643.7, 383.4), (645.9, 384.3), (645.4, 383.6)), ((643, 378.5), (644, 381), (643.6, 380.1)), ((642, 374.5), (642.7, 377.1), (642.5, 376.2)),
        ((643.7, 370.6), (643.1, 373.8), (643.7, 372.9)), ((646.7, 368.5), (645.3, 370.4), (645.8, 369.7)), ((649, 365), (647.6, 367.1), (648, 366.3)),
        (None, (650.1, 363.9), (650.6, 363.2))]
east = [((656.3, 391.1), (654.5, 390.8)), ((660.2, 391.7), (658.4, 391.6)), ((663.6, 390.7), (662.1, 391.5)), ((666.4, 388.5), (664.9, 390.4), (665.4, 389.7)),
        ((668.9, 385.6), (667.3, 387.4), (667.9, 386.7)), ((671.9, 382.9), (669.8, 384.4), (671, 384)), (None, (672.3, 381.3), (672.9, 380.6))]
top = 0
level(floor(650, 388.6), top)
for n, (landing, *treads) in enumerate(west):
    for k, at in enumerate(treads, 1):
        plan['steps'][step(*at)][0] = round(top - FALL * (n + k / 3))
    if landing: level(floor(*landing), top - FALL * (n + 1))
for n, (landing, *treads) in enumerate(east):
    y = round(20 * (n + 1) / len(east))
    for at in treads: plan['steps'][step(*at)][0] = y
    if landing: level(floor(*landing), y)
# inner edge of the stairs as portal.ts has it; the wall is 0.7 m thick
head = LineString(json.loads(re.search(r'const HEAD: Pt2\[\] = (\[.*\]);', (plan_file.parent / 'portal.ts').read_text())[1])).buffer(.3, cap_style=2)
trimmed = 0
for group, first, k in ((plan['floors'], None, 3), (plan['steps'], 1, 2)):
    for t in group:
        ring = undo(t[1] if first is None else t[1:], k)
        g = Polygon([[c / 100 for c in q[:2]] for q in ring]).buffer(0)
        if g.area > 100 or g.intersection(head).area < .03: continue
        rest = max(getattr(g.difference(head), 'geoms', [g.difference(head)]), key=lambda p: p.area).simplify(.01)
        if rest.area < .3 * g.area: continue
        rows, at, out = [[round(x * 100), round(z * 100), *ring[0][2:]] for x, z in rest.exterior.coords[:-1]], [0] * k, []
        for r in rows:
            out += [c - a for c, a in zip(r, at)]
            at = r
        if first is None: t[1] = out
        else: t[1:] = out
        trimmed += 1
print(trimmed, 'pieces end inside the wall')
plan_file.write_text(json.dumps(plan, separators=(',', ':')))
print('two curved stairs', west and FALL * len(west), 'cm down')
