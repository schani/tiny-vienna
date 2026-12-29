import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { court, roofAt } from '../heroes/palaceKit';
import { rosette } from '../heroes/ringOrnament';
import { lid as cover } from './arkaden/block';
import { arches, balcony, belt, cornice, niche, quoins, row, shield, type Bay } from './arkaden/house';
import { joints, spot } from './arkaden/kit';
import { CREAM, GOLD, groin, lantern, OLIVE, paving, pier, walk, type Pier, type Stone } from './arkaden/passage';
import { bracket, clearStamps, stamp } from './palais-ephrussi/kit';
import { A, B, C, COURTS, D, D2, EBENDORFER4, inRing, RIM } from './rathausplatz-2-4/block';
import { backs } from '../heroes/backs';
import { EAST, FACES, SOUTH } from './rathausplatz-2-4/plan';

/**
 * Arcade houses Rathausplatz 2-4 with their long sides in Felderstraße, Grillparzerstraße and Ebendorferstraße.
 * Piers, walls, projections, eaves and ridges: city survey and building model of the City of Vienna (data.wien.gv.at). Fronts after
 * "Rathausplatz 3-4 - 1", "Rathausplatz 03", "Wien 01 Felderstraße a", "Wien 01 Ebendorferstraße a", the vaults after
 * "FelderstraßeWien 01" and "02", all on Wikimedia Commons; heights measured in them against the plan.
 * No photograph shows Grillparzerstraße or the north end of Ebendorferstraße: there the storeys of No. 4 are carried on.
 */
const SPRING = 5.07;
const DEEP = 1.0;
const LIFT = 0.62;

/** colours of the three houses */
const W2 = { wall: '#e8e4d9', trim: '#f0ede4', rough: '#dcd8cc', frame: '#5a4e42' } as const;
const W3 = { wall: '#c4a670', trim: '#b8a582', rough: '#9c8d76', low: '#a99a7e', sash: '#d9d6cb', sheet: '#6d8478' } as const;
const W4 = { wall: '#e7e2d6', trim: '#ded8ca', rough: '#b8ac9b', low: '#cabfae', gold: '#c9a75e', sash: '#dedbd2' } as const;
const STONE2: Stone = { rough: '#d6d0c2', smooth: '#e2dccd', trim: '#e6e0d1', wood: '#3d342c' };
const STONE3: Stone = { rough: '#aa9c84', smooth: '#cdbd9b', trim: '#cfc0a0', wood: '#4a3a2c' };
const STONE4: Stone = { rough: '#b9ae9e', smooth: '#d2c9b9', trim: '#d5ccbd', wood: '#4b3b2e' };

const south = (p: Part, x0: number, x1: number, d: number, draw: (q: Part, l: number) => void) => p.on(spot(A, B, x0, -d), spot(A, B, x1, -d), draw);
const east = (p: Part, x0: number, x1: number, d: number, draw: (q: Part, l: number) => void) => p.on(spot(B, C, x0, -d), spot(B, C, x1, -d), draw);
const west = (p: Part, x0: number, x1: number, d: number, draw: (q: Part, l: number) => void) => p.on(spot(D2, A, x0, -d), spot(D2, A, x1, -d), draw);
const north = (p: Part, x0: number, x1: number, d: number, draw: (q: Part, l: number) => void) => p.on(spot(C, D, x0, -d), spot(C, D, x1, -d), draw);

/** openings between the piers from i to k, seen from x0 */
const openings = (piers: Pier[], i: number, k: number, x0: number, lift: number[] = []) => piers.slice(i, k).map((a, j) => { const b = piers[i + j + 1]; return { x: (a.x1 + b.x0) / 2 - x0, r: (b.x0 - a.x1) / 2, up: lift.includes(i + j) ? LIFT : 0 }; });

/** No. 2, rebuilt by Erich Boltenstern: plain white grid over the old arcade */
function plain(p: Part, l: number, xs: number[], o: { corner?: boolean; from?: number } = {}): void {
  const bays: Bay[] = xs.map((x) => ({ x, w: 1.38 }));
  const w = (y0: number, y1: number, lo: number, hi: number, k = 0): void => {
    const wins = bays.map((b) => ({ x: b.x, w: 1.42, lo, hi }));
    p.wall(W2.wall, 0, l, y0, y1, wins, 0, 0.34);
    wins.forEach((v) => {
      p.pane(v, -0.3, W2.frame, 1, 0, 0.07, '#4a5a63');
      p.box(W2.trim, v.x - 0.78, v.x + 0.78, lo - 0.07, lo, -0.05, 0.09);
      p.detail(0.05, () => { for (const s of [-1, 1]) p.box(W2.trim, v.x + s * 0.755 - 0.045, v.x + s * 0.755 + 0.045, lo, hi + 0.09, 0, 0.05); p.box(W2.trim, v.x - 0.8, v.x + 0.8, hi, hi + 0.09, 0, 0.05); });
      if (!k) p.box(W2.frame, v.x - 0.7, v.x + 0.7, hi - 0.62, hi - 0.54, -0.3, -0.2);
    });
  };
  if ((o.from ?? 0) < 10) w(9.2, 12.0, 9.55, 11.8);
  w(12.0, 15.75, 12.55, 15.3); w(15.75, 19.15, 16.2, 18.7); w(19.15, 22.5, 19.6, 22.1); w(22.5, 25.75, 23, 25.45);
  belt(p, W2.trim, 0, l, 22.48, 22.72, 0.1);
  belt(p, W2.trim, 0, l, 9.14, 9.46, 0.16);
  // slab of the eaves, thin and far out
  p.box(W2.trim, -0.02, l + 0.02, 25.72, 25.98, -0.2, 0.62, true);
  p.box('metal#8d9690', -0.02, l + 0.02, 25.98, 26.06, -0.2, 0.66, true);
}
/** continuous balcony of No. 2 on box brackets, with a gilded band behind the bars */
function gallery(p: Part, x0: number, x1: number, step: number, ends: [boolean, boolean]): void {
  const [y, d] = [12.35, 1.0];
  p.box(W2.trim, x0, x1, y - 0.22, y, 0, d, true);
  p.run([[x0, d], [x1, d]], [[0, y - 0.22], [0.05, y - 0.16], [0.05, y - 0.02], [0, y]], W2.trim);
  const n = Math.round((x1 - x0) / step);
  for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / n; p.box(W2.trim, x - 0.17, x + 0.17, y - 0.56, y - 0.22, 0, 0.8, true); p.box(W2.trim, x - 0.21, x + 0.21, y - 0.28, y - 0.22, 0, 0.84, true); }
  p.railing('#2a2a2b', x0 + 0.05, x1 - 0.05, y + 0.04, 0.95, d - 0.08, 0.14, 0.028);
  p.detail(0.05, () => { const c = Math.round((x1 - x0) / 0.42); for (let i = 0; i < c; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / c; p.box('metal#8a6f42', x - 0.09, x + 0.09, y + 0.46, y + 0.64, d - 0.1, d - 0.06, true); } });
  ends.forEach((on, i) => { if (on) { const x = i ? x1 - 0.06 : x0 + 0.06; p.on([x, 0], [x, d - 0.08], (q, l) => { q.railing('#2a2a2b', 0, l, y + 0.04, 0.95, 0, 0.14, 0.028); }); } });
}

