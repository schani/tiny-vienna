"""Regression test for the material itself. Optional argument is a directory
of the original Commons photographs listed in references.md as big74.jpg etc.
Use the same 1.8-pixel high pass on the test and on area-filtered photographs.
"""
from pathlib import Path
import sys
import cv2 as cv
import numpy as np
from PIL import Image
cv.setNumThreads(1)


def light(im):
    return cv.cvtColor(np.float32(im) / 255, cv.COLOR_RGB2Lab)[:, :, 0]


def contrast(lab):
    return np.std(lab - cv.GaussianBlur(lab, (0, 0), 1.8))


def photos(directory):
    samples = []
    for number, width, scale, left, right, top, bottom in [
        (74, 331, .227, 40, 91, 5, 90),
        (75, 319, .241, 24, 64, 5, 100),
        (76, 359, .186, 290, 333, 40, 350),
        (77, 400, .282, 22, 92, 17, 460),
        (11, 375, .282, 338, 367, 275, 449),
        (68, 375, .151, 5, 26, 41, 461),
    ]:
        with Image.open(directory / f'big{number}.jpg') as im:
            k = im.width / width
            crop = im.crop(tuple(round(k * x) for x in (left, top, right, bottom)))
            samples.append((k * scale, light(crop.convert('RGB'))))
    for m in [1, 3, 12]:
        values = []
        for density, tile in samples:
            resize = 1.22 / m / density
            if resize <= 1:
                values.append(contrast(cv.resize(tile, None, fx=resize, fy=resize, interpolation=cv.INTER_AREA)))
        print(m, 'm photo range', np.round(np.percentile(values, [0, 50, 100]), 2))


if len(sys.argv) > 1:
    photos(Path(sys.argv[1]))
# The centre of an analytic cylinder, no mesh quantisation or lighting. Only
# the rain signal remains. Stripes are coherent down entire pixel columns.
rain = light(Image.open('wall-2-0-3.ppm'))[:, 370:570]
stripe = np.std(np.diff(rain.mean(0)))
print('Cylinder rain, column difference sigma', round(stripe, 2))
assert stripe < 2.0, 'Rain is locked to the rotating tangent again'
for m, low, high in [(1, 2, 8), (3, 1.9, 8), (12, 1, 5)]:
    for sun in [0, 1]:
        value = contrast(light(Image.open(f'wall-0-{sun}-{m}.ppm')))
        print(m, 'm', ['shade', 'sun'][sun], round(value, 2), 'L*')
        assert low < value < high, 'Lost surface detail or excessive aliasing'

# Correct for the decreasing area of overlap. Exclude the first 22 mm
# where a crystal or the filter itself can contribute to both samples.
# At 12 m exclude one large clast (five pixels, about 49 mm).
for mode in range(6):
    distance, skip, last = (3, 9, 3254) if mode < 2 else (12, 5, 814)
    samples = light(Image.open(f'granite-{mode}-0-{distance}.ppm'))
    samples -= cv.GaussianBlur(samples, (0, 0), 3)
    spectrum = np.fft.rfft(samples, 8192, axis=1)
    corr = np.fft.irfft((abs(spectrum) ** 2).mean(0))[:last]
    corr /= samples.shape[1] - np.arange(len(corr))
    peak = corr[skip:].max() / corr[0]
    print(['Granite', 'Planungshaus', 'Schottentor'][mode // 2], 'xy'[mode % 2], '8 m autocorrelation peak', round(peak, 4))
    assert peak < .05, 'Visible periodic stone grain'

# Measure the decoded production height fields in metres. The lighter
# matrix separates each clast, even with block-compressed alpha.
def heights(name):
    return np.fromfile(name + '.bin', np.uint8).reshape(1024, 1024, 4)[..., 3] / 255


wall = heights('rubble')
spread = np.ptp(np.percentile(wall, [2, 98])) * 42
print('Rubble relief, middle 96%', round(spread, 1), 'mm')
assert 10 < spread < 32
pebbles = heights('pebbles')
_, _, stats, _ = cv.connectedComponentsWithStats((pebbles > .65).astype('uint8'))
sizes = np.sqrt(4 / np.pi * stats[1:, cv.CC_STAT_AREA]) * 1020 / 1024
print('Median and 99th percentile equivalent pebble diameters', np.round(np.percentile(sizes, [50, 99]), 1), 'mm')
assert np.sum(sizes < 8) > np.sum(sizes > 16) > 50
assert np.max(sizes) < 58
assert .002 < np.mean(pebbles < .4) < .2
