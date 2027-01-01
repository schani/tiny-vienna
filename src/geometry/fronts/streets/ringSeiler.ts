import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { letters, type Hole } from './herrengassePieces';
import { cartouche, high } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { hood } from './ringHegel';
import { arches, archway, blocks, col, field, gable, OAK, PartOf, pil, quoin, scrolls, shell, swagged, terrace, trellis, WHITE } from './ringPieces';
import { eaves, even, house, type Side } from './viertelKit';

/** Corners between Seilerstätte and Hegelgasse: Fichtegasse 1 and 1a, Himmelpfortgasse 26 and 29, Johannesgasse 22; after photographs of Commons in which some of them stand further back, see photos.md. */

const step = (edge: number, L: number): Side => ({ edges: [edge], L, x: [] });

// ---------------------------------------------------------------- Seilerstätte 17 with Fichtegasse 1: grey-cream; hoods that swing up over arched windows, brackets with leaves under the eaves; at the corner a bay with a round balcony over the way down to the trattoria

const T1: Mat = '#c5bfb2', T1b: Mat = '#cec8bb', F17 = even(1.75, 20.05, 7), S17 = even(1.7, 18.2, 6);
const side17 = (q: Part, L: number, xs: number[]): void => {
  const S = T1b; for (const x of xs) {
    archway(q, S, x, 1.2, 11.35, { rim: 0.2, d: 0.12, key: 0.2, impost: 0.2 }); for (const s of [-1, 1]) { bracket(q, S, x + s * 0.92, 10.9, 11.75, 0, 0.36, 0.2); q.box(S, x + s * 0.92 - 0.1, x + s * 0.92 + 0.1, 8.3, 10.9, 0, 0.08); q.box(S, x + s * 0.86 - 0.24, x + s * 0.86 + 0.24, 11.75, 11.9, 0, 0.46, true); } shell(q, S, x, 11.82, 0.72, 0.5, 0.48, 0.16); shell(q, 'metal#7d8483', x, 11.98, 0.75, 0.52, 0.52, 0.03); cartouche(q, S, x, 11.55, 0.55, 0.1); q.box(S, x - 0.95, x + 0.95, 8.05, 8.2, 0, 0.18, true);
    for (const s of [-1, 1]) { bracket(q, S, x + s * 0.86, 15.75, 16.35, 0, 0.32, 0.18); q.prism(S, s < 0 ? [[x - 1.05, 16.35], [x - 0.12, 16.35], [x - 0.3, 16.86], [x - 1.05, 16.5]] : [[x + 0.12, 16.35], [x + 1.05, 16.35], [x + 1.05, 16.5], [x + 0.3, 16.86]], 0, 0.4); } mask(q, S, x, 16.5, 0.1, 0.3); q.box(S, x - 0.88, x + 0.88, 13.38, 13.52, 0, 0.18, true);
    q.box(S, x - 0.72, x + 0.72, 19.72, 19.86, 0, 0.12, true); for (const s of [-1, 1]) bracket(q, S, x + s * 0.78, 19.75, 20.12, 0, 0.26, 0.2);
    q.box(S, x - 0.78, x + 0.78, 22.62, 22.76, 0, 0.13, true); mask(q, S, x, 22.86, 0.1, 0.28); q.detail(0.1, () => { for (const s of [-1, 1]) scrolls(q, S, x + (s < 0 ? -0.75 : 0.25), x + (s < 0 ? -0.25 : 0.75), 22.92, 0.2); });
    // small windows in the frieze between the brackets
    q.pane({ x, w: 0.95, lo: 23.75, hi: 24.3 }, 0.03, WHITE, 2, 1, 0.05); field(q, S, x - 0.62, x + 0.62, 23.62, 24.42, 0.08, 0.12);
  }
  for (let k = 0, n = Math.round((L - 0.4) / 1.05); k <= n; k++) { const x = 0.2 + (k * (L - 0.4)) / n; bracket(q, S, x, 23.7, 24.65, 0, 0.72, 0.3); q.box(S, x - 0.09, x + 0.09, 24.05, 24.3, 0, 0.78, true); } eaves(q, L, 25.3, 0.95, 0.45, -0.8, 'metal#6f7674');
};
const low17 = (xs: number[], as: Record<number, 'shop' | 'door'>): Hole[] => xs.map((x, i): Hole => (as[i] === 'door' ? { x, w: 1.7, lo: -1, hi: 2.95, as: 'door', m: OAK, light: 'glass', ring: 0.12, deep: 0.5 } : { x, w: 1.6, lo: 0.35, hi: 2.75, as: 'glazed', kind: 'restaurant', m: 'sash#3a2a20', ring: 0.08 }));
const oval17 = (q: Part, x: number): void => { q.limb('iron#26282b', [x, 4.1, 0], [x, 4.1, 1.35], 0.02, 0.02, 5); for (const t of [-1, 1]) q.on(t < 0 ? [x - 0.04, 0.2] : [x + 0.04, 1.4], t < 0 ? [x - 0.04, 1.4] : [x + 0.04, 0.2], (p, l) => { const e = (r: number, z: number, m: Mat): void => { const n = 18; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2; p.quad(m, [l / 2, 3.65, z], [l / 2 + Math.cos(a) * 0.6 * r, 3.65 + Math.sin(a) * 0.42 * r, z], [l / 2 + Math.cos(b) * 0.6 * r, 3.65 + Math.sin(b) * 0.42 * r, z], [l / 2, 3.65, z]); } }; e(1, 0, '#1f1f20'); e(0.92, 0.006, '#e6e4dc'); letters(p, '#1f1f20', 'SALIERI', l / 2, 3.66, 0.2, 0.012, 0.88, 0.004, true); letters(p, '#1f1f20', 'PIZZERIA', l / 2, 3.88, 0.09, 0.012, 0.5, 0.004, true); letters(p, '#1f1f20', 'TRATTORIA', l / 2, 3.45, 0.09, 0.012, 0.55, 0.004, true); }); };
export const Fi1 = house({
  key: 'fi1', house: 'w185198111', photos: ['commons:Fichtegasse 02.JPG'], top: 25.3, foot: 3.1, wall: T1, trim: T1b, rough: T1, base: T1, sashes: WHITE, ground: { course: 0.44, len: 1.7, deep: 0.05, from: 0.7, to: 2.95, foot: [0.7, 0.1, '#a9a396'] },
  sides: [
    { edges: [12], L: 7.12, x: [1.9, 5.2], holes: low17([1.9, 5.2], {}), draw: (q, L) => side17(q, L, [1.9, 5.2]) }, step(11, 1.74),
    { edges: [6], L: 19.9, x: S17, holes: low17(S17, { 2: 'door' }), draw: (q, L) => { side17(q, L, S17); oval17(q, 17.2); } },
    { edges: [5, 4, 3, 2, 1], L: 3.83, x: [1.91], rows: { 2: { bays: { 0: null } }, 3: { bays: { 0: null } } }, holes: [{ x: 1.91, w: 1.5, lo: -1, hi: 2.35, as: 'glazed', kind: 'restaurant', m: 'sash#26201c', ring: 0, deep: 0.7 }], draw: (q, L) => {
      const S = T1b, c = L / 2, E = 1.12; q.box('#1d1c1c', c - 1.35, c + 1.35, 2.42, 2.95, 0, 0.98, true); letters(q, '#e9e6dc', 'SALIERI', c, 2.68, 0.36, 0.985, 2.4, 0.012, true); q.box(T1, c - E, c - 0.78, -0.6, 2.42, 0, 0.92, true); q.box(T1, c + 0.78, c + E, -0.6, 2.42, 0, 0.92, true);
      // the bay, from the storey over the door to the balcony on its roof
      const e = new PartOf(q, 0), p = e.q; for (const [a, b, l] of [[[c - E, 0], [c - E, 0.96], 0.96], [[c - E, 0.96], [c + E, 0.96], 2 * E], [[c + E, 0.96], [c + E, 0], 0.96]] as Array<[[number, number], [number, number], number]>) p.on(a, b, (g) => {
        const wide = l > 1, w = wide ? 1.5 : 0.42, m = l / 2, wins = [{ x: m, w, lo: 3.6, hi: 5.9 }, { x: m, w, lo: 8.3, hi: 11.5, arch: wide }, { x: m, w, lo: 13.5, hi: 16.0 }]; high(g, T1, 0, l, 2.95, 17.1, wins, 0.2); for (const v of wins) g.pane(v, -0.15, WHITE, wide ? 2 : 1, 2, 0.07);
        for (const y of [3.05, 6.35]) g.box(S, -0.04, l + 0.04, y, y + 0.22, 0, 0.12, true); g.detail(0.08, () => { for (let y = 3.45; y < 6.2; y += 0.44) for (const [u, v] of [[0.02, m - w / 2 - 0.08], [m + w / 2 + 0.08, l - 0.02]]) if (v - u > 0.05) g.box(T1, u, v, y, y + 0.4, 0, 0.05); });
        if (wide) { for (const s of [-1, 1]) { pil(g, S, m + s * 0.94, 0.28, 8.1, 11.9, 0.14, { leafy: true }); pil(g, S, m + s * 0.94, 0.28, 13.2, 16.3, 0.14, { leafy: true }); g.detail(0.08, () => { for (let k = 0; k < 6; k++) g.ball(S, [m + s * 0.94, 15.6 - k * 0.24, 0.16], 0.07 - k * 0.007, 5); }); } archway(g, S, m, 1.5, 11.5, { rim: 0.14, d: 0.1, key: 0.3 }); g.box(S, m - 0.12, m + 0.12, 16.02, 16.4, 0, 0.26, true); }
        g.box(S, -0.06, l + 0.06, 11.95, 12.25, 0, 0.26, true); g.box(S, -0.1, l + 0.1, 12.25, 12.4, 0, 0.36, true); if (wide) shell(g, S, m, 12.3, 1.2, 0.42, 0.42, 0.14); g.box(S, -0.06, l + 0.06, 16.35, 16.8, 0, 0.2, true); g.box(S, -0.12, l + 0.12, 16.8, 17.0, 0, 0.36, true); });
      p.box('metal#7d8483', c - E - 0.1, c + E + 0.1, 17.0, 17.12, 0, 1.06, true); for (const s of [-1, 1]) p.box(S, c + s * E - 0.17, c + s * E + 0.17, 17.1, 18.05, 0.68, 1.06, true); trellis(p, c - E + 0.17, c + E - 0.17, 17.12, 0.82, 0.9); for (const s of [-1, 1]) p.on([c + s * E, 0], [c + s * E, 0.7], (g, l) => trellis(g, 0, l, 17.12, 0.82, 0)); e.done();
      // round balcony of the first floor
      const n = 12, r = 1.95, pt = (k: number, u: number): [number, number] => { const a = Math.PI - (k / n) * Math.PI; return [c + Math.cos(a) * u, Math.sin(a) * u * 0.98 + 0.05]; }; for (let k = 0; k < n; k++) { const [a, b, i, j] = [pt(k, r), pt(k + 1, r), pt(k, 0.4), pt(k + 1, 0.4)]; q.quad(S, [i[0], 7.55, i[1]], [a[0], 7.55, a[1]], [b[0], 7.55, b[1]], [j[0], 7.55, j[1]]); q.quad(S, [i[0], 6.75, i[1]], [j[0], 6.75, j[1]], [b[0], 7.25, b[1]], [a[0], 7.25, a[1]]); q.on(a, b, (p2, l) => { p2.box(S, 0, l, 7.25, 7.55, -0.1, 0); p2.box(S, 0, l, 7.4, 7.55, 0, 0.07); trellis(p2, 0, l, 7.55, 1.0, -0.06); }); }
      // chamfer over the bay
      const x = c; for (const s of [-1, 1]) { bracket(q, S, x + s * 1.1, 19.55, 20.12, 0, 0.28, 0.24); quoinless(q, x + s * 1.35); } q.box(S, x - 0.78, x + 0.78, 22.62, 22.76, 0, 0.13, true); mask(q, S, x, 22.88, 0.1, 0.3); q.pane({ x, w: 1.0, lo: 23.75, hi: 24.3 }, 0.03, WHITE, 2, 1, 0.05); field(q, S, x - 0.65, x + 0.65, 23.62, 24.42, 0.08, 0.12); for (const u of [-1.55, -0.85, 0.85, 1.55]) { bracket(q, S, c + u, 23.7, 24.65, 0, 0.72, 0.3); } eaves(q, L, 25.3, 0.95, 0.45, -0.8, 'metal#6f7674'); q.box(S, 0.2, L - 0.2, 25.3, 26.2, -0.5, -0.1, true);
    } },
    { edges: [0], L: 21.88, x: F17, holes: low17(F17, { 5: 'door' }), draw: (q, L) => { side17(q, L, F17); oval17(q, 1.0); oval17(q, 15.1); awning(q, { m: 'cloth#8a8478', d: 2.6, drop: 0.9, valance: 0.25, cheeks: false }, 1.9, 14.6, 3.2, 0.06); } },
  ],
  rows: plainRow([[3.1, 7.2, 3.6, 5.9], [7.2, 12.9, 8.3, 11.35], [12.9, 17.3, 13.6, 15.75], [17.3, 20.4, 17.7, 19.65], [20.4, 25.3, 20.75, 22.55]], { w: 1.2, frame: 0.14, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.44, len: 1.7, deep: 0.05, frame: 0.05 }, { arch: true, frame: 0, face: 'joints', course: 0.4, len: 60, deep: 0.014 }, { face: 'joints', course: 0.4, len: 60, deep: 0.014 }, { face: 'joints', course: 0.4, len: 60, deep: 0.02 }, { frame: 0.12 }]),
  members: [{ is: 'cornice', y: [2.95, 3.25], d: 0.16, under: 'none' }, { is: 'belt', y: [6.35, 6.5], d: 0.1 }, { is: 'cornice', y: [6.95, 7.45], d: 0.34, under: 'none' }, { is: 'belt', y: [12.9, 13.05], d: 0.12 }, { is: 'cornice', y: [20.1, 20.55], d: 0.4, under: 'none' }, { is: 'belt', y: [23.35, 23.52], d: 0.1 }, { is: 'cornice', y: [24.65, 25.3], d: 0.95, under: 'none' }],
});
function quoinless(q: Part, x: number): void { q.detail(0.1, () => { for (let y = 17.4; y < 19.5; y += 0.4) q.box(T1, x - 0.35, x + 0.35, y, y + 0.37, 0, 0.03); }); }

