#!/usr/bin/env python3
"""
Real roofs for every building and edge block, from the City of Vienna LOD2.1 roof model
(https://www.wien.gv.at/ma41datenviewer/downloads/geodaten/lod2_gml/<tile>_lod2_gml.zip, CC BY 4.0, tiles in scripts/raw_lod2/)
and the 2025 orthophoto (a true orthophoto: roofs do not lean). roof_check.py replaces what the laser surface model, the
orthophoto and the Flächen-Mehrzweckkarte contradict and fills what LOD2 lacks.
Buildings modelled by hand (ids in src/geometry/heroes) are left out.
Output: public/data/roofs.bin, read by src/geometry/roofModel.ts.
Run after build_roads.py; needs numpy, scipy, shapely, pillow.
"""
import gc
import glob
import json
import math
import os
import re
import struct
import sys
import xml.etree.ElementTree as ET
import zipfile
from multiprocessing import get_context

import numpy as np
import shapely
from PIL import Image, ImageDraw
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polygonize, unary_union
from shapely.strtree import STRtree

import outline
from build_city_data import CENTER_LAT, CENTER_LON, METERS_PER_DEG_LAT, METERS_PER_DEG_LON
from roof_check import JOB as CHECKED, correct
from roof_learn import learn, rate, settle
from roof_pieces import find_pieces, place_pieces
from roof_survey import PHOTO_SHIFT, Survey

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
DATA = os.path.join(ROOT, "public", "data")
WINDOW = outline.OUTLINE
# ROOFS=w185196000,r1615597 does only these again and leaves the others in roofs.bin as they are; needs far less memory
ONLY = [k for k in os.environ.get("ROOFS", "").split(",") if k]
if ONLY:
    with open(os.path.join(DATA, "innere-stadt.json"), encoding="utf-8") as _f:
        WINDOW = WINDOW.intersection(unary_union([Polygon(b["outer"]) for b in json.load(_f)["buildings"] if b["id"] in ONLY]).buffer(60).envelope)
X0, Z0, X1, Z1 = WINDOW.bounds
STREET = 0.2  # height of the pavement on the map

# --- EPSG:31256 to map metres: inverse transverse Mercator, then the 7-parameter Helmert of EPSG:1618 ---

BESSEL = (6377397.155, 1 / 299.1528128)
WGS84 = (6378137.0, 1 / 298.257223563)
SHIFT = np.array([577.326, 90.129, 463.919])
RX, RY, RZ = (math.radians(v / 3600) for v in (5.137, 1.474, 5.297))
SCALE = 1 + 2.4232e-6
ROT = np.array([[1, -RZ, RY], [RZ, 1, -RX], [-RY, RX, 1]])


def to_local(e, n):
    a, f = BESSEL
    e2 = f * (2 - f)
    ep = e2 / (1 - e2)
    mu = (n + 5000000.0) / (a * (1 - e2 / 4 - 3 * e2**2 / 64 - 5 * e2**3 / 256))
    e1 = (1 - math.sqrt(1 - e2)) / (1 + math.sqrt(1 - e2))
    p = mu + (3 * e1 / 2 - 27 * e1**3 / 32) * np.sin(2 * mu) + (21 * e1**2 / 16 - 55 * e1**4 / 32) * np.sin(4 * mu) + (151 * e1**3 / 96) * np.sin(6 * mu)
    s, c, t2 = np.sin(p), np.cos(p), np.tan(p) ** 2
    big_c = ep * c * c
    nu = a / np.sqrt(1 - e2 * s * s)
    d = e / nu
    lat = p - np.tan(p) * (1 - e2 * s * s) / (1 - e2) * (d**2 / 2 - (5 + 3 * t2 + 10 * big_c - 4 * big_c**2 - 9 * ep) * d**4 / 24)
    lon = math.radians(16 + 1 / 3) + (d - (1 + 2 * t2 + big_c) * d**3 / 6) / c
    nu = a / np.sqrt(1 - e2 * np.sin(lat) ** 2)
    h = 160.0
    q = np.array([(nu + h) * np.cos(lat) * np.cos(lon), (nu + h) * np.cos(lat) * np.sin(lon), (nu * (1 - e2) + h) * np.sin(lat)])
    q = SHIFT[:, None] + SCALE * (ROT @ q)
    a, f = WGS84
    e2 = f * (2 - f)
    r = np.hypot(q[0], q[1])
    lat = np.arctan2(q[2], r * (1 - e2))
    for _ in range(5):
        nu = a / np.sqrt(1 - e2 * np.sin(lat) ** 2)
        lat = np.arctan2(q[2] + e2 * nu * np.sin(lat), r)
    return (np.degrees(np.arctan2(q[1], q[0])) - CENTER_LON) * METERS_PER_DEG_LON, -(np.degrees(lat) - CENTER_LAT) * METERS_PER_DEG_LAT


def tiles():
    """names of the 500 m tiles the outline touches: 100 + easting / 500, then northing / 500 - 600"""
    e, n = (v.ravel() for v in np.meshgrid(np.arange(0, 5001, 25.0), np.arange(338000, 344001, 25.0)))
    x, z = to_local(e, n)
    near = shapely.contains_xy(WINDOW.buffer(30), x, z)
    return sorted({f"{100 + int(a // 500)}{int(b // 500) - 600:03d}" for a, b in zip(e[near], n[near])})


# --- the roof model ---


