import type { Pt2 } from '../../../types';
import { lines } from '../../heroes/eastKit';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/palaceKit';
import { flag } from './body';
import { BRONZE, CARVED, GOLD, GRANITE, IRON, JOINT, mirrored, SHAFT, STONE } from './order';

/**
 * The drive that climbs in two arms to the portico, the sunken court between them with the basin of the Athena fountain, flag masts, benches,
 * candelabra and the broad steps to the Ring. Plan drawn over the orthophoto of 2025, slopes from the laser survey, blocks and lamps from photographs.
 * All of it is lifted as one stiff piece: the steps and the feet of the arms run on below the level street, as the Ring lies lower than the forecourts.
 */

/** drive before the portico, floor of the court */
export const TOP = 4.7;
export const COURT = 0.55;
const SETTS = '#b7ad97';
const SLABS = 'slab#a3a39c';
const COPE = '#d5d0c4';
const BLOCK = '#aeaca4';

const [CX, CZ, CR] = [26.8, 17.5, 8.85];
// Both survey sections break at 9.6 m. Ease the metre of extra depth
// out by the apex so the already registered outer half stays in place.
const WALL = 9.6;
function courtEdge(g: number, extra = 0): Pt2 {
  const s = Math.sin(g), r = CR + extra;
  return [CX + Math.cos(g) * r, CZ + s * r + Math.min(s, 0) ** 2];
}
/** outer edge of the northern arm, from the hall to the horse at the street; measured every few metres */
const OUTER: Pt2[] = [[15, 0.4], [21, 0.35], [26.84, 0.33], [30.4, 0.6], [33.7, 1.25], [36.8, 2.5], [39.55, 4.2], [41.9, 5.85], [43.9, 7.5], [45.9, 9.6], [47.4, 12], [48.5, 14.5], [49.3, 16.8], [50.05, 18.9], [51.3, 21.1], [52.9, 23], [55.1, 24.7], [57.6, 25.7], [60.4, 26.05]];

/** cuts across the arm: inner and outer point and the height of the drive there */
interface Cut { a: Pt2; b: Pt2; y: number }
function cuts(): Cut[] {
  const len = OUTER.map(() => 0);
  for (let i = 1; i < len.length; i++) len[i] = len[i - 1] + Math.hypot(OUTER[i][0] - OUTER[i - 1][0], OUTER[i][1] - OUTER[i - 1][1]);
  const at = (d: number): Pt2 => {
    let i = 1;
    while (i < len.length - 1 && len[i] < d) i++;
    const t = Math.max(0, Math.min(1, (d - len[i - 1]) / (len[i] - len[i - 1])));
    return [OUTER[i - 1][0] + (OUTER[i][0] - OUTER[i - 1][0]) * t, OUTER[i - 1][1] + (OUTER[i][1] - OUTER[i - 1][1]) * t];
  };
  // where the ends of the straight piece and of each eighth of the bend meet the outer edge
  const knots: Pt2[] = [[0, 0], [11.1, 11.84], [18.05, 25.3], [25, 41.5], [38.9, len[len.length - 1]]];
  const n = 44;
  return Array.from({ length: n + 1 }, (_, i): Cut => {
    const s = (i / n) * 38.9;
    const k = knots.findIndex(([u], j) => j > 0 && s <= u + 1e-6);
    const [[u0, v0], [u1, v1]] = [knots[k - 1], knots[k]];
    const g = -Math.PI / 2 + ((s - 11.1) / 27.8) * Math.PI;
    const a: Pt2 = s < 11.1 ? [15.7 + s, WALL + 0.05] : courtEdge(g);
    // gentle start and end of the slope
    const t = i / n;
    const e = t < 0.06 ? (t * t) / 0.12 : t - 0.03;
    return { a, b: at(v0 + ((s - u0) / (u1 - u0)) * (v1 - v0)), y: TOP - 5.75 * e };
  });
}

