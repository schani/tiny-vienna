"""Pictures of the people who serve and sit in shops, for src/geometry/shopRooms.ts: public/data/people/shopfolk.webp.

  python scripts/bake_shopfolk.py <folder with <name>/<name>.fbx and its textures> [name]

Avatars of the Microsoft Rocketbox library (MIT licence) are posed with their own skeletons and seen from a ring of places. Side by side lie
two squares of those who serve, two of those who sit, and one with the way each spot faces (rg) and how far it stands out (a), half as fine.
"""
import glob, json, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../public/data/people/'; SRC = sys.argv[1] if len(sys.argv) > 1 else ''
SIDE, COLS, ROWS, CW, CH, SS = 2048, 6, 4, 340, 512, 3
# metres: foot of the picture, its height; the axis one looks at lies this far before the middle of the body; places looked from, degrees
KINDS = dict(serves=(.72, 1.15, .12, [-75, -45, -15, 15, 45, 75]), sits=(.0, 1.5, .15, [0, 45, 90, 135, 180, 225, 270, 315]))
# who, how tall, arms, apron
SERVES = [('Female_Adult_01', .97, 'lean', (.045, .05, .055)), ('Male_Adult_08', 1.0, 'lean', (.02, .022, .025)), ('Business_Female_01', 1.0, 'clasp', None), ('Male_Adult_11', 1.01, 'one', (.2, .035, .04)),
          ('Female_Adult_08', 1.0, 'one', (.62, .6, .55)), ('Business_Male_05', 1.02, 'clasp', None), ('Male_Adult_14', .99, 'lean', (.03, .075, .05)), ('Female_Adult_14', 1.0, 'lean', None)]
SITS = [('Female_Adult_05', .98, 'table', None), ('Male_Adult_02', 1.0, 'chin', None), ('Female_Adult_09', 1.0, 'lap', None), ('Male_Adult_03', 1.0, 'table', None), ('Female_Adult_07', .98, 'chin', None), ('Male_Adult_07', 1.0, 'lap', None)]
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def rot(axis, a):
    c, s = np.cos(a), np.sin(a); i = 'xyz'.index(axis); m = np.eye(3); j, k = (i + 1) % 3, (i + 2) % 3; m[j, j] = m[k, k] = c; m[j, k] = -s; m[k, j] = s; return m
