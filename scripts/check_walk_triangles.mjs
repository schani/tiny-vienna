// node scripts/check_walk_triangles.mjs
// Node-only triangle-selection budget check for on-foot walking at Ring,
// roses, Stephansplatz and Graben (DPR 2, 1000x700, walkNear + walkFar).
// Exercises real buildStreets + thinGround + kerbBand, whole-building house
// quartering + edge-distance fine culling, and 60 m landmark piece splitting.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build, stop } from 'esbuild';
import { groundFiles, GROUND, layGround } from './relief.mjs';

const root = process.cwd();
const req = createRequire(join(root, 'package.json'));
const THREE = req('three');
const out = join(tmpdir(), 'walk-tris-' + process.pid + '.mjs');

await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `
      ${GROUND}
      export { buildStreets } from './geometry/streets';
      export { buildFurniture } from './geometry/ground';
      export { setStreetscapeData, setStreetscapeSurfaces } from './geometry/streetscape';
      export { buildBuildings } from './geometry/buildings';
      export { prepare, openRoofs, SQUARE } from './geometry/houseWorks';
      export { FRONTS } from './geometry/fronts';
      export { PIECES } from './geometry/fronts/pieces';
      export { setDefaultPieces } from './geometry/fronts/build';
      export { squares } from './geometry/sections';
      export { default as buildParlament } from './geometry/landmarks/parlament';
      export { default as buildBurgtheater } from './geometry/landmarks/burgtheater';
      export { buildStephansdom } from './geometry/stephansdom';
      export { mergeStatic } from './geometry/mergeStatic';
      export { thinGround } from './geometry/thin';
      export { shapesIn } from './render/detail';
      export { isDense, taskFor } from './render/shapes';
      export { shape } from './render/weld';
      export { runsOf } from './render/runs';
      export { Sieve } from './render/sieve';
      export { boxEdge, coarsePiece, kerbBand, streetFocal } from './render/streetView';
      export { painted } from './palette';
    `,
  },
  bundle: true, format: 'esm', platform: 'node',
  define: { 'import.meta.env': '{}' }, outfile: out, logLevel: 'error',
  plugins: [await groundFiles(root)],
});
await stop();

