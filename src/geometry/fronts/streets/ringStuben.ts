import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { letters } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { blocks, corbels, DARK, drum, field, OAK, pierced, pil, railing, scrolls, steps, trellis, UMBRA, WHITE } from './ringPieces';
import { eaves, even, house } from './viertelKit';

/** Stubenring, after photographs of Commons and KartaView. */

// ---------------------------------------------------------------- no. 4: grey stone, loggias with pierced parapets at both ends, dressed windows in turn, attic dormers with swung sides

const ASH: Mat = '#bdb8ae', ASH2: Mat = '#c6c1b7', X4 = [2.6, 6.45, 9.1, 11.75, 14.4, 17.05, 20.8];
/** loggia: wide window with rounded shoulders behind a slab with a pierced parapet */
const loggia4 = (q: Part, x: number, y: number, i: number): void => {
  const S = ASH2, [a, b] = [x - 1.92, x + 1.92]; for (const s of [-1, 1]) { { const o: Pt2[] = [[1.36, 1.5], [1.36, 2.0], [0.8, 2.0], [1.2, 1.86]].map(([u, v]): Pt2 => [x + s * u, y + v]); q.prism(S, s > 0 ? o : [...o].reverse(), -0.12, 0.04); } q.box(S, x + s * 1.55 - 0.13, x + s * 1.55 + 0.13, y + 0.95, y + 1.6, 0, 0.14); } q.box(S, x - 1.5, x + 1.5, y + 2.0, y + 2.14, 0, 0.1);
  if (i) { q.box(S, a, b, y - 1.32, y - 1.02, 0, 0.72, true); q.box(S, a - 0.08, b + 0.08, y - 1.12, y - 0.98, 0, 0.8, true); pierced(q, S, a, b, y - 0.98, 0.86, 0.7, i % 2 ? 'rings' : 'keys'); for (const s of [-1, 1]) q.box(S, x + s * 0.66 - 0.1, x + s * 0.66 + 0.1, y - 0.98, y - 0.1, 0.54, 0.74, true); for (const s of [-1, 1]) for (const v of [a, b]) if ((v === a) === (s < 0)) q.box(S, v - (s > 0 ? 0.14 : 0), v + (s < 0 ? 0.14 : 0), y - 0.98, y - 0.12, 0, 0.7, true); for (const s of [-0.7, 0.7]) bracket(q, S, x + s, y - 2.0, y - 1.32, 0, 0.55, 0.22); }
};
/** pilasters and hood of the dressed axes of the middle, storey by storey */
const dress4 = (q: Part, x: number): void => stamp(q, 'st4 dress', x, 0, 0, (p) => {
  const S = ASH2; p.box(S, -1.02, 1.02, 12.45, 12.62, 0, 0.42, true); rails(p, S, -0.62, 0.62, 12.6, 0.62, 0.3, 0.2, 0.18); for (const s of [-1, 1]) p.box(S, s * 0.82 - 0.2, s * 0.82 + 0.2, 12.6, 13.24, 0, 0.42, true); p.box(S, -1.08, 1.08, 13.2, 13.32, 0, 0.46, true);
  for (const s of [-1, 1]) { pil(p, S, s * 0.82, 0.3, 13.32, 15.9, 0.24, {}); p.box(S, s * 0.82 - 0.22, s * 0.82 + 0.22, 15.9, 16.3, 0, 0.3, true); pil(p, S, s * 0.8, 0.3, 17.35, 19.5, 0.2, {}); p.detail(0.1, () => { p.prism(S, [[s * 0.8, 18.2], [s * 0.8 + 0.09, 18.42], [s * 0.8, 18.64], [s * 0.8 - 0.09, 18.42]], 0.2, 0.25); }); bracket(p, S, s * 0.78, 23.05, 24.75, 0.1, 0.5, 0.24); pil(p, S, s * 0.78, 0.26, 21.0, 23.05, 0.16, {}); }
  p.box(S, -1.02, 1.02, 15.9, 16.2, 0, 0.26); p.box(S, -1.25, 1.25, 16.3, 16.46, 0, 0.55, true); p.prism(S, [[-1.25, 16.46], [1.25, 16.46], [0, 17.02]], 0, 0.4); p.prism(ASH, [[-0.85, 16.53], [0.85, 16.53], [0, 16.88]], 0, 0.43); for (const s of [-1, 1]) p.prism(S, (s < 0 ? [[-1.3, 16.46], [-1.05, 16.46], [0, 16.98], [0, 17.12]] : [[1.05, 16.46], [1.3, 16.46], [0, 17.12], [0, 16.98]]) as Pt2[], 0, 0.56); p.box(S, -1.05, 1.05, 17.02, 17.3, 0, 0.3, true);
  p.box(S, -1.0, 1.0, 19.5, 19.85, 0, 0.2); p.box(S, -1.32, 1.32, 19.98, 20.14, 0, 0.5, true); p.box(S, -1.2, 1.2, 19.85, 19.98, 0, 0.34, true); p.box(S, -1.0, 1.0, 20.14, 20.8, 0, 0.2); p.box(S, -1.12, 1.12, 20.8, 20.96, 0, 0.32, true); p.box(S, -0.92, 0.92, 23.15, 23.3, 0, 0.12);
});
const dormer4 = (q: Part, x: number): void => stamp(q, 'st4 dormer', x, 26.3, 0, (p) => {
  const S = ASH2; p.box(S, -0.72, 0.72, 0, 1.95, -2.2, 0.06, true); p.pane({ x: 0, w: 0.72, lo: 0.1, hi: 1.25 }, 0.07, WHITE, 1, 2, 0.06); p.box(S, -0.82, 0.82, 1.7, 1.86, -0.3, 0.22, true); p.arc(S, 0, 1.95, 0, 0.5, -0.4, 0.12, 0, Math.PI, 12);
  for (const s of [-1, 1]) { const o: Pt2[] = Array.from({ length: 8 }, (_, i): Pt2 => { const t = i / 7; return [s * (0.72 + 0.5 * Math.pow(1 - t, 2.4)), 1.7 * t]; }); p.prism(S, s > 0 ? [[0.72, 0], ...o, [0.72, 1.7]] as Pt2[] : [[-0.72, 0], [-0.72, 1.7], ...[...o].reverse()] as Pt2[], -0.4, 0.02); }
});
export const St4 = house({
  key: 'st4', house: 'context-2973', photos: ['commons:Wien Stubenring 4.JPG'],
  top: 25.45, foot: 5.05, wall: ASH, trim: ASH2, rough: ASH, base: ASH, sashes: WHITE, ground: { course: 0.44, len: 60, deep: 0.03, from: 0.6, to: 4.3, foot: [0.6, 0.06, '#a39e95'] },
  sides: [{
    edges: [20], L: 23.36, x: X4, names: [[17.0, 'BLAGUSS', 'gift'], [6.2, 'BLENDED', 'bar']],
    bays: [{ x: 2.4, w: 2.5, hi: 3.3, lo: 0.4, kind: 'bar', n: 2, m: 'sash#1c1a1b' }, { x: 6.45, w: 1.95, hi: 3.3, lo: 0.05, kind: 'bar', n: 2, doors: [0, 1], m: 'sash#6b1426', board: 'x', bm: 'sash#151315', ink: '#cfccc4', bh: 0.4 }, { x: 9.2, w: 1.9, hi: 3.3, lo: 0.4, kind: 'bar', n: 2, m: 'sash#6b1426' }, { x: 14.45, w: 1.9, hi: 3.3, lo: 0.4, kind: 'generic', n: 2, m: 'sash#4e2320' }, { x: 17.25, w: 1.75, hi: 3.35, lo: 0.05, kind: 'gift', n: 2, doors: [1], m: DARK, board: 'x', bm: '#1b6d9c', ink: '#eceae4', bh: 0.42 }, { x: 21.1, w: 2.9, hi: 3.45, lo: 0.4, kind: 'gift', n: 2, m: DARK, board: 'www.blaguss.at', bm: '#1b6d9c', ink: '#eceae4', bh: 0.5 }],
    holes: [{ x: 11.9, w: 1.55, lo: -1, hi: 3.35, as: 'door', m: 'metal#4c4a44', light: 'glass', ring: 0 }],
    rows: Object.fromEntries([1, 2, 3, 4, 5].map((r) => [r, { bays: { 0: { w: 2.72, parts: 3, post: 0.12, head: 'none', frame: 0, hi: [7.3, 11.15, 15.05, 18.95, 22.75][r - 1] }, 6: { w: 2.72, parts: 3, post: 0.12, head: 'none', frame: 0, hi: [7.3, 11.15, 15.05, 18.95, 22.75][r - 1] } } }])),
    out: [[0.62, 5.38, 0.32]],
    draw: (q, L) => {
      const S = ASH2, Z = 0.32, [a, b] = [4.45, 19.05]; steps(q, S, 0, L, 5.02, [[0.12, 0.16], [0.1, 0.24]]);
      for (const [x, k] of [[X4[0], 0], [X4[6], 1]] as Pt2[]) for (const [i, y] of [5.32, 9.17, 13.1, 17.0, 20.8].entries()) loggia4(q, x, y, i ? i + k * 0 : 0);
      for (const x of [X4[1], X4[3], X4[5]]) stamp(q, 'st4 axis', x, 0, Z, (p) => dress4(p, 0)); for (const x of [X4[2], X4[4]]) { q.box(S, x - 0.98, x + 0.98, 19.5, 19.68, Z, Z + 0.34, true); q.arc(S, x, 23.9, 0.18, 0.3, Z, Z + 0.09, 0, Math.PI * 2, 14); }
      // long balcony of the first floor
      q.box(S, 7.55, 16.2, 8.15, 8.4, 0, 1.35, true); q.box(S, 7.4, 16.35, 8.4, 8.62, 0, 1.5, true); railing(q, S, 7.55, 16.2, 8.62, 1.44, 0.92); for (const v of [10.4, 13.3]) q.box(S, v - 0.15, v + 0.15, 8.62, 9.56, 1.1, 1.46, true); for (const v of [7.75, 10.5, 13.25, 16.0]) bracket(q, S, v, 7.1, 8.15, 0, 1.2, 0.34);
      // frieze of small brackets, main cornice with a parapet
      blocks(q, S, a, b, 11.7, 12.2, Z + 0.14, 0.58, 0.28); scrolls(q, S, 5.0, 18.5, 24.0, 0.3, Z); for (const v of even(5.7, 17.8, 9)) bracket(q, S, v, 24.35, 24.75, Z, 0.42, 0.24);
      q.box(S, 4.3, 19.2, 25.45, 26.1, -0.5, Z, true); q.box(S, 4.2, 19.3, 26.1, 26.28, -0.55, Z + 0.1, true); for (const x of [X4[1], X4[3], X4[5]]) dormer4(q, x);
      for (const x of [X4[2], X4[4]]) stamp(q, 'st4 oval', x, 28.0, -0.9, (p) => { p.box('metal#8f9696', -0.72, 0.72, -1.7, 0.1, -1.4, 0, true); p.arc('metal#8f9696', 0, 0.1, 0, 0.72, -1.4, 0, 0, Math.PI, 14); p.arc(WHITE, 0, 0.0, 0.42, 0.56, 0, 0.08, 0, Math.PI * 2, 16); p.arc('#3a464c', 0, 0, 0, 0.43, 0.01, 0.03, 0, Math.PI * 2, 14); });
      // portal with a gable
      for (const s of [-1, 1]) pil(q, S, 11.9 + s * 1.05, 0.36, -0.6, 3.75, 0.2, {}); q.box(S, 10.6, 13.2, 3.75, 4.05, 0, 0.26, true); q.box(S, 10.5, 13.3, 4.05, 4.2, 0, 0.42, true); q.prism(S, [[10.5, 4.2], [13.3, 4.2], [11.9, 4.95]], 0, 0.36);
      q.box('sash#151315', 0.15, 10.2, 4.3, 4.92, 0, 0.14, true); letters(q, '#cfccc4', 'BLENDED CHILLOUT & LOUNGE BAR', 5.4, 4.6, 0.3, 0.145, 6.6, 0.01, false); q.box('#1b6d9c', 16.5, 22.4, 3.75, 4.75, 0, 0.16, true); letters(q, '#eceae4', 'BLAGUSS', 18.6, 4.28, 0.46, 0.165, 2.6, 0.01, false); q.box('#e6e6e2', 20.0, 22.0, 3.98, 4.52, 0.16, 0.175); letters(q, '#2c5d80', 'TRAVELStar', 21.0, 4.25, 0.24, 0.18, 1.7, 0.005, false);
    },
  }],
  rows: plainRow([[5.05, 8.55, 5.32, 7.35], [8.55, 12.42, 9.17, 11.3], [12.42, 16.5, 13.32, 15.5], [16.5, 20.4, 17.35, 19.35], [20.4, 25.45, 21.05, 23.05]], { w: 1.12, sash: [2, 2], frame: 0.14, sill: true, face: 'joints', course: 0.44, len: 60, deep: 0.03 }, [{ frame: 0, sill: false }, { frame: 0, sill: false }]),
  members: [{ is: 'cornice', y: [12.2, 12.48], d: 0.3, under: 'none' }, { is: 'cornice', y: [24.6, 25.5], d: 0.72, under: 'teeth' }],
});

