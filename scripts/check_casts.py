"""Find detached details on the two pairs of freestanding marble groups.

Run with Python, NumPy and SciPy. The source format is in sculpture/scans/read.ts.
Each close cast should form one cluster on each side of the plinth. Sample the
edges and centres too, since a sculpted stem can end inside a coarse triangle.
This is a proximity check at 11 mm, not a test for watertightness.
"""
import gzip
from pathlib import Path
import struct

import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree

SCANS = Path(__file__).resolve().parents[1] / 'sculpture' / 'scans'


def check(name):
    data = gzip.decompress((SCANS / name).read_bytes())
    n, count = struct.unpack_from('<II', data)
    vertices = np.frombuffer(data, '<i2', n * 3, 8).reshape(-1, 3) / 4000
    faces = np.frombuffer(data, '<u4', count, 8 + n * 12).reshape(-1, 3)
    triangles = vertices[faces]
    samples = [vertices, triangles.mean(axis=1)]
    for i in range(3):
        samples.append((triangles[:, i] + triangles[:, i - 1]) / 2)
    owner = np.r_[np.arange(n), np.tile(faces[:, 0], 4)]
    a, b = cKDTree(np.vstack(samples)).query_pairs(.011, output_type='ndarray').T
    rows = np.r_[owner[a], faces[:, 0], faces[:, 1]]
    cols = np.r_[owner[b], faces[:, 1], faces[:, 2]]
    graph = coo_matrix((np.ones(len(rows), dtype=bool), (rows, cols)), shape=(n, n))
    groups, labels = connected_components(graph, directed=False)
    print(name, groups, 'groups', np.bincount(labels))
    if name == 'mozart-cast.gz':
        # Both seated children hang a foot over the elliptical moulding.
        # The part below its rim must clear the widest bead in exemplars.ts.
        x, y, z = vertices.T
        for side in (-1, 1):
            foot = (x * side > 1.79) & (y < 1.74)
            if not foot.any() or np.min(np.hypot(x[foot] / .86, z[foot] / .57)) <= 2.62:
                raise ValueError(f'Mozart foot hidden inside drum on side {side}')
    if groups != 2 or any(np.ptp(labels[side]) for side in (vertices[:, 0] < 0, vertices[:, 0] >= 0)):
        raise ValueError(f'{name} needs one connected group on each side')


if __name__ == '__main__':
    for source in ('elisabeth-brunnen.gz', 'mozart-cast.gz'):
        check(source)
