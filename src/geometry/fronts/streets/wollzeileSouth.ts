import { awning } from '../cloth';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { balcony, oriel } from './bayKit';
import { letters, type Hole } from './herrengassePieces';
import { bowHood, plainRow, stucco } from './krugerPieces';
import { hood } from './ringHegel';
import { archway, corbels, field, IRON, OAK, pil, scrolls, steps, swagged, WHITE } from './ringPieces';
import { disc, facing } from './ringSigns';
import { eaves, even, house, pipe } from './viertelKit';

/** Wollzeile 18, 20, 22, 24 and 26 and what they show to Schulerstraße, with Schulerstraße 11; after photographs of Commons and KartaView, see photos.md. */

const NAVY: Mat = '#24304c';
const plate = (q: Part, x: number, n: string, y = 3.4, z = 0.02): void => { q.box(NAVY, x - 0.16, x + 0.16, y, y + 0.3, z, z + 0.03, true); letters(q, '#e6e6e2', n, x, y + 0.15, 0.17, z + 0.032, 0.24, 0.003, true); };
/** a front of glass in metal with a board across it */
const store = (x: number, w: number, kind: Hole['kind'], m: Mat, hi = 3.4, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.35, hi, as: 'glazed', kind, m, ring: 0, ...o });
const band = (q: Part, x: number, w: number, y0: number, y1: number, m: Mat, ink: Mat, s: string, o: { h?: number; at?: number; wide?: number; serif?: boolean } = {}): void => { q.box(m, x - w / 2, x + w / 2, y0, y1, 0.01, 0.1, true); if (s) letters(q, ink, s, x + (o.at ?? 0), (y0 + y1) / 2, o.h ?? (y1 - y0) * 0.5, 0.105, o.wide ?? w * 0.8, 0.012, o.serif ?? false); };

// ---------------------------------------------------------------- Schulerstraße 11: white, garlands under the top floor and long brackets between its windows, a black shop front; glass storeys above

const WH: Mat = '#cfccc6', WH2: Mat = '#d6d3cd', DG: Mat = 'metal#4a5358', BK: Mat = 'metal#232425';
const LIST11 = [[4.4, 8.0, 4.9, 6.55], [8.0, 12.2, 8.75, 11.05], [12.2, 16.3, 12.95, 15.15], [16.3, 20.4, 16.95, 18.85], [20.4, 24.5, 20.95, 22.7]] as const;
const seb = (q: Part, L: number, xs: number[], ends: number[]): void => {
  const S = WH2; q.box(S, 0, L, 8.0, 8.16, 0, 0.14, true); q.box(S, 0, L, 8.16, 8.3, 0, 0.22, true); q.box(S, 0, L, 20.4, 20.52, 0, 0.12, true); q.box(S, 0, L, 20.52, 20.64, 0, 0.2, true);
  for (const x of xs) { q.box(S, x - 0.78, x + 0.78, 20.78, 20.9, 0, 0.12, true); for (const s of [-1, 1]) { q.box(S, x + s * 0.68 - 0.06, x + s * 0.68 + 0.06, 20.9, 22.85, 0, 0.05, true); q.detail(0.1, () => swagged(q, S, x + s * 0.62, 1.05, 19.75, 0.24, 0.05)); } q.box(S, x - 0.78, x + 0.78, 22.75, 22.88, 0, 0.09, true); q.detail(0.1, () => { q.ball(S, [x, 19.72, 0.06], [0.2, 0.2, 0.08], 6); scrolls(q, S, x - 0.3, x + 0.3, 19.98, 0.14, 0.04); }); }
  // long brackets with a head between the windows of the top floor, coffers between them
  for (const x of ends) { bracket(q, S, x, 22.2, 23.7, 0, 0.55, 0.26); q.detail(0.1, () => { mask(q, S, x, 21.95, 0.1, 0.34); swagged(q, S, x, 0.3, 21.62, 0.3, 0.03); q.ball(S, [x, 19.62, 0.08], [0.12, 0.3, 0.1], 6); }); }
  corbels(q, S, 0.05, L - 0.05, 23.3, 23.7, 0.42, 0.62, 0.2);
};
const glassTop = (q: Part, L: number, y0: number, y1: number, n: number): void => { q.pane({ x: L / 2, w: L - 0.04, lo: y0, hi: y1 }, 0.06, DG, n, Math.max(1, Math.round((y1 - y0) / 1.5)), 0.07, '#4e6470'); q.box(DG, 0, L, y1 - 0.12, y1 + 0.06, -0.3, 0.12, true); };
const R11 = plainRow(LIST11, { w: 1.12, frame: 0, sash: [2, 2] }, [{ w: 1.45, frame: 0.05, sash: [2, 2] }, {}, {}, {}, {}]), M11: Parameters<typeof house>[0]['members'] = [{ is: 'cornice', y: [23.7, 24.5], d: 0.72, under: 'none' }];
export const Sr11 = house({
  key: 'sr11', house: 'context-92', photos: ['commons:Wien 01 Grünangergasse a.jpg', 'commons:Wien 01 Schulerstraße a.jpg'], top: 24.5, foot: 4.4, wall: WH, trim: WH2, base: WH, sashes: WHITE, ground: { foot: [0.3, 0.04, '#3a3a3b'] },
  sides: [{ edges: [1], L: 5.76, x: [1.55, 4.15], holes: [store(1.6, 2.3, 'fashion', BK, 3.3), store(4.4, 2.6, 'fashion', BK, 3.3, { lo: 0.1 })], draw: (q, L) => { seb(q, L, [1.55, 4.15], [0.25, 2.85, 5.5]); q.box(BK, 0, L, 3.3, 4.2, 0.01, 0.12, true); letters(q, '#e8e8e6', 'Seb', 1.35, 3.75, 0.62, 0.125, 1.5, 0.03, false); for (const x of [0.12, 2.95]) q.box(BK, x - 0.12, x + 0.12, -0.6, 3.3, 0, 0.1, true); glassTop(q, L, 24.6, 25.7, 4); } }],
  rows: R11, members: M11,
});
export const Sr11b = house({
  key: 'sr11b', house: 'context-493', photos: ['commons:Wien 01 Grünangergasse a.jpg'], top: 24.5, foot: 4.4, wall: WH, trim: WH2, base: WH, sashes: WHITE, ground: { foot: [0.3, 0.04, '#3a3a3b'] },
  sides: [
    { edges: [3], L: 4.75, x: [1.0, 3.6], holes: [{ x: 2.35, w: 3.9, lo: -1, hi: 3.3, as: 'door', m: 'metal#b9b8b2', ring: 0, deep: 0.35 }], draw: (q, L) => { seb(q, L, [1.0, 3.6], [2.3]); q.box(BK, 0, L, 3.3, 4.2, 0.01, 0.12, true); q.box(BK, 0, 0.36, -0.6, 3.3, 0, 0.1, true); q.box(BK, 4.35, L, -0.6, 3.3, 0, 0.1, true); q.detail(0.06, () => { for (let y = 0.2; y < 3.2; y += 0.22) q.box('metal#9d9c97', 0.42, 4.28, y, y + 0.02, -0.33, -0.3); }); glassTop(q, L, 24.6, 26.6, 3); glassTop(q, L, 26.75, 29.95, 3); q.box(DG, 0, 0.12, 26.6, 30, 0, 0.2, true); q.box(DG, L - 0.12, L, 26.6, 30, 0, 0.2, true); } },
    { edges: [5], L: 2.2, x: [1.05], fore: [[0, 2.2, 2.04]], holes: [{ x: 1.15, w: 1.2, lo: -1, hi: 3.0, as: 'door', m: '#d8d6d0', ring: 0, deep: 0.4 }], draw: (q, L) => { const r = 2.04; q.box('#c9c6bf', 0.02, L - 0.02, 24.4, 24.55, 0, r, true); q.box(WH2, 0, L, 23.7, 24.5, 0, r + 0.72, true); for (const [y, h, d] of [[8.0, 0.16, 0.14], [8.16, 0.14, 0.22], [20.4, 0.12, 0.12], [20.52, 0.12, 0.2]]) q.box(WH2, 0, L, y, y + h, 0, r + d, true); bracket(q, WH2, 0.15, 22.2, 23.7, r, 0.55, 0.26); bracket(q, WH2, L - 0.2, 22.2, 23.7, r, 0.55, 0.26); q.box(BK, 0, L, 3.3, 4.2, r, r + 0.12, true); q.box(WH, 1.86, L, -0.6, 3.3, r, r + 0.06, true); plate(q, 2.02, '11', 2.4, r + 0.06); } },
  ],
  rows: R11, members: [],
});

