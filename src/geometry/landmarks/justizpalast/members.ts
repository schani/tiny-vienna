import type { Pt2 } from '../../../types';
import { offset, Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/palaceKit';
import { along, curl } from '../parlament/order';

/**
 * Members of the Justizpalast (Alexander von Wielemans, 1875–1881): cushions of rough stone in pale margins, windows with a stone cross and a
 * small herm in it, the painted cove and the red and gold arcade under the eaves.
 * Heights were measured in Commons "Wien I Justizpalast 2024-08-01 JM 5D413521", "Justizpalast Wien 2022-08-08 01" and "Justizpalast Wien gesamt".
 */

export const PALE = '#e3dbc9';
export const ROUGH = '#c1b69d';
export const FIELD = '#cdc1a6';
export const JOINT = '#ebe4d3';
export const WALL = '#eee6d0';
export const SHAFT = '#e2dccf';
export const WOOD = '#7a3d22';
export const GLASS = '#46525a';
export const RED = '#7a3427';
export const OCHRE = '#b98c46';
export const LEAF = '#5d6a4c';
export const GILT = 'metal#d2a24a';
export const SHEET = 'seam#858e88';
export const DARK = '#4a4f4e';
export const IRON = '#2b2f2e';

export const rnd = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

/** levels of the storeys, all round the building */
export const L = { foot: -0.4, band: 1.26, sill: 2.74, ground: 3.06, spring: 5.4, string: 7.6, mezz: 7.97, corbel: 10.32, floor: 11.46, main: 12.3, order: 17.96, upper: 19.1, beam: 22.74, ledge: 25.06, arc: 26.28, eaves: 27.5, top: 28.72 };

/**
 * The storeys are drawn on the levels above; `raise` puts the drawing on the surveyed ones (measured in the photographs against the axes of the
 * windows and columns, which the city's outline gives, and against the eaves of its roof model).
 */
const SURVEY: Pt2[] = [[-3, -3], [-0.4, -0.4], [0.1, 0.72], [1.08, 1.8], [1.26, 2.1], [2.1, 3], [2.74, 3.5], [3.06, 4.04], [5.4, 6.42], [6.73, 7.75], [7.6, 8.6], [7.97, 9], [9.82, 11], [10.08, 11.2], [11.46, 12.45], [12.3, 13.4], [12.44, 13.6], [15.5, 16.6], [17.96, 18.95], [19.1, 19.95], [19.44, 20.5], [21.55, 22.4], [22.74, 23.6], [25.06, 25.7], [26.28, 27], [26.86, 27.6], [27.5, 28], [28.72, 28.72], [60, 60]];
const between = (y: number, a: 0 | 1): number => {
  let i = 1;
  while (i < SURVEY.length - 1 && SURVEY[i][a] < y) i++;
  const [p, q] = [SURVEY[i - 1], SURVEY[i]];
  return p[1 - a] + ((y - p[a]) * (q[1 - a] - p[1 - a])) / (q[a] - p[a]);
};
export const raise = (p: Part): Part => {
  for (let i = 1; i < p.pos.length; i += 3) p.pos[i] = between(p.pos[i], 0);
  return p;
};
/** where a surveyed height lies in the drawing */
export const drawn = (y: number): number => between(y, 1);

/** pieces of a row between a and b that the openings leave free */
function free(x0: number, x1: number, a: number, b: number, holes: Win[]): Pt2[] {
  let runs: Pt2[] = [[x0, x1]];
  for (const o of holes) {
    if (b <= o.lo + 0.02 || a >= o.hi - 0.02) continue;
    let w = o.w / 2;
    const c = o.hi - o.w / 2;
    if (o.arch) {
      // rings of an arch leave the wall below its springing alone
      if (b <= c + 0.02) continue;
      const d = Math.max(0, a - c);
      w = Math.sqrt(Math.max(0, w * w - d * d));
    }
    runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, o.x - w)], [Math.max(s, o.x + w), e]]).filter(([s, e]) => e - s > 0.12);
  }
  return runs;
}

/** block with bevelled edges and a rough face that lies a little askew */
export function cushion(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number) {
  const b = Math.min(0.07, (x1 - x0) / 4, (y1 - y0) / 4);
  const k = (i: number) => d * (0.72 + 0.5 * rnd(x0 * 3.1 + i, y0 * 7.7 + z));
  const o: V3[] = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  const i: V3[] = [[x0 + b, y0 + b, z + k(1)], [x1 - b, y0 + b, z + k(2)], [x1 - b, y1 - b, z + k(3)], [x0 + b, y1 - b, z + k(4)]];
  const s = 0.93 + 0.12 * rnd(x1, y1 + z);
  for (let n = 0; n < 4; n++) p.quad(m, o[n], o[(n + 1) % 4], i[(n + 1) % 4], i[n], s);
  if (rnd(y0, x0) < 0.5) p.quad(m, i[0], i[1], i[2], i[3], s);
  else p.quad(m, i[1], i[2], i[3], i[0], s);
}

