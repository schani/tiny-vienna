import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { none, placed } from './ringKit';

/**
 * Plain houses after the war on the east side of Tiefer Graben, measured in one photograph from the Hohe Brücke and seen from the other end of the street in two more:
 * numbers 20 and 14 of the hotel Das Tigra, whose names stand on the two cheeks that look at each other over the old houses 16 and 18, number 12 and the long number 8-10.
 */
const S = 'tgPlain', put = (q: Part, x: number, y: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, y, z); };
const H = (x: number, w: number, lo: number, hi: number): Hole => ({ x, w, lo, hi, as: 'none', open: true, ring: 0 });
type Q3 = [number, number, number];

interface Win { frame: string; glass: string; sill: string; back: number; blind?: string; stain?: string }
/** plain window deep in the plaster: two sashes, one of them wider, a sill of sheet metal; some with a blind let down */
const win = (q: Part, h: { x: number; w: number; lo: number; hi: number }, o: Win, seed: number): void => put(q, h.x, 0, 0, (t) => {
  const e = h.w / 2, z = -o.back, wide = h.w > 1.1, k = Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1; t.pane({ x: 0, w: h.w, lo: h.lo, hi: h.hi }, z, o.frame, wide ? 2 : 1, 1, 0.075, o.glass); if (wide) t.box(o.frame, -0.045, 0.045, h.lo, h.hi, z, z + 0.055);
  if (o.blind && k < 0.72) { const d = k < 0.3 ? 1 : 0.35 + k * 0.7; for (const [a, b] of wide ? [[-e + 0.08, -0.05], [0.05, e - 0.08]] : [[-e + 0.08, e - 0.08]]) t.box(o.blind, a, b, h.hi - 0.08 - (h.hi - h.lo - 0.16) * d, h.hi - 0.08, z - 0.01, z + 0.012); }
  t.quad(o.sill, [-e - 0.03, h.lo - 0.035, 0.07], [e + 0.03, h.lo - 0.035, 0.07], [e + 0.03, h.lo + 0.015, z + 0.02], [-e - 0.03, h.lo + 0.015, z + 0.02]); t.box(o.sill, -e - 0.03, e + 0.03, h.lo - 0.075, h.lo - 0.035, 0, 0.07);
  if (o.stain && k > 0.72) t.detail(0.05, () => { t.flat(o.stain!, -0.05, 0.05, h.lo - 0.62 - k * 0.2, h.lo - 0.16, 0.004); t.box('metal#77726a', -0.06, 0.06, h.lo - 0.2, h.lo - 0.1, 0, 0.05); });
});
const rows = (lo: number, h: number, step: number, n: number, from = 0): Pt2[] => Array.from({ length: n }, (_, k): Pt2 => [lo + (k + from) * step, lo + (k + from) * step + h]);
/** wall with columns of windows in rows; bands: heights at which the plaster changes its tone */
const field = (q: Part, bands: Array<[number, string]>, x0: number, x1: number, y0: number, y1: number, cols: Pt2[], rs: Pt2[], o: Win, seed: number): void => {
  let y = y0; for (const [top, m] of [...bands.filter(([t]) => t > y0 && t < y1), [y1, bands.find(([t]) => t >= y1)?.[1] ?? bands[bands.length - 1][1]] as [number, string]]) {
    const r = rs.filter(([lo, hi]) => lo >= y - 1e-6 && hi <= top + 1e-6), steps = [y, ...r.slice(1).map(([lo], i) => (r[i][1] + lo) / 2), top]; for (let i = 0; i + 1 < steps.length; i++) q.wall(m, x0, x1, steps[i], steps[i + 1], r[i] ? cols.map(([x, w]) => H(x, w, r[i][0], r[i][1])) : [], 0, o.back); y = top; }
  rs.forEach(([lo, hi], k) => cols.forEach(([x, w], i) => win(q, { x, w, lo, hi }, o, seed + k * 7 + i * 3)));
};
/** part of a front that stands out by d between a and b: its cheeks, its cover and the soffit under it */
const boxed = (q: Part, m: string, a: number, b: number, y0: number, y1: number, d: number, tin: string, under: string): void => {
  q.quad(m, [a, y0, 0], [a, y0, d], [a, y1, d], [a, y1, 0]); q.quad(m, [b, y0, d], [b, y0, 0], [b, y1, 0], [b, y1, d]); q.quad(under, [a, y0, 0], [b, y0, 0], [b, y0, d], [a, y0, d]);
  q.box(tin, a - 0.06, b + 0.06, y1, y1 + 0.07, 0, d + 0.07); q.box(tin, a - 0.06, b + 0.06, y1 - 0.09, y1, d + 0.02, d + 0.07);
};
const pipe = (q: Part, m: string, x: number, y0: number, y1: number, z = 0.12): void => { q.limb(m, [x, y0, z], [x, y1, z], 0.06, 0.06, 6); q.detail(0.06, () => { for (let y = y0 + 1.6; y < y1; y += 2.9) { q.limb(m, [x, y, z], [x, y + 0.09, z], 0.078, 0.078, 6); q.box(m, x - 0.015, x + 0.015, y, y + 0.05, 0, z); } }); };
/** letters one under the other */
const down = (t: Part, m: string, s: string, x: number, top: number, h: number, pitch: number, z: number): void => { let y = top; for (const c of s) { if (c !== ' ') t.text(m, c, x, y - h, h, z, 0.05, 6.4, true); y -= c === ' ' ? pitch * 0.62 : pitch; } };
const rail = (q: Part, a: number, b: number, y: number, z: number): void => { q.railing('iron#6a6d6f', a, b, y, 1.0, z, 0.13, 0.018); };

