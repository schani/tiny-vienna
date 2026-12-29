import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type V3, type Win } from '../heroes/iconicKit';
import { court, plainRows, roof, roofAt, spiral, strip } from '../heroes/palaceKit';
import { leaf, rosette, shape, stroke } from '../heroes/ringOrnament';
import { spot } from './arkaden/kit';
import { clearStamps, stamp } from './palais-ephrussi/kit';
import { COURTS, FACES, RINGS } from './fleischmarkt-3-5/plan';
import { done, extrude, fields, glazing, hull, parapets, pierced, railing, skylight } from './sonder/kit';

/**
 * Orendihof, Fleischmarkt 3 (Arthur Baron, 1909-10), and the house Fleischmarkt 5 on the same plot.
 * Plan and roofs: city survey, building model and orthophoto of 2025 (data.wien.gv.at). Both fronts were measured in photographs on Wikimedia
 * Commons laid flat against the survey; authors in reference/landmarks/fleischmarkt-3-5/meta.json. Courts and backs are plain: no photograph.
 */
const A: Pt2 = [469.29, -523.84];
const B: Pt2 = [480.96, -521.65];
const D: Pt2 = [484.6, -521.4];
const E: Pt2 = [496.84, -518.71];
const T = 'ashlar#9b9083';
const BR = '#4a4038';
const BRL = '#5a4e44';
const W = '#f1efea';
const SASH = '#f4f3ef';
const DIM = '#4a4b45';
/** the outer bays and the white storeys stand this far behind the pillars */
const Z = -0.45;
const PILLARS = [0.4, 3.95, 7.55, 11.2];
const MID = 5.7;

/** row of twisted leaves, the border of all bronze panels */
const rope = (p: Part, x0: number, x1: number, y: number, z: number): void => {
  p.box(BR, x0, x1, y - 0.05, y + 0.05, z, z + 0.04);
  p.detail(0.05, () => { const n = Math.round((x1 - x0) / 0.14); for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / n; p.quad(BRL, [x - 0.07, y - 0.04, z + 0.05], [x - 0.01, y - 0.05, z + 0.07], [x + 0.07, y + 0.04, z + 0.05], [x + 0.01, y + 0.05, z + 0.07]); } });
};
const cord = (p: Part, x: number, y0: number, y1: number, z: number): void => {
  p.box(BR, x - 0.05, x + 0.05, y0, y1, z, z + 0.05);
  p.detail(0.05, () => { const n = Math.round((y1 - y0) / 0.16); for (let i = 0; i < n; i++) { const y = y0 + ((i + 0.5) * (y1 - y0)) / n; p.quad(BRL, [x - 0.045, y - 0.07, z + 0.055], [x + 0.045, y - 0.01, z + 0.075], [x + 0.045, y + 0.07, z + 0.055], [x - 0.045, y + 0.01, z + 0.075]); } });
};
/** long oval boss of beaten bronze */
const oval = (p: Part, x: number, y: number, w: number, h: number, z: number): void => {
  const ring = (k: number): Pt2[] => Array.from({ length: 14 }, (_, i) => { const a = (i * Math.PI) / 7; return [x + (Math.cos(a) * w * k) / 2, y + (Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7 * h * k) / 2]; });
  const [o, u] = [ring(1), ring(0.62)];
  p.curve(() => o.forEach((a, i) => { const j = (i + 1) % 14; p.quad(BRL, [...a, z], [...o[j], z], [...u[j], z + 0.05], [...u[i], z + 0.05]); }));
  shape(p, BR, u, z + 0.05);
  p.box(BRL, x - 0.02, x + 0.02, y - h * 0.25, y + h * 0.25, z + 0.05, z + 0.075);
};

