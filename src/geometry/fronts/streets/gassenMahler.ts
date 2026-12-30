import { awning } from '../cloth';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { balcony } from './bayKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow, stucco } from './krugerPieces';
import { hood } from './ringHegel';
import { archway, corbels, field, OAK, pil, scrolls } from './ringPieces';
import { facing } from './ringSigns';
import { eaves, even, house, pipe } from './viertelKit';
import { aedicule } from './walfischPieces';

/** Mahlerstraße 9 and 13: houses that show at the edge of photographs of their neighbours; see photos.md. */

const IR: Mat = 'iron#26282b';

// ---------------------------------------------------------------- no. 9: cream courses, banded pillars of yellow ochre in pairs on the first floor and toothed strips of it above, at the ends and between the parts

const CR: Mat = '#c5bc9f', CR2: Mat = '#cdc5aa', OC: Mat = '#b99343', OC2: Mat = '#c29d50', SA: Mat = 'sash#d2cbb8', DK: Mat = 'sash#2c2a28';
const LIST9 = [[4.3, 7.95, 5.15, 6.95], [7.95, 12.6, 9.25, 11.55], [12.6, 16.9, 13.6, 15.75], [16.9, 20.7, 17.65, 19.6], [20.7, 25.9, 21.3, 23.0]] as const;
const ochre = (q: Part, L: number, xs: number[], edges: number[]): void => {
  for (const x of xs) {
    // low windows behind a rail, wedge of three stones over each
    q.railing(IR, x - 0.62, x + 0.62, 5.12, 0.62, 0.1, 0.11, 0.02); for (const s of [-1, 0, 1]) q.prism(CR2, [[x + s * 0.24 - 0.1, 7.0], [x + s * 0.24 + 0.1, 7.0], [x + s * 0.34 + 0.13, 7.62], [x + s * 0.34 - 0.13, 7.62]], 0, s ? 0.09 : 0.14);
    for (const s of [-1, 1]) { q.box(CR2, x + s * 0.92 - 0.17, x + s * 0.92 + 0.17, 9.0, 11.75, 0, 0.09, true); for (let y = 9.08; y < 11.5; y += 0.44) q.box(CR2, x + s * 0.92 - 0.2, x + s * 0.92 + 0.2, y, y + 0.33, 0, 0.16, true); q.box(CR2, x + s * 0.92 - 0.22, x + s * 0.92 + 0.22, 8.45, 9.0, 0, 0.14, true); q.box(CR2, x + s * 0.92 - 0.24, x + s * 0.92 + 0.24, 11.6, 11.8, 0, 0.17, true); pil(q, CR2, x + s * 0.84, 0.24, 13.5, 16.0, 0.11, { flutes: true, base: true }); }
    q.box(CR2, x - 0.72, x + 0.72, 9.08, 9.25, 0, 0.16, true); field(q, CR2, x - 0.6, x + 0.6, 8.5, 8.95, 0.03, 0.05);
    q.box(CR2, x - 1.02, x + 1.02, 16.0, 16.4, 0, 0.12, true); scrolls(q, CR2, x - 0.85, x + 0.85, 16.2, 0.26, 0.12); q.box(CR2, x - 1.12, x + 1.12, 16.4, 16.55, 0, 0.34, true); q.box(CR2, x - 0.95, x + 0.95, 13.42, 13.58, 0, 0.18, true); field(q, CR2, x - 0.62, x + 0.62, 12.95, 13.35, 0.03, 0.05);
    for (const s of [-1, 1]) { q.box(CR2, x + s * 0.74 - 0.1, x + s * 0.74 + 0.1, 17.6, 19.75, 0, 0.07, true); bracket(q, CR2, x + s * 0.76, 19.5, 20.0, 0, 0.24, 0.16); q.box(CR2, x + s * 0.7 - 0.08, x + s * 0.7 + 0.08, 21.25, 23.05, 0, 0.06, true); } q.box(CR2, x - 1.0, x + 1.0, 20.0, 20.16, 0, 0.3, true); q.box(CR2, x - 0.86, x + 0.86, 17.45, 17.62, 0, 0.15, true); q.box(CR2, x - 0.8, x + 0.8, 23.0, 23.16, 0, 0.09, true); q.box(CR2, x - 0.8, x + 0.8, 21.12, 21.26, 0, 0.13, true);
  }
  for (const x of edges) {
    for (const s of x < 0.6 ? [1] : x > L - 0.6 ? [-1] : [-1, 1]) { const c = x + s * 0.27; q.box(OC, c - 0.19, c + 0.19, 9.0, 11.75, 0, 0.12, true); for (let y = 9.08; y < 11.5; y += 0.44) q.box(OC2, c - 0.23, c + 0.23, y, y + 0.33, 0, 0.21, true); q.box(OC2, c - 0.27, c + 0.27, 11.72, 11.95, 0, 0.26, true); q.box(OC, c - 0.25, c + 0.25, 8.25, 9.0, 0, 0.24, true); q.box(OC2, c - 0.28, c + 0.28, 8.85, 9.02, 0, 0.28, true); }
    const a = Math.max(0, x - 0.34), b = Math.min(L, x + 0.34); for (let y = 12.95, k = 0; y < 23.3; y += 0.4, k++) { if (y > 16.55 && y < 17.05) continue; const t = k % 2 ? 0 : 0.14; q.box(k % 2 ? OC : OC2, Math.max(0, a - t), Math.min(L, b + t), y, y + 0.37, 0, k % 2 ? 0.08 : 0.11, true); }
  }
  corbels(q, CR2, 0.1, L - 0.1, 11.95, 12.25, 0.26, 0.52, 0.2); corbels(q, CR2, 0.15, L - 0.15, 24.2, 24.95, 0.62, 0.78, 0.22); q.detail(0.1, () => { for (let v = 0.5; v < L - 0.4; v += 0.78) q.box(CR2, v, v + 0.05, 23.75, 24.1, 0, 0.05); }); eaves(q, L, 25.9, 0.88, 0.35, -0.7, 'metal#6d7275');
};
const shop9 = (x: number, w: number, kind: Hole['kind'], m: Mat, hi = 3.2, as: Hole['as'] = 'glazed'): Hole => ({ x, w, lo: as === 'shop' ? 0.9 : 0.3, hi, as, kind, m, ring: 0, deep: 0.3 });
const M9 = even(1.85, 31.85, 10), A9 = even(1.75, 21.9, 7), GAR: Mat = 'metal#2a2b2b';
export const Ma9 = house({
  key: 'ma09', house: 'w183923600', photos: ['commons:Wien 01 Mahlerstraße b.jpg', 'commons:Mahlerstraße - panoramio.jpg'], top: 25.9, foot: 4.3, wall: CR, trim: CR2, base: CR, sashes: SA, ground: { course: 0.44, len: 60, deep: 0.05, from: 1.0, to: 4.2, foot: [1.0, 0.07, '#b7ab86'] },
  sides: [
    { edges: [0], L: 23.63, x: A9, holes: [shop9(1.75, 1.5, 'generic', GAR), shop9(5.1, 1.5, 'generic', GAR), { x: A9[2], w: 1.7, lo: -1, hi: 3.5, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.18, deep: 0.5 }, ...A9.slice(3).map((x): Hole => ({ x, w: 1.2, lo: 1.35, hi: 3.3, as: 'sash', m: DK, ring: 0, cols: 2, rows: 2 }))], draw: (q, L) => { ochre(q, L, A9, [0.05, 3.43, 20.2, L - 0.05]); pipe(q, 3.0, 24.6); } },
    { edges: [1], L: 1.32, x: [], draw: (q, L) => { q.box(OC, 0, L, 8.25, 11.9, 0, 0.1, true); for (let y = 12.95; y < 23.3; y += 0.4) q.box(OC2, 0, L, y, y + 0.37, 0, 0.1, true); eaves(q, L, 25.9, 0.88, 0.35, -0.7, 'metal#6d7275'); } },
    { edges: [2], L: 33.74, x: M9, holes: [shop9(1.85, 1.6, 'restaurant', 'sash#b9a77c', 3.0), shop9(5.2, 2.3, 'restaurant', 'sash#b9a77c', 3.0), { x: M9[2], w: 1.15, lo: 1.2, hi: 2.9, as: 'sash', m: GAR, ring: 0, cols: 2, bars: true }, shop9(M9[3], 2.0, 'bar', GAR), { x: M9[4], w: 1.9, lo: -1, hi: 3.55, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, wedge: 0.34, deep: 0.55 }, shop9(M9[5], 2.0, 'generic', GAR), shop9(M9[6], 2.0, 'generic', GAR), shop9(M9[7], 2.1, 'restaurant', GAR, 3.0), { x: 27.4, w: 0.9, lo: 1.1, hi: 2.3, as: 'sash', m: GAR, ring: 0, cols: 1 }, { x: 28.95, w: 1.45, lo: -1, hi: 3.0, as: 'door', m: GAR, light: 'glass', ring: 0, deep: 0.3 }, { x: 31.9, w: 0.95, lo: 1.3, hi: 2.4, as: 'sash', m: GAR, ring: 0, cols: 1 }],
      draw: (q, L) => {
        ochre(q, L, M9, [0.05, 3.5, 13.5, 20.2, 30.15, L - 0.05]); archway(q, CR2, M9[4], 1.9, 3.55, { rim: 0.2, d: 0.12, key: 0.3 });
        // the fish restaurant: green awnings under the low windows, brown hoods over them, a board that stands out
        for (const x of [1.85, 5.2]) awning(q, { m: 'fabric#35594e', d: 0.85, drop: 0.35, valance: 0.24, cut: 'scallops', s: x < 3 ? 'Hummer-Bar' : 'Fischrestaurant  Hummer-Bar', ink: '#cfc9b6' }, x - 1.35, x + 1.35, 3.75, 0.08); for (const x of [M9[0], M9[1]]) awning(q, { m: 'fabric#5e3f33', d: 0.7, drop: 0.75, valance: 0.2, cut: 'scallops', cheeks: true, s: 'Kervansaray', ink: '#c3b69c' }, x - 0.8, x + 0.8, 7.0, 0.1);
        facing(q, 3.5, 0.3, 1.75, (p, l) => { p.box('#cfcecb', 0, l, 4.85, 6.55, -0.1, 0, true); field(p, '#3b3f45', 0.05, l - 0.05, 4.9, 6.5, 0.006, 0.03); letters(p, '#3b3f45', 'Restaurant', l / 2, 6.22, 0.2, 0.004, 1.2, 0.003, true); letters(p, '#26282b', 'Kervansaray', l / 2, 5.85, 0.24, 0.004, 1.4, 0.003, true); letters(p, '#8e2f2a', 'HUMMER-BAR', l / 2, 5.28, 0.15, 0.004, 1.2, 0.003, true); letters(p, '#3b3f45', 'Fischrestaurant', l / 2, 5.04, 0.13, 0.004, 1.15, 0.003, true); }); for (const y of [4.95, 6.4]) q.box(IR, 3.47, 3.53, y, y + 0.05, 0, 0.35);
        // the pizzeria at the other end
        q.box(GAR, 28.15, 29.75, 3.0, 4.25, 0.01, 0.12, true); q.box('#d6d4cd', 28.3, 29.6, 3.62, 4.15, 0.12, 0.135, true); letters(q, '#2b2b2b', 'G', 28.95, 3.88, 0.34, 0.14, 0.4, 0.004, true); for (const [a, b, m] of [[28.3, 28.6, '#2f6b45'], [28.6, 29.3, '#d6d4cd'], [29.3, 29.6, '#a8322b']] as const) q.box(m, a, b, 3.08, 3.52, 0.12, 0.135, true); letters(q, '#2b2b2b', 'Pizzeria', 28.95, 3.3, 0.16, 0.14, 0.62, 0.003, true);
        facing(q, 27.7, 0.35, 1.45, (p, l) => { for (const [a, b, m] of [[0, 0.42, '#2f6b45'], [0.42, l - 0.42, '#d6d4cd'], [l - 0.42, l, '#a8322b']] as const) p.box(m, a, b, 4.75, 5.55, -0.12, 0, true); letters(p, '#4a4a48', 'Garibaldi', l / 2, 5.15, 0.2, 0.004, 0.62, 0.003, true); }); q.box(IR, 27.67, 27.73, 5.1, 5.15, 0, 0.4); pipe(q, L - 0.12, 24.6);
      } },
  ],
  rows: plainRow(LIST9, { w: 1.22, frame: 0, sash: [2, 2], sill: false, face: 'joints', course: 0.44, len: 60, deep: 0.03 }, [{ face: 'bands', course: 0.44, deep: 0.05, sash: [2, 2] }, { w: 1.4 }, { w: 1.3 }, {}, { face: 'plain' }]),
  members: [{ is: 'cornice', y: [7.75, 8.25], d: 0.3, under: 'none' }, { is: 'cornice', y: [12.25, 12.7], d: 0.42, under: 'none' }, { is: 'belt', y: [16.72, 16.92], d: 0.12 }, { is: 'belt', y: [20.5, 20.68], d: 0.12 }, { is: 'cornice', y: [23.45, 23.7], d: 0.2, under: 'none' }, { is: 'cornice', y: [24.95, 25.9], d: 0.86, under: 'none' }],
});

