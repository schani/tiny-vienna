# blend.py field : lays the photographs of a field over one another, each fitted to those before it in place and colour
from warp import *
ORDER=dict(
 low=['Kuppelfresko_des_Prunksaales.J','ÖNB_18','2019_(12)','2019_(08)','ÖNB_28','ÖNB_9','stitched_9','2019_(10)','2025','ÖNB_4','20180506-14','Kuppel_1'],
 crown=['Kuppelfresko_des_Prunksaales.J','2019_(10)','2025','20180506-14','2019_(08)','stitched_11'],
 war=['20180506-12','Bogen_1','Deckenmalerei_vom','2019_(_03','2019_(14)','ÖNB_31','2019_(05)','2019_(12)','stitched_5','ÖNB_18','Bogen_2'],
 peace=['20180506-22','20180506-23','Deckenmalerei_zweite','20180506-25','2019_(11)','ÖNB_7','ÖNB_4'])
#['Kuppelfresko_des_Prunksaales.J','stitched_5','2019_(12)','ÖNB_18','2019_(05)']
#['Kuppelfresko_des_Prunksaales.J','2019_(11)','ÖNB_4','ÖNB_7','Kuppel_1','2019_(06)']
ORDER['l-38']=0
ORDER['l-19.3']=['_055','_052','ÖNB_18','2019_(05)','stitched_7','stitched_5']; ORDER['l-19.5']=['Bogen_1','20180506-12','2019_(14)']
ORDER['l+19.3']=['2019_(11)','ÖNB_7','ÖNB_4']; ORDER['l+19.5']=['20180506-21','stitched_7','20180506-25']; ORDER['l-38']=['ÖNB_31']; ORDER['l+38']=['ÖNB_7']
G=lambda a,s: cv2.GaussianBlur(a,(0,0),s)
def fit(ref,rm,o,mk,px,big,flow=True):
    """displacement field (in the pixels given) that takes the picture onto what is there"""
    h,w=rm.shape; g=[cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(np.clip(a,0,255).astype('u1'),6)) for a in (ref,o)]; both=cv2.erode((rm&mk).astype('u1'),np.ones((5,5)))
    if both.mean()<.01: return None
    S=cv2.SIFT_create(9000,contrastThreshold=.01); K=[S.detectAndCompute(a,both*255) for a in g]; dx=np.zeros((h,w,2),'f4')
    if min(len(k[0]) for k in K)>30:
        r=lambda d: np.sqrt(d/(d.sum(1,keepdims=True)+1e-6)); M=[a for a,b in cv2.BFMatcher().knnMatch(r(K[0][1]),r(K[1][1]),k=2) if a.distance<.85*b.distance]; p=np.array([K[0][0][a.queryIdx].pt for a in M]); q=np.array([K[1][0][a.trainIdx].pt for a in M]); d=q-p; ok=np.hypot(*d.T)<big; p,d=p[ok],d[ok]
        if len(p)>12:
            # neighbours agree
            D=np.hypot(p[:,None,0]-p[None,:,0],p[:,None,1]-p[None,:,1]) if len(p)<5000 else None
            if D is None: i=np.random.default_rng(1).choice(len(p),5000,False); p,d=p[i],d[i]; D=np.hypot(p[:,None,0]-p[None,:,0],p[:,None,1]-p[None,:,1])
            nn=np.argsort(D,1)[:,1:12]; med=np.median(d[nn],1); ok=np.hypot(*(d-med).T)<max(2.5,.04*px); p,d=p[ok],d[ok]
            if len(p)>12:
                num=np.zeros((h,w,3),'f4'); np.add.at(num,(p[:,1].astype(int).clip(0,h-1),p[:,0].astype(int).clip(0,w-1)),np.c_[d,np.ones(len(d))]); acc=np.zeros((h,w,3),'f4')
                for s,wt in ((px*.35,1.),(px*.9,.02),(px*3,1e-4)): acc+=wt*G(num,s)*s*s
                dx=(acc[...,:2]/(acc[...,2:]+1e-12)).astype('f4'); print('   seen in both',len(p),'moved',np.round(np.median(np.hypot(*d.T))/px*100,1),'cm',end='')
    if not flow: print(); return dx if dx.any() else None
    X,Y=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4')); g1=cv2.remap(g[1],X+dx[...,0],Y+dx[...,1],1); f=cv2.DISOpticalFlow_create(2); f.setFinestScale(1); f.setPatchSize(12); fl=f.calc(cv2.GaussianBlur(g[0],(0,0),1),cv2.GaussianBlur(g1,(0,0),1),None); b=both.astype('f4'); far=np.hypot(fl[...,0],fl[...,1])>px*.25; b[far]=0; s=px*.12; fl=G(fl*b[...,None],s)/(G(b,s)[...,None]+.02); return dx+fl
