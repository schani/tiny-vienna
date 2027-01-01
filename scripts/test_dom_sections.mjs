/** node scripts/test_dom_sections.mjs [optional path to the old open Leopold TWG] */
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { checkClosedCast, winding } from './domFacing.ts';
import { triangles } from './shape.ts';

const cube = [];
for (const [a, b, c, d] of [
  [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5], [0, 2, 3, 1], [4, 5, 7, 6],
]) {
  for (const i of [a, b, c, a, c, d]) cube.push(2 + (i & 1), 3 + (i & 2), 2 + ((i & 4) >> 2));
}
const scan = 'test/=scan';
assert.equal(winding([cube], [scan], false), 0);
console.log('Negative controls: each of the following four checks must report exposed backs.');
const ends = cube.slice(0, 36);
assert.ok(winding([cube.slice(0, 18), cube.slice(18)], [scan, 'test/=other'], false) > 0, 'different meshes');
assert.ok(winding([ends], [scan], false) > 0, 'the plane misses both disconnected sheets');
assert.ok(winding([cube], ['wall'], false) > 0, 'a wall must never get the scan exception');
const vertical = cube.map((v, i) => i % 3 === 0 ? v - 7.5 : i % 3 === 1 ? v + 3 : v);
assert.ok(winding([vertical], [scan], false) > 0, 'vertical cut');

const file = fileURLToPath(new URL('../public/data/scans/leopold.twg', import.meta.url));
for (const error of [0.006, 0]) {
  const { pos, index } = await triangles(file, error);
  checkClosedCast('leopold', pos, index);
  // Remove one triangle even when no historical file is available.
  assert.throws(() => checkClosedCast('hole', pos, index.subarray(3)), /unpaired or reversed edges/);
  // The most forward face by centroid lies on the outside of the sculpture.
  let face = 0, front = -Infinity;
  for (let i = 0; i < index.length; i += 3) {
    const z = pos[index[i] * 3 + 2] + pos[index[i + 1] * 3 + 2] + pos[index[i + 2] * 3 + 2];
    if (z > front) { face = i; front = z; }
  }
  [index[face], index[face + 1]] = [index[face + 1], index[face]];
  assert.throws(() => checkClosedCast('reversed', pos, index), /3 unpaired or reversed edges/);
  if (process.argv[2]) {
    const old = await triangles(process.argv[2], error);
    assert.throws(() => checkClosedCast('open', old.pos, old.index), /unpaired or reversed edges/);
  }
  console.log(`Leopold at error ${error}: closed accepted, reversed face ${face / 3} rejected${process.argv[2] ? ', old sole rejected' : ''}`);
}
