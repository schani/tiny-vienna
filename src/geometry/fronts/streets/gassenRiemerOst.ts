import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { oriel } from './bayKit';
import { letters, type Hole } from './herrengassePieces';
import { cartouche } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { drum, field, IRON, OAK, pil, scrolls, shell as conch, swagged } from './ringPieces';
import { eaves, house, pipe, same, type Side } from './viertelKit';

/** Riemergasse 9 to 13 and the house at the corner of Wollzeile, the east side, after street views from both ends and one from a first floor at the corner of Jakobergasse; see photos.md. Left is north. */

const W: Mat = 'sash#dcdad3', TILE: Mat = '#a4644a', SLATE: Mat = 'metal#565b60';

// ---------------------------------------------------------------- no. 9: dark rough plaster below, a round tower over the corner on a skirt of red tiles, bays beside it in both streets, giant pilasters, a roof of sheet metal like a pointed hat

const O9: Mat = '#9d9684', O9b: Mat = '#aaa391', U9: Mat = '#cbc5b2', U9b: Mat = '#d6d1c1', F9: Pt2[] = [[10.0, 12.4], [14.7, 17.0], [19.0, 21.1], [22.9, 24.9]], R9 = 2.25;
/** row of round tiles on a slope: `at(t, low)` gives the points of the lower and the upper edge */
const tiles = (q: Part, n: number, at: (t: number, low: boolean) => [number, number, number]): void => { for (let k = 0; k < n; k++) q.quad(TILE, at(k / n, true), at((k + 1) / n, true), at((k + 1) / n, false), at(k / n, false)); q.detail(0.07, () => { for (let k = 0; k <= n; k++) { const a = at(k / n, true), b = at(k / n, false); q.limb(k % 3 ? TILE : '#b0715a', [a[0], a[1] + 0.03, a[2]], [b[0], b[1] + 0.03, b[2]], 0.075, 0.06, 6); } }); };
const tower9 = (q: Part): void => {
  // chord from the wall in Jakobergasse to the one in Riemergasse; the middle of the tower lies just inside the corner
  const A: Pt2 = [0.215, -2.86], B: Pt2 = [2.87, 0], C: Pt2 = [0.72, -0.67], S = U9b;
  for (const [r0, y0, r1, y1] of [[0.4, 7.95, R9 - 0.35, 8.0], [R9 - 0.35, 8.0, R9 - 0.05, 8.35]] as const) q.lathe(O9b, [[r0, y0], [r1, y1]], C[0], C[1], 28);
  q.on(A, B, (p, l) => {
    const d = drum(p, { c: l / 2, half: l / 2, sag: 3.37, n: 9, y0: 8.3, y1: 26.0, floors: F9, wall: U9, trim: S, sash: W, glass: { 1: 0.88, 3: 0.88, 5: 0.88, 7: 0.88 }, cols: 2, rows: 3, smooth: 2 });
    d.rim(8.3, 8.45, 0.12, O9b); d.rim(8.45, 8.6, 0.28, O9b); d.rim(8.6, 8.95, 0.52, O9b); d.rim(9.72, 9.86, 0.08); d.rim(12.85, 13.1, 0.12); d.rim(13.45, 13.62, 0.28); d.rim(13.62, 13.85, 0.44); d.rim(21.55, 21.8, 0.14); d.rim(22.2, 22.38, 0.3); d.rim(22.38, 22.62, 0.46); d.rim(25.15, 25.35, 0.12); d.rim(25.35, 25.6, 0.24); d.rim(25.6, 26.0, 0.46, SLATE);
    d.each((g, m, i) => {
      if (i % 2 === 0) { field(g, S, 0.12, m - 0.12, 10.0, 12.45, 0.06, 0.07); g.detail(0.1, () => { for (const y of [10.55, 11.2, 11.85]) stucco(g, S, m / 2, y, 0.3); }); g.box(S, 0.08, m - 0.08, 13.85, 14.75, 0, 0.16, true); g.box(S, 0.03, m - 0.03, 14.7, 14.85, 0, 0.22, true); g.box(S, 0.16, m - 0.16, 14.85, 21.0, 0, 0.12); g.prism(U9, [[m / 2, 18.35], [m / 2 + 0.14, 18.62], [m / 2, 18.89], [m / 2 - 0.14, 18.62]], 0, 0.15); g.box(S, 0.08, m - 0.08, 21.4, 21.55, 0, 0.24, true); g.detail(0.1, () => { stucco(g, S, m / 2, 21.18, 0.36); for (const s of [-1, 1]) g.arc(S, m / 2 + s * 0.3, 21.25, 0.03, 0.12, 0.1, 0.24, 0, Math.PI * 2, 9); }); }
      else { for (const [lo, hi] of F9) { g.box(S, m / 2 - 0.52, m / 2 + 0.52, lo - 0.12, lo, 0, 0.13, true); for (const s of [-1, 1]) g.box(S, m / 2 + s * 0.48 - 0.05, m / 2 + s * 0.48 + 0.05, lo, hi + 0.06, 0, 0.05); } g.detail(0.1, () => { for (const u of [-0.24, 0, 0.24]) g.arc(S, m / 2 + u, 14.28, 0.08, 0.14, 0, 0.09, 0, Math.PI * 2, 9); }); field(g, S, 0.1, m - 0.1, 17.35, 18.75, 0.04, 0.06); }
      scrolls(g, S, 0.02, m - 0.02, 13.27, 0.26, 0.02); g.box(S, 0.1, m * 0.4, 22.0, 22.18, 0, 0.12); g.box(S, m * 0.6, m - 0.1, 22.0, 22.18, 0, 0.12);
    });
    // little round-headed windows in the steep foot of the roof
    d.each((g, m, i) => { if (i % 2) { g.box(SLATE, m / 2 - 0.36, m / 2 + 0.36, 26.8, 27.9, -0.5, 0, true); g.arc(SLATE, m / 2, 27.9, 0, 0.36, -0.5, 0, 0, Math.PI, 10); g.pane({ x: m / 2, w: 0.46, lo: 26.95, hi: 28.05, arch: true }, 0.02, W, 1, 1, 0.05); } }, 0.32);
  });
  const N = 46; tiles(q, N, (t, low) => { const a = -0.62 + t * (Math.PI + 1.24 + 0.4), r = low ? R9 + 0.62 : R9 + 0.04, b = Math.PI - a + 0.78 - 0.02; return [C[0] + Math.cos(b - 0.78 + 0.6) * r, low ? 8.93 : 9.74, C[1] + Math.sin(b - 0.78 + 0.6) * r]; });
  q.lathe(SLATE, [[R9 + 0.5, 26.0], [R9 + 0.32, 26.6], [R9 + 0.05, 28.75], [R9 + 0.16, 28.8], [R9 + 0.16, 28.95], [R9 - 0.02, 29.0], [1.45, 30.7], [0.62, 32.6], [0.12, 33.8], [0.03, 35.0]], C[0], C[1], 28); q.ball(SLATE, [C[0], 35.1, C[1]], 0.14, 8);
  q.detail(0.08, () => { for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2, P = (r: number, y: number): [number, number, number] => [C[0] + Math.cos(a) * r, y, C[1] + Math.sin(a) * r]; q.limb(SLATE, P(R9 + 0.32, 26.6), P(R9 + 0.06, 28.74), 0.022, 0.022, 4); q.limb(SLATE, P(R9, 29.0), P(0.62, 32.6), 0.024, 0.02, 4); } });
};
/** flat bay beside the tower, on consoles over the first floor, with its own piece of the skirt */
const bay9 = (q: Part, c: number, gable: boolean): void => {
  const h = 2.0, out = 0.55, S = U9b; oriel(q, { c, half: h, out, y0: 9.4, y1: 26.0, floors: F9, wall: U9, trim: S, sash: W, n: 3, w: 0.86, side: 0, cols: 2, rows: 3, ledges: false, more: (p, l) => {
    for (const x of [0.22, l - 0.22]) { for (let k = 0; k < 7; k++) p.box(S, x - 0.2, x + 0.2, 9.9 + k * 0.4, 10.24 + k * 0.4, 0, 0.09, true); p.box(S, x - 0.17, x + 0.17, 13.9, 21.3, 0, 0.08); }
    for (const [lo, hi] of F9) { p.box(S, 0.5, l - 0.5, lo - 0.14, lo, 0, 0.14, true); p.box(S, 0.5, l - 0.5, hi + 0.04, hi + 0.16, 0, 0.09, true); } for (const [y0, y1, d] of [[12.85, 13.1, 0.12], [13.45, 13.62, 0.26], [13.62, 13.85, 0.4], [21.55, 21.8, 0.12], [22.2, 22.38, 0.26], [22.38, 22.62, 0.4]] as const) p.box(S, -0.05, l + 0.05, y0, y1, -0.3, d, true); scrolls(p, S, 0.1, l - 0.1, 13.27, 0.26, 0.02); for (const y of [17.7, 14.2]) for (const x of [0.88, 2.0, 3.12]) p.detail(0.1, () => stucco(p, S, x, y, 0.4));
  } });
  tiles(q, 18, (t, low) => [c - h - 0.1 + t * (2 * h + 0.2), low ? 8.93 : 9.74, low ? out + 0.62 : out + 0.02]); q.box(O9b, c - h - 0.1, c + h + 0.1, 8.6, 8.93, 0, out + 0.5, true); q.box(O9b, c - h, c + h, 8.4, 8.6, 0, out + 0.25, true); for (const s of [-1, 1]) { bracket(q, O9b, c + s * 1.55, 6.95, 8.4, 0, 0.75, 0.42); q.quad(TILE, [c + s * (h + 0.1), 8.93, 0], [c + s * (h + 0.1), 8.93, out + 0.62], [c + s * (h + 0.1), 9.74, out + 0.02], [c + s * (h + 0.1), 9.74, 0]); q.quad(TILE, [c + s * (h + 0.1), 9.74, 0], [c + s * (h + 0.1), 9.74, out + 0.02], [c + s * (h + 0.1), 8.93, out + 0.62], [c + s * (h + 0.1), 8.93, 0]); }
  q.box('metal#7a7f80', c - h - 0.25, c + h + 0.25, 26.26, 26.4, 0, out + 0.4, true);
  if (gable) { q.box(U9, c - 1.7, c + 1.7, 26.4, 28.6, -0.7, 0.3); q.pane({ x: c, w: 1.3, lo: 26.85, hi: 28.3, arch: true }, 0.31, W, 2, 2, 0.06); q.box(S, c - 1.85, c + 1.85, 28.6, 28.85, -0.7, 0.45, true); q.prism(U9, Array.from({ length: 11 }, (_, k): Pt2 => { const a = (Math.PI * k) / 10; return [c + Math.cos(a) * 1.35, 28.85 + Math.sin(a) * 1.05]; }), -0.6, 0.25); q.arc(S, c, 28.85, 1.3, 1.5, -0.6, 0.36, 0, Math.PI, 14); q.detail(0.1, () => stucco(q, S, c, 29.3, 0.5)); for (const s of [-1, 1]) q.box(S, c + s * 1.62 - 0.2, c + s * 1.62 + 0.2, 28.85, 29.7, -0.3, 0.3, true); }
};
const ST9: Mat = 'sash#46332a', glass9 = (x: number, w: number, kind: NonNullable<Hole['kind']>, door = false): Hole => ({ x, w, lo: door ? 0.05 : 0.75, hi: 3.9, as: door ? 'glazed' : 'shop', kind, m: ST9, ring: 0.05 });
const X9 = [9.2, 12.2, 15.1, 18.1], Y9 = [1.7, 4.3, 6.8], LB9 = 15.4;
export const Rm9 = house({
  key: 'rm9', house: 'context-232', photos: ['commons:Vue de la rue Jakobergasse (Vienne, août 2019).jpg', 'commons:Вена. На ул. Римергассе (Riemergasse) - panoramio.jpg', 'commons:Wien 01 Riemergasse a.jpg'], top: 26.9, foot: 5.7, wall: U9, trim: U9b, base: O9, rough: O9, sashes: W, ground: { course: 0, foot: [0.95, 0.07, '#8f8a7c'], trim: O9b },
  sides: [
    { edges: [9], L: LB9, x: Y9, rows: { 1: { at: [1.7, 4.3, 6.8, 10.1, 13.6].map((v) => v / LB9) } }, holes: [glass9(2.3, 2.4, 'generic2'), glass9(5.6, 2.0, 'generic2'), { x: 8.05, w: 1.6, lo: -1, hi: 3.6, as: 'door', m: OAK, light: 'glass', ring: 0.12, deep: 0.4 }, glass9(10.7, 2.3, 'restaurant'), glass9(13.6, 2.4, 'restaurant')],
      draw: (q, L) => { bay9(q, L - 5.3, false); bracket(q, O9b, L - 1.7, 6.7, 8.2, 0, 1.0, 0.5); q.box('#4a3427', L - 0.98, L - 0.14, 1.6, 2.85, 0, 0.05, true); letters(q, '#cdb27a', 'RESTAURANT', L - 0.56, 2.62, 0.12, 0.052, 0.72, 0.004, true); for (const y of [2.36, 2.18, 2.0]) letters(q, '#b9a27a', y > 2.3 ? 'Küche' : y > 2.1 ? 'Weine' : 'Biere', L - 0.56, y, 0.1, 0.052, 0.6, 0.003, true); } },
    { edges: [0], L: 19.77, x: X9, rows: { 1: { at: [2.0, 5.3, 9.2, 12.2, 15.1, 18.1].map((v) => v / 19.77) } }, holes: [glass9(2.6, 2.3, 'cafe', true), glass9(6.0, 2.4, 'cafe'), glass9(9.5, 2.3, 'generic2'), glass9(12.7, 2.3, 'generic2'), { x: 16.8, w: 1.7, lo: -1, hi: 3.7, as: 'door', m: OAK, light: 'glass', ring: 0.12, deep: 0.4 }],
      draw: (q, L) => { tower9(q); bay9(q, 5.3, true); bracket(q, O9b, 1.75, 6.7, 8.2, 0, 1.0, 0.5); q.box('#3b2c24', 0.25, 1.05, 1.5, 2.6, 0, 0.05, true); letters(q, '#cdb27a', 'CAFE', 0.65, 2.3, 0.2, 0.052, 0.66, 0.004, true); pipe(q, L - 0.13, 25.9); eaves(q, L, 26.9, 0.6, 0.4, -0.7, SLATE); } },
  ],
  rows: plainRow([[5.7, 8.9, 6.15, 8.0], [8.9, 13.4, 10.0, 12.4], [13.4, 17.9, 14.7, 17.0], [17.9, 22.0, 19.0, 21.1], [22.0, 26.9, 22.9, 24.9]], { w: 1.35, frame: 0.13, sash: [2, 3] }, [{ wall: O9, trim: O9b, w: 1.5, frame: 0.08, sash: [3, 2] }, { face: 'bands', course: 0.42 }, { apron: 'panel' }, { apron: 'panel' }, {}]),
  members: [{ is: 'belt', y: [5.55, 5.78], d: 0.1 }, { is: 'cornice', y: [8.35, 8.95], d: 0.4, under: 'none' }, { is: 'cornice', y: [13.3, 13.85], d: 0.36, under: 'none' }, { is: 'belt', y: [21.95, 22.5], d: 0.24 }, { is: 'cornice', y: [26.2, 26.9], d: 0.55, under: 'none' }],
});