/** wall of granite blocks under a sloping top, seen from +z; from (0) to (l), tops y0 → y1 */
function blocks(p: Part, l: number, foot: number, y0: number, y1: number, phase = 0) {
  const top = (x: number) => y0 + ((y1 - y0) * x) / l;
  p.quad(JOINT, [0, foot, 0], [l, foot, 0], [l, y1, 0], [0, y0, 0], 0.9);
  const h = 0.46;
  const g = 0.016;
  p.detail(0.04, () => {
    for (let r = 0; foot + r * h < Math.max(y0, y1) - 0.04; r++) {
      const lo = foot + r * h + g;
      const joint = (r + phase) % 2 ? 0 : l / 2;
      const runs: Pt2[] = joint ? [[g, joint - g], [joint + g, l - g]] : [[g, l - g]];
      for (const [a, b] of runs) {
        const [ta, tb] = [Math.min(lo + h - 2 * g, top(a)), Math.min(lo + h - 2 * g, top(b))];
        if (Math.max(ta, tb) < lo + 0.03) continue;
        const [ya, yb] = [Math.max(ta, lo), Math.max(tb, lo)];
        const f = 0.035;
        const tone = 0.95 + (((r * 31 + Math.round(a * 17) + phase * 13) % 7) / 7) * 0.09;
        p.quad(BLOCK, [a, lo, f], [b, lo, f], [b, yb, f], [a, ya, f], tone);
        p.quad(BLOCK, [a, ya, f], [b, yb, f], [b, yb, 0], [a, ya, 0], tone);
        p.quad(BLOCK, [a, lo, 0], [a, lo, f], [a, ya, f], [a, ya, 0], tone * 0.92);
        p.quad(BLOCK, [b, lo, f], [b, lo, 0], [b, yb, 0], [b, yb, f], tone * 0.92);
      }
    }
  });
}

