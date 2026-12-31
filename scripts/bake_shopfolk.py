"""Pose the Microsoft Rocketbox avatars (MIT) for the shop windows.

python scripts/bake_shopfolk.py <folder with <name>/<name>.fbx and its textures>
The index in CAST is also the slot in the texture atlas and in shopFolk.ts.
"""
import glob, gzip, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE + '/../public/data/people/'
SRC = sys.argv[1]
CAST = [
    ('Female_Adult_05', .98, 'table'), ('Male_Adult_02', 1., 'chin'),
    ('Female_Adult_07', .98, 'chin'), ('Male_Adult_03', 1., 'table'),
    ('Female_Adult_09', 1., 'lap'), ('Male_Adult_07', 1., 'lap'),
    ('Female_Adult_01', .97, 'lean'), ('Male_Adult_08', 1., 'one'),
    ('Female_Adult_14', 1., 'cut'), ('Business_Male_05', 1., 'clasp'),
]
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def rot(axis, a):
    c, s = np.cos(a), np.sin(a); i = 'xyz'.index(axis); m = np.eye(3); j, k = (i + 1) % 3, (i + 2) % 3; m[j, j] = m[k, k] = c; m[j, k] = -s; m[k, j] = s; return m
def bow(u, v, pole):
    """elbow or knee: where two limbs so long meet when they reach from 0 to v, bent towards pole"""
    a, b = u; d = min(np.linalg.norm(v), (a + b) * .998); w = unit(v); h = (a * a - b * b + d * d) / (2 * d); r = np.sqrt(max(0, a * a - h * h)); p = unit(pole - w * (pole @ w)); return w * h + p * r


