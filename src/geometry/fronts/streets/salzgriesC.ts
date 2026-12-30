import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { none, placed } from './ringKit';

/**
 * Salzgries 15 and 17, two plain houses. 15: white plaster, narrow windows deep in the wall without any frame, thin ledges, blue-grey ground floor with the wooden front of the Fladerei and a big blue 15 over the door.
 * 17: cream house with brown letters of its owner over two storeys of wide windows, dark ground floor with The Look Bar.
 */
/** heights below are over a point 0.69 m under the pavement at the foot of the photographs; the plans' `drop` puts them on the pavement */
const S = 'salzgriesC', at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const dice = (a: number, b: number): number => { const s = Math.sin(a * 78.3 + b * 191.9) * 43758.5453; return s - Math.floor(s); };
const H = (x: number, w: number, lo: number, hi: number): Hole => ({ x, w, lo, hi, arch: false, as: 'none', open: true, ring: 0 });
const span = (a: number, b: number, lo: number, hi: number): Hole => H((a + b) / 2, b - a, lo, hi);

// ---------------------------------------------------------------- no. 15
const L = 28.55, T15 = 26.08, D = 0.36, P = { wall: '#c5c2bd', low: '#a8aeb9', joint: '#9c9a96', ledge: '#6f6e6d', frame: 'sash#bdb9ae', blue: '#707a9e', white: '#dcdad5', wood: '#85583a', wood2: '#6d452c', red: '#592a30', slate: '#2b2c2c', metal: 'metal#6f7579', grey: '#8f949a', dark: '#26282a' };
const mid = Array.from({ length: 8 }, (_, k) => 5.93 + k * 2.353);
interface Floor { y: [number, number]; lo: number; hi: number; wins: { x: number; w: number }[]; joints: boolean }
const thin = mid.map((x) => ({ x, w: 0.97 })), wide = [{ x: 2.52, w: 2.08 }, ...thin, { x: 25.87, w: 2.08 }];
const floors15: Floor[] = [
  { y: [5.02, 9.38], lo: 5.2, hi: 7.42, joints: true, wins: [{ x: 1.54, w: 0.95 }, { x: 3.84, w: 0.95 }, ...thin, { x: 24.65, w: 0.95 }, { x: 26.94, w: 0.95 }] },
  { y: [9.38, 13.45], lo: 9.46, hi: 11.5, joints: true, wins: [{ x: 1.87, w: 0.8 }, { x: 3.25, w: 0.8 }, ...thin, { x: 25.17, w: 0.8 }, { x: 26.52, w: 0.8 }] },
  { y: [13.45, 17.2], lo: 13.56, hi: 15.58, joints: false, wins: wide }, { y: [17.2, 21.2], lo: 17.5, hi: 19.68, joints: false, wins: wide }, { y: [21.2, T15], lo: 21.6, hi: 23.78, joints: false, wins: wide }];
