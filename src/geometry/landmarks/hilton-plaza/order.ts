import { ShapeUtils, Vector2 } from 'three';
import type { Pt2 } from '../../../types';
import { type Mat, Part, type Win, type V3 } from '../../heroes/iconicKit';
import { shrub } from '../../heroes/palaceKit';
import { hash, stamp } from '../palais-ephrussi/kit';
import { RELIEFS } from './reliefs';

/** Members of the Hilton Vienna Plaza. Heights in metres over the pavement, read from the photo of 31 July 2024 through a camera fitted to the plan. */
export const [CREAM, GAP, GRANITE, SEAM, DARK, BROWN, GOLD, RAIL, GLASS]: Mat[] = ['#d9cfbd', '#5f574b', 'granite#7b5145', '#4d322b', 'metal#2b2627', 'metal#3a2b28', 'metal#c39a45', 'metal#7b5547', '#46606c'];
/** top of the granite, foot and top of the attic */
export const [STONE, FOOT, TOP] = [6.9, 23.55, 26.8];
/** flush windows above the granite */
export const FLAT: Pt2 = [7.78, 9.36];
/** windows of the bays from below; panes one above the other */
export const ROWS: Array<[lo: number, hi: number, panes: number]> = [[10.67, 12.2, 2], [13.48, 15.03, 2], [16.37, 17.86, 2], [18.35, 20.64, 3], [21.18, 23.47, 3]];
/** French windows of the dark strips at the corners */
export const FRENCH: Pt2[] = [[0.35, 3.43], [3.82, 6.5], [6.98, 9.4], [9.98, 12.26], [12.68, 14.9], [15.4, 17.65], [18.23, 20.43], [21.08, 23.3]];
const COURSE = 0.368;

/** upright face between two points of a part's own plan; x runs on from x0 so that no two windows show the same room */
export function face(p: Part, a: Pt2, b: Pt2, x0: number, draw: (q: Part, l: number) => void): void {
  const ry = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const q = new Part();
  draw(q, Math.hypot(b[0] - a[0], b[1] - a[1]));
  p.add(q, a[0] - x0 * Math.cos(ry), 0, a[1] + x0 * Math.sin(ry), ry);
}
/** horizontal face seen from below */
export function under(p: Part, m: Mat, ring: Pt2[], y: number, light = 0.75): void {
  // the outlines have notches, so that a fan from one corner would run across them
  for (const t of ShapeUtils.triangulateShape(ring.map(([x, z]) => new Vector2(x, z)), [])) {
    const [a, b, c] = [ring[t[0]], ring[t[1]], ring[t[2]]];
    const n = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    const v = ([x, z]: Pt2): V3 => [x, y, z];
    if (n > 0) p.tri(m, v(a), v(c), v(b), light); else p.tri(m, v(a), v(b), v(c), light);
  }
}

/** travertine in long courses with open joints; the courses run through the whole house and are cut at sills and heads */
export function stone(p: Part, x0: number, x1: number, y0: number, y1: number, holes: Win[] = [], len = 1.35, seed = 0): void {
  const edges = [y0, y1, ...holes.flatMap((o) => [o.lo, o.hi])].filter((y) => y >= y0 && y <= y1);
  const ys = [...new Set(edges)];
  for (let k = Math.ceil(y0 / COURSE); k * COURSE < y1; k++) if (ys.every((y) => Math.abs(y - k * COURSE) > 0.13)) ys.push(k * COURSE);
  ys.sort((a, b) => a - b);
  // the joints are the dark ground behind the slabs
  let x = x0;
  for (const o of [...holes].sort((a, b) => a.x - b.x)) { p.flat(GAP, x, o.x - o.w / 2, y0, y1, -0.014); p.flat(GAP, o.x - o.w / 2, o.x + o.w / 2, y0, o.lo, -0.014); p.flat(GAP, o.x - o.w / 2, o.x + o.w / 2, o.hi, y1, -0.014); x = o.x + o.w / 2; }
  p.flat(GAP, x, x1, y0, y1, -0.014);
  for (let r = 0; r + 1 < ys.length; r++) {
    const [lo, hi] = [ys[r], ys[r + 1]];
    let runs: Pt2[] = [[x0, x1]];
    for (const o of holes) if (hi > o.lo + 0.01 && lo < o.hi - 0.01) runs = runs.flatMap(([a, b]): Pt2[] => [[a, Math.min(b, o.x - o.w / 2)], [Math.max(a, o.x + o.w / 2), b]]).filter(([a, b]) => b - a > 0.03);
    for (const [a, b] of runs) {
      const n = Math.max(1, Math.round((b - a) / len));
      const cut = [a, ...Array.from({ length: n - 1 }, (_, i) => a + ((b - a) * (i + 1)) / n), b];
      for (let i = 0; i + 1 < cut.length; i++) p.flat(CREAM, cut[i] + (i ? 0.004 : 0), cut[i + 1] - (i + 2 < cut.length ? 0.004 : 0), lo + 0.008, hi - 0.008, 0, 0.93 + 0.12 * hash(cut[i] + seed * 1.7, lo));
    }
  }
}

