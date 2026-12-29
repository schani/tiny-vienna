import { offset, Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { bands, scrollwork } from '../../heroes/palaceKit';
import { leaf, mask, vase } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { joints, tendril } from '../../landmarks/arkaden/kit';
import { bracket, GLASS, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { Place } from '../plan';
import { sitting } from './stephansplatzFigures';

/** Things that only houses on Rotenturmstraße have. They stand on the plane z = 0 of their front, x in metres from its left end. */

type Draw = (p: Part, at: Place) => void;
type Pt = [number, number];
const IRON = 'iron#26272a', GOLD = 'metal#d8ab3c';

/** the same few numbers for the same thing at each start */
const chance = (i: number, k = 1): number => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** glazing in posts and rails, flat, from x0 to x1 */
export function glazing(p: Part, frame: Mat, glass: Mat, x0: number, x1: number, y0: number, y1: number, z: number, posts: number[], rails: number[] = [], bar = 0.08): void {
  p.flat(glass, x0, x1, y0, y1, z);
  for (const x of [x0 + bar / 2, ...posts, x1 - bar / 2]) p.box(frame, x - bar / 2, x + bar / 2, y0, y1, z, z + 0.08);
  for (const y of [y0 + bar / 2, ...rails, y1 - bar / 2]) p.box(frame, x0, x1, y - bar / 2, y + bar / 2, z, z + 0.07);
}
/** `n` equal parts from a to b: the points between them */
const between = (a: number, b: number, n: number): number[] => Array.from({ length: n - 1 }, (_, i) => a + ((b - a) * (i + 1)) / n);

// ---------------------------------------------------------------- 1–3, J.-F.-Kennedy-Haus

/** parapets of black glass in thin steel under the windows of all storeys; `rows`: [foot, head] of the parapets */
export const parapets = (axes: number[], w: number, rows: Array<[number, number]>, m: Mat, edge: Mat, out = 0.14): Draw => (p) => {
  for (const [a, b] of rows) for (const x of axes) {
    p.box(m, x - w / 2, x + w / 2, a, b, 0.02, out, true);
    p.box(edge, x - w / 2 - 0.02, x + w / 2 + 0.02, b, b + 0.045, 0, out + 0.03, true);
    p.box(edge, x - w / 2 - 0.02, x + w / 2 + 0.02, a - 0.04, a, 0, out + 0.02, true);
  }
};

/** ledges of dark metal along a whole front, one for each floor */
export const ledges = (from: number, to: number, ys: number[], m: Mat, d = 0.1): Draw => (p) => { for (const y of ys) p.box(m, from, to, y - 0.06, y + 0.05, 0, d, true); };

/** storey behind a terrace on a flat roof: a wall of standing seams with white French windows, a rail and boxes of plants at the edge */
export const penthouse = (from: number, to: number, y: number, h: number, back: number, wall: Mat, frame: Mat, step: number, plants = true): Draw => (p) => {
  const z = -back + 0.06, n = Math.max(1, Math.round((to - from) / step));
  p.box(wall, from, to, y - 0.05, y + h, z - 0.3, z);
  p.detail(0.05, () => { for (let x = from + 0.2; x < to; x += 0.42) p.box(wall, x - 0.015, x + 0.015, y, y + h - 0.1, z, z + 0.04); });
  for (let i = 0; i < n; i++) {
    const x = from + ((i + 0.5) * (to - from)) / n, tall = chance(i, n) > 0.35, lo = y + (tall ? 0.12 : 0.85), w = step * 0.52;
    p.box(frame, x - w / 2 - 0.07, x + w / 2 + 0.07, lo - 0.07, y + 2.22, z, z + 0.08);
    glazing(p, frame, GLASS, x - w / 2, x + w / 2, lo, y + 2.15, z + 0.085, [x], [], 0.07);
  }
  p.box('metal#73787a', from - 0.25, to + 0.25, y + h - 0.02, y + h + 0.16, z - 0.6, z + 0.45, true);
  p.railing('metal#8b8f90', from - 0.2, to + 0.2, y + 0.08, 0.95, -0.28, 1.2, 0.035);
  for (const e of [0.35, 0.62]) p.box('metal#8b8f90', from - 0.2, to + 0.2, y + e, y + e + 0.022, -0.29, -0.27);
  if (!plants) return;
  for (let i = 0; i < n; i++) {
    if (chance(i, 5) < 0.4) continue;
    const x = from + ((i + 0.5) * (to - from)) / n;
    p.box('#8b8a84', x - 0.55, x + 0.55, y, y + 0.42, -0.85, -0.42, true);
    p.detail(0.1, () => { for (let k = 0; k < 16; k++) { const u = x - 0.5 + chance(k, i) * 1.0, t = 0.35 + chance(k, i + 9) * 0.6; p.limb(k % 3 ? '#5a713f' : '#7b8d4e', [u, y + 0.4, -0.64], [u + (chance(k, 3) - 0.5) * 0.4, y + 0.4 + t, -0.64 + (chance(k, 4) - 0.5) * 0.4], 0.07, 0.015, 4); } });
  }
};

// ---------------------------------------------------------------- 5–9

/** what lies over the eaves of nos. 5–9: a white storey behind a terrace with awnings and panes between the flats, over it a long vault of sheet metal in ribs */
export const vault = (long: number, y0: number, y1: number, back: number, top: number): Draw => (p) => {
  const z = -back + 0.05, white = '#d6d6d2', n = Math.round(long / 1.97), at = (i: number) => ((i + 0.5) * long) / n;
  p.box(white, 0, long, y0, y1, z - 0.4, z);
  for (let i = 0; i < n; i++) {
    const x = at(i), door = i % 2 === 0;
    glazing(p, 'sash#eceae6', GLASS, x - 0.5, x + 0.5, y0 + (door ? 0.1 : 0.9), y0 + 2.2, z + 0.02, [x], [], 0.06);
  }
  p.box('#dededa', 0, long, y1 - 0.1, y1 + 0.16, z - 0.4, z + 0.75, true);
  // awnings, let out by different lengths, panes between the terraces
  for (let i = 0; i < n; i += 4) {
    const [a, b] = [at(i) - 0.85, at(Math.min(n - 1, i + 2)) + 0.8], out = 0.7 + chance(i) * 1.1, cloth = chance(i, 2) > 0.35 ? '#b98c4c' : '#a39a86';
    if (chance(i, 3) < 0.8) { p.quad(cloth, [a, y1 - 0.5, z + out], [b, y1 - 0.5, z + out], [b, y1 - 0.14, z + 0.05], [a, y1 - 0.14, z + 0.05]); p.quad(cloth, [a, y1 - 0.68, z + out], [b, y1 - 0.68, z + out], [b, y1 - 0.5, z + out], [a, y1 - 0.5, z + out]); p.quad(cloth, [b, y1 - 0.5, z + out], [a, y1 - 0.5, z + out], [a, y1 - 0.14, z + 0.05], [b, y1 - 0.14, z + 0.05], 0.7); }
    if (i) { const x = at(i) - 1.0; for (const s of [-1, 1]) p.box('sky#9fb6b4', x + (s < 0 ? -0.02 : 0), x + (s < 0 ? 0 : 0.02), y0, y0 + 1.75, z, z + 1.7, true); }
  }
  p.railing('metal#9da2a3', 0, long, y0 + 0.05, 1.0, -0.22, 1.6, 0.035);
  p.quad('sky#a9bcbb', [0, y0 + 0.12, -0.25], [long, y0 + 0.12, -0.25], [long, y0 + 0.95, -0.25], [0, y0 + 0.95, -0.25]);
  // the vault: a band of glass, then a quarter of an ellipse of ribbed sheets
  const [f, r, h] = [z - 0.75, 2.6, top - y1 - 0.9], m = 'metal#b4b8bb';
  p.box('#8d9193', 0, long, y1, y1 + 0.95, f - 0.5, f - 0.06);
  glazing(p, 'metal#a3a8aa', 'sky#54636a', 0, long, y1 + 0.14, y1 + 0.9, f, between(0, long, n), [], 0.06);
  const k = 9, point = (i: number): Pt => { const a = (i / k) * Math.PI * 0.5; return [y1 + 0.9 + Math.sin(a) * h, f + 0.1 - (1 - Math.cos(a)) * r]; };
  p.curve(() => { for (let i = 0; i < k; i++) { const [a, b] = [point(i), point(i + 1)]; p.quad(m, [0, a[0], a[1]], [long, a[0], a[1]], [long, b[0], b[1]], [0, b[0], b[1]]); } });
  for (let j = 0; j <= Math.round(long / 4.15); j++) for (let i = 0; i < k; i++) { const x = Math.min(long - 0.06, Math.max(0.06, (j * long) / Math.round(long / 4.15))), [a, b] = [point(i), point(i + 1)]; p.limb('metal#8e9396', [x, a[0], a[1] + 0.02], [x, b[0], b[1] + 0.02], 0.07, 0.07, 5); }
  for (const x of [0, long]) for (let i = 0; i < k; i++) { const [a, b] = [point(i), point(i + 1)], c: V3 = [x, y1 + 0.9, f - r]; if (x) p.tri(m, [x, a[0], a[1]], c, [x, b[0], b[1]]); else p.tri(m, [x, b[0], b[1]], c, [x, a[0], a[1]]); }
};

// ---------------------------------------------------------------- 11

/** balcony on a round bowl with a rail of scrolls, as before the wide windows of no. 11; the deck lies at y */
export const bowl = (w: number, d: number, m: Mat): Draw => (p, { x0: x, y }) => {
  const n = 18, ring = (t: number, i: number): Pt => { const a = Math.PI * (1 - i / n); return [x + Math.cos(a) * (w / 2) * t, Math.sin(a) * d * t]; };
  // [share of the ring, height under the deck]
  const shape: Pt[] = [[0.3, -1.0], [0.42, -0.92], [0.72, -0.62], [0.88, -0.36], [0.9, -0.28], [1.0, -0.24], [1.03, -0.1], [1.03, 0], [0, 0.02]];
  p.curve(() => { for (let k = 0; k + 1 < shape.length; k++) for (let i = 0; i < n; i++) { const [[s, a], [t, b]] = [shape[k], shape[k + 1]], [e, f, g, h] = [ring(s, i), ring(s, i + 1), ring(t, i + 1), ring(t, i)]; p.quad(m, [e[0], y + a, e[1]], [f[0], y + a, f[1]], [g[0], y + b, g[1]], [h[0], y + b, h[1]]); } });
  p.detail(0.08, () => shield(p, m, x, y - 0.98, d * 0.45, 0.4, 0.5));
  for (let i = 0; i < n; i += 2) p.on(ring(0.96, i), ring(0.96, i + 2), (q, long) => {
    scrollwork(q, IRON, 0, long, y + 0.1, y + 0.88, 0, 0.3);
    q.box(IRON, 0, long, y + 0.9, y + 0.955, -0.03, 0.03, true); q.box(IRON, 0, long, y + 0.05, y + 0.08, -0.015, 0.015, true);
    q.box(IRON, -0.02, 0.02, y, y + 0.95, -0.02, 0.02);
  });
};

/** herms between the windows of a low top storey, a panel with leaves climbing between two of them; [middle, width between] */
export const herms = (list: Array<Pt>, y0: number, y1: number, m: Mat): Draw => (p) => {
  for (const [x, w] of list) {
    for (const s of w ? [-1, 1] : [0]) stamp(p, `rt herm ${m}${y0}${y1}`, x + (s * w) / 2, y0, 0, (q) => {
      const h = y1 - y0;
      q.box(m, -0.17, 0.17, 0, 0.14, 0, 0.2); q.prism(m, [[-0.09, 0.14], [0.09, 0.14], [0.15, h * 0.66], [-0.15, h * 0.66]], 0, 0.15);
      q.ball(m, [0, h * 0.7, 0.12], [0.17, 0.16, 0.12], 8); mask(q, m, 0, h * 0.8, 0.12, h * 0.17); q.box(m, -0.2, 0.2, h - 0.13, h, 0, 0.27);
      q.detail(0.08, () => { for (const t of [0.24, 0.36, 0.48]) q.ball(m, [0, h * t, 0.15], [0.06, 0.07, 0.04], 6); });
    });
    if (w > 0.5) p.detail(0.1, () => { const h = y1 - y0 - 0.5, q = new Part(); tendril(q, m, -h / 2, h / 2, 0, Math.min(0.34, w * 0.5), 0.02); for (const t of [0]) p.on([x + t, 0], [x + t + 1, 0], (o) => { for (let k = 0; k < 4; k++) { const y = y0 + 0.36 + (k * h) / 3.6; o.arc(m, 0.07 * (k % 2 ? 1 : -1), y, 0.07, 0.11, 0, 0.05, k % 2 ? -1.8 : 1.3, k % 2 ? 1.8 : 4.9, 9); o.limb(m, [0, y - 0.13, 0.03], [0.02 * (k % 2 ? 1 : -1), y + 0.13, 0.03], 0.03, 0.03, 5); o.ball(m, [0.05 * (k % 2 ? 1 : -1), y, 0.04], [0.05, 0.05, 0.03], 6); } }); });
  }
};

/** big scrolls that hang from a string course over the piers, with flutes and a drop of fruit; [middle] */
export const hangers = (xs: number[], y: number, h: number, w: number, m: Mat): Draw => (p) => {
  for (const x of xs) stamp(p, `rt hang ${m}${h}${w}`, x, y - h, 0, (q) => {
    q.limb(m, [-w / 2, h - 0.2, 0.17], [w / 2, h - 0.2, 0.17], 0.17, 0.17, 10);
    q.box(m, -w / 2, w / 2, h * 0.36, h - 0.2, 0, 0.17); q.box(m, -w * 0.54, w * 0.54, h - 0.06, h, 0, 0.4);
    q.detail(0.07, () => { for (let k = -2; k <= 2; k++) q.box(m, k * w * 0.19 - w * 0.06, k * w * 0.19 + w * 0.06, h * 0.4, h - 0.36, 0.17, 0.21); for (const s of [-1, 1]) q.ball(m, [s * w * 0.5, h - 0.2, 0.17], [0.04, 0.12, 0.12], 8); });
    shield(q, m, 0, 0.04, 0.05, w * 0.62, h * 0.32);
  });
};

// ---------------------------------------------------------------- 12

/** dressing of the dark lower storeys of no. 12: consoles with lions' heads, pilasters under them, gables of an arc over the doors at both ends */
export const lions = (xs: number[], y0: number, y1: number, m: Mat): Draw => (p) => {
  for (const x of xs) stamp(p, `rt lion ${m}`, x, y0, 0, (q) => {
    const h = y1 - y0;
    bracket(q, m, 0, h * 0.36, h, 0.02, 0.6, 0.42);
    q.box(m, -0.17, 0.17, 0, h * 0.4, 0, 0.14); q.box(m, -0.26, 0.26, h - 0.05, h + 0.06, 0, 0.66);
    q.ball(m, [0, h * 0.6, 0.36], [0.23, 0.26, 0.17], 9); mask(q, m, 0, h * 0.52, 0.42, h * 0.27, true);
  });
};
export const arcGable = (half: number, rise: number, m: Mat, out = 0.5): Draw => (p, { x0: x, y }) => {
  const r = (half * half + rise * rise) / (2 * rise), a = Math.asin(half / r), c = y + 0.16 + rise - r;
  p.run([[x - half, 0], [x + half, 0]], [[0, y - 0.16], [out * 0.5, y - 0.12], [out * 0.9, y], [out, y + 0.12], [out, y + 0.17], [0, y + 0.2]], m);
  for (const [i, o, d] of [[0, 0.1, out * 0.8], [0.1, 0.2, out]]) p.arc(m, x, c, r - 0.08 + i, r - 0.08 + o, 0, d, Math.PI / 2 - a, Math.PI / 2 + a, 16);
  shield(p, m, x, y + 0.24, 0.08, half * 0.8, rise * 0.7);
};
/** ends of the long balcony of no. 12: a parapet of stone balusters between posts, before an iron rail of scrolls; `cuts`: posts of stone along it */
export const longBalcony = (long: number, y: number, d: number, side: number, posts: number[], m: Mat): Draw => (p) => {
  p.run([[0, 0], [side, 0]], [[0, y - 0.5], [d * 0.7, y - 0.42], [d + 0.1, y - 0.2], [d + 0.16, y - 0.05], [d + 0.16, y + 0.02], [0, y + 0.04]], m);
  p.run([[long - side, 0], [long, 0]], [[0, y - 0.5], [d * 0.7, y - 0.42], [d + 0.1, y - 0.2], [d + 0.16, y - 0.05], [d + 0.16, y + 0.02], [0, y + 0.04]], m);
  p.run([[side, 0], [long - side, 0]], [[0, y - 0.42], [d * 0.6, y - 0.36], [d - 0.1, y - 0.2], [d, y - 0.05], [d, y + 0.02], [0, y + 0.04]], m);
  for (const [a, b] of [[0.05, side], [long - side, long - 0.05]]) {
    p.balustrade(m, a, b, y + 0.03, 0.82, d - 0.02, 0.24, 0.22);
    for (const x of [a + 0.14, b - 0.14]) p.box(m, x - 0.17, x + 0.17, y, y + 0.9, d - 0.2, d + 0.12);
  }
  for (const x of posts) { p.box(m, x - 0.15, x + 0.15, y, y + 0.86, d - 0.34, d - 0.04); p.box(m, x - 0.19, x + 0.19, y + 0.82, y + 0.92, d - 0.38, d, true); }
  const ends = [side, ...posts, long - side];
  for (let i = 0; i + 1 < ends.length; i++) { const [a, b] = [ends[i] + (i ? 0.15 : 0), ends[i + 1] - 0.15]; p.on([a, d - 0.16], [b, d - 0.16], (q, w) => { scrollwork(q, IRON, 0, w, y + 0.12, y + 0.74, 0, 0.42); for (const e of [0.08, 0.78]) q.box(IRON, 0, w, y + e, y + e + 0.045, -0.025, 0.025, true); }); }
  // consoles under the deck in pairs
  for (let x = side + 0.35; x < long - side; x += 0.82) stamp(p, `rt con ${m}`, x, y - 0.78, 0, (q) => bracket(q, m, 0, 0, 0.42, 0, 0.42, 0.18));
};

// ---------------------------------------------------------------- 13

/** over the shops of no. 13: a broad white band of sheets with a blue line, up to `to`; beyond it dark grey slabs. `name`: where the shop's name stands */
export const whiteBand = (long: number, from: number, to: number, y0: number, y1: number, name: number[], more: Pt = [0, 0]): Draw => (p) => {
  const z = 0.4, dark = '#6b6964';
  [from, to, long] = [from - more[0], to + (to === long ? more[1] : 0), long + more[1]];
  p.box('#d9dbda', from, to, y0, y1 - 0.16, 0, z, true); p.box('#2f5f92', from, to, y1 - 0.16, y1, 0, z + 0.02, true);
  p.detail(0.03, () => { for (const x of between(from, to, Math.max(1, Math.round((to - from) / 4)))) p.box('#b3b6b5', x - 0.012, x + 0.012, y0, y1 - 0.16, z, z + 0.006); });
  for (const [a, b] of [[0, from], [to, long]]) if (b - a > 0.2) { p.box(dark, a, b, y0, y1, 0, z - 0.04, true); joints(p, '#4f4d49', a, b, y0, y1, 0.95, [], 1.3, z - 0.04); }
  for (const x of name) {
    p.text('#26282b', 'BLUE TOMATO', x, y0 + 0.62, 0.52, z, 0.05, 6.2);
    p.ball('#2f7fc0', [x - 2.9, y0 + 0.88, z + 0.06], [0.5, 0.34, 0.1], 14); p.detail(0.1, () => { for (const a of [-0.5, -0.2, 0.15, 0.45]) p.limb('#20303c', [x - 2.9 + a * 0.4, y0 + 1.18, z + 0.06], [x - 2.9 + a, y0 + 1.42, z + 0.06], 0.05, 0.02, 5); });
  }
};

/** strips with fine grooves at both sides of each axis, a baluster in relief at the corners */
export const grooved = (xs: number[], y0: number, y1: number, half: number, corners: number[], m: Mat = '#c0b7a6', out = 0): Draw => (q0) => {
  const p = new Part();
  for (const x of xs) for (const s of [-1, 1]) {
    const c = x + s * half;
    p.box(m, c - 0.2, c + 0.2, y0, y1, 0, 0.05);
    for (const t of [-0.12, 0.12]) p.box(m, c + t - 0.05, c + t + 0.05, y0 + 0.25, y1 - 0.12, 0.05, 0.1);
  }
  for (const c of corners) p.detail(0.1, () => { p.box(m, c - 0.16, c + 0.16, y0, y0 + 1.5, 0, 0.1); for (let y = y0 + 1.55; y < y1; y += 0.17) p.ball(m, [c, y, 0.03], [0.12, 0.095, 0.1], 7); });
  q0.add(p, 0, 0, out);
};

/** a tall field between two windows with a vase of fruit in relief; [middle, foot, head] */
export const vases = (list: Array<[number, number, number]>, w: number, m: Mat): Draw => (p) => {
  for (const [x, a, b] of list) stamp(p, `rt vase ${m}${w}${(b - a).toFixed(2)}`, x, a, 0, (q) => {
    const h = b - a;
    q.box(m, -w / 2 - 0.09, w / 2 + 0.09, -0.12, 0, 0, 0.16); q.box(m, -w / 2 - 0.09, w / 2 + 0.09, h, h + 0.12, 0, 0.16);
    for (const s of [-1, 1]) q.box(m, s * (w / 2 + 0.02) - 0.05, s * (w / 2 + 0.02) + 0.05, 0, h, 0, 0.07);
    q.lathe(m, [[0.0, h * 0.06], [w * 0.2, h * 0.07], [w * 0.09, h * 0.17], [w * 0.2, h * 0.27], [w * 0.32, h * 0.45], [w * 0.26, h * 0.53], [w * 0.34, h * 0.57], [0, h * 0.58]], 0, 0, 12, 0, Math.PI);
    q.detail(0.1, () => {
      for (let k = 0; k < 11; k++) { const [u, v] = [(chance(k) - 0.5) * w * 0.7, h * (0.62 + chance(k, 2) * 0.28)]; q.ball(m, [u, v, 0.1], [0.1, 0.09, 0.09], 7); }
      for (const s of [-1, 1]) { q.arc(m, s * w * 0.34, h * 0.36, 0.09, 0.14, 0.02, 0.08, s > 0 ? -1.4 : Math.PI - 1.7, s > 0 ? 1.7 : Math.PI + 1.4, 8); q.limb(m, [s * w * 0.3, h * 0.6, 0.06], [s * w * 0.42, h * 0.2, 0.05], 0.07, 0.03, 6); }
    });
  });
};

/** wooden slatted blinds, let down by different lengths; [middle, width, sill, head] */
export const slats = (list: Array<[number, number, number, number]>, m: Mat): Draw => (p) => list.forEach(([x, w, lo, hi], i) => {
  const t = chance(i, 7);
  if (t > 0.62) return;
  const y = t < 0.25 ? lo + 0.02 : hi - (hi - lo) * (0.3 + chance(i, 8) * 0.4), z = -0.17;
  p.box(m, x - w / 2 + 0.03, x + w / 2 - 0.03, y, hi, z - 0.02, z);
  p.detail(0.03, () => { for (let v = hi - 0.09; v > y + 0.04; v -= 0.09) p.flat('#6d4a33', x - w / 2 + 0.04, x + w / 2 - 0.04, v, v + 0.015, z + 0.004); });
});

/** dormers of dark red wood under a bent hat of green copper: [middle, foot], fronts `front` behind the wall */
export const hats = (list: Array<Pt>, front: number, back: number): Draw => (p) => {
  const [red, green] = ['#6b3a30', 'metal#5f7a6d'];
  for (const [x, y] of list) {
    const q = new Part();
    q.box(red, -0.75, 0.75, -0.6, 1.3, -back, 0);
    glazing(q, 'sash#d9d5cb', GLASS, -0.55, 0.55, 0.15, 1.05, 0.01, [0], [], 0.07);
    for (const s of [-1, 1]) bracket(q, red, s * 0.72, 0.5, 1.3, 0, 0.32, 0.16);
    const shape: Pt[] = [[1.15, 1.28], [0.98, 1.42], [0.72, 1.86], [0.45, 2.02]];
    q.box(green, -1.15, 1.15, 1.2, 1.3, -back, 0.42, true);
    for (let i = 0; i + 1 < shape.length; i++) {
      const [[a, u], [b, v]] = [shape[i], shape[i + 1]], [f, g] = [0.42 - i * 0.16, 0.42 - (i + 1) * 0.16];
      q.quad(green, [-a, u, f], [a, u, f], [b, v, g], [-b, v, g]);
      q.quad(green, [a, u, f], [a, u, -back], [b, v, -back], [b, v, g]); q.quad(green, [-a, u, -back], [-a, u, f], [-b, v, g], [-b, v, -back]);
    }
    q.quad(green, [-0.45, 2.02, -0.06], [0.45, 2.02, -0.06], [0.45, 2.02, -back], [-0.45, 2.02, -back]);
    p.add(q, x, y, -front);
  }
};


/** gable storey over a projecting middle: a low attic with six small windows between strips, level shoulders, a triangle between them. `out`: how far the middle stands out */
export const stepGable = (x0: number, x1: number, y: number, out: number, m: Mat, trim: Mat): Draw => (p) => {
  const w = x1 - x0, c = (x0 + x1) / 2, side = w * 0.17, [eave, peak, deep] = [y + 1.42, y + 2.95, -2.6], z = out + 0.02, top = eave + 0.34;
  const wins = [x0 + side * 0.56, ...[-1.5, -0.5, 0.5, 1.5].map((k) => c + (k * (w - 2 * side)) / 4.3), x1 - side * 0.56].map((x): Win => ({ x, w: Math.min(1.05, w * 0.078), lo: y + 0.16, hi: y + 0.98 }));
  p.wall(m, x0, x1, y - 0.1, eave, wins, z, 0.22);
  for (const o of wins) glazing(p, 'sash#ecebe6', GLASS, o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, z - 0.2, [o.x], [], 0.06);
  // strips between the windows, on them a band
  const cuts = [x0 + 0.16, ...wins.slice(0, -1).map((o, i) => (o.x + wins[i + 1].x) / 2), x1 - 0.16];
  for (const x of cuts) { p.box(trim, x - 0.15, x + 0.15, y - 0.1, y + 1.12, z, z + 0.08); p.box(trim, x - 0.19, x + 0.19, y + 1.06, y + 1.16, z, z + 0.12); }
  // field with a drawn arch in it
  const [a, b] = [x0 + side, x1 - side];
  p.tri(m, [a, eave, z], [b, eave, z], [c, peak, z]);
  p.detail(0.08, () => p.arc(trim, c, eave + 0.18, 0.82, 0.88, z, z + 0.03, 0.15, Math.PI - 0.15, 16));
  // cornice along the outline: three steps, each further out
  const line: Pt[] = [[x0 - 0.12, eave], [a, eave], [c, peak], [b, eave], [x1 + 0.12, eave]];
  for (const [lo, hi, d] of [[0, 0.13, 0.14], [0.13, 0.25, 0.27], [0.25, 0.34, 0.42]]) for (let i = 0; i < 4; i++) {
    const [[u, f], [v, g]] = [line[i], line[i + 1]], e = z + d;
    p.quad(trim, [u, f + lo, e], [v, g + lo, e], [v, g + hi, e], [u, f + hi, e]); p.quad(trim, [u, f + hi, e], [v, g + hi, e], [v, g + hi, z - 0.05], [u, f + hi, z - 0.05]); p.quad(trim, [u, f + lo, z], [v, g + lo, z], [v, g + lo, e], [u, f + lo, e], 0.7);
    if (!i || i === 3) { const x = i ? v : u, r: V3[] = [[x, f + lo, e], [x, f + lo, z - 0.4], [x, f + hi, z - 0.4], [x, f + hi, e]]; if (!i) r.reverse(); p.quad(trim, r[0], r[1], r[2], r[3]); }
  }
  // back into the roof: sheet metal on it, plain walls at its sides
  for (let i = 0; i < 4; i++) { const [[u, f], [v, g]] = [line[i], line[i + 1]]; p.quad('metal#77807d', [u, f + 0.345, z + 0.42], [v, g + 0.345, z + 0.42], [v, g + 0.345, deep], [u, f + 0.345, deep]); }
  p.quad(m, [x0, y - 0.1, deep], [x0, y - 0.1, z], [x0, top, z], [x0, top, deep]); p.quad(m, [x1, y - 0.1, z], [x1, y - 0.1, deep], [x1, top, deep], [x1, top, z]);
};

/** steep hood of red tiles over the cut corner: a wide window low in its slope, a three-cornered one under the peak, round tiles along the edges */
export const redPeak = (long: number, y: number, h: number): Draw => (p) => {
  const c = long / 2, half = long / 2 - 0.12, front = 0.72, deep = 2.75, tip: V3 = [c, y + h, front - deep], [a, b]: [V3, V3] = [[c - half, y, front], [c + half, y, front]], [e, f]: [V3, V3] = [[c - half - 1.9, y, -4.6], [c + half + 1.9, y, -4.6]];
  const tile = 'tile#9a4a35', at = (t: number, x: number, lift = 0): V3 => [c + x * half * (1 - t), y + h * t + lift * 0.42, front - deep * t + lift * 0.9];
  // front slope round its two openings, t up the slope, x from edge to edge
  const strip = (t0: number, t1: number, x0: number, x1: number, u0 = x0, u1 = x1): void => p.quad(tile, at(t0, x0), at(t0, x1), at(t1, u1), at(t1, u0));
  strip(0, 0.07, -1, 1); strip(0.07, 0.36, -1, -0.8, -1, -0.66); strip(0.07, 0.36, 0.8, 1, 0.66, 1); strip(0.36, 0.52, -1, 1); strip(0.52, 0.8, -1, -0.6, -1, 0); strip(0.52, 0.8, 0.6, 1, 0, 1);
  p.tri(tile, at(0.8, -1), at(0.8, 1), tip);
  const pane = 'sky#66757a', bar = 'metal#8c8f8c';
  p.quad(pane, at(0.07, -0.8, -0.12), at(0.07, 0.8, -0.12), at(0.36, 0.66, -0.12), at(0.36, -0.66, -0.12)); p.tri(pane, at(0.52, -0.6, -0.12), at(0.52, 0.6, -0.12), at(0.8, 0, -0.12));
  for (const x of [-1, -0.33, 0.33, 1]) p.limb(bar, at(0.07, x * 0.8), at(0.36, x * 0.66), 0.045, 0.045, 5);
  for (const [t, x] of [[0.07, 0.8], [0.36, 0.66], [0.52, 0.6]]) p.limb(bar, at(t, -x), at(t, x), 0.05, 0.05, 5);
  for (const s of [-1, 1]) p.limb(bar, at(0.52, s * 0.6), at(0.8, 0), 0.05, 0.05, 5);
  p.tri(tile, b, f, tip); p.tri(tile, e, a, tip);
  // ridge tiles, one over the other
  for (const q of [a, b]) { const n = 15; for (let i = 0; i < n; i++) { const g = (t: number): V3 => [q[0] + (tip[0] - q[0]) * t, q[1] + (tip[1] - q[1]) * t + 0.03, q[2] + (tip[2] - q[2]) * t]; p.limb('#9c5039', g(i / n), g((i + 1.12) / n), 0.125, 0.1, 7); } }
  p.ball('#9c5039', [tip[0], tip[1] + 0.05, tip[2]], 0.17, 8);
};

// ---------------------------------------------------------------- 6

/** roof of green panes on thin steel round a corner, over the tables of an ice-cream parlour. `path`: the wall seen from above; it slopes from y down to the edge `d` before it */
export const paneRoof = (path: Pt[], y: number, d: number): Draw => (p) => {
  const edge = offset(path, d, false), steel = 'metal#5d6a66';
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b, e, f] = [path[i], path[i + 1], edge[i], edge[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.0));
    const at = (u: Pt, v: Pt, t: number, h: number): V3 => [u[0] + (v[0] - u[0]) * t, h, u[1] + (v[1] - u[1]) * t];
    p.quad('sky#4d7a6c', at(e, f, 0, y - 0.55), at(e, f, 1, y - 0.55), at(a, b, 1, y), at(a, b, 0, y));
    p.quad('#54746a', at(a, b, 0, y - 0.01), at(a, b, 1, y - 0.01), at(e, f, 1, y - 0.56), at(e, f, 0, y - 0.56), 0.8);
    for (let k = 0; k <= n; k++) p.limb(steel, at(a, b, k / n, y + 0.02), at(e, f, k / n, y - 0.53), 0.03, 0.03, 4);
    p.limb(steel, at(e, f, 0, y - 0.55), at(e, f, 1, y - 0.55), 0.045, 0.045, 5); p.limb(steel, at(a, b, 0, y), at(a, b, 1, y), 0.04, 0.04, 4);
  }
};

