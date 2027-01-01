"""ba.py : the cameras of the three photographs of Charles VI together, in metres of the hall (floor 0, middle of the pedestal 0,0) -> out/karl-cams.json"""
import json,sys,numpy as np; sys.path.insert(0,'.')
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
A=json.load(open('../fres/cams7.json')); crop=json.load(open('out/karl-crops.json'))
p=A['karl']; w=A['Wien_-_Prunksaal_der_Hofbibliothek_20180506-20.jpg']; k,bx,by,*_=crop['wing']
def look(az,d,h,at=2.9):
    E=np.array([np.sin(np.radians(az))*d,h,np.cos(np.radians(az))*d]); f=np.array([0,at,0])-E; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); return E,np.stack([r,np.cross(f,r),f])
Ef,Rf=look(22,4.5,1.6)
C0=[dict(C=np.array(p['C']),R=np.array(p['R']),f=p['f'],c=(960,1547.5)),dict(C=Ef,R=Rf,f=3400.,c=(2624/2-300,4203/2-150)),dict(C=np.array(w['C']),R=np.array(w['R']),f=w['f']*k,c=(w['cx']*k-bx,w['cy']*k-by))]
El,Rl=look(-48,4.0,1.65); Eb,Rb=look(-90,12.,1.7); C0+=[dict(C=El,R=Rl,f=9600.,c=(1781,2672)),dict(C=Eb,R=Rb,f=4450.,c=(173,-156))]; NC=5
N=None; pts=dict(
 brooch=((1070,760),(960,500),(905,862),(1960,1480),(262,178)), finger=((465,1295),(485,985),(806,1370),(1195,2640),(309,356)), sash=((1190,1065),(1035,700),(925,1060),(2140,2095),N), nose=((1078,585),(985,300),N,(1885,1030),N), chin=((1100,690),(1003,388),N,(1890,1245),(249,143)),
 hilt=(N,(1325,940),(1065,1265),N,N), curl=(N,(1372,570),(1375,945),N,N), corner=((1283,2000),(1415,1480),(1385,1825),N,N), upper=(N,(1430,1300),(1405,1590),N,(65,507)), toe=((1215,2500),N,(697,2245),(2475,5215),N), toe2=((1295,2455),N,(1035,2210),N,N), tail=((545,2520),N,(1490,2385),(850,5290),N), top=((1110,318),(1050,118),(965,484),(1880,540),(235,43)), mask=((1165,2155),N,(810,1965),(2265,4500),(303,640)), elbow=(N,(1420,800),(1165,1080),N,N))
names=list(pts); I=[(i,j,pts[n][j]) for i,n in enumerate(names) for j in range(5) if pts[n][j]]; W=np.array([.35 if names[i] in('top','curl','elbow','tail') else 1. for i,_,_ in I])
SC=[1,1,1,2,.35]; AS=[.08,.004,.004,.004,.02]; CY=[.6,.02,.02,.02,.1]; tight=[(.5,3,1.2,.4),(1.,1,3,1.),(.01,200,.12,.03),(.5,3,1.5,.25),(.3,3,3.,.3)]
SLAB=np.array([(-.46,1.701,.33),(-.33,1.701,.46),(.33,1.701,.46),(-.46,1.701,-.33)]); SU=np.array([(697,2686),(903,2692),(1712,2702.),(368,2678)])
F3=np.array([(-.58,.3+.166,.8),(.58,.3+.166,.8),(.8,.3+.166,.58),(.8,.3+.166,-.58)]); FU=np.array([(530,3315),(1745,3365),(1965,3330),(2150,3155.)])-[300,150]
W3=np.array([(.46,1.701,.33),(.46,1.701,-.33),(.33,1.701,.46),(.33,1.701,-.46)]); WU=np.array([(692,2400),(1380,2400),(640,2400),(1495,2402.)])
g_=float(sys.argv[1]) if len(sys.argv)>1 else .7
def unpack(x):
    o=[]
    for j,c in enumerate(C0): q=x[9*j:9*j+9]; o.append((c['C']+q[3:6],Ro.from_rotvec(q[:3]).as_matrix()@c['R'],c['f']*np.exp(q[6])*np.array([1,np.exp(q[7])]),np.array(c['c'],float)+[0,q[8]*1000]))
    return o,x[45:].reshape(-1,3)
def proj(c,P): E,R,f,m=c; q=(P-E)@R.T; return m+f*q[...,:2]/q[...,2:]
def res(x):
    cs,P=unpack(x); r=[]
    for (i,j,u),g in zip(I,W): r.append((proj(cs[j],P[i])-u)*g/(10*SC[j]))
    pr=np.concatenate([np.r_[x[9*j:9*j+3]/a,x[9*j+3:9*j+6]/d,x[9*j+6]/f,x[9*j+7]/AS[j],x[9*j+8]/CY[j]] for j,(a,_,d,f) in enumerate(tight)]); return np.r_[np.concatenate(r),pr,(P*[1,0,1]).ravel()/1.5,((proj(cs[0],SLAB)-SU)*g_/10).ravel(),((proj(cs[1],F3)-FU)*g_/14).ravel(),((proj(cs[2],W3)-WU)*g_/10).ravel(),(cs[0][0][1]-1.7)/.06,(cs[1][0][1]-1.65)/.08,(cs[3][0][1]-1.65)/.1,(cs[4][0][1]-1.7)/.15]
x0=np.r_[np.zeros(45),np.tile([0,2.9,0],len(names))+np.random.default_rng(0).normal(size=(len(names),3)).ravel()*0.01] if False else np.r_[np.zeros(45),np.array([[0,2.9,0]]*len(names),float).ravel()]
s=least_squares(res,x0,loss='soft_l1',max_nfev=600,x_scale='jac'); cs,P=unpack(s.x)
if __name__=='__main__':
    print('cost',s.cost.round(1))
    for j,(E,R,f,m) in enumerate(cs): print('PFWLB'[j],'eye',E.round(2),'az',np.degrees(np.arctan2(E[0],E[2])).round(1),'dist',np.hypot(E[0],E[2]).round(2),'f',f.round(),'my',m[1].round())
    for i,n in enumerate(names): print(n.ljust(7),P[i].round(3),[ (proj(cs[j],P[i])-u).round(0).tolist() for (a,j,u) in I if a==i])
    print('slab',(proj(cs[0],SLAB)-SU).round().tolist(),'F',(proj(cs[1],F3)-FU).round().tolist(),'W',(proj(cs[2],W3)-WU).round().tolist())
    json.dump([dict(C=E.tolist(),R=R.tolist(),f=f.tolist(),c=m.tolist()) for E,R,f,m in cs],open('out/karl-cams.json','w'))
