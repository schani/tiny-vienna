#!/usr/bin/env python3
"""Street-level heights for Tiny Wien -> public/data/terrain.bin.

Source: Stadt Wien – data.wien.gv.at (CC BY 4.0), Digitales Geländemodell 1 m (2026), sheets 35/3 and 35/4,
downloaded once to scripts/raw_dgm. Needs numpy, scipy, pillow, shapely, and roads-detail.json, innere-stadt.json and
streetscape.json for what is open ground; scripts/ogd/FMZKBKMOGD.json for the buildings beyond them.

The grid holds metres above DATUM, fitted by least squares so that the piecewise linear surface over its triangles
(src/geometry/terrain.ts) runs through the open ground; it passes smoothly under buildings, ramps and stairs.
File: float32 x0, z0, step, columns, rows, datum, then int16 millimetres row by row.

Streets that a landmark has taken out of the map since (the Hohe Brücke) no longer count as open ground, and the models stand on the heights as
they were. For a change in one place therefore: build_terrain.py --only x0,z0,x1,z1, which leaves everything outside that box as it is.
"""
import json
import os
import struct
import sys
import urllib.request
import zipfile

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, label, map_coordinates, zoom
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import LinearOperator, cg

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_city_data import project  # noqa: E402
from build_roofs import to_local  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "scripts", "raw_dgm")
DATA = os.path.join(ROOT, "public", "data")
URL = "https://www.wien.gv.at/ma41datenviewer/downloads/geodaten/dgm_tif/"

HALF = 1520.0
STEP = 8.0
BEND = 0.3
DATUM = 17.0
PAVED = {"FF", "NN", "TR", "TS", "PA", "OG", "GG", "FZ", "IS", "RW", "PH", "FW", "BL"}
COURT = 1500  # paved pieces smaller than this, m², are courts

# Raised or sunken places the app builds as objects on the street, world x, z
SOLID = {
    "Palmenhaus terrace": [(-274.2, 67.2), (-288, 78.3), (-278, 90.8), (-209.6, 175.9), (-211.8, 184.4), (-208.7, 192.3), (-205.1, 197), (-194.4, 196.1), (-183.2, 189.5), (-179.7, 190.5), (-178.5, 182.4)],
    "Neue Burg terrace": [(-407.4, 147.2), (-303, 53.9), (-298.5, 58.9), (-317.9, 76.3), (-313.6, 81), (-318.8, 85.7), (-323.1, 80.9), (-336.9, 93.3), (-329.2, 101.9), (-335.5, 107.6), (-333.1, 110.3), (-348, 123.6), (-350.4, 120.9), (-356.7, 126.6), (-364.5, 117.9), (-378.3, 130.2), (-374, 135), (-379.2, 139.7), (-383.5, 134.9), (-402.9, 152.2)],
    "Neue Burg steps": [(-387.3, 79.6), (-372.4, 66.3), (-388.1, 48.7), (-403, 62)],
    "Neue Burg west ramp": [(-390.9, 75.6), (-396.5, 79.8), (-406.6, 80.8), (-416.2, 79.1), (-424.1, 74.4), (-420.1, 70), (-414, 73.4), (-406.3, 74.8), (-399.5, 73.8), (-395.2, 70.8)],
    "Neue Burg east ramp": [(-376, 62.2), (-371.2, 57.1), (-369.1, 47.2), (-369.7, 37.5), (-373.4, 29.1), (-378.3, 32.6), (-375.5, 39), (-375, 46.8), (-376.8, 53.5), (-380.3, 57.5)],
    "Secession underpass": [(-137, 556), (-110, 542), (-86, 565), (-112, 596)],
    "Dominican bastion": [(680, -225), (687.6, -217.7), (691.5, -221), (693.9, -221.8), (715.1, -250.7), (720.9, -260.1), (726, -272.2), (722.5, -271), (715, -272), (707, -272), (697, -268), (706, -261), (704, -256)],
}
# the same by height: x and z range, lowest and highest open ground in metres over Wiener Null
HEIGHTS = {"Albertina bastion": (-245, -95, 60, 215, 0, 21.5), "Hofburg moat": (-325, -245, -152, -50, 18.8, 99)}


