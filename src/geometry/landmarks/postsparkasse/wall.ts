import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';

/** Slabs, bolts, windows and the cornice of the Postsparkasse. All of it faces +z; heights are model heights, the street lies at 0.2. */

/** the slabs of Sterzing marble differ from one to the next */
const SLABS = ['#e3e1d9', '#dddbd3', '#d7d8d4', '#e4dfd1', '#d0d2ce', '#dfded8', '#dad8cf'];
const JOINT = '#a9a79f';
export const GRANITE = 'granite#c9bea7';
export const GRANITES = ['granite#cbc0aa', 'granite#c5baa4', 'granite#cfc4ad', 'granite#c2b8a5'];
export const ALU = 'metal#9b9d9d';
export const STUD = 'metal#929393';
export const FRAME = '#d3d3ce';
const GLASS = '#33404a';
const TIN = '#4b4e4d';

export const pick = (a: number, b: number) => {
  const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return k - Math.floor(k);
};

/** a course of marble, sill of the first floor, and what lies over it, counted in courses */
export const ROW = 0.42;
export const SILL = 8.55;
export const row = (k: number) => SILL + k * ROW;
/** windows of the four marble floors: first and last course */
export const FLOORS: Pt2[] = [[0, 8], [11, 18], [21, 28], [31, 37]];
/** ledge over the granite, foot of the cornice, eaves */
export const [ROLL, FOOT, EAVE] = [7.25, 24.9, 25.72];
/** granite part: top of the plinth, windows of the ground floor and the mezzanine */
export const PLINTH = 1.1;
export const LOW: Pt2[] = [[1.2, 2.86], [4.17, 7.05]];
export const W = 1.8;
export const PITCH = 3.08;

/** round cap of a bolt */
export function bolt(p: Part, x: number, y: number, z: number, r = 0.034, d = 0.03, m: Mat = STUD, n = 5) {
  p.detail(0.064, () => p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n];
      p.tri(m, [x, y, z + d], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z]);
    }
  }));
}
/** pillow-shaped stud or bar of oxidised aluminium */
export function stud(p: Part, x: number, y: number, z: number, w: number, h: number, d: number, m: Mat = STUD) {
  const [a, b, k] = [w / 2, h / 2, Math.min(w, h) * 0.28];
  p.detail(h < 0.1 ? 0.064 : 0.1, () => {
    const o: V3[] = [[x - a, y - b, z], [x + a, y - b, z], [x + a, y + b, z], [x - a, y + b, z]];
    const q: V3[] = [[x - a + k, y - b + k, z + d], [x + a - k, y - b + k, z + d], [x + a - k, y + b - k, z + d], [x - a + k, y + b - k, z + d]];
    p.quad(m, q[0], q[1], q[2], q[3]);
    for (let j = 0; j < 4; j++) p.quad(m, o[j], o[(j + 1) % 4], q[(j + 1) % 4], q[j], [0.8, 0.95, 1.08, 0.95][j]);
  });
}

/** two studs under the upper edge, the bolt in the middle, one stud below */
function motif(p: Part, x: number, y: number, w: number) {
  for (const s of [-1, 1]) stud(p, x + s * w * 0.29, y + ROW * 0.79, 0.004, 0.1, 0.062, 0.034);
  bolt(p, x, y + ROW * 0.5, 0.004);
  stud(p, x, y + ROW * 0.2, 0.004, 0.1, 0.062, 0.034);
}
const slabs = (p: Part, x0: number, x1: number, y0: number, y1: number, k: number) =>
  p.flat(SLABS[Math.floor(pick(x0 * 7.1 + k, y0 * 3.3) * SLABS.length)], x0 + 0.004, x1 - 0.004, y0 + 0.004, y1 - 0.004, 0.004, 0.975 + 0.05 * pick(y0, x1));

export interface Axis { x: number; w?: number }
export type Style = 'centre' | 'wing' | 'rolled';

