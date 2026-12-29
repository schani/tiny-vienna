import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { ionic } from '../../heroes/eastKit';
import { cartouche, helmet, leaf, lion, visage, type Strand } from '../../heroes/hofburgOrnament';
import { carve } from './chisel';
import { bands, passage, scroll } from '../../heroes/palaceKit';
import { armsPanel, ATTIC, BAND, BASE, bow, CELLAR, EAVE, ears, FIRST, FOURTH, FRAME, GROUND, groundWindow, hanging, hoodLine, LEDGE, lowerWall, MOULD, RUST, sash, SECOND, SHEET, shelf, sill, STONE, strut, teeth, THIRD, TRIM, WALL, warrior } from './parts';

/** Middle of the front on the Stubenring: seven bays between Ionic columns, two gabled blocks beside them, two bays with pairs of columns at the ends. */

export const P = 5.3;
/** wall behind the columns, axis and radius of the columns */
const [DEEP, COL, R] = [-1.25, -0.92, 0.8];
const GOLD: Mat = 'metal#c9a54e';

/** oval window: frame standing before the wall, glass at its bottom */
export function oval(p: Part, x: number, y: number, a: number, b: number, z: number, rim = 0.32, d = 0.2) {
  const n = 28;
  const at = (i: number, k: number): Pt2 => { const t = (i * 2 * Math.PI) / n; return [x + Math.cos(t) * (a + k), y + Math.sin(t) * (b + k)]; };
  const steps: Pt2[] = [[0, 0.02], [0, d * 0.7], [0.08, d], [0.18, d], [0.22, d * 0.6], [rim, d * 0.55], [rim, 0]];
  p.curve(() => { for (let i = 0; i < n; i++) for (let j = 0; j + 1 < steps.length; j++) p.quad(TRIM, [...at(i, steps[j][0]), z + steps[j][1]], [...at(i, steps[j + 1][0]), z + steps[j + 1][1]], [...at(i + 1, steps[j + 1][0]), z + steps[j + 1][1]], [...at(i + 1, steps[j][0]), z + steps[j][1]]); });
  for (let i = 0; i < n; i++) p.tri('sky#4b5f6e', [x, y, z + 0.02], [...at(i, 0), z + 0.02], [...at(i + 1, 0), z + 0.02]);
  p.box(FRAME, x - 0.05, x + 0.05, y - b, y + b, z + 0.02, z + 0.09);
  p.curve(() => { for (let i = 0; i < n; i++) p.quad(FRAME, [...at(i, -0.09), z + 0.07], [...at(i, 0), z + 0.07], [...at(i + 1, 0), z + 0.07], [...at(i + 1, -0.09), z + 0.07]); });
}

