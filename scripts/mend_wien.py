"""After the water bake, repair pavement sampled through Wien parapets.

water/bake/b3.py samples the interior of each connected terrace. A strip
narrower than a laser cell can take the level of the bed across the wall.
Use the existing surveyed street polygons touching its landward edge.
Run after ramps.py. This changes the floor itself, shared by banks and
walkers, without touching the bed, the cuts or the water.
"""
import json
from pathlib import Path
import numpy as np
import shapely as sh

root = Path(__file__).resolve().parents[1]
marks = root / 'src/geometry/landmarks'
file = marks / 'wienfluss/plan.json'
plan = json.loads(file.read_text())
cuts = sh.union_all([sh.Polygon(r).buffer(0) for r in json.loads((marks / 'wienfluss.json').read_text())['cuts']])
roads = json.loads((root / 'public/data/roads-detail.json').read_text())['surfaces']
streets = [f for f in roads if max(f[4][::2]) >= cuts.bounds[0] and min(f[4][1::2]) <= cuts.bounds[3]]
polys = [sh.Polygon(np.reshape(f[4], (-1, 2)), [np.reshape(h, (-1, 2)) for h in f[5:]]).buffer(0) for f in streets]
index = sh.STRtree(polys)


def decode(r, n):
    return np.array(r).reshape(-1, n).cumsum(axis=0) / 100


def pack(rows):
    cm = np.rint(rows * 100).astype(int)
    return np.vstack([cm[:1], np.diff(cm, axis=0)]).ravel().tolist()


wet = sh.union_all([sh.Polygon(decode(r[0], 2)).buffer(0) for r in plan['water']])
walls = sh.union_all([sh.Polygon(decode(q, 3)[:, :2]).buffer(0) for _, _, q, _ in plan['walls']
                      if decode(q, 3)[:, 2].max() >= .15])
edge = cuts.boundary
rim = edge.buffer(.08)
back = walls.buffer(.08)
count = 0
for i, (kind, raw, *holes) in enumerate(plan['floors']):
    rows = decode(raw, 3)
    shape = sh.Polygon(rows[:, :2]).buffer(0)
    # North of Stadtpark. The landscaped lower terraces and their lawns
    # intentionally descend from street height. Exclude the U4 tunnel aprons.
    if kind == 2 or holes or shape.is_empty or shape.bounds[3] > 66 or rows[:, 2].min() >= .05:
        continue
    if 2 * shape.area > shape.length or shape.intersection(wet).area > max(.015, .002 * shape.area):
        continue
    # The triangular return at the stair by the Stadtpark is enclosed
    # by three walls, with only its short end meeting the pavement.
    stair = shape.covers(sh.Point(903.4, -56.1)) and shape.area < 1
    if not stair and shape.boundary.intersection(rim).length < .18 * shape.length:
        continue
    if shape.boundary.intersection(back).length < .12 * shape.length:
        continue
    ids = index.query(shape, predicate='dwithin', distance=.12)
    if not len(ids):
        continue
    street = sh.union_all([polys[j] for j in ids])
    if not stair and shape.boundary.intersection(street.buffer(.12)).length < .16 * shape.length:
        continue
    # The landward margin was inset twice by 2 cm in the water bake.
    # Meet its actual survey line. Leave the wall-side vertices in place.
    for pt in rows:
        point = sh.Point(pt[:2])
        j = min(ids, key=lambda k: point.distance(polys[k]))
        pt[2] = streets[j][2]
        if point.distance(edge) <= .08 and point.distance(walls) > .06:
            pt[:2] = sh.shortest_line(point, edge).coords[-1]
    corrected = pack(rows)
    outline = sh.Polygon(decode(corrected, 3)[:, :2])
    if not outline.is_valid:
        raise ValueError(f'Folding pavement {i}')
    print(i, round(shape.area, 2), 'm²', *np.unique(rows[:, 2]))
    plan['floors'][i][1] = corrected
    count += 1
if count:
    file.write_text(json.dumps(plan, ensure_ascii=False, separators=(',', ':')))
print(count, 'pavements corrected')