/** bronze oriel between two pillars: a front face and two slanting ones, with a balcony on its head */
function oriel(p: Part): void {
  const plan: Pt2[] = [[-1.36, -0.55], [-1.32, -0.12], [-0.62, 0.6], [0.62, 0.6], [1.32, -0.12], [1.36, -0.55]];
  const top = plan.map(([x, z]): V3 => [x, 12.4, z]);
  p.quad(BR, top[1], top[2], top[3], top[4]); p.quad(BR, top[0], top[1], top[4], top[5]);
  for (let i = 0; i < 5; i++) p.on(plan[i], plan[i + 1], (q, l) => {
    if (i === 0 || i === 4) return void q.flat(BR, 0, l, 5.9, 12.4, 0);
    const mid = i === 2;
    q.flat(BR, 0, l, 6.0, 8.1, 0); q.flat(BR, 0, l, 11.3, 12.4, 0);
    // sloping foot
    q.quad(BR, [0, 6.0, 0], [0.12, 5.62, -0.35], [l - 0.12, 5.62, -0.35], [l, 6.0, 0], 0.8);
    for (const x of mid ? [l * 0.3, l * 0.7] : [l / 2]) oval(q, x, 7.05, 0.34, 1.35, 0.0);
    for (const x of [0.06, l - 0.06]) cord(q, x, 6.0, 12.3, 0);
    for (const y of [6.08, 8.05, 11.4, 12.3]) rope(q, 0.08, l - 0.08, y, 0);
    glazing(q, BR, mid ? [0.1, l / 2, l - 0.1] : [0.1, l - 0.1], [8.15, 9.6, 11.3], -0.08, { cols: mid ? 2 : 3, rows: 2, fine: 0.03, post: 0.07, glass: DIM });
    q.box(BRL, l / 2 - 0.3, l / 2 + 0.3, 11.62, 12.1, 0, 0.03); q.box(BR, l / 2 - 0.22, l / 2 + 0.22, 11.7, 12.02, 0.03, 0.05);
  });
  p.quad(BR, [-1.2, 5.62, -0.37], [-1.0, 5.62, -0.9], [1.0, 5.62, -0.9], [1.2, 5.62, -0.37], 0.7);
  railing(p, BR, plan.slice(1, 5), 12.4, 0.85, 0.14, 0.025);
}

/** head of a pillar: snails and foliage in front, rows of bells on both sides, a chain of flowers hanging down */
function head(p: Part): void {
  p.box(T, -0.44, 0.44, 15.95, 16.62, -1.0, 0.05, true);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
    const [x, y, r] = [s * 0.2, 14.35 + i * 0.4, 0.2];
    strip(p, T, spiral(x, y, r, s > 0 ? 0.3 : 0.2, s * 1.6), [0.09, ...Array.from({ length: 40 }, () => 0.09)], 0.0, 0.11);
    p.ball(T, [x, y, 0.06], [0.06, 0.06, 0.07], 6);
  }
  for (let i = 0; i < 9; i++) { const a = i * 2.399; leaf(p, T, [Math.cos(a) * 0.1, 15.62 + Math.sin(a) * 0.12], [Math.cos(a) * 0.4, 15.62 + Math.sin(a) * 0.36], 0.2, 0.02 + (i % 3) * 0.02, 0.09, 0.05); }
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) for (let i = 0; i < 4; i++) {
    const [y, z] = [14.35 + k * 0.27, -0.12 - i * 0.2];
    p.box(T, s > 0 ? 0.4 : -0.48, s > 0 ? 0.48 : -0.4, y, y + 0.2, z - 0.07, z + 0.07, true);
  }
  p.detail(0.08, () => { for (let i = 0; i < 9; i++) rosette(p, T, 0, 13.95 - i * 0.22, 0, 0.085 - i * 0.005, 0.05); });
  p.box(T, -0.02, 0.02, 11.4, 12.1, 0, 0.04);
}

/** garland waving along the soffit of the ledge */
function wave(p: Part, x0: number, x1: number, y: number, z: number): void {
  const n = Math.round((x1 - x0) / 0.9);
  const l = (x1 - x0) / n;
  for (let i = 0; i < n; i++) stamp(p, `wave${l}`, x0 + (i + 0.5) * l, y, z, (q) => {
    for (const [d, w] of [[0.06, 0.09], [-0.05, 0.07]]) strip(q, T, Array.from({ length: 13 }, (_, k): Pt2 => { const t = k / 12 - 0.5; return [t * l, d + 0.12 * Math.sin(t * Math.PI * 2)]; }), Array(13).fill(w), 0, 0.09);
    for (const s of [-1, 1]) leaf(q, T, [s * 0.18, s * 0.1], [s * 0.42, -s * 0.16], 0.16, 0.02, 0.08, 0.04);
    q.ball(T, [0, 0, 0.05], 0.06, 6);
  });
}

