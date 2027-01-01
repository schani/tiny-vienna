"""Screened Poisson integration in the front and oblique camera frames."""
import config as cfg
import cv2 as cv, numpy as np
from common import normal,unit,render,show,project,clip,G
from topology import refine
from scipy.fft import dctn,idctn
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components


def biggest(v,f):
    g=coo_matrix((np.ones(f.size,'u1'),(f.ravel(),np.roll(f,1,axis=1).ravel())),(len(v),len(v)))
    num,ids=connected_components(g,directed=False)
    counts=np.bincount(ids);print(num,sorted(counts)[-8:])
    keep=ids==np.argmax(counts)
    return v[keep],(np.cumsum(keep)-1)[f[keep[f[:,0]]]].astype('i')


def solve(a,b,w,scale):
    def slope(n):return n[:,:,:2]/np.maximum(.29,n[:,:,2:])*[1,1]
    dx,dy=(np.clip(slope(a)-slope(b),-2,2)*w[:,:,None]).transpose(2,0,1)
    dx=(dx+np.roll(dx,-1,1))/2;dy=(dy+np.roll(dy,-1,0))/2
    rhs=np.roll(dx,1,1)-dx+np.roll(dy,1,0)-dy
    eig=lambda n:2-2*np.cos(np.pi*np.arange(n)/n)
    return idctn(dctn(rhs,norm='ortho')/(scale**2+eig(len(w))[:,None]+eig(w.shape[1])[None,:]),norm='ortho').astype('f')
a=np.load('base.npz');v,f=biggest(a['v'],a['f'][:,::-1].copy())

v,f=refine(v,f)
n=normal(v*[1,-1,1],f);o=render(v,f,n,n,cfg.width,cfg.height);d=o[:,:,0]
prior=unit(o[:,:,1:4])*[-1,1,1]
Y,X=np.mgrid[:cfg.height,:cfg.width].astype('f')


def read(a,x=X,y=Y):return cv.remap(a,x.astype('f'),y.astype('f'),cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)
for name,(x,y,w) in cfg.boxes.items():
    q=np.load('pilot/'+name+'-normal.npy')
    u=(X-x)/w;t=(Y-y)/w
    b=read(q,u*len(q)-.5,t*len(q)-.5)
    if name=='all':est=b
    else:
        mix=clip(np.minimum(np.minimum(u,1-u),np.minimum(t,1-t))*7)[:,:,None]
        est=est*(1-mix)+b*mix
est=unit(est)
mask=clip((prior[:,:,2]-.05)*2.3)*(d>-9999)
if getattr(cfg, 'left_margin', 0):
    mask*=clip((X-cfg.left_margin)/9)
change=solve(est,prior,mask,.046)
image=cv.imread('full.jpg',0).astype('f')
high=G(image,.75)-G(image,4)
change=G(change,.66)+.044*high


def sample(q,v=v):
    return np.concatenate([read(q,p[:,0,None],p[:,1,None])[:,0] for p in np.array_split(v,len(v)//24000+1)])
depth=sample(cv.dilate(d,np.ones((3,3),'u1')))
weight=clip(1-np.maximum(0,depth-v[:,2]-2)/22)*clip((n[:,2]+.15)*1.7)
head=cfg.reserve(v)
shift=sample(change)*weight*(1-.69*clip(head*1.65))
v[:,2]+=shift
# secondary registered stereo view, camera-facing displacement constrained to head and hands


def secondary(v):
    p,R=project(v)
    n=normal(p*[1,-1,1],f)
    for name,(x,y,w) in cfg.secondary.items():
        q=np.load('pilot/'+name+'-normal.npy')
        pic=cv.resize(cv.imread('pilot/'+name+'.png',0).astype('f'),(len(q),len(q)))
        # Camera projection -> close crop. align the separate head observations
        ratio=len(q)/w
        uv=(p-[x,y,0])*ratio
        if uv[:,2].min() < -9998: uv[:,2]-=uv[:,2].mean()
        o=render(uv,f,n,n,len(q),len(q))
        prior=unit(o[:,:,1:4])*[-1,1,1]
        mask=clip((prior[:,:,2]-.08)*2.2)*(o[:,:,0]>-14000)
        detail=solve(q,prior,mask,.018)
        detail=G(detail,1.15)*.93+.044*(G(pic,1)-G(pic,6))
        grid=np.stack(np.mgrid[:len(q),:len(q)][::-1],2)/ratio*2
        detail+=cfg.accents(name,grid)*ratio
        depth=sample(cv.dilate(o[:,:,0],np.ones((3,3),'u1')),uv)
        weight=clip(1-np.maximum(0,depth-uv[:,2]-4)/(21*ratio))*clip((n[:,2]+.14)*1.75)
        weight*=clip(np.min(np.minimum(uv[:,:2],len(q)-uv[:,:2]),axis=1)/45)
        offset=sample(detail,uv)*weight/ratio
        print(name,'change',offset.min(),offset.max(),(weight>.5).sum())
        edge=coo_matrix((np.ones(f.size,'f'),(f.ravel(),np.roll(f,1,axis=1).ravel())),shape=(len(v),len(v))).tocsr()
        counts=np.maximum(1,np.ravel(edge.sum(axis=1)))
        for i in range(4):offset=.42*offset+.58*(edge@offset)/counts
        v+=offset[:,None]*R[2]*1.28
    return v
if cfg.secondary and not getattr(cfg, 'separate_heads', False):v=secondary(v)
cfg.finish(v,f)
v=v.astype('f')
np.savez('posed.npz',v=v,f=f)
show(v,f,'fit',size=.95)
