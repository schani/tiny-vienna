import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { battens, lattice, lion } from '../parlament/order';
import { boss, garland } from '../universitaet/light';
import { bills, canopy, hall, haunch, lantern, rod, storeys, type Bay, type Front } from './fronts';
import { archivolt, belly, box3, BUFF, carve, cornice, DARK_TERRA, doric, eared, FOOT, GILT, GLASS, hash, ionic, IRON, JOINT, L, leafy, MARBLE, PALE, parapet, RED, RIB, rough, SASH, SHEET, stamp, TERRA, tuscan, wrap, type Limb } from './parts';

/** walls: wings stand back behind the middle block; south, north and east fronts */
const [W, S, N, E, M, B] = [-5.05, 30.6, -29.95, -52.55, 10.85, -53.0];
/** lines of the pilasters' faces, left to right seen from outside */
export const RING: Pt2[] = [[N - 0.4, W + 0.4], [-M - 0.35, W + 0.4], [-M - 0.35, 0.35], [M + 0.35, 0.35], [M + 0.35, W + 0.4], [S + 0.4, W + 0.4], [S + 0.4, E - 0.4], [M + 0.35, E - 0.4], [M + 0.35, B - 0.35], [-M - 0.35, B - 0.35], [-M - 0.35, E - 0.4], [N - 0.4, E - 0.4]];
const HALL: Pt2[] = [[-M - 0.35, 0.35], [M + 0.35, 0.35], [M + 0.35, B - 0.35], [-M - 0.35, B - 0.35]];

/** path round an outer corner c of the walls, w along both of them, d in front; u and v are the directions of the two fronts */
const round = (c: Pt2, u: Pt2, v: Pt2, w: number, d: number): Pt2[] => [
  [c[0] - u[0] * w, c[1] - u[1] * w], [c[0] - u[0] * w - v[0] * d, c[1] - u[1] * w - v[1] * d], [c[0] + (u[0] - v[0]) * d, c[1] + (u[1] - v[1]) * d],
  [c[0] + v[0] * w + u[0] * d, c[1] + v[1] * w + u[1] * d], [c[0] + v[0] * w, c[1] + v[1] * w]];
const [EAST, SOUTH, WEST, NORTH]: Pt2[] = [[-1, 0], [0, -1], [1, 0], [0, 1]];

/** pilasters of both storeys round an outer corner */
function corner(p: Part, c: Pt2, u: Pt2, v: Pt2, w: number, strip = false): void {
  tuscan(p, round(c, u, v, w, 0.4));
  wrap(p, round(c, u, v, w - 0.08, 0.38), [[0.03, L.ledge], [0.03, L.ledge + 0.12], [0, L.ledge + 0.16], [0, L.stand - 0.16], [0.04, L.stand - 0.14], [0.08, L.stand - 0.07], [0.08, L.stand - 0.01], [0, L.stand], [-0.2, L.stand + 0.01]], BUFF);
  ionic(p, round(c, u, v, w - 0.16, 0.35));
  if (!strip) return;
  // set-back strips that accompany the corner pilasters
  for (const [d, k] of [[u, -1], [v, 1]] as const) {
    const n: Pt2 = [-d[1], d[0]];
    const at = (t: number, o: number): Pt2 => [c[0] + d[0] * k * t + n[0] * o, c[1] + d[1] * k * t + n[1] * o];
    const [a, b] = k < 0 ? [w + 0.34, w - 0.02] : [w - 0.02, w + 0.34];
    tuscan(p, [at(a, 0), at(a, 0.2), at(b, 0.2), at(b, 0)]);
    ionic(p, [at(a - k * 0.08 * -1, 0), at(a - k * 0.08 * -1, 0.17), at(b, 0.17), at(b, 0)]);
  }
}

