/**
 * Bakes how daylight, lamps and the sun fill the inside of the cathedral, or with `prunksaal` of the State Hall, by following rays through its model; writes public/data/dom-light.bin or prunksaal/light.bin.
 *   node scripts/bake_dom_light.mjs [prunksaal] [quick] [lamps] [holes|backs]      holes: only lists where one can see out;  backs: what is seen from behind;  lamps: only these anew, the rest stays as it is in the file
 * Of the lamps only what walls throw back: their own light is reckoned on the spot, see LIGHT in naveShader.ts.
 * After scripts/bake_dom_shape.mjs, when walls, windows or lamps have moved.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { gunzipSync, gzipSync } from 'node:zlib';
import * as THREE from 'three';
import { stands } from '../src/geometry/dom/statues';
import { type Triangles, triangles } from './shape';
import type { Figure, Light } from '../src/geometry/dom/insideKit';
import { DOM } from '../src/geometry/dom/hall';
import { HALL } from '../src/geometry/prunksaal/hall';
import { SHEET } from '../src/geometry/prunksaal/books';
import { sunAt } from '../src/render/sky';

type Grid = readonly number[];
const LIBRARY = process.argv.includes('prunksaal') || (!isMainThread && workerData.library), hall = LIBRARY ? HALL : DOM, STUFF = hall.stuff;
const BOX = hall.box;
/** what is particular to each: the open door, as the axis it lies across, its place there, which way is out, its middle along the other, half its width, its top; how the hall lies in the city, in degrees; places from which `holes` looks */
const { door, turn, eyes } = LIBRARY
  ? { door: { across: 2, at: 10.1, out: 1, mid: -29.6, half: 1.7, top: 3.8 }, turn: 127, eyes: () => [[-49, 6], [-49, 11], [-45, 13], [-42, 10.7], [-42, 14], [-47, 2], [-42, 2], [-36, 2], [-30, 2], [-29, 4], [-35, 11], [-30, 11], [-30, 15], [-26, 21], [-15, 11], [-15, 15], [-15, 24], [0, 11], [0, 16], [0, 22], [0, 30], [15, 11], [15, 20], [26, 11], [30, 16], [35, 24]].flatMap(([x, y]) => (x < -39 ? [-8, -4.4, 0] : x === 0 ? [-15, -8, 1.6, 8, 15] : y < 5 ? [-6, 0, 6] : [-4, 0, 4]).map((z) => [x, y, z])) }
  : { door: { across: 0, at: -30.6, out: -1, mid: 0.8, half: 1.05, top: 5.2 }, turn: -35, eyes: null };
/** whether a ray that meets nothing left by the door */
const leaves = (x: number, y: number, z: number, X: number, Y: number, Z: number, slack = 0) => {
  const [o, d, b, e] = door.across ? [z, Z, x, X] : [x, X, z, Z], q = (door.at - o) / d;
  return d * door.out > 0 && (o - door.at) * door.out < 0 && Math.abs(b + e * q - door.mid) < door.half + slack && y + Y * q < door.top + slack;
};
/** a place from which more than this share of the rays meets the back of something lies in a wall */
const HOLLOW = LIBRARY ? 0.16 : 0.3;
const shared = (n: number) => new Float32Array(new SharedArrayBuffer(n * 4));

interface Scene { tri: Float32Array; nor: Float32Array; col: Float32Array; /** 1: glass */ open: Uint8Array; box: Float32Array; kid: Int32Array; order: Int32Array; lights: Light[] }

/** what a surface throws back, of its colour */
const BACK: Record<string, number> = { gilt: 0.7, brass: 0.6, iron: 0.4, plaster: 1, plain: 0.92, block: 0.92, paint: 0.25, script: 0.4, leaf: 0.6 };
const FLOOR_COLOR = [0.42, 0.29, 0.22], CHOIR_COLOR = [0.3, 0.29, 0.27];
/** what the lighting pass takes from pictures or draws by itself has these colours on the whole */
const PLAIN_COLOR: Record<string, number[]> = LIBRARY ? { fresco: [0.40, 0.33, 0.25], slab: [0.37, 0.29, 0.22], glass: [0.86, 0.88, 0.87], book: [0, 1, 2].map((a) => SHEET.spines.reduce((s, q) => s + q.color[a], 0) / SHEET.spines.length) } : { glass: [0.62, 0.68, 0.69], stained: [0.20, 0.13, 0.15] };