const ctx = new Proxy({
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  measureText: t => ({ width: t.length * 50, actualBoundingBoxLeft: 0, actualBoundingBoxRight: t.length * 50, actualBoundingBoxAscent: 70, actualBoundingBoxDescent: 20 }),
}, { get: (o, k) => o[k] ?? (() => ctx) });
globalThis.window = { innerWidth: 1000, innerHeight: 700 };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
globalThis.Path2D = class {};
globalThis.fetch = async u => new Response(await readFile(join(root, 'public', u.replace(/^\//, ''))));

const M = await import(out);
await unlink(out);
await layGround(M, root);
M.setDefaultPieces(M.PIECES);

const [data, ss, rd, shops, facadesRaw, meta, ridges, roofsBuf] = await Promise.all([
  ...['innere-stadt', 'streetscape', 'roads-detail', 'shops', 'facades', 'context-meta', 'ridges'].map(async n => JSON.parse(await readFile(join(root, 'public/data', n + '.json'), 'utf8'))),
  readFile(join(root, 'public/data/roofs.bin')),
]);
M.setStreetscapeSurfaces(rd, data.parks);
M.setStreetscapeData(ss);
const roofs = M.openRoofs(roofsBuf.buffer.slice(roofsBuf.byteOffset, roofsBuf.byteOffset + roofsBuf.byteLength), ridges);
const facades = M.painted(facadesRaw);
M.prepare(data, null, null, []);
const { records } = M.recordsOf(data, rd.context ?? [], meta, roofs);
const number = new Map(records.map((b, i) => [b, i]));
const secs = M.squares(records, new Set());

function prepWelded(w) {
  if (!w) return null;
  const runs = M.runsOf(w);
  const chunks = [];
  let first = 0;
  for (const ch of w.chunks) {
    const many = Math.ceil(ch.count / (3 * 128));
    chunks.push({ all: runs, first, many, from: ch.from, count: ch.count });
    first += many;
  }
  return chunks;
}

function splitGrid(m, box, nx, nz) {
  const g = m.geometry, pos = g.getAttribute('position');
  if (!pos || g.index || pos.count < 3000) return [[m, 'all']];
  const n = pos.count / 3, p = pos.array, e = m.matrixWorld.elements;
  const sx = nx / Math.max(1, box.max.x - box.min.x), sz = nz / Math.max(1, box.max.z - box.min.z);
  const tag = new Uint8Array(n), counts = new Uint32Array(nx * nz);
  for (let t = 0; t < n; t++) {
    const i = t * 9;
    const lx = (p[i] + p[i + 3] + p[i + 6]) / 3, ly = (p[i + 1] + p[i + 4] + p[i + 7]) / 3, lz = (p[i + 2] + p[i + 5] + p[i + 8]) / 3;
    const wx = e[0] * lx + e[4] * ly + e[8] * lz + e[12], wz = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
    const q = Math.max(0, Math.min(nz - 1, Math.floor((wz - box.min.z) * sz))) * nx + Math.max(0, Math.min(nx - 1, Math.floor((wx - box.min.x) * sx)));
    tag[t] = q;
    counts[q]++;
  }
  const active = [];
  for (let q = 0; q < counts.length; q++) if (counts[q]) active.push(q);
  if (active.length < 2) return [[m, 'q' + (active[0] ?? 0)]];
  const attrs = Object.entries(g.attributes);
  return active.map(q => {
    const ng = new THREE.BufferGeometry();
    for (const [name, a] of attrs) {
      const s = a.itemSize * 3, from = a.array, dst = new from.constructor(counts[q] * s);
      let o = 0;
      for (let t = 0; t < n; t++) if (tag[t] === q) for (let k = t * s, end = k + s; k < end; k++) dst[o++] = from[k];
      ng.setAttribute(name, new THREE.BufferAttribute(dst, a.itemSize, a.normalized));
    }
    const nm = m.clone(false);
    nm.geometry = ng;
    nm.userData = { ...m.userData };
    nm.matrixWorld.copy(m.matrixWorld);
    return [nm, 'q' + q];
  });
}

// 1. Streets: ground -2 -1 (Ring, Roses) and ground 0 -1 (Stephansplatz, Graben)
const streetItems = [];
for (const tile of [[-1024, -512, -512, 0], [0, -512, 512, 0]]) {
  const group = await M.buildStreets(rd, data, tile, true);
  group.updateMatrixWorld(true);
  const meshes = [];
  await M.drape(group, m => meshes.push(m));
  const fine = new Map();
  const kerbBoxes = new Map();
  for (const m of meshes) {
    if (!m.name.startsWith('surface-') && m.name !== 'curbs' && m.name !== 'cast-iron') continue;
    const res = M.shape(M.taskFor(m, 0, 0.55, 'shared'));
    m.userData.shape = res;
    if (!m.userData.lod && res.near) {
      const key = tile.join(',') + ':' + m.name + ':' + fine.size;
      fine.set(key, { list: [res.near] });
      m.userData.piece = [key, 0];
      res.near = null;
    }
    if (m.name === 'curbs' && m.userData.lod?.block) {
      const k = tile.join(',') + '/' + m.userData.lod.block;
      const b = kerbBoxes.get(k) ?? new THREE.Box3();
      for (const w of [res.near, res.coarse]) if (w) for (const ch of w.chunks) b.union(new THREE.Box3(new THREE.Vector3(...ch.box.slice(0, 3)), new THREE.Vector3(...ch.box.slice(3))));
      kerbBoxes.set(k, b);
    }
  }
  await M.thinGround(group, fine);
  for (const m of meshes) {
    const res = m.userData.shape;
    if (!res) continue;
    const piece = m.userData.piece;
    const nearW = piece ? fine.get(piece[0]).list[piece[1]] : res.near;
    const kerbBox = m.name === 'curbs' && m.userData.lod?.block ? kerbBoxes.get(tile.join(',') + '/' + m.userData.lod.block) : null;
    streetItems.push({
      isCurb: m.name === 'curbs', lod: m.userData.lod, fine: m.userData.fine,
      matrix: m.matrixWorld, kerbBox,
      near: prepWelded(nearW), coarse: prepWelded(res.coarse),
    });
  }
}

// 2. Houses: key dense squares (houses -4 -2 for Ring/Roses, houses 0 -1 / 0 -2 / 1 -1 near Graben & Stephansplatz)
const housePieces = [];
const origErr = console.error;
console.error = (...a) => { if (!String(a[0]).includes('computeBoundingSphere')) origErr(...a); };
for (const id of ['houses -4 -2', 'houses 0 -1 / 0 -1', 'houses 0 -1 / 0 -2']) {
  const sec = secs.find(s => s.work.id === id);
  if (!sec) continue;
  const groups = new Map();
  if (!id.includes('/')) {
    for (const i of sec.records) {
      const pts = records[i].outer;
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
      const cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      const k = `${id} ${Math.floor(cx / 128)} ${Math.floor(cz / 128)}`;
      const arr = groups.get(k) ?? []; arr.push(i); groups.set(k, arr);
    }
  } else groups.set(id, sec.records);
  for (const [, recs] of groups) {
    const mine = new Set(recs);
    const { group } = M.buildBuildings(records, b => !mine.has(number.get(b)), shops, roofs, facades, { fronts: M.FRONTS, pieces: M.PIECES, brought: new Set() });
    group.updateMatrixWorld(true);
    const bBox = new THREE.Box3();
    let area = 0, sum = 0;
    const meshes = [];
    group.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !M.isDense(o, o.name === 'front' ? 0 : 700)) return;
      const task = M.taskFor(o, 0, 0.55, 'shared');
      if (task.coarse) { task.coarse.walls = true; task.coarse.front = o.name === 'front'; }
      const r = M.shape(task);
      if (r.area && r.coarse) {
        area += r.area; sum += r.area * (r.error ?? 0) ** 2;
        for (const ch of r.coarse.chunks) bBox.union(new THREE.Box3(new THREE.Vector3(...ch.box.slice(0, 3)), new THREE.Vector3(...ch.box.slice(3))).applyMatrix4(o.matrixWorld));
      }
      meshes.push({ fine: o.userData.fine, lod: o.userData.lod, faced: o.material.side === THREE.FrontSide, matrix: o.matrixWorld, near: prepWelded(r.near), coarse: prepWelded(r.coarse) });
    });
    if (meshes.length) housePieces.push({ box: bBox, error: area ? Math.sqrt(sum / area) : 0, hasArea: area > 0, meshes });
  }
}
console.error = origErr;

// 3. Large landmarks: Parlament, Burgtheater (60 m grid split) + Stephansdom
const landmarkPieces = [];
for (const buildFn of [() => M.buildParlament(data, data.buildings), () => M.buildBurgtheater(data, data.buildings)]) {
  const { group } = buildFn();
  M.mergeStatic(group);
  group.updateMatrixWorld(true);
  const raw = [], wholeBox = new THREE.Box3();
  group.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    raw.push(o);
    o.geometry.computeBoundingBox();
    wholeBox.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
  });
  const nx = Math.max(1, Math.round((wholeBox.max.x - wholeBox.min.x) / 60));
  const nz = Math.max(1, Math.round((wholeBox.max.z - wholeBox.min.z) / 60));
  const byCell = new Map();
  for (const m of raw) for (const [nm, k] of splitGrid(m, wholeBox, nx, nz)) {
    const arr = byCell.get(k) ?? []; arr.push(nm); byCell.set(k, arr);
  }
  for (const [, list] of byCell) {
    const bBox = new THREE.Box3();
    let area = 0, sum = 0;
    const meshes = [];
    for (const m of list) {
      const task = M.taskFor(m, 0, 0.55, 'shared');
      if (task.coarse) task.coarse.walls = true;
      const r = M.shape(task);
      if (r.area && r.coarse) {
        area += r.area; sum += r.area * (r.error ?? 0) ** 2;
        for (const ch of r.coarse.chunks) bBox.union(new THREE.Box3(new THREE.Vector3(...ch.box.slice(0, 3)), new THREE.Vector3(...ch.box.slice(3))).applyMatrix4(m.matrixWorld));
      }
      meshes.push({ fine: m.userData.fine, lod: m.userData.lod, faced: m.material.side === THREE.FrontSide, matrix: m.matrixWorld, near: prepWelded(r.near), coarse: prepWelded(r.coarse) });
    }
    if (meshes.length) landmarkPieces.push({ box: bBox, error: area ? Math.sqrt(sum / area) : 0, hasArea: area > 0, meshes });
  }
}

