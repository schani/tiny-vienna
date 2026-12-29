#!/usr/bin/env python3
"""What the Baumkataster knows of single trees beyond their genus -> src/geometry/flora/register.json: girth of the trunk and a few
cultivars that look different. innere-stadt.json stays as it is; the page finds a tree by where it stands.
Argument: folder with answers of the WFS layer ogdwien:BAUMKATOGD as GeoJSON (data.wien.gv.at, CC BY 4.0).
"""
import collections
import glob
import json
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = 111195.0
# cultivars by what is different about them
LOOKS = [("red", ("Aesculus x carnea",)), ("purple", ("Atropunicea", "Purpurea", "Nigra", "Royal Red", "Crimson", "Faassen", "Blutbuche", "Blutpflaume", "cerasifera 'Nigra'")), ("slim", ("Fastigiata", "Italica", "Columnare", "Säulen", "Pyramidalis"))]


def main():
    city = json.load(open(os.path.join(ROOT, "public/data/innere-stadt.json"), encoding="utf-8"))
    clat, clon = city["meta"]["center"]["lat"], city["meta"]["center"]["lon"]
    mx = M * math.cos(math.radians(clat))
    cells = collections.defaultdict(list)
    for f in sorted(glob.glob(os.path.join(sys.argv[1], "*.json"))):
        for q in json.load(open(f, encoding="utf-8"))["features"]:
            lon, lat = q["geometry"]["coordinates"]
            x, z = (lon - clon) * mx, -(lat - clat) * M
            cells[(round(x / 2), round(z / 2))].append((x, z, q["properties"]))
    out, count = [], collections.Counter()
    for t in city["trees"]:
        a, b = round(t["x"] / 2), round(t["z"] / 2)
        near = min(((math.hypot(x - t["x"], z - t["z"]), i, p) for i in (-1, 0, 1) for j in (-1, 0, 1) for x, z, p in cells.get((a + i, b + j), [])), key=lambda n: n[0], default=None)
        if not near or near[0] > 0.6:
            continue
        p, girth = near[2], near[2].get("STAMMUMFANG") or 0
        name = p.get("GATTUNG_ART") or ""
        look = next((k + 1 for k, (_, words) in enumerate(LOOKS) if any(w in name for w in words)), 0)
        if name.startswith("Prunus") and "Nigra" not in name and "Atropurpurea" not in name:
            look = 0
        count[look] += 1
        if 10 < girth < 700 or look:
            out.append((round(t["x"] * 10), round(t["z"] * 10), min(255, round(girth / 2)) if girth > 10 else 0, look))
    # x and z in tenths of a metre, half the girth in centimetres, look: 1 flowers red, 2 purple leaves, 3 slim
    with open(os.path.join(ROOT, "src/geometry/flora/register.json"), "w", encoding="utf-8") as f:
        f.write(json.dumps([v for q in out for v in q], separators=(",", ":")) + "\n")
    print(len(out), "of", len(city["trees"]), "trees;", dict(count), "| old:", sum(q[2] > 130 for q in out))


if __name__ == "__main__":
    main()