const bar = (p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number): void => { p.box(m, x0, x1, y0, y1, z - 0.012, z + 0.012); p.quad(m, [x1, y0, z - 0.012], [x0, y0, z - 0.012], [x0, y1, z - 0.012], [x1, y1, z - 0.012]); };
/** railing with nested right angles, the pattern of the house; `gold` gives it a brass hand rail */
export function fret(p: Part, x0: number, x1: number, y: number, h: number, z: number, gold = true): void {
  const w = x1 - x0;
  stamp(p, `fret${w.toFixed(3)}${h.toFixed(3)}${gold}`, x0, y, z, (q) => q.detail(0.03, () => {
    const t = 0.011;
    bar(q, RAIL, 0, w, 0.05, 0.08, 0); bar(q, RAIL, 0, w, h - 0.13, h - 0.105, 0);
    q.limb(gold ? GOLD : RAIL, [0, h, 0], [w, h, 0], 0.022, 0.022, 6);
    const c = w / 2;
    for (const [k, top] of [[0.3, 0.83], [0.17, 0.66], [0.06, 0.5]]) {
      const [a, b] = [c - k * w, c + k * w];
      bar(q, RAIL, a - t, a + t, 0.08, h * top, 0); bar(q, RAIL, b - t, b + t, 0.08, h * top, 0); bar(q, RAIL, a - t, b + t, h * top - t, h * top + t, 0);
    }
    for (const x of [t, w - t, 0.1 * w, 0.9 * w]) bar(q, RAIL, x - t, x + t, 0.05, h, 0);
  }));
}
/** guard of a French window: two flat arches of brass over the nested pattern */
export function guard(p: Part, x: number, w: number, y: number, h: number, z: number): void {
  stamp(p, `guard${w.toFixed(3)}${h.toFixed(3)}`, x, y, z, (q) => q.detail(0.03, () => {
    const t = 0.011;
    const bow = (u: number): number => h - 0.09 * (2 * u - 1) ** 2;
    for (let i = 0; i < 8; i++) for (const [m, dy, r] of [[GOLD, 0, 0.018], [RAIL, -0.1, 0.012]] as Array<[Mat, number, number]>) q.limb(m, [(-0.5 + i / 8) * w, bow(i / 8) + dy, 0], [(-0.5 + (i + 1) / 8) * w, bow((i + 1) / 8) + dy, 0], r, r, 5);
    bar(q, RAIL, -w / 2, w / 2, 0.06, 0.085, 0);
    for (const u of [0.02, 0.16, 0.3, 0.7, 0.84, 0.98]) bar(q, RAIL, (u - 0.5) * w - t, (u - 0.5) * w + t, 0.06, bow(u), 0);
    for (const [k, top] of [[0.13, 0.72], [0.06, 0.55]]) { bar(q, RAIL, -k * w - t, -k * w + t, 0.085, h * top, 0); bar(q, RAIL, k * w - t, k * w + t, 0.085, h * top, 0); bar(q, RAIL, -k * w - t, k * w + t, h * top - t, h * top + t, 0); }
  }));
}

