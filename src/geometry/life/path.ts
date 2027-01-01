import type { Pt2 } from '../../types';

/** Way of one vehicle, sampled about every metre: a smooth line beside the middle of the road, and how fast it may be driven. */

export interface PathStyle {
  /** metres over which corners are rounded */
  round: number;
  /** sideways acceleration that is comfortable, and braking before bends */
  side: number;
  brake: number;
  /** rad/s it likes to turn */
  turn: number;
  /** half width, and metres behind the leading point */
  half: number;
  tail: number;
  blocked?: (x: number, z: number) => boolean;
}

export interface Halt {
  /** sample the leading axle stops at */
  at: number;
  kind: 'signal' | 'stop' | 'stand';
  group?: 0 | 1;
  /** seconds a stop lasts */
  dwell?: number;
  stand?: number;
}

const LAT_REACH = 7, LAT_SOFT = 3;
/** places across the street that a way may choose from: metres apart, and to each side */
const APART = 0.3, SIDES = 27, PLACES = SIDES * 2 + 1;
/** samples looked ahead for obstacles, and kept clear before them */
/** samples searched at a time */
const PIECE = 60;
const LOOK = 18, CLEAR = 3;
/** samples around a corner that its inside may cut off */
const CORNER = 24;

const bell = (soft: number, reach: number) => {
  const w = Array.from({ length: reach + 1 }, (_, k) => Math.exp(-(k * k) / (2 * soft * soft)));
  const sum = w[0] + 2 * w.slice(1).reduce((a, b) => a + b, 0);
  return w.map((v) => v / sum);
};
const LAT_BELL = bell(LAT_SOFT, LAT_REACH);

/**
 * Track laid through the surveyed points: rails bend, they have no corners. Points come about every 1.2 m in curves,
 * and none are added on the straight.
 */
export function bend(pts: ReadonlyArray<readonly [number, number]>): Array<[number, number]> {
  const n = pts.length, out: Array<[number, number]> = [];
  const heading = (i: number) => Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  const turn = (i: number) => {
    if (i < 1 || i > n - 2) return 0;
    const d = heading(i) - heading(i - 1);
    return Math.atan2(Math.sin(d), Math.cos(d));
  };
  /** direction in a point: mostly that of the longer side, so a long straight stays straight up to its end */
  const along = (i: number, side: number): [number, number] => {
    const own = heading(side);
    if (i < 1 || i > n - 2 || Math.abs(turn(i)) > 0.7) return [Math.sin(own), Math.cos(own)];
    const len = (k: number) => Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]) || 1e-6;
    const [a, b] = [len(i - 1) ** 2, len(i) ** 2], h = heading(i - 1) + (turn(i) * b) / (a + b);
    return [Math.sin(h), Math.cos(h)];
  };
  for (let i = 0; i + 1 < n; i++) {
    const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    out.push([a[0], a[1]]);
    if (l < 1.5 || Math.max(Math.abs(turn(i)), Math.abs(turn(i + 1))) < 0.008) continue;
    const [u, v] = [along(i, i), along(i + 1, i)], m = Math.ceil(l / 1.2);
    for (let k = 1; k < m; k++) {
      const t = k / m, w = 1 - t, [p, q, r, s] = [w * w * (1 + 2 * t), t * t * (3 - 2 * t), w * w * t * l, -t * t * w * l];
      out.push([p * a[0] + q * b[0] + r * u[0] + s * v[0], p * a[1] + q * b[1] + r * u[1] + s * v[1]]);
    }
  }
  if (n) out.push([pts[n - 1][0], pts[n - 1][1]]);
  return out;
}

export class Path {
  readonly x: number[] = [];
  readonly z: number[] = [];
  readonly fx: number[] = [];
  readonly fz: number[] = [];
  /** metres driven up to each sample */
  readonly cum: number[] = [];
  readonly plan: number[] = [];
  readonly halts: Halt[] = [];
  /** inside junctions, where nobody may stop */
  readonly box: boolean[] = [];
  /** street each sample lies on */
  readonly edge: number[] = [];
  /** bends ahead for the indicators: sample, side */
  readonly bends: Array<[number, number]> = [];
  /** samples from which another destination shows */
  readonly signs: Array<[number, number]> = [];
  closed = false;
  /** does it go below a bridge at this sample? */
  low: ((j: number) => boolean) | null = null;