/** rounded lump of eight faces, for heads and buds too small to need more */
export function nub(p: Part, m: Mat, [x, y, z]: V3, a: number, b: number, d: number) {
  const r: V3[] = [[x - a, y, z], [x, y - b, z], [x + a, y, z], [x, y + b, z]];
  const e: V3[] = [[x - a * 0.5, y - b * 0.55, z + d * 0.8], [x + a * 0.5, y - b * 0.55, z + d * 0.8], [x + a * 0.5, y + b * 0.55, z + d * 0.8], [x - a * 0.5, y + b * 0.55, z + d * 0.8]];
  p.detail(Math.min(0.16, a * 2), () => p.curve(() => {
    p.quad(m, e[0], e[1], e[2], e[3]);
    p.tri(m, r[0], r[1], e[0]);
    p.tri(m, r[1], e[1], e[0]);
    p.tri(m, r[1], r[2], e[1]);
    p.tri(m, r[2], e[2], e[1]);
    p.tri(m, r[2], r[3], e[2]);
    p.tri(m, r[3], e[3], e[2]);
    p.tri(m, r[3], r[0], e[3]);
    p.tri(m, r[0], e[0], e[3]);
  }));
}

interface Laid { h?: number; len?: number; d?: number; m?: Mat; gap?: number; flat?: boolean }
/** courses of blocks round openings; `flat` ones are thin plates between pale joints */
export function blocks(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, holes: Win[], o: Laid = {}) {
  const { h = 0.46, len = 1.12, d = 0.08, m = ROUGH, gap = 0.07, flat } = o;
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const step = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * step, y0 + (r + 1) * step];
    for (const [s, e] of free(x0, x1, a, b, holes)) {
      const n = Math.max(1, Math.round((e - s) / len));
      const w = (e - s) / n;
      const cuts = [s];
      for (let i = r % 2 && n > 1 ? 0.5 : 1; i < n; i++) cuts.push(s + i * w);
      cuts.push(e);
      for (let i = 0; i + 1 < cuts.length; i++) {
        const [u, v] = [cuts[i] + gap / 2, cuts[i + 1] - gap / 2];
        if (flat) p.flat(m, u, v, a + gap / 2, b - gap / 2, z + d, 0.95 + 0.09 * rnd(u, a));
        else cushion(p, m, u, v, a + gap / 2, b - gap / 2, z, d);
      }
    }
  }
}

/** wedge stones round an arch */
export function wedges(p: Part, m: Mat, x: number, y: number, r0: number, r1: number, z: number, d: number, n: number, key = true) {
  const at = (r: number, a: number, k: number): V3 => [x + Math.cos(a) * r, y + Math.sin(a) * r, z + k];
  for (let i = 0; i < n; i++) {
    const [a, b] = [(Math.PI * (i + 0.05)) / n, (Math.PI * (i + 0.95)) / n];
    const [c, e] = [a + (b - a) * 0.13, b - (b - a) * 0.13];
    const mid = key && i === (n - 1) / 2;
    const [out, k] = [mid ? r1 + 0.1 : r1, mid ? d * 1.5 : d];
    const w = (out - r0) * 0.13;
    const o = [at(r0, b, 0), at(r0, a, 0), at(out, a, 0), at(out, b, 0)];
    const j = [at(r0 + w, e, k), at(r0 + w, c, k), at(out - w, c, k), at(out - w, e, k)];
    const s = 0.95 + 0.1 * rnd(x + i, y);
    // counter-clockwise seen from the front
    for (let q = 0; q < 4; q++) p.quad(m, o[q], o[(q + 1) % 4], j[(q + 1) % 4], j[q], s);
    p.quad(m, j[0], j[1], j[2], j[3], s);
  }
}

