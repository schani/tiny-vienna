import type { Pt2 } from '../../../types';
import { offset, Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import { carving, column, crown, door, mould } from '../parlament/order';
import { aedicule, AEDICULE, CARVED, CHALK, embossed, foot, GLASS, GROUND, groundWindow, IRON, L, MARBLE, mezz, mezzWindow, once, PALE, parapet, quoins, red, RED, SHAFT, STONE, WOOD } from './members';

/**
 * Middle block: five arches between six fluted columns, twice over each other, and an attic with sea creatures in white relief.
 * After Commons "Börse Wien 02", "04", "05" and "06"; the rear front, with pilasters for columns, after "Wien 01 Börseplatz a".
 */

export const HALF = 21.15;
/** arches and the columns beside them */
const ARCHES = [-10.7, -5.35, 0, 5.35, 10.7];
export const COLUMNS = [-13.375, -8.025, -2.675, 2.675, 8.025, 13.375];
/** front of the arcade, and middle of the columns */
const [F, C] = [0.1, 0.92];
const SIDE = 17.65;
const DEEP = 3.6;

/** jambs and soffit of an arched opening through a thick wall */
function tunnel(p: Part, m: Mat, x: number, r: number, lo: number, spring: number, z0: number, z1: number, n = 14) {
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [z1, z0] : [z0, z1];
    p.quad(m, [x + s * r, lo, a], [x + s * r, lo, b], [x + s * r, spring, b], [x + s * r, spring, a], 0.86);
  }
  p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [c, d] = [i, i + 1].map((k): Pt2 => [x - Math.cos((Math.PI * k) / n) * r, spring + Math.sin((Math.PI * k) / n) * r]);
      p.quad(m, [...c, z0], [...d, z0], [...d, z1], [...c, z1], 0.84);
    }
  });
}

type Limb = [number, number, number, number, number, number];
/** horse with a fish's tail springing to the side s */
const seahorse = (x: number, y: number, k: number, s: number): Limb[] => ([[0.02, 0.5, 0.24, 0.86, 0.16, 0.09], [0.24, 0.88, 0.42, 0.78, 0.08, 0.05], [-0.25, 0.34, 0.05, 0.48, 0.18, 0.18], [0.12, 0.44, 0.42, 0.52, 0.06, 0.035], [0.42, 0.52, 0.5, 0.32, 0.035, 0.03], [0.1, 0.36, 0.36, 0.26, 0.06, 0.035], [0.36, 0.26, 0.34, 0.06, 0.035, 0.03], [-0.25, 0.34, -0.55, 0.16, 0.16, 0.11], [-0.55, 0.16, -0.82, 0.3, 0.1, 0.07], [-0.82, 0.3, -0.76, 0.58, 0.07, 0.04], [-0.76, 0.58, -0.96, 0.74, 0.05, 0.02], [-0.76, 0.58, -0.6, 0.76, 0.05, 0.02], [0.1, 0.72, 0.2, 0.94, 0.07, 0.05]] as Limb[]).map(([a, b, c, d, r, q]) => [x + s * a * k, y + b * k, x + s * c * k, y + d * k, r * k, q * k]);
/** man or woman riding; the arm swings a shell or a cloak */
const rider = (x: number, y: number, k: number, s: number): Limb[] => ([[0.02, 0.92, 0.03, 0.91, 0.09, 0.08], [0, 0.74, -0.06, 0.46, 0.13, 0.11], [-0.04, 0.4, 0.3, 0.3, 0.11, 0.08], [0.3, 0.3, 0.46, 0.06, 0.07, 0.045], [0.1, 0.74, 0.34, 0.68, 0.055, 0.045], [0.34, 0.68, 0.54, 0.86, 0.045, 0.035], [-0.12, 0.74, -0.34, 0.86, 0.055, 0.045], [-0.34, 0.86, -0.56, 0.78, 0.05, 0.02]] as Limb[]).map(([a, b, c, d, r, q]) => [x + s * a * k, y + b * k, x + s * c * k, y + d * k, r * k, q * k]);