const RISE = 0.82;
const THICK = 0.62;
/** retaining wall with parapet along points; the drive lies on the right of the walk, blocks face left */
function retaining(p: Part, path: V3[], foot: number) {
  const n = path.length;
  // direction of the wall at each point, to meet without gaps
  const side = path.map((_, i): Pt2 => {
    const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(n - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
  });
  const at = (i: number, out: number, y: number): V3 => [path[i][0] + side[i][0] * out, path[i][1] + y, path[i][2] + side[i][1] * out];
  for (let i = 0; i + 1 < n; i++) {
    const [a, b] = [at(i, 0, 0), at(i + 1, 0, 0)];
    p.on([a[0], a[2]], [b[0], b[2]], (q, l) => blocks(q, l, foot, a[1] + RISE - 0.16, b[1] + RISE - 0.16, i));
    // towards the drive: smooth slabs
    p.quad(STONE, at(i + 1, -THICK, -0.1), at(i, -THICK, -0.1), at(i, -THICK, RISE - 0.16), at(i + 1, -THICK, RISE - 0.16), i % 2 ? 0.98 : 1.01);
    // coping with a rounded nose
    const o: Pt2[] = [[0.02, RISE - 0.17], [0.13, RISE - 0.14], [0.15, RISE - 0.04], [0.09, RISE], [-THICK / 2, RISE + 0.025], [-THICK - 0.07, RISE], [-THICK - 0.12, RISE - 0.05], [-THICK - 0.1, RISE - 0.14], [-THICK, RISE - 0.17]];
    for (let j = 0; j + 1 < o.length; j++) p.quad(COPE, at(i, o[j][0], o[j][1]), at(i + 1, o[j][0], o[j][1]), at(i + 1, o[j + 1][0], o[j + 1][1]), at(i, o[j + 1][0], o[j + 1][1]), i % 3 ? 1 : 0.97);
  }
}

/** block in the wall that bears a seated historian */
function seat(p: Part, x: number, z: number, foot: number, top: number) {
  const [a, b] = [0.86, 0.74];
  const ring: Pt2[] = [[x - a, z + b], [x + a, z + b], [x + a, z - b], [x - a, z - b]];
  for (let i = 0; i < 4; i++) p.on(ring[i], ring[(i + 1) % 4], (q, l) => blocks(q, l, foot, top - 0.3, top - 0.3, i));
  p.run(ring, [[0.03, top - 0.32], [0.05, top - 0.26], [0.16, top - 0.18], [0.17, top - 0.04], [0.12, top], [-0.76, top + 0.005]], COPE, true);
}

/** granite stand of a horse tamer on two broad steps */
function horseStand(p: Part, x: number, z: number, foot: number, top: number) {
  const ring = (d: number): Pt2[] => [[x - 1.65 - d, z + 1.15 + d], [x + 1.65 + d, z + 1.15 + d], [x + 1.65 + d, z - 1.15 - d], [x - 1.65 - d, z - 1.15 - d]];
  const y = foot;
  p.run(ring(0), [[0.52, y], [0.52, y + 0.62], [0.48, y + 0.66], [0.34, y + 0.67], [0.34, y + 1.2], [0.3, y + 1.24], [0.14, y + 1.25], [0.12, y + 1.34], [0.02, y + 1.42]], BLOCK, true);
  for (let i = 0; i < 4; i++) p.on(ring(0)[i], ring(0)[(i + 1) % 4], (q, l) => blocks(q, l, y + 1.4, top - 0.3, top - 0.3, i));
  p.run(ring(0), [[0.04, top - 0.32], [0.07, top - 0.24], [0.2, top - 0.16], [0.22, top - 0.03], [0.16, top], [-1.15, top + 0.005]], COPE, true);
}

/** bronze candelabrum with three globes on scrolled arms */
function candelabrum(p: Part, x: number, y: number, z: number, turn = 0) {
  const q = new Part();
  q.box(GRANITE, -0.42, 0.42, 0, 0.18, -0.42, 0.42, true);
  q.run([[-0.3, 0.3], [0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]], [[0.06, 0.18], [0.06, 0.26], [0, 0.32], [0, 0.78], [0.05, 0.82], [0.06, 0.88], [-0.02, 0.92], [-0.3, 0.94]], BRONZE, true);
  for (let i = 0; i < 4; i++) {
    const f = new Part();
    leaf(f, BRONZE, 0, 0.36, 0.01, 0.2, 0.36, 0.1);
    f.ball(BRONZE, [0.27, 0.22, 0.04], [0.07, 0.05, 0.09], 6);
    f.ball(BRONZE, [-0.27, 0.22, 0.04], [0.07, 0.05, 0.09], 6);
    q.add(f, Math.sin((i * Math.PI) / 2) * 0.3, 0, Math.cos((i * Math.PI) / 2) * 0.3, (i * Math.PI) / 2);
  }
  q.lathe(BRONZE, [[0.24, 0.92], [0.27, 1.02], [0.2, 1.12], [0.13, 1.18], [0.12, 1.3], [0.16, 1.34], [0.1, 1.42], [0.085, 1.9], [0.07, 2.75], [0.12, 2.8], [0.12, 2.86], [0.07, 2.92], [0.13, 3], [0.13, 3.06], [0.06, 3.12], [0.18, 3.24], [0.3, 3.34], [0.32, 3.4], [0, 3.42]], 0, 0, 14);
  for (let i = 0; i < 8; i++) q.limb(BRONZE, [Math.sin(i * 0.785) * 0.092, 1.44, Math.cos(i * 0.785) * 0.092], [Math.sin(i * 0.785) * 0.07, 2.74, Math.cos(i * 0.785) * 0.07], 0.012, 0.01, 4);
  for (let i = 0; i < 3; i++) {
    const g = (i / 3) * 2 * Math.PI;
    const at = (r: number, h: number): V3 => [Math.sin(g) * r, h, Math.cos(g) * r];
    const arm = [at(0.2, 3.36), at(0.42, 3.3), at(0.56, 3.38), at(0.58, 3.52)];
    for (let j = 0; j < 3; j++) q.limb(BRONZE, arm[j], arm[j + 1], 0.03, 0.025, 6);
    const c = at(0.58, 0);
    q.lathe(BRONZE, [[0.05, 3.5], [0.14, 3.54], [0.15, 3.58], [0.09, 3.6]], c[0], c[2], 10);
    q.ball('lamp#f6efdc', at(0.58, 3.77), 0.19, 12);
    q.lathe(BRONZE, [[0.11, 3.93], [0.15, 3.95], [0.13, 4], [0.06, 4.08], [0.08, 4.12], [0.03, 4.2], [0, 4.3]], c[0], c[2], 10);
  }
  q.lathe(BRONZE, [[0.08, 3.4], [0.06, 3.7], [0.09, 3.78], [0.05, 3.9], [0.06, 4.15], [0.03, 4.28], [0, 4.4]], 0, 0, 8);
  p.add(q, x, y, z, turn);
}

/** flag mast on steps of red granite; its bronze foot leaves room for the griffins */
function mast(p: Part, x: number, z: number, y: number, turn: number) {
  const hex = (r: number): Pt2[] => Array.from({ length: 6 }, (_, i) => [x + Math.sin((-i * Math.PI) / 3 + turn) * r, z + Math.cos((-i * Math.PI) / 3 + turn) * r] as Pt2).reverse();
  const RED = '#8d5a4c';
  for (const [i, r] of [2.4, 2.02, 1.64].entries()) p.run(hex(r), [[0, y - 0.3 + i * 0.18], [0, y + 0.13 + i * 0.18], [-0.03, y + 0.16 + i * 0.18], [-0.45, y + 0.165 + i * 0.18]], RED, true);
  p.volume(hex(1.3), y, y + 0.525, RED, null);
  p.run(hex(1.1), [[0.06, y + 0.52], [0.06, y + 0.68], [0, y + 0.76], [-0.06, y + 1.35], [0.02, y + 1.42], [0.02, y + 1.5], [-0.3, y + 1.56], [-1.1, y + 1.58]], BRONZE, true);
  p.lathe(BRONZE, [[0.62, y + 1.5], [0.6, y + 1.7], [0.42, y + 2.0], [0.36, y + 2.5], [0.46, y + 2.62], [0.5, y + 2.8], [0.38, y + 2.95], [0.33, y + 3.6], [0.42, y + 3.7], [0.4, y + 3.9], [0.24, y + 4.05], [0.2, y + 4.4]], x, z, 18);
  // rows of leaves up the foot
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
    const g = ((i + (r % 2) / 2) / 9) * 2 * Math.PI;
    const f = new Part();
    leaf(f, BRONZE, 0, 0, 0.02, 0.24, 0.42, 0.12);
    const rad = [0.42, 0.37, 0.35, 0.32][r];
    p.add(f, x + Math.sin(g) * rad, y + [1.62, 2.02, 2.95, 3.25][r], z + Math.cos(g) * rad, g);
  }
  const MAST = '#5e2431';
  p.lathe(MAST, [[0.2, y + 4.3], [0.185, y + 9], [0.15, y + 17], [0.105, y + 24.4]], x, z, 14);
  p.lathe(BRONZE, [[0.11, y + 24.3], [0.2, y + 24.5], [0.12, y + 24.7], [0.24, y + 24.86], [0.24, y + 24.96], [0, y + 25]], x, z, 12);
  p.lathe(GOLD, [[0.1, y + 24.96], [0.16, y + 25.05], [0.1, y + 25.15], [0, y + 25.2]], x, z, 10);
  // hoisting rope
  p.limb(IRON, [x + 0.27, y + 2.9, z + 0.2], [x + 0.18, y + 24.4, z + 0.12], 0.008, 0.008, 4);
  flag(p, x, z, y + 17.2, 6.6, 5.6, 'austria', 0.02, 0.35);
}

