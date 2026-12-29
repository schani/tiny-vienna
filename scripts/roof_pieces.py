"""
What stands on the roofs, for build_roofs.py: lift and stair housings, plant and walls out of the 2015 surface model, checked
against the 2025 orthophoto; roof windows, solar panels, planting and what is newer than the surface model out of the
orthophoto alone. For chimneys and dormers these are candidates, which roof_learn.py picks from.
"""
import math
from multiprocessing import get_context

import numpy as np
import shapely
import shapely.affinity
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from shapely.geometry import Polygon

import outline
from roof_check import K, SUN, height, polys
from roof_survey import main_angle, robust_plane

CHIMNEY, DORMER, HOUSING, PLANT, WALL, WINDOW, SOLAR, GREEN = range(8)
NAMES = ["chimney", "dormer", "housing", "plant", "wall", "window", "solar", "green"]
LEAST = 0.6  # metres above the roof
JOB = {}


def fit_face(n):
    """the face's plane in the surface model, None where the surface model shows another roof"""
    shape, plane, zero = JOB["faces"][n]
    inner = shape.buffer(-0.4)
    if inner.area < 0.6 or shape.area < 3:
        inner = shape
    rows, cols, m, x, z = JOB["grid"].cut(inner)
    if m.sum() < 8:
        return None
    x, z, y = x[m], z[m], JOB["laser"][rows, cols][m].astype(float)
    off = y - height(plane, x, z) - zero
    if abs(np.median(off)) > 1.2:
        return None
    q = robust_plane(x, z, y)
    if shape.area < 12 or math.hypot(q[0] - plane[0], q[1] - plane[1]) > 0.18 or abs(height(q, *shape.centroid.coords[0]) - height(plane, *shape.centroid.coords[0]) - zero) > 1.2:
        # the commonest offset: furniture stands above it, light wells lie below
        hist, edges = np.histogram(off, np.arange(-1.6, 1.61, 0.2))
        q = plane + np.array([0, 0, zero + edges[np.argmax(ndimage.uniform_filter1d(hist.astype(float), 3))] + 0.1])
    return q


def rect(u, v):
    return u.min() - 0.5 / K, u.max() + 0.5 / K, v.min() - 0.5 / K, v.max() + 0.5 / K


def box_of(x, z, angles):
    """(centre x, z, angle, length, width, share filled) of the tightest box along one of the angles, in radians"""
    best = None
    for a in angles:
        c, s = math.cos(a), math.sin(a)
        u0, u1, v0, v1 = rect(x * c + z * s, z * c - x * s)
        if best is None or (u1 - u0) * (v1 - v0) < 0.93 * best[0]:
            best = ((u1 - u0) * (v1 - v0), a, u0, u1, v0, v1)
    area, a, u0, u1, v0, v1 = best
    c, s = math.cos(a), math.sin(a)
    u, v = (u0 + u1) / 2, (v0 + v1) / 2
    length, width = u1 - u0, v1 - v0
    if width > length:
        a, length, width = a + math.pi / 2, width, length
    return u * c - v * s, v * c + u * s, a, length, width, len(x) / K**2 / area


def split(e, floor):
    """compact parts of a raised patch: the floor rises until bridges between them break"""
    parts = []
    lab, n = ndimage.label(e > floor)
    for k, at in enumerate(ndimage.find_objects(lab), 1):
        m = lab[at] == k
        if m.sum() < 5:
            continue
        i, j = np.nonzero(m)
        pts = shapely.MultiPoint(np.stack([j, i], 1)).buffer(0.5, cap_style="square")
        full = m.sum() / max(pts.minimum_rotated_rectangle.area, 1)
        peak = np.percentile(e[at][m], 90)
        if (full < 0.62 or m.sum() > 60 * K * K) and floor < peak - 0.3 and floor < 6:
            sub = split(np.where(m, e[at], -9), floor + 0.3)
            if sub:
                parts += [(slice(at[0].start + r.start, at[0].start + r.stop), slice(at[1].start + c.start, at[1].start + c.stop), q) for r, c, q in sub]
                continue
        parts.append((*at, m))
    return parts