/** one bay between columns; `side`: the plainer kind at the ends */
function bay(p: Part, x: number, side: boolean, z = DEEP) {
  const at = (w: number, [lo, hi]: Pt2, arch = false): Win => ({ x, w, lo, hi, arch });
  // fourth floor: pair of lights with a stone post
  sash(p, at(1.6, FOURTH), z - 0.3, 0.66);
  p.box(TRIM, x - 0.13, x + 0.13, FOURTH[0], FOURTH[1], z - 0.25, z + 0.03);
  ears(p, at(1.6, FOURTH), z, false, 0.18);
  sill(p, x, 2.55, FOURTH[0], z, 0.24);
  // third floor: arch or oval under two halves of a round gable
  const y = 20.55;
  for (const s of [-1, 1]) {
    const arc = bow(x, y - 0.72, 1.62, Math.PI / 2 + s * -1.02, Math.PI / 2 + s * -0.42, 7);
    const o = s > 0 ? arc.reverse() : arc;
    hoodLine(p, TRIM, s > 0 ? [...o, [x + 1.78, y + 0.13]] : [[x - 1.78, y + 0.13], ...o], z, [[0, 0], [0.16, 0.02], [0.18, 0.1], [0.36, 0.14], [0.4, 0.3], [0, 0.33]]);
    // short pilaster with a scroll on its shelf
    p.box(TRIM, x + s * 1.42 - 0.17, x + s * 1.42 + 0.17, THIRD[0] - 0.02, y + 0.05, z, z + 0.14);
    p.detail(0.07, () => { for (const i of [-1, 1]) p.box('#cfc6b2', x + s * 1.42 + i * 0.06 - 0.02, x + s * 1.42 + i * 0.06 + 0.02, THIRD[0] + 0.5, y - 0.2, z + 0.14, z + 0.143); });
    p.box(TRIM, x + s * 1.42 - 0.24, x + s * 1.42 + 0.24, y - 0.02, y + 0.13, z, z + 0.24);
    scroll(p, TRIM, x + s * 1.42, THIRD[0], THIRD[0] + 0.75, z + 0.1, 0.24, 0.3);
    scroll(p, TRIM, x + s * 1.42, 17.05, 18.12, z, 0.4, 0.32);
  }
  hoodLine(p, TRIM, [[x - 1.85, 18.1], [x - 1.0, 18.1], [x - 0.82, side ? 18.1 : 18], [x + 0.82, side ? 18.1 : 18], [x + 1.0, 18.1], [x + 1.85, 18.1]], z, [[0, 0], [0.2, 0.02], [0.24, 0.1], [0.44, 0.14], [0.46, 0.3], [0, 0.33]]);
  if (side) {
    sash(p, at(1.35, THIRD, true), z - 0.3);
    p.surround(TRIM, at(1.35, THIRD, true), z, 0.2, 0.1, 0);
    p.prism(TRIM, [[x - 0.14, THIRD[1] - 0.05], [x + 0.14, THIRD[1] - 0.05], [x + 0.26, y + 0.95], [x - 0.26, y + 0.95]], z, z + 0.3);
    sash(p, at(1.35, SECOND), z - 0.3, 0.72);
    ears(p, at(1.35, SECOND), z, false, 0.24);
    carve(p, TRIM, cartouche(x, 17.25, z + 0.05, 1.7, 0.85), 1);
  } else {
    oval(p, x, 19.72, 0.62, 0.86, z);
    // helmeted head with wings of laurel
    warrior(p, TRIM, x, y + 0.05, z + 0.18, 1.35, 1);
    const l: Strand[] = [];
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) l.push(leaf([[x + s * 0.25, y + 0.25 - i * 0.05, z + 0.1], [x + s * (0.5 + i * 0.14), y + 0.34 - i * 0.12, z + 0.2], [x + s * (0.72 + i * 0.16), y + 0.2 - i * 0.2, z + 0.08]], 0.09));
    carve(p, TRIM, l, 1);
    const o = at(1.8, [SECOND[0], 17.05], true);
    sash(p, o, z - 0.3, 0.66, true);
    p.surround(TRIM, o, z, 0.24, 0.12, 0);
    p.prism(TRIM, [[x - 0.17, 16.98], [x + 0.17, 16.98], [x + 0.34, 18.02], [x - 0.34, 18.02]], z, z + 0.34);
  }
  for (const s of [-1, 1]) p.box(TRIM, x + s * 1.42 - 0.2, x + s * 1.42 + 0.2, LEDGE + 0.2, 17.05, z, z + 0.09);
  // balustrade before the window
  const f = z === DEEP ? 0 : 0.34;
  p.balustrade(TRIM, x - P / 2 + 1.22, x + P / 2 - 1.22, LEDGE + 0.18, 0.86, f - 0.14, 0.31, 0.26);
  for (const s of [-1, 1]) p.box(TRIM, x + s * (P / 2 - 1.2) - 0.15, x + s * (P / 2 - 1.2) + 0.15, LEDGE + 0.18, LEDGE + 1.06, f - 0.3, f + 0.02, true);
}
/** openings of a bay in the wall behind the columns */
const holes = (x: number, side: boolean): Win[] => [
  { x, w: 1.6, lo: FOURTH[0], hi: FOURTH[1] },
  ...(side ? [{ x, w: 1.35, lo: THIRD[0], hi: THIRD[1], arch: true }, { x, w: 1.35, lo: SECOND[0], hi: SECOND[1] }] : [{ x, w: 1.8, lo: SECOND[0], hi: 17.05, arch: true }]),
];
/** wall set back behind columns from x0 to x1 */
function niche(p: Part, x0: number, x1: number, list: Win[]) {
  for (const [a, b] of [[LEDGE, 17.6], [17.6, 21.7], [21.7, BAND]]) p.wall(WALL, x0, x1, a, b, list.filter((o) => o.lo > a && o.lo < b), DEEP, 0.32);
  p.quad(TRIM, [x0, LEDGE + 0.18, 0.05], [x1, LEDGE + 0.18, 0.05], [x1, LEDGE + 0.18, DEEP], [x0, LEDGE + 0.18, DEEP]);
  p.quad(TRIM, [x0, BAND, DEEP], [x1, BAND, DEEP], [x1, BAND, 0], [x0, BAND, 0], 0.66);
  p.quad(WALL, [x0, LEDGE, 0], [x0, LEDGE, DEEP], [x0, BAND, DEEP], [x0, BAND, 0], 0.9);
  p.quad(WALL, [x1, LEDGE, DEEP], [x1, LEDGE, 0], [x1, BAND, 0], [x1, BAND, DEEP], 0.9);
}
/** Ionic column with a garland between the scrolls */
function pillar(p: Part, x: number) {
  ionic(p, TRIM, x, COL, LEDGE + 0.18, BAND, R, false, 22);
  const l: Strand[] = [];
  for (const s of [-1, 1]) l.push(leaf([[x + s * 0.55, BAND - 0.75, COL + 0.82], [x + s * 0.42, BAND - 1.1, COL + 0.9], [x + s * 0.5, BAND - 1.55, COL + 0.8]], 0.12));
  l.push(...helmet(x, BAND - 1.35, COL + 0.7, 0.5).slice(0, 2));
  carve(p, TRIM, l, 1);
}
const windows = (xs: number[], w: number, [lo, hi]: Pt2) => xs.map((x): Win => ({ x, w, lo, hi }));
const first = (p: Part, xs: number[], w: number) => { for (const x of xs) { sash(p, { x, w, lo: FIRST[0], hi: FIRST[1] }, -0.32, 0.7); sill(p, x, w + 0.24, FIRST[0], 0, 0.12, 0.1); } };
function atticWindow(p: Part, x: number, w: number) {
  const o: Win = { x, w, lo: ATTIC[0], hi: ATTIC[1] };
  sash(p, o, -0.3, 0.98);
  ears(p, o, 0, false, 0.16, 0.06);
  sill(p, x, w + 0.6, ATTIC[0], 0, 0.2, 0.12);
}

