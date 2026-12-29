import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf, scrollwork, volute } from '../../heroes/palaceKit';
import { festoon, leaf as carved, mask } from '../../heroes/ringOrnament';

/** Members of the Burgtheater that come back on several of its fronts. Every front is drawn flat, facing +z, its foot at street level. */

/** smooth stone, pecked blocks, belts, marble of the small columns, name tablets, letters */
export const S = '#ebe3d3';
export const R = '#e0d7c5';
export const B = '#e8dcc3';
export const MARBLE = 'marble#e6d5b6';
export const TABLET = '#7b4a3f';
export const GOLD = 'metal#cfa54e';
export const WOOD = '#4b3026';
export const DOOR = '#35241c';
export const IRON = '#2a2e2c';
export const COPPER = 'seam#93b5a2';
export const LEAD = '#6f7c80';
export const BRONZE = 'metal#2c3632';
export const PATINA = 'metal#4c7164';
export const GLASS = '#3d4a50';

export const rnd = (a: number, b = 0) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + 4.1) * 43758.5453;
  return v - Math.floor(v);
};

/** the same part seen in a mirror at x = 0 */
export function mirror(p: Part): Part {
  const o = new Part();
  p.tint.forEach((m, i) => {
    const at = (k: number): V3 => [-p.pos[i * 9 + k * 3], p.pos[i * 9 + k * 3 + 1], p.pos[i * 9 + k * 3 + 2]];
    o.tri(m, at(0), at(2), at(1), p.light[i]);
    o.like(p, i, true);
    const r = p.rooms[i];
    if (r) o.rooms[i] = [r[0], r[1], r[4], r[5], r[2], r[3]];
  });
  return o;
}
/** pressed flat towards z: carving in low relief */
export function flatten(p: Part, k: number): Part {
  for (let i = 2; i < p.pos.length; i += 3) p.pos[i] *= k;
  return p;
}

/** squared stone standing out by d; `rough` is the height of its pecked middle inside a smooth margin */
export function stone(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, rough = 0) {
  const [w, h] = [x1 - x0, y1 - y0];
  if (w < 0.04) return;
  const tone = 0.95 + 0.09 * rnd(x0 * 3.1 + y0, y1 + z);
  p.box(m, x0, x1, y0, y1, z, z + d, false, tone);
  if (rough < 0.036 || w < 0.2) return;
  // cushion: a narrow slope behind the margin, then an uneven field
  const cells = (l: number, n: number, e: number) => [e, e + 0.075, ...Array.from({ length: n - 1 }, (_, i) => e + 0.075 + ((l - 2 * e - 0.15) * (i + 1)) / n), l - e - 0.075, l - e];
  const [us, vs] = [cells(w, Math.max(1, Math.round(w / 0.5)), 0.04), cells(h, 1, 0.035)];
  const at = (i: number, j: number): V3 => {
    const rim = !i || !j || i === us.length - 1 || j === vs.length - 1;
    const [a, b] = rim ? [0, 0] : [rnd(i + x0 * 7, j + y0 * 5) - 0.5, rnd(j + x0 * 5, i + y0 * 9) - 0.5];
    return [x0 + us[i] + a * 0.09, y0 + vs[j] + b * 0.06, z + d + (rim ? 0.003 : rough * (0.75 + 0.5 * rnd(i * 3 + x0 * 11, j * 7 + y0 * 13)))];
  };
  p.detail(0.3, () => {
    for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j + 1 < vs.length; j++) p.quad(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), tone * 0.985);
  });
}

/** wall of such stones in courses of about h, blocks of about len, openings cut out; it reaches round a corner by its own thickness where `wrap` says so */
export function rustic(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, o: { h?: number; len?: number; d?: number; rough?: number; wins?: Win[]; wrap?: [boolean, boolean]; gap?: number } = {}) {
  const { h = 0.58, len = 1.25, d = 0.08, rough = 0.045, wins = [], wrap = [false, false], gap = 0.04 } = o;
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const step = (y1 - y0) / rows;
  const [l, r] = [x0 - (wrap[0] ? d : 0), x1 + (wrap[1] ? d : 0)];
  for (let j = 0; j < rows; j++) {
    const [a, b] = [y0 + j * step + gap / 2, y0 + (j + 1) * step - gap / 2];
    let runs: Pt2[] = [[l, r]];
    for (const w of wins) {
      if (b <= w.lo || a >= w.hi) continue;
      const c = w.hi - w.w / 2;
      const half = w.arch && a > c ? Math.sqrt(Math.max(0, (w.w / 2) ** 2 - (a - c) ** 2)) : w.w / 2;
      runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, w.x - half)], [Math.max(s, w.x + half), e]]).filter(([s, e]) => e - s > 0.06);
    }
    for (const [s, e] of runs) {
      const n = Math.max(1, Math.round((e - s) / len));
      const w = (e - s) / n;
      const cuts = [s, ...(j % 2 && n > 1 ? Array.from({ length: n }, (_, i) => s + (i + 0.5) * w) : j % 2 && e - s > 0.8 ? [s + (e - s) * 0.5] : Array.from({ length: n - 1 }, (_, i) => s + (i + 1) * w)), e];
      for (let i = 0; i + 1 < cuts.length; i++) stone(p, m, cuts[i] + (i ? gap / 2 : 0), cuts[i + 1] - (i + 2 < cuts.length ? gap / 2 : 0), a, b, z, d, rough);
    }
  }
}

