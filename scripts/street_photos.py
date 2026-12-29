#!/usr/bin/env python3
"""
Free street photographs of the houses, for reading their fronts. Sources: Panoramax and KartaView (CC BY-SA 4.0), Wikimedia Commons.
Usage: street_photos.py index                          all photographs in the district -> CACHE/index.json (some minutes, once)
       street_photos.py show <folder> <id> [<id> …]    for each house: <folder>/<id>-<n>.jpg, up to 4 views that look at its street
                                                       front, and <folder>/<id>.txt with what they are and the files on Commons nearby
       street_photos.py commons <folder> <file name> …   these files of Commons, longest side 1280, with author and licence
Commons is asked one request at a time, 1.5 s apart, by however many runs of this script (lock file).
"""
import base64
import fcntl
import io
import json
import math
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

import numpy as np
from PIL import Image
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

import outline
from build_city_data import CENTER_LAT, CENTER_LON, METERS_PER_DEG_LAT, METERS_PER_DEG_LON, project

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "data")
CACHE = os.path.expanduser("~/.cache/tw-scratch/street-photos")
AGENT = {"User-Agent": "reference-fetcher/1.0 (generic)"}
NAME = re.compile(r"[^\w.-]+")


def get(url, tries=4):
    if ".openstreetcam.org/files" in url:
        # KartaView's own stores are often away, its relay has the pictures
        url = "https://cdn.kartaview.org/pr:sharp/" + base64.urlsafe_b64encode(url.encode()).decode().rstrip("=")
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=25) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or k == tries - 1:
                raise
            time.sleep(20 * (k + 1) if e.code == 429 else 3)
        except (urllib.error.URLError, TimeoutError):
            if k == tries - 1:
                raise
            time.sleep(3)


