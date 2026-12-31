import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { ashlar } from './boesKit';
import { cartouche } from './biberKit';
import { jamb } from './biberTrim';
import { storeyWall, type Win } from './biberWall';
import { letters, type Hole } from './herrengassePieces';
import { house, pipe } from './viertelKit';

/** Dominikanerbastei 15 / Auwinkel 4, the Alte Post (about 1770, front about 1830): three faces along the bend of the street, two lower storeys of jointed plaster in grey with fans of stones over the windows, cream above, shelves on scrolls over the first floor, wide eaves on small consoles, tall arched gate. Walls drawn by the piece itself. After photographs of Commons, see photos.md. */

const W: Mat = '#d0cfc4', LOW: Mat = '#aeada8', FAN: Mat = '#b3b2ad', J: Mat = '#7f7e7a', F: Mat = '#b1b2b0', S: Mat = '#bdbbb2', FOOT: Mat = '#a4a197', DIRT: Mat = '#949087', D: Mat = 'sash#cdcdc8', GREEN: Mat = 'sash#30413c', LEAD: Mat = 'metal#5b5f60', DARK: Mat = 'sash#23282b', IRON: Mat = 'iron#33373a', TOP = 17.4;
const MEZ: [number, number] = [3.8, 5.58], UP: Array<[number, number, number, number]> = [[7.0, 11.0, 7.36, 9.4], [11.0, 14.3, 11.1, 13.0], [14.3, TOP, 14.57, 16.2]];
/** flat arch of plaster stones over an opening */
const fan = (q: Part, x: number, h: number, y: number): void => { const t = 0.8, a = h + 0.1, b = h + 0.42; q.prism(FAN, [[x - a, y], [x + a, y], [x + b, y + t], [x - b, y + t]], 0, 0.009); q.detail(0.07, () => { for (let k = 0; k < 6; k++) { const u = -1 + (2 * k) / 5; q.prism(J, [[x + u * a - 0.013, y], [x + u * a + 0.013, y], [x + u * b + 0.013, y + t], [x + u * b - 0.013, y + t]], 0, 0.014); } q.box(J, x - b, x + b, y + t - 0.012, y + t + 0.012, 0, 0.014); }); };
/** small window near the pavement: two lights deep in the wall, a net behind some, before them a basket of iron bars */
const barred = (q: Part, v: Win): void => {
  const h = v.w / 2, l = v.x - h, r = v.x + h, z = -0.24, two = v.w > 0.9; q.casement(v, z, 'sash#8d908b', two ? 2 : 1, 0, '#48565d'); if (Math.round(v.x * 10) % 3) q.box('#8b8c86', l + 0.07, r - 0.07, v.lo + (Math.round(v.x * 10) % 3 === 1 ? 0.45 : 0.07), v.hi - 0.07, z + 0.012, z + 0.018);
  jamb(q, F, v.x, h, v.lo, v.hi, 0.1, 0.03); q.box(F, l - 0.1, r + 0.1, v.lo - 0.1, v.lo, 0, 0.07, true); q.box('#7f7d77', l, r, v.lo - 0.01, v.lo + 0.015, z, 0);
  const n = Math.round(v.w / 0.115); for (const y of [v.lo + 0.05, v.hi - 0.09, (v.lo + v.hi) / 2]) { q.box(IRON, l + 0.01, r - 0.01, y - 0.014, y + 0.014, 0.055, 0.075, true); q.detail(0.05, () => { for (const x of [l + 0.02, r - 0.02]) q.box(IRON, x - 0.012, x + 0.012, y - 0.012, y + 0.012, -0.1, 0.06, true); }); } q.detail(0.04, () => { for (let k = 0; k <= n; k++) { const x = l + 0.02 + (k * (v.w - 0.04)) / n; q.box(IRON, x - 0.008, x + 0.008, v.lo + 0.02, v.hi - 0.05, 0.05, 0.066, true); } });
};
/** ledge that goes on round the bends: `l`, `r` tangents of half the angles there */
const ledge = (q: Part, L: number, l: number, r: number, rows: Array<[number, number, number, Mat]>): void => { for (const [y0, y1, d, m] of rows) q.box(m, -d * l, L + d * r, y0, y1, 0, d, true); };
/** one face: axes of the upper floors, openings of the ground floor, axis of the gate */
const face = (q: Part, L: number, xs: number[], low: Win[], o: { l: number; r: number; w: number; gate?: number; door?: number; seed: number }): void => {
  const { l, r, w, gate = -1, door = -1, seed } = o, mez = xs.map((x, i): Win => (i === gate ? { x, w: 1.5, lo: 3.66, hi: 5.6, arch: true } : { x, w, lo: MEZ[0], hi: MEZ[1] }));
  q.wall(LOW, 0, L, -0.9, 3.66, low, 0, 0.3); q.wall(LOW, 0, L, 3.66, 7.0, mez, 0, 0.3); for (const [k, [a, b, lo, hi]] of UP.entries()) storeyWall(q, W, D, 0, L, a, b, xs.map((x): Win => ({ x, w, lo, hi, cols: 2, rows: 3 })), { seed: seed + k * 2 });
  const hole = (v: Win): Hole => ({ x: v.x, w: v.w, lo: v.lo, hi: v.hi, as: 'none' }); ashlar(q, J, 0, L, low.map(hole), 1.45, 3.3, 0.36); ashlar(q, J, 0, L, mez.map((v, i) => hole(i === gate ? { ...v, w: 2.5, lo: 3.6, hi: 7 } : v)), 4.16, 6.7, 0.36);
  q.detail(0.08, () => { for (const [y0, n, hs] of [[1.09, 7, low], [3.8, 8, mez]] as Array<[number, number, Win[]]>) for (let k = 0; k < n; k++) { const y = y0 + k * 0.36; for (let x = 0.35 + (k % 2) * 0.55; x < L - 0.1; x += 1.1) if (!hs.some((h) => Math.abs(h.x - x) < h.w / 2 + 0.5 && y > h.lo - 0.4 && y < h.hi + 0.8)) q.box(J, x - 0.011, x + 0.011, y, y + 0.36, 0, 0.006); } });
  for (const [i, v] of low.entries()) if (i !== gate) { fan(q, v.x, v.w / 2, v.hi + 0.02); if (i !== door) barred(q, v); }
  for (const [i, v] of mez.entries()) if (i !== gate) { fan(q, v.x, w / 2, v.hi + 0.1); q.casement(v, -0.22, D, 2, 3); jamb(q, F, v.x, w / 2, v.lo, v.hi, 0.1, 0.045); if ((i + seed) % 3 === 0) q.box('#c3c2bb', v.x - w / 2 + 0.05, v.x + w / 2 - 0.05, v.hi - 0.9, v.hi - 0.05, -0.2, -0.185); }
  const cuts: Array<[number, number]> = gate < 0 ? [[-0.1 * l, L + 0.1 * r]] : [[-0.1 * l, xs[gate] - 1.14], [xs[gate] + 1.14, L + 0.1 * r]]; for (const [a, b] of cuts) { q.box(S, a, b, 3.62, 3.7, 0, 0.07, true); q.box(S, a, b, 3.7, 3.8, 0, 0.12, true); }
  ledge(q, L, l, r, [[6.83, 6.92, 0.07, S], [6.92, 7.06, 0.16, S], [7.06, 7.3, 0.27, S], [7.3, 7.33, 0.28, LEAD], [10.86, 10.94, 0.07, S], [10.94, 11.07, 0.14, S], [13.98, 14.08, 0.05, S], [14.26, 14.36, 0.1, S], [14.36, 14.5, 0.18, S], [14.5, 14.52, 0.19, LEAD], [16.62, 16.7, 0.05, S]]);
  for (const x of xs) {
    for (const [, , lo, hi] of UP) { jamb(q, F, x, w / 2, lo, hi, 0.11, 0.05); if (lo > 11) q.box(F, x - w / 2 - 0.11, x + w / 2 + 0.11, lo - 0.05, lo, 0, 0.09); }
    // shelf on two scrolls over the first floor
    q.box(W, x - w / 2 - 0.2, x + w / 2 + 0.2, 9.51, 9.8, 0, 0.05); for (const s of [-1, 1]) { const e = x + s * (w / 2 + 0.22); bracket(q, F, e, 9.3, 9.8, 0, 0.26, 0.14); q.box(F, e - 0.05, e + 0.05, 9.14, 9.3, 0, 0.06); } q.box(F, x - w / 2 - 0.34, x + w / 2 + 0.34, 9.8, 9.88, 0, 0.29, true); q.box(F, x - w / 2 - 0.39, x + w / 2 + 0.39, 9.88, 9.98, 0, 0.35, true); q.box(LEAD, x - w / 2 - 0.4, x + w / 2 + 0.4, 9.98, 10.0, 0, 0.36);
  }
  // eaves
  const n = Math.round(L / 0.72), u = L / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * u; q.box(S, x - 0.07, x + 0.07, 16.84, 17.0, 0, 0.58, true); q.detail(0.08, () => q.box(S, x - 0.055, x + 0.055, 16.74, 16.84, 0, 0.3, true)); } ledge(q, L, l, r, [[16.7, 16.8, 0.1, S], [17.0, 17.12, 0.72, S], [17.12, 17.3, 0.8, S], [17.3, TOP, 0.88, LEAD]]); q.box(LEAD, 0, L, TOP - 0.03, TOP + 0.08, -0.4, 0.04);
  // plinth, not before gate and door
  const open = [gate, door].filter((i) => i >= 0).map((i): [number, number] => [xs[i] - (i === gate ? 1.14 : 0.5), xs[i] + (i === gate ? 1.14 : 0.5)]); let x = -0.07 * l; for (const [a, b] of [...open, [L + 0.07 * r, L + 9]]) { if (a > x) { q.box(FOOT, x, a, -0.9, 1.0, 0, 0.07, true); q.box(S, x, a, 1.0, 1.08, 0, 0.09, true); q.box(DIRT, x, a, -0.9, 0.22, 0, 0.074); for (let u = x + 1.3; u < a - 0.3; u += 1.7) q.detail(0.04, () => q.box(J, u, u + 0.012, 0, 1.0, 0.07, 0.076)); } x = b; }
};
const T1 = 0.344, T2 = 0.287, A = [1.37, 4.59, 7.81], M = [1.45, 3.94, 6.38], C = [1.86, 4.56, 7.25, 9.96, 12.6];
export const Dom15 = house({
  key: 'domi15', house: 'context-2898', photos: ['commons:Auwinkel 03.JPG', 'commons:Wien 01 Auwinkel a.jpg'], top: TOP, foot: -0.9, wall: W, trim: S, base: LOW, sashes: D,
  sides: [
    { edges: [5], L: 10.14, x: [], draw: (q, L) => {
      const g = A[1]; face(q, L, A, [{ x: A[0], w: 0.8, lo: 1.6, hi: 2.5 }, { x: g, w: 1.5, lo: -0.7, hi: 3.66 }, { x: A[2], w: 1.0, lo: 1.6, hi: 2.5 }], { l: 0, r: T1, w: 1.08, gate: 1, seed: 1 });
      // gate: moulded frame that goes up to an arch, green leaves, glass over them, shelf with a carved shield
      for (const s of [-1, 1]) for (const [a, b, d] of [[0.75, 0.86, 0.06], [0.86, 1.0, 0.11], [1.0, 1.14, 0.16]]) q.box(F, g + (s > 0 ? a : -b), g + (s > 0 ? b : -a), 0.35, 4.85, 0, d); for (const [a, b, d] of [[0.75, 0.86, 0.06], [0.86, 1.0, 0.11], [1.0, 1.14, 0.16]]) q.arc(F, g, 4.85, a, b, 0, d, 0, Math.PI, 16); for (const s of [-1, 1]) q.box(F, g + s * 0.95 - 0.21, g + s * 0.95 + 0.21, -0.9, 0.35, 0, 0.2, true);
      q.box('#918d86', g - 1.2, g + 1.2, -0.9, 0.12, 0, 0.62, true); q.box('#97938c', g - 1.0, g + 1.0, -0.9, 0.28, -0.34, 0.3, true); q.box(GREEN, g - 0.75, g + 0.75, 0.28, 3.0, -0.3, -0.24); for (const s of [-1, 1]) for (const [y0, y1] of [[0.4, 0.95], [1.08, 1.5], [1.64, 2.85]]) { q.box('sash#3a4d47', g + s * 0.375 - 0.29, g + s * 0.375 + 0.29, y0, y1, -0.24, -0.21); q.box(GREEN, g + s * 0.375 - 0.21, g + s * 0.375 + 0.21, y0 + 0.08, y1 - 0.08, -0.21, -0.195); } q.box(GREEN, g - 0.03, g + 0.03, 0.28, 3.0, -0.24, -0.18); q.ball('metal#8c7a4c', [g + 0.09, 1.56, -0.18], 0.04, 6); q.box(F, g - 0.75, g + 0.75, 3.0, 3.3, -0.3, -0.05, true); q.casement({ x: g, w: 1.5, lo: 3.3, hi: 5.6, arch: true }, -0.26, 'sash#8f9290', 2, 3);
      for (const s of [-1, 1]) { bracket(q, F, g + s * 0.98, 5.55, 6.12, 0.1, 0.42, 0.2); q.box(LOW, g + s * 0.98 - 0.12, g + s * 0.98 + 0.12, 5.0, 6.12, 0, 0.1); } q.box(F, g - 1.0, g + 1.0, 5.98, 6.12, 0, 0.16); q.box(F, g - 1.24, g + 1.24, 6.12, 6.22, 0, 0.44, true); q.box(F, g - 1.3, g + 1.3, 6.22, 6.34, 0, 0.52, true); q.box(LEAD, g - 1.31, g + 1.31, 6.34, 6.36, 0, 0.53); q.box(F, g - 0.5, g + 0.5, 6.36, 6.44, 0, 0.3, true); cartouche(q, F, g, 6.62, 1.1, 0.5, 0.02);
      q.box('#25305c', g + 1.32, g + 1.6, 2.5, 2.78, 0, 0.04); letters(q, '#e8e8e4', '15', g + 1.46, 2.64, 0.15, 0.042, 0.2, 0.004, true); q.box('metal#a08d5c', g + 1.3, g + 1.72, 1.75, 2.1, 0, 0.03); letters(q, '#2f2a20', 'Wilde Vienna', g + 1.51, 1.93, 0.07, 0.032, 0.36, 0.002, true); pipe(q, 0.12, 16.8, '#a9a8a2');
    } },
    { edges: [6], L: 7.91, x: [], draw: (q, L) => {
      face(q, L, M, M.filter((_, i) => i !== 1).map((x) => ({ x, w: 1.2, lo: 1.49, hi: 2.52 })), { l: T1, r: T2, w: 1.12, seed: 3 }); const c = M[1]; fan(q, c, 0.6, 2.54); q.box(F, c - 0.66, c + 0.66, 1.4, 2.54, 0, 0.035); q.box(FAN, c - 0.54, c + 0.54, 1.52, 2.42, 0.035, 0.05);
    } },
    { edges: [7], L: 14.49, x: [], draw: (q, L) => {
      face(q, L, C, C.map((x, i): Win => (i === 3 ? { x, w: 0.99, lo: -0.6, hi: 2.52 } : { x, w: i > 3 ? 0.95 : 1.15, lo: 1.49, hi: 2.52 })), { l: T2, r: 0, w: 1.1, door: 3, seed: 2 }); const d = C[3], dz = -0.28; q.box('sash#343b39', d - 0.5, d + 0.5, 0.06, 2.0, dz - 0.05, dz); q.box('sash#454d4a', d - 0.5, d + 0.5, 2.0, 2.09, dz, dz + 0.06); q.casement({ x: d, w: 0.99, lo: 2.09, hi: 2.52 }, dz, 'sash#454d4a', 2, 0, '#4a585f'); for (const s of [-1, 1]) q.box('sash#454d4a', d + s * 0.455 - 0.045, d + s * 0.455 + 0.045, 0.06, 2.0, dz, dz + 0.05); for (const [y0, y1] of [[0.18, 0.62], [0.74, 1.12], [1.24, 1.9]]) { q.box('sash#4a5450', d - 0.33, d + 0.33, y0, y1, dz, dz + 0.03); q.box('sash#39413e', d - 0.26, d + 0.26, y0 + 0.07, y1 - 0.07, dz + 0.03, dz + 0.036); q.box('sash#4a5450', d - 0.2, d + 0.2, y0 + 0.12, y1 - 0.12, dz + 0.036, dz + 0.05); } q.box('metal#a8a28e', d - 0.41, d - 0.36, 0.95, 1.2, dz + 0.05, dz + 0.06); q.limb('metal#b9b39c', [d - 0.38, 1.08, dz + 0.09], [d - 0.27, 1.08, dz + 0.09], 0.012, 0.012, 5); q.box('#d9d8d0', d + 0.02, d + 0.2, 1.5, 1.74, dz + 0.05, dz + 0.054); q.box('#8f8b83', d - 0.5, d + 0.5, -0.9, 0.06, -0.33, 0.1); jamb(q, F, d, 0.5, 0, 2.52, 0.1, 0.03);
      q.box('#25305c', 0.12, 0.92, 2.72, 2.98, 0, 0.035); letters(q, '#e8e8e4', '1., Auwinkel', 0.52, 2.85, 0.1, 0.037, 0.66, 0.003, true); q.box('#e6e6e2', 5.84, 6.12, 4.0, 4.28, 0, 0.03); letters(q, '#23262a', '4', 5.98, 4.14, 0.17, 0.032, 0.14, 0.004, true); pipe(q, L - 0.12, 16.8, '#a9a8a2');
    } },
  ],
  rows: [], members: [],
});