// ---------------------------------------------------------------- 8–10

/** seams and bolts of the glass panels between two rows of ribbon windows; [foot, head] of each strip */
export const panes = (long: number, rows: Array<Pt>, step: number, m: Mat): Draw => (p) => {
  const n = Math.max(1, Math.round(long / step));
  p.detail(0.03, () => { for (const [a, b] of rows) {
    for (const x of between(0, long, n)) p.flat(m, x - 0.012, x + 0.012, a, b, 0.006);
    for (let i = 0; i < n; i++) for (const t of [0.08, 0.36, 0.64, 0.92]) for (const u of [0.16, 0.84]) { const [x, y] = [((i + t) * long) / n, a + (b - a) * u]; p.flat('metal#7d8683', x - 0.022, x + 0.022, y - 0.022, y + 0.022, 0.008); }
  } });
};
/** ribbon windows, slightly before the wall: panes in dark frames of changing width, some of them closed by dark panels */
export const ribbons = (long: number, rows: Array<Pt>, ends: Pt): Draw => (p) => {
  const [a, b] = [ends[0], long - ends[1]], frame = 'metal#3f4a4f', widths = [0.85, 1.2, 1.2, 0.85, 1.2, 1.2, 1.2];
  rows.forEach(([lo, hi], r) => {
    p.box(frame, a - 0.05, b + 0.05, lo - 0.05, hi + 0.05, 0, 0.05);
    let x = a;
    for (let i = 0; x < b - 0.3; i++) {
      let w = widths[(i + r) % widths.length]; if (x + w > b - 0.5) w = b - x;
      const shut = widths[(i + r) % widths.length] < 1;
      p.flat(shut ? '#2b363d' : 'sky#40525c', x + 0.045, x + w - 0.045, lo + 0.05, hi - 0.05, 0.072);
      if (!shut && chance(i, r + long) < 0.17) p.flat('#7f8785', x + 0.08, x + w - 0.08, hi - 0.1 - (hi - lo) * (0.25 + chance(i, r + 3) * 0.5), hi - 0.08, 0.09);
      p.box(frame, x + w - 0.045, x + w + 0.045, lo, hi, 0.05, 0.14);
      x += w;
    }
    p.box(frame, a - 0.05, b + 0.05, lo - 0.09, lo - 0.02, 0, 0.12, true); p.box(frame, a - 0.05, b + 0.05, hi, hi + 0.06, 0, 0.12, true);
  });
};