/** eaves strips and storeys of No. 4, on any length with any axes; `low` is where the plaster begins */
function cityhouse(p: Part, l: number, bays: Bay[], o: { panels?: boolean; calm?: boolean } = {}): void {
  const base = { trim: W4.trim, sash: W4.sash };
  row(p, 0, l, { ...base, y0: 9.3, y1: 13.0, lo: 9.62, hi: 11.9, bays, wall: W4.low, rough: W4.rough, face: 'rough', course: 0.41, frame: 0.24, head: 'none' });
  row(p, 0, l, { ...base, y0: 13.0, y1: 18.62, lo: 13.45, hi: 16.4, bays, wall: W4.wall, face: 'plain', frame: 0.24, head: o.calm ? 'slab' : 'crest', frieze: 0.42, gable: 0.7, out: 0.36 });
  row(p, 0, l, { ...base, y0: 18.62, y1: 22.8, lo: 19.0, hi: 20.9, bays, wall: W4.wall, frame: 0.22, head: 'gable', frieze: 0.24, gable: 0.42, out: 0.3 });
  row(p, 0, l, { ...base, y0: 22.8, y1: 25.95, lo: 23.35, hi: 24.95, bays, wall: W4.wall, frame: 0.2, head: 'none' });
  belt(p, W4.trim, 0, l, 9.02, 9.4, 0.24, true);
  belt(p, W4.trim, 0, l, 18.5, 18.75, 0.14);
  belt(p, W4.trim, 0, l, 22.68, 23.02, 0.24, true);
  // painted panels between the windows under the roof
  if (o.panels !== false && !o.calm) for (let i = 0; i + 1 < bays.length; i++) {
    const [a, b] = [bays[i].x + bays[i].w / 2 + 0.36, bays[i + 1].x - bays[i + 1].w / 2 - 0.36];
    if (b - a < 0.5 || b - a > 2.6) continue;
    p.box(W4.trim, a, b, 23.3, 25.0, 0, 0.05);
    p.flat(W4.gold, a + 0.08, b - 0.08, 23.38, 24.92, 0.056);
    shield(p, W4.trim, (a + b) / 2, 24.15, 0.06, (b - a) * 0.78, 1.3);
  }
  cornice(p, W4.trim, 0, l, 25.95, 27.1, 0.95, 0.72);
}
/** stone rail over the cornice with posts */
function crest(p: Part, x0: number, x1: number, y: number, step: number): void {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; p.box(W4.trim, x - 0.2, x + 0.2, y, y + 1.02, -0.2, 0.2, true); p.box(W4.trim, x - 0.25, x + 0.25, y + 1.02, y + 1.12, -0.25, 0.25, true); if (i < n) p.balustrade(W4.trim, x + 0.2, x + (x1 - x0) / n - 0.2, y, 0.95, 0, 0.27, 0.22); }
}
const double = (x: number): Bay => ({ x, w: 2.6, parts: 2 });
const single = (from: number, step: number, n: number, w = 1.25): Bay[] => Array.from({ length: n }, (_, i) => ({ x: from + i * step, w }));

