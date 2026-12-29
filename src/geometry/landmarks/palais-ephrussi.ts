import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, offset, Part } from '../heroes/iconicKit';
import { C, clearStamps } from './palais-ephrussi/kit';
import { roofs } from './palais-ephrussi/roofs';
import { belt, first, ground, ledge, mainCornice, mainStorey, portal, SPRING, top, Y, type Opening } from './palais-ephrussi/storeys';
import { crown, lower, plain, upper } from './palais-ephrussi/towers';

/**
 * Palais Ephrussi, Theophil Hansen, 1872-73, on the corner of the Ring and the Schottengasse.
 * Plan, eaves and roof planes: Vienna's building model and laser survey; coverings, chimneys and terrace: its orthophoto (data.wien.gv.at);
 * storeys and members: photographs on Wikimedia Commons, and a negative of about 1915 in the Library of Congress, listed with their authors in reference/landmarks/palais-ephrussi/meta.json.
 *
 * Drawn in its own frame: x along the Ring from the corner tower to the west one, z out to the Ring, so that the Schottengasse front lies in the plane x = 0.
 */
const CORNER: Pt2 = [-559.7, -837.06];
const WEST: Pt2 = [-589.24, -816.74];
/** widths: tower on the Ring, middle, west tower; depth of the corner tower; end of the house in the Schottengasse; the middles stand back a little */
const [A, B, W, D, END, BACK] = [7, 28.95, 35.85, 8.25, 30.13, 0.34];

