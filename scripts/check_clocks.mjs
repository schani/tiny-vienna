// node scripts/check_clocks.mjs — test both builders through the reindexer.
import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const bundle = buildSync({ stdin: { resolveDir: process.cwd(), contents: `
  export { hands, setHands } from './src/geometry/clockHands';
  export { Kit } from './src/geometry/heroes/churchKit';
  export { Part, meshes } from './src/geometry/heroes/iconicKit';
  export { joined } from './src/geometry/joined';
` }, platform: 'node', bundle: true, format: 'cjs', define: { 'import.meta.url': JSON.stringify(import.meta.url) }, external: ['three'], write: false });
const mod = { exports: {} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(createRequire(import.meta.url), mod, mod.exports);
const { hands, setHands, Part, meshes, Kit, joined } = mod.exports;
const paint = '#ba983b';
for (const angle of [0, Math.PI, 1.8]) {
  const p = new Part(), face = new Part(), church = new Kit();
  hands(face, paint, 0, 0, 0, 1);
  p.add(face, 3, 4, 5, angle);
  church.at(3, 4, 5, angle, () => hands(church, paint, 0, 0, 0, 1));
  for (const [mesh] of [meshes(p, {buildings: []}), church.meshes({plain: new THREE.MeshStandardMaterial()})]) {
    assert.equal(mesh.material.defines.G_HANDS, '');
    const g = joined(mesh.geometry);
    const arm = g.attributes.aHand, normal = g.attributes.normal;
    const lengths = [0,0];
    for (let i = 0; i < arm.count; i++) {
      const j = Number(arm.getX(i)>0);
      lengths[j] = Math.max(lengths[j], arm.getY(i));
      assert.ok(Math.abs(normal.getZ(i)-Math.cos(angle)) < 0.01);
      assert.ok(Math.abs(normal.getX(i)-Math.sin(angle)) < 0.01);
    }
    assert.deepEqual(lengths,[570,880]);
  }
}
for(let time=0;time<1440;time++){
  const v=new THREE.Vector4();
  setHands(v,time/60);
  assert.ok(Math.abs(v.y-Math.sin(time/720*2*Math.PI))<1e-10);
  assert.ok(Math.abs(v.z-Math.cos((time%60)/60*2*Math.PI))<1e-10);
}
console.log('Both builders, three orientations and all 1440 minutes passed.');

// The imported frame scheduler keeps its MessageChannel open.
process.exit(0);
