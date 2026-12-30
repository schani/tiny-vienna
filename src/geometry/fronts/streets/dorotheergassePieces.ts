import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { frame as panel, scroll, shell } from '../../heroes/palaceKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { blocks } from '../../landmarks/palais-ephrussi/kit';
import { each, from, ground, letters, type Hole } from './herrengassePieces';
import { both, bowOf, evenly, giant, hung, ledge, number, plate, rocaille, shelf, wave } from './suedwestKit';

/** What only the houses in the northern Dorotheergasse have (nos. 3 to 8). Each stands on the plane z = 0 of its front, metres from its left end. */

const GOLD = 'metal#c79f45';
type Path = Pt2[];
/** oriel on a broken line: walls with windows between y0 and y1; `win` gives the windows of a side by its number and length */
export function oriel(q: Part, pts: Path, y0: number, y1: number, m: Mat, sash: Mat, win: (i: number, l: number) => Win[], deep = 0.12): void {
  for (let i = 0; i + 1 < pts.length; i++) q.on(pts[i], pts[i + 1], (t, l) => { const w = win(i, l); t.wall(m, 0, l, y0, y1, w, 0, deep + 0.08); for (const o of w) t.casement(o, -deep, sash, o.w > 0.75 ? 2 : 1, 0); });
}
/** moulding round an oriel; `prof` as in Part.run */
export const round = (q: Part, m: Mat, pts: Path, prof: Pt2[]): void => q.run(pts, prof, m);
export const belly = (x: number, half: number, d: number, n = 8, lift = 0): Path => Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = (2 * i) / n - 1; return [x + t * half, lift + d * (1 - t * t)]; });

// ---------------------------------------------------------------- no. 3, Graben-Hotel

