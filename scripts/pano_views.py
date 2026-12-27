#!/usr/bin/env python3
"""
Cuts straightened façade pictures out of the city's street panoramas (Kappazunder PANO, Stadt Wien, CC BY 4.0).

Format: 2020 https://www.wien.gv.at/pdf/ma41/datainterface-kappazunder-en.pdf
        2023 https://www.wien.gv.at/pdf/ma41/datenschnittstelle-kappazunder-v2.pdf
Input:  scripts/raw_panos/<package>/, unpacked down to the zips of the cube faces, with package.json {"bounds3857": [w, s, e, n]}
Output: scripts/pano_views/<package>/
  small/                      every face of every panorama at half size
  walls/<front>-<n>.jpg     whole wall, 100 px per metre, up to three panoramas for each 12 m of street front
  shops/<front>-<n>.jpg     lowest 6 m of the same, 200 px per metre
  index.json                fronts with building, edges, street, shops and pictures; positions and angles of all panoramas
  gaps.json                 fronts and shops without a free view

Usage: pano_views.py check|small|cut|all <package>      Packages: numpy, scipy, shapely, pillow
"""
import csv
import io
import json
import math
import os
import sys
import zipfile
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.spatial.transform import Rotation
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree
from shapely.validation import make_valid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_city_data import project  # noqa: E402
from build_roofs import to_local  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.environ.get("RAW") or os.path.join(ROOT, "scripts", "raw_panos")
OUT = os.environ.get("VIEWS") or os.path.join(ROOT, "scripts", "pano_views")
WORKERS = 4
FRONT = 12.0  # length of wall in one picture
REACH = 40.0  # furthest panorama used
VIEWS = 3
APART = 3.5  # between the panoramas of one front
HEIGHT = 2.5  # camera over the street if the sensor file does not say


def to_gk():
    """Matrix from (1, x, z, x², xz, z²) in map metres to Gauß-Krüger east, north."""
    e, n = (g.ravel() for g in np.meshgrid(np.linspace(1900, 3700, 15), np.linspace(339900, 341800, 15)))
    x, z = to_local(e, n)
    return np.linalg.lstsq(np.stack([np.ones_like(x), x, z, x * x, x * z, z * z], 1), np.stack([e, n], 1), rcond=None)[0]


GK = to_gk()


def gk(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float)
    return np.stack([np.ones_like(x), x, z, x * x, x * z, z * z], -1) @ GK


# ---- package ---------------------------------------------------------------------------------------------------------

def package_files(folder):
    """Picture key -> (zip or None, member or path); and the metadata files by lower-case name. 2020 repeats the names in the zip of each sensor."""
    faces, meta = {}, {}
    for base, _, names in os.walk(folder):
        for name in names:
            path = os.path.join(base, name)
            low = name.lower()
            if low.endswith(".zip") and not low.startswith("trajectory"):
                with zipfile.ZipFile(path) as z:
                    for m in z.namelist():
                        if m.lower().endswith(".zip"):
                            sys.exit(f"{path} holds further zips, unpack it first")
                        if m.lower().endswith((".jpg", ".jpeg")):
                            faces[face_key(path, m)] = (path, m)
            elif low.endswith((".jpg", ".jpeg")):
                faces[face_key(base, name)] = (None, path)
            elif low.endswith((".csv", ".json", ".txt")):
                meta.setdefault(low, []).append(path)
    return faces, meta


def face_key(holder, name):
    sensor = os.path.basename(holder).rsplit(".", 1)[0]
    return (sensor + "/" if sensor.startswith("Sensor_") else "") + os.path.basename(name)


def table(path):
    """Rows of a text table with a header line, columns set apart by blanks or tabs."""
    with open(path, encoding="utf-8-sig") as f:
        head, *rows = [line.split() for line in f if line.strip()]
    return [dict(zip(head, r)) for r in rows]


