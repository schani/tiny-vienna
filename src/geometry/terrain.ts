import { maybeGunzip, need } from '../need';
import { breath, due } from '../render/breath';
import { free } from '../render/free';
import * as THREE from 'three';
import type { BuildingRecord, Pt2 } from '../types';
import type { Footprints } from './footprints';
import { seen } from './landmarks/hohe-bruecke/level';
import { supple } from '../render/crooked';
import { PALMENHAUS_ID, TOP, terraceLevel } from './terrace';

/**
 * Relief of the city. Everything is modelled on a level street at y 0.2; this module lifts it onto the ground model
 * (public/data/terrain.bin, scripts/build_terrain.py), a surface of flat triangles over an 8 m grid:
 *  - ground layers are cut along the grid triangles, so that all of them follow the same facets,
 *  - furniture, trees and vehicles rise by the height at their foot,
 *  - a building rises as one by its base; only its foot follows the pavement.
 */
let x0 = 0;
let z0 = 0;
let step = 1;
let nx = 0;
let nz = 0;
let heights: Float32Array | null = null;

/** Hills and hollows are drawn this many times as high; 1: as surveyed, which is what someone on foot expects of doors and sills. */
const RELIEF = 1;
/** grid steps over which the ground is averaged to tell a hill from a wall */
const HILL = 4;
/** what that adds */
let swell: Float32Array = new Float32Array(0);

/** running mean along one axis of the grid: `n` points `by` apart in each of the rows `next` apart */
function mean(from: Float32Array, n: number, by: number, next: number): Float32Array {
  const to = new Float32Array(from.length);
  for (let row = 0; row * n < from.length; row++)
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let k = -HILL; k <= HILL; k++) sum += from[row * next + Math.max(0, Math.min(n - 1, i + k)) * by];
      to[row * next + i * by] = sum / (2 * HILL + 1);
    }
  return to;
}

export async function loadTerrain(): Promise<void> {
  const buf = await need('./data/terrain.bin', (r) => r.arrayBuffer().then(maybeGunzip));
  [x0, z0, step, nx, nz] = new Float32Array(buf, 0, 6);
  heights = Float32Array.from(new Int16Array(buf, 24), (mm) => mm / 1000);
  swell = heights;
  for (let pass = 0; pass < 3; pass++) swell = mean(mean(swell, nx, 1, nx), nz, nx, 1);
  swell = swell.map((h) => h * (RELIEF - 1));
  heights = heights.map((h, k) => h + swell[k]);
}