/** marble from the ledge to the cornice: square slabs in columns, four over each window; `rolled`: long ones that swell like cushions */
export function marble(p: Part, x0: number, x1: number, axes: Axis[], style: Style) {
  const wins = (f: number): Win[] => axes.map((a) => ({ x: a.x, w: a.w ?? W, lo: row(FLOORS[f][0]), hi: row(FLOORS[f][1]) }));
  const cuts = [ROLL + 0.4, row(9.5), row(19.5), row(29.5), FOOT];
  for (let f = 0; f < 4; f++) p.wall(JOINT, x0, x1, cuts[f], cuts[f + 1], wins(f), -0.03, 0.34);
  const cols: { a: number; b: number; open: boolean; end: boolean }[] = [];
  let from = x0;
  const fill = (a: number, b: number, open: boolean) => {
    if (b - a < 0.05) return;
    const n = open ? 4 : Math.max(1, Math.round((b - a) / 0.42));
    for (let i = 0; i < n; i++) cols.push({ a: a + ((b - a) * i) / n, b: a + ((b - a) * (i + 1)) / n, open, end: i === 0 || i === n - 1 });
  };
  for (const a of axes) {
    const w = (a.w ?? W) / 2;
    fill(from, a.x - w, false);
    fill(a.x - w, a.x + w, true);
    from = a.x + w;
  }
  fill(from, x1, false);
  const shut = (k: number) => FLOORS.findIndex(([a, b]) => k >= a && k < b);
  const last = FLOORS[3][1];
  // tall slabs under the first floor, and the frieze with its row of bars
  for (const c of cols) {
    const x = (c.a + c.b) / 2;
    slabs(p, c.a, c.b, ROLL + 0.4, SILL, 1);
    bolt(p, x, SILL - 0.2, 0.004);
    slabs(p, c.a, c.b, row(last), FOOT, 2);
    stud(p, x, row(last) + 0.1, 0.004, (c.b - c.a) * 0.88, 0.13, 0.055);
    bolt(p, x, row(last) + 0.24, 0.004);
    bolt(p, x, FOOT - 0.16, 0.004);
  }
  if (style === 'rolled') {
    const runs = (k: number): Pt2[] => {
      if (shut(k) < 0) return [[x0, x1]];
      const o: Pt2[] = [];
      let a = x0;
      for (const w of wins(0)) { o.push([a, w.x - w.w / 2]); a = w.x + w.w / 2; }
      return [...o, [a, x1]];
    };
    for (let k = 0; k < last; k++) for (const [a, b] of runs(k)) {
      const n = Math.max(1, Math.round((b - a) / 1.05));
      const w = (b - a) / n;
      const off = k % 2 ? w / 2 : 0;
      const at = [a, ...Array.from({ length: n }, (_, i) => a + w * (i + 1) - off).filter((x) => x > a + 0.1 && x < b - 0.1), b];
      const y = row(k);
      for (let i = 0; i + 1 < at.length; i++) {
        const m = SLABS[Math.floor(pick(at[i] * 5.3 + k, y) * SLABS.length)];
        const [l, r] = [at[i] + 0.003, at[i + 1] - 0.003];
        p.curve(() => [[0, 0.004], [0.14, 0.034], [0.5, 0.045], [0.86, 0.034], [1, 0.004]].forEach(([v, d], j, all) => {
          if (!j) return;
          const [u, e] = all[j - 1];
          p.quad(m, [l, y + u * ROW, e], [r, y + u * ROW, e], [r, y + v * ROW, d], [l, y + v * ROW, d]);
        }));
      }
      const q = Math.max(1, Math.round((b - a) / 0.52));
      for (let i = 0; i < q; i++) bolt(p, a + ((i + 0.5) * (b - a)) / q, y + ROW * 0.5, 0.044);
    }
    return;
  }
  for (let k = 0; k < last; k++) {
    const f = shut(k);
    for (const c of cols) {
      if (f >= 0 && c.open) continue;
      const [x, y, w] = [(c.a + c.b) / 2, row(k), c.b - c.a];
      slabs(p, c.a, c.b, y, y + ROW, 3);
      const bars = (v: number) => stud(p, x, y + v * ROW, 0.004, w * 0.9, 0.115, 0.055);
      const top = f === 3 ? last - 1 - k : -1;
      if (f === 0 && k === 2) {
        bars(0.22);
        bars(0.78);
        bolt(p, x, y + ROW * 0.5, 0.004);
      } else if (top === 1) {
        bars(0.22);
        bars(0.78);
        bolt(p, x, y + ROW * 0.5, 0.004);
      } else if (top === 4) {
        for (const s of [-1, 1]) stud(p, x + s * w * 0.29, y + ROW * 0.82, 0.004, 0.1, 0.062, 0.034);
        bolt(p, x, y + ROW * 0.53, 0.004);
        bars(0.2);
      } else if (top === 2 || top === 3) motif(p, x, y, w);
      else if (style === 'centre' && !(top === 0 || (f === 0 && k < 2) || (f >= 0 && k === FLOORS[f][1] - 1 && c.end))) motif(p, x, y, w);
      else bolt(p, x, y + ROW * 0.5, 0.004);
    }
  }
}

