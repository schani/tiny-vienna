import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';
import { roof } from '../heroes/palaceKit';
import { spot } from './arkaden/kit';
import { rears, top, type Rear } from './arkaden/block';
import { clearStamps, hash } from './palais-ephrussi/kit';
import { balconies, band, base, clad, CREAM, DARK, floor, INNER, PANEL, panels, relief, RIM, sash, SLAB, TILE, tiles } from './leopold-figl-hof/parts';
import { backs } from '../heroes/backs';
import * as survey from './leopold-figl-hof/survey';

/**
 * Leopold-Figl-Hof between Morzinplatz, Franz-Josefs-Kai, Salztorgasse and Gonzagagasse.
 * Plan and roof heights: Vienna's building model; terraces and lift houses also from the air photo and the laser scan.
 * Fronts: "Gonzagagasse 06" (camera fitted to the plan, storeys and axes measured in it), "Wien - Leopold-Figl-Hof", "Leopold-Figl-Hof (back side)",
 * "2022-10-19 Leopold-Figl-Hof Morzinplatz Gonzagagasse", "Leopold-Figl-Hof - inscription" and "Relief to victims of National Socialism Morzinplatz 4"
 * on Wikimedia Commons.
 */

/** corners: tower to Gonzagagasse and to the quay, joints with the wings, far corners */
const A: Pt2 = [306.88, -771.92];
const E: Pt2 = [331.77, -795.16];
const B: Pt2 = [300.26, -779.09];
const W: Pt2 = [298.47, -777.48];
const B2: Pt2 = [325.19, -802.53];
const W2: Pt2 = [326.85, -803.89];
const K: Pt2 = [250.98, -817.44];
const N: Pt2 = [290.84, -854.51];
const len = (a: Pt2, b: Pt2): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** top of the tiled corners of the tower, of the wings and of the terraces behind their parapets */
const TOWER = 37;
const WING = 27.95;
const PAVE = 'slab#c3beb0';
const METAL = 'seam#a3a8a6';
const HOUSE = '#d6cdb9';

const pair = (xs: number[], w: number) => (k: number): Win[] => xs.map((x) => ({ x, w, lo: floor(k) + 0.95, hi: floor(k) + 2.68 }));

