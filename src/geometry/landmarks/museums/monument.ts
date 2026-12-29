import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { leaf, shell } from '../../heroes/palaceKit';
import { leaf as blade } from '../../heroes/ringOrnament';
import { eagle } from './carving';
import { bead, bow, bracket, curl, drape, head, laurel, spin, teeth } from './lean';
import { fitted, hash, letter } from './parts';

/**
 * Terrace, steps and granite of the Maria Theresia monument; the bronze figures are listed in reference/landmarks/maria-theresia.
 * Own axes: z towards the Ring, where the empress looks, x to the Natural History Museum; the riders stand on the diagonals.
 * Plan from the orthophoto of 2025 (0.1 m), heights from the frontal photographs "Ansicht 1", "Ansicht 3" and "DD 27" over the
 * height of the terrace, checked with the laser surface model (crown 18.9 m over the street).
 */

export const MONUMENT = { x: -684.46, z: 176.7, ry: Math.atan2(0.74629, -0.66562) };

const BROWN = '#a39489';
const DARK = '#8b7b70';
const DEEP = '#77695f';
const GREY = '#a3a19b';
const PATINA = 'metal#76a595';
const BRONZE = 'metal#5d7469';
const SHAFT = 'marble#93a39d';
const GOLD = 'metal#c9a24f';

const R2 = Math.SQRT2;
/** point at distance a along the diagonal between front and right side, n to its left */
const diag = (a: number, n: number): Pt2 => [(a - n) / R2, (a + n) / R2];
/** outline of four equal quarters: points of the front from left to right, then of the diagonal */
const cross = (front: Pt2[], corner: Pt2[]): Pt2[] => [0, 1, 2, 3].flatMap((k) => [...front, ...corner.map(([a, n]) => diag(a, n))].map(([x, z]): Pt2 => (k === 0 ? [x, z] : k === 1 ? [z, -x] : k === 2 ? [-x, -z] : [-z, x])));
/** arm with parallel sides 2 w wide that starts at the front plane f */
const arm = (f: number, w: number, d: number): Pt2[] => cross([], [[f * R2 - w, w], [d, w], [d, -w], [f * R2 - w, -w]]);
const arc = (d: number, r: number, from: number, n = 12): Pt2[] => Array.from({ length: n + 1 }, (_, i) => { const t = from - (2 * from * i) / n; return [d + Math.cos(t) * r, Math.sin(t) * r]; });
/** draws the same on all four sides; k = 0 front, 1 towards the Natural History Museum, 2 back, 3 towards the other one */
const sides = (p: Part, z: number, half: number, draw: (q: Part, k: number) => void) => {
  const e: Array<[Pt2, Pt2]> = [[[-half, z], [half, z]], [[z, half], [z, -half]], [[half, -z], [-half, -z]], [[-z, -half], [-z, half]]];
  e.forEach(([a, b], k) => p.on(a, b, (q) => { const c = new Part(); draw(c, k); q.add(c, half, 0, 0); }));
};
const corners = (p: Part, a: number, draw: (q: Part, k: number) => void) => {
  for (let k = 0; k < 4; k++) { const c = new Part(); draw(c, k); const t = Math.PI / 4 + (k * Math.PI) / 2; p.add(c, Math.sin(t) * a, 0, Math.cos(t) * a, t); }
};

const FLOOR = 0.86;
const STEP = 0.415;
const TOP = 4.6;
export const HEIGHTS = { floor: FLOOR, platform: TOP, niche: 6.2, corner: 12.52, throne: 14.16 };

