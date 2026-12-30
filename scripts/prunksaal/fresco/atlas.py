# The one picture of all frescoes: where each of its fields lies on the hall's vaults (metres, the hall's axes)
import numpy as np
W,H=8192,4096
A,B,Y0,C,E=8.75,14.2,17.5,11.7,1.8
VA,VB,VY=7.15,5.75,13.45; YC=24.6
RC=(1-((YC-Y0)/C)**E)**(1/E)
def half(x):
    """half width and rise of the barrel at |x|: narrower at both ends of each part"""
    K=[9.2,9.9,18.85,19.42,20.78,21.35,38.08,38.65]; return np.interp(x,K,[6.5,VA,VA,5.5,5.5,VA,VA,5.5]),np.interp(x,K,[5.4,VB,VB,4.35,4.35,VB,VB,4.35])
def onx(x,q):
    a,b=half(x); dy,dz=np.sin(q)*VB,-np.cos(q)*VA; t=1/np.sqrt((dy/b)**2+(dz/a)**2); return VY+dy*t,dz*t
AH,AR=6.6,6.4
def r_of(y): h=np.clip((y-Y0)/C,0,1); return (1-h**E)**(1/E)
F={}
def field(n,x,y,w,h,f): F[n]=dict(x=x,y=y,w=w,h=h,f=f)
ease=lambda a,b,v:(lambda f:f*f*(3-2*f))(np.clip((v-a)/(b-a),0,1))
def bulge(deg,y): e=np.mod(deg,180); return .8*(1-ease(25,42,np.minimum(e,180-e)))*(1-ease(20.4,23.8,y))
def low(u,v): t=u*2*np.pi; y=YC-(YC-13.45)*v; r=r_of(y); c=np.cos(t); return np.stack([c*A*r+np.sign(c)*bulge(u*360,y),y,np.sin(t)*B*r],-1)
def crown(u,v): z=(u*2-1)*10.95; x=(v*2-1)*6.75; r=np.sqrt((x/A)**2+(z/B)**2); return np.stack([x,Y0+C*(1-np.minimum(r,1)**E)**(1/E),z],-1)
def vault(s):
    def f(u,v): x=9.2+29.45*u; q=np.pi*v; y,z=onx(x,q); return np.stack([s*x,y,z],-1)
    return f
def arch(s):
    # soffit between the oval's wall and the wing: across from the wing's edge inward, 3.4 m
    def f(u,v):
        q=np.pi*v; x=10.92-3.4*u; k=np.clip((x-8.0)/(10.92-8.0),0,1); a=AH+(6.1-AH)*k; b=AR+(5.75-AR)*k; return np.stack([s*x,VY+np.sin(q)*b,-np.cos(q)*a],-1)
    return f
# the walls at the ends of a part, seen along the hall: 14.5 m wide, 5.843 m high; near its edge the vault comes forward to them
def lune(x):
    d={38.65:-.57,20.78:.57,19.42:-.57}[abs(x)]*np.sign(x)
    def f(u,v):
        y=VY+5.843*(1-v); z=(u*2-1)*7.25; e=np.hypot(z/7.15,(y-VY)/5.75); s=np.clip((e-.763)/.237,0,1); return np.stack([x+d*s,y,z],-1)
    return f
field('low',0,0,8192,1400,low); field('crown',0,1400,2400,1536,crown)
field('war',2400,1400,2816,2048,vault(-1)); field('peace',5216,1400,2816,2048,vault(1))

for i,(n,x) in enumerate([('l-38',-38.65),('l+38',38.65),('l-19.5',-20.78),('l-19.3',-19.42),('l+19.3',19.42),('l+19.5',20.78)]): field(n,i*1365,3448,1365,550,lune(x))
def points(n,step=1):
    f=F[n]; u,v=np.meshgrid((np.arange(0,f['w'],step)+step/2)/f['w'],(np.arange(0,f['h'],step)+step/2)/f['h']); return f['f'](u,v)
def normals(n,step=1):
    f=F[n]; u,v=np.meshgrid((np.arange(0,f['w'],step)+step/2)/f['w'],(np.arange(0,f['h'],step)+step/2)/f['h']); e=1e-3; p=f['f'](u,v); a=f['f'](u+e,v)-p; b=f['f'](u,v+e)-p; m=np.cross(a,b); m/=np.linalg.norm(m,axis=-1,keepdims=True)+1e-9
    c=np.zeros(3); c=np.array([0,15.5,0.]) if n in('low','crown') or n[0]=='a' else None
    to=(c-p) if c is not None else (np.stack([np.sign(p[...,0])*(29 if False else 0)+np.where(np.abs(p[...,0])>20.1,29,15)*np.sign(p[...,0]),np.full(p.shape[:2],14.),np.zeros(p.shape[:2])],-1)-p)
    return m*np.sign((m*to).sum(-1,keepdims=True))
