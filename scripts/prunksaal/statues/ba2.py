"""ba2.py [flow] : all five cameras again, points worked out on the way; hand-set points, matched features, (flow matches), pedestal, outlines -> out/karl-cams2.json"""
import sys,os,json,time,numpy as np; FL=len(sys.argv)>1; sys.argv=[sys.argv[0],'.4']
import hull as h, ba as b
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
C=json.load(open('out/karl-cams2.json' if FL else 'out/karl-cams.json')); T=[]
for i,n in enumerate(b.names):
    if n in('curl','elbow','tail'): continue
    o=[(j,b.pts[n][j]) for j in range(5) if b.pts[n][j]]; T.append((o,.5 if n in('top','finger') else 1.,12.))
NH=len(T); M=np.load('out/karl-match.npz')
for k in ('03',): 
    for r in M[k]: T.append(([(int(k[0]),tuple(r[:2])),(int(k[1]),tuple(r[2:]))],.35,4.))
if FL:
    M=np.load('out/karl-flow.npz')
    for k in M.files:
        for r in M[k]: T.append(([(int(k[0]),tuple(r[:2])),(int(k[1]),tuple(r[2:4]))],.25,8.))
NEW=dict(brooch=((450,350),(497,403),0),sash=((520,597),(545,688),(228,592)),nose=((463,202),(508,205),0),
 sc1=((525,793),(530,913),0),sc2=(0,(600,957),(187,782)),sc3=(0,(692,985),(212,830)),sc4=(0,(768,965),(252,795)),sc5=(0,(835,917),(310,745)),
 g0=((553,955),(557,1115),0),g1=((605,985),(631,1130),0),g2=(0,(693,1145),(210,965)),g3=(0,(757,1150),(252,965)),g4=(0,(828,1150),(297,960)),
 hilt=(0,(858,838),(330,680)),upper=(0,(962,1188),(612,943)),corner=((590,1180),(945,1350),(597,1145)),mask=((515,1285),0,(112,1262)),pommel=(0,(880,675),(330,527)))
OF=((409.48,270.48,.678),(448.56,87.56,.979),(663.14,446.14,.827)); LB_=dict(sash=((2145,2300),0),upper=(0,(65,507)),mask=((2265,4500),(303,640)))
T=[t for t,q in zip(T[:NH],[q for q in b.names if q not in('curl','elbow','tail')]) if q in('finger','toe','toe2','top')]+T[NH:]
import itertools
NAMES=['finger','toe','toe2','top']; H_=[]
for q,v in NEW.items():
    o=[(j,(u[0]/OF[j][2]+OF[j][0],u[1]/OF[j][2]+OF[j][1])) for j,u in enumerate(v) if u]+[(3+i,u) for i,u in enumerate(LB_.get(q,())) if u]; H_.append((o,1.,12.)); NAMES.append(q)
T=T[:4]+H_+T[4:]
n=len(T); Vw=np.concatenate([[(i,j) for j,_ in o] for i,(o,_,_) in enumerate(T)]).astype(int); U=np.concatenate([[u for _,u in o] for o,_,_ in T]).astype('f8'); WT=np.concatenate([[w]*len(o) for o,w,_ in T]); SG=np.concatenate([[s]*len(o) for o,_,s in T]); print('tracks',n,'sights',len(Vw))
CC=[dict(E=np.array(c['C']),R=np.array(c['R']),f=np.array(c['f']),m=np.array(c['c'])) for c in C]; mm=np.array([np.linalg.norm(c['E'][[0,2]])/c['f'][0]*1000 for c in CC])
def cams(x): return [(c['E']+x[9*j+3:9*j+6],Ro.from_rotvec(x[9*j:9*j+3]).as_matrix()@c['R'],c['f']*np.exp(x[9*j+6])*np.array([1,np.exp(x[9*j+7])]),c['m']+[0,x[9*j+8]*1000]) for j,c in enumerate(CC)]
def tri(cs):
    A=np.zeros((n,3,3)); B=np.zeros((n,3)); E=np.array([c[0] for c in cs])[Vw[:,1]]; d=np.stack([np.r_[(u-cs[j][3])/cs[j][2],1]@cs[j][1] for u,j in zip(U,Vw[:,1])]); d/=np.linalg.norm(d,axis=1,keepdims=True); P=np.eye(3)-d[:,:,None]*d[:,None]; np.add.at(A,Vw[:,0],P); np.add.at(B,Vw[:,0],(P@E[...,None])[...,0]); return np.linalg.solve(A+np.eye(3)*1e-9,B[...,None])[...,0]
