"""Estimate landmark depths and oblique camera poses with weak focal-length priors."""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
import config as cfg

rows = [line.split() for line in cfg.landmarks.splitlines() if line.strip()]
names = [row[0] for row in rows]
points = np.array([row[1:] for row in rows], float).reshape(len(rows), -1, 2)
main = points[:, 0]
start = np.concatenate([np.r_[guess, f] for centre, f, guess in cfg.cameras])


def residual(q, report=False):
    z = q[len(start):]
    v = np.c_[(main - cfg.centre) * (1 - z[:, None] / cfg.focal), z]
    errors = []
    for j, (centre, focal, _) in enumerate(cfg.cameras):
        pose = q[7*j:7*j+7]
        rotation = Rotation.from_euler('xyz', pose[:3], degrees=True).as_matrix()
        view = v @ rotation.T + pose[3:6]
        delta = view[:, :2] * pose[6] / -view[:, 2, None] + centre - points[:, j + 1]
        if report:
            print('pose', j, pose.tolist(), 'component RMS', np.sqrt(np.mean(delta**2)))
        errors.extend(delta.ravel())
        errors.append((pose[6] - focal) / (.04 * focal))
    errors.extend((z[names.index(name)] - depth) / 2 for name, depth in cfg.anchors.items())
    return np.r_[errors, z / 105]


result = least_squares(residual, np.r_[start, np.zeros(len(main))])
if not result.success:
    raise RuntimeError(result.message)
residual(result.x, True)
for name, xy, z in zip(names, main, result.x[len(start):]):
    print(name, *xy, round(z, 1))
