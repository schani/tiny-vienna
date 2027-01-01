"""Run with a directory of full-resolution originals named big74.jpg etc.
See references.md for the scale calibration and cut locations.
"""
from pathlib import Path
import sys
from PIL import Image
import cv2 as cv
import numpy as np
cv.setNumThreads(1)

# Site, reduced width (500 px high, or fitted to 400 px), pixels/mm,
# horizontal limits within a three-column, centred montage, bed heights.
refs = [
    (74, 331, .227, 74, 127, [46, 101, 143, 205, 259, 321, 384, 444]),
    (75, 319, .241, 462, 504, [57, 119, 188, 259, 323, 383, 438]),
    (76, 359, .186, 1109, 1154, [44, 103, 151, 215, 259, 300, 345, 396]),
    (77, 400, .282, 22, 92, [17, 74, 143, 221, 296, 397, 463]),
    (11, 375, .282, 750, 780, [132, 213, 270, 362, 455]),
    (68, 375, .151, 817, 838, [41, 84, 124, 161, 209, 256, 305, 363, 420, 465]),
]


def joint_width(profile):
    if len(profile) < 10:
        return
    i = np.argmin(profile)
    depth = np.median(profile) - profile[i]
    if depth < 9:
        return
    left = right = i
    half = profile[i] + depth * .5
    while left > 0 and profile[left - 1] < half:
        left -= 1
    while right + 1 < len(profile) and profile[right + 1] < half:
        right += 1
    if left > 0 and right + 1 < len(profile):
        return right - left + 1


def median(values):
    return round(np.median(values), 2) if len(values) else 'unresolved'


for i, (n, width, scale, x, z, rows) in enumerate(refs):
    with Image.open(Path(sys.argv[1]) / f'big{n}.jpg') as photo:
        s = photo.width / width
        ppm = s * scale
        offset = i % 3 * 400 + (400 - width) * .5
        a, b = round((x - offset) * s), round((z - offset) * s)
        strip = photo.crop((a, 0, b, photo.height)).convert('RGB')
        light = cv.cvtColor(np.float32(strip) / 255, cv.COLOR_RGB2Lab)[:, :, 0]
    joints, tones, pores = [], [], []
    for u, v in zip(rows, rows[1:]):
        block = light[round((u + 9) * s):round((v - 9) * s)]
        tones.append(np.median(block))
        fine = block - cv.GaussianBlur(block, (0, 0), 2 * ppm)
        _, _, stats, _ = cv.connectedComponentsWithStats(np.uint8(fine < -9))
        for _, _, w, h, area in stats[1:]:
            if area >= 4 and max(w, h) < 15 * ppm and min(w, h) > .3 * max(w, h):
                pores.append(np.sqrt(area * 4 / np.pi) / ppm)
        for j in range(0, light.shape[1] - 12, 12):
            band = light[round((v - 7) * s):round((v + 7) * s), j:j + 12]
            width = joint_width(np.median(band, axis=1))
            if width:
                joints.append(width / ppm)
    print(n, 'px/mm', round(ppm, 2), 'pore mm', median(pores), 'joint mm',
          median(joints), 'course ΔL*', median(np.abs(np.diff(tones))))