/** ground floor, main storey and parapet of the four sides */
export function wings(p: Part): void {
  const west: Front = { pil: [1.15, 4.65, 8.15, 11.6, 15.05], bays: [{ x: 2.9, kind: 'door' }, { x: 6.4, kind: 'door' }, { x: 9.87, kind: 'window' }, { x: 13.32, kind: 'window' }, { x: 16.85, kind: 'window' }], w: 1.15 };
  const l = S - M;
  p.on([M, W], [S, W], (q) => {
    storeys(q, 0, l, west);
    parapet(q, l + 0.4, west.pil.map((x) => x), 0.02, 1.5);
  });
  p.on([N, W], [-M, W], (q, k) => {
    const back = (x: number): number => k - x;
    storeys(q, 0, k, { ...west, pil: west.pil.map(back).reverse(), bays: west.bays.map((b): Bay => ({ x: back(b.x), kind: b.kind })).reverse(), seed: 1 });
    const o = new Part();
    parapet(o, k + 0.4, west.pil.map((x) => k + 0.4 - x).reverse(), 1.5, 0.02);
    q.add(o, -0.4, 0, 0);
  });
  const deep = W - E;
  const xs = [6.7, 11.55, 16.4, 21.25, 26.05, 30.9, 35.75, 40.6];
  const mid = [3.7, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), 43.7];
  const kinds: Bay['kind'][] = ['blank', 'shop', 'shop', 'shop', 'portal', 'shop', 'shop', 'shop', 'blank'];
  p.on([S, W], [S, E], (q) => {
    storeys(q, 0, deep, { pil: xs, bays: mid.map((x, i) => ({ x, kind: kinds[i] })), w: 1.2, seed: 2 });
    bills(q, 3.9, 3.3, 1.6, 3.55, 0.06, 4, 2, 1);
    bills(q, 43.7, 3.0, 1.6, 3.4, 0.06, 3, 2, 2);
    const o = new Part();
    parapet(o, deep + 0.8, xs.map((x) => x + 0.4), 1.5, 1.5);
    q.add(o, -0.4, 0, 0.05);
  });
  p.on([N, E], [N, W], (q) => {
    const r = xs.map((x) => deep - x).reverse();
    const kn: Bay['kind'][] = ['blank', 'shop', 'shop', 'shop', 'portal', 'shop', 'shop', 'shop', 'blank'];
    storeys(q, 0, deep, { pil: r, bays: mid.map((x) => deep - x).reverse().map((x, i) => ({ x, kind: kn[i], sign: { 3: 'KÜNSTLEREINGANG', 5: 'KONZERTKASSA' }[i] })), w: 1.2, seed: 3 });
    const o = new Part();
    parapet(o, deep + 0.8, r.map((x) => x + 0.4), 1.5, 1.5);
    q.add(o, -0.4, 0, 0.05);
  });
  // back to Canovagasse
  for (const s of [1, 0]) p.on(s ? [S, E] : [-M, E], s ? [M, E] : [N, E], (q, k) => {
    const g = k / 5;
    storeys(q, 0, k, { pil: [1, 2, 3, 4].map((i) => i * g), bays: [0, 1, 2, 3, 4].map((i): Bay => ({ x: (i + 0.5) * g + (i === 0 && s ? 0.4 : i === 4 && !s ? -0.4 : 0), kind: 'window' })), w: 1.1, seed: 4 + s });
    const o = new Part();
    parapet(o, k + 0.4, [1, 2, 3, 4].map((i) => i * g + (s ? 0.4 : 0)), s ? 1.5 : 0.02, s ? 0.02 : 1.5);
    q.add(o, s ? -0.4 : 0, 0, 0.05);
  });
  p.on([M, B], [-M, B], (q, k) => {
    const c = k / 2;
    storeys(q, 0, k, { pil: [c - 7.46, c - 2.49, c + 2.49, c + 7.46], bays: [-4.97, 0, 4.97].map((x): Bay => ({ x: c + x, kind: 'shop' })), w: 1.0, d: 0.35, seed: 6 });
  });
  corner(p, [S, W], WEST, SOUTH, 1.3, true);
  corner(p, [S, E], SOUTH, EAST, 1.3, true);
  corner(p, [N, E], EAST, NORTH, 1.3, true);
  corner(p, [N, W], NORTH, WEST, 1.3, true);
  corner(p, [M, B], SOUTH, EAST, 0.6);
  corner(p, [-M, B], EAST, NORTH, 0.6);
  doric(p, RING);
  cornice(p, RING, { beam: L.beam, plain: L.plain, dent: L.dent, corona: L.corona, top: L.top }, 1.1);
  // sheet over the ledges of the great cornice
  p.run(RING, [[1.1, L.top], [0.4, L.top + 0.08], [-0.75, L.top + 0.1]], '#8f9691', true);
}

