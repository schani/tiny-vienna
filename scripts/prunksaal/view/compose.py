"""What one sees out of the State Hall's windows, from tiles taken in the city itself: compose.py <folder with square0..3, garden0..3> <view.webp>
Left half: the Josefsplatz, right half: the garden side. Across: 180 degrees, down: from 22 above to 38 below the horizon. Opacity: 0 where there is only sky."""
import json, sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, map_coordinates
src, out = sys.argv[1:3]
W, H, FOV, PITCH = 4096, 1024, np.radians(66), np.radians(-8)
az = (np.arange(W) + 0.5) / W * np.pi - np.pi / 2
el = np.radians(22 - (np.arange(H) + 0.5) / H * 60)
halves = []
for side, s in (('square', 1), ('garden', -1)):
    A, E = np.meshgrid(az, el)
    # az grows with x of the hall on either side
    d = np.stack([np.sin(A) * np.cos(E), np.sin(E), s * np.cos(A) * np.cos(E)], -1)
    total, weight = np.zeros((H, W, 4)), np.zeros((H, W, 1))
    for i in range(4):
        m = json.load(open(f'{src}/{side}{i}.json'))
        t = np.fromfile(f'{src}/{side}{i}.u16', np.uint16).reshape(m['H'], m['W'], 4)[::-1].astype(np.float32)
        t[..., :3] = (t[..., :3] / 8000) ** 2
        t[..., 3] = 1 - t[..., 3] / 65535
        yaw = np.radians(s * 90 + (i - 1.5) * 45)
        f = np.array([np.cos(yaw) * np.cos(PITCH), np.sin(PITCH), np.sin(yaw) * np.cos(PITCH)])
        r = np.array([-np.sin(yaw), 0, np.cos(yaw)])
        u = np.cross(r, f)
        z = d @ f
        x, y = (d @ r) / np.maximum(z, 1e-3) / np.tan(FOV / 2), (d @ u) / np.maximum(z, 1e-3) / np.tan(FOV / 2)
        w = np.where(z > 0.1, np.clip(1 - np.maximum(abs(x), abs(y)), 0, 1), 0) ** 2
        at = [(1 - y) / 2 * m['H'] - 0.5, (x + 1) / 2 * m['W'] - 0.5]
        got = np.stack([map_coordinates(t[..., c], at, order=1, mode='nearest') for c in range(4)], -1)
        total += got * w[..., None]; weight += w[..., None]
    p = total / np.maximum(weight, 1e-6)
    solid = p[..., 3] > 0.5
    # behind the edge of the sky the next house goes on, or it would show a pale rim
    near = distance_transform_edt(~(p[..., 3] > 0.98), return_distances=False, return_indices=True)
    rgb = p[..., :3][tuple(near)]
    band = solid & (np.degrees(E) > -6) & (np.degrees(E) < 12)
    lum = rgb @ [0.3, 0.6, 0.1]
    # the blue of the shade is that of the sky then; the hall's own sky comes on top. Plaster shall be of plaster's colour
    middle = np.median(rgb[band], 0)
    scale = 0.45 / np.percentile(lum[band], 75) * np.array([1.05, 1.0, 0.88]) * middle[1] / middle
    print(side, 'sky', round(1 - solid.mean(), 3), 'scale', scale.round(3), 'middle', middle.round(3))
    rgb = rgb * scale
    # what the sun had reached does not glare
    rgb = np.where(rgb > 0.5, 0.5 + 0.4 * (1 - np.exp(-(rgb - 0.5) / 0.4)), rgb)
    coded = np.where(rgb < 0.0031308, rgb * 12.92, 1.055 * rgb ** (1 / 2.4) - 0.055)
    halves.append(np.concatenate([coded, p[..., 3:]], -1))
im = Image.fromarray((np.concatenate(halves, 1).clip(0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')
im.save(out, quality=82, alpha_quality=80, method=6, exact=True)