def patch_pieces(job):
    k, (rows, cols) = job
    grid = JOB["grid"]
    e = np.where(JOB["lab"][rows, cols] == k, JOB["above"][rows, cols], -9.0)
    out = []
    for r, c, m in split(e, LEAST):
        h = np.percentile(e[r, c][m], 90)
        half = m & (e[r, c] > max(LEAST, 0.5 * h))
        if half.sum() < 5 or h < 0.7:
            continue
        i, j = np.nonzero(half)
        x, z = grid.x0 + (cols.start + c.start + j + 0.5) / K, grid.z0 + (rows.start + r.start + i + 0.5) / K
        ids = JOB["owner"][rows, cols][r, c][half]
        n = int(np.bincount(ids[ids >= 0]).argmax()) if (ids >= 0).any() else -1
        if n < 0:
            continue
        q = JOB["planes"][n]
        shape, plane, zero = JOB["faces"][n]
        pitch = math.hypot(q[0], q[1])
        angles = [JOB["angle"][n]] + ([math.atan2(q[1], q[0])] if pitch > 0.1 else [])
        px, pz, a, length, width, full = box_of(x, z, angles)
        ee = e[r, c][half]
        y = JOB["laser"][rows, cols][r, c][half]
        ridge = JOB["ridge"][n]
        p = {"x": px, "z": pz, "a": a, "l": length, "w": width, "h": float(h), "n": n, "full": full, "pitch": pitch, "rough": float(np.std(y - ndimage.uniform_filter(JOB["laser"][rows, cols][r, c], 3)[half]))}
        if pitch > 0.3:
            # along the fall line: where the roof is left and how level the top is
            d = (x * q[0] + z * q[1]) / -pitch
            up, low = d < np.percentile(d, 25), d > np.percentile(d, 75)
            p["rise"] = float(np.median(ee[up]) / max(np.median(ee[low]), 0.1))
            p["run"] = float(np.ptp(d) + 1 / K)
            t = (x * q[1] - z * q[0]) / pitch
            p["across"] = float(np.ptp(t) + 1 / K)
            p["fall"] = math.atan2(-q[1], -q[0])
        i0, i1, j0, j1 = rows.start + r.start, rows.start + r.stop, cols.start + c.start, cols.start + c.stop
        i0, j0 = max(0, i0 - 4), max(0, j0 - 4)
        near = JOB["ref"][i0 : i1 + 4, j0 : j1 + 4]
        zz, xx = np.mgrid[i0 : i0 + near.shape[0], j0 : j0 + near.shape[1]]
        # how far a roof within 1 m rises over this one
        p["step"] = float((near - np.minimum(height(q, grid.x0 + (xx + 0.5) / K, grid.z0 + (zz + 0.5) / K), ridge)).max())
        p["top"] = float(np.percentile(y, 85))
        p["over"] = p["top"] - ridge
        out.append(p)
    return out


def kind_of(p):
    l, w, h = p["l"], p["w"], p["h"]
    if w < 0.95 and l > 4.5 and h < 2.2:
        return WALL
    if w <= 2.7 and l * w <= 16 and h >= max(1.8, 1.15 * w) and p["over"] > 0.3:
        return CHIMNEY
    slim = w <= 1.7 and l <= 9
    if p["pitch"] > 0.3:
        level = p["rise"] < 0.72
        if p["across"] >= 1.1 and p["over"] < 0.5 and p["run"] >= 0.9 and l * w > 1.4 and l < 16 and (level or p["pitch"] > 0.5 and p["over"] < -0.8 and h < 1.8):
            return DORMER
        if slim and l * w <= 9:
            return CHIMNEY if h >= 0.8 else None
        if l * w > 3 and p["full"] > 0.5:
            return HOUSING if p["over"] > 0.3 or h > 1.6 else DORMER if l < 16 else None
        return None
    if slim and h >= 1.4 and l * w <= 8:
        return CHIMNEY
    if l * w >= 3 and h >= 1.7 and p["full"] > 0.55:
        return HOUSING
    if l * w >= 0.8 and p["full"] > 0.45:
        return PLANT
    return None