/** Tuscan column of pecked drums between smooth rings */
export function drums(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, rings = 5) {
  p.box(m, x - r * 1.3, x + r * 1.3, y0, y0 + r * 0.35, z - r * 1.3, z + r * 1.3, true);
  const foot = y0 + r * 0.95;
  const head = y1 - r * 1.35;
  p.lathe(m, [[r * 1.18, y0 + r * 0.35], [r * 1.3, y0 + r * 0.5], [r * 1.18, y0 + r * 0.7], [r, foot], [r * 0.9, head], [r * 1.02, head + r * 0.08], [r * 0.9, head + r * 0.2], [r * 0.9, head + r * 0.65], [r * 1.22, head + r * 1.0]], x, z, 12);
  p.box(m, x - r * 1.3, x + r * 1.3, y1 - r * 0.35, y1, z - r * 1.3, z + r * 1.3, true);
  const [n, step] = [18, (head - foot) / rings];
  p.detail(0.3, () => {
    for (let k = 0; k < rings; k++) p.curve(() => {
      const [a, b] = [foot + k * step + step * 0.12, foot + (k + 1) * step - step * 0.12];
      const q = (i: number, j: number): V3 => {
        const rim = j % 3 === 0;
        const y = a + (b - a) * [0, 0.12, 0.88, 1][j] + (rim ? 0 : (rnd((i % n) + k * 5, j + x) - 0.5) * 0.03);
        const e = r * (1 - (0.1 * (y - foot)) / (head - foot)) + (rim ? 0.004 : 0.036 + 0.014 * rnd((i % n) * 3 + k, j * 7 + z * 3 + x));
        const w = (i / n) * Math.PI * 2;
        return [x + Math.sin(w) * e, y, z + Math.cos(w) * e];
      };
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) p.quad(m, q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), 0.97 + 0.05 * rnd(k, x));
    });
  });
}

/** moulding round a free-standing or engaged block: back left, front, back right */
export const round = (x0: number, x1: number, back: number, front: number): Pt2[] => [[x0, back], [x0, front], [x1, front], [x1, back]];

/** pedestal with base and cap mouldings */
export function pedestal(p: Part, m: Mat, x: number, w: number, y0: number, y1: number, back: number, front: number) {
  const [a, b, h] = [x - w / 2, x + w / 2, y1 - y0];
  p.box(m, a, b, y0, y1, back, front);
  p.run(round(a, b, back, front), [[0.09, y0], [0.09, y0 + h * 0.13], [0.05, y0 + h * 0.17], [0, y0 + h * 0.22]], m);
  p.run(round(a, b, back, front), [[0, y1 - h * 0.17], [0.05, y1 - h * 0.13], [0.09, y1 - h * 0.1], [0.09, y1], [0, y1 + 0.004]], m);
}

/** belt between ground floor and first floor, 7.4 to 8.78, along points in the wall's plane */
export const belt = (p: Part, path: Pt2[], m: Mat = B, y = 7.4) => p.run(path, [[0, y], [0.02, y + 0.01], [0.02, y + 0.24], [0.06, y + 0.26], [0.06, y + 0.5], [0.14, y + 0.58], [0.03, y + 0.62], [0.03, y + 0.96], [0.14, y + 1.02], [0.2, y + 1.08], [0.4, y + 1.12], [0.42, y + 1.3], [0.36, y + 1.36], [0, y + 1.38]], m);

/** architrave, frieze and dentilled cornice over the first floor's columns */
export function smallOrder(p: Part, path: Pt2[], y0 = 15.85, y1 = 17.2, d = 0.42, m: Mat = S, teeth = true) {
  const h = y1 - y0;
  p.run(path, [[0, y0], [0.02, y0 + 0.01], [0.02, y0 + h * 0.14], [0.05, y0 + h * 0.16], [0.05, y0 + h * 0.28], [0.11, y0 + h * 0.33], [0.02, y0 + h * 0.36], [0.02, y0 + h * 0.62], [0.08, y0 + h * 0.65], [0.08, y0 + h * 0.77], [d * 0.85, y0 + h * 0.8], [d * 0.85, y0 + h * 0.9], [d, y0 + h * 0.99], [0, y1 + 0.02]], m);
  if (teeth) for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => l > 0.3 && q.dentils(m, 0, l, y0 + h * 0.66, y0 + h * 0.77, 0.06, 0.17, 0.2, 0.11));
}

/** the great cornice with its brackets, 19.2 to 22.72, along the plane of the pilasters */
export function mainOrder(p: Part, path: Pt2[], frieze = true) {
  if (frieze) p.run(path, [[-0.3, 19.19], [-0.03, 19.2], [-0.03, 19.52], [0.03, 19.54], [0.03, 19.92], [0.07, 19.95], [0.2, 20.16], [0.22, 20.26], [0.0, 20.29], [0.0, 21.16], [0.06, 21.2], [0.2, 21.4], [0.26, 21.44]], S);
  p.run(path, [[0.26, 21.44], [0.26, 21.86], [1.1, 21.88], [1.1, 22.2], [1.18, 22.26], [1.22, 22.36], [1.42, 22.62], [1.44, 22.7]], S);
  p.run(path, [[1.44, 22.7], [0, 22.8], [-1.2, 22.84]], '#b4b4a9');
  const hollow = (i: number) => {
    if (i < 1 || i > path.length - 2) return 0;
    const [a, b, c] = [path[i - 1], path[i], path[i + 1]];
    const [u, v] = [[b[0] - a[0], b[1] - a[1]], [c[0] - b[0], c[1] - b[1]]];
    return (u[0] * v[1] - u[1] * v[0]) / (Math.hypot(...u) * Math.hypot(...v)) > 0.3 ? 1.12 : 0;
  };
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => {
    const [from, to] = [hollow(i), l - hollow(i + 1)];
    const n = Math.max(to - from > 0.35 ? 1 : 0, Math.round((to - from) / 0.74));
    for (let k = 0; k < n; k++) {
      const x = from + ((k + 0.5) * (to - from)) / n;
      q.box(S, x - 0.17, x + 0.17, 21.52, 21.86, 0.2, 0.98);
      q.box(S, x - 0.21, x + 0.21, 21.8, 21.87, 0.2, 1.03);
    }
    // egg bands under the frieze and under the brackets
    const e = Math.round(l / 0.2);
    q.detail(0.12, () => { for (let k = 0; k < e; k++) for (const [y, z] of [[20.09, 0.14], [21.33, 0.15]]) q.quad(S, [((k + 0.15) * l) / e, y - 0.06, z - 0.03], [((k + 0.85) * l) / e, y - 0.06, z - 0.03], [((k + 0.75) * l) / e, y + 0.05, z + 0.06], [((k + 0.25) * l) / e, y + 0.05, z + 0.06], 1.06); });
  });
}

