"""Join short street seams missed where a tile or footprint splits the joint.
Pass the ranked JSON from check_wall_feet.mjs following join_paving.py.
"""
import json
import sys
import subprocess
from collections import defaultdict

import shapely as s
from ramps import poly, flat
from wall_clearance import root, streets

path = root / 'public/data/roads-detail.json'
data = json.loads(path.read_text())
city = json.loads((root/'public/data/innere-stadt.json').read_text())
outline = s.Polygon(json.loads((root/'src/outline.json').read_text()))
surfaces = data['surfaces']
parts = list(streets(surfaces))
parts.extend(s.Polygon(b['outer'],b['holes']).buffer(0) for b in city['buildings'] if b['minH'] < 1)
parts.extend(poly(b[2:]) for b in data['context'] if b[0])
parts.extend(poly(r) for r in data['features']['rampHoles'])
# The Palmenhaus terrace occupies survey white space at the garden
# wall. Clip the adjoining park surfaces to the actual raised platform.
level = subprocess.check_output(['node','--input-type=module','-e',
    "import {LEVEL,toWorld} from './src/geometry/terrace.ts'; console.log(JSON.stringify(LEVEL.map(toWorld)))"],cwd=root)
platform = s.Polygon(json.loads(level)).buffer(0)
parts.append(platform)
index = s.STRtree(parts)
# Camera rays from the edge views also find the base where no kerb line
# was surveyed, notably the ends of the Wien and the Stadtpark brook.
samples = [s.Point(x,z) for x,z in [(805.43,8.59),(805.29,8.635),(877.336,74.625),(700.465,353.396)]]
for place in json.load(open(sys.argv[1])):
    for x,z,n,m,d,h,edge,below,*_ in place['probes']:
        if below=='base' or (below=='void' and edge in ('quay','retaining')):
            samples.append(s.Point(x+.055*n,z+.055*m))
# Combine adjacent samples before clipping. Reconstruct connected parts of
# the uncovered pavement, not the arbitrary squares of the first pass.
regions = s.union_all([p.buffer(12 if p.distance(platform)<.3 else 6,quad_segs=4) for p in samples])
samples = s.STRtree(samples)
grow = defaultdict(list)
for box in s.get_parts(regions):
    ids = index.query(box,predicate='intersects')
    free = box.intersection(outline).difference(s.union_all([parts[i] for i in ids]))
    for g in s.get_parts(free):
        if g.area < .0002 or not len(samples.query(g,predicate='dwithin',distance=.001)): continue
        if not g.buffer(-.7).is_empty and g.distance(platform)>.01: continue
        sides = []
        for i in ids:
            if i>=len(surfaces) or g.distance(parts[i])>.001: continue
            contact=g.boundary.intersection(parts[i].buffer(.0001)).length
            if contact>.005: sides.append((contact,int(i)))
        if not sides: continue
        # A triangular return surrounded entirely by tactile paving
        # belongs to it. Prefer the lower street at other joints.
        sides=[pair for pair in sides if surfaces[pair[1]][0]!='BL'] or sides
        longest=max(sides)[0]
        i=min((i for length,i in sides if length>longest*.45),key=lambda i:(surfaces[i][2],i))
        # Along the outside ledge the street must stop across its width,
        # not curve back onto itself at the radius of the search area.
        if g.distance(outline.boundary)<.001 and g.distance(box.boundary)<.001:
            contact = g.boundary.intersection(outline.boundary.buffer(.001))
            far = max(s.get_coordinates(contact),key=lambda a:samples.geometries[samples.nearest(s.Point(a))].distance(s.Point(a)),default=None)
            if far is not None:
                r=s.shortest_line(s.Point(far),parts[i])
                (x,z),(a,b)=r.coords
                u,v=a-x,b-z
                if r.length>.1:
                    c=g.representative_point()
                    side=30 if (c.x-x)*v-(c.y-z)*u>0 else -30
                    g=g.intersection(s.Polygon([(x+k*u+t*v,z+k*v-t*u) for k,t in [(-10,0),(10,0),(10,side),(-10,side)]]))
        grow[i].append(g)

area=0
n=0
for i,gs in grow.items():
    before=parts[i]
    result=s.union_all([before,*gs],grid_size=.01)
    if not result.is_valid: continue
    shapes=[p for p in s.get_parts(result) if p.geom_type=='Polygon']
    if not shapes: continue
    shapes.sort(key=lambda p:-p.intersection(before).area)
    if shapes[0].area < before.area-.02: continue
    for j,p in enumerate(shapes):
        if j and p.area<.0006: continue
        rings=[flat(r.coords[:-1]) for r in [p.exterior,*p.interiors]]
        if j: surfaces.append([*surfaces[i][:4],*rings])
        else: surfaces[i][4:]=rings
        area+=p.area-(0 if j else before.area)
    n+=1
print(n,'street margins',round(area,3),'m²')
path.write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False))