// ---- numbers 20 and 14: the hotel
const T = { wall: '#b9b4a9', pale: '#c1beb5', board: '#c3b48f', letter: '#3c3b3c', frame: 'sash#4c5054', glass: '#59626a', sill: 'metal#8b8f92', dark: '#2b2d30', stone: '#2c322f', vein: '#5b625e', tin: 'metal#757b80', under: '#8f8b83', tile: '#3b3d40', metal: 'metal#a9a79f' }, WT: Win = { frame: T.frame, glass: T.glass, sill: T.sill, back: 0.24 };
/** dark glass between frames of light metal over a foot of dark tiles, under the storeys that stand out */
const lounge = (q: Part, a: number, b: number, top: number, low: number, n: number, z: number): void => {
  q.box(T.dark, a, b, top - 0.22, top, z - 0.1, z + 0.02); const w = (b - a) / n; for (let k = 0; k < n; k++) { q.box('sky#3f474b', a + k * w + 0.05, a + (k + 1) * w - 0.05, 0.62, top - 0.26, z - 0.06, z - 0.04); for (const x of [a + k * w, a + (k + 1) * w - 0.05]) q.box(T.metal, x, x + 0.05, 0.55, top - 0.22, z - 0.08, z + 0.03); q.box(T.metal, a + k * w, a + (k + 1) * w, 0.55, 0.62, z - 0.08, z + 0.04); q.box(T.metal, a + k * w, a + (k + 1) * w, top - 0.3, top - 0.24, z - 0.08, z + 0.03); }
  q.box(T.tile, a, b, low, 0.55, z - 0.1, z + 0.02); q.detail(0.03, () => { for (let x = a + 0.3; x < b; x += 0.3) q.flat('#55585b', x - 0.005, x + 0.005, low, 0.55, z + 0.023); q.flat('#55585b', a, b, 0.24, 0.25, z + 0.023); });
};
const R20 = rows(3.46, 1.52, 2.97, 7), TOP20 = 26.02, BOX20 = 24.1;
const recess20 = (q: Part): void => { field(q, [[99, T.wall]], 0, 3.64, 2.55, TOP20, [[1.3, 1.44]], R20, WT, 3); q.wall(T.wall, 0, 0.5, -1.2, 2.55, [], 0, 0.3); lounge(q, 0.5, 3.64, 2.55, -1.2, 2, -0.1); q.quad(T.under, [0.5, 2.55, -0.3], [3.64, 2.55, -0.3], [3.64, 2.55, 0], [0.5, 2.55, 0]); q.box(T.tin, -0.05, 3.64, TOP20 - 0.06, TOP20 + 0.08, -0.3, 0.12); pipe(q, T.tin, 0.16, 0.2, TOP20 - 0.1); };
const cheek20 = (q: Part): void => { q.wall(T.wall, 0, 1.26, 2.3, TOP20, [], 0, 0.2); lounge(q, 0, 1.26, 2.3, -1.2, 1, -0.1); q.box(T.board, 0.27, 0.99, 2.42, 9.95, 0, 0.03); q.box(T.board, 0.27, 0.99, 9.97, 13.9, 0, 0.055); q.detail(0.03, () => { for (const y of [4.1, 6.4, 8.8]) q.flat('#a99b79', 0.27, 0.99, y, y + 0.012, 0.032); }); down(q, T.letter, 'HOTEL DAS TIGRA', 0.63, 9.32, 0.38, 0.49, 0.03); };
const step20 = (q: Part): void => { q.wall(T.wall, 0, 0.71, 2.3, TOP20, [], 0, 0.2); lounge(q, 0, 0.71, 2.3, -1.2, 1, -0.1); };
const front20 = (q: Part): void => {
  field(q, [[99, T.wall]], 0, 6.55, 2.3, BOX20, [[1.95, 1.42], [4.2, 1.42]], R20, WT, 11); q.box(T.tin, -0.7, 6.61, BOX20, BOX20 + 0.08, -0.3, 0.09);
  // terrace over the front with an awning rolled out over it
  q.wall(T.pale, 0, 6.55, BOX20 + 0.08, TOP20, [H(1.7, 2.2, BOX20 + 0.08, 25.9), H(4.7, 2.4, BOX20 + 0.08, 25.9)], -0.5, 0.2); for (const [x, w] of [[1.7, 2.2], [4.7, 2.4]]) q.pane({ x, w, lo: BOX20 + 0.08, hi: 25.9 }, -0.62, T.frame, 3, 1, 0.06, T.glass); rail(q, 0.05, 6.5, BOX20 + 0.08, 0.0); q.box(T.tin, 0, 6.61, TOP20 - 0.06, TOP20 + 0.08, -0.5, 0.05); q.quad('#c9c8c3', [2.9, 25.45, 0.55], [6.4, 25.45, 0.55], [6.4, 25.92, -0.45], [2.9, 25.92, -0.45]); q.quad('#a5a49f', [2.9, 25.92, -0.45], [6.4, 25.92, -0.45], [6.4, 25.45, 0.55], [2.9, 25.45, 0.55]); q.box('#c9c8c3', 2.9, 6.4, 25.3, 25.46, 0.53, 0.56);
  // thin roof slab over the glass of the ground floor
  q.quad(T.under, [0, 2.3, -0.4], [6.55, 2.3, -0.4], [6.55, 2.3, 0], [0, 2.3, 0]); lounge(q, 0, 6.2, 2.3, -1.2, 3, -0.28); q.box(T.wall, 6.2, 6.55, -1.2, 2.3, -0.4, 0);
};
const L14 = 12.57, A14 = 3.1, B14 = 9.8, D14 = 0.66, R14 = rows(3.6, 1.58, 2.65, 7), BOX14 = 21.75, TOP14 = 25.02;
const no14 = (q: Part): void => {
  field(q, [[99, T.pale]], 0, A14, 2.6, 21.75, [[2.05, 1.44]], R14, WT, 5); field(q, [[99, T.pale]], B14, L14, 2.6, 21.75, [[11.3, 1.4]], R14, WT, 8); q.wall(T.pale, A14, B14, 2.6, 2.7, [], 0, 0.2);
  put(q, 0, 0, D14, (t) => field(t, [[99, T.pale]], A14, B14, 2.6, BOX14, [[5.2, 1.5], [7.6, 1.5]], R14, WT, 15)); boxed(q, T.pale, A14, B14, 2.6, BOX14, D14, T.tin, T.under);
  // last storey runs through behind the front
  field(q, [[99, T.pale]], 0, L14, 21.75, TOP14, [[2.05, 1.2], [5.0, 1.2], [7.8, 1.2], [11.3, 1.2]], [[22.25, 23.75]], WT, 21); q.run([[0, 0], [L14, 0]], [[0, 24.55], [0.3, 24.62], [0.34, 24.72], [0, 24.76]], T.pale); const g: Pt2[] = Array.from({ length: 7 }, (_, i): Pt2 => { const a = Math.PI + (i * Math.PI) / 6; return [0.42 + Math.cos(a) * 0.09, 24.84 + Math.sin(a) * 0.09]; }); q.run([[0, 0], [L14, 0]], g, T.tin); q.run([[0, 0], [L14, 0]], [...g].reverse(), T.tin); q.quad(T.tin, [0, 24.84, 0.34], [L14, 24.84, 0.34], [L14, TOP14 + 0.05, 0], [0, TOP14 + 0.05, 0]); q.railing('iron#6a6d6f', 0.1, L14 - 0.1, TOP14 + 0.02, 0.5, 0.05, 0.6, 0.02);
  // name on the cheek that looks up the street
  q.on([B14, D14], [B14, 0], (t, l) => down(t, T.letter, 'HOTEL DAS TIGRA', l / 2, 11.95, 0.44, 0.6, 0.0));
  // ground floor: pier of dark green marble, dark glass set back, garage
  q.box(T.stone, 0, 0.62, -1.2, 2.6, -0.4, 0.0); q.detail(0.05, () => { for (const [x, y, u, v] of [[0.1, 0.3, 0.4, 0.75], [0.35, 1.0, 0.15, 1.5], [0.2, 1.7, 0.5, 2.2], [0.45, 0.1, 0.55, 0.5], [0.08, 2.0, 0.22, 2.45]]) q.limb(T.vein, [x, y, 0.002], [u, v, 0.002], 0.008, 0.004, 3); }); q.box('#1b1d22', 0.62, 1.55, -1.2, 2.45, -0.75, -0.7); q.box('metal#8f9294', 1.5, 1.6, -1.2, 2.6, -0.6, -0.05);
  q.box(T.pale, 1.6, 2.0, -1.2, 2.6, -0.4, 0); for (let k = 0; k < 4; k++) { const a = 2.05 + k * 1.02; q.box('#a7a399', a, a + 0.98, -1.2, 2.45, -0.3, -0.24); q.detail(0.08, () => { for (let i = 0; i < 4; i++) q.box('#b4b0a6', a + 0.12, a + 0.86, 0.12 + i * 0.58, 0.58 + i * 0.58, -0.24, -0.215); }); } q.box(T.pale, 6.13, 6.4, -1.2, 2.6, -0.4, 0); lounge(q, 6.4, 8.1, 2.6, -1.2, 1, -0.3); q.box(T.pale, 8.1, 8.75, -1.2, 2.6, -0.4, 0); q.box('#20242a', 8.75, 11.2, -1.2, 2.4, -1.3, -1.25); for (const [x, s] of [[8.75, 1], [11.2, -1]]) { const o: Q3[] = [[x, -1.2, 0], [x, -1.2, -1.25], [x, 2.4, -1.25], [x, 2.4, 0]]; q.quad('#8f8c84', ...((s > 0 ? o : [o[1], o[0], o[3], o[2]]) as [Q3, Q3, Q3, Q3])); } q.box('#5a5d60', 8.75, 11.2, 2.4, 2.6, -1.25, 0.0); q.box(T.pale, 11.2, L14, -1.2, 2.6, -0.4, 0); q.quad(T.under, [0, 2.6, -0.8], [B14, 2.6, -0.8], [B14, 2.6, 0], [0, 2.6, 0]);
  pipe(q, T.tin, L14 - 0.14, 0.2, 24.8);
};

