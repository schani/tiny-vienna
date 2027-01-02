"""Audit approaches to the Ring landmarks against the Vienna DOM and orthophoto.

Run from the checkout with the roof survey tiles installed:
python -I scripts/check_forecourts.py --out /tmp/forecourts

Read differences.tsv (metres, model minus survey) alongside each image:
orthophoto | laser above pavement | landmark above pavement | flagged samples.
These are candidates. Vehicles, trees, site huts and canopies can mask paving.
The model includes only the landmark, excluding separately streamed sculpture.
A 2015 laser return and the 2025 image need not show the same object.
"""
import argparse
import csv
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from build_roofs import to_local
from roof_survey import Survey

# Centre in world metres, azimuth of the facade in x,z, width and depth.
sites=[
 ('neueBurg','Ramps',-395.85,55,-41.8,88,44),
 ('parlament','Drive',-790.9,-208.7,-78.7,138,48),
 ('burgtheater','Apron',-667.5,-473.6,-79,88,34),
 ('justizpalast','Main',-908.1,-70.9,47.7,66,22),
 ('khm','Drive',-636.4,230,-41.7,68,31),
 ('nhm','Drive',-730.7,123.2,-41.7,68,31),
 ('universitaet','Main',-669,-768,-78.8,89,27),
 ('boerse','Ring',-273.3,-1037.8,-34.5,100,18),
 ('boerse','Rear',-215.9,-953.8,-34.5,100,18),
 ('rathaus','Steps',-866,-513,-78.9,107,29),
 ('staatsoper','Ring',-89,373,18.4,88,22),
 ('albertina','Terrace',-149.4,169.7,39.1,119,78)]

RES = 0.25
LIMIT = 0.5


def measure(folder, survey, site):
    name, _, x, z, angle, w, d = site
    meta = json.loads((folder / (name + '.json')).read_text())
    c, s = np.cos(np.radians(angle)), np.sin(np.radians(angle))
    u, v = np.meshgrid(np.arange(-w/2, w/2, RES), np.arange(-d/2, d/2, RES))
    X, Z = x + c*u - s*v, z + s*u + c*v
    xy = [(Z-meta['z']) / meta['res']-.5, (X-meta['x']) / meta['res']-.5]

    def grid(ext):
        a = np.fromfile(folder / (name + ext), 'f').reshape(meta['n'], meta['n'])
        if ext == '.f32':
            np.maximum(a, 0, out=a)
        return nd.map_coordinates(a, xy, order=1, cval=np.nan)

    # DATUM in build_terrain.py is 17 m over Wiener Null. Game paving is
    # drawn 20 cm above terrain. The DGM itself includes some of the drives.
    laser = survey.surface(X, Z) - (grid('.street') + meta['datum'] + 17 - .2)
    return X, Z, grid('.f32'), laser, survey.photo(X, Z).astype('u1')


def compare(site, data, folder):
    name, where, *_ = site
    X, Z, model, laser, photo = data
    marked = photo.copy()
    rows = []
    # Exclude the roofs and street beyond the approach. Include ground-level
    # triangles beside the drive so a missing outside edge can also be found.
    usable = (model < 8.5) & (laser > -.7) & (laser < 8.5)
    near = nd.maximum_filter((model > .15) & (model < 8.5), size=17)

    def record(kind, mask, delta, sign):
        flagged = mask & (sign * delta > LIMIT)
        groups, _ = nd.label(nd.binary_closing(flagged, iterations=2))
        for k, box in enumerate(nd.find_objects(groups), 1):
            cells = (groups[box] == k) & flagged[box]
            # Six independent DOM cells for height, two metres of continuous
            # edge for plan. Tiny isolated hits are commonly lamps or posts.
            if cells.sum() < (24 if kind == 'height' else 8):
                continue
            def middle(a):
                return round(float(np.median(a[box][cells])), 2)
            marked[box][cells] = (255, 100, 30) if sign > 0 else (15, 220, 255)
            j, i = box
            rows.append([middle(delta), name, where, kind, middle(X), middle(Z),
                         (i.stop-i.start)*RES, (j.stop-j.start)*RES,
                         middle(model), middle(laser), int(cells.sum())])

    # Allow a quarter metre of registration error on either side of a riser.
    for sign, filt in [(1, nd.maximum_filter), (-1, nd.minimum_filter)]:
        gap = model - filt(laser, size=3)
        record('height', usable & near & (sign * gap > LIMIT), model-laser, sign)

    # Match edges at a common contour along the facade and across it. Demand
    # the same crossing direction and reciprocal nearest neighbours, so two
    # successive risers do not both match the same edge.
    for axis in (0, 1):
        a, b = [nd.median_filter(t, size=3) > .7 for t in (model, laser)]
        for direction in (-1, 1):
            def edges(grid):
                diff = np.diff(grid.astype('i1'), axis=axis, prepend=0)
                return np.swapaxes((diff == direction) & nd.minimum_filter(usable, 3), 0, axis)
            shift = np.zeros_like(model)
            for line, (m, l) in enumerate(zip(edges(a).T, edges(b).T)):
                mi, li = np.flatnonzero(m), np.flatnonzero(l)
                if not len(mi) or not len(li):
                    continue
                distance = np.abs(mi[:, None] - li)
                for i, j in enumerate(distance.argmin(1)):
                    if distance[:, j].argmin() == i and distance[i, j] * RES <= 6:
                        shift.swapaxes(0, axis)[mi[i], line] = (mi[i] - li[j]) * RES
            for sign in (-1, 1):
                record(('depth', 'along')[axis], usable, shift, sign)

    def colour(y):
        palette = np.array([[24, 17, 47], [47, 98, 186], [45, 211, 184],
                            [255, 218, 85], [229, 65, 22], [99, 24, 22]])
        h = np.nan_to_num(y)
        out = np.stack([np.interp(h, [0, 1, 2, 3, 5, 8], ch) for ch in palette.T], -1)
        out[(h > 8.5) | ~np.isfinite(y)] = 55
        return out.astype('u1')

    sheet = np.hstack([photo, colour(laser), colour(model), marked])
    Image.fromarray(sheet).save(folder / f'{name}-{where}.png')
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--models', type=Path)
    parser.add_argument('--reuse', action='store_true', help='use an existing model raster cache')
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    models = (args.models or args.out / 'models').resolve()
    if not args.reuse:
        for name in dict.fromkeys(t[0] for t in sites):
            subprocess.run(['node', HERE / 'forecourt_model.mjs', models, name],
                           cwd=HERE.parent, check=True)
    survey = Survey(to_local)
    rows = []
    for site in sites:
        found = compare(site, measure(models, survey, site), args.out)
        print(*site[:2], len(found), 'candidates')
        rows.extend(found)
    with (args.out / 'differences.tsv').open('w', newline='') as f:
        output = csv.writer(f, delimiter='\t')
        output.writerow('delta_m site approach axis x z width_m depth_m model_m laser_m samples'.split())
        output.writerows(sorted(rows, key=lambda r: -abs(r[0])))


if __name__ == '__main__':
    main()
