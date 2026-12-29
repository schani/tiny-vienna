"""Makes public/data/people out of the avatars of the Microsoft Rocketbox library (MIT licence, github.com/microsoft/Microsoft-Rocketbox).

  python scripts/bake_people.py <folder with <name>/<name>.fbx and its textures>

Each stands upright afterwards with the arms hanging, on the legs the walkers have (src/geometry/life/bodies.ts), so the shader that moves
the crowd moves them too. people.bin: a table, corners and triangles at three finenesses (then run node scripts/pack_people.mjs); <name>.webp: body and head side by side;
<name>-hair.webp: strands with their gaps.
"""
import glob, json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../public/data/people/'
# triangles at each fineness: body, head, strands of hair
LODS = ((99999, 99999, 99999), (1500, 1100, 200), (300, 170, 60))
LEGS = dict(man=(.915, .092, .5, .085), woman=(.865, .088, .475, .08), child=(.6, .066, .325, .06))
# how much of a picture is hair where spectacles share it
HAIR_TALL = .75
TORSO, LEG_L, LEG_R, ARM_L, ARM_R, HEAD = range(6)
# what may be dyed: t the upper part, b the trousers; s: some of the arms is skin
F, M = 'woman', 'man'
CAST = {
  'Female_Adult_01': (F, 'b'), 'Female_Adult_03': (F, 'b'), 'Female_Adult_04': (F, ''), 'Female_Adult_05': (F, 'tb'), 'Female_Adult_07': (F, 'tb'), 'Female_Adult_08': (F, 'tbs'),
  'Female_Adult_09': (F, 'tb'), 'Female_Adult_13': (F, 'tbs'), 'Female_Adult_14': (F, 'b'), 'Female_Adult_17': (F, 'tbs'), 'Business_Female_01': (F, ''), 'Business_Female_02': (F, ''), 'Business_Female_03': (F, ''), 'Business_Female_04': (F, ''),
  'Male_Adult_01': (M, 'b'), 'Male_Adult_02': (M, 'tb'), 'Male_Adult_03': (M, 'tb'), 'Male_Adult_04': (M, 'tb'), 'Male_Adult_05': (M, 'b'), 'Male_Adult_06': (M, 'tbs'), 'Male_Adult_07': (M, 'tb'), 'Male_Adult_08': (M, 'tb'), 'Male_Adult_09': (M, 'tbs'),
  'Male_Adult_10': (M, 'tb'), 'Male_Adult_11': (M, 'tbs'), 'Male_Adult_12': (M, 'b'), 'Male_Adult_13': (M, 'b'), 'Male_Adult_14': (M, 'tb'), 'Male_Adult_16': (M, 'tbs'), 'Male_Adult_17': (M, 'b'), 'Male_Adult_18': (M, 'tb'), 'Male_Adult_20': (M, 'tbs'),
  'Business_Male_01': (M, ''), 'Business_Male_02': (M, 't'), 'Business_Male_03': (M, 't'), 'Business_Male_04': (M, ''), 'Business_Male_05': (M, 't'), 'Business_Male_06': (M, ''), 'Business_Male_07': (M, ''), 'Delivery_Male_01': (M, ''), 'Gardener_Male_01': (M, ''), 'Wood_Male_01': (M, ''),
  'Female_Child_01': ('child', 'tb'), 'Female_Child_02': ('child', 'tb'), 'Male_Child_01': ('child', 'tb'), 'Male_Child_02': ('child', 'tbs'),
}
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def frame(y, bend):
    """axes of a limb that points against y and bends about `bend`"""
    y = unit(np.array(y)); x = unit(bend - y * (bend @ y)); return np.stack([x, y, np.cross(x, y)], 1)