/** nymph with a fish's tail in the corner over an arch, her head towards its crown; s = 1 lies right of it */
function nymph(p: Part, x: number, y: number, z: number, s: number, low = false) {
  const list = ([[0.18, 1.42, 0.17, 1.4, 0.14, 0.13], [0.1, 1.5, 0.02, 1.4, 0.09, 0.05], [0.28, 1.24, 0.46, 0.96, 0.17, 0.2], [0.46, 0.96, 0.66, 0.66, 0.18, 0.21], [0.66, 0.66, 0.92, 0.28, 0.22, 0.16], [0.92, 0.28, 1.06, -0.12, 0.15, 0.1], [1.06, -0.12, 1.24, -0.32, 0.1, 0.07], [1.24, -0.32, 1.42, -0.12, 0.07, 0.03], [0.26, 1.2, 0.02, 1.12, 0.07, 0.06], [0.02, 1.12, -0.22, 1.3, 0.06, 0.04], [0.5, 1.14, 0.86, 1.1, 0.075, 0.065], [0.86, 1.1, 1.1, 1.38, 0.06, 0.045], [1.12, 1.4, 1.34, 1.02, 0.05, 0.12], [1.34, 1.02, 1.18, 0.6, 0.12, 0.13], [1.18, 0.6, 1.38, 0.2, 0.12, 0.04], [0.8, 0.6, 1.12, 0.78, 0.09, 0.03]] as Limb[]).map(([a, b, c, d, r, q]): Limb => [s * a, b + 0.42, s * c, d + 0.42, r, q]);
  // the ground of the corner is modelled too, so that the figure has no cut edge; its rim follows the arch
  const f = mould(list, 0.24);
  p.add(once(`nymph${s}${low}`, (q) => {
    const n = 18;
    const r0 = 2.2;
    // rays from the rim of the arch to the frame of the corner
    const edge = (a: number): number => Math.min(2.62 / Math.max(0.01, Math.cos(a)), ((low ? L.beam - L.arch : L.cap - L.spring) - 0.02) / Math.max(0.01, Math.sin(a)));
    const k = 14;
    const at = (i: number, j: number): V3 => {
      const a = 0.12 + ((Math.PI / 2 - 0.12) * i) / n;
      const r = r0 + ((Math.max(edge(a), r0 + 0.01) - r0) * j) / k;
      const [u, v] = [Math.cos(a) * r, Math.sin(a) * r];
      return [s * u, v, j && j < k ? f(s * (u - 0.72), v - 0.92) : 0];
    };
    q.curve(() => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const [a, b, c, d] = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]; if (s > 0) q.quad(CARVED, a, b, c, d); else q.quad(CARVED, a, d, c, b); } });
  }), x - s * 0.72, y - 0.92, z);
}

/** white panel of the attic, 1.74 m high */
function seaPiece(p: Part, x: number, w: number, k: number) {
  const h = 1.74;
  const y = 23.84;
  p.add(once(`sea${k % 3}|${w.toFixed(2)}`, (q) => embossed(q, CHALK, w, h, Math.round(w * 9), 17, (() => {
    const waves = Array.from({ length: Math.round(w / 0.3) }, (_, i) => [-w / 2 + 0.15 + i * 0.3, 0.07, 0.13, 1]);
    const [a, b] = [w * 0.24, w * 0.28];
    return [
      mould([...seahorse(-a, 0.12, 1.32, -1), ...rider(-a * 0.7, 0.3, 1.32, -1), ...seahorse(b, 0.12, 1.3, 1), ...rider(b * 0.7, 0.28, 1.34, 1)], 0.2, [...waves, [0, 0.95, 0.34, 1]]),
      mould([...rider(0, 0.14, 1.5, 1), ...seahorse(-0.1, 0.05, 1.05, 1), ...rider(-w * 0.35, 0.2, 1.4, 1), ...seahorse(-w * 0.36, 0.04, 0.9, -1), ...rider(w * 0.33, 0.2, 1.4, -1), ...seahorse(w * 0.36, 0.04, 0.95, 1)], 0.2, [...waves, [-w * 0.18, 1.2, 0.28, 1], [w * 0.19, 1.15, 0.3, -1]]),
      mould([...seahorse(-w * 0.27, 0.1, 1.4, -1), ...rider(-w * 0.08, 0.18, 1.45, -1), ...seahorse(w * 0.16, 0.06, 1.1, -1), ...rider(w * 0.3, 0.2, 1.45, -1)], 0.2, [...waves, [w * 0.42, 0.9, 0.4, -1], [w * 0.05, 1.3, 0.24, 1]]),
    ][k % 3];
  })())), x, y - h / 2, 0.012, 0);
}

/** outer bay of red plaster between the columns and the corner, its middle at x */
export function bay(q: Part, x0: number, x1: number, x: number, o: { ground?: boolean; upper?: boolean } = {}) {
  const lower = [{ x, ...GROUND }, mezz(x, 8.12, 9.0)];
  const upper = [{ ...AEDICULE, x }, mezz(x, 17.6, 18.5)];
  red(q, x0, x1, L.sill, L.frieze, o.ground === false ? [] : lower);
  red(q, x0, x1, L.floor, L.cap, o.upper === false ? [] : upper);
  if (o.ground !== false) { groundWindow(q, x); mezzWindow(q, lower[1]); }
  if (o.upper !== false) { aedicule(q, x); mezzWindow(q, upper[1]); }
}