def pose(name, kind, tall, arms):
    d = f'{SRC}/{name}'; f = f'{d}/m.json'
    if not os.path.exists(f): subprocess.run(['node', HERE + '/read_fbx.mjs', f'{d}/{name}.fbx', f], check=True, capture_output=True)
    m = json.loads(open(f).read().replace('Bip02', 'Bip01')); J = {k[6:] if k != 'Bip01' else 'root': np.array(v['at']) for k, v in m['joints'].items()}
    P, N, W, U, L, F, o = [], [], [], [], [], [], 0
    for g in m['meshes']:
        if not g['skinned']: continue
        p = np.array(g['P']).reshape(-1, 3); B = [b[6:] if b != 'Bip01' else 'Pelvis' for b in g['bones']]; w = np.zeros((len(p), len(B)))
        for si, sw in zip(np.array(g['si']).reshape(-1, 4).T, np.array(g['sw']).reshape(-1, 4).T): np.add.at(w, (np.arange(len(p)), si), sw)
        l = np.zeros(len(p), int); idx = np.arange(len(p)) if g['index'] is None else np.array(g['index'])
        for r in g['groups'] or [dict(start=0, count=len(idx), materialIndex=0)]:
            q = g['mats'][r['materialIndex']].lower(); l[idx[r['start']:r['start'] + r['count']]] = 2 if 'opacity' in q else 1 if 'head' in q else 0
        P.append(p); N.append(np.array(g['N']).reshape(-1, 3)); W.append(w); U.append(np.array(g['uv']).reshape(-1, 2)); L.append(l); F.append(idx.reshape(-1, 3) + o); o += len(p)
    P, N, W, U, L, F = map(np.concatenate, (P, N, W, U, L, F)); W /= W.sum(1, keepdims=True)
    s = tall * (.915 if 'Female' not in name else .865) / J['L_Thigh'][1]; P = P * s; J = {k: v * s for k, v in J.items()}
    seed = sum(map(ord, name)); dice = np.random.default_rng(seed); G = {}  # bone: turn, where its joint was, where it is
    sits = kind == 'sits'; lean = (.10 if arms != 'lap' else (-.21 if name.startswith('Female') else .06)) if sits else (.13 if arms == 'lean' else .03); back = J['Pelvis']
    hip = np.array([0, .545 - (J['L_Thigh'][1] - back[1]), -.02]) if sits else np.array([0, back[1], -.02])
    R = rot('x', -.16 if sits else 0); G['Pelvis'] = (R, back, hip); before, at = back, hip
    for i, b in enumerate(('Spine', 'Spine1', 'Spine2')):
        if b not in J: continue
        at = G['Pelvis' if i == 0 else last][0] @ (J[b] - before) + at; R = rot('x', (lean + (.16 if sits else 0)) * (i + 1) / 3); G[b] = (R, J[b], at); before = J[b]; last = b
    trunk = G[last]; place = lambda j: trunk[0] @ (J[j] - trunk[1]) + trunk[2]
    turn, nod = dice.uniform(-.3, .3), dice.uniform(.02, .14) + (.12 if arms == 'chin' else .33 if arms in ('cut', 'lap') else 0)
    G['Neck'] = (rot('y', turn * .4) @ rot('x', lean * .5 + nod * .4), J['Neck'], place('Neck')); n = G['Neck']; G['Head'] = (rot('y', turn) @ rot('x', nod), J['Head'], n[0] @ (J['Head'] - n[1]) + n[2])
    for side, sg in (('L', 1), ('R', -1)):
        G[f'{side}_Clavicle'] = (trunk[0], J[f'{side}_Clavicle'], place(f'{side}_Clavicle')); S0, E0, H0 = (J[f'{side}_{b}'] for b in ('UpperArm', 'Forearm', 'Hand')); S = place(f'{side}_UpperArm')
        # wrists: on the counter or table, clasped, by the side, in the lap, under the chin
        table = (.794 if sits else 1.054) + (.01 if name.startswith('Male') else 0); first = sg == (1 if seed % 2 else -1); hand = np.array([sg * .06, 0, 1.]); palm = np.array([0, -1., 0])
        if arms in ('lean', 'table') or arms in ('one', 'chin') and not first: w = np.array([sg * (.21 if not sits else .15), table, .27 if not sits else .31]); hand = np.array([-sg * (.35 if not sits else .75), -.06, 1.])
        elif arms == 'cut':
            w = np.array([sg * .125, 1.29 + sg * .04, .37])
            hand = np.array([-sg * .45, .25, 1.])
            palm = np.array([-sg, 0., 0.])
        elif arms == 'clasp': w = np.array([sg * .075, .985, .235 - (.012 * sg)]); hand = np.array([-sg * 1., -.45, .28]); palm = np.array([0, -.35, -1.])
        elif arms == 'one': w = np.array([sg * .33, S[1] - .5, .06]); hand = np.array([0, -1., .15]); palm = np.array([-sg, 0, 0.])
        elif arms == 'chin': c = G['Head'][2]; w = np.array([sg * .085, c[1] - .115, c[2] + .13]); hand = np.array([-sg * .45, .85, -.25]); palm = np.array([-sg * .3, .3, -1.])
        else: w = np.array([sg * .12, .668, .24 if first else .29]); hand = np.array([-sg * .3, -.3, 1.])
        l1, l2 = np.linalg.norm(E0 - S0), np.linalg.norm(H0 - E0); v = w - S; v = unit(v) * min(np.linalg.norm(v), (l1 + l2) * .985)
        pole = np.array([sg * .55, -.75, -.55]) if arms != 'chin' or not first else np.array([sg * .5, -1., .25]); e = bow((l1, l2), v, pole)
        # at rest the elbow bends to the front and the palm looks down, with the fingers along the arm
        u0, f0 = unit(E0 - S0), unit(H0 - E0); hinge0 = unit(np.cross(u0, f0)) if np.linalg.norm(np.cross(u0, f0)) > .05 else unit(np.cross(u0, [0, 0, 1.])); hinge = unit(np.cross(e, v - e))
        f3 = lambda y, x: np.stack([unit(x - unit(y) * (x @ unit(y))), unit(y), np.cross(unit(x - unit(y) * (x @ unit(y))), unit(y))], 1)
        A = f3(e, hinge) @ f3(u0, hinge0).T; B2 = f3(v - e, hinge) @ f3(f0, hinge0).T
        G[f'{side}_UpperArm'] = (A, S0, S); G[f'{side}_Forearm'] = (B2, E0, S + e)
        mid = J.get(f'{side}_Finger2', J.get(f'{side}_Finger1')); h0 = unit(mid - H0); a, b = J[f'{side}_Finger1'], J.get(f'{side}_Finger4', J.get(f'{side}_Finger3')); palm0 = unit(np.cross(a - H0, b - H0)); palm0 *= -np.sign(palm0[1]) or 1
        H = f3(unit(hand), palm) @ f3(h0, palm0).T; G[f'{side}_Hand'] = (H, H0, S + v)
        # the forearm turns with the hand by half
        q = B2.T @ H; ax = f0; tw = np.arctan2((np.cross(hinge0, q @ hinge0)) @ ax, hinge0 @ (q @ hinge0)); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); t = np.clip(tw, -1.6, 1.6) * .5; G[f'{side}_Forearm'] = (B2 @ (np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K), E0, S + e)
        side_ = unit(np.cross(h0, palm0)); bend = {'lean': .13, 'table': .2, 'clasp': .42, 'one': .3, 'chin': .75, 'lap': .25, 'cut': .5}[arms]
        if arms in ('table', 'lean') or arms in ('chin', 'one') and not first: bend = .095
        for k in range(5):
            parent = f'{side}_Hand'
            for j in range(3):
                b = f'{side}_Finger{k}' + (str(j) if j else '')
                if b not in J: continue
                pr = G[parent]; a = 0 if k == 0 else bend * (1 + .12 * k); K = np.array([[0, -side_[2], side_[1]], [side_[2], 0, -side_[0]], [-side_[1], side_[0], 0]]); T = np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
                G[b] = (pr[0] @ T, J[b], pr[0] @ (J[b] - pr[1]) + pr[2]); parent = b
        T0, C0, A0 = (J[f'{side}_{b}'] for b in ('Thigh', 'Calf', 'Foot')); T = G['Pelvis'][0] @ (T0 - back) + hip
        if sits:
            l1, l2 = np.linalg.norm(C0 - T0), np.linalg.norm(A0 - C0); foot = np.array([sg * (.11 + .03 * first), A0[1], .4 - .1 * first]); v = foot - T; e = bow((l1, l2), v, np.array([sg * .12, .8, 1.])); X = np.array([1., 0, 0])
            f3x = lambda y: np.stack([unit(X - unit(y) * (X @ unit(y))), unit(y), np.cross(unit(X - unit(y) * (X @ unit(y))), unit(y))], 1)
            G[f'{side}_Thigh'] = (f3x(e) @ f3x(C0 - T0).T, T0, T); G[f'{side}_Calf'] = (f3x(v - e) @ f3x(A0 - C0).T, C0, T + e); G[f'{side}_Foot'] = G[f'{side}_Toe0'] = (rot('y', sg * .15), A0, T + unit(v) * min(np.linalg.norm(v), (l1 + l2) * .998))
        else:
            for b in ('Thigh', 'Calf', 'Foot', 'Toe0'): G[f'{side}_{b}'] = (np.eye(3), T0, T)
    Q, M = np.zeros_like(P), np.zeros_like(N)
    for i, b in enumerate(B):
        on = W[:, i] > 0
        if not on.any(): continue
        key = b if b in G else f'{b[:2]}Hand' if 'Finger' in b else f'{b[:2]}Foot' if 'Toe' in b else 'Head' if b[:2] not in ('L_', 'R_') else 'Pelvis'
        R, a, to = G[key]; Q[on] += W[on, i, None] * ((P[on] - a) @ R.T + to); M[on] += W[on, i, None] * (N[on] @ R.T)

    Q[:, 1] -= Q[:, 1].min()
    return Q, unit(M), np.stack([U[:, 0], 1 - U[:, 1]], 1), L, F