def find_pieces(recs, survey, grid, laser, shaded, street):
    """what may stand on the roofs; the rules speak against a piece whose `kind` is None or `keep` False. Faces and rasters stay in JOB"""
    faces, angle = [], []
    for i, r in enumerate(recs):
        if r["hero"] or r["minH"] > 1 or not r["faces"]:
            continue
        own = max(polys(r["shape"]) or [r["shape"]], key=lambda g: g.area)
        a = math.radians(main_angle(own))
        for shape, plane, *_ in r["faces"]:
            faces.append((shape, plane, r["ground"] - street))
            angle.append((i, a))
    JOB.update(faces=faces, grid=grid, laser=laser)
    with get_context("fork").Pool(outline.WORKERS) as pool:
        planes = pool.map(fit_face, range(len(faces)), 32)
    ref = np.full(grid.shape, -99, np.float32)
    owner = np.full(grid.shape, -1, np.int32)
    closed = np.zeros(grid.shape, bool)
    ridge = []
    for n, ((shape, *_), q) in enumerate(zip(faces, planes)):
        wide = shape.buffer(0.7)
        rows, cols, m, x, z = grid.cut(wide)
        if q is None:
            closed[rows, cols] |= m
            ridge.append(0)
            continue
        pts = np.array(shape.exterior.coords)
        top = max(height(q, *pts.T))
        ridge.append(top)
        y = np.minimum(height(q, x, z), top)
        ref[rows, cols] = np.where(m, np.maximum(ref[rows, cols], y), ref[rows, cols])
        owner[rows, cols][shapely.contains_xy(shape, x, z)] = n
    for r in recs:
        if r["hero"] or r["minH"] > 1:
            rows, cols, m, *_ = grid.cut(r["shape"].buffer(0.7))
            closed[rows, cols] |= m
    above = np.where(closed | (owner < 0), -9, laser - ref).astype(np.float32)
    lab, _ = ndimage.label(above > LEAST)
    at = ndimage.find_objects(lab)
    JOB.update(above=above, lab=lab, ref=ref, owner=owner, planes=planes, ridge=ridge, angle=[a for _, a in angle], who=[i for i, _ in angle])
    jobs = [(k, s) for k, s in enumerate(at, 1) if s]
    with get_context("fork").Pool(outline.WORKERS) as pool:
        out = [p for part in pool.imap(patch_pieces, jobs, 64) for p in part]
    for p in out:
        p["kind"] = kind_of(p)
        p["rec"] = angle[p["n"]][0]
    JOB.update(survey=survey, shaded=ndimage.binary_dilation(shaded, iterations=1))
    with get_context("fork").Pool(outline.WORKERS) as pool:
        out = pool.map(verify, out, 64)
    drop_rows(out)
    keep_rows(out)
    with get_context("fork").Pool(outline.WORKERS) as pool:
        found = [p for part in pool.imap(photo_pieces, slopes(), 32) for p in part]
    for p in found:
        p["rec"] = angle[p["n"]][0]
    out += found
    for k in ("above", "lab", "ref", "owner"):  # grids of the whole city
        del JOB[k]
    return out


# --- the photo's word ---

AWAY = (-math.sin(math.radians(SUN[0])), math.cos(math.radians(SUN[0])))  # way the shadows fall
STEEP = math.tan(math.radians(SUN[1]))


def shadow_seen(p):
    """share of the piece's shadow that is dark in the photo; None where the roof itself lies in shade"""
    survey = JOB["survey"]
    q = JOB["planes"][p["n"]] if JOB["planes"][p["n"]] is not None else JOB["faces"][p["n"]][1]
    rise = q[0] * AWAY[0] + q[1] * AWAY[1]
    p["reach"] = reach = float(np.clip(p["h"] / max(STEEP + rise, 0.5), 0.4, 4))
    g = np.arange(-(p["l"] / 2 + reach + 1.6), p["l"] / 2 + reach + 1.6, 0.1)
    x, z = np.meshgrid(p["x"] + g, p["z"] + g)
    light = survey.photo(x, z).mean(-1)
    body = outline_of(p)
    steps = [shapely.affinity.translate(body, AWAY[0] * reach * t, AWAY[1] * reach * t) for t in (0.3, 0.55, 0.8)]
    cast = shapely.union_all(steps).difference(body.buffer(0.15))
    around = body.buffer(1.5).difference(shapely.union_all([body.buffer(0.3), *(s.buffer(0.4) for s in steps)])).intersection(JOB["faces"][p["n"]][0])
    ring = light[shapely.contains_xy(around, x, z)]
    if len(ring) < 20:
        ring = light[shapely.contains_xy(body.buffer(1.5).difference(body.buffer(0.3)), x, z)]
    level = np.percentile(ring, 60)
    p["level"] = float(level)
    if level < 62:
        return None
    near = shapely.affinity.translate(body, AWAY[0] * min(reach, 0.8), AWAY[1] * min(reach, 0.8)).difference(body.buffer(0.1))
    p["near"] = float((light[shapely.contains_xy(near, x, z)] < 0.72 * level).mean())
    p["bright"] = float(np.percentile(light[shapely.contains_xy(body, x, z)], 70) / level)
    # how sharply the photo changes across the long and the short sides
    sides = []
    for turn, half, reach_ in ((0, p["l"] / 2, p["w"] / 2), (math.pi / 2, p["w"] / 2, p["l"] / 2)):
        c, s = math.cos(p["a"] + turn), math.sin(p["a"] + turn)
        t = np.arange(-half * 0.8, half * 0.8 + 0.05, 0.1)
        for sign in (-1, 1):
            best = 0.0
            for off_ in np.arange(-0.6, 0.61, 0.15):
                v = sign * (reach_ + off_)
                a_, b_ = (survey.photo(p["x"] + t * c - k_ * s, p["z"] + t * s + k_ * c).mean(-1) for k_ in (v - 0.2, v + 0.2))
                best = max(best, abs(float((a_ - b_).mean())) / level)
            sides.append(best)
    p["line"] = float(np.sort(sides)[1])
    dark = light[shapely.contains_xy(cast, x, z)]
    return float((dark < 0.72 * level).mean()) if len(dark) > 8 else None


