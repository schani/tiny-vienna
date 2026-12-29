import type { Pt2 } from '../../../types';
import { Part, type Win } from '../../heroes/iconicKit';
import { joints } from '../../heroes/eastKit';
import { mask } from '../../heroes/ringOrnament';
import { husks, scroll, shell, volute } from '../../heroes/palaceKit';
import { bars, belt, doors, garland, hash, light, middles, mould, row } from '../schottenstift/kit';

/** Fronts of the Haus am Schottentor. Heights read off a photograph taken square to the Schottengasse front, scaled between pavement and eaves of the city's model. */

export const C = { stone: '#ddd6c8', rough: '#c9c0b0', deep: '#a99f8e', sash: '#e6e4dc', iron: 'metal#3b4041', bronze: 'metal#3a3833', leaf: '#e4decf', patina: 'seam#8fbba0', green: 'metal#86b398', joint: '#b5ab9a' };

/** levels: foot, string over the rough courses, upper storeys, frieze, eaves */
export const Y = { foot: -1.4, base: 10.3, sill: 14, eave: 26.1, high: 31.3 };
const GROUND: Pt2 = [3.7, 8];
const SECOND: Pt2 = [10.75, 13.2];
const ARCH: Pt2 = [14.15, 19.35];
const TOP: Pt2 = [21.7, 24.25];
/** walls of the wings lie this far behind their piers */
const BACK = 0.16;

/** blocks of the lower storeys: broad courses with sunk joints */
function rough(p: Part, x0: number, x1: number, wins: Win[]) {
  p.box(C.rough, x0, x1, Y.foot, 1.05, 0, 0.2);
  p.courses(C.rough, x0, x1, 1.05, Y.base - 0.5, 0, 0.11, 0.62, wins, 2.1, 0.06);
  mould(p, C.stone, x0, x1, belt(Y.base - 0.5, Y.base, 0.34));
  // small lions' heads hold the string course
  const n = Math.max(1, Math.round((x1 - x0) / 3.9));
  for (const x of middles(x0, x1, n).flatMap((x) => [x - 1.45, x + 1.45])) p.ball(C.leaf, [x, Y.base - 0.18, 0.34], [0.11, 0.13, 0.1], 6);
}

/** steel window with small panes behind a wrought grille */
function grilled(p: Part, o: Win, z = 0) {
  p.pane(o, z - 0.42, '#56595a', 4, 6, 0.05);
  p.box(C.deep, o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, o.lo - 0.22, o.lo, z, z + 0.2);
  p.detail(0.05, () => {
    const [nx, ny] = [4, Math.round((o.hi - o.lo) / 0.62)];
    for (let i = 1; i < nx; i++) p.box('metal#d3d0c6', o.x - o.w / 2 + (o.w * i) / nx - 0.02, o.x - o.w / 2 + (o.w * i) / nx + 0.02, o.lo, o.hi, z - 0.14, z - 0.1);
    for (let j = 1; j < ny; j++) p.box('metal#d3d0c6', o.x - o.w / 2, o.x + o.w / 2, o.lo + ((o.hi - o.lo) * j) / ny - 0.02, o.lo + ((o.hi - o.lo) * j) / ny + 0.02, z - 0.13, z - 0.09);
    // rosettes where the bars cross
    for (let i = 1; i < nx; i++) for (let j = 1; j < ny; j++) { const [u, v] = [o.x - o.w / 2 + (o.w * i) / nx, o.lo + ((o.hi - o.lo) * j) / ny]; p.prism('metal#d3d0c6', [[u - 0.09, v], [u, v - 0.09], [u + 0.09, v], [u, v + 0.09]], z - 0.12, z - 0.08); }
  });
}
/** straight-headed window of the offices: four by four panes, sill, low rail */
function office(p: Part, o: Win, z: number, rail = false) {
  light(p, o, z, { frame: C.stone, sash: C.sash, w: 0, deep: 0.3, sill: 0.16, cols: 4, rows: 4, bar: 0.055 });
  p.box(C.sash, o.x - 0.05, o.x + 0.05, o.lo, o.hi, z - 0.3, z - 0.22);
  if (!rail) return;
  for (let i = 0; i < 4; i++) p.box('metal#c9c8c0', o.x - o.w / 2, o.x + o.w / 2, o.lo + 0.12 + i * 0.16, o.lo + 0.145 + i * 0.16, z - 0.1, z - 0.07);
}

