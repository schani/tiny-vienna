import type { FrontMember, FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type V3 } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { all, bay, curl, type Draw, sprig } from './laneKit';
import { from, NONE, place } from './lineKit';
import * as seven from './goldschmiedgasseSeven';

export const pieces: Pieces = { ...seven.pieces };
const WHITE = 'sash#d9d8d3', BLACK = 'metal#202124', CAP = 'metal#6f7678';
const list = (n: number, f: (k: number) => FrontMember): FrontMember[] => Array.from({ length: n }, (_, k) => f(k));

/** roll of a scroll seen from the side: across the front, radius `r`, half as wide as `w` */
const drum = (p: Part, m: Mat, x: number, y: number, z: number, r: number, w: number): void => p.curve(() => { for (let k = 0; k < 14; k++) {
  const [u, v] = [(k * Math.PI) / 7, ((k + 1) * Math.PI) / 7], at = (a: number, e: number): V3 => [x + e, y + Math.sin(a) * r, z + Math.cos(a) * r];
  p.quad(m, at(u, -w), at(u, w), at(v, w), at(v, -w)); p.tri(m, [x + w, y, z], at(v, w), at(u, w)); p.tri(m, [x - w, y, z], at(u, -w), at(v, -w));
} });

/** bearded man who crouches on a fluted cup and holds a capital with big scrolls on his neck, under a bay: `y` from the bud below to the top of the capital */
const bearer = (m: Mat, w: number, [y0, y1]: [number, number]): Draw => (p, { x0: x }) => stamp(p, `gs bearer ${m}${w}${y0}${y1}`, x, 0, 0, (q) => {
  const h = y1 - y0, Y = (t: number) => y0 + t * h;
  q.box(m, -w * 0.62, w * 0.62, y0 - 0.1, y1 + 0.1, 0, 0.09);
  q.curve(() => {
    q.lathe(m, [[0, Y(0)], [w * 0.09, Y(0.02)], [w * 0.13, Y(0.06)], [w * 0.08, Y(0.1)], [w * 0.2, Y(0.14)], [w * 0.33, Y(0.21)], [w * 0.4, Y(0.3)], [w * 0.44, Y(0.31)], [w * 0.42, Y(0.35)], [0, Y(0.35)]], 0, 0.24, 14);
    // seat, back bent forward and to the side, shoulders
    q.ball(m, [-w * 0.06, Y(0.42), 0.26], [w * 0.36, h * 0.09, w * 0.3], 10); q.limb(m, [-w * 0.08, Y(0.44), 0.27], [-w * 0.05, Y(0.62), 0.36], w * 0.3, w * 0.33, 10); q.ball(m, [-w * 0.03, Y(0.67), 0.38], [w * 0.45, h * 0.075, w * 0.27], 10);
    // legs: one knee high, the other hanging over the rim
    q.limb(m, [w * 0.1, Y(0.4), 0.4], [w * 0.36, Y(0.54), 0.66], w * 0.17, w * 0.13, 8); q.limb(m, [w * 0.36, Y(0.54), 0.66], [w * 0.3, Y(0.35), 0.56], w * 0.13, w * 0.08, 8); q.limb(m, [w * 0.3, Y(0.35), 0.54], [w * 0.28, Y(0.335), 0.72], w * 0.07, w * 0.05, 6);
    q.limb(m, [-w * 0.16, Y(0.4), 0.4], [-w * 0.24, Y(0.42), 0.72], w * 0.17, w * 0.13, 8); q.limb(m, [-w * 0.24, Y(0.42), 0.72], [-w * 0.2, Y(0.24), 0.64], w * 0.13, w * 0.07, 8); q.limb(m, [-w * 0.2, Y(0.24), 0.64], [-w * 0.2, Y(0.215), 0.78], w * 0.07, w * 0.045, 6);
    // one arm round the knee, one up to the load
    q.limb(m, [w * 0.38, Y(0.67), 0.4], [w * 0.5, Y(0.55), 0.52], w * 0.13, w * 0.1, 7); q.limb(m, [w * 0.5, Y(0.55), 0.52], [w * 0.1, Y(0.51), 0.72], w * 0.1, w * 0.065, 7); q.ball(m, [w * 0.05, Y(0.51), 0.73], [w * 0.08, w * 0.07, w * 0.06], 6);
    q.limb(m, [-w * 0.42, Y(0.68), 0.38], [-w * 0.55, Y(0.79), 0.42], w * 0.13, w * 0.1, 7); q.limb(m, [-w * 0.55, Y(0.79), 0.42], [-w * 0.32, Y(0.87), 0.46], w * 0.1, w * 0.065, 7);
    // head bowed, beard, hair
    q.ball(m, [w * 0.08, Y(0.765), 0.54], [w * 0.16, h * 0.06, w * 0.18], 10); q.limb(m, [w * 0.1, Y(0.74), 0.66], [w * 0.12, Y(0.64), 0.66], w * 0.12, w * 0.04, 8); q.ball(m, [w * 0.07, Y(0.8), 0.5], [w * 0.19, h * 0.045, w * 0.19], 8);
  });
  // capital: slab, leaves, scrolls
  q.box(m, -w * 0.5, w * 0.5, Y(0.95), Y(1), 0, 0.72, true); q.box(m, -w * 0.38, w * 0.38, Y(0.85), Y(0.95), 0, 0.5);
  for (const e of [-1, 1]) for (const z of [0.52, 0.7]) curl(q, m, e * w * 0.42, Y(0.9), h * 0.06, e, z - 0.12, z);
  q.detail(0.05, () => {
    for (let k = 0; k < 9; k++) { const u = ((k - 4) * Math.PI) / 9; q.limb(m, [Math.sin(u) * w * 0.2, Y(0.14), 0.24 + Math.cos(u) * w * 0.2], [Math.sin(u) * w * 0.4, Y(0.3), 0.24 + Math.cos(u) * w * 0.4], w * 0.035, w * 0.055, 5); }
    for (const [u, y, z] of [[0.03, 0.775, 0.69], [0.14, 0.775, 0.685]]) q.ball('#8f8872', [w * u, Y(y), z], [0.018, 0.012, 0.012], 5); q.ball(m, [w * 0.09, Y(0.76), 0.715], [0.02, 0.04, 0.03], 5);
    for (let k = 0; k < 5; k++) q.limb(m, [w * (0.02 + k * 0.045), Y(0.735), 0.73], [w * (0.06 + k * 0.03), Y(0.63 + (k % 2) * 0.012), 0.69], w * 0.03, w * 0.012, 5);
  });
});

