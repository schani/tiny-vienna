# registers further photographs on a first mosaic of the fields
from warp import *; import pycolmap
BAD=['2019_(15)','2019_(01)','2019_(02)','INTERIOR','(66)','2007_009','ÖNB_11','ÖNB_32','_013','_051','_043']
def mosaic(m,reg,step,skip=BAD):
    best=None
    for n,c in m.items():
        if any(b in n for b in skip): continue
        o,q=warp(n,c,reg,step)
        if o is None: continue
        g=cv2.cvtColor(o,6).astype('f4'); mk=(q>0).astype('f4'); mu=cv2.GaussianBlur(g*mk,(0,0),40/step*4)/(cv2.GaussianBlur(mk,(0,0),40/step*4)+1e-3); s=np.sqrt(cv2.GaussianBlur((g-mu)**2*mk,(0,0),40/step*4)/(cv2.GaussianBlur(mk,(0,0),40/step*4)+1e-3))+6; g=np.clip(128+(g-mu)/s*45,0,255)
        q=np.minimum(q,110)
        if best is None: best=[g*0+128,q*0]
        k=q>best[1]; best[0][k]=g[k]; best[1][k]=q[k]
    return best[0].astype('u1'),best[1]
def sift(g,mask=None,n=12000): return cv2.SIFT_create(n,contrastThreshold=.015).detectAndCompute(g,mask)
if __name__=='__main__':
    m=load(); new=['Kuppelfresko_des_Prunksaales.JPG','Deckenmalerei_vom','Deckenmalerei_zweite','Bogen_1','Bogen_2','Kuppel_1','Kuppel_2','20250928','20180506-22','20180506-23','2019_(_03','2019_(14)','20180506-12','20180506-14','2019_(12)','2019_(11)','2019_(10)','ÖNB_18','ÖNB_5','ÖNB_28','2019_(06)','2019_(08)','stitched_11','stitched_9','20180506-25','2019_(05)']
    D=[];Xs=[]
    for reg in ['low','crown','war','peace','l-19.5','l-19.3','l+19.3','l+19.5']:
        g,q=mosaic(m,reg,2); cv2.imwrite(R0+f'tmp/m-{reg}.jpg',g); k,d=sift(g,(cv2.erode((q>0).astype('u1'),np.ones((9,9)))*255)); X=atlas.points(reg,2); uv=np.array([p.pt for p in k]); x=X[np.clip(uv[:,1].round().astype(int),0,X.shape[0]-1),np.clip(uv[:,0].round().astype(int),0,X.shape[1]-1)]; D.append(d); Xs.append(x); print(reg,len(k),flush=True)
    D=np.concatenate(D); Xs=np.concatenate(Xs); r=lambda d: np.sqrt(d/(d.sum(1,keepdims=True)+1e-6)); fl=cv2.FlannBasedMatcher(dict(algorithm=1,trees=4),dict(checks=48)); fl.add([r(D)]); fl.train()
    out={}
    for key in new:
        f=next(f for f in glob.glob(R0+'src/p3840/*')+glob.glob(R0+'src/p1920/*') if key in f); n=os.path.basename(f); im=cv2.imread(f); s=1920/im.shape[1]; im=cv2.resize(im,None,fx=s,fy=s,interpolation=3) if s<1 else im; h,w=im.shape[:2]
        k,d=sift(cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(im,6)),None,16000); M=[a for a,b in fl.knnMatch(r(d),k=2) if a.distance<.8*b.distance]; p2=np.array([k[a.queryIdx].pt for a in M]); p3=Xs[[a.trainIdx for a in M]]; old=m.get(n); best=None
        for f0 in ([old['f']] if old else [900,1300,1700,2200,3000]):
            cam=pycolmap.Camera(model='SIMPLE_RADIAL',width=w,height=h,params=[f0,w/2,h/2,0]); o=pycolmap.AbsolutePoseEstimationOptions(); o.ransac.max_error=10; o.estimate_focal_length=not old; rr=pycolmap.AbsolutePoseRefinementOptions(); rr.refine_focal_length=True; rr.refine_extra_params=True
            a=pycolmap.estimate_and_refine_absolute_pose(p2,p3,cam,o,rr)
            if a and (best is None or a['num_inliers']>best[0]): best=(a['num_inliers'],a,cam)
        if not best: print(key,len(M),'none'); continue
        N,a,cam=best; T=a['cam_from_world']; Rw=T.rotation.matrix(); C=-Rw.T@T.translation; pr=cam.params; c=dict(w=w,h=h,f=float(pr[0]),cx=float(pr[1]),cy=float(pr[2]),k=float(pr[3]),C=C.tolist(),R=Rw.tolist()); u,v,_=proj(c,p3); e=np.hypot(u-p2[:,0],v-p2[:,1])[a['inlier_mask'] if 'inlier_mask' in a else a['inliers']]
        print(f'{key[-28:]:28s} matches {len(M):5d} inliers {N:5d}  C',C.round(2),f'f {pr[0]:.0f} k {pr[3]:.3f} err {np.median(e):.2f}', ('was '+str(np.round(old['C'],2))+f' f {old["f"]:.0f}') if old else '',flush=True); out[n]=c
    json.dump(out,open(R0+'fres/new.json','w'),indent=0)
