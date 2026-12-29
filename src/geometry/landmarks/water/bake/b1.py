# step 1: what lies where. K(p): class on the ground (under bridges the map notes it as KLASSE_SUB)
from sv import *; import terr,json,shapely,collections
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from scipy import ndimage as nd
F=json.load(open(W+'/fmzk.json'))
G=[]
for i,f in enumerate(F):
    g=Polygon(f['p'][0],f['p'][1:]).buffer(0)
    if g.is_empty: continue
    G.append(dict(i=i,g=g,l=f['l'],k=int(f['k']),u=int(f['s']) or int(f['k']),deck=int(f['s'])!=0,b=f['b'],w=f['w']))
def T(x,z):
    x,z=np.asarray(x,float),np.asarray(z,float)
    return nd.map_coordinates(terr.h,[np.atleast_1d((np.asarray(z)-terr.z0)/8),np.atleast_1d((np.asarray(x)-terr.x0)/8)],order=1,mode='nearest')+17
if __name__=='__main__':
    br=collections.defaultdict(list)
    for q in G:
        if q['deck'] and (q['u'] in (41,) or q['b']): br[q['b']].append(q)
    for b,l in br.items():
        u=unary_union([q['g'] for q in l]); print(b,len(l),[round(v) for v in u.bounds],round(u.area),collections.Counter((q['l'],q['u']) for q in l).most_common(4))
    print(collections.Counter((q['l'],q['u']) for q in G if q['deck'] and q['g'].distance(Point(565,-665))<30))
    # water: sum per level
    wa=unary_union([q['g'].buffer(.02) for q in G if q['u']==41]); print([ (round(g.area),[round(v) for v in g.bounds]) for g in getattr(wa,'geoms',[wa])])
    for q in G:
        if q['l']=='Brückenpfeiler': print('pier',[round(v,1) for v in q['g'].bounds])
