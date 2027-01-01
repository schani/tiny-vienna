import numpy as np
import config as cfg


def repair(v,f):
    for i in range(20):
        n=len(v)
        a,b=f.ravel().astype('i8'),np.roll(f,1,axis=1).ravel().astype('i8')
        keys=np.minimum(a,b)*n+np.maximum(a,b)
        labels,c=np.unique(keys,return_counts=True)
        if np.all(c==2):break
        bad=labels[c>2];assert len(bad)
        x,y=bad//n,bad%n
        v[x]=.5*(v[x]+v[y])
        m=np.arange(n);m[y]=x;f=m[f]
        f=f[(f!=np.roll(f,1,axis=1)).all(axis=1)]
        _,j,cnt=np.unique(np.sort(f,axis=1),axis=0,return_index=True,return_counts=True)
        f=f[np.sort(j[cnt%2==1])]
        sel,f=np.unique(f,return_inverse=True);v=v[sel];f=f.reshape(-1,3)
    else:raise ValueError('nonmanifold')
    return v,f.astype('i')


def refine(v,f):
    x,y,z=v.T
    sel=cfg.subdivide(x,y,z)
    if not sel.any():return v,f
    idx=sel[f].any(1)
    g=f[idx];b=f[~idx]
    m0,m1=g.T,np.roll(g.T,-1,axis=0)
    n=len(v)
    keys=np.minimum(m0,m1).astype('i8')*n+np.maximum(m0,m1)
    split=sel[m0]&sel[m1]
    k,j=np.unique(keys[split],return_inverse=True)
    v=np.vstack([v,(v[k//n]+v[k%n])*.5])
    h=np.full_like(m0,-1);h[split]=n+j.ravel()
    ids=split.sum(0)
    pieces=[b,g[ids==0]]
    for t in range(3):
        u,w,q=np.roll(m0,-t,axis=0);a,b,c=np.roll(h,-t,axis=0)
        s=(ids==1)&(a>=0)
        pieces.extend([np.c_[u,a,q][s],np.c_[a,w,q][s]])
        s=(ids==3)
        pieces.append(np.c_[u,a,c][s])
    pieces.append(h.T[ids==3])
    assert not (ids==2).any()
    return v,np.vstack(pieces)
