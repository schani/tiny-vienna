import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { cartouche } from './biberKit';
import { letters } from './herrengassePieces';
import { corbels, trellis } from './ringPieces';
import { jamb, sillOn } from './schillerPieces';
import { turned } from './schillerRow';
import { bay, even, house, pipe } from './viertelKit';

/** Biberstraße 1, Dr.-Karl-Lueger-Platz 5 and Dominikanerbastei 2 (about 1905): white house with round corners, bands of stone, balconies of green iron round the corners and a cornice that stands far out. Walls drawn by the piece itself because of the round corners. After photographs of Commons, see photos.md. */

const W: Mat = '#dedcd4', S: Mat = '#e2e0d9', B0: Mat = '#d8d6ce', D: Mat = 'sash#e3e1da', G: Mat = 'iron#4c6a58', STONE: Mat = '#b9b2a4', LEAD: Mat = 'metal#5d6264';
const R = 3.2, LA = 31.2, LB = 32.17, LC = 32.15, DA = (84.3 * Math.PI) / 180, DC = (91.9 * Math.PI) / 180, TA = R * Math.tan(DA / 2), TC = R * Math.tan(DC / 2);
type Win = { x: number; w: number; lo: number; hi: number; cols: number; rows: number };
type Spot = 'n' | 'w' | 'm' | 'gate' | 'shop';
const LEVEL: Array<[number, number]> = [[8.95, 11.45], [13.1, 15.55], [17.05, 19.35]];