/** string between the storeys on the red parts, and the band under the windows of the main floor */
export function belt(p: Part, path: Pt2[]) {
  p.run(path, [[0.05, L.frieze - 0.02], [0.07, L.frieze + 0.24], [0.13, L.frieze + 0.3], [0.13, L.frieze + 0.5], [0.24, L.ledge], [0.5, L.ledge + 0.12], [0.52, L.ledge + 0.36], [0.58, L.floor - 0.12], [0.6, L.floor - 0.02], [0.14, L.floor + 0.03], [0.14, L.floor + 0.2], [0.09, L.floor + 0.24]], STONE);
}

/** glass of the arches: a great light over a row with two leaves */
function hall(p: Part, x: number, PALE: Mat) {
  const z = -0.95;
  const o: Win = { x, w: 3.3, lo: L.rail, hi: L.spring + 1.65, arch: true };
  p.pane(o, z, PALE, 1, 1, 0.1, GLASS);
  p.detail(0.08, () => {
    p.box(PALE, x - 1.65, x + 1.65, 15.6, 15.9, z, z + 0.14);
    p.box(PALE, x - 1.65, x + 1.65, 14.78, 14.88, z, z + 0.1);
    for (const s of [-1, 1]) {
      const up = L.spring + Math.sqrt(1.65 ** 2 - 0.95 ** 2);
      p.box(PALE, x + s * 0.95 - 0.035, x + s * 0.95 + 0.035, 15.9, up, z, z + 0.08);
      p.box(PALE, x + s * 0.95 - 0.045, x + s * 0.95 + 0.045, L.rail, 15.6, z, z + 0.1);
      p.box(PALE, x + s * 0.88 - 0.035, x + s * 0.88 + 0.035, L.rail + 0.1, 14.78, z, z + 0.12);
      p.box('#a8adab', x + s * 0.08 - 0.012, x + s * 0.08 + 0.012, 13.3, 13.55, z + 0.1, z + 0.16);
    }
    p.box(PALE, x - 0.06, x + 0.06, L.rail, 14.78, z, z + 0.12);
  });
}

/** frieze of triglyphs and small sea creatures under the balcony */
function triglyphs(p: Part, x0: number, x1: number, z: number) {
  const n = Math.round((x1 - x0) / 1.34);
  const s = (x1 - x0) / n;
  const [y0, y1] = [L.frieze, L.ledge];
  for (let i = 0; i <= n; i++) {
    const x = Math.min(x1 - 0.26, Math.max(x0 + 0.26, x0 + i * s));
    p.add(once('tri', (q) => {
      q.box(STONE, -0.27, 0.27, y1 - 0.09, y1, 0, 0.09);
      for (const e of [-1, 0, 1]) q.prism(STONE, [[e * 0.18 - 0.075, y0], [e * 0.18 + 0.075, y0], [e * 0.18 + 0.075, y1 - 0.09], [e * 0.18 - 0.075, y1 - 0.09]], 0, 0.08);
      q.box(STONE, -0.27, 0.27, y0 - 0.13, y0 - 0.08, 0.05, 0.12);
      for (let k = 0; k < 6; k++) q.box(STONE, -0.25 + k * 0.086, -0.19 + k * 0.086, y0 - 0.2, y0 - 0.13, 0.05, 0.11);
    }), x, 0, z);
    if (i === n) break;
    p.add(carving(`metope${i % 2}`, CARVED, 0.74, 0.66, 11, 9, () => mould((i % 2 ? seahorse : rider)(i % 2 ? 0.08 : 0, 0.02, 0.62, i % 2 ? 1 : -1).concat(i % 2 ? [] : seahorse(0.02, 0, 0.42, 1)), 0.09, [[0.2, 0.16, 0.14, 1]])), x0 + (i + 0.5) * s, (y0 + y1) / 2, z + 0.004);
  }
}

/** pier of the arcade with its two imposts */
function pier(p: Part, a: number, b: number, lo: number, spring: number, z0: number) {
  for (const [y, h, d] of [[-0.42, 0.06, 0.05], [-0.34, 0.2, 0.03], [-0.13, 0.08, 0.1], [-0.05, 0.05, 0.15]]) p.box(STONE, a - d, b + d, spring + y, spring + y + h, z0 - d, F + d, false);
  p.box(STONE, a - 0.05, b + 0.05, lo, lo + 0.3, z0, F + 0.06);
}

