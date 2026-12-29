import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';

/** Rough-cast walls, stone blocks, windows and mouldings of the Urania. All of it faces +z; heights are model heights, the street lies at 0.2. */

export const STONE: Mat = '#f1ede2';
export const STONES: Mat[] = ['#f1ede2', '#eee8db', '#f3efe5', '#ece7da'];
export const CAST: Mat = '#bdb3a4';
export const FRAME: Mat = '#3c4742';
export const SHEET: Mat = '#8f9593';
const GLASS = '#46545c';
const BLIND: Mat = '#c9ccc6';

/** storeys: sill and head */
export const LOW: Pt2 = [5.7, 7.28];
export const FIRST: Pt2 = [9.2, 11.25];
export const SECOND: Pt2 = [12.6, 14.6];
export const ATTIC: Pt2 = [17.65, 19.2];
/** moulding over the ground floor, frieze under the cornice, foot of the attic, its top moulding, handrail */
export const [BELT, FRIEZE, EAVE, CAP, RAIL] = [7.35, 14.9, 16.8, 20.25, 21.6];

export const pick = (a: number, b: number) => { const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return k - Math.floor(k); };
export const window = (x: number, w: number, [lo, hi]: Pt2): Win => ({ x, w, lo, hi });

/** wall with openings in several rows: cut into storeys, one for each row */
export function pierced(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, wins: Win[], z: number, depth: number) {
  const rows: { lo: number; hi: number; list: Win[] }[] = [];
  for (const o of [...wins].sort((a, b) => a.lo - b.lo)) {
    const r = rows[rows.length - 1];
    if (r && o.lo < r.hi + 0.02) { r.hi = Math.max(r.hi, o.hi); r.list.push(o); } else rows.push({ lo: o.lo, hi: o.hi, list: [o] });
  }
  if (!rows.length) return p.wall(m, x0, x1, y0, y1, [], z, depth);
  rows.forEach((r, i) => p.wall(m, x0, x1, i ? (rows[i - 1].hi + r.lo) / 2 : y0, i + 1 < rows.length ? (r.hi + rows[i + 1].lo) / 2 : y1, r.list, z, depth));
}

/** rough-cast wall: openings, and the shadows and lights of its thrown grit */
export function rough(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[] = [], z = 0, m: Mat = CAST) {
  const open = wins.map((o) => ({ ...o, w: o.w + 0.06, lo: o.lo - 0.03, hi: o.hi + 0.03 }));
  pierced(p, m, x0, x1, y0, y1, open, z, 0.1);
  p.detail(0.064, () => {
    const n = Math.round((x1 - x0) * (y1 - y0) * 26);
    for (let i = 0; i < n; i++) {
      const [u, v, k] = [pick(i * 0.37 + x0, y0 + 1.3), pick(i * 0.73 + y1, x1 + 2.1), pick(i * 0.19, x0 + y0 + 4.7)];
      const [x, y, r] = [x0 + 0.06 + u * (x1 - x0 - 0.12), y0 + 0.06 + v * (y1 - y0 - 0.12), 0.016 + 0.034 * k];
      if (open.some((o) => Math.abs(x - o.x) < o.w / 2 + 0.05 && y > o.lo - 0.05 && y < o.hi + 0.05)) continue;
      const a = k * 40;
      const at = (t: number): [number, number, number] => [x + Math.cos(a + t) * r * 1.3, y + Math.sin(a + t) * r, z + 0.004];
      p.tri(m, at(0), at(2), at(4.1), k < 0.62 ? 0.72 + 0.2 * v : 1.14);
    }
  });
}

/** one hewn block, its edges bevelled */
export function block(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, d: number, m: Mat = STONES[Math.floor(pick(x0 + y0 * 3.1, y1) * 4)]) {
  const b = Math.min(0.025, d * 0.6);
  p.flat(m, x0 + b, x1 - b, y0 + b, y1 - b, z + d);
  p.quad(m, [x0 + b, y1 - b, z + d], [x1 - b, y1 - b, z + d], [x1, y1, z], [x0, y1, z], 1.03);
  p.quad(m, [x0, y0, z], [x1, y0, z], [x1 - b, y0 + b, z + d], [x0 + b, y0 + b, z + d], 0.86);
  p.quad(m, [x1 - b, y0 + b, z + d], [x1, y0, z], [x1, y1, z], [x1 - b, y1 - b, z + d], 0.95);
  p.quad(m, [x0, y0, z], [x0 + b, y0 + b, z + d], [x0 + b, y1 - b, z + d], [x0, y1, z], 0.95);
}

