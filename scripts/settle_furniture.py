"""Moves street furniture and café gardens that stand on the carriageway to the nearest pavement and drops doubled lamps, in <checkout>/public/data/streetscape.json;
moves trees out of carriageways and houses, in <checkout>/public/data/innere-stadt.json.

Usage: settle_furniture.py <checkout>
Points of the sources lie on the middle line of the road or beside a kerb that was moved since; what finds no pavement within
REACH stays. Cycle tracks count as carriageway. Run after build_streetscape.py, build_trees.py and add_tree_species.py.
"""
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path

from outline import context_houses

data = Path(sys.argv[1]) / 'public/data'
detail = json.loads((data / 'roads-detail.json').read_text())
surfaces = detail['surfaces']
path = data / 'streetscape.json'
street = json.loads(path.read_text())
ROAD = {'FF', 'NN', 'TR', 'TS', 'PA', 'OG', 'RW'}
CELL = 8
REACH = 14
# kind: metres from the kerb, radius
MOVES = {'signals': (0.4, 0.2), 'bins': (0.45, 0.25), 'info': (0.6, 0.35), 'benches': (1.0, 0.8), 'taxi': (0.4, 0.15), 'phones': (1.0, 0.5),
         'vending': (0.6, 0.35), 'fountains': (0.8, 0.35), 'cityLights': (0.9, 0.5), 'columns': (1.2, 0.7), 'lamps': (0.6, 0.2)}
# trees of the register without a crown in the orthophoto of 2023
CROWNLESS = [(-638.13, -469.43), (-917.87, -30.59), (-215.96, 521.34), (-274.09, 501.53)]
HUNG = {'cable', 'wall', 'span'}
# lanterns and vault lights of the Hohe Brücke, which its model has itself: middle, direction, half length and half width of the deck
BRIDGE = (-104, -739, 0.8196, 0.5729, 8.4, 9)
APART = {'cable': 5, 'wall': 3.5}

