#!/usr/bin/env python3
"""Street-surface detail for Tiny Wien -> public/data/roads-detail.json.

Sources
- Stadt Wien – data.wien.gv.at (CC BY 4.0): SIS Belagsflächen (surface polygons with type + material),
  FMZK Verkehr (zebra crossings, speed thresholds), Gehsteigabsenkungen (curb cuts), Radwege,
  Begegnungszonen, Fußgängerzonen.
- OpenStreetMap contributors (ODbL): lanes / oneway, crossings, tram tracks,
  Michaelerplatz Roman excavation outline.
- Maria-Magdalena-Kapelle outline on Stephansplatz traced from the Stadt Wien orthophoto 2024
  (reference/streets/ortho/virgil-lb2024.jpg).
"""
import functools
import json
import math
import os
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET

import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_city_data import parse_float, project  # noqa: E402
from outline import BAYS, MARGIN, clip_line, clip_ring, inside, shape  # noqa: E402
from ramps import cut_ramps  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OGD_DIR = os.path.join(ROOT, "scripts", "ogd")
OUT = os.environ.get("OUT") or os.path.join(ROOT, "public", "data", "roads-detail.json")

DL_BBOX = (16.3628, 48.2009, 16.3772, 48.2113)

LAYERS = [
    "SISBELAGOGD", "FMZKVERKEHR1OGD", "SISGEHSTEIGABSOGD", "RADWEGEOGD",
    "BEGEGNUNGSZONEOGD", "FUSSGEHERZONEOGD", "FMZKVERKEHR2OGD", "FMZKGRUEN1OGD", "FMZKGRUEN2OGD",
    "FMZKMAUOGD", "FMZKBKMOGD",
]

ROAD_Y = 0.20
# Radfahrerüberfahrten with red surface colouring, detected on the Stadt Wien orthophoto 2025
# (reference/streets/ortho/full-z19.jpg; >40 % of samples strongly red).
RED_BIKE_CROSSINGS = [[-28.6, 402.4], [310.4, 520.0]]
# red cycle lane on Augustinerstraße, centre line traced from the same orthophoto
RED_BIKE_LANES = [
    [-133.7, 87.8, -130.0, 91.2, -125.0, 94.5, -120.0, 97.8, -116.5, 102.0, -114.0, 106.0, -112.0, 111.5, -110.0, 116.0, -108.0, 121.0],
]
CARRIAGEWAY = {"FF", "NN", "TR", "TS", "PA", "OG"}
LANE_SURFACE = {"FF", "NN", "PA"}


def ensure_ogd():
    os.makedirs(OGD_DIR, exist_ok=True)
    for layer in LAYERS:
        p = os.path.join(OGD_DIR, layer + ".json")
        if os.path.exists(p):
            continue
        base = (
            "https://data.wien.gv.at/daten/geo?service=WFS&version=1.1.0&request=GetFeature"
            f"&typeName=ogdwien:{layer}&srsName=EPSG:4326&outputFormat=json"
        )
        data = None
        for q in (
            f"&cql_filter=BBOX(SHAPE,{DL_BBOX[0]},{DL_BBOX[1]},{DL_BBOX[2]},{DL_BBOX[3]},'EPSG:4326')",
            f"&bbox={DL_BBOX[1]},{DL_BBOX[0]},{DL_BBOX[3]},{DL_BBOX[2]},urn:ogc:def:crs:EPSG::4326",
        ):
            print("Downloading", layer)
            req = urllib.request.Request(base + q, headers={"User-Agent": "Mozilla/5.0 (tiny-city-map-research/0.1)"})
            try:
                with urllib.request.urlopen(req, timeout=180) as r:
                    data = r.read()
                json.loads(data)
                break
            except Exception as e:  # noqa: BLE001
                print("  failed:", e)
                data = None
            time.sleep(1.0)
        if data is None:
            raise RuntimeError(f"could not download {layer}")
        json.loads(data)
        with open(p, "wb") as f:
            f.write(data)
        time.sleep(1.0)


def load(layer):
    with open(os.path.join(OGD_DIR, layer + ".json"), encoding="utf-8") as f:
        return json.load(f)["features"]


# ---------------------------------------------------------------------------- geometry

def P(c):
    x, z = project(c[0], c[1])
    return (x, z)


def geom_polys(g):
    if g["type"] == "Polygon":
        return [g["coordinates"]]
    if g["type"] == "MultiPolygon":
        return g["coordinates"]
    return []


def geom_lines(g):
    if g["type"] == "LineString":
        return [g["coordinates"]]
    if g["type"] == "MultiLineString":
        return g["coordinates"]
    return []


def area(r):
    a = 0.0
    n = len(r)
    for i in range(n):
        x1, z1 = r[i]
        x2, z2 = r[(i + 1) % n]
        a += x1 * z2 - x2 * z1
    return a * 0.5


def simplify(ring, tol=0.03):
    pts = []
    for p in ring:
        if not pts or math.hypot(p[0] - pts[-1][0], p[1] - pts[-1][1]) > tol:
            pts.append(p)
    if len(pts) > 1 and math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) <= tol:
        pts.pop()
    changed = True
    while changed and len(pts) > 3:
        changed = False
        out = []
        n = len(pts)
        for i in range(n):
            a, b, c = pts[i - 1], pts[i], pts[(i + 1) % n]
            dx, dz = c[0] - a[0], c[1] - a[1]
            L = math.hypot(dx, dz)
            d = abs((b[0] - a[0]) * dz - (b[1] - a[1]) * dx) / L if L > 1e-9 else 0
            if d < tol * 0.5 and len(pts) - (n - len(out) - 1) > 3 and not changed:
                changed = True
                continue
            out.append(b)
        pts = out
    return pts


