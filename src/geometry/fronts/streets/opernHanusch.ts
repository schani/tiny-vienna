import type { Part, Mat } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { lantern, letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { blocks, col, corbels, field, pil, quoin, shell, terrace } from './ringPieces';
import { even, house, pipe, type Side } from './viertelKit';

/** Hanuschhof between Hanuschgasse and Goethegasse: cream plaster cut like stone, pavilions with double windows and domes of glass over them. After photographs of Commons, see photos.md; the attic over the main gate after the survey. */

const W: Mat = '#d9cfb3', S: Mat = '#dbd2b8', P: Mat = '#b9b1a0', WHT: Mat = 'sash#d5d6d3', BLK: Mat = 'metal#2b2b2b', LEAD: Mat = 'metal#59636a', RIB: Mat = 'metal#8a9498', GLS: Mat = 'glass#6f8d9b';
/** kinds of axes: one window; two under one hood; the same between columns with a bow over them */
type Ax = [number, 1 | 2 | 3];

/** blocks beside an opening and the wedges over it */
const dressed = (q: Part, x: number, w: number, lo: number, hi: number, course = 0.42): void => {
  q.detail(0.09, () => { const a = w / 2 + 0.2, n = Math.max(1, Math.round((hi + 0.2 - lo) / course / 2) * 2 + 1), u = (hi + 0.2 - lo) / n; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const e = i % 2 ? 0.4 : 0.52, [l, r] = s > 0 ? [x + a, x + a + e] : [x - a - e, x - a]; q.box(S, l, r, lo + i * u + 0.02, lo + (i + 1) * u - 0.02, 0, i % 2 ? 0.05 : 0.085); }
  const y = hi + 0.2, h = 0.5; q.prism(S, [[x - 0.15, y - 0.02], [x + 0.15, y - 0.02], [x + 0.2, y + h], [x - 0.2, y + h]], 0, 0.14); for (const s of [-1, 1]) { const o: Array<[number, number]> = [[x + s * 0.19, y + 0.02], [x + s * (a + 0.1), y + 0.02], [x + s * (a + 0.36), y + h - 0.08], [x + s * 0.24, y + h - 0.08]]; q.prism(S, s > 0 ? o : o.reverse(), 0, 0.08); } });
};
const slab = (q: Part, x: number, half: number, y: number, d = 0.36): void => { q.box(S, x - half, x + half, y, y + 0.1, 0, d - 0.12, true); q.box(S, x - half - 0.08, x + half + 0.08, y + 0.1, y + 0.24, 0, d, true); };
const dress = (q: Part, xs: Ax[], seed: number): void => { for (const [i, [x, k]] of xs.entries()) {
  const h = k === 1 ? 0.65 : 1.75, U = 1.08;
  // first floor over the shops: blocks like below
  dressed(q, x, k === 1 ? 1.2 : 3.4, 6.7, 8.85); q.box(S, x - h - 0.25, x + h + 0.25, 6.56, 6.72, 0, 0.14, true);
  // second floor: pilasters with a slab, or columns with a bow
  if (k === 3) { for (const s of [-1, 0, 1]) { const c = x + s * 1.86; q.box(S, c - 0.2, c + 0.2, 9.95, 10.45, 0, 0.42, true); col(q, S, c, 0.24, 10.45, 13.0, 0.15, {}); } q.box(S, x - 2.15, x + 2.15, 13.0, 13.4, 0, 0.42, true); shell(q, S, x, 13.4, 2.2, 0.72, 0.55, 0.14); q.prism(S, [[x - 2.05, 13.38], [x + 2.05, 13.38], [x + 1.4, 13.8], [x, 14.08], [x - 1.4, 13.8]], 0, 0.2); }
  else { for (const s of [-1, 1]) { pil(q, S, x + s * (h + 0.17), 0.26, 10.4, 12.95, 0.12, { base: true }); q.box(S, x + s * (h + 0.17) - 0.17, x + s * (h + 0.17) + 0.17, 9.95, 10.4, 0, 0.18, true); q.box(S, x + s * (h + 0.17) - 0.12, x + s * (h + 0.17) + 0.12, 12.98, 13.36, 0, 0.16); } slab(q, x, h + 0.42, 13.36); q.detail(0.08, () => { for (const c of k === 2 ? [-U, U] : [0]) field(q, S, x + c - 0.36, x + c + 0.36, 13.0, 13.26, 0.06, 0.05); }); }
  if (k === 1) q.box(S, x - 0.5, x + 0.5, 10.02, 10.32, 0, 0.05); else for (const s of [-1, 1]) q.box(S, x + s * U - 0.52, x + s * U + 0.52, 10.02, 10.32, 0, 0.05);
  // third floor: eared frames under a slab
  for (const s of [-1, 1]) { q.box(S, x + s * (h + 0.12) - 0.13, x + s * (h + 0.12) + 0.13, 14.35, 17.0, 0, 0.07); q.box(S, x + s * (h + 0.26) - 0.1, x + s * (h + 0.26) + 0.1, 16.5, 17.0, 0, 0.07); } q.box(S, x - h - 0.3, x + h + 0.3, 16.86, 17.12, 0, 0.09); for (const c of k === 1 ? [0] : [-U, U]) q.box(S, x + c - 0.3, x + c + 0.3, 16.92, 17.08, 0.09, 0.13); q.box(S, x - h - 0.3, x + h + 0.3, 14.2, 14.38, 0, 0.18, true);
  if (k === 3) { q.box(S, x - 2.25, x + 2.25, 17.12, 17.26, 0, 0.36, true); q.prism(S, [[x - 2.25, 17.26], [x + 2.25, 17.26], [x, 17.72]], 0, 0.34); for (const s of [-1, 0, 1]) pil(q, S, x + s * 1.86, 0.22, 14.4, 16.95, 0.16, {}); } else slab(q, x, h + 0.36, 17.12, 0.32);
  // fourth floor: eared frames
  for (const s of [-1, 1]) q.box(S, x + s * (h + 0.1) - 0.1, x + s * (h + 0.1) + 0.1, 18.3, 20.75, 0, 0.06); q.box(S, x - h - 0.34, x + h + 0.34, 20.5, 20.7, 0, 0.09); q.box(S, x - h - 0.38, x + h + 0.38, 20.7, 20.8, 0, 0.16, true); q.box(S, x - h - 0.24, x + h + 0.24, 18.2, 18.34, 0, 0.14, true);
  // blinds and curtains
  for (const [r, [lo, hi]] of [[6.75, 8.8], [10.45, 12.75], [14.5, 16.75], [18.4, 20.4]].entries()) for (const c of k === 1 ? [0] : [-U, U]) { const v = (i * 7 + r * 5 + seed + (c > 0 ? 1 : 0)) % 9; if (v < 4) q.box(v % 2 ? '#cfccc2' : '#b9b7af', x + c - 0.58, x + c + 0.58, hi - (hi - lo) * [0.5, 0.25, 0.8, 0.35][v], hi, -0.17, -0.15); else if (v < 7) for (const s of [-1, 1]) q.box('#cbc8be', x + c + s * 0.5 - 0.08, x + c + s * 0.5 + 0.08, lo, hi, -0.17, -0.15); }
} };
const crown = (q: Part, L: number): void => { q.box(S, 0, L, 22.05, 22.2, 0, 0.1); corbels(q, S, 0, L, 22.55, 23.35, 0.62, 0.72, 0.26); blocks(q, S, 0, L, 22.22, 22.5, 0.06, 0.72, 0.36); };
const ends = (q: Part, L: number): void => { for (const [x, s] of [[0, 1], [L, -1]] as Array<[number, 1 | -1]>) { quoin(q, S, x, 2.15, 5.9, s, { w: 0.86, h: 0.42, d: 0.09 }); quoin(q, S, x, 6.4, 9.2, s, { w: 0.86, h: 0.42, d: 0.09 }); quoin(q, S, x, 10.2, 21.95, s, { w: 0.72, h: 0.42, d: 0.08 }); } };

