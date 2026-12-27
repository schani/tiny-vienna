#!/usr/bin/env python3
"""
Roofs whose ridges, hips and verges are painted red, as many of Vienna's slate and eternit roofs have them: along every edge
where two slopes meet, the orthophoto is compared with the slopes beside it.
Output: public/data/ridges.json, {key of the roof: [r, g, b]}. Run after build_roofs.py.
"""
import json
import math
import os

import numpy as np

from build_cover import G, colour_of, lab, read_roofs, shadows
from build_roofs import DATA, to_local
from roof_survey import Survey

REACH = 0.45  # metres by which photo and model may disagree


def inside(x, z, ring):
    odd = False
    for (x0, z0), (x1, z1) in zip(ring, ring[1:] + ring[:1]):
        if (z0 > z) != (z1 > z) and x < (x1 - x0) * (z - z0) / (z1 - z0) + x0:
            odd = not odd
    return odd


def ridges(faces):
    """points on edges between two slopes that fall away from each other, and on edges with no roof beyond: x, z, normal"""
    for i, (rings, gx, gz, _) in enumerate(faces):
        if math.hypot(gx, gz) < 0.12:
            continue
        for ring in rings:
            for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
                long = math.hypot(bx - ax, bz - az)
                if long < 1.2:
                    continue
                nx, nz = -(bz - az) / long, (bx - ax) / long
                if not inside((ax + bx) / 2 + nx * 0.25, (az + bz) / 2 + nz * 0.25, rings[0]):
                    nx, nz = -nx, -nz
                for k in range(int(long / 0.5)):
                    t = (k + 0.5) * 0.5 / long
                    x, z = ax + (bx - ax) * t, az + (bz - az) * t
                    ox, oz = x - nx * 0.25, z - nz * 0.25
                    j = next((j for j, f in enumerate(faces) if j != i and inside(ox, oz, f[0][0])), None)
                    if j is None:
                        # the photo leans away from its middle: look on the roof only
                        yield x + nx * 0.2, z + nz * 0.2, nx, nz, 1
                    elif j > i and gx * nx + gz * nz < -0.1 and faces[j][1] * nx + faces[j][2] * nz > 0.1:
                        yield x, z, nx, nz, 0


def main():
    survey = Survey(to_local)
    out = {}
    white = np.array([1.02, 0.925, 1.05])
    seen = lambda x, z: lab((survey.photo(x, z).astype(np.float32) / 255) ** 2.2 * white)
    for key, (faces, _) in read_roofs().items():
        pts = np.array(list(ridges(faces)))
        if len(pts) < 16:
            continue
        x, z, nx, nz, rim = pts.T
        off = np.arange(-REACH, REACH + 0.01, 0.075)[:, None]
        across = seen(x + nx * off, z + nz * off)
        # the slopes beside it; at a rim there is only one
        sides = np.stack([seen(x + nx * d, z + nz * d)[..., 1] for d in (0.95, 1.3, -0.95, -1.3)])
        plain = np.where(rim > 0, sides[:2].max(0), sides.max(0))
        warm, bright = across[..., 1].max(0), across[..., 0].max(0) > 24  # in deep shade nothing has a colour
        fit = bright & (plain < 8)
        if fit.sum() < 24:
            continue
        red = fit & (warm > plain + 8)
        share = red.sum() / fit.sum()
        if share > 0.42:
            at = across[..., 1].argmax(0)
            # a line of a few centimetres is mixed with the roof in most pixels
            purest = red & (warm >= np.percentile(warm[red], 65))
            tone = np.median(across[at, np.arange(len(at))][purest], 0)
            out[key] = (round(float(share), 2), int(fit.sum()), len(pts), [int(v * 255) for v in colour_of(tone)])
    for k, v in sorted(out.items(), key=lambda q: -q[1][0]):
        print(k, *v)
    with open(os.path.join(DATA, "ridges.json"), "w", encoding="utf-8") as f:
        json.dump({k: v[3] for k, v in sorted(out.items())}, f, separators=(",", ":"))
    print(len(out), "roofs with red ridges")


if __name__ == "__main__":
    main()
