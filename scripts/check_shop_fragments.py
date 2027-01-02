"""python -I scripts/check_shop_fragments.py /path/to/basisu [--lamp] [slug ...]

Probe the actual packed rooms through the walking shader at an eye height
of 1.68 m. Count isolated high-contrast fragments at depth discontinuities.
Each flag is a visible pixel with at most two similar neighbours in its
3x3 footprint, in both luminance (32/255) and depth (15 cm). Thin real
edges may score too, so compare fixed views and inspect the masks. This
isolates the captures, excluding runtime blinds and street reflections.
Set SHOP_VIEWS to an existing directory to inspect the render and mask.
"""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_shop_switch import captures, root, shader


def view(folder, inputs, eye):
    width, height = 900, 480
    frag = '#version 300 es\nprecision highp float; precision highp int;\n' + shader + f"""
    out vec4 result;
    void main(){{
      vec2 slope=(gl_FragCoord.xy-vec2({width/2},{height/2}))/450.;
      vec2 origin=vec2({eye},1.68);
      vec2 pos=(origin+0.65*slope-vec2(0.,iRoom[0].z))/iSize[0].xy+vec2(.5,0.);
      if(any(lessThan(pos,vec2(0.)))||any(greaterThan(pos,vec2(1.)))){{result=vec4(0.);return;}}
      float z;
      vec3 c=iWindow(0,pos,slope,0.,0.,.65,z);
      result=vec4(sqrt(max(c,vec3(0.))),sqrt(max(z,0.)/iSize[0].z));
    }}"""
    raw = subprocess.check_output([folder/'probe', str(width), str(height), inputs], input=frag.encode())
    return np.frombuffer(raw, dtype='u1').reshape(height, width, 4)[::-1].copy()


def fragments(image, depth):
    rgb = image[:, :, :3].astype('f')
    y = rgb @ np.array([.2126, .7152, .0722], dtype='f')
    z = (image[:, :, 3].astype('f') / 255)**2 * depth

    def isolated(field, threshold, depth_only=False):
        windows = np.lib.stride_tricks.sliding_window_view(field, (3, 3))
        same = abs(windows - field[1:-1, 1:-1, None, None]) < threshold
        return (same.sum((2, 3)) <= 3) & ((windows.min((2, 3)) > 0) if depth_only else True)

    return np.pad(isolated(y, 32) & isolated(z, .15, depth_only=True), 1)


def audit(folder, room, light):
    slug = room['slug']
    inputs = captures(folder, room, light)
    count = area = 0
    offset = min(.75, room['w'] * .25)
    for eye in (0., offset, -offset):
        image = view(folder, inputs, eye)
        mask = fragments(image, room['d'])
        count += mask.sum()
        area += (image[:, :, 3] > 0).sum()
        if os.environ.get('SHOP_VIEWS'):
            file = Path(os.environ['SHOP_VIEWS']) / f'{slug}-{light}-{eye}.png'
            Image.fromarray(image[:, :, :3]).save(file)
            Image.fromarray(image[:, :, 3]).save(file.with_suffix('.depth.png'))
            Image.fromarray(mask).save(file.with_suffix('.mask.png'))
    return round(1e6 * count / area, 1), slug, count, area


if __name__ == '__main__':
    os.environ.update(EGL_PLATFORM='surfaceless', LIBGL_ALWAYS_SOFTWARE='1', LP_NUM_THREADS='4')
    light = 'lamp' if '--lamp' in sys.argv else 'day'
    slugs = [s for s in sys.argv[2:] if s != '--lamp']
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        subprocess.run(['cc', root/'scripts/room_probe.c', '-o', folder/'probe', '-lEGL', '-lGLESv2'], check=True)
        shops = json.loads((root/'src/geometry/interiors.json').read_text())
        scores = [audit(folder, r, light) for r in shops if not slugs or r['slug'] in slugs]
        print('per MP\tshop\tfragments\tvisible pixels')
        for row in sorted(scores, reverse=True):
            print(*row, sep='\t')
