// node scripts/check_handful.mjs
// Verifies that handful() still culls and enables distant() walking LOD on
// unpacked InstancedMeshes whose vertex colors were packed into Uint16x4
// InterleavedBufferAttributes by parcel.ts common(), and that dispose() leaves
// shared vertex attributes untouched.
import assert from 'node:assert/strict';
import { unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, stop } from 'esbuild';

const root = process.cwd();
const out = join(tmpdir(), 'check-handful-' + process.pid + '.mjs');

await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `
      export * as THREE from 'three';
      export { pack, unpack } from './geometry/parcel';
      export { handful, dropHandfuls } from './render/handful';
      export { setShapes, distant } from './render/detail';
    `,
  },
  bundle: true, format: 'esm', platform: 'node',
  define: { 'import.meta.env': '{}', '__BUILD__': '""' },
  outfile: out, logLevel: 'error',
});
await stop();

globalThis.window = { innerWidth: 1000, innerHeight: 700, devicePixelRatio: 2 };
const { THREE, pack, unpack, handful, dropHandfuls, setShapes, distant } = await import(out);
await unlink(out);

const makeBox = (n = 1) => {
  const g = new THREE.BoxGeometry(1, 1, 1, n, n, n);
  const c = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < c.length; i++) c[i] = 0.5;
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
};

const near = makeBox(3), far = makeBox(1);
const mat = new THREE.MeshStandardMaterial({ vertexColors: true });
const im = new THREE.InstancedMesh(near, mat, 20);
const m4 = new THREE.Matrix4();
for (let i = 0; i < 20; i++) im.setMatrixAt(i, m4.makeTranslation(i * 10, 0, 0));
setShapes(im, near, far, 7, far, far, 50);

const rootG = new THREE.Group();
rootG.add(im);
const { parcel } = pack(rootG);
const { group } = unpack(parcel);
const u = group.children[0];
const col = u.geometry.getAttribute('color');
assert.equal(col.isInterleavedBufferAttribute, true, 'parcel unpack should pack Float32x3 colors into Uint16x4 InterleavedBufferAttribute');

// Must cull down to 3 instances (x = 0, 10, 20) instead of returning `u` unchanged.
const nearSub = handful(u, (x) => x < 25);
assert.ok(nearSub && nearSub !== u, 'handful() must cull interleaved-color InstancedMesh');
assert.equal(nearSub.count, 3, 'handful() selected exact near subset');
assert.equal(nearSub.geometry.getAttribute('color'), col, 'handful() shares vertex color attribute');

// Must also work on distant() proxy geometry.
const d = distant(u);
assert.ok(d, 'distant() returns proxy for unpacked InstancedMesh');
const dMesh = Array.isArray(d) ? d[1].mesh : d.mesh;
const farSub = handful(dMesh, (x) => x > 155);
assert.ok(farSub && farSub !== dMesh, 'handful() must cull distant() proxy with interleaved color');
assert.equal(farSub.count, 4, 'handful() selected exact far subset (x = 160, 170, 180, 190)');

// Disposing handfuls must not detach or zero shared vertex color buffers.
dropHandfuls();
assert.ok(col.data.array.byteLength > 0, 'dropHandfuls() preserves shared color buffer');

console.log('check_handful: OK (Uint16x4 interleaved-color culling & distant() LOD verified)');
process.exit(0);
