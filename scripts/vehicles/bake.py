"""Makes the cars of the city out of the vehicles of the CARLA simulator (CC BY 4.0): what one can see of them from outside, without badges, in real size.

  CARLA=<folder with the .uasset files> python scripts/vehicles/bake.py [name ...]     then  node scripts/vehicles/shapes.mjs

Colours, roughness and metal go into the corners, no picture is needed. Scratch: ~/.cache/tw-scratch/vehicles/<name>.npz and .bin
"""
import json, os, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rays
from assets import read, sample

WORK = os.path.expanduser('~/.cache/tw-scratch/vehicles/')
OWN, PAINT, GLASS, COVER, HEAD, TAIL, BLINK, PLATE, TYRE, MIRROR = range(10)
SIGN = 12
#  what turns: nothing, a rear wheel, a front wheel, what only steers, pedals
STILL, ROLLS, STEERS, FORK, CRANK = range(5)
CLEAR = (GLASS, COVER)
rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)]) / 255


class Body:
    """triangles, each with corners p, normals n, places uv and a look: kind, colour c, roughness r, metal m, joint j, tag g"""
    def __init__(s, **k): s.__dict__.update(k)
    KEYS = ('p', 'n', 'uv', 'kind', 'c', 'r', 'm', 'j', 'g')

    @staticmethod
    def of(m, only=None):
        F, k = m['F'], len(m['F'])
        b = Body(p=m['P'][F].astype('f8'), n=m['N'][F].astype('f8'), uv=np.zeros((k, 3, 2)), t=m['UV'][F], kind=np.zeros(k, int), c=np.full((k, 3), .5), r=np.full(k, .5), m=np.zeros(k), j=np.zeros(k, int), g=np.array(m['names'], object)[m['g']])
        b.src = m; b.F = F
        return b if only is None else b.take(np.isin(b.g, only))

    def take(s, w):
        o = Body(**{k: getattr(s, k)[w] for k in Body.KEYS}); 
        if hasattr(s, 'F'): o.src, o.F = s.src, s.F[w]
        return o

    def __add__(s, o): return Body(**{k: np.concatenate([getattr(s, k), getattr(o, k)]) for k in Body.KEYS})
    def __len__(s): return len(s.p)
    def copy(s): return s.take(np.ones(len(s), bool))

    def scale(s, x, y, z):
        k = np.array([x, y, z]); s.p = s.p * k; n = s.n / k; s.n = n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12)
        if x * y * z < 0: s.p, s.n, s.uv = s.p[:, ::-1], s.n[:, ::-1], s.uv[:, ::-1]
        return s

    def move(s, x=0, y=0, z=0): s.p = s.p + np.array([x, y, z]); return s

    def pictures(s, base, orm, where):
        """colour, roughness and metal of these triangles from the pictures that go with the mesh"""
        where = np.broadcast_to(where, len(s)); s.c[where] = sample(base, s.src['UV'], s.F[where]) ** 2.2 if base else s.c[where]
        if orm: o = sample(orm, s.src['UV'], s.F[where]); s.r[where], s.m[where] = o[:, 1], o[:, 2]
        return s

    def look(s, where, kind=OWN, c=None, r=None, m=None, j=None):
        s.kind[where] = kind
        if c is not None: s.c[where] = rgb(c) ** 2.2 if isinstance(c, str) else c
        if r is not None: s.r[where] = r
        if m is not None: s.m[where] = m
        if j is not None: s.j[where] = j

    @property
    def mid(s): return s.p.mean(1)

    def pieces(s, by=None):
        """number of the connected piece of each triangle, and low and high corner of every piece"""
        q = np.round(s.p.reshape(-1, 3) / 4e-4).astype(np.int64); _, w = np.unique(q, axis=0, return_inverse=True); f = w.reshape(-1, 3); n = f.max() + 1
        _, l = connected_components(coo_matrix((np.ones(2 * len(f)), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (n, n)), directed=False)
        k = np.unique(l[f[:, 0]], return_inverse=True)[1]; lo = np.full((k.max() + 1, 3), 1e9); hi = -lo
        np.minimum.at(lo, k, s.p.min(1)); np.maximum.at(hi, k, s.p.max(1)); return k, lo, hi

    def without(s, boxes):
        """leaves out the pieces that lie wholly in one of the boxes: middle and half size"""
        k, lo, hi = s.pieces(); gone = np.zeros(len(lo), bool)
        for x, y, z, a, b, c in boxes: at, h = np.array([x, y, z]), np.array([a, b, c]); gone |= ((lo >= at - h) & (hi <= at + h)).all(1)
        print('  badges:', gone.sum(), 'pieces', gone[k].sum(), 'triangles'); return s.take(~gone[k])

    def wheels(s, front, rear, R, half):
        """finds what turns about the axles (z) and what holds it"""
        k, lo, hi = s.pieces(); mid = (lo + hi) / 2
        for z, joint in ((front, STEERS), (rear, ROLLS)):
            ax = np.array([R, z]); far = np.maximum(np.abs(lo[:, 1:] - ax), np.abs(hi[:, 1:] - ax)).max(1)
            on = (far < R * 1.04) & (np.abs(mid[:, 0]) > half * .55); off = np.hypot(*(mid[:, 1:] - ax).T)
            # a caliper sits on one side of the axle and a ring of nuts comes in many pieces, all of them small
            size = (hi - lo)[:, 1:].max(1); held = on & (off > R * .2) & (size > R * .3) & (size < R)
            s.j[on[k]] = joint; s.j[held[k]] = FORK if joint == STEERS else STILL
            print('  wheel', z, on.sum(), 'pieces', on[k].sum(), 'held', held.sum(), held[k].sum())
        # what is dark and dull on a wheel is rubber
        turns = (s.j == ROLLS) | (s.j == STEERS); s.kind[turns & (s.c.max(1) < .06) & (s.m < .5) & (s.kind == OWN)] = TYRE; return s

    def round_wheels(s, front, rear, R):
        """makes them round again and lets them stand on the road, after the body was stretched"""
        for z in (front, rear):
            w = (s.j > 0) & (np.abs(s.mid[:, 2] - z) < 1); q = s.p[w]; lo, hi = q.reshape(-1, 3).min(0), q.reshape(-1, 3).max(0)
            q[..., 1] = (q[..., 1] - (lo[1] + hi[1]) / 2) * 2 * R / (hi[1] - lo[1]) + R; q[..., 2] = (q[..., 2] - (lo[2] + hi[2]) / 2) * 2 * R / (hi[2] - lo[2]) + z; s.p[w] = q
        return s


def plate(b, front, y, tilt, w=.52, h=.112, lines=False):
    """a number plate with its holder, set on the outermost of what lies behind it; lines: in two, as on motorcycles; y: where the line through it meets the middle of the vehicle"""
    s = 1 if front else -1; X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, 9), np.linspace(-h / 2, h / 2, 5)); up = np.array([0, np.cos(tilt), -s * np.sin(tilt)]); out = np.array([0, np.sin(tilt), s * np.cos(tilt)])
    o = np.array([0, y, 0]) + X.reshape(-1, 1) * [1, 0, 0] + Y.reshape(-1, 1) * up; q = b.take(~np.isin(b.kind, [])); rays.build(q.p.reshape(-1, 3), np.arange(len(q) * 3).reshape(-1, 3))
    t, i = rays.closest(o + out * 4, np.broadcast_to(-out, o.shape)); at = (4 - t[i >= 0]).max() + .004; parts = []
    for (a, c, d, k, col) in ((w + .02, h + .02, 0, OWN, .012), (w, h, .006, PLATE, .8)):
        # front face and the four sides
        c0 = np.array([0, y, 0]) + out * (at + d); e = np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]]) * [a / 2, c / 2]; q = c0 + e[:, :1] * [s, 0, 0] + e[:, 1:] * up
        uv = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float); back = q - out * (.03 if not d else .005)
        def quad(v, n, t): parts.append(Body(p=v[[[0, 1, 2], [0, 2, 3]]], n=np.broadcast_to(n, (2, 3, 3)).copy(), uv=t[[[0, 1, 2], [0, 2, 3]]], kind=np.full(2, k), c=np.full((2, 3), col), r=np.full(2, .35), m=np.zeros(2), j=np.zeros(2, int), g=np.array(['plate'] * 2, object)))
        quad(q, out, uv)
        for i0 in range(4): i1 = (i0 + 1) % 4; v = np.array([q[i1], q[i0], back[i0], back[i1]]); n = np.cross(v[1] - v[0], v[2] - v[0]); quad(v, n / np.linalg.norm(n), uv * 0 + .5)
    if lines:
        # letters of the town above, the number below; the white under them stays blank
        for x in parts[5:]: x.look(np.ones(2, bool), OWN, '#e4e6e4', .35, 0)
        for y0, hh, u0, u1 in ((.225, .4 * h, 0, .285), (-.225, .37 * h, .285, 1)):
            ww = min(hh * (u1 - u0) * .52 / .112, w * .94); k, col = PLATE, .8
            quad(np.array([0, y, 0]) + out * (at + .0085) + up * y0 * h + np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]])[:, :1] * [s * ww / 2, 0, 0] + np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]])[:, 1:] * hh / 2 * up, out, np.array([[u0, 0], [u1, 0], [u1, 1], [u0, 1]], float))
    for x in parts: b = b + x
    return b


