#!/usr/bin/env python3
"""
What lies beyond the edge of the map and is seen from its streets -> public/data/beyond.bin, read by src/render/beyond.ts.

Plain houses, the ground between them, water and trees, coarse: from the City of Vienna's LOD2.1 roof model, the
Flächen-Mehrzweckkarte, the ground model, the orthophoto and the tree register (data.wien.gv.at, CC BY 4.0). Fronts are made up in the
shader: storeys and window axes by the size of each wall. Only what somebody on foot can see over the houses is kept.

Raw files that the other scripts have no use for are fetched once to scripts/raw_beyond.
Run after build_roads.py, ramps.py and build_terrain.py; needs numpy, scipy, shapely 2.1 with GEOS 3.12, pillow. About three minutes, 1 GB.
"""
import json
import math
import os
import pickle
import re
import struct
import subprocess
import sys
import time
import zipfile
from collections import defaultdict
from multiprocessing import get_context

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, uniform_filter
from shapely.geometry import LineString, MultiPoint, Point, Polygon, box
from shapely.ops import polygonize, unary_union
from shapely.strtree import STRtree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_fmzk_bays as fmzk  # noqa: E402
import build_terrain as terrain  # noqa: E402
import outline  # noqa: E402
from build_city_data import CENTER_LAT, CENTER_LON, METERS_PER_DEG_LAT, METERS_PER_DEG_LON  # noqa: E402
from build_roofs import to_local  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "public", "data")
OUT = os.path.join(DATA, "beyond.bin")
RAW = os.path.join(HERE, "raw_beyond")
LOD2 = os.path.join(HERE, "raw_lod2")
AGENT = "reference-fetcher/1.0 (generic)"
STREET, DATUM = 0.2, 17.0
EYE = 1.85
# metres one looks beyond the edge, and the raster on which it is found out
REACH, CELL = 470.0, 2.0
# a house has to stand in the way of so many of the sight lines
OFTEN = 40
# and a wall, a face of the roof, a square of the ground
WALL, FACE, SQUARE = 44, 150, 150
# close to the edge one may stand where none of those did who were asked
HERE_ALL = 70
# metres from the edge up to which cornices stand out
CLOSE = 54
# whole numbers in the file: metres, and the middle of the map
UNIT, MID = 0.05, (0.0, -350.0)


# --- raw data ---


def get(url, path):
    if os.path.exists(path):
        return True
    os.makedirs(os.path.dirname(path), exist_ok=True)
    for _ in range(4):
        time.sleep(0.3)
        if subprocess.run(["curl", "-sS", "-f", "-m", "120", "-A", AGENT, "-o", path + ".part", url]).returncode == 0:
            os.replace(path + ".part", path)
            return True
    return False


def model_tiles():
    e, n = (v.ravel() for v in np.meshgrid(np.arange(0, 5001, 25.0), np.arange(338000, 344001, 25.0)))
    x, z = to_local(e, n)
    near = shapely.contains_xy(outline.OUTLINE.buffer(260), x, z)
    paths = []
    for t in sorted({f"{100 + int(a // 500)}{int(b // 500) - 600:03d}" for a, b in zip(e[near], n[near])}):
        path = os.path.join(LOD2, f"{t}.zip")
        if not os.path.exists(path):
            path = os.path.join(RAW, f"{t}.zip")
            if not get(f"https://www.wien.gv.at/ma41datenviewer/downloads/geodaten/lod2_gml/{t}_lod2_gml.zip", path):
                print("no tile", t)
                continue
        paths.append(path)
    return paths


def read_model(path):
    """[(rings of the ground, [rings] of the roof)] by building, as (x, z, height over Wiener Null)"""
    def rings(text, kind):
        out = []
        for part in re.findall(f"<bldg:{kind}.*?</bldg:{kind}>", text, re.S):
            for poly in re.findall(r"<gml:Polygon.*?</gml:Polygon>", part, re.S):
                r = [np.array(q.split(), float).reshape(-1, 3)[:-1] for q in re.findall(r"<gml:posList[^>]*>([^<]+)<", poly)]
                if r and len(r[0]) > 2:
                    out.append([np.stack([*to_local(a[:, 0], a[:, 1]), a[:, 2]], 1) for a in r])
        return out
    found = []
    with zipfile.ZipFile(path) as z:
        for name in z.namelist():
            if name.endswith(".gml"):
                for text in z.read(name).decode("utf-8", "replace").split("<bldg:Building ")[1:]:
                    roof = rings(text, "RoofSurface")
                    if roof:
                        found.append((rings(text, "GroundSurface"), roof))
    return found


class Photo:
    """The orthophoto at 0.8 m per pixel, tile by tile."""
    Z = 17

    def __init__(self):
        self.tiles = {}

    def at(self, x, z):
        lon, lat = CENTER_LON + x / METERS_PER_DEG_LON, CENTER_LAT - z / METERS_PER_DEG_LAT
        n = 2 ** self.Z
        u, v = (lon + 180) / 360 * n, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n
        out = np.zeros((len(u), 3))
        for i, j in {(int(a), int(b)) for a, b in zip(u, v)}:
            if (i, j) not in self.tiles:
                path = os.path.join(RAW, f"ortho-{self.Z}-{i}-{j}.jpeg")
                ok = get(f"https://mapsneu.wien.gv.at/wmts/lb/farbe/google3857/{self.Z}/{j}/{i}.jpeg", path)
                self.tiles[i, j] = np.array(Image.open(path).convert("RGB")) if ok else np.full((256, 256, 3), 128)
            t = self.tiles[i, j]
            k = (u.astype(int) == i) & (v.astype(int) == j)
            out[k] = t[((v[k] - j) * 256).astype(int), ((u[k] - i) * 256).astype(int)]
        return out


