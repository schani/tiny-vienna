"""One workshop operation. Imports come only from the checkout and installed packages."""
import argparse
import importlib
import os
from pathlib import Path
import re
import subprocess
import sys

sys.dont_write_bytecode = True
source = Path(__file__).resolve().parent
sys.path.insert(0, str(source))
parser = argparse.ArgumentParser()
parser.add_argument('id', type=str)
parser.add_argument('stage', choices=['prepare', 'bundle', 'normals', 'volume', 'inspect_volume', 'fit', 'heads', 'export'])
args = parser.parse_args()
if not re.fullmatch(r'[a-z][a-z0-9_-]+', args.id):
    parser.error('invalid work id')
path = source / (args.id.replace('-', '_') + '.py')
if not path.exists():
    parser.error(f'no configuration {path.name}')
cfg = importlib.import_module(path.stem)
sys.modules['config'] = cfg
work = Path(os.environ['WORK']).resolve()
work.mkdir(exist_ok=True, parents=True)
os.chdir(work)
if args.stage == 'prepare':
    import cv2 as cv
    import numpy as np
    Path('pilot').mkdir(exist_ok=True)
    subprocess.run(['cc', '-O3', '-shared', '-fPIC', str(source / 'raster.c'), '-o', 'draw.so'], check=True)
    for i, (file, title, author, license) in enumerate(cfg.photos):
        print(file, author, license, 'https://commons.wikimedia.org/wiki/File:' + title.replace(' ', '_'))
        if not author or not license or not Path('data', file).is_file():
            raise ValueError(f'Missing source or credit for {file}')
        if i > 1:
            continue
        im = cv.imread(str(Path('data', file)))
        if im is None:
            raise ValueError(file)
        if i == 0:
            margin=getattr(cfg, 'left_margin', 0)
            if abs(im.shape[1] * cfg.height / im.shape[0] + margin - cfg.width) > 1:
                raise ValueError('Photo dimensions do not match the trace')
            command=['magick','data/'+file,'-thumbnail',f'{cfg.width-margin}x{cfg.height}']
            if margin:
                command+=['-gravity','east','-background','#888888','-extent',f'{cfg.width}x{cfg.height}']
            subprocess.run(command+['full.jpg'],check=True)
        for name, (x, y, w) in (cfg.boxes if i == 0 else cfg.secondary).items():
            if not re.fullmatch('[A-Za-z0-9_-]+', name):
                raise ValueError(name)
            if i == 0: x-=margin
            k = im.shape[0] / cfg.height
            transform = cv.getRotationMatrix2D((0, 0), 0, 2 / k) + [[0, 0, -2*x], [0, 0, -2*y]]
            crop = cv.warpAffine(im, transform, (2*w, 2*w), borderMode=cv.BORDER_REPLICATE)
            target = Path('pilot', name + '.png')
            png = cv.imencode('.png', crop)[1].tobytes()
            if not target.exists() or target.read_bytes() != png:
                for suffix in ['enc.npz', 'ctrl.npz', 'pred.npz', 'dec.npz', '-normal.npy', '-normal.png']:
                    Path('pilot', name + suffix).unlink(missing_ok=True)
                target.write_bytes(png)
else:
    importlib.import_module(args.stage)