// ---------------------------------------------------------------- no. 14 (Rosenbursenstraße 10): grey, round corner that stands out from the first floor on, balconies round it, arched attic

const PEWTER: Mat = '#bcb9b4', PEWTER2: Mat = '#c5c2bd', CHALK: Mat = '#dcdad5', XS14 = even(1.7, 20.9, 8), XR14 = [2.1, 4.7, 8.3, 11.0, 13.7, 17.6, 20.5];
const belts14 = (q: Part, L: number): void => { const S = PEWTER2; steps(q, S, 0, L, 5.0, [[0.12, 0.14], [0.12, 0.24]]); steps(q, S, 0, L, 9.0, [[0.16, 0.12], [0.12, 0.24]]); steps(q, S, 0, L, 17.0, [[0.12, 0.12], [0.1, 0.2]]); steps(q, S, 0, L, 20.3, [[0.12, 0.12], [0.1, 0.2]]); };
const attic14 = (q: Part, L: number, big: number[], pairs: Pt2[]): void => {
  const S = PEWTER2; q.flat(PEWTER, 0, L, 24.7, 27.5, 0.015); q.box(S, 0, L, 25.9, 26.05, 0, 0.1); q.box(S, 0, L, 27.4, 27.56, -0.4, 0.14, true);
  for (const x of big) { q.box(S, x - 1.35, x + 1.35, 24.7, 26.2, -1.4, 0.08, true); q.arc(S, x, 26.1, 0, 1.35, -1.4, 0.08, 0, Math.PI, 18); q.pane({ x, w: 2.0, lo: 25.0, hi: 27.1, arch: true }, 0.1, WHITE, 3, 2, 0.07); q.arc(S, x, 26.1, 1.28, 1.5, -0.2, 0.22, 0, Math.PI, 18); }
  for (const [a, b] of pairs) for (const x of [a, b]) { q.box(S, x - 0.75, x + 0.75, 24.7, 26.3, -1.2, 0.06, true); q.arc(S, x, 26.3, 0, 0.75, -1.2, 0.06, 0, Math.PI, 14); q.pane({ x, w: 0.95, lo: 25.0, hi: 26.75, arch: true }, 0.08, WHITE, 2, 2, 0.06); }
};
const white14 = { wall: CHALK, course: 0 };
export const St14 = house({
  key: 'st14', house: 'context-3060', atticTrim: [0, 4], atticDepth: { 2: 0.18 }, photos: ['commons:Stubenring14.jpg', 'kartaview:19544649'],
  top: 24.7, foot: 5.0, wall: PEWTER, trim: PEWTER2, rough: PEWTER, base: PEWTER, sashes: WHITE, ground: { course: 0.52, len: 60, deep: 0.03, from: 0.6, to: 4.8, foot: [0.6, 0.06, '#a09d98'] },
  sides: [
    { edges: [17], L: 22.59, x: XS14, names: [], bays: [...[7.2, 10.0].map((x) => ({ x, w: 1.9, hi: 3.5, lo: 0.4, kind: 'home' as const, n: 1, m: DARK })), ...[12.6, 15.4, 18.2, 20.9].map((x, i) => ({ x, w: 1.25, hi: 3.9, lo: 0.15, kind: 'home' as const, n: 1, m: WHITE, seed: i / 5 }))], holes: [{ x: 4.0, w: 1.9, lo: -1, hi: 3.9, as: 'door', arch: true, m: UMBRA, light: 'glass', ring: 0.2 }, { x: 1.4, w: 1.4, lo: 0.9, hi: 3.4, as: 'sash', m: DARK, ring: 0.1 }],
      draw: (q, L) => { belts14(q, L); q.box(CHALK, 11.5, L, 3.95, 4.98, 0, 0.05); q.box(CHALK, 11.5, 11.9, -0.6, 3.95, 0, 0.05); letters(q, '#2d2f31', 'TEAM 7', 17.0, 4.45, 0.55, 0.055, 2.4, 0.05, false); for (const [i, x] of XS14.entries()) { q.detail(0.1, () => { stucco(q, PEWTER2, x, 23.6, 0.8); field(q, PEWTER2, x - 0.62, x + 0.62, 10.0, 10.3, 0.04, 0.06); }); } attic14(q, L, [9.9], [[4.1, 6.0], [14.2, 16.1]]); corbels(q, PEWTER2, 0, L, 23.95, 24.35, 0.5, 1.37, 0.26); } },
    { edges: [18], L: 2.11, x: [], ground: white14, bays: [{ x: 1.05, w: 1.2, hi: 3.9, lo: 0.15, kind: 'home', n: 1, m: WHITE }] },
    { edges: [19, 20], L: 3.62, x: [], ground: white14, bays: [{ x: 1.81, w: 2.5, hi: 3.85, lo: 0.05, kind: 'home', n: 2, doors: [0, 1], m: 'metal#a5a8a8' }],
      draw: (q) => {
        const S = PEWTER2; letters(q, '#2d2f31', 'TEAM 7', 1.8, 4.42, 0.62, 0.05, 2.9, 0.06, false);
        // the round corner in the frame of its own chord
        q.on([-1.92, -0.55], [5.53, -1.52], (p, l) => {
          const half = l / 2, G = { 4: 0.82, 5: 0.82, 6: 0.82, 1: 0.72, 9: 0.72 } as Record<number, number>, d = drum(p, { c: half, half, sag: 1.75, n: 11, y0: 5.0, y1: 24.7, floors: [[5.7, 7.85], [10.3, 12.3], [14.4, 16.3], [18.0, 19.95], [21.4, 23.25]], wall: PEWTER, trim: S, sash: WHITE, glass: G, course: 0.52 });
          d.rim(4.85, 5.05, 0.18); d.rim(5.05, 5.2, 0.3); d.rim(8.75, 9.0, 0.55); d.rim(9.0, 9.2, 0.9); d.rim(9.2, 9.32, 1.0); d.each((g, w) => { pierced(g, S, 0, w, 9.32, 0.72, 0, 'rings', 0.16); }, 0.92); d.each((g, w) => { bracket(g, S, w / 2, 8.1, 8.8, -0.4, 0.6, 0.26); }, 0.3);
          d.rim(12.95, 13.1, 0.6); d.rim(13.1, 13.24, 0.95); d.each((g, w) => trellis(g, 0, w, 13.24, 0.98, 0), 0.85); d.each((g, w, i) => { if (i % 2) bracket(g, S, w / 2, 12.3, 12.95, 0, 0.55, 0.24); });
          d.rim(17.0, 17.12, 0.12); d.rim(17.12, 17.22, 0.2); d.each((g, w) => scrolls(g, S, 0, w, 16.8, 0.32)); d.rim(20.3, 20.42, 0.12); d.rim(20.42, 20.52, 0.22); d.rim(24.3, 24.5, 0.5); d.rim(24.5, 24.74, 0.7); d.each((g, w) => bracket(g, S, w / 2, 23.85, 24.3, 0, 0.42, 0.22));
          for (const [i, w] of Object.entries(G)) for (const y of [5.62, 14.3, 17.9, 21.3]) d.each((g, u, k) => { if (k === +i) g.box(S, u / 2 - w / 2 - 0.05, u / 2 + w / 2 + 0.05, y, y + 0.1, 0, 0.08); });
          // attic with one great arch
          const t = drum(p, { c: half, half: half - 0.3, sag: 1.5, n: 9, y0: 24.7, y1: 27.4, floors: [[25.0, 26.4]], wall: PEWTER, trim: S, sash: WHITE, glass: { 3: 0.9, 4: 0.9, 5: 0.9 }, rows: 1 }); t.rim(27.4, 27.56, 0.14);
          const r = 1.75, z = 1.2; p.arc(S, half, 26.0, r, r + 0.35, z - 1.6, z + 0.42, 0, Math.PI, 20); p.arc(PEWTER, half, 26.0, r - 0.6, r, z - 1.0, z + 0.2, 0, Math.PI, 20); p.arc('#3a464c', half, 26.0, 0, r - 0.55, z - 0.1, z + 0.12, 0, Math.PI, 18); for (const v of [-0.45, 0.45]) p.box(WHITE, half + v - 0.04, half + v + 0.04, 26.0, 27.05, z + 0.12, z + 0.17); p.box(WHITE, half - 1.1, half + 1.1, 25.96, 26.06, z + 0.12, z + 0.17);
          p.quad('metal#7a8185', [half - r - 0.2, 26.5, z - 0.5], [half + r + 0.2, 26.5, z - 0.5], [half + 1.0, 28.6, z - 4.2], [half - 1.0, 28.6, z - 4.2]);
        });
      } },
    { edges: [21], L: 2.28, x: [], ground: white14, bays: [{ x: 1.14, w: 1.2, hi: 3.9, lo: 0.15, kind: 'home', n: 1, m: WHITE }] },
    { edges: [22], L: 23.86, x: XR14, bays: [...[1.8, 4.0, 6.2].map((x) => ({ x, w: 1.25, hi: 3.9, lo: 0.15, kind: 'home' as const, n: 1, m: WHITE })), { x: 17.6, w: 2.2, hi: 3.4, lo: 0.4, kind: 'generic', n: 2, m: DARK }], holes: [{ x: 9.6, w: 2.4, lo: -1, hi: 3.5, as: 'door', m: 'metal#6d6f6e', ring: 0.12 }, { x: 13.6, w: 1.8, lo: -1, hi: 3.8, as: 'door', m: OAK, light: 'glass', ring: 0.2 }, { x: 21.3, w: 1.5, lo: 0.9, hi: 3.4, as: 'sash', m: DARK, ring: 0.1 }],
      draw: (q, L) => {
        const S = PEWTER2; belts14(q, L); q.box(CHALK, 0, 7.4, 3.95, 4.98, 0, 0.05); letters(q, '#2d2f31', 'TEAM 7', 3.3, 4.45, 0.55, 0.055, 2.4, 0.05, false); const [a, b] = [7.3, 14.7];
        for (const [y, how] of [[5.24, 'i'], [13.4, 's'], [17.1, 'i']] as const) { q.box(S, a, b, y - 0.34, y - 0.12, 0, 0.85, true); q.box(S, a - 0.1, b + 0.1, y - 0.12, y, 0, 0.98, true); if (how === 'i') railing(q, S, a, b, y, 0.94, 0.95, true); else { for (const [u, v] of [[a, b]] as Pt2[]) pierced(q, S, u, v, y, 0.9, 0.9, 'rings'); for (const v of [a + 0.08, b - 0.08]) q.box(S, v - 0.08, v + 0.08, y, y + 0.9, 0, 0.9, true); } for (const v of [a + 0.4, 9.65, 12.35, b - 0.4]) bracket(q, S, v, y - 1.1, y - 0.34, 0, 0.75, 0.26); }
        q.detail(0.1, () => { for (const x of XR14) { stucco(q, S, x, 23.6, 0.8); field(q, S, x - 0.62, x + 0.62, 10.0, 10.3, 0.04, 0.06); } }); attic14(q, L, [11.0], [[3.2, 5.1], [17.8, 19.7]]); corbels(q, S, 0, L, 23.95, 24.35, 0.5, 1.37, 0.26); eaves(q, L, 24.72, 0.7, 0.05, 0, 'metal#7d8482');
      } },
  ],
  rows: plainRow([[5.0, 9.2, 5.7, 7.85], [9.2, 13.3, 10.45, 12.5], [13.3, 17.1, 14.25, 16.3], [17.1, 20.4, 17.95, 19.95], [20.4, 24.7, 21.35, 23.25]], { w: 1.2, sash: [2, 2], frame: 0.12, sill: true, face: 'joints', course: 0.52, len: 60, deep: 0.03 }, [{ frame: 0 }, { head: 'slab', frieze: 0.14, out: 0.16 }, {}, {}, { sill: true }]),
  members: [{ is: 'cornice', y: [24.0, 24.74], d: 0.7, under: 'none', line: [0, 4] }],
});

