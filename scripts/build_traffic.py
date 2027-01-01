#!/usr/bin/env python3
"""
Street-life dataset for Tiny Wien: public/data/traffic.json

Sources (all already downloaded by the other scripts):
  scripts/raw_osm_wide.xml           OSM: drivable graph, oneway/lanes, parking:* lanes, signals,
                                     crossings, bus/tram route relations
  scripts/raw_osm_trams.xml          OSM (Overpass): railway=tram/light_rail ways around the slice
  scripts/raw_stops.json             ogdwien:OEFFHALTESTOGD  (Wiener Linien stop positions)
  scripts/ogd/FIAKEROGD.json         ogdwien:FIAKEROGD       (official Fiaker stands)
  scripts/raw_ogd/raw_TAXIOGD.json   ogdwien:TAXIOGD         (taxi ranks with capacity & hours)
  scripts/ogd/LADEZONEOGD.json       ogdwien:LADEZONEOGD     (loading zones)
  scripts/ogd/FUSSGEHERZONEOGD.json  ogdwien:FUSSGEHERZONEOGD, BEGEGNUNGSZONEOGD
"""

import json
import math
import os
import xml.etree.ElementTree as ET
from collections import defaultdict

import outline
from shapely.geometry import LineString

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(ROOT, "scripts")
OUT = os.path.join(ROOT, "public", "data", "traffic.json")

BBOX = (16.3645, 48.2020, 16.3755, 48.2102)
CLAT = (BBOX[1] + BBOX[3]) * 0.5
CLON = (BBOX[0] + BBOX[2]) * 0.5
MLAT = 111195.0
MLON = 111195.0 * math.cos(math.radians(CLAT))
HALF_X = (BBOX[2] - BBOX[0]) * 0.5 * MLON + 40
HALF_Z = (BBOX[3] - BBOX[1]) * 0.5 * MLAT + 40


# found by build_parking.py: x, z, yaw, height in dm, colour
PARKED_CARS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ogd", "parked.json"), encoding="utf-8"))


def project(lon, lat):
    return (round((lon - CLON) * MLON, 2), round(-(lat - CLAT) * MLAT, 2))


def inside(p):
    return outline.inside(p[0], p[1], 4.0)


ROAD_W = {
    "primary": 15.0, "secondary": 12.0, "secondary_link": 7.0, "tertiary": 9.5, "residential": 7.5,
    "unclassified": 7.0, "living_street": 6.5, "pedestrian": 8.0, "service": 4.2,
}
DRIVE = {"primary", "secondary", "secondary_link", "tertiary", "tertiary_link", "residential",
         "unclassified", "living_street", "service"}
WALK = {"footway", "pedestrian", "path", "living_street", "residential", "service", "steps",
        "secondary", "secondary_link", "tertiary", "unclassified", "cycleway"}

# Pedestrian density per street (relative people per metre of corridor), from photos of the
# streets: Graben/Kärntner Straße/Stephansplatz are packed, Kohlmarkt and Michaelerplatz busy.
DENSITY = {
    "Graben": 20, "Kärntner Straße": 20, "Stephansplatz": 18, "Stock-im-Eisen-Platz": 18,
    "Kohlmarkt": 14, "Michaelerplatz": 10, "Neuer Markt": 6, "Albertinaplatz": 8, "Tuchlauben": 5,
    "Herrengasse": 4, "Petersplatz": 5, "Rotenturmstraße": 7, "Spiegelgasse": 3, "Seilergasse": 3,
    "Dorotheergasse": 2.5, "Bognergasse": 3, "Naglergasse": 3, "Habsburgergasse": 2,
    "Herbert-von-Karajan-Platz": 6, "Josefsplatz": 2.5, "Heldenplatz": 2.5, "In der Burg": 4,
    "Michaeler Durchgang": 3, "Kärntner Durchgang": 2, "Jungferngasse": 4, "Goldschmiedgasse": 4,
    "Churhausgasse": 3, "Singerstraße": 2.5, "Weihburggasse": 2, "Himmelpfortgasse": 2,
    "Opernring": 3, "Kärntner Ring": 3, "Operngasse": 2, "Philharmonikerstraße": 3,
    "Wollzeile": 2.5, "Brandstätte": 2.5, "Bauernmarkt": 2, "Schulerstraße": 1.5, "Führichgasse": 3,
    "Tegetthoffstraße": 1.5, "Augustinerstraße": 3, "Lobkowitzplatz": 1.5, "Mahlerstraße": 1.5,
    # outer blocks (assumed from the kind of street)
    "Hoher Markt": 5, "Lichtensteg": 3, "Lugeck": 4, "Judengasse": 3, "Rabensteig": 3, "Schwedenplatz": 5, "Am Hof": 3,
    "Freyung": 3, "Fleischmarkt": 2, "Marc-Aurel-Straße": 1.5, "Wipplingerstraße": 1.5, "Ballhausplatz": 2, "Karlsplatz": 4,
}