# --- heights ---


class Ground:
    def __init__(self):
        with open(os.path.join(DATA, "terrain.bin"), "rb") as f:
            b = f.read()
        self.x0, self.z0, self.step, nx, nz, _ = struct.unpack("<6f", b[:24])
        self.h = np.frombuffer(b[24:], "<i2").reshape(int(nz), int(nx)) / 1000
        self.gk = terrain.grid_to_gk()
        self.model = uniform_filter(terrain.ground_model(), 3)

    def map(self, x, z):
        """as in src/geometry/terrain.ts: a surface of flat triangles"""
        nz, nx = self.h.shape
        u, v = (np.clip((np.asarray(c, float) - o) / self.step, 0, n - 1.001) for c, o, n in ((x, self.x0, nx), (z, self.z0, nz)))
        i, j = u.astype(int), v.astype(int)
        a, b = u - i, v - j
        h = self.h
        return np.where(a >= b, h[j, i] * (1 - a) + h[j, i + 1] * (a - b) + h[j + 1, i + 1] * b, h[j, i] * (1 - b) + h[j + 1, i] * (b - a) + h[j + 1, i + 1] * a)

    def survey(self, x, z):
        return terrain.ground_at(self.model, self.gk, np.asarray(x, float), np.asarray(z, float)) - DATUM


# --- what one sees ---


def polys(g, least=0.0):
    return [p for p in shapely.get_parts(g) if p.geom_type == "Polygon" and p.area > least] if not g.is_empty else []


class Sight:
    """A raster of heights, and how often its cells are seen by people who stand about on the map."""

    def __init__(self, plate, ground, inner, model):
        x0, z0, x1, z1 = plate.bounds
        self.x0, self.z0 = x0 - REACH, z0 - REACH
        self.w, self.h = int((x1 - x0 + 2 * REACH) / CELL), int((z1 - z0 + 2 * REACH) / CELL)
        gx, gz = np.meshgrid(self.x0 + (np.arange(self.w) + 0.5) * CELL, self.z0 + (np.arange(self.h) + 0.5) * CELL)
        base = ground.map(gx, gz).astype("f4")
        im = Image.new("F", (self.w, self.h), -99)
        d = ImageDraw.Draw(im)
        for h, ring in sorted(inner, key=lambda b: b[0]):
            d.polygon(self.dots(ring), fill=float(ground.map(*ring[0])) + h)
        ids = Image.new("I", (self.w, self.h), 0)
        di = ImageDraw.Draw(ids)
        for k, (_, roof) in enumerate(model):
            for r in sorted(roof, key=lambda r: r[0][:, 2].mean()):
                d.polygon(self.dots(r[0]), fill=float(r[0][:, 2].max() - DATUM))
                di.polygon(self.dots(r[0]), fill=k + 1)
        within = Image.new("L", (self.w, self.h), 0)
        ImageDraw.Draw(within).polygon(self.dots(plate.exterior.coords), fill=1)
        self.tops = np.array(im)
        self.look(base, self.tops, np.array(ids), np.array(within) == 1, len(model))

    def dots(self, ring):
        return [((p[0] - self.x0) / CELL - 0.5, (p[1] - self.z0) / CELL - 0.5) for p in ring]

    def look(self, base, tops, ids, within, n):
        built = tops > -50
        zs, xs = np.where(within & ~built)
        pick = np.random.default_rng(3).choice(len(xs), 16000, replace=False)
        ex, ez = xs[pick].astype("f4"), zs[pick].astype("f4")
        ey = base[zs[pick], xs[pick]] + EYE
        self.count, self.floor, self.houses, self.before = np.zeros(n, int), *(np.zeros(base.shape, "i4") for _ in range(3))
        for way in np.radians(np.arange(0, 360, 0.75)):
            dx, dz = math.cos(way), math.sin(way)
            most, live = np.full(len(ex), -1.0, "f4"), np.arange(len(ex))
            for t in range(1, int(REACH / CELL)):
                u, v = (ex[live] + dx * t + 0.5).astype(int), (ez[live] + dz * t + 0.5).astype(int)
                on = (u >= 0) & (v >= 0) & (u < self.w) & (v < self.h)
                live, u, v = live[on], u[on], v[on]
                slope = np.where(built[v, u], (tops[v, u] - ey[live]) / (t * CELL), -9)
                k = (slope > most[live]) & (ids[v, u] > 0)
                np.add.at(self.count, ids[v, u][k] - 1, 1)
                np.add.at(self.houses, (v[k], u[k]), 1)
                # where the sight line comes from
                np.add.at(self.before, ((ez[live][k] + dz * (t - 1) + 0.5).astype(int), (ex[live][k] + dx * (t - 1) + 0.5).astype(int)), 1)
                k = ~built[v, u] & ~within[v, u] & ((base[v, u] - ey[live]) / (t * CELL) > most[live])
                np.add.at(self.floor, (v[k], u[k]), 1)
                most[live] = np.maximum(most[live], slope)
                live = live[most[live] < 0.7]

    def of(self, raster, x, z):
        u, v = ((np.asarray(x) - self.x0) / CELL).astype(int), ((np.asarray(z) - self.z0) / CELL).astype(int)
        on = (u >= 0) & (v >= 0) & (u < self.w) & (v < self.h)
        return np.where(on, raster[np.clip(v, 0, self.h - 1), np.clip(u, 0, self.w - 1)], 0)


