// node scripts/check_detail_races.mjs
// Verifies that removing, discarding, releasing, or detaching a mesh at every
// await point in detail.ts (ready, adopt, furnish/breath, furnish/send) and
// statues.ts (fetchFar across breath/DecompressionStream under HELD eviction)
// never throws, drops and frees late buffers, counts dropped results, and
// leaves healthy siblings in the same batch intact.
import assert from 'node:assert/strict';
import { readFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, stop } from 'esbuild';

const root = process.cwd();
const out = join(tmpdir(), 'detail-races-' + process.pid + '.mjs');

const stubPlugin = {
  name: 'stub-detail-races',
  setup(b) {
    b.onResolve({ filter: /(^|\/)breath$/ }, () => ({ path: 'breath', namespace: 'v' }));
    b.onLoad({ filter: /^breath$/, namespace: 'v' }, () => ({
      contents: `
        let hooks = [];
        let alwaysDue = false;
        export const setAlwaysDue = (v) => { alwaysDue = v; };
        export const onBreath = (fn) => { hooks.push(fn); };
        export const due = () => alwaysDue || hooks.length > 0;
        export const breath = async () => {
          const fn = hooks.shift();
          await Promise.resolve();
          if (fn) await fn();
        };
      `,
    }));
    b.onResolve({ filter: /need$/ }, () => ({ path: 'need', namespace: 'v' }));
    b.onLoad({ filter: /^need$/, namespace: 'v' }, () => ({
      contents: `
        export const cityFile = async () => { throw new Error('unused'); };
        export const maybeGunzip = async (b) => b;
        export const need = async (_url, fn) => {
          const buf = globalThis.__fakeStatuesBin;
          return fn({ status: 206, arrayBuffer: async () => buf.slice(0) });
        };
      `,
    }));
    b.onResolve({ filter: /sharedFile$/ }, () => ({ path: 'sharedFile', namespace: 'v' }));
    b.onLoad({ filter: /^sharedFile$/, namespace: 'v' }, () => ({
      contents: `export const sharedFile = () => async () => new ArrayBuffer(0);`,
    }));
    b.onResolve({ filter: /meshoptimizer\/decoder$/ }, () => ({ path: 'meshopt', namespace: 'v' }));
    b.onLoad({ filter: /^meshopt$/, namespace: 'v' }, () => ({
      contents: `export const MeshoptDecoder = { ready: Promise.resolve() };`,
    }));
    b.onResolve({ filter: /statueMesh$/ }, () => ({ path: 'statueMesh', namespace: 'v' }));
    b.onLoad({ filter: /^statueMesh$/, namespace: 'v' }, () => ({
      resolveDir: root,
      contents: `
        import * as THREE from 'three';
        export const statueMaterial = new THREE.MeshStandardMaterial();
        export const sootyStatueMaterial = new THREE.MeshStandardMaterial();
        export const freyungStone = new THREE.MeshStandardMaterial();
        export const shownStatueMaterial = new THREE.MeshStandardMaterial();
        export const statueGlow = () => {};
        export const statueBytes = (coded) => coded;
        export const statueMesh = (_bytes, _lod, _s, _f, _near) => {
          const g = new THREE.BufferGeometry();
          const pos = new Float32Array([0,0,0, 1,0,0, 0,1,0]);
          const col = new Uint8Array([255,255,255, 255,255,255, 255,255,255]);
          g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
          g.setAttribute('color', new THREE.BufferAttribute(col, 3, true));
          g.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2]), 1));
          return new THREE.Mesh(g, statueMaterial);
        };
      `,
    }));
    b.onResolve({ filter: /statueRelief$/ }, () => ({ path: 'statueRelief', namespace: 'v' }));
    b.onLoad({ filter: /^statueRelief$/, namespace: 'v' }, () => ({
      contents: `export const statueReliefs = () => 0;`,
    }));
    b.onLoad({ filter: /src\/render\/shapes\.ts$/ }, async ({ path }) => ({
      contents: (await readFile(path, 'utf8')).replace(/new URL\([^)]+\)/g, '""'),
      loader: 'ts',
    }));
  },
};

