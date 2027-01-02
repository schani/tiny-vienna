// node scripts/check_memory.mjs [dist [--baseline]]
// --baseline measures the old 102 layout before station files were split.
// Pass a baked site to check all shipped parts and the fine meshes they describe.
// Exercise the same raw GL allocations as the renderer without creating a WebGL context.
import { deflateRawSync, gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { build, buildSync, stop } from 'esbuild';
import * as THREE from 'three';

const load = (entry) => {
  const out = buildSync({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', write: false });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].contents).toString('base64'));
};

async function check() {
  const { nearEntrance } = await load('src/geometry/stationRange.ts');
  const gates = [[0, 0], [500, 0]];
  const wanted = (x, resident = false, near = true) => nearEntrance({ x, z: 0, near }, gates, resident);
  assert.ok(wanted(119) && wanted(381) && !wanted(121));
  assert.ok(wanted(199, true) && !wanted(201, true) && !wanted(500, true, false));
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
  for (const Kind of [Uint16Array, Uint32Array]) {
    const index = Kind.from({ length: 60000 }, (_, i) => i);
    const bytes = await crate({ index }, new Map([[index, 0]]));
    const result = await uncrate(bytes.buffer);
    assert.equal(index.byteLength, 60000 * Kind.BYTES_PER_ELEMENT);
    assert.deepEqual(result.index, index);
  }
  // Ground parcels can reference one shipped image more than once.
  const { recall, fetchFine, fetchPicture } = await load('src/geometry/drawers.ts');
  const picture = Uint8Array.from({ length: 60000 }, (_, i) => (i * 41 ^ i >> 2) & 255);
  const built = await crate({ parcel: { textures: [{ mark: 'same' }, { mark: 'same' }] } }, new Map());
  const stored = await crate(picture, new Map());
  const keys = [];
  const ground = await recall('ground', new Set(), async key => {
    keys.push(key);
    return key === 'ground' ? built.buffer : stored.buffer;
  });
  assert.deepEqual(keys, ['ground', 'picture same']);
  const [a, b] = ground.parcel.textures;
  assert.deepEqual(a.data, picture);
  assert.deepEqual(b.data, picture);
  assert.notEqual(a.data.buffer, b.data.buffer);
  // Repeat the other readers against the same Blob, with backing stores
  // above the transfer threshold. Each result must survive the other read.
  const points = Float32Array.from({ length: 24000 }, (_, i) => (i % 12000) / 1024);
  const fine = new Blob([await crate([points], new Map(), new Map([[points, { step: 1 / 1024, size: 3 }]]))]);
  const art = new Blob([await crate(picture, new Map(), undefined, true)]);
  for (const [blob, read, expected] of [
    [fine, () => fetchFine('', '', '', fine), [points]],
    [art, () => fetchPicture('', '', art, null), picture],
  ]) {
    assert.ok(blob.size > 8192);
    const both = await Promise.all([read(), read()]);
    for (const result of both) assert.deepEqual(result, expected);
  }
  const { unload } = await load('src/geometry/shipped.ts');
  const header = Buffer.from(JSON.stringify([['picture', picture.length, [[0, 0, 9000]]]]));
  const size = Buffer.alloc(4);
  size.writeUInt32LE(header.length);
  const shared = new Blob([deflateRawSync(picture.subarray(0, 9000))]);
  const section = new Blob([deflateRawSync(Buffer.concat([size, header, picture.subarray(9000)]))]);
  const pairOfParts = await Promise.all([unload(section, shared), unload(section, shared)]);
  for (const part of pairOfParts) {
    const bytes = part.get('picture');
    assert.deepEqual(new Uint8Array(bytes), picture);
    bytes.transfer(0);
  }
  const { encodeRoadsPayload, readRoads, readRoadsContext } = await load('src/geometry/roadsPack.ts');
  const roads = { surfaces: [], walls: [], zebras: [], context: Array.from({ length: 6000 }, (_, i) => [i, 'grey', i, 1, 0, i]) };
  const raw = encodeRoadsPayload(roads);
  for (const file of [new Blob([raw]), new Blob([deflateRawSync(raw)])]) {
    assert.ok(file.size > 8192);
    const [full, subset] = await Promise.all([readRoads(file), readRoadsContext(file)]);
    assert.deepEqual(full, roads);
    assert.deepEqual(subset, roads.context);
  }
  const { poolStatic, pool, shapesOf, disposeScan, taskFor } = await load('src/render/shapes.ts');
  const { packPaint, paintShader } = await load('src/render/tints.ts');
  const tint = { arrays: [new Float32Array(0), new Uint16Array(65536 * 4), new Int8Array(65536 * 4)] };
  for (let i = 0; i < 65536; i++) tint.arrays[1].set([i, i, i, i % 32768], i * 4);
  packPaint(tint, [
    { name: 'color', at: 1, stride: 4, size: 3, normalized: true, offset: 0 },
    { name: 'aBld', at: 1, stride: 4, size: 1, offset: 3 },
    { name: 'normal', at: 2, stride: 4, size: 4, offset: 0 },
  ]);
  assert.equal(tint.arrays[1].byteLength, 65536 * 4);
  const srgb = v => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
  for (let i = 0; i < 65536; i++) {
    const j = 4 * i;
    assert.equal(tint.arrays[1][j + 3] + (-1 - tint.arrays[2][j + 3]) * 256, i % 32768);
    assert.ok(Math.abs(srgb((tint.arrays[1][j] / 255) ** 2) - srgb(i / 65535)) < 0.8);
  }
  const { onGrid, gridShader } = await load('src/render/streetGrid.ts');
  const patched = paintShader(gridShader('attribute float aBld;\nfloat squash(){return aBld;}\nvoid main() {gl_Position = vec4(position, 1.0);}'));
  assert.ok(patched.indexOf('#define aBld') > 0 && patched.indexOf('#define aBld') < patched.indexOf('float squash'));
  assert.ok(patched.indexOf('#define position') > 0 && patched.indexOf('#define position') < patched.indexOf('gl_Position'));
  const layout = [{ name: 'position', at: 0, size: 3, stride: 3, offset: 0, normalized: false }];
  const plan = { layout, constants: [] };
  const edge = [31.9999, -0.071, -32.0003];
  const tiles = [-1, 1].map(side => {
    const points = Float32Array.from({ length: 3000 }, (_, i) => i < 3 ? edge[i] : Math.sin(i) * side * (i % 3 === 1 ? 120 : 980));
    const w = { arrays: [points], index: new Uint16Array([0, 1, 2]), chunks: [{ corner: 0, from: 0, count: 3, box: [-980, -120, -980, 980, 120, 980] }] };
    const original = points.slice();
    assert.ok(onGrid(w, layout));
    assert.equal(w.arrays[0].byteLength, 8000);
    return { w, original };
  });
  pool(tiles.map(t => t.w), [plan, plan]);
  for (const { w, original } of tiles) {
    const [g] = shapesOf(w, plan, false);
    const pos = g.attributes.position, tile = g.attributes.aStreetTile;
    for (let i = 0; i < 1000; i++) {
      const t = tile.getX(i);
      const hi = [(t & 63) - 32, ((t >> 6) & 15) - 4, (t >> 10) - 32];
      const low = [pos.getX(i), pos.getY(i), pos.getZ(i)];
      for (let k = 0; k < 3; k++) assert.equal(low[k] / 2048 + hi[k] * 32, Math.round(original[i * 3 + k] * 2048) / 2048 || 0);
    }
  }
  assert.equal(layout.length, 1);
  assert.equal(layout[0].stride, 3);
  // House facade meshes carrying aWall/aTrim must also qualify for half-millimetre street grid packing.
  {
    const facadeLayout = [
      { name: 'position', at: 0, size: 3, stride: 3, offset: 0, normalized: false },
      { name: 'aWall', at: 1, size: 4, stride: 4, offset: 0, normalized: false },
      { name: 'aTrim', at: 2, size: 4, stride: 4, offset: 0, normalized: true },
    ];
    const pts = Float32Array.from({ length: 900 }, (_, i) => (i % 3 === 1 ? 12 : (i % 100) - 50));
    const w = { arrays: [pts, new Uint16Array(1200), new Uint8Array(1200)], index: new Uint16Array([0, 1, 2]), chunks: [{ corner: 0, from: 0, count: 3, box: [-50, 0, -50, 50, 20, 50] }] };
    assert.ok(onGrid(w, facadeLayout));
    assert.equal(w.arrays[0].byteLength, 2400);
  }
  const pair = [6000, 9000].map(n => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    geometry.setIndex(new THREE.BufferAttribute(Uint16Array.from({ length: n }, (_, i) => i % 3), 1));
    return new THREE.Mesh(geometry);
  });
  pair[1].geometry.setDrawRange(0, 7500);
  poolStatic(pair);
  assert.equal(pair[0].geometry.index, pair[1].geometry.index);
  assert.deepEqual(pair.map(m => m.geometry.drawRange), [{ start: 0, count: 6000 }, { start: 6000, count: 7500 }]);
  // Two separately evicted scans, with the same interleaving and picker
  // as the far statues. The worker must only see its own three corners.
  const scans = [1, 4].map(x => {
    const g = new THREE.BufferGeometry();
    const b = new THREE.InterleavedBuffer(new Int16Array([x, 0, 0, 8, x + 1, 0, 0, 9, x, 1, 0, 10]), 4);
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(b, 3, 0));
    g.setAttribute('aCover', new THREE.InterleavedBufferAttribute(b, 1, 3));
    g.setIndex([0, 1, 2]);
    return new THREE.Mesh(g);
  });
  poolStatic(scans, true);
  const [left, right] = scans;
  assert.equal(left.geometry.index, right.geometry.index);
  const ray = new THREE.Raycaster(new THREE.Vector3(4.2, 0.2, 1), new THREE.Vector3(0, 0, -1));
  assert.deepEqual(ray.intersectObjects(scans).map(hit => hit.object), [right]);
  for (const [i, m] of scans.entries()) {
    m.geometry.addEventListener('dispose', () => {
      assert.equal(!!m.geometry.index, i === 1);
      assert.equal(!!m.geometry.attributes.aCover, i === 1);
    });
    disposeScan(m.geometry);
    const job = taskFor(m, 1, 1, 'keep');
    assert.deepEqual([...job.index], [0, 1, 2]);
    assert.equal(job.parts[0].array.length, 12);
    assert.equal(job.parts[0].array[0], 1 + i * 3);
    assert.equal(job.parts[1].offset, 3);
  }
  // A display arrives as an empty mesh. Two visits must restore and
  // release the model, placements and paint in step with its station.
  const { createDetail } = await load('src/render/detail.ts');
  const { shape } = await load('src/render/weld.ts');
  const detail = createDetail([new THREE.Group()], .55, { dismiss() {} });
  await detail.ready;
  const prototype = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
  const result = shape({ ...taskFor(prototype, 0, .55, 'sole'), coarse: null });
  const mesh = new THREE.InstancedMesh(new THREE.BufferGeometry(), prototype.material, 0);
  const { near } = result;
  result.near = null;
  mesh.userData = { piece: ['hall test', 0], copies: true, shape: result };
  detail.take(new THREE.Group().add(mesh));
  let released = 0;
  mesh.addEventListener('dispose', () => released++);
  for (const count of [2, 4]) {
    const w = structuredClone(near);
    w.copies = { matrix: new Float32Array(16 * count), color: new Float32Array(3 * count) };
    await detail.furnish([{ piece: 'hall test', fine: [w] }], async () => {});
    assert.equal(mesh.count, count);
    assert.equal(mesh.instanceColor.count, count);
    assert.ok(mesh.geometry.index);
    detail.strip('hall test');
    detail.sweep();
    assert.equal(mesh.count, 0);
    assert.equal(mesh.instanceMatrix.array.byteLength, 0);
    assert.equal(mesh.instanceColor, null);
    assert.equal(mesh.geometry.index, null);
  }
  assert.equal(released, 2);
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
  // WalkGrid.compact() must preserve every cell, height, paving, surf and crossing query and support night/day PARKED mutations.
  {
    const { WalkGrid, BLOCK, ROAD, PARKED, MARKET } = await load('src/geometry/life/grid.ts');
    const g = new WalkGrid({ x0: -20, z0: -20, x1: 20, z1: 20 });
    const palette = [0, 5, 13, 20, 23, 25, 26, 27, 29, 30, 32, 33, 34, 35, 42, 52];
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
      const k = j * g.w + i;
      if (i < 24 && j < 24) { g.cells[k] = BLOCK; continue; } // uniform tile
      g.cells[k] = (i + j) % 7 === 0 ? ROAD : (i * 3 + j) % 11 === 0 ? MARKET : 0;
      g.heights[k] = palette[(i * 5 + j * 3) % palette.length];
      g.surf[k] = ((i + j) % 5 === 0 ? 12 : 0) | ((i * 7 + j) % 13 === 0 ? 128 : 0);
    }
    const ref = new WalkGrid({ x0: -20, z0: -20, x1: 20, z1: 20, cells: g.cells.slice(), heights: g.heights.slice(), surf: g.surf.slice(), ramps: [] });
    g.compact();
    assert.equal(g.cells.byteLength, 0);
    assert.equal(g.heights.byteLength, 0);
    assert.equal(g.surf.byteLength, 0);
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
      const x = g.ox + (i + 0.5) * g.res, z = g.oz + (j + 0.5) * g.res, k = j * g.w + i;
      assert.equal(g.get(x, z), ref.get(x, z));
      assert.equal(g.canWalk(x, z), ref.canWalk(x, z));
      assert.equal(g.heightAt(k), ref.heights[k]);
      assert.equal(g.height(x, z), ref.height(x, z));
      assert.equal(!!g.surfAt(x, z), !!ref.surfAt(x, z));
      assert.equal(g.crossing(x, z), !!(ref.surf[k] & 128));
    }
    for (const [x, z] of [[-12.3, -11.7], [5.2, 7.8], [0.1, -0.2]]) {
      assert.equal(g.paving(x, z), ref.paving(x, z));
    }
    // Mutating both uniform and mixed tiles (day/night taxi/van PARKED bits) must match dense WalkGrid.
    const addedG = [], addedRef = [];
    for (const [x, z] of [[-14, -14], [6, 6]]) {
      g.stampBox(x, z, 0.3, 2.2, 1.0, PARKED, addedG);
      ref.stampBox(x, z, 0.3, 2.2, 1.0, PARKED, addedRef);
    }
    assert.deepEqual(addedG, addedRef);
    for (const k of addedG) {
      const i = k % g.w, j = (k - i) / g.w;
      assert.equal(g.get(g.ox + (i + 0.5) * g.res, g.oz + (j + 0.5) * g.res), ref.get(g.ox + (i + 0.5) * g.res, g.oz + (j + 0.5) * g.res));
    }
    for (const k of addedG) { g.clearBit(k, PARKED); ref.cells[k] &= ~PARKED; }
    for (const k of addedG) {
      const i = k % g.w, j = (k - i) / g.w;
      assert.equal(g.get(g.ox + (i + 0.5) * g.res, g.oz + (j + 0.5) * g.res), ref.get(g.ox + (i + 0.5) * g.res, g.oz + (j + 0.5) * g.res));
    }
  }
  // Handful caches must be swept and dropped cleanly when leaving street areas.
  {
    const { handful, sweepHandfuls, dropHandfuls } = await load('src/render/handful.ts');
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 16);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 16; i++) inst.setMatrixAt(i, m.makeTranslation(i * 2, 0, 0));
    const sub = handful(inst, (x) => x < 10);
    assert.ok(sub && sub !== inst && sub.count === 5);
    let disposed = 0;
    sub.addEventListener('dispose', () => disposed++);
    sweepHandfuls(60_000);
    assert.equal(disposed, 0, 'active handful must survive sweep within maxAge');
    sweepHandfuls(-1);
    assert.equal(disposed, 1, 'stale handful must be disposed on sweep');
    const sub2 = handful(inst, (x) => x < 10);
    let dropped = 0;
    sub2.addEventListener('dispose', () => dropped++);
    dropHandfuls();
    assert.equal(dropped, 1, 'dropHandfuls must dispose all cached handfuls');
  }
  // Standalone Float32x3 vertex colors must compact to 4-byte-aligned normalized Uint16x4.
  {
    const { compact, bufferOf } = await load('src/render/compact.ts');
    const g = new THREE.BufferGeometry();
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array([0, 0.25, 1, 0.5, 0.75, 0.1]), 3));
    compact(g);
    const col = g.getAttribute('color');
    const buf = bufferOf(col);
    assert.ok(buf.array instanceof Uint16Array && buf.array.byteLength === 16, '2 vertices packed into 16 bytes (8 B/vert)');
    assert.equal(col.normalized, true);
    assert.ok(Math.abs(col.getY(0) - 0.25) < 1e-4);
    assert.ok(Math.abs(col.getZ(1) - 0.1) < 1e-4);
  }
  // Night vehicle/horse shadow projection shares released LOD attributes and must preserve boundingSphere/Box.
  {
    const out = buildSync({
      stdin: { resolveDir: process.cwd(), contents: `export { projectRide } from './src/geometry/life/ride.ts'; export { G } from './src/render/shading.ts'; export { release } from './src/render/compact.ts';` },
      bundle: true, platform: 'node', format: 'esm', write: false,
    });
    const { projectRide, G, release } = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].contents).toString('base64'));
    const shape = new THREE.BufferGeometry();
    const pos = new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3);
    shape.setAttribute('position', pos);
    shape.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2]), 1));
    shape.computeBoundingSphere();
    shape.computeBoundingBox();
    release(pos);
    pos.onUploadCallback();
    const body = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 1);
    const shade = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 1);
    const prevLamp = G.gLampOn.value;
    G.gLampOn.value = 1;
    try {
      projectRide(shade, body, shape);
      assert.equal(shade.geometry.boundingSphere, shape.boundingSphere, 'projectRide must copy boundingSphere from released LOD');
      assert.equal(shade.geometry.boundingBox, shape.boundingBox, 'projectRide must copy boundingBox from released LOD');
    } finally {
      G.gLampOn.value = prevLamp;
    }
  }
  // Background rebuilds with shipped parts keep one heavy worker (recycled every 12 builds) and two lightweight workers free,
  // while urgent near builds still use free workers immediately and shed extra heavy workers once nothing near waits.
  {
    const workers = [];
    const prevWorker = globalThis.Worker, prevOffscreen = globalThis.OffscreenCanvas;
    let holdNear = false;
    const pendingReplies = [];
    class FakeWorker {
      constructor() {
        this.msgs = [];
        this.terminated = false;
        this.builds = 0;
        this.listeners = new Map();
        workers.push(this);
      }
      addEventListener(type, fn) { (this.listeners.get(type) ?? this.listeners.set(type, []).get(type)).push(fn); }
      postMessage(msg) {
        this.msgs.push(msg);
        if (msg.do === 'build') {
          this.builds++;
          const finish = () => {
            if (this.terminated) return;
            this.onmessage?.({ data: { n: msg.n, built: null } });
            this.onmessage?.({ data: { n: msg.n, kept: {}, pieces: false } });
          };
          if (holdNear) pendingReplies.push(finish);
          else queueMicrotask(finish);
        } else if (msg.do === 'fine') {
          queueMicrotask(() => {
            if (this.terminated) return;
            this.onmessage?.({ data: { n: msg.n, fine: [] } });
          });
        }
      }
      terminate() { this.terminated = true; }
    }
    globalThis.Worker = FakeWorker;
    globalThis.OffscreenCanvas = class {};
    try {
      const out = await build({
        entryPoints: ['src/geometry/builders.ts'], bundle: true, platform: 'node', format: 'esm', write: false,
        plugins: [{ name: 'worker-url', setup(b) { b.onResolve({ filter: /\?worker&url$/ }, () => ({ path: 'w', namespace: 'w' })); b.onLoad({ filter: /.*/, namespace: 'w' }, () => ({ contents: 'export default "fake-worker";' })); } }],
      });
      const { Builders } = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].contents).toString('base64'));
      const b = new Builders();
      b.shipment = { has: () => true, cost: new Map(), quiet: true, hands: 1, share() {} };
      b.tell({ do: 'open', files: {}, around: null, landmarks: [], fonts: '', now: false });
      b.ease(true);
      b.release();
      b.background(true, new Set());
      const jobs = [];
      for (let i = 0; i < 15; i++) jobs.push(b.make({ kind: 'landmark', id: 'l' + i, replaces: [] }, () => i, true, Promise.resolve()).kept);
      const fineRes = await b.fine('l0', 'k', null, () => -1);
      assert.deepEqual(fineRes, []);
      await Promise.all(jobs);
      const buildersUsed = workers.filter(w => w.builds > 0);
      assert.equal(buildersUsed.length, 2, 'one heavy worker replaced once after 12 builds');
      assert.ok(buildersUsed[0].terminated && buildersUsed[0].builds === 12, 'heavy worker recycled after 12 builds');
      assert.equal(buildersUsed[1].builds, 3, 'replacement worker completed remaining builds');
      const lights = workers.filter(w => !w.terminated && w.builds === 0);
      assert.ok(lights.length >= 2, 'two lightweight workers stay free at rest');
      assert.ok(lights.some(w => w.msgs.some(m => m.do === 'fine')), 'lightweight worker served fine fetch without opening workshop');
      assert.ok(buildersUsed[1].msgs.some(m => m.do === 'open' && m.now === false), 'recycled worker receives open with now:false');

      // When a near piece waits while the heavy worker is busy, a second worker takes it immediately,
      // and is replaced with a fresh lightweight worker once nothing near waits.
      holdNear = true;
      let jumped = false;
      const farW = { kind: 'landmark', id: 'far', replaces: [] };
      const nearW = { kind: 'landmark', id: 'near', replaces: [] };
      const farP = b.make(farW, () => 100, true, Promise.resolve()).kept;
      const nearP = b.make(nearW, () => (jumped ? -500 : 300), true, Promise.resolve()).kept;
      await new Promise(r => setImmediate(r));
      assert.equal(pendingReplies.length, 1, 'only one background spare build starts while still');
      jumped = true;
      b.background(false, new Set([nearW]));
      assert.equal(pendingReplies.length, 2, 'near piece starts immediately on a free worker while heavy worker is busy');
      const extraHeavy = workers.filter(w => !w.terminated && w.builds > 0);
      assert.equal(extraHeavy.length, 2, 'two workers build concurrently while near piece waits');
      while (pendingReplies.length) pendingReplies.shift()();
      await Promise.all([farP, nearP]);
      b.background(true, new Set());
      const liveHeavy = workers.filter(w => !w.terminated && w.builds > 0);
      assert.equal(liveHeavy.length, 1, 'extra heavy worker replaced once nothing near waits');
      b.dismiss();
    } finally {
      globalThis.Worker = prevWorker;
      globalThis.OffscreenCanvas = prevOffscreen;
    }
  }
}