def finer(b, longest=.14):
    """cuts up large pieces of skin, so that light and shade on them have corners to lie on"""
    for _ in range(6):
        e = np.linalg.norm(b.p - np.roll(b.p, -1, 1), axis=2); k = e.argmax(1); cut = (e.max(1) > longest) & (b.kind == PAINT)
        if not cut.any(): break
        # the longest edge is halved; its neighbour does the same, as it is as long there
        w = b.take(cut); i = np.arange(len(w)); k = k[cut]; a, c, o = k, (k + 1) % 3, (k + 2) % 3; parts = []
        half = lambda x: (x[i, a] + x[i, c]) / 2
        for first in (True, False):
            t = w.copy()
            for q in ('p', 'n', 'uv'): x = getattr(w, q); h = half(x); setattr(t, q, np.stack([x[i, a], h, x[i, o]] if first else [h, x[i, c], x[i, o]], 1))
            t.n = t.n / (np.linalg.norm(t.n, axis=-1, keepdims=True) + 1e-12); parts.append(t)
        b = b.take(~cut) + parts[0] + parts[1]
    return b


def seen(b):
    """drops what nobody outside can see, through the panes included"""
    p, n = b.p, b.n; clear = np.isin(b.kind, CLEAR); G = np.array([[[-30, 0, -30], [-30, 0, 30], [30, 0, 30]], [[-30, 0, -30], [30, 0, 30], [30, 0, -30]]], float)
    A = np.concatenate([p, G]); rays.build(A.reshape(-1, 3), np.arange(len(A) * 3).reshape(-1, 3), np.r_[np.where(clear, 2, 1), 1, 1])
    f = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); f /= np.linalg.norm(f, axis=1, keepdims=True) + 1e-12; open_ = np.zeros(len(b))
    for w in ((1 / 3, 1 / 3, 1 / 3), (.7, .15, .15), (.15, .7, .15), (.15, .15, .7)): open_ = np.maximum(open_, rays.openness(np.einsum('k,fkc->fc', w, p) + f * 1e-3, f, rays=160, far=20.))
    return b.take((open_ > 0) | clear | (hasattr(b, 'rounds') & (b.j > 0)))


def shade(b):
    """light that reaches every corner from the sky and the road, of which the car itself hides a part"""
    lo, hi = b.p.reshape(-1, 3).min(0), b.p.reshape(-1, 3).max(0); clear = np.isin(b.kind, CLEAR)
    G = np.array([[[lo[0], 0, lo[2]], [lo[0], 0, hi[2]], [hi[0], 0, hi[2]]], [[lo[0], 0, lo[2]], [hi[0], 0, hi[2]], [hi[0], 0, lo[2]]]])
    A = np.concatenate([b.p, G]); rays.build(A.reshape(-1, 3), np.arange(len(A) * 3).reshape(-1, 3), np.r_[np.where(clear, 2, 1), 1, 1])
    # a little inside the triangle, so that a seam does not hide the corner
    q = b.p * .94 + b.p.mean(1, keepdims=True) * .06
    light = rays.openness(q.reshape(-1, 3), b.n.reshape(-1, 3), rays=192, far=2.5).reshape(-1, 3); turns = np.isin(b.j, (ROLLS, STEERS, CRANK))
    # what turns has no lower side for long
    if turns.any(): light[turns] = light[turns] * .4 + light[turns].mean() * .6
    return light


