"""python -I scripts/dom_far.py <basisu> [--check]
Repaints the paintings on the small sheet public/data/dom-pictures.jpg out of the fine sheets dom-choir.ktx2 and
dom-aisles.ktx2, so that a painting keeps its colours when the fine one fades in. Run it after scripts/dom_detail.py.
With --check it only measures: every painting in 24 by 36 fields, in Lab. Needs Pillow and numpy.
"""
from pathlib import Path
import re, subprocess, sys, tempfile
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
small = root/'public/data/dom-pictures.jpg'
places = {n: [float(v) for v in p.split(',')] for n, p in re.findall(r'(\w+): \[([\d., ]+)\]', (root/'src/geometry/dom/sheet.ts').read_text())}
cuts = re.findall(r"\['(\w+)', (choir|aisles), (\d+), (\d+), (\d+), (\d+)\]", (root/'src/render/domDetail.ts').read_text())
assert len(cuts) >= 9, 'the list in domDetail.ts reads differently now'

def unpack(name):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([sys.argv[1], '-unpack', '-no_ktx', '-max_threads', '4', str(root/f'public/data/dom-{name}.ktx2')], cwd=d, check=True, stdout=subprocess.DEVNULL)
        return Image.open(next(Path(d).glob('*_rgb_ASTC*_level_0_*.png'))).convert('RGB')

def lab(m):
    a = np.asarray(m.resize((24, 36), Image.BOX))/255
    a = np.where(a > .04045, ((a+.055)/1.055)**2.4, a/12.92)
    x = a@np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]])/[.9505, 1, 1.089]
    f = np.where(x > .008856, np.cbrt(x), 7.787*x+16/116)
    return np.stack([116*f[..., 1]-16, 500*(f[..., 0]-f[..., 1]), 200*(f[..., 1]-f[..., 2])], -1)

photo = Image.open(small)
tables, chroma = photo.quantization, 0 if photo.layer[0][1] == 1 else 2
sheet = photo.convert('RGB')
W, H = sheet.size
fine = {name: unpack(name) for name in ('choir', 'aisles')}
worst = 0
for name, on, *rect in cuts:
    x, y, w, h = map(int, rect)
    l, b, r, t = places[name]
    x0, y0, x1, y1 = round(l*W), round((1-t)*H), round(r*W), round((1-b)*H)
    m = fine[on].crop((x, y, x+w, y+h))
    off = np.sqrt(((lab(sheet.crop((x0, y0, x1, y1)))-lab(m))**2).sum(-1))
    worst = max(worst, off.mean())
    print(f'{name:10} {x1-x0}x{y1-y0} of {w}x{h}, colour off by {off.mean():.1f} on average, {off.max():.1f} at most')
    if '--check' not in sys.argv:
        m = m.resize((x1-x0, y1-y0), Image.LANCZOS)
        sheet.paste(m.resize((x1-x0+8, y1-y0+8)), (x0-4, y0-4))
        sheet.paste(m, (x0, y0))
if '--check' in sys.argv:
    sys.exit(int(worst > 1.5))
sheet.save(small, qtables=tables, subsampling=chroma, optimize=True, progressive=True)