// ---------------------------------------------------------------- no. 13: warm grey-brown, the pair of no. 11: piers in bands round two storeys of glass, balusters under the windows, columns under gables on the third floor

const TP: Mat = '#aa9786', TP2: Mat = '#b4a292', UM: Mat = 'sash#4a342b', X13 = even(2.05, 27.41, 9);
const LIST13 = [[7.2, 11.5, 8.1, 10.4], [11.5, 16.2, 12.55, 14.75], [16.2, 20.4, 17.1, 19.05], [20.4, 25.5, 21.1, 22.85]] as const;
export const Ma13 = house({
  key: 'ma13', house: 'w183923605', photos: ['commons:Mahlerstrasse 11.jpg', 'commons:Mahlerstraße - panoramio.jpg'], top: 25.5, foot: 7.2, wall: TP, trim: TP2, base: TP, sashes: 'sash#3f342d', ground: { foot: [0.55, 0.06, '#8f8478'] },
  sides: [{ edges: [5], L: 29.46, x: X13, names: [[7.3, 'CityGallery', 'art'], [21.8, 'Golser Bier & Wein Bar', 'bar']],
    bays: X13.filter((_, i) => i !== 4).map((x, i) => ({ x, w: 2.05, hi: 3.7, lo: i % 3 === 1 ? 0.05 : 0.35, kind: (i < 3 ? 'art' : i === 5 || i === 6 ? 'bar' : 'generic') as 'art' | 'bar' | 'generic', n: 2, doors: i % 3 === 1 ? [1] : [], m: UM })), holes: [{ x: X13[4], w: 2.0, lo: -1, hi: 4.6, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.6 }],
    draw: (q, L) => {
      const S = TP2, c = X13[4], piers = [0.45, ...X13.slice(0, 8).map((x, k) => (x + X13[k + 1]) / 2), L - 0.45];
      for (const [i, x] of X13.entries()) { if (i !== 4) { q.box('#43301f', x - 1.03, x + 1.03, 3.72, 4.4, 0.0, 0.1); q.box('#2c2f31', x - 1.03, x + 1.03, 4.4, 6.25, 0.005, 0.02); q.pane({ x, w: 2.06, lo: 4.4, hi: 6.25 }, 0.05, UM, 3, 2, 0.07); }
        balcony(q, S, x - 0.95, x + 0.95, 8.02, 0.3, 'iron'); for (const s of [-1, 1]) { pil(q, S, x + s * 0.88, 0.26, 7.95, 10.5, 0.1, { base: true }); q.box(S, x + s * 0.8 - 0.09, x + s * 0.8 + 0.09, 21.05, 22.9, 0, 0.07, true); } q.box(S, x - 1.05, x + 1.05, 10.5, 10.72, 0, 0.16, true);
        q.balustrade(S, x - 0.75, x + 0.75, 11.92, 0.55, 0.1, 0.25, 0.18); q.box(S, x - 0.98, x + 0.98, 11.72, 11.92, 0, 0.26, true); for (const s of [-1, 1]) { pil(q, S, x + s * 0.86, 0.24, 12.5, 14.9, 0.11, { ionic: true }); bracket(q, S, x + s * 0.88, 14.95, 15.5, 0, 0.3, 0.2); } q.box(S, x - 1.1, x + 1.1, 15.5, 15.66, 0, 0.36, true); q.box(S, x - 1.2, x + 1.2, 15.66, 15.76, 0, 0.44, true);
        q.balustrade(S, x - 0.75, x + 0.75, 16.5, 0.5, 0.1, 0.25, 0.18); aedicule(q, S, x, 17.05, 19.05, 1.25); hood(q, S, TP, x, 18.95, 'gable', { half: 1.05, h: 0.4, out: 0.4, relief: false }); q.box(S, x - 0.92, x + 0.92, 22.9, 23.05, 0, 0.12, true); q.railing(IR, x - 0.6, x + 0.6, 21.12, 0.5, 0.08, 0.1, 0.02); stucco(q, S, x, 23.4, 0.8); }
      for (const [i, v] of piers.entries()) { if (i === 4 || i === 5) continue; for (let y = 0.7; y < 6.2; y += 0.52) q.box(S, v - 0.46, v + 0.46, y, y + 0.46, 0, 0.2, true); q.box(S, v - 0.52, v + 0.52, -0.6, 0.7, 0, 0.26, true); q.box(S, v - 0.54, v + 0.54, 6.25, 6.5, 0, 0.3, true); }
      q.box(S, 0, L, 6.5, 6.7, 0, 0.24, true); q.box(TP, 0, L, 6.7, 7.0, 0, 0.16); q.box(S, 0, L, 7.0, 7.24, 0, 0.38, true);
      // the gate between flat pillars, a balcony on scrolls over it
      archway(q, S, c, 2.0, 4.6, { rim: 0.26, d: 0.16, impost: 0.18, key: 0.36 }); for (const s of [-1, 1]) { pil(q, S, c + s * 1.55, 0.5, 0.7, 6.3, 0.24, { base: true }); q.box(S, c + s * 1.55 - 0.32, c + s * 1.55 + 0.32, -0.6, 0.7, 0, 0.32, true); bracket(q, S, c + s * 1.55, 6.2, 7.2, 0, 0.8, 0.36); } stucco(q, S, c, 5.55, 1.1); balcony(q, S, c - 2.0, c + 2.0, 7.45, 1.0, 'stone'); eaves(q, L, 25.5, 0.85, 0.35, -0.7, 'metal#6d7275'); pipe(q, 0.1, 24.2);
    } }],
  rows: plainRow(LIST13, { w: 1.25, frame: 0.08, sash: [2, 2], sill: false }),
  members: [{ is: 'cornice', y: [11.15, 11.6], d: 0.42, under: 'teeth' }, { is: 'belt', y: [16.1, 16.3], d: 0.12 }, { is: 'cornice', y: [20.25, 20.5], d: 0.2, under: 'none' }, { is: 'cornice', y: [24.0, 25.5], d: 0.84, under: 'corbels', step: 0.56 }],
});
