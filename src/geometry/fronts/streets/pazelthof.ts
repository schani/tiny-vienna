import type { FrontPlan, FrontRow, Pieces } from '../plan';
import type { Part, V3, Win } from '../../heroes/iconicKit';
import { festoon, mask, rosette } from '../../heroes/ringOrnament';
import { swing, tag } from './hoodKit';
import { all, bay, curl, type Draw, ground, type Hole, IRON, type Pt, sprig } from './laneKit';
import { NONE, from, place } from './lineKit';
import * as north from './judenplatzNine';
import * as west from './judenplatzOne';

export const pieces: Pieces = { ...west.pieces, ...north.pieces };
const CAP = 'metal#8b9296';

// ---------------------------------------------------------------- 7: Zur kleinen Dreifaltigkeit
const W7 = '#d6cdc3', T7 = '#bcc3c5', S7 = 'sash#d9dbd8', SHUT = 'metal#2b2c30', N = place(0, 17.67, [1.3, 4.05, 6.85, 9.6, 12.4, 15.2]), O = place(1, 9.69, [2.0, 4.95, 7.8]);
/** frames, plates and hoods round the windows of all storeys at one axis */
const axis7 = (p: Part, x: number): void => {
  // first floor: frame with a plate over it up to the belt
  p.box(T7, x - 0.75, x + 0.75, 8.05, 8.72, 0, 0.03); p.box(T7, x - 0.62, x + 0.62, 7.88, 8.05, 0, 0.05);
  // second: slab on two brackets, stepped apron below
  p.box(T7, x - 0.62, x + 0.62, 11.7, 12.3, 0, 0.03); swing(p, T7, CAP, x, 12.32, 1.62, 0, 0.3, 'flat', 0.24); for (const s of [-1, 1]) tag(p, T7, x + s * 0.55, 12.34, 0.2, 0.34, 0.13);
  p.box(T7, x - 0.6, x + 0.6, 9.12, 9.36, 0, 0.04);
  // third: slab without brackets, stepped shoulders
  p.box(T7, x - 0.62, x + 0.62, 15.4, 16.0, 0, 0.03); p.box(T7, x - 0.75, x + 0.75, 15.62, 15.86, 0, 0.045); swing(p, T7, CAP, x, 16.02, 1.62, 0, 0.26, 'flat', 0.2);
  p.box(T7, x - 0.7, x + 0.7, 12.98, 13.24, 0, 0.035); p.box(T7, x - 0.55, x + 0.55, 12.72, 12.98, 0, 0.035);
};
const LOW7 = { wall: '#d1c8b9', foot: 0.55, footM: '#a9a297', footD: 0.03 };
const arch7 = (x: number, door: boolean): Hole => ({ x, w: 1.12, lo: door ? undefined : 0.72, hi: 3.3, arch: true, is: 'shop', kind: 'restaurant', enter: door, m: S7, trim: 0.13, tm: '#cbbfa9', td: 0.04, deep: 0.3 });
/** leaf of sheet iron with a round head, turned back against the wall; globe lamp over it */
const leaf7 = (x: number): Draw => (p) => { p.box(SHUT, x - 0.6, x + 0.6, 0.1, 2.72, 0.03, 0.07); p.arc(SHUT, x, 2.72, 0, 0.6, 0.03, 0.07, 0, Math.PI, 14); for (const y of [0.5, 1.6, 2.6]) p.box('metal#3a3b40', x - 0.6, x + 0.6, y, y + 0.06, 0.07, 0.085); p.box('metal#3a3b40', x - 0.02, x + 0.02, 0.1, 3.2, 0.07, 0.08); };
const lamp7 = (x: number): Draw => (p) => { p.limb(IRON, [x, 3.42, 0], [x, 3.38, 0.24], 0.016, 0.014, 4); p.curve(() => p.ball('glow#f3ead2', [x, 3.24, 0.26], 0.13, 8)); };
/** rolled awning under the fascia with the name */
const fascia7 = (long: number, names: Array<[string, number, number, number]>): Draw => (p) => {
  p.box('#dcd6c8', 0.05, long, 3.8, 4.62, 0, 0.05); p.box('cloth#dedacd', 0.05, long - 0.1, 3.58, 3.8, 0.04, 0.26); p.box('cloth#cfcaba', 0.05, long - 0.1, 3.4, 3.6, 0.24, 0.255);
  for (const [s, x, y, h] of names) p.text('sash#2c2623', s, x, y, h, 0.05, 0.02, 6.0, true);
};
/** wall of the first floor up to the belt, with its windows; the corner is cut off for the niche between `lo` and `hi` */
const first7 = (long: number, xs: number[], cut: Pt): Draw => (p) => {
  const wins = xs.map((x): Win => ({ x, w: 0.98, lo: 5.75, hi: 7.88 })); p.wall(W7, cut[0], cut[1], 4.9, 6.42, wins, 0, 0.3); p.wall(W7, 0, long, 6.42, 8.85, wins, 0, 0.3);
  for (const w of wins) { p.casement(w, -0.16, S7, 2, 3); for (const s of [-1, 1]) p.box(T7, w.x + s * 0.56 - 0.07, w.x + s * 0.56 + 0.07, 5.62, 7.88, 0, 0.05); p.box(T7, w.x - 0.78, w.x + 0.78, 5.5, 5.62, 0, 0.12, true); }
};
/** the Trinity in the corner: Father and Son with the globe and the cross, the dove in its rays below them */
const trinity: Draw = (p) => { p.tri(W7, [17.25, 6.42, 0], [17.67, 6.42, -0.42], [17.67, 6.42, 0], 0.7); p.on([17.25, 0], [17.67, -0.42], (q, long) => {
  const x = long / 2, r = 0.24, B = '#c9c6c2', K = 'metal#b5863f', c = 5.98; q.wall(W7, 0, long, 4.9, 6.42, [{ x, w: 2 * r, lo: 5.12, hi: c + r, arch: true }], 0, 0.02);
  for (let k = 0; k < 8; k++) { const [a, b] = [(k / 8) * Math.PI, ((k + 1) / 8) * Math.PI], P = (t: number, y: number): V3 => [x - Math.cos(t) * r, y, -Math.sin(t) * 0.3]; q.quad(B, P(a, 5.12), P(b, 5.12), P(b, c), P(a, c), 0.86); for (let j = 0; j < 4; j++) { const [e, f] = [(j / 4) * Math.PI / 2, ((j + 1) / 4) * Math.PI / 2], D = (t: number, u: number): V3 => [x - Math.cos(t) * r * Math.cos(u), c + Math.sin(u) * r, -Math.sin(t) * 0.3 * Math.cos(u)]; q.quad(B, D(a, e), D(b, e), D(b, f), D(a, f), 0.8); } }
  q.flat(B, x - r, x + r, 5.1, 5.13, -0.01); q.quad(B, [x - r, 5.12, 0], [x + r, 5.12, 0], [x + r, 5.12, -0.3], [x - r, 5.12, -0.3]);
  const M = '#bdb9ae'; q.curve(() => { for (const s of [-1, 1]) { const u = x + s * 0.12; q.ball(M, [u, 5.88, -0.1], [0.045, 0.06, 0.05], 7); q.ball(M, [u, 5.72, -0.11], [0.08, 0.13, 0.08], 7); q.limb(M, [u, 5.62, -0.08], [u - s * 0.02, 5.56, 0.03], 0.06, 0.05, 6); q.limb(M, [u - s * 0.02, 5.56, 0.03], [u, 5.36, 0.02], 0.05, 0.045, 6); q.limb(M, [u - s * 0.05, 5.76, -0.05], [x + s * 0.03, 5.68, 0.03], 0.028, 0.022, 5); } q.ball(M, [x, 5.68, 0], [0.065, 0.065, 0.065], 8); for (const [a, b] of [[-0.12, 5.28], [0.1, 5.24], [0, 5.32], [-0.02, 5.2]]) q.ball('#c8c4ba', [x + a, b, -0.03], [0.12, 0.08, 0.08], 7); q.ball('metal#c6c8ca', [x, 5.42, 0.07], [0.035, 0.05, 0.03], 6); });
  q.limb(K, [x - 0.02, 5.7, -0.08], [x - 0.05, 6.08, -0.12], 0.014, 0.014, 4); q.limb(K, [x - 0.12, 5.97, -0.11], [x + 0.04, 5.99, -0.11], 0.014, 0.014, 4); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; q.limb(K, [x, 5.42, 0.05], [x + Math.cos(a) * 0.13, 5.42 + Math.sin(a) * 0.13, 0.05], 0.009, 0.003, 3); }
  for (const s of [-1, 1]) sprig(q, 'metal#c6c8ca', x, 5.43, s > 0 ? 0.25 : Math.PI - 0.25, 0.12, 0.05, 0.07, 0.02);
}); };
pieces.jpFront7 = all(ground(17.67, 4.9, N.xs.map((x, k) => arch7(x, k % 2 === 1)), LOW7), first7(17.67, N.xs, [0, 17.25]), trinity, fascia7(17.6, [['BEISL', 1.35, 4.02, 0.42], ['ZUM', 3.05, 4.05, 0.2], ['SCHERER', 5.3, 4.02, 0.42], ['RESTAURANT', 13.6, 4.02, 0.42]]), ...N.xs.map((x) => leaf7(x + 1.38)), ...N.xs.map((x) => lamp7(x - 0.55)), (p) => N.xs.forEach((x) => axis7(p, x)));
pieces.jpSide7 = all(ground(9.69, 4.9, O.xs.map((x, k) => arch7(x, k === 1)), LOW7), first7(9.69, O.xs, [0.42, 9.69]), (p) => { O.xs.forEach((x) => axis7(p, x)); p.box(T7, 0, 9.69, 4.0, 4.1, 0, 0.05, true); });
const J7: FrontPlan = {
  house: 'context-1672', photos: ['commons:Wien-Judenplatz.jpg', 'commons:Wienjudenplatz.jpg', 'commons:Wien 01 Judenplatz a.jpg', 'commons:Zur kleinen Dreifaltigkeit.jpg'], shop: -1, open: true, bare: [6, 7], top: 20.1, base: W7, wall: W7, trim: T7, sashes: S7,
  lines: [{ edges: [6], at: N.at }, { edges: [7], at: O.at }],
  rows: [
    NONE, { y: [8.85, 12.7], w: 0.98, lo: 9.62, hi: 11.55, frame: 0.13, head: 'none', sill: true, sash: [2, 3] }, { y: [12.7, 16.75], w: 0.96, lo: 13.5, hi: 15.27, frame: 0.13, head: 'none', sill: true, sash: [2, 3] },
    { y: [16.75, 20.1], w: 0.94, lo: 17.5, hi: 18.92, frame: 0.12, head: 'none', sill: true, sash: [2, 2] },
  ],
  members: [N.put('jpFront7'), O.put('jpSide7'), { is: 'belt', y: [4.62, 5.0], d: 0.16 }, { is: 'belt', y: [8.72, 8.98], d: 0.12 }, { is: 'belt', y: [16.62, 17.0], d: 0.14 }, { is: 'cornice', y: [19.35, 20.1], d: 0.5, under: 'none', roof: CAP }],
};

