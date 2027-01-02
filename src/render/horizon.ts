import { openings } from '../geometry/throughWays';
import type * as THREE from 'three';
import type { Hole } from '../geometry/heroes/hofburgWays';
import type { BuildingRecord, Pt2 } from '../types';

/**
 * What the houses of a street hide from somebody who walks in it. Seen from there everything stands on the ground, so it is enough to know
 * for each direction how high the houses in front reach: whatever is lower and lies behind them does not show and need not be drawn.
 */

/** directions all round; and as many are looked up in one go first */
const BINS = 1024, MASK = BINS - 1, BLOCK = 16, BLOCK_SHIFT = 4, BLOCK_MASK = BLOCK - 1, FULL = BINS / (2 * Math.PI);
/** metres: houses up to so far away hide what lies further off than that */
const RINGS = [14, 22, 34, 52, 80, 120, 175, 250];
const COS = new Float64Array(BINS), SIN = new Float64Array(BINS);
for (let k = 0; k < BINS; k++) {
  const w = k / FULL;
  COS[k] = Math.cos(w);
  SIN[k] = Math.sin(w);
}
const ringOf = (d: number): number =>
  d <= RINGS[0] ? 0 : d <= RINGS[1] ? 1 : d <= RINGS[2] ? 2 : d <= RINGS[3] ? 3
  : d <= RINGS[4] ? 4 : d <= RINGS[5] ? 5 : d <= RINGS[6] ? 6 : d <= RINGS[7] ? 7 : -1;
/** the walker is somewhere in a square of 6 m: seen from so many places in it, each way */
const PLACES = 5, SIDE = 1.5;
const AROUND = (((PLACES - 1) / 2) * SIDE) * Math.SQRT2;
/** the walls that hide: windows and rounded corners give way a little */
const LESS = 1;
/** metres: how much wider a passage is taken than it is */
const MORE = 0.4;

/** `tops`: of the wall from each corner to the next */
interface House { ring: Pt2[]; tops: number[]; top: number; x: number; z: number; r: number; holes: Hole[] }

/** Whether a wall is open at this place: a passage begins or ends here. */
const gapAt = (holes: Hole[], x: number, z: number): boolean => holes.some(({ a, b, hw }) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), u = x - a[0], v = z - a[1];
  const along = (u * dx + v * dz) / l;
  return along > -0.5 && along < l + 0.5 && Math.abs(v * dx - u * dz) < (hw + MORE) * l;
});

const holds = (ring: Pt2[], x: number, z: number): boolean => {
  let within = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) within = !within;
  }
  return within;
};

/** the least of each block */
const block = ({ high, low }: { high: Float32Array; low: Float32Array }): void => {
  for (let k = 0; k < low.length; k++) {
    let least = 9;
    for (let q = k * BLOCK; q < (k + 1) * BLOCK; q++) least = Math.min(least, high[q]);
    low[k] = least;
  }
};

export class Horizon {
  private readonly houses: House[];
  private readonly places = Array.from({ length: PLACES * PLACES }, () => ({ x: 0, z: 0, high: new Float32Array(RINGS.length * BINS), low: new Float32Array((RINGS.length * BINS) / BLOCK) }));
  /** the least of all places, which are up to `AROUND` metres from the middle */
  private readonly all = { high: new Float32Array(RINGS.length * BINS), low: new Float32Array((RINGS.length * BINS) / BLOCK) };
  private x = 0;
  private z = 0;
  /** of the places those outdoors */
  private open = 0;
  private y = 0;
  /** where it was last looked from */
  key = '';