  /** as laid: the middle of the street, and beside it the lane */
  private readonly raw = { x: [] as number[], z: [] as number[], lane: [] as number[], lx: [] as number[], lz: [] as number[], pinned: [] as boolean[], top: [] as number[], edge: [] as number[] };
  private readonly laid: { halts: Halt[]; bends: Array<[number, number]>; signs: Array<[number, number]>; boxes: Array<[number, number]> } = { halts: [], bends: [], signs: [], boxes: [] };
  private kept = 0;
  /** where each sample laid ended up */
  private readonly now: number[] = [];

  private readonly cx: number[] = [];
  private readonly cz: number[] = [];
  private readonly top: number[] = [];
  private readonly cap: number[] = [];
  /** no way round obstacles: at a stand */
  private readonly pinned: boolean[] = [];
  /** metres to the right of the lane */
  private readonly side: number[] = [];
  private readonly reach: number;
  private readonly bell: number[];
  private rest = 0;
  private last: Pt2 | null = null;

  constructor(private readonly style: PathStyle) {
    this.reach = Math.max(2, Math.ceil(style.round * 2.4));
    this.bell = bell(style.round, this.reach);
  }

  /** samples whose place is known */
  get n(): number {
    return this.cum.length;
  }
  /** samples laid */
  get length(): number {
    return this.raw.x.length;
  }