// ---------------------------------------------------------------- Pazelt-Hof
const W = '#d1cec5', T = '#d8d5cc', G = '#7b8085', SW = 'sash#d2d5d4', DARK = 'sash#33383b', LONG = 19.21;
const F = place(1, LONG, from(2.1, 7, 2.5)), P = place(0, 20.15, from(1.55, 8, 2.44)), D = place(2, 16.79, [1.35, 3.55, 5.85, 8.25, 10.7, 14.1]);
/** key and two scrolls over a window of the rusticated storey */
const scrolls = (p: Part, x: number, w = 1): void => { p.prism(T, [[x - 0.13, 11.62], [x + 0.13, 11.62], [x + 0.2, 12.2], [x - 0.2, 12.2]], 0, 0.15); p.detail(0.06, () => { for (const s of [-1, 1]) { curl(p, T, x + s * w * 0.62, 11.86, 0.17, -s, 0.03, 0.12); let [u, v] = [x + s * w * 0.6, 12.02]; for (const [a, b] of [[0.48, 12.1], [0.36, 12.06], [0.24, 11.95]]) { p.limb(T, [u, v, 0.08], [x + s * w * a, b, 0.08], 0.045, 0.045, 5); [u, v] = [x + s * w * a, b]; } p.limb(T, [x + s * w * 0.72, 11.74, 0.07], [x + s * w * 0.7, 11.4, 0.05], 0.05, 0.02, 5); } }); };
/** field under a window of the third storey: a thin frame, leaves hanging in its corners */
const field = (p: Part, x: number, w: number): void => { for (const s of [-1, 1]) { p.box(T, x + s * w - 0.03, x + s * w + 0.03, 16.62, 17.62, 0, 0.03); p.detail(0.05, () => { for (let k = 0; k < 3; k++) sprig(p, T, x + s * (w - 0.1), 17.5 - k * 0.26, -Math.PI / 2 - s * 0.4, 0.26, 0.12, 0, 0.05); curl(p, T, x + s * (w - 0.14), 16.72, 0.09, s, 0, 0.05); }); } p.box(T, x - w, x + w, 16.58, 16.64, 0, 0.03); p.detail(0.05, () => rosette(p, T, x, 16.66, 0.02, 0.1)); };
/** hood over a window of the second storey with a carved shield, balusters below its sill */
const crown = (p: Part, x: number, round: boolean): void => {
  swing(p, T, CAP, x, 16.42, 1.86, 0.72, 0.38, round ? 'round' : 'gable', 0.24); p.ball(T, [x, 16.72, 0.06], [0.27, 0.34, 0.09], 9); p.detail(0.05, () => { p.ball(T, [x, 16.74, 0.13], [0.13, 0.17, 0.07], 8); for (const s of [-1, 1]) { curl(p, T, x + s * 0.4, 16.58, 0.13, s, 0, 0.08); sprig(p, T, x + s * 0.32, 16.82, s > 0 ? 0.6 : Math.PI - 0.6, 0.28, 0.13, 0.02, 0.05); sprig(p, T, x + s * 0.5, 16.5, s > 0 ? -0.2 : Math.PI + 0.2, 0.26, 0.11, 0.02, 0.05); } });
  for (const s of [-1, 1]) { p.box(T, x + s * 0.78 - 0.08, x + s * 0.78 + 0.08, 15.7, 16.44, 0, 0.13); p.curve(() => p.ball(T, [x + s * 0.78, 15.64, 0.07], [0.09, 0.12, 0.07], 6)); }
  rail(p, x, 1.25);
};
const rail = (p: Part, x: number, w: number): void => { p.flat(W, x - w / 2, x + w / 2, 12.95, 13.6, 0.01, 0.7); p.box(T, x - w / 2 - 0.12, x + w / 2 + 0.12, 13.56, 13.72, 0, 0.26, true); p.box(T, x - w / 2 - 0.08, x + w / 2 + 0.08, 12.82, 12.95, 0, 0.22, true); const n = Math.round(w / 0.2); for (let k = 0; k < n; k++) p.baluster(T, x - w / 2 + (k + 0.5) * (w / n), 0.12, 12.95, 13.56, 0.055); };
/** leaves, flowers and a drop on a pier under the upper cornice */
const drop = (p: Part, x: number): void => { p.box(T, x - 0.28, x + 0.28, 24.95, 25.3, 0, 0.12); p.detail(0.05, () => { for (let k = 0; k < 3; k++) sprig(p, T, x + (k - 1) * 0.16, 25.0 - Math.abs(k - 1) * 0.04, -Math.PI / 2 + (k - 1) * 0.35, 0.62 - Math.abs(k - 1) * 0.22, 0.15, 0.02, 0.07); for (const s of [-1, 1]) curl(p, T, x + s * 0.22, 24.92, 0.12, s, 0.02, 0.11); rosette(p, T, x, 24.98, 0.12, 0.12); }); };
/** what the upper storeys of all three fronts share: `crowns`: axes under a hood; `skip`: axes with something else */
const upper = (xs: number[], piers: number[], crowns: number[], skip: number[] = []): Draw => (p) => {
  xs.forEach((x, k) => { if (skip.includes(k)) return; scrolls(p, x); if (crowns.includes(k)) crown(p, x, k === 3); else { field(p, x, 0.58); festoon(p, T, x - 0.4, x + 0.4, 13.35, 0.03, 0.12, 0.04); p.box(T, x - 0.64, x + 0.64, 13.48, 13.6, 0, 0.12, true); } });
  for (const x of piers) { capital(p, x); drop(p, x); }
};
/** capital of long leaves and a flower on a flat pilaster */
const capital = (p: Part, x: number): void => { p.box(T, x - 0.33, x + 0.33, 12.95, 20.1, 0, 0.07); p.box(T, x - 0.42, x + 0.42, 12.6, 12.95, 0, 0.12, true); p.box(T, x - 0.36, x + 0.36, 20.02, 20.12, 0, 0.11, true); p.box(T, x - 0.44, x + 0.44, 20.82, 20.95, 0, 0.24, true); p.box(T, x - 0.3, x + 0.3, 20.1, 20.82, 0, 0.09); p.detail(0.05, () => { for (let k = 0; k < 5; k++) { const t = (k - 2) / 2; sprig(p, T, x + t * 0.24, 20.12, Math.PI / 2 - t * 0.35, 0.44, 0.2, 0.08, 0.1); } for (const s of [-1, 1]) curl(p, T, x + s * 0.32, 20.66, 0.15, -s, 0.06, 0.2); rosette(p, T, x, 20.62, 0.12, 0.15); }); };
const between = (xs: number[]): number[] => xs.slice(1).map((x, k) => (x + xs[k]) / 2);
/** courses of the two lowest storeys with a pointed block here and there */
const block = (p: Part, x: number, w: number, y: number, h = 0.36): void => { const [a, b, c, e, z] = [x - w / 2, x + w / 2, y, y + h, 0.05], i = h * 0.36; const q: V3[] = [[a, c, z], [b, c, z], [b, e, z], [a, e, z]], r: V3[] = [[a + i, c + i, z + 0.06], [b - i, c + i, z + 0.06], [b - i, e - i, z + 0.06], [a + i, e - i, z + 0.06]]; for (let k = 0; k < 4; k++) p.quad(T, q[k], q[(k + 1) % 4], r[(k + 1) % 4], r[k]); p.quad(T, r[0], r[1], r[2], r[3]); };
const RUST = { wall: W, h: 0.43, d: 0.05, gap: 0.05, foot: 1.5, footM: G, footD: 0.09 };
const mezz = (x: number, w: number, parts = 2): Hole => ({ x, w, lo: 5.3, hi: 7.2, is: 'window', m: SW, sash: [parts, 1], deep: 0.3 });
/** iron bar before a low window */
const bar = (p: Part, x: number, w: number): void => p.limb('metal#b9bcbc', [x - w / 2, 5.75, -0.05], [x + w / 2, 5.75, -0.05], 0.018, 0.018, 4);

