import { offset, Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { bands, scrollwork } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { joints, tendril } from '../../landmarks/arkaden/kit';
import { bracket, GLASS, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { Place } from '../plan';

/** Things that only houses on Rotenturmstraße have. They stand on the plane z = 0 of their front, x in metres from its left end. */

type Draw = (p: Part, at: Place) => void;
type Pt = [number, number];
const IRON = 'iron#26272a';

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
/** shop between two pilasters of dark stone in the middle of no. 12: a glass door between two lit windows, a wide pane under a louvre above */
export const shopBay = (half: number, top: number, m: Mat): Draw => (p, { x0: x }) => {
  const [z, w, dark] = [0.44, half - 0.34, 'sash#2b2826'];
  p.wall(m, x - half, x + half, 0, top, [{ x, w: w * 2, lo: 0, hi: 4.2 }], z, 0.12);
  for (const s of [-1, 1]) { p.quad(m, [x + s * half, 0, s > 0 ? z : 0], [x + s * half, 0, s > 0 ? 0 : z], [x + s * half, top, s > 0 ? 0 : z], [x + s * half, top, s > 0 ? z : 0]); const u = x + s * (half - 0.17); p.box(m, u - 0.17, u + 0.17, 0, 0.8, z, z + 0.08); p.box(m, u - 0.14, u + 0.14, 0.8, top - 0.2, z, z + 0.05); }
  p.quad(m, [x - half, top, z], [x + half, top, z], [x + half, top, 0], [x - half, top, 0]);
  p.flat('#a98f70', x - w, x + w, 0, 2.95, 0.335);
  for (const s of [-1, 1]) {
    const [a, b] = [x + (s > 0 ? 0.55 : -w), x + (s > 0 ? w : -0.55)];
    p.box('#4d4037', a, b, 0, 0.45, 0.3, z - 0.05, true); p.box('#6b5846', a, b, 1.5, 1.54, 0.33, z - 0.03, true);
    p.detail(0.08, () => { for (let k = 0; k < 8; k++) { const u = a + 0.14 + ((k % 4) * (b - a - 0.28)) / 3, foot = k > 3 ? 1.54 : 0.45, h = 0.25 + chance(k, s + 4) * 0.5, g = 0.05 + chance(k, s + 7) * 0.05; p.box(WARES[Math.floor(chance(k, s + 9) * 7)], u - g, u + g, foot, foot + h, 0.337, 0.39); } });
  }
  p.flat('sky#46535a', x - 0.52, x + 0.52, 0.12, 2.6, z - 0.07);
  for (const u of [-w + 0.04, -0.55, 0, 0.55, w - 0.04]) p.box(dark, x + u - 0.04, x + u + 0.04, 0, 2.95, z - 0.1, z - 0.02);
  p.box(dark, x - w, x + w, 2.9, 3.2, z - 0.1, z); p.box(dark, x - w, x + w, 4.12, 4.2, z - 0.1, z); p.flat('sky#46535a', x - w, x + w, 3.2, 3.75, z - 0.08);
  for (let y = 3.78; y < 4.1; y += 0.07) p.box('metal#77736c', x - w, x + w, y, y + 0.035, z - 0.09, z - 0.03, true);
};