// ---- number 12: brown front, its middle on a base without a wall; soot on the lower storeys
const N = { wall: '#a89e91', cheek: '#a99781', low: '#978d83', dirt: '#9f958a', frame: 'sash#d3d3ce', blind: '#cfcfca', glass: '#555b5e', sill: 'metal#c0c0bc', pale: '#bdb9b0', door: '#4b4038', tin: 'metal#7d8184' }, WN: Win = { frame: N.frame, glass: N.glass, sill: N.sill, back: 0.2, blind: N.blind, stain: '#8f857b' };
const L12 = 14.29, A12 = 3.35, B12 = 9.75, D12 = 0.88, R12 = rows(3.77, 1.63, 2.97, 7), BOX12 = 24.05, TOP12 = 26.81, bands12: Array<[number, string]> = [[6.05, N.low], [9.0, N.dirt], [99, N.wall]];
const no12 = (q: Part): void => {
  field(q, bands12, 0, A12, 2.9, 24.2, [[2.25, 1.48]], R12, WN, 4); field(q, bands12, B12, L12, 2.9, 24.2, [[11.6, 1.5]], R12, WN, 9); q.wall(N.wall, 0, L12, 24.2, TOP12, [], 0, 0.2);
  put(q, 0, 0, D12, (t) => field(t, bands12, A12, B12, 2.9, BOX12, [[5.02, 1.86], [8.08, 1.86]], R12, WN, 17)); boxed(q, N.cheek, A12, B12, 2.9, BOX12, D12, N.tin, '#6f685f'); rail(q, A12 + 0.05, B12 - 0.05, BOX12 + 0.07, D12 - 0.02);
  q.run([[0, 0], [L12, 0]], [[0, 26.3], [0.06, 26.33], [0.1, 26.45], [0.32, 26.52], [0.36, 26.66], [0, 26.72]], N.wall); q.box(N.tin, 0, L12, 26.68, TOP12 + 0.05, -0.2, 0.4);
  // ground floor set back behind pale posts
  const z = -0.55; q.box(N.low, 0, 0.75, -1.4, 2.9, -0.6, 0); q.box(N.pale, 2.7, A12 + 0.35, -1.4, 2.9, -0.6, 0.0); q.box('#58524b', 0.75, 2.7, 2.35, 2.9, z, 0); q.box(N.door, 0.75, 2.7, -1.4, 2.35, z - 0.1, z); for (const x of [1.24, 2.21]) { q.box('sky#454c50', x - 0.36, x + 0.36, 0.95, 2.2, z, z + 0.02); q.box('#5b4e44', x - 0.38, x + 0.38, 0.12, 0.8, z, z + 0.03); }
  q.box('#5c564f', A12 + 0.35, B12, 2.45, 2.9, z, z + 0.12); const c = [3.7, 5.2, 6.7, 8.2, 9.75]; for (let k = 0; k < 4; k++) { const [a, b] = [c[k], c[k + 1]]; q.box(N.pale, b - 0.24, b, -1.4, 2.9, z, -0.02); if (k === 2) { q.box(N.door, a, b - 0.24, -1.4, 2.45, z - 0.1, z); q.box('sky#434a4d', a + 0.14, b - 0.38, 0.5, 2.3, z, z + 0.02); } else { q.box('sky#4a5255', a, b - 0.24, 0.62, 2.45, z - 0.05, z); q.box(N.frame, a, b - 0.24, 1.82, 1.88, z, z + 0.04); for (const x of [a, (a + b - 0.24) / 2 - 0.03, b - 0.3]) q.box(N.frame, x, x + 0.06, 0.62, 2.45, z, z + 0.05); q.box(N.low, a, b - 0.24, -1.4, 0.62, z - 0.05, z + 0.1); } } q.quad('#6f685f', [0.75, 2.9, z], [B12, 2.9, z], [B12, 2.9, 0], [0.75, 2.9, 0]);
  q.wall(N.low, B12, L12, -1.4, 2.9, [H(11.6, 1.5, 0.9, 2.3)], 0, 0.3); win(q, { x: 11.6, w: 1.5, lo: 0.9, hi: 2.3 }, WN, 2); q.box('#77706a', B12, L12, -1.4, 0.5, 0, 0.03); pipe(q, N.tin, 0.12, 0.2, 26.4);
};

