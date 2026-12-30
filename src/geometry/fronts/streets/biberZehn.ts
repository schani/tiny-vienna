import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { bands, cartouche } from './biberKit';
import { festoon, jamb, sillOn, sprigs, waved } from './biberTrim';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { tendrils } from './schillerPieces';
import { eaves, house, pipe } from './viertelKit';

/** Biberstraße 10 (about 1905): pale yellow with fields of grey roughcast, two bays of three sides on leafy corbels, frieze of leaves, bow hoods over shields, round gable. After a photograph of Commons, see photos.md. */

const Y: Mat = '#d9d0b6', G: Mat = '#cbcbc5', P: Mat = '#d2d1ca', D: Mat = 'sash#e3e2dc', LEAD: Mat = 'metal#66727a', DARK: Mat = 'metal#8b9092';
const L10 = 23.12, WIDE = [3.2, 11.56, 19.92], BAY = [7.45, L10 - 7.45], V: Array<[number, number]> = [[5.15, 7.2], [8.95, 11.7], [13.95, 16.2], [18.2, 20.4], [22.75, 24.6]];
const FACE: Array<[Pt2, Pt2, number]> = [[[-2.15, 0], [-1.2, 0.95], 0.48], [[-1.2, 0.95], [1.2, 0.95], 1.05], [[1.2, 0.95], [2.15, 0], 0.48]];
/** ledge round a bay */
const rim = (q: Part, m: Mat, x: number, y0: number, y1: number, e: number, k = 1): void => { const p: Pt2[] = [[-2.15 * k - e, 0], [-1.2 * k - e * 0.42, 0.95 * k + e], [1.2 * k + e * 0.42, 0.95 * k + e], [2.15 * k + e, 0]].map(([a, z]): Pt2 => [x + a, z]); for (let i = 0; i < 3; i++) { const [a, b] = [p[i], p[i + 1]]; q.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); q.quad(m, [a[0], y1, a[1]], [b[0], y1, b[1]], [x + (b[0] - x) * 0.6, y1, 0], [x + (a[0] - x) * 0.6, y1, 0]); q.quad(m, [b[0], y0, b[1]], [a[0], y0, a[1]], [x + (a[0] - x) * 0.6, y0, 0], [x + (b[0] - x) * 0.6, y0, 0], 0.72); } };
/** flat bow with level ends on hanging flowers, a shield under it */
const bow = (q: Part, x: number, h: number, y: number, rise: number): void => { waved(q, Y, x, h, y, rise, 0.34); for (const s of [-1, 1]) { bracket(q, Y, x + s * (h - 0.16), y - 0.42, y, 0, 0.26, 0.2); q.detail(0.08, () => { for (let k = 0; k < 4; k++) q.ball(Y, [x + s * (h - 0.16) + (k % 2) * 0.05, y - 0.5 - k * 0.14, 0.05], [0.07, 0.08, 0.05], 4); }); } if (h > 1) { q.box(Y, x - h + 0.3, x + h - 0.3, y - 0.35, y, 0, 0.05); cartouche(q, Y, x, y + rise * 0.25, 1.15, 0.85, 0.05); for (const s of [-1, 1]) sprigs(q, Y, x + s * 0.72, y - 0.12, 0.5, 0.26, 0.05); } else q.arc(Y, x, y + rise * 0.1, 0, rise * 0.55, 0, 0.06, 0, Math.PI, 8); };
const flutes = (q: Part, x: number, h: number, y0: number, y1: number): void => { q.box(Y, x - h, x + h, y0, y1, 0, 0.03); q.detail(0.08, () => { const n = Math.round((2 * h - 0.2) / 0.13); for (let k = 0; k < n; k++) q.box(Y, x - h + 0.1 + (k + 0.2) * ((2 * h - 0.2) / n), x - h + 0.1 + (k + 0.75) * ((2 * h - 0.2) / n), y0 + 0.06, y1 - 0.06, 0.03, 0.065); }); };
/** straight hood of the third floor with leaves in its frieze */
const shelf = (q: Part, x: number, h: number): void => { q.box(Y, x - h, x + h, 20.62, 21.05, 0, 0.05); q.box(Y, x - h - 0.1, x + h + 0.1, 21.05, 21.13, 0, 0.16, true); q.box(Y, x - h - 0.15, x + h + 0.15, 21.13, 21.23, 0, 0.25, true); q.box(LEAD, x - h - 0.16, x + h + 0.16, 21.23, 21.25, 0, 0.27); for (const s of [-1, 1]) { sprigs(q, Y, x + s * (h + 0.06), 20.75, 0.4, 0.34, 0.04); q.detail(0.08, () => q.limb(Y, [x + s * (h + 0.1), 20.6, 0.05], [x + s * (h + 0.12), 20.0, 0.02], 0.06, 0.02, 4)); } };
const pairs = (x: number): number[] => [x - 0.78, x + 0.78];
/** shield as high as a man on the foot of the corner pilasters, sheet-metal hood on it */
const arms = (q: Part, x: number): void => { q.prism(P, [[x - 0.42, 12.1], [x + 0.42, 12.1], [x + 0.55, 12.6], [x + 0.46, 13.6], [x + 0.5, 14.1], [x - 0.5, 14.1], [x - 0.46, 13.6], [x - 0.55, 12.6]], 0, 0.16); waved(q, P, x, 0.68, 14.1, 0.22, 0.34); q.detail(0.08, () => { for (const s of [-1, 1]) { q.arc(P, x + s * 0.46, 13.85, 0.05, 0.17, 0.1, 0.24, 0, Math.PI * 2, 8); q.arc(P, x + s * 0.48, 12.45, 0.04, 0.14, 0.08, 0.2, 0, Math.PI * 2, 8); q.limb(P, [x + s * 0.52, 13.6, 0.14], [x + s * 0.54, 12.6, 0.14], 0.06, 0.05, 4); for (let k = 0; k < 3; k++) q.ball(P, [x + s * 0.58, 13.4 - k * 0.3, 0.1], [0.07, 0.11, 0.07], 4); } }); };
/** fluted upper end of the corner pilasters */
const pilaster = (q: Part, x: number, w: number): void => { q.box(Y, x - w / 2, x + w / 2, 13.3, 25.0, 0, 0.09); q.box(P, x - w / 2, x + w / 2, 22.0, 22.35, 0.09, 0.13); tendrils(q, P, x - w / 2, x + w / 2, 22.17, 0.28, 0.32, 0.13); q.detail(0.08, () => { for (let k = 0; k < 5; k++) q.box(Y, x - w / 2 + 0.08 + k * ((w - 0.16) / 5) + 0.02, x - w / 2 + 0.08 + (k + 1) * ((w - 0.16) / 5) - 0.04, 22.45, 24.95, 0.09, 0.14); }); };
const win = (xs: number[], w: number, i: number): Array<{ x: number; w: number; lo: number; hi: number }> => xs.map((x) => ({ x, w, lo: V[i][0], hi: V[i][1] }));

