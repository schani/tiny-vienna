"""Cluster the eye rays of check_wall_feet.mjs. All distances in metres.

Run node scripts/check_wall_feet.mjs report.tsv first. It writes report.json
in descending order of exposed area divided by (1 + distance to a footway).
All exposed openings fail. Only mapped changes of grade have a baseline.
Review changed sites before explicitly refreshing the geographical inventory
with python scripts/wall_places.py report.tsv --save-baseline.
"""
from collections import Counter, defaultdict
import csv
import json
import os
import re
from pathlib import Path
import sys

import numpy as np
import shapely as s
from ramps import openings, poly
from wall_clearance import classify, streets
from pond_rim import bank_faces

root = Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((root / name).read_text())


def decode(raw, n=3):
    return np.reshape(raw, (-1, n)).cumsum(axis=0) / 100


path = Path(sys.argv[1])
city = read('public/data/innere-stadt.json')
details = read(os.environ.get('ROADS_PLAN','public/data/roads-detail.json'))
features = details['features']
context = [poly(b[2:]) for b in details['context'] if b[0]]
# Cast iron tree grates (streets.ts, 1.40 m square). Only include trees
# standing on hard paving. Do not extend a grate into a street cut.
trees=s.points([(q['x'],q['z']) for q in city['trees']])
tree_index=s.STRtree(trees)
iron={}
for t,m,h,_,r,*holes in details['surfaces']:
    q=poly(r)
    if not len(tree_index.query(q)): continue
    for i in tree_index.query(q,predicate='contains'):
        if any(poly(hole).covers(trees[i]) for hole in holes): continue
        if i not in iron or iron[i][0]<h:
            iron[i]=(h,m not in ('KB','WI') and (m,h)!=('KS',.13) and t not in ('FF','NN','TR','TS','PA','OG'))
grates=[s.box(p.x-.7,p.y-.7,p.x+.7,p.y+.7) for i,p in enumerate(trees) if iron.get(i,(0,False))[1]]
surfaces = details['surfaces']
del details
reasons = Counter()
samples = {}
with path.open() as f:
    reader=csv.reader(f, delimiter='\t')
    next(reader)
    for kind, x, z, origin, hit, drop, offset, nx, nz, h, y, under, width, length in reader:
        if float(width) == 0:
            reasons['floor at the foot, ray continued past edge'] += 1
            continue
        if under in ('water', 'tread', 'wall'):
            reasons[{'water':'mapped water', 'tread':'stair tread', 'wall':'wall coping'}[under]] += 1
            continue
        if origin == under and origin not in ('base','street'):
            reasons['grade on one continuous survey face: '+origin.split('-')[0]] += 1
            continue
        k = (x,z,nx,nz)
        if k in samples and samples[k][8] >= float(width):
            continue
        samples[k] = (float(x),float(z),float(nx),float(nz),abs(float(offset)),float(h),kind,under,float(width),float(length),origin,float(y) if y!='-Infinity' else None)
rows = list(samples.values())
del samples
if not rows:
    path.with_suffix('.json').write_text('[]')
    print('No candidate gaps')
    sys.exit(0)
xy = np.array([r[:2] for r in rows])
norm = np.array([r[2:4] for r in rows])
eyes = xy + norm*np.array([r[4] for r in rows])[:,None]
feet = xy + norm*.055
points = s.points(feet)
rays = s.linestrings(np.stack((feet,eyes),axis=1))
keep = np.ones(len(rows),dtype=bool)


def exclude(reason, shapes, probes=points, distance=0):
    if not shapes: return
    ids = np.flatnonzero(keep)
    tree = s.STRtree(shapes)
    hits = tree.query(probes[ids],predicate='dwithin',distance=distance)[0] if distance else tree.query(probes[ids],predicate='intersects')[0]
    ids = ids[np.unique(hits)]
    if len(ids): reasons[reason] += len(ids)
    keep[ids] = False


cuts = list(openings(features))
exclude('Michaelerplatz excavation and 2 cm cutting margin',[cuts[0][1]], distance=.027)
for name, shape in cuts[1:]:
    exclude('station stairwell '+name,[shape],distance=.027)
for ramp in features['ramps']:
    exclude('garage ramp '+ramp['name'],[poly(ramp['ring'])],distance=.027)
exclude('context building across sightline',context,rays)
marks='src/geometry/landmarks/'
for key,label in [('khm','KHM light well'),('nhm','NHM light well'),('hohe-bruecke','Hohe Brücke double deck')]:
    exclude(label,[s.Polygon(q) for q in read(marks+key+'.json').get('cuts',[])])
exclude('Papal cross steps',[s.Point(-506.1,79.1).buffer(2.82)])
buildings = [s.Polygon(b['outer'],b['holes']).buffer(0) for b in city['buildings'] if b['minH']<1]
exclude('building footprint across sightline',buildings,rays)
plans=[]
for key in ('donaukanal','wienfluss'):
    override = 'WIEN_PLAN' if key == 'wienfluss' else 'CANAL_PLAN'
    plan=read(os.environ.get(override,marks+key+'/plan.json'))
    plans.append(plan)
    exclude(key+' water',[s.Polygon(decode(q[0],2),[decode(h,2) for h in q[1:]]).buffer(0) for q in plan['water']])
    exclude(key+' bridge deck',[s.Polygon(decode(d['ring'],2)).buffer(0) for d in plan['decks']])
    exclude(key+' stair',[s.Polygon(decode(q[1:],2)) for q in plan['steps']],rays)
    exclude(key+' parapet across sightline',[s.Polygon(decode(q[2])[:,:2]).buffer(0) for q in plan['walls']],rays)
    exclude(key+' retaining face across sightline',[s.LineString(decode(q)[:,:2]) for q in plan['face']],rays)