/** round-arched door with an iron fan in its head; dark hall behind glass, or open to the court */
function gate(p: Part, x: number, z: number, open: boolean) {
  const [w, crown] = [2.9, 6.55];
  const spring = crown - w / 2;
  if (!open) {
    p.flat('warm#39444c', x - w / 2, x + w / 2, 0.24, spring - 0.3, z - 0.55);
    p.box(FRAME, x - 0.04, x + 0.04, 0.24, spring - 0.3, z - 0.55, z - 0.48);
    for (const s of [-1, 1]) p.box(FRAME, x + s * w * 0.27 - 0.03, x + s * w * 0.27 + 0.03, 0.24, spring - 0.3, z - 0.55, z - 0.48);
    p.box(FRAME, x - w / 2, x + w / 2, 2.7, 2.8, z - 0.55, z - 0.46);
    p.box(BASE, x - w / 2, x + w / 2, 0.2, 0.3, z - 0.9, z + 0.1);
  }
  p.box(FRAME, x - w / 2, x + w / 2, spring - 0.3, spring - 0.08, z - 0.5, z - 0.3);
  if (!open) {
    const n = 14;
    for (let i = 0; i < n; i++) p.tri('glass#2e383f', [x, spring - 0.1, z - 0.55], [x + Math.cos((Math.PI * i) / n) * (w / 2), spring + Math.sin((Math.PI * i) / n) * (w / 2), z - 0.55], [x + Math.cos((Math.PI * (i + 1)) / n) * (w / 2), spring + Math.sin((Math.PI * (i + 1)) / n) * (w / 2), z - 0.55]);
  }
  p.detail(0.09, () => {
    for (let i = 0; i <= 16; i++) {
      const a = (Math.PI * i) / 16;
      p.limb(FRAME, [x + Math.cos(a) * 0.42, spring - 0.08 + Math.sin(a) * 0.42, z - 0.4], [x + Math.cos(a) * 1.4, spring - 0.08 + Math.sin(a) * 1.4, z - 0.4], 0.022, 0.03, 4);
    }
    for (const r of [0.42, 0.95]) p.arc(FRAME, x, spring - 0.08, r - 0.025, r + 0.025, z - 0.42, z - 0.38);
  });
}
/** wedge stones round the arch */
function archStones(p: Part, m: Mat, x: number, z: number, r0: number, r1: number, spring: number, n: number, d: number) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [(Math.PI * (i + 0.03)) / n, (Math.PI * (i + 0.97)) / n];
    const out = i === (n - 1) / 2 ? 1.16 : i % 2 ? 1 : 1.08;
    const q = (r: number, t: number): Pt2 => [x + Math.cos(t) * r, spring + Math.sin(t) * r];
    p.prism(m, [q(r0, a), q(r1 * out, a), q(r1 * out, b), q(r0, b)], z, z + d + (i % 2 ? 0 : 0.06));
  }
}

