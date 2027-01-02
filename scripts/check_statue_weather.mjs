// Exercise the actual packed normals. A washed ridge and a sheltered groove
// must have opposite signs. Only the fourth byte may change in either case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { mesh } from '../sculpture/switch.mjs';
import { stoneScale, weatherEdges } from '../src/geometry/statueWeather.ts';

for (const sign of [-1, 1]) {
  const p = Int16Array.of(-20, 0, 0, 7, 20, 0, 0, 7, 0, 30, 0, 7);
  const n = Int8Array.of(-50 * sign, 0, 117, 0, 50 * sign, 0, 117, 0, 0, 0, 127, 0);
  weatherEdges(p, n, Uint16Array.of(0, 1, 2), .001);
  assert(n[3] * sign > 0 && n[7] * sign > 0 && n[11] * sign > 0);
}
function runoff(cover) {
  const p = Int16Array.of(-10, 0, 0, 7, 10, 0, 0, 7, 0, 30, -30, cover);
  const n = Int8Array.of(0, 90, 90, 0, 0, 90, 90, 0, 0, 90, 90, 0);
  weatherEdges(p, n, Uint32Array.of(0, 1, 2), .001);
  return n[7];
}
assert(runoff(1) > runoff(7));
assert.equal(stoneScale(206, 167, 78, 0), 1);
for (const y of [0, .4, 1]) {
  let last = -1;
  for (let c = 0; c < 256; c++) {
    const value = stoneScale(c, c, c, y) * (c / 255) ** 2.2;
    assert(value > last, 'inverted lightness');
    last = value;
  }
}
const read = name => readFileSync(new URL('../public/data/' + name, import.meta.url));
await MeshoptDecoder.ready;
const ids = process.argv.slice(2);
const costs = [];
let peak = 0;
for (const { id, lods: [l] } of JSON.parse(read('statues.json'))) {
  if (ids.length && !ids.includes(id)) continue;
  const { p, normal, ix } = mesh(l, read('statues/' + id + '.bin'));
  const original = normal.slice();
  const start = performance.now();
  weatherEdges(p, normal, ix, l.s);
  costs.push(performance.now() - start);
  peak = Math.max(peak, l.n * 4);
  let positive = 0, negative = 0;
  for (let i = 0; i < normal.length; i += 4) {
    if (normal[i] !== original[i] || normal[i + 1] !== original[i + 1] || normal[i + 2] !== original[i + 2])
      throw Error('corrupted normal in ' + id);
    positive += +(normal[i + 3] > 0);
    negative += +(normal[i + 3] < 0);
  }
  if (ids.length) console.log(id, l.n, 'vertices,', positive, 'exposed,', negative, 'recessed');
}
assert(costs.length);
costs.sort((a, b) => a - b);
console.log(costs.length, 'works, worst scratch bytes', peak, 'median ms', costs[costs.length >> 1].toFixed(3),
  'p95 ms', costs[Math.floor(.95 * costs.length)].toFixed(3));
