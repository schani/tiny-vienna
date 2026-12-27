#!/usr/bin/env python3
"""
Builds a compact local-metric JSON dataset for the Tiny Vienna (1st District / Innere Stadt)
real-time procedural 3D POC from:
  1. OpenStreetMap (api.openstreetmap.org /api/0.6/map)
  2. Stadt Wien Open Government Data (data.wien.gv.at):
     - ogdwien:BAUMKATOGD (Municipal Tree Cadastre with heights & crown diameters)
     - ogdwien:OEFFHALTESTOGD (Wiener Linien transit stops)

Outputs: public/data/innere-stadt.json
"""

import json
import math
import os
import re
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS_DIR = os.path.join(ROOT_DIR, "scripts")
OUT_PATH = os.path.join(ROOT_DIR, "public", "data", "innere-stadt.json")

# ~815 m x 910 m slice of 1st District:
# Stephansdom, Graben, Peterskirche, Kohlmarkt, Hofburg/Michaelerplatz,
# Kärntner Straße, Neuer Markt, Albertina, Burggarten, Wiener Staatsoper & Opernring
BBOX = (16.3645, 48.2020, 16.3755, 48.2102)  # minLon, minLat, maxLon, maxLat
CENTER_LAT = (BBOX[1] + BBOX[3]) * 0.5  # 48.2061
CENTER_LON = (BBOX[0] + BBOX[2]) * 0.5  # 16.3700

METERS_PER_DEG_LAT = 111195.0
METERS_PER_DEG_LON = 111195.0 * math.cos(math.radians(CENTER_LAT))


def project(lon: float, lat: float):
    """Project WGS84 (lon, lat) -> local Three.js metric (x=East, z=South)."""
    x = (lon - CENTER_LON) * METERS_PER_DEG_LON
    z = -(lat - CENTER_LAT) * METERS_PER_DEG_LAT
    return (round(x, 2), round(z, 2))


def ensure_downloads():
    headers = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"}
    osm_path = os.path.join(SCRIPTS_DIR, "raw_osm.xml")
    if not os.path.exists(osm_path):
        url = f"https://api.openstreetmap.org/api/0.6/map?bbox={BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]}"
        print("Downloading OSM data...")
        req = urllib.request.Request(url, headers={"User-Agent": "TinyViennaPOC/1.0"})
        with urllib.request.urlopen(req, timeout=30) as r:
            with open(osm_path, "wb") as f:
                f.write(r.read())

    for name, layer in [("trees", "ogdwien:BAUMKATOGD"), ("stops", "ogdwien:OEFFHALTESTOGD")]:
        p = os.path.join(SCRIPTS_DIR, f"raw_{name}.json")
        if not os.path.exists(p):
            url = (
                "https://data.wien.gv.at/daten/geo?service=WFS&version=1.1.0"
                f"&request=GetFeature&typeName={layer}&srsName=EPSG:4326&outputFormat=json"
                f"&cql_filter=BBOX(SHAPE,{BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]},'EPSG:4326')"
            )
            print(f"Downloading Vienna OGD {layer}...")
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=20) as r:
                with open(p, "wb") as f:
                    f.write(r.read())


def parse_meters(val: str | None) -> float | None:
    if not val:
        return None
    s = val.strip().lower().replace(",", ".")
    m = re.match(r"^(-?\d+(?:\.\d+)?)\s*(m|ft|'|cm)?", s)
    if not m:
        return None
    num = float(m.group(1))
    unit = m.group(2)
    if unit in ("ft", "'"):
        return num * 0.3048
    if unit == "cm":
        return num * 0.01
    return num


def parse_float(val: str | None) -> float | None:
    if not val:
        return None
    s = val.strip().replace(",", ".")
    m = re.match(r"^(-?\d+(?:\.\d+)?)", s)
    return float(m.group(1)) if m else None


def stitch_rings(way_node_lists: list[list[str]]) -> list[list[str]]:
    """Stitch open or closed OSM member ways into closed rings of node IDs."""
    rings = []
    open_chains = []
    for nids in way_node_lists:
        if len(nids) < 2:
            continue
        if nids[0] == nids[-1] and len(nids) >= 4:
            rings.append(nids)
        else:
            open_chains.append(list(nids))

    while open_chains:
        chain = open_chains.pop(0)
        changed = True
        while changed and chain[0] != chain[-1]:
            changed = False
            for i, other in enumerate(open_chains):
                if other[0] == chain[-1]:
                    chain.extend(other[1:])
                    open_chains.pop(i)
                    changed = True
                    break
                elif other[-1] == chain[-1]:
                    chain.extend(reversed(other[:-1]))
                    open_chains.pop(i)
                    changed = True
                    break
                elif other[-1] == chain[0]:
                    chain = other[:-1] + chain
                    open_chains.pop(i)
                    changed = True
                    break
                elif other[0] == chain[0]:
                    chain = list(reversed(other[1:])) + chain
                    open_chains.pop(i)
                    changed = True
                    break
        if len(chain) >= 4:
            if chain[0] != chain[-1]:
                chain.append(chain[0])
            rings.append(chain)
    return rings