/** portal of warm stone: arch between two banded columns, two pieces of a round gable for the seated warriors, arms between them */
function portal(p: Part, x: number) {
  const q = new Part();
  const W = 3.32;
  const door: Win = { x: 0, w: 2.9, lo: 0.2, hi: 6.55, arch: true };
  q.wall(STONE, -W, W, 0.2, 8.32, [door], 0.42, 1.0);
  for (const s of [-1, 1]) q.on(s > 0 ? [W, 0.42] : [-W, 0], s > 0 ? [W, 0] : [-W, 0.42], (e, l) => e.flat(STONE, 0, l, 0.2, 8.32, 0));
  bands(q, STONE, -W, W, 1.2, 6.4, 0.42, 0.07, 0.65, [{ ...door, w: 4.3, hi: 7.3 }], 0.06);
  archStones(q, STONE, 0, 0.42, 1.45, 2.25, 5.1, 9, 0.14);
  gate(q, 0, 0.2, true);
  // vaulted way to a glazed door; the court lies behind it
  passage(q, [0, -0.55], [0, -8], 2.9, 6.55, STONE);
  q.flat(FRAME, -1.45, 1.45, 0.2, 6.6, -7.9);
  for (const e of [-1, 1]) q.pane({ x: e * 0.7, w: 1.2, lo: 0.35, hi: 3 }, -7.86, FRAME, 2, 3, 0.07, '#5b5a4a');
  q.pane({ x: 0, w: 2.6, lo: 3.15, hi: 4.9 }, -7.86, FRAME, 4, 1, 0.07, '#5b5a4a');
  for (const s of [-1, 1]) {
    const u = s * 2.58;
    // block under the column, set at an angle
    q.box(BASE, u - 0.78, u + 0.78, 0.2, 1.05, 0.3, 1.52);
    q.box(STONE, u - 0.72, u + 0.72, 1.05, 1.2, 0.3, 1.46);
    q.lathe(STONE, [[0.7, 1.2], [0.72, 1.32], [0.62, 1.42], [0.6, 1.5], [0.56, 1.56]], u, 0.82, 28);
    for (let i = 0; i < 8; i++) {
      const y = 1.56 + i * 0.66;
      const r = 0.62 - i * 0.008;
      if (i < 7) q.lathe(STONE, [[r - 0.09, y], [r, y + 0.04], [r, y + 0.56], [r - 0.09, y + 0.6], [r - 0.09, y + 0.66]], u, 0.82, 28);
    }
    q.lathe(STONE, [[0.5, 6.18], [0.5, 6.7], [0.58, 6.74], [0.58, 6.84], [0.5, 6.88]], u, 0.82, 28);
    // capital with hanging cloth
    q.box(STONE, u - 0.52, u + 0.52, 6.88, 7.74, 0.42, 1.3);
    q.detail(0.1, () => { for (let i = -3; i <= 3; i++) q.box('#c9bca2', u + i * 0.13 - 0.02, u + i * 0.13 + 0.02, 6.98, 7.45, 1.3, 1.306); });
    q.box(STONE, u - 0.66, u + 0.66, 7.74, 7.94, 0.3, 1.46);
    scroll(q, STONE, u, 6.95, 7.72, 1.28, 0.2, 0.36);
    // quarter of a round gable that rises outward from the arch
    const arc = Array.from({ length: 9 }, (_, i): Pt2 => { const t = i / 8; return [s * (1.72 + t * 1.75), 9.2 + 1.15 * Math.sin(Math.PI * (0.32 + 0.62 * (1 - t)) ) - 0.55 * t]; });
    const line = s > 0 ? arc : [...arc].reverse();
    hoodLine(q, STONE, line, 0.42, [[0, -0.25], [0.55, -0.22], [0.62, -0.05], [0.95, 0], [1.08, 0.08], [1.08, 0.3], [0, 0.34]]);
    for (let i = 0; i + 1 < line.length; i++) q.quad(STONE, [line[i][0], 8.7, 0.8], [line[i + 1][0], 8.7, 0.8], [...line[i + 1], 0.8], [...line[i], 0.8]);
    q.box(STONE, s > 0 ? 1.7 : -3.46, s > 0 ? 3.46 : -1.7, 8.7, 9.25, 0, 0.78);
  }
  // entablature stepping out over the columns
  const plan: Pt2[] = [[-W, 0], [-W, 1.3], [-1.86, 1.3], [-1.86, 0.5], [1.86, 0.5], [1.86, 1.3], [W, 1.3], [W, 0]];
  q.run(plan, [[0, 7.94], [0.04, 7.96], [0.04, 8.2], [0.12, 8.24], [0.14, 8.36], [0.28, 8.42], [0.32, 8.6], [0.34, 8.7], [-0.9, 8.74]], [STONE, STONE, STONE, STONE, STONE, STONE, STONE, SHEET]);
  q.box(STONE, -1.7, 1.7, 8.7, 9.05, 0, 0.7);
  // helmets, shield and lion's skin heaped over the arch
  const l: Strand[] = [...lion(-0.15, 9.65, 0.62, 0.42), ...cartouche(0.75, 9.45, 0.55, 1.3, 0.8), ...helmet(-0.95, 9.1, 0.55, 0.75)];
  for (let i = 0; i < 9; i++) l.push(leaf([[-1.5 + i * 0.36, 9.05, 0.62], [-1.42 + i * 0.36, 9.32 + 0.16 * Math.sin(i * 2.1), 0.85], [-1.2 + i * 0.36, 9.18, 0.72]], 0.17));
  l.push({ pts: [[-1.6, 9.2, 0.45], [0, 9.5, 0.4], [1.6, 9.35, 0.45]], r: [0.2, 0.42, 0.18], n: 9 }, { pts: [[-0.2, 9.2, 0.6], [0.5, 10.05, 0.6]], r: [0.05, 0.05], n: 6 });
  carve(q, STONE, l, 1);
  p.add(q, x, 0, 0);
}

/** keystone over the doors: closed helmet with plumes falling to both sides, a pointed shield under it */
function visor(p: Part, x: number, y: number) {
  p.prism(STONE, [[x - 0.34, y], [x + 0.34, y], [x + 0.52, y + 1.75], [x - 0.52, y + 1.75]], 0, 0.2);
  const s = (r: number[], ...pts: V3[]): Strand => ({ pts: pts.map(([a, b, d]): V3 => [x + a, y + b, 0.16 + d]), r });
  const l = [
    s([0.04, 0.2, 0.27, 0.24, 0.1], [0, -0.12, 0.1], [0, 0.1, 0.12], [0, 0.42, 0.1], [0, 0.62, 0.08], [0, 0.72, 0.05]),
    s([0.16, 0.3, 0.33, 0.27, 0.08], [0, 0.62, 0.16], [0, 0.78, 0.18], [0, 1.05, 0.16], [0, 1.28, 0.1], [0, 1.42, 0.05]),
    ...[0.8, 0.9, 1.0].map((h, i) => s([0.02, 0.045, 0.045, 0.02], [-0.28, h + 0.06, 0.28], [-0.12, h - 0.02, 0.5 - i * 0.02], [0.12, h - 0.02, 0.5 - i * 0.02], [0.28, h + 0.06, 0.28])),
    s([0.05, 0.07, 0.05], [0, 0.72, 0.46], [0, 1.0, 0.52], [0, 1.4, 0.26]),
  ];
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) l.push(s([0.05, 0.13, 0.12, 0.02], [0, 1.42 - i * 0.03, 0.1 + i * 0.03], [e * (0.22 + i * 0.05), 1.6 - i * 0.09, 0.16 + i * 0.03], [e * (0.42 + i * 0.03), 1.4 - i * 0.13, 0.14], [e * (0.5 - i * 0.03), 1.12 - i * 0.1, 0.06]));
  carve(p, STONE, l, 2);
}