// ---------------------------------------------------------------- Fichtegasse 1a with Schellinggasse 12: weathered grey-ochre stone; ends that stand out between blocks, gables on consoles in the main storey, close brackets

const O1: Mat = '#b7ad9c', O1b: Mat = '#c0b7a6', X13 = even(1.75, 14.1, 5), X3a = [1.6, 5.2, 8.85, 12.45];
const side1a = (q: Part, L: number, xs: number[], o: { ends?: boolean } = {}): void => {
  const S = O1b; for (const x of xs) {
    if (o.ends) { for (const s of [-1, 1]) { col(q, S, x + s * 0.92, 0.2, 8.05, 10.85, 0.13, { leafy: true, block: 0.6 }); } q.box(S, x - 1.15, x + 1.15, 10.85, 11.2, 0, 0.42, true); gable(q, S, O1, x, 11.2, 1.25, 0.55, 0.5); } else hood(q, S, O1, x, 10.65, 'gable', { half: 0.98, h: 0.5, out: 0.46 });
    hood(q, S, O1, x, 15.2, o.ends ? 'bow' : 'slab', { half: 0.95, h: 0.42, out: 0.42 }); q.balustrade(S, x - 0.62, x + 0.62, 7.42, 0.5, 0.06, 0.2, 0.17); q.box(S, x - 0.85, x + 0.85, 7.94, 8.08, 0, 0.2, true); q.box(S, x - 0.85, x + 0.85, 12.75, 12.9, 0, 0.18, true); q.box(S, x - 0.75, x + 0.75, 17.62, 17.76, 0, 0.13, true); q.prism(S, [[x - 0.13, 19.5], [x + 0.13, 19.5], [x + 0.18, 19.95], [x - 0.18, 19.95]], 0, 0.18); q.prism(S, [[x - 0.15, 6.0], [x + 0.15, 6.0], [x + 0.21, 6.5], [x - 0.21, 6.5]], 0, 0.2); }
  if (o.ends) for (const [x, s] of [[0, 1], [L, -1]] as const) { quoin(q, S, x, 7.4, 11.9, s, { w: 0.55, h: 0.44, d: 0.1 }); quoin(q, S, x, 12.7, 16.6, s, { w: 0.55, h: 0.44, d: 0.1 }); quoin(q, S, x, 17.4, 20.6, s, { w: 0.55, h: 0.44, d: 0.1 }); }
  q.detail(0.1, () => { for (let v = 0.5; v < L - 0.3; v += 1.1) { stucco(q, S, v, 21.35, 0.3); } }); for (let k = 0, n = Math.max(1, Math.round((L - 0.3) / 0.6)); k <= n; k++) bracket(q, S, 0.15 + (k * (L - 0.3)) / n, 21.85, 22.7, 0, 0.62, 0.2); eaves(q, L, 23.4, 0.85, 0.35, -0.8, 'metal#6c7371');
};
const low1a = (xs: number[], door = -1): Hole[] => [...xs.map((x, i): Hole => (i === door ? { x, w: 1.8, lo: -1, hi: 5.2, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, wedge: 0.6, deep: 0.55 } : { x, w: 1.3, lo: 2.5, hi: 5.2, arch: true, as: 'sash', m: 'sash#4d463c', ring: 0, wedge: 0.55, cols: 2, rows: 2, sill: true })), ...xs.flatMap((x, i): Hole[] => (i === door ? [] : [{ x, w: 0.95, lo: 0.55, hi: 1.35, as: 'slot', ring: 0 }]))];
const flat1a = (edge: number, L: number, xs: number[], door = -1, ends = false): Side => ({ edges: [edge], L, x: xs, holes: low1a(xs, door), draw: (q, l) => side1a(q, l, xs, { ends }) });
export const Fi1a = house({
  key: 'fi1a', house: 'r2468820', photos: ['commons:Fichtegasse 02.JPG'], top: 23.4, foot: 6.95, wall: O1, trim: O1b, rough: O1, base: O1, sashes: 'sash#4d463c', ground: { course: 0.46, len: 1.05, deep: 0.09, from: 1.9, to: 6.7, foot: [1.75, 0.16, '#a39a8a'] },
  sides: [flat1a(15, 3.44, [1.72], -1, true), step(14, 0.96), flat1a(13, 15.84, X13, 2), step(12, 0.97), flat1a(11, 3.59, [1.8], -1, true), step(9, 1.33), flat1a(8, 3.37, [1.68], -1, true), step(7, 1.38), flat1a(5, 3.4, [1.7], -1, true), step(4, 0.78), flat1a(3, 14.06, X3a, 1), step(2, 0.78), flat1a(1, 3.84, [1.9], -1, true)],
  rows: plainRow([[6.95, 12.0, 8.05, 10.65], [12.0, 16.75, 12.95, 15.2], [16.75, 23.4, 17.8, 19.5]], { w: 1.25, frame: 0.16, sash: [2, 2], sill: false }),
  members: [{ is: 'cornice', y: [6.7, 7.35], d: 0.4, under: 'teeth' }, { is: 'cornice', y: [11.95, 12.35], d: 0.26, under: 'none' }, { is: 'cornice', y: [16.75, 17.2], d: 0.3, under: 'none' }, { is: 'belt', y: [20.75, 20.95], d: 0.14 }, { is: 'cornice', y: [22.7, 23.4], d: 0.86, under: 'none' }],
});