/** corner stones, long and short in turn; s = 1 runs to the right of x, -1 to the left */
export function corner(p: Part, x: number, s: 1 | -1, y0: number, y1: number, long = 1.12, short = 0.78, z = 0, d = 0.1) {
  const n = Math.round((y1 - y0) / 0.42);
  const h = (y1 - y0) / n;
  p.flat('#d9d3c6', Math.min(x, x + s * short), Math.max(x, x + s * short), y0, y1, z + 0.008);
  for (let i = 0; i < n; i++) {
    const w = (i + Math.round(y0)) % 2 ? short : long;
    block(p, Math.min(x, x + s * w), Math.max(x, x + s * w), y0 + i * h + 0.03, y0 + (i + 1) * h - 0.03, z, d);
  }
}
/** bands of stone right across, broken at the openings */
export function banded(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[] = [], z = 0, d = 0.1) {
  const n = Math.round((y1 - y0) / 0.42);
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + i * h + 0.03, y0 + (i + 1) * h - 0.03];
    let runs: Pt2[] = [[x0, x1]];
    for (const o of wins) if (b > o.lo && a < o.hi) runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, o.x - o.w / 2)], [Math.max(s, o.x + o.w / 2), e]]).filter(([s, e]) => e - s > 0.05);
    for (const [s, e] of runs) block(p, s, e, a, b, z, d);
  }
}

/** dark casement under a fixed light; some blinds are half down */
export function sash(p: Part, o: Win, z: number, cross = 0.7, bars = false) {
  p.pane(o, z, FRAME, 1, 1, 0.07, GLASS);
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  const y = o.lo + (o.hi - o.lo) * cross;
  const k = pick(o.x * 2.3 + o.lo, o.w + z);
  if (k < 0.45) p.flat(BLIND, l + 0.07, r - 0.07, k < 0.12 ? o.lo + (o.hi - o.lo) * 0.45 : y, o.hi - 0.07, z + 0.012, 0.93);
  p.box(FRAME, l, r, y - 0.045, y + 0.045, z, z + 0.09);
  // wide windows have three casements
  const third = o.w > 1.45;
  if (third) for (const k of [-1, 1]) p.box(FRAME, o.x + (k * o.w) / 6 - 0.045, o.x + (k * o.w) / 6 + 0.045, o.lo, o.hi, z, z + 0.085);
  else p.box(FRAME, o.x - 0.05, o.x + 0.05, o.lo, y, z, z + 0.085);
  p.box(FRAME, l, r, o.lo, o.lo + 0.09, z, z + 0.07);
  p.detail(0.05, () => {
    for (const s of [-1, 1]) p.box(FRAME, o.x + s * (o.w / 2 - 0.1) - 0.02, o.x + s * (o.w / 2 - 0.1) + 0.02, o.lo + 0.09, y - 0.04, z, z + 0.065);
    if (!third) p.box('#b9bab4', o.x - 0.012, o.x + 0.012, o.lo + (y - o.lo) * 0.42, o.lo + (y - o.lo) * 0.52, z + 0.085, z + 0.115);
    if (bars) for (const s of [-1, 1]) p.box(FRAME, o.x + s * o.w * 0.25 - 0.016, o.x + s * o.w * 0.25 + 0.016, y, o.hi, z, z + 0.05);
  });
}

/** frame of toothed blocks with a straight lintel and a ledge on a stone sill, and the window in it */
export function framed(p: Part, o: Win, { lintel = true, sill = true, key = false, z = 0, long = 0.42, short = 0.27, head = 0.4, depth = 0.26, glass = true } = {}) {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  p.wall('#dcd6c9', l - short * 0.8, r + short * 0.8, o.lo - 0.05, o.hi + 0.05, [o], z + 0.012, depth);
  const n = Math.max(3, Math.round((o.hi - o.lo) / 0.42));
  const h = (o.hi - o.lo) / n;
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const w = i % 2 ? long : short;
    const x = o.x + (s * o.w) / 2;
    block(p, Math.min(x, x + s * w), Math.max(x, x + s * w), o.lo + i * h + 0.012, o.lo + (i + 1) * h - 0.012, z, 0.07);
  }
  if (lintel) {
    if (key) {
      for (const s of [-1, 1]) {
        const [a, b] = [o.x + s * 0.24, o.x + s * (o.w / 2 + long)];
        block(p, Math.min(a, b), Math.max(a, b), o.hi + 0.012, o.hi + head, z, 0.07);
      }
      p.prism(STONE, [[o.x - 0.2, o.hi - 0.1], [o.x + 0.2, o.hi - 0.1], [o.x + 0.27, o.hi + head + 0.12], [o.x - 0.27, o.hi + head + 0.12]], z, z + 0.2);
      p.box(STONE, o.x - 0.3, o.x + 0.3, o.hi + head + 0.12, o.hi + head + 0.22, z, z + 0.26);
    } else block(p, l - long, r + long, o.hi + 0.012, o.hi + head, z, 0.07);
  }
  if (sill) {
    block(p, l - long, r + long, o.lo - 0.36, o.lo - 0.05, z, 0.07);
    p.box(STONE, l - 0.1, r + 0.1, o.lo - 0.09, o.lo - 0.012, z, z + 0.19);
    p.box(SHEET, l - 0.11, r + 0.11, o.lo - 0.014, o.lo + 0.006, z - 0.2, z + 0.205);
  }
  if (glass) sash(p, o, z - depth + 0.02);
}

