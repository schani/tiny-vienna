// Check the same planted rows, materials and season switches used on the street.
import { buildSync, stop } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Color, Group, Matrix4, Vector3 } from 'three';
import { mockCanvas } from './walk_models.mjs';

mockCanvas();
const canvas = document.createElement;
document.createElement = () => ({ width: 0, height: 0, getContext: () => canvas() });
const require = createRequire(import.meta.url);
const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
  export { clefPath, clefSoil } from './src/geometry/flowerbeds';
  export { shapesIn } from './src/render/detail';
  export { rosePlan, volksgarten } from './src/geometry/scenes/roses';
  export { flowerClock } from './src/geometry/scenes/flowerClock';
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
const { standards, crowns, labels, colours } = mod.exports.rosePlan(trees);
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
// Each growth habit has the same wood and bloom placement at both distances.
// Keep the population, colour grouping and the physical graft connection.
const heads = group.children.filter((m) => m.name === 'Rosenlaub');
const flowers = group.children.filter((m) => m.name === 'Rosenblüte');
assert.equal(heads.length, 8);
assert.equal(flowers.length, heads.length);
assert.equal(
  heads.reduce((n, m) => n + m.count, 0),
  crowns.length
);
const forms = new Set(),
  tones = new Map();
for (const [k, m] of heads.entries()) {
  const f = flowers[k];
  assert.deepEqual(f.instanceMatrix.array, m.instanceMatrix.array);
  const near = m.geometry.attributes.position;
  forms.add(near.array.slice(0, 24).join(','));
  const mid = mod.exports.shapesIn(f).walk;
  assert.ok(mid.index.count < f.geometry.index.count);
  const open = mid.attributes.position.count / 8 - 2; // two unopened buds
  assert.ok(open >= 15 && open <= 40, 'June flush per standard');
  for (let j = 0; j < mid.attributes.position.count; j += 8) {
    const at = new Vector3().fromBufferAttribute(mid.attributes.position, j);
    let d = Infinity;
    const pt = new Vector3();
    for (let h = 0; h < near.count; h++) d = Math.min(d, pt.fromBufferAttribute(near, h).distanceToSquared(at));
    assert.ok(d < 0.009 ** 2, 'flower without support');
  }
  for (let i = 0; i < m.count; i++) {
    const id = i * heads.length + k;
    const matrix = new Matrix4();
    m.getMatrixAt(i, matrix);
    const graft = new Vector3(0, -0.32, 0).applyMatrix4(matrix);
    const stem = standards[id];
    if (stem) assert.ok(graft.distanceTo(new Vector3(stem[0], stem[1] + 0.92 * stem[4], stem[2])) < 0.001);
    const rgb = new Color();
    f.getColorAt(i, rgb);
    const kind = colours[id];
    if (tones.has(kind)) assert.equal(tones.get(kind), rgb.getHex());
    tones.set(kind, rgb.getHex());
  }
}
assert.equal(forms.size, 8);
assert.equal(new Set(tones.values()).size, labels.length);
const arrays = new Set(),
  maps = new Set();
let packing = 0;
for (const mesh of group.children) {
  assert.ok(mesh.isInstancedMesh);
  const lod = mod.exports.shapesIn(mesh);
  if (lod) assert.ok(lod.near !== lod.far && lod.walk && lod.from >= 10);
  if (lod) assert.ok(lod.close <= 12, mesh.name + ' never uses its close geometry on foot');
  for (const g of [mesh.geometry, lod?.mid, lod?.far, lod?.walk]) {
    if (!g) continue;
    for (const a of [...Object.values(g.attributes), g.index]) if (a) arrays.add(a.array);
  }
  arrays.add(mesh.instanceMatrix.array);
  if (mesh.instanceColor) arrays.add(mesh.instanceColor.array);
  // Original matrices, lit and shaded copies, sorting indices and cell bounds.
  packing += (mesh.instanceMatrix.array.byteLength + (mesh.instanceColor?.array.byteLength ?? 0) + 32) * 4;
  if (mesh.material.map && mesh.material.map.name !== 'leaves') maps.add(mesh.material.map);
}
const geometry = [...arrays].reduce((n, a) => n + a.byteLength, 0);
const texture = [...maps].reduce((n, m) => n + (m.image.width * m.image.height * 4 * 4) / 3, 0);
const budget = Math.ceil(2 * (geometry + texture) + packing);
console.log(geometry, 'geometry bytes across all levels,', budget, 'estimated bytes with GPU copies, atlas and instance packing');
assert.ok(budget < 7.4e6);
// A continuous sloping bed, including where two strokes cross. A
// repeated fan per plant left both loose edges and triangles on top.
const path = mod.exports.clefPath(), loam = mod.exports.clefSoil(path, 3.2);
const ground = loam.attributes.position;
assert.ok(ground.count < 12000);
const grid = new Set();
let high = 0, low = 0;
for (let i = 0; i < ground.count; i++) {
  const key = Math.round((ground.getX(i) + 4) / 0.073) + 110 * Math.round((ground.getZ(i) - 8.3) / 0.073);
  assert.ok(!grid.has(key));
  grid.add(key);
  if (ground.getY(i) > 0.145) high++;
  if (ground.getY(i) < 0.135) low++;
  assert.ok(loam.attributes.normal.getY(i) > 0);
}
assert.ok(high > 4000 && low > 300);
console.log('Clef soil', ground.count, 'vertices', high, 'above the roots and', low, 'under the turf.');
const covers = group.children.filter(m => m.name === 'Winterschutz');
assert.equal(new Set(covers.map(m => m.material.map)).size, 4);
assert.equal(covers.reduce((n, m) => n + m.count, 0), 931);
for (const s of ['summer', 'autumn', 'winter', 'spring', 'summer']) {
  season(s);
  assert.equal(group.getObjectByName('Rosenblüte').visible, s === 'summer');
  for (const cover of covers) assert.equal(cover.visible, s === 'winter');
  assert.equal(group.getObjectByName('Rosenlaub').visible, s !== 'winter');
}

const dial = mod.exports.flowerClock();
const clockBed = dial.group.getObjectByName('Blumenuhr · Beet');
assert.equal(clockBed.instanceColor.count, clockBed.count);
dial.set(10, 'summer');
const summer = clockBed.instanceColor.array.slice();
dial.set(10, 'spring');
assert.notDeepEqual(clockBed.instanceColor.array, summer);
for (const time of [0, 3.25, 13.5, 17.75, 23.999]) {
  dial.set(time, 'spring');
  const min = Math.round(time * 60);
  assert.ok(Math.abs(dial.minute.rotation.y + ((min % 60) * Math.PI) / 30) < 1e-10);
  assert.ok(Math.abs(dial.hour.rotation.y + (min * Math.PI) / 360) < 1e-10);
}
process.exit(0); // The frame scheduler keeps a MessageChannel open.