def polygon_area(pts: list[tuple[float, float]]) -> float:
    a = 0.0
    n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        a += x1 * y2 - x2 * y1
    return a * 0.5


def point_in_poly(x: float, y: float, poly: list[tuple[float, float]]) -> bool:
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / ((yj - yi) or 1e-12) + xi):
            inside = not inside
        j = i
    return inside


def poly_bbox(pts: list[tuple[float, float]]):
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return (min(xs), min(ys), max(xs), max(ys))


def bbox_intersects(a, b) -> bool:
    return not (a[2] < b[0] or a[0] > b[2] or a[3] < b[1] or a[1] > b[3])


def poly_centroid(pts: list[tuple[float, float]]):
    if not pts:
        return (0.0, 0.0)
    return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))


def clean_ring(node_ids: list[str], nodes_map: dict) -> list[tuple[float, float]]:
    pts = []
    for nid in node_ids:
        if nid not in nodes_map:
            continue
        p = nodes_map[nid]
        if not pts or pts[-1] != p:
            pts.append(p)
    if len(pts) >= 2 and pts[0] == pts[-1]:
        pts.pop()
    return pts


COMPASS_DEG = {
    "n": 0.0, "nne": 22.5, "ne": 45.0, "ene": 67.5,
    "e": 90.0, "ese": 112.5, "se": 135.0, "sse": 157.5,
    "s": 180.0, "ssw": 202.5, "sw": 225.0, "wsw": 247.5,
    "w": 270.0, "wnw": 292.5, "nw": 315.0, "nnw": 337.5,
}


def parse_roof_direction(val: str | None) -> float | None:
    if not val:
        return None
    s = val.strip().lower()
    if s in COMPASS_DEG:
        return COMPASS_DEG[s]
    m = re.match(r"^(-?\d+(?:\.\d+)?)", s)
    if m:
        return float(m.group(1)) % 360.0
    return None


