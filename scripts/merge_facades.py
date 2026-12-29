#!/usr/bin/env python3
"""Puts the notes on house fronts that were made quarter by quarter into public/data/facades.json.

  python3 scripts/merge_facades.py <notes.json …>

Each file is {id: FacadeRecord}. What facades.json already says about a house stays. Wings, light wells and set-back storeys of the edge blocks have
no street front and no note of their own: they take colour and kind of the house with the same address, or else of the noted house they lean on longest.
Such records are marked `like:<id>` in `photo` and made again at each run.
"""
import json
import math
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / 'public/data'
SHARED = ('wall', 'kind', 'win', 'trim')


def main() -> None:
    facades = {k: v for k, v in json.loads((DATA / 'facades.json').read_text()).items() if not v['photo'].startswith('like:')}
    before = len(facades)
    for path in sys.argv[1:]:
        for key, note in json.loads(Path(path).read_text()).items():
            facades.setdefault(key, note)
    noted = len(facades)

    context = json.loads((DATA / 'roads-detail.json').read_text())['context']
    meta = json.loads((DATA / 'context-meta.json').read_text())
    parts = {f'context-{i}': ([row[k:k + 2] for k in range(2, len(row), 2)], meta[i][1], row[0]) for i, row in enumerate(context)}

    by_address: dict[str, str] = {}
    for key, (_, address, _) in parts.items():
        if address and key in facades and facades[key].get('wall'):
            by_address.setdefault(address, key)

    # points every 1.5 m along the outlines of noted houses, in squares of 2 m
    near: dict[tuple[int, int], set[str]] = {}
    walk = {}
    for key, (ring, _, _) in parts.items():
        pts = []
        for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
            n = max(1, round(math.hypot(bx - ax, bz - az) / 1.5))
            pts += [(ax + (bx - ax) * i / n, az + (bz - az) * i / n) for i in range(n)]
        walk[key] = pts
        if key in facades and facades[key].get('wall'):
            for x, z in pts:
                near.setdefault((round(x / 2), round(z / 2)), set()).add(key)

    for key in parts:
        if key in facades:
            continue
        like = by_address.get(parts[key][1])
        if not like:
            count: dict[str, int] = {}
            for x, z in walk[key]:
                for other in {k for i in (-1, 0, 1) for j in (-1, 0, 1) for k in near.get((round(x / 2) + i, round(z / 2) + j), ())}:
                    count[other] = count.get(other, 0) + 1
            like = max(count, key=lambda k: (count[k], k)) if count else None
            if not like or count[like] < 0.35 * len(walk[key]):
                continue
        facades[key] = {k: facades[like][k] for k in SHARED if k in facades[like]} | {'photo': f'like:{like}'}

    (DATA / 'facades.json').write_text('{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in facades.items()) + '\n}\n')
    print(f'{before} records, {noted - before} new notes, {len(facades) - noted} parts like the house round them')


if __name__ == '__main__':
    main()
