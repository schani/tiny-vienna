"""Check survey, OSM, modelled basins and street furniture. Run from the repository root.
--survey FILE refreshes the clipped survey from WFS FMZKGEWOGD, EPSG:4326,
bbox 16.35,48.19,16.39,48.23. --fix writes only lamps and supplemental pool plans.
Datenquelle: Stadt Wien – data.wien.gv.at (FMZKGEWOGD and LAMPENTAUSCHOGD,
https://data.wien.gv.at/daten/geo, https://creativecommons.org/licenses/by/4.0/).
OSM extract © OpenStreetMap contributors, https://www.openstreetmap.org/copyright.
"""
import argparse
import ast
import json
import math
from collections import Counter
from itertools import accumulate
from pathlib import Path

from shapely import Point, Polygon, STRtree
from shapely.geometry import shape
from shapely.affinity import affine_transform
from shapely.ops import nearest_points, unary_union

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--survey')
parser.add_argument('--fix', action='store_true')
args = parser.parse_args()
data = Path('public/data')
geo = Path('src/geometry')
survey = Path('scripts/water_sites.json')
plans = geo / 'scenes/pools.json'
scale = 111195 * math.cos(math.radians(48.2061))
border = Polygon(json.loads(Path('src/outline.json').read_text()))


def compact(o):
    return json.dumps(o, separators=(',', ':'), ensure_ascii=False)


def project(lon, lat):
    return (lon - 16.37) * scale, (48.2061 - lat) * 111195


def ring(poly):
    return [[round(x, 2), round(z, 2)] for x, z in list(poly.exterior.coords)[:-1]]


if args.survey:
    sites = []
    for f in json.loads(Path(args.survey).read_text())['features']:
        p = f['properties']
        a = affine_transform(shape(f['geometry']), [scale, 0, 0, -111195, -16.37 * scale, 48.2061 * 111195])
        if a.intersects(border) and p['LAYER'] in ('Brunnen', 'Natürliches Gewässer'):
            for part in getattr(a, 'geoms', [a]):
                sites.append([p['FMZK_ID'], p['LAYER'], ring(part.simplify(.035))])
    survey.write_text(compact(sites) + '\n')
sites = json.loads(survey.read_text())


def flat(a):
    return list(zip(a[::2], a[1::2]))


def decoded(a):
    return [(x / 100, z / 100) for x, z in zip(accumulate(a[::2]), accumulate(a[1::2]))]


waters, bridges = [], []
for name in ['donaukanal', 'wienfluss']:
    plan = json.loads((geo / f'landmarks/{name}/plan.json').read_text())
    bridges.extend(Polygon(decoded(d['ring'])) for d in plan['decks'] if d.get('ring'))
    for shell, *holes in plan['water']:
        waters.append(Polygon(decoded(shell), list(map(decoded, holes))).buffer(0))
teich = json.loads((geo / 'landmarks/stadtpark-teich/plan.json').read_text())
bridges.extend(Polygon(r) for r in teich['decks'])
waters.append(Polygon(teich['ring'], [teich['island']]).buffer(0))
city = json.loads((data / 'innere-stadt.json').read_text())
mapped = [Polygon(p['outer']).buffer(0) for p in city['water']]
waters.extend(p for p in mapped if p.distance(Point(-309.9, 189.2)) < 10)
bowls = json.loads((geo / 'scenes/basins.json').read_text())
statues = json.loads((data / 'statues.json').read_text())
monuments, fountain_figures = [], []
for row in statues:
    for t in [row, *row.get('also', [])]:
        x, z = t['x'], t['z']
        monuments.append(Point(x, z))
        a = math.radians(180 - t.get('facing', row.get('facing', 0)))
        k = row.get('scale', 1)
        c, s = k * math.cos(a), k * math.sin(a)
        for b in bowls.get(row['id'], []):
            bowl = affine_transform(Polygon(flat(b[1:])), [c, s, -s, c, x, z])
            waters.append(bowl)
            if bowl.distance(Point(x, z)) < 1.5:
                fountain_figures.append(Point(x, z))