// Optional production build argument. Read each shipped section once. The headers
// include the decoded byte counts of fine shapes built later on the visitor's machine.
async function checkParts(dist, baseline) {
  const { readFile } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const { unload } = await load('src/geometry/shipped.ts');
  const read = file => readFile(join(dist, 'parts', file));
  const { common, parts } = JSON.parse(await read('index.json'));
  const shared = new Blob([await read(common)]);
  const { nearEntrance } = await load('src/geometry/stationRange.ts');
  const fine = [], halls = [], totals = {};
  for (const [id, file] of parts) {
    const crates = await unload(new Blob([await read(file)]), shared);
    const raw = crates.get(id);
    const length = new DataView(raw).getUint32(0, true);
    const [notes, text] = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, length)));
    const { pieces, parcel, files } = JSON.parse(text);
    const key = id.split(' ')[0], kind = ['houses', 'ground', 'shops', 'furniture', 'walk'].includes(key) ? key : 'landmark';
    const row = totals[kind] ??= { sections: 0, decoded: 0, fine: 0, largest: 0 };
    row.sections++;
    for (const note of notes) row.decoded += note.length * globalThis[note.$].BYTES_PER_ELEMENT;
    if (id === 'furniture') assert.equal(!!files, !baseline, 'use --baseline only for the old station layout');
    if (id === 'furniture' && !baseline) {
      for (const m of parcel.meshes) if (m.userData.enclosure?.startsWith('hall ')) {
        const { shape, piece, enclosure } = m.userData;
        assert.ok(shape && !shape.near && !shape.coarse && !m.instances && m.geometry < 0 && piece?.[0] === enclosure,
          'resident station geometry ' + enclosure);
      }
      for (const t of parcel.textures) if (t.whole) assert.ok(files['picture ' + t.mark], 'missing large picture');
    }
    for (const p of pieces) {
      if (id === 'furniture' && !baseline) {
        const file = files[p.key], raw = await read(file);
        const bytes = file.endsWith('.gz') ? gunzipSync(raw) : raw;
        const [notes, text] = JSON.parse(bytes.subarray(8, 8 + bytes.readUInt32LE(0)));
        assert.equal(JSON.parse(text).length, p.count, p.key);
        assert.equal(notes.reduce((sum,n) => sum + n.length * globalThis[n.$].BYTES_PER_ELEMENT, 0), p.bytes, p.key);
      }
      if (p.key.startsWith('hall ')) {
        assert.ok(id === 'furniture' && p.entrances?.length && !halls.some(h => h.key === p.key), p.key);
        assert.ok(p.bytes <= 10e6, p.key + ' exceeds 10 MB decoded');
        halls.push(p);
        continue;
      }
      row.fine += p.bytes;
      row.largest = Math.max(row.largest, p.bytes);
      fine.push({ ...p, id });
    }
  }
  console.table(totals);
  if (!baseline) {
    const street = join(dist, 'data', 'streetscape.json');
    const stairs = JSON.parse(await readFile(street).catch(async () => gunzipSync(await readFile(street + '.gz')))).stairwells;
    assert.deepEqual(halls.flatMap(h => h.entrances).sort(), stairs.map(s => [s.x, s.z]).sort(), 'station exits');
    console.table(halls.map(({ key, bytes, entrances }) => ({ station: key, decoded: bytes, exits: entrances.length })));
  }
  const resident = (x, z, near) => halls.reduce((sum, h) => sum + (nearEntrance({ x, z, near }, h.entrances) ? h.bytes : 0), 0);
  assert.equal(resident(60, -45, false), 0, 'distant station geometry');
  if (!baseline) console.log('Station bytes at Oper', resident(-41.49, 376.65, true));
  const outline = await load('src/outline.ts');
  const base = Object.values(totals).reduce((sum, row) => sum + row.decoded, 0);
  const peak = walkingSet(outline, base, fine, resident);
  if (baseline) return;
  // Version 102 measured with --baseline. The sum over every fine mesh
  // depends on which sections fit the shipping budget, not on the camera.
  assert.ok(peak <= 1_193_811_950 * 1.05, 'walking set exceeds version 102 by more than 5%');
  // Keep individual uploads bounded (decimal MB) and the separate street
  // furniture budget, excluding independently streamed stations.
  for (const [kind, limit] of Object.entries({ houses: 46, landmark: 50, ground: 10, shops: 2, furniture: 7, walk: 0 })) {
    assert.ok(totals[kind], 'missing ' + kind);
    assert.ok(totals[kind].largest <= limit * 1e6, kind + ' largest exceeds ' + limit + ' MB');
  }
  assert.ok(totals.furniture.decoded <= 20e6 && totals.furniture.fine <= 36e6, 'street furniture exceeds 20/36 MB');
}

