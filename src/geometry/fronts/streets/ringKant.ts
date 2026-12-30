import { caryatid } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import type { Hole } from './herrengassePieces';
import { cartouche } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { hood, voussoirs } from './ringHegel';
import { archway, col, DARK, field, gable, OAK, pil, PartOf, quoin, railing, scrolls, shell, swagged, terrace, trellis, WHITE } from './ringPieces';
import { eaves, even, house, type Side } from './viertelKit';

/** Kantgasse between Johannesgasse and Beethovenplatz with the ends of Fichtegasse and Pestalozzigasse, after photographs of Commons. */

/** cushion of stone that swells out between two heights */
const roll = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d: number, back = 0): void => { const n = 5, at = (k: number): [number, number] => { const a = (k / n) * Math.PI; return [(y0 + y1) / 2 - Math.cos(a) * (y1 - y0) * 0.5, back + Math.sin(a) ** 0.6 * d]; }; for (let k = 0; k < n; k++) { const [a, b] = [at(k), at(k + 1)]; q.quad(m, [x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]]); } for (const [x, s] of [[x0, -1], [x1, 1]] as const) for (let k = 0; k < n; k++) { const [a, b] = [at(k), at(k + 1)]; if (s < 0) q.quad(m, [x, a[0], back], [x, a[0], a[1]], [x, b[0], b[1]], [x, b[0], back]); else q.quad(m, [x, a[0], a[1]], [x, a[0], back], [x, b[0], back], [x, b[0], b[1]]); } };
/** stretches of a wall between openings */
const between = (L: number, gaps: Array<[number, number]>, draw: (a: number, b: number) => void): void => { let v = 0; for (const [x, w] of [...gaps].sort((a, b) => a[0] - b[0])) { if (x - w / 2 - v > 0.12) draw(v, x - w / 2); v = x + w / 2; } if (L - v > 0.12) draw(v, L); };
/** blocks with a raised cushion, course over course, the joints in bond */
const bosses = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, o: { w?: number; h?: number; d?: number } = {}): void => { const { w = 0.62, h = 0.46, d = 0.1 } = o, r = Math.max(1, Math.round((y1 - y0) / h)), u = (y1 - y0) / r; for (let i = 0; i < r; i++) { const n = Math.max(1, Math.round((x1 - x0) / w)), s = (x1 - x0) / n, cut = i % 2 && n > 1 ? [x0, ...Array.from({ length: n }, (_, k) => x0 + (k + 0.5) * s), x1] : Array.from({ length: n + 1 }, (_, k) => x0 + k * s); for (let k = 0; k + 1 < cut.length; k++) q.box(m, cut[k] + 0.03, cut[k + 1] - 0.03, y0 + i * u + 0.03, y0 + (i + 1) * u - 0.03, 0, d, true); } };

// ---------------------------------------------------------------- Fichtegasse 11 with Kantgasse 4: ashlar on bulging courses, slabs and gables on consoles, long and short blocks at the corners, brackets close together under the eaves

