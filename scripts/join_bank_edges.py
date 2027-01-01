"""Close the space between the final street cuts and the surveyed banks.

b4 and climbs offset the street cut *after* recording the retaining line.
Reconstruct the intervening rim from the final cut and the union of bank
surfaces. Keep the bed, water, decks, stairs, walls and cap intact. The
quay side gets the height of the adjacent terrace, not the street above.
Run with the ranked JSON produced by check_wall_feet.mjs.
"""
import json
import sys

import numpy as np
import shapely as s

from wall_clearance import root, marks, decode, coverage


def pack(q):
    cm = np.rint(np.array(q)*100).astype(int)
    return np.vstack([cm[0],np.diff(cm,axis=0)]).ravel().tolist()


def ring(r):
    return s.LineString([*r,r[0]])


def near(line,p):
    return line.interpolate(line.project(p)).z


roads = json.loads((root/'public/data/roads-detail.json').read_text())
plate = roads['features']['plate']
edge = s.Polygon([q for line in plate['side'] for q in zip(line[1::3],line[2::3])]).buffer(0)
town = s.Polygon(json.loads((root/'src/outline.json').read_text()))
outer = edge.difference(town)
names = ['donaukanal','wienfluss']
plans = [json.loads((marks/name/'plan.json').read_text()) for name in names]
courses = [s.Polygon(decode(plan['region'],2)).buffer(0) for plan in plans]
limits = [s.union_all([s.Polygon(q).buffer(0) for q in json.loads((marks/(name+'.json')).read_text())['cuts']]) for name in names]
# Simplifying the cut separately from the map boundary strands little
# triangles between the two lines. No street reaches these isolated islands.
islands = [g for g in s.get_parts(town.difference(s.union_all(limits)))
           if g.area < 2 and g.distance(town.boundary)<.001]
bank = s.union_all([*limits,outer,*islands]).intersection(edge)
solid = s.union_all([g for plan in plans for g in coverage(plan)])
gaps = bank.difference(solid)
probes = []
for place in json.load(open(sys.argv[1])):
    for x,z,n,m,d,h,kind,below,*rest in place['probes']:
        if below=='void':
            probes.append(s.Point(x+n*.055,z+m*.055))
index = s.STRtree(probes)
terraces = []
for plan in plans:
    terraces.append([ring(decode(q)) for _,q,*_ in plan['floors']]+[ring(decode(c[0])) for c in plan['cap']])
count = area = 0
for gap in s.get_parts(gaps):
    if gap.area<.0005 or not len(index.query(gap,predicate='dwithin',distance=.006)): continue
    # Never turn a large open area into a floor.
    if not gap.buffer(-.2).is_empty: continue
    p = gap.representative_point()
    i = min(range(2),key=lambda i:courses[i].distance(p))
    plan = plans[i]
    # The stairs and vault at the head are modelled separately by portal().
    if i==1 and 640<p.x<673 and 376<p.y<396: continue
    road = town.boundary.distance(p)>.35 and gap.boundary.intersection(limits[i].boundary.buffer(.006)).length > gap.length*.12
    lines = terraces[i]
    if not road:
        line = min(lines,key=lambda l:l.distance(p))
        if line.distance(p)>.45: continue
    simple = s.set_precision(gap.simplify(.006),.01)
    for g in s.get_parts(simple):
        if g.geom_type!='Polygon' or g.area<.0005: continue
        rings=[]
        for r in [g.exterior,*g.interiors]:
            coords = list(r.coords)[:-1]
            rings.append(pack([(x,z,.2 if road else near(line,s.Point(x,z))) for x,z in coords]))
        plan['cap'].append(rings)
        count+=1
        area+=g.area
print(count,'bank edges',round(area,2),'m²')
for name,plan in zip(names,plans):
    (marks/name/'plan.json').write_text(json.dumps(plan,ensure_ascii=False,separators=(',',':')))
