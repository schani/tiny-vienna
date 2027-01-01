import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { along } from '../parlament/order';

/**
 * Members of the old Stock Exchange (Theophil Hansen, 1874–1877): plaster in brick red between white stone, balusters of terracotta.
 * Heights were measured in Commons "Börse Wien 02", with the scale of its columns' distances and the edges of the city's roof model.
 */

export const STONE = '#e5dfd2';
export const MARBLE = '#dedbd4';
export const CHALK = '#eeebe5';
export const SHAFT = '#dcd7cc';
export const CARVED = '#d9d1bf';
export const RED = '#c97a59';
export const SEAM = '#b5654a';
export const TERRA = '#c27a5c';
export const GRANITE = 'granite#cbbfa9';
export const WOOD = '#7d4526';
export const PALE = '#d5d9d8';
export const GLASS = '#41505a';
export const SHEET = 'seam#6f7772';
export const COPPER = 'seam#9dbfa9';
export const DARK = '#3c4140';
export const IRON = '#2c3031';

/** levels of the storeys, metres over the street */
export const L = { foot: -2.2, granite: 1.45, plinth: 1.8, sill: 2.88, arch: 6.72, beam: 9.15, frieze: 9.85, ledge: 10.6, floor: 11.25, rail: 12.4, spring: 17.08, cap: 19.82, dentil: 20.66, roof: 21.7, base: 22.55, attic: 25.28, coping: 25.5, top: 26.65 };

export const rnd = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

const kept = new Map<string, Part>();
/** draws a repeated member once */
export function once(key: string, draw: (p: Part) => void): Part {
  let p = kept.get(key);
  if (!p) { kept.set(key, (p = new Part())); draw(p); }
  return p;
}

/** wall of red plaster; the bricks are only hinted at by faint courses */
export function red(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[] = [], z = 0, depth = 0.34) {
  // windows that stand over each other each need a stretch of wall of their own
  const rows = [...new Set(wins.map((w) => w.lo))].sort((a, b) => a - b).map((lo) => wins.filter((w) => w.lo === lo));
  let from = y0;
  rows.forEach((row, i) => {
    const to = i + 1 < rows.length ? (row[0].hi + rows[i + 1][0].lo) / 2 : y1;
    p.wall(RED, x0, x1, from, to, row, z, depth);
    from = to;
  });
  if (!rows.length) p.wall(RED, x0, x1, y0, y1, [], z, depth);
  p.detail(0.03, () => {
    for (let y = y0 + 0.52, i = 0; y < y1 - 0.2; y += 0.52, i++) {
      let x = x0;
      for (const o of [...wins.filter((w) => w.lo - 0.5 < y && w.hi + 0.9 > y).sort((a, b) => a.x - b.x), null]) {
        const e = o ? o.x - o.w / 2 - 0.4 : x1;
        if (e - x > 0.2) p.flat(SEAM, x, e, y - 0.012, y + 0.012, z + 0.006, 0.96 + 0.08 * rnd(i, x));
        // scratched diamonds, a little lighter or darker than their ground
        for (let u = x + 0.35 + 0.6 * rnd(y, x); u < e - 0.3; u += 0.9 + 0.9 * rnd(u, y)) {
          const [h, w] = [0.2, 0.2];
          p.quad(rnd(u, i) < 0.5 ? '#c1704f' : '#d08465', [u, y - 0.26 - h, z + 0.005], [u + w, y - 0.26, z + 0.005], [u, y - 0.26 + h, z + 0.005], [u - w, y - 0.26, z + 0.005]);
        }
        if (o) x = o.x + o.w / 2 + 0.4;
      }
    }
  });
}

/** corner stones, long and short in turn, round a corner at x: s = 1 runs to the right */
export function quoins(p: Part, x: number, s: 1 | -1, y0: number, y1: number, z = 0) {
  const n = Math.max(2, Math.round((y1 - y0) / 0.4));
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const w = (i % 2 ? 0.52 : 0.8) + 0.02 * rnd(i, x);
    p.box(STONE, s > 0 ? x : x - w, s > 0 ? x + w : x, y0 + i * h + 0.012, y0 + (i + 1) * h - 0.012, z, z + 0.05, false, 0.97 + 0.06 * rnd(i, y0));
  }
}