/** plan of a bay about its middle: three nearly equal faces */
const PLAN: Pt2[] = [[-1.06, 0], [-0.36, 0.43], [0.36, 0.43], [1.06, 0]];
const grown = (k: number, e = 0): Pt2[] => PLAN.map(([x, z]) => [x * k + Math.sign(x) * e, z ? z * k + e : 0]);

/** one bay with its corbel; `rows` storeys high, closed at the top by a slab that carries a balcony */
export function bay(p: Part, x: number, seed: number, rows: number): void {
  const at = ([u, v]: Pt2): Pt2 => [x + u, v];
  const start = 10.12;
  // three steps of the corbel
  for (const [i, k] of [0.52, 0.7, 0.87].entries()) {
    const [y0, y1] = [start - 0.5 + i * 0.165, start - 0.5 + (i + 1) * 0.165];
    const o = grown(k).map(at);
    for (let j = 0; j < 3; j++) p.on(o[j], o[j + 1], (q, l) => q.flat(CREAM, 0, l, y0, y1 - 0.018, 0, 0.96));
    under(p, CREAM, o, y0);
  }
  under(p, CREAM, PLAN.map(at), start);
  for (let j = 0; j < 3; j++) {
    const [a, b] = [at(PLAN[j]), at(PLAN[j + 1])];
    const X = seed * 7 + j * 2;
    face(p, a, b, X, (q, l) => {
      let y = start;
      for (const [lo, hi, n] of ROWS.slice(0, rows)) {
        stone(q, X, X + l, y, lo - 0.05, [], 2, seed + j);
        q.box(DARK, X - 0.01, X + l + 0.01, lo - 0.05, lo, -0.1, 0.035);
        q.pane({ x: X + l / 2, w: l, lo, hi }, -0.07, DARK, 2, n, 0.065, GLASS);
        // casement in front of the fixed panes, now and then open a hand's breadth at the top
        q.detail(0.04, () => { for (const s of [0, 1]) q.box(DARK, X + (s ? l - 0.1 : 0), X + (s ? l : 0.1), lo, hi, -0.07, 0.005); q.box(DARK, X, X + l, hi - 0.09, hi, -0.07, 0.005); });
        y = hi;
      }
      stone(q, X, X + l, y, rows === ROWS.length ? FOOT : ROWS[rows][0] - 0.02, [], 2, seed + j);
    });
  }
  // posts at the folds
  for (const [lo, hi] of ROWS.slice(0, rows)) for (const j of [1, 2]) { const o = at(PLAN[j]); p.box(DARK, o[0] - 0.045, o[0] + 0.045, lo, hi, o[1] - 0.09, o[1] + 0.012); }
}
/** balcony on a bay: slab y0 to y1, railing round three sides */
export function balcony(p: Part, x: number, y0: number, y1: number, m: Mat): void {
  const at = (o: Pt2[]): Pt2[] => o.map(([u, v]) => [x + u, v]);
  const [body, lip] = [at(grown(1, 0.03)), at(grown(1, 0.08))];
  if (y1 - y0 > 0.2) {
    p.run(body, [[0, y0], [0, y0 + 0.12], [0.03, y0 + 0.12], [0.03, y0 + 0.2], [0, y0 + 0.2], [0, y1 - 0.12], [0.05, y1 - 0.12], [0.05, y1]], m);
    under(p, m, body, y0);
  }
  p.volume([...lip, [x + 1.14, -0.3], [x - 1.14, -0.3]], y1 - 0.02, y1, '#4a3f3a', null);
  const r = at(grown(1, 0.0));
  for (let j = 0; j < 3; j++) p.on(r[j], r[j + 1], (q, l) => fret(q, 0, l, y1, 1.08, 0));
}