/** No. 3: ochre house with terms under a long balcony, a loggia axis in the middle and rough corner strips */
function ochre(p: Part, l: number): void {
  const { wall, trim, rough, low, sash } = W3;
  const [a, c, b] = [3.99, l / 2, l - 3.93];
  const base = { trim, sash };
  arches(p, 0, l, { spring: SPRING, y1: 9.05, at: openings(EAST, 6, 9, 31.38), wall: low, trim, rough, thick: DEEP, key: 'beard', keyTop: 8.75, course: 0.42 });
  belt(p, trim, 0, l, 9.0, 9.58, 0.3, true);
  const tri: Bay = { x: c, w: 4.35, parts: 3 };
  row(p, 0, l, { ...base, y0: 9.58, y1: 13.6, lo: 9.66, hi: 11.78, bays: [{ x: a, w: 2.6, parts: 2 }, tri, { x: b, w: 2.6, parts: 2 }], wall: low, rough, face: 'rough', frame: 0.42, post: 0.56, course: 0.42, sill: false });
  // carved uprights beside and between the lights
  for (const [x, w, n] of [[a, 2.6, 2], [c, 4.35, 3], [b, 2.6, 2]]) { const v = (w - 0.56 * (n - 1)) / n; for (let k = 0; k <= n; k++) { const q = k === 0 ? x - w / 2 - 0.22 : k === n ? x + w / 2 + 0.22 : x - w / 2 + k * (v + 0.56) - 0.28; p.detail(0.06, () => { for (const y of [10.1, 10.75, 11.4]) { p.box(trim, q - 0.13, q + 0.13, y - 0.24, y + 0.24, k > 0 && k < n ? -0.06 : 0.1, k > 0 && k < n ? 0 : 0.15); rosette(p, trim, q, y, k > 0 && k < n ? 0 : 0.15, 0.09); } }); } }
  // pedestals and heads of the four terms that carry the balcony; the figures themselves are listed as missing
  const terms = [0.72, 6.72, 12.32, l - 0.75];
  for (const x of terms) {
    stamp(p, 'term', x, 0, 0, (q) => {
      bracket(q, trim, 0, 8.4, 9.72, 0, 0.62, 0.62);
      q.box(trim, -0.42, 0.42, 9.68, 9.84, 0, 0.74);
      q.box(trim, -0.26, 0.26, 9.84, 12.5, 0, 0.16);
      q.run([[-0.4, 0], [0.4, 0]], [[0, 12.5], [0.5, 12.52], [0.62, 12.62], [0.62, 12.74], [0.72, 12.8], [0, 12.84]], trim);
      bracket(q, trim, 0, 12.8, 13.62, 0, 1.0, 0.56);
    });
  }
  const brackets = [2.0, 3.25, 4.7, 5.9, 7.7, 9.05, 10.5, 11.6, 13.4, 14.9, 16.4, 17.6].filter((x) => x < l - 1);
  balcony(p, { x0: 0.05, x1: l - 0.05, y: 13.85, d: 1.25, m: trim, at: brackets, drop: 0.6, posts: terms.slice(1, 3), h: 1.0 });
  row(p, 0, l, { ...base, y0: 13.6, y1: 18.45, lo: 14.1, hi: 16.72, wall, face: 'joints', course: 0.46, columns: true, post: 0.42, head: 'broken', gable: 0.85, frieze: 0.24, out: 0.42, sill: false, bays: [{ x: a, w: 2.5, parts: 2 }, { x: c, w: 4.4, parts: 3, head: 'none' }, { x: b, w: 2.5, parts: 2 }] });
  balcony(p, { x0: c - 2.75, x1: c + 2.75, y: 18.35, d: 1.05, m: trim, step: 1.72, drop: 0.7, h: 0.95 });
  const round = (hi: number, w = 1.2): Bay[] => [-1.62, 0, 1.62].map((d) => ({ x: c + d, w, arch: true, hi }));
  row(p, 0, l, { ...base, y0: 18.45, y1: 22.82, lo: 18.75, hi: 20.8, wall, face: 'joints', course: 0.46, frame: 0.2, post: 0.36, head: 'crest', gable: 0.5, frieze: 0.3, out: 0.36, bays: [{ x: a, w: 2.25, parts: 2 }, ...round(21.05), { x: b, w: 2.25, parts: 2 }] });
  belt(p, trim, 0, l, 22.78, 23.1, 0.22, true);
  balcony(p, { x0: c - 2.5, x1: c + 2.5, y: 22.98, d: 0.95, m: trim, step: 1.62, drop: 0.75, h: 0.9 });
  row(p, 0, l, { ...base, y0: 23.05, y1: 25.85, lo: 23.35, hi: 24.9, wall, face: 'joints', course: 0.46, frame: 0.2, post: 0.36, head: 'none', bays: [{ x: a, w: 2.1, parts: 2 }, ...round(25.17), { x: b, w: 2.1, parts: 2 }] });
  // rough strips at the corners with an empty niche below and a shield above
  for (const x of [0, l - 1.8]) p.on([x, 0], [x + 1.8, 0], (q) => {
    const w = q;
    w.box(low, 0, 1.8, 13.9, 25.9, 0, 0.12);
    p.on([x, 0.12], [x + 1.8, 0.12], (s) => {
      row(s, 0, 1.8, { trim, wall: low, rough, face: 'rough', y0: 18.3, y1: 23.0, lo: 0, hi: 0, bays: [] });
      row(s, 0, 1.8, { trim, wall: low, rough, face: 'rough', y0: 13.9, y1: 14.5, lo: 0, hi: 0, bays: [] });
      niche(s, trim, low, 0.9, 14.85, 16.95, 0.85);
      s.box(trim, 0.2, 1.6, 23.3, 25.7, 0, 0.08);
      shield(s, trim, 0.9, 24.5, 0.08, 1.15, 1.9);
    });
  });
  cornice(p, trim, 0, l, 25.9, 27.6, 1.05, 0.66, 'metal#6d7f73');
}