const G4: Mat = '#c9c6be', G4b: Mat = '#d1cec6', X17 = even(2.35, 24.35, 8), X7 = [1.5, 4.95, 8.05, 11.15, 14.4], TOP4 = 25.25;
const upper4 = (q: Part, L: number, xs: number[], o: { wide?: boolean; quoins: Array<[number, 1 | -1]> }): void => {
  const S = G4b, h = o.wide ? 1.35 : 1.0; for (const x of xs) {
    hood(q, S, G4, x, 9.95, 'slab', { half: h, h: 0.42, out: 0.46, relief: false }); q.box(S, x - h + 0.05, x + h - 0.05, 11.05, 11.2, 0, 0.12, true); q.detail(0.1, () => { field(q, S, x - h + 0.2, x + h - 0.2, 11.2, 11.62, 0.05, 0.04); stucco(q, S, x, 11.41, h * 0.62); }); q.box(S, x - h + 0.02, x + h - 0.02, 11.68, 11.86, 0, 0.24, true);
    hood(q, S, G4, x, 14.15, 'gable', { half: h, h: 0.52, out: 0.44, relief: false }); q.detail(0.1, () => { for (let v = -h + 0.12; v < h - 0.05; v += 0.13) q.box(S, x + v, x + v + 0.07, 14.7, 14.78, 0, 0.36); });
    q.box(S, x - h + 0.1, x + h - 0.1, 18.72, 18.85, 0, 0.16, true); q.box(S, x - h + 0.02, x + h - 0.02, 18.85, 19.0, 0, 0.3, true); q.box(S, x - 0.75, x + 0.75, 16.32, 16.45, 0, 0.14, true); q.box(S, x - 0.72, x + 0.72, 20.42, 20.52, 0, 0.12, true);
  }
  for (const [x, s] of o.quoins) for (const [a, b] of [[7.5, 15.55], [16.15, 19.75], [20.3, 22.9]]) quoin(q, S, x, a, b, s, { w: 0.92, h: 0.44, d: 0.09 });
  // brackets of the eaves, a scroll each
  const n = Math.round((L - 0.4) / 0.62), u = (L - 0.4) / n; for (let k = 0; k <= n; k++) bracket(q, S, 0.2 + k * u, 23.15, 24.3, 0, 0.74, 0.24); eaves(q, L, TOP4, 0.95, 0.4, -0.8, 'metal#767c7b');
};
const low4 = (q: Part, L: number, gaps: Array<[number, number]>, cellar: Array<[number, number]>, plain: Array<[number, number]> = []): void => {
  const S = G4b; between(L, cellar, (a, b) => { roll(q, G4, a, b, 1.12, 1.62, 0.17, 0.02); roll(q, G4, a, b, 1.62, 2.12, 0.17, 0.02); }); between(L, [...gaps, ...plain], (a, b) => { q.box(S, a, b, 2.12, 2.24, 0, 0.18, true); q.box(S, a, b, 2.24, 2.34, 0, 0.13, true); });
  // belt with ornament at the height of the imposts
  between(L, [...gaps, ...plain], (a, b) => { q.box(S, a, b, 4.42, 4.48, 0, 0.1, true); q.box(S, a, b, 4.48, 4.66, 0, 0.07); q.box(S, a, b, 4.66, 4.74, 0, 0.12, true); q.detail(0.07, () => { for (let v = a + 0.05; v < b - 0.08; v += 0.13) q.box(G4b, v, v + 0.07, 4.51, 4.63, 0.07, 0.095); }); });
};
const cellar4 = (x: number, w = 1.3): Hole => ({ x, w, lo: 0.12, hi: 1.98, as: 'slot', ring: 0 });
const panes4 = (q: Part, x: number, w = 1.3): void => q.pane({ x, w, lo: 0.12, hi: 1.98 }, -0.025, WHITE, w > 1.5 ? 3 : 2, 2, 0.07);
/** deep niche that is closed with a plain board, glass in its arch */
const niche4 = (q: Part, x: number, w: number, hi: number): void => { const p = new PartOf(q, -0.42); p.q.box('#c6c1b4', x - w / 2, x + w / 2, -0.6, hi - w / 2, -0.05, 0, true); p.q.box(G4b, x - w / 2, x + w / 2, hi - w / 2 - 0.04, hi - w / 2 + 0.06, 0, 0.06, true); p.q.pane({ x, w, lo: hi - w / 2 + 0.04, hi, arch: true }, -0.02, WHITE, 2, 0, 0.06); p.done(); };
export const Fi11 = house({
  key: 'fi11', house: 'context-439', photos: ['commons:Fichtegasse 12.JPG', 'commons:Wien 01 Fichtegasse a.jpg', 'commons:Wien 01 Kantgasse b.jpg'], top: TOP4, foot: 6.3, wall: G4, trim: G4b, rough: G4, base: G4, sashes: WHITE, ground: { course: 0.42, len: 1.45, deep: 0.05, from: 2.36, to: 6.1, foot: [1.05, 0.2, '#c3c0b8'] },
  sides: [
    { edges: [7, 8, 9, 10, 11, 12, 13, 14], L: 16.76, x: X7, fore: [[0, 3.0, 0.12]], holes: [{ x: X7[0], w: 1.75, lo: -1, hi: 4.75, as: 'door', m: 'sash#3d3029', light: 'glass', ring: 0, deep: 0.55 }, ...X7.slice(1).map((x): Hole => ({ x, w: 1.55, lo: -1, hi: 5.35, arch: true, as: 'none', open: true, ring: 0 }))], draw: (q, L) => {
      upper4(q, L, X7, { quoins: [[0.02, 1], [L - 0.95, 1]] }); low4(q, L, X7.map((x, i) => [x, i ? 1.55 : 3.0]), X7.map((x, i) => [x, i ? 1.55 : 3.0])); for (const x of X7.slice(1)) { archway(q, G4b, x, 1.55, 5.35, { rim: 0.24, d: 0.12, key: 0 }); niche4(q, x, 1.55, 5.35); }
      const e = new PartOf(q, 0.12), p = e.q, x = X7[0]; for (const s of [-1, 1]) { pil(p, G4b, x + s * 1.16, 0.5, 1.1, 5.35, 0.14, {}); p.box(G4b, x + s * 1.16 - 0.32, x + s * 1.16 + 0.32, -0.6, 1.1, 0, 0.24, true); } p.box(G4b, x - 1.5, x + 1.5, 5.35, 5.62, 0, 0.2, true); p.box(G4b, x - 1.45, x + 1.45, 5.62, 5.95, 0, 0.14); p.box(G4b, x - 1.55, x + 1.55, 5.95, 6.1, 0, 0.3, true); field(p, G4b, x - 1.0, x + 1.0, 4.88, 5.25, 0.05, 0.05); e.done();
      q.box('#e7e6e2', X7[2] + 0.98, X7[2] + 1.42, 2.7, 3.2, 0, 0.05, true); } },
    { edges: [15, 16], L: 7.03, x: [3.3], rows: { 1: { w: 1.75 }, 2: { w: 1.75 }, 3: { w: 1.45 }, 4: { w: 1.45 } }, holes: [{ x: 3.3, w: 2.1, lo: 2.5, hi: 5.35, as: 'sash', m: WHITE, ring: 0.1, cols: 3, rows: 3 }, cellar4(3.3, 2.0)], draw: (q, L) => {
      upper4(q, L, [3.3], { wide: true, quoins: [[0.02, 1], [L, -1]] }); low4(q, L, [[3.3, 3.3]], [[3.3, 3.3]]); for (const s of [-1, 1]) { pil(q, G4b, 3.3 + s * 1.36, 0.44, 2.3, 5.75, 0.16, {}); q.box(G4b, 3.3 + s * 1.36 - 0.3, 3.3 + s * 1.36 + 0.3, 0.6, 2.24, 0, 0.2, true); } panes4(q, 3.3, 2.0); q.box(G4b, 1.55, 5.05, 5.75, 5.9, 0, 0.26, true); q.box(G4b, 2.25, 4.35, 2.36, 2.5, 0, 0.24, true); field(q, G4b, 2.3, 4.3, 2.02, 2.3, 0.04, 0.05); q.box(G4b, 2.25, 4.35, 4.44, 4.66, -0.2, -0.1, true); q.detail(0.07, () => { for (let v = 2.3; v < 4.3; v += 0.13) q.box(G4b, v, v + 0.07, 4.49, 4.62, -0.1, -0.075); }); } },
    { edges: [17], L: 26.35, x: X17, holes: [...X17.map((x): Hole => ({ x, w: 1.35, lo: 2.5, hi: 5.35, arch: true, as: 'sash', m: WHITE, ring: 0, cols: 2, rows: 2, sill: true })), ...X17.map((x) => cellar4(x))], draw: (q, L) => { upper4(q, L, X17, { quoins: [[0, 1], [L, -1]] }); low4(q, L, X17.map((x) => [x, 1.35]), X17.map((x) => [x, 1.55])); for (const x of X17) { archway(q, G4b, x, 1.35, 5.35, { rim: 0.25, d: 0.13, key: 0 }); panes4(q, x); q.box(G4b, x - 0.67, x + 0.67, 4.44, 4.66, -0.2, -0.1, true); field(q, G4b, x - 0.6, x + 0.6, 2.06, 2.4, 0.04, 0.05); } } },
  ],
  rows: plainRow([[6.3, 11.0, 7.35, 9.95], [11.0, 15.9, 11.9, 14.15], [15.9, 20.0, 16.5, 18.55], [20.0, 25.25, 20.55, 22.05]], { w: 1.3, frame: 0.18, sash: [2, 2], sill: false }, [{}, {}, {}, { w: 1.25, frame: 0.12 }]),
  members: [{ is: 'cornice', y: [6.1, 6.95], d: 0.42, under: 'teeth' }, { is: 'belt', y: [7.1, 7.25], d: 0.1 }, { is: 'cornice', y: [15.6, 16.05], d: 0.3, under: 'none' }, { is: 'belt', y: [19.8, 20.0], d: 0.14 }, { is: 'belt', y: [20.1, 20.25], d: 0.1 }, { is: 'belt', y: [22.95, 23.12], d: 0.12 }, { is: 'cornice', y: [24.3, 25.25], d: 1.05, under: 'none' }],
});