def verify(p):
    """True when the 2025 photo bears the piece out, False when it speaks against it, None where it lies in shade"""
    p["seen"] = seen = shadow_seen(p)
    if p["kind"] is None:
        return p
    edge = p["kind"] != DORMER and p["step"] > 0.6 * p["h"]
    if p["h"] > 9:
        p["keep"] = False  # cranes, scaffolds, towers
        return p
    if seen is None:
        p["keep"] = None if p["h"] >= 1.1 and p["full"] > 0.6 and not edge else False
    else:
        # over a ridge or down a wall the shadow lands elsewhere: then its root and the pale top have to do
        p["keep"] = seen >= (0.75 if edge else 0.45) or not edge and p["h"] >= 1.4 and p["bright"] > 1.12 and (p["near"] > 0.45 or p["bright"] > 1.3 and seen > 0.15 or p["bright"] > 1.5)
        # a dormer facing the sun hides its shadow
        if p["kind"] == DORMER and p["pitch"] > 0.3 and p["over"] < 0:
            p["keep"] = p["keep"] or p["line"] >= (0.1 if p["rise"] < 0.8 else 0.2)
        elif p["kind"] == CHIMNEY and p["h"] >= 1.2:
            # stacks on party walls stand at a step too: sharp sides or a long body tell them from its rim
            p["keep"] = p["keep"] or p["line"] >= 0.6 or p["line"] >= 0.22 and seen >= 0.2 and (p["l"] >= 2 or not edge and seen >= 0.3)
    if p["keep"] is not False:
        if p["kind"] in (CHIMNEY, PLANT, HOUSING):
            # the 0.5 m raster widens everything by about half a metre
            p["l"], p["w"] = max(p["l"] - 0.45, 0.6), max(p["w"] - 0.45, 0.5)
        rgb = colour(outline_of(p, -0.1 if p["w"] > 0.7 else 0))
        p["rgb"] = rgb.tolist()
        if p["kind"] in (CHIMNEY, PLANT) and leafy(rgb):
            p["kind"] = GREEN
    return p


def drop_rows(pieces):
    """three and more slim boxes end to end are a parapet or the rim of a step, not stacks"""
    slim = [p for p in pieces if p["kind"] in (CHIMNEY, PLANT) and p["keep"] is not False and p["w"] < 1.8]
    if not slim:
        return
    ends = [shapely.LineString([(p["x"] - math.cos(p["a"]) * t, p["z"] - math.sin(p["a"]) * t) for t in (-p["l"] / 2 - 0.35, p["l"] / 2 + 0.35)]) for p in slim]
    i, j = shapely.STRtree(ends).query(ends, predicate="dwithin", distance=0.3)
    along = np.array([p["a"] for p in slim])
    same = np.abs(np.sin(along[i] - along[j])) < 0.2
    _, group = connected_components(coo_matrix((np.ones(same.sum()), (i[same], j[same])), shape=(len(slim),) * 2), directed=False)
    size = np.bincount(group)
    for p, g in zip(slim, group):
        if size[g] >= 3:
            p["keep"] = False


