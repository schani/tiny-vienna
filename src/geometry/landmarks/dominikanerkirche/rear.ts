import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { frame, spiral, strip } from '../../heroes/palaceKit';
import { boss, leaf as spray, scroll as curl, type Strand } from '../../heroes/hofburgOrnament';
import { rounded, shape } from '../../heroes/ringOrnament';
import type { Pt2 } from '../../../types';
import { carve } from './chisel';
import { BODY } from './nave';
import { COPPER, FOOT, GLASS, GOLD, GUTTER, hewn, IRON, LIME, pierced, pipe, rake, SHADE, slab, trim, WHITE, GREEN } from './skin';

/** Rear towards the Dominikanerbastei: two towers with copper domes, the small gable between them, the sacristy round the choir. From a photograph and the aerial view. */

const S = [-1, 1] as const;
const PINK: Mat = '#b98374';
const BASE = 25.1;
const CREAM: Mat = '#d9d8d1';

export function rear(p: Part) {
  wall(p);
  tower(p, [6.35, 12.5], [-49.45, -43.5]);
  tower(p, [-11.2, -5.4], [-49.92, -44.1]);
  gable(p);
  sacristy(p);
}

function wall(p: Part) {
  p.on(BODY[2], BODY[3], (q, len) => {
    const X = (x: number) => 12.6 - x;
    const lune: Win = { x: X(0.5), w: 5.0, lo: 18.7, hi: 21.2, arch: true };
    const wins: Win[] = [];
    for (const x of [9.4, -8.3]) for (const y of [18.85, 22.2]) wins.push({ x: X(x), w: 1.0, lo: y, hi: y + 1.15 });
    // two fields beside the middle one, so that no windows stand above each other in one row
    const [a, b] = [X(6.4), X(-5.4)];
    pierced(q, WHITE, 0, a, 0.2, 24.1, wins.filter((o) => o.x < a), 0, 0.3);
    pierced(q, WHITE, b, len, 0.2, 24.1, wins.filter((o) => o.x > b), 0, 0.3);
    q.wall(WHITE, a, b, 0.2, 24.1, [lune], 0, 0.4);
    for (const o of wins) { q.pane(o, -0.28, '#4b4f4f', 1, 2, 0.05, '#3c4448'); trim(q, CREAM, o, 0, 0.12, 0.02, SHADE); }
    q.pane(lune, -0.36, WHITE, 1, 1, 0.12, GLASS);
    const c = lune.hi - 2.5;
    for (const u of [-0.85, 0.85]) q.box(WHITE, lune.x + u - 0.13, lune.x + u + 0.13, c, c + Math.sqrt(6.25 - u * u), -0.36, 0);
    q.detail(0.05, () => { for (const y of [0.55, 1.1, 1.65, 2.2]) { const w = Math.sqrt(6.25 - y * y); q.box('#4b4f4f', lune.x - w, lune.x + w, c + y - 0.02, c + y + 0.02, -0.36, -0.3); } });
    q.arc(CREAM, lune.x, c, 2.51, 2.72, 0, 0.04, 0, Math.PI, 26);
    // strips and the shallow field between them
    for (const [l, r] of [[0, 0.95], [a - 1.1, a + 0.35], [b - 0.35, b + 1.1], [len - 0.95, len]]) q.box(WHITE, l, r, 15, 23.35, 0, 0.1);
    q.box(WHITE, 0, len, 23.35, 24.1, 0, 0.1);
    pipe(q, 0.4, 15.5, 24.3, 0.1);
  });
}

// ------------------------------------------------------------ towers