/** balustrade over the great cornice: a low wall, then turned balusters between posts at the given distances */
export function parapet(p: Part, l: number, posts: Array<[number, number]>, o: { y?: number; wall?: number; h?: number; z?: number; step?: number } = {}) {
  const { y = 22.8, wall = 0.9, h = 1.4, z = -0.35, step = 0.4 } = o;
  if (wall) p.box(S, 0, l, y, y + wall, z - 0.3, z + 0.3, true);
  const stops = posts.map(([x, w]): Pt2 => [Math.max(0, x - w / 2), Math.min(l, x + w / 2)]).sort((a, b) => a[0] - b[0]);
  let at = 0;
  for (const [a, b] of [...stops, [l, l] as Pt2]) {
    if (a - at > 0.35) p.balustrade(S, at, a, y + wall, h, z, step, 0.36);
    if (b > a) {
      p.box(S, a, b, y + (wall ? 0 : 0), y + wall + h, z - 0.36, z + 0.36, true);
      p.box(S, a - 0.05, b + 0.05, y + wall + h - 0.2, y + wall + h + 0.05, z - 0.44, z + 0.44, true);
      p.box(S, a - 0.03, b + 0.03, y + wall, y + wall + 0.18, z - 0.4, z + 0.4, true);
    }
    at = Math.max(at, b);
  }
}

/** moulded arch over an opening on imposts, with a keystone; hw is the width of the moulding */
export function archivolt(p: Part, m: Mat, w: Win, z: number, hw = 0.36, key: 'mask' | 'lyre' | 'plain' | '' = 'plain', d = 0.13) {
  const top = w.hi - w.w / 2;
  const r = w.w / 2;
  p.arc(m, w.x, top, r, r + hw * 0.55, z, z + d * 0.55, 0, Math.PI, 14);
  p.arc(m, w.x, top, r + hw * 0.55, r + hw * 0.82, z, z + d * 0.85, 0, Math.PI, 14);
  p.arc(m, w.x, top, r + hw * 0.82, r + hw, z, z + d * 1.35, 0, Math.PI, 14);
  if (!key) return;
  const [a, b] = [w.hi - 0.06, w.hi + hw + 0.24];
  p.prism(m, [[w.x - 0.17, a], [w.x + 0.17, a], [w.x + 0.27, b], [w.x - 0.27, b]], z, z + d * 1.7);
  p.box(m, w.x - 0.32, w.x + 0.32, b, b + 0.08, z, z + d * 2.2);
  if (key === 'mask') mask(p, m, w.x, (a + b) / 2 + 0.03, z + d * 1.6, 0.56, true);
  if (key === 'lyre') lyre(p, m, w.x, a + 0.08, z + d * 1.7, 0.42);
}
/** piers from the sill to the springing, with small capitals */
export function imposts(p: Part, m: Mat, w: Win, z: number, hw = 0.36, d = 0.13) {
  const top = w.hi - w.w / 2;
  for (const s of [-1, 1]) {
    const [a, b] = [w.x + s * (w.w / 2), w.x + s * (w.w / 2 + hw)].sort((u, v) => u - v);
    p.box(m, a, b, w.lo, top - 0.26, z, z + d);
    p.box(m, a - 0.03, b + 0.03, top - 0.26, top - 0.17, z, z + d + 0.05);
    p.box(m, a, b, top - 0.17, top - 0.09, z, z + d + 0.02);
    p.box(m, a - 0.06, b + 0.06, top - 0.09, top + 0.01, z, z + d + 0.1);
  }
}

export function lyre(p: Part, m: Mat, x: number, y: number, z: number, h: number) {
  p.detail(h * 0.12, () => {
    for (const s of [-1, 1]) p.curve(() => {
      const o: V3[] = [[0.05, 0.05, 0.05], [0.24, 0.16, 0.05], [0.3, 0.36, 0.05], [0.2, 0.6, 0.05], [0.2, 0.82, 0.05], [0.34, 0.98, 0.05]];
      for (let i = 0; i + 1 < o.length; i++) p.limb(m, [x + s * o[i][0] * h, y + o[i][1] * h, z + o[i][2] * h], [x + s * o[i + 1][0] * h, y + o[i + 1][1] * h, z + o[i + 1][2] * h], 0.06 * h, 0.055 * h, 6);
    });
    p.box(m, x - 0.26 * h, x + 0.26 * h, y + 0.8 * h, y + 0.87 * h, z, z + 0.09 * h);
    for (const u of [-0.08, 0, 0.08]) p.box(m, x + (u - 0.014) * h, x + (u + 0.014) * h, y + 0.1 * h, y + 0.8 * h, z, z + 0.05 * h);
    p.box(m, x - 0.16 * h, x + 0.16 * h, y, y + 0.1 * h, z, z + 0.1 * h);
  });
}

