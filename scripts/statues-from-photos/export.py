"""Weather, simplify and encode both levels for the sculpture baker."""
import config as cfg
import numpy as np, cv2 as cv
from common import normal,render,show,project,G,clip
from topology import repair, snap
import fast_simplification as fs,gzip,struct
from scipy.ndimage import maximum_filter
from scipy.sparse import coo_matrix,diags
from scipy.spatial import cKDTree


def encode(v,f,col):
    if np.max(abs(v))>=8.19:raise ValueError("Outside 16-bit scan range; use TALL")
    n=normal(v,f)
    print(len(f),np.round(v.min(0),3),np.round(v.max(0),3),np.percentile(col,[0,10,50,90,100]))
    return struct.pack('<II',len(v),f.size)+np.rint(v*4000).astype('<i2').tobytes()+np.rint(n*127).astype('i1').tobytes()+np.clip(col,0,255).astype('u1').tobytes()+f.astype('<u4').tobytes()


def weather(v,f):
    n=normal(v*[1,-1,1],f)
    x,y,z=v.T
    # depth visibility in the main photo
    o=render(v,f,n,n,cfg.width,cfg.height)
    def sample(a):return np.concatenate([cv.remap(a,t[:,0,None].astype('f'),t[:,1,None].astype('f'),cv.INTER_LINEAR)[:,0] for t in np.array_split(v,4)])
    depth=sample(cv.dilate(o[:,:,0],np.ones((3,3),'u1')))
    weight=clip(1-np.maximum(0,depth-z-1.5)/12)*clip((n[:,2]+.08)*1.8)
    im=cv.imread('full.jpg',0).astype('f')
    residual=sample(.48*(G(im,.7)-G(im,7))+.22*(G(im,2)-G(im,30)))*weight
    # Use the co-registered oblique image for faces so the recessed eyes and mouth stay aligned
    if cfg.secondary:
        p,_=project(v)
        n2=normal(p*[1,-1,1],f)
    for name,(u,w,s) in cfg.secondary.items():
        b=2*(p-[u,w,0])
        def look(a):return np.concatenate([cv.remap(a,t[:,0,None].astype('f'),t[:,1,None].astype('f'),cv.INTER_LINEAR)[:,0] for t in np.array_split(b,4)])
        pic=cv.imread('pilot/'+name+'.png',0).astype('f')
        o2=render(b,f,n2,n2,2*s,2*s)
        depth2=look(cv.dilate(o2[:,:,0],np.ones((3,3),'u1')))
        visible=clip(1-np.maximum(0,depth2-b[:,2]-3)/14)*clip((n2[:,2]+.1)*1.8)
        mix=clip(np.min(np.minimum(b[:,:2],2*s-b[:,:2]),axis=1)/43)*visible
        residual=residual*(1-mix)+mix*look(.85*(G(pic,.62)-G(pic,6))+.33*(G(pic,2)-G(pic,22)))
    I=np.rint((v[:,[0,2]]-v[:,[0,2]].min(0))/4).astype(int)
    height=np.full(I.max(0)+1,-1e4)
    np.maximum.at(height,tuple(I.T),-y)
    sky=maximum_filter(height,size=3)[tuple(I.T)]+y
    rain=np.exp(-np.maximum(sky-6,0)/12)*clip(.35+.75*n[:,1])
    a,b=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]).T
    a,b=np.r_[a,b],np.r_[b,a]
    delta=v[b]-v[a];d=np.linalg.norm(delta,axis=1)
    def matrix(w):
        M=coo_matrix((w,(b,a)),shape=(len(v),len(v))).tocsr()
        return M@diags(1/(np.asarray(M.sum(axis=0)).ravel()+1.e-5))
    flow=matrix(clip(delta[:,1]/(d+1e-7))**5)@diags(.94*np.exp(-.86*np.maximum(-n[:,1]-.18,0)))
    blur=matrix(np.exp(-d/6)).T
    wet=rain
    for _ in range(25):wet=rain+flow@wet
    wash=clip(.75*rain+.51*np.log1p(.4*wet+.6*(blur@wet)))
    # deposit in sheltered crevices
    curvature=np.sum((blur@v-v)*n*[1,-1,1],1)
    trap=clip(.15-.38*n[:,1]+.42*curvature)
    shade=(1-wash)*(.5*trap+.5*(blur@trap))
    # A pale washed crust. Retain darker cuts in the face and hands, but
    # avoid imposing the photographer's cast shadows on broad sunlit areas.
    detail=clip(cfg.reserve(v)*1.5)
    contrast=(.48+.45*detail)*np.clip(residual,-65,22)
    c=np.array([231.,223.,208.])-shade[:,None]*[52,57,59]+wash[:,None]*[10,13,19]+contrast[:,None]
    return c
a=np.load('posed.npz');v=a['v'];f=a['f']


def radial(v,c,r,g,undo=False):
    a=v-c;distance=np.linalg.norm(a,axis=1)
    if undo:
        grid=np.arange(0,1800,.1)
        fac=np.interp(distance,grid*(1+g*np.exp(-(grid/r)**2)),1/(1+g*np.exp(-(grid/r)**2)))
    else:fac=1+g*np.exp(-(distance/r)**2)
    return (v+a*(fac[:,None]-1)).astype('f')
zones=cfg.zones
for zone in zones:v=radial(v,*zone)
v,f=fs.simplify(v.copy(),f.copy(),target_count=cfg.near,agg=5.8)
for zone in zones[::-1]:v=radial(v,*zone,True)

v,f=repair(v,f)
if getattr(cfg, "separate_heads", False):
    from join import join
    v,f=join(v,f,cfg.separate_heads,radial)
print('reduced',len(f))
col=weather(v,f)
show(v,f,'out',col,size=1)
p=cfg.place(v)
if getattr(cfg, 'separate_heads', False):
    lookup = cKDTree(p)
    p,f = snap(p,f)
    col = col[lookup.query(p)[1]]
near=encode(p,f,col)
far,idx=fs.simplify(p.copy()*200,f.copy(),target_count=cfg.far,agg=7)
far/=200
print("raw far",len(idx),far.min(0),far.max(0))
far,idx=repair(far,idx)
if getattr(cfg, 'separate_heads', False):
    far,idx = snap(far,idx)
c=col[cKDTree(p).query(far,k=4)[1]].mean(1)
open('pair.gz','wb').write(gzip.compress(near+encode(far,idx,c),mtime=0))
