import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { downpipe } from './biberKoelln';
import type { Win } from './biberWall';
import { letters, type Hole } from './herrengassePieces';
import { ajar, flush, frame, joints, ledge, number } from './naglerKit';
import { house, pipe, type Bay } from './viertelKit';

/** Naglergasse 25 (about 1830): grey coursed lower half with six white barred windows, pale plaster above with grey gables on consoles, old shop front of dark red wood with gilt letters. After photographs. See photos.md. */

const G: Mat = '#a2a3a3', GJ: Mat = '#7d7e7e', G2: Mat = '#8f9090', W: Mat = '#cdc8bc', H: Mat = '#8d8b85', LEAD: Mat = 'metal#66696b', SASH: Mat = 'sash#deddd6', RED: Mat = 'sash#3f1d1d', RED2: Mat = 'sash#4c2524', RED3: Mat = 'sash#2f1516', GILT: Mat = 'brass#b59a5a', PLINTH: Mat = '#8c7a72';
const L = 13.54, X = [1.55, 3.6, 5.66, 7.72, 9.78, 11.84], S: Pt2[] = [[4.75, 6.75], [8.6, 10.45], [12.2, 13.85], [15.2, 16.3]];
const PANES: Array<[number, number, number, number[]]> = [[2.15, 1.55, 0.95, []], [3.72, 1.0, 0.95, []], [5.1, 1.3, 0, [0]], [6.5, 1.0, 0.95, []], [7.85, 1.2, 0, [0]], [9.25, 1.0, 0.95, []]];
const BAYS: Bay[] = PANES.map(([x, w, lo, doors]): Bay => ({ x, w, hi: 3.1, lo, kind: 'home', m: RED, n: 1, doors, z: -0.1, unit: [1.3, 9.8] })), DOOR = { x: 12.1, w: 1.2, lo: -0.6, hi: 3.0, as: 'door', m: 'sash#2a231e', arch: true, deep: 0.35, ring: 0 } as Hole;
const street = (q: Part): void => {
  const cut = [4.2, 7.55, 11.3, 14.6, 17.3], rows = S.map(([lo, hi], i) => X.map((x): Win => ({ x, w: i ? 1.0 : 1.08, lo, hi }))); rows.forEach((v, i) => { q.wall(i ? W : G, 0, L, cut[i], cut[i + 1], v, 0, 0.12); v.forEach((o, k) => flush(q, o, SASH, i * 5 + k, i < 2 ? 3 : 2)); }); ajar(q, rows[1][0], SASH, -1, 0.6, 3); ajar(q, rows[1][0], SASH, 1, 0.72, 3); ajar(q, rows[1][3], SASH, 1, 0.8, 3); ajar(q, rows[1][5], SASH, -1, 0.66, 3); ajar(q, rows[2][4], SASH, 1, 0.5);
  joints(q, GJ, 0, L, 4.5, 7.3, 0.31, 0, rows[0].map((o) => ({ ...o, w: o.w + 0.36, lo: o.lo - 0.2, hi: o.hi + 0.2 })));
  rows[0].forEach((o) => { frame(q, G2, o.x, 0.54, o.lo, o.hi, 0.14, 0.02); q.box(G2, o.x - 0.72, o.x + 0.72, o.lo - 0.16, o.lo - 0.01, -0.12, 0.09, true); });
  q.run([[0, 0], [L, 0]], [[0, 7.42], [0.05, 7.44], [0.06, 7.58], [0.14, 7.66], [0.17, 7.78]], G2); q.run([[0, 0], [L, 0]], [[0.19, 7.77], [0.19, 7.8], [0, 7.88]], LEAD);
  X.forEach((x, k) => {
    const h = 0.5; for (const [i, o] of [rows[1][k], rows[2][k]].entries()) { frame(q, W, x, h, o.lo, o.hi, 0.12, 0.025); q.box(H, x - h - 0.16, x + h + 0.16, o.lo - 0.12, o.lo - 0.02, -0.12, 0.14, true); q.box(LEAD, x - h - 0.18, x + h + 0.18, o.lo - 0.02, o.lo, -0.12, 0.16, true); for (const s of [-1, 1]) bracket(q, H, x + s * (h + 0.05), o.lo - 0.38, o.lo - 0.12, 0, 0.11, 0.13);
      const y = o.hi + 0.42; for (const s of [-1, 1]) bracket(q, H, x + s * (h + 0.1), o.hi - 0.02, y, 0, 0.19, 0.13); q.box(H, x - h - 0.02, x + h + 0.02, o.hi + 0.13, y, 0, 0.035); q.box(H, x - h - 0.22, x + h + 0.22, y, y + 0.1, 0, 0.26, true); q.box(LEAD, x - h - 0.23, x + h + 0.23, y + 0.1, y + 0.12, 0, 0.28, true);
      if (!i) { const e = h + 0.24, r = 0.4, z = 0.27; q.prism(H, [[x - e + 0.16, y + 0.12], [x + e - 0.16, y + 0.12], [x, y + r]], 0, 0.1); for (const s of [-1, 1]) { const p: Pt2[] = [[x + s * e, y + 0.12], [x, y + r], [x, y + r + 0.1], [x + s * e, y + 0.2]]; q.prism(H, s < 0 ? p : [...p].reverse(), 0, z); const [a, b] = s < 0 ? [[x - e, y + 0.2], [x, y + r + 0.1]] : [[x, y + r + 0.1], [x + e, y + 0.2]]; q.quad(LEAD, [a[0], a[1] + 0.005, z + 0.02], [b[0], b[1] + 0.005, z + 0.02], [b[0], b[1] + 0.02, 0], [a[0], a[1] + 0.02, 0]); } } else q.quad(LEAD, [x - h - 0.23, y + 0.12, 0.28], [x + h + 0.23, y + 0.12, 0.28], [x + h + 0.23, y + 0.18, 0], [x - h - 0.23, y + 0.18, 0]); }
    const o = rows[3][k]; frame(q, W, x, h, o.lo, o.hi, 0.12, 0.03); q.box(H, x - h - 0.12, x + h + 0.12, o.lo - 0.1, o.lo, -0.12, 0.1, true);
  });
  // band under the top storey, cornice on blocks
  q.run([[0, 0], [L, 0]], [[0, 14.62], [0.05, 14.64], [0.06, 14.74], [0.11, 14.8]], H); q.quad(H, [0, 14.8, 0.11], [L, 14.8, 0.11], [L, 14.84, 0], [0, 14.84, 0]); q.run([[0, 0], [L, 0]], [[0, 16.72], [0.06, 16.74], [0.08, 16.9]], H); q.detail(0.1, () => { for (let k = 0; k < 28; k++) { const x = 0.24 + (k * (L - 0.48)) / 27; q.box(H, x - 0.09, x + 0.09, 17.02, 17.26, 0, 0.42, true); } }); q.run([[0, 0], [L, 0]], [[0, 17.24], [0.48, 17.26], [0.5, 17.4], [0.6, 17.5], [0.62, 17.64]], H); q.run([[0, 0], [L, 0]], [[0.65, 17.62], [0.66, 17.7], [0, 17.92]], LEAD); pipe(q, 0.14, 17.2, 'metal#9aa0a3'); q.box('metal#9aa0a3', 0, L, 17.6, 17.72, 0.6, 0.74, true);
  // shop front of dark red wood: carved posts, breasts with brass mesh, board with a cornice in three parts
  const a = 1.12, b = 10.0; q.box(RED, a, b, 3.1, 3.22, -0.02, 0.2, true); q.box(RED, a, b, 3.2, 3.78, -0.02, 0.16); q.run([[a, 0], [a, 0.02], [b, 0.02], [b, 0]], [[0.16, 3.76], [0.2, 3.78], [0.26, 3.86], [0.34, 3.92], [0.36, 4.0]], RED2); q.quad(LEAD, [a - 0.36, 4.0, 0.4], [b + 0.36, 4.0, 0.4], [b + 0.36, 4.12, 0], [a - 0.36, 4.12, 0]); q.quad(RED3, [b + 0.36, 3.99, 0.38], [a - 0.36, 3.99, 0.38], [a - 0.2, 3.76, 0.18], [b + 0.2, 3.76, 0.18]);
  const posts = [1.24, 3.07, 4.33, 5.88, 7.12, 8.6, 9.88]; for (const x of posts) { q.box(RED2, x - 0.11, x + 0.11, 0.1, 3.1, -0.1, 0.16, true); q.box(RED, x - 0.14, x + 0.14, 0, 0.85, -0.1, 0.2, true); bracket(q, RED2, x, 2.68, 3.14, 0.14, 0.14, 0.2); q.detail(0.03, () => { for (const e of [-0.05, 0, 0.05]) q.box(RED3, x + e - 0.01, x + e + 0.01, 1.05, 2.55, 0.16, 0.165); }); }
  for (const [x, w, lo] of PANES) { if (!lo) { q.box(RED2, x - w / 2 + 0.1, x + w / 2 - 0.1, 0.2, 0.62, -0.05, 0.02, true); continue; } q.box(RED2, x - w / 2, x + w / 2, 0.85, 0.97, -0.1, 0.1, true); q.box('brass#75683f', x - w / 2 + 0.08, x + w / 2 - 0.08, 0.2, 0.76, 0.0, 0.006); q.detail(0.03, () => { for (let k = 1; k < 14; k++) q.box('#5b5031', x - w / 2 + 0.08 + (k * (w - 0.16)) / 14, x - w / 2 + 0.088 + (k * (w - 0.16)) / 14, 0.2, 0.76, 0.006, 0.01); }); frame(q, RED2, x, w / 2 - 0.08, 0.2, 0.76, 0.05, 0.03); }
  for (const [u, v, s] of [[1.35, 4.2, 'KLOMFAR'], [4.45, 8.45, 'ALLES FÜR DAS BAD'], [8.7, 9.8, 'KLOMFAR']] as Array<[number, number, string]>) { q.box('#1d1d1c', u, v, 3.28, 3.7, 0.16, 0.166); q.detail(0.03, () => { for (const [c, d, e, f] of [[u, v, 3.26, 3.29], [u, v, 3.69, 3.72], [u - 0.02, u + 0.01, 3.26, 3.72], [v - 0.01, v + 0.02, 3.26, 3.72]]) q.box(RED2, c, d, e, f, 0.16, 0.19); }); letters(q, GILT, s, (u + v) / 2, 3.49, 0.3, 0.168, (v - u) * 0.86, 0.006, true); }
  q.box(PLINTH, a - 0.05, b + 0.05, -0.9, 0.1, -0.1, 0.22, true); q.box('#8b8b89', 0, a - 0.02, -0.9, 0.9, 0, 0.02);
  // house door under a round arch, bells beside it
  { const x = DOOR.x, r = 0.6, sp = 2.4; q.arc(G2, x, sp, r, r + 0.18, 0, 0.05, 0, Math.PI, 16); for (const s of [-1, 1]) { const c = x + s * (r + 0.09); q.box(G2, c - 0.09, c + 0.09, -0.9, sp, 0, 0.05); q.box(G2, c - 0.12, c + 0.12, sp - 0.06, sp + 0.05, 0, 0.08, true); } q.box('#b5b4ae', 11.0, 11.22, 1.25, 1.85, 0, 0.03, true); q.box('#5d5c58', 11.04, 11.18, 1.32, 1.7, 0.03, 0.034); q.box('#8c8578', x - r - 0.2, x + r + 0.2, -0.9, 0.06, -0.3, 0.2, true); number(q, x, 3.45, '25'); } downpipe(q, L - 0.16, 0.5, 17.2, 'metal#9aa0a3');
};
export const Nagler25 = house({
  key: 'nagler25', house: 'context-621', photos: ['commons:WienNaglergasse25.JPG', 'commons:WienNaglergasse23.JPG', 'commons:WienNaglergasse27.JPG'], top: 17.92, foot: 4.2, wall: W, trim: H, base: G, sashes: SASH, rows: [], members: [], ground: { foot: [0.01, 0.01, G2] },
  sides: [{ edges: [3], L, x: [], bays: BAYS, holes: [DOOR], draw: street }],
});
