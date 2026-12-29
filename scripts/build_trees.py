#!/usr/bin/env python3
"""Trees of the whole map -> "trees" in public/data/innere-stadt.json. Run after build_city_data.py.

Positions, crown sizes and species: Baumkataster Wien (raw_trees.json, CC BY 4.0) and OpenStreetMap
(raw_osm_wide.xml, ODbL). Park and courtyard trees missing in both, and every crown colour, come from
the 2025 orthophoto (reference/streets/ortho/wide-z19.jpg, Stadt Wien, CC BY 4.0).
"""
import json
import math
import os
import re
import xml.etree.ElementTree as ET

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

from shapely.geometry import Point

from outline import CORE, inside, load_ortho

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CITY = os.path.join(ROOT, "public/data/innere-stadt.json")
M = 111195.0
CONIFER = ("pinus", "picea", "abies", "taxus", "thuja", "cedrus", "juniperus")

# Burggarten crowns read off the orthophoto: x, z, radius
BURGGARTEN = [
    (-303, 104.4, 10), (-350, 143, 6), (-336.4, 144, 7), (-341, 157.6, 9.5), (-349, 156, 5.5), (-372.4, 167, 6.4),
    (-378.6, 173.6, 2.8), (-379.4, 180, 2.6), (-391.8, 187, 3.4), (-386.6, 197, 5.6), (-372.8, 188, 4), (-363.6, 190, 2.6),
    (-405, 202.4, 9), (-373.4, 205, 7.6), (-384.6, 213, 8.4), (-372, 215, 5), (-414.4, 221.6, 5), (-412.6, 231, 4.4),
    (-365, 231, 9), (-352.6, 234, 6.4), (-381.6, 242.4, 2.4), (-361.4, 251, 3.2), (-352, 196, 6), (-346, 172, 7),
    (-338, 176, 9), (-330, 180, 9), (-318, 185, 10), (-335, 196, 11), (-338, 207, 8), (-325, 215, 9), (-336, 220, 7),
    (-316, 150, 8), (-317, 144, 6), (-318, 170, 8), (-310, 170, 5.6), (-303.4, 130, 5.6), (-302, 136, 4), (-280.4, 127.6, 2),
    (-262, 158, 11), (-267, 148, 8), (-266, 182, 6), (-258.4, 192, 5), (-246, 182, 7.6), (-235.6, 178.4, 2.8),
    (-228, 185, 4), (-215, 176, 4.4), (-220, 172, 3), (-214, 190, 6), (-226.4, 198, 4), (-244, 207, 13.6), (-269, 210.4, 6.4),
    (-291, 198, 10), (-292, 188, 8), (-297, 209, 7), (-284.4, 210.4, 5.6), (-290, 225, 7.6), (-264, 230, 10), (-250, 231, 10),
    (-274, 226, 5), (-255, 240, 7), (-273, 247, 9.6), (-287.6, 239, 7.6), (-307, 237, 5), (-305, 243, 9), (-323, 241, 5),
    (-283, 262, 8), (-326, 257, 9), (-316, 256, 8), (-330, 252, 6), (-310, 272, 6), (-320, 266, 5), (-353, 215, 2),
]


def num(s, default):
    v = [float(a.replace(",", ".")) for a in re.findall(r"\d+(?:[.,]\d+)?", s or "")]
    return sum(v[:2]) / len(v[:2]) if v else default


