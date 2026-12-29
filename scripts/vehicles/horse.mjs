/**
 * Three finenesses of the horse baked by horse.py, packed for the page: public/data/vehicles/horse.bin.
 *
 *   node scripts/vehicles/horse.mjs
 *
 * File: length of the head, head as JSON, then the blocks in the code of meshoptimizer. Corners as in `write` of horse.py.
 */
import { MeshoptEncoder as E, MeshoptSimplifier as S } from 'meshoptimizer';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

await Promise.all([E.ready, S.ready]);
const WORK = `${homedir()}/.cache/tw-scratch/vehicles/`, OUT = new URL('../../public/data/vehicles/horse.bin', import.meta.url).pathname, SIZE = 20;
const bytes = (f) => { const b = readFileSync(WORK + f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const load = (name) => ({ raw: new Uint8Array(bytes(`${name}.v`)), index: new Uint32Array(bytes(`${name}.f`)) });

const skin = load('horse-skin'), n = skin.raw.length / SIZE, v = new DataView(skin.raw.buffer), pos = new Float32Array(n * 3), att = new Float32Array(n * 8);
for (let i = 0; i < n; i++) {
  const o = i * SIZE;
  for (let k = 0; k < 3; k++) pos[i * 3 + k] = v.getInt16(o + 2 * k, true) / 1e4;
  let x = v.getInt16(o + 8, true) / 32752, y = v.getInt16(o + 10, true) / 32752;
  const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0);
  x += x >= 0 ? -t : t; y += y >= 0 ? -t : t;
  const l = Math.hypot(x, y, z), leg = skin.raw[o + 7] >= 10 ? 1 : 0;
  att.set([x / l, y / l, z / l, skin.raw[o + 12] / 255, skin.raw[o + 13] / 255, skin.raw[o + 14] / 255, (leg * skin.raw[o + 16]) / 255, leg * (skin.raw[o + 7] - 9)], i * 8);
}
/** triangles of the skin alone */
const lods = [22000, 4200, 900].map((most, k) => {
  const rest = load(`horse-${k}`), thin = S.simplifyWithAttributes(skin.index, pos, 3, att, 8, [0.5, 0.5, 0.5, 0.5, 0.4, 0.4, 0.3, 0.5], null, most * 3, [0.004, 0.02, 0.08][k], ['Prune', 'Permissive'])[0];
  const m = rest.raw.length / SIZE, raw = new Uint8Array(rest.raw.length + skin.raw.length), all = new Uint32Array(rest.index.length + thin.length), order = new Map();
  raw.set(rest.raw); raw.set(skin.raw, rest.raw.length); all.set(rest.index); thin.forEach((i, q) => (all[rest.index.length + q] = i + m));
  const copy = new Uint32Array(all), [remap] = E.reorderMesh(copy, true, true), back = new Uint32Array(m + n).fill(0xffffffff);
  all.forEach((i) => { if (remap[i] !== 0xffffffff) back[remap[i]] = i; });
  const index = copy.map((i) => { const old = back[i]; if (!order.has(old)) order.set(old, order.size); return order.get(old); });
  const corners = new Uint8Array(order.size * SIZE);
  for (const [old, i] of order) corners.set(raw.subarray(old * SIZE, old * SIZE + SIZE), i * SIZE);
  return { count: order.size, corners, index: order.size < 65536 ? new Uint16Array(index) : index };
});
const blocks = [];
let at = 0;
const add = (b) => { const o = at; blocks.push(b); at += (b.length + 3) & ~3; return [o, b.length]; };
let head = JSON.stringify(lods.map((l) => ({ count: l.count, corners: l.index.length, v: add(E.encodeVertexBuffer(l.corners, l.count, SIZE)), i: add(E.encodeIndexBuffer(new Uint8Array(l.index.buffer), l.index.length, l.index.BYTES_PER_ELEMENT)) })));
head += ' '.repeat((4 - (Buffer.byteLength(head) & 3)) & 3);
const h = Buffer.from(head), out = Buffer.alloc(4 + h.length + at);
out.writeUInt32LE(h.length, 0);
h.copy(out, 4);
let o = 4 + h.length;
for (const b of blocks) { out.set(b, o); o += (b.length + 3) & ~3; }
writeFileSync(OUT, out);
console.log(lods.map((l) => `${l.index.length / 3} / ${l.count}`).join(' | '), out.length);