/** moulding over the ground floor */
export const BELTED: Pt2[] = [[0, BELT - 0.06], [0.1, BELT], [0.1, BELT + 0.2], [0.17, BELT + 0.24], [0.27, BELT + 0.38], [0.27, BELT + 0.46], [0.02, BELT + 0.58]];
/** architrave, plain frieze and the far-reaching main cornice with its sheet-metal cover */
export const CORNICE: Pt2[] = [
  [-0.75, FRIEZE], [0.07, FRIEZE], [0.07, FRIEZE + 0.3], [0.13, FRIEZE + 0.33], [0.13, FRIEZE + 0.42], [0.06, FRIEZE + 0.46], [0.06, FRIEZE + 0.98], [0.14, FRIEZE + 1.02], [0.2, FRIEZE + 1.14],
  [0.34, FRIEZE + 1.26], [0.66, FRIEZE + 1.32], [0.66, FRIEZE + 1.56], [0.72, FRIEZE + 1.6], [0.84, FRIEZE + 1.76], [0.84, FRIEZE + 1.82], [-0.75, 17.1],
];
export const CORNICE_SKIN: Mat[] = CORNICE.slice(1).map((_, i, a) => (i === a.length - 1 ? SHEET : STONE));
/** moulding over the attic windows; what lies above is the foot of the balustrade and the wall behind it */
export const CROWN: Pt2[] = [[0, CAP], [0.09, CAP + 0.04], [0.09, CAP + 0.18], [0.24, CAP + 0.3], [0.24, CAP + 0.38], [0.04, CAP + 0.44], [0.04, CAP + 0.56], [-0.34, CAP + 0.56], [-0.34, 20.3]];

/** balustrade in groups between posts, on the foot at y */
export function parapet(p: Part, x0: number, x1: number, y: number, top: number, z = -0.15, ends = true) {
  const n = Math.max(1, Math.round((x1 - x0) / 2.35));
  const at = (i: number) => x0 + ((x1 - x0) * i) / n;
  const foot = y + 0.12;
  const cap = top - 0.16;
  p.box(STONE, x0, x1, y, foot, z - 0.15, z + 0.15, true);
  p.box(STONE, x0, x1, cap, cap + 0.07, z - 0.15, z + 0.15, true);
  p.box(STONE, x0, x1, cap + 0.07, top, z - 0.2, z + 0.2, true);
  for (let i = ends ? 0 : 1; i <= (ends ? n : n - 1); i++) {
    const c = Math.min(x1 - 0.2, Math.max(x0 + 0.2, at(i)));
    p.box(STONE, c - 0.2, c + 0.2, foot, cap, z - 0.17, z + 0.17, true);
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i) + (i ? 0.28 : 0.46), at(i + 1) - (i + 1 < n ? 0.28 : 0.46)];
    const k = Math.max(1, Math.round((b - a) / 0.31));
    for (let j = 0; j < k; j++) p.baluster(STONE, a + ((j + 0.5) * (b - a)) / k, z, foot, cap, 0.115);
  }
}

/** slender obelisk on a post of the balustrade */
export function spike(p: Part, x: number, z: number, ry: number) {
  const q = new Part();
  const taper = (y0: number, y1: number, a: number, b: number) => {
    for (let i = 0; i < 4; i++) {
      const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][i];
      const at = (u: number, v: number, y: number): [number, number, number] => [u * c + v * s, y, -u * s + v * c];
      q.quad(STONE, at(-a, a, y0), at(a, a, y0), at(b, b, y1), at(-b, b, y1));
    }
  };
  q.box(STONE, -0.36, 0.36, 20.6, 21.75, -0.36, 0.36, true);
  q.box(STONE, -0.42, 0.42, 21.75, 21.9, -0.42, 0.42, true);
  taper(21.9, 22.05, 0.42, 0.31);
  q.box(STONE, -0.31, 0.31, 22.05, 22.62, -0.31, 0.31, true);
  // small drops hang on the block under the shaft
  for (let i = 0; i < 4; i++) {
    const f = new Part();
    f.prism(STONE, [[-0.13, 22.16], [0.13, 22.16], [0.13, 22.5], [-0.13, 22.5]], 0.31, 0.34);
    for (const s of [-1, 0, 1]) f.box(STONE, s * 0.08 - 0.025, s * 0.08 + 0.025, 22.09, 22.2, 0.31, 0.36);
    q.add(f, 0, 0, 0, (i * Math.PI) / 2);
  }
  q.box(STONE, -0.36, 0.36, 22.62, 22.72, -0.36, 0.36, true);
  taper(22.72, 25.75, 0.23, 0.075);
  taper(25.75, 26.05, 0.075, 0);
  p.add(q, x, 0, z, ry);
}