// 4. Street furniture (instanced Kit meshes with walk LOD from kit.ts)
const { group: furnGroup } = await M.buildFurniture(data, () => false, []);
furnGroup.updateMatrixWorld(true);
const furnInsts = [];
const tmpM4 = new THREE.Matrix4(), tmpPos = new THREE.Vector3();
furnGroup.traverse(o => {
  if (!o.isInstancedMesh || !o.count) return;
  const sh = M.shapesIn(o);
  const tris = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
  const nearTris = tris(o.geometry);
  const walkTris = sh?.walk ? tris(sh.walk) : nearTris;
  const walkFrom = sh?.walk ? sh.from : Infinity;
  const r = o.geometry.boundingSphere?.radius ?? 1;
  const pts = new Float32Array(o.count * 2);
  for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, tmpM4);
    tmpPos.setFromMatrixPosition(tmpM4);
    pts[i * 2] = tmpPos.x;
    pts[i * 2 + 1] = tmpPos.z;
  }
  furnInsts.push({ nearTris, walkTris, walkFrom, r, pts, count: o.count });
});

// Evaluate at the 4 reference viewpoints (1000x700 DPR 2, walkNear 0.1..130m + walkFar 130..1000m)
const SPOTS = [
  { name: 'ring',          x: -727,    z: -309,   az: -11, budget: 880_000 },
  { name: 'roses',         x: -688.94, z: -255.4, az:  78, budget: 970_000 },
  { name: 'stephansplatz', x:  246,    z: -217,   az: -86, budget: 280_000 },
  { name: 'graben',        x:   20,    z: -150,   az:  60, budget: 740_000 },
];