_edges = {}


def pip(x, z, ring):
    n = len(ring)
    if n > 40:
        # the same sum for all sides at once; rings are never changed after their first question
        known = _edges.get(id(ring))
        if known is None or known[0] is not ring:
            r = np.array(ring, dtype=float)
            q = np.roll(r, 1, axis=0)
            known = _edges[id(ring)] = (ring, r[:, 0], r[:, 1], q[:, 0] - r[:, 0], q[:, 1], q[:, 1] - r[:, 1] + 1e-12)
        _, xi, zi, dx, zj, dz = known
        over = (zi > z) != (zj > z)
        return bool(np.count_nonzero(over & (x < dx * (z - zi) / dz + xi)) & 1)
    inside = False
    j = n - 1
    for i in range(n):
        xi, zi = ring[i]
        xj, zj = ring[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi:
            inside = not inside
        j = i
    return inside


def bbox(ring):
    xs = [p[0] for p in ring]
    zs = [p[1] for p in ring]
    return (min(xs), min(zs), max(xs), max(zs))


class Grid:
    def __init__(self, cell=8.0):
        self.cell = cell
        self.cells = {}

    def add(self, idx, bb):
        c = self.cell
        for gx in range(int(math.floor(bb[0] / c)), int(math.floor(bb[2] / c)) + 1):
            for gz in range(int(math.floor(bb[1] / c)), int(math.floor(bb[3] / c)) + 1):
                self.cells.setdefault((gx, gz), []).append(idx)

    def near(self, x, z):
        return self.cells.get((int(math.floor(x / self.cell)), int(math.floor(z / self.cell))), ())


def obb_angle(ring):
    """Orientation (radians) of the minimum-area bounding rectangle's long side."""
    best = None
    n = len(ring)
    for i in range(n):
        a, b = ring[i], ring[(i + 1) % n]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 0.3:
            continue
        ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        us = [p[0] * ux + p[1] * uz for p in ring]
        vs = [-p[0] * uz + p[1] * ux for p in ring]
        w, h = max(us) - min(us), max(vs) - min(vs)
        ar = w * h
        if best is None or ar < best[0] - 1e-6:
            ang = math.atan2(uz, ux) if w >= h else math.atan2(ux, -uz)
            best = (ar, ang, max(w, h), min(w, h))
    return best


def clip_halfplane(pts, nx, nz, d):
    """Keep the part of polygon pts where nx*x + nz*z <= d."""
    out = []
    n = len(pts)
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        da = a[0] * nx + a[1] * nz - d
        db = b[0] * nx + b[1] * nz - d
        if da <= 0:
            out.append(a)
        if (da <= 0) != (db <= 0):
            t = da / (da - db)
            out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def polyline_len(pts):
    return sum(math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1))


def resample(pts, step):
    """Stations along a polyline: (x, z, dirx, dirz, s)."""
    out = []
    s0 = 0.0
    carry = 0.0
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 1e-6:
            continue
        dx, dz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        t = carry
        while t <= L:
            out.append((a[0] + dx * t, a[1] + dz * t, dx, dz, s0 + t))
            t += step
        carry = t - L
        s0 += L
    return out


def r2(v):
    return round(v, 2)


def flat(ring):
    o = []
    for x, z in ring:
        o.append(r2(x))
        o.append(r2(z))
    return o


# ---------------------------------------------------------------------------- OSM

def load_osm(name="raw_osm.xml"):
    root = ET.parse(os.path.join(ROOT, "scripts", name)).getroot()
    nodes, ntags, ways = {}, {}, []
    for n in root.iter("node"):
        nodes[n.get("id")] = project(float(n.get("lon")), float(n.get("lat")))
        t = {x.get("k"): x.get("v") for x in n.iter("tag")}
        if t:
            ntags[n.get("id")] = t
    for w in root.iter("way"):
        t = {x.get("k"): x.get("v") for x in w.iter("tag")}
        nds = [x.get("ref") for x in w.iter("nd")]
        ways.append((w.get("id"), nds, t))
    return nodes, ntags, ways


# ---------------------------------------------------------------------------- main

def clip_bike(ways):
    """Cycle ways as far as the map goes."""
    return [{**b, "pts": flat(q)} for b in ways for q in clip_line(list(zip(b["pts"][::2], b["pts"][1::2])))]


def drop_sliced(detail):
    """Houses that the edge of the map slices belong to the neighbouring districts: no block stands there (height 0, the numbers stay), only pavement."""
    edge = shape().exterior.buffer(1.6)
    for block in detail["context"]:
        if not block[0]:
            continue
        ring = Polygon(list(zip(block[2::2], block[3::2]))).exterior
        if ring.intersection(edge).length > 4:
            block[0] = 0
            detail["surfaces"].append(["GG", "GA", 0.32, 0, block[2:]])