/** middle block to the square: three deep arches below and above, the hall's gable over them */
export function middle(p: Part): void {
  const xs = [-4.97, 0, 4.97];
  const pil = [-7.46, -2.49, 2.49, 7.46];
  const low: Win[] = xs.map((x) => ({ x, w: 3.05, lo: 0.65, hi: 6.98, arch: true }));
  const high: Win[] = xs.map((x) => ({ x, w: 3.1, lo: 9.27, hi: 15.93, arch: true }));
  p.wall(JOINT, -M, M, 0.1, L.arch + 0.1, low, 0, 1.15);
  p.wall(BUFF, -M, M, L.arch + 0.1, L.stand, high, 0, 1.15);
  p.wall(RED, -M, M, L.stand, L.beam + 0.1, high, 0, 0);
  for (const o of high) p.wall(BUFF, o.x - 1.58, o.x + 1.58, L.stand, 15.96, [o], -0.015, 1.135);
  for (const s of [-1, 1]) {
    // rough fields beside the arches with their cases of bills, lanterns and flags
    const [l, r] = s > 0 ? [7.46, M] : [-M, -7.46];
    rough(p, l, r, L.plinth + 0.2, L.die - 0.07, 0);
    rough(p, l, r, L.base + 0.03, L.arch - 0.02, 0);
    p.run([[l, 0], [r, 0]], [[0.12, 0.1], [0.12, L.plinth], [0.08, L.plinth + 0.05], [0.08, L.plinth + 0.1], [0.02, L.plinth + 0.18]], FOOT);
    p.run([[l, 0], [r, 0]], [[0, L.die - 0.06], [0.06, L.die - 0.03], [0.1, L.die + 0.02], [0.1, L.die + 0.1], [0, L.base]], FOOT);
    bills(p, s * 9.05, 2.2, 1.62, 3.55, 0.05, 1, 2, s + 3);
    lantern(p, s * 7.46, 4.45, 0.36, 0.8);
    p.on(s > 0 ? [M, 0] : [-M, W], s > 0 ? [M, W] : [-M, 0], (q, k) => {
      // short side of the block, blind below, one small window above
      const x = s > 0 ? 2.45 : k - 2.45;
      const o: Win = { x, w: 1.05, lo: 14.78, hi: 15.62 };
      q.wall(JOINT, 0, k, 0.1, L.arch + 0.1, [], 0);
      q.wall(BUFF, 0, k, L.arch + 0.1, L.stand, [], 0);
      q.wall(RED, 0, k, L.stand, L.beam + 0.1, [o], 0, 0);
      q.wall(BUFF, x - 0.54, x + 0.54, 14.75, 15.65, [o], -0.015, 0.3);
      rough(q, 0, k, L.plinth + 0.2, L.die - 0.07, 0);
      rough(q, 0, k, L.base + 0.03, L.arch - 0.02, 0);
      q.run([[0, 0], [k, 0]], [[0.12, 0.1], [0.12, L.plinth], [0.08, L.plinth + 0.05], [0.08, L.plinth + 0.1], [0.02, L.plinth + 0.18]], FOOT);
      q.run([[0, 0], [k, 0]], [[0, L.die - 0.06], [0.06, L.die - 0.03], [0.1, L.die + 0.02], [0.1, L.die + 0.1], [0, L.base]], FOOT);
      q.run([[0, 0], [k, 0]], [[0, L.stand - 0.16], [0.04, L.stand - 0.14], [0.08, L.stand - 0.07], [0.08, L.stand - 0.01], [0, L.stand]], BUFF);
      eared(q, BUFF, o, 0, 0.24, 0.08);
      q.flat('#2b2724', x - 0.53, x + 0.53, 14.78, 15.62, -0.3);
      for (let i = 0; i < 9; i++) q.box(SASH, x - 0.52, x + 0.52, 14.82 + i * 0.09, 14.87 + i * 0.09, -0.3, -0.22);
      bills(q, x, 3.0, 1.62, 3.55, 0.05, 3, 2, 5 + s);
      // half pilaster in the inner corner
      const e: Pt2[] = s > 0 ? [[k - 0.75, 0], [k - 0.75, 0.33], [k - 0.42, 0.33], [k - 0.42, 0]] : [[0.42, 0], [0.42, 0.33], [0.75, 0.33], [0.75, 0]];
      tuscan(q, e);
      ionic(q, e);
      lantern(q, s > 0 ? 0.45 : k - 0.45, 4.45, 0.4, 0.8);
    });
  }
  corner(p, [M, 0], WEST, SOUTH, 0.6);
  corner(p, [-M, 0], NORTH, WEST, 0.6);
  for (const x of pil) {
    tuscan(p, box3(x, 1, 0.35));
    ionic(p, box3(x, 0.84, 0.33));
    wrap(p, box3(x, 1.0, 0.36), [[0.03, L.ledge], [0.03, L.ledge + 0.12], [0, L.ledge + 0.16], [0, L.stand - 0.16], [0.04, L.stand - 0.14], [0.08, L.stand - 0.07], [0.08, L.stand - 0.01], [0, L.stand], [-0.2, L.stand + 0.01]], BUFF);
  }
  for (const [i, x] of xs.entries()) {
    lowArch(p, low[i], i as 0 | 1 | 2);
    highArch(p, high[i], x);
  }
  for (const s of [-1, 1]) {
    const x = s * 9.12;
    p.run([[s > 0 ? 7.46 : -M, 0], [s > 0 ? M : -7.46, 0]], [[0, L.stand - 0.16], [0.04, L.stand - 0.14], [0.08, L.stand - 0.07], [0.08, L.stand - 0.01], [0, L.stand]], BUFF);
    // framed field with a garland and a head
    const o: Win = { x, w: 1.15, lo: 15.13, hi: 15.93 };
    eared(p, BUFF, o, 0, 0.26, 0.1);
    p.flat(DARK_TERRA, x - 0.575, x + 0.575, o.lo, o.hi, 0.012);
    garland(p, TERRA, x - 0.42, x + 0.42, 15.76, 0.02, 0.42, 0.11, 10);
    boss(p, TERRA, x, 15.62, 0.02, 0.1, 0.14, 0.1, 8);
  }
  flags(p, 9.05, 5.75);
  canopy(p, 0, 2.45, 0.36, 4.25, 3.62, 5.2, 1.1);
  brackets(p);
}

/** arch of the ground floor: piers, archivolt, two winged women, glazed doors in dark bronze deep inside */
function lowArch(p: Part, o: Win, i: 0 | 1 | 2): void {
  const { x } = o;
  const c = o.hi - o.w / 2;
  archivolt(p, o, 0.02, 0.44, PALE);
  for (const s of [-1, 1] as const) {
    const [l, r] = s > 0 ? [x + o.w / 2, x + 1.99] : [x - 1.99, x - o.w / 2];
    p.box(PALE, l, r, 0.1, c - 0.3, 0, 0.18);
    // foot and impost go into the opening
    const path: Pt2[] = s > 0 ? [[l, -1.15], [l, 0.18], [r, 0.18]] : [[l, 0.18], [r, 0.18], [r, -1.15]];
    p.run(path, [[0.06, 0.5], [0.06, 0.92], [0.03, 0.98], [0, 1.02]], FOOT);
    p.run(path, [[0, c - 0.32], [0.03, c - 0.3], [0.03, c - 0.2], [0.09, c - 0.1], [0.09, c - 0.02], [0, c]], PALE);
    haunch(p, x, c, 0.12, s, 0.975, ((i + (s > 0 ? 1 : 0)) % 2) as 0 | 1);
  }
  const z = -1.12;
  const D = '#2b2624';
  p.box(D, x - o.w / 2, x + o.w / 2, 0.6, 7, z - 0.1, z - 0.06);
  // half round over a beam, tall lights with crossed bars below
  p.pane({ x, w: o.w, lo: c + 0.02, hi: o.hi, arch: true }, z, D, 3, 1, 0.08, GLASS);
  p.arc(D, x, c, 0.62, 0.7, z, z + 0.08, 0, Math.PI, 14);
  p.box(D, x - o.w / 2, x + o.w / 2, c - 0.24, c + 0.04, z, z + 0.2);
  p.pane({ x, w: o.w, lo: 3.62, hi: c - 0.22 }, z - 0.003, D, 4, 1, 0.09, GLASS);
  p.box(D, x - o.w / 2, x + o.w / 2, 3.5, 3.66, z, z + 0.12);
  for (let k = 0; k < 4; k++) {
    const [a, b] = [x - o.w / 2 + (k * o.w) / 4, x - o.w / 2 + ((k + 1) * o.w) / 4];
    p.pane({ x: (a + b) / 2, w: b - a, lo: 1.55, hi: 3.52 }, z - 0.002 * k, D, 1, 1, 0.07, GLASS);
    for (let j = 0; j < 4; j++) lattice(p, D, a + 0.07, b - 0.07, 1.62 + j * 0.46, 2.08 + j * 0.46, z + 0.06, 2);
    p.box(D, a, b, 0.62, 1.58, z - 0.02, z + 0.05);
    p.box(D, a + 0.12, b - 0.12, 0.8, 1.42, z + 0.05, z + 0.08, false, 1.3);
    p.box(D, a - 0.05, a + 0.05, 0.62, 3.5, z, z + 0.12);
  }
  for (const s of [-1, 1]) p.limb(GILT, [x + s * 0.1, 1.55, z + 0.17], [x + s * 0.1, 2.05, z + 0.17], 0.016, 0.016, 6);
}