def polite(url):
    """Commons: one at a time"""
    with open(os.path.join(CACHE, "commons.lock"), "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            return get(url)
        finally:
            time.sleep(1.5)


def api(**q):
    return json.loads(polite("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "maxlag": 5, **q})))


def lonlat(x, z):
    return CENTER_LON + x / METERS_PER_DEG_LON, CENTER_LAT - z / METERS_PER_DEG_LAT


def index():
    out = {}
    step = 170
    x0, z0, x1, z1 = outline.OUTLINE.bounds
    spots = [(x, z) for x in np.arange(x0 + step / 2, x1 + step / 2, step) for z in np.arange(z0 + step / 2, z1 + step / 2, step)
             if outline.OUTLINE.distance(Point(x, z)) < step * 0.5]
    path = os.path.join(CACHE, "index.json")
    if os.path.exists(path):
        out = json.load(open(path))
    done = set(out.get("done", []))
    # Commons last: it is slow
    for n, (x, z), kinds in [(n, s, ("pmx", "kartaview")) for n, s in enumerate(spots)] + [(n, s, ("commons",)) for n, s in enumerate(spots)]:
        for kind in kinds:
            if f"{kind}{n}" in done:
                continue
            lon, lat = lonlat(x, z)
            r = round(step * 0.72)
            try:
                if kind == "pmx":
                    (w, n_), (e, s) = lonlat(x - r, z - r), lonlat(x + r, z + r)
                    for f in json.loads(get(f"https://api.panoramax.xyz/api/search?bbox={w:.6f},{s:.6f},{e:.6f},{n_:.6f}&limit=1000"))["features"]:
                        p, a = f["properties"], f["assets"]
                        o = p.get("pers:interior_orientation") or {}
                        out[f"pmx:{f['id']}"] = [*(round(v, 1) for v in project(*f["geometry"]["coordinates"][:2])), p.get("view:azimuth"), o.get("field_of_view") or 65, a["sd"]["href"], a["hd"]["href"], p.get("datetime", "")[:10]]
                elif kind == "kartaview":
                    for page in range(1, 15):
                        got = json.loads(get(f"https://api.kartaview.org/2.0/photo/?lat={lat:.6f}&lng={lon:.6f}&radius={r}&itemsPerPage=150&page={page}"))["result"]["data"] or []
                        for p in got:
                            url = p["fileurlProc"]
                            out[f"kartaview:{p['id']}"] = [*(round(v, 1) for v in project(float(p["lng"]), float(p["lat"]))), float(p["heading"]) if p.get("heading") else None, 65, url, url, (p.get("shotDate") or "")[:10]]
                        if len(got) < 150:
                            break
                else:
                    for p in api(list="geosearch", gscoord=f"{lat:.6f}|{lon:.6f}", gsradius=r, gsnamespace=6, gslimit=500)["query"]["geosearch"]:
                        out["commons:" + p["title"][5:]] = [*(round(v, 1) for v in project(p["lon"], p["lat"])), None, 0, "", "", ""]
                done.add(f"{kind}{n}")
            except Exception as e:  # noqa: BLE001 the next run asks again
                print(kind, n, e)
        if n % 10 == 0:
            print(n, "of", len(spots), len(out), flush=True)
        out["done"] = sorted(done)
        with open(path + ".new", "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False)
        os.replace(path + ".new", path)
    print({k: sum(i.startswith(k + ":") for i in out) for k in ("pmx", "kartaview", "commons")})


def towards(img, azimuth, bearing, wide=75, tall=80):
    """A flat view out of a round-about picture."""
    w, h = 1000, 1080
    f = w / 2 / math.tan(math.radians(wide / 2))
    x, y = np.meshgrid(np.arange(w) - w / 2, np.arange(h) - h * 0.68)
    lon = np.radians(bearing - azimuth) + np.arctan2(x, f)
    lat = np.arctan2(-y, np.hypot(x, f))
    a = np.asarray(img)
    return Image.fromarray(a[np.clip((0.5 - lat / math.pi) * a.shape[0], 0, a.shape[0] - 1).astype(int), ((lon / 2 / math.pi + 0.5) * a.shape[1]).astype(int) % a.shape[1]])


def show(folder, ids):
    os.makedirs(folder, exist_ok=True)
    photos = json.load(open(os.path.join(CACHE, "index.json")))
    photos.pop("done")
    detail = json.load(open(os.path.join(DATA, "roads-detail.json")))
    houses = json.load(open(os.path.join(DATA, "innere-stadt.json")))["buildings"] + outline.context_houses(detail)
    shapes = [Polygon(b["outer"]).buffer(0) for b in houses]
    tree = STRtree(shapes)
    at = {b["id"]: i for i, b in enumerate(houses)}
    names = list(photos)
    cams = STRtree([Point(photos[n][:2]) for n in names])
    for key in ids:
        k = at[key]
        own = shapes[k]
        # points along the outer walls
        rim = [(LineString([p, q]).interpolate(t, normalized=True), (q[0] - p[0], q[1] - p[1])) for p, q in zip(houses[k]["outer"], houses[k]["outer"][1:] + houses[k]["outer"][:1]) if math.dist(p, q) > 2.5 for t in (0.25, 0.75)]
        views, near = [], []
        for j in cams.query(own.buffer(60)):
            n, (x, z, az, fov, sd, hd, day) = names[j], photos[names[j]]
            if n.startswith("commons:"):
                near.append((round(own.distance(Point(x, z))), n[8:]))
                continue
            cam = Point(x, z)
            seen = []
            for p, (dx, dz) in rim:
                d = p.distance(cam)
                if not 3 < d < 45:
                    continue
                square = abs((p.x - x) * dz - (p.y - z) * dx) / d / math.hypot(dx, dz)
                bearing = math.degrees(math.atan2(p.x - x, z - p.y)) % 360
                if square < 0.3 or az is not None and fov < 300 and abs((bearing - az + 180) % 360 - 180) > fov / 2 - 3:
                    continue
                line = LineString([cam, p])
                line = LineString([cam, line.interpolate(d - 0.4)])
                if any(shapes[i].intersects(line) for i in tree.query(line)):
                    continue
                seen.append((square * min(1, d / 11) * min(1, 28 / d), bearing, d))
            if seen:
                best = max(seen)
                score = sum(s[0] for s in seen) / len(rim) + best[0] * 0.5 + (0.3 if n.startswith("pmx") else 0) - (0.4 if az is None else 0)
                views.append((score, n, best[1], best[2], x, z))
        views.sort(reverse=True)
        taken, text = [], [f"{key}: at {tuple(round(v) for v in own.representative_point().coords[0])}, eaves height {houses[k]['h']} m"]
        for score, n, bearing, d, x, z in views:
            if len(taken) == 4 or any(math.dist((x, z), t[:2]) < 6 and abs((bearing - t[2] + 180) % 360 - 180) < 40 for t in taken):
                continue
            _, _, az, fov, sd, hd, day = photos[n]
            try:
                img = Image.open(io.BytesIO(get(hd if fov >= 300 else sd))).convert("RGB")
            except Exception as e:  # noqa: BLE001
                text.append(f"  not to be had: {n}: {e}")
                continue
            if fov >= 300:
                img = towards(img, az or 0, bearing)
            img.thumbnail((1280, 1280))
            taken.append((x, z, bearing))
            file = f"{key}-{len(taken)}.jpg"
            img.save(os.path.join(folder, file), quality=85)
            off = "" if az is None or fov >= 300 else f", the house is {(bearing - az + 180) % 360 - 180:+.0f}° from the middle of the picture"
            text.append(f"  {file}: {n} {day}, from ({x}, {z}), {d:.0f} m away, looking {bearing:.0f}°{off}")
        near.sort()
        text += [f"  commons {d} m: {n}" for d, n in near[:25]]
        with open(os.path.join(folder, key + ".txt"), "w", encoding="utf-8") as f:
            f.write("\n".join(text) + "\n")
        print("\n".join(text[: len(taken) + 6]))


def commons(folder, names):
    os.makedirs(folder, exist_ok=True)
    for i in range(0, len(names), 40):
        got = api(titles="|".join("File:" + n for n in names[i : i + 40]), prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=1280, iiextmetadatafilter="Artist|LicenseShortName")
        for p in got["query"]["pages"].values():
            if "imageinfo" not in p:
                print("missing:", p["title"])
                continue
            info = p["imageinfo"][0]
            file = NAME.sub("_", p["title"][5:])[-120:]
            with open(os.path.join(folder, file), "wb") as f:
                f.write(polite(info["thumburl"]))
            meta = info["extmetadata"]
            print(file, "|", re.sub("<[^>]+>", "", meta.get("Artist", {}).get("value", "?")).strip(), "|", meta.get("LicenseShortName", {}).get("value", "?"))


if __name__ == "__main__":
    os.makedirs(CACHE, exist_ok=True)
    {"index": index, "show": lambda: show(sys.argv[2], sys.argv[3:]), "commons": lambda: commons(sys.argv[2], sys.argv[3:])}[sys.argv[1]]()
