"""flow.py : what of the bent reliefs still lies beside each other between the photographs -> out/karl-flow.npz (matches in photo pixels)"""
import numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt
D=np.load('out/karl-Z.npz'); V=[]
for j in range(5):
    Z=D[f'Z{j}'].astype('f4'); m=D[f'm{j}'].astype('u1'); c=D[f'c{j}']; E,R=c[:3],c[3:12].reshape(3,3); fx,fy,mx,my,px,x0,y0,s=c[12:]; em=cv2.erode(m,np.ones((5,5)))>0; i=edt(~em,return_distances=False,return_indices=True); Z=Z[tuple(i)]; Zs=cv2.GaussianBlur(Z,(0,0),1.5); gy,gx=np.gradient(Zs); n=np.stack([gx/px,gy/px,-np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=2,keepdims=True); V.append(dict(Z=Z,m=em,E=E,R=R,fx=fx,fy=fy,mx=mx,my=my,px=px,x0=x0,y0=y0,s=s,n=(n@R).astype('f4')))
out={}
for i,j in ((0,3),(0,1),(3,1),(1,2),(3,4),(0,4),(0,2)):
    a,b=V[i],V[j]; H,W=b['Z'].shape; v,u=np.mgrid[0:H,0:W].astype('f4'); q=np.stack([(u-b['mx'])/b['fx']*b['Z'],(v-b['my'])/b['fy']*b['Z'],b['Z']],-1); P=q@b['R']+b['E']; w=(P-a['E'])@a['R'].T; ua=(a['mx']+a['fx']*w[...,0]/w[...,2]).astype('f4'); va=(a['my']+a['fy']*w[...,1]/w[...,2]).astype('f4'); g=lambda A:cv2.remap(A,ua,va,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
    ok=b['m']&(np.abs(g(a['Z'])-w[...,2])<.035)&(g(a['m'].astype('f4'))>.9); vd=(b['E']-P); vd/=np.linalg.norm(vd,axis=2,keepdims=True); na=g(a['n']); va_=(a['E']-P); va_/=np.linalg.norm(va_,axis=2,keepdims=True); ok&=((na*va_).sum(2)>.35)&((b['n']*vd).sum(2)>.35)
    F=[]; T=[]
    for L in ((.6,.6,.5),(-.6,.6,.5),(0,-.7,.7)):
        L=np.array(L)@b['R']*[1,1,1]; x=np.clip(na@L*.5+.5,0,1); y=np.clip(b['n']@L*.5+.5,0,1); hp=lambda z:np.clip(128+300*(z-cv2.GaussianBlur(z,(0,0),25)),0,255); X=np.where(ok,hp(np.where(ok,x,.5).astype('f4')),128).astype('u1'); Y=np.where(ok,hp(np.where(ok,y,.5).astype('f4')),128).astype('u1'); d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setPatchSize(16); d.setPatchStride(4); d.setFinestScale(1); F.append(d.calc(Y,X,None)); T.append(cv2.GaussianBlur((Y.astype('f4')-128)**2,(0,0),12))
    F=np.array(F); f=np.median(F,0); sp=np.linalg.norm(F-f,axis=3).max(0); tx=np.min(T,0); good=(cv2.erode(ok.astype('u1'),np.ones((15,15)))>0)&(sp<4)&(tx>np.median(tx[ok])*.5 if ok.any() else ok)&(np.linalg.norm(f,axis=2)<45)
    if (i,j) in((0,3),(0,1),(1,2)): pass
    y,x=np.where(good); r=np.linalg.norm(f[good],axis=1)*b['px']*1000
    LOOK=1
    if len(y)<200 and (i,j)!=(1,2): print('PFWLB'[i]+'PFWLB'[j],'too little'); continue
    if (i,j) in((0,3),(0,1),(1,2)): import os; A=np.where(ok,(np.clip(na@(np.array([.6,.6,.5])@b['R'])*.5+.5,0,1)*255),30); B=np.where(b['m'],(np.clip(b['n']@(np.array([.6,.6,.5])@b['R'])*.5+.5,0,1)*255),0); C_=np.stack([A,B*0+30,B],-1).astype('u1'); S=np.concatenate([np.repeat(A[...,None],3,2),np.repeat(B[...,None],3,2),C_],1).astype('u1'); cv2.imwrite(f'../tmp/ov{i}{j}.jpg',S)
    # one per cell
    cell=(y//28)*1000+x//28; _,k=np.unique(cell+np.random.default_rng(0).permutation(len(y))*0,return_index=True); k=k[np.random.default_rng(1).permutation(len(k))[:220]]; y,x=y[k],x[k]; tx_,ty_=x+f[y,x,0],y+f[y,x,1]; sa=lambda A:cv2.remap(A,tx_.astype('f4')[:,None],ty_.astype('f4')[:,None],cv2.INTER_LINEAR)[:,0]
    out[f'{i}{j}']=np.c_[sa(ua)/a['s']+a['x0'],sa(va)/a['s']+a['y0'],x/b['s']+b['x0'],y/b['s']+b['y0']]; print('PFWLB'[i]+'PFWLB'[j],'overlap',ok.mean().round(3),'sure',good.mean().round(3),'beside each other mm',np.quantile(r,[.25,.5,.9]).round(1),'mean shift',(f[good].mean(0)*b['px']*1000).round(1),'matches',len(k))
np.savez('out/karl-flow.npz',**out)
