// node scripts/check_passage_parcels.mjs
// Use the worker's material registry in the same bundle as the geometry.
// A direct render cannot detect a shader hook that cannot cross to the page.
import './drawn_models.mjs'; // headless canvas for the kit
import { build, stop } from 'esbuild';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { groundFiles } from './relief.mjs';
import assert from 'node:assert/strict';

const rows = JSON.parse(readFileSync('src/geometry/throughWays.json', 'utf8'));
const dir = mkdtempSync(join(tmpdir(), 'passage-parcels-'));
try {
  await build({
    stdin: {
      resolveDir: join(process.cwd(), 'src/geometry'),
      contents: `
        export { Group } from 'three';
        export { ways } from './throughWays';
        export { throughHall } from './throughHalls';
        export { frontMeshes } from './fronts/build';
        export { pack, unpack } from './parcel';
        export { courtIvy } from './orderCourt';
        export { lanePlants, blutEntry } from './blutEntry';
        export { museumFront } from './museumPassage';
      `,
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: join(dir, 'test.mjs'),
    plugins: [
      await groundFiles(process.cwd()),
      {
        name: 'all-passages',
        setup(b) {
          // No edits to the approval ledger, even on failure.
          b.onLoad({ filter: /\/throughWays\.json$/ }, () => ({
            loader: 'json',
            contents: JSON.stringify(rows.map((w) => ({ ...w, approved: true }))),
          }));
        },
      },
    ],
  });
  const M = await import(join(dir, 'test.mjs'));
  assert.equal(M.ways.length, rows.length);
  let materials = 0, meshes = 0;
  const seen = new Set();
  for (const [i, way] of M.ways.entries()) {
    try {
      const group = new M.Group(), part = M.throughHall(way);
      if (way.finish === 'orderCourt') group.add(...M.courtIvy(part, 0, way));
      if (way.osm === M.blutEntry) group.add(...M.lanePlants(0, way));
      if (way.finish === 'zwettl') assert(M.museumFront(part, 0, 6.99, 5.62));
      const { list, lit } = M.frontMeshes([{ part, index: 0 }]);
      assert(list.length, 'empty passage');
      group.add(...list);
      const { parcel } = M.pack(group, lit, false);
      meshes += parcel.meshes.length;
      materials += parcel.materials.length;
      // Round-trip the texture-free passage materials that can fail the
      // bake. Unrelated stock textures stay in the worker in this test.
      const lights = parcel.materials.filter((m) => m.recipes.some(([name]) => name === 'teaLight' || name === 'passageLight'));
      if (lights.length) {
        const { materials: restored } = M.unpack({ ...parcel, materials: lights, geometries: [], meshes: [], textures: [] });
        for (const m of restored) {
          assert(m.customProgramCacheKey(), 'lost shader when unpacking');
          const kind = ['TEA_VAULT', 'TEA_STOCK', 'TEA_GLASS', 'PASSAGE_LIGHT'].find(key => key in m.defines);
          seen.add(kind === 'PASSAGE_LIGHT' ? way.finish : kind ?? 'floor');
        }
      }
    } catch (cause) {
      throw new Error('Cannot pack row ' + i + ', OSM ' + way.osm + ' (' + way.houses.join(', ') + ')', { cause });
    }
  }
  assert.deepEqual([...seen].sort(), ['TEA_GLASS', 'TEA_STOCK', 'TEA_VAULT', 'domherren', 'floor', 'orderGate', 'singer']);
  console.log(rows.length, 'passages,', meshes, 'meshes,', materials, 'packed materials, seven lighting variants');
} finally {
  await stop();
  rmSync(dir, { recursive: true, force: true });
}
// As in check_edges, the render modules keep handles after the last draw.
process.stdout.write('', () => process.exit(process.exitCode ?? 0));
