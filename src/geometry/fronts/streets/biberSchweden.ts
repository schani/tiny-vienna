import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import type { Win } from './biberWall';
import { letters, type Hole } from './herrengassePieces';
import { house, pipe } from './viertelKit';

/** The row on Schwedenplatz: Schwedenplatz 2 (concrete frame, 1960s), Franz-Josefs-Kai 13 (white shop house of about 1910 with balcony and gable), 15 (grey-brown roughcast with a wide bay, 1930s), 17 (white, 1950s, raised middle with small balconies). Upper storeys after photographs of 2005 to 2010 and a near one of no. 13, shops from the survey, ground floors of 2 and 17 by inference, see photos.md. */

const LEAD: Mat = 'metal#64696b', D: Mat = 'sash#dcdcd6', DARK: Mat = 'metal#33383b', IRON: Mat = 'iron#3b3f41';
const PAGE = 'commons:Wohn- und Geschäftshaus Franz-Josefs-Kai 13.jpg', FAR = ['commons:Schwedenplatz 2.jpg', 'commons:Schwedenplatz 3.JPG', 'commons:Schwedenplatz 1.JPG'];
const shop = (x: number, w: number, kind: string, more: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.14, hi: 2.85, as: 'shop', kind, m: 'metal#3b3f41', cols: 2, ring: 0, deep: 0.35, ...more }) as Hole;
const door = (x: number, w: number, more: Partial<Hole> = {}): Hole => ({ x, w, lo: -0.6, hi: 2.85, as: 'door', m: 'metal#3a3e40', light: 'glass', deep: 0.5, ring: 0, ...more }) as Hole;
const step = (q: Part, x: number, w: number): void => q.box('#85827c', x - w / 2, x + w / 2, -0.9, 0.04, -0.6, 0.05);
const num = (q: Part, x: number, y: number, s: string, z = 0): void => { q.box('#25305c', x - 0.16, x + 0.16, y - 0.15, y + 0.15, z, z + 0.035); letters(q, '#e8e8e4', s, x, y, 0.17, z + 0.037, 0.26, 0.003, true); };
/** board of a shop over its window */
const board = (q: Part, a: number, b: number, y0: number, y1: number, m: Mat, ink: Mat, s: string, h: number, z = 0.18): void => { q.box(m, a, b, y0, y1, 0, z, true); q.box(DARK, a, b, y1, y1 + 0.03, 0, z + 0.03); if (s) letters(q, ink, s, (a + b) / 2, (y0 + y1) / 2, h, z + 0.002, (b - a) * 0.86, 0.02, false); };
/** curtain or blind behind a window, or nothing */
const inside = (q: Part, v: Win, z: number, k: number): void => { const a = v.x - v.w / 2 + 0.05, b = v.x + v.w / 2 - 0.05, h = v.hi - v.lo, c = [0, 1, 0, 0.45, 2, 0, 0, 0.25, 0, 2, 1, 0, 0.6][((k % 13) + 13) % 13]; if (c === 1) q.box('#c7c5bc', a, b, v.lo + 0.05, v.hi - 0.05, z, z + 0.01); else if (c === 2) for (const s of [a, b - v.w * 0.2]) q.box('#cac8bf', s, s + v.w * 0.2, v.lo + 0.05, v.hi - 0.05, z, z + 0.01); else if (c) q.box('#bbb9b1', a, b, v.hi - h * c, v.hi - 0.04, z, z + 0.01); };

