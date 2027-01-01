"""Make the two small photo sheets used before a walker needs the full textures."""
from pathlib import Path
import json
from PIL import Image

root = Path('public/data/people')
with (root / 'people.bin').open('rb') as f:
    people = json.loads(f.read(int.from_bytes(f.read(4), 'little')))['people']
people = [p for p in people if p['name'] != 'Female_Child_02']
for hair, side, filename in [(False, 128, 'overview.webp'), (True, 64, 'locks.webp')]:
    names = [p['name'] for p in people if not hair or p['hair']]
    cols = 10
    count = len(names) * (1 if hair else 2)
    sheet = Image.new('RGBA' if hair else 'RGB', (cols * side, ((count + cols - 1) // cols) * side))
    for i, name in enumerate(names):
        with Image.open(root / (name + ('-hair.webp' if hair else '.webp'))) as src:
            j = i if hair else 2 * i
            sheet.paste(src.resize((side if hair else 2 * side, side), Image.Resampling.LANCZOS),
                        (j % cols * side, j // cols * side))
    sheet.save(root / filename, quality=91, method=6)
    print(filename, count, (root / filename).stat().st_size)
