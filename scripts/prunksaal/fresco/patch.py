# last touches on the sheet of the vaults: mouldings where the vault narrows, end windows in the middle, the round relief, the painted cheeks of the window niches
import cv2,numpy as np,os,math
R=os.path.expanduser('~/.cache/tw-scratch/prunksaal/'); A=cv2.imread(R+'fres/atlas.png').astype('f4'); G=lambda a,s,t=None: cv2.GaussianBlur(a,(0,0),s,sigmaY=t or s)
U=lambda x: (x-9.2)/29.45*2816
bead=A[1400:3448,2400+2944-0:2400+3001].copy() # 5344..5401 of the sheet: white moulding with its row of leaves, from the peace wing
bead=A[1400:3448,5345:5400].copy()
lum=np.median(bead[600:1400].reshape(-1,3),0)
for X0 in (2400,5216):
    for a,b,fl in ((18.85,19.42,0),(20.78,21.35,1),(38.08,38.66,0)):
        i,j=int(round(U(a))),int(round(U(b))); w=j-i; t=cv2.resize(bead,(w,2048),interpolation=3); t=t[:, ::-1] if fl else t
        ref=np.median(A[1400+500:1400+1500, X0+(i-60 if not fl else j+4):X0+(i-4 if not fl else j+60)].reshape(-1,3),0); t=t*np.clip(ref/lum,.7,1.25)
        j=min(j,2816); A[1400:3448,X0+i:X0+j]=t[:,:j-i]
    # the way from the oval's wall to the first band: plain, with two edges
    i,j=0,int(round(U(10.55))); s=A[1400:3448,X0+i:X0+j]; m=G(s,6,60); k=np.ones((1,j,1),'f4')
    for c,d,q in ((.0,.05,.8),(.05,.1,1.12),(.86,.9,.78),(.9,.99,1.12)): k[:,int(c*j):int(d*j)]=q
    A[1400:3448,X0+i:X0+j]=m*G(k,1.2)[...,None]*np.array([1.06,1.05,1.05])
# end walls: the painted opening goes to the middle
for px,z in ((0,.13),(1365,.04)):
    f=A[3448:3998,px:px+1365].copy(); d=z/14.5*1365; A[3448:3998,px:px+1365]=cv2.warpAffine(f,np.float32([[1,0,-d],[0,1,0]]),(1365,550),borderMode=cv2.BORDER_REPLICATE)
# round relief: "Prunksaal Hofbibliothek Wien 2009 PD 20091008 013", CC BY-SA 3.0
im=cv2.imread(R+'src/p1920/Prunksaal_Hofbibliothek_Wien_2009_PD_20091008_013.JPG'); im=cv2.fastNlMeansDenoisingColored(im,None,14,30,5,21).astype('f4')
N=640; P=lambda x,y: (300+x*2,250+y*2); c,h,v=np.array(P(387,494)),np.array([316,-46])*2,np.array([0,252])*2
g=(np.arange(N)+.5)/N*2-1; X,Y=np.meshgrid(g*1.02,g*1.02); mx=c[0]+h[0]*X+v[0]*Y; my=c[1]+h[1]*X+v[1]*Y
r=cv2.remap(im,mx.astype('f4'),my.astype('f4'),2); L=r.mean(-1,keepdims=True); L=L/G(L[...,0],70)[...,None]
rel=np.clip(L,.25,1.6)**.85*np.array([150,165,172.]); D=np.hypot(X,Y)[...,None]; rel=np.where(D>1.0,np.array([150,165,172.])*.9,rel)
A[2936:3448,0:512]=cv2.resize(rel,(512,512),interpolation=cv2.INTER_AREA)
cv2.imwrite(R+'tmp/rel2.jpg',rel)
# cheeks of the niches: 1104 px along (2.6 m), 400 across the scrolls and 240 across the lattice; drawn after "2018 05 06-25" and "ÖNB 31"
S=3; W,H=1104,400; T=np.zeros((H*S,W*S,3),'f4'); T[:]=(196,188,180)
def poly(p): return np.round(np.array(p)*S*16).astype('i4').reshape(-1,1,2)
def band(p,w,col=(222,216,208),sh=(134,120,108)):
    p=np.array(p,float)
    for o,q,cc in ((2.4,w+3,sh),(0,w,col),(-w*.22/2.0,w*.35,(240,236,230)),(w*.28,w*.2,(178,164,152))):
        cv2.polylines(T,[poly(p+np.array([o*.6,o]))],False,cc,int(max(1,q*S)),cv2.LINE_AA,4)
def curl(cx,cy,r,a0,turns,s,n=60): t=np.linspace(0,1,n); a=a0+s*t*turns*2*np.pi; q=r*(1-.82*t); return np.c_[cx+np.cos(a)*q,cy+np.sin(a)*q]
def bez(a,b,c,d,n=40): t=np.linspace(0,1,n)[:,None]; a,b,c,d=map(np.array,(a,b,c,d)); return a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3
OC,OD=(96,158,190),(58,104,132)
def leaf(x,y,a,l,w):
    t=np.linspace(0,1,24); e=np.sin(np.pi*t**.8)*w; q=np.r_[np.c_[t*l,e],np.c_[t[::-1]*l,-e[::-1]]]; ca,sa=math.cos(a),math.sin(a); q=np.c_[x+q[:,0]*ca-q[:,1]*sa,y+q[:,0]*sa+q[:,1]*ca]
    cv2.fillPoly(T,[poly(q+1.6)],(120,110,104),cv2.LINE_AA,4); cv2.fillPoly(T,[poly(q)],OC,cv2.LINE_AA,4); cv2.polylines(T,[poly([[x,y],[x+l*.9*ca,y+l*.9*sa]])],False,OD,S,cv2.LINE_AA,4)