def load_package(name):
    folder = os.path.join(RAW, name)
    faces, meta = package_files(folder)
    panos, listed, height = defaultdict(dict), set(), HEIGHT
    if "image_meta.txt" in meta:
        for path in meta["image_meta.txt"]:
            for r in table(path):
                key = f"Sensor_{r['sensorid']}/{r['image_name']}"
                listed.add(key)
                yaw, pitch, roll = (float(r[k]) for k in ("rz_rad", "rx_rad", "ry_rad"))
                # sensor axes right, down, ahead; yaw clockwise from north
                turn = Rotation.from_euler("ZXY", [-yaw, pitch, roll]).as_matrix() @ np.diag([1, -1, -1])
                panos[r["image_name"].rsplit(".", 1)[0]][int(r["sensorid"]) % 10] = {
                    "pos": [float(r[k]) for k in ("x_m", "y_m", "z_m")], "turn": turn.tolist(), "src": faces.get(key)}
        if "interior_orientation.txt" in meta:
            height = float(table(meta["interior_orientation.txt"][0])[0]["dh_m"])
    elif "image-meta.csv" in meta:
        for path in meta["image-meta.csv"]:
            with open(path, encoding="utf-8-sig", newline="") as f:
                text = f.read()
            for r in csv.DictReader(io.StringIO(text), dialect=csv.Sniffer().sniff(text[:4000], ",;\t")):
                file = os.path.basename(r["path"])
                listed.add(file)
                pano, face = file.rsplit(".", 1)[0].rsplit("-", 1)
                # sensor axes right, up, behind
                panos[pano][int(face)] = {"pos": [float(r[k]) for k in "xyz"], "src": faces.get(file),
                                          "turn": Rotation.from_euler("XYZ", [float(r[k]) for k in ("rx", "ry", "rz")]).as_matrix().tolist()}
        if "sensor-meta.json" in meta:
            height = float(next(find_key(json.load(open(meta["sensor-meta.json"][0])), "heightAboveGround"), HEIGHT))
    else:
        sys.exit("no picture metadata in " + folder)
    box = json.load(open(os.path.join(folder, "package.json")))["bounds3857"]
    return {"name": name, "faces": faces, "listed": listed, "panos": dict(panos), "height": height, "box": map_box(box)}


def find_key(node, key):
    if isinstance(node, dict):
        for k, v in node.items():
            if k == key:
                yield v
            else:
                yield from find_key(v, key)
    elif isinstance(node, list):
        for v in node:
            yield from find_key(v, key)


def map_box(b):
    def corner(mx, my):
        lon = math.degrees(mx / 6378137)
        lat = math.degrees(2 * math.atan(math.exp(my / 6378137)) - math.pi / 2)
        return project(lon, lat)
    return Polygon([corner(b[0], b[1]), corner(b[2], b[1]), corner(b[2], b[3]), corner(b[0], b[3])])


def read_face(src):
    path, member = src
    if path is None:
        return Image.open(member)
    with zipfile.ZipFile(path) as z:
        return Image.open(io.BytesIO(z.read(member)))


def check_face(item):
    name, src = item
    try:
        im = read_face(src)
        im.load()
        return name, im.size
    except Exception as err:  # noqa: BLE001 - any broken picture is listed
        return name, str(err)


def check(p):
    """Opens every picture and compares the list with the metadata."""
    with ProcessPoolExecutor(WORKERS) as ex:
        seen = dict(ex.map(check_face, p["faces"].items(), chunksize=16))
    sizes = defaultdict(int)
    broken = {n: s for n, s in seen.items() if isinstance(s, str)}
    for s in seen.values():
        if not isinstance(s, str):
            sizes[s] += 1
    report = {
        "panoramas": len(p["panos"]), "pictures": len(seen), "sizes": {f"{w}x{h}": n for (w, h), n in sizes.items()}, "broken": broken,
        "listed but missing": sorted(p["listed"] - set(seen)), "not listed": sorted(set(seen) - p["listed"]),
        "incomplete panoramas": sorted(k for k, f in p["panos"].items() if len([1 for v in f.values() if v["src"]]) != 6)}
    print(json.dumps({k: v if not isinstance(v, (list, dict)) or len(v) < 12 else f"{len(v)} entries" for k, v in report.items()}, indent=1))
    save(p, "check.json", report)
    return not (broken or report["listed but missing"] or report["incomplete panoramas"])