/** travertine storeys of Fleischmarkt 3 */
function lower(p: Part): void {
  for (const x of PILLARS) {
    p.box(T, x - 0.4, x + 0.4, -0.6, 16.0, -1.1, 0);
    for (const u of [-0.08, 0, 0.08]) p.box(T, x + u - 0.015, x + u + 0.015, 2.2, 13.9, 0, 0.025);
    p.box(T, x - 0.46, x + 0.46, -0.6, 0.55, -1.1, 0.06);
    stamp(p, 'pillar head', x, 0, 0, head);
  }
  for (let i = 0; i < 3; i++) {
    const [x0, x1] = [PILLARS[i] + 0.4, PILLARS[i + 1] - 0.4];
    const c = (x0 + x1) / 2;
    stamp(p, 'oriel', c, 0, 0, oriel);
    glazing(p, BR, fields(x0, x1, 3), [12.4, 14.0, 16.5], -0.95, { cols: 3, rows: 2, glass: DIM });
    // shop: door in the middle bay
    const xs = fields(x0, x1, 3);
    glazing(p, BR, xs, [3.1, 4.3, 5.9], -0.92, { cols: 3, rows: 1, glass: DIM });
    glazing(p, BR, xs, [i === 1 ? 0.2 : 0.75, 3.1], -0.92, { cols: i === 1 ? 1 : 2, rows: i === 1 ? 1 : 3, glass: '#59594c' });
    if (i !== 1) p.box(T, x0, x1, -0.6, 0.72, -1.1, -0.8);
    else for (const s of [-1, 1]) p.box('metal#b79a5d', c + s * 0.36 - 0.02, c + s * 0.36 + 0.02, 1.0, 1.7, -0.84, -0.76);
    p.flat(BR, x0, x1, 5.6, 12.4, -1.0);
  }
  // outer bays
  for (const [x0, x1, e0, e1] of [[-2.75, 0, -3.85, -2.75], [11.6, 14.2, 14.2, 15.6]]) {
    p.box(T, e0, e1, -0.6, 16.0, -1.3, Z);
    p.box(T, e0 - 0.0, e1, -0.6, 0.55, -1.3, Z + 0.06);
    const [z, xs] = [Z - 0.32, fields(x0, x1, 2)];
    const xs4 = fields(x0, x1, 4);
    glazing(p, BR, xs, [12.45, 14.1, 16.0], z, { cols: 4, rows: 2, glass: DIM });
    glazing(p, BR, xs, [7.9, 9.3, 10.75], z, { cols: 4, rows: 2, glass: DIM });
    glazing(p, BR, xs, [3.1, 4.3, 5.75], z, { cols: 4, rows: 1, glass: DIM });
    glazing(p, BR, xs, [0.75, 3.1], z, { cols: 3, rows: 2, glass: '#59594c' });
    p.box(T, x0, x1, -0.6, 0.72, -1.1, z + 0.12);
    for (const [y0, y1] of [[5.75, 7.9], [10.75, 12.45]]) {
      p.box(BR, x0, x1, y0, y1, z - 0.2, z + 0.06);
      for (const y of [y0 + 0.09, y1 - 0.09]) rope(p, x0 + 0.1, x1 - 0.1, y, z + 0.06);
      for (const x of xs) cord(p, Math.min(x1 - 0.06, Math.max(x0 + 0.06, x)), y0, y1, z + 0.06);
      for (let i = 0; i < 4; i++) { const x = (xs4[i] + xs4[i + 1]) / 2; p.box(BRL, x - 0.24, x + 0.24, y0 + 0.3, y1 - 0.3, z + 0.06, z + 0.085); p.box(BR, x - 0.17, x + 0.17, y0 + 0.37, y1 - 0.37, z + 0.085, z + 0.1); }
    }
  }
  // ledge: forward over the pillars
  const path: Pt2[] = [[-3.85, Z], [-0.04, Z], [-0.04, 0], [11.64, 0], [11.64, Z], [15.6, Z]];
  // (Part.run wants plan coordinates, which are x and z here as well)
  p.run(path, [[-0.5, 15.95], [0, 15.95], [0.06, 16.1], [0.06, 16.5], [0.2, 16.62], [0.26, 16.7], [0.26, 17.05], [0.32, 17.12], [0.32, 17.2], [-0.6, 17.26]], T);
  wave(p, 0.3, 11.3, 16.32, 0.09);
  for (const x of [-0.04, 11.64]) p.box(T, x < 1 ? x : x - 0.3, x < 1 ? x + 0.3 : x, 15.95, 17.2, -1.1, 0);
  p.quad(T, [0, 16.0, -1.1], [11.6, 16.0, -1.1], [11.6, 16.0, 0], [0, 16.0, 0], 0.75);
}

