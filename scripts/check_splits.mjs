// node scripts/check_splits.mjs
// Builds EVERY landmark and EVERY house square in Node, exercises the real
// splitLandmark() and quarterBy() from src/geometry/works.ts (plus synthetic
// edge-case meshes: indexed, drawRange, groups, >256 cells, NaN, interleaved),
// fails on any exception, and verifies total triangle count and union bounds
// of all split pieces match the unsplit mesh exactly.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { readFile, unlink } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, stop } from 'esbuild';
import { groundFiles, GROUND, layGround } from './relief.mjs';

const root = process.cwd();
const req = createRequire(join(root, 'package.json'));
const THREE = req('three');
const out = join(tmpdir(), 'check-splits-' + process.pid + '.mjs');

const landmarkDir = join(root, 'src/geometry/landmarks');
const lmJsons = readdirSync(landmarkDir).filter(f => f.endsWith('.json')).sort();
const lmTs = readdirSync(landmarkDir).filter(f => f.endsWith('.ts')).sort();

const globPlugin = {
  name: 'vite-glob',
  setup(b) {
    b.onResolve({ filter: /^virtual:fronts-index$/ }, () => ({ path: 'virtual:fronts-index', namespace: 'v' }));
    b.onLoad({ filter: /.*/, namespace: 'v' }, () => ({
      contents: 'export const BROUGHT = new Set(); export const HOUSE_STREETS = {}; export const LOAD_STREET = {};',
    }));
    b.onLoad({ filter: /src\/geometry\/(heroes|heroWorks)\.ts$/ }, async ({ path }) => {
      let src = await readFile(path, 'utf8');
      if (path.endsWith('heroes.ts')) {
        const imports = lmJsons.map((f, i) => `import _lmj${i} from './landmarks/${f}';`).join('\n');
        const map = '{' + lmJsons.map((f, i) => `'./landmarks/${f}': _lmj${i}`).join(',') + '}';
        src = imports + '\n' + src.replace(/import\.meta\.glob<LandmarkFile>\('\.\/landmarks\/\*\.json'[^)]*\)/, map);
      } else {
        const map = '{' + lmTs.map(f => `'./landmarks/${f}': () => import('./landmarks/${f}')`).join(',') + '}';
        src = src.replace(/import\.meta\.glob<[\s\S]*?>\('\.\/landmarks\/\*\.ts'\)/, map);
      }
      return { contents: src, loader: 'ts' };
    });
    // Stub worker URL constructors that esbuild does not need in Node.
    b.onLoad({ filter: /src\/geometry\/(builders|works)\.ts$/ }, async ({ path }) => {
      let src = await readFile(path, 'utf8');
      src = src.replace(/new URL\([^)]+\)/g, '""');
      return { contents: src, loader: 'ts' };
    });
  },
};

await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `
      ${GROUND}
      export { landmarkSections, REPLACED } from './geometry/heroes';
      export { buildHero } from './geometry/heroWorks';
      export { buildBuildings } from './geometry/buildings';
      export { prepare, openRoofs, SQUARE } from './geometry/houseWorks';
      export { FRONTS } from './geometry/fronts';
      export { PIECES } from './geometry/fronts/pieces';
      export { setDefaultPieces } from './geometry/fronts/build';
      export { squares } from './geometry/sections';
      export { mergeStatic } from './geometry/mergeStatic';
      export { foldRoofs } from './geometry/standingFolds';
      export { raiseBuildings, landmarkLift } from './geometry/terrain';
      export { quarterBy, splitLandmark } from './geometry/works';
      export { wipe } from './render/recipes';
      export { painted } from './palette';
    `,
  },
  bundle: true, format: 'esm', platform: 'node',
  define: { 'import.meta.env': '{}', '__BUILD__': '""' },
  outfile: out, logLevel: 'error',
  plugins: [globPlugin, await groundFiles(root)],
});
await stop();

