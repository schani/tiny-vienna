"""The clean outer edge of the model along the rivers. outer.py <checkout>
Reads what b4.py leaves (cap: ragged strip of ground beyond the map, side: its cut) and writes in their place
  cap    the ground between the river's bank and a calm line round it: rings, x, z, y
  outer  that line, from the outline of the map and back to it: x, z, upper edge, upper edge of the ledge
  ends   where the river itself is cut: x, z, surface, ground or bed below it
scripts/ramps.py joins the lines with the outline for the base of the map, water/section.ts draws the cuts."""
import json
import sys

import numpy as np
import shapely
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polygonize, unary_union

ROOT = sys.argv[1]
HERE = f"{ROOT}/src/geometry/landmarks"
OUT = Polygon(json.load(open(f"{ROOT}/src/outline.json")))
# where the Stadtparksteg ends: bridge and pavement are level there, but the app's coarse ground dips to the river
STEG, RISE, ROUND = (784.1, 247.1), 1.4, 20.0
PAD = 2.2  # ground beyond the bank
LEDGE = 1.5  # the ledge of the base below the upper edge, as in ground.ts
STREET = -0.02
# canal: the two lines it is cut along, from the city's side to the far bank
CUTS = [((-18.7, -1399.0), (48.0, -1473.0)), ((1118.0, -604.0), (1118.0, -745.0))]


def undo(v, k):
    a = np.array(v, float)
    return np.stack([np.cumsum(a[i::k]) for i in range(k)], 1) / 100


def delta(pts):
    q = np.round(np.asarray(pts, float) * 100).astype(int)
    return np.diff(q, axis=0, prepend=np.zeros((1, q.shape[1]), int)).ravel().tolist()


polys = lambda g: [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area > 0.05]
ring3 = lambda r: undo(r, 3)


def along(line, step):
    """places, directions and way along a line"""
    l = LineString(line)
    s = np.linspace(0, l.length, max(2, round(l.length / step)) + 1)
    p = np.array([l.interpolate(v).coords[0] for v in s])
    return s, p


def reach(p, n, things, far=170.0):
    """how far `things` go from each place in the direction n"""
    out = np.full(len(p), np.nan)
    for i, (a, d) in enumerate(zip(p, n)):
        g = LineString([a, a + d * far]).intersection(things)
        if not g.is_empty:
            out[i] = max((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1] for part in getattr(g, "geoms", [g]) for q in part.coords)
    return out


def calm(d, step, wide, soft):
    """nowhere less than d, without its steps"""
    return gaussian_filter1d(maximum_filter1d(d, 2 * round(wide / step) + 1, mode="nearest"), soft / step, truncate=wide / soft, mode="nearest")


def meet(a, b, c, d):
    """where the straight lines ab and cd cross"""
    a, b, c, d = (np.array(q, float) for q in (a, b, c, d))
    m = np.stack([b - a, c - d], 1)
    return a + (b - a) * np.linalg.solve(m, c - a)[0]


def deck_at(d, x, z):
    a = ((x - d["o"][0]) * d["u"][0] + (z - d["o"][1]) * d["u"][1]) / 30
    b = (-(x - d["o"][0]) * d["u"][1] + (z - d["o"][1]) * d["u"][0]) / 30
    c = d["co"]
    return c[0] + c[1] * a + c[2] * a * a + c[3] * a**3 + c[4] * b + c[5] * a * b + c[6] * b * b