function terrace(p: Part) {
  const o = cross([], [[15.1, 3.35], [15.1, -3.35]]);
  p.run(o, [[-0.06, -0.3], [-0.06, 0.58], [0, 0.6], [0.05, 0.62], [0.1, 0.68], [0.11, 0.74], [0.09, 0.81], [0.03, 0.85], [0, FLOOR]], GREY, true);
  p.volume(o, 0, FLOOR, 'slab#aaa8a1', null);
  const [ex, ez] = diag(15.1, 3.35);
  sides(p, ez, ex, (q) => {
    // three steps, each a little narrower, laid of long slabs
    for (const [i, w, d] of [[0, 3.1, 1.11], [1, 2.55, 0.74], [2, 2, 0.37]]) {
      const cuts = [-w, -w * 0.36 + i * 0.1, w * 0.4 - i * 0.15, w];
      for (let k = 0; k < 3; k++) p2(q, cuts[k] + 0.004, cuts[k + 1] - 0.004, 0.2 + i * 0.22, 0.42 + i * 0.22, d, 0.97 + 0.07 * hash(i, k));
    }
    for (const x of [-6.25, -3, -1.6, 1.6, 3, 6.25]) post(q, x, -0.48);
    for (const [a, b] of [[-6.25, -3], [-3, -1.6], [-1.6, 1.6], [1.6, 3], [3, 6.25]]) chain(q, a, b, -0.48);
  });
  corners(p, 15.1, (q) => {
    for (const x of [-2.9, -1.5, 1.5, 2.9]) post(q, x, -0.48);
    for (const [a, b] of [[-2.9, -1.5], [-1.5, 1.5], [1.5, 2.9]]) chain(q, a, b, -0.48);
  });
  // short chains round the eight corners
  for (let k = 0; k < 8; k++) {
    const t = Math.floor(k / 2) * (Math.PI / 2);
    const f: Pt2 = [6.25, ez - 0.48];
    const g = diag(15.1 - 0.48, 2.9);
    const [a, b] = k % 2 ? [[-f[0], f[1]] as Pt2, [-g[0], g[1]] as Pt2] : [f, g];
    const turn = ([x, z]: Pt2): Pt2 => [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)];
    p.on(turn(a), turn(b), (q, l) => chain(q, 0, l, 0));
  }
}
const p2 = (p: Part, x0: number, x1: number, y0: number, y1: number, d: number, light: number) => p.box(GREY, x0, x1, y0, y1, -0.05, d, false, light);

let postPart: Part | undefined;
/** granite post with moulded foot, hipped cap, bronze knob and a bronze boss on every side */
function post(p: Part, x: number, z: number) {
  if (!postPart) {
    const q = (postPart = new Part());
    const sq = (r: number): Pt2[] => [[-r, r], [r, r], [r, -r], [-r, -r]];
    q.run(sq(0.2), [[0.07, FLOOR - 0.01], [0.07, FLOOR + 0.13], [0.03, FLOOR + 0.16], [0.012, FLOOR + 0.2], [-0.008, FLOOR + 0.82], [0.015, FLOOR + 0.84], [0.015, FLOOR + 0.92], [-0.01, FLOOR + 0.98], [-0.1, FLOOR + 1.02], [-0.2, FLOOR + 1.03]], GREY, true);
    spin(q, PATINA, [[0.13, FLOOR + 1], [0.12, FLOOR + 1.045], [0.07, FLOOR + 1.06], [0.035, FLOOR + 1.08], [0.045, FLOOR + 1.11], [0, FLOOR + 1.15]], 0, 0, 9);
    for (let k = 0; k < 4; k++) {
      const f = new Part();
      // stone shield under the boss
      f.prism(GREY, Array.from({ length: 9 }, (_, i): Pt2 => { const t = Math.PI + (i / 8) * Math.PI; return [Math.cos(t) * 0.125, FLOOR + 0.74 + Math.sin(t) * 0.14]; }).concat([[0.125, FLOOR + 0.82], [-0.125, FLOOR + 0.82]]), 0.19, 0.215);
      bead(f, PATINA, 0, FLOOR + 0.74, 0.212, 0.062, 0.062, 0.05);
      bead(f, PATINA, 0, FLOOR + 0.74, 0.25, 0.028, 0.028, 0.035);
      q.add(f, 0, 0, 0, (k * Math.PI) / 2);
    }
  }
  p.add(postPart, x, 0, z);
}

/** hanging chain of long links with lozenges between them */
function chain(p: Part, x0: number, x1: number, z: number) {
  const [a, b, y] = [x0 + 0.24, x1 - 0.24, FLOOR + 0.74];
  const n = Math.max(6, Math.round((b - a) / 0.15));
  const sag = Math.min(0.44, 0.2 + (b - a) * 0.09);
  const at = (i: number): Pt2 => { const t = i / n; return [a + (b - a) * t, y - sag * 4 * t * (1 - t)]; };
  p.detail(0.05, () => {
    for (let i = 0; i < n; i++) {
      const [u, v] = [at(i), at(i + 1)];
      const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
      const [c, s] = [(v[0] - u[0]) / l, (v[1] - u[1]) / l];
      const [cx, cy] = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
      // every second link stands nearly on edge
      const tilt = i % 2 ? 1.05 : -0.35;
      const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
      const o: Pt2[] = [[-0.6, 0], [-0.34, 0.03], [0.34, 0.03], [0.6, 0], [0.34, -0.03], [-0.34, -0.03]];
      const q = ([e, f]: Pt2, k: number, d: number): V3 => {
        const [E, F] = [e * l * (k < 1 ? 0.86 : 1), f * (k < 1 ? 0.45 : 1)];
        const [g, w] = [F * ct - d * st, F * st + d * ct];
        return [cx + c * E - s * g, cy + s * E + c * g, z + w];
      };
      for (let k = 0; k < 6; k++) {
        const [e, f] = [o[k], o[(k + 1) % 6]];
        // seen from both faces
        p.quad(PATINA, q(e, 0, 0.012), q(f, 0, 0.012), q(f, 1, 0.012), q(e, 1, 0.012), 1);
        p.quad(PATINA, q(f, 0, 0.012), q(e, 0, 0.012), q(e, 1, 0.012), q(f, 1, 0.012), 0.85);
      }
    }
  });
}