/** fluted column with a plain round capital */
function doric(p: Part, x: number, z: number, y0: number, y1: number, r: number) {
  p.add(once('doric', (q) => {
    q.box(STONE, -r * 1.4, r * 1.4, y0, y0 + r * 0.3, -r * 1.4, r * 1.4, true);
    q.lathe(STONE, [[r * 1.36, y0 + r * 0.3], [r * 1.4, y0 + r * 0.45], [r * 1.36, y0 + r * 0.62], [r * 1.14, y0 + r * 0.74], [r * 1.18, y0 + r * 0.92], [r * 1.02, y0 + r * 1.05]], 0, 0, 18);
    const n = 20;
    const rows: Pt2[] = [[r * 1.0, y0 + r * 1.05], [r * 0.98, y0 + (y1 - y0) * 0.4], [r * 0.84, y1 - r * 1.25]];
    const at = (i: number, [a, y]: Pt2): V3 => { const t = (Math.PI * i) / n; const k = a * (i % 2 ? 0.93 : 1); return [Math.sin(t) * k, y, Math.cos(t) * k]; };
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2 * n; i++) q.quad(SHAFT, at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1]), i % 2 ? 0.97 : 1.02);
    q.lathe(STONE, [[r * 0.86, y1 - r * 1.25], [r * 0.93, y1 - r * 1.2], [r * 0.93, y1 - r * 1.1], [r * 0.86, y1 - r * 1.05], [r * 0.86, y1 - r * 0.72], [r * 0.96, y1 - r * 0.66], [r * 1.2, y1 - r * 0.42], [r * 1.26, y1 - r * 0.28]], 0, 0, 20);
    q.box(STONE, -r * 1.34, r * 1.34, y1 - r * 0.28, y1, -r * 1.34, r * 1.34, true);
  }), x, 0, z);
}