// Working set for a single walk position, independent of route and eviction
// history. Like main.ts views() and Sections.needs, use distance to the box,
// the two walking discs and the replacement cathedral. Includes the base
// arrays of every shipped section. Excludes browser, textures, GPU copies,
// unshipped worker builds and anything retained from a previous view.
function walkingSet({ OUTLINE_BOX: { x0, x1, z0, z1 }, edgeDepth }, base, fine, resident) {
  const grid = [], step = 50;
  for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) {
    for (let z = Math.ceil(z0 / step) * step; z <= z1; z += step) {
      if (edgeDepth(x, z) < 0) continue;
      let bytes = base + resident(x, z, true);
      const nearDom = Math.hypot(x - 205, z + 285) < 210;
      for (const { box: [l, t, r, b], bytes: size, upTo, id } of fine) {
        if (nearDom && id.startsWith('stephansdom/')) continue;
        const distance = Math.hypot(Math.max(l - x, x - r, 0), Math.max(t - z, z - b, 0));
        if (distance < (upTo < 0.1 ? 145 : 220)) bytes += size;
      }
      grid.push({ x, z, bytes });
    }
  }
  grid.sort((a, b) => a.bytes - b.bytes);
  const percentile = q => grid[Math.ceil(q * grid.length) - 1];
  console.log('Walking geometry (decoded bytes), 50 m grid', {
    samples: grid.length, base,
    median: percentile(0.5), p95: percentile(0.95), maximum: grid.at(-1),
  });
  return grid.at(-1).bytes;
}

try {
  await check();
  if (process.argv[2]) await checkParts(process.argv[2], process.argv[3] === '--baseline');
} finally {
  await stop();
}
// shapes imports the renderer's cooperative scheduler, which keeps a MessageChannel open.
process.exit(0);