/** stone bands between the openings of one storey, from a to b */
const bands = (q: Part, a: number, b: number, y0: number, y1: number, wins: Win[], m: Mat = B0, step = 0.42): void => { for (let y = y0; y < y1 - 0.2; y += step) { let x = a; const cut = wins.filter((w) => w.lo - 0.1 < y + step && w.hi + 0.12 > y).sort((p, r) => p.x - r.x); for (const w of [...cut, { x: b + 5, w: 10 }]) { const e = w.x - w.w / 2; if (e - x > 0.1) q.box(m, x, e, y + 0.03, y + step - 0.05, 0, 0.06); x = Math.max(x, w.x + w.w / 2); } } };
/** wall with bands and windows on a round corner; the windows stand in a flat piece in its middle */
const curve = (q: Part, c: number, r: number, f0: number, f1: number, y0: number, y1: number, wins: Array<[number, number]>, banded: Array<[number, number]>): void => {
  const fm = (f0 + f1) / 2, h = Math.asin(0.66 / r), at = (f: number): Pt2 => [c + r * Math.sin(f), -r + r * Math.cos(f)], n = 7; for (const [a, b] of [[f0, fm - h], [fm + h, f1]]) turned(q, W, c, -r, a, b, n, [[r, y0], [r, y1]]);
  q.on(at(fm - h), at(fm + h), (p, l) => { const W2 = wins.map(([lo, hi]) => ({ x: l / 2, w: 1.24, lo, hi })); p.wall(W, 0, l, y0, y1, W2, 0, 0.2); for (const v of W2) { p.casement(v, -0.2, D, 2, 2); sillOn(p, S, l / 2, 0.8, v.lo - 0.02, 0.2, false); p.box(S, l / 2 - 0.66, l / 2 + 0.66, v.hi + 0.02, v.hi + 0.12, 0, 0.08); } });
  for (const [b0, b1] of banded) for (let y = b0; y < b1 - 0.2; y += 0.42) { const open = wins.some(([lo, hi]) => y + 0.42 > lo - 0.1 && y < hi + 0.1), prof: Pt2[] = [[r, y + 0.03], [r + 0.06, y + 0.03], [r + 0.06, y + 0.37], [r, y + 0.37]]; if (open) for (const [a, b] of [[f0, fm - h * 1.02], [fm + h * 1.02, f1]]) turned(q, B0, c, -r, a, b, 5, prof); else turned(q, B0, c, -r, f0, f1, 9, prof); }
};
/** what runs round the whole house: foot, height, how far out, colour, what is drawn under it */
const RIMS: Array<[number, number, number, Mat]> = [[-0.6, 0.6, 0.1, '#aaa69b'], [4.12, 4.26, 0.12, S], [4.26, 4.42, 0.22, S], [19.95, 20.07, 0.07, S], [21.15, 21.3, 0.12, S], [21.3, 21.5, 0.24, S], [22.0, 22.32, 1.32, S], [22.32, 22.55, 1.44, S], [22.55, 22.6, 1.4, LEAD]];
const arc = (q: Part, c: number, r: number, f0: number, f1: number, y0: number, y1: number, e: number, m: Mat): void => turned(q, m, c, -r, f0, f1, 10, [[r - 0.25, y0], [r + e, y0], [r + e, y1], [r - 0.25, y1]]);
/** straight part of a side from a to b with its axes; `end`: axes in the banded strips beside a round corner */
const run = (q: Part, a: number, b: number, xs: number[], o: { low: Spot[]; mid: Spot[]; end: number[]; strips: Array<[number, number]>; seed: number }): void => {
  const wide = (k: Spot): number => (k === 'w' ? 1.95 : k === 'm' ? 1.65 : 1.28), low: Win[] = xs.flatMap((x, i) => (o.low[i] === 'gate' ? [{ x, w: 1.9, lo: -0.6, hi: 3.3, cols: 0, rows: 0 }] : o.low[i] === 'shop' ? [{ x, w: 1.75, lo: -0.6, hi: 3.35, cols: 0, rows: 0 }] : [{ x, w: wide(o.low[i]), lo: 0.85, hi: 3.35, cols: o.low[i] === 'n' ? 2 : 3, rows: 2 }])), mid: Win[] = xs.map((x, i) => ({ x, w: wide(o.mid[i]), lo: 4.8, hi: 7.3, cols: o.mid[i] === 'n' ? 2 : 3, rows: 2 }));
  const up = LEVEL.map(([lo, hi]) => xs.map((x): Win => ({ x, w: 1.24, lo, hi, cols: 2, rows: 2 }))), floor = (y0: number, y1: number, w: Win[]): void => { q.wall(W, a, b, y0, y1, w, 0, 0.22); for (const v of w) if (v.cols) q.casement(v, -0.2, D, v.cols, v.rows); };
  floor(-0.6, 4.3, low); floor(4.3, 8.4, mid); floor(8.4, 12.7, up[0]); floor(12.7, 16.6, up[1]); floor(16.6, 22, up[2]); bands(q, a, b, 0.62, 4.1, low); bands(q, a, b, 4.5, 7.8, mid); bands(q, a, b, 8.75, 12.1, up[0]); for (const [u, v] of o.strips) { bands(q, u, v, 13.1, 19.9, [...up[1], ...up[2]]); }
  for (const [y0, y1, e, m] of RIMS) if (y0 < 0) { let x = a; for (const w of [...low.filter((v) => v.lo < 0), { x: b + 5, w: 10 }]) { if (w.x - w.w / 2 > x) q.box(m, x, w.x - w.w / 2, y0, y1, 0, e, true); x = w.x + w.w / 2; } } else q.box(m, a, b, y0, y1, -0.05, e, true);
  corbels(q, S, a, b, 21.5, 22.0, 1.15, 0.92, 0.42); q.box(S, a, b, 7.85, 7.95, 0, 0.07); q.box(S, a, b, 8.55, 8.68, 0, 0.09, true);
  for (const [i, x] of xs.entries()) {
    const n = (i * 7 + o.seed) % 5; for (const [k, [lo, hi]] of LEVEL.entries()) { sillOn(q, S, x, 0.82, lo - 0.02, 0.2, false); if ((n + k) % 3 === 0) q.box('#d3d1ca', x - 0.55, x + 0.55, lo + 0.9 + ((n * 0.37) % 0.8), hi - 0.05, -0.19, -0.175); } for (const [v, w] of [[mid[i], wide(o.mid[i])], [low[i], wide(o.low[i])]] as const) if (v.cols) { sillOn(q, S, x, w / 2 + 0.16, v.lo - 0.02, 0.18, false); if ((n + (v.lo > 4 ? 1 : 0)) % 2 === 0) q.box('#d3d1ca', x - w / 2 + 0.08, x + w / 2 - 0.08, v.hi - 0.8, v.hi - 0.05, -0.19, -0.175); }
    if (o.end.includes(i)) continue;
    // upper storeys between the strips: frames, straight hoods, bands of three lines beside the last windows
    jamb(q, S, x, 0.62, 13.1, 15.55, 0.14, 0.07); jamb(q, S, x, 0.62, 17.05, 19.35, 0.14, 0.07); q.box(S, x - 0.96, x + 0.96, 15.98, 16.12, 0, 0.26, true); q.box(S, x - 1.06, x + 1.06, 16.12, 16.3, 0, 0.42, true); q.box(S, x - 0.76, x + 0.76, 16.45, 16.95, 0, 0.05);
  }
  const free = xs.filter((_, i) => !o.end.includes(i)); for (const [i, x] of free.entries()) { const l = i ? (free[i - 1] + x) / 2 : Math.max(a, x - 1.9); if (i) { q.detail(0.09, () => { for (const y of [18.1, 18.28, 18.46]) q.box(S, free[i - 1] + 0.8, x - 0.8, y, y + 0.08, 0, 0.04); }); hang(q, l); } ledge(q, i ? l + 0.42 : l, i + 1 < free.length ? (x + free[i + 1]) / 2 - 0.42 : Math.min(b, x + 1.9)); }
};
/** long shield between two windows of the second floor with wings of scrolls at the ledge */
const hang = (q: Part, x: number): void => { q.prism(S, [[x - 0.2, 10.95], [x + 0.2, 10.95], [x + 0.32, 11.5], [x + 0.24, 12.5], [x - 0.24, 12.5], [x - 0.32, 11.5]], 0, 0.16); q.ball(S, [x, 11.3, 0.14], [0.2, 0.26, 0.1], 7); cartouche(q, S, x, 12.75, 0.78, 0.62, 0.14); q.detail(0.1, () => { for (const s of [-1, 1]) { q.limb(S, [x + s * 0.3, 11.1, 0.08], [x + s * 0.36, 12.3, 0.08], 0.07, 0.05, 5); q.arc(S, x + s * 0.34, 10.98, 0.04, 0.14, 0, 0.12, 0, Math.PI * 2, 8); q.limb(S, [x + s * 0.25, 12.8, 0.14], [x + s * 0.62, 13.15, 0.1], 0.12, 0.05, 5); q.arc(S, x + s * 0.6, 13.08, 0.05, 0.16, 0, 0.16, 0, Math.PI * 2, 8); } }); };
/** ledge under the windows of the third floor with small wreaths below it */
const ledge = (q: Part, a: number, b: number): void => { q.box(S, a, b, 12.62, 12.76, 0, 0.16, true); q.box(S, a, b, 12.76, 12.94, 0, 0.3, true); q.detail(0.1, () => { const n = Math.max(2, Math.round((b - a) / 0.42)), u = (b - a) / n; for (let k = 0; k < n; k++) { const c = a + (k + 0.5) * u; q.arc(S, c, 12.36, 0.08, 0.15, 0, 0.05, 0, Math.PI * 2, 8); q.ball(S, [c, 12.36, 0.02], [0.05, 0.05, 0.04], 4); } }); q.box(S, a, b, 12.12, 12.18, 0, 0.04); };
/** balcony round a corner: straight piece from a to b, z before the wall */
const deck = (q: Part, a: number, b: number, at: number[], ends: [boolean, boolean]): void => { q.box(S, a, b, 12.45, 12.62, 0, 0.86, true); q.box(S, a, b, 12.62, 12.86, 0, 0.98, true); for (const x of at) { bracket(q, S, x, 11.35, 12.45, 0, 0.72, 0.52); q.detail(0.1, () => q.box(S, x - 0.34, x + 0.34, 12.32, 12.45, 0, 0.8, true)); } trellis(q, a, b, 12.86, 1.0, 0.92, G); for (const [x, e] of [[a, ends[0]], [b, ends[1]]] as const) if (e) q.on(x === a ? [x, 0] : [x, 0.92], x === a ? [x, 0.92] : [x, 0], (p, l) => trellis(p, 0, l, 12.86, 1.0, 0, G)); };
const round = (q: Part, c: number, f0: number, f1: number): void => {
  curve(q, c, R, f0, f1, -0.6, 22, [LEVEL[1], LEVEL[2]], [[0.62, 4.1], [4.5, 7.8], [8.75, 12.1], [13.1, 19.9]]); for (const [y0, y1, e, m] of RIMS) arc(q, c, R, f0, f1, y0, y1, e, m); arc(q, c, R, f0, f1, 7.85, 7.95, 0.07, S); arc(q, c, R, f0, f1, 8.55, 8.68, 0.09, S);
  const n = Math.round(((f1 - f0) * (R + 0.6)) / 0.92), P = (f: number, r: number): Pt2 => [c + r * Math.sin(f), -R + r * Math.cos(f)]; for (let k = 0; k < n; k++) { const f = f0 + ((f1 - f0) * (k + 0.5)) / n, u = 0.4 / R; q.on(P(f - u, R), P(f + u, R), (g, l) => bracket(g, S, l / 2, 21.5, 22.0, -0.05, 1.15, 0.42)); }
  // slab of the cornice up to the sharp corner of the attic, balcony with its rail
  turned(q, S, c, -R, f0, f1, 10, [[0.1, 21.98], [R, 21.98]], 0.8); turned(q, LEAD, c, -R, f0, f1, 10, [[R + 1.4, 22.6], [0.1, 22.66]]); turned(q, S, c, -R, f0, f1, 10, [[R, 12.45], [R + 0.86, 12.45], [R + 0.86, 12.62], [R + 0.98, 12.62], [R + 0.98, 12.86], [R, 12.86]]);
  const m = 6; for (let k = 0; k < m; k++) q.on(P(f0 + ((f1 - f0) * k) / m, R + 0.92), P(f0 + ((f1 - f0) * (k + 1)) / m, R + 0.92), (g, l) => trellis(g, 0, l, 12.86, 1.0, 0, G));
};
/** attic over the cornice; its corners are tighter, so that the roof's sharp edge stays under its coping */
const RT = 1.75, attic = (q: Part, a: number, b: number, xs: number[]): void => { const w = xs.map((x) => ({ x, w: 1.3, lo: 23.55, hi: 24.85 })); q.wall(W, a, b, 22.5, 26.05, w, 0, 0.2); for (const v of w) { q.casement(v, -0.2, 'sash#4d5052', 2, 1); jamb(q, S, v.x, 0.65, 23.55, 24.85, 0.1, 0.05); for (const s of [-1, 1]) q.box(S, v.x + s * 1.02 - 0.12, v.x + s * 1.02 + 0.12, 22.6, 25.4, 0, 0.07); } q.box(S, a, b, 25.4, 25.55, 0, 0.1, true); q.box(S, a, b, 26.05, 26.2, -0.3, 0.42, true); q.box(LEAD, a, b, 26.2, 26.36, -0.6, 0.5, true); };
const atticRound = (q: Part, c: number, f0: number, f1: number): void => { turned(q, W, c, -RT, f0, f1, 8, [[RT, 22.5], [RT, 26.05]]); for (const [y0, y1, e, m] of [[25.4, 25.55, 0.1, S], [26.05, 26.2, 0.42, S], [26.2, 26.36, 0.5, LEAD]] as const) arc(q, c, RT, f0, f1, y0, y1, e, m); turned(q, LEAD, c, -RT, f0, f1, 8, [[RT + 0.5, 26.36], [0.05, 26.4]]); };
const TA2 = RT * Math.tan(DA / 2), TC2 = RT * Math.tan(DC / 2);
/** gate under a straight lintel */
const gate = (q: Part, x: number, nr: string): void => { q.box('sash#3c4a45', x - 0.95, x + 0.95, 2.62, 2.74, -0.38, -0.24); q.box('#2c3236', x - 0.95, x + 0.95, 2.74, 3.3, -0.36, -0.34); for (const s of [-1, 1]) { q.box('sash#3c4a45', Math.min(x, x + s * 0.95), Math.max(x, x + s * 0.95), -0.5, 2.62, -0.38, -0.31); for (const [a, b] of [[0.25, 1.0], [1.15, 2.45]]) q.box('sash#48574f', x + s * 0.48 - 0.33, x + s * 0.48 + 0.33, a, b, -0.31, -0.28); q.ball('metal#8c7a4a', [x + s * 0.1, 1.15, -0.27], 0.045, 6); q.box(W, x + s * 0.95 - 0.01, x + s * 0.95 + 0.01, -0.5, 3.3, -0.4, 0); } q.box(W, x - 0.95, x + 0.95, 3.3, 3.32, -0.4, 0); q.box('#a8a498', x - 0.95, x + 0.95, -0.6, 0.06, -0.4, 0.06, true); for (const s of [-1, 1]) bracket(q, S, x + s * 1.2, 3.35, 3.85, 0, 0.42, 0.24); q.box(S, x - 1.5, x + 1.5, 3.85, 4.1, 0, 0.5, true); q.box('#24305c', x + 1.2, x + 1.5, 2.5, 2.76, 0.06, 0.1); letters(q, '#e6e6e2', nr, x + 1.35, 2.63, 0.15, 0.102, 0.24, 0.004, true); };
/** the stone portal of no. 5: rough piers, heavy lintel with two urns, door leaves of green iron */
const portal = (q: Part, x: number): void => {
  q.wall(STONE, x - 2.1, x + 2.1, -0.6, 4.35, [{ x, w: 1.95, lo: -0.6, hi: 3.25 }], 0.5, 0.85); for (const s of [-1, 1]) { q.box(STONE, x + s * 2.1 - 0.005, x + s * 2.1 + 0.005, -0.6, 4.35, 0, 0.5); q.detail(0.08, () => { for (let k = 0; k < 9; k++) q.box('#bfb8aa', x + s * 1.68 - 0.42, x + s * 1.68 + 0.42, 0.5 + k * 0.4, 0.86 + k * 0.4, 0.5, 0.56); }); q.lathe(STONE, [[0.24, 4.78], [0.24, 4.9], [0.12, 5.0], [0.3, 5.3], [0.34, 5.52], [0.26, 5.66], [0.3, 5.74], [0, 5.86]], x + s * 1.62, 0.36, 10); }
  for (const [w, d] of [[1.12, 0.55], [1.28, 0.6]]) { for (const s of [-1, 1]) q.box('#c2bbad', x + s * w - 0.07, x + s * w + 0.07, -0.5, 3.25 + (w - 0.98), 0.5, d); q.box('#c2bbad', x - w - 0.07, x + w + 0.07, 3.25 + (w - 0.98), 3.39 + (w - 0.98), 0.5, d); }
  q.detail(0.08, () => { for (let k = 0; k < 5; k++) q.box('#c2bbad', x - 1.4 + k * 0.7 - 0.16, x - 1.4 + k * 0.7 + 0.16, 4.05, 4.3, 0.5, 0.78); }); q.prism(STONE, [[x - 2.3, 4.35], [x + 2.3, 4.35], [x + 2.3, 4.72], [x, 4.8], [x - 2.3, 4.72]], 0, 0.95);
  const m: Mat = 'iron#3f6a66', z = -0.12; q.box('#23282a', x - 0.98, x + 0.98, -0.5, 3.25, z - 0.12, z - 0.1); q.box(m, x - 0.98, x + 0.98, 2.62, 2.74, z - 0.04, z + 0.06); q.box(m, x - 0.98, x + 0.98, 3.13, 3.25, z - 0.04, z + 0.06); q.ball('#e8e5da', [x, 2.94, z + 0.06], [0.2, 0.14, 0.03], 10); letters(q, '#2a2c2d', '5', x, 2.94, 0.17, z + 0.095, 0.2, 0.004, true);
  q.detail(0.06, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q.arc(m, x + s * (0.36 + k * 0.22), 2.94, 0.05, 0.1, z, z + 0.04, 0, Math.PI * 2, 8); }); for (const s of [-1, 1]) { q.box(m, Math.min(x, x + s * 0.98), Math.max(x, x + s * 0.98), -0.5, 1.0, z - 0.04, z + 0.04); for (const e of [0.05, 0.93]) q.box(m, x + s * e - 0.045, x + s * e + 0.045, 1.0, 2.62, z - 0.04, z + 0.06); q.detail(0.06, () => { for (let k = 0; k < 5; k++) q.box(m, x + s * (0.2 + k * 0.145) - 0.012, x + s * (0.2 + k * 0.145) + 0.012, 1.0, 2.62, z, z + 0.03); for (let k = 0; k < 4; k++) { q.arc(m, x + s * (0.22 + k * 0.18), 1.14, 0.05, 0.085, z, z + 0.04, 0, Math.PI * 2, 8); q.arc(m, x + s * (0.22 + k * 0.18), 2.48, 0.04, 0.075, z, z + 0.04, 0, Math.PI * 2, 8); q.box('iron#4b7873', x + s * (0.22 + k * 0.18) - 0.06, x + s * (0.22 + k * 0.18) + 0.06, 0.45, 0.85, z + 0.04, z + 0.06); } }); }
  q.box('#a8a498', x - 0.98, x + 0.98, -0.6, 0.12, -0.2, 0.62, true);
};
const XA = [...Array.from({ length: 9 }, (_, k) => 1.5 + k * 2.67), 26.4], XM = even(4.98, 27.05, 7), XC = XA.map((x) => LC - x).reverse();
const N9: Spot[] = ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n'];
export const Bib1 = house({
  key: 'bib1', house: 'context-3019', photos: ['commons:Dr.-Karl-Lueger-Platz 18.JPG', 'commons:Dr.-Karl-Lueger-Platz 19.JPG', 'commons:Wien 01 Dr.-Karl-Lueger-Platz a.jpg', 'commons:Biberstraße 02.JPG'], top: 26.3, foot: -0.9, wall: W, trim: S, base: B0, sashes: D,
  sides: [
    { edges: [0], L: LA, x: [], draw: (q) => { const e = LA - TA; run(q, 0, e, XA, { low: N9.map((s, i): Spot => (i === 4 ? 'gate' : s)).concat('w'), mid: [...N9, 'w'], end: [9], strips: [[24.55, e]], seed: 1 }); gate(q, XA[4], '2'); deck(q, 24.6, e, [25.25, 27.55], [true, false]); attic(q, 0, LA - TA2, XA); pipe(q, 0.12, 21.4, '#cfcdc5'); } },
    { edges: [1, 2, 3, 4, 5], L: LB, x: [], draw: (q) => {
      const a = TA, b = LB - TC; run(q, a, b, XM, { low: ['w', 'shop', 'w', 'gate', 'w', 'shop', 'm'], mid: ['w', 'w', 'w', 'w', 'm', 'm', 'm'], end: [0, 6], strips: [[a, 6.85], [25.2, b]], seed: 3 });
      for (const [i, s] of [[1, 'GOLDENE ZEITEN'], [5, 'VIVA LA MAMMA']] as const) bay(q, { x: XM[i], w: 1.75, hi: 3.35, kind: 'restaurant', m: 'metal#e0ded6', n: 2, doors: [0], board: s, bm: '#26282a', ink: '#e6e1d4', bh: 0.34 }); portal(q, XM[3]); deck(q, a, 7.7, [3.9, 6.15], [false, true]); deck(q, 24.4, b, [25.9, 28.2], [true, false]);
      round(q, TA, -DA, 0); round(q, LB - TC, 0, DC); attic(q, TA2, LB - TC2, XM); atticRound(q, TA2, -DA, 0); atticRound(q, LB - TC2, 0, DC);
    } },
    { edges: [6], L: LC, x: [], draw: (q) => { run(q, TC, LC, XC, { low: (['w'] as Spot[]).concat(N9.map((s, i): Spot => (i === 5 ? 'gate' : s))), mid: ['w', ...N9], end: [0], strips: [[TC, 7.6]], seed: 6 }); gate(q, XC[6], '1'); deck(q, TC, 7.55, [4.6, 6.9], [false, true]); attic(q, TC2, LC, XC); pipe(q, LC - 0.12, 21.4, '#cfcdc5'); } },
  ],
  rows: [], members: [],
});
