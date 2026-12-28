"""Makes public/data/dogs.bin and dogs.jpg out of six dog models: true to size, on joints, at three finenesses.

  python scripts/bake_dogs.py <folder with the .glb files>

The models are from Sketchfab, by way of Objaverse, all CC BY 4.0; makers and links are in MAKERS. Joints were read off the side views.
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image
import scipy.sparse as sp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb_read import load

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../public/data/'
MAKERS = dict(shepherd=('Dog rigged', 'Nyilonelycompany', 'c421cc55801544d1b40d30478fb9d88f'), doberman=('доберман dog', 'victory_mirosya', '2f9986e6ba4345fdabf71ed43c1086dd'),
  dachshund=('Dog Dachshund - Tacskó', 'PAndras', '046f4d21810e4bf68feabe393a6b83cf'), boxer=('Blue eyed boxer dog', 'PAndras', '8a495827f4c245889ce9be6526e429cd'),
  retriever=('Retriever', 'FainoDS', '6ff3ec85501e444db8d0161c0dcfaedb'), setter=('Rumi the Irish Setter', 'Chaitanya Krishnan', 'f53646f5a179432fb3d47bdf96e48870'))
# turn that points the nose to +z, scale to the measure the joints are given in, true size on top of that, parts to keep;
# joints (along, up): shoulder, elbow, wrist, paw; hip, stifle, hock, paw; foot of the neck, nape; root and tip of the tail
DOGS = dict(
  shepherd=dict(turn=-90, k=1.47207, true=1.06, fore=[(.20, .46), (.15, .30), (.19, .11), (.23, .02)], hind=[(-.22, .42), (-.17, .27), (-.31, .17), (-.26, .02)], neck=[(.25, .48), (.38, .66)], tail=[(-.29, .50), (-.55, .24)]),
  doberman=dict(turn=105.9, k=.52925, true=1.19, keep=['Object_7'], fore=[(.29, .46), (.25, .32), (.295, .10), (.33, .015)], hind=[(-.17, .42), (-.12, .29), (-.33, .14), (-.34, .015)], neck=[(.29, .50), (.42, .70)], tail=None),
  dachshund=dict(turn=0, k=.10454, true=1.15, fore=[(.15, .135), (.10, .085), (.11, .035), (.135, .01)], hind=[(-.14, .15), (-.10, .11), (-.18, .075), (-.155, .012)], neck=[(.14, .16), (.20, .25)], tail=[(-.17, .19), (-.29, .23)]),
  boxer=dict(turn=0, k=.10726, true=1.25, fore=[(.20, .33), (.15, .22), (.19, .08), (.225, .015)], hind=[(-.18, .32), (-.13, .23), (-.27, .13), (-.21, .015)], neck=[(.19, .40), (.27, .58)], tail=None),
  retriever=dict(turn=0, k=.01769, true=1.08, fore=[(.25, .30), (.19, .20), (.225, .08), (.25, .02)], hind=[(-.25, .32), (-.19, .23), (-.29, .13), (-.25, .02)], neck=[(.25, .35), (.35, .48)], tail=[(-.29, .44), (-.53, .45)]),
  setter=dict(turn=90, k=.00979, true=1.14, fore=[(.26, .42), (.17, .27), (.21, .09), (.25, .02)], hind=[(-.22, .40), (-.18, .26), (-.32, .13), (-.26, .02)], neck=[(.26, .45), (.38, .62)], tail=[(-.27, .48), (-.58, .54)]),
)
LODS = (9000, 2200, 420)
SIDE = 512
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def along(q, line):
    """nearest place on a line of joints: how far along it, in joints, and how far off"""
    best = np.full(len(q), 1e9); s = np.zeros(len(q))
    for i in range(len(line) - 1):
        a, b = np.array(line[i]), np.array(line[i + 1]); d = b - a
        t = (q - a) @ d / (d @ d); t = np.clip(t, 0 if i else -9, 1 if i < len(line) - 2 else 9)
        off = np.linalg.norm(q - a - np.clip(t, 0, 1)[:, None] * d, axis=1)
        m = off < best; best[m] = off[m]; s[m] = i + t[m]
    return s, best


def limbs(P, F, d):
    """per corner: which leg, 0 trunk .. 1 upper .. 2 lower .. 3 foot; head; tail"""
    q = P[:, [2, 1]]; x = np.abs(P[:, 0]); leg = np.zeros(len(P), int); u = np.zeros(len(P))
    for k, name in enumerate(('fore', 'hind')):
        J = d[name]; s, off = along(q, J); top = np.linalg.norm(np.subtract(J[0], J[1])); size = J[0][1]
        wide = np.median(x[(q[:, 1] < J[2][1]) & (off < .15 * size)])
        # the thigh is broad, the shank is not
        reach = np.interp(s, [0, 1, 1.6, 3], [.42 * size, .30 * size, .20 * size, .24 * size])
        b = sm(s, .0, .8) * (1 - sm(off, .62 * reach, reach)) * np.where(s < 1.25, sm(x, .1 * wide, .55 * wide), 1)
        if name == 'fore': b = np.where((s < 1.1) & (q[:, 0] > J[0][0]), b * (1 - sm(q[:, 0], J[0][0], J[0][0] + .12 * size)), b)
        v = b * (1 + sm(s, .8, 1.2) + sm(s, 1.8, 2.2)); m = v > u; u[m] = v[m]; leg[m] = k * 2 + (P[m, 0] > 0)
    a, b = map(np.array, d['neck']); head = sm((q - a) @ (b - a) / ((b - a) @ (b - a)), -.15, 1.05)
    tail = np.zeros(len(P))
    if d['tail']:
        a, b = map(np.array, d['tail']); t = (q - a) @ (b - a) / ((b - a) @ (b - a)); off = np.linalg.norm(q - a - t[:, None] * (b - a), axis=1)
        thin = .16 * d['hind'][0][1]
        tail = np.clip(t, 0, 1) * (1 - sm(x, .6 * thin, 1.2 * thin)) * (1 - sm(off, .7 * thin, 1.5 * thin)) * (q[:, 1] > d['hind'][1][1] * .8); u = u * (1 - sm(tail, 0, .12))
    # even out over the surface, corners at one place together
    _, w = np.unique((P * 5000).round().astype(int), axis=0, return_inverse=True); w = w.ravel(); n = w.max() + 1
    e = np.concatenate([w[F[:, [0, 1]]], w[F[:, [1, 2]]], w[F[:, [2, 0]]]]); A = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A = ((A + A.T) > 0).astype(float)
    A = sp.diags(1 / np.maximum(1, np.asarray(A.sum(1)).ravel())) @ A
    edge = np.median(np.linalg.norm(P[F[:, 0]] - P[F[:, 1]], axis=1)); rounds = int(np.clip((.014 * d['fore'][0][1] / .46 / edge) ** 2, 1, 60))
    out = []
    for v in (u, head, tail):
        c = np.bincount(w, v, n) / np.bincount(w, minlength=n)
        for _ in range(rounds): c = .4 * c + .6 * (A @ c)
        out.append(c[w])
    return leg, *out


def normals(P, F):
    _, w = np.unique((P * 5000).round().astype(int), axis=0, return_inverse=True); w = w.ravel()
    n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); s = np.zeros((w.max() + 1, 3))
    for i in range(3): np.add.at(s, w[F[:, i]], n)
    s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-12
    return s[w]


def main():
    sheet = Image.new('RGB', (3 * SIDE, 2 * SIDE)); head, blobs, at = [], [], 0
    def put(a):
        nonlocal at
        b = a.tobytes(); b += b'\0' * (-len(b) % 4); blobs.append(b); at += len(b); return at - len(b)
    for n, (name, d) in enumerate(DOGS.items()):
        M = [m for m in load(f'{sys.argv[1]}/{name}.glb') if 'keep' not in d or m['name'] in d['keep']]
        P, U, F, o = [], [], [], 0
        for m in M: P.append(m['P']); U.append(m['uv']); F.append(m['I'] + o); o += len(m['P'])
        P, U, F = map(np.concatenate, (P, U, F))
        a = np.radians(d['turn']); P = np.stack([P[:, 0] * np.cos(a) + P[:, 2] * np.sin(a), P[:, 1], P[:, 2] * np.cos(a) - P[:, 0] * np.sin(a)], 1)
        P[:, 1] -= np.quantile(P[:, 1], .0005); P *= d['k']
        P[:, 0] -= np.median(P[:, 0]) if name == 'doberman' else (P[:, 0].min() + P[:, 0].max()) / 2
        low = P[P[:, 1] < .03, 2]; P[:, 2] -= (np.quantile(low, .02) + np.quantile(low, .98)) / 2
        # all four paws on the ground
        f, h = [P[(np.abs(P[:, 2] - d[k][3][0]) < .09) & (P[:, 1] < .15), 1].min() for k in ('fore', 'hind')]; zf, zh = d['fore'][3][0], d['hind'][3][0]
        P[:, 1] -= f + (h - f) * np.clip((P[:, 2] - zf) / (zh - zf), 0, 1)
        im = Image.open(io.BytesIO(M[0]['img'])).convert('RGB').resize((SIDE, SIDE), Image.LANCZOS); sheet.paste(im, (n % 3 * SIDE, n // 3 * SIDE))
        # weld, then make coarser
        key = np.concatenate([(P * 20000).round(), (U * 4096).round()], 1); _, i, w = np.unique(key, axis=0, return_index=True, return_inverse=True); P, U, F = P[i], U[i] % 1.0000001, w.ravel()[F]
        F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
        raw = f'/tmp/dog-{os.getpid()}'
        with open(raw, 'wb') as g: g.write(np.array([len(P), len(F), *LODS], '<u4').tobytes() + P.astype('<f4').tobytes() + U.astype('<f4').tobytes() + F.astype('<u4').tobytes())
        subprocess.run(['node', HERE + '/coarser.mjs', raw, raw + '.out'], check=True)
        r = np.fromfile(raw + '.out', '<u4'); os.remove(raw); os.remove(raw + '.out'); lods, o = [], 0
        leg, u, hd, tl = limbs(P, F, d); N = normals(P, F); t = d['true']
        for _ in LODS:
            c = r[o]; f = r[o + 1:o + 1 + 3 * c].reshape(-1, 3); o += 1 + 3 * c
            used, g = np.unique(f, return_inverse=True)
            # a leg is one leg: corners of the trunk take the one of their neighbours, so that nothing is torn between two
            q, l = P[used] * t, leg[used]
            uv = (U[used] + [n % 3, n // 3]) / [3, 2]
            nn = normals(P[used], g.reshape(-1, 3)); nn = np.where((nn * N[used]).sum(1, keepdims=True) > .3, N[used] * .5 + nn * .5, N[used]); nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9
            lods.append(dict(corners=len(used), indices=len(f) * 3, at=put((q * 30000).round().astype('<i2')), uv=put((uv * 65535).round().astype('<u2')), nor=put((nn * 127).round().astype('i1')),
              limb=put(np.stack([l, (np.clip(u[used], 0, 3) * 85).round(), hd[used] * 255, tl[used] * 255], 1).round().clip(0, 255).astype('u1')), index=put(g.astype('<u2'))))
        wide = [float(np.median(np.abs(P[(np.abs(P[:, 2] - d[k][3][0]) < .05) & (P[:, 1] < .05), 0])) * t) for k in ('fore', 'hind')]
        S = lambda J: [[round(a * t, 4) for a in p] for p in J]
        head.append(dict(name=name, fore=S(d['fore']), hind=S(d['hind']), wide=[round(w, 4) for w in wide], neck=S(d['neck']), tail=S(d['tail']) if d['tail'] else None, lods=lods))
        print(name, len(F), [l['indices'] // 3 for l in lods], [l['corners'] for l in lods], 'height', (P.max(0) * t).round(2), wide)
    j = json.dumps(head).encode(); j += b' ' * (-len(j) % 4)
    open(OUT + 'dogs.bin', 'wb').write(np.array([len(j)], '<u4').tobytes() + j + b''.join(blobs)); sheet.save(OUT + 'dogs.jpg', quality=88)
    json.dump({k: dict(title=a, by=b, licence='CC BY 4.0', page='https://sketchfab.com/3d-models/' + c) for k, (a, b, c) in MAKERS.items()}, open(OUT + 'dogs.credits.json', 'w'), ensure_ascii=False, indent=1)
    print(os.path.getsize(OUT + 'dogs.bin') // 1024, os.path.getsize(OUT + 'dogs.jpg') // 1024, 'KB')
main()