/** half a dome behind an upright front of glass: `c` its middle, half its width, foot, height, depth */
function dome(q: Part, c: number, half: number, y0: number, H: number, D: number, z0 = -0.5): void {
  const at = (t: number): number => half * Math.pow(1 - t * t, 0.62), top = (x: number): number => Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x) / half, 1 / 0.62))) * H, N = 12, R = 7;
  q.box(S, c - half - 0.25, c + half + 0.25, y0 - 0.35, y0, z0 - 0.3, z0 + 0.25, true); q.quad(LEAD, [c - half - 0.3, y0 - 0.1, 0.1], [c + half + 0.3, y0 - 0.1, 0.1], [c + half + 0.3, y0 + 4.4, -7.4], [c - half - 0.3, y0 + 4.4, -7.4]);
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; q.quad(GLS, [c - at(a), y0 + a * H, z0], [c + at(a), y0 + a * H, z0], [c + at(b), y0 + b * H, z0], [c - at(b), y0 + b * H, z0]); for (const s of [-1, 1]) q.limb(RIB, [c + s * at(a), y0 + a * H, z0], [c + s * at(b), y0 + b * H, z0], 0.09, 0.09, 5); }
  for (let x = -half + half / 4; x < half - 0.1; x += half / 4) q.box(RIB, c + x - 0.035, c + x + 0.035, y0, y0 + top(x), z0, z0 + 0.07); for (let i = 1; i < 8; i++) { const e = at(i / 8); q.box(RIB, c - e, c + e, y0 + (i / 8) * H - 0.03, y0 + (i / 8) * H + 0.03, z0, z0 + 0.06); }
  // shell: the outline of the front shrinks backwards; ribs and slats of steel on it
  const k = (d: number): number => Math.sqrt(1 - d * d), pt = (d: number, t: number, s: number, e = 1): [number, number, number] => [c + s * at(t) * k(d) * e, y0 + t * H * k(d) * e, z0 - d * D];
  for (const s of [-1, 1]) for (let r = 0; r < R; r++) for (let i = 0; i < 8; i++) { const [d, f, a, b] = [(r / R) * 0.97, ((r + 1) / R) * 0.97, i / 8, (i + 1) / 8], l = [pt(d, a, s), pt(f, a, s), pt(f, b, s), pt(d, b, s)] as const; if (s > 0) q.quad(r % 2 ? LEAD : 'metal#66727a', l[0], l[1], l[2], l[3]); else q.quad(r % 2 ? LEAD : 'metal#66727a', l[3], l[2], l[1], l[0]); }
  for (let r = 1; r < R; r++) { const d = (r / R) * 0.97; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) q.limb(RIB, pt(d, i / 6, s, 1.015), pt(d, (i + 1) / 6, s, 1.015), 0.05, 0.05, 4); }
  q.detail(0.1, () => { for (let i = 1; i < 12; i++) for (const s of [-1, 1]) for (let r = 0; r < R - 1; r++) q.limb(RIB, pt((r / R) * 0.97, i / 12, s, 1.012), pt(((r + 1) / R) * 0.97, i / 12, s, 1.012), 0.025, 0.025, 3); });
}

