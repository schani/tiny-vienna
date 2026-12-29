#!/usr/bin/env python3
"""
One picture of the whole outline (reference/streets/ortho/district-z19.jpg, 0.2 m per dot) out of the orthophoto tiles of zoom 20 in
scripts/ortho_tiles (fetch_area.py), Stadt Wien, CC BY 4.0. district-z19.json: x and z of its corner, dots per metre in x and z.
The middle, x -528..528 and z -576..576, is the older full-z19.jpg, so that what was read from it stays. Needs numpy, pillow, opencv.
"""
import json
import math
import os

import cv2
import numpy as np
from PIL import Image

import outline
from build_city_data import CENTER_LAT, CENTER_LON, METERS_PER_DEG_LAT, METERS_PER_DEG_LON

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "reference", "streets", "ortho")
Image.MAX_IMAGE_PIXELS = None


def pixel(x, z):
    lon = CENTER_LON + x / METERS_PER_DEG_LON
    lat = math.radians(CENTER_LAT - z / METERS_PER_DEG_LAT)
    return (lon + 180) / 360 * 2**28, (1 - math.log(math.tan(lat) + 1 / math.cos(lat)) / math.pi) / 2 * 2**28


def main():
    core = np.asarray(Image.open(os.path.join(OUT, "full-z19.jpg")).convert("RGB"))
    kx, kz = core.shape[1] / 1056, core.shape[0] / 1152
    left, top = math.ceil((-528 - outline.X0 + 20) * kx), math.ceil((-576 - outline.Z0 + 20) * kz)
    w, h = left + math.ceil((outline.X1 + 20 + 528) * kx), top + math.ceil((outline.Z1 + 20 + 576) * kz)
    x0, z0 = -528 - left / kx, -576 - top / kz
    (a, b), (c, d) = pixel(x0, z0), pixel(x0 + w / kx, z0 + h / kz)
    ta, tb = int(a // 256), int(b // 256)
    big = np.zeros(((int(d // 256) - tb + 1) * 256, (int(c // 256) - ta + 1) * 256, 3), np.uint8)
    n = 0
    for ty in range(tb, int(d // 256) + 1):
        for tx in range(ta, int(c // 256) + 1):
            p = os.path.join(HERE, "ortho_tiles", f"20_{ty}_{tx}.jpeg")
            if os.path.exists(p):
                big[(ty - tb) * 256 : (ty - tb + 1) * 256, (tx - ta) * 256 : (tx - ta + 1) * 256] = np.asarray(Image.open(p).convert("RGB"))
                n += 1
    # each dot of the picture is the mean of about two by two of the tiles
    sx, sz = (c - a) / w, (d - b) / h
    big = cv2.blur(big, (2, 2), anchor=(0, 0))
    m = np.float32([[sx, 0, a - ta * 256 + sx / 2 - 1], [0, sz, b - tb * 256 + sz / 2 - 1]])
    img = cv2.warpAffine(big, m, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
    # how far the two pictures lie apart
    ch, cw = core.shape[:2]
    mine, old = (cv2.cvtColor(v, cv2.COLOR_RGB2GRAY).astype(np.float32)[1500:3548, 1500:3548] for v in (img[top : top + ch, left : left + cw], core))
    print("tiles", n, "shift against the older picture, dots:", cv2.phaseCorrelate(mine, old), "difference", float(np.abs(mine - old).mean()))
    img[top : top + ch, left : left + cw] = core
    Image.fromarray(img).save(os.path.join(OUT, "district-z19.jpg"), quality=86)
    with open(os.path.join(OUT, "district-z19.json"), "w", encoding="utf-8") as f:
        json.dump([x0, z0, kx, kz], f)
    print(w, "x", h)


main()