def read_tile(tile):
    """[(rings as (x, z, height over Wiener Null), ground height)] of one tile's roof surfaces"""
    gml, bldg = "{http://www.opengis.net/gml}", "{http://www.opengis.net/citygml/building/1.0}"

    def polygons(part, kind):
        for bounded in part.findall(bldg + "boundedBy"):
            for surface in bounded.findall(bldg + kind):
                for poly in surface.iter(gml + "Polygon"):
                    rings = [np.array(list(map(float, r.text.split()))).reshape(-1, 3)[:-1] for r in poly.iter(gml + "posList")]
                    if rings and len(rings[0]) > 2:
                        yield rings

    out = []
    with zipfile.ZipFile(os.path.join(HERE, "raw_lod2", f"{tile}.zip")) as z, z.open(f"{tile}/{tile}.gml") as f:
        for _, el in ET.iterparse(f):
            if el.tag != bldg + "Building":
                continue
            for part in [el, *el.iter(bldg + "BuildingPart")]:
                grounds = [r[0][:, 2].min() for r in polygons(part, "GroundSurface")]
                for rings in polygons(part, "RoofSurface"):
                    out.append(([np.stack([*to_local(r[:, 0], r[:, 1]), r[:, 2]], 1) for r in rings], min(grounds) if grounds else rings[0][:, 2].min()))
            el.clear()
    return out


def fit_plane(pts):
    """(a, b, c) with y = a x + b z + c"""
    c = pts.mean(0)
    _, _, v = np.linalg.svd(pts - c)
    n = v[2]
    if abs(n[2]) < 0.05:
        return None
    return np.array([-n[0] / n[2], -n[1] / n[2], c[2] + (n[0] * c[0] + n[1] * c[1]) / n[2]])


def polys(g, least=0.0):
    return [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area > least]


def load_model():
    faces = []  # [polygon, plane, ground]
    with get_context("fork").Pool(outline.WORKERS) as pool:
        for tile in pool.imap(read_tile, tiles()):
            for rings, ground in tile:
                shape = Polygon(rings[0][:, :2], [r[:, :2] for r in rings[1:] if len(r) > 2]).buffer(0)
                if shape.area < 0.05 or not shape.intersects(WINDOW):
                    continue
                plane = fit_plane(rings[0])
                if plane is not None:
                    faces += [[p, plane, ground] for p in polys(shape, 0.05)]
    return faces


# --- our building records ---


def load_records():
    with open(os.path.join(DATA, "innere-stadt.json"), encoding="utf-8") as f:
        city = json.load(f)["buildings"]
    with open(os.path.join(DATA, "roads-detail.json"), encoding="utf-8") as f:
        rd = json.load(f)
    context, courts = rd["context"], rd.get("courts", {})
    sources = "".join(open(p, encoding="utf-8").read() for p in glob.glob(os.path.join(ROOT, "src", "geometry", "heroes", "*.ts")))
    hero_ids = set(re.findall(r"'([rw]\d{5,})'", sources)) - {"w293340846", "w185196000", "r1615597"}  # only a gate or portal of theirs is made by hand
    recs = []
    for b in city:
        hero = b["id"] in hero_ids or b["name"].startswith("Stephansdom") or "staatsoper" in b["name"].lower()
        recs.append({"id": b["id"], "outer": b["outer"], "holes": [h for h in b["holes"] if len(h) > 2], "h": b["h"], "minH": b["minH"], "part": b["isPart"], "hero": hero})
    for i, c in enumerate(context):
        recs.append({"id": f"context-{i}", "outer": list(zip(c[2::2], c[3::2])), "holes": [list(zip(r[::2], r[1::2])) for r in courts.get(str(i), [])], "h": c[0], "minH": 0, "part": False, "hero": False})
    seen = {}
    for r in recs:
        r["shape"] = Polygon(r["outer"], r["holes"]).buffer(0)
        # a building split into several outlines repeats its id
        n = seen[r["id"]] = seen.get(r["id"], 0) + 1
        r["key"] = r["id"] if n == 1 else f'{r["id"]}#{n}'
    return [r for r in recs if r["shape"].intersects(WINDOW)] if ONLY else recs


def rank(r):
    """of overlapping footprints the lower rank owns the ground"""
    return (r["minH"] > 1, not r["hero"], r["id"].startswith("context"), not r["part"], r["shape"].area)


# --- cutting the model to the records ---


def height(plane, x, z):
    return plane[0] * x + plane[1] * z + plane[2]


def joined(a, b):
    """newer versions of GEOS refuse some shapes that touch themselves"""
    try:
        return a.union(b)
    except shapely.errors.GEOSException:
        return shapely.make_valid(a).union(shapely.make_valid(b))


def merge_coplanar(faces):
    """joins touching pieces of one plane; the model triangulates many roofs"""
    faces = sorted(faces, key=lambda f: -f[0].area)
    changed = True
    while changed:
        changed = False
        out = []
        for shape, plane, ground in faces:
            for o in out:
                n1, n2 = (np.array([-p[0], -p[1], 1]) / math.hypot(p[0], p[1], 1) for p in (plane, o[1]))
                if n1 @ n2 < 0.9994 or not shape.intersects(o[0]):
                    continue
                c = shape.representative_point()
                if abs(height(plane, c.x, c.y) - height(o[1], c.x, c.y)) > 0.18:
                    continue
                u = joined(shape.buffer(0.02, join_style=2), o[0].buffer(0.02, join_style=2)).buffer(-0.02, join_style=2)
                if u.geom_type != "Polygon" or not u.is_valid:
                    continue
                o[0] = u
                changed = True
                break
            else:
                out.append([shape, plane, ground])
        faces = out
    return faces