/** brown oak window of three lights with stout crossbars */
export function oak(p: Part, w: Win, z: number, rows = 4) {
  p.pane(w, z, WOOD, 3, rows, 0.09, GLASS);
  const top = w.arch ? w.hi - w.w / 2 : w.hi;
  const [l, r] = [w.x - w.w / 2, w.x + w.w / 2];
  if (w.arch) p.box(WOOD, l, r, top - 0.1, top + 0.1, z, z + 0.14);
  const mid = w.lo + (top - w.lo) * 0.5;
  p.box(WOOD, l, r, mid - 0.08, mid + 0.08, z, z + 0.12);
  for (const s of [-1, 1]) p.box(WOOD, w.x + s * w.w * (1 / 6) - 0.06, w.x + s * w.w * (1 / 6) + 0.06, w.lo, top, z, z + 0.1);
}

/** two panelled leaves under an iron fanlight; y is the head of the leaves */
export function leaves(p: Part, w: Win, z: number, y: number) {
  const [l, r, h] = [w.x - w.w / 2, w.x + w.w / 2, y - w.lo];
  p.flat(DOOR, l, r, w.lo, y + 0.1, z - 0.06);
  p.box(DOOR, l, r, w.lo, w.lo + 0.22, z, z + 0.06);
  p.box(DOOR, l, r, y, y + 0.2, z, z + 0.16);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [l + 0.08, w.x - 0.02] : [w.x + 0.02, r - 0.08];
    p.box(DOOR, a, b, w.lo + 0.02, y, z - 0.05, z + 0.04);
    for (const [u, v] of [[0.06, 0.2], [0.24, 0.72], [0.77, 0.95]]) {
      const [c, d, e, f] = [a + 0.13, b - 0.13, w.lo + u * h, w.lo + v * h];
      p.box('#2a1c16', c, d, e, f, z + 0.04, z + 0.045);
      for (const [g, i, j, k] of [[c, d, e, e + 0.06], [c, d, f - 0.06, f], [c, c + 0.06, e, f], [d - 0.06, d, e, f]]) p.box('#4a3125', g, i, j, k, z + 0.04, z + 0.085);
    }
    // iron grille with an oval in the long panel
    const [c, e] = [(a + b) / 2, w.lo + h * 0.48];
    p.arc(IRON, c, e, 0.2, 0.235, z + 0.05, z + 0.1, 0, Math.PI * 2, 14);
    scrollwork(p, IRON, a + 0.24, b - 0.24, w.lo + h * 0.27, w.lo + h * 0.69, z + 0.08, 0.5);
    p.ball(GOLD, [w.x + s * 0.12, w.lo + 1.05, z + 0.1], 0.045, 8);
    p.box(GOLD, w.x + s * 0.12 - 0.03, w.x + s * 0.12 + 0.03, w.lo + 0.9, w.lo + 1.2, z + 0.04, z + 0.055);
  }
  p.box('#4a3125', w.x - 0.04, w.x + 0.04, w.lo + 0.05, y, z + 0.04, z + 0.09);
  if (!w.arch && w.hi > y + 0.25) p.pane({ x: w.x, w: w.w, lo: y + 0.18, hi: w.hi }, z - 0.02, DOOR, 3, 1, 0.06, GLASS);
  if (w.arch) {
    const c = w.hi - w.w / 2;
    const f: Win = { x: w.x, w: w.w, lo: y + 0.2, hi: w.hi, arch: true };
    p.pane(f, z - 0.05, DOOR, 1, 1, 0.08, '#2c3336');
    p.detail(0.05, () => {
      for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; p.limb(IRON, [w.x + Math.cos(a) * 0.28, c + Math.sin(a) * 0.28, z + 0.04], [w.x + Math.cos(a) * (w.w / 2 - 0.05), c + Math.sin(a) * (w.w / 2 - 0.05), z + 0.04], 0.014, 0.014, 4); }
      for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI; p.arc(IRON, w.x + Math.cos(a) * w.w * 0.33, c + Math.sin(a) * w.w * 0.33, 0.08, 0.115, z + 0.035, z + 0.05, 0, Math.PI * 2, 10); }
      p.arc(IRON, w.x, c, 0.25, 0.29, z + 0.03, z + 0.06, 0, Math.PI, 12);
    });
    p.arc(DOOR, w.x, c, 0, 0.25, z, z + 0.07, 0, Math.PI, 12);
  }
}

