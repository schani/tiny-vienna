"""Check shop apertures in the walking shader from 1.5 m, through ±45°.

python -I scripts/check_shop_apertures.py /path/to/basisu --photos refs.json
The local JSON maps slug to a photo filename or [filename,x0,y0,x1,y1]
with a normalized crop of the interior. Photos stay outside the repository.
To check matched areas, pass --regions scripts/shop_light_regions.json.
The regions use normalized coordinates in the cropped reference and the
trimmed 1.5 m aperture. A room can specify "distance" in metres to match
the photo for light measurements only. Point --photos to matching
sources. Each compared region must agree within six L* units. Any patch
of uncovered black or more than 0.1% isolated edge outliers fails the check.
Use --save DIR to inspect the projected panes. The view outside the opening
is transparent, including below the sill. The city draws the facade there.

Brightness ranks exposure for visual review. It is not a registration or a
colour tolerance test. Reflections, weather and the field of view differ.
"""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_shop_fragments import captures, display_pass, root, view


def aperture(room, eye, distance=1.5):
    # Independently intersect the camera frustum with the real aperture.
    # A wall below a high sill must not be counted as an unobserved floor.
    v, u = np.ogrid[:480, :900]
    u = (u+.5-450)/450
    v = (240-v-.5)/450
    t = eye/distance
    den = np.maximum(1+t*u, .05)
    x = eye + distance*(u-t)/den
    y = 1.68 + distance*v*np.hypot(1,t)/den
    w, h = room['projection']
    sill = room['sill']
    p = (y-1.70)/h + (1.70-sill)/(room['top']-sill)
    return ((1+t*u >= .05) & (abs(x) <= w/2) & (y >= sill) &
            (y <= room['top']) & (p >= 0) & (p <= 1)), x/w


def lightness(rgb):
    c = np.asarray(rgb, 'f') / 255
    linear = np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
    y = linear @ np.array([.2126729, .7151522, .072175], 'f')
    return np.where(y <= .008856, 903.3*y, 116*np.cbrt(y)-16)


def reference(info, base):
    name, *crop = [info] if isinstance(info, str) else info
    with Image.open(base/name) as source:
        source.draft('RGB', (800, 600))
        image = ImageOps.exif_transpose(source).convert('RGB')
    if crop:
        image = image.crop(tuple(round(v*s) for v, s in zip(crop, image.size*2)))
    image.thumbnail((900, 900))
    return image


def patches(image, areas, index):
    # Regions may represent different parts of the photograph. Never use
    # their union, or a bright ceiling can hide an unlit cabinet below.
    levels = {}
    for label, pair in areas.items():
        left, top, right, bottom = pair[index]
        if not (0 <= left < right <= 1 and 0 <= top < bottom <= 1):
            raise ValueError('Invalid coordinates for ' + label)
        bounds = tuple(round(c*n) for c,n in zip(pair[index], image.size*2))
        crop = image.crop(bounds)
        if min(crop.size) < 2:
            raise ValueError('Region too small for ' + label)
        levels[label] = float(lightness(crop).mean())
    return levels


def speckles(image, pane, across, depth):
    # Only count colour outliers where the source depth changes as well.
    # A coherent straight reveal edge has at least three supporting neighbours.
    light = lightness(image[:, :, :3])
    z = depth * (image[:, :, 3].astype('f')/255)**2
    band = pane & (np.abs(across) > .37)
    valid = band.copy()
    support = np.zeros(pane.shape, 'u1')
    for dx, dy in ((-1,-1),(0,-1),(1,-1),(-1,0),(1,0),(-1,1),(0,1),(1,1)):
        valid &= np.roll(pane, (dy, dx), (0, 1))
        dz = abs(z-np.roll(z, (dy, dx), (0, 1)))
        dl = abs(light-np.roll(light, (dy, dx), (0, 1)))
        support += (dz < .12) | (dl < 10)
    valid[[0, -1], :] = False
    valid[:, [0, -1]] = False
    return (valid & (support <= 2)).sum(), valid.sum()


