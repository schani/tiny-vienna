import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import type { Win } from './biberWall';
import { letters } from './herrengassePieces';
import { ajar, field, flush, frame, joints, ledge } from './naglerKit';
import { house, type Bay } from './viertelKit';

/** Naglergasse 28 / Heidenschuß 1: small corner house, yellow between pale coursed strips, dark barred windows in moulded pale frames with a key stone, wide shop windows of brown metal under a little roof. After a photograph of the corner; the short sides round to the Naglergasse continued without one. See photos.md. */

const Y: Mat = '#ccb27a', P: Mat = '#cbc2ab', P2: Mat = '#b5ab94', PJ: Mat = '#9a917d', G: Mat = '#c5beb0', LEAD: Mat = 'metal#55524c', SASH: Mat = 'sash#3b312e', BROWN: Mat = 'metal#3e2b26', S: Pt2[] = [[4.45, 6.75], [8.0, 9.85], [11.1, 12.55]];
/** cap over a window: key stone, shoulders, ledge that steps forward */
const cap = (q: Part, x: number, h: number, y: number): void => { q.box(P, x - h - 0.16, x + h + 0.16, y, y + 0.34, 0, 0.045); q.prism(P2, [[x - 0.09, y - 0.03], [x + 0.09, y - 0.03], [x + 0.16, y + 0.34], [x - 0.16, y + 0.34]], 0.04, 0.12); for (const s of [-1, 1]) q.prism(P2, s < 0 ? [[x - h - 0.12, y + 0.05], [x - h + 0.05, y + 0.05], [x - h + 0.16, y + 0.34], [x - h - 0.12, y + 0.34]] : [[x + h - 0.05, y + 0.05], [x + h + 0.12, y + 0.05], [x + h + 0.12, y + 0.34], [x + h - 0.16, y + 0.34]], 0.04, 0.08); q.run([[x - h - 0.16, 0], [x - h - 0.16, 0.02], [x + h + 0.16, 0.02], [x + h + 0.16, 0]], [[0, y + 0.34], [0.05, y + 0.36], [0.12, y + 0.44], [0.14, y + 0.5]], P); q.box(LEAD, x - h - 0.31, x + h + 0.31, y + 0.5, y + 0.525, 0, 0.18, true); };
interface Face { X: number[]; strips: Pt2[]; name?: number; k: number }
const face = ({ X, strips, name, k }: Face) => (q: Part, L: number): void => {
  const cut = [3.85, 7.4, 10.6, 14.0], h = 0.54; S.forEach(([lo, hi], i) => { const v = X.map((x): Win => ({ x, w: 2 * h, lo, hi })); q.wall(Y, 0, L, cut[i], cut[i + 1], v, 0, 0.12); v.forEach((o, n) => { flush(q, o, SASH, i * 4 + n + k, i ? 3 : 2, -0.08); frame(q, P, o.x, h, lo, hi, 0.15, 0.04); q.detail(0.03, () => { for (const s of [-1, 1]) q.box(P2, o.x + s * (h + 0.13) - 0.015, o.x + s * (h + 0.13) + 0.015, lo, hi, 0.04, 0.06); }); if (i < 2) cap(q, o.x, h, hi); else q.box(P, o.x - h - 0.2, o.x + h + 0.2, hi + 0.15, hi + 0.24, 0, 0.08, true);
    if (i) { ledge(q, P, LEAD, o.x, h + 0.26, lo, 0.14); const y0 = i === 1 ? 7.3 : 10.4, y1 = lo - 0.2; q.box(P, o.x - h - 0.12, o.x + h + 0.12, y0, y1, 0, 0.03); field(q, G, P2, o.x, h - 0.05, y0 + 0.07, y1 - 0.07, 0.03); } }); }); if (name !== undefined) ajar(q, { x: X[X.length - 1], w: 2 * h, lo: S[2][0], hi: S[2][1] }, 'sash#a39c90', -1, 0.8, 3);
  for (const [a, b] of strips) { q.box(P, a, b, 4.1, 13.6, 0, 0.05, true); joints(q, PJ, a, b, 4.5, 13.5, 0.33, 0, [], 0.05); }
  // thin bands between the storeys, ledge over the shop, eave
  for (const y of [7.24, 10.36]) { const cutx = [0, ...X.flatMap((x) => [x - h - 0.3, x + h + 0.3]), L]; for (let n = 0; n < cutx.length; n += 2) if (cutx[n + 1] - cutx[n] > 0.05) q.box(P, cutx[n], cutx[n + 1], y, y + 0.1, 0, 0.065, true); }
  const e: Pt2[] = [[0, 0], [L, 0]]; q.run(e, [[0, 3.72], [0.04, 3.74], [0.05, 3.86], [0.13, 3.93], [0.14, 4.02], [0.2, 4.08], [0.21, 4.18]], G); q.run(e, [[0.23, 4.17], [0.23, 4.2], [0, 4.3]], LEAD); q.run(e, [[0, 13.35], [0.04, 13.37], [0.05, 13.5]], P); q.run(e, [[0, 13.75], [0.06, 13.77], [0.08, 13.9], [0.24, 14.02], [0.36, 14.1], [0.38, 14.24]], P); q.run(e, [[0.41, 14.23], [0.42, 14.3], [0, 14.5]], LEAD);
  if (name !== undefined) letters(q, BROWN, 'GOLDEXPERTE', name, 3.3, 0.46, 0.02, 4.4, 0.07, false);
};
/** brown frame that stands out before the wall, with its little roof in panels */
const box = (q: Part, a: number, b: number, lo: number, hi: number): void => { const z = 0.16; q.box(G, a - 0.05, b + 0.05, -0.9, lo - 0.1, -0.2, 0.021); for (const [c, d, e, f] of [[a - 0.09, a, lo - 0.1, hi], [b, b + 0.09, lo - 0.1, hi], [a, b, lo - 0.1, lo], [a, b, hi - 0.05, hi + 0.04]]) q.box(BROWN, c, d, e, f, -0.15, z, true); q.quad(BROWN, [a - 0.12, hi + 0.04, 0.3], [b + 0.12, hi + 0.04, 0.3], [b + 0.12, hi + 0.22, 0], [a - 0.12, hi + 0.22, 0]); q.quad('metal#2c1e1b', [b + 0.12, hi + 0.03, 0.3], [a - 0.12, hi + 0.03, 0.3], [a - 0.12, hi + 0.03, 0], [b + 0.12, hi + 0.03, 0]); for (const s of [0, 1]) { const x = s ? b + 0.12 : a - 0.12; q.tri(BROWN, ...((s ? [[x, hi + 0.03, 0.3], [x, hi + 0.03, 0], [x, hi + 0.22, 0]] : [[x, hi + 0.03, 0], [x, hi + 0.03, 0.3], [x, hi + 0.22, 0]]) as [[number, number, number], [number, number, number], [number, number, number]])); } q.detail(0.03, () => { const n = Math.round((b - a) / 0.55); for (let k = 0; k <= n; k++) { const x = a - 0.12 + ((b - a + 0.24) * k) / n; q.limb('metal#4c3631', [x, hi + 0.05, 0.3], [x, hi + 0.225, 0.01], 0.012, 0.012, 4); } }); };
const pane = (a: number, b: number, lo: number, hi: number, unit: Pt2, n: number, doors: number[] = [], z = 0.02): Bay => ({ x: (a + b) / 2, w: b - a, lo, hi, kind: 'jewelry', m: BROWN, n, doors, unit, z }) as Bay;
export const Nagler28 = house({
  key: 'nagler28', house: 'context-574', photos: ['commons:ViennaNaglergasse28.JPG', 'commons:Ecke Naglergasse Am Hof.JPG'], top: 14.45, foot: 3.85, wall: Y, trim: P, base: G, sashes: SASH, rows: [], members: [], ground: { foot: [0.5, 0.02, '#b4ac9d'] },
  sides: [
    { edges: [6], L: 9.29, x: [], bays: [pane(0.9, 3.3, 0.75, 2.6, [0.8, 8.4], 2), pane(3.55, 4.6, 0.03, 2.6, [0.8, 8.4], 1, [0], -0.4), pane(4.85, 8.25, 0.75, 2.6, [0.8, 8.4], 2)], draw: (q, l) => { face({ X: [1.45, 3.55, 5.65, 7.6], strips: [[0, 0.6], [l - 0.85, l]], name: 4.6, k: 1 })(q, l); box(q, 0.9, 3.3, 0.75, 2.6); box(q, 4.85, 8.25, 0.75, 2.6); q.box(BROWN, 3.45, 4.7, 2.6, 2.75, -0.1, 0.1, true); } },
    { edges: [0], L: 7.05, x: [], bays: [pane(1.5, 5.2, 0.75, 2.6, [1.4, 5.3], 3)], draw: (q, l) => { face({ X: [1.85, 4.3], strips: [[0, 0.75], [5.35, 5.95]], name: 3.3, k: 5 })(q, l); box(q, 1.5, 5.2, 0.75, 2.6); q.box('#3f3b37', 2.9, 3.5, 0.2, 0.42, 0.02, 0.03); } },
    { edges: [1], L: 3.16, x: [], draw: face({ X: [1.6], strips: [], k: 2 }) }, { edges: [2], L: 2.42, x: [], draw: face({ X: [], strips: [[1.65, 2.42]], k: 0 }) }, { edges: [3], L: 5.87, x: [], bays: [pane(1.2, 2.2, 0.8, 2.6, [1, 5], 1), pane(3.6, 4.6, 0.03, 2.6, [1, 5], 1, [0], -0.3)], draw: face({ X: [1.7, 4.1], strips: [[0, 0.75], [5.2, 5.87]], k: 3 }) },
  ],
});