def run(reg,order=None,tmpl=None,weak=None,out=None,only=None):
    m=load('cams5.json'); f=atlas.F[reg]; W,Hh=f['w'],f['h']; tot=np.zeros((Hh,W,3),'f4'); ws=np.zeros((Hh,W),'f4');
    if weak is not None: ws=(weak[...,3]>0)*1e-9; ws=ws.astype('f4'); tot=weak[...,:3]*ws[...,None]
    st=3 if min(W,Hh)>600 else 1; X=atlas.points(reg,8); px=1/np.median(np.linalg.norm(X[:,1:]-X[:,:-1],axis=-1))*8 if reg!='low' else 100.; log=[]
    for key in (order or ORDER[reg]):
        L=[n for n in m if key in n and 'Group' not in n]
        if not L: print('missing',key); continue
        n=L[0]; c=m[n]; o,q=warp(n,c,reg,1)
        if o is None: continue
        mk=q>0; mk=cv2.erode(mk.astype('u1'),np.ones((9,9)))>0
        # burnt out
        mk&=G((o.min(-1)>250).astype('f4'),4)<.3; o=o.astype('f4')
        if only is not None: mk&=only
        if tmpl is not None and not log:
            from scipy.interpolate import RBFInterpolator
            t=np.array(tmpl,float)*2; gx,gy=np.meshgrid(np.arange(0,W,16),np.arange(0,Hh,16)); d=RBFInterpolator(t[:,:2],t[:,2:]-t[:,:2],smoothing=2000,degree=1)(np.c_[gx.ravel(),gy.ravel()]).reshape(*gx.shape,2).astype('f4')/st
            d=cv2.resize(d,(W,Hh),interpolation=1)*st; X0,Y0=np.meshgrid(np.arange(W,dtype='f4'),np.arange(Hh,dtype='f4')); mx,my=X0+d[...,0],Y0+d[...,1]; o=cv2.remap(o,mx,my,2,borderMode=1); q=cv2.remap(q,mx,my,1,borderValue=0); mk=cv2.remap(mk.astype('u1'),mx,my,0,borderValue=0)>0
        if ws.max()>0:
            cur=tot/(ws[...,None]+1e-12); have=ws>0; sm=lambda a,i=3: cv2.resize(a,(W//st,Hh//st),interpolation=i); d=fit(sm(cur),sm(have.astype('u1'),0)>0,sm(o),sm(mk.astype('u1'),0)>0,px/st,px/st*1.3)
            if d is not None:
                d=cv2.resize(d,(W,Hh),interpolation=1)*st; X0,Y0=np.meshgrid(np.arange(W,dtype='f4'),np.arange(Hh,dtype='f4')); mx,my=X0+d[...,0],Y0+d[...,1]; o=cv2.remap(o,mx,my,2,borderMode=1); q=cv2.remap(q,mx,my,1,borderValue=0); mk=cv2.remap(mk.astype('u1'),mx,my,0,borderValue=0)>0
            # colour: slow differences go, first of all the overall one
            k=4; z=lambda a: cv2.resize(a,(W//k,Hh//k),interpolation=3); B=(z((have&mk).astype('f4'))>.99).astype('f4'); a,b=np.log(np.clip(z(cur),3,255)),np.log(np.clip(z(o),3,255)); r=(a-b)*B[...,None]
            if B.sum()>50:
                gl=np.median((a-b)[B>0],0); num=np.zeros_like(r); den=np.zeros(B.shape,'f4')
                for s,wt in ((px*.35/k,1.),(px*1.5/k,.03)): num+=wt*G(r-gl*B[...,None],s); den+=wt*G(B,s)
                g=gl+num/(den[...,None]+.004); o*=np.exp(np.clip(cv2.resize(g.astype('f4'),(W,Hh),interpolation=1),-1.6,1.6))
        edge=cv2.distanceTransform(cv2.copyMakeBorder(mk.astype('u1'),1,1,1,1,0),2,3)[1:-1,1:-1]; w=(np.clip(q,0,1.25*px)/px)**8*np.clip(edge/(px*.5),0.0005,1)**2*mk; w=w.astype('f4'); tot+=np.clip(o,0,255)*w[...,None]; ws+=w; log.append(n); print('  ',n[-40:],round(float(mk.mean()),2),flush=True)
    res=tot/(ws[...,None]+1e-12); name=out or reg; np.save(R0+f'fres/b-{name}.npy',np.dstack([np.clip(res,0,255),(ws>0)*255]).astype('u1')); cv2.imwrite(R0+f'tmp/b-{name}.jpg',np.clip(res,0,255).astype('u1')); print(reg,'covered',(ws>0).mean().round(3))
# the same ornaments in the wing of war and, as the photograph falls, in that of peace
T22=[(663,527,629,511),(1288,527,1221,565),(980,275,968,334),(978,775,921,779),(983,187,968,254),(977,858,921,847),(670,165,676,176),(655,865,592,856),(1298,180,1251,304),(1303,870,1227,850),(1060,370,1045,416),(1060,700,1015,712),(888,370,885,412),(888,700,868,695)]
if __name__=='__main__':
    for r in sys.argv[1:]:
        X=lambda a,b:(lambda u:(u>a)&(u<b))(9.2+29.45*(np.arange(2816)+.5)/2816)[None,:].repeat(2048,0)
        if r=='war-out': run('war',['20180506-12','Bogen_1','Deckenmalerei_vom','2019_(_03','2019_(14)','ÖNB_31'],only=X(20.9,39),out=r)
        elif r=='peace-out': run('peace',['20180506-22','20180506-23','Deckenmalerei_zweite','20180506-25'],tmpl=T22,only=X(20.9,39),out=r)
        elif r=='peace-in': run('peace',['2019_(11)','ÖNB_7','ÖNB_4'],only=X(9,19.42),out=r)
        elif r=='war-in': run('war',['2019_(05)','ÖNB_18'],weak=np.load(R0+'fres/b-peace-in.npy'),only=X(9,19.42),out=r)
        else: run(r)