/** arch of the main storey: brown window behind a white balustrade with a statue's pedestal */
function highArch(p: Part, o: Win, x: number): void {
  const c = o.hi - o.w / 2;
  archivolt(p, o, 0.02, 0.42, BUFF);
  for (const s of [-1, 1] as const) {
    const [l, r] = s > 0 ? [x + o.w / 2, x + 2.03] : [x - 2.03, x - o.w / 2];
    p.box(BUFF, l, r, L.ledge, c - 0.3, 0, 0.18);
    const path: Pt2[] = s > 0 ? [[l, -1.15], [l, 0.18], [r, 0.18]] : [[l, 0.18], [r, 0.18], [r, -1.15]];
    p.run(path, [[0.05, L.ledge], [0.05, L.stand - 0.2], [0.08, L.stand - 0.08], [0.02, L.stand]], BUFF);
    p.run(path, [[0, c - 0.34], [0.03, c - 0.32], [0.03, c - 0.2], [0.1, c - 0.1], [0.1, c - 0.02], [0, c]], BUFF);
    haunch(p, x, c, 0.12, s, 0.975, s > 0 ? 1 : 0);
  }
  const z = -1.12;
  p.pane({ x, w: o.w, lo: c - 0.02, hi: o.hi, arch: true }, z, SASH, 3, 1, 0.1, GLASS);
  p.arc(SASH, x, c, 0.7, 0.79, z, z + 0.08, 0, Math.PI, 14);
  // heavy beam on brackets
  p.box(SASH, x - o.w / 2, x + o.w / 2, c - 0.62, c, z, z + 0.16);
  p.box(SASH, x - o.w / 2, x + o.w / 2, c - 0.12, c + 0.02, z, z + 0.3);
  p.box(SASH, x - o.w / 2, x + o.w / 2, c - 0.66, c - 0.56, z, z + 0.24);
  p.pane({ x, w: o.w, lo: L.ledge + 0.12, hi: c - 0.62 }, z - 0.002, SASH, 4, 3, 0.09, GLASS);
  for (const k of [-0.5, 0.5]) {
    p.box(SASH, x + (k * o.w) / 2 - 0.08, x + (k * o.w) / 2 + 0.08, L.ledge + 0.12, c - 0.62, z, z + 0.16);
    p.box(SASH, x + (k * o.w) / 2 - 0.12, x + (k * o.w) / 2 + 0.12, c - 0.9, c - 0.66, z, z + 0.24);
  }
  // balustrade
  const [y0, y1, q] = [L.ledge + 0.02, L.stand - 0.2, 0.2];
  for (const s of [-1, 1]) {
    const [l, r] = s > 0 ? [x + 0.42, x + 1.52] : [x - 1.52, x - 0.42];
    p.box(MARBLE, l, r, y0, y0 + 0.14, q - 0.14, q + 0.14, true);
    p.box(MARBLE, l, r, y1 - 0.14, y1, q - 0.17, q + 0.17, true);
    for (let k = 0; k < 4; k++) stamp(p, 'whiteBaluster', l + ((k + 0.5) * (r - l)) / 4, y0 + 0.14, q, (b) => belly(b, MARBLE, y1 - y0 - 0.28, 0.1));
  }
  p.box(MARBLE, x - 0.42, x + 0.42, y0, 10.42, q - 0.4, q + 0.42, true);
  p.box(MARBLE, x - 0.48, x + 0.48, y0, y0 + 0.2, q - 0.46, q + 0.48, true);
  p.run([[x - 0.42, q - 0.4], [x - 0.42, q + 0.42], [x + 0.42, q + 0.42], [x + 0.42, q - 0.4]], [[0, 10.34], [0.05, 10.42], [0.1, 10.46], [0.1, 10.56], [-0.2, 10.6]], MARBLE);
  p.box(MARBLE, x - 0.5, x + 0.5, 10.5, 10.6, q - 0.46, q + 0.5, true);
}

/** four red-white-red flags in a holder over the bills */
function flags(p: Part, x: number, y: number): void {
  p.box(IRON, x - 0.35, x + 0.35, y - 0.05, y + 0.05, 0, 0.12);
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.3;
    const e: V3 = [x + Math.sin(a) * 1.5, y + 0.75, 0.15 + Math.cos(a) * 0.95];
    p.limb('#d8d5cc', [x + a * 0.6, y, 0.1], e, 0.014, 0.01, 5);
    // cloth hanging in folds from the pole
    const n = 6;
    const at = (k: number, v: number): V3 => {
      const t = 0.35 + (0.62 * k) / n;
      const sway = Math.sin(k * 2.1 + i) * 0.05 * v;
      return [x + a * 0.6 + (e[0] - x - a * 0.6) * t + sway, y + 0.75 * t - v * (0.95 - 0.1 * Math.sin(k * 1.7 + i)), 0.1 + (e[2] - 0.1) * t + sway * 0.7];
    };
    p.curve(() => { for (let k = 0; k < n; k++) for (let v = 0; v < 3; v++) {
      const m = k < n / 3 || k >= (2 * n) / 3 ? '#b3242c' : '#ece9e2';
      const [b, c, d, f] = [at(k, v / 3), at(k + 1, v / 3), at(k + 1, (v + 1) / 3), at(k, (v + 1) / 3)];
      p.quad(m, f, d, c, b, 0.97);
      p.quad(m, b, c, d, f, 0.9);
    } });
  }
}