/** window in three parts under a panel with a row of small stamped plates; `cross`: height of the transom, 0 for none */
export function sash(p: Part, o: Win, z: number, cross = 0.62, parts = 3) {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  const head = o.hi - 0.32;
  p.pane({ ...o, hi: head }, z, FRAME, 1, 1, 0.07, GLASS);
  // rolled shutter behind its panel, iron lintel, sheet on the sill
  p.box(FRAME, l, r, head, o.hi - 0.1, z, z + 0.09);
  p.box(ALU, l, r, o.hi - 0.09, o.hi, z, z + 0.2);
  p.detail(0.064, () => {
    const n = 11;
    for (let i = 0; i < n; i++) {
      const x = l + ((i + 0.5) * o.w) / n;
      p.quad(ALU, [x - 0.055, head + 0.07, z + 0.098], [x + 0.055, head + 0.07, z + 0.098], [x + 0.045, head + 0.13, z + 0.11], [x - 0.045, head + 0.13, z + 0.11], 1.1);
    }
  });
  p.box(TIN, l - 0.03, r + 0.03, o.lo - 0.02, o.lo + 0.03, z, 0.07);
  if (parts === 3) for (const s of [-1, 1]) {
    p.box(FRAME, o.x + s * o.w * 0.235 - 0.06, o.x + s * o.w * 0.235 + 0.06, o.lo, head, z, z + 0.1);
    // casement of the middle light
    p.box(FRAME, o.x + s * (o.w * 0.235 - 0.09) - 0.03, o.x + s * (o.w * 0.235 - 0.09) + 0.03, o.lo + 0.07, head, z, z + 0.065);
  } else p.box(FRAME, o.x - 0.07, o.x + 0.07, o.lo, head, z, z + 0.1);
  if (cross) {
    const y = o.lo + (head - o.lo) * cross;
    p.box(FRAME, l, r, y - 0.055, y + 0.055, z, z + 0.12);
    p.box(FRAME, l + 0.06, r - 0.06, o.lo + (y - o.lo) * 0.36 - 0.014, o.lo + (y - o.lo) * 0.36 + 0.014, z, z + 0.055);
  }
}
/** iron bars before a window of the ground floor */
function grille(p: Part, o: Win, z: number) {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  p.detail(0.064, () => {
    const n = 14;
    for (let i = 0; i <= n; i++) p.box('#c3c5c2', l + (o.w * i) / n - 0.016, l + (o.w * i) / n + 0.016, o.lo, o.hi - 0.3, z, z + 0.032);
    for (const y of [0.14, 0.24, 0.36, 1.3]) p.box('#c3c5c2', l, r, o.lo + y - 0.018, o.lo + y + 0.018, z + 0.005, z + 0.045);
  });
}

