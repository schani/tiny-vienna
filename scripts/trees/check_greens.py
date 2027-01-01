"""Measure displayed summer vegetation from three fixed sRGB views.

python scripts/trees/check_greens.py roses.png map-9.jpg map-stadtpark.jpg

Use a 10:7 viewport. Walk at (-688.94, -255.4), yaw 78, pitch -8, hour 10.17.
Fly at (-450,-50), zoom 9 and (640,180), zoom 14, both 30/34 degrees at 15h.
See scripts/trees/check_sward.mjs for geometry and reproducibility.
"""
import sys

import cv2 as cv
import numpy as np

# Rectangles in an 820 x 574 view. Avoid the minimap, paths and signs.
VIEWS = [
    ('Volksgarten', [(0, 0, 820, 161)], [(246, 356, 820, 574)]),
    ('Heldenplatz', [(304, 119, 335, 145), (352, 49, 397, 84), (506, 187, 522, 215), (299, 196, 327, 227)],
     [(442, 57, 596, 170), (470, 405, 586, 489)]),
    ('Stadtpark', [(612, 458, 734, 555), (219, 277, 270, 320), (660, 206, 713, 260), (542, 260, 580, 308)],
     [(294, 432, 564, 552)]),
]


# Nearby paving in the same frame removes much of the exposure bias.
# At 15:00 summer, the first map uses the light stone by the statue,
# the second the gravel below the trees.
PAVING = {'Heldenplatz': [(100, 180, 244, 286)], 'Stadtpark': [(37, 425, 71, 478)]}


def luminance(light):
    return ((light + 16) / 116) ** 3 if light > 8 else light / 903.3


def measure(im, boxes, sun=False):
    h, w = im.shape[:2]
    rects = np.rint(np.array(boxes) * [w / 820, h / 574, w / 820, h / 574])
    pixels = np.vstack([im[y:v, x:u].reshape(-1, 3) for x, y, u, v in rects.astype(int)])
    lab = cv.cvtColor(pixels.astype('f').reshape(-1, 1, 3) / 255, cv.COLOR_BGR2Lab)[:, 0]
    if sun:
        # Isolate lit green pixels from the stems, signs and deep shadows.
        # Five June–August Vienna lawns (Volksgarten twice, Heldenplatz,
        # Stadtpark, Rathauspark) gave median L/a/b 70.5/-25.3/51.6,
        # C 57.5 and hue 119.6 degrees. Photograph exposures vary widely.
        green = lab[(lab[:, 0] > 46) & (lab[:, 1] < -4)]
        if len(green) < len(lab) / 10:
            raise ValueError('Check the sunlit lawn crop')
        light, a, b = np.median(green, axis=0)
        print('Sunlit grass L/a/b/C/h', np.array([light, a, b, np.hypot(a, b), np.degrees(np.arctan2(b, a))]).round(1))
    return np.r_[np.percentile(lab[:, 0], [10, 50, 90]), np.median(np.hypot(lab[:, 1], lab[:, 2]))]


if __name__ == '__main__':
    cv.setNumThreads(1)
    for (place, crowns, lawn), path in zip(VIEWS, sys.argv[1:], strict=True):
        image = cv.imread(path)
        if image is None or abs(image.shape[1] / image.shape[0] - 10 / 7) > 0.01:
            raise ValueError(f'Expected a 10:7 sRGB screenshot at {path}')
        if place in PAVING:
            path = luminance(measure(image, PAVING[place])[1])
            if path < 0.05:
                raise ValueError(f'Check paving crop in {place}')
        for name, boxes in [('crowns', crowns), ('lawn', lawn)]:
            values = measure(image, boxes, place == 'Volksgarten' and name == 'lawn')
            print(place, name, 'L* 10/50/90 and median C*', values.round(1))
            if place in PAVING:
                print('Relative luminance / paving', round(luminance(values[1]) / path, 3))
            if values[3] < 8 or values[1] < 15:
                raise ValueError(f'Check black or grey {name} in {place}')
