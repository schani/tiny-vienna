import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import type { Win } from './biberWall';
import { letters, type Hole } from './herrengassePieces';
import { house } from './viertelKit';

/** Hotel on Julius-Raab-Platz 1, Uraniastraße 2 and Reischachstraße 1 (1950s): dark stone up to the second floor, then slabs of travertine, on the square seven wide windows between narrow piers in a frame, plastered top floor behind a thin rail, dark roof with small dormers. Square and Uraniastraße after photographs, Reischachstraße from its upper storeys seen from afar, its ground floor inferred. See photos.md. */

const T: Mat = '#aca496', T2: Mat = '#a39b8d', T3: Mat = '#b5aea1', S2: Mat = '#a8a092', S3: Mat = '#b1a99c', P: Mat = '#cfcabb', DK: Mat = '#4a4642', DK2: Mat = '#433f3b', F: Mat = 'sash#b3ab8c', AL: Mat = 'metal#8b8d8c', LEAD: Mat = 'metal#5b5f61', SLATE: Mat = 'metal#4b4b4c', DORM: Mat = 'metal#33363a', RED: Mat = '#8f2632', VEIL: Mat = 'glass#7f9490';
const G0 = 7.0, ST = 26.05, TOP = 28.9, R = Array.from({ length: 6 }, (_, k): Pt2 => [23.4 - 3.06 * k, 25.4 - 3.06 * k]), HI: Pt2 = [26.55, 28.1];
/** curtain or blind; most rooms have pale nets */
const net = (q: Part, v: Win, z: number, k: number): void => { const a = v.x - v.w / 2 + 0.06, b = v.x + v.w / 2 - 0.06, c = [1, 0, 2, 1, 0, 3, 1, 2, 0, 1, 3][((k % 11) + 11) % 11]; if (c === 1) q.box('#b9bdb8', a, b, v.lo + 0.06, v.hi - 0.05, z, z + 0.008); else if (c === 2) { q.box('#b9bdb8', a, a + v.w * 0.42, v.lo + 0.06, v.hi - 0.05, z, z + 0.008); } else if (c === 3) for (const s of [a, b - v.w * 0.16]) q.box('#8f8a80', s, s + v.w * 0.16, v.lo + 0.06, v.hi - 0.05, z, z + 0.008); };
/** slabs of cut stone: thin joints in courses, some slabs a shade darker or lighter */
const slabs = (q: Part, a: number, b: number, y0: number, y1: number, wins: Win[], seed: number): void => { const h = 0.765, n = Math.round((y1 - y0) / h), u = (y1 - y0) / n; for (let j = 0; j < n; j++) { const y = y0 + j * u; let x = a; const cut = wins.filter((w) => w.lo < y + u - 0.05 && w.hi > y + 0.05).sort((s, t) => s.x - t.x), runs: Pt2[] = []; for (const w of cut) { if (w.x - w.w / 2 > x + 0.1) runs.push([x, w.x - w.w / 2]); x = w.x + w.w / 2; } if (b > x + 0.1) runs.push([x, b]); for (const [r0, r1] of runs) { q.detail(0.03, () => q.box('#8a8377', r0, r1, y - 0.007, y + 0.007, 0, 0.003)); const m = Math.max(1, Math.round((r1 - r0) / 1.25)); for (let i = 0; i < m; i++) { const s = r0 + ((r1 - r0) * i) / m, t = r0 + ((r1 - r0) * (i + 1)) / m, k = Math.abs(Math.sin((i + seed * 3.1 + r0) * 12.9 + j * 78.2) * 437.5) % 1; if (k < 0.3) q.flat(k < 0.16 ? S2 : S3, s, t, y + 0.007, y + u - 0.007, 0.002); if (i) q.detail(0.03, () => q.box('#8a8377', s - 0.006, s + 0.006, y, y + u, 0, 0.003)); } } } };
/** plain window of two lights set back in the stone */
const plain = (q: Part, v: Win, k: number): void => { q.casement(v, -0.2, F, 2, 0); net(q, v, -0.185, k); q.box(AL, v.x - v.w / 2 - 0.02, v.x + v.w / 2 + 0.02, v.lo - 0.03, v.lo, -0.2, 0.05); };
/** top floor in plaster, ledge and gutter; ends stretched round the corners by `l`, `r` */
const crown = (q: Part, L: number, xs: number[], w: number, l: number, r: number, seed: number): void => {
  const W = xs.map((x): Win => ({ x, w, lo: HI[0], hi: HI[1] })); q.wall(P, 0, L, ST, TOP - 0.3, W, 0, 0.22); for (const [i, v] of W.entries()) plain(q, v, i * 3 + seed); for (const [y0, y1, d, m] of [[TOP - 0.3, TOP - 0.12, 0.16, P], [TOP - 0.12, TOP, 0.32, P], [TOP, TOP + 0.05, 0.36, LEAD]] as Array<[number, number, number, Mat]>) q.box(m, -d * l, L + d * r, y0, y1, -0.1, d, true);
};
/** dark roof with a row of small dormers, hipped by `l`, `r` metres at the ends */
const roof = (q: Part, L: number, l: number, r: number, xs: number[]): void => {
  const y0 = TOP + 0.04, y1 = 32.3, z0 = 0.2, z1 = -1.85, z = (y: number): number => z0 + ((y - y0) / (y1 - y0)) * (z1 - z0), a0 = -z0 * Math.sign(l), b0 = L + z0 * Math.sign(r); q.quad(SLATE, [a0, y0, z0], [b0, y0, z0], [L - r, y1, z1], [l, y1, z1]); q.detail(0.04, () => { for (let k = 1; k < 12; k++) { const t = k / 12, y = y0 + (y1 - y0) * t, a = a0 + (l - a0) * t, b = b0 + (L - r - b0) * t; q.box('metal#3f3f41', a, b, y - 0.012, y, z(y) - 0.02, z(y) + 0.012); } });
  for (const x of xs) { const h0 = 29.55, h1 = 30.85, f = z(h0) + 0.12, w = 0.58; q.box(DORM, x - w, x + w, h0 - 0.1, h1, z(h1) - 0.4, f, true); q.box(DORM, x - w - 0.09, x + w + 0.09, h1, h1 + 0.09, z(h1) - 0.6, f + 0.12, true); q.box('sash#d3cfba', x - 0.42, x + 0.42, h0 + 0.1, h1 - 0.1, f, f + 0.05); q.box('glass#5a6a72', x - 0.32, x + 0.32, h0 + 0.2, h1 - 0.2, f + 0.05, f + 0.054); }
};
/** tall window of the dark ground floor in a bright metal frame, louvres under it */
const big = (x: number, w: number): Win => ({ x, w, lo: 1.45, hi: 5.5 });
const base = (q: Part, L: number, W: Win[], doors: Hole[]): void => {
  const cuts: Win[] = [...W, ...doors.map((d) => ({ x: d.x, w: d.w, lo: -0.9, hi: 5.5 }))]; q.wall(DK, 0, L, -0.9, G0 - 0.28, cuts, -0.12, 0.3); q.box(T2, 0, L, G0 - 0.28, G0, -0.45, 0, true); q.quad(T2, [0, G0 - 0.28, -0.45], [L, G0 - 0.28, -0.45], [L, G0 - 0.28, 0], [0, G0 - 0.28, 0], 0.7);
  q.on([0, -0.12], [1, -0.12], (g) => { for (const v of W) { const a = v.x - v.w / 2, b = v.x + v.w / 2, z = -0.22; g.casement({ ...v, lo: 3.7 }, z, AL, v.w > 2.6 ? 3 : 2, 0); g.casement({ ...v, hi: 3.7 }, z, AL, v.w > 2.6 ? 2 : 1, 0); g.box('#97a39d', a + 0.08, b - 0.08, 3.85, 5.4, z + 0.01, z + 0.016); g.box('#b8b4a8', a + 0.1, a + v.w * 0.34, 1.6, 3.6, z + 0.01, z + 0.016); for (const [s, t, u, w] of [[a - 0.06, a, 1.4, 5.56], [b, b + 0.06, 1.4, 5.56], [a, b, 5.5, 5.56], [a, b, 1.38, 1.45]]) g.box(AL, s, t, u, w, 0, 0.05); g.box('#393633', a, b, 0.1, 1.34, 0, 0.006); g.detail(0.04, () => { for (let y = 0.16; y < 1.3; y += 0.1) g.box('metal#5a5a58', a, b, y, y + 0.045, 0.006, 0.03); }); }
    g.detail(0.04, () => { const n = Math.round(L / 1.6); for (let k = 1; k < n; k++) { const x = (L * k) / n; if (!cuts.some((c) => Math.abs(c.x - x) < c.w / 2 + 0.1)) g.box(DK2, x - 0.008, x + 0.008, 0, G0 - 0.3, 0, 0.004); } for (const y of [1.4, 3.7, 5.6]) { let x = 0; for (const c of [...cuts].sort((s, t) => s.x - t.x)) { if (c.lo < y && c.hi > y) { if (c.x - c.w / 2 - 0.08 > x) g.box(DK2, x, c.x - c.w / 2 - 0.08, y - 0.008, y + 0.008, 0, 0.004); x = c.x + c.w / 2 + 0.08; } } g.box(DK2, x, L, y - 0.008, y + 0.008, 0, 0.004); } });
    for (const d of doors) { const a = d.x - d.w / 2, b = d.x + d.w / 2; g.box('#85827c', a, b, -0.9, 0.04, -0.5, 0.05); const v = { x: d.x, w: d.w, lo: 0.04, hi: 2.75 }, n = Math.max(2, Math.round(d.w / 1.05)); g.casement(v, -0.24, AL, n, 0); g.casement({ x: d.x, w: d.w, lo: 2.75, hi: 5.5 }, -0.24, AL, n, 0); g.box('#97a39d', a + 0.08, b - 0.08, 3.9, 5.4, -0.23, -0.224); } });
};
const lamp = (q: Part, x: number): void => q.detail(0.08, () => { q.box('metal#2b2c2d', x - 0.09, x + 0.09, 6.36, 6.5, -0.12, 0.05); q.limb('metal#2b2c2d', [x, 6.4, 0], [x, 6.2, 0.12], 0.07, 0.09, 8); });
const plate = (q: Part, x: number, y: number, s: string, w: number, h = 0.3): void => { q.box('#25305c', x - w / 2, x + w / 2, y - h / 2, y + h / 2, -0.12, -0.085); letters(q, '#e8e8e4', s, x, y, w > 0.5 ? 0.1 : 0.18, -0.083, w * 0.86, 0.003, true); };
/** small rail on the stone in front of the top floor */
const rail = (q: Part, a: number, b: number): void => { q.box(LEAD, a, b, ST, ST + 0.05, -0.1, 0.05, true); q.box('metal#c4c5bd', a, b, 26.62, 26.66, -0.02, 0.02, true); q.detail(0.04, () => { for (let k = 0; k <= Math.round((b - a) / 1.2); k++) { const x = a + ((b - a) * k) / Math.round((b - a) / 1.2); q.box('metal#c4c5bd', x - 0.012, x + 0.012, ST, 26.64, -0.012, 0.012, true); } }); };
const stoneRows = (q: Part, L: number, xs: number[], w: number, seed: number): void => { const W = R.flatMap(([lo, hi]) => xs.map((x): Win => ({ x, w, lo, hi }))); for (const [k, [lo, hi]] of R.entries()) { const y0 = k === 5 ? G0 : lo - 0.56, y1 = k ? R[k - 1][0] - 0.56 : ST; q.wall(T, 0, L, y0, y1, xs.map((x) => ({ x, w, lo, hi })), 0, 0.22); for (const [i, x] of xs.entries()) plain(q, { x, w, lo, hi }, i * 4 + k * 7 + seed); } slabs(q, 0, L, G0, ST, W, seed); };
const AX = Array.from({ length: 10 }, (_, k) => 1.35 + 2.3 * k), PL = Array.from({ length: 7 }, (_, k) => 3.3 + 2.385 * k), PT = PL.map((x) => x + 0.36), RE = Array.from({ length: 6 }, (_, k) => 2.2 + 2.32 * k);
/** front to the square: a layer of its own, a good metre before the house; the top floor stands back behind its rail */
const square = (q: Part, L: number): void => {
  const a = PL[0] - 1.19, b = PL[6] + 1.19, y0 = 7.25, y1 = 25.62; q.wall(T, 0, a, G0, ST, [], 0, 0.1); q.wall(T, b, L, G0, ST, [], 0, 0.1); q.wall(T, a, b, y1, ST, [], 0, 0.3); q.wall(T, a, b, G0, y0, [], 0, 0.3); slabs(q, 0, a, G0, ST, [], 3); slabs(q, b, L, G0, ST, [], 8);
  q.quad(T2, [a, y1, -0.3], [b, y1, -0.3], [b, y1, 0], [a, y1, 0], 0.7); q.quad(T, [a, y0, 0], [b, y0, 0], [b, y0, -0.3], [a, y0, -0.3]);
  // frame, piers and parapets of the grid
  q.box(T3, a - 0.1, b + 0.1, y1, y1 + 0.16, 0, 0.09, true); for (const x of [a - 0.05, b + 0.05]) q.box(T3, x - 0.1, x + 0.1, G0, y1, 0, 0.09, true); for (let k = 0; k <= 7; k++) { const x = PL[0] - 1.1925 + 2.385 * k, h = 0.17; q.box(T3, k ? x - h : a, k < 7 ? x + h : b, y0, y1, -0.42, -0.03, true); }
  for (const [k, [lo, hi]] of R.entries()) { const up = k ? R[k - 1][0] : y1; if (k === 5) q.wall(T2, a, b, y0, lo, [], -0.12, 0.2); if (up > hi) q.wall(T2, a, b, hi, up, [], -0.12, 0.25); for (const [i, x] of PL.entries()) { const v: Win = { x, w: 2.045, lo, hi }, u = v.w / 2; q.casement(v, -0.36, F, 2, 0); net(q, v, -0.345, i * 5 + k * 3); q.box(AL, x - u, x + u, lo - 0.02, lo + 0.02, -0.36, -0.08); q.box(VEIL, x - u, x + u, lo + 0.06, lo + 0.5, -0.17, -0.155, true); q.box('metal#8d9282', x - u, x + u, lo + 0.5, lo + 0.545, -0.18, -0.14, true); q.quad(T2, [x - u, hi, -0.36], [x + u, hi, -0.36], [x + u, hi, -0.12], [x - u, hi, -0.12], 0.66); q.quad(T2, [x - u, lo, -0.12], [x + u, lo, -0.12], [x + u, lo, -0.36], [x - u, lo, -0.36]); } }
  q.box(LEAD, -0.03, L + 0.03, ST, ST + 0.05, -1.12, 0.05, true); rail(q, -0.02, L - 0.02);
  // red sign and letters
  q.box(RED, 0.18, 2.12, 23.3, 25.2, 0.04, 0.24, true); q.arc('#cfa13c', 1.15, 24.62, 0.26, 0.39, 0.24, 0.27, 0, Math.PI * 2, 24); letters(q, '#e9e4dc', 'adagio', 1.15, 23.78, 0.46, 0.242, 1.6, 0.012, false); letters(q, '#e9e4dc', 'city aparthotel', 1.0, 23.48, 0.13, 0.242, 1.2, 0.004, false); letters(q, '#dcdcd8', 'APARTHOTEL', 9.9, 26.0, 0.78, 0.08, 6.4, 0.12, false); for (const x of [6.9, 12.9]) q.limb(LEAD, [x, 25.95, 0], [x, 25.95, 0.12], 0.02, 0.02, 5);
  base(q, L, [big(4.5, 2.7), big(15.3, 2.7), big(18.5, 2.3)], [{ x: 10.2, w: 4.2, lo: 0, hi: 2.75 } as Hole]); q.box(LEAD, 7.8, 12.6, 3.05, 3.2, -0.12, 1.5, true); letters(q, '#dcdcd8', 'adagio', 10.2, 3.42, 0.34, 1.35, 1.6, 0.04, false); q.box(LEAD, 9.3, 11.1, 3.2, 3.22, 1.3, 1.42, true); plate(q, 1.6, 4.3, 'Julius-Raab-Platz', 1.0); plate(q, 1.6, 4.05, '1', 0.3, 0.2); lamp(q, 1.5); lamp(q, 13.4); lamp(q, L - 1.2);
};
export const Adagio = house({
  key: 'adagio', house: 'context-3153', photos: ['kartaview:2093566793', 'kartaview:2093569337', 'kartaview:2093573641', 'kartaview:153853049', 'kartaview:153853045'], top: TOP, foot: -0.9, wall: T, trim: T, base: DK, sashes: F,
  sides: [
    { edges: [18], L: 24.97, x: [], draw: (q, L) => {
      q.box(DK2, 0, 0.1, -0.9, G0 - 0.28, -0.3, 0.012, true); stoneRows(q, L, AX, 1.12, 1); crown(q, L, AX, 1.12, 0, 0.8, 2); roof(q, L, 0, 2.2, AX.map((x) => x * 0.96 + 0.3)); base(q, L, [big(5.0, 1.7), big(10.2, 2.0), big(14.2, 2.0), big(18.6, 2.3)], [{ x: 2.3, w: 1.6, lo: 0, hi: 2.75 } as Hole]); q.box(DORM, 1.2, 3.4, 3.2, 5.3, -0.12, -0.08); lamp(q, 1.2); lamp(q, L - 1.1); lamp(q, 12.2);
      // three-sided red sign beside the corner
      const x = 20.6; for (const s of [-1, 1]) q.on(s < 0 ? [x - 0.32, 0] : [x, 0.42], s < 0 ? [x, 0.42] : [x + 0.32, 0], (g, l) => { g.box('#b3272d', 0, l, 2.9, 5.1, -0.02, 0); g.arc('#e9e4dc', l / 2, 3.2, 0.1, 0.15, 0, 0.004, 0, Math.PI * 2, 16); g.detail(0.05, () => { for (const [j, c] of [...'adagio'].entries()) letters(g, '#e9e4dc', c, l / 2, 3.52 + j * 0.24, 0.2, 0.002, 0.3, 0.003, false); }); }); q.box('#b3272d', x - 0.32, x + 0.32, 2.9, 5.1, -0.12, 0, true); plate(q, 23.6, 4.2, '1. Uraniastraße', 0.8, 0.26); plate(q, 3.55, 2.2, '2', 0.3);
    } },
    { edges: [0], L: 21.61, x: [], draw: (q, L) => { crown(q, L, PT, 1.75, 0.8, 0.5, 5); roof(q, L, 2.2, 2.0, PT.map((x) => x * 0.985 + 0.15)); } },
    { edges: [1], L: 16.08, x: [], draw: (q, L) => { stoneRows(q, L, RE, 1.12, 6); crown(q, L, RE, 1.12, 0.5, 0, 4); roof(q, L, 2.0, 0, RE); base(q, L, [big(3.4, 2.0), big(7.8, 2.0), big(12.2, 2.0)], []); lamp(q, 1.2); } },
    { edges: [2], L: 1.07, x: [], draw: (q, L) => { q.wall(T, 0, L, G0 - 0.28, TOP + 1.3, [], 0, 0.1); q.wall(DK, 0, L, -0.9, G0 - 0.28, [], 0, 0.1); } },
    { edges: [3, 4], L: 3.04, x: [], draw: (q, L) => {
      const W: Win[] = [[8.6, 25.6]].map(([lo, hi]) => ({ x: L / 2, w: 1.5, lo, hi })); q.wall(T, 0, L, G0, 30.1, W, 0, 0.25); for (let k = 0; k < 6; k++) { const lo = 8.6 + (17 * k) / 6, v: Win = { x: L / 2, w: 1.5, lo, hi: lo + 17 / 6 }; q.casement(v, -0.22, F, 2, 1); if (k) q.box(T2, L / 2 - 0.75, L / 2 + 0.75, lo - 0.18, lo + 0.18, -0.22, -0.05); } slabs(q, 0, L, G0, 30.1, W, 4); q.box(T3, 0, L, 30.1, 30.3, -0.2, 0.1, true); q.box(LEAD, -0.02, L + 0.02, 30.3, 30.35, -0.25, 0.13, true);
      q.wall(DK, 0, L, -0.9, G0, [{ x: L / 2, w: 1.6, lo: -0.9, hi: 3.3 }], 0, 0.45); q.casement({ x: L / 2, w: 1.6, lo: 0.04, hi: 3.3 }, -0.4, AL, 2, 1); q.box('#85827c', L / 2 - 0.8, L / 2 + 0.8, -0.9, 0.04, -0.6, 0.05); q.box(LEAD, L / 2 - 1.1, L / 2 + 1.1, 3.4, 3.52, 0, 0.9, true); plate(q, 2.72, 2.3, '1', 0.28);
    } },
    { edges: [5], L: 1.09, x: [], draw: (q, L) => { q.wall(T, 0, L, G0 - 0.28, TOP + 1.3, [], 0, 0.1); q.wall(DK, 0, L, -0.9, G0 - 0.28, [], 0, 0.1); } },
    { edges: [6], L: 4.48, x: [], draw: (q, L) => { stoneRows(q, L, [1.15, 3.35], 1.12, 9); crown(q, L, [1.15, 3.35], 1.12, 0, 0, 1); roof(q, L, 0, 0, [2.25]); base(q, L, [big(2.24, 2.4)], []); } },
  ],
  rows: [], members: [],
});
/** narrow end of the layer, stone over the dark foot */
const cheek = (inner: number) => (q: Part, L: number): void => { const j = inner * L; q.box(DK2, j - 0.07, j + 0.07, -0.9, G0 - 0.28, -0.16, 0.012, true); q.wall(T, 0, L, G0, ST, [], 0, 0.1); slabs(q, 0, L, G0, ST, [], 5); q.wall(DK, 0, L, -0.9, G0 - 0.28, [], -0.12, 0.1); q.box(T2, 0, L, G0 - 0.28, G0, -0.3, 0, true); q.box(LEAD, 0, L, ST, ST + 0.05, -0.1, 0.05, true); q.box('metal#c4c5bd', 0, L, 26.62, 26.66, -0.02, 0.02, true); };
export const AdagioPlatz = house({
  key: 'adagioplatz', house: 'context-3155', photos: ['kartaview:2093566793', 'kartaview:2093569337', 'kartaview:153853049', 'kartaview:153853045'], top: ST, foot: -0.9, wall: T, trim: T, base: DK, sashes: F,
  sides: [
    { edges: [3], L: 1.09, x: [], draw: cheek(0) },
    { edges: [0], L: 20.89, x: [], draw: square },
    { edges: [1], L: 1.18, x: [], draw: cheek(1) },
  ],
  rows: [], members: [],
});