def extract_building_meta(tags: dict, osm_id: str, is_part: bool, area_m2: float = 100.0):
    # Heights & levels (Viennese 1st district Gründerzeit buildings have tall ~3.8m stories!)
    h = parse_meters(tags.get("height")) or parse_meters(tags.get("building:height"))
    min_h = parse_meters(tags.get("min_height")) or 0.0
    levels = parse_float(tags.get("building:levels"))
    min_levels = parse_float(tags.get("building:min_level"))
    roof_levels = parse_float(tags.get("roof:levels")) or 0.0
    roof_h = parse_meters(tags.get("roof:height"))

    if min_h == 0.0 and min_levels and min_levels > 0:
        min_h = min_levels * 3.8

    has_explicit_h = (h is not None) or (levels is not None)

    btype = tags.get("building:part") if is_part else tags.get("building")
    name_l = (tags.get("name") or "").lower()
    if h is None:
        if levels is not None:
            h = max(3.5, levels * 3.7 + 1.2) + (roof_h if roof_h else roof_levels * 2.6)
        elif btype in ("church", "cathedral"):
            h = 28.0
        elif btype in ("roof", "kiosk", "shed", "garage", "elevator", "toilets", "hut", "shelter", "pavilion"):
            h = 3.6
        elif "mahnmal" in name_l or "denkmal" in name_l:
            h = 4.5
        elif not is_part and area_m2 < 58.0:
            # Tiny un-heighted footprints (U-Bahn entrances, newsstands, kiosks) should never become 22m towers!
            h = 3.8
        else:
            h = 22.0  # typical Innere Stadt Gründerzeit cornice + roof

    roof_shape = (tags.get("roof:shape") or "").lower().strip()
    # Wiener Staatsoper's main auditorium (w1022714396) is tagged roof:shape=dome in OSM,
    # but in reality is a stepped French-Renaissance curved mansard pavilion roof!
    if osm_id == "w1022714396" or (roof_shape == "dome" and area_m2 > 1200.0):
        roof_shape = "mansard"
        if roof_h is not None:
            roof_h = min(roof_h, 9.5)
    elif roof_shape == "round":
        roof_shape = "mansard"

    # Per OSM Simple 3D Buildings (S3DB):
    # - Small/elevated building:parts & Stephansdom stone tower tiers without roof:shape stay flat
    # - Whole buildings & large historic palace wings (>=250 m², e.g. Hofburg/Albertina) infer pitched Viennese roofs
    if not roof_shape:
        if is_part and ("stephan" in name_l or min_h > 0 or area_m2 < 250.0):
            roof_shape = "flat"
        elif h >= 12.0 and btype not in ("roof", "glasshouse", "greenhouse", "elevator", "kiosk"):
            roof_shape = "hipped"
        else:
            roof_shape = "flat"

    roof_dir = parse_roof_direction(tags.get("roof:direction"))

    if roof_h is None:
        if roof_shape == "flat":
            roof_h = 0.0
        elif roof_levels > 0:
            roof_h = roof_levels * 2.7
        elif roof_shape in ("dome", "onion"):
            roof_h = min(14.0, max(4.0, (h - min_h) * 0.45))
        elif roof_shape == "pyramidal":
            roof_h = min(40.0, max(4.0, (h - min_h) * 0.5))
        else:
            roof_h = min(6.2, max(2.6, (h - min_h) * 0.22))

    # Clamp roof height so wall height doesn't collapse unless it's a pure roof/spire part
    total_span = max(1.0, h - min_h)
    if roof_shape != "flat":
        if is_part and tags.get("building:part") == "roof":
            roof_h = total_span
        elif roof_h > total_span * 0.85:
            roof_h = total_span * 0.85

    addr_parts = []
    if tags.get("addr:street"):
        hn = tags.get("addr:housenumber", "")
        addr_parts.append(f"{tags['addr:street']} {hn}".strip())
    address = ", ".join(addr_parts)

    return {
        "id": osm_id,
        "name": tags.get("name") or tags.get("name:de") or "",
        "address": address,
        "btype": btype or "yes",
        "minH": round(min_h, 2),
        "h": round(h, 2),
        "levels": levels,
        "roofShape": roof_shape,
        "roofH": round(roof_h, 2),
        "roofOrient": (tags.get("roof:orientation") or "").lower(),
        "roofDir": round(roof_dir, 1) if roof_dir is not None else None,
        "roofColor": tags.get("roof:colour") or tags.get("roof:color") or "",
        "roofMat": tags.get("roof:material") or "",
        "wallColor": tags.get("building:colour") or tags.get("building:color") or "",
        "wallMat": tags.get("building:material") or "",
        "isPart": is_part,
        "_hasExplicitH": has_explicit_h,
    }


def parse_height_band(txt: str | None, fallback: float) -> float:
    if not txt:
        return fallback
    nums = [float(x) for x in re.findall(r"\d+(?:\.\d+)?", txt)]
    if len(nums) >= 2:
        return (nums[0] + nums[1]) * 0.5
    if len(nums) == 1:
        return nums[0]
    return fallback