const upper15 = (q: Part): void => {
  floors15.forEach((f, k) => {
    const hs = f.wins.map(({ x, w }) => H(x, w, f.lo, f.hi)); q.wall(P.wall, 0, L, f.y[0], f.y[1], hs, 0, D);
    f.wins.forEach(({ x, w }, i) => {
      const big = w > 1.5, bar = f.hi - (f.hi - f.lo) * 0.36; q.pane({ x, w, lo: f.lo, hi: f.hi }, -D + 0.02, P.frame, 1, 1, 0.085, '#454d50'); q.box(P.frame, x - w / 2, x + w / 2, bar - 0.045, bar + 0.045, -D, -D + 0.08); if (big) for (const s of [-0.24, 0.24]) q.box(P.frame, x + s * w - 0.05, x + s * w + 0.05, f.lo, f.hi, -D, -D + 0.09);
      q.box(P.ledge, x - w / 2, x + w / 2, f.lo - 0.03, f.lo, -D, 0.05); if (!big && dice(i, k) > 0.55) q.box('#cfcdc6', x - w / 2 + 0.09, x + w / 2 - 0.09, f.lo + 0.09, bar - 0.05 - dice(k, i) * 0.7, -D + 0.02, -D + 0.035);
    });
    // joints of the slabs, thin ledges of zinc
    if (f.joints) q.detail(0.03, () => { const cuts = f.wins.flatMap(({ x, w }, i) => { const n = f.wins[i + 1]; return n ? [x + w / 2 + 0.03, (x + w / 2 + n.x - n.w / 2) / 2, n.x - n.w / 2 - 0.03] : []; }); for (const x of [0.5, ...cuts, 28.0]) q.flat(P.joint, x - 0.009, x + 0.009, f.y[0] + 0.02, f.y[1] - 0.05, 0.004); });
  });
  for (const y of [9.38, 13.45]) q.run([[0, 0], [L, 0]], [[0, y - 0.05], [0.09, y - 0.04], [0.1, y - 0.01], [0, y + 0.03]], P.ledge);
  q.run([[0, -0.02], [0, 0], [L, 0], [L, -0.02]], [[0, 25.6], [0.03, 25.62], [0.3, 25.7], [0.34, 25.78], [-0.02, 25.8]], P.wall); q.run([[0, -0.02], [0, 0], [L, 0], [L, -0.02]], [[0.3, 25.76], [0.42, 25.8], [0.46, 25.96], [0.42, 25.99], [-0.3, 26.12]], P.metal);
};
/** wooden front of the Fladerei: x along the house, standing 0.36 before the wall */
const W0 = 16.68, W1 = 25.62, wood = (q: Part): void => at(q, 0, 0.36, (t) => {
  const b = P.wood, d = P.wood2, y0 = -0.75, parts: [number, number][] = [[17.2, 18.5], [19.59, 20.76], [24.06, 25.24]], door: [number, number] = [21.83, 23.06];
  for (const [a, c] of [[W0, door[0]], [door[1], W1]] as [number, number][]) { t.box(d, a, c, y0, -0.2, -0.36, 0.02); t.box(b, a, c, -0.2, 0.6, -0.36, -0.03); t.detail(0.05, () => { const n = Math.round((c - a) / 0.62); for (let k = 0; k < n; k++) { const u = a + ((k + 0.08) * (c - a)) / n, v = a + ((k + 0.92) * (c - a)) / n; for (const [e, f, g, h] of [[u, v, -0.14, -0.08], [u, v, 0.46, 0.52], [u, u + 0.06, -0.08, 0.46], [v - 0.06, v, -0.08, 0.46]]) t.box(b, e, f, g, h, -0.03, 0.0); } }); }
  // posts and panels between the windows, slates on two of them
  const solid: [number, number][] = [[W0, 17.2], [18.5, 19.59], [20.76, 21.83], [23.06, 24.06], [25.24, W1]]; for (const [a, c] of solid) { t.box(b, a, c, 0.6, 3.1, -0.36, -0.05); t.box(d, a, a + 0.07, 0.6, 3.1, -0.05, 0.02); t.box(d, c - 0.07, c, 0.6, 3.1, -0.05, 0.02); t.box(b, a, c, 2.06, 2.16, -0.05, 0.0); if (c - a > 0.8) { t.box(P.slate, a + 0.14, c - 0.14, 0.56, 1.98, -0.05, 0.03); t.detail(0.02, () => { for (let k = 0; k < 7; k++) { const y = 1.8 - k * 0.17, w = (c - a - 0.5) * (0.5 + 0.5 * dice(a, k)); t.flat('#b5b4ae', (a + c) / 2 - w / 2, (a + c) / 2 + w / 2, y - 0.012, y + 0.012, 0.034); } }); at(t, (a + c) / 2, 0, (l) => { l.limb(P.dark, [0, 2.42, 0], [0, 2.46, 0.3], 0.015, 0.015, 4); l.box(P.dark, -0.1, 0.1, 2.32, 2.44, 0.24, 0.38); }); } }
  parts.forEach(([a, c], i) => { t.shop('bar', a, c, 0.68, 2.42, -0.14, { frame: d, seed: 21 + i }); t.box(b, a, c, 0.6, 0.68, -0.2, 0.03); t.box(b, a, c, 2.42, 2.54, -0.2, -0.02); t.pane({ x: (a + c) / 2, w: c - a, lo: 2.54, hi: 3.1 }, -0.14, b, 2, 1, 0.07, '#4a4f4c'); for (const x of [a + 0.04, (a + c) / 2, c - 0.04]) t.box(b, x - 0.045, x + 0.045, 0.66, 2.44, -0.16, -0.05); });
  // open entrance, its door stands back
  t.box(d, door[0], door[1], y0, -0.35, -0.75, 0.0); for (const s of [0, 1]) t.quad(s ? d : b, ...((s ? [[door[1], 3.1, 0], [door[1], 3.1, -0.75], [door[1], -0.4, -0.75], [door[1], -0.4, 0]] : [[door[0], 3.1, -0.75], [door[0], 3.1, 0], [door[0], -0.4, 0], [door[0], -0.4, -0.75]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]])); t.shop('restaurant', door[0], door[1], -0.35, 2.5, -0.74, { frame: d, seed: 27, door: true }); t.pane({ x: (door[0] + door[1]) / 2, w: door[1] - door[0], lo: 2.5, hi: 3.1 }, -0.74, b, 1, 1, 0.07, '#3b3f3c');
  t.box(b, W0, W1, 3.1, 3.86, -0.36, 0.0); t.box(d, W0, W1, 3.08, 3.14, 0, 0.05); t.detail(0.04, () => { for (let x = W0 + 0.02; x < W1; x += 0.995) t.box(d, x - 0.02, x + 0.02, 3.14, 3.84, 0, 0.015); });
  t.run([[W0, -0.36], [W0, 0], [W1, 0], [W1, -0.36]], [[0, 3.82], [0.16, 3.85], [0.18, 3.93], [-0.36, 4.12]], P.metal);
  // the board and its little man with the cap
  t.box(P.red, 21.0, 23.72, 3.13, 3.79, 0, 0.05); t.text(P.white, 'FLADEREI', 22.05, 3.32, 0.3, 0.05, 0.01, 6.3); at(t, 23.2, 0.05, (l) => goblin(l, 3.45, 0.2));
});
const goblin = (l: Part, y: number, r: number): void => { l.arc(P.white, 0, y + r * 0.15, 0, r * 0.95, 0, 0.012, 0, Math.PI, 9); l.box(P.white, -r * 1.3, r * 1.0, y - r * 0.12, y + r * 0.02, 0, 0.012); l.box(P.white, -r * 0.7, r * 0.8, y - r * 0.55, y - r * 0.2, 0, 0.012); for (const s of [-1, 1]) l.box(P.white, s * r * 0.45 - r * 0.12, s * r * 0.45 + r * 0.12, y - r * 0.98, y - r * 0.62, 0, 0.012); };
const ground15 = (q: Part): void => {
  const z = -0.2, open = [span(1.2, 2.53, 0.5, 3.3), span(3.68, 4.83, 2.13, 3.3), span(5.9, 7.15, 2.13, 3.3), span(8.18, 9.32, 0.61, 3.8), span(10.6, 11.64, -0.35, 3.29), span(13.16, 14.06, -0.35, 2.58), span(15.5, 16.4, 0.6, 2.57), span(21.83, 23.06, -0.6, 3.1), span(26.45, 27.63, -0.6, 2.74)], hatch = span(3.75, 7.25, 0.02, 1.88);
  q.wall(P.low, 0, L, 1.98, 4.74, open, 0, 0.3); q.wall(P.low, 0, L, -1.4, 1.98, [...open, hatch], 0, 0.3); q.box('#9da3ae', 0, 16.6, -1.4, 0.1, 0, 0.03);
  q.run([[0, 0], [L, 0]], [[0, 4.6], [0.05, 4.62], [0.08, 4.72], [0.17, 4.78], [0.22, 4.92], [0.24, 4.99], [0, 5.06]], P.low);
  // the closed left part: frosted panes, a hatch under a small roof, a grey door
  for (const [i, h] of open.slice(0, 4).entries()) { const [a, b] = [h.x - h.w / 2, h.x + h.w / 2]; q.box(P.grey, a, b, h.lo - 0.05, h.lo, z, 0.05); if (i === 0 || i === 3) { const m = i ? 2.75 : 1.9; q.shop('restaurant', a, b, h.lo, m, z, { frame: P.grey, seed: 5 + i }); q.box(P.grey, a, b, m, m + 0.07, z, z + 0.06); q.pane({ ...h, lo: m + 0.07 }, z, P.grey, 1, 1, 0.06, '#87959a'); } else q.pane(h, z, P.grey, 1, 1, 0.06, '#87959a'); }
  q.quad('#55595c', [3.75, 0.02, -0.3], [7.25, 0.02, -0.3], [7.25, 1.88, -0.3], [3.75, 1.88, -0.3], 0.8); q.detail(0.03, () => { for (let k = 0; k < 14; k++) q.box('#6d7174', 3.75, 7.25, 0.06 + k * 0.13, 0.13 + k * 0.13, -0.3, -0.27); }); q.box(P.dark, 3.6, 7.4, 1.88, 2.0, 0, 0.42);
  { const h = open[4]; q.box(P.grey, h.x - h.w / 2, h.x + h.w / 2, -0.6, 3.29, z - 0.05, z); q.box('#7d8288', h.x - 0.44, h.x + 0.44, -0.3, 1.95, z, z + 0.03); q.box('#7d8288', h.x - 0.44, h.x + 0.44, 2.1, 3.2, z, z + 0.03); q.ball(P.metal, [h.x + 0.36, 0.75, z + 0.07], 0.04, 6); q.box(P.low, h.x - h.w / 2, h.x + h.w / 2, -1.4, -0.35, -0.3, 0.02); }
  q.box(P.metal, 11.64, 16.62, 2.72, 2.84, 0, 0.68); for (const [a, b] of [[12.8, 14.0], [15.1, 16.28]]) { q.box(P.dark, a, b, 2.92, 3.36, 0, 0.02); for (let k = 0; k < 6; k++) q.box('#a9adb1', a + 0.03, b - 0.03, 2.95 + k * 0.067, 2.985 + k * 0.067, 0.02, 0.05); }
  { const h = open[5]; q.shop('restaurant', h.x - h.w / 2, h.x + h.w / 2, -0.35, 2.58, -0.28, { frame: P.dark, seed: 11, door: true }); q.box(P.low, h.x - h.w / 2, h.x + h.w / 2, -1.4, -0.37, -0.3, 0.02); const g = open[6]; q.pane(g, -0.24, 'sash#c9c7c0', 1, 1, 0.08, '#3d4547'); q.box('sash#c9c7c0', g.x - 0.45, g.x + 0.45, 1.75, 1.84, -0.24, -0.16); q.box(P.grey, g.x - 0.5, g.x + 0.5, 0.54, 0.6, -0.24, 0.06); }
  q.box('#1c1d1e', 14.32, 14.86, 0.92, 1.42, 0, 0.09); q.text(P.white, 'JOLA', 14.59, 1.1, 0.13, 0.09, 0.008, 6.4); q.box('#d08a2b', 12.6, 12.86, 0.95, 1.3, 0, 0.05);
  // house door under the lit box with the number
  { const h = open[8], a = h.x - h.w / 2, b = h.x + h.w / 2, m = 'iron#8e9088', zd = -0.42; q.box(P.low, a, b, -1.4, -0.38, zd, 0.02); q.quad(P.low, [a, 2.74, zd], [a, 2.74, 0], [a, -0.4, 0], [a, -0.4, zd], 0.8); q.quad(P.low, [b, 2.74, 0], [b, 2.74, zd], [b, -0.4, zd], [b, -0.4, 0], 0.8); q.pane({ x: h.x, w: h.w, lo: -0.38, hi: 2.0 }, zd, m, 1, 1, 0.13, '#51584f'); q.box(m, a, b, 2.0, 2.1, zd, zd + 0.06); q.pane({ x: h.x, w: h.w, lo: 2.1, hi: 2.74 }, zd, m, 1, 1, 0.06, '#5a5038'); q.box(m, a, b, -0.38, 0.05, zd, zd + 0.05); q.detail(0.03, () => { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) at(q, h.x + s * 0.13, zd + 0.02, (t) => t.arc(m, 0, 0.35 + k * 0.42, 0.1, 0.125, 0, 0.02, 0, Math.PI * 2, 10)); q.box(m, h.x - 0.012, h.x + 0.012, 0.05, 1.9, zd + 0.02, zd + 0.04); }); q.box(P.dark, h.x - 0.2, h.x + 0.2, 2.2, 2.46, -0.12, 0.06); q.text('#e8d9a8', '15', h.x, 2.27, 0.13, 0.06, 0.008, 6.4); }
  q.box('#b9bbbd', 26.2, 27.66, 2.77, 4.72, 0, 0.16); q.box(P.blue, 26.24, 27.62, 2.81, 4.68, 0.16, 0.18); q.text(P.white, '15', 26.93, 3.02, 1.46, 0.18, 0.012, 6.0); for (const [x, y, w, h] of [[27.95, 1.95, 0.34, 0.24], [27.95, 1.56, 0.34, 0.2], [27.97, 1.14, 0.42, 0.34]]) q.box('#d4d3cf', x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0, 0.03);
  // sign across the pavement, red on both sides
  at(q, 25.92, 0, (t) => { const u = 0.09; t.box('#c9c7c2', -u, u, 2.9, 4.04, 0.16, 1.0); for (const y of [3.1, 3.82]) t.box(P.dark, -0.03, 0.03, y - 0.03, y + 0.03, 0, 0.17); for (const s of [-1, 1]) t.on(s > 0 ? [u, 0.98] : [-u, 0.18], s > 0 ? [u, 0.18] : [-u, 0.98], (l, w) => { l.box(P.red, 0.02, w - 0.02, 2.93, 4.01, 0, 0.012); l.text(P.white, 'FLADEREI', w / 2, 3.12, 0.13, 0.012, 0.008, 6.2); at(l, w / 2, 0.012, (g) => goblin(g, 3.66, 0.22)); }); });
  q.box('#c9c7c2', 22.3, 22.52, 4.22, 4.56, 0, 0.13); q.box('#8d3a35', 22.32, 22.5, 4.22, 4.32, 0.02, 0.14);
};