/** white storeys with the curved gable; the plane is Z */
function upper(p: Part): void {
  const pairs: number[][] = [[-1.8, -0.4], [1.58, 2.95], [5.0, 6.48], [8.55, 10.0], [12.03, 13.48]];
  const row = (lo: number, hi: number): Win[] => pairs.flat().map((x) => ({ x, w: 0.95, lo, hi }));
  const [r1, r2] = [row(17.65, 19.65), row(21.4, 23.3)];
  const o = { deep: 0.3, sash: SASH, cols: 2, rows: 3, bar: 0.05 };
  pierced(p, W, -3.85, 15.6, 16.0, 20.5, r1, o);
  pierced(p, W, -3.85, 15.6, 20.5, 24.3, r2, o);
  for (const w of [...r1, ...r2]) { p.box(SASH, w.x - 0.47, w.x + 0.47, w.hi - 0.68, w.hi - 0.6, -0.3, -0.22); p.box(SASH, w.x - 0.05, w.x + 0.05, w.lo, w.hi - 0.6, -0.3, -0.23); }
  // piers between and within the pairs, sills and heads
  for (const [lo, hi] of [[17.65, 19.65], [21.4, 23.3]]) {
    p.run([[-2.45, 0], [14.1, 0]], [[0, lo - 0.3], [0.1, lo - 0.26], [0.12, lo - 0.16], [0.07, lo - 0.1], [0.12, lo - 0.04], [0, lo]], W);
    p.run([[-2.45, 0], [14.1, 0]], [[0, hi + 0.0], [0.09, hi + 0.02], [0.14, hi + 0.1], [0, hi + 0.16]], W);
    for (let i = 0; i < 4; i++) { const [a, b] = [pairs[i][1] + 0.6, pairs[i + 1][0] - 0.6]; p.box(W, a, b, lo, hi, 0, 0.05); p.box(W, a + 0.12, b - 0.12, lo, hi - 0.14, 0.05, 0.075); p.box(W, a + 0.24, b - 0.24, lo, hi - 0.26, 0.075, 0.1); }
  }
  // gable, half of it: flat end, two steps, curve
  const half: Pt2[] = [[-3.85, 25.1], [-2.35, 25.1], [-2.35, 25.35], [-1.2, 25.42], [-1.2, 25.66], [0, 25.78]];
  const bow = Array.from({ length: 13 }, (_, i): Pt2 => { const t = i / 12; return [t * MID, 25.86 + 0.95 * Math.sin((t * Math.PI) / 2)]; });
  const left = [...half, ...bow];
  const line = [...left, ...[...left].reverse().slice(1).map(([x, y]): Pt2 => [2 * MID - x, y])];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    if (b[0] - a[0] < 0.01) { p.box(W, a[0] - 0.02, a[0] + 0.02, Math.min(a[1], b[1]), Math.max(a[1], b[1]), -0.6, 0); continue; }
    p.quad(W, [a[0], 24.3, 0], [b[0], 24.3, 0], [b[0], b[1], 0], [a[0], a[1], 0]);
    p.quad(W, [b[0], 24.3, -0.6], [a[0], 24.3, -0.6], [a[0], a[1], -0.6], [b[0], b[1], -0.6]);
    // coping: three steps of moulding and a copper cover
    for (const [y0, y1, d] of [[-0.62, -0.44, 0.06], [-0.44, -0.2, 0.14], [-0.2, 0.0, 0.26]]) { const [u, v] = [Math.min(b[0], a[0]), Math.max(b[0], a[0])]; p.quad(W, [u, a[1] + y0, d], [v, b[1] + y0, d], [v, b[1] + y1, d], [u, a[1] + y1, d]); p.quad(W, [u, a[1] + y0, 0], [v, b[1] + y0, 0], [v, b[1] + y0, d], [u, a[1] + y0, d], 0.7); }
    p.quad('seam#8fc0ae', [a[0], a[1], 0.3], [b[0], b[1], 0.3], [b[0], b[1] + 0.05, -0.7], [a[0], a[1] + 0.05, -0.7]);
    p.quad('seam#8fc0ae', [a[0], a[1] - 0.05, 0.3], [b[0], b[1] - 0.05, 0.3], [b[0], b[1], 0.3], [a[0], a[1], 0.3]);
  }
  for (const x of [-3.85, 15.6]) p.on(x < 0 ? [x, -1.4] : [x, 0], x < 0 ? [x, 0] : [x, -1.4], (q, l) => q.flat(W, 0, l, 16, 25.1, 0));
  // carved ornament: two birds in scrolls about a vase
  const c = '#8b765e';
  stamp(p, 'birds', MID + 0.1, 25.0, 0, (q) => {
    for (const s of [-1, 1]) {
      const m = (o2: Pt2[]): Pt2[] => o2.map(([x, y]): Pt2 => [x * s, y]);
      for (const [x, y, r, a, t] of [[1.15, 0.35, 0.34, 0.5, 1.5], [0.75, -0.3, 0.3, 0.6, -1.5], [1.25, -0.42, 0.24, 0.1, 1.4], [0.42, -0.8, 0.22, 0.9, 1.3]]) { const o2 = m(spiral(x, y, r, a, t)); strip(q, c, o2, o2.map((_, i) => 0.13 - (0.05 * i) / o2.length), 0, 0.14); q.ball(c, [x * s, y, 0.06], 0.07, 6); }
      stroke(q, c, m([[0.1, -0.1], [0.35, 0.3], [0.62, 0.52], [0.8, 0.8]]), 0.34, 0.1); stroke(q, c, m([[0.3, 0.7], [0.5, 0.5], [0.4, 0.15], [0.1, -0.3]]), 0.4, 0.13);
      q.ball(c, [0.34 * s, 0.82, 0.14], [0.13, 0.12, 0.12], 7); q.limb(c, [0.44 * s, 0.82, 0.16], [0.62 * s, 0.76, 0.18], 0.05, 0.01, 5);
      for (const [x, y, a] of [[1.5, 0.1, 0.4], [1.0, 0.75, 1.2], [1.55, -0.55, -0.5], [0.75, -0.95, -1.4], [0.2, -1.05, -1.6], [0.95, 0.05, 2.4]]) leaf(q, c, [x * s, y], [(x + Math.cos(a) * 0.3) * s, y + Math.sin(a) * 0.3], 0.2, 0.03, 0.1, 0.05);
    }
    q.lathe(c, [[0.05, -1.0], [0.2, -0.75], [0.24, -0.45], [0.12, -0.2], [0.2, 0.0], [0.16, 0.35], [0, 0.6]], 0, 0.06, 12, -Math.PI / 2, Math.PI / 2);
  });
}