/** Corinthian column on the first floor; `half` leaves out what is inside the wall at z */
export function column(p: Part, m: Mat, x: number, z: number, y0 = 10.05, y1 = 15.85, r = 0.34, half = false) {
  const [a0, a1, seg] = half ? [-Math.PI * 0.55, Math.PI * 0.55, 8] : [0, Math.PI * 2, 14];
  const c = y1 - r * 2.4;
  p.box(m, x - r * 1.36, x + r * 1.36, y0, y0 + r * 0.34, z - r * 1.36, z + r * 1.36, true);
  p.lathe(m, [[r * 1.3, y0 + r * 0.34], [r * 1.36, y0 + r * 0.5], [r * 1.14, y0 + r * 0.7], [r * 1.12, y0 + r * 0.8], [r * 1.22, y0 + r * 0.92], [r * 1.02, y0 + r * 1.1], [r, y0 + (y1 - y0) * 0.35], [r * 0.86, c]], x, z, seg, a0, a1);
  const cap = m === MARBLE ? S : m;
  p.lathe(cap, [[r * 0.98, c - r * 0.04], [r * 0.98, c + r * 0.08], [r * 0.84, c + r * 0.14], [r * 0.86, c + r * 1.3], [r * 1.12, c + r * 2.02]], x, z, seg, a0, a1);
  // two rows of curling leaves, a fold down the middle of each
  p.detail(0.16, () => {
    for (const [h, out, turn] of [[0.95, 0.42, 0], [1.55, 0.52, 0.5]]) for (let i = 0; i < 8; i++) {
      const a = ((i + turn) / 8) * Math.PI * 2;
      if (half && Math.cos(a) < -0.15) continue;
      const at = (u: number, v: number, o: number): V3 => { const q = r * (0.86 + o); const t = a + (u * 0.38) / (0.86 + o); return [x + Math.sin(t) * q, c + r * (0.12 + v * h), z + Math.cos(t) * q]; };
      const rows: Array<[number, number, number]> = [[0.8, 0, 0.02], [1, 0.62, 0.12], [0.8, 0.95, out * 0.75], [0.3, 0.84, out]];
      for (let k = 0; k < 3; k++) {
        const [[u, v, o], [f, g, e]] = [rows[k], rows[k + 1]];
        p.quad(cap, at(-u, v, o), at(0, v, o + 0.09), at(0, g, e + 0.09), at(-f, g, e));
        p.quad(cap, at(0, v, o + 0.09), at(u, v, o), at(f, g, e), at(0, g, e + 0.09), 0.94);
      }
    }
  });
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * (Math.PI / 2);
    if (half && Math.cos(a) < 0) continue;
    const q = new Part();
    // the rolled stalk under the corner of the slab
    q.arc(cap, r * 1.36, c + r * 1.78, 0, r * 0.25, -r * 0.13, r * 0.13, 0, Math.PI * 2, 10);
    q.limb(cap, [r * 0.9, c + r * 1.25, 0], [r * 1.28, c + r * 1.95, 0], r * 0.1, r * 0.12, 5);
    p.add(q, x, 0, z, a - Math.PI / 2);
    const b = new Part();
    b.arc(cap, -r * 1.36, c + r * 1.78, 0, r * 0.25, -r * 0.13, r * 0.13, 0, Math.PI * 2, 10);
    p.add(b, x, 0, z, a + Math.PI / 2);
  }
  // slab with hollow sides and a flower on each
  const k = r * 1.4;
  const rim = [0, 1, 2, 3].flatMap((i) => [-0.94, -0.45, 0, 0.45, 0.94].map((t): Pt2 => { const a = i * (Math.PI / 2); const [u, v] = [t * k, k * (0.8 + 0.2 * t * t)]; return [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]; }));
  p.volume(half ? rim.map(([u, v]): Pt2 => [u, Math.max(z - 0.1, v)]) : rim, c + r * 2.04, y1, cap, cap);
  for (let i = 0; i < 4; i++) { const a = i * (Math.PI / 2); if (Math.cos(a) > 0.5) p.ball(cap, [x + Math.sin(a) * r * 1.16, c + r * 2.2, z + Math.cos(a) * r * 1.16], r * 0.17, 6); }
}

/** Corinthian capital on a square pier, w wide, seen from the front and both sides; z is its front, back where it meets the wall */
export function squareCap(p: Part, m: Mat, w: number, y0: number, y1: number, back: number, z: number) {
  const h = y1 - y0;
  p.run(round(-w / 2, w / 2, back, z), [[0, y0 - 0.12], [0.07, y0 - 0.1], [0.07, y0 - 0.02], [0, y0], [0, y0 + h * 0.5], [0.06, y0 + h * 0.78], [0.16, y0 + h * 0.88]], m);
  const side = (q: Part, l: number, x0: number, corners: number[]) => {
    const c = x0 + l / 2;
    const wide = l > 1.2;
    for (const [k, t, o, off] of wide ? [[3, 0.46, 0.25, 0], [4, 0.72, 0.34, 0]] : [[2, 0.46, 0.25, 0], [2, 0.72, 0.34, 0]]) for (let i = 0; i < k; i++) leaf(q, m, x0 + ((i + 0.5 + off) / k) * l, y0 + 0.01, 0.01, (l / k) * (wide && k === 4 ? 1.12 : 1.0), h * t, o);
    for (const s of [-1, 1] as const) {
      if (corners.includes(s)) { volute(q, m, c + s * (l / 2 + 0.06), y0 + h * 0.72, 0.16, h * 0.17, s, 0.16, 1.6); q.limb(m, [c + s * l * 0.22, y0 + h * 0.5, 0.05], [c + s * (l / 2 - 0.08), y0 + h * 0.8, 0.2], 0.04, 0.07, 6); }
      volute(q, m, c + s * 0.17, y0 + h * 0.76, 0.08, h * 0.1, s === 1 ? -1 : 1, 0.12, 1.4);
    }
    rosette(q, m, c, y0 + h * 0.92, 0.22, h * 0.13, 0.1);
  };
  p.on([-w / 2, z], [w / 2, z], (q, l) => side(q, l, 0, [-1, 1]));
  p.on([-w / 2, back], [-w / 2, z], (q, l) => side(q, l, 0, [1]));
  p.on([w / 2, z], [w / 2, back], (q, l) => side(q, l, 0, [-1]));
  // hollow-sided slab with cut corners
  const a = w / 2 + 0.3;
  const f = z + 0.3;
  p.volume([[-a, back], [-a, f - 0.12], [-a + 0.1, f], [-w * 0.3, f - 0.13], [0, f - 0.17], [w * 0.3, f - 0.13], [a - 0.1, f], [a, f - 0.12], [a, back]], y0 + h * 0.87, y1, m, m);
}