/** tall round-headed window over a balustrade; some have their white blinds down */
function arched(p: Part, x: number, z: number, seed: number, balcony = true) {
  const o: Win = { x, w: 1.95, lo: ARCH[0], hi: ARCH[1], arch: true };
  p.pane(o, z - 0.34, '#5d6163', 3, 5, 0.06);
  const h = hash(seed, x);
  if (h > 0.45) {
    const [y, c] = [o.lo + 0.7 + (h - 0.45) * 5.2, o.hi - o.w / 2];
    const m = '#edebe4';
    p.flat(m, x - o.w / 2 + 0.03, x + o.w / 2 - 0.03, Math.min(y, c), c, z - 0.24);
    p.arc(m, x, c, 0, o.w / 2 - 0.03, z - 0.26, z - 0.24);
    p.box('metal#8e8f8c', x - o.w / 2 + 0.03, x + o.w / 2 - 0.03, Math.min(y, c) - 0.05, Math.min(y, c), z - 0.26, z - 0.21);
  }
  if (!balcony) return;
  p.box(C.stone, x - 1.35, x + 1.35, 13.86, 14.12, z - 0.02, z + 0.34);
  p.balustrade(C.stone, x - 1.3, x + 1.3, 14.12, 1.12, z + 0.16, 0.36, 0.2);
  for (const s of [-1, 1]) p.box(C.stone, x + s * 1.32 - 0.13, x + s * 1.32 + 0.13, 14.12, 15.28, z, z + 0.32);
}

/** eaves cornice with its flat brackets */
function eaves(p: Part, x0: number, x1: number, y: number, d: number) {
  mould(p, C.stone, x0, x1, [[0, y - 0.62], [0.1, y - 0.6], [0.14, y - 0.42], [0.16, y - 0.36], [d * 0.92, y - 0.34], [d * 0.92, y - 0.16], [d, y - 0.12], [d, y], [-0.6, y + 0.06]]);
  p.dentils(C.stone, x0 + 0.1, x1 - 0.1, y - 0.46, y - 0.34, 0.1, d * 0.8, 0.98, 0.42);
}

/** wing: a row of bays between shallow piers. `lone` leaves out what stands behind trees at the portal */
export function wing(p: Part, len: number, xs: number[], seed: number, pier = 1.5) {
  const ground = row(xs, 2.2, ...GROUND);
  const cellar = row(xs, 2.2, 1.35, 2.25);
  p.wall(C.deep, 0, len, Y.foot, Y.base - 0.4, [...ground], 0, 0.5);
  rough(p, 0, len, [...ground, ...cellar]);
  for (const o of ground) { grilled(p, o); }
  for (const o of cellar) { p.flat('glass#2c3133', o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, 0.02); bars(p, 'metal#8c8b84', o, 0.07, 0.2); }
  // second storey in channelled stone, then smooth
  const second = row(xs, 1.9, ...SECOND);
  p.wall(C.stone, 0, len, Y.base - 0.05, 13.86, second, 0, 0.34);
  p.courses(C.stone, 0, len, Y.base + 0.05, 13.86, 0, 0.05, 0.59, second, 0, 0.05);
  for (const o of second) office(p, o, 0);
  const arches = row(xs, 1.95, ...ARCH, true);
  const top = row(xs, 1.85, ...TOP);
  const z = -BACK;
  p.wall(C.stone, 0, len, 13.86, 20.6, arches, z, 0.36);
  p.wall(C.stone, 0, len, 20.6, Y.eave - 0.55, top, z, 0.34);
  // piers between the bays, wide at the ends
  const edges = [0, ...xs.flatMap((x) => [x - (3.8 - pier) / 2, x + (3.8 - pier) / 2]), len];
  for (let i = 0; i < edges.length; i += 2) {
    const [a, b] = [edges[i], edges[i + 1]];
    p.box(C.stone, a, b, 13.86, 24.55, z, 0);
    joints(p, C.joint, a, b, 13.86, 24.5, 0.72, 0, [], 0.025);
    mould(p, C.stone, a - (i ? 0.05 : 0), b + (b < len ? 0.05 : 0), [[0, 24.35], [0.07, 24.4], [0.07, 24.5], [0.11, 24.55], [0.11, 24.68], [0, 24.72]]);
  }
  p.box(C.stone, 0, len, 24.68, Y.eave - 0.5, z, 0.03);
  xs.forEach((x, i) => {
    arched(p, x, z, seed);
    mask(p, C.leaf, x, 20.35, z, 0.62, i % 2 === 0);
    office(p, top[i], z, true);
    p.box(C.stone, x - 1.02, x + 1.02, 21.42, 21.56, z, z + 0.14);
    p.box(C.stone, x - 0.95, x + 0.95, 21.02, 21.42, z, z + 0.05);
  });
  eaves(p, 0, len, Y.eave, 0.95);
}

