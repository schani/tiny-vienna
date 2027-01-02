#!/usr/bin/env python3
"""
Street furniture for Tiny Wien at real positions.

Sources (cached under scripts/):
  - raw_osm_wide.xml (OSM API dump of the whole plinth; raw_osm.xml covers the inner part only)
  - raw_ogd/raw_<LAYER>.json  Stadt Wien OGD WFS layers (data.wien.gv.at, CC BY 4.0)
  - public/data/innere-stadt.json for building footprints and roads (placement / orientation)
  - public/data/roads-detail.json for the outer blocks, sheltered tram platforms and tracks (run build_roads.py first)

Output: public/data/streetscape.json
"""

import json
import math
import os
import sys
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict

import outline

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS = os.path.join(ROOT, "scripts")
OGD_DIR = os.path.join(SCRIPTS, "raw_ogd")
CITY_PATH = os.path.join(ROOT, "public", "data", "innere-stadt.json")
OUT_PATH = os.environ.get("OUT") or os.path.join(ROOT, "public", "data", "streetscape.json")

BBOX = (16.3645, 48.2020, 16.3755, 48.2102)
CENTER_LAT = (BBOX[1] + BBOX[3]) * 0.5
CENTER_LON = (BBOX[0] + BBOX[2]) * 0.5
M_LAT = 111195.0
M_LON = 111195.0 * math.cos(math.radians(CENTER_LAT))
# lamps on the Freyung and at the Burgtor, from the feet of their shadows in the 2025 orthophoto (Stadt Wien, CC BY 4.0)
SHADOW_LAMPS = [
    (-393.5, -638), (-372, -622.5), (-333.5, -636.5), (-346.5, -610), (-301.5, -637.3), (-324, -594.5), (-302.5, -601),
    (-582.5, 62.5), (-559, 90.5), (-608.5, 131), (-604, 131),
]

OGD_LAYERS = [
    "LAMPENTAUSCHOGD", "SCHANIGARTENOGD", "FIAKEROGD", "TAXIOGD", "TRINKBRUNNENOGD", "WCANLAGEOGD",
    "WCANLAGE2OGD", "AKUSTISCHEAMPELOGD", "FAHRRADABSTELLANLAGEOGD", "WERBETRAEGERPKTOGD",
    "WERBETRAEGERLINOGD", "AUFZUGOGD", "HUNDESACKERLOGD", "PARKENAUTOMATOGD", "MULTIMEDIAOGD",
]


def project(lon, lat):
    return ((lon - CENTER_LON) * M_LON, -(lat - CENTER_LAT) * M_LAT)


def r2(v):
    return round(v, 2)


# ---------------------------------------------------------------------------
# Downloads
# ---------------------------------------------------------------------------

def first_coord(g):
    c = g["coordinates"]
    while isinstance(c[0], list):
        c = c[0]
    return c


def ensure_ogd():
    os.makedirs(OGD_DIR, exist_ok=True)
    for layer in OGD_LAYERS:
        p = os.path.join(OGD_DIR, f"raw_{layer}.json")
        if os.path.exists(p):
            continue
        url = (
            "https://data.wien.gv.at/daten/geo?service=WFS&version=1.1.0&request=GetFeature"
            f"&typeName=ogdwien:{layer}&srsName=EPSG:4326&outputFormat=json"
        )
        print("Downloading", layer)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            d = json.loads(r.read())
        lo, la, hi, ha = BBOX[0] - 0.0005, BBOX[1] - 0.0005, BBOX[2] + 0.0005, BBOX[3] + 0.0005
        d["features"] = [
            f for f in d["features"]
            if f.get("geometry") and lo <= first_coord(f["geometry"])[0] <= hi and la <= first_coord(f["geometry"])[1] <= ha
        ]
        with open(p, "w") as f:
            json.dump(d, f)


def ogd(layer):
    with open(os.path.join(OGD_DIR, f"raw_{layer}.json")) as f:
        return json.load(f)["features"]


def ogd_points(layer):
    out = []
    for f in ogd(layer):
        lon, lat = first_coord(f["geometry"])[:2]
        x, z = project(lon, lat)
        out.append((x, z, f["properties"], f["geometry"]))
    return out


# ---------------------------------------------------------------------------
# Geometry index over building footprints and roads
# ---------------------------------------------------------------------------

CELL = 8.0


class Facades:
    def __init__(self, buildings):
        self.grid = defaultdict(list)
        self.polys = []
        self.poly_grid = defaultdict(list)
        for b in buildings:
            if b["h"] < 1.0 or b.get("minH", 0) > 2.5 or len(b["outer"]) < 3:
                continue
            rings = [b["outer"]] + (b.get("holes") or [])
            pi = len(self.polys)
            self.polys.append(rings)
            xs = [p[0] for p in b["outer"]]
            zs = [p[1] for p in b["outer"]]
            for gx in range(int(math.floor(min(xs) / CELL)), int(math.floor(max(xs) / CELL)) + 1):
                for gz in range(int(math.floor(min(zs) / CELL)), int(math.floor(max(zs) / CELL)) + 1):
                    self.poly_grid[(gx, gz)].append(pi)
            for ring in rings:
                n = len(ring)
                for i in range(n):
                    a, c = ring[i], ring[(i + 1) % n]
                    if a == c:
                        continue
                    seg = (a[0], a[1], c[0], c[1], pi)
                    x0, x1 = sorted((a[0], c[0]))
                    z0, z1 = sorted((a[1], c[1]))
                    for gx in range(int(math.floor(x0 / CELL)), int(math.floor(x1 / CELL)) + 1):
                        for gz in range(int(math.floor(z0 / CELL)), int(math.floor(z1 / CELL)) + 1):
                            self.grid[(gx, gz)].append(seg)

    def inside(self, x, z):
        for pi in self.poly_grid.get((int(math.floor(x / CELL)), int(math.floor(z / CELL))), ()):
            rings = self.polys[pi]
            if pip(x, z, rings[0]) and not any(pip(x, z, h) for h in rings[1:]):
                return True
        return False

    def segs_near(self, x, z, rad):
        seen = set()
        r = int(math.ceil(rad / CELL))
        gx, gz = int(math.floor(x / CELL)), int(math.floor(z / CELL))
        for i in range(gx - r, gx + r + 1):
            for j in range(gz - r, gz + r + 1):
                for s in self.grid.get((i, j), ()):
                    k = id(s)
                    if k not in seen:
                        seen.add(k)
                        yield s

    def nearest(self, x, z, rad=12.0):
        """(dist, px, pz, nx, nz): closest facade point and outward unit normal pointing toward (x, z)."""
        best = None
        for ax, az, bx, bz, _ in self.segs_near(x, z, rad):
            dx, dz = bx - ax, bz - az
            L2 = dx * dx + dz * dz
            t = max(0.0, min(1.0, ((x - ax) * dx + (z - az) * dz) / L2))
            px, pz = ax + dx * t, az + dz * t
            d = math.hypot(x - px, z - pz)
            if best is None or d < best[0]:
                L = math.sqrt(L2)
                nx, nz = -dz / L, dx / L
                if (x - px) * nx + (z - pz) * nz < 0:
                    nx, nz = -nx, -nz
                best = (d, px, pz, nx, nz)
        return best

    def ray(self, x, z, dx, dz, maxd=40.0):
        """Distance along unit (dx, dz) to the first facade, or None."""
        best = None
        steps = int(maxd / CELL) + 2
        seen = set()
        for k in range(steps + 1):
            cx, cz = x + dx * k * CELL, z + dz * k * CELL
            gx, gz = int(math.floor(cx / CELL)), int(math.floor(cz / CELL))
            for i in (gx - 1, gx, gx + 1):
                for j in (gz - 1, gz, gz + 1):
                    for s in self.grid.get((i, j), ()):
                        if id(s) in seen:
                            continue
                        seen.add(id(s))
                        t = ray_seg(x, z, dx, dz, s)
                        if t is not None and t <= maxd and (best is None or t < best):
                            best = t
            if best is not None and best < k * CELL - CELL:
                break
        return best