export const GRA = { wall: '#d9d6cf', trim: '#d6d2ca', low: '#d3cabb', sash: 'sash#e8e6df', length: 18.25, axes: [1.45, 4.0, 6.45, 9.12, 11.8, 14.25, 16.8] } as const;
const grabenhotel = from((q) => {
  const { wall, trim: m, low, sash, axes: X, length: L } = GRA, C = X[3], red = 'sash#6e1f25', side = X.filter((_, i) => i !== 3);
  // ground floor of the restaurant: dark red frames, hotel door left
  ground(q, { length: L, top: 4.3, wall: '#b8a78f', trim: '#b8a78f', foot: [0.5, 0.05, '#7f7468'], course: 0, holes: [{ x: 2.6, w: 1.5, lo: 0.05, hi: 3.0, as: 'glazed', kind: 'hotel', m: 'sash#2a2422', ring: 0.1 }, { x: 5.0, w: 1.6, lo: 0.05, hi: 3.0, as: 'glazed', kind: 'hotel', m: 'sash#2a2422', ring: 0.1 }, ...[7.6, 10.0, 12.6, 15.4].map((x, i): Hole => ({ x, w: i > 1 ? 2.0 : 1.5, lo: i === 1 ? 0.05 : 0.75, hi: 3.0, as: i === 1 ? 'glazed' : 'shop', kind: 'restaurant', m: red, ring: 0.16, out: 0.08 }))] });
  for (const x of [7.6, 10.0, 12.6, 15.4]) panel(q, red, x - (x > 11 ? 1.2 : 0.95), x + (x > 11 ? 1.2 : 0.95), 0.6, 3.2, 0, 0.12, 0.1);
  letters(q, '#d9cfbf', 'HOTEL', 3.8, 3.35, 0.3, 0, 2.4, 0.03);
  // low storey with bands, segment arches and leaf brackets under the belt; the middle window stands between two giants
  const w: Win[] = X.map((x) => ({ x, w: 1.2, lo: 5.2, hi: 7.45 })); q.wall(low, 0, L, 4.3, 8.3, w, 0, 0.28); for (const o of w) { q.casement(o, -0.18, sash, 2, 0); }
  blocks(q, low, 0.02, L - 0.02, 4.6, 8.2, 0.45, 0, 0.035, { len: 99, wins: [...w.map((o) => ({ ...o, w: 1.62, lo: 4.5, hi: 7.9 })), { x: C, w: 4.0, lo: 4.4, hi: 8.3 }] });
  each(q, 'gh low', side, (t) => { panel(t, m, -0.76, 0.76, 5.2, 7.55, 0, 0.16, 0.08); t.arc(m, 0, 6.6, 1.05, 1.2, 0, 0.12, Math.PI * 0.3, Math.PI * 0.7, 10); panel(t, m, -0.6, 0.6, 4.55, 5.0, 0, 0.05, 0.04); ledge(t, m, 0.82, 5.2, 0.16); scroll(t, m, 0, 7.5, 8.15, 0, 0.26, 0.3); t.detail(0.1, () => leaf(t, m, [0, 7.65], [0, 7.2], 0.3, 0.05, 0.08, 0, true)); });
  // the giants on their brackets carry the round balcony of the oriel
  for (const s of both) { const x = C + s * 1.32; scroll(q, m, x, 4.35, 5.05, 0, 0.62, 0.7); q.box(m, x - 0.4, x + 0.4, 5.02, 5.14, 0, 0.7); giant(q, m, x, 5.12, 0.36, 2.72, s); }
  panel(q, m, C - 0.74, C + 0.74, 5.2, 7.55, 0, 0.12, 0.07); shell(q, m, C, 7.6, 0.15, 0.45);
  const H = 1.95, D = 1.05, B = belly(C, H, D, 10);
  const front: Path = [[0, 0], [C - 3.3, 0], ...belly(C, H + 0.28, D + 0.2, 10).map(([x, z]): Pt2 => [x, Math.max(0.02, z)]), [C + 3.3, 0], [L, 0]];
  round(q, m, front, [[0, 8.1], [0.12, 8.16], [0.18, 8.34], [0.32, 8.46], [0.36, 8.66], [0, 8.8]]);
  // its round belly under the balcony, in steps
  for (const [k, y0, y1] of [[0.55, 7.75, 7.95], [0.8, 7.95, 8.12], [1, 8.12, 8.5]] as const) q.prism(m, [[C - H * k, y0], [C + H * k, y0], [C + H * k, y1], [C - H * k, y1]], 0, D * k * 0.8);
  { const u = belly(C, H + 0.2, D + 0.15, 10); q.curve(() => { for (let i = 0; i < 10; i++) q.quad(m, [u[i][0], 8.46, u[i][1]], [u[i][0], 8.46, 0], [u[i + 1][0], 8.46, 0], [u[i + 1][0], 8.46, u[i + 1][1]], 0.75); }); }
  // oriel through four storeys: a wide window in front, a narrow one on each flank
  const rows: Array<[number, number, number, number]> = [[8.8, 12.9, 9.35, 11.75], [12.9, 16.85, 13.25, 15.45], [16.85, 20.35, 17.05, 19.0], [20.35, 24.0, 20.55, 22.35]];
  const P: Path = [B[0], B[2], B[4], B[6], B[8], B[10]].map(([x, z]): Pt2 => [x, z]);
  for (const [k, [y0, y1, lo, hi]] of rows.entries()) {
    oriel(q, P, y0, y1, wall, sash, (i, l) => (i === 2 ? [{ x: l / 2, w: 0.62, lo, hi }] : i === 1 || i === 3 ? [{ x: l / 2, w: 0.46, lo, hi }] : []));
    round(q, m, P.map(([x, z]): Pt2 => [x, z + 0.0]), [[0, y1 - 0.42], [0.1, y1 - 0.38], [0.14, y1 - 0.24], [0.22, y1 - 0.16], [0.22, y1 - 0.08], [0, y1]]);
    const t = new Part(); rocaille(t, m, 0.7, 0, 0.5, 0.03); if (k < 3) q.add(t, C, hi + 0.4, D);
  }
  round(q, m, belly(C, H + 0.05, D, 10), [[0, 23.3], [0.1, 23.36], [0.16, 23.7], [0.4, 23.95], [0.46, 24.3], [0.1, 24.5], [-1.2, 24.62]]);
  // window heads: swinging hoods with cartouches below, simpler above
  each(q, 'gh up', side, (t) => {
    const h = 0.62; panel(t, m, -h - 0.16, h + 0.16, 9.35, 11.85, 0, 0.15, 0.07); hung(t, m, -h - 0.1, 11.7, 12.2, 0.24, 0.16, 0.25); hung(t, m, h + 0.1, 11.7, 12.2, 0.24, 0.16, 0.25); rocaille(t, m, 0.62, 12.08, 0.66, 0.05); wave(t, m, h + 0.4, 12.24, 0.38, bowOf(0.46, 0.6), 0.2); ledge(t, m, h + 0.2, 9.35, 0.2);
    t.arc(m, 0, 14.75, 0.72, 0.86, 0, 0.1, Math.PI * 0.18, Math.PI * 0.82, 12); for (const s of both) t.box(m, s * (h + 0.09) - 0.07, s * (h + 0.09) + 0.07, 13.25, 15.1, 0, 0.09); ledge(t, m, h + 0.26, 13.25, 0.2); scroll(t, m, 0, 15.4, 15.95, 0, 0.2, 0.22); wave(t, m, h + 0.34, 15.95, 0.32, bowOf(0.34, 0.6), 0.18); panel(t, m, -0.5, 0.5, 12.78, 13.02, 0, 0.05, 0.03);
    t.arc(m, 0, 18.35, 0.72, 0.9, 0, 0.16, Math.PI * 0.12, Math.PI * 0.88, 12); for (const s of both) t.box(m, s * (h + 0.09) - 0.07, s * (h + 0.09) + 0.07, 17.05, 18.7, 0, 0.09); ledge(t, m, h + 0.26, 17.05, 0.2); rosette(t, m, 0, 19.35, 0.04, 0.13);
    panel(t, m, -h - 0.14, h + 0.14, 20.55, 22.4, 0, 0.13, 0.06); ledge(t, m, h + 0.24, 20.55, 0.18);
  });
  // urns on the belt beside the oriel
  for (const s of both) { const x = C + s * 2.72; q.box(m, x - 0.3, x + 0.3, 8.75, 9.7, 0, 0.55); panel(q, m, x - 0.2, x + 0.2, 8.95, 9.55, 0.55, 0.05, 0.03); q.lathe(m, [[0.26, 9.7], [0.2, 9.8], [0.1, 9.95], [0.14, 10.1], [0.3, 10.35], [0.34, 10.62], [0.24, 10.7], [0.13, 10.85], [0.12, 11.05], [0.2, 11.12], [0.16, 11.25], [0, 11.4]], x, 0.32, 14); }
  { const x = L - 2.6; q.box('#8a1f2a', x - 0.07, x + 0.07, 5.2, 7.0, 0.35, 2.2); q.detail(0.1, () => { for (const s of both) q.on([x + s * 0.075, s > 0 ? 2.15 : 0.4], [x + s * 0.075, s > 0 ? 0.4 : 2.15], (t, l) => { t.text('#ece3d6', 'TRATTORIA', l / 2, 6.42, 0.3, 0, 0, 6.4, true); t.text('#ece3d6', 'SANTO STEFANO', l / 2, 6.05, 0.15, 0, 0, 6.4, true); t.text('#ece3d6', 'PIZZERIA', l / 2, 5.55, 0.32, 0, 0, 6.4, true); }); }); }
  { const x = 0.5; q.box('#8a1f2a', x - 0.06, x + 0.06, 4.9, 6.0, 0.3, 1.5); q.detail(0.1, () => { for (const s of both) q.on([x + s * 0.065, s > 0 ? 1.45 : 0.35], [x + s * 0.065, s > 0 ? 0.35 : 1.45], (t, l) => { t.text('#ece3d6', 'GRABEN', l / 2, 5.52, 0.24, 0, 0, 6.4, true); t.text('#ece3d6', 'HOTEL', l / 2, 5.12, 0.24, 0, 0, 6.4, true); }); }); }
});

