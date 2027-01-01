"""Inspect the uncarved field while waiting for inference, before removing any pieces."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from common import show

data=np.load('base.npz')
v=data['v']
f=data['f'][:,::-1].copy()
edges=coo_matrix((np.ones(f.size,dtype=np.int32),
                  (f.ravel(),np.roll(f,1,axis=1).ravel())),shape=(len(v),len(v))).tocsr()
count,ids=connected_components(edges,directed=False)
sizes=np.bincount(ids)
print(count,'components')
for i in np.argsort(sizes)[-8:][::-1]:
    points=v[ids==i]
    print(len(points),'vertices in',points.min(0).round(2),points.max(0).round(2))
show(v,f,'volume',size=.8)
if (edges!=edges.T).nnz or np.any(edges.data!=1):
    raise ValueError('Open or shared edge. Check the volume limits and cell size.')
