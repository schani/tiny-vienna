// Check the same planted rows, materials and season switches used on the street.
import { buildSync, stop } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Group } from 'three';
import { mockCanvas } from './walk_models.mjs';

mockCanvas();
const require = createRequire(import.meta.url);
const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
  export { rosePlan, volksgarten } from './src/geometry/scenes/roses';
`,
  },
  platform: 'node',
  bundle: true,
  format: 'cjs',
  define: { 'import.meta.url': JSON.stringify(import.meta.url) },
  external: ['three'],
  write: false,
});
stop();
const mod = { exports: {} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, mod, mod.exports);
const { trees } = JSON.parse(readFileSync('public/data/innere-stadt.json', 'utf8'));
const { standards, crowns, labels } = mod.exports.rosePlan(trees);
assert.ok(standards.length > 900 && standards.length < 1100);
assert.ok(labels.every((row) => row.length > 0));
const { surfaces } = JSON.parse(readFileSync('public/data/roads-detail.json', 'utf8'));
const lawns = surfaces.filter(
  ([type, kind, , , ring]) => type === 'UN' && kind === 'WI' && Math.abs(ring[0] + 680) < 90 && Math.abs(ring[1] + 240) < 140
);
function inside(x, z, ring) {
  let yes = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    if (ring[i + 1] > z !== ring[j + 1] > z && x < ((ring[j] - ring[i]) * (z - ring[i + 1])) / (ring[j + 1] - ring[i + 1]) + ring[i]) yes = !yes;
  }
  return yes;
}
const outside = crowns.filter(
  ([x, , z]) => !lawns.some(([, , , , outer, ...holes]) => inside(x, z, outer) && !holes.some((h) => inside(x, z, h)))
);
console.log(standards.length, 'standards,', crowns.length, 'crowns,', outside.length, 'off lawn', outside.slice(0, 3));
assert.equal(outside.length, 0);
const group = new Group(),
  season = mod.exports.volksgarten(group, trees);
let bytes = 0;
for (const mesh of group.children) {
  assert.ok(mesh.isInstancedMesh);
  for (const a of [...Object.values(mesh.geometry.attributes), mesh.geometry.index, mesh.instanceMatrix, mesh.instanceColor])
    bytes += a?.array.byteLength ?? 0;
}
console.log(bytes, 'bytes of close geometry');
assert.ok(bytes < 3000000);
for (const s of ['summer', 'autumn', 'winter', 'spring', 'summer']) {
  season(s);
  assert.equal(group.getObjectByName('Rosenblüte').visible, s === 'summer');
  assert.equal(group.getObjectByName('Winterschutz').visible, s === 'winter');
  assert.equal(group.getObjectByName('Rosenlaub').visible, s !== 'winter');
}