def save(p, name, data):
    folder = os.path.join(OUT, p["name"])
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, name), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)


def shrink(job):
    src, target = job
    if not os.path.exists(target):
        im = read_face(src).convert("RGB")
        im.reduce(2).save(target + ".part", "JPEG", quality=84)
        os.replace(target + ".part", target)
    return os.path.getsize(target)


def small(p):
    """Half-size copy of every face, so that nothing in the street is lost with the originals."""
    folder = os.path.join(OUT, p["name"], "small")
    os.makedirs(folder, exist_ok=True)
    with ProcessPoolExecutor(WORKERS) as ex:
        sizes = list(ex.map(shrink, [(s, os.path.join(folder, n.removeprefix("Sensor_").replace("/", "-"))) for n, s in p["faces"].items()], chunksize=8))
    print(f"{len(sizes)} small copies, {sum(sizes) / 1e9:.2f} GB")


# ---- fronts ----------------------------------------------------------------------------------------------------------

def load_city():
    data = os.path.join(ROOT, "public", "data")
    city = json.load(open(os.path.join(data, "innere-stadt.json")))["buildings"]
    outer = json.load(open(os.path.join(data, "roads-detail.json")))["context"]
    b = {c["id"]: {"ring": c["outer"], "h": c["h"], "low": c.get("minH") or 0, "name": c.get("name") or c.get("address") or ""} for c in city}
    b.update({f"context-{i}": {"ring": list(zip(c[2::2], c[3::2])), "h": c[0], "low": 0, "name": ""} for i, c in enumerate(outer)})
    return b, json.load(open(os.path.join(data, "shops.json")))