def footprint(b, nx=14, nz=28, edge=.45):
    """how dark the road is under the car: a grid of openness"""
    lo, hi = b.p.reshape(-1, 3).min(0), b.p.reshape(-1, 3).max(0); x, z = np.linspace(lo[0] - edge, hi[0] + edge, nx), np.linspace(lo[2] - edge, hi[2] + edge, nz); X, Z = np.meshgrid(x, z)
    rays.build(b.p.reshape(-1, 3), np.arange(len(b) * 3).reshape(-1, 3), np.isin(b.kind, CLEAR) + 1); o = np.stack([X, X * 0 + .004, Z], -1).reshape(-1, 3)
    return dict(x=[float(x[0]), float(x[-1])], z=[float(z[0]), float(z[-1])], nx=nx, nz=nz, open=[round(float(v), 3) for v in rays.openness(o, np.broadcast_to([0, 1., 0], o.shape), mask=3, rays=600, far=6.)])


def oct16(n):
    n = n / (np.abs(n).sum(-1, keepdims=True) + 1e-12); u = n[..., :2].copy(); w = n[..., 2] < 0
    u[w] = (1 - np.abs(n[..., [1, 0]][w])) * np.where(n[..., :2][w] >= 0, 1, -1); return np.round(u * 2047) * 16


def pack(b, light):
    """20 bytes per corner: place in tenths of a millimetre, joint, kind; normal; colour, light; roughness, metal, place on the plate"""
    k = len(b) * 3; e = lambda a: np.repeat(a, 3, 0); v = np.zeros(k, np.dtype([('p', '<i2', 3), ('j', 'u1'), ('k', 'u1'), ('n', '<i2', 2), ('c', 'u1', 3), ('o', 'u1'), ('r', 'u1'), ('m', 'u1'), ('uv', 'u1', 2)]))
    v['p'] = np.round(b.p.reshape(-1, 3) * 1e4); v['j'] = e(b.j); v['k'] = e(b.kind); v['n'] = oct16(b.n.reshape(-1, 3))
    # colours that nearly agree are made one, so that corners can be shared
    c = np.clip(b.c, 0, 1) ** (1 / 2.2); v['c'] = e(np.round(np.round(c * 42) / 42 * 255)); v['r'] = e(np.round(np.clip(b.r, 0, 1) * 16) * 15); v['m'] = e((b.m > .5) * 255); v['uv'] = np.round(b.uv.reshape(-1, 2) * 255)
    # the light is no part of what a corner is: those that share all else get the mean
    v['o'] = 0; u, i = np.unique(v, return_inverse=True); i = i.ravel(); s = np.bincount(i, light.ravel()) / np.bincount(i); u['o'] = np.round(s * 255); return u, i.reshape(-1, 3).astype('<u4')


def fewer_looks(b, near=.05):
    """grain of the pictures is no use on corners: colours and finish that nearly agree become one"""
    q = np.concatenate([np.clip(b.c, 0, 1) ** (1 / 2.2), b.r[:, None] * .4, (b.m[:, None] > .5) * 1.], 1); q8 = np.round(q * 32) / 32; u, i, n = np.unique(np.c_[q8, b.kind], axis=0, return_inverse=True, return_counts=True); i = i.ravel(); to = np.full(len(u), -1); heads = []
    for a in np.argsort(-n):
        for h in heads:
            if u[h, 5] == u[a, 5] and np.abs(u[h, :5] - u[a, :5]).max() < near + .02: to[a] = h; break
        else: heads.append(a); to[a] = a
    k = to[i]; s = np.bincount(k, minlength=len(u)) + 1e-9; m = np.stack([np.bincount(k, q[:, j], len(u)) / s for j in range(4)], 1)
    b.c, b.r = m[k][:, :3] ** 2.2, m[k][:, 3] / .4; print('  looks', len(heads)); return b


def smooth(b, angle=24):
    """corners at one place whose normals nearly agree share one"""
    q = np.round(b.p.reshape(-1, 3) / 3e-4).astype(np.int64); _, w = np.unique(q, axis=0, return_inverse=True); w = w.ravel(); n = np.nan_to_num(b.n.reshape(-1, 3)); out = n.copy(); o = np.argsort(w, kind='stable'); at = np.flatnonzero(np.r_[True, np.diff(w[o]) > 0, True]); c = np.cos(np.radians(angle))
    for a, z in zip(at[:-1], at[1:]):
        if z - a < 2: continue
        k = o[a:z]; m = n[k]; left = np.ones(len(k), bool)
        while left.any():
            f = np.flatnonzero(left)[0]; s = left & (m @ m[f] > c); s[f] = True; v = m[s].sum(0); out[k[s]] = v / (np.linalg.norm(v) + 1e-9); left &= ~s
    b.n = out.reshape(-1, 3, 3); return b


def behind_glass(b):
    """what is only seen through the panes"""
    f = np.cross(b.p[:, 1] - b.p[:, 0], b.p[:, 2] - b.p[:, 0]); f /= np.linalg.norm(f, axis=1, keepdims=True) + 1e-12; rays.build(b.p.reshape(-1, 3), np.arange(len(b) * 3).reshape(-1, 3))
    return rays.openness(b.mid + f * 1e-3, f, rays=200, far=20.) <= .004


def lamps_by_colour(b, where):
    """red glows with the brakes, amber blinks"""
    c = b.c; red = where & (c[:, 0] > .08) & (c[:, 1] < c[:, 0] * .35) & (c[:, 2] < c[:, 0] * .35); amber = where & (c[:, 0] > .3) & (c[:, 2] < c[:, 0] * .3) & ~red
    b.kind[red & (b.mid[:, 2] < 0)] = TAIL; b.kind[amber] = BLINK


