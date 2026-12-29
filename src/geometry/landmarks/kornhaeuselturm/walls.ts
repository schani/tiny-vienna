import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { shape } from '../../heroes/ringOrnament';

/** Bare plastered walls with their few openings, patches of newer plaster, stubs of old beams. Drawn with x along the wall and +z outwards. */

export const WALL: Mat = '#b9ae94';
export const NEW: Mat = '#d5cfbf';
const WORN: Mat = '#a89c82';
const SASH: Mat = '#e6e3d9';
const BRICK: Mat = '#8d5f4b';

export const hash = (a: number, b: number) => { const s = Math.sin(a * 91.7 + b * 247.3) * 43758.5453; return s - Math.floor(s); };

/** opening: `o` an oval, `s` a slit without glass bars, else a casement window in a patch of newer plaster */
export interface Hole { x: number; y: number; w: number; h: number; kind?: 'o' | 's' | 'a' }

/** stain or patch with an uneven outline */
export function patch(p: Part, m: Mat, x: number, y: number, rx: number, ry: number, seed: number, z = 0.006) {
  const n = 18;
  shape(p, m, Array.from({ length: n }, (_, i): Pt2 => {
    const a = (i / n) * 2 * Math.PI;
    const k = 0.72 + 0.34 * hash(seed, i) + 0.12 * Math.sin(a * 3 + seed);
    return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
  }), z);
}

function oval(p: Part, h: Hole) {
  const [a, b, n] = [h.w / 2, h.h / 2, 24];
  const e = (i: number, k = 1): Pt2 => [h.x + Math.cos((i / n) * 2 * Math.PI) * a * k, h.y + Math.sin((i / n) * 2 * Math.PI) * b * k];
  const box = (i: number): Pt2 => { const [c, s] = [Math.cos((i / n) * 2 * Math.PI), Math.sin((i / n) * 2 * Math.PI)]; const k = 1 / Math.max(Math.abs(c), Math.abs(s)); return [h.x + c * k * a, h.y + s * k * b]; };
  for (let i = 0; i < n; i++) {
    p.quad(WALL, [...e(i), 0], [...box(i), 0], [...box(i + 1), 0], [...e(i + 1), 0]);
    p.curve(() => p.quad(WORN, [...e(i + 1), 0], [...e(i + 1), -0.4], [...e(i), -0.4], [...e(i), 0], 0.8));
    p.quad(SASH, [...e(i, 0.84), -0.27], [...e(i), -0.27], [...e(i + 1), -0.27], [...e(i + 1, 0.84), -0.27]);
  }
  p.box(SASH, h.x - 0.02, h.x + 0.02, h.y - b, h.y + b, -0.3, -0.26);
  p.box(SASH, h.x - a, h.x + a, h.y - 0.02, h.y + 0.02, -0.3, -0.26);
  p.pane({ x: h.x, w: h.w, lo: h.y - b, hi: h.y + b }, -0.3, SASH, 1, 0, 0.01);
}

/** column of a wall between x0 and x1 whose openings lie one above the other */
export function column(p: Part, x0: number, x1: number, y0: number, y1: number, holes: Hole[]) {
  const l = [...holes].sort((a, b) => a.y - b.y);
  let y = y0;
  l.forEach((h, i) => {
    const next = l[i + 1];
    const top = next ? (h.y + h.h / 2 + next.y - next.h / 2) / 2 : y1;
    const w: Win = { x: h.x, w: h.w, lo: h.y - h.h / 2, hi: h.y + h.h / 2, ...(h.kind === 'a' ? { arch: true } : {}) };
    p.wall(WALL, x0, x1, y, top, [w], 0, h.kind === 's' ? 0.5 : 0.4);
    y = top;
    if (h.kind === 'o') return oval(p, h);
    if (h.kind === 's') {
      p.box('#2f2c28', h.x - h.w / 2, h.x + h.w / 2, w.lo, w.hi, -0.5, -0.45);
      p.box(WORN, h.x - h.w / 2 - 0.05, h.x + h.w / 2 + 0.05, w.lo - 0.06, w.lo, -0.1, 0.03, true);
      return;
    }
    p.pane(w, -0.2, SASH, h.w > 0.7 ? 2 : 1, h.h > 1.2 ? 2 : 0, 0.07);
    p.box(SASH, h.x - h.w / 2 - 0.05, h.x + h.w / 2 + 0.05, w.lo - 0.05, w.lo, -0.2, 0.05, true);
    // frame of newer plaster round it, laid as four strips with uneven outer edges
    const [a, b] = [h.w / 2, h.h / 2];
    const d = (k: number) => 0.12 + 0.16 * hash(h.x * 3 + k, h.y);
    shape(p, NEW, [[h.x - a, h.y - b], [h.x - a, h.y + b], [h.x - a - d(1), h.y + b + d(2)], [h.x - a - d(3), h.y], [h.x - a - d(4), h.y - b - d(5)]], 0.008);
    shape(p, NEW, [[h.x + a, h.y - b], [h.x + a + d(6), h.y - b - d(7)], [h.x + a + d(8), h.y], [h.x + a + d(9), h.y + b + d(10)], [h.x + a, h.y + b]], 0.008);
    shape(p, NEW, [[h.x - a, h.y + b], [h.x + a, h.y + b], [h.x + a + d(9), h.y + b + d(10)], [h.x, h.y + b + d(11)], [h.x - a - d(1), h.y + b + d(2)]], 0.008);
    shape(p, NEW, [[h.x - a, h.y - b], [h.x - a - d(4), h.y - b - d(5)], [h.x, h.y - b - d(12) * 1.3], [h.x + a + d(6), h.y - b - d(7)], [h.x + a, h.y - b]], 0.008);
  });
  if (!l.length) p.wall(WALL, x0, x1, y0, y1);
}