def street_fronts(buildings, shops, box):
    """Street edges joined to straight runs and cut into pieces of at most FRONT metres."""
    pois = defaultdict(list)
    for q in shops["pois"]:
        pois[q["b"], q["e"]].append(q)
    fronts = []
    for bid, edges in shops["facades"].items():
        ring = buildings[bid]["ring"]
        n = len(ring)
        ccw = sum(ring[i][0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * ring[i][1] for i in range(n)) > 0
        runs = []
        for e, street, _ in edges:
            a, b = np.array(ring[e]), np.array(ring[(e + 1) % n])
            if np.hypot(*(b - a)) < 0.4:
                continue
            d = (b - a) / np.hypot(*(b - a))
            if runs and runs[-1]["last"] == e - 1 and d @ runs[-1]["dir"] > 0.98 and abs(float(np.linalg.det([runs[-1]["dir"], b - runs[-1]["a"]]))) < 0.6:
                runs[-1].update(b=b, last=e)
                runs[-1]["edges"].append(e)
            else:
                runs.append({"a": a, "b": b, "dir": d, "last": e, "edges": [e], "street": street})
        for r in runs:
            length = float(np.hypot(*(r["b"] - r["a"])))
            d = (r["b"] - r["a"]) / length
            out = np.array([d[1], -d[0]]) * (1 if ccw else -1)
            k = max(1, math.ceil(length / FRONT))
            for i in range(k):
                a, b = r["a"] + d * length * i / k, r["a"] + d * length * (i + 1) / k
                if not box.contains(Point((a + b) / 2)):
                    continue
                names = []
                for e in r["edges"]:
                    for q in pois[bid, e]:
                        s, t = np.array(ring[e]), np.array(ring[(e + 1) % n])
                        at = (s + (t - s) * q["t"] - a) @ d
                        if -0.5 <= at <= length / k + 0.5:
                            names.append({"name": q["name"], "kind": q["kind"], "osm": q["osm"], "at": round(float(at), 1)})
                fronts.append({"id": f"{bid}-{r['edges'][0]}-{i}", "b": bid, "edges": r["edges"], "street": r["street"], "house": buildings[bid]["name"],
                               "a": a, "end": b, "out": out, "h": buildings[bid]["h"], "low": buildings[bid]["low"], "shops": names})
    return fronts


def choose(fronts, panos, buildings):
    """Best free panoramas of each front: near enough for detail, far enough and square enough for the whole wall."""
    solid = [(i, make_valid(Polygon(b["ring"]))) for i, b in buildings.items() if b["low"] < 3 and len(b["ring"]) > 2]
    tree = STRtree([g for _, g in solid])
    names = list(panos)
    spots = np.array([panos[k]["at"] for k in names])
    for f in fronts:
        mid = (f["a"] + f["end"]) / 2
        half = np.hypot(*(f["end"] - f["a"])) / 2
        rel = spots - mid
        away = rel @ f["out"]
        far = np.hypot(rel[:, 0], rel[:, 1])
        good = []
        for i in np.where((away > 1.2) & (far < REACH))[0]:
            seen = 0
            for t in (0.06, 0.28, 0.5, 0.72, 0.94):
                p = f["a"] + (f["end"] - f["a"]) * t + f["out"] * 0.35
                line = LineString([p, spots[i]])
                seen += not any(solid[j][1].intersection(line).length > 0.2 for j in tree.query(line, predicate="intersects"))
            if seen == 0:
                continue
            side = max(0.0, abs(rel[i] @ np.array([-f["out"][1], f["out"][0]])) - half)
            square = away[i] / math.hypot(away[i], side)
            size = math.exp(-abs(math.log(away[i] / 8.0)) * 0.8)
            good.append((seen / 5 * square ** 1.5 * size, names[i], seen))
        good.sort(reverse=True)
        f["panos"] = []
        for score, k, seen in good:
            if all(np.hypot(*(panos[k]["at"] - panos[o["pano"]]["at"])) > APART for o in f["panos"]):
                f["panos"].append({"pano": k, "score": round(score, 3), "seen": seen})
            if len(f["panos"]) == VIEWS:
                break


# ---- pictures --------------------------------------------------------------------------------------------------------

def sample(points, faces, scale, cache):
    """Colours of the panorama at world points (..., 3)."""
    out = np.zeros(points.shape[:-1] + (3,), np.uint8)
    for k, face in faces.items():
        if not face["src"]:
            continue
        s = (points - np.array(face["pos"])) @ np.array(face["turn"])
        depth = -s[..., 2]
        hit = (depth > 0.05) & (np.abs(s[..., 0]) <= depth * 1.0005) & (np.abs(s[..., 1]) <= depth * 1.0005)
        if not hit.any():
            continue
        if k not in cache:
            cache[k] = read_face(face["src"]).convert("RGB")
        w = cache[k].width
        step = max(1, int(w / 2 / float(np.median(depth[hit])) / scale))
        if step > 1 and (k, step) not in cache:
            cache[k, step] = np.asarray(cache[k].reduce(step))
        elif step == 1 and (k, 1) not in cache:
            cache[k, 1] = np.asarray(cache[k])
        im = cache[k, step]
        n = im.shape[0]
        u = (1 + s[..., 0][hit] / depth[hit]) * n / 2 - 0.5
        v = (1 - s[..., 1][hit] / depth[hit]) * n / 2 - 0.5
        out[hit] = np.stack([map_coordinates(im[..., c], [v, u], order=1, mode="nearest") for c in range(3)], -1)
    return out


def wall_picture(f, faces, ground, low, high, scale, cache):
    d = (f["end"] - f["a"]) / np.hypot(*(f["end"] - f["a"]))
    left, right = f["a"] - d, f["end"] + d
    if d[0] * f["out"][1] - d[1] * f["out"][0] < 0:  # seen from the street, the left end first
        left, right = right, left
    nx, ny = int(np.hypot(*(right - left)) * scale), int((high - low) * scale)
    t = (np.arange(nx) + 0.5) / nx
    e = gk(left[0] + (right[0] - left[0]) * t, left[1] + (right[1] - left[1]) * t)
    y = ground + high - (np.arange(ny) + 0.5) / scale
    p = np.empty((ny, nx, 3))
    p[..., :2] = e[None]
    p[..., 2] = y[:, None]
    return Image.fromarray(sample(p, faces, scale, cache))


def cut_pano(job):
    folder, height, faces, wanted = job
    cache, done = {}, []
    ground = next(iter(faces.values()))["pos"][2] - height
    for n, f in wanted:
        base = max(0.0, f["low"] - 1)
        for kind, low, high, scale in (("walls", base - 1, max(f["h"], base + 6) + 4, 100), ("shops", base - 1, base + 6, 200)):
            target = os.path.join(folder, kind, f"{f['id']}-{n}.jpg")
            if not os.path.exists(target):
                wall_picture(f, faces, ground, low, high, scale, cache).save(target + ".part", "JPEG", quality=90)
                os.replace(target + ".part", target)
            done.append(target)
    return done


def cut(p):
    buildings, shops = load_city()
    fronts = street_fronts(buildings, shops, p["box"])
    for v in p["panos"].values():
        pos = next(iter(v.values()))["pos"]
        v["at"] = np.array([c[0] for c in to_local(np.array([pos[0]]), np.array([pos[1]]))])
    choose(fronts, p["panos"], buildings)
    folder = os.path.join(OUT, p["name"])
    for kind in ("walls", "shops"):
        os.makedirs(os.path.join(folder, kind), exist_ok=True)
    wanted = defaultdict(list)
    for f in fronts:
        for n, v in enumerate(f["panos"]):
            wanted[v["pano"]].append((n, f))
    jobs = [(folder, p["height"], {k: v for k, v in p["panos"][name].items() if k != "at"}, w) for name, w in wanted.items()]
    with ProcessPoolExecutor(WORKERS) as ex:
        done = [t for r in ex.map(cut_pano, jobs) for t in r]
    plain = [{**f, "a": f["a"].round(2).tolist(), "end": f["end"].round(2).tolist(), "out": f["out"].round(4).tolist()} for f in fronts]
    where = {k: {"at": v["at"].round(2).tolist(), "faces": {n: {"pos": q["pos"], "turn": q["turn"]} for n, q in v.items() if n != "at"}} for k, v in p["panos"].items()}
    save(p, "index.json", {"height": p["height"], "fronts": plain, "panos": where})
    gaps = [{k: f[k] for k in ("id", "b", "street", "house", "shops", "a", "end")} | {"why": "no free view" if not f["panos"] else "partly hidden"}
            for f in plain if not f["panos"] or max(v["seen"] for v in f["panos"]) < 3]
    save(p, "gaps.json", gaps)
    named = sum(len(f["shops"]) for f in fronts)
    print(f"{len(done)} pictures of {len(fronts)} fronts; {len(gaps)} fronts without a full view, with {sum(len(g['shops']) for g in gaps)} of {named} shops")


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ("check", "small", "cut", "all"):
        sys.exit(__doc__)
    p = load_package(sys.argv[2])
    if sys.argv[1] in ("check", "all") and not check(p) and sys.argv[1] == "all":
        sys.exit("package incomplete, see check.json")
    if sys.argv[1] in ("small", "all"):
        small(p)
    if sys.argv[1] in ("cut", "all"):
        cut(p)


if __name__ == "__main__":
    main()