/** front to Morzinplatz: tiled blocks left and right, recessed balconies, field of balconies standing out */
function square(q: Part, l: number): void {
  const [t, c] = [5.65, 9.57];
  for (const [a, b] of [[0, t], [l - t, l]]) clad(q, a, b, 0, 8, TOWER);
  for (const s of [0, 1]) {
    const [a, b] = s ? [l - c + 0.1, l - t] : [t, c - 0.1];
    const back = -1.45;
    for (let k = 0; k <= 9; k++) {
      const y = floor(k);
      if (k) { band(q, a, b, y); q.box(INNER, a, b, y - 0.13, y + 0.06, back, -0.02); } else q.box(INNER, a, b, y - 0.3, y + 0.02, back, 0);
      panels(q, a, b, y + 0.2, -0.05);
      { const v = y - (k ? 0.134 : 0.304); q.quad('#fff3da', [a, v, back], [b, v, back], [b, v, 0], [a, v, 0], 1.7); }
      if (k === 9) break;
      const door: Win = { x: s ? b - 1.15 : a + 1.15, w: 1.5, lo: y + 0.1, hi: y + 2.35 };
      const small: Win = { x: s ? a + 0.95 : b - 0.95, w: 0.75, lo: y + 0.95, hi: y + 2.35 };
      q.wall(INNER, a, b, y, floor(k + 1), [door, small].sort((u, v) => u.x - v.x), back, 0.12);
      q.pane(door, back - 0.1, '#c3c8c7', 2, 1, 0.08, '#46555a'); q.pane(small, back - 0.1, '#c3c8c7', 1, 1, 0.07, '#46555a');
    }
    // end wall of the field, then the cheek of the tiled block
    const [e, g, h] = s ? [a, 0, back] : [b, back, 0];
    q.quad(SLAB, [e, floor(0), g], [e, floor(0), h], [e, floor(9) + 1, h], [e, floor(9) + 1, g], 0.9);
    const [x, u, v] = s ? [b, 0, back] : [a, back, 0];
    q.quad(TILE, [x, floor(0), v], [x, floor(0), u], [x, floor(9), u], [x, floor(9), v], 0.86);
    q.detail(0.014, () => { for (let k = 0; k < 9; k++) for (let i = 1; i < 26; i++) { const y = floor(k) + i * 0.1165; const e = s ? x - 0.004 : x + 0.004; q.quad('#a98a7a', [e, y, v], [e, y, u], [e, y + 0.012, u], [e, y + 0.012, v], 0.86); } });
  }
  balconies(q, { x0: c, n: 4, pitch: 3.75, k0: 0, k1: 9, out: 1.5, back: -0.2, top: 0, seed: 3, relief: true });
  relief(q, c + 0.02, l - c + 0.05, floor(0) - 0.36, floor(0) + 1.05, 1.56);
  q.text('#d9d6cc', 'LEOPOLD FIGL-HOF', l - t / 2 + 0.12, floor(0) + 1.22, 0.3, 0.05, 0.05, 6.7, true);
  // glazed base, eight wide windows
  base(q, 0, l, [[0, 1.15], [4.95, 5.8], [9.5, 10.35], [13.2, 13.95], [16.75, 17.5], [20.25, 21.0], [23.8, 24.6], [28.15, 29.05], [32.85, l]],
    [{ kind: 'shop', sign: 'ROMVIC DESIGNS' }, { kind: 'shop' }, { kind: 'hall', sign: 'DERMACARE', board: '#22272b' }, { kind: 'hall' }, { kind: 'shop' }, { kind: 'hall' }, { kind: 'shop' }, { kind: 'shop' }], 5.35, 4);
  shelf(q, 0, l);
  q.detail(0.02, () => { q.box('#24406e', 1.2, 2.05, 4.78, 4.95, 0, 0.03); q.text('#eeeee8', 'MORZINPLATZ', 1.62, 4.83, 0.08, 0.031, 0.004); q.box('#3a3f42', 0.25, 0.9, 4.6, 5.05, 0, 0.05); });
}

/** steel channel that carries lamps and awnings over all shops */
function shelf(q: Part, x0: number, x1: number): void {
  q.box(DARK, x0, x1, 3.08, 3.26, 0, 0.14, true);
  q.detail(0.06, () => { for (let x = x0 + 0.6; x < x1; x += 3.86) q.box('#54595b', x - 0.03, x + 0.03, 3.0, 3.34, 0, 0.16); });
}

/** side of the tower with two axes of windows; `m` mirrors it towards the quay */
function side(q: Part, l: number, m: boolean): void {
  const xs = [2.05, 6.6].map((x) => (m ? l - x : x)).sort((a, b) => a - b);
  clad(q, 0, l, 0, 8, TOWER, pair(xs, 2.02), m ? [0.035, 0] : [0, 0.035]);
  for (let k = 0; k <= 8; k++) for (const w of pair(xs, 2.02)(k)) sash(q, w);
  const f = (a: number, b: number): Pt2 => (m ? [l - b, l - a] : [a, b]);
  const piers = [f(0, 0.75), f(3.3, 4.4), f(8.5, l)].sort((a, b) => a[0] - b[0]);
  base(q, 0, l, piers, m ? [{ kind: 'shop', sign: 'GMB' }, { kind: 'door' }] : [{ kind: 'door' }, { kind: 'shop', sign: 'RV', ink: '#c23a34' }], 5.45, 3);
  shelf(q, ...(m ? [0, l - 4.4] : [4.4, l]) as Pt2);
}

