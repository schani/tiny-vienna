# filled gaps that lie at the level of the water become water; the barge at (275,-1059) is drawn by ships.ts
import json,sys,numpy as np
k=sys.argv[1]; n=int(sys.argv[2]); p=json.load(open(k+'.json')); F=p['floors']; c=lambda v,m:np.array(v).reshape(-1,m).cumsum(0)
def dl(q):
    q=q.astype(int); return np.vstack([q[:1],np.diff(q,axis=0)]).ravel().tolist()
keep=F[:-n]; w=[c(r,2)/100 for x in p['water'] for r in x]; W=np.vstack(w); moved=0
ax=np.array(p['axis']); lv=np.array(p['level'])
for f in F[-n:]:
    q=c(f[1],3); L=lv[((q[:,None,:2]/100-ax[None])**2).sum(2).argmin(1)]; h=q[:,2]/100-L
    m=q[:,:2].mean(0)/100
    if np.hypot(m[0]-275,m[1]+1059)<8: print('barge',q[:,:2].tolist()); continue
    if h.max()<.6: p['water'].append([dl(q[:,:2])]); moved+=1; print('water',m.round(),h.min().round(2),h.max().round(2))
    else: keep.append(f)
p['floors']=keep; json.dump(p,open(k+'.json','w'),separators=(',',':'),ensure_ascii=False); print(k,'moved',moved,'left',len(keep))