/** granite up to the ledge: courses that swell downward and are cut back under their edge, each with bolts; bare in `clear` [x0, x1, y0, y1] */
export function granite(p: Part, x0: number, x1: number, axes: Axis[], clear: [number, number, number, number][] = [], gaps: Win[] = []) {
  const wins = (k: number): Win[] => [...axes.map((a): Win => ({ x: a.x, w: a.w ?? W, lo: LOW[k][0], hi: LOW[k][1] })), ...gaps.filter((g) => (k ? g.hi > 3.6 : g.lo < 3.6))].sort((a, b) => a.x - b.x);
  p.wall(GRANITE, x0, x1, PLINTH, 3.6, wins(0), 0, 0.4);
  p.wall(GRANITE, x0, x1, 3.6, ROLL, wins(1), 0, 0.4);
  const n = 14;
  const h = (ROLL - PLINTH) / n;
  for (let k = 0; k < n; k++) {
    const y = PLINTH + k * h;
    let runs: Pt2[] = [[x0, x1]];
    const cut = (a: number, b: number) => { runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, a)], [Math.max(s, b), e]]).filter(([s, e]) => e - s > 0.06); };
    for (const w of [...wins(0), ...wins(1)]) if (y + h > w.lo + 0.05 && y < w.hi - 0.05) cut(w.x - w.w / 2, w.x + w.w / 2);
    for (const c of clear) if (y + h > c[2] + 0.05 && y < c[3] - 0.05) cut(c[0], c[1]);
    for (const [a, b] of runs) {
      const s = Math.max(1, Math.round((b - a) / 1.5));
      const cuts = [a, ...Array.from({ length: s - 1 }, (_, i) => a + ((i + 1 + (k % 2 ? 0.18 : -0.18)) * (b - a)) / s), b];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const m = GRANITES[Math.floor(pick(cuts[i] + k * 3.7, k) * GRANITES.length)];
        const [l, r] = [cuts[i] + (i ? 0.004 : 0), cuts[i + 1] - (i + 2 < cuts.length ? 0.004 : 0)];
        const o: Pt2[] = [[0.13, 0.006], [0.145, 0.055], [0.24, 0.076], [0.6, 0.05], [0.995, 0.008]];
        p.curve(() => o.forEach(([v, d], j) => {
          if (j) p.quad(m, [l, y + o[j - 1][0] * h, o[j - 1][1]], [r, y + o[j - 1][0] * h, o[j - 1][1]], [r, y + v * h, d], [l, y + v * h, d], j === 1 ? 0.7 : 1);
        }));
        // cut ends at the windows and corners
        for (const [x, side] of [[l, -1], [r, 1]] as const) if ((side < 0 && !i) || (side > 0 && i + 2 === cuts.length)) for (let j = 1; j + 1 < o.length; j++) {
          const q: V3[] = [[x, y + o[0][0] * h, 0], [x, y + o[j][0] * h, o[j][1]], [x, y + o[j + 1][0] * h, o[j + 1][1]]];
          if (side > 0) p.tri(m, q[0], q[1], q[2], 0.9);
          else p.tri(m, q[0], q[2], q[1], 0.9);
        }
      }
      if (b - a < 0.3) continue;
      const q = Math.max(1, Math.round((b - a) / 0.62));
      for (let i = 0; i < q; i++) bolt(p, a + ((i + 0.5) * (b - a)) / q, y + h * 0.42, 0.062, 0.036, 0.034);
    }
  }
  for (const a of axes) {
    const [g, z] = [{ x: a.x, w: a.w ?? W, lo: LOW[0][0], hi: LOW[0][1] }, { x: a.x, w: a.w ?? W, lo: LOW[1][0], hi: LOW[1][1] }];
    sash(p, g, -0.36, 0, 2);
    grille(p, g, -0.16);
    sash(p, z, -0.36);
  }
  // plinth with cellar lights
  const doors = gaps.filter((g) => g.lo < 1);
  const lights = axes.map((a): Win => ({ x: a.x, w: 0.62, lo: 0.42, hi: 0.86 }));
  const holes = [...lights, ...doors.map((d) => ({ ...d, hi: PLINTH }))].sort((a, b) => a.x - b.x);
  p.wall(GRANITE, x0, x1, 0.2, PLINTH, holes, 0.1, 0.5);
  p.quad(GRANITE, [x0, PLINTH, 0.1], [x1, PLINTH, 0.1], [x1, PLINTH + 0.03, 0], [x0, PLINTH + 0.03, 0]);
  for (const o of lights) {
    p.flat('#26282a', o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, -0.12);
    p.detail(0.06, () => { for (let i = 1; i < 6; i++) p.box('#5d605f', o.x - o.w / 2 + (o.w * i) / 6 - 0.012, o.x - o.w / 2 + (o.w * i) / 6 + 0.012, o.lo, o.hi, -0.04, -0.015); });
  }
}
/** rounded ledge over the granite */
export const LEDGE: Pt2[] = [[0, ROLL], [0.09, ROLL + 0.02], [0.14, ROLL + 0.08], [0.165, ROLL + 0.17], [0.16, ROLL + 0.27], [0.11, ROLL + 0.36], [0, ROLL + 0.41]];

