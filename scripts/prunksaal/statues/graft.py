"""graft.py name : the head out of <name>-h-vol.npz into the figure of <name>-vol.npz, both seen in the same photograph -> out/<name>-f.ply"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import sys,numpy as np,trimesh
from scipy.ndimage import map_coordinates as mc,gaussian_filter as G
from skimage.measure import marching_cubes
n=sys.argv[1]; A=np.load(f'out/{n}-vol.npz'); B=np.load(f'out/{n}-h-vol.npz'); MA,MB=np.load(f'cut/{n}-M.npy'),np.load(f'cut/{n}-h-M.npy')
a=A['vol'].astype('f4'); b=B['vol'].astype('f4'); q=A['q']; U,UB=int(A['U']),int(B['U']); x0,y0,Z0,cell=int(A['x0']),int(A['y0']),float(A['Z0']),float(A['cell']); X0,Y0,W0,CB=int(B['x0']),int(B['y0']),float(B['Z0']),float(B['cell'])
rho=(B['q'][3]/MB[0,0])/(q[3]/MA[0,0]); print('size of the head against the body',rho)
def over(ix,iy):
    """columns of the figure's picture -> columns of the bust's"""
    u=(ix+x0+.5)/U*1024; v=(iy+y0+.5)/U*1024; px=(u-MA[0,2])/MA[0,0]; py=(v-MA[1,2])/MA[1,1]; return (px*MB[0,0]+MB[0,2])/1024*UB-.5-X0,(py*MB[1,1]+MB[1,2])/1024*UB-.5-Y0
fa,sa,fb,sb=A['front'],A['sd'],B['front'],B['sd']; h=np.where((sa>0).any(1))[0]; top,H=h[0],h[-1]-h[0]; iy,ix=np.mgrid[0:fa.shape[0],0:fa.shape[1]].astype('f4'); jx,jy=over(ix,iy)
z=mc(fb,[jy,jx],order=1,cval=np.nan,mode='constant'); s=mc(sb,[jy,jx],order=1,cval=-1,mode='constant'); ok=(sa>.01)&(s>.01)&np.isfinite(z)&(iy>top+.13*H)&(iy<top+.21*H)
cx=np.median(ix[(sa>0)&(iy<top+.1*H)]); P=np.stack([(ix-cx)/H,(iy-top-.17*H)/H,np.ones_like(ix)],-1); d=fa-z*rho; w=ok.copy()
for _ in range(8):
    M=P[w]; c=np.linalg.solve(M.T@M+np.diag([.002,.002,0])*w.sum(),M.T@d[w]); r=np.abs(d-P@c); w=ok&(r<2.5*np.median(r[w])+1e-4)
print('depths fit',c.round(3),'left over',np.quantile((d-P@c)[ok],[.1,.5,.9]).round(4),'columns',ok.sum())
# above the line: twice as fine
L=int(top+.215*H); F=2; ny=(L+3)*F; nx=a.shape[2]*F; xs=np.where((sa[:L+3]>-3*cell).any(0))[0]; xa,xb=max(0,xs[0]-2),min(a.shape[2]-1,xs[-1]+2); nx=(xb-xa)*F
iy=(np.arange(ny))/F; ix=xa+np.arange(nx)/F; IY,IX=np.meshgrid(iy,ix,indexing='ij'); JX,JY=over(IX,IY); tilt=np.stack([(IX-cx)/H,(IY-top-.17*H)/H,np.ones_like(IX)],-1)@c
sm=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1)); wt=sm((top+.205*H-IY)/(.045*H))*sm((.135*H-np.abs(IX-cx))/(.03*H)+(top+.13*H-IY)/(.02*H)*0)
hi=(IY<top+.12*H); wt=np.where(hi,np.maximum(wt,sm((top+.125*H-IY)/(.02*H))*sm((.15*H-np.abs(IX-cx))/(.02*H))),wt)
nz0=min(0,int(((W0*rho+c[2]-.1)-Z0)/cell)); nz1=max(a.shape[0],int((W0+CB*b.shape[0])*rho/cell+(c[2]+.1-Z0)/cell)); iz=np.arange(nz0*F,nz1*F)/F; vol=np.empty((len(iz),ny,nx),'f4')
for i,t in enumerate(iz):
    Z=Z0+t*cell; va=mc(a,[np.full_like(IY,t),IY,IX],order=1,cval=-.05,mode='constant'); vb=mc(b,[((Z-tilt)/rho-W0)/CB,JY,JX],order=1,cval=-.05,mode='constant')*rho; vol[i]=va*(1-wt)+vb*wt
vol=G(vol,.5); print('fine',vol.shape); v,t,_,_=marching_cubes(vol,0); del vol
low=a[:,L:]; v2,t2,_,_=marching_cubes(low,0); P1=np.c_[v[:,0]/F+iz[0],v[:,1]/F,v[:,2]/F+xa]; P2=v2+[0,L,0]; V=np.r_[P1,P2]; T=np.r_[t,t2+len(P1)]
def back(u,v,Z):
    ya,pi,ro,s,tx,ty,k=q; w=s/(1-k*Z); X=(u-.5-tx)/w; Y=-(v-.5-ty)/w; c,a=np.cos(ro),np.sin(ro); X,Y=X*c+Y*a,Y*c-X*a; c,a=np.cos(pi),np.sin(pi); Y,Z=Y*c+Z*a,Z*c-Y*a; c,a=np.cos(ya),np.sin(ya); return X*c+Z*a,Y,Z*c-X*a
m=trimesh.Trimesh(np.c_[back((V[:,2]+x0+.5)/U,(V[:,1]+y0+.5)/U,Z0+V[:,0]*cell)],T,process=False)
if m.volume<0: m.invert()
from scipy.sparse import csr_matrix; from scipy.sparse.csgraph import connected_components as cc
e=m.edges; k,l=cc(csr_matrix((np.ones(len(e),'u1'),(e[:,0],e[:,1])),(len(V),)*2),False); size=np.bincount(l); m.update_faces(size[l[m.faces[:,0]]]>1500); m.remove_unreferenced_vertices()
trimesh.smoothing.filter_taubin(m,iterations=2); m.export(f'out/{n}-f.ply'); print('mesh',len(m.faces))