/** small scrolled block under a cornice */
export function corbel(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, d: number, w: number) {
  const h = y1 - y0;
  const o: Pt2[] = [[0, y0], [d * 0.42, y0 + h * 0.06], [d * 0.62, y0 + h * 0.4], [d * 0.95, y0 + h * 0.58], [d, y1]];
  const [l, r] = [x - w / 2, x + w / 2];
  for (let i = 0; i + 1 < o.length; i++) p.quad(m, [l, o[i][1], z + o[i][0]], [r, o[i][1], z + o[i][0]], [r, o[i + 1][1], z + o[i + 1][0]], [l, o[i + 1][1], z + o[i + 1][0]], 0.84 + i * 0.06);
  for (let i = 0; i + 1 < o.length; i++) {
    p.tri(m, [r, y1, z], [r, o[i + 1][1], z + o[i + 1][0]], [r, o[i][1], z + o[i][0]], 0.9);
    p.tri(m, [l, y1, z], [l, o[i][1], z + o[i][0]], [l, o[i + 1][1], z + o[i + 1][0]], 0.9);
  }
}

/** herm that carries the upper stone of a window cross */
function herm(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, w: number) {
  const h = y1 - y0;
  p.box(m, x - w, x + w, y0, y0 + h * 0.08, z - 0.02, z + w * 1.5);
  p.quad(m, [x - w * 0.5, y0, z + w], [x + w * 0.5, y0, z + w], [x + w * 0.8, y0 + h * 0.5, z + w * 1.3], [x - w * 0.8, y0 + h * 0.5, z + w * 1.3]);
  for (const s of [-1, 1]) {
    const [a, b]: V3[] = [[x + s * w * 0.5, y0, z + w], [x + s * w * 0.8, y0 + h * 0.5, z + w * 1.3]];
    const [c, d]: V3[] = [[a[0], a[1], z], [b[0], b[1], z]];
    if (s > 0) p.quad(m, a, c, d, b, 0.9);
    else p.quad(m, c, a, b, d, 0.9);
  }
  nub(p, m, [x, y0 + h * 0.56, z + w * 0.5], w * 1.1, h * 0.2, w * 1.0);
  nub(p, m, [x, y0 + h * 0.8, z + w * 0.6], w * 0.6, h * 0.15, w * 0.9);
  p.box(m, x - w, x + w, y1 - h * 0.09, y1, z - 0.02, z + w * 1.5);
}

const kept = new Map<string, Part>();
/** a member is drawn once and set down wherever it is needed */
export function once(key: string, draw: (p: Part) => void): Part {
  let p = kept.get(key);
  if (!p) {
    kept.set(key, (p = new Part()));
    draw(p);
  }
  return p;
}

/** round-headed window of the ground floor in its ring of rough stones */
export const ARCH = { w: 1.25, lo: L.ground, hi: L.spring + 0.625 };
export function archWindow(p: Part, x: number) {
  p.add(once('arch', (q) => {
    q.surround(PALE, { x: 0, ...ARCH, arch: true }, 0, 0.17, 0.07, 0);
    wedges(q, ROUGH, 0, L.spring, 0.8, 1.3, 0.01, 0.1, 9);
  }), x, 0, 0);
  p.pane({ x, ...ARCH, arch: true }, -0.36, WOOD, 2, 2, 0.08, GLASS);
}
export const archHoles = (x: number): Win[] => [{ x, w: 1.62, lo: L.ground, hi: L.spring }, { x, w: 2.66, lo: 0, hi: L.spring + 1.33, arch: true }];

/** low window over it in a flat frame */
export const MEZZ = { w: 1.4, lo: L.mezz, hi: 9.82 };
export function mezzWindow(p: Part, x: number) {
  p.add(once('mezz', (q) => q.surround(PALE, { x: 0, ...MEZZ }, 0, 0.27, 0.06, 0)), x, 0, 0);
  p.pane({ x, ...MEZZ }, -0.34, WOOD, 2, 2, 0.08, GLASS);
}
export const mezzHole = (x: number): Win => ({ x, w: 1.98, lo: L.mezz - 0.1, hi: 10.12 });

/** glass of a window with a stone cross: a casement below, two lights above */
export function crossPanes(p: Part, x: number, w: number, lo: number, bar: number, hi: number, z = -0.32) {
  p.pane({ x, w, lo, hi: bar - 0.1 }, z, WOOD, 2, 1, 0.08, GLASS);
  for (const s of [-1, 1]) p.pane({ x: x + (s * w) / 4, w: w / 2, lo: bar + 0.1, hi }, z, WOOD, 1, 1, 0.07, GLASS);
}