await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `
      export * as THREE from 'three';
      export { createDetail } from './render/detail';
      export { buildStatues } from './geometry/statues';
      export { onBreath, setAlwaysDue } from './render/breath';
    `,
  },
  bundle: true, format: 'esm', platform: 'node',
  define: { 'import.meta.env': '{}', '__BUILD__': '""' },
  outfile: out, logLevel: 'error',
  plugins: [stubPlugin],
});
await stop();

// Small window -> HELD = 30 MB in statues.ts (matches 480x660 repro)
globalThis.window = { innerWidth: 480, innerHeight: 660, devicePixelRatio: 2 };
const { THREE, createDetail, buildStatues, onBreath, setAlwaysDue } = await import(out);
await unlink(out);

const flush = async (n = 8) => {
  for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0));
};

const makeMesh = (name, nVerts = 3) => {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(nVerts * 3);
  for (let i = 0; i < nVerts; i++) {
    pos[i * 3] = i % 3;
    pos[i * 3 + 1] = Math.floor(i / 3);
  }
  const col = new Uint8Array(nVerts * 3).fill(200);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3, true));
  const idx = new Uint16Array(Math.max(3, nVerts));
  for (let i = 0; i < idx.length; i++) idx[i] = i % nVerts;
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
  m.name = name;
  return m;
};

// Creates a Welded payload large enough (>8 KB) that free() transfers its
// ArrayBuffers to byteLength === 0, with `chunks` chunks (>1 forces twin()).
const makeWelded = (chunks = 2, tag = 1) => {
  const verts = 900; // 900 * 3 * 4 = 10800 bytes > 8192
  const pos = new Float32Array(verts * 3);
  pos[0] = tag;
  const idx = new Uint16Array(chunks * 3);
  const list = [];
  for (let c = 0; c < chunks; c++) {
    idx[c * 3] = 0; idx[c * 3 + 1] = 1; idx[c * 3 + 2] = 2;
    list.push({ corner: 0, from: c * 3, count: 3, box: [0, 0, 0, 1, 1, 1] });
  }
  return { arrays: [pos], index: idx, chunks: list };
};

const makeResult = (nearChunks = 2, coarseChunks = 1, tag = 1) => ({
  id: 0,
  layout: [{ name: 'position', at: 0, size: 3, stride: 3, offset: 0, normalized: false }],
  constants: [],
  near: nearChunks ? makeWelded(nearChunks, tag) : null,
  coarse: coarseChunks ? makeWelded(coarseChunks, tag) : null,
});

const deferred = () => {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
};

const unhandled = [];
process.on('unhandledRejection', (e) => unhandled.push(e));

// --- 1. detail.ready: discard and detach during `await shape` ---
{
  const rootG = new THREE.Group();
  const mDisc = makeMesh('ready-discard');
  const mDet = makeMesh('ready-detach');
  const mLive = makeMesh('ready-live');
  const dDisc = deferred(), dDet = deferred(), dLive = deferred();
  mDisc.userData.shape = dDisc.promise;
  mDet.userData.shape = dDet.promise;
  mLive.userData.shape = dLive.promise;
  rootG.add(mDisc, mDet, mLive);

  const fakeShaper = { shape: () => { throw new Error('unexpected'); }, dismiss: () => {} };
  const detail = createDetail([rootG], 0.5, fakeShaper);

  detail.discard(mDisc);
  mDet.removeFromParent();

  const rDisc = makeResult(2, 1, 10);
  const rDet = makeResult(2, 1, 11);
  const rLive = makeResult(2, 1, 12);
  dDisc.resolve(rDisc);
  dDet.resolve(rDet);
  dLive.resolve(rLive);
  await detail.ready;

  assert.equal(detail.dropped(), 2, 'ready: should count 2 dropped meshes');
  assert.equal(rDisc.near.arrays[0].byteLength, 0, 'ready: discarded near buffer freed');
  assert.equal(rDisc.coarse.arrays[0].byteLength, 0, 'ready: discarded coarse buffer freed');
  assert.equal(rDet.near.arrays[0].byteLength, 0, 'ready: detached near buffer freed');
  assert.equal(rDet.coarse.arrays[0].byteLength, 0, 'ready: detached coarse buffer freed');
  // mLive has itself + 1 near twin + 1 far twin = 3 children in rootG; none for mDisc/mDet
  assert.equal(rootG.children.length, 3, 'ready: only live mesh and its twins in parent');
  assert.ok(rootG.children.every((c) => c.name === 'ready-live'), 'ready: no orphan twins');
  detail.sweep();
}

