// node scripts/check_far_kerbs.mjs [--all]   Real street meshes at both grid sizes.
import { build, stop } from 'esbuild';
import { readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { groundFiles, GROUND, layGround } from './relief.mjs';
import assert from 'node:assert/strict';

const root = process.cwd(), out = join(tmpdir(), 'far-kerbs-' + process.pid + '.mjs');
await build({
  stdin: { resolveDir: join(root, 'src'), contents: `
    ${GROUND}
    export { buildStreets } from './geometry/streets';
    export { grounds } from './geometry/sections';
    export { setStreetscapeData, setStreetscapeSurfaces } from './geometry/streetscape';
    export { taskFor } from './render/shapes';
    export { thin } from './geometry/thin';
    export { shape } from './render/weld';` },
  bundle: true, format: 'esm', platform: 'node', define: { 'import.meta.env': '{}' }, outfile: out, logLevel: 'error', plugins: [await groundFiles(root)],
});
await stop();
// Canvas drawing cannot affect these intersections.
const ctx = new Proxy({ createImageData: (w,h) => ({data: new Uint8ClampedArray(w*h*4)}), getImageData: (x,y,w,h) => ({data:new Uint8ClampedArray(w*h*4)}), measureText: text => ({width: text.length * 50, actualBoundingBoxLeft: 0, actualBoundingBoxRight: text.length * 50, actualBoundingBoxAscent: 70, actualBoundingBoxDescent: 20}) }, { get: (o,k) => o[k] ?? (() => ctx) });
globalThis.window = { innerWidth: 960, innerHeight: 540 };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const M = await import(out);
await unlink(out);
const [data, ss, rd] = await Promise.all(['innere-stadt', 'streetscape', 'roads-detail'].map(async n => JSON.parse(await readFile('public/data/'+n+'.json'))));
M.setStreetscapeSurfaces(rd, data.parks);
M.setStreetscapeData(ss);
globalThis.fetch = async u => new Response(await readFile(join(root, 'public', u)));
await layGround(M, root);
// An interior edge is used twice in opposite directions. The remaining
// directed edges must be identical after simplification, including ramps.
function border({ arrays: [p], index, chunks }) {
  const edges = new Map();
  for (const { corner, from, count } of chunks) {
    const points = [];
    const point = i => {
      const j = 3*(corner+i);
      return points[i] ??= p[j]+','+p[j+1]+','+p[j+2];
    };
    for (let j = from; j < from+count; j+=3) for (let k = 0; k < 3; k++) {
      const a = point(index[j+k]), b = point(index[j+(k+1)%3]);
      if (a === b) continue;
      const key = a < b ? a+' '+b : b+' '+a;
      const n = (edges.get(key) ?? 0) + (a < b ? 1 : -1);
      if (n) edges.set(key, n);
      else edges.delete(key);
    }
  }
  return edges;
}
const totals = {}, all = process.argv.includes('--all');
const size = w => w.arrays.reduce((s, a) => s+a.byteLength, w.index.byteLength);
let tiles = 0;
for (const { work: { tile } } of M.grounds(rd)) {
  if (!tile || (!all && (tile[0] !== -512 || tile[1] !== -512))) continue;
  const group = await M.buildStreets(rd, data, tile, true);
  for (const child of [...group.children]) if (!/^(curbs$|surface-|cast-iron$)/.test(child.name)) child.removeFromParent();
  group.updateMatrixWorld(true);
  const meshes = [], close = new Set(), far = new Set();
  await M.drape(group, m => meshes.push(m));
  for (const m of meshes) {
    const key = m.name.startsWith('surface-') ? 'paving' : m.name;
    const t = totals[key] ??= { edges: 0, triangles: 0, overview: 0, bytes: 0, old: 0, oldBytes: 0 };
    const lod = m.userData.lod;
    if (lod) (lod.upTo ? close : far).add(lod.block);
    const bake = (shape, name = m.name) => M.thin({ parcel: { meshes: [{ name, matrix: m.matrixWorld.elements, userData: { shape, lod } }] } }, 'ground');
    if (!lod?.over) {
      const old = M.taskFor(m, 0, 0.55, 'shared');
      const before = M.shape({ ...old, coarse: {cell: 0.55, tile: 256} });
      // An unnamed mesh follows the original grid and generic ground simplifier.
      await bake(before, '');
      t.old += before.coarse.index.length/3;
      t.oldBytes += size(before.coarse);
    }
    const task = M.taskFor(m, 0, 0.55, 'shared');
    const small = M.taskFor(m, 0, 0.75, 'shared');
    for (const { coarse } of [task,small]) {
      if (lod) assert.equal(coarse, null);
      else assert(coarse?.street);
    }
    if (lod?.upTo) continue;
    const result = M.shape(task);
    const edge = border(result.coarse ?? result.near);
    await bake(result);
    const w = result.coarse ?? result.near;
    const after = border(w);
    let miss = 0;
    for (const [k,n] of edge) if (after.get(k) !== n) miss++;
    assert.equal(miss, 0, m.name+' changed edges at '+tile);
    assert.equal(after.size, edge.size);
    const sizeMetres = m.userData.fine ?? Infinity;
    if (sizeMetres * 3 >= 1) t.overview += w.index.length/3;
    if (lod) assert(lod.over < 1/9 && lod.over >= 1/60 && sizeMetres * 9 >= 1);
    t.edges += edge.size;
    t.triangles += w.index.length/3;
    t.bytes += size(w);
  }
  assert.deepEqual(close, far);
  tiles++;
}
assert(tiles && totals.curbs.triangles && totals.paving.triangles && totals['cast-iron'].triangles);
console.log(tiles, 'tiles');
console.table(totals);
if (all) {
  const sum = key => Object.values(totals).reduce((s,t) => s + t[key], 0);
  assert(sum('overview') - sum('old') < 200000);
  assert(sum('bytes') - sum('oldBytes') < 10000000);
}
// The city builder keeps a MessageChannel open between jobs.
process.exit(0);