// ---------------------------------------------------------------- no. 5

export const FUE = { wall: '#c3b9a4', trim: '#a89f8d', dark: '#8f8674', white: '#d8d6d1', sash: 'sash#7a4a34', length: 22.08, mid: [8.3, 13.15], bows: [3.35, 18.25] } as const;
const fuenf = from((q) => {
  const { wall, trim: m, dark, white, sash, length: L, bows, mid } = FUE, red = 'sash#7a2126', steel = 'metal#4a4c4e';
  ground(q, { length: L, top: 5.3, wall: white, trim: white, foot: [0.35, 0.04, '#a8a59f'], course: 0, holes: [
    { x: 1.75, w: 1.8, lo: 0.6, hi: 3.15, as: 'shop', kind: 'restaurant', m: red, ring: 0.12, out: 0.1 }, { x: 3.45, w: 1.2, lo: 0.05, hi: 2.9, as: 'glazed', kind: 'restaurant', m: red, ring: 0.12, out: 0.1 }, { x: 5.25, w: 1.9, lo: 0.6, hi: 3.15, as: 'shop', kind: 'restaurant', m: red, ring: 0.12, out: 0.1 },
    { x: 8.35, w: 1.45, lo: 0.05, hi: 3.3, as: 'door', m: 'iron#2a2b2d', ring: 0 }, { x: 11.05, w: 1.25, lo: 0.2, hi: 3.85, as: 'shop', kind: 'art', m: steel, ring: 0 }, { x: 12.95, w: 1.25, lo: 0.2, hi: 3.85, as: 'shop', kind: 'art', m: steel, ring: 0 },
    { x: 15.95, w: 1.35, lo: 0.2, hi: 3.85, as: 'shop', kind: 'art', m: steel, ring: 0 }, { x: 17.95, w: 1.35, lo: 0.05, hi: 3.85, as: 'glazed', kind: 'art', m: steel, ring: 0 }, { x: 20.0, w: 1.35, lo: 0.2, hi: 3.85, as: 'shop', kind: 'art', m: steel, ring: 0 }] });
  // steel boxes round the show windows of the gallery, red ledge over the restaurant
  for (const [a, b] of [[10.35, 13.65], [15.15, 20.8]]) { for (const x of [a, b]) q.box(steel, x - 0.05, x + 0.05, 0.1, 4.0, 0, 0.42); q.box(steel, a, b, 3.92, 4.02, 0, 0.42); q.box(steel, a, b, 0.05, 0.16, 0, 0.5); }
  q.box('#7a2126', 0.2, 6.7, 5.05, 5.2, 0, 0.12); letters(q, GOLD, 'TRATTORIA SANTO STEFANO', 3.45, 4.05, 0.36, 0, 5.6, 0.05);
  panel(q, '#a39c90', 7.5, 9.2, 0.1, 3.42, 0, 0.18, 0.12); q.run([[7.35, 0], [9.35, 0]], [[0, 3.44], [0.14, 3.48], [0.2, 3.62], [0, 3.7]], '#a39c90');
  q.detail(0.1, () => { for (const s of both) { leaf(q, dark, [8.35 + s * 0.1, 3.95], [8.35 + s * 0.8, 4.05], 0.36, 0, 0.09, s * 0.2, true); leaf(q, dark, [8.35 + s * 0.05, 4.2], [8.35 + s * 0.3, 4.55], 0.24, 0, 0.08, 0, true); } mask(q, dark, 8.35, 4.65, 0, 0.4); });
  number(q, 8.35, 3.0, '5', '#2b2d30', -0.2);
  { const x = L - 0.75; q.box('#e6e5e1', x - 0.07, x + 0.07, 3.8, 6.0, 0.15, 1.05); q.detail(0.08, () => { for (const s of both) q.on([x + s * 0.075, s > 0 ? 1.0 : 0.2], [x + s * 0.075, s > 0 ? 0.2 : 1.0], (t, l) => { for (const [i, w] of ['HILGER', 'MODERN', 'CONTEM', 'PORARY'].entries()) t.text('#33363a', w, l / 2, 5.0 - i * 0.26, 0.17, 0, 0, 6.4, true); }); }); }
  // low storey: brown windows in groups between carved piers
  const groups: Array<[number, number]> = [[bows[0], 3], [mid[0] - 0.55, 2], [10.72, 1], [mid[1] + 0.35, 2], [bows[1], 3]], w = groups.flatMap(([c, n]): Win[] => Array.from({ length: n }, (_, i) => ({ x: c + (i - (n - 1) / 2) * 1.42, w: 1.12, lo: 5.75, hi: 8.0 })));
  q.wall(wall, 0, L, 5.3, 8.6, w, 0, 0.3); for (const o of w) { q.casement(o, -0.2, sash, 2, 0); }
  q.run([[0, 0], [L, 0]], [[0, 5.22], [0.12, 5.26], [0.16, 5.4], [0, 5.5]], white);
  for (const [c, n] of groups) panel(q, dark, c - n * 0.71 - 0.02, c + n * 0.71 + 0.02, 5.6, 8.1, 0, 0.12, 0.06);
  const ends = groups.map(([c, n]) => [c - n * 0.71 - 0.1, c + n * 0.71 + 0.1]), piers = [[0.06, ends[0][0]], ...ends.slice(1).map(([a], i) => [ends[i][1], a]), [ends[4][1], L - 0.06]];
  for (const [a, b] of piers) { const c = (a + b) / 2, h = Math.min(0.42, (b - a) / 2 - 0.04); if (h > 0.18) { plate(q, m, c - h, c + h, 5.65, 8.1, 0.08); q.detail(0.1, () => { mask(q, m, c, 6.35, 0.08, 0.36); for (const [y0, y1] of [[5.8, 6.15], [6.75, 7.3], [7.35, 7.9]]) { leaf(q, m, [c, y0], [c, y1], h * 1.5, 0.08, 0.09, 0, true); for (const s of both) leaf(q, m, [c + s * 0.06, y0 + 0.1], [c + s * h * 0.8, y1 - 0.05], h * 0.6, 0.08, 0.07, s * 0.06, true); } }); } }
  q.run([[0, 0], [L, 0]], [[0, 8.2], [0.12, 8.26], [0.2, 8.55], [0.42, 8.85], [0.55, 9.15], [0.56, 9.38], [0, 9.56]], m);
  // two oriels with round fronts: three lights between thin columns, reliefs on the parapets, a balcony on top
  for (const c of bows) {
    const H = 2.35, D = 0.78, n = 9, B = belly(c, H, D, n), levels: Array<[number, number, number]> = [[9.5, 10.25, 12.6], [13.0, 14.35, 16.35], [16.9, 18.35, 20.1]];
    for (const [k, [y0, lo, hi]] of levels.entries()) {
      for (let i = 0; i < n; i++) q.on(B[i], B[i + 1], (t, l) => { t.box(wall, 0, l, y0, lo, -0.25, 0); t.box(wall, 0, l, hi, hi + 0.42, -0.25, 0); t.pane({ x: l / 2, w: l, lo, hi }, -0.12, sash, 1, 0, 0.04, '#39464c'); t.box(sash, 0, l, lo, lo + 0.07, -0.14, -0.05); t.box(sash, 0, l, hi - 0.07, hi, -0.14, -0.05); t.box(sash, 0, l, lo + (hi - lo) * 0.68, lo + (hi - lo) * 0.68 + 0.05, -0.14, -0.05); });
      round(q, m, B, [[0, hi + 0.08], [0.1, hi + 0.12], [0.24, hi + 0.26], [0.26, hi + 0.38], [0, hi + 0.46]]); round(q, m, B, [[0, lo - 0.16], [0.1, lo - 0.13], [0.14, lo - 0.04], [0, lo + 0.02]]);
      for (const i of [0, 3, 6, 9]) { const p = B[i], end = i === 0 || i === 9; for (const dx of end ? [0, i ? -0.22 : 0.22] : [0]) q.lathe(m, [[0.11, y0], [0.11, lo + 0.05], [0.09, lo + 0.1], [0.09, hi - 0.05], [0.13, hi + 0.08]], p[0] + dx, p[1] + (end ? 0.05 + Math.abs(dx) * 0.7 : 0.02), 9); }
      for (const j of [1, 4, 7]) q.on(B[j], B[j + 1], (t, l) => { panel(t, m, -l * 0.62, l * 1.62, y0 + 0.12, lo - 0.24, 0.02, 0.05, 0.03); q.detail(0.1, () => { if (k) { t.arc(m, l / 2, (y0 + lo) / 2 - 0.05, 0.13, 0.2, 0.02, 0.08, 0, Math.PI * 2, 12); for (const s of both) leaf(t, m, [l / 2 + s * 0.05, y0 + 0.3], [l / 2 + s * 0.3, lo - 0.45], 0.2, 0.02, 0.06, s * 0.06, true); } else rocaille(t, m, l * 0.9, (y0 + lo) / 2 - 0.05, 0.3, 0.02); }); });
    }
    const T = belly(c, H + 0.12, D + 0.1, n); round(q, m, T, [[0, 20.5], [0.08, 20.56], [0.16, 20.8], [0.34, 21.0], [0.36, 21.14], [-0.9, 21.2]]);
    const R = belly(c, H + 0.2, D + 0.22, 14); for (let i = 0; i < 14; i++) q.on(R[i], R[i + 1], (t, l) => { t.box('iron#8a8a80', 0, l, 21.98, 22.02, -0.02, 0.02); t.detail(0.1, () => { t.limb('iron#8a8a80', [l / 2, 21.2, 0], [l / 2, 21.6, 0.08], 0.012, 0.012, 4); t.limb('iron#8a8a80', [l / 2, 21.6, 0.08], [l / 2, 22.0, 0], 0.012, 0.012, 4); }); });
    q.detail(0.15, () => { for (let i = 0; i < 9; i++) { const p = R[2 + ((i * 5) % 11)]; q.ball(i % 2 ? '#5f7a43' : '#6f8a4c', [p[0], 21.55 + (i % 3) * 0.2, p[1] - 0.25], [0.28, 0.24 + (i % 2) * 0.12, 0.2], 6); } });
  }
  // the two axes between them: half columns, ledge above and below
  for (const x of mid) for (const [k, [lo, hi]] of ([[10.5, 12.45], [14.55, 16.2], [18.5, 20.0]] as const).entries()) {
    q.run([[x - 1.35, 0], [x + 1.35, 0]], [[0, hi + 0.12], [0.12, hi + 0.16], [0.26, hi + 0.28], [0.26, hi + 0.38], [0, hi + 0.44]], m); if (k) q.run([[x - 1.35, 0], [x + 1.35, 0]], [[0, lo - 0.24], [0.14, lo - 0.2], [0.24, lo - 0.08], [0, lo]], m);
    for (const s of both) for (const e of k < 2 ? [0.88, 1.14] : [0.88]) q.lathe(m, [[0.11, k ? lo : 9.5], [0.1, lo + 0.1], [0.09, hi], [0.13, hi + 0.12]], x + s * e, 0.03, 9);
    if (!k) { panel(q, m, x - 0.75, x + 0.75, 9.62, 10.4, 0, 0.06, 0.04); const t = new Part(); rocaille(t, m, 0.6, 9.98, 0.3, 0.02); q.add(t, x, 0, 0); }
  }
  // coved cornice with a row of reliefs
  q.run([[0, 0], [L, 0]], [[0, 24.1], [0.1, 24.16], [0.12, 24.4], [0.3, 25.0], [0.62, 25.6], [0.95, 25.86], [1.0, 26.2], [0, 26.45]], wall);
  q.detail(0.15, () => { for (let i = 0; i < 10; i++) { const x = 1.2 + i * ((L - 2.4) / 9); q.limb(m, [x, 24.6, 0.24], [x, 25.45, 0.6], 0.2, 0.2, 5); } });
});

