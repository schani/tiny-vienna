import type { FrontPlan, FrontRow, Pieces } from '../plan';
import type { Part, V3 } from '../../heroes/iconicKit';
import { festoon, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { blackletter } from './blackletter';
import { basket, swing } from './hoodKit';
import { all, curl, type Draw, ground, type Hole, IRON, type Pt, sprig } from './laneKit';
import { NONE, place } from './lineKit';

/** Drahtgasse 2: a house of about 1890 with two balconies and a bay in the middle, and the wine tavern in its pavilion before it. */
export const pieces: Pieces = {};
const W = '#d5d3ca', T = '#cecbc0', D = '#bdb9ac', WOOD = 'sash#46291f', SLATE = 'metal#454b55';
const L = place(0, 7.8, [1.4, 5.45]), R = place(2, 14.78, [1.45, 3.4, 5.35, 9.15, 13.35]);

/** long bracket: a scroll above, a grooved shaft that runs out in a drop; `y` is its head */
const console2: Draw = (p, { x0: x, y }) => {
  p.box(T, x - 0.17, x + 0.17, y - 0.5, y, 0, 0.75); p.box(T, x - 0.2, x + 0.2, y - 0.08, y + 0.02, 0, 0.95, true);
  p.curve(() => { p.limb(T, [x - 0.18, y - 0.34, 0.72], [x + 0.18, y - 0.34, 0.72], 0.2, 0.2, 12); for (let k = 0; k < 5; k++) { const [a, b] = [k / 5, (k + 1) / 5], z = (t: number) => 0.62 * (1 - t) ** 1.8 + 0.14, v = (t: number) => y - 0.45 - t * 1.25; p.quad(T, [x - 0.15, v(b), z(b)], [x + 0.15, v(b), z(b)], [x + 0.15, v(a), z(a)], [x - 0.15, v(a), z(a)]); for (const s of [-1, 1]) { const q: V3[] = [[x + s * 0.15, v(b), 0], [x + s * 0.15, v(b), z(b)], [x + s * 0.15, v(a), z(a)], [x + s * 0.15, v(a), 0]]; if (s > 0) p.quad(T, q[1], q[0], q[3], q[2], 0.85); else p.quad(T, q[0], q[1], q[2], q[3], 0.85); } } });
  p.detail(0.05, () => { for (const s of [-1, 0, 1]) p.limb(D, [x + s * 0.09, y - 0.85, 0.42], [x + s * 0.09, y - 1.62, 0.17], 0.025, 0.02, 4); for (const s of [-1, 1]) curl(p, T, x + s * 0.02, y - 0.34, 0.15, s, 0.7, 0.72); });
  p.curve(() => p.ball(T, [x, y - 1.82, 0.1], [0.13, 0.13, 0.1], 7));
};
/** hood on two brackets with a field between them, over a pair of windows: `y` is the foot of the field */
const cap = (w: number, h: number, kind: 'flat' | 'gable' | 'round', carve = true): Draw => (p, { x0: x, y }) => {
  for (const s of [-1, 1]) { const u = x + s * (w / 2 - 0.14); p.box(T, u - 0.12, u + 0.12, y - 1.0, y + h, 0, 0.07); p.box(T, u - 0.12, u + 0.12, y + h - 0.42, y + h, 0, 0.24, true); p.curve(() => p.limb(T, [u - 0.11, y + h - 0.3, 0.2], [u + 0.11, y + h - 0.3, 0.2], 0.08, 0.08, 7)); p.curve(() => p.ball(T, [u, y - 1.04, 0.05], [0.09, 0.1, 0.06], 6)); }
  if (carve) p.detail(0.05, () => { for (const s of [-1, 1]) { curl(p, T, x + s * w * 0.12, y + h * 0.45, h * 0.24, s, 0, 0.05); for (let k = 0; k < 3; k++) sprig(p, T, x + s * w * (0.16 + k * 0.07), y + h * 0.45, s > 0 ? 0.5 - k * 0.5 : Math.PI - 0.5 + k * 0.5, 0.24, 0.1, 0, 0.04); } rosette(p, T, x, y + h * 0.5, 0.02, h * 0.24); });
  swing(p, T, 'metal#8b8f90', x, y + h, w + 0.26, kind === 'flat' ? 0 : 0.5, 0.34, kind, 0.24);
  if (kind !== 'flat') p.box(T, x - w / 2 - 0.1, x + w / 2 + 0.1, y + h - 0.04, y + h + 0.1, 0, 0.26, true);
};
/** flutes like a triglyph in the frieze, between them small panels */
const trig = (w: number): Draw => (p, { x0: x, y }) => { for (let k = 0; k < 5; k++) { const u = x + (k - 2) * w * 0.22; p.box(T, u - 0.13, u + 0.13, y, y + 0.36, 0, 0.1); p.detail(0.03, () => { for (const s of [-1, 0, 1]) p.box(D, u + s * 0.08 - 0.018, u + s * 0.08 + 0.018, y + 0.04, y + 0.3, 0.1, 0.106); }); } p.box(T, x - w * 0.56, x + w * 0.56, y + 0.36, y + 0.46, 0, 0.18, true); p.box(T, x - w * 0.6, x + w * 0.6, y + 0.46, y + 0.6, 0, 0.32, true); };
/** post between the two windows of a pair on all storeys */
const mid = (p: Part, x: number): void => { for (const [a, b] of [[7.75, 10.0], [12.0, 14.4], [16.05, 18.05]]) { p.box(T, x - 0.17, x + 0.17, a, b, -0.24, 0.05); p.box(T, x - 0.2, x + 0.2, b - 0.2, b, -0.2, 0.09, true); } };
/** apron with a mask between scrolls */
const relief = (w: number, h: number): Draw => (p, { x0: x, y }) => { p.box(T, x - w / 2, x + w / 2, y, y + h, 0, 0.04, true); p.detail(0.05, () => { p.ball(T, [x, y + h * 0.5, 0.07], [h * 0.28, h * 0.36, 0.07], 8); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { curl(p, T, x + s * (h * 0.55 + k * w * 0.14), y + h * (0.45 + 0.1 * (k % 2)), h * 0.24, k % 2 ? s : -s, 0.03, 0.09); sprig(p, T, x + s * (h * 0.7 + k * w * 0.14), y + h * 0.5, k % 2 ? 0.9 : -0.9, h * 0.35, h * 0.16, 0.04, 0.04); } }); };
/** strip of ornament that hangs down a pilaster of the top storey */
const drop: Draw = (p, { x0: x, y }) => { p.box(T, x - 0.2, x + 0.2, 20.42, y, 0, 0.1); p.curve(() => p.ball(T, [x, y - 0.22, 0.14], [0.13, 0.17, 0.1], 7)); p.detail(0.05, () => { for (const s of [-1, 1]) p.limb(T, [x + s * 0.1, y - 0.12, 0.14], [x + s * 0.2, y - 0.02, 0.13], 0.03, 0.015, 4); for (let k = 0; k < 3; k++) { p.ball(T, [x, y - 0.55 - k * 0.3, 0.12], [0.09 - k * 0.012, 0.11, 0.05], 6); for (const s of [-1, 1]) sprig(p, T, x, y - 0.48 - k * 0.3, -Math.PI / 2 + s * 0.8, 0.2, 0.09, 0.1, 0.04); } }); };

const RUST = { wall: W, h: 0.42, d: 0.045, gap: 0.05, len: 0, foot: 1.25, footM: '#b9a98f', footD: 0.05 };
const upper = (x: number, w: number): Hole => ({ x, w, lo: 4.18, hi: 5.72, rise: 0.12, is: 'window', m: WOOD, sash: [w > 2 ? 4 : w > 1.4 ? 2 : 1, 1], trim: 0.14, tm: T, td: 0.05 });
const board: Draw = (p, { x0: x }) => {
  // sign and awning of the bakery, mask in the keystone over the wide window
  p.box('sash#c5bfb2', x - 1.4, x + 1.4, 3.02, 3.98, 0, 0.08); p.detail(0.02, () => { p.text('sash#1c1a19', 'simply raw', x - 0.05, 3.42, 0.34, 0.08, 0.008, 5.6, true); p.text('sash#1c1a19', 'bakery', x + 0.6, 3.16, 0.14, 0.08, 0.006, 5.6, true); });
  p.quad('cloth#cfcabd', [x - 1.45, 2.55, 0.95], [x + 1.45, 2.55, 0.95], [x + 1.4, 3.0, 0.06], [x - 1.4, 3.0, 0.06]); p.box('cloth#cfcabd', x - 1.45, x + 1.45, 2.4, 2.56, 0.93, 0.95);
};
const crown: Draw = (p, { x0: x }) => { for (let k = 0; k < 7; k++) { const t = (k - 3) / 3; if (k === 3) continue; p.prism(T, [[x + t * 1.3 - 0.17, 5.9], [x + t * 1.3 + 0.17, 5.9], [x + t * 1.62 + 0.2, 6.75], [x + t * 1.62 - 0.2, 6.75]], 0, 0.06); } p.prism(T, [[x - 0.2, 5.86], [x + 0.2, 5.86], [x + 0.28, 6.85], [x - 0.28, 6.85]], 0, 0.14); mask(p, T, x, 6.36, 0.14, 0.5); };
pieces.dtLeft = all(ground(7.8, 6.95, [
  { x: 1.4, w: 1.0, hi: 2.95, arch: true, is: 'shop', kind: 'generic', enter: true, m: WOOD, trim: 0.16, tm: T, key: true }, { x: L.xs[1], w: 2.75, hi: 3.0, is: 'shop', kind: 'food', enter: true, m: 'sash#2a2523', deep: 0.35 }, upper(1.4, 0.95), upper(L.xs[1], 2.75),
], RUST), (p, at) => {
  mid(p, L.xs[1]); for (const x of L.xs) crown(p, { ...at, x0: x }); board(p, { ...at, x0: L.xs[1] }); p.box('sash#8e2a26', 0.88, 1.92, 2.3, 2.62, 0, 0.12); p.text('sash#e3ddd0', 'AGORA', 1.4, 2.38, 0.16, 0.12, 0.005);
  p.box(T, 2.78, 3.02, 0, 23, 0, 0.04); cap(1.75, 0.5, 'gable', false)(p, { ...at, x0: 1.4, y: 14.5 }); cap(1.7, 0.5, 'round')(p, { ...at, x0: 1.4, y: 18.15 }); cap(2.85, 0.6, 'flat', false)(p, { ...at, x0: L.xs[1], y: 14.55 }); cap(2.7, 0.42, 'flat', false)(p, { ...at, x0: L.xs[1], y: 18.2 });
  for (const [x, w] of [[1.4, 1.5], [L.xs[1], 2.7]]) { trig(w)(p, { ...at, x0: x, y: 10.2 }); relief(w * 0.85, 0.45)(p, { ...at, x0: x, y: 11.45 }); relief(w * 0.92, 0.5)(p, { ...at, x0: x, y: 15.42 }); }
  for (const x of [0.35, 2.45, 3.45, 5.45, 7.45]) drop(p, { ...at, x0: x, y: 23.0 });
});
pieces.dtRight = all(ground(14.78, 6.95, [
  { x: 1.45, w: 0.98, lo: 1.35, hi: 3.15, arch: true, is: 'shop', kind: 'restaurant', m: WOOD, trim: 0.14, tm: T }, { x: 3.4, w: 1.86, hi: 3.4, arch: true, is: 'gate', m: 'sash#33241d', trim: 0.18, tm: T, deep: 0.4 }, { x: 5.35, w: 0.98, lo: 1.35, hi: 3.15, arch: true, is: 'shop', kind: 'restaurant', m: WOOD, trim: 0.14, tm: T },
  { x: 9.15, w: 2.75, lo: 0.6, hi: 3.4, is: 'shop', kind: 'restaurant', m: WOOD }, { x: 13.35, w: 1.0, hi: 2.95, arch: true, is: 'door', m: WOOD, trim: 0.16, tm: T }, upper(1.45, 0.9), upper(3.4, 1.8), upper(5.35, 0.9), upper(9.15, 2.75), upper(13.35, 0.95),
], RUST), (p, at) => {
  mask(p, T, 3.4, 3.82, 0.05, 0.5); p.box('#e6e3da', 3.24, 3.56, 2.92, 3.2, -0.36, -0.32); p.text('sash#1d1d1f', '2', 3.4, 2.97, 0.18, -0.315, 0.004); for (const x of [1.45, 5.35]) { relief(0.95, 0.5)(p, { ...at, x0: x, y: 3.42 }); } p.box(T, 0.75, 6.05, 3.98, 4.1, 0, 0.14, true); festoon(p, T, 2.7, 4.1, 6.45, 0.05, 0.2, 0.08); for (const x of [1.45, 5.35]) relief(0.95, 0.4)(p, { ...at, x0: x, y: 6.05 });
  for (const x of [9.15, 13.35]) crown(p, { ...at, x0: x });
  // two balconies on their brackets
  for (const [y, w] of [[7.0, 6.7], [11.62, 6.3]]) {
    for (const x of [0.52, 2.42, 4.38, 6.28]) console2(p, { ...at, x0: 3.4 + (x - 3.4) * (w / 6.7), y }); p.box(T, 3.4 - w / 2, 3.4 + w / 2, y, y + 0.14, 0, 1.08, true); p.box(T, 3.4 - w / 2 - 0.08, 3.4 + w / 2 + 0.08, y + 0.14, y + 0.32, 0, 1.18, true); p.box(T, 2.2, 4.6, y, y + 0.32, 1.0, 1.32, true);
    basket(p, IRON, y > 9 ? 'metal#a88a4a' : undefined, 3.4, y + 0.32, w, 1.1, 1.0, y > 9 ? 0.16 : 0.03);
    if (y < 9) { p.curve(() => { for (const [k, c] of ['leaf#8a3f45', 'leaf#5b6d44', 'leaf#a24f50', 'leaf#4c5d3b', 'leaf#5d7148'].entries()) p.ball(c, [5.2 + k * 0.3, y + 0.85 + (k % 2) * 0.12, 0.98], [0.2, 0.17, 0.15], 6); }); }
  }
  for (const x of [1.45, 3.4, 5.35]) { p.curve(() => p.ball(T, [x, 10.62, 0.08], [0.17, 0.2, 0.1], 8)); p.detail(0.05, () => { for (const s of [-1, 1]) curl(p, T, x + s * 0.27, 10.58, 0.11, s, 0, 0.07); }); }
  // bay with rounded corners over two storeys
  const path: Pt[] = [[0.7, 0], [0.72, 0.42], [0.88, 0.72], [1.2, 0.86], [5.6, 0.86], [5.92, 0.72], [6.08, 0.42], [6.1, 0]];
  for (const [y0, y1, lo, hi, low] of [[11.94, 16.45, 12.05, 14.7, 1], [16.45, 19.5, 16.95, 18.8, 0]] as Array<[number, number, number, number, number]>) {
    path.slice(0, -1).forEach((a, i) => p.on(a, path[i + 1], (q, long) => {
      const front = i === 3, wins = front ? [{ x: 0.72, w: 0.72, lo, hi: low ? hi : hi, arch: !!low }, { x: long / 2, w: low ? 1.32 : 1.25, lo, hi: low ? hi + 0.35 : hi, arch: !!low }, { x: long - 0.72, w: 0.72, lo, hi, arch: !!low }] : [];
      q.wall(W, 0, long, y0, y1, wins, 0, 0.2); wins.forEach((w, k) => q.casement(w, -0.14, WOOD, k === 1 ? 2 : 1, 2));
      if (i === 1 || i === 5) { q.flat('glass#39434b', long * 0.2, long * 0.8, lo, hi - 0.35, 0.012); q.box(WOOD, long * 0.2, long * 0.8, lo + (hi - lo) * 0.55, lo + (hi - lo) * 0.55 + 0.05, 0.01, 0.03); }
      if (front) for (const x of [0.2, 1.24, long - 1.24, long - 0.2]) { q.box(T, x - 0.09, x + 0.09, lo, y1 - 0.5, 0, 0.09); q.box(T, x - 0.12, x + 0.12, y1 - 0.85, y1 - 0.4, 0, 0.17, true); }
    }));
    p.run(path, [[0, y1 - 0.42], [0.08, y1 - 0.36], [0.2, y1 - 0.2], [0.24, y1 - 0.06], [0, y1]], T); if (!low) continue;
    // gable over the middle window with a mask in it; carved belt over it
    p.add(((q) => { swing(q, T, T, 0, 15.95, 2.3, 0.62, 0.32, 'gable', 0.2); mask(q, T, 0, 15.72, 0.06, 0.55); for (const s of [-1, 1]) { curl(q, T, s * 0.42, 15.6, 0.16, s, 0, 0.08); curl(q, T, s * 0.62, 15.3, 0.12, -s, 0, 0.07); } return q; })(new (p.constructor as new () => Part)()), 3.4, 0, 0.88);
    p.detail(0.05, () => { for (let i = 3; i < 4; i++) p.on(path[i], path[i + 1], (q, long) => { for (let x = 0.25; x < long; x += 0.42) curl(q, T, x, 16.68, 0.13, x % 0.84 > 0.42 ? 1 : -1, 0, 0.05); }); });
  }
  const roof = path.map(([x, z]): Pt => [3.4 + (x - 3.4) * 1.05, z * 1.18]); for (let i = 0; i + 1 < roof.length; i++) p.quad(SLATE, [roof[i][0], 19.48, roof[i][1]], [roof[i + 1][0], 19.48, roof[i + 1][1]], [3.4 + (roof[i + 1][0] - 3.4) * 0.8, 20.05, 0], [3.4 + (roof[i][0] - 3.4) * 0.8, 20.05, 0]);
  p.add(((q) => { q.arc(T, 0, 19.5, 0, 0.42, -0.1, 0.06, 0, Math.PI, 12); palmette(q, T, 0, 19.52, 0.06, 0.6, 0.36); for (const s of [-1, 1]) { curl(q, T, s * 0.55, 19.62, 0.16, s, -0.08, 0.05); curl(q, T, s * 0.85, 19.56, 0.1, -s, -0.08, 0.05); } return q; })(new (p.constructor as new () => Part)()), 3.4, 0, 0.98);
  // the sides
  mid(p, R.xs[3]);
  const [c, e] = [9.15, 13.35]; cap(2.85, 0.6, 'flat', false)(p, { ...at, x0: c, y: 14.55 }); cap(2.7, 0.42, 'flat', false)(p, { ...at, x0: c, y: 18.2 }); cap(1.75, 0.5, 'gable', false)(p, { ...at, x0: e, y: 14.5 }); cap(1.7, 0.5, 'round')(p, { ...at, x0: e, y: 18.15 });
  for (const [x, w] of [[c, 2.7], [e, 1.5]]) { trig(w)(p, { ...at, x0: x, y: 10.2 }); relief(w * 0.85, 0.45)(p, { ...at, x0: x, y: 11.45 }); relief(w * 0.92, 0.5)(p, { ...at, x0: x, y: 15.42 }); }
  for (const x of [0.3, 2.42, 4.38, 6.5, 7.15, 9.15, 11.15, 12.3, 14.4]) drop(p, { ...at, x0: x, y: 23.0 });
  // gable of the roof window over the middle, two vases beside it
  p.add(((q) => {
  q.wall(W, 2.3, 4.5, 24.1, 26.7, [{ x: 3.4, w: 0.95, lo: 24.35, hi: 26.1, arch: true }], -0.25, 0.3); q.casement({ x: 3.4, w: 0.95, lo: 24.35, hi: 26.1, arch: true }, -0.42, 'sash#d5d4ce', 2, 2);
  q.prism(T, [[2.55, 26.7], [4.25, 26.7], [4.15, 27.3], [3.95, 27.45], [3.85, 28.0], [3.4, 28.4], [2.95, 28.0], [2.85, 27.45], [2.65, 27.3]], -0.6, -0.2); q.box(T, 2.4, 4.4, 26.62, 26.8, -0.6, -0.08, true); q.box(T, 2.8, 4.0, 27.4, 27.52, -0.6, -0.1, true); q.box(W, 2.35, 4.45, 24.1, 26.7, -1.6, -0.55); q.box(W, 2.8, 4.0, 26.7, 27.6, -1.4, -0.6);
  for (const s of [-1, 1]) { curl(q, T, 3.4 + s * 1.35, 24.62, 0.36, s, -0.5, -0.18); curl(q, T, 3.4 + s * 1.22, 25.55, 0.24, s, -0.5, -0.18); q.prism(T, [[3.4 + s * 1.1, 24.9], [3.4 + s * 1.3, 24.9], [3.4 + s * 1.12, 25.4]].sort((a, b) => a[0] - b[0] || a[1] - b[1]) as Pt[], -0.5, -0.22); q.lathe(T, [[0.12, 24.1], [0.1, 24.35], [0.26, 24.6], [0.24, 24.85], [0.08, 25.0], [0, 25.12]], 3.4 + s * 3.0, -0.1, 9); }
  palmette(q, T, 3.4, 27.55, -0.2, 0.7, 0.5);
  return q; })(new (p.constructor as new () => Part)()), 0, 0, 0.32);
});
const pair = (k: number, w: number): FrontRow['bays'] => ({ [k]: { w, parts: 2, post: 0.34, sash: [1, 2] } });
pieces.dtStep = ground(0.34, 6.95, [], RUST);
const TWO: FrontPlan = {
  house: 'context-865', atticDepth: { 2: 0.26 }, photos: ['commons:Drahtgasse 07.JPG', 'commons:Drahtgasse 06.JPG'], shop: -1, open: true, bare: [0, 1, 2], top: 24.1, base: W, wall: W, trim: T, sashes: WOOD,
  lines: [{ edges: [0], at: L.at, rows: { 1: { bays: pair(1, 2.3) }, 2: { bays: pair(1, 2.25) }, 3: { bays: pair(1, 2.05) }, 4: { at: [1.4 / 7.8, 4.5 / 7.8, 6.4 / 7.8] } } }, { edges: [1], at: [0.5], rows: { 1: null, 2: null, 3: null, 4: null } }, { edges: [2], at: R.at, rows: { 1: { bays: { 0: { hi: 10.2 }, 1: { w: 1.3, hi: 10.2 }, 2: { hi: 10.2 }, ...pair(3, 2.3) } }, 2: { bays: { 0: null, 1: null, 2: null, ...pair(3, 2.25) } }, 3: { bays: { 0: null, 1: null, 2: null, ...pair(3, 2.05) } }, 4: { at: [1.45, 3.4, 5.35, 8.2, 10.1, 13.35].map((x) => x / 14.78) } } }],
  rows: [
    NONE, { y: [6.95, 11.35], w: 0.92, lo: 7.75, hi: 10.0, frame: 0.1, head: 'none', sill: true, sash: [1, 2], face: 'joints', course: 0.42, len: 0, deep: 0.045 },
    { y: [11.35, 15.9], w: 0.92, lo: 12.0, hi: 14.4, frame: 0.1, head: 'none', sill: true, sash: [2, 2] }, { y: [15.9, 20.1], w: 0.88, lo: 16.05, hi: 18.05, frame: 0.1, head: 'none', sill: true, sash: [2, 2] },
    { y: [20.1, 24.1], w: 0.95, lo: 20.5, hi: 22.05, arch: true, frame: 0.13, head: 'none', sill: false, sash: [2, 2] },
  ],
  members: [
    L.put('dtLeft'), R.put('dtRight'), { is: 'piece', name: 'dtStep', line: 1, at: -1, y: 0 }, { is: 'belt', y: [6.85, 7.15], d: 0.16 }, { is: 'belt', y: [10.98, 11.4], d: 0.24, teeth: true }, { is: 'belt', y: [20.08, 20.42], d: 0.2 },
    { is: 'cornice', y: [22.95, 24.1], d: 0.75, under: 'corbels', step: 0.62, roof: 'metal#8b8f90' },
  ],
};

// ---------------------------------------------------------------- pavilion of the tavern
const BROWN = 'metal#3f342d', DARK = 'metal#28211d', GOLD = 'metal#c99b3c', P0 = place(1, 11.96, [6]), P1 = place(2, 1.78, [0.9]), P4 = place(0, 2.28, [1.1]);
/** panes in dark posts under a slope of brown sheet metal */
const pavilion = (long: number, name: boolean): Draw => (p) => {
  const n = Math.max(1, Math.round(long / 1.5)), c = long / n;
  p.box('#4b423a', 0, long, 0, 0.55, -0.3, 0.02); for (let k = 0; k < n; k++) p.shop('restaurant', k * c + 0.05, (k + 1) * c - 0.05, 0.55, 2.7, -0.12, { frame: DARK, unit: [0, long], seed: 0.3 }); for (let k = 0; k <= n; k++) p.box(DARK, Math.max(0, k * c - 0.06), Math.min(long, k * c + 0.06), 0.55, 2.75, -0.2, 0.05);
  p.box(DARK, 0, long, 2.68, 2.86, -0.3, 0.3, true);
  p.quad(BROWN, [0, 2.86, 0.3], [long, 2.86, 0.3], [long, 3.75, 0.12], [0, 3.75, 0.12]); p.quad(BROWN, [0, 3.75, 0.12], [long, 3.75, 0.12], [long, 4.42, -0.8], [0, 4.42, -0.8]); p.detail(0.05, () => { for (let k = 0; k <= Math.round(long / 0.5); k++) { const x = Math.min(long - 0.01, k * 0.5); p.limb('metal#4a3e36', [x, 2.88, 0.31], [x, 3.75, 0.13], 0.014, 0.014, 3); p.limb('metal#4a3e36', [x, 3.75, 0.13], [x, 4.42, -0.79], 0.014, 0.014, 3); } });
  if (name) { blackletter(p, GOLD, 'Zöbinger Weinstube', 0.6, 4.6, 3.12, 0.24, 0.29); blackletter(p, GOLD, 'Gustl Bauer', 5.0, 7.7, 3.08, 0.36, 0.29); blackletter(p, GOLD, 'Hirter Privat Pils', 8.2, 11.4, 3.12, 0.24, 0.29); }
};
pieces.dtTavern = pavilion(11.96, true); pieces.dtTavernSide = pavilion(1.78, false); pieces.dtTavernEnd = pavilion(2.28, false);
const TAVERN: FrontPlan = {
  house: 'context-863', photos: ['commons:Wien08 038 (3157294910).jpg', 'commons:Drahtgasse 06.JPG'], shop: -1, open: true, bare: [0, 1, 4], top: 4.4, base: BROWN, wall: BROWN, trim: DARK, sashes: DARK,
  lines: [{ edges: [4], at: P4.at }, { edges: [0], at: P0.at }, { edges: [1], at: P1.at }], rows: [NONE], members: [P0.put('dtTavern'), P1.put('dtTavernSide'), P4.put('dtTavernEnd')],
};
export const fronts: FrontPlan[] = [TWO, TAVERN];
