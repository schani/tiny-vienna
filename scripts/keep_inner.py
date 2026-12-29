#!/usr/bin/env python3
"""
After the outline has grown: street furniture that stood inside the old outline comes back as it was, with everything that was
settled, looked up in photographs or put right by hand; only beyond it stays what build_streetscape.py has just found.
Usage: keep_inner.py <commit with the old outline and data>
"""
import json
import os
import subprocess
import sys

from shapely.geometry import Point, Polygon
from shapely.prepared import prep

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
PATH = "public/data/streetscape.json"


def show(path):
    return json.loads(subprocess.run(["git", "show", f"{sys.argv[1]}:{path}"], cwd=ROOT, capture_output=True, check=True).stdout)


def position(e):
    if isinstance(e, dict):
        return (e["x"], e["z"]) if "x" in e else tuple(e["pts"][:2]) if not isinstance(e["pts"][0], list) else tuple(e["pts"][0])
    if isinstance(e[0], list):
        return tuple(e[0][:2])
    numbers = [v for v in e if not isinstance(v, str)]
    if numbers and isinstance(numbers[-1], list):
        return tuple(numbers[-1][:2])
    return tuple(numbers[:2])


def main():
    was = prep(Polygon(show("src/outline.json")).buffer(-1.7, join_style=2))
    old = show(PATH)
    path = os.path.join(ROOT, PATH)
    with open(path, encoding="utf-8") as f:
        new = json.load(f)
    for k in list(new) + [k for k in old if k not in new]:
        a, b = old.get(k), new.get(k, [])
        if k == "sources" or not isinstance(a, list):
            continue
        spots = {}
        for e in a:
            x, z = position(e)
            spots.setdefault((int(x // 3), int(z // 3)), []).append((x, z))
        near = lambda x, z: any((x - p) ** 2 + (z - q) ** 2 < 6.25 for i in (-1, 0, 1) for j in (-1, 0, 1) for p, q in spots.get((int(x // 3) + i, int(z // 3) + j), ()))
        if k == "signs":  # name plates: also inside, on houses that carried none and where the name is not to be read nearby
            more = [e for e in b if not near(e[0], e[1]) and all(o[3] != e[3] or (o[0] - e[0]) ** 2 + (o[1] - e[1]) ** 2 > 2025 for o in a)]
        else:
            more = [e for e in b if not was.contains(Point(position(e))) and not near(*position(e))]
        new[k] = a + more
        print(f"{k:14s} {len(a)} + {len(more)} (built {len(b)})")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(new, f, separators=(",", ":"), ensure_ascii=False)


main()