# --- houses ---

# plain Vienna plaster as measured on photographs of the streets within, quiet; and the later houses
PLASTER = ["#d8d3c6", "#cfc8b9", "#d9d5cb", "#c9c4b7", "#d5ccb8", "#c8beac", "#c1bbb0", "#dcd7ca", "#cdc4b1", "#d2cfc7", "#c6bca9", "#d8cfba"]
LATER = ["#c9c8c3", "#b9b7b1", "#d3d1ca", "#aeaca6"]
STONE = "#cbc4b4"
TILE = ["#8c6253", "#84594b", "#936a59", "#7d5a4e"]
# churches and halls without rows of windows: a place inside, and the paint
SOLEMN = {"Votivkirche": (-807, -1039, 60, "#cfc8b8"), "Karlskirche": (141, 873, 48, "#dcd8cd")}
# seen on a photograph (KartaView 30956133): the ministry by the Aspernbrücke, dark green glass with piers of brick
KNOWN = [(1189, -504, "#66716b")]
OLD, NEW, PLAIN = 0, 1, 2


def plane(pts):
    a = np.c_[pts[:, :2] - pts[:, :2].mean(0), np.ones(len(pts))]
    (p, q, r), *_ = np.linalg.lstsq(a, pts[:, 2], rcond=None)
    return np.array([p, q, r - p * pts[:, 0].mean() - q * pts[:, 1].mean()])


def height(f, x, z):
    return f[0] * x + f[1] * z + f[2]


def pieces_of(job):
    """The roof as few faces that fit together without gaps: [(polygon, plane, lowest, highest)]"""
    roof, fine = job
    faces = []
    for rings in roof:
        p = Polygon(rings[0][:, :2], [r[:, :2] for r in rings[1:]])
        if not p.is_valid:
            p = shapely.make_valid(p)
        p = max(polys(p), key=lambda q: q.area, default=None)
        if p is None or p.area < 0.3:
            continue
        f = plane(rings[0])
        if math.hypot(f[0], f[1]) < 16:
            faces.append([p, f, rings[0][:, 2].min(), rings[0][:, 2].max()])
    if not faces:
        return []
    # faces that go on into each other
    group = list(range(len(faces)))

    def root(i):
        while group[i] != i:
            i = group[i]
        return i
    tree = STRtree([f[0] for f in faces])
    for i, (p, f, *_) in enumerate(faces):
        for j in tree.query(p.buffer(0.1)):
            if j <= i:
                continue
            q, g = faces[j][:2]
            if abs(f[0] - g[0]) + abs(f[1] - g[1]) > 0.14:
                continue
            c = shapely.intersection(p.buffer(0.1), q.buffer(0.1)).centroid
            if not c.is_empty and abs(height(f, c.x, c.y) - height(g, c.x, c.y)) < 0.35:
                group[root(j)] = root(i)
    whole = defaultdict(list)
    for i in range(len(faces)):
        whole[root(i)].append(i)
    grouped = []
    for ids in whole.values():
        big = max(ids, key=lambda i: faces[i][0].area)
        grouped.append([[faces[i][0] for i in ids], faces[big][1], min(faces[i][2] for i in ids), max(faces[i][3] for i in ids)])
    # one net of lines for all of them, so that neighbours share their corners
    lines = unary_union([shapely.set_precision(p.boundary, 0.05) for g in grouped for p in g[0]])
    cells = [c for c in polygonize(lines) if c.area > 0.02]
    trees = STRtree([p for g in grouped for p in g[0]])
    owner = [k for k, g in enumerate(grouped) for _ in g[0]]
    label = {}
    for n, c in enumerate(cells):
        at = c.representative_point()
        over = {owner[i] for i in trees.query(at, predicate="intersects")}
        if over:
            label[n] = max(over, key=lambda k: height(grouped[k][1], at.x, at.y))
        elif c.area < 9:
            label[n] = -1
    regions = defaultdict(list)
    loose = []
    for n, k in label.items():
        (loose if k < 0 else regions[k]).append(cells[n])
    shapes = [[unary_union(v), *grouped[k][1:]] for k, v in regions.items()]
    shapes = [[p, *s[1:]] for s in shapes for p in polys(s[0])] + [[p, None, 0, 0] for p in loose]
    # dormers, chimneys and strips go with the face they share most of their outline with
    while len(shapes) > 1:
        small = [s for s in shapes if s[1] is None or s[0].area < 40 / fine or s[0].area / s[0].length < 1 / fine]
        if not small:
            break
        s = min(small, key=lambda s: s[0].area)
        shapes = [t for t in shapes if t is not s]
        shared = [(t[0].boundary.intersection(s[0].boundary).length if t[1] is not None else 0) for t in shapes]
        k = int(np.argmax(shared))
        if shared[k] < 0.2:
            if s[1] is not None and s[0].area > 40:
                shapes.append([s[0].buffer(0), *s[1:]])
                break
            continue
        joined = polys(unary_union([shapes[k][0], s[0]]))
        shapes[k][0] = max(joined, key=lambda p: p.area)
    shapes = [s for s in shapes if s[1] is not None]
    if not shapes:
        return []
    simple = shapely.coverage_simplify([Polygon(s[0].exterior, [h for h in s[0].interiors if Polygon(h).area > 12]) for s in shapes], 2.4 / fine)
    return [(p, s[1], s[2], s[3]) for s, q in zip(shapes, simple) for p in polys(q, 3)]


