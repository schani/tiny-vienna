"""Model facial solids in a levelled detail camera in units of the 500-pixel working crop."""
import cv2 as cv, numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
from scipy.spatial.transform import Rotation
from scipy.interpolate import CubicSpline
from common import unit, normal, render, clip
cv.setNumThreads(1)
class Clay:
 def __init__(self,step=1):
    self.origin=np.array([50,45,-175])
    self.step=step
    self.V=np.full(tuple(np.ceil([385/step,385/step,365/step]).astype(int)),-30,dtype='f')
 def grid(self,lo,hi):
    start=np.maximum(0,((np.array(lo)-self.origin)/self.step).astype(int))
    end=np.minimum(self.V.shape,((np.array(hi)-self.origin)/self.step).astype(int)+1)
    sl=tuple(slice(x,y) for x,y in zip(start,end))
    return self.V[sl],tuple(x.astype('f')*self.step+a for x,a in zip(np.ogrid[sl],self.origin))
 def combine(self,f,d,k,cut):
    if cut: f*=-1
    f[:]=np.maximum(f,d)+.25/k*np.maximum(0,k-np.abs(f-d))**2
    if cut:f*=-1
 def oval(self,c,r,k=4,cut=False,ang=0):
    c=np.array(c); r=np.array(r); R=Rotation.from_euler('xyz',[0,0,ang] if np.isscalar(ang) else ang,degrees=True).as_matrix()
    extent=np.linalg.norm(R*r,axis=1)+1.6*k+2
    f,xyz=self.grid(c-extent,c+extent)
    x,y,z=[v-a for v,a in zip(xyz,c)]
    q=np.zeros_like(f); h=q.copy()
    for (a,b,d),radius in zip(R.T,r):
        s=(a*x+b*y+d*z)/radius
        s*=s
        q+=s;h+=s/radius**2
    d=(np.sqrt(q)-q)/np.maximum(.0001,np.sqrt(h))
    d[q<.02]=r.min()*.7
    self.combine(f,d,k,cut)
 def line(self,rows,k=2,cut=False,samples=0):
    rows=np.array(rows,'f')
    if samples:rows=CubicSpline(np.arange(len(rows)),rows)(np.linspace(0,len(rows)-1,samples)).astype('f')
    for a,b in zip(rows[:-1],rows[1:]):
        margin=max(a[3],b[3])+k+2
        f,(x,y,z)=self.grid(np.minimum(a,b)[:3]-margin,np.maximum(a,b)[:3]+margin)
        x-=a[0];y-=a[1];z-=a[2]
        u,v,w,r=b-a
        t=clip((x*u+y*v+z*w)/max(.0001,u*u+v*v+w*w))
        d=a[3]+t*r-np.sqrt((x-t*u)**2+(y-t*v)**2+(z-t*w)**2)
        self.combine(f,d,k,cut)
 def curl(self,x,y,z,r,angle=0,tilt=0):
    # A lock has a raised belly, a tapering hook, and sometimes a drilled
    # pocket inside the turn. Its orientation is tied to the measured bow.
    phase=x*1.77+y*.96+r*.39
    twist=np.sin(phase)
    C=np.array([x,y,z])
    R=Rotation.from_euler('zy',[angle,tilt],degrees=True).as_matrix()
    self.oval(C-[0,0,.34*r],(r*(1.18+.27*twist),r*(.96-.16*twist),.83*r),.49*r,ang=(0,tilt,angle))
    control=np.array([[-1.32,.47,-.38,.31],[-.82,-.22,.26,.44],[-.11,-.54,.45,.43],[.49,-.26,.52,.37],[.72,.34,.32,.235],[.47,.72,.02,.1]])
    control[:,0]*=(1+.22*twist);control[:,1]+=.15*np.cos(phase+np.arange(6))
    control[3:,1]*=.77+.48*twist
    control[:,:3]=control[:,:3]@R.T*r+C
    control[:,3]*=r
    self.line(control,r*.16,samples=13)
    if np.sin(phase*1.51)>.45:
        p=C+R@np.array([.19*r,.055*r,.66*r])
        self.oval(p,(r*.205,r*.15,r*.46),1.1,True,(15,tilt,angle+11))
    if r>15:
        control[:,:3]+=R@np.array([-.11*r,-.31*r,.17*r])
        control[:,3]*=.41
        self.line(control,1.7,samples=11)
 def nape(self,centre,radii,seed):
    rng=np.random.default_rng(seed)
    for j in range(96):
        theta=j*2.39996+rng.uniform(-.1,.1)
        h=(j+.4)/96*1.13-.99
        d=np.sqrt(1-h*h)
        u=np.array([d*np.cos(theta),h,d*np.sin(theta)])
        if u[2]>.25 or (u[1]>-.04 and u[2]>-.35):continue
        a=np.cross(u,[0,0,1]);a=unit(a);b=np.cross(u,a)
        v=np.cos(theta)*a+np.sin(theta)*b
        t=np.cross(u,v)
        c=centre+u*radii
        r=rng.uniform(14,25)
        length=rng.uniform(.58,1.55)
        rise=rng.uniform(.64,1.18)
        sign=rng.choice([-1.,1.])
        twist=rng.uniform(.28,1.34)
        self.oval(c,(r*1.16,r*.89,r),.56*r)
        pts=[]
        for ph,size,sway in [(-1.18,.39,-.22),(-.55,.71,.28),(.24,.66,.51),(.92,.49,.32),(1.24,.26,-.08)]:
            pt=c+r*(length*ph*v+t*sign*(sway*twist+.25*ph**2)+u*(rise-.42*ph*ph))
            pts.append([*pt,r*size*(.85+.16*sign*ph)])
        self.line(pts,r*.23,samples=8)
        if j%4==1:self.oval(c+u*(1.24*r)-.09*t*r,(.28*r,.24*r,.39*r),2,True)
 def mesh(self):
    gaussian_filter(self.V,.69,output=self.V)
    v,f,_,_=marching_cubes(self.V,0,allow_degenerate=False)
    # Positive inside, y down
    return v*self.step+self.origin,f.astype('i')
