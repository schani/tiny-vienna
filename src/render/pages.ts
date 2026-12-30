/** 'TWG2', how the head of a shape with packed pages begins */
export const MARK = 0x32475754;

/**
 * How a page of a clustered shape (scripts/clusters/cluster.cpp) is packed. Nothing is lost: what comes out is what went in, bit for bit.
 *
 * The triangles come first, over places instead of corners, since several corners may lie at one place: most triangles hang on an open
 * edge of one just seen, and that triangle also tells roughly where the new place is and, by its plane, almost exactly how far out. Then
 * directions and colours: the faces around a corner say which way it looks. Whatever a guess leaves over is written with an adaptive
 * arithmetic coder. `code` is reader and writer in one: with a `Reader` it fills the page, with a `Writer` it follows the full one.
 */
export interface Page {
  /** twenty bytes each: i32 place[3], i16 octahedral normal[2], u8 colour[4] */
  corners: Uint8Array<ArrayBuffer>;
  index: Uint32Array<ArrayBuffer>;
  /** four numbers for each cluster */
  spheres: Float32Array<ArrayBuffer>;
  /** finer group or -1, first index, number of indices */
  parts: Int32Array<ArrayBuffer>;
  /** first cluster of each group, and their number */
  starts: Uint32Array<ArrayBuffer>;
}
export const page = (corners: number, indices: number, clusters: number, groups: number): Page => ({
  corners: new Uint8Array(corners * 20), index: new Uint32Array(indices), spheres: new Float32Array(clusters * 4), parts: new Int32Array(clusters * 3), starts: new Uint32Array(groups + 1),
});

/** Where the chances of each kind of decision lie; a number takes `NUM` of them for each of its settings. */
const NUM = 160;
let room = 0;
const take = (n: number) => (room += n) - n;
const EDGE = take(3 * 32), TURN = take(2 * 4), THIRD = take(4 * 4), FREE = take(3), BACK = take(1), OTHER = take(9), WHICH = take(9 * 8);
const ALONG = take(32 * NUM), ASIDE = take(32 * 3 * NUM), OUT = take(32 * 3 * NUM), LOOSE = take(6 * 16 * NUM), OLD = take(2 * NUM);
const COUNT = take(128), SAME = take(2), GROUP = take(2), LEAF = take(2), FINER = take(NUM), BALL = take(4 * NUM);
const STAY = take(9 * 16), FOLD = take(1), TILT = take(4 * 16 * NUM), LEAN = take(10 * 16 * NUM), PLAIN = take(16), COLOUR = take(4 * 9 * NUM);

/** how fast a chance follows, by how often it was asked */
const RATE = Uint16Array.from({ length: 64 }, (_, n) => 32768 / (n + 1.6));

export abstract class Coder {
  /** chance of a 0, of 65536, and in the lowest six bits how often it was asked */
  protected readonly odds = new Int32Array(room);
  protected start(): void { this.odds.fill(32768 << 6); }
  protected learn(i: number, o: number, bit: number): void {
    const p = o >>> 6, n = o & 63;
    this.odds[i] = ((p + (Math.imul((bit ? 48 : 65488) - p, RATE[n]) >> 15)) << 6) | (n < 63 ? n + 1 : n);
  }
  abstract readonly writes: boolean;
  /** one decision */
  abstract bit(i: number, v: number): number;
  /** up to 12 bits about which nothing is known */
  abstract raw(n: number, v: number): number;
  tree(i: number, bits: number, v: number): number {
    let n = 1;
    for (let k = bits - 1; k >= 0; k--) n = (n << 1) | this.bit(i + n, (v >> k) & 1);
    return n - (1 << bits);
  }
  /** a whole number: how many bits, sign, the two bits after the first, and the rest as it is */
  num(i: number, v: number): number {
    const a = v < 0 ? -v : v, k = this.tree(i, 5, 32 - Math.clz32(a));
    if (!k) return 0;
    const less = this.bit(i + 32 + k, v < 0 ? 1 : 0);
    let m = 1, left = k - 1;
    if (left) { m = 2 | this.bit(i + 64 + k, (a >>> --left) & 1); }
    if (left) { m = (m << 1) | this.bit(i + 96 + k * 2 + (m & 1), (a >>> --left) & 1); }
    while (left) { const n = left > 12 ? 12 : left; left -= n; m = ((m << n) | this.raw(n, (a >>> left) & ((1 << n) - 1))) >>> 0; }
    return less ? -m : m;
  }
}

