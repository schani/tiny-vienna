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
export const ashlar = (q: Part, JOINT: Mat, a: number, b: number, holes: Hole[], y0 = 0.35, y1 = 4.35): void => q.detail(0.08, () => { for (let y = y0; y < y1 + 0.01; y += 0.5) { let x = a; for (const h of holes.filter((h) => h.x > a && h.x < b && y > h.lo - 0.1 && y < h.hi + 0.12)) { if (h.x - h.w / 2 - 0.1 > x) q.box(JOINT, x, h.x - h.w / 2 - 0.1, y - 0.014, y + 0.014, 0, 0.006); x = h.x + h.w / 2 + 0.1; } if (b > x) q.box(JOINT, x, b, y - 0.014, y + 0.014, 0, 0.006); } });
/** flat sign that stands out from the wall */
export const wing = (q: Part, x: number, y0: number, y1: number, out: number, m: Mat, draw: (p: Part, l: number) => void): void => { q.box(m, x - 0.06, x + 0.06, y0, y1, 0.18, 0.18 + out, true); for (const y of [y0 + 0.12, y1 - 0.12]) q.limb(IRON, [x, y, 0], [x, y, 0.2], 0.02, 0.02, 5); q.on([x - 0.065, 0.18], [x - 0.065, 0.18 + out], draw); q.on([x + 0.065, 0.18 + out], [x + 0.065, 0.18], draw); };