def pip(x, z, ring):
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, zi = ring[i]
        xj, zj = ring[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi:
            inside = not inside
        j = i
    return inside


def ray_seg(x, z, dx, dz, s):
    ax, az, bx, bz, _ = s
    ex, ez = bx - ax, bz - az
    den = dx * ez - dz * ex
    if abs(den) < 1e-9:
        return None
    t = ((ax - x) * ez - (az - z) * ex) / den
    u = ((ax - x) * dz - (az - z) * dx) / den
    if t > 0.05 and 0.0 <= u <= 1.0:
        return t
    return None


class Roads:
    def __init__(self, roads):
        self.segs = []
        self.grid = defaultdict(list)
        for r in roads:
            p = r["pts"]
            for i in range(len(p) - 1):
                s = (p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r.get("name") or "", r["kind"], r["width"])
                if s[0] == s[2] and s[1] == s[3]:
                    continue
                self.segs.append(s)
                x0, x1 = sorted((s[0], s[2]))
                z0, z1 = sorted((s[1], s[3]))
                for gx in range(int(math.floor(x0 / 16)), int(math.floor(x1 / 16)) + 1):
                    for gz in range(int(math.floor(z0 / 16)), int(math.floor(z1 / 16)) + 1):
                        self.grid[(gx, gz)].append(s)

    def nearest(self, x, z, rad=48.0, pred=None):
        """(dist, seg, ux, uz, fx, fz) for the closest road segment (optionally filtered)."""
        best = None
        r = int(math.ceil(rad / 16))
        gx, gz = int(math.floor(x / 16)), int(math.floor(z / 16))
        seen = set()
        for i in range(gx - r, gx + r + 1):
            for j in range(gz - r, gz + r + 1):
                for s in self.grid.get((i, j), ()):
                    if id(s) in seen or (pred and not pred(s)):
                        continue
                    seen.add(id(s))
                    ax, az, bx, bz = s[:4]
                    dx, dz = bx - ax, bz - az
                    L2 = dx * dx + dz * dz
                    t = max(0.0, min(1.0, ((x - ax) * dx + (z - az) * dz) / L2))
                    fx, fz = ax + dx * t, az + dz * t
                    d = math.hypot(x - fx, z - fz)
                    if best is None or d < best[0]:
                        L = math.sqrt(L2)
                        best = (d, s, dx / L, dz / L, fx, fz)
        return best


# ---------------------------------------------------------------------------
# OSM
# ---------------------------------------------------------------------------

def load_osm():
    t = ET.parse(os.path.join(SCRIPTS, "raw_osm_wide.xml")).getroot()
    coords = {}
    nodes = []
    for n in t.iter("node"):
        lon, lat = float(n.get("lon")), float(n.get("lat"))
        coords[n.get("id")] = project(lon, lat)
        tags = {x.get("k"): x.get("v") for x in n.findall("tag")}
        if tags:
            x, z = coords[n.get("id")]
            nodes.append({"id": n.get("id"), "x": x, "z": z, "tags": tags})
    ways = []
    for w in t.iter("way"):
        tags = {x.get("k"): x.get("v") for x in w.findall("tag")}
        pts = [coords[nd.get("ref")] for nd in w.findall("nd") if nd.get("ref") in coords]
        ways.append({"id": w.get("id"), "tags": tags, "pts": pts, "refs": [nd.get("ref") for nd in w.findall("nd")]})
    return nodes, ways, coords


# ---------------------------------------------------------------------------
# Placement helpers
# ---------------------------------------------------------------------------

RING_NAMES = {"Opernring", "Kärntner Ring", "Schubertring", "Burgring"}
GRABEN_NAMES = {"Graben", "Kärntner Straße", "Kohlmarkt", "Stephansplatz", "Stock-im-Eisen-Platz"}
VEHICLE = {"primary", "secondary", "tertiary", "residential", "service", "living_street", "unclassified"}


def ang(dx, dz):
    """Yaw that turns local +z toward (dx, dz)."""
    return math.atan2(dx, dz)


def compass_to_yaw(deg):
    t = math.radians(deg)
    return ang(math.sin(t), -math.cos(t))


ROAD_WIDTH = {"primary": 15.0, "secondary": 12.0, "tertiary": 9.5, "residential": 7.5, "unclassified": 7.0, "living_street": 6.5,
              "pedestrian": 8.0, "service": 4.2, "footway": 2.4, "cycleway": 2.4, "path": 2.2}  # as in build_city_data.py


def outer_roads(ways):
    """Streets beyond the bbox of build_city_data.py."""
    known = {w.get("id") for w in ET.parse(os.path.join(SCRIPTS, "raw_osm.xml")).getroot().iter("way")}
    return [{"pts": w["pts"], "kind": w["tags"]["highway"], "width": ROAD_WIDTH[w["tags"]["highway"]], "name": w["tags"].get("name", "")}
            for w in ways if w["id"] not in known and w["tags"].get("highway") in ROAD_WIDTH and w["tags"].get("tunnel") != "yes"
            and w["tags"].get("area") != "yes" and len(w["pts"]) > 1 and not w["tags"].get("layer", "0").startswith("-")]


class Ctx:
    def __init__(self, city, context, roads):
        self.city = city
        self.F = Facades(city["buildings"] + context)
        self.R = Roads(city["roads"] + roads)
        self.parks = [p["outer"] for p in city["parks"]]
        self.plazas = [p["outer"] for p in city["plazas"]]

    def in_bounds(self, x, z, m=0.0):
        return outline.inside(x, z, 1.7)

    def in_park(self, x, z):
        return any(pip(x, z, p) for p in self.parks)

    def street(self, x, z, rad=40.0, vehicle=False, named=False):
        pred = None
        if vehicle:
            pred = lambda s: s[5] in VEHICLE
        elif named:
            pred = lambda s: bool(s[4]) and s[5] not in ("footway", "path", "cycleway")
        return self.R.nearest(x, z, rad, pred)

    def street_yaw(self, x, z):
        rd = self.street(x, z, named=True) or self.street(x, z)
        if not rd:
            return 0.0
        return ang(rd[2], rd[3])

    def face_street_yaw(self, x, z):
        """Yaw facing from (x, z) toward the nearest street centreline (perpendicular to it)."""
        rd = self.street(x, z, named=True) or self.street(x, z)
        if not rd:
            return 0.0
        d, s, ux, uz, fx, fz = rd
        px, pz = -uz, ux
        if (fx - x) * px + (fz - z) * pz < 0:
            px, pz = -px, -pz
        return ang(px, pz)

    def push_out(self, x, z, clearance=0.6, maxd=8.0):
        """Move a point that lies inside a footprint (or hugs it) to just outside the nearest facade."""
        f = self.F.nearest(x, z, maxd + 2)
        if self.F.inside(x, z):
            if not f or f[0] > maxd:
                return None
            _, px, pz, nx, nz = f
            # the normal points toward (x, z), i.e. inward: flip it
            return (px - nx * clearance, pz - nz * clearance)
        if f and f[0] < clearance:
            _, px, pz, nx, nz = f
            return (px + nx * clearance, pz + nz * clearance)
        return (x, z)

    def wall(self, x, z, maxd):
        """(px, pz, yaw) of the facade point if one is within maxd, yaw facing out of the wall."""
        inside = self.F.inside(x, z)
        f = self.F.nearest(x, z, maxd + 2)
        if not f or f[0] > maxd:
            return None
        _, px, pz, nx, nz = f
        if inside:
            nx, nz = -nx, -nz
        return (px, pz, ang(nx, nz))


def dedupe(items, rad):
    out = []
    for it in items:
        if all(math.hypot(it[0] - o[0], it[1] - o[1]) >= rad for o in out):
            out.append(it)
    return out


def seg_dist(x, z, ax, az, bx, bz):
    dx, dz = bx - ax, bz - az
    t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1)))
    return math.hypot(x - ax - t * dx, z - az - t * dz)


def poly_dist(x, z, ring):
    if pip(x, z, ring):
        return 0.0
    best = 1e9
    for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
        dx, dz = bx - ax, bz - az
        t = max(0.0, min(1.0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1)))
        best = min(best, math.hypot(x - ax - dx * t, z - az - dz * t))
    return best


def near_any(x, z, pts, rad):
    return any(math.hypot(x - p[0], z - p[1]) < rad for p in pts)


def poly_len(pts):
    return sum(math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1))


def sample_line(pts, step, offset=0.0):
    out = []
    acc = offset
    for i in range(len(pts) - 1):
        ax, az = pts[i]
        bx, bz = pts[i + 1]
        L = math.hypot(bx - ax, bz - az)
        if L < 1e-6:
            continue
        while acc <= L:
            t = acc / L
            out.append((ax + (bx - ax) * t, az + (bz - az) * t, ang(bx - ax, bz - az)))
            acc += step
        acc -= L
    return out


# ---------------------------------------------------------------------------
# Item builders
# ---------------------------------------------------------------------------

