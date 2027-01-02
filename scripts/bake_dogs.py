"""Makes public/data/dogs.bin and dogs.jpg out of the dogs of Microsoft's Rocketbox library (MIT licence): on joints, at three finenesses.

  python scripts/bake_dogs.py <folder with <name>/<name>.fbx and its textures>
"""
import json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../public/data/'
# folder, picture of the coat, size
KENNEL = dict(shepherd=('Dog_GermanShepard_01', 'shepherd_dog', 1.0), beagle=('Dog_Beagle_01', 'beagle', .84))
LODS = (9000, 1500, 420)
SIDE = 1024


def normals(P, F):
    _, w = np.unique((P * 5000).round().astype(int), axis=0, return_inverse=True); w = w.ravel()
    n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); s = np.zeros((w.max() + 1, 3))
    for i in range(3): np.add.at(s, w[F[:, i]], n)
    s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-12
    return s[w]


def rigged(src, folder, fur, size):
    """corners, picture, triangles, per corner: which leg, 0 trunk .. 1 upper .. 2 lower .. 3 foot; head; tail"""
    d = f'{src}/{folder}'; m = f'{d}/m.json'
    if not os.path.exists(m): subprocess.run(['node', HERE + '/read_fbx.mjs', f'{d}/{folder}.fbx', m], check=True, capture_output=True)
    m = json.load(open(m)); g = m['meshes'][0]; k = .01 * size
    P = np.array(g['P']).reshape(-1, 3) * k; U = np.array(g['uv']).reshape(-1, 2); U[:, 1] = 1 - U[:, 1]; F = np.arange(len(P)).reshape(-1, 3) if g['index'] is None else np.array(g['index']).reshape(-1, 3)
    J = {n.split('_', 1)[1] if '_' in n else n: np.array(v['at']) * k for n, v in m['joints'].items()}
    w = np.zeros((len(P), len(g['bones'])))
    for si, sw in zip(np.array(g['si']).reshape(-1, 4).T, np.array(g['sw']).reshape(-1, 4).T): np.add.at(w, (np.arange(len(P)), si), sw)
    w /= w.sum(1, keepdims=True); legs = np.zeros((len(P), 4)); head = np.zeros(len(P)); tail = np.zeros(len(P))
    down = dict(UpperArm=1, Forearm=2, Hand=3, Finger0=3, Thigh=1, Calf=2, Foot=3, Toe0=3)
    for i, b in enumerate(g['bones']):
        n = b.split('_', 1)[1] if '_' in b else b; side = n[:2] in ('L_', 'R_'); q = n[2:] if side else n
        # their left is where x grows; here that is the right
        if side and q in down: legs[:, (0 if q in ('UpperArm', 'Forearm', 'Hand', 'Finger0') else 2) + (n[0] == 'L')] += w[:, i] * down[q]
        elif n.startswith('Neck'): head += w[:, i] * {'Neck': .12, 'Neck1': .34, 'Neck2': .6}[n]
        elif n == 'Head' or n.startswith(('Ear', 'Xtra')): head += w[:, i]
        elif n.startswith('Tail'): tail += w[:, i] * {'Tail': .3, 'Tail1': .6, 'Tail2': .85, 'Tail3': 1}[n]
    # what both legs of a pair pull at stays with the trunk
    for a in (0, 2): both = legs[:, a:a + 2].min(1); legs[:, a] -= both; legs[:, a + 1] -= both
    leg = legs.argmax(1); u = legs.max(1); at = lambda n, up=None: (round(float(J[n][2]), 4), round(float(J[n][1] if up is None else up), 4))
    d = dict(fore=[at('L_UpperArm'), at('L_Forearm'), at('L_Hand'), at('L_Finger0', .012)], hind=[at('L_Thigh'), at('L_Calf'), at('L_Foot'), at('L_Toe0', .012)],
      neck=[at('Neck1'), at('Head')], tail=[at('Tail'), at('Tail3')])
    P[:, 1] -= np.quantile(P[:, 1], .003); return P, U, F, (leg, u, head, tail), d, Image.open(f'{src}/{folder}/{fur}_color.tga').convert('RGB')


def main():
    sheet = Image.new('RGB', (len(KENNEL) * SIDE, SIDE)); head, blobs, at = [], [], 0
    def put(a):
        nonlocal at
        b = a.tobytes(); b += b'\0' * (-len(b) % 4); blobs.append(b); at += len(b); return at - len(b)
    for n, (name, which) in enumerate(KENNEL.items()):
        P, U, F, of, d, im = rigged(sys.argv[1], *which); sheet.paste(im.resize((SIDE, SIDE), Image.LANCZOS), (n * SIDE, 0))
        # weld, then make coarser
        key = np.concatenate([(P * 20000).round(), (U * 4096).round()], 1); _, i, w = np.unique(key, axis=0, return_index=True, return_inverse=True); P, U, F = P[i], U[i] % 1.0000001, w.ravel()[F]
        leg, u, hd, tl = (v[i] for v in of); F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; N = normals(P, F)
        raw = tempfile.mktemp(prefix='dog-')
        with open(raw, 'wb') as g: g.write(np.array([len(P), len(F), *LODS], '<u4').tobytes() + P.astype('<f4').tobytes() + U.astype('<f4').tobytes() + F.astype('<u4').tobytes())
        subprocess.run(['node', HERE + '/coarser.mjs', raw, raw + '.out'], check=True)
        r = np.fromfile(raw + '.out', '<u4'); os.remove(raw); os.remove(raw + '.out'); lods, o = [], 0
        for _ in LODS:
            c = r[o]; used, g = np.unique(r[o + 1:o + 1 + 3 * c], return_inverse=True); o += 1 + 3 * c
            lods.append(dict(corners=len(used), indices=len(g), at=put((P[used] * 30000).round().astype('<i2')), uv=put(((U[used] + [n, 0]) / [len(KENNEL), 1] * 65535).round().astype('<u2')), nor=put((N[used] * 127).round().astype('i1')),
              limb=put(np.stack([leg[used], (np.clip(u[used], 0, 3) * 85).round(), hd[used] * 255, tl[used] * 255], 1).round().clip(0, 255).astype('u1')), index=put(g.astype('<u2'))))
        wide = [round(float(np.median(np.abs(P[(np.abs(P[:, 2] - d[k][3][0]) < .05) & (P[:, 1] < .05), 0]))), 4) for k in ('fore', 'hind')]
        head.append(dict(name=name, **d, wide=wide, lods=lods)); print(name, len(F), [l['indices'] // 3 for l in lods], [l['corners'] for l in lods], 'height', P.max(0).round(2), wide)
    j = json.dumps(head).encode(); j += b' ' * (-len(j) % 4)
    open(OUT + 'dogs.bin', 'wb').write(np.array([len(j)], '<u4').tobytes() + j + b''.join(blobs)); sheet.save(OUT + 'dogs.jpg', quality=90, optimize=True, progressive=True)
    print(os.path.getsize(OUT + 'dogs.bin') // 1024, os.path.getsize(OUT + 'dogs.jpg') // 1024, 'KB')


main()