def main():
    ensure_ogd()

    bz_polys = []
    for f in load("BEGEGNUNGSZONEOGD"):
        for poly in geom_polys(f["geometry"]):
            bz_polys.append([P(c) for c in poly[0]])
    fz_polys = []
    for f in load("FUSSGEHERZONEOGD"):
        for poly in geom_polys(f["geometry"]):
            fz_polys.append([P(c) for c in poly[0]])

    boxes = {id(polys): [bbox(r) for r in polys] for polys in (bz_polys, fz_polys)}

    def in_any(x, z, polys):
        return any(b[0] <= x <= b[2] and b[1] <= z <= b[3] and pip(x, z, r) for b, r in zip(boxes[id(polys)], polys))

    # ---- surfaces
    surfaces = []
    for f in load("SISBELAGOGD"):
        p = f["properties"]
        t, m = p.get("TYPE") or "", p.get("BELAG") or ""
        if t in ("M1", "M2"):
            t = "GG"
        for poly in geom_polys(f["geometry"]):
            for outer, rest in clip_ring([P(c) for c in poly[0]][:-1], [[P(c) for c in h][:-1] for h in poly[1:]]):
                outer = simplify(outer)
                if len(outer) < 3 or abs(area(outer)) < 0.05:
                    continue
                holes = []
                for h in rest:
                    hr = simplify(h)
                    if len(hr) >= 3 and abs(area(hr)) > 0.05:
                        holes.append(hr)
                surfaces.append({"t": t, "m": m, "outer": outer, "holes": holes, "fl": p.get("FLART") or "A"})
    paint_path = os.path.join(OGD_DIR, "ortho-paint.json")
    ortho_paint = json.load(open(paint_path, encoding="utf-8")) if os.path.exists(paint_path) else {}
    # beyond the middle: read off the photo stroke by stroke, with what build_paint.py took for paint and is none
    with open(os.path.join(OGD_DIR, "seen-paint.json"), encoding="utf-8") as f:
        seen = json.load(f)
    ortho_paint["white"] = [s for s in ortho_paint.get("white", []) if all(math.hypot((s[0] + s[2]) / 2 - x, (s[1] + s[3]) / 2 - z) > r for x, z, r in seen["dropWhite"])]
    for key in ("white", "yellow", "stop", "arrows", "words"):
        ortho_paint[key] = ortho_paint.get(key, []) + seen[key]
    fill_path = os.path.join(OGD_DIR, "ground-fill.json")
    fill = json.load(open(fill_path, encoding="utf-8")) if os.path.exists(fill_path) else {"surfaces": [], "context": []}
    for g in fill["surfaces"]:
        outer = [tuple(q) for q in g["outer"]]
        surfaces.append({"t": g["t"], "m": g["m"], "outer": outer, "holes": [[tuple(q) for q in h] for h in g["holes"]], "fl": "A"})

    for s in surfaces:
        bb = bbox(s["outer"])
        s["bb"] = bb
        cx, cz = (bb[0] + bb[2]) * 0.5, (bb[1] + bb[3]) * 0.5
        # representative interior point
        rp = None
        if pip(cx, cz, s["outer"]):
            rp = (cx, cz)
        else:
            o = s["outer"]
            for i in range(len(o)):
                a, b, c = o[i - 1], o[i], o[(i + 1) % len(o)]
                q = ((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3)
                if pip(q[0], q[1], o):
                    rp = q
                    break
            rp = rp or o[0]
        o = s["outer"]
        s["bz"] = in_any(rp[0], rp[1], bz_polys) or sum(1 for q in o if in_any(q[0], q[1], bz_polys)) >= 0.5 * len(o)
        s["fz"] = in_any(rp[0], rp[1], fz_polys) or sum(1 for q in o if in_any(q[0], q[1], fz_polys)) >= 0.5 * len(o)
        t, m = s["t"], s["m"]
        if t == "UN":
            y = 0.34 if m in ("WI", "BL", "ST") else (0.30 if m == "KB" else 0.32)
            if s["fz"] and m == "KB":
                y = 0.26
        elif s["fz"] or t == "FZ":
            y = 0.27
        elif t in CARRIAGEWAY:
            y = 0.25 if s["bz"] else ROAD_Y
        else:
            y = 0.265 if s["bz"] else 0.32
        s["y"] = y
        ob = obb_angle(s["outer"])
        s["ang"] = ob[1] if ob else 0.0

    grid = Grid(8.0)
    for i, s in enumerate(surfaces):
        grid.add(i, s["bb"])

    def neighbour_y(i):
        s = surfaces[i]
        ring = s["outer"]
        ys = []
        for k in range(len(ring)):
            a, b = ring[k], ring[(k + 1) % len(ring)]
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 0.1:
                continue
            mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            nx, nz = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
            for sg in (1, -1):
                qx, qz = mx + nx * 0.2 * sg, mz + nz * 0.2 * sg
                if pip(qx, qz, ring):
                    continue
                for j in grid.near(qx, qz):
                    o = surfaces[j]
                    b = o["bb"]
                    if j != i and o["t"] != "BL" and b[0] <= qx <= b[2] and b[1] <= qz <= b[3] and pip(qx, qz, o["outer"]):
                        ys.append(o["y"])
        return max(ys) if ys else None

    # tactile strips sit flush in whatever surface surrounds them
    for i, s in enumerate(surfaces):
        if s["t"] == "BL":
            ny = neighbour_y(i)
            s["y"] = round((ny if ny is not None else 0.32) + 0.002, 3)

    def surface_at(x, z, skip=-1):
        best = None
        for i in grid.near(x, z):
            if i == skip:
                continue
            s = surfaces[i]
            bb = s["bb"]
            if x < bb[0] or x > bb[2] or z < bb[1] or z > bb[3]:
                continue
            if pip(x, z, s["outer"]) and not any(pip(x, z, h) for h in s["holes"]):
                if best is None or s["y"] > surfaces[best]["y"]:
                    best = i
        return best

    # ---- curb cuts
    cuts = []
    for f in load("SISGEHSTEIGABSOGD"):
        txt = f["properties"].get("ABSENKUNG_TXT") or ""
        if "nicht" in txt:
            continue
        x, z = P(f["geometry"]["coordinates"])
        if not inside(x, z, MARGIN):
            continue
        depth = 0.0 if txt.startswith("0") else (0.03 if "3" in txt else 0.05)
        cuts.append((x, z, depth))
    cut_grid = Grid(10.0)
    for i, (x, z, _) in enumerate(cuts):
        cut_grid.add(i, (x - 3, z - 3, x + 3, z + 3))

    def near_cut(x, z, r=3.2):
        for i in cut_grid.near(x, z):
            cx, cz, _ = cuts[i]
            if (x - cx) ** 2 + (z - cz) ** 2 < r * r:
                return True
        return False

    def densify(ring):
        out = []
        n = len(ring)
        for i in range(n):
            a, b = ring[i], ring[(i + 1) % n]
            out.append(a)
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L > 0.8:
                k = int(L / 0.45)
                for j in range(1, k):
                    t = j / k
                    q = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
                    if near_cut(q[0], q[1]):
                        out.append(q)
        return out

    with open(os.path.join(ROOT, "public", "data", "innere-stadt.json"), encoding="utf-8") as f:
        city = json.load(f)
    blds = [b["outer"] for b in city["buildings"] if b["h"] >= 2.0 and b["minH"] < 1.0 and len(b["outer"]) >= 3]
    blds += [[tuple(q) for q in c["outer"]] for c in fill["context"]]
    bld_bb = [bbox(r) for r in blds]
    bld_grid = Grid(12.0)
    for i, bb in enumerate(bld_bb):
        bld_grid.add(i, bb)

    def in_building(x, z):
        for i in bld_grid.near(x, z):
            bb = bld_bb[i]
            if bb[0] <= x <= bb[2] and bb[1] <= z <= bb[3] and pip(x, z, blds[i]):
                return True
        return False

    # ---- walls between height levels (owned by the higher polygon)
    walls = []
    for i, s in enumerate(surfaces):
        if s["y"] <= ROAD_Y + 0.001:
            continue
        for ring in [s["outer"]] + s["holes"]:
            n = len(ring)
            for k in range(n):
                a, b = ring[k], ring[(k + 1) % n]
                L = math.hypot(b[0] - a[0], b[1] - a[1])
                if L < 0.05:
                    continue
                dx, dz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
                nx, nz = -dz, dx
                mx, mz = (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5
                inside_left = pip(mx + nx * 0.05, mz + nz * 0.05, s["outer"])
                if ring is not s["outer"]:
                    inside_left = not pip(mx + nx * 0.05, mz + nz * 0.05, ring)
                sgn = 1.0 if inside_left else -1.0
                onx, onz = -nx * sgn, -nz * sgn
                pieces = max(1, int(math.ceil(L / 1.2)))
                cur = None
                for j in range(pieces):
                    t0, t1 = j / pieces, (j + 1) / pieces
                    tm = (t0 + t1) * 0.5
                    px, pz = a[0] + (b[0] - a[0]) * tm, a[1] + (b[1] - a[1]) * tm
                    nb = surface_at(px + onx * 0.12, pz + onz * 0.12, skip=i)
                    if nb is None:
                        if in_building(px + onx * 0.3, pz + onz * 0.3):
                            if cur:
                                walls.append(cur)
                                cur = None
                            continue
                        lo, kind = -0.02, 1
                    else:
                        lo = surfaces[nb]["y"]
                        tn = surfaces[nb]["t"]
                        kind = 0 if tn in CARRIAGEWAY else 1
                        if s["bz"] and surfaces[nb]["bz"]:
                            kind = 2
                    if lo >= s["y"] - 0.004:
                        if cur:
                            walls.append(cur)
                            cur = None
                        continue
                    pa = (a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0)
                    pb = (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)
                    if sgn < 0:
                        pa, pb = pb, pa
                    if cur and abs(cur[4] - lo) < 1e-3 and cur[6] == kind and sgn > 0:
                        cur[2], cur[3] = pb
                    elif cur and abs(cur[4] - lo) < 1e-3 and cur[6] == kind and sgn < 0:
                        cur[0], cur[1] = pa
                    else:
                        if cur:
                            walls.append(cur)
                        cur = [pa[0], pa[1], pb[0], pb[1], lo, s["y"], kind]
                if cur:
                    walls.append(cur)
    print("walls", len(walls))



    for s in surfaces:
        if s["y"] > ROAD_Y + 0.001:
            s["outer"] = densify(s["outer"])

    # ---- FMZK zebra crossings and thresholds
    zebra_polys, humps = [], []
    with open(os.path.join(OGD_DIR, "fmzk-bays.json"), encoding="utf-8") as f:
        bays = json.load(f)
    for L, polys in (("Zebrastreifen", zebra_polys), ("Fahrbahnschwelle", humps)):
        polys += [simplify(ring, 0.02) for p in bays[L] if BAYS.contains(Polygon(p[0]).centroid) for ring, _ in clip_ring([tuple(q) for q in p[0]])]
    for f in load("FMZKVERKEHR1OGD"):
        L = f["properties"].get("LAYER")
        for poly in geom_polys(f["geometry"]):
            for ring, _ in clip_ring([P(c) for c in poly[0]][:-1]):
                ring = simplify(ring, 0.02)
                if len(ring) < 3:
                    continue
                if L == "Zebrastreifen":
                    zebra_polys.append(ring)
                elif L == "Fahrbahnschwelle":
                    humps.append(ring)

    def zebra_bars(ring, ang=None, span=None):
        if area(ring) < 0:
            ring = ring[::-1]
        ob = obb_angle(ring)
        if not ob:
            return []
        a = ob[1] if ang is None else ang
        ux, uz = math.cos(a), math.sin(a)
        us = [p[0] * ux + p[1] * uz for p in ring]
        u0, u1 = min(us), max(us)
        n = int((u1 - u0 + 0.5) // 1.0)
        if n < 1:
            return []
        start = (u0 + u1) * 0.5 - (n * 1.0 - 0.5) * 0.5
        bars = []
        for k in range(n):
            lo = start + k * 1.0
            hi = lo + 0.5
            piece = clip_halfplane(ring, ux, uz, hi)
            piece = clip_halfplane(piece, -ux, -uz, -lo) if piece else []
            if len(piece) >= 3 and abs(area(piece)) > 0.05:
                bars.append(piece)
        return bars

    zebras = []
    zebra_grid = Grid(10.0)
    for zi, ring in enumerate(zebra_polys):
        zebra_grid.add(zi, bbox(ring))
        for bar in zebra_bars(ring):
            zebras.append(flat(bar))

    def near_zebra(x, z, r):
        for zi in zebra_grid.near(x, z):
            ring = zebra_polys[zi]
            if pip(x, z, ring):
                return True
            for (px, pz) in ring:
                if (px - x) ** 2 + (pz - z) ** 2 < r * r:
                    return True
        return False

    # solid white edge line where a tram strip meets car lanes (reference/streets/opernring/8.jpg)
    edge_lines = []
    for i, s in enumerate(surfaces):
        if s["t"] not in ("TR", "TS"):
            continue
        ring = s["outer"]
        n = len(ring)
        for k in range(n):
            a, b = ring[k], ring[(k + 1) % n]
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 0.3:
                continue
            nx, nz = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
            mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            sg = -1.0 if pip(mx + nx * 0.05, mz + nz * 0.05, ring) else 1.0
            pieces = max(1, int(math.ceil(L / 1.5)))
            run = None
            for j in range(pieces + 1):
                ok = False
                if j < pieces:
                    tm = (j + 0.5) / pieces
                    px_, pz_ = a[0] + (b[0] - a[0]) * tm, a[1] + (b[1] - a[1]) * tm
                    nb = surface_at(px_ + nx * sg * 0.3, pz_ + nz * sg * 0.3, skip=i)
                    ok = (nb is not None and surfaces[nb]["t"] in ("FF", "NN") and surfaces[nb]["fl"] == "A"
                          and s["fl"] == "A" and not near_zebra(px_, pz_, 3.0))
                if ok and run is None:
                    run = j
                elif not ok and run is not None:
                    t0, t1 = run / pieces, j / pieces
                    if (t1 - t0) * L > 2.0:
                        edge_lines.append([r2(a[0] + (b[0] - a[0]) * t0), r2(a[1] + (b[1] - a[1]) * t0),
                                           r2(a[0] + (b[0] - a[0]) * t1), r2(a[1] + (b[1] - a[1]) * t1)])
                    run = None
    # where the photo shows the line itself, that one counts
    strokes = [(LineString([s[:2], s[2:4]]), math.atan2(s[3] - s[1], s[2] - s[0])) for s in seen["white"]]
    near_stroke = STRtree([l for l, _ in strokes])
    guessed, edge_lines = edge_lines, []
    for e in guessed:
        line, a = LineString([e[:2], e[2:]]), math.atan2(e[3] - e[1], e[2] - e[0])
        there = [strokes[k][0].buffer(1.0, cap_style="flat") for k in near_stroke.query(line, predicate="dwithin", distance=1.0) if abs(math.sin(strokes[k][1] - a)) < 0.12]
        rest = line.difference(unary_union(there)) if there else line
        for g in getattr(rest, "geoms", [rest]):
            if g.length > 2:
                edge_lines.append([r2(v) for q in (g.coords[0], g.coords[-1]) for v in q])
    print("tram edge lines", len(edge_lines), "of", len(guessed))

    # ---- OSM
    nodes, ntags, ways = load_osm()
    # raw_osm.xml ends before the bays
    wide_nodes, wide_tags, wide_ways = load_osm("raw_osm_wide.xml")
    ntags.update((i, t) for i, t in wide_tags.items() if i not in nodes and BAYS.contains(Point(wide_nodes[i])))
    nodes = {**wide_nodes, **nodes}
    known = {w[0] for w in ways}
    wide_ways = [w for w in wide_ways if w[0] not in known]
    car_hw = {"primary", "secondary", "tertiary", "residential", "unclassified", "living_street", "secondary_link", "service"}
    car_ways = []
    for wid, nds, t in ways:
        if t.get("highway") in car_hw and t.get("area") != "yes" and t.get("tunnel") != "yes":
            pts = [nodes[n] for n in nds if n in nodes]
            if len(pts) >= 2:
                car_ways.append((wid, nds, t, pts))

    for wid, nds, t in wide_ways:
        if t.get("highway") in car_hw and t.get("area") != "yes" and t.get("tunnel") != "yes":
            car_ways += [(wid, nds, t, run) for run in clip_line([nodes[n] for n in nds if n in nodes], BAYS)]

    def extent(x, z, nx, nz, maxd=16.0, kinds=LANE_SURFACE):
        """Distance to the edge of lane surfaces along +n and -n."""
        res = []
        for sg in (1, -1):
            d = 0.0
            last = None
            while d < maxd:
                i = surface_at(x + nx * d * sg, z + nz * d * sg)
                if i is None or surfaces[i]["t"] not in kinds:
                    break
                last = d
                d += 0.25
            res.append(last)
        return res

    # lane lines from the OSM lane count where the orthophoto does not show them (trees, shadow)
    traced = Grid(4.0)
    for i, (x0, z0, x1, z1, _w) in enumerate(ortho_paint.get("white", [])):
        traced.add(i, (min(x0, x1) - 1.4, min(z0, z1) - 1.4, max(x0, x1) + 1.4, max(z0, z1) + 1.4))
    lane_lines = []
    for wid, nds, t, pts in car_ways:
        lanes = int(parse_float(t.get("lanes")) or 0)
        if t.get("oneway") != "yes" or lanes < 2:
            continue
        sts = resample(pts, 1.5)
        good = []
        for (x, z, dx, dz, s) in sts:
            if not inside(x, z, MARGIN):
                good.append(None)
                continue
            nx, nz = -dz, dx
            e = extent(x, z, nx, nz)
            if e[0] is None or e[1] is None:
                good.append(None)
                continue
            good.append((x, z, dx, dz, s, e[0], e[1]))
        widths = [g[5] + g[6] for g in good if g]
        if not widths:
            continue
        widths.sort()
        med = widths[len(widths) // 2]
        lw = med / lanes
        if lw < 2.4 or lw > 4.6:
            continue
        clean = []
        for g in good:
            if g and abs((g[5] + g[6]) - med) < 0.18 * med and not near_zebra(g[0], g[1], 2.5):
                clean.append(g)
            else:
                clean.append(None)
        for k in range(1, lanes):
            run = []
            for g in clean + [None]:
                if g is not None:
                    x, z, dx, dz, s, l, r = g
                    off = l - (l + r) * k / lanes
                    p = (x - dz * off, z + dx * off)
                    if traced.near(*p):
                        g = None
                if g is None:
                    if len(run) >= 5:
                        lane_lines.append({"pts": flat(run), "d": 1})
                    run = []
                    continue
                run.append(p)

    for x, z in seen["dropLaneLines"]:
        gone = min(lane_lines, key=lambda l: LineString(list(zip(l["pts"][::2], l["pts"][1::2]))).distance(Point(x, z)))
        if LineString(list(zip(gone["pts"][::2], gone["pts"][1::2]))).distance(Point(x, z)) < 5:
            lane_lines.remove(gone)

    # extra zebras at OSM marked crossings outside the FMZK coverage
    marked = {"zebra", "yes", "zebra;yes", "marked"}
    extra = 0
    for nid, t in ntags.items():
        if t.get("highway") != "crossing" or nid not in nodes:
            continue
        mk = t.get("crossing:markings")
        if not (mk in marked or (mk is None and t.get("crossing") in ("marked", "zebra", "uncontrolled", "traffic_signals"))):
            continue
        x, z = nodes[nid]
        if not inside(x, z, MARGIN) or near_zebra(x, z, 6.0):
            continue
        for wid, nds, wt, pts in car_ways:
            if nid not in nds:
                continue
            k = nds.index(nid)
            a = nodes[nds[max(0, k - 1)]]
            b = nodes[nds[min(len(nds) - 1, k + 1)]]
            dx, dz = b[0] - a[0], b[1] - a[1]
            L = math.hypot(dx, dz)
            if L < 0.1:
                continue
            dx, dz = dx / L, dz / L
            nx, nz = -dz, dx
            e = extent(x, z, nx, nz, kinds=CARRIAGEWAY)
            half = None
            if e[0] is not None and e[1] is not None:
                l, r = e[0] + 0.25, e[1] + 0.25
            else:
                half = {"primary": 7.5, "secondary": 6.0, "tertiary": 4.5}.get(wt.get("highway"), 3.5)
                l = r = half
            ring = [
                (x + nx * l - dx * 2.0, z + nz * l - dz * 2.0),
                (x + nx * l + dx * 2.0, z + nz * l + dz * 2.0),
                (x - nx * r + dx * 2.0, z - nz * r + dz * 2.0),
                (x - nx * r - dx * 2.0, z - nz * r - dz * 2.0),
            ]
            for bar in zebra_bars(ring, ang=math.atan2(nz, nx)):
                zebras.append(flat(bar))
            extra += 1
            break
    print("zebras: fmzk", len(zebra_polys), "osm extra", extra, "bars", len(zebras))

    # tram rails (one OSM way per track)
    trams = []
    for wid, nds, t in ways:
        if t.get("railway") == "tram" and t.get("tunnel") != "yes":
            pts = [nodes[n] for n in nds if n in nodes]
            for run in clip_line(pts):
                trams.append(flat(run))
    for wid, nds, t in wide_ways:
        if t.get("railway") == "tram" and t.get("tunnel") != "yes":
            trams += [flat(run) for run in clip_line([nodes[n] for n in nds if n in nodes])]

    # sheltered tram platforms
    tram_segs = []
    for t in trams:
        for i in range(0, len(t) - 2, 2):
            tram_segs.append((t[i], t[i + 1], t[i + 2], t[i + 3]))
    # the animated trams follow the routes in traffic.json; keep clear of those too
    tpath = os.path.join(ROOT, "public", "data", "traffic.json")
    if os.path.exists(tpath):
        for r in json.load(open(tpath, encoding="utf-8")).get("tramRoutes", []):
            q = r["pts"]
            for i in range(len(q) - 1):
                tram_segs.append((q[i][0], q[i][1], q[i + 1][0], q[i + 1][1]))

    seg_a = np.array([s[:2] for s in tram_segs], dtype=float).reshape(-1, 2)
    seg_d = np.array([s[2:] for s in tram_segs], dtype=float).reshape(-1, 2) - seg_a
    seg_l2 = (seg_d ** 2).sum(1)
    seg_l2[seg_l2 == 0] = 1.0

    @functools.lru_cache(None)
    def track_dist(x, z):
        if not len(seg_a):
            return 1e9
        off = np.array([x, z]) - seg_a
        u = np.clip((off * seg_d).sum(1) / seg_l2, 0, 1)
        return math.sqrt(((off - seg_d * u[:, None]) ** 2).sum(1).min())

    def on_island(x, z):
        i = surface_at(x, z)
        return i is not None and surfaces[i]["t"] not in CARRIAGEWAY and surfaces[i]["y"] > 0.26

    def place_shelter(cx, cz, ang):
        """Shift the shelter across/along the platform so the canopy (11.4 m long, front 1.2 m and back 1.6 m
        from its axis) stays on the island and clear of 2.4 m wide trams; on narrow islands the canopy is
        made shallower (depth scale)."""
        fx, fz = math.cos(ang), math.sin(ang)
        nx, nz = -fz, fx
        fallback = None
        for sc in (1.0, 0.8, 0.65):
            best = None
            for k in range(-30, 31):
                for along in range(-16, 17, 2):
                    off = k * 0.2
                    x, z = cx + nx * off + fx * along, cz + nz * off + fz * along
                    for a2 in (ang, ang + math.pi):
                        ux, uz = math.cos(a2), math.sin(a2)  # local +x after rotY = -a2
                        gx, gz = -uz, ux  # local +z (front)
                        corners = [(x + ux * u + gx * v * sc, z + uz * u + gz * v * sc)
                                   for u in (-6.7, -3.5, 0.0, 3.5, 4.7) for v in (-1.6, 1.2)]
                        if not all(on_island(*q) for q in corners):
                            continue
                        clear = min(track_dist(*q) for q in corners)
                        front = track_dist(x + gx * 2.5, z + gz * 2.5) < track_dist(x - gx * 2.5, z - gz * 2.5)
                        score = min(clear, 2.4) + (0.5 if front else 0.0) - abs(off) * 0.02 - abs(along) * 0.01
                        if clear >= 1.5 and (best is None or score > best[0]):
                            best = (score, x, z, a2, clear)
            if best and best[4] >= 1.9:
                return best[1], best[2], (best[3] + math.pi) % (2 * math.pi) - math.pi, sc
            if best and (fallback is None or best[4] > fallback[0][4] + 0.05):
                fallback = (best, sc)
        if fallback is None:
            return cx, cz, ang, 1.0
        b, sc = fallback
        return b[1], b[2], (b[3] + math.pi) % (2 * math.pi) - math.pi, sc

    shelters = []
    for wid, nds, t in ways + wide_ways:
        if t.get("shelter") != "yes" or not (t.get("railway") == "platform" or t.get("public_transport") == "platform"):
            continue
        pts = [nodes[n] for n in nds if n in nodes]
        if len(pts) < 2 or t.get("bus") == "yes":
            continue
        cx = sum(p[0] for p in pts) / len(pts)
        cz = sum(p[1] for p in pts) / len(pts)
        if not inside(cx, cz, MARGIN):
            continue
        ob = obb_angle(pts) if len(pts) >= 3 else None
        if ob:
            ang, length = ob[1], ob[2]
        else:
            ang = math.atan2(pts[-1][1] - pts[0][1], pts[-1][0] - pts[0][0])
            length = polyline_len(pts)
        cx, cz, ang, depth = place_shelter(cx, cz, ang)
        shelters.append([r2(cx), r2(cz), round(ang, 3), r2(length), depth])

    # bicycle infrastructure from Radwege
    bike = []
    for f in load("RADWEGEOGD"):
        sub = f["properties"].get("SUBMERKMAL") or ""
        code = {"Radfahrerüberfahrt": "x", "Radfahren gegen die Einbahn": "c", "Mehrzweckstreifen": "m",
                "Baulicher Radweg": "p", "Getrennter Geh- und Radweg": "s", "Gemischter Geh- und Radweg": "g"}.get(sub)
        if not code:
            continue
        for line in geom_lines(f["geometry"]):
            pts = [P(c) for c in line]
            if all(inside(x, z, MARGIN) for x, z in pts) and polyline_len(pts) > 1.0:
                bike.append({"k": code, "pts": flat(pts)})

    # Michaelerplatz Roman excavation (OSM way 224242589)
    features = {}
    for wid, nds, t in ways:
        if wid == "224242589":
            features["michaelerExcavation"] = flat([nodes[n] for n in nds[:-1] if n in nodes])
        if wid == "388758688":
            features["virgil"] = flat([nodes[n] for n in nds[:-1] if n in nodes])

    # Stephansplatz: the Virgilkapelle (OSM way 388758688, white stone line) and the Maria-Magdalena-Kapelle
    # (dark stone line, traced from orthophoto 2024 pixels: z21 mosaic of x 150..200, z -272..-232) are
    # outlined in the paving.
    def px(pts):
        return flat([(150 + u * 50 / 1006, -272 + v * 40 / 804) for u, v in pts])

    features["magdalena"] = px([
        (244, 302), (300, 318), (310, 335), (388, 347), (400, 283), (550, 318), (525, 386), (525, 417), (594, 446),
        (619, 458), (625, 505), (644, 517), (647, 542), (625, 605), (394, 655), (306, 630), (281, 605), (250, 555),
        (212, 542), (162, 499), (156, 474), (197, 436), (200, 380), (234, 346),
    ])

    # Stephansplatz: inlaid dark Latin crosses (former cemetery), positions/orientation (foot -> head)
    # read off the orthophoto 2024 (reference/streets/ortho/virgil-lb2024.jpg); confirmed by
    # reference/streets/stephansplatz/7.jpg.
    def pxp(u, v):
        return (r2(150 + u * 50 / 1006), r2(-272 + v * 40 / 804))

    features["crosses"] = [
        [*pxp(432, 232), -2.55], [*pxp(533, 272), -0.98], [*pxp(560, 522), -0.98],
        [*pxp(690, 625), -0.98], [*pxp(180, 195), -1.05], [*pxp(848, 522), -0.98],
    ]
    # Michaelerplatz (orthophoto 2025 z21: reference/streets/ortho/michaelerplatz-pit-lb.jpg; photos
    # reference/streets/michaelerplatz/1-4,9.jpg): white corrugated half-pipe across the pit, Roman/medieval
    # wall remains inside it, and the 2024 elliptical granite disc around it.
    features["pitCover"] = [-246.1, -217.1, -253.1, -208.1]
    features["ruins"] = [
        [-258.0, -224.0, -254.0, -221.5], [-255.0, -222.5, -253.5, -215.5], [-255.5, -219.0, -250.0, -220.5],
        [-250.5, -219.5, -256.0, -214.0], [-253.5, -212.5, -249.5, -214.5], [-249.2, -210.0, -247.6, -206.8],
        [-249.6, -206.8, -245.8, -208.0], [-252.1, -204.1, -243.8, -205.8], [-251.4, -202.5, -243.1, -203.8],
        [-249.4, -198.8, -243.8, -198.8], [-249.1, -196.8, -243.4, -197.2],
    ]
    features["disc"] = [-250.0, -209.0, 13.3, 19.0]
    out = {
        "attribution": [
            "Stadt Wien – data.wien.gv.at (SISBELAGOGD, FMZKVERKEHR1OGD, FMZKVERKEHR2OGD, SISGEHSTEIGABSOGD, RADWEGEOGD, BEGEGNUNGSZONEOGD, FUSSGEHERZONEOGD; CC BY 4.0)",
            "OpenStreetMap contributors (ODbL)",
        ],
        "roadY": ROAD_Y,
        "surfaces": [
            [s["t"], s["m"], s["y"], round(s["ang"], 3), flat(s["outer"])] + [flat(h) for h in s["holes"]]
            for s in surfaces
        ],
        "walls": [v for w in walls for v in (r2(w[0]), r2(w[1]), r2(w[2]), r2(w[3]), round(w[4], 3), round(w[5], 3), w[6])],
        "cuts": [[r2(x), r2(z), d] for x, z, d in cuts],
        "zebras": zebras,
        "humps": [flat(h) for h in humps],
        "laneLines": lane_lines,
        "arrows": ortho_paint.get("arrows", []),
        "stopLines": ortho_paint.get("stop", []),
        "edgeLines": edge_lines,
        "trams": trams,
        "shelters": shelters,
        "redBikeCrossings": RED_BIKE_CROSSINGS,
        "redBikeLanes": RED_BIKE_LANES,
        "bike": clip_bike(bike),
        "bz": [flat(simplify(q)) for r in bz_polys for q, _ in clip_ring(r)],
        "features": features,
        "context": [[c["h"], c["roof"]] + flat(c["outer"]) for c in fill["context"]],
        "courts": {str(i): [flat(h) for h in c["holes"]] for i, c in enumerate(fill["context"]) if c.get("holes")},
        "seenPaint": {k: seen[k] for k in ("bikes", "triangles", "surfaces", "cycleBlocks", "zebraRed", "zebraRainbow")},
        "orthoPaint": {k: ortho_paint.get(k, []) for k in ("white", "yellow", "words")},
    }
    drop_sliced(out)
    cut_ramps(out)
    from ground_borders import borders, parks
    out["surfaces"].extend(parks(city, load("FMZKVERKEHR2OGD"), P))
    borders(out)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"), ensure_ascii=False)
    print(f"wrote {OUT}: {os.path.getsize(OUT) / 1e6:.2f} MB; surfaces={len(surfaces)} walls={len(walls)} "
          f"lanes={len(lane_lines)} trams={len(trams)} bike={len(bike)}")


if __name__ == "__main__":
    main()