// ---------------------------------------------------------------- Kantgasse 2 and its corner on Johannesgasse: white; arches under carved keystones, blocks with cushions, two balconies on great scrolls at the corner, a storey more over the eaves there

const W2: Mat = '#d0cec8', W2b: Mat = '#d8d6d0', A7 = even(1.35, 17.5, 7), GREEN: Mat = 'iron#3f6354';
const span2 = (q: Part, L: number, xs: number[], pilasters: number[], first = true): void => {
  const S = W2b; for (const [i, x] of xs.entries()) {
    // windows between blocks, a keystone over each
    if (first) { for (const s of [-1, 1]) for (let y = 7.35; y < 9.5; y += 0.42) q.box(S, x + s * 0.92 - 0.12, x + s * 0.92 + 0.12, y, y + 0.27, 0, 0.13, true); q.prism(S, [[x - 0.14, 9.7], [x + 0.14, 9.7], [x + 0.2, 10.3], [x - 0.2, 10.3]], 0, 0.24); q.box(S, x - 0.95, x + 0.95, 9.92, 10.06, 0, 0.16, true); }
    q.box(S, x - 0.82, x + 0.82, 11.35, 11.5, 0, 0.16, true); field(q, S, x - 0.62, x + 0.62, 10.98, 11.3, 0.05, 0.05); q.box(S, x - 0.85, x + 0.85, 14.32, 14.42, 0, 0.14, true); q.detail(0.1, () => stucco(q, S, x, 14.62, 0.55));
    hood(q, S, W2, x, 18.35, 'gable', { half: 0.98, h: 0.46, out: 0.46, relief: true }); for (const s of [-1, 1]) q.box(S, x + s * 0.84 - 0.1, x + s * 0.84 + 0.1, 16.45, 18.4, 0, 0.1, true); q.balustrade(S, x - 0.62, x + 0.62, 15.95, 0.42, 0.05, 0.2, 0.16);
    hood(q, S, W2, x, 22.35, 'slab', { half: 0.88, h: 0.28, out: 0.32, relief: false }); q.box(S, x - 0.82, x + 0.82, 20.3, 20.45, 0, 0.16, true);
  }
  for (const x of pilasters) { pil(q, S, x, 0.42, 11.05, 14.95, 0.16, { leafy: true }); q.box(S, x - 0.27, x + 0.27, 10.62, 11.05, 0, 0.2, true); q.detail(0.1, () => stucco(q, S, x, 24.0, 0.42)); }
  for (let k = 0, n = Math.round((L - 0.3) / 0.85); k <= n; k++) bracket(q, S, 0.15 + (k * (L - 0.3)) / n, 24.55, 25.35, 0, 0.62, 0.22);
};
const show2 = (x: number, w: number, hi: number): Hole => ({ x, w, lo: 0.75, hi, arch: true, as: 'shop', kind: 'generic', m: 'metal#c9cac6', ring: 0 });
/** great arch at the corner under the balconies: wedges as long as a man, carved scrolls, balusters below and green iron above */
const corner2 = (q: Part, c: number, half: number, gaps: number): void => {
  const S = W2b, w = 2.9, hi = 5.1; for (let k = 0; k < 11; k++) if (k !== 5) { const a = (Math.PI * k) / 11 + 0.03, b = (Math.PI * (k + 1)) / 11 - 0.03, r = w / 2 + 0.12, e = w / 2 + 0.95, y = hi - w / 2; q.prism(S, [[c + Math.cos(a) * r, y + Math.sin(a) * r], [c + Math.cos(a) * e, y + Math.sin(a) * e], [c + Math.cos(b) * e, y + Math.sin(b) * e], [c + Math.cos(b) * r, y + Math.sin(b) * r]], 0, 0.1); } archway(q, S, c, w, hi, { rim: 0.14, d: 0.14, key: 0 });
  for (const s of [-1, 1]) { const a = c + s * (w / 2 + 0.02), b = c + s * half, [l, r] = [Math.min(a, b), Math.max(a, b)]; bosses(q, S, l, r, 1.35, 3.3, { w: 0.55, h: 0.49, d: 0.13 }); q.box(S, l, r, 0.55, 1.32, 0, 0.16, true); q.box(S, l - 0.03, r + 0.03, 1.2, 1.35, 0, 0.22, true); q.box(S, l - 0.04, r + 0.04, 3.32, 3.5, 0, 0.18, true); q.box(S, l - 0.07, r + 0.07, 3.5, 3.64, 0, 0.26, true); }
  // lower balcony
  for (const x of [c - half * 0.72, c, c + half * 0.72]) { bracket(q, S, x, 5.35, 6.3, 0, 1.1, 0.44); q.detail(0.08, () => { for (const s of [-1, 1]) q.arc(S, x + s * 0.235, 5.98, 0.03, 0.17, 0.55, 0.95, 0, Math.PI * 2, 10); }); bracket(q, S, x, 9.55, 10.5, 0, 1.0, 0.42); }
  const l = c - half * 0.86, r = c + half * 0.86; q.box(S, l, r, 6.3, 6.5, 0, 1.2, true); q.box(S, l - 0.1, r + 0.1, 6.5, 6.66, 0, 1.32, true); railing(q, S, l, r, 6.66, 1.24, 0.92); for (let k = 1; k <= gaps; k++) { const x = l + ((r - l) * k) / (gaps + 1); q.box(S, x - 0.17, x + 0.17, 6.66, 7.62, 0.95, 1.28, true); }
  // upper balcony: posts of stone, panels of iron
  q.box(S, l, r, 10.5, 10.72, 0, 1.12, true); q.box(S, l - 0.1, r + 0.1, 10.72, 10.88, 0, 1.24, true); q.detail(0.1, () => { for (let v = l + 0.1; v < r; v += 0.2) q.box(S, v, v + 0.1, 10.38, 10.5, 0, 0.5); }); const posts = [l + 0.16, ...Array.from({ length: gaps }, (_, k) => l + ((r - l) * (k + 1)) / (gaps + 1)), r - 0.16];
  for (const x of posts) { q.box(S, x - 0.16, x + 0.16, 10.88, 11.8, 0.82, 1.14, true); q.box(S, x - 0.21, x + 0.21, 11.8, 11.92, 0.77, 1.19, true); } for (let k = 0; k + 1 < posts.length; k++) trellis(q, posts[k] + 0.16, posts[k + 1] - 0.16, 10.88, 0.88, 0.98, GREEN); for (const x of [l + 0.16, r - 0.16]) q.on([x, 0], [x, 0.82], (p, len) => trellis(p, 0, len, 10.88, 0.88, 0, GREEN));
};
/** what the corner has over its balconies: an arched window between columns, gables, and a storey over the eaves of the house */
const crown2 = (q: Part, L: number, c: number, xs: number[], half: number): void => {
  const S = W2b; for (const s of [-1, 1]) { col(q, S, c + s * 1.32, 0.26, 10.9, 14.0, 0.17, { leafy: true, block: 0.9 }); pil(q, S, c + s * (half - 0.32), 0.52, 10.9, 14.95, 0.2, { leafy: true, flutes: true }); pil(q, S, c + s * (half - 0.32), 0.5, 15.9, 19.4, 0.14, { leafy: true }); pil(q, S, c + s * (half - 0.32), 0.5, 20.2, 24.2, 0.12, {}); pil(q, S, c + s * (half - 0.32), 0.46, 26.9, 29.7, 0.14, {}); }
  q.box(S, c - 1.62, c + 1.62, 14.0, 14.2, 0, 0.46, true); q.arc(S, c, 14.2, 0.86, 1.08, 0, 0.34, 0, Math.PI, 14); cartouche(q, S, c, 15.0, 0.8, 0.12);
  for (const x of xs) { hood(q, S, W2, x, 18.35, 'gable', { half: 1.0, h: 0.46, out: 0.46 }); hood(q, S, W2, x, 22.35, 'slab', { half: 0.88, h: 0.28, out: 0.32, relief: false }); q.box(S, x - 0.82, x + 0.82, 16.22, 16.4, 0, 0.18, true); q.box(S, x - 0.82, x + 0.82, 20.3, 20.45, 0, 0.16, true); archway(q, S, x, 1.15, 29.4, { rim: 0.18, d: 0.12, key: 0.24, impost: 0.22 }); }
  for (let k = 0, n = Math.max(1, Math.round((L - 0.3) / 0.8)); k <= n; k++) bracket(q, S, 0.15 + (k * (L - 0.3)) / n, 24.55, 25.35, 0, 0.62, 0.22); gable(q, S, W2, c, 30.85, Math.min(1.9, half - 0.3), 0.75, 0.3);
};
const rows2 = plainRow([[6.2, 10.7, 7.2, 9.65], [10.7, 15.75, 11.5, 14.2], [15.75, 19.95, 16.45, 18.35], [19.95, 26.35, 20.5, 22.35]], { w: 1.2, frame: 0.16, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.46, len: 1.5, deep: 0.04 }, {}, {}, {}]);
const look2 = { photos: ['commons:Wien 01 Kantgasse b.jpg', 'commons:Fichtegasse 12.JPG'], foot: 6.2, wall: W2, trim: W2b, rough: W2, base: W2, sashes: WHITE, ground: { course: 0.46, len: 1.6, deep: 0.05, from: 0.75, to: 5.6, foot: [0.75, 0.12, '#c6c3bb'] as [number, number, Mat] } };
const mem2 = [{ is: 'cornice' as const, y: [5.65, 6.62] as [number, number], d: 0.62, under: 'none' as const }, { is: 'cornice' as const, y: [10.35, 10.75] as [number, number], d: 0.36, under: 'none' as const }, { is: 'cornice' as const, y: [14.95, 15.8] as [number, number], d: 0.42, under: 'teeth' as const }, { is: 'belt' as const, y: [19.75, 19.98] as [number, number], d: 0.18 }, { is: 'cornice' as const, y: [25.35, 26.35] as [number, number], d: 0.95, under: 'none' as const }];
export const Ka2 = house({
  ...look2, key: 'ka2', house: 'context-2424', top: 26.35, rows: rows2, members: mem2,
  sides: [{ edges: [10], L: 20.13, x: A7, holes: A7.map((x) => show2(x, 1.65, 4.85)), draw: (q, L) => {
    const S = W2b, g = [0.25, ...A7.slice(1).map((x, i) => (x + A7[i]) / 2)]; span2(q, L, A7, [0.22, ...g.slice(1), A7[6] + 1.32]); for (const x of A7) { voussoirs(q, S, x, 1.65, 4.85, { n: 9, long: 0.5, d: 0.09 }); mask(q, S, x, 4.98, 0.18, 0.4); bracket(q, S, x, 5.0, 5.62, 0, 0.42, 0.3); q.box('#c4c1b9', x - 0.82, x + 0.82, -0.6, 0.74, -0.2, -0.08, true); q.detail(0.08, () => { for (let y = 0.2; y < 0.55; y += 0.09) q.box('metal#8f918d', x - 0.4, x + 0.4, y, y + 0.045, -0.08, -0.05); }); }
    for (const x of [...g, A7[6] + 1.32]) { q.box(S, x - 0.3, x + 0.3, 0.75, 1.5, 0, 0.18, true); q.box(S, x - 0.22, x + 0.22, 1.5, 3.55, 0, 0.12); field(q, S, x - 0.17, x + 0.17, 1.7, 3.35, 0.15, 0.04); q.box(S, x - 0.32, x + 0.32, 3.55, 3.72, 0, 0.2, true); q.box(S, x - 0.38, x + 0.38, 3.72, 3.84, 0, 0.26, true); }
    bosses(q, S, L - 1.15, L, 0.8, 5.5, { w: 0.55, h: 0.47, d: 0.12 }); quoin(q, S, L, 6.85, 10.2, -1, { w: 1.0, h: 0.42, d: 0.12 }); quoin(q, S, L, 15.9, 19.6, -1, { w: 0.7, h: 0.42, d: 0.08 }); quoin(q, S, L, 20.1, 24.3, -1, { w: 0.7, h: 0.42, d: 0.08 }); eaves(q, L, 26.35, 0.9, 0.4, -0.8, 'metal#7b807f');
  } }],
});