/** middle part of a front: seven bays between two towers, or between a tower and the neighbour */
function middle(p: Part, x0: number, x1: number, gate: boolean, towers: [boolean, boolean]): number[] {
  const step = (x1 - x0) / 7;
  const xs = Array.from({ length: 7 }, (_, i) => x0 + (i + 0.5) * step);
  const lines = Array.from({ length: 8 }, (_, i) => x0 + i * step);
  const shop = (x: number, kind: Opening['kind'] = 'shop'): Opening => ({ x, r: 0.92, ys: SPRING, kind });
  if (gate) {
    // four columns before three arches, the middle one wide
    const c = xs[3];
    const arches: Opening[] = [{ x: xs[2], r: 0.86, ys: 3.93, kind: 'door' }, { x: c, r: 1.32, ys: 3.62, kind: 'gate' }, { x: xs[4], r: 0.86, ys: 3.93, kind: 'door' }];
    ground(p, x0, x1, { arches: [shop(xs[0]), shop(xs[1]), ...arches, shop(xs[5]), shop(xs[6])], smooth: [[c - 4.92, c + 4.92]], seed: 1 });
    portal(p, [c - 4.52, c - 1.8, c + 1.8, c + 4.52], arches);
  } else ground(p, x0, x1, { arches: xs.map((x, i) => shop(x, i === 4 ? 'door' : 'shop')), seed: 0, sign: 'BANK AUSTRIA' });
  first(p, x0, x1, xs, 1.2, 0.87, 0);
  // the pilasters at the ends stand half behind the towers
  const pils = lines.map((x, i) => (i === 0 ? x + (towers[0] ? 0.2 : 0.0) : i === 7 ? x - (towers[1] ? 0.2 : 0) : x));
  mainStorey(p, x0, x1, pils, xs, 1.17, 1.0, 0.84, 0);
  const figs = lines.filter((_, i) => (i > 0 || !towers[0]) && (i < 7 || !towers[1]));
  const stops = [x0 + (towers[0] ? 0.62 : 0.3), ...figs.filter((x) => x > x0 + 0.1 && x < x1 - 0.1).flatMap((x) => [x - 0.27, x + 0.27]), x1 - (towers[1] ? 0.62 : 0.3)];
  top(p, x0, x1, figs, xs, Array.from({ length: stops.length / 2 }, (_, i): Pt2 => [stops[i * 2], stops[i * 2 + 1]]));
  return figs;
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  // the Ring
  lower(p, A, 0, '');
  upper(p, A);
  const mid = new Part();
  middle(mid, A, B, true, [true, true]);
  p.add(mid, 0, 0, -BACK);
  for (const f of [lower, upper] as const) { const q = new Part(); f(q, W - B, 1, ''); p.add(q, B, 0, 0); }
  // the Schottengasse, from the neighbour to the corner
  let figs: number[] = [];
  p.on([0, -END], [0, 0], (q) => {
    const m = new Part();
    figs = middle(m, 0, END - D, false, [false, true]).map((x) => END - x);
    q.add(m, 0, 0, -BACK);
    for (const f of [lower, upper] as const) { const t = new Part(); f(t, D, 1, 'BANK AUSTRIA'); q.add(t, END - D, 0, 0); }
  });
  // ledge, belt and cornice run along both fronts and step out round the towers
  const street: Pt2[] = [[BACK, -END - 0.34], [BACK, -D], [0, -D], [0, 0], [A, 0], [A, -BACK], [B, -BACK], [B, 0], [W, 0], [W, -5]];
  const wall = (d: number): Pt2[] => offset(street, d, false);
  ledge(p, street.slice(0, 2));
  // the ledge stops at the portals, whose balconies take its place
  const c = [A / 2, (A + B) / 2, (B + W) / 2, D / 2];
  ledge(p, [[0, -D], [0, -c[3] - 2.06]]);
  ledge(p, [[0, -c[3] + 2.06], [0, 0], [c[0] - 2.06, 0]]);
  ledge(p, [[c[0] + 2.06, 0], [A, 0], [A, -BACK], [c[1] - 4.92, -BACK]]);
  ledge(p, [[c[1] + 4.92, -BACK], [B, -BACK], [B, 0], [c[2] - 2.06, 0]]);
  ledge(p, [[c[2] + 2.06, 0], [W, 0], [W, -5]]);
  belt(p, wall(0.06));
  mainCornice(p, wall(0.0));
  cheeks(p);
  // the towers where they rise over the roofs, their cornices and hipped roofs
  p.on([A, 0], [A, -D], (q, l) => plain(q, l, 24.6, true, true));
  p.on([A, -D], [0, -D], (q, l) => plain(q, l, 24.6, true, true));
  p.on([B, -8.6], [B, 0], (q, l) => plain(q, l, 24.6, true, true));
  p.on([W, 0], [W, -8.6], (q, l) => plain(q, l, Y.main1, true, true));
  p.on([W, -8.6], [B, -8.6], (q, l) => plain(q, l, 24.6, true, true));
  crown(p, [[0, -D], [0, 0], [A, 0], [A, -D]], [[3.51, -4.78], [3.51, -3.52], 30.13]);
  crown(p, [[B, -8.6], [B, 0], [W, 0], [W, -8.6]], [[32.4, -5.5], [32.4, -3.4], 30.05]);
  lanterns(p);
  roofs(p, figs.sort((a, b) => a - b).concat(D - 0.1).sort((a, b) => a - b));
  // firewalls to the neighbours
  for (const [a, b, y] of [[[33.33, -8.6], [33.43, -15.6], 28], [[33.43, -15.6], [35.6, -15.6], 27.9], [[35.6, -15.6], [35.76, -27.6], 27.9], [[35.76, -27.6], [30.85, -27.6], 27.9], [[30.85, -27.6], [30.85, -30.13], 28.6], [[30.85, -30.13], [BACK, -30.13], 25.2]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q, l) => q.wall(C.plaster, 0, l, -1, y, [], 0, 0));

  const root = new Part();
  root.add(p, CORNER[0], 0, CORNER[1], Math.atan2(CORNER[1] - WEST[1], WEST[0] - CORNER[0]));
  const group = new THREE.Group();
  group.name = 'palais-ephrussi';
  group.add(...meshes(root, data));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

/** narrow side faces where the towers stand before the middles, and the free ends of both fronts */
function cheeks(p: Part): void {
  const levels: Array<[string, number, number]> = [[C.low, -1, Y.ledge0], [C.rough, Y.ledge0, Y.belt0], [C.cream, Y.belt0, Y.main1], [C.cream, Y.main1, 24.7]];
  for (const [m, a, b] of levels) for (const [u, v] of [[[A, 0], [A, -0.7]], [[B, -0.7], [B, 0]], [[0.7, -D], [0, -D]], [[W, 0], [W, -8.6]], [[0.9, -END], [BACK, -END]]] as Array<[Pt2, Pt2]>) p.on(u, v, (q, l) => q.flat(m, 0, l, a, b, -0.02));
}

/** small pyramid lights on the hipped roofs, chimneys beside the west one */
function lanterns(p: Part): void {
  for (const [x, t] of [[5, 5.4], [31.2, 5.2]]) {
    const [r, y, h] = [0.85, 29.55, 30.7];
    const o: Pt2[] = [[x - r, -t + r], [x + r, -t + r], [x + r, -t - r], [x - r, -t - r]];
    o.forEach((a, i) => { const b = o[(i + 1) % 4]; p.quad('#7f8c90', [a[0], 29.2, a[1]], [b[0], 29.2, b[1]], [b[0], y + 0.12, b[1]], [a[0], y + 0.12, a[1]]); p.tri(i % 2 ? 'glass#46585e' : 'warm#46585e', [a[0], y + 0.12, a[1]], [b[0], y + 0.12, b[1]], [x, h, -t]); p.limb('#8b999b', [a[0], y + 0.14, a[1]], [x, h + 0.02, -t], 0.035, 0.035, 4); });
  }
  for (const x of [30.6, 33.8]) p.box('#d9d8d2', x - 0.95, x + 0.95, 29.3, 30.0, -8.1, -7.6, true);
}