shapes = []
grid = defaultdict(list)
for s in surfaces:
    rings = [[(f[i], f[i + 1]) for i in range(0, len(f), 2)] for f in s[4:]]
    xs, zs = [p[0] for p in rings[0]], [p[1] for p in rings[0]]
    box = min(xs), min(zs), max(xs), max(zs)
    for gx in range(int(box[0] // CELL), int(box[2] // CELL) + 1):
        for gz in range(int(box[1] // CELL), int(box[3] // CELL) + 1):
            grid[gx, gz].append(len(shapes))
    shapes.append((s[0], s[2], rings, box))
houses = defaultdict(list)
city = json.loads((data / 'innere-stadt.json').read_text())
blocks = city['buildings'] + context_houses(detail)
for b in blocks:
    ring = b['outer']
    for gx in range(int(min(p[0] for p in ring) // CELL), int(max(p[0] for p in ring) // CELL) + 1):
        for gz in range(int(min(p[1] for p in ring) // CELL), int(max(p[1] for p in ring) // CELL) + 1):
            houses[gx, gz].append(ring)


def inside(x, z, ring):
    c = False
    for (ax, az), (bx, bz) in zip(ring, ring[-1:] + ring[:-1]):
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax:
            c = not c
    return c


def ground(x, z):
    """Kind of the uppermost surface."""
    best = None
    for i in grid.get((int(x // CELL), int(z // CELL)), ()):
        kind, y, rings, box = shapes[i]
        if box[0] <= x <= box[2] and box[1] <= z <= box[3] and (best is None or y > best[1]) and inside(x, z, rings[0]) and not any(inside(x, z, h) for h in rings[1:]):
            best = kind, y
    return best and best[0]


def free(x, z, r):
    if ground(x, z) in ROAD | {None} or any(inside(x, z, h) for h in houses.get((int(x // CELL), int(z // CELL)), ())):
        return False
    return all(math.hypot(x - a, z - b) > r + q for a, b, q in standing)


def place(x, z, off, r):
    near = {i for gx in (-1, 0, 1) for gz in (-1, 0, 1) for i in grid.get((int(x // CELL) + gx, int(z // CELL) + gz), ())}
    spots = []
    for i in near:
        if shapes[i][0] in ROAD:
            continue
        for ring in shapes[i][2]:
            for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
                dx, dz = bx - ax, bz - az
                l = math.hypot(dx, dz)
                if l < 0.3:
                    continue
                t = min(1, max(0, ((x - ax) * dx + (z - az) * dz) / l / l))
                px, pz = ax + dx * t, az + dz * t
                d = math.hypot(px - x, pz - z)
                if d < REACH:
                    for s in (1, -1):
                        for along in (0, 0.7, -0.7):
                            spots.append((d + abs(along), px - dz / l * off * s + dx / l * along, pz + dx / l * off * s + dz / l * along))
    for _, px, pz in sorted(spots):
        if free(px, pz, r):
            return round(px, 2), round(pz, 2)
    return None


def housed(x, z):
    """In a house, courtyards left out."""
    return any(inside(x, z, h) for h in houses.get((int(x // CELL), int(z // CELL)), ())) and any(b.get('minH', 0) < 2.5 and inside(x, z, b['outer']) and not any(inside(x, z, h) for h in b.get('holes') or []) for b in blocks)


def nearest(x, z, r, edge):
    """Nearest free spot at least `edge` from kerbs and walls."""
    for k in range(1, 81):
        for a in range(0, 360, 10):
            px, pz = x + k / 10 * math.cos(math.radians(a)), z + k / 10 * math.sin(math.radians(a))
            if free(px, pz, r) and all(
                    ground(qx, qz) not in ROAD | {None} and not any(inside(qx, qz, h) for h in houses.get((int(qx // CELL), int(qz // CELL)), ()))
                    for qx, qz in ((px + edge * math.cos(math.radians(b)), pz + edge * math.sin(math.radians(b))) for b in range(0, 360, 30))):
                return round(px, 2), round(pz, 2)
    return None


def on_bridge(x, z):
    ox, oz, c, s, length, width = BRIDGE
    return abs((x - ox) * c + (z - oz) * s) < length and abs((z - oz) * c - (x - ox) * s) < width


def at(kind, e):
    return (1, 2) if kind == 'lamps' else (0, 1)


street['lamps'] = [l for l in street['lamps'] if l[0] in HUNG or not on_bridge(l[1], l[2])]
# the same lamp entered twice
kept = []
bins = {(b[0], b[1]) for b in street['bins']}
for l in sorted(street['lamps'], key=lambda l: (l[1], l[2]) not in bins):
    gap = APART.get(l[0], 2.6)
    if l[0] == 'span' or not any(
            k[0] == l[0] and math.hypot(k[1] - l[1], k[2] - l[2]) < gap and (l[0] in HUNG or abs(math.sin((k[3] - l[3]) / 2)) < 0.35) for k in kept):
        kept.append(l)
doubled = len(street['lamps']) - len(kept)
street['lamps'] = [l for l in street['lamps'] if l in kept]

count = Counter({'lamps doubled': doubled})
city['trees'] = [t for t in city['trees'] if all(math.hypot(t['x'] - x, t['z'] - z) > 0.1 for x, z in CROWNLESS)]
# the arcaded court of the university lies a storey above the street
for t in city['trees']:
    if -774 < t['x'] < -697 and -810 < t['z'] < -752:
        t['y'], t['s'] = 4.8, t.get('s', 'acer')
standing = [(t['x'], t['z'], 0.35) for t in city['trees']]
for t in city['trees']:
    # those with a height stand on a terrace
    if 'y' in t or not (ground(t['x'], t['z']) in ROAD - {'PA', 'OG', 'RW'} or housed(t['x'], t['z'])):
        continue
    spot = nearest(t['x'], t['z'], 0.35, 0.3)
    print('tree', t['x'], t['z'], '->', spot)
    if spot:
        t['x'], t['z'] = spot
        count['trees moved'] += 1
standing = [(t['x'], t['z'], 0.35) for t in city['trees']]
for e in street['columns']:
    if any(math.hypot(e[0] - x, e[1] - z) < 1 for x, z, _ in standing):
        spot = nearest(e[0], e[1], 1, 0.8)
        print('column', e, '->', spot)
        if spot:
            e[0], e[1] = spot
            count['columns off trees'] += 1
for kind, (_, r) in MOVES.items():
    for e in street[kind]:
        if kind == 'lamps' and e[0] in HUNG or kind == 'bins' and e[3] == 'lamp':
            continue
        i, j = at(kind, e)
        if ground(e[i], e[j]) not in ROAD:
            standing.append((e[i], e[j], r))
for e in street['bikeRacks']:
    if ground(e[0], e[1]) == 'RW' and (spot := place(e[0], e[1], 1.1, 0.6)):
        e[0], e[1] = spot
        standing.append((*spot, 0.6))
        count['bikeRacks moved'] += 1
poles = {}
for kind in ['lamps'] + [k for k in MOVES if k != 'lamps']:
    off, r = MOVES[kind]
    for e in street[kind]:
        if kind == 'lamps' and e[0] in HUNG:
            continue
        i, j = at(kind, e)
        x, z = e[i], e[j]
        if (x, z) in poles:
            e[i], e[j] = poles[x, z]
            continue
        if ground(x, z) not in ROAD:
            continue
        spot = place(x, z, off, r)
        if spot is None:
            count[kind + ' left'] += 1
            continue
        if kind == 'lamps':
            poles[x, z] = spot
        e[i], e[j] = spot
        standing.append((*spot, r))
        count[kind + ' moved'] += 1


def spread(g, x, z, d):
    """Shares of a café garden on the carriageway and in houses."""
    c, n = math.cos(g['r']), math.sin(g['r'])
    road = house = 0
    for i in range(7):
        for j in range(5):
            u, v = (i / 6 - 0.5) * (g['w'] - 0.2), (j / 4 - 0.5) * (d - 0.1)
            px, pz = x + u * c + v * n, z - u * n + v * c
            road += ground(px, pz) in ROAD
            house += any(inside(px, pz, h) for h in houses.get((int(px // CELL), int(pz // CELL)), ()))
    return road / 35, house / 35


# the same garden entered twice: the wider stays
gardens = []
for g in sorted(street['schanigarten'], key=lambda g: -g['w'] * g['d']):
    if any(k['n'] == g['n'] and abs(math.sin(k['r'] - g['r'])) < 0.1 and math.hypot(k['x'] - g['x'], k['z'] - g['z']) < 5 for k in gardens):
        count['cafés doubled'] += 1
    else:
        gardens.append(g)
street['schanigarten'] = [g for g in street['schanigarten'] if g in gardens]

# gardens over the kerb go to the house or get narrower; those in a parking lane belong there
for g in street['schanigarten']:
    if g['k'] == 'park':
        continue
    road, house = spread(g, g['x'], g['z'], g['d'])
    track = ground(g['x'], g['z']) == 'RW'
    if road <= 0.1 or road > 0.9 and not track:
        continue
    best = None
    for d in (g['d'], g['d'] * 0.85, g['d'] * 0.7, g['d'] * 0.55):
        if d < 1.1:
            continue
        for t in (0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.6, -1.6) + (2, -2, 2.5, -2.5, 3, -3, 4, -4) * track:
            x, z = g['x'] + math.sin(g['r']) * t, g['z'] + math.cos(g['r']) * t
            a, b = spread(g, x, z, d)
            cost = 3 * a + 3 * max(0, b - house) + abs(t) * 0.1 + (1 - d / g['d'])
            if best is None or cost < best[0]:
                best = cost, round(x, 2), round(z, 2), round(d, 2)
    if best and best[1:] != (g['x'], g['z'], g['d']):
        g['x'], g['z'], g['d'] = best[1:]
        count['cafés moved'] += 1
(data / 'innere-stadt.json').write_text(json.dumps(city, ensure_ascii=False, separators=(',', ':')))
path.write_text(json.dumps(street, ensure_ascii=False, separators=(',', ':')))
print(dict(count))