  /** Goes on along `pts`, `lat(d)` metres to the right of them. */
  add(pts: ReadonlyArray<Pt2>, lat: (d: number) => { lat: number; pinned?: boolean }, top: number, edge = -1): void {
    const { raw } = this;
    const put = (x: number, z: number, fx: number, fz: number, d: number) => {
      const o = lat(d);
      raw.x.push(x);
      raw.z.push(z);
      raw.lane.push(o.lat);
      raw.lx.push(x - fz * o.lat);
      raw.lz.push(z + fx * o.lat);
      raw.pinned.push(!!o.pinned);
      raw.top.push(top);
      raw.edge.push(edge);
    };
    let d = 0;
    for (let k = 0; k < pts.length; k++) {
      const b = pts[k], a: Pt2 = this.last ?? b;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), fx = (b[0] - a[0]) / len, fz = (b[1] - a[1]) / len;
      if (!this.last) {
        const c = pts[1], l = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
        put(b[0], b[1], (c[0] - b[0]) / l, (c[1] - b[1]) / l, 0);
      }
      for (let s = 1 - this.rest; s <= len; s += 1) put(a[0] + fx * s, a[1] + fz * s, fx, fz, d + s);
      this.rest = (this.rest + len) % 1;
      if (k) d += len;
      this.last = b;
    }
  }
  /** what lies along it, in samples as laid; halts in their order */
  mark(m: { halt?: Halt; bend?: [number, number]; sign?: [number, number]; box?: [number, number] }): void {
    const { laid } = this;
    if (m.halt) laid.halts.push(m.halt);
    if (m.bend) laid.bends.push(m.bend);
    if (m.sign) laid.signs.push(m.sign);
    if (m.box) laid.boxes.push(m.box);
  }

  /** Lines the lane up in steps of a metre, without the loops that offsetting makes on the inside of corners. */
  private line(): void {
    const { raw, now, cx, cz, laid } = this;
    const n = raw.x.length, end = this.closed ? n : n - CORNER - 1;
    const known: Pt2[] = [];
    const heading = (i: number): Pt2 => (known[i] ??= headingAt(i));
    const headingAt = (i: number): Pt2 => {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = raw.x[b] - raw.x[a], dz = raw.z[b] - raw.z[a], l = Math.hypot(dx, dz) || 1;
      return [dx / l, dz / l];
    };
    for (let i = this.kept; i < end; i++) {
      const px = raw.lx[i], pz = raw.lz[i], [hx, hz] = heading(i);
      let inside = false;
      for (let j = Math.max(0, i - CORNER); j <= Math.min(n - 1, i + CORNER) && !inside; j++) {
        const lat = raw.lane[j];
        if (Math.abs(lat) < 0.5) continue;
        const [fx, fz] = heading(j);
        if (hx * fx + hz * fz > 0.85) continue;
        const dx = px - raw.x[j], dz = pz - raw.z[j];
        if (Math.abs(dx * fx + dz * fz) < 0.6 && (dz * fx - dx * fz) * Math.sign(lat) > -Math.abs(lat) && (dz * fx - dx * fz) * Math.sign(lat) < Math.abs(lat) - 0.15) inside = true;
      }
      if (inside && cx.length) {
        now[i] = cx.length - 1;
        continue;
      }
      const m = cx.length - 1;
      const put = (x: number, z: number) => {
        cx.push(x);
        cz.push(z);
        this.pinned.push(raw.pinned[i]);
        this.top.push(raw.top[i]);
        this.edge.push(raw.edge[i]);
        this.box.push(false);
      };
      if (m < 0) put(px, pz);
      else {
        const x0 = cx[m], z0 = cz[m], l = Math.hypot(px - x0, pz - z0), steps = Math.max(l > 0.45 ? 1 : 0, Math.round(l));
        for (let k = 1; k <= steps; k++) put(x0 + ((px - x0) * k) / steps, z0 + ((pz - z0) * k) / steps);
      }
      now[i] = cx.length - 1;
    }
    this.kept = Math.max(this.kept, end);
    const to = (i: number) => now[Math.max(0, i)];
    while (laid.halts.length && laid.halts[0].at < this.kept) {
      const h = laid.halts.shift()!;
      this.halts.push({ ...h, at: Math.max((this.halts[this.halts.length - 1]?.at ?? 0) + 1, to(h.at)) });
    }
    while (laid.bends.length && laid.bends[0][0] < this.kept) this.bends.push([to(laid.bends[0][0]), laid.bends.shift()![1]]);
    while (laid.signs.length && laid.signs[0][0] < this.kept) this.signs.push([to(laid.signs[0][0]), laid.signs.shift()![1]]);
    laid.boxes = laid.boxes.filter(([a, b]) => {
      // Offsetting a corner can insert samples between two raw points.
      for (let i = Math.max(0, a); i <= b && i < this.kept; i++)
        for (let j = i > a && i ? now[i - 1] : now[i]; j <= now[i]; j++) this.box[j] = true;
      return b >= this.kept;
    });
  }

  private at(a: number[], k: number): number {
    const n = a.length - 1;
    return k < 0 ? a[0] + k * ((a[1] ?? a[0]) - a[0]) : k > n ? a[n] + (k - n) * (a[n] - (a[n - 1] ?? a[n])) : a[k];
  }
  private middle(a: number[], i: number): number {
    let v = this.at(a, i) * this.bell[0];
    for (let k = 1; k <= this.reach; k++) v += (this.at(a, i - k) + this.at(a, i + k)) * this.bell[k];
    return v;
  }
  private readonly mx: number[] = [];
  private readonly mz: number[] = [];

  /** Works out what the middle line known so far allows. */
  settle(): void {
    const { cx, cz, mx, mz, side, style } = this;
    this.line();
    const all = cx.length, known = this.closed ? all : all - this.reach;
    for (let i = mx.length; i < known; i++) {
      mx.push(this.middle(cx, i));
      mz.push(this.middle(cz, i));
    }
    // in pieces, so that the search runs only where something stands
    const end = this.closed ? all : mx.length - 1;
    for (let e = side.length + PIECE; e < end; e += PIECE - LOOK) this.choose(e, false);
    this.choose(end, this.closed);
    const beside = (i: number) => side[Math.max(0, Math.min(side.length - 1, i))];
    const m3 = this.closed ? all : side.length - LAT_REACH;
    const from = this.n;
    for (let i = this.x.length; i < m3; i++) {
      let o = beside(i) * LAT_BELL[0];
      for (let k = 1; k <= LAT_REACH; k++) o += (beside(i - k) + beside(i + k)) * LAT_BELL[k];
      const [nx, nz] = this.normal(i);
      this.x.push(mx[i] + nx * o);
      this.z.push(mz[i] + nz * o);
    }
    // the smooth line is a little shorter than the steps from sample to sample
    for (let i = from; i < this.x.length - (this.closed ? 0 : 2); i++) this.cum.push(i ? this.cum[i - 1] + 0.125 * this.apart(i - 2) + 0.75 * this.apart(i - 1) + 0.125 * this.apart(i) : 0);
    const n = this.n;
    for (let i = Math.max(0, from - 2); i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      const dx = this.x[b] - this.x[a], dz = this.z[b] - this.z[a], l = Math.hypot(dx, dz) || 1;
      this.fx[i] = dx / l;
      this.fz[i] = dz / l;
    }
    for (let i = Math.max(0, from - 4); i < n; i++) {
      const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2);
      const bend = Math.abs(this.fx[a] * this.fz[b] - this.fz[a] * this.fx[b]) / Math.max(0.5, this.cum[b] - this.cum[a]);
      this.cap[i] = Math.max(0.8, Math.min(this.top[i], Math.sqrt(style.side / Math.max(1e-4, bend)), style.turn / Math.max(1e-4, bend)));
    }
    for (let i = n - 1; i >= 0; i--) {
      const v = i === n - 1 ? this.cap[i] : Math.min(this.cap[i], Math.sqrt(this.plan[i + 1] ** 2 + 2 * style.brake * (this.cum[i + 1] - this.cum[i])));
      if (i < from - 4 && Math.abs(v - this.plan[i]) < 1e-6) break;
      this.plan[i] = v;
    }
  }

  /** Check the actual smoothed lane. A painted crossing may span several
   * short graph edges, or be upstream of the signal node. */
  keepClear(from: number, front: number, half: number, tail: number, painted: (x: number, z: number) => boolean): void {
    for (let i = Math.max(0, from - 2); i < this.n; i++) {
      const x = this.x[i], z = this.z[i], dx = this.fx[i] * half, dz = this.fz[i] * half;
      if (!(painted(x, z) || painted(x + dz, z - dx) || painted(x - dz, z + dx))) continue;
      for (let j = i; j >= 0 && this.cum[j] >= this.cum[i] - front - 1.2; j--) this.box[j] = true;
    }
    // Merge small gaps where the vehicle cannot wait with its tail clear.
    let last = -1;
    for (let i = Math.max(0, from - 18); i < this.n; i++) if (this.box[i]) {
      if (last >= 0 && this.cum[i] - this.cum[last] < tail + 2)
        for (let j = last + 1; j < i; j++) this.box[j] = true;
      last = i;
    }
    const straddles = (i: number) => {
      const fx = this.fx[i], fz = this.fz[i];
      for (let d = -tail - 0.5; d <= front + 0.6; d += 0.5) {
        const x = this.x[i] + d * fx, z = this.z[i] + d * fz;
        if (painted(x, z) || painted(x + half * fz, z - half * fx) || painted(x - half * fz, z + half * fx)) return true;
      }
      return false;
    };
    let previous = 0;
    for (const [k, h] of this.halts.entries()) {
      if (h.kind !== 'stand' && h.at >= from - 20 && h.at < this.n) {
        let i = h.at;
        while (i > previous + 1 && this.box[i] && this.cum[h.at] - this.cum[i] < (h.kind === 'signal' ? 50 : 12)) i--;
        if (!this.box[i]) h.at = i;
        // Some stops share a platform with a junction. Prefer the closest
        // clear spot to the stop marker when the whole junction is too long.
        const next = this.halts[k + 1]?.at ?? this.n;
        for (let n = 0; n <= 14; n++) {
          const back = h.at - n, ahead = h.at + n;
          if (back > previous && !straddles(back)) {
            h.at = back;
            break;
          }
          if (h.kind === 'stop' && ahead < Math.min(next, this.n) && !straddles(ahead)) {
            h.at = ahead;
            break;
          }
        }
      }
      previous = h.at;
    }
  }

  private normal(i: number): Pt2 {
    const { mx, mz } = this;
    const a = Math.max(0, i - 1), b = Math.min(mx.length - 1, i + 1);
    const dx = mx[b] - mx[a], dz = mz[b] - mz[a], l = Math.hypot(dx, dz) || 1;
    return [-dz / l, dx / l];
  }

  /** Finds the way past obstacles that strays least, for samples before `end`. */
  private choose(end: number, last: boolean): void {
    const { side, mx, mz, pinned, style } = this;
    const from = side.length, to = last ? end : end - LOOK, n = end - from;
    if (to <= from) return;
    const { blocked, half } = style, tail = Math.max(CLEAR, Math.min(9, Math.ceil(style.tail)));
    let clear = !blocked || !from || Math.abs(side[from - 1]) < 0.35;
    if (blocked)
      for (let i = from; i < end && clear; i++) {
        if (pinned[i]) continue;
        const [nx, nz] = this.normal(i);
        for (const o of [-1, -0.5, 0, 0.5, 1]) {
          const q = o * (half + 0.2);
          if (blocked(mx[i] + nx * q, mz[i] + nz * q)) clear = false;
        }
      }
    if (clear) {
      for (let i = from; i < to; i++) side.push(0);
      return;
    }
    const walls: Uint8Array[] = [];
    for (let i = Math.max(0, from - tail); i < end; i++) {
      const row = new Uint8Array(PLACES), [nx, nz] = this.normal(i);
      if (!pinned[i]) for (let k = 0; k < PLACES; k++) if (blocked!(mx[i] + nx * (k - SIDES) * APART, mz[i] + nz * (k - SIDES) * APART)) row[k] = 1;
      // a gate in a building
      if (row.subarray(SIDES - 7, SIDES + 8).every((v) => v)) row.fill(0);
      walls.push(row);
    }
    const first = from - Math.max(0, from - tail);
    const near = Math.round(half / APART), wide = near + 1;
    let cost = new Float64Array(PLACES), next = new Float64Array(PLACES);
    if (from) for (let k = 0; k < PLACES; k++) cost[k] = Math.abs((k - SIDES) * APART - side[from - 1]) < APART * 0.6 ? 0 : 1e6;
    const back: Int8Array[] = [];
    // walls in the rows from the tail to a little ahead, and how many places up to k have one; beyond the edge all are taken
    const rows = new Uint8Array(PLACES), taken = new Uint8Array(PLACES + 2 * wide + 1);
    const count = (j: number, by: number) => {
      const row = walls[j];
      if (row) for (let k = 0; k < PLACES; k++) if (row[k]) rows[k] += by;
    };
    for (let j = first - tail; j < first + CLEAR; j++) count(j, 1);
    for (let i = 0; i < n; i++) {
      count(i + first + CLEAR, 1);
      if (i) count(i + first - tail - 1, -1);
      for (let q = 0; q < PLACES + 2 * wide; q++) taken[q + 1] = taken[q] + (q < wide || q >= PLACES + wide || rows[q - wide] ? 1 : 0);
      const step = new Int8Array(PLACES);
      const stray = pinned[from + i] ? 50 : 0.3;
      for (let k = 0; k < PLACES; k++) {
        let c = cost[k], by = 0;
        if (k && cost[k - 1] + 0.5 < c) (c = cost[k - 1] + 0.5), (by = -1);
        if (k + 1 < PLACES && cost[k + 1] + 0.5 < c) (c = cost[k + 1] + 0.5), (by = 1);
        const under = taken[k + 2 * wide] - taken[k + 1], all = taken[k + 2 * wide + 1] - taken[k];
        next[k] = c + under * 8 + (all - under) * 0.7 + stray * Math.abs((k - SIDES) * APART);
        step[k] = by;
      }
      [cost, next] = [next, cost];
      back.push(step);
    }
    let k = cost.indexOf(Math.min(...cost));
    const found: number[] = [];
    for (let i = n - 1; i >= 0; i--) {
      found[i] = (k - SIDES) * APART;
      k += back[i][k];
    }
    for (let i = 0; i < to - from; i++) side.push(found[i]);
  }

  private apart(i: number): number {
    const k = Math.max(0, Math.min(this.x.length - 2, i));
    return Math.hypot(this.x[k + 1] - this.x[k], this.z[k + 1] - this.z[k]) || 1e-3;
  }
  /** share of the step from sample i to the next at which s metres are reached, so that `smoothAt` moves evenly */
  share(s: number, i: number): number {
    const a = this.apart(i - 1), b = this.apart(i), c = this.apart(i + 1);
    const half = 0.125 * a + 0.375 * b, e = Math.max(0, s - this.cum[i]);
    const go = (v: number, w: number, d: number) => (2 * d) / (v + Math.sqrt(Math.max(1e-9, v * v + 2 * w * d)));
    return Math.min(1, e < half ? go((a + b) / 2, b - a, e) : 0.5 + go(b, c - b, e - half));
  }

  /** sample before `s`, searched from `i` */
  find(s: number, i: number): number {
    const { cum } = this;
    while (i < cum.length - 2 && cum[i + 1] <= s) i++;
    while (i > 0 && cum[i] > s) i--;
    return i;
  }
}