const TWO = [...WIDE, ...BAY].flatMap(pairs).sort((a, b) => a - b), UP = WIDE.flatMap(pairs);
const big = { w: 1.95, sash: [4, 2] as [number, number] };
export const Bib10 = house({
  key: 'bib10', house: 'context-3009', photos: ['commons:Biberstraße 12.JPG'], top: 26.2, foot: 4.3, wall: Y, trim: Y, rough: Y, base: Y, sashes: D, ground: { course: 0.5, len: 9, deep: 0.06, foot: [0.45, 0.08, '#c5bfae'] },
  sides: [{
    edges: [0], L: L10, x: TWO,
    rows: { 2: { at: WIDE.map((x) => x / L10), ...big }, 3: { at: WIDE.map((x) => x / L10), ...big }, 4: { at: UP.map((x) => x / L10) }, 5: { at: UP.map((x) => x / L10) } },
    holes: [{ x: 10.55, w: 1.5, lo: 0, hi: 3.35, as: 'door', m: 'iron#2b2a28', light: 'glass', deep: 0.8, ring: 0 }, ...([[2.15, 2.8], [6.45, 2.7]] as Pt2[]).map(([x, w]): Hole => ({ x, w, lo: 0.4, hi: 3.7, as: 'shop', kind: 'art', m: DARK, cols: 2, ring: 0 })), { x: 15.35, w: 2.8, lo: 0.05, hi: 3.75, as: 'glazed', kind: 'art', m: DARK, cols: 2, ring: 0 }, { x: 19.85, w: 3.1, lo: 0.4, hi: 3.75, as: 'shop', kind: 'art', m: DARK, cols: 1, ring: 0 }],
    draw: (q, L) => {
      eaves(q, L, 26.18, 0.4, 0.5, -0.8, LEAD); veil(q, TWO, [[...V[0], 0.95]], 2); veil(q, WIDE, [[...V[1], 1.9], [...V[2], 1.9]], 4); veil(q, UP, [[...V[3], 0.95], [...V[4], 0.95]], 1);
      for (const x of TWO) { jamb(q, Y, x, 0.48, ...V[0], 0.09, 0.04); sillOn(q, Y, x, 0.62, V[0][0] - 0.02, 0.14); } for (const x of [...WIDE, ...BAY]) q.box(Y, x - 0.17, x + 0.17, 5.5, 7.2, 0, 0.05);
      bands(q, Y, 0, L, 8.95, 12.5, [...win(WIDE, 2.4, 1), ...BAY.map((x) => ({ x, w: 4.3, lo: 0, hi: 30 }))], 0.5, 0.045);
      // leaves round the house with a shield over every window, fields of yellow in the grey floors
      for (const [a, b] of [[0.9, 5.3], [9.6, 13.52], [17.82, L - 0.9]]) { q.box(P, a, b, 12.62, 13.24, 0, 0.05); tendrils(q, P, a, b, 12.93, 0.46, 0.5, 0.05); }
      for (const x of WIDE) {
        jamb(q, Y, x, 0.98, ...V[1], 0.13, 0.06); sillOn(q, Y, x, 1.18, V[1][0] - 0.02, 0.17); cartouche(q, P, x, 12.85, 0.75, 1.1, 0.1);
        q.wall(Y, x - 1.45, x + 1.45, 13.3, 17.0, win([x], 1.95, 2), 0.04, 0.05); jamb(q, Y, x, 0.98, ...V[2], 0.12, 0.09); flutes(q, x, 1.25, 13.42, 13.72); sillOn(q, Y, x, 1.3, V[2][0] - 0.02, 0.2); bow(q, x, 1.55, 16.75, 0.62);
        q.wall(Y, x - 1.55, x + 1.55, 17.95, 22.2, win(pairs(x), 1.0, 3), 0.04, 0.05); for (const u of pairs(x)) { jamb(q, Y, u, 0.5, ...V[3], 0.1, 0.08); sillOn(q, Y, u, 0.66, V[3][0] - 0.02, 0.18); shelf(q, u, 0.56); jamb(q, Y, u, 0.5, ...V[4], 0.1, 0.05); sillOn(q, Y, u, 0.66, V[4][0] - 0.02, 0.14); } sprigs(q, Y, x, 20.6, 0.5, 0.5, 0.06);
      }
      for (const x of [0.62, L - 0.62]) { pilaster(q, x, 1.1); arms(q, x); }
      q.detail(0.08, () => { for (const [a, b] of [[1.2, 5.3], [9.6, 13.52], [17.82, L - 1.2]]) { q.box(P, a, b, 25.1, 25.45, 0, 0.04); tendrils(q, P, a, b, 25.27, 0.3, 0.36, 0.04); } });
      for (const c of BAY) {
        for (const [i, [a, b, w]] of FACE.entries()) q.on([c + a[0], a[1]], [c + b[0], b[1]], (g, l) => {
          const x = l / 2, mid = i === 1; for (const [m, y0, y1] of [[Y, 8.2, 13.3], [mid ? Y : G, 13.3, 22.3], [mid ? Y : G, 22.3, 26.0]] as Array<[Mat, number, number]>) { const v = V.slice(1).filter(([lo]) => lo > y0 && lo < y1).map(([lo, hi]) => ({ x, w, lo, hi })); g.wall(m, 0, l, y0, y1, v, 0, 0.18); for (const o of v) g.casement(o, -0.18, D, mid ? 2 : 1, 2); }
          for (const [k, [lo, hi]] of V.entries()) if (k) { jamb(g, mid ? Y : D, x, w / 2, lo, hi, mid ? 0.11 : 0.05, 0.05); sillOn(g, Y, x, w / 2 + (mid ? 0.24 : 0.12), lo - 0.02, mid ? 0.18 : 0.12); if ((k + i) % 3 === 0) g.box('#cfcdc6', x - w / 2 + 0.05, x + w / 2 - 0.05, hi - (hi - lo) * 0.42, hi - 0.04, -0.3, -0.28); }
          bands(g, Y, 0, l, 8.95, 12.5, [{ x, w: w + 0.26, lo: V[1][0], hi: V[1][1] }], 0.5, 0.045); g.box(P, 0, l, 12.62, 13.24, 0, 0.05); tendrils(g, P, 0.05, l - 0.05, 12.93, 0.46, 0.5, 0.05); g.detail(0.08, () => { g.box(P, 0, l, 25.1, 25.45, 0, 0.04); tendrils(g, P, 0.03, l - 0.03, 25.27, 0.3, 0.36, 0.04); });
          if (mid) { cartouche(g, P, x, 12.85, 0.75, 1.1, 0.1); flutes(g, x, 0.8, 13.42, 13.72); bow(g, x, 0.92, 16.75, 0.5); shelf(g, x, 0.62); } else { flutes(g, x, 0.36, 16.45, 16.75); waved(g, Y, x, 0.45, 16.9, 0.2, 0.16); for (const s of [-1, 1]) festoon(g, Y, x + s * 0.44, 16.75, 0.22, 0.2, 0.03); }
        });
        for (const [y0, y1, e] of [[8.02, 8.2, 0.12], [8.2, 8.34, 0.2], [8.34, 8.48, 0.08], [22.2, 22.34, 0.08], [22.34, 22.46, 0.14], [25.6, 25.78, 0.12], [25.78, 26.02, 0.3], [26.02, 26.2, 0.44]]) rim(q, Y, c, y0, y1, e);
        // corbel in steps, leaves and flutes on its slope
        for (const [k, y] of [[0.93, 7.86], [0.78, 7.62], [0.6, 7.42]] as Pt2[]) rim(q, Y, c, y, y + (k > 0.9 ? 0.16 : 0.26), 0, k); for (const [a, b] of FACE) q.on([c + a[0] * 0.8, a[1] * 0.8], [c + b[0] * 0.8, b[1] * 0.8], (g, l) => tendrils(g, P, 0, l, 7.72, 0.28, 0.3, 0.0));
        // cap of sheet metal
        const r: Pt2[] = [[-2.45, 0], [-1.33, 1.25], [1.33, 1.25], [2.45, 0]]; for (let i = 0; i < 3; i++) { const [a, b] = [r[i], r[i + 1]]; q.quad(LEAD, [c + a[0], 26.21, a[1]], [c + b[0], 26.21, b[1]], [c + b[0] * 0.8, 27.3, b[1] * 0.45 - 0.25], [c + a[0] * 0.8, 27.3, a[1] * 0.45 - 0.25]); } q.quad(LEAD, [c - 1.96, 27.3, -0.25], [c - 1.064, 27.3, 0.31], [c + 1.064, 27.3, 0.31], [c + 1.96, 27.3, -0.25]);
      }
      // round gable with two arched windows
      const x = 11.56, f = (k: number, e = 0): Pt2 => { const a = -1 + (2 * k) / 20; return [x + a * (2.75 + e), 26.3 + (2.6 + e) * Math.max(0, 1 - Math.abs(a) ** 2.5) ** 0.62]; }, W = [-0.52, 0.52].map((d) => ({ x: x + d, w: 0.62, lo: 26.95, hi: 28.0 }));
      q.box(LEAD, x - 2.62, x + 2.62, 26.2, 28.98, -0.3, 0.02);
      q.prism(Y, [[x - 2.75, 26.1], [x + 2.75, 26.1], ...Array.from({ length: 21 }, (_, k) => f(20 - k))], -0.4, 0.1); for (let k = 0; k < 20; k++) { const a = f(k), b = f(k + 1), c = f(k, 0.15), d = f(k + 1, 0.15); q.prism(P, [a, b, d, c], -0.4, 0.22); q.quad(LEAD, [c[0], c[1] + 0.01, 0.24], [d[0], d[1] + 0.01, 0.24], [d[0], d[1] + 0.01, -1.0], [c[0], c[1] + 0.01, -1.0]); }
      for (const w of W) { const r = w.w / 2, t = Array.from({ length: 9 }, (_, k): Pt2 => [w.x + r * Math.cos((k * Math.PI) / 8), w.hi - r + r * Math.sin((k * Math.PI) / 8)]); q.prism('sash#3b464c', [[w.x - r, w.lo], [w.x + r, w.lo], ...t], 0.1, 0.11); q.arc(Y, w.x, w.hi - r, r, r + 0.11, 0.1, 0.2, 0, Math.PI, 9); for (const s of [-1, 1]) q.box(Y, w.x + s * (r + 0.055) - 0.055, w.x + s * (r + 0.055) + 0.055, w.lo, w.hi - r, 0.1, 0.2); q.box(D, w.x - 0.02, w.x + 0.02, w.lo, w.hi, 0.11, 0.14); q.box(D, w.x - r, w.x + r, w.lo + 0.6, w.lo + 0.64, 0.11, 0.14); } q.box(Y, x - 1.15, x + 1.15, 26.82, 26.95, 0.1, 0.3, true); q.on([x - 1, 0.1], [x + 1, 0.1], (g) => { waved(g, Y, 1, 0.95, 28.1, 0.22, 0.2); cartouche(g, P, 1, 28.3, 0.7, 0.45, 0.02); for (const s of [-1, 1]) festoon(g, P, 1 + s * 0.98, 28.0, 0.3, 0.3, 0.03); }); for (const s of [-1, 1]) sprigs(q, P, x + s * 1.75, 28.0, 0.8, 0.45, 0.11);
      // portal: deep frame with garlands, hood in a wave, shield
      for (const s of [-1, 1]) { q.box(Y, 10.55 + s * 0.98 - 0.22, 10.55 + s * 0.98 + 0.22, -0.4, 3.75, 0, 0.1); q.detail(0.08, () => { for (let k = 0; k < 9; k++) q.ball(P, [10.55 + s * (0.98 + (k % 2 ? 0.05 : -0.03)), 3.6 - k * 0.24, 0.1], [0.11 - k * 0.005, 0.13, 0.08], 5); }); } q.box(Y, 9.4, 11.7, 3.4, 4.15, 0, 0.1); waved(q, Y, 10.55, 1.38, 4.0, 0.62, 0.5); q.prism(Y, [[9.95, 4.1], [11.15, 4.1], [10.95, 4.55], [10.15, 4.55]], 0, 0.16); cartouche(q, P, 10.55, 3.95, 1.3, 0.8, 0.12); for (const s of [-1, 1]) bracket(q, Y, 10.55 + s * 1.12, 3.45, 4.0, 0.05, 0.34, 0.24);
      q.box('#2b2b2b', 11.92, 12.3, 3.1, 3.42, 0.06, 0.08); q.box('#e6e6e2', 11.94, 12.28, 3.12, 3.4, 0.08, 0.085); letters(q, '#2b2b2b', '10', 12.11, 3.27, 0.17, 0.087, 0.26, 0.004, true);
      // glass over the shops divided, blinds inside, board
      for (const [c, w] of [[2.15, 2.8], [6.45, 2.7], [15.35, 2.8], [19.85, 3.1]]) q.box(DARK, c - w / 2, c + w / 2, 2.45, 2.56, -0.22, -0.1); q.box('#b9bdbf', 15.3, 19.4, 4.0, 4.85, 0.07, 0.13, true); letters(q, '#25346b', 'UNIQA', 16.85, 4.42, 0.36, 0.132, 1.5, 0.006, false); letters(q, '#3a3d44', 'GeneralAgentur', 18.55, 4.38, 0.19, 0.132, 1.5, 0.006, false);
      q.box('#a7a58c', 4.12, 4.42, 1.4, 3.6, 0.1, 0.14); pipe(q, L - 0.1, 25.2, '#cfc8b2');
    },
  }],
  rows: plainRow([[4.3, 8.0, ...V[0]], [8.0, 13.3, ...V[1]], [13.3, 17.75, ...V[2]], [17.75, 22.3, ...V[3]], [22.3, 26.2, ...V[4]]], { w: 0.95, frame: 0, sash: [2, 2], sill: false, face: 'plain' }, [{ face: 'bands', course: 0.5, len: 9, deep: 0.06 }, {}, { wall: G }, { wall: G }, {}]),
  members: [{ is: 'cornice', y: [8.02, 8.48], d: 0.26, under: 'none' }, { is: 'belt', y: [22.2, 22.46], d: 0.14 }, { is: 'cornice', y: [25.6, 26.2], d: 0.5, under: 'none' }],
});