// ---------------------------------------------------------------- doors

/** arch of cut stone round the way into a restaurant, as on the Ertlgasse side of no. 11; what stands behind shows through it. `half`: of the whole piece, `r`: of the opening */
export const stoneArch = (half: number, top: number, r: number, spring: number, m: Mat): Draw => (p, { x0: x }) => {
  const z = 0.36, o: Win = { x, w: r * 2, lo: 0, hi: spring + r, arch: true };
  p.wall(m, x - half, x + half, 0, top, [o], z, 0.34);
  bands(p, m, x - half, x + half, 0.6, top, z, 0.06, 0.55, [{ ...o, w: r * 2 + 0.5, hi: o.hi + 0.25 }], 0.045);
  p.arc(m, x, spring, r, r + 0.26, z, z + 0.08, 0, Math.PI, 18); bracket(p, m, x, spring + r - 0.05, spring + r + 0.42, z, 0.26, 0.28);
  for (const s of [-1, 1]) { p.quad(m, [x + s * half, 0, s > 0 ? z : 0], [x + s * half, 0, s > 0 ? 0 : z], [x + s * half, top, s > 0 ? 0 : z], [x + s * half, top, s > 0 ? z : 0]); p.box(m, x + s * (r + 0.13) - 0.13, x + s * (r + 0.13) + 0.13, 0, spring, z, z + 0.08); }
  p.quad(m, [x - half, top, z], [x + half, top, z], [x + half, top, 0], [x - half, top, 0]);
  // lamps beside it
  for (const s of [-1, 1]) { const u = x + s * (half - 0.13); p.box(IRON, u - 0.03, u + 0.03, 2.75, 3.1, z + 0.06, z + 0.2); p.box('glow#e9d6a8', u - 0.07, u + 0.07, 2.5, 2.8, z + 0.08, z + 0.22, true); }
};

/** house door at one end of no. 12, between pilasters of dark stone: two leaves with panels under a fanlight */
export const stoneDoor = (half: number, top: number, m: Mat): Draw => (p, { x0: x }) => {
  const [z, w, wood] = [0.4, half - 0.52, 'sash#3b2a22'];
  p.wall(m, x - half, x + half, 0, top, [{ x, w: w * 2, lo: 0, hi: 3.7 }], z, 0.16);
  for (const s of [-1, 1]) {
    p.quad(m, [x + s * half, 0, s > 0 ? z : 0], [x + s * half, 0, s > 0 ? 0 : z], [x + s * half, top, s > 0 ? 0 : z], [x + s * half, top, s > 0 ? z : 0]);
    const u = x + s * (half - 0.26);
    p.box(m, u - 0.2, u + 0.2, 0.8, top - 0.6, z, z + 0.08); p.box(m, u - 0.25, u + 0.25, 0, 0.8, z, z + 0.14); p.box(m, u - 0.25, u + 0.25, top - 0.6, top - 0.42, z, z + 0.15);
  }
  p.quad(m, [x - half, top, z], [x + half, top, z], [x + half, top, 0], [x - half, top, 0]);
  const d = z - 0.14;
  p.flat(wood, x - w, x + w, 0, 2.85, d); p.flat('sky#46535a', x - w, x + w, 2.95, 3.7, d);
  p.box(wood, x - w, x + w, 2.8, 2.98, d, d + 0.08); p.box('sash#2a1d17', x - 0.025, x + 0.025, 0, 2.8, d, d + 0.03);
  for (const t of [-0.5, 0, 0.5]) p.box(wood, x + t * w - 0.025, x + t * w + 0.025, 2.95, 3.7, d, d + 0.05);
  for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.9], [1.05, 2.6]]) { p.box(wood, x + s * w * 0.5 - w * 0.38, x + s * w * 0.5 + w * 0.38, a, b, d, d + 0.04); p.box('sash#4a362c', x + s * w * 0.5 - w * 0.26, x + s * w * 0.5 + w * 0.26, a + 0.12, b - 0.12, d + 0.04, d + 0.065); }
  p.box('metal#b59a5c', x + 0.07, x + 0.1, 1.05, 1.4, d + 0.04, d + 0.1, true);
};

const WARES = ['#6f3b33', '#d9d3c2', '#4d5f4b', '#a98448', '#3c4a5c', '#8a8378', '#5b4636'];
// ---------------------------------------------------------------- 14, Alpenvereinshaus

/** plain wall of a ground floor with the arched opening of a gate in a stretch that stands out: [from, to, how far], [middle, radius, spring] */
export const groundWall = (long: number, top: number, m: Mat, out: [number, number, number], gate: [number, number, number]): Draw => (p) => {
  const [a, b, d] = out, [x, r, spring] = gate; p.wall(m, 0, a, 0, top); p.wall(m, b, long, 0, top); p.wall(m, a, b, 0, top, [{ x, w: r * 2, lo: 0, hi: spring + r, arch: true }], d, 0.62);
  p.quad(m, [a, 0, 0], [a, 0, d], [a, top, d], [a, top, 0]); p.quad(m, [b, 0, d], [b, 0, 0], [b, top, 0], [b, top, d]);
};
/** slabs over windows: middles, half the width, foot and head */
export const slabs = (xs: number[], half: number, y0: number, y1: number, d: number, m: Mat): Draw => (p) => { for (const x of xs) { p.box(m, x - half, x + half, y0, (y0 + y1) / 2, 0, d * 0.62, true); p.box(m, x - half - 0.07, x + half + 0.07, (y0 + y1) / 2, y1, 0, d, true); } };
/** a piece moved out to the face of a stretch that stands before the wall */
export const before = (d: number, draw: Draw): Draw => (p, at) => { const q = new Part(); draw(q, at); p.add(q, 0, 0, d); };