// ---- number 8-10: 37 metres of the same window, drawn on two records
const G = { wall: '#a39887', low: '#988d7d', foot: '#7f776c', frame: 'sash#cbcac3', glass: '#575d5f', sill: 'metal#a7a69f', shutter: '#a9a69b', stone: '#8d8a80', tin: 'metal#5c6063', roof: 'metal#66605a', box: '#b4b1a8' }, WG: Win = { frame: G.frame, glass: G.glass, sill: G.sill, back: 0.2, stain: '#8f8474' };
const R10 = rows(3.17, 1.47, 2.752, 8), CUT = 26.76, L10 = 37.4, TOP10 = 28.26, EAVE = 24.42;
const C10: Pt2[] = [[1.85, 1.44], [6.1, 1.5], [10.2, 1.5], [14.26, 1.48], [17.83, 0.85], [20.0, 0.9], [23.5, 1.5], [27.65, 1.44], [31.85, 1.48], [35.86, 1.42]];
/** the part of the front from a to b; y grows with the difference of the two records */
const long = (a: number, b: number, dy: number, top: number) => (o: Part): void => {
  const q = new Part(), mine = (x: number): boolean => x > a && x < b, cols = C10.filter(([x]) => mine(x)), plain = cols.filter(([x]) => x !== 17.83 && x !== 20.0);
  q.wall(G.wall, a, b, 2.2, 5.3, [...plain.map(([x, w]) => H(x, w, R10[0][0], R10[0][1])), ...(mine(19) ? [H(18.95, 3.3, 2.4, 4.98)] : [])], 0, 0.2); plain.forEach(([x, w], i) => win(q, { x, w, lo: R10[0][0], hi: R10[0][1] }, WG, i + 40)); field(q, [[99, G.wall]], a, b, 5.3, EAVE, cols, R10.slice(1), WG, 30 + a);
  if (mine(19)) put(q, 18.95, 0, 0, (t) => { // window of the stairs in a frame of carved stone
    const m = G.stone; t.box(m, -1.65, 1.65, 2.4, 4.98, -0.2, -0.12); for (const [u, v, y0, y1] of [[-1.85, -1.62, 2.3, 5.1], [1.62, 1.85, 2.3, 5.1], [-1.85, 1.85, 4.94, 5.14], [-1.9, 1.9, 2.22, 2.4]]) t.box(m, u, v, y0, y1, -0.12, 0.08); for (const x of [-0.95, 0, 0.95]) t.box(m, x - 0.09, x + 0.09, 2.4, 4.94, -0.12, 0.02); for (const x of [-0.5, 0.5]) { t.pane({ x, w: 0.62, lo: 2.65, hi: 4.75 }, -0.13, G.frame, 1, 3, 0.05, G.glass); }
    t.detail(0.08, () => { for (const x of [-1.3, 1.3]) for (let k = 0; k < 4; k++) { t.box(m, x - 0.24, x + 0.24, 2.52 + k * 0.6, 3.0 + k * 0.6, -0.12, -0.07); t.arc(m, x, 2.76 + k * 0.6, 0.08, 0.17, -0.07, -0.03, 0, Math.PI * 2, 8); } }); });
  // ground floor: grilles and shutters on the left, door and garage in the middle, low wide windows up the street
  const lows: Hole[] = [...[1.85, 6.1, 10.2, 14.26].map((x) => H(x, 1.4, 0.55, 1.86)), H(18.0, 1.3, -1, 1.75), H(21.6, 2.3, -1, 1.85), ...[25.3, 29.0, 32.6, 35.6].map((x) => H(x, 1.9, 1.0, 1.95))].filter((h) => mine(h.x)); q.wall(G.low, a, b, -2, 2.2, lows, 0, 0.25);
  for (const h of lows) { const e = h.w / 2; if (h.x < 15) { q.box(G.shutter, h.x - e, h.x + e, h.lo, h.hi, -0.25, -0.12); q.detail(0.05, () => { for (let y = h.lo + 0.08; y < h.hi; y += 0.1) q.box('#bdbab0', h.x - e + 0.05, h.x + e - 0.05, y, y + 0.05, -0.12, -0.095); }); q.box(G.sill, h.x - e - 0.03, h.x + e + 0.03, h.lo - 0.05, h.lo, 0, 0.05); } else if (h.x === 18.0) { q.box('#43392f', h.x - e, h.x + e, -2, h.hi, -0.3, -0.25); for (const s of [-1, 1]) q.box('sky#4a5052', h.x + s * 0.32 - 0.2, h.x + s * 0.32 + 0.2, 0.45, 1.6, -0.25, -0.235); q.box(G.tin, h.x - 0.95, h.x + 0.95, 1.98, 2.06, 0, 0.75); } else if (h.x === 21.6) { q.box('#a9a59b', h.x - e, h.x + e, -2, h.hi, -0.25, -0.15); q.detail(0.05, () => { for (let k = 1; k < 9; k++) q.flat('#8c887f', h.x - e, h.x + e, -0.6 + k * 0.27, -0.585 + k * 0.27, -0.146); }); } else { q.pane(h, -0.2, 'sash#3d3f41', 3, 1, 0.05, '#40474a'); q.quad('metal#6f7376', [h.x - e, h.hi - 0.62, 0.22], [h.x + e, h.hi - 0.62, 0.22], [h.x + e, h.hi, -0.1], [h.x - e, h.hi, -0.1]); } }
  { const f = [a, ...lows.filter((h) => h.lo < 0).flatMap((h) => [h.x - h.w / 2, h.x + h.w / 2]), b]; for (let i = 0; i < f.length; i += 2) q.box(G.foot, f[i], f[i + 1], -2, 0.42, 0, 0.04); }
  // eaves with a gutter, the steep roof over them and four great dormers
  q.run([[a, 0], [b, 0]], [[0, EAVE - 0.28], [0.26, EAVE - 0.2], [0.42, EAVE - 0.12], [0.44, EAVE], [0, EAVE + 0.02]], G.wall); const g: Pt2[] = Array.from({ length: 7 }, (_, i): Pt2 => { const u = Math.PI + (i * Math.PI) / 6; return [0.53 + Math.cos(u) * 0.09, EAVE + 0.02 + Math.sin(u) * 0.09]; }); q.run([[a, 0], [b, 0]], g, G.tin); q.run([[a, 0], [b, 0]], [...g].reverse(), G.tin); q.quad(G.roof, [a, EAVE, 0.44], [b, EAVE, 0.44], [b, top, 0], [a, top, 0]); q.detail(0.08, () => { for (let x = Math.ceil(a / 0.6) * 0.6; x < b; x += 0.6) q.quad('metal#7a746d', [x - 0.02, EAVE, 0.46], [x + 0.02, EAVE, 0.46], [x + 0.02, top, 0.02], [x - 0.02, top, 0.02]); for (let x = a + 0.4; x < b; x += 0.8) q.box(G.tin, x - 0.015, x + 0.015, EAVE + 0.1, EAVE + 0.32, 0.36, 0.38); });
  for (const x of [11.4, 18.6, 24.35, 33.0]) if (mine(x)) put(q, x, 0, 0, (t) => { const y0 = EAVE + 0.55, y1 = top - 0.12, d = 0.5, e = 2.1; t.wall(G.box, -e, e, y0, y1, [H(-1.05, 1.3, y0 + 0.75, y1 - 0.4), H(1.05, 1.3, y0 + 0.75, y1 - 0.4)], d, 0.2); for (const s of [-1.05, 1.05]) t.pane({ x: s, w: 1.3, lo: y0 + 0.75, hi: y1 - 0.4 }, d - 0.16, G.frame, 2, 1, 0.06, G.glass); t.quad(G.box, [-e, y0, 0], [-e, y0, d], [-e, y1, d], [-e, y1, 0]); t.quad(G.box, [e, y0, d], [e, y0, 0], [e, y1, 0], [e, y1, d]); t.box(G.tin, -e - 0.12, e + 0.12, y1, y1 + 0.12, -0.3, d + 0.14); });
  for (const x of [8.75, 30.0]) if (mine(x)) pipe(q, G.tin, x, 0.1, EAVE, 0.14);
  o.add(q, -a, dy, 0);
};