/** plaster front of Fleischmarkt 5 over a dark rendered base */
function five(p: Part, l: number): void {
  const g = '#d9d5d1';
  const line = '#8f8a85';
  const base = '#857d76';
  const x4 = [1.95, 4.7, 7.5, 10.3];
  const rows: Pt2[] = [[9.85, 11.9], [14.0, 15.95], [17.95, 19.85], [22.0, 23.65]];
  const cut = [9.8, 13.0, 17.0, 21.3, 25.97];
  rows.forEach(([lo, hi], r) => pierced(p, g, 0, l, cut[r], cut[r + 1], x4.map((x) => ({ x, w: 1.6, lo, hi })), { deep: 0.34, sash: '#f3f2ee', cols: 1, rows: 0, bar: 0.09 }));
  for (const [lo, hi] of rows) for (const x of x4) { p.box('#f3f2ee', x - 0.8, x + 0.8, hi - 0.62, hi - 0.52, -0.34, -0.24); p.box('#f3f2ee', x - 0.06, x + 0.06, lo, hi - 0.5, -0.34, -0.23); p.box('#f3f2ee', x - 0.03, x + 0.03, hi - 0.5, hi, -0.34, -0.26); }
  // grooves drawn in the plaster: storey bands, sunk panels, corner blocks
  for (const y of [12.12, 13.65, 16.12, 17.55, 20.02, 23.95]) p.box(g, 0, l, y, y + 0.05, 0, 0.05);
  for (const y of [12.75, 16.8, 20.5, 24.5]) {
    for (const x of x4) for (const s of [0, 0.1]) { p.box(line, x - 0.85 + s, x + 0.85 - s, y + 0.4 - s, y + 0.42 - s, 0, 0.012); if (!s) for (const e of [-1, 1]) p.box(line, x + e * 0.85 - 0.01, x + e * 0.85 + 0.01, y - 0.35, y + 0.42, 0, 0.012); }
    for (const x of [3.32, 6.1, 8.9]) p.box(line, x - 0.24, x + 0.24, y + 0.4, y + 0.43, 0, 0.014);
  }
  for (const [lo, hi] of rows) for (const x of [3.32, 6.1, 8.9]) for (const y of [hi - 0.08, hi - 0.75]) p.box(line, x - 0.24, x + 0.24, y, y + 0.03, 0, 0.014);
  for (let y = 10.2; y < 21; y += 0.44) for (const [a, b] of [[0, 0.6], [l - 0.55, l]]) p.box(line, a, b, y, y + 0.025, 0, 0.012);
  p.run([[0, 0], [l, 0]], [[0, 21.0], [0.12, 21.1], [0.2, 21.3], [0.45, 21.42], [0.5, 21.6], [0.68, 21.68], [0.7, 21.84], [0, 21.98]], g);
  p.box('metal#6f6a66', 0, l, 21.84, 21.88, 0, 0.72);
  p.run([[0, 0], [l, 0]], [[0, 25.0], [0.12, 25.1], [0.3, 25.42], [0.5, 25.5], [0.55, 25.68], [0.72, 25.76], [0.75, 25.93], [0, 25.98]], g);
  p.run([[0, 0], [l, 0]], [[0.6, 25.9], [0.82, 25.94], [0.84, 26.06], [0.6, 26.04]], 'metal#7fa898');
  // base
  const up: Win[] = [{ x: 2.25, w: 2.0, lo: 5.7, hi: 7.9 }, { x: 6.3, w: 4.4, lo: 5.6, hi: 7.85 }, { x: 10.3, w: 2.0, lo: 5.5, hi: 7.8 }];
  const low: Win[] = [{ x: 2.25, w: 2.0, lo: 0.2, hi: 4.2 }, { x: 6.3, w: 4.4, lo: 0.2, hi: 4.15 }, { x: 10.3, w: 2.0, lo: 0.2, hi: 4.1 }];
  p.wall(base, 0, l, 4.8, 9.8, up, 0.14, 0.5); p.wall(base, 0, l, -0.6, 4.8, low, 0.14, 0.7);
  p.box(base, 0, l, 9.1, 9.82, 0.1, 0.22); p.box(line, 0, l, 9.8, 9.84, 0, 0.26);
  up.forEach((w, i) => { const n = i === 1 ? 4 : 2; glazing(p, '#39352f', fields(w.x - w.w / 2 + 0.05, w.x + w.w / 2 - 0.05, n), [w.lo + 0.08, w.hi - 0.05], -0.3, { glass: '#5f6a63', post: 0.13 }); p.box('#4b4640', w.x - w.w / 2 - 0.05, w.x + w.w / 2 + 0.05, w.lo - 0.08, w.lo + 0.02, -0.3, 0.24); });
  low.forEach((w, i) => { const n = i === 1 ? 4 : 2; glazing(p, '#2f2c28', fields(w.x - w.w / 2 + 0.05, w.x + w.w / 2 - 0.05, n), [0.25, 2.7, 4.05], -0.5, { glass: '#4d524c', post: 0.1 }); for (const s of [-1, 1]) p.box('metal#b9b6ae', w.x + s * 0.14 - 0.015, w.x + s * 0.14 + 0.015, 0.95, 1.65, -0.38, -0.34); });
  // hanging signs: dance school and supermarket
  const board = new Part();
  board.box('#24211d', -0.62, 0.62, -0.42, 0.42, -0.04, 0.04, true);
  for (const e of [0, 1]) { const f = new Part(); f.text('#d9a92e', 'TANZ', 0, 0.12, 0.2, 0.045, 0.01); f.text('#d9a92e', 'SCHULE', 0, -0.12, 0.16, 0.045, 0.01); f.text('#d9a92e', 'WAGNER', 0, -0.34, 0.16, 0.045, 0.01); board.add(f, 0, 0, 0, e * Math.PI); }
  p.add(board, 5.0, 4.95, 0.95, -Math.PI / 2); p.limb('#1d1b19', [5.0, 5.45, 0.14], [5.0, 5.45, 1.6], 0.02, 0.02, 5);
  const spar = new Part();
  spar.arc('#1d6b3c', 0, 0, 0.5, 0.62, -0.05, 0.05, 0, Math.PI * 2, 24); spar.arc('#1d6b3c', 0, 0, 0.5, 0.62, -0.05, 0.05, 0, -Math.PI * 2, 24);
  for (const e of [0, 1]) { const f = new Part(); f.prism('#1d6b3c', [[-0.36, -0.2], [0.36, -0.2], [0, 0.4]], 0, 0.05); f.box('#1d6b3c', -0.07, 0.07, -0.42, -0.2, 0, 0.05); f.box('#8d8f8c', -0.6, 0.6, -1.0, -0.72, 0, 0.05); f.text('#c8322c', 'SPAR', 0, -0.96, 0.2, 0.05, 0.02); spar.add(f, 0, 0, 0, e * Math.PI); }
  p.add(spar, 0.2, 5.6, 0.95, -Math.PI / 2); for (const y of [4.75, 6.1]) p.limb('#3a3a38', [0.2, y, 0.14], [0.2, y, 0.6], 0.025, 0.025, 5);
  p.limb('metal#d6d4ce', [l - 0.08, 9.8, 0.12], [l - 0.08, 25.6, 0.12], 0.06, 0.06, 8);
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(A, B, (q) => { lower(q); const u = new Part(); upper(u); q.add(u, 0, 0, Z); });
  p.on(D, E, five);
  // the building model's flat strip in front reaches over the gable: it ends behind it here
  const list = (FACES as V3[][]).filter((f) => f.length < 14 || f[0][2] > 27);
  p.volume([spot(A, B, -3.8, -0.9), spot(A, B, 15.4, -0.9), [485.6, -522.87], [480.95, -523.86], [467.2, -526.74]], 23, 25.0, 'slab#a9a094', '#cfcac0');
  const on = (x: number, z: number): number => roofAt(list, x, z);
  const copper = 'seam#a5cdbf';
  roof(p, list, 24, (f, k) => (k > 0.1 ? copper : undefined), 'slab#a9a094', copper, [RINGS['110'], ...COURTS]);
  parapets(p, list, on, copper, { from: 29, w: 0.35, h: 0.3, least: 1.2 });
  // sloping copper behind the gable with its groups of windows
  const [u, v]: Pt2[] = [[467.2, -526.74], [480.93, -523.81]];
  p.on(u, v, (q, l) => {
    extrude(q, copper, [[-0.3, 26.8], [0.9, 26.8], [0.05, 29.45], [-0.3, 29.45]], 0.1, l - 0.05);
    for (const [s, n] of [[1.1, 2], [4.0, 3], [7.6, 3], [11.2, 3]]) for (let i = 0; i < n; i++) { const x = s + i * 0.75; q.quad('#d7d9d4', [x - 0.33, 27.4, 0.76], [x + 0.33, 27.4, 0.76], [x + 0.33, 28.9, 0.28], [x - 0.33, 28.9, 0.28]); q.quad('sky#4d5f6a', [x - 0.27, 27.46, 0.775], [x + 0.27, 27.46, 0.775], [x + 0.27, 28.84, 0.335], [x - 0.27, 28.84, 0.335]); }
  });
  for (const [s, n] of [[2.0, 2], [4.0, 2], [6.7, 2], [9.3, 1]]) for (let i = 0; i < n; i++) skylight(p, on, D, E, s + i * 0.95, s + i * 0.95 + 0.8, 0.7, 1.5);
  // house walls beside the taller front and to the neighbours and yards
  const backs = { wall: '#cdc7b9', sash: SASH, rows: [[1.4, 3.5, 1.2], [5.4, 7.6, 1.2], [9.2, 11.4, 1.2], [13.0, 15.2, 1.2], [16.8, 19.0, 1.2], [20.6, 22.8, 1.2], [25.2, 27.0, 1.2]] as Array<[number, number, number]>, bay: 2.9 };
  const ring = RINGS['110'];
  hull(p, ring, (q, l, i, a, b) => {
    const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const top = on(mx + ((b[1] - a[1]) / n) * 0.4, mz - ((b[0] - a[0]) / n) * 0.4);
    // only the yard sides have windows
    if ([18, 19, 20].includes(i)) plainRows(q, l, { ...backs, top });
    else q.wall('#c6c0b3', 0, l, -0.6, top, [], 0, 0);
  }, [0, 1, 2, 13, 14, 15, 16, 17, 18, 19, 20, 21]);
  COURTS.forEach((c) => {
    court(p, c, (q, l) => plainRows(q, l, { ...backs, top: 29.15, bay: 2.6 }));
    p.volume(c, -0.2, 0.22, '#98928a', null);
    cooler(p, c, [(c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2]);
  });
  return done('fleischmarkt-3-5', p, data, 'context-110');
};

/** two rows of fans on a white steel frame, as the orthophoto shows them */
function cooler(p: Part, c: Pt2[], mid: Pt2): void {
  // long side of the well
  const e = Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) > Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) ? 0 : 1;
  const [a, b] = [c[e], c[e + 1]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const q = new Part();
  q.box('#dcdcd6', -l / 2 + 0.1, l / 2 - 0.1, 29.5, 30.7, -1.15, 1.15, true);
  for (let i = 0; i < 8; i++) for (const z of [-0.56, 0.56]) stamp(q, 'fan', ((i + 0.5) / 8 - 0.5) * (l - 0.4), 30.7, z, (f) => {
    f.lathe('#dcdcd6', [[0.52, 0], [0.52, 0.16], [0.46, 0.16], [0.46, 0.04]], 0, 0, 14); f.lathe('#22262a', [[0.46, 0.05], [0, 0.05]], 0, 0, 14); f.lathe('#5d6164', [[0.14, 0.05], [0.12, 0.14], [0, 0.14]], 0, 0, 8);
    for (let k = 0; k < 4; k++) f.add(blade(), 0, 0, 0, (k * Math.PI) / 2);
  });
  for (const x of fields(-l / 2 + 0.3, l / 2 - 0.3, 4)) q.box('metal#8b8f90', x - 0.06, x + 0.06, 29.1, 29.5, -1.3, 1.3, true);
  p.add(q, mid[0], 0, mid[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]));
}
const blade = (): Part => { const b = new Part(); b.quad('#4a4e51', [0.1, 0.12, 0.09], [0.43, 0.12, 0.12], [0.43, 0.08, -0.1], [0.1, 0.08, -0.07]); return b; };