/** pilaster of the middle part: figures under a slab for a capital */
function giant(p: Part, x: number, w: number) {
  p.box(C.stone, x - w / 2 - 0.1, x + w / 2 + 0.1, 13.86, 14.5, 0, 0.42);
  p.box(C.stone, x - w / 2, x + w / 2, 14.5, 22.7, 0, 0.32);
  joints(p, C.joint, x - w / 2, x + w / 2, 14.5, 22.7, 0.72, 0.32, [], 0.025);
  mould(p, C.stone, x - w / 2 - 0.06, x + w / 2 + 0.06, belt(22.6, 22.85, 0.12), 0.32);
  p.box(C.stone, x - w / 2 + 0.05, x + w / 2 - 0.05, 22.85, 24.05, 0, 0.36);
  // two crouching children with garlands between scrolls
  mask(p, C.leaf, x, 23.62, 0.34, 0.5);
  shell(p, C.leaf, x, 22.98, 0.34, 0.3);
  for (const s of [-1, 1] as const) volute(p, C.leaf, x + s * w * 0.3, 23.98, 0.36, 0.2, s, 0.14, 1.4);
  for (const s of [-1, 1]) p.lathe(C.leaf, [[0.07, 23.15], [0.13, 23.35], [0.12, 23.6], [0.16, 23.85], [0.1, 24]], x + s * w * 0.38, 0.4, 8);
  p.box(C.stone, x - w / 2 - 0.12, x + w / 2 + 0.12, 24.02, 24.22, 0, 0.6);
  // upper storey: short piers with fluted heads
  p.box(C.stone, x - w / 2, x + w / 2, 26.1, 29.3, 0, 0.24);
  fluted(p, x - w / 2 - 0.05, x + w / 2 + 0.05, 29.3, 30.2, 0.3);
}
/** both ends of a part that stands `d` before its neighbours, with the string course carried round */
function cheeks(p: Part, len: number, d: number, top: number, out = 0.02) {
  for (const [a, b] of [[-0.05, 0.4], [len - 0.4, len + 0.05]]) {
    p.box(C.rough, a, b, Y.foot, Y.base - 0.4, -d, 0.09);
    p.box(C.stone, a, b, Y.base - 0.4, 13.9, -d, 0.01);
    p.box(C.stone, a, b, 13.9, top, -d, out);
  }
  for (const [a, b] of [[-0.34, 0], [len, len + 0.34]]) p.box(C.stone, a, b, Y.base - 0.24, Y.base - 0.02, -d, 0.33, true);
}
/** upright flutes under the cornice */
function fluted(p: Part, x0: number, x1: number, y0: number, y1: number, d: number) {
  p.box(C.stone, x0, x1, y0, y1, 0, d - 0.06);
  const n = Math.max(2, Math.round((x1 - x0) / 0.24));
  p.detail(0.1, () => { for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / n; p.box(C.stone, x - 0.075, x + 0.075, y0 + 0.08, y1, d - 0.06, d); } });
  p.box(C.stone, x0 - 0.03, x1 + 0.03, y0 - 0.06, y0 + 0.08, 0, d + 0.04);
}