def cut(own, model, tree):
    """the model's faces inside `own`, grown over slivers between the two outlines; None where the model has no such building"""
    faces = []
    for i in tree.query(own, predicate="intersects"):
        shape, plane, ground = model[i]
        faces += [[p, plane, ground] for p in polys(shape.intersection(own), 0.05)]
    # large outlines may hold courtyards
    if sum(f[0].area for f in faces) < (0.3 if own.area > 500 else 0.45) * own.area:
        return None
    # the model overlaps itself in a few places: the higher surface shows
    faces.sort(key=lambda f: -height(f[1], *f[0].representative_point().coords[0]))
    if sum(f[0].area for f in faces) > unary_union([f[0] for f in faces]).area + 0.5:
        taken, kept = Polygon(), []
        for f in faces:
            kept += [[p, f[1], f[2]] for p in polys(f[0].difference(taken), 0.05)]
            taken = taken.union(f[0])
        faces = kept
    faces = merge_coplanar(faces)
    for grow in (0.12, 0.3, 0.6, 1.0):
        rest = own.difference(unary_union([f[0].buffer(0.005) for f in faces]))
        # what is wide enough stays open: a light well
        rest = unary_union([p for p in polys(rest, 0.002)]).difference(unary_union([p.buffer(-0.8).buffer(0.85, join_style=2) for p in polys(rest, 3) if p.buffer(-0.8).area > 1]))
        if rest.area < 0.05:
            break
        for f in sorted(faces, key=lambda f: math.hypot(*f[1][:2])):
            if not f[0].intersects(rest.buffer(grow)):
                continue
            add = f[0].buffer(grow, join_style=2, mitre_limit=2).intersection(rest)
            if add.area < 0.001:
                continue
            u = f[0].union(add.buffer(0.012, join_style=2)).intersection(own)
            f[0] = max(polys(u), key=lambda p: p.area)
            rest = rest.difference(f[0])
    out = []
    for f in faces:
        s = f[0].simplify(0.05)
        out += [[p, f[1], f[2]] for p in polys(s, 0.25)]
    return out


JOB = {}  # what the forked workers read


def cut_one(i):
    r = JOB["recs"][i]
    return cut(r["own"].buffer(-0.02).buffer(0.02, join_style=2), JOB["model"], JOB["tree"])


def geometry(survey, photo):
    model = load_model()
    print(len(model), "model faces")
    recs = load_records()
    tree = STRtree([f[0] for f in model])
    rec_tree = STRtree([r["shape"] for r in recs])
    todo = []
    for i, r in enumerate(recs):
        own = r["shape"]
        for j in rec_tree.query(own, predicate="intersects"):
            if j != i and (rank(recs[j]), j) < (rank(r), i):
                own = own.difference(recs[j]["shape"])
        r["own"] = own
        r["faces"] = None
        if r["hero"] or r["minH"] > 1:
            continue
        # another record stands on nearly all of it
        if own.area < 0.1 * r["shape"].area:
            r["faces"] = []
            continue
        todo.append(i)
    JOB.update(recs=recs, model=model, tree=tree)
    with get_context("fork").Pool(outline.WORKERS) as pool:
        for i, faces in zip(todo, pool.imap(cut_one, todo, 8)):
            recs[i]["faces"] = faces
    for r in recs:
        if r["faces"]:
            areas = [f[0].area for f in r["faces"]]
            order = np.argsort([f[2] for f in r["faces"]])
            half = np.searchsorted(np.cumsum(np.array(areas)[order]), sum(areas) / 2)
            ground = r["ground"] = r["faces"][order[half]][2]
            for f in r["faces"]:
                f[1] = f[1] - np.array([0, 0, ground - STREET])
    report, *laser = correct(recs, survey, photo, WINDOW.bounds, STREET)
    share_edges(recs)
    add_annexes(model, recs)
    # raised OSM parts repeat what the model already has on the building below
    for r in recs:
        if r["minH"] > 1 and not r["hero"]:
            below = [recs[j] for j in rec_tree.query(r["shape"], predicate="intersects") if recs[j]["faces"]]
            if sum(o["shape"].intersection(r["shape"]).area for o in below) > 0.5 * r["shape"].area:
                r["faces"] = []
    return model, recs, report, laser