def finish(name, b, front, rear, plates):
    """`plates`: height and lean of the front and the rear one"""
    print(name, len(b), 'triangles'); w = b.p[b.kind == TYRE] if not hasattr(b, 'rounds') else None; R, track = b.rounds if w is None else (float(w[..., 1].max() / 2), float((np.abs(w[..., 0]).max() + np.abs(w[..., 0]).min()) / 2))
    if plates: b = plate(plate(b, True, *plates[0]), False, *plates[1])
    b = finer(smooth(fewer_looks(seen(b)))); print('  seen', len(b)); inside = behind_glass(b); b.r[inside & (b.kind == OWN)] = np.maximum(b.r[inside & (b.kind == OWN)], .55); V, F = pack(b, shade(b)); lo, hi = b.p.reshape(-1, 3).min(0), b.p.reshape(-1, 3).max(0)
    V.tofile(WORK + name + '.v'); F.tofile(WORK + name + '.f'); inside.astype('u1').tofile(WORK + name + '.i'); low = b.p[(b.p[..., 1].max(1) < .82) & (b.kind != SIGN)]; out = dict(name=name, half=float(np.abs(low[..., 0]).max()), corners=len(V), triangles=len(F), front=front, rear=rear, R=R, track=track, lo=lo.tolist(), hi=hi.tolist(), shade=footprint(b))
    json.dump(out, open(WORK + name + '.json', 'w')); print('  ', inside.sum(), 'behind glass;', len(V), 'corners', len(F), 'triangles', lo.round(3), hi.round(3), 'R', round(R, 3))


# ---------------------------------------------------------------------------------------------------------------------------------------------
def mini():
    b = Body.of(read('SM_Mini2021Parked')); b = b.take(~np.isin(b.g, ['M_License1', 'M_GlassInt_Mini2021'])); g = b.g; lamp = g == 'M_Lights_Mini2021'; inner = g == 'M_Interior_Mini2021'
    b.pictures('M_Interior_Mini2021_d', 'M_Interior_Mini2021_ormh', inner | lamp); b.pictures('M_WheelsFixed_d', 'M_WheelsFixed_ormh', g == 'M_wheels_fixed')
    b.scale(.838, .795, .845); m = b.mid
    b.look(g == 'M_Bodywork_Mini2021', PAINT); b.look(inner & (m[:, 1] > 1.29) & (b.n.mean(1)[:, 1] > -.2), OWN, '#0d0e10', .1, 0)  # the whole roof with its rim: black, as many of them have it
    pane = g == 'M_GlassExt_Mini2021'; b.look(pane, GLASS, np.full(3, .68), .02, 0); b.look(pane & (m[:, 1] < .9), COVER, '#ffffff', .02, 0)
    b.look(lamp & (m[:, 2] > 1), OWN, None, .08, 1); k, lo, hi = b.pieces(); small = ((hi - lo).max(1) < .12)[k]; b.look(lamp & (m[:, 2] > 1) & small, HEAD, '#c9ced2', .05, 1); b.look(lamp & (m[:, 2] > 1) & ~small & (b.c.max(1) > .35), HEAD, '#9aa0a5', .15, 1); b.look(lamp & (m[:, 2] < -1), TAIL, '#c01018', .15, 0)
    b = b.without([(0, .74, 1.7, .13, .06, .12), (0, .97, -1.68, .15, .06, .1), (.25, .62, 1.8, .12, .12, .2)])
    F, R = 1.16, -1.384; b.wheels(F, R, .31, .86).round_wheels(F, R, .305); return b, F, R, ((.27, 0), (.6, .1))


def panes(b, where, lamps, clear=.68, roof=.1):
    """windows, and the covers of the lamps among them; `clear`: light that goes through"""
    m, n = b.mid, b.n.mean(1); b.look(where, GLASS, np.full(3, clear), .02, 0); b.look(where & lamps, COVER, np.ones(3), .02, 0)
    b.look(where & ~lamps & (n[:, 1] > .93), GLASS, np.full(3, roof), .02, 0)


def lights(b, front, rear):
    """what lies behind the covers: bowls as they are, small pieces in front shine"""
    k, lo, hi = b.pieces(); size = (hi - lo).max(1)[k]; pale = b.c.max(1) > .3
    b.look(front, OWN, None, .1, 1); b.look(front & (pale | (size < .13)), HEAD, '#b9bfc4', .08, 1); lamps_by_colour(b, rear | front)


def mkz():
    b = Body.of(read('SM_Lincoln2020Parked')); b = b.take(b.g != 'M_Lincoln_License'); g = b.g; inner = g == 'M_Interior_Lincoln'
    b.pictures('M_Interior_Lincoln_d', 'M_Interior_Lincoln_ormh', inner); m = b.mid; b.look(g == 'M_BodyWork_Lincoln', PAINT)
    panes(b, g == 'M_reflective', (m[:, 1] < 1.0) & (np.abs(m[:, 2]) > 1.7)); bulb = g == 'M_Emissive_Lincoln'; b.look(bulb & (m[:, 2] > 0), HEAD, '#d5d9dc', .1, 1); b.look(bulb & (m[:, 2] < 0), TAIL, '#b01018', .15, 0)
    lamps_by_colour(b, inner & (np.abs(m[:, 2]) > 1.75) & (m[:, 1] > .3))
    b.look(inner & (m[:, 2] > 2.1) & (np.abs(m[:, 0]) < .47) & (m[:, 1] > .48) & (b.m < .5), OWN, '#0b0c0d', .3, 0); b.look(inner & (np.abs(m[:, 0]) > .8) & (m[:, 1] > .7) & (np.abs(m[:, 2] + 1.6) < .5) & (np.abs(b.n.mean(1)[:, 0]) > .7), PAINT)
    corner = inner & (np.abs(m[:, 0]) > .76) & (np.abs(b.n.mean(1)[:, 0]) > .3) & (m[:, 1] > .3) & (m[:, 1] < .62) & (np.abs(m[:, 2]) > 1.88); back = corner & (m[:, 2] < 0); lens = back & (b.c[:, 0] > 1.5 * b.c[:, 1]) & (b.c[:, 0] > .03) & (b.p[..., 1].min(1) > .42); b.look(back & (m[:, 1] < .46), OWN, '#0f1011', .5, 0); b.look(back & (m[:, 1] >= .46), PAINT); b.look(lens, OWN, '#7a0c10', .15, 0); b.look(corner & (m[:, 2] > 0) & (np.abs(b.n.mean(1)[:, 0]) > .7), PAINT)
    b = b.without([(0, .67, 2.38, .06, .12, .08), (0, .97, -2.3, .3, .1, .3)]); F, R = 1.472, -1.388
    b.scale(1, 1.47 / 1.525, 1); b.wheels(F, R, .36, .92).round_wheels(F, R, .345); return b, F, R, ((.44, 0), (.5, .1))


