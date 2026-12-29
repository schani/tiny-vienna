"""Heads of the stairs level with the street: flights.py <checkout>, after landings.py, climbs.py, heads.py and rings.py

At the top of nine flights the laser met railings or lamps, so that they climbed up to 0.8 m above the street. Such a flight keeps its foot
and is made less steep. One that stops 0.8 m below it is made steeper. A single tread that high lies on the quay (kerb below a tree).
Single treads that took the height of a wall go on from their neighbours. Parapets along the stairs that the survey has in one piece per tread: their tops follow a line instead of the scatter of the laser.
A second run changes nothing.
"""
import json, math, statistics, sys
from pathlib import Path

from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

STREET = 20
# flights whose last riser would be 0.8 m
SHORT = [(6, -1356)]


def undo(v, k):
    at, out = [0] * k, []
    for i, c in enumerate(v):
        at[i % k] += c
        out.append(at[i % k] / 100)
    return [tuple(out[i:i + k]) for i in range(0, len(out), k)]


for name in ('donaukanal', 'wienfluss'):
    file = Path(sys.argv[1]) / f'src/geometry/landmarks/{name}/plan.json'
    plan = json.loads(file.read_text())
    treads = [(s, Polygon(undo(s[1:], 2)).buffer(0)) for s in plan['steps']]
    flights = unary_union([g.buffer(.06) for _, g in treads])
    for whole in getattr(flights, 'geoms', [flights]):
        own = [s for s, g in treads if whole.intersects(g)]
        foot, top = min(s[0] for s in own), max(s[0] for s in own)
        short = top < STREET - 20 and any(whole.distance(Point(p)) < .5 for p in SHORT)
        if top <= STREET + 5 and not short: continue
        head = STREET - 15 if short else STREET
        if len(own) == 1:
            ground = [min(undo(f[1], 3), key=lambda q: whole.centroid.distance(Point(q[:2])))[2] for f in plan['floors'] if Polygon([q[:2] for q in undo(f[1], 3)]).buffer(0).distance(whole) < .3]
            own[0][0] = round(min(ground) * 100) + 15
        else:
            for s in own: s[0] = round(foot + (s[0] - foot) * (head - foot) / (top - foot))
        print(name, [round(v) for v in whole.centroid.coords[0]], 'treads', len(own), 'top', top / 100, 'now', max(s[0] for s in own) / 100)
    # a tread that took the height of the wall beside it: next to neighbours that agree with one another
    spot = [(s, g, g.centroid) for s, g in treads]
    for s, g, c in spot:
        beside = [(t, h, e) for t, h, e in spot if t is not s and g.distance(h) < .05 and g.buffer(.05).intersection(h).area > .02]
        if not beside or len(beside) > 2 or min(abs(t[0] - s[0]) for t, _, _ in beside) < 45: continue
        t, h, e = max(beside, key=lambda b: g.buffer(.05).intersection(b[1]).area)
        on = [u for u, k, _ in spot if u is not s and u is not t and h.buffer(.05).intersection(k).area > .02]
        if not on or abs(t[0] - on[0][0]) > 25: continue
        rise = max(-20, min(20, t[0] - on[0][0]))
        print(name, [round(v, 1) for v in c.coords[0]], 'tread', s[0] / 100, 'now', (t[0] + rise) / 100)
        s[0] = t[0] + rise
    small = [(w, Polygon([q[:2] for q in undo(w[2], 3)]).buffer(0)) for w in plan['walls'] if len(w[2]) <= 18]
    small = [(w, g) for w, g in small if g.area < .16]
    rows = unary_union([g.buffer(.02, join_style=2) for _, g in small])
    for row in getattr(rows, 'geoms', [rows]):
        own = [(w, g.centroid) for w, g in small if row.intersects(g)]
        if len(own) < 5: continue
        (x0, z0), (x1, z1) = max(((a, b) for _, p in own for _, q in own for a, b in [((p.x, p.y), (q.x, q.y))]), key=lambda e: math.dist(*e))
        n = math.dist((x0, z0), (x1, z1))
        s = [((c.x - x0) * (x1 - x0) + (c.y - z0) * (z1 - z0)) / n for _, c in own]
        y = [undo(w[2], 3)[0][2] for w, _ in own]
        # line through the medians of all pairs
        slope = statistics.median((y[j] - y[i]) / (s[j] - s[i]) for i in range(len(s)) for j in range(i) if abs(s[j] - s[i]) > .2 * n)
        base = statistics.median(b - slope * a for a, b in zip(s, y))
        off = max(abs(b - base - slope * a) for a, b in zip(s, y))
        if off < .03: continue
        for (w, _), a in zip(own, s):
            ring, last = w[2], 0
            for k in range(2, len(ring), 3): ring[k], last = round((base + slope * a) * 100) - last, round((base + slope * a) * 100)
        print(name, [round(c) for c in row.centroid.coords[0]], 'parapet of', len(own), 'pieces, off by up to', round(off, 2))
    file.write_text(json.dumps(plan, separators=(',', ':'), ensure_ascii=False))
