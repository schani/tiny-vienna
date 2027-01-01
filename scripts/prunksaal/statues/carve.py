"""carve.py name [thick] : the front out of the photograph's depth, back, thickness and gaps out of the network's body -> out/<name>-f.ply"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import sys,numpy as np,cv2,trimesh,time,scipy.sparse as sp
from scipy.sparse.linalg import cg,splu
from scipy.ndimage import gaussian_filter as G,distance_transform_edt as edt,map_coordinates as mc,binary_erosion,label
from skimage.measure import marching_cubes
n=sys.argv[1]; bust=n.endswith('-h'); t0=time.time(); say=lambda *a:print(round(time.time()-t0,1),*a,flush=True)
L=np.load(f'out/{n}-lay.npz'); q=L['q']; N=L['z'].shape[0]; mask=L['mask']; inside=L['inside']; zm=L['z'].astype('f4'); net=L['net']; H=np.load(f"out/{n.removesuffix('-h')}-h.npz")['h'].astype('f4'); R=H.shape[0]-1; fine=q[3]/.48; print('times',round(fine,2),'as close as a whole figure')
l,c=label(mask); mask=l==1+np.argmax(np.bincount(l.ravel())[1:])
r_=7 if bust else 3; o_=cv2.morphologyEx(mask.astype('u1'),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r_,r_)))>0; l,c=label(o_); mask=l==1+np.argmax(np.bincount(l.ravel())[1:])
def back(u,v,Z):
    """from the picture back into the model's axes"""
    ya,pi,ro,s,tx,ty,k=q; w=s/(1-k*Z); X=(u-.5-tx)/w; Y=-(v-.5-ty)/w; c,a=np.cos(ro),np.sin(ro); X,Y=X*c+Y*a,Y*c-X*a; c,a=np.cos(pi),np.sin(pi); Y,Z=Y*c+Z*a,Z*c-Y*a; c,a=np.cos(ya),np.sin(ya); return X*c+Z*a,Y,Z*c-X*a
# where a spot of the photo lies on the body: both seen as stone under the same light, one drawn over to the other
def look(z,ok,s):
    x=cv2.GaussianBlur(np.where(ok,z,z[ok].min()-.1).astype('f4'),(0,0),s); u,v=np.gradient(x); return np.stack([v,u],-1)*N*.5*fine**2
def grey(z,ok):
    g=look(z,ok,5); a=np.clip(.55+.35*np.tanh(g[...,0]*.5+g[...,1]*.5),0,1); return (np.where(ok,a,0)*255).astype('u1')
S=512
if bust:
    # by its outline first: how much wider, higher and where the head of the photo is
    rng=np.random.default_rng(1); T=256; a_=cv2.resize(mask.astype('f4'),(T,T),interpolation=cv2.INTER_AREA); b_=inside.astype('f4'); yr_=np.where(a_.max(1)>.5)[0]; cut=yr_[0]+int(.62*np.ptp(yr_)); D_=np.minimum(edt(a_<.5)+edt(a_>=.5),30)
    def lies(p): 
        g=cv2.warpAffine(b_,np.float32([[p[0]*N/T,0,p[2]],[0,p[1]*N/T,p[3]]]),(T,T),flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP); return (((g>.5)!=(a_>.5))*D_)[:cut].sum()/a_[:cut].sum()+3*((p[0]-1)**2+(p[1]-1)**2)
    p=np.array([1,1,0,0.]); best=(lies(p),p)
    for it in range(4000):
        t=best[1]+rng.normal(size=4)*[.05,.05,50,50]*(.05+.95*(1-it/4000))*(rng.random(4)<.6); l_=lies(t)
        if l_<best[0]: best=(l_,t)
    p=best[1]; say('outline',lies(np.array([1,1,0,0.])).round(3),'->',best[0].round(3),p.round(3)); W_=np.float32([[p[0],0,p[2]],[0,p[1],p[3]]])
