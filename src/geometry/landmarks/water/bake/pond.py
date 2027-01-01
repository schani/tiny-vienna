from b1 import *
B=[q for q in G if q['l']=='Brunnen' and q['g'].distance(Point(765,60))<130]
for q in B: print('brunnen',round(q['g'].area),[round(v) for v in q['g'].bounds],'holes',len(q['g'].interiors),'deck',q['deck'],q['b'],q['u'],'dgm %.2f'%np.median(s.ground(*[[v] for v in q['g'].representative_point().coords[0]])))
D=[q for q in G if q['deck'] and q['g'].distance(Point(818,0))<30]
for q in D: print('deck',q['l'],q['u'],q['b'],round(q['g'].area),[round(v,1) for v in q['g'].bounds])
W_=unary_union([q['g'].buffer(.05) for q in B]+[q['g'].buffer(.05) for q in D if q['u'] in(41,42) or q['b'] in('5566786','5567375')]); 
print(W_.geom_type,[ (round(g.area),[round(v) for v in g.bounds]) for g in getattr(W_,'geoms',[W_])])
P=[(742,160),(728,140),(745,130),(772,115),(755,95),(765,75),(780,70),(792,63),(803,55),(807,45),(807,30),(806,20),(807,10),(815,-5),(825,-17),(835,-20),(845,-23),(855,-15),(865,-8),(872,2)]
for x,z in P: print((x,z),'dgm %.2f T %.2f y %.2f'%(s.ground([x],[z])[0],T(x,z)[0],.2+s.ground([x],[z])[0]-T(x,z)[0]))
g=max(B,key=lambda q:q['g'].area)['g']; c=np.array(g.buffer(1.5).simplify(.5).exterior.coords); y=.2+s.ground(c[:,0],c[:,1])-T(c[:,0],c[:,1]); print('shore y at +1.5 m',np.percentile(y,[0,10,50,90,100]).round(2)); c=np.array(g.buffer(3.5).simplify(.5).exterior.coords); y=.2+s.ground(c[:,0],c[:,1])-T(c[:,0],c[:,1]); print('at 3.5',np.percentile(y,[0,10,50,90,100]).round(2),'T',np.percentile(T(c[:,0],c[:,1]),[0,50,100]).round(2))
r2=lambda v:round(float(v),2)
W_=W_.simplify(.12); isl=[Polygon(h) for h in W_.interiors if Polygon(h).area>20]; W_=Polygon(W_.exterior)
cut=W_.buffer(1.0).simplify(.12); cut=Polygon(cut.exterior)
ax=[(742,162),(735,140),(748,120),(762,95),(766,76),(781,70),(792,63),(803,55),(807,45),(807,30),(806,16),(815,-5),(825,-17),(836,-20),(848,-24)]
lv=[-.12]*6+[-.13,-.17,-.22,-.4,-.5,-.8,-.9,-.98,-1.25]
near=lambda x,z:[[r2(q.x),r2(q.y)] for q in [W_.exterior.interpolate(W_.exterior.project(Point(x,z)))]]
pond=[list(p) for p in ax[:6]]
edge=[pond]*6+[near(x,z) for x,z in ax[6:]]
def seg(r,st):
    o=[];r=list(r)[:-1]
    for i,p in enumerate(r):
        q=r[(i+1)%len(r)]; k=max(1,int(np.ceil(np.hypot(q[0]-p[0],q[1]-p[1])/st))); o+=[[r2(p[0]+(q[0]-p[0])*j/k),r2(p[1]+(q[1]-p[1])*j/k)] for j in range(k)]
    return o
dk=[unary_union([q['g'] for q in D if q['b']==b]).minimum_rotated_rectangle for b in('5566786','5567375')]
# After clipping the streets to this cut, run python scripts/pond_rim.py to join the final road elevations to the bank.
out=dict(axis=ax,edge=edge,level=lv,ring=seg(W_.exterior.coords,2.5),island=seg(isl[0].exterior.coords,2.5),decks=[[[r2(a),r2(b)] for a,b in d.exterior.coords[:-1]] for d in dk])
L='src/geometry/landmarks/'
json.dump(out,open(L+'stadtpark-teich/plan.json','w'),separators=(',',':'))
info=dict(title='Stadtparkteich',kicker='Stadtpark · 1862',about='The pond of the Stadtpark, laid out with the park by the painter Josef Selleny and the city gardener Rudolf Siebeck and opened in 1862. Ducks breed on its island; a brook runs from its northern end under two footbridges towards the Wien.',at=[752,120],reach=110,replaces=[],view=dict(x=755,z=112,zoom=4.6,azimuth=20,tilt=50))
t=json.dumps(info,indent=2,ensure_ascii=False)[:-2]+',\n  "cuts": '+json.dumps([[[r2(a),r2(b)] for a,b in cut.exterior.coords[:-1]]],separators=(',',':'))+'\n}\n'; open(L+'stadtpark-teich.json','w').write(t)
print(len(out['ring']),len(out['island']),out['decks'],len(cut.exterior.coords), 'trees in water',[ (o['id'],o['p'][0]) for o in json.load(open(W+'/osm.json'))['teich'] if o['t'].get('natural')=='tree' and cut.contains(Point(o['p'][0]))])