pond=read(marks+'stadtpark-teich/plan.json')
# Grazing rays can escape between two intact horizontal triangles.
# Compare every clipped street edge with the actual vertical bank return.
street_shapes = list(streets(surfaces))
missing_rim = set(map(tuple,bank_faces(surfaces,street_shapes))) - set(map(tuple,pond.get('rim',[])))
print(len(missing_rim),'unbacked pond edges')
exclude('Stadtpark pond',[s.Polygon(pond['ring'],[pond['island']])])
exclude('tree grate',grates)
# Both of these cuts are fully modelled by the landmark, including
# their returning walls, stairs and individually sloping pavement.
for key, name in [('ruprechtskirche','Ruprechtsstiege terrace'),('moelkerbastei','Mölkerbastei sloping lawn')]:
    exclude(name,[s.Polygon(q).buffer(0) for q in read(marks+key+'.json')['cuts']])
# The curved parapet of the vault is drawn in portal.ts, independently
# of the laser plan. Follow its actual line and the 70 cm rear return.
portal = (root/marks/'wienfluss/ground.ts').read_text()
head = s.LineString(json.loads(re.search(r'const MOUTH: Pt2\[\] = (.*?);',portal)[1]))
exclude('Wien arch coping',[head.buffer(.10).union(head.buffer(-.70,single_sided=True))])
exclude('Wien arch head wall across sightline',[head],rays)
classify(rows, points, keep, buildings+context, street_shapes, plans, reasons, features['plate'],
         [poly(q).buffer(0) for q in features['rampHoles']])
# Footways are measured independently of the paving which may be missing.
paths=[s.LineString(r['pts']) for r in city['roads'] if r['kind'] in ('pedestrian','footway','path','steps') and len(r['pts'])>1]
ways=s.STRtree(paths)
# A known change of level must never authorise a void at the same spot.
# Also test the actual upper/lower pair, including their elevations.
levels = defaultdict(list)
for i in np.flatnonzero(keep):
    x,z,_,_,_,h,_,below,_,_,origin,y = rows[i]
    if below in ('base','void'): continue
    levels[origin+' to '+below].append([round(x*100),round(z*100),round(h*100),round(y*100)])
    keep[i]=False
ids=np.flatnonzero(keep)
# Samples represent short subsegments, including both sides of the same edge.
delta=np.stack((norm[:,1],-norm[:,0]),axis=1)*np.array([r[9] for r in rows])[:,None]/2
segments=s.linestrings(np.stack((xy-delta,xy+delta),axis=1))[ids]
parent=list(range(len(ids)))
def find(i):
    while i!=parent[i]:
        parent[i]=parent[parent[i]]
        i=parent[i]
    return i
for i,j in s.STRtree(segments).query(segments,predicate='dwithin',distance=1).T:
    if i<j: parent[find(i)]=find(j)
groups=defaultdict(list)
for i in range(len(ids)):groups[find(i)].append(i)
places=[]
for group in groups.values():
    idx=ids[group]
    seg=s.union_all(segments[group])
    length=seg.length
    dist=seg.distance(paths[ways.nearest(seg)])
    width=sum(rows[i][8]*rows[i][9] for i in idx)/sum(rows[i][9] for i in idx)
    score=length*width/(1+dist)
    centre=seg.centroid
    best=min(idx,key=lambda i:points[i].distance(centre)/(rows[i][8]+.1))
    places.append(dict(probes=[rows[i] for i in idx],score=round(score,4),length=round(length,2),width=round(width,2),distance=round(dist,2),
                       view=rows[best],bounds=seg.bounds,kinds=dict(Counter(rows[i][6] for i in idx))))
places.sort(key=lambda p:-p['score'])
path.with_suffix('.json').write_text(json.dumps(places,indent=1))
print('Reasons:',dict(reasons))
print(len(rows),'distinct probes,',len(ids),'remaining,',len(places),'places')
for i,p in enumerate(places[:40]):
    x,z,_,_,_,_,k,b,_,_,a,*_=p['view']
    print(i+1,x,z,k,a,b,p['length'],p['width'],p['distance'],p['score'])

# No known open seam is allowed. Keep a separate inventory for lower
# terraces, the slope into the pond and the stair apron over the vault.
baseline = Path(__file__).with_suffix('.json')
if sys.argv[2:] == ['--save-baseline']:
    baseline.write_text(json.dumps(levels,sort_keys=True,separators=(',',':')).replace(']],"',']],\n"')+'\n')
known = json.loads(baseline.read_text())
changes = []
for pair, samples in levels.items():
    old = np.reshape(known.get(pair,[]),(-1,4))
    tree = s.STRtree(s.points(old[:,:2]))
    for x,z,h,y in samples:
        ids = tree.query(s.Point(x,z),predicate='dwithin',distance=100)
        if not np.any((abs(old[ids,2]-h)<3) & (abs(old[ids,3]-y)<3)):
            changes.append((pair,x/100,z/100,h/100,y/100))
print(len(levels),'mapped surface pairs,',len(changes),'new or changed drops')
for change in changes[:20]: print('Changed elevation',*change)
if places or changes or missing_rim:
    sys.exit(1)
