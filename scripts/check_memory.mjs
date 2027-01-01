// Run with Node. Exercise the same raw GL allocations as the renderer without creating a WebGL context.
import assert from 'node:assert/strict';
import { buildSync, stop } from 'esbuild';
import * as THREE from 'three';

const load = (entry) => {
  const out = buildSync({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', write: false });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].contents).toString('base64'));
};

async function check() {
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