def load_osm():
    root = ET.parse(os.path.join(S, "raw_osm_wide.xml")).getroot()
    nodes, ntags, ways, wtags, rels = {}, {}, {}, {}, []
    for n in root.findall("node"):
        nodes[n.get("id")] = project(float(n.get("lon")), float(n.get("lat")))
        t = {x.get("k"): x.get("v") for x in n.findall("tag")}
        if t:
            ntags[n.get("id")] = t
    for w in root.findall("way"):
        ways[w.get("id")] = [x.get("ref") for x in w.findall("nd")]
        wtags[w.get("id")] = {x.get("k"): x.get("v") for x in w.findall("tag")}
    for r in root.findall("relation"):
        rels.append((r.get("id"), {x.get("k"): x.get("v") for x in r.findall("tag")},
                     [(m.get("type"), m.get("ref"), m.get("role") or "") for m in r.findall("member")]))
    # tram tracks a little beyond the slice, so route relations chain out to the map edge
    extra = os.path.join(S, "raw_osm_trams.xml")
    if os.path.exists(extra):
        er = ET.parse(extra).getroot()
        for n in er.findall("node"):
            nodes.setdefault(n.get("id"), project(float(n.get("lon")), float(n.get("lat"))))
        for w in er.findall("way"):
            if w.get("id") not in ways:
                ways[w.get("id")] = [x.get("ref") for x in w.findall("nd")]
                wtags[w.get("id")] = {x.get("k"): x.get("v") for x in w.findall("tag")}
    return nodes, ntags, ways, wtags, rels


def plen(pts):
    return sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))


def chain(members, ways):
    """Order relation way members into continuous node sequences (split where ways are missing)."""
    seqs, cur = [], None
    wl = [ways[r] for t, r, role in members if t == "way" and role in ("", "forward", "backward") and r in ways]
    for i, nds in enumerate(wl):
        if cur is None:
            nxt = wl[i + 1] if i + 1 < len(wl) else None
            if nxt and nds[0] in (nxt[0], nxt[-1]) and nds[-1] not in (nxt[0], nxt[-1]):
                nds = nds[::-1]
            cur = list(nds)
            continue
        if nds[0] == cur[-1]:
            cur += nds[1:]
        elif nds[-1] == cur[-1]:
            cur += nds[::-1][1:]
        elif len(cur) == len(wl[i - 1]) and nds[0] == cur[0]:
            cur = cur[::-1] + nds[1:]
        elif len(cur) == len(wl[i - 1]) and nds[-1] == cur[0]:
            cur = cur[::-1] + nds[::-1][1:]
        else:
            seqs.append(cur)
            cur = list(nds)
    if cur:
        seqs.append(cur)
    return seqs


def clip_seq(seq, nodes):
    """Split a node-id sequence into the runs that lie inside the vehicle extent."""
    out, cur = [], []
    for nid in seq:
        on_map = nid in nodes and inside(nodes[nid])
        if not on_map or (cur and LineString([nodes[cur[-1]], nodes[nid]]).difference(outline.OUTLINE).length > 1):
            if len(cur) >= 2:
                out.append(cur)
            cur = []
        if on_map:
            cur.append(nid)
    if len(cur) >= 2:
        out.append(cur)
    return out


def yes(v):
    return v in ("yes", "permissive", "designated", "destination", "delivery", "customers")


