# step 3: heights and the file for the model
import sys; from b2 import *
# ---------------------------------------------------------------- the level street that the model stands on
osm=json.load(open(W+'/osm.json'))
ln=[o for k in('canal','wien') for o in osm[k] if o['id']==('28281701' if key=='donaukanal' else '8078884')][0]['p']
line=LineString(ln).intersection(CLIP)
if line.geom_type!='LineString': line=max(line.geoms,key=lambda g:g.length)
n=round(line.length/25); axis=np.array([line.interpolate(i/n,normalized=True).coords[0] for i in range(n+1)])
allg=unary_union([WA.buffer(.05),allf.buffer(.05),ST.buffer(.05),WL.intersection(lowpoly.buffer(1.2)).buffer(.05),lowpoly])
holes=lambda g,a: unary_union([Polygon(p.exterior,[h for h in p.interiors if Polygon(h).area>a]) for p in getattr(g,'geoms',[g])])
region=holes(allg,60).buffer(-.05)
region=max(getattr(region,'geoms',[region]),key=lambda g:g.area)
border=region.boundary.intersection(OUT.buffer(-2))
from shapely.ops import nearest_points
samp=[]
for i,(x,z) in enumerate(axis):
    p=nearest_points(border,Point(x,z))[0]; row=[(p.x,p.y)]
    if key=='wienfluss':
        t=axis[min(i+1,n)]-axis[max(i-1,0)]; t/=np.hypot(*t); side=(p.x-x)*-t[1]+(p.y-z)*t[0]
        far=border.intersection(Polygon([(x+a*t[0]*30+b*-t[1]*-np.sign(side)*60,z+a*t[1]*30+b*t[0]*-np.sign(side)*60) for a,b in((-1,0),(1,0),(1,1),(-1,1))]))
        if not far.is_empty: q=nearest_points(far,Point(x,z))[0]; row.append((q.x,q.y))
    samp.append(row)
def smooth(v):
    v=np.array(v,float)
    for _ in range(3): v=np.r_[(3*v[0]+v[1])/4,(v[:-2]+2*v[1:-1]+v[2:])/4,(v[-2]+3*v[-1])/4]
    return v
Tb=smooth([np.mean([T(*p) for p in r]) for r in samp])
seg=axis[1:]-axis[:-1]; L2=(seg**2).sum(1)
def along(x,z):
    x=np.atleast_1d(np.asarray(x,float)); z=np.atleast_1d(np.asarray(z,float))
    dx=x[:,None]-axis[None,:-1,0]; dz=z[:,None]-axis[None,:-1,1]
    t=np.clip((dx*seg[:,0]+dz*seg[:,1])/L2,0,1); d=(dx-t*seg[:,0])**2+(dz-t*seg[:,1])**2
    i=d.argmin(1); return i+t[np.arange(len(i)),i]
def val(v,x,z): a=along(x,z); i=np.minimum(a.astype(int),len(v)-2); f=a-i; return v[i]*(1-f)+v[i+1]*f
outb=OUT.boundary
def nearf(x,z):  # 1 on the map, 0 from 14 m outside
    x=np.atleast_1d(x); z=np.atleast_1d(z); P_=shapely.points(x,z); d=shapely.distance(P_,outb); d=np.where(shapely.contains_xy(OUT,x,z),d,-d)
    return np.clip((d+14)/10,0,1)
ss=lambda a: (lambda t:t*t*(3-2*t))(np.clip(a,0,1))
def Yrel(Y,x,z,pure=False):
    """height over Wiener Null to height in the model, where the street is level at 0.2"""
    x=np.atleast_1d(np.asarray(x,float)); z=np.atleast_1d(np.asarray(z,float)); Y=np.broadcast_to(np.asarray(Y,float),x.shape)
    b=val(Tb,x,z); y=.2+Y-b
    if pure: return y
    k=ss((y+4)/3.7)*nearf(x,z); return .2+Y-(k*T(x,z)+(1-k)*b)
# ---------------------------------------------------------------- water level: from the ground model, falling downstream
if key=='donaukanal': wl=[float(np.median(dg[(ras([WA])>0)&(np.hypot(gx-x,gz-z)<14)])) for x,z in axis]
else:
    wm=ras([WA])>0; wl=[float(np.median(dg[wm&(np.hypot(gx-x,gz-z)<9)])) if (wm&(np.hypot(gx-x,gz-z)<9)).any() else np.nan for x,z in axis]
    wl=list(np.interp(range(len(wl)),np.flatnonzero(~np.isnan(wl)),np.array(wl)[~np.isnan(wl)]))
if key=='donaukanal' and axis[0][0]>axis[-1][0]: raise SystemExit('axis runs upstream')
wl=np.minimum.accumulate(wl); wl=smooth(wl) if key=='donaukanal' else wl
# ---------------------------------------------------------------- terraces: smoothed ground within each piece of floor
polys=lambda g:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>.02]
def field(g,sig):
    """smoothed ground, taken only from well inside g"""
    a,b,c,d=g.bounds; m=8
    i0,i1=max(0,int((a-x0)/R)-m),min(NX,int((c-x0)/R)+m); j0,j1=max(0,int((b-z0)/R)-m),min(NZ,int((d-z0)/R)+m)
    X,Z,D=gx[j0:j1,i0:i1],gz[j0:j1,i0:i1],dg[j0:j1,i0:i1]
    for e in(1.1,.6,.25,0,-.6):
        q=g.buffer(-e) if e else g
        if q.is_empty: continue
        M=shapely.contains_xy(q,X,Z)
        if M.sum()>=3: break
    else: M=np.ones(X.shape,bool)
    out=np.zeros(X.shape); wt=np.zeros(X.shape)
    for sg,k in((sig,1),(sig*4,1e-3),(sig*16,1e-6)):
        w=nd.gaussian_filter(M.astype(float),sg/R,truncate=3); v=nd.gaussian_filter(np.where(M,D,0.),sg/R,truncate=3); out+=k*v; wt+=k*w
    F_=np.where(wt>1e-12,out/np.maximum(wt,1e-12),np.median(D[M]))
    return lambda x,z: nd.map_coordinates(F_,[(np.asarray(z)-gz[j0,i0])/R,(np.asarray(x)-gx[j0,i0])/R],order=1,mode='nearest')
def dens(r,step):
    r=np.asarray(r)[:-1]; o=[]
    for i,p in enumerate(r):
        q=r[(i+1)%len(r)]; k=max(1,int(np.ceil(np.hypot(*(q-p))/step)))
        o+= [tuple(p+(q-p)*j/k) for j in range(k)]
    return o