/** outline drawn round the points like a rubber band */
function band(points: Pt2[]): Pt2[] {
  const sorted = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const half = (from: Pt2[]) => {
    const line: Pt2[] = [];
    for (const p of from) {
      for (let a = line[line.length - 2], b = line[line.length - 1]; a && (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0; a = line[line.length - 2], b = line[line.length - 1]) line.pop();
      line.push(p);
    }
    return line.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

/** metres from a point to a convex outline, 0 inside */
function outside(x: number, z: number, p: Pt2[]): number {
  let [best, within] = [Infinity, true];
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [dx, dz] = [p[i][0] - p[j][0], p[i][1] - p[j][1]];
    if (dx * (z - p[j][1]) - dz * (x - p[j][0]) < 0) within = false;
    const t = Math.max(0, Math.min(1, ((x - p[j][0]) * dx + (z - p[j][1]) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - p[j][0] - dx * t, z - p[j][1] - dz * t));
  }
  return within ? 0 : best;
}

/** heights of bases over the datum that landmarks bring with them, by record */
const brought = new Map<string, number>();
/** the same by landmark: how far a model that stands on level ground rises as one piece */
let lifts: Record<string, number> = {};
export const landmarkLift = (key: string): number | undefined => lifts[key];
export interface Grounded { key: string; records: BuildingRecord[]; base?: number; cuts?: Pt2[][]; yard?: Pt2[] }
/** the exaggerated hills start again over this distance from a landmark */
const RUN_OUT = 80;
/** two landmarks rise differently by this much for each metre between them, less those next to the walls */
const BETWEEN = 0.12;
const LEVEL = 8;
/** up to here the ground is all a landmark's own; from there to the next one it changes evenly */
const OWN = 4;

/** points of the grid less than `reach` from a convex outline, and how far they are */
function around(line: Pt2[], reach: number, found: (k: number, far: number) => void): void {
  const [xs, zs] = [line.map((p) => p[0]), line.map((p) => p[1])];
  const [i0, i1] = [Math.max(0, Math.floor((Math.min(...xs) - reach - x0) / step)), Math.min(nx - 1, Math.ceil((Math.max(...xs) + reach - x0) / step))];
  const [j0, j1] = [Math.max(0, Math.floor((Math.min(...zs) - reach - z0) / step)), Math.min(nz - 1, Math.ceil((Math.max(...zs) + reach - z0) / step))];
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const far = outside(x0 + i * step, z0 + j * step, line);
      if (far < reach || far === 0) found(j * nx + i, far);
    }
}

/** how far the ground within each outline rises as a whole: the mean over it, evened out where the street to the next one is too short for the difference */
function riseOf(lines: Pt2[][]): number[] {
  const size: number[] = [];
  const rises = lines.map((l, i) => {
    if (!l.length) return 0;
    let sum = 0;
    size[i] = 0;
    around(l, 0, (k) => { sum += swell[k]; size[i]++; });
    return size[i] ? sum / size[i] : sample(swell, l[0][0], l[0][1]);
  });
  const boxes = lines.map((l) => [Math.min(...l.map((p) => p[0])), Math.max(...l.map((p) => p[0])), Math.min(...l.map((p) => p[1])), Math.max(...l.map((p) => p[1]))]);
  const pairs: Array<[i: number, j: number, most: number]> = [];
  lines.forEach((l, i) => {
    for (let j = 0; j < i && l.length; j++) {
      const [a, b] = [boxes[i], boxes[j]];
      if (!lines[j].length || a[0] > b[1] + RUN_OUT || b[0] > a[1] + RUN_OUT || a[2] > b[3] + RUN_OUT || b[2] > a[3] + RUN_OUT) continue;
      const gap = Math.min(...l.map(([x, z]) => outside(x, z, lines[j])), ...lines[j].map(([x, z]) => outside(x, z, l)));
      if (gap < RUN_OUT) pairs.push([i, j, Math.max(0, gap - LEVEL) * BETWEEN]);
    }
  });
  for (let pass = 0; pass < 200; pass++)
    for (const [i, j, most] of pairs) {
      const d = rises[i] - rises[j], over = Math.abs(d) - most;
      if (over <= 0) continue;
      const [a, b] = [Math.max(1, size[i]), Math.max(1, size[j])], by = Math.sign(d) * over;
      rises[i] -= (by * b) / (a + b);
      rises[j] += (by * a) / (a + b);
    }
  return rises;
}

/**
 * Large landmarks are modelled on the true ground, with their ramps, stairs and terraces. Under and around each of them the hills
 * therefore keep their true slope and only rise as a whole, those close to each other by nearly the same. `base`: surveyed height of the model's datum; `cuts`: ground that such a model
 * brings itself; `yard`: outline of the ramps and stairs in front of it, which
 * the survey took for ground: that is level with the datum there at most.
 */
export function trueGroundUnder(places: Grounded[]): void {
  if (!heights) return;
  const caps: Array<[line: Pt2[], most: number]> = [];
  const pull = new Float32Array(heights.length), weight = new Float32Array(heights.length), most = new Float32Array(heights.length);
  const lines = places.map(({ records, base, cuts, yard = [] }) => band([...yard, ...records.flatMap((b) => b.outer), ...(base === undefined ? [] : cuts?.flat() ?? [])]));
  const rises = riseOf(lines);
  for (const [n, { key, records, base, yard = [] }] of places.entries()) {
    const line = lines[n], rise = rises[n];
    if (!line.length) continue;
    around(line, RUN_OUT, (k, far) => {
      const w = 1 - THREE.MathUtils.smoothstep(far, step * 1.5, RUN_OUT), own = w / (Math.max(0, far - OWN) + 0.3);
      pull[k] += own * rise;
      weight[k] += own;
      most[k] = Math.max(most[k], w);
    });
    if (base === undefined) continue;
    lifts[key] = base + rise;
    if (yard.length) caps.push([band(yard), base + rise]);
    for (const b of records) brought.set(b.id, base + rise);
  }
  heights = heights.map((h, k) => h + (weight[k] ? (pull[k] / weight[k] - swell[k]) * most[k] : 0));
  for (const [line, most] of caps) {
    const xs = line.map((p) => p[0]), zs = line.map((p) => p[1]);
    cellsIn(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), (k) => {
      if (heights![k] > most && outside(x0 + (k % nx) * step, z0 + Math.floor(k / nx) * step, line) === 0) heights![k] = most;
    });
  }
}

/** the cells of the grid in a box, and those next to it */
function cellsIn(ax: number, az: number, bx: number, bz: number, found: (k: number) => void): void {
  const i0 = Math.max(0, Math.floor((ax - x0) / step)), i1 = Math.min(nx - 1, Math.ceil((bx - x0) / step)), j1 = Math.min(nz - 1, Math.ceil((bz - z0) / step));
  for (let j = Math.max(0, Math.floor((az - z0) / step)); j <= j1; j++) for (let i = i0; i <= i1; i++) found(j * nx + i);
}

/** Levels the ground under wide bases, `r` metres to each side of (x, z), and lets it run out into the slope around. */
export function levelUnder(spots: Array<{ x: number; z: number; r: number }>): void {
  if (!heights) return;
  const nearest = new Float32Array(heights.length);
  const levelled = heights.slice();
  for (const { x, z, r } of spots) {
    const here = groundHeight(x, z), reach = r + step * (Math.SQRT2 + 2.5);
    cellsIn(x - reach, z - reach, x + reach, z + reach, (k) => {
      const far = Math.hypot(x0 + (k % nx) * step - x, z0 + Math.floor(k / nx) * step - z) - r - step * Math.SQRT2;
      const w = 1 - THREE.MathUtils.smoothstep(far, 0, 2.5 * step);
      if (w <= nearest[k]) return;
      nearest[k] = w;
      levelled[k] = heights![k] + (here - heights![k]) * w;
    });
  }
  heights = levelled;
}

export interface Relief { grid: number[]; heights: Float32Array | null; bases: Float32Array; lows: Float32Array; terrace: number; lifts: Record<string, number> }
/** the ground and the foundations, to hand on to a worker */
export const getRelief = (): Relief => ({ grid: [x0, z0, step, nx, nz], heights, bases, lows, terrace, lifts });
export function setRelief(r: Relief): void {
  [x0, z0, step, nx, nz] = r.grid;
  ({ heights, bases, lows, terrace, lifts } = r);
}

/** Height of the ground over the datum: the level street at y 0.2 lies at 0.2 + groundHeight. */
export const groundHeight = (x: number, z: number): number => (heights ? seen(x, z) ?? sample(heights, x, z) : 0);
/** the same from the grid alone, which knows no bridge over a street */
export const slopeHeight = (x: number, z: number): number => (heights ? sample(heights, x, z) : 0);

function sample(heights: Float32Array, x: number, z: number): number {
  let u = (x - x0) / step;
  let v = (z - z0) / step;
  u = u > 0 ? (u < nx - 1.001 ? u : nx - 1.001) : 0;
  v = v > 0 ? (v < nz - 1.001 ? v : nz - 1.001) : 0;
  const i = u | 0;
  const j = v | 0;
  const a = u - i;
  const b = v - j;
  const k = j * nx + i;
  const h0 = heights[k];
  const h1 = heights[k + nx + 1];
  return a >= b ? h0 * (1 - a) + heights[k + 1] * (a - b) + h1 * b : h0 * (1 - b) + heights[k + nx] * (b - a) + h1 * a;
}

// =============================================================================
// BUILDINGS
// =============================================================================

/** at and below this height a building meets the ground */
export const FOOT = 0.35;
/** the ground floor of ordinary houses takes up the slope of the street between its foot and here */
const FLOOR_TOP = 4.3;
/** downhill the plinth grows instead, and the windows above it stay level */
export const PLINTH = 1;
/** shopfronts stay level up to here and step from bay to bay */
const DOOR_TOP = 2.6;
/** the ground may rise this far up a wall before it buries it */
const MAX_RISE = 1.3;

/** base of each building over the datum, and its lowest front */
let bases: Float32Array = new Float32Array(0);
let lows: Float32Array = new Float32Array(0);
let terrace = -1;
/** the bases by record */
const founded = new Map<string, number>();
export const baseOf = (id: string): number => founded.get(id) ?? 0;

/** Finds the base of every group of buildings from the ground along its open fronts. */
export async function layFoundations(buildings: BuildingRecord[], footprints: Footprints, groupOf: (i: number) => number): Promise<void> {
  bases = new Float32Array(buildings.length);
  lows = new Float32Array(buildings.length);
  terrace = buildings.findIndex((b) => b.id === PALMENHAUS_ID);
  if (!heights) return;
  const open = await openGround(buildings, footprints);
  const fronts = new Map<number, number[]>();
  const around = new Map<number, number[]>();
  for (const [i, b] of buildings.entries()) {
    if (due()) await breath();
    if (b.minH > 2) continue;
    const g = groupOf(i);
    if (!fronts.has(g)) fronts.set(g, []);
    if (!around.has(g)) around.set(g, []);
    const ring = b.outer;
    for (let e = 0; e < ring.length; e++) {
      const [ax, az] = ring[e];
      const [bx, bz] = ring[(e + 1) % ring.length];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.5) continue;
      const n = Math.ceil(len / 2);
      for (let k = 0; k < n; k++) {
        const x = ax + ((bx - ax) * (k + 0.5)) / n;
        const z = az + ((bz - az) * (k + 0.5)) / n;
        around.get(g)!.push(groundHeight(x, z));
        for (const s of [2, -2])
          if (open(x + (s * (bz - az)) / len, z - (s * (bx - ax)) / len)) fronts.get(g)!.push(groundHeight(x, z));
      }
    }
  }
  const base = new Map<number, [number, number]>();
  const surveyed = new Map(buildings.flatMap((b, i) => {
    const h = brought.get(b.id);
    return h === undefined ? [] : [[groupOf(i), h] as const];
  }));
  for (const [g, all] of around) {
    const h = (fronts.get(g)!.length ? fronts.get(g)! : all).sort((p, q) => p - q);
    if (h.length) base.set(g, [surveyed.get(g) ?? Math.max(h[Math.floor(h.length * 0.7)], h[h.length - 1] - 0.9), h[0]]);
  }
  buildings.forEach((_, i) => {
    const [b, low] = base.get(groupOf(i)) ?? [groundHeight(...buildings[i].outer[0]), 0];
    bases[i] = b;
    lows[i] = low;
    founded.set(buildings[i].id, b);
  });
  // the terrace of the Palmenhaus is level with the Heldenplatz side and the Goethegasse
  const level = Math.max(groundHeight(-268, 66), groundHeight(-172, 184)) + 0.33 - TOP;
  buildings.forEach((_, i) => {
    if (terrace >= 0 && groupOf(i) === groupOf(terrace)) bases[i] = level;
  });
}

