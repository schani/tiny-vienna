#!/usr/bin/env python3
"""Road paint traced from the Stadt Wien orthophoto -> scripts/ogd/ortho-paint.json (read by build_roads.py).

Needs numpy, pillow, scipy, shapely. Run after build_roads.py (it takes the carriageways and zebras from
roads-detail.json), then run build_roads.py again.

Source: 2025 orthophoto (z20, ~0.1 m/px, CC BY 4.0, Stadt Wien – data.wien.gv.at). Thin bright strokes on the
carriageway are chained along their direction; only chains that repeat a standard dash and gap are kept and
redrawn with that dash length. Solid lines, stop lines, arrows, words and hatched areas are listed below after
checking each one by eye on the orthophoto.
"""
import json
import math
import os
import sys
import time
import urllib.request
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw
from scipy import fft, ndimage
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
from shapely.prepared import prep

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_city_data import CENTER_LAT, CENTER_LON, METERS_PER_DEG_LAT, METERS_PER_DEG_LON  # noqa: E402
from build_roads import OGD_DIR, ROOT  # noqa: E402
from outline import X0, X1, Z0, Z1  # noqa: E402

Z = 20
TILE_DIR = os.path.join(ROOT, "scripts", "ortho_tiles")
URL = "https://mapsneu.wien.gv.at/wmts/lb/farbe/google3857/{z}/{y}/{x}.jpeg"
OUT = os.path.join(OGD_DIR, "ortho-paint.json")
ROAD = {"FF", "NN", "PA"}
CHUNK = 5
ANCHOR = (571948, 363578)
DASHES = [(3.0, 3.0), (3.0, 6.0), (1.5, 1.5), (1.0, 1.0), (6.0, 1.5)]  # (dash, gap) in metres
# Yellow paint: automatic detection mostly finds yellow vans and awnings, so only markings checked by eye on the
# z21 orthophoto are kept (reference/streets/ortho/yel2.jpg: cross-hatched keep-clear box with a yellow line).
YELLOW_TRACED = [
    [-162.33, 176.63, -158.76, 180.24], [-158.76, 180.24, -156.15, 183.03], [-156.15, 183.03, -157.27, 184.14],
    [-157.27, 184.14, -160.0, 181.15], [-160.0, 181.15, -163.11, 177.51], [-163.11, 177.51, -162.33, 176.63],
    [-158.76, 180.24, -160.0, 181.15], [-162.33, 176.63, -160.0, 181.15], [-163.11, 177.51, -158.76, 180.24],
    [-158.76, 180.24, -157.27, 184.14], [-160.0, 181.15, -156.15, 183.03], [-163.11, 177.51, -167.13, 180.71],
]


# Dash-like rows that are no paint (car edges, light reflected by windows): centres, checked by eye.
NO_PAINT = [
    (172, -490), (240, -372), (249, -384), (428, -353), (169, -192), (210, -128), (377, 136), (-74, 239), (441, 275),
    (211, 338), (-448, 444), (-131, 468), (-109, 480), (389, 185),
]
# Solid lines and stop lines: a detected stroke is kept if its centre is near one of these.
SOLID = [(-513, 494), (-504, 501), (-488, 513), (-471, 526), (300, 457)]
STOP = [
    (-453, 252), (-146, 365), (-140, 348), (-131, 381), (-11, 423), (-197, 520), (-203, 553), (-186, 561), (342, 487),
    (302, 473), (346, 531), (-421, 550), (-420, 570), (-522, 465), (-39, 440), (-59, 571), (493, 296),
]
# The same, read off the orthophoto where cars or shadows break the stroke.
SOLID_TRACED = [[-453.9, 254.1, -448.3, 260.9], [-66.4, 242.6, -21.7, 258.1], [-200.6, 537.2, -202.4, 541.5],
                [-146.5, 359.4, -147.8, 363.4]]
