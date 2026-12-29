"""Earth held up to the street all along the cuts: rim.py <checkout>, last of all

The upper edge of `face` comes from the laser. Where the street of the app lies outside, 0.2 m high throughout, a dip in it lets the sky through.
Beyond the map's edge and under bridges it stays as measured. A second run changes nothing.
"""
import json, sys
from pathlib import Path

from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

root = Path(sys.argv[1])
marks = root / 'src/geometry/landmarks'
town = Polygon(json.loads((root / 'src/outline.json').read_text()))
for name in ('donaukanal', 'wienfluss'):
    file = marks / name / 'plan.json'
    plan = json.loads(file.read_text())
    cut = unary_union([Polygon(r).buffer(0) for r in json.loads((marks / f'{name}.json').read_text())['cuts']])
    street, n = town.difference(cut), 0
    for k, line in enumerate(plan['face']):
        at, rows = [0] * 3, []
        for i, c in enumerate(line):
            at[i % 3] += c
            if i % 3 == 2: rows.append(list(at))
        for r in rows:
            if -300 < r[2] < 20 and street.distance(Point(r[0] / 100, r[1] / 100)) < .3:
                r[2], n = 20, n + 1
        last, out = [0] * 3, []
        for r in rows:
            out += [c - a for c, a in zip(r, last)]
            last = r
        plan['face'][k] = out
    file.write_text(json.dumps(plan, separators=(',', ':'), ensure_ascii=False))
    print(name, 'corners raised to the street', n)