def tidy(faces, own):
    """makes the faces share their edges: no slits, no needles, no teeth. What is wide enough for a light well stays open"""
    body = [unary_union(polys(f[0].buffer(-0.1, join_style=2).buffer(0.1, join_style=2).intersection(f[0]), 0.1)) for f in faces]
    # a strip between two roofs goes to whatever lies right beside it, the flatter first
    gap = own.difference(unary_union(body))
    gap = gap.difference(unary_union([p.buffer(-0.45).buffer(0.5, join_style=2) for p in polys(gap, 0.5)]))
    for grow in (0.12, 0.25, 0.5):
        for k in sorted(range(len(faces)), key=lambda k: math.hypot(*faces[k][1][:2])):
            if gap.area < 0.01 or body[k].is_empty:
                continue
            add = body[k].buffer(grow, join_style=2, mitre_limit=2).intersection(gap)
            if add.area > 0.001:
                body[k] = unary_union(polys(body[k].union(add.buffer(0.006, join_style=2)).intersection(own).difference(unary_union([b for n, b in enumerate(body) if n != k])), 0.02))
                gap = gap.difference(body[k])
    lines = shapely.union_all([own.boundary, *(b.boundary for b in body if not b.is_empty)], grid_size=0.005)
    cells = [c for c in polygonize(lines) if own.contains(c.representative_point())]
    tree = STRtree(body)
    group = []
    for c in cells:
        hit = tree.query(c.representative_point(), predicate="within")
        # -1 light well, None to be given away
        group.append(int(hit[0]) if len(hit) else -1 if polys(c.buffer(-0.45), 0.5) else None)
    near = STRtree(cells)
    while None in group:
        given = []
        for k in [k for k, g in enumerate(group) if g is None]:
            edge = {}
            for n in near.query(cells[k], predicate="touches"):
                if group[n] is not None:
                    edge[group[n]] = edge.get(group[n], 0) + cells[k].boundary.intersection(cells[n].boundary).length
            if edge and max(edge.values()) > 0:
                given.append((k, max(edge, key=edge.get)))
        if not given:
            break
        for k, g in given:
            group[k] = g
    shapes, who = [], []
    for g in sorted({g for g in group if g is not None}):
        for p in polys(unary_union([c for c, h in zip(cells, group) if h == g])):
            shapes.append(p)
            who.append(g)
    if not shapes or not shapely.coverage_is_valid(shapes):
        return faces
    even = shapely.coverage_simplify(shapes, 0.3, simplify_boundary=False)
    return [[p, *faces[g][1:]] for s, g in zip(even, who) if g >= 0 for p in polys(s, 0.02)]


def tidy_one(i):
    r = JOB["recs"][i]
    return tidy(r["faces"], r["own"])


def share_edges(recs):
    todo = [i for i, r in enumerate(recs) if r["faces"] and not r["hero"] and r["minH"] <= 1]
    JOB.update(recs=recs)
    with get_context("fork").Pool(outline.WORKERS) as pool:
        for i, faces in zip(todo, pool.imap(tidy_one, todo, 8)):
            recs[i]["faces"] = faces


def add_annexes(model, recs):
    """courtyard roofs the records lack go to the building they lean on"""
    known = unary_union([r["shape"] for r in recs]).buffer(0.4)
    extra = unary_union([f[0] for f in model]).intersection(WINDOW).difference(known).buffer(-0.7).buffer(0.7, join_style=2)
    tree = STRtree([r["shape"] for r in recs])
    faces = STRtree([f[0] for f in model])
    for piece in polys(extra, 12):
        near = tree.query(piece, predicate="dwithin", distance=0.8)
        if not len(near) or any(recs[j]["hero"] for j in near) or not WINDOW.buffer(-3).contains(piece):
            continue
        # the bridge of the Ankeruhr is a work in sculpture/works/hoher-markt.ts
        if piece.contains(Point(272.4, -518.1)):
            continue
        r = max((recs[j] for j in near), key=lambda r: (bool(r["faces"]), piece.buffer(0.8).intersection(r["shape"]).area))
        if not r["faces"]:
            continue
        cuts = [[p, model[i][1] - np.array([0, 0, r["ground"] - STREET]), model[i][2]] for i in faces.query(piece, predicate="intersects") for p in polys(model[i][0].intersection(piece), 1)]
        r["faces"] += merge_coplanar(cuts)


# --- walls ---


def intervals(a, b, off, tree, shapes):
    """[(t0, t1, face)] along the segment a-b moved by `off` to its right"""
    d = b - a
    length = math.hypot(*d)
    n = np.array([d[1], -d[0]]) / length * off
    line = LineString([a + n, b + n])
    out = []
    for i in tree.query(line, predicate="intersects"):
        hit = line.intersection(shapes[i])
        for g in getattr(hit, "geoms", [hit]):
            if g.geom_type != "LineString" or g.is_empty:
                continue
            t = sorted(float((np.array(c) - a - n) @ d) / length**2 for c in (g.coords[0], g.coords[-1]))
            if (t[1] - t[0]) * length > 0.08:
                out.append((max(0.0, t[0]), min(1.0, t[1]), int(i)))
    out.sort()
    # snap to the ends and to each other
    snap = 0.4 / length
    res = []
    for t0, t1, i in out:
        prev = res[-1][1] if res else 0.0
        if t1 <= prev + 1e-6:
            continue
        if t0 < prev or t0 - prev < snap:
            t0 = prev
        res.append([t0, t1, i])
    if res and 1 - res[-1][1] < snap:
        res[-1][1] = 1.0
    return res


def add_walls(recs):
    """step walls [x1, z1, x2, z2, top1, top2, bottom1, bottom2] inside each record and the height profile of its outline"""
    planes, shapes = [], []
    for r in recs:
        for f in r["faces"] or []:
            planes.append(f[1])
            shapes.append(f[0])
    tree = STRtree(shapes)
    JOB.update(recs=recs, planes=planes, shapes=shapes, faces=tree, outlines=STRtree([r["shape"] for r in recs]))
    with get_context("fork").Pool(outline.WORKERS) as pool:
        for r, walls in zip(recs, pool.imap(walls_of, range(len(recs)), 8)):
            r["steps"], r["tops"], r["party"] = walls