def taxi():
    b, F, R, p = mkz(); top = b.p.reshape(-1, 3); top = top[(np.abs(top[:, 2] + .1) < .12) & (np.abs(top[:, 0]) < .1), 1].max()
    # the sign on its foot, lit from within
    for w, h, d, y, kind, c in ((.62, .13, .15, top + .035, SIGN, '#f2ead0'), (.5, .05, .1, top - .008, OWN, '#141414')):
        x = np.array([[-w, -w, w, w], [-w * .97, -w * .97, w * .97, w * .97]]) / 2; z = np.array([[-d, d, d, -d], [-d * .55, d * .55, d * .55, -d * .55]]) / 2; q = np.stack([x, np.array([[y] * 4, [y + h] * 4]), z - .1], -1)
        for v, uv in [(q[[0, 0, 1, 1], [1, 2, 2, 1]], 1), (q[[0, 0, 1, 1], [3, 0, 0, 3]], 1), (q[[0, 0, 1, 1], [0, 1, 1, 0]], 0), (q[[0, 0, 1, 1], [2, 3, 3, 2]], 0), (q[[1, 1, 1, 1], [1, 2, 3, 0]], 0)]:
            n = np.cross(v[1] - v[0], v[2] - v[0]); n /= np.linalg.norm(n); t = np.array([[0, 0], [1, 0], [1, 1], [0, 1.]]) if uv else np.full((4, 2), 0.); i = [[0, 1, 2], [0, 2, 3]]
            b = b + Body(p=v[i], n=np.broadcast_to(n, (2, 3, 3)).copy(), uv=t[i], kind=np.full(2, kind), c=np.tile(rgb(c) ** 2.2, (2, 1)), r=np.full(2, .35), m=np.zeros(2), j=np.zeros(2, int), g=np.array(['sign'] * 2, object))
    return b, F, R, p


def coupe():
    b = Body.of(read('SM_mercedescccParked')); b = b.take(~np.isin(b.g, ['SM_License', 'M_Window_Int'])); g = b.g; inner = g == 'M_Interior'; m = b.mid
    b.pictures('T_MercedesCCC_parked_interior_d', 'T_MercedesCCC_parked_interior_orm', inner); b.look(g == 'M_Bodywork', PAINT)
    panes(b, g == 'M_Window_Ext', (m[:, 1] < .95) & (np.abs(m[:, 2]) > 1.55)); bulb = g == 'M_Light'; b.look(bulb & (m[:, 2] > 0), HEAD, '#d5d9dc', .1, 1); b.look(bulb & (m[:, 2] < 0), TAIL, '#b01018', .15, 0)
    lamps_by_colour(b, inner & (np.abs(m[:, 2]) > 1.6) & (m[:, 1] > .3))
    b = b.without([(0, .66, 2.3, .2, .2, .16), (0, .85, -2.26, .08, .08, .1)]); F, R = 1.546, -1.287
    # a plain lid, as over a radar, where a star is part of the grille
    b = b.take(~((np.hypot(b.p[..., 0], b.p[..., 1] - .655).max(1) < .122) & (b.p[..., 2].min(1) > 2.2))); lid = bulb_at(np.array([.001, .655, 2.284]), np.array([0, .1, .995]), .125, HEAD); lens = lid.kind == HEAD; lid.look(lens, OWN, '#101113', .3, 0); b = b + lid
    b.wheels(F, R, .345, .9).round_wheels(F, R, .34); return b, F, R, ((.4, 0), (.56, .1))


def crossover(size, R, clad=True, shoes=None, plates=((.54, 0), (.64, .05))):
    """one shape for three bodies: as it is, lower as an estate, shorter as a hatchback; `size`: how each way is scaled"""
    b = Body.of(read('SM_EtronParked')); b = b.take(b.g != 'M_LicensePlate'); g = b.g; inner = g == 'MI_Interior_Etron'; skin = g == 'MI_CarExterior_Etron'; m = b.mid
    b.pictures('T_AudiETron_Details_D', 'T_AudiETron_Details_ORM', inner); b.pictures('T_AudiETron_Wheels_D', 'T_AudiETron_Wheels_ORM', g == 'MI_Wheels_Etron'); b.pictures('T_AudiETron_Bodywork_D', None, skin)
    paint = skin & ((b.c.max(1) > .3) | (not clad)); b.look(skin & ~paint, OWN, '#1b1c1e', .35, 0); b.look(paint, PAINT)
    b.look(g == 'MI_CarGlass_Etron', GLASS, np.full(3, .62), .02, 0); b.look(g == 'MI_CarLightGlass_Etron', COVER, np.ones(3), .02, 0)
    ends = inner & (np.abs(m[:, 2]) > 1.7) & (m[:, 1] > .3); lamps_by_colour(b, ends); b.look(ends & (m[:, 2] > 1.7) & (np.abs(m[:, 0]) > .5) & (m[:, 1] > .72) & (b.c.min(1) > .45), HEAD, '#d5d9dc', .1, 1)
    b.look(inner & (m[:, 2] > 2.) & (np.abs(m[:, 0]) < .55) & (b.m > .3), OWN, '#17181a' if shoes else '#3a3c3f', .28, .5)
    b = b.without([(0, .74, 2.39, .2, .07, .08), (0, .98, -2.3, .2, .08, .2)]); F, R0 = 1.515, -1.386; b.move(x=.02)
    b.scale(*size); F, Q = F * size[2], R0 * size[2]; b.wheels(F, Q, .38, .92).round_wheels(F, Q, R); return (shod(b, shoes, F, Q, R, .915 * size[0]) if shoes else b), F, Q, plates


