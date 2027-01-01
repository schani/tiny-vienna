#!/usr/bin/env python3
"""Check both opaque ground layers independently against the *source* openings.
Run after building roads. Pass --write to regenerate the worker's exclusion
rings, --surfaces-only to omit the Node geometry build. For vertical rays
check the whole inset area. For
oblique rays intersect a sightline to the floor with every ground elevation.
The datum here is before drape(), shared by the street and its cut surfaces.
"""
import glob
import subprocess
import tempfile
import numpy as np
import math
import json
from pathlib import Path
import sys
import shapely
from shapely.geometry import Polygon, Point
from ramps import LANDMARKS, PITS, openings, poly

root = Path(__file__).resolve().parents[1]
path = root / "public/data/roads-detail.json"
roads = json.load(open(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else path))
f = roads["features"]
targets = list(openings(f))
for ramp in f["ramps"]:
    targets.append((ramp["name"], poly(ramp["ring"])))
for x, z, r in PITS:
    targets.append(("Papal cross", Point(x, z).buffer(r)))
for name in sorted(glob.glob(LANDMARKS)):
    targets.extend((Path(name).stem, Polygon(c).buffer(0)) for c in json.load(open(name)).get("cuts", []))

def sheet(rings):
    return poly(rings[0]).difference(shapely.union_all([poly(r) for r in rings[1:]])) if len(rings) > 1 else poly(rings[0])

layers = [("plate", -.02, sheet(s)) for s in f["plate"]["sheet"]]
layers.extend(("survey", s[2], sheet(s[4:])) for s in roads["surfaces"])
tree = shapely.STRtree([p for _, _, p in layers])
# Raised water surfaces must be higher than the paving they stand over.
# A fountain pedestal in the middle is intentional, so check the bath around it.
basins = json.load(open(root / "src/geometry/scenes/basins.json"))
pools = []
for record in json.load(open(root / "public/data/statues.json")):
    for y, *outline in basins.get(record["id"], []):
        angle = math.radians(180 - record["facing"])
        scale = record.get("scale", 1)
        u, v = math.cos(angle)*scale, math.sin(angle)*scale
        shape = Polygon([(record["x"]+u*x+v*z, record["z"]-v*x+u*z)
                         for x, z in zip(outline[::2], outline[1::2])]).buffer(0)
        pools.append((record["id"], shape, record.get("y", .2)+scale*y))
for water in json.load(open(root / "public/data/innere-stadt.json"))["water"]:
    if any(math.hypot(x+309.9, z-189.2)<25 for x,z in water["outer"]):
        pools.append(("Burggarten", Polygon(water["outer"]).buffer(0), .26))
def well(name, x, z, angle, u0, u1, v0, v1, height):
    a, b = math.cos(angle), math.sin(angle)
    shape = Polygon([(x+a*u+b*v, z-b*u+a*v) for u,v in [(u0,v0),(u0,v1),(u1,v1),(u1,v0)]])
    pools.append((name, shape, height))


# Raised open wells, unlike the barred cellar windows in vertical facades.
# Local frames from staatsoperAndAlbertina.ts and museums/{museum,forecourt}.ts.
print(f"{len(pools)} water surfaces")
for side in (-1, 1):
    well("Oper", -61.69, 304.5, math.radians(-18.5), side*28.9, side*30.1, 27.1, 52.3, .44)
    for key, x, z, turn in [("khm",-622.196,247.351,math.pi), ("nhm",-746.135,107.431,0)]:
        well(key, x, z, math.atan2(.66562,.74629)+turn, side*14.9, side*21.6, 10, 13.35, -.76)
# The street worker also draws vertical risers and loose details with no
# source polygon of their own. Include raised basins in their exclusion zone.
mask = shapely.union_all([p for _, p in targets] + [p for _, p, _ in pools])
pieces = shapely.get_parts(mask.buffer(.012, join_style="mitre").simplify(.004))
rings = [[[round(v, 3) for xy in ring.coords[:-1] for v in xy]
          for ring in [p.exterior, *p.interiors]] for p in pieces]
