#!/usr/bin/env python3
"""
Snaps OSM shop/amenity/hotel POIs to street-facing building facade edges.

Reads scripts/raw_osm_wide.xml + public/data/innere-stadt.json + roads-detail.json (outer blocks), writes public/data/shops.json:
  facades:   {buildingId: [[edge, street, roadKind], ...]}  street-facing edges (original outer order)
  entrances: [{b, e, t, kind}]                                OSM entrance nodes on street edges
  numbers:   [{b, e, t, hn, street}]                           OSM address points on street edges
  pois:      [{b, e, t, cat, kind, name, brand, street, hn}]  t = 0..1 along edge
"""

import json
import math
import os
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_city_data import project  # noqa: E402
from build_streetscape import load_osm, outer_roads  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CITY = os.path.join(ROOT, "public", "data", "innere-stadt.json")
OSM = os.path.join(ROOT, "scripts", "raw_osm_wide.xml")
ROADS = os.path.join(ROOT, "public", "data", "roads-detail.json")
OUT = os.environ.get("OUT") or os.path.join(ROOT, "public", "data", "shops.json")

CELL = 16.0
RAY = 34.0

# Businesses legible in the photographs but missing from OSM: building, edge, t, category, kind, name
EXTRA = [
    # reference/streets/heroes/hochhaus-herrengasse/shop-2.jpg
    ("r2474079", 27, 0.2, "bank", "post_office", "Post 1014 Wien"),
    ("r2474079", 27, 0.68, "restaurant", "restaurant", "Vapiano"),
]

# Panfili Beauty Lounge: Herrengasse 6-8, Stiege 1, Top 32
UPSTAIRS = {"14499887935"}

# Second node of a shop with one front: Five Guys (Graben 30), Haas & Haas (Stephansplatz 4), Mayr & Fessler (Kärntner Straße 37),
# Heindl (Stephansplatz 11), R. Horn (Herrengasse 6-8)
DUPLICATES = {"8622452311", "6167346532", "839051925", "10553924709", "8576066620"}

# Fronts checked by eye where the nearest edge is the wrong one: OSM id -> building, edge, t
PINNED = {
    # Parémi, door left of the arch, 4.10 m from the left corner of Palais Nimptsch.
    # https://commons.wikimedia.org/wiki/File:20250502_Palais_Nimptsch_Vienna.jpg
    "n471037190": ("context-784", 3, 0.774),
    "n4946782429": ("w108563163", 0, 0.9),  # Kessnkeen
    "n478814056": ("w35336495", 14, 1.0),  # Bristol Restaurant
    "n4946782431": ("w108563163", 0, 0.437),  # Schnitzel One
    "n10553849510": ("r151161", 26, 0.0),  # Spielwaren Heinz
    "n9468406863": ("w185196000", 2, 0.9),  # WOKA
    "n6203349011": ("w1435247368", 6, 0.5),  # Prada
    "n10621287894": ("w1435247368", 8, 0.929),  # Brunello Cucinelli
    "n567077588": ("context-588", 29, 0.5),  # MaMaison
}

# Fronts hidden by an undrawn second copy of the house (copyOf in facades.json): building -> street edges
UNCOVERED = {
    "w1435247368": [[7, "Bognergasse", "pedestrian"], [8, "Bognergasse", "pedestrian"]],
}