async function gather(root: string): Promise<Scene> {
  const from = (f: string, error: number) => triangles(`${root}/public/data/${f}.twg`, error);
  const plan = JSON.parse(readFileSync(`${root}/public/data/${hall.files.shapes}scene.json`, 'utf8')) as { lights: Light[]; figures: Figure[]; pictures: number[]; indices?: number[] };
  const things: Array<{ s: Triangles; place?: THREE.Matrix4; tint?: THREE.Vector4 }> = [{ s: await from(`${hall.files.shapes}stone`, 0.02) }, { s: await from(`${hall.files.shapes}panes`, 0.02) }];
  for (const { name, turns } of hall.files.more ?? []) { const s = await from(`${hall.files.shapes}${name}`, 0.02); for (const [x, z] of turns) things.push({ s, place: new THREE.Matrix4().makeScale(x, 1, z) }); }
  const scans = new Map<string, Triangles>();
  for (const f of stands(plan.figures)) {
    if (!scans.has(f.scan)) scans.set(f.scan, await from(`scans/${f.scan}`, 0.03));
    things.push({ s: scans.get(f.scan)!, place: f.place, tint: f.tint });
  }
  // place, normal, place on the sheet, stuff, brightness
  const P = plan.pictures, W = 10, corners = P.length / W;
  things.push({ s: { pos: Float32Array.from({ length: corners * 3 }, (_, i) => P[Math.floor(i / 3) * W + (i % 3)]), nor: Float32Array.from({ length: corners * 3 }, (_, i) => P[Math.floor(i / 3) * W + 3 + (i % 3)]), index: plan.indices ? Uint32Array.from(plan.indices) : Uint32Array.from({ length: corners }, (_, i) => i),
    col: Uint8Array.from({ length: corners * 4 }, (_, i) => { const o = Math.floor(i / 4) * W; return i % 4 === 3 ? P[o + 8] : Math.sqrt(P[o + 9]) * 255; }), lo: [], hi: [] } });
  const n = things.reduce((m, { s }) => m + s.index.length / 3, 0);
  const [tri, nor, col] = [shared(n * 9), shared(n * 3), shared(n * 3)];
  const open = new Uint8Array(new SharedArrayBuffer(n));
  let t = 0;
  const v = new THREE.Vector3();
  for (const { s, place, tint } of things) for (let i = 0; i < s.index.length; i += 3, t++) {
    const c = [0, 0, 0], m = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const q = s.index[i + k];
      v.fromArray(s.pos, q * 3);
      if (place) v.applyMatrix4(place);
      v.toArray(tri, t * 9 + k * 3);
      v.fromArray(s.nor, q * 3);
      if (place) v.transformDirection(place);
      m[0] += v.x; m[1] += v.y; m[2] += v.z;
      for (let a = 0; a < 3; a++) c[a] += tint ? tint.getComponent(a) / 3 : (s.col[q * 4 + a] / 255) ** 2 / 3;
    }
    const l = Math.hypot(...m) || 1;
    const stuff = STUFF[tint ? tint.w : s.col[s.index[i] * 4 + 3]];
    for (let a = 0; a < 3; a++) {
      nor[t * 3 + a] = m[a] / l;
      col[t * 3 + a] = stuff === 'floor' ? (c[0] > 0.5 ? FLOOR_COLOR : CHOIR_COLOR)[a] : PLAIN_COLOR[stuff] ? PLAIN_COLOR[stuff][a] : stuff === 'flame' || stuff === 'lamp' ? 0 : Math.min(0.9, c[a] * (BACK[stuff] ?? 0.85));
    }
    open[t] = stuff === 'glass' || stuff === 'stained' ? 1 : 0;
  }
  // boxes in boxes, split where it costs least
  const order = new Int32Array(new SharedArrayBuffer(n * 4)).map((_, i) => i);
  const mid = new Float32Array(n * 3), lo = new Float32Array(n * 3), hi = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) {
    const [x, y, z] = [tri[i * 9 + a], tri[i * 9 + 3 + a], tri[i * 9 + 6 + a]];
    lo[i * 3 + a] = Math.min(x, y, z);
    hi[i * 3 + a] = Math.max(x, y, z);
    mid[i * 3 + a] = (lo[i * 3 + a] + hi[i * 3 + a]) / 2;
  }
  const box = shared(n * 2 * 6), kid = new Int32Array(new SharedArrayBuffer(n * 2 * 8));
  let nodes = 1;
  const todo: Array<[number, number, number]> = [[0, 0, n]];
  const BINS = 12;
  while (todo.length) {
    const [me, from, to] = todo.pop()!;
    const b = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9], c = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9];
    for (let i = from; i < to; i++) for (let a = 0; a < 3; a++) {
      const o = order[i] * 3 + a;
      b[a] = Math.min(b[a], lo[o]); b[a + 3] = Math.max(b[a + 3], hi[o]);
      c[a] = Math.min(c[a], mid[o]); c[a + 3] = Math.max(c[a + 3], mid[o]);
    }
    box.set(b, me * 6);
    let best = Infinity, axis = -1, cut = 0;
    if (to - from > 4) for (let a = 0; a < 3; a++) {
      const w = c[a + 3] - c[a];
      if (w < 1e-6) continue;
      const bins = Array.from({ length: BINS }, () => ({ n: 0, b: [9e9, 9e9, 9e9, -9e9, -9e9, -9e9] }));
      for (let i = from; i < to; i++) {
        const o = order[i] * 3, q = bins[Math.min(BINS - 1, Math.floor(((mid[o + a] - c[a]) / w) * BINS))];
        q.n++;
        for (let e = 0; e < 3; e++) { q.b[e] = Math.min(q.b[e], lo[o + e]); q.b[e + 3] = Math.max(q.b[e + 3], hi[o + e]); }
      }
      const sweep = (list: typeof bins) => { const g = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]; let m = 0; return list.map((q) => { m += q.n; for (let e = 0; e < 3; e++) { g[e] = Math.min(g[e], q.b[e]); g[e + 3] = Math.max(g[e + 3], q.b[e + 3]); } const [x, y, z] = [g[3] - g[0], g[4] - g[1], g[5] - g[2]]; return m ? m * (x * y + y * z + z * x) : 0; }); };
      const l = sweep(bins), r = sweep([...bins].reverse()).reverse();
      for (let s = 0; s + 1 < BINS; s++) if (l[s] && r[s + 1] && l[s] + r[s + 1] < best) [best, axis, cut] = [l[s] + r[s + 1], a, c[a] + (w * (s + 1)) / BINS];
    }
    if (axis < 0) { kid[me * 2] = -from - 1; kid[me * 2 + 1] = to - from; continue; }
    let i = from, j = to - 1;
    while (i <= j) { if (mid[order[i] * 3 + axis] < cut) i++; else { const q = order[i]; order[i] = order[j]; order[j--] = q; } }
    if (i === from || i === to) i = (from + to) >> 1;
    kid[me * 2] = nodes; kid[me * 2 + 1] = nodes + 1;
    todo.push([nodes, from, i], [nodes + 1, i, to]);
    nodes += 2;
  }
  return { tri, nor, col, open, box: box.slice === undefined ? box : box, kid, order, lights: plan.lights };
}