/** a relief of gilt bronze on a plate that swells forward, w wide */
export function relief(p: Part, kind: number, x: number, y: number, z: number, w: number, h: number): void {
  stamp(p, `relief${kind}${w}${h}`, x, y, z, (q) => {
    const { gold, ground } = RELIEFS[kind % RELIEFS.length];
    const at = (u: number, v: number, d: number): V3 => [(u - 0.5) * w, (1 - v) * h, 0.06 + 0.13 * 4 * u * (1 - u) + d];
    const [gw, gh] = [ground[0].length, ground.length];
    const g = (i: number, j: number): number => 0.022 * (Number(ground[Math.min(gh - 1, j)][Math.min(gw - 1, i)]) / 9);
    q.detail(0.05, () => { for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const d = [g(i, j + 1), g(i + 1, j + 1), g(i + 1, j), g(i, j)]; q.quad('metal#4b5350', at(i / gw, (j + 1) / gh, d[0]), at((i + 1) / gw, (j + 1) / gh, d[1]), at((i + 1) / gw, j / gh, d[2]), at(i / gw, j / gh, d[3]), 0.72 + 14 * d[3]); } });
    const [W, H] = [gold[0].length, gold.length];
    const c = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H || gold[j][i] === '.' ? 0 : Number(gold[j][i]));
    // a corner of the grid takes the mean of its four cells: the rims of the figures sink into the ground
    const d = (i: number, j: number): number => 0.002 + 0.062 * ((c(i - 1, j - 1) + c(i, j - 1) + c(i - 1, j) + c(i, j)) / 36);
    q.detail(0.04, () => q.curve(() => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (c(i, j)) q.quad(GOLD, at(i / W, (j + 1) / H, d(i, j + 1)), at((i + 1) / W, (j + 1) / H, d(i + 1, j + 1)), at((i + 1) / W, j / H, d(i + 1, j)), at(i / W, j / H, d(i, j)), 0.8 + 0.035 * c(i, j)); }));
    // rim of the plate
    const n = 12;
    for (let i = 0; i < n; i++) { const [a, b] = [i / n, (i + 1) / n]; const s = (u: number, v: number, k: number): V3 => { const o = at(u, v, 0); return [o[0], o[1], k ? o[2] : 0]; }; q.quad('metal#3c4341', s(a, 0, 1), s(b, 0, 1), s(b, 0, 0), s(a, 0, 0)); q.quad('metal#3c4341', s(a, 1, 0), s(b, 1, 0), s(b, 1, 1), s(a, 1, 1), 0.7); }
    q.quad('metal#3c4341', [-w / 2, 0, 0], [-w / 2, 0, 0.06], [-w / 2, h, 0.06], [-w / 2, h, 0]); q.quad('metal#3c4341', [w / 2, 0, 0.06], [w / 2, 0, 0], [w / 2, h, 0], [w / 2, h, 0.06]);
  });
}