// ---------------------------------------------------------------- Wollzeile 18 and Schulerstraße 13: stone grey with rough yellow brick; round arches between pilasters on the second floor, a bay on two great scrolls towards Wollzeile

const GS: Mat = '#aba695', GS2: Mat = '#b3ae9e', YB: Mat = 'clinker#aaa083', A18 = [1.3, 3.75, 6.17, 8.6, 11.05], A13 = [1.5, 3.95, 6.4, 8.85, 11.25];
const LIST18 = [[4.95, 8.2, 5.35, 7.35], [8.2, 12.2, 8.95, 11.15], [12.2, 15.9, 12.75, 14.8], [15.9, 19.5, 16.45, 18.4], [19.5, 23.9, 20.15, 22.0]] as const;
const grey18 = (q: Part, L: number, xs: number[], skip: number[], low: number): void => {
  const S = GS2, u = xs[1] - xs[0], free = (x: number, y0: number, y1: number): void => { q.quad(YB, [x - u / 2 + 0.05, y0, 0.012], [x - 0.72, y0, 0.012], [x - 0.72, y1, 0.012], [x - u / 2 + 0.05, y1, 0.012]); q.quad(YB, [x + 0.72, y0, 0.012], [x + u / 2 - 0.05, y0, 0.012], [x + u / 2 - 0.05, y1, 0.012], [x + 0.72, y1, 0.012]); };
  for (const [i, x] of xs.entries()) {
    // rough blocks between the windows of the first floor, a keystone with scrolls
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) if (k % 2 === 0) q.box('#9f9a89', Math.min(x + s * 0.72, x + s * (u / 2 - 0.05)), Math.max(x + s * 0.72, x + s * (u / 2 - 0.05)), low + 0.35 + k * 0.5, low + 0.35 + k * 0.5 + 0.44, 0, 0.12, true);
    for (const s of [-0.34, 0, 0.34]) q.prism(S, [[x + s - 0.13, 7.4], [x + s + 0.13, 7.4], [x + s + 0.18, 7.95], [x + s - 0.18, 7.95]], 0, 0.16);
    if (!skip.includes(i)) {
      archway(q, S, x, 1.16, 11.15, { rim: 0.17, d: 0.12, impost: 0.12, key: 0.22 }); for (const s of [-1, 1]) pil(q, S, x + s * (u / 2 - 0.2), 0.24, 8.9, 11.55, 0.1); q.box(S, x - 0.72, x + 0.72, 8.32, 8.42, 0, 0.12, true); q.box(S, x - 0.72, x + 0.72, 8.85, 8.96, 0, 0.14, true); q.detail(0.1, () => { for (const s of [-0.42, 0, 0.42]) q.arc(S, x + s, 8.63, 0.12, 0.2, 0, 0.07, 0, Math.PI * 2, 10); });
      for (const [a, b] of [[12.5, 15.0], [16.2, 18.55]]) { for (const s of [-1, 1]) q.box(S, x + s * 0.68 - 0.09, x + s * 0.68 + 0.09, a, b, 0, 0.09, true); }
      q.box(S, x - 0.8, x + 0.8, 12.4, 12.55, 0, 0.17, true); q.box(S, x - 0.82, x + 0.82, 14.92, 15.06, 0, 0.24, true); bowHood(q, S, x, 15.06, 0.8, 0.42); q.detail(0.1, () => { disc(q, S, x, 15.42, 0.13, 0.24); mask(q, S, x, 15.4, 0.12, 0.3); });
      q.box(S, x - 0.8, x + 0.8, 16.1, 16.25, 0, 0.17, true); q.box(S, x - 0.84, x + 0.84, 18.52, 18.66, 0, 0.24, true); q.detail(0.1, () => stucco(q, S, x, 18.95, 0.5)); free(x, 12.4, 15.85); free(x, 16.05, 19.3); }
    archway(q, S, x, 1.1, 22.0, { rim: 0.16, d: 0.1, impost: 0.1 }); free(x, 19.95, 22.3); q.box(S, x - 0.76, x + 0.76, 20.0, 20.14, 0, 0.14, true); }
  for (const [x, s] of [[0.13, 1], [L - 0.13, -1]] as const) q.box(S, x - 0.13, x + 0.13, 12.3, 22.4, 0, 0.09 + s * 0, true);
  for (let k = 0, n = Math.round(L / 0.62); k <= n; k++) bracket(q, S, 0.12 + (k * (L - 0.24)) / n, 22.75, 23.35, 0, 0.5, 0.18); eaves(q, L, 24.1, 0.8, 0.5, -0.8, 'tile#7d5c4b');
};
export const Wz18 = house({
  key: 'wz18', house: 'context-487', photos: ['commons:Haus-Wollzeile 18-01.jpg', 'commons:Wien 01 Grünangergasse a.jpg', 'commons:Haus-Wollzeile 20-01.jpg'], top: 23.95, drop: [1.25, 23.3], foot: 4.95, wall: GS, trim: GS2, base: GS, rough: '#a39e8c', sashes: WHITE, ground: { foot: [0.4, 0.06, '#8f8a7c'] },
  sides: [
    { edges: [21], L: 12.34, x: A18, rows: { 2: { bays: { 2: null } }, 3: { bays: { 2: null } }, 4: { bays: { 2: null } } }, holes: [{ x: 0.95, w: 1.25, lo: -1, hi: 2.9, as: 'door', m: 'metal#6d716f', light: 'glass', ring: 0, deep: 0.5 }, store(4.55, 5.2, 'home', 'metal#6f9a92', 2.85, { cols: 4 }), store(9.55, 3.7, 'gift', 'sash#8a5532', 2.85, { cols: 3 })],
      draw: (q, L) => {
        grey18(q, L, A18, [2], 4.95); const TE: Mat = 'metal#6f9a92', c = A18[2];
        // two shops: one of sea green metal with a glass front as high as the mezzanine, one of brown wood with an awning
        q.pane({ x: 4.95, w: 4.3, lo: 3.0, hi: 4.75 }, 0.05, TE, 3, 1, 0.07, '#45545a'); q.box(TE, 1.75, 7.2, 2.82, 3.02, 0, 0.14, true); q.box(TE, 1.75, 7.2, 4.7, 4.9, 0, 0.14, true); q.box(TE, 1.75, 2.75, 3.0, 4.72, 0, 0.06, true); q.detail(0.05, () => { for (let y = 3.1; y < 4.65; y += 0.1) q.box('metal#31403f', 1.85, 2.68, y, y + 0.045, 0.06, 0.09); }); letters(q, '#e6e3d6', 'LACKSTÄTTER GESCHIRR', 4.95, 2.92, 0.15, 0.145, 3.6, 0.01, false);
        q.box('sash#96603a', 7.45, 11.65, 2.85, 4.85, 0, 0.1, true); field(q, 'sash#7a4a2b', 8.0, 11.1, 3.75, 4.55, 0.1, 0.1); awning(q, { m: 'fabric#2f5a45', d: 1.0, drop: 0.55, valance: 0.24, cheeks: true }, 7.6, 11.5, 3.5, 0.1); letters(q, '#d6b866', 'Papeterie Herzilein', 9.55, 4.15, 0.3, 0.125, 2.8, 0.01, true); plate(q, 1.72, '18', 3.05, 0.14);
        // the bay on its scrolls
        oriel(q, { c, half: 1.05, out: 0.95, slant: 0.14, y0: 8.45, y1: 19.4, floors: [[9.15, 11.1], [12.8, 14.8], [16.5, 18.4]], arch: [true, false, false], wall: GS, trim: GS2, sash: WHITE, w: 1.12, cols: 2, rows: 2, side: 0.4, ledges: true, more: (p, l) => { for (const x of [0.16, l - 0.16]) { p.column(GS2, x, 0.1, 9.05, 11.5, 0.12, 8); pil(p, GS2, x, 0.24, 12.7, 15.1, 0.08); pil(p, GS2, x, 0.24, 16.4, 18.7, 0.08); } for (const y of [11.6, 15.35]) { p.box(GS2, -0.1, l + 0.1, y, y + 0.2, 0, 0.26, true); p.box(GS2, -0.16, l + 0.16, y + 0.2, y + 0.32, 0, 0.36, true); } p.detail(0.1, () => { for (const x of [0.6, l / 2, l - 0.6]) p.arc(GS2, x, 8.75, 0.12, 0.2, 0, 0.06, 0, Math.PI * 2, 10); }); } });
        for (const s of [-1, 1]) { bracket(q, GS2, c + s * 0.95, 6.75, 8.22, 0, 1.0, 0.36); q.arc(GS2, c + s * 0.95, 7.95, 0.06, 0.17, 0.98, 1.05, 0, Math.PI * 2, 10); } q.box(GS2, c - 1.35, c + 1.35, 8.1, 8.3, 0, 1.08, true); q.balustrade(GS2, c - 1.1, c + 1.1, 19.68, 0.8, 0.85, 0.24, 0.18); for (const x of [c - 1.1, c + 1.1]) q.box(GS2, x - 0.1, x + 0.1, 19.68, 20.5, 0, 0.94, true);
      } },
    { edges: [5], L: 12.69, up: 0.05, x: A13, holes: [store(1.5, 1.4, 'restaurant', 'sash#3b3128', 3.6), store(3.95, 1.4, 'restaurant', 'sash#3b3128', 3.6), { x: 6.4, w: 1.6, lo: -1, hi: 3.75, as: 'door', m: OAK, light: 'glass', ring: 0.16, deep: 0.5 }, store(8.85, 1.4, 'books', 'sash#3b3128', 3.6), store(11.25, 1.4, 'books', 'sash#3b3128', 3.6)],
      draw: (q, L) => { grey18(q, L, A13, [], 4.6); for (const x of A13) if (x !== 6.4) { for (const s of [-1, 1]) for (let k = 0; k < 5; k++) q.box('#9f9a89', x + s * 0.98 - 0.22, x + s * 0.98 + 0.22, 0.45 + k * 0.72, 1.05 + k * 0.72, 0, 0.13, true); q.box('#c3a550', x - 0.95, x + 0.95, 3.7, 4.25, 0.02, 0.12, true); letters(q, '#3a3026', x < 5 ? 'RESTAURANT' : 'WEINSTUBE', x, 3.98, 0.26, 0.125, 1.5, 0.008, true); } plate(q, 7.45, '13', 3.0); q.box(GS2, 0, L, 4.4, 4.6, 0, 0.16, true); pipe(q, 12.5, 22.6); } },
  ],
  rows: plainRow(LIST18, { w: 1.06, frame: 0, sash: [2, 2], sill: false }, [{}, { arch: true }, {}, {}, { arch: true, w: 1.0 }]),
  members: [{ is: 'cornice', y: [4.7, 5.0], d: 0.2, under: 'none' }, { is: 'cornice', y: [7.95, 8.3], d: 0.32, under: 'none' }, { is: 'cornice', y: [11.55, 12.25], d: 0.34, under: 'teeth' }, { is: 'belt', y: [15.88, 16.04], d: 0.1 }, { is: 'cornice', y: [19.3, 19.68], d: 0.24, under: 'none' }, { is: 'cornice', y: [23.35, 23.95], d: 0.72, under: 'none' }],
});