file = root / "src/geometry/streetCuts.json"
if "--write" in sys.argv:
    file.write_text(json.dumps(rings, separators=(",", ":")) + "\n")
if rings != json.loads(file.read_text()):
    sys.exit("Stale street detail cuts. Run scripts/check_openings.py --write")
failures = 0
for name, shape, height in pools:
    core = shape.buffer(-.045)
    for j in tree.query(core, predicate="intersects"):
        kind, y, layer = layers[j]
        if y >= height - .001 and layer.intersection(core).area > .005:
            print(name, kind, "target", height, "ground", y, layer.intersection(core).area)
            failures += 1
print(f"{len(pools)} water surfaces and light wells")
for name, opening in targets:
    # Ignore the few cm inside the retaining wall. Some cuts meet the model edge.
    core = opening.buffer(-.08)
    if core.is_empty:
        raise ValueError(name)
    hits = set()
    for j in tree.query(core, predicate="intersects"):
        kind, _, layer = layers[j]
        cover = layer.intersection(core).area
        if cover > .005:
            hits.add(f"{kind} {cover:.2f} m²")
    floor = shapely.maximum_inscribed_circle(opening, tolerance=.1).coords[0]
    edge = opening.boundary.interpolate(opening.boundary.project(Point(floor)))
    distance = Point(floor).distance(edge)
    eye = [b + (b-a)*.45/distance for a,b in zip(floor, edge.coords[0])]
    for h in set(y for _,y,_ in layers if -.1 <= y <= .4):
        # Eye 1.65 above street, target 2.5 beneath. Ignore the lips of narrow cuts.
        point = Point([a + (b-a)*(h+2.3)/4.15 for a,b in zip(floor,eye)])
        if not core.contains(point):
            continue
        for j in tree.query(point, predicate="within"):
            kind, y, _ = layers[j]
            if y == h:
                hits.add(f"{kind} sightline")
    if hits:
        print(name, *sorted(hits))
        failures += 1
# Independently test the generated detail geometry. Convex hull preserves a
# vertical fascia as a line, which a test for overlap *area* alone misses.
if "--surfaces-only" not in sys.argv:
    core = mask.buffer(-.003)
    shapely.prepare(core)
    walls = np.asarray(roads["walls"]).reshape(-1, 7)
    lines = shapely.linestrings(walls[:, :4].reshape(-1, 2, 2))
    over = lines[shapely.intersects(core, lines)]
    print(len(over), "survey risers and kerbs to clip across",
          sum(bool(shapely.intersects(p, over).any()) for p in pieces), "distinct areas")
    del walls, lines
    with tempfile.TemporaryDirectory() as temp:
        labels = Path(temp) / "layers.json"
        with tempfile.TemporaryFile() as triangles:
            subprocess.run(["node", "scripts/check_excavation.mjs", "--details", labels],
                           cwd=root, stdout=triangles, check=True)
            names = json.loads(labels.read_text())
            triangles.seek(0)
            total = 0
            while len(rows := np.fromfile(triangles, dtype="float32", count=70000)):
                data = rows.reshape(-1, 7)
                total += len(data)
                hulls = shapely.convex_hull(shapely.linestrings(data[:, 1:].reshape(-1, 3, 2)))
                hits = shapely.intersects(core, hulls)
                for index in np.unique(data[hits, 0]):
                    bad = hits & (data[:, 0] == index)
                    print(names[int(index)], bad.sum(), "over opening", hulls[bad][0])
                    failures += 1
            if not {"curbs", "paint", "cast-iron", "grime", "litter-leaves"} <= set(names):
                sys.exit(f"Incomplete street detail export {names}")
            print(total, "street detail triangles in", len(names), "layers")
print(f"{len(targets)} openings, {failures} obstructed")
sys.exit(bool(failures))
