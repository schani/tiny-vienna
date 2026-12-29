#!/usr/bin/env python3
"""Ground surfaces outside the SIS street-surface layer (Hofburg, Heldenplatz, courtyards, plinth margin).

Needs numpy, pillow, shapely. Writes scripts/ogd/ground-fill.json, read by build_roads.py.

Sources (CC BY 4.0, Stadt Wien – data.wien.gv.at)
- Flächen-Mehrzweckkarte (FMZK) Verkehr 1/2 and Grün: wall-to-wall ground classes (Fahrbahn, Gehsteig,
  befestigte Fläche, Innenhof, Grünfläche, ...); FMZK Baukörpermodell: building footprints with heights.
  The bays of the outline come from the same data as shapefiles (build_fmzk_bays.py).
- Orthophoto 2025 (reference/streets/ortho/wide-z19.jpg): material of each paved polygon, classified with
  a nearest-neighbour model trained on SIS polygons of known material.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely.validation import make_valid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_roads import OGD_DIR, ROOT, P, geom_polys, load, load_osm  # noqa: E402
from outline import BAYS, CORE, SURFACE, load_ortho  # noqa: E402

Image.MAX_IMAGE_PIXELS = None
OUT = os.path.join(OGD_DIR, "ground-fill.json")

# Photo-checked materials that override the orthophoto model (reference/streets/<slug>/*.jpg):
# Heldenplatz paved areas (OSM parking area + 100 m: both monument sides, the Burgtor forecourts and
# the Burggarten terrace; same orthophoto tone everywhere) are one smooth pale grey-beige surface
# (heldenplatz/1.jpg, 2.jpg, 3.jpg, burggarten/1.jpg);
# In der Burg is paved with large pale granite slabs, not setts (in-der-burg/1.jpg, 2.jpg, 3.jpg);
# the ground around the Joseph II monument is large slabs up to its steps (josefsplatz/3.jpg).
HELDENPLATZ_WAY = "264828970"
IN_DER_BURG = (-350.0, -150.0, 60.0)
JOSEPH_II = (-208.4, -38.5, 12.0)

# FMZK layer -> (SIS-like type, default material); earlier entries win where polygons overlap
CLASSES = [
    ("Denkmal", "GG", "GP"),
    ("Stiege", "FZ", "GP"),
    ("Verkehrsinsel", "IS", "GA"),
    ("Ruhender Verkehr", "PA", "AB"),
    ("Gleiskörper Wiener Linien", "TS", "ZP"),
    ("Schienenbereich", "TS", "ZP"),
    ("Fahrbahn", "FF", "AB"),
    ("Gehsteig", "GG", "GA"),
    ("Fußgängerzone", "FZ", "GP"),
    ("Gehweg, Radweg", "FZ", None),
    ("Grünfläche", "UN", "WI"),
    ("Sonstige Grünfläche", "UN", "WI"),
    ("Private Verkehrsfläche", "FZ", None),
    ("Befestigte Fläche", "FZ", None),
    ("Innenhof", "FZ", None),
]
# Paved by definition: a green tint there is a tree crown, a copper roof or shade.
PAVED = ("Gehweg, Radweg", "Befestigte Fläche")
TRAIN = {"AB": "asphalt", "RA": "asphalt", "GA": "asphalt", "GM": "sett", "GO": "sett", "KL": "smallsett",
         "GP": "slab", "ZP": "slab", "ZB": "slab", "HS": "slab", "WI": "grass"}
OUT_CODE = {"asphalt": "GA", "sett": "GM", "smallsett": "KL", "slab": "GP", "concrete": "ZB", "paver": "HS",
            "gravel": "KS", "grass": "WI"}


def shp(ring, holes=()):
    p = Polygon(ring, holes)
    return p if p.is_valid else make_valid(p)


def parts(g):
    if g.is_empty:
        return []
    if g.geom_type == "Polygon":
        return [g]
    if hasattr(g, "geoms"):
        out = []
        for x in g.geoms:
            out.extend(parts(x))
        return out
    return []


class Ortho:
    def __init__(self):
        im, self.x0, self.z0, self.sx, self.sz = load_ortho()
        self.im = np.asarray(im).astype(np.int16)
        h, w = self.im.shape[:2]
        lum = self.im.sum(axis=2) / 3.0
        pad = np.pad(lum, 1, mode="edge")
        blur = sum(pad[1 + dy:1 + dy + h, 1 + dx:1 + dx + w] for dy in (-1, 0, 1) for dx in (-1, 0, 1)) / 9.0
        self.tex = np.abs(lum - blur)
        k = 4
        pad = np.pad(lum, k, mode="edge")
        cs = pad.cumsum(0).cumsum(1)
        cs = np.pad(cs, ((1, 0), (1, 0)))
        n = 2 * k + 1
        blur2 = (cs[n:n + h, n:n + w] - cs[:h, n:n + w] - cs[n:n + h, :w] + cs[:h, :w]) / (n * n)
        self.tex2 = np.abs(blur - blur2)
        self.lum = lum

    def pixels(self, poly):
        if poly.is_empty:
            return None
        x0, z0, x1, z1 = poly.bounds
        c0 = max(0, int((x0 - self.x0) * self.sx))
        r0 = max(0, int((z0 - self.z0) * self.sz))
        c1 = min(self.im.shape[1], int((x1 - self.x0) * self.sx) + 1)
        r1 = min(self.im.shape[0], int((z1 - self.z0) * self.sz) + 1)
        if c1 - c0 < 2 or r1 - r0 < 2:
            return None
        mask = Image.new("L", (c1 - c0, r1 - r0), 0)
        dr = ImageDraw.Draw(mask)
        for p in parts(poly):
            dr.polygon([((x - self.x0) * self.sx - c0, (z - self.z0) * self.sz - r0) for x, z in p.exterior.coords], fill=1)
            for h in p.interiors:
                dr.polygon([((x - self.x0) * self.sx - c0, (z - self.z0) * self.sz - r0) for x, z in h.coords], fill=0)
        m = np.asarray(mask).astype(bool)
        return self.im[r0:r1, c0:c1][m]

    def features(self, poly):
        x0, z0, x1, z1 = poly.bounds
        c0 = max(0, int((x0 - self.x0) * self.sx))
        r0 = max(0, int((z0 - self.z0) * self.sz))
        c1 = min(self.im.shape[1], int((x1 - self.x0) * self.sx) + 1)
        r1 = min(self.im.shape[0], int((z1 - self.z0) * self.sz) + 1)
        if c1 - c0 < 2 or r1 - r0 < 2:
            return None
        mask = Image.new("L", (c1 - c0, r1 - r0), 0)
        dr = ImageDraw.Draw(mask)
        inner = poly.buffer(-0.4)
        for p in parts(inner):
            ext = [((x - self.x0) * self.sx - c0, (z - self.z0) * self.sz - r0) for x, z in p.exterior.coords]
            dr.polygon(ext, fill=1)
            for h in p.interiors:
                dr.polygon([((x - self.x0) * self.sx - c0, (z - self.z0) * self.sz - r0) for x, z in h.coords], fill=0)
        m = np.asarray(mask).astype(bool)
        px = self.im[r0:r1, c0:c1][m]
        if len(px) < 40:
            return None
        lum = self.lum[r0:r1, c0:c1][m]
        tex = self.tex[r0:r1, c0:c1][m]
        tex2 = self.tex2[r0:r1, c0:c1][m]
        r, g, b = px[:, 0], px[:, 1], px[:, 2]
        veg = (g > r + 6) & (g > b + 4)
        shadow = (lum < 85) | ((b > r + 6) & (lum < 120))
        ok = ~veg & ~shadow
        n = len(px)
        vf = veg.mean()
        if ok.sum() < 30:
            return {"n": n, "veg": vf, "f": None}
        rr, gg, bb, ll, tt, t2 = r[ok], g[ok], b[ok], lum[ok], tex[ok], tex2[ok]
        f = [float(np.median(ll)), float(np.mean(rr - bb)), float(np.mean(gg - rr)), float(np.median(tt)),
             float(np.median(t2)), float(np.std(rr - bb))]
        return {"n": n, "veg": vf, "f": f, "ok": float(ok.mean())}


def keep_numbers(context):
    """facades.json knows the blocks by their position in this list: every block takes the place it had in the last run."""
    if not os.path.exists(OUT):
        return context
    with open(OUT, encoding="utf-8") as f:
        last = [shp(c["outer"]).buffer(0) for c in json.load(f)["context"]]
    full = [Polygon(g.exterior).buffer(0) for _, g in context]  # the file has no courtyards
    tree = STRtree(full)
    # a block the old edge cut through is the one that holds what was left of it
    match = lambda g, f: max(g.intersection(f).area / g.union(f).area, 0.6 * g.intersection(f).area / max(g.area, 0.01))
    pairs = sorted(((match(g, full[j]), i, int(j)) for i, g in enumerate(last) for j in tree.query(g)), reverse=True)
    slots, used = [None] * len(last), set()
    for share, i, j in pairs:
        if share > 0.35 and slots[i] is None and j not in used:
            slots[i] = context[j]
            used.add(j)
    rest = [c for j, c in enumerate(context) if j not in used]
    print("numbers given to other blocks:", [(i, [round(v) for v in last[i].centroid.coords[0]]) for i, s in enumerate(slots) if not s])
    return [s or rest.pop(0) for s in slots if s or rest] + rest


def main():
    city = json.load(open(os.path.join(ROOT, "public", "data", "innere-stadt.json"), encoding="utf-8"))
    rect = SURFACE
    with open(os.path.join(OGD_DIR, "fmzk-bays.json"), encoding="utf-8") as f:
        bays = json.load(f)

    sis = []
    for f in load("SISBELAGOGD"):
        p = f["properties"]
        for poly in geom_polys(f["geometry"]):
            g = shp([P(c) for c in poly[0]], [[P(c) for c in h] for h in poly[1:]])
            if not g.is_empty:
                sis.append((p.get("TYPE") or "", p.get("BELAG") or "", g))
    print("SIS polygons", len(sis))
    taken = [g for _, _, g in sis]
    blds = []
    for b in city["buildings"]:
        if b["h"] >= 2.0 and b["minH"] < 1.0 and len(b["outer"]) >= 3:
            g = shp(b["outer"], [h for h in (b.get("holes") or []) if len(h) >= 3])
            blds.append(g)
    taken += blds
    for p in city["parks"]:
        if p.get("name") in ("Burggarten", "Schillerpark"):
            taken.append(shp(p["outer"]))
    for w in city["water"]:
        taken.append(shp(w["outer"]))
    taken_u = unary_union([g.buffer(0) for g in taken])
    free = rect.difference(taken_u)
    print("uncovered m2", round(free.area))

    feats = {}
    for layer in ("FMZKVERKEHR1OGD", "FMZKVERKEHR2OGD", "FMZKGRUEN2OGD"):
        for f in load(layer):
            feats.setdefault(f["properties"]["LAYER"], []).append(f["geometry"])

    # context buildings: FMZK building footprints that the city model lacks
    bld_u = unary_union([g.buffer(0) for g in blds])
    context = []
    ctx_geoms = []
    for f in load("FMZKBKMOGD"):
        p = f["properties"]
        if p["LAYER"] != "Gebäude":
            continue
        top, ground = p.get("O_KOTE"), p.get("HOEHE_DGM")
        try:
            h = float(top) - float(ground)
        except (TypeError, ValueError):
            hk = p.get("H_KLASSE")
            h = (float(hk) * 3.5) if hk not in (None, "None") else 0.0
        if h < 2.5:
            continue
        for poly in geom_polys(f["geometry"]):
            g = shp([P(c) for c in poly[0]], [[P(c) for c in hh] for hh in poly[1:]]).buffer(0)
            if g.is_empty or g.area < 12:
                continue
            if not CORE.contains(g.centroid):
                continue
            if g.intersection(bld_u).area > 0.15 * g.area:
                continue
            for q in parts(g.intersection(rect)):
                if q.area > 4:
                    ctx_geoms.append(q)
                    context.append((round(min(h, 60.0), 1), q))
    known = unary_union(ctx_geoms).union(bld_u)
    for h, *poly in bays["bkm"]:
        g = shp(poly[0], poly[1:]).buffer(0)
        if h < 2.5 or g.area < 12 or not g.intersects(BAYS) or g.intersection(known).area > 0.15 * g.area:
            continue
        for q in parts(g.intersection(rect)):
            if q.area > 4:
                ctx_geoms.append(q)
                context.append((round(min(h, 60.0), 1), q))
    context = keep_numbers(context)
    print("context buildings", len(context))
    free = free.difference(unary_union(ctx_geoms)) if ctx_geoms else free

    ortho = Ortho()
    nodes, _, ways = load_osm()
    heldenplatz = None
    for wid, nds, _t in ways:
        if wid == HELDENPLATZ_WAY:
            heldenplatz = shp([nodes[n] for n in nds if n in nodes]).buffer(100)

    # nearest-neighbour material model from SIS polygons with known material
    X, Y = [], []
    for t, m, g in sis:
        cls = TRAIN.get(m)
        if not cls or g.area < 15 or not CORE.contains(g.centroid):
            continue
        ft = ortho.features(g)
        if not ft or not ft["f"] or ft["ok"] < 0.5:
            continue
        X.append(ft["f"])
        Y.append(cls)
    X = np.array(X)
    mu, sd = X.mean(axis=0), X.std(axis=0) + 1e-6
    Xn = (X - mu) / sd
    Y = np.array(Y)

    def classify(f, k=9, exclude=None):
        d = np.sqrt((((np.array(f) - mu) / sd - Xn) ** 2).sum(axis=1))
        if exclude is not None:
            d[exclude] = 1e9
        idx = np.argsort(d)[:k]
        votes = {}
        for i in idx:
            votes[Y[i]] = votes.get(Y[i], 0) + 1.0 / (d[i] + 0.3)
        return max(votes, key=votes.get)

    hit = sum(classify(X[i], exclude=i) == Y[i] for i in range(len(Y)))
    print("material model: %d samples, leave-one-out accuracy %.2f" % (len(Y), hit / len(Y)))

    out = []
    stats = {}

    def emit(t, m, g, src):
        for q in parts(g):
            q = q.simplify(0.15)
            if q.is_empty or q.area < 0.6 or q.buffer(-0.25).is_empty:
                continue
            q = parts(q)[0] if q.geom_type != "Polygon" else q
            ext = [[round(x, 2), round(z, 2)] for x, z in q.exterior.coords[:-1]]
            holes = [[[round(x, 2), round(z, 2)] for x, z in h.coords[:-1]] for h in q.interiors if Polygon(h).area > 0.5]
            out.append({"t": t, "m": m, "outer": ext, "holes": holes, "src": src})
            stats[(src, m)] = stats.get((src, m), 0) + 1

    def material(q, t, default):
        ft = ortho.features(q)
        if ft and ft["veg"] > 0.75 and t == "FZ" and q.area > 30:
            return "UN", "WI"
        if default:
            return t, default
        if not ft or not ft["f"]:
            return t, "GA"
        cls = classify(ft["f"])
        if cls == "grass":
            return ("UN", "WI") if ft["veg"] > 0.4 else (t, "GA")
        return t, OUT_CODE[cls]

    seam = BAYS.buffer(0.05)
    for layer, t, default in CLASSES:
        geoms = []
        for g in feats.get(layer, []):
            for poly in geom_polys(g):
                geoms.append(shp([P(c) for c in poly[0]], [[P(c) for c in h] for h in poly[1:]]).buffer(0))
        geoms += [g for p in bays.get(layer, []) for g in parts(shp(p[0], p[1:]).buffer(0).intersection(seam))]
        if not geoms:
            continue
        lay = unary_union(geoms).intersection(free)
        free = free.difference(lay)
        for q in parts(lay):
            if q.area < 0.6:
                continue
            tt, mm = material(q, t, default)
            if mm == "WI" and layer in PAVED:
                tt, mm = t, "GA"
            c = q.representative_point()
            if tt == "FZ" and math.hypot(c.x - IN_DER_BURG[0], c.y - IN_DER_BURG[1]) < IN_DER_BURG[2]:
                if mm in ("GM", "KL", "GA"):
                    mm = "GP"
            elif tt == "FZ" and heldenplatz is not None and heldenplatz.contains(c):
                mm = "KS"
            if mm in ("GA", "WI") and q.distance(Point(*JOSEPH_II[:2])) < JOSEPH_II[2]:
                tt, mm = ("FZ" if tt == "UN" else tt), "GP"
            emit(tt, mm, q, layer)
    # leftovers without an FMZK class
    for q in parts(free):
        if q.area < 2 or q.buffer(-0.4).is_empty:
            continue
        tt, mm = material(q, "FZ", None)
        if mm == "WI":
            tt, mm = "FZ", "GA"
        emit(tt, mm, q, "rest")

    # slivers between the polygons above (simplified outlines, SIS against FMZK) go to the surface next to them
    def coords(ring):
        return [[round(x, 2), round(z, 2)] for x, z in ring.coords[:-1]]

    own = [g.intersection(rect) for t, _, g in sis if t != "BL"]
    n_sis = len(own)
    kinds = [(t, m) for t, m, _ in sis if t != "BL"] + [(s["t"], s["m"]) for s in out]
    own += [shp(s["outer"], s["holes"]).buffer(0) for s in out]
    gaps = rect.difference(unary_union(own + [g.buffer(0) for t, _, g in sis if t == "BL"]
                                       + [g.buffer(0) for g in taken[len(sis):]] + ctx_geoms))
    tree = STRtree(own)
    grow = {}
    for q in parts(gaps):
        if q.area < 0.01:
            continue
        edge = q.buffer(0.05)
        near = sorted(((edge.intersection(own[i]).area, int(i)) for i in tree.query(edge)), reverse=True)
        for shared, i in near:
            if shared < 0.001 or q.is_empty:
                break
            piece = q.intersection(own[i].buffer(0.6)) if len(near) > 1 else q
            q = q.difference(piece)
            grow.setdefault(i, []).append(piece.buffer(0.03, join_style=2).simplify(0.02))
    for i, pieces in grow.items():
        t, m = kinds[i]
        if i < n_sis:
            for r in parts(unary_union(pieces)):
                if r.area > 0.05:
                    out.append({"t": t, "m": m, "outer": coords(r.exterior),
                                "holes": [coords(h) for h in r.interiors if Polygon(h).area > 0.02], "src": "gap"})
        else:
            r = max(parts(unary_union([own[i]] + pieces)), key=lambda g: g.area)
            s = out[i - n_sis]
            s["outer"], s["holes"] = coords(r.exterior), [coords(h) for h in r.interiors if Polygon(h).area > 0.02]
    print("slivers closed", sum(len(v) for v in grow.values()), "new polygons", sum(s["src"] == "gap" for s in out))

    ctx_out = []
    for h, q in context:
        ext = [[round(x, 2), round(z, 2)] for x, z in q.simplify(0.2).exterior.coords[:-1]]
        col = "#9a948a"
        px = ortho.pixels(q.buffer(-0.8))
        if px is not None:
            lum = px.sum(axis=1) / 3.0
            sun = px[lum > 95]
            if len(sun) > 20:
                med = np.median(sun, axis=0) * 0.75 + np.array([176, 168, 156]) * 0.25
                col = "#%02x%02x%02x" % tuple(int(min(255, v)) for v in med)
        ctx_out.append({"h": h, "roof": col, "outer": ext,
                        "holes": [coords(r) for r in q.simplify(0.2).interiors if Polygon(r).area > 6]})

    for k in sorted(stats):
        print(" ", k, stats[k])
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"surfaces": out, "context": ctx_out}, f, separators=(",", ":"))
    print("wrote", OUT, len(out), "surfaces,", len(ctx_out), "context buildings")


if __name__ == "__main__":
    main()