// ---------------------------------------------------------------- Wollzeile 20 and Schulerstraße 15: low house of the Biedermeier, olive over a white ground floor with an old stone portal; the side to Schulerstraße inferred from this one

const OL: Mat = '#b8b095', OL2: Mat = '#c2ba9f', LM: Mat = '#d3d1cb', A20 = [1.55, 4.15, 7.05, 10.3, 12.95], A15 = even(1.5, 16.25, 7);
const LIST20 = [[4.9, 8.65, 5.6, 7.75], [8.65, 12.2, 9.3, 11.2], [12.2, 16.0, 12.85, 14.55]] as const;
const olive = (q: Part, L: number, xs: number[], wide: number): void => { for (const [i, x] of xs.entries()) { const w = i === wide ? 1.12 : 0.62; for (const [y, d] of [[8.02, 0.3], [11.45, 0.28]]) { q.box(OL2, x - w - 0.26, x + w + 0.26, y, y + 0.12, 0, d * 0.7, true); q.box(OL2, x - w - 0.36, x + w + 0.36, y + 0.12, y + 0.24, 0, d, true); q.quad('metal#8d918a', [x - w - 0.38, y + 0.24, d + 0.02], [x + w + 0.38, y + 0.24, d + 0.02], [x + w + 0.38, y + 0.4, 0], [x - w - 0.38, y + 0.4, 0]); } for (const [a, b] of [[5.02, 5.36], [8.8, 9.08], [12.38, 12.64]]) field(q, OL2, x - w, x + w, a, b, 0.06, 0.05); for (const y of [5.44, 9.16, 12.7]) q.box(OL2, x - w - 0.2, x + w + 0.2, y, y + 0.12, 0, 0.15, true); } eaves(q, L, 16.0, 0.7, 0.35, -0.5, 'metal#6f736d'); };
const PRT: Mat = '#a79f92';
export const Wz20 = house({
  key: 'wz20', house: 'context-494', photos: ['commons:Haus-Wollzeile 20-01.jpg', 'commons:Haus-Wollzeile 18-01.jpg', 'kartaview:2141528'], top: 16.0, drop: [0.85, 15.1], foot: 4.9, wall: OL, trim: OL2, base: LM, sashes: WHITE, ground: { trim: LM, course: 0.42, len: 60, deep: 0.03, from: 0.5, to: 4.1, foot: [0.45, 0.05, '#a7a59f'] },
  sides: [
    { edges: [4], L: 15.11, x: A20, rows: Object.fromEntries([1, 2, 3].map((r) => [r, { bays: { 2: { w: 2.2, sash: [4, 2] as [number, number] } } }])), holes: [store(1.55, 1.5, 'fashion', '#cfcdc7', 3.5, { lo: 0.05 }), store(4.1, 1.5, 'fashion', '#cfcdc7', 3.5), { x: 7.05, w: 1.9, lo: -1, hi: 3.55, arch: true, as: 'door', m: 'sash#7a5636', light: 'glass', ring: 0, deep: 0.5 }, store(10.2, 2.9, 'fashion', 'metal#83888c', 3.0, { cols: 2 }), store(13.35, 2.7, 'fashion', 'metal#83888c', 3.0, { cols: 2 })],
      draw: (q, L) => { olive(q, L, A20, 2); steps(q, LM, 0, L, 4.3, [[0.16, 0.12], [0.2, 0.22], [0.12, 0.3]]); archway(q, PRT, 7.05, 1.9, 3.55, { rim: 0.32, d: 0.16, impost: 0.2, key: 0.4 }); for (const s of [-1, 1]) q.box(PRT, 7.05 + s * 1.12 - 0.17, 7.05 + s * 1.12 + 0.17, -0.6, 2.62, 0, 0.16, true); q.box(PRT, 5.75, 8.35, 3.95, 4.12, 0, 0.26, true);
        letters(q, '#4a4a4a', 'SCHNEEWEISS', 2.85, 3.85, 0.24, 0.012, 2.6, 0.02, false); q.box('metal#8b9094', 8.65, L - 0.1, 3.0, 4.2, 0.01, 0.1, true); q.box('metal#33363a', 9.0, 11.4, 3.2, 3.95, 0.1, 0.13, true); letters(q, '#e6e6e4', 'KONI', 10.2, 3.57, 0.4, 0.135, 1.6, 0.01, false); q.box('metal#6e7377', 11.72, 11.86, -0.6, 3.0, 0, 0.1, true); plate(q, 8.5, '20', 2.5, 0.05); pipe(q, 0.1, 15.6, 'metal#a59f8c'); } },
    { edges: [1], L: 17.77, up: 0, x: A15, holes: [store(1.5, 1.45, 'shoes', 'metal#4c4f50', 3.2), store(3.96, 1.45, 'shoes', 'metal#4c4f50', 3.2), { x: 6.4, w: 1.6, lo: -1, hi: 3.4, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2, wedge: 0.3, deep: 0.5 }, store(8.88, 1.45, 'shoes', 'metal#4c4f50', 3.2, { lo: 0.05 }), store(11.33, 1.45, 'shoes', 'metal#4c4f50', 3.2), { x: 13.8, w: 1.15, lo: 1.1, hi: 3.1, as: 'sash', m: WHITE, ring: 0.14 }, { x: 16.25, w: 1.15, lo: 1.1, hi: 3.1, as: 'sash', m: WHITE, ring: 0.14 }],
      draw: (q, L) => { olive(q, L, A15, -1); steps(q, LM, 0, L, 4.4, [[0.14, 0.12], [0.18, 0.22], [0.1, 0.28]]); band(q, 10.1, 4.0, 3.35, 3.85, 'metal#4c4f50', '#e4dfd0', 'SYRUP', { h: 0.32, wide: 1.6 }); plate(q, 7.6, '15', 2.6, 0.05); pipe(q, L - 0.2, 15.6, 'metal#a59f8c'); } },
  ],
  rows: plainRow(LIST20, { w: 1.12, frame: 0.12, sash: [2, 2], sill: false }),
  members: [{ is: 'belt', y: [8.52, 8.68], d: 0.07 }, { is: 'cornice', y: [15.2, 16.0], d: 0.66, under: 'none' }],
});

