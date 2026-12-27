#!/usr/bin/env python3
"""
What the roofs are covered with, 0.2 m by 0.2 m: sheet, tiles, felt, paving, planting, awnings, painted ridges.
From the orthophoto 2025 (scripts/ortho_tiles, Stadt Wien, CC BY 4.0): its shadows are taken out with the surface model and the
known sun, each building's few coverings are found, and every pixel goes to one of them, so that patches keep clean edges.
What stands on the roofs (roofs.bin) is left out and filled from around it, because the page draws it as bodies.
Output: public/data/cover.bin, gzip of: uint16 width, height, float32 x0, z0, metres per pixel, 256 RGB colours, then one
palette index per pixel, row by row; 0 where nothing is known. Leaves on roofs go to index 1.
Run after build_roofs.py; needs numpy, scipy, shapely, pillow.
"""
import gzip
import json
import math
import os
import struct
import sys
from multiprocessing import get_context

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

import outline
from build_roofs import DATA, SUN_AZIMUTH, SUN_ELEVATION, to_local
from roof_survey import PHOTO_SHIFT, Survey

HERE = os.path.dirname(os.path.abspath(__file__))
STEP = 0.2
X0, Z0 = math.floor(outline.X0), math.floor(outline.Z0)
W, H = (int(math.ceil((b - a) / STEP)) for a, b in ((X0, outline.X1), (Z0, outline.Z1)))
UP = math.sin(math.radians(SUN_ELEVATION))
SUN = (math.sin(math.radians(SUN_AZIMUTH)) * math.cos(math.radians(SUN_ELEVATION)), -math.cos(math.radians(SUN_AZIMUTH)) * math.cos(math.radians(SUN_ELEVATION)))
LEAF = 1
VIVID = 1.15  # the light of the page is greyer than a clear May noon
G = {}


def read_roofs():
    """faces and pieces of roofs.bin, see roofModel.ts"""
    b = open(os.path.join(DATA, "roofs.bin"), "rb").read()
    n = struct.unpack("<I", b[:4])[0]
    v = np.frombuffer(b[4 + n :], "<i2").tolist()
    out = {}
    for key, ox, oz, i, *_ in json.loads(b[4 : 4 + n]):
        if i < 0:
            continue
        nf, ns, nr = v[i : i + 3]
        i += 3
        faces, pieces = [], []
        for _ in range(nf):
            mat, gx, gz, rings = (v[i] & 65535) >> 8, v[i + 2] / 1500, v[i + 3] / 1500, v[i + 5]
            i += 6
            shape = []
            for _ in range(rings):
                m = v[i]
                shape.append([(ox + v[i + 1 + 2 * k] / 100, oz + v[i + 2 + 2 * k] / 100) for k in range(m)])
                i += 1 + 2 * m
            faces.append((shape, gx, gz, mat))
        i += 8 * ns
        for _ in range(nr):
            m = v[i]
            i += 1
            for _ in range(m):
                i += 2 if v[i] & 4 else 1 + 4 * (v[i] >> 3)
        m = v[i]
        i += 1
        for _ in range(m):
            a = v[i + 4] / 10000
            pieces.append(((v[i] & 65535) >> 8, ox + v[i + 2] / 100, oz + v[i + 3] / 100, a, v[i + 5] / 100, v[i + 6] / 100, v[i + 7] / 100))
            i += 11
        out[key] = (faces, pieces)
    return out


def photo(survey):
    """the photo on the grid, mean of four samples per pixel"""
    out = np.zeros((H, W, 3), np.uint8)
    for r in range(0, H, 256):
        z = Z0 + (np.arange(r, min(r + 256, H)) + 0.5) * STEP
        for c in range(0, W, 512):
            x = X0 + (np.arange(c, min(c + 512, W)) + 0.5) * STEP
            xx, zz = np.meshgrid(x, z)
            out[r : r + 256, c : c + 512] = sum(survey.photo(xx + a, zz + b).astype(np.float32) for a in (-0.05, 0.05) for b in (-0.05, 0.05)) / 4
    return out