/** scrolled brackets on the piers and the rods of the middle canopy */
function brackets(p: Part): void {
  const m = '#8b979d';
  for (const s of [-1, 1]) {
    const q = new Part();
    q.limb(m, [0, -1.15, 0], [0, 0, 0], 0.035, 0.035, 5);
    q.arc(m, 1.1, -1.1, 1.06, 1.13, -0.03, 0.03, Math.PI / 2, Math.PI, 12);
    q.arc(m, 0.34, -0.36, 0.16, 0.21, -0.025, 0.025, 0, Math.PI * 2, 12);
    q.arc(m, 0.72, -0.17, 0.09, 0.13, -0.025, 0.025, 0, Math.PI * 2, 10);
    q.arc(m, 0.14, -0.78, 0.09, 0.13, -0.025, 0.025, 0, Math.PI * 2, 10);
    p.add(q, s * 2.36, 3.58, 0.38, -Math.PI / 2);
    rod(p, [s * 2.45, 7.35, 0.4], [s * 2.3, 4.04, 4.15]);
  }
}

/** steps and the ramp; kept apart because the ground must not bend them */
export function steps(p: Part): void {
  const c = '#c9c4b8';
  for (const [i, h] of [0.65, 0.5, 0.35].entries()) p.volume([[-9.3 - i * 0.36, -1.15], [-9.3 - i * 0.36, 1.9 + i * 0.36], [9.3 + i * 0.36, 1.9 + i * 0.36], [9.3 + i * 0.36, -1.15]], -0.5, h, c, c);
  for (const s of [-1, 1]) {
    // landing before the two doors of each wing
    const x = (v: number): number => s * v;
    const [l, r] = [Math.min(x(12.6), x(18.8)), Math.max(x(12.6), x(18.8))];
    for (const [i, h] of [0.5, 0.35].entries()) p.volume([[l - (s < 0 ? i * 0.34 : 0), W], [l - (s < 0 ? i * 0.34 : 0), -3.1 + i * 0.34], [r + (s > 0 ? 0 : 0), -3.1 + i * 0.34], [r, W]], -0.5, h, c, c);
  }
  // ramp along the south wing between two rails
  const [a, b, z0, z1] = [18.8, 29.0, -4.35, -3.1];
  p.quad(c, [a, 0.5, z1], [b, 0.21, z1], [b, 0.21, z0], [a, 0.5, z0]);
  p.quad(c, [a, -0.4, z1], [b, -0.4, z1], [b, 0.21, z1], [a, 0.5, z1]);
  for (const z of [z0 + 0.08, z1 - 0.08]) {
    const y = (x: number): number => 0.5 + ((x - a) / (b - a)) * -0.29;
    for (const h of [0.55, 0.9]) {
      p.limb('#c3c8c1', [a - (h > 0.6 ? 0.25 : 0), y(a) + h, z], [b + 0.2, y(b) + h, z], 0.022, 0.022, 6);
      p.limb('#c3c8c1', [b + 0.2, y(b) + 0.55, z], [b + 0.2, y(b) + 0.9, z], 0.022, 0.022, 6);
    }
    for (let i = 0; i <= 8; i++) { const x = a + ((b - a) * i) / 8; p.limb('#c3c8c1', [x, y(x) - 0.05, z], [x, y(x) + 0.9, z], 0.02, 0.02, 6); }
  }
}

