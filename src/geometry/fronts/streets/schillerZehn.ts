import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { archway, blocks, col, corbels, field, pil, quoin } from './ringPieces';
import { grate, jamb, slim, tendrils } from './schillerPieces';
import { perch, roundBay, storey, turned } from './schillerRow';
import { eaves, house, pipe } from './viertelKit';

/** Nibelungengasse 10 and Eschenbachgasse 8: warm grey, round bay with balustrades over three floors at the cut corner, gables over the second floor. After photographs of Commons along Eschenbachgasse, see photos.md; the side on Nibelungengasse is drawn from them. */

const W: Mat = '#c8c1b4', S: Mat = '#ccc6ba', B: Mat = '#c4bdb0', L0: Mat = '#c9c2b8', D: Mat = 'sash#4a3029', DARK: Mat = 'sash#3a302b', IRON: Mat = 'iron#33322f';
const V: Array<[number, number, number]> = [[8.0, 10.55, 1.12], [12.7, 15.2, 1.12], [17.5, 19.9, 1.1], [21.4, 23.35, 1.06]];

/** low gable with a sunk field: two slopes, sheet metal on top */
const peak = (q: Part, x: number, y: number, half: number, rise: number, out: number): void => { for (const s of [-1, 1]) { q.prism(S, s > 0 ? [[x, y + rise - 0.14], [x + half, y - 0.02], [x + half, y + 0.1], [x, y + rise]] : [[x - half, y - 0.02], [x, y + rise - 0.14], [x, y + rise], [x - half, y + 0.1]], 0, out); const p: V3[] = [[x, y + rise + 0.01, out + 0.03], [x + s * (half + 0.03), y + 0.11, out + 0.03], [x + s * (half + 0.03), y + 0.11, 0], [x, y + rise + 0.01, 0]]; if (s > 0) q.quad('metal#75797a', p[0], p[1], p[2], p[3]); else q.quad('metal#75797a', p[1], p[0], p[3], p[2]); } q.prism(W, [[x - half * 0.9, y], [x + half * 0.9, y], [x, y + rise - 0.1]], 0, out * 0.3); q.detail(0.08, () => q.ball(S, [x, y + rise * 0.35, out * 0.3], [0.16, 0.12, 0.07], 8)); };
const dress = (q: Part, L: number, xs: number[], seed: number): void => {
  eaves(q, L, 25.54, 0.7, 0.4, -0.8, 'metal#75797a'); veil(q, xs, V, seed);
  for (const x of xs) {
    // first floor: round heads between slim pilasters, balusters below; third: straight shelves; fourth: plain frames between the corbels
    for (const [a, b, d] of [[0.56, 0.68, 0.05], [0.68, 0.8, 0.1]]) { for (const s of [-1, 1]) q.box(S, x + (s > 0 ? a : -b), x + (s > 0 ? b : -a), 8.0, 9.98, 0, d); q.arc(S, x, 9.98, a, b, 0, d, 0, Math.PI, 14); } q.prism(S, [[x - 0.1, 10.52], [x + 0.1, 10.52], [x + 0.17, 10.95], [x - 0.17, 10.95]], 0, 0.2);
    for (const s of [-1, 1]) { slim(q, S, x + s * 1.02, 0.26, 7.86, 10.95, 0.12); q.box(S, x + s * 1.02 - 0.2, x + s * 1.02 + 0.2, 6.75, 7.66, 0, 0.16, true); } q.balustrade(S, x - 0.8, x + 0.8, 6.8, 0.74, 0.03, 0.22, 0.18);
  }
  storey(q, S, W, xs, { lo: 12.7, hi: 15.2, half: 0.56, frame: [0.16, 0.09], plate: 0.05, hood: { y: 15.62, half: 1.12, out: 0.46, drop: 0.68, w: 0.19 } }); for (const x of xs) peak(q, x, 15.84, 1.14, 0.62, 0.48); for (const x of xs) { q.balustrade(S, x - 0.72, x + 0.72, 11.72, 0.7, 0.03, 0.22, 0.18); for (const s of [-1, 1]) q.box(S, x + s * 0.92 - 0.2, x + s * 0.92 + 0.2, 11.66, 12.5, 0, 0.16, true); }
  storey(q, S, W, xs, { lo: 17.5, hi: 19.9, half: 0.55, frame: [0.16, 0.08], ears: 0.07, plate: 0.04, hood: { y: 20.3, half: 1.0, out: 0.32, drop: 0 }, apron: [16.95, 17.3, 0.72] });
  storey(q, S, W, xs, { lo: 21.4, hi: 23.35, half: 0.53, frame: [0.15, 0.07] });
  blocks(q, S, 0, L, 6.02, 6.16, 0.24, 0.3, 0.15); tendrils(q, S, 0, L, 11.12, 0.24, 0.36); corbels(q, S, 0, L, 23.98, 24.64, 0.76, 0.72, 0.24); blocks(q, S, 0, L, 23.76, 23.9, 0.14, 0.2, 0.1);
};
const X0 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => 2.25 + k * 2.85), X1 = [0, 1, 2, 3, 4, 5, 6].map((k) => 2.75 + k * 2.85), G0 = 5, G1 = 3;
const pit = (x: number): Hole => ({ x, w: 1.0, lo: 0.85, hi: 2.05, as: 'sash', m: DARK, ring: 0, cols: 2, rows: 1, sill: false });
const gate = (x: number): Hole => ({ x, w: 1.9, lo: -1, hi: 2.72, as: 'none', open: true, ring: 0 });
/** arched gate between pilasters, balcony on scrolls over it */
const portal = (q: Part, x: number, nr: string): void => {
  const m: Mat = 'sash#43302a', p: Mat = 'sash#523c34'; q.wall(B, x - 1.7, x + 1.7, -0.5, 5.6, [{ x, w: 1.9, lo: -0.6, hi: 4.6, arch: true }], 0.5, 0.45); for (const s of [-1, 1]) q.box(B, x + s * 1.7 - 0.005, x + s * 1.7 + 0.005, -0.5, 5.6, 0, 0.5); q.on([x, 0.5], [x + 1, 0.5], (g) => archway(g, S, 0, 1.9, 4.6, { rim: 0.18, d: 0.1, key: 0.2 }));
  q.box(m, x - 0.96, x + 0.96, 3.5, 3.72, 0.2, 0.32); q.arc('sash#26282a', x, 3.65, 0, 0.93, 0.18, 0.2, 0, Math.PI, 14); for (const a of [0.52, 1.05, 1.57, 2.09, 2.62]) q.limb(m, [x, 3.7, 0.22], [x + Math.cos(a) * 0.92, 3.68 + Math.sin(a) * 0.9, 0.22], 0.025, 0.025, 4); for (const s of [-1, 1]) { q.box(m, Math.min(x, x + s * 0.96), Math.max(x, x + s * 0.96), -0.5, 3.52, 0.18, 0.23); for (const [a, b] of [[0.35, 1.15], [1.35, 2.3], [2.45, 3.3]]) { q.box(p, x + s * 0.48 - 0.33, x + s * 0.48 + 0.33, a, b, 0.23, 0.26); q.on([x + s * 0.48 - 0.5, 0.26], [x + s * 0.48 + 0.5, 0.26], (g) => field(g, m, 0.22, 0.78, a + 0.05, b - 0.05, 0.02, 0.05)); } q.ball('metal#8c7a4a', [x + s * 0.1, 1.45, 0.29], 0.045, 7); q.on([x + s * 1.42 - 0.5, 0.5], [x + s * 1.42 + 0.5, 0.5], (g) => { g.box(S, 0.24, 0.76, -0.5, 0.75, 0, 0.12, true); pil(g, S, 0.5, 0.36, 0.75, 5.0, 0.1, { flutes: true }); }); }
  q.box('#a29b8e', x - 1.0, x + 1.0, -0.5, 0.13, 0, 0.6, true); q.box(S, x - 1.78, x + 1.78, 5.0, 5.22, 0, 0.66, true); perch(q, S, x, 1.5, 6.78, 1.05, 0.95, 0.34); q.box('#23284a', x + 1.1, x + 1.38, 3.02, 3.26, 0.58, 0.63); letters(q, '#e6e6e2', nr, x + 1.24, 3.14, 0.14, 0.632, 0.24, 0.004, true);
};
/** low part of plain stone with grates over the small windows, rough bands above */
const base = (q: Part, L: number, xs: number[], g: number): void => { for (const [i, x] of xs.entries()) if (i !== g) { grate(q, x - 0.48, x + 0.48, 0.88, 1.12, 0.02, IRON); jamb(q, L0, x, 0.5, 0.85, 2.05, 0.1, 0.04); q.box(S, x - 0.78, x + 0.78, 2.98, 3.16, 0, 0.16, true); q.prism(S, [[x - 0.14, 5.42], [x + 0.14, 5.42], [x + 0.22, 5.95], [x - 0.22, 5.95]], 0, 0.16); for (const s of [-1, 1]) q.box(S, x + s * 0.64 - 0.08, x + s * 0.64 + 0.08, 3.16, 5.5, 0, 0.07); q.box(S, x - 0.72, x + 0.72, 5.4, 5.52, 0, 0.09); } void L; };