/** nearest hit; `glass`: panes count */
function tracer({ tri, open, box, kid, order }: Scene) {
  const stack = new Int32Array(96);
  let far = 0;
  const cast = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, most: number, glass: boolean, any = false): number => {
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    let best = -1;
    far = most;
    let s = 0;
    stack[s++] = 0;
    while (s) {
      const q = stack[--s], b = q * 6;
      let a = (box[b] - ox) * ix, c = (box[b + 3] - ox) * ix;
      let lo = Math.min(a, c), hi = Math.max(a, c);
      a = (box[b + 1] - oy) * iy; c = (box[b + 4] - oy) * iy;
      lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c));
      a = (box[b + 2] - oz) * iz; c = (box[b + 5] - oz) * iz;
      lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c));
      if (hi < Math.max(lo, 0) || lo > far) continue;
      const k = kid[q * 2];
      if (k > 0) { stack[s++] = k; stack[s++] = kid[q * 2 + 1]; continue; }
      if (k === 0) continue;
      for (let i = -k - 1, e = i + kid[q * 2 + 1]; i < e; i++) {
        const t = order[i];
        if (!glass && open[t]) continue;
        const o = t * 9;
        const ax = tri[o], ay = tri[o + 1], az = tri[o + 2];
        const ux = tri[o + 3] - ax, uy = tri[o + 4] - ay, uz = tri[o + 5] - az, vx = tri[o + 6] - ax, vy = tri[o + 7] - ay, vz = tri[o + 8] - az;
        const px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx;
        const det = ux * px + uy * py + uz * pz;
        if (Math.abs(det) < 1e-12) continue;
        const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az;
        const u = (tx * px + ty * py + tz * pz) * inv;
        if (u < 0 || u > 1) continue;
        const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux;
        const v = (dx * qx + dy * qy + dz * qz) * inv;
        if (v < 0 || u + v > 1) continue;
        const w = (vx * qx + vy * qy + vz * qz) * inv;
        if (w > 1e-3 && w < far) { far = w; best = t; if (any) return t; }
      }
    }
    return best;
  };
  return { cast, far: () => far };
}