/** seven bays between eight columns */
export function colonnade(p: Part, len: number) {
  const c = len / 2;
  const xs = [-3, -2, -1, 0, 1, 2, 3].map((i) => c + i * P);
  // openings for the two portals and the three doors between them
  const doors = [1, 2, 3, 4, 5].map((i): Win => ({ x: xs[i], w: 2.9, lo: 0.24, hi: 6.55, arch: true }));
  const low = [xs[0], xs[6]];
  const wide = doors.map((o, i): Win => (i % 4 ? o : { ...o, w: 5.4, arch: false, hi: 8 }));
  const lights = low.map((x): Win => ({ x, w: 1.35, lo: CELLAR[0], hi: CELLAR[1] }));
  p.wall(BASE, 0, len, 0.2, 2.3, [...lights, ...wide.map((o) => ({ ...o, hi: 2.3, arch: false }))], 0.14, 0.6);
  for (const o of lights) {
    p.flat('#2b2f33', o.x - 0.68, o.x + 0.68, o.lo, o.hi, -0.2);
    p.detail(0.064, () => { for (let i = 0; i <= 8; i++) p.box('#d5d5cf', o.x - 0.63 + i * 0.158 - 0.014, o.x - 0.63 + i * 0.158 + 0.014, o.lo, o.hi, 0, 0.028); });
  }
  const all = [...low.map((x): Win => ({ x, w: 1.5, lo: GROUND[0], hi: GROUND[1] })), ...wide].sort((a, b) => a.x - b.x);
  p.wall(RUST, 0, len, 2.3, MOULD, all, 0, 0.6);
  bands(p, RUST, 0, len, 2.36, MOULD, 0, 0.1, 0.71, all.map((o) => (o.arch ? { ...o, w: 4.1, hi: 7.15 } : { ...o, w: o.w + 0.02 })), 0.07);
  low.forEach((x, i) => groundWindow(p, x, i * 3 + 1));
  for (const i of [2, 3, 4]) {
    archStones(p, RUST, xs[i], 0, 1.45, 2.05, 5.1, 9, 0.1);
    for (const s of [-1, 1]) for (let y = 2.36; y < 4.9; y += 0.71) p.box(RUST, xs[i] + (s > 0 ? 1.45 : -2.05), xs[i] + (s > 0 ? 2.05 : -1.45), y, y + 0.64, 0, 0.1);
    gate(p, xs[i], 0, false);
    visor(p, xs[i], 6.45);
  }
  portal(p, xs[1]);
  portal(p, xs[5]);
  p.wall(WALL, 0, len, MOULD, LEDGE, windows(xs, 1.55, FIRST), 0, 0.34);
  first(p, xs, 1.55);
  niche(p, 0, len, xs.flatMap((x, i) => holes(x, i % 6 === 0)));
  xs.forEach((x, i) => bay(p, x, i % 6 === 0));
  for (let i = 0; i < 8; i++) pillar(p, c + (i - 3.5) * P);
  // attic storey: windows between panels of arms, brackets over the windows
  p.wall(WALL, 0, len, BAND, EAVE, windows(xs, 1.55, ATTIC), 0, 0.32);
  for (const x of xs) {
    atticWindow(p, x, 1.55);
    scroll(p, TRIM, x, ATTIC[1] + 0.12, EAVE, 0, 0.62, 0.52);
    p.box(TRIM, x - 1.3, x + 1.3, ATTIC[1] + 0.52, ATTIC[1] + 0.6, 0, 0.07);
  }
  for (let i = 0; i < 8; i++) armsPanel(p, Math.min(len - 0.9, Math.max(0.9, c + (i - 3.5) * P)), ATTIC[0] - 0.1, ATTIC[1] + 0.05, i % 7 ? 2.1 : 1.6, 0, i + 2);
  teeth(p, len);
  // parapet with the dedication in gilded letters; the eagle over it stands in sculptures.json
  const [y0, y1, z] = [EAVE + 0.7, 34.5, -0.75];
  p.box(WALL, 0, len, y0, y1, z - 0.6, z, true);
  p.box(TRIM, 0, len, y1 - 0.12, y1 + 0.04, z - 0.66, z + 0.06, true);
  p.box(SHEET, 0, len, y1 + 0.04, y1 + 0.07, z - 0.68, z + 0.08, true);
  p.box(TRIM, 0, len, y0, y0 + 0.5, z, z + 0.1);
  p.text(GOLD, 'SVMMIS', c, 33.3, 0.44, z, 0.03, 7.4, true);
  p.text(GOLD, 'IMPERATORIS ET REGIS FRANCISCI JOSEPHI I. AVSPICIIS', c, 32.68, 0.44, z, 0.03, 6.9, true);
  p.text(GOLD, 'ANNO MCMXII AEDIFICATVM', c, 32.06, 0.44, z, 0.03, 7.4, true);
  // slanting poles for flags on the cornice
  for (const s of [-1, 1]) p.limb('#6d7270', [c + s * 11, EAVE + 0.75, 0.3], [c + s * 11.4, EAVE + 2.1, 1.3], 0.05, 0.04, 6);
}

