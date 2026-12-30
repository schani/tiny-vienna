import type { Pt2 } from '../../../types';
import { caryatid } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { oriel } from './bayKit';
import { letters } from './herrengassePieces';
import { high } from './kaerntnerPieces';
import { bowHood, plainRow, stucco } from './krugerPieces';
import { arches, archway, blocks, col, corbels, DARK, drum, field, flanked, mansard, OAK, pierced, pil, quoin, scrolls, steps, swagged, terrace, trellis } from './ringKit';
import { eaves, even, house } from './viertelKit';

/** Schubertring, even numbers, after photographs of Commons. */

// ---------------------------------------------------------------- no. 4 (Fichtegasse 7): grey-white, a round tower at the corner, bays with twin arches in the middle of both sides, a parapet of iron scrolls

const PEARL: Mat = '#ccc9c3', PEARL2: Mat = '#d3d0ca', BRN: Mat = 'sash#5b4238', X4 = [1.42, 3.9, 6.35, 9.2, 11.6, 14.0, 16.75, 19.2, 21.65], F4 = [1.5, 3.9, 6.3, 9.0, 11.4, 13.8, 16.6, 19.0, 21.3];
/** all that stands before the wall of one side of no. 4; the middle runs from a to b and stands out 0.6 */
const side4 = (q: Part, L: number, xs: number[], a: number, b: number): void => {
  const S = PEARL2, D = 0.6, c = (a + b) / 2, at = (x: number): number => (x > a && x < b ? D : 0);
  for (const x of xs) {
    const mid = at(x) > 0, e = new PartOf(q, at(x)); if (!mid) {
      e.q.balustrade(S, x - 0.62, x + 0.62, 5.62, 0.66, 0.1, 0.25, 0.2); for (const s of [-1, 1]) { pil(e.q, S, x + s * 0.92, 0.26, 6.4, 9.35, 0.12, { ionic: false }); e.q.box(S, x + s * 0.92 - 0.2, x + s * 0.92 + 0.2, 5.5, 6.4, 0, 0.18, true); } e.q.box(S, x - 1.12, x + 1.12, 6.28, 6.4, 0, 0.24, true);
      for (const s of [-1, 1]) { bracket(e.q, S, x + s * 0.72, 9.95, 10.45, 0, 0.18, 0.2); bracket(e.q, S, x + s * 0.7, 13.35, 13.8, 0, 0.24, 0.17); bracket(e.q, S, x + s * 0.72, 14.35, 14.85, 0, 0.2, 0.2); } e.q.arc(S, x, 18.65, 0.1, 0.2, 0, 0.08, 0, Math.PI * 2, 12);
    }
    e.q.arc(S, x, 20.45, 0.68, 0.84, 0, 0.1, 0, Math.PI, 14); e.q.prism(S, [[x - 0.1, 21.05], [x + 0.1, 21.05], [x + 0.15, 21.45], [x - 0.15, 21.45]], 0, 0.2); e.q.box('#3b3a38', x - 0.18, x + 0.18, 22.35, 22.68, 0, 0.012); e.q.box(S, x - 0.26, x + 0.26, 22.28, 22.36, 0, 0.05); e.done();
  }
  // bay of two storeys: outer arches single, the middle one twin; terrace on its roof, a small balcony over that
  const z = D + 0.62, half = (b - a) / 2 - 0.35, l = c - half, r = c + half, u = [l + 1.05, c - 0.68, c + 0.68, r - 1.05], base = 5.35;
  for (const x of [l + 0.35, c - 1.5, c + 1.5, r - 0.35]) bracket(q, S, x, base - 1.15, base, 0, z - 0.05, 0.44);
  q.on([l, z], [r, z], (p, w) => { const wins = u.flatMap((x, i) => { const w0 = i % 3 ? 1.08 : 1.25; return [{ x: x - l, w: w0, lo: 6.35, hi: 8.75 }, { x: x - l, w: w0, lo: 10.75, hi: 13.05, arch: true }]; }); high(p, PEARL, 0, w, base, 13.9, wins, 0.16); for (const v of wins) p.pane(v, -0.13, BRN, 2, 2, 0.07);
    for (const v of [0.22, u[0] - l + 0.98, u[3] - l - 0.98, w - 0.22]) { pil(p, S, v, 0.36, 6.4, 9.3, 0.1, { flutes: true, leafy: true }); pil(p, S, v, 0.36, 10.75, 13.4, 0.1, { leafy: true }); } col(p, S, w / 2, 0.02, 10.75, 12.5, 0.1); for (const x of u) p.arc(S, x - l, 12.4 + (x === u[0] || x === u[3] ? 0 : 0.1), 0.62, 0.76, 0, 0.09, 0, Math.PI, 14);
    for (const x of u) { p.balustrade(S, x - l - 0.55, x - l + 0.55, 5.62, 0.66, 0.05, 0.25, 0.2); p.balustrade(S, x - l - 0.55, x - l + 0.55, 10.05, 0.6, 0.05, 0.25, 0.2); } p.box(S, 0, w, 6.28, 6.4, 0, 0.16, true); });
  for (const [f, g, w] of [[[l, 0], [l, z], z], [[r, z], [r, 0], z]] as Array<[Pt2, Pt2, number]>) q.on(f, g, (p) => { const wins = [{ x: w / 2 + 0.1, w: 0.56, lo: 6.35, hi: 8.75 }, { x: w / 2 + 0.1, w: 0.56, lo: 10.75, hi: 13.05, arch: true }]; high(p, PEARL, 0, w, base, 13.9, wins, 0.12); for (const v of wins) p.pane(v, -0.1, BRN, 1, 2, 0.06); });
  for (const [y, h, e] of [[base - 0.14, 0.32, 0.16], [9.3, 0.34, 0.08], [9.75, 0.2, 0.26], [13.45, 0.3, 0.1], [13.75, 0.28, 0.32]]) q.box(S, l - e, r + e, y, y + h, 0, z + e, true); q.box(S, l, r, base - 0.02, base, 0, z);
  q.balustrade(S, l + 0.1, r - 0.1, 14.03, 0.9, z - 0.02, 0.26, 0.22); for (const x of [l, r]) q.on(x === l ? [x, D] : [x, z], x === l ? [x, z] : [x, D], (p, w) => p.balustrade(S, 0, w, 14.03, 0.9, 0)); for (const x of [l + 0.1, c - 1.5, c + 1.5, r - 0.1]) q.box(S, x - 0.17, x + 0.17, 14.03, 15.0, z - 0.2, z + 0.12, true);
  for (const x of [c - 1.35, c + 1.35]) bracket(q, S, x, 16.75, 18.35, D, D + 1.0, 0.36); q.box(S, c - 1.75, c + 1.75, 18.35, 18.62, D, D + 1.2, true); q.balustrade(S, c - 1.6, c + 1.6, 18.62, 0.85, D + 1.08); for (const x of [c - 1.65, c + 1.65]) { q.box(S, x - 0.16, x + 0.16, 18.62, 19.55, D + 0.92, D + 1.24, true); q.on([x, D], [x, D + 1.0], (p, w) => p.balustrade(S, 0.05, w, 18.62, 0.85, 0)); }
  for (const x of [a + 0.25, (xs[3] + xs[4]) / 2, (xs[4] + xs[5]) / 2, b - 0.25]) { const e = new PartOf(q, D); pil(e.q, S, x, 0.36, 18.65, 21.95, 0.1, { leafy: true }); pil(e.q, S, x, 0.36, 14.1, 17.6, 0.1, { flutes: true, leafy: true }); e.done(); }
  q.flat('metal#84898a', 0, L, 24.5, 25.9, 0.02);
  // parapet: posts and iron scrolls between them
  const post = [0.3, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), L - 0.3], n = post.length; post.forEach((x, i) => { const d = at(x) + 0.35; q.box(S, x - 0.2, x + 0.2, 24.5, 25.7, d - 0.3, d + 0.02, true); q.box(S, x - 0.27, x + 0.27, 25.7, 25.86, d - 0.36, d + 0.08, true); if (i < n - 1) { const e = post[i + 1], o = at((x + e) / 2) + 0.2; q.box(S, x + 0.2, e - 0.2, 24.5, 24.68, o - 0.12, o + 0.06, true); q.box(S, x + 0.2, e - 0.2, 25.5, 25.66, o - 0.12, o + 0.06, true); trellis(q, x + 0.2, e - 0.2, 24.68, 0.82, o - 0.02, 'iron#5d5f60'); } });
};
/** a part whose plane lies `d` before the wall */
class PartOf { q: Part; private to: Part; private d: number; constructor(to: Part, d: number) { this.to = to; this.d = d; this.q = new (to.constructor as new () => Part)(); } done(): void { this.to.add(this.q, 0, 0, this.d); } }
const none4 = { bays: { 3: null, 4: null, 5: null } };
export const Sch4 = house({
  key: 'rs4', house: 'w186463792', photos: ['commons:Schubertring 4.jpg', 'commons:Schubertring 4 2.jpg', 'commons:Schubertring4.jpg'],
  top: 24.5, foot: 5.4, wall: PEARL, trim: PEARL2, rough: PEARL, base: PEARL, sashes: BRN, ground: { foot: [0.5, 0.05, '#7d8580'] },
  sides: [
    { edges: [17, 16, 15, 14, 13], L: 22.75, x: F4, fore: [[7.7, 15.1, 0.6]], out: [[2.5, 5.5, 0.6]], rows: { 1: none4, 2: none4 }, holes: [...arches([1.6, 4.6, 6.6].slice(0, 2), 1.9, 3.7, { kind: 'home', m: 'metal#6d8388', lo: 0.45 }), ...[8.9, 13.9].map((x) => ({ x, w: 1.1, lo: 0.6, hi: 3.9, arch: true, as: 'sash' as const, m: BRN, ring: 0 })), { x: 11.4, w: 1.45, lo: -1, hi: 4.1, arch: true, as: 'door', m: 'sash#8a5a34', light: 'glass', ring: 0, deep: 0.35 }, ...arches([17.2, 20.6], 2.4, 3.8, { kind: 'home', m: 'metal#6d8388', lo: 0.45 })], draw: (q, L) => { side4(q, L, F4, 7.7, 15.1); letters(q, '#7c8083', 'STEININGER', 19.2, 4.55, 0.42, 0.06, 4.4, 0.05, false); } },
    { edges: [12, 11, 10, 9, 8, 7, 6, 5], L: 4.32, x: [], ground: { foot: undefined }, holes: [{ x: 2.16, w: 4.3, lo: -1, hi: 5.4, as: 'none', open: true, ring: 0 }], draw: (q, L) => {
      const S = PEARL2, c = L / 2, lower = drum(q, { c, half: 2.14, sag: 2.6, n: 9, y0: -0.6, y1: 5.5, floors: [[0.05, 2.9]], wall: PEARL, trim: S, sash: DARK, glass: { 4: 1.0 }, cols: 1, rows: 1, smooth: 2 }); lower.rim(5.0, 5.3, 0.16);
      const d = drum(q, { c, half: 2.15, sag: 3.1, n: 9, y0: 5.4, y1: 24.5, floors: [[6.35, 8.75], [10.75, 12.95], [15.05, 17.0], [19.2, 21.1]], wall: PEARL, trim: S, sash: BRN, glass: { 1: 0.92, 4: 0.98, 7: 0.92 }, cols: 2, rows: 2, smooth: 3 });
      for (const [y0, y1, e] of [[5.3, 5.44, 0.1], [5.44, 5.6, 0.24], [6.28, 6.4, 0.12], [9.3, 9.6, 0.08], [9.75, 9.95, 0.26], [10.65, 10.75, 0.12], [13.45, 13.75, 0.08], [13.8, 14.05, 0.28], [14.93, 15.03, 0.12], [17.65, 17.95, 0.08], [18.05, 18.3, 0.26], [19.1, 19.2, 0.12], [21.95, 22.15, 0.12], [23.0, 23.2, 0.1], [23.95, 24.2, 0.55], [24.2, 24.5, 0.72], [25.5, 25.68, 0.3]] as Array<[number, number, number]>) d.rim(y0, y1, e);
      d.each((p, l, i) => { for (const [y, h] of [[5.62, 0.66], [10.0, 0.62], [14.1, 0.8], [18.35, 0.72]]) p.balustrade(S, 0.05, l - 0.05, y, h, 0.05, 0.25, 0.2); bracket(p, S, l * 0.28, 23.35, 23.95, 0, 0.45, 0.2); bracket(p, S, l * 0.78, 23.35, 23.95, 0, 0.45, 0.2); if ([0, 2, 3, 5, 6, 8].includes(i)) { const x = i % 3 === 0 ? l * 0.6 : l * 0.4; for (const [a, b, o] of [[6.4, 9.3, {}], [10.75, 13.45, { ionic: true }], [15.05, 17.65, { leafy: true }], [19.2, 21.95, { leafy: true }]] as const) col(p, S, x, 0.08, a, b, 0.13, o); } else p.arc(S, l / 2, 20.6, 0.5, 0.64, 0, 0.08, 0, Math.PI, 12); trellis(p, 0, l, 24.68, 0.82, 0.18, 'iron#5d5f60'); if (i % 2 === 0) { p.box(S, l / 2 - 0.18, l / 2 + 0.18, 24.5, 25.8, 0.05, 0.34, true); } });
      for (const s of [-1, 1]) q.on([c + s * 1.3 - 0.25, 1.6], [c + s * 1.3 + 0.25, 1.6], (p) => bracket(p, S, 0.25, 4.0, 5.3, 0, 0.85, 0.5));
    } },
    { edges: [4, 3, 2, 1, 0], L: 23.39, x: X4, fore: [[7.7, 15.4, 0.6]], out: [[2.5, 5.5, 0.6]], rows: { 1: none4, 2: none4 }, names: [[14.0, 'COIFFEUR WILLY', 'beauty'], [19.5, 'KOTOR', 'cafe']],
      bays: [{ x: 14.0, w: 1.3, hi: 3.3, lo: 0.05, kind: 'beauty', n: 1, doors: [0], m: 'metal#a9acab', board: 'x', bm: '#6e7678', ink: '#dcdcd6', bh: 0.55 }, { x: 19.55, w: 7.3, hi: 3.3, lo: 0.3, kind: 'cafe', n: 6, doors: [2, 3], m: 'sash#3f2620', board: 'x', bm: '#3a211c', ink: '#e8e0d0', bh: 0.42 }],
      holes: [...arches([1.35], 2.0, 3.8, { kind: 'home', m: 'metal#6d8388', lo: 0.4 }), { x: 5.1, w: 3.6, lo: 0.4, hi: 3.8, arch: false, rise: 0.8, as: 'shop', kind: 'home', m: 'metal#6d8388', ring: 0 }, { x: 8.95, w: 1.1, lo: 0.3, hi: 3.9, arch: true, as: 'shop', kind: 'home', m: 'metal#6d8388', ring: 0 }, { x: 11.35, w: 1.45, lo: -1, hi: 4.1, arch: true, as: 'door', m: 'sash#8a5a34', light: 'glass', ring: 0, deep: 0.35 }],
      draw: (q, L) => {
        side4(q, L, X4, 7.7, 15.4); const S = PEARL2; letters(q, '#7c8083', 'STEININGER', 5.0, 4.55, 0.46, 0.06, 4.4, 0.05, false);
        // front of the restaurant: brown wood over two floors, small windows with a rail above the board
        q.box('sash#3f2620', 15.85, 23.25, 3.3, 5.2, 0, 0.14, true); for (let k = 0; k < 4; k++) { q.pane({ x: 16.9 + k * 1.75, w: 1.5, lo: 3.65, hi: 4.95 }, 0.15, 'sash#5a3a30', 2, 1, 0.07); trellis(q, 16.15 + k * 1.75, 17.65 + k * 1.75, 3.65, 0.5, 0.2, 'iron#b9a58e'); } q.quad('cloth#4a2e28', [15.8, 3.0, 1.1], [23.3, 3.0, 1.1], [23.3, 3.34, 0.12], [15.8, 3.34, 0.12]); q.quad('cloth#33201c', [23.3, 2.98, 1.1], [15.8, 2.98, 1.1], [15.8, 3.32, 0.12], [23.3, 3.32, 0.12]);
        for (const x of [8.95, 11.35]) { const e = new PartOf(q, 0.6); archway(e.q, S, x, x > 10 ? 1.45 : 1.1, x > 10 ? 4.1 : 3.9, { rim: 0.24, d: 0.1, key: 0.3 }); e.done(); }
      } },
  ],
  rows: plainRow([[5.4, 9.75, 6.4, 8.75], [9.75, 13.9, 10.75, 12.85], [13.9, 18.05, 15.05, 17.0], [18.05, 24.5, 19.2, 21.1]], { w: 1.15, frame: 0.12, sash: [2, 2], sill: false }, [{ frame: 0.06 }, { head: 'gable', frieze: 0.5, rise: 0.34, out: 0.34, sill: true }, { head: 'slab', frieze: 0.26, out: 0.32, sill: true }, { arch: true }]),
  members: [{ is: 'cornice', y: [5.3, 5.6], d: 0.26, under: 'none' }, { is: 'cornice', y: [9.55, 9.95], d: 0.3, under: 'teeth' }, { is: 'cornice', y: [18.0, 18.3], d: 0.28, under: 'none' }, { is: 'belt', y: [21.95, 22.12], d: 0.12 }, { is: 'belt', y: [23.0, 23.18], d: 0.1 }, { is: 'cornice', y: [23.85, 24.52], d: 0.82, under: 'corbels', step: 0.78 }],
});