/** outline of the basin, counter-clockwise seen from above starting at the front lobe's left end; `d` further out */
function pool(d: number): Pt2[] {
  const z0 = 17.3;
  const [R, r] = [4.15 + d, 2.35 + d];
  const pts: Pt2[] = [];
  const arc = (cx: number, cz: number, q: number, a: number, b: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const g = a + ((b - a) * i) / n;
      pts.push([cx + Math.sin(g) * q, z0 + cz + Math.cos(g) * q]);
    }
  };
  const s = 3.65 + d;
  const f = 4.6 + d;
  // front lobe, shoulder, right end, shoulder, back lobe, left end
  const k = Math.acos(Math.min(1, (f - 3.35) / r));
  arc(0, 3.35, r, -k, k, 14);
  pts.push([s, z0 + f], [s, z0 + Math.sqrt(Math.max(0, R * R - (4.85 - s) ** 2))]);
  arc(4.85, 0, R, 0, Math.PI, 26);
  pts.push([s, z0 - Math.sqrt(Math.max(0, R * R - (4.85 - s) ** 2))], [s, z0 - f]);
  arc(0, -3.35, r, Math.PI - k, Math.PI + k, 14);
  pts.push([-s, z0 - f], [-s, z0 - Math.sqrt(Math.max(0, R * R - (4.85 - s) ** 2))]);
  arc(-4.85, 0, R, Math.PI, 2 * Math.PI, 26);
  pts.push([-s, z0 + Math.sqrt(Math.max(0, R * R - (4.85 - s) ** 2))], [-s, z0 + f]);
  return pts;
}

