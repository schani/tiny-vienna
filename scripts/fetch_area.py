#!/usr/bin/env python3
"""
Fetches the raw data of ground the outline (outline.py) has grown over and adds it to the files on disk. What is there already
stays as it is, so that ids, handmade notes and corrections keep their meaning: only things outside the old area are added.
Sources: OpenStreetMap by the Overpass API (ODbL); Stadt Wien - data.wien.gv.at (CC BY 4.0): WFS layers, LOD2.1 roof model and
building model by tiles of 500 m, orthophoto 2025. Needs numpy, shapely, pillow. Arguments: any of osm, wfs, tiles, photo.
"""
import concurrent.futures
import glob
import io
import json
import os
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

import numpy as np
from PIL import Image

import outline
from build_city_data import project

HERE = os.path.dirname(os.path.abspath(__file__))
AGENT = {"User-Agent": "Mozilla/5.0 (tiny-city-map-research/0.1)"}
BOX = (16.3545, 48.1988, 16.3857, 48.2193)  # west, south, east, north
WIDE = (16.3590, 48.1995, 16.3805, 48.2125)  # what raw_osm_wide.xml held before the outline became the whole district


def get(url, data=None, timeout=180, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=AGENT), timeout=timeout) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            print("  again:", url[:90], e)
            time.sleep(4 * (i + 1))


def osm():
    path = os.path.join(HERE, "raw_osm_wide.xml")
    w, s, e, n = BOX
    query = f"[out:xml][timeout:170];(node({s},{w},{n},{e});way({s},{w},{n},{e});relation({s},{w},{n},{e}););out meta;>;out meta;"
    new = ET.fromstring(get("https://overpass-api.de/api/interpreter", urllib.parse.urlencode({"data": query}).encode(), 200))
    root = ET.parse(path).getroot()
    have = {(x.tag, x.get("id")) for x in root}
    outside = {x.get("id") for x in new.iter("node")
               if not (WIDE[0] <= float(x.get("lon")) <= WIDE[2] and WIDE[1] <= float(x.get("lat")) <= WIDE[3])}
    ways = [x for x in new.iter("way") if ("way", x.get("id")) not in have and any(nd.get("ref") in outside for nd in x.iter("nd"))]
    need = {nd.get("ref") for x in ways for nd in x.iter("nd")}
    grown = {x.get("id") for x in ways}
    rels = [x for x in new.iter("relation") if ("relation", x.get("id")) not in have
            and any(m.get("ref") in grown for m in x.iter("member") if m.get("type") == "way")]
    seen = set()
    count = {}
    for x in [x for x in new.iter("node") if x.get("id") in outside or x.get("id") in need] + ways + rels:
        key = (x.tag, x.get("id"))
        if key in have or key in seen:
            continue
        seen.add(key)
        x.tail = "\n "
        root.append(x)
        count[x.tag] = count.get(x.tag, 0) + 1
    root[:] = sorted(root, key=lambda x: ("node", "way", "relation").index(x.tag) if x.tag in ("node", "way", "relation") else -1)
    ET.ElementTree(root).write(path, encoding="utf-8", xml_declaration=True)
    print("osm: added", count)


def first(g):
    c = g["coordinates"]
    while isinstance(c[0], list):
        c = c[0]
    return c


def points(g):
    out = []

    def walk(c):
        if isinstance(c[0], (int, float)):
            out.append(project(c[0], c[1]))
        else:
            for d in c:
                walk(d)

    walk(g["coordinates"])
    return out