export class Reader extends Coder {
  readonly writes = false;
  private readonly s = new Uint32Array(2);
  private at = 0;
  private from = new Uint8Array(0);
  open(from: Uint8Array<ArrayBuffer>): this {
    this.start();
    this.from = from;
    this.s[0] = 0xffffffff;
    this.s[1] = ((from[0] << 24) | (from[1] << 16) | (from[2] << 8) | from[3]) >>> 0;
    this.at = 4;
    return this;
  }
  bit(i: number): number { return this.tree(i - 1, 1); }
  // the same as in a `Writer`, but with everything at hand, as nearly all the time goes here
  tree(i: number, bits: number): number {
    const { s, odds, from } = this;
    let range = s[0], code = s[1], at = this.at, n = 1;
    const full = 1 << bits;
    do {
      const o = odds[i + n], p = o >>> 6, asked = o & 63, part = Math.imul(range >>> 15, o >>> 7) >>> 0;
      if (code < part) { range = part; odds[i + n] = ((p + (Math.imul(65488 - p, RATE[asked]) >> 15)) << 6) | (asked < 63 ? asked + 1 : 63); n <<= 1; }
      else { range = (range - part) >>> 0; code = (code - part) >>> 0; odds[i + n] = ((p + (Math.imul(48 - p, RATE[asked]) >> 15)) << 6) | (asked < 63 ? asked + 1 : 63); n = (n << 1) | 1; }
      while (range < 0x1000000) { range = (range << 8) >>> 0; code = ((code << 8) | from[at++]) >>> 0; }
    } while (n < full);
    s[0] = range; s[1] = code; this.at = at;
    return n - full;
  }
  raw(n: number): number {
    const { s } = this, part = s[0] >>> n, v = Math.min((s[1] / part) >>> 0, (1 << n) - 1);
    s[1] -= v * part;
    s[0] = part;
    while (s[0] < 0x1000000) { s[0] <<= 8; s[1] = (s[1] << 8) | this.from[this.at++]; }
    return v;
  }
}

export class Writer extends Coder {
  readonly writes = true;
  private out: number[] = [];
  private low = 0;
  private range = 0xffffffff;
  constructor() { super(); this.start(); }
  private shift(): void {
    while (this.range < 0x1000000) {
      if (this.low >= 0x100000000) { this.carry(); this.low -= 0x100000000; }
      this.out.push(Math.floor(this.low / 0x1000000));
      this.low = (this.low % 0x1000000) * 256;
      this.range *= 256;
    }
  }
  private carry(): void { let i = this.out.length - 1; while (this.out[i] === 255) this.out[i--] = 0; this.out[i]++; }
  bit(i: number, v: number): number {
    const o = this.odds[i], part = Math.imul(this.range >>> 15, o >>> 7) >>> 0;
    if (v) { this.low += part; this.range -= part; } else this.range = part;
    this.shift();
    this.learn(i, o, v);
    return v;
  }
  raw(n: number, v: number): number {
    const part = this.range >>> n;
    this.low += v * part;
    this.range = part;
    this.shift();
    return v;
  }
  close(): Uint8Array<ArrayBuffer> {
    if (this.low >= 0x100000000) { this.carry(); this.low -= 0x100000000; }
    for (let k = 0; k < 4; k++) { this.out.push(Math.floor(this.low / 0x1000000)); this.low = (this.low % 0x1000000) * 256; }
    // what a reader finds past the end counts as 0
    while (this.out[this.out.length - 1] === 0) this.out.pop();
    return Uint8Array.from(this.out);
  }
}