def read_tif(b):
    """One uncompressed float band."""
    e = "<" if b[:2] == b"II" else ">"
    o = struct.unpack(e + "I", b[4:8])[0]
    fmt = {3: "H", 4: "I"}
    tags = {}
    for i in range(struct.unpack(e + "H", b[o:o + 2])[0]):
        t, y, c = struct.unpack(e + "HHI", b[o + 2 + 12 * i:o + 10 + 12 * i])
        if y not in fmt:
            continue
        s = struct.calcsize(e + fmt[y]) * c
        q = o + 10 + 12 * i
        if s > 4:
            q = struct.unpack(e + "I", b[q:q + 4])[0]
        tags[t] = struct.unpack(e + fmt[y] * c, b[q:q + s])
    assert tags.get(259, (1,))[0] == 1 and tags[258][0] == 32 and tags[339][0] == 3
    raw = b"".join(b[a:a + n] for a, n in zip(tags[273], tags[279]))
    return np.frombuffer(raw, e + "f4").reshape(tags[257][0], tags[256][0]).astype("f4")


def ground_model():
    sheets = []
    for name in ("35_3", "35_4"):
        p = os.path.join(RAW, f"{name}_dgm_tif.zip")
        if not os.path.exists(p):
            os.makedirs(RAW, exist_ok=True)
            req = urllib.request.Request(f"{URL}{name}_dgm_tif.zip", headers={"User-Agent": "tiny-city-map-research/0.1"})
            with urllib.request.urlopen(req, timeout=120) as r, open(p, "wb") as f:
                f.write(r.read())
        with zipfile.ZipFile(p) as z:
            sheets.append(read_tif(z.read(next(n for n in z.namelist() if n.endswith(".tif")))))
    return np.concatenate([s[:2500, :2500] for s in sheets], 1)


def grid_to_gk():
    """Quadratic map (x, z) -> Gauß-Krüger easting and northing, from the exact inverse."""
    e, n = (a.ravel() for a in np.meshgrid(np.linspace(1600, 4000, 14), np.linspace(340000, 342450, 14)))
    x, z = to_local(e, n)
    a = np.stack([x, z, np.ones_like(x), x * z, x * x, z * z], 1)
    fit = [np.linalg.lstsq(a, v, rcond=None)[0] for v in (e, n)]
    return lambda x, z: [sum(c * t for c, t in zip(f, (x, z, 1.0, x * z, x * x, z * z))) for f in fit]


def ground_at(model, to_gk, x, z):
    e, n = to_gk(x, z)
    return map_coordinates(model, [342500 - n - 0.5, e - 0.5], order=1, mode="nearest")


class Raster:
    """1 m cells with centres on whole metres."""

    n = int(HALF * 2) + 1

    def fill(self, polygons, grow=0):
        """Cells inside any of the polygons, each a list of rings: outline first, then holes."""
        plain, out = Image.new("1", (self.n, self.n)), np.zeros((self.n, self.n), bool)
        for rings in polygons:
            im = Image.new("1", (self.n, self.n)) if len(rings) > 1 else plain
            for k, r in enumerate(rings):
                if len(r) > 2:
                    ImageDraw.Draw(im).polygon([(x + HALF, z + HALF) for x, z in r], fill=int(k == 0))
            if im is not plain:
                out |= np.array(im)
        out |= np.array(plain)
        return binary_dilation(out, iterations=grow) if grow else out


def pairs(f):
    return list(zip(f[::2], f[1::2]))