export const MAIN = { w: 1.4, lo: 12.44, hi: 15.5 };
export const MAIN_BAR = 14.62;
export function mainWindow(p: Part, x: number) {
  p.add(once('main', (q) => {
    const [l, r] = [-0.7, 0.7];
    q.box(PALE, l, r, MAIN_BAR - 0.11, MAIN_BAR + 0.11, -0.3, -0.04);
    q.box(PALE, l, r, MAIN_BAR + 0.03, MAIN_BAR + 0.11, -0.1, 0.02);
    herm(q, PALE, 0, MAIN_BAR + 0.11, MAIN.hi, -0.24, 0.1);
    q.surround(PALE, { x: 0, ...MAIN }, 0, 0.17, 0.09, 0.14);
    for (const s of [-1, 1]) {
      const [a, b] = [s * 0.87, s * 1.06].sort((u, v) => u - v);
      q.box(PALE, a, b, MAIN.lo - 0.1, MAIN.hi + 0.17, 0, 0.05);
      corbel(q, PALE, s * 0.965, MAIN_BAR - 0.5, MAIN_BAR - 0.1, 0.05, 0.09, 0.15);
      corbel(q, PALE, s * 0.93, 15.5, 16.0, 0.05, 0.34, 0.24);
      q.box(PALE, a - 0.05, b + 0.05, 15.42, 15.5, 0, 0.12);
    }
    q.box(PALE, -0.8, 0.8, 15.67, 16.0, 0, 0.1);
    q.flat('#8d6f5c', -0.42, 0.42, 15.76, 15.93, 0.115);
    q.hood(PALE, 0, 1.12, 16.0, 0, 1, 0.42, 0.66);
    // the gable field is a little sunk and carries a small rosette
    nub(q, PALE, [0, 16.45, 0.17], 0.14, 0.14, 0.07);
  }), x, 0, 0);
  crossPanes(p, x, MAIN.w, MAIN.lo, MAIN_BAR, MAIN.hi);
}
export const mainHoles = (x: number): Win[] => [{ x, w: 2.2, lo: 12.2, hi: 15.98 }, { x, w: 2.5, lo: 15.99, hi: 16.4 }, { x, w: 1.3, lo: 16.4, hi: 17.02 }];

export const UPPER = { w: 1.32, lo: 19.44, hi: 21.55 };
export const UPPER_BAR = 20.76;
export function upperWindow(p: Part, x: number) {
  p.add(once('upper', (q) => {
    q.box(PALE, -0.66, 0.66, UPPER_BAR - 0.1, UPPER_BAR + 0.1, -0.3, -0.04);
    herm(q, PALE, 0, UPPER_BAR + 0.1, UPPER.hi, -0.24, 0.085);
    q.surround(PALE, { x: 0, ...UPPER }, 0, 0.3, 0.08, 0);
    q.box(PALE, -1.02, 1.02, 19.27, 19.44, 0, 0.2);
    for (const s of [-1, 1]) {
      q.box(PALE, s * 0.82 - 0.09, s * 0.82 + 0.09, 19.13, 19.27, 0, 0.14);
      corbel(q, PALE, s * 0.87, 21.85, 22.05, 0, 0.18, 0.13);
    }
    q.hood(PALE, 0, 0.98, 22.05, 0, 0, 0.3);
  }), x, 0, 0);
  crossPanes(p, x, UPPER.w, UPPER.lo, UPPER_BAR, UPPER.hi);
}
export const upperHoles = (x: number): Win[] => [{ x, w: 2.1, lo: 19.1, hi: 22.32 }];

/** arched light under the eaves: red frame, gilt transom and baluster, a red bracket as its keystone */
export const LOFT = { w: 1.16, lo: L.ledge, hi: L.arc + 0.58 };
export function loftWindow(p: Part, x: number) {
  p.add(once('loft', (q) => {
    const o = { x: 0, ...LOFT, arch: true };
    q.arc(RED, 0, L.arc, 0.58, 0.72, 0, 0.05);
    for (const s of [-1, 1]) q.box(RED, s * 0.65 - 0.07, s * 0.65 + 0.07, L.ledge, L.arc, 0, 0.05);
    q.box(OCHRE, -0.72, 0.72, L.arc - 0.09, L.arc + 0.05, -0.34, 0.07);
    const turned: Pt2[] = [[0.07, 0.05], [0.045, 0.13], [0.09, 0.24], [0.05, 0.42], [0.075, 0.6]];
    q.curve(() => { for (let i = 0; i + 1 < turned.length; i++) for (let k = 0; k < 4; k++) {
      const at = ([r, y]: Pt2, j: number): V3 => [Math.sin((j - 2) * 0.8) * r, L.arc + y, Math.cos((j - 2) * 0.8) * r - 0.1];
      q.quad(OCHRE, at(turned[i], k), at(turned[i], k + 1), at(turned[i + 1], k + 1), at(turned[i + 1], k));
    } });
    corbel(q, RED, 0, o.hi + 0.02, L.eaves + 0.05, 0, 0.26, 0.2);
    q.flat(OCHRE, -0.06, 0.06, o.hi + 0.3, o.hi + 0.52, 0.262);
  }), x, 0, 0);
  p.pane({ x, w: LOFT.w, lo: LOFT.lo, hi: L.arc - 0.09 }, -0.3, WOOD, 2, 2, 0.07, GLASS);
  p.pane({ x, w: LOFT.w, lo: L.arc, hi: LOFT.hi, arch: true }, -0.3, WOOD, 1, 1, 0.07, GLASS);
}

