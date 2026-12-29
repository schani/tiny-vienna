#!/usr/bin/env python3
"""
Puts right in public/data/roofs.bin what the photo shows otherwise, after build_roofs.py and build_cover.py:
solar panels that are glass, shadows or light wells, real ones that were missed and glass roofs (ogd/roof-fixes.json, looked at one by one), and the roof windows that only
build_cover.py found (ogd/cover-windows.json). Can run again and again.
"""
import json
import math
import os
import struct

from build_roofs import GLASS
from roof_pieces import SOLAR, WINDOW

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = os.path.join(HERE, "..", "public", "data", "roofs.bin")


def inside(x, z, ring):
    odd = False
    for (x0, z0), (x1, z1) in zip(ring, ring[1:] + ring[:1]):
        if (z0 > z) != (z1 > z) and x < (x1 - x0) * (z - z0) / (z1 - z0) + x0:
            odd = not odd
    return odd


def main():
    load = lambda name: json.load(open(os.path.join(HERE, "ogd", name), encoding="utf-8"))
    fixes, more = load("roof-fixes.json"), load("cover-windows.json")
    near = lambda x, z, places, by: any(math.hypot(x - a, z - b) < by for a, b in places)
    b = open(PATH, "rb").read()
    n = struct.unpack("<I", b[:4])[0]
    head, v = json.loads(b[4 : 4 + n]), list(struct.unpack(f"<{(len(b) - 4 - n) // 2}h", b[4 + n :]))
    # long rows follow the bend of the roof, five panels at a time
    rows = []
    for x, z, l, w, a in fixes["add"]:
        n = max(1, round(l / 5.5))
        rows += [(x + ((k + 0.5) / n - 0.5) * l * math.cos(a), z + ((k + 0.5) / n - 0.5) * l * math.sin(a), l / n, w, a) for k in range(n)]
    out, gone, glass, new, put, panes = [], 0, 0, 0, 0, 0
    for rec in head:
        key, ox, oz, start = rec[:4]
        if start < 0:
            continue
        nf, ns, nr = v[start : start + 3]
        i = start + 3
        faces = []
        for _ in range(nf):
            at = i
            gx, gz, y0, rings = v[i + 2] / 1500, v[i + 3] / 1500, v[i + 4], v[i + 5]
            i += 6
            shape = []
            for _ in range(rings):
                m = v[i]
                shape.append([(v[i + 1 + 2 * k], v[i + 2 + 2 * k]) for k in range(m)])
                i += 1 + 2 * m
            faces.append((shape, gx, gz, y0))
            # roofs of glass that nobody had found: [x, z, length, depth, angle]
            mx, mz = (sum(p[k] for p in shape[0]) / len(shape[0]) / 100 + o for k, o in ((0, ox), (1, oz)))
            if v[at] >> 8 & 255 != GLASS and any(abs((mx - x) * math.cos(a) + (mz - z) * math.sin(a)) < l / 2 and abs((mz - z) * math.cos(a) - (mx - x) * math.sin(a)) < w / 2 for x, z, l, w, a in fixes["glassRoofs"]):
                v[at] = v[at] & 255 | GLASS << 8
                panes += 1
        i += 8 * ns
        for _ in range(nr):
            m = v[i]
            i += 1
            for _ in range(m):
                i += 2 if v[i] & 4 else 1 + 4 * (v[i] >> 3)
        count, i, kept = v[i], i + 1, []
        rec[3] = len(out)
        out += v[start : i - 1]
        for k in range(count):
            p = v[i + 11 * k : i + 11 * k + 11]
            x, z = ox + p[2] / 100, oz + p[3] / 100
            kind = (p[0] & 65535) >> 8
            if kind == SOLAR and not near(x, z, fixes["solar"] + [e[:2] for e in rows], 0.3):
                if not near(x, z, fixes["glass"], 0.3):
                    gone += 1
                    continue
                p[0] = p[0] & 255 | WINDOW << 8
                glass += 1
            kept.append(p)
        for x, z, l, w in more.get(key, []):
            px, pz = round((x - ox) * 100), round((z - oz) * 100)
            on = [f for f in faces if inside(px, pz, f[0][0]) and not any(inside(px, pz, r) for r in f[0][1:])]
            if not on or any(math.hypot(p[2] - px, p[3] - pz) < 50 * (min(l, w) + min(p[5], p[6]) / 100) for p in kept):
                continue
            _, gx, gz, y0 = on[0]
            pitch = math.hypot(gx, gz)
            down = -gx / pitch, -gz / pitch
            a = math.atan2(-down[0], down[1])
            y = y0 + (px - on[0][0][0][0][0]) * gx + (pz - on[0][0][0][0][1]) * gz
            kept.append([WINDOW << 8 | 74, 85 << 8 | 94, px, pz, round(a * 10000), round(l * 100), round(w * 100), 12, round(y), round(gx * 1500), round(gz * 1500)])
            new += 1
        # panels nobody had found: [x, z, length, depth, angle of the rows]
        for x, z, l, w, a in rows:
            px, pz = round((x - ox) * 100), round((z - oz) * 100)
            on = [f for f in faces if inside(px, pz, f[0][0]) and not any(inside(px, pz, r) for r in f[0][1:])]
            if not on or near(x, z, [(ox + p[2] / 100, oz + p[3] / 100) for p in kept if (p[0] & 65535) >> 8 == SOLAR], 0.3):
                continue
            c, s = math.cos(a), math.sin(a)
            local = lambda p: (abs((p[2] - px) * c + (p[3] - pz) * s) / 50, abs((p[3] - pz) * c - (p[2] - px) * s) / 50)
            kept = [p for p in kept if (p[0] & 65535) >> 8 != WINDOW or not (local(p)[0] < l + 0.8 and local(p)[1] < w + 0.8)]
            _, gx, gz, y0 = on[0]
            # rows run along the slope: turned so that their depth points down
            if -gx * -s + -gz * c < 0:
                a = (a + 2 * math.pi) % (2 * math.pi) - math.pi
            a = (a + math.pi) % (2 * math.pi) - math.pi
            y = y0 + (px - on[0][0][0][0][0]) * gx + (pz - on[0][0][0][0][1]) * gz
            kept.append([SOLAR << 8 | 40, 48 << 8 | 60, px, pz, round(a * 10000), round(l * 100), round(w * 100), 12, round(y), round(gx * 1500), round(gz * 1500)])
            put += 1
        out.append(len(kept))
        for p in kept:
            out += p
    text = json.dumps(head, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    with open(PATH, "wb") as f:
        f.write(struct.pack("<I", len(text)) + text + struct.pack(f"<{len(out)}h", *out))
    print(gone, "panels gone,", glass, "are glass,", new, "windows more,", put, "panels put up,", panes, "faces of glass")


if __name__ == "__main__":
    main()