let scratchImg = new Uint8ClampedArray(64);
const getImg = (w, h) => {
  const n = Math.max(0, w * h * 4);
  if (n > scratchImg.length) scratchImg = new Uint8ClampedArray(n);
  return { data: scratchImg.subarray(0, n) };
};
const ctx = new Proxy({
  createImageData: (w, h) => getImg(w, h),
  getImageData: (_x, _y, w, h) => getImg(w, h),
  measureText: t => ({ width: String(t).length * 50, actualBoundingBoxLeft: 0, actualBoundingBoxRight: String(t).length * 50, actualBoundingBoxAscent: 70, actualBoundingBoxDescent: 20 }),
}, { get: (o, k) => o[k] ?? (() => ctx) });
globalThis.window = { innerWidth: 1000, innerHeight: 700 };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
globalThis.Path2D = class {};
globalThis.fetch = async u => {
  const rel = String(u).replace(/^\.?\//, '');
  return new Response(await readFile(join(root, 'public', rel)));
};

const M = await import(out);
await unlink(out);
await layGround(M, root);
M.setDefaultPieces(M.PIECES);

function meshTris(m) {
  const g = m.geometry, pos = g.getAttribute('position');
  if (!pos) return 0;
  const total = g.index ? g.index.count : pos.count;
  const start = Math.max(0, Math.min(total, g.drawRange.start));
  const end = Math.max(start, Math.min(total, g.drawRange.count === Infinity ? total : start + g.drawRange.count));
  return Math.floor((end - start) / 3);
}

function meshWorldBox(m) {
  const g = m.geometry, pos = g.getAttribute('position');
  const box = new THREE.Box3();
  if (!pos || !pos.count) return box;
  const total = g.index ? g.index.count : pos.count;
  const start = Math.max(0, Math.min(total, g.drawRange.start));
  const end = Math.max(start, Math.min(total, g.drawRange.count === Infinity ? total : start + g.drawRange.count));
  const n = Math.floor((end - start) / 3) * 3;
  if (!n) return box;
  const e = m.matrixWorld.elements;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const idx = g.index?.array;
  if (!idx && start === 0 && !pos.isInterleavedBufferAttribute && pos.itemSize === 3) {
    const p = pos.array;
    const isId = e[0] === 1 && e[5] === 1 && e[10] === 1 && e[12] === 0 && e[13] === 0 && e[14] === 0 && e[1] === 0 && e[2] === 0 && e[4] === 0 && e[6] === 0 && e[8] === 0 && e[9] === 0;
    for (let i = 0; i < n * 3; i += 3) {
      const lx = p[i], ly = p[i + 1], lz = p[i + 2];
      const x = isId ? lx : e[0] * lx + e[4] * ly + e[8] * lz + e[12];
      const y = isId ? ly : e[1] * lx + e[5] * ly + e[9] * lz + e[13];
      const z = isId ? lz : e[2] * lx + e[6] * ly + e[10] * lz + e[14];
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) continue;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
  } else {
    for (let i = 0; i < n; i++) {
      const k = idx ? idx[start + i] : start + i;
      const lx = pos.getX(k), ly = pos.getY(k), lz = pos.getZ(k);
      const x = e[0] * lx + e[4] * ly + e[8] * lz + e[12];
      const y = e[1] * lx + e[5] * ly + e[9] * lz + e[13];
      const z = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) continue;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
  }
  if (minX <= maxX) {
    box.min.set(minX, minY, minZ);
    box.max.set(maxX, maxY, maxZ);
  }
  return box;
}

function verifySplit(label, origTris, origBox, parts) {
  let sumTris = 0;
  const unionBox = new THREE.Box3();
  for (const [part, key] of parts) {
    assert(typeof key === 'string' && key.length > 0 && !key.includes('NaN'), `${label}: bad piece key "${key}"`);
    const t = meshTris(part);
    assert(t > 0 || origTris === 0, `${label}: empty piece "${key}"`);
    sumTris += t;
    unionBox.union(meshWorldBox(part));
  }
  assert.equal(sumTris, origTris, `${label}: triangle mismatch (got ${sumTris}, expected ${origTris})`);
  if (!origBox.isEmpty()) {
    assert(!unionBox.isEmpty(), `${label}: union bounds empty`);
    for (const ax of ['x', 'y', 'z']) {
      assert(Math.abs(unionBox.min[ax] - origBox.min[ax]) <= 1e-3, `${label}: min.${ax} mismatch ${unionBox.min[ax]} vs ${origBox.min[ax]}`);
      assert(Math.abs(unionBox.max[ax] - origBox.max[ax]) <= 1e-3, `${label}: max.${ax} mismatch ${unionBox.max[ax]} vs ${origBox.max[ax]}`);
    }
  }
}

// 1. Synthetic edge cases for BOTH splitLandmark and quarterBy
{
  const mat = new THREE.MeshStandardMaterial();

  // 1a. >256 cells (20 x 20 = 400 cells) — exact donaukanal overflow regression
  const pos = new Float32Array(400 * 9);
  for (let i = 0; i < 400; i++) {
    const x = (i % 20) * 10 + 5, z = Math.floor(i / 20) * 10 + 5;
    pos.set([x, 0, z, x + 1, 0, z, x, 1, z + 1], i * 9);
  }
  const g400 = new THREE.BufferGeometry();
  g400.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m400 = new THREE.Mesh(g400, mat);
  m400.updateMatrixWorld(true);
  const b400 = meshWorldBox(m400);
  const p400 = M.splitLandmark(m400, b400, 20, 20);
  assert.equal(p400.length, 400, 'expected 400 pieces for 20x20 grid');
  verifySplit('synthetic:400cells', 400, b400, p400);

  // 1b. Indexed geometry with drawRange slice
  const iPos = new Float32Array([
    0, 0, 0,  10, 0, 0,  0, 1, 10,
    200, 0, 0,  210, 0, 0,  200, 1, 10,
    400, 0, 400,  410, 0, 400,  400, 1, 410,
  ]);
  const gIdx = new THREE.BufferGeometry();
  gIdx.setAttribute('position', new THREE.BufferAttribute(iPos, 3));
  gIdx.setIndex([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  gIdx.setDrawRange(3, 6); // only last 2 triangles
  const mIdx = new THREE.Mesh(gIdx, mat);
  mIdx.updateMatrixWorld(true);
  const bIdx = meshWorldBox(mIdx);
  const pIdx = M.splitLandmark(mIdx, new THREE.Box3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(500, 10, 500)), 5, 5);
  assert.equal(pIdx.length, 2, 'indexed drawRange should split into 2 pieces');
  verifySplit('synthetic:indexed-drawRange', 2, bIdx, pIdx);

  // Same indexed mesh through quarterBy
  const mIdxQ = new THREE.Mesh(gIdx.clone(), mat);
  mIdxQ.geometry.setDrawRange(3, 6);
  mIdxQ.updateMatrixWorld(true);
  const pIdxQ = M.quarterBy(mIdxQ, null, 128, 0);
  assert.equal(pIdxQ.length, 2, 'quarterBy indexed drawRange should split into 2 pieces');
  verifySplit('synthetic:quarterBy-indexed', 2, bIdx, pIdxQ);

  // 1c. Groups (must stay unsplit)
  const gGrp = new THREE.BufferGeometry();
  gGrp.setAttribute('position', new THREE.BufferAttribute(iPos.slice(), 3));
  gGrp.addGroup(0, 3, 0);
  gGrp.addGroup(3, 6, 1);
  const mGrp = new THREE.Mesh(gGrp, mat);
  mGrp.updateMatrixWorld(true);
  const bGrp = meshWorldBox(mGrp);
  const pGrp = M.splitLandmark(mGrp, new THREE.Box3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(500, 10, 500)), 5, 5);
  assert.equal(pGrp.length, 1, 'grouped mesh must not be split');
  verifySplit('synthetic:groups', 3, bGrp, pGrp);

  // 1d. Non-finite coordinate + non-multiple-of-3 count (7 verts -> 2 tris)
  const nanPos = new Float32Array([
    0, 0, 0,  10, 0, 0,  0, 1, 10,
    NaN, 0, 0,  200, 0, 200,  210, 1, 200,
    999, 0, 999, // trailing incomplete vertex
  ]);
  const gNan = new THREE.BufferGeometry();
  gNan.setAttribute('position', new THREE.BufferAttribute(nanPos, 3));
  const mNan = new THREE.Mesh(gNan, mat);
  mNan.updateMatrixWorld(true);
  const pNan = M.splitLandmark(mNan, new THREE.Box3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(300, 10, 300)), 4, 4);
  verifySplit('synthetic:nan-trailing', 2, meshWorldBox(mNan), pNan);

  // 1e. Interleaved position attribute
  const ib = new THREE.InterleavedBuffer(new Float32Array([
    0, 0, 0, 9,  10, 0, 0, 9,  0, 1, 10, 9,
    250, 0, 250, 9,  260, 0, 250, 9,  250, 1, 260, 9,
  ]), 4);
  const gInt = new THREE.BufferGeometry();
  gInt.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0, false));
  const mInt = new THREE.Mesh(gInt, mat);
  mInt.updateMatrixWorld(true);
  const bInt = meshWorldBox(mInt);
  const pInt = M.splitLandmark(mInt, new THREE.Box3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(300, 10, 300)), 3, 3);
  assert.equal(pInt.length, 2, 'interleaved should split into 2 pieces');
  verifySplit('synthetic:interleaved', 2, bInt, pInt);
}
console.log('synthetic edge cases OK');