def build_lamps(ctx, osm_nodes):
    raw = []
    for x, z, p, g in ogd_points("LAMPENTAUSCHOGD"):
        raw.append((x, z))
    for n in osm_nodes:
        if n["tags"].get("highway") == "street_lamp":
            raw.append((n["x"], n["z"]))
    raw = dedupe(raw + SHADOW_LAMPS, 1.2)
    oper = [b["outer"] for b in ctx.city["buildings"] if b.get("name") == "Wiener Staatsoper"]
    with open(os.path.join(os.path.dirname(OUT_PATH), "statues.json")) as f:
        sj = json.load(f)
    sj = sj if isinstance(sj, list) else sj.get("statues", [])
    statues = [(t["x"], t["z"]) for t in sj]
    fountains = [(t["x"], t["z"]) for t in sj if t.get("id") in ("macht-land", "macht-see")]

    def near_oper(x, z):
        for ring in oper:
            if pip(x, z, ring):
                return True
            for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
                dx, dz = bx - ax, bz - az
                t = max(0.0, min(1.0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1)))
                if math.hypot(x - ax - dx * t, z - az - dz * t) < 3.0:
                    return True
        return False

    lamps = []
    josef = []
    for x, z in raw:
        if not ctx.in_bounds(x, z, 30):
            continue
        # Two mapped light points are on the steps of the Strauss monument.
        # Photographs show no freestanding lanterns on the landing.
        if (r2(x), r2(z)) in ((675.55, 256.01), (678.45, 252.50)):
            continue
        if near_any(x, z, fountains, 7.5):
            continue  # floodlights on the balustrades above the Michaelertrakt fountains
        F = ctx.F
        if any(p.get("kind") == "park" and -130 < min(q[0] for q in p["outer"]) and max(q[0] for q in p["outer"]) < 0
               and 300 < min(q[1] for q in p["outer"]) < 380 and poly_dist(x, z, p["outer"]) < 4.0 for p in ctx.city["parks"]):
            # verdigris four-globe garden candelabras by the Oper fountains (items/lamp/furn-1.jpg, opernring/furn-7.jpg)
            lamps.append(["candg", r2(x), r2(z), 0.0])
            continue
        if z > 345 and near_oper(x, z):
            # five-globe candelabras along the Staatsoper front and ramps (items/lamp/furn-2.jpg)
            w = ctx.wall(x, z, 6.0)
            if w:
                px, pz, yaw = w
                if near_any(px, pz, statues, 2.5):
                    continue  # floodlights for the loggia muses, not street lamps
                lamps.append(["cand", r2(px + math.sin(yaw) * 1.0), r2(pz + math.cos(yaw) * 1.0), round(yaw, 3)])
                continue
        if F.inside(x, z):
            w = ctx.wall(x, z, 6.0)
            if w:
                lamps.append(["wall", r2(w[0]), r2(w[1]), round(w[2], 3)])
            continue
        f = F.nearest(x, z, 14)
        rd = ctx.street(x, z, 40)
        park = ctx.in_park(x, z)
        if f and f[0] < 1.5 and not park:
            _, px, pz, nx, nz = f
            lamps.append(["wall", r2(px), r2(pz), round(ang(nx, nz), 3)])
            continue
        named = ctx.street(x, z, 22, named=True)
        if named and named[1][4] in ("Operngasse", "Philharmonikerstraße", "Kärntner Straße", "Herbert-von-Karajan-Platz") \
                and named[1][5] != "pedestrian" and 235 < z < 400 and not park and named[0] > named[1][6] * 0.5 + 0.5:
            # 10 m single swan-neck masts round the Oper (philharmonikerstrasse/furn-1..3.jpg, opernring/furn-8.jpg)
            lamps.append(["ped1", r2(x), r2(z), round(ang(named[4] - x, named[5] - z), 3)])
            continue
        if named and named[1][4] in ("Neuer Markt", "Albertinaplatz") and named[0] < 14 and not park:
            # 10 m double-arm masts (neuer-markt/furn-2,4.jpg, albertinaplatz/furn-4,5.jpg)
            lamps.append(["ped2", r2(x), r2(z), round(ang(named[2], named[3]) + math.pi / 2, 3)])
            continue
        if (named and named[1][4] in ("Michaelerplatz", "Heldenplatz") and named[0] < 14) or (x < -335 and -150 < z < 58):
            # Alt-Wiener lantern posts on Michaelerplatz and across Heldenplatz (heldenplatz/furn-6.jpg)
            lamps.append(["park", r2(x), r2(z), round(ang(named[2], named[3]), 3) if named else 0.0])
            continue
        on_graben = ctx.R.nearest(x, z, 20, lambda s: s[4] == "Graben" and s[5] == "pedestrian")
        if on_graben and on_graben[0] < 20 and not park:
            named = on_graben
        if named and named[1][4] in GRABEN_NAMES and named[1][5] == "pedestrian" and named[0] < (20 if named[1][4] == "Graben" else 12) and not park:
            # pedestrian-zone swan-neck masts (Graben, Kohlmarkt, Kärntner Straße photos)
            d, s, ux, uz, fx, fz = named
            yaw = ang(fx - x, fz - z) if d > 1.0 else ang(ux, uz)
            lamps.append(["ped", r2(x), r2(z), round(yaw, 3)])
            continue
        if rd and not park:
            d, s, ux, uz, fx, fz = rd
            px, pz = -uz, ux
            on_road = s[5] in VEHICLE and d < s[6] * 0.5 - 0.4
            if s[4] == "Josefsplatz" and on_road and -85 < z < -20:
                josef.append((x, z, ang(ux, uz)))
                continue
            michael = math.hypot(x + 255, z + 208) < 50
            if michael and not on_road:
                # lantern posts at the mouths of Reitschulgasse and Schauflergasse (Commons: Wien 01 Reitschulgasse b)
                lamps.append(["park", r2(x), r2(z), round(ang(ux, uz), 3)])
                continue
            # a side street opposite: the wire runs aslant to the next house corner
            wires = []
            for sgn in (1, -1):
                hits = []
                for deg in (0, 15, -15, 30, -30, 45, -45, 60, -60) if on_road else (0,):
                    c, w = math.cos(math.radians(deg)), math.sin(math.radians(deg))
                    dx, dz = sgn * px * c + ux * w, sgn * pz * c + uz * w
                    r = F.ray(x, z, dx, dz, 26)
                    if r and r > 1.5:
                        hits.append((r + abs(deg) * 0.2, x + dx * r, z + dz * r, r))
                        if deg == 0:
                            break
                wires.append(min(hits) if hits else None)
            l, r = wires
            if l and r and l[3] + r[3] < (40 if on_road and s[4] not in RING_NAMES else 26):
                lamp = ["cable", r2(x), r2(z), round(ang(ux, uz), 3), r2(l[1]), r2(l[2]), r2(r[1]), r2(r[2])]
                if math.hypot(x + 255, z + 208) < 60:
                    lamp.append(12.5)  # tied to the balustrades of the Michaelertrakt (same photo, macht-see/4.jpg)
                lamps.append(lamp)
                continue
            if on_road and (s[5] in ("primary", "secondary") or s[4] in RING_NAMES):
                # suspended over a wide carriageway from poles at both kerbs
                half = s[6] * 0.5 + 0.9
                ax, az = fx + px * half, fz + pz * half
                bx, bz = fx - px * half, fz - pz * half
                if ctx.in_bounds(ax, az) and ctx.in_bounds(bx, bz):
                    lamps.append(["span", r2(x), r2(z), round(ang(ux, uz), 3), r2(ax), r2(az), r2(bx), r2(bz)])
                    continue
        name = rd[1][4] if rd else ""
        yaw = ang(rd[2], rd[3]) if rd else 0.0
        if rd and rd[0] > 1.0:
            yaw = ang(rd[4] - x, rd[5] - z)
        if rd and not park and s[5] in VEHICLE and d < s[6] * 0.5:
            # no house to tie a wire to: mast at the kerb
            side = 1 if (x - fx) * px + (z - fz) * pz > 0 else -1
            kerbs = [(fx + k * px * (s[6] * 0.5 + 0.7), fz + k * pz * (s[6] * 0.5 + 0.7)) for k in (side, -side)]
            x, z = next((p for p in kerbs if ctx.in_bounds(*p)), (x, z))
            yaw = ang(fx - x, fz - z)
        if park:
            lamps.append(["park", r2(x), r2(z), round(yaw, 3)])
        elif name in RING_NAMES and rd[0] < 30:
            lamps.append(["ring", r2(x), r2(z), round(yaw, 3)])
        elif name in GRABEN_NAMES and rd[1][5] == "pedestrian" and rd[0] < 14:
            lamps.append(["ped", r2(x), r2(z), round(yaw, 3)])
        else:
            lamps.append(["pole", r2(x), r2(z), round(yaw, 3)])
    # Josefsplatz: luminaires on one wire along the street, braced to the palace fronts (Commons: Wien 01 Josefsplatz b)
    josef.sort(key=lambda j: j[1])
    for i, (x, z, yaw) in enumerate(josef):
        best = min(((d, a) for a in [k * math.pi / 18 for k in range(36)]
                    if math.sin(a) > 0.3 and (d := ctx.F.ray(x, z, math.sin(a), math.cos(a), 26))), default=None)
        nx, nz = josef[i + 1][:2] if i + 1 < len(josef) else josef[i - 1][:2]
        ax, az = (x + math.sin(best[1]) * best[0], z + math.cos(best[1]) * best[0]) if best else (nx, nz)
        lamps.append(["line", r2(x), r2(z), round(yaw, 3), r2(ax), r2(az), r2(nx), r2(nz)])
    return lamps