// ---- Schwedenplatz 2: piers and beams of concrete, bands of dark-framed glass
const CP: Mat = '#a19d96', CS: Mat = '#928e87', CB: Mat = '#7f7b74';
const grid = (q: Part, L: number, n: number, seed: number): void => {
  const u = L / n, pier = 0.24, top = 28.5; for (let k = 0; k < 8; k++) { const hi = 27.5 - 3.05 * k, lo = hi - (k ? 1.55 : 1.98), y0 = k === 7 ? 3.95 : hi - 3.05; const wins = Array.from({ length: n }, (_, i): Win => ({ x: (i + 0.5) * u, w: u - 2 * pier, lo, hi })); q.wall(CS, 0, L, y0, k ? hi : 27.62, wins, 0, 0.34);
    for (const [i, v] of wins.entries()) { const s = i * 5 + k * 8 + seed, a = v.x - v.w / 2, b = v.x + v.w / 2, z = -0.3; q.casement(v, z, DARK, 3, 1); if (!k) q.box(DARK, a, b, lo + 0.62, lo + 0.7, z + 0.02, z + 0.08); if (s % 11 === 3) q.box('metal#5e5148', a, b, lo + (s % 2) * 0.75, hi, -0.2, -0.16); else inside(q, v, z + 0.015, s); q.box('metal#6c6c69', a, b, lo - 0.03, lo, -0.2, 0.05); q.box(CB, a, b, hi - 0.02, hi, -0.2, 0); if (s % 4 === 1 && k) q.detail(0.1, () => { for (const d of [0.55, 0.8]) q.box('#3f3b38', b - d, b - d + 0.18, lo - 0.75, lo - 0.6, 0, 0.012); }); }
    q.detail(0.05, () => q.box(CB, 0, L, y0 + 0.02, y0 + 0.045, 0, 0.006)); }
  for (let i = 0; i <= n; i++) { const a = i ? i * u - pier : 0, b = i < n ? i * u + pier : L; q.box(CP, a, b, 3.95, 27.62, 0, 0.13, true); } q.box(CP, 0, L, 27.62, top, -0.35, 0.13, true); q.box(LEAD, 0, L, top, top + 0.04, -0.45, 0.18, true); q.box(CP, 0, L, 3.5, 3.97, 0, 0.13, true);
};
const S2: Array<[number, number, string, string, Mat, Mat]> = [[2.0, 3.0, 'pharmacy', 'SCHWEDEN APOTHEKE', '#3d6b4c', '#e6e5dd'], [5.9, 3.0, 'pharmacy', '', '#3d6b4c', '#e6e5dd'], [13.2, 2.2, 'fastfood', 'U BOX', '#c7c4ba', '#3b3a38'], [15.35, 1.5, 'cafe', 'ANKER', '#8d2f2b', '#e9e6dc'], [17.4, 1.7, 'tobacco', 'TABAK TRAFIK', '#a8312d', '#eceae2'], [19.6, 1.8, 'florist', 'BLUMEN & OBST', '#d2cec2', '#3f5b38'], [21.95, 2.0, 'food', 'STRÖCK', '#d8d2c0', '#7b3a26'], [25.5, 3.0, 'sweets', 'ROSENAUER', '#4a342a', '#d9b25c']];
export const Schweden2 = house({
  key: 'schweden2', house: 'context-2629', photos: [FAR[0], FAR[1], PAGE], top: 28.5, foot: 3.5, wall: CS, trim: CP, base: CP, sashes: DARK, ground: { foot: [0.3, 0.03, '#77736d'] },
  sides: [
    { edges: [16], L: 11.58, x: [], holes: [shop(1.95, 2.9, 'pharmacy'), shop(5.8, 2.9, 'pharmacy'), door(9.6, 2.2, { m: 'metal#5a5e60' })], draw: (q, L) => { grid(q, L, 3, 7); step(q, 9.6, 2.2); } },
    { edges: [17], L: 27.43, x: [], holes: [...S2.map(([x, w, k]) => shop(x, w, k, { cols: w > 2.5 ? 3 : 2 })), door(9.95, 2.4, { m: 'metal#5a5e60' })], draw: (q, L) => {
      grid(q, L, 7, 0); step(q, 9.95, 2.4); num(q, 11.55, 2.4, '2'); for (const [x, w, , s, m, ink] of S2) if (s && x > 3) board(q, x - w / 2 - 0.04, x + w / 2 + 0.04, 2.92, 3.44, m, ink, s, 0.3); board(q, 0.45, 7.45, 2.92, 3.44, S2[0][4], S2[0][5], S2[0][3], 0.34);
      // small lit box of the sweet shop at right angles to the wall
      q.box('metal#3c2a22', 27.02, 27.14, 3.62, 4.42, 0.14, 1.2, true); for (const s of [-1, 1]) q.on(s < 0 ? [27.02, 0.14] : [27.14, 1.2], s < 0 ? [27.02, 1.2] : [27.14, 0.14], (g, l) => { letters(g, '#e2b867', 'SCHOKO-LADEN', l / 2, 4.12, 0.17, 0.003, 0.95, 0.004, true); letters(g, '#e2b867', 'AM SCHWEDENPLATZ', l / 2, 3.86, 0.1, 0.003, 0.9, 0.004, true); });
    } },
  ],
  rows: [], members: [],
});

