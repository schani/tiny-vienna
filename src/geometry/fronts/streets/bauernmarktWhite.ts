import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { all, ground, type Hole } from './laneKit';
import { from, NONE, place } from './lineKit';

/** Bauernmarkt 19 and Fischhof 2: a smooth white house of the thirties with a round bay on its corner, two storeys of grey shingles over the eaves and a glass rail on top. */
export const pieces: Pieces = {};
const W = '#d9d7d0', LIP = '#cfcdc6', SASH = 'sash#e4e2da', GLASS = '#3b4449', TILE = '#8f9394', TILE2 = '#7e8385', TIN = 'metal#8d9496', EAVES = 25.5;
/** foot of the windows of the four upper storeys, and of the wide ones over the shops */
const LO = [8.95, 12.95, 17.0, 21.05], MEZZ = 4.35;
const RING: Pt2[] = [[288.74, -565.33], [284.09, -560.13], [282.33, -560.38], [280.95, -559.62], [280.2, -558], [280.63, -556.26], [279.64, -555.17], [279.36, -555.42], [277.97, -553.86], [275.97, -555.66], [275.46, -555.12], [273.68, -557.63], [271.73, -555.56], [271.75, -555.1], [268.88, -551.21], [278.18, -544.34], [280.45, -546.68], [283.7, -543.91], [285.56, -544], [297.53, -557.42]];
const LA = 3.26, LSIDE = 4.27, LC = 1.86, LB = 17.98;
const A = RING[18], U: Pt2 = [(RING[19][0] - A[0]) / LB, (RING[19][1] - A[1]) / LB], loc = ([x, z]: Pt2): Pt2 => { const [a, b] = [x - A[0], z - A[1]]; return [a * U[0] + b * U[1], a * -U[1] + b * U[0]]; };

/** a sill of the wall's own plaster under a window, tin on it */
const sill = (p: Part, x: number, y: number, w: number): void => { p.box(LIP, x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.1, y, 0, 0.09, true); p.box(TIN, x - w / 2 - 0.12, x + w / 2 + 0.12, y, y + 0.015, 0, 0.11, true); };
/** window with `n` lights under a row of small ones; some of the blinds are down */
const light = (p: Part, v: Win, n: number, blind = 0): void => { p.pane(v, -0.16, SASH, n, 0, 0.055, GLASS); p.box(SASH, v.x - v.w / 2, v.x + v.w / 2, v.hi - 0.62, v.hi - 0.55, -0.16, -0.09, true); if (blind) p.box('#c9c6bc', v.x - v.w / 2 + 0.05, v.x + v.w / 2 - 0.05, v.hi - blind, v.hi - 0.02, -0.15, -0.12, true); sill(p, v.x, v.lo, v.w); };
const eaves = (p: Part, a: number, b: number): void => { for (const [y0, y1, d] of [[EAVES - 1.0, EAVES - 0.9, 0.05], [EAVES - 0.5, EAVES - 0.3, 0.14], [EAVES - 0.3, EAVES - 0.08, 0.42], [EAVES - 0.08, EAVES, 0.5]]) p.box(y1 === EAVES ? TIN : LIP, a, b, y0, y1, 0, d, true); };

// ---------------------------------------------------------------- the narrow face in the Fischhof: one axis of three lights
const SHOP: Hole = { x: 1.75, w: 2.3, lo: 0.75, hi: 2.9, is: 'shop', kind: 'generic2', m: 'sash#2f3436', deep: 0.16 };
const FOOT = { wall: W, foot: 0.35, footM: '#a3a19b' };
pieces.bwFish = all(ground(LA, 3.9, [SHOP], FOOT), (p) => {
  const w: Win[] = [{ x: 1.75, w: 2.5, lo: MEZZ, hi: 6.85 }, ...LO.map((lo): Win => ({ x: 1.7, w: 1.72, lo, hi: lo + 2.1 }))]; p.wall(W, 0, LA, 3.9, EAVES - 0.5, w, 0, 0.2); w.forEach((v, k) => light(p, v, k ? 3 : 4, k === 2 ? 0.9 : 0));
  p.box('#4b5052', 0.85, 2.65, 3.15, 3.45, 0, 0.05); p.box(LIP, 0, LA, 3.95, 4.1, 0, 0.1, true); p.box(LIP, 0, LA, 7.65, 7.85, 0, 0.12, true); eaves(p, 0, LA);
});
// its wall out to the bay
pieces.bwSide = (p) => { p.wall(W, 0, LSIDE, 0, EAVES - 0.5, [], 0, 0.1); p.box('#a3a19b', 0, LSIDE, 0, 0.35, 0, 0.03); for (const [a, b, d] of [[3.95, 4.1, 0.1], [7.65, 7.85, 0.12]]) p.box(LIP, 0, LSIDE, a, b, 0, d, true); eaves(p, 0, 2.6); };

