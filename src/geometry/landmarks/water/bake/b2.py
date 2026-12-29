import sys; from b1 import *
from PIL import Image,ImageDraw
key=sys.argv[1]
OUT=Polygon(json.load(open('/home/schani/Work/tiny-vienna/src/outline.json')))
R=.5
# where each landmark lies (clip) and what counts as low ground there (metres over Wiener Null, below the terrain)
CLIP={'donaukanal':Polygon([(-52,-1372),(-18.7,-1399),(48,-1473),(130,-1440),(300,-1230),(460,-880),(560,-775),(700,-735),(900,-715),(1118,-745),(1118,-604),(1104.2,-586.2),(1071.4,-590.6),(1060,-588),(900,-590),(700,-600),(500,-650),(398,-767),(372,-795),(338,-845),(296,-905),(100,-1210),(-30,-1345)]),
      'wienfluss':Polygon([(1071.4,-590.6),(1104.2,-586.2),(1125,-560),(1118,-420),(1090,-300),(1020,-190),(900,60),(800,250),(700,390),(655,402),(625,395),(625,350),(760,170),(850,30),(950,-170),(1030,-400),(1050,-560)])}[key]
x0,z0,x1,z1=[int(v) for v in CLIP.bounds]; x0-=6;z0-=6;x1+=7;z1+=7
NX,NZ=int((x1-x0)/R),int((z1-z0)/R)
gx,gz=np.meshgrid(x0+(np.arange(NX)+.5)*R,z0+(np.arange(NZ)+.5)*R)
def ras(geoms,vals=None):
    im=Image.new('I',(NX,NZ),0); d=ImageDraw.Draw(im)
    for n,g in enumerate(geoms):
        for p in getattr(g,'geoms',[g]):
            if p.geom_type!='Polygon' or p.is_empty: continue
            d.polygon([((x-x0)/R-.5,(z-z0)/R-.5) for x,z in p.exterior.coords],fill=int(vals[n]) if vals else 1)
            for h in p.interiors: d.polygon([((x-x0)/R-.5,(z-z0)/R-.5) for x,z in h.coords],fill=0)
    return np.array(im)
dg=np.asarray(s.ground(gx,gz)); te=T(gx,gz); inside=ras([CLIP])>0
low=(dg<4.8 if key=='donaukanal' else dg<te-1.2)&inside
lab,n=nd.label(low); size=np.bincount(lab.ravel()); size[0]=0
low=size[lab]>4000
near=[q for q in G if q['g'].intersects(CLIP)]
def share(g):
    m=ras([g])>0; return (low&m).sum()/max(1,m.sum())
def rshare(g):
    a,b,c,d=g.bounds; i0,i1=max(0,int((a-x0)/R)),min(NX,int((c-x0)/R)+1); j0,j1=max(0,int((b-z0)/R)),min(NZ,int((d-z0)/R)+1)
    if i1<=i0 or j1<=j0: return 0
    m=shapely.contains_xy(g,gx[j0:j1,i0:i1],gz[j0:j1,i0:i1])
    return (low[j0:j1,i0:i1]&m).sum()/m.sum() if m.any() else float(low[(j0+j1)//2,(i0+i1)//2])
lowpoly=None
def vector(mask):
    # mask to polygon through runs
    bs=[]
    for j in range(mask.shape[0]):
        d=np.flatnonzero(np.diff(np.r_[0,mask[j].astype(np.int8),0]))
        for a,b in zip(d[::2],d[1::2]): bs.append(box(x0+a*R,z0+j*R-.001,x0+b*R,z0+(j+1)*R+.001))
    return unary_union(bs)
lowpoly=vector(low).buffer(1.2).buffer(-1.2).simplify(.45)
RING=Polygon([(650,362.5),(645.5,366.5),(640,374),(641,383),(645.5,389),(648,393),(654,393.5),(660,394.3),(665,393.5),(671,386.5),(675,382.5),(671,379),(662,389.5),(655.5,388),(650,385),(647.4,381),(646.6,376.5),(651,369),(653.5,364)]).buffer(.4) if key=='wienfluss' else Polygon()
lowpoly=lowpoly.union(RING).buffer(.05)
kind={25:'path',23:'path',21:'path',22:'path',24:'path',26:'path',27:'path',28:'path',33:'path',39:'path',59:'paved',60:'paved',61:'paved',84:'paved',16:'paved',31:'paved',86:'paved',58:'green',53:'green',69:'green',52:'paved',11:'paved',71:'wall',73:'wall',74:'step',41:'water'}
water=[];floor=[];steps=[];walls=[]
for q in near:
    k=kind.get(q['u'],'paved'); g=q['g'].intersection(CLIP)
    if g.is_empty: continue
    if q['l']=='Mauer' and q['deck']: continue   # parapets of bridges
    sh=rshare(g)
    if k in('path','paved','green') and not q['deck'] and g.intersection(RING).area>.55*g.area: sh=1
    if k=='water':
        if sh>.3: water.append(g)
    elif k in('wall','step'):
        if sh>.25 or g.distance(lowpoly)<.7: (walls if k=='wall' else steps).append(g)
    elif sh>.75: floor.append((k,g))
    elif sh>.02:
        c=g.intersection(lowpoly)
        if c.area>1.5: floor.append((k,c))
WA=unary_union([g.buffer(.03,join_style=2) for g in water]).buffer(-.03,join_style=2)
ST=unary_union([g.buffer(.02) for g in steps]); WL=unary_union([g.buffer(.02) for g in walls])
FL={}
for k in('path','paved','green'):
    l=[g.buffer(.03,join_style=2) for kk,g in floor if kk==k]
    u=unary_union(l).buffer(-.03,join_style=2) if l else Polygon()
    FL[k]=u
allf=unary_union([u.buffer(.02) for u in FL.values()])
if __name__=='__main__':
    print(key,'water',round(WA.area),'floors',{k:round(u.area) for k,u in FL.items()},'steps',len(steps),'walls',len(walls),'low',round(lowpoly.area), 'left over',round(lowpoly.difference(unary_union([WA.buffer(.05),allf.buffer(.05),ST.buffer(.05),WL.buffer(.05)])).area))
    k=2 if key=='donaukanal' else 2.2
    im=Image.new('RGB',(int((x1-x0)*k),int((z1-z0)*k)),'white'); d=ImageDraw.Draw(im)
    def dr(g,c):
        for p in getattr(g,'geoms',[g]):
            if p.geom_type=='Polygon' and not p.is_empty:
                d.polygon([((x-x0)*k,(z-z0)*k) for x,z in p.exterior.coords],fill=c)
                for h in p.interiors: d.polygon([((x-x0)*k,(z-z0)*k) for x,z in h.coords],fill='white')
    dr(lowpoly,(255,0,255)); dr(WA,(60,120,220)); dr(FL['path'],(200,200,190)); dr(FL['paved'],(230,190,150)); dr(FL['green'],(120,170,90)); dr(ST,(255,120,0)); dr(WL,(0,0,0))
    d.line([((x-x0)*k,(z-z0)*k) for x,z in OUT.exterior.coords],fill=(255,0,0),width=2)
    im.save(f'{W}/pics/b2_{key}.png'); print(im.size)
