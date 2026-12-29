#!/usr/bin/env python3
"""Garage ramps and river beds for public/data/roads-detail.json: outlines from the OSM retaining walls and fences
(Stephansplatz: city surface records), centre lines from the OSM service ways, street level -> mouth.
The beds and other openings are the `cuts` that landmarks bring with them (src/geometry/landmarks/<key>.json).
build_roads.py calls cut_ramps(); run alone, it does the same to the existing file."""
import glob
import itertools
import json
import os

import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import linemerge, unary_union

SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src")
LANDMARKS = f"{SRC}/geometry/landmarks/*.json"
PLANS = f"{SRC}/geometry/landmarks/*/plan.json"
OUTLINE = f"{SRC}/outline.json"

# name, depth at the mouth, floor, centre line (street level first), outline (None: the city record under the line)
RAMPS = [
    ("Kärntner Straße", 3.0, "concrete", [(-7.9, 349.7), (-6.7, 346.1), (-0.4, 326.3)],
     [(-11.0, 345.9), (-4.1, 325.1), (3.2, 327.6), (-3.7, 348.3)]),
    ("Stephansplatz", 2.6, "asphalt", [(300.9, -259.7), (299.3, -260.1), (297.5, -260.7), (295.9, -261.5), (293.7, -263.4), (292.9, -264.5),
     (292.2, -266.0), (291.4, -267.6), (291.0, -269.1), (290.7, -270.7), (290.7, -272.7), (291.1, -274.6), (291.8, -276.9), (293.3, -279.9)], None),
    ("Stephansplatz", 2.6, "asphalt", [(296.5, -275.6), (295.8, -273.7), (295.4, -272.7), (295.4, -271.6), (295.6, -270.3), (295.8, -269.2),
     (296.2, -268.1), (296.7, -267.2), (297.5, -266.3), (298.4, -265.6), (299.9, -264.7), (301.3, -264.3), (302.2, -264.1), (303.5, -264.1),
     (305.0, -264.6), (306.2, -265.2), (307.3, -266.0), (308.0, -266.8), (308.6, -267.8), (308.9, -269.2), (308.9, -272.9)], None),
    ("Tegetthoffstraße", 3.0, "asphalt", [(-31.1, 126.6), (-28.9, 123.5), (-18.9, 107.6)],
     [(-30.8, 122.4), (-20.5, 106.4), (-17.0, 108.5), (-27.1, 124.6)]),
    ("Albertinaplatz", 3.0, "asphalt", [(-63.6, 172.9), (-62.6, 171.2), (-50.9, 151.5)],
     [(-63.7, 168.1), (-53.0, 150.3), (-49.2, 152.5), (-60.0, 170.3)]),
    ("Robert-Stolz-Platz", 3.0, "concrete", [(-268.0, 424.0), (-270.3, 423.2), (-291.5, 416.0)],
     [(-269.7, 421.2), (-290.9, 414.2), (-292.2, 417.9), (-271.0, 424.9)]),
    ("Robert-Stolz-Platz", 3.0, "concrete", [(-377.0, 387.6), (-375.3, 388.2), (-357.6, 394.0)],
     [(-375.3, 390.2), (-358.4, 395.7), (-357.3, 392.0), (-374.1, 386.5)]),
]
# round pits without a ramp: x, z, radius (steps of the Papal Cross, sculpture/works/missing-small.ts)
PITS = [(-506.1, 79.1, 2.82)]

# painted walls, by a point near the ramp
PAINTED = [((-366, 391), "#d8bd74")]

flat = lambda pts: [round(float(c), 2) for p in pts for c in p[:2]]
poly = lambda f: Polygon(list(zip(f[::2], f[1::2]))).buffer(0)