// ---------------------------------------------------------------- Bauernmarkt: nine plain axes
const XS = from(1.95, 9, 1.93).filter((x) => x < LB - 0.6);
pieces.bwLong = all(ground(LB, 3.9, [{ x: 2.1, w: 2.2, lo: 0.5, hi: 3.0, is: 'shop', kind: 'art', m: 'sash#2f3436', deep: 0.2 }, { x: 4.9, w: 1.5, hi: 3.0, is: 'door', m: 'sash#4a4440', leaves: 2, deep: 0.4 }, { x: 7.9, w: 2.6, lo: 0.5, hi: 3.0, is: 'shop', kind: 'art', m: 'sash#2f3436', deep: 0.2 }, { x: 11.3, w: 2.6, lo: 0.5, hi: 3.0, is: 'shop', kind: 'home', m: 'sash#2f3436', deep: 0.2 }, { x: 15.2, w: 3.0, lo: 0.04, hi: 3.0, is: 'shop', kind: 'jewelry', enter: true, m: 'sash#2f3436', deep: 0.2 }], FOOT), (p) => {
  const w: Win[] = [...XS.map((x): Win => ({ x, w: 1.35, lo: MEZZ + 0.2, hi: 6.6 })), ...LO.flatMap((lo) => XS.slice(1).map((x): Win => ({ x, w: 1.12, lo, hi: lo + 1.95 })))]; p.wall(W, 0, LB, 3.9, EAVES - 0.5, w, 0, 0.2); w.forEach((v, k) => light(p, v, 2, (k * 7) % 11 < 2 ? 0.5 + ((k * 3) % 4) * 0.3 : 0));
  p.box(LIP, 0, LB, 3.95, 4.1, 0, 0.1, true); p.box(LIP, 0, LB, 7.65, 7.85, 0, 0.12, true); eaves(p, 1.1, LB);
  // board of the gallery across the pavement
  const x = LB - 0.9; for (const e of [1, -1]) p.on(e > 0 ? [x + 0.06, 1.35] : [x - 0.06, 0.4], e > 0 ? [x + 0.06, 0.4] : [x - 0.06, 1.35], (q, l) => { q.box('sash#d6d8d8', 0.03, l - 0.03, 4.33, 7.07, 0, 0.012); q.detail(0.04, () => { q.text('sash#4a4c4e', 'GALERIE', l / 2, 4.95, 0.17, 0.014, 0, 5.8); q.text('sash#4a4c4e', 'V&V', l / 2, 4.6, 0.22, 0.014, 0, 6); const t: Pt2[] = [[0.2, 6.55], [0.72, 5.95], [0.24, 5.85], [0.2, 6.55], [0.72, 5.95]]; for (let i = 0; i + 1 < t.length; i++) q.limb('sash#b8302a', [t[i][0], t[i][1], 0.02], [t[i + 1][0], t[i + 1][1], 0.02], 0.045, 0.045, 4); }); });
  p.box('metal#2c2e30', x - 0.06, x + 0.06, 4.3, 7.1, 0.4, 1.35, true); for (const y of [4.7, 6.7]) p.limb('metal#2c2e30', [x, y, 0], [x, y, 0.42], 0.025, 0.025, 5);
});