def open_ground():
    """Cells of streets, squares and parks; of buildings; and of pits, ramps and stairs."""
    rd, city, street = (json.load(open(os.path.join(DATA, f))) for f in ("roads-detail.json", "innere-stadt.json", "streetscape.json"))
    bkm = json.load(open(os.path.join(ROOT, "scripts", "ogd", "FMZKBKMOGD.json")))
    r = Raster()
    paved = r.fill([[pairs(q) for q in s[4:]] for s in rd["surfaces"] if s[0] in PAVED]) | r.fill([[p["outer"]] for p in city["parks"]])
    built = r.fill([[b["outer"], *b["holes"]] for b in city["buildings"] if b["minH"] < 1 and b["h"] > 1.5])
    built |= r.fill([[pairs(c[2:]), *map(pairs, rd.get("courts", {}).get(str(i), []))] for i, c in enumerate(rd.get("context", []))])
    known = []
    for f in bkm["features"]:
        g = f["geometry"]
        if str(f["properties"]["F_KLASSE"]) in ("11", "12") and g:
            for poly in g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]:
                known.append([[project(*p[:2]) for p in ring] for ring in poly])
    built |= r.fill(known)
    feats = rd["features"]
    cut = [[pairs(q["ring"])] for q in feats["ramps"]] + [[pairs(q)] for q in feats["rampHoles"]] + [[pairs(feats["michaelerExcavation"])]]
    for s in street["stairwells"]:
        u = np.array([np.sin(s["r"]), np.cos(s["r"])])
        v = np.array([u[1], -u[0]]) * (s["w"] / 2 + 0.5)
        a, b = np.array([s["x"], s["z"]]) - u, np.array([s["x"], s["z"]]) + u * (s["len"] + 4)
        cut.append([[tuple(a - v), tuple(a + v), tuple(b + v), tuple(b - v)]])
    return paved, built, r.fill(cut, 2) | r.fill([[ring] for ring in SOLID.values()], 3)


def basis(x, z, step):
    """Corners and weights of the triangle that holds each point; cells split from (0, 0) to (1, 1)."""
    nx = int(HALF * 2 / step) + 1
    u, v = (x + HALF) / step, (z + HALF) / step
    i, j = np.minimum(u.astype(int), nx - 2), np.minimum(v.astype(int), nx - 2)
    a, b = u - i, v - j
    k = j * nx + i
    side = np.where(a >= b, 1, nx)
    hi, lo = np.maximum(a, b), np.minimum(a, b)
    return np.stack([k, k + side, k + nx + 1], 1), np.stack([1 - hi, hi - lo, lo], 1)


def fit(w, g, x, z, step, start):
    """Heights of the grid nodes: least squares on the weighted cells, bending as little as possible elsewhere."""
    nx = start.shape[0]
    keep = np.flatnonzero(w)
    k, b = basis(x[keep], z[keep], step)
    m = coo_matrix((b.ravel(), (np.repeat(np.arange(len(keep)), 3), k.ravel())), shape=(len(keep), nx * nx)).tocsr()
    lap = second_difference(nx)
    normal = (m.T @ diags(w[keep]) @ m + BEND * (lap.T @ lap)).tocsr()
    diagonal = 1 / normal.diagonal()
    ease = LinearOperator(normal.shape, matvec=lambda q: diagonal * q)
    h, _ = cg(normal, m.T @ (w[keep] * g[keep]), x0=start.ravel(), rtol=1e-6, maxiter=1500, M=ease)
    return h.reshape(nx, nx)


def second_difference(nx):
    k = np.arange(nx * nx).reshape(nx, nx)
    out, n = [], 0
    for a, b, c in ((k[:, :-2], k[:, 1:-1], k[:, 2:]), (k[:-2], k[1:-1], k[2:])):
        m = a.size
        r = np.arange(n, n + m)
        out += [(r, a.ravel(), 1.0), (r, b.ravel(), -2.0), (r, c.ravel(), 1.0)]
        n += m
    rows = np.concatenate([o[0] for o in out])
    cols = np.concatenate([o[1] for o in out])
    vals = np.concatenate([np.full(len(o[0]), o[2]) for o in out])
    return coo_matrix((vals, (rows, cols)), shape=(n, nx * nx)).tocsr()