const COLS = [5.96, 8.28, 10.92, 13.24], MID = 9.6;
/** the balcony: its front swells out between the outer columns */
const bow = (grow = 0): Pt[] => { const n = 16, h = 4.42 + grow, e: Pt[] = Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1; return [MID + t * h, 0.98 + grow + 0.62 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(t) * 1.15)))]; }); return [[MID - h, 0], ...e, [MID + h, 0]]; };
const balcony: Draw = (p) => {
  const path = bow();
  p.run(path, [[-0.2, 7.86], [-0.06, 7.9], [0, 8.0], [0.1, 8.06], [0.14, 8.2], [0, 8.26]], T); for (const [y, l] of [[7.88, 0.6], [8.26, 1]]) for (let i = 1; i + 2 < path.length; i++) p.quad(y < 8 ? W : '#b3b1aa', ...((y < 8 ? [[path[i][0], y, 0], [path[i + 1][0], y, 0], [path[i + 1][0], y, path[i + 1][1] - 0.18], [path[i][0], y, path[i][1] - 0.18]] : [[path[i][0], y, path[i][1]], [path[i + 1][0], y, path[i + 1][1]], [path[i + 1][0], y, 0], [path[i][0], y, 0]]) as [V3, V3, V3, V3]), l);
  // parapet of pierced stone
  p.run(path, [[-0.2, 8.26], [-0.02, 8.26], [-0.02, 8.42], [-0.2, 8.42]], T); p.run(path, [[-0.22, 9.16], [0.02, 9.16], [0.04, 9.3], [-0.24, 9.3], [-0.22, 9.16]], T);
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, long) => { if (i === 0 || i === path.length - 2 || (i - 1) % 4 === 0) q.box(T, 0, 0.16, 8.4, 9.18, -0.2, 0.02); if (i === path.length - 3) q.box(T, long - 0.16, long, 8.4, 9.18, -0.2, 0.02); const n = Math.max(1, Math.round(long / 0.5)), c = long / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * c; for (const [y, s] of [[8.62, 1], [8.96, -1]]) { q.arc(T, x, y, 0.1, 0.17, -0.14, -0.04, s > 0 ? 0.3 : Math.PI + 0.3, (s > 0 ? 0.3 : Math.PI + 0.3) + 5, 9); q.box(T, x - c / 2, x - 0.15, y - 0.03, y + 0.03, -0.13, -0.05, true); q.box(T, x + 0.15, x + c / 2, y - 0.03, y + 0.03, -0.13, -0.05, true); } q.curve(() => q.ball(T, [x, 8.79, -0.09], [0.07, 0.07, 0.05], 6)); } });
  // thin rail of iron on it
  const top = bow(-0.1); for (let i = 1; i + 2 < top.length; i++) p.limb(IRON, [top[i][0], 9.44, top[i][1]], [top[i + 1][0], 9.44, top[i + 1][1]], 0.016, 0.016, 4); for (let i = 1; i < top.length - 1; i += 4) p.limb(IRON, [top[i][0], 9.28, top[i][1]], [top[i][0], 9.44, top[i][1]], 0.013, 0.013, 4);
  for (const x of COLS) {
    p.box(G, x - 0.5, x + 0.5, 0, 1.42, -0.05, 0.8); p.box('#878c90', x - 0.53, x + 0.53, 1.42, 1.5, -0.05, 0.83, true);
    p.lathe(W, [[0.46, 1.5], [0.46, 1.6], [0.42, 1.66], [0.44, 1.72], [0.39, 1.8], [0.39, 3.4], [0.36, 5.2], [0.325, 6.78], [0.37, 6.8], [0.37, 6.86], [0.33, 6.88], [0.33, 6.98], [0.44, 7.1], [0.44, 7.14]], x, 0.37, 18); p.box(T, x - 0.46, x + 0.46, 7.14, 7.26, -0.05, 0.84, true); p.box(W, x - 0.36, x + 0.36, 7.26, 7.86, -0.05, 0.72);
    // bracket that rolls out under the slab
    const z = 1.0 + 0.5 * (0.5 + 0.5 * Math.cos((Math.PI * (x - MID)) / 4.42)); p.box(T, x - 0.25, x + 0.25, 7.66, 7.88, 0.7, z - 0.16); p.curve(() => { p.limb(T, [x - 0.24, 7.62, z - 0.3], [x + 0.24, 7.62, z - 0.3], 0.2, 0.2, 12); p.limb(T, [x - 0.2, 7.36, 0.8], [x + 0.2, 7.36, 0.8], 0.12, 0.12, 10); p.limb(T, [x, 7.44, 0.82], [x, 7.6, z - 0.36], 0.16, 0.17, 6); }); p.detail(0.05, () => { for (const s of [-1, 1]) p.curve(() => p.ball(T, [x + s * 0.25, 7.62, z - 0.3], [0.03, 0.09, 0.09], 6)); for (let k = 0; k < 3; k++) sprig(p, T, x + (k - 1) * 0.12, 7.2, -Math.PI / 2, 0.24, 0.12, 0.84, 0.03); });
  }
};
const wide = (x: number): Hole[] => [{ x, w: 2.9, lo: 0.5, hi: 3.55, is: 'shop', kind: 'generic2', m: DARK, trim: 0.14, tm: T, td: 0.04, deep: 0.35 }, mezz(x, 2.9, 3)];
pieces.jpPazelt = all(ground(LONG, 8.05, [...wide(3.65), ...wide(LONG - 3.65),
  { x: 7.1, w: 1.35, hi: 3.7, is: 'shop', kind: 'generic2', enter: true, m: DARK, deep: 0.35 }, { x: MID, w: 1.65, hi: 4.05, is: 'gate', m: 'sash#2e2a27', fan: 2.9, deep: 0.75 }, { x: 12.1, w: 1.35, hi: 3.7, is: 'shop', kind: 'generic2', enter: true, m: DARK, deep: 0.35 }, mezz(7.1, 1.3), mezz(MID, 1.5), mezz(12.1, 1.3),
], RUST), upper(F.xs, [...between(F.xs), 0.6, LONG - 0.6], [1, 3, 5]), balcony, (p) => {
  for (const x of [3.65, LONG - 3.65]) { bar(p, x, 2.9); p.box(T, x - 1.75, x + 1.75, 3.95, 4.1, 0, 0.12, true); } for (const x of [7.1, MID, 12.1]) bar(p, x, 1.3);
  for (const x of [1.05, LONG - 1.05]) for (const y of [5.4, 6.25, 6.7]) block(p, x, 1.5, y, 0.38);
  mask(p, T, MID, 4.62, 0.04, 0.72, true); p.detail(0.05, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) sprig(p, T, MID + s * 0.24, 4.7 - k * 0.12, s > 0 ? 0.5 - k * 0.5 : Math.PI - 0.5 + k * 0.5, 0.34, 0.14, 0.02, 0.06); }); for (const s of [-1, 1]) { p.box('#e6e3da', MID + s * 0.78 - 0.13, MID + s * 0.78 + 0.13, 4.52, 4.74, 0, 0.03); p.text('sash#8c2f2a', s < 0 ? '5' : '5', MID + s * 0.78, 4.56, 0.14, 0.03, 0.003); }
  p.text('#aaa69b', 'PAZELT-HOF', MID, 21.0, 0.42, 0.01, 0.05, 8.4, true); p.box('#6c7674', 0.35, 1.55, 1.9, 3.3, 0.05, 0.09); p.box('#dfe0dc', LONG - 1.5, LONG - 0.4, 1.9, 3.2, 0.05, 0.075);
});
pieces.jpParis = all(ground(20.15, 8.05, P.xs.flatMap((x, k): Hole[] => [k === 5 ? { x, w: 1.2, hi: 3.5, is: 'door', m: DARK, fan: 2.6, deep: 0.35 } : { x, w: 1.2, lo: 0.75, hi: 3.7, is: 'shop', kind: 'generic2', m: DARK, deep: 0.35 }, mezz(x, 1.05)]), RUST), upper(P.xs, [...between(P.xs), 0.4, 19.72], []), (p) => { p.box(T, 0, 20.15, 4.35, 4.55, 0, 0.14, true); for (const x of between(P.xs)) for (const y of [5.4, 6.25, 6.7]) block(p, x, 1.2, y, 0.38); });