half=[]
M=H/2
for x0 in (0,):
    # long sunk fields of olive with cut corners, between them knots of scrolls
    f=[[70,M-92],[96,M-112],[430,M-112],[456,M-92],[456,M+92],[430,M+112],[96,M+112],[70,M+92],[70,M-92]]
    cv2.fillPoly(T,[poly(f)],(150,168,170),cv2.LINE_AA,4); band(f,11)
    g=[[100,M-66],[426,M-66],[426,M+66],[100,M+66],[100,M-66]]; cv2.polylines(T,[poly(g)],True,(118,132,134),2*S,cv2.LINE_AA,4)
    for s in (-1,1):
        band(bez((263,M),(300,M+s*10),(330,M+s*60),(395,M+s*30)),7); band(curl(388,M+s*24,20,s*1.2,1.2,-s),6); band(bez((263,M),(226,M+s*10),(196,M+s*60),(131,M+s*30)),7); band(curl(138,M+s*24,20,math.pi-s*1.2,1.2,s),6)
        for a in (.5,1.1): leaf(263,M,s*a,56,9); leaf(263,M,math.pi+s*a,56,9)
    leaf(263,M,0,80,11); leaf(263,M,math.pi,80,11)
    cx=780
    for s in (-1,1):
        for e in (-1,1):
            band(bez((cx+e*300,M+s*70),(cx+e*210,M+s*150),(cx+e*130,M+s*190),(cx+e*96,M+s*118)),15); band(curl(cx+e*62,M+s*112,36,0 if e>0 else math.pi,1.35,-s*e),12)
            band(bez((cx+e*20,M+s*20),(cx+e*90,M+s*10),(cx+e*150,M+s*30),(cx+e*196,M+s*74)),12); band(curl(cx+e*206,M+s*48,28,s*1.4 if e>0 else math.pi-s*1.4,1.3,-s*e),10)
            for a,l in ((.2,70),(.65,84),(1.1,66)): leaf(cx+e*110,M+s*84,(s*a if e>0 else math.pi-s*a),l,11)
            leaf(cx+e*250,M+s*92,(s*.9 if e>0 else math.pi-s*.9),60,12)
        leaf(cx,M+s*30,s*math.pi/2,120,20); leaf(cx-6,M+s*30,s*math.pi/2+.5,86,13); leaf(cx+6,M+s*30,s*math.pi/2-.5,86,13)
    cv2.ellipse(T,(int(cx*S),int(M*S)),(int(66*S),int(48*S)),0,0,360,(205,190,176),-1,cv2.LINE_AA); t=np.linspace(0,2*np.pi,80); band(np.c_[cx+np.cos(t)*66,M+np.sin(t)*48],9)
    for a in np.linspace(0,2*np.pi,11)[:-1]: leaf(cx,M,a,36,7)
for y in (14,H-14): band([[0,y],[W,y]],8)
T=cv2.resize(T,(W,H),interpolation=cv2.INTER_AREA)
# lattice of gilt rods on white, a rosette at each crossing
h=240; Q=np.zeros((h*S,W*S,3),'f4'); Q[:]=(206,202,196); p=W/16
for k in range(-6,24):
    for s in (-1,1):
        for o,cc,w in ((2.5,(140,132,124),5),(0,(98,150,182),4.4),(-.8,(150,196,220),1.4)): cv2.line(Q,(int((k*p+o)*S),int(o*S)),(int(((k+s*h/p*1.0)*p+o)*S),int((h+o)*S)),cc,int(w*S),cv2.LINE_AA)
for k in range(-1,18):
    for j in range(5):
        x,y=(k+(j%2)*.5)*p,j*p/2*1.0
        for r_,cc in ((9,(120,112,106)),(7.5,(110,170,200)),(3,(170,214,232))): cv2.circle(Q,(int(x*S),int(y*S)),int(r_*S),cc,-1,cv2.LINE_AA)
Q=cv2.resize(Q,(W,h),interpolation=cv2.INTER_AREA)
C=np.concatenate([T,np.full((8,W,3),200.),Q]); n=np.random.default_rng(3).normal(0,1,C.shape[:2]).astype('f4'); C*=(1+.03*G(n,20)*20+.05*G(n,3)*3)[...,None]
A[2936:3448,600:2360]=cv2.resize(np.concatenate([C,C[:,:110]],1),(1760,512),interpolation=cv2.INTER_AREA)
cv2.imwrite(R+'tmp/cheekt.jpg',C); A=np.clip(A,0,255).astype('u1'); cv2.imwrite(R+'fres/atlas2.png',A)
from PIL import Image
Image.fromarray(A[:,:,::-1]).save(__import__('os').environ['ROOT']+'/public/data/prunksaal/fresco.webp',quality=88,method=5)
cv2.imwrite(R+'tmp/fr.jpg',cv2.resize(A,(2048,1024),interpolation=3)[340:])