def bench_variant(ctx, x, z, tags):
    if ctx.in_park(x, z):
        return "park"
    if tags.get("material") == "stone" or tags.get("backrest") == "no":
        return "stone"
    rd = ctx.street(x, z, 20, named=True)
    if rd and rd[1][4] in GRABEN_NAMES and rd[0] < 12:
        return "graben"
    return "city"


with open(os.path.join(ROOT, "public", "data", "statues.json")) as f:
    MONUMENTS = [(t["x"], t["z"], t["clear"]) for t in json.load(f) if t.get("clear")]


def at_monument(x, z, margin=0.0):
    """inside the ground a monument keeps clear"""
    return any(math.hypot(x - a, z - b) < r + margin for a, b, r in MONUMENTS)


def build_benches(ctx, nodes, ways):
    out = []
    for n in nodes:
        t = n["tags"]
        if t.get("amenity") != "bench" and t.get("leisure") != "picnic_table":
            continue
        p = ctx.push_out(n["x"], n["z"], 0.7)
        if not p or not ctx.in_bounds(*p, 20):
            continue
        x, z = p
        if "direction" in t:
            try:
                yaw = compass_to_yaw(float(t["direction"]))
            except ValueError:
                yaw = None
        else:
            yaw = None
        if yaw is None:
            w = ctx.wall(x, z, 2.5)
            yaw = w[2] if w else ctx.face_street_yaw(x, z)
        out.append([r2(x), r2(z), round(yaw, 3), bench_variant(ctx, x, z, t)])
    lines = []
    for w in ways:
        if w["tags"].get("amenity") != "bench" or len(w["pts"]) < 2:
            continue
        L = poly_len(w["pts"])
        if L < 8:
            # short mapped benches: one bench per 2.4 m along the way
            for x, z, yaw in sample_line(w["pts"], 2.4, 1.2):
                out.append([r2(x), r2(z), round(yaw + math.pi / 2, 3), bench_variant(ctx, x, z, w["tags"])])
            continue
        lines.append({"pts": [[r2(a), r2(b)] for a, b in w["pts"]], "v": "stone"})
    # some benches are mapped as a node and a way; none stands on the steps of a monument
    kept = []
    for b in out:
        if near_any(b[0], b[1], kept, 1) or at_monument(b[0], b[1], 0.5):
            continue
        kept.append(b)
    return kept, lines


def build_bins(ctx, nodes, lamps):
    poles = [(l[1], l[2]) for l in lamps if l[0] in ("pole", "ped", "ring", "park")]
    out = []
    for n in nodes:
        if n["tags"].get("amenity") != "waste_basket" and n["tags"].get("amenity") != "waste_disposal":
            continue
        p = ctx.push_out(n["x"], n["z"], 0.5)
        if not p or not ctx.in_bounds(*p, 20):
            continue
        x, z = p
        named = ctx.street(x, z, 16, named=True)
        if named and named[1][4] in GRABEN_NAMES and named[0] < 12:
            # stainless drums on a post in the pedestrian zone (kaerntner-strasse/3.jpg)
            out.append([r2(x), r2(z), round(ctx.face_street_yaw(x, z), 3), "steel"])
            continue
        w = ctx.wall(x, z, 1.2)
        if w:
            out.append([r2(w[0]), r2(w[1]), round(w[2], 3), "wall"])
            continue
        lp = min(poles, key=lambda q: math.hypot(q[0] - x, q[1] - z)) if poles else None
        if lp and math.hypot(lp[0] - x, lp[1] - z) < 1.5:
            yaw = ang(x - lp[0], z - lp[1]) if math.hypot(lp[0] - x, lp[1] - z) > 0.05 else ctx.face_street_yaw(x, z)
            out.append([r2(lp[0]), r2(lp[1]), round(yaw, 3), "lamp"])
        else:
            out.append([r2(x), r2(z), round(ctx.face_street_yaw(x, z), 3), "post"])
    return out


def build_bollards(ctx, nodes, ways):
    out = []
    for n in nodes:
        t = n["tags"]
        if t.get("barrier") != "bollard":
            continue
        if not ctx.in_bounds(n["x"], n["z"], 20):
            continue
        v = t.get("bollard", "fixed")
        if t.get("material") == "stone":
            v = "stone"
        out.append([r2(n["x"]), r2(n["z"]), 0.0, v])
    for w in ways:
        t = w["tags"]
        if t.get("barrier") != "bollard" or len(w["pts"]) < 2:
            continue
        L = poly_len(w["pts"])
        step = 1.6 if L > 3.2 else max(0.9, L / 2)
        for x, z, yaw in sample_line(w["pts"], step):
            out.append([r2(x), r2(z), round(yaw, 3), t.get("bollard", "fixed")])
    return dedupe(out, 0.5)


