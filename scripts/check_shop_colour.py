"""python -I scripts/check_shop_colour.py /path/to/basisu [slug ...]

Compare the central pinhole of each shop with its close captures, day and
lamplight. Reproject actual depths, reject occluded correspondences and
compare field means in D65 Lab. See iRect, iCloseDepth and iAddress in
interiorShader.ts. This measures agreement of the captures, before the
runtime mixes in off-axis views and independently drawn labels.
"""
import gzip
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "scripts"))


def unpack(path):
    with tempfile.TemporaryDirectory() as folder:
        subprocess.run([sys.argv[1], '-unpack', '-no_ktx', '-max_threads', '2',
                        '-format_only', '31', str(path)], cwd=folder,
                       check=True, stdout=subprocess.DEVNULL)
        image = next(p for p in Path(folder).glob('*_rgb_ASTC*.png')
                     if '_level_' not in p.name or '_level_0_' in p.name)
        return np.array(Image.open(image).convert('RGB'))


def correspondences(room, folder):
    w, h = room['projection']
    d = room['d']
    def depth(base):
        if (base/'range.webp').exists():
            return np.asarray(Image.open(base/'range.webp').convert('L'), dtype=np.uint8)
        if (base/'range0.webp').exists():
            return np.vstack([np.asarray(Image.open(base/f'range{k}.webp').convert('L'), dtype=np.uint8) for k in range(4)])
        return np.frombuffer(gzip.decompress((base/'range.gz').read_bytes()),
                             dtype=np.uint8).reshape(-1, 1920)
    far, near = depth(folder), depth(folder/'detail')
    # The depth texture counts rows from below. The far light texture
    # counts down inside its rectangle. Close layers use depth order.
    j, i = np.mgrid[1:840:3, 1:1350:3]
    z = d*(far[j+168, i+270]/255.)**2
    u, v = (i+.5)/1350, (j+.5)/840
    x = w*(u+(u-.5)*z/d)
    y = h*(v+(v-(1.68-room['sill'])/room['h'])*z/d)
    y -= (1.70-room['sill'])*h/room['h']
    k = np.rint(11*x/w).clip(0, 11).astype(int)
    cx = k*w/11
    scale = .62/(.62+z)
    a = .5 + (x-cx)*scale/1.152
    b = .5 + y*scale/.96
    b = .08 + b*np.where(b < 0, .32, .92)
    ix = (a*960).astype(int).clip(0, 959) + (k%2)*960
    iy = (b*800).astype(int).clip(0, 799) + (k//2)*800
    hit = d*(near[iy, ix]/255.)**2
    ok = ((z > 0) & (hit > 0) & (a > .001) & (a < .999) & (b > .001) & (b < .999)
          & (abs(z-hit) < .022+.007*z))
    field = ((j*24//840)*36+i*36//1350)[ok]
    return (1007-j[ok], 270+i[ok]), (iy[ok], ix[ok]), field


def labs(rgb, field):
    # Shader squares the samples, which are stored in UNORM textures.
    count = np.bincount(field)
    sums = np.stack([np.bincount(field, weights=(v/255.)**2) for v in rgb.T], axis=1)
    keep = count >= 20
    linear = sums[keep]/count[keep, None]
    xyz = linear @ np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]]) / [.9505,1,1.089]
    f = np.where(xyz > .008856, np.cbrt(xyz), 7.787*xyz+16/116)
    return np.stack([116*f[:,1]-16, 500*(f[:,0]-f[:,1]), 200*(f[:,1]-f[:,2])], axis=1)


def check(room):
    if room.get('display'):
        from check_shop_fragments import display_pair
        os.environ.update(EGL_PLATFORM='surfaceless', LIBGL_ALWAYS_SOFTWARE='1', LP_NUM_THREADS='2')
        with tempfile.TemporaryDirectory() as tmp:
            folder=Path(tmp)
            subprocess.run(['cc',root/'scripts/room_probe.c','-o',folder/'probe','-lEGL','-lGLESv2'],check=True)
            for light in ('day','lamp'):
                a,b=display_pair(folder,room,light)
                y,x=np.indices(a.shape[:2])
                field=((y//8)*(a.shape[1]//8)+x//8).ravel()
                delta=np.linalg.norm(labs(a.reshape(-1,3),field)-labs(b.reshape(-1,3),field),axis=1)
                print(room['slug'],light,len(field),len(delta),round(delta.mean(),3),round(np.percentile(delta,95),3),sep='\t',flush=True)
        return
    folder = root/'public/data/interiors'/room['slug']
    far, near, field = correspondences(room, folder)
    if not len(field):
        raise ValueError('No common samples for '+room['slug'])
    for light in ('day','lamp'):
        coarse = unpack(folder/(light+'.ktx2'))[far]
        fine = np.empty_like(coarse)
        for layer in range(4):
            select = near[0]//1200 == layer
            tile = unpack(folder/'detail'/f'{light}{layer}.ktx2')
            fine[select] = tile[near[0][select]%1200, near[1][select]]
        delta = np.linalg.norm(labs(coarse, field)-labs(fine, field), axis=1)
        print(room['slug'], light, len(field), len(delta), round(delta.mean(),3),
              round(np.percentile(delta,95),3), sep='\t', flush=True)


if __name__ == '__main__':
    print('shop\tlight\tsamples\tfields\tmean Lab\tp95 Lab')
    for room in json.loads((root/'src/geometry/interiors.json').read_text()):
        if len(sys.argv) <= 2 or room['slug'] in sys.argv[2:]:
            check(room)

