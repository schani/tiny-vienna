#!/usr/bin/env python3
"""
City base map for the bays of the outline (outline.py), which the WFS downloads in scripts/ogd do not reach.
Flächen-Mehrzweckkarte and Baukörpermodell as shapefiles (scripts/raw_fmzk, CC BY 4.0, Stadt Wien – data.wien.gv.at) from
https://www.wien.gv.at/ma41datenviewer/downloads/geodaten/fmzk_shp/<sheet>_fmzk.zip and .../fmzk_bkm/<tile>_bkm.zip.
Output: scripts/ogd/fmzk-bays.json, {layer: [[outer, hole, ...], ...]} in map metres, and `bkm` as [height, outer, hole, ...].
Needs numpy, shapely.
"""
import glob
import json
import os
import struct
import zipfile

import numpy as np
from shapely.geometry import box
from shapely.prepared import prep

from build_roofs import to_local
from outline import BAYS

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw_fmzk")
OUT = os.path.join(HERE, "ogd", "fmzk-bays.json")
SHEETS = ("35_3", "35_4")
WINDOW = (2050, 340000, 3620, 341700)  # map extent in EPSG:31256, easting and northing


def signed(r):
    return sum(r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1] for i in range(len(r)))


def shapes(path):
    """[(attributes, [[outer, hole, ...], ...])] in map metres."""
    with zipfile.ZipFile(path) as z:
        n = {x[-3:].lower(): x for x in z.namelist()}
        dbf, shp, shx = z.read(n["dbf"]), z.read(n["shp"]), z.read(n["shx"])
        enc = "utf-8" if "cpg" in n else "latin-1"
    count, head, size = struct.unpack("<IHH", dbf[4:12])
    fields, o = [], 32
    while dbf[o] != 13:
        fields.append((dbf[o:o + 11].split(b"\0")[0].decode(), dbf[o + 16]))
        o += 32
    index = struct.unpack(f">{2 * count}I", shx[100:100 + 8 * count])
    for i in range(count):
        a = index[2 * i] * 2 + 8
        if struct.unpack("<I", shp[a:a + 4])[0] % 10 != 5:
            continue
        b = struct.unpack("<4d", shp[a + 4:a + 36])
        if b[2] < WINDOW[0] or b[0] > WINDOW[2] or b[3] < WINDOW[1] or b[1] > WINDOW[3]:
            continue
        parts, points = struct.unpack("<II", shp[a + 36:a + 44])
        starts = [*struct.unpack(f"<{parts}I", shp[a + 44:a + 44 + 4 * parts]), points]
        q = np.frombuffer(shp, "<f8", 2 * points, a + 44 + 4 * parts).reshape(-1, 2)
        x, y = to_local(q[:, 0], q[:, 1])
        rings = [[[round(float(u), 2), round(float(v), 2)] for u, v in zip(x[s:e - 1], y[s:e - 1])] for s, e in zip(starts, starts[1:])]
        polys = []
        for r in rings:
            if len(r) < 3:
                continue
            # outer rings run clockwise in the source, holes the other way
            if not polys or signed(r) * first > 0:
                first = signed(r) if not polys else first
                polys.append([r])
            else:
                polys[-1].append(r)
        attrs, p = {}, head + i * size + 1
        for name, width in fields:
            attrs[name] = dbf[p:p + width].decode(enc).strip()
            p += width
        yield attrs, polys


def main():
    near = prep(BAYS.buffer(30))
    out, seen = {}, set()
    for sheet in SHEETS:
        for t, polys in shapes(os.path.join(RAW, f"{sheet}_fmzk.zip")):
            for p in polys:
                xs, zs = zip(*p[0])
                if near.intersects(box(min(xs), min(zs), max(xs), max(zs))):
                    out.setdefault(t["LAYER"], []).append(p)
    out["bkm"] = []
    for path in sorted(glob.glob(os.path.join(RAW, "*_bkm.zip"))):
        for t, polys in shapes(path):
            if t["LAYER"] != "Gebäude":
                continue
            try:
                h = float(t["O_KOTE"]) - float(t["HOEHE_DGM"])
            except ValueError:
                h = float(t["H_KLASSE"] or 0) * 3.5
            for p in polys:
                xs, zs = zip(*p[0])
                key = (round(sum(xs) / len(xs), 1), round(sum(zs) / len(zs), 1))
                if key not in seen and near.intersects(box(min(xs), min(zs), max(xs), max(zs))):
                    seen.add(key)
                    out["bkm"].append([round(h, 1), *p])
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"), ensure_ascii=False)
    print({k: len(v) for k, v in out.items()})


if __name__ == "__main__":
    main()