/** Looks through the walls from many places inside and lists where one can see out other than through glass: x, y, d, share of rays, wideness in metres. */
function holes(scene: Scene): number {
  const { cast, far } = tracer(scene), found = new Map<string, { n: number; at: number[]; lo: number[]; hi: number[] }>();
  let seed = 7, rays = 0, out = 0;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const from: number[][] = eyes?.() ?? [];
  if (!eyes) for (const x of [-26, -20, -15.5, -8, -3.6, 4, 10, 16, 22, 25.5, 31, 38, 44, 51, 57, 62]) for (const d of [-26, -12, 0, 12, 26]) for (const y of [2, 7, 12, 17]) from.push([x + rnd(), y, 0.8 + d + rnd()]);
  for (const [x, y, z] of from) {
    // only from places with a floor and a vault
    if (cast(x, y, z, 0.001, -1, 0.001, 200, true) < 0 || cast(x, y, z, 0.001, 1, 0.001, 200, true) < 0) continue;
    const miss: number[][] = [];
    for (let i = 0; i < 40000; i++) {
      const c = 1 - 2 * ((i + rnd()) / 40000), a = i * GOLD, r = Math.sqrt(1 - c * c), v = [Math.cos(a) * r, c, Math.sin(a) * r];
      rays++;
      if (cast(x, y, z, v[0], v[1], v[2], 200, true) < 0) miss.push(v);
    }
    if (miss.length > 4000) continue; // stands outside
    for (const v of miss) {
      // the open door
      if (leaves(x, y, z, v[0], v[1], v[2], 0.3)) continue;
      out++;
      const near: number[] = [];
      for (let q = 1; q < 25; q++) { const e = 0.004 * q, w = v.map((b) => b + (rnd() - 0.5) * e); if (cast(x, y, z, w[0], w[1], w[2], 200, true) >= 0) near.push(far()); }
      const l = near.sort((a, b) => a - b)[near.length >> 1] ?? 0, p = [x + v[0] * l, y + v[1] * l, z + v[2] * l - (LIBRARY ? 0 : 0.8)], key = p.map((b) => Math.round(b / 1.5)).join();
      const h = found.get(key);
      if (h) { h.n++; p.forEach((b, e) => { h.lo[e] = Math.min(h.lo[e], b); h.hi[e] = Math.max(h.hi[e], b); h.at[e] += b; }); } else found.set(key, { n: 1, at: [...p], lo: [...p], hi: [...p] });
    }
  }
  for (const h of [...found.values()].sort((a, b) => b.n - a.n).slice(0, 80)) console.log(`${String(h.n).padStart(6)}  x ${h.lo[0].toFixed(2)}…${h.hi[0].toFixed(2)}  y ${h.lo[1].toFixed(2)}…${h.hi[1].toFixed(2)}  d ${h.lo[2].toFixed(2)}…${h.hi[2].toFixed(2)}`);
  console.log(`${out} of ${rays} rays get out, at ${found.size} places`);
  return out;
}

