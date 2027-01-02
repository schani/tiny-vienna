// node scripts/check_statue_paint.mjs [sample stride]
// Repack from source. Compare every decoded attribute and time both
// complete decode paths, including decompression. No image tolerance.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { gunzipSync, gzipSync } from 'node:zlib';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { linearPaint, statueBytes } from '../src/geometry/statueBytes.ts';
import { packStatue } from './pack_statue_paint.mjs';

await MeshoptDecoder.ready;
const rows = JSON.parse(readFileSync('public/data/statues.json'));
const stride = Number(process.argv[2] ?? 1);
let saved = 0, changed = 0, tested = 0, build = 0;
const ms = [0, 0];
const bytes = Uint8Array.from({ length: 256 }, (_, i) => i);
const oldPaint = rgb => {
  const lin = new Uint16Array(rgb.length);
  for (let i = 0; i < rgb.length; i++) lin[i] = Math.pow(rgb[i] / 255, 2.2) * 65535;
  return lin;
};
assert.deepEqual(linearPaint(bytes), oldPaint(bytes));
for (const [i, { id, lods: [lod] }] of rows.entries()) {
  if (i % stride || !lod.n) continue;
  const raw = readFileSync('public/data/statues/' + id + '.bin');
  const next = structuredClone(lod), start = performance.now();
  const packed = await packStatue(raw, next);
  build += performance.now() - start;
  tested++;
  if (next.len[2] === lod.len[2]) continue;
  const old = gzipSync(raw, { level: 9 });
  assert(packed.length < old.length && next.len[2] < lod.len[2], id);
  saved += old.length - packed.length;
  const decode = k => Buffer.from(statueBytes(gunzipSync(k ? packed : old), k ? next : lod));
  assert(decode(0).equals(decode(1)), id);
  for (let t = 0; t < 4; t++) {
    const k = (changed + t) % 2, at = performance.now();
    const data = decode(k), rgb = new Uint8Array(data.buffer, data.byteOffset + lod.n * 12, lod.n * 4);
    if (k) linearPaint(rgb); else oldPaint(rgb);
    ms[k] += performance.now() - at;
  }
  changed++;
}
console.log({ tested, changed, saved, build, ms });
