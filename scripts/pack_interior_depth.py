"""Convert baked shop depth maps (range.gz, detail/range.gz) to lossless WebP.

Usage:
  python -I scripts/pack_interior_depth.py [slug ...]

Preserves every row verbatim (1920x1296 base -> range.webp, 4800x1920 detail ->
four 1920x1200 tiles range0..3.webp), including any guide or board data stored
in the bottom 96 rows or margins. Writes untagged VP8L with no ICCP/EXIF/XMP
chunks, verifies 100% bit-exact round-trip before removing each .gz file, and
updates src/geometry/interiors.json via interiors/engine/register.mjs.
"""
from concurrent.futures import ThreadPoolExecutor
import gzip
import io
from pathlib import Path
import struct
import subprocess
import sys

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'public/data/interiors'


def verify_vp8l_untagged(data: bytes, width: int, height: int) -> None:
    if data[:4] != b'RIFF' or data[8:12] != b'WEBP':
        raise ValueError('Not a WebP file')
    pos = 12
    saw_vp8l = False
    while pos + 8 <= len(data):
        fourcc = data[pos:pos + 4]
        sz = struct.unpack_from('<I', data, pos + 4)[0]
        if fourcc in (b'ICCP', b'EXIF', b'XMP '):
            raise ValueError(f'Unexpected metadata/profile chunk {fourcc!r}')
        if fourcc == b'VP8L':
            if data[pos + 8] != 0x2f:
                raise ValueError('Bad VP8L signature')
            bits = struct.unpack_from('<I', data, pos + 9)[0]
            w, h = (bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1
            if (w, h) != (width, height):
                raise ValueError(f'Expected {width}x{height}, got {w}x{h}')
            saw_vp8l = True
        elif fourcc == b'VP8 ':
            raise ValueError('Lossy VP8 chunk in depth map')
        pos += 8 + sz + (sz & 1)
    if not saw_vp8l:
        raise ValueError('Missing VP8L chunk')


def encode_exact(arr: np.ndarray) -> bytes:
    h, w = arr.shape
    buf = io.BytesIO()
    Image.fromarray(arr).save(buf, format='WEBP', lossless=True, quality=100, method=6)
    data = buf.getvalue()
    verify_vp8l_untagged(data, w, h)
    back = np.asarray(Image.open(io.BytesIO(data)).convert('L'), dtype=np.uint8)
    if not np.array_equal(arr, back):
        raise ValueError('Lossless WebP round-trip mismatch')
    return data


def convert_room(room_dir: Path) -> tuple[str, int, int]:
    orig = new = 0
    src = room_dir / 'range.gz'
    if src.exists():
        orig += src.stat().st_size
        arr = np.frombuffer(gzip.decompress(src.read_bytes()), np.uint8).reshape(1296, 1920)
        data = encode_exact(arr)
        (room_dir / 'range.webp').write_bytes(data)
        src.unlink()
        new += len(data)
    dsrc = room_dir / 'detail' / 'range.gz'
    if dsrc.exists():
        orig += dsrc.stat().st_size
        arr = np.frombuffer(gzip.decompress(dsrc.read_bytes()), np.uint8).reshape(4800, 1920)
        for i in range(4):
            data = encode_exact(arr[i * 1200:(i + 1) * 1200])
            (room_dir / 'detail' / f'range{i}.webp').write_bytes(data)
            new += len(data)
        dsrc.unlink()
    return room_dir.name, orig, new


def main() -> None:
    slugs = sys.argv[1:]
    rooms = [BASE / s for s in slugs] if slugs else sorted(p for p in BASE.iterdir() if p.is_dir())
    tot_o = tot_n = 0
    with ThreadPoolExecutor(4) as pool:
        for name, o, n in pool.map(convert_room, rooms):
            if not o:
                continue
            tot_o += o
            tot_n += n
            print(f'{name:20s} {o/1e3:6.1f}K -> {n/1e3:6.1f}K (-{(o-n)/1e3:5.1f}K, {100*(o-n)/o:4.1f}%)', flush=True)
    if tot_o:
        print(f'TOTAL: {tot_o/1e6:.3f} MB -> {tot_n/1e6:.3f} MB (saved {(tot_o-tot_n)/1e6:.3f} MB, {100*(tot_o-tot_n)/tot_o:.1f}%)')
    subprocess.run(['node', str(ROOT / 'interiors/engine/register.mjs')], cwd=ROOT, check=True)


if __name__ == '__main__':
    main()