/** A wheel that is pulled along `base` metres behind the points of another line. */
export class Trail {
  readonly x: number[] = [];
  readonly z: number[] = [];
  constructor(private readonly lead: { x: number[]; z: number[] }, private readonly base: number, private readonly first: () => Pt2) {}
  grow(): void {
    const { x, z, lead, base } = this;
    for (let i = x.length; i < lead.x.length; i++) {
      let [px, pz] = i ? [x[i - 1], z[i - 1]] : this.first();
      const j = Math.max(0, i - 1);
      for (const t of [0.25, 0.5, 0.75, 1]) {
        const lx = lead.x[j] + (lead.x[i] - lead.x[j]) * t, lz = lead.z[j] + (lead.z[i] - lead.z[j]) * t;
        const dx = px - lx, dz = pz - lz, l = Math.hypot(dx, dz) || 1;
        px = lx + (dx / l) * base;
        pz = lz + (dz / l) * base;
      }
      x.push(px);
      z.push(pz);
    }
  }
}

/** smooth in between samples: at sample i + t */
export function smoothAt(a: readonly number[], i: number, t: number): number {
  const n = a.length - 1;
  let k = i, f = t;
  if (t > 0.5) (k = i + 1), (f = t - 1);
  const p = a[Math.max(0, k - 1)], q = a[Math.min(n, k)], r = a[Math.min(n, k + 1)];
  return 0.5 * (0.5 - f) ** 2 * p + (0.75 - f * f) * q + 0.5 * (0.5 + f) ** 2 * r;
}
