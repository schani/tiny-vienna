from cam import *; import atlas
def zmap(c): c=c.get('vis',c); h=960*c['h']//c['w']; return np.fromfile(R0+f'fres/z-{c["id"]}.f32','f4').reshape(h,960)
def warp(n,c,reg,step=4,img=None):
    """photo laid on a field: colours, and how good they are there (0 where hidden or outside): pixels of the photo per metre times the slant"""
    X=atlas.points(reg,step); N=atlas.normals(reg,step); u,v,z=proj(c,X); im=image(n) if img is None else img; s=im.shape[1]/c['w']
    ok=(u>6)&(v>6)&(u<c['w']-6)&(v<c['h']-6)
    if ok.sum()<50: return None,None
    Z=zmap(c); g=960/c['w']; uu,vv=u,v
    if 'fish' in c: v0=c['vis']; uu,vv,_=proj(v0,X); g=960/v0['w']
    Zm=cv2.erode(Z,np.ones((5,5))); Y=np.fromfile(R0+f'fres/y-{c.get("vis",c)["id"]}.f32','f4').reshape(Z.shape); zz=cv2.remap(Zm,(uu*g-.5).astype('f4'),(vv*g-.5).astype('f4'),0,borderValue=0); ok&=zz>z*0.985-0.05; yy=cv2.remap(cv2.dilate(Y,np.ones((3,3))),(uu*g-.5).astype('f4'),(vv*g-.5).astype('f4'),0,borderValue=0); ok&=yy>z*.97-.2
    D=np.array(c['C'])-X; d=np.linalg.norm(D,axis=-1); cs=(D*N).sum(-1)/d; q=np.where(ok&(cs>.08),c['f']*s/d*np.sqrt(np.clip(cs,0,1)),0)
    # little picture first where the photo is finer than the field
    ppm=np.median(q[q>0]) if (q>0).any() else 1; f=atlas.F[reg]; tex=1/np.linalg.norm(X[0,1]-X[0,0]) if X.shape[1]>1 else 100/step; r=max(1,ppm/max(tex,1e-6)/1.3)
    if r>1.3: im=cv2.GaussianBlur(im,(0,0),r*.45)
    o=cv2.remap(im,(u*s-.5+s*0).astype('f4'),(v*s-.5).astype('f4'),1,borderValue=0); return o,q.astype('f4')
if __name__=='__main__':
    reg,step=sys.argv[1],int(sys.argv[2]); m=load(sys.argv[4] if len(sys.argv)>4 else 'cams.json'); keys=sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3] else ['']; T=[]
    for n,c in sorted(m.items()):
        if not any(k in n for k in keys): continue
        o,q=warp(n,c,reg,step)
        if o is None or (q>0).mean()<.03: continue
        o=np.where(q[...,None]>0,o,0).astype('u1'); cv2.putText(o,n[-28:-4]+f' {(q>0).mean():.2f} {np.median(q[q>0]):.0f}px/m',(8,20),0,.5,(0,255,255),1); T.append(o); print(n,round(float((q>0).mean()),2),int(np.median(q[q>0])))
    cols=int(sys.argv[5]) if len(sys.argv)>5 else 2; h,w=T[0].shape[:2]; rows=-(-len(T)//cols); M=np.zeros((rows*(h+4),cols*(w+4),3),'u1')
    for i,o in enumerate(T): M[i//cols*(h+4):i//cols*(h+4)+h,i%cols*(w+4):i%cols*(w+4)+w]=o
    cv2.imwrite(R0+f'tmp/w-{reg}.jpg',M); print(M.shape)