const D: Array<[string, number, string, string, FrontPlan['lines'], Array<[string, number]>]> = [
  ['context-2082', TOP20, T.wall, 'commons:Tiefer Graben 18 Ansicht 1.jpg', [{ edges: [0], at: [] }, { edges: [1], at: [] }, { edges: [2], at: [] }, { edges: [3], at: [] }], [['A20', 0], ['B20', 1], ['C20', 2], ['D20', 3]]],
  ['context-1721', TOP14, T.pale, 'commons:Tiefer Graben 16 Ansicht 1.jpg', [{ edges: [0], at: [] }], [['A14', 0]]],
  ['context-1719', TOP12, N.wall, '', [{ edges: [1], at: [] }], [['A12', 0]]],
  ['context-890', TOP10, G.wall, '', [{ edges: [5], at: [] }], [['A10', 0]]],
  ['context-875', 27.87, G.wall, '', [{ edges: [0], at: [] }], [['A8', 0]]],
];
export const frontsD: FrontPlan[] = D.map(([house, top, wall, photo, lines, own]) => ({ house, photos: ['commons:Wien I TieferGraben 7075 201703.jpg', 'commons:Tiefer Graben Wien 2022-08-08 01.jpg', 'commons:Tiefer Graben Wien 2022-08-08 02.jpg', ...(photo ? [photo] : [])], shop: -1, open: true, top, wall, trim: wall, sashes: 'sash#cbcac3', lines, rows: [none], members: placed(S, own) }));
export const tiefergrabenD: Pieces = { [`${S}A20`]: recess20, [`${S}B20`]: cheek20, [`${S}C20`]: step20, [`${S}D20`]: front20, [`${S}A14`]: no14, [`${S}A12`]: no12, [`${S}A10`]: long(0, CUT, 0, TOP10), [`${S}A8`]: long(CUT, L10, -0.395, TOP10) };