function tower(p: Part, [x0, x1]: Pt2, [z0, z1]: Pt2) {
  const ring: Pt2[] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  const top = 32.75;
  ring.forEach((a, i) => p.on(a, ring[(i + 1) % 4], (q, len) => {
    const c = len / 2;
    const o: Win = { x: c, w: 1.72, lo: 27.55, hi: 31.35, arch: true };
    const [l, r, y0, y1] = [c - 1.62, c + 1.62, 25.95, 32.05];
    // corners stand forward of the reddish field
    q.box(WHITE, 0, l, BASE, top, -0.1, 0);
    q.box(WHITE, r, len, BASE, top, -0.1, 0);
    q.quad(WHITE, [l, y0, 0], [r, y0, 0], [r, y0, -0.08], [l, y0, -0.08]);
    q.flat(WHITE, l, r, BASE, y0, 0);
    q.flat(WHITE, l, r, y1, top, 0);
    q.quad(WHITE, [l, y1, -0.08], [r, y1, -0.08], [r, y1, 0], [l, y1, 0], 0.75);
    q.wall(PINK, l, r, y0, y1, [o], -0.08, 0.5);
    // white surround with imposts and an apron
    const k = -0.03;
    const s = o.hi - o.w / 2;
    q.arc(CREAM, c, s, o.w / 2, o.w / 2 + 0.27, -0.08, k, 0, Math.PI, 20);
    q.arc(CREAM, c, s, o.w / 2 + 0.2, o.w / 2 + 0.3, -0.08, k + 0.03, 0, Math.PI, 20);
    for (const e of S) {
      q.box(CREAM, c + e * (o.w / 2 + 0.135) - 0.135, c + e * (o.w / 2 + 0.135) + 0.135, 27.5, s, -0.08, k);
      q.box(CREAM, c + e * (o.w / 2 + 0.15) - 0.18, c + e * (o.w / 2 + 0.15) + 0.18, s - 0.12, s + 0.05, -0.08, k + 0.05);
    }
    q.box(CREAM, c - 1.14, c + 1.14, 26.45, 27.5, -0.08, k - 0.01);
    q.box(CREAM, c - 1.2, c + 1.2, 27.42, 27.56, -0.08, k + 0.08);
    // sound boards: weathered below, new wood in the head
    q.flat('#1d1c1a', c - 0.88, c + 0.88, 27.5, 31.4, -0.56);
    const n = 24;
    for (let i = 0; i < n; i++) {
      const y = 27.6 + (i * 3.72) / n;
      const w = y > s ? Math.sqrt(Math.max(0, (o.w / 2) ** 2 - (y - s) ** 2)) : o.w / 2;
      if (w < 0.1) continue;
      const m: Mat = i > 17 ? '#94775a' : i % 3 ? '#4a4038' : '#443b34';
      q.quad(m, [c - w, y, -0.2], [c + w, y, -0.2], [c + w, y + 0.12, -0.4], [c - w, y + 0.12, -0.4]);
      q.flat(m, c - w, c + w, y - 0.03, y, -0.2, 0.9);
    }
  }));
  p.run(ring, [[0, 32.55], [0.06, 32.58], [0.06, 32.72], [0.14, 32.8], [0.22, 32.95], [0.4, 33.0], [0.4, 33.16], [0.48, 33.24]], WHITE, true);
  p.run(ring, [[0.48, 33.22], [0.5, 33.3], [0.1, 33.42]], COPPER, true);
  dome(p, (x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);
}

/** onion dome of ribbed copper; levels from the laser heights */
function dome(p: Part, x: number, z: number, hx: number, hz: number) {
  const M: Mat = 'metal#7fae9a';
  const line: Pt2[] = [[2.6, 33.88], [2.78, 34.15], [2.92, 34.55], [2.96, 35.0], [2.86, 35.42], [2.6, 35.82], [2.2, 36.2], [1.74, 36.54], [1.3, 36.86], [0.95, 37.2], [0.68, 37.62], [0.48, 38.05], [0.35, 38.5], [0.27, 38.85]];
  // skirt from the square eaves to the round foot
  const n = 32;
  const out = Array.from({ length: n }, (_, i): V3 => { const a = (i / n) * 2 * Math.PI; const [s, c] = [Math.sin(a), Math.cos(a)]; const k = Math.min((hx + 0.1) / Math.max(1e-6, Math.abs(s)), (hz + 0.1) / Math.max(1e-6, Math.abs(c))); return [x + s * k, 33.42, z + c * k]; });
  const foot = Array.from({ length: n }, (_, i): V3 => { const a = (i / n) * 2 * Math.PI; return [x + Math.sin(a) * 2.62, 33.89, z + Math.cos(a) * 2.62]; });
  for (let i = 0; i < n; i++) p.quad('metal#86b39f', out[i], out[(i + 1) % n], foot[(i + 1) % n], foot[i]);
  // the corners of the square lie between two rays
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const c: V3 = [x + a * (hx + 0.1), 33.42, z + b * (hz + 0.1)];
    let k = 0;
    out.forEach((q, i) => { const r = out[(i + 1) % n]; const m = [(q[0] + r[0]) / 2, (q[2] + r[2]) / 2]; const w = [(out[k][0] + out[(k + 1) % n][0]) / 2, (out[k][2] + out[(k + 1) % n][2]) / 2]; if (Math.hypot(m[0] - c[0], m[1] - c[2]) < Math.hypot(w[0] - c[0], w[1] - c[2])) k = i; });
    p.up('metal#86b39f', out[k], c, out[(k + 1) % n]);
  }
  p.lathe(M, line, x, z, 40);
  // standing seams
  p.detail(0.08, () => {
    for (let i = 0; i < 24; i++) {
      const a = ((i + 0.5) / 24) * 2 * Math.PI;
      for (let j = 0; j < 9; j++) { const [u, v] = [line[j], line[j + 1]]; p.limb('metal#6b9a86', [x + Math.sin(a) * u[0], u[1], z + Math.cos(a) * u[0]], [x + Math.sin(a) * v[0], v[1], z + Math.cos(a) * v[0]], 0.035, 0.03, 4); }
    }
  });
  p.lathe(M, [[0.35, 38.76], [0.4, 38.84], [0.32, 38.94], [0.19, 39.0], [0.15, 39.2], [0.13, 40.35]], x, z, 12);
  // wreath of leaves round the neck
  carve(p, 'metal#4f6f62', Array.from({ length: 8 }, (_, i): Strand => { const a = (i / 8) * 2 * Math.PI; const [s, c] = [Math.sin(a), Math.cos(a)]; return spray([[x + s * 0.2, 38.94, z + c * 0.2], [x + s * 0.42, 39.04, z + c * 0.42], [x + s * 0.54, 39.26, z + c * 0.54], [x + s * 0.62, 39.2, z + c * 0.62]], 0.12); }), 1, true);
  p.lathe(GOLD, [[0.1, 40.3], [0.18, 40.36], [0.12, 40.42], [0.3, 40.55], [0.37, 40.75], [0.3, 40.95], [0.12, 41.08], [0.07, 41.2]], x, z, 18);
  p.limb(GOLD, [x, 41.1, z], [x, 43.3, z], 0.035, 0.025, 6);
  // both crosses look to the front and the rear
  for (const [y, w] of [[42.1, 0.62], [42.62, 0.42]]) p.limb('#6a5c33', [x - w, y, z], [x + w, y, z], 0.026, 0.026, 6);
}