def hex3(c):
    return [int(c[i:i + 2], 16) for i in (1, 3, 5)]


def roof_paint(rgb, f, seed):
    """Tile where the photograph is red, else sheet or gravel as light as it is there."""
    r, g, b = np.median(rgb, 0)
    if r > g * 1.13 and r > b * 1.2:
        return hex3(TILE[seed % len(TILE)])
    flat = math.hypot(f[0], f[1]) < 0.12
    v = float(np.clip((r + g + b) / 3 * 0.88, 84, 168 if flat else 150))
    green = np.clip((g - (r + b) / 2) * 0.8, 0, 14)
    return [int(v - green * 0.6), int(v + green * 0.4), int(v - green * 0.1 + 1)]


def houses(plate, model, sight, ground, photo):
    print("houses", flush=True)
    keep = [k for k in range(len(model)) if sight.count[k] >= OFTEN]
    solemn_at = lambda x, z: next((c for a, b, r, c in SOLEMN.values() if math.hypot(x - a, z - b) < r), None)
    with get_context("fork").Pool(2) as pool:
        made = pool.map(pieces_of, [(model[k][1], 6 if solemn_at(*model[k][1][0][0][0, :2]) else 1.4 if plate.distance(Point(model[k][1][0][0][0, :2])) < 40 else 0.8) for k in keep], chunksize=8)
    prints = [unary_union([p for p, *_ in m]).buffer(0) if m else Polygon() for m in made]
    around = STRtree(prints)
    walls, fronts, verts, tris, paints = [], [], [], [], []
    for n, (k, parts) in enumerate(zip(keep, made)):
        if not parts or prints[n].area < 24:
            continue
        x, z = prints[n].representative_point().coords[0]
        seed = int(abs(x * 7.3 + z * 13.7) * 10) % 9973
        feet = [r[0][:, 2].min() - DATUM for r in model[k][0]]
        foot = min(feet) if feet else float(ground.survey([x], [z])[0])
        top = max(p[3] for p in parts) - DATUM
        if top - foot < 3.2:
            continue
        solemn = solemn_at(x, z)
        away = plate.distance(prints[n])
        close = away < HERE_ALL
        steep = sum(p.area for p, f, *_ in parts if math.hypot(f[0], f[1]) > 0.2) / prints[n].area
        style = PLAIN if solemn or prints[n].area < 60 else OLD if steep > 0.4 or 17 < top - foot < 28 and seed % 3 else NEW
        known = next((c for a, b, c in KNOWN if prints[n].area > 2000 and prints[n].distance(Point(a, b)) < 12), None)
        paint = solemn or known or (PLASTER[seed % len(PLASTER)] if style != NEW else LATER[seed % len(LATER)])
        # heights at the corners: faces that meet there within half a metre meet exactly
        corners = defaultdict(list)
        for i, (p, f, lo, hi) in enumerate(parts):
            for r in (p.exterior, *p.interiors):
                for c in r.coords[:-1]:
                    corners[c].append((float(np.clip(height(f, *c), lo - 0.2, hi + 0.2)) - DATUM, i))
        level = {}
        for c, hs in corners.items():
            hs.sort()
            run = [hs[0]]
            for h in [*hs[1:], (1e9, -1)]:
                if h[0] - run[-1][0] > 0.6:
                    for _, i in run:
                        level[c, i] = sum(q[0] for q in run) / len(run)
                    run = []
                run.append(h)
        sides = {}
        for i, (p, *_) in enumerate(parts):
            for r in shapely.get_rings(shapely.orient_polygons(p)):
                q = list(r.coords)
                for a, b in zip(q, q[1:]):
                    sides[a, b] = i
        # faces of the roof
        for i, (p, f, *_) in enumerate(parts):
            spots = np.array([(c.x, c.y) for c in shapely.get_parts(shapely.points(np.stack(np.meshgrid(np.arange(p.bounds[0], p.bounds[2], 1.4) + 0.7, np.arange(p.bounds[1], p.bounds[3], 1.4) + 0.7), -1).reshape(-1, 2)))]).reshape(-1, 2)
            spots = spots[shapely.contains_xy(p, spots[:, 0], spots[:, 1])] if len(spots) else spots
            if not len(spots):
                spots = np.array([p.representative_point().coords[0]])
            if sight.of(sight.houses, spots[:, 0], spots[:, 1]).sum() < (2 if close else FACE):
                continue
            c = roof_paint(photo.at(spots[:, 0], spots[:, 1]), f, seed)
            at = {}
            for t in polys(shapely.constrained_delaunay_triangles(p)):
                t = t.exterior.coords[:-1]
                if len(t) != 3 or any((q, i) not in level for q in t):
                    continue
                # seen from above they turn the way that three.js calls the front
                if (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) > 0:
                    t = t[::-1]
                for q in t:
                    if q not in at:
                        at[q] = len(verts)
                        verts.append((*q, level[q, i]))
                tris.append([at[q] for q in t])
                paints.append(c)
        # steps in the roof
        def shown(a, b):
            """whether anybody looks at a wall from its outer side, the right one of the way from a to b"""
            d = np.array([b[1] - a[1], a[0] - b[0]]) / math.dist(a, b)
            q = np.linspace(a, b, 2 + int(math.dist(a, b) / 1.2))
            return max(sight.of(sight.before, *(q + d * o).T).sum() for o in (0.9, 2.2)) >= (2 if close else WALL)
        outer = defaultdict(list)
        for (a, b), i in sides.items():
            j = sides.get((b, a))
            if j is None:
                outer[a].append((b, i))
                continue
            up = [level.get((q, i), 0) - level.get((q, j), 0) for q in (a, b)]
            if max(up) > 1.5 and math.dist(a, b) > 2 and shown(a, b):
                # the upper part of a tower has windows like the rest
                lift = min(level.get((q, i), 0) for q in (a, b))
                tower = style != PLAIN and min(up) > 7 and math.dist(a, b) > 5
                fronts.append((math.dist(a, b), foot, lift, style, hex3(paint), seed) if tower else (0, 0, 0, PLAIN, hex3(paint), seed))
                walls.append((*a, *b, *(min(level.get((q, j), 0), level.get((q, i), 0)) for q in (a, b)), level.get((a, i), 0), level.get((b, i), 0), len(fronts) - 1, 0.0))
        # outer walls, strung together to fronts as long as they run on
        while outer:
            a = next(iter(outer))
            chain = []
            while a in outer:
                b, i = outer[a].pop()
                if not outer[a]:
                    del outer[a]
                chain.append((a, b, i))
                a = b
            way = lambda s: math.atan2(s[1][1] - s[0][1], s[1][0] - s[0][0])
            bend = lambda s, t: abs((way(t) - way(s) + math.pi) % (2 * math.pi) - math.pi)
            first = next((k for k in range(len(chain)) if bend(chain[k - 1], chain[k]) > 0.2), 0)
            chain = chain[first:] + chain[:first]
            runs = [[chain[0]]]
            for s, t in zip(chain, chain[1:]):
                if bend(s, t) > 0.2:
                    runs.append([])
                runs[-1].append(t)
            for run in runs:
                length = sum(math.dist(a, b) for a, b, _ in run)
                if length < 0.6 or not any(shown(a, b) for a, b, _ in run):
                    continue
                p, q = np.array(run[0][0]), np.array(run[-1][1])
                d = (q - p) / max(1e-6, np.hypot(*(q - p)))
                # rings run with the house on their left: outside is on the right of the way
                off = p + (q - p) / 2 + np.array([d[1], -d[0]]) * 0.9
                if prints[n].contains(Point(off)):
                    off = p + (q - p) / 2 - np.array([d[1], -d[0]]) * 0.9
                beside = [m for m in around.query(Point(off), predicate="intersects") if m != n]
                eaves = min(level.get((c, i), top) for a, b, i in run for c in (a, b))
                low = float(ground.survey([off[0]], [off[1]])[0])
                low = low if abs(low - foot) < 6 else foot
                # how high the house next door reaches there
                over = float(np.median(sight.of(sight.tops, *(np.linspace(p, q, 5) + (off - (p + q) / 2) * 2.2).T))) if beside else low
                kind = style if length > 3.4 and eaves - over > (5 if over == low else 7) else PLAIN
                # a sixteenth: with a cornice
                if kind != PLAIN and not beside and length > 3 and plate.distance(Point(off)) < CLOSE:
                    kind += 16
                fronts.append((length, low, eaves, kind, hex3(paint), seed))
                u = 0.0
                for a, b, i in run:
                    walls.append((*a, *b, min(foot, low) - 0.6, min(foot, low) - 0.6, level.get((a, i), eaves), level.get((b, i), eaves), len(fronts) - 1, u))
                    u += math.dist(a, b)
    drawn = sum(6 if fronts[w[8]][3] >= 16 and math.dist(w[:2], w[2:4]) > 1.2 else 2 for w in walls)
    print(len(keep), "houses,", len(walls), "walls,", len(fronts), "fronts,", drawn, "triangles of them,", len(tris), "of roofs", flush=True)
    return walls, fronts, verts, tris, paints