/** limb of a relief figure, open at its ends */
function bone(p: Part, m: Mat, a: V3, b: V3, r0: number, r1: number, n = 6) {
  const d = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(d[0], d[1]) || 1;
  const [u, v] = [-d[1] / l, d[0] / l];
  const at = (q: V3, r: number, i: number): V3 => { const t = (i / n) * Math.PI * 2; return [q[0] + u * Math.cos(t) * r, q[1] + v * Math.cos(t) * r, q[2] + Math.sin(t) * r]; };
  p.curve(() => { for (let i = 0; i < n; i++) p.quad(m, at(a, r0, i), at(a, r0, i + 1), at(b, r1, i + 1), at(b, r1, i)); });
}

/** a body in low relief: head, trunk, arms and legs given by their angles from straight down, in turns; + goes to the right */
export interface Pose { fat?: number; lean?: number; arms: [Pt2, Pt2]; legs: [Pt2, Pt2]; robe?: boolean; wings?: boolean; child?: boolean }
export function nude(p: Part, m: Mat, x: number, y: number, z: number, h: number, o: Pose, k = 0.62) {
  const q = new Part();
  const go = (a: V3, t: number, l: number, dz = 0): V3 => [a[0] + Math.sin(t * 2 * Math.PI) * l, a[1] - Math.cos(t * 2 * Math.PI) * l, a[2] + dz];
  const c = (o.child ? 1.3 : 1) * (o.fat ?? 1.3);
  const hip: V3 = [0, 0.5, 0.06];
  const t = 0.5 + (o.lean ?? 0);
  const [waist, chest, neck] = [go(hip, t, 0.12), go(hip, t, 0.25, 0.015), go(hip, t, 0.33)];
  bone(q, m, hip, waist, 0.088 * c, 0.068 * c, 7);
  bone(q, m, waist, chest, 0.068 * c, 0.098 * c, 7);
  bone(q, m, chest, neck, 0.098 * c, 0.05 * c, 7);
  q.ball(m, [hip[0], hip[1] - 0.02, hip[2]], [0.095 * c, 0.08 * c, 0.08], 7);
  const head = go(neck, 0.5 + (o.lean ?? 0) * 1.3, 0.09 + 0.02 * c, 0.02);
  bone(q, m, neck, head, 0.034 * c, 0.03 * c, 6);
  q.ball(m, head, [0.05 * c, 0.063 * c, 0.055 * c], 7);
  q.ball(m, [head[0] - 0.012, head[1] + 0.02, head[2] - 0.02], [0.062 * c, 0.062 * c, 0.05 * c], 6);
  o.arms.forEach(([u, v], i) => {
    const a = go(neck, 0.25 + i * 0.5 + (o.lean ?? 0), 0.085 * c, 0.0);
    a[1] -= 0.02;
    const b = go(a, u, 0.16, 0.03);
    bone(q, m, a, b, 0.04 * c, 0.03 * c);
    bone(q, m, b, go(b, v, 0.17, 0.02), 0.032 * c, 0.02 * c);
  });
  o.legs.forEach(([u, v], i) => {
    const a: V3 = [hip[0] + (i ? 0.045 : -0.045) * c, hip[1] - 0.03, hip[2]];
    const b = go(a, u, 0.24, 0.03);
    bone(q, m, a, b, 0.066 * c, 0.042 * c, 7);
    const e = go(b, v, 0.23, -0.02);
    bone(q, m, b, go(b, v, 0.08, 0), 0.042 * c, 0.046 * c);
    bone(q, m, go(b, v, 0.08, 0), e, 0.046 * c, 0.024 * c);
    bone(q, m, e, go(e, 0.12 * (v > 0 ? 1 : -1) + v, 0.06, 0.03), 0.026, 0.016, 5);
  });
  if (o.robe) q.curve(() => {
    // cloth blown out behind the hips
    const f = o.legs[0][0] + o.legs[1][0] > 0 ? -1 : 1;
    for (const [a, b, r] of [[0.02, 0.3, 0.07], [0.09, 0.34, 0.05], [-0.06, 0.26, 0.06]]) bone(q, m, [f * a, 0.52, 0.03], go([f * a, 0.5, 0.02], f * (0.05 + b * 0.25), b), r * 0.7, r * 0.35, 6);
  });
  if (o.wings) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bone(q, m, go(neck, 0.5, -0.03), go(neck, s * (0.3 + i * 0.045), 0.32 - i * 0.05, -0.03), 0.045, 0.012, 5);
  p.add(flatten(q, k), x, y, z, 0, h);
}

/** the two genii leaning on an arch */
export function spandrels(p: Part, m: Mat, w: Win, z: number, h = 1.6, out = 0.36) {
  const top = w.hi - w.w / 2;
  const r = w.w / 2 + out;
  const q = new Part();
  nude(q, m, 0, 0, 0, h, { lean: 0.03, arms: [[-0.42, -0.36], [0.12, 0.2]], legs: [[0.03, -0.07], [0.11, 0.02]], robe: true, wings: true, child: true }, 1.05);
  p.detail(0.24, () => {
    for (const s of [-1, 1]) p.add(s > 0 ? q : mirror(q), w.x + s * (r * 0.85 + 0.06), top + r * 0.16, z + 0.09);
    festoon(p, m, w.x - r * 0.62, w.x - 0.3, w.hi + out + 0.32, z + 0.05, 0.14, 0.075);
    festoon(p, m, w.x + 0.3, w.x + r * 0.62, w.hi + out + 0.32, z + 0.05, 0.14, 0.075);
  });
}

