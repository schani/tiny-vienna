#!/usr/bin/env python3
"""What the Baumkataster knows of single trees beyond their genus -> src/geometry/flora/register.json: trunk size,
distinctive cultivars and corrections to the mapped genus. innere-stadt.json stays as it is; the page finds a tree by where it stands.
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


# Two low bits describe the cultivar. Higher bits select a surveyed genus in register.ts.
GENERA = ("celtis", "ulmus", "koelreuteria", "platanus", "acer")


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
        # Where the street map and survey disagree, match
        # the genus and girth of the same surveyed tree.
        genus = name.partition(" ")[0].lower()
        if genus in GENERA and t.get("s") != genus:
            look += 4 * (1 + GENERA.index(genus))
        count[look] += 1
        if 10 < girth < 700 or look:
            # Match Math.round in entryOf, including negative half-decimetres.
            out.append((math.floor(t["x"] * 10 + 0.5), math.floor(t["z"] * 10 + 0.5), min(255, round(girth / 2)) if girth > 10 else 0, look))
    # x and z in tenths of a metre, half the girth in centimetres, look: 1 flowers red, 2 purple leaves, 3 slim, plus genus
    path = os.path.join(ROOT, "src/geometry/flora/register.json")
    data = json.dumps([v for q in out for v in q], separators=(",", ":")) + "\n"
    if "--check" in sys.argv:
        with open(path, encoding="utf-8") as f:
            if data != f.read():
                raise SystemExit("Tree register is stale. Regenerate it with the same input directory.")
    else:
        with open(path, "w", encoding="utf-8") as f:
            f.write(data)
    print(len(out), "of", len(city["trees"]), "trees;", dict(count), "| old:", sum(q[2] > 130 for q in out))


if __name__ == "__main__":
    main()