def etron(): return crossover((.95, .955, .925), .355)
def estate(): return crossover((.945, .885, .965), .33, False, mkz, ((.5, 0), (.6, .05)))
def hatch(): return crossover((.925, .885, .872), .315, False, coupe, ((.5, 0), (.6, .05)))


def tesla():
    b = Body.of(read('SM_TeslaM3_parked')); g = b.g; inner = g == 'MI_Interior_TeslaM3'; m = b.mid
    b.pictures('T_TeslaM3_Interior_d', 'T_TeslaM3_Interior_orm', inner); b.look(g == 'M_Bodywork', PAINT); panes(b, g == 'MI_glass_tesla', (m[:, 1] < .98) & (np.abs(m[:, 2]) > 1.6), .4)
    ends = inner & (np.abs(m[:, 2]) > 1.6) & (m[:, 1] > .3); lamps_by_colour(b, ends); b.look(ends & (m[:, 2] > 1.7) & (m[:, 1] > .5) & ((b.c.min(1) > .3) | (b.kind == TAIL)), HEAD, '#d5d9dc', .1, 1)
    b = b.without([(0, .4, 2.3, .2, .16, .25)]); F, R = 1.618, -1.386; b.scale(.955, .965, .98); F, R = F * .98, R * .98; b.wheels(F, R, .37, .9).round_wheels(F, R, .34)
    # a black holder over the recess of the original, whose blank plate has another shape than ours
    b = plate(b, False, .52, .1, .43, .175); b.look(b.g == 'plate', OWN, '#101113', .5, 0); return b, F, R, ((.42, 0), (.515, .1))


def wheel_of(b, front):
    """the left front wheel of a finished car, its axle in the middle of the world and its radius 1"""
    w = b.take((b.j == STEERS) & (b.mid[:, 0] > 0)); q = w.p.reshape(-1, 3); R = (q[:, 1].max() - q[:, 1].min()) / 2; w.p = (w.p - [q[:, 0].max(), R, front]) / [1, R, R]; n = w.n / [1, 1 / R, 1 / R]; w.n = n / np.linalg.norm(n, axis=-1, keepdims=True); return w


def shod(b, donor, front, rear, R, half, width=1.):
    """new wheels, whose outer face stands `half` from the middle"""
    d, z, *_ = donor(); w = wheel_of(d, z); b = b.take(b.j == STILL)
    for z, j in ((front, STEERS), (rear, ROLLS)):
        for side in (1, -1): x = w.copy(); x.scale(width, R, R); x.move(half, R, z); x.scale(side, 1, 1); x.j[:] = j; b = b + x
        # a disc and a caliper behind the spokes
    return b


def deep(b, where, lamps, ahead):
    """gives a lamp that was only a picture some depth: a clear cover, a dark bowl behind it, `lamps` bulbs from the inner to the outer end"""
    s = 1 if ahead else -1
    for side in (1, -1):
        w = where & (b.mid[:, 0] * side > 0)
        if not w.any(): continue
        c = b.take(w); q = c.p.reshape(-1, 3); lo, hi = q.min(0), q.max(0); mid = (lo + hi) / 2; bowl = c.copy(); n = c.n.mean((0, 1)); n /= np.linalg.norm(n)
        bowl.p = mid + (bowl.p - mid) * .97 - n * np.array([.35, .35, 1]) * .055; bowl.look(np.ones(len(bowl), bool), OWN if ahead else TAIL, '#33373b' if ahead else '#c4101a', .22, 1 if ahead else 0); extra = [bowl]
        for k in range(lamps):
            t = (k + .5) / lamps; r = min(hi[1] - lo[1], (hi[0] - lo[0]) / lamps) * (.36 if ahead else .3); x = lo[0] + (hi[0] - lo[0]) * t; near = q[np.argsort(np.abs(q[:, 0] - x))[:6]]; at = np.array([x, near[:, 1].mean(), near[:, 2].mean()]) - n * .035; extra.append(bulb_at(at, n, r, HEAD if ahead else (TAIL if k else BLINK)))
        b.look(w, COVER, np.ones(3), .02, 0)
        for e in extra: b = b + e; where = np.r_[where, np.zeros(len(e), bool)]
    return b


def bulb_at(at, n, r, kind):
    """a lens in a bright ring"""
    u = np.cross([0, 1, 0], n); u /= np.linalg.norm(u); v = np.cross(n, u); a = np.linspace(0, 2 * np.pi, 21)[:-1]; ring = lambda rr, d: at + (np.cos(a)[:, None] * u + np.sin(a)[:, None] * v) * rr + n * d; rows = [ring(r, .004), ring(r * .9, .012), ring(r * .8, -.012), ring(r * .72, -.004), ring(r * .4, .012), ring(r * .02, .017)]; P, K = [], []
    for i in range(5):
        for k in range(20): e = (k + 1) % 20; P += [[rows[i][k], rows[i][e], rows[i + 1][e]], [rows[i][k], rows[i + 1][e], rows[i + 1][k]]]; K += [i, i]
    P, K = np.array(P), np.array(K); N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12; f = len(P); lens = K >= 3
    return smooth(Body(p=P, n=np.repeat(N[:, None], 3, 1), uv=np.zeros((f, 3, 2)), kind=np.where(lens, kind, OWN), c=np.where(lens[:, None], rgb({HEAD: '#c3c9cf', TAIL: '#c00c14', BLINK: '#d86a10'}[kind]) ** 2.2, .5), r=np.full(f, .08), m=np.where(lens & (kind != HEAD), 0., 1.), j=np.zeros(f, int), g=np.array(['bulb'] * f, object)), 50)