  /** `solid`: whether a house stands as it is on the plan, without a way through; `walls`: how high each of its walls reaches, if that is known */
  constructor(buildings: BuildingRecord[], solid: (i: number) => boolean, walls: (i: number) => number[] | null) {
    this.houses = buildings.flatMap((b, i) => {
      if (b.isPart || b.h < 7 || !solid(i)) return [];
      const eaves = b.h - (b.roofShape === 'flat' ? 0 : Math.max(0, b.roofH || 0)), known = walls(i);
      const tops = b.outer.map((_, e) => Math.min(b.h, known?.length === b.outer.length ? known[e] : eaves) - LESS), top = Math.max(...tops);
      const x = b.outer.reduce((s, p) => s + p[0], 0) / b.outer.length, z = b.outer.reduce((s, p) => s + p[1], 0) / b.outer.length;
      return [{ ring: b.outer, tops, top, x, z, r: Math.max(...b.outer.map((p) => Math.hypot(p[0] - x, p[1] - z))), holes: openings.get(b.id) ?? [] }];
    });
  }

  /** Looks around for somebody within 3 m of (x, z) whose eyes are at `y`. */
  from(x: number, y: number, z: number): this {
    const key = `${x} ${Math.round(y)} ${z}`;
    if (key === this.key) return this;
    this.key = key;
    // whoever jumps sees a little more
    this.y = y + 1.6;
    [this.x, this.z] = [x, z];
    const last = RINGS[RINGS.length - 1], around = this.houses.filter((h) => h.top > this.y && Math.hypot(h.x - x, h.z - z) - h.r < last), close = around.filter((h) => Math.hypot(h.x - x, h.z - z) - h.r < 5);
    this.open = 0;
    for (let i = 0; i < PLACES * PLACES; i++) {
      const p = this.places[this.open];
      p.x = x + ((i % PLACES) - (PLACES - 1) / 2) * SIDE;
      p.z = z + (Math.floor(i / PLACES) - (PLACES - 1) / 2) * SIDE;
      if (close.some((h) => holds(h.ring, p.x, p.z))) continue;
      this.open++;
      p.high.fill(-9);
      for (const h of around) this.raise(p, h);
      for (let k = BINS; k < p.high.length; k++) p.high[k] = Math.max(p.high[k], p.high[k - BINS]);
      block(p);
    }
    const { high } = this.all;
    if (this.open) {
      high.set(this.places[0].high);
      for (let i = 1; i < this.open; i++) {
        const ph = this.places[i].high;
        for (let k = 0; k < high.length; k++) if (ph[k] < high[k]) high[k] = ph[k];
      }
      block(this.all);
    }
    return this;
  }

  private raise({ x, z, high }: { x: number; z: number; high: Float32Array }, { ring, tops, holes }: House): void {
    const n = ring.length;
    let ax = ring[n - 1][0] - x, az = ring[n - 1][1] - z, a = Math.atan2(az, ax) * FULL;
    for (let i = 0; i < n; i++) {
      const bx = ring[i][0] - x, bz = ring[i][1] - z, b = Math.atan2(bz, bx) * FULL;
      let from = a, to = b;
      if (Math.abs(to - from) > BINS / 2) from < to ? (from += BINS) : (to += BINS);
      if (from > to) [from, to] = [to, from];
      const up = tops[(i || n) - 1] - this.y;
      // where the wall cuts the rays: (ax, az) + t (dx, dz)
      const dx = bx - ax, dz = bz - az, across = ax * dz - az * dx;
      if (up > 0) for (let k = Math.ceil(from); k <= to; k++) {
        const q = k & MASK, d = across / (COS[q] * dz - SIN[q] * dx);
        if (!(d > 0.3)) continue;
        const r = ringOf(d);
        if (r < 0) continue;
        // The plan has no arches. Through a passage one sees the court, but only where the ray meets an opening in every wall it crosses:
        // leaving out the whole house drew half as much again at Stephansplatz.
        if (holes.length && gapAt(holes, x + d * COS[q], z + d * SIN[q])) continue;
        const at = r * BINS + q, slope = up / d;
        if (slope > high[at]) high[at] = slope;
      }
      [ax, az, a] = [bx, bz, b];
    }
  }