/** tall opening in the granite with stepped edges: French window, relief, upper window. `motif` < 0 leaves the relief out */
export const PORT: Omit<Win, 'x'> = { w: 2.24, lo: 0.2, hi: 6.1 };
export function port(p: Part, x: number, motif: number, foot = 0.55): void {
  // three steps inwards on both sides and at the top
  const [s, t] = [0.115, 0.15];
  for (let i = 0; i < 3; i++) {
    const [w, hi, z] = [PORT.w / 2 - i * s, PORT.hi - i * s * 1.15, -i * t];
    for (const k of [-1, 1]) {
      const [a, b] = [x + k * w, x + k * (w - s)];
      const q: [V3, V3] = [[a, 0.2, z], [a, 0.2, z - t]];
      const o = k < 0 ? q : [q[1], q[0]];
      p.quad(GRANITE, o[0], o[1], [o[1][0], hi, o[1][2]], [o[0][0], hi, o[0][2]], 0.82);
      p.flat(GRANITE, Math.min(a, b), Math.max(a, b), 0.2, hi, z - t, 0.92);
    }
    p.quad(GRANITE, [x - w, hi, z - t], [x + w, hi, z - t], [x + w, hi, z], [x - w, hi, z], 0.7);
    p.flat(GRANITE, x - w, x + w, hi - s * 1.15, hi, z - t, 0.92);
  }
  const [w, hi, z] = [PORT.w - 6 * s, PORT.hi - 3 * s * 1.15, -3 * t];
  // jambs of bronze behind the last step
  for (const k of [-1, 1]) p.box(BROWN, x + k * (w / 2) - 0.06, x + k * (w / 2) + 0.06, foot, hi, z - 0.2, z + 0.02);
  p.box(GRANITE, x - w / 2 - 0.02, x + w / 2 + 0.02, 0.2, foot, z - 0.2, z + 0.14);
  p.pane({ x, w, lo: foot, hi: 2.95 }, z - 0.14, BROWN, 2, 1, 0.13, '#3c4a4c');
  p.detail(0.03, () => { for (const k of [-1, 1]) p.limb(GOLD, [x + k * 0.09, 1.35, z - 0.03], [x + k * 0.09, 1.75, z - 0.03], 0.014, 0.014, 5); });
  p.box(BROWN, x - w / 2, x + w / 2, 2.95, 3.82, z - 0.2, z - 0.06);
  if (motif >= 0) relief(p, motif, x, 3.02, z - 0.06, w - 0.1, 0.74);
  p.pane({ x, w, lo: 3.82, hi }, z - 0.14, BROWN, 4, 0, 0.05, GLASS);
  p.box(BROWN, x - w / 2 - 0.06, x + w / 2 + 0.06, hi - 0.06, hi + 0.1, z - 0.2, z + 0.02, true);
  p.box(BROWN, x - 0.07, x + 0.07, 3.82, hi, z - 0.14, z - 0.06);
  p.box(BROWN, x - w / 2, x + w / 2, 3.82, 3.92, z - 0.14, z - 0.03);
}
/** big slabs of granite with fine joints */
export function granite(p: Part, x0: number, x1: number, y0: number, y1: number, holes: Win[], seed = 0): void {
  p.wall(GRANITE, x0, x1, y0, y1, holes, 0, 0.02);
  p.detail(0.02, () => {
    for (const y of [1.55, 2.95, 4.3, 5.55, 6.35]) if (y > y0 + 0.1 && y < y1 - 0.1) { let runs: Pt2[] = [[x0, x1]]; for (const o of holes) if (y > o.lo && y < o.hi) runs = runs.flatMap(([a, b]): Pt2[] => [[a, Math.min(b, o.x - o.w / 2)], [Math.max(a, o.x + o.w / 2), b]]).filter(([a, b]) => b - a > 0.05); for (const [a, b] of runs) p.flat(SEAM, a, b, y - 0.006, y + 0.006, 0.003); }
    // upright joints beside the openings and half-way between them, slabs of a slightly different cut
    for (const o of holes) for (const k of [-1, 1]) { const x = o.x + k * (o.w / 2 + 0.42); if (x > x0 + 0.1 && x < x1 - 0.1) p.flat(SEAM, x - 0.005, x + 0.005, y0, y1, 0.003); }
    for (let k = 0; k * 1.0 < x1 - x0 - 1; k++) { const [a, b] = [x0 + k + 0.02, x0 + k + 0.98]; for (const [u, v] of [[6.36, y1], [5.56, 6.34]]) if (u > y0 && v <= y1 + 0.01 && hash(k + seed, u) > 0.55 && !holes.some((o) => v > o.lo && u < o.hi && b > o.x - o.w / 2 && a < o.x + o.w / 2)) p.flat('granite#83584b', a, b, u, v, 0.002); }
  });
  p.box(SEAM, x0, x1, 0.2, 0.32, -0.02, 0.03);
}
/** trough of granite with an evergreen, in front of a window */
export function trough(p: Part, x: number, seed: number): void {
  p.box(GRANITE, x - 0.85, x + 0.85, 0.2, 0.62, 0.05, 0.62, true);
  p.box('#3d3027', x - 0.77, x + 0.77, 0.6, 0.625, 0.12, 0.55);
  for (const [u, r] of [[-0.42, 0.44], [0.08, 0.52], [0.5, 0.4]]) shrub(p, ['#4e6338', '#465a34'][seed % 2], [x + u, 0.6 + r * 0.85, 0.33], [r, r * (0.86 + 0.2 * hash(seed, u)), r * 0.72]);
}