// ------------------------------------------------------------ gable between the towers

function gable(p: Part) {
  const mid = 0.5;
  // drawn as seen from behind: +x of the part is the north
  p.on([mid, -49.72], [mid - 1, -49.72], (q) => {
    const [h, y0, y1] = [3.5, BASE, 30.95];
    const m = WHITE;
    q.box(m, -h, h, y0, y1, -0.8, 0, true);
    q.box(m, -h, h, y1, 32, -0.8, -0.001, true);
    for (const s of S) {
      // corner strips and the little order they carry
      q.box(m, s * 2.95 - 0.55, s * 2.95 + 0.55, y0 + 0.5, 30.7, 0, 0.1);
      q.box(m, s * 2.95 - 0.6, s * 2.95 + 0.6, 30.7, 30.95, 0, 0.18);
    }
    // step of the foot
    q.box(m, -h - 0.02, h + 0.02, y0, y0 + 0.5, 0, 0.16);
    // reddish field with the cross of the order between four roses
    q.flat(PINK, -1.95, 1.95, 26.35, 30.25, 0.012);
    frame(q, CREAM, -2.05, 2.05, 26.25, 30.35, 0, 0.1, 0.05);
    q.box(CREAM, -1.32, 1.32, 26.98, 29.62, 0, 0.12);
    q.arc('#cfcdc4', 0, 28.3, 0, 1.02, 0.1, 0.124, 0, Math.PI * 2, 36);
    q.arc(CREAM, 0, 28.3, 1.02, 1.14, 0.1, 0.2, 0, Math.PI * 2, 36);
    for (const s of S) for (const e of S) {
      const [x, y] = [s * 1.12, 28.3 + e * 1.12];
      q.box(CREAM, x - 0.32, x + 0.32, y - 0.32, y + 0.32, 0.1, 0.17);
      carve(q, CREAM, [boss([x, y, 0.18], 0.1, 0.1), ...Array.from({ length: 4 }, (_, i) => curl(x + Math.cos(i * 1.571 + 0.785) * 0.18, y + Math.sin(i * 1.571 + 0.785) * 0.18, 0.18, 0.09, i * 1.571 + 0.785, 1, 0.03))]);
    }
    q.box(CREAM, -0.1, 0.1, 27.55, 29.05, 0.12, 0.24);
    q.box(CREAM, -0.66, 0.66, 28.36, 28.54, 0.12, 0.24);
    for (const [x, y] of [[0, 27.5], [0, 29.1], [-0.72, 28.45], [0.72, 28.45]]) q.arc(CREAM, x, y, 0, 0.15, 0.12, 0.24, 0, Math.PI * 2, 12);
    // entablature, pediment with a cartouche
    const path: Pt2[] = [[-h, -0.8], [-h, 0.12], [-2.4, 0.12], [-2.4, 0.02], [2.4, 0.02], [2.4, 0.12], [h, 0.12], [h, -0.8]];
    q.run(path, [[-0.2, 30.95], [0.05, 30.95], [0.05, 31.15], [0.02, 31.2], [0.02, 31.5], [0.1, 31.6], [0.16, 31.66], [0.34, 31.7], [0.34, 31.86], [0.42, 31.96]], m);
    q.run(path, [[0.42, 31.95], [0.44, 32.0], [-0.1, 32.08]], COPPER);
    const y = (x: number) => 32.02 + ((3.9 - Math.abs(x)) / 3.9) * 1.95;
    q.prism(m, [[-3.6, 32], [3.6, 32], [0, y(0) + 0.02]], -0.8, 0.02);
    for (const s of S) {
      const at = (x: number): Pt2 => [s * x, y(x)];
      const o: Pt2[] = [[0, -0.1], [0.1, -0.05], [0.16, 0.02], [0.4, 0.04], [0.4, 0.16], [0.5, 0.26]];
      rake(q, m, at(3.95), at(0), o, -0.85);
      rake(q, COPPER, at(4), at(0), [[0.5, 0.25], [0.52, 0.3], [-0.9, 0.34]]);
      // pedestals of the two outer figures
      q.box(m, s * 3.35 - 0.36, s * 3.35 + 0.36, 32, 33.0, -0.65, 0.07, true);
      q.box(m, s * 3.35 - 0.42, s * 3.35 + 0.42, 33.0, 33.12, -0.71, 0.13, true);
    }
    q.box(m, -0.42, 0.42, 33.7, 34.72, -0.65, 0.19, true);
    q.box(m, -0.48, 0.48, 34.72, 34.84, -0.71, 0.25, true);
    const D: Mat = '#73665a';
    q.arc('#d3cfc4', 0, 32.82, 0, 0.6, 0, 0.05, 0, Math.PI * 2, 24);
    const list: Strand[] = [];
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * Math.PI; list.push(boss([Math.cos(a) * 0.84, 32.82 + Math.sin(a) * 0.58, 0.1], 0.13, 0.11)); }
    for (const s of S) list.push(curl(s * 1.0, 32.82, 0.1, 0.2, s > 0 ? Math.PI : 0, s * 1.2, 0.06), boss([s * 1.75, 32.5, 0.08], 0.16, 0.14), spray([[s * 1.2, 32.62, 0.06], [s * 1.6, 32.56, 0.14], [s * 2.1, 32.36, 0.08], [s * 2.6, 32.24, 0.05]], 0.09), { pts: [[-s * 0.36, 32.5, 0.1], [s * 0.36, 33.12, 0.1]], r: [0.035, 0.035] }, { pts: [[s * 0.1, 32.4, 0.1], [s * 0.25, 32.85, 0.13], [s * 0.05, 33.2, 0.1]], r: [0.05, 0.08, 0.03] });
    carve(q, D, list);
    // scrolls at the sides with their vases
    for (const s of S) scrollWing(q, s, h);
  });
}