export const Jo20 = house({
  ...look2, key: 'kj20', house: 'context-2423', top: 30.9,
  sides: [
    { edges: [2], L: 7.05, x: [2.25, 4.75], holes: [show2(3.5, 2.9, 5.1)], rows: { 1: { bays: { 0: null } }, 2: { at: [0.496], arch: true, w: 1.7, hi: 14.95, lo: 11.0 }, 5: { at: [0.355, 0.674] } }, draw: (q, L) => { corner2(q, 3.5, 3.45, 2); crown2(q, L, 3.5, [2.25, 4.75], 3.5); q.box(W2b, 1.55, 2.95, 7.0, 9.85, 0, 0.05); field(q, W2b, 1.6, 2.9, 7.05, 9.8, 0.08, 0.08); quoin(q, W2b, 0, 6.8, 9.6, 1, { w: 0.8, h: 0.42, d: 0.1 }); quoin(q, W2b, 4.75 + 0.85, 7.2, 9.6, 1, { w: 0.6, h: 0.42, d: 0.1 }); } },
    // round pier at the corner
    { edges: [3], L: 0.72, x: [], draw: (q, L) => { const S = W2b; for (let y = 0.6; y < 10.2; y += 0.47) if (y < 5.4 || y > 6.7) q.lathe(S, [[0.44, y], [0.5, y + 0.04], [0.5, y + 0.4], [0.44, y + 0.44]], L / 2, -0.12, 16); q.lathe(S, [[0.4, -0.6], [0.44, 24.4]], L / 2, -0.12, 16); q.lathe(S, [[0.56, -0.6], [0.56, 0.6]], L / 2, -0.12, 16); for (const [y, r] of [[10.9, 0.55], [15.2, 0.6], [19.8, 0.52]] as const) q.lathe(S, [[0.42, y - 0.2], [r, y], [r, y + 0.2], [0.42, y + 0.25]], L / 2, -0.12, 16); q.box(S, 0, L, 24.4, 25.4, 0, 0.3, true); } },
    { edges: [4], L: 5.05, x: [2.5], holes: [show2(2.5, 2.9, 5.1)], rows: { 2: { arch: true, w: 1.7, hi: 14.95, lo: 11.0 } }, draw: (q, L) => { corner2(q, 2.5, 2.5, 1); crown2(q, L, 2.5, [2.5], 2.5); quoin(q, W2b, 0, 7.2, 9.6, 1, { w: 0.8, h: 0.42, d: 0.1 }); quoin(q, W2b, L, 7.2, 9.6, -1, { w: 0.8, h: 0.42, d: 0.1 }); } },
    { edges: [5], L: 2.39, x: [], draw: (q, L) => { const S = W2b; bosses(q, S, 0, L, 0.8, 5.5, { w: 0.6, h: 0.47, d: 0.12 }); quoin(q, S, L, 6.85, 14.6, -1, { w: 0.8, h: 0.42, d: 0.1 }); quoin(q, S, L, 15.9, 24.3, -1, { w: 0.7, h: 0.42, d: 0.08 }); } },
  ],
  rows: [...rows2.map((r, i) => (i === 3 ? { ...r, y: [19.95, 26.4] as [number, number] } : r)), ...plainRow([[26.4, 30.9, 27.2, 29.4]], { w: 1.15, arch: true, frame: 0, sash: [2, 2], sill: false })],
  members: [...mem2, { is: 'cornice', y: [26.4, 26.9], d: 0.16, under: 'none' }, { is: 'cornice', y: [30.05, 30.9], d: 0.62, under: 'teeth' }],
});


