import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { oriel } from './bayKit';
import { letters, type Hole } from './herrengassePieces';
import { cartouche } from './kaerntnerPieces';
import { plainRow } from './krugerPieces';
import { hood } from './ringHegel';
import { archway, corbels, IRON, OAK, scrolls, WHITE } from './ringPieces';
import { facing } from './ringSigns';
import { eaves, house } from './viertelKit';

/** Wollzeile 26 with Riemergasse 2 and Schulerstraße 21: white courses with friezes of brown terracotta, bays at the blunt corners, white pilasters on ochre below; after photographs of Commons and KartaView, see photos.md. */

const W: Mat = '#d0cec8', W2: Mat = '#d7d5cf', TC: Mat = '#93694a', TC2: Mat = '#ae845c', OC: Mat = '#bd9465';
const LIST = [[5.5, 10.1, 6.2, 8.65], [10.1, 14.7, 11.0, 13.2], [14.7, 19.1, 15.5, 17.5], [19.1, 24.9, 19.75, 21.5]] as const;
/** a frieze of brown panels with a white ring every other one */
const frieze = (q: Part, L: number, y0: number, y1: number, n: number, rings: boolean): void => {
  q.box(W2, 0, L, y0 - 0.1, y0, 0, 0.12, true); q.box(W2, 0, L, y1, y1 + 0.1, 0, 0.14, true); const u = L / n, m = (y0 + y1) / 2;
  for (let k = 0; k < n; k++) { const a = k * u + 0.09, b = (k + 1) * u - 0.09, c = (a + b) / 2, r = (y1 - y0) / 2; if (rings) { q.box(TC, a, c - r - 0.05, y0 + 0.05, y1 - 0.05, 0, 0.03); q.box(TC, c + r + 0.05, b, y0 + 0.05, y1 - 0.05, 0, 0.03); q.detail(0.1, () => { q.arc(W2, c, m, r * 0.55, r * 0.92, 0, 0.08, 0, Math.PI * 2, 12); q.ball(TC, [c, m, 0.03], r * 0.4, 5); }); } else { q.box(TC, a - 0.09, b + 0.09, y0, y1, 0, 0.03); q.detail(0.1, () => { const e = r - 0.03; for (const t of [0.2, 0.5, 0.8]) q.prism(TC2, [[a + (b - a) * t - e * 1.6, m], [a + (b - a) * t, m - e], [a + (b - a) * t + e * 1.6, m], [a + (b - a) * t, m + e]], 0.03, 0.06); }); } }
};
const white = (q: Part, L: number, xs: number[]): void => {
  const n = Math.max(1, Math.round(L / 1.55)), f = Math.max(1, Math.round(L / 2.4)); frieze(q, L, 4.98, 5.4, n, true); frieze(q, L, 10.12, 10.42, f, false); frieze(q, L, 14.72, 15.0, f, false); frieze(q, L, 22.15, 22.75, n, true);
  for (const x of xs) {
    hood(q, W2, W, x, 8.75, 'gable', { half: 1.02, h: 0.42, out: 0.42, relief: false }); for (const s of [-1, 1]) { q.box(W2, x + s * 0.76 - 0.1, x + s * 0.76 + 0.1, 6.2, 8.75, 0, 0.09, true); } q.box(W2, x - 0.95, x + 0.95, 6.02, 6.2, 0, 0.18, true);
    q.box(W2, x - 0.8, x + 0.8, 13.3, 13.62, 0, 0.08, true); q.detail(0.1, () => { for (let v = -0.78; v < 0.7; v += 0.27) q.box(W2, x + v, x + v + 0.14, 13.62, 13.74, 0, 0.18, true); }); q.box(W2, x - 0.98, x + 0.98, 13.74, 13.86, 0, 0.36, true); q.box(W2, x - 1.02, x + 1.02, 13.86, 13.94, 0, 0.42, true); for (const s of [-1, 1]) { q.box(W2, x + s * 0.74 - 0.09, x + s * 0.74 + 0.09, 11.0, 13.3, 0, 0.08, true); bracket(q, W2, x + s * 0.88, 13.0, 13.74, 0, 0.28, 0.14); } q.box(W2, x - 0.92, x + 0.92, 10.84, 11.0, 0, 0.17, true);
    for (const s of [-1, 1]) q.box(W2, x + s * 0.73 - 0.08, x + s * 0.73 + 0.08, 15.5, 17.6, 0, 0.07, true); q.box(W2, x - 0.84, x + 0.84, 17.6, 17.84, 0, 0.09, true); q.box(W2, x - 0.95, x + 0.95, 17.84, 17.98, 0, 0.3, true); q.box(W2, x - 0.9, x + 0.9, 15.34, 15.5, 0, 0.15, true);
    q.box(W2, x - 0.84, x + 0.84, 19.6, 19.75, 0, 0.14, true); for (const s of [-1, 1]) q.box(W2, x + s * 0.7 - 0.07, x + s * 0.7 + 0.07, 19.75, 21.58, 0, 0.06, true); q.box(W2, x - 0.77, x + 0.77, 21.5, 21.64, 0, 0.06, true); }
  // dentils and brackets under a deep dark eave
  q.detail(0.12, () => { for (let v = 0.06; v < L - 0.15; v += 0.36) q.box(W2, v, v + 0.19, 22.92, 23.06, 0, 0.16, true); }); corbels(q, W2, 0.05, L - 0.05, 23.2, 23.75, 0.62, 0.46, 0.17);
  eaves(q, L, 24.45, 1.28, 0.9, -0.6, 'metal#54575a');
};
/** white pilasters with ochre between them */
const piers = (q: Part, L: number, at: number[]): void => { q.box(OC, 0, L, 4.05, 4.45, 0, 0.03); q.box(W2, 0, L, 4.45, 4.62, 0, 0.16, true); q.box(W2, 0, L, 4.62, 4.86, 0, 0.26, true); for (const x of at) { q.box(W2, x - 0.22, x + 0.22, -0.6, 4.3, 0, 0.14, true); q.box(W2, x - 0.27, x + 0.27, 4.1, 4.45, 0, 0.19, true); q.box('#b4b1aa', x - 0.26, x + 0.26, -0.6, 0.55, 0, 0.18, true); } };
const pane = (x: number, w: number, kind: Hole['kind'], o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.6, hi: 3.75, as: 'shop', kind, m: 'metal#2f3032', ring: 0, deep: 0.28, ...o });
/** the slender bay of a corner: lions and garlands of terracotta under its windows */
const bay26 = (q: Part, L: number): void => {
  const c = L / 2, h = 1.08, D = 0.62; oriel(q, { c, half: h, out: D, slant: 0.12, y0: 5.55, y1: 18.3, floors: [[6.35, 9.15], [11.15, 13.7], [15.6, 17.8]], wall: W2, trim: W2, sash: WHITE, n: 2, w: 0.82, cols: 1, rows: 3, side: 0.36, ledges: false, more: (p, l) => { for (const [a, b] of [[6.2, 9.4], [11.0, 13.95], [15.45, 18.0]]) for (const x of [0.1, l / 2, l - 0.1]) p.box(W2, x - 0.08, x + 0.08, a, b, 0, 0.07, true);
    for (const [a, b, d] of [[9.45, 9.65, 0.12], [10.5, 10.62, 0.14], [14.0, 14.2, 0.12], [15.2, 15.32, 0.14]]) p.box(W2, -0.05, l + 0.05, a, b, 0, d, true); for (const y of [9.72, 14.27]) { p.box(TC2, 0.12, l - 0.12, y, y + 0.72, 0, 0.03); p.detail(0.1, () => { cartouche(p, TC2, l / 2, y + 0.36, 0.55, 0.07); for (const s of [-1, 1]) { p.ball(TC2, [l / 2 + s * 0.55, y + 0.34, 0.07], [0.24, 0.17, 0.09], 6); p.ball(TC2, [l / 2 + s * 0.8, y + 0.48, 0.09], [0.1, 0.12, 0.08], 6); scrolls(p, TC2, l / 2 + (s < 0 ? -0.95 : 0.4), l / 2 + (s < 0 ? -0.4 : 0.95), y + 0.12, 0.12, 0.05); } }); p.box(TC, 0.02, l - 0.02, y + 0.76, y + 0.92, 0, 0.09, true); }
    p.box(TC2, 0.1, l - 0.1, 5.68, 6.08, 0, 0.03); p.detail(0.1, () => { mask(p, TC2, l / 2, 5.9, 0.05, 0.34); for (const s of [-1, 1]) scrolls(p, TC2, l / 2 + (s < 0 ? -0.9 : 0.25), l / 2 + (s < 0 ? -0.25 : 0.9), 5.88, 0.26, 0.05); }); p.box(W2, -0.03, l + 0.03, 6.12, 6.24, 0, 0.12, true); } });
  const f: Pt2[] = [[c - h - 0.12, 0], [c - h, D], [c + h, D], [c + h + 0.12, 0]]; for (const [y, d, k] of [[5.3, 0.06, 0.14], [5.12, -0.08, 0.18]]) f.slice(1).forEach((b, i) => q.on(f[i], b, (p, l) => p.box(W2, 0, l, y, y + k, -0.4, d, true)));
  q.prism(W2, [[c - h - 0.1, 18.58], [c + h + 0.1, 18.58], [c, 19.05]], 0, D + 0.12); corbels(q, W2, c - h, c + h, 4.7, 5.12, 0.45, 0.42, 0.18);
};
const RIEM = [2.4, 6.2, 9.27, 12.34, 15.4, 18.47, 21.54, 24.6, 28.4], WOLL = [2.35, 5.85, 9.1, 12.35, 15.55, 18.8, 22.3], SCHU = [2.35, 5.85, 9.1, 12.4, 15.65, 18.9, 22.4];
const between = (xs: number[], L: number): number[] => [0.24, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), L - 0.24];
const gate = (x: number): Hole => ({ x, w: 1.8, lo: -1, hi: 3.7, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.5 });
const portal = (q: Part, x: number, n: string): void => { archway(q, W2, x, 1.8, 3.7, { rim: 0.24, d: 0.14, impost: 0.14, key: 0.3 }); for (const s of [-1, 1]) q.box(W2, x + s * 1.02 - 0.12, x + s * 1.02 + 0.12, -0.6, 2.8, 0, 0.14, true); q.box('#24304c', x + 1.2, x + 1.5, 2.7, 3.0, 0.03, 0.06, true); letters(q, '#e6e6e2', n, x + 1.35, 2.85, 0.17, 0.062, 0.24, 0.003, true); };
export const Wz26 = house({
  key: 'wz26', house: 'context-379', photos: ['commons:Riemergasse 2.jpg', 'commons:Wien 01 Wollzeile a.jpg', 'kartaview:2141532', 'commons:Riemergasse (Vienne) août 2019.jpg'], top: 24.9, foot: 4.9, wall: W, trim: W2, base: OC, rough: W, sashes: WHITE, ground: { trim: OC, course: 0.52, len: 60, deep: 0.03, from: 0.6, to: 4.0, foot: [0.55, 0.06, '#aaa7a0'] },
  sides: [
    { edges: [8], L: 30.84, x: RIEM, holes: RIEM.map((x, i) => (i === 4 ? gate(x) : pane(x, i === 0 || i === 8 ? 2.1 : 1.5, i < 2 ? 'beauty' : 'fashion'))), draw: (q, L) => { white(q, L, RIEM); piers(q, L, between(RIEM, L)); portal(q, RIEM[4], '2'); for (const i of [0, 1]) letters(q, '#e2e0da', 'DON + MARIA', RIEM[i], 3.45, 0.17, -0.12, 1.25, 0.004, false); q.box('#24304c', L - 1.05, L - 0.35, 4.12, 4.32, 0.03, 0.06, true); letters(q, '#e6e6e2', 'Riemergasse', L - 0.7, 4.22, 0.1, 0.062, 0.6, 0.003, true); } },
    { edges: [9], L: 3.16, x: [1.58], rows: { 1: null, 2: null, 3: null, 4: { w: 1.6, sash: [2, 2] } }, holes: [pane(1.58, 1.9, 'fashion', { as: 'glazed', lo: -1, hi: 3.2, m: 'metal#8b8d8e' })], draw: (q, L) => { white(q, L, []); piers(q, L, [0.2, L - 0.2]); bay26(q, L); q.box('#c9c9c7', 0.55, 2.6, 3.0, 3.62, 0.1, 0.3, true); letters(q, '#4d4f52', 'très chic', 1.58, 3.31, 0.32, 0.305, 1.6, 0.02, false); q.box(W2, 0.72, 2.44, 19.6, 19.75, 0, 0.14, true); } },
    { edges: [0], L: 24.63, x: WOLL, holes: [pane(2.35, 2.1, 'fashion'), pane(5.85, 1.7, 'fashion'), pane(9.1, 1.5, 'fashion'), gate(12.35), pane(15.55, 2.5, 'sweets', { as: 'glazed', cols: 2, m: 'sash#8a6a3f' }), pane(18.8, 1.9, 'sweets', { m: 'sash#8a6a3f' }), pane(22.3, 2.0, 'gift')],
      draw: (q, L) => { white(q, L, WOLL); piers(q, L, between(WOLL, L)); portal(q, WOLL[3], '26'); letters(q, '#4d4f52', 'très chic', 2.35, 4.24, 0.24, 0.035, 1.5, 0.01, false);
        // the confectioner: a yellow sign on end, an awning with letters
        const Y: Mat = '#d0a82c'; facing(q, 13.95, 0.35, 1.0, (p, l) => { p.box(Y, 0, l, 4.7, 8.6, -0.06, 0, true); [...'BONBONS'].forEach((c, i) => letters(p, '#9c2a20', c, l / 2, 8.28 - i * 0.53, 0.4, 0.004, l * 0.62, 0.004, true)); }); for (const y of [4.75, 8.5]) q.box(IRON, 13.92, 13.98, y, y + 0.05, 0, 1.0);
        const C: Mat = 'fabric#cbbd97'; q.quad(C, [14.1, 3.3, 1.15], [20.1, 3.3, 1.15], [20.1, 3.85, 0.16], [14.1, 3.85, 0.16]); q.quad(C, [14.1, 3.02, 1.15], [20.1, 3.02, 1.15], [20.1, 3.3, 1.15], [14.1, 3.3, 1.15]); q.quad(C, [14.1, 3.3, 1.145], [14.1, 3.85, 0.16], [20.1, 3.85, 0.16], [20.1, 3.3, 1.145]); letters(q, '#6a4a2c', 'REIMER   LEBKUCHEN  BONBONS  SCHOKOLADEN', 17.1, 3.16, 0.17, 1.155, 5.4, 0.004, true);
        letters(q, '#3d5a3a', 'CANNA PHARM', 22.3, 4.24, 0.22, 0.035, 1.9, 0.01, false); } },
    { edges: [6], L: 24.75, x: SCHU, holes: [pane(2.35, 1.6, 'generic'), pane(5.85, 1.5, 'generic'), pane(9.1, 1.5, 'generic'), gate(12.4), pane(15.65, 1.9, 'florist', { as: 'glazed' }), pane(18.9, 1.5, 'florist'), pane(22.4, 1.6, 'fashion')], draw: (q, L) => { white(q, L, SCHU); piers(q, L, between(SCHU, L)); portal(q, SCHU[3], '21'); letters(q, '#3a4a3c', 'MONO', 15.65, 4.24, 0.28, 0.035, 1.3, 0.01, false); } },
    { edges: [7], L: 3.02, x: [1.51], rows: { 1: null, 2: null, 3: null, 4: { w: 1.6, sash: [2, 2] } }, holes: [pane(1.51, 1.8, 'beauty', { as: 'glazed', lo: -1, hi: 3.2 })], draw: (q, L) => { white(q, L, []); piers(q, L, [0.2, L - 0.2]); bay26(q, L); q.box(W2, 0.65, 2.37, 19.6, 19.75, 0, 0.14, true); } },
  ],
  rows: plainRow(LIST, { w: 1.2, frame: 0, sash: [2, 3], sill: false, face: 'joints', course: 0.42, len: 60, deep: 0.02 }, [{ sash: [2, 3] }, {}, { sash: [2, 2] }, { sash: [2, 2] }]),
  members: [{ is: 'cornice', y: [23.75, 23.98], d: 0.72, under: 'none' }, { is: 'cornice', y: [23.98, 24.45], d: 1.28, under: 'none', m: 'metal#45484a' }],
});
