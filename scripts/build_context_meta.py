#!/usr/bin/env python3
"""
Names and addresses for the massing blocks at the map edge (`context` in roads-detail.json), from OpenStreetMap
(scripts/raw_osm_wide.xml, api.openstreetmap.org /api/0.6/map, 16.3590,48.1995 to 16.3805,48.2125 in strips).
Without an address the nearest named street stands in. Output: public/data/context-meta.json, one [name, address, courtyards] per block. Run after build_roads.py; needs shapely.
"""
import json
import os
import xml.etree.ElementTree as ET

from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

from build_city_data import project

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "public", "data")


def main():
    with open(os.path.join(DATA, "roads-detail.json"), encoding="utf-8") as f:
        rd = json.load(f)
    context, courts = rd["context"], rd.get("courts", {})
    root = ET.parse(os.path.join(HERE, "raw_osm_wide.xml")).getroot()
    nodes = {n.get("id"): project(float(n.get("lon")), float(n.get("lat"))) for n in root.findall("node")}
    ways = {w.get("id"): [nodes[r.get("ref")] for r in w.findall("nd") if r.get("ref") in nodes] for w in root.findall("way")}

    named = []  # (shape, name, address)
    for e in root:
        tags = {t.get("k"): t.get("v") for t in e.findall("tag")}
        name = tags.get("name", "") if "building" in tags else ""
        address = f'{tags["addr:street"]} {tags["addr:housenumber"]}' if "addr:street" in tags and "addr:housenumber" in tags else ""
        if not name and not address:
            continue
        if e.tag == "node":
            named.append((Point(nodes[e.get("id")]), name, address))
        elif e.tag == "way" and "building" in tags and len(ways[e.get("id")]) > 3:
            named.append((Polygon(ways[e.get("id")]).buffer(0), name, address))
        elif e.tag == "relation" and "building" in tags:
            for m in e.findall("member"):
                pts = ways.get(m.get("ref"), [])
                if m.get("role") == "outer" and len(pts) > 3:
                    named.append((Polygon(pts).buffer(0), name, address))
    tree = STRtree([n[0] for n in named])
    streets = []
    for w in root.findall("way"):
        tags = {t.get("k"): t.get("v") for t in w.findall("tag")}
        if "highway" in tags and "name" in tags and len(ways[w.get("id")]) > 1:
            streets.append((LineString(ways[w.get("id")]), tags["name"]))
    street_tree = STRtree([s[0] for s in streets])

    out = []
    for n, rec in enumerate(context):
        block = Polygon(list(zip(rec[2::2], rec[3::2]))).buffer(0)
        best, name, address = 0, "", ""
        for i in tree.query(block):
            shape, nm, ad = named[int(i)]
            share = 0.3 if shape.geom_type == "Point" and block.contains(shape) else shape.intersection(block).area / max(block.area, 1)
            if share < 0.25:
                continue
            name = name or nm
            if ad and share > best:
                best, address = share, ad
        if not address:
            i = int(street_tree.nearest(block))
            address = streets[i][1] if streets[i][0].distance(block) < 40 else ""
        out.append([name, address] + ([[list(zip(r[::2], r[1::2])) for r in courts[str(n)]]] if str(n) in courts else []))
    with open(os.path.join(DATA, "context-meta.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(len(out), "blocks,", sum(1 for _, a, *_ in out if a), "with address,", sum(1 for n, *_ in out if n), "named")


if __name__ == "__main__":
    main()
