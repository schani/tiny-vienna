// node scripts/check_water.mjs — exercise the actual water parcels and the
// mirror's projection without a browser or GPU.
import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const bundle = buildSync({ stdin: { resolveDir: process.cwd(), contents: `
  export { WaterView } from './src/render/waterView';
  export { waves } from './src/render/waves';
  export { G } from './src/render/shading';
  export { sheet } from './src/geometry/landmarks/water/sheet';
  export { flat2, waterAt } from './src/geometry/landmarks/water/plan';
` }, platform: 'node', bundle: true, format: 'cjs', define: { 'import.meta.url': JSON.stringify(import.meta.url) }, external: ['three'], write: false });
const mod = { exports: {} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, mod, mod.exports);
const { WaterView, waves, G, sheet, flat2, waterAt } = mod.exports;
const THREE = require('three');
const tile = waves().image.data;
let energy = 0, moment = 0;
for (let i = 0; i < tile.length; i += 4) {
  energy += ((tile[i] - 128) ** 2 + (tile[i + 1] - 128) ** 2) / 36 ** 2;
  moment += tile[i + 2] / 24;
}
assert.ok(Math.abs(moment / energy - 1) < 0.005);
assert.ok(Math.abs(4 * energy / tile.length - 1) < 0.005);

for (const name of ['wienfluss', 'donaukanal', 'stadtpark-teich']) {
  const p = require('../src/geometry/landmarks/' + name + '/plan.json');
  const pond = name === 'stadtpark-teich';
  const rings = pond ? [[p.ring, p.island]] : p.water.map(w => w.map(flat2));
  const sheets = rings.map(r => sheet({ rings: r, y: pond ? () => 0 : waterAt(p), axis: pond ? undefined : p.axis,
    canal: name === 'donaukanal', piers: pond ? undefined : p.decks.flatMap(d => d.piers.map(flat2)), cell: 14 }));
  for (const m of sheets) {
    const { position, uv, color, normal } = m.geometry.attributes;
    assert.ok(m.material.defines.G_WATER !== undefined);
    for (let i = 0; i < position.count; i++) {
      assert.ok(uv.getX(i) >= 0 && uv.getY(i) > 0);
      assert.ok(color.getX(i) >= 0 && color.getX(i) <= 1 && color.getY(i) >= 0 && color.getY(i) <= 1);
      assert.equal(normal.getY(i), 1);
    }
  }
  console.log(name, sheets.length, 'sheets');
  if (name !== 'wienfluss') continue;
  const eye = new THREE.PerspectiveCamera(62, 1.35, 0.12, 2500);
  eye.position.set(1055.85, 1.8, -467.6);
  eye.lookAt(1070, -10, -431);
  eye.updateMatrixWorld();
  const view = new WaterView();
  const target = new THREE.WebGLRenderTarget(1440, 960);
  let calls = 0;
  function draw(c) {
    calls++;
    const y = (eye.position.y + c.position.y) / 2;
    assert.ok(y < -8 && y > -11);
    const wet = new THREE.Vector3(1066, y - 1, -412);
    assert.ok(wet.project(c).z < -1, 'the riverbed must be clipped');
    assert.ok(new THREE.Vector3(1066, y + 2, -412).project(c).z > -1, 'the bridge must be visible');
  }
  for (let i = 0; i < 3; i++) view.step(eye, sheets, target, 1, draw, () => {});
  assert.equal(calls, 1);
  assert.deepEqual(target.viewport.toArray(), [0, 0, 1440, 960]);
  view.drop();
  // Production drops the CPU array after upload. Keep only run bounds.
  const g = new THREE.BufferGeometry();
  const a = new THREE.BufferAttribute(new Float32Array(9), 3);
  g.setAttribute('position', a);
  a.array = null;
  g.userData.runs = { first: 0, many: 1, all: Float32Array.of(1058, -10.7, -450, 1081, -10.5, -411, 0, 1, 0, 0) };
  new WaterView().step(eye, [new THREE.Mesh(g)], target, 1, draw, () => {});
  assert.equal(calls, 2);
  view.drop();
  assert.equal(G.gPool.value, null);
}

// The renderer imports the frame scheduler, which keeps a MessageChannel open.
process.exit(0);