/** granite foot, white band and the ledge under the windows of the ground floor; balusters stand below each window */
export function foot(p: Part, x0: number, x1: number, wins: number[] = [], z = 0, ends: [number, number] = [0, 0]) {
  const l = x1 - x0;
  if (l < 0.05) return;
  const n = Math.max(1, Math.round(l / 1.35));
  p.flat('#a89d89', x0, x1, L.foot, L.granite, z + 0.2);
  for (let r = 0; r < 4; r++) for (let i = 0; i <= (r % 2 ? n : n - 1); i++) {
    const [a, b] = [Math.max(x0, x0 + ((i - (r % 2) / 2) * l) / n), Math.min(x1, x0 + ((i + 1 - (r % 2) / 2) * l) / n)];
    p.box(GRANITE, a + 0.012, b - 0.012, L.granite - (r + 1) * 0.56 + 0.012, L.granite - r * 0.56 - 0.012, z + 0.18, z + 0.25, false, 0.94 + 0.1 * rnd(i + r * 7, x0));
  }
  p.run([[x0, z], [x1, z]], [[0.28, L.granite], [0.3, L.granite + 0.06], [0.3, L.granite + 0.2], [0.22, L.granite + 0.27], [0.18, L.plinth], [0.14, L.plinth + 0.02]], STONE);
  // field between plinth and ledge, open where the balusters stand
  const w = 1.34;
  // round the outer corners
  for (const [e, at, s] of [[ends[0], x0, -1], [ends[1], x1, 1]]) {
    if (!e) continue;
    const [u, v] = s < 0 ? [at - 0.25, at] : [at, at + 0.25];
    p.flat('#a89d89', u, v, L.foot, L.granite, z + 0.2);
    for (let r = 0; r < 4; r++) p.box(GRANITE, s < 0 ? at - 0.24 : at + 0.012, s < 0 ? at - 0.012 : at + 0.24, L.granite - (r + 1) * 0.56 + 0.012, L.granite - r * 0.56 - 0.012, z + 0.18, z + 0.25);
    p.flat(STONE, s < 0 ? at - 0.14 : at, s < 0 ? at : at + 0.14, L.plinth, L.sill - 0.2, z + 0.14);
    const c: Pt2[] = s < 0 ? [[at, z - 0.3], [at, z], [at + 0.001, z]] : [[at - 0.001, z], [at, z], [at, z - 0.3]];
    p.run(c, [[0.28, L.granite], [0.3, L.granite + 0.06], [0.3, L.granite + 0.2], [0.22, L.granite + 0.27], [0.18, L.plinth], [0.14, L.plinth + 0.02]], STONE);
    p.run(c, [[0.14, L.sill - 0.2], [0.2, L.sill - 0.16], [0.26, L.sill - 0.1], [0.26, L.sill - 0.02], [0, L.sill]], STONE);
  }
  let x = x0;
  for (const c of [...wins].sort((a, b) => a - b)) {
    p.flat(STONE, x, c - w / 2, L.plinth, L.sill - 0.2, z + 0.14);
    p.flat('#cfc8ba', c - w / 2, c + w / 2, L.plinth, L.sill - 0.2, z + 0.0);
    for (const s of [-1, 1]) p.quad(STONE, ...((s < 0 ? [[c - w / 2, L.plinth, z + 0.14], [c - w / 2, L.plinth, z], [c - w / 2, L.sill - 0.2, z], [c - w / 2, L.sill - 0.2, z + 0.14]] : [[c + w / 2, L.plinth, z], [c + w / 2, L.plinth, z + 0.14], [c + w / 2, L.sill - 0.2, z + 0.14], [c + w / 2, L.sill - 0.2, z]]) as [V3, V3, V3, V3]), 0.8);
    for (let i = 0; i < 5; i++) vase(p, STONE, c + (i - 2) * 0.25, z + 0.12, L.plinth, L.sill - 0.2, 0.095);
    x = c + w / 2;
  }
  p.flat(STONE, x, x1, L.plinth, L.sill - 0.2, z + 0.14);
  p.run([[x0, z], [x1, z]], [[0.14, L.sill - 0.2], [0.2, L.sill - 0.16], [0.26, L.sill - 0.1], [0.26, L.sill - 0.02], [0, L.sill]], STONE);
}

/** baluster seen from the front only */
export function vase(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, n = 4) {
  const h = y1 - y0;
  const rows: Pt2[] = [[r * 0.8, 0], [r * 0.55, 0.1], [r, 0.33], [r * 0.42, 0.8], [r * 0.8, 1]];
  p.detail(0.16, () => p.curve(() => {
    const at = (i: number, [q, t]: Pt2): V3 => { const a = -1.75 + (3.5 * i) / n; return [x + Math.sin(a) * q, y0 + t * h, z + Math.cos(a) * q]; };
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) p.quad(m, at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1]));
  }));
}

