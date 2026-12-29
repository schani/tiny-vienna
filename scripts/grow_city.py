#!/usr/bin/env python3
"""
Adds parks, squares, water, streets, tram tracks and courtyards beyond the box of build_city_data.py to innere-stadt.json, by the
same rules, from raw_osm_wide.xml (OpenStreetMap, ODbL). The houses there are the outer blocks of roads-detail.json. What the file
has of the inner part stays. Run after build_city_data.py and again whenever the outline grows; needs shapely.
"""
import json
import os
import xml.etree.ElementTree as ET

from shapely.geometry import Polygon

import outline
from build_city_data import clean_ring, parse_float, polygon_area, project, stitch_rings

HERE = os.path.dirname(os.path.abspath(__file__))
CITY = os.path.join(HERE, "..", "public", "data", "innere-stadt.json")
WIDTH = {"primary": 15.0, "secondary": 12.0, "tertiary": 9.5, "residential": 7.5, "unclassified": 7.0, "living_street": 6.5,
         "pedestrian": 8.0, "service": 4.2, "footway": 2.4, "cycleway": 2.4, "path": 2.2}


def read(name):
    root = ET.parse(os.path.join(HERE, name)).getroot()
    tags = lambda e: {t.get("k"): t.get("v") for t in e.findall("tag")}
    nodes = {n.get("id"): project(float(n.get("lon")), float(n.get("lat"))) for n in root.findall("node")}
    ways = {w.get("id"): ([n.get("ref") for n in w.findall("nd")], tags(w)) for w in root.findall("way")}
    rels = {r.get("id"): (tags(r), [(m.get("type"), m.get("ref"), m.get("role", "")) for m in r.findall("member")]) for r in root.findall("relation")}
    return nodes, ways, rels


def main():
    _, known, known_rels = read("raw_osm.xml")
    nodes, ways, rels = read("raw_osm_wide.xml")
    with open(CITY, encoding="utf-8") as f:
        city = json.load(f)
    for kind in ("parks", "plazas", "water", "roads", "courtyards"):
        city[kind] = [o for o in city[kind] if not o.get("grown")]
    city["tramLines"] = city["tramLines"][: city["meta"].setdefault("tramsOfCore", len(city["tramLines"]))]
    count = {}

    def add(what, ring, **more):
        if len(ring) < 3 or abs(polygon_area(ring)) < 15:
            return
        for outer, _ in outline.clip_ring(ring):
            city[what].append({"outer": [[round(x, 2), round(z, 2)] for x, z in outer], **more, "grown": 1})
            count[what] = count.get(what, 0) + 1

    def area(t):
        if t.get("natural") == "water" or t.get("landuse") == "basin" or t.get("waterway") == "riverbank":
            return "water", {}
        if t.get("leisure") in ("park", "garden") or t.get("landuse") in ("grass", "meadow", "village_green", "recreation_ground") or t.get("natural") in ("grassland", "wood"):
            return "parks", {"kind": "grass" if t.get("landuse") == "grass" else "park"}
        if t.get("highway") in ("pedestrian", "footway") and (t.get("area") == "yes" or t.get("place") == "square"):
            return "plazas", {}
        return None, {}

    for wid, (nds, t) in ways.items():
        if wid in known or not t:
            continue
        pts = [nodes[n] for n in nds if n in nodes]
        if len(pts) < 2:
            continue
        kind, more = area(t)
        if kind:
            if nds[0] == nds[-1] and len(pts) > 3:
                add(kind, clean_ring(nds, nodes), **more, name=t.get("name", ""))
        elif t.get("railway") == "tram":
            city["tramLines"] += [[list(p) for p in run] for run in outline.clip_line(pts)]
        elif t.get("highway") in WIDTH and t.get("tunnel") != "yes" and int(parse_float(t.get("layer")) or 0) >= 0:
            for run in outline.clip_line(pts):
                city["roads"].append({"pts": [[round(x, 2), round(z, 2)] for x, z in run], "kind": t["highway"], "width": WIDTH[t["highway"]], "name": t.get("name", ""), "grown": 1})
                count["roads"] = count.get("roads", 0) + 1
    for rid, (t, members) in rels.items():
        kind, more = area(t)
        if rid in known_rels or t.get("type") != "multipolygon" or not kind:
            continue
        for r in stitch_rings([ways[ref][0] for k, ref, role in members if k == "way" and role in ("outer", "") and ref in ways]):
            add(kind, clean_ring(r, nodes), **more, name=t.get("name", ""))
    with open(os.path.join(HERE, "..", "public", "data", "roads-detail.json"), encoding="utf-8") as f:
        courts = json.load(f).get("courts", {})
    for rings in courts.values():
        for r in rings:
            g = Polygon(list(zip(r[::2], r[1::2]))).buffer(0)
            if g.area > 55 and not g.is_empty:
                city["courtyards"].append({"x": round(g.centroid.x, 2), "z": round(g.centroid.y, 2), "r": round(min(9.0, g.area**0.5 * 0.35), 2), "grown": 1})
    with open(CITY + ".tmp", "w", encoding="utf-8") as f:
        json.dump(city, f, separators=(",", ":"), ensure_ascii=False)
    os.replace(CITY + ".tmp", CITY)
    print("added", count, "courtyards", sum(1 for c in city["courtyards"] if c.get("grown")), "tram lines", len(city["tramLines"]))
    print("named water:", sorted({w["name"] for w in city["water"]}), "parks:", sorted({p["name"] for p in city["parks"] if p.get("grown") and p["name"]}))


main()
