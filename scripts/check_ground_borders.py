"""District ground audit. python scripts/check_ground_borders.py [roads-detail.json] [--list report.csv]
Count the two sides of a material/level transition once. Label junctions separately.
Do not count a polygon ending against a building or a seam in the same paving.
"""
import argparse
import csv
import json
from collections import Counter
from math import degrees, dist
from pathlib import Path

from ground_borders import edge, graph, kind, points, turn
from shapely.geometry import Point, Polygon
from shapely.strtree import STRtree
from shapely.ops import unary_union

from outline import polygons

DATA = Path(__file__).resolve().parents[1] / 'public' / 'data'


def audit(rd, write):
    rays, sides, wall = graph(rd)
    counts = Counter()
    lines = {e: kind(l, wall.get(e)) for e, l in sides.items()}
    for e, k in lines.items():
        if not k:
            continue
        a, b = e
        if dist(a, b) > 4:
            counts[k, 'straight'] += 1
            write([k, 'straight', *a, *b, round(dist(a, b), 3)])
    for b, ends in rays.items():
        legs = [(q, lines.get(edge(b, q))) for q in sorted(ends)]
        for i, (a, k) in enumerate(legs):
            if not k:
                continue
            for c, other in legs[:i]:
                if k != other:
                    continue
                angle = degrees(turn(a, b, c))
                if angle <= 50:
                    continue
                name = 'junction' if len(ends) > 2 else 'sharp'
                counts[k, name] += 1
                if abs(angle-90) < 0.1:
                    counts[k, 'square'] += 1
                write([k, name, *b, *a, round(angle, 3)])
    print('class           sharp  junction  square  straight >4m')
    for k in sorted({k for k, _ in counts}):
        print(f'{k:12}', *(f'{counts[k, m]:8}' for m in ('sharp', 'junction', 'square', 'straight')))


def garden_test(city, rd, index):
    """Also audit the two OSM fallback gardens on old files. These borders
    weren't stored in roads-detail at all. Ignore where they meet the street."""
    mask = unary_union([Polygon(p['outer']) for p in city['parks'] if p.get('name') in ('Burggarten', 'Schillerpark')])
    paths = [Polygon(points(r), list(map(points, holes))) for _, m, y, _, r, *holes in rd['surfaces'] if m == 'KS' and y == 0.13]
    if not paths:
        # Reproduce the overshoot that ground.ts used before the survey.
        for road in city['roads']:
            pts = road['pts']
            if road['kind'] not in ('path', 'footway'):
                continue
            x, z = [sum(p[k] for p in pts) / len(pts) for k in (0, 1)]
            if not (-448 < x < -176 and 86 < z < 296 or -400 < x < -260 and 395 < z < 490):
                continue
            if all(dist(p, (-327, 443)) < 38 for p in pts) and any(dist(p, (-327, 443)) < 22 for p in pts):
                continue
            probes = [Point(x + (u-x)*t, z + (v-z)*t) for (x, z), (u, v) in zip(pts, pts[1:] + pts[-1:]) for t in (0, 0.5)]
            if sum(len(index.query(p, predicate='within')) > 0 for p in probes) >= 0.6 * len(probes):
                continue
            for a, b in zip(pts, pts[1:]):
                length = dist(a, b)
                if length < 0.05:
                    continue
                dx, dz = [(b[k]-a[k])/length for k in (0, 1)]
                h = max(2.8, road['width'])/2
                e = min(h*0.45, length*0.25)
                paths.append(Polygon([(a[0]+dx*t-dz*d, a[1]+dz*t+dx*d)
                                      for t, d in [(-e, h), (-e, -h), (length+e, -h), (length+e, h)]]))
    boundary = mask.boundary
    sharp = straight = mozart = 0
    for shape in polygons(unary_union(paths).intersection(mask)):
        for ring in [shape.exterior, *shape.interiors]:
            pts = list(ring.coords)[:-1]
            for i, p in enumerate(pts):
                if boundary.distance(Point(p)) < 0.25:
                    continue
                straight += dist(pts[i-1], p) > 4
                if degrees(turn(pts[i-1], p, pts[(i+1) % len(pts)])) > 50:
                    sharp += 1
                    mozart += dist(p, (-396.74, 224.85)) < 6
    print('Burggarten + Schillerpark interiors:', sharp, 'sharp, of which', mozart, 'at Mozart;', straight, 'straight >4m')


def seats(rd):
    # Same carriageway classes as settle_furniture.py. Print object IDs so a
    # regression can be distinguished from a support already on a traffic island.
    city, street, statues = (json.loads((DATA / f'{n}.json').read_text()) for n in ('innere-stadt', 'streetscape', 'statues'))
    groups = dict(trees=[(p['x'], p['z']) for p in city['trees']], benches=[p[:2] for p in street['benches']],
                  lamps=[p[1:3] for p in street['lamps'] if p[0] not in ('cable', 'span', 'wall')],
                  statues=[(p['x'], p['z']) for p in statues])
    shapes, labels = [], []
    invalid = 0
    for t, m, y, _, outer, *holes in rd['surfaces']:
        g = Polygon(points(outer), [points(r) for r in holes])
        if not g.is_valid:
            invalid += 1
        shapes.append(g)
        labels.append((y, t, m))
    index = STRtree(shapes)
    print('invalid polygons', invalid)
    garden_test(city, rd, index)
    for what, pts in groups.items():
        hits = []
        for i, q in enumerate(pts):
            at = index.query(Point(q), predicate='within')
            if len(at) and max(labels[j] for j in at)[1] in {'FF', 'NN', 'TR', 'TS', 'PA', 'OG', 'RW'}:
                hits.append(i)
        print(what, len(pts), 'on carriageway', len(hits), hits)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('roads', nargs='?', type=Path, default=DATA / 'roads-detail.json')
    parser.add_argument('--list', type=Path)
    args = parser.parse_args()
    rd = json.loads(args.roads.read_text())
    if args.list:
        with args.list.open('w', newline='') as out:
            writer = csv.writer(out)
            writer.writerow(['material', 'type', 'x', 'z', 'other_x', 'other_z', 'degrees_or_metres'])
            audit(rd, writer.writerow)
    else:
        audit(rd, lambda row: None)
    seats(rd)
