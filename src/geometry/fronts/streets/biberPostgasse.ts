import type { Mat, Part } from '../../heroes/iconicKit';
import { arcade, arched, balconies, eaves, F, rows, SPR, storeyAxis, STOREYS, TOP } from './biberBarbara';
import { bands } from './biberKit';
import { jamb } from './biberTrim';
import type { Win } from './biberWall';
import { letters } from './herrengassePieces';
import { house, pipe } from './viertelKit';

/** Postgasse 6 (about 1850), the narrow end of the block with Dominikanerbastei 7: cream front with two balconies one over the other, three arched entrances and small round-headed windows under them, red frames and red panels under the windows; the side on Barbaragasse is brown plaster over a row of arches. Walls drawn by the piece itself. The first axis on Predigergasse after the photograph, the others like it. After photographs of Commons, see photos.md. */

const C: Mat = '#d3cbb8', Q: Mat = '#d9d1bf', S: Mat = '#ccc3af', G: Mat = '#cbc5b6', GQ: Mat = '#d1cbbd', B: Mat = '#9b9285', T: Mat = '#877d6f', BQ: Mat = '#a29a8c', LOW: Mat = '#a8a397', LOWQ: Mat = '#b2ada1', DB: Mat = 'sash#5a4a3c', RED: Mat = 'sash#6b3230', PANEL: Mat = '#9c4a47', WH: Mat = 'sash#d6d5ce', WOOD: Mat = 'sash#8a5433', LEAD: Mat = 'metal#565f60';
/** blocks at a corner, long and short in turn; `s` = 1: they start at x */
const quoin = (q: Part, m: Mat, x: number, s: 1 | -1, long: number): void => { for (let k = 0; k < 30; k++) { const w = k % 2 ? long : long - 0.24, y = 8.62 + k * 0.486; q.box(m, s > 0 ? x : x - w, s > 0 ? x + w : x, y + 0.02, y + 0.466, 0, 0.075); } };
/** stones set round an arch from the radius r0 to r1 */
const wedge = (q: Part, m: Mat, x: number, y: number, r0: number, r1: number, n: number, key = true): void => { for (let k = 0; k < n; k++) q.arc(m, x, y, r0, key && k === (n - 1) / 2 ? r1 + 0.08 : r1, 0, key && k === (n - 1) / 2 ? 0.12 : 0.07, (k * Math.PI) / n + 0.025, ((k + 1) * Math.PI) / n - 0.025, 2); };
/** small round-headed window of the mezzanine with a sill */
const small = (q: Part, v: Win, r: number): void => { const y = v.hi - v.w / 2; q.casement(v, -0.22, WH, 2, 2); wedge(q, GQ, v.x, y, v.w / 2 + 0.06, r, 7, false); q.arc(G, v.x, y, v.w / 2, v.w / 2 + 0.06, 0, 0.09, 0, Math.PI, 10); q.box(S, v.x - v.w / 2 - 0.16, v.x + v.w / 2 + 0.16, v.lo - 0.13, v.lo, 0, 0.16, true); };
/** great arch of the ground floor: moulded rim on small ledges, stones round it */
const great = (q: Part, v: Win, r1: number): void => { const h = v.w / 2, y = v.hi - h; q.arc(G, v.x, y, h, h + 0.09, 0, 0.12, 0, Math.PI, 14); q.arc(G, v.x, y, h + 0.09, h + 0.17, 0, 0.09, 0, Math.PI, 14); wedge(q, GQ, v.x, y, h + 0.2, r1, 9); for (const s of [-1, 1]) { const a = v.x + s * (h + 0.085); q.box(G, a - 0.085, a + 0.085, 0.42, y, 0, 0.1); q.box(S, a - 0.13, a + 0.13, y - 0.14, y, 0, 0.16, true); q.box(G, a - 0.12, a + 0.12, -0.9, 0.42, 0, 0.15, true); } };
const upper = (q: Part, L: number, xs: number[], wall: Mat, trim: Mat, frame: Mat, panel: Mat, seed: number): void => { for (let k = 0; k < 4; k++) { const w = xs.map((x): Win => ({ x, w: 1.25, lo: F[k][0], hi: F[k][1] })); q.wall(wall, 0, L, STOREYS[k], STOREYS[k + 1], w, 0, 0.22); for (const [i, v] of w.entries()) storeyAxis(q, v, k, i + seed, { wall, trim, frame, panel }); } };
const plate = (q: Part, x: number, y: number, s: string, z: number): void => { q.box('#25305c', x - 0.48, x + 0.48, y - 0.14, y + 0.14, z, z + 0.03); letters(q, '#e8e8e4', s, x, y, 0.1, z + 0.032, 0.8, 0.003, true); };

