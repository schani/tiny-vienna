"""fuse.py name [look] : lays the mesh of <name>-c.ply onto its photograph and carves into it what the depth network and the light on the stone show -> <name>-f.ply"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import sys,numpy as np,cv2,trimesh,time
from scipy.ndimage import gaussian_filter as G,binary_erosion,binary_dilation,distance_transform_edt as edt,map_coordinates as mc
from scipy.optimize import minimize
n=sys.argv[1]; N=1536; t0=time.time(); say=lambda *a:print(round(time.time()-t0,1),*a,flush=True)
head=n.endswith('-h'); whole=n.removesuffix('-h'); mesh=trimesh.load(f'out/{whole}-c.ply',process=False); V=np.array(mesh.vertices); 
photo=cv2.imread(f'cut/{n}.png'); mask=cv2.resize((photo.min(2)<250).astype('u1')*255,(N,N),interpolation=cv2.INTER_AREA)>127; mask=cv2.morphologyEx(mask.astype('u1'),cv2.MORPH_CLOSE,np.ones((7,7)))>0
def cam(q,P):
    ya,pi,ro,s,tx,ty,k=q; c,s_=np.cos(ya),np.sin(ya); X=P[:,0]*c-P[:,2]*s_; Z=P[:,2]*c+P[:,0]*s_; Y=P[:,1]; c,s_=np.cos(pi),np.sin(pi); Y,Z=Y*c-Z*s_,Z*c+Y*s_; c,s_=np.cos(ro),np.sin(ro); X,Y=X*c-Y*s_,Y*c+X*s_
    w=s/(1-k*Z); return np.stack([.5+X*w+tx,.5-Y*w+ty,Z],1)
sm=256; rng=np.random.default_rng(0); sub=V[rng.choice(len(V),min(len(V),90000),replace=False)]; small=cv2.resize(mask.astype('f4'),(sm,sm),interpolation=cv2.INTER_AREA)
def sil(q):
    p=cam(q,sub)*sm; i=np.clip(p[:,0].astype(int),0,sm-1); j=np.clip(p[:,1].astype(int),0,sm-1); m=np.zeros((sm,sm),'u1'); m[j,i]=1; return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),'u1'))
edge=edt(small<.5)+edt(small>=.5)
def loss(q):
    m=sil(q); d=(m>0)!=(small>.5); return (d*np.minimum(edge,12)).sum()/small.sum()+.3*(q[0]**2+q[1]**2)+.5*q[2]**2+.02*(q[6]-.35)**2
if head:
    # the close picture looks through the camera of the whole one
    q=np.load(f'out/{whole}-lay.npz')['q'].copy(); A_,B_=np.load(f'cut/{whole}-M.npy'),np.load(f'cut/{n}-M.npy'); r=B_[0,0]/A_[0,0]; q[4]=r*(.5+q[4])-r*A_[0,2]/1024+B_[0,2]/1024-.5; q[5]=r*(.5+q[5])-r*A_[1,2]/1024+B_[1,2]/1024-.5; q[3]*=r; best=(0,q)
else:
    q=np.array([0,0,0,.48,0,0,.35]); best=(loss(q),q); st=np.array([.12,.12,.03,.02,.02,.02,.15])
    for it in range(900):
        p=best[1]+rng.normal(size=7)*st*(.05+.95*(1-it/900))*(rng.random(7)<.6); l=loss(p)
        if l<best[0]: best=(l,p)
    q=best[1]; 
m=sil(q); say('camera',np.round(q,3),'loss %.3f'%best[0],'IoU %.3f'%((m>0)&(small>.5)).__array__().sum().__truediv__(((m>0)|(small>.5)).sum()))
def depth(P,F):
    """depth picture (towards the viewer) of a mesh, triangle by triangle through samples"""
    p=cam(q,P); seen=((p[:,:2]>-.02)&(p[:,:2]<1.02)).all(1); F=F[seen[F].any(1)]; a=p[F]; e=a[:,1,:2]-a[:,0,:2]; g=a[:,2,:2]-a[:,0,:2]; ar=np.abs(e[:,0]*g[:,1]-e[:,1]*g[:,0])*N*N/2; k=np.clip(np.ceil(ar*(2.5 if head else 4)),1,160 if head else 60).astype(int); f=np.repeat(np.arange(len(F)),k); r=rng.random((len(f),2)); s=r.sum(1)>1; r[s]=1-r[s]; w=np.c_[1-r.sum(1),r]; x=(a[f]*w[...,None]).sum(1)
    i=(x[:,0]*N).astype(int); j=(x[:,1]*N).astype(int); ok=(i>=0)&(i<N)&(j>=0)&(j<N); z=np.full(N*N,-9.); np.maximum.at(z,j[ok]*N+i[ok],x[ok,2]); return z.reshape(N,N),p
z,p=depth(V,mesh.faces)
if head:
    # gaps between the samples
    from scipy.ndimage import grey_closing; z=grey_closing(z,size=(9,9))
have=z>-5; z=np.where(have,z,np.nan)
def fill(a,ok): i=edt(~ok,return_distances=False,return_indices=True); return a[tuple(i)]
zf=fill(np.nan_to_num(z,nan=0.),have); inside=cv2.morphologyEx(have.astype('u1'),cv2.MORPH_CLOSE,np.ones((5,5)))>0; zf=cv2.medianBlur(zf.astype('f4'),5)
# what the network saw, into the same frame; fine pieces over coarse ones, each brought to the scale of the whole
D=np.load(f'out/{n}-depth.npz'); M=np.load(f'cut/{n}-M.npy')*(N/1024); yy,xx=np.mgrid[0:N,0:N]; A=cv2.invertAffineTransform(M); PX=A[0,0]*xx+A[0,1]*yy+A[0,2]; PY=A[1,0]*xx+A[1,1]*yy+A[1,2]
def lay(tag):
    a,b,c,d=D[tag+'-box']; g=D[tag]; u=(PX-a)/(b-a)*g.shape[1]-.5; v=(PY-c)/(d-c)*g.shape[0]-.5; ok=(u>4)&(v>4)&(u<g.shape[1]-5)&(v<g.shape[0]-5); w=np.clip(np.minimum(np.minimum(u,g.shape[1]-u),np.minimum(v,g.shape[0]-v))/40-.1,0,1)*ok; return cv2.remap(g,u.astype('f4'),v.astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),w
base,_=lay('all'); body=mask&inside; body=binary_erosion(body,iterations=6)
def fit(x,y,ok,it=8):
    w=ok.copy()
    for _ in range(it):
        a=np.polyfit(x[w],y[w],1); r=np.abs(y-np.polyval(a,x)); w=ok&(r<2*np.median(r[w])+1e-6)
    return a
# relative depth: the nearer the smaller
c=fit(base,zf,body); say('scale of the depth',c,'spread',np.std((zf-np.polyval(c,base))[body])); net=np.polyval(c,base)
gx,gy=[np.zeros((N,N)) for _ in range(2)]; ww=np.full((N,N),.15); 
def grad(a): return np.diff(a,axis=1,append=a[:,-1:]),np.diff(a,axis=0,append=a[-1:])
gx,gy=[g*.15 for g in grad(net)]
for t in [k for k in D.files if not k.endswith('-box') and k!='all']:
    g,w=lay(t); ok=body&(w>.3)
    if ok.sum()<500: continue
    k=fit(g,net,ok); g=np.polyval(k,g); w=w*(3 if t=='head' else 1); a,b=grad(g); gx+=a*w; gy+=b*w; ww+=w; say(t,k)
gx/=ww; gy/=ww
np.savez(f'out/{n}-lay.npz',z=zf.astype('f4'),net=net.astype('f4'),inside=inside,mask=mask,gx=gx.astype('f4'),gy=gy.astype('f4'),q=q)
def shade(a,ok):
    x=cv2.GaussianBlur(a.astype('f4'),(0,0),1); u,v=grad(x*N*q[3]*2); l=np.sqrt(1+u*u+v*v); s=(.5*u+.55*(v)+.67)/l; return np.where(ok,np.clip(.2+.8*s,0,1),.05)
o=np.hstack([cv2.resize(cv2.cvtColor(photo,cv2.COLOR_BGR2GRAY),(N,N)).astype('f4')/255,shade(zf,inside),shade(net,mask)]); cv2.imwrite(f'out/{n}-lay.jpg',cv2.resize((np.clip(o[:,:],0,1)*255).astype('u1'),(N*3//2,N//2),interpolation=cv2.INTER_AREA)[:,:])
say('laid')
