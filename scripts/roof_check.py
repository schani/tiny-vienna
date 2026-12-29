"""
Weighs the LOD2 roofs (2016) against the surface model (2015) where the two differ, and gives roofs to the records LOD2 lacks.
Three witnesses, each a number that is positive when it speaks for LOD2:
- shadows of the 2025 orthophoto: either height casts another shadow; counted over the pixels where they disagree
- edges of the orthophoto along the ridges and steps of either roof
- eaves height of the Flächen-Mehrzweckkarte (O_KOTE in scripts/ogd/FMZKBKMOGD.json)
"""
import json
import math
import os
from multiprocessing import get_context

import numpy as np
import shapely
from scipy import ndimage
from shapely.affinity import affine_transform
from shapely.geometry import LineString, shape as to_shape
from shapely.ops import unary_union
from shapely.strtree import STRtree

import outline
from build_city_data import CENTER_LAT, CENTER_LON, METERS_PER_DEG_LAT, METERS_PER_DEG_LON
from roof_survey import HERE, fit_roof, robust_plane

SUN = (157, 55)  # azimuth, elevation of the orthophoto: best separation of lit and shaded pixels over the surface model's shadows
K = 4  # raster cells per metre
JOB = {}


def height(plane, x, z):
    return plane[0] * x + plane[1] * z + plane[2]


def polys(g, least=0.0):
    return [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area > least]


class Grid:
    """map raster of K cells per metre"""

    def __init__(self, bounds):
        # whole metres: the same cells whatever the outline
        self.x0, self.z0 = math.floor(bounds[0]) - 5, math.floor(bounds[1]) - 5
        self.shape = (round((bounds[3] + 5 - self.z0) * K), round((bounds[2] + 5 - self.x0) * K))

    def rows(self, a, b):
        return np.meshgrid(self.x0 + (np.arange(self.shape[1]) + 0.5) / K, self.z0 + (np.arange(a, b) + 0.5) / K)

    def cut(self, shape):
        """(rows, cols, mask, x, z) of a polygon"""
        x0, z0, x1, z1 = shape.bounds if not shape.is_empty else (self.x0,) * 4
        c0, r0 = max(0, int((x0 - self.x0) * K)), max(0, int((z0 - self.z0) * K))
        c1, r1 = min(self.shape[1], int((x1 - self.x0) * K) + 1), min(self.shape[0], int((z1 - self.z0) * K) + 1)
        x, z = np.meshgrid(self.x0 + (np.arange(c0, max(c0, c1)) + 0.5) / K, self.z0 + (np.arange(r0, max(r0, r1)) + 0.5) / K)
        return slice(r0, max(r0, r1)), slice(c0, max(c0, c1)), shapely.contains_xy(shape, x, z), x, z


def band(job):
    kind, a, b = job
    x, z = JOB["grid"].rows(a, b)
    if kind == "surface":
        return JOB["survey"].surface(x, z).astype(np.float32)
    # the photo is known on the map only; beyond it nothing is asked
    rgb = JOB["photo"](x, z)
    return (0.3 * rgb[..., 0] + 0.6 * rgb[..., 1] + 0.1 * rgb[..., 2]).astype(np.float32)


def rasters(grid, survey, photo):
    """surface model and photo brightness on the grid"""
    JOB.update(grid=grid, survey=survey, photo=photo)
    n = grid.shape[0]
    with get_context("fork").Pool(outline.WORKERS) as pool:
        out = [np.concatenate(pool.map(band, [(kind, i, min(n, i + 200)) for i in range(0, n, 200)], 1)) for kind in ("surface", "photo")]
    return out


def shade(which, a, b):
    """rows a to b: by how many metres each cell lies under the shadow, and the patch that casts it"""
    top, patch = JOB[which], JOB["patch"]
    dx, dz = math.sin(math.radians(SUN[0])), -math.cos(math.radians(SUN[0]))
    fall = math.tan(math.radians(SUN[1])) / K
    h, w = top.shape
    best, by = np.full((b - a, w), -99, np.float32), np.full((b - a, w), -1, np.int32)
    for n in range(2, int(36 / fall)):
        i, j = round(dz * n), round(dx * n)
        r0, r1 = max(a, -i), min(b, h - i)
        if r0 >= r1:
            continue
        src = (slice(r0 + i, r1 + i), slice(max(0, j), w + min(0, j)))
        at = (slice(r0 - a, r1 - a), slice(max(0, -j), w + min(0, -j)))
        ray = top[src] - np.float32(n * fall)
        more = ray > best[at]
        best[at][more] = ray[more]
        by[at][more] = patch[src][more]
    return best - top[a:b], by


