"""hull.py : cameras of ba.py refined with the outlines: a ray along the figure's edge in one photograph has to touch the figure in the others -> out/karl-cams.json"""
import sys; sys.argv=[sys.argv[0],'.4']
from ba import *
sol=s
import cv2,time
from scipy.ndimage import distance_transform_edt as edt
FILES=(('charles',2440),('karlf',1590),('karlw',2200),('karll',5000),('karlb',655)); SD=[];CON=[]; QS=(4,4,4,8,1)
for (n,low),Q in zip(FILES,QS):
    a=(cv2.imread(f'../matte/out/{n}-a.png',0)>127).astype('u1'); c,l,st,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(st[1:,4])).astype('u1'); full=a.copy(); full[low:]=1
    s=cv2.resize(full,None,fx=1/Q,fy=1/Q,interpolation=cv2.INTER_AREA); SD.append(((edt(s)-edt(1-s))*Q).astype('f4'))
    cs_,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); k=max(cs_,key=len)[:,0]; k=k[(k[:,1]<low-10)&(k[:,0]>3)&(k[:,0]<a.shape[1]-4)]; CON.append(k[np.linspace(0,len(k)-1,220).astype(int)].astype('f8'))
def sd(j,uv):
    s=SD[j]; Q=QS[j]; H,W_=s.shape; m=np.stack([uv[...,0]/Q,uv[...,1]/Q],-1).astype('f4'); out=cv2.remap(s,m[...,0],m[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); return out
def touch(cs):
    r=[]
    for j in range(5):
        E,R,f,m=cs[j]; d=np.c_[(CON[j]-m)/f,np.ones(len(CON[j]))]@R; mid=np.hypot(E[0],E[2]); t=np.linspace(mid-.8,mid+.8,150); P=E+d[:,None]*t[None,:,None]
        low=None
        for k in range(5):
            if k==j: continue
            v=sd(k,proj(cs[k],P))*np.linalg.norm(cs[k][0][[0,2]])/cs[k][2][0]; low=v if low is None else np.minimum(low,v)
        r.append(low.max(1))
    return r
if __name__=='__main__':
    say=lambda t,x:print(t,[(np.quantile(-np.minimum(q,0)*1000,[.5,.8,.95])).round(1).tolist() for q in touch(unpack(x)[0])],'mm missed')
    say('before',sol.x); t=time.time()
    def full(x): return np.r_[res(x)*.5,np.minimum(np.concatenate(touch(unpack(x)[0]))-.001,0)/.006]
    # the points follow their cameras: only the cameras by differences
    x=sol.x
    r=least_squares(full,x,loss='soft_l1',max_nfev=25,x_scale='jac',diff_step=1e-5); x=r.x; say('after',x); print(round(time.time()-t),'s',r.nfev)
    cs,P=unpack(x)
    for j,(E,R,f,m) in enumerate(cs): print('PFWLB'[j],'eye',E.round(2),'az',np.degrees(np.arctan2(E[0],E[2])).round(1),'dist',np.hypot(E[0],E[2]).round(2),'f',f.round(),'my',m[1].round())
    for i,n in enumerate(names): print(n.ljust(7),P[i].round(3),[ (proj(cs[j],P[i])-u).round(0).tolist() for (a,j,u) in I if a==i])
    json.dump([dict(C=E.tolist(),R=R.tolist(),f=f.tolist(),c=m.tolist()) for E,R,f,m in cs],open('out/karl-cams.json','w')); json.dump([[P[i].tolist(),j,list(u)] for i,j,u in I if names[i] not in('top','curl','elbow','tail','finger')],open('out/karl-points.json','w'))