// --- 2. detail.adopt: pre-detached, duplicate, and removal/rejection mid-batch ---
{
  const rootG = new THREE.Group();
  const pending = new Map();
  const fakeShaper = {
    shape: (mesh) => {
      const d = deferred();
      pending.set(mesh.name, d);
      return d.promise;
    },
    dismiss: () => {},
  };
  const detail = createDetail([rootG], 0.5, fakeShaper);
  await detail.ready;

  // 2a. Pre-detached and duplicate before queue
  const mPreDet = makeMesh('adopt-predetached');
  const mPreLive = makeMesh('adopt-prelive');
  rootG.add(mPreLive);
  detail.adopt([mPreDet, mPreLive, mPreLive]);
  assert.equal(detail.dropped(), 2, 'adopt: pre-detached + duplicate counted as dropped');
  assert.equal(pending.size, 1, 'adopt: shaper called only once for live mesh');
  assert.ok(pending.has('adopt-prelive'));
  pending.get('adopt-prelive').resolve(makeResult(0, 1, 20));
  await flush();
  assert.equal(rootG.children.filter((c) => c.name === 'adopt-prelive').length, 2, 'adopt: prelive got far twin');

  // 2b. Batch of 5: release, discard, removeFromParent, reject, and healthy sibling AFTER them
  const g0 = makeMesh('batch-release');
  const g1 = makeMesh('batch-discard');
  const g2 = makeMesh('batch-detach');
  const g3 = makeMesh('batch-reject');
  const g4 = makeMesh('batch-healthy');
  rootG.add(g0, g1, g2, g3, g4);
  const droppedBefore = detail.dropped();
  detail.adopt([g0, g1, g2, g3, g4]);

  // Remove/evict during pending shaper.shape()
  detail.release([g0]);
  detail.discard(g1);
  g2.removeFromParent();

  const r0 = makeResult(0, 1, 30);
  const r1 = makeResult(0, 1, 31);
  const r2 = makeResult(0, 1, 32);
  const r4 = makeResult(0, 1, 34);
  pending.get('batch-release').resolve(r0);
  pending.get('batch-discard').resolve(r1);
  pending.get('batch-detach').resolve(r2);
  pending.get('batch-reject').reject(new Error('worker failed'));
  pending.get('batch-healthy').resolve(r4);
  await flush();

  assert.equal(detail.dropped() - droppedBefore, 4, 'adopt batch: 4 failed/removed dropped');
  assert.equal(r0.coarse.arrays[0].byteLength, 0, 'adopt batch: released coarse buffer freed');
  assert.equal(r1.coarse.arrays[0].byteLength, 0, 'adopt batch: discarded coarse buffer freed');
  assert.equal(r2.coarse.arrays[0].byteLength, 0, 'adopt batch: detached coarse buffer freed');
  assert.equal(rootG.children.filter((c) => c.name === 'batch-healthy').length, 2, 'adopt batch: healthy sibling still got coarse twin');
  assert.equal(rootG.children.filter((c) => c.name.startsWith('batch-re') || c.name === 'batch-discard' || c.name === 'batch-detach').length, 1, 'adopt batch: only g3 mesh itself remains (no twins for g0/g1/g2)');

  // Release healthy g4 and sweep: disposeScan must clean both mesh and twin without error
  detail.release([g4, g3, mPreLive]);
  detail.sweep();
  assert.equal(rootG.children.length, 0, 'adopt batch: release removed meshes and all coarse twins');
}