// ---- Franz-Josefs-Kai 13
const WT: Mat = '#d9d8d2', WS: Mat = '#dddcd6', BLACK: Mat = 'metal#2f3337';
/** [axis, width, pairs of lights] */
const BAYS: Array<[number, number, number]> = [[2.2, 3.3, 3], [6.18, 3.65, 4], [10.16, 3.3, 3]], PIERS: Pt2[] = [[0, 0.55], [3.85, 4.355], [8.005, 8.51], [11.81, 12.36]];
export const Kai13 = house({
  key: 'kai13', house: 'context-970', photos: [PAGE, FAR[0], FAR[1]], top: 27.5, foot: 3.95, wall: WT, trim: WS, base: BLACK, sashes: D, ground: { foot: [0.12, 0.02, '#26292c'] },
  sides: [{ edges: [16], L: 12.36, x: [], holes: [shop(2.05, 3.4, 'beauty', { cols: 4, m: BLACK, hi: 2.95 }), shop(6.05, 3.7, 'beauty', { cols: 2, m: BLACK, lo: 0.4, hi: 2.95 }), shop(8.72, 0.95, 'fastfood', { cols: 1, m: BLACK, lo: 0.8, hi: 2.7 }), door(10.6, 1.9, { m: BLACK, hi: 3.0 })], draw: (q, L) => {
    step(q, 10.6, 1.9); const band = [2.05, 6.05].map((x): Win => ({ x, w: 3.7, lo: 4.02, hi: 4.88 })); q.wall(BLACK, 0, L, 3.95, 4.95, band, 0, 0.2); for (const v of band) { q.casement(v, -0.16, BLACK, 2, 1); q.detail(0.05, () => { for (const y of [4.25, 4.5, 4.7]) q.box('#8f9294', v.x - v.w / 2, v.x + v.w / 2, y, y + 0.035, -0.12, -0.09); }); } q.detail(0.1, () => { for (let k = 0; k < 6; k++) q.box('#4a4f53', 9.0, 9.6, 4.3 + k * 0.07, 4.33 + k * 0.07, 0, 0.012); });
    q.wall(WT, 0, L, 4.95, 5.62, [], 0, 0.1); for (const [a, b] of PIERS) q.box(WS, a, b, 4.95, 5.62, 0, 0.04); for (const [y0, y1, d, m] of [[4.95, 5.03, 0.06, WS], [5.56, 5.66, 0.08, WS], [5.66, 5.8, 0.18, WS], [5.8, 5.82, 0.19, LEAD]] as Array<[number, number, number, Mat]>) q.box(m, 0, L, y0, y1, 0, d, true);
    const rows: Array<[number, number, number, number]> = [[5.62, 8.5, 5.95, 7.85], [8.5, 12.2, 9.25, 11.15], [12.2, 15.9, 12.95, 14.85], [15.9, 19.3, 16.6, 18.35], [19.3, 23.95, 20.6, 22.9]];
    for (const [k, [y0, y1, lo, hi]] of rows.entries()) {
      const out = BAYS.map(([x, w]): Win => ({ x, w, lo, hi })); q.wall(WT, 0, L, y0, y1, out, 0, 0.13); for (const [i, v] of out.entries()) {
        const n = BAYS[i][2], a = v.x - v.w / 2, b = v.x + v.w / 2, in0: Win = { ...v, w: v.w - 0.34, hi: hi - 0.17 }; q.wall(WT, a, b, lo, hi, [in0], -0.13, 0.2); const u = in0.w / n, z = -0.27, h = in0.hi - lo; for (let j = 0; j < n; j++) { const c: Win = { x: in0.x - in0.w / 2 + (j + 0.5) * u, w: u - 0.1, lo, hi: in0.hi }; q.casement(c, z, D, 2, 1); if (k !== 3) q.box(D, c.x - c.w / 2, c.x + c.w / 2, lo + h * 0.56, lo + h * 0.56 + 0.075, z + 0.02, z + 0.07); inside(q, c, z + 0.015, j * 3 + i * 7 + k * 4); } for (let j = 0; j <= n; j++) { const x = in0.x - in0.w / 2 + j * u; q.box(D, j ? x - 0.055 : x, j < n ? x + 0.055 : x, lo, in0.hi, z - 0.02, z + 0.09); }
        q.box(LEAD, a - 0.02, b + 0.02, lo - 0.03, lo, -0.13, 0.05); if (k < 3) { q.box(WS, a - 0.06, b + 0.06, hi, hi + 0.07, 0, 0.05); }
      } if (k < 3) for (const [a, b] of PIERS) { q.box(WS, a, b, lo - 0.02, hi - 0.02, 0, 0.035); q.box(WS, a, b, hi - 0.02, hi + 0.09, 0, 0.08, true); }
    }
    // balcony over the whole width on four scrolls, closed parapet with panels
    for (const [a, b] of PIERS) { const x = (a + b) / 2; bracket(q, WS, x, 17.95, 19.3, 0, 0.92, 0.36); q.box(WS, x - 0.17, x + 0.17, 17.3, 17.95, 0, 0.09); q.box(WS, x - 0.12, x + 0.12, 17.15, 17.3, 0, 0.07); q.box(WS, x - 0.24, x + 0.24, 19.62, 20.45, 0.9, 1.07); q.detail(0.1, () => q.arc(WS, x, 20.05, 0.1, 0.17, 1.07, 1.1, 0, Math.PI * 2, 12)); q.box(WS, x - 0.22, x + 0.22, 20.6, 23.4, 0, 0.1); bracket(q, WS, x, 23.3, 23.95, 0.1, 0.34, 0.32); }
    q.box(WS, 0, L, 19.3, 19.42, 0, 1.02, true); q.box(WS, 0, L, 19.42, 19.6, 0, 1.1, true); q.box(WT, 0, L, 19.6, 20.45, 0.88, 0.98); q.box(WS, 0, L, 20.45, 20.6, 0.84, 1.06, true); q.box(LEAD, 0, L, 20.6, 20.62, 0.83, 1.07); for (const s of [0, L]) q.box(WT, s ? L - 0.1 : 0, s ? L : 0.1, 19.6, 20.45, 0, 0.88, true); q.detail(0.08, () => { for (let k = 0; k < 40; k++) { const x = ((k + 0.5) * L) / 40; q.box(WS, x - 0.05, x + 0.05, 19.52, 19.6, 1.0, 1.14); } });
    // cornice, gable in three straight lines before a dark roof with skylights
    for (const [y0, y1, d, m] of [[23.95, 24.05, 0.12, WS], [24.05, 24.18, 0.36, WS], [24.18, 24.34, 0.46, WS], [24.34, 24.36, 0.48, LEAD]] as Array<[number, number, number, Mat]>) q.box(m, 0, L, y0, y1, 0, d, true); q.wall('metal#4a4d50', 0, L, 24.36, 27.46, [], -0.12, 0.05); q.box(LEAD, 0, L, 27.4, 27.52, -0.5, -0.05); for (const x of [0.9, 11.46]) q.box('glass#4d5c66', x - 0.5, x + 0.5, 25.9, 27.0, -0.12, -0.07);
    const g: Pt2[] = [[0.05, 24.36], [0.05, 24.6], [4.0, 26.62], [8.36, 26.62], [12.31, 24.6], [12.31, 24.36]]; q.prism(WT, g, -0.12, 0.08); for (let k = 1; k < 4; k++) { const [ax, ay] = g[k], [bx, by] = g[k + 1], up = 0.34; q.prism(WS, [[ax, ay - 0.04], [bx, by - 0.04], [bx, by + 0.14], [ax, ay + 0.14]], 0.08, 0.3); q.prism(WS, [[ax, ay + 0.14], [bx, by + 0.14], [bx, by + up], [ax, ay + up]], -0.12, 0.44); q.quad(LEAD, [ax, ay + up + 0.01, 0.46], [bx, by + up + 0.01, 0.46], [bx, by + up + 0.01, -0.14], [ax, ay + up + 0.01, -0.14]); }
    const pane = (p: Pt2[]): void => { q.prism('glass#46545d', p, 0.08, 0.09); for (let k = 0; k < p.length; k++) { const [a, b] = [p[k], p[(k + 1) % p.length]]; q.limb(D, [a[0], a[1], 0.1], [b[0], b[1], 0.1], 0.045, 0.045, 4); } }; pane([[4.5, 24.95], [7.86, 24.95], [7.86, 26.2], [4.5, 26.2]]); for (const x of [5.62, 6.74]) q.box(D, x - 0.05, x + 0.05, 24.95, 26.2, 0.09, 0.14); for (const s of [-1, 1]) { const m = 6.18; pane((s < 0 ? [[1.95, 24.95], [3.95, 24.95], [3.95, 26.05]] : [[3.95, 24.95], [1.95, 24.95], [3.95, 26.05]]).map(([x, y]): Pt2 => [s < 0 ? x : 2 * m - x, y])); for (const d of [2.95, 3.6]) { const x = m + s * d; q.box(D, x - 0.04, x + 0.04, 24.95, 26.05 - (d - 2.23) * 0.55, 0.09, 0.14); } } for (const x of [3.0, 6.18, 9.36]) q.box('#4b4845', x - 0.3, x + 0.3, 24.55, 24.8, 0.08, 0.1);
    // drugstore: striped board, pink field, box at right angles
    q.box('#c9d2d6', 0.1, 8.1, 3.0, 3.9, 0, 0.22, true); q.detail(0.12, () => { for (let k = 0; k < 34; k++) q.box('#8fa3ae', 1.95 + k * 0.18, 2.04 + k * 0.18, 3.0, 3.9, 0.22, 0.226); }); q.box('#c23a86', 0.35, 1.75, 3.0, 4.0, 0.2, 0.27, true); letters(q, '#eeecea', 'BIPA', 1.05, 3.26, 0.34, 0.272, 1.15, 0.02, false); letters(q, '#a02c66', 'SCHWEDENPLATZ', 3.75, 3.3, 0.26, 0.23, 3.2, 0.02, false); q.box('#b03060', 0.1, 8.1, 2.95, 3.0, 0, 0.2); q.box('#c23a86', 8.3, 8.46, 4.7, 5.55, 0.1, 0.72, true); for (const s of [-1, 1]) q.on(s < 0 ? [8.3, 0.1] : [8.46, 0.72], s < 0 ? [8.3, 0.72] : [8.46, 0.1], (h, l) => letters(h, '#eeecea', 'BIPA', l / 2, 4.86, 0.17, 0.003, 0.5, 0.004, false));
    board(q, 8.25, 9.2, 2.78, 3.12, '#8e2f2a', '#ece9e0', 'KAISER’S', 0.17, 0.06); num(q, 11.95, 2.3, '13');
  } }],
  rows: [], members: [],
});