// ---------------------------------------------------------------- no. 11: pale green, a wide bay with slanting sides on a carved foot, green window frames, a balcony on it, glazed tiles round the top storey, the jazz club below

const G11: Mat = '#bcc2b2', G11b: Mat = '#c9cdbf', S11: Mat = 'sash#5d7f72', T11: Mat = '#8b9a89', L11 = 18.49, c11 = 9.25, F11: Pt2[] = [[9.4, 11.8], [13.5, 15.8], [17.3, 19.4]];
export const Rm11 = house({
  key: 'rm11', house: 'context-237', photos: ['commons:Wien 01 Riemergasse a.jpg', 'commons:Вена. На ул. Римергассе (Riemergasse) - panoramio.jpg', 'commons:Haus-Riemergasse 15-01.jpg'], top: 25.6, foot: 4.6, wall: G11, trim: G11b, base: '#b9bcae', sashes: S11, ground: { course: 0.55, len: 60, deep: 0.02, from: 0.8, to: 4.2, foot: [0.75, 0.06, '#8f9288'] },
  sides: [{ edges: [0], L: L11, x: [1.9, 16.6], rows: { 1: { at: [1.9, 5.5, 9.25, 13.0, 16.6].map((v) => v / L11) }, 5: { at: [1.9, 5.8, 9.25, 12.7, 16.6].map((v) => v / L11) } },
    holes: [{ x: 2.42, w: 1.7, lo: -1, hi: 3.7, as: 'door', m: S11, light: 'glass', ring: 0.12, deep: 0.45 }, ...same<Hole>([5.6, 9.1], { w: 2.2, lo: 0.7, hi: 3.4, as: 'shop', kind: 'music', m: 'metal#33403a', ring: 0.08 }), { x: 14.1, w: 2.9, lo: 0.05, hi: 3.5, as: 'glazed', kind: 'bar', m: 'metal#26282a', ring: 0.06 }, { x: 17.1, w: 1.2, lo: 1.1, hi: 3.3, as: 'sash', m: S11, ring: 0.08 }],
    draw: (q, L) => {
      const half = 4.1, sl = 1.15, out = 0.9; oriel(q, { c: c11, half, out, slant: sl, y0: 8.55, y1: 20.0, floors: F11, wall: G11, trim: G11b, sash: S11, n: 3, w: 1.75, side: 0.85, cols: 3, rows: 3, more: (p, l) => {
        for (const y of [12.6, 16.5]) for (let k = 0; k < 3; k++) { const x = (l * (k + 0.5)) / 3; field(p, G11b, x - 0.95, x + 0.95, y - 0.4, y + 0.5, 0.05, 0.07); p.detail(0.1, () => { stucco(p, G11b, x, y + 0.05, 0.7); swagged(p, G11b, x, 1.4, y + 0.3, 0.24, 0.05); }); }
        for (const x of [0.12, l / 3, (2 * l) / 3, l - 0.12]) { p.box(G11b, x - 0.14, x + 0.14, 8.9, 19.4, 0, 0.09); p.detail(0.1, () => { stucco(p, G11b, x, 19.55, 0.32); for (let k = 0; k < 3; k++) p.box(G11b, x - 0.1, x + 0.1, 11.9 + k * 0.16, 11.98 + k * 0.16, 0.09, 0.13); }); }
      } });
      // carved foot of the bay: three steps drawn in towards the wall, ornament and heads on it
      for (const [k, y] of [[0.72, 7.95], [0.42, 7.55]] as const) { const pl: Pt2[] = [[c11 - half - sl * k, 0], [c11 - half, out * k], [c11 + half, out * k], [c11 + half + sl * k, 0]]; for (let i = 0; i < 3; i++) q.on(pl[i], pl[i + 1], (p, l) => p.box(G11b, 0, l, y, y + 0.44, -0.4, 0, true)); q.quad(G11b, [pl[0][0], y, 0], [pl[3][0], y, 0], [pl[2][0], y, pl[2][1]], [pl[1][0], y, pl[1][1]]); }
      for (const x of [c11 - 2.75, c11, c11 + 2.75]) { mask(q, G11b, x, 8.0, 0.62, 0.42); q.detail(0.1, () => { for (const s of [-1, 1]) stucco(q, G11b, x + s * 0.8, 8.1, 0.5); }); }
      // balcony on the bay with pots of green
      const e = 0.12; for (const [a, b] of [[[c11 - half - sl, 0], [c11 - half, out - e]], [[c11 - half, out - e], [c11 + half, out - e]], [[c11 + half, out - e], [c11 + half + sl, 0]]] as Array<[Pt2, Pt2]>) q.on(a, b, (p, l) => p.railing('iron#3b4a44', 0, l, 20.28, 0.95, 0, 0.12, 0.018)); q.detail(0.12, () => { for (let k = 0; k < 7; k++) { const x = c11 - 3.5 + k * 1.16 + (k % 2) * 0.2; q.box('#8a5a45', x - 0.16, x + 0.16, 20.28, 20.56, 0.35, 0.62, true); q.ball('#5f7447', [x, 20.78 + (k % 3) * 0.07, 0.49], [0.26, 0.3, 0.22], 6); } });
      // strips of ornament at both ends, glazed courses round the top windows
      for (const x of [0.42, L - 0.42]) { q.box(G11b, x - 0.32, x + 0.32, 8.4, 20.2, 0, 0.1); q.detail(0.1, () => { for (let y = 8.8; y < 19.8; y += 0.62) q.box(G11, x - 0.24, x + 0.24, y, y + 0.4, 0.1, 0.15); }); } q.detail(0.08, () => { for (let y = 20.75; y < 24.7; y += 0.36) for (const [a, b] of [[0.1, 1.0], [2.8, 4.7], [6.9, 8.2], [10.3, 11.6], [13.8, 15.7], [17.5, L - 0.1]]) q.box('#7d8f7f', a, b, y, y + 0.03, 0, 0.02); });
      for (const x of [3.4, 15.1]) { q.box(G11b, x - 0.3, x + 0.3, 20.3, 25.6, 0, 0.22, true); q.box(G11b, x - 0.36, x + 0.36, 25.6, 26.5, -0.3, 0.3, true); q.ball(G11b, [x, 26.75, 0], 0.27, 8); } eaves(q, L, 25.6, 0.6, 0.4, -0.7, SLATE); pipe(q, L - 0.13, 24.6);
      // canopy with the name of the club on three sides
      q.box('#1e2022', 12.1, 16.2, 3.75, 4.35, 0, 1.5, true); letters(q, '#e8e2cf', 'PORGY & BESS', 14.15, 4.05, 0.34, 1.505, 3.7, 0.01, false); q.on([16.205, 1.45], [16.205, 0.05], (p, l) => letters(p, '#e8e2cf', 'PORGY & BESS', l / 2, 4.05, 0.14, 0.004, 1.3, 0.005, false)); q.on([12.095, 0.05], [12.095, 1.45], (p, l) => letters(p, '#e8e2cf', 'PORGY & BESS', l / 2, 4.05, 0.14, 0.004, 1.3, 0.005, false)); q.detail(0.08, () => { for (const x of [12.9, 14.15, 15.4]) q.box('glow#ffe6bd', x - 0.07, x + 0.07, 3.735, 3.75, 0.7, 0.84); });
    } }],
  rows: plainRow([[4.6, 8.4, 5.35, 7.25], [8.4, 12.5, 9.4, 11.8], [12.5, 16.5, 13.5, 15.8], [16.5, 20.2, 17.3, 19.4], [20.2, 25.6, 21.2, 23.4]], { w: 1.3, frame: 0.14, sash: [2, 3] }, [{ w: 2.1, parts: 2, post: 0.24, frame: 0.1, sash: undefined }, { apron: 'panel' }, { apron: 'panel' }, { head: 'segment', frieze: 0.2, out: 0.22 }, { wall: T11, w: 1.5, sash: [3, 3] }]),
  members: [{ is: 'cornice', y: [4.35, 4.7], d: 0.24, under: 'none' }, { is: 'cornice', y: [19.95, 20.3], d: 0.3, under: 'none' }, { is: 'cornice', y: [25.0, 25.6], d: 0.55, under: 'blocks', step: 0.7 }],
});

