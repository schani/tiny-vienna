// Roofs over the ground the app puts their house on. build_roofs.py measures heights from the lowest corner of a house, the app sets it down by its
// upper street: on a slope it would grow by the drop. Moves the heights in roofs.bin; can run again and again. After build_roofs.py and fix_roofs.py,
// and when terrain.bin or the houses change:   node scripts/settle_roofs.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd(), out = join(tmpdir(), `roofs-${process.pid}.mjs`), file = (n) => join(root, 'public/data', n);
const json = async (n) => JSON.parse(await readFile(file(n), 'utf8'));
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `export { buildingBase, layFoundations, loadTerrain } from './geometry/terrain'; export { recordsOf } from './geometry/houseWorks'; export { roofKeys } from './geometry/roofModel';
      export { groupBuildings } from './landmarks'; export { indexFootprints } from './geometry/footprints'; export { correct } from './geometry/corrections';`,
  },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
  // the true ground, not three times as hilly
  plugins: [{ name: 'flat', setup: (b) => { b.onLoad({ filter: /geometry\/heroes\.ts$/ }, () => ({ contents: 'export const LANDMARK_FILES = [], REPLACED = [], WALKS = []; export const landmarkSections = [];' }));
    b.onLoad({ filter: /geometry\/terrain\.ts$/ }, async (a) => {
    const code = await readFile(a.path, 'utf8');
    if (!code.includes('const RELIEF = 3;')) throw new Error('RELIEF not found in terrain.ts');
    return { contents: code.replace('const RELIEF = 3;', 'const RELIEF = 1;'), loader: 'ts' };
  }); } }],
});
const M = await import(out);
const [city, roads, meta] = await Promise.all([json('innere-stadt.json'), json('roads-detail.json'), json('context-meta.json')]);
M.correct(city, roads);
const { buildings } = M.recordsOf(city, roads.context, meta, null);
await M.loadTerrain();
const footprints = M.indexFootprints(buildings);
await M.layFoundations(buildings, footprints, M.groupBuildings(buildings, footprints.at));
const DATUM = (await readFile(file('terrain.bin'))).readFloatLE(20);
const zero = new Map(M.roofKeys(buildings).map((k, i) => [k, DATUM + M.buildingBase(i)]));

const bin = await readFile(file('roofs.bin')), n = bin.readUInt32LE(0), head = JSON.parse(bin.toString('utf8', 4, 4 + n));
const v = new Int16Array(Uint8Array.from(bin.subarray(4 + n)).buffer);
const moved = [];
for (const rec of head) {
  const [key, , , start, , ground] = rec;
  if (start < 0 || !v[start] || !zero.has(key)) continue;
  const by = Math.round((ground - zero.get(key)) * 100);
  if (Math.abs(by) < 3) continue;
  const up = (i) => (v[i] = Math.max(-32768, Math.min(32767, v[i] + by)));
  let i = start + 3;
  for (let f = v[start]; f > 0; f--) {
    up(i + 4);
    let rings = v[i + 5];
    for (i += 6; rings > 0; rings--) i += 1 + 2 * v[i];
  }
  // walls between roofs of different height; what stands on the street stays there
  for (let s = v[start + 1]; s > 0; s--, i += 8) for (const k of [4, 5, 6, 7]) if (k < 6 || v[i + k] > 40) up(i + k);
  for (let r = v[start + 2]; r > 0; r--) {
    for (let e = v[i++]; e > 0; e--) {
      const flags = v[i++];
      if (flags & 4) up(i++);
      else for (let s = flags >> 3; s > 0; s--, i += 4) up(i + 2), up(i + 3);
    }
  }
  for (let p = v[i++]; p > 0; p--, i += 11) up(i + 8);
  rec[5] = Math.round((ground - by / 100) * 100) / 100;
  moved.push([key, by / 100]);
}
const text = Buffer.from(JSON.stringify(head)), pad = Buffer.alloc((4 - (text.length % 4)) % 4, ' '), size = Buffer.alloc(4);
size.writeUInt32LE(text.length + pad.length);
await writeFile(file('roofs.bin'), Buffer.concat([size, text, pad, Buffer.from(v.buffer)]));
moved.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
console.log(moved.length, 'of', head.length, 'moved,', moved.filter((m) => Math.abs(m[1]) > 1.5).length, 'by more than 1.5 m; most:', moved.slice(0, 12).map((m) => m.join(' ')).join(', '));
process.exit(0);