/** pairs of small scrolls that carry the hoods over windows: middles of the windows, half the distance */
export const consoles = (xs: number[], half: number, y0: number, y1: number, m: Mat, out = 0.24, w = 0.13): Draw => (p) => { for (const x of xs) for (const s of [-1, 1]) bracket(p, m, x + s * half, y0, y1, 0, out, w); };
/** letters one by one along a front, from x0 to x1 */
export const letters = (s: string, x0: number, x1: number, y: number, h: number, z: number, m: Mat): Draw => (p) => { [...s].forEach((c, i) => p.text(m, c, x0 + ((x1 - x0) * i) / (s.length - 1), y, h, z, 0.07)); for (const v of [y + h * 0.2, y + h * 0.8]) p.box(IRON, x0 - 0.2, x1 + 0.2, v - 0.012, v + 0.012, z - 0.05, z - 0.025, true); for (let x = x0; x <= x1; x += (x1 - x0) / 5) p.box(IRON, x - 0.015, x + 0.015, y + h * 0.2, y + h * 0.8, 0, z - 0.03); };
/** arched gate of the passage between blocks of stone, laurel in the corners, over it two heavy brackets with a balcony of iron, boxes of flowers and a gilt star */
export const starGate = (r: number, spring: number, y: number, half: number, m: Mat, trim: Mat): Draw => (p, { x0: x }) => {
  const z = -0.42, wood = 'sash#4b3427';
  for (const s of [-1, 1]) { p.courses(trim, x + (s < 0 ? -half + 0.1 : r), x + (s < 0 ? -r : half - 0.1), 0.05, y - 0.55, 0, 0.12, 0.5, [], 0, 0.04); }
  p.arc(trim, x, spring, r, r + 0.3, 0, 0.2, 0, Math.PI, 18); for (const s of [-1, 1]) p.box(trim, x + s * (r + 0.15) - 0.15, x + s * (r + 0.15) + 0.15, 0, spring, 0, 0.18);
  p.box(trim, x - 0.17, x + 0.17, spring + r - 0.04, y - 0.4, 0, 0.32);
  p.flat(wood, x - r, x + r, 0, spring, z); p.arc('#2f2925', x, spring, 0, r, z - 0.03, z, 0, Math.PI, 16); p.box(wood, x - r, x + r, spring - 0.07, spring + 0.07, z, z + 0.08, true); p.box(wood, x - 0.05, x + 0.05, 0, spring, z, z + 0.07);
  for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.9], [1.05, spring - 0.2]]) { p.box('sash#5a4031', x + s * r * 0.5 - r * 0.36, x + s * r * 0.5 + r * 0.36, a, b, z, z + 0.05); p.box(wood, x + s * r * 0.5 - r * 0.24, x + s * r * 0.5 + r * 0.24, a + 0.12, b - 0.12, z + 0.05, z + 0.07); }
  p.detail(0.06, () => { for (let k = 1; k < 8; k++) { const a = (k * Math.PI) / 8; p.limb(IRON, [x, spring + 0.08, z + 0.04], [x + Math.cos(a) * r, spring + Math.sin(a) * r, z + 0.04], 0.018, 0.018, 4); } });
  for (const s of [-1, 1]) p.detail(0.1, () => { const [u, v] = [x + s * (r + 0.62), spring + r * 0.72]; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; leaf(p, trim, [u + Math.cos(a) * 0.2, v + Math.sin(a) * 0.2], [u + Math.cos(a + 0.8) * 0.34, v + Math.sin(a + 0.8) * 0.34], 0.1, 0.12, 0.05, 0.02, true); } });
  p.box('sash#2f4f7a', x + r + 0.42, x + r + 0.72, 2.0, 2.24, 0.12, 0.15); p.text('#e9e8e2', '14', x + r + 0.57, 2.05, 0.14, 0.15, 0.004);
  // balcony
  for (const s of [-1, 1]) { bracket(p, trim, x + s * 1.5, y - 0.95, y - 0.12, 0.1, 0.95, 0.34); }
  p.box(trim, x - half, x + half, y - 0.14, y, 0, 1.12, true); p.box(trim, x - half + 0.07, x + half - 0.07, y - 0.24, y - 0.14, 0, 1.0, true);
  const rail = (long: number, q: Part): void => { for (const h of [0.08, 0.98]) q.box(IRON, 0, long, y + h, y + h + 0.045, -0.025, 0.02, true); q.detail(0.04, () => { for (let u = 0.1; u < long; u += 0.125) q.box(IRON, u - 0.009, u + 0.009, y + 0.1, y + 1.0, -0.012, 0.006); }); };
  p.on([x - half + 0.05, 1.05], [x + half - 0.05, 1.05], (q, long) => rail(long, q)); p.on([x - half + 0.05, 0.05], [x - half + 0.05, 1.05], (q, long) => rail(long, q)); p.on([x + half - 0.05, 1.05], [x + half - 0.05, 0.05], (q, long) => rail(long, q));
  p.detail(0.1, () => { for (const s of [-1, 1]) { p.box('#6f5a48', x + s * 1.35 - 0.55, x + s * 1.35 + 0.55, y + 0.72, y + 0.94, 1.08, 1.3); for (let k = 0; k < 14; k++) p.ball(['#5f7a3f', '#4d6a38', '#a83a3f'][k % 3], [x + s * 1.35 + (chance(k, s + 2) - 0.5) * 1.05, y + 0.96 + chance(k, 5) * 0.16, 1.19 + (chance(k, 6) - 0.5) * 0.14], [0.1, 0.09, 0.09], 5); } });
  for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + (k / 5) * Math.PI * 2, at = (b: number, q: number): V3 => [x + Math.cos(b) * q, y + 0.52 + Math.sin(b) * q, 1.12]; p.tri(GOLD, at(a, 0.3), at(a + Math.PI * 0.8, 0.3 * 0.62), at(a - Math.PI * 0.8, 0.3 * 0.62)); }
};

// ---------------------------------------------------------------- 19, Van-Swieten-Hof

const DUST = '#a1988b', COPPER = 'metal#6c9c86', SLATE = 'tile#5d5f62';
/** a scroll that rolls up */
const curl = (p: Part, m: Mat, x: number, y: number, r: number, s: number, z0: number, z: number): void => { p.arc(m, x, y, r * 0.6, r, z0, z, 0, Math.PI * 1.85, 9); p.ball(m, [x + s * r * 0.1, y, (z0 + z) / 2], [r * 0.42, r * 0.42, (z - z0) * 0.6], 6); };

/** a vase in few steps, for places far above the street */
const pot = (p: Part, m: Mat, x: number, y: number, z: number, h: number): void => p.lathe(m, ([[0.19, 0], [0.07, 0.18], [0.27, 0.38], [0.31, 0.55], [0.2, 0.72], [0.27, 0.78], [0, 1.0]] as Pt[]).map(([r, v]): Pt => [r * h, y + v * h]), x, z, 8);

/** what lies over a triple window: beam on four pilasters, over it a half round with arms in a wreath, a vase at each end; `w` wide, from y to y + 1.5 */
export const lunettes = (xs: number[], w: number, y: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `rt lunette ${m}${w}`, x, y, 0, (q) => {
  const h = w / 2;
  q.box(m, -h - 0.12, h + 0.12, 0, 0.22, 0, 0.13); q.box(m, -h - 0.24, h + 0.24, 0.22, 0.3, 0, 0.34, true); q.box(m, -h - 0.3, h + 0.3, 0.3, 0.4, 0, 0.42, true);
  // the half round: moulding over a hollow field
  const r = h * 0.62, n = 14, at = (i: number, k: number): Pt => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * (r + k), 0.42 + Math.sin(a) * (r * 0.78 + k)]; };
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(i, 0), at(i + 1, 0), at(i + 1, 0.17), at(i, 0.17)]; q.quad(m, [...a, 0.32], [...b, 0.32], [...c, 0.36], [...d, 0.36]); q.quad(m, [...d, 0.36], [...c, 0.36], [...c, 0], [...d, 0]); q.quad(m, [...a, 0.05], [...b, 0.05], [...b, 0.32], [...a, 0.32], 0.7); q.tri(m, [0, 0.42, 0.05], [...b, 0.05], [...a, 0.05]); }
  shield(q, m, 0, 0.9, 0.08, 0.86, 0.78); for (const s of [-1, 1]) q.detail(0.09, () => { for (let k = 0; k < 4; k++) leaf(q, m, [s * (0.4 + k * 0.1), 0.5 + k * 0.02], [s * (0.62 + k * 0.13), 1.02 - k * 0.13], 0.15, 0.06, 0.08, s * 0.05, true); });
  q.box(m, -0.12, 0.12, 0.42 + r * 0.78, 0.42 + r * 0.78 + 0.34, 0, 0.42); q.curve(() => q.ball(m, [0, 0.42 + r * 0.78 + 0.42, 0.24], [0.13, 0.14, 0.13], 7));
  for (const s of [-1, 1]) { q.box(m, s * (h + 0.05) - 0.16, s * (h + 0.05) + 0.16, 0.4, 0.62, 0, 0.36); q.curve(() => pot(q, m, s * (h + 0.05), 0.62, 0.19, 0.78)); q.limb(m, [s * (r + 0.24), 0.5, 0.12], [s * (h - 0.1), 0.62, 0.12], 0.1, 0.05, 6); }
}); };
/** two arms of a gable that swing up and end before a vase, with drops of leaves beside the arches under it; from y to y + 1.5 */
export const swans = (xs: number[], w: number, y: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `rt swan ${m}${w}`, x, y, 0, (q) => {
  const h = w / 2 + 0.3;
  q.box(m, -h, h, 0, 0.14, 0, 0.16); q.box(m, -h - 0.1, h + 0.1, 0.14, 0.26, 0, 0.32, true);
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 6 }, (_, i): Pt => { const t = i / 5; return [s * (h + 0.06 - t * (h - 0.3)), 0.27 + Math.sin(t * Math.PI * 0.5) * 0.66]; });
    for (let i = 0; i < 5; i++) { const [a, b] = s < 0 ? [pts[i], pts[i + 1]] : [pts[i + 1], pts[i]]; for (const [d0, d1, z] of [[0, 0.1, 0.24], [0.1, 0.2, 0.36]]) { q.quad(m, [a[0], a[1] + d0, z], [b[0], b[1] + d0, z], [b[0], b[1] + d1, z], [a[0], a[1] + d1, z]); q.quad(m, [a[0], a[1] + d1, z], [b[0], b[1] + d1, z], [b[0], b[1] + d1, 0], [a[0], a[1] + d1, 0]); q.quad(m, [a[0], a[1] + d0, 0], [b[0], b[1] + d0, 0], [b[0], b[1] + d0, z], [a[0], a[1] + d0, z], 0.7); } q.quad(m, [a[0], 0.26, 0.06], [b[0], 0.26, 0.06], [b[0], b[1], 0.06], [a[0], a[1], 0.06]); }
    curl(q, m, s * 0.3, 0.98, 0.16, s, 0, 0.36);
    // drops
    q.box(m, s * (h - 0.02) - 0.1, s * (h - 0.02) + 0.1, -0.3, 0, 0, 0.14); q.detail(0.08, () => { for (let k = 0; k < 4; k++) q.ball(m, [s * (h - 0.02) + (k % 2 ? 0.035 : -0.035), -0.42 - k * 0.27, 0.04], [0.11 - k * 0.014, 0.17, 0.06], 5); });
  }
  q.box(m, -0.17, 0.17, 0.26, 0.6, 0, 0.3); q.curve(() => pot(q, m, 0, 0.6, 0.17, 0.86));
}); };
/** a band of long framed fields with a knob between each two, from x0 to x1 */
export const frames = (spans: Pt[], y0: number, y1: number, m: Mat): Draw => (p) => { for (const [a, b] of spans) {
  const n = Math.max(2, Math.round((b - a) / 1.9)), w = (b - a) / n;
  for (let k = 0; k < n; k++) { const [l, r] = [a + k * w + 0.24, a + (k + 1) * w - 0.24], c = 0.05; for (const g of [0, 0.15]) for (const [u, v, e, f] of [[l + g, r - g, y0 + g, y0 + g + c], [l + g, r - g, y1 - g - c, y1 - g], [l + g, l + g + c, y0 + g, y1 - g], [r - g - c, r - g, y0 + g, y1 - g]]) p.box(m, u, v, e, f, 0, 0.04); if (k) { p.ball(m, [a + k * w, (y0 + y1) / 2, 0], [0.13, 0.13, 0.09], 8); p.arc(m, a + k * w, (y0 + y1) / 2, 0.15, 0.19, 0, 0.04, 0, Math.PI * 2, 10); } }
} };
/** great arms in scrollwork over the arched windows of the wings */
export const armsOver = (xs: number[], y: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `rt arms ${m}`, x, y, 0, (q) => {
  shield(q, m, 0, 0.75, 0.06, 1.0, 0.79); q.curve(() => q.ball(m, [0, 0.72, 0.08], [0.36, 0.52, 0.1], 10)); mask(q, m, 0, 1.42, 0.1, 0.38);
  for (const s of [-1, 1]) { curl(q, m, s * 0.8, 1.15, 0.22, s, 0, 0.14); curl(q, m, s * 0.72, 0.5, 0.17, -s, 0, 0.12); q.limb(m, [s * 0.94, 1.25, 0.06], [s * 1.2, 0.6, 0.05], 0.09, 0.04, 6); q.detail(0.1, () => { for (let k = 0; k < 3; k++) leaf(q, m, [s * (0.95 + (k % 2) * 0.1), 1.0 - k * 0.3], [s * (1.24 + (k % 2) * 0.1), 0.8 - k * 0.3], 0.16, 0.03, 0.06, 0.02, true); }); }
}); };
/** ordinary-sized banded stone between the windows of the wings: [from, to], and what is left out of it by [middle, half width, foot, head] */
export const wings = (spans: Pt[], rows: Array<[number, number, number, number, number]>, m: Mat): Draw => (p) => { for (const [a, b] of spans) { const x = (a + b) / 2; for (const [y0, y1, w, lo, hi] of rows) p.courses(m, a, b, y0, y1, 0, 0.055, 0.46, w ? [{ x, w: w + 0.12, lo: lo - 0.05, hi: hi + 0.05 }] : [], 0, 0.07); } };

