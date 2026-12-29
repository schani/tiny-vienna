# the scan often caught hedges or people instead of the railing's foot: put railings back on the wall or ground beside them
import json,sys,numpy as np
k=sys.argv[1]; p=json.load(open(k+'.json')); c=lambda v,n:np.array(v).reshape(-1,n).cumsum(0)/100
def dl(q):
    q=np.round(q*100).astype(int); return np.vstack([q[:1],np.diff(q,axis=0)]).ravel().tolist()
def fine(q,s=.5):
    o=[]
    for a,b in zip(q,np.roll(q,-1,0)):
        n=max(1,int(np.hypot(*(b-a)[:2])/s)); o+= [a+(b-a)*i/n for i in range(n)]
    return np.array(o)
P=np.vstack([fine(c(f[1],3)) for f in p['floors']]+[fine(c(w[2],3)) for w in p['walls']]+[c(f,3) for f in p['face']])
for i,r in enumerate(p['rails']):
    q=c(r[2],3); new=q.copy()
    for j,a in enumerate(q):
        d=np.hypot(P[:,0]-a[0],P[:,1]-a[1]); m=d<1.0
        if not m.any(): continue
        h=P[m,2].max()+.06
        if a[2]>h+.35:
            # far below is the bed or the quay: the railing stands on the street, which the survey's low ground does not have
            if a[2]-h<3.2 or a[2]>1.3 and h>-3.6: new[j,2]=h
            elif a[2]>.7: new[j,2]=.26
    n=(new[:,2]!=q[:,2]).sum()
    if n: print(k,i,'of',len(q),'lowered',n,'most',round((q[:,2]-new[:,2]).max(),2),'at',q[0,:2].round()); r[2]=dl(new)
json.dump(p,open(k+'.json','w'),separators=(',',':'),ensure_ascii=False)