/** wing: tiled end pieces, storeys of balconies between, tiled parapet of the roof terrace */
function wing(q: Part, l: number, x0: number, n: number, x1: number, low: Parameters<typeof base>[4], o: { left?: number; right?: number; blank?: 'left' | 'right'; seed: number }): void {
  const pitch = (x1 - x0) / n;
  const wins = (a: number, b: number, on?: number) => (k: number): Win[] => (on ? pair([(a + b) / 2], on)(k) : []);
  clad(q, 0, x0, 0, 5, WING, wins(0, x0, o.left), [0.035, 0]);
  clad(q, x1, l, 0, 5, WING, wins(x1, l, o.right), [0, 0.035]);
  for (let k = 0; k < 6; k++) { for (const w of wins(0, x0, o.left)(k)) sash(q, w, -0.15, 3); for (const w of wins(x1, l, o.right)(k)) sash(q, w, -0.15, 3); }
  balconies(q, { x0: x0 + 0.18, n, pitch: (x1 - x0 - 0.36) / n, k0: 0, k1: 5, out: 1.0, back: -0.75, top: 0, seed: o.seed });
  tiles(q, x0, x1, floor(6) + 0.1, WING - 0.06);
  q.box(RIM, x0, x1, WING - 0.06, WING, -0.25, 0.06, true);
  const piers: Pt2[] = Array.from({ length: n + 1 }, (_, i): Pt2 => [x0 + i * pitch - 0.38, x0 + i * pitch + 0.38]);
  if (o.blank === 'right') piers[n] = [x1 - 0.38, l]; else piers.push([l - 0.62, l]);
  if (o.blank === 'left') piers[0] = [0, x0 + 0.38]; else piers.unshift([0, 0.62]);
  base(q, 0, l, piers, low, 5.5, 4);
  shelf(q, 0, l);
}

/** canopy over the shops with a parapet, walkable from the offices of the base */
function canopy(p: Part): void {
  const u = (a: Pt2, b: Pt2): Pt2 => { const d = len(a, b); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  /** where the lines through a and c along r and s meet */
  const meet = (a: Pt2, r: Pt2, c: Pt2, s: Pt2): Pt2 => { const k = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]); return [a[0] + r[0] * k, a[1] + r[1] * k]; };
  const D = 1.6;
  const [g, s, k] = [u(K, W), u(N, K), u(W2, N)];
  const side1 = u(W, B); const side2 = u(B2, W2);
  const t1 = spot(B, A, 3.5, 0); const t2 = spot(E, B2, len(E, B2) - 3.5, 0);
  const path: Pt2[] = [t2, meet(t2, side2, spot(W2, N, 0, D), k), meet(spot(W2, N, 0, D), k, spot(N, K, 0, D), s), meet(spot(N, K, 0, D), s, spot(K, W, 0, D), g), meet(spot(K, W, 0, D), g, t1, side1), t1];
  const inner: Pt2[] = [B, W, K, N, W2, B2];
  p.volume([...path, ...inner], 5.02, 5.28, '#aaa698', INNER);
  // underside
  for (let i = 0; i + 1 < path.length; i++) {
    const j = [B2, W2, N, K, W, B];
    const [a, b, c, d] = [path[i], path[i + 1], j[i + 1], j[i]];
    p.quad(INNER, [d[0], 5.02, d[1]], [c[0], 5.02, c[1]], [b[0], 5.02, b[1]], [a[0], 5.02, a[1]], 0.7);
    p.on(a, b, (q, l) => {
      q.box(RIM, 0, l, 5.2, 5.32, 0, 0.04); q.box(RIM, 0, l, 5.0, 5.05, -0.02, 0.03);
      panels(q, 0.04, l - 0.04, 5.42, 0.0, 0.74, PANEL);
    });
  }
}