/** basin and stands of the Pallas Athene fountain; every figure is listed as a sculpture */
function fountain(p: Part) {
  const c = COURT;
  const z0 = 17.3;
  const MARBLE = '#dcd6c8';
  p.volume(pool(0.75), c - 0.2, c + 0.16, 'slab#a9a69c', '#a9a69c');
  p.run(pool(0), [[0.42, c + 0.15], [0.42, c + 0.32], [0.36, c + 0.38], [0.26, c + 0.42], [0.24, c + 0.78], [0.3, c + 0.84], [0.4, c + 0.9], [0.42, c + 1.02], [0.36, c + 1.08], [-0.02, c + 1.09], [-0.05, c + 1.04], [-0.05, c + 0.5]], '#b9b3a4', true);
  p.volume(pool(-0.03), c + 0.4, c + 0.86, 'sky#2f6b5e', null);
  // core: a drum with shallow bays, wedge-shaped fronts for the river gods
  const oval = (a: number, b: number, n = 32): Pt2[] => Array.from({ length: n }, (_, i): Pt2 => [Math.sin((i / n) * 2 * Math.PI) * a, z0 + Math.cos((i / n) * 2 * Math.PI) * b]);
  p.run(oval(2.95, 2.3), [[0.12, c + 0.6], [0.12, c + 1.1], [0, c + 1.2], [0, c + 1.95], [0.08, c + 2.02], [0.14, c + 2.12], [0.14, c + 2.24], [-0.7, c + 2.28]], MARBLE, true);
  p.run(oval(2.35, 1.75), [[0, c + 2.2], [-0.06, c + 2.6], [-0.1, c + 3.5], [0, c + 3.56], [0.12, c + 3.62], [0.12, c + 3.74], [0.2, c + 3.8], [0.2, c + 3.9], [-0.5, c + 3.94], [-1.5, c + 3.95]], MARBLE, true);
  for (const s of [-1, 1]) {
    const f = new Part();
    const w: Pt2[] = [[-2.15, 1.2], [-2.0, 3.0], [2.0, 3.0], [2.15, 1.2]];
    f.run(w, [[0.1, c + 0.6], [0.1, c + 1.3], [0.02, c + 1.4], [0.02, c + 1.9], [0.12, c + 1.98], [0.14, c + 2.1], [-0.5, c + 2.14]], MARBLE);
    f.volume(w.slice().reverse(), c + 1.9, c + 2.14, MARBLE, null);
    // shell under the spout
    f.lathe('#cfc6b0', [[0.12, c + 0.8], [0.16, c + 1.0], [0.6, c + 1.2], [0.92, c + 1.42], [0.95, c + 1.48], [0.86, c + 1.46], [0.3, c + 1.24], [0, c + 1.22]], 0, 3.05, 20, -Math.PI / 2, Math.PI / 2);
    f.ball(CARVED, [0, c + 1.72, 3.04], [0.17, 0.2, 0.14], 8);
    p.add(f, 0, 0, z0, s > 0 ? 0 : Math.PI);
    // side shells on their stems (the dolphins below are listed)
    p.lathe(MARBLE, [[0.62, c + 0.7], [0.55, c + 0.98], [0.2, c + 1.1], [0.14, c + 1.5], [0.3, c + 1.62], [0.72, c + 1.78], [0.84, c + 1.9], [0.8, c + 1.94], [0.4, c + 1.82], [0, c + 1.8]], s * 4.55, z0, 24);
    for (let i = 0; i < 12; i++) p.limb(MARBLE, [s * 4.55 + Math.sin(i * 0.5236) * 0.2, c + 1.6, z0 + Math.cos(i * 0.5236) * 0.2], [s * 4.55 + Math.sin(i * 0.5236) * 0.84, c + 1.88, z0 + Math.cos(i * 0.5236) * 0.84], 0.035, 0.06, 5);
    // seats of the two powers
    p.box(MARBLE, s * 1.62 - 0.62, s * 1.62 + 0.62, c + 3.9, c + 4.35, z0 - 0.62, z0 + 0.62, true);
    p.box(MARBLE, s * 1.62 - 0.68, s * 1.62 + 0.68, c + 4.35, c + 4.45, z0 - 0.68, z0 + 0.68, true);
  }
  // fluted column with a leaf capital that bears the goddess
  const y = c + 3.95;
  p.lathe(MARBLE, [[1.0, y - 0.05], [1.0, y + 0.3], [0.92, y + 0.36], [0.96, y + 0.5], [0.86, y + 0.62], [0.78, y + 0.68]], 0, z0, 24);
  const n = 20;
  p.detail(0.16, () => {
    for (let i = 0; i < n; i++) for (const [a, b, l] of [[0, 0.22, 1], [0.22, 0.5, 0.8], [0.5, 0.78, 0.9], [0.78, 1, 1]]) {
      const dip = (t: number) => (t > 0.2 && t < 0.8 ? 1 - 0.09 * Math.sin(((t - 0.2) / 0.6) * Math.PI) : 1);
      const at = (t: number, r: number, h: number): V3 => [Math.sin(((i + t) / n) * 2 * Math.PI) * r * dip(t), h, z0 + Math.cos(((i + t) / n) * 2 * Math.PI) * r * dip(t)];
      for (const [h0, h1, r0, r1] of [[0.66, 1.1, 0.78, 0.68], [1.1, 2.5, 0.68, 0.62], [2.5, 3.4, 0.62, 0.66]]) p.quad(SHAFT, at(a, r0, y + h0), at(b, r0, y + h0), at(b, r1, y + h1), at(a, r1, y + h1), l);
    }
  });
  p.lathe(MARBLE, [[0.66, y + 3.38], [0.76, y + 3.44], [0.76, y + 3.54], [0.64, y + 3.6], [0.7, y + 4.2], [0.92, y + 4.9]], 0, z0, 24);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) {
    const g = ((i + r / 2) / 12) * 2 * Math.PI;
    const f = new Part();
    leaf(f, CARVED, 0, 0, 0.02, 0.36, 0.55 + r * 0.25, 0.2);
    p.add(f, Math.sin(g) * 0.66, y + 3.6 + r * 0.16, z0 + Math.cos(g) * 0.66, g);
  }
  for (let i = 0; i < 4; i++) {
    const f = new Part();
    for (const s of [-1, 1]) {
      f.arc(CARVED, s * 0.62, 4.75, 0, 0.27, 0.62, 0.86, 0, Math.PI * 2, 12);
      f.ball(CARVED, [s * 0.62, 4.75, 0.86], [0.09, 0.09, 0.06], 6);
    }
    f.ball(CARVED, [0, 4.8, 0.92], [0.16, 0.2, 0.1], 6);
    p.add(f, 0, y, z0, (i * Math.PI) / 2);
  }
  p.box(MARBLE, -1.05, 1.05, y + 4.95, y + 5.12, z0 - 1.05, z0 + 1.05, true);
  p.box(MARBLE, -1.12, 1.12, y + 5.12, y + 5.3, z0 - 1.12, z0 + 1.12, true);
  p.box(MARBLE, -0.85, 0.85, y + 5.3, y + 5.55, z0 - 0.85, z0 + 0.85, true);
}

