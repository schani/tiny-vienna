// Measure a vertical ray on the actual coat at the glasshouse visitor's
// shoulder, while the triangles are still in the packed rest pose.
// Run with --write after repacking the people. No mesh readback at run time.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const path = 'src/geometry/life/shoulderRise.json';
const bytes = readFileSync('public/data/people/people.bin');
const offset = 4 + bytes.readUInt32LE(0);
const table = JSON.parse(bytes.toString('utf8', 4, offset));
const points = new Int16Array(bytes.buffer, bytes.byteOffset + offset, table.corners * 8);
const faces = new Uint16Array(bytes.buffer, bytes.byteOffset + offset + table.corners * 16, table.indices);
const rises = table.people.map(({ name, first, joints, lods }) => {
  const [side, joint, forward] = joints.shoulder;
  const x = 16000 * side * 0.87, z = 16000 * forward;
  const [start, count] = lods[0];
  let top = -Infinity;
  for (let i = start; i < start + count; i += 3) {
    const a = 8 * (first + faces[i]), b = 8 * (first + faces[i + 1]), c = 8 * (first + faces[i + 2]);
    const u = points[b] - points[a], v = points[b + 2] - points[a + 2];
    const w = points[c] - points[a], h = points[c + 2] - points[a + 2];
    const det = u * h - v * w;
    if (!det) continue;
    const dx = x - points[a], dz = z - points[a + 2];
    const r = (dx * h - dz * w) / det, s = (u * dz - v * dx) / det;
    if (r < 0 || s < 0 || r + s > 1) continue;
    const y = (points[a + 1] * (1 - r - s) + points[b + 1] * r + points[c + 1] * s) / 16000;
    top = Math.max(top, y);
  }
  const mm = Math.round((top - joint) * 1000);
  assert(mm >= 20 && mm < 125, name + ' has no usable landing at ' + mm + ' mm');
  return mm;
});
if (process.argv.includes('--write')) writeFileSync(path, JSON.stringify(rises) + '\n');
assert.deepEqual(JSON.parse(readFileSync(path)), rises, 'recompute the clothing contacts with --write');
console.log(rises.length, 'shoulders, clothing rises', Math.min(...rises), 'to', Math.max(...rises), 'mm');
