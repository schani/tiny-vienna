import shapely.affinity
from b3 import *
r2=lambda v:round(float(v),2)
flat=lambda xs,zs,ys:[r2(v) for t in zip(xs,zs,ys) for v in t]
out=dict(axis=[[r2(a),r2(b)] for a,b in axis],edge=[[[r2(a),r2(b)] for a,b in r] for r in samp],water=[],floors=[],steps=[],walls=[],rails=[],boats=[],decks=[])
dl0=lambda q:[v_ for a_,b_,c_ in zip(q[:,0],q[:,1],gy(q[:,0],q[:,1])) for v_ in (a_,b_,c_)]
def ringsY(p,step,f,pure):
    R_=[]
    for r in [p.exterior,*p.interiors]:
        q=np.array(dens(shapely.geometry.LinearRing(r).simplify(.05).coords,step)); 
        if len(q)<3: continue
        R_.append(flat(q[:,0],q[:,1],Yrel(f(q[:,0],q[:,1]),q[:,0],q[:,1],pure)))
    return R_
out['level']=[r2(.2+a-b) for a,b in zip(wl,Tb)]
for p in polys(shapely.set_precision(WA,.01).simplify(.05)): 
    if p.area>8: out['water'].append([[r2(v) for c in r.coords[:-1] for v in c] for r in [p.exterior,*p.interiors]])
# pieces of floor
comps=[]; WB=WA.buffer(.4)
for c in polys(allf):
    f=field(c,1.1 if key=='donaukanal' else .8); cx,cz=c.representative_point().coords[0]
    y=float(np.median(f(*np.array(dens(c.exterior.coords,2)).T))); wy=float(val(np.array(wl),cx,cz)[0]) if key=='donaukanal' else float(val(np.array(wl),cx,cz)[0])
    afloat=key=='donaukanal' and y<wy+1.2 and c.boundary.intersection(WB).length>.55*c.boundary.length
    comps.append((c,f,afloat))
    if afloat: out['boats'].append([[r2(v) for q in c.simplify(.1).exterior.coords[:-1] for v in q],r2(Yrel(wy,cx,cz,True)[0])]); continue
    for k in FL:
        for p in polys(shapely.set_precision(FL[k].intersection(c),.01)):
            if p.area<.15: continue
            out['floors'].append([k,*ringsY(p,6,f,False)])
# flights of steps
clus=polys(unary_union([g.buffer(.04) for g in steps])); odd=[]
for c in clus:
    l=[g for g in steps if g.intersects(c)]; n=len(l)
    C=np.array([g.centroid.coords[0] for g in l]); m=C.mean(0)
    if n>1: u=np.linalg.svd(C-m)[2][0]
    else:
        r=np.array(l[0].minimum_rotated_rectangle.exterior.coords); e=r[1:3]-r[:2]; u=e[np.argmin(np.hypot(*e.T))]; u=u/np.hypot(*u)
    t=(C-m)@u; o=np.argsort(t); allp=np.concatenate([np.array(g.exterior.coords) for g in l]); tt=(allp-m)@u
    ends=[]
    for e,sg in((o[0],-1),(o[-1],1)):
        q=C[e]+u*sg*(abs((tt.min() if sg<0 else tt.max())-t[e])+.45); P_=Point(*q)
        cand=[(c2.distance(P_),f(*[[v] for v in q])[0]) for c2,f,a in comps if not a and c2.distance(P_)<.6]
        if cand: ends.append(min(cand)[1])
        elif WA.distance(P_)<.5: ends.append(float(val(np.array(wl),*q)[0])-.35)
        else:
            v=[float(s.ground([C[e][0]+u[0]*sg*d],[C[e][1]+u[1]*sg*d])[0]) for d in(1.2,1.8,2.4)]; ends.append(float(np.median(v)))
    a,b=ends; rise=(b-a)/(n+1); 
    if n>2 and not .07<abs(rise)<.21: odd.append((n,[round(v) for v in m],round(a,1),round(b,1),round(rise,2)))
    if abs(rise)<.03: # both ends level: read each step from the ground model
        Y=[float(np.median(s.ground(*[[v] for v in g.representative_point().coords[0]]))) for g in l]
    else: Y=np.empty(n); Y[o]=[a+rise*(i+1) if rise>0 else a+rise*i for i in range(n)]
    for g,y in zip(l,Y):
        for p in polys(g.simplify(.02)):
            q=np.array(p.exterior.coords[:-1]); ym=np.median(Yrel(y,q[:,0],q[:,1])); out['steps'].append([r2(ym),*[r2(v) for z in q for v in z]])
