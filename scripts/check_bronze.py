"""Compare bronze in sRGB photographs, screenshots and bottom-up RGBA8 passes.

python scripts/check_bronze.py regions.json > bronze.csv

The JSON keys are paths relative to the file. Values are arrays of rectangles
[x0,y0,x1,y1] in fractions of image width/height, measured from top left.
Select bronze only. For raw .rgba supply {"size":[width,height]} instead and
render the bronze material mask into alpha (255 on bronze, 0 elsewhere).
A negative a* measures greenness. Count pale green separately to distinguish
bright runoff from a green tint in the dark recesses.
"""
import csv
import json
import sys
from pathlib import Path

import cv2 as cv
import numpy as np


def samples(path, regions):
    if path.suffix == '.rgba':
        w, h = regions['size']
        im = np.fromfile(path, 'u1').reshape(h, w, 4)[::-1]
        return im[im[:, :, 3] == 255, :3]
    im = cv.imread(str(path))
    if im is None:
        raise ValueError(path)
    h, w = im.shape[:2]
    mask = np.zeros((h, w), bool)
    for rect in regions:
        x, y, x1, y1 = np.rint(np.array(rect) * [w, h, w, h]).astype(int)
        if not (0 <= x < x1 <= w and 0 <= y < y1 <= h):
            raise ValueError((path, rect))
        mask[y:y1, x:x1] = True
    return im[mask, ::-1]


def measure(rgb):
    if not len(rgb):
        raise ValueError('empty bronze selection')
    lab = cv.cvtColor(rgb.reshape(-1, 1, 3).astype('f') / 255, cv.COLOR_RGB2Lab)[:, 0]
    light, a, _ = lab.T
    green = a < -6
    values = [*np.median(lab, axis=0), *np.percentile(light, [10, 90]),
              100 * green.mean(), 100 * (green & (light > 43)).mean(), 100 * (light < 23).mean()]
    return [len(rgb), *np.round(values, 1)]


if __name__ == '__main__':
    cv.setNumThreads(1)
    source = Path(sys.argv[1])
    out = csv.writer(sys.stdout)
    out.writerow(['image', 'pixels', 'L*', 'a*', 'b*', 'L10', 'L90', 'green%', 'pale green%', 'dark%'])
    for name, regions in json.loads(source.read_text()).items():
        out.writerow([name, *measure(samples(source.parent / name, regions))])