/** set-back storey on the roof of a wing: ribbon of low windows along the terrace */
function attic(q: Part, l: number, from: number, to: number): void {
  const wins: Win[] = [];
  for (let x = from + 1.4; x < to - 1; x += 1.93) if (Math.round((x - from) / 1.93) % 5) wins.push({ x, w: 1.5, lo: 28.35, hi: 29.75 });
  q.wall(HOUSE, 0, l, 27, 30.25, wins, 0.03, 0.12);
  for (const w of wins) { q.pane(w, -0.07, '#c3c8c7', 2, 1, 0.07, '#46555a'); }
  q.box(SLAB, 0, l, 30.1, 30.42, 0, 0.35, true);
}

/** lift house with a thin roof standing out on all sides */
function lift(p: Part, ring: Pt2[], y: number): void {
  const c = ring.reduce((s, v): Pt2 => [s[0] + v[0] / ring.length, s[1] + v[1] / ring.length], [0, 0]);
  const wide = ring.map(([x, z]): Pt2 => { const d = Math.hypot(x - c[0], z - c[1]); return [c[0] + (x - c[0]) * (1 + 0.45 / d), c[1] + (z - c[1]) * (1 + 0.45 / d)]; });
  p.volume(ring, 36, y - 0.25, METAL, HOUSE);
  p.volume(wide, y - 0.25, y, METAL, SLAB);
  for (const r of [wide, [...wide].reverse()]) for (let i = 1; i + 1 < r.length; i++) p.tri('#d9cfbb', [r[0][0], y - 0.25, r[0][1]], [r[i][0], y - 0.25, r[i][1]], [r[i + 1][0], y - 0.25, r[i + 1][1]]);
}