function fronts(p: Part): void {
  // No. 2: Felderstraße
  const at2 = { spring: SPRING, y1: 9.2, wall: W2.wall, trim: W2.trim, thick: DEEP, key: 'shield' as const, keyTop: 8.7, seams: true };
  south(p, 0, 7.1, 0, (q, l) => { arches(q, 0, l, { ...at2, at: openings(SOUTH, 0, 1, 0, [0]) }); plain(q, l, [2.55, 4.58]); });
  south(p, 7.1, 45.6, 0.6, (q, l) => {
    const at = openings(SOUTH, 1, 7, 7.1);
    arches(q, 0, l, { ...at2, at });
    plain(q, l, at.flatMap(({ x }) => [x - 2.03, x, x + 2.03]));
    gallery(q, 0, l, 2.03, [false, false]);
  });
  south(p, 45.6, 52.99, 0, (q, l) => { arches(q, 0, l, { ...at2, at: openings(SOUTH, 7, 8, 45.6, [7]) }); plain(q, l, [2.75, 4.78]); });
  // No. 2: Rathausplatz
  east(p, 0, 7.1, 0, (q, l) => { arches(q, 0, l, { ...at2, at: openings(EAST, 0, 1, 0, [0]) }); plain(q, l, [2.55, 4.58]); });
  east(p, 7.1, 31.38, 0.43, (q, l) => { const at = openings(EAST, 1, 5, 7.1); arches(q, 0, l, { ...at2, at }); plain(q, l, at.flatMap(({ x }) => [x - 1.9, x, x + 1.9])); gallery(q, 0, l, 1.9, [false, false]); });
  east(p, 31.38, 51.05, -0.55, ochre);
  // No. 4: eight axes and the corner under the dome
  const at4 = { spring: SPRING, y1: 9.1, wall: W4.low, trim: W4.trim, rough: W4.rough, thick: DEEP, key: 'mask' as const, keyTop: 8.75 };
  east(p, 51.05, 75.0, 0.42, (q, l) => {
    arches(q, 0, l, { ...at4, at: openings(EAST, 10, 14, 51.05) });
    cityhouse(q, l, single(2.05, 2.86, 8));
    balcony(q, { x0: 0.1, x1: l, y: 13.25, d: 0.85, m: W4.trim, step: 1.43, h: 0.95, sides: false });
    crest(q, 0.3, l, 27.1, 2.86);
  });
  east(p, 75.0, 82.11, 0, (q, l) => {
    arches(q, 0, l, { ...at4, at: openings(EAST, 14, 15, 75, [14]) });
    cornerBay(q, l, 3.5);
  });
  // Grillparzerstraße
  north(p, 0, 7.24, 0, (q, l) => { arches(q, 0, l, { ...at4, at: [{ x: 3.57, r: 1.7, up: LIFT }] }); cornerBay(q, l, 3.62); });
  north(p, 7.24, 45.71, 0.5, (q, l) => { shops(q, l, 13); cityhouse(q, l, single(l / 26, l / 13, 13), { calm: true }); balcony(q, { x0: 0.05, x1: l - 0.05, y: 13.25, d: 0.8, m: W4.trim, step: 1.48, sides: false }); crest(q, 0, l, 27.1, 2.96); });
  north(p, 45.71, 51.43, 0, (q, l) => { shops(q, l, 1, 3.3); cornerBay(q, l, l / 2); });
  // north end of Ebendorferstraße
  west(p, 0, 7.4, -0.15, (q, l) => { shops(q, l, 1, 3.3); cornerBay(q, l, l / 2); });
  west(p, 7.4, 25.6, 0.3, (q, l) => { shops(q, l, 6); cityhouse(q, l, single(l / 12, l / 6, 6), { calm: true }); balcony(q, { x0: 0.05, x1: l - 0.05, y: 13.25, d: 0.8, m: W4.trim, step: 1.5, sides: false }); crest(q, 0, l, 27.1, 3.03); });
  west(p, 25.6, 31.45, -0.1, (q, l) => { shops(q, l, 1, 2.6, true); cornerBay(q, l, l / 2); });
  back2(p);
  // returns where one part of a front stands before the next, y from the arches or the ground up
  const turn = (a: Pt2, b: Pt2, x: number, d0: number, d1: number, y0: number, y1: number, m: Mat) => { const [q, t] = [spot(a, b, x, -d0), spot(a, b, x, -d1)]; for (const [u, v] of [[q, t], [t, q]]) p.quad(m, [u[0], y0, u[1]], [v[0], y0, v[1]], [v[0], y1, v[1]], [u[0], y1, u[1]], 0.94); };
  for (const x of [7.1, 45.6]) turn(A, B, x, 0, 0.62, SPRING, 25.98, W2.wall);
  turn(B, C, 7.1, 0, 0.45, SPRING, 25.98, W2.wall);
  turn(B, C, 31.38, -0.55, 0.45, SPRING, 27.5, W3.low);
  turn(B, C, 51.05, -0.55, 0.45, SPRING, 27.5, W3.low);
  turn(B, C, 75, 0, 0.44, SPRING, 27.1, W4.wall);
  for (const x of [7.24, 45.71]) turn(C, D, x, 0, 0.52, 0.1, 27.1, W4.wall);
  turn(D2, A, 7.4, -0.15, 0.32, 0.1, 27.1, W4.wall);
  turn(D2, A, 25.6, -0.1, 0.32, 0.1, 27.1, W4.wall);
  turn(D2, A, 31.45, -0.1, 1.2, 0.1, 27.1, W4.wall);
  turn(D2, A, 51.0, 0.18, 1.2, 0.1, 26, W2.wall);
  // cut corner between Grillparzerstraße and Ebendorferstraße
  p.on(D, D2, (q, l) => { q.wall(W4.low, 0, l, 0.1, 9.1); q.wall(W4.wall, 0, l, 9.1, 26); cornice(q, W4.trim, 0, l, 25.95, 27.1, 0.95); });
}

/** corner bays of No. 4: double windows between quoins */
function cornerBay(p: Part, l: number, x: number): void {
  cityhouse(p, l, [double(x)], { panels: false });
  for (const s of [1, -1] as const) quoins(p, W4.trim, s > 0 ? 0 : l, s, 13.2, 25.7);
  balcony(p, { x0: 0.3, x1: l - 0.3, y: 13.25, d: 1.0, m: W4.trim, step: 1.5 });
}

/** ground floor in the side streets: bossed wall with arched shop windows and small windows above them */
function shops(p: Part, l: number, n: number, w = 1.9, gate = false): void {
  const wins = Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5) * l) / n, w, lo: gate ? 0.3 : 1.05, hi: 7.0, arch: true }));
  p.wall(W4.low, 0, l, 0.1, 9.1, wins, 0, 0.35);
  p.box(W4.low, 0, l, 0.1, 0.95, 0, 0.12);
  for (const v of wins) { p.wall(W4.low, v.x - w / 2 - 0.001, v.x + w / 2 + 0.001, 0.1, 0.95, gate ? [{ x: v.x, w, lo: 0.1, hi: 0.95 }] : [], 0.125, 0.4); }
  const holes = wins.map((v) => ({ x: v.x, y: v.hi - w / 2, r: w / 2 + 0.3 }));
  for (let i = 0; i <= n; i++) {
    const [a, b] = [i ? wins[i - 1].x + w / 2 + 0.28 : 0.02, i < n ? wins[i].x - w / 2 - 0.28 : l - 0.02];
    row(p, a, b, { trim: W4.trim, wall: W4.low, rough: W4.rough, face: 'rough', y0: 0.98, y1: holes[0].y, lo: 0, hi: 0, bays: [] });
  }
  p.on([0, 0], [l, 0], (q) => arches(q, 0, l, { spring: holes[0].y, y1: 9.1, at: wins.map((v) => ({ x: v.x, r: w / 2 })), wall: W4.low, trim: W4.trim, rough: W4.rough, thick: 0.02, ring: 0.28, key: 'mask', keyTop: Math.min(8.8, 7.95), beads: false }));
  for (const v of wins) {
    for (const s of [-1, 1]) p.box(W4.trim, v.x + s * (w / 2 + 0.14) - 0.14, v.x + s * (w / 2 + 0.14) + 0.14, gate ? 0.1 : 0.95, holes[0].y, 0, 0.1);
    if (gate) { p.box('#4a3829', v.x - w / 2, v.x + w / 2, 0.1, 3.4, -0.34, -0.26); p.box('#5a4531', v.x - 0.05, v.x + 0.05, 0.1, 3.4, -0.26, -0.2); p.detail(0.06, () => { for (const s of [-1, 1]) for (const [y0, y1] of [[0.35, 1.1], [1.25, 3.2]]) { p.box('#5a4531', v.x + s * w * 0.26 - w * 0.18, v.x + s * w * 0.26 + w * 0.18, y0, y1, -0.26, -0.22); p.box('#4a3829', v.x + s * w * 0.26 - w * 0.13, v.x + s * w * 0.26 + w * 0.13, y0 + 0.1, y1 - 0.1, -0.22, -0.2); } }); }
    p.pane({ ...v, lo: gate ? 3.4 : v.lo }, -0.3, '#4b3b2e', 3, 3, 0.08, '#36434a');
    p.box(W4.trim, v.x - w / 2, v.x + w / 2, 4.5, 4.85, -0.32, -0.12);
  }
}