/** front steps of the court; six flights would never end alike, so the treads vary in tone */
function steps(p: Part, x0: number, x1: number, y1: number, z0: number, n: number, rise: number, run: number) {
  for (let i = 0; i < n; i++) {
    const [y, z] = [y1 - i * rise, z0 + i * run];
    const m: Mat = ['#b9a99a', '#b5a899', '#bdae9e'][i % 3];
    p.quad(m, [x0, y - rise, z], [x1, y - rise, z], [x1, y - 0.03, z], [x0, y - 0.03, z], 0.88);
    p.quad(m, [x0, y - 0.03, z + 0.02], [x1, y - 0.03, z + 0.02], [x1, y, z + 0.012], [x0, y, z + 0.012]);
    p.quad(m, [x0, y - 0.03, z], [x1, y - 0.03, z], [x1, y - 0.03, z + 0.02], [x0, y - 0.03, z + 0.02], 0.8);
    p.quad(m, [x0, y, z + 0.012], [x1, y, z + 0.012], [x1, y, z - run + 0.012], [x0, y, z - run + 0.012]);
    // ends of the flight
    const foot = y1 - n * rise;
    p.quad(m, [x0, foot, z - run], [x0, foot, z], [x0, y, z], [x0, y, z - run], 0.9);
    p.quad(m, [x1, foot, z], [x1, foot, z - run], [x1, y, z - run], [x1, y, z], 0.9);
    p.detail(0.012, () => {
      for (let x = x0 + 1.1 + ((i * 7) % 5) * 0.42; x < x1 - 0.3; x += 2.35) {
        p.flat(JOINT, x - 0.005, x + 0.005, y - rise, y, z + 0.022);
        p.quad(JOINT, [x - 0.005, y + 0.002, z], [x + 0.005, y + 0.002, z], [x + 0.005, y + 0.002, z - run], [x - 0.005, y + 0.002, z - run]);
      }
    });
  }
}

