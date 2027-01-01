"""match.py : features that two photographs of Charles VI share, kept when they fit the cameras' epipolar lines roughly and one smooth motion -> out/karl-match.npz"""
import cv2,numpy as np,json
N=[('charles','Statue_Charles_VI_Prunksaal_P_P_Strudel.jpg'),('karlf','karl-front.jpg'),('karlw','karl-wing.jpg'),('karll','karl-left.jpg'),('karlb','karl-back.png')]; C=json.load(open('out/karl-cams.json')); I=[]
for (n,f),low in zip(N,(2440,1590,2210,5080,655)):
    g=cv2.imread('p/'+f,0); a=cv2.imread(f'../matte/out/{n}-a.png',0); a[low:]=0; y=np.where(a>127)[0]; s=1500/np.ptp(y); g=cv2.resize(g,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); a=cv2.erode(cv2.resize(a,g.shape[::-1]),np.ones((9,9))); g=cv2.createCLAHE(3,(8,8)).apply(g); I.append((g,a,s))
S=cv2.SIFT_create(9000,contrastThreshold=.01,edgeThreshold=20); K=[]
for g,a,s in I: k,d=S.detectAndCompute(g,(a>127).astype('u1')*255); d=np.sqrt(d/(d.sum(1,keepdims=True)+1e-7)); K.append((np.array([q.pt for q in k]),np.array([q.angle for q in k]),d.astype('f4')))
def fund(i,j):
    a,b=C[i],C[j]; Ka,Kb=(np.array([[c['f'][0],0,c['c'][0]],[0,c['f'][1],c['c'][1]],[0,0,1]]) for c in (a,b)); Ra,Rb=np.array(a['R']),np.array(b['R']); R=Rb@Ra.T; t=Rb@(np.array(a['C'])-np.array(b['C'])); T=np.array([[0,-t[2],t[1]],[t[2],0,-t[0]],[-t[1],t[0],0]]); return np.linalg.inv(Kb).T@T@R@np.linalg.inv(Ka)
out={}; vis=[]
for i,j,tol,ra in ((0,3,.05,.86),(0,1,.05,.8),(3,1,.05,.8),(1,2,.05,.8),(3,4,.05,.85)):
    (p,pa,d),(q,qa,e)=K[i],K[j]; F=fund(i,j); P=p/I[i][2]; Q=q/I[j][2]; l=np.c_[P,np.ones(len(P))]@F.T; m=[]
    H=1500.; D=d@e.T
    dist=np.abs(l@np.c_[Q,np.ones(len(Q))].T)/np.linalg.norm(l[:,:2],axis=1)[:,None]*I[j][2]
    da=np.abs((pa[:,None]-qa[None]+180)%360-180); D=np.where((dist<tol*1500)&(da<35),D,-1); o=np.argsort(-D,1)[:,:2]; s1,s2=D[np.arange(len(p)),o[:,0]],D[np.arange(len(p)),o[:,1]]; back=D.argmax(0); ok=(back[o[:,0]]==np.arange(len(p)))&(np.sqrt(np.maximum(2-2*s1,0))<ra*np.sqrt(np.maximum(2-2*s2,1e-9)))&(s1>.7); a=p[ok]; b=q[o[ok,0]]
    # neighbours move alike
    for _ in range(3):
        if len(a)<8: break
        f=b-a; dd=np.linalg.norm(a[:,None]-a[None],axis=2); near=np.argsort(dd,1)[:,1:8]; med=np.median(f[near],1); keep=np.linalg.norm(f-med,axis=1)<22; a,b=a[keep],b[keep]
    print('PFWLB'[i]+'PFWLB'[j],'matches',len(a)); out[f'{i}{j}']=np.c_[a/I[i][2],b/I[j][2]]
np.savez('out/karl-match.npz',**out)