// --- 3. detail.furnish: removal during `await breath()` AND during `await send()` ---
{
  const rootG = new THREE.Group();
  const fakeShaper = { shape: () => { throw new Error('unexpected'); }, dismiss: () => {} };
  const detail = createDetail([rootG], 0.5, fakeShaper);
  await detail.ready;

  // Build pieces pA (1 mesh), pB (2 meshes — tests index alignment when [0] is discarded), pC (1 mesh — whole piece discarded)
  const part = new THREE.Group();
  const mkPieceMesh = (name, piece, idx) => {
    const m = makeMesh(name);
    m.userData.piece = [piece, idx];
    m.userData.shape = makeResult(0, 1, 40 + idx);
    part.add(m);
    return m;
  };
  const a0 = mkPieceMesh('pA-0', 'pA', 0);
  const b0 = mkPieceMesh('pB-0', 'pB', 0);
  const b1 = mkPieceMesh('pB-1', 'pB', 1);
  const c0 = mkPieceMesh('pC-0', 'pC', 0);
  rootG.add(part);
  detail.take(part);

  const fineA0 = makeWelded(2, 100);
  const fineB0 = makeWelded(2, 101);
  const fineB1 = makeWelded(2, 102);
  const fineC0 = makeWelded(2, 103);

  // Trigger breath between pA and pB: discard b0 and c0 inside `await breath()`
  onBreath(() => {
    detail.discard(b0);
    detail.discard(c0);
  });
  const droppedBefore = detail.dropped();
  await detail.furnish(
    [
      { piece: 'pA', fine: [fineA0] },
      { piece: 'pB', fine: [fineB0, fineB1] },
      { piece: 'pC', fine: [fineC0] },
    ],
    async () => {}
  );

  assert.equal(detail.dropped() - droppedBefore, 2, 'furnish/breath: dropped b0 + c0');
  assert.equal(fineB0.arrays[0].byteLength, 0, 'furnish/breath: dead fineB0 freed');
  assert.equal(fineC0.arrays[0].byteLength, 0, 'furnish/breath: dead fineC0 freed');
  // b1 must have received fineB1 (tag 102), NOT fineB0 (tag 101), plus its near twin!
  assert.equal(b1.geometry.getAttribute('position').getX(0), 102, 'furnish/breath: sibling b1 kept index alignment with fineB1');
  assert.equal(part.children.filter((c) => c.name === 'pB-1').length, 3, 'furnish/breath: b1 has mesh + near twin + far twin');
  assert.equal(part.children.filter((c) => c.name === 'pB-0' || c.name === 'pC-0').length, 0, 'furnish/breath: b0 and c0 and their far twins gone');
  detail.sweep();

  // Now test removal during `await send()` on multi-chunk meshes (would call twin()!)
  const part2 = new THREE.Group();
  const d0 = mkPieceMesh('pD-0', 'pD', 0);
  const d1 = mkPieceMesh('pD-1', 'pD', 1);
  const d2 = mkPieceMesh('pD-2', 'pD', 2);
  part2.add(d0, d1, d2);
  rootG.add(part2);
  detail.take(part2);

  let disposedCount = 0;
  const origDispose = THREE.BufferGeometry.prototype.dispose;
  THREE.BufferGeometry.prototype.dispose = function () {
    disposedCount++;
    return origDispose.call(this);
  };
  try {
    const droppedSend = detail.dropped();
    await detail.furnish(
      [{ piece: 'pD', fine: [makeWelded(2, 200), makeWelded(2, 201), makeWelded(2, 202)] }],
      async () => {
        detail.discard(d0);
        d1.removeFromParent();
      }
    );
    assert.equal(detail.dropped() - droppedSend, 2, 'furnish/send: dropped d0 + d1');
    assert.equal(d2.geometry.getAttribute('position').getX(0), 202, 'furnish/send: healthy d2 after dead d0/d1 still shown');
    assert.equal(part2.children.filter((c) => c.name === 'pD-2').length, 3, 'furnish/send: d2 got near twin');
    assert.equal(part2.children.filter((c) => c.name === 'pD-0').length, 0, 'furnish/send: d0 and its twins gone');
    // d1 was detached externally; only its pre-existing far twin remains, no new near twin added
    assert.equal(part2.children.filter((c) => c.name === 'pD-1').length, 1, 'furnish/send: no near twin added for detached d1');
    const beforeSweep = disposedCount;
    detail.sweep();
    assert.ok(disposedCount - beforeSweep >= 4, 'furnish/send: sweep disposed dropped multi-chunk geometries');
  } finally {
    THREE.BufferGeometry.prototype.dispose = origDispose;
  }
}

