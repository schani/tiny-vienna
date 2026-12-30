import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import type { Hole } from './herrengassePieces';
import { plainRow, stucco } from './krugerPieces';
import { frieze, ribbons, sprig, veil } from './opernPieces';
import { corbels, gable, pil, railing } from './ringPieces';
import { eaves } from './viertelKit';

/** What the green block between Burgring and Elisabethstraße and the rose one south of it have in common; each was built as one and sold as several houses. */

/** two flat strips side by side with a cap and a foot */
export const pair = (q: Part, m: Mat, x: number, y0: number, y1: number, w = 0.3, gap = 0.26, d = 0.12): void => { for (const s of [-1, 1]) { const c = x + s * (w + gap) / 2; q.box(m, c - w / 2, c + w / 2, y0, y1, 0, d); q.box(m, c - w / 2 - 0.05, c + w / 2 + 0.05, y1 - 0.12, y1, 0, d + 0.06, true); q.box(m, c - w / 2 - 0.03, c + w / 2 + 0.03, y1 - 0.42, y1 - 0.36, 0, d + 0.03); q.box(m, c - w / 2 - 0.05, c + w / 2 + 0.05, y0, y0 + 0.18, 0, d + 0.05, true); } };

export const W3: Mat = '#969f8d', S3: Mat = '#d0cbbb', CL3: Mat = '#c8c4b6';
/** `ends`: axes between paired strips, `a`, `b`: the reach of each, `bare`: without strips */
export const dress3 = (q: Part, L: number, xs: number[], ends: Array<[number, number, number, boolean?]>): void => {
  const S = S3, R: Array<[number, number, number, number]> = [[5.3, 9.0, 6.15, 8.5], [9.85, 13.4, 10.55, 12.85], [14.05, 17.45, 14.8, 16.85], [18.05, 20.95, 18.65, 20.5]];
  for (const [x, a, b, bare] of ends) for (const [y0, y1, lo, hi] of R) {
    if (!bare) for (const s of [-1, 1]) { pair(q, S, x + s * 1.28, y0 + 0.1, y1); if (s < 0 ? x - a > 2.4 : b - x > 2.4) pair(q, S, s < 0 ? a + 0.5 : b - 0.5, y0 + 0.1, y1); } q.arc(S, x, hi - 0.575, 0.575, 0.73, 0, 0.09, 0, Math.PI, 12); for (const s of [-1, 1]) q.box(S, x + s * 0.65 - 0.075, x + s * 0.65 + 0.075, lo, hi - 0.575, 0, 0.09); q.box(S, x - 0.09, x + 0.09, hi - 0.08, hi + 0.26, 0, 0.16, true); if (y0 > 6) railing(q, S, x - 0.62, x + 0.62, y0, 0.18, lo - y0 - 0.1); q.box(S, a, b, y1, y1 + 0.16, 0, 0.18, true); q.box(S, a, b, y1 + 0.16, y1 + 0.4, 0, 0.1); q.box(S, a, b, y1 + 0.4, y1 + 0.54, 0, 0.22, true);
  }
  for (const x of xs.filter((v) => !ends.some(([e]) => e === v))) {
    for (const s of [-1, 1]) { for (const [lo, hi] of [[6.15, 8.45], [10.55, 12.75]]) q.box(S, x + s * 0.74 - 0.1, x + s * 0.74 + 0.1, lo, hi + 0.1, 0, 0.09); bracket(q, S, x + s * 0.92, 8.35, 9.05, 0, 0.26, 0.16); bracket(q, S, x + s * 0.92, 12.65, 13.3, 0, 0.28, 0.16); }
    q.box(S, x - 0.84, x + 0.84, 8.55, 9.05, 0, 0.05); q.detail(0.1, () => { stucco(q, S, x, 8.8, 0.85); stucco(q, S, x, 13.06, 0.85); }); q.box(S, x - 0.84, x + 0.84, 12.85, 13.3, 0, 0.05); gable(q, S, W3, x, 13.3, 1.18, 0.36, 0.36); q.box(S, x - 1.1, x + 1.1, 9.05, 9.25, 0, 0.32, true);
    ribbons(q, S, x - 0.8, x + 0.8, 9.9, 10.4, 0.03, 0.4); q.box(S, x - 0.8, x + 0.8, 5.35, 6.0, 0, 0.05); q.box(S, x - 0.82, x + 0.82, 14.15, 14.6, 0, 0.05); q.box(S, x - 0.9, x + 0.9, 17.05, 17.18, 0, 0.18, true); q.box(S, x - 0.82, x + 0.82, 18.12, 18.48, 0, 0.05); q.box(S, x - 0.84, x + 0.84, 20.7, 20.82, 0, 0.14, true);
  }
  corbels(q, S, 0.05, L - 0.05, 21.9, 22.55, 0.6, 0.5, 0.2); frieze(q, S, 0.1, L - 0.1, 21.68, 0.24, 0.02); q.flat(CL3, 0, L, 23.2, 25.0, 0.03); const n = Math.max(1, Math.round(L / 3.4)), u = L / n; for (let k = 0; k <= n; k++) q.box(CL3, Math.max(0, k * u - 0.32), Math.min(L, k * u + 0.32), 23.2, 24.75, 0.15, 0.55, true); q.box(CL3, 0, L, 23.2, 23.5, 0.17, 0.5); q.box(CL3, 0, L, 24.5, 24.75, 0.17, 0.53, true); for (let k = 0; k < n; k++) q.balustrade(CL3, k * u + 0.34, (k + 1) * u - 0.34, 23.5, 1.0, 0.34, 0.25, 0.18);
};
export const round3 = (l: number[]): Record<string, object> => Object.fromEntries([1, 2, 3, 4].map((r) => [r, { bays: Object.fromEntries(l.map((i) => [i, { arch: true, frame: 0, head: 'none', sash: [2, 2], w: 1.15 }])) }]));

