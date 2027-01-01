// Run with Node. Exercise the same raw GL allocations as the renderer without creating a WebGL context.
import assert from 'node:assert/strict';
import { buildSync, stop } from 'esbuild';
import * as THREE from 'three';

const load = (entry) => {
  const out = buildSync({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', write: false });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].contents).toString('base64'));
};

async function check() {
  const { crate, uncrate, cratesReady } = await load('src/render/crate.ts');
  await cratesReady;
  const vertices = Float32Array.from({ length: 120000 }, (_, i) => Math.sin(i));
  const image = Uint8Array.from({ length: 65536 }, (_, i) => i % 239);
  const packed = await crate({ vertices, image, same: vertices }, new Map([[vertices, 12]]));
  const copy = await uncrate(packed.buffer);
  assert.equal(packed.byteLength, 0, 'decoded parcel should no longer retain the encoded copy');
  assert.deepEqual(copy.vertices, vertices);
  assert.deepEqual(copy.image, image);
  assert.equal(copy.vertices, copy.same);
  const { depthOnlyTarget } = await load('src/render/depthTarget.ts');
  const textures = new Set(), frames = new Set(), props = new Map();
  const alloc = (set) => { const handle = {}; set.add(handle); return handle; };
  const gl = new Proxy({
    createTexture: () => alloc(textures), createFramebuffer: () => alloc(frames),
    deleteTexture: t => assert.ok(textures.delete(t)), deleteFramebuffer: f => assert.ok(frames.delete(f)),
  }, { get: (obj, key) => obj[key] ?? (() => {}) });
  const renderer = {
    getContext: () => gl, resetState() {},
    properties: { get(t) { if (!props.has(t)) props.set(t, {}); return props.get(t); }, remove(t) { props.delete(t); } },
  };
  // The street spare, facade and lamp shadows all use the same helper.
  for (const type of [THREE.UnsignedShortType, THREE.UnsignedIntType]) {
    for (let i = 0; i < 12; i++) {
      const target = depthOnlyTarget(renderer, 4096, 4096, { type, filter: THREE.NearestFilter });
      assert.equal(textures.size, 1);
      target.dispose();
      assert.deepEqual([textures.size, frames.size, props.size], [0, 0, 0], 'shadow storage after disposal');
    }
  }
  console.log('Shadow targets returned all textures, framebuffers and renderer properties.');
}
try { await check(); } finally { await stop(); }
