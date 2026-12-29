"""
What a candidate of roof_pieces.py looks like, in numbers for the trees of roof_learn.py: photo and surface model on and
around its box, its own pale or shaded shape, and its lookalikes in a row along the eaves. Also adds the candidates that only
the photo shows as compact bodies or compact shadows.
"""
import math
from multiprocessing import get_context

import numpy as np
import shapely
from scipy import ndimage

import outline
from roof_check import K, height, polys
from roof_pieces import AWAY, CHIMNEY, DORMER, JOB, outline_of, shadow_seen

C = 0.125  # metres per pixel in the search for bodies and shadows
N, STEP = 24, 0.25  # pixels and metres per pixel of a patch


def prepare(recs):
    """the street edge, the rims of the blocks and the faces of each building"""
    built = shapely.union_all([r["shape"].buffer(0.05) for r in recs if r["h"] > 5])
    street = max(polys(built.envelope.buffer(5).difference(built).buffer(-1.2)), key=lambda p: p.area).buffer(1.4).simplify(0.1)
    edges = shapely.boundary(built)
    of = [[] for _ in recs]
    for n, i in enumerate(JOB["who"]):
        of[i].append(n)
    shapely.prepare(street)
    JOB.update(recs=recs, of=of, street=street, rim=[None if r["hero"] else edges.intersection(r["shape"].envelope.buffer(4)) for r in recs])


def plane_of(n):
    """the face's plane in the surface model, else as drawn"""
    if JOB["planes"][n] is not None:
        return JOB["planes"][n]
    _, plane, zero = JOB["faces"][n]
    return plane + np.array([0, 0, zero])


def raised(q, x, z):
    """metres of the surface model over a plane"""
    g = JOB["grid"]
    i, j = ((z - g.z0) * K).astype(int).clip(0, g.shape[0] - 1), ((x - g.x0) * K).astype(int).clip(0, g.shape[1] - 1)
    return JOB["laser"][i, j] - height(q, x, z)


def tall(p):
    """height of the box in the surface model"""
    x, z = np.meshgrid(*(p[k] + np.arange(-p["l"] / 2, p["l"] / 2 + 0.1, 0.2) for k in "xz"))
    on = shapely.contains_xy(outline_of(p), x, z)
    return np.percentile(raised(plane_of(p["n"]), x[on], z[on]), 90) if on.any() else 0.0


# --- candidates of the photo alone ---


def disk(r):
    k = int(r / C)
    y, x = np.mgrid[-k : k + 1, -k : k + 1]
    return x * x + y * y <= k * k


def rect_of(i, j, x0, z0):
    """(x, z, angle, length, width) of the tightest box around pixels"""
    r = shapely.MultiPoint(np.stack([x0 + j * C, z0 + i * C], 1)).minimum_rotated_rectangle
    if r.geom_type != "Polygon":
        return None
    c = np.array(r.exterior.coords)[:4]
    e1, e2 = c[1] - c[0], c[2] - c[1]
    l, w, a = np.hypot(*e1) + C, np.hypot(*e2) + C, math.atan2(e1[1], e1[0])
    if w > l:
        l, w, a = w, l, a + math.pi / 2
    return *c.mean(0), a, l, w