def main():
    ensure_downloads()

    root = ET.parse(os.path.join(SCRIPTS_DIR, "raw_osm.xml")).getroot()

    nodes = {}
    node_tags = {}
    for n in root.findall("node"):
        nid = n.attrib["id"]
        lon = float(n.attrib["lon"])
        lat = float(n.attrib["lat"])
        nodes[nid] = project(lon, lat)
        tags = {t.attrib["k"]: t.attrib["v"] for t in n.findall("tag")}
        if tags:
            node_tags[nid] = tags

    ways = {}
    way_tags = {}
    for w in root.findall("way"):
        wid = w.attrib["id"]
        nds = [nd.attrib["ref"] for nd in w.findall("nd")]
        ways[wid] = nds
        tags = {t.attrib["k"]: t.attrib["v"] for t in w.findall("tag")}
        if tags:
            way_tags[wid] = tags

    relations = []
    for r in root.findall("relation"):
        rid = r.attrib["id"]
        tags = {t.attrib["k"]: t.attrib["v"] for t in r.findall("tag")}
        members = [(m.attrib["type"], m.attrib["ref"], m.attrib.get("role", "")) for m in r.findall("member")]
        relations.append((rid, tags, members))

    # Track building outlines replaced by type=building relations
    skip_outline_ways = set()
    skip_outline_rels = set()
    part_parent_names = {}  # way/rel id -> parent landmark name

    for rid, tags, members in relations:
        if tags.get("type") == "building":
            parent_name = tags.get("name", "")
            has_parts = any(role == "part" for _, _, role in members)
            if has_parts:
                for mtype, mref, role in members:
                    if role == "outline":
                        if mtype == "way":
                            skip_outline_ways.add(mref)
                        elif mtype == "relation":
                            skip_outline_rels.add(mref)
                    elif role == "part" and parent_name:
                        part_parent_names[(mtype, mref)] = parent_name

    # Collect buildings & building:parts
    buildings_raw = []  # non-part buildings
    parts_raw = []      # building:part elements
    multipoly_member_ways = set()

    # 1) Multipolygon buildings & building:parts
    for rid, tags, members in relations:
        if tags.get("type") != "multipolygon":
            continue
        is_part = "building:part" in tags and tags.get("building:part") != "no"
        is_bld = "building" in tags and tags.get("building") != "no"
        if not (is_part or is_bld):
            continue
        if not is_part and rid in skip_outline_rels:
            continue

        outer_ways = [ways[ref] for t, ref, role in members if t == "way" and role in ("outer", "") and ref in ways]
        inner_ways = [ways[ref] for t, ref, role in members if t == "way" and role == "inner" and ref in ways]
        for t, ref, _ in members:
            if t == "way":
                multipoly_member_ways.add(ref)

        outer_rings = [clean_ring(r, nodes) for r in stitch_rings(outer_ways)]
        outer_rings = [r for r in outer_rings if len(r) >= 3 and abs(polygon_area(r)) > 4.0]
        inner_rings = [clean_ring(r, nodes) for r in stitch_rings(inner_ways)]
        inner_rings = [r for r in inner_rings if len(r) >= 3 and abs(polygon_area(r)) > 2.0]

        for o_ring in outer_rings:
            ob = poly_bbox(o_ring)
            o_area = abs(polygon_area(o_ring))
            meta = extract_building_meta(tags, f"r{rid}", is_part, o_area)
            if not meta["name"] and ("relation", rid) in part_parent_names:
                meta["name"] = part_parent_names[("relation", rid)]
            # Assign inner holes that fall inside this outer ring
            holes = []
            for ir in inner_rings:
                cx, cy = poly_centroid(ir)
                if point_in_poly(cx, cy, o_ring):
                    holes.append(ir)
            entry = {**meta, "outer": o_ring, "holes": holes, "_bbox": ob, "_area": o_area}
            if is_part:
                parts_raw.append(entry)
            else:
                buildings_raw.append(entry)

    # 2) Simple way buildings & building:parts
    for wid, nds in ways.items():
        tags = way_tags.get(wid)
        if not tags:
            continue
        is_part = "building:part" in tags and tags.get("building:part") != "no"
        is_bld = "building" in tags and tags.get("building") != "no"
        if not (is_part or is_bld) or tags.get("location") == "underground":
            continue
        if not is_part and (wid in skip_outline_ways or wid in multipoly_member_ways):
            continue
        # Skip Pestsäule generic building box (we render a bespoke sculpted baroque monument!)
        if wid == "107803504":
            continue
        if len(nds) < 4 or nds[0] != nds[-1]:
            continue
        ring = clean_ring(nds, nodes)
        min_area = 0.8 if is_part else 3.0
        r_area = abs(polygon_area(ring))
        if len(ring) < 3 or r_area < min_area:
            continue

        meta = extract_building_meta(tags, f"w{wid}", is_part, r_area)
        parent_nm = part_parent_names.get(("way", wid))
        if parent_nm:
            if not meta["name"]:
                meta["name"] = parent_nm
            elif parent_nm.lower() not in meta["name"].lower():
                meta["name"] = f"{parent_nm} · {meta['name']}"
        entry = {**meta, "outer": ring, "holes": [], "_bbox": poly_bbox(ring), "_area": r_area}
        if is_part:
            parts_raw.append(entry)
        else:
            buildings_raw.append(entry)

    # S3DB spatial deduplication: if a parent building is substantially covered by building:parts
    # (e.g., Staatsoper, Peterskirche, Hofburg wings), inherit its name onto parts and drop the coarse shell
    kept_buildings = []
    skipped_by_parts = 0
    for b in buildings_raw:
        bb = b["_bbox"]
        overlapping_parts = []
        for p in parts_raw:
            if not bbox_intersects(bb, p["_bbox"]):
                continue
            pcx, pcy = poly_centroid(p["outer"])
            if point_in_poly(pcx, pcy, b["outer"]):
                overlapping_parts.append(p)
        if overlapping_parts:
            part_area = sum(p["_area"] for p in overlapping_parts)
            # Propagate building name/address to unnamed parts inside it
            for p in overlapping_parts:
                if not p["name"] and b["name"]:
                    p["name"] = b["name"]
                if not p["address"] and b["address"]:
                    p["address"] = b["address"]
            if part_area >= b["_area"] * 0.45:
                skipped_by_parts += 1
                continue
        kept_buildings.append(b)

    all_buildings = kept_buildings + parts_raw

    # Helper to extract clockwise-normalized directed edges of a polygon
    def directed_edges(ring):
        a = polygon_area(ring)
        pts = ring if a > 0 else list(reversed(ring))
        return {(pts[i], pts[(i + 1) % len(pts)]) for i in range(len(pts))}

    # Rule A: Remove un-heighted duplicate wing parts (like Hofburg's Neue Burg / Leopoldinischer Trakt
    # named wing outlines that sit directly on top of explicit-height 3D building:parts!)
    edge_sets = [directed_edges(b["outer"]) for b in all_buildings]
    drop_indices = set()
    for i, bi in enumerate(all_buildings):
        if i in drop_indices or not bi["isPart"] or bi.get("_hasExplicitH"):
            continue
        ei = edge_sets[i]
        for j, bj in enumerate(all_buildings):
            if i == j or j in drop_indices or not bj.get("_hasExplicitH"):
                continue
            if not bbox_intersects(bi["_bbox"], bj["_bbox"]):
                continue
            shared = len(ei & edge_sets[j])
            if shared >= 3:
                # Inherit wing name onto the heighted 3D part before dropping duplicate
                if bi["name"] and (not bj["name"] or bj["name"] == "Hofburg"):
                    bj["name"] = bi["name"]
                drop_indices.add(i)
                break

    all_buildings = [b for idx, b in enumerate(all_buildings) if idx not in drop_indices]

    # Rule B: Resolve any remaining coplanar same-direction wall overlaps (stepped tiers like Staatsoper /
    # Hochhaus Herrengasse or partial shell+part overlaps) by assigning an explicit micro-inset rank
    # so two coplanar facades NEVER share the exact same Z depth!
    edge_sets = [directed_edges(b["outer"]) for b in all_buildings]
    edge_owners = defaultdict(list)
    for idx, es in enumerate(edge_sets):
        for e in es:
            edge_owners[e].append(idx)

    # Group buildings that share same-direction edges AND overlap vertically
    conflict_rank = [0] * len(all_buildings)
    for e, owners in edge_owners.items():
        if len(owners) < 2:
            continue
        # Sort so taller / narrower / explicit parts sit cleanly proud of shorter / broader shells
        owners_sorted = sorted(
            owners,
            key=lambda idx: (
                0 if all_buildings[idx]["isPart"] else 1,
                -all_buildings[idx]["h"],
                all_buildings[idx]["_area"],
            ),
        )
        for rank, idx in enumerate(owners_sorted):
            if rank > 0:
                # Check vertical overlap with an earlier owner
                bi = all_buildings[idx]
                for prev in owners_sorted[:rank]:
                    bp = all_buildings[prev]
                    if bi["minH"] < bp["h"] - 0.1 and bp["minH"] < bi["h"] - 0.1:
                        conflict_rank[idx] = max(conflict_rank[idx], rank)
                        break

    def inset_ring_micro(ring, dist):
        if dist <= 0 or len(ring) < 3:
            return ring
        cw = polygon_area(ring) > 0
        pts = ring if cw else list(reversed(ring))
        n = len(pts)
        out = []
        for i in range(n):
            prev = pts[(i - 1) % n]
            curr = pts[i]
            nxt = pts[(i + 1) % n]
            e1x, e1z = curr[0] - prev[0], curr[1] - prev[1]
            l1 = math.hypot(e1x, e1z) or 1.0
            n1x, n1z = -e1z / l1, e1x / l1
            e2x, e2z = nxt[0] - curr[0], nxt[1] - curr[1]
            l2 = math.hypot(e2x, e2z) or 1.0
            n2x, n2z = -e2z / l2, e2x / l2
            bx, bz = n1x + n2x, n1z + n2z
            bl = math.hypot(bx, bz) or 1.0
            bx, bz = bx / bl, bz / bl
            dot = max(0.4, bx * n1x + bz * n1z)
            m = min(dist * 1.6, dist / dot)
            out.append((round(curr[0] + bx * m, 3), round(curr[1] + bz * m, 3)))
        return out if cw else list(reversed(out))

    inset_count = 0
    for idx, r in enumerate(conflict_rank):
        if r > 0:
            all_buildings[idx]["outer"] = inset_ring_micro(all_buildings[idx]["outer"], 0.14 * r)
            inset_count += 1

    # Filter out buildings way outside our padded scene bounds
    HALF_X = (BBOX[2] - BBOX[0]) * 0.5 * METERS_PER_DEG_LON + 40
    HALF_Z = (BBOX[3] - BBOX[1]) * 0.5 * METERS_PER_DEG_LAT + 40
    final_buildings = []
    for b in all_buildings:
        cx, cz = poly_centroid(b["outer"])
        if abs(cx) > HALF_X + 80 or abs(cz) > HALF_Z + 80:
            continue
        b.pop("_bbox", None)
        b.pop("_area", None)
        b.pop("_hasExplicitH", None)
        final_buildings.append(b)
    print(f"Z-fighting prevention: dropped {len(drop_indices)} duplicate un-heighted wing parts, micro-inset {inset_count} overlapping stepped tiers")

    # Extract roads, pedestrian areas, parks, grass, water, and tram lines
    roads = []
    plazas = []
    parks = []
    water = []
    tram_segments = []

    road_types = {
        "primary": 15.0,
        "secondary": 12.0,
        "tertiary": 9.5,
        "residential": 7.5,
        "unclassified": 7.0,
        "living_street": 6.5,
        "pedestrian": 8.0,
        "service": 4.2,
        "footway": 2.4,
        "cycleway": 2.4,
        "path": 2.2,
    }

    for wid, nds in ways.items():
        tags = way_tags.get(wid)
        if not tags:
            continue
        pts = [nodes[nid] for nid in nds if nid in nodes]
        if len(pts) < 2:
            continue
        is_closed = nds[0] == nds[-1] and len(pts) >= 4

        # Tram tracks
        if tags.get("railway") == "tram":
            tram_segments.append(pts)
            continue

        # Water bodies (Burggarten pond, fountains)
        if tags.get("natural") == "water" or tags.get("landuse") == "basin" or tags.get("waterway") == "riverbank":
            if is_closed:
                ring = clean_ring(nds, nodes)
                if len(ring) >= 3:
                    water.append({"outer": ring, "name": tags.get("name", "")})
            continue

        # Parks / grass / gardens
        if (
            tags.get("leisure") in ("park", "garden")
            or tags.get("landuse") in ("grass", "meadow", "village_green", "recreation_ground")
            or tags.get("natural") in ("grassland", "wood")
        ):
            if is_closed:
                ring = clean_ring(nds, nodes)
                if len(ring) >= 3 and abs(polygon_area(ring)) > 15.0:
                    kind = "grass" if tags.get("landuse") == "grass" else "park"
                    parks.append({"outer": ring, "kind": kind, "name": tags.get("name", "")})
            continue

        # Pedestrian plazas (Stephansplatz, Graben, Neuer Markt, etc.)
        hw = tags.get("highway")
        if hw in ("pedestrian", "footway") and (tags.get("area") == "yes" or tags.get("place") == "square"):
            if is_closed:
                ring = clean_ring(nds, nodes)
                if len(ring) >= 3 and abs(polygon_area(ring)) > 20.0:
                    plazas.append({"outer": ring, "name": tags.get("name", "")})
            continue

        # Streets & walkways
        if hw in road_types and tags.get("tunnel") != "yes" and int(parse_float(tags.get("layer")) or 0) >= 0:
            roads.append({
                "pts": pts,
                "kind": hw,
                "width": road_types[hw],
                "name": tags.get("name", ""),
            })

    # Multipolygon parks & plazas (e.g. Burggarten, Stephansplatz)
    for rid, tags, members in relations:
        if tags.get("type") != "multipolygon":
            continue
        is_park = tags.get("leisure") in ("park", "garden") or tags.get("landuse") in ("grass", "meadow")
        is_plaza = tags.get("highway") == "pedestrian" and tags.get("area") == "yes"
        is_water = tags.get("natural") == "water"
        if not (is_park or is_plaza or is_water):
            continue
        outer_ways = [ways[ref] for t, ref, role in members if t == "way" and role in ("outer", "") and ref in ways]
        for r in stitch_rings(outer_ways):
            ring = clean_ring(r, nodes)
            if len(ring) < 3 or abs(polygon_area(ring)) < 20.0:
                continue
            if is_water:
                water.append({"outer": ring, "name": tags.get("name", "")})
            elif is_park:
                parks.append({"outer": ring, "kind": "park", "name": tags.get("name", "")})
            elif is_plaza:
                plazas.append({"outer": ring, "name": tags.get("name", "")})

    # Connect tram segments into continuous polylines for smooth tram animation
    def merge_polylines(segs):
        segs = [list(s) for s in segs if len(s) >= 2]
        merged = []
        while segs:
            cur = segs.pop(0)
            changed = True
            while changed:
                changed = False
                for i, other in enumerate(segs):
                    if math.hypot(cur[-1][0] - other[0][0], cur[-1][1] - other[0][1]) < 2.0:
                        cur.extend(other[1:])
                        segs.pop(i)
                        changed = True
                        break
                    elif math.hypot(cur[-1][0] - other[-1][0], cur[-1][1] - other[-1][1]) < 2.0:
                        cur.extend(reversed(other[:-1]))
                        segs.pop(i)
                        changed = True
                        break
                    elif math.hypot(cur[0][0] - other[-1][0], cur[0][1] - other[-1][1]) < 2.0:
                        cur = other[:-1] + cur
                        segs.pop(i)
                        changed = True
                        break
                    elif math.hypot(cur[0][0] - other[0][0], cur[0][1] - other[0][1]) < 2.0:
                        cur = list(reversed(other[1:])) + cur
                        segs.pop(i)
                        changed = True
                        break
            merged.append(cur)
        return merged

    tram_lines = merge_polylines(tram_segments)

    # Trees: merge official Vienna Baumkataster (BAUMKATOGD) + OSM natural=tree
    trees = []
    with open(os.path.join(SCRIPTS_DIR, "raw_trees.json"), "r", encoding="utf-8") as f:
        ogd_trees = json.load(f).get("features", [])
    for feat in ogd_trees:
        coords = feat["geometry"]["coordinates"]
        x, z = project(coords[0], coords[1])
        props = feat.get("properties", {})
        h = parse_height_band(props.get("BAUMHOEHE_TXT"), 11.0)
        crown = parse_height_band(props.get("KRONENDURCHMESSER_TXT"), 5.5)
        species = props.get("GATTUNG_ART") or ""
        conifer = any(k in species.lower() for k in ("pinus", "picea", "abies", "taxus", "kiefer", "fichte", "tanne", "eibe", "thuja"))
        trees.append({
            "x": x,
            "z": z,
            "h": round(max(4.5, min(24.0, h)), 1),
            "r": round(max(2.0, min(7.5, crown * 0.5)), 1),
            "conifer": conifer,
            "src": "wien",
        })

    # Add OSM trees that aren't within 3.5m of an OGD tree (e.g. inside private courtyards & Burggarten)
    for nid, tags in node_tags.items():
        if tags.get("natural") == "tree" and nid in nodes:
            tx, tz = nodes[nid]
            if abs(tx) > HALF_X or abs(tz) > HALF_Z:
                continue
            if any((tx - t["x"]) ** 2 + (tz - t["z"]) ** 2 < 12.25 for t in trees):
                continue
            h = parse_meters(tags.get("height")) or 10.5
            r = (parse_meters(tags.get("diameter_crown")) or 6.0) * 0.5
            conifer = tags.get("leaf_type") == "needleleaved"
            trees.append({
                "x": tx,
                "z": tz,
                "h": round(max(4.5, min(22.0, h)), 1),
                "r": round(max(2.0, min(7.0, r)), 1),
                "conifer": conifer,
                "src": "osm",
            })

    # Curated 1st District landmarks for interactive camera bookmarks & cards
    landmarks_wgs84 = [
        {
            "id": "stephansdom",
            "name": "Stephansdom",
            "subtitle": "St. Stephen's Cathedral · 136 m",
            "description": "Vienna's Gothic heart with its 136 m south tower ('Steffl') and 230,000 glazed roof tiles.",
            "lon": 16.37313,
            "lat": 48.20849,
            "view": {"x": 222, "z": -268, "zoom": 3.6, "azimuth": -112, "tilt": 32},
        },
        {
            "id": "graben",
            "name": "Graben & Pestsäule",
            "subtitle": "Historic Pedestrian Promenade",
            "description": "Former Roman moat turned grand baroque promenade, crowned by the gilded 1693 Plague Column.",
            "lon": 16.36985,
            "lat": 48.20865,
            "view": {"x": 0, "z": -285, "zoom": 5.5, "azimuth": 60, "tilt": 42},
        },
        {
            "id": "peterskirche",
            "name": "Peterskirche",
            "subtitle": "Baroque Oval Dome · 1733",
            "description": "Tucked just off the Graben, topped by a soaring verdigris copper dome designed by Lukas von Hildebrandt.",
            "lon": 16.37005,
            "lat": 48.20922,
            "view": {"x": -12, "z": -362, "zoom": 5.5, "azimuth": -49, "tilt": 34},
        },
        {
            "id": "staatsoper",
            "name": "Wiener Staatsoper",
            "subtitle": "Vienna State Opera · Opernring",
            "description": "Neo-Renaissance opera house opened in 1869 along the Ringstraße, watched by passing red-and-white trams.",
            "lon": 16.36910,
            "lat": 48.20322,
            "view": {"x": -66, "z": 318, "zoom": 4.4, "azimuth": -14, "tilt": 42},
        },
        {
            "id": "albertina",
            "name": "Albertina & Bastion",
            "subtitle": "Habsburg Palace & Art Museum",
            "description": "Perched atop the last remaining Augustinerbastei city wall, overlooking the Opera and Burggarten.",
            "lon": 16.36820,
            "lat": 48.20472,
            "view": {"x": -115, "z": 185, "zoom": 4.6, "azimuth": -2, "tilt": 34},
        },
        {
            "id": "burggarten",
            "name": "Burggarten & Palmenhaus",
            "subtitle": "Former Imperial Private Garden",
            "description": "Lush English-style garden along the Ringstraße with the Jugendstil glass Palmenhaus and Mozart monument.",
            "lon": 16.36625,
            "lat": 48.20445,
            "view": {"x": -278, "z": 183, "zoom": 3.4, "azimuth": 15, "tilt": 34},
        },
        {
            "id": "michaelerplatz",
            "name": "Michaelerplatz & Hofburg",
            "subtitle": "Imperial Palace & Loos Haus",
            "description": "Where the curved baroque Michaelertrakt dome meets Adolf Loos's radical 1911 modernist facade.",
            "lon": 16.36665,
            "lat": 48.20805,
            "view": {"x": -240, "z": -215, "zoom": 3.6, "azimuth": 40, "tilt": 34},
        },
        {
            "id": "neuermarkt",
            "name": "Neuer Markt",
            "subtitle": "Donnerbrunnen & Kapuzinergruft",
            "description": "One of Vienna's oldest squares, home to the Imperial Crypt beneath the Capuchin Church.",
            "lon": 16.36995,
            "lat": 48.20565,
            "view": {"x": 50, "z": 15, "zoom": 5, "azimuth": -20, "tilt": 42},
        },
    ]
    landmarks = []
    for lm in landmarks_wgs84:
        x, z = project(lm["lon"], lm["lat"])
        landmarks.append({**lm, "x": x, "z": z})

    # Extract hidden courtyard centers from multipolygon building holes so we can plant secret Innenhof gardens!
    courtyards = []
    for b in final_buildings:
        for hole in b.get("holes", []):
            ha = abs(polygon_area(hole))
            if ha >= 55.0:
                cx, cz = poly_centroid(hole)
                courtyards.append({"x": round(cx, 2), "z": round(cz, 2), "r": round(min(9.0, math.sqrt(ha) * 0.35), 2)})

    output = {
        "meta": {
            "name": "Tiny Wien · Innere Stadt (1. Bezirk) POC",
            "center": {"lat": CENTER_LAT, "lon": CENTER_LON},
            "bbox": {"minLon": BBOX[0], "minLat": BBOX[1], "maxLon": BBOX[2], "maxLat": BBOX[3]},
            "bounds": {"halfX": round(HALF_X, 1), "halfZ": round(HALF_Z, 1)},
            "sources": [
                "OpenStreetMap contributors (ODbL)",
                "Stadt Wien – data.wien.gv.at (BAUMKATOGD, OEFFHALTESTOGD, CC BY 4.0)",
            ],
        },
        "buildings": final_buildings,
        "roads": roads,
        "plazas": plazas,
        "parks": parks,
        "water": water,
        "tramLines": tram_lines,
        "trees": trees,
        "landmarks": landmarks,
        "courtyards": courtyards,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(output, f, separators=(",", ":"), ensure_ascii=False)

    size_kb = os.path.getsize(OUT_PATH) / 1024
    print(f"Wrote {OUT_PATH} ({size_kb:.1f} KB)")
    print(
        f"Stats: buildings+parts={len(final_buildings)} (skipped {skipped_by_parts} coarse shells), "
        f"roads={len(roads)}, plazas={len(plazas)}, parks={len(parks)}, water={len(water)}, "
        f"tramLines={len(tram_lines)}, trees={len(trees)}"
    )
    # Check Stephansdom parts
    steph = [b for b in final_buildings if "stephan" in (b.get("name") or "").lower()]
    print(f"Stephansdom parts: {len(steph)}, max height: {max((b['h'] for b in steph), default=0)} m")
    opera = [b for b in final_buildings if "staatsoper" in (b.get("name") or "").lower()]
    print(f"Staatsoper parts: {len(opera)}, max height: {max((b['h'] for b in opera), default=0)} m")


if __name__ == "__main__":
    main()