else: W_=np.float32([[1,0,0],[0,1,0]])
fillz=(lambda a,ok:a[tuple(edt(~ok,return_distances=False,return_indices=True))]); zm0=fillz(zm,inside); zm=cv2.warpAffine(zm0,W_,(N,N),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); inside=cv2.warpAffine(inside.astype('u1'),W_,(N,N),flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP)>0
A,B=(cv2.resize(grey(*p),(S,S),interpolation=cv2.INTER_AREA) for p in ((net,mask),(zm,inside)))
d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(1); d.setPatchSize(16); d.setPatchStride(4); d.setVariationalRefinementAlpha(60.); fl=d.calc(A,B,None)
m=cv2.resize(mask.astype('f4'),(S,S)); lim=(60 if bust else 26)*S/1536*1.6; r=np.linalg.norm(fl,axis=2); fl*=np.minimum(1,lim/np.maximum(r,1e-6))[...,None]; w=cv2.GaussianBlur(m,(0,0),7)+1e-4; fl=np.stack([cv2.GaussianBlur(fl[...,i]*m,(0,0),7)/w for i in (0,1)],-1)
fl=cv2.resize(fl,(N,N))*N/S; yy,xx=np.mgrid[0:N,0:N].astype('f4'); mx,my=xx+fl[...,0],yy+fl[...,1]; say('drawn over by',np.quantile(np.linalg.norm(fl[mask],axis=1),[.5,.9]).round(1),'px')
def fill(a,ok): i=edt(~ok,return_distances=False,return_indices=True); return a[tuple(i)]
zw=cv2.remap(fill(zm,inside),mx,my,cv2.INTER_LINEAR); mx,my=W_[0,0]*mx+W_[0,2],W_[1,1]*my+W_[1,2]
# front: slopes from the photograph, lie and thickness from the body
# the network of the photo sees too flat: where the body has more relief at the size of a head or an arm, the slopes are raised to it
def band(a,ok): f=fill(a,ok); return G(f,20 if bust else 6)-G(f,110 if bust else 34)
both=mask&binary_erosion(inside,iterations=4); e1=G(np.where(both,band(zw,mask)**2,0),90 if bust else 40); e2=G(np.where(both,band(net,mask)**2,0),90 if bust else 40); yr=np.where(mask.any(1))[0]; hd=yr[0]+(.74 if bust else .165)*(yr[-1]-yr[0]); top=np.clip((hd-np.mgrid[0:N,0:N][0])/30,0,1); gain=np.clip(np.sqrt((e1+1e-7)/(e2+1e-7)),1,1.7)*(1-top)+np.clip(np.sqrt((e1+1e-7)/(e2+1e-7)),1.15,2.4)*top; say('relief raised by',np.quantile(gain[mask],[.1,.5,.9]).round(2))
idx=-np.ones((N,N),'i4'); idx[mask]=np.arange(mask.sum()); K=int(mask.sum()); gain=gain*(1.3 if bust else 1.1); gx,gy=L['gx']*gain,L['gy']*gain; cap=.02/fine; 
rows=[];cols=[];vals=[];rhs=np.zeros(K); diag=np.zeros(K); lam=1/((90 if bust else .045*N*.5))**2
for ax,g in ((1,gx),(0,gy)):
    i=idx[:,:-1] if ax else idx[:-1]; j=idx[:,1:] if ax else idx[1:]; gg=g[:,:-1] if ax else g[:-1]; ok=(i>=0)&(j>=0); i,j,gg=i[ok],j[ok],gg[ok]; w=1/(1+(np.abs(gg)/cap)**2); gg=np.clip(gg,-.05/fine,.05/fine)
    np.add.at(diag,i,w); np.add.at(diag,j,w); rows+=[i,j]; cols+=[j,i]; vals+=[-w,-w]; np.add.at(rhs,j,w*gg); np.add.at(rhs,i,-w*gg)