def bodies(k):
    """pale compact bodies and the makers of compact shadows on one building"""
    r, faces = JOB["recs"][k], JOB["of"][k]
    if not faces:
        return []
    shape = r["shape"].buffer(0.6)
    x0, z0, x1, z1 = shape.bounds
    x, z = np.meshgrid(np.arange(x0 - 2, x1 + 2, C), np.arange(z0 - 2, z1 + 2, C))
    x0, z0 = x[0, 0], z[0, 0]
    rgb, on = JOB["survey"].photo(x, z), shapely.contains_xy(shape, x, z)
    light, least = ndimage.uniform_filter(rgb.mean(-1), 3), ndimage.uniform_filter(rgb.min(-1), 3)
    back = ndimage.zoom(ndimage.median_filter(light[::4, ::4], 11), 4, order=1)
    back = np.pad(back, [(0, max(0, n - m)) for n, m in zip(light.shape, back.shape)], mode="edge")[: light.shape[0], : light.shape[1]] + 15
    out = []

    def add(x_, z_, a, l, w, full, source):
        pt = shapely.Point(x_, z_)
        n = min(faces, key=lambda n: JOB["faces"][n][0].distance(pt))
        if JOB["faces"][n][0].distance(pt) > 0.8:
            return
        q = JOB["faces"][n][1]
        p = {"x": float(x_), "z": float(z_), "a": float(a), "l": float(l), "w": float(w), "h": 1.4, "n": n, "full": float(full), "pitch": math.hypot(q[0], q[1])}
        out.append({**p, "photo": True, "keep": True, "over": -1.0, "step": 0.0, "kind": None, "rec": k, "blob": source})

    for channel in (light, least):
        low = ndimage.minimum_filter(channel, footprint=disk(1.0), mode="nearest")
        hat = (channel - ndimage.maximum_filter(low, footprint=disk(1.0), mode="nearest")) / back
        for th in (0.18, 0.35, 0.6):
            lab, _ = ndimage.label((hat > th) & on)
            for q, at in enumerate(ndimage.find_objects(lab), 1):
                m = lab[at] == q
                area = m.sum() * C * C
                if not 0.25 < area < 14:
                    continue
                i, j = np.nonzero(m)
                box = rect_of(i + at[0].start, j + at[1].start, x0, z0)
                if box is None or not 0.35 <= box[4] <= 3.2 or box[3] > 9 or area / (box[3] * box[4]) < 0.5:
                    continue
                add(*box, area / (box[3] * box[4]), 1)
    high = ndimage.maximum_filter(light, footprint=disk(1.5), mode="nearest")
    hat = (ndimage.minimum_filter(high, footprint=disk(1.5), mode="nearest") - light) / back
    angle = JOB["angle"][max(faces, key=lambda n: JOB["faces"][n][0].area)]
    for th in (0.3, 0.5):
        lab, _ = ndimage.label((hat > th) & on)
        for q, at in enumerate(ndimage.find_objects(lab), 1):
            m = lab[at] == q
            if not 0.35 < m.sum() * C * C < 10:
                continue
            i, j = np.nonzero(m)
            sx, sz = x0 + (j + at[1].start) * C, z0 + (i + at[0].start) * C
            # the sunny rim of the shadow: the nearest dark pixel in each strip along the sun's direction
            d, t = sx * AWAY[0] + sz * AWAY[1], sx * AWAY[1] - sz * AWAY[0]
            strip = np.round((t - t.min()) / C).astype(int)
            rim = np.full(strip.max() + 1, 9e9)
            np.minimum.at(rim, strip, d)
            near = d < rim[strip] + 0.2
            sx, sz = sx[near], sz[near]
            if len(sx) < 4:
                continue
            l, a = max((np.ptp(sx * math.cos(angle + e) + sz * math.sin(angle + e)), angle + e) for e in (0, math.pi / 2))
            if l <= 8:
                add(sx.mean() - AWAY[0] * 0.45, sz.mean() - AWAY[1] * 0.45, a, max(l, 0.7), 0.8, 1, 2)
    done = []
    for p in sorted(out, key=lambda p: -p["full"]):
        if not any(abs(p["x"] - q["x"]) < 0.25 and abs(p["z"] - q["z"]) < 0.25 and abs(p["l"] - q["l"]) < 0.4 and abs(p["w"] - q["w"]) < 0.3 for q in done):
            done.append(p)
    for p in done:
        p["seen"] = shadow_seen(p)
    return done


# --- one candidate ---