def surface(plan, a, b, water):
    """height of ground and water along a cut: x, z, surface, ground below; what is clipped there has its corners on the line"""
    a, b = np.array(a), np.array(b)
    long = np.hypot(*(b - a))
    u = (b - a) / long
    v = np.array([-u[1], u[0]])
    bits = []  # from, to, heights, rank
    def edge(r, rank):
        t, off = (r[:, :2] - a) @ u, (r[:, :2] - a) @ v
        for i in range(len(r)):
            j = (i + 1) % len(r)
            if abs(off[i]) < 0.09 and abs(off[j]) < 0.09 and abs(t[i] - t[j]) > 0.02:
                p, q = sorted((i, j), key=lambda k: t[k])
                bits.append((t[p], t[q], r[p, 2], r[q, 2], rank))
    for _, *rings in plan["floors"]:
        edge(ring3(rings[0]), 1)
    for _, _, ring, _ in plan["walls"]:
        edge(ring3(ring), 2)
    s = np.unique(np.round(np.concatenate([np.arange(0, long, 1.0), *[[p - 0.01, p + 0.01, q - 0.01, q + 0.01] for p, q, *_ in bits]]), 2))
    s = s[(s >= 0) & (s <= long)]
    out = []
    wet = unary_union([Polygon(undo(w[0], 2), [undo(h, 2) for h in w[1:]]).buffer(0.02) for w in plan["water"]])
    for t in s:
        over = [(rank, y0 + (y1 - y0) * (t - p) / (q - p)) for p, q, y0, y1, rank in bits if p <= t <= q]
        x, z = a + u * t
        if over:
            y = max(over)[1]
            out.append([t, x, z, y, y])
        elif wet.distance(Point(x, z)) < 0.15:
            y = water(x, z)
            out.append([t, x, z, y, None])
    return u, long, np.array(out, object)


def canal(plan):
    axis = np.array(plan["axis"], float)
    region = Polygon(undo(plan["region"], 2)).buffer(0)
    decks = [(d, unary_union([Polygon(undo(r, 2)).buffer(0) for _, _, r in d["parts"]])) for d in plan["decks"]]
    walls = unary_union([Polygon(ring3(w[2])[:, :2]).buffer(0) for w in plan["walls"] if len(w[2]) > 8])
    level = np.array(plan["level"])
    def water(x, z):
        return level[np.argmin(np.hypot(*(axis - (x, z)).T))]
    # the far bank, from a line down the middle of the river
    e0, e1 = axis[0] - (axis[1] - axis[0]) * 3, axis[-1] + (axis[-1] - axis[-2]) * 3
    s, p = along([e0, *axis, e1], 2.0)
    p = gaussian_filter1d(p, 12, axis=0, mode="nearest")
    t = np.gradient(p, axis=0)
    t /= np.hypot(*t.T)[:, None]
    n = np.stack([t[:, 1], -t[:, 0]], 1)
    d = reach(p, n, unary_union([region, walls, *[g for _, g in decks]]))
    ok = np.flatnonzero(~np.isnan(d))
    # beyond the cuts the bank goes straight on
    ok = ok[(ok > ok[0]) & (ok < ok[-1])]
    d = np.interp(np.arange(len(d)), ok, d[ok])
    far = p + n * (calm(d, 2.0, 14, 7) + PAD)[:, None]
    # heights of the far bank as they were surveyed at the old edge
    old = np.concatenate([ring3(r) for r in plan["side"]])
    tree = cKDTree(p)
    beyond = old[(tree.query(old[:, :2])[0] < 170) & (((old[:, :2] - p[tree.query(old[:, :2])[1]]) * n[tree.query(old[:, :2])[1]]).sum(1) > 25) & (old[:, 2] > -3.2)]
    at = tree.query(beyond[:, :2])[1]
    sums, count = np.zeros(len(p)), np.zeros(len(p))
    np.add.at(sums, at, beyond[:, 2]), np.add.at(count, at, 1)
    high = gaussian_filter1d(sums, 5) / np.maximum(gaussian_filter1d(count, 5), 1e-9)
    known = np.flatnonzero(gaussian_filter1d(count, 5) > 0.02)
    high = np.interp(np.arange(len(p)), known, high[known])
    top = lambda q: float(np.interp(tree.query(q)[1], np.arange(len(p)), high))
    line = LineString(far)
    cut = [LineString([np.array(a) - (np.array(b) - a) * 0.3, np.array(b) + (np.array(b) - a) * 0.3]) for a, b in CUTS]
    corner = [np.array(line.intersection(c).coords[0]) for c in cut]
    lo, hi = (line.project(Point(c)) for c in corner)
    middle = [np.array(line.interpolate(v).coords[0]) for v in np.linspace(lo, hi, round((hi - lo) / 4) + 1)[1:-1]]
    # towards the city: along the bridge in the north, to the corner of the outline at the mouth of the Wien
    north, k = np.array([-27.0, -1389.8]), np.array(CUTS[0][1]) - CUTS[0][0]
    north = np.array(CUTS[0][0]) + k * ((north - CUTS[0][0]) @ k) / (k @ k)
    across = np.array([-k[1], k[0]]) / np.hypot(*k)
    land = LineString([north, north + across * 60]).intersection(LineString(OUT.exterior.coords))
    land = np.array(getattr(land, "geoms", [land])[0].coords[0])
    south = np.array(min((q for q in OUT.exterior.coords), key=lambda q: np.hypot(q[0] - 1112.7, q[1] + 591)))
    mouth = np.array(CUTS[1][0])
    ends = []
    for (a, _), near, end in zip(CUTS, (north, mouth), corner):
        u, long, q = surface(plan, near, end, water)
        ends.append((near, end, u, long, q))
    return region, decks, dict(land=land, north=north, corner=corner, middle=middle, mouth=mouth, south=south, top=top, ends=ends)