// Load city data
const [data, rd, shops, facadesRaw, meta, ridges, roofsBuf] = await Promise.all([
  ...['innere-stadt', 'roads-detail', 'shops', 'facades', 'context-meta', 'ridges'].map(async n => JSON.parse(await readFile(join(root, 'public/data', n + '.json'), 'utf8'))),
  readFile(join(root, 'public/data/roofs.bin')),
]);
const roofs = M.openRoofs(roofsBuf.buffer.slice(roofsBuf.byteOffset, roofsBuf.byteOffset + roofsBuf.byteLength), ridges);
const facades = M.painted(facadesRaw);
M.prepare(data, null, null, M.REPLACED);
const { records, buildings } = M.recordsOf(data, rd.context ?? [], meta, roofs);
const number = new Map(records.map((b, i) => [b, i]));

// 2. Build EVERY landmark and verify splitLandmark
const landmarks = M.landmarkSections();
let lmBuilt = 0, lmSplitCount = 0, lmMeshesChecked = 0;
for (const sec of landmarks) {
  const work = sec.work;
  const { hero } = await M.buildHero(work.id, data, buildings, work.replaces);
  const { group } = hero;
  M.mergeStatic(group);
  M.foldRoofs(group);
  M.raiseBuildings(group, 'landmark');
  group.updateMatrixWorld(true);
  const list = [];
  const bounds = new THREE.Box3(), meshBox = new THREE.Box3();
  let total = 0;
  group.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    list.push(o);
    if (!o.userData.lod && !o.userData.enclosure && !o.material?.userData?.carved) {
      const pos = o.geometry.getAttribute('position');
      if (pos && pos.count) {
        total += o.geometry.index ? o.geometry.index.count : pos.count;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const b = o.geometry.boundingBox;
        if (!b.isEmpty() && Number.isFinite(b.min.x) && Number.isFinite(b.max.x) && Number.isFinite(b.min.z) && Number.isFinite(b.max.z)) {
          bounds.union(meshBox.copy(b).applyMatrix4(o.matrixWorld));
        }
      }
    }
  });
  const spanX = bounds.isEmpty() ? 0 : bounds.max.x - bounds.min.x;
  const spanZ = bounds.isEmpty() ? 0 : bounds.max.z - bounds.min.z;
  const split = !work.id.startsWith('stephansdom/') && total > 400_000 && Number.isFinite(spanX) && Number.isFinite(spanZ) && Math.max(spanX, spanZ) > 95;
  const step = Math.max(60, Math.ceil(Math.max(spanX, spanZ) / 8));
  const nx = split ? Math.max(1, Math.round(spanX / step)) : 1;
  const nz = split ? Math.max(1, Math.round(spanZ / step)) : 1;
  if (split && nx * nz > 1) {
    lmSplitCount++;
    const pieceKeys = new Set();
    for (const m of list) {
      const verts = m.geometry.index ? m.geometry.index.count : (m.geometry.getAttribute('position')?.count ?? 0);
      if (m.userData.lod || m.userData.enclosure || m.material?.userData?.carved || verts <= 3000) continue;
      const origTris = meshTris(m);
      const origBox = meshWorldBox(m);
      const parts = M.splitLandmark(m, bounds, nx, nz);
      verifySplit(`${work.id}/${m.name || 'mesh'}`, origTris, origBox, parts);
      for (const [, k] of parts) pieceKeys.add(k);
      lmMeshesChecked++;
    }
    console.log(`  split ${work.id}: ${nx}x${nz} grid -> ${pieceKeys.size} active pieces`);
  }
  group.traverse(o => { if (o.isMesh) o.geometry?.dispose(); });
  M.wipe([]);
  lmBuilt++;
}
console.log(`landmarks OK: ${lmBuilt} built, ${lmSplitCount} split (${lmMeshesChecked} dense meshes verified)`);