/** figures of the gable: Orpheus with the lyre in the middle, listeners, muses, winged children, river gods and sea creatures towards the corners */
function company(): Limb[] {
  const out: Limb[] = [];
  const put = (x: number, y: number, h: number, s: number, list: Limb[]): void => { for (const [a, b, c, d, r, q, f] of list) out.push([x + s * a * h, y + b * h, x + s * c * h, y + d * h, r * h, q * h, f]); };
  const head = (x: number, y: number): Limb[] => [[x, y, x + 0.012, y - 0.03, 0.062, 0.05], [x - 0.025, y + 0.02, x - 0.04, y - 0.01, 0.058, 0.055, 2], [x - 0.005, y - 0.07, x - 0.01, y - 0.12, 0.034, 0.04]];
  const sit: Limb[] = [...head(0.04, 0.94), [-0.09, 0.77, 0.09, 0.77, 0.062, 0.062], [0, 0.72, -0.02, 0.5, 0.105, 0.1], [-0.03, 0.42, 0.24, 0.44, 0.115, 0.095, 1], [0.26, 0.42, 0.29, 0.07, 0.09, 0.06, 1], [0.12, 0.36, 0.17, 0.07, 0.085, 0.06, 1], [0.29, 0.05, 0.35, 0.03, 0.035, 0.03], [-0.12, 0.4, -0.15, 0.04, 0.1, 0.12, 1], [0.1, 0.77, 0.24, 0.6, 0.045, 0.04], [0.24, 0.6, 0.38, 0.72, 0.038, 0.03], [-0.1, 0.77, -0.22, 0.58, 0.045, 0.04], [-0.22, 0.58, -0.12, 0.46, 0.038, 0.032]];
  const stand: Limb[] = [...head(0.02, 0.94), [-0.085, 0.795, 0.085, 0.795, 0.055, 0.055], [0, 0.76, 0.005, 0.56, 0.095, 0.08], [0, 0.52, -0.04, 0.08, 0.095, 0.1, 1], [0.05, 0.5, 0.08, 0.05, 0.08, 0.06, 1], [-0.06, 0.3, -0.13, 0.04, 0.07, 0.08, 1], [0.1, 0.79, 0.22, 0.65, 0.042, 0.036], [0.22, 0.65, 0.29, 0.79, 0.034, 0.028], [-0.1, 0.79, -0.19, 0.6, 0.042, 0.036], [-0.19, 0.6, -0.07, 0.5, 0.034, 0.028]];
  const lie: Limb[] = [[-0.3, 0.53, -0.29, 0.5, 0.06, 0.05], [-0.32, 0.54, -0.34, 0.5, 0.055, 0.05, 2], [-0.29, 0.44, -0.27, 0.4, 0.035, 0.05], [-0.27, 0.36, -0.14, 0.17, 0.085, 0.08], [-0.12, 0.12, 0.16, 0.22, 0.09, 0.07, 1], [0.16, 0.22, 0.32, 0.06, 0.07, 0.04, 1], [-0.1, 0.08, 0.24, 0.08, 0.08, 0.05, 1], [0.24, 0.08, 0.46, 0.04, 0.045, 0.025], [-0.34, 0.38, -0.42, 0.16, 0.036, 0.03], [-0.2, 0.38, 0.0, 0.34, 0.036, 0.028], [0, 0.34, 0.1, 0.42, 0.028, 0.024]];
  const child: Limb[] = [[0, 0.86, 0, 0.84, 0.1, 0.09], [0, 0.66, 0.02, 0.42, 0.11, 0.105], [0.05, 0.36, 0.1, 0.05, 0.065, 0.045], [-0.04, 0.36, -0.1, 0.05, 0.065, 0.045], [0.1, 0.66, 0.32, 0.78, 0.045, 0.035], [-0.1, 0.66, -0.24, 0.5, 0.045, 0.035], [-0.12, 0.7, -0.38, 0.92, 0.08, 0.06, 2], [-0.38, 0.92, -0.42, 0.6, 0.06, 0.03, 2]];
  const wing: Limb[] = [[-0.08, 0.76, -0.32, 1.02, 0.085, 0.08, 2], [-0.32, 1.02, -0.4, 0.45, 0.085, 0.03, 2]];
  put(0, 0.12, 2.26, 1, sit);
  out.push([0.72, 1.3, 0.64, 1.62, 0.05, 0.045], [0.64, 1.62, 0.7, 1.98, 0.045, 0.04], [1.02, 1.3, 1.1, 1.62, 0.05, 0.045], [1.1, 1.62, 1.04, 1.98, 0.045, 0.04], [0.68, 1.9, 1.06, 1.9, 0.035, 0.035], [0.72, 1.26, 1.02, 1.26, 0.08, 0.08], [0.82, 1.3, 0.82, 1.88, 0.02, 0.02], [0.92, 1.3, 0.92, 1.88, 0.02, 0.02]);
  out.push([-0.7, 0.06, 0.95, 0.06, 0.12, 0.12]);
  // second row looks over the shoulders of the first
  for (const [x, h, s] of [[-0.78, 2.02, 1], [-1.55, 1.86, -1], [1.3, 1.98, -1], [2.15, 1.8, 1], [-2.45, 1.6, 1], [3.0, 1.56, -1], [-3.35, 1.38, -1], [3.95, 1.34, 1]] as Array<[number, number, number]>) put(x, 0.02, h, s, stand);
  for (const [x, h, s, l, w] of [[-1.15, 1.62, 1, sit, 0], [-1.95, 1.62, 1, stand, 1], [-2.95, 1.42, 1, sit, 0], [1.72, 1.6, -1, sit, 0], [2.6, 1.55, -1, stand, 1], [3.5, 1.3, -1, sit, 0], [-3.95, 1.02, 1, child, 0], [4.45, 1.0, -1, child, 0], [-5.55, 0.86, 1, child, 0], [5.35, 0.9, 1, child, 0]] as Array<[number, number, number, Limb[], number]>) {
    put(x, 0, h, s, l);
    if (w) put(x, 0, h, s, wing);
  }
  put(-4.85, 0, 2.0, 1, lie);
  put(6.1, 0, 1.85, -1, lie);
  put(-6.75, 0, 1.4, 1, lie);
  put(7.6, 0, 1.25, -1, lie);
  // urns on their sides, rolled tails of sea creatures in the corners
  for (const s of [-1, 1]) {
    out.push([s * 4.25, 0.2, s * 4.45, 0.24, 0.2, 0.17], [s * 7.0, 0.17, s * 7.15, 0.2, 0.17, 0.13]);
    out.push([s * 8.0, 0.19, s * 8.4, 0.19, 0.16, 0.13, 2], [s * 8.4, 0.19, s * 8.7, 0.3, 0.12, 0.09, 2], [s * 8.7, 0.3, s * 8.55, 0.4, 0.08, 0.05], [s * 8.75, 0.1, s * 9.5, 0.08, 0.1, 0.06, 2]);
  }
  return out;
}

