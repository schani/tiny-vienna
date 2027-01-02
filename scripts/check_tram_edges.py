"""Check native-resolution tram crops for isolated bright or coloured points.

Usage: python scripts/check_tram_edges.py nose-night8.png side-night5.png
Crop to the glass. Exclude the actual LEDs when they resolve to one pixel. A real lamp, LED or edge extends into at least
one neighbour. Test the brightest channel to catch both white and coloured pinholes.
Require at least a quarter of the 8-bit range over every adjacent pixel.
"""
import sys

import numpy as np
from PIL import Image


def pinholes(path):
    image = np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)
    h, w = image.shape[:2]
    neighbours = [image[y:y+h-2, x:x+w-2] for y in range(3) for x in range(3)
                  if (x, y) != (1, 1)]
    delta = image[1:-1, 1:-1].max(axis=2) - np.maximum.reduce(neighbours).max(axis=2)
    return np.argwhere(delta >= 64) + 1


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    failed = False
    for name in sys.argv[1:]:
        hits = pinholes(name)
        print(name, len(hits), "isolated highlights", hits[:6, ::-1].tolist())
        failed |= len(hits) > 0
    sys.exit(int(failed))
