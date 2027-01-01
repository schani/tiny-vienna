// Check every actual corner against the former Float32 upload, including shared edges.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unpacked } from './clusters/pack.mjs';
import { packCorners } from '../src/render/clusterCorners.ts';

let shapes = 0, pages = 0, vertices = 0;
for (const name of readdirSync('public/data', { recursive: true })) {
  if (!name.endsWith('.twg')) continue;
  const file = join('public/data', name), step = readFileSync(file).readFloatLE(8);
  shapes++;
  for (const { corners } of unpacked(file)) {
    const original = new Int32Array(corners.buffer);
    const packed = packCorners(corners.buffer.slice(0), step);
    const low = new Uint16Array(packed), words = new Int32Array(packed);
    assert.equal(packed.byteLength, original.length / 5 * 16);
    for (let i = 0, j = 0; i < original.length; i += 5, j += 8) {
      const high = low[j + 3], scale = high >= 32768 ? 1 / 32768 : 1 / 8192;
      const x = low[j] + (high & 31) * 65536 - 1048576;
      const y = low[j + 1] + ((high >> 5) & 63) * 65536 - 2097152;
      const z = low[j + 2] + ((high >> 11) & 15) * 65536 - 524288;
      if (x * scale !== original[i] * step || y * scale !== original[i + 1] * step || z * scale !== original[i + 2] * step ||
          words[j / 2 + 2] !== original[i + 3] || words[j / 2 + 3] !== original[i + 4]) throw new Error(file + ' changed at corner ' + i / 5);
      vertices++;
    }
    pages++;
  }
}
assert.ok(vertices);
console.log({ shapes, pages, vertices, bytesPerVertex: 16 });