// ---------------------------------------------------------------- no. 6 (Fichtegasse 8): cream, carved strips beside every window, the middle stands out with paired columns, an oriel with women at the cut corner

const CREAM: Mat = '#d0c9b9', CREAM2: Mat = '#d7d0c1', X6 = [1.9, 4.9, 7.9, 12.0, 15.63, 19.25, 23.4, 26.6, 29.9], G6 = even(2.6, 22.2, 7);
/** carved strip with a head and tendrils */
const strip6 = (q: Part, x: number, y0: number, y1: number, w = 0.42): void => { const S = CREAM2; q.box(S, x - w / 2, x + w / 2, y0, y1, 0, 0.05); field(q, S, x - w / 2, x + w / 2, y0, y1, 0.08, 0.05); q.detail(0.1, () => { const n = Math.max(2, Math.round((y1 - y0) / 0.42)); for (let k = 0; k < n; k++) { const y = y0 + ((k + 0.5) * (y1 - y0)) / n, s = k % 2 ? 1 : -1; q.arc(S, x + s * w * 0.08, y, 0.05, 0.12, 0.05, 0.1, 0.4, Math.PI * 1.7, 8); q.ball(S, [x - s * w * 0.18, y + 0.12, 0.06], [0.05, 0.08, 0.035], 5); } }); };
const side6 = (q: Part, L: number, xs: number[], at: (x: number) => number): void => {
  const S = CREAM2; for (const x of xs) {
    const e = new PartOf(q, at(x)), p = e.q; field(p, S, x - 0.7, x + 0.7, 6.05, 6.7, 0.05, 0.07); for (const u of [-0.42, 0, 0.42]) p.arc(S, x + u, 6.37, 0.07, 0.15, 0, 0.09, 0, Math.PI * 2, 10); p.box(S, x - 1.02, x + 1.02, 6.75, 6.9, 0, 0.2, true);
    for (const s of [-1, 1]) { strip6(p, x + s * 0.94, 7.0, 9.85, 0.32); bracket(p, S, x + s * 0.94, 10.0, 10.5, 0, 0.2, 0.26); } p.box(S, x - 1.14, x + 1.14, 9.85, 9.98, 0, 0.14, true); stucco(p, S, x, 10.25, 0.9); mask(p, S, x, 10.25, 0.12, 0.26); p.box(S, x - 1.2, x + 1.2, 10.5, 10.64, 0, 0.26, true);
    for (const u of [-0.45, 0.45]) p.arc(S, x + u, 11.85, 0.08, 0.17, 0, 0.09, 0, Math.PI * 2, 10); p.box(S, x - 0.8, x + 0.8, 11.6, 12.1, 0, 0.04); for (const s of [-1, 1]) { bracket(p, S, x + s * 0.76, 14.85, 15.35, 0, 0.26, 0.17); bracket(p, S, x + s * 0.76, 19.15, 19.6, 0, 0.22, 0.17); } e.done();
  }
  for (const x of [...xs.slice(1).map((v, i) => (v + xs[i]) / 2), 0.35, L - 0.35]) { const e = new PartOf(q, at(x)); strip6(e.q, x, 20.75, 23.0, 0.5); e.done(); }
};
/** wide shop window between slim posts under a leaning pane of glass */
const awn6 = (q: Part, x: number, w: number, z = 0): void => { q.quad('glass#a7b5b2', [x - w / 2, 3.95, z + 0.95], [x + w / 2, 3.95, z + 0.95], [x + w / 2, 4.5, z + 0.06], [x - w / 2, 4.5, z + 0.06]); q.quad('glass#a7b5b2', [x + w / 2, 3.94, z + 0.95], [x - w / 2, 3.94, z + 0.95], [x - w / 2, 4.49, z + 0.06], [x + w / 2, 4.49, z + 0.06]); for (const s of [-1, 1]) q.limb('metal#8d9290', [x + s * (w / 2 - 0.2), 5.1, z], [x + s * (w / 2 - 0.2), 4.05, z + 0.85], 0.018, 0.018, 5); };
export const Sch6 = house({
  key: 'rs6', house: 'r2509771', photos: ['commons:Schubertring 6.jpg', 'commons:Schubertring6.jpg'],
  top: 25.45, foot: 5.65, wall: CREAM, trim: CREAM2, rough: CREAM, base: CREAM, sashes: 'sash#4a423c', ground: { course: 0.55, len: 60, deep: 0.025, from: 1.1, to: 4.6, foot: [1.1, 0.07, '#b3aa9b'] },
  sides: [
    { edges: [8, 7, 6, 5, 4, 3], L: 33.4, x: X6, fore: [[9.78, 21.47, 1.0]], out: [[2.5, 5.5, 1.0]], names: [[23.4, 'LIEBSTEINSKY', 'restaurant']],
      bays: [{ x: 4.6, w: 6.2, hi: 3.9, lo: 0.4, kind: 'home', n: 4, doors: [2], m: DARK }, { x: 19.2, w: 1.9, hi: 3.7, lo: 0.3, kind: 'restaurant', n: 1, m: DARK }, { x: 12.0, w: 1.9, hi: 3.7, lo: 0.3, kind: 'home', n: 1, m: DARK }, { x: 23.6, w: 2.7, hi: 3.9, lo: 0.3, kind: 'restaurant', n: 2, m: DARK }, { x: 27.0, w: 2.5, hi: 3.9, lo: 0.05, kind: 'restaurant', n: 2, doors: [1], m: DARK }, { x: 30.3, w: 2.3, hi: 3.9, lo: 0.3, kind: 'restaurant', n: 2, m: DARK }],
      holes: [{ x: 15.63, w: 2.3, lo: -1, hi: 4.3, rise: 0.6, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.2 }],
      draw: (q, L) => {
        const S = CREAM2, D = 1.0, a = 9.78, b = 21.47; side6(q, L, X6, (x) => (x > a && x < b ? D : 0)); for (const x of [23.6, 27.0]) awn6(q, x, 2.7);
        for (const x of [10.35, 13.75, 17.5, 20.9]) { bracket(q, S, x, 4.35, 5.7, D, D + 1.0, 0.5); mask(q, S, x, 4.5, D + 0.12, 0.34); }
        q.box(S, a - 0.1, b + 0.1, 5.7, 5.86, 0, D + 1.12, true); q.box(S, a - 0.2, b + 0.2, 5.86, 6.02, 0, D + 1.24, true); q.on([a, D + 1.05], [b, D + 1.05], (p, l) => { pierced(p, S, 0.3, l - 0.3, 6.02, 0.86, 0, 'keys'); for (const x of [0.18, 3.95, 7.75, l - 0.18]) p.box(S, x - 0.18, x + 0.18, 6.02, 6.98, -0.2, 0.05, true); }); for (const [f, g] of [[[a, 0], [a, D + 1.05]], [[b, D + 1.05], [b, 0]]] as Array<[Pt2, Pt2]>) q.on(f, g, (p, l) => pierced(p, S, 0, l, 6.02, 0.86, 0, 'keys'));
        for (const x of [10.35, 13.8, 17.45, 20.9]) for (const s of [-0.26, 0.26]) col(q, S, x + s, D + 0.42, 6.02, 10.65, 0.19, { leafy: true, block: 0.95, drum: 1.7 }); q.box(S, a, b, 10.65, 11.0, 0, D + 0.72, true); q.box(S, a - 0.12, b + 0.12, 11.0, 11.16, 0, D + 0.86, true); q.box(S, a - 0.2, b + 0.2, 11.16, 11.3, 0, D + 0.96, true); q.on([a, D + 0.75], [b, D + 0.75], (p, l) => { p.balustrade(S, 0.3, l - 0.3, 11.3, 0.72, 0); for (const x of [0.18, 3.95, 7.75, l - 0.18]) { p.box(S, x - 0.18, x + 0.18, 11.3, 12.2, -0.2, 0.05, true); p.ball(S, [x, 12.35, -0.08], [0.17, 0.2, 0.17], 7); } });
        for (const x of [a, b]) for (const s of [-1, 1]) if ((x === a) === (s > 0)) { const e = new PartOf(q, D); quoin(e.q, S, x, 11.9, 20.2, s as 1 | -1); e.done(); }
      } },
    { edges: [2, 1], L: 1.32, x: [], holes: [{ x: 0.66, w: 0.95, lo: -1, hi: 3.0, as: 'glazed', kind: 'restaurant', m: DARK, ring: 0.1 }], draw: (q, L) => {
      const S = CREAM2, c = L / 2, floors: Pt2[] = [[6.95, 9.85], [12.35, 14.85], [16.95, 19.1]], half = 0.72, out = 1.25, slant = 1.1, G: Mat = '#d5cfc0';
      q.box(CREAM, 0, L, 5.3, 25.4, -0.5, 0.0); oriel(q, { c, half, out, slant, y0: 5.95, y1: 20.1, floors, wall: CREAM, trim: S, sash: 'sash#4a423c', w: 0.98, side: 0.6 });
      const plan: Pt2[] = [[c - half - slant, 0], [c - half, out], [c + half, out], [c + half + slant, 0]], ring = (y0: number, y1: number, e: number): void => { const w = plan.map(([x, z], i): Pt2 => [x + (i < 2 ? -e : e), z ? z + e * 0.8 : 0]); for (let i = 0; i < 3; i++) q.on(w[i], w[i + 1], (p, l) => p.box(S, 0, l, y0, y1, -0.35, 0, true)); };
      for (const [a, b, e] of [[5.7, 5.95, 0.12], [6.72, 6.88, 0.12], [10.5, 10.75, 0.14], [11.2, 11.5, 0.24], [12.2, 12.34, 0.12], [15.5, 15.75, 0.16], [15.9, 16.05, 0.3], [16.8, 16.92, 0.12], [19.6, 19.85, 0.14], [20.1, 20.38, 0.26]]) ring(a, b, e);
      plan.forEach(([x, z], i) => { const v = i === 0 ? x + 0.12 : i === 3 ? x - 0.12 : x; caryatid(q, G, v, 12.4, z + 0.16, 2.9, 0, i % 2 ? 1 : -1); q.box(S, v - 0.24, v + 0.24, 15.2, 15.5, 0, z + 0.36, true); for (const [a, b] of [[7.0, 10.4], [17.0, 19.6]]) q.box(S, v - 0.15, v + 0.15, a, b, z - 0.12, z + 0.1, true); });
      plan.slice(1).forEach((b, i) => q.on(plan[i], b, (p, l) => { stucco(p, S, l / 2, 10.95, l * 0.5); stucco(p, S, l / 2, 6.3, l * 0.5); trellis(p, 0, l, 20.4, 0.8, 0.12); }));
      const cone = (y0: number, y1: number, k0: number, k1: number): void => { for (let i = 0; i < 3; i++) { const f = (k: number, j: number): Pt2 => [c + (plan[j][0] - c) * k, plan[j][1] * k], [a, b, e, g] = [f(k0, i), f(k0, i + 1), f(k1, i + 1), f(k1, i)]; q.quad(S, [a[0], y0, a[1]], [b[0], y0, b[1]], [e[0], y1, e[1]], [g[0], y1, g[1]]); } }; cone(5.0, 5.75, 0.45, 1); cone(4.5, 5.0, 0.2, 0.45); q.box(S, c - 0.95, c + 0.95, 4.9, 5.4, 0, 0.2, true);
      q.pane({ x: c, w: 1.0, lo: 20.95, hi: 22.9 }, 0.03, 'sash#4a423c', 2, 2, 0.07); for (const s of [-1, 1]) strip6(q, c + s * 0.7, 20.9, 23.0, 0.26);
    } },
    { edges: [0], L: 24.19, x: G6, bays: [{ x: 2.9, w: 3.0, hi: 3.9, lo: 0.3, kind: 'restaurant', n: 2, m: DARK }, { x: 6.6, w: 3.0, hi: 3.9, lo: 0.3, kind: 'restaurant', n: 2, m: DARK }, { x: 10.3, w: 3.0, hi: 3.9, lo: 0.3, kind: 'restaurant', n: 2, m: DARK }, { x: 17.6, w: 3.0, hi: 3.9, lo: 0.3, kind: 'home', n: 2, m: DARK }, { x: 21.4, w: 3.0, hi: 3.9, lo: 0.3, kind: 'home', n: 2, m: DARK }], holes: [{ x: 14.0, w: 1.7, lo: -1, hi: 3.9, as: 'door', m: OAK, light: 'glass', ring: 0.2, deep: 0.35 }], draw: (q, L) => { side6(q, L, G6, () => 0); for (const x of [2.9, 6.6, 10.3]) awn6(q, x, 3.2); } },
  ],
  rows: plainRow([[5.65, 11.2, 6.95, 9.85], [11.2, 16.0, 12.3, 14.8], [16.0, 20.35, 17.0, 19.1], [20.35, 25.45, 20.95, 22.85]], { w: 1.25, frame: 0.14, sash: [2, 2], sill: false, face: 'joints', course: 0.5, len: 60, deep: 0.02 }, [{ frame: 0.1 }, { head: 'gable', frieze: 0.45, rise: 0.42, out: 0.4 }, { head: 'slab', frieze: 0.42, out: 0.36, sill: true }, { face: 'plain' }]),
  members: [{ is: 'cornice', y: [5.65, 6.02], d: 0.3, under: 'none' }, { is: 'cornice', y: [11.05, 11.45], d: 0.34, under: 'teeth' }, { is: 'belt', y: [15.75, 15.95], d: 0.14 }, { is: 'cornice', y: [20.2, 20.6], d: 0.24, under: 'none' }, { is: 'belt', y: [23.1, 23.3], d: 0.12 }, { is: 'cornice', y: [23.4, 25.47], d: 0.95, under: 'corbels', step: 0.62 }],
});

