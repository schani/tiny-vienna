import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import { mask, palmette, rosette, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { peak, swing } from './hoodKit';
import { all, curl, type Draw, ground, type Hole, sprig } from './laneKit';
import { from, NONE, place } from './lineKit';

/** Bauernmarkt 8, 10 and 12 with their backs in the Kramergasse: a plain house of the fifties, the yellow one of the Pension City with its hoods and garlands, and pale metal with ribbons of windows. */
export const pieces: Pieces = {};
const CAP = 'metal#74797b';
const shop = (x: number, w: number, kind: Hole['kind'], o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.2, hi: 3.0, is: 'shop', kind, m: 'sash#26282a', deep: 0.28, ...o });

// ---------------------------------------------------------------- 12: ribbons of windows in pairs between bands of pale sheet metal, dark mezzanine
const W12 = '#b4b6b3', J12 = '#94968f', POST = '#a4a6a2', D12 = '#2b2c2d', L12 = 14.77, B12 = place(0, L12, [1.85, 5.54, 9.23, 12.92]);
const FLOORS = from(8.0, 5, 3.3);
pieces.be12 = (p, at) => {
  ground(L12, 3.8, [shop(2.4, 3.7, 'fashion', { hi: 3.0 }), { x: 5.2, w: 1.1, hi: 2.9, is: 'door', m: 'sash#1f2122', leaves: 1, deep: 0.4 }, shop(8.3, 4.0, 'home', { enter: true, lo: 0.04 }), shop(12.6, 3.2, 'home')], { wall: '#3a3836' })(p, at);
  p.wall(D12, 0, L12, 3.8, 7.0, [2.55, 7.4, 12.25].map((x): Win => ({ x, w: 4.1, lo: 4.35, hi: 6.7 })), 0, 0.2);
  for (const x of [2.55, 7.4, 12.25]) for (let k = 0; k < 4; k++) { const a = x - 2.05 + k * 1.025; p.casement({ x: a + 0.51, w: 1.0, lo: 4.35, hi: 6.7 }, -0.15, 'sash#5e5f5d', 1, 1); p.box('sash#5e5f5d', a, a + 1.02, 4.95, 5.02, -0.15, -0.08); }
  for (const x of [4.97, 9.82]) p.box('#1f2021', x - 0.16, x + 0.16, 0, 7.0, 0, 0.07); p.box('sash#8f9290', 6.5, 8.6, 3.2, 3.6, 0.02, 0.05); p.detail(0.05, () => p.text('sash#26282a', 'desiary', 7.5, 3.28, 0.22, 0.05, 0.01, 6));
  const wins = FLOORS.flatMap((y) => B12.xs.flatMap((x) => [-0.83, 0.83].map((s): Win => ({ x: x + s, w: 1.3, lo: y, hi: y + 1.95 })))); p.wall(W12, 0, L12, 7.0, 23.7, wins, 0, 0.3);
  for (const w of wins) { p.casement(w, -0.27, 'sash#5d605f', 1, 1); }
  // posts between the panes of a pair are set back, sills of dark sheet metal, upright joints in the bands
  for (const y of FLOORS) { p.box('metal#6a6d6d', 0, L12, y - 0.06, y, 0, 0.07, true); p.box(POST, 0, L12, y + 1.95, y + 2.02, 0, 0.04, true); for (const x of B12.xs) p.box(POST, x - 0.17, x + 0.17, y, y + 1.95, 0, 0.02); }
  p.detail(0.02, () => { for (let x = 0.62; x < L12; x += 0.615) for (let k = 0; k <= 5; k++) p.flat(J12, x, x + 0.016, k ? FLOORS[k - 1] + 2.02 : 7.0, k === 5 ? 23.6 : FLOORS[k] - 0.06, 0.006); });
  // the slab over the top storey, small windows set back above it
  p.box(W12, 0, L12, 23.6, 23.85, 0, 0.42, true); p.box('metal#6a6d6d', 0, L12, 23.85, 23.9, 0, 0.45, true);
  const top = B12.xs.flatMap((x) => [-0.83, 0.83].map((s): Win => ({ x: x + s, w: 1.3, lo: 24.15, hi: 25.35 }))); p.wall(W12, 0, L12, 23.7, 25.8, top, 0, 0.3); for (const w of top) p.casement(w, -0.27, 'sash#5d605f', 1, 0); p.box('metal#6a6d6d', 0, L12, 25.7, 25.82, 0, 0.16, true);
};
// The two party walls meet independently surveyed ends on parallel plots.
// Close the 20–22 cm steps to the adjacent corners, below the common eaves.
const joint = (a: [number, number], b: [number, number], top: number, wall: Mat) => (p: Part) => {
  p.on(a, b, (q, length) => q.box(wall, 0, length, -0.5, top, -0.12, 0, true));
};
const N12: FrontPlan = {
  finish: joint([202.38, -430.26], [202.33, -430.061], 25.8, W12),
  house: 'w107855198', photos: ['commons:Bauernmarkt 20.JPG', 'commons:Bauernmarkt 21.JPG'], shop: -1, open: true, bare: [11, 12], top: 25.8, wall: W12, trim: W12, sashes: 'sash#5d605f',
  lines: [{ edges: [11, 12], at: B12.at }], rows: [NONE], members: [B12.put('be12')],
};