/** barred window of the ground floor */
const low = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 2.3, hi: 4.8, as: 'sash', m: WHT, ring: 0.2, out: 0.05, sill: true, cols: 2, rows: 3, ...o });
const vents = (q: Part, x: number): void => { for (const s of [-1, 1]) { q.box('metal#9da19a', x + s * 0.36 - 0.29, x + s * 0.36 + 0.29, 0.85, 1.42, 0, 0.14, true); q.detail(0.05, () => { for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if ((a + b) % 2) q.box('#3a3a36', x + s * 0.36 - 0.17 + a * 0.07, x + s * 0.36 - 0.11 + a * 0.07, 0.96 + b * 0.07, 1.02 + b * 0.07, 0.14, 0.145); }); } };
const plinth = (q: Part, L: number, holes: Hole[]): void => { const s = [0, ...holes.filter((h) => h.lo < 1.5).sort((a, b) => a.x - b.x).flatMap((h) => [h.x - h.w / 2 - 0.2, h.x + h.w / 2 + 0.2]), L]; for (let i = 0; i < s.length; i += 2) if (s[i + 1] - s[i] > 0.1) { q.box(P, s[i], s[i + 1], -0.6, 0.5, 0, 0.2, true); q.box(P, s[i], s[i + 1], 0.5, 1.75, 0, 0.13, true); q.box(P, s[i], s[i + 1], 1.75, 1.95, 0, 0.21, true); } };
const wing = (edges: number[], L: number, xs: Ax[], o: Partial<Side> & { holes?: Hole[]; quoins?: boolean; seed?: number; more?: (q: Part, L: number) => void } = {}): Side => {
  const { quoins = false, seed = edges[0], more, holes = xs.map(([x, k]) => low(x, k === 1 ? 1.35 : 2.6, { bars: true, cols: k === 1 ? 2 : 4 })), ...rest } = o; return { edges, L, x: xs.map((v) => v[0]), rows: Object.fromEntries([1, 2, 3, 4].map((r) => [r, { bays: Object.fromEntries(xs.flatMap(([, k], i) => (k === 1 ? [] : [[i, { w: 3.36, parts: 2, post: 0.8, sash: undefined }]]))) }])), holes, draw: (q, l) => { dress(q, xs, seed); crown(q, l); if (quoins) ends(q, l); plinth(q, l, holes); for (const h of holes) if (h.lo > 1.5) { dressed(q, h.x, h.w, 2.1, 4.85); vents(q, h.x); } more?.(q, l); }, ...rest };
};
const turn = (edge: number, L: number): Side => ({ edges: [edge], L, x: [], holes: [], draw: (q, l) => { crown(q, l); plinth(q, l, []); } });
/** storey over the cornice in the middle of Goethegasse */
const attic = (q: Part, L: number, xs: number[], y1: number): void => { q.wall(W, 0, L, 24.45, y1 - 0.4, xs.map((x) => ({ x, w: 1.1, lo: 25.05, hi: 26.5 })), 0.14, 0.24); for (const x of xs) { q.pane({ x, w: 1.1, lo: 25.05, hi: 26.5 }, 0.0, WHT, 2, 1, 0.06); field(q, S, x - 0.68, x + 0.68, 24.93, 26.64, 0.2, 0.11); } q.box(S, 0, L, y1 - 0.45, y1 - 0.25, 0, 0.22, true); q.box(S, 0, L, y1 - 0.25, y1, 0, 0.42, true); };
/** the same without windows, beside a dome and under it */
const base = (q: Part, x0: number, x1: number, y1: number): void => { q.box(W, x0, x1, 24.45, y1 - 0.25, -0.35, 0.14, true); q.box(S, x0, x1, y1 - 0.25, y1, -0.35, 0.36, true); };
const X9 = even(1.75, 24.61, 9), G8 = even(1.7, 22.68, 8), G9 = even(1.7, 24.12, 9), one = (xs: number[]): Ax[] => xs.map((x) => [x, 1]), three = (a: number, b: number, c: number): Ax[] => [[a, 1], [b, 3], [c, 1]];
const bar = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.35, lo: 0.85, hi: 4.6, as: 'shop', kind: 'bar', m: BLK, ring: 0.18, out: 0.05, cols: 1, rows: 2, ...o });
export const Hanusch = house({
  key: 'hanusch', house: 'r19314644', photos: ['commons:Wien, die Philharmonikerstraße, Blick zum Haus Hanuschgasse 3.jpg', 'commons:Hanuschgasse, 2022-02-20, 170922A.jpg', 'commons:Polizeiinspektion Goethegasse.JPG', 'commons:Wien 01 Hanuschgasse a.jpg', 'commons:Wien 01 Goethegasse a.jpg'], top: 24.45, clear: 28.55, foot: 6.2, wall: W, trim: S, rough: W, base: W, sashes: WHT, ground: { foot: [0.4, 0.1, P], course: 0.42, len: 0.95, deep: 0.02, from: 2.0, to: 5.8 },
  sides: [
    wing([1], 8.37, [[4.18, 2]], { quoins: true, holes: [{ x: 4.18, w: 2.7, lo: 0.4, hi: 4.55, as: 'shop', kind: 'men', m: 'metal#4a463f', ring: 0.2, cols: 2, rows: 2 }], more: (q) => { letters(q, BLK, 'FRACK & CO', 4.18, 5.45, 0.42, 0.05, 2.9, 0.05, false); dome(q, 4.0, 3.2, 24.75, 7.9, 8); } }),
    turn(2, 0.81),
    wing([3, 4], 26.36, one(X9), { holes: X9.map((x, i) => (i === 4 ? { x, w: 1.7, lo: -1, hi: 4.75, as: 'door', m: 'sash#4a3a2d', light: 'glass', ring: 0.2 } : i === 2 || i === 6 ? bar(x, { as: 'glazed', lo: -1 }) : bar(x))), more: (q, L) => {
      for (const i of [0, 1, 7, 8]) lantern(q, X9[i] + 1.43, 3.6); for (const i of [2, 5]) { const x = X9[i] + 1.43; q.limb(BLK, [x, 5.3, 0], [x, 5.75, 1.1], 0.02, 0.02, 4); q.on([x - 0.01, 0.25], [x - 0.01, 0.85], (p, l) => p.box('#a83a38', 0, l, 3.6, 5.35, -0.01, 0.01, true)); } letters(q, '#b99f6a', 'Napo Lindo', X9[7], 5.4, 0.3, 0.06, 2.2, 0.03, true); letters(q, '#5d5a54', '3', X9[4], 5.42, 0.28, 0.15, 0.3, 0.02, true); pipe(q, L - 0.14, 22.4, 'metal#a49b85');
    } }),
    turn(5, 0.79),
    wing([6], 8.55, [[4.27, 2]], { quoins: true, holes: [low(4.27, 2.2, { cols: 4 })], more: (q) => dome(q, 4.35, 3.2, 24.75, 7.9, 8) }),
    wing([7], 11.86, three(2.3, 5.95, 9.55), { quoins: true, holes: [low(2.3, 1.25), low(5.95, 2.3, { cols: 4 }), low(9.55, 1.25)], more: (q) => { q.box('#24303c', 1.05, 1.85, 5.1, 5.36, 0, 0.12, true); letters(q, '#e2e3e0', '1., Goethegasse', 1.45, 5.23, 0.11, 0.125, 0.7, 0.004, false); q.lathe(P, [[0.36, -0.3], [0.36, 0.3], [0.3, 0.34], [0.27, 0.8], [0.12, 1.0], [0, 1.02]], 0.05, 0.05, 12); } }),
    turn(8, 0.7),
    wing([9], 24.38, one(G8), { more: (q) => lantern(q, (G8[3] + G8[4]) / 2, 3.7) }),
    turn(10, 0.93),
    wing([11], 11.76, three(2.25, 5.88, 9.5), { quoins: true, more: (q, L) => { dome(q, 5.6, 3.25, 26.2, 8.8, 8); base(q, 0, L, 25.95); base(q, 9.0, L, 27.45); } }),
    { ...turn(12, 1.19), draw: (q, l) => { crown(q, l); plinth(q, l, []); attic(q, l, [], 27.45); } },
    wing([13], 6.37, one([1.75, 4.62]), { more: (q, L) => { attic(q, L, [1.75, 4.62], 27.45); lantern(q, 3.2, 3.7); } }),
    { ...turn(14, 0.57), draw: (q, l) => { crown(q, l); plinth(q, l, []); attic(q, l, [], 27.45); } },
    wing([15, 16], 10.01, [[2.0, 1], [5.05, 2], [8.1, 1]], { quoins: true, holes: [low(2.0, 1.25, { bars: true }), { x: 5.05, w: 1.5, lo: -1, hi: 4.7, as: 'door', m: 'sash#5b4636', light: 'glass', ring: 0.22, out: 0.07 }, low(8.1, 1.25, { bars: true })], more: (q, L) => {
      attic(q, L, [2.0, 5.05, 8.1], 27.6); const D: Mat = '#77706a'; for (const s of [-1, 1]) bracket(q, D, 5.05 + s * 1.35, 4.2, 5.95, 0, 1.05, 0.38); terrace(q, S, 3.3, 6.8, 6.28, 1.2, [], { rail: 'stone', h: 0.88 }); dressed(q, 5.05, 1.5, 2.1, 4.72); q.box('#5b4636', 4.35, 5.75, 3.05, 3.2, -0.3, -0.18, true);
      // the board of the police
      q.on([3.5, 0.12], [3.5, 1.12], (p, l) => { for (const z of [0]) { p.box('#27365e', 0, l, 3.55, 4.05, z - 0.06, z + 0.06, true); p.box('#b03036', 0, l, 4.05, 4.12, z - 0.06, z + 0.06, true); letters(p, '#e4e5e6', 'POLIZEI', l / 2, 3.78, 0.2, 0.062, l * 0.8, 0.004, false); } }); q.on([3.47, 1.12], [3.47, 0.12], (p, l) => { p.flat('#27365e', 0, l, 3.55, 4.05, 0.05); letters(p, '#e4e5e6', 'POLIZEI', l / 2, 3.78, 0.2, 0.055, l * 0.8, 0.004, false); }); q.limb(BLK, [3.5, 3.85, 0], [3.5, 3.85, 0.14], 0.025, 0.025, 4);
    } }),
    { ...turn(17, 0.59), draw: (q, l) => { crown(q, l); plinth(q, l, []); attic(q, l, [], 27.45); } },
    wing([18], 6.24, one([1.65, 4.55]), { more: (q, L) => attic(q, L, [1.65, 4.55], 27.65) }),
    { ...turn(19, 0.5), draw: (q, l) => { crown(q, l); plinth(q, l, []); attic(q, l, [], 27.45); } },
    wing([20], 11.04, three(2.05, 5.5, 8.95), { quoins: true, more: (q, L) => { dome(q, 5.6, 3.25, 26.2, 8.8, 8); base(q, 0, L, 25.95); base(q, 0, 2.1, 27.45); } }),
    turn(21, 0.78),
    wing([22], 25.82, one(G9), { more: (q) => lantern(q, (G9[4] + G9[5]) / 2, 3.7) }),
    turn(23, 0.9),
    wing([24], 11.06, three(2.05, 5.5, 8.95), { quoins: true, more: (q) => dome(q, 5.4, 3.2, 24.9, 7.6, 8) }),
    turn(25, 0.89),
    wing([26], 4.27, one([2.1])),
  ],
  rows: plainRow([[6.2, 9.9, 6.75, 8.8], [9.9, 13.7, 10.45, 12.75], [13.7, 17.7, 14.5, 16.75], [17.7, 24.45, 18.4, 20.4]], { w: 1.2, frame: 0.08, sash: [2, 2], sill: false, out: 0.05 }, [{ face: 'bands', course: 0.42, deep: 0.02 }]),
  members: [{ is: 'cornice', y: [5.9, 6.25], d: 0.32, under: 'teeth' }, { is: 'belt', y: [9.25, 9.4], d: 0.12 }, { is: 'cornice', y: [9.45, 9.92], d: 0.46, under: 'none' }, { is: 'belt', y: [10.32, 10.42], d: 0.07 }, { is: 'belt', y: [14.05, 14.2], d: 0.12 }, { is: 'belt', y: [17.72, 17.98], d: 0.2 }, { is: 'cornice', y: [23.35, 24.45], d: 0.8, under: 'none' }],
});
