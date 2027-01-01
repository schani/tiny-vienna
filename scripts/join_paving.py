"""After building roads, run check_wall_feet.mjs report.tsv then this file
with that report. Extend adjacent surveyed paving into narrow exposed joints.
The survey, not the diagnostic triangles, supplies every polygon boundary.
"""
from collections import defaultdict
import csv
import json
from pathlib import Path
import sys

import numpy as np
import shapely as s
from ramps import flat, poly

root = Path(__file__).resolve().parents[1]
path = root/'public/data/roads-detail.json'
roads = json.loads(path.read_text())
city = json.loads((root/'public/data/innere-stadt.json').read_text())
surfaces = roads['surfaces']
paving = [s.Polygon(np.reshape(r,(-1,2)), [np.reshape(h,(-1,2)) for h in holes]).buffer(0)
          for _,_,_,_,r,*holes in surfaces]
houses = [s.Polygon(b['outer'], b['holes']).buffer(0) for b in city['buildings'] if b['minH'] < 1]
houses.extend(poly(b[2:]) for b in roads['context'] if b[0])
outline = s.Polygon(json.loads((root/'src/outline.json').read_text()))
cuts = [poly(r) for r in roads['features']['rampHoles']]
all_shapes = paving + houses + cuts
tree = s.STRtree(all_shapes)
# Deduplicate the three eye distances. Work locally so adjacent chains of
# open streets do not turn into a single city-sized difference polygon.
tiles = defaultdict(set)
with open(sys.argv[1]) as f:
    for row in csv.DictReader(f,delimiter='\t'):
        if row['below'] != 'base' or float(row['width']) == 0: continue
        x,z = [float(row[k]) + .055*float(row['n'+k]) for k in ('x','z')]
        tiles[x//12,z//12].add((x,z))
grow = defaultdict(list)
for (i,j), samples in tiles.items():
    tile = s.box(12*i,12*j,12*i+12,12*j+12)
    box = tile.buffer(2,join_style='mitre')
    ids = tree.query(box,predicate='intersects')
    boundary = [s.clip_by_rect(all_shapes[k],*box.bounds).buffer(0) for k in ids]
    free = box.intersection(outline).difference(s.union_all(boundary))
    probes = s.points(list(samples))
    for g in s.get_parts(free):
        if g.area < .01 or not s.contains(g,probes).any(): continue
        # A plaza or a courtyard wider than a single paving slab is not a joint.
        if not g.buffer(-.55).is_empty: continue
        piece = g.intersection(tile)
        if piece.area < .003: continue
        sides = []
        for k in tree.query(piece,predicate='dwithin',distance=.001):
            if k >= len(paving) or surfaces[k][0]=='BL': continue
            # Intersecting the map outline rounds the last coordinate of
            # a shared line. Tolerate sub-millimetre arithmetic at that end.
            length = piece.boundary.intersection(paving[k]).length
            if length < .04 and piece.intersects(outline.boundary):
                length = piece.boundary.intersection(paving[k].buffer(.0001)).length
            if length > .04: sides.append((length,int(k)))
        if not sides: continue
        # Keep the kerb in place, stretching the lower carriageway to its foot.
        longest = max(sides)[0]
        k = min((k for length,k in sides if length >= longest*.45),
                key=lambda k:(surfaces[k][2],-piece.boundary.intersection(paving[k]).length,k))
        # At the Wien cut the exposed triangle runs into the intentional
        # one-metre ledge along the map outline. End the repair square to
        # the kerb at the last corner of the bank, not at a tile boundary.
        if piece.covers(s.Point(877.866,73.378)):
            corner = s.Point(878.09759,74.55621)
            a = s.shortest_line(corner,paving[k]).coords[-1]
            dx,dz = corner.x-a[0],corner.y-a[1]
            piece = piece.intersection(s.Polygon([
                (corner.x+u*dx+v*dz,corner.y+u*dz-v*dx)
                for u,v in [(-4,0),(4,0),(4,6),(-4,6)]]))
        grow[k].append(piece)
area=0
changed=0
for k,pieces in grow.items():
    before = paving[k]
    result = s.union_all([before,*pieces],grid_size=.01)
    if result.geom_type != 'Polygon':
        # At the district outline one detached sliver can share a tile
        # with a long, continuous margin. Keep the component attached to
        # the source street even if another piece touches only at a point.
        result = max((g for g in s.get_parts(result) if g.geom_type=='Polygon'),
                     key=lambda g: before.intersection(g).area, default=before)
    if result.area <= before.area+.002: continue
    # Preserve all holes. Re-round to the same cm grid as the roads packer.
    rings=[flat(r.coords[:-1]) for r in [result.exterior,*result.interiors]]
    if any(len(r)<6 for r in rings): continue
    surfaces[k][4:] = rings
    area += result.area-before.area
    changed += 1
print(changed,'paving polygons extended,',round(area,2),'m²')
if changed:
    path.write_text(json.dumps(roads,separators=(',',':'),ensure_ascii=False))
