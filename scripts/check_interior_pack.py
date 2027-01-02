"""python -I scripts/check_interior_pack.py original-interiors-directory [slug ...]

Check after pack_interior_depth.py and trim_interior_mips.mjs. The reference
is a copy of the same bake, before conversion. A different room bake is not
a valid reference. Compare each KTX2 level and its universal slice record
by content because offsets necessarily move as the header shrinks.
"""
import gzip
import json
from pathlib import Path
import struct
import sys

from PIL import Image

root = Path(__file__).resolve().parents[1]
base = root / 'public/data/interiors'


def section(data, at, n):
    if not n or at + n > len(data):
        raise ValueError(f'Invalid KTX range at {at} for {n} bytes')
    return data[at:at+n]


def levels(data, count):
    number, scheme = struct.unpack_from('<II', data, 40)
    off, size = struct.unpack_from('<QQ', data, 64)
    if number < count or scheme != 5 or size != 12 * number:
        raise ValueError('Expected complete XUASTC mip levels')
    # Colour transfer, channel interpretation and key/value metadata
    # must move intact with the sampled mip payloads.
    for at in (48, 56):
        start, length = struct.unpack_from('<II', data, at)
        yield section(data, start, length) if length else b''
    for index in range(count):
        start, length, raw = struct.unpack_from('<QQQ', data, 80 + 24 * index)
        yield raw, section(data, start, length), section(data, off + 12 * index, 12)


def verify(slug, prior):
    folder = base / slug
    near = ('display',1296,1) if (folder/'display').exists() else ('detail',1200,4)
    for sub, rows, tiles in [('', 1296, 1), near]:
        old = prior / slug / sub
        new = folder / sub
        source = old / 'range.gz'
        reference = gzip.decompress(source.read_bytes()) if source.exists() else None
        if reference is not None and len(reference) != tiles * rows * 1920:
            raise ValueError(source)
        for index in range(tiles):
            name = 'range.webp' if tiles==1 else f'range{index}.webp'
            path = new / name
            size = 1920 * rows
            with Image.open(path) as image:
                samples = image.convert('L').tobytes()
                if image.size != (1920, rows):
                    raise ValueError(path)
            if reference is None:
                with Image.open(old / name) as original:
                    expected = original.convert('L').tobytes()
            else:
                expected = reference[size * index:size * (index + 1)]
            if samples != expected:
                raise ValueError(f'Changed depth at {path}')
            print(path.relative_to(base), size, 'depth bytes identical')
            for light in (('day','lamp','paper') if sub=='display' else ('day','lamp')):
                colour = light + (str(index) if tiles==4 else '') + '.ktx2'
                before = (old / colour).read_bytes()
                after = (new / colour).read_bytes()
                # Detail calls decode(b, 1). Base uploads 5 levels for ASTC
                # and 2 for BC7, and sets TEXTURE_MAX_LEVEL accordingly.
                keep = 1 if tiles==4 else 5
                if struct.unpack_from('<I', after, 40)[0] != keep:
                    raise ValueError(f'Unexpected level count in {new / colour}')
                if before[:40] != after[:40] or list(levels(before, keep)) != list(levels(after, keep)):
                    raise ValueError(f'Changed sampled mip in {new / colour}')
                print((new / colour).relative_to(base), 'identical levels', list(range(keep)))


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    rooms = json.loads((root / 'src/geometry/interiors.json').read_text())
    slugs = sys.argv[2:] or [room['slug'] for room in rooms]
    for slug in slugs:
        verify(slug, Path(sys.argv[1]))
    print(len(slugs), 'shops verified')