// ---------------------------------------------------------------- Himmelpfortgasse 26 with Hegelgasse 1: sand yellow like its neighbour; piers of cut blocks and smooth ones at the corner, a balcony on scrolls over them, columns beside the windows of the main storey

const HP: Mat = '#d3c8a6', HPb: Mat = '#dbd1b2', HPo: Mat = '#c9ad72', X12 = even(1.6, 27.7, 9), X14 = even(1.7, 21.7, 7);
const side26 = (q: Part, L: number, xs: number[], corner: number[]): void => {
  const S = HPb; for (const [i, x] of xs.entries()) { const c = corner.includes(i);
    for (let k = 0; k < 2; k++) for (const s of [-1, 1]) for (let y = 6.35; y < 8.7; y += 0.5) if (k === 0) q.box(S, x + s * 0.9 - 0.16, x + s * 0.9 + 0.16, y, y + 0.32, 0, 0.13, true); q.prism(S, [[x - 0.14, 8.75], [x + 0.14, 8.75], [x + 0.2, 9.25], [x - 0.2, 9.25]], 0, 0.2);
    if (c) { for (const s of [-1, 1]) col(q, S, x + s * 0.9, 0.22, 10.9, 13.5, 0.14, { ionic: true, block: 0.5 }); q.box(S, x - 1.2, x + 1.2, 13.5, 13.85, 0, 0.42, true); shell(q, S, x, 13.85, 1.15, 0.5, 0.5, 0.16); } else hood(q, S, HP, x, 13.3, 'slab', { half: 0.98, h: 0.5, out: 0.48 });
    q.balustrade(S, x - 0.62, x + 0.62, 10.35, 0.42, 0.06, 0.2, 0.17); q.box(S, x - 0.9, x + 0.9, 10.78, 10.92, 0, 0.18, true); hood(q, S, HP, x, 17.45, 'bow', { half: 0.98, h: 0.42, out: 0.46 }); q.box(S, x - 0.88, x + 0.88, 15.2, 15.36, 0, 0.18, true); hood(q, S, HP, x, 21.45, 'slab', { half: 0.88, h: 0.34, out: 0.34, relief: false }); q.box(S, x - 0.85, x + 0.85, 19.4, 19.55, 0, 0.16, true); }
  for (let k = 0, n = Math.round((L - 0.3) / 0.66); k <= n; k++) bracket(q, S, 0.15 + (k * (L - 0.3)) / n, 23.85, 24.45, 0, 0.56, 0.2); eaves(q, L, 25.3, 0.95, 0.4, -0.8, 'metal#747b78');
};
const pier26 = (q: Part, x: number, w: number, smooth: boolean): void => { if (smooth) { pil(q, HPb, x, w, 1.35, 4.75, 0.2, {}); q.box(HPb, x - w / 2 - 0.1, x + w / 2 + 0.1, -0.6, 1.35, 0, 0.3, true); } else { for (let k = 0; k < 8; k++) q.box(HPo, x - w / 2 + (k % 2 ? 0.08 : 0), x + w / 2 - (k % 2 ? 0.08 : 0), 0.85 + k * 0.49, 0.85 + k * 0.49 + 0.4, 0, k % 2 ? 0.1 : 0.18, true); q.box(HPo, x - w / 2 - 0.05, x + w / 2 + 0.05, -0.6, 0.8, 0, 0.22, true); } };
const low26 = (xs: number[], as: Record<number, Hole['kind'] | 'door'> = {}): Hole[] => xs.map((x, i): Hole => { const k = as[i]; return k === 'door' ? { x, w: 1.8, lo: -1, hi: 4.4, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.14, deep: 0.5 } : { x, w: 1.75, lo: k ? 0.35 : 0.95, hi: 4.45, as: k ? 'shop' : 'sash', kind: k ?? 'generic', m: 'sash#3d3228', ring: 0.06, cols: 2, rows: 3 }; });
export const Hi26 = house({
  key: 'hi26', house: 'context-79', photos: ['commons:Wien 01 Hegelgasse a.jpg'], top: 25.3, foot: 5.6, wall: HP, trim: HPb, rough: HP, base: HP, sashes: 'sash#5a4632', ground: { course: 0.49, len: 1.2, deep: 0.04, from: 0.85, to: 4.7, foot: [0.8, 0.1, '#b5a988'] },
  sides: [
    { edges: [12], L: 29.41, x: X12, holes: low26(X12, { 2: 'door', 7: 'shoes', 8: 'shoes' }), draw: (q, L) => { side26(q, L, X12, [7, 8]); for (let i = 0; i < 9; i++) pier26(q, i ? (X12[i] + X12[i - 1]) / 2 : 0.35, i ? 0.95 : 0.6, i > 6); pier26(q, L - 0.42, 0.7, true); terrace(q, HPb, X12[7] - 1.3, X12[8] + 1.1, 10.3, 1.0, [X12[7] - 1.0, (X12[7] + X12[8]) / 2, X12[8] + 0.8], { drop: 0.9, w: 0.36, h: 0.82 }); } },
    { edges: [13], L: 0.76, x: [], draw: (q, L) => { q.box(HPb, 0, L, -0.6, 4.75, 0, 0.12, true); } },
    { edges: [14], L: 23.43, x: X14, holes: low26(X14, { 0: 'shoes', 1: 'shoes', 2: 'shoes', 4: 'door' }), draw: (q, L) => { side26(q, L, X14, [0, 1]); for (let i = 0; i < 7; i++) pier26(q, i ? (X14[i] + X14[i - 1]) / 2 : 0.42, i ? 0.95 : 0.7, i < 3); terrace(q, HPb, X14[0] - 1.1, X14[1] + 1.3, 10.3, 1.0, [X14[0] - 0.8, (X14[0] + X14[1]) / 2, X14[1] + 1.0], { drop: 0.9, w: 0.36, h: 0.82 }); letters(q, '#2c5a3c', 'GEA', X14[1], 5.02, 0.5, 0.06, 1.3, 0.05, false); } },
  ],
  rows: plainRow([[5.6, 9.8, 6.25, 8.65], [9.8, 14.5, 10.95, 13.3], [14.5, 18.7, 15.4, 17.45], [18.7, 25.3, 19.6, 21.45]], { w: 1.2, frame: 0.16, sash: [2, 2], sill: false, face: 'joints', course: 0.4, len: 60, deep: 0.012 }, [{ course: 0.5, len: 1.3, deep: 0.05, frame: 0.08 }, {}, {}, { face: 'plain' }]),
  members: [{ is: 'cornice', y: [4.75, 5.05], d: 0.24, under: 'none' }, { is: 'belt', y: [5.45, 5.65], d: 0.12 }, { is: 'cornice', y: [9.4, 9.95], d: 0.5, under: 'corbels', step: 0.5 }, { is: 'belt', y: [15.0, 15.15], d: 0.1 }, { is: 'cornice', y: [18.7, 19.1], d: 0.3, under: 'none' }, { is: 'belt', y: [23.3, 23.5], d: 0.1 }, { is: 'cornice', y: [24.45, 25.3], d: 0.96, under: 'none' }],
});