const LB = 12.47, LP = 10.4, LR = 14.69, XB = [1.36, 4.22, 7.08, 9.94], XP = [2.51, 5.2, 7.89], XR = [2.5, 5.6, 8.7, 11.8], KA = 0.69, KB = 0.6;
export const Post6 = house({
  key: 'post6', house: 'context-2648', photos: ['commons:Wien, die Postgasse.jpg', 'commons:Wien 01 Postgasse a.jpg', 'commons:Wien 01 Barbaragasse a.jpg', 'commons:Barbaragasse 04.JPG'], top: TOP, foot: -0.9, wall: C, trim: S, base: G, sashes: RED,
  sides: [
    { edges: [0], L: LB, x: [], draw: (q, L) => {
      const low = XB.map((x, i): Win => (i === 1 ? { x, w: 1.15, lo: -0.6, hi: 3.85 } : { x, w: 1.4, lo: i ? 1.68 : 1.95, hi: 3.85 })), w = 1.5; q.wall(LOW, 0, L, -0.9, 3.95, low, 0, 0.34); q.wall(LOW, 0, L, 3.95, 8.4, XB.map((x): Win => ({ x, w, lo: 4.1, hi: SPR + w / 2, arch: true })), 0, 0.3); upper(q, L, XB, B, T, DB, T, 2);
      arcade(q, LOWQ, XB, w, 0, L + 0.05, low, 1.68, SPR, true); for (const [i, x] of XB.entries()) arched(q, x, w, i > 1 ? WH : DB, i > 1 ? 'sash#cfcec6' : 'sash#7a6040'); rows(q, 0, L + 0.17, [[8.12, 8.24, 0.12, LOW], [8.24, 8.4, 0.26, LOW]]); q.box(LEAD, 0, L + 0.2, 8.4, 8.43, 0, 0.29); quoin(q, BQ, L + 0.05, -1, 1.1);
      const d = XB[1]; for (const [a, b] of [[0, d - 0.72], [d + 0.72, L + 0.07]]) { q.box('#97928a', a, b, -0.9, 1.46, 0, 0.1, true); q.box(LOW, a, b, 1.46, 1.6, 0, 0.17, true); } for (const x of [XB[0], XB[3]]) { q.box('#5a564f', x - 0.42, x + 0.42, 0.3, 0.9, 0.1, 0.12); q.box('sash#23262a', x - 0.34, x + 0.34, 0.36, 0.84, 0.12, 0.13); q.detail(0.05, () => { for (let k = 0; k < 4; k++) q.box('iron#4a4c4c', x - 0.27 + k * 0.17, x - 0.24 + k * 0.17, 0.36, 0.84, 0.13, 0.15); }); }
      for (const [i, v] of low.entries()) if (i !== 1) { q.casement(v, -0.24, WH, 3, 3); jamb(q, LOWQ, v.x, 0.7, v.lo, v.hi, 0.09, 0.05); q.box(LOWQ, v.x - 0.82, v.x + 0.82, v.lo - 0.1, v.lo, 0, 0.13); }
      // door that is shut, small window over its shelf
      q.box('#8f8b83', d - 0.575, d + 0.575, -0.9, 0.05, -0.34, 0.08); q.box('sash#8b877d', d - 0.575, d + 0.575, 0.05, 2.72, -0.3, -0.24); for (const s of [-1, 1]) for (const [y0, y1] of [[0.2, 1.0], [1.15, 2.55]]) q.box('sash#97938a', d + s * 0.28 - 0.2, d + s * 0.28 + 0.2, y0, y1, -0.24, -0.215); q.box(LOWQ, d - 0.85, d + 0.85, 2.72, 2.9, -0.3, 0.2, true); q.casement({ x: d, w: 1.15, lo: 2.9, hi: 3.85 }, -0.24, WH, 2, 1); jamb(q, LOWQ, d, 0.575, 0, 3.85, 0.12, 0.06);
      eaves(q, 0, L, XB, T, 0, 0.88 * KA); q.box(LEAD, 0, L, TOP - 0.05, TOP + 0.12, -0.5, 0.05); plate(q, L - 0.95, 3.3, '1., Barbaragasse', 0.07); pipe(q, 0.14, 24.0, '#8d887d');
    } },
    { edges: [1], L: LP, x: [], draw: (q, L) => {
      const mid: Win = { x: XP[1], w: 1.6, lo: -0.7, hi: 3.75, arch: true }, low = XP.map((x): Win => ({ ...mid, x })), mez = [XP[0], XP[1] - 0.55, XP[1] + 0.55, XP[2]].map((x): Win => ({ x, w: 0.74, lo: 5.55, hi: 7.0, arch: true })); q.wall(G, 0, L, -0.9, 5.0, low, 0, 0.42); q.wall(G, 0, L, 5.0, 8.4, mez, 0, 0.26);
      for (let k = 0; k < 4; k++) { const w = XP.map((x): Win => ({ x, w: 1.2, lo: F[k][0], hi: F[k][1] })); q.wall(C, 0, L, STOREYS[k], STOREYS[k + 1], w, 0, 0.22); for (const [i, v] of w.entries()) { q.casement(v, -0.2, RED, 2, 3); jamb(q, S, v.x, 0.6, k > 1 ? v.lo - 0.32 : v.lo, v.hi, 0.22, 0.08); if (k > 1) { q.box(PANEL, v.x - 0.6, v.x + 0.6, v.lo - 0.32, v.lo - 0.05, 0, 0.05); q.box(S, v.x - 0.86, v.x + 0.86, v.lo - 0.42, v.lo - 0.32, 0, 0.11, true); } if ((i + k * 2) % 4 === 1) q.box('#cdc8bc', v.x - 0.52, v.x + 0.52, v.hi - 1.05, v.hi - 0.06, -0.185, -0.17); } }
      // entrances: door of wood in the middle, shop windows beside it
      const y = mid.hi - 0.8, r1 = 1.3; for (const v of low) great(q, v, r1); bands(q, GQ, 0, L, 0.5, y, low.map((v) => ({ x: v.x, w: 2.06, lo: -1, hi: y })), 0.47, 0.07); for (const [a, b] of [[0, XP[0] - r1 - 0.06], [XP[2] + r1 + 0.06, L]]) bands(q, GQ, a, b, y, 4.8, [], 0.47, 0.07); rows(q, -0.08, L + 0.08, [[4.86, 4.98, 0.12, S]]);
      for (const [a, b] of [[0, XP[0] - 1.03], [XP[0] + 1.03, XP[1] - 1.03], [XP[1] + 1.03, XP[2] - 1.03], [XP[2] + 1.03, L]]) q.box('#a9a396', a - (a ? 0 : 0.08), b + (b === L ? 0.07 : 0), -0.9, 0.42, 0, 0.12, true);
      for (const [i, v] of low.entries()) { q.box('#8f8b83', v.x - 0.8, v.x + 0.8, -0.9, 0.06, -0.42, 0.1); if (i === 1) { q.box(WOOD, v.x - 0.8, v.x + 0.8, 0.06, 2.55, -0.42, -0.34); for (const s of [-1, 1]) for (const [y0, y1] of [[0.2, 0.85], [1.0, 1.7], [1.82, 2.42]]) q.box('sash#9a6240', v.x + s * 0.4 - 0.31, v.x + s * 0.4 + 0.31, y0, y1, -0.34, -0.3); q.box(WOOD, v.x - 0.03, v.x + 0.03, 0.06, 2.55, -0.34, -0.28); q.box(WOOD, v.x - 0.8, v.x + 0.8, 2.55, 2.72, -0.42, -0.24); q.casement({ x: v.x, w: 1.6, lo: 2.72, hi: 3.75, arch: true }, -0.36, WOOD, 3, 1); } else { q.casement({ ...v, lo: 0.5 }, -0.36, WH, 2, 2); q.box(WH, v.x - 0.8, v.x + 0.8, 0.06, 0.5, -0.42, -0.3); } }
      for (const v of mez) small(q, v, 0.53); const M = [{ x: XP[0], w: 1.2, lo: 5.3, hi: 7.2 }, { x: XP[1], w: 2.3, lo: 5.3, hi: 7.2 }, { x: XP[2], w: 1.2, lo: 5.3, hi: 7.2 }]; bands(q, GQ, 0, L, 5.12, 8.0, M, 0.47, 0.07);
      rows(q, -0.18, L + 0.16, [[8.12, 8.24, 0.12, S], [8.24, 8.4, 0.26, S]]); q.box(LEAD, -0.2, L + 0.18, 8.4, 8.43, 0, 0.29); quoin(q, Q, -0.05, 1, 1.05); quoin(q, Q, L + 0.04, -1, 1.05); balconies(q, XP, 1.1, 9.3, C, S);
      eaves(q, 0, L, [0.3, ...XP, L - 0.3], S, 0.88 * KA, 0.88 * KB); q.box(LEAD, 0, L, TOP - 0.05, TOP + 0.12, -0.5, 0.05); q.box('#25305c', XP[1] - 0.15, XP[1] + 0.15, 4.42, 4.7, 0.05, 0.13); letters(q, '#e8e8e4', '6', XP[1], 4.56, 0.17, 0.132, 0.14, 0.004, true); plate(q, L - 0.6, 3.6, '1., Postgasse', 0.07);
    } },
    { edges: [2], L: LR, x: [], draw: (q, L) => {
      const low = XR.map((x): Win => ({ x, w: 2.0, lo: 0.6, hi: 4.15, arch: true })), mez = XR.map((x): Win => ({ x, w: 0.96, lo: 5.6, hi: 7.05, arch: true })), y = 3.15, r1 = 1.42; q.wall(G, 0, L, -0.9, 5.0, low, 0, 0.36); q.wall(G, 0, L, 5.0, 8.4, mez, 0, 0.26); upper(q, L, XR, C, S, RED, PANEL, 1);
      for (const v of low) { great(q, v, r1); q.casement(v, -0.3, WH, 3, 2); q.box(S, v.x - 1.1, v.x + 1.1, 0.48, 0.6, -0.1, 0.16, true); } bands(q, GQ, 0, L, 0.6, y, low.map((v) => ({ x: v.x, w: 2.46, lo: -1, hi: y })), 0.47, 0.07); for (const [a, b] of [[0, XR[0] - r1 - 0.06], [XR[3] + r1 + 0.06, L]]) bands(q, GQ, a, b, y, 4.8, [], 0.47, 0.07); q.box('#a9a396', -0.07, L, -0.9, 0.48, 0, 0.12, true); rows(q, -0.07, L, [[4.86, 4.98, 0.12, S]]);
      for (const v of mez) small(q, v, 1.0); bands(q, GQ, 0, L, 5.12, 8.0, XR.map((x) => ({ x, w: 2.1, lo: 5.3, hi: 7.6 })), 0.47, 0.07); rows(q, -0.16, L, [[8.12, 8.24, 0.12, S], [8.24, 8.4, 0.26, S]]); q.box(LEAD, -0.18, L, 8.4, 8.43, 0, 0.29); quoin(q, Q, -0.04, 1, 1.2);
      eaves(q, 0, L, [0.35, ...XR], S, 0.88 * KB, 0); q.box(LEAD, 0, L, TOP - 0.05, TOP + 0.12, -0.5, 0.05); plate(q, 0.62, 3.9, '1., Predigergasse', 0.07); pipe(q, L - 0.14, 24.0, '#b5ae9d');
    } },
  ],
  rows: [], members: [],
});