// ---- Franz-Josefs-Kai 15
const RB: Mat = '#968a7c', RT: Mat = '#ab9e8f', AT: Mat = '#b8a894', STONE: Mat = '#3b3936';
const window15 = (q: Part, v: Win, n: number, k: number): void => { q.casement(v, -0.16, D, n, 1); inside(q, v, -0.145, k); q.box(LEAD, v.x - v.w / 2 - 0.05, v.x + v.w / 2 + 0.05, v.lo - 0.035, v.lo, -0.1, 0.08); };
export const Kai15 = house({
  key: 'kai15', house: 'context-972', photos: [PAGE, ...FAR], top: 27.5, foot: 3.5, wall: RB, trim: RT, base: STONE, sashes: D, ground: { foot: [0.25, 0.03, '#2f2d2b'] },
  sides: [{ edges: [11], L: 19.98, x: [], holes: [shop(2.0, 3.0, 'fastfood', { cols: 3 }), shop(6.1, 3.2, 'fastfood', { cols: 3 }), shop(10.1, 3.2, 'bank', { cols: 2 }), door(13.65, 1.7), shop(17.4, 3.4, 'generic', { cols: 3 })], draw: (q, L) => {
    step(q, 13.65, 1.7); const mez = [2.0, 6.1, 10.1, 13.8, 17.4].map((x, i): Win => ({ x, w: i === 3 ? 2.0 : 2.9, lo: 3.62, hi: 4.8 })); q.wall(STONE, 0, L, 3.5, 5.05, mez, 0, 0.25); for (const [i, v] of mez.entries()) window15(q, v, i === 3 ? 3 : 4, i * 3 + 1);
    const rows = Array.from({ length: 6 }, (_, k): Pt2 => [6.25 + 3.33 * k, 7.78 + 3.33 * k]), Y = [5.05, 8.7, 12.03, 15.36, 18.69, 22.02, 25.0], P: Pt2[] = [[3.3, 0], [3.95, 0.62], [16.03, 0.62], [16.68, 0]];
    for (const [k, [lo, hi]] of rows.entries()) { for (const [a, b, x] of [[0, 3.3, 1.72], [16.68, L, 18.26]]) { const v: Win = { x, w: 1.25, lo, hi }; q.wall(RB, a, b, Y[k], Y[k + 1], [v], 0, 0.2); window15(q, v, 2, k * 5 + (x > 9 ? 3 : 0)); } for (let i = 0; i < 3; i++) q.on(P[i], P[i + 1], (g, l) => { const w = i === 1 ? [l / 2 - 4.1, l / 2, l / 2 + 4.1].map((x): Win => ({ x, w: 2.3, lo, hi })) : []; g.wall(RB, 0, l, Y[k], Y[k + 1], w, 0, 0.2); for (const [j, v] of w.entries()) window15(g, v, 3, k * 4 + j * 5 + 2); }); }
    // ledges round the bay, its slanting underside
    const round = (y0: number, y1: number, d: number, m: Mat): void => { q.box(m, 0, 3.3, y0, y1, 0, d, true); q.box(m, 16.68, L, y0, y1, 0, d, true); for (let i = 0; i < 3; i++) q.on(P[i], P[i + 1], (g, l) => g.box(m, -d * (i ? 0.38 : -0.38), l + d * (i < 2 ? 0.38 : -0.38), y0, y1, i === 1 ? -0.1 : -0.02, d, true)); };
    round(5.05, 5.18, 0.14, RT); round(5.18, 5.3, 0.07, RT); round(5.86, 5.94, 0.06, RT); round(5.94, 6.04, 0.12, LEAD); q.quad(RT, [P[0][0], 5.05, 0], [P[1][0], 5.05, 0.62], [P[2][0], 5.05, 0.62], [P[3][0], 5.05, 0]); q.quad(RT, [P[3][0], 5.05, 0], [P[2][0], 5.05, 0.62], [P[1][0], 5.05, 0.62], [P[0][0], 5.05, 0]);
    round(25.0, 25.14, 0.3, RB); round(25.14, 25.3, 0.36, LEAD); q.quad(LEAD, [P[0][0], 25.3, 0], [P[1][0], 25.3, 0.62], [P[2][0], 25.3, 0.62], [P[3][0], 25.3, 0]);
    // attic, paler, behind the terrace
    const att = [1.72, 5.9, 9.99, 14.08, 18.26].map((x, i): Win => ({ x, w: i % 4 ? 1.35 : 1.1, lo: i % 4 ? 25.35 : 25.7, hi: 27.0 })); q.wall(AT, 0, L, 25.3, 27.3, att, 0, 0.2); for (const [i, v] of att.entries()) window15(q, v, 2, i * 4 + 1); q.box(D, 8.0, 8.08, 25.3, 26.9, 0, 0.75, true); q.box(LEAD, 0, L, 27.3, 27.48, 0, 0.32, true); q.box('#7d5347', 0, L, 27.48, 27.56, -0.6, 0.3, true);
    const R: Pt2[] = [[0.05, 0.3], [3.15, 0.3], [3.8, 0.9], [16.18, 0.9], [16.83, 0.3], [L - 0.05, 0.3]]; for (let i = 0; i < 5; i++) q.on(R[i], R[i + 1], (g, l) => { g.box('iron#9a9a96', 0, l, 26.22, 26.26, -0.02, 0.02); g.box('iron#9a9a96', 0, l, 25.42, 25.45, -0.012, 0.012); g.detail(0.05, () => { const n = Math.max(1, Math.round(l / 0.13)); for (let k = 0; k <= n; k++) g.box('iron#9a9a96', (k * l) / n - 0.007, (k * l) / n + 0.007, 25.3, 26.22, -0.007, 0.007); }); });
    board(q, 0.35, 3.65, 2.92, 3.42, '#b9402f', '#eeebe2', 'PARMANOS', 0.3, 0.75); board(q, 4.4, 7.8, 2.92, 3.42, '#8e2320', '#e8cf7c', 'HAPPY NOODLES', 0.28, 0.5); board(q, 8.4, 11.8, 2.92, 3.42, '#d6d4cc', '#a62a2a', 'RUEFA', 0.34, 0.16); board(q, 15.6, 19.2, 2.92, 3.42, '#cfccc3', '#45433f', '', 0.3, 0.16); num(q, 12.35, 2.4, '15'); pipe(q, 0.14, 25.0, '#8d857a');
  } }],
  rows: [], members: [],
});