/** Streets and squares: free ground joined to the map edge; closed courts are not. */
export async function openGround(buildings: BuildingRecord[], footprints: Footprints): Promise<(x: number, z: number) => boolean> {
  const cell = 2;
  let [minX, minZ, maxX, maxZ] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const b of buildings)
    for (const [x, z] of b.outer) {
      minX = Math.min(minX, x - 8);
      minZ = Math.min(minZ, z - 8);
      maxX = Math.max(maxX, x + 8);
      maxZ = Math.max(maxZ, z + 8);
    }
  const w = Math.ceil((maxX - minX) / cell);
  const h = Math.ceil((maxZ - minZ) / cell);
  const state = new Uint8Array(w * h); // 1 open, 2 built
  const queue = [0];
  state[0] = 1;
  for (let n = 0; queue.length; n++) {
    if (n % 1024 === 0 && due()) await breath();
    const k = queue.pop()!;
    const i = k % w;
    const j = (k - i) / w;
    for (let side = 0; side < 4; side++) {
      const p = side === 0 ? i + 1 : side === 1 ? i - 1 : i, q = side === 2 ? j + 1 : side === 3 ? j - 1 : j;
      if (p < 0 || q < 0 || p >= w || q >= h || state[q * w + p]) continue;
      const built = footprints.at(minX + (p + 0.5) * cell, minZ + (q + 0.5) * cell).length > 0;
      state[q * w + p] = built ? 2 : 1;
      if (!built) queue.push(q * w + p);
    }
  }
  return (x, z) => state[Math.floor((z - minZ) / cell) * w + Math.floor((x - minX) / cell)] === 1;
}

