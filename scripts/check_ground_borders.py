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
