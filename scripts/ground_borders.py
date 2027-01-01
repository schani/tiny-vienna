"""Finish the ground plan at centimetre resolution, before packing it for the workers."""
from collections import defaultdict
from math import acos, ceil, cos, dist, sin, tan
import re

from shapely.validation import explain_validity

from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree
from shapely.ops import unary_union

from outline import polygons

GREEN = {'WI', 'ST', 'KB', 'BL'}


def points(r):
    return list(zip(r[::2], r[1::2]))


def flat(r):
    return [v for p in r for v in p]


def cm(x, z):
    return round(x, 2), round(z, 2)


def parks(city, features, project):
    """The two parks deliberately left out of build_ground_fill. Join the surveyed ways
    *before* rounding. Their edges, not buffers around OSM centre lines, include the
    apron at Mozart and the splays at path mouths (district-z19.jpg, 2025).
    """
    mask = unary_union([Polygon(p['outer']) for p in city['parks'] if p.get('name') in ('Burggarten', 'Schillerpark')])
    paths = []
    for f in features:
        if f['properties']['LAYER'] != 'Gehweg, Radweg':
            continue
        g = f['geometry']
        for rings in [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']:
            outer, *holes = [[project(c) for c in r] for r in rings]
            p = Polygon(outer, holes)
            if p.intersects(mask):
                paths.append(p.buffer(0))
    # Close hairlines between survey sheets and take the bite out of inside bends.
    area = unary_union(paths).intersection(mask).buffer(0.78).buffer(-0.78).buffer(-0.38).buffer(0.38)
    for p in polygons(area.simplify(0.045)):
        if p.area > 2:
            yield ['FZ', 'KS', 0.13, 0, *[flat([cm(*q) for q in list(r.coords)[:-1]]) for r in [p.exterior, *p.interiors]]]


def turn(a, b, c):
    u, v = dist(a, b), dist(b, c)
    if not u or not v:
        return 0
    return acos(max(-1, min(1, ((b[0]-a[0])*(c[0]-b[0]) + (b[1]-a[1])*(c[1]-b[1])) / (u*v))))


def edge(a, b):
    return (a, b) if a < b else (b, a)


def graph(detail):
    """Neighbourhood of each survey peg. More than two rays means a junction:
    moving it for one kerb would open a crack in another."""
    around = defaultdict(set)
    sides = defaultdict(list)
    for t, m, y, _, *rings in detail['surfaces']:
        for r in rings:
            pts = points(r)
            for i, b in enumerate(pts):
                a = pts[i-1]
                around[a].add(b)
                around[b].add(a)
                sides[edge(a, b)].append((m, y, t))
    walls = detail['walls']
    wall = {}
    for i in range(0, len(walls), 7):
        x, z, u, v, _, _, k = walls[i:i+7]
        a, b = (x, z), (u, v)
        around[a].add(b)
        around[b].add(a)
        wall[edge(a, b)] = k
    return around, sides, wall


def kind(labels, wall):
    mats = {m for m, _, _ in labels}
    if 'KS' in mats:
        return 'gravel'
    if wall == 0:
        return 'kerb'
    if mats & GREEN:
        return 'lawn' if 'WI' in mats else 'bed/pit'
    if len(set(labels)) > 1 or wall == 2:
        return 'paving'
    return None


def borders(detail):
    around, sides, wall = graph(detail)
    classes = {e: kind(l, wall.get(e)) for e, l in sides.items()}
    curves, bends = {}, {}
    for b, rays in around.items():
        if len(rays) != 2:
            continue
        a, c = sorted(rays)
        left, right = edge(a, b), edge(b, c)
        k = classes.get(left)
        if not k or k != classes.get(right):
            continue
        angle = turn(a, b, c)
        if not 0.55 < angle < 2.75:
            continue
        # Tangent circular fillet limited to 42% of either leg, so neighbours never cross.
        radius = {'gravel': 1.35, 'lawn': 0.65, 'bed/pit': 0.22, 'kerb': 0.28, 'paving': 0.12}[k]
        half = angle / 2
        d = min(radius * tan(half), 0.42 * min(dist(a, b), dist(b, c)))
        r = d / tan(half)
        if r < 0.025:
            continue
        ux, uz = ((a[j]-b[j])/dist(a, b) for j in (0, 1))
        vx, vz = ((c[j]-b[j])/dist(c, b) for j in (0, 1))
        nx, nz = (ux+vx)/(2*sin(half)), (uz+vz)/(2*sin(half))
        n = max(2, ceil(angle / (0.64 if r > 0.3 else 0.84)))
        arc = []
        for i in range(-n, n+1):
            t = i * half / n
            h, w = r * (1 / cos(half) - cos(t)), r * sin(t) / (2*cos(half))
            q = cm(b[0]+nx*h+(vx-ux)*w, b[1]+nz*h+(vz-uz)*w)
            if not arc or q != arc[-1]:
                arc.append(q)
        if len(arc) == n*2+1 and all(turn(p, q, last) < 0.87 for p, q, last in zip([a, *arc], arc, [*arc[1:], c])):
            curves[b] = {a: arc[n::-1], c: arc[n:]}

    for (a, b), k in classes.items():
        if not k:
            continue
        p, q = curves.get(a, {}).get(b, [a])[-1], curves.get(b, {}).get(a, [b])[-1]
        length = dist(p, q)
        soft = k in ('gravel', 'lawn', 'bed/pit')
        count = ceil(length / (0.64 if k == 'gravel' else 1.55 if soft else 3.85))
        if count < 2:
            continue
        dx, dz = q[0]-p[0], q[1]-p[1]
        line = []
        for j in range(1, count):
            x, z = p[0]+dx*j/count, p[1]+dz*j/count
            # Slow creep of the verge and smaller scuffs, or centimetre setting errors.
            off = sin(x*34.7+z*91.2)
            drift = 0.024*sin(x*0.87+z*0.63) + 0.017*sin(z*2.23-x*1.48) + 0.016*off if soft else 0.012*off
            line.append(cm(x-dz*drift/length, z+dx*drift/length))
        bends[a, b] = line

    def run(a, b):
        mid = bends.get((a, b), ()) if a < b else reversed(bends.get((b, a), ()))
        return [*curves.get(a, {}).get(b, [a]), *mid, *reversed(curves.get(b, {}).get(a, [b]))]

    def ring(r):
        pts = points(r)
        return [q for i, a in enumerate(pts) for q in run(a, pts[(i+1) % len(pts)])[:-1]]

    # Preserve narrow slivers and holes. A rejected edit comes out on *both* sides.
    while True:
        old = len(curves) + len(bends)
        for rec in detail['surfaces']:
            rings = rec[4:]
            outer, *holes = map(ring, rings)
            poly = Polygon(outer, holes)
            if poly.is_valid:
                continue
            # Local repair: after cm rounding some original islands touch
            # their surroundings. A single such contact must not freeze an
            # entire park or the whole perimeter of a square.
            failed = re.search(r'\[([^ ]+) ([^\]]+)\]', explain_validity(poly))
            hit = Point(*map(float, failed.groups())) if failed else None
            spans = []
            lines = []
            for r in rings:
                pts = points(r)
                for i, b in enumerate(pts):
                    a = pts[i-1]
                    spans.append((a, b))
                    lines.append(LineString(run(a, b)))
            tree = STRtree(lines)
            before = len(curves) + len(bends)
            for i, (a, b) in enumerate(spans):
                if not (a in curves or b in curves or edge(a, b) in bends):
                    continue
                if (hit is not None and lines[i].distance(hit) < 0.2) or any(
                    a not in spans[j] and b not in spans[j] for j in tree.query(lines[i], predicate='intersects')
                ):
                    curves.pop(a, None)
                    curves.pop(b, None)
                    bends.pop(edge(a, b), None)
            if before == len(curves) + len(bends):
                orig, *inside = map(points, rings)
                if Polygon(orig, inside).is_valid:
                    for a, b in spans:
                        curves.pop(a, None)
                        bends.pop(edge(a, b), None)
        if len(curves) + len(bends) == old:
            break
    print('fillets', len(curves), 'broken lines', len(bends))
    for rec in detail['surfaces']:
        rec[4:] = [flat(ring(r)) for r in rec[4:]]
    walls = detail['walls']
    out = []
    for i in range(0, len(walls), 7):
        x, z, u, v, *rest = walls[i:i+7]
        line = run((x, z), (u, v))
        for a, b in zip(line, line[1:]):
            out.extend((*a, *b, *rest))
    detail['walls'] = out
