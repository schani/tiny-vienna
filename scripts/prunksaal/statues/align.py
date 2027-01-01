"""align.py : depth of the five photographs of Charles VI in metres: each network depth bent as little as needed so that it lies inside every outline, touches at its own, and agrees with the others -> out/karl-Z.npz"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import json,numpy as np,cv2,torch,time
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as G
import torch.nn.functional as F
torch.set_num_threads(4); t0=time.time(); say=lambda *a:print(round(time.time()-t0,1),*a,flush=True)
V=[('charles',2440),('karlf',1590),('karlw',2225),('karll',5110),('karlb',655)]; C=json.load(open('out/karl-cams2.json')); PT=json.load(open('out/karl-points.json')); GH=1500; views=[]
for (n,low),c in zip(V,C):
    a=(cv2.imread(f'../matte/out/{n}-a.png',0)>127).astype('u1'); k,l,st,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(st[1:,4])).astype('u1'); y,x=np.where(a[:low]); m=.02*np.ptp(y); x0,x1,y0,y1=x.min()-m,x.max()+m,y.min()-m,low+m
    s=GH/(y1-y0); W=int((x1-x0)*s); A=np.float32([[s,0,-x0*s],[0,s,-y0*s]]); full=a.copy(); full[low:]=1
    yy,xx=np.mgrid[0:GH,0:W]; PX=(xx+.5)/s+x0; PY=(yy+.5)/s+y0; jv=len(views)
    # the photograph bent a little where matched points say so
    KW=np.load('out/karl-warp.npz'); k_=(KW['view']==jv)&(KW['w']>0); at,dd,ww=KW['at'][k_],KW['d'][k_],KW['w'][k_]; sg=.16*(y1-y0); num=np.zeros((GH//10+1,W//10+1,2)); den=np.full(num.shape[:2],.6); gx_,gy_=PX[::10,::10],PY[::10,::10]
    for q_,e_,w_ in zip(at,dd,ww): K_=w_*np.exp(-((gx_-q_[0])**2+(gy_-q_[1])**2)/2/sg**2); num[:K_.shape[0],:K_.shape[1]]+=K_[...,None]*e_; den[:K_.shape[0],:K_.shape[1]]+=K_
    wd=cv2.resize((num/den[...,None]).astype('f4'),(num.shape[1]*10,num.shape[0]*10),interpolation=cv2.INTER_CUBIC)[:GH,:W]; PX=PX+wd[...,0]; PY=PY+wd[...,1]; say(n,'bent by mm',np.quantile(np.linalg.norm(wd,axis=2)*KW['mm'][jv],[.5,.95]).round(1))
    r_=lambda A,f_,bv=0:cv2.remap(A,(PX-.5).astype('f4'),(PY-.5).astype('f4'),f_,borderMode=cv2.BORDER_CONSTANT,borderValue=bv); mask=r_(cv2.GaussianBlur(a*255,(0,0),max(.01,.4/s)) if s<1 else a*255,cv2.INTER_LINEAR)>127; full=r_(full,cv2.INTER_NEAREST); full[int((low-y0)*s):]=1
    D=np.load(f'out/{n}-depth.npz')
    def lay(tag):
        p,q,r,t=D[tag+'-box']; g=D[tag]; u=(PX-p)/(q-p)*g.shape[1]-.5; v=(PY-r)/(t-r)*g.shape[0]-.5; ok=(u>4)&(v>4)&(u<g.shape[1]-5)&(v<g.shape[0]-5); w=np.clip(np.minimum(np.minimum(u,g.shape[1]-u),np.minimum(v,g.shape[0]-v))/90-.05,0,1)*ok; return cv2.remap(g,u.astype('f4'),v.astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),w
    base,_=lay('all'); em=cv2.erode(mask.astype('u1'),np.ones((9,9)))>0; 
    for tag in ('p0','p1','p2','head'):
        g,w=lay(tag); ok=em&(w>.3)
        if ok.sum()<2000: continue
        X=np.stack([g,xx/W,yy/GH,np.ones_like(g)],-1); o=ok.copy()
        for _ in range(8): M=X[o]; q=np.linalg.lstsq(M,base[o],rcond=None)[0]; r=np.abs(X@q-base); o=ok&(r<2.5*np.median(r[o])+1e-6)
        f=X@q; in_=em&(w>0); lo=lambda z:cv2.GaussianBlur(np.where(in_,z,0).astype('f4'),(0,0),45)/np.maximum(cv2.GaussianBlur(in_.astype('f4'),(0,0),45),.02); f=f+lo(base-f); w=w*w*(3-2*w); base=base*(1-w)+f*w
    R=np.array(c['R']); E=np.array(c['C']); fx,fy=np.array(c['f'])*s; mx,my=(np.array(c['c'])-[x0,y0])*s
    dist=np.linalg.norm(E-[0,2.85,.05]); md=np.median(base[em]); px=dist/fx
    sd=(edt(full)-edt(1-full))*px
    views.append(dict(n=n,E=E,R=R,fx=fx,fy=fy,mx=mx,my=my,W=W,d=(base-md)/md*dist,dist=dist,mask=mask,em=em,sd=sd.astype('f4'),px=px,s=s,x0=x0,y0=y0)); say(n,'grid',(GH,W),'mm per pixel',round(px*1000,2),'distance',round(dist,2),'raw relief m',np.quantile(((base-md)/md*dist)[em],[.02,.98]).round(3))
T=lambda a:torch.tensor(np.asarray(a,'f4')); N=len(views)
for v in views: v['tE'],v['tR']=T(v['E']),T(v['R']); v['tsd']=T(v['sd'])[None,None]; v['td']=T(v['d'])[None,None]; v['tm']=T(cv2.erode(v['mask'].astype('u1'),np.ones((7,7))))[None,None]
CG=(12,5); a=torch.nn.Parameter(torch.tensor([.18,.15,.15,.135,.105])); B=[torch.nn.Parameter(torch.zeros(1,1,*CG)) for _ in views]; B2=[torch.nn.Parameter(torch.zeros(1,1,44,18)) for _ in views]; A2=[torch.nn.Parameter(torch.zeros(1,1,4,2)) for _ in views]
def samp(img,u,v,W,mode='bilinear'): g=torch.stack([(u+.5)/W*2-1,(v+.5)/GH*2-1],-1)[None,None]; return F.grid_sample(img,g,mode=mode,padding_mode='border',align_corners=False)[0,0,0]
def Zof(j,u,v): w=views[j]; d=samp(w['td'],u,v,w['W']); return w['dist']+d*(a[j]+samp(A2[j],u,v,w['W'],'bicubic'))+samp(B[j],u,v,w['W'],'bicubic')+samp(B2[j],u,v,w['W'],'bicubic')
def lift(j,u,v,Z): w=views[j]; q=torch.stack([(u-w['mx'])/w['fx']*Z,(v-w['my'])/w['fy']*Z,Z],-1); return q@w['tR']+w['tE']
def put(k,P): w=views[k]; q=(P-w['tE'])@w['tR'].T; return w['mx']+w['fx']*q[:,0]/q[:,2],w['my']+w['fy']*q[:,1]/q[:,2],q[:,2]
import os,sys
SCALE=[]
for j,w in enumerate(views):
    q=[(p,x,y) for p,k,(x,y) in PT if k==j]; Pq=np.array([p for p,_,_ in q]); u=(np.array([x for _,x,_ in q])-w['x0'])*w['s']; v=(np.array([y for _,_,y in q])-w['y0'])*w['s']; z=(Pq-w['E'])@w['R'][2]-w['dist']
    d=samp(w['td'],T(u),T(v),w['W']).numpy(); o=[]
    for M in (np.c_[d,np.ones_like(d)],np.c_[d,np.ones_like(d),(v-GH/2)/GH],np.c_[d,np.ones_like(d),(v-GH/2)/GH,(u-w['W']/2)/GH]):
        wt=np.ones(len(d))
        for _ in range(30): r=z-M@(q_:=np.linalg.lstsq(M*wt[:,None],z*wt,rcond=None)[0]); wt=1/np.sqrt(1+(r/.015)**2)
        o.append((q_.round(3).tolist(),round(float(np.median(np.abs(r))*1000),1)))
    say(w['n'],len(d),'scale of the network depth',o,'relief then m',np.round(np.quantile(w['d'][w['em']],[.02,.98])*o[1][0][0],2))
if os.environ.get('ONLY'): sys.exit()
rng=np.random.default_rng(0); con=[]
for j,w in enumerate(views):
    cc,_=cv2.findContours(w['mask'].astype('u1'),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); k=max(cc,key=len)[:,0]; k=k[(k[:,1]<(V[j][1]-w['y0'])*w['s']-15)&(k[:,0]>2)&(k[:,0]<w['W']-3)]
    ct=w['d']*0; e=cv2.erode(w['mask'].astype('u1'),np.ones((3,3)),iterations=4); iy,ix=np.where(e>0); from scipy.spatial import cKDTree; _,q=cKDTree(np.c_[ix,iy]).query(k); 
    u,v=T(k[:,0]),T(k[:,1]); best=None; tt=torch.linspace(-.75,.75,300)+w['dist']
    with torch.no_grad():
        L=[]
        for t in tt:
            P=lift(j,u,v,torch.full_like(u,float(t))); L.append(torch.stack([samp(views[m]['tsd'],*put(m,P)[:2],views[m]['W']) for m in range(N) if m!=j]).min(0).values)
        L=torch.stack(L); near=L>=(L.max(0).values-.004).clamp(max=.0)-.0; lo=torch.where(near,tt[:,None],torch.tensor(99.)).min(0).values; hi=torch.where(near,tt[:,None],torch.tensor(-99.)).max(0).values
    con.append((T(ix[q]),T(iy[q]),lo,hi)); say(w['n'],'edge depth known within mm',((hi-lo).quantile(torch.tensor([.1,.5,.9]))*1000).round().tolist())
opt=torch.optim.Adam([dict(params=[a],lr=0.),dict(params=B,lr=.004),dict(params=A2,lr=.002),dict(params=B2,lr=.0)]); hub=lambda x,c:(torch.sqrt(1+(x/c)**2)-1)*c*c
ems=[np.argwhere(w['em']) for w in views]
for it in range(1100):
    if it==700:
        for g in opt.param_groups: g['lr']*=.25
        opt.param_groups[3]['lr']=.0012
    loss=0; stat=[]; tau=.10*(1-min(it,1000)/1000)+.02
    S=[]
    for j,w in enumerate(views):
        q=ems[j][rng.integers(len(ems[j]),size=2500)]; u,v=T(q[:,1]),T(q[:,0]); Z=Zof(j,u,v); P=lift(j,u,v,Z)
        for k in range(N):
            if k==j: continue
            uu,vv,z=put(k,P); sd=samp(views[k]['tsd'],uu,vv,views[k]['W']); loss=loss+(hub(F.relu(-sd-(.015 if k in(1,4) else .002)),.02)).mean()*400
            ok=(samp(views[k]['tm'],uu,vv,views[k]['W'])>.95); df=Zof(k,uu,vv)-z
            # in front of what the other one saw: impossible; behind it: only counts when near
            m=ok&(df.abs()<tau); loss=loss+(hub(df,.01)*m).sum()/2500*150; f=ok&(df>=tau); loss=loss+(hub(df.clamp(max=.3),.02)*f).sum()/2500*60
            if it%200==199: stat.append(f"{'PFWLB'[j]}{'PFWLB'[k]} {float(m.float().mean()):.2f}:{float(df[m].abs().median())*1000 if m.any() else -1:.0f}")
        u,v,lo,hi=con[j]; z=Zof(j,u,v); wide=hi-lo; bad=F.relu(lo-z)+F.relu(z-hi); loss=loss+(hub(bad,.02)).mean()*200
        reg=B[j]; loss=loss+.05*(((reg[...,1:,:]-reg[...,:-1,:])**2).mean()+((reg[...,1:]-reg[...,:-1])**2).mean())*40+400*(A2[j]**2).mean()+60*(B2[j]**2).mean()+150*(((B2[j][...,1:,:]-B2[j][...,:-1,:])**2).mean()+((B2[j][...,1:]-B2[j][...,:-1])**2).mean())
    for p,j,(x,y) in PT:
        w=views[j]; u,v=T([(x-w['x0'])*w['s']]),T([(y-w['y0'])*w['s']]); loss=loss+hub(Zof(j,u,v)-float((np.array(p)-w['E'])@w['R'][2]),.01).sum()*2
    opt.zero_grad(); loss.backward(); opt.step()
    if it%200==199: say(it+1,'loss',round(float(loss),4),'scale',a.detach().numpy().round(2),'|',' '.join(stat))
out={}
with torch.no_grad():
    for j,w in enumerate(views):
        v,u=torch.meshgrid(torch.arange(GH).float(),torch.arange(w['W']).float(),indexing='ij'); Z=Zof(j,u.reshape(-1),v.reshape(-1)).reshape(GH,w['W']).numpy(); out[f'Z{j}']=Z; out[f'sd{j}']=w['sd']; out[f'm{j}']=w['mask']; out[f'c{j}']=np.r_[w['E'],w['R'].ravel(),w['fx'],w['fy'],w['mx'],w['my'],w['px'],w['x0'],w['y0'],w['s']]
np.savez('out/karl-Z.npz',**out); say('done')