/** portal: round field with rays over the door, mask in the key, hood that rolls over it */
const portal: Draw = (p, { x0: x }) => {
  const A = Math.PI, R = 1.02; p.arc(T, x, 3.0, 0.86, R, 0, 0.12, 0, A, 18); p.arc(T, x, 3.0, R, 1.12, 0, 0.07, 0, A, 18); for (let k = 0; k < 14; k++) { const [a, b] = [(k / 14) * A, ((k + 1) / 14) * A]; p.tri(W, [x, 3.0, -0.12], [x + Math.cos(a) * 0.88, 3.0 + Math.sin(a) * 0.88, -0.12], [x + Math.cos(b) * 0.88, 3.0 + Math.sin(b) * 0.88, -0.12]); p.detail(0.04, () => p.limb(T, [x + Math.cos(a + 0.11) * 0.22, 3.02 + Math.sin(a + 0.11) * 0.22, -0.11], [x + Math.cos(a + 0.11) * 0.78, 3.02 + Math.sin(a + 0.11) * 0.78, -0.1], 0.012, 0.045, 4)); }
  p.box(T, x - 1.2, x + 1.2, 2.86, 3.02, -0.14, 0.16, true); for (const s of [-1, 1]) { p.box(T, x + s * 1.0 - 0.15, x + s * 1.0 + 0.15, 1.5, 2.88, 0, 0.1); p.detail(0.05, () => { rosette(p, T, x + s * 1.0, 2.72, 0.1, 0.12); for (let k = 0; k < 4; k++) sprig(p, T, x + s * 1.0, 2.6 - k * 0.2, -A / 2 + (k % 2 ? 0.4 : -0.4), 0.26, 0.13, 0.1, 0.05); }); }
  p.prism(T, [[x - 0.28, 3.72], [x + 0.28, 3.72], [x + 0.36, 4.75], [x - 0.36, 4.75]], 0, 0.2); mask(p, T, x, 4.3, 0.22, 0.72); swing(p, T, CAP, x, 4.42, 2.7, 0.62, 0.42, 'round', 0.26); for (const s of [-1, 1]) curl(p, T, x + s * 1.2, 4.3, 0.12, s, 0, 0.1);
};
pieces.jpDraht = all(ground(16.79, 8.05, [...D.xs.slice(0, 4).map((x): Hole => ({ x, w: 1.15, lo: 0.55, hi: 3.65, is: 'shop', kind: 'generic2', m: 'sash#6f7f7e', deep: 0.4 })), { x: 10.7, w: 1.05, hi: 3.4, is: 'door', m: 'sash#4a5654', fan: 2.6, deep: 0.35 }, { x: 14.1, w: 1.7, hi: 2.88, is: 'gate', m: 'sash#2e2a27', deep: 0.55 }, ...D.xs.slice(0, 5).map((x) => mezz(x, 1.05)), mezz(13.5, 0.78, 1), mezz(14.7, 0.78, 1)], { ...RUST, footM: '#8b9594' }), upper(D.xs, [2.45, ...between(D.xs).slice(1, 4), 12.25, 16.25], [], [0, 1, 5]), (p, at) => {
  portal(p, { ...at, x0: 14.1 }); p.box(T, 0, 12.2, 4.35, 4.58, 0, 0.14, true); for (const x of [2.45, 4.7, 7.05, 9.48, 12.25, 15.95]) for (const y of [5.4, 6.25, 6.7]) block(p, x, 1.05, y, 0.38); D.xs.slice(0, 5).forEach((x) => bar(p, x, 1.05));
  // carved post between the pair of low windows, scrolls over the pair above
  p.box(T, 13.93, 14.27, 5.2, 7.3, 0, 0.08); p.detail(0.05, () => { for (let k = 0; k < 6; k++) sprig(p, T, 14.1, 7.0 - k * 0.26, -Math.PI / 2 + (k % 2 ? 0.45 : -0.45), 0.3, 0.16, 0.08, 0.05); rosette(p, T, 14.1, 7.08, 0.09, 0.13); });
  scrolls(p, 14.1, 1.7); scrolls(p, 3.55);
  // blind field with trophies on the second axis
  p.box(T, 3.0, 4.1, 13.3, 16.2, 0, 0.03); p.box(W, 3.1, 4.0, 13.4, 16.1, 0.03, 0.036); p.detail(0.06, () => { for (const [y, s] of [[15.4, 1], [14.0, 0.8]]) { p.ball(T, [3.55, y, 0.08], [0.2 * s, 0.26 * s, 0.09], 8); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + 0.3; sprig(p, T, 3.55 + Math.cos(a) * 0.14, y + Math.sin(a) * 0.18, a, 0.34 * s, 0.14, 0.04, 0.06); } for (const e of [-1, 1]) curl(p, T, 3.55 + e * 0.27, y - 0.32, 0.11, e, 0.03, 0.1); } for (let k = 0; k < 3; k++) p.limb(T, [3.35 + k * 0.05, 14.45, 0.07], [3.75 - k * 0.05, 15.05, 0.07], 0.03, 0.02, 4); });
  field(p, 3.55, 0.58); festoon(p, T, 3.15, 3.95, 13.05, 0.03, 0.12, 0.04);
  // wide axis: balusters, field, a mask in a ring of leaves in the frieze
  rail(p, 14.1, 2.1); field(p, 14.1, 1.0); mask(p, T, 14.1, 20.78, 0.05, 0.6); p.detail(0.05, () => { for (let k = 0; k < 10; k++) { const a = Math.PI * (k / 9); sprig(p, T, 14.1 + Math.cos(a) * 0.3, 20.78 + Math.sin(a) * 0.3, a, 0.28, 0.13, 0.02, 0.06); } });
  // oriel by the corner with a small balcony on its roof
  bay({ w: 2.35, face: 1.35, d: 0.82, rows: [[8.25, 12.45], [12.45, 16.75]], wins: [[9.35, 11.7], [13.75, 16.05]], front: 1.0, side: 0.36, wall: W, trim: T, sash: SW, foot: 1.35, cap: 0.3, roof: CAP, ledge: 0.16, panels: T, grid: [2, 2] })(p, { ...at, x0: 1.35 });
  p.add(((q) => { swing(q, T, CAP, 0, 16.5, 1.5, 0.5, 0.16, 'round', 0.18); mask(q, T, 0, 16.62, 0.03, 0.5); return q; })(new (p.constructor as new () => Part)()), 1.35, 0, 0.84); p.box(T, 0.62, 2.08, 17.0, 17.12, 0, 0.6, true); p.balustrade(T, 0.66, 2.04, 17.12, 0.62, 0.46, 0.2, 0.18); for (const x of [0.62, 2.08]) { p.box(T, x - 0.09, x + 0.09, 17.1, 17.8, 0.36, 0.56); p.box(T, x - 0.06, x + 0.06, 17.66, 17.76, 0, 0.4); }
});
const two = (w: number, hi: number, lo: number): Partial<FrontRow> => ({ w, lo, hi });
const PAZELT: FrontPlan = {
  house: 'context-867', photos: ['commons:Wien08 037 (3156461949).jpg', 'commons:Wien - Judenplatz (1).jpg', 'commons:Drahtgasse 06.JPG', 'commons:Wien-Innenstadt Blick von der Parisergasse zum Haus Judenplatz 10.JPG'], shop: -1, open: true, bare: [0, 13, ...from(14, 19, 1)], top: 26, base: W, wall: W, trim: T, sashes: SW,
  lines: [
    { edges: [13], at: P.at }, { edges: from(14, 19, 1), at: F.at },
    { edges: [0], at: D.at, rows: { 1: { bays: { 0: null, 5: { w: 2.0, parts: 2, post: 0.55, sash: [1, 2] } } }, 2: { bays: { 0: null, 1: null, 5: two(1.75, 16.2, 13.75) } }, 3: { bays: { 0: { lo: 18.0 }, 5: two(1.75, 20.3, 17.9) } }, 4: { bays: { 5: two(1.5, 24.5, 22.45) } } } },
  ],
  rows: [
    NONE, { y: [8.05, 12.4], w: 0.98, lo: 9.2, hi: 11.55, frame: 0, head: 'none', sill: false, sash: [2, 2], face: 'joints', course: 0.43, deep: 0.05 },
    { y: [12.4, 17.4], w: 0.95, lo: 13.72, hi: 16.1, frame: 0.1, head: 'none', sill: false, sash: [2, 2] }, { y: [17.4, 22], w: 0.95, lo: 17.9, hi: 20.3, frame: 0.1, head: 'none', sill: true, sash: [2, 2] }, { y: [22, 26], w: 0.95, lo: 22.45, hi: 24.5, frame: 0.08, head: 'none', sill: true, sash: [2, 2] },
  ],
  members: [
    P.put('jpParis'), F.put('jpPazelt'), D.put('jpDraht'), { is: 'belt', y: [7.72, 8.1], d: 0.24 }, { is: 'belt', y: [9.04, 9.18], d: 0.1 }, { is: 'belt', y: [12.22, 12.62], d: 0.34 },
    { is: 'cornice', y: [21.5, 22.1], d: 0.55, under: 'blocks', step: 0.55, roof: CAP }, { is: 'cornice', y: [25.2, 26], d: 0.75, under: 'corbels', step: 1.22, roof: CAP },
  ],
};

export const fronts: FrontPlan[] = [J7, PAZELT, ...west.fronts, ...north.fronts];
