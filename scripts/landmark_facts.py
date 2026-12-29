#!/usr/bin/env python3
"""
What the city's data say about one building, as the ground for a model in src/geometry/landmarks/.
Usage: landmark_facts.py <x> <z> <radius> <folder>     (map metres)
Writes into the folder:
  records.json  the building records there: id, name, address, height, outline, courtyards
  roofs.json    faces of the LOD2.1 roof model: [[x, z, y], ...] outer ring, y in metres over the street (street = 0.2, as in the model)
  parts.json    parts of the city's building model with their heights: [height, outline, courtyards...]
  photo.png     orthophoto 2025, 0.1 m per dot, north up; height.png the laser surface model 2015 of the same square,
                black = street, white = the highest point; both with a grid of 10 m. info.json: scale and corner, street level
Needs numpy, scipy, shapely, pillow.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import Point, Polygon

import build_roofs as roofs
from roof_survey import Survey

HERE = os.path.dirname(os.path.abspath(__file__))
STREET = 0.2


def main():
    x, z, r = map(float, sys.argv[1:4])
    out = sys.argv[4]
    os.makedirs(out, exist_ok=True)
    save = lambda name, v: json.dump(v, open(os.path.join(out, name), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    data = os.path.join(HERE, "..", "public", "data")
    spot = Point(x, z).buffer(r)
    meta = json.load(open(os.path.join(data, "context-meta.json"), encoding="utf-8"))
    names = {b["id"]: (b["name"], b.get("address", "")) for b in json.load(open(os.path.join(data, "innere-stadt.json"), encoding="utf-8"))["buildings"]}
    near = [rec for rec in roofs.load_records() if rec["shape"].intersects(spot)]
    rows = []
    for rec in near:
        name, address = names[rec["id"]] if rec["id"] in names else meta[int(rec["id"].split("-")[1])][:2]
        rows.append({"id": rec["id"], "name": name, "address": address, "h": rec["h"], "area": round(rec["shape"].area), "outer": rec["outer"], "holes": rec["holes"]})
    save("records.json", sorted(rows, key=lambda q: -q["area"]))

    survey = Survey(roofs.to_local)
    g = np.linspace(-r, r, 120)
    gx, gz = np.meshgrid(x + g, z + g)
    ground = survey.ground(gx, gz)
    # the street: open ground about the building
    street = float(np.median(ground))
    faces = []
    at = lambda c: float(c[0] * x + c[1] * z + c[2] + c[3] * x * z + c[4] * x * x + c[5] * z * z)
    tiles = {f"{100 + int((at(survey.e) + i) // 500)}{int((at(survey.n) + j) // 500) - 600:03d}" for i in (-r, 0, r) for j in (-r, 0, r)}
    for t in tiles:
        if not os.path.exists(os.path.join(HERE, "raw_lod2", f"{t}.zip")):
            continue
        for rings, _ in roofs.read_tile(t):
            px, pz = rings[0][:, 0], rings[0][:, 1]
            if np.hypot(px.mean() - x, pz.mean() - z) < r:
                faces.append([[round(float(a), 2), round(float(b), 2), round(float(h) - street + STREET, 2)] for a, b, h in zip(px, pz, rings[0][:, 2])])
    save("roofs.json", faces)
    parts = [[p[0], *p[1:]] for p in json.load(open(os.path.join(HERE, "ogd", "fmzk-bays.json"), encoding="utf-8"))["bkm"] if Polygon(p[1]).buffer(0).intersects(spot)]
    save("parts.json", parts)

    k = min(10, 2400 / (2 * r))
    n = int(2 * r * k)
    c = (np.arange(n) + 0.5) / k - r
    px, pz = np.meshgrid(x + c, z + c)
    photo = Image.fromarray(np.clip(survey.photo(px, pz), 0, 255).astype(np.uint8))
    h = survey.surface(px, pz) - street
    top = float(h.max())
    high = Image.fromarray(np.clip(h / max(top, 1) * 255, 0, 255).astype(np.uint8)).convert("RGB")
    for im, name in ((photo, "photo.png"), (high, "height.png")):
        d = ImageDraw.Draw(im)
        for m in range(int((x - r) // 10 + 1) * 10, int(x + r) + 1, 10):
            d.line([((m - x + r) * k, 0), ((m - x + r) * k, 6 if m % 50 else 14)], fill="red", width=2)
            if m % 50 == 0:
                d.text(((m - x + r) * k + 3, 12), str(m), fill="red")
        for m in range(int((z - r) // 10 + 1) * 10, int(z + r) + 1, 10):
            d.line([(0, (m - z + r) * k), (6 if m % 50 else 14, (m - z + r) * k)], fill="red", width=2)
            if m % 50 == 0:
                d.text((16, (m - z + r) * k - 6), str(m), fill="red")
        im.save(os.path.join(out, name))
    save("info.json", {"x0": x - r, "z0": z - r, "dotsPerMetre": k, "streetOverWienerNull": round(street, 2), "highest": round(top, 2)})
    print(len(rows), "records,", len(faces), "roof faces,", len(parts), "parts; highest", round(top, 1), "m over the street")


main()