def walls_of(ri):
    recs, planes, shapes, tree, rec_tree = (JOB[k] for k in ("recs", "planes", "shapes", "faces", "outlines"))
    r = {**recs[ri], "steps": [], "tops": [], "party": []}
    if r["faces"] is None or r["minH"] > 1:
        return [], [], []
    rim = r["shape"].boundary
    shapely.prepare(rim)
    for shape, plane, _ in r["faces"]:
        shape = shapely.geometry.polygon.orient(shape, 1.0)
        for ring in [shape.exterior, *shape.interiors]:
            pts = np.array(ring.coords)
            for a, b in zip(pts[:-1], pts[1:]):
                length = math.hypot(*(b - a))
                if length < 0.12:
                    continue
                found = intervals(a, b, 0.09, tree, shapes)
                t = 0.0
                spans = []
                for t0, t1, i in found:
                    if t0 > t:
                        spans.append((t, t0, None))
                    spans.append((t0, t1, planes[i]))
                    t = t1
                if t < 1:
                    spans.append((t, 1.0, None))
                for t0, t1, other in spans:
                    if (t1 - t0) * length < 0.1:
                        continue
                    mid = a + (b - a) * (t0 + t1) / 2
                    # the outline itself is a facade
                    if rim.distance(shapely.Point(mid)) < 0.07:
                        continue
                    if other is None:
                        # a slit is no light well: the roof beyond it goes on, or the facade closes it
                        far = shapely.Point(mid + np.array([b[1] - a[1], a[0] - b[0]]) / length * 0.45)
                        beyond = tree.query(far, predicate="within")
                        if len(beyond):
                            other = planes[beyond[0]]
                        elif not r["shape"].contains(far):
                            continue
                    p, q = a + (b - a) * t0, a + (b - a) * t1
                    hp, hq = height(plane, *p), height(plane, *q)
                    lp, lq = (0.0, 0.0) if other is None else (height(other, *p), height(other, *q))
                    if max(hp - lp, hq - lq) < 0.15:
                        continue
                    if hp < lp or hq < lq:
                        k = (hp - lp) / ((hp - lp) - (hq - lq))
                        m = p + (q - p) * k
                        hm = height(plane, *m)
                        if hp < lp:
                            p, hp, lp = m, hm, hm
                        else:
                            q, hq, lq = m, hm, hm
                    r["steps"].append([*p, *q, hp, hq, lp, lq])
    rings = [r["outer"], *r["holes"]]
    for k, ring in enumerate(rings):
        pts = np.array(ring, float)
        area = float(np.sum(pts[:, 0] * np.roll(pts[:, 1], -1) - np.roll(pts[:, 0], -1) * pts[:, 1]))
        inward = -0.09 if (area > 0) == (k == 0) else 0.09
        tops, party = [], []
        for a, b in zip(pts, np.roll(pts, -1, 0)):
            length = math.hypot(*(b - a))
            prof = []
            if length > 0.05:
                for t0, t1, i in intervals(a, b, inward, tree, shapes) if length > 0.3 else []:
                    h0, h1 = (max(2.0, height(planes[i], *(a + (b - a) * t))) for t in (t0, t1))
                    if prof and abs(prof[-1][3] - h0) < 0.06 and prof[-1][1] == t0 and abs((prof[-1][3] - prof[-1][2]) / (prof[-1][1] - prof[-1][0]) - (h1 - h0) / (t1 - t0)) < 0.02 * length:
                        prof[-1][1], prof[-1][3] = t1, h1
                    else:
                        prof.append([t0, t1, h0, h1])
            tops.append(prof)
            n = np.array([b[1] - a[1], a[0] - b[0]]) / max(length, 1e-6) * -math.copysign(0.5, inward)
            out = [a + (b - a) * t + n for t in (0.2, 0.5, 0.8)]
            # a low annex does not make the wall above it a party wall
            party.append(all(any(j != ri and recs[j]["h"] > max(5, recs[ri]["h"] / 3) and recs[j]["minH"] < 3 for j in rec_tree.query(shapely.Point(p), predicate="within")) for p in out))
        r["tops"].append(tops)
        r["party"].append(party)
    # edges too short to sample continue their neighbours
    for tops in r["tops"]:
        for k, prof in enumerate(tops):
            if not prof:
                before, after = tops[k - 1], tops[(k + 1) % len(tops)]
                a, b = r["outer"][k % len(r["outer"])], r["outer"][(k + 1) % len(r["outer"])]
                if before and after and tops is r["tops"][0] and math.dist(a, b) <= 0.3:
                    h = min(before[-1][3], after[0][2])
                    tops[k] = [[0.0, 1.0, h, h]]
    return r["steps"], r["tops"], r["party"]


def mark_streets(recs):
    """outline edges of the edge blocks that face the street network rather than a courtyard"""
    free = WINDOW.difference(unary_union([r["shape"].buffer(0.05) for r in recs if r["h"] > 5]))
    street = max(polys(free.buffer(-1.2)), key=lambda p: p.area).buffer(1.4)
    shapely.prepare(street)
    for r in recs:
        r["street"] = []
        if not r["id"].startswith("context"):
            continue
        pts = np.array(r["outer"], float)
        side = 1 if Polygon(r["outer"]).exterior.is_ccw else -1
        for k, (a, b) in enumerate(zip(pts, np.roll(pts, -1, 0))):
            length = math.hypot(*(b - a))
            if length > 1.5:
                n = np.array([b[1] - a[1], a[0] - b[0]]) / length * side
                if all(street.contains(shapely.Point(a + (b - a) * t + n * 1.5)) for t in (0.3, 0.7)):
                    r["street"].append(k)