/** barred light of the cellar */
export const CELLAR = { w: 1.4, lo: 0.1, hi: 1.08 };
export function cellarWindow(p: Part, x: number, w = CELLAR.w) {
  const { lo, hi } = CELLAR;
  p.flat('glass#2d3539', x - w / 2, x + w / 2, lo, hi, -0.4);
  p.detail(0.05, () => {
    const n = Math.round(w / 0.17);
    for (let i = 1; i < n; i++) p.flat(IRON, x - w / 2 + (w * i) / n - 0.013, x - w / 2 + (w * i) / n + 0.013, lo, hi, -0.12);
    for (let i = 1; i < 6; i++) p.flat(IRON, x - w / 2, x + w / 2, lo + ((hi - lo) * i) / 6 - 0.013, lo + ((hi - lo) * i) / 6 + 0.013, -0.118);
  });
}

/** capital of a pilaster 1 m wide and 1 m high, foot at y 0, face at z 0 */
const capital = () => once('cap', (p) => {
  p.box(PALE, -0.46, 0.46, 0, 0.86, -0.4, 0.02);
  p.box(PALE, -0.54, 0.54, -0.04, 0.04, -0.4, 0.07);
  for (const x of [-0.34, 0, 0.34]) leaf(p, PALE, x, 0.05, 0.02, 0.38, 0.52, 0.2);
  for (const s of [-1, 1] as const) {
    curl(p, PALE, s * 0.46, 0.66, 0.02, 0.2, s === 1 ? -1 : 1, 0.16, 1.2, 7);
    p.quad(PALE, [s * 0.16 - 0.05, 0.42, 0.06], [s * 0.16 + 0.05, 0.42, 0.06], [s * 0.3 + 0.07, 0.8, 0.13], [s * 0.3 - 0.07, 0.8, 0.13]);
  }
  p.box(PALE, -0.62, 0.62, 0.85, 1, -0.4, 0.2);
  nub(p, PALE, [0, 0.86, 0.2], 0.14, 0.14, 0.1);
});
/** smooth pilaster with its foot and leafy capital */
export function pilaster(p: Part, x: number, w: number, y0: number, y1: number, d = 0.12) {
  p.box(PALE, x - w * 0.62, x + w * 0.62, y0, y0 + 0.12, 0, d + 0.09);
  p.box(PALE, x - w * 0.56, x + w * 0.56, y0 + 0.12, y0 + 0.22, 0, d + 0.05);
  const h = Math.min(0.6, w);
  p.box(PALE, x - w / 2, x + w / 2, y0 + 0.22, y1 - h, 0, d);
  if (w > 0.75) {
    // the broad ones at the corners get a wider capital, not a taller one
    const c = capital();
    const q = new Part();
    q.add(c, 0, 0, 0, 0, h);
    for (let i = 0; i < q.pos.length; i += 3) q.pos[i] *= w / h;
    p.add(q, x, y1 - h, d);
  } else p.add(capital(), x, y1 - h, d, 0, h);
}

// ---------------------------------------------------------------- mouldings carried all round

/** cornice on scrolled blocks over the rough storeys, the balconies' edge */
export function lowerCornice(p: Part, path: Pt2[]) {
  const y = L.corbel;
  p.run(path, [[0, y - 0.24], [0.05, y - 0.22], [0.05, y - 0.02], [0.12, y + 0.05], [0.03, y + 0.09], [0.03, y + 0.62], [0.58, y + 0.64], [0.6, y + 0.86], [0.7, y + 0.98], [0.7, y + 1.06], [0, y + 1.14]], [PALE, PALE, PALE, PALE, FIELD, PALE, PALE, PALE, PALE, PALE]);
  along(p, path, (q, l) => {
    if (l < 0.5) return;
    const n = Math.max(1, Math.round(l / 1));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * l) / n;
      corbel(q, PALE, x, y + 0.16, y + 0.63, 0.03, 0.48, 0.34);
      // sunk field between two blocks
      if (i) q.detail(0.1, () => q.box(PALE, x - l / n / 2 - 0.13, x - l / n / 2 + 0.13, y + 0.24, y + 0.46, 0.03, 0.07));
    }
  });
}