/** Lists what is seen from behind out of the same places: such a face is lit as if it looked the other way. */
function backs(scene: Scene) {
  const { cast } = tracer(scene), found = new Map<string, { n: number; p: number[] }>(), { nor, col, tri } = scene;
  let all = 0, bad = 0;
  const behind = (x: number, y: number, z: number, i: number, n: number) => {
    const c = 1 - (2 * (i + 0.5)) / n, a = i * GOLD, r = Math.sqrt(1 - c * c), v = [Math.cos(a) * r, c, Math.sin(a) * r], t = cast(x, y, z, v[0], v[1], v[2], 200, true);
    return t < 0 || scene.open[t] ? -1 : nor[t * 3] * v[0] + nor[t * 3 + 1] * v[1] + nor[t * 3 + 2] * v[2] < 0.12 ? -2 : t;
  };
  for (const [x, y, z] of eyes?.() ?? []) for (let i = 0, wall = 0; i < 60000; i++) {
    // some of the places are in a wall
    if (!i) { for (let q = 0; q < 400; q++) wall += behind(x, y, z, q, 400) > -1 ? 1 : 0; if (wall > 60) break; }
    const t = behind(x, y, z, i, 60000);
    if (t === -1) continue;
    all++;
    if (t === -2) continue;
    bad++;
    const p = [0, 1, 2].map((e) => (tri[t * 9 + e] + tri[t * 9 + 3 + e] + tri[t * 9 + 6 + e]) / 3), key = `${p.map((q) => Math.round(q)).join()} ${[0, 1, 2].map((e) => Math.sqrt(col[t * 3 + e]).toFixed(2)).join()}`, f = found.get(key);
    if (f) f.n++; else found.set(key, { n: 1, p });
  }
  for (const [key, f] of [...found].sort((a, b) => b[1].n - a[1].n).slice(0, 70)) console.log(String(f.n).padStart(6), f.p.map((q) => q.toFixed(2)).join('  '), key.split(' ')[1]);
  console.log(`${bad} of ${all} rays meet the back of something, at ${found.size} places`);
}

/** mean light per place and the way it comes from, as `fall` in naveShader.ts reads it */
class Field {
  constructor(readonly n: Grid, readonly light: Float32Array, readonly dir: Float32Array, readonly known: Uint8Array) {}
  static blank(n: Grid) { const m = n[0] * n[1] * n[2]; return new Field(n, shared(m * 3), shared(m * 3), new Uint8Array(new SharedArrayBuffer(m))); }
  /** what falls on a face over pi */
  at(x: number, y: number, z: number, nx: number, ny: number, nz: number, out: number[]) {
    const { n, light, dir, known } = this;
    const g = [((x - BOX.from[0]) / BOX.size[0]) * n[0] - 0.5, ((y - BOX.from[1]) / BOX.size[1]) * n[1] - 0.5, ((z - BOX.from[2]) / BOX.size[2]) * n[2] - 0.5];
    const i = g.map(Math.floor), f = g.map((v, a) => v - i[a]);
    let r = 0, e = 0, b = 0, dx = 0, dy = 0, dz = 0, w = 0;
    for (let q = 0; q < 8; q++) {
      const c = [i[0] + (q & 1), i[1] + ((q >> 1) & 1), i[2] + (q >> 2)];
      if (c.some((v, a) => v < 0 || v >= n[a])) continue;
      const o = c[0] + n[0] * (c[1] + n[1] * c[2]);
      if (!known[o]) continue;
      const k = (q & 1 ? f[0] : 1 - f[0]) * (q & 2 ? f[1] : 1 - f[1]) * (q & 4 ? f[2] : 1 - f[2]) + 1e-4;
      r += light[o * 3] * k; e += light[o * 3 + 1] * k; b += light[o * 3 + 2] * k;
      dx += dir[o * 3] * k; dy += dir[o * 3 + 1] * k; dz += dir[o * 3 + 2] * k;
      w += k;
    }
    if (!w) { out[0] = out[1] = out[2] = 0; return; }
    dx /= w; dy /= w; dz /= w;
    const l = Math.min(0.98, Math.hypot(dx, dy, dz)), c = l > 1e-4 ? (nx * dx + ny * dy + nz * dz) / l : 0;
    const p = 1 + 2 * l, a = (1 - l) / (1 + l), s = (a + (1 - a) * (p + 1) * Math.pow(Math.max(0, 0.5 + 0.5 * c), p)) / w;
    out[0] = r * s; out[1] = e * s; out[2] = b * s;
  }
}
/** places in walls get the light of their neighbours */
function spread(f: Field, steps = 2) {
  const { n, light, dir, known } = f;
  for (let s = 0; s < steps; s++) {
    const was = known.slice();
    for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) {
      const o = x + n[0] * (y + n[1] * z);
      if (was[o]) continue;
      let w = 0;
      const sum = [0, 0, 0, 0, 0, 0];
      for (let q = 0; q < 27; q++) {
        const [a, b, c] = [x + (q % 3) - 1, y + (Math.floor(q / 3) % 3) - 1, z + Math.floor(q / 9) - 1];
        if (a < 0 || b < 0 || c < 0 || a >= n[0] || b >= n[1] || c >= n[2]) continue;
        const p = a + n[0] * (b + n[1] * c);
        if (!was[p]) continue;
        const k = 1 / ((a - x) ** 2 + (b - y) ** 2 + (c - z) ** 2);
        for (let e = 0; e < 3; e++) { sum[e] += light[p * 3 + e] * k; sum[e + 3] += dir[p * 3 + e] * k; }
        w += k;
      }
      if (!w) continue;
      known[o] = 1;
      for (let e = 0; e < 3; e++) { light[o * 3 + e] = sum[e] / w; dir[o * 3 + e] = sum[e + 3] / w; }
    }
  }
}

