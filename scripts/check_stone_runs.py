"""Measure the contrast of stone in paired render passes.

python scripts/check_stone_runs.py meta.json old/ new/ > washes.csv

meta.json maps each work to [width, height, horizontal span in metres].
Passes are RGBA8, bottom up, alpha 255 on visible stone, lower elsewhere.
Use matching cameras and lighting. Distances in perspective views are at
the subject plane. Low sample counts and edges where a fold occludes the
surface need visual review. A dark shadow is not necessarily a stain.
"""
import csv
import json
import sys
from pathlib import Path

import cv2 as cv
import numpy as np


def measure(rgb, stone, metres):
    """CIELAB D65. Use only pairs of samples on the same stone mask."""
    lab = cv.cvtColor(rgb.astype(np.float32) / 255, cv.COLOR_RGB2LAB)
    light = lab[..., 0]
    n = int(stone.sum())
    if n < 25:
        return [n] + [''] * 7
    result = [n, *np.median(lab[stone], axis=0), 100 * np.mean(light[stone] < 40)]
    for width in (0.02, 0.10, 0.50):
        # Horizontal edges of vertical runs, at least one pixel apart.
        step = max(1, round(width * light.shape[1] / metres))
        valid = stone[:, step:] & stone[:, :-step]
        delta = np.abs(light[:, step:] - light[:, :-step])[valid]
        if len(delta) < 25:
            result.append('')
        elif width == 0.02:
            result.append(np.percentile(delta, 95))
        else:
            result.append(np.sqrt(np.mean(delta ** 2)))
    return [round(float(x), 2) if x != '' else '' for x in result]


def read(path, width, height):
    data = np.fromfile(path, np.uint8).reshape(height, width, 4)[::-1]
    return data[..., :3], data[..., 3] == 255


if __name__ == '__main__':
    cv.setNumThreads(1)
    meta, old, new = map(Path, sys.argv[1:])
    fields = ['samples', 'L', 'a', 'b', 'dark_pct', 'edge95', 'rms10cm', 'rms50cm']
    rows = []
    for key, (w, h, span) in json.loads(meta.read_text()).items():
        pair = [measure(*read(folder / (key + '.rgba'), w, h), span) for folder in (old, new)]
        rows.append([key, *pair[0], *pair[1]])
    out = csv.writer(sys.stdout)
    out.writerow(['work'] + [prefix + k for prefix in ('old_', 'new_') for k in fields])
    out.writerows(sorted(rows, key=lambda r: (r[5] or 0, r[6] or 0), reverse=True))
