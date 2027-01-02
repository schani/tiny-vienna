// Project the shipped front caps, including quantisation. On a distant
// pedestal adjacent feet closer than a pixel can merge into one stroke.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';

await MeshoptDecoder.ready;
const read = file => readFileSync(new URL('../public/data/' + file, import.meta.url));
const { lods: [l] } = JSON.parse(read('statues.json')).find(r => r.id === 'weinheber');
const buf = statueBytes(read('statues/weinheber.bin'), l);
const pos = new Int16Array(buf, 0, l.n * 4);
const indices = new (l.wide ? Uint32Array : Uint16Array)(buf, 16 * l.n, l.i);
const intervals = [];
for (let i = 0; i < indices.length; i += 3) {
  const tri = Array.from(indices.subarray(i, i + 3), v => 4 * v);
  if (!tri.every(v => Math.abs(pos[v + 1] * l.s + l.c[1] - 1.425) < .075 &&
    Math.abs(pos[v + 2] * l.s + l.c[2] - .340) < .001)) continue;
  const x = tri.map(v => pos[v] * l.s + l.c[0]);
  intervals.push([Math.min(...x), Math.max(...x)]);
}
const letters = [];
for (const [left, right] of intervals.sort((a,b) => a[0] - b[0])) {
  const last = letters.at(-1);
  if (!last || left > last[1]) letters.push([left, right]);
  else last[1] = Math.max(last[1], right);
}
assert.equal(letters.length, 'WEINHEBER'.length);
// reference/photos/weinheber/0.jpg has at least 8 mm of exposed stone
// between letters. Allow 1 mm for the two quantised edges.
const gaps = letters.slice(1).map(([x], i) => x - letters[i][1]);
assert(Math.min(...gaps) >= .007, JSON.stringify(gaps));
console.log('WEINHEBER minimum gap (mm)', Math.min(...gaps) * 1000);