def layer(job):
    """a file grows by the features that lie outside the box its own features fill"""
    path, name = job
    with open(path, encoding="utf-8") as f:
        old = json.load(f)
    base = ("https://data.wien.gv.at/daten/geo?service=WFS&version=1.1.0&request=GetFeature"
            f"&typeName=ogdwien:{name}&srsName=EPSG:4326&outputFormat=json")
    w, s, e, n_ = BOX
    # the server is often overloaded and then answers 500; it gives nothing at all for too many trees
    n = 4 if name == "BAUMKATOGD" else 1
    data = {"features": []}
    for i, j in ((i, j) for i in range(n) for j in range(n)):
        part = [w0 + (w1 - w0) * k / n for w0, w1, k in ((s, n_, j), (w, e, i), (s, n_, j + 1), (w, e, i + 1))]
        for _ in range(90):
            try:
                data["features"] += json.loads(get(base + "&bbox={:.6f},{:.6f},{:.6f},{:.6f},urn:ogc:def:crs:EPSG::4326".format(*part), tries=1))["features"]
                break
            except Exception:  # noqa: BLE001
                time.sleep(1.5)
        else:
            data = None
            break
    if data is None:
        return f"{name}: no answer"
    ids = {f.get("id") for f in old["features"]}
    was = [p for f in old["features"] if f.get("geometry") for p in [points(f["geometry"])]]
    if name.startswith(("SIS", "FMZK", "GSTG", "STRASSEN", "RADWEGE", "BEGEG", "FUSS", "KURZ", "LADE")):
        half = (534.0, 577.0)  # DL_BBOX of build_roads.py
    else:
        half = (446.0, 494.0)  # BBOX of build_streetscape.py
        if name in ("BAUMKATOGD", "OEFFHALTESTOGD") and was:
            half = (max(abs(p[0][0]) for p in was), max(abs(p[0][1]) for p in was))
    added = 0
    for f in data["features"]:
        if not f.get("geometry") or f.get("id") in ids:
            continue
        p = points(f["geometry"])
        if all(abs(x) <= half[0] and abs(z) <= half[1] for x, z in p) or not (BOX[0] <= first(f["geometry"])[0] <= BOX[2]):
            continue
        if not any(outline.inside(x, z, -40) for x, z in p[:: max(1, len(p) // 12)]):
            continue
        ids.add(f.get("id"))
        old["features"].append(f)
        added += 1
    if added:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(old, f, ensure_ascii=False, separators=(",", ":"))
    return f"{name}: {len(was)} + {added} (of {len(data['features'])})"


def wfs():
    jobs = [(p, os.path.basename(p)[:-5]) for p in glob.glob(os.path.join(HERE, "ogd", "*OGD.json"))]
    jobs += [(p, os.path.basename(p)[4:-5]) for p in glob.glob(os.path.join(HERE, "raw_ogd", "raw_*OGD.json"))]
    jobs += [(os.path.join(HERE, "raw_trees.json"), "BAUMKATOGD"), (os.path.join(HERE, "raw_stops.json"), "OEFFHALTESTOGD")]
    done = os.path.join(HERE, "ogd", "grown.json")
    names = json.load(open(done)) if os.path.exists(done) else []
    for job in jobs:
        if os.path.basename(job[0]) in names:
            continue
        line = layer(job)
        print(line, flush=True)
        if "no answer" not in line:
            names.append(os.path.basename(job[0]))
            with open(done, "w") as f:
                json.dump(names, f)


def tiles():
    from build_roofs import tiles as names

    base = "https://www.wien.gv.at/ma41datenviewer/downloads/geodaten/"
    for t in names():
        for path, url in ((f"raw_lod2/{t}.zip", f"{base}lod2_gml/{t}_lod2_gml.zip"), (f"raw_fmzk/{t}_bkm.zip", f"{base}fmzk_bkm/{t}_bkm.zip")):
            p = os.path.join(HERE, path)
            if os.path.exists(p):
                continue
            try:
                data = get(url, tries=2)
            except Exception as e:  # noqa: BLE001
                print("missing", path, e)
                continue
            with open(p, "wb") as f:
                f.write(data)
            print(path, len(data), flush=True)


def photo():
    """the tiles of zoom 20 the roofs are read from, and wide-z19.jpg, one picture of the whole outline, for the streets"""
    from roof_survey import Survey

    x, z = (v.ravel() for v in np.meshgrid(np.arange(outline.X0 - 60, outline.X1 + 60, 5.0), np.arange(outline.Z0 - 60, outline.Z1 + 60, 5.0)))
    import shapely

    near = shapely.contains_xy(outline.OUTLINE.buffer(45), x, z)
    px, py = Survey.pixel(x[near], z[near])
    want = sorted(set(zip((px // 256).astype(int).tolist(), (py // 256).astype(int).tolist())))
    want = [(a, b) for a, b in want if not os.path.exists(Survey.tile_path(a, b))]
    print("photo tiles", len(want), flush=True)

    def one(t):
        data = get(f"https://mapsneu.wien.gv.at/wmts/lb/farbe/google3857/20/{t[1]}/{t[0]}.jpeg", timeout=40)
        Image.open(io.BytesIO(data)).verify()
        with open(Survey.tile_path(*t), "wb") as f:
            f.write(data)
        time.sleep(0.25)

    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        for i, _ in enumerate(pool.map(one, want)):
            if i % 400 == 0:
                print(" ", i, flush=True)


if __name__ == "__main__":
    for step in sys.argv[1:] or ["osm", "wfs", "tiles", "photo"]:
        {"osm": osm, "wfs": wfs, "tiles": tiles, "photo": photo}[step]()