// ---------------------------------------------------------------- no. 8: grey-white, a long balcony with a chain of rings, heads with beards under bow-shaped hoods

const DOVE: Mat = '#c9c6bf', DOVE2: Mat = '#d0cdc6', X8 = even(2.5, 22.42, 7);
export const Sch8 = house({
  key: 'rs8', house: 'w186463781', photos: ['commons:Schubertring8.jpg', 'commons:Schubertring 6.jpg'],
  top: 24.45, foot: 5.75, wall: DOVE, trim: DOVE2, rough: DOVE, base: DOVE, sashes: 'sash#dddbd4', ground: { course: 0.5, len: 60, deep: 0.03, from: 0.7, to: 4.9, foot: [0.7, 0.07, '#a29e95'] },
  sides: [{
    edges: [1], L: 24.92, x: X8, names: [[15.9, 'ECKER AM SCHUBERTRING', 'home']], bays: [{ x: 17.45, w: 5.4, hi: 4.0, lo: 0.4, kind: 'home', n: 4, doors: [1], m: DARK }],
    holes: [...arches([2.5, 5.82, 9.14], 2.1, 4.3, { kind: 'home', m: DARK, lo: 0.5 }), { x: 12.46, w: 2.4, lo: -1, hi: 4.5, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.45 }, ...arches([22.42], 2.1, 4.3, { kind: 'home', m: DARK, lo: 0.5 })],
    draw: (q, L) => {
      const S = DOVE2, c = X8[3]; for (const x of [2.5, 5.82, 9.14, 22.42]) archway(q, S, x, 2.1, 4.3, { rim: 0.2, d: 0.08, key: 0.36 }); archway(q, S, c, 2.4, 4.5, { rim: 0.26, d: 0.1, head: true });
      terrace(q, S, 5.2, L - 5.2, 5.95, 1.25, [5.6, 9.0, 10.9, 14.0, 15.9, L - 5.6], { drop: 1.05, w: 0.46, rail: 'rings', h: 0.86, posts: [5.2, 8.9, 10.85, 14.1, 16.0, L - 5.2] });
      for (const [i, x] of X8.entries()) {
        // first floor: hood on brackets, a bearded head and garlands in it
        for (const s of [-1, 1]) { bracket(q, S, x + s * 0.88, 9.35, 10.35, 0, 0.42, 0.24); q.box(S, x + s * 0.88 - 0.24, x + s * 0.88 + 0.24, 10.35, 10.5, 0, 0.5, true); } bowHood(q, S, x, 10.45, 1.32, 0.42); const n = 10; for (let k = 0; k < n; k++) { const t = -1 + (2 * k) / n, u = t + 2 / n, y = (v: number): number => 10.62 + (1 - v * v) * 0.46; q.quad(S, [x + t * 1.32, y(t), 0.55], [x + u * 1.32, y(u), 0.55], [x + u * 1.32, y(u) + 0.16, 0.55], [x + t * 1.32, y(t) + 0.16, 0.55]); q.quad(S, [x + t * 1.32, y(t) + 0.16, 0.55], [x + u * 1.32, y(u) + 0.16, 0.55], [x + u * 1.32, y(u) + 0.2, 0], [x + t * 1.32, y(t) + 0.2, 0]); q.quad(S, [x + u * 1.32, y(u), 0.55], [x + t * 1.32, y(t), 0.55], [x + t * 1.32, y(t), 0], [x + u * 1.32, y(u), 0], 0.7); }
        mask(q, S, x, 9.95, 0.16, 0.6); swagged(q, S, x - 0.42, 0.7, 9.95, 0.28, 0.1); swagged(q, S, x + 0.42, 0.7, 9.95, 0.28, 0.1);
        if (i < 6) { const m = (x + X8[i + 1]) / 2; if (i === 2 || i === 3) { quoinStrip(q, S, m, 6.1, 11.3); quoinStrip(q, S, m, 11.95, 15.15); } else { field(q, S, m - 0.62, m + 0.62, 6.6, 9.3, 0.04, 0.07); field(q, S, m - 0.66, m + 0.66, 12.2, 14.8, 0.04, 0.07); } field(q, S, m - 0.75, m + 0.75, 20.0, 22.2, 0.04, 0.07); field(q, S, m - 0.8, m + 0.8, 16.4, 19.3, 0.035, 0.06); }
        if (i !== 3) { for (const s of [-1, 1]) bracket(q, S, x + s * 0.86, 14.75, 15.3, 0, 0.2, 0.22); scrolls(q, S, x - 0.7, x + 0.7, 15.0, 0.26); } else { for (const s of [-1, 1]) { pil(q, S, x + s * 0.92, 0.22, 12.0, 14.85, 0.09, { base: false }); q.arc(S, x + s * 1.25, 12.25, 0.08, 0.22, 0, 0.1, 0, Math.PI * 1.8, 12); } q.box(S, x - 1.15, x + 1.15, 14.85, 15.0, 0, 0.26, true); bowHood(q, S, x, 15.6, 2.2, 0.5); q.box(DOVE, x - 0.9, x + 0.9, 15.05, 15.65, 0, 0.12); stucco(q, S, x, 15.35, 0.6); }
        for (const s of [-1, 1]) bracket(q, S, x + s * 0.72, 18.4, 18.8, 0, 0.2, 0.18); mask(q, S, x, 22.0, 0.12, 0.36);
      }
      q.box(S, 0, L, 11.35, 11.85, 0, 0.04); q.detail(0.08, () => { const n = Math.round(L / 0.24); for (let k = 0; k < n; k++) q.box(S, ((k + 0.25) * L) / n, ((k + 0.75) * L) / n, 11.45, 11.75, 0.04, 0.08); }); eaves(q, L, 24.47, 0.75, 0.5, -0.8, 'metal#7b807c');
    },
  }],
  rows: plainRow([[5.75, 11.85, 6.75, 9.5], [11.85, 15.7, 12.05, 14.6], [15.7, 19.8, 16.55, 18.35], [19.8, 24.45, 20.4, 21.8]], { w: 1.25, frame: 0.16, sash: [2, 2], sill: false }, [{ frame: 0.1 }, {}, { head: 'slab', frieze: 0.42, out: 0.34, sill: true }, { frame: 0.12, sill: true, w: 1.1 }]),
  members: [{ is: 'cornice', y: [5.5, 5.75], d: 0.2, under: 'none' }, { is: 'belt', y: [11.85, 12.0], d: 0.14 }, { is: 'cornice', y: [15.3, 15.75], d: 0.34, under: 'teeth' }, { is: 'belt', y: [22.35, 22.5], d: 0.1 }, { is: 'cornice', y: [23.0, 24.47], d: 0.92, under: 'corbels', step: 0.52 }],
});
/** strip of the wall in rough blocks */
function quoinStrip(q: Part, m: Mat, x: number, y0: number, y1: number): void { const n = Math.round((y1 - y0) / 0.46), u = (y1 - y0) / n; for (let i = 0; i < n; i++) q.box(m, x - 0.42, x + 0.42, y0 + i * u + 0.03, y0 + (i + 1) * u - 0.03, 0, 0.09, true); }