/** brick laid in courses on a sloping pier: outline [out, y] of its side, w wide round x */
export function buttress(p: Part, x: number, w: number, side: Pt2[]) {
  const at = (y: number) => { for (let i = 0; i + 1 < side.length; i++) { const [a, b] = [side[i], side[i + 1]]; if (y >= a[1] - 1e-6 && y <= b[1] + 1e-6) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1] || 1); } return side[side.length - 1][0]; };
  const [y0, y1] = [side[0][1], side[side.length - 1][1]];
  const H = 0.082;
  const n = Math.round((y1 - y0) / H);
  const TONES: Mat[] = ['#866352', '#785a4c', '#8f6d5b', '#6f594e', '#9a7f6c', '#7f6b5f'];
  // mortar behind, bricks in front
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + i * H, y0 + (i + 1) * H];
    const [u, v] = [at(a), at(b)];
    p.quad('#8f8375', [x - w / 2, a, u], [x + w / 2, a, u], [x + w / 2, b, v], [x - w / 2, b, v]);
    p.quad('#8f8375', [x + w / 2, a, u], [x + w / 2, a, 0], [x + w / 2, b, 0], [x + w / 2, b, v]);
    p.quad('#8f8375', [x - w / 2, a, 0], [x - w / 2, a, u], [x - w / 2, b, v], [x - w / 2, b, 0]);
    p.detail(0.07, () => {
      const lay = (from: number, to: number, put: (s: number, e: number, m: Mat) => void) => {
        for (let s = from - (i % 2 ? 0.13 : 0), k = 0; s < to - 0.02; s += 0.26, k++) put(Math.max(from, s) + 0.005, Math.min(to, s + 0.25), TONES[Math.floor(hash(i * 3.1 + from, k + w) * 6)]);
      };
      const d = 0.008;
      lay(-w / 2, w / 2, (s, e, m) => p.quad(m, [x + s, a + 0.006, u + d], [x + e, a + 0.006, u + d], [x + e, b - 0.006, v + d], [x + s, b - 0.006, v + d]));
      lay(0, (u + v) / 2, (s, e, m) => {
        p.quad(m, [x + w / 2 + d, a + 0.006, e], [x + w / 2 + d, a + 0.006, s], [x + w / 2 + d, b - 0.006, s], [x + w / 2 + d, b - 0.006, e]);
        p.quad(m, [x - w / 2 - d, a + 0.006, s], [x - w / 2 - d, a + 0.006, e], [x - w / 2 - d, b - 0.006, e], [x - w / 2 - d, b - 0.006, s]);
      });
    });
  }
  const o = at(y1);
  p.box(BRICK, x - w / 2 - 0.05, x + w / 2 + 0.05, y1, y1 + 0.09, 0, o + 0.06, true);
}

/** stub of a sawn-off beam in its little hood of tin */
export function stub(p: Part, x: number, y: number, w = 0.2) {
  p.box('#6e6455', x - w / 2, x + w / 2, y - 0.2, y + 0.05, 0, 0.26, true);
  p.quad('#a29c8e', [x - w / 2 - 0.03, y + 0.05, 0.31], [x + w / 2 + 0.03, y + 0.05, 0.31], [x + w / 2 + 0.03, y + 0.13, 0], [x - w / 2 - 0.03, y + 0.13, 0]);
  p.box('#a29c8e', x - w / 2 - 0.03, x + w / 2 + 0.03, y + 0.03, y + 0.052, 0, 0.31, true);
}
/** corrugated sheet facing +z, ribs lying */
export function ribs(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number) {
  const n = Math.round((y1 - y0) / 0.075);
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n];
    const c = (a + b) / 2;
    const q = (x: number, y: number, d: number): V3 => [x, y, z + d];
    p.quad(m, q(x0, a, 0), q(x1, a, 0), q(x1, c, 0.035), q(x0, c, 0.035), 0.88);
    p.quad(m, q(x0, c, 0.035), q(x1, c, 0.035), q(x1, b, 0), q(x0, b, 0), 1.04);
  }
}