# --- colours from the orthophoto ---

SUN_AZIMUTH, SUN_ELEVATION = 156, 57  # best separation of lit and shaded street pixels over the model's cast shadows
RED, BROWN, GREY, COPPER, FLAT, GLASS = range(6)


def raster(shape, k, size, clip=None):
    """(rows, cols, mask) of a polygon in an image with k pixels per metre"""
    x0, z0, x1, z1 = shape.bounds
    c0, r0 = max(0, int((x0 - X0) * k[0])), max(0, int((z0 - Z0) * k[1]))
    c1, r1 = min(size[0], int((x1 - X0) * k[0]) + 2), min(size[1], int((z1 - Z0) * k[1]) + 2)
    if c1 <= c0 or r1 <= r0:
        return None
    m = Image.new("1", (c1 - c0, r1 - r0))
    d = ImageDraw.Draw(m)
    for ring, v in [(shape.exterior, 1), *((h, 0) for h in shape.interiors)]:
        d.polygon([((x - X0) * k[0] - c0, (z - Z0) * k[1] - r0) for x, z in ring.coords], fill=v)
    return slice(r0, r1), slice(c0, c1), np.asarray(m)


def cast_shadows(model, k=2.5):
    """(shaded, built) at k pixels per metre"""
    size = (int((X1 - X0) * k), int((Z1 - Z0) * k))
    dsm = np.zeros(size[::-1], np.float32)
    for shape, plane, _ in model:
        got = raster(shape, (k, k), size)
        if got:
            rows, cols, m = got
            zz, xx = np.mgrid[rows, cols]
            part = dsm[rows, cols]
            part[m] = np.maximum(part[m], height(plane, xx / k + X0, zz / k + Z0)[m])
    built = dsm > 0
    dsm[~built] = 17.0
    dx, dz = math.sin(math.radians(SUN_AZIMUTH)), -math.cos(math.radians(SUN_AZIMUTH))
    fall = math.tan(math.radians(SUN_ELEVATION)) / k
    shaded = np.zeros(dsm.shape, bool)
    h, w = dsm.shape
    for n in range(1, int(45 / fall)):
        i, j = round(dz * n), round(dx * n)
        src = dsm[max(0, i) : h + min(0, i), max(0, j) : w + min(0, j)]
        at = (slice(max(0, -i), h + min(0, -i)), slice(max(0, -j), w + min(0, -j)))
        shaded[at] |= src - n * fall > dsm[at] + 0.3
    return shaded, built


def load_photo():
    """the orthophoto cropped to the bounds of the outline"""
    img, x0, z0, kx, kz = outline.load_ortho()
    return img.crop((round((X0 - x0) * kx), round((Z0 - z0) * kz), round((X1 - x0) * kx), round((Z1 - z0) * kz)))


def photo_at(img):
    a = np.asarray(img)
    kx, kz = img.size[0] / (X1 - X0), img.size[1] / (Z1 - Z0)

    def colour(x, z):
        """0 beyond the photo"""
        i, j = np.floor((z + PHOTO_SHIFT[1] - Z0) * kz).astype(int), np.floor((x + PHOTO_SHIFT[0] - X0) * kx).astype(int)
        inside = (i >= 0) & (j >= 0) & (i < a.shape[0]) & (j < a.shape[1])
        return a[i.clip(0, a.shape[0] - 1), j.clip(0, a.shape[1] - 1)] * inside[..., None]

    return colour