def rep(cs,P):
    o=np.empty_like(U)
    for j in range(5): k=Vw[:,1]==j; o[k]=b.proj(cs[j],P[Vw[k,0]])-U[k]
    return o*mm[Vw[:,1]][:,None]
sl=np.array([[.02,.02,.03],[.03,.03,.03],[.01,.01,.02],[.03,.03,.03],[.02,.02,.05]])*3; sp=[.6,.6,.12,.6,1.]; sf=[.1,.1,.02,.1,.1]; sa=[.04,.03,.003,.01,.02]; sy=[.2,.1,.02,.05,.1]
sfull=lambda e,s:np.sign(e)*np.sqrt(2*(np.sqrt(1+(e/s)**2)-1))
def res(x):
    cs=cams(x); P=tri(cs); e=rep(cs,P); r=[(sfull(e,SG[:,None])*WT[:,None]).ravel()]
    r.append(np.concatenate([np.r_[x[9*j:9*j+3]/sl[j],x[9*j+3:9*j+6]/sp[j],x[9*j+6]/sf[j],x[9*j+7]/sa[j],x[9*j+8]/sy[j]] for j in range(5)])*.7)
    r.append(((b.proj(cs[0],b.SLAB)-b.SU)*.03).ravel()); r.append(((b.proj(cs[1],b.F3)-b.FU)*.02).ravel()); r.append(((b.proj(cs[2],b.W3)-b.WU)*.03).ravel()); r.append(np.minimum(np.concatenate(h.touch(cs))-.001,0)/.005); return np.concatenate(r)
t=time.time(); SCL=np.concatenate([np.r_[np.full(3,.01),np.full(3,.05),.02,.01,.02] for _ in range(5)])
def jac(y): return np.stack([(res((y+d)*SCL)-res((y-d)*SCL))/.1 for d in np.eye(45)*.05],1)
s=least_squares(lambda y:res(y*SCL),np.zeros(45),jac=jac,max_nfev=40); s.x=s.x*SCL; cs=cams(s.x); P=tri(cs); e=np.linalg.norm(rep(cs,P),axis=1); print(round(time.time()-t),'s cost',s.cost.round(1))
print('left over mm: by hand',np.quantile(e[SG==12],[.5,.9]).round(1),'matched',np.quantile(e[SG==4],[.5,.9]).round(1),'flow',np.quantile(e[SG==8],[.5,.9]).round(1) if FL else '')
print('outlines mm',[(np.quantile(-np.minimum(q,0)*1000,[.8,.95])).round(1).tolist() for q in h.touch(cs)])
for j,(E,R,f,m) in enumerate(cs): print('PFWLB'[j],E.round(2),f.round())
nm=NAMES
for i,q in enumerate(nm): k=Vw[:,0]==i; print(q.ljust(7),P[i].round(3),{ 'PFWLB'[j]:v.round(0).tolist() for j,v in zip(Vw[k,1],rep(cs,P)[k])})
json.dump([dict(C=E.tolist(),R=R.tolist(),f=f.tolist(),c=m.tolist()) for E,R,f,m in cs],open('out/karl-cams2.json','w')); json.dump([[P[i].tolist(),int(j),u.tolist()] for (i,j),u in zip(Vw,U) if i<len(nm)+153 and (i>=len(nm) or nm[i] not in('top','finger'))],open('out/karl-points.json','w'))

pr=np.empty_like(U)
for j in range(5): k=Vw[:,1]==j; pr[k]=b.proj(cs[j],P[Vw[k,0]])
np.savez('out/karl-warp.npz',view=Vw[:,1],at=pr,d=U-pr,w=np.where(SG==4,.35,1.)*np.where(np.linalg.norm((U-pr)*mm[Vw[:,1]][:,None],axis=1)<34,1,0),mm=mm)