/** how far building `i` stands over the datum */
export const buildingBase = (i: number): number => (i >= 0 ? bases[i] ?? 0 : 0);

/** The records with their heights over the datum, down to the lowest ground at the front. */
export const raisedRecords = (buildings: BuildingRecord[]): BuildingRecord[] =>
  heights ? buildings.map((b, i) => ({ ...b, h: b.h + bases[i], minH: b.minH ? b.minH + bases[i] : Math.min(lows[i], bases[i]) })) : buildings;

type Kind = 'house' | 'landmark';

/** How far a point of building `i`, modelled at height `y`, rises; (x, z) is where it meets the ground. */
function buildingLift(i: number, kind: Kind, x: number, y: number, z: number, level = FOOT): number {
  const base = bases[i];
  if (i === terrace) return y >= TOP ? base : base + (groundHeight(x, z) - base) * Math.min(1, (TOP - y) / (TOP - FOOT));
  if (y >= (kind === 'house' ? FLOOR_TOP : FOOT + 0.01)) return base;
  const d = groundHeight(x, z) - base;
  if (kind === 'landmark') return base + Math.min(0, d) * Math.min(1, Math.max(0, (FOOT + 0.01 - y) / (FOOT - 0.19)));
  if (d < 0 && level === FOOT) return base + (y <= FOOT ? d : (d * Math.max(0, PLINTH - y)) / (PLINTH - FOOT));
  return base + Math.min(MAX_RISE, d) * (y <= level ? 1 : (FLOOR_TOP - y) / (FLOOR_TOP - level));
}

/** Rise of something standing on the ground or on the raised terrace of the Palmenhaus. */
export function standingLift(x: number, y: number, z: number): number {
  return heights && terrace >= 0 && terraceLevel(x, z) !== null ? buildingLift(terrace, 'landmark', x, y, z) : groundHeight(x, z);
}

/** Rise of something fixed to building `i` at height `y`. */
export const fixedLift = (i: number, x: number, y: number, z: number): number =>
  heights ? (y > FOOT + 0.3 || i === terrace ? buildingLift(i, 'landmark', x, y, z) : groundHeight(x, z)) : 0;

// =============================================================================
// CUTTING ALONG THE GRID
// =============================================================================

type Lift = (x: number, y: number, z: number, building: number) => number;

/** Convex pieces of one triangle. A corner takes `stride` numbers: grid coordinates u and v, then the values of all attributes. */
class Pieces {
  corners = new Float64Array(4096);
  /** where each piece ends, in corners */
  ends: number[] = [];
  used = 0;
  clear() {
    if (this.ends.length) this.ends = [];
    this.used = 0;
  }
  push(from: Float64Array, a: number, stride: number) {
    if (this.used + stride > this.corners.length) {
      const old = this.corners;
      this.corners = new Float64Array(old.length * 2);
      this.corners.set(old);
    }
    const { corners, used } = this;
    for (let n = 0; n < stride; n++) corners[used + n] = from[a + n];
    this.used += stride;
  }
}
let [whole, cut, rest, above] = [new Pieces(), new Pieces(), new Pieces(), new Pieces()];
const crossing = new Float64Array(64);

// Use the same tolerance when deciding whether to split and when clipping.
// Otherwise one face can keep its edge while its neighbour gets a new
// vertex up to 0.8 mm from the end, opening a crack after grid packing.
const CUT_EPS = 1e-6;

