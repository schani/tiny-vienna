// node scripts/check_handful.mjs
// Verifies that packed/interleaved/released attributes work across:
// 1. parcel.ts pack/unpack (Uint16x4 interleaved color + Int8x4 normal)
// 2. detail.ts Swarm + Swarm.bundle (InstancedInterleavedBuffer + aBld renumber)
// 3. handful() culling & distant() walking LOD before and after release()
// 4. trees.ts bush() foliage unpacked through parcel.ts + handful()
// 5. slices.ts cutUp() (shadow split) on interleaved/indexed/drawRange/instanced meshes
// 6. shapes.ts poolStatic(..., true) + Raycaster.intersectObjects() (statue picking)
// 7. life/ride.ts projectRide() with released Int16x4 interleaved source LOD
// 8. life/bodyMesh.ts InstancedInterleavedBuffer geometry with cutUp()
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
      export { createDetail, setShapes, distant } from './render/detail';
      export { cutUp } from './render/slices';
      export { poolStatic, disposeScan } from './render/shapes';
      export { bufferOf } from './render/compact';
      export { projectRide } from './geometry/life/ride';
      export { G } from './render/shading';
      export { bush } from './geometry/trees';
    `,
  },
  bundle: true, format: 'esm', platform: 'node',
  define: { 'import.meta.env': '{}', '__BUILD__': '""' },
  outfile: out, logLevel: 'error',
});
await stop();

globalThis.window = { innerWidth: 1000, innerHeight: 700, devicePixelRatio: 2 };
const M = await import(out);
await unlink(out);
const { THREE, pack, unpack, handful, dropHandfuls, createDetail, setShapes, distant, cutUp, poolStatic, disposeScan, bufferOf, projectRide, G, bush } = M;

const makeBox = (n = 1) => {
  const g = new THREE.BoxGeometry(1, 1, 1, n, n, n);
  const c = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < c.length; i++) c[i] = 0.5;
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
};

// 1-3: parcel pack/unpack + Swarm.bundle (with instanceColor + aBld) + release() + handful() + distant()
{
  const near = makeBox(3), far = makeBox(1);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true });
  const im1 = new THREE.InstancedMesh(near, mat, 20);
  const im2 = new THREE.InstancedMesh(makeBox(2), mat, 16);
  const m4 = new THREE.Matrix4(), colC = new THREE.Color(0.8, 0.7, 0.6);
  for (let i = 0; i < 20; i++) {
    im1.setMatrixAt(i, m4.makeTranslation(i * 10, 0, 0));
    im1.setColorAt(i, colC);
  }
  for (let i = 0; i < 16; i++) {
    im2.setMatrixAt(i, m4.makeTranslation(i * 10, 0, 20));
    im2.setColorAt(i, colC);
  }
  im1.geometry.setAttribute('aBld', new THREE.InstancedBufferAttribute(new Float32Array(20).fill(7), 1));
  im2.geometry.setAttribute('aBld', new THREE.InstancedBufferAttribute(new Float32Array(16).fill(9), 1));
  setShapes(im1, near, far, 7, far, far, 50);

  const rootG = new THREE.Group();
  rootG.add(im1, im2);
  const { parcel } = pack(rootG);
  const { group } = unpack(parcel);
  const [u1, u2] = group.children;
  const col = u1.geometry.getAttribute('color');
  const nor = u1.geometry.getAttribute('normal');
  assert.equal(col.isInterleavedBufferAttribute, true, 'parcel unpack packs Float32x3 colors into Uint16x4 InterleavedBufferAttribute');
  assert.ok(nor.array instanceof Int8Array && nor.itemSize === 4, 'parcel unpack packs normals into Int8x4');
  assert.ok(u1.geometry.boundingSphere && u1.geometry.boundingBox, 'parcel unpack precomputes bounds');

  // Swarm.bundle() packs instanceMatrix + instanceColor + aBld into InstancedInterleavedBuffer
  const detail = createDetail([new THREE.Group()], 0.55, { shape: async () => { throw new Error('no'); }, dismiss() {} });
  detail.take(group);
  detail.select({ zoom: 12, sharpness: 60, key: 'walk', inside: () => true });
  assert.equal(u1.instanceMatrix.isInterleavedBufferAttribute, true, 'Swarm.bundle() packs instanceMatrix');
  assert.equal(u1.instanceColor.isInterleavedBufferAttribute, true, 'Swarm.bundle() packs instanceColor');
  assert.equal(u1.geometry.getAttribute('aBld').isInterleavedBufferAttribute, true, 'Swarm.bundle() packs aBld');
  assert.equal(u2.instanceMatrix.isInterleavedBufferAttribute, true, 'Swarm.bundle() packs second swarm');

  // Simulate GPU upload releasing shared CPU vertex buffers
  for (const g of [u1.geometry, u2.geometry]) {
    for (const a of Object.values(g.attributes)) {
      const b = bufferOf(a);
      if (b.onUploadCallback) b.onUploadCallback();
    }
    if (g.index?.onUploadCallback) g.index.onUploadCallback();
  }
  assert.equal(col.data.array, null, 'vertex color CPU array released after GPU upload');

  // handful() culls bundled + released-vertex meshes at both zero and non-zero offsets
  const nearSub1 = handful(u1, (x) => x < 25);
  assert.ok(nearSub1 && nearSub1 !== u1 && nearSub1.count === 3, 'handful() culls bundled + released-vertex mesh');
  assert.equal(nearSub1.geometry.getAttribute('color'), col, 'handful() shares vertex color attribute');
  assert.equal(nearSub1.geometry.getAttribute('aBld').array[0], 7, 'handful() copies bundled aBld');

  const nearSub2 = handful(u2, (x) => x >= 130);
  assert.ok(nearSub2 && nearSub2 !== u2 && nearSub2.count === 3, 'handful() culls second bundled mesh at non-zero offset');
  assert.equal(nearSub2.geometry.getAttribute('aBld').array[0], 9, 'handful() copies second bundled aBld');

  // distant() walking LOD proxy works after Swarm.bundle() + release()
  const d = distant(u1);
  assert.ok(d, 'distant() returns proxy for bundled unpacked InstancedMesh');
  const dMesh = Array.isArray(d) ? d[1].mesh : d.mesh;
  const farSub = handful(dMesh, (x) => x > 155);
  assert.ok(farSub && farSub !== dMesh && farSub.count === 4, 'handful() culls distant() proxy after bundle + release');

  // Shadow split cutUp() handles bundled/interleaved InstancedMeshes
  const slices = cutUp([nearSub1, farSub], 100);
  assert.ok(slices.length >= 1 && slices.every((s) => s.cost > 0), 'cutUp() handles interleaved/instanced meshes');

  dropHandfuls();
}

// 4: trees.ts bush() foliage unpacked through parcel.ts + handful() culling
{
  const gNear = bush('ovate', '#4c6b3a', 31, 70, 0.6);
  const gFar = bush('ovate', '#4c6b3a', 31, 18, 1.2);
  const im = new THREE.InstancedMesh(gNear, new THREE.MeshStandardMaterial({ vertexColors: true }), 16);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 16; i++) im.setMatrixAt(i, m4.makeTranslation(i * 5, 0, 0));
  setShapes(im, gNear, gFar, 7, gFar, gFar, 40);
  const rootG = new THREE.Group();
  rootG.add(im);
  const { parcel } = pack(rootG);
  const { group } = unpack(parcel);
  const u = group.children[0];
  assert.equal(u.geometry.getAttribute('color').isInterleavedBufferAttribute, true, 'trees.ts bush() color packed to Uint16x4');
  const sub = handful(u, (x) => x < 12);
  assert.ok(sub && sub !== u && sub.count === 3, 'handful() culls packed trees.ts bush()');
  dropHandfuls();
}

// 5-6: poolStatic(..., true) + Raycaster.intersectObjects() (statue picking on Int16x4 InterleavedBuffer) + cutUp()
{
  const makeScan = (ox) => {
    const pos = new Int16Array([0, 0, 0, 0, 1000, 0, 0, 0, 0, 1000, 0, 0]);
    const nor = new Int8Array([0, 0, 127, 0, 0, 0, 127, 0, 0, 0, 127, 0]);
    const col = new Uint16Array([32768, 32768, 32768, 0, 32768, 32768, 32768, 0, 32768, 32768, 32768, 0]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(pos, 4), 3, 0, false));
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true));
    g.setAttribute('color', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(col, 4), 3, 0, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2]), 1));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true }));
    m.scale.setScalar(1 / 1000);
    m.position.set(ox, 0, 0);
    m.updateMatrixWorld(true);
    return m;
  };
  const mA = makeScan(0), mB = makeScan(5);
  poolStatic([mA, mB], true);
  assert.equal(mA.geometry.drawRange.start, 0);
  assert.equal(mB.geometry.drawRange.start, 3);
  assert.ok(mA.geometry.boundingSphere && mB.geometry.boundingSphere, 'poolStatic preserves boundingSphere');

  const ray = new THREE.Raycaster(new THREE.Vector3(5.2, 0.2, 2), new THREE.Vector3(0, 0, -1));
  const hits = ray.intersectObjects([mA, mB], false);
  assert.equal(hits.length, 1, 'Raycaster hits pooled Int16x4 scan at non-zero drawRange/offset');
  assert.equal(hits[0].object, mB, 'Raycaster picks second pooled scan');

  assert.equal(cutUp([mA, mB], 50000).length, 1, 'cutUp() handles pooled scans');
  disposeScan(mA.geometry);
  disposeScan(mB.geometry);
}

// 7: ride.ts projectRide() with released Int16x4 interleaved source LOD
{
  const g = new THREE.BufferGeometry();
  const pos = new Int16Array([0, 0, 0, 0, 100, 0, 0, 0, 0, 100, 0, 0]);
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(pos, 4), 3, 0, false));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2]), 1));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  g.getAttribute('position').data.array = null;

  const body = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), 4);
  body.geometry.setAttribute('iMove', new THREE.InstancedBufferAttribute(new Float32Array(16), 4));
  body.count = 2;
  const shade = new THREE.InstancedMesh(body.geometry, new THREE.MeshBasicMaterial(), 4);
  G.gLampOn.value = 1;
  projectRide(shade, body, g);
  assert.equal(shade.visible, true);
  assert.equal(shade.count, 2);
  assert.equal(shade.geometry.boundingSphere, g.boundingSphere, 'projectRide preserves boundingSphere after release');
  assert.equal(shade.geometry.getAttribute('position'), g.getAttribute('position'), 'projectRide preserves interleaved position');
}

// 8: people-style InstancedBufferGeometry with InstancedInterleavedBuffer + cutUp()
{
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
  const poses = new THREE.InstancedInterleavedBuffer(new Float32Array(8 * 4), 4, 1);
  g.setAttribute('iPlace', new THREE.InterleavedBufferAttribute(poses, 4, 0));
  g.instanceCount = 8;
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
  const slices = cutUp([m], 50000);
  assert.equal(slices.length, 1);
  assert.equal(slices[0].cost, 1208, 'cutUp() counts instanced people geometry triangles');
}

console.log('check_handful: OK (packed/interleaved/released attrs across parcel, Swarm.bundle, handful, distant, trees, poolStatic/Raycaster, ride, people, cutUp)');
process.exit(0);