/** middle part of n bays between broad piers, one storey higher than the wings, under a stepped attic with the name of the house */
export function centre(p: Part, len: number, n: number, seed: number, name: string[], portal = false) {
  const pitch = 3.85;
  const mid = len / 2;
  const xs = Array.from({ length: n }, (_, i) => mid + (i - (n - 1) / 2) * pitch);
  const inner: Pt2 = [xs[0] - pitch / 2 + 0.35, xs[n - 1] + pitch / 2 - 0.35];
  const second = row(xs, 1.9, ...SECOND);
  cheeks(p, len, 1.4, 30.5, 0.31);
  if (!portal) {
    const ground = row(xs, 2.2, ...GROUND);
    p.wall(C.deep, 0, len, Y.foot, Y.base - 0.4, ground, 0, 0.5);
    rough(p, 0, len, [...ground, ...row(xs, 2.2, 1.35, 2.25)]);
    for (const o of ground) grilled(p, o);
    for (const o of row(xs, 2.2, 1.35, 2.25)) { p.flat('glass#2c3133', o.x - 1.1, o.x + 1.1, o.lo, o.hi, 0.02); bars(p, 'metal#8c8b84', o, 0.07, 0.2); }
  }
  p.wall(C.stone, 0, len, Y.base - 0.05, 13.86, second, 0, 0.34);
  p.courses(C.stone, 0, len, Y.base + 0.05, 13.86, 0, 0.05, 0.59, second, 0, 0.05);
  for (const o of second) {
    office(p, o, 0);
    // carved panel over the window
    p.box(C.stone, o.x - 1.15, o.x + 1.15, 13.25, 13.86, 0, 0.09);
    for (const s of [-1, 1]) { garland(p, C.leaf, o.x + (s > 0 ? 0.12 : -1.05), o.x + (s > 0 ? 1.05 : -0.12), 13.74, 0.1, 0.24, 0.17); volute(p, C.leaf, o.x + s * 1.0, 13.66, 0.1, 0.13, s as 1 | -1, 0.08, 1.4); }
    p.ball(C.leaf, [o.x, 13.62, 0.12], [0.17, 0.2, 0.12], 8);
  }
  const arches = row(xs, 1.95, ...ARCH, true);
  const top = row(xs, 1.85, 21.9, 24.1);
  const last = row(xs, 1.85, 26.55, 28.75);
  p.wall(C.stone, 0, len, 13.86, 20.6, arches, 0, 0.4);
  p.wall(C.stone, 0, len, 20.6, 25.3, top, 0, 0.36);
  p.wall(C.stone, 0, len, 25.3, Y.high - 0.4, last, 0, 0.36);
  xs.forEach((x, i) => {
    arched(p, x, 0.06, seed + 5);
    office(p, top[i], 0, true);
    office(p, last[i], 0);
    // putti with garlands over the arch: scrolls round a head, swags to both sides
    p.box(C.stone, x - 1.12, x + 1.12, 21.45, 21.85, 0, 0.22);
    for (const s of [-1, 1]) scroll(p, C.stone, x + s * 0.95, 20.95, 21.45, 0, 0.2, 0.2);
    mask(p, C.leaf, x, 20.98, 0.06, 0.66);
    for (const [a, b] of [[x - 1.02, x - 0.2], [x + 0.2, x + 1.02]]) garland(p, C.leaf, a, b, 21.36, 0.12, 0.62, 0.24);
    for (const s of [-1, 1]) { husks(p, C.leaf, x + s * 1.02, 21.0, 0.12, 1.25, 0.34); husks(p, C.leaf, x + s * 0.4, 20.85, 0.1, 0.75, 0.26); }
    p.box(C.stone, x - 0.2, x + 0.2, 19.3, 20.2, 0, 0.16);
    p.ball(C.leaf, [x, 20.2, 0.12], [0.26, 0.24, 0.16], 8);
  });
  for (const [a, b] of [[0, inner[0]], [inner[1], len]]) {
    // broad plain piers at the ends
    p.box(C.stone, a, b, 13.86, 29.3, 0, 0.32);
    joints(p, C.joint, a, b, 13.86, 29.3, 0.72, 0.32, [], 0.025);
    fluted(p, a, b, 29.3, 30.2, 0.38);
  }
  p.box(C.stone, inner[0], inner[1], 24.22, 26.1, 0, 0.32);
  p.box(C.stone, inner[0], inner[1], 26.1, 26.45, 0, 0.12);
  for (let i = 0; i + 1 < n; i++) giant(p, (xs[i] + xs[i + 1]) / 2, 1.12);
  // fluted band that hangs in shallow arcs between the piers
  p.box(C.stone, 0, len, 30.2, 30.55, 0, 0.42);
  for (const x of xs) p.detail(0.1, () => { for (let k = -9; k <= 9; k++) { const u = k / 9; p.box(C.stone, x + u * 1.25 - 0.045, x + u * 1.25 + 0.045, 29.15 + 0.45 * u * u, 30.2, 0, 0.16 + 0.12 * u * u); } });
  p.box(C.stone, 0, len, 30.55, 30.75, 0, 0.7);
  p.dentils(C.stone, 0, len, 30.6, 30.78, 0.5, 1.15, 0.55, 0.34);
  mould(p, C.stone, 0, len, [[0, 30.75], [1.3, 30.78], [1.3, 30.98], [1.4, 31.05], [1.45, 31.26], [0, 31.32]]);
  p.quad('metal#93b8a0', [0, 31.29, 1.47], [len, 31.29, 1.47], [len, 31.36, 0], [0, 31.36, 0]);
  // attic in steps
  const steps: Array<[number, number, number, number]> = [[0.35, 31.3, 33.2, -0.55], [2.0, 33.2, 34.6, -0.35], [3.9, 34.6, 35.35, -0.5], [6.1, 35.35, 36, -0.62]];
  const k = len / 22.7;
  steps.forEach(([d, a, b, z], i) => {
    p.box(C.stone, d * k, len - d * k, a, b, z - 1.1, z, true);
    p.box(C.stone, d * k - 0.08, len - d * k + 0.08, b - 0.14, b + 0.02, z - 1.18, z + 0.1, true);
    if (i === 1) return;
    joints(p, C.joint, d * k, len - d * k, a, b, 0.62, z, [], 0.025);
  });
  p.box(C.stone, 2 * k, len - 2 * k, 31.3, 33.3, -1.45, -0.35, true);
  name.forEach((t, i) => p.text('metal#5b3426', t, mid, i ? 32.35 : 33.05, i ? 0.52 : 0.78, -0.34, 0.09, 6.9, true));
  // floodlights on the cornice
  for (const x of [mid - 3.5, mid, mid + 3.5]) p.box('metal#7f8683', x - 0.9, x + 0.9, 31.36, 31.44, 0.9, 1);
}