// ---------------------------------------------------------------- the round corner: smooth bands between bowed windows, a cap of its own
pieces.bwBay = (p) => {
  const r = 2.15, c: Pt2 = [LC / 2, -1.25], REACH = 112, TOP = 27.0, at = (a: number, e = r): Pt2 => [c[0] + Math.sin((a * Math.PI) / 180) * e, c[1] + Math.cos((a * Math.PI) / 180) * e];
  p.wall(W, 0, LC, 0, 8, [{ x: LC / 2, w: 1.2, lo: 0.75, hi: 2.9 }, { x: LC / 2, w: 1.25, lo: MEZZ, hi: 6.85 }], 0, 0.2); p.box('#a3a19b', 0, LC, 0, 0.35, 0, 0.03); light(p, { x: LC / 2, w: 1.25, lo: MEZZ, hi: 6.85 }, 2); p.shop('generic2', LC / 2 - 0.6, LC / 2 + 0.6, 0.75, 2.9, -0.16, { frame: 'sash#2f3436' }); p.box(LIP, 0, LC, 3.95, 4.1, 0, 0.1, true);
  const round = (m: Mat, l: Pt2[], n = 30): void => { for (let i = 0; i + 1 < l.length; i++) for (let k = 0; k < n; k++) { const [a, b] = [-REACH + (2 * REACH * k) / n, -REACH + (2 * REACH * (k + 1)) / n], [s, t, u, v] = [at(a, l[i][0]), at(b, l[i][0]), at(b, l[i + 1][0]), at(a, l[i + 1][0])]; p.quad(m, [s[0], l[i][1], s[1]], [t[0], l[i][1], t[1]], [u[0], l[i + 1][1], u[1]], [v[0], l[i + 1][1], v[1]]); } };
  p.curve(() => {
    round(LIP, [[0.9, 7.35], [r - 0.5, 7.4], [r + 0.02, 7.62], [r + 0.12, 7.66], [r + 0.12, 7.84], [r, 7.86]]); let y = 7.86;
    // bowed parapet under each row, wall over it
    for (const lo of LO) { round(W, [[r, y], [r, lo - 1.02], [r + 0.1, lo - 0.98], [r + 0.13, lo - 0.9], [r + 0.13, lo - 0.12]]); round(LIP, [[r + 0.13, lo - 0.12], [r + 0.2, lo - 0.1], [r + 0.2, lo - 0.02]]); round(TIN, [[r + 0.2, lo - 0.02], [r - 0.2, lo]]); y = lo + 2.1; round(W, [[r - 0.2, y], [r, y]]); }
    round(W, [[r, y], [r, TOP - 0.95]]); round(LIP, [[r, TOP - 0.95], [r + 0.08, TOP - 0.9], [r + 0.1, TOP - 0.55], [r + 0.34, TOP - 0.3], [r + 0.5, TOP - 0.24], [r + 0.5, TOP - 0.08]]); round(TIN, [[r + 0.5, TOP - 0.08], [r + 0.5, TOP], [r + 0.05, TOP + 0.12]]);
  });
  p.lathe(TILE2, [[r + 0.06, TOP + 0.1], [r * 0.82, TOP + 0.75], [r * 0.5, TOP + 1.35], [0.1, TOP + 1.8], [0, TOP + 1.82]], c[0], c[1], 28);
  // bowed windows: three groups with piers between them
  for (const lo of LO) { let last = -REACH; for (const g of [-62, 0, 62]) { const [a, b] = [g - 25, g + 25]; pier(last, a, lo); last = b; for (let k = 0; k < 4; k++) p.on(at(a + (50 * k) / 4, r - 0.17), at(a + (50 * (k + 1)) / 4, r - 0.17), (q, l) => { const v: Win = { x: l / 2, w: l, lo, hi: lo + 2.1 }; q.pane(v, 0, SASH, 1, 0, 0.045, lo === LO[1] && g === -62 ? '#7e5868' : GLASS); q.box(SASH, 0, l, lo + 1.5, lo + 1.56, 0, 0.05, true); }); } pier(last, REACH, lo); }
  function pier(a: number, b: number, lo: number): void { const n = Math.max(1, Math.round((b - a) / 9)); p.curve(() => { for (let k = 0; k < n; k++) p.on(at(a + ((b - a) * k) / n), at(a + ((b - a) * (k + 1)) / n), (q, l) => q.flat(W, 0, l, lo - 0.02, lo + 2.1, 0)); }); for (const e of [a, b]) if (Math.abs(e) < REACH) { const [u, v] = [at(e), at(e, r - 0.2)]; p.on(e === a ? v : u, e === a ? u : v, (q, l) => q.flat(W, 0, l, lo, lo + 2.1, 0)); } }
  // box with red flowers on the sill towards the Fischhof
  p.detail(0.05, () => { for (let k = 0; k < 7; k++) { const [x, z] = at(-82 + k * 5.5, r + 0.12); p.ball('#5b6a3c', [x, LO[1] + 0.12, z], [0.12, 0.13, 0.12], 5); p.ball(k % 2 ? '#a83a34' : '#5b6a3c', [x, LO[1] + 0.24, z], [0.08, 0.07, 0.08], 5); } });
};