# --- ground ---

ROAD, PAVE, GREEN, WATER = 0, 1, 2, 3
KINDS = {
    "Fahrbahn": ROAD, "Ruhender Verkehr": ROAD, "Zebrastreifen": ROAD, "Fahrbahnschwelle": ROAD, "Gleiskörper Wiener Linien": ROAD, "Gleiskörper Bahn": ROAD, "Private Verkehrsfläche": ROAD,
    "Grünfläche": GREEN, "Sonstige Grünfläche": GREEN, "Wiese": GREEN, "Sportfeld": GREEN, "Natürliches Gewässer": WATER,
}


def shares(parts):
    """Leftovers and strips less than a metre wide go to the neighbour they touch most: left out, they would be holes."""
    scrap = [p.area < 6 or p.buffer(-0.5).is_empty for _, p in parts]
    big, bits = [q for q, s in zip(parts, scrap) if not s], [p for (_, p), s in zip(parts, scrap) if s]
    tree, more = STRtree([p for _, p in big]), defaultdict(list)
    for p in bits:
        by = [(big[i][1].intersection(p).length, i) for i in tree.query(p, predicate="intersects") if big[i][0] != WATER]
        if by and max(by)[0] > 0:
            more[max(by)[1]].append(p)
    shapes = [max(polys(unary_union([p, *more[i]])), key=lambda q: q.area) if i in more else p for i, (_, p) in enumerate(big)]
    return shapes, [k for k, _ in big]