/** entrance of four fluted columns before bronze screens, Schottengasse only; x from 0 to `len`, standing before the wall by `out` */
export function portal(p: Part, len: number, at: number, w: number, out: number) {
  const [l, r] = [at - w / 2, at + w / 2];
  // ground floor beside the columns: a grilled window over a door
  for (const [a, b, s] of [[0, l, -1], [r, len, 1]] as Array<[number, number, number]>) {
    const x = s < 0 ? b - 1.9 : a + 1.9;
    const o = [{ x, w: 1.65, lo: 5.3, hi: 7.9 }, { x, w: 1.7, lo: 0.25, hi: 4 }];
    p.wall(C.deep, a, b, Y.foot, 4.7, [o[1]], 0, 0.5);
    p.wall(C.deep, a, b, 4.7, Y.base - 0.4, [o[0]], 0, 0.5);
    rough(p, a, b, o);
    grilled(p, o[0]);
    doors(p, o[1], -0.42, C.bronze, { glass: true, transom: 3 });
    if (s < 0) {
      p.box('#262523', x - 1.0, x + 1.0, 4.22, 4.72, 0.05, 0.2);
      p.text('glow#f3efe2', 'JOHN REED', x, 4.36, 0.2, 0.2, 0.02);
      // board of the gymnasium beside its door
      p.box('metal#3b2a22', x - 3.05, x - 1.25, 2.1, 4, 0.05, 0.13);
      p.text('#d8c9b4', 'JR', x - 2.15, 2.85, 0.75, 0.13, 0.02);
    } else {
      p.box('metal#2b2d2d', x + 1.25, x + 2.95, 1.9, 3.7, 0.05, 0.12);
      p.flat('glow#3f7f8c', x + 1.32, x + 2.88, 1.97, 3.63, 0.125);
      p.prism('glow#c8433a', [[x + 1.32, 1.97], [x + 2.5, 1.97], [x + 1.8, 3.1], [x + 1.32, 3.3]], 0.12, 0.13);
      p.ball('glow#e8c9a8', [x + 2.25, 2.9, 0.125], [0.32, 0.36, 0.008], 10);
    }
  }
  // recess with three bronze screens
  const deep = -0.9;
  p.flat('#8f8878', l, r, 8.5, 9, deep + 0.02);
  p.quad(C.rough, [l, 0.2, out - 0.3], [l, 0.2, deep], [l, 9, deep], [l, 9, out - 0.3], 0.8);
  p.quad(C.rough, [r, 0.2, deep], [r, 0.2, out - 0.3], [r, 9, out - 0.3], [r, 9, deep], 0.8);
  p.quad(C.stone, [l, 8.95, deep], [r, 8.95, deep], [r, 8.95, out], [l, 8.95, out], 0.6);
  for (let i = 0; i < 3; i++) {
    const [a, b] = [l + (w * i) / 3 + (i ? 0.1 : 0.5), l + (w * (i + 1)) / 3 - (i < 2 ? 0.1 : 0.5)];
    screen(p, a, b, deep, i === 1);
  }
  p.box(C.rough, l - 0.1, r + 0.1, Y.foot, 0.42, deep, out + 0.35);
  p.box(C.rough, l - 0.45, r + 0.45, Y.foot, 0.28, deep, out + 0.75);
  for (let i = 0; i < 4; i++) column(p, l + 0.72 + ((w - 1.44) * i) / 3, out - 0.62, 0.42, 8.7, 0.56);
  // entablature with the name; antae tie it to the wall
  p.box(C.stone, l - 0.05, r + 0.05, 8.7, 9.95, out - 1.2, out, true);
  p.box(C.stone, l - 0.05, l + 0.6, 0.2, 8.7, -0.1, 0.12);
  p.box(C.stone, r - 0.6, r + 0.05, 0.2, 8.7, -0.1, 0.12);
  p.box(C.stone, l - 0.05, r + 0.05, 8.7, 9.95, -0.2, out - 1.1);
  mould(p, C.stone, l - 0.05, r + 0.05, [[0, 8.68], [0.05, 8.7], [0.05, 8.95], [0.1, 8.98], [0.1, 9.05], [0, 9.08]], out);
  mould(p, C.stone, l - 0.3, r + 0.3, [[0, 9.85], [0.12, 9.9], [0.16, 10.02], [0.34, 10.06], [0.36, 10.28], [0, 10.36]], out);
  for (const [x, s] of [[l - 0.3, -1], [r + 0.3, 1]]) p.box(C.stone, Math.min(x, x - s * 0.3), Math.max(x, x - s * 0.3), 9.95, 10.3, 0, out);
  p.quad('metal#93b8a0', [l - 0.3, 10.36, out + 0.02], [r + 0.3, 10.36, out + 0.02], [r + 0.3, 10.4, 0], [l - 0.3, 10.4, 0]);
  // two flagpoles on the roof of the portal
  for (const s of [-1, 1]) {
    p.limb('metal#3a3d3c', [at + s * 1.93, 10.3, out - 0.5], [at + s * 1.93, 19.2, out - 0.5], 0.07, 0.045, 8);
    p.ball('metal#3a3d3c', [at + s * 1.93, 19.25, out - 0.5], 0.1, 8);
    p.box('metal#3a3d3c', at + s * 1.93 - 0.04, at + s * 1.93 + 0.04, 13.4, 13.48, 0.05, out - 0.45);
  }
  p.text('metal#5b3426', 'HAUS AM SCHOTTENTOR', at, 9.2, 0.5, out + 0.005, 0.06, 6.9, true);
}