// ---------------------------------------------------------------- no. 16: smooth grey front between two flat ends with pairs of windows, a stone balcony over five axes, an iron one over three

const DOVE: Mat = '#bdb9b2', DOVE2: Mat = '#c7c3bc', ROUGH16: Mat = '#a29d95', X16 = [1.35, 3.0, 6.35, 8.95, 11.5, 14.05, 16.65, 19.9, 21.55];
export const St16 = house({
  key: 'st16', house: 'context-3061', photos: ['commons:Stubenring16.jpg'],
  top: 25.6, foot: 4.35, wall: DOVE, trim: DOVE2, rough: ROUGH16, base: DOVE, sashes: WHITE, ground: { foot: [0.5, 0.05, '#a29d95'] },
  sides: [{
    edges: [10], L: 22.92, x: X16, names: [[9.1, 'DENNIS', 'beauty'], [18.4, 'TEMPUR', 'home']],
    bays: [{ x: 2.0, w: 3.0, hi: 3.0, lo: 0.4, kind: 'generic', n: 2, m: DARK }, { x: 7.1, w: 4.2, hi: 3.05, lo: 0.4, kind: 'beauty', n: 3, doors: [2], m: 'sash#3d211b', board: 'x', bm: 'sash#3d211b', ink: '#d9d3c4', bh: 0.42 }, { x: 16.1, w: 4.2, hi: 3.05, lo: 0.3, kind: 'home', n: 3, doors: [0], m: 'metal#8d9294', board: 'x', bm: 'metal#8d9294', ink: '#2a2c2e', bh: 0.42 }, { x: 20.9, w: 3.0, hi: 3.05, lo: 0.3, kind: 'home', n: 2, m: 'metal#8d9294' }],
    holes: [{ x: 11.5, w: 1.95, lo: -1, hi: 3.15, as: 'door', m: 'metal#33332f', light: 'glass', ring: 0 }],
    rows: Object.fromEntries([1, 2, 3, 4, 5].map((r) => [r, { bays: Object.fromEntries([0, 1, 7, 8].map((k) => [k, { w: 1.05, head: r === 2 ? 'slab' : 'none', rail: r === 4 || r === 5 }])) }])),
    draw: (q, L) => {
      const S = DOVE2; q.box(S, 0, L, 3.25, 3.45, 0, 0.06); for (const v of [0.3, 4.55, 9.6, 13.4, 18.7, L - 0.3]) for (let y = 0.6; y < 3.2; y += 0.52) q.box(ROUGH16, v - 0.36, v + 0.36, y, y + 0.48, 0, 0.05); steps(q, S, 0, L, 4.25, [[0.12, 0.14], [0.08, 0.2]]);
      // portal: panelled piers, a field with the number, a slab
      for (const s of [-1, 1]) { q.box(S, 11.5 + s * 1.28 - 0.26, 11.5 + s * 1.28 + 0.26, -0.6, 3.3, 0, 0.22, true); field(q, S, 11.5 + s * 1.28 - 0.17, 11.5 + s * 1.28 + 0.17, 0.4, 2.9, 0.26, 0.05); q.box(S, 11.5 + s * 1.28 - 0.32, 11.5 + s * 1.28 + 0.32, 3.3, 3.42, 0, 0.32, true); q.box(S, 11.5 + s * 1.28 - 0.24, 11.5 + s * 1.28 + 0.24, 3.42, 4.05, 0, 0.26, true); } q.box(S, 9.95, 13.05, 3.2, 3.42, 0, 0.24, true); q.box(S, 9.9, 13.1, 4.05, 4.2, 0, 0.36, true); q.box(S, 9.75, 13.25, 4.2, 4.38, 0, 0.5, true); q.box('#e4e3de', 11.28, 11.72, 3.56, 3.92, 0.02, 0.08, true); letters(q, '#22252a', '16', 11.5, 3.74, 0.24, 0.085, 0.36, 0.004, true);
      // stone balcony with rings over five axes
      const [a, b] = [4.6, 18.4]; for (const v of [a + 0.35, b - 0.35]) stamp(q, 'st16 console', v, 7.5, 0, (p) => { bracket(p, S, 0, 0, 1.5, 0, 1.15, 0.45); for (const x of [-0.12, 0.12]) p.box(S, x - 0.05, x + 0.05, -0.35, 0.1, 0, 0.16); }); q.box(S, a, b, 8.85, 9.1, 0, 1.3, true); q.box('metal#75808a', a - 0.12, b + 0.12, 9.1, 9.2, 0, 1.42, true); const n = 5, u = (b - a) / n; for (let i = 0; i < n; i++) pierced(q, S, a + i * u + 0.22, a + (i + 1) * u - 0.22, 9.2, 0.88, 1.34, 'rings'); for (let i = 0; i <= n; i++) q.box(S, a + i * u - (i === 0 ? 0 : i === n ? 0.36 : 0.22), a + i * u + (i === 0 ? 0.36 : i === n ? 0 : 0.22), 9.2, 10.16, 1.14, 1.4, true); for (const v of [a, b - 0.16]) q.box(S, v, v + 0.16, 9.2, 10.06, 0, 1.2, true);
      // iron balcony with stone posts over the three axes of the middle
      const [c, d] = [7.6, 15.4]; q.box(S, c, d, 13.1, 13.32, 0, 1.05, true); q.box(S, c - 0.1, d + 0.1, 13.32, 13.46, 0, 1.18, true); railing(q, S, c + 0.1, d - 0.1, 13.46, 1.1, 0.95, true); for (const v of [c + 0.1, 10.2, 12.8, d - 0.1]) { q.box(S, v - 0.13, v + 0.13, 13.46, 14.46, 0.86, 1.12, true); bracket(q, S, v, 12.35, 13.1, 0, 0.95, 0.24); }
      for (const [i, x] of X16.entries()) { const mid = i > 1 && i < 7; if (mid) { scrolls(q, S, x - 0.6, x + 0.6, 12.0, 0.3, 0.06); for (const s of [-1, 1]) q.detail(0.1, () => { for (let k = 0; k < 3; k++) q.ball(S, [x + s * 0.78, 11.95 - k * 0.2, 0.12], [0.08, 0.1, 0.05], 5); }); stucco(q, S, x, 16.4, 0.8); q.detail(0.1, () => { for (let k = 0; k < 5; k++) q.box(S, x - 0.35 + k * 0.17, x - 0.27 + k * 0.17, 19.35, 19.5, 0, 0.06); }); } else { q.box(S, x - 0.66, x + 0.66, 20.55, 20.67, 0, 0.26, true); trellis(q, x - 0.52, x + 0.52, 17.02, 0.6, 0.2); trellis(q, x - 0.52, x + 0.52, 20.67, 0.6, 0.2); q.box(S, x - 0.62, x + 0.62, 16.88, 17.02, 0, 0.26, true); } }
      for (const v of [4.45, 18.5]) { q.box(S, v - 0.13, v + 0.13, 4.45, 24.4, 0, 0.1); } for (const x of [2.18, 20.72]) for (const [y0, y1] of [[13.7, 15.6], [17.0, 18.9], [20.7, 22.5]] as Pt2[]) pil(q, S, x, 0.42, y0, y1, 0.08, {});
      for (const v of [7.65, 10.22, 12.78, 15.35]) q.detail(0.1, () => { q.box(S, v - 0.22, v + 0.22, 22.7, 23.0, 0, 0.09); for (const s of [-1, 0, 1]) q.box(S, v + s * 0.13 - 0.045, v + s * 0.13 + 0.045, 22.3, 22.7, 0, 0.06); }); for (const v of [0.4, 2.18, 4.0, 18.9, 20.72, L - 0.4]) stamp(q, 'st16 shell', v, 23.6, 0, (p) => { p.box(S, -0.36, 0.36, 0.55, 0.7, 0, 0.16); p.detail(0.1, () => { for (let k = -2; k <= 2; k++) p.limb(S, [0, 0, 0.05], [k * 0.15, 0.45 - Math.abs(k) * 0.05, 0.1], 0.05, 0.07, 5); for (let k = -1; k <= 1; k++) p.box(S, k * 0.12 - 0.04, k * 0.12 + 0.04, -0.55, -0.1, 0, 0.06); }); });
      corbels(q, S, 0, L, 24.45, 24.95, 0.62, 1.28, 0.34); eaves(q, L, 25.62, 0.72, 0.4, -0.8, 'metal#7d8482');
    },
  }],
  rows: plainRow([[4.35, 9.0, 5.0, 7.9], [9.0, 13.35, 9.35, 11.75], [13.35, 16.85, 13.6, 15.75], [16.85, 20.2, 17.15, 19.1], [20.2, 25.6, 20.85, 22.65]], { w: 1.25, sash: [2, 2], frame: 0.14, sill: true }, [{ face: 'joints', course: 0.62, len: 60, deep: 0.05, wall: ROUGH16, frame: 0.14, sill: false }, { head: 'slab', frieze: 0.55, out: 0.4, posts: 'pilasters', sill: false }, { head: 'segment', frieze: 0.5, rise: 0.4, out: 0.42, posts: 'pilasters', sill: false }, {}, { sill: false }]),
  members: [{ is: 'belt', y: [20.0, 20.3], d: 0.18 }, { is: 'cornice', y: [24.6, 25.62], d: 0.8, under: 'none' }],
});