def main():
    city = json.load(open(CITY))
    clat, clon = city["meta"]["center"]["lat"], city["meta"]["center"]["lon"]
    mx = M * math.cos(math.radians(clat))
    trees = []

    def add(x, z, r, h, species, gap):
        if not inside(x, z, 0.7):
            return
        if any((x - t["x"]) ** 2 + (z - t["z"]) ** 2 < gap * gap for t in trees):
            return
        trees.append({"x": round(x, 2), "z": round(z, 2), "r": round(max(1.2, min(14, r)), 1), "h": round(max(3.5, min(28, h)), 1),
                      "conifer": any(k in species.lower() for k in CONIFER)})

    for x, z, r in BURGGARTEN:
        add(x, z, r, 6 + r * 1.35, "", 0)
    n_park = len(trees)
    for f in json.load(open(os.path.join(HERE, "raw_trees.json")))["features"]:
        lon, lat = f["geometry"]["coordinates"]
        p = f["properties"]
        add((lon - clon) * mx, -(lat - clat) * M, num(p.get("KRONENDURCHMESSER_TXT"), 5) / 2, num(p.get("BAUMHOEHE_TXT"), 9), p.get("GATTUNG_ART") or "", 2)
    bg = [t for t in trees[:n_park]]
    for e in ET.parse(os.path.join(HERE, "raw_osm_wide.xml")).getroot().iter("node"):
        t = {k.get("k"): k.get("v") for k in e.findall("tag")}
        if t.get("natural") != "tree":
            continue
        x, z = (float(e.get("lon")) - clon) * mx, -(float(e.get("lat")) - clat) * M
        if any((x - b["x"]) ** 2 + (z - b["z"]) ** 2 < b["r"] ** 2 for b in bg):
            continue
        species = (t.get("species") or t.get("genus") or "") + (" pinus" if t.get("leaf_type") == "needleleaved" else "")
        r = num(t.get("diameter_crown"), 5) / 2
        add(x, z, r, num(t.get("height"), 5 + r * 1.8), species, 2.6)
    n_reg = len(trees)

    im, x0, z0, k, _ = load_ortho()
    px = lambda x, z: ((x - x0) * k, (z - z0) * k)
    a = np.asarray(im)
    solid = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(solid)
    for b in city["buildings"]:
        d.polygon([px(*p) for p in b["outer"]], fill=1)
        for h in b["holes"]:
            d.polygon([px(*p) for p in h], fill=0)
    for rec in json.load(open(os.path.join(ROOT, "public/data/roads-detail.json")))["context"]:
        d.polygon([px(rec[i], rec[i + 1]) for i in range(2, len(rec) - 1, 2)], fill=1)
    for ring in (r for rings in json.load(open(os.path.join(ROOT, "public/data/roads-detail.json"))).get("courts", {}).values() for r in rings):
        d.polygon([px(*p) for p in zip(ring[::2], ring[1::2])], fill=0)
    for t in trees:
        x, y = px(t["x"], t["z"])
        r = (t["r"] + 2) * k
        d.ellipse((x - r, y - r, x + r, y + r), fill=1)
    solid = np.asarray(solid)
    # in strips that overlap, the whole picture at once takes too much memory
    dist = np.zeros(solid.shape, np.float32)
    strip, lap = 1500, 120
    for y0 in range(0, len(a), strip):
        lo, hi = max(0, y0 - lap), min(len(a), y0 + strip + lap)
        R, G, B = (a[lo:hi, :, c].astype(np.float32) for c in range(3))
        # leaves: green over red and blue, rough texture; lawns are smooth, copper roofs bluish
        green = (G > R * 1.09) & (G > B * 1.09) & (G > 34)
        g = nd.gaussian_filter(G, 0.8)
        rough = np.hypot(nd.sobel(g, 0), nd.sobel(g, 1))
        leafy = (nd.uniform_filter((green & (rough > 22)).astype(np.float32), 9) > 0.5) & (solid[lo:hi] == 0)
        d = nd.gaussian_filter(nd.distance_transform_edt(leafy).astype(np.float32), 1.5)
        dist[y0 : y0 + strip] = d[y0 - lo : y0 - lo + strip]
    ys, xs = np.nonzero((dist == nd.maximum_filter(dist, 9)) & (dist > 1.4 * k))
    found = []
    for i in np.argsort(-dist[ys, xs]):
        x, z, r = float(xs[i]) / k + x0, float(ys[i]) / k + z0, float(dist[ys[i], xs[i]]) / k
        if all((x - u) ** 2 + (z - v) ** 2 > (1.6 * q) ** 2 for u, v, q in found):
            found.append((x, z, r))
            if -405 < x < -178 and 110 < z < 285:  # flower beds and vines of the Burggarten
                continue
            add(x, z, min(r * 1.25, 6), 5 + min(r, 5) * 1.6, "", 2.5)

    # crown colour: the lit leaves inside the crown, relative to the photo's average lit leaf
    lit = []
    for t in trees:
        x, y = px(t["x"], t["z"])
        r = max(2, t["r"] * 0.7 * k)
        s = a[int(max(0, y - r)) : int(y + r) + 1, int(max(0, x - r)) : int(x + r) + 1].reshape(-1, 3).astype(float)
        lum = s.sum(1)
        lit.append(np.median(s[lum >= np.quantile(lum, 0.55)], 0))
    lit = np.array(lit)
    ref = np.median([c for t, c in zip(trees, lit) if CORE.contains(Point(t["x"], t["z"]))], 0)
    base = np.array([112, 160, 78.0])
    for t, c in zip(trees, lit):
        # between small crowns the pavement shows through
        leaf = c[1] >= max(c[0], c[2]) * (0.98 if t["r"] > 4 else 1.08) or t["r"] > 4 and c[0] < 95 and c[1] < 95
        q = c / ref if leaf else np.ones(3)
        m = q.mean()
        # copper beeches and blue conifers stand out as they do on the ground, the haze of the photo flattens them
        t["col"] = "#%02x%02x%02x" % tuple(int(v) for v in np.clip(base * np.clip(q / m, 0.6, 1.5) ** 1.8 * np.clip(m, 0.72, 1.18), 30, 235))
    # clipped limes on the Albertina terrace, 8 m above the street
    for t in trees:
        if -192 < t["x"] < -128 and 1.227 * (t["x"] + 188.93) - 8 < t["z"] - 137.08 < 1.227 * (t["x"] + 188.93) + 2:
            t.update(y=8.0, r=1.7, h=5.6)
    city["trees"] = trees
    tmp = CITY + ".tmp"
    json.dump(city, open(tmp, "w"), ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp, CITY)
    print(f"trees: {n_park} Burggarten, {n_reg - n_park} registered, {len(trees) - n_reg} from the orthophoto, {sum(t['conifer'] for t in trees)} conifers")


main()
