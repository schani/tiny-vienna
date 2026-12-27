"""
Laser surface model (0.5 m, 2015) and ground model (1 m, 2026) of the City of Vienna and its 2025 orthophoto on map
coordinates, and the roof planes the surface model shows. Used by build_roofs.py.
Tiles: scripts/raw_dem/<sheet>_dom.zip and <sheet>_dgm.zip, from https://www.wien.gv.at/ma41datenviewer/downloads/geodaten/
(dom_tif/<sheet>_dom_tif.zip, dgm_tif/<sheet>_dgm_tif.zip, CC BY 4.0); orthophoto tiles in scripts/ortho_tiles.
Alignment, by least median difference and edge correlation: the surface model lies on LOD2 to 0.02 m on both axes and
0.04 m in height when its values are read as grid nodes; the orthophoto lies PHOTO_SHIFT east and south of both.
"""
import math
import os
import struct
import time
import urllib.request
import zipfile

import numpy as np
import shapely
from PIL import Image
from scipy import ndimage
from shapely.affinity import rotate
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

from build_city_data import CENTER_LAT, CENTER_LON, METERS_PER_DEG_LAT, METERS_PER_DEG_LON

HERE = os.path.dirname(os.path.abspath(__file__))
SHEETS = ((0, "35_3"), (2500, "35_4"))  # easting of the western edge; northern edge 342500, 2500 m square
NORTH = 342500.0
PHOTO_SHIFT = (0.10, 0.27)
AGENT = {"User-Agent": "tiny-city-map-research/0.1"}


def read_tif(data):
    """an uncompressed float raster"""
    end = "<" if data[:2] == b"II" else ">"
    at = struct.unpack(end + "I", data[4:8])[0]
    tags = {}
    for i in range(struct.unpack(end + "H", data[at : at + 2])[0]):
        entry = data[at + 2 + 12 * i : at + 14 + 12 * i]
        tag, kind, count = struct.unpack(end + "HHI", entry[:8])
        fmt = {3: "H", 4: "I"}.get(kind)
        if fmt:
            size = struct.calcsize(fmt) * count
            start = struct.unpack(end + "I", entry[8:])[0]
            tags[tag] = struct.unpack(end + fmt * count, entry[8 : 8 + size] if size <= 4 else data[start : start + size])
    assert tags.get(259, (1,))[0] == 1 and tags[339][0] == 3
    raw = b"".join(data[a : a + n] for a, n in zip(tags[273], tags[279]))
    return np.frombuffer(raw, f"{end}f{tags[258][0] // 8}").reshape(tags[257][0], tags[256][0]).astype(np.float32)


