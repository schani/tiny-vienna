#!/usr/bin/env python3
"""Garage ramps and river beds for public/data/roads-detail.json: outlines from the OSM retaining walls and fences
(Stephansplatz: city surface records), centre lines from the OSM service ways, street level -> mouth.
The beds and other openings are the `cuts` that landmarks bring with them (src/geometry/landmarks/<key>.json).
build_roads.py calls cut_ramps(); run alone, it does the same to the existing file."""
import glob
import itertools
import json
import math
import os

import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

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


def paved():
    """The cuts whose landmark lays the city's own paving in them, kerbs included (`paved` in its file)."""
    files = [json.load(open(path, encoding="utf-8")) for path in sorted(glob.glob(LANDMARKS))]
    return [Polygon(c).buffer(0) for f in files if f.get("paved") for c in f.get("cuts", [])]


def ends_at(walls, cuts, inside=False):
    """Kerbs [ax, az, bx, bz, low, high, kind] that reach over the edge of such a cut are parted there; `inside`: only what lies in it."""
    out = []
    for i in range(0, len(walls), 7):
        w = walls[i:i + 7]
        line = LineString([w[:2], w[2:4]])
        cut = next((c for c in cuts if c.distance(line) == 0), None)
        if cut is None:
            out += [] if inside else w
            continue
        pieces = [g for part in ([line & cut] if inside else [line & cut, line - cut]) for g in getattr(part, "geoms", [part])]
        pieces = [g for g in pieces if g.geom_type == "LineString" and g.length > 0.05]
        out += [v for g in sorted(pieces, key=lambda g: line.project(Point(g.coords[0]))) for v in (*flat([g.coords[0], g.coords[-1]]), *w[4:])]
    return out


def openings(features):
    """Leave space under the coping/kerbs for centimetre rounding of the survey."""
    yield "Michaelerplatz", poly(features["michaelerExcavation"])
    with open(f"{SRC}/../public/data/streetscape.json", encoding="utf-8") as f:
        street = json.load(f)
    roofs = [poly(p) for k, _, p in street["pavilions"] if k == "glass"]
    for s in street["stairwells"]:
        # Same local frame and pavilion dimensions as buildStairwells.
        u, v = math.sin(s["r"]), math.cos(s["r"])
        def at(a, o):
            return (s["x"] + u*a + v*o, s["z"] + v*a - u*o)
        if "pit" in s:
            yield s["name"], Polygon([at(*point) for point in s["pit"]]).buffer(-.06, join_style="mitre")
            continue
        roofed = any(p.contains(Point(at(s["len"]/2, 0))) for p in roofs)
        end, w = (6.8, 5.2) if roofed else (s["len"], s["w"])
        r = w/2 - .06
        yield s["name"], Polygon([at(0, -r), at(0, r), at(end+.78, r), at(end+.78, -r)])


def stair_aprons(out):
    """Close short paving gaps where a survey edge runs under a parapet.

    The normal clip discards pieces smaller than 0.3 m². Fill only those
    small uncovered pockets in the strip supporting the coping, leaving
    building interiors and the open stair cut itself untouched.
    """
    features = out["features"]
    strip = unary_union([g.buffer(.25, join_style="mitre") for _, g in list(openings(features))[1:]])
    shapely.prepare(strip)
    adjacent = []
    for s in out["surfaces"]:
        if not strip.intersects(poly(s[4])):
            continue
        g = Polygon(list(zip(s[4][::2], s[4][1::2])), [list(zip(r[::2], r[1::2])) for r in s[5:]]).buffer(0)
        adjacent.append((g, s[:4]))
    covered = unary_union([g for g, _ in adjacent] + [poly(r) for r in features["rampHoles"] if strip.intersects(poly(r))])
    void = strip.difference(covered)
    for g in getattr(void, "geoms", [void]):
        if g.geom_type != "Polygon" or not .01 < g.area < .3:
            continue
        # Reject sub-centimetre slivers caused solely by survey rounding.
        if g.buffer(-.012).is_empty:
            continue
        nearby = [(p, info) for p, info in adjacent if p.distance(g) < .02 and info[1] != "WI"]
        info = max(nearby, key=lambda pair: pair[0].intersection(g.boundary).length)[1] if nearby else ["GG", "GA", .27, 0]
        out["surfaces"].append([*info, flat(g.exterior.coords[:-1]), *[flat(h.coords[:-1]) for h in g.interiors]])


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
    rings += [p for _, p in openings(out["features"])]
    pits = unary_union([r.buffer(0.02) for r in rings] + [Point(x, z).buffer(r) for x, z, r in PITS] + beds)
    beds = unary_union(beds).buffer(0.1)
    shapely.prepare(pits)
    # kerbs and markings in a bed go with the ground they lie on
    walls = out["walls"] = ends_at(out["walls"], paved())
    mids = shapely.points([((walls[i] + walls[i + 2]) / 2, (walls[i + 1] + walls[i + 3]) / 2) for i in range(0, len(walls), 7)])
    gone = shapely.contains(beds, mids)
    out["walls"] = [v for k, cut in enumerate(gone) if not cut for v in walls[7 * k:7 * k + 7]]
    for key in ("zebras", "humps", "edgeLines", "stopLines"):
        out[key] = [m for m in out[key] if not beds.contains(Point(sum(m[::2]) / len(m[::2]), sum(m[1::2]) / len(m[1::2])))]
    surfaces = []
    for s in out["surfaces"]:
        p = Polygon(list(zip(s[4][::2], s[4][1::2])), [list(zip(h[::2], h[1::2])) for h in s[5:]])
        # Centimetre rounding can make an otherwise usable survey ring
        # self-intersect (notably the path network of the Stadtpark).
        # Repair before clipping, or one bad corner seals the entire bed.
        if not pits.intersects(p):
            surfaces.append(s)
            continue
        if not p.is_valid:
            p = p.buffer(0)
        rest = p.difference(pits)
        if rest.is_empty:
            continue
        for g in getattr(rest, "geoms", [rest]):
            if g.geom_type == "Polygon" and g.area > 0.3:
                surfaces.append([*s[:4], flat(g.exterior.coords[:-1]), *[flat(i.coords[:-1]) for i in g.interiors]])
    out["surfaces"] = surfaces
    out["features"]["ramps"] = ramps
    out["features"]["rampHoles"] = [flat(g.exterior.coords[:-1]) for g in getattr(pits, "geoms", [pits])]
    stair_aprons(out)
    out["features"]["plate"] = plate(pits)
    return out