def eyes(m,x,y,z,r,tilt,side,opened):
    E,L=m.oval,m.line
    E((x,y,z),(r*1.27,r*.77,r*.77),4,True,tilt)
    E((x,y+1,z-.36*r),(r*1.01,r*.76,r*.62),3)
    E((x+side*1,y+10,z-6),(1.23*r,.5*r,.46*r),5,ang=tilt)
    E((x+side*3,y-10,z-6),(1.12*r,.39*r,.54*r),5,ang=tilt)
    E((x-1,y+9,z+.03*r),(r*.99,.38*r,.35*r),4,ang=tilt)
    E((x+1,y-8,z+.09*r),(r*1.03,.39*r,.35*r),4,ang=tilt)
    a=np.deg2rad(tilt)
    for sign in [-1,1]:
        rows=[]
        for t in np.linspace(-1,1,10):
            dx=t*r*.85;dy=sign*opened*(1-t*t)*r+.04*r*t
            rows.append((x+dx*np.cos(a)-dy*np.sin(a),y+dy*np.cos(a)+dx*np.sin(a),z+r*(.31-.29*t*t),r*(.14 if sign<0 else .108)))
        L(rows,1.4)
    E((x+side*3.7,y-2,z+r*.29),(r*.162,r*.19,r*.105),1.7,True)
def ears(m,x,y,z,sign):
    E,L=m.oval,m.line
    E((x,y,z),(20,35,17),5,ang=sign*18)
    E((x+sign*5,y-2,z+11),(12,20,10),3,True,sign*18)
    L([(x-sign*8,y-16,z+11,5),(x+sign*5,y-27,z+9,6),(x+sign*16,y-21,z+7,5),(x+sign*17,y-6,z+8,5),(x+sign*8,y+16,z+7,5),(x-sign*1,y+27,z+8,6)],3,samples=17)
    L([(x+sign*6,y-10,z+6,3),(x,y-2,z+6,4),(x-sign*1,y+11,z+11,5)],2)
