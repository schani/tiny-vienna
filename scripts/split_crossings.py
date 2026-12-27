#!/usr/bin/env python3
"""Zebra crossings around a whole junction, one per arm. Run after build_roads.py:  split_crossings.py [checkout]

FMZK stores such crossings as one ring; every side of its hole is an arm, with bars at right angles to that side
(checked on the 2025 orthophoto). Changes public/data/roads-detail.json.
"""
import json
import os
import sys

from shapely.geometry import MultiPoint, Point, Polygon

from build_roads import OGD_DIR, P, geom_polys, load
from outline import SURFACE

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FILE = os.path.join(ROOT, "public", "data", "roads-detail.json")
# ring left open on one side (Schottengasse/Helferstorferstrasse corner): its inner corners
OPEN = [[(-278.4, -573.9), (-273.1, -581.3), (-260.3, -574.3), (-272.5, -566.5)]]
STEP, BAR = 1.0, 0.5


def crossings():
    with open(os.path.join(OGD_DIR, "fmzk-bays.json"), encoding="utf-8") as f:
        yield from json.load(f)["Zebrastreifen"]
    for f in load("FMZKVERKEHR1OGD"):
        if f["properties"].get("LAYER") == "Zebrastreifen":
            for poly in geom_polys(f["geometry"]):
                yield [[P(c) for c in ring] for ring in poly]


def arms(ring, hole):
    """Bars of the arms outside each side of the hole."""
    corners = list(MultiPoint(hole).minimum_rotated_rectangle.exterior.coords)[:4] if len(hole) != 4 else hole
    mid = Polygon(corners).centroid
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        length = ((bx - ax) ** 2 + (bz - az) ** 2) ** 0.5
        ux, uz = (bx - ax) / length, (bz - az) / length
        nx, nz = uz, -ux
        if (ax - mid.x) * nx + (az - mid.y) * nz < 0:
            nx, nz = -nx, -nz

        def strip(s, t):
            q = [(s, -1), (t, -1), (t, 7), (s, 7)]
            return Polygon([(ax + ux * u + nx * v, az + uz * u + nz * v) for u, v in q])

        n = int((length + STEP - BAR) // STEP)
        start = (length - (n - 1) * STEP - BAR) / 2
        bars = []
        for k in range(n):
            piece = strip(start + k * STEP, start + k * STEP + BAR).intersection(ring)
            for g in getattr(piece, "geoms", [piece]):
                if g.geom_type == "Polygon":
                    bars.append(g)
        full = sorted(g.area for g in bars)[len(bars) // 2]
        yield from (g for g in bars if g.area > full * 0.75)


with open(FILE, encoding="utf-8") as f:
    data = json.load(f)
rings = {}
for outer, *holes in crossings():
    ring = Polygon(outer, holes)
    ring = ring if ring.is_valid else ring.buffer(0)
    gaps = [h for h in holes if Polygon(h).area > 20]
    gaps += [q for q in OPEN if Polygon(outer).buffer(0).buffer(0.3).contains(Point(q[0])) and ring.distance(Polygon(q).centroid) > 1]
    if gaps and SURFACE.contains(ring.centroid):
        rings[tuple(round(v) for v in ring.centroid.coords[0])] = (ring, gaps[0])
bars = data["zebras"]
for at, (ring, hole) in rings.items():
    whole = ring.convex_hull
    old = len(bars)
    bars = [b for b in bars if not whole.contains(Polygon(list(zip(b[::2], b[1::2]))).centroid)]
    new = [[round(v, 2) for p in g.exterior.coords[:-1] for v in p] for g in arms(ring, hole)]
    print(at, old - len(bars), "->", len(new), "bars")
    bars = bars + new
data["zebras"] = bars
with open(FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, separators=(",", ":"), ensure_ascii=False)