/** depth and height of the cornice */
export const [OUT, LIP] = [1.12, 0.2];
/** underside of the eaves: three stepped strips, then a long sloping slab; edge of sheet metal; falling back to the attic */
export const CORNICE: Pt2[] = [[0, FOOT], [0.1, FOOT + 0.04], [0.11, FOOT + 0.12], [0.23, FOOT + 0.16], [0.24, FOOT + 0.24], [0.36, FOOT + 0.28], [0.37, FOOT + 0.36], [OUT - 0.02, EAVE - LIP], [OUT, EAVE - LIP], [OUT + 0.02, EAVE], [-0.85, EAVE + 0.16]];
export const CORNICES: Mat[] = ['#e2d8bf', '#d8cdb2', '#e2d8bf', '#d8cdb2', '#e2d8bf', '#d8cdb2', '#ebe4d2', STUD, 'metal#c5c7c6', '#5f6567'];
/** ribs, pegs and studs under the eaves of one front from x = 0 to l; `a` and `b`: how far the eaves reach past its ends */
export function ribs(p: Part, l: number, a = 0, b = 0) {
  const n = Math.max(1, Math.round((l + Math.min(0, a) + Math.min(0, b)) / 1.12));
  const [x0, x1] = [Math.max(0, -a) + 0.03, l - Math.max(0, -b) - 0.03];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const w = 0.045;
    // iron beam from the wall up to the edge, with a clasp over it
    const lo: V3[] = [[x - w, FOOT + 0.02, 0.1], [x + w, FOOT + 0.02, 0.1], [x + w, EAVE - LIP - 0.07, OUT - 0.02], [x - w, EAVE - LIP - 0.07, OUT - 0.02]];
    p.detail(0.1, () => {
      p.quad(STUD, lo[0], lo[1], lo[2], lo[3], 0.9);
      for (const s of [-1, 1]) {
        const q: V3[] = [[x + s * w, FOOT - 0.05, 0], [x + s * w, FOOT + 0.02, 0.1], [x + s * w, EAVE - LIP - 0.07, OUT - 0.02], [x + s * w, EAVE - LIP + 0.03, OUT - 0.02], [x + s * w, FOOT + 0.42, 0.3]];
        const o = s > 0 ? q.reverse() : q;
        for (let j = 1; j < 4; j++) p.tri(STUD, o[0], o[j], o[j + 1], 0.85);
      }
      p.quad(STUD, [x - w, FOOT - 0.05, 0.002], [x + w, FOOT - 0.05, 0.002], [x + w, FOOT + 0.02, 0.1], [x - w, FOOT + 0.02, 0.1]);
      p.box(STUD, x - 0.06, x + 0.06, EAVE - LIP - 0.06, EAVE - 0.05, OUT, OUT + 0.05);
    });
    if (i === n) break;
    const step = (x1 - x0) / n;
    p.detail(0.064, () => {
      for (let k = 0; k < 3; k++) {
        const u = x + (step * (k + 0.5)) / 3;
        // peg hanging from the outer edge of the slab
        const [y, z] = [EAVE - LIP - 0.13, OUT - 0.13];
        p.curve(() => { for (let j = 0; j < 4; j++) {
          const [a, b] = [(j * Math.PI) / 2, ((j + 1) * Math.PI) / 2];
          const at = (t: number, h: number, r: number): V3 => [u + Math.sin(t) * r, h, z + Math.cos(t) * r];
          p.quad(STUD, at(a, y, 0.036), at(b, y, 0.036), at(b, y + 0.13, 0.028), at(a, y + 0.13, 0.028));
          p.tri(STUD, [u, y - 0.012, z], at(b, y, 0.036), at(a, y, 0.036));
        } });
      }
      for (let j = 0; j < 3; j++) for (let k = 0; k < 5; k++) {
        const u = x + step * (0.14 + 0.18 * k);
        bolt(p, u, FOOT + 0.08 + j * 0.12, 0.105 + j * 0.13, 0.034, 0.03, STUD, 4);
      }
    });
  }
}