/** Splits the pieces along the lines where u, v or u - v is a whole number. */
function slice(stride: number, axis: 0 | 1 | 2): void {
  const f = (v: Float64Array, o: number) => (axis === 2 ? v[o] - v[o + 1] : v[o + axis]);
  if (whole.ends.length === 1) {
    // often one line is all that crosses a triangle
    let lo = Infinity;
    let hi = -Infinity;
    for (let o = 0; o < whole.used; o += stride) {
      const w = f(whole.corners, o);
      if (w < lo) lo = w;
      if (w > hi) hi = w;
    }
    if (Math.floor(lo + CUT_EPS) + 1 >= hi - CUT_EPS) return;
  }
  cut.clear();
  let start = 0;
  for (const end of whole.ends) {
    let lo = Infinity;
    let hi = -Infinity;
    for (let o = start; o < end; o += stride) {
      const w = f(whole.corners, o);
      if (w < lo) lo = w;
      if (w > hi) hi = w;
    }
    const first = Math.floor(lo + CUT_EPS) + 1;
    if (first >= hi - CUT_EPS) {
      for (let o = start; o < end; o += stride) cut.push(whole.corners, o, stride);
      cut.ends.push(cut.used);
      start = end;
      continue;
    }
    rest.clear();
    for (let o = start; o < end; o += stride) rest.push(whole.corners, o, stride);
    start = end;
    for (let k = first; k < hi - CUT_EPS && rest.used; k++) {
      above.clear();
      const below = cut.used;
      for (let a = 0; a < rest.used; a += stride) {
        const v = rest.corners;
        const b = a + stride < rest.used ? a + stride : 0;
        const da = f(v, a) - k;
        const db = f(v, b) - k;
        if (da <= CUT_EPS) cut.push(v, a, stride);
        if (da >= -CUT_EPS) above.push(v, a, stride);
        if ((da < -CUT_EPS && db > CUT_EPS) || (da > CUT_EPS && db < -CUT_EPS)) {
          const t = da / (da - db);
          for (let n = 0; n < stride; n++) crossing[n] = v[a + n] + (v[b + n] - v[a + n]) * t;
          cut.push(crossing, 0, stride);
          above.push(crossing, 0, stride);
        }
      }
      if (cut.used - below > 2 * stride) cut.ends.push(cut.used);
      else cut.used = below;
      [rest, above] = [above, rest];
    }
    if (rest.used > 2 * stride) {
      for (let o = 0; o < rest.used; o += stride) cut.push(rest.corners, o, stride);
      cut.ends.push(cut.used);
    }
  }
  [whole, cut] = [cut, whole];
}

/** Splits the pieces at the height `y`. */
function sever(stride: number, y: number): void {
  cut.clear();
  let start = 0;
  for (const end of whole.ends) {
    above.clear();
    const below = cut.used;
    for (let a = start; a < end; a += stride) {
      const v = whole.corners;
      const b = a + stride < end ? a + stride : start;
      const da = v[a + 3] - y;
      const db = v[b + 3] - y;
      if (da <= 0) cut.push(v, a, stride);
      if (da >= 0) above.push(v, a, stride);
      if (da * db < 0) {
        const t = da / (da - db);
        for (let n = 0; n < stride; n++) crossing[n] = v[a + n] + (v[b + n] - v[a + n]) * t;
        crossing[3] = y;
        cut.push(crossing, 0, stride);
        above.push(crossing, 0, stride);
      }
    }
    start = end;
    if (cut.used - below > 2 * stride) cut.ends.push(cut.used);
    else cut.used = below;
    if (above.used <= 2 * stride) continue;
    for (let o = 0; o < above.used; o += stride) cut.push(above.corners, o, stride);
    cut.ends.push(cut.used);
  }
  [whole, cut] = [cut, whole];
}

/**
 * Raises a mesh in world space; triangles longer than `span` are first split along the grid triangles.
 * What lies above `reach` belongs to a building and rises with its base. With `bend`, walls are split there too: long
 * triangles that share an edge, but not all the points on it, would else gape where one half of it rises and one stays.
 */