print('flights',len(clus),'odd',len(odd)); [print('  ',o) for o in odd[:14]]
# walls
hi=nd.maximum_filter(dg,7); lo=nd.minimum_filter(dg,7); ds=np.asarray(s.surface(gx,gz))
sam=lambda a,x,z: nd.map_coordinates(a,[(np.asarray(z)-gz[0,0])/R,(np.asarray(x)-gx[0,0])/R],order=0,mode='nearest')
def med(v,k):
    n=len(v); return np.array([np.median(np.take(v,range(i-k,i+k+1),mode='wrap')) for i in range(n)]) if n>2*k+1 else np.full(n,np.median(v))
for g in walls:
    g=g.intersection(lowpoly.buffer(2.2))
    for p in polys(g):
        q=np.array(dens(shapely.geometry.LinearRing(p.exterior).simplify(.05).coords,4)); H=med(sam(hi,*q.T),2); Lo=np.minimum(med(sam(lo,*q.T),1),H)
        x,z=q.T; te_=T(x,z); drop=float(np.median(H-Lo)); street=drop>2.4 and float(np.median(np.abs(H-te_)))<1.6
        m=ras([p.buffer(.25)])>0; up=float(np.median((ds-hi)[m])) if m.any() else 0
        kind='s' if street else 'r' if drop>2.4 else 'l'
        top=H+(.12 if street else float(np.clip(up,.1,1.1)) if up<3 else .5)
        out['walls'].append([kind,r2(drop),flat(x,z,np.minimum(Yrel(top,x,z),1.25)),[r2(v) for v in Yrel(Lo-1.2,x,z)]])