// ---------------------------------------------------------------- 4
const Y4 = '#cbc3a9', T4 = '#c4bba0', S4 = place(0, 15.67, [2.95, 7.25, 11.0, 14.35]);
pieces.gsBay4 = all(bay({ w: 3.35, face: 2.35, d: 0.95, rows: [[9.55, 13.5], [13.5, 17.7]], wins: [[10.35, 12.75], [14.3, 16.55]], front: 1.5, side: 0.5, wall: Y4, trim: T4, sash: WHITE, foot: 1.35, cap: 0.55, roof: 'metal#77756b', ledge: 0.14, frame: 0.1, grid: [2, 2] }), (p, { x0: x }) => {
  // caryatids at the upper corners, garland over the lower window, leaves on the corbel
  for (const s of [-1, 1]) p.add(((q) => { q.curve(() => { q.limb(T4, [0, 15.4, 0], [0, 16.4, 0.04], 0.07, 0.15, 8); q.ball(T4, [0, 16.5, 0.05], [0.19, 0.12, 0.13], 8); q.ball(T4, [0, 16.8, 0.08], [0.11, 0.15, 0.12], 8); }); q.box(T4, -0.19, 0.19, 16.95, 17.1, -0.05, 0.22, true); q.box(T4, -0.13, 0.13, 15.1, 15.4, -0.04, 0.12, true); return q; })(new Part()), x + s * 1.02, 0, 0.98);
  p.detail(0.06, () => { for (let k = 0; k < 9; k++) { const u = (k - 4) / 4; p.ball(T4, [x + u * 0.72, 13.12 - 0.22 * (1 - u * u), 1.0], [0.1, 0.09, 0.06], 6); } for (const s of [-1, 1]) { curl(p, T4, x + s * 0.8, 13.2, 0.12, s, 0.94, 1.02); for (let k = 0; k < 4; k++) sprig(p, T4, x + s * (0.5 + k * 0.25), 8.75 + k * 0.12, s > 0 ? 0.7 : Math.PI - 0.7, 0.42, 0.2, 0.62 + k * 0.05, 0.05); } });
});
pieces.gsBearer4 = bearer(T4, 0.92, [5.3, 8.6]);
/** panes over the shops in black metal, prints of mountains behind them */
pieces.gsWide4 = (p) => {
  for (const [a, b, m] of [[0.75, 6.45, 0.42], [8.05, 13.2, 0.42], [13.75, 15.15, 0]] as V3[]) {
    p.box(BLACK, a, b, 8.3, 8.42, -0.2, 0.08, true); p.box(BLACK, a, b, 5.25, 5.42, -0.2, 0.08, true);
    const xs = m ? [a, a + (b - a) * m, a + (b - a) * (m + 0.16), b] : [a, b];
    for (const x of xs) p.box(BLACK, x - 0.06, x + 0.06, 5.4, 8.3, -0.2, 0.06);
    p.box(BLACK, a, b, 7.28, 7.38, -0.2, 0.04); p.flat('glass#2a3340', a, b, 7.38, 8.3, -0.12); p.flat('sash#1e2c46', a, b, 5.42, 7.28, -0.12);
    // ridge of peaks, snow on it
    let y = 6.2; for (let k = 0, n = Math.round((b - a) / 0.32); k < n; k++) { const u = a + ((b - a) * k) / n, v = a + ((b - a) * (k + 1)) / n, t = 6.15 + 0.55 * Math.abs(Math.sin(k * 1.7 + a) * Math.cos(k * 0.6)); p.quad('sash#4a5a72', [u, 5.42, -0.115], [v, 5.42, -0.115], [v, t, -0.115], [u, y, -0.115]); p.quad(k % 3 ? 'sash#77879b' : 'sash#5f7087', [u, y - 0.32, -0.11], [v, t - 0.4, -0.11], [v, t, -0.11], [u, y, -0.11]); y = t; }
  }
  // blocks of rough stone at the piers
  for (const [a, b] of [[0, 0.62], [6.55, 6.72], [7.8, 7.95], [13.3, 13.62], [15.25, 15.67]]) for (let k = 0; k < 7; k++) p.box('#bcb298', a + 0.02, b - 0.02, 5.2 + k * 0.48, 5.2 + k * 0.48 + 0.43, 0, 0.07);
};
const N4: FrontPlan = {
  house: 'w110548910', photos: ['commons:Goldschmiedgasse 08.JPG', 'commons:Goldschmiedgasse 4-IMG 9497.JPG', 'commons:Goldschmiedgasse 4-IMG 9495.JPG'], shop: 4.7, top: 24.3, base: '#a7a49c', wall: Y4, trim: T4, rough: Y4, sashes: WHITE,
  lines: [{ edges: [0], at: S4.at }],
  rows: [
    { y: [4.7, 8.9], at: [3.6 / 15.67, 10.62 / 15.67, 14.45 / 15.67], w: 5.7, lo: 5.3, hi: 8.4, frame: 0, sill: false, sash: [1, 1], bays: { 1: { w: 5.15 }, 2: { w: 1.4 } } },
    { y: [8.9, 13.3], w: 1.75, lo: 10.2, hi: 12.65, frame: 0.2, head: 'segment', carved: true, frieze: 0.35, rise: 0.5, out: 0.4, sill: true, sash: [2, 2], face: 'joints', course: 0.62, len: 2.2, bays: { 1: null, 3: { w: 1.25, head: 'none', posts: 'pilasters' } } },
    { y: [13.3, 17.9], w: 1.6, lo: 14.3, hi: 16.5, frame: 0.26, head: 'slab', frieze: 0.12, out: 0.22, sill: true, sash: [2, 2], face: 'joints', course: 0.62, len: 2.2, bays: { 1: null, 3: { w: 1.2, posts: 'pilasters', head: 'slab', frieze: 0.35, out: 0.4 } } },
    { y: [17.9, 21.4], at: [2.2, 3.75, 6.55, 7.95, 10.2, 11.75, 14.35].map((x) => x / 15.67), w: 1.0, lo: 18.75, hi: 20.55, frame: 0.1, sill: false, sash: [2, 2] },
    { y: [21.4, 24.3], at: [], w: 1, lo: 22, hi: 23 },
  ],
  members: [
    S4.put('gsWide4'), S4.put('gsBearer4', 7.25), { is: 'belt', y: [8.7, 9.2], d: 0.3 }, S4.put('gsBay4', 7.25),
    { is: 'belt', y: [17.75, 18.05], d: 0.26 }, { is: 'frieze', y: [17.45, 17.75], motif: 'waves', step: 0.4 },
    ...list(9, (k): FrontMember => ({ is: 'panel', at: [S4.on([0.55, 1.35, 2.97, 4.7, 5.65, 9.0, 10.97, 12.75, 13.6][k])], w: 0.36, y: [18.4, 21.0], d: 0.1 })),
    { is: 'frieze', y: [21.95, 22.35], motif: 'tendril', step: 1.4 }, { is: 'belt', y: [21.3, 21.75], d: 0.32 }, { is: 'cornice', y: [22.45, 24.3], d: 0.95, under: 'corbels', step: 1.12, roof: CAP },
  ],
};