function raiseMesh(mesh: THREE.Mesh, lift: Lift, span: number, reach = Infinity, bend = false): void {
  const g = mesh.geometry;
  const moved = !mesh.matrixWorld.equals(new THREE.Matrix4());
  if (moved) g.applyMatrix4(mesh.matrixWorld);

  const names = Object.keys(g.attributes).filter((n) => n !== 'position' && n !== 'aFoot');
  const attrs = ['position', ...names].map((n) => g.getAttribute(n) as THREE.BufferAttribute);
  const pos = attrs[0].array as Float32Array;
  const ids = g.getAttribute('aBld')?.array;
  const foot = g.getAttribute('aFoot')?.array;
  /** an array like the one an attribute has */
  const like = (n: number, size: number) => new (attrs[n].array.constructor as new (size: number) => THREE.TypedArray)(size);
  const extra = attrs.map((a, n) => like(n, a.itemSize * 3 * 256));
  const stride = attrs.reduce((n, a) => n + a.itemSize, 2);
  // stones of a wall that goes down to the ground keep their courses: the picture goes on below, it does not stretch
  const map = (mesh.material as THREE.MeshStandardMaterial).map;
  const tiled = ids && map && map.wrapT === THREE.RepeatWrapping && map.repeat.y !== 1 ? names.indexOf('uv') + 1 : 0;
  const uvAt = tiled && attrs.slice(0, tiled).reduce((n, a) => n + a.itemSize, 2);
  const down = [0, 0];
  const slope = (t: number) => {
    const uv = attrs[tiled].array, p = t * 3, q = t * 2;
    const [ax, ay, az] = [pos[p + 3] - pos[p], pos[p + 4] - pos[p + 1], pos[p + 5] - pos[p + 2]];
    const [bx, by, bz] = [pos[p + 6] - pos[p], pos[p + 7] - pos[p + 1], pos[p + 8] - pos[p + 2]];
    const aa = ax * ax + ay * ay + az * az, ab = ax * bx + ay * by + az * bz, bb = bx * bx + by * by + bz * bz;
    const det = aa * bb - ab * ab;
    const level = az * bx - ax * bz;
    down[0] = down[1] = 0;
    if (det < 1e-10 || level * level > 0.25 * det) return;
    const [m, n] = [(ay * bb - by * ab) / det, (by * aa - ay * ab) / det];
    for (let k = 0; k < 2; k++) down[k] = m * (uv[q + 2 + k] - uv[q + k]) + n * (uv[q + 4 + k] - uv[q + k]);
  };
  let added = 0;
  const groups = g.groups.slice();
  for (let t = 0; t < attrs[0].count; t += 3) {
    const p = t * 3;
    const b = ids ? ids[t] - 1 : -1;
    const top = b === terrace ? TOP : reach;
    if (b >= 0 && pos[p + 1] > top && pos[p + 4] > top && pos[p + 7] > top) {
      pos[p + 1] += bases[b];
      pos[p + 4] += bases[b];
      pos[p + 7] += bases[b];
      continue;
    }
    const ua = (pos[p] - x0) / step, ub = (pos[p + 3] - x0) / step, uc = (pos[p + 6] - x0) / step;
    const va = (pos[p + 2] - z0) / step, vb = (pos[p + 5] - z0) / step, vc = (pos[p + 8] - z0) / step;
    const lu = Math.min(ua, ub, uc), lv = Math.min(va, vb, vc), hu = Math.max(ua, ub, uc), hv = Math.max(va, vb, vc);
    const i = Math.floor(lu + CUT_EPS), j = Math.floor(lv + CUT_EPS);
    const da = ua - va, db = ub - vb, dc = uc - vc;
    const within = hu <= i + 1 + CUT_EPS && hv <= j + 1 + CUT_EPS && (Math.min(da, db, dc) >= i - j - CUT_EPS || Math.max(da, db, dc) <= i - j + CUT_EPS);
    if (tiled && b >= 0) slope(t);
    const bent = bend && b >= 0 && b !== terrace && !foot && Math.min(pos[p + 1], pos[p + 4], pos[p + 7]) < reach - 0.02 && Math.max(pos[p + 1], pos[p + 4], pos[p + 7]) > reach + 0.02;
    const small = within || Math.max(hu - lu, hv - lv) * step <= span;
    if (foot || (small && !bent)) {
      for (let k = p; k < p + 9; k += 3) {
        const q = (k / 3) * 2;
        const rise = foot ? lift(foot[q], pos[k + 1], foot[q + 1], b) : lift(pos[k], pos[k + 1], pos[k + 2], b);
        pos[k + 1] += rise;
        if (tiled && b >= 0) for (let n = 0; n < 2; n++) attrs[tiled].array[q + n] += down[n] * (rise - bases[b]);
      }
      continue;
    }
    whole.clear();
    for (let k = 0; k < 3; k++) {
      crossing[0] = (pos[p + k * 3] - x0) / step;
      crossing[1] = (pos[p + k * 3 + 2] - z0) / step;
      let o = 2;
      for (const { itemSize, array } of attrs) for (let n = 0; n < itemSize; n++) crossing[o++] = array[(t + k) * itemSize + n];
      whole.push(crossing, 0, stride);
    }
    whole.ends.push(whole.used);
    if (bent) sever(stride, reach);
    if (!small) {
      slice(stride, 0);
      slice(stride, 1);
      slice(stride, 2);
    }
    let first = true;
    let start = 0;
    const v = whole.corners;
    for (const pieceEnd of whole.ends) {
      for (let k = start + 2 * stride; k < pieceEnd; k += stride) {
        if (!first && (added + 3) * 3 > extra[0].length)
          extra.forEach((e, n) => {
            extra[n] = like(n, e.length * 2);
            extra[n].set(e);
            free(e);
          });
        for (let m = 0; m < 3; m++) {
          const c = m ? k + (m - 2) * stride : start;
          const rise = lift(v[c + 2], v[c + 3], v[c + 4], b);
          const y = v[c + 3] + rise;
          let o = 2;
          for (let n = 0; n < attrs.length; n++) {
            const { itemSize, array } = attrs[n];
            const to = first ? array : extra[n];
            const at = ((first ? t : added) + m) * itemSize;
            for (let s = 0; s < itemSize; s++, o++) to[at + s] = o === 3 ? y : tiled && b >= 0 && (o === uvAt || o === uvAt + 1) ? v[c + o] + down[o - uvAt] * (rise - bases[b]) : v[c + o];
          }
        }
        if (!first) added += 3;
        first = false;
      }
      start = pieceEnd;
    }
    const end = attrs[0].count + added;
    const materialIndex = groups.find((q) => t >= q.start && t < q.start + q.count)?.materialIndex;
    if (materialIndex === undefined) continue;
    const last = g.groups[g.groups.length - 1];
    const from = Math.max(attrs[0].count, last.start + last.count);
    if (from > attrs[0].count && last.materialIndex === materialIndex) last.count = end - last.start;
    else if (end > from) g.addGroup(from, end - from, materialIndex);
  }
  if (added)
    ['position', ...names].forEach((name, n) => {
      const more = added * attrs[n].itemSize;
      const all = like(n, attrs[n].array.length + more);
      all.set(attrs[n].array);
      all.set(extra[n].subarray(0, more), attrs[n].array.length);
      free(attrs[n].array);
      g.setAttribute(name, new THREE.BufferAttribute(all, attrs[n].itemSize, attrs[n].normalized));
    });
  extra.forEach(free);
  g.deleteAttribute('aFoot');
  if (moved) g.applyMatrix4(mesh.matrixWorld.clone().invert());
  g.boundingBox = null;
  bound(g);
}

