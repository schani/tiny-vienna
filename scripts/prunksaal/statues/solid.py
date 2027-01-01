"""solid.py [voxel mm] : the five bent depths and five outlines -> one closed figure out/karl-f.ply (metres of the hall)"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import sys,numpy as np,cv2,trimesh,time
from scipy.ndimage import gaussian_filter as G,distance_transform_edt as edt
from skimage.measure import marching_cubes
h=float(sys.argv[1])/1000 if len(sys.argv)>1 else .004; t0=time.time(); say=lambda *a:print(round(time.time()-t0,1),*a,flush=True); D=np.load('out/karl-Z.npz'); TAU=.014; LO=1.852
V=[]; KW=np.load('out/karl-warp.npz'); PH=('Statue_Charles_VI_Prunksaal_P_P_Strudel.jpg','karl-front.jpg','karl-wing.jpg','karl-left.jpg','karl-back.png'); FINE=(1,.6,.9,1,0) if '-f' in sys.argv else (0,)*5
def HEAD(j,sh,c):
    # his face from the photograph that looks into it
    y=c[14+1]*0+np.arange(sh[0])[:,None]; hy=c[1]-(y-c[15])/c[13]*np.linalg.norm(c[:3]-[0,3.6,.1]); return np.where(hy>9,1,1.) if j in(2,3) else 1-(1-(.8,.1,1,1,.15)[j])*np.clip((TOPY(c,sh)-0),0,1)
def TOPY(c,sh): v=np.arange(sh[0])[:,None]; q=(np.array([0,3.42,.12])-c[:3])@c[3:12].reshape(3,3).T; v0=c[15]+c[13]*q[1]/q[2]; return np.clip((v0-v)/25,0,1)
for j in range(5):
    Z=D[f'Z{j}'].astype('f4'); m=D[f'm{j}']; c=D[f'c{j}']; px=c[16]; E,R=c[:3],c[3:12].reshape(3,3); em=cv2.erode(m.astype('u1'),np.ones((3,3)))>0; i=edt(~em,return_distances=False,return_indices=True); Z=Z[tuple(i)]
    # the finest carving, which the network leaves out: laces, medals, leaves, lips are darker where they are deep. The photograph's small light and dark becomes at most 3 mm of relief
    ph=cv2.imread('p/'+PH[j],0).astype('f4'); x0_,y0_,s_=c[17:20]; hh,ww=Z.shape; yy,xx=np.mgrid[0:hh,0:ww]; PX=(xx+.5)/s_+x0_; PY=(yy+.5)/s_+y0_; k_=(KW['view']==j)&(KW['w']>0); sg=.16*hh/s_; nu=np.zeros((hh//10+1,ww//10+1,2)); de=np.full(nu.shape[:2],.6); gx_,gy_=PX[::10,::10],PY[::10,::10]
    for q_,e_,w_ in zip(KW['at'][k_],KW['d'][k_],KW['w'][k_]): K_=w_*np.exp(-((gx_-q_[0])**2+(gy_-q_[1])**2)/2/sg**2); nu[:K_.shape[0],:K_.shape[1]]+=K_[...,None]*e_; de[:K_.shape[0],:K_.shape[1]]+=K_
    wd=cv2.resize((nu/de[...,None]).astype('f4'),(nu.shape[1]*10,nu.shape[0]*10),interpolation=cv2.INTER_CUBIC)[:hh,:ww]; ph=cv2.GaussianBlur(ph,(0,0),max(.01,.4/s_)) if s_<1 else ph; ph=cv2.remap(ph,(PX+wd[...,0]-.5).astype('f4'),(PY+wd[...,1]-.5).astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    mf=em.astype('f4'); lg=np.log(ph+12); bl=lambda r:cv2.GaussianBlur(lg*mf,(0,0),r)/np.maximum(cv2.GaussianBlur(mf,(0,0),r),.05)
    fine=np.tanh((cv2.GaussianBlur(lg,(0,0),.7)-bl(5/px/1000))*4.)*.0014+np.tanh((bl(3/px/1000)-bl(16/px/1000))*2.5)*.0022; Z=Z-(fine*mf*np.clip(edt(em)/10,0,1)*FINE[j]).astype('f4')
    gy,gx=np.gradient(cv2.GaussianBlur(Z,(0,0),1.)); cos=1/np.sqrt(1+(gx/px)**2+(gy/px)**2); jump=cv2.dilate((cos<.17).astype('u1'),np.ones((5,5)))>0; edge=np.clip(edt(m)/8,0,1)
    w=(np.clip((cos-.15)/.6,0,1)*edge*np.where(jump,.3,1)*(.7,.4,1,1,.3)[j]*HEAD(j,m.shape,c))**5; V.append((E,R,*c[12:16],np.dstack([Z,cv2.erode(Z,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))]),cos.astype('f4'),w.astype('f4'),D[f'sd{j}'].astype('f4')))
lo,hi=np.array([-.72,LO-.02,-.66]),np.array([.56,3.92,.56]); n=np.ceil((hi-lo)/h).astype(int); say('grid',n); vol=np.empty(n[[1,0,2]],'f2'); X,Zz=np.meshgrid(lo[0]+np.arange(n[0])*h,lo[2]+np.arange(n[2])*h,indexing='ij')
S=16; ZB=np.empty((n[1],n[0]),'f4'); seen=np.empty(vol.shape,'u1')
for a in range(0,n[1],S):
    ys=lo[1]+np.arange(a,min(a+S,n[1]))*h; P=np.stack(np.broadcast_arrays(X[None],ys[:,None,None],Zz[None]),-1).astype('f4'); num=np.zeros(P.shape[:3],'f4'); den=num.copy(); hull=num+9
    for jj,(E,R,fx,fy,mx,my,Z,cos,w,sd) in enumerate(V):
        q=(P-E.astype('f4'))@R.T.astype('f4'); u=(mx+fx*q[...,0]/q[...,2]).astype('f4'); v=(my+fy*q[...,1]/q[...,2]).astype('f4'); sh=(u.shape[0]*u.shape[1],u.shape[2]); g=lambda A,b=cv2.BORDER_REPLICATE:cv2.remap(A,u.reshape(sh),v.reshape(sh),cv2.INTER_LINEAR,borderMode=b).reshape(u.shape)
        hull=np.minimum(hull,g(sd)+(.015 if jj in(1,4) else .004 if jj==0 else 0)); zz_=cv2.remap(Z,u.reshape(sh),v.reshape(sh),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(*u.shape,2); d=(zz_[...,0]-q[...,2])*np.maximum(g(cos),.25); edge_=(d>TAU)&(zz_[...,1]-q[...,2]<.004); ww=g(w,cv2.BORDER_CONSTANT); ok=(d>-TAU)&~edge_; ww=np.where(ok,ww,0)*np.where(d<-TAU*.4,(d+TAU)/(TAU*.6),1).clip(0,1); num+=ww*np.minimum(d,TAU); den+=ww
    f=np.where(den>1e-6,-num/np.maximum(den,1e-6),TAU); f=np.minimum(f,np.clip(hull+.002,-TAU,TAU)); vol[a:a+S]=f; ho=hull>-.002; zi=np.where(ho.any(2),lo[2]+ho.argmax(2)*h,np.nan); ZB[a:a+S]=zi; seen[a:a+S]=np.clip(den/1e-4,0,1)*255
say('filled'); 
# his back, which nobody photographed: as deep as the outlines from both wings, rounded toward the sides, with folds; an assumption
has=np.isfinite(ZB); has[:int((LO-lo[1])/h)]=False; nb=lambda a,sy,sx:G(np.where(has,np.nan_to_num(a),0),(sy/h,sx/h))/np.maximum(G(has.astype('f4'),(sy/h,sx/h)),1e-3); zb=nb(ZB,.02,.03); D=edt(has)*h; y=lo[1]+np.arange(n[1])[:,None]*h; x=lo[0]+np.arange(n[0])[None]*h
wide=nb(np.repeat((has.sum(1)*h/2)[:,None],n[0],1),.05,.01); rr=np.minimum(.17,wide*.75); q=np.clip(D/np.maximum(rr,.01),0,1); zb+=rr*(1-np.sqrt(np.maximum(1-(1-q)**2,0)))
hz=has.astype('f4'); s_=.055/h; soft=G(np.where(has,zb,0).astype('f4'),s_)/np.maximum(G(hz,s_),1e-3); g_=np.clip((3.42-y)/.1,0,1); zb=np.where(has,zb*(1-g_)+soft*g_,zb)
down=np.clip((3.42-y)/.5,0,1); wav=x*21+1.3*np.sin(y*2.1+1)+.8*np.sin(y*4.3+x*5)-(3.4-y)*x*3.5; fold=np.abs(np.sin(wav))**.7+.35*np.sin(wav*2.3+y*3); hair=np.clip((y-3.42)/.05,0,1); zb+=down*(.010+.012*np.clip((3.2-y)/1.2,0,1))*(1-fold)*q+hair*.007*np.sin(x*70+4*np.sin(y*23))*np.sin(y*45+3*np.sin(x*31))*q
zz=lo[2]+np.arange(n[2])*h
for k in range(n[1]): 
    cut=np.clip(zz[None]-zb[k][:,None],-TAU,TAU); cut=np.where(has[k][:,None],cut,-TAU); w=seen[k].astype('f4')/255; w=G(w,(3,3)).clip(0,1); vol[k]=np.minimum(vol[k],cut*(1-w)+TAU*w)
# threads and flags where nobody looked
r_=max(2,int(.007/h)); el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r_+1,)*2); un=seen<60
for ax in (2,1):
    for k in range(vol.shape[ax]): i_=(slice(None),)*ax+(k,); q=(vol[i_]>0).astype('u1'); o=cv2.morphologyEx(q,cv2.MORPH_OPEN,el); bad=(q>o)&un[i_]; vv=vol[i_]; vv[bad]=-.004; vol[i_]=vv
vol[:max(1,int((LO-lo[1])/h))]=-TAU
# at his feet every photograph is cut off by the steps: only what stands under the row a little higher, and his toes; the ankle of the leg in front as thick as in the photographs
X_,Z_=np.meshgrid(lo[0]+np.arange(n[0])*h,zz,indexing='ij')
def cap(a,b,r,y): p=np.stack([X_,np.full_like(X_,y),Z_],-1); a,b=np.array(a),np.array(b); d=b-a; t=((p-a)@d/(d@d)).clip(0,1); return np.clip(r-np.linalg.norm(p-a-t[...,None]*d,axis=-1),-TAU,TAU)
k0=int((1.925-lo[1])/h); al=cv2.dilate((vol[k0]>0).astype('u1'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(.012/h)+1,)*2))>0
toe=np.maximum(cap((-.09,1.9,.2),(-.085,1.9,.385),.062,1.9),cap((.16,1.9,.0),(.2,1.9,.05),.055,1.9))>0
for k in range(k0): vol[k]=np.where(al|toe,vol[k],-TAU)
for k in range(int((LO-lo[1])/h),min(n[1],int((2.2-lo[1])/h))): vol[k]=np.maximum(vol[k],cap((-.09,1.86,.215),(-.082,2.13,.235),.040,lo[1]+k*h))
v=G(vol.astype('f4'),.5); del vol; v=np.pad(v,1,constant_values=-TAU); p,t,_,_=marching_cubes(v,0); del v; say('cubes',len(t)); P=np.c_[lo[0]+(p[:,1]-1)*h,lo[1]+(p[:,0]-1)*h,lo[2]+(p[:,2]-1)*h]; m=trimesh.Trimesh(P,t,process=False)
if m.volume<0: m.invert()
import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
e=m.edges; k,l=cc(sp.csr_matrix((np.ones(len(e),'u1'),(e[:,0],e[:,1])),(len(m.vertices),)*2),False); b=np.bincount(l[m.faces[:,0]]); m.update_faces(l[m.faces[:,0]]==b.argmax()); m.remove_unreferenced_vertices(); trimesh.smoothing.filter_taubin(m,iterations=3); m.apply_transform(trimesh.transformations.rotation_matrix(np.radians(-3.),[0,1,0])); m.export('out/karl-f.ply'); say('mesh',len(m.faces),m.bounds.round(3).tolist())