STOP_TRACED = [
    [-25.8, 389.2, -20.8, 390.9], [-517.6, 487.0, -519.2, 489.4], [-512.8, 486.7, -514.4, 489.0],
    [-513.0, 481.2, -514.5, 483.4], [-433.0, 529.7, -428.5, 531.0], [-214.9, 552.8, -210.4, 555.5],
    [4.7, 268.9, 3.6, 273.0], [-493.0, 264.4, -491.0, 266.5],
]
# Hatched areas: outline, stripe direction (x, z), stripe spacing and stripe width.
HATCHED = [
    ([(-106.8, 262.7), (-105.3, 262.7), (-106.9, 267.9), (-108.5, 267.8)], (0.85, -0.53), 0.75, 0.25),
    ([(-121.1, 304.7), (-119.4, 305.0), (-121.3, 310.9), (-123.0, 310.3)], (0.85, -0.53), 0.75, 0.25),
    ([(-76.9, 190.3), (-79.4, 197.5), (-81.0, 197.5)], (0.85, -0.53), 0.75, 0.25),
    ([(-21.7, 258.1), (-14.0, 260.2), (-3.3, 264.1), (4.7, 268.9), (-6.1, 265.7), (-14.4, 262.2)], (0.43, 0.9), 2.4, 0.5),
    ([(-453.0, 540.3), (-446.6, 542.6), (-446.3, 544.7), (-451.0, 543.0)], (0.42, 0.91), 0.8, 0.25),
    ([(-202.2, 541.5), (-204.6, 551.3), (-207.6, 550.6)], (0.93, -0.37), 0.95, 0.25),
    ([(-419.9, 47.1), (-414.2, 53.5), (-420.5, 53.5)], (1.0, 0.0), 0.8, 0.14),
    ([(-413.5, 41.2), (-407.3, 41.2), (-407.4, 47.7)], (0.0, 1.0), 0.8, 0.14),
]
# Give-way triangles on the lane: tip towards the driver.
YIELD = [[(295.5, 502.3), (300.4, 499.6), (300.7, 501.8)], [(297.5, 507.3), (302.3, 504.9), (302.7, 506.4)],
         [(-100.8, 234.4), (-100.0, 230.3), (-98.5, 231.0)]]