const sieve = new M.Sieve();
const pick = (chunks, mat, faced) => {
  if (!chunks) return 0;
  let t = 0;
  for (const r of chunks) t += sieve.pick(r, mat, faced).corners / 3;
  return t;
};

const rows = [];
for (const sp of SPOTS) {
  const y = M.groundHeight(sp.x, sp.z) + 1.7;
  const camN = new THREE.PerspectiveCamera(62, 1000 / 700, 0.1, 130);
  const camF = new THREE.PerspectiveCamera(62, 1000 / 700, 130, 1000);
  for (const c of [camN, camF]) {
    c.position.set(sp.x, y, sp.z);
    c.lookAt(sp.x - Math.sin(sp.az * Math.PI / 180) * 100, y, sp.z - Math.cos(sp.az * Math.PI / 180) * 100);
    c.updateMatrixWorld(true);
    c.updateProjectionMatrix();
  }
  const focal = M.streetFocal(camN, 1400);
  const eye = { x: sp.x, z: sp.z, focal };

  let streets = 0, curbs = 0, houses = 0, landmarks = 0, furniture = 0;
  const fx = -Math.sin(sp.az * Math.PI / 180), fz = -Math.cos(sp.az * Math.PI / 180);
  for (const fi of furnInsts) {
    const reach = 60 + 900 * fi.r;
    for (let i = 0; i < fi.count; i++) {
      const dx = fi.pts[i * 2] - sp.x, dz = fi.pts[i * 2 + 1] - sp.z;
      const d = Math.hypot(dx, dz);
      if (d > reach || d > 240) continue;
      if (d > 10 && (dx * fx + dz * fz) / d < 0.4) continue;
      furniture += d - fi.r > fi.walkFrom ? fi.walkTris : fi.nearTris;
    }
  }
  for (const [cam, isFar] of [[camN, false], [camF, true]]) {
    sieve.behold(cam);
    for (const it of streetItems) {
      if (it.isCurb) {
        const kb = M.kerbBand(it.kerbBox, false, false, eye);
        if (it.lod?.upTo ? !kb.far : kb.far && !(it.fine && kb.gone)) curbs += pick(it.near, it.matrix, true);
      } else {
        streets += pick(isFar ? it.coarse : it.near, it.matrix, true);
      }
    }
    const evalPieces = list => {
      let total = 0;
      for (const p of list) {
        const isCoarse = p.hasArea ? M.coarsePiece(p.box, p.error, false, eye) : isFar;
        const edge = p.hasArea ? M.boxEdge(p.box, eye) : 0;
        const bSharp = p.hasArea ? Math.min(isCoarse ? 9 : 60, focal / Math.max(1, edge)) : (isFar ? 9 : 60);
        for (const m of p.meshes) {
          if (m.fine && m.fine * bSharp < 1) continue;
          if (m.lod && (1 / bSharp <= m.lod.over || 1 / bSharp > (m.lod.upTo ?? Infinity))) continue;
          total += pick((isCoarse && m.coarse) ? m.coarse : m.near, m.matrix, m.faced);
        }
      }
      return total;
    };
    houses += evalPieces(housePieces);
    landmarks += evalPieces(landmarkPieces);
  }
  const total = Math.round(streets + curbs + houses + landmarks + furniture);
  rows.push({
    spot: sp.name,
    streets: Math.round(streets),
    curbs: Math.round(curbs),
    houses: Math.round(houses),
    landmarks: Math.round(landmarks),
    furniture: Math.round(furniture),
    total,
    budget: sp.budget,
    ok: total <= sp.budget,
  });
}
console.table(rows);
for (const r of rows) assert(r.ok, `${r.spot} selected ${r.total} triangles (budget ${r.budget})`);
process.exit(0);