/** rows of columns with the walls behind them and the beams over them */
export function arcade(p: Part, free = true) {
  const w = 1.7;
  // outer face of the beams: over columns that stand free, or close to the wall over pilasters
  const D = free ? 1.42 : 0.5;
  const [l, r] = [-14.15, 14.15];
  // ---- ground floor
  const low = ARCHES.map((x): Win => ({ x, w: 2 * w, lo: L.plinth, hi: L.arch + w, arch: true }));
  p.wall(STONE, l, r, L.plinth, L.beam, low, F, 0.1);
  for (const x of ARCHES) {
    tunnel(p, STONE, x, w, L.plinth, L.arch, -0.7, F);
    p.arc(STONE, x, L.arch, w, w + 0.36, F, F + 0.08);
    p.arc(STONE, x, L.arch, w + 0.36, w + 0.46, F, F + 0.14);
    p.add(once('keystone', (q) => q.prism(STONE, [[-0.17, 0], [0.17, 0], [0.24, 0.78], [-0.24, 0.78]], 0, 0.3)), x, L.arch + w - 0.02, F);
  }
  const edges = [l + 0.02, ...ARCHES.flatMap((x) => [x - w, x + w]), r - 0.02];
  for (let i = 0; i < edges.length; i += 2) pier(p, edges[i], edges[i + 1], L.plinth, L.arch, -0.7);
  // porch behind the arches
  if (free) {
    p.volume([[l, F - 0.05], [l, -DEEP], [r, -DEEP], [r, F - 0.05]], L.plinth - 0.1, L.plinth, '#b9ae9b', null);
    // inner side of the piers
    p.on([r, -0.7], [l, -0.7], (q, len) => q.wall(STONE, 0, len, L.plinth, L.beam, low.map((o) => ({ ...o, x: o.x + len / 2 })), 0, 0.001));
    const back = ARCHES.map((x): Win => ({ x, w: 1.75, lo: L.plinth, hi: 5.6 }));
    p.wall('#8e4a35', l, r, L.plinth, 9, back, -DEEP, 0.25);
    for (const o of back) {
      p.surround(STONE, o, -DEEP, 0.3, 0.12, 0);
      p.hood(STONE, o.x, 1.3, 5.95, -DEEP, 0, 0.34);
      door(p, o.x, 1.75, L.plinth, 5.6, -DEEP - 0.2, { m: '#5b3320', rows: 3, glass: 2, light: 0.9 });
      // lamp under the vault
      p.limb(IRON, [o.x, 9, -1.7], [o.x, 6.95, -1.7], 0.02, 0.02, 4);
      p.lathe('glow#f1e6cf', [[0, 6.5], [0.2, 6.56], [0.26, 6.72], [0.2, 6.88], [0.06, 6.95]], o.x, -1.7, 8);
    }
    for (const x of [l, r]) p.quad('#8e4a35', ...((x < 0 ? [[x, L.plinth, -0.7], [x, L.plinth, -DEEP], [x, 9, -DEEP], [x, 9, -0.7]] : [[x, L.plinth, -DEEP], [x, L.plinth, -0.7], [x, 9, -0.7], [x, 9, -DEEP]]) as [V3, V3, V3, V3]), 0.9);
    p.quad(STONE, [l, 9, -DEEP], [r, 9, -DEEP], [r, 9, -0.7], [l, 9, -0.7], 0.9);
  }
  if (!free) glazedArches(p, l, r);
  for (const x of COLUMNS) {
    if (!free) { flatOrder(p, x, L.plinth, L.beam, false); continue; }
    p.box(STONE, x - 0.74, x + 0.74, 0.2, 0.62, F, 1.72);
    p.box(STONE, x - 0.68, x + 0.68, 0.62, 2.12, F, 1.62);
    p.run([[x - 0.68, F], [x - 0.68, 1.62], [x + 0.68, 1.62], [x + 0.68, F]], [[0, 2.12], [0.05, 2.18], [0.08, 2.26], [0.08, 2.34], [0, 2.38], [-0.4, 2.38]], STONE);
    doric(p, x, C, 2.38, L.beam, 0.46);
    // strip on the pier behind the column
    p.box(STONE, x - 0.42, x + 0.42, L.plinth, L.beam - 0.02, F, F + 0.09);
  }
  const beam: Pt2[] = [[l, -0.4], [l, D], [r, D], [r, -0.4]];
  crownless(p, beam);
  p.quad(STONE, [l, L.beam, F], [r, L.beam, F], [r, L.beam, D], [l, L.beam, D], 0.72);
  triglyphs(p, l, r, D + 0.03);
  if (free) for (const s of [-1, 1]) p.on(s < 0 ? [l, 0] : [r, 1.4], s < 0 ? [l, 1.4] : [r, 0], (q, len) => triglyphs(q, 0, len, 0.03));
  p.volume([[l, F - 0.6], [l, D], [r, D], [r, F - 0.6]], L.floor - 0.1, L.floor, '#bdb4a4', null);

  // ---- main floor
  const k = 1.77;
  const high = ARCHES.map((x): Win => ({ x, w: 2 * k, lo: L.rail - 0.4, hi: L.spring + k, arch: true }));
  p.wall(STONE, l, r, L.floor, L.cap + 0.1, high, F, 0.1);
  for (const x of ARCHES) {
    tunnel(p, STONE, x, k, L.rail - 0.4, L.spring, -0.8, F);
    p.quad(STONE, [x - k, L.rail - 0.4, F], [x + k, L.rail - 0.4, F], [x + k, L.rail - 0.4, -1], [x - k, L.rail - 0.4, -1]);
    // inner order that carries the glass
    p.arc(STONE, x, L.spring, 1.63, k, -1, -0.74, 0, Math.PI, 14);
    for (const s of [-1, 1]) p.box(STONE, x + s * 1.7 - 0.07, x + s * 1.7 + 0.07, L.rail - 0.4, L.spring, -1, -0.74);
    p.box(STONE, x - k, x + k, L.rail - 0.4, L.rail, -1, -0.82);
    p.arc(STONE, x, L.spring, k, k + 0.3, F, F + 0.08, 0, Math.PI, 14);
    p.arc(STONE, x, L.spring, k + 0.3, k + 0.46, F, F + 0.15, 0, Math.PI, 14);
    mask(p, CARVED, x, L.spring + k - 0.06, F + 0.1, 0.72, true);
    for (const s of [-1, 1]) nymph(p, x + s * 0.72, L.spring + 0.92, F + 0.004, s);
    // studs in the soffit
    p.detail(0.1, () => { for (let i = 1; i < 6; i++) { const a = (Math.PI * i) / 6; const [c, n] = [Math.cos(a), Math.sin(a)]; const at = (u: number, v: number): V3 => [x + c * (k - 0.02) - n * u, L.spring + n * (k - 0.02) + c * u, -0.35 + v]; p.quad(CARVED, at(-0.1, 0), at(0, 0.1), at(0.1, 0), at(0, -0.1), 0.95); } });
    hall(p, x, free ? PALE : WOOD);
  }
  const up = [l + 0.02, ...ARCHES.flatMap((x) => [x - k, x + k]), r - 0.02];
  for (let i = 0; i < up.length; i += 2) pier(p, up[i], up[i + 1], L.floor, L.spring, -0.8);
  for (const x of COLUMNS) {
    if (!free) { flatOrder(p, x, L.floor, L.cap, true); continue; }
    p.box(STONE, x - 0.62, x + 0.62, L.floor, L.rail - 0.14, F, 1.5);
    p.box(STONE, x - 0.68, x + 0.68, L.rail - 0.14, L.rail, F, 1.56);
    column(p, x, C, L.rail, L.cap, 0.385, { shaft: SHAFT, cap: CARVED, plinth: true });
    p.box(STONE, x - 0.36, x + 0.36, L.floor, L.cap - 0.02, F, F + 0.08);
  }
  const posts = [l - 0.1, ...COLUMNS, r + 0.1];
  for (let i = 1; i + 2 < posts.length; i++) p.balustrade(STONE, posts[i] + 0.62, posts[i + 1] - 0.62, L.floor, L.rail - L.floor, free ? 1.2 : 0.4, 0.3, 0.22);
}