# Turn arrows, 3 m long: centre x, z, heading of travel, kind.
ARROWS = [
    (-446.16, 252.81, -2.31, "through"), (-448.32, 254.83, -2.31, "through"), (-450.28, 256.54, -2.31, "through"),
    (-452.34, 258.36, -2.31, "left"), (-438.71, 261.29, -2.33, "through"), (-440.75, 263.32, -2.32, "through"),
    (-442.84, 264.98, -2.27, "through"), (-444.78, 266.67, -2.29, "left"), (-431.36, 269.47, -2.3, "through"),
    (-433.5, 271.38, -2.3, "through"), (-435.64, 273.05, -2.29, "through"), (-437.7, 274.87, -2.3, "left"),
    (-423.94, 277.08, -2.34, "through"), (-425.93, 279.24, -2.31, "through"), (-427.83, 281.71, -2.31, "through"),
    (-428.8, 282.73, -2.31, "left"), (-102.91, 392.09, -2.81, "left"), (-103.8, 394.73, -2.81, "left"),
    (-90.72, 396.24, -2.83, "left"), (-91.59, 398.94, -2.82, "left"), (-78.53, 400.47, -2.82, "left"),
    (-79.42, 403.0, -2.82, "left"), (-66.32, 404.42, -2.81, "left"), (-67.18, 407.02, -2.81, "left"),
    (-52.68, 408.94, -2.81, "left"), (-53.63, 411.74, -2.82, "left"), (-101.21, 386.9, -2.82, "through"),
    (-102.03, 389.57, -2.82, "through"), (-113.37, 382.78, -2.81, "through"), (-125.63, 378.73, -2.81, "through"),
    (-116.04, 390.68, -2.82, "left"), (-128.28, 386.52, -2.82, "left"), (-20.63, 377.41, 1.94, "right"),
    (-19.54, 377.8, 1.94, "left"), (-23.18, 385.01, 1.92, "right"), (-20.47, 385.88, 1.92, "right"),
    (-148.32, 359.02, 2.07, "through"), (-145.05, 360.0, 1.88, "through"), (-142.07, 360.58, 1.88, "through"),
    (-47.97, 460.36, -1.28, "left"), (-45.3, 461.06, -1.3, "left"), (-44.5, 461.26, -1.3, "through"),
    (-54.07, 481.06, -1.28, "left"), (-51.6, 481.16, -1.3, "left"), (-50.7, 481.36, -1.3, "through"),
    (-60.41, 500.22, -1.28, "left"), (-57.9, 501.02, -1.28, "left"), (-57.11, 501.24, -1.33, "through"),
    (-54.63, 502.0, -1.26, "through"), (-170.71, 445.39, 1.92, "through"), (-194.09, 513.9, 1.88, "through"),
    (352.21, 548.37, -1.94, "left"), (349.3, 549.8, -1.94, "left"), (357.51, 562.35, -1.93, "left"),
    (354.65, 563.4, -1.93, "left"), (-512.6, 492.26, -2.48, "through"), (-509.46, 490.86, -2.48, "through;right"),
    (-499.69, 502.2, -2.49, "through"), (-497.89, 499.88, -2.48, "through;right"), (-487.86, 511.21, -2.48, "through"),
    (-485.8, 509.06, -2.48, "through;right"), (-436.54, 558.91, 0.53, "through"), (-132.87, 326.63, 1.89, "through;right"),
]
# Words: centre x, z, heading of the letters' upright, text, width, height.
WORDS = [
    [-122.1, 388.6, -2.82, "GRAZ", 2.65, 3.0], [-121.2, 385.97, -2.82, "LINZ", 2.65, 3.0],
    [-109.84, 392.79, -2.82, "GRAZ", 2.65, 3.0], [-108.97, 390.13, -2.82, "LINZ", 2.65, 3.0],
    [-97.7, 396.93, -2.82, "GRAZ", 2.65, 3.0], [-96.81, 394.22, -2.82, "LINZ", 2.65, 3.0],
    [-85.45, 400.9, -2.82, "GRAZ", 2.65, 3.0], [-84.55, 398.2, -2.82, "LINZ", 2.65, 3.0],
    [-73.15, 405.2, -2.82, "GRAZ", 2.65, 3.0], [-72.25, 402.5, -2.82, "LINZ", 2.65, 3.0],
    [-60.15, 409.5, -2.82, "GRAZ", 2.65, 3.0], [-59.25, 406.8, -2.82, "LINZ", 2.65, 3.0],
    [35.06, 441.2, -2.82, "LINZ", 2.6, 3.0], [49.1, 446.0, -2.82, "GRAZ", 2.6, 3.0],
    [63.3, 450.8, -2.82, "LINZ", 2.6, 3.0], [77.5, 455.5, -2.82, "GRAZ", 2.6, 3.0],
    [292.3, 452.1, 1.196, "BUS", 2.2, 3.0], [298.5, 468.8, 1.196, "BUS", 2.2, 3.0],
    [-461.1, 271.24, -2.342, "BUS", 2.3, 3.0],
    [-3.0, 258.3, -1.255, "E-TAXI", 3.9, 1.1], [2.8, 260.3, -1.255, "E-TAXI", 3.9, 1.1], [8.6, 262.2, -1.255, "E-TAXI", 3.9, 1.1],
    [-458.4, 80.5, 0.9, "FEUERWEHR", 6.9, 1.2], [-470.0, 85.8, 0.9, "FEUERWEHR", 6.9, 1.2],
    [-510.2, 121.5, 0.9, "FEUERWEHR", 6.9, 1.2],
]