class Survey:
    """heights over Wiener Null and photo colours at map coordinates"""

    def __init__(self, to_local):
        e, n = (v.ravel() for v in np.meshgrid(np.linspace(1500, 4300, 15), np.linspace(339800, 342300, 15)))
        x, z = to_local(e, n)
        terms = self.terms(x, z)
        self.e, self.n = (np.linalg.lstsq(terms, v, rcond=None)[0] for v in (e, n))
        self.dom, self.dgm = self.mosaic("dom", 0.5), self.mosaic("dgm", 1.0)
        self.tiles = {}

    @staticmethod
    def terms(x, z):
        return np.stack([x, z, np.ones_like(x), x * z, x * x, z * z], -1)

    @staticmethod
    def mosaic(kind, res):
        n = round(2500 / res)
        parts = []
        for _, sheet in SHEETS:
            with zipfile.ZipFile(os.path.join(HERE, "raw_dem", f"{sheet}_{kind}.zip")) as z:
                parts.append(read_tif(z.read(next(m for m in z.namelist() if m.endswith(".tif"))))[: n + 1, :n])
        return np.concatenate(parts, 1)

    def sample(self, grid, res, x, z):
        # sums instead of matrix products, which hang in forked processes on macOS
        x, z = np.asarray(x, float), np.asarray(z, float)
        e, n = (c[0] * x + c[1] * z + c[2] + c[3] * x * z + c[4] * x * x + c[5] * z * z for c in (self.e, self.n))
        return ndimage.map_coordinates(grid, [(NORTH - n) / res, e / res], order=1, mode="nearest")

    def surface(self, x, z):
        return self.sample(self.dom, 0.5, x, z)

    def ground(self, x, z):
        return self.sample(self.dgm, 1.0, x, z)

    @staticmethod
    def tile_path(tx, ty):
        return os.path.join(HERE, "ortho_tiles", f"20_{ty}_{tx}.jpeg")

    def fetch(self, area):
        """downloads the photo tiles of an area that are not on disk; to be called before any fork, macOS crashes forked workers that do"""
        x0, z0, x1, z1 = area.bounds
        x, z = (v.ravel() for v in np.meshgrid(np.arange(x0, x1 + 5, 5.0), np.arange(z0, z1 + 5, 5.0)))
        near = shapely.contains_xy(area, x, z)
        px, py = self.pixel(x[near], z[near])
        for tx, ty in sorted(set(zip((px // 256).astype(int).tolist(), (py // 256).astype(int).tolist()))):
            path = self.tile_path(tx, ty)
            if not os.path.exists(path):
                url = f"https://mapsneu.wien.gv.at/wmts/lb/farbe/google3857/20/{ty}/{tx}.jpeg"
                with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=30) as r:
                    data = r.read()
                with open(path, "wb") as f:
                    f.write(data)
                time.sleep(1.5)

    def tile(self, tx, ty):
        if (tx, ty) not in self.tiles:
            path = self.tile_path(tx, ty)
            self.tiles[tx, ty] = np.asarray(Image.open(path).convert("RGB")) if os.path.exists(path) else np.zeros((256, 256, 3), np.uint8)
        return self.tiles[tx, ty]

    @staticmethod
    def pixel(x, z):
        lon = CENTER_LON + (np.asarray(x) + PHOTO_SHIFT[0]) / METERS_PER_DEG_LON
        lat = np.radians(CENTER_LAT - (np.asarray(z) + PHOTO_SHIFT[1]) / METERS_PER_DEG_LAT)
        return (lon + 180) / 360 * 2**28 - 0.5, (1 - np.log(np.tan(lat) + 1 / np.cos(lat)) / math.pi) / 2 * 2**28 - 0.5

    def photo(self, x, z):
        """RGB of the orthophoto (0.1 m) at arrays of one shape"""
        px, py = self.pixel(x, z)
        x0, y0 = int(px.min()) // 256, int(py.min()) // 256
        x1, y1 = int(px.max() + 1) // 256, int(py.max() + 1) // 256
        img = np.concatenate([np.concatenate([self.tile(i, j) for i in range(x0, x1 + 1)], 1) for j in range(y0, y1 + 1)], 0)
        at = [py - y0 * 256, px - x0 * 256]
        return np.stack([ndimage.map_coordinates(img[..., c], at, output=np.float32, order=1, mode="nearest") for c in range(3)], -1)


# --- roof planes out of the surface model ---

CELL = 0.25


def main_angle(shape):
    """degrees of the direction most of the outline follows"""
    pts = np.array(shape.exterior.coords)
    d = np.diff(pts, axis=0)
    length = np.hypot(*d.T)
    a = np.degrees(np.arctan2(d[:, 1], d[:, 0])) % 90
    bins = np.arange(0, 90, 1.0)
    score = [(length * (np.abs((a - b + 45) % 90 - 45) < 3)).sum() for b in bins]
    b = bins[int(np.argmax(score))]
    near = np.abs((a - b + 45) % 90 - 45) < 3
    return float(b + np.average((a[near] - b + 45) % 90 - 45, weights=length[near]))


def mask_of(shape, x0, z0, h, w):
    u, v = np.meshgrid(x0 + (np.arange(w) + 0.5) * CELL, z0 + (np.arange(h) + 0.5) * CELL)
    return shapely.contains_xy(shape, u, v), u, v


def lsq(u, v, y):
    cu, cv, cy = u.mean(), v.mean(), y.mean()
    du, dv, dy = u - cu, v - cv, y - cy
    uu, uv, vv = (du * du).sum() + 1e-6, (du * dv).sum(), (dv * dv).sum() + 1e-6
    uy, vy = (du * dy).sum(), (dv * dy).sum()
    det = uu * vv - uv * uv
    a, b = (uy * vv - vy * uv) / det, (vy * uu - uy * uv) / det
    return np.array([a, b, cy - a * cu - b * cv])


def robust_plane(u, v, y):
    use = np.ones(len(u), bool)
    for tol in (2.0, 1.0, 0.5, 0.4):
        p = lsq(u[use], v[use], y[use])
        off = p[0] * u + p[1] * v + p[2] - y
        near = np.abs(off - np.median(off)) < tol
        if near.sum() < 12:
            break
        use = near
    return lsq(u[use], v[use], y[use])


def fit_roof(survey, shape, least=5.0):
    """([[polygon, (a, b, c) with height = a x + b z + c]] of the surface model inside `shape`, share of it that lies on these planes)"""
    angle = main_angle(shape)
    c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    turned = rotate(shape, -angle, origin=(0, 0))
    x0, z0, x1, z1 = turned.bounds
    x0, z0 = x0 - 0.5, z0 - 0.5
    h, w = int((z1 + 0.5 - z0) / CELL) + 1, int((x1 + 0.5 - x0) / CELL) + 1
    inside, u, v = mask_of(turned, x0, z0, h, w)
    if not inside.any():
        return [], 0.0
    y = survey.surface(u * c - v * s, u * s + v * c)
    # the surface model smears walls over half a metre
    core, *_ = mask_of(turned.buffer(-0.5), x0, z0, h, w)
    if core.sum() < 24:
        core = inside
    small = shape.area < 45
    label = np.full((h, w), -1)
    planes = []
    gy, gx = np.gradient(ndimage.median_filter(y, 5), CELL)
    rough = ndimage.gaussian_gradient_magnitude(gx, 1.5) + ndimage.gaussian_gradient_magnitude(gy, 1.5)
    free = core.copy()
    seeds = np.where(core, rough, np.inf)
    need = max(least, 0.01 * shape.area) / CELL**2
    if small:
        level = np.array([0, 0, np.median(y[core])])
        p = robust_plane(u[core], v[core], y[core])
        off = [np.median(np.abs(q[0] * u[core] + q[1] * v[core] + q[2] - y[core])) for q in (level, p)]
        planes.append(p if off[1] < 0.6 * off[0] and 0.1 < math.hypot(p[0], p[1]) < 2.5 else level)
        label[inside] = 0
    else:
        for _ in range(400):
            i, j = np.unravel_index(np.argmin(seeds), seeds.shape)
            if not np.isfinite(seeds[i, j]):
                break
            near = (np.abs(u - u[i, j]) < 0.9) & (np.abs(v - v[i, j]) < 0.9) & free
            region = near
            if near.sum() >= 12:
                p = lsq(u[near], v[near], y[near])
                for tol in (0.2, 0.25, 0.3, 0.3):
                    fits = free & (np.abs(p[0] * u + p[1] * v + p[2] - y) < tol)
                    parts, _ = ndimage.label(ndimage.binary_opening(fits, iterations=1) | near)
                    region = parts == parts[i, j]
                    if region.sum() < 12:
                        break
                    p = lsq(u[region], v[region], y[region])
                if region.sum() >= need and math.hypot(p[0], p[1]) < 4:
                    if math.hypot(p[0], p[1]) < 0.06:
                        p = np.array([0, 0, np.median(y[region])])
                    label[region] = len(planes)
                    planes.append(p)
                    free &= ~region
            seeds[region | near] = np.inf
        if not planes:
            planes.append(np.array([0, 0, np.median(y[core])]))
            label[core] = 0
        # near a common edge the closer plane wins
        for _ in range(6):
            best = np.abs(planes_at(planes, label, u, v) - y)
            for di, dj in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                other = np.roll(label, (di, dj), (0, 1))
                gap = np.abs(planes_at(planes, other, u, v) - y)
                take = (label >= 0) & (other >= 0) & (other != label) & (gap < best - 0.02)
                label[take] = other[take]
                best[take] = gap[take]
        # chimneys, dormers and walls take the plane around them
        _, (ni, nj) = ndimage.distance_transform_edt(label < 0, return_indices=True)
        label = label[ni, nj]
        label = smooth(label, len(planes))
    clear = float((np.abs(planes_at(planes, label, u, v) - y) < 0.35)[core].mean())
    if len(planes) == 1:
        a, b, d = planes[0]
        return [[shape, np.array([a * c - b * s, a * s + b * c, d])]], clear
    shapes, keep = [], []
    for k in range(len(planes)):
        got = unary_union(cells(label == k, x0, z0))
        for p in getattr(got, "geoms", [got]):
            if p.area > 0:
                shapes.append(p)
                keep.append(k)
    if len(shapes) > 1:
        shapes = shapely.coverage_simplify(shapes, 1.0)
        shapes = shapely.coverage_simplify(straighten(shapes, [planes[k] for k in keep]), 0.3)
    out = []
    for p, k in zip(shapes, keep):
        a, b, d = planes[k]
        part = p.buffer(0).intersection(turned)
        for q in getattr(part, "geoms", [part]):
            if q.geom_type == "Polygon" and q.area > 0.25:
                # back to map axes: u = x c + z s, v = z c - x s
                out.append([rotate(q, angle, origin=(0, 0)), np.array([a * c - b * s, a * s + b * c, d])])
    return out, clear


def straighten(shapes, planes):
    """moves corners between two roof planes onto the line where the planes meet"""
    owners = {}
    key = lambda q: (round(q[0], 3), round(q[1], 3))
    for i, p in enumerate(shapes):
        for ring in [p.exterior, *p.interiors] if p.geom_type == "Polygon" else []:
            for q in ring.coords[:-1]:
                owners.setdefault(key(q), set()).add(i)

    def move(q):
        pair = owners.get(key(q), ())
        if len(pair) != 2:
            return q
        d = np.subtract(*(planes[i] for i in pair))
        slope = math.hypot(d[0], d[1])
        off = (d[0] * q[0] + d[1] * q[1] + d[2]) / max(slope, 1e-6)
        if slope < 0.25 or abs(off) > 1.2:
            return q
        return q[0] - off * d[0] / slope, q[1] - off * d[1] / slope

    out = [Polygon([move(q) for q in p.exterior.coords], [[move(q) for q in h.coords] for h in p.interiors]) if p.geom_type == "Polygon" else p for p in shapes]
    return out if all(p.is_valid for p in out) and shapely.coverage_is_valid(out) else shapes


def planes_at(planes, label, u, v):
    p = np.array(planes)[np.maximum(label, 0)]
    return p[..., 0] * u + p[..., 1] * v + p[..., 2]


def smooth(label, n, size=5):
    """each cell takes the commonest label around it"""
    best, out = np.zeros(label.shape), label.copy()
    for k in range(n):
        share = ndimage.uniform_filter((label == k).astype(np.float32), size, mode="nearest")
        more = share > best
        best[more], out[more] = share[more], k
    return out


def cells(mask, x0, z0):
    """boxes of the runs in each row"""
    out = []
    for i, row in enumerate(mask):
        d = np.diff(np.concatenate([[0], row.astype(np.int8), [0]]))
        for a, b in zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]):
            out.append(box(x0 + a * CELL, z0 + i * CELL, x0 + b * CELL, z0 + (i + 1) * CELL))
    return out