def cut_ramps(out):
    """Cut the pits out of the surfaces; list ramps (outline, line inside it) and the holes in the ground."""
    ramps, rings = [], []
    for name, depth, floor, line, ring in RAMPS:
        line = LineString(line)
        old = next((r for r in out["features"].get("ramps", []) if r["name"] == name and Polygon(list(zip(r["ring"][::2], r["ring"][1::2]))).intersects(line)
                    and LineString(list(zip(r["path"][::2], r["path"][1::2]))).hausdorff_distance(line) < 6), None)
        if ring:
            ring = Polygon(ring)
        elif old:
            ring = poly(old["ring"])
        else:
            ring = max((poly(s[4]) for s in out["surfaces"] if s[0] == "EE" and s[1] == "RA"), key=lambda p: p.intersection(line).length)
        inside = line.intersection(ring)
        if inside.geom_type != "LineString":
            inside = max(inside.geoms, key=lambda g: g.length)
        rings.append(ring)
        paint = next((c for p, c in PAINTED if ring.distance(Point(p)) < 3), None)
        ramps.append({**({"wall": paint} if paint else {}), "name": name, "depth": depth, "floor": floor, "ring": flat(ring.exterior.coords[:-1]), "path": flat(inside.coords)})
    beds = []
    for path in sorted(glob.glob(LANDMARKS)):
        with open(path, encoding="utf-8") as f:
            beds += [Polygon(c).buffer(0) for c in json.load(f).get("cuts", [])]
    pits = unary_union([r.buffer(0.02) for r in rings] + [Point(x, z).buffer(r) for x, z, r in PITS] + beds)
    beds = unary_union(beds).buffer(0.1)
    shapely.prepare(pits)
    # kerbs and markings in a bed go with the ground they lie on
    walls = out["walls"]
    mids = shapely.points([((walls[i] + walls[i + 2]) / 2, (walls[i + 1] + walls[i + 3]) / 2) for i in range(0, len(walls), 7)])
    gone = shapely.contains(beds, mids)
    out["walls"] = [v for k, cut in enumerate(gone) if not cut for v in walls[7 * k:7 * k + 7]]
    for key in ("zebras", "humps", "edgeLines", "stopLines"):
        out[key] = [m for m in out[key] if not beds.contains(Point(sum(m[::2]) / len(m[::2]), sum(m[1::2]) / len(m[1::2])))]
    surfaces = []
    for s in out["surfaces"]:
        p = Polygon(list(zip(s[4][::2], s[4][1::2])), [list(zip(h[::2], h[1::2])) for h in s[5:]])
        if not p.is_valid or not p.intersects(pits):
            surfaces.append(s)
            continue
        rest = p.difference(pits)
        if rest.is_empty:
            continue
        for g in getattr(rest, "geoms", [rest]):
            if g.geom_type == "Polygon" and g.area > 0.3:
                surfaces.append([*s[:4], flat(g.exterior.coords[:-1]), *[flat(i.coords[:-1]) for i in g.interiors]])
    out["surfaces"] = surfaces
    out["features"]["ramps"] = ramps
    out["features"]["rampHoles"] = [flat(g.exterior.coords[:-1]) for g in getattr(pits, "geoms", [pits])]
    out["features"]["plate"] = plate(pits)
    return out


def region(plan):
    """Everything the model of a river covers, also beyond the edge of the map."""
    x, z = (list(itertools.accumulate(v / 100 for v in plan["region"][k::2])) for k in (0, 1))
    return Polygon(list(zip(x, z))).buffer(0.05)


def plate(pits):
    """The base of the map without its pits: `sheet` [outer, holes …], `side` where it is cut off, the `rim` round it. Rivers end with a side of their own."""
    with open(OUTLINE, encoding="utf-8") as f:
        whole = Polygon(json.load(f))
    plans = []
    for path in sorted(glob.glob(PLANS)):
        with open(path, encoding="utf-8") as f:
            plans.append(json.load(f))
    rivers = unary_union([region(p) for p in plans if "region" in p])
    parts = lambda g, kind: [q for q in getattr(g, "geoms", [g]) if q.geom_type == kind]
    side = linemerge(parts(whole.exterior.difference(rivers.buffer(0.3)), "LineString"))
    rim = whole.buffer(6, join_style="mitre", mitre_limit=1.5).difference(whole).difference(rivers.buffer(1).union(rivers.difference(whole).buffer(7)))
    return {
        "sheet": [[flat(r.coords[:-1]) for r in (q.exterior, *q.interiors)] for q in parts(whole.difference(pits), "Polygon") if q.area > 1],
        "side": [flat(q.coords) for q in parts(side, "LineString")],
        "rim": [flat(q.exterior.coords[:-1]) for q in parts(rim, "Polygon") if q.area > 20],
    }


if __name__ == "__main__":
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../public/data/roads-detail.json")
    data = json.load(open(path, encoding="utf-8"))
    n = len(data["surfaces"])
    cut_ramps(data)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(data['features']['ramps'])} ramps, {len(data['features']['rampHoles'])} holes, surfaces {n} -> {len(data['surfaces'])}")