def lonlat(x, z):
    return CENTER_LON + x / METERS_PER_DEG_LON, CENTER_LAT - z / METERS_PER_DEG_LAT


def tile_f(lon, lat):
    n = 2 ** Z
    tx = (lon + 180) / 360 * n
    ty = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return tx, ty


def world(tx, ty):
    n = 2 ** Z
    lon = tx / n * 360 - 180
    lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * ty / n))))
    return (lon - CENTER_LON) * METERS_PER_DEG_LON, -(lat - CENTER_LAT) * METERS_PER_DEG_LAT


def tile(tx, ty):
    p = os.path.join(TILE_DIR, f"{Z}_{ty}_{tx}.jpeg")
    if not os.path.exists(p):
        req = urllib.request.Request(URL.format(z=Z, y=ty, x=tx), headers={"User-Agent": "tiny-city-map-research/0.1"})
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=30) as r:
                    data = r.read()
                break
            except Exception:  # noqa: BLE001
                time.sleep(2 + attempt * 3)
        else:
            return None
        with open(p, "wb") as f:
            f.write(data)
        time.sleep(0.15)
    try:
        return np.asarray(Image.open(p).convert("RGB"))
    except Exception:  # noqa: BLE001
        return None


def rings(det):
    """Outer rings of the surfaces that carry traced paint."""
    return [[(s[4][i], s[4][i + 1]) for i in range(0, len(s[4]), 2)] for s in det["surfaces"] if s[0] in ROAD]


def line_kernel(n, t):
    """1.6 m long, two pixels wide line average in direction t, as a wrapped n x n kernel."""
    k = np.zeros((n, n), np.float32)
    c, s = math.cos(t), math.sin(t)
    for u in np.arange(-8, 8.01, 0.5):
        for v in (-0.5, 0.5):
            x, y = u * c - v * s, u * s + v * c
            x0, y0 = math.floor(x), math.floor(y)
            fx, fy = x - x0, y - y0
            for ax, ay, w in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
                k[(y0 + ay) % n, (x0 + ax) % n] += w
    return k / k.sum()