/** pilaster of the rear front: plain below, with a carved capital and a pedestal in the balustrade above */
function flatOrder(p: Part, x: number, y0: number, y1: number, upper: boolean) {
  const foot = upper ? L.rail : y0 + 0.5;
  p.add(once(`flat${upper}`, (q) => {
    const w = upper ? 0.4 : 0.46;
    q.box(STONE, -w - 0.22, w + 0.22, y0 - (upper ? 0 : 0.2), foot, F, upper ? 0.56 : 0.5);
    for (const [y, h, d] of [[0, 0.12, 0.13], [0.12, 0.1, 0.16], [0.22, 0.08, 0.08], [0.3, 0.06, 0.05]]) q.box(STONE, -w - d, w + d, foot + y, foot + y + h, F, 0.36 + d);
    q.box(SHAFT, -w, w, foot + 0.36, y1 - (upper ? 1.0 : 0.5), F, 0.36);
    for (let i = -2; i < 3; i++) q.flat('#c4beb2', i * w * 0.36 - 0.03, i * w * 0.36 + 0.03, foot + 0.6, y1 - (upper ? 1.2 : 0.75), 0.364);
    if (!upper) for (const [y, h, d] of [[-0.5, 0.06, 0.05], [-0.34, 0.08, 0.06], [-0.26, 0.1, 0.12], [-0.16, 0.16, 0.18]]) q.box(STONE, -w - d, w + d, y1 + y, y1 + y + h, F, 0.36 + d);
    else {
      q.box(CARVED, -w + 0.02, w - 0.02, y1 - 1.0, y1 - 0.12, F, 0.34);
      q.box(STONE, -w - 0.18, w + 0.18, y1 - 0.12, y1, F, 0.56);
      for (const e of [-1, 0, 1]) scroll(q, CARVED, e * 0.29, y1 - 1.0, y1 - 0.5, 0.34, 0.12, 0.2);
      for (const e of [-1, 1]) { scroll(q, CARVED, e * 0.15, y1 - 0.72, y1 - 0.3, 0.34, 0.16, 0.2); q.arc(CARVED, e * 0.42, y1 - 0.24, 0, 0.13, 0.2, 0.52, 0, Math.PI * 2, 8); }
      q.ball(CARVED, [0, y1 - 0.12, 0.52], 0.1, 5);
    }
  }), x, 0, 0);
}

/** the five arches on the Börseplatz: carved corners, and doors of brown wood deep inside them */
function glazedArches(p: Part, l: number, r: number) {
  const z = -0.66;
  p.flat(RED, l, r, L.plinth, L.beam, -2.2);
  for (const x of ARCHES) {
    p.box('#b9ae9b', x - 1.75, x + 1.75, L.plinth - 0.2, L.plinth, z - 0.1, F, true);
    p.pane({ x, w: 3.4, lo: 5.2, hi: L.arch + 1.7, arch: true }, z, WOOD, 4, 1, 0.09, GLASS);
    // fan of bars
    p.detail(0.05, () => { for (let i = 1; i < 6; i++) { const a = (Math.PI * i) / 6; p.limb(WOOD, [x + Math.cos(a) * 0.6, L.arch + Math.sin(a) * 0.6, z + 0.03], [x + Math.cos(a) * 1.62, L.arch + Math.sin(a) * 1.62, z + 0.03], 0.02, 0.02, 4); } p.arc(WOOD, x, L.arch, 0.56, 0.62, z, z + 0.05, 0, Math.PI, 10); });
    // gable over the two leaves, side lights
    p.box(WOOD, x - 1.7, x + 1.7, 5.02, 5.2, z, z + 0.14);
    p.hood(WOOD, x, 0.95, 5.0, z, 1, 0.24, 0.36);
    door(p, x, 1.7, L.plinth, 5.02, z, { m: WOOD, rows: 3, glass: 2 });
    for (const s of [-1, 1]) { p.pane({ x: x + s * 1.28, w: 0.84, lo: 2.7, hi: 5.02 }, z, WOOD, 1, 3, 0.09, GLASS); p.box(WOOD, x + s * 1.28 - 0.42, x + s * 1.28 + 0.42, L.plinth, 2.7, z, z + 0.06); p.box(WOOD, x + s * 0.86 - 0.06, x + s * 0.86 + 0.06, L.plinth, 5.02, z, z + 0.12); }
    for (const s of [-1, 1]) nymph(p, x + s * 0.72, L.arch + 0.92, F + 0.004, s, true);
  }
}

