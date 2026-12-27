#!/usr/bin/env python3
"""
Fills holes left by build_city_data.py, which drops a building outline once parts are mapped inside it,
even when the parts cover only a corner. Appends outline minus parts to public/data/innere-stadt.json.
Run after build_city_data.py; needs `pip install shapely`.
"""
import json
import os
import xml.etree.ElementTree as ET

from shapely.geometry import Polygon
from shapely.ops import unary_union

from build_city_data import clean_ring, extract_building_meta, project, stitch_rings

HERE = os.path.dirname(os.path.abspath(__file__))
CITY = os.path.join(HERE, "..", "public", "data", "innere-stadt.json")
# the other uncovered outlines are landmarks modelled by hand
# roof colours are medians over the basemap.at orthophoto
OUTLINES = {"r2474079": "#69736a", "r2499023": "#6e7363", "w33720936": "#7f8a83"}
# reference/streets/heroes/hochhaus-herrengasse/shop-2.jpg: white-rendered 1932 concrete wing
WALLS = {"r2474079": {"wallColor": "#e6e4de", "wallMat": "concrete"}}


def ring(coords):
    pts = [[round(x, 2), round(z, 2)] for x, z in coords]
    return pts[:-1]


def main():
    root = ET.parse(os.path.join(HERE, "raw_osm.xml")).getroot()
    nodes = {n.get("id"): project(float(n.get("lon")), float(n.get("lat"))) for n in root.findall("node")}
    ways = {w.get("id"): [nd.get("ref") for nd in w.findall("nd")] for w in root.findall("way")}
    elems = {("r" if e.tag == "relation" else "w") + e.get("id"): e for e in root if e.tag in ("relation", "way")}
    with open(CITY, encoding="utf-8") as f:
        city = json.load(f)
    city["buildings"] = [b for b in city["buildings"] if b["id"] not in OUTLINES]
    covered = unary_union([Polygon(b["outer"], b["holes"]).buffer(0) for b in city["buildings"]])
    for oid, roof in OUTLINES.items():
        el = elems[oid]
        tags = {t.get("k"): t.get("v") for t in el.findall("tag")}
        if oid[0] == "w":
            shape = Polygon(clean_ring(ways[oid[1:]], nodes))
        else:
            def rings(role):
                refs = [m.get("ref") for m in el.findall("member") if m.get("role") == role and m.get("ref") in ways]
                return [clean_ring(r, nodes) for r in stitch_rings([ways[i] for i in refs])]
            shape = Polygon(rings("outer")[0], rings("inner"))
        rest = shape.buffer(0).difference(covered.buffer(0.05)).buffer(-0.6).buffer(0.6, join_style=2)
        for part in getattr(rest, "geoms", [rest]):
            if part.area < 40:
                continue
            part = part.simplify(0.15)
            meta = extract_building_meta(tags, oid, False, part.area)
            city["buildings"].append({**meta, **WALLS.get(oid, {}), "orthoRoofColor": roof, "outer": ring(part.exterior.coords), "holes": [ring(h.coords) for h in part.interiors]})
            print(oid, meta["name"], round(part.area), "m²", meta["h"], "m", len(part.interiors), "holes")
    with open(CITY, "w", encoding="utf-8") as f:
        json.dump(city, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