CATS = {
    "cafe": {"amenity": {"cafe", "ice_cream"}},
    "sweets": {"shop": {"confectionery", "pastry", "chocolate"}},
    "restaurant": {"amenity": {"restaurant", "pub", "biergarten", "food_court"}},
    "fastfood": {"amenity": {"fast_food"}},
    "bar": {"amenity": {"bar", "nightclub"}},
    "hotel": {"tourism": {"hotel", "guest_house", "hostel", "apartment"}},
    "pharmacy": {"amenity": {"pharmacy"}},
    "bank": {"amenity": {"bank", "bureau_de_change"}},
    "fashion": {"shop": {"clothes", "shoes", "bag", "fashion_accessories", "leather", "boutique", "tailor", "fabric"}},
    "jewelry": {"shop": {"jewelry", "watches"}},
    "books": {"shop": {"books", "stationery", "music", "musical_instrument", "newsagent"}},
    "art": {"shop": {"art", "antiques", "collector", "carpet", "frame", "religion"}, "tourism": {"gallery"}},
    "beauty": {"shop": {"cosmetics", "perfumery", "chemist", "hairdresser", "beauty"}},
    "optician": {"shop": {"optician"}},
    "food": {"shop": {"supermarket", "deli", "bakery", "wine", "alcohol", "tea", "coffee", "cheese",
                      "convenience", "beverages", "butcher", "greengrocer", "spices"}},
    "gift": {"shop": {"gift", "souvenir", "interior_decoration", "houseware", "furniture", "lighting", "toys",
                      "kitchen", "glaziery", "craft", "games", "hobby", "photo", "camera", "electronics",
                      "mobile_phone", "computer", "sports", "outdoor", "department_store", "variety_store",
                      "florist", "cannabis", "e-cigarette", "weapons", "erotic", "perfume"}},
    "tobacco": {"shop": {"tobacco"}},
    "cinema": {"amenity": {"cinema", "casino", "theatre"}},
    "vacant": {"shop": {"vacant"}},
}


def classify(tags):
    for cat, spec in CATS.items():
        for k, vals in spec.items():
            if tags.get(k) in vals:
                return cat, tags[k]
    if "shop" in tags and tags["shop"] not in ("no", "yes;vacant"):
        return "gift", tags["shop"]
    return None, None


def seg_dist(px, pz, ax, az, bx, bz):
    dx, dz = bx - ax, bz - az
    L2 = dx * dx + dz * dz or 1e-9
    t = max(0.0, min(1.0, ((px - ax) * dx + (pz - az) * dz) / L2))
    return math.hypot(px - ax - t * dx, pz - az - t * dz), t


def ray_seg(ox, oz, dx, dz, ax, az, bx, bz):
    ex, ez = bx - ax, bz - az
    den = dx * ez - dz * ex
    if abs(den) < 1e-9:
        return None
    t = ((ax - ox) * ez - (az - oz) * ex) / den
    u = ((ax - ox) * dz - (az - oz) * dx) / den
    if t > 0.05 and 0.0 <= u <= 1.0:
        return t
    return None


