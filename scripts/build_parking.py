#!/usr/bin/env python3
"""
Where cars are parked: along every kerb the surface model (Stadt Wien, 0.5 m, laser) stands 1 to 2.5 m over the ground wherever
one stood during the flight, in the deepest shade too. Each kerb gets the row of cars, along it, slanting or square to it, that
explains most of that. Colours come from the orthophoto 2025, where a roof is in the sun.
Output: `parkedCars` of public/data/traffic.json, [x, z, yaw, height in dm, colour], and scripts/ogd/parked.json for build_traffic.py.
Needs numpy, scipy, shapely, pillow.
"""
import json
import math
import os
import sys
from multiprocessing import get_context

import numpy as np
import shapely
from shapely.geometry import LineString, Polygon

from build_cover import shadows, X0, Z0, STEP
from build_roofs import to_local
from roof_survey import Survey

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "public", "data")
PARKABLE = {"FF", "NN", "PA", "PH"}
M = 111195.0
G = {}
S = 0.25  # step along the kerb
# angle to the kerb, length and width of the car, room it takes along the kerb
WAYS = [(0, 4.3, 1.75, 5.0)] + [(a, 4.4, 1.8, 2.45 / math.sin(math.radians(a))) for a in (45, 60, 75, 90, 105, 120, 135)]


def rings(f):
    return [list(zip(r[::2], r[1::2])) for r in f]


def load(name):
    with open(name, encoding="utf-8") as f:
        return json.load(f)


def grid_of(l, w, n, m):
    u, v = np.meshgrid(((np.arange(n) + 0.5) / n - 0.5) * l, ((np.arange(m) + 0.5) / m - 0.5) * w)
    return u.ravel(), v.ravel()


def value(survey, road, x, z, tx, tz, nx, nz):
    """how well a car explains what stands at each place of a kerb: (value, x, z, direction, height) per way of parking"""
    out = []
    for deg, l, w, room in WAYS:
        a = math.radians(deg)
        ca, sa = math.cos(a), math.sin(a)
        # long axis: along the kerb turned towards the road
        ax, az = tx * ca + nx * sa, tz * ca + nz * sa
        bx, bz = -tx * sa + nx * ca, -tz * sa + nz * ca
        reach = l / 2 * abs(sa) + w / 2 * abs(ca)
        best = None
        for more in (0.05, 0.35, 0.7, 1.05) if deg == 0 else (-0.5, 0, 0.4, 0.8):
            cx, cz = x + nx * (reach + more), z + nz * (reach + more)

            def at(u, v):
                px, pz = cx[:, None] + ax[:, None] * u + bx[:, None] * v, cz[:, None] + az[:, None] * u + bz[:, None] * v
                h = survey.surface(px, pz) - survey.ground(px, pz)
                full = np.clip((h - 0.45) / 0.5, 0, 1)
                return np.where(h > 3.0, 0.5, full), h, px, pz

            full, h, px, pz = at(*grid_of(l - 0.5, w - 0.35, 7, 3))
            u, v = grid_of(l - 1, 0.1, 5, 1)
            sides = np.concatenate([at(u, v + (w / 2 + 0.2))[1], at(u, v - (w / 2 + 0.2))[1]], 1)
            u, v = grid_of(0.1, w - 0.8, 1, 3)
            ends = np.concatenate([at(u + (l / 2 + 0.3), v)[1], at(u - (l / 2 + 0.3), v)[1]], 1)
            top = np.median(np.clip(h, 0, 3), 1)
            fall = lambda q: np.clip(top - np.clip(q, 0, 3).mean(1), -0.3, 0.8)
            score = l * w * (full.mean(1) - 0.64) - 1.5 * np.abs(more)
            # free ground around it speaks for it
            score += 2.2 * fall(sides) + 1.0 * fall(ends)
            hidden = (h > 3.0).mean(1)
            score[hidden > 0.4] = -9
            score[(full > 0.6).mean(1) < 0.72] = -9
            ok = shapely.contains_xy(road, px[:, [0, 6, 14, 20, 10]], pz[:, [0, 6, 14, 20, 10]]).all(1)
            score[~ok] = -9
            if best is None:
                best = [score, cx, cz, top]
            else:
                m = score > best[0]
                for k, q in enumerate((score, cx, cz, top)):
                    best[k] = np.where(m, q, best[k])
        out.append((*best, np.arctan2(ax, az)))
    return out