/** terracotta balusters between stone piers on a path; `piers` are the places along each stretch */
export function parapet(p: Part, path: Pt2[], y0: number, y1: number, step = 5.35, start = 0) {
  along(p, path, (q, l) => {
    const n = Math.max(1, Math.round((l - 2 * start) / step));
    const at = [0.45, ...Array.from({ length: n + 1 }, (_, i) => start + (i * (l - 2 * start)) / n).filter((x) => x > 1.6 && x < l - 1.6), l - 0.45];
    q.box(MARBLE, 0, l, y0, y0 + 0.2, -0.42, 0, true);
    q.box(MARBLE, 0, l, y1 - 0.2, y1 - 0.08, -0.4, -0.02, true);
    q.box(MARBLE, 0, l, y1 - 0.08, y1, -0.46, 0.04, true);
    for (const x of at) {
      q.box(MARBLE, x - 0.45, x + 0.45, y0, y1 - 0.08, -0.46, 0.04, true);
      q.box(MARBLE, x - 0.5, x + 0.5, y1 - 0.1, y1 + 0.05, -0.5, 0.09, true);
    }
    for (let i = 0; i + 1 < at.length; i++) {
      const [a, b] = [at[i] + 0.45, at[i + 1] - 0.45];
      const k = Math.max(1, Math.round((b - a) / 2.3));
      for (let j = 0; j < k; j++) {
        const [u, v] = [a + ((b - a) * j) / k + (j ? 0.26 : 0), a + ((b - a) * (j + 1)) / k - (j < k - 1 ? 0.26 : 0)];
        if (j) q.box('#c9beac', u - 0.52, u, y0 + 0.2, y1 - 0.2, -0.36, -0.06, true);
        const c = Math.max(1, Math.round((v - u) / 0.27));
        for (let e = 0; e < c; e++) vase(q, rnd(e + j * 9, i + l) < 0.22 ? '#d39c80' : TERRA, u + ((e + 0.5) * (v - u)) / c, -0.21, y0 + 0.2, y1 - 0.2, 0.1, 3);
        // their far side, seen from the roof
        for (let e = 0; e < c; e++) { const x = u + ((e + 0.5) * (v - u)) / c; q.detail(0.16, () => q.quad(TERRA, [x + 0.075, y0 + 0.2, -0.22], [x - 0.075, y0 + 0.2, -0.22], [x - 0.075, y1 - 0.2, -0.22], [x + 0.075, y1 - 0.2, -0.22], 0.9)); }
      }
    }
  });
}

// ---------------------------------------------------------------- windows

/** brown casements: two leaves under a fixed light */
export function casement(p: Part, o: Win, z: number) {
  const y = o.lo + (o.hi - o.lo) * 0.56;
  p.pane(o, z, WOOD, 1, 1, 0.09, GLASS);
  p.detail(0.09, () => {
    p.box(WOOD, o.x - o.w / 2, o.x + o.w / 2, y - 0.055, y + 0.055, z, z + 0.09);
    p.box(WOOD, o.x - 0.05, o.x + 0.05, o.lo + 0.05, o.hi - 0.05, z, z + 0.075);
    p.ball('metal#b9964f', [o.x, o.lo + 0.9, z + 0.1], 0.03, 4);
  });
}

/** window of the ground floor: moulded frame, straight hood on two scrolls */
export const GROUND = { w: 1.2, lo: L.sill, hi: 5.5 };
export function groundWindow(p: Part, x: number) {
  p.add(once('ground', (q) => {
    const o = { x: 0, ...GROUND };
    q.surround(STONE, o, 0, 0.27, 0.1, 0);
    // tall frieze between the frame and the hood
    q.box(STONE, -0.87, 0.87, o.hi + 0.27, o.hi + 0.72, 0, 0.07);
    for (const s of [-1, 1] as const) scroll(q, STONE, s * 1.02, o.hi - 0.22, o.hi + 0.72, 0, 0.3, 0.24);
    q.box(STONE, -1.02, 1.02, o.hi + 0.72, o.hi + 0.8, 0, 0.16);
    q.hood(STONE, 0, 1.24, o.hi + 0.8, 0, 0, 0.42);
  }), x, 0, 0);
  casement(p, { x, ...GROUND }, -0.3);
}

