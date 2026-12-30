import type { FrontPlan, Pieces } from '../plan';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { NONE, place } from './lineKit';
import * as fleischmarkt6 from './bauernmarktCorner';
import * as white from './bauernmarktWhite';

/** The two new hotels at the Lichtensteg: the dark Topazz with its oval windows, and the white Lamée over the Café Bloom. */
export const pieces: Pieces = { ...fleischmarkt6.pieces, ...white.pieces };

// ---------------------------------------------------------------- Hotel Topazz: one skin of small brown tiles from the Kramergasse round into the Lichtensteg, s metres along it
const SKIN = 'marble#51443f', RING = 'metal#36383c', BLACK = 'metal#17181a', GOLD = 'metal#a5814a', TOP = 24.8;
const [A6, U6, N6]: [Pt2, Pt2, Pt2] = [[263.58, -455.99], [0.5998, -0.8004], [0.8004, 0.5998]];
/** a place in the city in the frame of the Kramergasse side */
const local = (x: number, z: number): Pt2 => { const [a, b] = [x - A6[0], z - A6[1]]; return [a * U6[0] + b * U6[1], a * N6[0] + b * N6[1]]; };
const F = 10.07, TURN = 1.487, R = 1.91, ARC = R * TURN, LONG = F + ARC + 8.06, L0 = F + ARC;
/** the outline and the way it faces, s metres from the left end */
const spotAt = (s: number): [Pt2, Pt2] => {
  const t = Math.max(0, Math.min(TURN, (s - F) / R)), n: Pt2 = [Math.sin(t), Math.cos(t)], q: Pt2 = [F + Math.sin(t) * R, (Math.cos(t) - 1) * R], over = s < F ? s - F : Math.max(0, s - L0);
  return [[q[0] + Math.cos(t) * over, q[1] - Math.sin(t) * over], n];
};
const on = (s: number, y: number, d: number): V3 => { const [q, n] = spotAt(s); return [q[0] + n[0] * d, y, q[1] + n[1] * d]; };
const flatOn = (p: Part, a: number, b: number, d: number, draw: (q: Part, long: number) => void): void => { const [u, v] = [on(a, 0, d), on(b, 0, d)]; p.on([u[0], u[2]], [v[0], v[2]], draw); };
/** the same along the bend, piece by piece */
const along = (p: Part, a: number, b: number, d: number, draw: (q: Part, long: number, s: number) => void): void => {
  const cut = [a, ...Array.from({ length: 13 }, (_, k) => F + (ARC * k) / 12).filter((s) => s > a + 0.01 && s < b - 0.01), b];
  for (let k = 0; k + 1 < cut.length; k++) flatOn(p, cut[k], cut[k + 1], d, (q, long) => draw(q, long, cut[k]));
};
/** oval windows: middle, height, and where the post stands */
const OVALS: Array<[number, number, number?]> = [
  ...Array.from({ length: 8 }, (_, k) => [[3.9, 23.1 - k * 2.7, 0.3], [7.05, 23.1 - k * 2.7, 0.3]] as Array<[number, number, number]>).flat(),
  ...[23.1, 17.7, 12.3, 6.95].map((y): [number, number] => [11.5, y]),
  ...[20.7, 15.3, 9.9].map((y): [number, number, number] => [L0 + 2.19, y, -0.42]), ...[23.3, 17.9, 12.5, 7.1].map((y): [number, number, number] => [L0 + 4.72, y, 0.45]), ...[20.6, 15.2, 9.8].map((y): [number, number, number] => [L0 + 6.55, y, -0.36]),
];
const [OA, OB] = [1.32, 0.98];
/** lower end of the tiles: over the glass of the ground floor, then up in a double bend round the corner */
const hem = (s: number): number => {
  if (s <= 9.1) return 2.75;
  if (s >= 12.2) return 5.4;
  const line = 2.75 + (2.65 * (s - 9.1)) / 3.1, bend = s < 10.25 ? 3.95 - 1.2 * Math.sqrt(1 - ((s - 9.1) / 1.15) ** 2) : 3.95 + 1.45 * Math.sqrt(1 - ((12.2 - s) / 1.95) ** 2);
  return bend * 0.85 + line * 0.15;
};
const skin = (p: Part): void => p.curve(() => {
  const cut = new Set<number>([1.95, LONG]);
  for (let k = 0; k <= 12; k++) cut.add(F + (ARC * k) / 12);
  for (let k = 0; k <= 8; k++) { cut.add(9.1 + 1.15 * Math.sin((k / 8) * Math.PI / 2)); cut.add(10.25 + 1.95 * (1 - Math.cos((k / 8) * Math.PI / 2))); }
  for (const [s] of OVALS) for (let k = 0; k <= 16; k++) cut.add(s - Math.cos((Math.PI * k) / 16) * (OA - 0.1));
  const xs = [...cut].sort((a, b) => a - b).filter((s, i, l) => !i || s - l[i - 1] > 1e-4);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]], mid = (a + b) / 2, half = (s: number, c: number) => (OB - 0.1) * Math.sqrt(Math.max(0, 1 - ((s - c) / (OA - 0.1)) ** 2));
    let [ya, yb] = [hem(a), hem(b)];
    for (const [c, y] of OVALS.filter(([c]) => Math.abs(mid - c) < OA - 0.1).sort((u, v) => u[1] - v[1])) {
      p.quad(SKIN, on(a, ya, 0), on(b, yb, 0), on(b, y - half(b, c), 0), on(a, y - half(a, c), 0));
      [ya, yb] = [y + half(a, c), y + half(b, c)];
    }
    p.quad(SKIN, on(a, ya, 0), on(b, yb, 0), on(b, TOP, 0), on(a, TOP, 0));
    // lower edge with a strip of dark metal
    p.quad(BLACK, on(a, hem(a), -0.34), on(b, hem(b), -0.34), on(b, hem(b), 0.02), on(a, hem(a), 0.02));
    p.quad(RING, on(a, hem(a), 0.02), on(b, hem(b), 0.02), on(b, hem(b) + 0.06, 0.02), on(a, hem(a) + 0.06, 0.02));
  }
});
const oval = (p: Part, s: number, y: number, post?: number): void => {
  const n = 32, e = (k: number, r: number, d: number): V3 => { const t = (2 * Math.PI * k) / n; return on(s + Math.cos(t) * (OA - r), y + Math.sin(t) * (OB - r), d); };
  p.curve(() => { for (let k = 0; k < n; k++) p.quad(RING, e(k, 0, -0.05), e(k + 1, 0, -0.05), e(k + 1, 0, 0.26), e(k, 0, 0.26)); });
  p.curve(() => { for (let k = 0; k < n; k++) p.quad(RING, e(k, 0, 0.26), e(k + 1, 0, 0.26), e(k + 1, 0.21, 0.26), e(k, 0.21, 0.26)); });
  p.curve(() => { for (let k = 0; k < n; k++) p.quad(RING, e(k, 0.21, 0.26), e(k + 1, 0.21, 0.26), e(k + 1, 0.21, -0.12), e(k, 0.21, -0.12), 0.8); });
  p.detail(0.03, () => { for (let k = 1; k < n; k += 3) { const t = (2 * Math.PI * k) / n, [c, h] = [s + Math.cos(t) * (OA - 0.105), y + Math.sin(t) * (OB - 0.105)]; p.quad('metal#8b8d90', on(c - 0.016, h - 0.016, 0.264), on(c + 0.016, h - 0.016, 0.264), on(c + 0.016, h + 0.016, 0.264), on(c - 0.016, h + 0.016, 0.264)); } });
  along(p, s - OA + 0.15, s + OA - 0.15, -0.1, (q, long) => q.pane({ x: long / 2, w: long, lo: y - OB + 0.15, hi: y + OB - 0.15 }, 0, RING, 1, 0, 0));
  if (post === undefined) return;
  const h = (OB - 0.2) * Math.sqrt(1 - (post / (OA - 0.2)) ** 2);
  flatOn(p, s + post - 0.05, s + post + 0.05, -0.1, (q, long) => q.box(BLACK, 0, long, y - h, y + h, 0, 0.06));
};
/** clipped ball of box in a dark pot */
const pot = (p: Part, x: number, z: number, y: number, k = 1): void => {
  p.lathe('#26272a', [[0.2 * k, y], [0.29 * k, y + 0.2 * k], [0.3 * k, y + 0.42 * k], [0.25 * k, y + 0.5 * k], [0.21 * k, y + 0.5 * k], [0, y + 0.47 * k]], x, z, 14);
  stamp(p, `lt box ${k}`, x, y + 0.72 * k, z, (q) => { for (let i = 0; i < 260; i++) { const a = i * 2.39996, h = 1 - (2 * (i + 0.5)) / 260, r = Math.sqrt(1 - h * h), R0 = (0.31 + 0.035 * Math.sin(i * 12.9)) * k, c: V3 = [Math.cos(a) * r * R0, h * R0 * 0.92, Math.sin(a) * r * R0], w = 0.055 * k, t = i * 1.7, u: V3 = [-Math.sin(a) * Math.cos(t) * w, Math.sin(t) * w, Math.cos(a) * Math.cos(t) * w], v: V3 = [-h * Math.cos(a) * w * 0.8, r * w * 0.8, -h * Math.sin(a) * w * 0.8]; q.tri(i % 3 ? '#3f5a2c' : '#567338', [c[0] - u[0], c[1] - u[1], c[2] - u[2]], [c[0] + u[0], c[1] + u[1], c[2] + u[2]], [c[0] + v[0], c[1] + v[1], c[2] + v[2]], 0.75 + 0.25 * h); } q.lathe('#2c3f20', [[0.001, -0.26 * k], [0.24 * k, -0.12 * k], [0.27 * k, 0.05 * k], [0.16 * k, 0.22 * k], [0.001, 0.26 * k]], 0, 0, 10); });
};
pieces.liTopazz = (p) => {
  skin(p);
  for (const [s, y, post] of OVALS) oval(p, s, y, post);
  // joints of the tiled fields every second storey
  p.detail(0.02, () => { for (const y of [19.1, 13.7, 8.3]) for (let k = 0; k < 30; k++) { const [a, b] = [2 + ((LONG - 2) * k) / 30, 2 + ((LONG - 2) * (k + 1)) / 30]; if (OVALS.some(([s, h]) => Math.abs(y - h) < OB + 0.02 && b > s - OA && a < s + OA)) continue; p.quad('#241e1d', on(a, y - 0.008, 0.004), on(b, y - 0.008, 0.004), on(b, y + 0.008, 0.004), on(a, y + 0.008, 0.004)); } });
  // far end in the Kramergasse: a slot from top to bottom with a window in every storey between black sheets
  p.box(BLACK, 0, 0.16, 0, TOP, -0.6, 0.02, true); p.quad(SKIN, [1.95, 2.75, 0], [1.95, 2.75, -0.55], [1.95, TOP, -0.55], [1.95, TOP, 0], 0.8);
  for (let k = 0; k < 8; k++) { const y = 23.1 - k * 2.7, w: Win = { x: 1.05, w: 1.5, lo: y - 0.75, hi: y + 0.75 }; p.wall(BLACK, 0.16, 1.95, Math.max(2.75, y - 1.35), k ? y + 1.35 : TOP, [w], -0.42, 0.1); p.pane(w, -0.5, RING, 1, 0, 0.05); }
  p.box(BLACK, 0.16, 1.95, 2.55, 2.75, -0.5, 0, true);
  // ground floor all of glass, a black foot, posts, a black board of glass over it
  along(p, 0.16, L0 + 3.75, -0.2, (q, long, s) => { q.shop('hotel', 0, long, 0.32, 2.75, 0, { frame: '#1a1b1d', unit: [-s, L0 + 3.75 - s], seed: 0.37, floor: 0.1 }); q.box(BLACK, 0, long, 0, 0.32, -0.1, 0.06, true); q.box(BLACK, 0, long, 2.7, 2.78, 0, 0.05); });
  for (const s of [0.2, 1.95, 3.6, 5.3, 7.0, 8.7, 10.1, 11.5, L0, L0 + 1.55, L0 + 3.75]) flatOn(p, s - 0.03, s + 0.03, -0.2, (q, long) => q.box(BLACK, 0, long, 0.3, 2.75, 0, 0.05));
  along(p, 9.1, LONG, -0.18, (q, long, s) => { const top = Math.min(3.72, hem(s + long) + 0.3); if (top > 2.8) q.box('glass#0f1012', 0, long, 2.7, top, -0.05, 0.06); });
  along(p, 10.2, L0 + 0.12, -0.18, (q, long) => { q.pane({ x: long / 2, w: long, lo: 3.72, hi: 5.4 }, 0, BLACK, 1, 0, 0); });
  flatOn(p, 10.2, 10.24, -0.2, (q) => q.box(BLACK, 0, 0.05, 3.7, 5.4, 0, 0.06));
  flatOn(p, L0, LONG, -0.16, (q, long) => {
    const w: Win[] = [[0.2, 1.42], [1.72, 2.7], [2.8, 3.95], [4.2, 5.12], [5.22, 6.18], [6.3, 7.22]].map(([a, b], k) => ({ x: (a + b) / 2, w: b - a, lo: 3.82 + (k % 2) * -0.04, hi: 5.3 }));
    q.wall(BLACK, 0, long, 3.72, 5.4, w, 0, 0.1); w.forEach((v, k) => q.pane(v, -0.06, BLACK, 1, 0, k % 2 ? 0.02 : 0.09));
    for (const x of [2.72, 6.3]) q.box('#33363a', x - 0.008, x + 0.008, 2.78, 3.72, 0.03, 0.036); q.box('#33363a', 0, long, 3.71, 3.725, 0.03, 0.05);
    // the way in with a heavy curtain, a pane beside it, louvres at the end
    q.box(BLACK, 3.78, 4.42, 0, 2.76, -0.5, 0.02, true); q.box(BLACK, 5.55, 6.02, 0, 2.76, -0.5, 0.02, true); q.box(BLACK, 4.42, 5.55, 2.35, 2.76, -0.5, -0.02, true);
    const fold = (x: number): number => -0.42 + 0.05 * Math.sin(x * 34); q.curve(() => { for (let k = 0; k < 26; k++) { const [a, b] = [4.42 + (1.13 * k) / 26, 4.42 + (1.13 * (k + 1)) / 26]; q.quad('#5a4630', [a, 0.04, fold(a)], [b, 0.04, fold(b)], [b, 2.35, fold(b)], [a, 2.35, fold(a)], 0.7); } });
    q.box('#1c1c1e', 4.42, 5.55, 0, 0.05, -0.5, 0.05); q.box('metal#aeb1b3', 5.72, 5.84, 1.3, 1.62, 0.02, 0.035); q.detail(0.02, () => q.text('sash#c8c9ca', 'HOTEL TOPAZZ', 5.78, 1.72, 0.04, 0.022, 0.002, 5.6));
    q.shop('hotel', 6.02, 6.95, 0.32, 2.75, -0.04, { frame: '#1a1b1d', seed: 0.6 }); q.box(BLACK, 6.02, 6.95, 0, 0.32, -0.1, 0.05, true);
    q.box(BLACK, 6.95, long, 0, 2.76, -0.1, 0, true); q.detail(0.04, () => { for (let y = 0.12; y < 2.6; y += 0.085) q.quad('metal#26272a', [7.06, y, 0.045], [7.95, y, 0.045], [7.95, y + 0.07, 0.01], [7.06, y + 0.07, 0.01]); }); for (const x of [7.0, 7.98]) q.box(BLACK, x - 0.05, x + 0.05, 0, 2.7, 0, 0.06);
    // striped awning over the door
    const [a, b, y0, y1, d] = [3.55, 6.15, 3.42, 2.82, 1.15], n = 24, tone = (k: number): Mat => (k % 2 ? '#25262a' : '#cbc8c1');
    for (let k = 0; k < n; k++) { const [u, v] = [a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n]; q.quad(tone(k), [u, y1, d], [v, y1, d], [v, y0, 0.02], [u, y0, 0.02]); q.quad(tone(k), [v, y1 - 0.01, d], [u, y1 - 0.01, d], [u, y0 - 0.01, 0.02], [v, y0 - 0.01, 0.02], 0.7); q.prism(tone(k), [[u, y1 - 0.13], [(u + v) / 2, y1 - 0.17], [v, y1 - 0.13], [v, y1], [u, y1]], d - 0.005, d + 0.005); q.quad(tone(k), [v, y1 - 0.14, d - 0.01], [u, y1 - 0.14, d - 0.01], [u, y1, d - 0.01], [v, y1, d - 0.01], 0.8); }
    for (const [x, s] of [[a, 1], [b, -1]]) for (let k = 0; k < 10; k++) { const [u, v] = [0.02 + ((d - 0.02) * k) / 10, 0.02 + ((d - 0.02) * (k + 1)) / 10], h = (z: number) => y0 + ((y1 - y0) * (z - 0.02)) / (d - 0.02), c: V3[] = [[x, y1 - 0.13, u], [x, y1 - 0.13, v], [x, h(v), v], [x, h(u), u]]; q.quad(tone(k), c[0], c[1], c[2], c[3], 0.9); q.quad(tone(k), c[1], c[0], c[3], c[2], 0.8); void s; }
    pot(q, 3.95, 0.62, 0); pot(q, 6.3, 0.62, 0);
  });
  // gold letters that follow the bend
  [...'HOTEL TOPAZZ'].forEach((c, k) => { if (c !== ' ') flatOn(p, 10.72 + k * 0.385 - 0.2, 10.72 + k * 0.385 + 0.2, -0.13, (q, long) => q.text(GOLD, c, long / 2, 2.98, 0.4, 0.02, 0.03, 6.4)); });
  // roof terrace: metal edge, rail of glass, boards, the glazed pavilion with its plant on top
  p.curve(() => { for (let k = 0; k < 40; k++) { const [a, b] = [(LONG * k) / 40, (LONG * (k + 1)) / 40]; for (const [y0, d0, y1, d1] of [[TOP - 0.16, 0.05, TOP + 0.03, 0.05], [TOP + 0.03, 0.05, TOP + 0.05, -0.35], [TOP - 0.16, 0, TOP - 0.16, 0.05]]) p.quad('metal#8a8d90', on(a, y0, d0), on(b, y0, d0), on(b, y1, d1), on(a, y1, d1)); } });
  along(p, 0.1, LONG, -0.12, (q, long) => { q.flat('clear#cfdad6', 0, long, TOP + 0.1, TOP + 1.12, 0); q.quad('clear#cfdad6', [long, TOP + 0.1, -0.01], [0, TOP + 0.1, -0.01], [0, TOP + 1.12, -0.01], [long, TOP + 1.12, -0.01]); q.box('metal#5a5d60', 0, long, TOP + 1.12, TOP + 1.16, -0.03, 0.02, true); });
  for (let k = 0; k <= 15; k++) { const s = 0.12 + ((LONG - 0.2) * k) / 15; flatOn(p, s - 0.03, s + 0.03, -0.15, (q, long) => q.box('metal#5a5d60', 0, long, TOP, TOP + 1.14, -0.03, 0.02, true)); }
  const back = ([[263.34, -471.96], [261.68, -469.88], [252.66, -458.43], [258.76, -453.9], [261.54, -457.55], [263.58, -455.99]] as Pt2[]).map(([x, z]) => local(x, z)), rim = Array.from({ length: 25 }, (_, k): Pt2 => { const c = on(k < 1 ? 0.02 : k > 23 ? LONG : F - 0.5 + ((ARC + 1) * (k - 1)) / 22, 0, -0.02); return [c[0], c[2]]; });
  p.volume([...rim, ...back.slice(0, 2), ...back.slice(4)], TOP - 0.3, TOP - 0.02, '#8d8478', '#4a403d');
  // sides over the lower roofs of the neighbours
  for (const [a, b] of [[back[0], back[1]], [back[4], back[5]]]) p.on(a, b, (q, long) => q.flat('#4a403d', 0, long, TOP - 4, TOP, 0.01));
  // dark core, so that no light falls through the house
  const core = Array.from({ length: 11 }, (_, k): Pt2 => { const c = on([0.05, F, ...Array.from({ length: 7 }, (_, i) => F + (ARC * (i + 1)) / 8), L0, LONG - 0.05][k], 0, -0.75); return [c[0], c[2]]; }); p.volume([...core, ...back.slice(0, 2), ...back.slice(4)], 0, TOP - 0.3, '#2a2625', '#2a2625');
  const inner = ([[261.68, -469.88], [266.3, -466.0], [266.72, -465.4], [266.84, -464.73], [266.62, -464.25], [261.54, -457.55]] as Pt2[]).map(([x, z]) => local(x, z)).reverse();
  for (let k = 0; k + 1 < inner.length; k++) p.on(inner[k], inner[k + 1], (q, long) => { const n = Math.max(1, Math.round(long / 1.5)); for (let i = 0; i < n; i++) { const v: Win = { x: (long * (i + 0.5)) / n, w: long / n, lo: TOP, hi: 27.45 }; q.pane(v, 0, BLACK, 1, 0, 0.06); q.box(BLACK, (long * i) / n - 0.04, (long * i) / n + 0.04, TOP, 27.45, 0, 0.08); } q.box(BLACK, 0, long, 27.4, 27.6, -0.1, 0.2, true); q.box(SKIN, -0.1, long + 0.1, 27.6, 28.25, -0.2, 0.32, true); q.box('metal#8a8d90', -0.1, long + 0.1, 28.25, 28.31, -0.2, 0.35, true); });
  const [tow, room] = [[[252.66, -458.43], [258.76, -453.9], [261.54, -457.55], [257.9, -462.3], [255.4, -461.8]] as Pt2[], [[261.68, -469.88], ...[[266.59, -465.75], [266.84, -464.73], [261.54, -457.55]] as Pt2[], [252.66, -458.43]] as Pt2[]].map((l) => l.map(([x, z]) => local(x, z)));
  p.volume(room, 27.5, 28.28, '#a39d92', '#4a403d'); for (const [i, j] of [[0, 4], [4, 3]]) p.on(room[j], room[i], (q, long) => q.flat('#4a403d', 0, long, TOP - 0.1, 27.6, 0)); p.volume(tow, TOP - 6, 29.7, '#a5a29a', '#4a403d');
  const at = local(261.6, -463.6); p.plant(at[0], at[1], 28.35, 5.6, 1.9, 0, 4, 1, 1.5); p.plant(at[0] + 0.4, at[1] - 2.4, 28.35, 4.2, 1.5, 0, 3, 1, 1.0); for (const d of [0.5, 0.95]) p.limb('metal#b4b6b6', [at[0] - 2.8, 28.9 + d, at[1] - 1.2], [at[0] - 6.2, 28.9 + d, at[1] - 1.6], 0.17, 0.17, 10); p.limb('metal#b9bbbb', [at[0] - 5.6, 28, at[1] + 1.0], [at[0] - 5.6, 31.2, at[1] + 1.0], 0.14, 0.14, 10);
  for (const s of [5.2, 8.3, 10.6, 12.2, L0 + 2.2, L0 + 4.9, L0 + 7.3]) { const c = on(s, 0, -0.6); pot(p, c[0], c[2], TOP, 0.95); }
  for (const [s, d] of [[4.0, -1.7], [6.4, -1.9], [8.9, -1.7]]) { const c = on(s, 0, d); p.lathe('#2a2b2d', [[0.36, TOP + 0.72], [0.36, TOP + 0.75], [0.04, TOP + 0.75]], c[0], c[2], 14); p.limb('metal#2a2b2d', [c[0], TOP, c[2]], [c[0], TOP + 0.73, c[2]], 0.03, 0.03, 6); }
};
const TOPAZZ: FrontPlan = {
  house: 'context-122', photos: ['commons:Hotel Topazz, Lichtensteg 3, Vienna.jpg', 'commons:13-05-24-wien-50mm-35.jpg', 'commons:Wien 01 Lichtensteg a.jpg', 'pmx:413d6bbc-0d1f-4678-aa0a-7d02e49e45a1'], shop: -1, open: true, bare: [6, 7, 8, 9, 0, 1, 2, 3, 4, 5], top: TOP, wall: '#51443f', trim: '#36383c', sashes: '#17181a', clear: 1.4, parts: ['w1040470825'],
  lines: [{ edges: [6], at: [0.5] }, { edges: [7], at: [0.5] }, { edges: [8], at: [0.5] }, { edges: [9], at: [0.5] }, { edges: [0, 1, 2, 3, 4, 5], at: [0.5] }], rows: [NONE], members: [place(0, F, []).put('liTopazz')],
};