// ---------------------------------------------------------------- no. 6–8, with the Hawelka

export const HAW = { wall: '#d3cec2', trim: '#cbc5b8', sash: 'sash#eceae5', length: 35.06, axes: evenly(35.06, 11, 1.9) } as const;
const hawelka = from((q) => {
  const { wall, trim: m, axes: X, length: L } = HAW, s0 = X[1] - X[0], steel = 'metal#8f9698', black = '#1f2123';
  // two storeys of glass between flat piers
  q.wall(wall, 0, L, -1, 8.05, X.map((x) => ({ x, w: 1.95, lo: -0.9, hi: 7.3 })), 0, 0.4);
  const kinds: Array<Hole['kind']> = ['antiques', 'antiques', 'antiques', 'antiques', 'restaurant', 'restaurant', 'restaurant', 'art', 'art', 'art', 'restaurant'];
  for (const [i, x] of X.entries()) {
    const a = x - 0.975, b = x + 0.975, door = i === 5 || i === 7; q.shop(kinds[i] ?? 'art', a, b, door ? 0.05 : 0.45, 3.1, -0.22, { frame: steel, unit: [a, b], door }); if (!door) q.box('#8e8a82', a, b, -1, 0.45, -0.4, -0.12);
    q.box(steel, a, b, 3.1, 3.3, -0.3, -0.1); q.pane({ x, w: 1.95, lo: 3.3, hi: 7.3 }, -0.24, steel, 1, 0, 0.05, '#2f3a40'); for (const u of [-0.55, 0.55]) q.box(steel, x + u - 0.03, x + u + 0.03, 3.3, 7.3, -0.26, -0.14); for (const y of [4.1, 6.15]) q.box(steel, a, b, y - 0.035, y + 0.035, -0.26, -0.14); q.box(black, a, b, 3.36, 4.04, -0.23, -0.2);
    if (i < 4) letters(q, '#b9b4a8', i % 3 ? 'ANTIQUITÄTEN' : 'ALT WIEN KUNST', x, 3.62, 0.15, -0.2, 1.3, 0.005);
  }
  for (let i = 0; i <= X.length; i++) { const x = i === 0 ? X[0] - s0 / 2 : X[i - 1] + s0 / 2, w = 0.36; const c = Math.min(L - w, Math.max(w, x)); q.box(m, c - w, c + w, 0.3, 7.5, 0, 0.1); q.box(m, c - w - 0.06, c + w + 0.06, -1, 0.35, 0, 0.15); }
  q.run([[0, 0], [L, 0]], [[0, 7.35], [0.12, 7.4], [0.14, 7.7], [0.3, 7.95], [0.34, 8.12], [0.42, 8.2], [0, 8.38]], m);
  // the two axes with little round balconies stand between fluted strips under a hood
  for (const i of [3, 7]) { const x = X[i]; for (const s of both) { q.box(m, x + s * 1.0 - 0.2, x + s * 1.0 + 0.2, 8.4, 18.3, 0, 0.12); q.detail(0.1, () => { for (const e of [-0.1, 0, 0.1]) q.box(m, x + s * 1.0 + e - 0.03, x + s * 1.0 + e + 0.03, 8.5, 18.1, 0.12, 0.16); }); scroll(q, m, x + s * 1.0, 17.9, 18.4, 0.1, 0.26, 0.28); }
    const t = new Part(); wave(t, m, 1.35, 18.35, 0.42, bowOf(0.4, 0.75), 0.24); q.add(t, x, 0, 0);
    for (const y of [11.85, 15.35]) { const B = belly(x, 0.95, 0.62, 10, 0.02); q.run(B, [[-0.6, y - 0.22], [-0.05, y - 0.2], [0.02, y - 0.1], [0.05, y], [-0.6, y + 0.02]], m); for (let k = 0; k < 10; k++) q.on(B[k], B[k + 1], (r, l) => { r.box('iron#d9d8d2', 0, l, y + 0.84, y + 0.88, -0.03, 0.02); r.detail(0.08, () => { for (const u of [0.25, 0.75]) { r.limb('iron#d9d8d2', [l * u, y, -0.02], [l * u, y + 0.32, 0.09], 0.012, 0.012, 4); r.limb('iron#d9d8d2', [l * u, y + 0.32, 0.09], [l * u, y + 0.84, -0.01], 0.012, 0.012, 4); } }); }); } }
  each(q, 'haw', X.filter((_, i) => i !== 3 && i !== 7), (t) => { for (const [lo, hi] of [[8.65, 10.6], [12.2, 14.05], [15.7, 17.45]]) { panel(t, m, -0.92, 0.92, lo - 0.25, hi + 0.62, 0, 0.09, 0.03); t.box(m, -0.66, 0.66, hi + 0.12, hi + 0.42, 0, 0.05); } });
  // black canopy with light over the entrance of the cellar theatre, signs
  const c = X[5] + 0.4; q.box(black, c - 2.3, c + 2.3, 2.9, 3.75, 0, 1.0); q.box('glow#e2a33c', c - 2.32, c + 2.32, 2.92, 2.97, 0, 1.03); letters(q, '#e8e6e0', 'CAFE', c - 1.4, 3.2, 0.32, 1.0, 1.2, 0.02);
});

