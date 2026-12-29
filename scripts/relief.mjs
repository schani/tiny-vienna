// The ground and the bases of the buildings as src/main.ts lays them, for scripts that measure models against the street.
import { readdir, readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dirOf = (root) => join(root, 'src/geometry/landmarks');
const landmarks = async (root) => Promise.all((await readdir(dirOf(root))).filter((f) => f.endsWith('.json')).map(async (f) => [f.slice(0, -5), JSON.parse(await readFile(join(dirOf(root), f), 'utf8'))]));

/** what a bundle has to export for `layGround`, seen from src */
export const GROUND = `export * from './geometry/terrain'; export { recordsOf } from './geometry/houseWorks'; export { groupBuildings } from './landmarks';
  export { indexFootprints } from './geometry/footprints'; export { correct } from './geometry/corrections'; export { statueExtent } from './geometry/statues';`;
/** and the plugin that esbuild needs for it: import.meta.glob is Vite's */
export async function groundFiles(root) {
  const files = await landmarks(root);
  return { name: 'files', setup: (b) => void b.onLoad({ filter: /geometry\/heroes\.ts$/ }, () => ({ contents: `export const LANDMARK_FILES = ${JSON.stringify(files)}, REPLACED = [], WALKS = []; export const landmarkSections = [];` })) };
}
/** Lays ground and foundations in the bundle `M` and returns what they were laid for; `fetch` has to know the files in public. */
export async function layGround(M, root) {
  const json = async (n) => JSON.parse(await readFile(join(root, 'public/data', n), 'utf8'));
  const [city, roads, meta, statues, files] = await Promise.all([json('innere-stadt.json'), json('roads-detail.json'), json('context-meta.json'), json('statues.json'), landmarks(root)]);
  M.correct(city, roads);
  const { buildings } = M.recordsOf(city, roads.context, meta, null), byId = new Map(buildings.map((b) => [b.id, b]));
  await M.loadTerrain();
  const footprints = M.indexFootprints(buildings);
  M.trueGroundUnder(files.map(([key, { replaces, base, cuts, yard }]) => ({ key, records: replaces.flatMap((id) => byId.get(id) ?? []), base, cuts, yard })));
  M.levelUnder(statues.filter((r) => !r.fixed && !r.wall && (r.y ?? 0) < 2).map((r) => ({ x: r.x, z: r.z, r: M.statueExtent(r).width / 2 })));
  const groupOf = M.groupBuildings(buildings, footprints.at);
  await M.layFoundations(buildings, footprints, groupOf);
  return { buildings, footprints, groupOf, files };
}

/** `ground(x, z)`: metres over the datum, the street lies 0.2 higher; `base(id)`: how far a record stands over the datum. */
export async function relief(root) {
  const out = join(tmpdir(), `relief-${process.pid}.mjs`);
  await build({ stdin: { resolveDir: join(root, 'src'), contents: GROUND }, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', plugins: [await groundFiles(root)] });
  // what the statues ask of a page when they are loaded
  const { window: page, fetch } = globalThis;
  globalThis.window ??= { innerWidth: 1000, innerHeight: 1000 };
  const M = await import(out);
  globalThis.window = page;
  globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
  const laid = await layGround(M, root);
  globalThis.fetch = fetch;
  return { ground: M.groundHeight, base: M.baseOf, openGround: M.openGround, ...laid };
}