interface Task { scene: Scene; /** direct: what comes from the lamps themselves */ kind: 'sky' | 'lamps' | 'direct' | 'sun'; sun: number[]; n: Grid; rays: number; was: Field; now: Field; from: number; to: number; seed: number }
const GOLD = Math.PI * (3 - Math.sqrt(5));
function run({ scene, kind, sun, n, rays, was, now, from, to, seed }: Task) {
  const { cast, far } = tracer(scene);
  const { nor, col, open, lights } = scene;
  const old = new Field(n, was.light, was.dir, was.known);
  const e = [0, 0, 0];
  const lum = (r: number, g: number, b: number) => 0.3 * r + 0.6 * g + 0.1 * b;
  let s = seed;
  const random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let o = from; o < to; o++) {
    const c = [o % n[0], Math.floor(o / n[0]) % n[1], Math.floor(o / n[0] / n[1])];
    const [x, y, z] = c.map((v, a) => BOX.from[a] + ((v + 0.5) / n[a]) * BOX.size[a]);
    if (y < 0.24) { now.known[o] = 0; continue; }
    const t0 = random() * 6.283, t1 = random();
    let [r, g, b, dx, dy, dz, all, back] = [0, 0, 0, 0, 0, 0, 0, 0];
    const add = (R: number, G: number, B: number, X: number, Y: number, Z: number) => { r += R; g += G; b += B; const l = lum(R, G, B); dx += X * l; dy += Y * l; dz += Z * l; all += l; };
    for (let i = 0; i < rays; i++) {
      // `direct` only needs to know whether it is inside a wall
      const Y = 1 - (2 * (i + t1)) / rays, q = Math.sqrt(Math.max(0, 1 - Y * Y)), a = i * GOLD + t0;
      const [X, Z] = [Math.cos(a) * q, Math.sin(a) * q];
      const t = cast(x, y, z, X, Y, Z, 200, true);
      if (t < 0) {
        // out by the open door
        if (leaves(x, y, z, X, Y, Z)) { if (kind === 'sky') add(0.5, 0.5, 0.5, X, Y, Z); } else back++;
        continue;
      }
      if (kind === 'direct') { if (!open[t] && nor[t * 3] * X + nor[t * 3 + 1] * Y + nor[t * 3 + 2] * Z > 0.05) back++; continue; }
      const f = nor[t * 3] * X + nor[t * 3 + 1] * Y + nor[t * 3 + 2] * Z;
      if (open[t]) { if (kind === 'sky') { const sky = Y > 0.05 ? 1 : 0.55; add(col[t * 3] * sky, col[t * 3 + 1] * sky, col[t * 3 + 2] * sky, X, Y, Z); } continue; }
      if (f > 0.05) back++;
      const k = f > 0 ? -1 : 1, d = far() - 0.02;
      const [hx, hy, hz] = [x + X * d, y + Y * d, z + Z * d];
      const [nx, ny, nz] = [nor[t * 3] * k, nor[t * 3 + 1] * k, nor[t * 3 + 2] * k];
      old.at(hx + nx * 0.6, hy + ny * 0.6, hz + nz * 0.6, nx, ny, nz, e);
      let [R, G, B] = e;
      if (kind === 'sun') {
        const w = nx * sun[0] + ny * sun[1] + nz * sun[2];
        if (w > 0) {
          const block = cast(hx + nx * 0.03, hy + ny * 0.03, hz + nz * 0.03, sun[0], sun[1], sun[2], 200, false, true);
          if (block < 0) {
            const pane = cast(hx + nx * 0.03, hy + ny * 0.03, hz + nz * 0.03, sun[0], sun[1], sun[2], 200, true);
            if (pane >= 0) { R += (col[pane * 3] * w) / Math.PI; G += (col[pane * 3 + 1] * w) / Math.PI; B += (col[pane * 3 + 2] * w) / Math.PI; }
          }
        }
      }
      add(R * col[t * 3], G * col[t * 3 + 1], B * col[t * 3 + 2], X, Y, Z);
    }
    const inv = 1 / rays;
    r *= inv; g *= inv; b *= inv; dx *= inv; dy *= inv; dz *= inv; all *= inv;
    if (kind === 'direct') for (const L of lights) {
      const [X, Y, Z] = [L.at[0] - x, L.at[1] - y, L.at[2] - z];
      const d2 = X * X + Y * Y + Z * Z, d = Math.sqrt(d2);
      if (d > 40 || L.power / d2 < 1e-3) continue;
      let p = (L.power / Math.max(d2, 0.7)) / (4 * Math.PI);
      if (L.aim) {
        const w = [L.aim[0] - L.at[0], L.aim[1] - L.at[1], L.aim[2] - L.at[2]], l = Math.hypot(...w);
        const f = -(X * w[0] + Y * w[1] + Z * w[2]) / (l * d);
        const u = Math.min(1, Math.max(0, (f - L.cone!) / (1 - L.cone!) / 0.5));
        p *= u * u * (3 - 2 * u);
        if (p <= 0) continue;
      }
      const hit = cast(x, y, z, X / d, Y / d, Z / d, d - 0.35, true, true);
      if (hit >= 0) continue;
      const [R, G, B] = L.color.map((v) => v * p);
      r += R; g += G; b += B;
      const l = lum(R, G, B);
      dx += (X / d) * l; dy += (Y / d) * l; dz += (Z / d) * l; all += l;
    }
    now.known[o] = back < rays * HOLLOW ? 1 : 0;
    if (!now.known[o]) { now.light.fill(0, o * 3, o * 3 + 3); now.dir.fill(0, o * 3, o * 3 + 3); continue; }
    now.light.set([r, g, b], o * 3);
    now.dir.set(all > 0 ? [dx / all, dy / all, dz / all] : [0, 0, 0], o * 3);
  }
}

