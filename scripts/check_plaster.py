"""Measure spatial contrast on a Vienna wall and on walk-camera test panels.

python -I scripts/check_plaster.py 1210_Schenkendorfgasse_59.jpg Gonzagagasse_01.JPG wall-{sun,shade}{0.15,1,4}.png

Use the 3840px version of H.Wolfgang's photograph (CC BY-SA 4.0)
https://commons.wikimedia.org/wiki/File:1210_Schenkendorfgasse_59.jpg
The 1640px plate is assumed to be Vienna's standard 330 mm wide. The
historic casting, perspective and camera processing limit accuracy.
The second reference is Buchhändler’s Gonzagagasse 01 (CC BY-SA 4.0)
https://commons.wikimedia.org/wiki/File:Gonzagagasse_01.JPG
Use the model plate height of 303 mm (streetscape.ts) as an approximation.
Both crops show diffuse daylight, on the right above and below the plate.
Use unscaled centre crops of a front-on plaster wall at DPR 2, 1080 CSS
pixels, 62° vertical field. Light a second set from 30° above the plane.
Compare spread, not exposure. The same wall is in the shade at its corners.
"""
from pathlib import Path
import re
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter


def measure(name, image, ppm):
    rgb = np.asarray(image.convert('RGB'), np.float32) / 255
    y = np.where(rgb > .04045, ((rgb + .055) / 1.055)**2.4, rgb / 12.92) @ [.2126, .7152, .0722]
    light = 116 * np.where(y > .008856, np.cbrt(y), 7.787*y + 16/116) - 16
    # A Gaussian's half-amplitude wavelength is 5.34 times its sigma.
    band = gaussian_filter(light, .002*ppm/5.34) - gaussian_filter(light, .020*ppm/5.34)
    print(name, round(light.mean(), 3), round(band.std(), 3), sep='\t')


photo = Image.open(sys.argv[1])
if photo.size != (3840, 2560):
    raise ValueError('Use the 3840 × 2560 px reference.')
print('sample\tmean L*\t2–20 mm std L*')
measure('photo sun', photo.crop((1830, 110, 2760, 855)), 1640/.33)
measure('photo shade SE', photo.crop((3030, 2110, 3620, 2520)), 1640/.33)
measure('photo shade NW', photo.crop((10, 15, 350, 300)), 1640/.33)
fine = Image.open(sys.argv[2])
if fine.size != (4608, 3456):
    raise ValueError('Use the 4608 × 3456 px Gonzagagasse reference.')
measure('Gonzagagasse above', fine.crop((2850, 20, 4290, 492)), 1058/.303)
measure('Gonzagagasse below', fine.crop((2850, 2530, 4220, 3000)), 1058/.303)
for view in map(Path, sys.argv[3:]):
    distance = float(re.search(r'[\d.]+$', view.stem)[0])
    measure(view.stem, Image.open(view), 1080/np.tan(np.deg2rad(31))/distance)