/** three high steps that follow the platform, ledges beside the round ends */
function steps(p: Part) {
  for (let i = 0; i < 3; i++) {
    const [f, w, e, r] = [6.75 - i * 0.6, 3.55 - i * 0.6, 8.75 - i * 0.6, 3.3 - i * 0.6];
    const d = 7.15;
    const t = Math.acos((e - d) / r);
    const ring = cross([], [[f * R2 - w, w], [e, w], ...arc(d, r, t, 16), [e, -w], [f * R2 - w, -w]]);
    const [y0, y1] = [FLOOR + i * STEP, FLOOR + (i + 1) * STEP];
    p.run(ring, [[-0.05, y0 - 0.02], [-0.05, y0 + 0.06], [0, y0 + 0.08], [0, y1 - 0.025], [-0.02, y1]], BROWN, true);
    p.volume(ring.map((q, k) => inset(ring, k, 0.02) ?? q), y0, y1, BROWN, null);
    // joints of the blocks
    p.detail(0.03, () => ring.forEach((a, k) => {
      const b = ring[(k + 1) % ring.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1 && k % 4) return;
      p.on(a, b, (q) => { const n = Math.max(1, Math.round(l / 1.7)); for (let j = 1; j <= n; j++) { const x = ((j - 0.5 + (i % 2) * 0.25) * l) / n; if (x < l) q.flat(DEEP, x - 0.005, x + 0.005, y0 + 0.08, y1 - 0.03, 0.003, 0.7); } });
    }));
  }
}
/** corner k of a ring drawn in by d */
function inset(o: Pt2[], k: number, d: number): Pt2 | undefined {
  const [a, b, c] = [o[(k + o.length - 1) % o.length], o[k], o[(k + 1) % o.length]];
  const n = (u: Pt2, v: Pt2): Pt2 => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l]; };
  const [e, f] = [n(a, b), n(b, c)];
  const q = 1 + e[0] * f[0] + e[1] * f[1];
  return q < 0.2 ? undefined : [b[0] + ((e[0] + f[0]) * d) / q, b[1] + ((e[1] + f[1]) * d) / q];
}

const RIDERS = ['LAUDON', 'TRAUN', 'KHEVENHÜLLER', 'DAUN'];
const MEN = ['KAUNITZ', 'VAN SWIETEN', 'LIECHTENSTEIN', 'HAUGWITZ'];
/** platform with four round-ended arms for the riders and four blocks for the standing men */
function platform(p: Part) {
  const [d, r, w] = [6.95, 1.2, 1.06];
  const t = Math.PI - Math.asin(w / r);
  const ring = cross([[-0.82, 3.35], [-0.82, 4.12], [0.82, 4.12], [0.82, 3.35]], [[3.35 * R2 - 1.2, 1.2], [4.45, 1.2], [4.45, w], ...arc(d, r, t, 22), [4.45, -w], [4.45, -1.2], [3.35 * R2 - 1.2, -1.2]]);
  p.run(ring, [[0.42, FLOOR + STEP * 3], [0.42, 2.52], [0.4, 2.55], [0.35, 2.57], [0.37, 2.62], [0.35, 2.67], [0.29, 2.7]], BROWN, true);
  p.curve(() => p.run(ring, [[0.29, 2.7], [0.235, 2.82], [0.17, 3], [0.11, 3.22], [0.06, 3.48], [0.02, 3.78], [0, 4.02]], BROWN, true));
  p.run(ring, [[0, 4.02], [0.05, 4.05], [0.05, 4.09], [0.09, 4.13], [0.17, 4.19], [0.19, 4.24], [0.19, 4.33], [0.05, 4.38], [0.01, 4.4], [0.01, TOP - 0.02], [-0.01, TOP]], BROWN, true);
  p.volume(ring, 4, TOP, DARK, null);
  // names in bronze: round the end of each arm, straight on the blocks
  corners(p, d, (q, k) => {
    const line = RIDERS[k];
    const h = 0.15;
    const step = Math.min(0.125, 1.5 / line.length) / r;
    [...line].forEach((c, i) => { const f = new Part(); letter(f, PATINA, c, 0, 4.42, h, r + 0.012, 0.012); q.add(f, 0, 0, 0, (i - (line.length - 1) / 2) * step); });
  });
  sides(p, 4.12, 1, (q, k) => fitted(q, PATINA, MEN[k], 0, 4.43, 0.12, 0.012, 0.012, 1.4));
}

