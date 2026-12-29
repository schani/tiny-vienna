"""Feet and heads of stairs at the Donaukanal: feet.py <checkout>, after flights.py

Where the lowest treads are missing in the survey one stepped 0.4 to 0.6 m down onto the quay: they are added. The flight down to a landing
stage went up again halfway, and the flight at the Augartenbrücke ended 0.4 m below the street: their treads rise evenly.
On the winders at (1016, -617) three risers met within a foot's length: they are spread over the treads above.
A second run changes nothing.
"""
import json, math, sys
from pathlib import Path

# (edge of the lowest tread, its outer side to the left of a to b; depth; heights of the treads that follow, downwards; a base below them)
FEET = [
    ((832.61, -607.36), (832.45, -605.36), .33, [-590, -604, -618], None),
    ((1016.42, -618.33), (1016.69, -616.61), .33, [-406, -418], None),
    ((677.35, -627.28), (677.02, -625.65), .32, [-474, -490], -540),
    ((344.01, -858.90), (344.83, -857.14), .30, [-568], None),
]
# (middle of the first tread, of the last, how many, height of the first, of the last)
EVEN = [
    ((629.12, -652.3), (631.43, -651.53), 9, -646, -731),
    ((312.27, -924.11), (315.03, -918.12), 21, -279, 5),
]
# (middle of a tread, its height); then the treads between two x of that flight, evenly
WINDERS = [((1016.07, -617.09), -379), ((1015.96, -617.81), -366), ((1015.91, -616.68), -366)]
ABOVE = (1015.7, 1011.6, -351, -198)


def undo(v):
    at, out = [0, 0], []
    for i, c in enumerate(v):
        at[i % 2] += c
        out.append(at[i % 2] / 100)
    return [tuple(out[i:i + 2]) for i in range(0, len(out), 2)]


def code(ring):
    out, was = [], (0, 0)
    for q in ring:
        q = tuple(round(c * 100) for c in q)
        out += [q[0] - was[0], q[1] - was[1]]
        was = q
    return out


def middle(ring): return tuple(sum(q[k] for q in ring) / len(ring) for k in (0, 1))


file = Path(sys.argv[1]) / 'src/geometry/landmarks/donaukanal/plan.json'
text = file.read_text()
plan = json.loads(text)
mids = [(s, middle(undo(s[1:]))) for s in plan['steps']]
for a, b, deep, heights, base in FEET:
    l = math.dist(a, b)
    n = ((b[1] - a[1]) / l * deep, -(b[0] - a[0]) / l * deep)
    at = lambda p, k: (p[0] + n[0] * k, p[1] + n[1] * k)
    rings = [(y, [at(a, k), at(b, k), at(b, k + 1), at(a, k + 1)]) for k, y in enumerate(heights)]
    if base: rings.append((base, [at(a, 0), at(b, 0), at(b, len(heights)), at(a, len(heights))]))
    for y, ring in rings:
        if any(s[0] == y and math.dist(m, middle(ring)) < .05 for s, m in mids): continue
        plan['steps'].append([y, *code(ring)])
        print('tread', y / 100, [round(c, 1) for c in middle(ring)])
for a, b, n, first, last in EVEN:
    l = math.dist(a, b)
    on = lambda m: ((m[0] - a[0]) * (b[0] - a[0]) + (m[1] - a[1]) * (b[1] - a[1])) / l
    off = lambda m: abs((m[0] - a[0]) * (b[1] - a[1]) - (m[1] - a[1]) * (b[0] - a[0])) / l
    own = sorted(((on(m), s) for s, m in mids if -.2 < on(m) < l + .2 and off(m) < .3), key=lambda q: q[0])
    assert len(own) == n, (a, len(own))
    for k, (_, s) in enumerate(own):
        y = round(first + (last - first) * k / (n - 1))
        if s[0] != y: print('tread', s[0] / 100, 'now', y / 100)
        s[0] = y
for s, m in mids:
    x0, x1, y0, y1 = ABOVE
    own = [y for q, y in WINDERS if math.dist(q, m) < .03]
    if x1 < m[0] < x0 and -618 < m[1] < -616: own = [round(y0 + (y1 - y0) * (x0 - m[0]) / (x0 - x1))]
    if own and s[0] != own[0]: print('tread', s[0] / 100, 'now', own[0] / 100)
    if own: s[0] = own[0]
file.write_text(json.dumps(plan, separators=(',', ':')) + ('\n' if text.endswith('\n') else ''))
