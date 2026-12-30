import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import type { Hole } from './herrengassePieces';
import { IRON } from './ringPieces';

const EPS = 0.03;
export type Ends = { a?: number; b?: number };
/** line of a side with a short piece of its neighbours, so that every moulding closes on the corner; a and b are the turns in degrees */
export const line = (L: number, { a, b }: Ends): Pt2[] => { const r = Math.PI / 180, p: Pt2[] = []; if (a) p.push([-Math.cos(a * r) * EPS, -Math.sin(a * r) * EPS]); p.push([0, 0], [L, 0]); if (b) p.push([L + Math.cos(b * r) * EPS, -Math.sin(b * r) * EPS]); return p; };
/** surround of a window with a thin outer rib */
export const rim = (q: Part, S: Mat, x: number, h: number, lo: number, hi: number, w = 0.2): void => { for (const s of [-1, 1]) { const a = x + s * (h + w / 2); q.box(S, a - w / 2, a + w / 2, lo, hi, 0, 0.08); q.box(S, x + s * (h + w) - 0.03, x + s * (h + w) + 0.03, lo, hi + w, 0, 0.12); } q.box(S, x - h - w, x + h + w, hi, hi + w, 0, 0.08); };
/** plain keystone */
export const stone = (q: Part, S: Mat, x: number, y: number, z = 0.08): void => q.prism(S, [[x - 0.1, y], [x + 0.1, y], [x + 0.15, y + 0.34], [x - 0.15, y + 0.34]], 0, z + 0.08);
/** joints of cut stone between openings */
export const ashlar = (q: Part, JOINT: Mat, a: number, b: number, holes: Hole[], y0 = 0.35, y1 = 4.35, step = 0.5): void => q.detail(0.08, () => { for (let y = y0; y < y1 + 0.01; y += step) { let x = a; for (const h of holes.filter((h) => h.x > a && h.x < b && y > h.lo - 0.1 && y < h.hi + 0.12)) { if (h.x - h.w / 2 - 0.1 > x) q.box(JOINT, x, h.x - h.w / 2 - 0.1, y - 0.014, y + 0.014, 0, 0.006); x = h.x + h.w / 2 + 0.1; } if (b > x) q.box(JOINT, x, b, y - 0.014, y + 0.014, 0, 0.006); } });
/** flat sign that stands out from the wall */
export const wing = (q: Part, x: number, y0: number, y1: number, out: number, m: Mat, draw: (p: Part, l: number) => void): void => { q.box(m, x - 0.06, x + 0.06, y0, y1, 0.18, 0.18 + out, true); for (const y of [y0 + 0.12, y1 - 0.12]) q.limb(IRON, [x, y, 0], [x, y, 0.2], 0.02, 0.02, 5); q.on([x - 0.065, 0.18], [x - 0.065, 0.18 + out], draw); q.on([x + 0.065, 0.18 + out], [x + 0.065, 0.18], draw); };
/** block of stone with a chamfered edge and a rough face; `a`, `b`: it goes on round the corner of the house at its left, right end */
export const boss = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d = 0.09, { a = false, b = false, c = 0.045, seed = 0 }: { a?: boolean; b?: boolean; c?: number; seed?: number } = {}): void => {
  const l = a ? x0 - d : x0 + c, r = b ? x1 + d : x1 - c, u = y0 + c, o = y1 - c, n = Math.max(1, Math.round((r - l) / 0.2)), k = Math.max(1, Math.round((o - u) / 0.17));
  q.quad(m, [x0, y0, 0], [x1, y0, 0], [r, u, d], [l, u, d]); q.quad(m, [l, o, d], [r, o, d], [x1, y1, 0], [x0, y1, 0]); if (!a) q.quad(m, [x0, y0, 0], [l, u, d], [l, o, d], [x0, y1, 0]); if (!b) q.quad(m, [r, u, d], [x1, y0, 0], [x1, y1, 0], [r, o, d]);
  const z = (i: number, j: number): number => { if (i === 0 || j === 0 || i === n || j === k) return d + (i % 2 ? 0.006 : 0); const v = Math.sin((i + seed * 7.3 + x0) * 12.9898 + (j + y0 * 3.1) * 78.233) * 43758.5453; return d + 0.004 + (v - Math.floor(v)) * 0.03; }, p = (i: number, j: number): [number, number, number] => [l + ((r - l) * i) / n, u + ((o - u) * j) / k, z(i, j)];
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) if ((i + j) % 2) { q.tri(m, p(i, j), p(i + 1, j), p(i + 1, j + 1)); q.tri(m, p(i, j), p(i + 1, j + 1), p(i, j + 1)); } else { q.tri(m, p(i, j), p(i + 1, j), p(i, j + 1)); q.tri(m, p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)); }
};