// ---------------------------------------------------------------- 10: Grillparzerhof, the Pension City: yellow and white, ten axes over four broad windows
const Y10 = '#c7b898', W10 = '#c9c5b8', O10 = '#b39b76', D10 = '#8a8781', L10 = 26.0, X10 = from(1.75, 10, 2.5), WIDE = [5.5, 10.5, 15.5, 20.5], B10 = place(3, L10, X10);
const LO = [13.45, 18.1, 22.45], HI = [16.15, 20.5, 24.5];
/** what the upper windows wear: hood with a gable at every other one, leaves and a mask, scrolls beside it; `g`: colour of the ornament */
const rich = (p: Part, x: number, k: number, gable: boolean, g: Mat, w: Mat): void => stamp(p, `be rich ${k}${gable}${g}`, x, HI[k], 0, (q) => {
  if (k === 2) { q.box(w, -0.72, 0.72, 0.14, 0.3, 0, 0.1, true); return; }
  q.box(g, -0.8, 0.8, 0.16, 0.5, 0, 0.05); if (gable) peak(q, g, CAP, 0, 0.5, 1.95, 0.42, 0.36); else swing(q, g, CAP, 0, 0.5, 1.95, 0, 0.36, 'flat', 0.26);
  q.detail(0.06, () => { for (const s of [-1, 1]) { curl(q, g, s * 0.7, 0.36, 0.13, s, 0.05, 0.2); curl(q, g, s * 0.72, 0.1, 0.09, -s, 0.03, 0.14); for (let j = 0; j < 4; j++) sprig(q, g, s * (0.2 + j * 0.1), 0.3, s > 0 ? 0.3 : Math.PI - 0.3, 0.24, 0.1, 0.05, 0.06); } palmette(q, g, 0, 0.18, 0.05, 0.36, 0.34, 0.08, 5); if (gable) mask(q, g, 0, 0.72, 0.13, 0.3); });
});
/** a string of leaves and fruit that hangs on the pier between two windows */
const drop = (p: Part, x: number, y: number, long: number, m: Mat): void => stamp(p, `be drop ${long}${m}`, x, y, 0, (q) => q.detail(0.06, () => { rosette(q, m, 0, 0, 0.01, 0.13); const n = Math.round(long / 0.24); for (let j = 1; j <= n; j++) { const s = 0.13 * (1 - (0.45 * j) / n); q.ball(m, [0, -j * 0.24, 0.05], [s * 0.75, 0.11, 0.05], 5); if (j % 2) for (const e of [-1, 1]) sprig(q, m, 0, -j * 0.24, e > 0 ? -0.5 : Math.PI + 0.5, 0.2, 0.09, 0.01, 0.04); } }));
const swags = (p: Part, long: number, xs: number[], y10: Mat, w10: Mat, g: Mat): void => {
  // broad white strips beside the windows, yellow between them
  for (const x of xs) for (let k = 0; k < 3; k++) { for (const s of [-1, 1]) p.box(w10, x + s * 0.72 - 0.1, x + s * 0.72 + 0.1, LO[k] - 0.35, HI[k] + 0.16, 0, 0.05); rich(p, x, k, k < 2 && xs.indexOf(x) % 3 === (k ? 1 : 0), g, w10); p.box(w10, x - 0.86, x + 0.86, LO[k] - 0.12, LO[k], 0, 0.18, true); p.box(y10, x - 0.6, x + 0.6, LO[k] - 0.52, LO[k] - 0.14, 0, 0.04); }
  for (let i = 0; i + 1 < xs.length; i++) for (let k = 0; k < 2; k++) drop(p, (xs[i] + xs[i + 1]) / 2, HI[k] - 0.1, 2.0, g);
  for (const [y, h, d] of [[12.55, 0.42, 0.42], [17.35, 0.18, 0.14], [21.65, 0.18, 0.14]]) { p.box(w10, 0, long, y - h, y - h / 2, 0, d * 0.55, true); p.box(w10, 0, long, y - h / 2, y, 0, d, true); p.box(CAP, 0, long, y, y + 0.03, 0, d + 0.03, true); }
};
/** a window of three lights with an upper row, white */
const three = (p: Part, x: number, w: number, lo: number, hi: number, m: Mat): void => { p.casement({ x, w, lo, hi }, -0.2, m, 3, 1); p.box(m, x - w / 2, x + w / 2, lo + (hi - lo) * 0.62, lo + (hi - lo) * 0.62 + 0.09, -0.2, -0.1); for (const s of [-1, 1]) p.box(m, x + s * w * 0.18 - 0.055, x + s * w * 0.18 + 0.055, lo, hi, -0.2, -0.1); };
const low10 = (p: Part, long: number, ends: number[], wide: number[], y10: Mat, w10: Mat, m: Mat): void => {
  const mez: Win[] = [...ends.map((x): Win => ({ x, w: 1.1, lo: 5.3, hi: 7.45 })), ...wide.map((x): Win => ({ x, w: 3.0, lo: 5.3, hi: 7.45 }))], bel: Win[] = [...ends.map((x): Win => ({ x, w: 1.05, lo: 9.35, hi: 11.7 })), ...wide.map((x): Win => ({ x, w: 1.95, lo: 9.25, hi: 11.75 }))];
  p.wall(w10, 0, long, 4.2, 8.0, mez, 0, 0.25); p.wall(y10, 0, long, 8.0, 12.2, bel, 0, 0.25);
  for (const o of [...mez, ...bel]) if (o.w > 1.5) three(p, o.x, o.w, o.lo, o.hi, m); else p.casement(o, -0.2, m, 2, 2);
  // blocks of plaster in courses, white frames and slabs on scrolls round the broad windows
  p.courses(y10, 0, long, 8.5, 12.0, 0, 0.05, 0.42, bel.map((o) => ({ ...o, w: o.w + 0.5, hi: o.hi + 0.45, lo: o.lo - 0.4 })), 0, 0.05);
  for (const o of bel) { p.surround(w10, o, 0, 0.2, 0.08, 0.14); swing(p, w10, CAP, o.x, o.hi + 0.2, o.w + 0.7, 0, 0.26, 'flat', 0.2); } for (const o of mez) { p.box(w10, o.x - o.w / 2 - 0.08, o.x + o.w / 2 + 0.08, 5.16, 5.3, 0, 0.12, true); }
  for (let i = 0; i <= wide.length; i++) { const a = i ? wide[i - 1] + 1.62 : ends[0] + 0.72, b = i < wide.length ? wide[i] - 1.62 : ends[1] - 0.72; p.box(y10, a, b, 4.75, 7.6, 0, 0.06); }
  p.box(w10, 0, long, 7.75, 7.95, 0, 0.18, true); p.box(w10, 0, long, 7.95, 8.25, 0, 0.36, true); p.box(CAP, 0, long, 8.25, 8.29, 0, 0.4, true); p.box(w10, 0, long, 4.15, 4.45, 0, 0.12, true);
};
const row10 = (k: number): FrontRow => ({ y: [[12.2, 16.9, 21.3][k], [16.9, 21.3, 27.3][k]], w: 1.12, lo: LO[k], hi: HI[k], frame: 0.12, sill: false, head: 'none', sash: [2, 3] });
pieces.be10up = (p) => { low10(p, L10, [1.75, 24.25], WIDE, Y10, W10, 'sash#d9d8d0'); swags(p, L10, X10, Y10, W10, O10); for (const x of [0.12, L10 - 0.12]) p.box(W10, x - 0.12, x + 0.12, 12.6, 25.6, 0, 0.1); };
/** the oval sign of the Pension City, the C round the rest of the word */
const cityOval = (q: Part, m: number): void => {
  const c = 5.35, e = (r: number, z: number, col: Mat): void => { const n = 28; for (let k = 0; k < n; k++) { const [a, b] = [(k / n) * Math.PI * 2, ((k + 1) / n) * Math.PI * 2]; q.tri(col, [m, c, z], [m + Math.cos(a) * 0.98 * r, c + Math.sin(a) * 0.66 * r, z], [m + Math.cos(b) * 0.98 * r, c + Math.sin(b) * 0.66 * r, z]); } };
  e(1, 0, 'sash#2b2c2c'); e(0.94, 0.006, 'sash#dfe0dc'); q.detail(0.04, () => { q.text('sash#26282a', 'PENSION', m, c + 0.3, 0.15, 0.01, 0.003, 7.2); q.arc('sash#1c1d1e', m - 0.12, c - 0.16, 0.24, 0.33, 0.01, 0.014, 0.6, Math.PI * 1.75, 18); q.text('sash#1c1d1e', 'i', m - 0.1, c - 0.27, 0.22, 0.01, 0.004, 6); q.text('sash#1c1d1e', 't', m + 0.05, c - 0.27, 0.24, 0.01, 0.004, 6); stroke(q, 'sash#1c1d1e', [[m + 0.15, c - 0.1], [m + 0.22, c - 0.26], [m + 0.33, c - 0.08]], 0.04, 0.011, 3); stroke(q, 'sash#1c1d1e', [[m + 0.32, c - 0.1], [m + 0.24, c - 0.4], [m + 0.1, c - 0.42]], 0.04, 0.011, 3); });
};
pieces.be10low = all(ground(L10, 4.2, [shop(3.2, 4.6, 'restaurant', { hi: 3.3, m: 'sash#2a211c' }), { x: 6.9, w: 1.5, hi: 3.0, is: 'door', m: 'sash#3c2d24', leaves: 2, deep: 0.35 }, shop(10.4, 3.4, 'fashion', { enter: true, lo: 0.04 }), shop(14.8, 3.4, 'fashion'), { x: 18.0, w: 1.8, hi: 3.1, is: 'gate', m: 'sash#4d4237', leaves: 2, deep: 0.35 }, shop(21.0, 2.2, 'generic2'), shop(24.1, 2.2, 'generic2')], { wall: D10, foot: 0.4, footM: '#6f6d69' }), (p) => {
  p.box('#241f1c', 0.1, 5.9, 3.3, 4.12, 0, 0.1); p.box('#241f1c', 0.1, 0.85, 0, 3.3, 0, 0.06); p.box('#241f1c', 5.52, 5.95, 0, 3.3, 0, 0.06); p.detail(0.05, () => p.text('#c08a4a', 'CITY KELLER', 3.0, 3.55, 0.3, 0.1, 0.03, 6.4, true)); p.box('sash#b4433a', 12.4, 14.4, 3.45, 3.8, 0.02, 0.08); p.detail(0.05, () => p.text('sash#e8e2d8', 'MODE', 13.4, 3.52, 0.2, 0.08, 0.01, 6.4));
  for (const [z0, z1] of [[0.25, 2.25], [2.25, 0.25]]) p.on([1.5 + (z0 < z1 ? -0.04 : 0.04), z0], [1.5 + (z0 < z1 ? -0.04 : 0.04), z1], (q, w) => cityOval(q, w / 2)); p.limb('metal#3a3b3c', [1.5, 5.98, 0], [1.5, 5.98, 1.6], 0.025, 0.025, 6);
});
// Kramergasse 5: the back of the same house stands out from its neighbours; a blank bright side wall with signs, belts and hoods seen only along the street
const G5 = '#aeaba0', T5 = '#a8a598', K5 = place(1, 22.08, from(1.9, 8, 2.61)), S5 = place(0, 1.76, []), S6 = place(2, 1.61, []);
pieces.be5up = (p) => { swags(p, 22.08, K5.xs, G5, T5, T5); };
pieces.be5low = (p, at) => {
  ground(22.08, 4.2, [shop(3.0, 4.2, 'bar', { m: 'sash#1c1d1f', hi: 2.9 }), { x: 6.3, w: 1.3, hi: 2.9, is: 'door', m: 'sash#1f2022', leaves: 1, deep: 0.35 }, shop(9.8, 3.6, 'generic2'), { x: 13.4, w: 2.0, hi: 3.2, is: 'gate', m: 'sash#46413a', leaves: 2, deep: 0.35 }, shop(16.6, 2.6, 'generic2'), shop(20.0, 2.6, 'generic2')], { wall: '#8d8a83', foot: 0.4, footM: '#6f6d69' })(p, at);
  const mez = K5.xs.map((x): Win => ({ x, w: 1.35, lo: 5.3, hi: 7.4 })), bel = K5.xs.map((x): Win => ({ x, w: 1.15, lo: 9.35, hi: 11.7 })); p.wall(G5, 0, 22.08, 4.2, 12.2, [...mez, ...bel], 0, 0.25); for (const o of [...mez, ...bel]) p.casement(o, -0.2, 'sash#d0cfc8', 2, 2);
  p.courses(G5, 0, 22.08, 4.5, 12.0, 0, 0.045, 0.42, [...mez, ...bel].map((o) => ({ ...o, w: o.w + 0.3, hi: o.hi + 0.15, lo: o.lo - 0.12 })), 0, 0.05); for (const o of bel) swing(p, T5, CAP, o.x, o.hi + 0.2, 1.8, 0, 0.26, 'flat', 0.2); p.box(T5, 0, 22.08, 7.95, 8.25, 0, 0.3, true); p.box(CAP, 0, 22.08, 8.25, 8.29, 0, 0.33, true); p.box(T5, 0, 22.08, 4.15, 4.45, 0, 0.14, true);
  p.box('#1f2022', 0.5, 7.2, 3.0, 4.0, 0, 0.12); p.box('sash#27344f', 0.12, 0.42, 1.9, 4.6, 0.02, 0.42);
};
const SIDE = '#c6bfac', side5 = (long: number, signs: boolean): Draw => (p) => {
  p.wall(SIDE, 0, long, 0, 12.2, [], 0, 0.1); if (!signs) return;
  p.box('sash#d8d9d6', 0.12, long - 0.1, 4.75, 5.6, 0, 0.06); p.box('sash#253350', 0.12, long - 0.1, 3.5, 4.55, 0, 0.06); p.detail(0.04, () => { p.text('sash#a03448', 'Korean Gift Shop', long / 2, 4.85, 0.12, 0.06, 0.004, 5.8); for (let k = 0; k < 6; k++) p.box('sash#38406e', 0.45 + k * 0.17, 0.57 + k * 0.17, 5.12, 5.3, 0.06, 0.064); p.text('sash#dfe3ea', 'Blue', long / 2 - 0.15, 4.05, 0.28, 0.06, 0.005, 5.8, true); p.text('sash#dfe3ea', 'Velvet', long / 2 + 0.05, 3.68, 0.28, 0.06, 0.005, 5.8, true); });
};
pieces.be5a = side5(1.76, true); pieces.be5b = side5(1.61, false);
const N10: FrontPlan = {
  house: 'w107855195', photos: ['commons:Bauernmarkt 20.JPG', 'commons:Bauernmarkt 21.JPG', 'commons:Wien 01 Bauernmarkt a.jpg', 'commons:Wien 01 Kramergasse a.jpg'], shop: -1, open: true, bare: [23, 22, 21, 3, 2], top: 27.3, wall: Y10, trim: W10, sashes: 'sash#d9d8d0',
  lines: [{ edges: [23], at: [], rows: { 1: { at: [], wall: SIDE }, 2: { at: [], wall: SIDE }, 3: { at: [], wall: SIDE } } }, { edges: [22], at: K5.at, rows: { 1: { wall: G5, trim: T5 }, 2: { wall: G5, trim: T5 }, 3: { wall: G5, trim: T5 } } }, { edges: [21], at: [], rows: { 1: { at: [], wall: SIDE }, 2: { at: [], wall: SIDE }, 3: { at: [], wall: SIDE } } }, { edges: [3, 2], at: B10.at }],
  rows: [NONE, row10(0), row10(1), row10(2)],
  members: [{ is: 'cornice', line: 3, y: [25.9, 27.3], d: 0.95, under: 'corbels', step: 0.72, m: O10, roof: CAP }, { is: 'cornice', line: 1, y: [26.1, 27.3], d: 0.8, under: 'corbels', step: 0.72, m: T5, roof: CAP }, S5.put('be5a'), S6.put('be5b'), K5.put('be5up'), K5.put('be5low'), B10.put('be10up'), B10.put('be10low')] as FrontMember[],
};