// --- 4. statues.ts fetchFar(): look() eviction during `await breath()` cannot evict un-adopted meshes ---
{
  const rootG = new THREE.Group();
  const pending = [];
  const fakeShaper = {
    shape: () => {
      const d = deferred();
      pending.push(d);
      return d.promise;
    },
    dismiss: () => {},
  };
  const detail = createDetail([rootG], 0.5, fakeShaper);
  await detail.ready;

  // Fake statues.bin for 2 statues in ONE run (adjacent offsets, uncompressed).
  // Each statue reports n = 1_100_000 -> bytesOf = ~19.8 MB, so 2 statues > HELD (30 MB) -> triggers eviction in look()!
  globalThis.__fakeStatuesBin = new ArrayBuffer(64);
  const mkRec = (id, x, z, off) => ({
    id, name: id, place: '', artist: '', year: '', about: '',
    x, z, facing: 0, photo: '', credit: null,
    lods: [
      { n: 100, i: 300, lo: [-1, 0, -1], hi: [1, 3, 1], c: [0, 1.5, 0], off: 0, len: [8, 8, 8], wide: false },
      { n: 1_100_000, i: 1_100_000, lo: [-1, 0, -1], hi: [1, 3, 1], c: [0, 1.5, 0], off, len: [8, 8, 8], wide: false },
    ],
  });
  const records = [mkRec('st-a', 500, 500, 0), mkRec('st-b', 510, 500, 24)];

  const events = [];
  const statues = buildStatues(records, (far, gone, seen) => {
    events.push({ far: far.map((m) => [m.userData.record.id, !!m.parent]), gone: gone.map((m) => m.userData.record.id), seen });
    if (far.length) detail.adopt(far);
    if (gone.length) detail.release(gone);
  });
  rootG.add(statues.group);

  // First view includes both statues so fetchFar picks both into 1 run.
  const viewAll = [{ x: 500, z: 500, area: () => true }];
  // Second view excludes both statues so if held > HELD, look() will immediately evict any attached slot.far!
  const viewNone = [{ x: 0, z: 0, area: () => false }];

  // Pause inside fetchFar between group 0 and group 1 and invoke look(viewNone) to simulate an animation frame!
  onBreath(() => {}); // group 0 breath
  onBreath(() => {
    statues.look(viewNone, 28, true, false);
  });

  statues.look(viewAll, 28, true, false);
  await flush(12);

  // Every mesh handed to arrived(far) MUST have a parent, and detail.dropped() must be 0!
  assert.ok(events.some((e) => e.far.length === 2), 'statues fetchFar: both statues delivered in one run');
  for (const e of events) for (const [id, hasParent] of e.far) {
    assert.equal(hasParent, true, `statues fetchFar: ${id} must still have parent when handed to adopt()`);
  }
  assert.equal(detail.dropped(), 0, 'statues fetchFar: zero meshes evicted before adopt()');

  // Now that BOTH are adopted and held > 30 MB, calling look(viewNone) evicts cleanly AFTER adopt()!
  statues.look(viewNone, 28, true, false);
  assert.ok(events.some((e) => e.gone.length > 0), 'statues look: eviction runs cleanly after adopt()');

  // Resolving pending shaper jobs after eviction must NOT throw and must drop the evicted ones cleanly.
  for (const d of pending) d.resolve(makeResult(0, 1, 300));
  await flush();
  assert.ok(detail.dropped() > 0, 'statues post-eviction: evicted statue shaper results dropped cleanly');
  detail.sweep();
  setAlwaysDue(false);
}

assert.equal(unhandled.length, 0, `no unhandled rejections: ${unhandled.map(String).join('; ')}`);
console.log('check_detail_races: OK (all await-point races & statues fetchFar eviction race verified)');