def keep_rows(pieces):
    """a dormer the photo does not settle stands with its like: two more of its size on the same building, one of them seen"""
    rows = {}
    for p in pieces:
        if p["kind"] == DORMER and p["pitch"] > 0.3 and p["over"] < 0 and p["h"] <= 9:
            rows.setdefault(p["rec"], []).append(p)
    for row in rows.values():
        for p in row:
            if p["keep"] is not False:
                continue
            like = [q for q in row if q is not p and abs(q["pitch"] - p["pitch"]) < 0.2 and abs(q["h"] - p["h"]) < 0.35 and abs(q["l"] * q["w"] / (p["l"] * p["w"]) - 1) < 0.35 and math.hypot(q["x"] - p["x"], q["z"] - p["z"]) < 25]
            if len(like) >= 2 and any(q["keep"] for q in like):
                p["keep"] = None
                p["rgb"] = colour(outline_of(p, -0.1)).tolist()


def leafy(rgb):
    """copper and tinned sheet are greenish too, but keep their blue"""
    return rgb[1] - rgb[0] > 0.03 * rgb[1] and rgb[1] - rgb[2] > 0.17 * rgb[1]


def with_shadow(p, wide):
    body = outline_of(p, wide)
    if p["kind"] == DORMER and p["pitch"] > 0.3:
        # its roof runs back until it meets the slope
        q = JOB["faces"][p["n"]][1]
        back = min(p["h"] / p["pitch"], 5) / math.hypot(q[0], q[1])
        body = shapely.union(body, shapely.affinity.translate(body, q[0] * back, q[1] * back)).convex_hull
    return shapely.union_all([shapely.affinity.translate(body, AWAY[0] * p["reach"] * t, AWAY[1] * p["reach"] * t) for t in (0, 0.5, 1)])


def colour(shape):
    x0, z0, x1, z1 = shape.bounds
    x, z = np.meshgrid(np.arange(x0, x1 + 0.1, 0.1), np.arange(z0, z1 + 0.1, 0.1))
    rgb, m = JOB["survey"].photo(x, z), shapely.contains_xy(shape, x, z)
    return np.median(rgb[m], 0) if m.any() else np.median(rgb.reshape(-1, 3), 0)


CELL = 0.125


def photo_kind(p, rgb, was, slope, seen):
    """slope: the depth along the roof"""
    l, pitch = p["l"], p["pitch"]
    dark, blue = rgb.mean() / max(was.mean(), 1), rgb[2] - rgb[0]
    if leafy(rgb):
        return GREEN if pitch < 0.3 and l * slope < 40 and not leafy(was) else None
    if l * slope > 5 and dark < 0.85 and blue > 4 and p["full"] > 0.85 and min(l, slope) > 1.4:
        return SOLAR
    if seen is not None and seen > 0.6 and dark > 0.8:
        if pitch > 0.35:
            return DORMER if 1.1 <= l <= 5 and slope >= 1.1 else CHIMNEY if l * slope < 5 else None
        return PLANT if l * slope < 30 else None
    if 0.5 <= l <= 4.2 and 0.5 <= slope <= 3.4 and min(l, slope) > 0.33 * max(l, slope) and p["loose"] < 1.3 and p.get("line", 1) >= 0.12:
        return WINDOW if pitch > 0.12 or p["full"] > 0.88 and blue - (was[2] - was[0]) > 6 else None
    return None


def slopes():
    """faces of one building that go on in nearly the same plane, as lists of indices"""
    faces, who = JOB["faces"], JOB["who"]
    shapes = [f[0] for f in faces]
    i, j = shapely.STRtree(shapes).query(shapes, predicate="dwithin", distance=0.05)
    near = []
    for a, b in zip(i, j):
        if a < b and who[a] == who[b] and math.hypot(*(faces[a][1][:2] - faces[b][1][:2])) < 0.25:
            x, z = shapely.get_coordinates(shapely.shortest_line(shapes[a], shapes[b]))[0]
            if abs(height(faces[a][1], x, z) - height(faces[b][1], x, z)) < 0.3:
                near.append((a, b))
    a, b = np.array(near, int).reshape(-1, 2).T
    _, group = connected_components(coo_matrix((np.ones(len(a)), (a, b)), shape=(len(faces),) * 2), directed=False)
    order = np.argsort(group, kind="stable")
    return np.split(order, np.nonzero(np.diff(group[order]))[0] + 1)