// ---------------------------------------------------------------- 8: smooth plaster in broad slabs, five windows a storey; Kramergasse 3: rough grey plaster
const W8 = '#b5b0a3', G3 = '#a29e93', W3 = 'sash#d8d7d1', B8 = place(1, 18.7, from(1.95, 5, 3.7)), K3 = place(0, 15.54, from(1.75, 5, 3.0));
const LO8 = from(4.95, 6, 3.1);
const joints = (long: number, xs: number[]): Draw => (p) => p.detail(0.02, () => { for (const y of LO8) for (const v of [y - 0.62, y + 1.75]) p.flat('#918d81', 0, long, v, v + 0.018, 0.005); for (let k = 0; k <= xs.length; k++) { const x = k === 0 ? 0.35 : k === xs.length ? long - 0.35 : (xs[k - 1] + xs[k]) / 2; p.flat('#918d81', x, x + 0.018, 4.0, 22.9, 0.005); } });
/** low bars before the foot of a window */
const bars = (xs: number[]): Draw => (p) => p.detail(0.03, () => { for (const x of xs) for (const y of LO8) for (const u of [0.12, 0.27]) p.box('metal#7d7a70', x - 0.68, x + 0.68, y + u, y + u + 0.03, -0.06, -0.03); });
pieces.be8 = all(ground(18.7, 4.1, [{ x: 0.95, w: 1.2, hi: 2.75, is: 'door', m: 'sash#a83328', leaves: 1, deep: 0.3 }, shop(2.75, 1.5, 'generic2', { m: 'sash#d4d3cc' }), shop(5.2, 2.3, 'home', { m: 'sash#d4d3cc' }), shop(8.2, 2.3, 'home', { m: 'sash#d4d3cc', enter: true, lo: 0.04 }), shop(11.2, 2.3, 'home', { m: 'sash#d4d3cc' }), shop(14.3, 2.2, 'fashion', { m: 'sash#d4d3cc' }), shop(17.0, 2.4, 'fashion', { m: 'sash#d4d3cc', enter: true, lo: 0.04 })], { wall: W8 }), joints(18.7, B8.xs), bars(B8.xs), (p) => {
  p.box('#1d1e21', 15.3, 18.55, 2.85, 4.55, 0, 0.32); p.detail(0.06, () => { p.text('sash#e4e4e0', 'CHIARA', 16.95, 3.05, 0.55, 0.32, 0.01, 5.3); });
  // boxes with yellow-green bushes along the wall
  for (const x of [5.2, 7.0, 9.6, 11.8, 13.4]) { p.box('#4a4b4c', x - 0.4, x + 0.4, 0, 0.5, 0.25, 0.8); stamp(p, 'be bush', x, 0.5, 0.52, (q) => { q.curve(() => q.ball('#6f7a3c', [0, 0.28, 0], [0.42, 0.34, 0.3], 9)); q.detail(0.08, () => { for (let k = 0; k < 40; k++) { const a = k * 2.4, h = (k % 9) / 9; sprig(q, k % 3 ? '#8a9148' : '#6d7f42', Math.cos(a) * 0.34 * (1 - h * 0.5), 0.12 + h * 0.5, a, 0.22, 0.09, Math.sin(a) * 0.26, 0.06); } }); }); }
});
// from the left: roller shutter, passage, two office windows, the shoe shop under its pale hood
pieces.be3 = all(ground(15.54, 4.1, [{ x: 1.2, w: 1.7, hi: 2.95, is: 'gate', m: 'metal#85847d', leaves: 1, deep: 0.25 }, { x: 3.6, w: 2.1, hi: 2.95, is: 'door', m: 'sash#3a3835', leaves: 2, deep: 0.6 }, { x: 6.3, w: 1.5, lo: 1.0, hi: 2.6, is: 'window', m: 'sash#d6d5cf', deep: 0.25 }, { x: 8.7, w: 1.5, lo: 1.0, hi: 2.6, is: 'window', m: 'sash#d6d5cf', deep: 0.25 }, shop(11.1, 1.6, 'shoes', { hi: 2.5, enter: true, lo: 0.04 }), shop(13.7, 2.6, 'shoes', { hi: 2.5 })], { wall: G3 }), bars(K3.xs), (p) => { p.detail(0.03, () => { for (let k = 0; k < 20; k++) p.box('metal#6f6e68', 0.35, 2.05, 0.1 + k * 0.142, 0.13 + k * 0.142, -0.25, -0.23); }); p.box('#4b2a28', 12.3, 15.1, 3.25, 3.75, 0, 0.1); p.detail(0.04, () => p.text('sash#d8cfc0', 'CESARE PACIOTTI', 13.7, 3.41, 0.17, 0.1, 0.005, 6.2, true)); });
const N8: FrontPlan = {
  finish: joint([193.089, -384.619], [193.31, -384.65], 23, G3),
  house: 'w107855194', photos: ['commons:Wien 01 Bauernmarkt a.jpg', 'commons:Bauernmarkt 21.JPG', 'commons:Wien 01 Kramergasse a.jpg'], shop: -1, open: true, bare: [7, 1], top: 23.0, wall: W8, trim: '#a9a497', sashes: W3,
  lines: [{ edges: [7], at: K3.at, rows: Object.fromEntries(LO8.map((_, k) => [k + 1, { wall: G3, w: 1.45, trim: '#99958a' }])) }, { edges: [1], at: B8.at }],
  rows: [NONE, ...LO8.map((lo, k): FrontRow => ({ y: [k ? lo - 0.8 : 4.1, k === 5 ? 23.0 : lo + 2.3], w: 1.5, lo, hi: lo + 1.75, frame: 0.05, sill: true, head: 'none', sash: [2, 1] }))],
  members: [{ is: 'cornice', line: 1, y: [22.8, 23.0], d: 0.3, under: 'none', roof: 'metal#4f6f6c' }, { is: 'cornice', line: 0, y: [22.8, 23.0], d: 0.25, under: 'none', roof: CAP }, B8.put('be8'), K3.put('be3'), { is: 'awning', line: 0, over: [K3.on(12.3), K3.on(15.1)], y: 3.2, awning: { d: 1.1, drop: 0.7, m: '#b7ab90' } }] as unknown as FrontMember[],
};
export const fronts: FrontPlan[] = [N8, N10, N12];