function terraces(p: Part): void {
  const ry = Math.atan2(A[1] - E[1], E[0] - A[0]);
  // lower terraces of the tower behind the parapets
  p.volume([[312.95, -799.03], [304.47, -791.15], [302.55, -792.6], [297.21, -787.58], [298.57, -785.56], [296.32, -783.35], A, [313.97, -778.35], [324.94, -788.58], E, [321.48, -806.68], [318.88, -804.62], [316.92, -806.09], [311.56, -801.11]].map(([x, z], i): Pt2 => (i >= 6 && i <= 9 ? [x + (315 - x) * 0.008, z + (-792 - z) * 0.008] : [x, z])), 35.9, 36.1, PAVE, null);
  // upper block with the big roof garden, its front stands behind the field of balconies
  const [c, d] = [spot(A, E, 9.6, -0.3), spot(A, E, 24.5, -0.3)];
  const garden: Pt2[] = [[322.49, -800.84], [315.93, -794.6], [312.95, -799.03], [304.47, -791.15], [308.73, -787.95], [302.13, -781.74], [306.61, -776.81], [311.41, -781.02], c, d, [322.47, -791.35], [327.19, -795.84]];
  p.volume(garden, 36.1, 39.42, PAVE, HOUSE);
  garden.forEach((a, i) => { const b = garden[(i + 1) % garden.length]; if (i === 8) return; p.on(b, a, (q, l) => { q.box(HOUSE, 0, l, 39.3, 39.92, -0.18, 0, true); q.box(RIM, -0.03, l + 0.03, 39.92, 39.98, -0.22, 0.04, true); if (l > 3 && i !== 2) for (let x = 1.4; x < l - 1; x += 2.6) { q.pane({ x, w: 1.5, lo: 36.2, hi: 38.5 }, 0.02, '#c3c8c7', 2, 1, 0.07, '#46555a'); } }); });
  lift(p, [[302.55, -792.6], [297.21, -787.58], [301.52, -781.16], [308.73, -787.95]], 42.0);
  lift(p, [[316.92, -806.09], [311.56, -801.11], [315.93, -794.6], [323.13, -801.44]], 42.05);
  // chimney heads and vents on the lift houses, as in the air photo
  for (const [x, z, y] of [[302.2, -787.6, 42], [304.6, -785.6, 42], [314.2, -799.6, 42.05], [318.3, -800.6, 42.05], [316.4, -802.8, 42.05]] as V3[]) { const [a, b, h] = [x, z, y]; p.chimney(a, b, h - 0.1, h + 0.7, 1.2, 0.8, ry, '#b9b0a0'); p.lathe('metal#a9adad', [[0.2, h + 0.7], [0.2, h + 1.3], [0.32, h + 1.34], [0.3, h + 1.42], [0, h + 1.6]], a, b, 10); }
  // garden: bushes in troughs along the rim, one bed in the middle, tables under parasols on the lower terrace
  const bush = (x: number, z: number, y: number, r: number): void => { p.box('#8d8579', x - r * 0.7, x + r * 0.7, y, y + 0.45, z - r * 0.7, z + r * 0.7, true); for (let i = 0; i < 6; i++) { const a = i * 1.05 + x; p.ball(['#4c6a35', '#5d7a3c', '#6d8446'][i % 3], [x + Math.cos(a) * r * 0.45, y + 0.7 + r * 0.5 * hash(i, x), z + Math.sin(a) * r * 0.45], r * (0.45 + 0.25 * hash(x, i)), 7); } };
  for (let s = 1.2; s < 14; s += 1.55) { const [x, z] = spot(c, d, s, -0.75); bush(x, z, 39.42, 0.55 + 0.3 * hash(s, 2)); }
  for (const [x, z, r] of [[314.0, -791.0, 0.9], [315.1, -790.2, 1.0], [314.6, -789.2, 0.8], [306.0, -793.0 + 2.5, 0.6], [309.5, -782.6, 0.8], [308.2, -783.7, 0.9], [319.4, -793.6, 0.6], [321.2, -793.0, 0.7]]) bush(x, z, 39.42, r);
  for (const [x, z] of [[310.9, -779.6], [309.4, -778.2]]) p.parasol(x, z, 36.1, 2.6, 2.6, ry, '#e9e6dc');
  for (const s of [2, 3.4, 5, 7.6]) { const [x, z] = spot(A, [313.97, -778.35], s, -0.8); bush(x, z, 36.1, 0.5); }
  for (const s of [1.5, 3, 5.5, 8]) { const [x, z] = spot([324.94, -788.58], E, s, -0.8); bush(x, z, 36.1, 0.55); }
  // dark timber pergola over the terrace towards Gonzagagasse
  p.on([296.32, -783.35], A, (q) => {
    for (const x of [4.2, 6.7, 9.2]) for (const z of [-0.5, -2.6]) q.box('#3d322b', x - 0.06, x + 0.06, 36.1, 38.05, z - 0.06, z + 0.06, true);
    for (const z of [-0.5, -2.6]) q.box('#3d322b', 3.9, 9.6, 38.05, 38.2, z - 0.05, z + 0.05, true);
    for (let x = 4; x < 9.6; x += 0.62) q.box('#3d322b', x - 0.03, x + 0.03, 38.2, 38.34, -3.0, 0.1, true);
  });
}

/** distance from the street side of a wall line, inwards */
const inward = (c: Pt2, a: Pt2, b: Pt2): number => ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1])) / len(a, b);

