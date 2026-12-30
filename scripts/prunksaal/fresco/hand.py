# cameras from places picked by hand on the known order of columns
from cam import *; from scipy.optimize import least_squares; from scipy.spatial.transform import Rotation as Ro
z=2.43
def solve(name,pts,f0,C0,look,wh,extra=()):
    p=np.array([a for a,_ in pts],float); X=np.array([b for _,b in pts],float); d=np.array(look,float); d/=np.linalg.norm(d); r=np.cross(d,[0,1,0]); r/=np.linalg.norm(r); dn=np.cross(d,r); Rb=np.stack([r,dn,d]); w,h=wh
    cam=lambda v: dict(w=w,h=h,f=v[6]*1000,cx=w/2,cy=h/2,k=v[7],C=(np.array(C0)+v[3:6]).tolist(),R=(Ro.from_rotvec(v[:3]).as_matrix()@Rb).tolist())
    def fn(v): u=proj(cam(v),X); return np.r_[np.nan_to_num(np.r_[u[0]-p[:,0],u[1]-p[:,1]],nan=300)/6,v[7]/.06,(v[4])/1.,v[5]/1.5]
    s=least_squares(fn,[0,0,0,0,0,0,f0/1000,0],loss='soft_l1'); c=cam(s.x); u=proj(c,X); print(name,'C',np.round(c['C'],2),'f',round(c['f']),'k',round(c['k'],3),'err',np.round(np.hypot(u[0]-p[:,0],u[1]-p[:,1]),0).astype(int))
    return c
def back(c,uv,x):
    q=(np.array(uv,float)-[c['cx'],c['cy']])/c['f']; r=q.copy()
    for _ in range(20): r=q/(1+c['k']*(r**2).sum())
    d=np.r_[r,1]@np.array(c['R']); C=np.array(c['C']); return C+d*(x-C[0])/d[0]
c11=solve('11',[((613,1062),(20.1,10.05,-z)),((1272,1062),(20.1,10.05,z)),((628,892),(19.45,11.33,-z)),((1255,892),(19.45,11.33,z)),((925,650),(18.93,13.42,0)),((925,785),(19.39,12.46,0)),((925,845),(19.39,11.76,0)),((925,895),(19.4,11.35,0)),((925,992),(20.8,11.35,0)),((885,1345),(38.65,16.75,0))],1890,(4,1.6,0),(.7,.72,0),(1920,1411))
c7=solve('7',[((757,622),(20.1,10.05,-z)),((1172,618),(20.1,10.05,z)),((755,513),(19.45,11.33,-z)),((1172,510),(19.45,11.33,z)),((965,330),(18.93,13.42,0)),((965,428),(19.39,12.46,0)),((965,470),(19.39,11.76,0)),((965,558),(20.8,11.35,0)),((983,1048),(39.1,9.15,0)),((922,1048),(39.1,9.15,-1.24)),((1043,1048),(39.1,9.15,1.24)),((870,1005),(38.6,10.05,-2.5)),((1095,1005),(38.6,10.05,2.5))],1900,(-1,1.6,0),(.9,.43,0),(1920,1258))
c4=solve('4',[((757,1969),(20.1,10.05,-z)),((1037,1970),(20.1,10.05,z)),((765,1893),(19.45,11.33,-z)),((1038,1905),(19.45,11.33,z)),((890,2155),(39.1,9.15,0)),((840,2155),(39.1,9.15,-1.24)),((937,2155),(39.1,9.15,1.24)),((625,1583),(7.13,13.42,-4.08)),((1196,1607),(7.13,13.42,4.08))],2000,(-15,1.6,0),(.91,.42,0),(1920,2919))

m=load('cams3.json'); n12=next(n for n in m if '20180506-12' in n); o=m[n12]
def fix(n,pts,s=(.12,.6)):
    o=m[n]; p=np.array([a for a,_ in pts],float); X=np.array([b for _,b in pts],float); R0_=np.array(o['R']); cam=lambda v:{**o,'f':o['f']*np.exp(v[6]),'C':(np.array(o['C'])+v[3:6]).tolist(),'R':(Ro.from_rotvec(v[:3]).as_matrix()@R0_).tolist()}
    fn=lambda v:(lambda u:np.r_[np.nan_to_num(np.r_[u[0]-p[:,0],u[1]-p[:,1]],nan=300)/8,v[3:6]/1.2,v[6]/.05])(proj(cam(v),X))
    r=least_squares(fn,np.zeros(7),loss='soft_l1'); c=cam(r.x); u=proj(c,X); print(n[-28:],np.round(o['C'],2),'->',np.round(c['C'],2),'f',round(c['f']),'err',np.round(np.hypot(u[0]-p[:,0],u[1]-p[:,1])).astype(int)); return c
m[n12]=fix(n12,[((620,1250),(-26.1,13.5,6.2)),((1280,1230),(-33.3,13.5,6.2)),((236,600),(-20.78,17.8,0)),((1676,580),(-38.65,17.8,0)),((950,582),(-29.7,19.2,0))])
for k,c in (('2019_(11)',c11),('ÖNB_7',c7),('ÖNB_4',c4)):
    n=next(n for n in m if k in n); m[n]={**c,'id':m[n]['id']}
json.dump(m,open(R0+'fres/cams5.json','w'),indent=0); open(R0+'fres/cams5.txt','w').write('\n'.join(line(n,c.get('vis',c)) for n,c in m.items())+'\n')
