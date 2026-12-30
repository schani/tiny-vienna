import sys; sys.path[:0]=['/home/schani/.cache/tw-scratch/prunksaal/py','/home/schani/.cache/tw-scratch/prunksaal/fres']
import numpy as np, glob, cv2, json, os
R0='/home/schani/.cache/tw-scratch/prunksaal/'
G=np.diag([-1.,1,-1])
def model():
    import tw; o={}
    for n,i in tw.im.items():
        c=tw.M.cameras[i.camera_id]; p=c.params
        Cw=G@(tw.s*tw.R@np.array(i.projection_center())+tw.t); W=(G@tw.R@i.cam_from_world().rotation.matrix().T).T  # world -> camera (x right, y down, z ahead)
        o[n]=dict(w=c.width,h=c.height,f=float(p[0]),cx=float(p[1]),cy=float(p[2]),k=float(p[3]) if len(p)>3 else 0.,C=Cw.tolist(),R=W.tolist(),model=str(c.model))
    return o
def load(f='cams.json'): return json.load(open(R0+'fres/'+f))
def proj(c,X):
    if 'fish' in c:
        d=(X-np.array(c['C']))@np.array(c['R']).T; z=d[...,2]; r=np.hypot(d[...,0],d[...,1])+1e-9; t=np.arctan2(r,z); t=np.where(t<1.35,t,np.nan); k=c['fish']; g=c['f']*t*(1+k[0]*t**2+k[1]*t**4)/r; return c['cx']+d[...,0]*g,c['cy']+d[...,1]*g,z
    d=(X-np.array(c['C']))@np.array(c['R']).T; z=d[...,2]; q=np.where(z>.1,z,np.nan); a,b=d[...,0]/q,d[...,1]/q; r=a*a+b*b; r=np.where(r<4,r,np.nan); g=1+c['k']*r; return c['cx']+c['f']*a*g,c['cy']+c['f']*b*g,z
def file(n): 
    for d in ('p3840','p1920'):
        p=R0+'src/'+d+'/'+n
        if os.path.exists(p): return p
def image(n): return cv2.imread(file(n))
def line(n,c): R=np.array(c['R']); return ' '.join(map(str,[c['id'],c['w'],c['h'],*c['C'],*R[0],*(-R[1]),*R[2],c['f'],c['cx']/1-c['w']/2 and (c['cx']-c['w']/2)/c['f'],-(c['cy']-c['h']/2)/c['f'],c['k']]))
if __name__=='__main__':
    m=model()
    for i,(n,c) in enumerate(sorted(m.items())): c['id']=f'c{i:02d}'
    json.dump(m,open(R0+'fres/cams.json','w'),indent=0); open(R0+'fres/cams.txt','w').write('\n'.join(line(n,c) for n,c in m.items())+'\n'); print({c['model'] for c in m.values()},len(m))