def floor(plate, sight, ground):
    """The ground that is seen, cut along a net of squares that grow with the distance; along the edge it is all but that of the map itself."""
    print("ground", flush=True)
    fmzk.WINDOW = (900, 339900, 4500, 342700)
    areas = defaultdict(list)
    for sheet in fmzk.SHEETS:
        for t, ps in fmzk.shapes(os.path.join(fmzk.RAW, f"{sheet}_fmzk.zip")):
            if t["LAYER"] in KINDS:
                areas[KINDS[t["LAYER"]]] += [shapely.make_valid(Polygon(r[0], r[1:])) for r in ps]
    reach = plate.buffer(REACH - 30).simplify(15)
    # the plate is bare for a metre along the outline; along the rivers its models end with it
    start = plate.buffer(-1.0, join_style=2).simplify(0.35)
    left = reach.difference(start)
    lay = {}
    for kind, close in ((WATER, 1.5), (GREEN, 1.2), (ROAD, 1.5)):
        g = unary_union([p for p in areas[kind] if p.intersects(reach)]).buffer(close, join_style=2).buffer(-2 * close, join_style=2).buffer(close, join_style=2)
        # far off paving and road are one
        g = unary_union(polys(g.intersection(left if kind == WATER else left.intersection(plate.buffer(110 if kind == GREEN else 40))), 220))
        lay[kind] = g
        left = left.difference(g)
    lay[PAVE] = left
    shapes, kinds = shares([(k, p) for k, g in lay.items() for p in polys(g, 0.001)])
    shapes = list(shapely.coverage_simplify(shapes, 18, simplify_boundary=False))
    tree = STRtree(shapes)
    # what is still open between them
    whole = unary_union(shapes)
    holes = polys(whole.buffer(0.6, join_style=2).buffer(-0.6, join_style=2).difference(whole), 0.02)
    gaps = STRtree(holes)

    edge = plate.exterior
    size = {}

    def bent(x, z, s):
        """does the ground of the map lie elsewhere than a square of this size would have it?"""
        a, b, c, d = (float(ground.map(x + i * s, z + j * s)) for i, j in ((0, 0), (1, 0), (1, 1), (0, 1)))
        m = s / 2
        mids = ((m, 0, (a + b) / 2), (s, m, (b + c) / 2), (m, s, (c + d) / 2), (0, m, (a + d) / 2), (m, m, (a + c) / 2))
        return any(abs(float(ground.map(x + i, z + j)) - h) > 0.12 and edge.distance(Point(x + i, z + j)) < 10 for i, j, h in mids)

    def split(x, z, s):
        b = box(x, z, x + s, z + s)
        if start.contains(b) or not reach.intersects(b):
            return
        n = max(1, int(s / CELL))
        gx, gz = np.meshgrid(x + (np.arange(n) + 0.5) * s / n, z + (np.arange(n) + 0.5) * s / n)
        far = edge.distance(b)
        # along the edge every bit counts: it closes the joint to the ground of the map
        if far < 1:
            gx, gz = np.meshgrid(np.arange(x - 4, x + s + 5, 2), np.arange(z - 4, z + s + 5, 2))
        if sight.of(sight.floor, gx, gz).sum() < (1 if far < 1 else SQUARE):
            return
        if s > (16 if far < 2 else 32 if far < 16 else 64) or (s == 16 and far < 1 and bent(x, z, s)):
            for i in (0, 1):
                for j in (0, 1):
                    split(x + i * s / 2, z + j * s / 2, s / 2)
        else:
            size[x, z] = s
    x0, z0, x1, z1 = reach.bounds
    for i in range(math.floor(x0 / 64), math.ceil(x1 / 64)):
        for j in range(math.floor(z0 / 64), math.ceil(z1 / 64)):
            split(i * 64.0, j * 64.0, 64.0)

    def square(x, z):
        for s in (8, 16, 32, 64):
            q = (math.floor(x / s) * s, math.floor(z / s) * s)
            if size.get(q) == s:
                return (*q, s)
        return None

    known = {}

    def node(x, z):
        """height of a corner; where a larger square ends beside it, it lies on that one's side"""
        if (x, z) not in known:
            big = max((q for dx in (-1, 1) for dz in (-1, 1) for q in [square(x + dx, z + dz)] if q), key=lambda q: q[2], default=None)
            on = (0.0, 0.0) if not big else ((x - big[0]) % big[2], (z - big[1]) % big[2])
            if any(on):
                s = big[2]
                if on[0]:
                    a, b, t = (big[0], z), (big[0] + s, z), on[0] / s
                else:
                    a, b, t = (x, big[1]), (x, big[1] + s), on[1] / s
                known[x, z] = node(*a) * (1 - t) + node(*b) * t
            else:
                d = 0.0 if start.contains(Point(x, z)) else edge.distance(Point(x, z))
                t = min(1.0, max(0.0, (d - 14) / 12))
                known[x, z] = float(ground.map(x, z)) * (1 - t) + float(ground.survey([x], [z])[0]) * t
        return known[x, z]

    # the water lies level
    wet = [p for k, p in zip(kinds, shapes) if k == WATER]
    pool = {}
    for p in wet:
        c = np.array([(q.x, q.y) for q in shapely.get_parts(MultiPoint(shapely.get_coordinates(p.buffer(-4) if not p.buffer(-4).is_empty else p)))])
        pool[id(p)] = float(np.percentile(ground.survey(c[:, 0], c[:, 1]), 30))
    verts, tris, kind, index = [], [], [], {}

    def put(x, z, y):
        key = (round(x / UNIT), round(z / UNIT), round(y / UNIT))
        if key not in index:
            index[key] = len(verts)
            verts.append((x, z, y))
        return index[key]
    banks = []
    for (x, z), s in size.items():
        h = [node(x, z), node(x + s, z), node(x + s, z + s), node(x, z + s)]
        for half in (((0, 0), (1, 0), (1, 1)), ((0, 0), (1, 1), (0, 1))):
            t = Polygon([(x + a * s, z + b * s) for a, b in half])
            first = half[1] == (1, 0)

            def y(p, q):
                a, b = (p - x) / s, (q - z) / s
                return h[0] * (1 - a) + h[1] * (a - b) + h[2] * b if first else h[0] * (1 - b) + h[3] * (b - a) + h[2] * a
            parts = [[i, p] for i in tree.query(t, predicate="intersects") for p in polys(shapely.intersection(shapes[i], t, grid_size=UNIT), 0.001)]
            # all on one net, so that neighbours meet in the same corners and no sky shines through; a sliver goes to the neighbour it touches most: left out, it would be a hole
            parts.sort(key=lambda q: -q[1].area)
            parts += [[None, p] for i in gaps.query(t, predicate="intersects") for p in polys(shapely.intersection(holes[i], t, grid_size=UNIT), 0.001)]
            whole = []
            for i, p in parts:
                thin = i is None or p.area < (0.5 if s == 8 else 2 if s == 16 else 10) or 2 * p.area / p.length < 0.7
                by = max(whole, key=lambda q: q[1].intersection(p).length, default=None) if thin and (i is None or pool.get(id(shapes[i])) is None) else None
                if by and pool.get(id(shapes[by[0]])) is None and by[1].intersection(p).length > 0:
                    by[1] = max(polys(shapely.union(by[1], p, grid_size=UNIT)), key=lambda q: q.area)
                elif i is not None or whole:
                    whole.append([min(whole, key=lambda q: q[1].distance(p))[0] if i is None else i, p])
            for i, p in whole:
                level = pool.get(id(shapes[i]))
                if level is None or p.area > 0.3:
                    if p.area > 0:
                        for c in polys(shapely.constrained_delaunay_triangles(p)):
                            c = c.exterior.coords[:-1]
                            if (c[1][0] - c[0][0]) * (c[2][1] - c[0][1]) - (c[1][1] - c[0][1]) * (c[2][0] - c[0][0]) > 0:
                                c = c[::-1]
                            if len({(round(q[0] / UNIT), round(q[1] / UNIT)) for q in c}) == 3:
                                tris.append([put(*q, y(*q) if level is None else level) for q in c])
                                kind.append(kinds[i])
                    if level is not None:
                        shore = shapes[i].boundary.intersection(t)
                        for line in shapely.get_parts(shapely.line_merge(shore) if shore.geom_type == "MultiLineString" else shore):
                            if line.geom_type == "LineString" and start.boundary.distance(line.centroid) > 0.5:
                                q = list(line.coords)
                                banks += [(*a, *b, level - 0.3, level - 0.3, y(*a), y(*b)) for a, b in zip(q, q[1:])]
    print(len(tris), "triangles of ground,", len(banks), "of banks", flush=True)
    return verts, tris, kind, banks