/** the middle of the front: gate under two bearded men who carry a broken gable, oval with the year, tablet, relief, urn */
export const swietenGate = (m: Mat, dark: Mat): Draw => (p, { x0: x }) => {
  // the tower over the gate is a house of its own in the city's data and stands down to the ground 0.22 m behind this front: the gate hangs before it
  const r = 1.2, spring = 2.7, b0 = -0.17, z = b0 + 0.07, n = 14;
  // rough blocks beside, arch, gate
  for (const s of [-1, 1]) p.courses(dark, x + (s < 0 ? -2.2 : 1.25), x + (s < 0 ? -1.25 : 2.2), 0.05, 4.3, 0, 0.16, 0.52, [], 0, 0.05);
  p.flat('#1a1817', x - r, x + r, 0, spring, b0); p.arc('#1a1817', x, spring, 0, r, b0 - 0.02, b0, 0, Math.PI, 16);
  for (let i = 0; i < n; i++) { const [a, b] = [Math.PI * (i / n) + 0.01, Math.PI * ((i + 1) / n) - 0.01]; p.arc(dark, x, spring, r, r + 0.3, 0, 0.24, a, b, 2); }
  // bearded giants with folded arms on tapering posts
  for (const s of [-1, 1]) {
    const u = x + s * 1.78, post = (y0: number, w0: number, y1: number, w1: number, d: number): void => p.prism(m, [[u - w0, y0], [u + w0, y0], [u + w1, y1], [u - w1, y1]], 0, d);
    p.box(m, u - 0.46, u + 0.46, 0, 0.42, 0, 0.62); p.box(m, u - 0.4, u + 0.4, 0.42, 0.52, 0, 0.56, true); post(0.52, 0.27, 1.95, 0.4, 0.46); post(0.7, 0.17, 1.8, 0.27, 0.5); shield(p, m, u, 1.42, 0.5, 0.4, 0.5);
    sitting(p, 'giant', m, u, 1.66, 0.34, 1.5, -s * 0.28, s < 0); p.box(m, u - 0.36, u + 0.36, 3.75, 4.24, 0, 0.36);
  }
  // gate of wrought iron before the dark passage: two leaves with closed foot, bars and scrolls, scrolls in the arch, the blue number
  p.box(IRON, x - r, x + r, spring - 0.06, spring + 0.08, b0, z, true); p.box(IRON, x - 0.05, x + 0.05, 0, spring, b0, z); for (const s of [-1, 1]) {
    const c = x + s * r * 0.5; p.box(IRON, c - 0.55, c + 0.55, 0.08, 0.85, b0, b0 + 0.04); p.box('iron#303136', c - 0.42, c + 0.42, 0.2, 0.73, b0 + 0.04, b0 + 0.055); p.box(IRON, x + (s > 0 ? r - 0.06 : -r), x + (s > 0 ? r : -r + 0.06), 0, spring, b0, z); p.box(IRON, c - 0.55, c + 0.55, 1.98, 2.03, b0, z - 0.02);
    p.detail(0.05, () => { for (let k = 0; k < 6; k++) p.box(IRON, c - 0.45 + k * 0.18 - 0.011, c - 0.45 + k * 0.18 + 0.011, 0.85, spring - 0.06, b0 + 0.02, b0 + 0.042); });
    for (const [v, q] of [[1.2, 0.17], [1.62, 0.17], [2.32, 0.2]]) for (const h of [-1, 1]) curl(p, IRON, c + h * 0.23, v, q, -h, b0 + 0.02, b0 + 0.055);
  }
  for (const s of [-1, 1]) { curl(p, IRON, x + s * 0.3, spring + 0.36, 0.24, s, b0 + 0.02, b0 + 0.055); curl(p, IRON, x + s * 0.76, spring + 0.32, 0.2, -s, b0 + 0.02, b0 + 0.055); curl(p, IRON, x + s * 0.48, spring + 0.77, 0.19, s, b0 + 0.02, b0 + 0.055); } p.box(IRON, x - 0.018, x + 0.018, spring, spring + r, b0 + 0.02, b0 + 0.05);
  p.box('#22366f', x - 0.16, x + 0.16, spring - 0.12, spring + 0.12, z, z + 0.02); p.text('#e8e8e4', '19', x, spring - 0.04, 0.13, z + 0.022, 0.004);
  // beam on the heads, oval with the year under a mask
  p.box(m, x - 2.35, x + 2.35, 4.22, 4.46, 0, 0.5); p.box(m, x - 2.5, x + 2.5, 4.46, 4.62, 0, 0.72, true);
  // the oval is black with gilt letters; under it a laughing head as the keystone
  const oval = (e: Mat, u: number, v: number, z0: number, z1: number): void => p.curve(() => { const k = 24, at = (i: number): Pt => { const t = (i / k) * Math.PI * 2; return [x + Math.cos(t) * u, 4.4 + Math.sin(t) * v]; }; for (let i = 0; i < k; i++) { const [c, d] = [at(i), at(i + 1)]; p.tri(e, [x, 4.4, z1], [...c, z1], [...d, z1]); p.quad(e, [...c, z1], [...c, z0], [...d, z0], [...d, z1]); } });
  oval(m, 0.86, 0.5, 0.1, 0.8); oval('sash#1f2225', 0.72, 0.38, 0.8, 0.815); for (const [t, y, h] of [['VAN SWIETEN-', 4.52, 0.12], ['HOF', 4.35, 0.12], ['ERBAUT 1896', 4.16, 0.12]] as Array<[string, number, number]>) p.text(GOLD, t, x, y, h, 0.816, 0.006);
  for (const s of [-1, 1]) { curl(p, m, x + s * 0.86, 4.72, 0.17, s, 0.4, 0.86); curl(p, m, x + s * 0.8, 4.08, 0.14, -s, 0.4, 0.84); } mask(p, m, x, 3.78, 0.34, 0.5); p.box(m, x - 0.2, x + 0.2, 3.5, 4.0, 0, 0.36);
  // two arms of the gable with shells
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 9 }, (_, i): Pt => { const t = i / 8; return [x + s * (2.45 - t * 1.45), 4.64 + Math.sin(t * Math.PI * 0.55) * 1.0]; });
    for (let i = 0; i < 8; i++) { const [a, b] = s < 0 ? [pts[i], pts[i + 1]] : [pts[i + 1], pts[i]]; p.quad(m, [a[0], a[1], 0.6], [b[0], b[1], 0.6], [b[0], b[1] + 0.2, 0.68], [a[0], a[1] + 0.2, 0.68]); p.quad(m, [a[0], a[1] + 0.2, 0.68], [b[0], b[1] + 0.2, 0.68], [b[0], b[1] + 0.2, 0], [a[0], a[1] + 0.2, 0]); p.quad(m, [a[0], a[1], 0.1], [b[0], b[1], 0.1], [b[0], b[1], 0.6], [a[0], a[1], 0.6], 0.7); p.quad(m, [a[0], 4.6, 0.12], [b[0], 4.6, 0.12], [b[0], b[1], 0.12], [a[0], a[1], 0.12]); }
    curl(p, m, x + s * 0.98, 5.62, 0.26, s, 0, 0.68); p.detail(0.1, () => { for (let k = 0; k < 7; k++) { const a = (k / 6) * Math.PI; p.limb(m, [x + s * 1.75, 4.72, 0.2], [x + s * 1.75 + Math.cos(a) * 0.42, 4.72 + Math.sin(a) * 0.42, 0.34], 0.03, 0.07, 5); } });
  }
  // window over the gate, tablet
  p.box(m, x - 0.95, x - 0.72, 5.0, 7.05, 0, 0.16); p.box(m, x + 0.72, x + 0.95, 5.0, 7.05, 0, 0.16);
  p.box(m, x - 1.5, x + 1.5, 7.08, 8.55, 0, 0.12); p.box(m, x - 1.62, x + 1.62, 7.0, 7.12, 0, 0.26, true); p.box(m, x - 1.75, x + 1.75, 8.5, 8.72, 0, 0.42, true); p.box('#b9b1a2', x - 1.38, x + 1.38, 7.24, 8.36, 0.12, 0.15);
  [['WITWEN- UND WAISEN-', 8.02, 0.17], ['SOCIETÄT DES WIENER', 7.76, 0.17], ['MEDIC. DOCTOREN-', 7.5, 0.17], ['COLLEGIUMS', 7.28, 0.15]].forEach(([s, y, h]) => p.text('#4a443c', s as string, x, y as number, h as number, 0.152, 0.006));
  // relief over the tall window: two women and a wreath; urn over the arched one
  p.box(m, x - 1.15, x + 1.15, 13.05, 13.22, 0, 0.3, true); p.box(m, x - 1.0, x + 1.0, 14.42, 14.58, 0, 0.24, true); for (const s of [-1, 1]) { sitting(p, s < 0 ? 'child' : 'childTurned', m, x + s * 0.55, 13.42, 0.05, 0.95, s * 0.25); curl(p, m, x + s * 1.08, 13.42, 0.2, s, 0, 0.2); } shield(p, m, x, 13.95, 0.03, 0.42, 0.6);
  p.arc(m, x, 16.15, 0.72, 0.9, 0, 0.14, 0, Math.PI, 14); for (const s of [-1, 1]) { p.box(m, x + s * 0.81 - 0.09, x + s * 0.81 + 0.09, 14.6, 16.15, 0, 0.14); p.box(m, x + s * 1.02 - 0.14, x + s * 1.02 + 0.14, 16.95, 17.2, 0, 0.2); }
  p.box(m, x - 1.2, x + 1.2, 17.02, 17.18, 0, 0.32, true); p.curve(() => pot(p, m, x, 17.18, 0.2, 1.0)); for (const s of [-1, 1]) { curl(p, m, x + s * 0.55, 17.42, 0.22, s, 0, 0.18); }
};