function roofs(p: Part): void {
  const high = (f: V3[]) => top(f) > 6;
  const strip = (f: V3[]) => top(f) < 29.2 && f.every((v) => [[K, W], [N, K], [W2, N]].some(([a, b]) => inward([v[0], v[1]], a as Pt2, b as Pt2) < 3.4));
  const hall = survey.FACES.filter((f) => !high(f));
  roof(p, hall, 4, '#8b8a80', '#8b8a80', INNER);
  roof(p, survey.FACES.filter((f) => high(f) && top(f) < 36 && !strip(f)), 26.9, METAL, METAL, HOUSE);
  // terraces of the wings between the tiled parapet and the set-back storey
  p.volume([W, K, N, W2, [322.59, -807.56], [290.69, -852.22], [253.33, -817.52], [295.28, -782.34], [296.32, -783.35], B], 26.9, 27.02, PAVE, null);
  p.on([253.33, -817.52], [295.28, -782.34], (q, l) => attic(q, l, 0.5, l - 0.5));
  p.on([290.69, -852.22], [253.33, -817.52], (q, l) => attic(q, l, 0.5, l - 0.5));
  p.on([322.59, -807.56], [290.69, -852.22], (q, l) => attic(q, l, 0.5, l - 0.5));
  // hall in the court: concrete beams from side to side and domed roof lights between them
  for (const [a, b, y] of [[[274.44, -813.07], [293.68, -830.5], 4.6], [[281.44, -807.16], [298.63, -823.44], 4.66], [[288.74, -802.89], [302.78, -815.63], 4.92], [[294.32, -796.67], [308.33, -809.53], 5.2]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q, l) => { q.box('#b9b5a8', 0, l, y - 0.4, y + 0.28, -0.4, 0.4, true); for (let s = 3.2; s < l - 2; s += 5.6) for (const z of [2.6, -2.9]) { q.box('#aeb1ad', s - 0.7, s + 0.7, y - 0.2, y + 0.2, z - 0.7, z + 0.7, true); q.curve(() => q.ball('glass#8fa3a6', [s, y + 0.18, z], [0.6, 0.28, 0.6], 10)); } });
  // vents along the roofs of the wings
  for (const [a, b] of [[K, W], [W2, N], [N, K]] as Array<[Pt2, Pt2]>) for (let s = 7; s < len(a, b) - 6; s += 7.4) { const [x, z] = spot(a, b, s, -4.6 - 1.2 * hash(s, a[0])); const y = 30.9; p.chimney(x, z, y - 0.9, y + 0.55, 1.1, 0.6, Math.atan2(a[1] - b[1], b[0] - a[0]), '#c2b9a7'); p.lathe('metal#b4b8b8', [[0.13, y + 0.5], [0.13, y + 1.5], [0.24, y + 1.53], [0.05, y + 1.8], [0, y + 1.82]], x, z, 8); }
}

