import json,sys,os
sys.path.insert(0,'/home/schani/Work/tiny-vienna/scripts')
import xml.etree.ElementTree as ET, shapely
from shapely.geometry import LineString,Polygon,Point
from build_city_data import project
os.chdir('/home/schani/Work/tiny-vienna/scripts')
r=ET.parse('raw_osm_wide.xml').getroot()
N={n.get('id'):project(float(n.get('lon')),float(n.get('lat'))) for n in r.iter('node')}
d=json.load(open('../public/data/innere-stadt.json'))
P=lambda n:[Polygon(w['outer']).buffer(0) for w in d['water'] if w['name']==n][0]
Z={'canal':P('Donaukanal').buffer(35),'wien':P('Wien').buffer(14),'teich':P('Stadtparkteich').buffer(6)}
out={k:[] for k in Z}
skip={'building:levels','lit','source'}
for w in r.iter('way'):
    t={k.get('k'):k.get('v') for k in w.findall('tag')}
    if not t: continue
    p=[N[n.get('ref')] for n in w.findall('nd') if n.get('ref') in N]
    if len(p)<2: continue
    g=LineString(p)
    for k,z in Z.items():
        if g.intersects(z): out[k].append(dict(id=w.get('id'),t=t,p=p,l=g.intersection(z).length))
for n in r.iter('node'):
    t={k.get('k'):k.get('v') for k in n.findall('tag')}
    if not t: continue
    q=Point(N[n.get('id')])
    for k,z in Z.items():
        if z.contains(q): out[k].append(dict(id='n'+n.get('id'),t=t,p=[N[n.get('id')]],l=0))
json.dump(out,open(os.path.expanduser('~/.cache/tw-scratch/water/osm.json'),'w'),ensure_ascii=False)
for k,l in out.items():
    print('=====',k,len(l))
    for o in l:
        t=o['t']; s={a:b for a,b in t.items() if a in('name','bridge','highway','railway','man_made','barrier','natural','waterway','layer','tunnel','building','amenity','leisure','tourism','historic','landuse','height','width','level','artwork_type','start_date','architect','bridge:name','location')}
        if len(o['p'])>1 or any(a in t for a in('amenity','tourism','historic','man_made','leisure')) and t.get('amenity') not in('bench','waste_basket'):
            c=[round(sum(q[i] for q in o['p'])/len(o['p'])) for i in (0,1)]
            print(o['id'],len(o['p']),c,round(o['l']),json.dumps(s,ensure_ascii=False))