/** Doric column with sharp flutes */
function column(p: Part, x: number, z: number, y0: number, y1: number, r: number) {
  const n = 20;
  const top = y1 - 0.62;
  const ring = (t: number) => {
    const k = r * (1 - 0.16 * t * t);
    return Array.from({ length: n * 2 }, (_, i): [number, number, number] => { const a = (i / (n * 2)) * Math.PI * 2; const q = i % 2 ? k * 0.93 : k; return [x + Math.sin(a) * q, y0 + (top - y0) * t, z + Math.cos(a) * q]; });
  };
  p.detail(0.16, () => {
    for (let j = 0; j < 4; j++) {
      const [a, b] = [ring(j / 4), ring((j + 1) / 4)];
      for (let i = 0; i < n * 2; i++) { const k = (i + 1) % (n * 2); p.quad(C.stone, a[i], a[k], b[k], b[i], i % 2 ? 0.94 : 1); }
    }
  });
  p.lathe(C.stone, [[r * 0.84, top], [r * 0.88, top + 0.05], [r * 0.86, top + 0.1], [r * 0.95, top + 0.2], [r * 1.16, top + 0.34], [r * 1.2, top + 0.4]], x, z, 20);
  p.box(C.stone, x - r * 1.28, x + r * 1.28, top + 0.4, y1, z - r * 1.28, z + r * 1.28, true);
}