const COURT: Rear[] = [
  [269.29, -817.79, 277.09, -825.57, 27.84, 1], [277.09, -825.57, 278.23, -824.68, 32.4, 0], [278.23, -824.68, 281.61, -828.06, 32.4, 1], [281.61, -828.06, 281.0, -828.99, 32.4, 0],
  [281.0, -828.99, 289.05, -836.31, 27.8, 1], [289.05, -836.31, 290.87, -833.75, 32.3, 0], [290.87, -833.75, 291.26, -833.95, 32.3, 0], [291.26, -833.95, 300.77, -820.39, 28.81, 1],
  [300.77, -820.39, 299.92, -819.52, 32.36, 0], [299.92, -819.52, 302.78, -815.63, 32.36, 1], [302.78, -815.63, 303.67, -816.07, 32.36, 0], [303.67, -816.07, 313.23, -802.66, 28.91, 1],
  [313.23, -802.66, 311.56, -801.11, 36.05, 0], [311.56, -801.11, 312.95, -799.03, 36.05, 0], [312.95, -799.03, 304.47, -791.15, 36.05, 1], [304.47, -791.15, 302.55, -792.6, 36.05, 0], [302.55, -792.6, 301.03, -791.17, 36.05, 0],
  [301.03, -791.17, 288.21, -801.67, 28.66, 1], [288.21, -801.67, 288.74, -802.89, 32.4, 0], [288.74, -802.89, 285.08, -805.82, 32.4, 1], [285.08, -805.82, 284.06, -804.95, 32.4, 0],
  [284.06, -804.95, 269.29, -817.79, 28.04, 1],
];

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'leopold-figl-hof';
  const p = new Part();
  p.on(A, E, square);
  p.on(B, A, (q, l) => side(q, l, false));
  p.on(E, B2, (q, l) => side(q, l, true));
  // narrow faces where the tower stands in front of the wings
  for (const [a, b] of [[W, B], [B2, W2]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => {
    const wins = pair([l / 2 + (a === W ? 0.05 : -0.05)], 1.12);
    clad(q, 0, l, 0, 5, WING, wins, [a === W ? 0.035 : 0, a === W ? 0 : 0.035]);
    for (let k = 0; k < 6; k++) for (const w of wins(k)) sash(q, w, -0.15, 1);
    q.box(CREAM, 0, l, 0.2, 8.32, -0.3, 0); q.box(CREAM, 0, l, 8.32, floor(0), -0.05, 0.05);
  });
  // tower above the roofs of the wings
  for (const [a, b, m] of [[[296.32, -783.35], B, false], [B2, [321.48, -806.68], true]] as Array<[Pt2, Pt2, boolean]>) p.on(a, b, (q, l) => {
    const x = m ? 2.1 : l - 2.1;
    clad(q, 0, l, 6, 8, TOWER, (k) => (k > 6 ? pair([x], 2.02)(k) : []));
    for (const k of [7, 8]) for (const w of pair([x], 2.02)(k)) sash(q, w);
  });
  for (const [a, b, y] of [[[301.03, -791.17], [297.21, -787.58], 36.05], [[297.21, -787.58], [298.57, -785.56], 36.05], [[298.57, -785.56], [296.32, -783.35], TOWER], [[321.48, -806.68], [318.88, -804.62], TOWER], [[318.88, -804.62], [316.92, -806.09], 36.05], [[316.92, -806.09], [313.23, -802.66], 36.05]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q, l) => q.flat(HOUSE, 0, l, 26.5, y, 0));
  // Gonzagagasse, with the way into the underground car park next to the tower
  const g = len(K, W);
  p.on(K, W, (q, l) => {
    const S = { kind: 'hall' as const, sign: 'POLTRONA FRAU', board: '#33302c' };
    wing(q, l, 4.2, 14, g - 3.83, [S, S, { ...S, kind: 'shop' }, S, { kind: 'shop' }, { kind: 'door' }, { kind: 'shop' }, { kind: 'shop' }, { kind: 'hall' }, { kind: 'door' }, { kind: 'shop' }, { kind: 'gate' }, { kind: 'gate', sign: 'PARKHAUS AM KAI', ink: '#f0f0ea' }, { kind: 'gate', sign: 'P', ink: '#f0f0ea' }, { kind: 'wall' }], { blank: 'right', seed: 1 });
  });
  p.on(N, K, (q, l) => {
    const S = { kind: 'hall' as const, sign: 'POLTRONA FRAU', board: '#33302c' };
    const Z = { kind: 'shop' as const, sign: "ZIYA'S", board: '#d9d4c6', ink: '#2b2b2b' };
    wing(q, l, 4.2, 12, l - 4.2, [{ kind: 'shop' }, { kind: 'shop' }, { kind: 'hall' }, { kind: 'shop' }, { kind: 'hall' }, Z, Z, Z, { kind: 'door' }, { kind: 'door' }, S, S, S, S], { left: 2.1, right: 2.1, seed: 2 });
  });
  p.on(W2, N, (q, l) => wing(q, l, 3.83, 14, l - 4.2, [{ kind: 'shop', sign: 'VIETNAM DINER', board: '#23272a' }, { kind: 'shop' }, { kind: 'shop', sign: 'REPAIR', ink: '#d2483d' }, { kind: 'door' }, { kind: 'shop' }, { kind: 'hall' }, { kind: 'shop' }, { kind: 'shop' }, { kind: 'door' }, { kind: 'hall' }, { kind: 'shop' }, { kind: 'shop' }, { kind: 'hall' }, { kind: 'shop' }, { kind: 'shop' }], { blank: 'left', seed: 4 }));
  canopy(p);
  rears(p, COURT, [[5.9, 7.7], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k): Pt2 => [floor(k) + 0.9, floor(k) + 2.35])], HOUSE, SLAB, '#b9bdbb', 2.6);
  roofs(p);
  terraces(p);
  group.add(...backs(meshes(p, data, 'context-2813'), 1));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