def main():
    nodes, ntags, ways, wtags, rels = load_osm()

    route_ways = defaultdict(set)  # way id -> {"bus", ...}
    for rid, t, mem in rels:
        if t.get("type") == "route" and t.get("route") == "bus":
            for typ, ref, role in mem:
                if typ == "way":
                    route_ways[ref].add("bus")

    # ---------- drivable graph ----------
    drive = {}
    for wid, nds in ways.items():
        t = wtags[wid]
        hw = t.get("highway")
        if t.get("tunnel") == "yes" or t.get("area") == "yes" or int(float((t.get("layer") or "0").split(";")[0])) < 0:
            continue
        if hw == "service" and (t.get("service") in ("parking_aisle", "driveway", "drive-through")
                                or t.get("covered") == "yes" or t.get("tunnel") == "building_passage"):
            continue
        car = hw in DRIVE
        for k in ("access", "vehicle", "motor_vehicle"):  # most specific key wins
            if t.get(k) in ("no", "private", "agricultural", "forestry"):
                car = False
            elif yes(t.get(k)):
                car = hw in DRIVE
        bus = car or t.get("bus") in ("yes", "designated") or t.get("psv") in ("yes", "designated") or "bus" in route_ways[wid]
        carr = (car and t.get("horse") != "no") or t.get("carriage") in ("yes", "permissive") or t.get("horse") == "yes" or bus
        if hw == "pedestrian" and t.get("name") == "Stephansplatz":
            carr = True  # Fiaker stands on the north side of the cathedral (FIAKEROGD)
        if not (car or bus or carr):
            continue
        if hw not in DRIVE and not (hw == "pedestrian" and (bus or carr)):
            continue
        ow = t.get("oneway", "no")
        ow = 1 if ow in ("yes", "1", "true") or t.get("junction") == "roundabout" else -1 if ow == "-1" else 0
        lanes = t.get("lanes")
        try:
            lanes = max(1, int(float(lanes.split(";")[0])))
        except (AttributeError, ValueError):
            lanes = (2 if hw in ("secondary", "primary") else 1) if ow else 2
        drive[wid] = dict(nds=nds, hw=hw, name=t.get("name", ""), ow=ow, lanes=lanes, car=car, bus=bus, carr=carr,
                          carr2=t.get("oneway:carriage") == "no", busow=t.get("oneway:bus") == "no" or t.get("oneway:psv") == "no",
                          w=ROAD_W.get(hw, 6.0), t=t)

    use = defaultdict(int)
    for d in drive.values():
        for i, nid in enumerate(d["nds"]):
            use[nid] += 2 if i in (0, len(d["nds"]) - 1) else 1
    signals = {nid for nid, t in ntags.items() if t.get("highway") == "traffic_signals" or t.get("crossing") == "traffic_signals"}

    node_idx, node_pts = {}, []

    def nidx(nid):
        if nid not in node_idx:
            node_idx[nid] = len(node_pts)
            node_pts.append(nodes[nid])
        return node_idx[nid]

    edges = []  # [a, b, flags, lanes, width, kindIdx, nameIdx, pts]
    kinds, names = [], []

    def intern(lst, v):
        if v not in lst:
            lst.append(v)
        return lst.index(v)

    way_edges = defaultdict(list)
    for wid, d in drive.items():
        for run in clip_seq(d["nds"], nodes):
            cut = [0] + [i for i in range(1, len(run) - 1) if use[run[i]] > 1 or run[i] in signals] + [len(run) - 1]
            for s, e in zip(cut, cut[1:]):
                seg = run[s:e + 1]
                pts = [list(nodes[n]) for n in seg]
                if plen(pts) < 0.5:
                    continue
                for direction in (1, -1):
                    f_car = d["car"] and (d["ow"] in (0, direction))
                    f_bus = d["bus"] and (d["ow"] in (0, direction) or d["busow"])
                    f_carr = d["carr"] and (d["ow"] in (0, direction) or d["carr2"])
                    if not (f_car or f_bus or f_carr):
                        continue
                    sq = seg if direction == 1 else seg[::-1]
                    lanes = d["lanes"] if d["ow"] else max(1, d["lanes"] // 2)
                    if not f_car and d["ow"] and d["ow"] != direction:
                        lanes = 1
                    flags = (1 if f_car else 0) | (2 if f_bus else 0) | (4 if f_carr else 0) | (8 if d["ow"] else 0)
                    edges.append([nidx(sq[0]), nidx(sq[-1]), flags, lanes, d["w"], intern(kinds, d["hw"]),
                                  intern(names, d["name"]), [list(nodes[n]) for n in sq]])
                    way_edges[wid].append((sq, len(edges) - 1))

    out_edges = defaultdict(list)
    for i, e in enumerate(edges):
        out_edges[e[0]].append(i)

    # ---------- route following on the graph ----------
    def seq_to_edges(seq, mask):
        """Map a node-id sequence onto graph edges (each edge = run between junction nodes)."""
        res, i = [], 0
        while i < len(seq) - 1:
            a = node_idx.get(seq[i])
            found = None
            if a is not None:
                for ei in out_edges[a]:
                    e = edges[ei]
                    if not (e[2] & mask):
                        continue
                    n = len(e[7])
                    if i + n - 1 < len(seq) and all(nodes[seq[i + k]] == tuple(e[7][k]) for k in range(n)):
                        found = (ei, n)
                        break
            if not found:
                i += 1
                if res and res[-1] is not None:
                    res.append(None)
                continue
            res.append(found[0])
            i += found[1] - 1
        runs, cur = [], []
        for ei in res:
            if ei is None:
                if cur:
                    runs.append(cur)
                cur = []
            else:
                cur.append(ei)
        if cur:
            runs.append(cur)
        return runs

    stops_raw = json.load(open(os.path.join(S, "raw_stops.json")))["features"]
    stops = []
    for f in stops_raw:
        p = project(*f["geometry"]["coordinates"][:2])
        stops.append(dict(x=p[0], z=p[1], name=f["properties"].get("HTXT", ""),
                          lines=[s.strip() for s in (f["properties"].get("HLINIEN") or "").split(",")]))

    def stop_dists(pts, ref, maxd=14.0, right_only=False):
        """Distances along polyline of the OGD stop positions serving this line."""
        cum = [0.0]
        for i in range(1, len(pts)):
            cum.append(cum[-1] + math.dist(pts[i - 1], pts[i]))
        res = []
        for s in stops:
            if ref not in s["lines"]:
                continue
            best = None
            for i in range(len(pts) - 1):
                (x1, z1), (x2, z2) = pts[i], pts[i + 1]
                dx, dz = x2 - x1, z2 - z1
                L2 = dx * dx + dz * dz or 1
                u = max(0, min(1, ((s["x"] - x1) * dx + (s["z"] - z1) * dz) / L2))
                d = math.hypot(x1 + u * dx - s["x"], z1 + u * dz - s["z"])
                side = (s["x"] - x1) * -dz + (s["z"] - z1) * dx
                if right_only and side < 0:
                    continue
                if best is None or d < best[0]:
                    best = (d, cum[i] + u * math.sqrt(L2))
            if best and best[0] < maxd and all(abs(best[1] - r) > 15 for r in res):
                res.append(round(best[1], 1))
        return sorted(res)

    bus_routes = []
    for rid, t, mem in rels:
        if t.get("type") != "route" or t.get("route") != "bus":
            continue
        ref = t.get("ref", "")
        if ref.startswith("N") or ref == "303":
            continue
        for seq in chain(mem, ways):
            for run in clip_seq(seq, nodes):
                for er in seq_to_edges(run, 2):
                    pts = []
                    for ei in er:
                        pts += edges[ei][7] if not pts else edges[ei][7][1:]
                    if plen(pts) < 40:
                        continue
                    bus_routes.append(dict(ref=ref, name=t.get("name", ""), edges=er,
                                           stops=stop_dists(pts, ref)))

    # ---------- trams ----------
    tram_routes = []
    for rid, t, mem in rels:
        if t.get("type") != "route" or t.get("route") not in ("tram", "light_rail"):
            continue
        ref = t.get("ref", "")
        for seq in chain(mem, ways):
            for run in clip_seq(seq, nodes):
                pts = [list(nodes[n]) for n in run]
                if plen(pts) < 60:
                    continue
                tram_routes.append(dict(ref=ref, name=t.get("name", ""), pts=pts, stops=stop_dists(pts, ref, 18.0, True)))
    # drop exact duplicates (several 71 variants share the Ring)
    seen, uniq = set(), []
    for r in tram_routes:
        key = (r["ref"], tuple(map(tuple, r["pts"][:1])), tuple(map(tuple, r["pts"][-1:])))
        if key not in seen:
            seen.add(key)
            uniq.append(r)
    tram_routes = uniq

    # Lane masks from left to right in the direction of travel: left, through, right.
    # Keep the original lane indices even where one belongs to buses only.
    choices, forbidden, driveways, bans = {}, defaultdict(set), [], []
    for wid, runs in way_edges.items():
        t = wtags[wid]
        for seq, i in runs:
            reverse = drive[wid]["nds"].index(seq[0]) > drive[wid]["nds"].index(seq[-1])
            suffix = ":backward" if reverse else ":forward"
            lanes = edges[i][3]
            def tags(key):
                v = t.get(key + suffix, t.get(key, "") if drive[wid]["ow"] else "")
                return v.split("|") if v and len(v.split("|")) == lanes else [""] * lanes
            mask = []
            for turn, bus, psv, vehicle, motor in zip(*map(tags, ("turn:lanes", "bus:lanes", "psv:lanes", "vehicle:lanes", "motor_vehicle:lanes"))):
                if "designated" in (bus, psv) or (motor or vehicle) == "no":
                    mask.append(0)
                else:
                    arrows = turn.split(";")
                    mask.append((int("left" in arrows or "sharp_left" in arrows)
                                 + 2 * int(any(a in arrows for a in ("through", "slight_left", "slight_right")))
                                 + 4 * int("right" in arrows or "sharp_right" in arrows)) or 7)
            if edges[i][2] & 1 and any(m != 7 for m in mask):
                choices[i] = mask
                if not any(mask):
                    edges[i][2] &= ~1
    for _, t, members in rels:
        if t.get("type") != "restriction" or "motorcar" in t.get("except", ""):
            continue
        via = next((n for typ, n, role in members if role == "via" and typ == "node"), None)
        if via not in node_idx:
            continue
        rule = t.get("restriction:motorcar", t.get("restriction", ""))
        if not rule.startswith(("no_", "only_")):
            continue
        targets = {j for _, w, role in members if role == "to" for sq, j in way_edges.get(w, []) if sq[0] == via}
        for _, w, role in members:
            if role != "from":
                continue
            for sq, i in way_edges.get(w, []):
                if sq[-1] == via:
                    forbidden[i].update(j for j, e in enumerate(edges) if e[0] == node_idx[via] and ((j in targets) != rule.startswith("only_")))
    for wid, nds in ways.items():
        t = wtags[wid]
        if t.get("service") == "driveway" and t.get("highway") == "service":
            driveways.extend([[nodes[n] for n in run] for run in clip_seq(nds, nodes)])
        if wid in drive:
            for side, sign in (("right", 1), ("left", -1)):
                if t.get("parking:" + side, t.get("parking:both")) == "no" or t.get("parking:" + side + ":restriction") == "no_stopping":
                    bans.extend([[[nodes[n] for n in run], sign] for run in clip_seq(nds, nodes)])

    # ---------- parking lanes ----------
    def side_parking(t, side):
        v = t.get(f"parking:{side}") or t.get("parking:both")
        o = t.get(f"parking:{side}:orientation") or t.get("parking:both:orientation")
        if not v:
            old = t.get(f"parking:lane:{side}") or t.get("parking:lane:both")
            if old in ("parallel", "diagonal", "perpendicular"):
                v, o = "lane", old
            elif old:
                v = old
        if v in ("lane", "street_side", "half_on_kerb", "on_kerb", "shoulder"):
            return v, o or "parallel"
        return None

    parking = []
    for wid, nds in ways.items():
        t = wtags[wid]
        if t.get("highway") not in DRIVE and t.get("highway") != "pedestrian":
            continue
        for side, sgn in (("right", 1), ("left", -1)):
            sp = side_parking(t, side)
            if not sp:
                continue
            for run in clip_seq(nds, nodes):
                pts = [list(nodes[n]) for n in run]
                if plen(pts) < 6:
                    continue
                parking.append(dict(pts=pts, side=sgn, type=sp[0], orient=sp[1], w=ROAD_W.get(t.get("highway"), 6.0),
                                    name=t.get("name", "")))

    # ---------- signals & crossings ----------
    sig_pts = [list(nodes[n]) for n in signals if n in nodes and inside(nodes[n])]
    signal_nodes = [node_idx[n] for n in signals if n in node_idx]
    crossings = [list(nodes[n]) for n, t in ntags.items() if t.get("highway") == "crossing" and inside(nodes[n])]

    # ---------- OGD: Fiaker stands, taxi ranks, loading zones ----------
    def nearest_edge_dir(p, mask, maxd=25.0):
        best = None
        for e in edges:
            if not (e[2] & mask):
                continue
            pts = e[7]
            for i in range(len(pts) - 1):
                (x1, z1), (x2, z2) = pts[i], pts[i + 1]
                dx, dz = x2 - x1, z2 - z1
                L2 = dx * dx + dz * dz or 1
                u = max(0, min(1, ((p[0] - x1) * dx + (p[1] - z1) * dz) / L2))
                d = math.hypot(x1 + u * dx - p[0], z1 + u * dz - p[1])
                if best is None or d < best[0]:
                    best = (d, math.atan2(dx, dz), (x1 + u * dx, z1 + u * dz), e[4])
        return best if best and best[0] < maxd else None

    fiaker = []
    for f in json.load(open(os.path.join(S, "ogd", "FIAKEROGD.json")))["features"]:
        p = project(*f["geometry"]["coordinates"][:2])
        ne = nearest_edge_dir(p, 4, 40)
        fiaker.append(dict(x=p[0], z=p[1], angle=round(ne[1], 3) if ne else 0.0,
                           address=f["properties"].get("ADRESSE", ""), hours=f["properties"].get("ZEITRAUM", "")))

    taxis = []
    for f in json.load(open(os.path.join(S, "raw_ogd", "raw_TAXIOGD.json")))["features"]:
        g = f["geometry"]
        cs = g["coordinates"] if g["type"] == "LineString" else g["coordinates"][0]
        pts = [list(project(*c[:2])) for c in cs]
        if not any(inside(p) for p in pts):
            continue
        pr = f["properties"]
        taxis.append(dict(pts=pts, n=pr.get("STELLPLATZANZAHL") or 3, hours=pr.get("ZEITRAUM") or "", address=pr.get("ADRESSE", "")))

    loading = []
    for f in json.load(open(os.path.join(S, "ogd", "LADEZONEOGD.json")))["features"]:
        p = project(*f["geometry"]["coordinates"][:2])
        if not inside(p):
            continue
        ne = nearest_edge_dir(p, 1, 14)
        if not ne:
            continue
        pr = f["properties"]
        loading.append(dict(x=p[0], z=p[1], angle=round(ne[1], 3), len=pr.get("LAENGE") or 10,
                            from_=pr.get("LZ_1TIME_FROM"), to=pr.get("LZ_1TIME_TO"), address=pr.get("ADRESSE", "")))

    zones = []
    for fn, kind in (("FUSSGEHERZONEOGD.json", "ped"), ("BEGEGNUNGSZONEOGD.json", "shared")):
        for f in json.load(open(os.path.join(S, "ogd", fn)))["features"]:
            g = f["geometry"]
            polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
            for poly in polys:
                ring = [list(project(*c[:2])) for c in poly[0]]
                if any(inside(p) for p in ring):
                    zones.append(dict(kind=kind, name=f["properties"].get("ADRESSE", ""), ring=ring))

    # ---------- walking network ----------
    wuse = defaultdict(int)
    walkways = {}
    for wid, nds in ways.items():
        t = wtags[wid]
        hw = t.get("highway")
        if hw not in WALK or t.get("area") == "yes" or t.get("tunnel") in ("yes", "building_passage") and t.get("layer", "0").startswith("-"):
            continue
        if int(float((t.get("layer") or "0").split(";")[0])) < 0 or t.get("indoor") == "yes" or t.get("level", "0").startswith("-"):
            continue
        if t.get("foot") == "no" or t.get("access") in ("no", "private") and t.get("foot") not in ("yes", "permissive"):
            continue
        if hw == "cycleway" and t.get("foot") not in ("yes", "designated"):
            continue
        if hw in DRIVE and hw != "living_street" and t.get("sidewalk", t.get("sidewalk:both")) in ("separate", "no", "none"):
            continue
        walkways[wid] = nds
        for i, nid in enumerate(nds):
            wuse[nid] += 2 if i in (0, len(nds) - 1) else 1
    wnode_idx, wnode_pts = {}, []

    def widx(nid):
        if nid not in wnode_idx:
            wnode_idx[nid] = len(wnode_pts)
            wnode_pts.append(list(nodes[nid]))
        return wnode_idx[nid]

    walk_edges = []  # [a, b, kind(0 corridor,1 road-with-sidewalks), roadWidth, density, pts]
    for wid, nds in walkways.items():
        t = wtags[wid]
        hw = t.get("highway")
        name = t.get("name", "")
        road = hw in DRIVE and hw != "living_street"
        dens = DENSITY.get(name)
        if dens is None:
            dens = {"pedestrian": 1.6, "living_street": 1.2, "footway": 0.9, "path": 0.6, "steps": 0.5}.get(hw, 0.7)
            if t.get("footway") == "sidewalk":
                dens = 1.0
        if road:
            dens = min(dens, 4)
        for run in clip_seq(nds, nodes):
            cut = [0] + [i for i in range(1, len(run) - 1) if wuse[run[i]] > 1] + [len(run) - 1]
            for s, e in zip(cut, cut[1:]):
                seg = run[s:e + 1]
                pts = [list(nodes[n]) for n in seg]
                if plen(pts) < 0.5:
                    continue
                walk_edges.append([widx(seg[0]), widx(seg[-1]), 1 if road else 0,
                                   ROAD_W.get(hw, 6.0) if road else 0, dens, pts])

    # ---------- Fiaker stands: snap to the carriage graph ----------
    def nearest_node(p, mask):
        best = None
        for e in edges:
            if not (e[2] & mask):
                continue
            for ni in (e[0], e[1]):
                d = math.dist(node_pts[ni], p)
                if best is None or d < best[0]:
                    best = (d, ni)
        return best[1]

    stand_nodes = [nearest_node((f["x"], f["z"]), 4) for f in fiaker]
    for f, n in zip(fiaker, stand_nodes):
        f["node"] = n

    out = dict(
        bounds=dict(halfX=round(HALF_X, 1), halfZ=round(HALF_Z, 1), ex=max(-outline.X0, outline.X1) - 4, ez=max(-outline.Z0, outline.Z1) - 4),
        kinds=kinds, names=names, nodes=node_pts, edges=edges, signals=signal_nodes, signalPts=sig_pts,
        laneTurns=choices, noTurns={i: sorted(js) for i, js in forbidden.items() if js},
        driveways=driveways, parkingBans=bans,
        crossings=crossings, parking=parking, busRoutes=bus_routes, tramRoutes=tram_routes, stops=stops,
        fiakerStands=fiaker, parkedCars=PARKED_CARS, taxiRanks=taxis, loadingZones=loading, zones=zones,
        walkNodes=wnode_pts, walkEdges=walk_edges,
        sources=["© OpenStreetMap contributors (ODbL)",
                 "Stadt Wien – data.wien.gv.at (OEFFHALTESTOGD, FIAKEROGD, TAXIOGD, LADEZONEOGD, FUSSGEHERZONEOGD, BEGEGNUNGSZONEOGD; CC BY 4.0)"],
    )

    def rnd(o):
        if isinstance(o, float):
            return round(o, 2)
        if isinstance(o, list):
            return [rnd(x) for x in o]
        if isinstance(o, tuple):
            return [rnd(x) for x in o]
        if isinstance(o, dict):
            return {k: rnd(v) for k, v in o.items()}
        return o

    from parking_rules import legal_rows
    with open(os.path.join(ROOT, "public/data/roads-detail.json")) as f:
        out["parkedCars"] = legal_rows(PARKED_CARS, out, json.load(f), bans)
    rounded = rnd(out)
    # The kerb survey stores headings to a milliradian.
    rounded["parkedCars"] = out["parkedCars"]
    with open(OUT, "w") as f:
        json.dump(rounded, f, separators=(",", ":"), ensure_ascii=False)
    print(f"traffic.json: {len(edges)} edges, {len(parking)} parking sides, {len(bus_routes)} bus runs, "
          f"{len(tram_routes)} tram runs, {len(fiaker)} fiaker stands, {len(taxis)} taxi ranks, "
          f"{len(loading)} loading zones, {len(walk_edges)} walk edges, {len(sig_pts)} signals, {os.path.getsize(OUT)//1024} KB")
    for r in bus_routes:
        print("  bus", r["ref"], r["name"], len(r["edges"]), "edges, stops", r["stops"])
    for r in tram_routes:
        print("  tram", r["ref"], r["name"], round(plen(r["pts"])), "m, stops", r["stops"])


if __name__ == "__main__":
    main()