/** hall that rises over the wings: arcade of windows, gable with its relief, long roof */
export function nave(p: Part): void {
  const five = [-7.46, -4.97, -2.49, 0, 2.49, 4.97, 7.46];
  const between = five.slice(1).map((x, i) => (x + five[i]) / 2);
  hall(p, -M, M, five, between, 0);
  // seventeen bays towards each side, blank fields at both ends
  const depth = -B;
  const step = 2.46;
  const first = 5.45;
  const pil = Array.from({ length: 18 }, (_, i) => first + i * step);
  const long = [first - 1.22, ...pil, pil[17] + 1.22];
  const mid = pil.slice(1).map((x, i) => (x + pil[i]) / 2);
  p.on([M, 0], [M, B], (q) => hall(q, 0, depth, long, mid, 1));
  p.on([-M, B], [-M, 0], (q) => hall(q, 0, depth, long.map((x) => depth - x).reverse(), mid.map((x) => depth - x).reverse(), 2));
  p.on([M, B], [-M, B], (q, l) => hall(q, 0, l, five.map((x) => x + l / 2), between.map((x) => x + l / 2), 3));
  for (const [c, u, v] of [[[M, 0], WEST, SOUTH], [[M, B], SOUTH, EAST], [[-M, B], EAST, NORTH], [[-M, 0], NORTH, WEST]] as Array<[Pt2, Pt2, Pt2]>) {
    wrap(p, round(c, u, v, 0.62, 0.39), [[0.05, L.top], [0.05, L.top + 0.3], [0.01, L.top + 0.36], [0, L.floor - 0.24], [0.03, L.floor - 0.22], [0.09, L.floor - 0.12], [0.1, L.floor - 0.02], [0, L.floor]], BUFF);
    leafy(p, round(c, u, v, 0.45, 0.35), c[1] === 0);
  }
  cornice(p, HALL, { beam: L.beam2, plain: L.plain2, dent: L.dent2, corona: L.corona2, top: L.eave - 0.2 }, 1.1);
  const top = L.eave - 0.2;
  // lettering on the plain band
  p.text(GILT, 'GESELLSCHAFT DER MUSIKFREUNDE', 0, 25.46, 0.5, 0.33, 0.05, 7.6, true);
  // gable: ground, raking cornice, relief
  const [half, ridge] = [12.35, 29.85];
  const rise = (x: number): number => ridge - ((ridge - top) * Math.abs(x)) / half;
  for (const s of [1, -1]) {
    const z = s > 0 ? 0.05 : B - 0.05;
    const q = new Part();
    q.prism(BUFF, [[-half + 0.5, top - 0.02], [half - 0.5, top - 0.02], [0, ridge - 0.3]], -0.5, 0.05);
    for (const e of [-1, 1]) {
      // stepped moulding that climbs to the ridge
      for (const [a, b, d] of [[0.06, 0.2, 1.42], [0.2, 0.36, 1.34], [0.36, 0.46, 1.2], [0.46, 0.56, 0.5]]) {
        const o: Pt2[] = [[e * half, rise(half) - b], [e * half, rise(half) - a], [0, ridge - a], [0, ridge - b]];
        q.prism(BUFF, e > 0 ? o : o.reverse(), -0.2, d);
      }
      const o: Pt2[] = [[e * (half + 0.12), top - 0.1], [e * (half + 0.12), top - 0.02], [0, ridge + 0.02], [0, ridge - 0.06]];
      q.prism(RIB, e > 0 ? o : o.reverse(), -0.25, 1.5);
    }
    if (s > 0) {
      q.box(TERRA, -9.7, 9.7, top, top + 0.1, 0.05, 0.75);
      q.detail(0.08, () => { for (let i = 0; i < 96; i++) q.box(TERRA, -9.6 + i * 0.2, -9.5 + i * 0.2, top + 0.02, top + 0.08, 0.75, 0.79); });
      carve(q, 'company', 0, top + 0.1, 0.06, [-9.7, 0, 9.7, 2.42], company, 0.5, 0.056);
    }
    p.add(q, 0, 0, z, s > 0 ? 0 : Math.PI);
  }
  roof(p, top);
}

