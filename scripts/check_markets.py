"""Run with Python and Shapely 2. Measure continuous clear widths, not just hut centres.
--base REV reads the old arrangement against the same building and street survey.
"""
import argparse
import json
import math
import re
import subprocess
from pathlib import Path

from shapely import LineString, Point, Polygon, STRtree

parser = argparse.ArgumentParser()
parser.add_argument('--base')
args = parser.parse_args()
path = 'src/geometry/christmas/sites.ts'
sites = subprocess.check_output(['git', 'show', args.base + ':' + path], text=True) if args.base else Path(path).read_text()


def rows(name):
    return json.loads(re.search(r'\b' + name + r':.*?(\[\[.*?\]\])', sites)[1])


def read(name):
    return json.loads(Path('public/data/' + name + '.json').read_text())


def rect(x, z, yaw, w, d):
    c, s = math.cos(yaw), math.sin(yaw)
    return Polygon([(x + a*w*c/2 + b*d*s/2, z - a*w*s/2 + b*d*c/2)
                    for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]])


ss = read('streetscape')
blocks = [Polygon(b['outer'], b['holes']).buffer(0) for b in read('innere-stadt')['buildings'] if b['minH'] < 2.6]
obstacles = {
    'kiosks': [rect(x, z, r, w + .4, 2.8) for x, z, r, w, _ in ss['kiosks']],
    'cafés': [rect(*(g[k] for k in ('x', 'z', 'r', 'w', 'd'))) for g in ss['schanigarten']],
    'planters': [Polygon(p) for p in ss['planters']],
    'tubs': [Point(x, z).buffer(.55) for x, z, *_ in ss['pots']],
    'huts': [rect(*p) for name in ['hof', 'bar', 'freyung', 'farmers', 'stephansplatz'] for p in rows(name)],
    'tables': [Point(*p).buffer(.68) for p in rows('TABLES')],
    'umbrellas': [Point(*p).buffer(.48) for p in rows('UMBRELLAS')],
    'customers': [Point(x, z).buffer(.30) for x, z, *_ in rows('PEOPLE')],
}
# These surveyed centre lines include desire lines across squares. The walker
# can move sideways, so an intersection calls for inspection, not deletion.
traffic = read('traffic')
lines = STRtree([LineString(e[5]) for e in traffic['walkEdges'] if len(e[5]) > 1])
for name, shapes in obstacles.items():
    hits = sum(bool(len(lines.query(s, predicate='intersects'))) for s in shapes)
    print(f'{name}: {len(shapes)}, intersecting raw route lines: {hits}')

routes = {
    'Stephansplatz': [(181,-240.6),(206,-230),(214,-227.25),(221,-221.4),(235,-217.8),(251,-217),(265.8,-217.8),(271,-218),(283,-222),(292,-230),(296,-240)],
    'south tower': [(237,-227),(235,-217.8),(230,-207)],
    'Am Hof': [(-183,-523),(-176,-536),(-171,-545),(-157,-561),(-141,-587)],
    'Freyung': [(-377,-636),(-367,-634),(-359,-632),(-357,-632),(-355,-636.5),(-347,-636.5),(-341,-635.5),(-310,-634.5)],
}
bad = 0
for name, points in routes.items():
    way = LineString(points)
    for kind, items in {'buildings': blocks, **obstacles}.items():
        close = [(i, round(2 * way.distance(s), 2)) for i, s in enumerate(items) if way.distance(s) < 1.75]
        if close:
            print(name, kind, close)
            bad += len(close)
    print(name, 'width', round(2 * min(way.distance(s) for s in blocks + sum(obstacles.values(), [])), 2))
raise SystemExit(bool(bad))