def cast_dormers(dark, lit, x, z, a, plane, face_at):
    """dormers a smooth new roof betrays only by their shadows: (piece, mask of its shadow)"""
    pitch = math.hypot(plane[0], plane[1])
    side = AWAY[0] * math.cos(a) + AWAY[1] * math.sin(a)
    if not 0.35 < pitch < 2.4 or abs(side) < 0.25:
        return
    lab, _ = ndimage.label(ndimage.binary_opening(dark, iterations=1))
    for k, at in enumerate(ndimage.find_objects(lab), 1):
        m = lab[at] == k
        size, (rows, cols) = m.sum() * CELL**2, m.shape
        l, w, full = cols * CELL, rows * CELL, m.mean()
        if not (0.5 < size < 5 and 1.0 <= w <= 4 and 0.5 <= l <= 3 and 0.3 < full < 0.8):
            continue
        # the front stands highest, so the shadow widens downhill; chimneys throw even ones
        if m[rows // 2 :].sum() < 1.4 * m[: rows // 2].sum():
            continue
        # the body stands on the sunny side of its shadow, up to the lit cheek if there is one
        wide = 1.5
        edge = at[1].start if side > 0 else at[1].stop
        for step in range(round(3 / CELL), round(0.9 / CELL), -1):
            u = edge - step if side > 0 else edge + step - 1
            if 0 <= u < dark.shape[1] and lit[at[0], u].mean() > 0.4:
                wide = step * CELL
                break
        step = round(wide / CELL)
        start = at[1].start - step if side > 0 else at[1].stop
        if start < 0 or start + step > dark.shape[1]:
            continue
        body = (at[0], slice(start, start + step))
        if dark[body].mean() > 0.25:
            continue
        i, j = (at[0].start + at[0].stop) // 2, start + step // 2
        n = face_at(x[i, j], z[i, j])
        if n is not None:
            yield {"x": float(x[i, j]), "z": float(z[i, j]), "a": a, "l": wide, "w": w, "h": 1.4, "n": n, "full": float(full), "pitch": pitch, "photo": True, "keep": True, "over": -1.0, "step": 0.0, "seen": 1.0, "kind": DORMER}, (at, m)


def photo_pieces(group):
    """what the photo shows on one slope and the surface model does not"""
    faces = JOB["faces"]
    main = max(group, key=lambda n: faces[n][0].area)
    plane = faces[main][1]
    shape = shapely.union_all([faces[n][0].buffer(0.02) for n in group]) if len(group) > 1 else faces[main][0]
    pitch = math.hypot(plane[0], plane[1])
    face_at = lambda x, z: next((n for n in group if shapely.contains_xy(faces[n][0], x, z)), None)
    if shape.area < 6 or pitch > 2.6:
        return []
    a = math.atan2(plane[0], -plane[1]) if pitch > 0.12 else JOB["angle"][main]
    c, s = math.cos(a), math.sin(a)  # u along the contour, v across it
    ring = shapely.get_coordinates(shape)
    u0, u1, v0, v1 = rect(ring @ (c, s), ring @ (-s, c))
    u, v = np.meshgrid(np.arange(u0, u1, CELL), np.arange(v0, v1, CELL))
    x, z = u * c - v * s, u * s + v * c
    on = shapely.contains_xy(shape.buffer(-0.25), x, z)
    if on.sum() < 200:
        return []
    img = ndimage.uniform_filter(JOB["survey"].photo(x, z), (3, 3, 1))
    light = img.mean(-1)
    base = np.stack([np.where(on, img[..., k], np.median(img[on][:, k])) for k in range(3)], -1)
    # the covering: the median of the wider neighbourhood, taken on every fourth cell
    small = base[::4, ::4]
    back = np.stack([ndimage.zoom(ndimage.median_filter(small[..., k], 13, mode="nearest"), 4, order=1)[: on.shape[0], : on.shape[1]] for k in range(3)], -1)
    back = np.pad(back, [(0, on.shape[0] - back.shape[0]), (0, on.shape[1] - back.shape[1]), (0, 0)], mode="edge")
    ground = back.mean(-1)
    grid = JOB["grid"]
    i, j = ((z - grid.z0) * K).astype(int).clip(0, grid.shape[0] - 1), ((x - grid.x0) * K).astype(int).clip(0, grid.shape[1] - 1)
    free = on & (ground > 62)
    dim = JOB["shaded"][i, j]
    delta = (img - back) / (ground + 15)[..., None]
    lighter, darker, other = delta.min(-1) > 0.17, (delta.max(-1) < -0.2) & ~dim, (np.abs(delta).max(-1) > 0.24) & ~(dim & (light < ground))
    stretch = math.hypot(1, pitch)
    out = []
    for p, (at, m) in cast_dormers(free & ~dim & (light < 0.66 * ground), free & lighter, x, z, a, plane, face_at):
        p["rgb"] = np.median(back[at][m], 0).tolist()
        shadow_seen(p)
        free &= ~shapely.contains_xy(with_shadow(p, 0.3), x, z)
        free[at] &= ~m
        out.append(p)
    seen_here = []
    for mask in (lighter, other, darker):
        mask = ndimage.binary_opening(ndimage.binary_fill_holes(ndimage.binary_closing(mask & free, iterations=1)), iterations=1)
        lab, _ = ndimage.label(mask)
        for k, at in enumerate(ndimage.find_objects(lab), 1):
            m = lab[at] == k
            # rows and columns that are mostly filled: streaks at the rim do not count
            rows, cols = np.nonzero(m.mean(1) > 0.5)[0], np.nonzero(m.mean(0) > 0.5)[0]
            if len(rows) < 3 or len(cols) < 3:
                continue
            core = m[rows[0] : rows[-1] + 1, cols[0] : cols[-1] + 1]
            l, w, full = core.shape[1] * CELL, core.shape[0] * CELL, float(core.mean())
            if full < 0.6 or l * w * stretch < 0.25 or min(l, w * stretch) < 0.37 or m.sum() > 1.5 * core.sum():
                continue
            inside = (slice(at[0].start + rows[0], at[0].start + rows[-1] + 1), slice(at[1].start + cols[0], at[1].start + cols[-1] + 1))
            uu, vv = u0 + (inside[1].start + inside[1].stop) / 2 * CELL, v0 + (inside[0].start + inside[0].stop) / 2 * CELL
            # the smoothing eats the rim, and only strong contrast vouches for the small ones
            strong = float(np.abs(delta[inside]).max(-1).mean())
            if min(l, w * stretch) < 0.5 and strong < 0.4:
                continue
            l, w = l + 0.15, w + 0.15 / stretch
            n = face_at(uu * c - vv * s, uu * s + vv * c)
            if n is None:
                continue
            rgb, was = np.median(img[inside].reshape(-1, 3), 0), np.median(back[inside].reshape(-1, 3), 0)
            p = {"x": uu * c - vv * s, "z": uu * s + vv * c, "a": a, "l": l, "w": w, "h": 1.0, "n": n, "full": full, "pitch": pitch, "rgb": rgb.tolist(), "photo": True, "keep": True, "over": -1.0, "step": 0.0}
            p["seen"] = seen = shadow_seen(p)
            if full < 0.75 and not (pitch > 0.35 and l > 1.4 and seen is not None and seen > 0.7):
                continue
            p["loose"] = float(m.sum() / core.sum())
            p["kind"] = kind = photo_kind(p, rgb, was, w * stretch, seen)
            if kind in (DORMER, CHIMNEY, PLANT):
                p["h"] = 1.1 if kind == PLANT else 1.4
            if kind is not None:
                seen_here.append(((kind in (DORMER, CHIMNEY, PLANT)), l * w * full**2, p))
    # raised things first, for the sake of their shadows; then the larger before its parts
    for up, _, p in sorted(seen_here, key=lambda t: t[:2], reverse=True):
        zone = shapely.contains_xy(outline_of(p), x, z)
        if (zone & ~free).sum() > 0.25 * zone.sum():
            continue
        free &= ~shapely.contains_xy(with_shadow(p, 0.3) if up else outline_of(p, 0.2), x, z)
        out.append(p)
    return out


def side_by_side(found, settled):
    """the settled chimneys and dormers, and what else the rules keep that does not lie on them or in their shadow"""
    out = []
    for p, kind in settled:
        l, w = p["l"], p["w"]
        # the 0.5 m raster widens everything by about half a metre; `verify` took that off some
        slim = "photo" in p or p.get("keep") is not False and p["kind"] in (CHIMNEY, PLANT, HOUSING, GREEN)
        if kind == CHIMNEY and not slim:
            l, w = max(l - 0.45, 0.6), max(w - 0.45, 0.5)
        elif kind == DORMER:
            l, w = (max(l, 1.2), w) if "photo" in p else (l + 0.45 * slim, w + 0.45 * slim)
        p = {**p, "kind": kind, "l": l, "w": w, "keep": True}
        p.setdefault("rgb", colour(outline_of(p, -0.1 if w > 0.7 else 0)).tolist())
        out.append(p)
    others = [p for p in found if p["kind"] not in (None, CHIMNEY, DORMER) and p["keep"] is not False]
    for photo, zone in ((False, lambda p: outline_of(p)), (True, lambda p: with_shadow(p, 0.35))):
        some = [p for p in others if ("photo" in p) == photo]
        shapes = [outline_of(p) for p in some]
        over = np.zeros(len(some))
        i, j = shapely.STRtree(zones := [zone(p) for p in out]).query(shapes, predicate="intersects")
        np.maximum.at(over, i, [shapes[a].intersection(zones[b]).area / shapes[a].area for a, b in zip(i, j)])
        out += [p for p, o in zip(some, over) if o < 0.25]
    return out


def place_pieces(recs, found, settled):
    """gives each record its `pieces`, standing on the roof as drawn, and `guess`: neither source shows its roof; returns the counts"""
    faces, planes, who, grid, survey = (JOB[k] for k in ("faces", "planes", "who", "grid", "survey"))
    for r in recs:
        r["pieces"] = []
    unseen, area = np.zeros(len(recs)), np.zeros(len(recs))
    for (shape, *_), q, i in zip(faces, planes, who):
        area[i] += shape.area
        if q is None:
            rows, cols, m, x, z = grid.cut(shape)
            if m.any():
                rgb = np.median(survey.photo(x[m], z[m]), 0)
                unseen[i] += shape.area * bool(rgb.mean() < 62 or leafy(rgb))
    for r, u, a in zip(recs, unseen, area):
        r["guess"] = bool(u > 0.6 * a > 0)
    counts = {"laser": [0] * len(NAMES), "photo": [0] * len(NAMES), "unverified": 0, "guess": [r["key"] for r in recs if r["guess"]]}
    for p in side_by_side(found, settled):
        plane, zero = faces[p["n"]][1:]
        a, l, w, x, z, slope = p["a"], p["l"], p["w"], p["x"], p["z"], [0, 0]
        base = float(height(plane, x, z))
        h = p["h"] if "photo" in p else float(np.clip(p["top"] - zero - base, 0.6, p["h"] + 1))
        if p["kind"] == DORMER and p["pitch"] > 0.3:
            down = -np.array(plane[:2]) / math.hypot(*plane[:2])
            a = math.atan2(-down[0], down[1])
            c, s = math.cos(p["a"]), math.sin(p["a"])
            l, w = (abs(l * (c * e[0] + s * e[1])) + abs(w * (c * e[1] - s * e[0])) for e in ((math.cos(a), math.sin(a)), down))
            if "photo" not in p:
                l, w = max(l - 0.4, 1.0), max(w - 0.3, 0.6)
            # front wall at the lower end, sides back to where the slope reaches the top
            front = np.array([x, z]) + down * w / 2
            pitch = math.hypot(*plane[:2])
            h = min(h + pitch * w / 2, 3.4) if "photo" not in p else 1.5
            w = max(w, min(h / pitch, 6))
            x, z = front - down * w / 2
            base = float(height(plane, *front))
        elif p["kind"] in (WINDOW, SOLAR):
            h, slope = 0.12, plane[:2]
        recs[p["rec"]]["pieces"].append({"kind": p["kind"], "x": x, "z": z, "a": a, "l": l, "w": w, "h": h, "y": base, "slope": slope, "rgb": p["rgb"]})
        counts["photo" if "photo" in p else "laser"][p["kind"]] += 1
        counts["unverified"] += p["keep"] is None
    return counts


def outline_of(p, grow=0.0):
    c, s = math.cos(p["a"]), math.sin(p["a"])
    l, w = p["l"] / 2 + grow, p["w"] / 2 + grow
    return Polygon([(p["x"] + u * c - v * s, p["z"] + u * s + v * c) for u, v in ((-l, -w), (l, -w), (l, w), (-l, w))])