/** mask over crossed pipes and sprays, on a small pier */
export function trophy(p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number) {
  p.detail(0.2, () => {
    mask(p, m, x, y + h * 0.2, z, Math.min(w * 0.72, h * 0.4));
    for (const s of [-1, 1]) {
      p.limb(m, [x - s * w * 0.36, y - h * 0.4, z + 0.03], [x + s * w * 0.36, y + h * 0.02, z + 0.04], 0.035, 0.022, 6);
      const b = new Part();
      leaf(b, m, 0, 0, 0, w * 0.3, h * 0.2, 0.06);
      p.add(b, x + s * w * 0.27, y + h * 0.28, z);
    }
    festoon(p, m, x - w * 0.34, x + w * 0.34, y - h * 0.12, z + 0.04, h * 0.2, 0.05);
  });
}

/** strings of leaves and a hanging wreath in a panel */
export function garlands(p: Part, m: Mat, x0: number, x1: number, y: number, z: number, n: number, drop = 0.3, r = 0.09) {
  p.detail(0.18, () => {
    const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) festoon(p, m, x0 + i * w + 0.05, x0 + (i + 1) * w - 0.05, y, z + r * 0.6, drop, r);
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * w;
      rosette(p, m, x, y + 0.02, z, r * 1.5, 0.07);
      p.limb(m, [x, y, z + 0.03], [x + (i % 2 ? 0.04 : -0.04), y - drop * 1.25, z + 0.03], 0.03, 0.05, 5);
    }
  });
}

/** round-headed niche of radius w/2 sunk into the wall at z */
export function niche(p: Part, m: Mat, w: Win, z: number) {
  const [r, n, top] = [w.w / 2, 12, w.hi - w.w / 2];
  const at = (i: number, v: number): V3 => { const a = (i / n) * Math.PI; const q = Math.cos(v) * r; return [w.x - Math.cos(a) * q, top + Math.sin(v) * r, z - Math.sin(a) * q * 0.9]; };
  p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [at(i, 0), at(i + 1, 0)];
      p.quad(m, [a[0], w.lo, a[2]], [b[0], w.lo, b[2]], b, a, 0.86);
      for (let j = 0; j < 5; j++) { const [u, v] = [(j / 5) * Math.PI / 2, ((j + 1) / 5) * Math.PI / 2]; p.quad(m, at(i, u), at(i + 1, u), at(i + 1, v), at(i, v), 0.8); }
      p.tri(m, [w.x, w.lo, z], [b[0], w.lo, b[2]], [a[0], w.lo, a[2]]);
    }
  });
}

/** wrought gate leaves: bars, a middle band of scrolls and an arched crest */
export function gate(p: Part, x0: number, x1: number, y0: number, y1: number, z: number) {
  const [w, h] = [x1 - x0, y1 - y0];
  const n = Math.max(4, Math.round(w / 0.15));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (w * i) / n;
    const top = y1 + (i % 2 ? 0.1 : 0.22) + Math.sin((Math.PI * i) / n) * w * 0.12;
    p.box(IRON, x - 0.013, x + 0.013, y0, top, z - 0.013, z + 0.013, true);
    p.detail(0.05, () => p.lathe(IRON, [[0.022, top], [0.035, top + 0.05], [0, top + 0.14]], x, z, 6));
  }
  for (const y of [y0 + 0.05, y0 + h * 0.32, y0 + h * 0.5, y1 - 0.08]) p.box(IRON, x0, x1, y, y + 0.045, z - 0.022, z + 0.022, true);
  scrollwork(p, IRON, x0, x1, y0 + h * 0.34, y0 + h * 0.5, z, 0.32);
  scrollwork(p, IRON, x0 + w * 0.2, x1 - w * 0.2, y1, y1 + 0.42, z, 0.36);
}

/** segmental gable on a cornice, hw half its width */
export function segment(p: Part, x: number, hw: number, y: number, z: number, rise: number) {
  const R = (hw * hw + rise * rise) / (2 * rise);
  const a = Math.asin(hw / R);
  const c = y + rise - R;
  const n = 18;
  p.prism(S, Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = Math.PI / 2 - a + (2 * a * i) / n; return [x + Math.cos(t) * R, c + Math.sin(t) * R]; }), 0, z + 0.05);
  for (const [r0, r1, d] of [[-0.02, 0.12, 0.1], [0.12, 0.24, 0.32], [0.24, 0.38, 0.48]]) p.arc(S, x, c, R + r0, R + r1, 0, z + d, Math.PI / 2 - a * 1.04, Math.PI / 2 + a * 1.04, n);
  const k = Math.round((2 * a * R) / 0.2);
  p.detail(0.11, () => { for (let i = 0; i < k; i++) { const t = Math.PI / 2 - a + (2 * a * (i + 0.5)) / k; const q = new Part(); q.box(S, -0.055, 0.055, -0.1, 0.02, 0, z + 0.2); for (let j = 0; j < q.pos.length; j += 3) { const [u, v] = [q.pos[j], q.pos[j + 1]]; const b = t - Math.PI / 2; q.pos[j] = x + Math.cos(t) * R + u * Math.cos(b) - v * Math.sin(b); q.pos[j + 1] = c + Math.sin(t) * R + u * Math.sin(b) + v * Math.cos(b); } p.add(q, 0, 0, 0); } });
}

/** eights and sevens, which the letters of the kit lack */
export function year(p: Part, m: Mat, s: '1887' | '1888', x: number, y: number, h: number, z: number, d: number) {
  [...s].forEach((g, i) => {
    const c = x + (i - 1.5) * h * 0.68;
    const w = h * 0.12;
    if (g === '1') p.box(m, c - w / 2, c + w / 2, y, y + h, z, z + d);
    else if (g === '7') { p.box(m, c - h * 0.24, c + h * 0.24, y + h - w, y + h, z, z + d); p.prism(m, [[c - h * 0.1, y], [c + h * 0.03, y], [c + h * 0.24, y + h - w], [c + h * 0.11, y + h - w]], z, z + d); }
    else for (const [v, r] of [[0.27, 0.27], [0.75, 0.24]]) p.arc(m, c, y + v * h, r * h - w, r * h, z, z + d, 0, Math.PI * 2, 12);
  });
}