def chunk_strokes(job):
    """Straight strokes brighter than the road on both sides: [(x0, z0, x1, z1, contrast)]."""
    cx, cy, roads = job
    nt = CHUNK + 2
    n = nt * 256
    wx0, wz0 = world(cx - 1, cy - 1)
    wx1, wz1 = world(cx - 1 + nt, cy - 1 + nt)
    sx, sz = n / (wx1 - wx0), n / (wz1 - wz0)
    mask = Image.new("L", (n, n), 0)
    dr = ImageDraw.Draw(mask)
    for r in roads:
        xs, zs = [q[0] for q in r], [q[1] for q in r]
        if max(xs) > wx0 and min(xs) < wx1 and max(zs) > wz0 and min(zs) < wz1:
            dr.polygon([((x - wx0) * sx, (z - wz0) * sz) for x, z in r], fill=1, outline=1)
    road = ndimage.binary_erosion(ndimage.binary_closing(np.asarray(mask).astype(bool), iterations=2), iterations=4)
    core = np.zeros_like(road)
    core[256:-256, 256:-256] = True
    if (road & core).sum() < 500:
        return []
    img = np.zeros((n, n, 3), np.float32)
    for j in range(nt):
        for i in range(nt):
            sl = (slice(j * 256, j * 256 + 256), slice(i * 256, i * 256 + 256))
            t = tile(cx - 1 + i, cy - 1 + j) if road[sl].any() else None
            if t is not None:
                img[sl] = t
    lum = np.log(img.mean(2) + 8)  # contrast as a ratio: paint in shadow counts too
    grey = img.max(2) - img.min(2) < 60
    m = n + 32
    spec = fft.rfft2(lum, (m, m))
    best = np.full((n, n), -1, np.float32)
    ang, flank = np.zeros_like(best), np.zeros_like(best)
    for k in range(36):
        t = k * math.pi / 36
        line = fft.irfft2(spec * fft.rfft2(line_kernel(m, t)), (m, m))[:n, :n]
        dx, dy = round(-4 * math.sin(t)), round(4 * math.cos(t))
        a, b = np.roll(line, (dy, dx), (0, 1)), np.roll(line, (-dy, -dx), (0, 1))
        score = line - np.maximum(a, b)
        g = score > best
        best[g], ang[g], flank[g] = score[g], t, np.abs(a - b)[g]
    ok = road & grey & (best > 0.09) & (flank < 0.6 * best + 0.03)
    jj, ii = np.nonzero(ok)
    dx, dy = np.round(-np.sin(ang[jj, ii])).astype(int), np.round(np.cos(ang[jj, ii])).astype(int)
    ridge = np.ones(len(jj), bool)
    for q in (-2, -1, 1, 2):
        ridge &= best[jj, ii] >= best[np.clip(jj + q * dy, 0, n - 1), np.clip(ii + q * dx, 0, n - 1)] - 1e-6
    thin = np.zeros_like(ok)
    thin[jj[ridge], ii[ridge]] = True
    out = []
    half = math.pi / 12
    for b in range(6):  # by direction, so that touching strokes separate
        t0 = b * math.pi / 6
        off = np.abs((ang - t0 + math.pi / 2) % math.pi - math.pi / 2)
        lab, _ = ndimage.label(thin & (off < half + 0.09), np.ones((3, 3)))
        for k, sl in enumerate(ndimage.find_objects(lab)):
            y, x = np.nonzero(lab[sl] == k + 1)
            if len(x) < 7:
                continue
            x, y = x + sl[1].start, y + sl[0].start
            mx, my = x.mean(), y.mean()
            if not core[int(my), int(mx)]:
                continue
            w, v = np.linalg.eigh(np.cov(np.vstack([x - mx, y - my])))
            ux, uy = v[:, 1]
            if abs((math.atan2(uy, ux) - t0 + math.pi / 2) % math.pi - math.pi / 2) > half or w[0] > 1.7:
                continue
            u = (x - mx) * ux + (y - my) * uy
            us = np.arange(u.min() - 12, u.max() + 12.5, 0.5)

            def sample(o):
                return ndimage.map_coordinates(lum, [my + us * uy + o * ux, mx + us * ux - o * uy], order=1, mode="nearest")

            mid = np.maximum(sample(0), (sample(-0.7) + sample(0.7)) / 2)
            side = np.maximum((sample(-4) + sample(-5)) / 2, (sample(4) + sample(5)) / 2)
            c = ndimage.uniform_filter1d(mid - side, 3)
            inner = c[(us >= u.min() + 6) & (us <= u.max() - 6)]
            ref = np.median(inner) if u.max() - u.min() > 16 else c.max() * 0.8
            runs, cnt = ndimage.label(ndimage.binary_closing(c > 0.5 * ref, iterations=2))
            for q in range(1, cnt + 1):
                idx = np.nonzero(runs == q)[0]
                a0, a1 = us[idx[0]], us[idx[-1]]
                con = float(np.median(c[idx]))
                if a1 - a0 >= 8 and con >= 0.08:
                    out.append((wx0 + (mx + a0 * ux) / sx, wz0 + (my + a0 * uy) / sz,
                                wx0 + (mx + a1 * ux) / sx, wz0 + (my + a1 * uy) / sz, con))
    return out


