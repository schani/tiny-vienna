import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll, shrub, volute } from '../../heroes/palaceKit';
import { leaf, mask } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import { S } from './boersegasseA';
import { letters } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { base, none, placed, roofed, share } from './ringKit';
import { ledge, number } from './suedwestKit';

/** Börsegasse 12: yellow house of the 1870s with light dressings, seven axes, a long balcony before the middle three. The piece stands on the plane z = 0 of the front, metres from its left end. */

const W = { wall: '#cbb688', trim: '#d0c6ae', sash: 'sash#e2e1dc', foot: '#b9ab88', wood: 'sash#6b5a3c', grey: 'metal#8f9493' } as const, T = W.trim, K = W.wall;
const L = 26.35, X = [2.75, 6.7, 9.85, 13.05, 16.22, 19.43, 23.4], BIG = [0, 3, 6], r = (i: number): number => (BIG.includes(i) ? 1.02 : 0.7), top = (i: number): number => (BIG.includes(i) ? 4.52 : 4.2);
const axis = (q: Part): void => { for (const x of X) stamp(q, 'b12 axis', x, 0, 0, (t) => {
  // first storey: moulded frame with ears
  panel(t, T, -0.77, 0.77, 6.34, 8.77, 0, 0.22, 0.12); for (const s of [-1, 1]) t.box(T, s * 0.8 - 0.08, s * 0.8 + 0.08, 8.5, 8.77, 0, 0.14); t.box(T, -0.3, 0.3, 8.77, 8.84, 0, 0.13);
  // second: fluted half columns with scrolls on pedestals, discs in the frieze, a gable
  for (const s of [-1, 1]) { const c = s * 0.9; t.box(T, c - 0.26, c + 0.26, 9.9, 10.92, 0, 0.36); t.box(T, c - 0.3, c + 0.3, 10.86, 11.0, 0, 0.42); t.curve(() => t.lathe(T, [[0.23, 11.0], [0.23, 11.08], [0.19, 11.16], [0.17, 11.24], [0.15, 13.5], [0.18, 13.56]], c, 0.16, 14)); t.detail(0.06, () => { for (let k = -2; k < 3; k++) { const a = k * 0.42; t.box('#a99f88', c + Math.sin(a) * 0.165 - 0.012, c + Math.sin(a) * 0.165 + 0.012, 11.35, 13.4, 0.16 + Math.cos(a) * 0.145, 0.16 + Math.cos(a) * 0.168); } }); t.box(T, c - 0.21, c + 0.21, 13.66, 13.76, 0, 0.38); for (const f of [-1, 1] as const) volute(t, T, c + f * 0.16, 13.57, 0.28, 0.11, f, 0.07, 1.5); }
  t.box(T, -0.68, 0.68, 13.34, 13.8, 0, 0.1); t.detail(0.08, () => { for (let k = -3; k < 4; k++) t.arc('#b9ae96', k * 0.17, 13.58, 0, 0.06, 0.1, 0.115, 0, Math.PI * 2, 8); }); for (const s of [-1, 1]) t.box(T, s * 0.63 - 0.07, s * 0.63 + 0.07, 11.0, 13.34, 0, 0.08); t.box(T, -0.64, 0.64, 10.05, 11.0, 0, 0.07); panel(t, T, -0.5, 0.5, 10.2, 10.82, 0.07, 0.06, 0.03); ledge(t, T, 0.66, 11.06, 0.2);
  t.box(T, -1.12, 1.12, 13.76, 14.3, 0, 0.32); roofed(t, T, 0.9, 13.9, 14.6, { out: 0.62, rise: 0.66, brackets: 0 }); t.prism('#b3a88f', [[-0.7, 14.72], [0.7, 14.72], [0, 15.08]], 0, 0.13);
  // third: frame, tall brackets, a round hood; sill on two consoles
  panel(t, T, -0.76, 0.76, 15.9, 18.22, 0, 0.21, 0.12); for (const s of [-1, 1]) { t.box(T, s * 0.84 - 0.1, s * 0.84 + 0.1, 15.9, 18.7, 0, 0.07); scroll(t, T, s * 0.84, 17.9, 18.72, 0.05, 0.4, 0.17); t.detail(0.08, () => leaf(t, T, [s * 0.84, 18.0], [s * 0.84, 17.7], 0.16, 0.07, 0.1, 0, true)); scroll(t, T, s * 0.8, 15.28, 15.78, 0, 0.3, 0.28); } t.box(T, -0.74, 0.74, 18.22, 18.62, 0, 0.09); t.dentils(T, -0.72, 0.72, 18.52, 18.62, 0.09, 0.08, 0.11); ledge(t, T, 1.1, 15.92, 0.38); roofed(t, T, 0.78, 18.5, 18.98, { out: 0.56, rise: 0.62, round: true, brackets: 0 });
  // fourth: frame with ears under a level hood
  panel(t, T, -0.66, 0.66, 20.58, 22.58, 0, 0.19, 0.11); for (const s of [-1, 1]) t.box(T, s * 0.68 - 0.09, s * 0.68 + 0.09, 22.2, 22.58, 0, 0.13); t.box(T, -0.68, 0.68, 22.58, 22.9, 0, 0.08); t.dentils(T, -0.66, 0.66, 22.8, 22.9, 0.08, 0.07, 0.1); t.run([[-0.92, 0], [0.92, 0]], [[0, 22.88], [0.2, 22.92], [0.4, 23.06], [0.44, 23.2], [0, 23.25]], T);
}); };
/** long balcony on four consoles */
const balcony = (q: Part): void => {
  const a = 7.55, b = 18.5, d = 1.15, y = 10.24, h = 0.95, o: Pt2[] = [[a, 0], [a, d], [b, d], [b, 0]], P = [a + 0.24, 11.18, 14.76, b - 0.24]; q.run(o, [[-0.12, y - 0.42], [-0.04, y - 0.4], [0, y - 0.26], [0.1, y - 0.18], [0.16, y - 0.08], [0.16, y], [-d, y + 0.02]], T); q.quad(T, [a + 0.1, y - 0.42, 0], [b - 0.1, y - 0.42, 0], [b - 0.1, y - 0.42, d - 0.12], [a + 0.1, y - 0.42, d - 0.12], 0.62);
  for (const x of [7.95, 11.2, 14.7, 18.1]) stamp(q, 'b12 console', x, 0, 0, (t) => { scroll(t, T, 0, 8.72, 9.84, 0.04, 1.02, 0.44); t.detail(0.1, () => { for (const f of [-1, 1] as const) volute(t, T, f * 0.17, 9.5, 0.72, 0.22, f, 0.12, 1.5); leaf(t, T, [0, 8.95], [0, 9.5], 0.4, 0.55, 0.3, 0, true); leaf(t, T, [0, 8.85], [0, 8.5], 0.3, 0.05, 0.16, 0, true); }); });
  for (const [i, x] of P.entries()) { q.box(T, x - 0.24, x + 0.24, y, y + h, d - 0.42, d); q.box(T, x - 0.28, x + 0.28, y + h - 0.12, y + h + 0.02, d - 0.46, d + 0.04); if (i < 3) q.balustrade(T, x + 0.24, P[i + 1] - 0.24, y, h * 0.97, d - 0.2, 0.28, 0.2); } for (const s of [-1, 1]) q.on(s < 0 ? [a + 0.05, 0] : [b - 0.05, d - 0.42], s < 0 ? [a + 0.05, d - 0.42] : [b - 0.05, 0], (t, l) => t.balustrade(T, 0, l, y, h * 0.97, -0.14, 0.28, 0.2));
  // thin rail of iron over it
  q.run([[a + 0.1, 0.05], [a + 0.1, d - 0.2], [b - 0.1, d - 0.2], [b - 0.1, 0.05]], [[0, y + h + 0.24], [0.025, y + h + 0.24], [0.025, y + h + 0.265], [0, y + h + 0.265]], 'metal#c9c9c4'); for (const x of [a + 0.12, 9.4, 11.18, 13, 14.76, 16.6, b - 0.12]) q.limb('metal#c9c9c4', [x, y + h, d - 0.2], [x, y + h + 0.26, d - 0.2], 0.013, 0.013, 4);
};
const wave = (q: Part, y0: number, y1: number): void => q.detail(0.07, () => { const n = Math.round(L / 0.46), h = (y1 - y0) * 0.3, y = (y0 + y1) / 2; for (let k = 0; k < n; k++) { const x = ((k + 0.5) * L) / n; q.arc('#b5a98f', x, y, h * 0.62, h, 0, 0.03, -0.6, Math.PI * 1.25, 7); q.limb('#b5a98f', [x - h * 0.6, y - h * 0.6, 0.015], [x - 0.23, y - h, 0.015], 0.018, 0.014, 3); } });
const no12 = base([{ top: 5.72, wall: K, trim: T, rough: K, course: 0.43, len: 1.15, deep: 0.08, foot: [0.62, 0.12, W.foot], a: 0, b: L, holes: X.map((x, i) => i === 3 ? { x, w: 2.04, lo: 0, hi: top(3), arch: true, as: 'door' as const, m: 'sash#8a7650', light: 'glass' as const, ring: 0.16, out: 0.1, wedge: 0.72 } : { x, w: 2 * r(i), lo: 0, hi: top(i), arch: true, as: 'none' as const, open: true, ring: 0.16, out: 0.1, wedge: 0.72 }) }], (q) => {
  for (const [i, x] of X.entries()) if (i !== 3) stamp(q, `b12 arch ${r(i)}`, x, 0, 0, (t) => { const w = r(i), s = top(i) - w; t.arc(T, 0, s, w, w + 0.16, 0, 0.11, 0, Math.PI, 14); for (const e of [-1, 1]) t.box(T, e * (w + 0.08) - 0.08, e * (w + 0.08) + 0.08, 0, s, 0, 0.11); });
  for (const i of BIG) stamp(q, 'b12 key', X[i], 0, 0, (t) => { t.prism(T, [[-0.2, 4.5], [0.2, 4.5], [0.34, 5.5], [-0.34, 5.5]], 0, 0.3); t.box(T, -0.4, 0.4, 5.46, 5.66, 0, 0.38); t.detail(0.1, () => { mask(t, T, 0, 5.0, 0.3, 0.62, true); leaf(t, T, [0, 5.1], [0, 5.5], 0.44, 0.3, 0.14, 0, true); }); });
  // fronts of glass in the depth of the arches; i: axis, d: parts across, board: colour between door and arch
  const fill = (i: number, m: string, glass: string, bars: number[], board?: [string, number, number]): void => { const x = X[i], w = 2 * r(i), z = -0.34; q.pane({ x, w, lo: 0, hi: top(i), arch: true }, z, m, 1, 0, 0.07, glass); for (const y of bars) q.box(m, x - w / 2, x + w / 2, y - 0.045, y + 0.045, z - 0.02, z + 0.07); if (board) q.box(board[0], x - w / 2 + 0.05, x + w / 2 - 0.05, board[1], board[2], z, z + 0.05); };
  fill(0, 'sash#7d766a', '#3d3f3f', [], ['#55544f', 0.02, 3.36]); q.box('#8d7d56', X[0] - 0.98, X[0] + 0.98, 3.0, 3.36, -0.29, -0.25); panel(q, 'sash#a08a5c', X[0] - 0.45, X[0] + 0.42, 0.02, 2.28, -0.29, 0.07, 0.05); q.box('#2d2e2d', X[0] - 0.38, X[0] + 0.35, 0.05, 2.2, -0.29, -0.27);
  fill(1, W.sash, '#3b4245', [2.2, 3.08]); q.box(W.sash, X[1] - 0.05, X[1] + 0.05, 0, 2.2, -0.34, -0.26); for (const s of [-1, 1]) q.box('#c8cbc8', X[1] + s * 0.33 - 0.22, X[1] + s * 0.33 + 0.22, 0.1, 1.95, -0.34, -0.325);
  fill(2, W.sash, '#33383a', [3.02], ['#cfd1d0', 2.08, 3.0]); q.box('#7f8684', X[2] - 0.66, X[2] + 0.66, 0.02, 2.08, -0.34, -0.31); for (const s of [-1, 1]) panel(q, '#767d7b', X[2] + s * 0.33 - 0.31, X[2] + s * 0.33 + 0.31, 0.08, 2.04, -0.31, 0.06, 0.02);
  fill(4, W.grey, '#343a3c', [2.45, 3.0]);
  fill(5, W.grey, '#3a4244', [2.95, 3.32], ['#a9b3ad', 2.1, 2.9]); fill(6, W.grey, '#3a4244', [2.2, 2.95, 3.42], ['#a9b3ad', 2.26, 2.9]); q.box(W.grey, X[6] - 0.2, X[6] - 0.13, 0, 2.2, -0.34, -0.26); q.box(W.grey, X[6] - 0.02, X[6] + 0.05, 2.95, 3.42, -0.34, -0.27); for (const i of [0, 1, 2, 4, 5, 6]) q.box('#96907f', X[i] - r(i), X[i] + r(i), -0.3, 0.06, -0.34, 0.0);
  // moulding of the plinth, signs, lamps, tubs with shrubs
  { let a = 0; for (const [i, x] of [...X.entries(), [7, L + 0.86] as [number, number]]) { const b = Math.min(L, x - (i < 7 ? r(i) + 0.17 : 0)); if (b - a > 0.1) { q.run([[a, 0], [a, 0.08], [b, 0.08], [b, 0]], [[0, 1.0], [0.1, 1.04], [0.1, 1.2], [0.02, 1.3]], T); } a = x + r(i) + 0.17; } } number(q, X[3], 3.44, '12', '#d9d8d2', -0.1); q.box('#c4b48a', 14.95, 15.25, 1.5, 2.4, 0.08, 0.1); q.box('#b7a266', 11.4, 11.72, 1.35, 2.25, 0.08, 0.11); bluePlate(q, L - 0.72, 3.4, 0.09, 'Börsegasse', undefined, 0.8);
  for (const x of [17.55, 18.45, 20.55, 21.95, 24.6]) { q.limb('metal#8c8c88', [x, 5.2, 0.05], [x, 5.36, 0.75], 0.018, 0.018, 4); q.box('metal#8c8c88', x - 0.1, x + 0.1, 5.2, 5.4, 0.7, 0.86); } for (const x of [17.75, 21.4, 25.35]) { q.prism('#6f6a5f', [[x - 0.26, 0], [x + 0.26, 0], [x + 0.32, 0.5], [x - 0.32, 0.5]], 0.34, 0.92); shrub(q, 'leaf#3f4c33', [x, 0.98, 0.63], [0.36, 0.52, 0.32]); }
  axis(q); balcony(q); wave(q, 5.84, 6.18); for (const s of [0, 1]) for (let k = 0; k < 31; k++) { const y = 10.05 + k * 0.432; if (y > 19.6 && y < 20.6) continue; if (y > 23) break; const w = k % 2 ? 0.52 : 0.8; q.box(T, s ? L - w : 0, s ? L : w, y + 0.02, y + 0.412, 0, 0.1); } q.limb(K, [21.35, 0.1, 0.12], [21.35, 9.5, 0.12], 0.05, 0.05, 6);
});
const N12: FrontPlan = {
  house: 'context-1901', photos: ['commons:Börsegasse 14.JPG'], shop: -1, open: true, top: 24.7, wall: K, trim: T, sashes: W.sash, rough: K, lines: [{ edges: [5], at: share(X, L) }],
  rows: [none, { y: [5.72, 9.9], lo: 6.36, hi: 8.56, w: 1.12, frame: 0, sill: false, face: 'rough', course: 0.43, len: 1.15, deep: 0.06 }, { y: [9.9, 15.3], lo: 11.06, hi: 13.32, w: 1.12, frame: 0, sill: false, face: 'joints', course: 0.43 }, { y: [15.3, 20.1], lo: 15.92, hi: 18.02, w: 1.1, frame: 0, sill: false, face: 'joints', course: 0.43 }, { y: [20.1, 24.7], lo: 20.6, hi: 22.4, w: 0.96, frame: 0, sill: false, face: 'joints', course: 0.43 }],
  members: [...placed(S, [['No12', 0]]), { is: 'belt', y: [5.7, 5.84], d: 0.14 }, { is: 'belt', y: [6.18, 6.36], d: 0.18 }, { is: 'cornice', y: [9.3, 9.96], d: 0.5, under: 'corbels', step: 0.4 }, { is: 'belt', y: [10.86, 11.0], d: 0.1 }, { is: 'belt', y: [20.08, 20.58], d: 0.18, teeth: true }, { is: 'belt', y: [23.3, 23.46], d: 0.12, teeth: true }, { is: 'cornice', y: [23.5, 24.7], d: 1.05, under: 'corbels', step: 0.62, roof: 'metal#7a7568' }],
};
export const frontsD: FrontPlan[] = [N12];
export const boerseD: Pieces = { boerseNo12: no12 };