// 3. Build EVERY house square and verify quarterBy
const errors = [];
const origErr = console.error;
console.error = (...a) => {
  const msg = a.map(String).join(' ');
  if (msg.includes('computeBoundingSphere') || msg.includes('computeBoundingBox')) return;
  errors.push(msg);
  origErr(...a);
};
const replacedIds = new Set(M.REPLACED);
const skip = new Set(records.flatMap((b, i) => (replacedIds.has(b.id) ? [i] : [])));
const houseSecs = M.squares(records, skip);
let sqBuilt = 0, sqSplitCount = 0, sqMeshesChecked = 0;
for (const sec of houseSecs) {
  const id = sec.work.id;
  const mine = new Set(sec.records);
  const { group } = M.buildBuildings(records, b => !mine.has(number.get(b)), shops, roofs, facades, { fronts: M.FRONTS, pieces: M.PIECES, brought: new Set() });
  group.updateMatrixWorld(true);
  let total = 0;
  const meshes = [];
  group.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    meshes.push(o);
    total += o.geometry.getAttribute('position')?.count ?? 0;
  });
  if (!id.includes('/') && total > 400_000) {
    sqSplitCount++;
    const [, gx, gz] = id.split(' ').map(Number);
    const tile = [gx * M.SQUARE, gz * M.SQUARE, (gx + 1) * M.SQUARE, (gz + 1) * M.SQUARE];
    const byBuilding = new Map();
    for (const i of sec.records) {
      const ring = records[i].outer;
      let sx = 0, sz = 0;
      for (const [x, z] of ring) { sx += x; sz += z; }
      const cx = Math.max(tile[0], Math.min(tile[2] - 1, sx / ring.length));
      const cz = Math.max(tile[1], Math.min(tile[3] - 1, sz / ring.length));
      byBuilding.set(i, `${Math.floor(cx / (M.SQUARE / 2))} ${Math.floor(cz / (M.SQUARE / 2))}`);
    }
    for (const m of meshes) {
      const origTris = meshTris(m);
      const origBox = meshWorldBox(m);
      const parts = M.quarterBy(m, tile, M.SQUARE / 2, m.name === 'front' ? 0 : 2000, byBuilding);
      verifySplit(`${id}/${m.name || 'mesh'}`, origTris, origBox, parts);
      for (const [p] of parts) p.geometry?.dispose();
      sqMeshesChecked++;
    }
  }
  group.traverse(o => { if (o.isMesh) o.geometry?.dispose(); });
  M.wipe([]);
  sqBuilt++;
}
console.error = origErr;
assert.equal(errors.length, 0, `unexpected errors: ${errors.join(' | ')}`);
console.log(`houses OK: ${sqBuilt} squares built, ${sqSplitCount} quartered (${sqMeshesChecked} meshes verified)`);
process.exit(0);
