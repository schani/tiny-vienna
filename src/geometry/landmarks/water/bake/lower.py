"""Ground beside the boat stairs of the Donaukanal at its own height: lower.py <checkout>, after climbs.py

The heights in plan.json were read at the corners of each piece, and at the foot of a quay wall the laser grid blurs into the quay above it.
Two ramps and a landing just above the water thus lay at the height of the quay, and the flights to that landing went down only half way. Here they follow the laser along their middle line
(survey units as in plan.json, quay 5 to 6 m below the street). A second run changes nothing.
"""
import json, sys
from pathlib import Path

# a place on the piece; x, z, y along its middle
PIECES = [
    ((227.2, -1130.2), [(232.1, -1124.2, -7.9), (228.4, -1128.7, -7.86), (227.1, -1130.2, -7.6), (224.6, -1133.2, -6.88), (222.1, -1136.1, -6.15), (219.6, -1139.1, -5.55), (218.3, -1140.6, -5.2)]),
    ((200.4, -1159.9), [(196.6, -1165, -7.66), (199.1, -1162.1, -7.62), (201.6, -1159.1, -7.15), (204.1, -1156.2, -6.64), (206.6, -1153.3, -6.1), (209.1, -1150.3, -5.5), (210.3, -1148.8, -5.18)]),
    ((399.3, -799.3), [(399.9, -798.5, -8.05), (398.3, -800.5, -8.05)]),
]
# flights: head and foot
FLIGHTS = [((395.1, -804.2, -5.89), (398, -800.7, -7.91)), ((402.6, -794.8, -5.89), (399.8, -798.4, -7.91))]
# lawn at the foot of a flight, where the wall beside it blurs into it
LAWN = ((1023.27, -628.2), (1023.6, -626.2), -5.97)
file = Path(sys.argv[1]) / 'src/geometry/landmarks/donaukanal/plan.json'
plan = json.loads(file.read_text())


def undo(v, k=3):
    at, out = [0] * k, []
    for i, c in enumerate(v):
        at[i % k] += c
        out.append(at[i % k] / 100)
    return [tuple(out[i:i + k]) for i in range(0, len(out), k)]


def within(x, z, q):
    hit = False
    for (ax, az, _), (bx, bz, _) in zip(q[-1:] + q, q):
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: hit = not hit
    return hit


def height(x, z, line):
    """of the nearest place on the line"""
    best = None
    for (ax, az, ay), (bx, bz, by) in zip(line, line[1:]):
        t = max(0, min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)))
        d = (ax + (bx - ax) * t - x) ** 2 + (az + (bz - az) * t - z) ** 2
        if best is None or d < best[0]: best = (d, ay + (by - ay) * t)
    return best[1]


for at, line in PIECES:
    # not the wide quay itself
    own = min((f for f in plan['floors'] if within(*at, undo(f[1]))), key=lambda f: len(f[1]))
    last, off, out = [0, 0, 0], 0, []
    for x, z, y in undo(own[1]):
        new = height(x, z, line)
        off = max(off, abs(new - y))
        row = [round(x * 100), round(z * 100), round(new * 100)]
        out += [c - a for c, a in zip(row, last)]
        last = row
    own[1] = out
    print(at, 'corners', len(out) // 3, 'moved by up to', round(off, 2))
for head, foot in FLIGHTS:
    n = 0
    for s in plan['steps']:
        q = undo(s[1:], 2)
        x, z = sum(c[0] for c in q) / len(q), sum(c[1] for c in q) / len(q)
        k = ((x - head[0]) * (foot[0] - head[0]) + (z - head[1]) * (foot[1] - head[1])) / ((foot[0] - head[0]) ** 2 + (foot[1] - head[1]) ** 2)
        if -.05 < k < 1.05 and (head[0] + (foot[0] - head[0]) * k - x) ** 2 + (head[1] + (foot[1] - head[1]) * k - z) ** 2 < 1.7:
            s[0] = round((head[2] + (foot[2] - head[2]) * k) * 100)
            n += 1
    print('flight at', head[:2], 'treads', n)
(x0, z0), (x1, z1), low = LAWN
n = 0
for f in plan['floors']:
    if f[0] != 2: continue
    for i, ring in enumerate(f[1:], 1):
        q = undo(ring)
        near = [abs((x - x0) * (z1 - z0) - (z - z0) * (x1 - x0)) / 2.03 < .4 and z0 - .4 < z < z1 + .4 for x, z, _ in q]
        if not any(near): continue
        last, out = [0, 0, 0], []
        for (x, z, y), k in zip(q, near):
            row = [round(x * 100), round(z * 100), round((min(y, low) if k else y) * 100)]
            out += [c - a for c, a in zip(row, last)]
            last, n = row, n + k
        f[i] = out
print('corners of the lawn', n)
file.write_text(json.dumps(plan, separators=(',', ':'), ensure_ascii=False))
