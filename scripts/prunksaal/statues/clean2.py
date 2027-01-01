"""field -> smooth, whole mesh: clean2.py name -> out/<name>-c.ply"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import sys,numpy as np,trimesh
from scipy.ndimage import gaussian_filter,label,binary_fill_holes,minimum_filter,maximum_filter,distance_transform_edt as edt
from skimage.measure import marching_cubes
n=sys.argv[1]; import glob; d=np.load(sorted(glob.glob(f'out/{n}-2048-[0-9]*-field.npz'))[-1]); f=d['field'].astype('f4'); K=d['known']; R=int(d['r'])
if f[0,0,0]>0: f=-f            # inside is positive
near=K&(maximum_filter(f,2)>=0)&(minimum_filter(f,2)<=0); print('near surface',np.quantile(np.abs(f[near]),[.05,.25,.5,.75,.95]).round(3),'all',f.min(),f.max())
ins=f>0; l,c=label(ins); s=np.bincount(l.ravel()); s[0]=0; big=np.argmax(s); keep=np.isin(l,np.where(s>400)[0]); print('parts',np.sort(s)[::-1][:8]); f=np.where(ins&~keep,-1,f)
# the network takes what the picture cuts off for a hollow cast with a thin wall: level by level, what a wall goes round is filled, gaps in the wall up to 12 cells wide closed for that
import itertools
from scipy.ndimage import binary_erosion,binary_opening,binary_dilation,uniform_filter
ins=f>0; ys=np.where(ins.sum((0,2))>30)[0]; y0=ys[0]; wall=ins.copy(); wall[:,:y0+1,:]=True
lo=[max(0,np.where(ins.any(tuple(j for j in range(3) if j!=i)))[0][0]-3) for i in range(3)]; hi=[np.where(ins.any(tuple(j for j in range(3) if j!=i)))[0][-1]+4 for i in range(3)]
box=tuple(slice(p,q) for p,q in zip(lo,hi)); W_=wall[box]; votes=np.zeros(W_.shape,'u1'); cnt=0
def shift(a,d,ax):
    if d==0: return a
    o=np.zeros_like(a); s1=[slice(None)]*2; s2=[slice(None)]*2; s1[ax]=slice(d,None) if d>0 else slice(None,d); s2[ax]=slice(None,-d) if d>0 else slice(-d,None); o[tuple(s1)]=a[tuple(s2)]; return o
for d in itertools.product((-1,0,1),repeat=3):
    if d==(0,0,0): continue
    ax=next(i for i in range(3) if d[i]); T=np.moveaxis(W_,ax,0); hit=np.zeros_like(T); rest=[d[i] for i in range(3) if i!=ax]; rng=range(1,T.shape[0]) if d[ax]>0 else range(T.shape[0]-2,-1,-1)
    for i in rng: hit[i]=shift(shift(hit[i-d[ax]]|T[i-d[ax]],rest[0],0),rest[1],1)
    votes+=np.moveaxis(hit,0,ax); cnt+=1
share=gaussian_filter(votes.astype('f4')/cnt,1.5); full=ins.copy(); add=(share>float(sys.argv[2]) if len(sys.argv)>2 else share>.8); full[box]|=add; full[:,:y0,:]=False
# what is thin stays, a little thicker
core=binary_opening(full,iterations=2); thin=full&~binary_dilation(core,iterations=2); full|=binary_dilation(thin,iterations=1)
full=binary_fill_holes(full); print('filled',ins.sum(),full.sum(),'thin',thin.sum())
f=np.where(full&(f<=0),np.where(binary_erosion(full),20,.4),f)
g=np.clip(f/.8,-1,1); near=(maximum_filter(g,3)>0)&(minimum_filter(g,3)<0)
a=gaussian_filter(g,.7); b=gaussian_filter(g,1.35); step=gaussian_filter(((np.abs(g)>.9)&near).astype('f4'),2.5)/np.maximum(gaussian_filter(near.astype('f4'),2.5),1e-3)
print('step',np.quantile(step[near],[.1,.5,.9])); w=np.clip((step-.45)/.3,0,1); h=a*(1-w)+b*w
np.savez_compressed(f'out/{n}-h.npz',h=h.astype('f2'))
v,t,_,_=marching_cubes(h,0); m=trimesh.Trimesh((v/R-.5)*2.1,t)
if m.volume<0: m.invert()
from scipy.sparse import csr_matrix; from scipy.sparse.csgraph import connected_components as cc
e=m.edges; _,q=cc(csr_matrix((np.ones(len(e),'u1'),(e[:,0],e[:,1])),(len(m.vertices),)*2),False); m.update_faces(np.bincount(q)[q[m.faces[:,0]]]>800); m.remove_unreferenced_vertices(); c=[0]
m.export(f'out/{n}-c.ply'); print(len(m.faces),len(c),m.is_watertight)
