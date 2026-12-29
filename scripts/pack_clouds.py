"""Packs the cloud volumes of Neural Clouds (Kyle McDonald, MIT licence, github.com/kylemcdonald/neural-clouds) for src/render/cumulus.ts.

  python scripts/pack_clouds.py <folder volumes of its runtime assets>

cumulus.bin, gzipped: how dense the clouds are (384 x 128 x 384), what gnaws at their edges (96^3), how far the next one is (192 x 64 x 192:
of the probes only the first channel, as the rest holds for two suns that never move), and their shape (the same, four channels).
"""
import gzip, os, sys
import numpy as np
from scipy.ndimage import binary_dilation, label

src, out = sys.argv[1], os.path.dirname(os.path.abspath(__file__)) + '/../public/data/sky/'
read = lambda n: open(f'{src}/{n}.bin', 'rb').read()

# more blue between them: of the heaps, seen from above and going on beyond the edges, the largest and the third largest stay away
field = np.frombuffer(read('cloud'), 'u1').reshape(384, 128, 384).copy()
part, _ = label(np.tile(field.max(1) > 90, (3, 3)), np.ones((3, 3)))
mid = part[384:768, 384:768]
names, sizes = np.unique(mid[mid > 0], return_counts=True)
gone = np.zeros_like(part, bool)
for k in names[np.argsort(-sizes)][[0, 2]]:
    whole = part == k
    gone |= whole | np.roll(whole, 384, 0) | np.roll(whole, -384, 0) | np.roll(whole, 384, 1) | np.roll(whole, -384, 1)
gone = binary_dilation(gone, iterations=12) & ~binary_dilation((part > 0) & ~gone, iterations=5)
field[np.repeat(gone[384:768, None, 384:768], 128, 1)] = 0
# nor shreds of what has gone
part, _ = label(np.tile(field.max(1) > 20, (3, 3)), np.ones((3, 3)))
small = np.bincount(part.ravel()) < 270
field[np.repeat(small[part][384:768, None, 384:768], 128, 1)] = 0
print('covered', (field.max(1) > 90).mean())
raw = field.tobytes() + read('detail') + read('probes0')[::4] + read('shape')
os.makedirs(out, exist_ok=True)
open(out + 'cumulus.bin', 'wb').write(gzip.compress(raw, 9, mtime=0))
print(len(raw), os.path.getsize(out + 'cumulus.bin'))