// ---------------------------------------------------------------- Kantgasse 1: pilasters in banded ashlar on a high foot through two storeys, giants beside the door, a balcony with flagpoles; the front on Johannesgasse goes on in the same way

const V1: Mat = '#d2cfc6', V1b: Mat = '#dad7cf', FOOT1: Mat = '#c3bfb6';
/** pilaster in courses that swell a little, over the ground floor and the storey above it */
const banded = (q: Part, x: number, w: number, y0: number, y1: number, d: number): void => { const n = Math.round((y1 - y0) / 0.5), u = (y1 - y0) / n; for (let k = 0; k < n; k++) q.box(V1b, x - w / 2, x + w / 2, y0 + k * u + 0.025, y0 + (k + 1) * u - 0.025, 0, d, true); q.box(V1b, x - w / 2 + 0.03, x + w / 2 - 0.03, y0, y1, 0, d - 0.05); q.box(V1b, x - w / 2 - 0.08, x + w / 2 + 0.08, y0, y0 + 0.18, 0, d + 0.09, true); q.box(V1b, x - w / 2 - 0.08, x + w / 2 + 0.08, y1, y1 + 0.2, 0, d + 0.09, true); };
const front1 = (q: Part, L: number, xs: number[], piers: number[], skip: number[] = []): void => {
  const S = V1b; for (const [i, x] of xs.entries()) {
    if (!skip.includes(i)) { q.box(S, x - 0.95, x + 0.95, 5.32, 5.5, 0, 0.2, true); field(q, S, x - 0.62, x + 0.62, 5.62, 6.12, 0.06, 0.06); q.box(S, x - 0.88, x + 0.88, 6.2, 6.34, 0, 0.16, true); }
    q.detail(0.1, () => { stucco(q, S, x, 9.28, 0.62); }); hood(q, S, V1, x, 13.75, i % 2 ? 'bow' : 'gable', { half: 1.05, h: 0.5, out: 0.48 }); for (const s of [-1, 1]) pil(q, S, x + s * 0.88, 0.24, 11.25, 13.8, 0.12, { leafy: true }); q.balustrade(S, x - 0.66, x + 0.66, 10.72, 0.48, 0.06, 0.2, 0.17);
    hood(q, S, V1, x, 18.35, 'slab', { half: 0.95, h: 0.36, out: 0.36, relief: false }); q.box(S, x - 0.85, x + 0.85, 16.35, 16.5, 0, 0.18, true); q.box(S, x - 0.78, x + 0.78, 20.42, 20.55, 0, 0.14, true); q.prism(S, [[x - 0.12, 22.1], [x + 0.12, 22.1], [x + 0.17, 22.55], [x - 0.17, 22.55]], 0, 0.16);
  }
  for (const x of piers) { q.box(S, x - 0.5, x + 0.5, 0.35, 2.15, 0, 0.24, true); field(q, S, x - 0.34, x + 0.34, 0.6, 1.95, 0.28, 0.06); q.detail(0.1, () => stucco(q, S, x, 1.28, 0.34)); banded(q, x, 0.76, 2.36, 8.75, 0.2); pil(q, S, x, 0.55, 10.75, 15.0, 0.13, { leafy: true }); pil(q, S, x, 0.5, 16.2, 19.4, 0.1, {}); q.detail(0.1, () => { q.arc(S, x, 21.4, 0.16, 0.28, 0, 0.09, 0, Math.PI * 2, 12); swagged(q, S, x, 0.7, 20.95, 0.22, 0.05); }); }
  between(L, skip.map((i): [number, number] => [xs[i], 3.0]), (a, b) => { q.box(S, a, b, 2.14, 2.24, 0, 0.3, true); q.box('metal#8d979b', a, b, 2.24, 2.3, 0, 0.34, true); }); q.detail(0.1, () => scrolls(q, S, 0.2, L - 0.2, 9.28, 0.24)); for (let k = 0, n = Math.max(1, Math.round((L - 0.3) / 0.72)); k <= n; k++) bracket(q, S, 0.15 + (k * (L - 0.3)) / n, 23.0, 23.6, 0, 0.55, 0.2); eaves(q, L, 24.45, 0.8, 0.5, -0.8, 'metal#767c7b');
};
const win1 = (xs: number[]): Hole[] => xs.flatMap((x): Hole[] => [{ x, w: 1.25, lo: 2.65, hi: 5.15, as: 'sash', m: WHITE, ring: 0.14, cols: 2, rows: 2 }, { x, w: 0.95, lo: 0.75, hi: 1.55, as: 'slot', m: DARK, ring: 0.05, bars: true }]);
/** door under a barrel of sheet metal that two giants carry */
const portal1 = (q: Part, x: number): void => {
  const S = V1b; for (const s of [-1, 1]) { q.box(FOOT1, x + s * 1.5 - 0.38, x + s * 1.5 + 0.38, -0.6, 2.2, 0, 0.95, true); q.box(S, x + s * 1.5 - 0.44, x + s * 1.5 + 0.44, 2.05, 2.25, 0, 1.02, true); caryatid(q, '#c9c4b8', x + s * 1.5, 2.25, 0.55, 2.35, 0, s as 1 | -1); q.box(S, x + s * 1.5 - 0.4, x + s * 1.5 + 0.4, 4.6, 4.95, 0, 1.0, true); q.box(S, x + s * 1.5 - 0.5, x + s * 1.5 + 0.5, 4.95, 5.12, 0, 1.14, true); banded(q, x + s * 1.5, 0.7, 2.36, 4.5, 0.12); }
  shell(q, S, x, 5.12, 2.05, 1.05, 1.16, 0.2); shell(q, 'metal#8d979b', x, 5.32, 2.08, 1.07, 1.2, 0.04); q.arc(S, x, 5.12, 0.62, 0.85, 0, 0.2, 0, Math.PI, 14); cartouche(q, S, x, 5.35, 0.95, 0.12); archway(q, S, x, 1.9, 4.85, { rim: 0.24, d: 0.14, key: 0.3, impost: 0.2 });
  // balcony with three poles
  terrace(q, S, x - 2.7, x + 2.7, 10.05, 1.15, [x - 2.4, x - 0.85, x + 0.85, x + 2.4], { drop: 0.95, w: 0.36, h: 0.88 }); for (const v of [-1.7, 0, 1.7]) { q.limb('metal#b9bab6', [x + v, 10.6, 1.05], [x + v, 13.9, 2.5], 0.035, 0.022, 6); q.ball('metal#c9b475', [x + v, 13.95, 2.52], 0.07, 6); }
};
const X3 = [1.25, 4.65, 8.05], low1 = { course: 0.46, len: 1.3, deep: 0.05, from: 2.4, to: 9.0, foot: [2.15, 0.1, FOOT1] as [number, number, Mat] };
export const Ka1 = house({
  key: 'ka1', house: 'context-2455', photos: ['commons:Wien 01 Kantgasse b.jpg'], top: 24.45, foot: 6.2, wall: V1, trim: V1b, rough: V1, base: V1, sashes: WHITE, ground: low1,
  sides: [
    { edges: [20], L: 4.89, x: [2.45], holes: win1([2.45]), draw: (q, L) => front1(q, L, [2.45], [0.6, L - 0.6]) }, { edges: [21], L: 0.98, x: [] },
    { edges: [22], L: 7.43, x: [2.0, 5.4], holes: win1([2.0, 5.4]), rise: [[0, 24.45, 4.35, 28.85], [4.35, 28.85, 7.43, 25.2]], draw: (q, L) => { front1(q, L, [2.0, 5.4], [3.7]); q.pane({ x: 4.2, w: 1.1, lo: 25.4, hi: 27.0 }, 0.05, WHITE, 2, 2, 0.07); archway(q, V1b, 4.2, 1.1, 27.4, { rim: 0.2, d: 0.14, key: 0.2 }); } }, { edges: [23], L: 0.29, x: [] }, { edges: [24], L: 1.25, x: [] }, { edges: [25], L: 1.02, x: [] },
    { edges: [26], L: 5.02, x: [2.5], holes: win1([2.5]), draw: (q, L) => front1(q, L, [2.5], [0.6, L - 0.6]) }, { edges: [27], L: 0.56, x: [] }, { edges: [28], L: 1.3, x: [] }, { edges: [0], L: 0.6, x: [] },
    { edges: [1], L: 3.9, x: [1.95], holes: win1([1.95]), draw: (q, L) => front1(q, L, [1.95], [0.55, L - 0.55]) }, { edges: [2], L: 0.57, x: [] },
    { edges: [3], L: 9.29, x: X3, rows: { 1: { bays: { 1: null } } }, holes: [...win1([X3[0], X3[2]]), { x: X3[1], w: 1.9, lo: -1, hi: 4.85, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.6 }], draw: (q, L) => { front1(q, L, X3, [2.55, 6.75], [1]); portal1(q, X3[1]); } }, { edges: [4], L: 0.25, x: [] },
    { edges: [5], L: 3.21, x: [1.6], holes: win1([1.6]), draw: (q, L) => front1(q, L, [1.6], [0.45]) }, { edges: [6], L: 0.25, x: [] }, { edges: [7], L: 3.12, x: [1.55], holes: win1([1.55]), draw: (q, L) => front1(q, L, [1.55], [0.45, L - 0.45]) }, { edges: [8], L: 0.27, x: [] },
    { edges: [9], L: 5.99, x: [1.5, 4.5], holes: win1([1.5, 4.5]), draw: (q, L) => front1(q, L, [1.5, 4.5], [3.0, L - 0.5]) },
  ],
  rows: plainRow([[6.2, 10.2, 6.55, 8.6], [10.2, 15.5, 11.25, 13.75], [15.5, 19.7, 16.5, 18.35], [19.7, 24.45, 20.55, 22.05]], { w: 1.25, frame: 0.15, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.46, len: 1.3, deep: 0.05, w: 1.2, frame: 0.12 }, {}, {}, {}]),
  members: [{ is: 'cornice', y: [8.95, 9.1], d: 0.2, under: 'none' }, { is: 'cornice', y: [9.6, 10.08], d: 0.5, under: 'teeth' }, { is: 'cornice', y: [15.05, 15.65], d: 0.36, under: 'teeth' }, { is: 'belt', y: [19.55, 19.8], d: 0.2 }, { is: 'belt', y: [22.7, 22.88], d: 0.12 }, { is: 'cornice', y: [23.6, 24.45], d: 0.9, under: 'none' }],
});