def giant(m):
    E,L=m.oval,m.line
    E((238,241,-19),(114,109,99),9)
    E((254,267,23),(88,93,73),15,ang=-6)
    E((261,318,33),(65,42,58),13)
    E((260,337,81),(33,19,27),8)
    E((267,275,85),(53,35,27),10)
    ears(m,144,278,30,-1);ears(m,351,258,-6,1)
    # Zygomatic arches, sockets, lower lids and deeply furrowed brows.
    E((206,268,64),(33,31,30),9,ang=-24)
    E((321,277,49),(28,30,27),9,ang=22)
    E((247,205,62),(59,43,35),13)
    E((283,221,70),(47,36,33),13)
    E((313,246,54),(34,34,27),12)
    E((232,214,87),(42,22,18),10,ang=-15)
    E((269,238,97),(21,32,21),10,ang=-15)
    E((220,250,84),(28,20,18),10)
    eyes(m,236,226,95,21,-13,-1,.19)
    eyes(m,311,244,74,16,13,-1,.14)
    L([(182,239,75,7),(206,216,90,11),(233,200,99,12),(255,198,103,11),(267,210,98,8)],5,samples=16)
    L([(287,214,86,11),(306,221,83,12),(322,229,74,10),(333,247,63,6)],5,samples=13)
    # Bridge, tip, alae and drilled nostrils.
    L([(269,212,96,15),(278,232,111,17),(283,244,132,16)],5,samples=9)
    E((282,245,131),(17,14,18),5)
    E((265,251,122),(17,14,17),4);E((293,255,116),(12,14,17),4)
    E((278,257,128),(7,12,11),3)
    E((266,254,133),(8,6,14),1.6,True,-15)
    E((289,262,125),(6,7,13),1.5,True,17)
    L([(253,251,108,7),(233,266,102,9),(220,294,90,6)],4,samples=10)
    L([(294,262,99,5),(304,277,92,5),(311,302,82,4)],3,samples=10)
    # Open mouth cut right into the jaw. Top incisors behind the lip.
    L([(237,292,101,6),(250,280,109,7),(265,278,114,6),(273,280,115,6),(283,281,111,6),(296,289,99,6),(303,305,89,4)],3,samples=18)
    L([(238,298,94,4),(252,306,103,6),(275,312,104,7),(290,314,97,6),(300,308,80,3)],4,samples=14)
    E((267,316,87),(34,17,20),8,ang=12)
    E((270,296,96),(29,12.2,49),3.6,True,10)
    E((253,294,97),(12,11,34),2.8,True,11)
    E((286,302,93),(13,10,37),3.5,True,11)
    E((265,305,96),(18,3,25),2.5,True,10)
    for j in range(5):
        E((250+j*9,284+j*1.48,103),(5.1,5.4-.3*abs(j-2),6),1.8,ang=10)
    L([(241,316,106,2.8),(262,321,110,3.1),(278,323,103,3)],1.5,True,9)
    # Large rolls, including the forward projecting forehead knot.
    for x,y,z,r in [(151,185,15,40),(190,164,34,43),(239,147,32,40),(291,151,26,43),(340,204,0,33),(129,224,2,32),(139,328,-6,29),(344,306,-28,21)]:
        E((x,y,z),(r,r,r),7)
    for j in range(17):
        a=j*.85
        x=240+114*np.cos(a);y=235+104*np.sin(a)
        if y<310 or x>332:
            m.curl(x,y,-53+20*np.sin(a*.33),18+6*np.sin(a*3),j*73,15*np.cos(a))
    E((226,164,67),(84,34,28),12,ang=-10)
    E((152,212,42),(36,54,43),14)
    E((326,204,22),(33,56,37),12)
    for row in [(127,191,43,21,300,-18),(155,153,49,22,260,-18),(213,148,80,22,230,2),(247,135,61,21,160,0),(295,147,78,31,235,19),(310,130,85,14,32,16),(115,241,36,23,340,-31),(130,219,58,22,22,-25),(153,239,69,20,202,-11),(173,200,76,27,260,-5),(208,193,89,16,342,0),(246,182,87,15,135,0),(272,177,82,19,172,4),(322,203,55,19,156,28),(349,214,32,20,67,30),(361,275,11,20,125,35),(153,334,23,18,24,-25),(129,311,14,17,278,-21)]:
        m.curl(*row)
    # Rounded mask-like ornament with a short central projection.
    E((303,144,83),(34,33,31),8,ang=12)
    E((314,139,105),(22,23,15),6)
    E((323,133,118),(10,8,10),3)
    E((307,133,117),(6,5,6),2,True,-18)
    E((325,145,114),(6,4,7),2,True,-16)
    E((317,154,117),(9,3,6),1.8,True,8)
    m.nape(np.array([238,241,-19]),np.array([111,107,98]),1728)
    # Submandibular edge from the ear to the projecting chin, and neck.
    L([(167,296,31,15),(193,322,37,16),(227,343,57,14),(252,347,70,14)],9,samples=12)
    E((242,337,-34),(67,81,51),15,ang=-20)
    L([(170,294,29,9),(191,330,35,12),(224,375,27,10),(242,402,15,6)],7,samples=17)
    L([(211,336,39,10),(245,369,38,10),(267,392,22,7)],7,samples=13)
    E((253,370,21),(19,24,17),8,ang=-22)
    L([(163,282,13,12),(183,332,12,14),(219,399,13,14)],10,samples=13)