/** dark strip of French windows from x0 to x1, ground to attic */
export function strip(p: Part, x0: number, x1: number, seed: number): void {
  const [e, m, d] = [0.14, 0.2, 0.32];
  const w = (x1 - x0 - 2 * e - m) / 2;
  const mids = [x0 + e + w / 2, x1 - e - w / 2];
  p.quad(DARK, [x0, 0.2, 0], [x0, 0.2, -d], [x0, FOOT, -d], [x0, FOOT, 0], 0.8); p.quad(DARK, [x1, 0.2, -d], [x1, 0.2, 0], [x1, FOOT, 0], [x1, FOOT, -d], 0.8);
  for (const [a, b] of [[x0, x0 + e], [mids[0] + w / 2, mids[1] - w / 2], [x1 - e, x1]]) { p.box(DARK, a, b, 0.2, FOOT, -d, -0.03); p.detail(0.05, () => p.box(DARK, a + 0.04, b - 0.04, 0.2, FOOT, -0.03, 0.0)); }
  FRENCH.forEach(([lo, hi], r) => {
    const up = FRENCH[r + 1]?.[0] ?? FOOT;
    for (const [i, x] of mids.entries()) {
      p.pane({ x, w, lo, hi }, -d + 0.02 + 0.0001 * (seed * 3 + i), DARK, r ? 1 : 2, r ? 1 : 1, 0.075, GLASS);
      if (r) guard(p, x, w - 0.02, lo, 1.0, -0.1); else p.detail(0.04, () => { p.box(DARK, x - w / 2, x + w / 2, 0.35, 0.75, -d + 0.05, -d + 0.1); guard(p, x, w - 0.04, 0.72, 0.85, -0.16); });
    }
    // spandrel with two ledges
    p.box(DARK, x0 + e, x1 - e, hi, up, -d, -0.13);
    p.box(DARK, x0 + 0.05, x1 - 0.05, hi, hi + 0.1, -0.13, -0.02); p.box(DARK, x0 + 0.05, x1 - 0.05, up - 0.1, up, -0.13, 0.0);
    p.detail(0.04, () => p.box(DARK, x0 + e, x1 - e, (hi + up) / 2 - 0.02, (hi + up) / 2 + 0.02, -0.13, -0.09));
  });
  p.box(BROWN, x0, x1, 0.2, 0.36, -d, 0.03);
}

/** one metre of the attic, l wide, front at z = 0: a French window between posts. `rail` false where a balcony lies in front */
export function cell(p: Part, x: number, l: number, rail: boolean): void {
  const [lo, hi, d, b] = [23.98, 26.2, 0.34, 0.15];
  p.quad(DARK, [x + b, lo, 0], [x + b, lo, -d], [x + b, hi, -d], [x + b, hi, 0], 0.8); p.quad(DARK, [x + l - b, lo, -d], [x + l - b, lo, 0], [x + l - b, hi, 0], [x + l - b, hi, -d], 0.8);
  p.flat(DARK, x, x + b, lo, hi, 0); p.flat(DARK, x + l - b, x + l, lo, hi, 0);
  p.detail(0.06, () => p.box(DARK, x - 0.05, x + 0.05, lo, hi, 0, 0.035));
  p.quad(DARK, [x + b, lo, 0], [x + l - b, lo, 0], [x + l - b, lo, -d], [x + b, lo, -d]); p.quad(DARK, [x + b, hi, -d], [x + l - b, hi, -d], [x + l - b, hi, 0], [x + b, hi, 0], 0.7);
  p.pane({ x: x + l / 2, w: l - 2 * b, lo, hi }, -d, DARK, 1, 1, 0.07, GLASS);
  if (rail) guard(p, x + l / 2, l - 2 * b, lo, 1.0, -0.07);
}