/** what three's `computeBoundingSphere` does, many times faster: straight from the numbers */
function bound(g: THREE.BufferGeometry): void {
  const { array: v } = g.getAttribute('position') as THREE.BufferAttribute;
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < v.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const w = v[i + k];
      if (w < lo[k]) lo[k] = w;
      if (w > hi[k]) hi[k] = w;
    }
  const [x, y, z] = lo.map((l, k) => (l + hi[k]) / 2);
  let far = 0;
  for (let i = 0; i < v.length; i += 3) far = Math.max(far, (v[i] - x) ** 2 + (v[i + 1] - y) ** 2 + (v[i + 2] - z) ** 2);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), Math.sqrt(far));
}

/** Raises instances one by one; wide ones lean with the ground, upright lines stay upright. */
function raiseInstances(mesh: THREE.InstancedMesh, lift: Lift): void {
  const ids = mesh.geometry.getAttribute('aBld') as THREE.InstancedBufferAttribute | undefined;
  mesh.geometry.computeBoundingBox();
  const { min, max } = mesh.geometry.boundingBox!;
  const m = new THREE.Matrix4();
  const back = mesh.matrixWorld.clone().invert();
  const e = m.elements;
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, m);
    m.premultiply(mesh.matrixWorld);
    const [x, y, z] = [e[12], e[13], e[14]];
    const b = ids ? ids.getX(i) - 1 : -1;
    // half extents in plan of the two level axes
    const axes = [0, 8].map((c) => {
      const half = Math.max(Math.abs(c ? min.z : min.x), Math.abs(c ? max.z : max.x));
      return { c, ex: e[c] * half, ez: e[c + 2] * half, half };
    });
    let rise = 0;
    let n = 0;
    if (b < 0)
      for (const { c, ex, ez, half } of axes) {
        if (Math.hypot(ex, ez) < 0.75) continue;
        const [p, q] = [lift(x + ex, y, z + ez, b), lift(x - ex, y, z - ez, b)];
        // an arm over the edge of a bridge: no slope
        if (Math.abs(p - q) > 2 * half) continue;
        e[c + 1] += (p - q) / (2 * half);
        rise += (p + q) / 2;
        n++;
      }
    e[13] += n ? rise / n : lift(x, y, z, b);
    mesh.setMatrixAt(i, m.premultiply(back));
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.boundingSphere = mesh.boundingBox = null;
}

/** One mesh out of flat instances such as light pools, so that they can be cut along the grid. */
function unroll(inst: THREE.InstancedMesh): THREE.Mesh {
  const from = inst.geometry.index ? inst.geometry.toNonIndexed() : inst.geometry;
  const g = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(from.attributes)) {
    const all = new Float32Array(a.array.length * inst.count);
    for (let i = 0; i < inst.count; i++) all.set(a.array, i * a.array.length);
    g.setAttribute(name, new THREE.BufferAttribute(all, a.itemSize));
  }
  const p = new THREE.Vector3();
  const m = new THREE.Matrix4();
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    if (i % (pos.count / inst.count) === 0) inst.getMatrixAt(i / (pos.count / inst.count), m);
    p.fromBufferAttribute(pos, i).applyMatrix4(m).toArray(pos.array, i * 3);
  }
  const mesh = new THREE.Mesh(g, inst.material);
  mesh.name = inst.name;
  mesh.receiveShadow = inst.receiveShadow;
  inst.parent!.add(mesh);
  inst.removeFromParent();
  mesh.updateMatrixWorld(true);
  return mesh;
}

/** level discs and strips wider than a metre */
const isFlat = (mesh: THREE.Mesh) => {
  mesh.geometry.computeBoundingBox();
  const { min, max } = mesh.geometry.boundingBox!;
  return max.y - min.y < 1e-3 && max.x - min.x > 1;
};