// ---------------------------------------------------------------- Hotel Lamée: smooth white blocks pushed out over the glass ribbon of the Café Bloom; everything in metres from the corner of the Rotgasse
const PALE = '#dddddb', INK = '#1b1c1e', LL = 24.79, ROOF = 25.2, BOX = 16, [UP, OUT] = [0.62, 1.1];
const deepWin = (q: Part, w: Win, depth = 0.24): void => { q.pane(w, -depth + 0.02, INK, 1, 0, 0.05, '#23272b'); q.box('metal#c9cbcc', w.x - w.w / 2, w.x + w.w / 2, w.lo - 0.03, w.lo, -depth, 0.05); };
const block = (p: Part, a: Pt2, b: Pt2, y0: number, y1: number, wins: Win[], more?: (q: Part, long: number) => void): void => p.on(a, b, (q, long) => { q.wall(PALE, 0, long, y0, y1, wins, 0, 0.24); wins.forEach((w) => deepWin(q, w)); q.box('metal#b6b9ba', 0, long, y1 - 0.02, y1 + 0.05, -0.3, 0.03, true); more?.(q, long); });
const square = (x: number, lo: number): Win => ({ x, w: 1.7, lo, hi: lo + 1.75 });
/** row of dark panes in one long opening */
const ribbon = (q: Part, a: number, b: number, lo: number, hi: number, step: number, m: Mat = INK): void => { const n = Math.round((b - a) / step); for (let k = 0; k < n; k++) q.pane({ x: a + ((b - a) * (k + 0.5)) / n, w: (b - a) / n, lo, hi }, -0.2, m, 1, 0, 0.045, '#23272b'); };
/** glass of the café on the first floor, white bands under and black board over it */
const bloom = (q: Part, long: number, signs: number[], a = 0): void => {
  q.wall(PALE, 0, long, 3.1, 7.4, [{ x: (a + long) / 2, w: long - a, lo: 4.2, hi: 7.34 }], 0, 0.24);
  const n = Math.round((long - a) / 1.45); for (let k = 0; k < n; k++) { const [u, v] = [a + ((long - a) * k) / n, a + ((long - a) * (k + 1)) / n]; q.shop('cafe', u, v, 4.24, 6.75, -0.12, { frame: INK, unit: [a, long], seed: 0.52, floor: 4.0 }); q.box(INK, u - 0.025, u + 0.025, 4.2, 6.75, -0.12, -0.05); }
  q.box(INK, a, long, 4.2, 4.27, -0.14, 0.04, true); q.box(INK, a, long, 6.72, 7.34, -0.14, 0.03, true); q.box('metal#2a2b2e', a, long, 7.2, 7.34, 0.03, 0.2, true); q.detail(0.03, () => { for (const x of signs) q.text('sash#e6e5e1', 'CAFÉ BAR BLOOM', x, 6.86, 0.2, 0.035, 0.004, 6.6); });
};
/** black awning, drawn out over the terrace */
const awn = (q: Part, a: number, b: number, d: number, y: number, name = true): void => { const lo = y - d * 0.28; q.quad('#232427', [a, lo, d], [b, lo, d], [b, y, 0.05], [a, y, 0.05]); q.quad('#1c1d1f', [b, lo - 0.01, d], [a, lo - 0.01, d], [a, y - 0.01, 0.05], [b, y - 0.01, 0.05], 0.7); q.box('metal#2b2c2f', a - 0.03, b + 0.03, lo - 0.05, lo + 0.04, d - 0.05, d + 0.04, true); q.box('#232427', a, b, lo - 0.32, lo - 0.05, d - 0.005, d + 0.01, true); q.box('metal#2b2c2f', a - 0.05, b + 0.05, y - 0.06, y + 0.1, 0, 0.16, true); for (const x of [a + 0.3, b - 0.3]) q.limb('metal#3c3e41', [x, y - 0.1, 0.1], [x, lo - 0.02, d - 0.05], 0.02, 0.02, 5); if (name) q.detail(0.03, () => q.text('sash#e2e1dd', 'CAFÉ BAR BLOOM', (a + b) / 2, lo - 0.27, 0.16, d + 0.012, 0.002, 6.4)); };
pieces.liLamee = (p) => {
  // ground floor: white pier, glass between black posts
  p.wall(PALE, 0, LL, 2.95, 3.15, [], 0, 0.1); p.wall(PALE, 0, 1.3, 0, 3.0, [], 0, 0.3);
  const cut = [1.3, 4.7, 5.55, 7.75, 10.6, 13.4, 16.2, 19.1, 22.0, 24.2]; for (let k = 0; k + 1 < cut.length; k++) { const [a, b] = [cut[k], cut[k + 1]], door = k === 2; if (k === 1) { p.box(INK, a, b, 0, 3.0, -0.25, 0, true); continue; } p.shop(k < 3 ? 'hotel' : 'cafe', a, b, door ? 0.05 : 0.3, 2.95, -0.22, { frame: INK, unit: k < 3 ? [1.3, 7.75] : [7.75, 24.2], seed: k < 3 ? 0.31 : 0.77, door }); if (!door) p.box(INK, a, b, 0, 0.32, -0.25, -0.05, true); p.box(INK, a - 0.11, a + 0.11, 0, 3.0, -0.25, 0.02, true); } p.box('#3a322d', 24.0, LL, 0, 3.0, -0.75, 0, true);
  bloom(p, LL, [1.9, 6.0, 10.2, 14.4, 20.4], 0.35);
  // first two storeys of rooms behind long windows, then the blocks
  const bands: Win[] = [{ x: 8.1, w: 15.6, lo: 8.6, hi: 10.25 }, { x: 8.1, w: 15.6, lo: 12.2, hi: 13.85 }]; p.wall(PALE, 0, BOX, 7.4, 14.4, bands, 0, 0.24); for (const w of bands) { ribbon(p, 0.3, 15.9, w.lo, w.hi, 1.3); p.box('metal#c9cbcc', 0.3, 15.9, w.lo - 0.03, w.lo, -0.2, 0.05); }
  const o: Pt2 = [-0.646, UP], roh = [14.4, 16.4, 19.9, 23.1] as const;
  block(p, o, [BOX, UP], roh[0], ROOF, roh.slice(1).flatMap((lo) => [1.55, 4.85, 8.25, 11.65, 15.0].map((x) => square(x + 0.1, lo))));
  block(p, [-0.22, -5.11], o, roh[0], ROOF, roh.slice(1).map((lo) => square(2.9, lo)));
  p.quad(PALE, [-0.22, roh[0], -5.11], [0.38, roh[0], -5.07], [0, roh[0], 0], [-0.646, roh[0], UP], 0.85); p.quad(PALE, [0, roh[0], 0], [BOX, roh[0], 0], [BOX, roh[0], UP], [-0.646, roh[0], UP], 0.85);
  const c: Pt2 = [25.8, OUT], e: Pt2 = [26.55, -7.58], port: Win = { x: 8.35, w: 1.12, lo: 9.4, hi: 10.52 };
  p.on([BOX, 0], [BOX, OUT], (q, long) => q.flat(PALE, 0, long, 7.4, ROOF, 0));
  const face = [square(3.9, 8.95), square(2.9, 12.5), square(3.9, 16.05), square(2.9, 19.6), { ...square(3.9, 23.1), hi: 24.75 }, ...[12.5, 16.05, 19.6].map((lo) => square(8.75, lo))];
  p.on([BOX, OUT], c, (q, long) => {
    const [x, y, n, h] = [port.x, 9.96, 32, 0.62], at = (k: number, r: number): Pt2 => { const t = (2 * Math.PI * k) / n; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; };
    q.wall(PALE, 0, x - h, 7.4, ROOF, face.filter((w) => w.x < x - h), 0, 0.24); q.wall(PALE, x - h, long, 10.8, ROOF, face.filter((w) => w.x > x - h), 0, 0.24); q.flat(PALE, x - h, long, 7.4, y - h, 0); q.flat(PALE, x + h, long, y - h, 10.8, 0); q.flat(PALE, x - h, x + h, y + h, 10.8, 0);
    // round window in a white ring; the wall round it runs from a square to the ring
    const edge = (k: number): Pt2 => { const [a, b] = at(k, 1), m = Math.max(Math.abs(a - x), Math.abs(b - y)); return [x + ((a - x) / m) * h, y + ((b - y) / m) * h]; };
    for (let k = 0; k < n; k++) q.quad(PALE, [...edge(k), 0], [...edge(k + 1), 0], [...at(k + 1, 0.56), 0], [...at(k, 0.56), 0]);
    q.arc('#e6e6e4', x, y, 0.55, 0.7, -0.02, 0.12, 0, Math.PI * 2, n); q.curve(() => { for (let k = 0; k < n; k++) { const [a, b] = [at(k, 0.55), at(k + 1, 0.55)]; q.quad('#d2d2d0', [...a, 0.1], [...b, 0.1], [...b, -0.2], [...a, -0.2], 0.85); } }); q.pane({ x, w: 1.14, lo: y - 0.57, hi: y + 0.57 }, -0.18, INK, 1, 0, 0, '#23272b');
    face.forEach((w) => deepWin(q, w)); q.box('metal#b6b9ba', 0, long, ROOF - 0.02, ROOF + 0.05, -0.3, 0.03, true);
  });
  block(p, c, e, 7.4, ROOF, [8.95, 12.5, 16.05, 19.6, 23.1].flatMap((lo) => [{ x: 2.35, w: 2.4, lo, hi: Math.min(24.75, lo + 1.75) }, { x: 6.2, w: 2.4, lo, hi: Math.min(24.75, lo + 1.75) }]));
  p.quad(PALE, [BOX, 7.4, 0], [LL, 7.4, 0], [c[0], 7.4, c[1]], [BOX, 7.4, OUT], 0.85); p.quad(PALE, [LL, 7.4, 0], [25.45, 7.4, -7.68], [e[0], 7.4, e[1]], [c[0], 7.4, c[1]], 0.85); p.on(e, [25.45, -7.68], (q, long) => q.flat(PALE, 0, long, 7.4, ROOF, 0));
  for (const l of [[[0, 0], o, [BOX, UP], [BOX, 0]], [[BOX, 0], [BOX, OUT], c, [LL, 0]], [[LL, 0], c, e, [25.45, -7.68]], [[0.38, -5.07], [-0.22, -5.11], o, [0, 0]]] as Pt2[][]) p.volume(l, ROOF - 0.05, ROOF, '#a9aaa8', null);
  // awnings, the round canopy over the way into the hotel, box trees
  awn(p, 1.4, 4.4, 1.2, 3.05, false); awn(p, 8.2, 11.9, 2.1, 3.1); awn(p, 12.0, 15.9, 2.1, 3.1); awn(p, 18.6, 23.9, 1.0, 3.05);
  const [x, y, r, d] = [6.65, 2.45, 1.0, 1.15]; p.arc('#1d1e20', x, y, r - 0.03, r, 0, d, 0, Math.PI, 20); p.arc('#1d1e20', x, y, 0, r - 0.02, d - 0.05, d - 0.02, 0, Math.PI, 20); p.box('#1d1e20', x - r, x + r, y - 0.2, y, d - 0.05, d - 0.02, true); for (const s of [-1, 1]) p.box('#1d1e20', x + s * r - 0.02, x + s * r + 0.02, y - 0.2, y, 0, d, true);
  p.detail(0.03, () => { for (let k = 1; k < 5; k++) p.arc('#cfcfcb', x, y, r - 0.01, r + 0.004, (d * k) / 5 - 0.015, (d * k) / 5 + 0.015, 0, Math.PI, 20); p.text('sash#e4e3df', 'LAMÉE', x, y + 0.2, 0.26, d - 0.018, 0.004, 7); p.text('sash#e4e3df', 'HOTEL', x, y + 0.56, 0.1, d - 0.018, 0.003, 7); });
  pot(p, 5.4, 0.55, 0); pot(p, 7.95, 0.55, 0);
};
pieces.liLameeSouth = (p) => {
  const L = 7.7; p.wall(PALE, 0, L, 2.95, 3.15, [], 0, 0.1); p.box('#3a322d', 0, 0.75, 0, 3.0, -0.75, 0, true); for (const [a, b] of [[0.75, 3.0], [3.0, 5.3], [5.3, 7.5]]) { p.shop('cafe', a, b, 0.06, 2.95, -0.35, { frame: INK, unit: [0.75, 7.5], seed: 0.77, door: a === 3 }); p.box(INK, b - 0.1, b + 0.1, 0, 3.0, -0.4, 0.02, true); }
  bloom(p, L, [2.2, 5.6]); awn(p, 0.9, 7.4, 1.6, 3.1);
};
pieces.liLameeNorth = (p) => {
  const L = 5.09, w: Win[] = [{ x: 3.0, w: 3.4, lo: 0.3, hi: 2.8 }], up: Win[] = [4.5, 8.6, 12.2].map((lo) => ({ x: 2.7, w: 3.4, lo, hi: lo + 1.65 }));
  p.wall(PALE, 0, L, 0, 14.4, [...w, ...up], 0, 0.24); p.shop('hotel', 1.3, 4.7, 0.3, 2.8, -0.2, { frame: INK }); for (const v of up) { ribbon(p, 1.0, 4.4, v.lo, v.hi, 1.15); p.box('metal#c9cbcc', 1.0, 4.4, v.lo - 0.03, v.lo, -0.2, 0.05); }
};
const LAMEE: FrontPlan = {
  house: 'context-2', photos: ['commons:Wien 01 Lichtensteg a.jpg'], shop: -1, open: true, bare: [0, 1, 2], top: ROOF, wall: PALE, trim: PALE, sashes: INK,
  lines: [{ edges: [0], at: [0.5] }, { edges: [1], at: [0.5] }, { edges: [2], at: [0.5] }], rows: [NONE], members: [place(0, 5.09, []).put('liLameeNorth'), place(1, LL, []).put('liLamee'), place(2, 7.7, []).put('liLameeSouth')],
};
export const fronts: FrontPlan[] = [TOPAZZ, LAMEE, ...fleischmarkt6.fronts, ...white.fronts];
