"""solo.py name [voxel mm] : a ruler from his one photograph -> out/name-f.ply. In front the relief of the network depth and, finer, of light and dark; limbs that stand off him are closed behind; back and slab are assumed"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import sys,numpy as np,cv2,trimesh,time
from scipy.ndimage import gaussian_filter as G,distance_transform_edt as edt,gaussian_filter1d as G1
from scipy.optimize import least_squares
from skimage.measure import marching_cubes
n=sys.argv[1]; h=float(sys.argv[2])/1000 if len(sys.argv)>2 else .004; t0=time.time(); say=lambda *a:print(round(time.time()-t0,1),*a,flush=True)
L='Statues_in_the_State_Hall_of_the_Austrian_National_Library_0%d.jpg'
# photograph, height with slab, slab: how much of it the mask holds in metres (0: none, it is added below), how deep the relief is, eye over his foot, distance, columns of the picture that are his
W=dict(laurel=(L%4,1.96,.10,1.,.8,2.4,(0,9999)),lion=(L%5,1.93,0,1.,.8,2.4,(0,9999)),blessing=(L%6,1.95,0,1.,.8,2.4,(0,9999)),baton=(L%7,1.95,0,1.,.8,2.4,(0,9999)),
 crossed=('Wien-Innenstadt__Hofbibliothek__Statue-1.JPG',1.93,.13,1.,-.12,4.5,(0,9999)),bust=('bust.png',.75,0,1.,-1.5,5.,(0,9999)),
 wig=('Wien-Innenstadt__Hofbibliothek__Statue-2.JPG',1.98,.11,1.,-.12,5.,(0,1003)))
# where in the picture the sole of the front foot is, and of the other one if it stands on the slab too
SOLE=dict(laurel=((.857,.954),(.436,.910)),lion=((.633,.884),),blessing=((.647,.843),(.167,.807)),baton=((.354,.856),(.726,.818)),crossed=((.302,.823),),wig=((.42,.80),),bust=((.5,.95),))[n]
f_,TALL,SL,K,EYE,DIST,col=W[n]; ADD=0 if SL or n=='bust' else .085; GH=1400
im=cv2.imread('p/'+f_,0).astype('f4'); a=(cv2.imread(f'../matte/out/{n}-a.png',0)>127).astype('u1'); a[:,col[1]:]=0; H0,W0=a.shape
k,l,st,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(st[1:,4])).astype('u1'); y,x=np.where(a); y0,y1,x0,x1=y.min()-20,y.max()+20,x.min()-20,x.max()+20; s=GH/(y1-y0); WW=int((x1-x0)*s)
yy,xx=np.mgrid[0:GH,0:WW]; PX=((xx+.5)/s+x0).astype('f4'); PY=((yy+.5)/s+y0).astype('f4'); r_=lambda A,f=cv2.INTER_LINEAR,b=cv2.BORDER_CONSTANT:cv2.remap(A,PX-.5,PY-.5,f,borderMode=b)
m=r_(cv2.GaussianBlur(a*255,(0,0),max(.01,.6/s)))>127; ph=r_(cv2.GaussianBlur(im,(0,0),max(.01,.4/s)),b=cv2.BORDER_REPLICATE)
D=np.load(f'out/{n}-depth.npz')
def lay(t):
    p,q,r,t_=D[t+'-box']; g=D[t]; u=(PX-p)/(q-p)*g.shape[1]-.5; v=(PY-r)/(t_-r)*g.shape[0]-.5; ok=(u>4)&(v>4)&(u<g.shape[1]-5)&(v<g.shape[0]-5); w=np.clip(np.minimum(np.minimum(u,g.shape[1]-u),np.minimum(v,g.shape[0]-v))/90-.05,0,1)*ok; return cv2.remap(g,u.astype('f4'),v.astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),w
base,_=lay('all'); em=cv2.erode(m.astype('u1'),np.ones((9,9)))>0
for t in ('p0','p1','p2','head'):
    g,w=lay(t); ok=em&(w>.3)
    if ok.sum()<2000: continue
    X=np.stack([g,xx/WW,yy/GH,np.ones_like(g)],-1); o=ok.copy()
    for _ in range(8): M=X[o]; q=np.linalg.lstsq(M,base[o],rcond=None)[0]; r=np.abs(X@q-base); o=ok&(r<2.5*np.median(r[o])+1e-6)
    f=X@q; in_=em&(w>0); lo_=lambda z:cv2.GaussianBlur(np.where(in_,z,0).astype('f4'),(0,0),45)/np.maximum(cv2.GaussianBlur(in_.astype('f4'),(0,0),45),.02); f=f+lo_(base-f); w=w*w*(3-2*w); base=base*(1-w)+f*w
# the camera: eye at a visitor's height before him, so that head and foot fall on their rows
body=TALL-ADD; cx,cy=(W0/2-x0)*s,(H0/2-y0)*s; ys=np.where(m.any(1))[0]; top,bot=ys.min(),ys.max(); ux=np.median(xx[m])
def rot(p): c,q=np.cos(p),np.sin(p); return np.array([[1,0,0],[0,-c,-q],[0,q,-c]])   # rows: right, down, forward; he stands at 0 and looks to +z, the eye at +DIST
def cam(p,fl): return np.array([0,EYE,DIST]),rot(p),fl
def pj(c,P): E,R,fl=c; q=(P-E)@R.T; return cx+fl*q[...,0]/q[...,2],cy+fl*q[...,1]/q[...,2],q[...,2]
sol=least_squares(lambda v:[pj(cam(v[0],v[1]*1000),np.array([0,body,0.]))[1]-top,pj(cam(v[0],v[1]*1000),np.array([0,0,0.]))[1]-bot],[0.,3.]); C=cam(sol.x[0],sol.x[1]*1000); E,R,fl=C; say(n,'looks up by',np.degrees(sol.x[0]).round(1),'f',round(fl),'of',GH)
md=np.median(base[em]); rel=.78*K*(base-md)/md; i=edt(~em,return_distances=False,return_indices=True); rel=cv2.bilateralFilter(rel[tuple(i)].astype('f4'),5,.02,2)
rays=np.stack([(xx-cx)/fl,(yy-cy)/fl,np.ones_like(rel)],-1)@R; Zc=(np.array([0,.5*body,0])-E)@R[2]
# upright: head over foot, whatever the network thinks of the slope
P=E+rays*(Zc+rel)[...,None]; q_=[]; e2=cv2.erode(m.astype('u1'),np.ones((25,25)))>0
for f0,f1 in ((.80,.97),(.45,.75),(.05,.25)): z_=P[...,2][e2&(P[...,1]>f0*body)&(P[...,1]<f1*body)]; q_.append(np.quantile(z_,.5))
say('head, waist, feet stand at',np.round(q_,3)); tilt=(q_[0]-q_[2])/(.74*body); want=.02/(.74*body); lean=(tilt-want)
Zf=(Zc+rel+lean*(P[...,1]-.5*body)).astype('f4'); px=Zc/fl
# no cloak hangs further back than the rest of his back
rq=lambda q:G1(np.interp(np.arange(GH),np.where(m.any(1))[0],[np.quantile(Zf[r][m[r]],q) for r in np.where(m.any(1))[0]]),.08/px); far_=(rq(.80)+.05)[:,None]; Zf=np.where(Zf>far_-.04,far_-.04+.04*np.tanh((Zf-far_+.04)/.04),Zf).astype('f4')
def spot(a_,b_): u=int((a_*W0-x0)*s); v=int((b_*H0-y0)*s); d=np.hypot(xx-u,yy-v); d[~em]=1e9; v,u=np.unravel_index(d.argmin(),d.shape); return E+rays[v,u]*Zf[v,u]
S1=spot(*SOLE[0]); g_=0
if len(SOLE)>1: S2=spot(*SOLE[1]); g_=float(np.clip((S2[1]-S1[1])/min(S2[2]-S1[2],-.05),-.6,.6)); g_=-.25 if n=='laurel' else g_; say('feet',S1.round(3),S2.round(3),'slope',round(g_,2))
fine_l=np.log(ph+12); mf=em.astype('f4'); bl=lambda r:cv2.GaussianBlur(fine_l*mf,(0,0),r/px/1000)/np.maximum(cv2.GaussianBlur(mf,(0,0),r/px/1000),.05)
fine=np.tanh((cv2.GaussianBlur(fine_l,(0,0),.7)-bl(5))*4)*.0014+np.tanh((bl(3)-bl(16))*2.5)*.0022; Zf=Zf-fine*mf*np.clip(edt(em)/8,0,1)
# limbs in front of him: nearer than all round about; what is behind them goes on behind them
R_=int(.085/px); el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2); sm=8; dn=lambda A,f=cv2.INTER_AREA:cv2.resize(A,(WW//sm,GH//sm),interpolation=f); far=dn(np.where(m,Zf,-9.).astype('f4'),cv2.INTER_NEAREST); far=cv2.morphologyEx(far,cv2.MORPH_CLOSE,el(R_//sm)); far=cv2.resize(cv2.GaussianBlur(far,(0,0),1.5),(WW,GH),interpolation=cv2.INTER_CUBIC)
limb=(cv2.morphologyEx((m&(far-Zf>.06)).astype('u1'),cv2.MORPH_OPEN,el(4))>0); rim=edt(limb)*px; lr=np.maximum(cv2.dilate(rim.astype('f4'),el(int(.05/px))),.012); thick=2*np.sqrt(np.maximum(rim*(2*lr-rim),0))*.95
behind=np.where(limb&(far-Zf>.06),far,Zf).astype('f4'); w_=cv2.GaussianBlur((~limb&m).astype('f4'),(0,0),.03/px); fillv=cv2.GaussianBlur(np.where(~limb&m,Zf,0).astype('f4'),(0,0),.03/px)/np.maximum(w_,1e-3); behind=np.where(limb,np.maximum(np.where(w_>.02,fillv,behind),Zf+.05),Zf).astype('f4')
# where the picture ends in a limb there is nothing behind it
free=limb&(far<0); say('limbs',limb.mean().round(3))
# his back
rows=np.array([np.quantile(behind[r][m[r]],.85) if m[r].any() else np.nan for r in range(GH)]); ok=np.isfinite(rows); rows=np.interp(np.arange(GH),np.where(ok)[0],rows[ok]); rows=G1(rows,.10/px)
half=edt(m)*px; rr=np.minimum(.16,np.maximum(cv2.dilate(half.astype('f4'),el(int(.08/px)))*.9,.01)); q=np.clip(half/rr,0,1); u_=(xx-ux)*px; v_=(yy-top)*px
wav=u_*21+1.3*np.sin(v_*2.1+1)+.8*np.sin(v_*4.3+u_*5)+v_*u_*3.5; fold=np.abs(np.sin(wav))**.7+.35*np.sin(wav*2.3+v_*3); down=np.clip((v_-.42)/.3,0,1)
back=np.maximum(cv2.GaussianBlur(np.maximum(rows[:,None]+.055,behind+.03).astype('f4'),(0,0),.02/px)-rr*(1-np.sqrt(np.maximum(1-(1-q)**2,0)))-down*.02*(1-fold)*q,behind+.012).astype('f4')
# nothing is much deeper than it is broad: fingers, sword and wreath end behind themselves
broad=np.zeros(m.shape,'f4'); mu=cv2.resize(m.astype('u1'),(WW//2,GH//2),interpolation=cv2.INTER_AREA)
for r in np.r_[.004:.03:.004,.03:.09:.01]: o=cv2.morphologyEx(mu,cv2.MORPH_OPEN,el(max(1,int(r/px/2)))); broad=np.where(cv2.resize(o,(WW,GH),interpolation=cv2.INTER_NEAREST)>0,r,broad)
broad=cv2.GaussianBlur(np.where(broad>=.058,.45,broad).astype('f4'),(0,0),.008/px); broad=np.where(broad<.08,np.maximum(broad,.004),broad); ed=np.minimum(edt(m)*px,broad); own=2*np.sqrt(np.maximum(ed*(2*broad-ed),0))+.003
back=np.minimum(back,behind+own).astype('f4')
sd=((edt(m)-edt(~m))*px).astype('f4'); TAU=.014; gy,gx=np.gradient(cv2.GaussianBlur(Zf,(0,0),1.)); cos=(1/np.sqrt(1+(gx/px)**2+(gy/px)**2)).clip(.25,1).astype('f4')
lo=np.array([-.75,min(-.02,S1[1]-.12),-.62]); hi=np.array([.75,TALL-ADD+.12,.62]); xs=(xx[m].min()-cx)/fl*Zc-.06,(xx[m].max()-cx)/fl*Zc+.06; lo[0],hi[0]=xs[0],xs[1]; N=np.ceil((hi-lo)/h).astype(int); say('grid',N); vol=np.empty(N[[1,0,2]],'f2'); X,Zz=np.meshgrid(lo[0]+np.arange(N[0])*h,lo[2]+np.arange(N[2])*h,indexing='ij')
for k_ in range(N[1]):
    Y=lo[1]+k_*h; P=np.stack([X,Y+g_*(Zz-S1[2]).clip(-.45,.1)*np.clip((.8-Y)/.5,0,1),Zz],-1); u,v,z=pj(C,P); u,v=u.astype('f4'),v.astype('f4'); g=lambda A,i=cv2.INTER_LINEAR:cv2.remap(A,u,v,i,borderMode=cv2.BORDER_REPLICATE)
    zf=g(Zf); lm=g(limb.astype('f4'),cv2.INTER_NEAREST)>.5; body_=np.minimum((z-g(behind))*g(cos),g(back)-z); arm=np.where(lm,np.minimum((z-zf)*g(cos),zf+g(thick.astype('f4'))-z),-9); body_=np.where(g(free.astype('f4'),cv2.INTER_NEAREST)>.5,-9,body_); vol[k_]=np.clip(np.minimum(np.maximum(body_,arm),g(sd)+.001),-TAU,TAU)
if n=='bust':
    qx=X[(vol[int((.10-lo[1])/h)]>0)]; mx=np.median(qx); mz=np.median(Zz[(vol[int((.12-lo[1])/h)]>0)])
    for k_ in range(int((.12-lo[1])/h)): Y=lo[1]+k_*h; vol[k_]=np.clip(np.minimum(.075+.02*np.cos(min(Y,.1)*50)-np.hypot(X-mx,Zz-mz),Y+.03),-TAU,TAU)
# slab
x_=z_=np.zeros(2)
if n!='bust':
    yt=S1[1]+.012; y0_=yt-.11; low=(vol[int((yt-lo[1]+.01)/h):int((yt-lo[1]+.13)/h)]>0).any(0); ix,iz=np.where(low); x_=lo[0]+np.quantile(ix,[.02,.98])*h; z_=lo[2]+np.quantile(iz,[.03,.97])*h; z_[0]=max(z_[0],z_[1]-.62); mx,mz=x_.mean(),z_.mean(); wx,wz=np.clip(np.ptp(x_),.5,.72)/2,np.clip(np.ptp(z_),.44,.6)/2; x_,z_=np.array([mx-wx,mx+wx]),np.array([z_[1]-2*wz,z_[1]]); say('slab',x_.round(2),z_.round(2),'top',round(yt,3))
    bx=np.minimum(np.minimum(X-x_[0]+.02,x_[1]+.02-X),np.minimum(Zz-z_[0]+.0,z_[1]+.02-Zz))
    for k_ in range(int((yt-lo[1])/h)+3): Y=lo[1]+k_*h; q=np.clip(np.minimum(np.minimum(bx,yt-Y),Y-y0_),-TAU,TAU); vol[k_]=q if Y<yt-.004 else np.maximum(vol[k_],q)
v=G(vol.astype('f4'),.8); del vol; v=np.pad(v,1,constant_values=-TAU); p,t,_,_=marching_cubes(v,0); P=np.c_[lo[0]+(p[:,1]-1)*h,lo[1]+(p[:,0]-1)*h,lo[2]+(p[:,2]-1)*h]; ms=trimesh.Trimesh(P,t,process=False)
if ms.volume<0: ms.invert()
import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
e=ms.edges; k,l=cc(sp.csr_matrix((np.ones(len(e),'u1'),(e[:,0],e[:,1])),(len(ms.vertices),)*2),False); b=np.bincount(l[ms.faces[:,0]]); ms.update_faces(l[ms.faces[:,0]]==b.argmax()); ms.remove_unreferenced_vertices(); trimesh.smoothing.filter_taubin(ms,iterations=6); ms.export(f'out/{n}-f.ply'); import json; bb=ms.bounds.mean(0); json.dump(dict(x=float(x_.mean()-bb[0]),z=float(z_.mean()-bb[2]),high=float(np.ptp(ms.bounds[:,1]))),open(f'out/{n}-slab.json','w')); say('mesh',len(ms.faces),ms.bounds.round(3).tolist())