# --- trees ---


def fetch_trees():
    path = os.path.join(RAW, "trees.json")
    if not os.path.exists(path):
        s, w, n, e, k, found = 48.1962, 16.3498, 48.2255, 16.3902, 6, {}
        base = "https://data.wien.gv.at/daten/geo?service=WFS&version=1.1.0&request=GetFeature&typeName=ogdwien:BAUMKATOGD&srsName=EPSG:4326&outputFormat=json"
        for i in range(k):
            for j in range(k):
                b = [s + (n - s) * j / k, w + (e - w) * i / k, s + (n - s) * (j + 1) / k, w + (e - w) * (i + 1) / k]
                # the server is often overloaded and then answers 500
                for _ in range(40):
                    r = subprocess.run(["curl", "-sS", "-f", "-m", "60", "-A", AGENT, base + "&bbox=" + ",".join(f"{v:.6f}" for v in b) + ",urn:ogc:def:crs:EPSG::4326"], capture_output=True)
                    try:
                        for f in json.loads(r.stdout)["features"]:
                            found[f["id"]] = [round(c, 7) for c in f["geometry"]["coordinates"]] + [f["properties"].get(q) for q in ("GATTUNG_ART", "BAUMHOEHE", "KRONENDURCHMESSER")]
                        break
                    except ValueError:
                        time.sleep(3)
                time.sleep(1.5)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(sorted(found.values(), key=lambda v: v[:2]), f, ensure_ascii=False, separators=(",", ":"))
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def trees(plate, sight, ground):
    out = []
    for lon, lat, name, high, wide in fetch_trees():
        x, z = (lon - CENTER_LON) * METERS_PER_DEG_LON, (CENTER_LAT - lat) * METERS_PER_DEG_LAT
        if plate.contains(Point(x, z)) or sight.of(sight.floor, [x], [z])[0] < 130:
            continue
        h, d = 3.0 + 5 * ((high or 2) - 0.5), 1.5 + 3 * ((wide or 2) - 0.5)
        out.append((x, z, float(ground.survey([x], [z])[0]), min(h, 26), min(max(d, 3), 15)))
    print(len(out), "trees")
    return out


