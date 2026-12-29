#!/usr/bin/env python3
"""
Lists the ordinary houses that have no note in public/data/facades.json yet, by quarter, for reading their fronts off photographs:
<folder>/<quarter>.json, {id: {"name", "address", "at": [x, z], "area", "h", "streets": [[street, length of front in m], …]}}.
Usage: facade_quarters.py <folder>
"""
import glob
import json
import math
import os
import sys

from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

import outline

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


def load(name):
    with open(os.path.join(ROOT, name), encoding="utf-8") as f:
        return json.load(f)


def quarter(x, z):
    if abs(x) < 480 and -420 < z < 330:
        return "mitte"
    if x < -640:
        return "rathaus"
    if z > 330 or z > 150 and x < -300 or z > 60 and x > 480:
        return "sued"
    if x > 480 and z > -470:
        return "stubenring"
    if x > 180:
        return "fleischmarkt"
    if x > -160:
        return "salzgries"
    return "schotten"


def main():
    detail, notes, meta = load("public/data/roads-detail.json"), load("public/data/facades.json"), load("public/data/context-meta.json")
    taken = set(json.dumps(load("src/geometry/replaced.json")).replace('"', " ").replace(",", " ").split())
    for f in glob.glob(os.path.join(ROOT, "src/geometry/landmarks/*.json")):
        taken |= set(load(f)["replaces"])
    roads = [(r["name"], LineString(r["pts"])) for r in load("public/data/innere-stadt.json")["roads"] if r.get("name") and len(r["pts"]) > 1]
    tree = STRtree([r[1] for r in roads])
    out = {}
    for i, b in enumerate(outline.context_houses(detail)):
        shape = Polygon(b["outer"]).buffer(0)
        if b["id"] in notes or b["id"] in taken or b["h"] < 6 or shape.area < 45:
            continue
        streets = {}
        for p, q in zip(b["outer"], b["outer"][1:] + b["outer"][:1]):
            l = math.dist(p, q)
            if l < 2:
                continue
            m = Point((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
            near = [j for j in tree.query(m.buffer(26)) if roads[j][1].distance(m) < 26]
            # the front looks at the street: nothing of the house in between
            near = [(roads[j][1].distance(m), roads[j][0]) for j in near if LineString([m, roads[j][1].interpolate(roads[j][1].project(m))]).intersection(shape).length < 0.5]
            if near:
                streets[min(near)[1]] = streets.get(min(near)[1], 0) + l
        c = shape.representative_point()
        out.setdefault(quarter(c.x, c.y), {})[b["id"]] = {
            "name": meta[i][0], "address": meta[i][1], "at": [round(c.x), round(c.y)], "area": round(shape.area), "h": b["h"],
            "streets": sorted(([k, round(v)] for k, v in streets.items()), key=lambda s: -s[1])}
    os.makedirs(sys.argv[1], exist_ok=True)
    for k, v in out.items():
        with open(os.path.join(sys.argv[1], k + ".json"), "w", encoding="utf-8") as f:
            f.write("{\n" + ",\n".join(f"{json.dumps(i)}: {json.dumps(e, ensure_ascii=False)}" for i, e in v.items()) + "\n}\n")
        print(k, len(v), "houses,", sum(bool(e["streets"]) for e in v.values()), "on a street")


main()
