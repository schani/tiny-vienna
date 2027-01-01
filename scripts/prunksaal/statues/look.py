"""look.py mesh out.jpg [angles] [head] : clay pictures of a figure in hall metres"""
import sys,numpy as np,trimesh,cv2
from scipy.ndimage import gaussian_filter as G
m=trimesh.load(sys.argv[1],process=False); import os; m.vertices[:,1]+=float(os.environ.get('Y',0)); A=sys.argv[3] if len(sys.argv)>3 else '-23,18,55,91,180,-135,-90,-45'; head=len(sys.argv)>4; v=m.vertices.astype('f4'); c=np.array([-.04,3.55,.12]) if head else np.array([-.08,2.86,-.05]); H=.75 if head else 2.1; N=900; v=(v-c)/H
if head: k=(np.abs(v[m.faces][:,:,1]).min(1)<.6); m.update_faces(k)
f=m.faces; tri=v[f]; ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1); vn=m.vertex_normals.astype('f4'); rng=np.random.default_rng(0); K=5_000_000; q=rng.choice(len(f),K,p=ar/ar.sum()); r=rng.random((K,2),'f4'); s=r.sum(1)>1; r[s]=1-r[s]; w=np.c_[1-r.sum(1),r][...,None]; P=(tri[q]*w).sum(1); Q=(vn[f[q]]*w).sum(1); Q/=np.linalg.norm(Q,axis=1,keepdims=True)+1e-9; W=int(N*(.8 if head else .56)); T=[]
for a in map(float,A.split(',')):
    c_,s_=np.cos(np.radians(a)),np.sin(np.radians(a)); X=P[:,0]*c_-P[:,2]*s_; Z=P[:,2]*c_+P[:,0]*s_; nx=Q[:,0]*c_-Q[:,2]*s_; nz=Q[:,2]*c_+Q[:,0]*s_; i=np.round(W/2+X*N).astype(int); j=np.round(N/2-P[:,1]*N).astype(int); ok=(i>=0)&(i<W)&(j>=0)&(j<N); o=np.argsort(Z[ok]); id=(j[ok]*W+i[ok])[o]; z=np.full(N*W,-9.); z[id]=Z[ok][o]; im=np.zeros(N*W); im[id]=(.2+.8*np.clip(nx*-.5+Q[:,1]*.55+nz*.67,0,1))[ok][o]; im=im.reshape(N,W); z=z.reshape(N,W); h=z<-5; im=np.where(h,cv2.medianBlur(im.astype('f4'),3),im); zz=np.where(h,-1,z); ao=np.clip(1-5*np.maximum(0,G(zz,8)-zz),.35,1); T.append((im*ao*240).astype('u1'))
k=4; rows=[np.concatenate(T[i:i+k]+[np.zeros_like(T[0])]*(k-len(T[i:i+k])),1) for i in range(0,len(T),k)]; cv2.imwrite(sys.argv[2],np.concatenate(rows,0),[1,88])