// ---------------------------------------------------------------- 6
const Y6 = '#c9c3b6', T6 = '#c0b8a6', D6 = '#a79e8c', L6 = place(0, 9.73, [2.75, 7.05]), M6 = place(2, 2.82, [1.41]), R6 = place(4, 9.62, [2.35, 6.75]);
/** portal under the bay: piers that carry it, wreath with a partridge over the door */
pieces.gsPortal6 = (p) => {
  const c = 1.41;
  p.wall('#b5ad9c', -0.35, 3.17, 0, 8.05, [{ x: c, w: 1.7, lo: 0, hi: 3.75 }], 0.02, 0.4);
  p.box('sash#2e2320', c - 0.85, c + 0.85, 0.03, 2.75, -0.42, -0.36); p.box('sash#2e2320', c - 0.05, c + 0.05, 0.03, 2.75, -0.36, -0.3); p.box('sash#3a2d28', c - 0.85, c + 0.85, 2.7, 2.86, -0.42, -0.26, true); p.flat('glass#39424a', c - 0.85, c + 0.85, 2.86, 3.75, -0.36);
  p.detail(0.04, () => { for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.95], [1.1, 2.55]]) p.box('sash#3f302a', c + s * 0.43 - 0.3, c + s * 0.43 + 0.3, a, b, -0.36, -0.32); for (let k = 0; k < 7; k++) p.box('iron#26272a', c - 0.72 + k * 0.24, c - 0.7 + k * 0.24, 2.86, 3.72, -0.34, -0.32); });
  p.box('#223f7a', c - 0.18, c + 0.18, 3.32, 3.6, -0.34, -0.31); p.text('#e8e6df', '6', c, 3.38, 0.17, -0.31, 0.004);
  for (const s of [-1, 1]) {
    const x = c + s * 1.24;
    // rough blocks below, flutes above, brackets under the ledge
    p.box(T6, x - 0.33, x + 0.33, 0, 0.75, 0, 0.42); p.box('#aaa290', x - 0.29, x + 0.29, 0.75, 4.05, 0, 0.32); for (let k = 0; k < 3; k++) p.box('#a39a88', x - 0.31, x + 0.31, 0.95 + k * 0.62, 1.4 + k * 0.62, 0.3, 0.42); p.detail(0.04, () => { for (let k = 0; k < 4; k++) p.box(D6, x - 0.2 + k * 0.115, x - 0.145 + k * 0.115, 2.95, 3.85, 0.32, 0.325); });
    p.box(T6, x - 0.36, x + 0.36, 4.05, 4.2, 0, 0.5, true); p.box(T6, x - 0.27, x + 0.27, 5.3, 7.4, 0, 0.55); p.box(T6, x - 0.3, x + 0.3, 7.3, 7.95, 0, 0.75, true); p.detail(0.05, () => { p.ball(T6, [x, 7.55, 0.78], [0.16, 0.2, 0.12], 8); p.ball(T6, [x, 7.52, 0.9], [0.07, 0.07, 0.05], 6); for (const e of [-1, 1]) curl(p, T6, x + e * 0.18, 7.78, 0.1, e, 0.74, 0.82); for (let k = 0; k < 3; k++) p.box(D6, x - 0.15 + k * 0.12, x - 0.09 + k * 0.12, 5.6, 7.0, 0.55, 0.555); });
  }
  p.box(T6, -0.4, 3.22, 4.2, 4.42, 0, 0.62, true); p.box(T6, -0.46, 3.28, 4.42, 4.56, 0, 0.72, true); p.quad(T6, [-0.46, 4.57, 0.72], [3.28, 4.57, 0.72], [3.28, 4.7, 0], [-0.46, 4.7, 0]);
  // wreath between two scrolls
  p.arc(T6, c, 5.75, 0.5, 0.68, 0.02, 0.16, 0, Math.PI * 2, 24); p.arc(D6, c, 5.75, 0, 0.5, 0.02, 0.05, 0, Math.PI * 2, 20);
  p.detail(0.05, () => { for (let k = 0; k < 18; k++) { const a = (k * Math.PI) / 9; p.ball(T6, [c + Math.cos(a) * 0.59, 5.75 + Math.sin(a) * 0.59, 0.17], [0.09, 0.09, 0.05], 5); } for (const s of [-1, 1]) curl(p, T6, c + s * 0.8, 5.05, 0.2, s, 0.02, 0.16); });
  p.curve(() => { p.ball('#7e7567', [c, 5.72, 0.12], [0.26, 0.14, 0.1], 9); p.limb('#7e7567', [c - 0.18, 5.76, 0.13], [c - 0.27, 5.95, 0.14], 0.06, 0.045, 6); p.ball('#7e7567', [c - 0.29, 5.99, 0.14], [0.07, 0.055, 0.05], 6); p.limb('#7e7567', [c + 0.2, 5.74, 0.11], [c + 0.4, 5.86, 0.09], 0.06, 0.02, 5); });
  p.box(T6, c - 0.75, c + 0.75, 6.55, 6.72, 0, 0.2, true);
};
/** ledges of the bay that swell out before its flat front, and small columns at its edges */
pieces.gsSwell6 = (p) => {
  const path: Array<[number, number]> = [[-0.86, -0.95], [-0.62, -0.42], [-0.12, 0.08], [0.55, 0.32], [1.41, 0.4], [2.27, 0.32], [2.94, 0.08], [3.44, -0.42], [3.68, -0.95]];
  for (const [y, h, d] of [[7.95, 0.75, 0.22], [12.15, 0.4, 0.12], [13.35, 0.45, 0.2], [17.1, 0.5, 0.24]] as V3[]) { p.run(path, [[-0.4, y], [0, y + h * 0.15], [d * 0.5, y + h * 0.45], [d, y + h * 0.7], [d, y + h * 0.9], [-0.1, y + h]], T6); }
  // underside of the bay: a shallow bowl
  const ring = (t: number, y: number): V3[] => path.map(([x, z]) => [1.41 + (x - 1.41) * t, y, -0.95 + (z + 0.95) * t]);
  p.curve(() => { for (const [a, ya, b, yb] of [[1, 7.98, 0.94, 7.55], [0.94, 7.55, 0.8, 7.2], [0.8, 7.2, 0.62, 6.95]]) { const [A, B] = [ring(a, ya), ring(b, yb)]; for (let i = 0; i + 1 < path.length; i++) p.quad(T6, B[i], B[i + 1], A[i + 1], A[i], 0.92); } });
  // frieze with children playing in the leaves, between the storeys
  p.detail(0.05, () => { for (let i = 1; i + 2 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => { q.box(T6, 0, l, 12.5, 13.4, -0.2, 0.0); for (let x = 0.2; x < l; x += 0.36) { curl(q, T6, x, 12.92, 0.15, x % 0.7 > 0.35 ? 1 : -1, 0, 0.06); q.ball(T6, [x + 0.16, 13.08, 0.03], [0.07, 0.09, 0.06], 6); q.limb(T6, [x + 0.16, 13.0, 0.03], [x + 0.1, 12.72, 0.04], 0.055, 0.03, 5); } }); });
  for (const x of [0.32, 2.5]) for (const [a, b] of [[8.7, 12.1], [13.8, 17.05]]) { p.box(T6, x - 0.17, x + 0.17, a, b, -0.02, 0.1); p.box(T6, x - 0.22, x + 0.22, b - 0.16, b, 0, 0.18, true); p.box(T6, x - 0.21, x + 0.21, a, a + 0.5, 0, 0.16, true); }
};
const FRAME6 = 'metal#1f2022';
/** high shop windows in black frames over two storeys, the name on the board between them */
pieces.gsSalewa = (p) => {
  const shop: Array<[number, number, boolean]> = [[2.35, 2.5, false], [4.75, 1.15, false], [7.15, 2.5, true]];
  p.wall('#b9b2a2', 0, 9.62, 0, 8.05, shop.map(([x, w]) => ({ x, w, lo: 0.04, hi: 7.35 })), 0.02, 0.35); p.box('#a59d8d', 0, 9.62, 0, 0.8, 0.02, 0.1);
  for (let k = 0; k < 13; k++) for (const [a, b] of [[0, 1.02], [3.68, 4.1], [5.4, 5.82], [8.48, 9.62]]) p.box(k % 2 ? '#bcb5a5' : '#b3ac9c', a + 0.02, b - 0.02, 0.85 + k * 0.52, 0.85 + k * 0.52 + 0.45, 0.02, 0.09);
  for (const [x, w, door] of shop) {
    const [a, b] = [x - w / 2, x + w / 2], unit: [number, number] = [0.8, 8.5];
    p.shop('fashion2', a + 0.08, b - 0.08, door ? 0.06 : 0.3, 3.55, -0.12, { frame: FRAME6, unit, seed: 0.4, door }); p.shop('fashion2', a + 0.08, b - 0.08, 5.0, 7.2, -0.12, { frame: FRAME6, unit, seed: 0.7 });
    p.box(FRAME6, a, b, 3.55, 5.0, -0.2, 0.16, true); for (const u of [a + 0.04, b - 0.04]) p.box(FRAME6, u - 0.05, u + 0.05, 0.04, 7.3, -0.2, 0.16); p.box(FRAME6, a - 0.05, b + 0.05, 7.2, 7.4, -0.2, 0.22, true); if (!door) p.box(FRAME6, a, b, 0.04, 0.3, -0.2, 0.14, true);
    if (w > 2) { p.box('sash#e3c21c', x - 0.5, x + 0.5, 3.92, 4.16, 0.16, 0.19); p.text('sash#1c1c1c', 'SALEWA', x, 3.965, 0.15, 0.19, 0.004, 6.0);
      // eagle in one stroke
      for (const [u0, v0, u1, v1, t] of [[-0.55, 4.72, -0.12, 4.42, 0.07], [-0.12, 4.42, 0.12, 4.52, 0.09], [0.12, 4.52, 0.55, 4.8, 0.07], [-0.02, 4.42, 0.2, 4.27, 0.06]]) p.limb('sash#e9e7e0', [x + u0, v0, 0.17], [x + u1, v1, 0.17], t * 0.4, t * 0.7, 4); }
  }
};
/** restaurant on the left: high windows with boards, a green awning */
pieces.gsWiener = (p) => {
  const w = 9.73, open: Array<[number, number]> = [[1.75, 2.5], [4.75, 2.1], [7.6, 2.5]], green = 'metal#24493a';
  p.wall('#bfb89f', 0, w, 0, 8.05, [...open.map(([x, k]) => ({ x, w: k, lo: 0.3, hi: 3.3 })), ...open.map(([x, k]) => ({ x, w: k, lo: 4.9, hi: 7.3 }))], 0.02, 0.35); p.box('#a59d8d', 0, w, 0, 0.3, 0.02, 0.1);
  for (const [k, [x, l]] of open.entries()) {
    p.shop('restaurant', x - l / 2, x + l / 2, k === 1 ? 0.05 : 0.3, 3.3, -0.12, { frame: green, unit: [0.5, 8.85], seed: 0.2, door: k === 1 });
    p.box(FRAME6, x - l / 2, x + l / 2, 7.2, 7.32, -0.2, 0.1, true); p.flat('glass#3a4238', x - l / 2, x + l / 2, 6.05, 7.25, -0.1); p.box('sash#e6e5e0', x - l / 2 + 0.04, x + l / 2 - 0.04, 4.9, 6.05, -0.1, 0.06);
    if (k !== 1) { p.text('sash#25603a', 'Wienerwald', x - 0.1, 5.42, 0.36, 0.06, 0.02, 5.8, true); p.text('sash#b23a3c', 'Restaurant', x + 0.4, 5.08, 0.2, 0.06, 0.015, 5.8); } else { p.ball('sash#25603a', [x, 5.45, 0.06], [0.26, 0.2, 0.02], 8); p.limb('sash#25603a', [x + 0.2, 5.5, 0.07], [x + 0.36, 5.8, 0.07], 0.05, 0.08, 5); }
  }
  p.box('sash#d9d8cf', 0.3, w - 0.5, 3.42, 4.35, 0, 0.12, true); p.text('sash#25603a', 'Wienerwald', 4.6, 3.66, 0.5, 0.12, 0.03, 5.8, true);
  for (let k = 0; k < 6; k++) for (const [a, b] of [[0.02, 0.42], [3.06, 3.62], [5.9, 6.28], [8.95, 9.7]]) p.box('#b9b29d', a, b, 4.72 + k * 0.5, 4.72 + k * 0.5 + 0.44, 0.02, 0.08);
};
const GAPS: FrontPlan['lines'][number]['rows'] = { 0: null, 1: { w: 0.62, lo: 9.2, hi: 11.7, arch: true, head: 'none', frame: 0.08, sill: false, face: 'plain', sash: [1, 2], bays: {} }, 2: { w: 0.6, lo: 14.4, hi: 16.4, arch: true, head: 'none', posts: undefined, frame: 0.08, sill: false, sash: [1, 2], bays: {} }, 3: null, 4: null };
pieces.gsGap6 = (p) => { p.wall('#b9b2a2', 0, 0.9, 0, 8.05, [], 0, 0.1); };
const N6: FrontPlan = {
  house: 'w110548914', photos: ['commons:Goldschmiedgasse 12.JPG', 'commons:Goldschmiedgasse 6-IMG 9498.JPG', 'commons:Goldschmiedgasse 11.JPG'], shop: -1, open: true, bare: [5, 6, 7, 8, 9], top: 25.4, base: '#b9b2a2', wall: Y6, trim: T6, rough: '#b7af9f', sashes: WHITE,
  lines: [{ edges: [5], at: L6.at }, { edges: [6], at: [0.5], rows: GAPS }, { edges: [7], at: M6.at, rows: { 1: { head: 'none', face: 'plain', w: 1.55, frame: 0.14 }, 2: { head: 'segment', posts: undefined, w: 1.4, frame: 0.14, frieze: 0.2, rise: 0.4 }, 3: { w: 1.4 } } }, { edges: [8], at: [0.5], rows: GAPS }, { edges: [9], at: R6.at }],
  rows: [
    NONE,
    { y: [8.05, 12.4], w: 1.9, lo: 8.95, hi: 11.65, frame: 0.16, head: 'none', sill: true, sash: [2, 2], face: 'rough', course: 0.42, len: 0.95, deep: 0.08 },
    { y: [12.4, 17.3], w: 1.6, lo: 14.15, hi: 16.4, posts: 'columns', head: 'gable', frieze: 0.25, rise: 0.6, out: 0.4, carved: true, sill: true, sash: [2, 2], face: 'joints', course: 0.5, len: 3 },
    { y: [17.3, 21.2], w: 1.5, lo: 18.0, hi: 20.1, frame: 0.18, head: 'slab', frieze: 0.4, carved: true, out: 0.34, sill: true, sash: [2, 2], face: 'joints', course: 0.5, len: 3 },
    { y: [21.2, 25.4], w: 1.4, lo: 21.75, hi: 23.05, frame: 0.16, head: 'none', sill: false, sash: [2, 1] },
  ],
  members: [
    { is: 'piece', name: 'gsGap6', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'gsGap6', line: 3, at: -1, y: 0 },
    L6.put('gsWiener'), M6.put('gsPortal6'), R6.put('gsSalewa'), M6.put('gsSwell6'),
    { is: 'belt', y: [7.85, 8.35], d: 0.3, line: [0, 4] }, { is: 'belt', y: [12.2, 12.5], d: 0.14, line: [0, 4] }, { is: 'frieze', line: 0, y: [12.5, 13.35], motif: 'tendril', step: 1.3 }, { is: 'frieze', line: 4, y: [12.5, 13.35], motif: 'tendril', step: 1.3 }, { is: 'belt', y: [13.35, 13.75], d: 0.34, line: [0, 4] },
    { is: 'shield', line: 0, at: [L6.on(0.6), L6.on(4.9), L6.on(9.2)], y: 12.92, w: 0.75, h: 0.95 }, { is: 'shield', line: 4, at: [R6.on(0.4), R6.on(4.55), R6.on(8.75)], y: 12.92, w: 0.75, h: 0.95 },
    ...[0, 4].flatMap((line): FrontMember[] => { const S = line ? R6 : L6, xs = line ? [0.55, 4.55, 8.85] : [0.6, 4.9, 9.15]; return [{ is: 'pilaster', line, at: xs.map(S.on), w: 0.62, y: [13.75, 17.2], d: 0.1, order: 'banded' }, { is: 'pilaster', line, at: xs.map(S.on), w: 0.62, y: [17.5, 21.0], d: 0.1, order: 'banded' }, { is: 'mask', line, at: xs.map(S.on), y: 22.6, w: 0.5, h: 0.6 }]; }),
    { is: 'belt', y: [17.2, 17.5], d: 0.2, line: [0, 4] }, { is: 'belt', y: [21.05, 21.35], d: 0.24 },
    { is: 'cornice', y: [23.6, 25.4], d: 0.95, under: 'corbels', step: 0.95, roof: CAP },
  ],
};