# Dedicated architectural water in the Parliament ramp and Altes Rathaus.
for x, z in [(-783, -207), (78, -662.6)]:
    waters.append(Point(x, z).buffer(5 if x < 0 else 1))
sources = [(str(i), Polygon(r)) for i, name, r in sites]
# Waterline above the terrain datum (walkway at about .32 m).
# The survey gives shoreline, not height. Low garden pools use a low
# parapet. The Heinrich-Jasomirgott-Brunnen's octagon follows the modelled inner lip.
levels = {
    4002343897: .16, 4004972506: 1., 4003704689: .49, 4006291832: .58,
    4002343498: .49, 4002343734: .49, 4002345681: .86, 4003644678: .63,
    4003645766: .55, 4005238546: .78, 4005238596: .78, 4006285428: .72,
}
if args.fix:
    pools = []
    for i, _, r in sites:
        if i not in levels:
            continue
        if i == 4004972506:
            r = [[-422.67 + 2.47 * math.sin(a), -731.6 + 2.47 * math.cos(a)]
                 for a in (.35 + j * math.pi / 4 for j in range(8))]
        pools.append(dict(id=i, y=levels[i], ring=ring(Polygon(r).simplify(.012))))
    plans.write_text(compact(pools) + '\n')
pools = json.loads(plans.read_text()) if plans.exists() else []


def uncovered(sources):
    missing = []
    for i, p in sources:
        if p.geom_type == 'Point':
            # A pin may be on the figure rather than in the receiving bowl.
            found = any(q.distance(p) < 2.5 for q in waters) or any(q.distance(p) < 2 for q in fountain_figures)
        else:
            # A small sculpture bowl within a garden pool cannot stand in
            # for the water around it. Count the actual area of overlap.
            section = p.intersection(border)
            covered = unary_union([q.intersection(section) for q in waters if q.intersects(section)])
            found = covered.area >= .25 * section.area
        if not found:
            missing.append(i)
    return missing


def report(final=False):
    for name, refs in [('survey', sources), ('map', list(enumerate(mapped))), ('OSM', osm)]:
        missing = uncovered(refs)
        print(name, len(refs), 'unmatched', len(missing), missing)
        if final:
            # Track exceptions rather than silently counting a mist nozzle,
            # old OSM river bank or drinking post as a full pond.
            investigate = {
                'survey': {'4003646086', '4004976340', '4006246322'},
                'map': {9, 10},  # Wien, OSM bank polygons vs FMZK channel
                'OSM': {'8358677432', '3332991289', '13192267081',
                        '309412500', '11126010', '1566429961'},
            }
            assert not set(missing) - investigate[name], (name, missing)


def read_osm():
    import xml.etree.ElementTree as ET
    nodes, fountains, lights = {}, [], []
    for _, e in ET.iterparse('scripts/raw_osm_wide.xml'):
        if e.tag not in ('node', 'way'):
            continue
        tags = {q.get('k'): q.get('v') for q in e.findall('tag')}
        if e.tag == 'node':
            pos = nodes[e.get('id')] = project(float(e.get('lon')), float(e.get('lat')))
            if tags.get('highway') == 'street_lamp':
                lights.append(pos)
        if tags.get('amenity') == 'fountain' or tags.get('natural') == 'water' or tags.get('water') in ('basin', 'pond'):
            if e.tag == 'way':
                coords = [nodes[t.get('ref')] for t in e.findall('nd') if t.get('ref') in nodes]
                obj = Polygon(coords).buffer(0) if len(coords) > 2 else Polygon()
            else:
                obj = Point(pos)
            if border.contains(obj.centroid):
                fountains.append((e.get('id'), obj))
        e.clear()
    return fountains, lights


osm, osm_lamps = read_osm()
report()
for pool in pools:
    assert pool['y'] == levels[pool['id']]
    poly = Polygon(pool['ring'])
    assert poly.is_valid and poly.hausdorff_distance(dict(sources)[str(pool['id'])]) < .45
    waters.append(poly)
