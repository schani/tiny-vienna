"""Pack Embree's views into three atlases per light state, in row order."""
from pathlib import Path
from PIL import Image
import sys

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
for label, start, cols, rows in [('window', 0, 5, 5), ('salon', 25, 3, 2)]:
    for kind in ['day', 'night', 'depth']:
        if kind == 'depth' and label == 'salon':
            continue
        depth = kind == 'depth'
        suffix = '.png' if depth else '.webp'
        for i in range(cols * rows):
            tile = Image.open(f'{kind}{start+i}{suffix}')
            if not i:
                w, h = tile.size
                atlas = Image.new('L' if depth else 'RGBA', (cols*w, rows*h))
            assert tile.size == (w,h)
            atlas.paste(tile, (i % cols*w, i // cols*h))
        atlas.save(out / (label+'-'+kind+suffix), quality=93, method=4)