// ---------------------------------------------------------------- 8
const Y8 = '#cbc8bf', T8 = '#c4c0b4', S8 = place(0, 21.08, [2.15, ...from(5.35, 7, 2.5)]);
pieces.gsBay8 = bay({ w: 3.1, face: 2.1, d: 0.85, rows: [[9.35, 13.75], [13.75, 17.7]], wins: [[10.3, 12.6], [14.6, 16.6]], front: 1.35, side: 0.5, wall: Y8, trim: T8, sash: WHITE, foot: 0.9, cap: 0.6, roof: 'metal#8b8c86', ledge: 0.16, frame: 0.12, grid: [2, 2] });
/** the narrow part on the left: gate, an arched window between two great scrolls under the bay, a gable of its own over the eaves */
pieces.gsLeft8 = (p) => {
  const c = 2.15, wood = 'sash#2d2321';
  p.wall('#c6c3ba', 0, 4.25, 0, 9.0, [{ x: c, w: 2.0, lo: 0, hi: 3.95 }, { x: c, w: 1.9, lo: 5.55, hi: 8.0, arch: true }], 0.1, 0.4); p.box('#aeaba1', 0, 4.25, 0, 0.7, 0.1, 0.2);
  p.quad('#c6c3ba', [4.25, 0, 0.1], [4.25, 0, 0], [4.25, 9.0, 0], [4.25, 9.0, 0.1]);
  p.box(wood, c - 1, c + 1, 0.03, 3.95, -0.34, -0.28); p.box(wood, c - 0.05, c + 0.05, 0.03, 3.1, -0.28, -0.22); p.box(wood, c - 1, c + 1, 3.05, 3.2, -0.3, -0.18, true);
  p.detail(0.04, () => { for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.95], [1.1, 2.0], [2.12, 2.95]]) { p.box('#3b2e2b', c + s * 0.52 - 0.36, c + s * 0.52 + 0.36, a, b, -0.28, -0.24); p.box(wood, c + s * 0.52 - 0.22, c + s * 0.52 + 0.22, a + 0.14, b - 0.14, -0.24, -0.2); } });
  // flat piers and a ledge with a mask over the gate
  for (const s of [-1, 1]) { const x = c + s * 1.3; p.box(T8, x - 0.24, x + 0.24, 0.7, 4.05, 0.1, 0.24); p.box(T8, x - 0.3, x + 0.3, 4.05, 4.5, 0.1, 0.32, true); p.detail(0.05, () => { rosette(p, T8, x, 4.27, 0.32, 0.13); }); p.box('metal#a8842f', x - 0.12, x + 0.12, 1.3, 2.1, 0.24, 0.26); }
  p.box(T8, 0.45, 3.85, 4.5, 4.75, 0.1, 0.5, true); p.box(T8, 0.35, 3.95, 4.75, 4.88, 0.1, 0.62, true); p.ball(T8, [c, 4.22, 0.2], [0.2, 0.26, 0.14], 8);
  p.casement({ x: c, w: 1.9, lo: 5.55, hi: 8.0, arch: true }, -0.2, WHITE, 1, 0); p.arc(T8, c, 7.05, 0.96, 1.16, 0.1, 0.2, 0, Math.PI, 20);
  // the scrolls under the bay
  for (const s of [-1, 1]) { const x = c + s * 1.38; for (const [y, z, r] of [[8.25, 0.52, 0.36], [6.6, 0.28, 0.2]] as V3[]) drum(p, T8, x, y, z, r, 0.2); p.box(T8, x - 0.17, x + 0.17, 6.6, 8.3, 0.1, 0.4); p.box(T8, x - 0.22, x + 0.22, 8.55, 9.1, 0.1, 0.9, true); }
  // blocks of the wall beside them
  for (let k = 0; k < 9; k++) for (const [a, b] of [[0.02, 0.5], [3.8, 4.23]]) p.box(k % 2 ? '#c9c6bd' : '#bfbcb2', a, b, 0.75 + k * 0.9, 0.75 + k * 0.9 + 0.42, 0.1, 0.16);
  // gable with a round window between two sloping shoulders
  const top = 23.5; p.wall(Y8, 0.3, 4.0, top, 26.0, [{ x: c, w: 1.0, lo: 24.0, hi: 25.5, arch: true }], 0.1, 0.35); p.casement({ x: c, w: 1.0, lo: 24.0, hi: 25.5, arch: true }, -0.12, WHITE, 2, 1); p.arc(T8, c, 25.0, 0.52, 0.68, 0.1, 0.2, 0, Math.PI, 14);
  p.prism(Y8, [[0.3, 26.0], [4.0, 26.0], [3.3, 26.5], [2.9, 27.0], [1.4, 27.0], [1.0, 26.5]], -0.25, 0.1); p.box(T8, 1.3, 3.0, 27.0, 27.15, -0.35, 0.22, true); p.box(T8, 0.2, 4.1, 23.5, 23.68, -0.25, 0.3, true); for (const x of [0.3, 4.0]) p.quad(Y8, [x, top, x > 1 ? 0.1 : -1.6], [x, top, x > 1 ? -1.6 : 0.1], [x, 26, x > 1 ? -1.6 : 0.1], [x, 26, x > 1 ? 0.1 : -1.6]); p.quad(CAP, [0.3, 26.02, 0.05], [4.0, 26.02, 0.05], [4.0, 26.02, -1.6], [0.3, 26.02, -1.6]);
};
/** the restaurant: a dark front under a curved ledge of copper */
pieces.gsSparky = (p) => {
  const a = 4.25, b = 21.08; p.wall('#c3b1a5', a, b, 0, 4.9, [{ x: 12.6, w: 15.7, lo: 0.04, hi: 3.45 }], 0.02, 0.3);
  const n = 6, w = 15.7 / n; for (let k = 0; k < n; k++) { const u = 4.75 + k * w; p.shop('bar', u + 0.06, u + w - 0.06, k % 3 === 1 ? 0.06 : 0.55, 3.4, -0.1, { frame: 'metal#1f3a30', unit: [4.75, 20.45], seed: 0.5, door: k % 3 === 1 }); p.box('metal#1f3a30', u - 0.08, u + 0.08, 0.04, 3.45, -0.16, 0.06); if (k % 3 !== 1) p.box('metal#1f3a30', u, u + w, 0.04, 0.55, -0.16, 0.04, true); }
  for (const [c, half] of [[8.4, 3.6], [17.0, 3.6]]) for (let k = 0; k < 12; k++) { const y = (t: number) => 3.42 + 0.42 * Math.cos((t * Math.PI) / 2) ** 2, [s, t] = [-1 + k / 6, -1 + (k + 1) / 6], [x0, x1] = [c + s * half, c + t * half]; p.quad('metal#2d5e4b', [x0, y(s), 0.75], [x1, y(t), 0.75], [x1, y(t) + 0.12, 0.05], [x0, y(s) + 0.12, 0.05]); p.quad('metal#2d5e4b', [x0, y(s) - 0.1, 0.75], [x1, y(t) - 0.1, 0.75], [x1, y(t), 0.75], [x0, y(s), 0.75]); p.quad('metal#25493c', [x0, y(s) - 0.1, 0.05], [x1, y(t) - 0.1, 0.05], [x1, y(t) - 0.1, 0.75], [x0, y(s) - 0.1, 0.75]); }
  p.text('metal#2a5a4c', 'BAR & GRILL', 7.6, 4.2, 0.4, 0.02, 0.05, 6.2); p.text('metal#2a5a4c', 'RESTAURANT', 17.2, 4.2, 0.48, 0.02, 0.05, 6.2);
};
const odd = (o: object) => ({ 0: null, 2: o, 4: o, 6: o });
const N8: FrontPlan = {
  house: 'r6526922', photos: ['commons:Goldschmiedgasse 14.JPG', 'commons:Goldschmiedgasse 8-IMG 9501.JPG'], shop: -1, open: true, bare: [0], top: 23.5, base: '#c3b1a5', wall: Y8, trim: T8, rough: '#c3c0b6', sashes: WHITE,
  lines: [{ edges: [0], at: S8.at }],
  rows: [
    NONE,
    { y: [4.9, 9.0], at: [6.6, 11.85, 17.6].map((x) => x / 21.08), w: 3.7, lo: 5.75, hi: 7.85, parts: 3, post: 0.1, frame: 0.08, sill: true, sash: [2, 2], face: 'joints', course: 0.45, len: 3, bays: { 1: { w: 1.5, parts: 1 } } },
    { y: [9.0, 13.85], w: 1.2, lo: 10.2, hi: 12.5, frame: 0.16, sill: true, sash: [2, 2], bays: odd({ head: 'segment', posts: 'columns', frieze: 0.35, rise: 0.45, out: 0.42 }) },
    { y: [13.85, 17.9], w: 1.15, lo: 14.6, hi: 16.65, frame: 0.16, sill: true, sash: [2, 2], bays: odd({ head: 'broken', carved: true, frieze: 0.35, rise: 0.4, out: 0.36 }) },
    { y: [17.9, 21.4], w: 1.1, lo: 18.6, hi: 20.35, frame: 0.16, head: 'slab', frieze: 0.1, out: 0.16, sill: false, sash: [2, 2], bays: { 0: { w: 1.3, head: 'none' } } },
    { y: [21.4, 23.5], at: [] },
  ],
  members: [
    S8.put('gsSparky'), S8.put('gsLeft8'), S8.put('gsBay8', 2.15),
    { is: 'belt', y: [4.75, 5.05], d: 0.18 }, { is: 'belt', y: [8.75, 9.3], d: 0.34 }, { is: 'belt', y: [13.65, 13.95], d: 0.2 }, { is: 'belt', y: [17.75, 18.0], d: 0.2 },
    { is: 'quoins', at: [S8.on(0.35), S8.on(3.95)], y: [9.3, 21.4], w: 0.6, d: 0.07, h: 0.45 },
    { is: 'cornice', y: [21.7, 23.5], d: 0.85, under: 'corbels', step: 0.62, roof: CAP },
    { is: 'sign', at: S8.on(12.2), y: 4.6, sign: { w: 1.25, h: 0.95, s: ['SPARKY\'S', 'BAR & GRILL'], m: '#c99a3a', ink: '#24493a' } }, { is: 'sign', at: S8.on(20.4), y: 5.6, sign: { w: 1.7, h: 0.55, s: ['RESTAURANT'], m: '#c99a3a', ink: '#24493a' } },
  ],
};