/** rear of No. 2 in Ebendorferstraße: old ground floor with columns and gables, blocks and eared windows, new storeys above */
function back2(p: Part): void {
  const GREY = '#c4bfb2';
  const T = '#cdc8bb';
  const R = '#b3ad9f';
  west(p, 51.0, 82.28, 0.18, (q, l) => {
    const stop = 25.94;
    const axes = Array.from({ length: 6 }, (_, i) => 7.6 + i * 3.13);
    const base = { trim: T, wall: GREY, rough: R, sash: '#5b4b3c' };
    q.box('#a59f92', 5.8, stop, 0.1, 1.7, 0, 0.14);
    row(q, 5.8, stop, { ...base, face: 'rough', y0: 1.7, y1: 5.75, lo: 1.95, hi: 4.45, course: 0.4, bays: axes.map((x) => ({ x, w: 1.2, bare: true })) });
    for (const x of axes) stamp(q, 'aedicule', x, 0, 0, (s) => {
      for (const e of [-1, 1]) {
        bracket(s, T, e * 0.88, 0.62, 1.72, 0.1, 0.62, 0.42);
        s.box(T, e * 0.88 - 0.27, e * 0.88 + 0.27, 1.7, 1.86, 0, 0.8);
        s.column(T, e * 0.88, 0.42, 1.86, 4.62, 0.2, 14, 0.36);
        s.box(T, e * 0.88 - 0.26, e * 0.88 + 0.26, 4.62, 5.1, 0, 0.68);
      }
      s.box(T, -0.72, 0.72, 4.45, 5.1, 0, 0.12);
      s.run([[-1.2, 0], [1.2, 0]], [[0, 5.06], [0.7, 5.08], [0.7, 5.16], [0.82, 5.22], [0.82, 5.28], [0, 5.3]], T);
      s.prism(T, [[-1.05, 5.28], [1.05, 5.28], [0, 5.9]], 0, 0.5);
      for (const e of [-1, 1]) { const o: Pt2[] = [[e * 1.2, 5.28], [e * 1.2, 5.4], [0, 6.12], [0, 5.98]]; s.prism(T, e > 0 ? o : o.reverse(), 0, 0.84); }
      s.box(T, -0.24, 0.24, 4.5, 5.0, 0.1, 0.4);
      s.detail(0.1, () => shield(s, T, 0, 4.75, 0.4, 0.42, 0.5));
      // grille of the cellar window between the brackets
      s.box('#26282a', -0.52, 0.52, 0.55, 1.15, 0.13, 0.15);
      s.detail(0.04, () => { for (let i = -4; i <= 4; i++) s.box('#55585a', i * 0.115 - 0.012, i * 0.115 + 0.012, 0.55, 1.15, 0.15, 0.18); });
    });
    belt(q, T, 5.8, stop, 5.72, 5.92, 0.08);
    row(q, 5.8, stop, { ...base, face: 'rough', y0: 5.9, y1: 9.2, lo: 6.35, hi: 8.25, course: 0.41, frame: 0.3, head: 'key', bays: axes.map((x) => ({ x, w: 1.05 })) });
    for (const x of axes) { q.run([[x - 0.95, 0], [x + 0.95, 0]], [[0, 8.55], [0.18, 8.58], [0.28, 8.68], [0.28, 8.74], [0, 8.78]], T); for (const e of [-1, 1]) bracket(q, T, x + e * 0.66, 5.85, 6.2, 0, 0.26, 0.2); }
    // end arch of the covered walk
    q.on([stop, 0.18], [l, 0.18], (s, n) => arches(s, 0, n, { spring: SPRING, y1: 9.2, at: [{ x: 29.48 - stop + (0.0), r: 1.74, up: LIFT }].map((v) => ({ ...v, x: (76.94 + 80.48) / 2 - 51.0 - stop })), wall: W2.wall, trim: W2.trim, thick: 0.9, key: 'shield', keyTop: 8.7, seams: true }));
    // portal with two columns, arched window over it
    q.on([1.45, 0.35], [5.8, 0.35], (s, n) => {
      const c = n / 2;
      s.wall(GREY, 0, n, 0.1, 5.4, [{ x: c, w: 2.0, lo: 0.1, hi: 4.6, arch: true }], 0, 0.6);
      s.pane({ x: c, w: 2.0, lo: 3.0, hi: 4.6, arch: true }, -0.5, '#3a332d', 2, 0, 0.08, '#2e3a40');
      s.box('#3f362e', c - 1, c + 1, 0.1, 3.05, -0.55, -0.45);
      s.detail(0.05, () => { for (const e of [-1, 1]) for (const [y0, y1] of [[0.4, 1.15], [1.3, 2.85]]) s.box('#4d4238', c + e * 0.5 - 0.36, c + e * 0.5 + 0.36, y0, y1, -0.45, -0.41); });
      joints(s, R, 0, n, 0.4, 5.3, 0.42, [{ x: c, w: 2.5, lo: 0, hi: 4.9 }], 0);
      for (const e of [-1, 1]) { s.box(T, c + e * 1.55 - 0.42, c + e * 1.55 + 0.42, 0.1, 0.95, 0, 0.95); s.column(T, c + e * 1.55, 0.48, 0.95, 4.75, 0.29, 16, 0.5); s.detail(0.08, () => { for (let i = 0; i < 6; i++) rosette(s, T, c + e * 1.55 + Math.sin(i * 2.4) * 0.12, 1.3 + i * 0.16, 0.76, 0.11); }); }
      s.box(T, 0.15, n - 0.15, 4.75, 5.3, 0, 0.84);
      s.run([[0.15, 0.84], [n - 0.15, 0.84]], [[0, 5.12], [0.06, 5.16], [0.18, 5.3], [0.18, 5.42], [0, 5.46]], T);
      s.box(T, 0.15, n - 0.15, 5.28, 5.44, 0, 0.98);
      s.wall(GREY, 0, n, 5.4, 9.2, [{ x: c, w: 1.15, lo: 6.1, hi: 8.3, arch: true }], 0, 0.35);
      s.pane({ x: c, w: 1.15, lo: 6.1, hi: 8.3, arch: true }, -0.3, '#5b4b3c', 2, 0, 0.07, '#3a474e');
      joints(s, R, 0, n, 5.5, 9.1, 0.42, [{ x: c, w: 2.2, lo: 5.4, hi: 8.9 }], 0.9);
      shield(s, T, c, 8.55, 0.08, 1.7, 0.95);
      for (const e of [-1, 1]) { s.box(T, c + e * 0.72 - 0.12, c + e * 0.72 + 0.12, 6.0, 7.7, 0, 0.12); s.detail(0.1, () => s.arc(T, c + e * 0.98, 6.25, 0.1, 0.24, 0, 0.14, 0, Math.PI * 2, 12)); }
    });
    q.wall(GREY, 0, 1.45, 0.1, 9.2, [], 0, 0);
    belt(q, T, 0, l, 9.0, 9.42, 0.28);
    const n = 15;
    plain(q, l, Array.from({ length: n }, (_, i) => 1.2 + (i * (l - 2.4)) / (n - 1)));
    gallery(q, 0.2, l - 0.9, 2.05, [true, true]);
  });
}