/** beam, frieze and cornice of the ground floor's order */
function crownless(p: Part, path: Pt2[]) {
  p.run(path, [[0, L.beam], [0, L.beam + 0.28], [0.04, L.beam + 0.3], [0.04, L.frieze - 0.08], [0.09, L.frieze - 0.06], [0.09, L.frieze], [0, L.frieze + 0.01], [0, L.ledge], [0.12, L.ledge + 0.05], [0.14, L.ledge + 0.16], [0.5, L.ledge + 0.18], [0.5, L.ledge + 0.42], [0.56, L.ledge + 0.5], [0.56, L.floor - 0.03], [0, L.floor]], STONE);
  p.on([path[1][0], path[1][1]], [path[2][0], path[2][1]], (q, l) => q.dentils(STONE, 0.1, l - 0.1, L.ledge + 0.06, L.ledge + 0.17, 0.1, 0.42, 0.45, 0.3));
}

/** white upper storey with sunk panels of sea creatures between flat strips at `strips` */
function panels(q: Part, l: number, strips: number[]) {
  const [y0, y1] = [L.roof - 0.1, L.attic];
  q.flat(MARBLE, 0, l, y0, y1, 0);
  q.run([[0, 0], [l, 0]], [[0.16, y0], [0.16, L.base - 0.16], [0.12, L.base - 0.1], [0.05, L.base]], MARBLE);
  for (const x of strips) {
    q.box(MARBLE, x - 0.45, x + 0.45, L.base, y1, 0, 0.14);
    q.box(MARBLE, x - 0.5, x + 0.5, y1 - 0.2, y1, 0, 0.2);
  }
  for (let i = 0; i + 1 < strips.length; i++) {
    const [a, b] = [strips[i] + 0.55, strips[i + 1] - 0.55];
    q.box(MARBLE, a, b, 24.86, 24.94, 0, 0.05);
    for (const [u, v, c, d] of [[a, b, 24.72, 24.84], [a, b, 22.84, 22.96], [a, a + 0.12, 22.96, 24.72], [b - 0.12, b, 22.96, 24.72]]) q.box(MARBLE, u, v, c, d, 0, 0.07);
    seaPiece(q, (a + b) / 2, b - a - 0.26, i);
  }
}

/** attic round the block and the pedestals of the statues in front of it */
function attic(p: Part, depth: number, back: boolean) {
  const e = HALF + 0.06;
  p.on([-e, -0.08], [e, -0.08], (q, l) => panels(q, l, [0.5, ...COLUMNS.map((x) => x + e), l - 0.5]));
  const flank = (l: number) => [0.5, ...Array.from({ length: 5 }, (_, i) => 5.2 + (i * (l - 5.7)) / 4)];
  p.on([e, -0.08], [e, -depth], (q, l) => panels(q, l, flank(l)));
  p.on([-e, -depth], [-e, -0.08], (q, l) => panels(q, l, flank(l).map((x) => l - x).reverse()));
  if (back) p.on([e, -depth], [-e, -depth], (q, l) => panels(q, l, Array.from({ length: 9 }, (_, i) => 0.5 + (i * (l - 1)) / 8)));
  else for (const s of [-1, 1]) p.on([s < 0 ? -13.9 : e, -depth], [s < 0 ? -e : 13.9, -depth], (q, l) => panels(q, l, [0.5, l - 0.5]));
  if (!back) for (const x of COLUMNS) {
    p.box('#c9b795', x - 0.56, x + 0.56, L.roof - 0.06, L.roof + 0.92, 0.55, 1.6, true);
    p.box('#c9b795', x - 0.62, x + 0.62, L.roof - 0.06, L.roof + 0.16, 0.5, 1.66, true);
    p.box('#c9b795', x - 0.62, x + 0.62, L.roof + 0.92, 22.9, 0.5, 1.66, true);
  }
}

/** base of the sea god's team in the middle of the balustrade */
export function podium(p: Part) {
  const z: Pt2 = [-1.7, 0.02];
  p.box(MARBLE, -2.25, 2.25, L.coping, L.top - 0.06, ...z, true);
  p.box(MARBLE, -2.3, 2.3, L.top - 0.1, L.top + 0.06, z[0] - 0.05, z[1] + 0.06, true);
  p.box(MARBLE, -2.24, 2.24, L.top + 0.06, L.top + 0.26, z[0], z[1], true);
  p.box(MARBLE, -2.05, 2.05, L.top + 0.26, L.top + 0.44, z[0] + 0.1, z[1] - 0.05, true);
  p.box(MARBLE, -1.95, 1.95, L.top + 0.44, L.top + 0.92, z[0] + 0.15, z[1] - 0.1, true);
  p.box(MARBLE, -2.0, 2.0, L.top + 0.82, L.top + 0.95, z[0] + 0.1, z[1] - 0.05, true);
}