// ---------------------------------------------------------------- no. 13: plain light ground floor with a tall red door, above it wide studio windows with many panes under swung ledges with garlands

const L13: Mat = '#c9c4b7', L13b: Mat = '#d6d2c6', X13 = [2.9, 6.35, 9.28, 12.2, 15.65], B13: Mat = '#cbc4b2', wide = { 0: { w: 2.7, sash: [4, 3] as [number, number] }, 4: { w: 2.7, sash: [4, 3] as [number, number] } };
export const Rm13 = house({
  key: 'rm13', house: 'context-254', photos: ['commons:Wien 01 Riemergasse a.jpg', 'commons:Haus-Riemergasse 15-01.jpg', 'commons:Вена. На ул. Римергассе (Riemergasse) - panoramio.jpg'], top: 26.2, foot: 4.2, wall: L13, trim: L13b, base: B13, sashes: W, ground: { course: 0, foot: [0.6, 0.04, '#aaa392'], trim: B13 },
  sides: [{ edges: [0], L: 18.55, x: X13,
    holes: [{ x: 2.75, w: 2.4, lo: 0.4, hi: 3.3, as: 'glazed', kind: 'art', m: 'sash#4a4640', ring: 0.05 }, ...same<Hole>([5.7, 7.6], { w: 1.05, lo: 0.95, hi: 3.45, arch: true, as: 'sash', m: 'sash#5a544a', ring: 0.05, cols: 1, rows: 3 }), { x: 9.65, w: 1.35, lo: -1, hi: 3.85, as: 'door', m: 'sash#5d2320', ring: 0.08, deep: 0.35 }, { x: 12.4, w: 1.1, lo: 1.35, hi: 3.0, as: 'sash', m: 'metal#6c6c68', ring: 0.05, cols: 1, rows: 4 }, { x: 15.7, w: 1.9, lo: 0.2, hi: 3.4, as: 'glazed', kind: 'generic2', m: 'sash#4a4640', ring: 0.05 }], names: [[2.7, 'creative design', 'art']],
    draw: (q, L) => {
      for (const x of [0.5, L - 0.5]) q.box(L13b, x - 0.5, x + 0.5, 4.3, 24.9, 0, 0.1); q.lathe('glow#ffe2ae', [[0.05, 4.0], [0.1, 4.12], [0.08, 4.3]], 9.65, 0.18, 8); q.box(IRON, 9.62, 9.68, 4.3, 4.36, 0, 0.2);
      for (const [i, x] of X13.entries()) { const w = i === 0 || i === 4 ? 1.55 : 0.95; for (const [y, k] of [[8.95, 0], [13.15, 1], [17.1, 1], [20.95, 1]]) { if (k) { conch(q, L13b, x, y - 0.42, w + 0.05, 0.26, 0.3, 0.12); q.detail(0.1, () => { swagged(q, L13b, x, w * 1.5, y - 0.4, 0.22, 0.09); stucco(q, L13b, x, y - 0.32, 0.4); }); } for (const s of [-1, 1]) q.box(L13b, x + s * (w - 0.1) - 0.09, x + s * (w - 0.1) + 0.09, y + 0.2, y + 3.0, 0, 0.1, true); } for (const s of [-1, 1]) q.detail(0.1, () => swagged(q, L13b, x + s * (w - 0.1), 0.12, 8.2, 0.05, 0.06)); }
      for (let i = 1; i < 5; i++) { const c = (X13[i] + X13[i - 1]) / 2 + (i === 1 ? 0.3 : i === 4 ? -0.3 : 0); q.detail(0.1, () => { for (const y of [12.1, 16.1, 20.0]) { stucco(q, L13b, c, y, 0.3); q.limb(L13b, [c, y - 0.2, 0.04], [c, y - 0.9, 0.04], 0.05, 0.02, 5); } }); }
      eaves(q, L, 26.2, 0.75, 0.45, -0.8, 'metal#7a7f80'); pipe(q, 0.12, 24.9);
    } }],
  rows: plainRow([[4.2, 8.7, 5.1, 7.7], [8.7, 13.0, 9.6, 12.1], [13.0, 17.0, 13.6, 16.05], [17.0, 20.9, 17.55, 19.9], [20.9, 26.2, 21.45, 23.6]], { w: 1.55, frame: 0.1, sash: [2, 3], bays: wide }, [{ head: 'swung', frieze: 0.16, out: 0.26 }]),
  members: [{ is: 'belt', y: [4.1, 4.35], d: 0.12 }, { is: 'cornice', y: [8.35, 8.8], d: 0.34, under: 'none' }, { is: 'cornice', y: [24.95, 26.2], d: 0.7, under: 'corbels', step: 1.1 }],
});

