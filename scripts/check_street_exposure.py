"""Check paired 1500 x 1050 DPR 2 captures of the summer walking camera.

python scripts/check_street_exposure.py directory [candidate suffix]
Frames are named eye-0.jpg, eye-1.jpg, etc. Use identical scene buffers
for the two exposures. Coordinates start at the top left. Measure on the
full image before cropping so no detail is reflected at the crop boundary.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

# Name, x, z, yaw, pitch, hour, shade sample in device pixels
STREETS = [
    ('eye', -398.758, -387.145, 121.955, -5, 13.7, (401, 830, 441, 870)),
    ('down', -398.758, -387.145, 121.955, -29, 13.7, (410, 795, 450, 835)),
    ('doro', -109.6, -36.9, -34.1, -8, 16.4, (645, 734, 865, 868)),
    ('herren', -261, -246, 17, -5, 11.34, (754, 529, 854, 579)),
    ('kohlmarkt', -159, -317, 137, -6, 15.27, (1132, 863, 1234, 944)),
    ('graben', -3.9, -268.5, 48.9, -5, 13.7, (675, 768, 832, 837)),
]
EDGES = {
    'eye': (545, 727, 705, 733),
    'kohlmarkt': (946, 793, 1040, 801),
    'herren': (628, 78, 656, 86),
}
DETAIL = {
    'kohlmarkt': [('joints', (1030, 810, 1336, 996)), ('Tiffany', (1317, 206, 1470, 305))],
    'herren': [('grilles', (1040, 140, 1420, 490))],
    'graben': [('hair and jacket', (1195, 440, 1415, 912))],
}


def patch(a, box):
    x, y, right, bottom = box
    return a[y:bottom, x:right]


def read(path):
    with Image.open(path) as image:
        assert image.size == (1500, 1050), path
        rgb = np.asarray(image.convert('RGB'), np.float32) / 255
    rgb = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    return rgb @ np.array([.2126, .7152, .0722], np.float32)


def lightness(y):
    return np.where(y > .008856, 116 * np.cbrt(y) - 16, 903.2963 * y)


def detail(y):
    # Half a code value in linear light at black.
    log = np.log2(np.maximum(y, .5 / (255 * 12.92)))
    return log - gaussian_filter(log, 24)


def overshoot(y, box):
    profile = patch(y, box).mean(axis=0)
    ends = sorted([np.median(profile[:8]), np.median(profile[-8:])])
    step = ends[1] - ends[0]
    assert step > .05, 'edge missing'
    return np.array([ends[0] - profile.min(), profile.max() - ends[1]]) / step


def turn(folder, calibration):
    """Camera-only yaw of +2 degrees, with the entrance pupil fixed.

    Each diagnostic image stores log2(gain after / gain before) / 3 in
    red before output. JSON gives column-major clip matrices and apertures.
    Use patch medians because individual pixels have an 8-bit code step.
    """
    def frame(name):
        with Image.open(folder / f'{name}-2.jpg') as image:
            gain = np.asarray(image)[:, :, 0] * (3. / 255.)
        matrix, aperture = calibration[name]
        return gain, np.array(matrix).reshape(4, 4).T, aperture

    def meter(aperture):
        # At Y=.0187 the highlight blend is below .002 EV.
        knee = .25 + .025 * max(0, aperture - 1.5)
        y = .86 * .0187
        return aperture * (knee + y) / (knee + aperture * y)

    a, first, start = frame('eye')
    b, last, end = frame('turn')
    rotate = last @ np.linalg.inv(first)
    drift = np.log2(meter(end) / meter(start))
    boxes = [(401, 830), (320, 845), (250, 850), (440, 880), (520, 850), (402, 926),
             (805, 634), (1340, 204)]
    for left, top in boxes:
        y, x = np.mgrid[top:top+40, left:left+40]
        rays = np.stack([(x.ravel() + .5) / 750 - 1, 1 - (y.ravel() + .5) / 525,
                         np.ones(x.size), np.ones(x.size)])
        moved = rotate @ rays
        col, row = moved[:2] / moved[3]
        coords = [(1 - row) * 525 - .5, (col + 1) * 750 - .5]
        assert np.max(abs(coords[1] - x.ravel())) > 20, 'camera did not turn'
        before = np.median(a[y, x])
        after = np.median(map_coordinates(b, coords, order=1))
        shaded = top >= 830
        residual = after - before + (drift if shaded else 0)
        print('turn', left, top, 'residual EV %.3f' % residual)
        yield (before > .1 if shaded else before == 0) and abs(residual) < .1


def compare(folder, suffix):
    for name, *_, box in STREETS:
        a, b = (read(folder / f'{name}-{i}.jpg') for i in ('0', suffix))
        levels = [np.median(lightness(patch(frame, box))) for frame in (a, b)]
        print(name, 'shade L*', *(round(float(v), 2) for v in levels), flush=True)
        # The Graben box is pale granite, L* 42.76 on the reference capture.
        if name == 'graben':
            yield abs(levels[0] - levels[1]) < 1
        else:
            yield 15 <= levels[1] <= 25
        if name in EDGES:
            delta = overshoot(b, EDGES[name]) - overshoot(a, EDGES[name])
            print('additional overshoot, dark and bright sides', delta)
            yield max(delta) <= .03
        if name in DETAIL:
            da, db = detail(a), detail(b)
            for label, region in DETAIL[name]:
                rms = [patch(d, region).std() for d in (da, db)]
                ratio = rms[1] / rms[0]
                black = np.percentile(lightness(patch(b, region)), 5)
                print(label, 'log2 RMS %.3f -> %.3f, ratio %.3f, fifth percentile L* %.2f' % (*rms, ratio, black))
                yield ratio >= .9 and (label == 'joints' or black < 12)
    for name in ('night', 'dom', 'tea'):
        a, b = ((folder / f'{name}-{i}.jpg').read_bytes() for i in ('0', suffix))
        print(name, 'identical', a == b)
        yield a == b


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('directory', type=Path)
    cli.add_argument('suffix', nargs='?', default='1')
    cli.add_argument('--turn', type=Path, help='JSON mapping eye and turn to [clip matrix, aperture]')
    args = cli.parse_args()
    results = list(compare(args.directory, args.suffix))
    if args.turn:
        results.extend(turn(args.directory, json.loads(args.turn.read_text())))
    if not all(results):
        raise SystemExit(1)