def upright(m, kind):
    """corners as they stand with the arms hanging; part, how far along it, and the joints"""
    hip, hipX, knee, ankle = LEGS[kind]
    J = {k: np.array(v['at']) for k, v in m['joints'].items()}; s = hip / J['Bip01_L_Thigh'][1]; J = {k: v * s for k, v in J.items()}
    P, N, W, B = [], [], [], None
    for g in m['meshes']:
        if not g['skinned']: continue
        p = np.array(g['P']).reshape(-1, 3) * s; B = g['bones']; w = np.zeros((len(p), len(B)), 'f4')
        for si, sw in zip(np.array(g['si']).reshape(-1, 4).T, np.array(g['sw']).reshape(-1, 4).T): np.add.at(w, (np.arange(len(p)), si), sw)
        P.append(p); N.append(np.array(g['N']).reshape(-1, 3)); W.append(w)
    P, N, W = map(np.concatenate, (P, N, W)); W /= W.sum(1, keepdims=True)
    T = {}  # joint: matrix, from, to
    I = np.eye(3); shoulders = {}
    for side, sg in (('L', 1), ('R', -1)):
        S, E, H = (J[f'Bip01_{side}_{b}'] for b in ('UpperArm', 'Forearm', 'Hand')); u, f = unit(E - S), unit(H - E); bend = unit(np.cross(u, f))
        down = np.array([0, 1., 0]); to = np.array([-1., 0, 0])
        l1, l2 = np.linalg.norm(E - S), np.linalg.norm(H - E)
        MU = frame(down, to) @ frame(-u, bend).T; MF = frame(down, to) @ frame(-f, bend).T
        e = S - [0, l1, 0]; h = e - [0, l2, 0]
        T[f'{side}_UpperArm'] = (MU, S, S); T[f'{side}_Forearm'] = (MF, E, e); T[f'{side}_Hand'] = (MF, H, h)
        shoulders[side] = (S, e, h)
        # loose fingers: each joint a little further in than the one before
        for k in range(1, 5):
            for j, turn in ((0, .22), (1, .5), (2, .8)):
                name = f'Bip01_{side}_Finger{k}' + ('' if j == 0 else str(j))
                if name not in J: continue
                a = turn + .06 * k; q = MF @ (J[name] - H) + h
                # round the axis the palm folds about: along the body
                c, d = np.cos(a), np.sin(a) * sg; R = np.array([[c, d, 0], [-d, c, 0], [0, 0, 1]])
                prev = T.get(f'{side}_Finger{k}' + ('' if j == 1 else str(j - 1))) if j else None
                if prev: q = prev[0] @ (J[name] - prev[1]) + prev[2]
                T[name[6:]] = (R @ MF, J[name], q)
        K, A, toe = (J[f'Bip01_{side}_{b}'] for b in ('Calf', 'Foot', 'Toe0')); L = J[f'Bip01_{side}_Thigh']; x = sg * hipX
        def shear(a, b, xa, xb, za, zb):
            m = I.copy(); m[0, 1] = ((xa - a[0]) - (xb - b[0])) / (a[1] - b[1]); m[2, 1] = ((za - a[2]) - (zb - b[2])) / (a[1] - b[1]); return m, a, np.array([xa, a[1], za])
        T[f'{side}_Thigh'] = shear(L, K, x, x, L[2], 0); T[f'{side}_Calf'] = shear(K, A, x, x, 0, 0)
        a = -np.arctan2((toe - A)[0], (toe - A)[2]) + sg * .06; R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
        T[f'{side}_Foot'] = T[f'{side}_Toe0'] = (R, A, np.array([x, A[1], 0]))
    Q, NN = np.zeros_like(P), np.zeros_like(N); c = np.zeros((len(P), 6)); TU = dict(Pelvis=0, Spine=.25, Spine1=.6)
    spine = np.zeros(len(P)); hand = np.zeros(len(P), bool)
    for i, b in enumerate(B):
        w = W[:, i]; name = b[6:] if b != 'Bip01' else 'Pelvis'; on = w > 0
        if not on.any(): continue
        key = name if name in T else f'{name[:2]}Hand' if 'Finger' in name else None
        if key: R, a, to = T[key]; Q[on] += w[on, None] * ((P[on] - a) @ R.T + to); NN[on] += w[on, None] * (N[on] @ np.linalg.inv(R))
        else: Q[on] += w[on, None] * P[on]; NN[on] += w[on, None] * N[on]
        if name[:2] in ('L_', 'R_') and name[2:] != 'Clavicle':
            k = name[2:]; r = name[0] == 'R'
            if k in ('Thigh', 'Calf', 'Foot', 'Toe0'): c[:, LEG_L + r] += w * (1 if k == 'Thigh' else 2 if k == 'Calf' else 3)
            else: c[:, ARM_L + r] += w * (1 if k == 'UpperArm' else 2); hand |= (w > .3) & ((k == 'Hand') | ('Finger' in k))
        elif name in ('Pelvis', 'Spine', 'Spine1', 'Spine2') or 'Clavicle' in name: spine += w * TU.get(name, 1)
        elif name == 'Neck': c[:, HEAD] += w * .45; spine += w
        else: c[:, HEAD] += w; spine += w
    # between the thighs both pull: what they have in common is the pelvis
    both = np.minimum(c[:, LEG_L], c[:, LEG_R]); c[:, LEG_L] -= both; c[:, LEG_R] -= both
    part = np.where(c[:, 3:5].max(1) > .02, 3 + c[:, 3:5].argmax(1), np.where(c[:, 1:3].max(1) > .02, 1 + c[:, 1:3].argmax(1), np.where(c[:, 5] > .02, HEAD, TORSO)))
    u = np.where(part == TORSO, spine, c[np.arange(len(c)), part])
    # their left is where x grows; in the walkers' frame that is the leg and arm called right
    flip = np.array([0, 2, 1, 4, 3, 5]); part = flip[part]
    S, e, h = shoulders['L']
    joints = dict(shoulder=[abs(S[0]), S[1], S[2]], elbow=e[1], wrist=h[1], neck=[J['Bip01_Neck'][1], J['Bip01_Neck'][2]])
    return Q, unit(NN), part, u, hand, joints