/** scroll that leans against the corner block, shells and garlands of bronze on it */
function console_(q: Part) {
  const o: Pt2[] = [[1.16, TOP], [1.16, 4.7], [1.05, 4.74], [1.06, 4.86], [1.02, 4.99], [0.92, 5.09], [0.78, 5.12], [0.66, 5.1], [0.5, 5.18], [0.38, 5.32], [0.31, 5.5], [0.3, 5.64], [0.36, 5.7], [0.39, 5.8], [0.35, 5.9], [0.25, 5.95], [0.1, 5.96], [0, 5.96]];
  const W = 0.46;
  q.box(DARK, -W - 0.1, W + 0.1, TOP, 4.7, -0.1, 1.2);
  q.curve(() => { for (let i = 2; i + 1 < o.length; i++) q.quad(DARK, [-W, o[i][1], o[i][0]], [W, o[i][1], o[i][0]], [W, o[i + 1][1], o[i + 1][0]], [-W, o[i + 1][1], o[i + 1][0]]); });
  for (const s of [-1, 1]) for (let i = 2; i + 1 < o.length; i++) {
    const [a, b] = [o[i], o[i + 1]];
    const v: V3[] = [[s * W, a[1], a[0]], [s * W, Math.min(a[1], 5.96), 0], [s * W, b[1], 0], [s * W, b[1], b[0]]];
    if (s > 0) q.quad(DEEP, v[0], v[1], v[2], v[3]); else q.quad(DEEP, v[1], v[0], v[3], v[2]);
  }
  // raised edges and flutes with strings of husks
  for (const x of [-0.41, 0.41]) for (let i = 7; i < 11; i++) q.limb(DARK, [x, o[i][1], o[i][0] + 0.005], [x, o[i + 1][1], o[i + 1][0] + 0.005], 0.05, 0.05, 6);
  for (const x of [-0.24, -0.08, 0.08, 0.24]) for (let i = 7; i < 11; i++) for (const t of [0.25, 0.75]) q.ball(PATINA, [x, o[i][1] + (o[i + 1][1] - o[i][1]) * t, o[i][0] + (o[i + 1][0] - o[i][0]) * t + 0.01], [0.022, 0.035, 0.022], 5);
  // volutes on both cheeks
  for (const s of [-1, 1] as const) {
    const f = new Part();
    curl(f, DARK, 0.8, 4.92, W, 0.24, s > 0 ? 1 : -1, 0.05, 1.6);
    curl(f, DARK, 0.26, 5.8, W, 0.15, s > 0 ? -1 : 1, 0.05, 1.5);
    blade(f, PATINA, [0.52, 4.86], [0.18, 5.16], 0.3, W, 0.05, 0.1);
    blade(f, PATINA, [0.44, 4.82], [0.12, 4.86], 0.3, W, 0.05, 0.06);
    const g = s < 0 ? f : flip(f);
    q.add(g, 0, 0, 0, (s * Math.PI) / 2);
  }
  // shell and garland at the top, acanthus and shell at the foot
  shell(q, PATINA, 0, 5.88, 0.36, 0.17);
  for (const s of [-1, 1]) drape(q, PATINA, s * 0.04, s * 0.38, 5.74, 0.42, 0.2, 0.06, 8);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) q.ball(PATINA, [s * 0.42, 5.7 - i * 0.075, 0.4 - i * 0.02], [0.045, 0.05, 0.045], 6);
  shell(q, PATINA, 0, 4.72, 1.06, 0.3);
  for (const x of [-0.13, 0, 0.13]) blade(q, PATINA, [x, 4.92], [x * 1.4, 5.13], 0.4, 1.03 - Math.abs(x) * 0.2, 0.05);
}
/** mirrored about x = 0 */
function flip(p: Part): Part {
  const q = new Part();
  p.tint.forEach((m, i) => { const v = [0, 6, 3].map((k): V3 => [-p.pos[i * 9 + k], p.pos[i * 9 + k + 1], p.pos[i * 9 + k + 2]]); q.tri(m, v[0], v[1], v[2], p.light[i]); q.like(p, i, true); });
  return q;
}