const size = (a: number) => 32 - Math.clz32(a < 0 ? -a : a);
/** octahedral directions run from -M to M, in steps of 16 */
const M = 2032;
/** Turns the lower half of the octahedron over the upper one, so that no direction near the guess lies across a fold. */
const foldX = (x: number, y: number) => (x < 0 ? -1 : 1) * (M - Math.abs(y));
/** Angle whose cosine is x, near enough (Hastings); only of steps that give the same on every machine. */
function angle(x: number): number {
  const y = Math.min(1, Math.abs(x)), r = Math.sqrt(1 - y) * (1.5707288 + y * (-0.2121144 + y * (0.074261 - y * 0.0187293)));
  return x < 0 ? 3.1415927 - r : r;
}
const f32 = new Float32Array(1), i32 = new Int32Array(f32.buffer);
const bitsOf = (x: number) => { f32[0] = x; return i32[0]; };

/** so many open edges are remembered; each has the places at both ends, the corners there, and the place across */
const KEEP = 31, LONG = 1024;

/** `step` is what places count in */
export function code(io: Coder, to: Page, step: number): void {
  // scans count in finer steps; they have no edges, and their directions came from their faces by size
  const scan = step < 1e-4;
  const { corners, index, spheres, parts, starts } = to, w = new Int32Array(corners.buffer, corners.byteOffset, corners.length / 4);
  const nc = corners.length / 20, clusters = parts.length / 3, writes = io.writes;
  const placeOf = new Int32Array(nc), places = new Int32Array(nc * 3), latest = new Int32Array(nc).fill(-1), before = new Int32Array(nc), beside = new Int32Array(nc);
  // the open edge that leaves a place, the one that comes in
  const leaves = new Int32Array(nc).fill(-1), comes = new Int32Array(nc).fill(-1);
  const edges = new Int32Array(LONG * 5), P = new Int32Array(3), Q = new Int32Array(3);
  const known = writes ? new Map<string, number>() : null;
  const where = (q: number) => `${w[q * 5]},${w[q * 5 + 1]},${w[q * 5 + 2]}`;
  let np = 0, next = 0, open = 0, sort = 0, lastThird = 0, lastOut = 0, lastOld = 0;

  const add = (x: number, y: number, z: number): number => { places[np * 3] = x; places[np * 3 + 1] = y; places[np * 3 + 2] = z; known?.set(`${x},${y},${z}`, np); return np++; };
  /** a place that hangs on nothing */
  const loose = (q: number, near: number, set: number): number => {
    const x = [0, 0, 0];
    let last = 0;
    for (let a = 0; a < 3; a++) {
      const from = near < 0 ? 0 : places[near * 3 + a], d = io.num(LOOSE + ((a * 2 + set) * 16 + last) * NUM, w[q * 5 + a] - from);
      x[a] = from + d;
      last = Math.min(15, size(d));
    }
    return add(x[0], x[1], x[2]);
  };
  /** the place across the edge from a to b, seen from d on its other side */
  const across = (q: number, a: number, b: number, d: number): number => {
    const ax = places[a * 3], ay = places[a * 3 + 1], az = places[a * 3 + 2], bx = places[b * 3] - ax, by = places[b * 3 + 1] - ay, bz = places[b * 3 + 2] - az, dx = places[d * 3] - ax, dy = places[d * 3 + 1] - ay, dz = places[d * 3 + 2] - az;
    const nx = by * dz - bz * dy, ny = bz * dx - bx * dz, nz = bx * dy - by * dx, mx = Math.abs(nx), my = Math.abs(ny), mz = Math.abs(nz);
    // c runs out of the plane
    const c = mx >= my && mx >= mz ? 0 : my >= mz ? 1 : 2, u = (c + 1) % 3, v = (c + 2) % 3;
    const au = places[a * 3 + u], av = places[a * 3 + v], ac = places[a * 3 + c], long = size(Math.max(Math.abs(bx), Math.abs(by), Math.abs(bz)));
    const gu = places[b * 3 + u] - places[d * 3 + u] + au, gv = places[b * 3 + v] - places[d * 3 + v] + av;
    const ru = io.num(ALONG + long * NUM, w[q * 5 + u] - gu), xu = gu + ru;
    const xv = gv + io.num(ASIDE + (long * 3 + Math.min(2, Math.max(0, size(ru) - long + 2))) * NUM, w[q * 5 + v] - gv);
    const nu = u === 0 ? nx : u === 1 ? ny : nz, nv = v === 0 ? nx : v === 1 ? ny : nz, n = c === 0 ? nx : c === 1 ? ny : nz;
    const gc = n ? ac - Math.round((nu * (xu - au) + nv * (xv - av)) / n) : places[b * 3 + c] - places[d * 3 + c] + ac;
    const rc = io.num(OUT + (long * 3 + lastOut) * NUM, w[q * 5 + c] - gc), xc = gc + rc;
    lastOut = Math.min(2, size(rc));
    return add(c === 0 ? xc : u === 0 ? xu : xv, c === 1 ? xc : u === 1 ? xu : xv, c === 2 ? xc : u === 2 ? xu : xv);
  };
  /** which corner at a place: the one the neighbour has (`hint`), another, or -1, a new one */
  const corner = (q: number, p: number, hint: number, set: number): number => {
    let k = 0, c = hint >= 0 ? hint : latest[p];
    const after = (c: number) => { let n = c === hint ? latest[p] : before[c]; if (n === hint && n >= 0) n = before[n]; return n; };
    if (io.bit(OTHER + set, q >= next ? 1 : 0)) return -1;
    for (;;) {
      const n = after(c);
      if (n < 0 || !io.bit(WHICH + set * 8 + Math.min(k++, 7), c === q ? 0 : 1)) return c;
      c = n;
    }
  };
  const old = (p: number, set: number) => (lastOld += io.num(OLD + set * NUM, p - lastOld));

  let t = 0, group = 0, finer = 0;
  for (let c = 0; c < clusters; c++) {
    if (!c || io.bit(GROUP, starts[group] === c ? 1 : 0)) starts[group++] = c;
    const count = io.tree(COUNT, 7, parts[c * 3 + 2] / 3) * 3, end = t + count, first = t;
    parts[c * 3 + 1] = t;
    parts[c * 3 + 2] = count;
    for (; t < end; t += 3) {
      let hit = KEEP, turn = 0;
      if (writes) {
        for (let k = 0; k < 3; k++) { Q[k] = index[t + k]; P[k] = Q[k] < next ? placeOf[Q[k]] : (known!.get(where(Q[k])) ?? -1); }
        find: for (let e = 0; e < Math.min(open, KEEP); e++) for (let r = 0; r < 3; r++) if (edges[(open - 1 - e) * 5 + 1] === P[r] && edges[(open - 1 - e) * 5] === P[(r + 1) % 3]) { hit = e; turn = r; break find; }
      }
      hit = io.tree(EDGE + sort * 32, 5, hit);
      sort = hit === KEEP ? 2 : hit ? 1 : 0;
      if (hit < KEEP) {
        turn = io.tree(TURN + (hit ? 4 : 0), 2, turn);
        const e = (open - 1 - hit) * 5, i = turn, j = (turn + 1) % 3, k = (turn + 2) % 3, pa = edges[e + 1], pb = edges[e], qa = edges[e + 3], qb = edges[e + 2], d = edges[e + 4];
        open--;
        for (let n = e; n < open * 5; n++) edges[n] = edges[n + 5];
        P[i] = pa; P[j] = pb;
        Q[i] = corner(Q[i], pa, qa, 1);
        const fresh = Q[i] < 0 ? 1 : 0;
        Q[j] = corner(Q[j], pb, qb, 2 + fresh);
        const guess = leaves[pa], other = comes[pb];
        lastThird = io.tree(THIRD + lastThird * 4, 2, P[k] < 0 ? 0 : P[k] === guess ? 1 : P[k] === other ? 2 : 3);
        if (!lastThird) { P[k] = across(Q[k], pa, pb, d); Q[k] = -1; }
        else { P[k] = lastThird === 1 ? guess : lastThird === 2 ? other : old(P[k], 0); Q[k] = corner(Q[k], P[k], -1, 4 + fresh + (Q[j] < 0 ? 1 : 0)); }
      } else for (let k = 0; k < 3; k++) {
        if (io.bit(FREE + k, P[k] < 0 ? 1 : 0)) { P[k] = loose(Q[k], k ? P[k - 1] : np - 1, k ? 1 : 0); Q[k] = -1; }
        else { P[k] = old(P[k], 1); Q[k] = corner(Q[k], P[k], -1, 8); }
      }
      // new corners count up along the triangle, wherever it hangs; hardly ever down
      let fresh = 0;
      for (let k = 0; k < 3; k++) if (Q[k] < 0) fresh++;
      const back = fresh > 1 && io.bit(BACK, Math.max(index[t], index[t + 1], index[t + 2]) === index[t + (Q[0] < 0 ? 0 : 1)] ? 1 : 0);
      for (let n = 0; n < 3; n++) {
        const k = back ? 2 - n : n;
        if (Q[k] >= 0) continue;
        const p = P[k];
        if (writes && index[t + k] !== next) throw new Error('corners out of order');
        placeOf[next] = p; before[next] = latest[p]; latest[p] = next;
        for (let a = 0; a < 3; a++) w[next * 5 + a] = places[p * 3 + a];
        Q[k] = next++;
      }
      const low = Math.min(Q[0], Q[1], Q[2]);
      for (let k = 0; k < 3; k++) {
        index[t + k] = Q[k];
        // the corner of this triangle that came just before
        if (Q[k] >= next - 3 && !beside[Q[k]]) { const x = Q[(k + 1) % 3], y = Q[(k + 2) % 3]; beside[Q[k]] = 1 + (Q[k] === low ? -1 : x < Q[k] && (y > Q[k] || x > y) ? x : y); }
      }
      for (let k = 0; k < 3; k++) {
        const x = P[k], y = P[(k + 1) % 3];
        if (leaves[y] === x || comes[x] === y) { if (leaves[y] === x) leaves[y] = -1; if (comes[x] === y) comes[x] = -1; }
        else { leaves[x] = y; comes[y] = x; }
        if (hit < KEEP && k === turn) continue;
        if (open === LONG) { edges.copyWithin(0, (LONG - KEEP) * 5); open = KEEP; }
        const e = open++ * 5;
        edges[e] = x; edges[e + 1] = y; edges[e + 2] = Q[k]; edges[e + 3] = Q[(k + 1) % 3]; edges[e + 4] = P[(k + 2) % 3];
      }
    }
    // what it refines to, and the ball around it, which clusters of one origin share
    if (io.bit(LEAF, parts[c * 3] < 0 ? 1 : 0)) parts[c * 3] = -1;
    else finer = parts[c * 3] = finer + io.num(FINER, parts[c * 3] - finer);
    if (io.bit(SAME, c && [0, 1, 2, 3].every((a) => bitsOf(spheres[c * 4 + a]) === bitsOf(spheres[c * 4 - 4 + a])) ? 1 : 0)) { spheres.copyWithin(c * 4, c * 4 - 4, c * 4); continue; }
    let wide = 0;
    for (let a = 0; a < 3; a++) {
      let lo = 2 ** 31, hi = -(2 ** 31);
      for (let i = first; i < end; i++) { const x = w[index[i] * 5 + a]; if (x < lo) lo = x; if (x > hi) hi = x; }
      wide += (hi - lo) * (hi - lo);
      put(a, ((lo + hi) / 2) * step);
    }
    put(3, (Math.sqrt(wide) / 2) * step);
    function put(a: number, guess: number) {
      const g = bitsOf(guess), d = (bitsOf(spheres[c * 4 + a]) - g) | 0;
      i32[0] = g + (io.num(BALL + a * NUM, d >> 8) << 8) + io.raw(8, d & 255);
      spheres[c * 4 + a] = f32[0];
    }
  }
  starts[starts.length - 1] = clusters;

  // which way the faces around each corner look, and how much they differ
  const N = new Float64Array(nc * 4);
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2], ex = w[b * 5] - w[a * 5], ey = w[b * 5 + 1] - w[a * 5 + 1], ez = w[b * 5 + 2] - w[a * 5 + 2], fx = w[c * 5] - w[a * 5], fy = w[c * 5 + 1] - w[a * 5 + 1], fz = w[c * 5 + 2] - w[a * 5 + 2];
    const nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx, l = Math.sqrt(nx * nx + ny * ny + nz * nz);
    let wa = 1, wb = 1, wc = 1;
    if (!scan) {
      if (!l) continue;
      const gx = fx - ex, gy = fy - ey, gz = fz - ez, e = Math.sqrt(ex * ex + ey * ey + ez * ez), f = Math.sqrt(fx * fx + fy * fy + fz * fz), g = Math.sqrt(gx * gx + gy * gy + gz * gz);
      wa = angle((ex * fx + ey * fy + ez * fz) / (e * f)) / l; wb = angle(-(ex * gx + ey * gy + ez * gz) / (e * g)) / l; wc = angle((fx * gx + fy * gy + fz * gz) / (f * g)) / l;
    }
    N[a * 4] += nx * wa; N[a * 4 + 1] += ny * wa; N[a * 4 + 2] += nz * wa; N[a * 4 + 3] += l * wa;
    N[b * 4] += nx * wb; N[b * 4 + 1] += ny * wb; N[b * 4 + 2] += nz * wb; N[b * 4 + 3] += l * wb;
    N[c * 4] += nx * wc; N[c * 4 + 1] += ny * wc; N[c * 4 + 2] += nz * wc; N[c * 4 + 3] += l * wc;
  }
  const h = new Int16Array(corners.buffer, corners.byteOffset, corners.length / 2);
  let stayed = 0, plain = 0;
  for (let q = 0; q < nc; q++) {
    const r = beside[q] - 1, nx = N[q * 4], ny = N[q * 4 + 1], nz = N[q * 4 + 2], l = Math.sqrt(nx * nx + ny * ny + nz * nz), all = N[q * 4 + 3], o = q * 10 + 6;
    const bend = all > 0 ? 1 - l / all : 1, b = bend < 1e-7 ? 0 : bend < 1e-5 ? 1 : bend < 1e-4 ? 2 : bend < 3e-4 ? 3 : bend < 1e-3 ? 4 : bend < 3e-3 ? 5 : bend < 1e-2 ? 6 : bend < 3e-2 ? 7 : bend < 0.1 ? 8 : 9;
    const stay = io.bit(STAY + (r < 0 ? 8 : stayed) * 16 + b, r >= 0 && h[o] === h[r * 10 + 6] && h[o + 1] === h[r * 10 + 7] ? 1 : 0);
    stayed = ((stayed << 1) | stay) & 7;
    if (stay) { h[o] = h[r * 10 + 6]; h[o + 1] = h[r * 10 + 7]; }
    else {
      const s = Math.abs(nx) + Math.abs(ny) + Math.abs(nz);
      let gx = s ? Math.round((nx / s) * M) : 0, gy = s ? Math.round((ny / s) * M) : 0, x = h[o] >> 4, y = h[o + 1] >> 4, over = 0;
      if (nz < 0) {
        // the guess is on the lower half anyway, and stays as it is when that is turned over; a few directions on the rim do not come back
        const x1 = foldX(x, y), y1 = foldX(y, x);
        over = 1 - io.bit(FOLD, foldX(x1, y1) === x && foldX(y1, x1) === y ? 0 : 1);
        if (over) { x = x1; y = y1; } else { const g = foldX(gx, gy); gy = foldX(gy, gx); gx = g; }
      }
      const dx = io.num(TILT + (Math.min(3, Math.max(0, (size(Math.min(l, 2 ** 31)) - 8) >> 2)) * 16 + b) * NUM, x - gx);
      const dy = io.num(LEAN + (b * 16 + Math.min(15, size(dx))) * NUM, y - gy);
      x = gx + dx; y = gy + dy;
      h[o] = (over ? foldX(x, y) : x) << 4;
      h[o + 1] = (over ? foldX(y, x) : y) << 4;
    }
    const f = r >= 0 ? r : q - 1, at = q * 5 + 4;
    const eq = io.bit(PLAIN + (r < 0 ? 8 : plain), f >= 0 && w[at] === w[f * 5 + 4] ? 1 : 0);
    plain = ((plain << 1) | eq) & 7;
    if (eq) { w[at] = w[f * 5 + 4]; continue; }
    let last = 0;
    for (let a = 0; a < 4; a++) {
      const from = f < 0 ? 0 : corners[f * 20 + 16 + a], d = io.num(COLOUR + (a * 9 + last) * NUM, ((corners[q * 20 + 16 + a] - from) << 24) >> 24);
      corners[q * 20 + 16 + a] = from + d;
      last = Math.min(8, size(d));
    }
  }
}
