"""Build the joined signed field in horizontal strips, then extract its zero set."""
import config as cfg
import cv2 as cv, numpy as np
from common import G
from scipy.interpolate import RBFInterpolator
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
step=cfg.step
width,height,low,high=cfg.volume
W,H,D=[int(t/step) for t in [width,height,high-low]]
V=np.full((H,W,D),-32,'f');Y,X=np.mgrid[:H,:W].astype('f')*step
Z=np.arange(D,dtype='f')*step+low


def layer(name,s,pts,k):
    p=np.array(s.split(),float).reshape(-1,2)/step
    x,y=np.maximum(p.min(0).astype(int)-12,0);b,c=np.minimum(p.max(0).astype(int)+13,(W,H))
    mask=np.zeros((c-y,b-x),'u1')
    cv.fillPoly(mask,[np.rint((p-[x,y])*16).astype('i')],1,shift=4)
    dist=lambda a:cv.distanceTransform(a,cv.DIST_L2,5)
    d=(dist(mask)-dist(1-mask))*step
    sig=cfg.rounding(name)
    d=G(d,sig/step)*.82
    pts=np.array(pts,float)
    sel=np.s_[y:c,x:b]
    uv=np.c_[X[sel].ravel(),Y[sel].ravel()]
    t=RBFInterpolator(pts[:,:2],pts[:,2:],kernel='linear',degree=0)(uv).reshape(*d.shape,2).astype('f')
    z,r=t.transpose(2,0,1);r=np.maximum(3,r)
    # adapt medial axes to the local widths, with a smooth crown
    a=G(np.maximum(d,0),max(1,sig*2/step))
    rad=np.maximum(.8*r,a+sig*1.4)
    q=(1-np.maximum(0,1-d/rad)**2)*r*r
    h=G(np.maximum(q,0),sig/step)
    q=np.minimum(q+np.clip(d/(sig*1.8),0,1)*(h-q),r*r)
    z=cfg.folds(name,X[sel],Y[sel],z)
    j0=max(0,np.searchsorted(Z,(z-r).min()-16));j1=min(D,np.searchsorted(Z,(z+r).max()+16))
    for i in range(j0,j1,24):
        j=min(j1,i+24)
        g=(q[:,:,None]-(Z[i:j]-z[:,:,None])**2)/(2*r[:,:,None])
        old=V[sel][:,:,i:j]
        old[:]=np.maximum(old,g)+.25/k*np.maximum(k-np.abs(old-g),0)**2


def sweep(rows,k):
    for a,b in zip(np.array(rows[:-1],float),np.array(rows[1:],float)):
        l=np.maximum(0,((np.minimum(a,b)[:3]-np.maximum(a[3],b[3])-k+[0,0,-low])/step).astype(int))
        h=((np.maximum(a,b)[:3]+np.maximum(a[3],b[3])+k+[0,0,-low])/step).astype(int)+1
        h=np.minimum(h,[W,H,D])
        ix=np.s_[l[1]:h[1],l[0]:h[0],l[2]:h[2]]
        y,x,z=np.mgrid[ix].astype('f')*step
        x-=a[0];y-=a[1];z-=a[2]-low
        dx,dy,dz,r=b-a
        t=np.clip((x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz),0,1)
        g=a[3]+r*t-np.sqrt((x-t*dx)**2+(y-t*dy)**2+(z-t*dz)**2)
        old=V[ix]
        old[:]=np.maximum(old,g)+.25/k*np.maximum(k-np.abs(old-g),0)**2
cfg.trace(layer,sweep)
print('volume',V.shape,flush=True)
V=ndi.gaussian_filter(V,.72,output=V)
v,f,n,val=marching_cubes(V,.021,allow_degenerate=False);del V,n,val
v=v[:,[1,0,2]]*step+[0,0,low]
if hasattr(cfg, 'register'):
    v=cfg.register(v)
print(len(f),flush=True)
np.savez('base.npz',v=v,f=f)