/** roof of no. 19 in place of the uneven one of the model: slate, copper over it, flat behind, small domes over the wings, in the middle a temple with a great dome and the goddess of health */
export const swietenRoof = (domes: number[], c: number): Draw => (p) => {
  const sheet = (m: Mat, a: V3, b: V3, d: V3, e: V3): void => p.quad(m, a, b, d, e);
  sheet(SLATE, [0, 23.38, 0.02], [63.5, 23.38, 0.02], [62.1, 27.1, -2.1], [0, 27.1, -2.1]); sheet(COPPER, [0, 27.1, -2.1], [62.1, 27.1, -2.1], [60.0, 29.5, -6.9], [0, 29.5, -6.9]);
  p.box(COPPER, 0, 62.1, 27.02, 27.16, -2.16, -2.02, true);
  // left end, right end
  p.quad('#a49c90', [0, 24.4, -6.9], [0, 23.3, 0], [0, 27.1, -2.1], [0, 29.5, -6.9]); p.quad(SLATE, [63.5, 23.38, 0], [60.5, 27.0, -4.4], [60.5, 28.25, -4.4], [62.1, 27.1, -2.1]); p.tri(COPPER, [62.1, 27.1, -2.1], [60.5, 28.25, -4.4], [60.0, 29.5, -6.9]);
  const deck = (x0: number, x1: number, z0: number, z1: number, y: number): void => p.quad('#8e8d88', [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  deck(11.3, 60.0, -6.9, -10.5, 29.5); deck(11.3, 54.6, -10.5, -14.1, 29.5); deck(11.3, 58.6, -14.1, -17.0, 29.5); deck(-0.2, 11.3, -6.9, -10.4, 25.9); deck(8.6, 11.3, -10.4, -13.6, 25.9); deck(1.9, 11.3, -13.6, -17.0, 25.9);
  p.quad('#b3aca0', [11.3, 25.9, -6.9], [11.3, 25.9, -17.0], [11.3, 29.5, -17.0], [11.3, 29.5, -6.9]); p.quad('#b3aca0', [11.3, 25.9, -6.9], [0, 25.9, -6.9], [0, 29.5, -6.9], [11.3, 29.5, -6.9]); p.quad('#b3aca0', [1.9, 25.9, -17.0], [11.3, 25.9, -17.0], [11.3, 29.5, -17.0], [1.9, 29.5, -17.0]);
  p.quad(COPPER, [30.5, 25.4, -23.0], [1.5, 25.4, -23.7], [1.9, 29.5, -17.0], [30.5, 29.5, -17.0]); p.quad(COPPER, [57.7, 26.9, -20.8], [30.5, 26.9, -21.5], [30.5, 29.5, -17.0], [58.6, 29.5, -17.0]); p.quad(COPPER, [57.4, 23.4, -22.4], [30.5, 23.4, -23.0], [30.5, 26.9, -21.5], [57.7, 26.9, -20.8]);
  p.quad('#a49c90', [1.5, 25.4, -23.7], [1.9, 25.4, -17.0], [1.9, 29.5, -17.0], [1.9, 29.5, -17.0]); p.tri('#a49c90', [58.6, 26.0, -17.0], [57.5, 24.0, -22.0], [58.6, 29.5, -17.0]); p.tri('#a49c90', [57.5, 24.0, -22.0], [57.7, 26.9, -20.8], [58.6, 29.5, -17.0]); p.quad('#a49c90', [30.5, 23.4, -23.0], [30.5, 25.4, -23.0], [30.5, 27.6, -20.2], [30.5, 26.9, -21.5]);
  // seams of the copper, a rail on the edge
  p.detail(0.05, () => { for (let x = 0.6; x < 60; x += 0.75) p.limb('metal#7da894', [x, 27.12, -2.1], [x * 0.985, 29.52, -6.9], 0.022, 0.022, 3); });
  const dome = (x: number, z: number, r: number, y: number, h: number, ribs: number): void => {
    const N = r > 2 ? 8 : 6, prof = Array.from({ length: N + 1 }, (_, i): Pt => { const a = (i / N) * Math.PI * 0.5; return [Math.max(0.05, Math.cos(a) * r), y + Math.sin(a) * h]; });
    p.lathe(COPPER, [[r + 0.16, y - 0.24], [r + 0.2, y - 0.1], [r + 0.06, y], ...prof], x, z, 18);
    p.detail(0.06, () => { for (let k = 0; k < ribs; k++) { const a = (k / ribs) * Math.PI * 2; for (let i = 0; i < N; i += 2) { const [u, v] = [prof[i], prof[i + 2]]; p.limb('metal#83ad98', [x + Math.sin(a) * u[0], u[1], z + Math.cos(a) * u[0]], [x + Math.sin(a) * v[0], v[1], z + Math.cos(a) * v[0]], 0.05, 0.05, 3); } } });
  };
  for (const x of domes) {
    const z = -1.75; p.box(DUST, x - 1.7, x + 1.7, 23.2, 24.7, z - 1.6, z + 1.55); p.box(DUST, x - 1.82, x + 1.82, 24.7, 24.88, z - 1.7, z + 1.7, true); dome(x, z, 1.62, 25.1, 1.75, 10); p.lathe(COPPER, [[1.6, 24.86], [1.6, 25.1]], x, z, 24); p.curve(() => p.ball(COPPER, [x, 27.0, z], [0.22, 0.26, 0.22], 8));
    // little curved gable with an urn at each side
    p.arc(DUST, x, 24.3, 0, 1.0, z + 1.5, z + 1.72, 0, Math.PI, 12); p.arc(DUST, x, 24.3, 0.95, 1.14, z + 1.5, z + 1.86, 0, Math.PI, 12); shield(p, DUST, x, 24.72, z + 1.72, 0.7, 0.62); p.box(DUST, x - 1.8, x + 1.8, 24.18, 24.34, z + 1.5, z + 1.8, true);
    for (const s of [-1, 1]) p.curve(() => pot(p, DUST, x + s * 1.5, 24.34, z + 1.66, 0.8));
  }
  // the temple: three openings between columns on a parapet, corners set back, a beam, gables and urns, the dome and the figure
  const z = -0.08, w = 2.1; p.box(DUST, c - w, c + w, 23.2, 24.5, z - 3.4, z); p.box(DUST, c - w - 0.1, c + w + 0.1, 24.42, 24.56, z - 3.5, z + 0.1, true);
  p.box('#4c4a47', c - w + 0.45, c + w - 0.45, 24.5, 26.7, z - 3.1, z - 0.72);
  for (const u of [-1.85, -0.72, 0.72, 1.85]) for (const [e, f] of [[u, -0.24], [u, -3.1]] as Pt[]) p.lathe(DUST, [[0.25, 24.55], [0.18, 24.72], [0.145, 26.45], [0.25, 26.7]], c + e, z + f, 10);
  for (const f of [-1.2, -2.15]) for (const s of [-1, 1]) p.lathe(DUST, [[0.2, 24.55], [0.145, 26.45], [0.24, 26.7]], c + s * 1.85, z + f, 9);
  p.box(DUST, c - w - 0.05, c + w + 0.05, 26.68, 27.02, z - 3.4, z + 0.05); p.box(DUST, c - w - 0.25, c + w + 0.25, 27.02, 27.22, z - 3.6, z + 0.26, true);
  p.arc(DUST, c, 27.2, 0, 0.95, z - 0.2, z + 0.06, 0, Math.PI, 12); p.arc(DUST, c, 27.2, 0.9, 1.08, z - 0.2, z + 0.22, 0, Math.PI, 12); shield(p, DUST, c, 27.62, z + 0.06, 0.66, 0.6);
  for (const s of [-1, 1]) for (const f of [-0.1, -3.2]) p.curve(() => pot(p, DUST, c + s * 1.95, 27.2, z + f, 1.05));
  p.lathe(DUST, [[2.25, 27.2], [2.25, 27.55], [2.42, 27.6], [2.42, 27.72]], c, z - 1.7, 28); dome(c, z - 1.7, 2.35, 27.85, 2.35, 16);
  p.lathe(COPPER, [[0.62, 30.1], [0.5, 30.3], [0.26, 30.5], [0.3, 30.7], [0.2, 30.8]], c, z - 1.7, 12); p.curve(() => p.ball(COPPER, [c, 31.05, z - 1.7], 0.32, 12)); sitting(p, 'hygieia', 'metal#7ea893', c - 0.1, 31.3, z - 1.7, 1.12);
  p.limb('metal#7ea893', [c + 0.72, 32.5, z - 1.6], [c + 0.62, 33.9, z - 1.6], 0.035, 0.03, 5);
};

// ---------------------------------------------------------------- 21, Zu den drei Raben

const RAVEN = '#c9ad70', RAVENT = '#d2bc87', RAVENL = '#e0d2a8', LEAD = 'metal#7f8890', HOOF = '#c3a565';
/** a round tower that grows out of the corner on a bowl, with an onion of lead: axis, turns of its windows, turns of its ends, where the bowl begins */
export const ravenTower = (cx: number, cz: number, R: number, turns: number[], from: number, to: number): Draw => (p) => {
  const t = new Part(), h = Math.asin(0.62 / R), flat = R * Math.cos(h);
  const turn = (m: Mat, prof: Pt[], a = from, b = to, seg = 16): void => t.lathe(m, prof, 0, 0, seg, a, b);
  const on = (a: number, r: number, draw: (q: Part) => void): void => { const q = new Part(); draw(q); t.add(q, Math.sin(a) * r, 0, Math.cos(a) * r, a); };
  const rows: Array<[number, number, number, number]> = [[8.65, 9.1, 11.3, 12.35], [12.35, 13.25, 15.25, 16.35], [16.35, 17.15, 19.0, 20.3], [20.3, 21.2, 22.7, 24.2]], ends = [from, ...turns.flatMap((a) => [a - h, a + h]), to], piers = turns.slice(1).map((a, i) => (a + turns[i]) / 2);
  for (const [i, [y0, lo, hi, y1]] of rows.entries()) {
    for (let k = 0; k < ends.length; k += 2) if (ends[k + 1] - ends[k] > 0.02) turn(RAVEN, [[R, y0], [R, y1]], ends[k], ends[k + 1], 5);
    for (const a of turns) on(a, flat, (q) => { const o: Win = { x: 0, w: 0.98, lo, hi }; q.wall(RAVEN, -0.62, 0.62, y0, y1, [o], 0, 0.26); q.casement(o, -0.16, 'sash#ecebe6', 2, 2, '#33424a'); q.surround(RAVENL, o, 0, 0.13, 0.06, 0.1);
      if (i === 0) return; if (i < 3) { const c = lo - 0.45; q.box(RAVENL, -0.48, 0.48, c - 0.2, c + 0.2, 0.0, 0.07); q.box(RAVENL, -0.34, 0.34, c - 0.27, c + 0.27, 0, 0.065); q.detail(0.1, () => { for (const s of [-1, 1]) curl(q, RAVENL, s * 0.42, c - 0.16, 0.1, s, 0, 0.09); }); }
      if (i > 1) { const c = hi + 0.62; tendril(q, RAVENL, -0.56, -0.05, c, 0.5, 0.03); tendril(q, RAVENL, 0.05, 0.56, c, 0.5, 0.03); q.ball(RAVENL, [0, c + 0.05, 0.06], [0.16, 0.24, 0.08], 7); } });
    for (const a of [...piers, turns[0] - 0.5, turns[turns.length - 1] + 0.5]) if (a > from + 0.1 && a < to - 0.1) on(a, R, (q) => {
      if (i === 0) { q.detail(0.05, () => { for (let y = 9.0; y < 11.2; y += 0.42) q.box(RAVENT, -0.24, 0.24, y, y + 0.36, -0.03, 0.05); }); q.curve(() => { q.ball(RAVENL, [0, 11.55, 0.04], [0.2, 0.26, 0.12], 7); }); }
      else if (i === 1) { q.box(RAVENT, -0.17, 0.17, lo, hi + 0.1, -0.03, 0.05); q.curve(() => q.ball(RAVENL, [0, lo - 0.45, 0.02], [0.17, 0.3, 0.1], 7)); }
      else { q.box(RAVENT, -0.2, 0.2, hi + 0.35, hi + 0.62, -0.03, 0.14); q.curve(() => { for (let k = 0; k < 5; k++) q.ball(RAVENL, [k % 2 ? 0.05 : -0.05, hi + 0.25 - k * 0.25, 0.03], [0.17 - k * 0.02, 0.21, 0.06], 6); }); }
    });
  }
  // rings
  turn(RAVENT, [[R, 8.3], [R + 0.16, 8.36], [R + 0.16, 8.5], [R + 0.24, 8.56], [R + 0.24, 8.66], [R, 8.76]]); turn(RAVENT, [[R, 12.1], [R + 0.08, 12.16], [R + 0.22, 12.32], [R + 0.22, 12.42], [R, 12.52]]); turn(RAVENT, [[R, 16.15], [R + 0.08, 16.2], [R + 0.22, 16.36], [R + 0.22, 16.46], [R, 16.56]]);
  turn(RAVENT, [[R, 20.0], [R + 0.1, 20.06], [R + 0.16, 20.2], [R + 0.34, 20.42], [R + 0.38, 20.6], [R + 0.38, 20.7], [R, 20.86]]); turn(RAVENT, [[R, 23.9], [R + 0.08, 23.95], [R + 0.12, 24.15], [R + 0.24, 24.35], [R + 0.28, 24.5], [R + 0.28, 24.66], [R - 0.1, 24.78]], from - 0.3, to + 0.3, 20);
  for (const [y, r] of [[13.12, 0.1], [17.02, 0.1]]) turn(RAVENT, [[R, y - 0.06], [R + r, y - 0.03], [R + r, y + 0.04], [R, y + 0.06]]);
  // the bowl: apron, wreath, ribs that run down to a shield on the corner
  turn(RAVEN, [[0.25, 5.35], [0.5, 5.6], [0.95, 6.1], [1.4, 6.65], [1.85, 7.15], [R + 0.04, 7.32], [R + 0.13, 7.45], [R + 0.17, 7.62], [R + 0.13, 7.8], [R + 0.03, 7.92], [R, 8.3]], from, to, 18);
  for (let a = from + 0.1, k = 0; a < to; a += 0.135, k++) on(a, R + 0.06, (q) => { const e = k % 2 ? 1 : -1; leaf(q, k % 3 ? RAVENT : RAVENL, [-0.12, 7.62 - e * 0.13], [0.2, 7.62 + e * 0.17], 0.2, 0.02, 0.13, e * 0.05, true); if (k % 4 === 1) q.curve(() => q.ball(RAVENL, [0.03, 7.6, 0.1], [0.09, 0.09, 0.07], 5)); });
  const mid = (from + to) / 2; for (const d of [-1.05, -0.62, 0.62, 1.05]) if (mid + d > from && mid + d < to) for (const [r0, y0, r1, y1] of [[1.93, 7.22, 1.4, 6.62], [1.4, 6.62, 0.95, 6.08], [0.95, 6.08, 0.46, 5.56]]) { const s = Math.sin(mid + d), c = Math.cos(mid + d); t.limb(RAVEN, [s * r0, y0, c * r0], [s * r1, y1, c * r1], 0.075, 0.065, 6); }
  on(mid, 1.35, (q) => { shield(q, RAVENL, 0, 6.55, 0.1, 1.0, 1.15); });
  // the onion
  t.lathe(LEAD, [[R + 0.02, 24.7], [R - 0.1, 24.95], [R + 0.02, 25.2], [R + 0.22, 25.7], [R + 0.24, 26.2], [R + 0.05, 26.75], [R - 0.45, 27.3], [R - 1.0, 27.75], [0.78, 28.05], [0.62, 28.3], [0.66, 28.36], [0.3, 28.8], [0.17, 29.3], [0.13, 29.45]], 0, 0, 24);
  t.detail(0.1, () => { for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, P: Pt[] = [[R + 0.03, 25.2], [R + 0.25, 25.95], [R + 0.06, 26.75], [R - 0.44, 27.3], [0.8, 28.05]]; for (let i = 0; i < 4; i++) t.limb('metal#8d969d', [Math.sin(a) * P[i][0], P[i][1], Math.cos(a) * P[i][0]], [Math.sin(a) * P[i + 1][0], P[i + 1][1], Math.cos(a) * P[i + 1][0]], 0.045, 0.045, 4); } });
  for (const a of [mid - 0.78, mid + 0.78]) on(a, 0, (q) => q.curve(() => { q.limb('metal#8d969d', [0, 28.2, 0.8], [0, 27.35, R - 0.35], 0.16, 0.24, 6); q.limb('metal#8d969d', [0, 27.35, R - 0.35], [0, 26.1, R + 0.28], 0.24, 0.18, 6); q.ball('metal#8d969d', [0, 28.25, 0.78], [0.2, 0.18, 0.2], 6); }));
  t.curve(() => { t.ball(LEAD, [0, 29.72, 0], [0.32, 0.3, 0.32], 10); t.lathe(LEAD, [[0.1, 30.0], [0.2, 30.2], [0.08, 30.35], [0.24, 30.75], [0.22, 31.05], [0.07, 31.3], [0, 31.4]], 0, 0, 10); });
  p.add(t, cx, 0, cz);
};
/** a square bay over three storeys: middle, width, depth; windows [foot, head] with a narrow one in each side, a curved gable and a cap of copper; below, a bracket that hollows out over an arched window */
export const ravenBay = (x: number, w: number, d: number, wins: Pt[]): Draw => (p) => {
  const [a, b] = [x - w / 2, x + w / 2], [y0, y1] = [8.5, 19.85];
  const holes = wins.map(([lo, hi]): Win => ({ x, w: 1.15, lo, hi }));
  const cut = [y0, 12.3, 16.35, y1]; holes.forEach((o, k) => p.wall(RAVEN, a, b, cut[k], cut[k + 1], [o], d, 0.26)); for (const o of holes) { p.casement(o, d - 0.16, 'sash#ecebe6', 2, 2, '#33424a'); p.surround(RAVENL, o, d, 0.16, 0.07, 0.12); }
  for (const [A, B] of [[[a, 0], [a, d]], [[b, d], [b, 0]]] as Array<[Pt, Pt]>) p.on(A, B, (q, long) => { const list = wins.map(([lo, hi]): Win => ({ x: long / 2, w: 0.34, lo: lo + 0.12, hi: hi - 0.05 })); list.forEach((o, k) => q.wall(RAVEN, 0, long, cut[k], cut[k + 1], [o], 0, 0.2)); for (const o of list) q.casement(o, -0.14, 'sash#ecebe6', 1, 2, '#33424a'); });
  // corners in blocks on the lower floor, strips above; ledges, carved fields under the windows
  for (const s of [-1, 1]) { const u = x + s * (w / 2 - 0.24); p.courses(RAVENT, u - 0.24, u + 0.24, 8.9, 12.1, d, 0.05, 0.42, [], 0, 0.05); for (const [c, e] of [[13.3, 15.9], [17.3, 19.5]]) { p.box(RAVENT, u - 0.17, u + 0.17, c, e, d, d + 0.05); } p.curve(() => { for (let k = 0; k < 5; k++) p.ball(RAVENL, [u, 19.2 - k * 0.22, d + 0.06], [0.13 - k * 0.012, 0.14, 0.07], 6); }); }
  const round: Pt[] = [[a, 0], [a, d], [b, d], [b, 0]];
  for (const [c, e, o] of [[8.3, 8.7, 0.18], [12.15, 12.45, 0.2], [16.2, 16.5, 0.2], [13.05, 13.2, 0.1], [16.95, 17.08, 0.1]]) p.run(round, [[0, c], [o * 0.5, c + 0.04], [o, c + (e - c) * 0.6], [o, e - 0.05], [0, e]], RAVENT);
  for (const y of [12.76, 16.74]) { shield(p, RAVENL, x, y, d + 0.02, 0.9, 0.44); for (const s of [-1, 1]) tendril(p, RAVENL, x + (s < 0 ? -1.0 : 0.46), x + (s < 0 ? -0.46 : 1.0), y, 0.3, d + 0.02); }
  // gable and cap
  const n = 14, rise = 0.95, top = (i: number, k: number): Pt => { const c = -Math.cos((i / n) * Math.PI) ; return [x + c * (w / 2 + 0.1 + k), y1 + 0.14 + Math.pow(Math.max(0, 1 - c * c), 0.8) * rise * 0.8 + k * 0.9]; };
  p.run(round, [[0, 19.6], [0.1, 19.66], [0.2, 19.8], [0.2, 19.9], [0, 20.0]], RAVENT);
  for (let i = 0; i < n; i++) { const [f, g, k, l] = [top(i, 0), top(i + 1, 0), top(i + 1, 0.16), top(i, 0.16)]; p.quad(RAVEN, [f[0], 19.8, d + 0.03], [g[0], 19.8, d + 0.03], [...g, d + 0.03], [...f, d + 0.03]); p.quad(RAVENT, [...f, d + 0.22], [...g, d + 0.22], [...k, d + 0.26], [...l, d + 0.26]); p.quad(RAVENT, [...f, d], [...g, d], [...g, d + 0.22], [...f, d + 0.22], 0.7); p.quad('metal#6f9a80', [...l, d + 0.27], [...k, d + 0.27], [k[0], k[1] + 0.05, 0], [l[0], l[1] + 0.05, 0]); }
  shield(p, RAVENL, x, 20.2, d + 0.05, 0.9, 0.62); for (const s of [-1, 1]) curl(p, RAVENL, x + s * 0.85, 20.08, 0.17, s, d, d + 0.14);
  // the bracket: from the full depth to the wall over an arch
  const k = 6, at = (i: number): Pt => { const e = (i / k) * Math.PI * 0.5; return [d * Math.cos(e), 8.35 - Math.sin(e) * 0.95]; };
  for (let i = 0; i < k; i++) { const [[z0, v0], [z1, v1]] = [at(i), at(i + 1)], [s0, s1] = [i * 0.05, (i + 1) * 0.05]; p.quad(RAVEN, [a + s1, v1, z1], [b - s1, v1, z1], [b - s0, v0, z0], [a + s0, v0, z0], 0.9); for (const [u, e0, e1] of [[a, s0, s1], [b, -s0, -s1]]) if (u === a) p.quad(RAVEN, [u + e1, v1, 0], [u + e1, v1, z1], [u + e0, v0, z0], [u + e0, v0, 0], 0.85); else p.quad(RAVEN, [u + e1, v1, z1], [u + e1, v1, 0], [u + e0, v0, 0], [u + e0, v0, z0], 0.85); }
  for (const s of [-1, 1]) bracket(p, RAVENT, x + s * (w / 2 - 0.3), 7.35, 8.3, 0, d * 0.7, 0.3);
};
/** ornaments of the yellow walls: garlands over the small top windows with a drop between the two of a pair, tall drops on the strips between the pairs; [middle of pair, half distance], strips */
export const ravenStucco = (pairs: Pt[], strips: number[]): Draw => (p) => {
  for (const [x, d] of pairs) {
    for (const s of [-1, 1]) { const u = x + s * d; tendril(p, RAVENL, u - 0.85, u - 0.1, 23.45, 0.52, 0.03); tendril(p, RAVENL, u + 0.1, u + 0.85, 23.45, 0.52, 0.03); p.curve(() => p.ball(RAVENL, [u, 23.5, 0.05], [0.2, 0.26, 0.09], 8)); }
    p.box(RAVENT, x - 0.24, x + 0.24, 23.05, 23.3, 0, 0.13); p.curve(() => { for (let k = 0; k < 7; k++) p.ball(RAVENL, [x + (k % 2 ? 0.05 : -0.05), 22.9 - k * 0.22, 0.04], [0.18 - k * 0.018, 0.15, 0.08], 6); });
  }
  for (const x of strips) {
    p.box(RAVENT, x - 0.42, x + 0.42, 21.0, 23.35, 0, 0.05); p.box(RAVENT, x - 0.32, x + 0.32, 23.35, 24.1, 0, 0.1); shield(p, RAVENL, x, 23.75, 0.1, 0.62, 0.6); p.curve(() => { for (let k = 0; k < 6; k++) p.ball(RAVENL, [x + (k % 2 ? 0.05 : -0.05), 23.25 - k * 0.24, 0.07], [0.17 - k * 0.02, 0.16, 0.08], 6); });
    p.box(RAVENT, x - 0.5, x + 0.5, 13.3, 20.0, 0, 0.05); shield(p, RAVENL, x, 19.0, 0.05, 0.72, 0.8); p.curve(() => { for (let k = 0; k < 8; k++) p.ball(RAVENL, [x + (k % 2 ? 0.08 : -0.08), 18.45 - k * 0.27, 0.06], [0.2 - k * 0.016, 0.23, 0.06], 6); }); shield(p, RAVENL, x, 14.0, 0.05, 0.62, 0.7);
  }
};
/** ledges over and under the pairs of windows: slab on two brackets over the middle ones, a hood that swings up over the higher ones; [middle, half width] */
export const ravenHoods = (list: Pt[]): Draw => (p) => { for (const [x, h] of list) {
  p.box(RAVENT, x - h - 0.45, x + h + 0.45, 16.42, 16.56, 0, 0.42, true); p.box(RAVENT, x - h - 0.38, x + h + 0.38, 16.3, 16.42, 0, 0.28); for (const s of [-1, 1]) bracket(p, RAVENT, x + s * (h + 0.15), 15.6, 16.32, 0, 0.26, 0.22); shield(p, RAVENL, x, 15.95, 0.03, 0.9, 0.5);
  const n = 12, y = (t: number): number => 19.75 + 0.34 * Math.exp(-((t / 0.42) ** 2)); for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1], [u, v] = [x + a * (h + 0.4), x + b * (h + 0.4)]; p.quad(RAVENT, [u, y(a), 0.26], [v, y(b), 0.26], [v, y(b) + 0.17, 0.32], [u, y(a) + 0.17, 0.32]); p.quad(RAVENT, [u, y(a) + 0.17, 0.32], [v, y(b) + 0.17, 0.32], [v, y(b) + 0.17, 0], [u, y(a) + 0.17, 0]); p.quad(RAVENT, [u, y(a), 0], [v, y(b), 0], [v, y(b), 0.26], [u, y(a), 0.26], 0.7); }
  shield(p, RAVENL, x, 19.72, 0.05, 0.8, 0.5); for (const s of [-1, 1]) { tendril(p, RAVENL, x + (s < 0 ? -h - 0.15 : 0.42), x + (s < 0 ? -0.42 : h + 0.15), 19.62, 0.26, 0.03); }
} };
/** old gate in two carved leaves under an arch with a head as keystone, cut stone beside it */
export const ravenGate = (half: number, spring: number, top: number): Draw => (p, { x0: x }) => {
  const m = '#cdb173', wood = 'sash#5d3222', rise = 0.62, n = 12, y = (t: number): number => spring + rise * Math.sqrt(Math.max(0, 1 - t * t)), z = 0.05;
  for (const s of [-1, 1]) { p.courses(m, x + (s < 0 ? -half - 0.55 : half), x + (s < 0 ? -half : half + 0.55), 0.05, top - 0.5, 0, 0.22, 0.44, [], 0, 0.04); }
  for (let i = 0; i < n; i++) { const [a, b] = [-Math.cos((Math.PI * i) / n), -Math.cos((Math.PI * (i + 1)) / n)]; p.quad(m, [x + a * half, y(a), 0.24], [x + b * half, y(b), 0.24], [x + b * half, top - 0.45, 0.24], [x + a * half, top - 0.45, 0.24]); p.quad(m, [x + a * half, y(a), 0], [x + b * half, y(b), 0], [x + b * half, y(b), 0.24], [x + a * half, y(a), 0.24], 0.75); }
  p.flat(wood, x - half, x + half, 0, spring + rise, z); p.box(wood, x - half, x + half, spring - 0.1, spring + 0.04, z, z + 0.12, true); p.box(wood, x - 0.06, x + 0.06, 0, spring, z, z + 0.12);
  for (const s of [-1, 1]) for (const [a, b] of [[0.18, 0.75], [0.9, 1.75], [1.88, spring - 0.2]]) { const u = x + s * half * 0.52; p.box('sash#6d3e2b', u - half * 0.36, u + half * 0.36, a, b, z, z + 0.06); p.box(wood, u - half * 0.25, u + half * 0.25, a + 0.1, b - 0.1, z + 0.06, z + 0.09); p.detail(0.1, () => curl(p, 'sash#6d3e2b', u, (a + b) / 2, 0.12, s, z + 0.09, z + 0.12)); }
  p.arc('#2d2824', x, spring + 0.04, 0, half * 0.55, z, z + 0.02, 0, Math.PI, 10); mask(p, m, x, spring + rise + 0.28, 0.3, 0.46); shield(p, m, x, top - 0.75, 0.24, 1.2, 0.5);
  p.run([[x - half - 0.6, 0.2], [x + half + 0.6, 0.2]], [[0, top - 0.5], [0.1, top - 0.45], [0.3, top - 0.25], [0.36, top - 0.12], [0.36, top], [-0.2, top + 0.06]], m); for (const s of [-1, 1]) p.box(m, x + s * (half + 0.55) - 0.05, x + s * (half + 0.55) + 0.05, top - 0.45, top, 0, 0.5);
};
/** slates between a green gutter and a green ridge with a rail, pairs of skylights: from (a0, y0) to (b0, y0) below, from a1 to b1 above, `d` metres back */
export const ravenSlope = (a0: number, b0: number, a1: number, b1: number, d: number, sky: number[], rail: Pt): Draw => (p) => {
  const [y0, y1, y2] = [24.74, 29.45, 30.12], slate = 'tile#77757a', green = 'metal#6b9a72', at = (x: number, y: number, o = 0): V3 => [x, y, -0.05 - ((y - y0) / (y1 - y0)) * (d - 0.05) + o];
  p.quad(slate, [a0, y0, -0.05], [b0, y0, -0.05], [b1, y1, -d], [a1, y1, -d]); p.quad(green, [a1, y1, -d + 0.05], [b1, y1, -d + 0.05], [b1, y2, -d - 0.12], [a1, y2, -d - 0.12]); p.box(green, a1, b1, y1 - 0.09, y1 + 0.02, -d, -d + 0.16, true); p.box(green, a1, b1, y2 - 0.04, y2 + 0.08, -d - 0.4, -d - 0.04, true);
  p.detail(0.05, () => { for (let x = a1 + 0.4; x < b1; x += 0.8) p.box(green, x - 0.02, x + 0.02, y1, y2, -d - 0.02, -d + 0.05); });
  // joints of the slates
  p.detail(0.03, () => { for (let y = y0 + 0.22, k = 0; y < y1; y += 0.22, k++) { const t = (y - y0) / (y1 - y0), [a, b] = [a0 + (a1 - a0) * t, b0 + (b1 - b0) * t]; p.quad('tile#66646a', at(a, y - 0.02, 0.012), at(b, y - 0.02, 0.012), at(b, y, 0.012), at(a, y, 0.012)); } });
  for (const x of sky) for (const s of [-1, 1]) { const u = x + s * 0.62, [v0, v1] = [25.55, 27.55]; for (const [e, m, o] of [[0.56, 'metal#a3a6a8', 0.05], [0.47, 'sash#e7e6e1', 0.09], [0.39, 'sky#56636b', 0.11]] as Array<[number, Mat, number]>) { const g = 0.56 - e; p.quad(m, at(u - e, v0 + g, o), at(u + e, v0 + g, o), at(u + e, v1 - g, o), at(u - e, v1 - g, o)); } for (const e of [-0.56, 0.56]) p.quad('metal#8b8e90', ...((e > 0 ? [at(u + e, v0, 0.05), at(u + e, v0, 0), at(u + e, v1, 0), at(u + e, v1, 0.05)] : [at(u + e, v0, 0), at(u + e, v0, 0.05), at(u + e, v1, 0.05), at(u + e, v1, 0)]) as [V3, V3, V3, V3])); }
  if (rail[1] > rail[0]) { p.railing('metal#8f9a92', rail[0], rail[1], y2 + 0.05, 0.95, -d - 0.6, 1.4, 0.035); for (const e of [0.35, 0.65]) p.box('metal#8f9a92', rail[0], rail[1], y2 + e, y2 + e + 0.02, -d - 0.61, -d - 0.59); }
};
/** the flat roof behind, over the outline of the house as seen from its front on the Rotenturmstra\u00dfe */
export const ravenDeck: Draw = (p) => {
  const m = '#8d8c86', q = (y: number, ...c: Array<Pt>): void => { for (let i = 1; i + 1 < c.length; i++) p.tri(m, [c[0][0], y, c[0][1]], [c[i][0], y, c[i][1]], [c[i + 1][0], y, c[i + 1][1]]); };
  q(30.08, [-0.6, -1.95], [23.7, -1.95], [24.5, -6.4], [-1.25, -6.4]); q(30.08, [-1.25, -6.4], [12.3, -6.4], [10.3, -9.8], [-0.8, -9.8]); q(29.4, [12.3, -6.4], [24.5, -6.4], [25.8, -13.6], [8.4, -10.0]); q(29.4, [8.4, -10.0], [25.8, -13.6], [26.1, -14.1], [8.6, -11.5]); q(29.4, [8.6, -11.5], [26.1, -14.1], [1.4, -23.1], [0, -14.7]);
  p.quad(HOOF, [8.4, 29.4, -10.0], [12.3, 29.4, -6.4], [12.3, 30.08, -6.4], [8.4, 30.08, -10.0]); p.quad(HOOF, [12.3, 29.4, -6.4], [24.5, 29.4, -6.4], [24.5, 30.08, -6.4], [12.3, 30.08, -6.4]);
  // the end towards the neighbour
  p.tri(HOOF, [-0.6, 24.6, -2.0], [0, 24.7, -0.05], [-0.6, 29.5, -1.9]); p.quad(HOOF, [-1.5, 28.0, -5.0], [-0.6, 24.6, -2.0], [-0.6, 30.08, -1.95], [-1.25, 30.08, -6.4]);
};
/** towards the Fleischmarkt: a curved gable with arms in the middle, balcony on two scrolls under it with a rail of flowers */
export const ravenGable = (x: number, w: number, y: number): Draw => (p) => {
  const n = 16, h = w / 2, top = (t: number): number => y + (Math.abs(t) > 0.72 ? 0.55 + 0.5 * Math.pow((1 - Math.abs(t)) / 0.28, 2) : 1.05 + 1.35 * Math.sqrt(Math.max(0, 1 - (t / 0.76) ** 2)));
  for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1], [u, v] = [x + a * h, x + b * h], [f, g] = [top(a), top(b)]; p.quad(RAVEN, [u, y, 0.08], [v, y, 0.08], [v, g, 0.08], [u, f, 0.08]); p.quad(RAVEN, [v, y, -0.4], [u, y, -0.4], [u, f, -0.4], [v, g, -0.4]); p.quad(RAVENT, [u, f - 0.08, 0.26], [v, g - 0.08, 0.26], [v, g + 0.14, 0.32], [u, f + 0.14, 0.32]); p.quad(RAVENT, [u, f + 0.14, 0.32], [v, g + 0.14, 0.32], [v, g + 0.14, -0.45], [u, f + 0.14, -0.45]); p.quad(RAVENT, [u, f - 0.08, 0.08], [v, g - 0.08, 0.08], [v, g - 0.08, 0.26], [u, f - 0.08, 0.26], 0.7); }
  for (const s of [-1, 1]) { p.box(RAVENT, x + s * h - 0.3, x + s * h + 0.3, y, y + 0.75, -0.4, 0.3); p.box(RAVENT, x + s * h - 0.36, x + s * h + 0.36, y + 0.75, y + 0.9, -0.45, 0.4, true); curl(p, RAVENL, x + s * h * 0.62, y + 0.5, 0.26, s, 0.08, 0.24); }
  shield(p, RAVENL, x, y + 1.15, 0.1, 1.25, 1.35); mask(p, RAVENL, x, y + 1.95, 0.16, 0.42);
};
export const ravenBalcony = (w: number, d: number): Draw => (p, { x0: x, y }) => {
  const [a, b] = [x - w / 2, x + w / 2]; p.box(RAVENT, a, b, y - 0.16, y, 0, d, true); p.box(RAVENT, a + 0.1, b - 0.1, y - 0.3, y - 0.16, 0, d - 0.1, true); for (const s of [-1, 1]) { bracket(p, RAVENT, x + s * (w / 2 - 0.35), y - 1.1, y - 0.28, 0, d - 0.25, 0.32); p.curve(() => p.ball(RAVENL, [x + s * (w / 2 - 0.35), y - 1.2, 0.12], [0.16, 0.24, 0.13], 7)); }
  const rail = (q: Part, long: number): void => { scrollwork(q, IRON, 0, long, y + 0.08, y + 0.86, 0, 0.3); for (const h of [0.05, 0.9]) q.box(IRON, 0, long, y + h, y + h + 0.045, -0.025, 0.025, true); q.box(IRON, -0.02, 0.02, y, y + 0.94, -0.02, 0.02); };
  p.on([a + 0.05, d - 0.06], [b - 0.05, d - 0.06], (q, long) => rail(q, long)); p.on([a + 0.05, 0], [a + 0.05, d - 0.06], (q, long) => rail(q, long)); p.on([b - 0.05, d - 0.06], [b - 0.05, 0], (q, long) => rail(q, long));
};

