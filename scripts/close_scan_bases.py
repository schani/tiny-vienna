"""Prepare three altar scans for bake_scans.mjs after glb_stl.py.

python scripts/close_scan_bases.py <STL directory>
Requires numpy, trimesh and manifold3d. Keep the source STLs for future cuts.
"""
import sys
from pathlib import Path

import manifold3d
import numpy as np
import trimesh


def cut(source, fraction):
    mesh = trimesh.load(source)
    y = mesh.bounds[0, 1] + fraction * mesh.extents[1]
    vertices, faces, _ = trimesh.intersections.slice_faces_plane(
        mesh.vertices, mesh.faces, np.array([0., 1., 0.]), np.array([0., y, 0.])
    )
    # Weld intersections shared by two faces. Only close the new section,
    # leaving boundaries elsewhere in the original scan alone.
    body = trimesh.Trimesh(vertices, faces)
    p = body.vertices.copy()
    p[np.isclose(p[:, 1], y, atol=1e-7, rtol=0), 1] = y
    edges = body.edges[trimesh.grouping.group_rows(body.edges_sorted, require_count=1)]
    rim = edges[(p[edges, 1] == y).all(axis=1)]
    links = dict(rim)
    if not links or len(links) != len(rim) or set(links) != set(links.values()):
        raise ValueError(f'{source}: expected closed, disjoint contours')
    loops = []
    while links:
        i = next(iter(links))
        loop = []
        while i in links:
            loop.append(i)
            i = links.pop(i)
        loops.append(loop)
    # Use the actual rim vertices, including those on the smaller islands.
    triangles = manifold3d.triangulate([p[loop][:, [0, 2]] for loop in loops], allow_convex=False)
    cap = np.concatenate(loops)[triangles]
    q = p[cap]
    if np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])[:, 1].sum() > 0:
        cap = cap[:, ::-1]
    result = trimesh.Trimesh(p, np.vstack([body.faces, cap]), process=False)
    if not result.is_winding_consistent or (mesh.is_watertight and not result.is_watertight):
        raise ValueError(f'{source}: bad cap')
    result.export(source.with_stem(source.stem + '-closed'))


if __name__ == '__main__':
    for name, low in [('z21290844', 0.465), ('z21488200', 0.062), ('z21489345', 0.03)]:
        cut(Path(sys.argv[1]) / (name + '.stl'), low)