def add_colours(model, recs, img):
    size = img.size
    k = (size[0] / (X1 - X0), size[1] / (Z1 - Z0))
    lin = (np.arange(256) / 255.0) ** 2.2
    photo = np.asarray(img)
    shaded, built = cast_shadows(model)
    small = np.asarray(img.resize(shaded.shape[::-1], Image.BOX))
    grow = lambda m: m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    dark, lit = ~grow(~shaded), ~grow(shaded)
    # haze is the veil over the darkest shadows; sunlit paving is taken as neutral
    s = lin.astype(np.float32)[small]
    haze = np.percentile(s[shaded].reshape(-1, 3), 0.5, axis=0)
    green = small[..., 1].astype(int) - np.maximum(small[..., 0], small[..., 2]) > 14
    paving = np.median(s[lit & ~grow(built) & ~green & (small.max(2) > 90)], axis=0) - haze
    white = paving.mean() / paving * np.array([1.01, 1.02, 0.97])
    sun = np.array([math.sin(math.radians(SUN_AZIMUTH)), -math.cos(math.radians(SUN_AZIMUTH))]) * math.cos(math.radians(SUN_ELEVATION))
    up = math.sin(math.radians(SUN_ELEVATION))
    up_size = lambda m: np.asarray(Image.fromarray(m).resize(size, Image.NEAREST))
    dark, lit = up_size(dark), up_size(lit)

    def sample(shape):
        inner = shape.buffer(-0.35)
        got = raster(max(polys(inner), key=lambda p: p.area), k, size) if polys(inner, 0.4) else raster(shape, k, size)
        if got is None:
            return None, None, 0
        rows, cols, m = got
        px = np.maximum(lin[photo[rows, cols]] - haze, 1e-4) * white
        med = lambda sel: np.median(px[sel], axis=0) if sel.sum() >= 10 else None
        a, b = m & lit[rows, cols], m & dark[rows, cols]
        return med(a), med(b), a.sum() / max(1, m.sum())

    jobs = [(r, f, *sample(f[0])) for r in recs for f in r["faces"] or []]
    ratio = [d / l for _, f, l, d, share in jobs if l is not None and d is not None and math.hypot(*f[1][:2]) < 0.1 and 0.25 < share < 0.75]
    sky = np.median(ratio, axis=0)  # skylight as a share of the full light on a level surface
    print("haze", haze.round(4), "white", white.round(3), "sky share", sky.round(3), "from", len(ratio))
    for r, f, l, d, share in jobs:
        n = np.array([-f[1][0], -f[1][1], 1]) / math.hypot(f[1][0], f[1][1], 1)
        facing = max(0.0, n[0] * sun[0] + n[1] * sun[1] + n[2] * up) / up
        tilt = (1 + n[2]) / 2
        f[3:] = [None, False]
        if l is not None and share > 0.12 and facing > 0.2:
            f[3:] = [l / ((1 - sky) * facing + sky * tilt), True]
        elif d is not None or l is not None:
            f[3:] = [(d if d is not None else l) / (sky * tilt), False]
    for r in recs:
        if r["faces"] is None and not r["hero"]:
            l, d, _ = sample(max(polys(r["own"]) or [r["shape"]], key=lambda p: p.area))
            r["flat"] = l if l is not None else d / sky if d is not None else None
    return haze, white


def hsv(c):
    """hue in degrees, saturation, value of a linear colour, on display-coded channels"""
    r, g, b = np.clip(c, 0, 1.5) ** (1 / 2.2)
    top, low = max(r, g, b), min(r, g, b)
    return math.degrees(math.atan2(math.sqrt(3) * (g - b), 2 * r - g - b)) % 360, (top - low) / max(top, 1e-4), top


def material(c, slope):
    h, s, v = hsv(c)
    if 185 <= h <= 235 and s > 0.3:
        return GLASS
    if 135 <= h < 190 and s > 0.15:
        return COPPER
    if slope < 0.14:
        return FLAT
    if (h < 40 or h > 340) and s > 0.32:
        return RED
    if (h < 50 or h > 335) and s > 0.13:
        return BROWN
    return GREY


def settle_colours(recs):
    """gives every face a material and a display colour (0..255)"""
    for r in recs:
        faces = r["faces"] or []
        lit = [f for f in faces if f[3] is not None and f[4]]
        for f in faces:
            f.append(material(f[3], math.hypot(*f[1][:2])) if f[3] is not None else None)
        # a shaded slope looks like the sunny slope of the same material nearby
        for f in faces:
            if f[4] or not lit:
                continue
            steep = math.hypot(*f[1][:2]) >= 0.14
            alike = [o for o in lit if (math.hypot(*o[1][:2]) >= 0.14) == steep] or lit
            if f[3] is None:
                o = min(alike, key=lambda o: o[0].distance(f[0]) - 0.01 * o[0].area)
            else:
                h1 = f[3] / f[3].sum()
                o = min(alike, key=lambda o: 60 * np.abs(o[3] / o[3].sum() - h1).sum() + 0.15 * o[0].distance(f[0]) - 0.003 * min(o[0].area, 300))
                if np.abs(o[3] / o[3].sum() - h1).sum() > 0.16:
                    continue
            f[3], f[5] = o[3], o[5] if steep or o[5] in (FLAT, GLASS, COPPER) else FLAT
        # one covering, one colour: slopes lean towards the mean of their material in the building
        for m in (RED, BROWN, GREY, COPPER):
            same = [f for f in faces if f[5] == m]
            if len(same) > 1:
                mean = np.average([f[3] for f in same], axis=0, weights=[f[0].area for f in same])
                for f in same:
                    f[3] = 0.5 * f[3] + 0.5 * mean
        for f in faces:
            c = f[3] if f[3] is not None else np.array([0.2, 0.19, 0.18])
            # deep shadow hides the covering; gravel, felt and slate are never black
            least = 0.055 if f[4] else 0.1
            light = c @ (0.2126, 0.7152, 0.0722)
            if light < least and f[5] != GLASS:
                c = c + (least - light)
            f[3] = display(c, 1.3 if f[5] == RED else 1.12)
            f[5] = GREY if f[5] is None else f[5]
        if r.get("flat") is not None:
            r["flat"] = display(r["flat"])


SUNLIGHT = np.array([1.04, 1.0, 0.91])  # tint the page's afternoon sun gives a white roof


def display(c, vivid=1.12):
    v = np.clip(c, 0.012, 0.8) ** (1 / 2.2)
    grey = v.mean()
    v = np.clip(grey + (v - grey) * vivid, 0.05, 1) / SUNLIGHT ** (1 / 2.2)
    return np.clip(np.round(v * 255), 0, 255).astype(int)


# --- output ---