def older(name, slots, scale, F, R, half, wheels, plates, badges, lamps=(2, 3), radius=.31, whole=0):
    """a car of the first series: `slots` says what each material is; wheels and lamps are made anew. `whole`: the side that is sound and is mirrored"""
    m = read(name); m['names'] = [f'{i}' for i in range(len(m['names']))]; b = Body.of(m); g = b.g.astype(int); b.look(np.ones(len(b), bool), OWN, '#17181a', .5, 0); lit = {}
    for what, which in slots.items():
        w = np.isin(g, which)
        if what == 'paint': b.look(w, PAINT)
        elif what == 'glass': b.look(w, GLASS, np.full(3, .62), .02, 0)
        elif what == 'chrome': b.look(w, OWN, '#c9cdd0', .12, 1)
        elif what == 'dark': b.look(w, OWN, '#101113', .35, 0)
        elif what in ('front', 'rear', 'gone'): lit[what] = w & (b.mid[:, 2] * dict(front=1, rear=-1, gone=0)[what] >= 0)
    b.scale(*scale); mid = b.mid
    turns = np.zeros(len(b), bool)
    for z in (F, R): turns |= (np.hypot(b.p[..., 1] - radius, b.p[..., 2] - z).max(1) < radius * 1.16) & (np.abs(mid[:, 0]) > half * .6) & (b.kind != PAINT)
    lit['gone'] = lit.get('gone', turns & False) | turns; keep = ~lit['gone']; front, rear = lit['front'][keep], lit['rear'][keep]; b = b.take(keep)
    if whole: w = b.mid[:, 0] * whole > -.003; b, front, rear = b.take(w), front[w], rear[w]; o = b.copy().scale(-1, 1, 1); b = b + o; front, rear = np.r_[front, front], np.r_[rear, rear]
    k = len(b); b = deep(b, front, lamps[0], True); rear = np.r_[rear, np.zeros(len(b) - k, bool)]
    if lamps[1]: b = deep(b, rear, lamps[1], False)
    # the skin runs on over the lamps: they are set upon it
    else: b.p[rear] += np.array([0, .1, -1]) * .012; b.p[rear, :, 0] *= 1.012; b.look(rear, TAIL, '#a50d16', .08, 0)
    b = b.without(badges); return shod(b, wheels, F, R, radius, half), F, R, plates


def leon(): return older('SK_Seat_Leon', dict(paint=[0], glass=[2], chrome=[1], dark=[3, 6, 7, 11], front=[5], rear=[5, 10], gone=[9, 12, 13]), (.985, .985, 1.015), 1.336, -1.441, .885, coupe, ((.42, 0), (.55, .1)), [(0, .65, 2.05, .06, .06, .1), (0, .94, -2.05, .06, .06, .1)], (2, 0))
def c3(): return older('SK_Citroen_C3', dict(paint=[4], glass=[2], chrome=[6, 12], dark=[3, 5, 7, 10, 11], front=[9], rear=[8], gone=[0, 1, 14]), (.95, .95, .99), 1.261, -1.396, .84, mkz, ((.42, 0), (.72, .1)), [(0, .775, 1.78, .115, .07, .09), (0, .92, -1.83, .08, .06, .06)], (2, 2), .3)


def sprinter():
    b = Body.of(read('SK_Sprinter')); d2 = lambda x: (x.pictures('T_Details2_Sprinter_d', 'T_Details2_Sprinter_orm', np.char.startswith(x.g.astype(str), 'MI_Details2')), x.pictures('T_Details_Sprinter_d', 'T_Details_Sprinter_orm', np.char.startswith(x.g.astype(str), 'MI_Details1')), x.look(np.char.startswith(x.g.astype(str), 'MI_BodyWork'), PAINT))
    d2(b); b = b.take(b.g != 'MI_LicensePlate_Sprinter')
    for n, x in (('SM_Sprinter_DoorL', .956), ('SM_Sprinter_DoorR', -.956)): e = Body.of(read(n)); d2(e); b = b + e.take(np.ones(len(e), bool)).move(x, 1.077, 1.683)
    m = b.mid; lamps_by_colour(b, (b.g != 'MI_BodyWork_Sprinter') & (np.abs(m[:, 2]) > 2.3) & (np.abs(m[:, 0]) > .85))  # and not the cardboard in the hold
    p = Body.of(read('SM_Glass_Sprinter_Ext1')); q = p.mid; p.look(np.ones(len(p), bool), GLASS, np.full(3, .62), .02, 0); p.look(q[:, 2] < 1., GLASS, np.full(3, .16), .02, 0); p.look((q[:, 1] < 1.35) & (np.abs(q[:, 2]) > 2.1), COVER, np.ones(3), .02, 0); b = b + p.take(np.ones(len(p), bool))
    l = Body.of(read('SM_Sprinter_Lights')); q = l.mid; l.look(q[:, 2] > 0, HEAD, '#c3c9cf', .1, 1); l.look(q[:, 2] <= 0, TAIL, '#c00c14', .15, 0); l.look((q[:, 2] > 0) & (q[:, 2] < 2.1), BLINK, '#d86a10', .15, 0); return b + l.take(np.ones(len(l), bool))


def van():
    b = sprinter(); b = b.without([(0, .861, 2.875, .135, .135, .08)]); F, R = 1.932, -1.729; b.wheels(F, R, .372, .95).round_wheels(F, R, .355); return b, F, R, ((.5, 0), (.75, 0))


def bussy():
    b = sprinter().without([(0, .861, 2.875, .135, .135, .08)]); y = b.p[..., 1]; low = y * .95; b.p[..., 1] = np.where(y < 1.2, low, 1.14 + (y - 1.2) * .61); up = y > 1.2; b.n[..., 1] = np.where(up, b.n[..., 1] / .61, b.n[..., 1] / .95); b.n /= np.linalg.norm(b.n, axis=-1, keepdims=True)
    b.scale(.965, 1, .835); F, R = 1.932 * .835, -1.729 * .835; b.wheels(F, R, .372, .92).round_wheels(F, R, .34); return b, F, R, ((.46, 0), (.72, 0))


