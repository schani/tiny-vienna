"""Measure the 2–20 mm band in walk-mode soft-rendered crops.

SHARP_CROPS=/tmp/views.json node scripts/check_sharpness.mjs houses
python -I scripts/check_surface_detail.py /tmp/views.json /tmp/view-*.png

Supply unscaled crops of the 2160 px walk view (e.g. view-monumental.png)
aimed from at to target. Approximate physical scale in the centre tangent
plane. A silhouette or obstruction can fool this metric. Review each crop.
"""
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageFilter

samples = json.loads(Path(sys.argv[1]).read_text())
focal = 1080 / np.tan(np.deg2rad(31))
print('name\tdistance\t2mm px\tband RMS/255\tmedian block RMS/255\tview')
for file in map(Path, sys.argv[2:]):
    name = file.stem.removeprefix('view-')
    sample = samples['houses/stock-' + name]
    depth = np.linalg.norm(np.subtract(sample['at'], sample['target']))
    pixels = .002*focal/depth
    image = Image.open(file).convert('L')
    # Gaussian half-amplitude wavelength is about 5.34 sigma.
    def smooth(wavelength):
        return np.array(image.filter(ImageFilter.GaussianBlur(float(wavelength/5.34))), dtype=float)
    band = smooth(pixels)-smooth(pixels*10)
    h, w = band.shape
    central = band[h//4:3*h//4,w//4:3*w//4]
    blocks = central[:central.shape[0]//10*10,:central.shape[1]//10*10].reshape(10,central.shape[0]//10,10,central.shape[1]//10)
    rms = np.sqrt(np.mean(blocks**2,axis=(1,3)))
    print(name,round(depth,3),round(pixels,2),round(np.sqrt(np.mean(central**2)),3),
          round(np.median(rms),3),sample['link'],sep='\t')