/** northern arm with its walls */
function arm(): Part {
  const p = new Part();
  const list = cuts();
  const n = list.length;
  const mix = (c: Cut, t: number, y = 0): V3 => [c.a[0] + (c.b[0] - c.a[0]) * t, c.y + y, c.a[1] + (c.b[1] - c.a[1]) * t];
  // ease the footways: slabs along both walls, setts between, kerb stones at the edges
  const wide = (c: Cut) => Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]);
  for (let i = 0; i + 1 < n; i++) {
    const [c, d] = [list[i], list[i + 1]];
    const strip = (m: Mat, f: (c: Cut) => number, g: (c: Cut) => number, y = 0) => p.quad(m, mix(c, f(c), y), mix(d, f(d), y), mix(d, g(d), y), mix(c, g(c), y));
    const [p0, p1] = [(c: Cut) => 1.0 / wide(c), (c: Cut) => 1 - 2.5 / wide(c)];
    strip(SLABS, () => 0.02, p0, 0.05);
    strip(SETTS, p0, p1);
    strip(SLABS, p1, () => 0.98, 0.05);
    strip('#8f8d85', (c) => p0(c) - 0.012, p0, 0.06);
    strip('#8f8d85', p1, (c) => p1(c) + 0.012, 0.06);
    // faces of the kerbs towards the drive
    p.quad('#8f8d85', mix(c, p0(c), -0.01), mix(c, p0(c), 0.06), mix(d, p0(d), 0.06), mix(d, p0(d), -0.01), 0.85);
    p.quad('#8f8d85', mix(c, p1(c), -0.01), mix(d, p1(d), -0.01), mix(d, p1(d), 0.06), mix(c, p1(c), 0.06), 0.85);
  }
  // both walls run left to right as seen from outside the drive
  const up = (c: Cut, q: Pt2): V3 => [q[0], c.y, q[1]];
  retaining(p, list.map((c) => up(c, c.a)), COURT - 0.05);
  retaining(p, list.map((c) => up(c, c.b)).reverse(), -1.2);
  seat(p, 15.75, WALL - 0.3, COURT - 0.05, 6.05);
  seat(p, 26.7, WALL - 0.3, COURT - 0.05, 4.65);
  seat(p, 15, 0.72, 0, 6.05);
  seat(p, 26.6, 0.66, 0, 4.65);
  horseStand(p, 26.5, 26.3, -1.3, 2.7);
  horseStand(p, 62, 26, -1.4, 2.6);
  // short wall between hall and first stand
  retaining(p, [[14.4, TOP, 0.4], [13.2, TOP, 0.4]], 0);
  // curved stone bench round the end of the court
  const g = lines(-Math.PI * 0.42, Math.PI * 0.42, 20);
  const at = (a: number, r: number, y: number): V3 => [26 + Math.cos(a) * r, y, 17.4 + Math.sin(a) * r];
  for (let i = 0; i < 20; i++) {
    const [a, b] = [g[i], g[i + 1]];
    const face = (r: number, y0: number, y1: number, inside: boolean) => (inside ? p.quad(STONE, at(a, r, y0), at(b, r, y0), at(b, r, y1), at(a, r, y1), i % 2 ? 0.97 : 1) : p.quad(STONE, at(b, r, y0), at(a, r, y0), at(a, r, y1), at(b, r, y1)));
    const flat = (r0: number, r1: number, y: number) => p.quad(STONE, at(a, r1, y), at(b, r1, y), at(b, r0, y), at(a, r0, y));
    face(3.88, COURT + 0.38, COURT + 0.48, true);
    face(3.95, COURT, COURT + 0.4, true);
    flat(4.45, 3.88, COURT + 0.48);
    face(4.4, COURT + 0.46, COURT + 0.95, true);
    face(4.7, COURT, COURT + 0.95, false);
    flat(4.74, 4.36, COURT + 0.98);
    face(4.36, COURT + 0.9, COURT + 0.98, true);
    face(4.74, COURT + 0.9, COURT + 0.98, false);
  }
  for (const s of [-1, 1]) {
    const e = at(s * Math.PI * 0.42, 4.3, 0);
    p.box(STONE, e[0] - 0.42, e[0] + 0.42, COURT, COURT + 1.05, e[2] - 0.3, e[2] + 0.3, true);
    p.box(COPE, e[0] - 0.48, e[0] + 0.48, COURT + 1.05, COURT + 1.14, e[2] - 0.36, e[2] + 0.36, true);
  }
  mast(p, 21.1, 17.4, COURT, 0.2);
  candelabrum(p, 14, COURT - 0.55, 27.4, 0.4);
  p.box(GRANITE, 13.45, 14.55, -1.2, COURT - 0.55, 26.9, 27.95, true);
  // stand beside the stairs with its lamp, pierced parapet behind
  p.box(STONE, 8.25, 9.45, TOP - 0.1, 6.3, 0.35, 1.75, true);
  p.box(COPE, 8.18, 9.5, 6.3, 6.42, 0.28, 1.82, true);
  candelabrum(p, 8.85, 6.42, 1.08, 0.5);
  return p;
}