def octa(n):
    n = n / np.abs(n).sum(1, keepdims=True); o = n[:, :2].copy(); b = n[:, 2] < 0
    o[b] = (1 - np.abs(n[b][:, [1, 0]])) * np.where(n[b][:, :2] >= 0, 1, -1); return o


def islands(F, n):
    p = np.arange(n)
    while True:
        q = p.copy(); m = p[F].min(1)
        for i in range(3): np.minimum.at(q, F[:, i], m)
        q = q[q]
        if (q == p).all(): return p
        p = q


def rooted(im):
    """the roots of the strands, black in the picture because other hair should hide them, in the colour of the hair beside them"""
    from scipy.ndimage import distance_transform_edt, gaussian_filter, binary_opening, binary_dilation
    a = np.asarray(im.convert('RGBA')).astype(float); there = a[..., 3] > 100; light = a[..., :3].max(2)
    # black hair, and spectacles, are meant to be black
    if np.median(light[there & (light > 6)]) < 38: return im
    root = binary_dilation(binary_opening(there & (light < 16), iterations=3), iterations=5) & (light < 40)
    if not root.any(): return im
    good = there & ~root & (light > 24); w = gaussian_filter(good.astype(float), 5) + 1e-6
    soft = np.stack([gaussian_filter(a[..., k] * good, 5) / w for k in range(3)], 2); at = distance_transform_edt(~good, return_distances=False, return_indices=True)
    near = .5 * soft[at[0], at[1]] + .5 * a[at[0], at[1], :3]
    a[root, :3] = near[root] * .8; return Image.fromarray(a.round().clip(0, 255).astype('u1'), 'RGBA')


