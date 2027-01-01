"""python -I scripts/shop_art.py folder
Supply the Commons files in reference/photos/shop-art.json as 00.jpg to 63.jpg
in catalogue order. Use the 500 px versions (960 px for 01).
"""
from PIL import Image, ImageOps, ImageDraw
from pathlib import Path
import json, sys

catalogue = json.loads(Path('reference/photos/shop-art.json').read_text())
assert len(catalogue) == len({work['source'] for work in catalogue}) == 64
tile = 320
sheet = Image.new('RGB', (8 * tile, 8 * tile))
for i in range(64):
    original = ImageOps.exif_transpose(Image.open(Path(sys.argv[1]) / f'{i:02}.jpg')).convert('RGB')
    # Size in the frame's physical aspect. Resample into the square slot last.
    size = (400, 320) if i % 2 == 0 else (320, 400)
    paper = ['#d6c5a6', '#c3b496', '#c9baa3', '#b9aa94'][i % 4]
    mount = Image.new('RGB', size, paper)
    art = ImageOps.contain(original, (size[0]-32, size[1]-32), Image.Resampling.LANCZOS)
    x, y = (size[0]-art.width)//2, (size[1]-art.height)//2
    draw = ImageDraw.Draw(mount)
    draw.rectangle((x-3, y-3, x+art.width+2, y+art.height+2), '#675441')
    draw.rectangle((x-1, y-1, x+art.width, y+art.height), '#eddec6')
    mount.paste(art, (x,y))
    sheet.paste(mount.resize((tile,tile),Image.Resampling.LANCZOS), (tile*(i%8),tile*(i//8)))
sheet.save('public/data/shop-art.webp',quality=87,method=5)