def bed(q):
    """the bed under the water"""
    t = q[:, 0].astype(float)
    wet = np.array([v is None for v in q[:, 4]])
    a, b = t[wet].min(), t[wet].max()
    for i in np.flatnonzero(wet):
        k = min(1, min(t[i] - a, b - t[i]) / 9)
        q[i, 4] = q[i, 3] - 1.1 - 1.7 * k * (2 - k)
    return q


def trim(plan):
    """what the survey has a little beyond the northern cut goes back to it, or goes"""
    a, b = (np.array(q) for q in CUTS[0])
    u = (b - a) / np.hypot(*(b - a))
    v = np.array([u[1], -u[0]])
    gone = 0
    def back(flat, k):
        nonlocal gone
        r = undo(flat, k)
        off = (r[:, :2] - a) @ v
        if off.max() < 0.02 or off.max() > 4:
            return flat
        if off.min() > -0.12:
            gone += 1
            return None
        r[:, :2] -= np.maximum(off, 0)[:, None] * v
        return delta(r)
    plan["floors"] = [f for f in plan["floors"] if not (Polygon(undo(f[1], 3)[:, :2]).buffer(-0.6).is_empty and ((undo(f[1], 3)[:, :2] - a) @ v).max() > 1 and ((undo(f[1], 3)[:, :2] - a) @ v).max() < 4)]
    for f in plan["floors"]:
        f[1] = back(f[1], 3) or f[1]
    for key in ("walls", "rails"):
        for w in plan[key]:
            w[2] = back(w[2], 3)
        plan[key] = [w for w in plan[key] if w[2]]
    plan["face"] = [r for r in (back(r, 3) for r in plan["face"]) if r]
    plan["region"] = back(plan["region"], 2)
    print("beyond the northern cut:", gone, "pieces gone")


def profile(near, far, q, y0, y1):
    """rows of a cut from bank to bank: x, z, surface, below; whether the row lies between the walls"""
    long = np.hypot(*(far - near))
    u = (far - near) / long
    rows = [(0.0, y0, y0)]
    if q[0, 0] > 0.05:
        rows.append((float(q[0, 0]) - 0.02, y0, y0))
    rows += [tuple(float(v) for v in r[[0, 3, 4]]) for r in q]
    if q[-1, 0] < long - 0.05:
        rows += [(float(q[-1, 0]) + 0.02, y1, y1), (long, y1, y1)]
    # only what bends
    keep = [0]
    for i in range(1, len(rows) - 1):
        a, b = rows[keep[-1]], rows[i + 1]
        bend = max(abs(a[k] + (b[k] - a[k]) * (rows[j][0] - a[0]) / (b[0] - a[0] + 1e-9) - rows[j][k]) for k in (1, 2) for j in range(keep[-1] + 1, i + 1))
        if bend > 0.03 or rows[i][0] - a[0] > 6:
            keep.append(i)
    rows = [rows[i] for i in [*keep, len(rows) - 1]]
    low = [y < -4 for _, _, y in rows]
    first, last = low.index(True), len(low) - 1 - low[::-1].index(True)
    return [(*(near + u * t), y, b, first <= i <= last) for i, (t, y, b) in enumerate(rows)]


