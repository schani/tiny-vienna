"""Pack day/night radiance and lossless axial depth from a capture directory."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps
import numpy as np
import sys

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)


def web(im, name, quality=93):
    im.save(out / (name + '.webp'), quality=quality, method=4)


def exterior():
    for name in ['plaster', 'granite', 'wood']:
        image = Image.frombytes('RGBA', (1024, 1024), Path(name+'.rgba').read_bytes())
        web(image.convert('RGB').resize((768, 768), Image.Resampling.LANCZOS), name, 91)
    for name in ['street', 'lamps']:
        image = Image.frombytes('RGB', (3584, 1536), Path(name+'.rgb').read_bytes())
        web(image.resize((2240, 960), Image.Resampling.LANCZOS), name, 87)


def interior():
    # The high byte in red and low byte in green survive PNG decoding.
    depth = np.zeros((3072, 6144, 3), np.uint8)
    for i in range(9):
        x, y = (i % 3)*2048, (i//3)*1024
        raw = np.fromfile(f'depth{i+8}.raw', np.uint8).reshape(1024, 2048, 2)
        depth[y:y+1024, x:x+2048, :2] = raw
    Image.fromarray(depth).save(out / 'range.png', compress_level=6)
    Image.fromarray(depth[:, :, 0]).resize((768,384)).save(out / 'guide.png')
    del depth
    for time in ['day','night']:
        def get(i):
            return Image.open(f'{time}{i}.webp')
        eggs = Image.new('RGB', (3840,1280))
        for i in range(3):
            eggs.paste(get(i), (1280*i,0))
        web(eggs, f'eggs-{time}', 95)
        room = Image.new('RGB', (4608,2304))
        for i, at in enumerate([(0,0),(2304,0),(0,1152),(1536,1152),(3072,1152)]):
            room.paste(get(i+3), at)
        web(room, f'room-{time}', 92)
        # Encode row by row to avoid holding two copies of the full atlas.
        for row in range(3):
            band=Image.new('RGBA',(6144,1024))
            for col in range(3):
                band.paste(get(8+row*3+col),(2048*col,0))
            web(band, f'counter-{time}-{row}', 94)


if 'exterior' in sys.argv:
    exterior()
else:
    interior()