// ---- Franz-Josefs-Kai 17
const W17: Mat = '#dbdad5', RED: Mat = 'metal#6f2f2c', L17 = 29.33, X17 = [2.2, 5.5, 10.15, 13.1, 16.23, 19.18, 23.83, 27.13], A17 = 4.0, B17 = L17 - 4.0;
export const Kai17 = house({
  key: 'kai17', house: 'context-1003', photos: [FAR[2], FAR[1]], top: 28.5, foot: 3.6, wall: W17, trim: W17, base: '#b9b6af', sashes: D, ground: { foot: [0.35, 0.03, '#8d8a84'] },
  sides: [{ edges: [15], L: L17, x: [], holes: [shop(2.2, 3.0, 'generic', { cols: 3 }), shop(6.1, 3.2, 'generic', { cols: 3 }), shop(10.6, 3.4, 'fastfood', { cols: 3 }), shop(14.7, 3.0, 'sweets', { cols: 2 }), shop(18.2, 3.0, 'sweets', { cols: 2 }), door(21.0, 1.5), shop(24.0, 2.8, 'generic', { cols: 2 }), shop(27.3, 2.6, 'generic', { cols: 2 })], draw: (q, L) => {
    step(q, 21.0, 1.5); const mez = X17.map((x): Win => ({ x, w: 1.4, lo: 4.15, hi: 5.55 })); q.wall('#c6c4bd', 0, L, 3.6, 6.05, mez, 0, 0.2); for (const [i, v] of mez.entries()) window15(q, v, 3, i * 5); q.box('#c6c4bd', 0, L, 5.98, 6.12, 0, 0.1, true); q.box(LEAD, 0, L, 6.12, 6.14, 0, 0.11);
    const french = (k: number, i: number): boolean => (k === 6 ? i > 1 && i < 6 : k > 0 && (i === 2 || i === 5));
    for (let k = 0; k < 7; k++) { const c = 7.7 + 3.2 * k, [a, b] = k < 6 ? [0, L] : [A17, B17], y0 = k ? c - 1.75 : 6.05, y1 = k === 5 ? 25.6 : k === 6 ? 28.2 : c + 1.45, wins = X17.map((x, i): Win => ({ x, w: french(k, i) ? 1.15 : 1.35, lo: french(k, i) ? c - 1.45 : c - 0.75, hi: c + 0.75 })), idx = X17.map((_, i) => i).filter((i) => k < 6 || (i > 0 && i < 7)); q.wall(W17, a, b, k === 6 ? 25.6 : y0, y1, idx.map((i) => wins[i]), 0, 0.2);
      for (const i of idx) { const v = wins[i]; window15(q, v, french(k, i) ? 2 : 3, k * 3 + i * 5); if (french(k, i)) { const x = v.x, y = v.lo; q.box('#c9c8c3', x - 0.85, x + 0.85, y - 0.16, y - 0.02, 0, 0.5, true); const R: Pt2[] = [[x - 0.82, 0], [x - 0.82, 0.47], [x + 0.82, 0.47], [x + 0.82, 0]]; for (let j = 0; j < 3; j++) q.on(R[j], R[j + 1], (g, l) => { g.box('metal#4b4644', 0, l, y + 0.08, y + 0.82, -0.012, 0.012); g.box(IRON, 0, l, y + 0.94, y + 0.98, -0.02, 0.02); g.detail(0.05, () => { for (const t of [0.02, l / 2, l - 0.02]) g.box(IRON, t - 0.012, t + 0.012, y - 0.02, y + 0.94, -0.015, 0.015); }); }); } } }
    // eaves: the ends lower, the middle a storey higher
    for (const [a, b] of [[0, A17], [B17, L]]) { q.box('#c9c8c3', a, b, 25.5, 25.66, 0, 0.34, true); q.box(RED, a, b, 25.66, 25.84, -0.5, 0.42, true); } q.box('#c9c8c3', A17 - 0.25, B17 + 0.25, 28.16, 28.32, -0.4, 0.34, true); q.box(RED, A17 - 0.32, B17 + 0.32, 28.32, 28.52, -0.6, 0.42, true); q.on([A17, -2.4], [A17, 0], (g, l) => g.wall(W17, 0, l, 25.6, 28.2, [], 0, 0.05)); q.on([B17, 0], [B17, -2.4], (g, l) => g.wall(W17, 0, l, 25.6, 28.2, [], 0, 0.05)); for (const x of [0.16, L - 0.16]) pipe(q, x, 25.5, '#c4c3bd');
    board(q, 8.85, 12.35, 2.95, 3.5, '#b23a2c', '#efece4', '', 0.3, 0.35); board(q, 13.15, 19.75, 2.95, 3.5, '#d8d5cc', '#8c2b3a', 'EISSALON AM SCHWEDENPLATZ', 0.3, 0.3); num(q, 22.0, 2.4, '17');
  } }],
  rows: [], members: [],
});