def clear_rathaus(grid):
    # The DGM includes the steps and the high arcade floor. The fitted
    # street must run *under* both. Use the same park frame as rathaus.ts.
    # Through unobstructed bays the walk is at 8.24 m and the foot at 6.5 m
    # (2015 DOM and 2026 DGM). The pavement is 0.20 m above this grid.
    at = np.arange(grid.shape[0]) * STEP - HALF
    x, z = at + 871, at[:, None] + 514
    across = 0.19219 * x - 0.98136 * z
    depth = 0.98136 * x + 0.19219 * z
    keep = (np.abs(across + 0.35) < 46) & (depth > -15) & (depth < 14)
    under = 8.24 - 0.20 - 0.09 - np.clip((depth - 1.4) / 5.4, 0, 1) * 1.76
    grid[keep] = np.minimum(grid[keep], np.round(1000 * under[keep])).astype("<i2")


def main():
    to_gk = grid_to_gk()
    c = np.arange(Raster.n) - HALF
    x, z = np.meshgrid(c, c)
    g = ground_at(ground_model(), to_gk, x, z).ravel() - DATUM
    paved, built, pits = open_ground()
    for x0, x1, z0, z1, low, high in HEIGHTS.values():
        off = np.abs(g.reshape(x.shape) + DATUM - (low + high) / 2) > (high - low) / 2
        pits |= binary_dilation((x > x0) & (x < x1) & (z > z0) & (z < z1) & off, iterations=3)
    # Danube Canal and Wien lie between walls of their own (src/geometry/heroes): the streets beside them run on above them
    low, _ = label(g.reshape(x.shape) + DATUM < 3.2)
    size = np.bincount(low.ravel())
    size[0] = 0
    pits |= binary_dilation((size > 20000)[low], iterations=12)
    closed = binary_dilation(built) | pits
    pieces, _ = label(paved & ~closed)
    paved &= (np.bincount(pieces.ravel()) >= COURT)[pieces] | closed
    street = (paved & ~closed).ravel()
    other = (~paved & ~binary_dilation(built, iterations=2) & ~pits).ravel()

    # streets first; courts and the land beyond the street map only where they lie near the street level around them
    w = street + 0.02 * other
    x, z = x.ravel(), z.ravel()
    h = np.zeros((11, 11))
    for step in (STEP * 19, STEP * 5, STEP, STEP, STEP):
        nx = int(HALF * 2 / step) + 1
        h = fit(w, g, x, z, step, zoom(h, nx / h.shape[0], order=1, grid_mode=False))
        k, b = basis(x, z, step)
        r = np.abs((h.ravel()[k] * b).sum(1) - g)
        w = street / (1 + (r / 0.25) ** 2) + other * (r < 1.5) * 0.3 / (1 + (r / 0.4) ** 2) if step == STEP else w
        s = r[street]
        print(f"step {step:.0f}: street error median {np.median(s):.3f}, 95 % {np.percentile(s, 95):.3f}, max {s.max():.2f} m", flush=True)
    grid = np.round(h * 1000).astype("<i2")
    clear_rathaus(grid)
    path = os.path.join(DATA, "terrain.bin")
    if "--only" in sys.argv:
        x0, z0, x1, z1 = (float(v) for v in sys.argv[sys.argv.index("--only") + 1].split(","))
        old = np.frombuffer(open(path, "rb").read()[24:], "<i2").reshape(grid.shape)
        at = np.arange(nx) * STEP - HALF
        grid = np.where((at >= x0) & (at <= x1) & ((at >= z0) & (at <= z1))[:, None], grid, old).astype("<i2")
    with open(path, "wb") as f:
        f.write(struct.pack("<6f", -HALF, -HALF, STEP, nx, nx, DATUM) + grid.tobytes())
    print(f"{nx} x {nx}, {grid.min() / 1000} to {grid.max() / 1000} m about {DATUM} m")
    if len(sys.argv) == 2:
        np.savez(sys.argv[1], **{n: a.reshape(built.shape) for n, a in dict(g=g, h=(h.ravel()[k] * b).sum(1), street=street, other=other, built=built, pits=pits).items()})


if __name__ == "__main__":
    main()