def bike():
    """a roadster; what the rider holds and treads is in RIDER of src/geometry/life/kit.ts"""
    b = Body.of(read('LeisureBikeRig')).move(y=-.017); g = b.g; F, R, r = .55, -.5765, .353
    b.look(g == 'Skyblue', PAINT); b.look(g == 'White', PAINT); b.look(g == 'M_Aluminium', OWN, '#b4b9bd', .28, 1); b.look(g == 'plastiCbLACK', OWN, '#141416', .6, 0)
    k, lo, hi = b.pieces(); mid = (lo + hi) / 2
    # handlebar and grips, fork, mudguard, lamp and stays; the head tube stays with the frame
    front = ((lo[:, 2] > .18) & ~((np.abs(lo[:, 2] - .267) < .01) & (np.abs(hi[:, 2] - .388) < .01))) | (mid[:, 1] > 1.); b.j[front[k]] = FORK
    for z, joint in ((F, STEERS), (R, ROLLS)):
        far = np.hypot(b.p[..., 1] - r, b.p[..., 2] - z).max(1); whole = np.zeros(len(lo)); np.maximum.at(whole, k, far); size = (hi - lo)[:, 1:].max(1)
        on = (whole < r * 1.03) & (np.hypot(mid[:, 1] - r, mid[:, 2] - z) < .06) & (size > .3); b.j[on[k]] = joint; b.look(on[k] & (g == 'plastiCbLACK'), TYRE, '#17171a', .8, 0)
    b.p[b.j == ROLLS, :, 1] -= .0053
    tread = (np.hypot(mid[:, 1] - .297, mid[:, 2] + .0915) < .26) & (np.maximum(hi[:, 2] + .0915, -.0915 - lo[:, 2]) < .29) & (np.abs(mid[:, 1] - .297) < .03) & (np.abs(mid[:, 0]) > .02); b.j[tread[k]] = CRANK
    # its cranks are far too long for legs
    t = b.j == CRANK; b.p[t, :, 1] = .297 + (b.p[t, :, 1] - .297) * .74; b.p[t, :, 2] = -.0915 + (b.p[t, :, 2] + .0915) * .74
    chrome = (g == 'White') & front[k] & (b.mid[:, 1] > .85); b.look(chrome, OWN, '#c4c8cb', .2, 1); b.look(chrome & (b.n[:, :, 2].mean(1) > .8), HEAD, '#d9dde0', .1, .5)
    y = b.p[..., 1]; t = np.clip((y - 1.) / .07, 0, 1); b.p[..., 0] *= 1 + .75 * t; b = b + button(0, .772, -.848, .022, .016); b.rounds = r, 0.; return b, F, R, None


def button(x, y, z, w, h, depth=.012, n=14):
    """a small red lamp that looks back"""
    a = np.arange(n + 1) / n * 2 * np.pi; ring = lambda k, d: np.stack([x + np.cos(a) * w * k, y + np.sin(a) * h * k, np.full(n + 1, z - d)], 1); rows = [ring(1, -depth), ring(1, 0), ring(.7, depth * .5), ring(1e-3, depth * .7)]; p = []
    for u, v in zip(rows, rows[1:]):
        for i in range(n): p += [[u[i], v[i + 1], v[i]], [u[i], u[i + 1], v[i + 1]]]
    p = np.array(p); m = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); s = np.where((m * (p.mean(1) - [x, y, z + depth])).sum(1) < 0)[0]; p[s] = p[s][:, ::-1]; o = p - [x, y, z + .5 * depth]; o = o / (np.array([w, h, depth]) ** 2); o /= np.linalg.norm(o, axis=-1, keepdims=True) + 1e-12; k = len(p)
    return Body(p=p, n=o, uv=np.zeros((k, 3, 2)), kind=np.full(k, TAIL), c=np.full((k, 3), rgb('#b01018') ** 2.2), r=np.full(k, .15), m=np.zeros(k), j=np.zeros(k, int), g=np.array(['lamp'] * k, object))


def vespa():
    b = Body.of(read('VespaRig')); g = b.g; m = b.mid; F, R, r = .6985, -.6115, .215
    b.look(g == 'VespaBOdy', PAINT); b.look(g == 'VespaMetal', OWN, '#c4c8cb', .18, 1); b.look(g == 'VespaSeat', OWN, '#1a1614', .5, 0); b.look(g == 'VespaWheel', TYRE, '#17171a', .8, 0)
    b.look(g == 'VespaLight', PAINT); b.look((g == 'VespaLight') & (m[:, 1] > .85) & (b.n[:, :, 2].mean(1) > .55), HEAD, '#d9dde0', .1, .5); back = (g == 'VespaLight') & (m[:, 2] < -.6); b.look(back, BLINK, '#d86a10', .15, 0)
    # the lamp in the middle, one indicator on either side, reflectors under them
    b.look(back & (np.abs(m[:, 0]) < .1), TAIL, '#b01018', .15, 0); b.look(back & (m[:, 1] < .47), OWN, '#d86a10', .2, 0)
    b.look(g == 'VespaLight1', OWN, '#101113', .2, 0); b.look((g == 'VespaLight1') & (m[:, 2] < 0), OWN, '#141416', .5, 0)
    k, lo, hi = b.pieces(); front = (lo[:, 2] > .47) & (hi[:, 1] < .6); b.j[front[k]] = FORK
    for z, joint in ((F, STEERS), (R, ROLLS)): b.j[(g == 'VespaWheel') & (np.abs(m[:, 2] - z) < .3)] = joint
    # rims of cast metal in the tyres, and a lamp with a bright middle in a mirror
    for z in (F, R): b.look((b.j > 0) & (g == 'VespaWheel') & (np.hypot(m[:, 1] - r, m[:, 2] - z) < .132), OWN, '#a9adb0', .32, 1)
    b.look((b.kind == HEAD) & (np.hypot(m[:, 0], m[:, 1] - 1.073) > .05), OWN, '#c9cdd0', .12, 1)
    b = plate(b, False, .385 - .81 * np.tan(.71), .71, .19, .155, True); b.rounds = r, 0.; return b, F, R, None


MODELS = dict(bike=bike, vespa=vespa, mini=mini, mkz=mkz, taxi=taxi, coupe=coupe, etron=etron, tesla=tesla, leon=leon, c3=c3, estate=estate, hatch=hatch, van=van, bussy=bussy)
if __name__ == '__main__':
    os.makedirs(WORK, exist_ok=True)
    for name in sys.argv[1:] or MODELS: finish(name, *MODELS[name]())