// ---------------------------------------------------------------- Pestalozzigasse 4: cream; tendrils between the windows of the ground floor, a storey of ochre blocks between strips, smooth storeys with yellow frames

const M4: Mat = '#d3d0c2', M4b: Mat = '#cfbf90', OCH: Mat = '#b9a472', X4 = even(1.35, 24.4, 10), WOOD4: Mat = 'sash#6a4429', RAIL4: Mat = 'iron#a9b0ae';
const pendant = (q: Part, x: number): void => q.detail(0.08, () => { const S = M4b; for (const s of [-1, 1]) { q.arc(S, x + s * 0.16, 3.92, 0.13, 0.18, 0, 0.05, s > 0 ? -0.6 : 1.2, s > 0 ? 3.9 : 5.7, 12); q.limb(S, [x + s * 0.12, 3.75, 0.025], [x, 3.38, 0.025], 0.022, 0.022, 4); } q.arc(S, x, 3.55, 0.09, 0.14, 0, 0.05, 0, Math.PI * 2, 12); q.ball(S, [x, 3.55, 0.03], [0.06, 0.06, 0.035], 6); for (const [y, r] of [[3.2, 0.1], [2.98, 0.075], [2.8, 0.06]] as const) q.arc(S, x, y, r * 0.55, r, 0, 0.045, 0, Math.PI * 2, 10); q.box(S, x - 0.012, x + 0.012, 1.5, 2.74, 0, 0.03); });
export const Pe4 = house({
  key: 'pe4', house: 'context-429', photos: ['commons:Pestalozzigasse4.JPG', 'commons:Wien 01 Pestalozzigasse a.jpg'], top: 24.65, foot: 4.75, wall: M4, trim: M4b, rough: M4, base: M4, sashes: WHITE, ground: { course: 0, foot: [0.65, 0.08, '#b9b3a2'] },
  sides: [{ edges: [5], L: 25.77, x: X4, holes: X4.map((x, i): Hole => (i === 4 ? { x, w: 1.75, lo: -1, hi: 3.15, as: 'door', m: WOOD4, light: 'glass', ring: 0, deep: 0.75 } : { x, w: i % 2 ? 1.5 : 1.0, lo: 0.75, hi: 2.75, as: 'sash', m: WOOD4, ring: 0, cols: i % 2 ? 3 : 2, rows: 2, deep: 0.4 })), draw: (q, L) => {
    const S = M4b; for (const [i, x] of X4.entries()) { const w = i % 2 ? 1.5 : 1.0;
      if (i !== 4) { // jambs with teeth like a saw
        for (const s of [-1, 1]) for (let y = 0.75; y < 2.7; y += 0.24) q.prism(S, s < 0 ? [[x - w / 2 - 0.16, y], [x - w / 2, y], [x - w / 2, y + 0.2], [x - w / 2 - 0.06, y + 0.2]] : [[x + w / 2, y], [x + w / 2 + 0.16, y], [x + w / 2 + 0.06, y + 0.2], [x + w / 2, y + 0.2]], 0, 0.06); q.box(S, x - w / 2 - 0.12, x + w / 2 + 0.12, 2.75, 2.92, 0, 0.07, true); q.box(S, x - w / 2 - 0.1, x + w / 2 + 0.1, 0.62, 0.75, 0, 0.14, true); }
      const n = X4[i + 1]; if (n) { pendant(q, (x + n) / 2); q.detail(0.08, () => { if (i !== 3 && i !== 4) for (const y of [3.42, 3.62]) q.box(S, x - 0.75, x + 0.75, y, y + 0.03, 0, 0.03); }); }
      // blocks and strips of the first floor
      if (n) { const c = (x + n) / 2; bosses(q, OCH, c - 0.42, c + 0.42, 5.6, 8.75, { w: 0.84, h: 0.4, d: 0.09 }); for (const s of [-1, 1]) q.box(M4, c + s * 0.56 - 0.12, c + s * 0.56 + 0.12, 5.55, 8.8, 0, 0.13, true); }
      q.box(S, x - 0.62, x + 0.62, 5.3, 5.5, 0, 0.12, true); trellis4(q, x, 5.85, 1.2); trellis4(q, x, 10.75, 1.2); trellis4(q, x, 14.35, 1.2); trellis4(q, x, 17.8, 1.15); trellis4(q, x, 21.15, 1.1);
      q.box(S, x - 0.85, x + 0.85, 13.25, 13.62, 0, 0.09, true); q.box(S, x - 0.93, x + 0.93, 13.62, 13.72, 0, 0.16, true); q.box(S, x - 0.82, x + 0.82, 10.6, 10.72, 0, 0.1, true);
      if (n) { const c = (x + n) / 2; q.detail(0.08, () => { q.box(S, c - 0.012, c + 0.012, 18.6 + (i % 2) * 0.9, 23.5, 0, 0.03); for (const s of [-1, 1]) { q.arc(S, c + s * 0.12, 23.75, 0.08, 0.12, 0, 0.04, 0, Math.PI * 2, 10); q.box(S, c + s * 0.2 - 0.01, c + s * 0.2 + 0.01, 21.4, 23.7, 0, 0.03); } q.arc(S, c, 23.45, 0.07, 0.11, 0, 0.04, 0, Math.PI * 2, 10); }); }
    }
    for (const [x, s] of [[0, 1], [L, -1]] as const) { q.box(M4, Math.min(x, x + s * 0.3), Math.max(x, x + s * 0.3), 5.55, 8.8, 0, 0.13, true); }
    for (let k = 0, n = Math.round(L / 0.86); k < n; k++) { const x = ((k + 0.5) * L) / n; bracket(q, OCH, x, 9.05, 9.55, 0, 0.3, 0.26); q.detail(0.08, () => { for (const s of [-1, 0, 1]) q.box(M4b, x + s * 0.08 - 0.015, x + s * 0.08 + 0.015, 9.1, 9.5, 0.28, 0.31); }); if (k + 1 < n) scrolls(q, OCH, x + 0.18, x + L / n - 0.18, 9.32, 0.2); }
    // frame of the door: plain piers, a lintel with a disc
    const x = X4[4]; for (const s of [-1, 1]) { q.box(M4, x + s * 1.25 - 0.36, x + s * 1.25 + 0.36, -0.6, 4.45, 0, 0.42, true); for (const y of [3.6, 3.78, 3.96]) q.box(M4, x + s * 1.25 - 0.4, x + s * 1.25 + 0.4, y, y + 0.1, 0, 0.47, true); q.box('metal#9ba1a0', x + s * 1.25 - 0.07, x + s * 1.25 + 0.07, 2.0, 2.3, 0.42, 0.52, true); } q.box(M4, x - 0.9, x + 0.9, 3.15, 4.45, -0.3, 0.42, true); q.box(S, x - 1.85, x + 1.85, 4.45, 4.62, 0, 0.62, true); q.arc(S, x, 4.62, 0, 0.36, 0.3, 0.6, 0, Math.PI * 2, 20); q.arc(M4, x, 4.62, 0, 0.28, 0.6, 0.63, 0, Math.PI * 2, 20); q.box('#26282a', x - 0.14, x + 0.14, 3.35, 3.63, 0.42, 0.44, true); q.box('#e8e6e0', x - 0.02, x + 0.03, 3.4, 3.58, 0.44, 0.45);
    // flag of the consulate on its pole
    q.limb('metal#c9cac6', [x - 0.1, 9.9, 0], [x - 0.1, 12.7, 1.9], 0.03, 0.02, 6); q.quad('cloth#1f7a45', [x - 0.1, 10.75, 0.65], [x - 0.08, 12.55, 1.8], [x - 0.02, 10.9, 1.75], [x - 0.05, 9.6, 0.62]); q.quad('cloth#d9b93a', [x - 0.115, 11.0, 0.85], [x - 0.1, 12.0, 1.5], [x - 0.05, 11.1, 1.58], [x - 0.07, 10.2, 0.84]);
    q.limb('metal#8c9290', [0.2, -0.6, 0.12], [0.2, 24.3, 0.12], 0.055, 0.055, 6); eaves(q, L, 24.65, 0.55, 0.4, -0.8, 'metal#7d8381');
  } }],
  rows: plainRow([[4.75, 9.85, 5.9, 8.45], [9.85, 13.9, 10.75, 13.05], [13.9, 17.3, 14.35, 16.05], [17.3, 20.6, 17.8, 19.4], [20.6, 24.65, 21.15, 22.6]], { w: 1.25, frame: 0.14, sash: [2, 2], sill: false, trim: M4b }, [{ frame: 0, wall: M4 }, {}, {}, { w: 1.2 }, { w: 1.15 }]),
  members: [{ is: 'cornice', y: [4.7, 4.95], d: 0.14, under: 'none', m: M4 }, { is: 'belt', y: [5.2, 5.4], d: 0.1, m: M4b }, { is: 'belt', y: [8.85, 9.02], d: 0.16, m: OCH }, { is: 'cornice', y: [9.55, 9.9], d: 0.5, under: 'none', m: M4b }, { is: 'cornice', y: [24.0, 24.65], d: 0.6, under: 'none' }],
});
/** low rail of three bars before a window */
function trellis4(q: Part, x: number, y: number, w: number): void { q.detail(0.08, () => { for (const v of [0.08, 0.2, 0.34]) q.box(RAIL4, x - w / 2, x + w / 2, y + v - 0.012, y + v + 0.012, 0.02, 0.05); for (const u of [-0.5, -0.17, 0.17, 0.5]) q.box(RAIL4, x + u * w - 0.012, x + u * w + 0.012, y, y + 0.36, 0.02, 0.05); }); }