edge=np.clip(edt(mask)/18,0,1); lm=lam*(.15+.85*edge[mask])*(1+5*top[mask]); diag+=lm; zt=zw[mask]; rhs+=lm*zt
M=sp.csr_matrix((np.concatenate(vals+[diag]),(np.concatenate(rows+[np.arange(K)]),np.concatenate(cols+[np.arange(K)]))),(K,K)); P=sp.diags(1/diag); x,info=cg(M,rhs,x0=zt.astype('f8'),rtol=1e-5,maxiter=900,M=P); zf=np.zeros((N,N),'f4'); zf[mask]=x; zf=fill(zf,mask); say('front',info,'against the body',np.quantile((x-zt),[.05,.5,.95]).round(3))
# at the outline round stone turns away from the eye: as deep as half the width of the form there
D0=edt(mask); wide=np.zeros((N,N),'f4')
for r in ((6,12,20,30,45,60,80,100,130) if bust else (3,5,7,10,14,18,23,28,34,40,48)): o=edt(~(D0>=r))<r; wide[o]=r
wide=G(fill(wide,mask),5); Rr=np.maximum(1.5,np.minimum(wide*.85,130 if bust else 46)); dd=np.clip(D0/Rr,0,1); roll=(1-np.sqrt(np.maximum(1-(1-dd)**2,0)))*Rr/(N*q[3]); low=np.clip((np.mgrid[0:N,0:N][0]-(np.where(mask.any(1))[0].max()-95))/25,0,1); zf-=np.where(mask,roll*(1-low),0)
# what the chisel left: dark lies deep
g=cv2.cvtColor(cv2.imread(f'cut/{n}.png'),cv2.COLOR_BGR2GRAY).astype('f4')/255; g=cv2.resize(g,(N,N),interpolation=cv2.INTER_CUBIC); e=np.clip(edt(mask)/8-.5,0,1); lg=np.log(np.maximum(fill(g,mask),.03)); F=np.clip(G(lg,1.0)-G(lg,5),-.25,.25); zf+=.012*F*e*(1.6/fine if bust else 1)
# the volume, in the picture's own axes
C=3 if bust else 2; U=N//C; f2=cv2.resize(zf,(U,U),interpolation=cv2.INTER_AREA); m2=cv2.resize(mask.astype('f4'),(U,U),interpolation=cv2.INTER_AREA); sd=(edt(m2>.5)-edt(m2<=.5)+np.where(m2>.5,-.5,.5)); sd=G(sd,.8)
cell=1/(U*q[3]); y,x=np.where(m2>.3); x0,x1,y0,y1=x.min()-3,x.max()+4,y.min()-3,y.max()+4; f2=f2[y0:y1,x0:x1]; sd=sd[y0:y1,x0:x1]*cell; ux=cv2.resize(mx,(U,U),interpolation=cv2.INTER_AREA)[y0:y1,x0:x1]/N; vy=cv2.resize(my,(U,U),interpolation=cv2.INTER_AREA)[y0:y1,x0:x1]/N
z0=zm[inside].min()-.45; z1=f2[sd>0].max()+.03; Z=np.arange(z0,z1,cell).astype('f4'); print(f2.shape,len(Z)); vol=np.empty((len(Z),)+f2.shape,'f4'); unit=2.1/R
body=np.empty_like(vol)
for i,zz in enumerate(Z):
    X,Y,W=back(ux,vy,zz+0*ux); body[i]=mc(H,[(X/2.1+.5)*R,(Y/2.1+.5)*R,(W/2.1+.5)*R],order=1,mode='constant',cval=-1)
say('body',body.max())
# its back: the farthest stone behind each spot
solid=body>0; has=solid.any(0); zb=np.where(has,Z[np.argmax(solid,0)],0); far=fill(zb,has); gap=np.hypot(*[a-b for a,b in zip(np.mgrid[0:has.shape[0],0:has.shape[1]],edt(~has,return_distances=False,return_indices=True))]); zb=G(np.minimum(far,f2-.05),3)
r=np.maximum(sd,0); room=1.9*np.sqrt(r*(r+.09)); zb=np.maximum(zb,f2-room-.004)
skin=np.minimum(.05,room*.5+.004)
for i,zz in enumerate(Z):
    a=np.minimum(f2-zz,zz-zb); b=np.maximum(body[i]*unit*1.2+.012,zz-(f2-skin)); vol[i]=np.minimum(np.minimum(a,b),sd*1.0+.002)
del body; vol=G(vol,.55); np.savez(f'out/{n}-vol.npz',vol=vol.astype('f2'),x0=x0,y0=y0,Z0=Z[0],cell=cell,U=U,q=q,front=f2.astype('f4'),sd=sd.astype('f4')); v,t,_,_=marching_cubes(vol,0); say('cubes',len(t)); del vol
u=(v[:,2]+x0+.5)/U; w=(v[:,1]+y0+.5)/U; X,Y,W=back(u,w,Z[0]+v[:,0]*cell); m=trimesh.Trimesh(np.c_[X,Y,W],t,process=False)
if m.volume<0: m.invert()
e=m.edges; from scipy.sparse.csgraph import connected_components as cc; k_,l_=cc(sp.csr_matrix((np.ones(len(e),'u1'),(e[:,0],e[:,1])),(len(m.vertices),)*2),False); m.update_faces(np.bincount(l_)[l_[m.faces[:,0]]]>2000); m.remove_unreferenced_vertices(); c=[0]; trimesh.smoothing.filter_taubin(m,iterations=2); m.export(f'out/{n}-f.ply'); say('mesh',len(m.faces))
