import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { bands, boxBay, cartouche, headPanel, IRONS } from './biberKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { rolled, veil } from './opernPieces';
import { blocks } from './ringPieces';
import { jamb, sillOn, tendrils } from './schillerPieces';
import { eaves, house, pipe } from './viertelKit';

/** Biberstraße 4 (about 1905): yellow, two towers with balconies between them over four storeys, heads on the piers, gable. After photographs of Commons, see photos.md. */

const W: Mat = '#d5c79e', S: Mat = '#d9cca5', L0: Mat = '#d2c49b', D: Mat = 'sash#e2e0d8', G: Mat = 'iron#2c3a34', LEAD: Mat = 'metal#6b6a64';
const C = 14.0, X = [1.7, 4.2, 6.65, C - 1.25, C + 1.25, 21.4, 24.2], OUT = [0, 1, 2, 5, 6], T = [C - 4.42, C + 4.42], H = 1.2, Z = 1.05;
const V: Array<[number, number]> = [[4.95, 7.05], [8.75, 10.85], [12.55, 14.5], [16.1, 17.95], [20.0, 21.6]];
/** iron rail: upright bars, a row of rings above, two garlands of leaves; from x0 to x1 at z */
const rail = (q: Part, x0: number, x1: number, y: number, z: number, h = 0.95, green = true): void => {
  for (const [v, t] of [[0.08, 0.02], [h - 0.17, 0.015], [h, 0.028]]) q.box(G, x0, x1, y + v - t, y + v + t, z - 0.02, z + 0.02); q.detail(0.06, () => { const n = Math.round((x1 - x0) / 0.14), u = (x1 - x0) / n; for (let k = 0; k <= n; k++) q.box(G, x0 + k * u - 0.01, x0 + k * u + 0.01, y, y + h + (k % 4 ? 0 : 0.08), z - 0.01, z + 0.01); for (let k = 0; k < n; k += 2) q.arc(G, x0 + (k + 0.5) * u + u * 0.5, y + h - 0.085, 0.03, 0.055, z - 0.008, z + 0.012, 0, Math.PI * 2, 6); });
  if (green && x1 - x0 > 2) q.detail(0.08, () => { for (const c of [x0 + (x1 - x0) * 0.27, x0 + (x1 - x0) * 0.73]) for (let k = 0; k < 13; k++) { const a = Math.PI + (k * Math.PI) / 12; q.ball(G, [c + Math.cos(a) * 0.8, y + h - 0.2 + Math.sin(a) * 0.52, z + 0.03], [0.07, 0.05, 0.025], 4); } });
};
const scrolls = (q: Part, x: number, y: number, h: number, d: number, w: number): void => { bracket(q, S, x, y - h, y, 0, d, w); q.box(S, x - w / 2 - 0.05, x + w / 2 + 0.05, y - 0.14, y, 0, d + 0.05, true); q.detail(0.08, () => { for (let k = -1; k <= 1; k++) q.limb(S, [x + (k * w) / 3, y - h, 0.08], [x + (k * w) / 3, y - h - 0.22, 0.03], 0.04, 0.03, 4); }); };
/** what stands round a window, storey by storey */
const trimmed = (q: Part, x: number, w: number, only?: number): void => {
  const h = w / 2; for (const [i, [lo, hi]] of V.entries()) if (only === undefined || i <= only) { jamb(q, S, x, h, lo, hi, 0.1, 0.05); q.box(LEAD, x - h - 0.2, x + h + 0.2, lo - 0.06, lo, 0, 0.17); q.box(S, x - h - 0.16, x + h + 0.16, lo - 0.18, lo - 0.06, 0, 0.13, true); }
  q.box(S, x - h - 0.1, x + h + 0.1, 7.28, 7.72, 0, 0.05); tendrils(q, S, x - h, x + h, 7.5, 0.3, 0.32, 0.05); q.box(S, x - h - 0.16, x + h + 0.16, 7.72, 7.8, 0, 0.12, true);
  for (const s of [-1, 1]) { q.box(S, x + s * h * 0.75 - h * 0.34, x + s * h * 0.75 + h * 0.34, 8.0, 8.5, 0, 0.05); blocks(q, S, x + s * h * 0.75 - h * 0.34, x + s * h * 0.75 + h * 0.34, 7.9, 8.0, 0.07, 0.11); }
  if (only === undefined || only > 2) { cartouche(q, S, x, 15.42, w * 1.05, 0.62, 0.02); q.box(S, x - h - 0.08, x + h + 0.08, 15.06, 15.1, 0, 0.06); q.box(S, x - h - 0.08, x + h + 0.08, 15.74, 15.78, 0, 0.06); q.detail(0.08, () => { const n = 6, u = (w + 0.1) / n; for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const a = x - h - 0.05 + (k + 0.5) * u; q.limb(S, [a - (u / 2) * s * 0.8, 14.72, 0.03], [a + (u / 2) * s * 0.8, 14.92, 0.03], 0.018, 0.018, 3); } }); }
  q.detail(0.08, () => { for (const y of [18.2, 18.42]) { const n = 7; for (let k = 0; k < n; k++) q.ball(S, [x - h + (w * (k + 0.5)) / n, y, 0.03], [0.05, 0.07, 0.04], 4); } q.box(S, x - h, x + h, 18.28, 18.32, 0, 0.05); });
};
const head = (q: Part, x: number, w = 0.52): void => { q.box(W, x - w / 2, x + w / 2, 12.2, 18.85, 0, 0.06); headPanel(q, S, x, 18.05, 1.9, w * 0.85, 0.06); q.box(S, x - w / 2 - 0.04, x + w / 2 + 0.04, 18.6, 18.75, 0, 0.16, true); };
const tower = (q: Part, x: number): void => {
  const w = 1.12, B = boxBay(q, x, H, Z, { y0: 4.55, y1: 19.0, wall: W, sash: D, front: V.slice(0, 4).map(([lo, hi]) => ({ x: 0, w, lo, hi })), side: V.slice(0, 4).map(([lo, hi]): [number, number, number] => [0.42, lo, hi]) });
  B.front((p, c) => { const f = V.slice(0, 2).map(([lo, hi]) => ({ x: c, w: w + 0.3, lo: lo - 0.1, hi: hi + 0.7 })); bands(p, L0, 0, c * 2, 4.9, 11.0, f, 0.5, 0.05); trimmed(p, c, w, 3); for (const s of [-1, 1]) { tendrils(p, S, c + s * 0.92 - 0.24, c + s * 0.92 + 0.24, 11.2, 0.26); head(p, c + s * 0.9, 0.46); } }); B.cheeks((p, l) => bands(p, L0, 0, l, 4.9, 11.0, [{ x: l / 2, w: 0.5, lo: 4.8, hi: 11 }], 0.5, 0.05));
  for (const [a, b, e] of [[11.45, 11.6, 0.06], [11.6, 11.85, 0.2], [11.85, 11.95, 0.3], [19.0, 19.15, 0.14], [19.15, 19.35, 0.3], [19.35, 19.42, 0.36]]) B.rim(b > 19.36 || (b < 12 && b > 11.9) ? LEAD : S, a, b, e);
  for (const s of [-1, 1]) q.box(S, x + s * 0.95 - 0.24, x + s * 0.95 + 0.24, 19.42, 20.15, Z - 0.42, Z + 0.16, true); rail(q, x - 0.7, x + 0.7, 19.42, Z, 0.72, false);
};
const holes: Hole[] = [
  { x: 1.75, w: 1.9, lo: 0.1, hi: 3.2, as: 'glazed', kind: 'art', m: 'metal#dcd9d0', cols: 2, bars: true, ring: 0 }, { x: 4.3, w: 1.6, lo: 0.3, hi: 3.2, as: 'shop', kind: 'art', m: 'metal#dcd9d0', cols: 2, bars: true, ring: 0 }, { x: 6.6, w: 1.0, lo: 0.1, hi: 3.2, as: 'glazed', kind: 'art', m: 'metal#dcd9d0', cols: 1, bars: true, ring: 0 },
  { x: 9.35, w: 1.4, lo: 0, hi: 3.1, as: 'door', m: 'iron#2a2c2c', light: 'glass', deep: 0.45, ring: 0 }, { x: 16.6, w: 1.2, lo: 0, hi: 3.1, as: 'door', m: 'sash#4a2f20', light: 'glass', deep: 0.3, ring: 0 }, { x: 18.5, w: 1.6, lo: 0.25, hi: 3.1, as: 'shop', kind: 'beauty', m: 'sash#6b4a2c', cols: 1, ring: 0 }, { x: 21.4, w: 1.25, lo: 0.4, hi: 3.2, as: 'sash', m: D, cols: 2, rows: 2, ring: 0 }, { x: 24.2, w: 1.25, lo: 0.4, hi: 3.2, as: 'sash', m: D, cols: 2, rows: 2, ring: 0 },
];
export const Bib4 = house({
  key: 'bib4', house: 'context-3003', photos: ['commons:Biberstraße 06.JPG', 'commons:Biberstraße 05.JPG'], top: 24.3, foot: 4.3, wall: W, trim: S, rough: L0, base: L0, sashes: D, ground: { course: 0.44, len: 9, deep: 0.05, foot: [0.45, 0.06, '#8f8d86'] },
  sides: [{ edges: [0], L: 27, x: X, holes, bays: [{ x: 13.0, w: 3.3, hi: 3.15, lo: 0.4, kind: 'restaurant', m: 'metal#2b2a28', n: 3, doors: [1], bh: 0.5, bm: '#26241f', ink: '#e8dfc8' }], names: [[13.2, 'Mr. Du Ramen Bar', 'restaurant']],
    rows: { 1: { bays: { 3: { w: 1.1, lo: 4.95, hi: 7.05 }, 4: { w: 1.1, lo: 4.95, hi: 7.05 } } }, 2: { bays: { 3: { lo: 8.42, sash: [2, 3] }, 4: { lo: 8.42, sash: [2, 3] } } }, 3: { bays: { 3: { lo: 12.15, sash: [2, 3] }, 4: { lo: 12.15, sash: [2, 3] } } }, 4: { bays: { 3: { lo: 15.72, sash: [2, 3] }, 4: { lo: 15.72, sash: [2, 3] } } }, 5: { at: [1.7, 4.2, 6.65, T[0], C - 1.25, C + 1.25, T[1], 21.4, 24.2].map((x) => x / 27), bays: { 3: { lo: 19.6 }, 4: { lo: 19.6 }, 5: { lo: 19.6 }, 6: { lo: 19.6 } } } },
    draw: (q, L) => {
      eaves(q, L, 24.28, 0.7, 0.4, -0.8, LEAD); veil(q, OUT.map((i) => X[i]), V.map(([a, b]) => [a, b, 1.1]), 3); for (const x of T) tower(q, x); const w0 = OUT.map((i) => ({ x: X[i], w: 1.45, lo: 4.8, hi: 11.0 }));
      for (const [a, b] of [[0, T[0] - H], [T[1] + H, L]]) bands(q, L0, a, b, 4.9, 11.0, w0.filter((v) => v.x > a && v.x < b), 0.5, 0.05); for (const i of OUT) trimmed(q, X[i], 1.1);
      for (const x of [0.5, 2.95, 5.42, 22.8, 25.8]) { tendrils(q, S, x - 0.3, x + 0.3, 11.2, 0.26); head(q, x, 0.5); }
      // loggias between the towers: floors on three scrolls, iron rails
      const [a, b] = [T[0] + H, T[1] - H]; bands(q, L0, a, b, 4.9, 11.0, [X[3], X[4]].map((x) => ({ x, w: 1.4, lo: 4.8, hi: 11 })), 0.5, 0.05); q.box(S, a, b, 4.55, 4.75, 0, Z, true); q.box(W, a, b, 4.55, 5.05, Z - 0.22, Z - 0.02, true); q.box(LEAD, a, b, 5.05, 5.1, Z - 0.26, Z + 0.03);
      for (const x of [X[3], X[4]]) { for (const [i, [lo, hi]] of V.entries()) if (i < 4) jamb(q, S, x, 0.55, i ? lo - 0.38 : lo, hi, 0.1, 0.05); q.box(S, x - 0.65, x + 0.65, 7.28, 7.7, 0, 0.05); tendrils(q, S, x - 0.55, x + 0.55, 7.5, 0.3, 0.32, 0.05); }
      for (const [y, d] of [[8.32, Z + 0.12], [12.05, Z + 0.2], [15.62, Z + 0.1], [19.3, Z + 0.22]]) { q.box(S, a, b, y - 0.3, y - 0.12, 0, d - 0.1, true); q.box(S, a, b, y - 0.12, y, 0, d, true); for (const x of [a + 0.28, C, b - 0.28]) scrolls(q, x, y - 0.3, 0.95, d - 0.3, 0.42); if (y < 19) rail(q, a, b, y, d - 0.08); }
      rail(q, a - 0.02, b + 0.02, 19.42, Z + 0.1, 0.72); q.box(LEAD, a, b, 19.3, 19.42, 0, Z + 0.24);
      // corbels under the towers, a row of small ones between them
      const [u, v] = [T[0] - H, T[1] + H]; q.box(S, u, v, 4.3, 4.56, 0, Z, true); q.box(LEAD, u - 0.1, v + 0.1, 4.62, 4.7, 0, Z + 0.12); q.box(S, u - 0.06, v + 0.06, 4.5, 4.62, 0, Z + 0.08, true); for (const x of [u + 0.24, a - 0.24, b + 0.24, v - 0.24]) scrolls(q, x, 4.3, 1.35, Z - 0.06, 0.44); q.detail(0.1, () => { const n = Math.round((v - u) / 0.36); for (let k = 0; k < n; k++) { const x = u + ((v - u) * (k + 0.5)) / n; q.box(S, x - 0.09, x + 0.09, 4.02, 4.3, 0.5, Z, true); q.limb(S, [x - 0.09, 4.12, Z], [x + 0.09, 4.12, Z], 0.08, 0.08, 6); } });
      // cornice: pairs of scrolls on the piers, waves between them, shells on top; the gable
      const pairs = [0.5, 2.95, 5.42, 7.9, 20.1, 22.8, 25.8]; for (const x of pairs) for (const s of [-1, 1]) { bracket(q, S, x + s * 0.2, 22.35, 23.45, 0, 0.62, 0.24); q.detail(0.08, () => q.limb(S, [x + s * 0.2, 22.35, 0.06], [x + s * 0.2, 22.05, 0.03], 0.05, 0.03, 4)); } for (let i = 1; i < pairs.length; i++) if (i !== 4) tendrils(q, S, pairs[i - 1] + 0.42, pairs[i] - 0.42, 22.7, 0.34);
      for (const x of pairs) if (x < 7 || x > 22) { q.box(S, x - 0.45, x + 0.45, 24.3, 24.55, -0.1, 0.7, true); q.arc(S, x, 24.55, 0.34, 0.45, 0.05, 0.68, 0, Math.PI, 10); q.prism(W, Array.from({ length: 9 }, (_, k) => [x + Math.cos((k * Math.PI) / 8) * 0.35, 24.55 + Math.sin((k * Math.PI) / 8) * 0.35] as [number, number]), 0.05, 0.6); q.detail(0.1, () => { for (let k = 1; k < 6; k++) { const f = (k * Math.PI) / 6; q.limb(S, [x, 24.57, 0.62], [x + Math.cos(f) * 0.3, 24.57 + Math.sin(f) * 0.3, 0.62], 0.02, 0.05, 4); } }); }
      q.prism('#76787a', [[8.7, 24.2], [17.5, 24.2], [17.5, 26.98], [13.06, 28.48], [8.7, 26.98]], -0.05, 0.03); const g = 4.3, top = 26.9, f = 22.4; q.prism(W, [[C - g, 23.3], [C + g, 23.3], [C, top - 0.25]], -0.4, 0.16); for (const s of [-1, 1]) { const e = (y: number, h: number, z0: number, z1: number, m: Mat): void => q.prism(m, s > 0 ? [[C, top + y], [C + g + 1.0, f + 1.55 + y], [C + g + 1.0, f + 1.55 + y + h], [C, top + y + h]] : [[C - g - 1.0, f + 1.55 + y], [C, top + y], [C, top + y + h], [C - g - 1.0, f + 1.55 + y + h]], z0, z1); e(-0.02, 0.24, -0.4, 1.0, S); e(0.22, 0.05, -0.6, 1.06, LEAD); e(-0.2, 0.18, -0.4, 0.4, S); q.detail(0.1, () => { for (let k = 1; k < 12; k++) { const t = k / 12, x = C + s * (g + 1.0) * t, y = top + (f + 1.55 - top) * t; q.box(S, x - 0.1, x + 0.1, y - 0.42, y - 0.12, 0.16, 0.7, true); } }); }
      cartouche(q, S, C, 24.75, 2.2, 1.5, 0.16); q.ball(S, [C, 24.8, 0.3], [0.28, 0.4, 0.22], 9); for (const s of [-1, 1]) { tendrils(q, S, Math.min(C + s * 0.95, C + s * 3.0), Math.max(C + s * 0.95, C + s * 3.0), 24.05, 0.5, 0.6, 0.16); cartouche(q, S, C + s * 2.9, 22.7, 0.5, 0.4, 0.02); } blocks(q, S, C - 2.6, C + 2.6, 23.4, 23.75, 0.24, 0.45, 0.3); q.box(LEAD, C - 0.5, C + 0.5, top, top + 0.55, -1.0, -0.1);
      // signs of the pub's successor stay as boards; a rolled awning over the hairdresser's door
      rolled(q, S, 17.6, 19.4, 3.45); pipe(q, 0.12, 22.2, '#cbbd94'); q.box('#24305c', 8.0, 8.3, 2.5, 2.76, 0.05, 0.09); letters(q, '#e6e6e2', '4', 8.15, 2.63, 0.15, 0.092, 0.24, 0.004, true); for (const y of [1.35, 1.7, 2.05]) q.box('#2c2a27', 10.4, 10.7, y, y + 0.24, 0.05, 0.08); q.box(S, 3.4, 5.2, 0.2, 0.3, 0, 0.12, true);
    } }],
  rows: plainRow([[4.3, 8.2, ...V[0]], [8.2, 11.9, ...V[1]], [11.9, 15.0, ...V[2]], [15.0, 19.2, ...V[3]], [19.2, 24.3, ...V[4]]], { w: 1.1, frame: 0, sash: [2, 2], sill: false, face: 'plain' }),
  members: [{ is: 'cornice', y: [4.2, 4.6], d: 0.26, under: 'none' }, { is: 'cornice', y: [11.45, 11.95], d: 0.26, under: 'none' }, { is: 'belt', y: [18.75, 18.85], d: 0.1 }, { is: 'cornice', y: [18.95, 19.4], d: 0.36, under: 'none' }, { is: 'belt', y: [23.25, 23.45], d: 0.14 }, { is: 'cornice', y: [23.5, 24.3], d: 0.9, under: 'none' }],
});
