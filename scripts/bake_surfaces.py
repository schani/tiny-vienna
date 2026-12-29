"""Scanned surfaces for src/render/scans.ts: public/data/surfaces/<name>-c.ktx2 and -n.ktx2, and src/render/scans.json.

Each surface becomes two square pictures that repeat without a seam:
  c: colour divided by its mean (0.214 in linear light is the mean, sRGB coded), alpha: height, 0..1 of `deep` metres
  n: slope along u and v (times `lean`), roughness, share of the sky that gets in
so that a wall or a street keeps the colour it has and takes only structure and variation from the scan.

usage: python -I scripts/bake_surfaces.py <folder of the scans> <basisu> [name ...]
The folder holds ph/<asset>/{diff,nor,rough,disp,ao}.{jpg,png} of polyhaven.com and acg/<asset>/ of ambientcg.com, all CC0.
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, 'public/data/surfaces')
LIST = os.path.join(HERE, 'src/render/scans.json')
MEAN = 0.214
SITES = {'ph': 'polyhaven.com/a/', 'acg': 'ambientcg.com/a/'}

# name: source, metres a repeat of the source covers; `even`: share of the wide clouds taken out, or the repeat shows;
# `grey`: share of the hue taken out; `crops`: rectangles without joints in 0..1 of the source, sewn together to a picture `metres` wide
SURFACES = {
    'granite': dict(src='ph/granite_tile_03', across=1.8, even=0.9, grey=0.35, metres=1.0, crops=[(i / 3 + 0.013, j / 2 + 0.013, (i + 1) / 3 - 0.013, (j + 1) / 2 - 0.013) for i in range(3) for j in range(2)]),
    'asphalt': dict(src='ph/asphalt_pit_lane', across=2.0, even=0.6, grey=0.6),
    'cracked': dict(src='ph/asphalt_02', across=3.0, even=0.5, grey=0.5),
    'guss': dict(src='ph/asphalt_04', across=4.0, even=0.45, grey=0.3),
    'path': dict(src='ph/stadium_limestone_gravel_floor', across=2.0, even=0.6, grey=0.2),
    'gravel': dict(src='ph/gravel_floor_02', across=2.0, even=0.8, grey=0.1),
    'soil': dict(src='ph/gravel_ground_01', across=3.0, even=0.4, grey=0.2),
    'lawn': dict(src='acg/Grass004', across=1.4, even=0.85, grey=0.0),
    'plaster': dict(src='ph/plastered_wall', across=2.0, even=0.8, grey=0.5),
    'aged': dict(src='ph/red_plaster_weathered', across=2.0, even=0.35, grey=0.75),
    'flaking': dict(src='ph/white_rough_plaster', across=2.0, even=0.2, grey=0.3),
    'mossy': dict(src='ph/worn_mossy_plasterwall', across=1.8, even=0.3, grey=0.0),
    # Leithakalk of St. Margarethen, of which the old monuments are built: a slab 10 cm wide in raking light, relief from its shadows
    # (Wikimedia Commons, Limestone_St_Margarethen_-_austria.jpg, Lysippos, CC0; made into maps by hand)
    'stone': dict(src='commons/leitha', across=0.1876, even=0.9, grey=0.45, metres=0.5, by='commons.wikimedia.org/wiki/File:Limestone_St_Margarethen_-_austria.jpg', crops=[(0.005, 0.005, 0.495, 0.495), (0.505, 0.005, 0.995, 0.495)]),
    'runs': dict(src='ph/blue_plaster_weathered', across=2.0, even=0.5, grey=1.0),
    'wood': dict(src='ph/rough_wood', across=0.50, even=0.8, grey=0.6),
    'brick': dict(src='ph/red_bricks_04', across=2.5, even=0.7, grey=0.0),
}


def picture(folder, *names, grey=False):
    for f in sorted(os.listdir(folder)):
        stem, end = os.path.splitext(f)
        if end in ('.jpg', '.png') and any(stem == n or stem.endswith('_' + n) for n in names):
            im = Image.open(os.path.join(folder, f))
            a = np.asarray(im).astype(np.float32) / (65535 if im.mode.startswith('I') else 255)
            if a.ndim == 3 and grey: a = a[..., 0]
            return a[..., :3] if a.ndim == 3 else a
    return None


def linear(a):
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def coded(a):
    a = np.clip(a, 0, 1)
    return np.where(a <= 0.0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - 0.055)


def wide(a, sigma):
    return np.dstack([gaussian_filter(a[..., i], sigma, mode='wrap') for i in range(a.shape[2])])


def shrink(a, n):
    k = a.shape[0] // n
    if k > 1: a = a[:n * k, :n * k].reshape(n, k, n, k, -1).mean((1, 3))
    return a


def sewn(all_, crops, across, metres, n):
    """Round pieces from the crops, laid over each other on a torus: what is even and fine shows no seams."""
    s = all_.shape[0]
    per = across / s                                   # metres a texel of the source
    out, weight = np.zeros((n, n, all_.shape[2]), np.float32), np.zeros((n, n, 1), np.float32)
    square = np.zeros_like(out)
    r = np.random.default_rng(5)
    least = min(min(x1 - x0, y1 - y0) for x0, y0, x1, y1 in crops) * across
    rad = 0.46 * least
    step = rad * 0.95
    count = max(2, int(np.ceil(metres / step)))
    whole = np.concatenate([all_[int(y0 * s):int(y1 * s), int(x0 * s):int(x1 * s)].reshape(-1, all_.shape[2]) for x0, y0, x1, y1 in crops])
    mean = whole.mean(0)
    k = int(rad / metres * n)
    v, u = np.mgrid[-k:k + 1, -k:k + 1]
    d = np.hypot(u, v) / k
    w = (np.clip(1 - d, 0, 1) ** 3)[..., None].astype(np.float32)
    for i in range(count):
        for j in range(count):
            cx, cy = (i + 0.5 * (j % 2) + 0.3 * r.random()) / count * n, (j + 0.3 * r.random()) / count * n
            x0, y0, x1, y1 = crops[r.integers(len(crops))]
            px, py = r.uniform(x0 * across + rad, max(x0 * across + rad + 1e-6, x1 * across - rad)), r.uniform(y0 * across + rad, max(y0 * across + rad + 1e-6, y1 * across - rad))
            at = [(py + v * metres / n) / per, (px + u * metres / n) / per]
            piece = np.dstack([map_coordinates(all_[..., c], at, order=1, mode='nearest') for c in range(all_.shape[2])])
            # blocks differ in tone; that is for the wall to say
            piece -= piece.mean((0, 1))
            iy, ix = (int(cy) + v) % n, (int(cx) + u) % n
            np.add.at(out, (iy, ix), piece * w)
            np.add.at(weight, (iy, ix), w)
            np.add.at(square, (iy, ix), np.broadcast_to(w * w, piece.shape))
    # blending takes contrast away; this gives it back
    return out / np.sqrt(np.maximum(square, 1e-9)) + mean


def bake(name, root, basisu, n=1024):
    o = SURFACES[name]
    folder = os.path.join(root, o['src'])
    color = linear(picture(folder, 'diff', 'Color'))
    nor = picture(folder, 'nor', 'NormalGL') * 2 - 1
    rough = picture(folder, 'rough', 'Roughness', grey=True)
    ao = picture(folder, 'ao', 'AmbientOcclusion', grey=True)
    high = picture(folder, 'disp', 'Displacement', grey=True)
    if ao is None: ao = np.ones_like(rough)
    size = color.shape[0]
    fit = lambda a: a if a.shape[0] == size else np.asarray(Image.fromarray(a.astype(np.float32)).resize((size, size), Image.BICUBIC))
    slope = nor[..., :2] / np.maximum(nor[..., 2:], 0.2)
    slope = np.dstack([fit(slope[..., 0]), fit(slope[..., 1])])
    all_ = np.dstack([color, fit(high), slope, fit(rough), fit(ao)]).astype(np.float32)
    metres = o['across']
    if 'crops' in o:
        metres = o['metres']
        all_ = sewn(all_, o['crops'], o['across'], metres, n)
    else:
        all_ = shrink(all_, n)
    c, h, slope, rough, ao = np.maximum(all_[..., :3], 1e-4), all_[..., 3], all_[..., 4:6], all_[..., 6], all_[..., 7]
    mean = c.mean((0, 1))
    c = c / mean
    c = c / (wide(c, n / 9) ** o['even'])
    c = c / c.mean((0, 1))
    light = (c * [0.3, 0.55, 0.15]).sum(2, keepdims=True)
    c = light + (c - light) * (1 - o['grey'])
    # the slope of the wide swell belongs to the height as well
    h = h - gaussian_filter(h, n / 7, mode='wrap') * 0.7
    low, top = np.percentile(h, [0.3, 99.7])
    h = np.clip((h - low) / (top - low), 0, 1)
    slope = slope - slope.mean((0, 1))
    # how deep it is follows from the slopes: those of u run right, those of v up
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2 * n / metres
    gy = -(np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2 * n / metres
    soft = lambda a: gaussian_filter(a, 1.5, mode='wrap')
    g, s = np.stack([soft(gx), soft(gy)]), np.stack([soft(slope[..., 0]), soft(slope[..., 1])])
    deep = abs(float((g * s).sum() / max(1e-9, (g * g).sum())))
    lean = float(0.45 / np.percentile(np.abs(slope), 99.5))
    os.makedirs(OUT, exist_ok=True)
    work = os.path.join(root, '..', 'baked')
    os.makedirs(work, exist_ok=True)
    byte = lambda a: (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
    pics = {'c': np.dstack([coded(c * MEAN), h]), 'n': np.dstack([0.5 + slope * lean, rough, ao])}
    for k, a in pics.items(): Image.fromarray(byte(a)).save(f'{work}/{name}-{k}.png')
    size = 0
    for k in pics:
        to = f'{OUT}/{name}-{k}.ktx2'
        kind = ['-srgb', '-mip_srgb'] if k == 'c' else ['-linear', '-mip_linear']
        r = subprocess.run([basisu, '-max_threads', '1', '-xuastc_ldr_6x6', '-xuastc_arith', '-effort', '3', '-quality', '82' if k == 'c' else '72', '-mipmap', *kind, '-output_file', to, f'{work}/{name}-{k}.png'], capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stdout[-800:])
        size += os.path.getsize(to)
    return name, dict(metres=round(metres, 3), deep=round(min(deep, 0.06), 4), lean=round(1 / lean, 4), rough=round(float(rough.mean()), 3), source=o.get('by') or SITES[o['src'].split('/')[0]] + o['src'].split('/')[1]), size


if __name__ == '__main__':
    root, basisu, *names = sys.argv[1:]
    known = json.load(open(LIST)) if os.path.exists(LIST) else {}
    with ThreadPoolExecutor(3) as p:
        for name, info, size in p.map(lambda n: bake(n, root, basisu), names or SURFACES):
            known[name] = info
            print(name, size // 1024, 'kB', info, flush=True)
    json.dump({k: known[k] for k in SURFACES if k in known}, open(LIST, 'w'), indent=1)
    open(LIST, 'a').write('\n')