/** balcony before the second floor of the gabled blocks */
function balcony(p: Part, c: number) {
  // balcony on six brackets
  const [b, d] = [6.45, 1.15];
  p.box(TRIM, c - b, c + b, LEDGE - 0.18, LEDGE + 0.1, 0, d);
  p.box(TRIM, c - b + 0.1, c + b - 0.1, LEDGE - 0.32, LEDGE - 0.18, 0, d - 0.12);
  p.box(TRIM, c - b - 0.05, c + b + 0.05, LEDGE + 0.1, LEDGE + 0.2, 0, d + 0.06);
  for (let i = 0; i < 6; i++) scroll(p, TRIM, c + (i - 2.5) * 2.42, LEDGE - 1.5, LEDGE - 0.32, 0, d - 0.2, 0.56);
  const posts = [-b + 0.15, -2.14, 2.14, b - 0.15];
  for (const u of posts) p.box(TRIM, c + u - 0.42 + (Math.abs(u) > 5 ? 0.25 : 0), c + u + 0.42 - (Math.abs(u) > 5 ? 0.25 : 0), LEDGE + 0.2, LEDGE + 1.1, d - 0.28, d, true);
  for (let i = 0; i < 3; i++) p.balustrade(TRIM, c + posts[i] + (i ? 0.42 : 0.17), c + posts[i + 1] - (i < 2 ? 0.42 : 0.17), LEDGE + 0.2, 0.9, d - 0.14, 0.29, 0.24);
  for (const s of [-1, 1]) p.on(s > 0 ? [c + b, d] : [c - b, 0], s > 0 ? [c + b, 0] : [c - b, d], (q, l) => q.balustrade(TRIM, 0.05, l - 0.05, LEDGE + 0.2, 0.9, -0.14, 0.27, 0.24));
}
/** block with a gable: three axes, hanging arms between them, balcony */
export function gabled(p: Part, len: number, heads: number, river = false) {
  const c = len / 2;
  const xs = [-1, 0, 1].map((i) => c + i * 4.28);
  lowerWall(p, len, xs, [], 1.5, heads, river);
  const w = 1.4;
  for (const [a, b, f, v] of [[MOULD, LEDGE, FIRST, w], [LEDGE, 17.6, SECOND, w], [17.6, 21.7, THIRD, w], [21.7, BAND, FOURTH, w], [BAND, EAVE, ATTIC, 1.25]] as [number, number, Pt2, number][]) p.wall(WALL, 0, len, a, b, windows(xs, v, f), 0, 0.34);
  first(p, xs, w);
  xs.forEach((x, i) => {
    const [o2, o3, o4] = [SECOND, THIRD, FOURTH].map(([lo, hi]): Win => ({ x, w, lo, hi }));
    sash(p, o2, -0.32, 0.72);
    ears(p, o2, 0, false, 0.22);
    // pointed hood in the middle, waves beside it
    const y = SECOND[1] + 0.62;
    const h = w / 2 + 0.62;
    const mid: Pt2[] = i === 1 ? [[x - 0.55, y + 0.1], [x, y + 0.55], [x + 0.55, y + 0.1]] : [[x - 0.6, y + 0.02], [x - 0.42, y + 0.3], [x - 0.2, y + 0.4], [x, y + 0.42], [x + 0.2, y + 0.4], [x + 0.42, y + 0.3], [x + 0.6, y + 0.02]];
    hoodLine(p, TRIM, [[x - h, y], [x - 0.72, y], ...mid, [x + 0.72, y], [x + h, y]], 0, [[0, 0], [0.14, 0.02], [0.16, 0.1], [0.34, 0.14], [0.38, 0.28], [0, 0.31]]);
    p.box(TRIM, x - h + 0.18, x + h - 0.18, SECOND[1] + 0.24, y, 0, 0.08);
    for (const s of [-1, 1]) scroll(p, TRIM, x + s * (h - 0.2), y - 0.5, y, 0, 0.26, 0.2);
    sash(p, o3, -0.32, 0.66);
    ears(p, o3, 0, true, 0.22);
    sill(p, x, w + 0.95, THIRD[0], 0, 0.26);
    shelf(p, x, w + 1.15, THIRD[1] + 0.72, 0, 0.42);
    sash(p, o4, -0.32, 0.66);
    ears(p, o4, 0, false, 0.22);
    sill(p, x, w + 0.8, FOURTH[0], 0, 0.24);
    atticWindow(p, x, 1.25);
    for (const s of [-1, 1]) p.box(TRIM, x + s * 1.3 - 0.05, x + s * 1.3 + 0.05, LEDGE + 1.2, BAND, 0, 0.05);
  });
  for (const s of [-1, 1]) {
    if (!river) hanging(p, c + s * 2.14, 14.5, 25.6, 0, 1.45, heads + (s > 0 ? 1 : 0));
    armsPanel(p, c + s * 2.14, ATTIC[0] - 0.1, ATTIC[1] + 0.2, 1.5, 0, heads + s);
    carve(p, TRIM, visage(c + s * 2.14, ATTIC[1] - 0.05, 0.12, 0.26), 1);
    // smooth corner strips
    p.box(WALL, s > 0 ? len - 1.55 : 0.02, s > 0 ? len - 0.02 : 1.55, LEDGE + 0.18, BAND, 0, 0.06);
  }
  teeth(p, len);
  if (!river) balcony(p, c);
  // gable: field, sloping cornice with teeth, attic behind it with places for the bronze groups
  const y = EAVE + 0.72;
  const [h, top] = [len / 2 + 0.35, 35.6];
  p.tri(WALL, [c - h, y, 0], [c + h, y, 0], [c, top - 0.5, 0]);
  const rake: Pt2[] = [[0, -0.62], [0.12, -0.6], [0.14, -0.42], [0.55, -0.38], [0.86, -0.34], [0.88, -0.08], [1.1, 0.02], [1.18, 0.16], [0, 0.2]];
  hoodLine(p, TRIM, [[c - h - 0.75, y + 0.02], [c, top], [c + h + 0.75, y + 0.02]], 0, rake);
  // towards the river an oval window lies in the field
  if (river) oval(p, c, y + 1.75, 1.0, 0.68, 0, 0.32, 0.24);
  const slope = (top - y) / (h + 0.75);
  for (const s of [-1, 1]) for (let i = 1; i < 13; i++) {
    const u = c + s * i * 0.62;
    const v = top - i * 0.62 * slope - 0.62;
    p.box(TRIM, u - 0.15, u + 0.15, v, v + 0.24, 0, 0.48);
  }
  for (const [x0, x1, t, z] of [[c - h + 0.3, c - 4.2, 35.0, -0.5], [c - 4.2, c + 4.2, 35.95, -0.35], [c + 4.2, c + h - 0.3, 35.0, -0.5]]) {
    p.box(WALL, x0, x1, y, t, z - 1.1, z, true);
    p.box(TRIM, x0 - 0.05, x1 + 0.05, t, t + 0.12, z - 1.16, z + 0.07, true);
    p.box(SHEET, x0 - 0.06, x1 + 0.06, t + 0.12, t + 0.15, z - 1.18, z + 0.09, true);
  }
}