def measure(folder, room, options, photos):
    slug = room['slug']
    goods = display_pass(folder, room, '--aperture') if room.get('display') else None
    inputs = captures(folder, room, 'day', goods is not None)
    wedges = []
    outside = []
    bad = area = 0
    by_view = []
    for eye in (-1.5, 0., 1.5):
        fg = goods/f'{slug}-day-{eye}.rgba' if goods else None
        im = view(folder, inputs, eye, eye != 0., fg, distance=1.5, room=room)
        pane, across = aperture(room, eye)
        empty = (im[:, :, :3].max(axis=2) < 3)
        if not pane.any() or empty[pane].all():
            raise ValueError('Empty view of ' + slug)
        if eye:
            foot = np.arange(480)[:, None] >= 320
            wedges.append(int((pane & empty & foot).sum()))
            outside.append(int((~pane & (abs(across) < .5) & empty & foot).sum()))
        else:
            brightness = float(lightness(im[:, :, :3][pane]).mean())
            front = Image.fromarray(im[:, :, :3][pane.any(axis=1)][:, pane.any(axis=0)])
        n, pixels = speckles(im, pane, across, room['d'])
        by_view.append([int(n), int(pixels)])
        bad += n
        area += pixels
        if options.save:
            im[:, :, 3] = pane * 255
            Image.fromarray(im).save(options.save/f'{slug}-{eye}.png')
    photo = None
    regions = {}
    if photos is not None:
        ref = reference(photos[slug], options.photos.parent)
        photo = float(lightness(ref).mean())
        fields = dict(options.regions.get(slug, {}))
        distance = fields.pop('distance', 1.5)
        if distance != 1.5:
            if goods or distance <= 0:
                raise ValueError(f'Unsupported reference distance for {slug}')
            im = view(folder, inputs, 0., distance=float(distance), room=room)
            pane, _ = aperture(room, 0., distance)
            front = Image.fromarray(im[:, :, :3][pane.any(axis=1)][:, pane.any(axis=0)])
        wanted = patches(ref, fields, 0)
        found = patches(front, fields, 1)
        for name, target in wanted.items():
            regions[name] = dict(photo=round(target, 2), rendered=round(found[name], 2),
                                 delta=round(found[name] - target, 2))
    return dict(slug=slug, regions=regions, black=max(wedges), outside=max(outside),
                speckles_per_mp=round(float(1e6*bad/area), 1) if area else None,
                by_view=by_view, edge_pixels=int(area), lightness=round(brightness, 2),
                photo=round(float(photo), 2) if photo is not None else None,
                delta=round(brightness-float(photo), 2) if photo is not None else None)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('basisu', type=Path)
    parser.add_argument('shops', nargs='*')
    parser.add_argument('--save', type=Path)
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--regions', type=Path)
    opt = parser.parse_intermixed_args()
    if opt.regions and not opt.photos:
        parser.error('--regions requires --photos')
    opt.regions = json.loads(opt.regions.read_text()) if opt.regions else {}
    photos = json.loads(opt.photos.read_text()) if opt.photos else None
    if opt.save:
        opt.save.mkdir(exist_ok=True, parents=True)
    rooms = json.loads((root/'src/geometry/interiors.json').read_text())
    if opt.shops:
        rooms = [r for r in rooms if r['slug'] in opt.shops]
        if set(opt.shops) != {r['slug'] for r in rooms}:
            parser.error('Unknown shop')
    os.environ.update(EGL_PLATFORM='surfaceless', LIBGL_ALWAYS_SOFTWARE='1', LP_NUM_THREADS='2')
    rows = []
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        subprocess.run(['cc', root/'scripts/room_probe.c', '-o', folder/'probe', '-lEGL', '-lGLESv2'], check=True)
        for room in rooms:
            row = measure(folder, room, opt, photos)
            rows.append(row)
            print(json.dumps(row, allow_nan=False), flush=True)
    for key in ('black', 'speckles_per_mp', 'delta'):
        ranked = sorted((r for r in rows if r[key]), key=lambda r: -abs(r[key]))
        print(key, [(r['slug'], r[key]) for r in ranked[:10]])
    failures = []
    for row in rows:
        if row['black'] > 1:
            failures.append(row['slug'] + ' uncovered black patch')
        if (row['speckles_per_mp'] or 0) > 1000:
            failures.append(row['slug'] + ' >0.1% isolated edge pixels')
        for name, region in row['regions'].items():
            if abs(region['delta']) > 6:
                failures.append(f"{row['slug']} {name} ΔL* {region['delta']:+.2f}")
    if failures:
        raise SystemExit('\n'.join(failures))


if __name__ == '__main__':
    main()