def hercules(m):
    E,L=m.oval,m.line
    E((253,222,-18),(116,118,103),12)
    E((246,272,22),(94,97,81),14,ang=-9)
    E((247,331,28),(83,61,74),13,ang=-11)
    E((232,305,80),(50,45,38),12)
    ears(m,339,253,54,1);ears(m,151,257,-32,-1)
    E((271,271,73),(47,32,34),12,ang=-19)
    E((185,273,47),(31,34,29),12)
    E((286,318,91),(38,45,26),10,ang=26)
    E((217,204,63),(58,49,43),13)
    E((297,237,71),(37,49,30),13)
    E((259,291,94),(47,36,27),16)
    E((245,218,95),(49,28,27),10,ang=-6)
    E((220,251,94),(29,49,26),12,ang=-5)
    E((214,280,120),(23,32,25),9,ang=-6)
    E((266,254,89),(34,29,21),9)
    eyes(m,245,247,103,20,-13,-1,.055)
    E((248,254,101),(26,8,13),5,ang=-12)
    E((242,247,110),(17,5.4,10),1.9,True,-12)
    E((236,248,111),(5,5,9),2,True,-15)
    E((252,252,106),(15,6,9),4,ang=-14)
    eyes(m,177,253,71,15,8,-1,.13)
    L([(206,246,110,12),(225,232,117,16),(251,225,118,15),(274,227,105,12),(284,232,90,6)],7,samples=17)
    L([(166,234,59,8),(178,236,80,10),(191,239,88,10),(207,236,105,11)],5,samples=11)
    L([(209,236,106,17),(204,266,128,16),(214,294,145,14)],6,samples=11)
    E((215,294,143),(16,14,17),5)
    E((230,296,134),(14,11,16),5)
    E((221,279,122),(17,25,20),9,ang=-21)
    E((201,299,122),(8,9,12),4)
    E((216,302,139),(7,12,11),3)
    E((233,302,146),(6,4,12),2,True,-15)
    E((206,308,143),(5,4,9),1.5,True,14)
    L([(242,293,111,6),(253,305,105,7),(269,322,95,6)],4,samples=9)
    # Mouth and moustache set in a thick divided beard.
    E((243,354,81),(70,39,48),9)
    E((276,332,66),(56,45,45),10)
    E((188,330,56),(29,51,27),8)
    L([(204,324,112,6),(224,323,122,7),(241,321,119,5),(257,326,107,5)],3,samples=13)
    E((222,330,114),(19,6,20),2,True,-9)
    L([(207,337,111,5),(226,337,120,8),(240,333,116,5)],3,samples=10)
    L([(222,316,126,6),(236,312,126,8),(252,317,120,9),(263,330,111,7),(261,341,113,4)],3,samples=15)
    L([(215,312,118,6),(199,318,111,7),(195,332,104,8),(188,341,98,5)],3,samples=14)
    for row in [(295,302,93,15,21,24),(305,321,94,15,115,25),(281,310,105,13,180,1),(278,330,112,13,240,10),(300,344,96,12,33,18),(266,348,118,13,0,0),(287,363,103,16,56,9),(247,364,126,20,113,5),(224,365,125,19,184,1),(209,353,114,13,187,-10),(188,352,90,13,287,-10),(199,374,100,12,43,-10),(259,380,111,14,43,8)]:
        m.curl(*row)
    E((234,355,126),(29,23,17),9,ang=-17)
    E((253,169,-17),(126,77,117),9)
    for x,y,z,r in [(163,166,22,43),(192,149,47,42),(245,143,51,44),(285,156,59,38),(333,190,32,37),(365,230,-4,33),(372,268,-26,30),(160,204,39,37),(173,238,18,32)]:
        E((x,y,z),(r,r,r),8)
    for row in [(222,326,121,7,62,1),(251,324,119,10,24,0),(266,336,124,9,-92,0),(277,318,120,8,43,4),(271,369,126,9,3,0),(302,301,103,10,24,21),(308,337,99,11,-15,22),(289,350,119,10,-7,10),(236,375,130,11,-27,7),(248,361,134,11,11,9)]:
        m.curl(*row)
    # The crown is carved right through to the fingers in the hair.
    for j in range(12):
        x=189+12*j;y=120-13*np.sin(j*.34)+9*np.sin(j*1.1)
        m.curl(x,y,52+10*np.cos(j*.43),15+5*np.sin(j*1.53),j*131,-19+j*3.4)
    for j in range(20):
        a=j*.75
        x=255+118*np.cos(a);y=221+98*np.sin(a)
        if y<235 or x>350 or x<147:
            m.curl(x,y,-45+19*np.sin(a*.51),17+5*np.sin(a*3),j*61,11*np.cos(a))
    E((229,148,69),(79,47,38),15)
    E((178,198,47),(48,42,42),12)
    E((284,170,64),(59,41,40),11)
    for row in [(154,149,56,22,117,-30),(179,127,68,21,225,-14),(195,157,89,20,273,-6),(151,191,73,22,265,-24),(179,194,86,30,297,-18),(166,219,66,15,13,-20),(223,136,98,24,266,5),(241,175,97,24,145,3),(265,150,96,23,180,4),(301,147,87,19,210,15),(306,189,94,27,203,21),(337,197,68,24,140,38),(359,218,46,18,102,40),(371,257,14,15,192,45),(348,289,18,16,187,50),(269,118,76,16,61,17),(321,170,71,16,199,33)]:
        m.curl(*row)
    # Compact perforated locks run from the sideburn to the split chin.
    for x,y,z,r,a in [(307,286,99,12,37),(297,296,111,10,86),(284,301,118,11,72),
             (310,311,109,11,120),(288,317,125,10,17),(276,333,131,9,60),
             (301,335,116,12,168),(283,346,128,11,11),(267,359,138,10,108),
             (254,350,140,10,185),(246,369,143,12,210),(231,363,146,12,104),
             (220,348,141,10,24),(207,359,130,12,286),(196,339,119,9,146),
             (255,380,130,9,180),(287,369,114,10,33)]:
        m.curl(x,y,z-4,r,a,11)
        E((x+1,y-1,z+5),(.30*r,.34*r,.73*r),1.8,True,a)
    m.nape(np.array([253,222,-18]),np.array([118,114,104]),1729)