/** bronze wall of coffers with doors below and a carved plate or the shop's sign above */
function screen(p: Part, a: number, b: number, z: number, sign: boolean) {
  const x = (a + b) / 2;
  p.box(C.bronze, a, b, 0.4, 8.95, z - 0.1, z);
  const [nx, ny] = [5, 7];
  p.detail(0.1, () => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const [u, v] = [a + ((b - a) * i) / nx, 3.6 + (5.2 * j) / ny];
      const [w, h] = [(b - a) / nx, 5.2 / ny];
      for (const [x0, x1, y0, y1] of [[u, u + 0.05, v, v + h], [u + w - 0.05, u + w, v, v + h], [u + 0.05, u + w - 0.05, v, v + 0.05], [u + 0.05, u + w - 0.05, v + h - 0.05, v + h]]) p.box(C.bronze, x0, x1, y0, y1, z, z + 0.08, false, 1.15);
      p.prism(C.bronze, [[u + w / 2 - 0.13, v + h / 2], [u + w / 2, v + h / 2 - 0.13], [u + w / 2 + 0.13, v + h / 2], [u + w / 2, v + h / 2 + 0.13]], z, z + 0.05);
    }
  });
  p.box(C.bronze, a, b, 3.3, 3.62, z, z + 0.24);
  const o: Win = { x, w: b - a - 0.9, lo: 0.42, hi: 3.3 };
  p.box(C.bronze, a, a + 0.45, 0.4, 3.3, z, z + 0.16);
  p.box(C.bronze, b - 0.45, b, 0.4, 3.3, z, z + 0.16);
  p.flat('warm#5a5348', o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, z + 0.01);
  doors(p, o, z + 0.03, C.bronze, { glass: true, transom: 2.75 });
  if (sign) {
    p.box('glow#e2231f', x - 1.05, x - 0.72, 5.2, 6.7, z + 0.2, z + 0.34);
    p.text('glow#e2231f', 'IN', x, 5.2, 1.5, z + 0.2, 0.14, 7.2);
    p.box('glow#e2231f', x - 1.15, x + 1.15, 4.72, 5.0, z + 0.2, z + 0.26);
    p.text('glow#ffffff', 'INTERSPAR', x, 4.78, 0.16, z + 0.26, 0.01);
    return;
  }
  // plate with the city gate in relief
  const m = 'metal#b59a63';
  p.box(m, x - 0.85, x + 0.85, 5.6, 6.6, z + 0.08, z + 0.14);
  for (let i = 0; i < 5; i++) p.box(m, x - 0.7 + i * 0.3, x - 0.58 + i * 0.3, 5.75, 6.25, z + 0.14, z + 0.2);
  p.box(m, x - 0.78, x + 0.78, 6.25, 6.38, z + 0.14, z + 0.22);
  p.prism(m, [[x - 0.45, 6.38], [x + 0.45, 6.38], [x + 0.3, 6.55], [x - 0.3, 6.55]], z + 0.14, z + 0.2);
}