def build_bike_racks(ctx, nodes):
    racks = []
    for x, z, p, g in ogd_points("FAHRRADABSTELLANLAGEOGD"):
        cap = int(p.get("ANZAHL") or 6)
        racks.append([x, z, cap])
    for n in nodes:
        t = n["tags"]
        if t.get("amenity") != "bicycle_parking":
            continue
        if near_any(n["x"], n["z"], racks, 7.0):
            continue
        try:
            cap = int(t.get("capacity", "6"))
        except ValueError:
            cap = 6
        racks.append([n["x"], n["z"], cap])
    out = []
    for x, z, cap in racks:
        p = ctx.push_out(x, z, 1.0)
        if not p or not ctx.in_bounds(*p, 10):
            continue
        x, z = p
        bows = max(1, min(10, (cap + 1) // 2))
        out.append([r2(x), r2(z), round(ctx.street_yaw(x, z), 3), bows])
    return out


def build_citybikes(ctx, nodes):
    out = []
    for n in nodes:
        t = n["tags"]
        if t.get("amenity") == "bicycle_rental":
            p = ctx.push_out(n["x"], n["z"], 1.2)
            if p:
                out.append([r2(p[0]), r2(p[1]), round(ctx.street_yaw(*p), 3), 8])
    return out


def build_post_boxes(ctx, nodes):
    out = []
    for n in nodes:
        if n["tags"].get("amenity") != "post_box":
            continue
        w = ctx.wall(n["x"], n["z"], 3.0)
        if w:
            out.append([r2(w[0]), r2(w[1]), round(w[2], 3), "wall"])
        else:
            p = ctx.push_out(n["x"], n["z"], 0.6)
            if p:
                out.append([r2(p[0]), r2(p[1]), round(ctx.face_street_yaw(*p), 3), "post"])
    return out


def build_columns(ctx, nodes):
    cols = []
    for x, z, p, g in ogd_points("WERBETRAEGERPKTOGD"):
        if p.get("GRUPPE") in ("LS", "LF"):
            cols.append([x, z, "lit" if p["GRUPPE"] == "LF" else "classic"])
    for n in nodes:
        if n["tags"].get("advertising") == "column" and not near_any(n["x"], n["z"], cols, 4.0):
            cols.append([n["x"], n["z"], "classic"])
    out = []
    for x, z, v in dedupe(cols, 2.0):
        p = ctx.push_out(x, z, 1.2)
        if p and ctx.in_bounds(*p, 10):
            out.append([r2(p[0]), r2(p[1]), round(ctx.street_yaw(*p), 3), v])
    return out


def build_citylights(ctx):
    out = []
    for f in ogd("WERBETRAEGERLINOGD"):
        if f["properties"].get("GRUPPE") != "CL":
            continue
        pts = [project(*c[:2]) for c in f["geometry"]["coordinates"]]
        (ax, az), (bx, bz) = pts[0], pts[-1]
        x, z = (ax + bx) / 2, (az + bz) / 2
        p = ctx.push_out(x, z, 0.5)
        if not p or not ctx.in_bounds(*p, 10):
            continue
        out.append([r2(p[0]), r2(p[1]), round(ang(bx - ax, bz - az) + math.pi / 2, 3), r2(max(1.2, math.hypot(bx - ax, bz - az)))])
    return out


def build_phones(ctx, nodes):
    pts = []
    for x, z, p, g in ogd_points("WERBETRAEGERPKTOGD"):
        if p.get("GRUPPE") == "TK":
            pts.append((x, z))
    for n in nodes:
        if n["tags"].get("amenity") == "telephone" and not near_any(n["x"], n["z"], pts, 3.0):
            pts.append((n["x"], n["z"]))
    out = []
    for x, z in dedupe(pts, 0.9):
        p = ctx.push_out(x, z, 0.6)
        if not p or not ctx.in_bounds(*p, 10):
            continue
        w = ctx.wall(p[0], p[1], 1.2)
        yaw = w[2] if w else ctx.face_street_yaw(*p)
        out.append([r2(p[0]), r2(p[1]), round(yaw, 3)])
    return out


def build_fountains(ctx, nodes):
    pts = []
    for x, z, p, g in ogd_points("TRINKBRUNNENOGD"):
        typ = p.get("BASIS_TYP_TXT") or ""
        v = "mist" if "Mobiler" in typ else ("tap" if "Auslauf" in typ else "hydrant")
        # The city also lists ornamental fountains and the bowls of the
        # Donauweibchen. Keep their points for matching OSM drinking taps.
        if typ == "Zierbrunnen" or math.hypot(x - 719.2, z - 213.3) < 1:
            v = None
        pts.append([x, z, v, "Tränke" in typ])
    for n in nodes:
        if n["tags"].get("amenity") == "drinking_water" and not near_any(n["x"], n["z"], pts, 6.0):
            pts.append([n["x"], n["z"], "hydrant", False])
    out = []
    for x, z, v, trough in pts:
        if v is None:
            continue
        p = ctx.push_out(x, z, 0.7)
        if p and ctx.in_bounds(*p, 10):
            out.append([r2(p[0]), r2(p[1]), round(ctx.face_street_yaw(*p), 3), v, 1 if trough else 0])
    return out


def surface_steps(ways):
    out = []
    for w in ways:
        t = w["tags"]
        if t.get("highway") not in ("steps", "footway") or len(w["pts"]) < 2:
            continue
        if t.get("highway") == "footway" and not t.get("conveying"):
            continue
        if t.get("tunnel") == "yes" or t.get("covered") == "yes":
            continue
        lvl = t.get("level", "")
        if lvl and not any(v.strip() in ("0", "-0") for v in lvl.split(";")):
            continue
        pts = w["pts"]
        if t.get("incline") == "up":
            pts = pts[::-1]
        out.append({"pts": pts, "esc": t.get("conveying", "no") != "no",
                    "w": float(t.get("width", "0") or 0), "steps": int(t.get("step_count", 0))})
    return out


def build_stairwells(ctx, nodes, ways):
    """U-Bahn entrances and the Graben Loos toilets: stair openings with balustrades."""
    steps = surface_steps(ways)
    out = []

    def gather(x, z, rad):
        lanes = []
        for s in steps:
            if min(math.hypot(px - x, pz - z) for px, pz in s["pts"]) < rad and poly_len(s["pts"]) < 16:
                lanes.append(s)
        return lanes

    def stair_from(lanes, kind, name):
        (ax, az), (bx, bz) = lanes[0]["pts"][0], lanes[0]["pts"][-1]
        L = math.hypot(bx - ax, bz - az)
        ux, uz = (bx - ax) / L, (bz - az) / L
        px, pz = -uz, ux
        offs = []
        tops = []
        lengths = []
        for ln in lanes:
            (cx, cz), (dx, dz) = ln["pts"][0], ln["pts"][-1]
            if (dx - cx) * ux + (dz - cz) * uz < 0:
                cx, cz, dx, dz = dx, dz, cx, cz
            offs.append(((cx + dx) / 2 - ax) * px + ((cz + dz) / 2 - az) * pz)
            tops.append((cx - ax) * ux + (cz - az) * uz)
            lengths.append(math.hypot(dx - cx, dz - cz))
        # Each OSM way describes a separate flight. Use the outside edges
        # of the outermost ways, including the wider stationary staircase.
        # Parkring's lower return (-0.6;-0.3) must never set the street axis.
        widths = [ln["w"] or (1.8 if ln["esc"] else 2.2) for ln in lanes]
        o0 = min(o - w / 2 for o, w in zip(offs, widths))
        o1 = max(o + w / 2 for o, w in zip(offs, widths))
        t0 = min(tops)
        length = max(lengths)
        width = o1 - o0
        mid_o = (o0 + o1) / 2
        tx = ax + ux * t0 + px * mid_o
        tz = az + uz * t0 + pz * mid_o
        esc = sum(1 for ln in lanes if ln["esc"])
        # Increasing local offset in stairwell.ts points opposite to (px,pz).
        order = sorted(range(len(lanes)), key=lambda i: -offs[i])
        layout = "".join("e" if lanes[i]["esc"] else "s" for i in order)
        steps = max((ln["steps"] for ln in lanes if not ln["esc"]), default=0)
        return {"t": kind, "x": r2(tx), "z": r2(tz), "r": round(ang(ux, uz), 3),
                "len": r2(length), "w": r2(width), "esc": esc, "name": name, "lanes": layout, "steps": steps}

    used = set()
    for n in nodes:
        t = n["tags"]
        if t.get("railway") != "subway_entrance":
            continue
        lanes = [ln for ln in gather(n["x"], n["z"], 6.0) if id(ln) not in used]
        if not lanes:
            continue
        # keep lanes roughly parallel with the first one
        (ax, az), (bx, bz) = lanes[0]["pts"][0], lanes[0]["pts"][-1]
        u = (bx - ax, bz - az)
        par = [ln for ln in lanes if abs((ln["pts"][-1][0] - ln["pts"][0][0]) * u[1] - (ln["pts"][-1][1] - ln["pts"][0][1]) * u[0]) /
               (math.hypot(*u) * poly_len(ln["pts"]) + 1e-9) < 0.4]
        for ln in par:
            used.add(id(ln))
        flight = stair_from(par, "ubahn", t.get("name", ""))
        # The first landing is still open to the sky. Offsets are along,
        # across the first flight. Leave the return slot beside Parkring's
        # nine steps (492076227, 492076226, 492076222) and the quarter turn
        # beside the lift on Minoritenplatz (491069126, 491069125, 491069124).
        if flight["name"] == "Parkring":
            flight["pit"] = [[0, .85], [4.95, .85], [4.95, -2.6], [0, -2.6]]
            flight["turn"] = [2.88, -1.75, 180, 4.38, 14]
        elif flight["name"] == "Minoritenplatz":
            flight["pit"] = [[0, -1.25], [5.95, -1.25], [5.95, 3.45], [3.45, 3.45], [3.45, 1.25], [0, 1.25]]
            flight["turn"] = [4.7, 1.25, 90, 4.05, 12]
        elif flight["name"] == "Kärntner Ring" and not flight["esc"]:
            # The covered continuation of 310509465 is 1573943208.
            flight["turn"] = [4.88, 0, 0, 2.85, 8]
        out.append(flight)
    for n in nodes:
        t = n["tags"]
        if t.get("amenity") == "toilets" and "Graben" in t.get("name", ""):
            lanes = gather(n["x"], n["z"], 2.0)
            if lanes:
                out.append(stair_from(lanes[:1], "loos", t.get("name", "")))
    # stair of the former Albertinapassage by the Operngasse
    lanes = gather(-125.3, 350.2, 2.0)
    if lanes:
        out.append(stair_from(lanes[:1], "passage", "Albertinapassage"))
    return out


def build_elevators(ctx, nodes):
    out = []
    for n in nodes:
        t = n["tags"]
        if t.get("highway") != "elevator":
            continue
        lvl = t.get("level", "")
        if lvl and "0" not in [v.strip() for v in lvl.split(";")]:
            continue
        if ctx.F.inside(n["x"], n["z"]):
            continue
        out.append([r2(n["x"]), r2(n["z"]), round(ctx.street_yaw(n["x"], n["z"]), 3)])
    return dedupe(out, 3.0)


def build_info(ctx, nodes):
    out = []
    for n in nodes:
        t = n["tags"]
        if t.get("tourism") != "information" or t.get("information") not in ("board", "map", "guidepost"):
            continue
        if ctx.F.inside(n["x"], n["z"]):
            continue
        v = {"public_transport": "transit", "history": "history"}.get(t.get("board_type", ""), "map")
        if t.get("information") == "guidepost":
            v = "guidepost"
        out.append([r2(n["x"]), r2(n["z"]), round(ctx.face_street_yaw(n["x"], n["z"]), 3), v])
    return out


def build_signals(ctx, nodes, ways):
    """Signal poles at both kerbs of every signalised crossing, facing the traffic."""
    out = []
    trams = json.load(open(os.path.join(os.path.dirname(OUT_PATH), "roads-detail.json")))["trams"]
    rails = [(t[i], t[i + 1], t[i + 2], t[i + 3]) for t in trams for i in range(0, len(t) - 2, 2)]
    node_ways = defaultdict(list)
    for w in ways:
        if w["tags"].get("highway") in VEHICLE or w["tags"].get("highway") in ("primary_link", "secondary_link"):
            for i, ref in enumerate(w["refs"]):
                node_ways[ref].append((w, i))
    for n in nodes:
        t = n["tags"]
        sig = t.get("highway") == "traffic_signals" or (t.get("highway") == "crossing" and t.get("crossing") == "traffic_signals") \
            or t.get("crossing:signals") == "yes"
        if not sig or not ctx.in_bounds(n["x"], n["z"], 10):
            continue
        ws = node_ways.get(n["id"])
        if ws:
            w, i = ws[0]
            pts = w["pts"]
            a = pts[max(0, i - 1)]
            b = pts[min(len(pts) - 1, i + 1)]
            ux, uz = b[0] - a[0], b[1] - a[1]
            L = math.hypot(ux, uz) or 1
            ux, uz = ux / L, uz / L
            lanes = float(w["tags"].get("lanes", "2") or 2)
            half = lanes * 1.7 + 0.8
        else:
            rd = ctx.street(n["x"], n["z"], 20, vehicle=True)
            if not rd:
                continue
            ux, uz = rd[2], rd[3]
            half = rd[1][6] * 0.5 + 0.8
        px, pz = -uz, ux
        for sgn in (1, -1):
            x = n["x"] + px * half * sgn
            z = n["z"] + pz * half * sgn
            # beside the tracks, not on them
            for _ in range(24):
                if min(seg_dist(x, z, *r) for r in rails) >= 1.9:
                    break
                x += px * sgn * 0.5
                z += pz * sgn * 0.5
            if ctx.F.inside(x, z):
                continue
            yaw = ang(-ux * sgn, -uz * sgn) if False else ang(ux * -sgn, uz * -sgn)
            out.append([r2(x), r2(z), round(yaw, 3), 1 if t.get("highway") == "crossing" or t.get("crossing") else 0])
    return dedupe(out, 2.5)


def build_vending(ctx, nodes):
    out = []
    for n in nodes:
        t = n["tags"]
        if t.get("amenity") != "vending_machine":
            continue
        if t.get("indoor") == "yes" or t.get("level", "0").startswith("-"):
            continue  # U-Bahn mezzanines; street ticket machines at the Ring stops are gone (items/ticket-machine/furn-1.jpg)
        v = {"public_transport_tickets": "ticket", "cigarettes": "cig", "excrement_bags": "dogbag"}.get(t.get("vending", ""), "misc")
        w = ctx.wall(n["x"], n["z"], 2.0)
        if w:
            out.append([r2(w[0]), r2(w[1]), round(w[2], 3), v, 1])
        elif not ctx.F.inside(n["x"], n["z"]):
            out.append([r2(n["x"]), r2(n["z"]), round(ctx.face_street_yaw(n["x"], n["z"]), 3), v, 0])
    for x, z, p, g in ogd_points("HUNDESACKERLOGD"):
        if near_any(x, z, out, 3.0):
            continue
        q = ctx.push_out(x, z, 0.5)
        if q and ctx.in_bounds(*q, 10):
            out.append([r2(q[0]), r2(q[1]), round(ctx.face_street_yaw(*q), 3), "dogbag", 0])
    return out


def build_shelters(ctx, ways):
    out = []
    for w in ways:
        if w["tags"].get("amenity") != "shelter" or len(w["pts"]) < 4:
            continue
        pts = w["pts"][:-1] if w["pts"][0] == w["pts"][-1] else w["pts"]
        cx = sum(p[0] for p in pts) / len(pts)
        cz = sum(p[1] for p in pts) / len(pts)
        # longest edge gives the orientation
        best = max(range(len(pts)), key=lambda i: math.hypot(pts[(i + 1) % len(pts)][0] - pts[i][0], pts[(i + 1) % len(pts)][1] - pts[i][1]))
        a, b = pts[best], pts[(best + 1) % len(pts)]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        dep = max(math.hypot(p[0] - a[0] - (b[0] - a[0]) * (((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (L * L)),
                             p[1] - a[1] - (b[1] - a[1]) * (((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (L * L))) for p in pts)
        # the Bristol stop has the concrete-roof/granite-pillar shelter (items/tram-shelter/furn-1,2.jpg),
        # the other Ring stops modern glass ones (items/tram-shelter/furn-3,4.jpg, opernring/furn-7.jpg)
        kind = "granite" if math.hypot(cx - 18, cz - 418) < 6 else "glass"
        out.append([r2(cx), r2(cz), round(ang(b[0] - a[0], b[1] - a[1]), 3), r2(min(L, 14)), r2(min(max(dep, 1.4), 2.4)), kind])
    with open(os.path.join(os.path.dirname(OUT_PATH), "roads-detail.json")) as f:
        roads = json.load(f)
    # platforms tagged shelter=yes whose shelter is not mapped on its own (nor a station building)
    for x, z, a, *_ in roads["shelters"]:
        if not ctx.F.inside(x, z) and all(math.hypot(x - o[0], z - o[1]) > 10 for o in out):
            out.append([x, z, round(ang(math.cos(a), math.sin(a)), 3), 8, 1.4, "glass"])
    # open side toward the nearest track
    rails = [(t[i], t[i + 1], t[i + 2], t[i + 3]) for t in roads["trams"] for i in range(0, len(t) - 2, 2)]

    def track_dist(x, z):
        best = 1e9
        for ax, az, bx, bz in rails:
            dx, dz = bx - ax, bz - az
            t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / ((dx * dx + dz * dz) or 1)))
            best = min(best, math.hypot(x - ax - t * dx, z - az - t * dz))
        return best

    for o in out:
        fx, fz = math.cos(o[2]), -math.sin(o[2])
        if track_dist(o[0] - fx, o[1] - fz) < track_dist(o[0] + fx, o[1] + fz):
            o[2] = round(o[2] + math.pi, 3)
        print("shelter", o, "track", round(track_dist(o[0], o[1]), 2))
    return out


# roofs over the Ring passages and stops: building id -> kind, index of the outline edge left open (-1: none).
# glass: Opernpassage (Commons: GuentherZ 2009-10-01 1414), dark: Albertinapassage (Commons: Wien 01 Albertinapassage b)
PAVILIONS = {
    "w216976081": ("glass", 3), "w216976080": ("glass", 1), "w216976079": ("glass", 3),
    "w1538462632": ("barrel", -1), "w351206446": ("row", -1),
    "w314959186": ("dark", -1), "w351249280": ("dark", -1),
    "w351249282": ("shop", -1), "w411304776": ("lift", -1),
}
# roof outlines from the 2025 orthophoto: Burgring stop (outside the building data), garage stairs on
# Kärntner Straße (wider than its building outline; Commons: At Vienna 2025 249)
ORTHO_PAVILIONS = [
    ("garage", -1, [(4.2, 298.2), (11.0, 300.8), (9.0, 308.0), (1.8, 305.8)]),
    ("glass", -1, [(-456.1, 261.0), (-450.2, 267.8), (-455.3, 273.5), (-461.4, 266.0)]),
    ("glass", -1, [(-440.9, 240.4), (-434.4, 247.1), (-439.7, 252.8), (-445.7, 244.9)]),
]


def build_pavilions(ctx):
    out = [[PAVILIONS[b["id"]][0], PAVILIONS[b["id"]][1], [v for p in b["outer"] for v in p]]
           for b in ctx.city["buildings"] if b["id"] in PAVILIONS]
    return out + [[k, e, [v for p in pts for v in p]] for k, e, pts in ORTHO_PAVILIONS]


def build_taxi(ctx):
    out = []
    for f in ogd("TAXIOGD"):
        c = f["geometry"]["coordinates"]
        if f["geometry"]["type"] == "MultiLineString":
            c = c[0]
        pts = [project(*q[:2]) for q in c]
        x, z = pts[0]
        rd = ctx.street(x, z, 20, vehicle=True)
        if not rd:
            continue
        d, s, ux, uz, fx, fz = rd
        px, pz = x - fx, z - fz
        L = math.hypot(px, pz)
        if L < 0.1:
            px, pz, L = -uz, ux, 1.0
        half = s[6] * 0.5 + 0.7
        sx, sz = fx + px / L * half, fz + pz / L * half
        if ctx.F.inside(sx, sz) or not ctx.in_bounds(sx, sz, 5):
            continue
        out.append([r2(sx), r2(sz), round(ang(-px, -pz), 3)])
    return dedupe(out, 4.0)


def build_tree_grates(ctx, city):
    out = []
    with open(os.path.join(os.path.dirname(OUT_PATH), "roads-detail.json")) as f:
        lawns = [list(zip(r[4][::2], r[4][1::2])) for r in json.load(f)["surfaces"] if r[1] in ("WI", "ST")]
    lawns = [(min(p[0] for p in r), max(p[0] for p in r), r) for r in lawns]
    for t in city["trees"]:
        x, z = t["x"], t["z"]
        if "y" in t or ctx.in_park(x, z) or not ctx.in_bounds(x, z) or at_monument(x, z) or any(a <= x <= b and pip(x, z, r) for a, b, r in lawns):
            continue
        out.append([r2(x), r2(z), round(ctx.street_yaw(x, z), 3)])
    return out


def build_planters(ctx, nodes, ways):
    polys = []
    for w in ways:
        t = w["tags"]
        if (t.get("man_made") == "planter" or t.get("barrier") == "planter") and len(w["pts"]) >= 4:
            pts = w["pts"][:-1] if w["pts"][0] == w["pts"][-1] else w["pts"]
            polys.append([[r2(a), r2(b)] for a, b in pts])
    pots = []
    for n in nodes:
        if n["tags"].get("man_made") == "planter" or n["tags"].get("barrier") == "planter":
            p = ctx.push_out(n["x"], n["z"], 0.8)
            if p:
                pots.append([r2(p[0]), r2(p[1]), round(ctx.street_yaw(*p), 3)])
    return polys, pots


def build_kiosk_extras(ctx, ways):
    """Würstelstand counters: stand-up tables next to the real kiosks."""
    out = []
    for w in ways:
        t = w["tags"]
        if t.get("building") != "kiosk" or t.get("amenity") not in ("fast_food",) or len(w["pts"]) < 4:
            continue
        pts = w["pts"][:-1]
        cx = sum(p[0] for p in pts) / len(pts)
        cz = sum(p[1] for p in pts) / len(pts)
        rd = ctx.street(cx, cz, 30)
        yaw = ctx.face_street_yaw(cx, cz)
        r = max(math.hypot(p[0] - cx, p[1] - cz) for p in pts)
        out.append([r2(cx), r2(cz), round(yaw, 3), r2(r), t.get("name", "")])
    return out


# Schanigärten digitised from the Stadt Wien / basemap.at orthophoto (umbrella grids visible from above):
# centre, length along the street, depth, street direction, umbrella columns x rows, canopy colour
CURATED_GARDENS = [
    # Graben: two dark parasol blocks in the middle east of the Pestsäule, cream parasols at the east end
    (0.5, -275, 16, 8, (90, 65), 4, 2, "#3b3b3e", "Graben"),
    (14, -262, 14, 7, (90, 65), 4, 2, "#3b3b3e", "Graben"),
    (35, -245, 10, 7, (45, 16), 3, 2, "#a49e94", "Graben"),
    (54, -240, 7, 7, (45, 16), 2, 2, "#a49e94", "Graben"),
    (69, -235, 11, 7, (45, 16), 3, 2, "#a49e94", "Graben"),
    # Stephansplatz; Haas-Haus foot facing the Graben, box-hedge troughs (stephansplatz/furn-8.jpg).
    # The cream squares around the Haas-Haus drum in the aerial are its roof-terrace umbrellas.
    (94.7, -255.4, 9, 4.5, (-0.607, 0.795), 2, 1, "#efe9dc", "Stock-im-Eisen-Platz", "walk"),
    (153, -271, 13, 6, (0.6, -0.8), 3, 2, "#e6dcc4", "Stephansplatz"),
    # Kärntner Straße
    (117, -108, 10, 3.5, (0, 1), 2, 1, "#ebe4d2", "Kärntner Straße"),
    (114, -86, 20, 3.5, (0.15, 1), 4, 1, "#c9483c", "Kärntner Straße"),
    (107, -40, 10, 3, (-0.1, 1), 3, 1, "#f1ede3", "Kärntner Straße"),
    (106, -20, 11, 3, (-0.1, 1), 3, 1, "#f1ede3", "Kärntner Straße"),
    (104, 2, 10, 2.8, (-0.15, 1), 3, 1, "#f1ede3", "Kärntner Straße"),
    (96, 24, 8, 3, (-0.3, 1), 2, 1, "#f1ede3", "Kärntner Straße"),
    (90, 42, 12, 3, (-0.35, 1), 3, 1, "#f1ede3", "Kärntner Straße"),
    (28, 237, 10, 3, (-0.2, 1), 3, 1, "#f1ede3", "Kärntner Straße"),
    (22, 254, 4.5, 4.5, (-0.2, 1), 1, 1, "#f1ede3", "Kärntner Straße"),
    # Neuer Markt
    (57, -67, 12, 7, (0, 1), 3, 2, "#e6dcc4", "Neuer Markt"),
    (52, -41, 7, 6, (0, 1), 1, 1, "#e6dcc4", "Neuer Markt"),
]

SG_KIND = {
    "Schanigarten Gehsteig": "walk",
    "Schanigarten Fußgänger/Begegnungszone": "zone",
    "Schanigarten Parkspur": "park",
    "Schanigarten Gehsteig und Parkspur": "park",
    "Schanigarten Privatgrund": "zone",
}


def place_garden(ctx, x, z, street, kind, area, name, style):
    pred = (lambda s: s[4] == street) if street else (lambda s: bool(s[4]) and s[5] not in ("footway", "path", "cycleway"))
    rd = ctx.R.nearest(x, z, 45, pred) or ctx.street(x, z, 45, named=True)
    if not rd:
        return None
    d, s, ux, uz, fx, fz = rd
    nx, nz = x - fx, z - fz
    L = math.hypot(nx, nz)
    if L < 0.5:
        nx, nz = -uz, ux
    else:
        nx, nz = nx / L, nz / L
    D = ctx.F.ray(fx, fz, nx, nz, 40) or max(L, 4.0)
    if kind == "walk":
        depth = 1.8
        off = D - 0.35 - depth / 2
    elif kind == "park":
        depth = 2.1
        off = max(1.4, D - 3.4 - depth / 2)
    else:
        depth = max(2.2, min(4.5, math.sqrt(area) * 0.6))
        off = D - 0.6 - depth / 2
        if off < depth / 2:
            off = max(0.0, D * 0.5)
            depth = min(depth, max(1.6, D - 1.2))
    if off < 0.3 and kind != "zone":
        return None
    length = max(1.8, min(28.0, area / depth))
    cx, cz = fx + nx * off, fz + nz * off
    # shrink along the street until both ends stay out of buildings
    for _ in range(8):
        ends = [(cx + ux * length / 2 * sg + nx * depth / 2 * sd, cz + uz * length / 2 * sg + nz * depth / 2 * sd)
                for sg in (1, -1) for sd in (1, -1)]
        if not any(ctx.F.inside(a, b) for a, b in ends):
            break
        length *= 0.75
    if length < 1.6 or ctx.F.inside(cx, cz):
        return None
    # tables face the facade side; local +z points away from the facade
    return {"x": r2(cx), "z": r2(cz), "r": round(ang(-nx, -nz), 3), "w": r2(length), "d": r2(depth),
            "k": kind, "s": style, "n": name}


def build_schanigarten(ctx, nodes, ways):
    out = []
    for x, z, w, d, (dx, dz), uc, ur, col, street, *kind in CURATED_GARDENS:
        L = math.hypot(dx, dz)
        # local +x runs along the street: yaw r maps local x to (cos r, -sin r)
        r = math.atan2(-dz / L, dx / L)
        out.append({"x": x, "z": z, "r": round(r, 3), "w": w, "d": d, "k": kind[0] if kind else "zone", "s": 0, "n": street,
                    "uc": uc, "ur": ur, "col": col, "cur": 1})
    # Kohlmarkt: glass-screened terraces along the NW facades near the Graben: Julius Meinl corner with dark
    # square umbrellas (kohlmarkt/furn-9,10.jpg), the next one with furled cream umbrellas (kohlmarkt/furn-1.jpg)
    gx, gz = -111.0, -369.0
    ux, uz = -130.0, 142.0
    L = math.hypot(ux, uz)
    ux, uz = ux / L, uz / L
    nx, nz = -uz, ux
    if nx > 0:
        nx, nz = -nx, -nz
    for t, length, col, furl in ((24, 14, "#4a4c4e", 0), (40, 10, "#ece6d6", 1)):
        px, pz = gx + ux * t, gz + uz * t
        D = ctx.F.ray(px, pz, nx, nz, 15)
        if not D:
            continue
        depth = 3.6
        cx, cz = px + nx * (D - 0.4 - depth / 2), pz + nz * (D - 0.4 - depth / 2)
        out.append({"x": r2(cx), "z": r2(cz), "r": round(ang(-nx, -nz), 3), "w": length, "d": depth, "k": "glass", "s": 0,
                    "n": "Kohlmarkt", "uc": max(1, round(length / 3.6)), "ur": 1, "col": col, "furl": furl, "cur": 1})
    curated = list(out)

    def taken(g):
        return any(math.hypot(g["x"] - c["x"], g["z"] - c["z"]) < max(c["w"], c["d"]) * 0.5 + 7 for c in curated)

    merged = {}
    for x, z, p, g in ogd_points("SCHANIGARTENOGD"):
        kind = SG_KIND.get(p.get("NAME"), "walk")
        key = (p.get("STRASSE"), p.get("ONR"), kind)
        if key in merged:
            merged[key][3] += float(p.get("FLAECHE") or 0)
        else:
            merged[key] = [x, z, p.get("STRASSE"), float(p.get("FLAECHE") or 0), kind]
    cafes = [n for n in nodes if n["tags"].get("amenity") in ("cafe", "restaurant", "bar", "ice_cream", "pub", "fast_food")]

    def style_for(x, z):
        c = min(cafes, key=lambda n: math.hypot(n["x"] - x, n["z"] - z)) if cafes else None
        if c and math.hypot(c["x"] - x, c["z"] - z) < 15:
            return c["tags"].get("name", ""), int(c["id"]) % 7
        return "", int(abs(x * 7 + z * 13)) % 7

    for (street, onr, kind), (x, z, st, area, k) in merged.items():
        if area < 1.0:
            continue
        name, style = style_for(x, z)
        g = place_garden(ctx, x, z, street, kind, area, name, style)
        if g and ctx.in_bounds(g["x"], g["z"], 5) and not taken(g):
            out.append(g)

    for w in ways:
        t = w["tags"]
        if t.get("leisure") != "outdoor_seating" or len(w["pts"]) < 4:
            continue
        pts = w["pts"][:-1] if w["pts"][0] == w["pts"][-1] else w["pts"]
        cx = sum(p[0] for p in pts) / len(pts)
        cz = sum(p[1] for p in pts) / len(pts)
        if near_any(cx, cz, [(g["x"], g["z"]) for g in out], 6.0) or ctx.F.inside(cx, cz):
            continue
        if w["id"] == "1270231207":  # DO & CO terrace up on the Albertina bastion
            continue
        best = max(range(len(pts)), key=lambda i: math.hypot(pts[(i + 1) % len(pts)][0] - pts[i][0], pts[(i + 1) % len(pts)][1] - pts[i][1]))
        a, b = pts[best], pts[(best + 1) % len(pts)]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        offs = [(p[0] - cx) * -uz + (p[1] - cz) * ux for p in pts]
        along = [(p[0] - cx) * ux + (p[1] - cz) * uz for p in pts]
        depth = max(offs) - min(offs)
        length = max(along) - min(along)
        f = ctx.F.nearest(cx, cz, 30)
        yaw = ang(f[3], f[4]) if f else ang(-uz, ux)
        # align the rectangle so that its local x runs along the long edge
        if f and abs(f[3] * ux + f[4] * uz) > 0.7:
            length, depth = depth, length
        name, style = style_for(cx, cz)
        out.append({"x": r2(cx), "z": r2(cz), "r": round(yaw, 3), "w": r2(max(length, 1.6)), "d": r2(max(depth, 1.6)),
                    "k": "zone", "s": style, "n": t.get("name") or name})

    for c in cafes:
        t = c["tags"]
        if t.get("outdoor_seating") not in ("yes", "pedestrian_zone", "sidewalk", "terrace", "veranda"):
            continue
        if t.get("name") == "Palmenhaus":  # terrace modelled in heroes/palmenhaus.ts
            continue
        if near_any(c["x"], c["z"], [(g["x"], g["z"]) for g in out], 16.0):
            continue
        rd = ctx.street(c["x"], c["z"], 30, named=True)
        if not rd:
            continue
        kind = "zone" if rd[1][5] in ("pedestrian", "living_street") else "walk"
        area = 14.0 if t.get("amenity") in ("cafe", "restaurant") else 7.0
        g = place_garden(ctx, c["x"], c["z"], rd[1][4], kind, area, t.get("name", ""), int(c["id"]) % 7)
        if g and ctx.in_bounds(g["x"], g["z"], 5) and not taken(g):
            out.append(g)
    palette = ["#f1ede3", "#ebe4d2", "#3b3b3e", "#b8352d", "#e6dcc4", "#2f4f3e", "#f1ede3"]
    for g in out:
        if "uc" in g:
            continue
        g["uc"] = max(1, round(g["w"] / 3.2))
        g["ur"] = max(1, round(g["d"] / 3.2))
        g["col"] = palette[g["s"] % len(palette)] if (g["k"] != "walk" or g["s"] % 3) else ""
    return out


# ---------------------------------------------------------------------------

def build_fences(ctx, nodes, ways):
    """Imperial park railings along the Ring (Burggarten, Heldenplatz) with their named gates."""
    runs = []
    for w in ways:
        t = w["tags"]
        if t.get("barrier") != "fence" or t.get("fence_type") != "bars" or float(t.get("height", 0) or 0) < 3:
            continue
        cur = []
        for x, z in w["pts"]:
            if ctx.in_bounds(x, z, 2):
                cur.append((x, z))
            elif cur:
                runs.append(cur)
                cur = []
        if len(cur) > 1:
            runs.append(cur)
    out = []
    for pts in runs:
        gates = []
        for n in nodes:
            nm = n["tags"].get("name", "")
            if not nm.endswith("-Tor") or not ctx.in_bounds(n["x"], n["z"]):
                continue
            best = None
            for (ax, az), (bx, bz) in zip(pts, pts[1:]):
                dx, dz = bx - ax, bz - az
                tt = max(0.0, min(1.0, ((n["x"] - ax) * dx + (n["z"] - az) * dz) / (dx * dx + dz * dz or 1)))
                d = math.hypot(n["x"] - ax - dx * tt, n["z"] - az - dz * tt)
                if d < 4 and (best is None or d < best[0]):
                    best = (d, ax + dx * tt, az + dz * tt, ang(dx, dz))
            if best:
                gates.append([r2(best[1]), r2(best[2]), round(best[3], 3), nm])
        out.append({"pts": [r2(v) for p in pts for v in p], "gates": gates})
    return out


def position(e):
    if isinstance(e, dict):
        return (e["x"], e["z"]) if "x" in e else e["pts"][0]
    return e[0] if isinstance(e[0], list) else [v for v in e if not isinstance(v, str)][:2]


def update_entrances():
    """Rebuild just the street openings, retaining the order used by the camera checks."""
    with open(OUT_PATH, encoding="utf-8") as f:
        data = json.load(f)
    nodes, ways, _ = load_osm()
    fresh = [p for p in build_stairwells(None, nodes, ways) if outline.inside(p["x"], p["z"], 1.7)]
    ordered = []
    for old in data["stairwells"]:
        candidates = [p for p in fresh if p["name"] == old["name"]]
        if candidates:
            closest = min(candidates, key=lambda p: math.dist(position(old), position(p)))
            ordered.append(closest)
            fresh.remove(closest)
    data["stairwells"] = ordered + fresh
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"), ensure_ascii=False)


def main():
    if "--stairwells" in sys.argv:
        update_entrances()
        return
    ensure_ogd()
    with open(CITY_PATH) as f:
        city = json.load(f)
    nodes, ways, _ = load_osm()
    with open(os.path.join(os.path.dirname(OUT_PATH), "roads-detail.json")) as f:
        context = [{"id": f"context-{i}", "h": c[0], "outer": [list(p) for p in zip(c[2::2], c[3::2])]}
                   for i, c in enumerate(json.load(f)["context"])]
    ctx = Ctx(city, context, outer_roads(ways))

    lamps = build_lamps(ctx, nodes)
    benches, bench_lines = build_benches(ctx, nodes, ways)
    planters, pots = build_planters(ctx, nodes, ways)
    out = {
        "lamps": lamps,
        "benches": benches,
        "benchLines": bench_lines,
        "bins": build_bins(ctx, nodes, lamps),
        "bollards": build_bollards(ctx, nodes, ways),
        "bikeRacks": build_bike_racks(ctx, nodes),
        "citybikes": build_citybikes(ctx, nodes),
        "postBoxes": build_post_boxes(ctx, nodes),
        "columns": build_columns(ctx, nodes),
        "cityLights": build_citylights(ctx),
        "phones": build_phones(ctx, nodes),
        "fountains": build_fountains(ctx, nodes),
        "stairwells": build_stairwells(ctx, nodes, ways),
        "elevators": build_elevators(ctx, nodes),
        "info": build_info(ctx, nodes),
        "signals": build_signals(ctx, nodes, ways),
        "vending": build_vending(ctx, nodes),
        "shelters": build_shelters(ctx, ways),
        "pavilions": build_pavilions(ctx),
        "taxi": build_taxi(ctx),
        "treeGrates": build_tree_grates(ctx, city),
        "planters": planters,
        "pots": pots,
        "kiosks": build_kiosk_extras(ctx, ways),
        "schanigarten": build_schanigarten(ctx, nodes, ways),
        "fences": build_fences(ctx, nodes, ways),
        "sources": [
            "© OpenStreetMap contributors (ODbL)",
            "Stadt Wien – data.wien.gv.at (CC BY 4.0): LAMPENTAUSCHOGD, SCHANIGARTENOGD, TRINKBRUNNENOGD, "
            "FAHRRADABSTELLANLAGEOGD, WERBETRAEGERPKTOGD, WERBETRAEGERLINOGD, TAXIOGD, HUNDESACKERLOGD",
        ],
    }
    for k, v in out.items():
        if k not in ("sources", "pavilions", "fences"):
            out[k] = [e for e in v if ctx.in_bounds(*position(e))]
    with open(OUT_PATH, "w") as f:
        json.dump(out, f, separators=(",", ":"), ensure_ascii=False)
    for k, v in out.items():
        if isinstance(v, list) and k != "sources":
            print(f"{k:14s} {len(v)}")
    print("wrote", OUT_PATH, os.path.getsize(OUT_PATH) // 1024, "KB")


if __name__ == "__main__":
    main()
