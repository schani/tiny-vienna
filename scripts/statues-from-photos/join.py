"""Join closed local facial meshes to the registered full-group carving."""
import config as cfg
import manifold3d as m
import numpy as np
from scipy.spatial.transform import Rotation
import fast_simplification as fs
from topology import repair


def solid(v, f):
    # Camera space has y pointing towards the ground.
    obj = m.Manifold(m.Mesh(np.ascontiguousarray(v, 'f'), np.ascontiguousarray(f[:, ::-1], 'u4')))
    if obj.status() != m.Error.NoError or obj.volume() <= 0:
        raise ValueError((obj.status(), obj.volume()))
    return obj


def join(v, f, heads, radial):
    group = solid(v, f)
    for name, box, roll, centre_depth, count, centre in heads:
        data = np.load('heads/shaded'+name+'.npz')
        local, faces = data['v'], data['f']
        # Preserve the eyes, nose and mouth while simplifying the hidden crown.
        zone = (centre, 106, 1.45)
        local, faces = fs.simplify(radial(local, *zone), faces.copy(), target_count=count, agg=5.6)
        local = radial(local, *zone, True)
        local, faces = repair(local, faces)
        np.savez('heads/reduced'+name+'.npz', v=local, f=faces)
        q = np.load('heads/'+name+'-fit.npy')
        rot = Rotation.from_euler('xyz', q[:3], degrees=True)
        p = rot.apply(local-[250,250,0])*q[3] + [q[4]-250,q[5]-250,0]
        p = Rotation.from_euler('z', roll, degrees=True).apply(p)
        # Round off the projecting nose of the small temple ornament at
        # the silhouette. Blend the compression out before the hairline.
        if getattr(cfg, "round_ornament", False) and name == "A":
            tip = np.maximum(0, p[:,0]-150)
            p[:,0] -= .72*(tip-12*np.tanh(tip/12))
        x, y, width = box
        p = (p+[250,250,0])*(width/500) + [x,y,centre_depth]
        head = solid(p, faces)
        old = group.volume()
        group = group + head
        added = (group.volume()-old)/head.volume()
        print(name, 'fraction exposed', round(added,3), group.status(), group.num_tri())
        if not .4 < added < .999:
            raise ValueError('Check the fit to the neck')
    parts = group.decompose()
    largest = max(parts, key=lambda s:s.volume())
    if largest.volume() < group.volume()*.9999:
        raise ValueError('Detached parts after joining')
    mesh = largest.to_mesh()
    v = np.array(mesh.vert_properties)
    f = np.ascontiguousarray(mesh.tri_verts[:,::-1], 'i')
    # Collapse the tiny slivers along the cut before 0.25 mm quantization.
    v,f = fs.simplify(v, f, target_count=min(83800, len(f)-650), agg=5.5)
    return repair(v, f)
