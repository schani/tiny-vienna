# the fields put together: evened out, holes filled, all on one sheet
from cam import *; import atlas
G=lambda a,s: cv2.GaussianBlur(a,(0,0),s)
L=lambda n: np.load(R0+f'fres/b-{n}.npy')
def get(n): a=L(n); return a[...,:3].astype('f4'),(a[...,3]>0).astype('f4')
def soft(a,m,s): return G(a*m[...,None],s)/(G(m,s)[...,None]+1e-4)
def fill(a,m,b,bm,s=14):
    """b where a is missing, its colour brought to that of a near by"""
    k=8; h,w=m.shape; z=lambda x: cv2.resize(x,(w//k,h//k),interpolation=3); both=z(m*bm); r=np.log(np.clip(z(a),4,255))-np.log(np.clip(z(b),4,255)); gl=(r*both[...,None]).sum((0,1))/(both.sum()+1e-3) if both.sum()>20 else 0; g=gl+(G((r-gl)*both[...,None],20)/(G(both,20)[...,None]+.02) if both.sum()>20 else 0); b=b*np.exp(cv2.resize((g*np.ones_like(r)).astype('f4'),(w,h)))
    e=cv2.distanceTransform(cv2.copyMakeBorder((m>0).astype('u1'),1,1,1,1,1),2,3)[1:-1,1:-1]; al=np.clip(e/s,0,1)*(m>0); al=np.where(bm>0,al,(m>0)*1.)[...,None]; return a*al+b*(1-al),np.maximum(m,bm)
def rest(a,m):
    if m.min()>0: return a
    h,w=m.shape; k=8; z=lambda x: cv2.resize(x,(w//k,h//k),interpolation=3); A,M=z(a*m[...,None]),z(m); o=np.zeros_like(A); n=np.zeros_like(M)
    for s in (.7,1.5,5,15,50): f=G(A,s); w_=G(M,s); q=(n==0)&(w_>.02); o[q]=(f/(w_[...,None]+1e-6))[q]; n[q]=1
    return np.where(m[...,None]>0,a,cv2.resize(o,(w,h),interpolation=1))
def even(a,m,mates,s,amount=.85,k=16):
    """slow differences of brightness and colour between places painted alike are the photographers' light, not the painter's"""
    h,w=m.shape; z=lambda x: cv2.resize(x,(w//k,h//k),interpolation=3); Q=[(z(x),z(y)) for x,y in [(a,m)]+mates]; S=[np.log(soft(np.clip(x,3,255),np.clip(y,0,1),s/k)+2) for x,y in Q]; W=[np.clip(G(np.clip(y,0,1),s/k),0,1)[...,None]+1e-3 for _,y in Q]; t=sum(x*y for x,y in zip(S,W))/sum(W); return a*np.exp(np.clip(cv2.resize((amount*(t-S[0])).astype('f4'),(w,h)),-1.4,1.4))
def tone(a,g,k): return 255*np.clip(a/255,0,1)**g*k
A=np.zeros((atlas.H,atlas.W,3),'f4')
def put(n,a): f=atlas.F[n]; A[f['y']:f['y']+f['h'],f['x']:f['x']+f['w']]=a
# --- wings
wo,wm=get('war-out'); po,pm=get('peace-out'); wi,wim=get('war-in'); pi,pim=get('peace-in'); W=2816
U=lambda x: int((x-9.2)/29.45*W)
wm[:, :U(21.2)]=0; pm[:, :U(21.7)]=0; wm[:, U(38.2):]=0; pm[:, U(37.2):]=0; wm[int(.925*2048):]=0; wm[:int(.095*2048)]=0; pm[int(.925*2048):]=0; pm[:int(.10*2048)]=0
# what woodwork the masks let through: nothing on the vault is as red as walnut
f=lambda a,m: (m*(cv2.dilate(((a[...,2]>a[...,1]*1.45)&(a[...,2]<150)&(np.abs(np.arange(2048)-1024)[:,None]>820)).astype('u1'),np.ones((15,15)))==0)).astype('f4')
wm=f(wo,wm); pm=f(po,pm); wim=f(wi,wim); pim=f(pi,pim)
fl=lambda x: x[::-1].copy()
def side(a,m,o,om):
    a,m=fill(a,m,fl(a),fl(m)); 
    # the end of the bay after its beginning, mirrored about the window
    c=(29.7-9.2)/29.45*W; X,Y=np.meshgrid(np.arange(W,dtype='f4'),np.arange(2048,dtype='f4')); mx=2*c-X; b=cv2.remap(a,mx,Y,1,borderValue=0); bm=cv2.remap(m,mx,Y,0,borderValue=0); a,m=fill(a,m,b,bm); return fill(a,m,o,om)
wo2,wm2=side(wo,wm,po,pm); po2,pm2=side(po,pm,wo,wm)
wo2=even(wo2,wm2,[(fl(wo2),fl(wm2)),(po2,pm2),(fl(po2),fl(pm2))],260,.75); po2=even(po2,pm2,[(fl(po2),fl(pm2)),(wo2,wm2),(fl(wo2),fl(wm2))],260,.9)
# band of coffers with its beads, laid twice over what is seen too flat beside the oval
def refl(a,lo=.10,hi=.92):
    a=a.copy(); i=int(lo*2048); a[:i]=a[i:2*i][::-1]; j=int(hi*2048); n=2048-j; a[j:]=a[j-n:j][::-1]; return a
wo2=refl(wo2); po2=refl(po2); band=wo2[:,1490:1752].copy(); band[1024:]=band[:1024][::-1]; bw=[(U(13.35),U(16.0)),(U(10.55),U(13.35))]
def inner(a,m,seam):
    a,m=fill(a,m,fl(a),fl(m)); keep=np.zeros_like(m); keep[:,U(15.95):U(19.42)]=1; b=np.zeros_like(a); bm=np.zeros_like(m)
    for x0,x1 in bw: b[:,x0:x1]=cv2.resize(band,(x1-x0,2048),interpolation=3); bm[:,x0:x1]=1
    e=wo2[:,1478:1490]; b[:,:bw[1][0]]=cv2.resize(e,(bw[1][0],2048),interpolation=1); bm[:,:bw[1][0]]=1
    m=m*keep; k=np.log(np.median(wo2[600:1400,1500:1740].reshape(-1,3),0)/np.median(a[600:1400,U(16.2):U(18.8)][m[600:1400,U(16.2):U(18.8)]>0],0)); a=a*np.exp(k*np.array([1,1,1]))
    al=np.clip((np.arange(W)-U(15.95))/14,0,1)[None,:,None]; return np.where(bm[...,None]*(1-al)>0,b*(1-al)+a*al,a),np.maximum(m,bm)
pi2,pim2=inner(pi,pim,0); wi2,wim2=inner(wi,wim,0); wi2,wim2=fill(wi2,wim2,pi2,pim2)
pi2=even(pi2,pim2,[(fl(pi2),fl(pim2)),(wi2,wim2),(fl(wi2),fl(wim2))],200,.9); wi2=even(wi2,wim2,[(fl(wi2),fl(wim2)),(pi2,pim2),(fl(pi2),fl(pim2))],200,.9)
mid=U(20.1)
for n,i,im_,o,om in (('war',wi2,wim2,wo2,wm2),('peace',pi2,pim2,po2,pm2)): a=np.concatenate([i[:,:mid],o[:,mid:]],1); m=np.concatenate([im_[:,:mid],om[:,mid:]],1); a=refl(rest(a,m),.12,.88) if 0 else rest(a,m); a[:,U(19.42)-2:mid]=a[:,U(19.42)-6:U(19.42)-5]; a[:,mid:U(20.78)+3]=a[:,U(20.78)+6:U(20.78)+7]; sp=pi2[:,U(18.62):U(19.40)]; d1=U(21.5)-U(20.78); d2=W-U(37.9); al=np.clip(np.arange(d1)[::-1]/10,0,1)[None,:,None]; a[:,U(20.78):U(21.5)]=cv2.resize(sp[:,::-1],(d1,2048))*al+a[:,U(20.78):U(21.5)]*(1-al); al=np.clip(np.arange(d2)/10,0,1)[None,:,None]; a[:,U(37.9):]=cv2.resize(sp,(d2,2048))*al+a[:,U(37.9):]*(1-al); put(n,a)
# --- oval
lo,lm=get('low'); lo=rest(lo,lm); one=np.ones_like(lm); h=lambda x: np.roll(x[:, ::-1],0,1); r=lambda x: np.roll(x,4096,1); lo=np.concatenate([lo[:,-600:],lo,lo[:,:600]],1); o1=np.ones(lo.shape[:2],'f4'); core=lo[:,600:-600]; pad=lambda x: np.concatenate([x[:,-600:],x,x[:,:600]],1)
lo=even(lo,o1,[(pad(h(core)),o1),(pad(r(core)),o1),(pad(r(h(core))),o1)],170,.85)[:,600:-600]
cr,cm=get('crown'); cr=rest(cr,cm)
put('low',tone(lo,1.28,.93)); put('crown',tone(cr,1.28,.93))
# --- fields over the cornice
def aff(a,src,dst): h,w=a.shape[:2]; M=cv2.getAffineTransform(np.float32(src),np.float32(dst)); return cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
# from the pixels of an older sheet, 890 wide for 11.4 m, to metres, to pixels of this
Q=lambda x,y: [((x/890*2-1)*5.7/7.25+1)/2*1365,(1-((17.95-y/(480/(1200/890))*4.5)-13.45)/5.843)*550]
M_=lambda z,y: [(z/7.25+1)/2*1365,(1-(y-13.45)/5.843)*550]
T=[M_(0,17.76),M_(-5.47,13.47),M_(5.47,13.47)]
for n in ('l-19.3','l+19.3','l-19.5','l+19.5','l-38','l+38'):
    a,m=get(n); a=a.astype('f4')
    if n[2:]=='38': a,m=fill(a,m,a[:, ::-1].copy(),m[:, ::-1].copy())
    t={'l-19.5':[(472,122),(52,338),(822,338)],'l+19.5':[(447,72),(62,318),(830,318)]}.get(n)
    if t: a=aff(a,[Q(*p) for p in t],T); m=(aff(np.dstack([m]*3),[Q(*p) for p in t],T)[...,0]>.99).astype('f4')
    # the ring of coffers is the same left and right
    a,m=fill(a,m,a[:, ::-1].copy(),m[:, ::-1].copy()); a=rest(a,m)
    g=np.percentile(a.mean(-1)[150:530,300:1065],60); a=a*((105 if n[2:]=='38' else 120)/g)
    if n=='l-19.3': a=a*np.array([1.18,1.0,.95])
    put(n,a)
np.clip(A,0,255,out=A);  cv2.imwrite(R0+'fres/atlas.png',A.astype('u1')); cv2.imwrite(R0+'tmp/v3.jpg',cv2.resize(A.astype('u1'),(2048,1024),interpolation=3))