def slant(survey, mid, t, n):
    """share of the photo's edges beside the kerb that run along the cars, per way of parking; the laser is too coarse for that"""
    k = 4
    q = np.arange(-2.4, 2.41, 0.2)
    u, v = np.meshgrid(q, q + 3.0)
    p, tk, nk = mid[::k], t[::k], n[::k]
    px = p[:, 0, None, None] + tk[:, 0, None, None] * u + nk[:, 0, None, None] * v
    pz = p[:, 1, None, None] + tk[:, 1, None, None] * u + nk[:, 1, None, None] * v
    grey = np.concatenate([np.log(survey.photo(px[i : i + 40], pz[i : i + 40]).mean(-1) + 12) for i in range(0, len(p), 40)])
    gv, gu = np.gradient(grey, axis=(1, 2))
    force = np.minimum(np.hypot(gu, gv), 0.4)
    lie = np.degrees(np.arctan2(gu, -gv)) % 180  # direction of the edge, from the kerb towards the road
    share = []
    for deg, *_ in WAYS:
        off = np.abs((lie - deg + 90) % 180 - 90)
        share.append((force * np.exp(-((off / 8) ** 2))).sum((1, 2)) / (force.sum((1, 2)) + 1e-6))
    share = np.array(share)
    # edges along the kerb are the kerb
    share[0] = share[1:].mean(0)
    return np.repeat(share, k, 1)[:, : len(mid)]


def kerb(ring):
    survey, road, roomy, walkers = (G[k] for k in ("survey", "road", "roomy", "walkers"))
    line = LineString(LineString(ring).simplify(0.1).coords)
    if line.length < 6:
        return []
    s = np.arange(0, line.length, S)
    at = lambda t: shapely.get_coordinates(shapely.line_interpolate_point(line, np.mod(t, line.length)))
    p, a, b = at(s), at(s - 1.8), at(s + 1.8)
    d = b - a
    long = np.hypot(*d.T)
    t = d / np.maximum(long, 1e-6)[:, None]
    n = np.stack([-t[:, 1], t[:, 0]], 1)
    n[~shapely.contains_xy(road, *(p + n * 0.6).T)] *= -1
    straight = (long > 3.45) & ~shapely.contains_xy(walkers, *p.T)
    mid = (a + b) / 2
    vals = value(survey, roomy, *mid.T, *t.T, *n.T)
    share = slant(survey, mid, t, n)
    mean = share[1:].mean(0)
    # mirrored where the kerb runs the other way round
    for k in range(1, len(WAYS)):
        vals[k][0][:] += 14 * (share[k] - mean)
    return [tuple(float(vals[q][k][i]) for k in range(5)) + (q,) for q, i in row(vals, straight)]