/** the two covered walks and the bay where they meet */
function passages(p: Part): void {
  const lift = (i: number) => (i === 0 ? LIFT : 0);
  p.on(A, B, (q) => {
    SOUTH.slice(0, 8).forEach((v) => pier(q, STONE2, v, SPRING));
    walk(q, { piers: SOUTH.slice(0, 8), stone: STONE2, paint: (i) => (i ? GOLD : OLIVE), back: 5.4, spring: SPRING, thick: DEEP, lift, ends: [0, 47.3], behind: (i) => (i === 3 ? 'door' : 'shop') });
    paving(q, 0, 52.99, 0, 5.4, SOUTH.map((v) => (v.x0 + v.x1) / 2));
    // vault of the corner on four arches
    groin(q, OLIVE, 47.3, 51.15, -5.35, -1.8, SPRING, 2.05);
    lantern(q, 49.2, 7.05, -3.55);
    q.on([51.13, -1.8], [47.58, -1.8], (s, l) => { s.wall(STONE2.smooth, 0, l, SPRING, 7.75, [{ x: l / 2, w: 3.55, lo: SPRING, hi: SPRING + LIFT + 1.775, arch: true }], 0, 0.8); });
    pier(q, STONE2, SOUTH[8], SPRING);
  });
  p.on(B, C, (q) => {
    const set = (i: number, s: Stone) => pier(q, s, EAST[i], SPRING);
    for (const i of [1, 2, 3, 4, 5]) set(i, STONE2);
    for (const i of [6, 7, 8, 9]) set(i, STONE3);
    for (const i of [10, 11, 12, 13, 14, 15]) set(i, STONE4);
    q.on([5.31, -1.8], [1.8, -1.8], (s, l) => { s.wall(STONE2.smooth, 0, l, SPRING, 7.75, [{ x: l / 2, w: 3.51, lo: SPRING, hi: SPRING + LIFT + 1.755, arch: true }], 0, 0.8); });
    // the double piers at the party walls count as one for the vaults
    const join = (a: Pier, b: Pier): Pier => ({ x0: a.x0, x1: b.x1, d0: Math.max(a.d0, b.d0), d1: Math.max(a.d1, b.d1), poly: [...a.poly, ...b.poly] });
    const [p2, p3, p4] = [[...EAST.slice(1, 5), join(EAST[5], EAST[6])], [join(EAST[5], EAST[6]), EAST[7], EAST[8], join(EAST[9], EAST[10])], [join(EAST[9], EAST[10]), ...EAST.slice(11, 16)]];
    walk(q, { piers: p2, stone: STONE2, paint: GOLD, back: 5.72, spring: SPRING, thick: DEEP, ends: [5.35, 31.38], behind: (i) => (i === 2 ? 'door' : 'shop') });
    walk(q, { piers: p3, stone: STONE3, paint: CREAM, back: 6.55, spring: SPRING, thick: 1.4, ends: [31.38, 51.05], behind: (i) => (i === 1 ? 'door' : 'shop'), lamp: () => true });
    walk(q, { piers: p4, stone: STONE4, paint: CREAM, back: 5.75, spring: SPRING, thick: DEEP, ends: [51.05, 82.11], lift: (i) => (i === 4 ? LIFT : 0), behind: (i) => (i === 1 ? 'door' : 'shop') });
    // short walls where the depth of the walk changes
    for (const [x, a, b] of [[31.38, 5.72, 6.55], [51.05, 6.55, 5.75]]) q.on(b > a ? [x, -a] : [x, -a], [x, -b], (s, l) => s.box(STONE3.smooth, 0, l, 0.1, 8, -0.02, 0.02, true));
    paving(q, 5.4, 82.11, -0.5, 6.55, EAST.slice(1).map((v) => (v.x0 + v.x1) / 2));
  });
}