// ---------------------------------------------------------------- 5
const Y5 = '#b19574', T5 = '#b39a79', R5 = '#aa8c69', S5 = place(0, 27.69, from(1.6, 9, 3.06));
/** reliefs between the windows of the two storeys that have giant pilasters */
pieces.gsReliefs5 = (p) => { for (let k = 1; k < 9; k += 2) stamp(p, 'gs relief', S5.xs[k], 17.75, 0, (q) => { q.box(T5, -0.75, 0.75, -0.62, 0.62, 0, 0.05); q.box(T5, -0.85, 0.85, 0.62, 0.74, 0, 0.14, true); q.detail(0.05, () => { q.ball(T5, [0, 0.05, 0.08], [0.22, 0.3, 0.1], 8); for (const s of [-1, 1]) { curl(q, T5, s * 0.42, 0.18, 0.22, s, 0.05, 0.14); curl(q, T5, s * 0.36, -0.28, 0.17, -s, 0.05, 0.13); for (let j = 0; j < 3; j++) sprig(q, T5, s * 0.2, -0.05 + j * 0.12, s > 0 ? 0.3 + j * 0.4 : Math.PI - 0.3 - j * 0.4, 0.42, 0.16, 0.06, 0.05); } }); }); };
/** stone balcony before the middle windows on two scrolls */
pieces.gsBalcony5 = (p, { x0: x }) => {
  p.box(T5, x - 2.0, x + 2.0, 13.65, 13.95, 0, 1.25, true); p.box(T5, x - 1.9, x + 1.9, 13.45, 13.65, 0, 1.1, true); p.balustrade(T5, x - 1.95, x + 1.95, 13.95, 0.85, 1.05, 0.24, 0.24);
  for (const s of [-1, 1]) { p.add(((q) => { q.balustrade(T5, 0, 0.95, 13.95, 0.85, 0, 0.24, 0.2); return q; })(new Part()), x + s * 1.85, 0, 0.08, -Math.PI / 2); stamp(p, 'gs scroll', x + s * 1.35, 12.2, 0, (q) => { q.prism(T5, [[-0.24, 0], [0.24, 0], [0.24, 1.25], [-0.24, 1.25]], 0, 0.3); for (const [y, z, r] of [[0.98, 0.72, 0.3], [0.28, 0.32, 0.2]] as V3[]) drum(q, T5, 0, y, z, r, 0.24); q.box(T5, -0.24, 0.24, 0.4, 1.25, 0.25, 0.7); q.box(T5, -0.28, 0.28, 1.2, 1.32, 0, 1.05, true); }); }
};
const even = (o: object, n = 9) => Object.fromEntries(Array.from({ length: Math.ceil(n / 2) }, (_, k) => [k * 2, o]));
const N5: FrontPlan = {
  house: 'w110548911', photos: ['commons:Goldschmiedgasse 10.JPG', 'commons:Goldschmiedgasse 05.JPG'], shop: 4.5, top: 26.7, base: '#a9a49b', wall: Y5, trim: T5, rough: R5, sashes: 'sash#6b2c25',
  lines: [{ edges: [0], at: S5.at }],
  rows: [
    { y: [4.5, 8.8], w: 1.45, lo: 5.1, hi: 7.85, frame: 0, sill: false, sash: [2, 2], face: 'joints', course: 0.58, len: 1.7 },
    { y: [8.8, 13.3], w: 1.35, lo: 10.15, hi: 12.55, frame: 0.22, head: 'none', apron: 'balusters', sill: true, sash: [2, 2], face: 'bands', course: 0.36, deep: 0.03 },
    { y: [13.3, 17.4], w: 1.25, lo: 14.45, hi: 16.6, frame: 0.16, sill: true, sash: [2, 2], bays: even({ head: 'gable', posts: 'pilasters', frieze: 0.25, rise: 0.55, out: 0.4, apron: 'balusters' }) },
    { y: [17.4, 21.3], w: 1.2, lo: 18.55, hi: 20.45, frame: 0.16, sill: false, sash: [2, 2], bays: even({ frame: 0.2, carved: true, head: 'crest', frieze: 0.3, out: 0.2 }) },
    { y: [21.3, 26.7], w: 1.1, lo: 22.35, hi: 23.9, frame: 0.16, sill: true, sash: [2, 1] },
  ],
  members: [
    { is: 'belt', y: [8.35, 9.35], d: 0.5, teeth: true }, { is: 'belt', y: [13.1, 13.5], d: 0.26 }, { is: 'belt', y: [13.85, 14.05], d: 0.12 },
    { is: 'pilaster', at: [-1, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.75].map((k) => (k < 0 ? S5.on(0.35) : k > 8 ? S5.on(27.3) : k)), w: 0.62, y: [14.05, 21.2], d: 0.14, order: 'corinthian' },
    { is: 'belt', y: [21.15, 21.75], d: 0.28 }, S5.put('gsReliefs5'), S5.put('gsBalcony5', S5.xs[4]),
    { is: 'cornice', y: [24.6, 26.7], d: 1.05, under: 'corbels', step: 0.72, roof: CAP },
  ],
};
export const fronts: FrontPlan[] = [N4, N6, N8, N5, ...seven.fronts];
