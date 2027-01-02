"""Bake tileable wall relief in one layer of the two arrays used by bake_surfaces.py.
Run from the checkout root with a scratch directory, Basis Universal binary and stone name.
"""
from pathlib import Path
import subprocess
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree

N = 1024
out = Path('public/data/surfaces')
Y, X = np.indices((N, N), dtype='f')


def noise(pitch):
    count = round(N / pitch)
    field = rng.standard_normal((count, count)).astype('f')
    return map_coordinates(field, (Y * count / N, X * count / N), mode='grid-wrap')


def ramp(x):
    t = x.clip(0, 1)
    return t * t * (3 - 2 * t)


def rubble():
    # 6 m square, 5.86 mm per texel. Warp the edges of a periodic quarry
    # stone partition at three scales, then bury it under a layer of lime.
    def warp(x):
        return x + 3.8 * noise(28) + 1.6 * noise(8) + .7 * noise(2)

    q = np.stack((warp(X), warp(Y) * 1.36), -1)
    span = np.array([N, N * 1.36])
    sites = rng.random((690, 2)) * span
    d, index = cKDTree(sites, boxsize=span).query(q, k=2)
    i = index[..., 0]
    inside = (d[..., 1] - d[..., 0]).astype('f') * .5
    mass = ramp((inside - .6) / 6)
    grit = noise(3)
    coat = .75 * noise(109) + .46 * noise(36) + .35 * noise(12) + .22 * grit
    exposed = ramp(.52 - coat + .18 * noise(6))
    stone = mass * exposed
    lift, colour = rng.uniform(.45, 1, (2, len(sites))).astype('f')
    height = .36 + (.57 * lift[i] * mass - .23) * exposed + .09 * coat + .04 * grit
    height += .11 * noise(11) * stone
    lime = ramp(coat - .28)
    lichen = ramp(noise(9) + .46 * grit - 1.1) * ramp(noise(46))
    light = .84 + .24 * lime + (.86 * colour[i] - .48) * stone + .09 * grit + .11 * noise(15)
    light += .32 * lichen - .32 * exposed * (1 - mass)
    return light, height, 6, .042, .9


def pebbles():
    # Deposit graded aggregate from largest to smallest. The occupancy
    # grid includes a rim of cement, including around the empty sockets.
    light = np.ones_like(X)
    height = light * .63
    taken = np.zeros_like(X, dtype=bool)
    weak = noise(117) + .38 * noise(41)
    fracture = noise(5) + .42 * noise(2)
    for r, attempts in [(23, 145), (16, 415), (11, 1150), (8, 2200), (5, 4700), (3, 11000), (2, 16000)]:
        v, u = np.mgrid[-r-1:r+2, -r-1:r+2].astype('f')
        for x, y in rng.integers(0, N, (attempts, 2)):
            if taken[y, x]:
                continue
            a = rng.uniform(0, np.pi)
            c, s = np.cos(a), np.sin(a)
            rr = rng.uniform(.81, 1) * r
            d = np.hypot((u*c+v*s)/rr, (v*c-u*s)/(rr*rng.uniform(.55, 1)))
            loc = np.ix_((y+v[:, 0].astype(int)) % N, (x+u[0].astype(int)) % N)
            if (taken[loc] & (d < 1)).any():
                continue
            taken[loc] |= d < 1 + 1.2/r
            missing = rng.random() < .012 + .73 * np.clip(weak[y, x] - .32, 0, 1)
            # Chips left round the rim of a socket. Intact pebbles have
            # smoother outlines. Both stay inside the reserved footprint.
            d *= 1 + (fracture[loc] + .45).clip(0, 2) * (.18 if missing else .036)
            cover = ramp((1-d)*rr)
            tone = .105 if missing else rng.uniform(.26, 1.95)
            light[loc] += (tone - 1) * cover
            height[loc] += (-.58 if missing else .045) * min(1, rr/9) * ramp((1-d)*3)
    return light, height, 1.02, .009, 1.4


def bake(name, folder, basis):
    light, h, metres, deep, lean = {'rubble': rubble, 'pebbles': pebbles}[name]()
    h = gaussian_filter(h.clip(0, 1), .84, mode='wrap')
    def slope(axis):
        return (np.roll(h, -1, axis) - np.roll(h, 1, axis)) * (.25 * N * deep / (metres * lean))

    ao = 1 - 1.6 * (gaussian_filter(h, 5, mode='wrap') - h).clip(0, .5)
    # Pack two independent height fields into one array layer. Store linear
    # luminance, both signed gradients and height. Only gScanC is sRGB.
    channel, space = ('c', 'srgb') if name == 'rubble' else ('n', 'linear')
    rgb = np.stack((.45 * light * ao, .5 - slope(1), .5 + slope(0)), -1).clip(0, 1)
    if channel == 'c':
        rgb = np.where(rgb <= .0031308, 12.92*rgb, 1.055*rgb**(1/2.4)-.055)
    png = folder / f'relief-{channel}.png'
    Image.fromarray((np.dstack((rgb, h))*255+.5).astype('uint8')).save(png)
    target = out / f'relief-{channel}.ktx2'
    subprocess.run([basis, '-max_threads', '1', '-xuastc_ldr_6x6', '-xuastc_arith', '-effort', '2',
                    '-quality', '58', '-mipmap', '-'+space, '-mip_'+space, '-output_file', target, png], check=True)
    print(target, target.stat().st_size)


if __name__ == '__main__':
    rng = np.random.default_rng(1937)
    bake(sys.argv[3], Path(sys.argv[1]), sys.argv[2])