export const Nib10 = house({
  key: 'nib10', house: 'context-510', photos: ['commons:Wien 01 Eschenbachgasse a.jpg', 'commons:Eschenbachgasse 03.JPG', 'commons:Eschenbachgasse 02.JPG'], top: 25.55, foot: 2.75, wall: W, trim: S, rough: B, base: L0, sashes: D, ground: { course: 0, foot: [0.4, 0.1, '#aea89d'] },
  sides: [
    { edges: [5], L: 39.57, x: X0, rows: { 1: { bays: { [G0]: null } } }, holes: X0.map((x, i) => (i === G0 ? gate(x) : pit(x))), draw: (q, L) => { dress(q, L, X0, 3); base(q, L, X0, G0); portal(q, X0[G0], '10'); for (const [a, b] of [[7.0, 11.0], [11.8, 23.5]]) quoin(q, S, L, a, b, -1, { w: 0.85, h: 0.44, d: 0.1 }); quoin(q, S, 0, 7.0, 23.5, 1, { w: 0.7, h: 0.44, d: 0.1 }); pipe(q, 0.12, 23.5, '#b5ae9f'); } },
    { edges: [6], L: 3.58, x: [1.79], rise: [[0, 25.5, 1.75, 26.24, 'metal#7c8081'], [1.75, 26.24, 3.58, 25.5, 'metal#7c8081']], rows: { 1: { bays: { 0: { w: 1.24, arch: true, hi: 5.55 } } }, 2: { bays: { 0: null } }, 3: { bays: { 0: null } }, 4: { bays: { 0: null } }, 5: { bays: { 0: { w: 1.1 } } } }, holes: [{ x: 1.79, w: 1.5, lo: 0.75, hi: 2.1, as: 'sash', m: DARK, ring: 0, cols: 3, rows: 2, sill: false }], draw: (q, L) => {
      const c = L / 2, r = 1.42, A = [-0.55, 0.55], E = [-1.12, -0.13, 0.13, 1.12], R = roundBay(q, { c, r, z: 0.02, open: 1.6, wall: W, trim: S, sash: D, y0: 6.3, y1: 20.9, floors: [[7.95, 10.5], [12.7, 15.25], [17.45, 19.95]], at: [[-0.55, 1.1], [0.55, 1.1]], shell: 1.1 });
      eaves(q, L, 25.54, 0.7, 0.4, -0.8, 'metal#75797a'); corbels(q, S, 0, L, 23.98, 24.64, 0.76, 0.72, 0.24); blocks(q, S, 0, L, 23.76, 23.9, 0.14, 0.2, 0.1); jamb(q, S, c, 0.55, 21.4, 23.35, 0.15, 0.07);
      for (const [a, b, e] of [[6.2, 6.38, 0.2], [6.38, 6.66, 0.34], [7.66, 7.84, 0.16], [10.72, 10.86, 0.1], [11.2, 11.36, 0.2], [11.36, 11.62, 0.34], [15.35, 15.5, 0.1], [16.1, 16.26, 0.2], [16.26, 16.5, 0.34], [20.05, 20.2, 0.1], [20.5, 20.66, 0.2], [20.66, 20.9, 0.34]]) R.rim(a, b, e, S);
      for (const y of [6.66, 11.62, 16.5, 20.9]) { const n = y > 20 ? 0.12 : 0; R.rim(y, y + 0.12, 0.14, S); R.rim(y + 0.72, y + 0.88, 0.2, S); if (n) turned(q, S, c, 0.02, -1.6, 1.6, 14, [[r + 0.3, 20.9], [0.1, 20.96]]); for (const a of E) R.face(a, (g) => g.box(S, 0.86, 1.14, y, y + 0.88, -0.12, 0.2, true)); for (const a of A) R.face(a, (g) => { for (let k = 0; k < 4; k++) g.baluster(S, 1 + (k - 1.5) * 0.2, 0.08, y + 0.12, y + 0.72, 0.07); }); }
      for (const [y0, y1] of [[7.84, 10.72], [12.5, 15.35], [17.38, 20.05]] as const) for (const a of E) { const p = R.at(a, 0.05); col(q, S, p[0], p[1], y0, y1, 0.13, { ionic: true }); }
      for (let k = -6; k <= 6; k++) R.face(k * 0.25, (g) => { g.detail(0.08, () => { g.arc(S, 1, 11.03, 0.07, 0.13, 0, 0.05, 0, Math.PI * 2, 7); g.box(S, 0.93, 1.07, 6.08, 6.2, -0.05, 0.18); }); });
      for (const s of [-1, 1]) { bracket(q, S, c + s * 1.05, 4.75, 6.2, 0, 1.05, 0.34); q.box(S, c + s * 1.05 - 0.2, c + s * 1.05 + 0.2, 4.55, 4.75, 0, 0.16, true); } for (const [a, b] of [[6.7, 11.0], [11.7, 23.5]]) { quoin(q, S, 0, a, b, 1, { w: 0.4, h: 0.44, d: 0.1 }); quoin(q, S, L, a, b, -1, { w: 0.4, h: 0.44, d: 0.1 }); }
      for (const s of [-1, 1]) q.box(S, c + s * 0.7 - 0.08, c + s * 0.7 + 0.08, 3.16, 4.93, 0, 0.08); q.arc(S, c, 4.93, 0.62, 0.78, 0, 0.08, 0, Math.PI, 14); q.box(S, c - 0.86, c + 0.86, 2.98, 3.16, 0, 0.16, true); jamb(q, L0, c, 0.75, 0.75, 2.1, 0.12, 0.05); grate(q, c - 0.74, c + 0.74, 0.78, 1.26, 0.02, IRON);
    } },
    { edges: [7], L: 22.43, x: X1, rows: { 1: { bays: { [G1]: null } } }, holes: X1.map((x, i) => (i === G1 ? gate(x) : pit(x))), draw: (q, L) => { dress(q, L, X1, 6); base(q, L, X1, G1); portal(q, X1[G1], '8'); for (const [a, b] of [[7.0, 11.0], [11.8, 23.5]]) quoin(q, S, 0, a, b, 1, { w: 0.85, h: 0.44, d: 0.1 }); pipe(q, L - 0.12, 23.5, '#b5ae9f'); } },
  ],
  rows: plainRow([[2.75, 6.2, 3.16, 5.4], [6.2, 11.62, V[0][0], V[0][1]], [11.62, 16.5, V[1][0], V[1][1]], [16.5, 20.95, V[2][0], V[2][1]], [20.95, 25.55, V[3][0], V[3][1]]], { w: 1.12, frame: 0, sash: [2, 2], sill: false, face: 'plain' }, [{ w: 1.12, face: 'rough', course: 0.46, len: 1.5, deep: 0.09, wall: B }, { arch: true }, {}, { w: 1.1 }, { w: 1.06 }]),
  members: [{ is: 'belt', y: [2.7, 2.94], d: 0.18 }, { is: 'cornice', y: [6.16, 6.66], d: 0.44, under: 'none' }, { is: 'belt', y: [7.66, 7.86], d: 0.16 }, { is: 'belt', y: [10.95, 11.02], d: 0.08 }, { is: 'cornice', y: [11.26, 11.62], d: 0.36, under: 'none' }, { is: 'belt', y: [12.48, 12.7], d: 0.16 }, { is: 'belt', y: [16.62, 16.86], d: 0.2 }, { is: 'belt', y: [20.95, 21.3], d: 0.24 }, { is: 'belt', y: [23.6, 23.76], d: 0.14 }, { is: 'cornice', y: [24.66, 25.55], d: 0.95, under: 'none' }],
});