// ---------------------------------------------------------------- roof: two storeys of shingles, a glass rail, the walls towards the yard and the neighbours
pieces.bwRoof = (p) => {
  const ring = RING.map(loc), n = ring.length, d = (k: number): number => (k === 18 ? 1.1 : k === 15 ? 0.9 : k === 16 || k === 17 ? 1.0 : 0.02);
  const s = Math.sign(ring.reduce((t, q, i) => t + q[0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * q[1], 0));
  const inset = (f: number): Pt2[] => { const side = ring.map((q, i) => { const e = ring[(i + 1) % n], h = Math.hypot(e[0] - q[0], e[1] - q[1]), v: Pt2 = [(e[0] - q[0]) / h, (e[1] - q[1]) / h]; return { p: [q[0] - v[1] * d(i) * f * s, q[1] + v[0] * d(i) * f * s] as Pt2, v }; }); return side.map((b, i) => { const a = side[(i + n - 1) % n], k = a.v[0] * b.v[1] - a.v[1] * b.v[0]; if (Math.abs(k) < 0.02) return b.p; const t = ((b.p[0] - a.p[0]) * b.v[1] - (b.p[1] - a.p[1]) * b.v[0]) / k; return [a.p[0] + a.v[0] * t, a.p[1] + a.v[1] * t]; }); };
  const LOWER = EAVES - 0.05, UPPER = 30.9, low = inset(0.1), high = inset(1);
  p.volume(ring, EAVES - 0.4, EAVES - 0.06, TIN, null); p.volume(high, UPPER - 0.2, UPPER, '#9a9c9a', TIN);
  for (const k of [15, 16, 17, 18]) { const [a, b, u, v] = [low[k], low[(k + 1) % n], high[k], high[(k + 1) % n]]; p.on(a, b, (q, l) => {
    const e: Pt2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], to = (w: Pt2): Pt2 => [(w[0] - a[0]) * e[0] + (w[1] - a[1]) * e[1], -(w[0] - a[0]) * e[1] + (w[1] - a[1]) * e[0]], [c, f] = [to(u), to(v)], rows = 13;
    // courses of shingles that overlap, no two of quite the same grey
    for (let i = 0; i < rows; i++) { const [t0, t1] = [i / rows, (i + 1) / rows], [y0, y1] = [LOWER + (UPPER - 0.1 - LOWER) * t0, LOWER + (UPPER - 0.1 - LOWER) * t1 + 0.03], x0 = c[0] * t0, x1 = l + (f[0] - l) * t0, x2 = l + (f[0] - l) * t1, x3 = c[0] * t1, z = c[1]; q.quad((i * 5) % 7 < 3 ? TILE2 : TILE, [x0, y0, z * t0 + 0.035], [x1, y0, z * t0 + 0.035], [x2, y1, z * t1], [x3, y1, z * t1]); }
    q.detail(0.04, () => { for (let i = 0; i < rows; i++) { const [t0, t1] = [i / rows, (i + 1) / rows], [y0, y1] = [LOWER + (UPPER - 0.1 - LOWER) * t0, LOWER + (UPPER - 0.1 - LOWER) * t1]; for (let x = (i % 2) * 0.25 + 0.2; x < l - 0.1; x += 0.5) if (x > c[0] * t1 && x < l + (f[0] - l) * t1) q.quad('#6b7072', [x - 0.006, y0, c[1] * t0 + 0.038], [x + 0.006, y0, c[1] * t0 + 0.038], [x + 0.006, y1, c[1] * t1 + 0.004], [x - 0.006, y1, c[1] * t1 + 0.004]); } });
    if (l < 2.5) return; const xs = k === 15 ? [1.75] : k === 18 ? XS.filter((_, i) => i > 0 && i % 2 === 1).map((x) => x + 0.6) : [];
    for (const x of xs) for (const [y0, y1] of [[25.95, 27.05], [28.35, 30.1]]) { const o = 1.05, zf = (c[1] * (y0 - LOWER)) / (UPPER - LOWER) + 0.1, z1 = (c[1] * (y1 - LOWER)) / (UPPER - LOWER); q.wall(TILE2, x - o, x + o, y0 - 0.1, y1 + 0.12, [{ x, w: 2 * o - 0.24, lo: y0, hi: y1 }], zf, 0.08); q.pane({ x, w: 2 * o - 0.24, lo: y0, hi: y1 }, zf - 0.07, 'sash#c9cbc8', 2, 0, 0.06, GLASS); q.box(TIN, x - o - 0.08, x + o + 0.08, y1 + 0.12, y1 + 0.2, z1 - 0.2, zf + 0.14, true); for (const h of [-1, 1]) q.on(h > 0 ? [x + o, zf] : [x - o, z1 - 0.1], h > 0 ? [x + o, z1 - 0.1] : [x - o, zf], (g, m) => g.flat(TILE2, 0, m, y0 - 0.1, y1 + 0.12, 0)); }
  });
    p.on(u, v, (q, l) => { q.box(TIN, -0.05, l + 0.05, UPPER - 0.12, UPPER + 0.02, -0.1, 0.12, true); q.box('clear#b9cdd2', 0, l, UPPER + 0.08, UPPER + 1.0, -0.28, -0.27); q.detail(0.04, () => { q.box('metal#b3b9ba', 0, l, UPPER + 1.0, UPPER + 1.04, -0.3, -0.25); for (let x = 0; x <= l; x += 1.5) q.box('metal#b3b9ba', x, x + 0.03, UPPER, UPPER + 1.0, -0.29, -0.26); }); }); }
  for (let k = 0; k < n; k++) if (k < 15 || k === 19) p.on(ring[k], ring[(k + 1) % n], (q, l) => { const yard = k < 12 && l > 1.9, m = Math.max(1, Math.round(l / 2.8)), w: Win[] = yard ? [1.1, 4.7, ...LO].flatMap((lo) => Array.from({ length: m }, (_, i): Win => ({ x: (l * (i + 0.5)) / m, w: 1.05, lo, hi: lo + 1.75 }))) : []; q.wall('#c4c1b8', 0, l, 0, k === 14 || k === 19 ? UPPER : UPPER - 0.02, w, 0, 0.18); for (const v of w) q.pane(v, -0.14, SASH, 2, 0, 0.05, GLASS); });
};
const HOUSE: FrontPlan = {
  house: 'context-744', photos: ['commons:Wien 01 Fischhof a.jpg', 'commons:Bauernmarkt 19.JPG'], shop: -1, open: true, bare: from(0, 20, 1), top: EAVES, wall: W, trim: LIP, sashes: SASH, clear: 1.4,
  lines: [{ edges: [15], at: [0.5] }, { edges: [16], at: [0.5] }, { edges: [17], at: [0.5] }, { edges: [18], at: [0.5] }, ...[19, ...from(0, 15, 1)].map((e) => ({ edges: [e], at: [0.5] }))], rows: [NONE],
  members: [place(0, LA, []).put('bwFish'), place(1, LSIDE, []).put('bwSide'), place(2, LC, []).put('bwBay'), place(3, LB, []).put('bwLong'), place(3, LB, []).put('bwRoof')],
};
export const fronts: FrontPlan[] = [HOUSE];