def pack(recs):
    """uint32 length of a JSON header, the header, then int16 values; lengths in cm, plane slopes in 1/1500, edge positions in 1/10000.
    Header: [id (with #2, #3 where it repeats), origin x, origin z, first value (-1 no model, -2 part of the building below), roof colour without a model,
    height of the building's zero over Wiener Null, 1 where neither photo nor surface model shows what stands on the roof]; values: see src/geometry/roofModel.ts."""
    header, data = [], []
    cm = lambda v: int(np.clip(round(v * 100), -32768, 32767))
    word = lambda hi, lo: (int(hi) << 8 | int(lo)) - (65536 if int(hi) > 127 else 0)
    for r in recs:
        if r["hero"] or ONLY and r["id"] not in ONLY:
            continue
        flat = r.get("flat")
        if r["faces"] is None or r["minH"] > 1:
            if flat is not None:
                header.append([r["key"], 0, 0, -1, "#%02x%02x%02x" % tuple(flat)])
            elif r["faces"] is not None:
                header.append([r["key"], 0, 0, -2, None])
            continue
        c = r["shape"].centroid
        ox, oz = round(c.x, 1), round(c.y, 1)
        header.append([r["key"], ox, oz, len(data), None, round(r.get("ground", STREET) - STREET, 2), int(r["guess"])])
        data += [len(r["faces"]), len(r["steps"]), len(r["tops"])]
        for shape, plane, _, rgb, _, mat in r["faces"]:
            x0, z0 = shape.exterior.coords[0]
            data += [word(mat, rgb[0]), word(rgb[1], rgb[2]), *(int(np.clip(round(v * 1500), -32768, 32767)) for v in plane[:2]), cm(height(plane, x0, z0)), 1 + len(shape.interiors)]
            for ring in [shape.exterior, *shape.interiors]:
                pts = list(ring.coords)[:-1]
                data += [len(pts), *(v for x, z in pts for v in (cm(x - ox), cm(z - oz)))]
        for s in r["steps"]:
            data += [cm(s[0] - ox), cm(s[1] - oz), cm(s[2] - ox), cm(s[3] - oz), *map(cm, s[4:])]
        for k, (tops, party) in enumerate(zip(r["tops"], r["party"])):
            data.append(len(tops))
            for e, (prof, blank) in enumerate(zip(tops, party)):
                flags = int(blank) | (2 if k == 0 and e in r["street"] else 0)
                if len(prof) == 1 and prof[0][0] == 0 and prof[0][1] == 1 and abs(prof[0][2] - prof[0][3]) < 0.02:
                    data += [flags | 4, cm(prof[0][2])]
                else:
                    data.append(flags | len(prof) << 3)
                    for t0, t1, h0, h1 in prof:
                        data += [round(t0 * 10000), round(t1 * 10000), cm(h0), cm(h1)]
        data.append(len(r["pieces"]))
        for p in r["pieces"]:
            turn = (p["a"] + math.pi) % (2 * math.pi) - math.pi
            data += [word(p["kind"], p["rgb"][0]), word(p["rgb"][1], p["rgb"][2]), cm(p["x"] - ox), cm(p["z"] - oz), round(turn * 10000)]
            data += [*(cm(p[k]) for k in "lwhy"), *(int(np.clip(round(v * 1500), -32768, 32767)) for v in p["slope"])]
    path = os.path.join(DATA, "roofs.bin")
    if ONLY:
        with open(path, "rb") as f:
            old = f.read()
        n = struct.unpack("<I", old[:4])[0]
        before = np.frombuffer(old[4 + n :], "<i2").tolist()
        for h in header:
            h[3] += len(before) if h[3] >= 0 else 0
        header = [h for h in json.loads(old[4 : 4 + n]) if h[0].split("#")[0] not in ONLY] + header
        data = before + data
    head = json.dumps(header, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    with open(path, "wb") as f:
        f.write(struct.pack("<I", len(head)) + head + np.array(data, "<i2").tobytes())
    print(len(header), "records,", len(data), "values,", os.path.getsize(path), "bytes")


def main():
    img = load_photo()
    survey = Survey(to_local)
    survey.fetch(WINDOW.buffer(45))
    model, recs, report, laser = geometry(survey, photo_at(img))
    CHECKED.clear()  # grids of the whole city, a gigabyte
    gc.collect()
    found = find_pieces(recs, survey, *laser, STREET)
    if "learn" in sys.argv:
        learn(recs, found)
    pieces = place_pieces(recs, found, settle(recs, found))
    pieces["check"] = rate([p for r in recs for p in r["pieces"]], recs)
    print("roofs kept out of the learning:", pieces["check"])
    if not ONLY:
        with open(os.path.join(HERE, "ogd", "roof-check.json"), "w", encoding="utf-8") as f:
            json.dump({"roofs": report, "pieces": pieces}, f, ensure_ascii=False, indent=0)
    add_walls(recs)
    mark_streets(recs)
    haze, white = add_colours(model, recs, img)
    settle_colours(recs)
    for r in recs:
        for p in r["pieces"]:
            p["rgb"] = display(np.maximum((np.array(p["rgb"]) / 255) ** 2.2 - haze, 1e-4) * white)
    pack(recs)


if __name__ == "__main__":
    # macOS stops forked workers at random without this, and reads it only when a process starts
    if sys.platform == "darwin" and "OBJC_DISABLE_INITIALIZE_FORK_SAFETY" not in os.environ:
        os.execve(sys.executable, [sys.executable, *sys.argv], {**os.environ, "OBJC_DISABLE_INITIALIZE_FORK_SAFETY": "YES"})
    main()