/** shell in a scrolled gable over a round shield with letters: the crests on the wings' parapet */
export function shellCrest(p: Part, x: number, y: number, z: number) {
  p.box(S, x - 0.72, x + 0.72, y, y + 0.1, z - 0.3, z + 0.34, true);
  const n = 14;
  p.prism(S, Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = (i / n) * Math.PI; return [x + Math.cos(a) * 0.5, y + 0.1 + Math.sin(a) * 0.62]; }), z - 0.24, z + 0.16);
  p.arc(S, x, y + 0.1, 0.48, 0.62, z - 0.28, z + 0.3, 0, Math.PI, 14);
  p.detail(0.16, () => {
    for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * Math.PI; p.limb(S, [x + Math.cos(a) * 0.1, y + 0.16 + Math.sin(a) * 0.08, z + 0.17], [x + Math.cos(a) * 0.43, y + 0.12 + Math.sin(a) * 0.43, z + 0.2], 0.025, 0.062, 6); }
    p.ball(S, [x, y + 0.2, z + 0.2], [0.12, 0.12, 0.08], 8);
    p.ball(S, [x, y + 0.8, z], 0.09, 8);
  });
  for (const s of [-1, 1] as const) volute(p, S, x + s * 0.68, y + 0.24, z - 0.1, 0.17, s, 0.36, 1.5);
}

/** standing seam of a copper roof from a to b: a low ridge of two faces */
export function seam(p: Part, a: V3, b: V3, w = 0.045) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
  const [u, v] = [(-(b[2] - a[2]) / l) * w, ((b[0] - a[0]) / l) * w];
  const at = (q: V3, s: number): V3 => [q[0] + u * s, q[1] + (s ? 0 : 0.07), q[2] + v * s];
  for (const s of [-1, 1]) {
    const f: [V3, V3, V3, V3] = [at(a, 0), at(b, 0), at(b, s), at(a, s)];
    if (s > 0) p.quad('#8fb09d', f[0], f[3], f[2], f[1]);
    else p.quad('#7a9c89', ...f);
  }
}

/** scrolling leaves left and right of a flower, w wide and h high */
export function spray(p: Part, m: Mat, x: number, y: number, w: number, h: number, z: number) {
  p.detail(0.14, () => {
    p.ball(m, [x, y, z + 0.02], [h * 0.16, h * 0.16, 0.05], 6);
    for (const s of [-1, 1]) {
      p.arc(m, x + s * w * 0.27, y - h * 0.04, h * 0.16, h * 0.3, z, z + 0.055, 0, Math.PI * 1.7, 9);
      for (const [a, b, c, d] of [[0.05, 0.1, 0.24, 0.42], [0.06, -0.1, 0.22, -0.42], [0.36, 0.12, 0.49, 0.4], [0.36, -0.14, 0.5, -0.36], [0.12, 0, 0.3, 0.02]]) carved(p, m, [x + s * a * w, y + b * h], [x + s * c * w, y + d * h], 0.5, z, 0.07, s * 0.15, true);
    }
  });
}

/** round flower of eight full petals */
export function rosette(p: Part, m: Mat, x: number, y: number, z: number, r: number, d = r * 0.35) {
  p.detail(Math.min(0.16, r), () => {
    const at = (a: number, q: number, h: number): V3 => [x + Math.cos(a) * q * r, y + Math.sin(a) * q * r, z + h * d];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const e = Math.PI / 8;
      const [c, l, g, s, t]: V3[] = [at(a, 0.18, 0.5), at(a - e * 0.96, 0.62, 0.1), at(a + e * 0.96, 0.62, 0.1), at(a - e * 0.5, 0.97, 0.12), at(a + e * 0.5, 0.97, 0.12)];
      const k: V3 = at(a, 0.68, 0.75);
      p.tri(m, c, l, k); p.tri(m, l, s, k, 0.95); p.tri(m, s, t, k); p.tri(m, t, g, k, 1.03); p.tri(m, g, c, k);
    }
    p.ball(m, [x, y, z + d * 0.4], [r * 0.24, r * 0.24, d * 0.6], 6);
  });
}

/** block with a round-headed niche in its face, standing out from the wall at z0 to z1 */
export function nicheBlock(p: Part, w: Win, half: number, y0: number, y1: number, z0: number, z1: number) {
  p.wall(S, w.x - half, w.x + half, y0, y1, [w], z1, 0);
  for (const s of [-1, 1]) p.on(s < 0 ? [w.x - half, z0] : [w.x + half, z1], s < 0 ? [w.x - half, z1] : [w.x + half, z0], (q, l) => q.flat(S, 0, l, y0, y1, 0));
  p.quad(S, [w.x - half, y1, z1], [w.x + half, y1, z1], [w.x + half, y1, z0], [w.x - half, y1, z0]);
  niche(p, R, w, z1);
  p.arc(S, w.x, w.hi - w.w / 2, w.w / 2, w.w / 2 + 0.13, z1, z1 + 0.07, 0, Math.PI, 14);
  for (const s of [-1, 1]) p.box(S, w.x + s * (w.w / 2 + 0.065) - 0.065, w.x + s * (w.w / 2 + 0.065) + 0.065, w.lo, w.hi - w.w / 2, z1, z1 + 0.055);
  p.box(S, w.x - half + 0.05, w.x + half - 0.05, w.lo - 0.15, w.lo, z1, z1 + 0.15);
}