// ---------------------------------------------------------------- no. 7

export const SIE = { wall: '#d2c4b1', trim: '#c9baa6', low: '#cdbda9', sash: 'sash#e9e7e2', left: 15.64, right: 16.25 } as const;
const bays = (L: number): number[] => [0, 1, 2].map((k) => ((k + 0.5) * L) / 3);
export const sevenAxes = (L: number): number[] => bays(L).flatMap((c) => [c - 1.36, c, c + 1.36]).map((x) => x / L);
/** one bay above the shops: three windows in each storey between fluted pilasters, a hanging oriel over them */
const seven = (half: number) => (q: Part): void => {
  const { wall, trim: m, sash } = SIE;
  for (const s of both) { q.box(m, s * half - (s > 0 ? 0.42 : 0), s * half + (s > 0 ? 0 : 0.42), 5.35, 16.0, 0, 0.14); q.detail(0.1, () => { for (const u of [0.05, 0.15, 0.25, 0.35]) q.box(m, s * (half - u) - 0.035, s * (half - u) + 0.035, 5.5, 15.8, 0.14, 0.19); }); }
  for (const [lo, hi] of [[5.45, 7.4], [9.7, 11.5], [13.85, 15.45]]) { for (const x of [-0.68, 0.68]) { q.box(m, x - 0.12, x + 0.12, lo, hi + 0.05, 0, 0.09); q.box(m, x - 0.17, x + 0.17, hi - 0.05, hi + 0.12, 0, 0.13); } q.run([[-2.05, 0], [2.05, 0]], [[0, lo - 0.18], [0.12, lo - 0.14], [0.16, lo - 0.04], [0, lo]], m); q.run([[-2.05, 0], [2.05, 0]], [[0, hi + 0.12], [0.1, hi + 0.15], [0.18, hi + 0.3], [0, hi + 0.36]], m); }
  q.run([[-0.85, 0], [0.85, 0]], [[0, 7.62], [0.2, 7.7], [0.28, 7.86], [0, 7.98]], m); q.box(m, -0.75, 0.75, 13.35, 13.62, 0, 0.12);
  // the bent line of beads with an arch between second and third floor
  q.detail(0.1, () => { const line: Pt2[] = [[1.75, 12.15], [1.35, 12.12], [1.0, 12.3], [0.72, 12.62], [0.5, 12.95], [0.42, 13.1]]; for (const s of both) { for (let i = 0; i + 1 < line.length; i++) q.limb(m, [s * line[i][0], line[i][1], 0.05], [s * line[i + 1][0], line[i + 1][1], 0.05], 0.045, 0.045, 5); panel(q, m, s * 1.72 - 0.2, s * 1.72 + 0.2, 12.05, 12.3, 0, 0.07, 0.05); panel(q, m, s * 1.98 - 0.09, s * 1.98 + 0.09, 12.1, 13.3, 0, 0.05, 0.04); panel(q, m, s * 1.98 - 0.09, s * 1.98 + 0.09, 8.2, 9.2, 0, 0.05, 0.04); rosette(q, m, s * 1.98, 12.8, 0.02, 0.09); } q.arc(m, 0, 12.95, 0.38, 0.46, 0, 0.1, 0, Math.PI, 14); for (const s of both) q.box(m, s * 0.42 - 0.03, s * 0.42 + 0.03, 12.2, 12.95, 0, 0.07); });
  // ornament between the oriels
  for (const s of both) q.detail(0.12, () => { panel(q, m, s * half - (s > 0 ? 0.4 : 0), s * half + (s > 0 ? 0 : 0.4), 16.75, 17.75, 0, 0.09, 0.05); scroll(q, m, s * (half - 0.55), 16.72, 17.1, 0, 0.12, 0.22); });
  const T: Path = [[-1.55, 0], [-0.98, 0.72], [0.98, 0.72], [1.55, 0]], P: Path = T;
  q.prism(m, [[-1.2, 16.6], [1.2, 16.6], [1.5, 16.95], [-1.5, 16.95]], 0, 0.45);
  for (const [a, b, lo, hi] of [[16.95, 20.4, 17.85, 19.55], [20.4, 24.6, 21.45, 23.2]]) oriel(q, P, a, b, wall, sash, (i, l) => (i === 1 ? [-0.44, 0.44].map((x) => ({ x: l / 2 + x, w: 0.78, lo, hi })) : [{ x: l / 2, w: 0.56, lo, hi }]));
  for (const [y, d] of [[16.95, 0.12], [17.8, 0.14], [21.4, 0.14]]) round(q, m, P, [[0, y - 0.16], [d * 0.6, y - 0.12], [d, y - 0.02], [0, y + 0.03]]);
  for (const y of [19.85, 23.45]) round(q, m, P, [[0, y - 0.14], [0.1, y - 0.1], [0.2, y + 0.12], [0.22, y + 0.26], [0, y + 0.34]]);
  q.detail(0.1, () => { const beads = (y: number): void => { for (let i = 0; i < 3; i++) q.on(P[i], P[i + 1], (t, l) => { const n = Math.round(l / 0.13); for (let k = 0; k < n; k++) t.box(m, (k + 0.25) * (l / n), (k + 0.75) * (l / n), y, y + 0.07, 0, 0.12); }); }; beads(16.98); beads(17.58); beads(21.18); });
};
const sevenTop = (q: Part, L: number): void => {
  const { trim: m, wall } = SIE;
  q.run([[0, 0], [L, 0]], [[0, 24.05], [0.12, 24.1], [0.2, 24.4], [0.55, 25.1], [0.98, 25.75], [1.05, 26.0], [1.05, 26.35], [1.18, 26.5], [1.22, 26.95], [0.3, 27.25], [-0.5, 27.3]], wall);
  q.detail(0.12, () => { const n = Math.round(L / 0.42); for (let i = 0; i < n; i++) q.box(m, (i + 0.2) * (L / n), (i + 0.7) * (L / n), 26.02, 26.3, 1.0, 1.14); });
  // sunk plates in the hollow of the cornice, above the piers
  for (let k = 0; k < 4; k++) { const x = (k * L) / 3, a = Math.max(0.1, x - 1.15), b = Math.min(L - 0.1, x + 1.15); q.detail(0.15, () => { for (const [y, z] of [[24.62, 0.36], [25.5, 0.86]]) q.box(m, a, b, y - 0.03, y + 0.03, z - 0.05, z + 0.03); for (const u of [a, b]) q.limb(m, [u, 24.62, 0.36], [u, 25.5, 0.86], 0.03, 0.03, 4); if (k === 1 || k === 2) q.ball(m, [x, 25.05, 0.62], [0.16, 0.24, 0.1], 7); }); }
  q.run([[0, 0], [L, 0]], [[0, 15.85], [0.1, 15.9], [0.12, 16.1], [0.26, 16.3], [0.3, 16.5], [0, 16.6]], m);
  q.run([[0, 0], [L, 0]], [[0, 4.95], [0.1, 5.0], [0.24, 5.12], [0.26, 5.24], [0, 5.32]], m);
};
const siebenLeft = from((q) => {
  const L = SIE.left, m = SIE.low, grey = 'metal#787b80', c = bays(L);
  ground(q, { length: L, top: 5.0, wall: m, trim: m, foot: [0.4, 0.05, '#9b8f82'], course: 0, holes: [{ x: c[0], w: 3.6, lo: 0.35, hi: 3.6, as: 'shop', kind: 'art', m: 'sash#3a2c26', ring: 0 }, { x: c[1], w: 3.6, lo: 0.35, hi: 3.6, as: 'shop', kind: 'antiques', m: 'sash#2b2f33', ring: 0 }, { x: c[2] - 0.1, w: 3.5, lo: 0.25, hi: 3.5, as: 'shop', kind: 'jewelry', m: grey, ring: 0 }] });
  each(q, 'seven l', c, seven(L / 6)); sevenTop(q, L);
  q.box(grey, c[2] - 1.98, c[2] + 1.8, 3.5, 4.5, 0, 0.16); q.run([[c[2] - 1.98, 0], [c[2] - 1.98, 0.16], [c[2] + 1.8, 0.16], [c[2] + 1.8, 0]], [[0, 3.42], [0.12, 3.46], [0.14, 3.7], [0, 3.76]], grey); letters(q, '#c08a4a', 'GALERIE', c[2] - 0.1, 3.98, 0.34, 0.16, 2, 0.04); letters(q, '#c08a4a', 'MORAN   GADNER', c[2] - 0.1, 3.52, 0.19, 0.3, 2.8, 0.02);
});
const siebenRight = from((q) => {
  const L = SIE.right, m = SIE.low, t0 = SIE.trim, c = bays(L), D = c[0];
  ground(q, { length: L, top: 5.0, wall: m, trim: m, foot: [0.4, 0.05, '#9b8f82'], course: 0, holes: [{ x: D, w: 1.5, lo: 0.05, hi: 3.0, as: 'door', m: 'sash#1d1c1c', ring: 0.2, out: 0.08 }, { x: c[1], w: 3.6, lo: 0.35, hi: 3.3, as: 'shop', kind: 'antiques', m: 'sash#5a2320', ring: 0 }, { x: c[2], w: 3.6, lo: 0.35, hi: 3.5, as: 'shop', kind: 'restaurant', m: 'sash#2b2f33', ring: 0 }] });
  each(q, 'seven r', c, seven(L / 6)); sevenTop(q, L);
  // the door between two piers with name boards; a curled gable with a stone crown over it
  for (const s of both) { q.box(t0, D + s * 1.32 - 0.34, D + s * 1.32 + 0.34, -1, 3.1, 0, 0.14); q.box('#1b1c1e', D + s * 1.32 - 0.22, D + s * 1.32 + 0.22, 0.75, 2.75, 0.14, 0.17); q.detail(0.08, () => { for (let k = 0; k < 9; k++) q.box(['#dfe2e4', '#c9ced2', '#e6e4de', '#8fae4c', '#d8d5ce'][(k * 3 + (s > 0 ? 1 : 0)) % 5], D + s * 1.32 - 0.18, D + s * 1.32 + 0.18, 0.82 + k * 0.21, 0.98 + k * 0.21, 0.17, 0.176); }); q.detail(0.1, () => { panel(q, t0, D + s * 1.25 - 0.24, D + s * 1.25 + 0.24, 3.45, 3.8, 0, 0.1, 0.07); panel(q, t0, D + s * 1.25 - 0.12, D + s * 1.25 + 0.12, 3.56, 3.7, 0, 0.1, 0.05); }); }
  q.run([[D - 1.75, 0], [D - 1.75, 0.14], [D + 1.75, 0.14], [D + 1.75, 0]], [[0, 3.1], [0.06, 3.13], [0.14, 3.26], [0.18, 3.38], [-0.1, 3.44]], t0);
  { const t = new Part(); wave(t, t0, 1.0, 4.35, 0.2, bowOf(0.28, 1), 0.12, 14); q.add(t, D, 0, 0); } q.detail(0.1, () => { for (const s of both) { q.limb(t0, [D + s * 1.0, 4.36, 0.06], [D + s * 1.0, 4.12, 0.06], 0.05, 0.05, 5); q.limb(t0, [D + s * 1.0, 4.12, 0.06], [D + s * 1.25, 3.84, 0.06], 0.05, 0.05, 5); } q.prism(t0, [[D - 0.24, 3.75], [D + 0.24, 3.75], [D + 0.38, 4.15], [D - 0.38, 4.15]], 0, 0.14); for (const x of [-0.26, -0.09, 0.09, 0.26]) q.ball(t0, [D + x, 4.18, 0.08], [0.06, 0.06, 0.06], 6); });
  number(q, D, 2.72, '7', '#2b2d30', -0.2);
  q.box('#17181a', c[1] - 1.95, c[1] + 1.95, 3.35, 4.45, 0, 0.12); panel(q, '#6a2622', c[1] - 1.95, c[1] + 1.95, 3.35, 4.45, 0.12, 0.05, 0.05); letters(q, GOLD, 'ANTIQUITÄTEN', c[1], 3.75, 0.36, 0.13, 3.2, 0.02);
});

export const north = { dorotheerGraben: grabenhotel, dorotheerFuenf: fuenf, dorotheerHawelka: hawelka, dorotheerSiebenLeft: siebenLeft, dorotheerSiebenRight: siebenRight };

