import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { lantern, letters, type Hole } from './herrengassePieces';
import { plants } from './laneKit';
import type { Win } from './biberWall';
import { house } from './viertelKit';

/** Hotel Austria, Wolfengasse 3: smooth plaster parted by thin upright joints, French windows with low railings over the ledge, brown awning in a bow over the entrance and a row of flags above it. After photographs. See photos.md. */

const W: Mat = '#b7ae98', W2: Mat = '#aea488', J: Mat = '#8f8774', T: Mat = '#c0b8a4', SASH: Mat = 'sash#cfcabc', WOOD: Mat = 'sash#6a4a30', IRON: Mat = 'iron#2a2b2c', RAIL: Mat = 'iron#b9b4a6', LEAD: Mat = 'metal#5f5f5d', SHADE: Mat = 'cloth#6b3420', INK: Mat = '#dccf9f', STONE: Mat = '#8c8474';
const L = 26.34, A0 = 2.1, STEP = 2.75, X = Array.from({ length: 9 }, (_, k) => A0 + k * STEP), FOOT = 3.9, TOP = 22.3, C = 13.6;
const ROWS: Pt2[] = [[4.25, 6.88], [8.6, 10.72], [12.65, 14.95], [16.88, 19.1]];
const storeys = (q: Part): void => {
  const lines = [4.1, 7.9, 11.9, 16.0, 20.75];
  for (const [i, [lo, hi]] of ROWS.entries()) {
    const v = X.map((x): Win => ({ x, w: 1.06, lo, hi })); q.wall(W, 0, L, i ? lines[i] : FOOT, lines[i + 1], v, 0, 0.2);
    for (const [k, o] of v.entries()) {
      const h = o.w / 2; q.casement(o, -0.2, SASH, 2, i ? 3 : 4); for (const s of [-1, 1]) { const a = o.x + s * h, b = a + s * 0.1; q.box(T, Math.min(a, b), Math.max(a, b), lo, hi + 0.1, 0, 0.022); } q.box(T, o.x - h, o.x + h, hi, hi + 0.1, 0, 0.022);
      if ((k * 3 + i * 5) % 5 < 3) for (const s of [-1, 1]) { const e = o.x + s * (h - 0.08), w = 0.1 + ((k + i) % 3) * 0.05; q.box('#cdc9bf', Math.min(e, e - s * w), Math.max(e, e - s * w), lo + 0.08, hi - 0.06, -0.185, -0.178); }
      if (i) q.box(LEAD, o.x - h - 0.1, o.x + h + 0.1, lo - 0.05, lo, -0.18, 0.1, true); else { q.box(T, o.x - h, o.x + h, lo - 0.05, lo, -0.18, 0.05, true); q.box(LEAD, o.x - h - 0.02, o.x + h + 0.02, lo + 0.86, lo + 0.9, 0, 0.06, true); q.detail(0.03, () => { for (let j = 0; j <= 9; j++) { const c = o.x - h + 0.02 + (j * (o.w - 0.04)) / 9; q.box(RAIL, c - 0.012, c + 0.012, lo + 0.06, lo + 0.86, 0.012, 0.04); } q.box(RAIL, o.x - h, o.x + h, lo + 0.06, lo + 0.09, 0.01, 0.045); }); }
      // some casements stand ajar, awnings of cloth over a few windows of the top floor
      if (i === 3 && k % 4 === 2) q.quad('cloth#3a3634', [o.x - h, hi - 0.35, 0.42], [o.x + h, hi - 0.35, 0.42], [o.x + h, hi, 0.02], [o.x - h, hi, 0.02]);
    }
  }
  // thin joints, upright beside the windows and level between the storeys
  q.detail(0.03, () => { for (const y of [7.9, 11.9, 16.0]) q.box(J, 0, L, y - 0.012, y + 0.012, 0, 0.004); for (let k = 0; k <= X.length; k++) { const x = k ? X[k - 1] : A0 - STEP; for (const d of [STEP * 0.33, STEP * 0.67]) if (x + d > 0.1 && x + d < L) q.box(J, x + d - 0.01, x + d + 0.01, 4.2, 20.75, 0, 0.004); } });
  const run = (p: Pt2[], m: Mat): void => q.run([[0, 0], [L, 0]], p, m); run([[0, 3.86], [0.07, 3.88], [0.1, 3.98], [0.24, 4.06], [0.25, 4.14]], T); run([[0.27, 4.13], [0.27, 4.16], [0, 4.22]], LEAD);
  run([[0, 20.7], [0.06, 20.72], [0.08, 20.9], [0.16, 20.98], [0.18, 21.2], [0.34, 21.5], [0.62, 21.78], [0.8, 21.86], [0.84, 22.1]], T); run([[0.88, 22.08], [0.9, 22.2], [0, TOP + 0.05]], LEAD);
};
/** flags on short poles under the ledge, hanging across the lane */
const flags = (q: Part): void => {
  const R: Mat = 'cloth#9c2a28', Wh: Mat = 'cloth#d2d0cb', B: Mat = 'cloth#2d3f78', K: Mat = 'cloth#26262b', G: Mat = 'cloth#2f5a3c'; type P = (p: Part, l: number, side: number) => void; const y1 = 3.72, h = 1.35, y0 = y1 - h;
  const stack = (...m: Mat[]): P => (p, l) => m.forEach((c, i) => p.flat(c, 0, l, y1 - ((i + 1) * h) / m.length, y1 - (i * h) / m.length, 0));
  const jack: P = (p, l) => { p.flat(B, 0, l, y0, y1, 0); const c = l / 2, y = (y0 + y1) / 2; for (const [w, m, z] of [[0.13, Wh, 0.004], [0.05, R, 0.006]] as Array<[number, Mat, number]>) for (const s of [-1, 1]) { const n = w * 0.62; p.quad(m, [s > 0 ? 0 : l - n, y0, z], [s > 0 ? n : l, y0, z], [s > 0 ? l : n, y1, z], [s > 0 ? l - n : 0, y1, z]); } for (const [w, m, z] of [[0.16, Wh, 0.008], [0.09, R, 0.01]] as Array<[number, Mat, number]>) { p.flat(m, c - w, c + w, y0, y1, z); p.flat(m, 0, l, y - w, y + w, z); } };
  const cross: P = (p, l) => { p.flat(R, 0, l, y0, y1, 0); p.flat(Wh, l / 2 - 0.07, l / 2 + 0.07, y0 + 0.4, y1 - 0.4, 0.004); p.flat(Wh, l / 2 - 0.25, l / 2 + 0.25, y0 + 0.6, y1 - 0.6, 0.005); };
  const sun: P = (p, l) => { p.flat(Wh, 0, l, y0, y1, 0); p.arc(R, l / 2, (y0 + y1) / 2, 0, 0.24, 0, 0.004, 0, Math.PI * 2, 14); };
  const stars: P = (p, l) => { for (let k = 0; k < 7; k++) p.flat(k % 2 ? Wh : R, (l * k) / 7, (l * (k + 1)) / 7, y0, y1, 0); p.flat(B, 0, l * 0.57, y1 - 0.55, y1, 0.004); p.detail(0.03, () => { for (let i = 0; i < 12; i++) p.flat(Wh, l * 0.06 + (i % 3) * l * 0.17, l * 0.06 + (i % 3) * l * 0.17 + 0.035, y1 - 0.1 - (i >> 2) * 0.17 - (i % 2) * 0.06, y1 - 0.065 - (i >> 2) * 0.17 - (i % 2) * 0.06, 0.006); }); };
  const list: P[] = [cross, stack(R, Wh, R), jack, stack(B, Wh, R), sun, stars, stack(Wh, Wh), stack(K, K), stack(G, Wh, R)];
  list.forEach((d, i) => { const x = 11.45 + i * 0.5 + (i % 3) * 0.05, o = 1.12 - (i % 2) * 0.08, t = ((i * 7) % 5 - 2) * 0.03; q.limb('#c9c5bb', [x, y1 + 0.02, 0], [x + t, y1 + 0.03, o + 0.12], 0.018, 0.018, 6); q.on([x + 0.008, 0.16], [x + 0.008 + t, o], (p, l) => d(p, l, 0)); q.on([x - 0.008 + t, o], [x - 0.008, 0.16], (p, l) => d(p, l, 1)); });
};
/** awning in a bow over the entrance */
const awning = (q: Part): void => {
  const a = C - 1.4, b = C + 1.4, d = 1.3, n = 12, y = (x: number): number => 2.66 + 0.5 * (1 - ((x - C) / 1.4) ** 2), low = (x: number): number => 2.2 + 0.42 * (1 - ((x - C) / 1.4) ** 2);
  for (let k = 0; k < n; k++) { const [u, v] = [a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n]; q.quad(q.canvas(SHADE), [u, y(u), d], [v, y(v), d], [v, y(v), 0.02], [u, y(u), 0.02]); q.quad('cloth#4a2617', [u, y(u) - 0.02, 0.02], [v, y(v) - 0.02, 0.02], [v, y(v) - 0.02, d], [u, y(u) - 0.02, d]); q.quad(q.canvas(SHADE), [u, low(u), d + 0.01], [v, low(v), d + 0.01], [v, y(v), d + 0.01], [u, y(u), d + 0.01]); q.quad('cloth#4a2617', [v, low(v), d - 0.01], [u, low(u), d - 0.01], [u, y(u), d - 0.01], [v, y(v), d - 0.01]); for (const m of [0, 1]) { const [e, f] = [u + ((v - u) * m) / 2, u + ((v - u) * (m + 1)) / 2]; q.tri('cloth#8a5a26', [(e + f) / 2, low((e + f) / 2) - 0.17, d + 0.01], [f, low(f), d + 0.01], [e, low(e), d + 0.01]); q.tri('cloth#8a5a26', [(e + f) / 2, low((e + f) / 2) - 0.17, d], [e, low(e), d], [f, low(f), d]); } }
  for (const s of [-1, 1]) { const x = s < 0 ? a : b; for (const o of [0.008, -0.008]) q.on(o * s > 0 === s > 0 ? [x + o * s, d] : [x + o * s, 0], o * s > 0 === s > 0 ? [x + o * s, 0] : [x + o * s, d], (p, l) => { p.flat(SHADE, 0, l, 2.2, 2.66, 0); for (let k = 0; k < 6; k++) p.tri('cloth#8a5a26', [((k + 0.5) * l) / 6, 2.04, 0], [((k + 1) * l) / 6, 2.2, 0], [(k * l) / 6, 2.2, 0]); if (o > 0) letters(p, INK, 'HOTEL', l / 2, 2.43, 0.27, 0.004, l * 0.8, 0.006, true); }); }
  letters(q, INK, 'HOTEL', C, 2.93, 0.22, d + 0.012, 1.1, 0.006, true); letters(q, INK, 'AUSTRIA', C, 2.68, 0.2, d + 0.012, 1.4, 0.006, true); for (const x of [a + 0.03, b - 0.03]) q.limb(IRON, [x, 2.24, 0], [x, 2.24, d], 0.014, 0.014, 5);
};
const low = (q: Part, holes: Hole[]): void => {
  q.box(STONE, 0, 1.4, -0.9, 0.28, 0, 0.03); for (const [i, h] of holes.entries()) { const r = i + 1 < holes.length ? holes[i + 1].x - holes[i + 1].w / 2 - 0.14 : L, l = h.x + h.w / 2 + 0.14; if (r > l) q.box(STONE, l, r, -0.9, 0.28, 0, 0.03); if (h.lo > 0.3) q.box(STONE, h.x - h.w / 2 - 0.14, l, -0.9, 0.28, 0, 0.03); }
  for (const h of holes) { if (h.arch) continue; const e = h.w / 2; if (h.lo > 0.3) { const v = { x: h.x, w: h.w, lo: h.lo, hi: h.hi } as Win; q.casement(v, -0.24, WOOD, 1, 0); for (const s of [-1, 1]) q.box(W2, h.x + s * e - 0.004, h.x + s * e + 0.004, h.lo, h.hi, -0.25, 0); q.box(W2, h.x - e, h.x + e, h.hi - 0.004, h.hi + 0.004, -0.25, 0); q.box('#c4beb0', h.x - e + 0.08, h.x - e + 0.3, h.lo + 0.08, h.hi - 0.7, -0.225, -0.218); q.box(WOOD, h.x - e, h.x + e, h.hi - 0.72, h.hi - 0.64, -0.24, -0.12); } const y = Math.max(0.28, h.lo); for (const s of [-1, 1]) { const a = h.x + s * e, b = a + s * 0.14; q.box(T, Math.min(a, b), Math.max(a, b), y, h.hi, 0, 0.07); q.box(T, Math.min(a, a + s * 0.07), Math.max(a, a + s * 0.07), y, h.hi, 0.07, 0.095); } q.box(T, h.x - e - 0.14, h.x + e + 0.14, h.hi, h.hi + 0.14, 0, 0.08, true); if (h.lo > 0.3) { q.box(T, h.x - e - 0.16, h.x + e + 0.16, h.lo - 0.1, h.lo, -0.15, 0.13, true); } }
  // arch of the entrance: rusticated piers and a moulded bow
  const h = holes.find((o) => o.arch)!, e = h.w / 2, sp = h.hi - e; q.arc(T, h.x, sp, e, e + 0.2, 0, 0.12, 0, Math.PI, 18); q.arc(T, h.x, sp, e + 0.12, e + 0.2, 0.12, 0.17, 0, Math.PI, 18); for (const s of [-1, 1]) { const a = h.x + s * e, b = a + s * 0.24; q.box(T, Math.min(a, b), Math.max(a, b), -0.6, sp, 0, 0.13); q.box(T, Math.min(a, b) - 0.03, Math.max(a, b) + 0.03, sp - 0.1, sp, 0, 0.18, true); }
  lantern(q, 6.25, 2.55); lantern(q, 9.05, 2.5); q.box(IRON, 5.62, 5.98, 1.15, 1.75, 0, 0.12, true); q.box('#cbc6b6', 5.66, 5.94, 1.2, 1.7, 0.12, 0.124); q.box(IRON, 9.0, 9.42, 1.0, 1.72, 0, 0.13, true); q.box('#c3bdab', 9.04, 9.38, 1.05, 1.67, 0.13, 0.134); q.arc('#35332f', 8.72, 1.95, 0, 0.17, 0, 0.03, 0, Math.PI * 2, 14); q.arc('brass#8d7a4c', 8.72, 1.95, 0.11, 0.13, 0.03, 0.036, 0, Math.PI * 2, 14); q.box('metal#a9acac', 11.32, 11.46, 1.3, 1.6, 0, 0.04); q.arc('metal#c4c7c7', 11.39, 1.5, 0, 0.05, 0.04, 0.05, 0, Math.PI * 2, 8); q.box('metal#b7b6b0', 6.75, 6.87, 3.0, 3.12, 0, 0.08, true);
  // rain pipe, floodlight at the corner, plants
  q.limb('metal#a39b88', [11.78, 0, 0.09], [11.78, 3.86, 0.09], 0.045, 0.045, 6); q.box(IRON, 0.35, 0.75, 4.75, 5.0, 0.3, 0.5, true); q.limb(IRON, [0.55, 4.7, 0.02], [0.55, 4.86, 0.34], 0.02, 0.02, 5);
  const box = (x: number, z: number, h1: number, s: number, f?: Mat): void => { q.box('#4a3b30', x - 0.45, x + 0.45, 0, 0.38, z - 0.2, z + 0.2, true); plants(q, x - 0.6, x + 0.6, 0.42, z, 0.34, h1, s, f); }; box(3.5, 0.45, 1.0, 5, '#a83a33'); box(10.1, 0.42, 0.75, 9); box(16.3, 0.55, 1.35, 2); box(17.6, 0.6, 1.5, 7); plants(q, 10.0, 10.9, 1.0, 0.12, 0.09, 0.28, 4, '#b03a34');
};
const win = (x: number, lo = 0.85, w = 0.92, hi = 3.05): Hole => ({ x, w, lo, hi, as: lo > 0.3 ? 'none' : 'door', m: WOOD, light: 'glass', cols: 1, deep: 0.24, ring: 0, open: true }) as Hole;
const HOLES: Hole[] = [win(X[0], 0.8), win(X[1], 0.8), win(X[2], -0.6, 1.05, 3.15), win(X[3], 0.95, 1.1, 3.1), { x: C, w: 2.1, lo: -0.6, hi: 3.62, as: 'door', m: WOOD, light: 'glass', deep: 0.7, ring: 0, arch: true } as Hole, win(X[5] + 0.45, 0.4), win(X[6], 0.4), win(X[7], 0.4), win(X[8], 0.8)];
export const Austria = house({
  key: 'austria', house: 'context-998', photos: ['commons:Wien 01 Wolfengasse a.jpg', 'commons:Wien 01 Wolfengasse 04 a.jpg', 'commons:Wien 01 Wolfengasse 04 b.jpg'], top: TOP, foot: FOOT, wall: W, trim: T, base: W2, sashes: SASH, rows: [], members: [], ground: { foot: [0.01, 0.01, STONE] },
  sides: [{ edges: [0], L, x: [], holes: HOLES, draw: (q) => { storeys(q); low(q, HOLES); awning(q); flags(q); for (const h of HOLES) if (h.lo < 0) q.box('#8a8478', h.x - h.w / 2, h.x + h.w / 2, -0.9, 0.05, -0.8, 0.14, true); } }],
});