/** roofs by house, dormers, domes */
function lid(p: Part): void {
  const middle = (f: V3[]): Pt2 => [f.reduce((s, v) => s + v[0], 0) / f.length, f.reduce((s, v) => s + v[1], 0) / f.length];
  const zone = (f: V3[]): 2 | 3 | 4 => { const [x, z] = middle(f); const s = (x - B[0]) * ((C[0] - B[0]) / 82.1) + (z - B[1]) * ((C[1] - B[1]) / 82.1); const d = (B[0] - x) * 0.981 + (B[1] - z) * 0.193; return s < 31.3 || (d > 21 && s < 34) ? 2 : s < 51.05 && d < 19 ? 3 : 4; };
  // the towers of the model at the two northern corners and its plain gable on No. 3 give way to drawn ones
  const tower = (f: V3[]) => f.length < 5 && f.some((v) => v[2] > 37);
  const gable = (f: V3[]) => Math.min(...f.map((v) => v[2])) < 26.1 && Math.abs(Math.max(...f.map((v) => v[2])) - 31.76) < 0.01;
  const mine = FACES.filter((f) => !inRing(...middle(f), EBENDORFER4) && !tower(f) && !gable(f));
  const own = (k: 2 | 3 | 4, tile: Mat, flat: Mat, side: Mat) => cover(p, mine, 25.4, tile, flat, side, [RIM, ...COURTS], (f) => zone(f) === k);
  own(2, 'seam#8d9a93', 'seam#9aa39c', '#a7aca4');
  own(3, 'slate#574b47', '#8d867b', '#8b7c6d');
  own(4, 'slate#5b5d60', '#8f8d86', '#b3ada0');
  // small box dormers of No. 2, a pair over every arch
  const box = (a: Pt2, b: Pt2, x: number, d: number) => { const [u, v] = spot(a, b, x, -d); const y = roofAt(FACES, u, v); if (y < 26) return; const ry = Math.atan2(a[1] - b[1], b[0] - a[0]); const q = new Part(); q.box('seam#7f8b85', -0.55, 0.55, -0.9, 0.75, -1.6, 0); q.box('seam#8d9a93', -0.65, 0.65, 0.75, 0.83, -1.6, 0.1); q.pane({ x: 0, w: 0.9, lo: -0.35, hi: 0.65 }, 0.02, W2.frame, 2, 0, 0.05, '#4a5a63'); p.add(q, u, y + 0.35, v, ry); };
  for (let i = 0; i < 18; i++) box(A, B, 9.19 + i * 2.03, 2.0);
  for (let i = 0; i < 12; i++) box(B, C, 8.64 + i * 1.9, 2.0);
  ochreDormers(p);
  for (const [x, z] of [[-847.2, -694.96], [-892.1, -703.7]]) dome(p, x, z);
  // stone dormers behind the rail of No. 4
  const stone = (a: Pt2, b: Pt2, x: number, d: number) => { const [u, v] = spot(a, b, x, -d); stamp(p, 'stone dormer', u, 27.2, v, (q) => {
    q.box(W4.trim, -0.95, 0.95, 0, 2.15, -2.4, 0); q.pane({ x: 0, w: 0.95, lo: 0.75, hi: 1.95 }, 0.02, W4.sash, 2, 0, 0.06, '#3c4a52');
    for (const s of [-1, 1]) { q.box(W4.trim, s * 0.72 - 0.14, s * 0.72 + 0.14, 0.6, 2.1, 0, 0.14); q.arc(W4.trim, s * 1.1, 0.85, 0.08, 0.3, -0.2, 0.05, 0, Math.PI * 2, 12); }
    q.run([[-1.0, 0], [1.0, 0]], [[0, 2.08], [0.16, 2.12], [0.28, 2.24], [0.28, 2.32], [0, 2.36]], W4.trim);
    q.prism(W4.trim, [[-0.95, 2.34], [0.95, 2.34], [0.3, 2.82], [-0.3, 2.82]], -0.2, 0.18); shield(q, W4.trim, 0, 2.72, 0.2, 0.7, 0.6); q.urn(W4.trim, 0, 2.82, 0, 0.7);
    q.quad('slate#5b5d60', [-1.0, 2.2, 0], [1.0, 2.2, 0], [1.0, 2.9, -2.6], [-1.0, 2.9, -2.6]);
  }, Math.atan2(a[1] - b[1], b[0] - a[0])); };
  for (const x of [56.0, 61.7, 67.4, 73.0]) stone(B, C, x, 1.1);
  for (let i = 0; i < 6; i++) stone(C, D, 11.7 + i * 5.92, 1.2);
  for (let i = 0; i < 3; i++) stone(D2, A, 10.4 + i * 6.06, 1.1);
  for (const [x, z, h] of [[-868, -628, 32.2], [-893, -633, 32.0], [-873, -690, 33], [-853.5, -680, 32.4], [-884, -697, 32.8], [-862, -694, 32.6], [-896, -688, 32.2], [-864, -640, 32]]) p.chimney(x, z, roofAt(FACES, x, z) - 0.5, h + 0.6, 1.5, 0.6, -0.193, '#b3a892');
}

/** zinc dormers of No. 3: a wide one with two niches and a scrolled gable between two small ones */
function ochreDormers(p: Part): void {
  const Z = 'metal#6f8477';
  east(p, 31.38, 51.05, 0.5, (q, l) => {
    const c = l / 2;
    q.box(Z, c - 2.55, c + 2.55, 27.4, 30.3, -4.0, 0);
    q.box(Z, c - 2.8, c + 2.8, 27.4, 27.75, -0.3, 0.2);
    q.pane({ x: c, w: 1.25, lo: 28.0, hi: 30.0, arch: true }, 0.03, '#5d6d63', 2, 0, 0.07, '#33413f');
    for (const s of [-1, 1]) { niche(q, Z, '#54645b', c + s * 1.55, 28.2, 29.75, 0.62); q.pilaster(Z, c + s * 0.86, 0.24, 27.75, 30.2, 0, 0.16); q.pilaster(Z, c + s * 2.38, 0.28, 27.75, 30.2, 0, 0.16);
      q.arc(Z, c + s * 2.95, 28.15, 0.12, 0.5, -0.4, 0.12, 0, Math.PI * 2, 16); q.arc(Z, c + s * 2.7, 28.95, 0.06, 0.28, -0.3, 0.1, 0, Math.PI * 2, 12); }
    q.run([[c - 2.6, 0], [c + 2.6, 0]], [[0, 30.2], [0.2, 30.25], [0.36, 30.42], [0.36, 30.52], [0, 30.58]], Z);
    q.prism(Z, [[c - 1.9, 30.55], [c + 1.9, 30.55], [c + 1.3, 31.35], [c + 0.75, 31.6], [c + 0.55, 32.3], [c - 0.55, 32.3], [c - 0.75, 31.6], [c - 1.3, 31.35]], -0.5, 0.12);
    q.box(Z, c - 0.7, c + 0.7, 32.3, 32.45, -0.55, 0.25); q.prism(Z, [[c - 0.55, 32.45], [c + 0.55, 32.45], [c, 32.85]], -0.4, 0.15);
    for (const s of [-1, 1]) q.arc(Z, c + s * 1.55, 30.92, 0.1, 0.36, 0.1, 0.24, 0, Math.PI * 2, 14);
    shield(q, Z, c, 31.4, 0.14, 1.25, 1.35);
    q.quad(Z, [c - 2.6, 30.5, 0], [c + 2.6, 30.5, 0], [c + 2.6, 30.9, -4.2], [c - 2.6, 30.9, -4.2]);
    for (const x of [3.6, l - 3.6]) stamp(q, 'zinc dormer', x, 27.4, 0, (s) => {
      s.box(Z, -0.95, 0.95, 0, 2.3, -3.2, 0); s.pane({ x: 0, w: 0.95, lo: 0.65, hi: 2.0 }, 0.03, '#5d6d63', 2, 0, 0.06, '#33413f');
      for (const e of [-1, 1]) { s.pilaster(Z, e * 0.72, 0.24, 0.4, 2.2, 0, 0.14); s.arc(Z, e * 1.2, 0.65, 0.08, 0.34, -0.3, 0.08, 0, Math.PI * 2, 14); }
      s.run([[-1.0, 0], [1.0, 0]], [[0, 2.2], [0.24, 2.28], [0.3, 2.42], [0, 2.46]], Z);
      s.prism(Z, [[-0.95, 2.44], [0.95, 2.44], [0.4, 3.0], [0.3, 3.35], [-0.3, 3.35], [-0.4, 3.0]], -0.3, 0.1); shield(s, Z, 0, 2.95, 0.12, 0.75, 0.75);
      s.quad(Z, [-1, 2.4, 0], [1, 2.4, 0], [1, 2.7, -3.4], [-1, 2.7, -3.4]);
    });
  });
  // red tiles along the ridge and the hips
  const R = '#8e4a3a';
  for (const f of FACES) for (let i = 0; i < f.length; i++) { const [a, b] = [f[i], f[(i + 1) % f.length]]; const [s, t] = [a, b].map((v) => (v[0] - B[0]) * 0.193 - (v[1] - B[1]) * 0.981); if (Math.min(a[2], b[2]) > 29.5 && Math.max(a[2], b[2]) > 34 && Math.min(s, t) > 31 && Math.max(s, t) < 51.5 && a[0] > -870 && (a[0] < b[0] || (a[0] === b[0] && a[1] < b[1])) && a[2] + b[2] > 65) p.limb(R, [a[0], a[2] + 0.04, a[1]], [b[0], b[2] + 0.04, b[1]], 0.13, 0.13, 6); }
  for (const [x, z] of [[-855.6, -651.6], [-852.9, -664.6]]) p.limb('#3c3c3c', [x, 34.4, z], [x, 36.6, z], 0.035, 0.012, 5);
}

