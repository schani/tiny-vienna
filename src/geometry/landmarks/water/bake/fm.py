import sv,json,collections,zipfile,numpy as np,os
import build_fmzk_bays as B, inspect
import shapely
from shapely.geometry import Polygon
W=sv.W
osm=json.load(open('../public/data/innere-stadt.json'))
P=lambda n:[Polygon(w['outer']).buffer(0) for w in osm['water'] if w['name']==n][0]
zone=shapely.unary_union([P('Donaukanal').buffer(110),P('Wien').buffer(30),P('Stadtparkteich').buffer(15)])
x0,z0,x1,z1=zone.bounds
out=[]
for s in ('35_3','35_4'):
    for t,polys in B.shapes(os.path.join(B.RAW,f'{s}_fmzk.zip')):
        for r in polys:
            pass
        out.append((t,polys))
print(len(out)); print(out[0])
from shapely.strtree import STRtree
z=shapely.prepare(zone) or zone
keep=[]
for t,polys in out:
    for p in polys:
        g=Polygon(p[0])
        if g.intersects(zone): keep.append(dict(l=t['LAYER'],s=t['KLASSE_SUB'],w=t['GEWAESSER'],k=t['F_KLASSE'],b=t['BW_BRK_ID'],p=p,a=round(g.area,1)))
json.dump(keep,open(W+'/fmzk.json','w'),ensure_ascii=False)
print(len(keep),collections.Counter((k['l'],k['s'],k['w']) for k in keep))