def shadows(survey):
    """what the surface model puts in the shade"""
    x, z = np.meshgrid(X0 + (np.arange(W // 2) * 2 + 1) * STEP, Z0 + (np.arange(H // 2) * 2 + 1) * STEP)
    top = survey.surface(x, z).astype(np.float32)
    k = 2 * STEP
    fall = math.tan(math.radians(SUN_ELEVATION)) * k
    dx, dz = math.sin(math.radians(SUN_AZIMUTH)), -math.cos(math.radians(SUN_AZIMUTH))
    dark = np.zeros(top.shape, bool)
    h, w = top.shape
    for n in range(1, int(70 / fall)):
        i, j = round(dz * n), round(dx * n)
        at = (slice(max(0, -i), h + min(0, -i)), slice(max(0, -j), w + min(0, -j)))
        dark[at] |= top[max(0, i) : h + min(0, i), max(0, j) : w + min(0, j)] - n * fall > top[at] + 0.35
    return np.pad(np.kron(dark, np.ones((2, 2), bool)), ((0, H - h * 2), (0, W - w * 2)), mode="edge")


def lab(c):
    """display-coded colour to lightness and two opponent axes, scaled so that 1 is about what the eye tells apart"""
    v = np.clip(c, 1e-4, 1.5) ** (1 / 2.2)
    return np.stack([v.mean(-1) * 70, (v[..., 0] - v[..., 1]) * 130, (v[..., 1] - v[..., 2]) * 90], -1)


def polygon(d, rings, v, x0, z0):
    at = lambda ring: [((x - x0) / STEP - 0.5, (z - z0) / STEP - 0.5) for x, z in ring]
    d.polygon(at(rings[0]), fill=v, outline=v)
    return [at(r) for r in rings[1:]]


def straighten(label, face, faces, on, x0, z0, gap, modes):
    """
    Roofers work along lines: sheets, slabs and boards end parallel or square to the slope, so each face gets patches with such
    outlines. Votes are counted along long narrow strips in both directions; the more decided direction wins.
    `gap[a, b]`: how different two coverings look. Alike and shapeless patches are weather, not material, and go.
    """
    out = label.copy()
    for n, at in enumerate(ndimage.find_objects(face), 1):
        if at is None:
            continue
        m = face[at] == n
        here = label[at][m]
        count = np.bincount(here)
        main = count.argmax()
        slope = math.hypot(*faces[n - 1][1:3])
        # what is not tile on a tiled slope is windows, their frames and shadows, however many
        tile = count * (modes[: len(count), 1] > 8)
        if slope > 0.25 and tile.max() > 0.22 * m.sum():
            main = tile.argmax()
        if m.sum() < 75 or count[main] > 0.985 * m.sum():
            if m.sum() >= 75 or count[main] > 0.6 * m.sum():
                out[at][m] = main
            continue
        rings, gx, gz, _ = faces[n - 1]
        if slope > 0.05:
            a = math.atan2(gz, gx)
        else:
            ring = np.array(rings[0])
            d = np.roll(ring, -1, 0) - ring
            # commonest direction, square corners counted as one
            t = np.angle((np.hypot(*d.T) * np.exp(4j * np.arctan2(d[:, 1], d[:, 0]))).sum()) / 4
            a = float(t)
        ca, sa = math.cos(a), math.sin(a)
        i, j = np.nonzero(m)
        u, v = j * ca + i * sa, i * ca - j * sa
        u0, v0 = u.min() - 1, v.min() - 1
        size = int(v.max() - v0) + 3, int(u.max() - u0) + 3
        vv, uu = np.mgrid[: size[0], : size[1]].astype(np.float32)
        back = np.stack([(vv + v0) * ca + (uu + u0) * sa, (uu + u0) * ca - (vv + v0) * sa])
        kinds = np.nonzero(count)[0]
        mask = ndimage.map_coordinates(m.astype(np.float32), back, order=1)
        share = np.stack([ndimage.map_coordinates(((label[at] == k) & m).astype(np.float32), back, order=1) for k in kinds])
        for long in (13, 19, 25):
            best = np.zeros(share.shape, np.float32)
            for axis in (0, 1):
                strip = lambda q: ndimage.uniform_filter1d(ndimage.uniform_filter1d(q, long, axis, mode="constant"), 3, 1 - axis, mode="constant")
                weight = strip(mask) + 1e-3
                votes = np.stack([strip(q) for q in share]) / weight
                best = np.maximum(best, votes)
            # rows of windows are no reason to doubt the tiles between them
            best[kinds == main] += (0.45 if modes[main, 1] > 8 else 0.24) if slope > 0.25 else 0.04
            pick = best.argmax(0)
            share = np.stack([(pick == k) * mask for k in range(len(kinds))])
        inside = mask > 0.4
        total = inside.sum()
        for _ in range(2):
            for k in range(len(kinds)):
                parts, c = ndimage.label((pick == k) & inside)
                if not c or (pick[inside] == k).mean() > 0.6:
                    continue
                for q, box in enumerate(ndimage.find_objects(parts), 1):
                    part = parts[box] == q
                    area = part.sum()
                    grown = tuple(slice(max(0, s.start - 1), s.stop + 1) for s in box)
                    pg = parts[grown] == q
                    rim = ndimage.binary_dilation(pg) & ~pg & inside[grown]
                    if not rim.any():
                        continue
                    to = np.bincount(pick[grown][rim]).argmax()
                    far = gap[kinds[k], kinds[to]]
                    shape = area / part.size
                    # the same covering but darker is a shadow or a wet corner, unless its outline is that of a sheet
                    less = modes[kinds[to]] - modes[kinds[k]]
                    shadow = slope < 0.25 and less[0] > 0 and math.hypot(less[1] * 1.5, less[2] * 1.4) < 7
                    # what it takes to be a thing of its own: size, contrast, and a plain outline
                    if area >= 30 and far * math.sqrt(area) * shape**2 > 95 and far > 6 and shape > (0.84 if shadow else 0.72 if slope > 0.25 else 0.6):
                        continue
                    pick[grown][pg] = to
        squared(pick, inside, len(kinds))
        vi, ui = np.round(v - v0).astype(int), np.round(u - u0).astype(int)
        new = pick[vi, ui]
        out[at][i, j] = kinds[new]
    return out


def squared(pick, inside, n):
    """slabs, sheets and gravel are laid in rectangles: patches with a wavy outline become the rectangle that fits, or go"""
    total = inside.sum()
    for k in range(n):
        parts, c = ndimage.label((pick == k) & inside)
        for q, box in enumerate(ndimage.find_objects(parts), 1):
            part = parts[box] == q
            area = part.sum()
            if area > 0.45 * total or area / max(1, inside[box].sum()) > 0.9:
                continue
            grown = tuple(slice(max(0, s.start - 1), s.stop + 1) for s in box)
            pg = parts[grown] == q
            rim = ndimage.binary_dilation(pg) & ~pg & inside[grown]
            if not rim.any():
                continue
            to = np.bincount(pick[grown][rim]).argmax()
            i, j = np.nonzero(part)
            best, at = 0, None
            for a in (0, 3, 8, 14):
                for b in (0, 3, 8, 14):
                    r0, r1, c0, c1 = *np.percentile(i, (a, 100 - a)), *np.percentile(j, (b, 100 - b))
                    rect = np.zeros(part.shape, bool)
                    rect[int(r0) : int(r1) + 1, int(c0) : int(c1) + 1] = True
                    rect &= inside[box]
                    fit = (rect & part).sum() / (rect | part).sum()
                    if fit > best:
                        best, at = fit, rect
            here = pick[box]
            here[part] = to
            if best > 0.66:
                here[at & (here == to)] = k


def cover(key):
    """(rows, cols, colours, label per pixel) of one building"""
    faces, pieces = G["roofs"][key]
    pts = np.concatenate([np.array(f[0][0]) for f in faces])
    c0, r0 = (max(0, int((lo - o) / STEP) - 2) for lo, o in zip(pts.min(0), (X0, Z0)))
    c1, r1 = (min(n, int((hi - o) / STEP) + 3) for hi, o, n in zip(pts.max(0), (X0, Z0), (W, H)))
    if c1 - c0 < 4 or r1 - r0 < 4:
        return None
    x0, z0 = X0 + c0 * STEP, Z0 + r0 * STEP
    img = Image.new("I", (c1 - c0, r1 - r0), 0)
    d = ImageDraw.Draw(img)
    for n, f in enumerate(faces, 1):
        if len(f[0][0]) > 2:
            for hole in polygon(d, f[0], n, x0, z0):
                pass
    face = np.asarray(img).astype(int)
    on = face > 0
    if on.sum() < 12:
        return None
    # bodies, with a rim for their own small shadow
    img = Image.new("1", (c1 - c0, r1 - r0))
    d = ImageDraw.Draw(img)
    for kind, x, z, a, l, w, h in pieces:
        c, s, grow = math.cos(a), math.sin(a), 0.2
        u, v = l / 2 + grow, w / 2 + grow
        box = [(x + p * c - q * s, z + p * s + q * c) for p, q in ((-u, -v), (u, -v), (u, v), (-u, v))]
        polygon(d, [box], 1, x0, z0)
    body = np.asarray(img)
    lin = (G["photo"][r0:r1, c0:c1].astype(np.float32) / 255) ** 2.2
    raw = G["photo"][r0:r1, c0:c1].astype(int)
    leaf = (raw[..., 1] - raw[..., 0] > 9) & (raw[..., 1] - raw[..., 2] > 24) & (raw[..., 1] < 150)
    leaf = ndimage.binary_opening(leaf, np.ones((3, 3))) & on
    c = np.maximum(lin - G["haze"], 4e-4) * G["white"]
    # light on each face
    lit_by, sky_by = np.ones(len(faces) + 1, np.float32), np.ones(len(faces) + 1, np.float32)
    for n, (_, gx, gz, _) in enumerate(faces, 1):
        k = math.hypot(gx, gz, 1)
        facing, tilt = max(0.0, (-gx * SUN[0] - gz * SUN[1] + UP) / k) / UP, (1 + 1 / k) / 2
        sky_by[n] = G["sky"] * tilt
        lit_by[n] = max((1 - G["sky"]) * facing + G["sky"] * tilt, G["sky"] * tilt * 1.05)
    dark = G["dark"][r0:r1, c0:c1]
    edge = ndimage.binary_dilation(dark, iterations=2) & ~ndimage.binary_erosion(dark, iterations=2)
    sun, shade = lab(c / lit_by[face][..., None]), lab(c / sky_by[face][..., None])
    good = on & ~body & ~leaf
    sure = good & ~dark & ~edge
    use, src = (sure, sun) if sure.sum() > max(60, 0.12 * on.sum()) else (good, np.where(dark[..., None], shade, sun))
    if use.sum() < 12:
        return None
    # the coverings: dense places among the building's colours, taken one by one
    smooth = np.stack([ndimage.median_filter(src[..., k], 3) for k in range(3)], -1)
    px = smooth[use]
    cells, inv, count = np.unique(np.round(px / 3.0).astype(int), axis=0, return_inverse=True, return_counts=True)
    mean = np.stack([np.bincount(inv.ravel(), px[:, k]) for k in range(3)], -1) / count[:, None]
    weigh = np.array([0.75, 1.5, 1.4])
    modes, left = [], count.astype(float)
    least = max(18, 0.004 * use.sum())
    dist = lambda a, b: np.sqrt((((a - b) * weigh) ** 2).sum(-1))
    while len(modes) < 9 and left.max() > 0:
        near = np.exp(-((dist(mean[:, None], mean[None]) / 4) ** 2)) @ left if len(mean) < 1500 else left
        k = int(np.argmax(near))
        for _ in range(4):
            g = np.exp(-((dist(mean, mean[k] if _ == 0 else centre) / 5) ** 2)) * count
            centre = (mean * g[:, None]).sum(0) / g.sum()
        took = dist(mean, centre) < 8.5
        if left[took].sum() < least:
            break
        if all(dist(centre, m) > 7 for m in modes):
            modes.append(centre)
        left[took | (np.arange(len(left)) == k)] = 0
    if not modes:
        modes = [np.median(px, 0)]
    modes = np.array(modes)
    # every pixel to a covering, in the sun or in the shade; against the surface model only for a good reason
    cost = np.full((*on.shape, len(modes)), 0, np.float32)
    for k, m in enumerate(modes):
        a, b = dist(sun, m) + np.where(dark & ~edge, 9, 0), dist(shade, m) + np.where(~dark & ~edge, 13, 0)
        cost[..., k] = np.minimum(np.minimum(a, b), 26)
    cost[~good] = 0
    kernel = np.array([[0.7, 1, 0.7], [1, 0, 1], [0.7, 1, 0.7]], np.float32) * 1.7
    label = np.where(good, cost.argmin(-1), 0)
    for _ in range(9):
        votes = np.stack([ndimage.convolve(((label == k) & on & (good | (_ > 2))).astype(np.float32), kernel, mode="constant") for k in range(len(modes))], -1)
        label = (cost - votes).argmin(-1)
    # crumbs go to what is around them; long thin ones are ridges and gutters
    for _ in range(2):
        for k in range(len(modes)):
            parts, n = ndimage.label((label == k) & on)
            if not n:
                continue
            size = np.bincount(parts.ravel(), minlength=n + 1)
            for q, at in enumerate(ndimage.find_objects(parts), 1):
                tall, wide = (s.stop - s.start for s in at)
                if size[q] >= 38 or size[q] >= 14 and math.hypot(tall, wide) > 14 and size[q] / math.hypot(tall, wide) < 3.2:
                    continue
                grown = tuple(slice(max(0, s.start - 1), s.stop + 1) for s in at)
                m = parts[grown] == q
                rim = ndimage.binary_dilation(m) & ~m & on[grown]
                if rim.any():
                    label[grown][m] = np.bincount(label[grown][rim]).argmax()
    extra = []
    for k in range(len(modes)):
        parts, n = ndimage.label((label == k) & on)
        for q, at in enumerate(ndimage.find_objects(parts), 1):
            tall, wide = (s.stop - s.start for s in at)
            if max(tall, wide) > 34 or min(tall, wide) < 3:
                continue
            m = parts[at] == q
            area = m.sum() * STEP**2
            if not 0.55 < area < 16:
                continue
            i, j = np.nonzero(m)
            n_face = np.bincount(face[at][m]).argmax()
            _, gx, gz, _ = faces[n_face - 1]
            if not 0.14 < math.hypot(gx, gz) < 1.9 or (face[at][m] == n_face).mean() < 0.9:
                continue
            grown = tuple(slice(max(0, s.start - 2), s.stop + 2) for s in at)
            mm = parts[grown] == q
            rim = ndimage.binary_dilation(mm, iterations=2) & ~mm
            if (~on[grown] | body[grown])[rim].mean() > 0.12:
                continue
            most = np.bincount(label[grown][rim & on[grown]]).argmax()
            if (label[grown][rim] == most).mean() < 0.8 or most == k:
                continue
            tone, back = modes[k], modes[most]
            # panes are bluish or greenish, or darker than the roof
            if not (tone[1] < back[1] - 3 or tone[0] < back[0] - 6) or tone[1] > 6:
                continue
            a = math.atan2(gz, gx) + math.pi / 2
            ca, sa = math.cos(a), math.sin(a)
            u, v = (j + at[1].start) * STEP, (i + at[0].start) * STEP
            uu, vv = u * ca + v * sa, v * ca - u * sa
            lo_u, hi_u, lo_v, hi_v = *np.percentile(uu, (4, 96)), *np.percentile(vv, (4, 96))
            l, w = hi_u - lo_u + STEP, hi_v - lo_v + STEP
            if area / (l * w) < 0.78 or min(l, w) < 0.5 or max(l, w) / min(l, w) > 7:
                continue
            mu, mv = (lo_u + hi_u) / 2, (lo_v + hi_v) / 2
            extra.append((x0 + mu * ca - mv * sa + STEP / 2, z0 + mv * ca + mu * sa + STEP / 2, l, w))
            label[grown][mm] = most
    gap = dist(modes[:, None], modes[None])
    label = straighten(label, face, faces, on, x0, z0, gap, modes)
    out = np.where(on, label + 1, 0)
    soft = ndimage.binary_closing(leaf, iterations=2) & on & ~body
    parts, n = ndimage.label(soft)
    size = np.bincount(parts.ravel(), minlength=n + 1)
    out[(size[parts] >= 20) & soft] = 255
    return r0, c0, modes, out, np.bincount(out[on], minlength=256), (key, extra)


def colour_of(m):
    """back from `lab` to display values"""
    mean, rg, gb = m[..., 0] / 70, m[..., 1] / 130 * VIVID, m[..., 2] / 90 * VIVID
    # a grey roof is grey: the faint green and yellow is the haze and the leaves around
    k = np.clip((np.hypot(rg, gb) - 0.03) / 0.07, 0.25, 1)
    rg, gb = rg * k, gb * k
    g = mean + (gb - rg) / 3
    return np.clip(np.stack([g + rg, g, g - gb], -1), 0.03, 0.97)


def main():
    survey = Survey(to_local)
    G["roofs"] = read_roofs()
    G["photo"], G["dark"] = photo(survey), shadows(survey)
    p, d = G["photo"][::4, ::4], G["dark"][::4, ::4]
    lin = (p.astype(np.float32) / 255) ** 2.2
    G["haze"] = np.percentile(lin[ndimage.binary_erosion(d, iterations=2) & (p.max(2) > 0)], 0.5, axis=0)
    # sunlit grey roofs and streets, as warm as stone is
    pale = ~ndimage.binary_dilation(d, iterations=2) & (p.max(2) > 95) & (np.ptp(p.astype(int), axis=2) < 34)
    c = np.median(lin[pale], 0) - G["haze"]
    # not all the way: all the greys of a city are not quite grey
    G["white"] = ((c.mean() / c * np.array([1.03, 1.01, 0.94])) ** 0.85).astype(np.float32)
    G["sky"] = 0.24
    print("haze", G["haze"].round(4), "white", G["white"].round(3))
    keys = [k for k, (f, _) in G["roofs"].items() if f]
    if len(sys.argv) > 1:
        x, z, h = map(float, sys.argv[1:4])
        keys = [k for k in keys if any(abs(a - x) < h and abs(b - z) < h for a, b in G["roofs"][k][0][0][0][0][:1])]
    with get_context("fork").Pool(6) as pool:
        got = [g for g in pool.imap(cover, keys, 4) if g]
    colours = np.concatenate([g[2] for g in got])
    weight = np.concatenate([np.sqrt(g[4][1 : len(g[2]) + 1] + 1) for g in got])
    # one palette for the city
    rng = np.random.default_rng(1)
    centres = colours[rng.choice(len(colours), min(253, len(colours)), replace=False, p=weight / weight.sum())]
    for _ in range(30):
        near = np.argmin(((colours[:, None] - centres[None]) ** 2 * np.array([0.6, 2, 2])).sum(-1), 1)
        for k in range(len(centres)):
            if (near == k).any():
                centres[k] = np.average(colours[near == k], axis=0, weights=weight[near == k])
    grid = np.zeros((H, W), np.uint8)
    at = 0
    for r0, c0, modes, out, *_ in got:
        table = np.zeros(256, np.uint8)
        table[1 : len(modes) + 1] = near[at : at + len(modes)] + 2
        table[255] = LEAF
        at += len(modes)
        part = grid[r0 : r0 + out.shape[0], c0 : c0 + out.shape[1]]
        part[out > 0] = table[out[out > 0]]
    palette = np.zeros((256, 3), np.uint8)
    palette[LEAF] = (86, 104, 58)
    palette[2 : len(centres) + 2] = np.round(colour_of(centres) * 255)
    # kept for build_roofs.py: what looks like a roof window and is not in roofs.bin
    with open(os.path.join(HERE, "ogd", "cover-windows.json"), "w", encoding="utf-8") as f:
        json.dump({k: [[round(v, 2) for v in e] for e in w] for k, w in (g[5] for g in got) if w}, f)
    print(sum(len(g[5][1]) for g in got), "more windows")
    data = struct.pack("<HHfff", W, H, X0, Z0, STEP) + palette.tobytes() + grid.tobytes()
    path = os.path.join(DATA, "cover.bin")
    with open(path, "wb") as f:
        f.write(gzip.compress(data, 9, mtime=0))
    print(len(got), "roofs,", len(colours), "coverings,", os.path.getsize(path), "bytes,", f"{(grid > 0).sum() * STEP**2:.0f} m²")


if __name__ == "__main__":
    main()