  /** Whether nothing shows of what stands within the box and is no higher than its top. */
  hides(x0: number, z0: number, x1: number, z1: number, top: number): boolean {
    if (!this.open) return false;
    if (this.covers(x0, z0, x1, z1, top)) return true;
    for (let i = 0; i < this.open; i++) if (this.shows(this.places[i], x0, z0, x1, z1, top)) return false;
    return true;
  }
  hidesBox({ min, max }: THREE.Box3): boolean {
    return this.hides(min.x, min.z, max.x, max.z, max.y);
  }

  /** The same with one look for all places, ten times as fast. Close by it finds less. */
  covers(x0: number, z0: number, x1: number, z1: number, top: number): boolean {
    const { x, z, all: { high, low } } = this;
    if (!this.open) return false;
    // from any of the places it is not nearer than that, and lies in no other direction than so much
    const middle = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)), near = middle - AROUND;
    let ring = RINGS.length - 1;
    while (ring >= 0 && RINGS[ring] > near) ring--;
    if (ring < 0) return false;
    const up = top - this.y, slope = up > 0 ? up / near : up / (Math.hypot(x1 - x0, z1 - z0) + middle + AROUND);
    const mx = (x0 + x1) / 2 - x, mz = (z0 + z1) / 2 - z, away = Math.hypot(mx, mz), mid = Math.atan2(mz, mx) * FULL;
    // a circle around it, seen from the middle, and the way from there to the places
    const wide = (Math.asin(Math.min(1, Math.hypot(x1 - x0, z1 - z0) / 2 / away)) + Math.asin(Math.min(1, AROUND / middle))) * FULL;
    const base = ring * BINS, end = Math.ceil(mid + wide);
    for (let k = Math.floor(mid - wide); k <= end; ) {
      const q = k & MASK;
      if ((q & BLOCK_MASK) === 0 && k + BLOCK - 1 <= end && low[(base + q) >> BLOCK_SHIFT] > slope) {
        k += BLOCK;
        continue;
      }
      if (high[base + q] <= slope) return false;
      k++;
    }
    return true;
  }

  private shows({ x, z, high, low }: { x: number; z: number; high: Float32Array; low: Float32Array }, x0: number, z0: number, x1: number, z1: number, top: number): boolean {
    const nx = Math.max(x0 - x, 0, x - x1), nz = Math.max(z0 - z, 0, z - z1), near = Math.hypot(nx, nz);
    let ring = RINGS.length - 1;
    while (ring >= 0 && RINGS[ring] > near) ring--;
    if (ring < 0) return true;
    const slope = (top - this.y) / near;
    const mid = Math.atan2((z0 + z1) / 2 - z, (x0 + x1) / 2 - x) * FULL;
    // Only the two tangent corners can extend the angular interval.
    // For an observer opposite an edge both tangents touch that edge.
    // Keep the midpoint subtraction, including its rounding at bin edges.
    const right = x0 >= x, left = x1 <= x, above = z0 >= z, below = z1 <= z;
    const ax = above ? x1 : below ? x0 : right ? x0 : x1;
    const az = right ? z0 : left ? z1 : above ? z0 : z1;
    const bx = above ? x0 : below ? x1 : right ? x0 : x1;
    const bz = right ? z1 : left ? z0 : above ? z0 : z1;
    let from = Math.atan2(az - z, ax - x) * FULL - mid;
    let to = Math.atan2(bz - z, bx - x) * FULL - mid;
    if (from > BINS / 2) from -= BINS; else if (from < -BINS / 2) from += BINS;
    if (to > BINS / 2) to -= BINS; else if (to < -BINS / 2) to += BINS;
    from = Math.min(0, from);
    to = Math.max(0, to);
    const base = ring * BINS, end = Math.ceil(mid + to);
    for (let k = Math.floor(mid + from); k <= end; ) {
      const q = k & MASK;
      if ((q & BLOCK_MASK) === 0 && k + BLOCK - 1 <= end && low[(base + q) >> BLOCK_SHIFT] > slope) {
        k += BLOCK;
        continue;
      }
      if (high[base + q] <= slope) return true;
      k++;
    }
    return false;
  }
}