// ---------------------------------------------------------------- Wollzeile 22 and Schulerstraße 17, "Zum roten Rössel": rose plaster, ledges over the windows, two windows together over the gate; Schulerstraße inferred from this side

const PK: Mat = '#c9b5a7', PK2: Mat = '#d2c0b3', DK: Mat = 'sash#3a2c28', A22 = [1.9, 4.5, 7.1, 10.85, 14.2, 16.75, 19.2], AT22 = [1.9, 4.5, 7.1, 10.1, 11.6, 14.2, 16.75, 19.2], A17 = even(1.6, 18.0, 7);
const LIST22 = [[5.2, 9.3, 6.1, 8.25], [9.3, 13.1, 10.0, 12.05], [13.1, 16.8, 13.75, 15.6], [16.8, 20.7, 17.4, 18.95]] as const;
const rose22 = (q: Part, L: number, xs: number[], twin: number): void => {
  const S = PK2; for (const [i, x] of xs.entries()) { const w = i === twin ? 1.32 : 0.62;
    for (const [y, d] of [[8.6, 0.26], [12.35, 0.3], [15.88, 0.24], [19.15, 0.18]]) { if (i === twin && y === 15.88) { hood(q, S, PK, x, 15.6, 'gable', { half: 1.5, h: 0.44, out: 0.3, relief: false }); continue; } q.box(S, x - w - 0.18, x + w + 0.18, y, y + 0.1, 0, d * 0.65, true); q.box(S, x - w - 0.28, x + w + 0.28, y + 0.1, y + 0.2, 0, d, true); q.quad('metal#8a8d8c', [x - w - 0.3, y + 0.2, d + 0.02], [x + w + 0.3, y + 0.2, d + 0.02], [x + w + 0.3, y + 0.32, 0], [x - w - 0.3, y + 0.32, 0]); }
    for (const y of [5.96, 9.86, 13.61, 17.27]) q.box(S, x - w - 0.18, x + w + 0.18, y, y + 0.12, 0, 0.15, true); for (const [a, b] of [[5.45, 5.85], [9.42, 9.76], [13.2, 13.5]]) field(q, S, x - w, x + w, a, b, 0.06, 0.05); }
  for (let k = 0, n = Math.round(L / 1.15); k <= n; k++) bracket(q, S, 0.2 + (k * (L - 0.4)) / n, 19.75, 20.2, 0, 0.42, 0.16); eaves(q, L, 20.75, 0.75, 0.3, -0.6, 'metal#75787a');
};
export const Wz22 = house({
  key: 'wz22', house: 'context-100', photos: ['commons:Wollzeile 22.jpg', 'kartaview:2141530', 'commons:Haus-Wollzeile 20-01.jpg'], top: 20.75, drop: [0.4, 19.7], foot: 5.2, wall: PK, trim: PK2, base: '#c2a893', sashes: DK, ground: { foot: [0.4, 0.05, '#8d837b'] },
  sides: [
    { edges: [8, 9], L: 20.83, x: AT22, holes: [store(3.1, 5.6, 'sweets', BK, 2.95, { cols: 3 }), store(7.75, 3.3, 'antiques', BK, 2.95, { cols: 2 }), { x: 11.3, w: 1.95, lo: -1, hi: 3.35, arch: true, as: 'door', m: 'sash#352a26', light: 'glass', ring: 0, deep: 0.6 }, store(17.0, 6.6, 'men', BK, 2.95, { cols: 4 })],
      draw: (q, L) => { rose22(q, L, A22, 3);
        for (const [a, b] of [[0.2, 5.95], [6.05, 9.45], [13.6, 20.4]]) q.box(BK, a, b, 2.95, 4.75, 0.01, 0.12, true); q.box('metal#c9c7c0', 0.2, 5.95, 2.9, 3.0, 0, 0.3, true); q.box('#d8d5cb', 2.7, 4.3, 3.15, 4.65, 0.12, 0.14, true); letters(q, '#4b4034', 'Berger', 3.5, 4.05, 0.36, 0.142, 1.2, 0.004, true); letters(q, '#4b4034', 'FEINSTE CONFISERIE', 3.5, 3.45, 0.1, 0.142, 1.3, 0.004, false); disc(q, '#6d8a3a', 1.5, 3.85, 0.125, 0.4); disc(q, '#3a2a20', 1.35, 3.8, 0.13, 0.22); q.box('#514a41', 4.55, 5.8, 3.3, 4.5, 0.12, 0.13, true);
        letters(q, '#d5d3cc', 'ART NOUVEAU-ART DECO', 7.75, 4.45, 0.24, 0.125, 3.0, 0.004, true); disc(q, '#b4392c', 7.4, 3.75, 0.126, 0.3); q.arc('#d5d3cc', 7.85, 3.55, 0.36, 0.39, 0.12, 0.13, 0, Math.PI * 2, 20);
        letters(q, '#b9b9b6', 'DIETMAR HAAS', 15.6, 4.2, 0.4, 0.125, 2.8, 0.01, false); q.box('#b4392c', 14.2, 19.6, 3.62, 3.68, 0.12, 0.13, true); letters(q, '#b9b9b6', "men's fashion walk", 18.4, 3.5, 0.13, 0.125, 1.4, 0.003, false);
        facing(q, 6.0, 0.3, 1.25, (p, l) => { p.box('#c08f35', 0, l, 3.2, 4.55, -0.05, 0, true); letters(p, '#f0e6cf', 'Berger', l / 2, 4.0, 0.24, 0.004, l * 0.8, 0.003, true); }); facing(q, 9.75, 0.3, 1.3, (p, l) => { p.box('#222324', 0, l, 3.5, 4.8, -0.05, 0, true); letters(p, '#d5d3cc', 'ART DECO', l / 2, 4.5, 0.15, 0.004, l * 0.8, 0.003, true); disc(p, '#b4392c', l / 2, 3.95, 0.006, 0.17); }); for (const x of [6.0, 9.75]) q.box(IRON, x - 0.02, x + 0.02, x < 7 ? 4.55 : 4.8, x < 7 ? 4.6 : 4.85, 0, 1.3);
        // the gate in its darker surround, the red horse in an oval over it
        const c = 11.3, K: Mat = '#a68b78'; archway(q, K, c, 1.95, 3.35, { rim: 0.16, d: 0.12 }); for (const s of [-1, 1]) q.box(K, c + s * 1.06 - 0.09, c + s * 1.06 + 0.09, -0.6, 2.38, 0, 0.12, true); q.curve(() => { for (let k = 0; k < 24; k++) { const f = (t: number, r: number): [number, number] => [c + Math.cos(t) * r * 0.42, 4.28 + Math.sin(t) * r * 0.58], a = (k / 24) * Math.PI * 2, b = ((k + 1) / 24) * Math.PI * 2, [p0, p1, p2, p3] = [f(a, 1), f(b, 1), f(b, 0.8), f(a, 0.8)]; q.quad(K, [p1[0], p1[1], 0.1], [p2[0], p2[1], 0.12], [p3[0], p3[1], 0.12], [p0[0], p0[1], 0.1]); q.quad(K, [p0[0], p0[1], 0], [p1[0], p1[1], 0], [p1[0], p1[1], 0.1], [p0[0], p0[1], 0.1]); } }); disc(q, '#7b6858', c, 4.28, 0.015, 0.34, 0.47); q.ball('#5a3a30', [c + 0.02, 4.2, 0.07], [0.12, 0.2, 0.09], 7); q.ball('#5a3a30', [c - 0.08, 4.46, 0.09], [0.08, 0.1, 0.07], 6); for (const s of [-1, 1]) q.limb('#5a3a30', [c + s * 0.05, 4.08, 0.08], [c + s * 0.1, 3.86, 0.08], 0.03, 0.022, 5);
        plate(q, 12.75, '22', 2.9); pipe(q, L - 0.12, 20.2, 'metal#8e8a86'); } },
    { edges: [2], L: 19.61, up: 0, x: A17, holes: [store(1.9, 2.4, 'men', BK, 3.1), store(5.2, 2.6, 'men', BK, 3.1, { cols: 2 }), { x: 9.0, w: 1.9, lo: -1, hi: 3.35, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2, wedge: 0.3, deep: 0.55 }, ...[12.53, 15.27, 18.0].map((x): Hole => ({ x, w: 1.3, lo: 1.0, hi: 3.2, as: 'sash', m: DK, ring: 0.16, cols: 2, rows: 2 }))],
      draw: (q, L) => { rose22(q, L, A17, -1); band(q, 3.6, 5.8, 3.3, 3.95, BK, '#b9b9b6', 'DIETMAR HAAS', { h: 0.3, wide: 2.6 }); plate(q, 10.3, '17', 2.7); pipe(q, 0.15, 20.2, 'metal#8e8a86'); } },
  ],
  rows: plainRow(LIST22, { w: 1.12, frame: 0.13, sash: [2, 3], sill: false }, [{}, {}, {}, { sash: [2, 2] }]),
  members: [{ is: 'cornice', y: [4.95, 5.2], d: 0.2, under: 'none' }, { is: 'cornice', y: [9.05, 9.32], d: 0.2, under: 'none' }, { is: 'cornice', y: [20.2, 20.75], d: 0.62, under: 'none' }],
});