/** entablature between the two orders, with squares and rosettes in its frieze */
export function middleCornice(p: Part, path: Pt2[]) {
  const y = L.order;
  p.run(path, [[0, y], [0.13, y], [0.13, y + 0.16], [0.17, y + 0.18], [0.17, y + 0.32], [0.1, y + 0.37], [0.1, y + 0.66], [0.2, y + 0.72], [0.22, y + 0.8], [0.44, y + 0.88], [0.46, y + 1], [0.54, y + 1.08], [0, y + 1.15]], PALE);
  along(p, path, (q, l) => {
    if (l < 0.5) return;
    const n = Math.max(1, Math.round(l / 0.66));
    const s = l / n;
    q.detail(0.1, () => {
      for (let i = 0; i < n; i++) {
        const [x, a, b] = [(i + 0.5) * s, y + 0.41, y + 0.62];
        const c = (a + b) / 2;
        // little pyramid, then two upright bars
        const o: V3[] = [[x - 0.2, a, 0.102], [x + 0.02, a, 0.102], [x + 0.02, b, 0.102], [x - 0.2, b, 0.102]];
        for (let k = 0; k < 4; k++) q.tri(PALE, o[k], o[(k + 1) % 4], [x - 0.09, c, 0.17], 0.95);
        for (const u of [0.13, 0.24]) q.box(PALE, x + u - 0.035, x + u + 0.035, a, b, 0.1, 0.15);
      }
      const k = Math.round(l / 0.25);
      for (let i = 0; i < k; i++) {
        const [a, b, c, d] = [((i + 0.22) * l) / k, ((i + 0.78) * l) / k, y + 0.72, y + 0.83];
        q.flat(PALE, a, b, c, d, 0.3);
        q.quad(PALE, [b, c, 0.3], [b, c, 0.18], [b, d, 0.18], [b, d, 0.3], 0.9);
        q.quad(PALE, [a, c, 0.18], [a, c, 0.3], [a, d, 0.3], [a, d, 0.18], 0.9);
      }
    });
  });
}