// ---------------------------------------------------------------- Himmelpfortgasse 29 with Hegelgasse 4: white with rough blocks below; bow-shaped hoods; at the corner the upper storeys stand over a porch into which the way in of an insurance company leads

const AC: Mat = '#d0cdc4', ACb: Mat = '#d9d6ce', ACr: Mat = '#c8c4ba', X4h = [1.7, 4.75, 7.8, 10.85, 13.9], X11h = even(1.35, 24.7, 9), PX = 6.4, PZ = 3.1;
const orn29 = (q: Part, xs: number[]): void => { const S = ACb; for (const x of xs) {
  q.prism(S, [[x - 0.14, 8.05], [x + 0.14, 8.05], [x + 0.2, 8.5], [x - 0.2, 8.5]], 0, 0.18); hood(q, S, AC, x, 12.7, 'bow', { half: 1.0, h: 0.48, out: 0.48 }); q.box(S, x - 0.88, x + 0.88, 10.15, 10.3, 0, 0.18, true); for (const s of [-1, 1]) pil(q, S, x + s * 0.84, 0.22, 10.3, 12.75, 0.1, {}); hood(q, S, AC, x, 17.0, 'gable', { half: 0.95, h: 0.4, out: 0.42 }); q.box(S, x - 0.85, x + 0.85, 14.75, 14.9, 0, 0.17, true); hood(q, S, AC, x, 21.0, 'slab', { half: 0.85, h: 0.28, out: 0.3, relief: false }); q.box(S, x - 0.8, x + 0.8, 19.0, 19.12, 0, 0.14, true); } };
