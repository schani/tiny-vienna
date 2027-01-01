"""Reconcile the canal survey with the two ramp additions of water/bake/climbs.py.
Run after the canal bake. The vertices and elevations change in the shared
plan, so the walk surface and the rendered asphalt stay together.
"""
import json
from pathlib import Path
import numpy as np
import shapely as s

file = Path(__file__).resolve().parents[1]/'src/geometry/landmarks/donaukanal/plan.json'
plan = json.loads(file.read_text())
# Indices are local to this survey. Refuse to apply a second time or
# silently reassociate a ramp with a different bank after a new bake.
if [len(plan['floors'][i][1]) for i in (360,361,102)] != [222,243,141]:
    raise SystemExit('Expected the original Salztor and Urania ramp survey')


def read(r):
    return np.reshape(r, (-1,3)).cumsum(axis=0)/100


def write(q):
    cm = np.rint(np.array(q)*100).astype(int)
    return np.vstack([cm[:1],np.diff(cm,axis=0)]).ravel().tolist()


def ring(i):
    q = read(plan['floors'][i][1])
    return s.LineString(np.vstack([q,q[:1]]))


def height(line,pt):
    return line.interpolate(line.project(pt)).z


def extend(i, faces, reach):
    # The ramp bake cuts 12 cm past the ramp, but puts the retaining
    # wall 10 cm beyond it. Use that wall itself as the new boundary.
    line = ring(i)
    original = s.Polygon(line)
    strips = [original]
    for face in faces:
        face=face.segmentize(.45)
        for a,b in zip(face.coords, list(face.coords)[1:]):
            if max(line.distance(s.Point(q)) for q in (a,b)) > reach: continue
            pa,pb = (line.interpolate(line.project(s.Point(q))) for q in (a,b))
            strip = s.Polygon([a[:2],b[:2],pb.coords[0][:2],pa.coords[0][:2]]).buffer(0)
            if strip.area and strip.difference(original).area>.0005:
                strips.append(strip.buffer(.011,join_style='mitre'))
    p=s.union_all([s.force_2d(g) for g in strips],grid_size=.01)
    if p.area-original.area<.01: return
    p=max(s.get_parts(p),key=lambda g:g.area)

    assert p.is_valid and sum(s.Polygon(h).area for h in p.interiors)<.05
    # A straight line in plan can have bends in elevation. Preserve the
    # intermediate laser samples, even on the unmodified side of the quay.
    boundary = p.exterior.simplify(.006)
    xy = set(boundary.coords)
    xy.update((x,z) for x,z,_ in line.coords if boundary.distance(s.Point(x,z)) < .005)
    ordered = sorted(xy, key=lambda q: boundary.project(s.Point(q)))
    assert s.Polygon(ordered).is_valid
    pts=[(x,z,height(line,s.Point(x,z))) for x,z in ordered]
    plan['floors'][i][1]=write(pts)
    print(i, round(p.area-original.area,2),'m² to wall')


for i,side,wall,point in [(360,143,268,(295,-958)),(361,271,157,(1059,-619))]:
    ramp=ring(i)
    assert ramp.distance(s.Point(point))<2
    faces=[s.LineString(read(q)) for q in plan['face']]
    extend(i,[f for f in faces if f.distance(ramp)<.15],.17)
    # The thin length of paving between ramp and parapet still has
    # the lower quay's elevation. Follow the adjacent ramp longitudinally.
    back=s.Polygon(read(plan['walls'][wall][2]))
    pts=read(plan['floors'][side][1])
    for pt in pts:
        q=s.Point(pt[:2])
        if q.distance(ramp)<.55 and q.distance(back)<.55:
            pt[2]=height(ramp,q)
    plan['floors'][side][1]=write(pts)

# Lower quay below Urania. Close the joint against the vertical wall,
# stopping before the mouths of stairs and the openings to the river.
outline=s.Polygon(read(plan['walls'][439][2])).exterior
# On the east end another surveyed strip already meets the wall.
end = s.Polygon(ring(273)).bounds[0]
extend(102,list(s.get_parts(outline.intersection(s.box(982,-625,end,-610)))),.28)
file.write_text(json.dumps(plan,ensure_ascii=False,separators=(',',':')))
