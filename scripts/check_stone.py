"""Rank paired renders against the project's licensed reference photographs.

Usage: python scripts/check_stone.py before/ after/ > stone.csv
Each directory holds <id>_sun.png (transparent background) or a square,
bottom-up RGBA8 .rgba with magenta matte. Use the same camera and lighting.
The central 70% of a card photo can contain other objects or multiple figures.
These are review priorities, not calibrated reflectances or automatic failures.
"""
import csv
import json
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def tone(pixels, neutral_only=True):
    """Upper decile of CIE L* (D65) for low-chroma pixels, ignoring gold and sky."""
    rgb = pixels.astype(float) / 255
    neutral = rgb[np.ptp(rgb, axis=1) < .16] if neutral_only else rgb
    if len(neutral) < 40:
        return None
    linear = np.where(neutral > .04045, ((neutral + .055) / 1.055) ** 2.4, neutral / 12.92)
    y = np.percentile(linear @ [.2126729, .7151522, .072175], 90)
    return round(116 * np.cbrt(y) - 16 if y > .008856 else 903.3 * y, 1)


@lru_cache(None)
def photo(name):
    path = ROOT / 'public/photos/statues' / (name + '.jpg')
    if not name or not path.exists():
        return None
    with Image.open(path) as image:
        image.thumbnail((448, 448))
        w, h = image.size
        return tone(np.asarray(image.convert('RGB'))[h*3//20:h*17//20, w*3//20:w*17//20].reshape(-1, 3))


def render(folder, name):
    # A second reading exposes cases where the neutral mask missed the
    # subject (ochre stone, terracotta or patinated copper).
    def readings(rgb):
        return tone(rgb), tone(rgb, False)

    path = Path(folder) / (name + '_sun.png')
    if path.exists():
        with Image.open(path) as im:
            rgba = np.asarray(im.convert('RGBA')).reshape(-1, 4)
        return readings(rgba[rgba[:, 3] > 240, :3])
    rgba = np.fromfile(path.with_suffix('.rgba'), dtype=np.uint8).reshape(-1, 4)
    rgb = rgba[:, :3]
    return readings(rgb[np.any(rgb != [255, 0, 255], axis=1)])


def delta(a, b):
    return None if a is None or b is None else round(a - b, 1)


if __name__ == '__main__':
    before, after = sys.argv[1:]
    rows = []
    for work in json.loads((ROOT / 'public/data/statues.json').read_text()):
        name = work['id']
        ref = photo(work['photo']) if work.get('credit') else None
        (old, full_old), (new, full_new) = render(before, name), render(after, name)
        rows.append([name, 1 + len(work.get('also', [])), work['photo'], ref, old, new,
                     delta(old, ref), delta(new, ref), work.get('credit', {}).get('page') if work.get('credit') else '',
                     full_old, full_new])
    out = csv.writer(sys.stdout)
    out.writerow(['mesh', 'placements', 'photo', 'photo_L90', 'before_L90', 'after_L90',
                  'before_minus_photo', 'after_minus_photo', 'source', 'before_all_L90', 'after_all_L90'])
    out.writerows(sorted(rows, key=lambda row: row[6] if row[6] is not None else -101, reverse=True))
