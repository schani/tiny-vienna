"""Find detached details on freestanding sculptural groups.

Run with Python, NumPy and SciPy. The source format is in sculpture/scans/read.ts.
For paired groups, check proximity at 11 mm on each side of the plinth.
Sample edges and centres too, since a stem can end inside a coarse triangle.
For a single carving, check mesh connectivity, edge orientation and contact
with the plinth at both levels of detail.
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


def check_wrestlers():
    """A joined carving, including the flower, must stand on both feet and the rock."""
    with gzip.open(SCANS / 'herakles-antaeus.gz') as data:
        for level in ('close', 'distant'):
            n, count = struct.unpack('<II', data.read(8))
            points = np.frombuffer(data.read(6 * n), '<i2').reshape(-1, 3) / 4000
            data.read(6 * n)  # normals and colours
            faces = np.frombuffer(data.read(4 * count), '<u4').reshape(-1, 3)
            # The array may be watertight by index but torn once the scan
            # writer has rounded coordinates to quarter millimetres.
            lattice = np.rint(points * 4000).astype(np.int64)
            if len(np.unique(lattice, axis=0)) != n:
                raise ValueError(f'{level} wrestlers have unwelded coincident vertices')
            p, q, r = lattice[faces].transpose(1, 0, 2)
            if (np.cross(q-p, r-p) == 0).all(axis=1).any():
                raise ValueError(f'{level} wrestlers have a collapsed triangle')
            a, b = faces.ravel(), np.roll(faces, 1, axis=1).ravel()
            edges = coo_matrix((np.ones(count, dtype=np.int32), (a, b)), shape=(n, n)).tocsr()
            if connected_components(edges, directed=False, return_labels=False) != 1:
                raise ValueError(f'{level} wrestlers have a detached part')
            if (edges != edges.T).nnz or np.any(edges.data != 1) or edges.diagonal().any():
                raise ValueError(f'{level} wrestlers have an open, reversed or shared edge')
            # Top of the 2.10 by 1.84 m slab on the Reichskanzleitrakt pedestal.
            x, y, z = points.T
            planted = (y <= 2.40) & (abs(x) < 1.05) & (abs(z) < .92)
            for part, lo, hi in [('right foot', -1.05, -.75), ('rock', -.5, .2), ('left foot', .45, 1.05)]:
                if not (planted & (x > lo) & (x < hi)).any():
                    raise ValueError(f'{level} {part} misses the slab')
            print('herakles-antaeus', level, count // 3, 'triangles, one closed group')


if __name__ == '__main__':
    check_wrestlers()
    for source in ('elisabeth-brunnen.gz', 'mozart-cast.gz'):
        check(source)