const meshesOf = (root: THREE.Object3D): THREE.Mesh[] => {
  root.updateMatrixWorld(true);
  const list: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !o.userData.level) list.push(o as THREE.Mesh);
  });
  // geometry is changed in place
  const seen = new Set<unknown>();
  for (const m of list) {
    if (seen.has(m.geometry.getAttribute('position'))) m.geometry = m.geometry.clone();
    seen.add(m.geometry.getAttribute('position'));
    if (m.geometry.index && !(m as THREE.InstancedMesh).isInstancedMesh) m.geometry = m.geometry.toNonIndexed();
  }
  return list;
};

// =============================================================================
// WHAT main.ts CALLS
// =============================================================================

/** Lays ground layers and street furniture under `root` on the relief; meshes marked `userData.level` are left alone. */
export async function drape(root: THREE.Object3D, done?: (mesh: THREE.Mesh) => void, things = false): Promise<void> {
  if (!heights) return;
  const lift: Lift = (x, y, z, b) => (b >= 0 ? buildingLift(b, 'landmark', x, y, z) : things && settled.size && y < 1 && terraceLevel(x, z) === null ? thingGround(x, z) : standingLift(x, y, z));
  for (const each of meshesOf(root)) {
    if (due()) await breath();
    const mesh = (each as THREE.InstancedMesh).isInstancedMesh && isFlat(each) ? unroll(each as THREE.InstancedMesh) : each;
    const inst = mesh as THREE.InstancedMesh;
    if (inst.isInstancedMesh) raiseInstances(inst, lift);
    else {
      bound(mesh.geometry);
      // only what may be that high needs a closer look
      const box = mesh.geometry.boundingSphere!.radius * mesh.matrixWorld.getMaxScaleOnAxis() > 6 ? new THREE.Box3().setFromObject(mesh) : new THREE.Box3();
      raiseMesh(mesh, box.max.y - box.min.y > 12 ? blockLift(box) : (x, _y, z) => (things ? thingGround(x, z) : groundHeight(x, z)), 0);
      done?.(mesh);
    }
  }
}

/** Sides of the model: the upper edge follows the ground, the lower one is level. */
const blockLift = ({ min, max }: THREE.Box3): Lift => (x, y, z) => (groundHeight(x, z) * (y - min.y)) / (max.y - min.y);

/** things near a quay, a bastion or a pit, and how far below the street (or over it) each of them stands */
let settled = new Map<number, Array<[x: number, z: number, by: number]>>();
const SETTLE = 6;
const settleKey = (x: number, z: number) => Math.floor(x / SETTLE) * 4096 + Math.floor(z / SETTLE);
export function settle(places: Array<[x: number, z: number, by: number]>): void {
  settled = new Map();
  for (const p of places) {
    const k = settleKey(p[0], p[1]);
    settled.set(k, [...(settled.get(k) ?? []), p]);
  }
}
/** The ground under street furniture: that of the thing nearest to (x, z). */
export function thingGround(x: number, z: number): number {
  let near = SETTLE, by = 0;
  if (settled.size)
    for (const i of [-SETTLE, 0, SETTLE]) for (const j of [-SETTLE, 0, SETTLE])
      for (const [px, pz, d] of settled.get(settleKey(x + i, z + j)) ?? []) {
        const far = Math.hypot(px - x, pz - z);
        if (far < near) [near, by] = [far, d];
      }
  return groundHeight(x, z) + by;
}

/** Raises the buildings under `root`, tagged with `aBld`, by their bases and brings their feet down to the ground. `done`: a plain mesh is finished, and no other has its arrays. */
export function raiseBuildings(root: THREE.Object3D, kind: Kind, done?: (mesh: THREE.Mesh) => void): void {
  if (!heights) return;
  const lift: Lift = (x, y, z, b) => (b >= 0 ? buildingLift(b, kind, x, y, z) : groundHeight(x, z));
  const stepped: Lift = (x, y, z, b) => (b >= 0 ? buildingLift(b, kind, x, y, z, DOOR_TOP) : groundHeight(x, z));
  // walls without a shop zone go down into a slope instead of shearing with it
  const buried: Lift = (x, y, z, b) => (b >= 0 ? buildingLift(b, 'landmark', x, y, z) : groundHeight(x, z));
  const reach = kind === 'house' ? FLOOR_TOP : FOOT + 0.01;
  for (const mesh of meshesOf(root)) {
    const inst = mesh as THREE.InstancedMesh;
    if (inst.isInstancedMesh) raiseInstances(inst, mesh.userData.rigid ? (_x, _y, _z, b) => buildingBase(b) : lift);
    else {
      // stonework that goes on below the street
      if (mesh.userData.rigid) raiseMesh(mesh, (_x, _y, _z, b) => buildingBase(b), Infinity, -Infinity);
      else if (mesh.userData.buried) raiseMesh(mesh, buried, 3, FOOT + 0.01, true);
      else raiseMesh(mesh, mesh.geometry.getAttribute('aFoot') ? stepped : lift, 3, reach, kind === 'landmark');
      supple(mesh.geometry, mesh.userData.span);
      done?.(mesh);
    }
  }
}

/** Middle of a ring, for things that lie level on the ground around them. */
export const levelOf = (ring: Pt2[]): number => groundHeight(ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length);