let columnPart: Part | undefined;
/** serpentine shaft in a sleeve of bronze leaves with a Corinthian capital */
function column(p: Part, x: number, z: number, y0: number, y1: number, ry: number) {
  if (!columnPart) {
    const q = (columnPart = new Part());
    const r = 0.21;
    const h = y1 - y0;
    q.box(DARK, -0.29, 0.29, 0, 0.07, -0.29, 0.29, true);
    spin(q, PATINA, [[0.285, 0.07], [0.295, 0.11], [0.27, 0.15], [0.235, 0.17], [0.25, 0.2], [0.255, 0.22], [0.225, 0.25]], 0, 0, 20);
    spin(q, BRONZE, [[0.225, 0.25], [0.222, 1.36]], 0, 0, 20);
    spin(q, PATINA, [[0.225, 1.36], [0.25, 1.38], [0.26, 1.41], [0.25, 1.44], [0.215, 1.46]], 0, 0, 20);
    spin(q, SHAFT, [[r, 1.46], [r * 0.99, 2.4], [r * 0.95, 3.2], [r * 0.9, h - 0.6]], 0, 0, 20);
    spin(q, PATINA, [[r * 0.9, h - 0.6], [r * 1.05, h - 0.58], [r * 1.05, h - 0.55], [r * 0.92, h - 0.53], [r * 0.9, h - 0.4], [r * 1.02, h - 0.22], [r * 1.35, h - 0.08]], 0, 0, 16);
    // sprigs tied with ribbons that climb round the sleeve
    for (let k = 0; k < 10; k++) {
      const f = new Part();
      for (let i = 0; i < 7; i++) {
        const y = 0.36 + i * 0.135;
        const s = i % 2 ? 1 : -1;
        blade(f, PATINA, [s * 0.006, y], [s * 0.052, y + 0.1], 0.42, 0.223, 0.022, s * 0.12, true);
        if (i % 3 === k % 3) blade(f, PATINA, [-s * 0.006, y + 0.05], [-s * 0.046, y + 0.13], 0.42, 0.223, 0.022, -s * 0.12, true);
      }
      f.limb(PATINA, [0, 0.33, 0.224], [0, 1.24, 0.224], 0.007, 0.005, 4);
      drape(f, PATINA, -0.068, 0.068, 1.3, 0.22, 0.05, 0.016, 5);
      q.add(f, 0, 0, 0, (k / 10) * 2 * Math.PI);
    }
    // two rows of leaves, scrolls at the corners, hollow-sided slab
    for (let k = 0; k < 8; k++) {
      const t = (k / 8) * 2 * Math.PI;
      const f = new Part();
      leaf(f, PATINA, 0, h - 0.54, 0.19, 0.15, 0.22, 0.1);
      q.add(f, 0, 0, 0, t);
      const g = new Part();
      leaf(g, PATINA, 0, h - 0.46, 0.18, 0.13, 0.28, 0.13);
      q.add(g, 0, 0, 0, t + Math.PI / 8);
    }
    for (let k = 0; k < 4; k++) {
      const f = new Part();
      for (const s of [-1, 1] as const) curl(f, PATINA, s * 0.05, h - 0.13, 0.33, 0.07, s, 0.06, 1.4);
      f.limb(PATINA, [0, h - 0.34, 0.22], [0, h - 0.12, 0.35], 0.03, 0.05, 6);
      q.add(f, 0, 0, 0, Math.PI / 4 + (k * Math.PI) / 2);
      const g = new Part();
      bead(g, PATINA, 0, h - 0.05, 0.27, 0.06, 0.06, 0.06);
      q.add(g, 0, 0, 0, (k * Math.PI) / 2);
    }
    const slab = [0, 1, 2, 3].flatMap((k): Pt2[] => { const t = (k * Math.PI) / 2; return ([[-0.29, 0.33], [-0.14, 0.27], [0.14, 0.27], [0.29, 0.33]] as Pt2[]).map(([a, b]): Pt2 => [a * Math.cos(t) + b * Math.sin(t), -a * Math.sin(t) + b * Math.cos(t)]); });
    q.run(slab, [[-0.06, h - 0.08], [-0.02, h - 0.07], [0.01, h - 0.02], [0.01, h]], PATINA, true);
  }
  p.add(columnPart, x, y0, z, ry);
}

