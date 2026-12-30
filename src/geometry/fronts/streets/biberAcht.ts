import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { bands } from './biberKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { archway } from './ringPieces';
import { festoon, jamb, sillOn, sprigs } from './biberTrim';
import { eaves, house, pipe } from './viertelKit';

/** Biberstraße 8 and Falkestraße 5 (about 1890): cream, small gables over the third floor, arcade on Biberstraße, storey added over the cornice. After photographs of Commons, see photos.md. */

const W: Mat = '#ddd8ca', S: Mat = '#e0dbce', L0: Mat = '#dad5c8', D: Mat = 'sash#e2e0d8', BLK: Mat = 'metal#2a2b2c', LEAD: Mat = 'metal#6d6f6f';
const V: Array<[number, number]> = [[4.5, 6.65], [8.5, 10.5], [12.45, 14.35], [16.4, 18.2], [20.05, 21.65], [24.15, 25.5]];
const XB = [2.25, ...Array.from({ length: 7 }, (_, k) => 5.4 + k * 2.46)], XF = [2.7, ...Array.from({ length: 6 }, (_, k) => 6.06 + k * 2.366)];
/** small gable on a frieze of dots, its field sunk */
const roofed = (q: Part, x: number, h: number, y: number): void => {
  q.box(S, x - h, x + h, y, y + 0.3, 0, 0.1); q.detail(0.08, () => { const n = Math.round(h * 2 / 0.16); for (let k = 0; k < n; k++) q.ball(S, [x - h + (k + 0.5) * ((2 * h) / n), y + 0.13, 0.1], [0.045, 0.045, 0.03], 4); });
  q.box(S, x - h - 0.12, x + h + 0.12, y + 0.3, y + 0.42, 0, 0.3, true); for (const s of [-1, 1]) { const e = x + s * (h + 0.16), a = y + 0.42, b = y + 1.0; q.prism(S, s > 0 ? [[x, b - 0.13], [e, a], [e, a + 0.12], [x, b]] : [[e, a], [x, b - 0.13], [x, b], [e, a + 0.12]], 0, 0.32); q.prism(LEAD, s > 0 ? [[x, b], [e, a + 0.12], [e, a + 0.16], [x, b + 0.04]] : [[e, a + 0.12], [x, b], [x, b + 0.04], [e, a + 0.16]], 0, 0.36); } q.prism(W, [[x - h, y + 0.42], [x + h, y + 0.42], [x, y + 0.9]], 0, 0.08);
};
const trim = (q: Part, x: number, w: number, big: boolean): void => {
  const h = w / 2; for (const [i, [lo, hi]] of V.entries()) if (i && i < 5) jamb(q, S, x, h, lo, hi, 0.13, 0.06);
  // straight shelf on a frieze with leaves; gable; flat hood with ears
  q.box(S, x - h - 0.1, x + h + 0.1, 10.72, 11.1, 0, 0.05); sprigs(q, S, x, 10.9, w * 0.9, 0.26, 0.05); q.box(S, x - h - 0.26, x + h + 0.26, 11.1, 11.2, 0, 0.2, true); q.box(S, x - h - 0.32, x + h + 0.32, 11.2, 11.32, 0, 0.32, true); q.box(LEAD, x - h - 0.34, x + h + 0.34, 11.32, 11.35, 0, 0.34);
  roofed(q, x, h + 0.16, 14.62); for (const s of [-1, 1]) q.box(S, x + s * (h + 0.2) - 0.06, x + s * (h + 0.2) + 0.06, 17.55, 18.45, 0, 0.07); q.box(S, x - h - 0.26, x + h + 0.26, 18.5, 18.6, 0, 0.14, true); q.box(S, x - h - 0.3, x + h + 0.3, 18.6, 18.7, 0, 0.22, true);
  sillOn(q, S, x, h + 0.22, 12.43, 0.2); sillOn(q, S, x, h + 0.22, 16.38, 0.2); q.box(S, x - h - 0.12, x + h + 0.12, 15.98, 16.26, 0, 0.05); q.box(S, x - h - 0.12, x + h + 0.12, 12.02, 12.3, 0, 0.05); q.prism(S, [[x - 0.32, 12.02], [x - 0.18, 11.9], [x + 0.18, 11.9], [x + 0.32, 12.02]], 0, 0.05); sillOn(q, S, x, h + 0.14, 20.03, 0.12); jamb(q, S, x, h, 24.15, 25.5, 0.1, 0.05); sillOn(q, S, x, h + 0.1, 4.48, 0.1);
  if (big) { q.balustrade(S, x - h - 0.1, x + h + 0.1, 7.72, 0.62, 0.0, 0.16, 0.18); for (const s of [-1, 1]) q.box(S, x + s * (h + 0.22) - 0.12, x + s * (h + 0.22) + 0.12, 7.72, 8.34, 0, 0.14); } else { festoon(q, S, x, 8.2, 0.86, 0.26); for (const s of [-1, 1]) { q.box(S, x + s * (h + 0.16) - 0.09, x + s * (h + 0.16) + 0.09, 7.72, 8.34, 0, 0.12); q.detail(0.08, () => q.box(S, x + s * (h + 0.16) - 0.04, x + s * (h + 0.16) + 0.04, 7.8, 8.2, 0.12, 0.15)); } }
};
const strip = (q: Part, a: number, b: number, fan = false): void => { bands(q, S, a, b, 8.6, 22.0, [], 0.47, 0.07); if (fan) for (const s of [0.28, 0.72]) { const x = a + (b - a) * s; bracket(q, S, x, 22.0, 22.9, 0, 0.42, 0.2); q.detail(0.08, () => { for (let k = 0; k < 2; k++) q.ball(S, [x, 21.95 - k * 0.13, 0.08], 0.06, 4); }); } };
const arch = (x: number, w: number, hi: number, o: Partial<Hole>): Hole => ({ x, w, lo: 0, hi, arch: true, as: 'door', m: 'sash#2d2a28', light: 'glass', deep: 0.45, ring: 0, ...o });
export const Bib8 = house({
  key: 'bib8', house: 'context-3004', photos: ['commons:Biberstraße 10.JPG', 'commons:Biberstraße 8 - Falkestraße 5, 2020-09-12.jpg'], top: 26.8, foot: 4.2, wall: W, trim: S, rough: L0, base: L0, sashes: D, ground: { course: 0.47, len: 9, deep: 0.035, foot: [1.05, 0.05, '#bcaea4'] },
  sides: [
    { edges: [0], L: 27.6, x: XB, rows: Object.fromEntries([1, 2, 3, 4, 5, 6].map((r) => [r, { bays: { 0: { w: 1.55, sash: [3, 2] as [number, number] } } }])),
      holes: [arch(2.1, 2.45, 3.75, { m: 'sash#262423' }), ...XB.slice(1).map((x, i) => (i === 3 ? arch(x, 1.25, 3.3, { m: 'sash#41332a' }) : i < 3 ? arch(x, 1.25, 3.3, { as: 'glazed', kind: 'bar', m: 'metal#2c2826', cols: 1, bars: true, lo: 0.05 }) : arch(x, 1.25, 3.3, { as: 'glazed', kind: 'art', m: 'metal#cfccc2', cols: 1, bars: true, lo: 0.05 })))],
      bays: [{ x: 25.3, w: 1.8, hi: 3.2, lo: 0.25, kind: 'restaurant', m: BLK, n: 3 }], draw: (q, L) => {
        eaves(q, L, 26.78, 0.3, 0.2, -0.6, LEAD); veil(q, XB.slice(1), V.slice(0, 5).map(([a, b]) => [a, b, 1.04]), 1); for (const [i, x] of XB.entries()) trim(q, x, i ? 1.04 : 1.55, !i); strip(q, 0.12, 1.15); strip(q, 3.4, 4.45, true); strip(q, 21.35, 22.3, true); strip(q, L - 1.15, L);
        // storey of sheet metal that the survey has on the left half of the roof
        { const w = XB.slice(0, 4).map((x) => ({ x, w: 1.3, lo: 27.35, hi: 28.7 })); q.wall('metal#8b8e8d', 0, 12.88, 26.6, 29.3, w, 0.03, 0.15); for (const v of w) q.casement(v, -0.08, BLK, 2, 1); q.box(LEAD, 0, 12.95, 29.22, 29.36, -0.4, 0.28, true); q.detail(0.08, () => { for (let k = 1; k < 26; k++) if (w.every((v) => Math.abs(v.x - k * 0.5) > 0.7)) q.box('metal#7d8080', k * 0.5 - 0.012, k * 0.5 + 0.012, 26.85, 29.2, 0.03, 0.06); }); }
        // wedge stones over the arches
        q.detail(0.08, () => { for (const [i, x] of XB.entries()) { const r = i ? 0.62 : 1.22, y = i ? 2.68 : 2.52, c = i ? x : 2.1, n = i ? 7 : 9; for (let k = 0; k <= n; k++) { const a = (k * Math.PI) / n; q.limb('#c3bdae', [c + Math.cos(a) * r, y + Math.sin(a) * r, 0.036], [c + Math.cos(a) * (r + 0.62), y + Math.sin(a) * (r + 0.62), 0.036], 0.012, 0.012, 3); } q.on([c, 0], [c + 1, 0], (g) => archway(g, L0, 0, r * 2, y + r, { rim: 0.05, d: 0.05 })); } });
        pipe(q, 0.12, 22.6, '#cfc9ba'); q.box('#24305c', 13.65, 13.95, 2.5, 2.76, 0.04, 0.08); letters(q, '#e6e6e2', '8', 13.8, 2.63, 0.15, 0.082, 0.24, 0.004, true);
      } },
    { edges: [1], L: 20.3, x: XF, rows: Object.fromEntries([1, 2, 3, 4, 5, 6].map((r) => [r, { bays: { 0: { w: 1.55, sash: [3, 2] as [number, number] } } }])), holes: [{ x: 16.3, w: 2.3, lo: 0, hi: 3.3, as: 'door', m: 'metal#2b2b2b', light: 'wood', deep: 0.5, ring: 0 }],
      bays: [{ x: 2.95, w: 3.0, hi: 3.35, lo: 0.3, kind: 'restaurant', m: BLK, n: 2, doors: [1], bh: 0.4, bm: BLK }, { x: 7.6, w: 3.5, hi: 3.35, lo: 0.3, kind: 'restaurant', m: BLK, n: 4 }, { x: 12.2, w: 3.4, hi: 3.35, lo: 0.3, kind: 'restaurant', m: BLK, n: 3 }], names: [[4.2, 'Anar', 'restaurant']], draw: (q, L) => {
        eaves(q, L, 26.78, 0.3, 0.2, -0.6, LEAD); veil(q, XF.slice(1), V.slice(0, 5).map(([a, b]) => [a, b, 1.04]), 6); for (const [i, x] of XF.entries()) trim(q, x, i ? 1.04 : 1.55, !i); strip(q, 0, 1.2, true); pipe(q, L - 0.12, 22.6, '#cfc9ba');
        for (const x of [0.75, 4.95, 9.9, 14.55, 18.1]) { q.box(BLK, x - 0.1, x + 0.1, 3.45, 3.7, 0.0, 0.2); } q.box('#24305c', 17.75, 18.05, 2.9, 3.16, 0.04, 0.08); letters(q, '#e6e6e2', '5', 17.9, 3.03, 0.15, 0.082, 0.24, 0.004, true); q.box('#2b3142', 0.35, 1.55, 4.55, 4.9, 0.04, 0.07); letters(q, '#e6e6e2', '1.Falkestraße', 0.95, 4.72, 0.14, 0.072, 1.1, 0.004, true);
      } },
  ],
  rows: plainRow([[4.2, 7.3, ...V[0]], [7.3, 11.4, ...V[1]], [11.4, 15.6, ...V[2]], [15.6, 19.2, ...V[3]], [19.2, 23.2, ...V[4]], [23.2, 26.8, ...V[5]]], { w: 1.04, frame: 0, sash: [2, 2], sill: false, face: 'plain' }, [{ face: 'bands', course: 0.47, len: 9, deep: 0.035, wall: L0 }, {}, {}, {}, { sash: [2, 1] }, { sash: [2, 1] }]),
  members: [{ is: 'cornice', y: [7.3, 7.72], d: 0.24, under: 'none' }, { is: 'belt', y: [8.34, 8.5], d: 0.18 }, { is: 'belt', y: [22.4, 22.55], d: 0.08 }, { is: 'cornice', y: [22.75, 23.35], d: 0.62, under: 'none' }, { is: 'belt', y: [26.45, 26.8], d: 0.24 }],
});