/** point on the sloping cove: u along the wall, t metres up the slope, k metres out of it */
const cove = (u: number, t: number, k: number): V3 => [u, L.beam + 1.4 + t * 0.437 - k * 0.9, 0.2 + t * 0.9 + k * 0.437];
/** limb of a figure on the cove: a ridge from (a, b) to (c, d), r and q thick */
function ridge(p: Part, m: Mat, a: number, b: number, c: number, d: number, r: number, q: number, k = 0.06) {
  const l = Math.hypot(c - a, d - b) || 1;
  const [dx, dy] = [(c - a) / l, (d - b) / l];
  const rim = [cove(a - dx * r * 0.7, b - dy * r * 0.7, 0.01), cove(a + dy * r, b - dx * r, 0.01), cove(c + dy * q, d - dx * q, 0.01), cove(c + dx * q * 0.7, d + dy * q * 0.7, 0.01), cove(c - dy * q, d + dx * q, 0.01), cove(a - dy * r, b + dx * r, 0.01)];
  const [e, f] = [cove(a, b, k), cove(c, d, k * 0.8)];
  p.tri(m, rim[0], rim[1], e);
  p.quad(m, rim[1], rim[2], f, e, 0.95);
  p.tri(m, rim[2], rim[3], f);
  p.tri(m, rim[3], rim[4], f);
  p.quad(m, rim[4], rim[5], e, f, 1.05);
  p.tri(m, rim[5], rim[0], e);
}
function daub(p: Part, m: Mat, o: Pt2[], k: number) {
  for (let i = 1; i + 1 < o.length; i++) p.tri(m, cove(...o[0], k), cove(...o[i], k), cove(...o[i + 1], k));
}
const CLAY = '#b87a35';
/** sea people lying on dark waves before a red cloth; `s` turns them round */
function bather(p: Part, x: number, s: number) {
  const o = (list: Pt2[]) => { const r = list.map(([u, t]): Pt2 => [x + s * u, t]); return s > 0 ? r : r.reverse(); };
  daub(p, '#4f5a52', o([[-0.4, 0.06], [0.44, 0.05], [0.46, 0.16], [0.1, 0.24], [-0.4, 0.2]]), 0.012);
  daub(p, '#96402f', o([[-0.48, 0.3], [-0.2, 0.18], [0.3, 0.28], [0.36, 0.42], [0, 0.46], [-0.12, 0.62], [-0.4, 0.58]]), 0.016);
  const limb = (a: number, b: number, c: number, d: number, r: number, q: number, k?: number) => ridge(p, CLAY, x + s * a, b, x + s * c, d, r, q, k);
  limb(-0.3, 0.42, -0.1, 0.2, 0.1, 0.085, 0.09);
  limb(-0.06, 0.2, 0.2, 0.33, 0.075, 0.055, 0.08);
  limb(0.2, 0.33, 0.47, 0.13, 0.05, 0.03);
  limb(-0.04, 0.16, 0.42, 0.09, 0.06, 0.03);
  limb(-0.22, 0.49, 0.0, 0.52, 0.045, 0.03);
  limb(-0.37, 0.4, -0.42, 0.14, 0.045, 0.03);
  limb(-0.29, 0.58, -0.27, 0.62, 0.07, 0.06, 0.09);
}
/** round red shield with a child on clouds */
function medal(p: Part, x: number) {
  const n = 14;
  const at = (i: number, r: number, k: number) => cove(x + Math.cos((i / n) * 2 * Math.PI) * r, 0.36 + Math.sin((i / n) * 2 * Math.PI) * r, k);
  for (let i = 0; i < n; i++) {
    p.quad('#a4553c', at(i, 0.29, 0.0), at(i + 1, 0.29, 0), at(i + 1, 0.26, 0.05), at(i, 0.26, 0.05));
    p.tri('#8b3a2b', at(i, 0.26, 0.03), at(i + 1, 0.26, 0.03), cove(x, 0.36, 0.03));
  }
  for (const s of [-1, 1]) {
    ridge(p, '#6c7f86', x + s * 0.18, 0.22, x + s * 0.2, 0.34, 0.06, 0.05, 0.05);
    ridge(p, CLAY, x + s * 0.04, 0.26, x + s * 0.09, 0.14, 0.035, 0.025, 0.07);
    ridge(p, CLAY, x + s * 0.06, 0.43, x + s * 0.17, 0.5, 0.03, 0.025, 0.07);
  }
  ridge(p, CLAY, x, 0.42, x, 0.28, 0.07, 0.06, 0.1);
  ridge(p, CLAY, x, 0.53, x, 0.56, 0.055, 0.05, 0.09);
}
/** ochre tile with three rows of four pegs */
function pegs(p: Part, x: number) {
  p.quad(CLAY, cove(x - 0.19, -0.02, 0.03), cove(x + 0.19, -0.02, 0.03), cove(x + 0.19, 0.7, 0.03), cove(x - 0.19, 0.7, 0.03), 0.9);
  const side = (u: number, a: number, b: number) => p.quad('#8b3a2b', cove(u, a, 0), cove(u, b, 0), cove(u, b, 0.03), cove(u, a, 0.03), 0.9);
  side(x + 0.19, -0.02, 0.7);
  side(x - 0.19, 0.7, -0.02);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    const [u, t] = [x + (i - 1) * 0.115, 0.1 + j * 0.16];
    const q = (a: number, k: number) => cove(u + Math.cos(a) * 0.045, t + Math.sin(a) * 0.045, k);
    for (let k = 0; k < 3; k++) p.quad('#d39a50', q(k * 2.094, 0.03), q((k + 1) * 2.094, 0.03), q((k + 1) * 2.094, 0.09), q(k * 2.094, 0.09));
    p.tri('#dfab63', q(0, 0.09), q(2.094, 0.09), q(4.188, 0.09));
  }
}

/** string of glazed eggs */
export function eggs(p: Part, path: Pt2[], y: number, z: number, h = 0.13) {
  along(p, path, (q, l) => {
    if (l < 0.3) return;
    const n = Math.max(1, Math.round(l / 0.19));
    const s = l / n;
    q.detail(0.11, () => {
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * s;
        const o: V3[] = [[x, y - h / 2, z], [x + s * 0.4, y, z], [x, y + h / 2, z], [x - s * 0.4, y, z]];
        for (let k = 0; k < 4; k++) q.tri(k % 2 ? '#dca65a' : '#c98f45', o[k], o[(k + 1) % 4], [x, y, z + 0.06]);
      }
    });
  });
}