def point_in_ring(x, z, ring):
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, zi = ring[i]
        xj, zj = ring[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / ((zj - zi) or 1e-12) + xi:
            inside = not inside
        j = i
    return inside


def signed_area(ring):
    a = 0.0
    for i in range(len(ring)):
        x1, z1 = ring[i]
        x2, z2 = ring[(i + 1) % len(ring)]
        a += x1 * z2 - x2 * z1
    return a * 0.5


class Grid:
    def __init__(self):
        self.cells = defaultdict(list)

    def add_seg(self, item, ax, az, bx, bz):
        n = max(1, int(math.hypot(bx - ax, bz - az) / (CELL * 0.5)) + 1)
        seen = set()
        for k in range(n + 1):
            x = ax + (bx - ax) * k / n
            z = az + (bz - az) * k / n
            c = (int(math.floor(x / CELL)), int(math.floor(z / CELL)))
            if c not in seen:
                seen.add(c)
                self.cells[c].append(item)

    def near(self, x, z, r):
        out = set()
        c0x, c0z = int(math.floor((x - r) / CELL)), int(math.floor((z - r) / CELL))
        c1x, c1z = int(math.floor((x + r) / CELL)), int(math.floor((z + r) / CELL))
        for cx in range(c0x, c1x + 1):
            for cz in range(c0z, c1z + 1):
                out.update(self.cells.get((cx, cz), ()))
        return out


def main():
    city = json.load(open(CITY))
    buildings = city["buildings"] + [
        {"id": f"context-{i}", "outer": [list(p) for p in zip(c[2::2], c[3::2])], "isPart": False}
        for i, c in enumerate(json.load(open(ROADS))["context"]) if c[0] > 4]

    ground = [i for i, b in enumerate(buildings) if (b.get("minH") or 0) < 2.5 and len(b["outer"]) >= 3]
    bgrid = Grid()
    for i in ground:
        ring = buildings[i]["outer"]
        for e in range(len(ring)):
            ax, az = ring[e]
            bx, bz = ring[(e + 1) % len(ring)]
            bgrid.add_seg((i, e), ax, az, bx, bz)

    rgrid = Grid()
    road_segs = []
    _, ways, _ = load_osm()
    for r in city["roads"] + outer_roads(ways):
        pts = r["pts"]
        for k in range(len(pts) - 1):
            idx = len(road_segs)
            road_segs.append((pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r["name"], r["kind"]))
            rgrid.add_seg(idx, *pts[k], *pts[k + 1])
    plazas = [p for p in city["plazas"] if p.get("outer")]

    def inside_other(x, z, me):
        for (i, _e) in bgrid.near(x, z, 1.0):
            if i != me and point_in_ring(x, z, buildings[i]["outer"]):
                return True
        return False

    def cast(ox, oz, nx, nz, me):
        hit_b = RAY
        for (i, e) in bgrid.near(ox + nx * RAY * 0.5, oz + nz * RAY * 0.5, RAY * 0.5 + 1):
            if i == me:
                continue
            ring = buildings[i]["outer"]
            ax, az = ring[e]
            bx, bz = ring[(e + 1) % len(ring)]
            t = ray_seg(ox, oz, nx, nz, ax, az, bx, bz)
            if t is not None and t < hit_b:
                hit_b = t
        best = None
        for k in rgrid.near(ox + nx * RAY * 0.5, oz + nz * RAY * 0.5, RAY * 0.5 + 1):
            ax, az, bx, bz, name, kind = road_segs[k]
            t = ray_seg(ox, oz, nx, nz, ax, az, bx, bz)
            if t is not None and t < hit_b:
                if best is None or (name and not best[1]) or (bool(name) == bool(best[1]) and t < best[0]):
                    best = (t, name, kind)
        if best is None:
            for p in plazas:
                if point_in_ring(ox + nx * 3, oz + nz * 3, p["outer"]):
                    return (3.0, p.get("name") or "", "plaza")
        return best

    nested = set()
    for i in ground:
        if not buildings[i]["isPart"]:
            continue
        ring = buildings[i]["outer"]
        cx = sum(p[0] for p in ring) / len(ring)
        cz = sum(p[1] for p in ring) / len(ring)
        for (j, _e) in bgrid.near(cx, cz, 1.0):
            if j != i and not buildings[j]["isPart"] and point_in_ring(cx, cz, buildings[j]["outer"]):
                nested.add(i)
                break

    facades = {}
    edge_info = {}
    for i in ground:
        if i in nested:
            continue
        b = buildings[i]
        ring = b["outer"]
        cw = signed_area(ring) > 0
        street_edges = []
        for e in range(len(ring)):
            ax, az = ring[e]
            bx, bz = ring[(e + 1) % len(ring)]
            L = math.hypot(bx - ax, bz - az)
            if L < 1.5:
                continue
            dx, dz = (bx - ax) / L, (bz - az) / L
            nx, nz = (dz, -dx) if cw else (-dz, dx)
            hits = []
            for f in (0.2, 0.5, 0.8):
                px, pz = ax + (bx - ax) * f, az + (bz - az) * f
                if inside_other(px + nx * 1.2, pz + nz * 1.2, i):
                    continue
                h = cast(px + nx * 0.3, pz + nz * 0.3, nx, nz, i)
                if h:
                    hits.append(h)
            if len(hits) >= 2:
                names = [h[1] for h in hits if h[1]]
                street = max(names, key=lambda n: (names.count(n), -min(h[0] for h in hits if h[1] == n))) if names else ""
                kind = min(hits, key=lambda h: h[0])[2]
                street_edges.append([e, street, kind])
                edge_info[(i, e)] = (street, kind)
        if street_edges:
            facades[b["id"]] = street_edges
    for b_id, extra in UNCOVERED.items():
        facades[b_id] = sorted(facades[b_id] + extra)

    root = ET.parse(OSM).getroot()
    nodes = {}
    for el in root.iter("node"):
        nodes[el.get("id")] = (float(el.get("lon")), float(el.get("lat")))

    def snap(x, z, street, max_d=26.0):
        best = None
        for (i, e) in bgrid.near(x, z, max_d):
            if (i, e) not in edge_info:
                continue
            ring = buildings[i]["outer"]
            ax, az = ring[e]
            bx, bz = ring[(e + 1) % len(ring)]
            d, t = seg_dist(x, z, ax, az, bx, bz)
            if d > max_d:
                continue
            s = d
            if point_in_ring(x, z, ring):
                s -= 4.0
            es = edge_info[(i, e)][0]
            if street and es and es != street:
                s += 14.0
            if best is None or s < best[0]:
                best = (s, i, e, t)
        return best

    pois = []
    entrances = []
    numbers = []
    for el in root:
        if el.tag not in ("node", "way"):
            continue
        tags = {t.get("k"): t.get("v") for t in el.findall("tag")}
        if el.tag == "node":
            lon, lat = nodes[el.get("id")]
        else:
            refs = [nd.get("ref") for nd in el.findall("nd") if nd.get("ref") in nodes]
            if not refs or "building" in tags and not ("shop" in tags or "amenity" in tags):
                continue
            lon = sum(nodes[r][0] for r in refs) / len(refs)
            lat = sum(nodes[r][1] for r in refs) / len(refs)
        x, z = project(lon, lat)

        if el.tag == "node" and "addr:housenumber" in tags and not any(
                k in tags for k in ("shop", "amenity", "tourism", "office", "craft")):
            hit = snap(x, z, tags.get("addr:street", ""), 8.0)
            if hit:
                numbers.append({"b": buildings[hit[1]]["id"], "e": hit[2], "t": round(hit[3], 3),
                                "hn": tags["addr:housenumber"], "street": tags.get("addr:street", "")})

        if el.tag == "node" and "entrance" in tags and tags["entrance"] in ("main", "yes", "home", "service", "garage"):
            hit = snap(x, z, tags.get("addr:street", ""), 2.5)
            if hit:
                entrances.append({"b": buildings[hit[1]]["id"], "e": hit[2], "t": round(hit[3], 3),
                                  "kind": tags["entrance"]})
            continue

        cat, kind = classify(tags)
        if not cat or el.get("id") in UPSTAIRS | DUPLICATES:
            continue
        lvl = tags.get("level", "0").split(";")[0]
        try:
            if float(lvl) >= 1:
                continue
            # shops of the underground passages have no street front; cellar bars with an address do
            if float(lvl) < 0 and ";" not in tags["level"] and "addr:housenumber" not in tags:
                continue
        except ValueError:
            pass
        if "Stock" in tags.get("addr:housenumber", "") or "/" in tags.get("addr:door", ""):
            continue
        hit = snap(x, z, tags.get("addr:street", ""))
        if not hit:
            continue
        _s, i, e, t = hit
        b, e, t = PINNED.get(f"{el.tag[0]}{el.get('id')}", (buildings[i]["id"], e, t))
        pois.append({
            "b": b, "e": e, "t": round(t, 3), "cat": cat, "kind": kind,
            "name": tags.get("name", ""), "brand": tags.get("brand", ""),
            "street": tags.get("addr:street", ""), "hn": tags.get("addr:housenumber", ""),
            "osm": f"{el.tag[0]}{el.get('id')}",
        })

    for b, e, t, cat, kind, name in EXTRA:
        pois.append({"b": b, "e": e, "t": t, "cat": cat, "kind": kind, "name": name, "brand": "", "street": "", "hn": "",
                     "osm": f"photo:{name}"})

    pois.sort(key=lambda p: (p["b"], p["e"], p["t"]))
    json.dump({"facades": facades, "entrances": entrances, "numbers": numbers, "pois": pois},
              open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
    by = defaultdict(int)
    for p in pois:
        by[p["cat"]] += 1
    print(f"{len(facades)} buildings with street edges, {len(entrances)} entrances, {len(numbers)} numbers, {len(pois)} POIs")
    print(dict(sorted(by.items(), key=lambda kv: -kv[1])))


if __name__ == "__main__":
    main()