def rooted(q):
    """a place near by within the outline: a line has to cross it to cut something off"""
    return max(Point(q).buffer(0.5).exterior.coords, key=lambda c: OUT.exterior.distance(Point(c)) * (1 if OUT.contains(Point(c)) else -1))


def lifted(x, z):
    k = min(1.0, np.hypot(x - STEG[0], z - STEG[1]) / ROUND)
    return RISE * (1 - k * k * (3 - 2 * k))


def fill(plan, line, region, decks, high):
    """ground between the river, the outline and the new line; `high`: x, z, height along that line"""
    faces = [p for p in polygonize(unary_union([OUT.exterior, LineString([rooted(line[0]), *line, rooted(line[-1])])])) if p.area > 1 and not OUT.contains(p.representative_point())]
    deck = unary_union([g for _, g in decks])
    free = unary_union(faces).difference(unary_union([region, deck])).buffer(-0.04).buffer(0.08, join_style="mitre")
    old = np.concatenate([ring3(r) for c in plan["cap"] for r in c])
    old = old[np.abs(shapely.distance(shapely.points(old[:, :2]), region.boundary)) < 0.3]
    near, edge = cKDTree(old[:, :2]), LineString(line)
    way = np.array([edge.project(Point(q)) for q in high[:, :2]])
    order = np.argsort(way)
    out = []
    for p in polys(free):
        if p.area < 1.5 or p.buffer(-0.12).is_empty:
            continue
        rings = []
        for r in (p.exterior, *p.interiors):
            xz = np.array(r.simplify(0.04).segmentize(4).coords)[:-1]
            y = []
            for x, z in xz:
                at = Point(x, z)
                over = [d for d, g in decks if g.distance(at) < 0.3]
                if edge.distance(at) < 0.12:
                    y.append(np.interp(edge.project(at), way[order], high[order, 2]))
                elif over:
                    y.append(deck_at(over[0], x, z))
                elif OUT.distance(at) < 0.12:
                    y.append(0.0)
                else:
                    y.append(np.clip(old[near.query((x, z))[1], 2], -9, 0.6))
            if len(ways := np.hypot(*(xz - STEG).T)) and ways.min() < ROUND:
                y = [max(v, lifted(*q)) if v > -1.9 else v for v, q in zip(y, xz)]
            rings.append(np.column_stack([xz, y]))
        out.append([delta(r) for r in rings])
    return faces, out


def wien(plan):
    """the right bank: a long shallow bow over all that lies beyond the outline"""
    o = np.array(OUT.exterior.coords[:-1])
    if OUT.exterior.is_ccw:
        o = o[::-1]
    i, j = (int(np.argmin(np.hypot(*(o - q).T))) for q in ((646.6, 432.3), (1075.3, -328.4)))
    o = np.roll(o, 3 - min(i, j), axis=0)
    path = o[2:5 + abs(i - j)]
    s, p = along(path, 1.0)
    t = np.gradient(gaussian_filter1d(p, 10, axis=0, mode="nearest"), axis=0)
    t /= np.hypot(*t.T)[:, None]
    n = np.stack([t[:, 1], -t[:, 0]], 1)
    if OUT.contains(Point(p[60] + n[60])):
        n = -n
    region = Polygon(undo(plan["region"], 2)).buffer(0)
    things = unary_union([region, *[Polygon(ring3(c[0])[:, :2]).buffer(0) for c in plan["cap"]], *[Polygon(ring3(w[2])[:, :2]).buffer(0) for w in plan["walls"] if len(w[2]) > 8]]).difference(OUT.buffer(0.1))
    d = np.nan_to_num(reach(p, n, things, 40), nan=0)
    d = calm(d, 1.0, 22, 11)
    d = d * (1 + 0.3 / np.maximum(d, 1))
    on = np.flatnonzero(d > 0.05)
    lines = []
    for run in np.split(on, np.flatnonzero(np.diff(on) > 1) + 1):
        q = p[run] + n[run] * (d[run] - 0.05)[:, None]
        q = gaussian_filter1d(np.vstack([p[run[0] - 1], q, p[run[-1] + 1]]), 7, axis=0, mode="nearest")
        # from the outline to the outline
        q[0], q[-1] = p[run[0] - 1], p[run[-1] + 1]
        print("bow", np.round(q[0]), np.round(q[-1]), "%.1f m beyond" % d[run].max())
        lines.append(np.array(LineString(q).simplify(0.02).segmentize(5).coords))
    decks = [(e, unary_union([Polygon(undo(r, 2)).buffer(0) for _, _, r in e["parts"]])) for e in plan["decks"]]
    return region, decks, lines