SOME, MORE, MUCH, SUNNY, OPEN = 1, 2, 4, 8, 16  # over 0, 0.3, 0.6 m deep in the shadow; 0.3, 0.6 m clear of it


def shade_band(rows):
    """depth in the shadow of the drawn and of the measured roofs, and who casts it"""
    a, b = rows
    deep, by = zip(*(shade(which, a, b) for which in ("drawn", "laser")))
    flags = [((d > 0) * SOME | (d > 0.3) * MORE | (d > 0.6) * MUCH | (d < -0.3) * SUNNY | (d < -0.6) * OPEN).astype(np.uint8) for d in deep]
    return *flags, np.where(deep[0] > 0.6, *by)


def shadow_votes(count):
    """mean log likelihood ratio and number of cells per patch: [on the patch itself, in its shadow]"""
    n, step = JOB["laser"].shape[0], 400
    bands = [(i, min(n, i + step)) for i in range(0, n, step)]
    with get_context("fork").Pool(min(6, outline.WORKERS)) as pool:
        got = pool.map(shade_band, bands, 1)
    bins = np.arange(0, 257, 8)
    dark, lit = np.zeros(32), np.zeros(32)
    for (i, j), (a, b, _) in zip(bands, got):
        light = JOB["light"][i:j]
        known = light > 0
        dark += np.histogram(light[(a & b & MORE > 0) & known], bins)[0]
        lit += np.histogram(light[(a & b & SUNNY > 0) & known], bins)[0]
    ratio = np.log((dark / dark.sum() / 8 + 1e-4) / (lit / lit.sum() / 8 + 1e-4))
    out = [(np.zeros(count), np.zeros(count, int)) for _ in range(2)]
    for (i, j), (a, b, by) in zip(bands, got):
        light = JOB["light"][i:j]
        weight = np.where(a & SOME, 1, -1) * ratio[np.clip(light // 8, 0, 31).astype(int)]
        differ = (light > 0) & ((a & MUCH > 0) & (b & OPEN > 0) | (b & MUCH > 0) & (a & OPEN > 0))
        on = np.where(np.abs(JOB["drawn"][i:j] - JOB["laser"][i:j]) > 0.8, JOB["patch"][i:j], -1)
        for (total, cells), who in zip(out, (on, np.where(on >= 0, -1, by))):
            at = differ & (who >= 0)
            total += np.bincount(who[at], weight[at], minlength=count)
            cells += np.bincount(who[at], minlength=count)
    return out, np.concatenate([b & SOME > 0 for _, b, _ in got])


def ridges(faces, around):
    """lines between faces that differ in height or pitch"""
    out = []
    for i, (p, a) in enumerate(faces):
        for q, b in faces[i + 1 :]:
            if not p.dwithin(q, 0.15):
                continue
            g = p.boundary.intersection(q.buffer(0.15))
            if g.length < 0.6:
                continue
            m = g.representative_point()
            if abs(height(a, m.x, m.y) - height(b, m.x, m.y)) > 0.5 or math.hypot(a[0] - b[0], a[1] - b[1]) > 0.2:
                out.append(g)
    return unary_union(out).difference(around.boundary.buffer(0.6)) if out else LineString()


def contrast(lines, img, x0, z0, s):
    """(photo contrast across the lines over that beside them, metres)"""
    at, normal = [], []
    for line in getattr(lines, "geoms", [lines]):
        c = np.array(line.coords) if line.geom_type == "LineString" else []
        for a, b in zip(c[:-1], c[1:]):
            length = math.hypot(*(b - a))
            if length > 0.4:
                t = np.arange(0.2, length, 0.3)[:, None] / length
                at.append(a + (b - a) * t)
                normal.append(np.repeat([[(b - a)[1] / length, -(b - a)[0] / length]], len(t), 0))
    if not at:
        return 0.0, 0.0
    at, normal = np.concatenate(at), np.concatenate(normal)
    value = lambda e: ndimage.map_coordinates(img, [(at[:, 1] + normal[:, 1] * e - z0) * s, (at[:, 0] + normal[:, 0] * e - x0) * s], order=1, mode="nearest")
    step = lambda o: np.max([np.abs(value(o + d + 0.25) - value(o + d - 0.25)) for d in (-0.4, -0.2, 0, 0.2, 0.4)], 0)
    beside = np.mean([step(o) for o in (-2.2, -1.4, 1.4, 2.2)], 0)
    return float(np.mean(step(0) - beside) / (beside.mean() + 3)), len(at) * 0.3


def study(p):
    """the surface model's roof of a patch, and how the photo's edges judge both"""
    survey = JOB["survey"]
    fit, clear = fit_roof(survey, p["shape"])
    if not p["faces"]:
        return fit, clear, 0.0, []
    x0, z0, x1, z1 = p["shape"].buffer(3).bounds
    s = 5
    x, z = np.meshgrid(np.arange(x0, x1, 1 / s), np.arange(z0, z1, 1 / s))
    img = ndimage.gaussian_filter(survey.photo(x, z).mean(-1), 0.7)
    old, new = ridges(p["faces"], p["shape"]), ridges(fit, p["shape"])
    a, la = contrast(old.difference(new.buffer(0.5)), img, x0, z0, s)
    b, lb = contrast(new.difference(old.buffer(0.5)), img, x0, z0, s)
    edges = np.clip(a, -1, 1) * min(1, la / 12) - np.clip(b, -1, 1) * min(1, lb / 12)
    # LOD2's outlines at the surface model's heights
    moved, off, area = [], 0.0, 0.0
    for face, plane in p["faces"]:
        inner = face.buffer(-0.4) if face.buffer(-0.4).area > 1 else face
        _, _, m, x, z = JOB["grid"].cut(inner)
        if m.sum() < 12:
            moved.append((face, None))
            continue
        x, z = x[m], z[m]
        y = survey.surface(x, z)
        q = robust_plane(x, z, y)
        if math.hypot(q[0], q[1]) > 2.5 or face.area < 6:
            q = plane + np.array([0, 0, np.median(y - height(plane, x, z))])
        moved.append((face, q))
        off += np.median(np.abs(y - height(q, x, z))) * face.area
        area += face.area
    good = area > 0.7 * p["shape"].area and off / area < 0.45
    if good:
        shift = np.median([height(q, *f.representative_point().coords[0]) - height(o, *f.representative_point().coords[0]) for (f, q), (_, o) in zip(moved, p["faces"]) if q is not None])
        moved = [(f, q if q is not None else o + np.array([0, 0, shift])) for (f, q), (_, o) in zip(moved, p["faces"])]
    return fit, clear, float(edges), moved if good else []


def block_heights():
    """[(footprint, eaves over Wiener Null)]"""
    mx, mz = METERS_PER_DEG_LON, -METERS_PER_DEG_LAT
    out = []
    with open(os.path.join(HERE, "ogd", "FMZKBKMOGD.json"), encoding="utf-8") as f:
        for b in json.load(f)["features"]:
            p = b["properties"]
            if p["O_KOTE"] is not None and p["LAYER"] == "Gebäude":
                g = affine_transform(to_shape(b["geometry"]), [mx, 0, 0, mz, -CENTER_LON * mx, -CENTER_LAT * mz]).buffer(0)
                out.append((g, float(p["O_KOTE"])))
    return out


def eaves_votes(patches, grid):
    blocks = block_heights()
    tree = STRtree([b[0] for b in blocks])
    out = []
    for p in patches:
        vote = weight = 0.0
        for i in tree.query(p["shape"], predicate="intersects"):
            part = p["shape"].intersection(blocks[i][0])
            if part.area < 4:
                continue
            rows, cols, m, *_ = grid.cut(part.buffer(-0.5) if part.buffer(-0.5).area > 2 else part)
            if m.sum() < 16:
                continue
            old, new = (np.percentile(JOB[k][rows, cols][m], 15) for k in ("drawn", "laser"))
            if abs(old - new) > 2:
                vote += part.area * float(np.clip((abs(blocks[i][1] - new) - abs(blocks[i][1] - old)) / 3, -1.5, 1.5))
            weight += part.area
        out.append(vote / weight if weight > 0.4 * p["shape"].area else 0.0)
    return out


def correct(recs, survey, photo, bounds, street):
    """Sets faces and ground of the records LOD2 lacks and replaces LOD2 faces the other sources contradict.
    Returns (report, grid, surface model on the grid, its shadows)."""
    grid = Grid(bounds)
    laser, light = rasters(grid, survey, photo)
    drawn = laser.copy()
    patches = []
    for r in recs:
        if r["hero"] or r["minH"] > 1:
            continue
        if r["faces"] is None:
            x, z = (np.array(v) for v in r["shape"].buffer(1).exterior.segmentize(2).coords.xy) if r["shape"].geom_type == "Polygon" else r["shape"].centroid.xy
            r["ground"] = float(np.percentile(survey.ground(x, z), 20))
            for q in polys(r["own"], 3) or [r["shape"]]:
                patches.append({"rec": r, "shape": q, "faces": [], "ids": []})
                rows, cols, m, *_ = grid.cut(q)
                drawn[rows, cols][m] = r["ground"] + r["h"]
            continue
        for shape, plane, _ in r["faces"]:
            rows, cols, m, x, z = grid.cut(shape)
            drawn[rows, cols][m] = height(plane, x, z)[m] + r["ground"] - street
    for r in recs:
        if r["hero"] or r["minH"] > 1 or not r["faces"]:
            continue
        off = []
        for n, (shape, *_) in enumerate(r["faces"]):
            rows, cols, m, *_ = grid.cut(shape.buffer(-0.45))
            d = (laser[rows, cols] - drawn[rows, cols])[m]
            if len(d) >= 30 and (abs(np.median(d)) > 1.2 or (np.abs(d) > 1.5).mean() > 0.35):
                off.append(n)
        if not off:
            continue
        for q in polys(unary_union([r["faces"][n][0].buffer(0.01, join_style=2) for n in off]), 5):
            ids = [n for n in off if q.contains(r["faces"][n][0].representative_point())]
            faces = [(r["faces"][n][0], r["faces"][n][1] + np.array([0, 0, r["ground"] - street])) for n in ids]
            patches.append({"rec": r, "shape": q, "faces": faces, "ids": ids})
    mark = np.full(grid.shape, -1, np.int32)
    for i, p in enumerate(patches):
        rows, cols, m, *_ = grid.cut(p["shape"])
        mark[rows, cols][m] = i
        p["off"] = float(np.median((laser[rows, cols] - drawn[rows, cols])[m])) if m.any() else 0.0
    JOB.update(drawn=drawn, laser=laser, light=light, patch=mark)
    (own, cast), shaded = shadow_votes(len(patches))
    with get_context("fork").Pool(outline.WORKERS) as pool:
        studies = pool.map(study, patches, 4)
    report = []
    for i, (p, (fit, clear, edges, moved), eaves) in enumerate(zip(patches, studies, eaves_votes(patches, grid))):
        r = p["rec"]
        zero = np.array([0, 0, r["ground"] - street])
        total, cells = own[0][i], own[1][i]
        if p["ids"] or cells < 40:
            total, cells = total + cast[0][i], cells + cast[1][i]
        shadow = float(np.clip(total / max(cells, 1), -2, 2) * min(1, cells / 60))
        rows, cols, m, x, z = grid.cut(p["shape"])
        here = laser[rows, cols][m]
        if not p["ids"]:
            above = float(np.median(here)) - r["ground"] if len(here) else 0.0
            rgb = photo(x[m], z[m]).astype(int)
            green = float((rgb[:, 1] - np.maximum(rgb[:, 0], rgb[:, 2]) > 8).mean()) if len(rgb) else 0.0
            if above < 1.5 and (shadow + eaves < 0 or green > 0.35 and shadow < 1):
                how, faces = "open", []
            elif above < 2 or shadow + eaves > 0.5:
                how, faces = "photo", [[p["shape"], np.array([0, 0, r["ground"] + max(r["h"], 2.5)])]]
            else:
                how, faces = "fit", fit if clear > 0.6 else [[p["shape"], np.array([0, 0, float(np.median(here))])]]
            r["faces"] = (r["faces"] or []) + [[a, b - zero, r["ground"]] for a, b in faces]
        else:
            against = shadow + edges + eaves
            fits = clear > 0.7 or p["shape"].area < 45
            how = "LOD2" if against > -0.5 else "heights" if moved and edges > -0.3 else "fit" if fits and fit else "heights" if moved else "LOD2"
            if how != "LOD2":
                r.setdefault("drop", set()).update(p["ids"])
                r.setdefault("add", []).extend([a, b - zero, r["ground"]] for a, b in (moved if how == "heights" else fit))
        c = p["shape"].centroid
        report.append({"key": r["key"], "x": round(c.x), "z": round(c.y), "area": round(p["shape"].area, 1), "missing": not p["ids"], "off": round(p["off"], 1), "h": r["h"],
                       "shadow": round(shadow, 2), "edges": round(edges, 2), "eaves": round(eaves, 2), "cells": int(cells), "clear": round(clear, 2), "how": how})
    for r in recs:
        if "drop" in r:
            r["faces"] = [f for n, f in enumerate(r["faces"]) if n not in r["drop"]] + r["add"]
    return report, grid, laser, shaded