const [Y0, Y1] = [6.2, 10.86];
/** middle block with a niche on every side, columns on the corners */
function core(p: Part) {
  p.run(arm(2.15, 0.74, 3.22), [[0.18, TOP - 0.02], [0.18, 4.72], [0.13, 4.76], [0.13, 4.8], [0.05, 4.9], [0, 4.93], [0, 5.86], [0.03, 5.88], [0.03, 5.92], [0.08, 5.96], [0.15, 6.02], [0.16, 6.06], [0.16, 6.14], [0.04, 6.18], [0, Y0]], DARK, true);
  p.volume(arm(2.15, 0.74, 3.22), 6, Y0, DARK, null);
  corners(p, 3.22, console_);
  // corner piers with bronze caps
  const [f, w, d] = [1.92, 0.61, 2.45];
  const half = f - w * R2;
  for (let k = 0; k < 4; k++) {
    const t = (k * Math.PI) / 2;
    const line = ([[f * R2 - w, w], [d, w], [d, -w], [f * R2 - w, -w]] as Pt2[]).map(([a, n]) => diag(a, n)).map(([x, z]): Pt2 => [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)]);
    p.run(line, [[0.1, Y0], [0.1, Y0 + 0.12], [0.05, Y0 + 0.16], [0.07, Y0 + 0.24], [0.02, Y0 + 0.3], [0, Y0 + 0.32], [0, 10.28]], DARK);
    p.run(line, [[0, 10.26], [0.04, 10.28], [0.04, 10.33], [0.01, 10.36], [0.02, 10.6], [0.09, 10.76], [0.12, 10.78], [0.12, Y1]], BRONZE);
  }
  corners(p, d, (q) => { for (let i = -2; i <= 2; i++) leaf(q, PATINA, i * 0.24, 10.36, 0.02, 0.2, 0.3, 0.08); });
  const o: Win = { x: 0, w: 1.5, lo: Y0 + 0.02, hi: 10.12, arch: true };
  const spring = o.hi - 0.75;
  sides(p, f, half, (q, k) => {
    q.wall(DARK, -half, half, Y0, Y1, [o], 0, 0.4);
    // bronze ground with drifting clouds, a building faintly on it
    q.flat(BRONZE, -0.76, 0.76, Y0, spring, -0.4, 0.92);
    q.arc(BRONZE, 0, spring, 0, 0.76, -0.41, -0.4, 0, Math.PI, 16);
    q.detail(0.05, () => {
      for (let i = 0; i < 26; i++) {
        const [u, v] = [hash(i, k + 3), hash(k + 7, i)];
        const y = spring - 0.9 + (i / 26) * 1.5;
        const reach = y > spring ? Math.sqrt(Math.max(0, 0.5 - (y - spring) ** 2)) : 0.7;
        const [x, l, h] = [(u - 0.5) * 1.3 * reach, 0.16 + 0.24 * v, 0.03 + 0.03 * u];
        const [a, b] = [Math.max(-reach, x - l), Math.min(reach, x + l)];
        if (b - a < 0.12) continue;
        const m = (a + b) / 2;
        q.curve(() => { q.quad(BRONZE, [a, y, -0.398], [m, y - h, -0.398], [m, y, -0.385], [a, y, -0.398], 1.05); q.quad(BRONZE, [m, y - h, -0.398], [b, y + 0.01, -0.398], [m, y, -0.385], [m, y, -0.385], 1.05); q.quad(BRONZE, [a, y, -0.398], [m, y, -0.385], [m, y + h * 1.4, -0.398], [a, y, -0.398], 1.15); q.quad(BRONZE, [m, y, -0.385], [b, y + 0.01, -0.398], [m, y + h * 1.4, -0.398], [m, y, -0.385], 1.15); });
      }
    });
    for (const s of [-1, 1]) {
      q.box(DARK, s * 0.88 - 0.13, s * 0.88 + 0.13, Y0, spring - 0.2, 0, 0.05);
      q.run([[s * 0.88 - 0.13, 0], [s * 0.88 - 0.13, 0.05], [s * 0.88 + 0.13, 0.05], [s * 0.88 + 0.13, 0]], [[0, spring - 0.22], [0.03, spring - 0.2], [0.03, spring - 0.12], [0.07, spring - 0.05], [0.07, spring], [-0.05, spring + 0.01]], DARK);
    }
    bow(q, DARK, 0, spring, [[0.75, 0], [0.75, 0.05], [0.83, 0.05], [0.84, 0.08], [0.93, 0.08], [0.94, 0.12], [0.99, 0.12], [1, 0]], 0, 20);
    bracket(q, DARK, 0, o.hi - 0.1, Y1 - 0.02, 0.06, 0.24, 0.26);
    // laurel and oak branches of bronze in the spandrels
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const t = 0.3 + i * 0.1;
        const [x, y] = [s * Math.sin(t) * 1.13, spring + Math.cos(t) * 1.13];
        if (Math.abs(x) > half - 0.02 || y > Y1 - 0.08) continue;
        blade(q, PATINA, [x, y], [x + s * 0.12, y + 0.17 - i * 0.012], 0.34, 0.01, 0.05, 0, true);
        blade(q, PATINA, [x, y], [x + s * 0.17, y - 0.06], 0.34, 0.01, 0.05, 0, true);
      }
      if (half > 0.95) laurel(q, PATINA, s * 0.84, 10.55, 0.02, 0.15, 0.035, 12);
    }
  });
  // four pairs of columns
  corners(p, 2.86, (q) => { for (const s of [-1, 1]) column(q, s * 0.405, 0, Y0, Y1, 0); });
}

