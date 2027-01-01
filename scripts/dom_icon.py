"""python -I scripts/dom_icon.py bwag.jpg januar.jpg nepo.jpg
C.Stadler/Bwag, CC BY-SA 4.0. First input is the original, 2598 × 3898.
Other two are 1920-wide Commons versions of Ricardalovesmonuments'
Stephansdom innere Seitenaltäre 3 and 6. See dom-inside/credits.json.
"""
import sys
from PIL import Image, ImageFilter
import numpy as np

image = Image.open(sys.argv[1]).convert('RGB')
assert image.size == (2598, 3898)
# Inside edges of the mount. Preserve the joint and the painted surround.
panel = image.transform((680, 964), Image.Transform.QUAD,
                        (944, 1204, 939, 2160, 1626, 2146, 1601, 1211),
                        Image.Resampling.BICUBIC)
# Reflection of the high windows in the glazing, sampled on the dark outer
# band. The veil is stronger and cooler at the top, weaker at the foot.
y = np.linspace(0, 1, panel.height)[:, None, None]
veil = (1-y)**2 * [72, 83, 98] + [35, 34, 34]
rgb = np.clip((np.asarray(panel)-veil)*1.47 + 12, 0, 255)
panel = Image.fromarray(rgb.astype('uint8'))
sheet = Image.new('RGB', (1600, 1024), '#302318')
sheet.paste(panel.filter(ImageFilter.UnsharpMask(1.25, 65, 4)), (8, 8))

# Clear the altar furniture at the bottom. Use only the picture within
# the gilt sight edge. No replacement for the obscured margins.
def rectified(path, scale, quad, size, xy, black, gain):
    source = Image.open(path).convert('RGB')
    points = tuple(v * source.width / scale for v in quad)
    crop = source.transform(size, Image.Transform.QUAD, points, Image.Resampling.BICUBIC)
    rgb = np.clip((np.asarray(crop).astype(float) - black) * gain + 9, 0, 255)
    sheet.paste(Image.fromarray(rgb.astype('uint8')).filter(ImageFilter.UnsharpMask(1.4, 50, 3)), xy)

rectified(sys.argv[2],450,(164,268,169,496,279,492,276,270),(476,976),(704,8),10,1.03)
rectified(sys.argv[3],520,(185,267,175,467,278,468,271,268),(384,752),(1196,8),30,1.85)
rectified(sys.argv[3],520,(196,123,196,226,265,226,265,123),(248,224),(1196,780),12,.92)
sheet.save('public/data/dom-icons.webp', quality=92)
