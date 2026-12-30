// After scripts/bake_people.py: gives everybody in public/data/people/people.bin a fourth shape between the middle and the coarsest one,
// heads whose light has no folds, and
// measures how far the clothes reach from the middle of the chest, for what is strapped on (`wrap`, read by straps in bodyMesh.ts), and
// puts the triangles in the order in which the graphics card has to work out the fewest corners twice.   node scripts/pack_people.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { MeshoptEncoder as E, MeshoptSimplifier as S } from 'meshoptimizer';

await Promise.all([E.ready, S.ready]);
/** triangles of the new shape: body, head, strands of hair */
const BETWEEN = [720, 560, 90];
/** triangles of the head in the second and the third shape: both anew from the finest, so that a cheek keeps its even light and gets no folds */
const HEADS = { 1: 1100, 2: 560 };
const file = 'public/data/people/people.bin', raw = await readFile(file), buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
const n = new Uint32Array(buf, 0, 1)[0], table = JSON.parse(Buffer.from(buf, 4, n).toString());
const corners = new Uint32Array(buf, 4 + n, table.corners * 4), rows = new Uint16Array(buf, 4 + n + table.corners * 16, table.indices);
const s16 = (v) => ((v & 65535) << 16) >> 16;
const s8 = (v) => ((v & 255) << 24) >> 24;
const out = [];
let at = 0;
/** corners worked out per triangle with a card that remembers the last 24 */
const cost = (index) => { const last = []; let c = 0; for (const i of index) if (!last.includes(i)) { c++; last.push(i); if (last.length > 24) last.shift(); } return (3 * c) / index.length; };
const sums = [];
const HIP = { man: 0.915, woman: 0.865, child: 0.6 };
/** ways to look from there: from straight ahead round to the back, both sides alike, and from down to up */
const ROUND = 13, UP = 17;
/** 224 bytes: how far in each of these ways, 400 a metre; then how high the middle is, 128 a metre, and how far in front, 512 a metre from 128 */
function wrap(p, index, xyz, layer, bone) {
  const out = new Uint8Array(224), hip = HIP[p.kind];
  const y = out[221] = Math.round((hip + (p.joints.shoulder[1] - hip) * 0.6) * 128);
  let lo = 9, hi = -9;
  for (let i = 0; i < bone.length; i++) if (bone[i] === 0 && layer[i] < 2 && Math.abs(xyz[i * 3 + 1] - y / 128) < 0.05 && Math.abs(xyz[i * 3]) < 0.1) { lo = Math.min(lo, xyz[i * 3 + 2]); hi = Math.max(hi, xyz[i * 3 + 2]); }
  const z = out[222] = Math.round(((lo + hi) / 2) * 512 + 128), C = [0, y / 128, (z - 128) / 512];
  /** the outermost cloth in that way, or skin where there is none */
  const reach = (d, limbs) => {
    let far = 0;
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [index[i], index[i + 1], index[i + 2]], limb = bone[a] === 3 || bone[a] === 4;
      if (layer[a] > 1 || (bone[a] !== 0 && bone[a] !== 5 && !(limbs && limb))) continue;
      const v = (n) => [xyz[n * 3] - C[0], xyz[n * 3 + 1] - C[1], xyz[n * 3 + 2] - C[2]], [A, B, D] = [v(a), v(b), v(c)];
      const e = B.map((x, k) => x - A[k]), f = D.map((x, k) => x - A[k]), h = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], det = e[0] * h[0] + e[1] * h[1] + e[2] * h[2];
      if (Math.abs(det) < 1e-12) continue;
      const u = -(A[0] * h[0] + A[1] * h[1] + A[2] * h[2]) / det;
      if (u < 0 || u > 1) continue;
      const q = [-A[1] * e[2] + A[2] * e[1], -A[2] * e[0] + A[0] * e[2], -A[0] * e[1] + A[1] * e[0]], w = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det;
      if (w < 0 || u + w > 1) continue;
      far = Math.max(far, (f[0] * q[0] + f[1] * q[1] + f[2] * q[2]) / det);
    }
    return far;
  };
  for (let j = 0; j < UP; j++) for (let i = 0; i < ROUND; i++) {
    const a = (i / (ROUND - 1)) * Math.PI, e = (j / (UP - 1) - 0.5) * Math.PI, ways = [1, -1].map((s) => [s * Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]);
    out[j * ROUND + i] = Math.min(255, Math.round((Math.max(...ways.map((d) => reach(d, false))) || Math.max(...ways.map((d) => reach(d, true)))) * 400));
  }
  return Buffer.from(out).toString('base64');
}
for (const [k, p] of table.people.entries()) {
  const first = p.first, many = (table.people[k + 1]?.first ?? table.corners) - first;
  const xyz = new Float32Array(many * 3), uv = new Float32Array(many * 2), layer = new Uint8Array(many), bone = new Uint8Array(many);
  for (let i = 0; i < many; i++) {
    const [a, b, c, d] = corners.subarray((first + i) * 4, (first + i) * 4 + 4);
    xyz.set([s16(a) / 16000, s16(a >>> 16) / 16000, s16(b) / 16000], i * 3);
    uv.set([(c & 65535) / 65535, (c >>> 16) / 65535], i * 2);
    layer[i] = (d >>> 16) & 3;
    bone[i] = d & 15;
  }
  let shapes = p.lods.map(([o, c]) => Uint32Array.from(rows.subarray(o, o + c)));
  if (shapes.length === 3) {
    const parts = BETWEEN.map((want, l) => {
      const index = shapes[0].filter((_, i) => layer[shapes[0][i - (i % 3)]] === l);
      if (index.length <= want * 3) return index;
      let best = index;
      for (const [flags, weight] of [[[], 0.35], [['Permissive'], 0.2], [['Permissive', 'Prune'], 0.05]]) {
        const [r] = S.simplifyWithAttributes(index, xyz, 3, uv, 2, [weight, weight], null, want * 3, 0.2, flags);
        if (r.length < best.length) best = r;
        if (best.length <= want * 3.4) break;
      }
      return best;
    });
    const between = new Uint32Array(parts.reduce((s, q) => s + q.length, 0));
    parts.reduce((o, q) => (between.set(q, o), o + q.length), 0);
    shapes = [shapes[0], shapes[1], between, shapes[2]];
  }
  // where the light falls on a face shows more than its outline: so the way it faces counts, too
  const facing = new Float32Array(many * 5);
  for (let i = 0; i < many; i++) {
    const b = corners[(first + i) * 4 + 1], u = s8(b >>> 16) / 127, v = s8(b >>> 24) / 127, z = 1 - Math.abs(u) - Math.abs(v);
    const x = z < 0 ? (1 - Math.abs(v)) * (u >= 0 ? 1 : -1) : u, y = z < 0 ? (1 - Math.abs(u)) * (v >= 0 ? 1 : -1) : v, l = Math.hypot(x, y, z);
    facing.set([uv[i * 2], uv[i * 2 + 1], x / l, y / l, z / l], i * 5);
  }
  const only = (index, test) => index.filter((_, i) => test(layer[index[i - (i % 3)]]));
  const finest = only(shapes[0], (l) => l === 1);
  for (const [k, want] of Object.entries(HEADS)) {
    let best = finest;
    for (const flags of [[], ['Permissive'], ['Permissive', 'Prune']]) {
      if (best.length <= want * 3.3) break;
      const [r] = S.simplifyWithAttributes(finest, xyz, 3, facing, 5, [0.5, 0.5, 0.5, 0.5, 0.5], null, want * 3, 1, flags);
      if (r.length < best.length) best = r;
    }
    shapes[k] = Uint32Array.from([...only(shapes[k], (l) => l === 0), ...best, ...only(shapes[k], (l) => l > 1)]);
  }
  p.wrap = wrap(p, shapes[1], xyz, layer, bone);
  p.lods = shapes.map((index, l) => {
    const before = cost(index), order = index.slice(), [remap] = E.reorderMesh(order, true, false), back = new Uint32Array(remap.length);
    remap.forEach((to, from) => { if (to !== 0xffffffff) back[to] = from; });
    const sorted = Uint16Array.from(order, (i) => back[i]);
    (sums[l] ??= []).push([index.length / 3, before, cost(sorted)]);
    out.push(sorted);
    at += sorted.length;
    return [at - sorted.length, sorted.length];
  });
}
table.indices = at;
let head = Buffer.from(JSON.stringify(table));
head = Buffer.concat([head, Buffer.alloc((4 - (head.length % 4)) % 4, 32)]);
const size = Buffer.alloc(4);
size.writeUInt32LE(head.length);
await writeFile(file, Buffer.concat([size, head, Buffer.from(corners.buffer, corners.byteOffset, corners.byteLength), ...out.map((o) => Buffer.from(o.buffer, o.byteOffset, o.byteLength))]));
for (const [l, s] of sums.entries()) console.log(`shape ${l}:`, ...['triangles', 'corners a triangle before', 'after'].map((w, q) => `${w} ${(s.reduce((a, b) => a + b[q], 0) / s.length).toFixed(2)}`));