def describe(p):
    """photo and surface model on the box, around it by direction from the sun, and across its sides"""
    shape, q = JOB["faces"][p["n"]][0], plane_of(p["n"])
    pitch, a, l, w = math.hypot(q[0], q[1]), p["a"], p["l"], p["w"]
    if pitch > 0.12:
        # turned so that v runs downhill
        c, s, down = math.cos(a), math.sin(a), np.array([-q[0], -q[1]]) / pitch
        k = int(np.argmax([-s * down[0] + c * down[1], -c * down[0] - s * down[1], s * down[0] - c * down[1], c * down[0] + s * down[1]]))
        a += k * math.pi / 2
        if k % 2:
            l, w = w, l
    c, s, st = math.cos(a), math.sin(a), 0.14
    L, W = min(l, 7) / 2, min(w, 7) / 2
    u, v = np.meshgrid(np.arange(-L - 2, L + 2.01, st), np.arange(-W - 2, W + 2.01, st))
    x, z = p["x"] + u * c - v * s, p["z"] + u * s + v * c
    rgb = JOB["survey"].photo(x, z)
    light, up = rgb.mean(-1), np.clip(raised(q, x, z), -3, 4)
    du, dv = np.maximum(np.abs(u) - L, 0) * np.sign(u), np.maximum(np.abs(v) - W, 0) * np.sign(v)
    d = np.hypot(du, dv)
    inside, ring = d == 0, (d > 0.3) & (d < 1.6)
    own = ring & shapely.contains_xy(shape, x, z)
    own = own if own.sum() > 40 else ring
    level = max(np.percentile(light[own], 60), 15)
    t = np.clip(light / level, 0, 3)
    dx, dz = du * c - dv * s, du * s + dv * c
    sector = ((np.arctan2(dz, dx) - math.atan2(AWAY[1], AWAY[0]) + math.pi / 8) % (2 * math.pi) // (math.pi / 4)).astype(int)
    f = []
    for lo, hi in ((0.15, 0.9), (0.9, 1.9)):
        for k in range(8):
            m = (sector == k) & (d > lo) & (d <= hi)
            f += [np.median(t[m]), (t[m] < 0.68).mean(), np.median(up[m])] if m.any() else [1, 0, 0]
    for k in range(3):
        for r in range(3):
            m = inside & (u >= -L + 2 * L * k / 3) & (u <= -L + 2 * L * (k + 1) / 3) & (v >= -W + 2 * W * r / 3) & (v <= -W + 2 * W * (r + 1) / 3)
            f += [np.median(t[m]), np.median(up[m])] if m.any() else [1, 0]
    ti, ui, ci, co = t[inside], up[inside], np.median(rgb[inside], 0) / level, np.median(rgb[own], 0) / level
    f += [ti.mean(), ti.std(), np.percentile(ti, 10), np.percentile(ti, 90), (ti < 0.5).mean(), (ti > 1.25).mean(), *(ci - co), ci[0] - ci[2], co[0] - co[2], level]
    f += [ui.mean(), np.percentile(ui, 90), ui.sum() * st * st, ui.std(), np.median(up[own]), ui.mean() - np.median(up[own]), up[ring].max(), up[ring].min()]
    # how sharp the four sides are
    for image in (t, up):
        for e, half, side, other in ((u, L, 1, abs(v) < W), (u, L, -1, abs(v) < W), (v, W, 1, abs(u) < L), (v, W, -1, abs(u) < L)):
            near = (abs(e * side - half) < 0.35) & other
            m1, m2 = near & (e * side < half), near & (e * side > half)
            f.append(image[m1].mean() - image[m2].mean() if m1.any() and m2.any() else 0)
    pt, ends, here = shapely.Point(p["x"], p["z"]), height(q, *np.array(shape.exterior.coords).T), height(q, p["x"], p["z"])
    num = lambda k, e: e if p.get(k) is None else float(p[k])
    f += [l, w, l * w, max(l, w), min(l, w), p["h"], p["full"], pitch, p["over"], p["step"], num("rise", 1), num("run", 0), num("rough", 0), float("photo" in p)]
    f += [num("kind", -1), float(p.get("keep", False) is not False), num("seen", -1), num("near", -1), num("bright", 1), num("line", 0), num("loose", 0), num("blob", 0)]
    f += [(here - ends.min()) / max(pitch, 0.12), (ends.max() - here) / max(pitch, 0.12), shape.exterior.distance(pt), shape.area, JOB["rim"][p["rec"]].distance(pt), JOB["street"].distance(pt)]
    return np.nan_to_num(np.array(f, float), nan=0, posinf=9, neginf=-9)


def turned(p):
    """(plane, pitch, angle of the eaves)"""
    q = plane_of(p["n"])
    pitch = math.hypot(q[0], q[1])
    return q, pitch, math.atan2(-q[1], -q[0]) - math.pi / 2 if pitch > 0.12 else p["a"]


def patch(p):
    """light, height over the roof and tint in a square along the eaves; and how the sun, the slope and the light lie"""
    q, pitch, a = turned(p)
    c, s, g = math.cos(a), math.sin(a), (np.arange(N) - N / 2 + 0.5) * STEP
    u, v = np.meshgrid(g, g)
    x, z = p["x"] + u * c - v * s, p["z"] + u * s + v * c
    rgb = sum(JOB["survey"].photo(x + dx, z + dz) for dx in (-0.08, 0.08) for dz in (-0.08, 0.08)) / 4
    light = rgb.mean(-1)
    level, sun = max(np.percentile(light, 60), 15), math.atan2(AWAY[1], AWAY[0]) - a
    layers = [np.clip(light / level, 0, 2.5), np.clip(raised(q, x, z), -2, 3), np.clip((rgb[..., 0] - rgb[..., 2]) / level, -1, 2)]
    return np.concatenate([e.ravel() for e in layers]).astype("f4"), (math.cos(sun), math.sin(sun), pitch, level)


def look(p):
    return describe(p), *patch(p)


# --- a candidate among the others of its building ---


def alike(pieces, patches):
    """how well the best others in its row match its light, and which they are: [(index, correlation)]"""
    n = len(pieces)
    out, links = np.zeros((n, 8)), [[] for _ in range(n)]
    m, light = 2, patches[:, : N * N].reshape(n, N, N)
    moved = []
    for a in range(2 * m + 1):
        for b in range(2 * m + 1):
            e = light[:, a : a + N - 2 * m, b : b + N - 2 * m].reshape(n, -1)
            e = e - e.mean(1, keepdims=True)
            moved.append((e / (np.linalg.norm(e, axis=1, keepdims=True) + 0.16)).astype("f4"))
    core, angle, at = moved[len(moved) // 2], np.array([turned(p)[2] for p in pieces]), np.array([(p["x"], p["z"]) for p in pieces])
    d, c, s = at[None] - at[:, None], np.cos(angle)[:, None], np.sin(angle)[:, None]
    u, v = d[..., 0] * c + d[..., 1] * s, -d[..., 0] * s + d[..., 1] * c
    same = np.abs((angle[None] - angle[:, None] + math.pi) % (2 * math.pi) - math.pi) < 0.2
    i, j = np.nonzero(same & (np.abs(v) < 0.9) & (np.abs(u) > 1.6) & (np.abs(u) < 16))
    row, match = np.zeros((n, n), "f4"), np.full(len(i), -1.0, "f4")
    for q in range(0, len(i), 40000):
        part = slice(q, q + 40000)
        for e in moved:
            match[part] = np.maximum(match[part], np.einsum("ij,ij->i", core[i[part]], e[j[part]]))
    row[i, j] = match
    for i in range(n):
        pick = []
        for j in np.argsort(-row[i])[:12]:
            if row[i, j] < 0.3 or len(pick) == 5:
                break
            if all(abs(u[i, j] - u[i, h]) > 1.2 for h in pick):
                pick.append(j)
        r, off = [row[i, j] for j in pick] + [0] * 5, [u[i, j] for j in pick if row[i, j] > 0.5]
        even = any(a < b and (abs(a + b) < 0.5 or abs(2 * a - b) < 0.5 or abs(2 * b - a) < 0.5) for a in off for b in off)
        out[i] = [*r[:4], sum(e > 0.6 for e in r), even, min([abs(e) for e in off], default=20), r[0] + r[1] + r[2]]
        links[i] = [(int(j), float(row[i, j])) for j in pick]
    return out, links


def twins(pieces):
    """(outlines, pairs of candidates that overlap)"""
    shapes = [outline_of(p) for p in pieces]
    i, j = shapely.STRtree(shapes).query(shapes, predicate="intersects")
    return shapes, i[i != j], j[i != j]


def around(pieces, score):
    """the scores of overlapping candidates and of those along the contour, evenly spaced ones apart"""
    n, at, out = len(pieces), np.array([(p["x"], p["z"]) for p in pieces]), np.zeros((len(pieces), 14))
    _, a, b = twins(pieces)
    np.maximum.at(out[:, :2], a, score[b])
    over = set(zip(a.tolist(), b.tolist()))
    pts = shapely.points(at)
    near = [[] for _ in range(n)]
    for i, j in zip(*shapely.STRtree(pts).query(pts, predicate="dwithin", distance=14)):
        if i != j and (i, j) not in over:
            near[i].append(j)
    slope, area = np.array([plane_of(p["n"])[:2] for p in pieces]), np.array([p["l"] * p["w"] for p in pieces])
    pitch = np.hypot(*slope.T)
    for i in range(n):
        js = np.array(near[i], int)
        if not len(js):
            continue
        d = at[js] - at[i]
        if pitch[i] > 0.12:
            down = -slope[i] / pitch[i]
            along, same = np.array([-down[1], down[0]]), np.hypot(*(slope[js] - slope[i]).T) < 0.25
        else:
            along, same = np.array([math.cos(pieces[i]["a"]), math.sin(pieces[i]["a"])]), pitch[js] < 0.2
            down = np.array([-along[1], along[0]])
        u, v = d @ along, d @ down
        row, like = same & (abs(v) < 0.8) & (abs(u) > 1), np.abs(np.log(area[js] / area[i])) < 0.7
        for c in (CHIMNEY, DORMER):
            s = score[js, c] * row
            out[i, 2 + c], out[i, 4 + c] = np.sort(s)[::-1][:3].sum(), np.sort(s * like)[::-1][:3].sum()
            sure = np.nonzero(s > 0.25)[0]
            out[i, 6 + c] = max((min(s[q], s[r]) for q in sure for r in sure if q < r and (abs(u[q] + u[r]) < 0.6 or abs(2 * u[q] - u[r]) < 0.7 or abs(2 * u[r] - u[q]) < 0.7)), default=0)
        close = np.hypot(*d.T) < 4
        out[i, 8:] = [row.sum(), (row & like).sum(), *(score[js][close].max(0) if close.any() else (0, 0)), *score[js].sum(0)]
    return out


def of_row(score, links):
    """the scores of the lookalikes"""
    out = np.zeros((len(score), 6))
    for i, l in enumerate(links):
        if l:
            c = np.array([e for _, e in l])[:, None]
            s = score[[j for j, _ in l]] * c
            out[i] = [*s.max(0), *s.sum(0), *(s.sum(0) / c.sum())]
    return out


def study(found, ks):
    """(candidates, {features}) of the buildings `ks`: those among `found` and those of bodies"""
    with get_context("fork").Pool(outline.WORKERS) as pool:
        pieces = [p for p in found if p["rec"] in ks] + [p for part in pool.imap(bodies, sorted(ks), 4) for p in part]
    pieces.sort(key=lambda p: p["rec"])
    with get_context("fork").Pool(outline.WORKERS) as pool:
        seen = pool.map(look, pieces, 64)
        out = {"own": np.array([s[0] for s in seen], "f4"), "patch": np.array([s[1] for s in seen], "f4"), "sun": np.array([s[2] for s in seen], "f4")}
        out["cuts"] = cuts = np.flatnonzero(np.diff([-1, *(p["rec"] for p in pieces), -1]))
        spans = list(zip(cuts[:-1], cuts[1:]))
        rows = pool.starmap(alike, [(pieces[a:b], out["patch"][a:b]) for a, b in spans], 1)
    out["alike"] = np.vstack([r[0] for r in rows])
    out["links"] = [[(j + a, c) for j, c in l] for (a, _), r in zip(spans, rows) for l in r[1]]
    return pieces, out