// ---------------------------------------------------------------- no. 17
const LL = 12.85, T17 = 25.9, C = { wall: '#cbc5b8', low: '#c4beb3', frame: '#b9b4a6', dark: '#5b6165', dark2: '#4c5256', sash: 'sash#d2d0c9', green: '#92a07a', letter: '#7d5446', rail: 'iron#c7c5bd', groove: '#8d887e' };
const X5 = [1.86, 4.2, 6.48, 8.75, 11.1], X2: [number, number][] = [[1.86, 1.36], [6.39, 3.76], [10.95, 1.36]];
const rim = (q: Part, h: Hole, w: number, d: number): void => { const [a, b] = [h.x - h.w / 2, h.x + h.w / 2]; q.box(C.frame, a - w, a, h.lo - w, h.hi + w, 0, d); q.box(C.frame, b, b + w, h.lo - w, h.hi + w, 0, d); q.box(C.frame, a, b, h.hi, h.hi + w, 0, d); q.box(C.frame, a - w * 0.3, b + w * 0.3, h.lo - w, h.lo, 0, d + 0.05); };
const grid = (q: Part, h: Hole, a: number, b: number, y: number, n: number): void => { q.box(C.rail, a, b, y - 0.03, y, -0.03, 0.0); q.detail(0.03, () => { for (let k = 1; k < n; k++) { const x = a + ((b - a) * k) / n; q.box(C.rail, x - 0.008, x + 0.008, h.lo + 0.03, y - 0.02, -0.02, -0.006); } q.box(C.rail, a, b, h.lo + 0.05, h.lo + 0.07, -0.025, -0.005); }); };
const upper17 = (q: Part): void => {
  for (const [k, y0, y1, lo, hi, w] of [[0, 20.2, T17, 21.05, 23.3, 1.02], [1, 16.3, 20.2, 17.15, 19.34, 1.02], [2, 13.1, 16.3, 13.24, 15.42, 1.26]]) {
    const hs = X5.map((x) => H(x, w, lo, hi)); q.wall(C.wall, 0, LL, y0, y1, hs, 0, 0.26);
    hs.forEach((h, i) => { const bar = lo + (hi - lo) * 0.66; q.pane(h, -0.22, C.sash, 1, 1, 0.09, '#59605f'); q.box(C.sash, h.x - w / 2, h.x + w / 2, bar - 0.05, bar + 0.05, -0.22, -0.13); q.box(C.sash, h.x + w * 0.16, h.x + w * 0.16 + 0.09, lo, bar, -0.22, -0.13); rim(q, h, k === 2 ? 0.15 : 0.07, k === 2 ? 0.07 : 0.03); if (k === 2) for (const y of [lo + 0.22, lo + 0.4]) q.box(C.rail, h.x - w / 2, h.x + w / 2, y - 0.012, y + 0.012, -0.05, -0.025); if (dice(i, k + 7) > 0.35) q.box('#d5d4cf', h.x - w / 2 + 0.1, h.x + w * 0.14, lo + 0.1, bar - 0.06, -0.205, -0.19); });
  }
  q.run([[0, 0], [LL, 0]], [[0, 12.9], [0.08, 12.93], [0.1, 13.02], [0.19, 13.06], [0.2, 13.12], [0, 13.18]], C.frame);
  for (const [k, y0, y1, lo, hi] of [[0, 8.05, 13.1, 8.82, 11.32], [1, 4.8, 8.05, 5.0, 7.32]]) {
    const hs = X2.map(([x, w]) => H(x, w, lo, hi)); q.wall(C.low, 0, LL, y0, y1, hs, 0, 0.26);
    for (const h of hs) { const a = h.x - h.w / 2, b = h.x + h.w / 2, posts = h.w > 2 ? [a + h.w * 0.19, a + h.w * 0.715] : []; q.pane(h, -0.22, C.sash, 1, 1, 0.1, k ? '#6d7560' : '#5d6463'); for (const x of posts) q.box(C.sash, x - 0.06, x + 0.06, lo, hi, -0.22, -0.11); rim(q, h, 0.15, 0.07); const e = [a, ...posts, b]; for (let i = 0; i + 1 < e.length; i++) if (k) q.box(C.green, e[i] + 0.11, e[i + 1] - 0.11, lo + 0.12, hi - 0.1, -0.205, -0.19); grid(q, h, a, b, lo + (hi - lo) * 0.34, Math.round(h.w / 0.13)); }
    // wide joints of the plaster, stopping at the frames
    q.detail(0.03, () => { for (const y of k ? [5.95, 7.2] : [8.25, 9.4, 10.55, 11.7]) { const cut = [0, ...(y > lo - 0.15 && y < hi + 0.15 ? X2.flatMap(([x, w]) => [x - w / 2 - 0.15, x + w / 2 + 0.15]) : []), LL]; for (let i = 0; i < cut.length; i += 2) { q.flat(C.groove, cut[i], cut[i + 1], y - 0.014, y + 0.014, 0.004); q.flat('#d6d1c6', cut[i], cut[i + 1], y - 0.024, y - 0.014, 0.004); } } });
  }
  for (const [c, x] of [['K', 1.62], ['.', 1.98], ['L', 2.47], ['.', 2.86], ['W', 3.5], ['E', 4.3], ['I', 4.98], ['S', 5.67], ['S', 6.38], ['E', 7.15], ['N', 7.92], ['B', 8.73], ['E', 9.47], ['C', 10.23], ['K', 11.0]] as [string, number][]) q.text(C.letter, c, x, 12.14, 0.36, 0.03, 0.05, 6.4, true);
  // coved cornice with a gutter
  const path: Pt2[] = [[0, -0.4], [0, 0], [LL, 0], [LL, -0.4]]; q.run(path, [[0, 24.5], [0.06, 24.52], [0.08, 24.66], [0.14, 24.72], [0.24, 24.95], [0.44, 25.2], [0.66, 25.32], [0.7, 25.36], [0.7, 25.54], [0, 25.56]], C.wall); q.run(path, [[0.66, 25.52], [0.78, 25.56], [0.84, 25.72], [0.8, 25.76], [-0.1, 25.98]], P.metal);
};
const ground17 = (q: Part): void => {
  const door = span(0.99, 2.7, -0.6, 3.55), shop = span(4.26, 8.1, 0.36, 3.58), side = span(10.06, 11.58, -0.6, 3.58); q.wall(C.dark, 0, LL, -1.4, 4.8, [door, shop, side], 0, 0.34); q.box(C.dark, 0, LL, 4.76, 4.82, 0, 0.03);
  for (const h of [door, shop, side]) { const [a, b] = [h.x - h.w / 2, h.x + h.w / 2], y = Math.max(h.lo, -0.6), w = 0.13; q.box(C.dark, a - w, a, y, h.hi + w, 0, 0.05); q.box(C.dark, b, b + w, y, h.hi + w, 0, 0.05); q.box(C.dark, a, b, h.hi, h.hi + w, 0, 0.05); }
  q.detail(0.03, () => { for (const y of [0.62, 1.55, 2.48, 3.4]) { const c = [0, 0.86, 2.83, 4.13, 8.23, 9.93, 11.71, LL]; for (let i = 0; i < c.length; i += 2) q.flat('#3d4246', c[i], c[i + 1], y - 0.014, y + 0.014, 0.004); } }); q.box('#6e7477', 0, 0.86, -1.4, -0.12, 0, 0.06); q.box('#6e7477', 2.83, 4.13, -1.4, -0.12, 0, 0.06); q.box('#6e7477', 8.23, 9.93, -1.4, -0.12, 0, 0.06); q.box('#6e7477', 11.71, LL, -1.4, -0.12, 0, 0.06);
  // deep niche with the old house door: carved wood, iron scrolls before the light over it
  { const [a, b] = [0.99, 2.7], z = -1.0, m = '#3f2c22', x = (a + b) / 2; q.quad(C.dark, [a, 3.55, z], [a, 3.55, 0], [a, -0.4, 0], [a, -0.4, z], 0.7); q.quad(C.dark, [b, 3.55, 0], [b, 3.55, z], [b, -0.4, z], [b, -0.4, 0], 0.7); q.quad(C.dark, [b, 3.55, z], [b, 3.55, 0], [a, 3.55, 0], [a, 3.55, z], 0.5); q.box('#77777a', a, b, -1.4, -0.36, z, 0.03); q.box(m, a, b, -0.36, 2.35, z - 0.08, z); q.box(m, a, b, 2.35, 2.47, z, z + 0.09); q.box(m, x - 0.05, x + 0.05, -0.36, 2.35, z, z + 0.06); for (const s of [-1, 1]) for (const [y0, y1] of [[-0.25, 0.4], [0.55, 2.2]]) { const c = x + s * 0.42; for (const [e, f, g, h] of [[c - 0.32, c + 0.32, y0, y0 + 0.07], [c - 0.32, c + 0.32, y1 - 0.07, y1], [c - 0.32, c - 0.25, y0, y1], [c + 0.25, c + 0.32, y0, y1]]) q.box('#4e382c', e, f, g, h, z, z + 0.035); } q.pane({ x, w: b - a, lo: 2.47, hi: 3.55 }, z, m, 1, 1, 0.07, '#3a3b36'); q.detail(0.04, () => { for (const s of [-1, 1]) for (const [u, v, r] of [[0.22, 3.0, 0.2], [0.58, 2.76, 0.15], [0.58, 3.24, 0.15]]) at(q, x + s * u, z + 0.03, (t) => t.arc('iron#1f2021', 0, v, r - 0.025, r, 0, 0.025, 0, Math.PI * 2, 12)); }); q.box('#8b7440', b - 0.03, b, 0.9, 1.4, -0.7, -0.3); q.box('#b9babb', b - 0.03, b, 0.3, 0.8, -0.55, -0.35); }
  // the bar: wide pane with a vent in its light, the board with lamps over it
  { const m = 'metal#3a3e41', z = -0.24; q.box(C.dark, 4.26, 8.1, -1.4, 0.34, -0.34, 0.07); q.shop('bar', 4.26, 6.08, 0.4, 2.8, z, { frame: m, seed: 41 }); q.shop('bar', 6.16, 8.1, 0.4, 2.8, z, { frame: m, seed: 42 }); q.box(m, 6.06, 6.18, 0.36, 3.58, z, z + 0.09); q.box(m, 4.26, 8.1, 2.8, 2.9, z, z + 0.1); q.pane(span(6.18, 8.1, 2.9, 3.58), z, m, 1, 1, 0.07, '#3c4243'); q.box('#7e8280', 4.32, 6.02, 2.94, 3.52, z, z + 0.03); for (let k = 0; k < 7; k++) q.box('#5e6261', 4.34, 6.0, 2.97 + k * 0.079, 3.0 + k * 0.079, z + 0.03, z + 0.07); q.box(m, 4.26, 8.1, 0.34, 0.42, z, 0.05); }
  at(q, 0, 0.05, (t) => { t.box(C.dark2, 3.87, 8.77, 3.76, 4.55, -0.05, 0.05); const w = '#d9d9d5', y = 3.94, h = 0.4; [['T', 4.13], ['H', 4.45], ['E', 4.78], ['L', 5.38], ['K', 6.92], ['B', 7.5], ['A', 7.86], ['R', 8.22]].forEach(([c, x]) => t.text(w, c as string, x as number, y, h, 0.05, 0.02, 6.4)); for (const x of [5.92, 6.42]) t.arc(w, x, y + 0.09, 0, 0.09, 0.05, 0.07, 0, Math.PI * 2, 12); for (let k = 0; k < 6; k++) stamp(t, 'look lamp', 4.5 + k * 0.78, 0, 0, (l) => { l.limb(P.dark, [0, 4.6, 0], [0, 4.72, 0.3], 0.014, 0.014, 4); l.box(P.dark, -0.09, 0.09, 4.58, 4.7, 0.27, 0.4); }); });
  { const [a, b] = [10.06, 11.58], z = -0.9, x = (a + b) / 2; q.quad(C.dark, [a, 3.58, z], [a, 3.58, 0], [a, -0.45, 0], [a, -0.45, z], 0.6); q.quad(C.dark, [b, 3.58, 0], [b, 3.58, z], [b, -0.45, z], [b, -0.45, 0], 0.6); q.box('#77777a', a, b, -1.4, -0.42, z, 0.03); q.shop('bar', a, b, -0.42, 2.7, z, { frame: P.dark, seed: 47, door: true }); q.box(C.dark, a, b, 2.7, 3.58, z, -0.08); q.box('#9da1a2', x - 0.3, x + 0.1, 2.98, 3.32, -0.08, -0.05); q.quad(C.dark, [b, 2.7, z], [b, 2.7, -0.08], [a, 2.7, -0.08], [a, 2.7, z], 0.4); }
  q.box('#2b4371', 1.68, 1.98, 3.86, 4.1, 0, 0.03); q.text('#d9dadb', '17', 1.83, 3.94, 0.11, 0.03, 0.006, 6.4); for (const [a, b, c, d, m] of [[0.16, 0.77, 1.6, 1.86, '#d6d6d3'], [0.25, 0.77, 0.62, 1.14, '#d6d6d3'], [2.86, 3.32, 0.62, 1.12, '#b4b3b2'], [3.39, 3.87, 0.6, 1.12, '#8f7638']] as [number, number, number, number, string][]) q.box(m, a, b, c, d, 0, 0.035);
};
const plan = (id: string, top: number, wall: string, pieces: string[], photos: string[]): FrontPlan => ({ house: id, photos, shop: -1, open: true, top, drop: [-0.69, top], wall, trim: wall, sashes: 'sash#c9c7c0', lines: [{ edges: [id === 'context-2057' ? 4 : 3], at: [] }], rows: [none], members: placed(S, pieces.map((p): [string, number] => [p, 0])) });
export const frontsC: FrontPlan[] = [plan('context-2057', T15, P.wall, ['Up15', 'Low15', 'Wood'], ['commons:Miethaus Salzgries 15, Vienna.jpg']), plan('context-2044', T17, C.wall, ['Up17', 'Low17'], ['commons:Miethaus Salzgries 17, Vienna.jpg', 'commons:Miethaus Salzgries 15, Vienna.jpg'])];
export const salzgriesC: Pieces = { [`${S}Up15`]: upper15, [`${S}Low15`]: ground15, [`${S}Wood`]: wood, [`${S}Up17`]: upper17, [`${S}Low17`]: ground17 };
