// Run with node scripts/bake_dom_shape.mjs check_dom_marble.ts
import assert from 'node:assert/strict';
import { Matrix4, ShaderLib, Vector3, type WebGLRenderer } from 'three';
import { DomMarble } from '../src/render/domMarble';
import { AXIS } from '../src/geometry/heroes/domRoof';
import { bays, stones } from '../src/geometry/heroes/domMemorials';
import { lackner } from '../src/geometry/heroes/domLackner';

const requests: Decode[] = [];
class Decode {
  stopped = false;
  onmessage!: (event: unknown) => void;
  postMessage({file}: { file: string }) {
    assert.equal(file, '../' + bays[requests.length % bays.length].file);
    requests.push(this);
  }
  terminate() { this.stopped = true; }
  finish() { this.onmessage({data: {levels: [new Uint8Array(16)]}}); }
}
Object.assign(globalThis, {Worker: Decode, document: {baseURI: 'https://example.org/'}});
const renderer = {getContext: () => ({getExtension: () => ({})})} as unknown as WebGLRenderer;
const marble = new DomMarble();
const move = (bay: number, distance = 1) => {
  const stone = stones.find(s=>s.bay===bay)!;
  marble.near(renderer, new Vector3(-32-distance,stone.y,AXIS+stone.x), new Matrix4());
};
move(0,40);
assert.equal(requests.length,0);
move(0,26);
move(1);
assert.ok(requests[0].stopped);
requests[0].finish(); // Late response from the worker just cancelled.
move(1);
assert.equal(marble.map.value,null);
requests[1].finish();
for(let i=0;i<16;i++) move(1);
assert.equal(marble.bay.value,1);
assert.equal(marble.amount.value,1);
const early = marble.preview!;
assert.ok(early?.geometry.getAttribute('position').count > 9);
assert.ok(early.geometry.getAttribute('normal').getX(0) < -.99);
const shader = { ...ShaderLib.lambert, uniforms: {} };
early.material.onBeforeCompile(shader as never,renderer);
assert.equal((shader.uniforms as any).uMarble.value,marble.map.value);
assert.ok(shader.fragmentShader.includes('vec4 cut = engraving('));
assert.ok(shader.vertexShader.includes('vCarving = position'));
assert.equal(requests.length,2);
marble.dropPreview();
assert.equal(marble.preview,undefined);
assert.equal(marble.bay.value,1);
let disposed = 0;
marble.map.value!.addEventListener('dispose',()=>disposed++);
move(2);
requests[2].finish();
for(let i=0;i<30;i++) {
  const before = marble.amount.value;
  move(2);
  assert.ok(Math.abs(marble.amount.value-before)<=.101);
  assert.equal(disposed,marble.bay.value===2 ? 1 : 0);
}
assert.equal(marble.bay.value,2);
marble.map.value!.addEventListener('dispose',()=>disposed++);
const choir = new Vector3(lackner.x,lackner.y,lackner.z+3);
marble.near(renderer,choir,new Matrix4());
requests[3].finish();
for(let i=0;i<30;i++) marble.near(renderer,choir,new Matrix4());
assert.equal(marble.bay.value,3);
assert.equal(marble.preview,undefined);
marble.map.value!.addEventListener('dispose',()=>disposed++);
move(0);
move(0,40);
requests[4].finish();
assert.ok(requests[4].stopped);
assert.equal(disposed,3);
assert.equal(marble.bay.value,-1);
assert.equal(marble.map.value,null);
assert.equal(marble.amount.value,0);
console.log('West marble streaming, cancellation, fades and disposal passed');
