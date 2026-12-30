from reg import *; from scipy.optimize import least_squares; from scipy.spatial.transform import Rotation as Ro
def matches(key,m,regs,only,size=1920,ratio=.8,mirror=False):
    D=[];Xs=[]
    for reg in regs:
        g,q=mosaic({n:c for n,c in m.items() if any(o in n for o in only)},reg,2,[]); fl_=reg=='peace'; g=g[:,::-1].copy() if fl_ else g; q=q[:,::-1].copy() if fl_ else q; k,d=sift(g,(cv2.erode((q>0).astype('u1'),np.ones((9,9)))*255),14000); X=atlas.points(reg,2); X=X[:,::-1] if fl_ else X; uv=np.array([p.pt for p in k]); D.append(d); Xs.append(X[np.clip(uv[:,1].round().astype(int),0,X.shape[0]-1),np.clip(uv[:,0].round().astype(int),0,X.shape[1]-1)])
    D=np.concatenate(D); Xs=np.concatenate(Xs); r=lambda d: np.sqrt(d/(d.sum(1,keepdims=True)+1e-6)); fl=cv2.FlannBasedMatcher(dict(algorithm=1,trees=4),dict(checks=40)); fl.add([r(D)]); fl.train()
    f=next(f for f in glob.glob(R0+'src/p3840/*')+glob.glob(R0+'src/p1920/*') if key in f); n=os.path.basename(f); im=cv2.imread(f); s=size/im.shape[1]; im=cv2.resize(im,None,fx=s,fy=s,interpolation=3); k,d=sift(cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(im,6)),None,16000); M=[a for a,b in fl.knnMatch(r(d),k=2) if a.distance<ratio*b.distance]
    return n,im.shape,np.array([k[a.queryIdx].pt for a in M]),Xs[[a.trainIdx for a in M]]
def pnp(sh,p2,p3,fs,err=12):
    best=None; h,w=sh[:2]
    for f0 in fs:
        cam=pycolmap.Camera(model='SIMPLE_RADIAL',width=w,height=h,params=[f0,w/2,h/2,0]); o=pycolmap.AbsolutePoseEstimationOptions(); o.ransac.max_error=err; o.estimate_focal_length=True; rr=pycolmap.AbsolutePoseRefinementOptions(); rr.refine_focal_length=True; rr.refine_extra_params=True
        a=pycolmap.estimate_and_refine_absolute_pose(p2,p3,cam,o,rr)
        if a and (best is None or a['num_inliers']>best[0]): best=(a['num_inliers'],a['cam_from_world'],cam.params.copy())
    return best
if __name__=='__main__':
    which=sys.argv[1]; m=load('cams2.json')
    if which=='kup':
        n,sh,p2,p3=matches('Kuppelfresko_des_Prunksaales.JPG',m,['low','crown','arch-','arch+'],['2019_(10)','2025','Kuppel_','ÖNB_5','ÖNB_28','ÖNB_18','ÖNB_4','2019_(12)','2019_(08)','2019_(06)','Bogen_2','stitched_5'],1920,.85); h,w=sh[:2]; b=pnp(sh,p2,p3,[900,1100]); print(b[0],b[2])
        x0=np.r_[b[1].rotation.quat,0,0,0,b[1].translation]; q0=Ro.from_quat(b[1].rotation.quat); C0=-b[1].rotation.matrix().T@b[1].translation
        def cam(v): R=(Ro.from_rotvec(v[:3])*q0).as_matrix(); return dict(w=w,h=h,f=v[6]*1000,cx=v[7]*1000,cy=v[8]*1000,k=0,fish=[v[9],v[10]],C=v[3:6],R=R)
        v=np.r_[0,0,0,C0,b[2][0]/1000,w/2000,h/2000,0,0]
        for err in (60,30,15,8,5):
            u=proj(cam(v),p3); e=np.hypot(u[0]-p2[:,0],u[1]-p2[:,1]); ok=e<err*2.5
            v=least_squares(lambda v:(lambda u:np.nan_to_num(np.r_[u[0]-p2[ok,0],u[1]-p2[ok,1]],nan=99)/err)(proj(cam(v),p3[ok])),v,loss='cauchy').x; print(err,ok.sum(),np.median(e[ok]).round(2),v.round(3))
        c=cam(v); c['C']=c['C'].tolist(); c['R']=c['R'].tolist(); c['id']=m[n]['id']; c['vis']=dict(id=c['id'],w=1920,h=1920,f=700.,cx=960.,cy=960.,k=0.,C=c['C'],R=c['R']); json.dump({n:c},open(R0+'fres/r-kup.json','w'))
    else:
        key,only,reg,out=dict(p22=('20180506-22',['20180506-23','20180506-25'],['peace'],'p22'),zw=('Deckenmalerei_zweite',['20180506-23','20180506-25'],['peace'],'zw'))[which]
        n,sh,p2,p3=matches(key,m,reg,only,1920,.85); b=pnp(sh,p2,p3,[900,1300,1700,2200,3000]); C=-b[1].rotation.matrix().T@b[1].translation; print(which,len(p2),b[0],C.round(2),b[2].round(3))
        pr=b[2]; json.dump({n:dict(w=sh[1],h=sh[0],f=pr[0],cx=pr[1],cy=pr[2],k=pr[3],C=C.tolist(),R=b[1].rotation.matrix().tolist())},open(R0+f'fres/r-{out}.json','w'))
