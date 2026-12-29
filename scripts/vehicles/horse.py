#!/usr/bin/env python3
"""The horse of the fiaker out of a sculpted one ("HORSE [DRAFT HORSE]" by VapTor, CC BY 4.0): coat, mane and tail as corners, legs that bend, harness laid
on the skin. HORSE_GLB: the .glb. Writes horse.v, .f, .json for shapes.mjs."""
import io, json, os, struct
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
import rays
WORK = os.path.expanduser('~/.cache/tw-scratch/vehicles/')
GLB = os.environ.get('HORSE_GLB', os.path.expanduser('~/.cache/tw-scratch/cars/obja/horse/h.glb'))
SIZE, SLIM = 1.176 * .955, .9
# colours: coat, mane, cloth of whoever rides them; own; and a coat whose corners mix the first two
COAT, MANE, CLOTH, OWN = 12, 13, 2, 3
STILL, BODY, HEAD, TAIL, LEG = 0, 6, 7, 8, 10
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
lin = lambda s: (np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)]) / 255) ** 2.2
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def load():
    b = open(GLB, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); raw = b[28 + n:]; out = []

    def values(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype({5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
        o, w = v.get('byteOffset', 0) + a.get('byteOffset', 0), t.itemsize * k; s = v.get('byteStride') or w; r = np.frombuffer(raw, 'u1', s * (a['count'] - 1) + w, o)
        return np.lib.stride_tricks.as_strided(r, (a['count'], w), (s, 1)).copy().view(t).reshape(a['count'], k)

    def walk(i, M):
        q = j['nodes'][i]; M = M @ np.array(q['matrix']).reshape(4, 4).T if 'matrix' in q else M
        for p in j['meshes'][q['mesh']]['primitives'] if 'mesh' in q else []:
            P, N = values(p['attributes']['POSITION']) @ M[:3, :3].T + M[:3, 3], unit(values(p['attributes']['NORMAL']) @ np.linalg.inv(M[:3, :3]))
            out.append((j['meshes'][q['mesh']]['name'], P, N, values(p['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in p['attributes'] else None, values(p['indices']).reshape(-1, 3).astype(int)))
        for c in q.get('children', []): walk(c, M)
    for r in j['scenes'][0]['nodes']: walk(r, np.eye(4))
    pics = [np.asarray(Image.open(io.BytesIO(raw[(v := j['bufferViews'][i['bufferView']]).get('byteOffset', 0):][:v['byteLength']])).convert('RGB')) / 255. for i in j['images']]
    return out, pics


stand = lambda P: np.stack([-P[:, 0] * SIZE * SLIM, (P[:, 1] + .838) * SIZE, -P[:, 2] * SIZE], 1)
lean = lambda N: unit(np.stack([-N[:, 0] / SLIM, N[:, 1], -N[:, 2]], 1))


def rounder(P, N, U, F):
    """every triangle in four, bulging as its normals say"""
    e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); e, w = np.unique(e, axis=0, return_inverse=True); w = w.ravel().reshape(3, -1).T + len(P); a, b = e.T
    flat = lambda q, k: q - ((q - P[k]) * N[k]).sum(1, keepdims=True) * N[k]
    m = (P[a] + P[b]) / 2; m = m * .35 + .65 * (flat(m, a) + flat(m, b)) / 2
    F = np.concatenate([np.stack([F[:, 0], w[:, 0], w[:, 2]], 1), np.stack([w[:, 0], F[:, 1], w[:, 1]], 1), np.stack([w[:, 2], w[:, 1], F[:, 2]], 1), w])
    return np.r_[P, m], np.r_[N, unit(N[a] + N[b])], np.r_[U, (U[a] + U[b]) / 2], F


def carved(P, N, U, F, pic, much):
    """the normals of the picture"""
    d1, d2 = P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]; u1, u2 = U[F[:, 1]] - U[F[:, 0]], U[F[:, 2]] - U[F[:, 0]]; det = u1[:, 0] * u2[:, 1] - u2[:, 0] * u1[:, 1]; k = np.sign(det)[:, None]
    t = (d1 * u2[:, 1:] - d2 * u1[:, 1:]) * k; b = (d2 * u1[:, :1] - d1 * u2[:, :1]) * k; T, B = np.zeros_like(P), np.zeros_like(P)
    for c in range(3): np.add.at(T, F[:, c], t); np.add.at(B, F[:, c], b)
    T = unit(T - (T * N).sum(1, keepdims=True) * N); B = unit(B - (B * N).sum(1, keepdims=True) * N); n = look(pic, U) * 2 - 1
    return unit(T * n[:, :1] * much - B * n[:, 1:2] * much + N * n[:, 2:])


def look(pic, U):
    h, w = pic.shape[:2]; return pic[(U[:, 1] % 1 * h).astype(int) % h, (U[:, 0] % 1 * w).astype(int) % w]


class Heap:
    """corners of all parts: place, normal, colour + hue, roughness, joint, two weights"""
    def __init__(s): s.parts, s.n = [], 0

    def add(s, P, N, F, hue, c, rough, joint, w=None):
        k = len(P); full = lambda a, m: np.broadcast_to(np.asarray(a, float), (k, m)) if m > 1 else np.broadcast_to(np.asarray(a, float), (k,))
        s.parts.append((P, N, F + s.n, full(hue, 1), full(c, 3), full(rough, 1), full(joint, 1), full((0, 1) if w is None else w, 2))); s.n += k

    def all(s): return [np.concatenate([p[i] for p in s.parts]) for i in range(8)]


H = Heap()
meshes, (coat, orm, bumps) = load(); _, P, N, U, F = meshes[0]; P, N = stand(P), lean(N)
f = SIZE / 1.176
# knees, fetlocks and toes, as src/geometry/life/ride.ts has them
JOINTS = dict(fore=dict(hip=[.47, 1.12], knee=[.478, .52], fetlock=[.45, .205], toe=[.55, 0]), hind=dict(hip=[-.66, 1.16], knee=[-.99, .565], fetlock=[-1.02, .225], toe=[-.94, 0]))
base = cKDTree(P); P, N, U, F = rounder(P, N, U, F); N = carved(P, N, U, F, gaussian_filter(bumps, (1.2, 1.2, 0)), 1.25)

# light and dark of the coat, without the white socks and blaze it was painted with
lum = look(coat, U) ** 2.2 @ [.3, .6, .1]; tree = cKDTree(P); near = lambda r, v: np.array([v[i].mean() for i in tree.query_ball_point(P[::1], r)])
far = near(.09, lum); sat = look(coat, U).max(1) - look(coat, U).min(1); shade = np.clip(lum / (far + 1e-4), .55, 1.5) ** .8
rays.build(P, F, np.ones(len(F), int)); open_ = rays.openness(P + N * .004, N, rays=128, far=1.2); shade *= .55 + .45 * smooth(.05, .8, open_)
y, z_ = P[:, 1], P[:, 2]; muzzle = smooth(.2, .06, np.linalg.norm(P - [0, 1.5 * f, 1.36 * f], axis=1))
points = np.maximum(smooth(.62, .34, y), muzzle * .75); shade *= 1 - .18 * smooth(1.05, .8, y) * (1 - points); hoof = smooth(.092, .078, y)

# which leg, and how far the bend has got: 0 upper, 1 cannon, 2 foot; how much it is leg at all
def bends(P):
    j, w = np.full(len(P), BODY), np.zeros((len(P), 2)); w[:, 1] = 1
    for hind, l in enumerate((JOINTS['fore'], JOINTS['hind'])):
        near_ = (P[:, 2] < -.2) if hind else (P[:, 2] >= -.2); top = l['hip'][1] + (.12 if hind else .02); low = .8 if hind else .78
        own = near_ & (P[:, 1] < top) & (np.abs(P[:, 0]) > .012)
        if hind: own &= P[:, 2] < -.34 - .0 * P[:, 1]
        else: own &= (P[:, 2] > .2)
        k, a = l['knee'][1], l['fetlock'][1]; part = np.where(P[:, 1] > (k + a) / 2, smooth(k + .06, k - .06, P[:, 1]), 1 + smooth(a + .045, a - .045, P[:, 1]))
        whole = smooth(top, low, P[:, 1]) * (smooth(-.34, -.56, P[:, 2]) if hind else smooth(.2, .36, P[:, 2]) * smooth(.02, .13, np.abs(P[:, 0])))
        side = P[:, 0] < 0; j[own] = LEG + 3 * (hind * 2 + side[own]); w[own, 0] = part[own]; w[own, 1] = np.where(P[own, 1] < low, 1, whole[own])
    return j, w


joint, weight = bends(P)
# the neck carries the head: it nods about its root
nod = smooth(.45, .85, P[:, 2] + .35 * (P[:, 1] - 1.35)) * (P[:, 1] > 1.0); up = nod > 0; joint = np.where(up & (joint == BODY), HEAD, joint); weight[joint == HEAD, 1] = nod[joint == HEAD]; weight[joint == HEAD, 0] = 0
skin, V = cKDTree(P), (P, N)
rays.build(P, F, np.ones(len(F), int))


def on(o, d, out=.006):
    """where rays from outside meet the skin, `out` above it, and which way that faces"""
    # not along the seam in the middle
    o, d = np.atleast_2d(o) + np.array([3.7e-4, 2.1e-4, 1.3e-4]), unit(np.atleast_2d(d).astype(float)); o, d = o.astype(float), np.broadcast_to(d, o.shape).copy(); t, i = rays.closest(o, d); assert (i >= 0).all(), (o[i < 0][:3], d[i < 0][:3])
    q = o + d * t[:, None]; w = np.linalg.norm(P[F[i]] - q[:, None], axis=2); w = 1 / (w + 1e-4); n = unit((N[F[i]] * (w / w.sum(1, keepdims=True))[..., None]).sum(1)); return q + n * out, n


def moves(q):
    i = skin.query(q)[1]; return joint[i], weight[i]


def evened(q, n, k=2):
    """a strap spans the hollows and does not follow every vein"""
    for _ in range(k): q[1:-1] = q[1:-1] * .5 + (q[:-2] + q[2:]) * .25; n[1:-1] = n[1:-1] * .5 + (n[:-2] + n[2:]) * .25
    return q, unit(n)


LEATHER, BRASS = lin('#141214'), lin('#c9a85c')


def strap(q, n, wide, thick=.007, hue=OWN, c=LEATHER, rough=.42, by=None, closed=False):
    """a band along q that faces n, with its edges"""
    if closed: q, n = np.r_[q, q[:1]], np.r_[n, n[:1]]
    t = unit(np.gradient(q, axis=0));
    if closed: t[0] = t[-1] = unit(t[0] + t[-1])
    s = unit(np.cross(t, n)) * wide / 2; j, w = by or moves(q); a, b, hi = q - s, q + s, n * thick
    rows = [(a - hi * .8, -unit(s)), (a + hi * .6, -unit(s)), (a + hi, unit(n - unit(s) * .5)), (b + hi, unit(n + unit(s) * .5)), (b + hi * .6, unit(s)), (b - hi * .8, unit(s))]; k = len(q)
    p, m = np.concatenate([r[0] for r in rows]), np.concatenate([r[1] for r in rows]); f = []
    for r in (0, 2, 4) if thick > .003 else (2,):
        i = np.arange(k - 1) + r * k; f += [np.stack([i, i + 1, i + k + 1], 1), np.stack([i, i + k + 1, i + k], 1)]
    f = np.concatenate(f); turn = (np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]) * m[f[:, 0]]).sum(1) < 0; f[turn] = f[turn][:, ::-1]
    H.add(p, m, f, hue, c, rough, np.tile(np.broadcast_to(j, (k,)), 6), np.tile(np.asarray(w, float).reshape(-1, 2) if np.ndim(w) > 1 else np.tile(w, (k, 1)), (6, 1)))


def rope(q, r, c=LEATHER, rough=.45, by=(BODY, (0, 1)), n=6):
    q = np.asarray(q, float); t = unit(np.gradient(q, axis=0)); a = unit(np.cross(t, [0, 1, 0]) + [1e-6, 0, 0]); b = np.cross(a, t); u = np.arange(n + 1) / n * 2 * np.pi; k = len(q)
    m = np.cos(u)[None, :, None] * a[:, None] + np.sin(u)[None, :, None] * b[:, None]; p = q[:, None] + m * r; i = (np.arange(k - 1)[:, None] * (n + 1) + np.arange(n)).ravel()
    f = np.concatenate([np.stack([i, i + 1, i + n + 2], 1), np.stack([i, i + n + 2, i + n + 1], 1)]); p, m = p.reshape(-1, 3), m.reshape(-1, 3); turn = (np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]) * m[f[:, 0]]).sum(1) < 0; f[turn] = f[turn][:, ::-1]
    j, w = by; H.add(p, m, f, OWN, c, rough, np.repeat(j, n + 1) if np.ndim(j) else j, np.repeat(w, n + 1, 0) if np.ndim(w) > 1 else w)


def ball(at, size, c, rough, by=None, n=10, hue=OWN):
    u, v = np.meshgrid(np.arange(n + 1) / n * 2 * np.pi, np.arange(n // 2 + 1) / (n // 2) * np.pi); m = np.stack([np.sin(v) * np.cos(u), np.cos(v), np.sin(v) * np.sin(u)], -1).reshape(-1, 3); s = np.broadcast_to(size, 3); p = m * s + at
    i = (np.arange(n // 2)[:, None] * (n + 1) + np.arange(n)).ravel(); f = np.concatenate([np.stack([i, i + 1, i + n + 2], 1), np.stack([i, i + n + 2, i + n + 1], 1)]); j, w = by or [x[0] for x in moves(np.array([at]))]; H.add(p, unit(m / s), f, hue, c, rough, j, w)


def curve(keys, n):
    """a smooth way through points"""
    keys = np.asarray(keys, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(keys, axis=0), axis=1))]; from scipy.interpolate import PchipInterpolator; return PchipInterpolator(t, keys)(np.linspace(0, t[-1], n))


deg = np.radians
mid = 1.17 * f


def round_(z, a):
    """skin of the trunk at z, `a` from the top"""
    z, a = np.broadcast_arrays(np.atleast_1d(z).astype(float), deg(np.atleast_1d(a))); d = np.stack([np.sin(a), np.cos(a), a * 0], 1); return on(np.stack([a * 0, a * 0 + mid, z], 1) + d * 1.5, -d)


def belt(y, z, a):
    """the same level all round: `a` from straight ahead, about z"""
    a, y = np.broadcast_arrays(deg(np.atleast_1d(a)), np.asarray(y, float)); d = np.stack([np.sin(a), a * 0, np.cos(a)], 1); return on(np.stack([a * 0, y, a * 0 + z], 1) + d * 1.6, -d)


def harness(fine):
    g = lambda n: n if fine else max(4, n // 3)
    girth = .235; q, n = round_(girth, np.linspace(0, 360, g(49))[:-1]); strap(*evened(q, n), .062, .012, closed=True)
    # pad of cloth under it
    zs, a = np.linspace(girth + .13, girth - .15, g(9)), np.linspace(-52, 52, g(25)); Z, A = np.meshgrid(zs, a, indexing='ij'); q, n = round_(Z.ravel(), A.ravel()); q += n * .003; k = len(a); i = (np.arange(len(zs) - 1)[:, None] * k + np.arange(k - 1)).ravel()
    e = np.concatenate([np.stack([i, i + 1, i + k + 1], 1), np.stack([i, i + k + 1, i + k], 1)]); m = np.cross(q[e[:, 1]] - q[e[:, 0]], q[e[:, 2]] - q[e[:, 0]]); e[(m * n[e[:, 0]]).sum(1) < 0] = e[(m * n[e[:, 0]]).sum(1) < 0][:, ::-1]; H.add(q, n, e, CLOTH, 1, .85, BODY)
    # collar across the breast, and what holds it
    y = 1.12 * f; a = np.linspace(-100, 100, g(45)); q, n = belt(y - .035 * np.cos(deg(a * .9)), .34, a); q, n = evened(q, n, 4); strap(q, n, .068, .013, by=(BODY, (0, 1)))
    ends = [q[0], q[-1]]
    for s, e in zip((-1, 1), ends):
        b, m = round_(np.linspace(.36, .30, g(13)), s * np.linspace(97, 0, g(13))); strap(*evened(b, m), .026, .008, by=(BODY, (0, 1)))
        # trace to the splinter bar
        rope(curve([e + [s * .006, 0, .03], [s * .325, 1.06 * f, -.25], [s * .335, .96, -.75], [s * .3, .83, -1.35], [s * .27, .72, -1.95]], g(22)), .013)
        ball(e + [s * .01, 0, 0], (.012, .026, .026), BRASS, .25, (BODY, (0, 1)))
        b, m = round_(np.linspace(-.5, -.66, g(16)), s * np.linspace(0, 112, g(16))); strap(*evened(b, m), .024, .008, by=(BODY, (0, 1)))
        for a0 in (24,):
            b, m = round_(girth, s * a0); ball(b[0] + m[0] * .03, .019, BRASS, .22, (BODY, (0, 1)))
    b, m = round_(np.linspace(girth, -.93, g(25)), 0.); strap(*evened(b, m, 4), .028, .008, by=(BODY, (0, 1)))
    # ---- head
    side = lambda pts, s, k: on(np.c_[np.full(k, s * 1.), curve(pts, k)], [[-s, 0, 0]])
    ax, u = unit(np.array([0, -.63, .78])), unit(np.array([0, .78, .63]))

    def hoop(at, a, out=.005):
        a = deg(np.asarray(a, float)); d = np.stack([np.sin(a), a * 0, a * 0], 1) + np.cos(a)[:, None] * u; return on(np.array([0, *at]) + d * .6, -d, out)
    B, M = np.array(BIT), g(26)
    q, n = hoop((1.60, 1.235), np.linspace(0, 360, M)[:-1]); strap(*evened(q, n), .026, .008, closed=True)
    q, n = hoop((1.80, 1.045), np.linspace(-95, 95, M)); strap(*evened(q, n), .024, .009)
    for s in (-1, 1):
        q, n = side([(1.925, .985), (1.80, 1.02), (1.66, 1.11), (1.54, 1.2), tuple(B)], s, g(18)); strap(*evened(q, n), .022, .008)
        bit, m = on([[s, *B]], [[-s, 0, 0]]); bit = bit[0] + m[0] * .008; by = tuple(x[0] for x in moves(bit[None])); a = np.linspace(0, 2 * np.pi, g(17)); rope(bit + np.stack([a * 0, np.cos(a) * .036, np.sin(a) * .036], 1), .0055, BRASS, .2, by)
        # blinker beside the eye
        eye, m = on([[s, 1.775, 1.075]], [[-s, 0, 0]]); c = eye[0] + [s * .028, .005, .012]; k = 9; U, W = np.meshgrid(np.linspace(-1, 1, k), np.linspace(-1, 1, k)); r = np.maximum(np.abs(U), np.abs(W)) / (np.hypot(U, W) + 1e-9) ; r = np.where(np.hypot(U, W) < 1e-6, 1, r); a_, b_ = U * (r * .45 + .55 * 1) * .055, W * (r * .45 + .55) * .058
        a_, b_ = U * np.sqrt(1 - W * W * .42) * .056, W * np.sqrt(1 - U * U * .42) * .06; p = c + a_[..., None] * ax + b_[..., None] * u; p[..., 0] += s * (.02 * U + .012 * (1 - U * U)); p = p.reshape(-1, 3); i = (np.arange(k - 1)[:, None] * k + np.arange(k - 1)).ravel(); e = np.concatenate([np.stack([i, i + 1, i + k + 1], 1), np.stack([i, i + k + 1, i + k], 1)]); m = np.cross(p[e[0, 1]] - p[e[0, 0]], p[e[0, 2]] - p[e[0, 0]]); e = e if m[0] * s > 0 else e[:, ::-1]
        nn = np.zeros_like(p); fn = np.cross(p[e[:, 1]] - p[e[:, 0]], p[e[:, 2]] - p[e[:, 0]]); [np.add.at(nn, e[:, c_], fn) for c_ in range(3)]; nn = unit(nn)
        for o_, e_, n_ in ((p + nn * .003, e, nn), (p - nn * .003, e[:, ::-1], -nn)): H.add(o_, n_, e_, OWN, LEATHER, .3, *by)
        if fine: ball(c + [s * .022, 0, 0], (.004, .012, .012), BRASS, .2, by, 8)
        # reins to the ring on the pad
        ring, m2 = round_(girth, s * 24); rein = curve([bit + [s * .004, 0, -.03], [s * .15, 1.55, .85], [s * .16, 1.62, .55], ring[0] + m2[0] * .03], g(24)); near_ = moves(rein); head = smooth(.45, .95, rein[:, 2]); rope(rein, .008, by=(np.full(len(rein), HEAD), np.stack([head * 0, head * by[1][1]], 1)), n=5)
    q, n = on(np.array([[np.sin(a) * .6, 1.80 + np.cos(a) * .6, .955] for a in deg(np.linspace(-104, 104, M))]), [[-np.sin(a), -np.cos(a), 0] for a in deg(np.linspace(-104, 104, M))]); strap(*evened(q, n), .028, .009)
    # throat
    q, n = on(np.array([[np.sin(a) * .8, 1.77 + np.cos(a) * .8, .93 - .05 * np.cos(a)] for a in deg(np.linspace(50, 310, M))]), [[-np.sin(a), -np.cos(a), 0] for a in deg(np.linspace(50, 310, M))]); strap(*evened(q, n, 3), .018, .007)
    for s in (-1, 1): ball([s * EYE[0], EYE[1], EYE[2]], (.024, .027, .027), lin('#1a0f0a'), .04, (HEAD, (0, 1)), 14 if fine else 6)


def bonnet(P, N, F):
    """crocheted cloth over the ears and the brow: the skin there once more, a little further out"""
    ear = (P[:, 1] > 1.9) & (P[:, 2] > .955) & (np.abs(P[:, 0]) > .02) & (P[:, 1] + .9 * (P[:, 2] - 1.0) > 1.93); t = (P[:, 2] - .97) / (.24)
    brow = (P[:, 2] > .97) & (P[:, 1] > 1.70) & (N[:, 1] > .25) & (np.abs(P[:, 0]) < .075 * (1.08 - t)) & (t < 1); w = ear | brow; e = F[w[F].all(1)]; k, i = np.unique(e, return_inverse=True); i = i.reshape(-1, 3); q = P[k] + N[k] * .006; H.add(q, N[k], i, CLOTH, 1, .9, joint[k], weight[k])


HAIR, UP, BACK = .72, .03, -.112
def strands():
    """middle line of every hair of the sculptor and how it lies: root first"""
    out = []
    for name, q, n, _, g in meshes[2:]:
        w = np.unique(np.round(q / 1e-5).astype(np.int64), axis=0, return_inverse=True)[1].ravel(); e = w[g]; l = connected_components(coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 2]])), (w.max() + 1,) * 2), directed=False)[1][e[:, 0]]
        o = np.argsort(l, kind='stable'); cut = np.flatnonzero(np.diff(l[o])) + 1
        for t in np.split(o, cut):
            c = q[np.unique(g[t])]; c = c * HAIR + [0, UP, BACK]; far = c - c.mean(0); a = np.linalg.svd(far, full_matrices=False)[2][0]; s = far @ a; b = np.digitize(s, np.linspace(s.min(), s.max() + 1e-6, 7)); m = np.array([c[b == k].mean(0) for k in range(1, 7) if (b == k).any()])
            if len(m) < 3: continue
            m = stand(m); out.append(m if m[0, 1] > m[-1, 1] else m[::-1])
    return out