def bake():
    atlas = Image.new('RGBA', (4096, 2048))
    with gzip.GzipFile(OUT + 'shopfolk.bin', 'wb', mtime=0) as out:
        for i, (name, height, arms) in enumerate(CAST):
            P, N, U, L, F = pose(name, 'sits' if i < 6 else 'serves', height, arms)
            # Four actors per row. A small gutter keeps mipmaps out of neighbouring tiles.
            x, y = (i % 4) * 1024, (i // 4) * 640
            for j, (part, a, b, size) in enumerate([('body', 0, 0, 624), ('head', 632, 0, 384), ('opacity', 632, 392, 232)]):
                on = L == j
                if not on.any(): continue
                path = glob.glob(f'{SRC}/{name}/*_{part}_color.tga')[0]
                tile = Image.open(path).convert('RGBA').resize((size, size), Image.Resampling.LANCZOS)
                if j != 2: tile.putalpha(255)
                atlas.paste(tile, (x + a, y + b))
                U[on] = (U[on].clip(0, 1) * (size - 1) + [x + a + .5, y + b + .5]) / [4096, 2048]
            # Signed millimetre fractions, unit normals, unsigned texture coordinates.
            v = np.column_stack([P * 12000, N * 32767, U * 65535]).round().astype('<i2')
            vertices, indices = np.unique(v, axis=0, return_inverse=True)
            print(name, len(vertices), P.min(0), P.max(0), U.max(0))
            out.write(struct.pack('<II', len(vertices), F.size))
            out.write(vertices.tobytes())
            out.write(indices.reshape(-1)[F].astype('<u2').tobytes())
    atlas.save(OUT + 'shopfolk.webp', quality=85, method=5, exact=True)


if __name__ == '__main__':
    bake()