/** smooth beam with a string of eggs, red tiles, the cove with its glazed figures, and the cornice */
export function upperCornice(p: Part, path: Pt2[], figures = true) {
  const y = L.beam;
  const o: Array<[number, number, Mat]> = [[0, 0, WALL], [0.13, 0, WALL], [0.13, 0.44, LEAF], [0.17, 0.47, OCHRE], [0.17, 0.6, OCHRE], [0.13, 0.64, WALL], [0.13, 1.24, RED], [0.2, 1.27, RED], [0.2, 1.4, WALL], [0.9, 1.74, WALL], [0.96, 1.75, WALL], [0.96, 1.96, WALL], [1.08, 2.14, WALL], [1.08, 2.26, DARK], [0, 2.32, DARK]];
  p.run(path, o.map(([d, h]): Pt2 => [d, y + h]), o.slice(0, -1).map((q) => q[2]));
  eggs(p, path, y + 0.535, 0.17);
  if (figures) along(p, path, (q, l) => {
    if (l < 0.5) return;
    const n = Math.max(1, Math.round(l / 3.5));
    const s = l / n;
    q.detail(0.15, () => {
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * s;
        if (s < 2) return pegs(q, x);
        medal(q, x);
        for (const e of [-1, 1]) bather(q, x + e * (s / 2 - 0.19 + 0.29) / 2 , -e);
        if (i || l > 5) pegs(q, x - s / 2);
      }
      if (l > 5) pegs(q, l);
    });
  });
}

/** row of small slanted leaves, red and ochre on a dark band */
export function painted(p: Part, x0: number, x1: number, y: number, h: number, z: number) {
  if (x1 - x0 < 0.12) return;
  p.flat('#8f6a55', x0, x1, y - h / 2, y + h / 2, z + 0.012);
  const n = Math.max(1, Math.round((x1 - x0) / 0.2));
  const s = (x1 - x0) / n;
  p.detail(0.08, () => {
    for (let i = 0; i < n; i++) {
      const x = x0 + i * s;
      p.quad(i % 2 ? RED : '#d8c08a', [x + s * 0.1, y - h * 0.4, z + 0.02], [x + s * 0.62, y - h * 0.4, z + 0.02], [x + s * 0.95, y + h * 0.4, z + 0.02], [x + s * 0.43, y + h * 0.4, z + 0.02]);
    }
  });
}

/** mouldings under the eaves and the gutter */
export function eaves(p: Part, path: Pt2[]) {
  const y = L.eaves;
  p.run(path, [[-0.03, y], [0.03, y + 0.005], [0.1, y + 0.1], [0.12, y + 0.26], [0.27, y + 0.4], [0.29, y + 0.58], [0.46, y + 0.8], [0.48, y + 0.98], [0.4, y + 0.99], [0.5, y + 1.02], [0.54, y + 1.22], [0.3, y + 1.26], [-0.1, y + 1.24]], [WALL, WALL, WALL, WALL, WALL, WALL, WALL, WALL, DARK, DARK, DARK, DARK]);
}

/** level face of any outline: seen from above, or from below when `up` is false */
export function level(p: Part, m: Mat, ring: Pt2[], y: number, up = true, light = 1) {
  const q = new Part();
  q.volume(ring, y, y, m, null);
  for (let i = 0; i < q.tint.length; i++) {
    const v = [0, 3, 6].map((k): V3 => [q.pos[i * 9 + k], y, q.pos[i * 9 + k + 2]]);
    if (up) p.tri(m, v[0], v[1], v[2], light);
    else p.tri(m, v[0], v[2], v[1], light);
  }
}

/** open balustrade along a path between solid piers */
export function parapet(p: Part, path: Pt2[], y: number, h: number, m: Mat = PALE, pier = 0.44, every = 3.2) {
  along(p, path, (q, l) => {
    const n = Math.max(1, Math.round(l / every));
    for (let i = 0; i <= n; i++) {
      const x = (i * l) / n;
      q.box(m, x - pier / 2, x + pier / 2, y, y + h, -pier / 2, pier / 2, true);
      q.box(m, x - pier / 2 - 0.05, x + pier / 2 + 0.05, y + h - 0.1, y + h + 0.03, -pier / 2 - 0.05, pier / 2 + 0.05, true);
      if (i < n && l / n > pier + 0.3) q.balustrade(m, x + pier / 2, x + l / n - pier / 2, y, h - 0.03, 0, 0.27, 0.24);
    }
  });
}

/** path moved outward */
export const out = (path: Pt2[], d: number): Pt2[] => offset(path, d, false);
