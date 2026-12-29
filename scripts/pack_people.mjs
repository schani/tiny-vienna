// After scripts/bake_people.py: gives everybody in public/data/people/people.bin a fourth shape between the middle and the coarsest one, and
// puts the triangles in the order in which the graphics card has to work out the fewest corners twice.   node scripts/pack_people.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { MeshoptEncoder as E, MeshoptSimplifier as S } from 'meshoptimizer';

await Promise.all([E.ready, S.ready]);
/** triangles of the new shape: body, head, strands of hair */
const BETWEEN = [720, 400, 90];
const file = 'public/data/people/people.bin', raw = await readFile(file), buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
const n = new Uint32Array(buf, 0, 1)[0], table = JSON.parse(Buffer.from(buf, 4, n).toString());
const corners = new Uint32Array(buf, 4 + n, table.corners * 4), rows = new Uint16Array(buf, 4 + n + table.corners * 16, table.indices);
const s16 = (v) => ((v & 65535) << 16) >> 16;
const out = [];
let at = 0;
/** corners worked out per triangle with a card that remembers the last 24 */
const cost = (index) => { const last = []; let c = 0; for (const i of index) if (!last.includes(i)) { c++; last.push(i); if (last.length > 24) last.shift(); } return (3 * c) / index.length; };
const sums = [];
for (const [k, p] of table.people.entries()) {
  const first = p.first, many = (table.people[k + 1]?.first ?? table.corners) - first;
  const xyz = new Float32Array(many * 3), uv = new Float32Array(many * 2), layer = new Uint8Array(many);
  for (let i = 0; i < many; i++) {
    const [a, b, c, d] = corners.subarray((first + i) * 4, (first + i) * 4 + 4);
    xyz.set([s16(a) / 16000, s16(a >>> 16) / 16000, s16(b) / 16000], i * 3);
    uv.set([(c & 65535) / 65535, (c >>> 16) / 65535], i * 2);
    layer[i] = (d >>> 16) & 3;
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