/** corner block on the Ring: one broad bay with a balcony, three narrow lights under the eaves */
export function corner(p: Part, len: number) {
  const x = len / 2;
  cheeks(p, len, 0.7, Y.eave - 0.5);
  const base: Win[] = [{ x, w: 2.6, lo: 5.4, hi: 8 }, { x, w: 2.6, lo: 1.6, hi: 4.2 }];
  p.wall(C.deep, 0, len, Y.foot, 4.8, [base[1]], 0, 0.5);
  p.wall(C.deep, 0, len, 4.8, Y.base - 0.4, [base[0]], 0, 0.5);
  rough(p, 0, len, base);
  for (const o of base) grilled(p, o);
  const second: Win[] = [{ x, w: 2.1, lo: SECOND[0], hi: SECOND[1] }];
  p.wall(C.stone, 0, len, Y.base - 0.05, 13.86, second, 0, 0.34);
  p.courses(C.stone, 0, len, Y.base + 0.05, 13.86, 0, 0.05, 0.59, second, 0, 0.05);
  office(p, second[0], 0);
  const arch: Win[] = [{ x, w: 2.2, lo: 14.3, hi: 19.4, arch: true }];
  p.wall(C.stone, 0, len, 13.86, 20.9, arch, 0, 0.4);
  p.pane(arch[0], -0.36, '#5d6163', 3, 5, 0.06);
  p.arc(C.stone, x, 19.4 - 1.1, 1.1, 1.42, 0, 0.12);
  for (const s of [-1, 1]) {
    p.box(C.stone, x + s * 1.26 - 0.16, x + s * 1.26 + 0.16, 14.3, 18.3, 0, 0.12);
    // round shields beside the arch
    p.arc(C.leaf, x + s * 1.9, 20.1, 0.24, 0.36, 0, 0.12, 0, Math.PI * 2);
    p.ball(C.leaf, [x + s * 1.9, 20.1, 0.02], [0.22, 0.22, 0.1], 10);
    scroll(p, C.stone, x + s * 1.5, 12.9, 13.86, 0, 0.95, 0.4);
  }
  p.box(C.stone, x - 2.1, x + 2.1, 13.86, 14.14, 0, 1.15, true);
  p.balustrade(C.stone, x - 1.9, x + 1.9, 14.14, 1.05, 1.0, 0.34, 0.2);
  for (const s of [-1, 1]) {
    p.box(C.stone, x + s * 1.98 - 0.14, x + s * 1.98 + 0.14, 14.14, 15.24, 0.84, 1.14, true);
    p.box(C.stone, x + s * 1.98 - 0.12, x + s * 1.98 + 0.12, 14.95, 15.19, 0, 0.86, true);
    for (let i = 0; i < 2; i++) p.baluster(C.stone, x + s * 1.98, 0.28 + i * 0.34, 14.14, 14.95, 0.1);
  }
  const three: Win[] = [-1.7, 0, 1.7].map((d) => ({ x: x + d, w: d ? 0.95 : 1.75, lo: TOP[0], hi: TOP[1] + 0.1 }));
  p.wall(C.stone, 0, len, 20.9, Y.eave - 0.5, three, 0, 0.36);
  for (const o of three) { p.pane(o, -0.32, C.sash, o.w > 1 ? 4 : 2, 4, 0.055); p.box(C.stone, o.x - o.w / 2 - 0.05, o.x + o.w / 2 + 0.05, 21.5, 21.7, 0, 0.14); }
  for (const d of [-1.05, 1.05]) p.box(C.stone, x + d - 0.17, x + d + 0.17, 21.7, 24.4, 0, 0.1);
  mould(p, C.stone, x - 2.4, x + 2.4, belt(24.35, 24.7, 0.2));
  p.box(C.stone, x - 2.3, x + 2.3, 21.25, 21.5, 0, 0.2);
  joints(p, C.joint, 0, x - 2.45, 13.86, 25.4, 0.72, 0, [], 0.025);
  joints(p, C.joint, x + 2.45, len, 13.86, 25.4, 0.72, 0, [], 0.025);
  eaves(p, 0, len, Y.eave, 0.95);
}