/** middle of the river side: flat strips with Ionic scrolls between seven bays, a low storey over the cornice */
export function riverFront(p: Part, len: number) {
  const c = len / 2;
  const xs = [-3, -2, -1, 0, 1, 2, 3].map((i) => c + i * P);
  lowerWall(p, len, xs, [], 1.5, 40, true);
  p.wall(WALL, 0, len, MOULD, LEDGE, windows(xs, 1.4, FIRST), 0, 0.34);
  first(p, xs, 1.4);
  const list = xs.flatMap((x) => holes(x, true));
  for (const [a, b] of [[LEDGE, 17.6], [17.6, 21.7], [21.7, BAND]]) p.wall(WALL, 0, len, a, b, list.filter((o) => o.lo > a && o.lo < b), 0, 0.32);
  p.wall(WALL, 0, len, BAND, EAVE, windows(xs, 1.4, ATTIC), 0, 0.32);
  for (const x of xs) {
    bay(p, x, true, 0);
    atticWindow(p, x, 1.4);
    p.box(TRIM, x - P / 2 + 1, x + P / 2 - 1, LEDGE - 0.02, LEDGE + 0.18, 0, 0.42);
    for (const s of [-1, 1]) scroll(p, TRIM, x + s * 1.3, LEDGE - 0.5, LEDGE - 0.02, 0, 0.34, 0.24);
  }
  for (let i = 0; i < 8; i++) {
    const x = Math.min(len - 0.62, Math.max(0.62, c + (i - 3.5) * P));
    p.box(TRIM, x - 0.62, x + 0.62, LEDGE + 0.18, LEDGE + 0.6, 0, 0.26);
    p.box(TRIM, x - 0.54, x + 0.54, LEDGE + 0.6, BAND - 0.75, 0, 0.17);
    p.box(TRIM, x - 0.7, x + 0.7, BAND - 0.18, BAND, 0, 0.34);
    p.box(TRIM, x - 0.54, x + 0.54, BAND - 0.75, BAND - 0.18, 0, 0.2);
    for (const s of [-1, 1]) for (const r of [0.34, 0.2, 0.08]) p.arc(TRIM, x + s * 0.5, BAND - 0.5, r - 0.07, r, 0.1, 0.36 - r * 0.2, 0, Math.PI * 2);
    for (const s of [-1, 1]) strut(p, x + s * 0.3, 0.46);
  }
  teeth(p, len);
  const y = EAVE + 0.72;
  const low = xs.map((x): Win => ({ x, w: 1.3, lo: 32.1, hi: 33.5 }));
  p.wall(WALL, 0, len, y, 34.3, low, -0.1, 0.2);
  for (const o of low) { sash(p, o, -0.29, 0.98); p.surround(TRIM, o, -0.1, 0.14, 0.06, 0); }
  p.box(TRIM, 0, len, 34.3, 34.5, -0.9, 0.02, true);
  p.box(SHEET, 0, len, 34.5, 34.54, -1.5, 0.05, true);
}

