"""Compare lossless walking captures with the Vienna camera sample.

Usage: python scripts/check_microcontrast.py path/to/captures/*.png [--targets target.tsv]
Requires numpy, scipy and Pillow. The fixed reference is 19 daylight EXIF frames
at least 1500 px across. target.tsv from the photo survey can update quartiles.
Optional name.depth.png is a single-channel depth mask: 1 near, 2 middle, 0 excluded.
Masks are applied after filtering. Do not enlarge a crop to the whole frame.
"""
from pathlib import Path
import argparse
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, binary_erosion


def bands(image):
    w, h = image.size
    rgb = np.asarray(image.convert('RGB').resize((1500, int(h * 1500 / w)), Image.Resampling.LANCZOS), dtype=np.float32) / 255
    linear = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    y = linear @ np.array([.2126, .7152, .0722], dtype=np.float32)
    light = 116 * np.where(y > .008856, np.cbrt(y), 7.787 * y + 16 / 116) - 16
    last = light
    for sigma in (.7, 1.4, 2.8, 5.6, 11):
        low = gaussian_filter(light, sigma)
        yield last - low
        last = low


def check(path, limits):
    with Image.open(path) as im:
        if im.width < 1500:
            raise ValueError(f'{path} is below the reference width')
        values = np.stack(list(bands(im)))
        masks = {'frame': np.ones(values.shape[1:], bool)}
        depth = path.with_suffix('.depth.png')
        if depth.exists():
            with Image.open(depth) as d:
                if d.size != im.size or d.mode != 'L':
                    raise ValueError(f'{depth} must match frame size and use grayscale labels')
                labels = np.asarray(d.resize(values.shape[:0:-1], Image.Resampling.NEAREST))
                for i, name in enumerate(('near', 'middle'), 1):
                    masks[name] = binary_erosion(labels == i, iterations=3)
        for name, mask in masks.items():
            if mask.sum() < 1024:
                raise ValueError(f'{path} insufficient coverage for {name}')
            rms = values[:, mask].std(axis=1)
            status = ''.join('-' if x < lo else '+' if x > hi else '=' for x, lo, hi in zip(rms, *limits))
            print(path.stem, name, int(mask.sum()), *[f'{v:.3f}' for v in rms], status, flush=True)
            yield status == '==='


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('frames', type=Path, nargs='+')
    cli.add_argument('--targets', type=Path)
    cli.add_argument('--strict', action='store_true', help='fail if any of the three finest bands lies outside the quartiles')
    args = cli.parse_args()
    limits = [[2.68, 2.39, 2.42], [4.14, 3.37, 3.31]]
    if args.targets:
        rows = [line.split('\t') for line in args.targets.read_text().splitlines()]
        limits = np.percentile(np.array([row[9:12] for row in rows if row[0] == 'day' and int(row[2]) >= 1500], float), [25, 75], axis=0).round(2)
    print('picture region pixels 1px 2px 4px 8px 16px Q1..Q3(- below, = inside, + above)')
    tested = [ok for p in args.frames if not p.name.endswith('.depth.png') for ok in check(p, limits)]
    if not tested or (args.strict and not all(tested)):
        raise SystemExit(1)