// ---------------------------------------------------------------- shops

/** one shop of a ground floor as the photographs show it: from, to, what it sells, its board and lettering; `door`: middle of the entrance; `cream`: letters of light */
export interface Unit { x: [number, number]; kind: 'fashion' | 'men' | 'shoes' | 'bags' | 'sweets' | 'restaurant' | 'cafe' | 'tobacco' | 'books' | 'gift' | 'optician' | 'generic'; board: Mat; frame: Mat; s?: string; ink?: Mat; h?: number; door?: number; at?: number; foot?: number; head?: number; band?: [number, number]; under?: string }
export const shops = (list: Unit[], seed: number): Draw => (p) => { list.forEach((o, i) => {
  const [a, b] = o.x, [foot, head] = [o.foot ?? 0.35, o.head ?? 3.1], [y0, y1] = o.band ?? [head, head + 0.95], z = 0.05, d = o.door, dw = 0.85, unit = o.x, opt = { frame: o.frame, unit, seed: chance(i, seed) };
  // plinth, panes, entrance, posts
  const parts: Pt[] = d === undefined ? [[a, b]] : [[a, d - dw], [d + dw, b]].filter(([u, v]) => v - u > 0.25) as Pt[];
  for (const [u, v] of parts) { p.shop(o.kind, u, v, foot, head, z, opt); p.box('#5b5a58', u, v, 0, foot - 0.06, 0, 0.1, true); p.box(o.frame, u, v, foot - 0.08, foot, 0, 0.14, true); const n = Math.max(1, Math.round((v - u) / 2.2)); for (let k = 0; k <= n; k++) { const w = Math.min(v - 0.035, Math.max(u + 0.035, u + ((v - u) * k) / n)); p.box(o.frame, w - 0.035, w + 0.035, foot, head, z, z + 0.08); } }
  if (d !== undefined) { p.shop(o.kind, d - dw, d + dw, 0.04, head, z, { ...opt, door: true }); for (const w of [d - dw, d, d + dw]) p.box(o.frame, w - 0.035, w + 0.035, 0, head, z, z + 0.08); p.box(o.frame, d - dw, d + dw, 2.32, 2.4, z, z + 0.08, true); for (const s of [-1, 1]) p.limb('metal#b9bbba', [d + s * 0.12, 0.9, z + 0.12], [d + s * 0.12, 1.5, z + 0.12], 0.018, 0.018, 5); }
  p.box(o.frame, a, b, head - 0.07, head, z, z + 0.1, true);
  // board
  p.box(o.board, a - 0.02, b + 0.02, y0, y1, 0, 0.18); p.box(o.board, a - 0.05, b + 0.05, y1 - 0.05, y1, 0, 0.24, true);
  if (o.s) p.text(o.ink ?? '#e8e6df', o.s, o.at ?? (a + b) / 2, y0 + (y1 - y0 - (o.h ?? 0.4)) * (o.under ? 0.7 : 0.5), o.h ?? 0.4, 0.18, 0.04); if (o.under) p.text(o.ink ?? '#e8e6df', o.under, o.at ?? (a + b) / 2, y0 + 0.1, 0.15, 0.18, 0.02);
}); };
/** ground floor of no. 12: a bar, two windows of a chemist and narrow bays with louvres between piers of dark stone; [from, to, what] */
export const ground12 = (bays: Array<[number, number, string]>, piers: number[], long: number, top: number, stone: Mat, deep: Mat): Draw => (p) => {
  const dark = 'sash#2a2725', pale = '#ddd3c6', z = -0.24; p.wall(stone, 0, long, 0, top, bays.map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a, lo: 0, hi: 4.45 })), 0, 0.3);
  const vent = (a: number, b: number, y0: number, y1: number): void => { p.flat('#4b4a48', a, b, y0, y1, z); p.detail(0.04, () => { for (let y = y0 + 0.03; y < y1 - 0.04; y += 0.09) p.quad('metal#8f8d88', [a, y, z + 0.09], [b, y, z + 0.09], [b, y + 0.065, z + 0.03], [a, y + 0.065, z + 0.03]); }); };
  for (const x of piers) { p.box(stone, x - 0.25, x + 0.25, 0, 4.5, 0, 0.13); p.box(deep, x - 0.31, x + 0.31, 0, 0.62, 0, 0.22); p.box(stone, x - 0.31, x + 0.31, 0.62, 0.74, 0, 0.19, true); p.box(stone, x - 0.31, x + 0.31, 3.05, 3.17, 0, 0.21, true); p.box(stone, x - 0.17, x + 0.17, 3.3, 4.2, 0.13, 0.17); p.box(stone, x - 0.33, x + 0.33, 4.34, 4.6, 0, 0.25, true); }
  const unit: Pt = [bays[2][0], bays[4][1]];
  bays.forEach(([a, b, what], i) => {
    if (what === 'vent') { p.shop(i > 2 ? 'beauty' : 'bar', a, b, 0.4, 3.15, z, { frame: dark, unit: i > 2 ? unit : [bays[0][0], b], seed: 0.4 }); p.box(deep, a, b, 0, 0.4, z - 0.05, z + 0.16); vent(a, b, 3.25, 4.45); p.box(dark, a, b, 3.12, 3.27, z, z + 0.12, true); return; }
    if (what === 'bar') {
      const c = b - 0.85; p.shop('bar', a, c, 0.75, 3.1, z, { frame: dark, unit: [a, bays[1][1]], seed: 0.4 }); p.shop('bar', c, b, 0.04, 3.1, z, { frame: dark, unit: [a, bays[1][1]], seed: 0.4, door: true }); p.box(dark, a, c, 0, 0.75, z - 0.05, z + 0.12);
      p.flat('sky#46535a', a, b, 3.2, 3.6, z); p.box('#26262a', a, b, 3.6, 4.45, z, z + 0.16); p.text('#dedbd2', 'MATCH BOX', (a + b) / 2, 3.94, 0.32, z + 0.16, 0.02); p.text('#dedbd2', 'LUNCH    BAR', (a + b) / 2, 3.7, 0.11, z + 0.16, 0.01); p.box(dark, a, b, 3.1, 3.22, z, z + 0.12, true); return;
    }
    const door = what === 'dm door', c = (a + b) / 2, foot = 0.3;
    for (const [u, v, d] of (door ? [[a, c - 0.8, 0], [c - 0.8, c + 0.8, 1], [c + 0.8, b, 0]] : [[a, b, 0]]) as Array<[number, number, number]>) { p.shop('beauty', u, v, d ? 0.04 : foot, 3.2, z, { frame: 'sash#b9b4aa', unit, seed: 0.7, door: !!d }); if (!d) p.box('#6c675f', u, v, 0, foot, z - 0.05, z + 0.12); for (const w of [u + 0.03, v - 0.03]) p.box('sash#b9b4aa', w - 0.03, w + 0.03, 0, 3.2, z, z + 0.07); }
    // board: cream with a wave of orange, blue letters over the door
    p.box(pale, a, b, 3.2, 4.45, z, z + 0.1); const n = 14, y = (t: number): number => 3.42 + 0.34 * Math.sin((t * 0.9 + 0.1) * Math.PI);
    for (let k = 0; k < n; k++) { const [s, t] = [k / n, (k + 1) / n], [u, v] = [a + (b - a) * s, a + (b - a) * t]; p.quad('#c98863', [u, y(s), z + 0.104], [v, y(t), z + 0.104], [v, y(t) + 0.2 * (1 - t * 0.6), z + 0.104], [u, y(s) + 0.2 * (1 - s * 0.6), z + 0.104]); }
    if (door) { p.box('#e8e2d6', c - 0.62, c + 0.62, 3.5, 4.38, z + 0.1, z + 0.16); p.text('#2f3f86', 'dm', c, 3.82, 0.46, z + 0.16, 0.03); for (const [m, e] of [['#b8453a', 0], ['#d9a43c', 0.09]] as Array<[Mat, number]>) for (let k = 0; k < 8; k++) { const g = (t: number): number => 3.58 + e + 0.05 * Math.sin(t * Math.PI * 2), [s, t] = [k / 8, (k + 1) / 8], [u, v] = [c - 0.42 + 0.84 * s, c - 0.42 + 0.84 * t]; p.quad(m, [u, g(s), z + 0.165], [v, g(t), z + 0.165], [v, g(t) + 0.08, z + 0.165], [u, g(s) + 0.08, z + 0.165]); } }
  });
};
