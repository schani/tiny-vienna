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


def snap(v, f):
    """Weld on the actual scan lattice and collapse collinear triangles."""
    for _ in range(12):
        p, ids = np.unique(np.rint(v*4000).astype('i8'), axis=0, return_inverse=True)
        f = ids.ravel()[f]
        f = f[(f != np.roll(f, 1, axis=1)).all(axis=1)]
        a,b,c = p[f].transpose(1,0,2)
        flat = (np.cross(b-a,c-a)==0).all(axis=1)
        if flat.any():
            pairs = f[flat]
            edges = p[pairs] - p[np.roll(pairs,1,axis=1)]
            idx = (edges*edges).sum(2).argmin(1)
            x = pairs[np.arange(len(idx)),idx]
            y = pairs[np.arange(len(idx)),idx-1]
            link = np.arange(len(p))
            link[np.maximum(x,y)] = np.minimum(x,y)
            f = link[f]
            f = f[(f != np.roll(f, 1, axis=1)).all(axis=1)]
        _,j,cnt=np.unique(np.sort(f,axis=1),axis=0,return_index=True,return_counts=True)
        f=f[np.sort(j[cnt%2==1])]
        sel,ids=np.unique(f,return_inverse=True)
        v,f=repair(p[sel]/4000,ids.reshape(-1,3))
        if not flat.any() and len(sel)==len(p) and len(v)==len(p):
            return v,f
    raise ValueError('Scan lattice did not stabilize')
