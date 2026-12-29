import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { backs } from '../heroes/backs';
import { litSkins, meshes, Part, type Win } from '../heroes/iconicKit';
import { waves } from '../heroes/palaceKit';
import { joints, tendril } from './arkaden/kit';
import { skylight, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { clearStamps, teeth } from './palais-ephrussi/kit';
import * as survey from './palais-larisch-moennich/survey';
import { BANDS, BELT, cellar, column, crown, FIELDS, field, fret, great, hood, KEYBAND, low, panel, pilaster, quoins, rail, SASH, SHADE, SILL, STRING, tall, TRIM, WALL, worm } from './palais-larisch-moennich/parts';
import { attic, H, noble, portal } from './palais-larisch-moennich/portal';
import { tower } from './palais-larisch-moennich/tower';

/**
 * Palais Larisch-Moennich, Johannesgasse 26, by Eduard van der Nuell and August Sicard von Sicardsburg. Plan, eaves and roofs from
 * Vienna's survey, heights of cornice, lantern and dome from its laser scan. Axes and members measured in three photographs
 * ("Wien-Stadtpark Palais Johannesgasse 26", "Palais Larisch-Moennich 923", "Larisch von Moennich palace") whose cameras were
 * fitted to the survey together, so that each front could be made square.
 */
const L: Pt2 = [581.88, 415.81];
const C: Pt2 = [596.6, 394.285];
const E: Pt2 = [575.32, 379.52];
const LONG = Math.hypot(C[0] - L[0], C[1] - L[1]);
const SHORT = Math.hypot(E[0] - C[0], E[1] - C[1]);
const U: Pt2 = [(E[0] - C[0]) / SHORT, (E[1] - C[1]) / SHORT];
/** point in the Johannesgasse, s along from the corner, d out */
const J = (s: number, d = 0): Pt2 => [C[0] + U[0] * s - U[1] * d, C[1] + U[1] * s + U[0] * d];
/** the two piers beside the gate, and how far they stand out */
const PIER: Pt2[] = [[6.79, 9.81], [17.39, 20.41]];
const OUT = 1.24;
const NEXT = '#e6e6e1';
const MID = (PIER[0][1] + PIER[1][0]) / 2;
/** line of the whole street front with the middle at `c` */
const line = (c: number): Pt2[] => [L, C, J(PIER[0][0]), J(PIER[0][0], OUT), J(PIER[0][1], OUT), J(PIER[0][1], c), J(PIER[1][0], c), J(PIER[1][0], OUT), J(PIER[1][1], OUT), J(PIER[1][1]), E];

interface Bay { x: number; great?: boolean; door?: boolean }
/** straight stretch of wall with its windows, five storeys; `strips` are banded corner strips [x0, x1] */
function street(q: Part, x0: number, x1: number, bays: Bay[], strips: Pt2[]): void {
  const wins = (w: number, lo: number, hi: number): Win[] => bays.map((b) => ({ x: b.x, w, lo, hi }));
  const cellars = bays.map((b): Win => (b.door ? { x: b.x, w: 1.16, lo: 0.24, hi: 2.3 } : { x: b.x, w: 1.16, lo: b.great ? 1.2 : 0.66, hi: 1.8 }));
  const ground = bays.map((b): Win => ({ x: b.x, w: 1.16, lo: b.door ? 2.3 : 2.7, hi: 5.26 }));
  const mezz = wins(1.12, 7.26, 9.4);
  const noble = wins(1.42, 11.9, 15.5);
  const top = wins(1.08, 18.84, 20.7);
  q.wall(WALL, x0, x1, -0.4, 2.3, cellars, 0, 0.3); q.wall(WALL, x0, x1, 2.3, 6.5, ground, 0, 0.3); q.wall(WALL, x0, x1, 6.5, 10.6, mezz, 0, 0.3); q.wall(WALL, x0, x1, 10.6, 17.72, noble, 0, 0.3); q.wall(WALL, x0, x1, 17.72, 21.6, top, 0, 0.26);
  bays.forEach((b, i) => {
    if (b.door) {
      // dark door cut down from a window, light above it
      q.box('#26272a', b.x - 0.58, b.x + 0.58, 0.24, 3.72, -0.3, -0.22); q.box('#34363a', b.x - 0.44, b.x + 0.44, 0.44, 3.5, -0.22, -0.19); q.limb('metal#b8b4aa', [b.x + 0.38, 1.1, -0.12], [b.x + 0.38, 1.7, -0.12], 0.02, 0.02, 6);
      q.pane({ x: b.x, w: 1.16, lo: 3.72, hi: 5.26 }, -0.26, SASH, 1, 1, 0.08); q.box('#c9b26a', b.x - 0.16, b.x + 0.16, 2.5, 2.86, -0.19, -0.17);
      q.box('#a8a49a', b.x - 0.8, b.x + 0.8, -0.4, 0.24, -0.3, 0.3);
      low(q, { ...ground[i], lo: 5.2 }, false);
      for (const s of [-1, 1]) { q.box(TRIM, b.x + s * 0.68 - 0.09, b.x + s * 0.68 + 0.09, 0.24, 5.26, 0, 0.09); q.box('#6f7274', b.x + s * 1.05 - 0.15, b.x + s * 1.05 + 0.15, 4.1, 4.5, 0.05, 0.3); }
    } else { cellar(q, cellars[i]); low(q, ground[i], true); }
    low(q, mezz[i], false);
    tall(q, noble[i]);
    if (b.great) great(q, b.x); else hood(q, b.x);
    // field under the sill: plain panel, or leaves between two buttons
    q.box(TRIM, b.x - 1.16, b.x + 1.16, 11.72, 11.9, -0.3, 0.16);
    if (b.great) { panel(q, b.x - 0.7, b.x + 0.7, 11.1, 11.64, 0, 0.05); tendril(q, TRIM, b.x - 0.62, b.x + 0.62, 11.37, 0.36, 0.01); for (const s of [-1, 1]) { panel(q, b.x + s * 1.02 - 0.2, b.x + s * 1.02 + 0.2, 11.1, 11.64, 0, 0.05); } }
    else { field(q, b.x - 0.78, b.x + 0.78, 11.08, 11.66, 0, 0.05); for (const s of [-1, 1]) q.box(TRIM, b.x + s * 1.06 - 0.18, b.x + s * 1.06 + 0.18, 10.98, 11.72, 0, 0.09); }
    const o = top[i];
    q.pane(o, -0.22, SASH, 2, 2, 0.065);
    q.surround(TRIM, o, 0, 0.13, 0.07, 0.02);
    for (const s of [-1, 1]) pilaster(q, b.x + s * 0.94, 0.33, 18.76, 21.12, 0.1);
  });
  // blocks and bands between the windows
  const cut = [...bays.map((b): Pt2 => [b.x - 0.8, b.x + 0.8]), ...strips].sort((a, b) => a[0] - b[0]);
  let from = x0;
  for (const [a, b] of [...cut, [x1, x1] as Pt2]) {
    if (a - from > 0.12) {
      const strip = (v: number) => strips.some((s) => Math.abs(s[0] - v) < 0.01 || Math.abs(s[1] - v) < 0.01);
      for (const [y0, y1] of FIELDS) field(q, from + 0.02, a - 0.02, y0, y1, 0, 0.05);
      BANDS.forEach(([y0, y1], i) => {
        const [l, r] = [from - (i && from > x0 && !strip(from) ? 0.12 : 0), a + (i && a < x1 && !strip(a) ? 0.12 : 0)];
        if (i) field(q, l, r, y0 + 0.01, y1 - 0.01, 0, 0.09); else worm(q, l, r, y0, y1, 0, 0.12);
      });
      if (a - from > 0.5) panel(q, from + 0.06, a - 0.06, 9.42, 10.06, 0, 0.03);
      // foot of the wall between the cellar lights
      q.run([[from - 0.06, 0], [a + 0.06, 0]], [[0.2, -0.4], [0.2, 0.94], [0.16, 1.02], [0.14, 1.12], [0.06, 1.2], [0, 1.24]], TRIM);
      if (a - from > 0.6) panel(q, from + 0.36, a - 0.36, 18.98, 20.9, 0, 0.035);
    }
    from = b;
  }
  for (const b of bays) if (b.great) { q.run([[b.x - 0.86, 0], [b.x + 0.86, 0]], [[0.2, -0.4], [0.2, 0.94], [0.14, 1.06], [0, 1.14]], TRIM); }
  else if (!b.door) q.box(TRIM, b.x - 0.86, b.x + 0.86, -0.4, 0.62, 0, 0.12);
  for (const [a, b] of strips) {
    q.box(WALL, a, b, -0.4, 10.2, 0, 0.1); q.box(TRIM, a - 0.04, b + 0.04, -0.4, 1.24, 0, 0.24);
    for (const [y0, y1] of BANDS) worm(q, a - 0.05, b + 0.05, y0, y1, 0.1, 0.11);
    for (const [y0, y1] of FIELDS) field(q, a + 0.02, b - 0.02, y0, y1, 0.1, 0.05);
    panel(q, a + 0.08, b - 0.08, 9.42, 10.06, 0.1);
    q.box(TRIM, a, b, 10.98, 11.72, 0, 0.1); quoins(q, a, b, 11.9, 17.46, 0.62); q.box(TRIM, a - 0.06, b + 0.06, 17.46, 17.7, 0, 0.18);
    quoins(q, a, b, 18.78, 21.06, 0.57);
  }
  // teeth and running dogs of the belts
  teeth(q, TRIM, [[x0, 0], [x1, 0]], 10.4, 10.5, 0.2, 0.28, 0.16);
  fret(q, x0, x1, 6.38, 6.68, 0.12);
}

/** pier beside the gate: rusticated foot, pair of columns before the wall, block with pilasters under the cornice */
function pier(q: Part): void {
  const w = PIER[0][1] - PIER[0][0];
  // drawn on the wall of the house; the pier's faces lie OUT in front of it
  const face = (a: Pt2, b: Pt2, front: boolean): void => q.on(a, b, (f, l) => {
    f.flat(WALL, 0, l, -0.4, 10.3, 0);
    f.run([[-0.26, 0], [l + 0.26, 0]], [[0.26, -0.4], [0.26, 0.96], [0.2, 1.04], [0.18, 1.12], [0.08, 1.2], [0, 1.26]], TRIM);
    for (const [y0, y1] of BANDS) worm(f, front ? -0.14 : 0, l + 0.14 * (front ? 1 : 0), y0, y1, 0, 0.14);
    for (const [y0, y1] of FIELDS) field(f, 0.04, l - 0.04, y0, y1, 0, 0.05);
    // frieze with grooves and buttons
    const n = front ? 2 : 1;
    f.detail(0.05, () => { for (let i = 0; i < n; i++) { const x = (l * (i + 0.5)) / n; f.arc(TRIM, x, 9.78, 0, 0.22, 0, 0.06, 0, Math.PI * 2, 18); f.arc(TRIM, x, 9.78, 0.11, 0.17, 0.06, 0.09, 0, Math.PI * 2, 18); for (const s of [-1, 1]) { const u = x + s * Math.min(0.52, l * 0.36); f.box(TRIM, u - 0.17, u + 0.17, 9.42, 10.12, 0, 0.05); for (const g of [-0.09, 0, 0.09]) f.box(SHADE, u + g - 0.02, u + g + 0.02, 9.5, 10.06, 0.05, 0.054); } } });
    fret(f, 0, l, 6.38, 6.68, 0.12);
    teeth(f, TRIM, [[0, 0], [l, 0]], 10.4, 10.5, 0.2, 0.28, 0.16);
    // pedestal of the columns
    f.flat(TRIM, 0, l, 10.9, 11.86, 0); f.run([[0, 0], [l, 0]], [[0, 11.7], [0.06, 11.74], [0.08, 11.8], [0.08, 11.86], [0, 11.88]], TRIM); f.run([[0, 0], [l, 0]], [[0.06, 10.96], [0.06, 11.12], [0, 11.18]], TRIM);
    // storey under the cornice
    f.flat(WALL, 0, l, 17.5, 21.6, 0);
    if (front) for (const x of [0.36, l - 0.36]) pilaster(f, x, 0.44, 18.78, 21.12, 0.1, 0, false); else pilaster(f, l - 0.3, 0.4, 18.78, 21.12, 0.08, 0, false);
    if (front) panel(f, 0.86, l - 0.86, 18.98, 20.92, 0, 0.05, 0.07); else panel(f, 0.12, l - 0.62, 18.98, 20.92, 0, 0.04);
    if (front) waves(f, TRIM, 0, l, 18.32, 18.52, 0.14, 0.03);
  });
  face([0, 0], [0, OUT], false); face([0, OUT], [w, OUT], true); face([w, OUT], [w, 0], false);
  q.box(TRIM, 0, w, 11.84, 11.88, 0, OUT);
  // wall behind the columns with its own pilasters, soffit of the entablature
  q.box(WALL, 0, w, 11.88, 17.5, 0, 0.25);
  q.quad(TRIM, [0, 17.5, 0], [w, 17.5, 0], [w, 17.5, OUT], [0, 17.5, OUT], 0.72);
  for (const x of [w / 2 - 0.72, w / 2 + 0.72]) {
    column(q, x, 0.74, 11.88, 17.5);
    q.box(TRIM, x - 0.36, x + 0.36, 11.88, 12.36, 0.25, 0.36); q.box(TRIM, x - 0.32, x + 0.32, 12.36, 17.0, 0.25, 0.31); q.box(TRIM, x - 0.38, x + 0.38, 16.52, 17.5, 0.25, 0.4);
  }
  q.box(TRIM, 0, w, 13.62, 13.74, 0.25, 0.33);
}

/** balustrade over the cornice, open over the windows */
function parapet(q: Part, x0: number, x1: number, open: number[]): void {
  let from = x0;
  for (const x of [...open, x1 + 0.72]) {
    const to = Math.min(x1, x - 0.72);
    q.box(TRIM, from, to, 22.7, 24.0, -0.32, -0.04, true); q.box(TRIM, from, to, 23.98, 24.15, -0.38, 0.03, true); panel(q, from + 0.14, to - 0.14, 23.0, 23.84, -0.04, 0.03);
    if (x < x1) { rail(q, x - 0.72, x + 0.72, 22.76, 24.0, -0.18, 0.26, 6); q.box(TRIM, x - 0.72, x + 0.72, 23.98, 24.15, -0.38, 0.03, true); }
    from = x + 0.72;
  }
}

const plate = (q: Part, x: number, y: number, rows: string[]): void => {
  const w = Math.max(...rows.map((r) => r.length)) * 0.0255 + 0.07;
  q.box('#eceae2', x - w - 0.02, x + w + 0.02, y - 0.03, y + 0.15 * rows.length + 0.05, 0.06, 0.085); q.box('#1f2f63', x - w, x + w, y - 0.01, y + 0.15 * rows.length + 0.03, 0.085, 0.095);
  rows.forEach((r, i) => q.text('#f1f0ea', r, x, y + 0.03 + 0.15 * (rows.length - 1 - i), 0.065, 0.095, 0.005));
};

const plan = { RING: survey.RING, COURTS: survey.COURTS, WALLS: survey.WALLS, FACES: survey.FACES };

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'palais-larisch-moennich';
  const p = new Part();
  const row = Array.from({ length: 6 }, (_, i) => 1.75 + 3.02 * i);
  p.on(L, C, (q, l) => {
    street(q, 0, l, [...row.map((x, i): Bay => ({ x, door: i === 2 })), { x: 21.5, great: true }], [[18.37, 19.33]]);
    parapet(q, 0, l - 2.2, [...row, 21.5]);
    plate(q, 23.3, 4.42, ['1., LOTHRINGER-', 'STRASSE']);
  });
  p.on(J(0), J(PIER[0][0]), (q, l) => {
    street(q, 0, l, [{ x: 4.9, great: true }], []);
    waves(q, TRIM, 2.4, l, 18.32, 18.52, 0.14, 0.03);
    parapet(q, 2.2, l + 0.4, [4.75]);
    plate(q, 2.75, 4.42, ['1., JOHANNESGASSE']);
  });
  for (const [a, b] of PIER) p.on(J(a), J(b), pier);
  p.on(J(PIER[0][1]), J(PIER[1][0]), (q, l) => {
    const c = new Part();
    portal(c); noble(c); attic(c, (PIER[1][0] + PIER[1][1]) / 2 - MID);
    q.add(c, l / 2, 0, 0);
    q.box('#8d9693', 0, l, 22.6, 22.79, -0.6, 0.58);
    teeth(q, TRIM, [[l / 2 - H, 0.25], [l / 2 + H, 0.25]], 17.82, 17.92, 0.18, 0.26, 0.14);
  });
  const rest = SHORT - PIER[1][1];
  p.on(J(PIER[1][1]), E, (q, l) => {
    street(q, 0, l, [{ x: 2.2, great: true }], [[4.42, rest]]);
    waves(q, TRIM, 0, l, 18.32, 18.52, 0.14, 0.03);
    parapet(q, -0.4, l, [2.2]);
  });
  // the sill course stops at the door and at the gate
  const on10 = (v: number): Pt2 => [L[0] + ((C[0] - L[0]) * v) / LONG, L[1] + ((C[1] - L[1]) * v) / LONG];
  const all = line(0);
  p.run([L, on10(row[2] - 0.8)], SILL, TRIM); p.run([on10(row[2] + 0.8), ...all.slice(1, 6), J(MID - 1.74)], SILL, TRIM); p.run([J(MID + 1.74), ...all.slice(6)], SILL, TRIM);
  p.run(line(0), KEYBAND, TRIM);
  p.run(line(0), BELT, TRIM);
  p.run(line(0.25), STRING, TRIM);
  crown(p, line(0.55));
  tower(p);
  // strip of the neighbour's white front that the survey counts to this house
  p.on([581.23, 417.16], [582.06, 415.95], (q, l) => { q.flat(NEXT, 0, l, -0.4, 26.1, 0); joints(q, SHADE, 0, l, 0.6, 24.9, 0.46, [], 1.2); q.box(NEXT, 0, l, -0.4, 0.9, 0, 0.08); for (const y of [6.4, 10.4, 17.9]) q.run([[0, 0], [l, 0]], [[0, y], [0.1, y + 0.08], [0.16, y + 0.22], [0.16, y + 0.28], [0, y + 0.34]], NEXT); q.run([[0, 0], [l, 0]], [[0, 24.9], [0.1, 25.0], [0.12, 25.3], [0.5, 25.4], [0.52, 25.7], [0.66, 25.95], [0.66, 26.05], [0, 26.16]], NEXT); });
  p.on([582.06, 415.95], [581.88, 415.81], (q, l) => q.flat(NEXT, 0, l, -0.4, 26.12, 0));
  // the neighbour's side wall above our lower roof
  p.on([581.92, 415.78], [578.78, 413.62], (q, l) => q.flat(NEXT, 0, l, 22.6, 26.12, 0));
  const fronts = Array.from({ length: 24 }, (_, i) => 8 + i);
  snug(p, plan, fronts, [[2.7, 5.0], [7.3, 9.2], [11.9, 14.9], [18.9, 20.6]], { wall: '#d8d3c4', trim: '#e2ded1', sash: '#e8e6df', tile: 'tile#6d7073', flat: 'seam#8d9693', side: '#d3cec0' }, 22.7);
  const dir = (a: Pt2, b: Pt2): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const at = (a: Pt2, b: Pt2, s: number, d: number): Pt2 => { const u = dir(a, b); return [a[0] + u[0] * s + u[1] * d, a[1] + u[1] * s - u[0] * d]; };
  for (const s of [4, 14]) { const [x, z] = at(L, C, s, 6.4); stack(p, plan, x, z, 1.3, 4, turn(L, C)); }
  for (const s of [9.5, 19.5]) { const [x, z] = at(C, E, s, 6.6); stack(p, plan, x, z, 1.3, 4, turn(C, E)); }
  for (const s of [6.5, 10, 17]) skylight(p, plan, at(L, C, s, 3.2), dir(L, C), 0.9, 1.3);
  group.add(...backs(meshes(p, data, 'context-2449'), 0.15));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