function roof(p: Part, top: number): void {
  const [e, y, r] = [12.15, top + 0.05, 29.55];
  const [f, b] = [1.05, B - 1.05];
  battens(p, [e, y, f], [e, y, b], [0, r, b], [0, r, f], { sheet: SHEET, rib: RIB, step: 0.92 });
  battens(p, [-e, y, b], [-e, y, f], [0, r, f], [0, r, b], { sheet: SHEET, rib: RIB, step: 0.92 });
  p.box(RIB, -0.16, 0.16, r - 0.05, r + 0.12, b, f, true);
  // gutters on the long sides with lions' heads
  const s = (x: number): number => y + (1 - Math.abs(x) / e) * (r - y);
  for (const k of [-1, 1]) p.on(k > 0 ? [M + 0.35, 0.35] : [-M - 0.35, B - 0.35], k > 0 ? [M + 0.35, B - 0.35] : [-M - 0.35, 0.35], (q, l) => {
    q.run([[-1.1, 0], [l + 1.1, 0]], [[1.05, top - 0.06], [1.12, top - 0.02], [1.16, top + 0.12], [1.22, top + 0.2], [1.2, top + 0.24], [0.9, top + 0.24]], BUFF);
    for (let i = 0; i < 15; i++) lion(q, TERRA, 0.5 + (i * (l - 1)) / 14, top + 0.08, 1.16, 0.17);
  });
  // vents, hatches and a snow guard
  const box = (x: number, z: number, w: number, d: number, h: number, m = '#8ba0a8'): void => { p.box(m, x - w / 2, x + w / 2, s(x) - 0.3, s(x) + h, z - d / 2, z + d / 2, true); p.box('#a9b6b9', x - w / 2 - 0.06, x + w / 2 + 0.06, s(x) + h, s(x) + h + 0.07, z - d / 2 - 0.06, z + d / 2 + 0.06, true); };
  for (const z of [-14, -27, -40]) box(5.6, z, 0.9, 0.9, 0.75);
  box(-5.5, -42, 2.4, 1.1, 0.4, '#97a09d');
  box(-6, -20, 1.2, 0.9, 0.25, '#97a09d');
  for (const [x, z] of [[-8, -9], [-3, -30], [7.5, -34], [8, -46], [3, -12]]) p.lathe('#8d9896', [[0.09, s(x) - 0.2], [0.09, s(x) + 0.45], [0.16, s(x) + 0.46], [0.05, s(x) + 0.6]], x, z, 8);
  for (const k of [-1, 1]) { const x = k * 10.7; p.limb('#8d9896', [x, s(x) + 0.28, b + 0.5], [x, s(x) + 0.28, f - 0.5], 0.025, 0.025, 5); for (let i = 0; i < 28; i++) p.limb('#8d9896', [x, s(x), b + 1 + i * 1.95], [x, s(x) + 0.3, b + 1 + i * 1.95], 0.02, 0.02, 4); }

  // low sheet roofs of the wings behind the parapets, a gutter along the hall
  for (const k of [-1, 1]) {
    const [x0, x1, x2, x3] = [M, M + 2.6, k > 0 ? 24.5 : 23.6, (k > 0 ? S : -N) - 0.1];
    const [z0, z1] = [W - 0.1, E + 0.1];
    const [g, h] = [L.top + 0.25, 20.75];
    const v = (x: number, yy: number, z: number): V3 => [k * x, yy, z];
    const lay = (a: V3, bb: V3, c: V3, d: V3): void => { if (k > 0) battens(p, a, bb, c, d, { step: 1.1 }); else battens(p, bb, a, d, c, { step: 1.1 }); };
    // outer slope, inner slope, front and back slopes
    lay(v(x3, 19.8, z0), v(x3, 19.8, z1), v(x2, h, z1 + 6), v(x2, h, z0 - 6));
    lay(v(x1, 19.9, z1), v(x1, 19.9, z0), v(x2, h, z0 - 6), v(x2, h, z1 + 6));
    p.up(SHEET, v(x1, 19.9, z0), v(x3, 19.8, z0), v(x2, h, z0 - 6));
    p.up(SHEET, v(x1, 19.9, z1), v(x3, 19.8, z1), v(x2, h, z1 + 6));
    p.volume([v(x0, 0, z0), v(x1, 0, z0), v(x1, 0, z1), v(x0, 0, z1)].map(([a, , c]): Pt2 => [a, c]), g, 19.9, '#8d9793', null);
  }
  plant(p);
}

/** machines and ducts on the wings, placed after the aerial photograph */
function plant(p: Part): void {
  // fan bank and coolers on the north wing
  p.plant(-26.2, -9.6, 20.0, 2.6, 9.6, 0, 2, 6, 2.0);
  p.plant(-19.6, -11.6, 20.2, 5.2, 3.4, 0, 4, 1, 1.9);
  p.plant(-14.4, -13.2, 20.0, 3.4, 2.4, 0, 2, 1, 2.6);
  // boxes on the south wing beside the hall
  p.box('#d6d6d1', 12.6, 17.6, 19.9, 21.35, -13.2, -7.4, true);
  p.box('#c3c5c1', 18.2, 20.6, 20.2, 21.5, -13.4, -8.2, true);
  p.plant(20.2, -20.8, 20.4, 3.6, 3.2, 0, 2, 2, 1.7);
  p.plant(13.2, -23.4, 19.9, 2.0, 4.8, 0, 1, 3, 3.6);
  const pipe = (pts: V3[], r: number, m = '#b9bdba'): void => { for (let i = 0; i + 1 < pts.length; i++) p.limb(m, pts[i], pts[i + 1], r, r, 8); };
  pipe([[14.5, 21.0, -15], [14.5, 21.0, -30], [21, 21.25, -30], [21, 21.25, -44]], 0.22);
  pipe([[15.2, 20.9, -16], [15.2, 20.9, -29], [21.8, 21.2, -29], [21.8, 21.2, -46], [13, 20.6, -46]], 0.16);
  pipe([[-13, 21.2, -16], [-13, 21.2, -36], [-19, 21.3, -36]], 0.26);
  pipe([[-14, 21.1, -16], [-14, 21.1, -34], [-22, 21.2, -34], [-22, 21.2, -20]], 0.18);
  pipe([[-24, 21.0, -15], [-18.4, 21.2, -17], [-18.4, 21.2, -30]], 0.18);
  for (const [x, z, w, d, h] of [[-18.5, -39, 6.4, 4.2, 22.9], [-16.5, -27, 4.2, 5, 21.6], [-25, -37, 3.2, 3.6, 21.3], [-13, -42, 2.4, 3.4, 22.2]]) {
    p.box('#9aa29e', x - w / 2, x + w / 2, 19.9, h, z - d / 2, z + d / 2, true);
    p.box(RIB, x - w / 2 - 0.12, x + w / 2 + 0.12, h, h + 0.1, z - d / 2 - 0.12, z + d / 2 + 0.12, true);
    for (let i = 0; i < 6; i++) p.box('#565f60', x - w / 2 + 0.3, x + w / 2 - 0.3, h - 1.1 + i * 0.14, h - 1.05 + i * 0.14, z + d / 2, z + d / 2 + 0.04);
  }
  for (let i = 0; i < 7; i++) {
    const [x, z] = [17 + 9 * hash(i, 2), -20 - 28 * hash(i, 5)];
    p.box('#a7aeaa', x - 0.4, x + 0.4, 20, 21.1, z - 0.4, z + 0.4, true);
    p.box('sky#7f9097', x - 0.34, x + 0.34, 21.1, 21.13, z - 0.34, z + 0.34);
  }
}