if (!isMainThread) {
  const { scene } = workerData as { scene: Scene };
  parentPort!.on('message', (t: Omit<Task, 'scene'>) => { run({ ...t, scene }); parentPort!.postMessage(1); });
} else {
  const file = fileURLToPath(import.meta.url), root = process.env.ROOT!;
  const quick = process.argv.includes('quick') ? 0.14 : 1;
  const t0 = performance.now();
  const say = (s: string) => console.log(`${((performance.now() - t0) / 1000).toFixed(0)} s  ${s}`);
  const scene = await gather(root);
  say(`${scene.open.length} faces, ${scene.lights.length} lamps`);
  if (process.argv.includes('holes')) { holes(scene); process.exit(); }
  if (process.argv.includes('backs')) { backs(scene); process.exit(); }
  const crew = Array.from({ length: Math.max(2, availableParallelism() - 2) }, () => new Worker(file, { workerData: { scene, library: LIBRARY } }));
  const pass = (t: Omit<Task, 'scene' | 'from' | 'to' | 'seed'>) => {
    const all = t.n[0] * t.n[1] * t.n[2], size = 1500;
    let next = 0;
    return Promise.all(crew.map((w) => new Promise<void>((done, fail) => {
      const more = () => {
        if (next >= all) { w.off('message', more); w.off('error', fail); return done(); }
        w.postMessage({ ...t, from: next, to: Math.min(all, next + size), seed: next * 7 + 1 });
        next += size;
      };
      w.on('message', more);
      w.on('error', fail);
      more();
    })));
  };
  const bake = async (kind: Task['kind'], n: Grid, sun: number[], rays: number, bounces: number) => {
    let [a, b] = [Field.blank(n), Field.blank(n)];
    // the lamps' own light comes on top of every bounce
    const own = kind === 'lamps' ? Field.blank(n) : null;
    if (own) { await pass({ kind: 'direct', n, sun, rays: 60, was: a, now: own }); spread(own); }
    for (let i = 0; i < bounces; i++) {
      if (own) for (let o = 0; o < own.known.length; o++) {
        const l = [own, a].map((f) => (f.known[o] ? 0.3 * f.light[o * 3] + 0.6 * f.light[o * 3 + 1] + 0.1 * f.light[o * 3 + 2] : 0)), all = l[0] + l[1] || 1;
        for (let e = o * 3; e < o * 3 + 3; e++) { a.dir[e] = (own.dir[e] * l[0] + a.dir[e] * l[1]) / all; a.light[e] = own.light[e] + (a.known[o] ? a.light[e] : 0); }
        a.known[o] = own.known[o];
      }
      await pass({ kind, n, sun, rays: Math.round(rays * quick * (i === bounces - 1 ? 1 : 0.3)), was: a, now: b });
      spread(b);
      [a, b] = [b, a];
    }
    return a;
  };
  const byte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const ways = (f: Field) => Uint8Array.from(f.dir, (v) => byte(v * 127.5 + 127.5));
  const out: Uint8Array[] = [];
  const only = process.argv.includes('lamps'), target = `${root}/public/data/${hall.files.light}`, cells = BOX.cells[0] * BOX.cells[1] * BOX.cells[2];
  const old = only ? gunzipSync(readFileSync(target)) : null, sky = old ? 4 + 12 * old.readFloatLE(0) : 0;
  for (const kind of old ? (['lamps'] as const) : (['sky', 'lamps'] as const)) {
    const f = await bake(kind, BOX.cells, [0, 1, 0], 700, 5);
    let most = 0, sum = 0, known = 0;
    f.known.forEach((k, i) => { if (k) { most = Math.max(most, f.light[i * 3 + 1]); sum += f.light[i * 3 + 1]; known++; } });
    say(`${kind}: ${known} places, mean ${(sum / known).toFixed(4)}, most ${most.toFixed(3)}`);
    out.push(new Uint8Array(Uint16Array.from(f.light, (v) => THREE.DataUtils.toHalfFloat(v)).buffer), ways(f));
  }
  if (old) {
    const zip = gzipSync(Buffer.concat([old.subarray(0, sky + 9 * cells), ...out, old.subarray(sky + 18 * cells)]), { level: 9 });
    writeFileSync(target, zip);
    say(`${(zip.length / 1e6).toFixed(2)} MB`);
    process.exit(0);
  }
  // where the sun stands over the year, in the hall's axes
  const TURN = THREE.MathUtils.degToRad(turn);
  const suns: number[][] = [];
  const v = new THREE.Vector3();
  for (const [season, hours] of [['spring', [7, 9, 11, 13, 15, 17, 18.6]], ['summer', [6.5, 12.5, 18]], ['autumn', [8.5, 12.5, 16]], ['winter', [9, 11, 13, 15]]] as const)
    for (const h of hours) {
      sunAt(season, h, v);
      if (v.y < 0.06) continue;
      const d = v.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -TURN).normalize();
      if (suns.some((q) => q[0] * d.x + q[1] * d.y + q[2] * d.z > 0.985)) continue;
      suns.push(d.toArray().map((q) => +q.toFixed(4)));
    }
  if (quick < 1) suns.splice(5);
  for (const sun of suns) {
    const f = await bake('sun', BOX.coarse, sun, 900, 4);
    const px = new Uint8Array(f.known.length * 4);
    let sum = 0, known = 0;
    for (let i = 0; i < f.known.length; i++) {
      const l = 0.3 * f.light[i * 3] + 0.6 * f.light[i * 3 + 1] + 0.1 * f.light[i * 3 + 2];
      for (let a = 0; a < 3; a++) px[i * 4 + a] = byte(f.dir[i * 3 + a] * 127.5 + 127.5);
      px[i * 4 + 3] = byte(Math.sqrt(l * 16) * 255);
      if (f.known[i]) { sum += l; known++; }
    }
    say(`sun ${sun.join(' ')}: mean ${(sum / known).toFixed(5)}`);
    out.push(px);
  }
  const head = new Uint8Array(new Float32Array([suns.length, ...suns.flat()]).buffer);
  const zip = gzipSync(Buffer.concat([head, ...out]), { level: 9 });
  writeFileSync(target, zip);
  say(`${(zip.length / 1e6).toFixed(2)} MB`);
  for (const w of crew) await w.terminate();
}
