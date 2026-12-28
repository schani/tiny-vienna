"""Relief (STL) out of one photograph of a flat carved work and the depth a network sees in it.

  python scripts/photo_relief.py work.jpg work.npy out.stl  x0,y0 x1,y1 x2,y2 x3,y3  [--deep .58] [--cut .01] [--rim .06]

The corners are those of the work in the picture, from 0 to 1: top left, top right, foot right, foot left. work.npy is the depth
of the whole picture from Depth Anything 3 (model DA3MONO-LARGE, Apache-2.0), longer side 1540. The rim of the work, a share of
its width all round, is taken to be flat. --cut leaves out what stands less than that before the rim, in widths.
"""
import argparse
import numpy as np
from PIL import Image
import scipy.ndimage as nd

a = argparse.ArgumentParser()
a.add_argument('photo'); a.add_argument('depth'); a.add_argument('out'); a.add_argument('corners', nargs=4)
a.add_argument('--deep', type=float, default=.58); a.add_argument('--cut', type=float); a.add_argument('--rim', type=float, default=.06); a.add_argument('--ratio', type=float, help='height over width, if known better'); a.add_argument('--fine', type=float, default=.016)
o = a.parse_args()
d = np.load(o.depth).astype('f8')
h, w = d.shape
im = np.asarray(Image.open(o.photo).convert('L').resize((w, h), Image.LANCZOS)).astype('f8') / 255
# what the chisel left is too fine for the network, but the light shows it: dark lies deep
fine = np.clip(nd.gaussian_filter(im, .9) - nd.gaussian_filter(im, 5), -.1, .1)
d = nd.gaussian_filter(d / np.median(d), .6)
C = np.array([[float(v) for v in c.split(',')] for c in o.corners]) * [w, h]
# the picture of the unit square with these corners
A = []
for (x, y), (u, v) in zip([(0, 0), (1, 0), (1, 1), (0, 1)], C):
    A += [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]]
A = np.array(A)
H = np.append(np.linalg.solve(A[:, :8], A[:, 8]), 1).reshape(3, 3)
side = lambda i, j: np.hypot(*(C[i] - C[j]))
W, L = int(max(side(0, 1), side(2, 3))), int(max(side(0, 3), side(1, 2)))
Y, X = np.mgrid[0:L, 0:W]
x, y = X / (W - 1), Y / (L - 1)
q = np.einsum('ij,jkl->ikl', H, np.stack([x, y, np.ones_like(x)]))
at = [q[1] / q[2], q[0] / q[2]]
D, F = (nd.map_coordinates(g, at, order=1, mode='nearest') for g in (d, fine))
f = 1.25 * w
P = np.stack([(at[1] - w / 2) / f * D, -(at[0] - h / 2) / f * D, -D], -1)
wide, tall = (np.linalg.norm(P[L // 2, -1, :] - P[L // 2, 0, :]), np.linalg.norm(P[0, W // 2] - P[-1, W // 2]))
# height over the surface through the rim, which may be bent a little
r = max(3, int(o.rim * W))
rim = np.ones((L, W), bool); rim[r:-r, r:-r] = False
B = lambda m: np.stack([np.ones(m.sum()), x[m], y[m], x[m] ** 2, y[m] ** 2, x[m] * y[m]], 1)
m = rim.copy()
for _ in range(6):
    c = np.linalg.lstsq(B(m), P[..., 2][m], rcond=None)[0]
    z = P[..., 2] - (B(np.ones_like(rim)) @ c).reshape(L, W)
    s = np.median(np.abs(z[m])) * 2.5 + 1e-5
    m = rim & (np.abs(z) < s)
z = (z + F * o.fine) * o.deep / wide
ratio = o.ratio or tall / wide
G = np.stack([x, (1 - y) * ratio, z], -1)
i = np.arange(L * W).reshape(L, W)
p, q, r, s = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel()
T = np.concatenate([np.stack([p, q, r], 1), np.stack([p, r, s], 1)])
if o.cut is not None:
    keep = nd.binary_opening(z > o.cut, iterations=2)
    lab, n = nd.label(keep)
    keep = lab == 1 + np.argmax(nd.sum(keep, lab, range(1, n + 1)))
    keep = nd.binary_fill_holes(keep)
    T = T[keep.ravel()[T].all(1)]
Q = G.reshape(-1, 3).astype('<f4')
R = np.zeros(len(T), dtype=[('n', '<f4', 3), ('p', '<f4', (3, 3)), ('a', '<u2')])
R['p'] = Q[T]
open(o.out, 'wb').write(b'\0' * 80 + np.uint32(len(T)).tobytes() + R.tobytes())
print(o.out, 'triangles', len(T), 'height', round(ratio, 3), 'relief', *(round(float(v), 3) for v in np.percentile(z, [1, 50, 99])))
gy, gx = np.gradient(z)
N = np.stack([-gx * W, gy * L / ratio, np.ones_like(gx)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
S = 255 * np.clip(N @ np.array([-.45, .6, .66]), 0, 1)
if o.cut is not None: S = S * keep
Image.fromarray(np.uint8(S)).save(o.out.rsplit('.', 1)[0] + '.png')