# the edge above the banks, where a railing stands: [x, z, height of the street there, depth below]
D={b:unary_union([q['g'].buffer(.03) for q in G if q['b']==b and q['deck']]) for b in {q['b'] for q in G if q['deck'] and q['b']}}
D={b:g for b,g in D.items() if g.intersects(region)}
DK=unary_union(list(D.values())); 
free=region.boundary.difference(DK.buffer(.3)).difference(ST.buffer(.35))
from shapely.ops import linemerge
free=linemerge(free) if free.geom_type!='LineString' else free
for l in getattr(free,'geoms',[free]):
    l=l.simplify(.12); 
    if l.length<1.5: continue
    k=max(1,round(l.length/2)); P_=np.array([l.interpolate(i/k,normalized=True).coords[0] for i in range(k+1)]); x,z=P_.T
    H=nd.median_filter(sam(hi,x,z),7,mode='nearest'); Lo=nd.median_filter(sam(lo,x,z),5,mode='nearest'); ok=(H-Lo>1.3)
    i=0
    while i<len(ok):
        if not ok[i]: i+=1; continue
        j=i
        while j+1<len(ok) and ok[j+1]: j+=1
        if j-i>=1: out['rails'].append([1 if OUT.contains(Point(x[(i+j)//2],z[(i+j)//2])) else 0,flat(x[i:j+1],z[i:j+1],Yrel(H[i:j+1],x[i:j+1],z[i:j+1])),r2(np.median((H-Lo)[i:j+1]))])
        i=j+1
KD={'path':0,'road':1}
for b,g in D.items():
    big=max(polys(g.buffer(.1).buffer(-.1)),key=lambda p:p.area); mr=np.array(big.minimum_rotated_rectangle.exterior.coords)
    # along the crossing: from the city's bank to the other
    c0=np.array(big.centroid.coords[0]); ax=axis[1:]-axis[:-1]; i=min(int(along(*c0)[0]),len(ax)-1); f=ax[i]/np.hypot(*ax[i]); e=[(mr[1]-mr[0]),(mr[2]-mr[1])]; e=[v/np.hypot(*v) for v in e]; u=min(e,key=lambda v:abs(v@f)); 
    e_=np.array(big.simplify(.4).exterior.coords); e_=np.diff(e_,axis=0); l_=e_[np.argmax(np.hypot(*e_.T)*(np.abs(e_@u)>.9*np.hypot(*e_.T)))]; l_=l_/np.hypot(*l_); u=l_ if key=='donaukanal' and b!='5567693' else u
    if u@np.array([-f[1],f[0]])<0: u=-u
    if key=='donaukanal' and OUT.distance(Point(*(c0+u*30)))<OUT.distance(Point(*(c0-u*30))): u=-u
    v=np.array([-u[1],u[0]]); q=np.array(big.exterior.coords)-c0; 
    inn=big.buffer(-1.2); X,Z=np.meshgrid(np.arange(big.bounds[0],big.bounds[2],.8),np.arange(big.bounds[1],big.bounds[3],.8)); M=shapely.contains_xy(inn,X,Z); X,Z=X[M],Z[M]
    y=Yrel(s.surface(X,Z),X,Z); A_=lambda X,Z:(lambda a,b:np.stack([np.ones_like(a),a,a*a,a**3,b,b*a,b*b],1))(((X-c0[0])*u[0]+(Z-c0[1])*u[1])/30,((X-c0[0])*v[0]+(Z-c0[1])*v[1])/30)
    w=np.ones(len(X)); Am=A_(X,Z)
    for _ in range(12):
        co=np.linalg.lstsq(Am*w[:,None],y*w,rcond=None)[0]; r=y-Am@co; w=np.sqrt(np.where(r>0,.15,1)/(1+(r/.12)**2))
    parts=[[q_['l'],q_['u'],[r2(v_) for c in p.simplify(.04).exterior.coords[:-1] for v_ in c]] for q_ in G if q_['b']==b and q_['deck'] and q_['l']!='Überbauung' for p in polys(q_['g']) if p.area>.3]
    out['decks'].append(dict(id=b,o=[r2(c0[0]),r2(c0[1])],u=[round(float(u[0]),4),round(float(u[1]),4)],co=[round(float(k),4) for k in co],ring=[r2(v_) for c in big.simplify(.06).exterior.coords[:-1] for v_ in c],parts=parts,
       piers=[[r2(v_) for c in G_['g'].exterior.coords[:-1] for v_ in c] for G_ in G if G_['l']=='Brückenpfeiler' and G_['g'].distance(big)<2]))
    print('deck',b,'u',np.round(u,2),'long',np.round([(q@u).min(),(q@u).max()],1),'wide',np.round([(q@v).min(),(q@v).max()],1),'mid y %.2f resid %.2f'%(co[0],np.median(abs(r))),'piers',len(out['decks'][-1]['piers']),collections.Counter((p_[0],p_[1]) for p_ in parts))
# the end of the model beyond the map: a strip of ground, then a clean cut
beyond=region.difference(OUT)
cap=unary_union([beyond,DK.difference(OUT)]).buffer(2.4,join_style=2,mitre_limit=2).difference(region.buffer(-.04)).difference(OUT.buffer(-.05)).intersection(CLIP).difference(DK)
EX=Polygon([(662,396),(669,400),(677,395),(683.5,388),(692,379),(704,365),(701,352),(694,360),(684,374),(671,387),(664,393)]) if key=='wienfluss' else Polygon()  # the terrace with the pavilion on the right bank
cap=cap.union(EX.difference(region.buffer(-.04)).difference(OUT.buffer(-.05)))
cap=unary_union([p for p in polys(cap.buffer(-.15).buffer(.15)) if p.area>1.5]); out['cap']=[]
def gy(x,z): return np.clip(Yrel(nd.median_filter(dg,9)[np.clip(np.round((np.asarray(z)-gz[0,0])/R).astype(int),0,dg.shape[0]-1),np.clip(np.round((np.asarray(x)-gx[0,0])/R).astype(int),0,dg.shape[1]-1)],x,z),-9.5,.6)*1.0
gy0=gy
def gy(x,z): y=gy0(x,z); return np.where(shapely.contains_xy(EX.buffer(.3),np.asarray(x),np.asarray(z)),.2,y)
for p in polys(cap):
    out['cap'].append([dl0(q) for q in [np.array(dens(shapely.geometry.LinearRing(r).simplify(.08).coords,5)) for r in [p.exterior,*p.interiors]]])
hull=unary_union([OUT,region,cap.buffer(.02),DK.intersection(unary_union([OUT,region.buffer(3)]))]); hull=max(polys(hull),key=lambda p:p.area)
edge_=linemerge(shapely.geometry.LineString(hull.exterior.coords).difference(OUT.buffer(.15)))
out['side']=[]
for l in getattr(edge_,'geoms',[edge_]):
    if l.length<1: continue
    l=l.simplify(.08); k=max(1,round(l.length/.8)); P_=np.array([l.interpolate(i/k,normalized=True).coords[0] for i in range(k+1)])
    pp=[nearest_points(hull.buffer(-.7),Point(*q))[0] for q in P_]; hx=np.array([q.x for q in pp]); hz=np.array([q.y for q in pp]); y=gy(hx,hz)
    wet=shapely.distance(shapely.points(hx,hz),WA)<.05; y=np.where(wet,Yrel(val(np.array(wl),hx,hz),hx,hz,True)+.02,y)
    keep=[0]+[i for i in range(1,k) if abs(y[i]-y[i-1])>.06 or abs(y[i+1]-y[i])>.06 or i%8==0 or np.hypot(*(P_[i+1]-2*P_[i]+P_[i-1]))>.03]+[k]
    out['side'].append([v_ for i in keep for v_ in (P_[i][0],P_[i][1],y[i])])
out['face']=[]; fl=shapely.geometry.LineString(region.exterior.coords).difference(CLIP.boundary.buffer(.6)); fl=linemerge(fl) if fl.geom_type!='LineString' else fl
for l in getattr(fl,'geoms',[fl]):
    l=l.simplify(.05)
    if l.length<.5: continue
    q=np.array(l.segmentize(4).coords); hh=sam(hi,*q.T); y=np.clip(Yrel(hh,*q.T),-5,.22); y=np.where(shapely.contains_xy(DK.buffer(.4),*q.T),np.minimum(y,-.4),y)
    out['face'].append([v_ for a_,b_,c_ in zip(*q.T,y) for v_ in(a_,b_,c_)])
hullc=unary_union([OUT,region,cap]).buffer(.05)
for d_ in out['decks']:
    d_['parts']=[[l_,u_,[r2(v_) for c in p.exterior.coords[:-1] for v_ in c]] for l_,u_,r_ in d_['parts'] for p in polys(Polygon(np.array(r_).reshape(-1,2)).buffer(0).intersection(hullc)) if p.area>.3]
# GAPS: slivers that no polygon of the survey covers become paved ground at the height of what lies beside them
_poly=lambda r,n:Polygon(np.array(r).reshape(-1,n)[:,:2]).buffer(0)
_all=[Polygon(np.array(w_[0]).reshape(-1,2),[np.array(h).reshape(-1,2) for h in w_[1:]]).buffer(0) for w_ in out['water']]+[Polygon(np.array(f_[1]).reshape(-1,3)[:,:2],[np.array(h).reshape(-1,3)[:,:2] for h in f_[2:]]).buffer(0) for f_ in out['floors']]
_stp=[(_poly(q_[1:],2),q_[0]) for q_ in out['steps']]
_all+=[g for g,_ in _stp]+[_poly(w_[2],3) for w_ in out['walls']]+[_poly(d_['ring'],2) for d_ in out['decks']]
_m=region.difference(unary_union([g.buffer(.03) for g in _all])).buffer(-.1).buffer(.16,join_style=2).simplify(.05)
_pts=np.array([v for f_ in out['floors'] for v in np.array(f_[1]).reshape(-1,3)]+[(*g.centroid.coords[0],y_) for g,y_ in _stp]+[tuple(v_) for w_ in out['water'] for q_ in [np.array(w_[0]).reshape(-1,2)] for v_ in np.column_stack([q_,Yrel(val(np.array(wl),q_[:,0],q_[:,1]),q_[:,0],q_[:,1],True)])])
_n=0
for g in polys(_m):
    if g.area<.25: continue
    q=np.array(shapely.geometry.LinearRing(g.exterior.coords).segmentize(3).coords[:-1]); y=[]
    for a_ in q:
        d_=np.hypot(_pts[:,0]-a_[0],_pts[:,1]-a_[1]); k_=np.argsort(d_)[:3]; w_=1/(.1+d_[k_])**2; y.append(float((w_*_pts[k_,2]).sum()/w_.sum()))
    out['floors'].append(['paved',[r2(v_) for a_,b_ in zip(q,y) for v_ in (a_[0],a_[1],b_)]]); _n+=1
print('gaps filled',_n)
if key=='wienfluss': # bridges and trees hung over the bed when it was scanned
    for f_ in out['floors']:
        q=np.array(f_[1]).reshape(-1,3)
        if len(q)>250 and q[:,2].min()<-8.5:
            for i_,r_ in enumerate(f_[1:]):
                q=np.array(r_).reshape(-1,3); q[:,2]=np.minimum(q[:,2],Yrel(val(np.array(wl),q[:,0],q[:,1]),q[:,0],q[:,1],True)+.8); f_[i_+1]=[r2(v_) for v_ in q.ravel()]
cuts=region.intersection(OUT.buffer(2.5)).difference(unary_union([g for b,g in D.items() if b not in('5566767','5574434','5566781')]).buffer(.02)).buffer(.02).simplify(.06)
# Stubenbrücke lies wholly inside: a cut has no holes, so its street is drawn on to both banks and parts the region in two
for d_ in out['decks']:
    if d_['id']=='5567526': cuts=cuts.difference(unary_union([shapely.affinity.translate(_poly(d_['ring'],2),d_['u'][0]*k/4,d_['u'][1]*k/4) for k in range(-4,5)]))
out['cuts']=[[[r2(a),r2(b)] for a,b in p.exterior.coords[:-1]] for p in polys(cuts) if p.area>3]
out['region']=[[r2(a),r2(b)] for a,b in region.simplify(.1).exterior.coords[:-1]]
def dl(v,k):
    o=[];last=[0]*k
    for i,x_ in enumerate(v): j=round(x_*100); o.append(j-last[i%k]); last[i%k]=j
    return o
KI=['path','paved','green']; out['region']=dl([v for p_ in out['region'] for v in p_],2)
out['water']=[[dl(r,2) for r in w_] for w_ in out['water']]; out['floors']=[[KI.index(f_[0]),*[dl(r,3) for r in f_[1:]]] for f_ in out['floors']]
out['cap']=[[dl(r,3) for r in c_] for c_ in out['cap']]; out['side']=[dl(r,3) for r in out['side']]; out['face']=[dl(r,3) for r in out['face']]
out['steps']=[dl(q_,1)[:1]+dl(q_[1:],2) for q_ in out['steps']]; out['walls']=[[w_[0],w_[1],dl(w_[2],3),dl(w_[3],1)] for w_ in out['walls']]; out['rails']=[[r_[0],r_[2],dl(r_[1],3)] for r_ in out['rails']]; out['boats']=[[dl(b_[0],2),b_[1]] for b_ in out['boats']]
for d_ in out['decks']: d_['ring']=dl(d_['ring'],2); d_['parts']=[[p_[0],p_[1],dl(p_[2],2)] for p_ in d_['parts']]; d_['piers']=[dl(p_,2) for p_ in d_['piers']]
cuts_=out.pop('cuts'); json.dump(cuts_,open(f'{W}/cuts-{key}.json','w'),separators=(',',':'))
json.dump(out,open(f'{W}/{key}.json','w'),separators=(',',':'),ensure_ascii=False); out['cuts']=cuts_
import os; print(key,{k:len(v) for k,v in out.items()},os.path.getsize(f'{W}/{key}.json')//1024,'KB','water levels',out['level'][::6],'cuts pts',sum(len(c) for c in out['cuts']))