/** lead dome over a corner of No. 4: drum with stone windows, eight ribs, round lights, open lantern */
function dome(p: Part, x: number, z: number): void {
  stamp(p, 'corner dome', x, 0, z, (q) => {
    const L = 'seam#66717a';
    const M = 'metal#5d6870';
    q.lathe(W4.trim, [[2.75, 26.6], [2.75, 27.6], [2.95, 27.75], [2.95, 27.95], [2.7, 28.05], [2.62, 28.2], [2.62, 29.7], [2.9, 29.85], [2.9, 30.05], [2.55, 30.15]], 0, 0, 24);
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; const w = new Part(); w.box(W4.trim, -0.8, 0.8, 27.9, 30.2, -0.5, 0.25); w.pane({ x: 0, w: 0.8, lo: 28.4, hi: 29.8 }, 0.27, W4.sash, 2, 0, 0.06, '#3c4a52'); w.run([[-0.85, 0.25], [0.85, 0.25]], [[0, 30.1], [0.2, 30.2], [0.2, 30.32], [0, 30.36]], W4.trim); w.prism(W4.trim, [[-0.85, 30.34], [0.85, 30.34], [0, 30.95]], -0.4, 0.35); q.add(w, Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6, a); }
    const prof: Pt2[] = Array.from({ length: 13 }, (_, i): Pt2 => { const t = (i / 12) * Math.PI * 0.44; return [2.55 * Math.cos(t), 30.1 + 3.7 * Math.sin(t)]; });
    q.lathe(L, prof, 0, 0, 24);
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 4; for (let k = 0; k < 12; k++) { const [u, v] = [prof[k], prof[k + 1]]; q.limb(M, [Math.sin(a) * u[0], u[1], Math.cos(a) * u[0]], [Math.sin(a) * v[0], v[1], Math.cos(a) * v[0]], 0.09, 0.08, 6); }
      const b = (i * Math.PI) / 4; const o = new Part(); o.arc(M, 0, 0, 0.24, 0.42, -0.4, 0.12, 0, Math.PI * 2, 14); o.arc('#2c363c', 0, 0, 0.001, 0.25, -0.1, 0.03, 0, Math.PI * 2, 12); o.arc(M, 0, 0.3, 0.3, 0.42, 0, 0.16, 0.5, 2.64, 6); q.add(o, Math.sin(b) * 2.28, 31.75, Math.cos(b) * 2.28, b); }
    q.lathe(M, [[0.62, 33.6], [0.85, 33.75], [0.85, 33.95], [0.6, 34.05]], 0, 0, 16);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; q.limb(M, [Math.sin(a) * 0.5, 34.0, Math.cos(a) * 0.5], [Math.sin(a) * 0.5, 35.3, Math.cos(a) * 0.5], 0.06, 0.05, 6); }
    q.lathe(M, [[0.3, 34.0], [0.3, 35.3]], 0, 0, 10);
    q.lathe(L, [[0.55, 35.25], [0.75, 35.35], [0.75, 35.45], [0.6, 35.6], [0.62, 35.9], [0.42, 36.25], [0.14, 36.5], [0.1, 36.9], [0.2, 37.05], [0.08, 37.2]], 0, 0, 16);
    q.limb(M, [0, 37.1, 0], [0, 38.6, 0], 0.04, 0.012, 5); q.ball('metal#c9a24a', [0, 37.7, 0], 0.13, 8);
  }, -0.193);
}

function yards(p: Part): void {
  COURTS.forEach((c) => {
    p.volume(c, 0, 0.24, '#a49e92', null);
    court(p, c, (q, l) => {
      const n = Math.floor(l / 2.6);
      const rows: Pt2[] = [[1.2, 3.4], [6.0, 8.2], [10.0, 12.2], [14.2, 16.6], [18.6, 20.6], [22.6, 24.4]];
      rows.forEach(([lo, hi], i) => row(q, 0, l, { y0: i ? (rows[i - 1][1] + lo) / 2 + 0.3 : 0.1, y1: i < 5 ? (hi + rows[i + 1][0]) / 2 + 0.3 : 26, lo, hi, wall: '#e0d8c6', trim: '#d2c9b5', frame: 0.12, sash: '#e6e2d8', bays: Array.from({ length: n }, (_, k) => ({ x: ((k + 0.5) * l) / n, w: 1.15 })) }));
      q.box('metal#8c918d', 0, l, 25.8, 26.05, -0.1, 0.22, true);
      if (l > 6) q.limb('metal#8c918d', [0.35, 0.2, 0.09], [0.35, 25.9, 0.09], 0.055, 0.055, 6);
    });
  });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  passages(p);
  fronts(p);
  lid(p);
  yards(p);
  const group = new THREE.Group();
  group.name = 'rathausplatz-2-4';
  group.add(...backs(meshes(p, data, 'context-1212')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
