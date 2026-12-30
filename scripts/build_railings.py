"""Railings of Heldenplatz, Burggarten and Volksgarten with their gates, src/railings.json (x east, z south, metres).

Lines and gates: OpenStreetMap (scripts/raw_osm_wide.xml, ODbL). Which railing stands where, and the form of each gate, after photographs:
Commons "Wien 01 Burggarten/Volksgarten Einfriedung a–d" (CC0), "Volksgarten Steinpfeilerportal", "Entrance Burggarten", and
reference/streets/heldenplatz/furn-5,8,9. gilt: wine red and gold along Heldenplatz; iron: the same castings in black round the two gardens;
low: plain bars on a wall between Volksgarten and Heldenplatz.
"""
import json
import math
import os
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
KX, KZ = 111320 * math.cos(math.radians(48.2061)), 111195
RING, BURG, LOW = "31236583", "31236584", "309371413"
# where wine red turns to black: the corner of the Volksgarten, the Babenberger-Tor
TURN = {RING: (-675, -39), BURG: (-448, 217)}
# x, z of a gate (within 4 m) -> kind, clear width
KINDS = [
    ((-673, -36), "frame", 3.0), ((-706, -274), "frame", 2.5), ((-654, -350), "urns", 3.4),
    ((-532, 123), "crowns", 6.1), ((-449, 216), "frame", 4.0), ((-411, 257), "piers", 3.4), ((-300, 288), "piers", 3.4),
    ((-498, -194), "stone", 1.8), ((-566, -136), "stone", 4.3), ((-629, -80), "stone", 3.0),
]
# not in the map: a gate that is kept shut, and the portal of the monument to Julius Raab in the recess at the Ring
MORE = {RING: [((-728.2, -161.0), "shut", 3.0), ((-720.0, -192.8), "raab", 4.6)]}


def main():
    root = ET.parse(os.path.join(HERE, "raw_osm_wide.xml")).getroot()
    at = {n.get("id"): ((float(n.get("lon")) - 16.37) * KX, (48.2061 - float(n.get("lat"))) * KZ) for n in root.iter("node")}
    ways = {w.get("id"): [at[r.get("ref")] for r in w.iter("nd") if r.get("ref") in at] for w in root.iter("way") if w.get("id") in (RING, BURG, LOW)}
    out = []
    for i, pts in ways.items():
        # corners closer than 0.7 m are one
        line = [pts[0]]
        for p in pts[1:]:
            if math.dist(p, line[-1]) > 0.7:
                line.append(p)
        if i == RING:
            # the recess of the monument is drawn as part of it: the railing runs straight up to its walls
            line = [p for p in line if not (-201 < p[1] < -186 and p[0] < -715)]
            k = next(n for n, p in enumerate(line) if p[1] < -201)
            line[k:k] = [(-722.8, -189.2), (-720.6, -197.0)]
        gates = [(*g, kind, w) for g, kind, w in KINDS if (kind == "stone") == (i == LOW)] + [(*g, kind, w) for g, kind, w in MORE.get(i, [])]
        mine = []
        for gx, gz, kind, w in gates:
            best = None
            for (ax, az), (bx, bz) in zip(line, line[1:]):
                dx, dz = bx - ax, bz - az
                t = max(0.0, min(1.0, ((gx - ax) * dx + (gz - az) * dz) / (dx * dx + dz * dz)))
                d = math.hypot(gx - ax - dx * t, gz - az - dz * t)
                if d < 4 and (best is None or d < best[0]):
                    best = (d, ax + dx * t, az + dz * t, math.atan2(dx, dz))
            if best:
                mine.append([round(best[1], 2), round(best[2], 2), round(best[3], 3), w, kind])
        parts = [(LOW, line)] if i == LOW else []
        if i in TURN:
            k = min(range(len(line)), key=lambda n: math.dist(line[n], TURN[i]))
            parts = [("gilt", line[:k + 1]), ("iron", line[k:])]
        for style, run in parts:
            out.append({"style": "low" if style == LOW else style, "pts": [[round(x, 2), round(z, 2)] for x, z in run],
                        "gates": [g for g in mine if min(math.hypot(g[0] - x, g[1] - z) for x, z in dense(run)) < 0.6]})
    with open(os.path.join(HERE, "..", "src", "railings.json"), "w") as f:
        f.write("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in out) + "\n]\n")
    for r in out:
        print(r["style"], len(r["pts"]), round(sum(math.dist(a, b) for a, b in zip(r["pts"], r["pts"][1:]))), "m", r["gates"])


def dense(run):
    for (ax, az), (bx, bz) in zip(run, run[1:]):
        n = max(1, int(math.hypot(bx - ax, bz - az) / 0.5))
        for k in range(n + 1):
            yield ax + (bx - ax) * k / n, az + (bz - az) * k / n


main()
