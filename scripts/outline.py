"""Outline of the map in metres (x east, z south), src/outline.json: the border of the 1st district, drawn out by 8 m."""
import json
import os

from PIL import Image
from shapely.geometry import LineString, Point, Polygon, box
from shapely.prepared import prep
from shapely.validation import make_valid

# forked workers of the slow scripts; each needs up to 500 MB of its own, so fewer (WORKERS=4) when others use the machine
WORKERS = int(os.environ.get("WORKERS", 0)) or os.cpu_count()

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "outline.json"), encoding="utf-8") as _f:
    RING = [tuple(p) for p in json.load(_f)]
OUTLINE = Polygon(RING)
X0, Z0, X1, Z1 = OUTLINE.bounds
MARGIN = 1.0  # strip of bare plinth along the edge
_cache = {}


def shape(margin=0.0):
    """The outline drawn in by `margin` metres."""
    if margin not in _cache:
        g = OUTLINE.buffer(-margin, join_style=2) if margin else OUTLINE
        _cache[margin] = (g, prep(g))
    return _cache[margin][0]


def inside(x, z, margin=0.0):
    shape(margin)
    return _cache[margin][1].contains(Point(x, z))


def load_ortho():
    """Orthophoto 2025 of the whole map (z19, Stadt Wien, CC BY 4.0): image, x and z of its corner, pixels per metre in x and z."""
    Image.MAX_IMAGE_PIXELS = None
    folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "reference", "streets", "ortho")
    with open(os.path.join(folder, "district-z19.json"), encoding="utf-8") as f:
        x0, z0, kx, kz = json.load(f)
    return Image.open(os.path.join(folder, "district-z19.jpg")).convert("RGB"), x0, z0, kx, kz


def polygons(g):
    if g.geom_type == "Polygon":
        return [g] if not g.is_empty else []
    return [p for q in getattr(g, "geoms", []) for p in polygons(q)]


# drawn surface, and the parts of it outside the WFS downloads in scripts/ogd and scripts/raw_ogd
SURFACE = shape(MARGIN)
CORE = box(-526.6, -574.9, 526.6, 574.9)
BAYS = SURFACE.difference(CORE)


def clip_ring(ring, holes=()):
    """Pieces [outer, holes] of a polygon that lie on the drawn surface; one wholly on it comes back as it is."""
    if len(ring) < 3:
        return []
    if all(inside(x, z, MARGIN) for x, z in ring) and _cache[MARGIN][1].covers(LineString([*ring, ring[0]])):
        return [(ring, list(holes))]
    g = Polygon(ring, [h for h in holes if len(h) > 2])
    g = g if g.is_valid else make_valid(g)
    return [(list(p.exterior.coords)[:-1], [list(h.coords)[:-1] for h in p.interiors]) for p in polygons(g.intersection(SURFACE))]


def clip_line(pts, area=SURFACE):
    """The runs of a polyline that lie on the drawn surface."""
    if len(pts) < 2:
        return []
    line = LineString(pts)
    if area.covers(line):
        return [pts]
    g = line.intersection(area)
    return [list(q.coords) for q in getattr(g, "geoms", [g]) if q.geom_type == "LineString" and len(q.coords) > 1]


def context_houses(detail):
    """The outer blocks of roads-detail.json in the form of the buildings of innere-stadt.json."""
    pairs = lambda f: [[f[i], f[i + 1]] for i in range(0, len(f), 2)]
    courts = detail.get("courts", {})
    return [{"id": f"context-{i}", "h": c[0], "outer": pairs(c[2:]), "holes": [pairs(r) for r in courts.get(str(i), [])]} for i, c in enumerate(detail["context"])]