/** beams, frieze of bronze leaves and the great cornice */
function beams(p: Part) {
  const [f, w, d] = [2.02, 0.66, 3.13];
  const ring = arm(f, w, d);
  corners(p, 0, (q) => q.quad(DARK, [-w, Y1, 1.8], [w, Y1, 1.8], [w, Y1, d], [-w, Y1, d], 0.8));
  sides(p, 0, 1.2, (q) => q.quad(DARK, [-1.2, Y1, 1.7], [1.2, Y1, 1.7], [1.2, Y1, f], [-1.2, Y1, f], 0.8));
  p.run(ring, [[0, Y1], [0, 10.96], [0.03, 10.965], [0.03, 11.06], [0.06, 11.065], [0.06, 11.16], [0.1, 11.2], [0.2, 11.24], [0.22, 11.29], [0.03, 11.31], [0.02, 11.33]], DARK, true);
  p.run(ring, [[0.02, 11.33], [0.06, 11.37], [0.09, 11.45], [0.06, 11.54], [0.02, 11.58]], BRONZE, true);
  p.run(ring, [[0.02, 11.58], [0.06, 11.6], [0.06, 11.7], [0.1, 11.72], [0.1, 11.8], [0.32, 11.82], [0.34, 11.92], [0.4, 11.98], [0.45, 12.03], [0.45, 12.07]], DARK, true);
  p.run(ring, [[0.46, 12.06], [0.46, 12.085], [-0.3, 12.18]], DEEP, true);
  p.volume(ring, 12, 12.13, DARK, null);
  ring.forEach((a, i) => p.on(a, ring[(i + 1) % ring.length], (q, l) => {
    teeth(q, DARK, -0.05, l + 0.05, 11.61, 11.69, 0.05, 0.1, 0.08, 0.05);
    teeth(q, DARK, 0, l, 11.74, 11.81, 0.1, 0.28, 0.21, 0.09);
    // leaves lying over each other to both sides of a tied middle
    q.detail(0.08, () => {
      const n = Math.max(3, Math.round(l / 0.1));
      for (let c = 0; c < n; c++) for (let r = 0; r < 4; r++) {
        const s = c < n / 2 ? -1 : 1;
        const x = ((c + (r % 2) * 0.5) * l) / n;
        if (x < 0.02 || x > l - 0.02) continue;
        const [y, z] = [11.37 + r * 0.055, 0.075 + 0.025 * Math.sin((r + 0.5) * 0.8)];
        const g: V3[] = [[x, y - 0.035, z], [x + s * 0.13, y + 0.008, z], [x, y + 0.035, z], [x + s * 0.05, y, z + 0.035]];
        if (s > 0) { q.tri(PATINA, g[0], g[1], g[3], 0.9); q.tri(PATINA, g[3], g[1], g[2], 1.08); }
        else { q.tri(PATINA, g[1], g[0], g[3], 0.9); q.tri(PATINA, g[1], g[3], g[2], 1.08); }
      }
    });
  }));
}