def one(src, name, kind, dye):
    d = f'{src}/{name}'; m = f'{d}/m.json'
    if not os.path.exists(m): subprocess.run(['node', HERE + '/read_fbx.mjs', f'{d}/{name}.fbx', m], check=True, capture_output=True)
    m = json.loads(open(m).read().replace('Bip02', 'Bip01')); P, N, part, u, hand, joints = upright(m, kind)
    U, L, F = [], [], []; o = 0
    for g in m['meshes']:
        if not g['skinned']: continue
        k = len(g['P']) // 3; U.append(np.array(g['uv']).reshape(-1, 2)); l = np.zeros(k, int); idx = np.arange(k) if g['index'] is None else np.array(g['index'])
        for r in g['groups'] or [dict(start=0, count=len(idx), materialIndex=0)]:
            mat = g['mats'][r['materialIndex']].lower(); l[idx[r['start']:r['start'] + r['count']]] = 3 if 'glasses' in mat else 2 if 'opacity' in mat else 1 if 'head' in mat else 0
        L.append(l); F.append(idx.reshape(-1, 3) + o); o += k
    U, L, F = map(np.concatenate, (U, L, F)); U = np.stack([U[:, 0], 1 - U[:, 1]], 1); U -= np.floor(U.min(0) * 0)
    # spectacles have a picture of their own: it lies below that of the hair
    worn = L == 3; L[worn] = 2
    if worn.any(): U[(L == 2) & ~worn, 1] *= HAIR_TALL; U[worn] = U[worn] * [.5, 1 - HAIR_TALL] + [0, HAIR_TALL]
    P[:, 1] -= np.quantile(P[:, 1], .002)
    key = np.concatenate([(P * 1e4).round(), (U * 8192).round(), L[:, None]], 1)
    _, i, w = np.unique(key, axis=0, return_index=True, return_inverse=True); w = w.ravel(); N = unit(np.stack([np.bincount(w, N[:, k]) for k in range(3)], 1)); P, U, L, part, u, hand = P[i], U[i], L[i], part[i], u[i], hand[i]; F = w[F]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    # patches of cloth: what hangs together in the picture is one garment
    k2 = np.concatenate([(U * 8192).round(), L[:, None]], 1); _, w = np.unique(k2, axis=0, return_inverse=True); w = w.ravel(); isl = islands(w[F], w.max() + 1)[w]
    zone = np.zeros(len(P), int); hip = LEGS[kind][0]
    body = Image.open(glob.glob(f'{d}/*_body_color.tga')[0]).convert('RGB').resize((512, 512), Image.LANCZOS); face = Image.open(glob.glob(f'{d}/*_head_color.tga')[0]).convert('RGB').resize((512, 512), Image.LANCZOS)
    look = lambda im, uv: np.asarray(im).astype(float)[(uv[:, 1] * 511).astype(int).clip(0, 511), (uv[:, 0] * 511).astype(int).clip(0, 511)]
    front = (L == 1) & (P[:, 2] > np.quantile(P[L == 1, 2], .7)); tone = np.median(look(face, U[front]), 0); seen = look(body, U); hue = lambda c: c / (c.sum(-1, keepdims=True) + 9)
    skin = (np.abs(hue(seen) - hue(tone)).sum(1) < .10) & (seen.sum(1) > tone.sum() * .45)
    for q in np.unique(isl[L == 0]):
        c = isl == q
        if P[c, 1].max() < hip * .28: continue
        if (part[c] >= 3).any() or P[c, 1].mean() > hip * 1.08: zone[c] = 1 if 't' in dye else 0
        elif P[c, 1].mean() < hip * 1.02 and P[c, 1].min() < hip * .75: zone[c] = 2 if 'b' in dye else 0
    zone[(hand | ('s' in dye)) & skin & (zone == 1)] = 0; zone[hand & (P[:, 1] < joints['wrist'] - .03)] = 0
    lods = [[] for _ in LODS]
    for k in range(3):
        part_ = F[L[F[:, 0]] == k]
        if not len(part_): continue
        raw = tempfile.mktemp(prefix='person-')
        with open(raw, 'wb') as g: g.write(np.array([len(P), len(part_), *[min(l[k], len(part_)) for l in LODS]], '<u4').tobytes() + P.astype('<f4').tobytes() + U.astype('<f4').tobytes() + part_.astype('<u4').tobytes())
        subprocess.run(['node', HERE + '/coarser.mjs', raw, raw + '.out'], check=True, capture_output=True); r = np.fromfile(raw + '.out', '<u4'); os.remove(raw); os.remove(raw + '.out'); o = 0
        for l in lods: c = r[o]; l.append(r[o + 1:o + 1 + 3 * c].astype(int)); o += 1 + 3 * c
    lods = [np.concatenate(l) for l in lods]
    s16 = lambda a: (np.clip(a, -2.04, 2.04) * 16000).round().astype('<i2').astype('<u2').astype('<u4')
    on = (octa(N) * 127).round().astype('i1').astype('u1').astype('<u4'); uv = (np.clip(U, 0, 1) * 65535).round().astype('<u4')
    v = np.stack([s16(P[:, 0]) | s16(P[:, 1]) << 16, s16(P[:, 2]) | on[:, 0] << 16 | on[:, 1] << 24, uv[:, 0] | uv[:, 1] << 16,
                  part.astype('<u4') | (np.clip(u, 0, 3) * 1300).round().astype('<u4') << 4 | L.astype('<u4') << 16 | zone.astype('<u4') << 18], 1).astype('<u4')
    # pictures
    pic = {n: glob.glob(f'{d}/*_{n}_color.tga')[0] for n in ('body', 'head')}; pair = Image.new('RGB', (2048, 1024)); mean = {}
    for j, n in enumerate(('body', 'head')):
        im = Image.open(pic[n]).convert('RGB').resize((1024, 1024), Image.LANCZOS); pair.paste(im, (j * 1024, 0)); a = np.asarray(im)
        for z in (1, 2):
            t = F[(zone[F] == z).all(1) & (L[F] == j).all(1)] if j == 0 else []
            if len(t): c = U[t].mean(1); q = a[(c[:, 1] * 1023).astype(int).clip(0, 1023), (c[:, 0] * 1023).astype(int).clip(0, 1023)] / 255.; mean[z] = float(np.median((q ** 2.2) @ [.2126, .7152, .0722]))
    fresh = '--pictures' in sys.argv or not os.path.exists(OUT + name + '.webp')
    if fresh: pair.save(OUT + name + '.webp', quality=82, method=5)
    hair = sorted(glob.glob(f'{d}/*_opacity_color.tga'), key=lambda f: 'glasses' in f)
    if fresh and hair and (L == 2).any():
        strands = rooted(Image.open(hair[0])).convert('RGBA')
        if worn.any():
            tall = round(512 * HAIR_TALL); both = Image.new('RGBA', (512, 512)); both.paste(strands.resize((512, tall), Image.LANCZOS), (0, 0))
            both.paste(Image.open(hair[1]).convert('RGBA').resize((256, 512 - tall), Image.LANCZOS), (0, tall)); strands = both
        strands.resize((512, 512), Image.LANCZOS).save(OUT + name + '-hair.webp', quality=80, method=6, exact=True)
    # colours from afar: the middle of what is seen of each part
    body, head = (np.asarray(pair)[:, k * 1024:(k + 1) * 1024] for k in (0, 1)); far = []
    for mask, a in (((L == 0) & (part >= 3) & ~hand | (L == 0) & (part == 0) & (P[:, 1] > hip * 1.25), body), ((L == 0) & ((part == 1) | (part == 2)) & (P[:, 1] > hip * .25), body), ((L == 1) & (P[:, 2] > np.quantile(P[L == 1, 2], .7)) & (P[:, 1] > joints['neck'][0] + .02), head), ((L == 1) & (P[:, 1] > P[:, 1].max() - .06), head), ((L == 0) & (P[:, 1] < .06), body)):
        q = a[(U[mask, 1] * 1023).astype(int).clip(0, 1023), (U[mask, 0] * 1023).astype(int).clip(0, 1023)]; c = np.median(q, 0) if len(q) else [90, 80, 70]; far.append('#%02x%02x%02x' % tuple(int(x) for x in c))
    print(name, len(P), [len(l) // 3 for l in lods], 'top %.2f' % P[:, 1].max(), {k: np.round(v, 3).tolist() for k, v in joints.items()}, far, 'uv', U.min(0).round(2), U.max(0).round(2), 'dyed', [(zone == z).sum() for z in (1, 2)], flush=True)
    return dict(name=name, kind=kind, hair=bool(hair and (L == 2).any()), joints=joints, mean=[mean.get(1, 0), mean.get(2, 0)], far=far), v, lods


def main():
    src = sys.argv[1]; os.makedirs(OUT, exist_ok=True); names = [n for n in CAST if os.path.exists(f'{src}/{n}/{n}.fbx')]
    with ThreadPoolExecutor(4) as e: R = list(e.map(lambda n: one(src, n, *CAST[n]), names))
    heads, V, C, nv, nc = [], [], [], 0, 0
    for h, v, lods in R:
        h['first'] = nv; h['lods'] = []
        for l in lods: h['lods'].append([nc, len(l)]); C.append(l.astype('<u2')); nc += len(l)
        V.append(v); nv += len(v); heads.append(h)
    j = json.dumps(dict(corners=nv, indices=nc, people=heads), separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    open(OUT + 'people.bin', 'wb').write(np.array([len(j)], '<u4').tobytes() + j + np.concatenate(V).tobytes() + np.concatenate(C).tobytes())
    print(len(R), 'people', os.path.getsize(OUT + 'people.bin') >> 10, 'KB', sum(os.path.getsize(f) for f in glob.glob(OUT + '*.webp')) >> 10, 'KB of pictures')


main()