const crown29 = (q: Part, L: number, from = 0): void => { const S = ACb, l = L - from; for (let k = 0, n = Math.max(1, Math.round((l - 0.3) / 0.8)); k <= n; k++) bracket(q, S, from + 0.15 + (k * (l - 0.3)) / n, 23.7, 24.35, 0, 0.58, 0.22); };
const low29 = (xs: number[]): Hole[] => [...xs.map((x): Hole => ({ x, w: 1.3, lo: 1.55, hi: 4.35, arch: true, as: 'sash', m: 'sash#4a4d4e', ring: 0, wedge: 0.45, cols: 2, rows: 2, sill: true }))];
const rows29 = plainRow([[5.3, 9.3, 5.95, 7.95], [9.3, 14.2, 10.35, 12.7], [14.2, 18.4, 14.95, 17.0], [18.4, 25.2, 19.15, 21.0]], { w: 1.2, frame: 0.15, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.42, len: 1.4, deep: 0.05, frame: 0.08 }, {}, {}, {}]);
/** the storeys that hang over the porch, drawn on a strip of its own */
const over29 = (p: Part, l: number, xs: number[]): void => { const S = ACb; high(p, AC, 0, l, 4.9, 25.2, xs.flatMap((x) => [[5.95, 7.95], [10.35, 12.7], [14.95, 17.0], [19.15, 21.0]].map(([lo, hi]) => ({ x, w: 1.2, lo, hi }))), 0.3); for (const x of xs) for (const [lo, hi] of [[5.95, 7.95], [10.35, 12.7], [14.95, 17.0], [19.15, 21.0]]) { p.pane({ x, w: 1.2, lo, hi }, -0.2, WHITE, 2, 2, 0.07); field(p, S, x - 0.75, x + 0.75, lo - 0.02, hi + 0.15, 0.07, 0.14); } orn29(p, xs);
  p.detail(0.08, () => blocksOf(p, l, xs)); for (const [y0, y1, d] of [[4.9, 5.45, 0.3], [9.0, 9.35, 0.3], [9.35, 9.5, 0.42], [14.1, 14.4, 0.2], [18.3, 18.65, 0.28], [23.4, 23.55, 0.1], [24.35, 24.8, 0.75], [24.8, 25.2, 0.95]]) p.box(S, 0, l, y0, y1, 0, d, true); crown29(p, l); };
