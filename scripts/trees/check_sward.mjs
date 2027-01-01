// node scripts/trees/check_sward.mjs. Exercise the walking pool against
// the complete tree register, including the two trained rows by the roses.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';

const { trees } = JSON.parse(readFileSync('public/data/innere-stadt.json'));
const source = buildSync({
  stdin: { contents: `
    export { Group } from 'three';
    export { Turf } from './src/geometry/turf';
    export { kindsOf } from './src/geometry/flora/kinds';
    export { rosePlan } from './src/geometry/scenes/roses';
  `, resolveDir: process.cwd() },
  banner: { js: 'import.meta.glob = () => ({});' }, bundle: true, platform: 'node', format: 'esm', write: false,
}).outputFiles[0].text;
const { Group, Turf, kindsOf, rosePlan } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const kinds = kindsOf(trees, () => 0.5);
let trained = 0;
for (const [i, t] of trees.entries()) {
  const k = kinds[i];
  if (k.leaf === 'aesculus' && k.grows.includes('clipped')) {
    assert.ok(!t.s || t.s === 'aesculus');
    assert.ok(Math.hypot(t.x + 670, t.z + 245) < 125);
    trained++;
  }
}
assert.ok(trained >= 50);
const group = new Group();
// Continuous surveyed sod isolates the blades from the pavement masks.
const turf = new Turf(group, { trees, roads: [], plazas: [], parks: [],
  lawns: [['', 'WI', 0.33, 0, [-1500, -1500, 1500, -1500, 1500, 1500, -1500, 1500]]],
}, { free: () => true });
const standards = rosePlan(trees).standards;
function sample(x, z) {
  const gaze = { x, z, season: 'summer', pixel: [0, 0.001], high: 1, ahead: [-1, 0] };
  for (let i = 0; i < 500 && (turf.middle[0] !== Math.floor(x / 2) || turf.next < turf.order.length); i++) turf.update(gaze);
  assert.equal(turf.next, turf.order.length);
  const result = [];
  for (const mesh of group.children) {
    const { instanceCount: count, attributes: { aAt, aHow, position } } = mesh.geometry;
    assert.ok(count <= aAt.count && count <= aHow.count);
    if ('TUFTS' in mesh.material.defines) {
      // The root has its own shadow term. Very dark root reflectances
      // produced black strokes through the grass by the rose standards.
      const { color } = mesh.geometry.attributes;
      for (let i = 0; i < color.count; i += 3) {
        const ratio = color.getY(i) / color.getY(i + 2);
        assert.ok(ratio > 0.18 && ratio < 0.85, 'blade root / tip green reflectance');
      }
    }
    if (mesh.name === 'turf-near') {
      const heights = Array.from(position.array).filter((_, i) => i % 9 === 7);
      assert.ok(Math.max(...heights) / Math.min(...heights) > 2.5);
      for (const [u, , v] of standards) if (Math.hypot(u - x, v - z) < 2)
        assert.ok(Array.from({ length: count }, (_, i) => i).some(i => aHow.getW(i) && Math.hypot(aAt.getX(i) - u, aAt.getZ(i) - v) < 0.001));
    }
    result.push([mesh.name, count, aHow.array.slice(0, count * 4)]);
  }
  return result;
}
const first = sample(-688.94, -255.4);
assert.ok(first.every(([, count]) => count > 0));
sample(-395, 234);
assert.deepEqual(sample(-688.94, -255.4), first);
console.log(trees.length, 'trees,', trained, 'trained chestnuts, stable turf after crossing the city');
// The browser's render/breath MessageChannel would otherwise keep Node alive.
process.exit(0);
