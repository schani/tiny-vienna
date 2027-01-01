"""Measure the open part of a seam, independently of probe spacing.

A ray grazing a one-centimetre joint at an angle can report a much longer
distance along the normal to the sampled edge. Test whether a 3 cm disk
actually fits in the uncovered polygon near the hit. Coordinates are metres.
"""
from pathlib import Path

import numpy as np
import shapely as s
from outline import SURFACE

root = Path(__file__).resolve().parents[1]
marks = root / 'src/geometry/landmarks'


def decode(q, n=3):
    return np.reshape(q, (-1, n)).cumsum(axis=0) / 100


def sheet(rs, n=3):
    ring, *holes = [decode(q,n)[:,:2] for q in rs]
    return s.Polygon(ring,holes).buffer(0)


def coverage(plan):
    for _, *rings in plan['floors']:
        yield sheet(rings)
    for rings in plan['cap']:
        yield sheet(rings)
    for rings in plan['water']:
        yield sheet(rings,2)
    for _,_,q,_ in plan['walls']:
        yield sheet([q])
    for step in plan['steps']:
        yield sheet([step[1:]],2)
    for d in plan['decks']:
        yield sheet([d['ring']],2)


def streets(surfaces):
    for _,_,_,_,q,*holes in surfaces:
        yield s.Polygon(np.reshape(q,(-1,2)),[np.reshape(h,(-1,2)) for h in holes]).buffer(0)


def classify(rows, points, keep, buildings, street_shapes, plans, reasons, plate, cuts):
    holes = s.STRtree(cuts)
    outline = s.Polygon([q for line in plate['side'] for q in zip(line[1::3],line[2::3])]).buffer(0)
    shapes = list(street_shapes)
    shapes.extend(buildings)
    for plan in plans:
        shapes.extend(coverage(plan))
    tree = s.STRtree(shapes)
    for i in np.flatnonzero(keep):
        p = points[i]
        if not outline.covers(p):
            why = 'outside the model boundary'
        elif rows[i][7] == 'base' and not SURFACE.covers(p):
            why = 'intentional bare plinth margin (outline.MARGIN)'
        elif rows[i][7] not in ('base','void'):
            continue
        else:
            box = p.buffer(.12,quad_segs=4)
            ids = tree.query(box,predicate='intersects')
            free = box.difference(s.union_all([s.clip_by_rect(shapes[j],*box.bounds).buffer(0) for j in ids]))
            # The exposed plate stops at the excavation. Measure any
            # opening inside the excavation separately as a void.
            if rows[i][7] == 'base':
                for j in holes.query(box):
                    free = free.difference(cuts[j])
            # A different opening across a kerb is not part of this seam.
            if any(g.distance(p)<.001 and s.dwithin(g.buffer(-.015,quad_segs=8),p,.015)
                   for g in s.get_parts(free)):
                continue
            why = 'clear width under 3 cm'
        reasons[why] += 1
        keep[i] = False