report(True)
# Lampentausch lists light sources, including recessed pool lights and
# overhead luminaires. Classify supports separately from the lights.
def index(polys):
    return STRtree(polys)


def hits(tree, p, radius=0):
    return len(tree.query(p, predicate='dwithin', distance=radius)) > 0


def nearest(tree, p):
    return tree.geometries[tree.nearest(p)]


src = Path('scripts/build_streetscape.py')
shadows = next(ast.literal_eval(n.value) for n in ast.parse(src.read_text()).body
               if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == 'SHADOW_LAMPS')
ogd = json.loads(Path('scripts/raw_ogd/raw_LAMPENTAUSCHOGD.json').read_text())
lights = index([Point(project(*f['geometry']['coordinates'])) for f in ogd['features']] +
               [Point(p) for p in shadows + osm_lamps])
roads, walks, lawns = [], [], []
for kind, _, _, _, shell, *holes in json.loads((data / 'roads-detail.json').read_text())['surfaces']:
    poly = Polygon(flat(shell), list(map(flat, holes)))
    if kind in ('FF', 'NN', 'TS', 'TR', 'PA', 'OG'):
        roads.append(poly)
    elif kind in ('GG', 'FZ', 'IS'):
        inner = poly.buffer(-.21)
        if not inner.is_empty:
            walks.append(inner)
    elif kind in ('UN', 'WI'):
        lawns.append(poly)
road, walk, lawn = map(index, [roads, walks, lawns])
wet, stone, deck = index(waters), index(monuments), index(bridges)
problem = Counter()


def obstacle(p):
    if hits(wet, p, .06) and not hits(deck, p):
        return 'water'
    if hits(stone, p, .5):
        return 'monument'
    if hits(road, p):
        return 'road'


def allowed(lamp):
    kind, x, z = lamp[:3]
    point = Point(x, z)
    # build_lamps projects lights onto facades (6 m) or onto kerbs.
    if not hits(lights, point, 12 if kind in ('pole', 'ped', 'ring') else 6.1):
        problem['untraced'] += 1
        return False
    for i in ([4, 6] if kind == 'span' else [] if kind in ('wall', 'line', 'cable') else [1]):
        p = Point(lamp[i:i+2])
        reason = obstacle(p)
        if reason == 'road':
            q = nearest_points(p, nearest(walk, p))[1]
            q = Point(round(q.x, 2), round(q.y, 2))
            if q.distance(p) <= 5 and not obstacle(q) and (i != 1 or hits(lights, q, 6)):
                lamp[i:i+2] = [q.x, q.y]
                problem['moved to kerb'] += 1
                continue
        if reason:
            problem[reason] += 1
            return False
        if hits(lawn, p) and i == 1 and not hits(lights, p, 1.2):
            problem['unsupported lawn'] += 1
            return False
    return True


file = data / 'streetscape.json'
old = file.read_text()
start = old.index('"lamps":') + len('"lamps":')
lamps, end = json.JSONDecoder().raw_decode(old, start)
kept = [l for l in lamps if allowed(l)]
located = index([Point(l[1:3]) for l in kept])
gaps = [p for p in map(Point, osm_lamps) if border.contains(p) and not hits(located, p, 6)]
print('OSM lamps over 6 m from a light:', len(gaps))
for p in gaps:
    q = nearest_points(p, nearest(walk, p))[1] if obstacle(p) == 'road' else p
    if hits(located, q, 1.2):
        print('already modelled at kerb', p, q)
        continue
    print('unmatched', p, obstacle(p), 'nearest', q, 'obstacle', obstacle(q))
    if not obstacle(q) and p.distance(q) < 5:
        lamp = ['pole', round(q.x, 2), round(q.y, 2), round(math.atan2(p.x-q.x, p.y-q.y), 3)]
        if allowed(lamp):
            kept.append(lamp)
            problem['added'] += 1
print(len(lamps), 'lamps ->', len(kept), problem)
if args.fix:
    file.write_text(old[:start] + compact(kept) + old[end:])
elif problem:
    raise SystemExit(1)
