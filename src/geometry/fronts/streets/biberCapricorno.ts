import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import type { Win } from './biberWall';
import { letters, type Hole } from './herrengassePieces';
import { house } from './viertelKit';

/** Schwedenplatz 3–4, Hotel Capricorno (1960s), two records of the survey: ten bays of loggias between slim white posts over a ground floor that stands back, ends of sand-coloured panels in a pale frame, brown end wall, terrace on the roof with a set-back upper floor. Quay after photographs from the bridge and from the west, Laurenzerberg after an older one; Postgasse and the ground floor of the sides by inference, see photos.md. */

const FR: Mat = '#b2b0a8', TAN: Mat = '#cdb694', TJ: Mat = '#a8977c', POST: Mat = '#c9cbc7', BACK: Mat = '#d3c89f', UNDER: Mat = '#a9aea6', BROWN: Mat = '#6f5a4e', EDGE: Mat = '#bfc1bc', PENT: Mat = '#b0aca8', LEAD: Mat = 'metal#5f6567', IRON: Mat = 'iron#39413d', BOARD: Mat = '#5a5550', DARK: Mat = 'metal#353a3b', D: Mat = 'sash#c9c8c1', ZINC: Mat = 'metal#a9adae', FLOOR: Mat = '#8d8a84';
const F1 = 4.3, H = 3.08, ROOF = F1 + 8 * H, F = (k: number): number => F1 + H * k, DEEP = -1.58, SHOP = -1.22, FROM = 3.5, N = 10;
const PH = ['commons:Schwedenplatz 2.jpg', 'commons:Schwedenplatz 4.JPG', 'kartaview:2077217657', 'kartaview:2077217257', 'kartaview:2077217641'];
/** curtain or blind behind a window, or nothing */
const inside = (q: Part, v: Win, z: number, k: number): void => { const a = v.x - v.w / 2 + 0.06, b = v.x + v.w / 2 - 0.06, h = v.hi - v.lo, c = [0, 2, 0.35, 0, 1, 0, 2, 0.6, 0, 0, 1, 2][((k % 12) + 12) % 12]; if (c === 1) q.box('#c5c3ba', a, b, v.lo + 0.06, v.hi - 0.06, z, z + 0.01); else if (c === 2) for (const s of [a, b - v.w * 0.22]) q.box('#cbc8be', s, s + v.w * 0.22, v.lo + 0.06, v.hi - 0.06, z, z + 0.01); else if (c) q.box('#b9b6ac', a, b, v.hi - h * c, v.hi - 0.05, z, z + 0.01); };
/** one storey-high rail: frames with rounded corners and thin bars */
const rail = (q: Part, a: number, b: number, y: number, z: number, n = 3): void => {
  const u = (b - a) / n; for (let i = 0; i < n; i++) { const l = a + i * u + 0.05, r = a + (i + 1) * u - 0.05, t = y + 1.0; q.box(IRON, l + 0.06, r - 0.06, t - 0.04, t, z - 0.02, z + 0.02); for (const [x, s] of [[l, 1], [r, -1]]) { q.box(IRON, Math.min(x, x + s * 0.035), Math.max(x, x + s * 0.035), y, t - 0.07, z - 0.02, z + 0.02); q.limb(IRON, [x + s * 0.018, t - 0.08, z], [x + s * 0.08, t - 0.02, z], 0.018, 0.018, 4); }
    q.detail(0.06, () => { q.box(IRON, l, r, y + 0.1, y + 0.13, z - 0.012, z + 0.012); for (let k = 1; k < 10; k++) { const x = l + ((r - l) * k) / 10; q.quad(IRON, [x - 0.008, y + 0.12, z], [x + 0.008, y + 0.12, z], [x + 0.008, t - 0.03, z], [x - 0.008, t - 0.03, z]); q.quad(IRON, [x + 0.008, y + 0.12, z - 0.002], [x - 0.008, y + 0.12, z - 0.002], [x - 0.008, t - 0.03, z - 0.002], [x + 0.008, t - 0.03, z - 0.002]); } }); }
};
/** pots and climbers behind a rail */
const green = (q: Part, x: number, y: number, z: number, s: number): void => { for (let i = 0; i < 6; i++) q.ball(['#55683f', '#66794a', '#4c5c3a'][(i + s) % 3], [x + ((i * 37 + s * 13) % 10) * 0.09 - 0.45, y + 0.72 + ((i * 29 + s * 7) % 10) * 0.055, z - 0.1 - (i % 2) * 0.12], [0.17, 0.15, 0.14], 5); q.box('#7c5a45', x - 0.5, x + 0.5, y + 0.02, y + 0.3, z - 0.42, z - 0.12); };
/** windows and doors in the back wall of a bay: middle, width, foot over the floor, lights; the third bay of every group has a screen */
const ROOMS: Array<Array<[number, number, number, number]>> = [[[1.45, 2.0, 0.85, 2], [3.05, 0.8, 0.05, 1]], [[0.6, 0.8, 0.05, 1], [1.45, 0.5, 0.05, 1], [3.05, 0.85, 0.05, 1]], [[0.6, 0.85, 0.05, 1], [2.5, 2.1, 0.85, 2]]];
const SCREENS: Array<[number, number]> = [[1, 1.95], [4, 0.14], [5, 0.14], [7, 1.95], [9, 0.14]];
const U = (41 - FROM) / N;
const loggias = (q: Part, L: number): void => {
  for (let k = 0; k < 8; k++) {
    const y = F(k), t = y + H - 0.2, wins: Win[] = []; for (let i = 0; i < N; i++) for (const [x, w, lo] of ROOMS[(i + (i > 5 ? 1 : 0)) % 3]) wins.push({ x: FROM + i * U + x, w, lo: y + lo, hi: y + 2.45 });
    q.wall(BACK, FROM, L, y, t, wins, DEEP, 0.12); for (const [j, v] of wins.entries()) { q.casement(v, DEEP - 0.1, D, v.w > 1.5 ? 2 : 1, 1); inside(q, v, DEEP - 0.086, j * 5 + k * 7); if ((j * 3 + k * 5) % 11 === 0) q.box('#8e8878', v.x - v.w / 2, v.x + v.w / 2, v.hi - 1.1, v.hi, DEEP - 0.05, DEEP - 0.03); }
    q.box(UNDER, FROM, L, y - 0.2, y - 0.02, DEEP, -0.04, true); q.box(EDGE, FROM, L, y - 0.21, y + 0.03, -0.04, 0.02, true); q.quad(FLOOR, [FROM, y + 0.01, 0], [L, y + 0.01, 0], [L, y + 0.01, DEEP], [FROM, y + 0.01, DEEP]);
    for (const [i, x] of SCREENS) { const m: Mat = k > 1 ? '#a9bab3' : (i + k) % 3 ? '#3f7378' : '#a2a043', s = FROM + i * U + x; q.box(m, s - 0.02, s + 0.02, y + 0.12, y + 2.0, DEEP + 0.05, -0.12, true); q.box(IRON, s - 0.025, s + 0.025, y + 2.0, y + 2.04, DEEP, -0.1); }
    for (let i = 0; i < N; i++) { const a = FROM + i * U + 0.1, b = a + U - 0.2, c = (i * 7 + k * 5) % 9; if (k === 1 && i > 1 && i < 5) continue; if (c === 2 || c === 6) { q.box(BOARD, a, b, y + 0.12, y + 0.92, -0.09, -0.05, true); q.box(IRON, a, b, y + 0.98, y + 1.02, -0.09, -0.05); for (const x of [a + 0.02, b - 0.05]) q.box(IRON, x, x + 0.03, y, y + 1.0, -0.09, -0.05); } else rail(q, a, b, y, -0.07); if (c === 4 || c === 8) green(q, a + 0.8 + (k % 3) * 0.8, y, -0.07, i + k); if (c === 1) q.box('#8a6f4e', a + 1.2, a + 1.9, y + 0.1, y + 0.75, -1.2, -0.6); }
  }
  for (let i = 0; i <= N; i++) { const x = FROM + i * U; if (!i) q.box(POST, x, x + 0.14, F1 - 0.2, ROOF + 1.02, DEEP, 0.09, true); else if (i < N) q.box(POST, x - 0.06, x + 0.06, F1 - 0.2, ROOF + 1.0, -0.05, 0.09, true); else { q.box(BROWN, L - 0.22, L - 0.005, F1 - 0.2, ROOF + 1.05, DEEP, 0.1, true); q.box(POST, L - 0.26, L - 0.22, F1 - 0.2, ROOF + 1.0, DEEP, 0.09, true); } }
  // name of the hotel before three bays
  const a = FROM + 2 * U + 0.06, b = FROM + 5 * U - 0.06; q.box('#22282a', a, b, F(1) - 0.05, F(1) + 1.2, 0.02, 0.1, true); letters(q, '#dfe2e0', 'HOTEL CAPRICORNO', (a + b) / 2, F(1) + 0.58, 0.86, 0.1, b - a - 0.5, 0.06, false);
};
/** storeys of sand-coloured panels in a pale frame from a to b; `balcony`: from, to */
const panels = (q: Part, a: number, b: number, z: number, wins: Array<[number, number, number, number]>, balcony?: Pt2, seed = 0): void => {
  q.on([a, z], [b, z], (g, l) => { const cl = 0.34; for (let k = 0; k < 8; k++) { const y = F(k), v = wins.map(([x, w, lo]): Win => ({ x, w, lo: y + lo, hi: y + 2.62 })); g.wall(TAN, cl, l - cl, y, y + H - 0.24, v, -0.05, 0.16); g.box(FR, cl - 0.01, l - cl + 0.01, y + H - 0.24, y + H, -0.06, 0, true); g.detail(0.05, () => { for (const [s, e] of [[y + H - 0.262, y + H - 0.24], [y, y + 0.02]]) g.box(TJ, cl, l - cl, s, e, -0.05, -0.042); });
      for (const [i, o] of v.entries()) { g.casement(o, -0.19, D, wins[i][3], 1); inside(g, o, -0.176, i * 3 + k * 5 + seed); g.box(LEAD, o.x - o.w / 2 - 0.03, o.x + o.w / 2 + 0.03, o.lo - 0.03, o.lo, -0.15, 0.02); }
      if (balcony) { const [c, d] = balcony; g.box(UNDER, c, d, y - 0.12, y + 0.04, -0.05, 1.2, true); g.box(FR, c, d, y - 0.12, y + 0.95, 1.14, 1.2, true); for (const x of [c, d - 0.06]) g.box(FR, x, x + 0.06, y - 0.12, y + 0.95, 0, 1.14, true); g.box(LEAD, c, d, y + 0.95, y + 0.97, 1.12, 1.22); if ((k + seed) % 3 === 1) green(g, (c + d) / 2 + 0.6, y + 0.1, 1.2, k); } }
    for (const [s, e] of [[0, cl], [l - cl, l]]) g.box(FR, s, e, F1, ROOF, -0.08, 0, true); g.box(FR, 0, l, ROOF, ROOF + 0.1, -0.4, 0.03, true); g.box(LEAD, 0, l, ROOF + 0.1, ROOF + 0.13, -0.4, 0.06, true); rail(g, 0.05, l - 0.05, ROOF + 0.1, -0.1, Math.max(1, Math.round(l / 1.3))); });
};
const deck = (q: Part, a: number, b: number, z0: number, z1: number): void => q.quad(FLOOR, [a, ROOF + 0.02, z1], [b, ROOF + 0.02, z1], [b, ROOF + 0.02, z0], [a, ROOF + 0.02, z0]);
const shop = (x: number, w: number, kind: string, more: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.5, hi: 2.3, as: 'shop', kind, m: DARK, cols: 2, ring: 0, deep: 0.3, ...more }) as Hole;
const door = (x: number, w: number): Hole => ({ x, w, lo: -0.6, hi: 2.3, as: 'door', m: DARK, light: 'glass', deep: 0.3, ring: 0 }) as Hole;
const num = (q: Part, x: number, y: number, s: string): void => { q.box('#25305c', x - 0.22, x + 0.22, y - 0.15, y + 0.15, 0, 0.035); letters(q, '#e8e8e4', s, x, y, 0.16, 0.037, 0.38, 0.003, true); };
/** ground floor under the loggias: piers, a ledge at the height of the doors, boards and dark glass above it */
const G = 41 / 11, gx = (i: number): number => (i + 0.5) * G;
const quay: Hole[] = Array.from({ length: 11 }, (_, i) => (i === 4 || i === 9 ? door(gx(i), 2.6) : shop(gx(i), G - 0.5, i > 9 ? 'restaurant' : i > 6 ? 'cafe' : 'hotel', { lo: i > 6 ? 0.2 : 0.55 })));
const under = (q: Part, L: number): void => {
  for (let i = 0; i < 11; i++) { const x = gx(i), a = x - G / 2 + 0.25, b = x + G / 2 - 0.25, m: Mat = ['#a9a79f', '#5d2426', '#b8a98a', '#a7a8a4', '#4d4943', '#a5a29a', '#2f3436', '#2f3436', '#39403f', '#39403f', '#3c2c22'][i]; q.box(m, a, b, 2.55, 3.95, 0, 0.05, true); q.box(FR, a - 0.03, b + 0.03, 3.95, 4.0, 0, 0.08); }
  q.box(FR, 0, L, 2.3, 2.52, 0, 0.16, true); for (let i = 0; i <= 11; i++) { const x = i * G; q.box(FR, Math.max(0, x - 0.22), Math.min(L, x + 0.22), -0.9, 4.1, 0, 0.14, true); }
  q.detail(0.03, () => { for (let k = 0; k < 4; k++) q.box('#c9bfb4', gx(1) - [1.0, 0.7, 1.15, 0.5][k], gx(1) + [1.0, 0.7, 1.15, 0.5][k], 3.55 - k * 0.27, 3.66 - k * 0.27, 0.05, 0.056); for (let k = 0; k < 3; k++) q.box('#6d5a3c', gx(2) - 0.9 + k * 0.7, gx(2) - 0.5 + k * 0.7, 2.85, 3.4 + (k % 2) * 0.15, 0.05, 0.056); });
  const c = gx(4); letters(q, '#e4e2da', 'HOTEL', c, 3.42, 0.36, 0.06, 1.7, 0.05); letters(q, '#e4e2da', 'CAPRICORNO', c, 2.9, 0.34, 0.06, 2.7, 0.05); q.arc('#cbb77c', c, 3.86, 0.13, 0.19, 0.16, 0.2, 0, Math.PI * 2, 14); q.box('#85827c', c - 1.5, c + 1.5, -0.9, 0.05, -0.45, 0.1); q.box('#85827c', gx(9) - 1.5, gx(9) + 1.5, -0.9, 0.05, -0.45, 0.1); num(q, c - 1.62, 1.8, '3–4'); num(q, gx(9) - 1.62, 1.8, '4');
  letters(q, '#e6e3da', 'SWING KITCHEN', gx(10), 3.24, 0.36, 0.052, 2.9, 0.02, false);
};
export const Capricorno = house({
  key: 'capricorno', house: 'context-2712', photos: PH, top: ROOF, clear: 28.9, foot: F1, wall: FR, trim: FR, base: FR, sashes: D, rows: [], members: [], ground: { foot: [0.25, 0.03, '#6f6d68'] },
  sides: [
    { edges: [11, 12, 13, 14, 15, 16], L: 40.997, x: [], fore: [[0, 40.997, SHOP]], holes: quay, draw: (q, L) => {
      loggias(q, L); panels(q, 0, FROM, DEEP, [], undefined); q.box(UNDER, 0, L, F1 - 0.2, F1 - 0.02, DEEP - 0.1, -0.04, true); q.box(FLOOR, 0, L, -0.9, 0.02, DEEP - 0.3, 0.02, true); q.on([0, SHOP], [L, SHOP], (g, l) => under(g, l)); q.box(FR, L - 0.2, L, -0.9, F1 - 0.02, -1.9, SHOP + 0.14, true); q.box(FR, 0, 0.2, -0.9, F1 - 0.02, -1.9, SHOP + 0.14, true);
      deck(q, 0, L, DEEP - 0.6, DEEP); deck(q, FROM, L, DEEP, -0.02); q.box(EDGE, FROM, L, ROOF - 0.2, ROOF + 0.05, DEEP, 0.02, true); for (let i = 0; i < N; i++) { const a = FROM + i * U + 0.08; rail(q, a, a + U - 0.16, ROOF + 0.05, -0.05); if (i % 3 !== 1) green(q, a + 0.7 + (i % 4) * 0.6, ROOF + 0.05, -0.05, i); }
    } },
    { edges: [0], L: 1.87, x: [], draw: (q, L) => { q.wall(BROWN, -0.1, L, F1 - 0.2, ROOF + 1.05, [], 0.01, 0.05); q.detail(0.05, () => { for (let k = 1; k < 8; k++) q.box('#5b483e', -0.1, L, F(k) - 0.012, F(k) + 0.012, 0.01, 0.014); }); } },
    { edges: [1], L: 2.1, x: [], holes: [shop(1.0, 1.5, 'restaurant', { cols: 1, lo: 0.2 })], draw: (q, L) => { panels(q, 0, L, 0, []); deck(q, 0, L, -1, 0); q.box('#3c2c22', 0.02, L, 2.45, 3.6, 0, 0.08, true); q.box(FR, 0, L, F1 - 0.3, F1, -0.1, 0, true); letters(q, '#e6e3da', 'SWING KITCHEN', L / 2, 3.02, 0.3, 0.082, 1.75, 0.02, false); } },
    { edges: [2], L: 12.14, x: [], holes: [shop(1.75, 2.6, 'restaurant', { lo: 0.2 }), shop(4.55, 2.2, 'restaurant', { lo: 0.5 }), door(6.55, 1.2), shop(8.9, 2.0, 'generic', { lo: 0.9 })], draw: (q, L) => {
      panels(q, 0, L, 0, [[1.93, 1.95, 0.85, 2], [6.02, 1.35, 0.06, 2]], [5.2, 10.1], 2); q.box('#3c2c22', 0.02, 5.75, 2.45, 3.6, 0, 0.08, true); letters(q, '#e6e3da', 'SWING KITCHEN', 2.9, 3.02, 0.42, 0.082, 4.2, 0.02, false); q.box('#85827c', 5.9, 7.2, -0.9, 0.05, -0.45, 0.05); num(q, 7.45, 1.8, '4'); deck(q, 0, L, -2.4, 0); deck(q, 9.5, L, -8.38, -2.4); q.limb(ZINC, [L - 0.12, 0, 0.09], [L - 0.12, ROOF, 0.09], 0.05, 0.05, 6);
    } },
    { edges: [10], L: 14.8, x: [], holes: [shop(2.6, 2.4, 'generic', { lo: 0.9 }), shop(6.6, 2.4, 'hotel', { lo: 0.9 }), shop(10.6, 2.4, 'hotel', { lo: 0.9 })], draw: (q, L) => { const l = L + DEEP; panels(q, 0, l, 0, [[2.4, 1.5, 0.85, 2], [l - 6.02, 1.35, 0.06, 2], [l - 1.93, 1.95, 0.85, 2]], [l - 10.1, l - 5.2], 5); deck(q, 0, l, -2.6, 0); q.box(FR, 0, L, F1 - 0.3, F1, -0.1, 0.02, true); num(q, 8.8, 1.8, '19'); } },
  ],
});
/** set-back upper floor on the terrace; its lower part stands inside the house */
const pent = (q: Part, L: number, doors: Array<[number, number]>): void => { const v = doors.map(([x, w]): Win => ({ x, w, lo: ROOF + 0.06, hi: ROOF + 1.95 })); q.wall(PENT, 0, L, ROOF - 0.05, 31.75, v, 0, 0.14); for (const [i, o] of v.entries()) { q.casement(o, -0.12, D, o.w > 1.5 ? 2 : 1, 1); inside(q, o, -0.106, i * 5 + 1); } q.box(LEAD, -0.06, L + 0.06, 31.7, 31.84, -0.3, 0.07, true); };
export const CapricornoDach = house({
  key: 'capricornodach', house: 'context-2713', photos: PH, top: 31.75, foot: 0.5, wall: PENT, trim: PENT, base: PENT, sashes: D, rows: [], members: [],
  sides: [
    { edges: [13], L: 38.65, x: [], draw: (q, L) => { pent(q, L, Array.from({ length: 9 }, (_, i): Pt2 => [2.4 + i * 4.2, i % 3 === 1 ? 0.9 : 2.0])); q.limb(ZINC, [L - 3.6, 31.6, -4.2], [L - 3.6, 34.5, -4.2], 0.23, 0.23, 10); q.box('#8f9290', L - 3.1, L - 1.6, 31.75, 32.5, -4.8, -3.6); q.limb(ZINC, [24, 31.6, -1.4], [24, 32.2, -1.4], 0.13, 0.13, 8); q.limb(LEAD, [24, 32.2, -1.4], [24, 32.34, -1.4], 0.3, 0.12, 10); q.limb(IRON, [12.5, 31.6, -2.0], [12.5, 34.6, -2.0], 0.025, 0.018, 4); q.detail(0.05, () => { for (let k = 0; k < 6; k++) q.limb(IRON, [12.5 - 0.35 + k * 0.03, 33.5 + k * 0.17, -2.0], [12.5 + 0.35 - k * 0.03, 33.5 + k * 0.17, -2.0], 0.008, 0.008, 3); }); } },
    { edges: [0], L: 9.88, x: [], draw: (q, L) => { pent(q, L, []); q.box('#3d4242', 6.6, 7.4, 30.7, 31.1, 0, 0.03); q.detail(0.05, () => { for (let k = 0; k < 4; k++) q.box('#6c7170', 6.6, 7.4, 30.74 + k * 0.1, 30.78 + k * 0.1, 0.03, 0.045); }); } },
    { edges: [12], L: 13.09, x: [], draw: (q, L) => pent(q, L, [[4, 2.0], [9, 0.9]]) },
  ],
});