LEDGE = 1.5  # the ledge round the base lies so far below its upper edge
WIDE = 6.0


def edges(plan):
    """The clean outer edge of a river's model beyond the map (water/bake/outer.py): x, z, upper edge, ledge."""
    for line in plan.get("outer", []):
        yield list(zip(*(itertools.accumulate(v / 100 for v in line[k::4]) for k in range(4))))


def mitred(ring, by):
    """The corners of a closed line moved outwards."""
    n, out = len(ring), []
    turn = 1 if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1])) > 0 else -1
    def normal(a, b):
        d = math.hypot(b[0] - a[0], b[1] - a[1])
        return turn * (b[1] - a[1]) / d, -turn * (b[0] - a[0]) / d
    for i, p in enumerate(ring):
        # corners that lie closer together than the ledge is wide turn together
        a = next(ring[i - k] for k in range(1, n) if math.dist(ring[i - k], p) > 1e-6)
        b = next(ring[(i + k) % n] for k in range(1, n) if math.dist(ring[(i + k) % n], p) > 1e-6)
        (x0, z0), (x1, z1) = normal(a, p), normal(p, b)
        k = by / max(0.45, 1 + x0 * x1 + z0 * z1)
        out.append((p[0] + (x0 + x1) * k, p[1] + (z0 + z1) * k))
    return out


def plate(pits):
    """The base of the map without its pits: `sheet` [outer, holes …]; round it and the rivers' outer banks in one go, in pieces
    [river or -1, corners …]: `side` where it is cut off (x, z, upper edge) and the ledge `rim` (inner x, z, outer x, z, height);
    `rivers`: what their level is told from."""
    with open(OUTLINE, encoding="utf-8") as f:
        whole = Polygon(json.load(f))
    if whole.exterior.is_ccw:
        whole = Polygon(whole.exterior.coords[::-1])
    parts = lambda g, kind: [q for q in getattr(g, "geoms", [g]) if q.geom_type == kind]
    ring = whole.exterior
    rivers, lines = [], []
    for path in sorted(glob.glob(PLANS)):
        with open(path, encoding="utf-8") as f:
            plan = json.load(f)
        for line in edges(plan):
            a, b = (ring.project(Point(line[k][:2])) for k in (0, -1))
            # the way that leaves the river out is the longer one
            if (b - a) % ring.length > ring.length / 2:
                a, b, line = b, a, line[::-1]
            lines.append((a, b, len(rivers), line))
        if plan.get("outer"):
            rivers.append({"axis": plan["axis"], "edge": plan["edge"]})
    lines.sort(key=lambda q: q[0])
    runs = []
    for k, (a, b, river, line) in enumerate(lines):
        runs.append((river, line))
        to = lines[(k + 1) % len(lines)][0]
        between = sorted(((ring.project(Point(p)) - b) % ring.length, p) for p in ring.coords[:-1])
        plain = [p for s, p in between if 0.05 < s < (to - b) % ring.length - 0.05]
        ends = line[-1][:2], lines[(k + 1) % len(lines)][3][0][:2]
        runs.append((-1, [(*p, -0.02, -0.02 - LEDGE) for p in (ends[0], *plain, ends[1])]))
    if not lines:
        runs = [(-1, [(*p, -0.02, -0.02 - LEDGE) for p in ring.coords])]
    corners = list(dict.fromkeys((round(x, 2), round(z, 2)) for _, line in runs for x, z, *_ in line))
    outer = dict(zip(corners, mitred(corners, WIDE)))
    at = lambda q: outer[round(q[0], 2), round(q[1], 2)]
    number = lambda *v: [round(float(c), 2) for c in v]
    return {
        "sheet": [[flat(r.coords[:-1]) for r in (q.exterior, *q.interiors)] for q in parts(whole.difference(pits), "Polygon") if q.area > 1],
        "side": [[river, *(c for q in line for c in number(*q[:3]))] for river, line in runs],
        "rim": [[river, *(c for q in line for c in number(*q[:2], *at(q), q[3]))] for river, line in runs],
        "rivers": rivers,
    }


if __name__ == "__main__":
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../public/data/roads-detail.json")
    data = json.load(open(path, encoding="utf-8"))
    n = len(data["surfaces"])
    cut_ramps(data)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(data['features']['ramps'])} ramps, {len(data['features']['rampHoles'])} holes, surfaces {n} -> {len(data['surfaces'])}")
