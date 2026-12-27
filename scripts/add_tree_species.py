#!/usr/bin/env python3
"""Genus of every tree that the Baumkataster or OpenStreetMap names -> "s" in the trees of public/data/innere-stadt.json.
Run after build_trees.py; argument: root of the checkout (default: the folder above this script).

Sources: Baumkataster Wien (raw_trees.json, CC BY 4.0), OpenStreetMap (raw_osm_wide.xml, ODbL).
"""
import json
import math
import os
import sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(HERE)
CITY = os.path.join(ROOT, "public/data/innere-stadt.json")
M = 111195.0


def main():
    city = json.load(open(CITY))
    clat, clon = city["meta"]["center"]["lat"], city["meta"]["center"]["lon"]
    mx = M * math.cos(math.radians(clat))
    named = []
    for f in json.load(open(os.path.join(HERE, "raw_trees.json")))["features"]:
        lon, lat = f["geometry"]["coordinates"]
        named.append((lon, lat, f["properties"].get("GATTUNG_ART") or ""))
    for e in ET.parse(os.path.join(HERE, "raw_osm_wide.xml")).getroot().iter("node"):
        t = {k.get("k"): k.get("v") for k in e.findall("tag")}
        if t.get("natural") == "tree":
            named.append((float(e.get("lon")), float(e.get("lat")), t.get("species") or t.get("genus") or ""))
    cells = {}
    for lon, lat, s in named:
        genus = s.split()[0].lower() if s else ""
        if not genus or genus == "jungbaum":
            continue
        x, z = (lon - clon) * mx, -(lat - clat) * M
        cells.setdefault((round(x / 2), round(z / 2)), []).append((x, z, genus))
    n = 0
    for t in city["trees"]:
        gx, gz = round(t["x"] / 2), round(t["z"] / 2)
        near = [(math.hypot(x - t["x"], z - t["z"]), g) for i in (-1, 0, 1) for j in (-1, 0, 1) for x, z, g in cells.get((gx + i, gz + j), [])]
        t.pop("s", None)
        if near and min(near)[0] < 0.6:
            t["s"] = min(near)[1]
            n += 1
    json.dump(city, open(CITY, "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"{n} of {len(city['trees'])} trees have a genus")


if __name__ == "__main__":
    main()