export function ramp(): Part {
  const p = new Part();
  // drive before the portico and its long stair
  p.quad(SETTS, [-15.7, TOP, WALL], [15.7, TOP, WALL], [15.7, TOP, 3.4], [-15.7, TOP, 3.4]);
  p.quad(SLABS, [-15.7, TOP + 0.02, 3.4], [15.7, TOP + 0.02, 3.4], [15.7, TOP + 0.02, 0.2], [-15.7, TOP + 0.02, 0.2]);
  p.quad('#8f8d85', [-15.7, TOP + 0.03, 3.5], [15.7, TOP + 0.03, 3.5], [15.7, TOP + 0.03, 3.36], [-15.7, TOP + 0.03, 3.36]);
  steps(p, -8.25, 8.25, 6.8, -0.35, 13, 2.1 / 13, 0.33);
  // wall over the court with the entrance for visitors behind dark glass
  const [e, h] = [6.7, 2.95];
  const top = TOP + RISE;
  p.on([-14.9, WALL], [14.9, WALL], (q, l) => {
    const c = l / 2;
    const pitch = 1.42;
    for (const s of [0, 1]) {
      const [a, b] = s ? [c + e, l] : [0, c - e];
      const n = Math.round((b - a) / pitch);
      for (let i = 0; i < n; i++) {
        const f = new Part();
        blocks(f, (b - a) / n, COURT - 0.05, top - 0.16, top - 0.16, i);
        q.add(f, a + ((b - a) * i) / n, 0, 0);
      }
    }
    const n = 10;
    for (let i = 0; i < n; i++) {
      const f = new Part();
      blocks(f, (2 * e) / n, h, top - 0.16, top - 0.16, i);
      q.add(f, c - e + (2 * e * i) / n, 0, 0);
    }
    q.box('#4a4d4c', c - e, c + e, h - 0.12, h + 0.02, -0.5, 0.05);
    for (const s of [-1, 1]) q.on(s < 0 ? [c - e, 0] : [c + e, -0.5], s < 0 ? [c - e, -0.5] : [c + e, 0], (r, w) => r.flat('#6f716d', 0, w, COURT, h, 0));
    for (const x of lines(c - e, c + e, 8).slice(0, 8)) {
      const w = (2 * e) / 8;
      q.pane({ x: x + w / 2, w, lo: COURT + 0.02, hi: h - 0.12 }, -0.45, '#2c3031', 1, 2, 0.07, '#252b2e');
    }
    // thin canopy
    q.box('#3a3d3c', c - e - 0.1, c + e + 0.1, h - 0.06, h + 0.06, 0.02, 1.9, true);
    for (const s of [-1, 1]) q.box('#2b2e2e', c + s * (e + 0.55) - 0.14, c + s * (e + 0.55) + 0.14, COURT, COURT + 0.95, 0.5, 0.78, true);
    q.box('#e8e6df', c - e - 2.6, c - e - 0.9, h - 0.2, h + 0.22, 0.05, 0.09);
    q.text('#33383a', 'PARLAMENT', c - e - 1.75, h - 0.06, 0.17, 0.09, 0.01);
  });
  p.run([[-14.9, WALL], [14.9, WALL]], [[0.02, top - 0.17], [0.13, top - 0.14], [0.15, top - 0.04], [0.09, top], [-0.31, top + 0.025], [-0.69, top], [-0.74, top - 0.05], [-0.72, top - 0.14], [-0.62, top - 0.17]], COPE);
  p.on([14.9, WALL - THICK], [-14.9, WALL - THICK], (q, l) => q.flat(STONE, 0, l, TOP - 0.05, top - 0.16, 0));
  // floor of the court: long slabs, darker band before the wall, end bays
  const end: Pt2[] = [];
  for (let i = 0; i <= 20; i++) {
    const g = Math.PI / 2 - (i / 20) * Math.PI;
    end.push(courtEdge(g, 0.2));
  }
  const floor: Pt2[] = [...end, ...end.map(([x, z]): Pt2 => [-x, z]).reverse()];
  p.volume(floor, COURT - 0.1, COURT, 'slab#a5a8a6', null);
  p.quad('slab#8d9190', [-26, COURT + 0.006, 25.6], [26, COURT + 0.006, 25.6], [26, COURT + 0.006, 23.4], [-26, COURT + 0.006, 23.4]);
  steps(p, -24.2, 24.2, COURT, 26.4, 9, 0.2, 0.37);
  fountain(p);
  const a = arm();
  p.add(a, 0, 0, 0);
  p.add(mirrored(a), 0, 0, 0);
  return p;
}