/** small light of a mezzanine in a plain frame */
export const mezz = (x: number, lo: number, hi: number, w = 0.96): Win => ({ x, w, lo, hi });
export function mezzWindow(p: Part, o: Win) {
  p.surround(STONE, o, 0, 0.23, 0.08, 0.2);
  p.pane(o, -0.3, WOOD, 2, 1, 0.08, GLASS);
}

/** round-headed window between small Ionic pilasters under a gable, on a row of balusters */
export const AEDICULE: Win = { x: 0, w: 1.3, lo: L.rail, hi: 15.4, arch: true };
export function aedicule(p: Part, x: number) {
  p.add(once('aedicule', (q) => {
    const o = AEDICULE;
    const top = o.hi - o.w / 2;
    q.wall(STONE, -0.96, 0.96, L.rail, 15.7, [o], 0.05, 0.2);
    for (const s of [-1, 1] as const) {
      const c = s * 1.16;
      q.box(STONE, c - 0.32, c + 0.32, L.floor, L.rail - 0.12, 0, 0.36);
      q.box(STONE, c - 0.25, c + 0.25, L.rail, L.rail + 0.12, 0, 0.29);
      q.box(STONE, c - 0.22, c + 0.22, L.rail + 0.12, L.rail + 0.2, 0, 0.27);
      q.box(STONE, c - 0.2, c + 0.2, L.rail + 0.2, 15.42, 0, 0.24);
      for (const e of [-1, 0, 1]) q.flat('#c5beb0', c + e * 0.11 - 0.022, c + e * 0.11 + 0.022, L.rail + 0.35, 15.3, 0.244);
      // cushion with two scrolls
      q.box(STONE, c - 0.24, c + 0.24, 15.42, 15.5, 0, 0.27);
      for (const e of [-1, 1]) { q.arc(STONE, c + e * 0.2, 15.52, 0, 0.1, 0.05, 0.31, 0, Math.PI * 2, 8); q.arc('#c9c1b1', c + e * 0.2, 15.52, 0.035, 0.06, 0.31, 0.318, 0, Math.PI * 2, 6); }
      q.box(STONE, c - 0.29, c + 0.29, 15.6, 15.7, 0, 0.32);
      // impost of the arch
      q.box(STONE, s > 0 ? o.w / 2 : -0.96, s > 0 ? 0.96 : -o.w / 2, top - 0.1, top + 0.02, 0, 0.12);
    }
    q.arc(STONE, 0, top, 0.65, 0.78, 0, 0.09);
    q.arc(STONE, 0, top, 0.78, 0.86, 0, 0.13);
    scroll(q, STONE, 0, o.hi - 0.04, 15.7, 0, 0.24, 0.2);
    // beam and gable
    q.box(STONE, -1.42, 1.42, 15.7, 15.9, 0, 0.27);
    q.box(STONE, -1.4, 1.4, 15.9, 16.25, 0, 0.24);
    q.dentils(STONE, -1.42, 1.42, 16.25, 16.33, 0, 0.36, 0.16);
    q.hood(STONE, 0, 1.6, 16.33, 0, 1, 0.52, 0.42);
    // balusters under the sill
    q.box(STONE, -1.5, 1.5, L.rail - 0.12, L.rail, 0, 0.42);
    q.flat('#bdb5a6', -0.84, 0.84, L.floor, L.rail - 0.12, 0.02);
    for (let i = 0; i < 6; i++) vase(q, STONE, (i - 2.5) * 0.27, 0.2, L.floor + 0.06, L.rail - 0.12, 0.1);
  }), x, 0, 0);
  p.pane({ ...AEDICULE, x }, -0.3, WOOD, 2, 2, 0.085, GLASS);
}

/** relief with a closed ground; cells for which `skip` holds are left out (openings below an arch) */
export function embossed(p: Part, m: Mat, w: number, h: number, nx: number, ny: number, f: (x: number, y: number) => number, skip?: (x: number, y: number) => boolean) {
  const at = (i: number, j: number): V3 => { const [x, y] = [((i / nx) - 0.5) * w, (j / ny) * h]; return [x, y, i && j && i < nx && j < ny ? f(x, y) : 0]; };
  p.curve(() => {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      if (q.every((v) => !v[2]) && skip) continue;
      if (skip && q.some((v) => skip(v[0], v[1]))) continue;
      p.quad(m, q[0], q[1], q[2], q[3]);
    }
  });
}