def hair(lines, every, wide, steps):
    """ribbons, fewer and broader than those of the sculptor"""
    rnd = np.random.default_rng(3); P_, N_, F_, C_, J_, W_ = [], [], [], [], [], []; n = 0
    for m in lines[::every]:
        root = m[0]; tail = root[2] < -.5 and root[1] > .9; foot = root[1] < .6
        if foot and every > 6 or not foot and not tail and root[1] < 1.62 and root[2] > .6: continue
        q = curve(m, steps + 1); side = np.array([rnd.normal(), 0, rnd.normal()]) if tail else np.array([0, 0, 1.]); t = unit(np.gradient(q, axis=0)); s = unit(np.cross(t, np.cross(side, t))); s = unit(s + rnd.normal(0, .25, 3)); m_ = unit(np.cross(s, t)); out = [np.sign(root[0]) or 1, 0, 0]
        if not tail: m_ = np.where((m_ @ np.array([1., .5, 0]))[:, None] < 0, -m_, m_) if q[:, 0].mean() > 0 else np.where((m_ @ np.array([-1., .5, 0]))[:, None] < 0, -m_, m_)
        w = wide * (.35 if foot else 1) * np.r_[np.linspace(.8, 1, steps // 2 + 1), np.linspace(1, .15, steps - steps // 2 + 1)[1:]] / 2; a, b = q - s * w[:, None], q + s * w[:, None]; k = steps + 1; i = np.arange(steps); f_ = np.concatenate([np.stack([i, i + 1, i + k + 1], 1), np.stack([i, i + k + 1, i + k], 1)])
        tone = rnd.uniform(.75, 1.35) * np.linspace(.75, 1.15, k); P_.append(np.r_[a, b]); N_.append(np.r_[unit(m_ - s * .4), unit(m_ + s * .4)]); F_.append(f_ + n); C_.append(np.tile(tone, 2)); n += 2 * k
        if tail: J_.append(np.full(2 * k, TAIL)); W_.append(np.tile([0, 1.], (2 * k, 1)))
        else: j, w_ = moves(np.r_[q, q]); J_.append(np.full(2 * k, HEAD) if not foot else j); W_.append(np.stack([w_[:, 0] * foot, np.where(j == HEAD, w_[:, 1], 0) if not foot else w_[:, 1]], 1))
    c = np.concatenate(C_); H.add(np.concatenate(P_), np.concatenate(N_), np.concatenate(F_), MANE, np.repeat(np.clip(c[:, None] / 2, 0, 1), 3, 1), .5, np.concatenate(J_), np.concatenate(W_))


BIT = (1.475, 1.205)
EYE = (.078, 1.773, 1.10)


def write(name, parts):
    p, n, t, hue, c, r, j, w = parts; n = unit(n); o = n / np.abs(n).sum(1, keepdims=True); u = o[:, :2].copy(); b = o[:, 2] < 0; u[b] = (1 - np.abs(o[b][:, [1, 0]])) * np.where(o[b, :2] >= 0, 1, -1)
    v = np.zeros(len(p), np.dtype([('p', '<i2', 3), ('h', 'u1'), ('j', 'u1'), ('n', '<i2', 2), ('c', 'u1', 3), ('r', 'u1'), ('w', 'u1', 2), ('x', 'u1', 2)])); q = np.where((np.isin(hue, (COAT, MANE)))[:, None], np.clip(c, 0, 1), np.clip(c, 0, 1) ** (1 / 2.2))
    v['p'], v['h'], v['j'], v['n'], v['c'], v['r'], v['w'] = np.round(p * 1e4), hue, j, np.round(u * 32752), np.round(q * 255), np.round(r * 250), np.round(w * [127.5, 255]); v.tofile(WORK + name + '.v'); t.astype('<u4').tofile(WORK + name + '.f'); print(name, len(p), len(t))


if __name__ == '__main__':
    H.add(P, N, F, COAT, np.stack([np.clip(shade / 2, 0, 1), points, hoof], 1), .56, joint, weight); write('horse-skin', H.all()); H.parts, H.n, body = [], 0, H.parts
    lines = strands(); print(len(lines), 'hairs')
    for k, (every, wide, steps, fine) in enumerate(((4, .015, 5, True), (12, .03, 4, False), (50, .075, 2, None))):
        hair(lines, every, wide, steps)
        if fine is not None: harness(fine)
        bonnet(P, N, F); write(f'horse-{k}', H.all())
        if not k: p, n, t, hue, c, r, j, w = [np.concatenate([a, b]) for a, b in zip(H.all(), [np.concatenate([q[i] for q in body]) for i in range(8)])]; t = np.concatenate([H.all()[2], F + H.n]); np.savez(WORK + 'horse0.npz', p=p, n=n, f=t, hue=hue, c=c, r=r, j=j, w=w)
        H.parts, H.n = [], 0
    json.dump(dict(JOINTS, bit=list(BIT), terret=[float(x) for x in round_(.235, 24)[0][0] + round_(.235, 24)[1][0] * .03]), open(WORK + 'horse.txt', 'w')); print(open(WORK + 'horse.txt').read())