// ---------------------------------------------------------------- no. 14 (Schwarzenbergstraße 11): cream over tawny stone, the middle block stands out as at no. 17 across the street, quoins, bow-shaped hoods, dormers in slate

const IVORY: Mat = '#d1cab9', IVORY2: Mat = '#d8d1c1', TAWNY: Mat = '#c0b59f', TAWNY2: Mat = '#c7bca7', BR14: Mat = 'sash#4b342b';
/** windows and ledges of one side of no. 14; `attic`: the storey over the cornice is a wall (middle) or a roof of slate */
const side14 = (q: Part, L: number, xs: number[], ends: [boolean, boolean], tall = false): void => {
  const S = IVORY2; for (const x of xs) {
    for (const s of [-1, 1]) { col(q, S, x + s * 0.88, 0.09, 7.85, 10.75, 0.11, { ionic: true, drum: 0.6 }); q.box(S, x + s * 0.88 - 0.2, x + s * 0.88 + 0.2, 6.95, 7.85, 0, 0.24, true); bracket(q, S, x + s * 0.88, 11.85, 12.35, 0, 0.16, 0.24); bracket(q, S, x + s * 0.72, 19.2, 19.7, 0, 0.22, 0.17); bracket(q, S, x + s * 0.74, 16.35, 16.75, 0, 0.18, 0.18); }
    q.box(S, x - 1.1, x + 1.1, 7.7, 7.87, 0, 0.28, true); q.box(S, x - 1.1, x + 1.1, 10.75, 10.95, 0, 0.24, true); q.box(S, x - 1.05, x + 1.05, 10.95, 11.35, 0, 0.17); q.box(S, x - 1.22, x + 1.22, 11.35, 11.55, 0, 0.36, true); q.box(S, x - 1.12, x + 1.12, 12.35, 12.5, 0, 0.24, true);
    for (const s of [-1, 1]) pil(q, S, x + s * 0.86, 0.24, 12.5, 15.35, 0.11, { ionic: true }); q.box(S, x - 1.06, x + 1.06, 15.35, 15.75, 0, 0.18, true); bowHood(q, S, x, 15.7, 1.2, 0.36);
    for (const s of [-1, 1]) pil(q, S, x + s * 0.82, 0.3, 20.75, 23.0, 0.07, {}); if (tall) { q.pane({ x, w: 0.95, lo: 25.55, hi: 26.35 }, 0.03, BR14, 2, 1, 0.07); q.box(S, x - 0.62, x + 0.62, 26.4, 26.52, 0, 0.12, true); stucco(q, S, x, 26.72, 0.4); }
  }
  for (const [k, s] of [[0, 1], [L, -1]] as const) if (ends[k ? 1 : 0]) { quoin(q, S, k, 6.7, 20.2, s, { w: 0.75, h: 0.46, d: 0.09 }); quoin(q, S, k, 20.7, 23.0, s, { w: 0.75, h: 0.46, d: 0.09 }); }
  steps(q, S, 0, L, 23.05, [[0.14, 0.12], [0.1, 0.2]]); blocks(q, S, 0, L, 23.32, 23.44, 0.16, 0.2, 0.1);
  if (tall) { q.flat(IVORY, 0, L, 25.0, 27.82, 0.015); for (const v of [0.35, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), L - 0.35]) for (const s of [-0.22, 0.22]) pil(q, S, v + s, 0.26, 25.2, 27.1, 0.07, { base: false }); steps(q, S, 0, L, 27.1, [[0.16, 0.14], [0.14, 0.3], [0.16, 0.5], [0.26, 0.2]]); } else mansard(q, 0, L, 25.02, 27.82, xs, { stone: S, sash: BR14 });
};
const bank14 = (x: number, w: number, more: object = {}) => ({ x, w, hi: 4.0, lo: 0.35, kind: 'bank' as const, n: Math.max(1, Math.round(w / 1.3)), m: 'sash#51352a', ...more });
export const Sch14 = house({
  key: 'rs14', house: 'r121006', photos: ['commons:Schubertring14.jpg', 'commons:Kärntner Ring 17 Cafe Schwarzenberg, Schubertring 14 Österreichische Vereinigung für das Gas- und Wasserfach, Wien.JPG'],
  top: 25.0, foot: 6.35, wall: IVORY, trim: IVORY2, rough: IVORY, base: TAWNY, sashes: BR14, ground: { course: 0.5, len: 60, deep: 0.03, from: 0.9, to: 5.0, foot: [0.9, 0.08, '#aea48f'] },
  sides: [
    { edges: [15], L: 24.6, x: even(1.75, 22.85, 9), names: [[17.3, 'BOCONCEPT', 'home']], bays: [bank14(2.6, 3.6), bank14(7.2, 3.2), bank14(11.2, 2.8), bank14(16.4, 4.4, { kind: 'home', doors: [1] })], holes: [{ x: 20.0, w: 1.7, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2, deep: 0.4 }, { x: 22.6, w: 1.5, lo: 0.8, hi: 4.0, as: 'sash', m: BR14, ring: 0.12 }], draw: (q, L) => { side14(q, L, even(1.75, 22.85, 9), [true, true]); for (const x of [0.5, 4.8, 9.3, 13.5, 18.7, 21.4, L - 0.4]) pil(q, TAWNY2, x, 0.5, -0.6, 5.1, 0.1); steps(q, TAWNY2, 0, L, 5.1, [[0.14, 0.14], [0.12, 0.24]]); } },
    { edges: [0], L: 11.64, x: [1.75, 4.45, 7.15, 9.85], bays: [bank14(3.2, 3.6, { doors: [1], m: 'metal#a6a298' }), bank14(7.55, 1.5), bank14(10.2, 1.5)], draw: (q, L) => { side14(q, L, [1.75, 4.45, 7.15, 9.85], [true, false]); for (const x of [0.6, 5.9, 8.9]) pil(q, TAWNY2, x, 0.6, -0.6, 5.1, 0.1); steps(q, TAWNY2, 0, L, 5.1, [[0.14, 0.14], [0.12, 0.24]]); } },
    { edges: [1], L: 3.49, x: [1.75], holes: [{ x: 1.75, w: 1.4, lo: 0.8, hi: 4.0, as: 'sash', m: BR14, ring: 0.12 }], draw: (q, L) => { side14(q, L, [1.75], [false, true], true); } },
    { edges: [2], L: 17.14, x: even(2.17, 14.97, 5), bays: [bank14(3.6, 3.2, { doors: [1], n: 3 }), bank14(13.55, 3.2, { n: 3 })], holes: [{ x: 8.57, w: 2.4, lo: -1, hi: 5.0, arch: true, as: 'door', m: 'sash#5a3526', light: 'glass', ring: 0, deep: 0.5 }],
      draw: (q, L) => { const S = TAWNY2; side14(q, L, even(2.17, 14.97, 5), [true, true], true); archway(q, S, 8.57, 2.4, 5.0, { rim: 0.24, d: 0.1, key: 0.3 }); quoin(q, S, 0, 0.9, 5.6, 1, { w: 1.3, h: 0.5, d: 0.12 }); quoin(q, S, L, 0.9, 5.6, -1, { w: 1.3, h: 0.5, d: 0.12 }); for (const x of [6.4, 10.75]) pil(q, S, x, 0.6, -0.6, 5.2, 0.12); terrace(q, S, 0.35, L - 0.35, 6.65, 1.15, [0.95, 4.35, 8.57, 12.8, L - 0.95], { drop: 1.0, w: 0.44, h: 1.0, rail: 'stone' }); for (const x of [3.85, 7.0, 10.15, 13.3]) q.box(IVORY2, x - 0.18, x + 0.18, 6.65, 7.75, 0.9, 1.22, true); } },
    { edges: [3], L: 3.64, x: [1.8], holes: [{ x: 1.8, w: 1.4, lo: 0.8, hi: 4.0, as: 'sash', m: BR14, ring: 0.12 }], draw: (q, L) => { side14(q, L, [1.8], [true, false], true); } },
    { edges: [4], L: 11.71, x: [1.85, 4.55, 7.25, 9.95], bays: [bank14(3.0, 3.6), bank14(8.4, 3.8)], draw: (q, L) => { side14(q, L, [1.85, 4.55, 7.25, 9.95], [false, true]); for (const x of [0.5, 5.65, L - 0.6]) pil(q, TAWNY2, x, 0.6, -0.6, 5.1, 0.1); steps(q, TAWNY2, 0, L, 5.1, [[0.14, 0.14], [0.12, 0.24]]); } },
    { edges: [5], L: 5.53, x: [1.95, 3.6], bays: [bank14(2.77, 2.6, { doors: [1] })], draw: (q, L) => { side14(q, L, [2.77], [true, true]); steps(q, TAWNY2, 0, L, 5.1, [[0.14, 0.14], [0.12, 0.24]]); }, rows: Object.fromEntries([1, 2, 3, 4].map((k) => [k, { at: [0.5], w: 1.9, parts: 2, post: 0.24, sash: undefined }])) },
  ],
  rows: plainRow([[6.35, 11.6, 7.9, 10.7], [11.6, 16.3, 12.55, 15.2], [16.3, 20.35, 17.05, 19.15], [20.35, 25.0, 20.75, 22.75]], { w: 1.2, frame: 0.12, sash: [2, 3], sill: false }, [{ frame: 0.06 }, { frame: 0.08 }, { head: 'slab', frieze: 0.42, out: 0.34, sill: true }, {}]),
  members: [{ is: 'cornice', y: [6.35, 6.7], d: 0.34, under: 'teeth' }, { is: 'belt', y: [11.6, 11.75], d: 0.14 }, { is: 'cornice', y: [20.2, 20.6], d: 0.28, under: 'teeth' }, { is: 'cornice', y: [23.5, 25.02], d: 1.0, under: 'corbels', step: 0.72 }],
});
