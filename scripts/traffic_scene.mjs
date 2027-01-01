import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { landmarkWalks } from './walks.mjs';


export async function scene(people, inspectParking = false) {
  const root = process.cwd();
  globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
  const out = join(tmpdir(), `traffic-${process.pid}.mjs`);
  await build({
    stdin: {
      resolveDir: join(root, 'src'),
      contents: `export * from './geometry/life/people'; export * from './geometry/life/kerbs'; export { BLOCK, PARKED, TRACK, WalkGrid } from './geometry/life/grid'; export { buildWalkMap } from './geometry/life/walkmap'; export { buildTraffic } from './geometry/life/traffic'; export { buildTrams } from './geometry/life/trams';
        export { setLifeView } from './geometry/life/kit'; export { loadTerrain } from './geometry/terrain'; export { road } from './geometry/life/road'; export { VEHICLES, FIAKER } from './geometry/life/vehicles'; export { edgeDepth } from './outline';`,
    },
    plugins: inspectParking ? [{
      name: 'parking-poses',
      setup(builder) {
        builder.onLoad({ filter: /[/\\]life[/\\]traffic\.ts$/ }, async ({path}) => ({
          loader: 'ts',
          contents: (await readFile(path, 'utf8')).replace('parked: parkedSpots,', 'parked: parkedSpots, parkedMeshes,'),
        }));
      },
    }] : [],
    bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
  });
  globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, data: [], width: 1 }), set: () => true }), style: {} }), createElementNS: () => ({ style: {} }) };
  const M = await import(out);
  const json = async (n) => JSON.parse(await readFile(join(root, 'public/data', n)));
  const [data, T, statues, ss, rd] = await Promise.all(['innere-stadt.json', 'traffic.json', 'statues.json', 'streetscape.json', 'roads-detail.json'].map(json));
  await M.loadTerrain();
  const grid = M.buildWalkMap(data, T, statues, ss, rd, Object.values(await landmarkWalks(root)));
  let t0 = performance.now();
  const c1 = process.cpuUsage();
  const beforeParking = inspectParking ? grid.cells.slice() : null;
  const traffic = await M.buildTraffic(T, grid);
  traffic.fence(grid);
  const t1 = performance.now();
  const c2 = process.cpuUsage(c1);
  const trams = await M.buildTrams(T);
  console.log('built: traffic', Math.round(t1 - t0), 'ms (cpu', Math.round(c2.user / 1000) + '), trams', Math.round(performance.now() - t1), 'ms');
  const crowd = +people ? await M.buildCrowd(T, grid, +people, (o) => (traffic.movers(o), trams.movers(o)), M.road) : null;
  if (crowd) M.road.people = crowd.occupied;
  // VIEW=x,z,r looks at a circle only, VIEW=far at everything from high up: jams nobody sees are cleared
  const view = process.env.VIEW?.split(',').map(Number);
  M.setLifeView(view?.length === 3 ? (x, z, r) => Math.hypot(x - view[0], z - view[1]) < view[2] + r : () => true, process.env.VIEW === 'far', 40);

  return { M, traffic, trams, crowd, T, grid, rd, beforeParking };
}