def chains(segs):
    """Join strokes that continue each other: [[(index, starts at its second end)]]."""
    cell = {}
    for i, s in enumerate(segs):
        for e in (0, 1):
            cell.setdefault((int(s[e][0] // 10), int(s[e][1] // 10)), []).append((i, e))
    cand = []
    for i, s in enumerate(segs):
        for e in (0, 1):
            p = s[e]
            d = (p - s[1 - e]) / s[2]
            for gx in (-1, 0, 1):
                for gz in (-1, 0, 1):
                    for j, f in cell.get((int(p[0] // 10) + gx, int(p[1] // 10) + gz), ()):
                        if j <= i:
                            continue
                        r = segs[j]
                        v = r[f] - p
                        d2 = (r[1 - f] - r[f]) / r[2]
                        along = v @ d
                        lat = max(abs(v[0] * d[1] - v[1] * d[0]), abs(v[0] * d2[1] - v[1] * d2[0]))
                        if -0.2 < along < 9.6 and d @ d2 > 0.972 and lat < 0.2 + 0.08 * along:
                            cand.append((along + 8 * lat + 2 * abs(s[2] - r[2]), i, e, j, f))
    cand.sort()
    nxt = {}
    for _, i, e, j, f in cand:
        if (i, e) not in nxt and (j, f) not in nxt:
            nxt[(i, e)], nxt[(j, f)] = (j, f), (i, e)
    seen, out = set(), []
    for i in range(len(segs)):
        if i in seen:
            continue
        cur, e = i, 0
        while (cur, e) in nxt:
            j, f = nxt[(cur, e)]
            cur, e = j, 1 - f
            if cur == i:
                break
        ch, e = [], 1 - e
        while cur not in seen:
            seen.add(cur)
            ch.append((cur, 1 - e))
            if (cur, e) not in nxt:
                break
            j, f = nxt[(cur, e)]
            cur, e = j, 1 - f
        out.append(ch)
    return out


def dash_runs(iv, contrast):
    """Standard dash rows among the intervals of a chain, [(dash, [centres])], and the intervals left over."""
    out, free = [], set(range(len(iv)))
    for dash, gap in DASHES:
        pitch = dash + gap
        good = [i for i in sorted(free) if abs(iv[i][1] - iv[i][0] - dash) < 0.18 * dash + 0.12]
        i = 0
        while i < len(good):
            run = [(good[i], 0)]
            k = i + 1
            while k < len(good):
                step = (sum(iv[good[k]]) - sum(iv[run[-1][0]])) / 2
                n = round(step / pitch)
                if not (1 <= n <= 3 and abs(step - n * pitch) < 0.1 * pitch):
                    break
                run.append((good[k], run[-1][1] + n))
                k += 1
            pair = dash == 3.0 and len(run) == 2 and run[1][1] == 1 and contrast > 0.22
            if len(run) >= 3 or pair:
                cs = []
                for (p, a), (q, b) in zip(run, run[1:]):
                    cp, cq = sum(iv[p]) / 2, sum(iv[q]) / 2
                    cs += [cp + (cq - cp) * j / (b - a) for j in range(b - a)]
                out.append((dash, cs + [sum(iv[run[-1][0]]) / 2]))
                free -= {q for q, _ in run}
            i = k if len(run) > 1 else i + 1
    return out, sorted(free)


def hatch(ring, d, step, w):
    """Outline and parallel stripes of a hatched area as strokes."""
    L = math.hypot(*d)
    ux, uz = d[0] / L, d[1] / L
    out = [[*ring[i - 1], *ring[i], 0.14] for i in range(len(ring))]
    off = [x * -uz + z * ux for x, z in ring]
    v = min(off) + step * 0.7
    while v < max(off) - 0.2:
        hits = []
        for i in range(len(ring)):
            a, b = off[i - 1] - v, off[i] - v
            if (a <= 0) != (b <= 0):
                t = a / (a - b)
                x = ring[i - 1][0] + (ring[i][0] - ring[i - 1][0]) * t
                z = ring[i - 1][1] + (ring[i][1] - ring[i - 1][1]) * t
                hits.append((x * ux + z * uz, x, z))
        hits.sort()
        if len(hits) >= 2 and hits[-1][0] - hits[0][0] > 0.3:
            out.append([*hits[0][1:], *hits[-1][1:], w])
        v += step
    return out


def main():
    os.makedirs(TILE_DIR, exist_ok=True)
    det = json.load(open(os.path.join(ROOT, "public", "data", "roads-detail.json"), encoding="utf-8"))
    roads = rings(det)
    # whole chunks counted from a fixed tile, so that a new bay leaves the chunks of the rest as they are
    x0, y0 = tile_f(*lonlat(X0, Z0))
    x1, y1 = tile_f(*lonlat(X1, Z1))
    x0, y0 = (a - (a - b) % CHUNK for a, b in zip((int(x0), int(y0)), ANCHOR))
    jobs = [(i, j, roads) for j in range(int(y0), int(y1) + 1, CHUNK) for i in range(int(x0), int(x1) + 1, CHUNK)]
    with ProcessPoolExecutor(min(8, os.cpu_count() or 1)) as ex:
        strokes = [s for part in ex.map(chunk_strokes, jobs) for s in part]

    zebras = prep(unary_union([Polygon([(r[i], r[i + 1]) for i in range(0, len(r), 2)]).buffer(0.6) for r in det["zebras"]]))
    segs = []
    for a, b, c, d, con in strokes:
        L = math.hypot(c - a, d - b)
        if L >= 0.8 and not zebras.contains(Point((a + c) / 2, (b + d) / 2)):
            segs.append((np.array([a, b]), np.array([c, d]), L, con))

    def near(p, spots, r):
        return any(math.hypot(p[0] - x, p[1] - z) < r for x, z in spots)

    white, stop = [], []
    rows = 0
    for ch in chains(segs):
        pts, iv, s, prev = [], [], 0.0, None
        for i, flip in ch:
            a, b = segs[i][flip], segs[i][1 - flip]
            if prev is not None:
                s += float(np.linalg.norm(a - prev))
            if iv and s - iv[-1][1] < 0.55:
                iv[-1][1] = s + segs[i][2]
            else:
                iv.append([s, s + segs[i][2]])
            pts += [(s, a), (s + segs[i][2], b)]
            s += segs[i][2]
            prev = b
        st = [p[0] for p in pts]

        def at(v):
            k = max(1, min(len(st) - 1, int(np.searchsorted(st, v))))
            (sa, a), (sb, b) = pts[k - 1], pts[k]
            return a + (b - a) * ((v - sa) / max(sb - sa, 1e-6))

        found, rest = dash_runs(iv, max(segs[i][3] for i, _ in ch))
        for dash, cs in found:
            if near((at(cs[0]) + at(cs[-1])) / 2, NO_PAINT, 6):
                continue
            rows += 1
            white += [[*at(c - dash / 2), *at(c + dash / 2), 0.15] for c in cs]
        for i in rest:
            a, b = at(iv[i][0]), at(iv[i][1])
            if iv[i][1] - iv[i][0] < 5:
                continue
            if near((a + b) / 2, SOLID, 2.5):
                white.append([*a, *b, 0.2])
            elif near((a + b) / 2, STOP, 2.5):
                stop.append([*a, *b])
    print("dash rows", rows, "dashes and solid lines", len(white), "stop lines", len(stop), "of", len(STOP))
    white += [q + [0.15] for q in SOLID_TRACED]
    for h in HATCHED:
        white += hatch(*h)
    for t in YIELD:
        white += [[*t[i - 1], *t[i], 0.3] for i in range(3)]

    def r2(rows_):
        return [[round(float(v), 2) for v in q] for q in rows_]

    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"white": r2(white), "yellow": [q + [0.15] for q in YELLOW_TRACED], "stop": r2(stop + STOP_TRACED),
                   "arrows": ARROWS, "words": WORDS}, f, separators=(",", ":"))
    print("wrote", OUT)


if __name__ == "__main__":
    main()