if __name__ == "__main__":
    for key in ("donaukanal", "wienfluss"):
        path = f"{HERE}/{key}/plan.json"
        plan = json.load(open(path, encoding="utf-8"))
        if "outer" in plan:
            print(key, "has its outer edge")
            continue
        ends, outer, caps = [], [], []
        if key == "donaukanal":
            trim(plan)
            region, decks, c = canal(plan)
            cuts = []
            for (a, b, _, _, q), y0 in zip(c["ends"], (STREET, None)):
                q = bed(q)
                cuts.append(profile(a, b, q, float(q[0, 3]) if y0 is None else y0, c["top"](b)))
            # up from the quay to the corner of the outline
            y = cuts[1][0][3]
            slope = [(*(c["south"] + (c["mouth"] - c["south"]) * k), h, h, True) for k, h in ((0, STREET), (0.02, -2.6), (0.35, -3.6), (0.6, -5.2), (0.78, y))]
            cuts[1] = slope + cuts[1]
            rows = [(*c["land"], STREET, STREET - LEDGE)]
            def add(cut):
                deep = min(r[3] for r in cut) - LEDGE
                for i, (x, z, _, below, low) in enumerate(cut):
                    before = i and cut[i - 1][4]
                    if low and not before:
                        rows.append((x, z, below, (cut[i - 1][3] if i else below) - LEDGE))
                    rows.append((x, z, below, deep if low else below - LEDGE))
                    if low and (i + 1 == len(cut) or not cut[i + 1][4]):
                        rows.append((x, z, below, (cut[i + 1][3] if i + 1 < len(cut) else below) - LEDGE))
            add(cuts[0])
            rows += [(*q, c["top"](q), c["top"](q) - LEDGE) for q in c["middle"]]
            add(cuts[1][::-1])
            rows[-1] = (*rows[-1][:2], STREET, STREET - LEDGE)
            rows = np.array(rows)
            ends = [[r[:4] for r in cut] for cut in cuts]
            line = rows[:, :2]
            line = line[np.r_[True, np.hypot(*np.diff(line, axis=0).T) > 1e-6]]
            # the far bank's ground meets the cut at its own height
            top = np.array([r for r in rows if r[2] > -4])[:, :3]
            faces, caps = fill(plan, line, region, decks, top)
            outer = [rows]
        else:
            region, decks, lines = wien(plan)
            for q in lines:
                top = np.array([max(STREET, lifted(*v)) for v in q])
                rows = np.column_stack([q, top, top - LEDGE])
                faces, more = fill(plan, q, region, decks, rows[:, :3])
                caps += more
                outer.append(rows)
        print(key, "cap", len(plan["cap"]), "->", len(caps), "side", sum(len(r) // 3 for r in plan["side"]), "points -> outer", sum(len(r) for r in outer), "ends", [len(e) for e in ends])
        plan["cap"], plan["outer"], plan["ends"] = caps, [delta(r) for r in outer], [delta(e) for e in ends]
        del plan["side"]
        with open(path, "w", encoding="utf-8") as f:
            json.dump(plan, f, ensure_ascii=False, separators=(",", ":"))