// ---------------------------------------------------------------- Wollzeile 28 / Riemergasse 1 to 3, with the confectioner's at the round corner: grooved strips, ribbed pilasters on the first floor, two rows of iron balconies with bowed fronts on carved consoles

const V28: Mat = '#c4beb9', V28b: Mat = '#d3cfc9', Y28: Mat = '#cec3a6', D28: Mat = '#8b857d', BR28: Mat = 'sash#4c3a2e', F28: Pt2[] = [[5.6, 7.75], [9.75, 12.25], [13.25, 15.75], [16.95, 19.35], [21.5, 23.3]], W28: Pt2 = [13.05, 16.75];
/** iron rail in front of z = 0: bars, a band of rings, knobs on scrolls over the posts */
const rail28 = (p: Part, l: number, y: number, knob: boolean): void => { p.box(IRON, 0, l, y + 0.96, y + 1.0, -0.02, 0.02); for (const v of [0.08, 0.66]) p.box(IRON, 0, l, y + v, y + v + 0.025, -0.012, 0.012); p.detail(0.06, () => { const n = Math.max(2, Math.round(l / 0.13)); for (let k = 0; k <= n; k++) p.box(IRON, (l * k) / n - 0.008, (l * k) / n + 0.008, y, y + 0.68, -0.008, 0.008); const m = Math.max(1, Math.round(l / 0.27)); for (let k = 0; k < m; k++) p.arc(IRON, (l * (k + 0.5)) / m, y + 0.82, 0.085, 0.105, -0.01, 0.01, 0, Math.PI * 2, 9); }); if (knob) { p.box(IRON, -0.02, 0.02, y, y + 1.12, -0.02, 0.02); p.ball(IRON, [0, y + 1.2, 0], 0.06, 6); } };
const bow28 = (q: Part, c: number, half: number, y: number): void => {
  const n = 9, pt = (i: number, e = 0): Pt2 => { const t = i / n; return [c - half - e + 2 * (half + e) * t, 0.42 + e + 0.62 * Math.sin(t * Math.PI) ** 0.8]; };
  for (let i = 0; i < n; i++) { const [a, b, u, v] = [pt(i), pt(i + 1), pt(i, 0.08), pt(i + 1, 0.08)]; q.on(u, v, (p, l) => { p.flat(V28b, 0, l, y - 0.16, y, 0); }); q.quad(V28, [u[0], y - 0.16, 0], [v[0], y - 0.16, 0], [v[0], y - 0.16, v[1]], [u[0], y - 0.16, u[1]]); q.quad(V28b, [u[0], y, u[1]], [v[0], y, v[1]], [v[0], y, 0], [u[0], y, 0]); q.on(a, b, (p, l) => rail28(p, l, y, i % 3 === 0)); }
  for (const s of [-1, 1]) q.on(s < 0 ? [c - half, 0] : [c + half, 0.42], s < 0 ? [c - half, 0.42] : [c + half, 0], (p, l) => rail28(p, l, y, false)); for (const s of [-1, 1]) q.on(s < 0 ? [c - half - 0.08, 0] : [c + half + 0.08, 0.5], s < 0 ? [c - half - 0.08, 0.5] : [c + half + 0.08, 0], (p, l) => p.flat(V28b, 0, l, y - 0.16, y, 0));
  for (const x of [c - half + 0.12, c, c + half - 0.12]) { bracket(q, D28, x, y - 1.05, y - 0.16, 0, x === c ? 0.85 : 0.6, 0.24); q.detail(0.1, () => { q.ball(D28, [x, y - 1.15, 0.08], [0.13, 0.2, 0.1], 6); for (let k = 0; k < 3; k++) q.ball(D28, [x, y - 1.4 - k * 0.17, 0.05], [0.09 - k * 0.02, 0.1, 0.05], 5); }); }
};
/** grooved strips left and right of one axis, over all storeys, its frames and shields between them */
const strip28 = (q: Part, c: number, w: number): void => {
  for (const s of [-1, 1]) { const a = c + s * 0.98, b = c + s * (w / 2), [l, r] = s < 0 ? [b, a] : [a, b]; for (let y = 5.25; y < 20.1; y += 0.62) if (y < 8.3 || y > 9.5) q.box(V28, l, r, y + 0.02, Math.min(y + 0.6, 20.1), 0, 0.12, true); }
  for (const [lo, hi] of F28.slice(0, 4)) for (const s of [-1, 1]) q.box(V28b, c + s * 0.78 - 0.1, c + s * 0.78 + 0.1, lo - 0.6, hi + 0.3, 0, 0.09, true); for (const y of [12.75, 16.35]) { cartouche(q, V28b, c, y - 0.05, 1.15, 0.05); q.detail(0.1, () => { for (const s of [-1, 1]) swagged(q, V28b, c + s * 0.6, 0.12, y + 0.1, 0.1, 0.07); }); } q.box(V28b, c - 0.95, c + 0.95, 8.0, 8.12, 0, 0.2, true); q.box(V28b, c - 1.02, c + 1.02, 19.75, 19.9, 0, 0.3, true); q.detail(0.1, () => stucco(q, V28b, c, 20.05, 0.5));
};
/** pilaster with ribs that hang down under a tall smooth head */
const rib28 = (q: Part, x: number): void => { q.box(V28b, x - 0.36, x + 0.36, 5.2, 8.35, 0, 0.1); q.box(V28b, x - 0.42, x + 0.42, 7.95, 8.1, 0, 0.18, true); q.box(V28b, x - 0.4, x + 0.4, 7.7, 7.82, 0, 0.15, true); q.detail(0.1, () => { for (let k = -2; k <= 2; k++) q.box(V28, x + k * 0.13 - 0.04, x + k * 0.13 + 0.04, 5.55 - Math.abs(k) * 0.05, 7.1 - Math.abs(k) * 0.12, 0.1, 0.15, true); }); q.box(V28b, x - 0.4, x + 0.4, 5.2, 5.38, 0, 0.17, true); };
const crown28 = (q: Part, L: number, xs: number[]): void => { q.detail(0.1, () => { for (const x of xs) { stucco(q, V28b, x, 23.75, 0.45); } }); eaves(q, L, 24.4, 0.75, 0.45, -0.8, 'metal#6f7678'); };
const X28 = [2.15, 6.15, 8.45, 11.9, 14.2, 17.65, 19.95, 23.95], X28w = [2.4, 6.6, 8.9];
const corner28: Side = { edges: [17, 0, 1], L: 5.71, x: [], rows: { 1: { at: [] }, 2: { at: [] }, 3: { at: [] }, 4: { at: [] }, 5: { at: [] } }, ground: { course: 0, foot: undefined }, draw: (q, L) => {
  const c = L / 2, S = V28b, d = drum(q, { c, half: c, sag: 1.02, n: 7, y0: 4.9, y1: 27.4, floors: F28, wall: V28, trim: S, sash: W, glass: { 1: 0.8, 3: 0.8, 5: 0.8 }, cols: 2, rows: 3, smooth: 2 }), g = drum(q, { c, half: c, sag: 1.02, n: 7, y0: -0.6, y1: 4.95, floors: [], wall: Y28, trim: Y28, sash: BR28, glass: {}, smooth: 2 });
  g.each((p, l, i) => { if (i === 0 || i === 6) return; const w = { x: l / 2, w: l - 0.02, lo: 0.85, hi: 3.55 }; p.box(BR28, 0, l, 0.8, 3.6, 0, 0.02); p.shop('cafe', 0.05, l - 0.05, w.lo, w.hi, 0.03, { frame: BR28, unit: [-i * l, (7 - i) * l], seed: 0.4 }); p.box(BR28, 0, l, 2.3, 2.42, 0.03, 0.08); }); g.rim(-0.6, 0.62, 0.05, '#6f6257'); g.rim(3.6, 3.72, 0.06, BR28);
  d.rim(4.75, 4.95, 0.2); d.rim(4.95, 5.2, 0.42); d.rim(8.35, 8.6, 0.16); d.rim(8.6, 8.85, 0.42); d.rim(8.85, 9.45, 0.1, V28); d.rim(9.45, 9.6, 0.22); d.rim(20.2, 20.45, 0.2); d.rim(20.45, 20.75, 0.5); d.rim(23.9, 24.15, 0.2); d.rim(24.15, 24.45, 0.52); d.rim(26.95, 27.15, 0.2); d.rim(27.15, 27.45, 0.45, 'metal#6f7678');
  d.each((p, l, i) => { if (i % 2 === 0) { rib28(p, l / 2); for (const y of [12.2, 15.7, 19.3]) p.detail(0.1, () => { stucco(p, S, l / 2, y, 0.26); p.limb(S, [l / 2, y - 0.2, 0.05], [l / 2, y - 1.1, 0.03], 0.06, 0.02, 5); }); } else for (const [lo, hi] of F28) { p.box(S, l / 2 - 0.46, l / 2 + 0.46, lo - 0.1, lo, 0, 0.1, true); p.box(S, l / 2 - 0.46, l / 2 + 0.46, hi + 0.04, hi + 0.18, 0, 0.1, true); } });
  for (const y of W28) { d.rim(y - 0.18, y, 0.95, S); d.each((p, l, i) => rail28(p, l, y, i % 2 === 0), 0.86); d.each((p, l, i) => { if (i % 2 === 0) bracket(p, D28, l / 2, y - 1.1, y - 0.18, 0, 0.8, 0.26); }); }
  // volutes of the gable over the corner
  d.each((p, l, i) => { if (i % 2 === 0) { p.box(S, l / 2 - 0.26, l / 2 + 0.26, 24.45, 27.0, 0, 0.16, true); p.arc(S, l / 2, 26.6, 0.05, 0.24, 0.1, 0.3, 0, Math.PI * 2, 10); } else { p.pane({ x: l / 2, w: 0.62, lo: 25.0, hi: 26.4 }, 0.03, W, 2, 2, 0.06); for (const s of [-1, 1]) p.box(S, l / 2 + s * 0.38 - 0.07, l / 2 + s * 0.38 + 0.07, 24.85, 26.5, 0, 0.1, true); p.box(S, l / 2 - 0.5, l / 2 + 0.5, 26.5, 26.64, 0, 0.16, true); p.box(S, l / 2 - 0.5, l / 2 + 0.5, 24.8, 24.95, 0, 0.16, true); } });
  q.on([0.3, 0.88], [L - 0.3, 0.88], (p, l) => { letters(p, '#5b3b30', 'KONDITOREI', l / 2, 4.25, 0.46, 0.22, l * 0.96, 0.05, false); });
} };
export const Wz28 = house({
  key: 'wz28', house: 'context-992', photos: ['commons:Wien 01 Wollzeile a.jpg', 'commons:Riemergasse (Vienne) août 2019.jpg', 'kartaview:2141535', 'kartaview:2141536'], top: 24.4, foot: 4.9, wall: V28, trim: V28b, base: Y28, rough: V28, sashes: W, ground: { course: 0, foot: [0.62, 0.05, '#6f6257'], trim: Y28 },
  sides: [
    { edges: [16], L: 10.99, x: X28w, holes: [{ x: 2.6, w: 2.3, lo: 0.05, hi: 2.9, as: 'glazed', kind: 'cafe', m: BR28, ring: 0.06 }, { x: 7.7, w: 3.4, lo: 0.85, hi: 3.55, as: 'shop', kind: 'cafe', m: BR28, ring: 0.1, seed: 0.4 }], names: [],
      draw: (q, L) => { q.box(V28b, 0, 0.42, 5.2, 23.8, 0, 0.16); strip28(q, 2.4, 3.9); for (const y of W28) bow28(q, 7.75, 2.1, y); for (const x of [4.95, 10.4]) rib28(q, x); crown28(q, L, X28w); letters(q, '#c9888d', 'Aida', 2.7, 4.0, 0.62, 0.09, 1.9, 0.05, true); letters(q, '#5b3b30', 'CAFE-KONDITOREI', 2.7, 3.45, 0.13, 0.03, 1.8, 0.01, false); letters(q, '#5b3b30', 'PROUSEK & CO', 2.7, 3.22, 0.13, 0.03, 1.5, 0.01, false); } },
    corner28,
    { edges: [2], L: 26.1, x: X28,
      holes: [{ x: 1.7, w: 2.2, lo: 0.85, hi: 3.55, as: 'shop', kind: 'cafe', m: BR28, ring: 0.08 }, { x: 4.62, w: 1.7, lo: -1, hi: 3.6, as: 'door', m: OAK, light: 'glass', ring: 0.14, deep: 0.45 }, { x: 7.3, w: 2.0, lo: 0.4, hi: 3.5, as: 'glazed', kind: 'sweets', m: BR28, ring: 0.08 }, { x: 9.95, w: 1.8, lo: -1, hi: 3.7, as: 'door', m: OAK, light: 'glass', ring: 0.16, deep: 0.5 }, { x: 12.8, w: 2.4, lo: 0.4, hi: 3.5, as: 'glazed', kind: 'sweets', m: BR28, ring: 0.08 }, ...same<Hole>([16.4, 20.0, 23.6], { w: 2.5, lo: 0.4, hi: 3.5, as: 'glazed', kind: 'fastfood', m: 'metal#3a2f2d', ring: 0.08 })], names: [[12.8, 'Fabienne', 'sweets'], [20.9, 'XO GRILL', 'fastfood']],
      draw: (q, L) => {
        strip28(q, 2.15, 3.7); strip28(q, 23.95, 4.1); for (const c of [7.3, 13.05, 18.8]) for (const y of W28) bow28(q, c, 2.05, y); for (const x of [4.42, 10.17, 15.92, 21.55]) rib28(q, x); crown28(q, L, X28);
        // portal between two pilasters with arms over it, big consoles and figures of the top storey
        for (const s of [-1, 1]) pil(q, V28b, 9.95 + s * 1.2, 0.36, 0.0, 3.9, 0.16, { flutes: true }); q.box(V28b, 8.4, 11.5, 3.9, 4.15, 0, 0.42, true); cartouche(q, V28b, 9.95, 4.75, 1.3, 0.12); for (const x of [4.42, 7.3, 10.17, 13.05, 15.92, 18.8, 21.55]) { bracket(q, V28b, x, 19.5, 20.5, 0, 0.5, 0.3); mask(q, V28b, x, 22.6, 0.14, 0.5); q.detail(0.1, () => { stucco(q, V28b, x, 21.7, 0.4); swagged(q, V28b, x, 0.7, 22.15, 0.18, 0.08); }); }
        awning(q, { m: 'cloth#8a3430', d: 1.9, drop: 0.8, valance: 0.2 }, 14.9, 21.5, 4.05, 0.08); awning(q, { m: 'cloth#8a3430', d: 1.6, drop: 0.7, valance: 0.2 }, 11.4, 14.2, 4.0, 0.08); pipe(q, L - 0.13, 23.8);
      } },
  ],
  rows: plainRow([[4.9, 8.9, ...F28[0]], [8.9, 13.0, ...F28[1]], [13.0, 16.7, ...F28[2]], [16.7, 20.4, ...F28[3]], [20.4, 24.4, ...F28[4]]], { w: 1.12, frame: 0.1, sash: [2, 3], sill: false }, [{ sill: true, w: 1.5, sash: [3, 1] }, { sill: true }, {}, {}, { sill: true, frame: 0.13 }]),
  members: [{ is: 'cornice', line: [0, 2], y: [4.7, 5.2], d: 0.42, under: 'none' }, { is: 'cornice', line: [0, 2], y: [8.35, 8.85], d: 0.42, under: 'teeth' }, { is: 'belt', line: [0, 2], y: [9.42, 9.6], d: 0.2 }, { is: 'cornice', line: [0, 2], y: [20.2, 20.75], d: 0.5, under: 'none' }, { is: 'cornice', line: [0, 2], y: [23.95, 24.4], d: 0.7, under: 'blocks', step: 0.6 }],
});