const blocksOf = (p: Part, l: number, xs: number[]): void => { for (let y = 5.55; y < 8.8; y += 0.42) { let v = 0.02; for (const x of [...xs, l + 0.75]) { const e = Math.min(l - 0.02, x - 0.78); if (e - v > 0.1) p.box(AC, v, e, y, y + 0.37, 0, 0.05); v = x + 0.78; } } };
export const Hi29 = house({
  key: 'hi29', house: 'context-213', photos: ['commons:Acredia Versicherung AG.jpg', 'commons:Wien 01 Hegelgasse a.jpg'], top: 25.2, foot: 5.3, wall: AC, trim: ACb, rough: ACr, base: ACr, sashes: WHITE, ground: { trim: ACb, course: 0.38, len: 60, deep: 0.07, from: 0.75, to: 4.75, foot: [0.7, 0.1, '#bdb9ae'] },
  sides: [
    { edges: [4], L: 17.17, x: X4h, holes: low29(X4h), draw: (q, L) => {
      orn29(q, X4h); crown29(q, L); eaves(q, L, 25.2, 0.9, 0.5, -0.8, 'metal#767d7b'); const S = ACb;
      // over the porch: front, side towards Hegelgasse, ceiling and roof
      q.on([L, 0], [L + PX, 0], (p, l) => over29(p, l, [1.65, 4.7])); q.on([L + PX, 0], [L + PX, -PZ], (p, l) => { over29(p, l, [1.55]); p.wall(ACr, 0, l, -1, 4.9, [{ x: 1.75, w: 1.3, lo: 1.55, hi: 4.35, arch: true }], 0, 0.3); p.pane({ x: 1.75, w: 1.3, lo: 1.55, hi: 4.35, arch: true }, -0.2, 'sash#4a4d4e', 2, 2, 0.07);
        // From the covered porch one sees the inside of this arched side light.
        p.on([l, -0.3], [0, -0.3], (inside) => {
          const opening = { x: l - 1.75, w: 1.3, lo: 1.55, hi: 4.35, arch: true };
          inside.wall(ACr, 0, l, -1, 4.9, [opening], 0, 0);
          inside.pane(opening, -0.08, 'sash#4a4d4e', 2, 2, 0.07);
        });
      }); q.quad('#dcdad3', [L, 4.9, -PZ], [L + PX, 4.9, -PZ], [L + PX, 4.9, 0], [L, 4.9, 0]); for (const z of [-0.8, -1.9]) q.box('#dcdad3', L, L + PX, 4.6, 4.9, z - 0.18, z + 0.18, true);
      q.quad('metal#767d7b', [L - 0.6, 25.2, 0.9], [L + PX + 0.9, 25.2, 0.9], [L + PX - 3.0, 27.4, -PZ - 1.4], [L - 0.6, 27.4, -PZ - 1.4]); q.quad('metal#767d7b', [L + PX + 0.9, 25.2, 0.9], [L + PX + 0.9, 25.2, -PZ - 1.4], [L + PX - 3.0, 27.4, -PZ - 1.4], [L + PX - 3.0, 27.4, -PZ - 1.4]);
      q.box(ACr, L + PX - 1.15, L + PX, -0.6, 4.9, -0.75, 0.0, true); q.detail(0.08, () => { for (let y = 0.75; y < 4.7; y += 0.38) { q.box(ACr, L + PX - 1.13, L + PX - 0.02, y, y + 0.33, 0, 0.06, true); } }); q.box('#2a3c74', L + PX - 0.95, L + PX - 0.2, 2.75, 3.0, 0.06, 0.075, true); letters(q, '#e8e8e6', 'HIMMELPFORTGASSE', L + PX - 0.575, 2.875, 0.08, 0.078, 0.68, 0.003, true); q.box('#2a3c74', L + PX - 0.74, L + PX - 0.42, 2.36, 2.62, 0.06, 0.075, true); letters(q, '#e8e8e6', '29', L + PX - 0.58, 2.49, 0.15, 0.078, 0.26, 0.003, true);
      // porch: beam with the name, glass screens, doors
      q.box(S, L, L + PX - 1.15, 4.05, 4.9, -0.35, 0.03, true); letters(q, '#4b3a7c', 'ACREDIA', L + 2.6, 4.5, 0.46, 0.035, 2.6, 0.06, false); q.box('#d8d4ca', L, L + PX, 4.0, 4.05, -PZ, 0, true); const G: Mat = 'metal#4b4d50', z = -PZ + 0.12; q.box('glass#e8e0c4', L + 0.1, L + 2.7, 0.05, 3.95, z - 0.02, z, true); for (const v of [0.1, 0.95, 1.8, 2.7]) q.box(G, L + v - 0.035, L + v + 0.035, -0.1, 4.0, z, z + 0.07); letters(q, '#4b3a7c', 'ACREDIA', L + 1.38, 2.0, 0.13, z + 0.01, 0.7, 0.005, false); q.box(G, L + 2.8, L + 5.05, 2.75, 3.05, z, z + 0.35, true); for (const v of [2.88, 4.97]) q.box(G, L + v - 0.12, L + v + 0.12, -0.1, 2.75, z, z + 0.35, true); q.pane({ x: L + 3.92, w: 1.85, lo: 0.02, hi: 2.75 }, z + 0.12, G, 2, 0, 0.07); q.pane({ x: L + 3.92, w: 2.3, lo: 3.05, hi: 3.98 }, z + 0.02, G, 1, 0, 0.05); q.box('#55534f', L + 2.9, L + 4.95, 0.0, 0.03, z + 0.4, 0.2);
    } },
    { edges: [11], L: 26.4, x: X11h, holes: low29(X11h), draw: (q, L) => { orn29(q, X11h); crown29(q, L); eaves(q, L, 25.2, 0.9, 0.5, -0.8, 'metal#767d7b'); } },
  ],
  rows: rows29,
  members: [{ is: 'cornice', y: [4.9, 5.45], d: 0.3, under: 'none' }, { is: 'cornice', y: [9.0, 9.5], d: 0.42, under: 'none' }, { is: 'belt', y: [14.1, 14.4], d: 0.2 }, { is: 'cornice', y: [18.3, 18.65], d: 0.28, under: 'none' }, { is: 'belt', y: [23.4, 23.55], d: 0.1 }, { is: 'cornice', y: [24.35, 25.2], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- Johannesgasse 22: no photograph shows it; a front of the 1860s with the storeys of its neighbours, inferred

const J2: Mat = '#cdc6b6', J2b: Mat = '#d5cfc0', XJ = even(1.55, 16.27, 6);
export const Jo22 = house({
  key: 'jo22', house: 'context-2514', photos: [], top: 26.4, foot: 5.9, wall: J2, trim: J2b, rough: J2, base: J2, sashes: WHITE, ground: { course: 0.46, len: 1.25, deep: 0.06, from: 0.85, to: 5.5, foot: [0.8, 0.12, '#b4ad9d'] },
  sides: [{ edges: [0], L: 17.82, x: XJ, holes: [{ x: XJ[2], w: 1.9, lo: -1, hi: 4.75, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, wedge: 0.55, deep: 0.55 }, ...arches(XJ.filter((_, i) => i !== 2), 1.6, 4.75, { kind: 'generic', m: 'sash#4a3c30', wedge: 0.5, lo: 0.6 })], draw: (q, L) => {
    const S = J2b; for (const [i, x] of XJ.entries()) { const mid = i === 2 || i === 3; q.prism(S, [[x - 0.14, 8.95], [x + 0.14, 8.95], [x + 0.19, 9.4], [x - 0.19, 9.4]], 0, 0.18); q.box(S, x - 0.85, x + 0.85, 6.52, 6.66, 0, 0.15, true); hood(q, S, J2, x, 13.75, mid ? 'bow' : 'gable', { half: 1.02, h: 0.48, out: 0.48 }); if (mid) for (const s of [-1, 1]) pil(q, S, x + s * 0.92, 0.28, 11.2, 13.85, 0.14, { leafy: true }); q.balustrade(S, x - 0.62, x + 0.62, 10.62, 0.46, 0.06, 0.2, 0.17); q.box(S, x - 0.9, x + 0.9, 11.08, 11.22, 0, 0.18, true); hood(q, S, J2, x, 18.2, 'slab', { half: 0.92, h: 0.36, out: 0.36 }); q.box(S, x - 0.85, x + 0.85, 15.9, 16.05, 0, 0.17, true); q.box(S, x - 0.78, x + 0.78, 20.15, 20.28, 0, 0.14, true); q.prism(S, [[x - 0.12, 22.15], [x + 0.12, 22.15], [x + 0.16, 22.55], [x - 0.16, 22.55]], 0, 0.16); }
    for (const [x, s] of [[0, 1], [L, -1]] as const) for (const [a, b] of [[10.4, 14.8], [15.7, 19.3], [19.9, 23.8]]) quoin(q, S, x, a, b, s, { w: 0.62, h: 0.44, d: 0.08 }); terrace(q, S, XJ[2] - 1.35, XJ[3] + 1.35, 10.55, 1.05, [XJ[2] - 1.05, (XJ[2] + XJ[3]) / 2, XJ[3] + 1.05], { drop: 0.95, w: 0.36, rail: 'iron', h: 0.95 }); mask(q, S, XJ[2], 5.0, 0.16, 0.42);
    for (let k = 0, n = Math.round((L - 0.3) / 0.7); k <= n; k++) bracket(q, S, 0.15 + (k * (L - 0.3)) / n, 24.85, 25.6, 0, 0.6, 0.21); q.detail(0.1, () => scrolls(q, S, 0.3, L - 0.3, 24.35, 0.26)); eaves(q, L, 26.4, 0.92, 0.45, -0.8, 'metal#737a78');
  } }],
  rows: plainRow([[5.9, 10.1, 6.7, 8.85], [10.1, 15.3, 11.25, 13.75], [15.3, 19.6, 16.1, 18.2], [19.6, 26.4, 20.35, 22.15]], { w: 1.25, frame: 0.16, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.46, len: 1.25, deep: 0.05 }, {}, {}, {}]),
  members: [{ is: 'cornice', y: [5.55, 6.05], d: 0.34, under: 'none' }, { is: 'cornice', y: [9.75, 10.3], d: 0.42, under: 'teeth' }, { is: 'belt', y: [15.2, 15.4], d: 0.14 }, { is: 'cornice', y: [19.45, 19.8], d: 0.28, under: 'none' }, { is: 'belt', y: [24.0, 24.12], d: 0.1 }, { is: 'cornice', y: [25.6, 26.4], d: 0.94, under: 'none' }],
});