# Matched points in the levelled side and principal views, at 500 pixel scale.
constraints={
'A':'''left_pupil 236 223 299 202
nose_root 272 220 326 203
tip 284 245 364 224
nostril 265 254 346 239
lip_L 241 290 325 264
lip_R 301 305 374 295
lower_lip 269 312 350 301
chin 260 341 347 336
ear 148 286 202 263
ear_lobe 156 311 208 290
lock 215 146 252 134
forelock 298 136 328 140
temple 155 216 191 201
curl 141 338 166 347''',
'H':'''left_pupil 248 249 289 305
right_pupil 177 253 186 340
nose_root 210 244 230 314
tip 211 294 242 372
nostril 234 301 256 372
lip_L 205 327 215 408
lip_R 248 326 288 389
chin 241 365 262 445
ear 337 251 370 294
ear_lobe 342 273 369 320
brow 250 223 292 283
curl 180 188 188 201
forelock 238 170 267 185
beard 299 339 335 383
temple 307 188 339 222'''}

# Fixed two-view solutions (xyz Euler angles, magnification, x and y).
poses = {'H': [-27.355247856629475, 17.857190535846765, -2.1783427254140957, 1.2266349670138035, 238.3931293753748, 241.82822157965876], 'A': [23.577747677046407, 32.5008771500569, 8.396380021890993, 1.1378203344315492, 248.62542134094366, 274.24772386481646]}


models = {'H': hercules, 'A': giant}

def adjust(v,name):
    # The bundle places the ear and projecting jaw further forward and
    # the forelocks behind the brow. Apply a continuous warp to the skull.
    x,y,z=v.T
    def falloff(a,b,s):return np.exp(-((x-a)**2+(y-b)**2)/s**2)
    if name=='H':
        dz=10*falloff(333,252,52)+13*falloff(172,254,46)-29*falloff(211,166,71)-12*falloff(310,182,45)+9*falloff(249,228,38)
    else:
        dz=24*falloff(152,281,56)+18*falloff(266,315,68)-25*falloff(243,154,94)-16*falloff(155,207,55)
    v[:,2]+=dz*clip((z+60)/95)