/** frieze under the eaves: leaf consoles two by two over the piers, small square windows over the axes, or rings if `shut` */
export const crown5 = (q: Part, L: number, xs: number[], y: number, shut = false): void => {
  const S = S5;
  // frieze: leaf consoles two by two over the piers, small square windows over the axes
  const mid = [0.3, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), L - 0.3]; for (const [i, x] of mid.entries()) for (const s of i === 0 ? [0, 1] : i === mid.length - 1 ? [0, -1] : [-0.5, 0.5]) { const c = x + s * 0.56; bracket(q, S, c, y + 0.75, y + 2.2, 0, 0.72, 0.3); q.detail(0.1, () => { for (let k = 0; k < 4; k++) q.ball(S, [c, y + 0.72 - k * 0.12, 0.07], [0.13 - k * 0.025, 0.08, 0.06], 5); }); } for (const x of xs) { if (shut) { q.detail(0.1, () => { for (const k of [-1.5, -0.5, 0.5, 1.5]) q.arc(S, x + k * 0.36, y + 1.3, 0.09, 0.17, 0, 0.06, 0, Math.PI * 2, 8); }); continue; } q.box(S, x - 0.42, x + 0.42, y + 0.95, y + 1.65, 0, 0.06); q.box('#2f3436', x - 0.3, x + 0.3, y + 1.06, y + 1.54, 0.06, 0.065); } q.detail(0.1, () => { for (let v = 0.15; v < L - 0.1; v += 0.4) q.box(S, v, v + 0.2, y + 2.2, y + 2.4, 0, 0.8, true); });
};
export const W5: Mat = '#c8bab0', S5: Mat = '#d3cdc1', R5: Mat = '#cfc9be', B5: Mat = 'sash#4d3833';
export const dress5 = (q: Part, L: number, xs: number[], y: number, high = false, top = xs): void => {
  const S = S5; for (const x of xs) for (const [k, [lo, hi]] of [[6.0, 8.3], [10.35, 12.6], [14.6, 16.7], [18.7, 20.5]].entries()) { for (const s of [-1, 1]) { q.box(S, x + s * 0.81 - 0.13, x + s * 0.81 + 0.13, lo - 0.1, hi + 0.12, 0, 0.09); q.box(S, x + s * 0.81 - 0.16, x + s * 0.81 + 0.16, hi + 0.12, hi + 0.22, 0, 0.14, true); bracket(q, S, x + s * 0.81, hi + 0.22, hi + 0.62, 0, 0.24, 0.17); } q.box(S, x - 0.65, x + 0.65, hi + 0.22, hi + 0.58, 0, 0.04); if (k < 2) q.detail(0.1, () => sprig(q, S, x, hi + 0.4, 0.8, 0.26, 0.04)); q.box(S, x - 1.02, x + 1.02, hi + 0.62, hi + 0.74, 0, 0.28, true); q.box(S, x - 1.08, x + 1.08, hi + 0.74, hi + 0.86, 0, 0.36, true); q.box(S, x - 0.95, x + 0.95, lo - 0.24, lo - 0.1, 0, 0.16, true); q.box(S, x - 0.66, x + 0.66, lo - 0.66, lo - 0.34, 0, 0.04); }
  if (high) for (const x of xs) { for (const s of [-1, 1]) q.box(S, x + s * 0.8 - 0.1, x + s * 0.8 + 0.1, 22.2, 24.5, 0, 0.08); }
  veil(q, xs, [[6.0, 8.3, 1.3], [10.35, 12.6, 1.3], [14.6, 16.7, 1.3], [18.7, 20.5, 1.3]], xs.length + Math.round(L)); if (top !== xs) veil(q, top, [[22.4, 24.2, 1.36]], 5);
  crown5(q, L, top, y, top !== xs);
};
export const cafe5 = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.5, lo: 0.5, hi: 3.85, arch: true, as: 'shop', kind: 'restaurant', m: 'sash#4d3833', ring: 0.14, wedge: 0.5, cols: 2, ...o });
export const rows5 = (extra: Array<[number, number, number, number]>, top: number) => plainRow([[5.0, 9.4, 6.0, 8.3], [9.4, 13.7, 10.35, 12.6], [13.7, 17.8, 14.6, 16.7], [17.8, extra.length ? 21.8 : top, 18.7, 20.5], ...extra], { w: 1.34, frame: 0.06, sash: [2, 2], sill: false });
export const corner5 = (q: Part, L: number): void => { const S = S5; if (L > 0.8) for (const [a, b] of [[5.4, 9.1], [9.8, 13.4], [14.1, 17.5], [18.2, 21.7]]) pil(q, S, L / 2, 0.5, a, b, 0.12, { flutes: false }); bracket(q, S, L / 2, 22.95, 24.4, 0, 0.72, 0.28); eaves(q, L, 25.2, 0.9, 0.4, -0.9, 'metal#7d9088'); };