/** block under the throne: inscriptions in front and behind, eagles with trophies on the sides, scrolls under the four virtues */
function top(p: Part) {
  p.run(arm(1.78, 0.52, 2.62), [[0.05, 12.12], [0.05, 12.2], [0, 12.24], [0, 12.48], [-0.02, HEIGHTS.corner]], DARK, true);
  p.volume(arm(1.78, 0.52, 2.62), 12.4, HEIGHTS.corner, DARK, null);
  const ring = cross([], [[1.86, 0.3], [1.86, -0.3]]);
  const [hx, hz] = diag(1.86, 0.3);
  p.run(ring, [[0.2, 12.5], [0.19, 12.6], [0.12, 12.75], [0.06, 12.95], [0.02, 13.2], [0, 13.52]], DARK, true);
  p.run(ring, [[0, 13.52], [0.02, 13.53], [0.07, 13.57], [0.07, 13.61], [0, 13.63]], BRONZE, true);
  p.run(ring, [[0, 13.62], [-0.02, 13.66], [-0.02, 14], [-0.05, 14.04]], DARK, true);
  p.volume(ring, 14, 14.03, DARK, null);
  p.box(PATINA, -1.02, 1.02, 14.02, HEIGHTS.throne, -1.25, 1.25, true);
  sides(p, hz, hx, (q, k) => {
    // bundle of rods tied with ribbons along the foot
    q.limb(PATINA, [-hx - 0.12, 12.62, 0.24], [hx + 0.12, 12.62, 0.24], 0.055, 0.055, 8);
    for (let i = -3; i <= 3; i++) q.limb(BRONZE, [i * 0.36 - 0.02, 12.62, 0.24], [i * 0.36 + 0.02, 12.62, 0.24], 0.068, 0.068, 8);
    if (k % 2) { eagle(q, BRONZE, 0, 13.05, 0.05, 1); return; }
    const [w, y0, y1] = [0.66, 12.84, 13.24];
    q.box(BRONZE, -w - 0.12, w + 0.12, y0 - 0.1, y1 + 0.1, 0, 0.13);
    q.box(PATINA, -w, w, y0, y1, 0.13, 0.135, false, 0.82);
    for (const s of [-1, 1]) { q.box(PATINA, s * (w + 0.05) - 0.035, s * (w + 0.05) + 0.035, y0 - 0.06, y1 + 0.06, 0.13, 0.165); q.box(PATINA, -w - 0.08, w + 0.08, (y0 + y1) / 2 + s * 0.24 - 0.025, (y0 + y1) / 2 + s * 0.24 + 0.025, 0.13, 0.165); }
    const lines = k === 0 ? ['DER KAISERIN·KÖNIGIN', 'MARIA·THERESIA'] : ['ERRICHTET VON', 'FRANZ JOSEPH I. 1888'];
    fitted(q, GOLD, lines[0], 0, 13.08, 0.11, 0.136, 0.012, 1.18);
    fitted(q, GOLD, lines[1], 0, 12.89, k ? 0.13 : 0.15, 0.136, 0.012, 1.24);
    // flat gable with rolled ends and a head in the middle
    bow(q, PATINA, 0, 12.62, [[0.84, 0.05], [0.84, 0.16], [0.9, 0.18], [0.92, 0.05]], 0, 12, Math.PI * 0.27, Math.PI * 0.73);
    for (const s of [-1, 1] as const) curl(q, PATINA, s * 0.66, 13.27, 0.08, 0.075, s, 0.1, 1.4);
    head(q, PATINA, 0, 13.42, 0.14, 0.24);
    for (const s of [-1, 1]) { blade(q, PATINA, [s * 0.14, 13.36], [s * 0.48, 13.33], 0.3, 0.12, 0.05, s * 0.05); drape(q, PATINA, s * 0.12, s * 0.62, 12.8, 0.24, 0.05, 0.055, 9); }
    laurel(q, PATINA, 0, 12.74, 0.24, 0.08, 0.03, 10);
  });
  corners(p, 1.86, (q) => {
    // seat of the virtue with a scroll on each cheek
    const o: Pt2[] = [[0.74, HEIGHTS.corner], [0.74, 12.62], [0.62, 12.72], [0.46, 12.76], [0.34, 12.86], [0.26, 13.02], [0.14, 13.12], [0, 13.14]];
    for (let i = 0; i + 1 < o.length; i++) {
      q.quad(DARK, [-0.27, o[i][1], o[i][0]], [0.27, o[i][1], o[i][0]], [0.27, o[i + 1][1], o[i + 1][0]], [-0.27, o[i + 1][1], o[i + 1][0]]);
      for (const s of [-1, 1]) { const v: V3[] = [[s * 0.27, o[i][1], o[i][0]], [s * 0.27, o[i][1], 0], [s * 0.27, o[i + 1][1], 0], [s * 0.27, o[i + 1][1], o[i + 1][0]]]; if (s > 0) q.quad(DARK, v[0], v[1], v[2], v[3]); else q.quad(DARK, v[1], v[0], v[3], v[2]); }
    }
    for (const s of [-1, 1] as const) { const c = new Part(); curl(c, DARK, 0.52, 12.66, 0.27, 0.13, 1, 0.04, 1.5); q.add(s < 0 ? c : flip(c), 0, 0, 0, (s * Math.PI) / 2); }
  });
}

export function monument(): Part {
  const p = new Part();
  terrace(p);
  steps(p);
  platform(p);
  core(p);
  beams(p);
  top(p);
  const world = new Part();
  world.add(p, MONUMENT.x, 0, MONUMENT.z, MONUMENT.ry);
  return world;
}