// ---------------------------------------------------------------- Wollzeile 24 and Schulerstraße 19: grey plaster of about 1910, a bay on the middle axis over a slab with iron stays, balconies left and right of it on different floors; Schulerstraße inferred

const GY: Mat = '#bab3a8', GY2: Mat = '#c4beb4', AQ: Mat = 'metal#3d6e86', A24 = [1.5, 3.95, 6.35, 11.25, 13.65, 16.1], A19 = even(1.6, 14.25, 6), ALL24 = [1.5, 3.95, 6.35, 8.8, 11.25, 13.65, 16.1].map((v) => v / 17.59);
const LIST24 = [[5.4, 9.2, 6.05, 8.3], [9.2, 12.8, 9.75, 12.0], [12.8, 16.3, 13.35, 15.5], [16.3, 19.8, 16.85, 18.95], [19.8, 23.3, 20.35, 22.35], [23.3, 26.9, 23.8, 25.5]] as const;
const plain24 = (q: Part, L: number, xs: number[]): void => { for (const x of xs) for (const [, , a, b] of LIST24) { for (const s of [-1, 1]) q.box(GY2, x + s * 0.72 - 0.07, x + s * 0.72 + 0.07, a, b + 0.16, 0, 0.05, true); q.box(GY2, x - 0.79, x + 0.79, b + 0.02, b + 0.16, 0, 0.05, true); q.box(GY2, x - 0.82, x + 0.82, a - 0.13, a, 0, 0.13, true); } corbels(q, GY2, 0.1, L - 0.1, 25.95, 26.25, 0.4, 0.9, 0.3); eaves(q, L, 26.9, 0.85, 0.4, -0.7, 'metal#6d7376'); };
export const Wz24 = house({
  key: 'wz24', house: 'context-373', photos: ['kartaview:2141530', 'kartaview:2141531', 'kartaview:2141532', 'commons:Riemergasse 2.jpg'], top: 26.9, foot: 5.4, wall: GY, trim: GY2, base: GY, sashes: 'sash#c9c5ba', ground: { foot: [0.4, 0.05, '#8b867e'] },
  sides: [
    { edges: [20], L: 17.59, x: A24, rows: { 1: { at: ALL24 }, 6: { at: ALL24 } }, holes: [store(3.1, 5.6, 'fashion', AQ, 2.9, { cols: 3 }), store(8.2, 3.6, 'fashion', 'metal#2d2b2a', 2.9, { cols: 2 }), { x: 11.3, w: 1.6, lo: -1, hi: 3.2, as: 'door', m: OAK, light: 'glass', ring: 0.12, deep: 0.5 }, store(15.0, 4.7, 'jewelry', BK, 2.9, { cols: 3 })],
      draw: (q, L) => {
        plain24(q, L, A24); const c = 8.8; for (const s of [-1, 1]) q.box(GY2, c + s * 0.72 - 0.07, c + s * 0.72 + 0.07, 6.05, 8.46, 0, 0.05, true);
        q.box(AQ, 0.25, 6.0, 2.9, 4.9, 0.01, 0.12, true); q.detail(0.05, () => { for (let x = 0.7; x < 5.9; x += 0.48) q.box('metal#2f5a70', x, x + 0.03, 3.65, 4.9, 0.12, 0.14); }); q.box('#4f8fae', 0.6, 5.2, 3.0, 3.6, 0.12, 0.17, true); letters(q, '#d9c46a', 'SAMUU', 2.9, 3.3, 0.38, 0.175, 2.6, 0.01, false); q.box('metal#2d2b2a', 6.35, 10.1, 2.9, 3.6, 0.01, 0.14, true); q.box(BK, 12.6, 17.35, 2.9, 4.7, 0.01, 0.12, true); q.box('#1c1c1d', 14.9, 17.1, 3.15, 4.55, 0.12, 0.15, true); letters(q, '#b9b9b8', 'KAOS', 16.0, 3.9, 0.55, 0.155, 1.4, 0.006, false);
        facing(q, 6.1, 0.3, 1.5, (p, l) => { p.box('#4f8fae', 0, l, 3.4, 4.3, -0.05, 0, true); letters(p, '#d9c46a', 'SAMUU', l / 2, 3.85, 0.3, 0.004, l * 0.84, 0.003, false); }); q.box(IRON, 6.08, 6.12, 4.3, 4.35, 0, 1.5); facing(q, 12.45, 0.25, 1.25, (p, l) => { p.box('#1c1c1d', 0, l, 3.3, 4.1, -0.05, 0, true); letters(p, '#d0d0ce', 'KAOS', l / 2, 3.72, 0.26, 0.004, l * 0.7, 0.003, false); }); plate(q, 12.3, '24', 2.6);
        // the bay on its slab, stays of iron under it
        oriel(q, { c, half: 1.35, out: 0.95, slant: 0.5, y0: 9.3, y1: 23.1, floors: LIST24.slice(1, 5).map(([, , a, b]) => [a, b]), wall: GY, trim: GY2, sash: 'sash#c9c5ba', n: 2, w: 0.98, cols: 1, rows: 2, side: 0.5, ledges: false, more: (p, l) => { for (const [, , a] of LIST24.slice(1, 5)) p.box(GY2, 0.12, l - 0.12, a - 0.13, a, 0, 0.12, true); } });
        balcony(q, GY2, 5.35, c - 1.85, 9.3, 1.15, 'iron'); balcony(q, GY2, c + 1.85, 12.35, 12.85, 1.15, 'iron'); q.box(GY2, c - 2.0, c + 2.0, 9.02, 9.2, 0, 1.2, true); for (const s of [-1, 1]) for (const d of [0, 0.32]) q.limb(IRON, [c + s * (0.75 + d), 9.02, 1.1], [c + s * (0.75 + d), 7.75, 0.05], 0.026, 0.026, 5); balcony(q, GY2, c - 1.6, c + 1.6, 23.45, 1.1, 'iron');
        for (const x of [5.2, 12.4]) q.box(GY2, x - 0.3, x + 0.3, 13.2, 25.8, 0, 0.05, true); pipe(q, 0.12, 26.3, 'metal#9b9890'); } },
    { edges: [14], L: 15.84, x: A19, holes: [store(1.9, 2.6, 'restaurant', 'sash#3a2c24', 3.2, { cols: 2 }), { x: 5.0, w: 1.6, lo: -1, hi: 3.3, as: 'door', m: OAK, light: 'glass', ring: 0.14, deep: 0.5 }, store(8.6, 3.6, 'restaurant', 'sash#3a2c24', 3.2, { cols: 3 }), store(13.2, 3.6, 'restaurant', 'sash#3a2c24', 3.2, { cols: 3 })],
      draw: (q, L) => { plain24(q, L, A19); band(q, 10.9, 7.8, 3.45, 4.15, 'sash#3a2c24', '#d8c79c', 'PORTERHOUSE', { h: 0.4, wide: 4.6, serif: true }); q.box('sash#3a2c24', 0.6, 3.2, 3.45, 4.15, 0.01, 0.1, true); plate(q, 6.1, '19', 2.6); for (const x of [2.95, 12.9]) q.box(GY2, x - 0.22, x + 0.22, 9.5, 25.8, 0, 0.06, true); balcony(q, GY2, A19[2] - 0.9, A19[3] + 0.9, 13.2, 0.95, 'iron'); for (const x of [A19[2] - 0.5, A19[3] + 0.5]) bracket(q, GY2, x, 12.2, 12.92, 0, 0.75, 0.24); } },
  ],
  rows: plainRow(LIST24, { w: 1.18, frame: 0, sash: [2, 2], sill: false }),
  members: [{ is: 'cornice', y: [5.12, 5.4], d: 0.18, under: 'none' }, { is: 'cornice', y: [9.0, 9.22], d: 0.14, under: 'none' }, { is: 'cornice', y: [26.25, 26.9], d: 0.78, under: 'none' }],
});