# --- the file ---


def pack(houses, floor, trees):
    """Eight counts as little-endian uint32, then for each list its columns, one after the other; whole numbers are UNIT metres from MID.
    Within a column each number is the difference to the one before, with its sign in the lowest bit."""
    walls, fronts, rv, rt, rp = houses
    gv, gt, gk, banks = floor
    short = lambda v, o=0.0: np.round((np.asarray(v, float) - o) / UNIT).astype(np.int64)
    out = [struct.pack("<8I", len(walls), len(fronts), len(rv), len(rt), len(gv), len(gt), len(banks), len(trees))]

    def bytes_of(n):
        """low bytes, then high ones"""
        out.append((n & 255).astype("u1").tobytes() + (n >> 8).astype("u1").tobytes())

    def column(v):
        d = np.diff(np.asarray(v, np.int64), prepend=0)
        d = (d + 32768) % 65536 - 32768
        bytes_of(np.where(d < 0, -2 * d - 1, 2 * d))

    def corners(t):
        """each is new, 0, or was there so many corners before the newest"""
        t = np.array(t).ravel()
        newest = np.maximum.accumulate(np.r_[-1, t])[:-1]
        assert (t <= newest + 1).all()
        bytes_of(newest + 1 - t)

    def line(rows, n):
        a = np.array(rows, float).reshape(-1, n)
        for i, o in ((0, MID[0]), (2, MID[0]), (1, MID[1]), (3, MID[1])):
            column(short(a[:, i], o))
        for i in range(4, 8):
            column(short(a[:, i], -STREET))
        return a
    a = line(walls, 10)
    column(a[:, 8])
    column(short(a[:, 9]))
    f = fronts
    column(short([q[0] for q in f]))
    column(short([q[1] for q in f], -STREET))
    column(short([q[2] for q in f], -STREET))
    column([q[3] for q in f])
    for i in range(3):
        column([q[4][i] for q in f])
    column([q[5] for q in f])
    for v, t in ((rv, rt), (gv, gt)):
        v = np.array(v, float).reshape(-1, 3)
        column(short(v[:, 0], MID[0]))
        column(short(v[:, 1], MID[1]))
        column(short(v[:, 2], -STREET))
        corners(t)
        if t is rt:
            for i in range(3):
                column([p[i] for p in rp])
        else:
            column(gk)
    line(banks, 8)
    t = np.array(trees, float).reshape(-1, 5)
    for i, o in ((0, MID[0]), (1, MID[1]), (2, -STREET), (3, 0), (4, 0)):
        column(short(t[:, i], o))
    return b"".join(out)


def main():
    with open(os.path.join(DATA, "roads-detail.json"), encoding="utf-8") as f:
        rd = json.load(f)
    with open(os.path.join(DATA, "innere-stadt.json"), encoding="utf-8") as f:
        city = json.load(f)
    plate = Polygon([(q[i], q[i + 1]) for q in rd["features"]["plate"]["side"] for i in range(1, len(q), 3)]).buffer(0)
    inner = [(b["h"], b["outer"]) for b in city["buildings"] if b["minH"] < 3] + [(c[0], list(zip(c[2::2], c[3::2]))) for c in rd["context"]]
    ground = Ground()
    cache = os.environ.get("BEYOND_CACHE")
    if cache and os.path.exists(cache):
        with open(cache, "rb") as f:
            model, sight = pickle.load(f)
    else:
        with get_context("fork").Pool(2) as pool:
            model = [b for part in pool.imap(read_model, model_tiles()) for b in part]
        outside = lambda b: not plate.contains(Point(*np.concatenate([r[0] for r in b[1]]).mean(0)[:2]))
        model = [b for b in model if outside(b)]
        print(len(model), "buildings beyond the edge", flush=True)
        sight = Sight(plate, ground, inner, model)
        if cache:
            with open(cache, "wb") as f:
                pickle.dump((model, sight), f)
    made = houses(plate, model, sight, ground, Photo())
    ground_ = floor(plate, sight, ground)
    data = pack(made, ground_, trees(plate, sight, ground))
    with open(OUT, "wb") as f:
        f.write(data)
    import gzip
    print(len(data), "bytes,", len(gzip.compress(data, 9)), "compressed")


if __name__ == "__main__":
    main()