/** end of the middle block: one bay between two columns, oval window with a lion, heap of arms on the cornice */
export function paired(p: Part, len: number, heads: number) {
  const c = len / 2;
  lowerWall(p, len, [c], [], 1.5, heads);
  p.wall(WALL, 0, len, MOULD, LEDGE, windows([c], 1.4, FIRST), 0, 0.34);
  first(p, [c], 1.4);
  niche(p, 0.35, len - 0.35, holes(c, true));
  for (const [a, b] of [[0, 0.35], [len - 0.35, len]]) p.flat(WALL, a, b, LEDGE, BAND, 0);
  bay(p, c, true);
  for (const s of [-1, 1]) pillar(p, c + s * 2.45);
  p.flat(WALL, 0, len, BAND, EAVE, 0);
  oval(p, c, 28.1, 0.86, 0.72, 0, 0.34, 0.24);
  carve(p, TRIM, [...lion(c, 29.35, 0.25, 0.42), leaf([[c - 0.3, 29.4, 0.15], [c - 0.9, 29.2, 0.3], [c - 1.25, 28.5, 0.12]], 0.16), leaf([[c + 0.3, 29.4, 0.15], [c + 0.9, 29.2, 0.3], [c + 1.25, 28.5, 0.12]], 0.16)], 1);
  for (const s of [-1, 1]) for (const t of [-0.36, 0.36]) strut(p, c + s * 2.45 + t, 0.5);
  teeth(p, len);
  // block over the cornice with steps at both ends
  const y = EAVE + 0.72;
  p.box(WALL, c - 3.2, c + 3.2, y, y + 1.2, -1.5, -0.1, true);
  p.box(TRIM, c - 3.3, c + 3.3, y, y + 0.3, -1.6, 0, true);
  p.box(TRIM, c - 3.25, c + 3.25, y + 1.2, y + 1.36, -1.55, -0.04, true);
  p.box(WALL, c - 2.1, c + 2.1, y + 1.36, y + 2, -1.4, -0.2, true);
  armour(p, c, y + 1.65, -0.45);
}

/** breastplate and plumed helmet between shields, axes and banners, about 4.5 m high; back and front */
function armour(p: Part, x: number, y: number, z: number) {
  const l: Strand[] = [];
  const at = (a: number, b: number, d: number): V3 => [x + a, y + b, z + d];
  l.push({ pts: [at(0, 0.1, 0), at(0, 0.5, 0), at(0, 1.2, 0), at(0, 1.9, 0), at(0, 2.3, 0)], r: [0.5, 0.62, 0.78, 0.7, 0.22], n: 16 });
  for (const s of [-1, 1]) l.push({ pts: [at(s * 0.25, 1.62, 0.52), at(s * 0.34, 1.4, 0.66), at(s * 0.3, 1.15, 0.6)], r: [0.12, 0.24, 0.1], n: 8 });
  for (let i = -4; i <= 4; i++) l.push({ pts: [at(i * 0.15, 0.55, 0.56 - 0.03 * i * i), at(i * 0.19, 0.0, 0.66 - 0.03 * i * i)], r: [0.09, 0.08], n: 6 });
  l.push(...helmet(x, y + 2.15, z, 1.3), ...lion(x, y + 0.9, z + 0.6, 0.2));
  for (const s of [-1, 1]) {
    // shoulder pieces, crossed poles with axe and banner
    l.push({ pts: [at(s * 0.55, 1.95, 0), at(s * 0.95, 1.7, 0.05), at(s * 1.05, 1.25, 0.05)], r: [0.2, 0.3, 0.2], n: 9 });
    l.push({ pts: [at(-s * 0.4, 0.3, -0.25), at(s * 1.55, 2.95, -0.25)], r: [0.06, 0.06], n: 6 }, { pts: [at(-s * 0.2, 0.3, -0.3), at(s * 2.2, 2.0, -0.3)], r: [0.06, 0.06], n: 6 });
    l.push(leaf([at(s * 1.25, 2.55, -0.2), at(s * 1.7, 2.75, -0.1), at(s * 1.95, 2.35, -0.2)], 0.3));
    // drapery and leaves running down to the ends of the block
    for (let i = 0; i < 6; i++) l.push(leaf([at(s * (0.5 + i * 0.36), 0.55 - i * 0.04, 0.25), at(s * (0.8 + i * 0.38), 0.75 - i * 0.09, 0.48), at(s * (1.05 + i * 0.36), 0.1 - i * 0.03, 0.3)], 0.24));
    l.push({ pts: [at(s * 0.4, 0.2, 0.1), at(s * 1.4, 0.35, 0.2), at(s * 2.4, 0.05, 0.12), at(s * 2.8, -0.25, 0.1)], r: [0.3, 0.34, 0.26, 0.1], n: 9 });
  }
  carve(p, TRIM, l, 1, true);
  for (const s of [-1, 1]) {
    const q = new Part();
    q.ball(TRIM, [0, 0, 0], [0.62, 0.78, 0.16], 18);
    q.ball(TRIM, [0, 0, 0.14], [0.16, 0.18, 0.12], 10);
    q.arc(TRIM, 0, 0, 0.5, 0.58, 0.02, 0.12, 0, Math.PI * 2);
    p.add(q, x + s * 1.35, y + 1.2, z - 0.05, s * 0.35);
  }
}