def frame(y, pole): y = unit(y); x = unit(np.cross(y, pole)); return np.stack([x, y, np.cross(x, y)], 1)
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
    s = tall * (.915 if 'Female' not in name else .865) / J['L_Thigh'][1]; P = P * s; J = {k: v * s for k, v in J.items()}; rest = P.copy()
    seed = sum(map(ord, name)); dice = np.random.default_rng(seed); G = {}  # bone: turn, where its joint was, where it is
    sits = kind == 'sits'; lean = (.12 if arms != 'lap' else -.1) if sits else (.13 if arms == 'lean' else .03); back = J['Pelvis']
    hip = np.array([0, .545 - (J['L_Thigh'][1] - back[1]), -.02]) if sits else np.array([0, back[1], -.02])
    R = rot('x', -.16 if sits else 0); G['Pelvis'] = (R, back, hip); before, at = back, hip
    for i, b in enumerate(('Spine', 'Spine1', 'Spine2')):
        if b not in J: continue
        at = G['Pelvis' if i == 0 else last][0] @ (J[b] - before) + at; R = rot('x', (lean + (.16 if sits else 0)) * (i + 1) / 3 - (.16 if sits else 0) * 0) if i < 3 else R; G[b] = (R, J[b], at); before = J[b]; last = b
    trunk = G[last]; place = lambda j: trunk[0] @ (J[j] - trunk[1]) + trunk[2]
    turn, nod = dice.uniform(-.3, .3), dice.uniform(.02, .14) + (.08 if arms == 'chin' else 0)
    G['Neck'] = (rot('y', turn * .4) @ rot('x', lean * .5 + nod * .4), J['Neck'], place('Neck')); n = G['Neck']; G['Head'] = (rot('y', turn) @ rot('x', nod), J['Head'], n[0] @ (J['Head'] - n[1]) + n[2])
    for side, sg in (('L', 1), ('R', -1)):
        G[f'{side}_Clavicle'] = (trunk[0], J[f'{side}_Clavicle'], place(f'{side}_Clavicle')); S0, E0, H0 = (J[f'{side}_{b}'] for b in ('UpperArm', 'Forearm', 'Hand')); S = place(f'{side}_UpperArm')
        # wrists: on the counter or table, clasped, by the side, in the lap, under the chin
        table = .785 if sits else 1.075; first = sg == (1 if seed % 2 else -1); hand = np.array([sg * .06, 0, 1.]); palm = np.array([0, -1., 0])
        if arms in ('lean', 'table') or arms in ('one', 'chin') and not first or arms == 'lap' and first and sits: w = np.array([sg * (.21 if not sits else .15), table, .27 if not sits else .31]); hand = np.array([-sg * (.35 if not sits else .75), -.06, 1.])
        elif arms == 'clasp': w = np.array([sg * .075, .985, .235 - (.012 * sg)]); hand = np.array([-sg * 1., -.45, .28]); palm = np.array([0, -.35, -1.])
        elif arms == 'one': w = np.array([sg * .33, S[1] - .5, .06]); hand = np.array([0, -1., .15]); palm = np.array([-sg, 0, 0.])
        elif arms == 'chin': c = G['Head'][2]; w = np.array([sg * .085, c[1] - .115, c[2] + .13]); hand = np.array([-sg * .45, .85, -.25]); palm = np.array([-sg * .3, .3, -1.])
        else: w = np.array([sg * .12, .66, .26]); hand = np.array([-sg * .3, -.3, 1.])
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
        side_ = unit(np.cross(h0, palm0)); bend = {'lean': .13, 'table': .2, 'clasp': .42, 'one': .3, 'chin': .75, 'lap': .25}[arms]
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
    body = np.isin(np.array([b[2:] if b[:2] in ('L_', 'R_') else b for b in B]), ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Thigh', 'Clavicle', 'Calf']); trunkish = W[:, body].sum(1)
    tex = [np.asarray(Image.open(g[0]).convert('RGBA')).astype('f4') / 255 if (g := glob.glob(f'{d}/*_{n}_color.tga')) else None for n in ('body', 'head', 'opacity')]
    return Q, unit(M), np.stack([U[:, 0], 1 - U[:, 1]], 1), L, F, rest, trunkish, tex, J


def paint(q):
    """one person from all sides: colour with gaps, and way it faces with depth"""
    kind, (name, tall, arms, apron) = q; foot, high, before, views = KINDS[kind]; P, N, U, L, F, rest, trunk, tex, J = pose(name, kind, tall, arms); w, h = CW * SS, CH * SS; k = h / high; out = []
    top = J['Neck'][1] - .17; belt = J['L_Thigh'][1]
    for deg in views:
        # seen from deg degrees towards their left; right in the picture is to the right of who looks
        a = np.radians(deg); to = np.array([np.sin(a), 0, np.cos(a)]); right = np.array([np.cos(a), 0, -np.sin(a)]); c = P - [0, 0, before]
        X, Y, Z = (c @ right) * k + w / 2, (foot + high - P[:, 1]) * k, c @ to; depth = np.full((h, w), -9., 'f4'); tri = np.full((h, w), -1); bar = np.zeros((h, w, 3), 'f4'); order = np.argsort(L[F[:, 0]] == 2, kind='stable')
        x, y = X[F], Y[F]; det = (x[:, 1] - x[:, 0]) * (y[:, 2] - y[:, 0]) - (x[:, 2] - x[:, 0]) * (y[:, 1] - y[:, 0])
        for f in order:
            D = det[f]
            if abs(D) < 1e-6: continue
            xs, ys = x[f], y[f]; x0, x1, y0, y1 = max(0, int(np.ceil(xs.min() - .5))), min(w, int(xs.max() + .5) + 1), max(0, int(np.ceil(ys.min() - .5))), min(h, int(ys.max() + .5) + 1)
            if x0 >= x1 or y0 >= y1: continue
            gx, gy = np.arange(x0, x1) + .5, (np.arange(y0, y1) + .5)[:, None]; b1 = ((gx - xs[0]) * (ys[2] - ys[0]) - (xs[2] - xs[0]) * (gy - ys[0])) / D; b2 = ((xs[1] - xs[0]) * (gy - ys[0]) - (gx - xs[0]) * (ys[1] - ys[0])) / D; b0 = 1 - b1 - b2
            i = F[f]; z = b0 * Z[i[0]] + b1 * Z[i[1]] + b2 * Z[i[2]]; ok = (b0 >= -1e-4) & (b1 >= -1e-4) & (b2 >= -1e-4) & (z > depth[y0:y1, x0:x1])
            if L[i[0]] == 2 and ok.any():
                t = tex[2]; u = b0[..., None] * U[i[0]] + b1[..., None] * U[i[1]] + b2[..., None] * U[i[2]]; u -= np.floor(u); ok &= t[(u[..., 1] * (t.shape[0] - 1)).astype(int), (u[..., 0] * (t.shape[1] - 1)).astype(int), 3] > .4
            if not ok.any(): continue
            depth[y0:y1, x0:x1][ok] = z[ok]; tri[y0:y1, x0:x1][ok] = f; bar[y0:y1, x0:x1][ok] = np.stack([b0, b1, b2], -1)[ok]
        on = tri >= 0; i = F[tri[on]]; b = bar[on][:, :, None]; mix = lambda v: (v[i] * b).sum(1); u = mix(U); u -= np.floor(u); l = L[i[:, 0]]; col = np.zeros((len(i), 3), 'f4')
        for j in range(3):
            s = l == j
            if s.any(): t = tex[j]; col[s] = t[(u[s, 1] * (t.shape[0] - 1)).astype(int), (u[s, 0] * (t.shape[1] - 1)).astype(int), :3]
        col = col ** 2.2 * .64; n = unit(mix(N)); n[(n @ to) < 0] *= -1
        if apron:
            r = mix(rest); t = mix(trunk[:, None])[:, 0]; half = np.interp(r[:, 1], [belt - .4, belt + .1, belt + .16, top], [.3, .3, .12, .1]); bib = (l == 0) & (t > .55) & (r[:, 2] > -.01) & (np.abs(r[:, 0]) < half) & (r[:, 1] < top)
            strap = (l == 0) & (t > .4) & (r[:, 1] >= top) & (np.abs(np.abs(r[:, 0]) - .085) < .011) & (r[:, 2] > 0); knot = (l == 0) & (t > .55) & (np.abs(r[:, 1] - belt - .11) < .012); s = bib | strap | knot
            light = (col @ [.2126, .7152, .0722]); at = (r[:, 1] * 40).astype(int); mid = np.array([np.median(light[s & (at == k_)]) if (s & (at == k_)).any() else 1 for k_ in range(at.max() + 1)]); light = np.clip(light / (mid[at] + 1e-4), .5, 1.6) ** (.6 if max(apron) < .4 else .12); hem = .8 + .2 * ((half - np.abs(r[:, 0]) > .008) & (top - r[:, 1] > .012)); col[s] = (np.array(apron) * light[:, None] * hem[:, None])[s]
        full = np.zeros((h, w, 8), 'f4'); full[on] = np.concatenate([col, np.stack([n @ right, n[:, 1]], 1), depth[on][:, None], np.ones((len(i), 2))], 1); sm = full.reshape(CH, SS, CW, SS, 8).mean((1, 3)); al = sm[..., 6]; v = sm[..., :6] / np.maximum(al, 1e-6)[..., None]
        j = distance_transform_edt(al < .3, return_distances=False, return_indices=True); v = v[tuple(j)]; al = np.maximum(al, 10 / 255)
        rgb = np.clip(v[..., :3], 0, 1) ** (1 / 2.2); A = np.concatenate([rgb, al[..., None]], -1); H = lambda q: q.reshape(CH // 2, 2, CW // 2, 2, -1).mean((1, 3)); B = np.concatenate([H(v[..., 3:5]) * .5 + .5, np.zeros((CH // 2, CW // 2, 1)), np.clip(H(v[..., 5:6]) * .7 + .6, .2, 1)], -1)
        out.append(((A * 255).round().clip(0, 255).astype('u1'), (B * 255).round().clip(0, 255).astype('u1')))
    print(name, arms, flush=True); return out


def main():
    jobs = [('serves', p) for p in SERVES] + [('sits', p) for p in SITS]
    if len(sys.argv) > 2: jobs = [j for j in jobs if j[1][0] == sys.argv[2]]
    with ProcessPoolExecutor(5) as e: R = list(e.map(paint, jobs))
    if len(sys.argv) > 2: Image.fromarray(np.concatenate([a for a, _ in R[0]], 1)).save('one.png'); Image.fromarray(np.concatenate([a for _, a in R[0]], 1)).save('one-n.png'); return
    all_ = np.zeros((SIDE, SIDE * 5, 4), 'u1'); half = SIDE // 2; c = 0
    for r in R:
        for a, b in r:
            s, i = divmod(c, COLS * ROWS); y, x = divmod(i, COLS); all_[y * CH:y * CH + CH, s * SIDE + x * CW:s * SIDE + x * CW + CW] = a; yy, xx = s // 2 * half + y * CH // 2, 4 * SIDE + s % 2 * half + x * CW // 2; all_[yy:yy + CH // 2, xx:xx + CW // 2] = b; c += 1
    Image.fromarray(all_).save(OUT + 'shopfolk.webp', quality=84, method=5, exact=True); print(c, 'pictures', os.path.getsize(OUT + 'shopfolk.webp') >> 10, 'KB')


if __name__ == '__main__': main()
