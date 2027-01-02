"""Compare measured patches in a photograph and a city capture at physical scales.

python scripts/check_statue_contrast.py photo.jpg city.png --patch stone 400 200,310,500,470 400 210,305,510,465

Repeat --patch NAME PHOTO_PX_PER_M X0,Y0,X1,Y1 CITY_PX_PER_M X0,Y0,X1,Y1.
Measure px/m on each face, away from silhouettes and background. Use the same
part of the carving in both images. Rectangles need not have identical pixel
sizes. Each patch has a reflecting boundary, so sky outside cannot add contrast.
A sample spacing above 1 mm means part of the finer band is unresolved. Report
the shared Nyquist limit explicitly and never upsample to invent detail.
"""
import argparse
import math

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter


def lab(image):
    rgb = np.asarray(image, dtype=np.float32) / 255
    rgb = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    xyz = rgb @ np.array([[.4124564, .2126729, .0193339],
                          [.3575761, .7151522, .1191920],
                          [.1804375, .0721750, .9503041]], dtype=np.float32)
    xyz /= [.95047, 1., 1.08883]
    x, y, z = np.moveaxis(np.where(xyz > (6 / 29)**3, np.cbrt(xyz),
                                  xyz / (3 * (6 / 29)**2) + 4 / 29), -1, 0)
    return np.stack([116*y - 16, 500*(x - y), 200*(y - z)], axis=-1)


def contrast(image, rect, ppm, shared):
    x, y, u, v = map(int, rect.split(','))
    if not (0 <= x < u <= image.width and 0 <= y < v <= image.height):
        raise ValueError(f'patch {rect} outside {image.size}')
    cut = image.crop((x, y, u, v))
    if ppm > shared:
        cut = cut.resize(tuple(round(k * shared / ppm) for k in cut.size), Image.Resampling.LANCZOS)
    data = lab(cut)
    # Gaussian transfer function equals 1/2 at each stated wavelength.
    unit = math.sqrt(2 * math.log(2)) / (2 * math.pi) * shared / 1000
    bands = [gaussian_filter(data, (unit * mm, unit * mm, 0))
             for mm in (max(2, 2000 / shared), 50, 500)]
    rms = [np.sqrt(np.mean((a - b)**2, axis=(0, 1))) for a, b in zip(bands, bands[1:])]
    return np.concatenate([data.mean(axis=(0, 1)), *rms])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('photo')
    parser.add_argument('city')
    parser.add_argument('--patch', action='append', nargs=5, required=True)
    args = parser.parse_args()
    images = [Image.open(path).convert('RGB') for path in (args.photo, args.city)]
    print('patch\timage\tmin_mm\tL*\ta*\tb*\tL_2-50\ta_2-50\tb_2-50\tL_50-500\ta_50-500\tb_50-500')
    for name, p, rect, q, box in args.patch:
        shared = min(float(p), float(q))
        if shared <= 40:
            parser.error('Insufficient sampling for wavelengths below 50 mm')
        for image, src, ppm, region in zip(images, ('photo', 'city'), (p, q), (rect, box)):
            result = contrast(image, region, float(ppm), shared)
            print(name, src, f'{max(2, 2000 / shared):.2f}', *(f'{x:.2f}' for x in result), sep='\t')