def row(vals, straight):
    """the best sequence of cars along one kerb"""
    n = len(straight)
    k = len(WAYS)
    v = np.stack([np.where(straight, q[0], -9) for q in vals])
    need = [int(round(w[3] / S)) for w in WAYS]
    free = np.zeros(n + 1)  # best up to here, whatever stood last
    same = np.full((k, n + 1), -1e9)  # best up to here with this way last
    last = np.full(n + 1, -1)
    ends = np.full((k, n + 1), -1)
    how = np.full((k, n + 1), -2)
    for i in range(1, n + 1):
        same[:, i] = same[:, i - 1]
        ends[:, i] = ends[:, i - 1]
        free[i], last[i] = free[i - 1], last[i - 1]
        for q in range(k):
            j = i - need[q]
            if j < 0:
                continue
            gain = v[q, (i + j) // 2]
            if gain < 0.4:
                continue
            new, on = free[j] + gain - 3.0, -1
            if same[q, j] + gain > new:
                new, on = same[q, j] + gain, q
            if new > same[q, i]:
                same[q, i], ends[q, i], how[q, i] = new, i, on
            if same[q, i] > free[i]:
                free[i], last[i] = same[q, i], q
    cars, i, q = [], n, last[n]
    while q >= 0 and i > 0:
        e = ends[q, i]
        if e < 0:
            break
        j = e - need[q]
        cars.append((q, (e + j) // 2))
        on = how[q, e]
        i = j
        q = on if on >= 0 else last[j]
    return cars


def main():
    survey = Survey(to_local)
    rd, T = load(os.path.join(DATA, "roads-detail.json")), load(os.path.join(DATA, "traffic.json"))
    parts = []
    for s in rd["surfaces"]:
        if s[0] in PARKABLE:
            r = rings(s[4:])
            parts.append(shapely.make_valid(Polygon(r[0], [h for h in r[1:] if len(h) > 2])))
    road = shapely.union_all([p.buffer(0.06) for p in parts]).buffer(-0.02)
    if len(sys.argv) > 1:
        x, z, h = map(float, sys.argv[1:4])
        road = road.intersection(shapely.box(x - h, z - h, x + h, z + h))
    roomy = road.buffer(0.35)
    shapely.prepare(roomy)
    walkers = [Polygon([((p[0] - 16.37) * M * math.cos(math.radians(48.2061)), (48.2061 - p[1]) * M) for p in poly[0]]).buffer(0) for f in load(os.path.join(HERE, "ogd", "FUSSGEHERZONEOGD.json"))["features"] for poly in (f["geometry"]["coordinates"] if f["geometry"]["type"] == "MultiPolygon" else [f["geometry"]["coordinates"]])]
    walkers = shapely.union_all(walkers)
    shapely.prepare(walkers)
    shapely.prepare(road)
    G.update(survey=survey, road=road, roomy=roomy, walkers=walkers)
    todo = [list(r.coords) for p in shapely.get_parts(road) if p.area > 40 for r in [p.exterior, *p.interiors]]
    todo.sort(key=len, reverse=True)
    with get_context("fork").Pool(6) as pool:
        found = [(v, x, z, yaw, top, q) for got in pool.imap_unordered(kerb, todo) for v, x, z, top, yaw, q in got]
    # kerbs of narrow lanes may both claim one
    found.sort(reverse=True)
    body = lambda c, l, w: shapely.affinity.translate(shapely.affinity.rotate(shapely.box(-l / 2, -w / 2, l / 2, w / 2), 90 - math.degrees(c[3]), origin=(0, 0)), c[1], c[2])
    cars, shapes = [], []
    for c in found:
        b = body(c, 4.3, 1.75)
        if shapes and any(shapes[k].intersects(b) for k in range(len(shapes)) if abs(cars[k][1] - c[1]) < 6 and abs(cars[k][2] - c[2]) < 6):
            continue
        cars.append(c)
        shapes.append(b)
    # paint
    dark = shadows(survey)
    out, bare = [], 0
    # those the traffic of the page touches: check_traffic.mjs
    way = os.path.join(HERE, "ogd", "parked-in-way.json")
    in_way = load(way) if os.path.exists(way) else []
    for g, x, z, yaw, top, q in cars:
        u, v = grid_of(1.3, 1.0, 5, 4)
        px, pz = x + math.sin(yaw) * u + math.cos(yaw) * v, z + math.cos(yaw) * u - math.sin(yaw) * v
        rgb = np.median(survey.photo(px, pz), 0)
        i, j = int((z - Z0) / STEP), int((x - X0) / STEP)
        shade = dark[max(0, i - 6) : i + 7, max(0, j - 6) : j + 7].mean()
        if any(math.hypot(x - a, z - b) < 1.1 for a, b in in_way):
            continue
        # umbrellas, buses and huts stand higher, hedges and bicycles lower
        if not 0.95 < top < (2.35 if q == 0 else 2.05):
            continue
        if shade < 0.02:
            u, v = grid_of(4.6, 2.1, 24, 11)
            grey = np.log(survey.photo(x + math.sin(yaw) * u + math.cos(yaw) * v, z + math.cos(yaw) * u - math.sin(yaw) * v).mean(-1) + 10)
            # in the sun a car shows; bare asphalt does not vary
            if grey.std() < 0.13:
                bare += 1
                continue
        car = [round(x, 2), round(z, 2), round(yaw, 3), round(top * 10)]
        leaves = rgb[1] - rgb[0] > 9 and rgb[1] - rgb[2] > 14
        if (shade < 0.02 or shade > 0.98) and not leaves:
            lin = np.maximum((rgb / 255) ** 2.2 - [0.0066, 0.017, 0.0143], 5e-4) * [1.011, 0.955, 1.03]
            lin = lin / (1 if shade < 0.5 else 0.2)
            c = np.clip(lin, 0.002, 1) ** (1 / 2.2)
            # paint is grey or clearly coloured; what the shade tints is grey
            m, odd = c.mean(), np.ptp(c)
            c = m + (c - m) * (1.25 if odd > 0.16 and np.ptp(rgb) > (0 if shade < 0.5 else 26) else 0.3)
            car.append("#%02x%02x%02x" % tuple(int(np.clip(w * 262, 10, 248)) for w in c))
        out.append(car)
    print(len(found), "found,", bare, "not on the photo,", len(out), "cars,", sum(len(c) > 4 for c in out), "with their colour;", {WAYS[k][0]: sum(c[5] == k for c in cars) for k in range(len(WAYS))})
    if len(sys.argv) > 1:
        json.dump(out, open(sys.argv[4], "w"))
        return
    from parking_rules import legal_rows
    T["parkedCars"] = legal_rows(out, T, rd, T["parkingBans"])
    with open(os.path.join(HERE, "ogd", "parked.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"))
    with open(os.path.join(DATA, "traffic.json"), "w", encoding="utf-8") as f:
        json.dump(T, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
