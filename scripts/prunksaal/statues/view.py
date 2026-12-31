"""view.py mesh name : the figure from four sides beside its photograph -> out/<name>-view.jpg"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import sys,numpy as np,trimesh
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
m=trimesh.load(sys.argv[1],process=False); name=sys.argv[2]; N=900
v=m.vertices-m.bounds.mean(0); v=v/np.ptp(v[:,1])*.94; ZOOM=len(sys.argv)>4
if ZOOM: h=v[v[:,1]>.33]; v=(v-np.array([(h[:,0].min()+h[:,0].max())/2 if np.ptp(h[:,0])<.25 else np.median(h[:,0]),.375,np.median(h[:,2])]))*3.4; keep=(v[m.faces][:,:,1].max(1)>-.55); m.update_faces(keep)
tri=v[m.faces]; fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]); A=np.linalg.norm(fn,axis=1); vn=m.vertex_normals
rng=np.random.default_rng(0); K=6_000_000; f=rng.choice(len(A),K,p=A/A.sum()); a,b=rng.random((2,K)); s=a+b>1; a[s],b[s]=1-a[s],1-b[s]; w=np.stack([1-a-b,a,b],1)[...,None]
P=(tri[f]*w).sum(1).astype('f4'); Q=(vn[m.faces[f]]*w).sum(1).astype('f4'); Q/=np.linalg.norm(Q,axis=1,keepdims=True)+1e-9; outs=[]
W=int(N*.62)
for ang in map(float,(sys.argv[3] if len(sys.argv)>3 else '0,45,-45,90,180').split(',')):
    c,s=np.cos(np.radians(ang)),np.sin(np.radians(ang)); X=P[:,0]*c-P[:,2]*s; Z=P[:,2]*c+P[:,0]*s; nx=Q[:,0]*c-Q[:,2]*s; nz=Q[:,2]*c+Q[:,0]*s; ny=Q[:,1]
    i=np.round(W/2+X*N).astype(int); j=np.round(N/2-P[:,1]*N).astype(int); ok=(i>=0)&(i<W)&(j>=0)&(j<N); o=np.argsort(Z[ok]); id=j[ok][o]*W+i[ok][o]; z=np.full(N*W,-9.); z[id]=Z[ok][o]; sh=(.22+.78*np.clip(nx*-.5+ny*.55+nz*.67,0,1)); im=np.zeros(N*W); im[id]=sh[ok][o]
    z=z.reshape(N,W); im=im.reshape(N,W); zz=np.where(z<-5,-1,z); ao=np.clip(1-6*np.maximum(0,gaussian_filter(zz,8)-zz),.35,1); outs.append((im*ao*235+12*(z<-5)).astype('u1'))
p=Image.open(f'cut/{name}.png').convert('L'); p=p.resize((int(p.width*N/p.height),N)); S=Image.new('L',(p.width+W*len(outs),N)); S.paste(p,(0,0)); [S.paste(Image.fromarray(q),(p.width+W*i,0)) for i,q in enumerate(outs)]; S.save(f'out/{name}-{"head" if ZOOM else "view"}.jpg',quality=88); print(len(m.faces),m.bounds.round(3).tolist())
