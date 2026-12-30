from cam import *
F=lambda k: next(f for f in glob.glob(R0+'src/p3840/*')+glob.glob(R0+'src/p1920/*') if k in f)
S=cv2.SIFT_create(9000,contrastThreshold=.015); G={}
for k in ['20180506-22','20180506-23']:
    im=cv2.imread(F(k),0); im=cv2.resize(im,(1920,1920*im.shape[0]//im.shape[1]),interpolation=3); a,d=S.detectAndCompute(im,None); G[k]=(np.array([p.pt for p in a]),np.sqrt(d/(d.sum(1,keepdims=True)+1e-6)),im)
def ma(a,b):
    M=[x for x,y in cv2.BFMatcher().knnMatch(G[a][1],G[b][1],k=2) if x.distance<.8*y.distance]; p=G[a][0][[x.queryIdx for x in M]]; q=G[b][0][[x.trainIdx for x in M]]; H,i=cv2.findHomography(p,q,cv2.USAC_MAGSAC,8); print(a,b,len(M),int(i.sum())); return p,q,i,H
from scipy.optimize import least_squares; from scipy.spatial.transform import Rotation as Ro
m=load('cams2.json'); c=next(c for n,c in m.items() if '20180506-23' in n); n22=os.path.basename(F('20180506-22'))
p,q,i,H=ma('20180506-22','20180506-23'); i=i.ravel()>0; p,q=p[i],q[i]
# rays of 23
x=(q-[c['cx'],c['cy']])/c['f']; r=x.copy()
for _ in range(20): g=1+c['k']*(r**2).sum(1,keepdims=True); r=x/g
d=np.c_[r,np.ones(len(r))]@np.array(c['R'])
best=None
for f0 in (900,1200,1800,2500):
    xx=np.c_[(p-[960,640])/f0,np.ones(len(p))]; xx/=np.linalg.norm(xx,axis=1,keepdims=True); dd=d/np.linalg.norm(d,axis=1,keepdims=True); R0_=Ro.align_vectors(xx,dd)[0]
    def cam(v): return dict(w=1920,h=1280,f=v[3]*1000,cx=960,cy=640,k=v[4],C=c['C'],R=(Ro.from_rotvec(v[:3])*R0_).as_matrix())
    fn=lambda v:(lambda u:np.nan_to_num(np.r_[u[0]-p[:,0],u[1]-p[:,1]],nan=99))(proj(cam(v),d+np.array(c['C'])))
    s=least_squares(fn,[0,0,0,f0/1000,0],loss='cauchy',f_scale=3); e=np.median(abs(fn(s.x)))
    if best is None or e<best[0]: best=(e,cam(s.x),s.x)
print(best[0],best[2]); o=best[1]; o['R']=o['R'].tolist(); json.dump({n22:o},open(R0+'fres/r-p22.json','w'))
