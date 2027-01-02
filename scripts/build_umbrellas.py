#!/usr/bin/env python3
"""
Umbrellas, tents and white tables that stand outside on the orthophoto 2025 (ogd/umbrellas.json, looked at one by one:
[x, z, width, depth, angle, colour, roof?, round|octagon|hexagon?]), into public/data/streetscape.json. The cafés build_streetscape.py knows only from
the city's list of permits give way where the photo shows what really stands there. Run after build_streetscape.py and build_roofs.py.
"""
import json
import math
import os

from shapely.affinity import translate
from shapely.geometry import Point, Polygon, box
from shapely.affinity import rotate
from shapely.ops import nearest_points
from shapely.strtree import STRtree

from build_cover import read_roofs

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "public", "data")


def rect(x, z, w, d, a):
    return translate(rotate(box(-w / 2, -d / 2, w / 2, d / 2), a, origin=(0, 0), use_radians=True), x, z)


def main():
    seen = json.load(open(os.path.join(HERE, "ogd", "umbrellas.json"), encoding="utf-8"))
    path = os.path.join(DATA, "streetscape.json")
    scape = json.load(open(path, encoding="utf-8"))
    city = json.load(open(os.path.join(DATA, "innere-stadt.json"), encoding="utf-8"))["buildings"]
    solid = [Polygon(b["outer"]).buffer(0) for b in city if b["minH"] <= 2.5]
    tree = STRtree(solid)
    faces = [(k, Polygon(f[0][0]).buffer(0)) for k, (fs, _) in read_roofs().items() for f in fs]
    roofs = STRtree([f[1] for f in faces])
    out, moved = [], 0
    for x, z, w, d, a, colour, *more in seen["umbrellas"]:
        # These two survey rectangles cover the Palmenhaus terrace. The
        # building supplies its own canvas, tables, seats and walker map.
        if (x, z) in {(-259.28, 99.52), (-253.45, 106.99)}:
            continue
        roof = more[0] if more and more[0] != "diamonds" else None
        if roof:
            on = roofs.query(Point(x, z), predicate="within")
            if not len(on):
                continue
            roof = faces[on[0]][0]
        curved = len(more) > 1
        # several in a row or a block
        rows = 1 if curved else max(1, round(d / 4.5))
        cols = 1 if curved else max(1, round(w / max(d / rows, 2.2)))
        c, s = math.cos(a), math.sin(a)
        for i in range(cols):
            for j in range(rows):
                u, v = ((i + 0.5) / cols - 0.5) * w, ((j + 0.5) / rows - 0.5) * d
                px, pz, pw, pd = x + u * c - v * s, z + u * s + v * c, w / cols, d / rows
                if not roof:
                    # clear of the walls
                    for _ in range(12):
                        shape = rect(px, pz, pw, pd, a)
                        hit = [solid[k] for k in tree.query(shape) if solid[k].intersection(shape).area > 0.03 * shape.area]
                        if not hit:
                            break
                        moved += _ == 0
                        p = Point(px, pz)
                        edge = nearest_points(hit[0].exterior, p)[0]
                        dx, dz = px - edge.x, pz - edge.y
                        k = (-0.3 if hit[0].contains(p) else 0.3) / (math.hypot(dx, dz) or 1)
                        px, pz = px + dx * k, pz + dz * k
                    else:
                        continue
                e = {"x": round(px, 2), "z": round(pz, 2), "w": round(pw, 2), "d": round(pd, 2), "r": round(-a, 3), "col": colour}
                if roof:
                    e["on"] = roof
                elif more and more[0]:
                    e["k"] = more[0]
                if curved:
                    e["k"] = "round"
                out.append(e)
    street = [e for e in out if "on" not in e]
    kept = []
    for g in scape["schanigarten"]:
        g.pop("seen", None)
        zone = rect(g["x"], g["z"], g["w"] + 7, g["d"] + 7, -g["r"])
        if any(zone.contains(Point(e["x"], e["z"])) for e in street):
            g["seen"] = 1
            kept.append(g)
        elif g.get("col") == "#b8352d":
            # red was a guess, and the photo shows red ones nowhere near
            g["col"] = "#e6dcc4"
    scape["umbrellas"] = out
    scape["tables"] = [{"x": x, "z": z, "r": -a} for x, z, a in seen["tables"]]
    with open(path, "w", encoding="utf-8") as f:
        json.dump(scape, f, separators=(",", ":"), ensure_ascii=False)
    print(len(street), "in the street,", len(out) - len(street), "on roofs,", moved, "moved off walls,", len(kept), "of", len(scape["schanigarten"]), "cafés as on the photo")


if __name__ == "__main__":
    main()
