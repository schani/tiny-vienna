import ctypes as ct,numpy as np,cv2 as cv
from scipy.spatial.transform import Rotation
cv.setNumThreads(2)


def unit(v):return v/np.maximum(1e-10,np.linalg.norm(v,axis=-1,keepdims=True))


def normal(v,f):
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    return unit(np.stack([np.bincount(f.ravel(),weights=np.repeat(q,3),minlength=len(v)) for q in n.T],1))


def render(p,f,n,col,w,h):
    a=np.ascontiguousarray(np.c_[p,n,col],dtype='f');f=np.ascontiguousarray(f,dtype='i')
    o=np.zeros((h,w,7),'f');o[:,:,0]=-1e4
    ct.CDLL('./draw.so').draw(w,h,ct.c_void_p(a.ctypes.data),ct.c_void_p(f.ctypes.data),len(f),ct.c_void_p(o.ctypes.data))
    return o
clip=lambda t:np.clip(t,0,1)
G=lambda x,r:cv.GaussianBlur(x,(0,0),r)


def show(v,f,prefix,col=None,views=[(0,0),(-50,20),(50,20)],size=1):
    from config import preview
    (cx,cy,cz),(width,height)=preview
    v=v*[1,-1,1];n=normal(v,f)
    if col is None:col=np.ones_like(v)*[194,187,177]
    for i,(az,el) in enumerate(views):
        r=Rotation.from_euler('yx',[az,-el],degrees=True).as_matrix()
        p=(v-[cx,-cy,cz])@r.T
        o=render(p*[size,-size,size]+[width*size/2,height*size/2,0],f,n@r.T,col,int(width*size),int(height*size))
        d=o[:,:,0];nn=unit(o[:,:,1:4])
        l=.54+.43*(nn@[-.55,.75,.36])+.10*nn[:,:,2]
        for step in (5,14,40):
            for a in np.arange(0,6,1):
                sh=np.roll(d,(int(size*step*np.sin(a)),int(size*step*np.cos(a))),(0,1))
                l-=np.clip((sh-d)/step-.42,0,1)*.034
        im=o[:,:,4:]*np.maximum(.16,l[:,:,None]);im[d<=-9999]=[61,57,55]
        cv.imwrite(prefix+str(i)+'.jpg',np.clip(im[:,:,::-1],0,255).astype('u1'))



def project(v):
    import config as cfg
    z=v[:,2]
    pose=cfg.pose
    R=Rotation.from_euler('xyz',pose[:3],degrees=True).as_matrix()
    u=np.c_[(v[:,:2]-cfg.centre)*(1-z[:,None]/cfg.focal),z]@R.T+pose[3:6]
    return np.c_[u[:,:2]*pose[6]/-u[:,2,None]+cfg.cameras[0][0],u[:,2]],R