/** outline of the front with the breaks over the columns; the block runs back to z = -depth */
export function broken(depth: number): Pt2[] {
  const path: Pt2[] = [[-HALF, -depth], [-HALF, 0], [-14.15, 0], [-14.15, F]];
  for (const x of COLUMNS) path.push([x - 0.42, F], [x - 0.42, 1.36], [x + 0.42, 1.36], [x + 0.42, F]);
  path.push([14.15, F], [14.15, 0], [HALF, 0], [HALF, -depth]);
  return path;
}

/** a whole middle block, z = 0 is its red front; `back` closes it towards the court */
export function middle(depth: number, back: boolean): Part {
  const p = new Part();
  const rim = back ? [[-HALF, -depth], [-HALF, 0], [-14.15, 0], [-14.15, 0.5], [14.15, 0.5], [14.15, 0], [HALF, 0], [HALF, -depth]] as Pt2[] : broken(depth);
  arcade(p, !back);
  const side = SIDE - 14.15;
  // the links beside the rear block lie a little further back
  const wing = back ? 5.6 : 5.3;
  for (const s of [-1, 1] as const) {
    const [a, b] = s < 0 ? [-HALF, -14.15] : [14.15, HALF];
    const x = s < 0 ? side : HALF - 14.15 - side;
    p.on([a, 0], [b, 0], (q, l) => { bay(q, 0, l, x); foot(q, 0, l, [x], 0, s < 0 ? [1, 0] : [0, 1]); });
    // flank: one more bay before the lower link begins
    p.on(s < 0 ? [-HALF, -wing] : [HALF, 0], s < 0 ? [-HALF, 0] : [HALF, -wing], (q, l) => {
      const c = s < 0 ? l - 3.1 : 3.1;
      const o = mezz(c, 7.9, 9.5);
      red(q, 0, l, L.sill, L.frieze, [o]);
      mezzWindow(q, o);
      red(q, 0, l, L.floor, L.cap, [{ ...AEDICULE, x: c }, mezz(c, 17.6, 18.5)]);
      aedicule(q, c);
      mezzWindow(q, mezz(c, 17.6, 18.5));
      foot(q, 0, l, [], 0, s < 0 ? [0, 1] : [1, 0]);
      for (const [u, v] of [[L.sill, L.frieze], [L.floor + 0.24, L.cap]]) quoins(q, s < 0 ? l : 0, s < 0 ? -1 : 1, u, v);
    });
    p.on(s < 0 ? [-HALF, -depth] : [HALF, -wing], s < 0 ? [-HALF, -wing] : [HALF, -depth], (q, l) => q.flat(RED, 0, l, 15, L.cap, 0));
    quoins(p, s * HALF, s < 0 ? 1 : -1, L.sill, L.frieze);
    quoins(p, s * HALF, s < 0 ? 1 : -1, L.floor + 0.24, L.cap);
    // end of the porch towards the red wall
    p.box(STONE, s * 14.13 - 0.03, s * 14.13 + 0.03, L.foot, L.cap + 0.1, -0.3, 0.12);
    belt(p, s < 0 ? [[-HALF, -wing], [-HALF, 0], [-14.15, 0]] : [[14.15, 0], [HALF, 0], [HALF, -wing]]);
  }
  p.on([HALF, -depth], [-HALF, -depth], (q, l) => red(q, 0, l, 15, L.cap));
  crown(p, back ? [...rim, [-HALF, -depth]] : rim, { y0: L.cap, frieze: 20.14, dentil: L.dentil, top: L.roof, out: 1.1, brackets: 0.72, step: 0.21 }, STONE);
  // upper face of the cornice, up to the attic
  p.volume([...offset(rim.slice(1, -1), 0.6, false), [HALF + 0.6, -0.3], [-HALF - 0.6, -0.3]], L.roof - 0.08, L.roof - 0.07, '#7e8481', null);
  attic(p, depth, back);
  podium(p);
  const e = HALF + 0.06;
  const z = -0.1;
  parapet(p, [[-e, z], [-2.3, z]], L.coping, L.top, 5.35, 0.45);
  parapet(p, [[2.3, z], [e, z]], L.coping, L.top, 5.35, 0.45);
  parapet(p, [[e, z], [e, -depth]], L.coping, L.top, 4.6, 0.45);
  parapet(p, [[-e, -depth], [-e, z]], L.coping, L.top, 4.6, 0.45);
  if (back) parapet(p, [[e, -depth], [-e, -depth]], L.coping, L.top, 5.2, 0.45);
  else { parapet(p, [[e, -depth], [14, -depth]], L.coping, L.top, 6); parapet(p, [[-14, -depth], [-e, -depth]], L.coping, L.top, 6); }
  p.run([[-e, -depth], [-e, z], [e, z], [e, -depth]], [[0, L.attic - 0.06], [0.08, L.attic], [0.18, L.attic + 0.08], [0.2, L.attic + 0.18], [0.06, L.coping], [-0.5, L.coping + 0.01]], MARBLE, back);
  return p;
}