function scrollWing(p: Part, s: 1 | -1, h: number) {
  const [cx, cy, r] = [h + 1.22, BASE + 1.02, 1.0];
  const ring = Array.from({ length: 21 }, (_, i): Pt2 => { const a = -Math.PI / 2 + (Math.PI * 1.08 * i) / 20; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const curve = rounded([[h + 0.62, BASE + 2.1], [h + 0.3, BASE + 2.5], [h + 0.1, BASE + 3.2], [h + 0.02, BASE + 4.1]], false, 4);
  const o: Pt2[] = [[h - 0.05, BASE], [cx, BASE], ...ring, [cx - 0.25, BASE + 2.06], ...curve, [h - 0.05, BASE + 4.1]];
  const flip = (l: Pt2[]): Pt2[] => (s > 0 ? l : l.map(([x, y]): Pt2 => [-x, y]).reverse());
  const out = flip(o);
  slab(p, WHITE, out, -0.6, -0.05, (z) => shape(p, WHITE, out, z));
  p.on([1, -0.6], [-1, -0.6], (q) => shape(q, WHITE, out.map(([x, y]): Pt2 => [1 - x, y]).reverse(), 0));
  // reddish corner behind the roll
  shape(p, PINK, flip([[h + 0.02, BASE + 0.1], [cx - 0.1, BASE + 0.1], [cx - 0.75, BASE + 0.5], [cx - 0.95, BASE + 1.1], [cx - 0.7, BASE + 1.8], [h + 0.5, BASE + 2.0], [h + 0.2, BASE + 2.4], [h + 0.02, BASE + 3.0]]), -0.04);
  const at = (l: Pt2[]) => l.map(([x, y]): Pt2 => [s * x, y]);
  p.arc(WHITE, s * cx, cy, 0, r - 0.02, -0.05, 0.0, 0, Math.PI * 2, 28);
  const roll = at(spiral(cx, cy, r - 0.12, 0.25, -2.0, 44));
  strip(p, WHITE, roll, roll.map((_, i) => 0.2 - i * 0.0022), 0.0, 0.08);
  const edge = at([...curve]);
  strip(p, WHITE, edge, edge.map(() => 0.12), -0.05, 0.06);
  // covered vase on its foot
  const [x, y, z] = [s * (cx - 0.05), BASE + 2.0, -0.32];
  p.box(WHITE, x - 0.27, x + 0.27, y, y + 0.32, z - 0.27, z + 0.27, true);
  p.lathe(WHITE, [[0.3, y + 0.32], [0.3, y + 0.38], [0.13, y + 0.46], [0.14, y + 0.56], [0.34, y + 0.7], [0.45, y + 0.9], [0.44, y + 1.05], [0.32, y + 1.16], [0.36, y + 1.22], [0.36, y + 1.28], [0.2, y + 1.36]], x, z, 18);
  carve(p, WHITE, [0, 1].flatMap((k) => Array.from({ length: 8 - k * 3 }, (_, i): Strand => { const a = (i / (8 - k * 3)) * 2 * Math.PI + k; const d = 0.26 - k * 0.13; return boss([x + Math.cos(a) * d, y + 1.42 + k * 0.16, z + Math.sin(a) * d], 0.13, 0.12); })), 1, true);
}

// ------------------------------------------------------------ sacristy

const OCHRE: Mat = '#dbad91';
const OCHRE2: Mat = '#d2a185';
const DRIP: Mat = '#6f6058';
const BROWN: Mat = '#5c443c';
/** left to right seen from outside, from the convent round the choir to the lane */
const RING: Pt2[] = [[12.55, -50.55], [13.42, -50.55], [13.51, -54.29], [7.51, -54.55], [3.99, -58.44], [-2.07, -58.72], [-6.17, -55.02], [-11.36, -55.01], [-11.24, -49.95]];

/** slopes of its roof as [x, z, y], from the city's roof model; they agree with the laser heights */
const ROOF: V3[][] = [
  [[13.51, -54.29, 16.3], [7.78, -49.48, 18.81], [12.67, -49.27, 16.6], [13.42, -49.24, 16.3]],
  [[-11.24, -55.04, 16.42], [-11.36, -49.9, 16.45], [-6.43, -49.92, 18.87]],
  [[13.51, -54.29, 16.3], [7.51, -54.55, 16.32], [0.67, -51.66, 17.88], [-6.17, -55.02, 16.35], [-11.24, -55.04, 16.42], [-6.43, -49.92, 18.87], [7.78, -49.48, 18.81]],
  [[0.76, -54.96, 17.88], [0.87, -58.59, 16.36], [-2.07, -58.72, 16.36], [-6.17, -55.02, 16.35], [0.67, -51.66, 17.88]],
  [[7.51, -54.55, 16.32], [3.99, -58.44, 16.36], [0.87, -58.59, 16.36], [0.76, -54.96, 17.88], [0.67, -51.66, 17.88]],
];

/** heights of the sacristy's front, measured in the photograph from the street below: string courses, upper windows, ground storey */
const UPPER = { lo: 11.72, hi: 13.8, w: 0.85 }, GROUND = { lo: 4.7, hi: 7.42, w: 0.9 };

function sacristy(p: Part) {
  /** how far a moulding must reach past a corner for each metre it stands out, so that it meets its neighbour's */
  const past = (i: number): number => {
    const [a, b, c] = [RING[i - 1], RING[i], RING[i + 1]];
    if (!a || !c) return 0;
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(c[1] - b[1], c[0] - b[0]);
    const turn = Math.atan2(Math.sin(t), Math.cos(t));
    return turn > 0 ? Math.tan(turn / 2) : 0;
  };
  RING.slice(0, -1).forEach((a, i) => p.on(a, RING[i + 1], (q, len) => {
    const [e0, e1] = [past(i), past(i + 1)];
    const flank = i === 7, short = len < 3, side = i === 1;
    const strips = i > 2 && i < 6;
    const c = i === 6 ? len - 2.82 : len / 2;
    const up: Win[] = short ? [] : (flank ? [0.95, 3.5] : [c - 0.62, c + 0.62]).map((x) => ({ ...UPPER, x, arch: true, ...(flank && { w: 0.8, hi: 13.7 }) }));
    const low: Win[] = short ? [] : (flank ? [0.95, 3.5] : side ? [c - 0.62, c + 0.62] : [c - 1.24, c + 1.24]).map((x) => ({ ...GROUND, x, arch: true, ...((flank || side) && { w: 0.8, hi: 7.3 }) }));
    const blind: Win[] = short || flank || side ? [] : [{ x: c, w: 0.83, lo: 4.7, hi: 7.38, arch: true }];
    const door: Win = { x: 2.6, w: 0.9, lo: 0.22, hi: 2.95 };
    const [l, r] = strips ? [1.0, len - 1.0] : [0, len];
    pierced(q, OCHRE, l, r, flank ? 0.2 : 1.8, 15.86, [...up, ...low, ...blind, ...(flank ? [door] : [])], 0, 0.24);
    if (!flank) q.flat(FOOT, 0, len, 0.2, 1.8, 0);
    if (flank) {
      // tall foot of worn blocks beside the door to the lane
      for (const [u, v] of [[0, door.x - 0.62], [door.x + 0.62, len]]) { hewn(q, u, v, 0.2, 2.42, 0.09, 'foot', 0.55, 0.9); q.quad(FOOT, [u, 2.42, 0.09], [v, 2.42, 0.09], [v, 2.5, 0], [u, 2.5, 0]); for (const x of [u, v]) if (x > 0.1 && x < len - 0.1) q.quad(FOOT, ...(x < door.x ? [[x, 0.2, 0.09], [x, 0.2, 0], [x, 2.42, 0], [x, 2.42, 0.09]] : [[x, 0.2, 0], [x, 0.2, 0.09], [x, 2.42, 0.09], [x, 2.42, 0]]) as [V3, V3, V3, V3], 0.9); }
      q.box(FOOT, door.x - 0.6, door.x + 0.6, 0.1, 0.3, -0.2, 0.22);
      q.flat('#5b3c2b', door.x - 0.45, door.x + 0.45, 0.3, 2.95, -0.18);
      for (const [y0, y1] of [[0.45, 1.05], [1.15, 1.9], [2.0, 2.8]]) for (const s of S) frame(q, '#6a4833', door.x + s * 0.21 - 0.16, door.x + s * 0.21 + 0.16, y0, y1, -0.18, 0.04, 0.025);
      q.limb('#a58d4c', [door.x + 0.32, 1.3, -0.12], [door.x + 0.32, 1.42, -0.12], 0.012, 0.012, 6);
      q.box(OCHRE, len - 0.62, len, 2.5, 15.5, 0, 0.09);
    }
    // corner strips, each with three round-headed panels sunk into it
    if (strips) for (const [u, v] of [[-0.09 * e0, 1.0], [len - 1.0, len + 0.09 * e1]]) {
      const x = u < 0.5 ? 0.5 : len - 0.5;
      const panels: Win[] = [[4.7, 8.7], [9.78, 11.08], [11.75, 15.6]].map(([lo, hi]) => ({ x, w: 0.57, lo, hi, arch: true }));
      pierced(q, OCHRE, u, v, 1.8, 15.86, panels, 0.09, 0.075);
      q.flat(OCHRE, x - 0.3, x + 0.3, 4.6, 15.65, 0.016, 0.985);
      for (const e of [u, v]) if (e > 0.1 && e < len - 0.1) q.quad(OCHRE, ...(e > x ? [[e, 1.8, 0.09], [e, 1.8, 0], [e, 15.86, 0], [e, 15.86, 0.09]] : [[e, 1.8, 0], [e, 1.8, 0.09], [e, 15.86, 0.09], [e, 15.86, 0]]) as [V3, V3, V3, V3], 0.9);
      for (const o of panels) archivolt(q, o, 0.09, 0.05, 0.02);
    }
    for (const o of up) {
      q.pane(o, -0.2, '#51504a', 1, 4, 0.045, '#4a5a66');
      archivolt(q, o, 0, 0.19, 0.055);
    }
    for (const o of low) {
      q.pane(o, -0.22, '#33322f', 1, 1, 0.05, '#3a4243');
      archivolt(q, o, 0, 0.19, 0.055);
      lattice(q, o);
    }
    for (const o of blind) { q.flat(OCHRE, o.x - 0.43, o.x + 0.43, o.lo, o.hi, -0.05, 0.97); archivolt(q, o, 0, 0.19, 0.055); }
    if (i === 6 || i === 2) {
      const y = 10.48;
      q.arc('glass#59656a', c, y, 0, 0.43, -0.01, 0.012, 0, Math.PI * 2, 28);
      q.arc(OCHRE, c, y, 0.42, 0.56, 0, 0.09, 0, Math.PI * 2, 32);
      q.arc(OCHRE2, c, y, 0.56, 0.8, 0, 0.055, 0, Math.PI * 2, 36);
      q.arc(OCHRE, c, y, 0.72, 0.8, 0, 0.08, 0, Math.PI * 2, 36);
      q.detail(0.02, () => { for (let k = -2; k <= 2; k++) { const h = Math.sqrt(0.42 ** 2 - (k * 0.14) ** 2); q.limb('#4b4f4f', [c + k * 0.14, y - h, 0.02], [c + k * 0.14, y + h, 0.02], 0.006, 0.006, 4); q.limb('#4b4f4f', [c - h, y + k * 0.14, 0.02], [c + h, y + k * 0.14, 0.02], 0.006, 0.006, 4); } });
    }
    // string courses under the upper storey and over the ground storey, breaking forward round the strips
    const line: Pt2[] = strips ? [[-0.24 * e0, 0.09], [1.0, 0.09], [1.0, 0], [len - 1.0, 0], [len - 1.0, 0.09], [len + 0.24 * e1, 0.09]] : [[-0.15 * e0, 0], [len + 0.15 * e1, 0]];
    q.run(line, [[0, 9.16], [0.03, 9.18], [0.03, 9.3], [0.07, 9.36], [0.15, 9.42], [0.15, 9.5]], OCHRE2);
    q.run(line, [[0.15, 9.5], [0.17, 9.5], [0.17, 9.525], [0, 9.57]], DRIP);
    q.run(line, [[0, 11.25], [0.03, 11.27], [0.03, 11.36], [0.11, 11.44], [0.11, 11.5]], OCHRE2);
    q.run(line, [[0.11, 11.5], [0.13, 11.5], [0.13, 11.52], [0, 11.57]], DRIP);
    if (!short) frieze(q, strips ? 1.0 : 0, strips ? len - 1.0 : len);
    q.run([[-0.3 * e0, 0], [len + 0.3 * e1, 0]], [[0.09, 15.84], [0.14, 15.88], [0.14, 15.95], [0.24, 16.03], [0.3, 16.1]], OCHRE2);
  }));
  // rain gutter and pipes in the inner corners
  p.run(RING, [[0.34, 16.08], [0.52, 16.1], [0.54, 16.22], [0.3, 16.26], [-0.1, 16.36]], 'metal#7ba592');
  // sheet copper in three slopes, weathered grey in the valleys
  p.faces(ROOF, () => GREEN, 16.2, GREEN);
  for (const [a, b] of [[[0.67, -51.66, 17.9], [-6.02, -55.05, 16.34]], [[0.67, -51.66, 17.9], [7.46, -54.5, 16.36]]] as V3[][]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = [(-(b[1] - a[1]) / l) * 0.2, ((b[0] - a[0]) / l) * 0.2];
    for (const s of S) p.up('metal#66756d', [a[0] + u * s, a[2] + 0.05, a[1] + v * s], [b[0] + u, b[2] + 0.05, b[1] + v], s > 0 ? [a[0] - u, a[2] + 0.05, a[1] - v] : [b[0] - u, b[2] + 0.05, b[1] - v]);
  }
  for (const [a, b] of [[RING[2], RING[3]], [RING[6], RING[7]]]) p.on(a, b, (q, len) => pipe(q, a[0] > 0 ? len - 0.16 : 0.16, 0.4, 16.0, 0.12, BROWN, 0.065));
}

/** stepped band round a round-headed opening, down to its sill and an apron below */
function archivolt(q: Part, o: Win, z: number, w: number, d: number) {
  const [h, y] = [o.w / 2, o.hi - o.w / 2];
  q.arc(OCHRE2, o.x, y, h, h + w * 0.55, z, z + d * 0.55, 0, Math.PI, 16);
  q.arc(OCHRE, o.x, y, h + w * 0.55, h + w, z, z + d, 0, Math.PI, 18);
  for (const s of S) {
    const [a, b, c] = [o.x + s * h, o.x + s * (h + w * 0.55), o.x + s * (h + w)];
    q.box(OCHRE2, Math.min(a, b), Math.max(a, b), o.lo, y, z, z + d * 0.55);
    q.box(OCHRE, Math.min(b, c), Math.max(b, c), o.lo, y, z, z + d);
  }
  if (w > 0.1) { q.box(OCHRE2, o.x - h - w, o.x + h + w, o.lo - 0.1, o.lo, z, z + d + 0.03); }
}

/** wrought grille of upright bars with rings, set into the reveal */
function lattice(q: Part, o: Win) {
  const [h, y] = [o.w / 2, o.hi - o.w / 2];
  q.detail(0.03, () => {
    const n = 7;
    const top = (x: number) => y + Math.sqrt(Math.max(0, h * h - x * x));
    for (let i = 1; i < n; i++) { const x = -h + (o.w * i) / n; q.limb(IRON, [o.x + x, o.lo, -0.1], [o.x + x, top(x), -0.1], 0.0085, 0.0085, 4); }
    for (let v = o.lo + 0.12; v < o.hi - 0.1; v += 0.52) { const w = v > y ? Math.sqrt(h * h - (v - y) ** 2) : h; q.box(IRON, o.x - w, o.x + w, v, v + 0.03, -0.112, -0.09); }
    // zigzag between the bars, which reads as a honeycomb from below
    for (let k = 0; k * 0.13 + o.lo + 0.13 < y; k++) for (let i = 0; i < n; i++) { const [a, b] = [-h + (o.w * i) / n, -h + (o.w * (i + 1)) / n]; const v = o.lo + k * 0.13; const e = (i + k) % 2 ? 0.13 : 0; q.limb(IRON, [o.x + a, v + e, -0.105], [o.x + b, v + 0.13 - e, -0.105], 0.004, 0.004, 3); }
  });
}

/** row of small round arches on corbels under the eaves between a and b, a vent in the middle */
function frieze(p: Part, a: number, b: number) {
  const [y0, y1] = [15.42, 15.86];
  const n = Math.max(1, Math.round((b - a) / 0.47));
  const w = (b - a) / n;
  const r = w * 0.37;
  const c = y0 + 0.2;
  for (let i = 0; i < n; i++) {
    const x = a + (i + 0.5) * w;
    const arc = Array.from({ length: 9 }, (_, k): Pt2 => { const t = Math.PI - (k / 8) * Math.PI; return [x + Math.cos(t) * r, c + Math.sin(t) * r]; });
    for (let k = 0; k < 8; k++) {
      const [u, v] = [arc[k], arc[k + 1]];
      p.quad(OCHRE, [...u, 0.1], [...v, 0.1], [v[0], y1, 0.1], [u[0], y1, 0.1]);
      p.quad(OCHRE2, [...u, 0], [...v, 0], [...v, 0.1], [...u, 0.1], 0.75);
    }
    p.arc('#9f745a', x, c, r - 0.012, r + 0.035, 0.09, 0.125, 0, Math.PI, 8);
    for (const e of S) {
      const [l, m] = [x + e * r, x + (e * w) / 2];
      p.flat(OCHRE, Math.min(l, m), Math.max(l, m), y0, y1, 0.1);
      p.quad(OCHRE2, [l, y0, e > 0 ? 0.1 : 0], [l, y0, e > 0 ? 0 : 0.1], [l, c, e > 0 ? 0 : 0.1], [l, c, e > 0 ? 0.1 : 0], 0.85);
    }
    if (i + 1 < n) p.box(OCHRE2, x + w / 2 - 0.06, x + w / 2 + 0.06, y0 - 0.07, y0, 0, 0.115);
  }
  const m = a + (Math.floor(n / 2) + 0.5) * w;
  p.arc('#8fa3a0', m, c, 0, 0.12, 0, 0.03, 0, Math.PI, 10);
  p.box('#8fa3a0', m - 0.12, m + 0.12, c - 0.13, c, 0, 0.03);
  p.detail(0.02, () => { for (const x of [-0.07, 0, 0.07]) p.flat(IRON, m + x - 0.014, m + x + 0.014, c - 0.1, c + 0.05, 0.034); });
}

