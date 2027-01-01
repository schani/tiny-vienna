"""Resolve the axis of a laser detection against the directed street on its side of the kerb."""
import math
from collections import Counter

import shapely
from shapely.geometry import LineString, Point, Polygon


def legal_rows(candidates, traffic, roads, bans):
    # OSM street lines are in way order, not necessarily driving order (oneway=-1).
    def index(rows):
        lines, info = zip(*rows) if rows else ([], [])
        return shapely.STRtree(lines), info

    streets = index([(LineString(p), (bool(flags & 8), lanes, traffic["kinds"][ki]))
                     for _, _, flags, lanes, _, ki, _, p in traffic["edges"] if flags & 1])
    signs = index([(LineString(p), (side, "no")) for p, side in bans] +
                  [(LineString(r["pts"]), (r["side"], r["orient"])) for r in traffic["parking"]])
    bays = shapely.STRtree([Polygon(list(zip(r[4][::2], r[4][1::2]))) for r in roads["surfaces"]
                            if r[0] in ("PA", "PH") and len(r[4]) >= 6])
    survey = shapely.STRtree([Point(x, z) for x, z, *_ in candidates])

    def nearest(where, p, signed=False):
        tree, info = where
        found = None
        for k in tree.query(p, predicate="dwithin", distance=11):
            line = tree.geometries[k]
            d = line.distance(p)
            if found and d >= found[0] - 1e-5:
                continue
            m = line.project(p)
            a, b = line.interpolate(max(0, m - 1.6)), line.interpolate(min(line.length, m + 1.6))
            yaw = math.atan2(b.x - a.x, b.y - a.y)
            off = (p.y - a.y) * math.sin(yaw) - (p.x - a.x) * math.cos(yaw)
            if abs(off) < d - 0.5 or (signed and off * info[k][0] <= 0):
                continue
            found = d, yaw, off, info[k]
        return found

    out, rejected = [], Counter()
    for x, z, yaw, *rest in candidates:
        p = Point(x, z)
        street = nearest(streets, p)
        bay = len(bays.query(p, predicate="within")) > 0
        if not street:
            if bay:
                out.append([x, z, yaw, *rest])
            else:
                rejected["unmapped"] += 1
            continue
        d, heading, off, (oneway, n, kind) = street
        sign = nearest(signs, p, True)
        tag = sign[3][1] if sign and sign[0] < d + 0.8 and abs(math.cos(sign[1] - heading)) > 0.94 else None
        if tag == "no":
            rejected["ban"] += 1
            continue
        if not tag and not bay:
            # A lone return can be a moving car, a signal cabinet or a tram shelter.
            # Require a row in the survey, and never infer parking on an arterial.
            row = 0
            for j in survey.query(p, predicate="dwithin", distance=13):
                a, b, turn = candidates[j][:3]
                if abs(math.cos(turn - yaw)) > 0.975 and abs((a-x)*math.cos(heading)-(b-z)*math.sin(heading)) < 0.65:
                    row += 1
            if row < 3 or n > 1 or kind in ("primary", "secondary", "secondary_link"):
                rejected["no bay or row"] += 1
                continue
        # Parallel vehicles follow the traffic, including the left kerb on one-way streets.
        if not oneway and off < 0:
            heading += math.pi
        delta = math.remainder(yaw - heading, math.pi)
        if tag == "parallel" or (not tag and abs(delta) < 0.4):
            yaw = heading + max(-0.055, min(0.055, delta))
        elif tag == "perpendicular":
            yaw = heading + math.copysign(math.pi/2, delta)
        elif tag == "diagonal" and not 0.45 < abs(delta) < 1.4:
            rejected["wrong angle"] += 1
            continue
        elif abs(delta) < 1.4:
            yaw = heading + delta
        out.append([x, z, round(math.remainder(yaw, math.tau), 3), *rest])
    print("Kerbs:", len(out), "of", len(candidates), dict(rejected))
    return out
