// node scripts/check_courtyard_cutaway.mjs
import assert from 'node:assert/strict';
import earcut from 'earcut';
import { readFile, unlink } from 'node:fs/promises';
import { build, stop } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GROUND, groundFiles, layGround } from './relief.mjs';

const root = process.cwd(), out = join(tmpdir(), 'courts-' + process.pid + '.mjs');
await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: GROUND + `
      export { createCutaway, streetSpace, statueOwner } from './geometry/cutaway';
      export { isStand } from './geometry/stands';`,
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: out,
  plugins: [await groundFiles(root)],
});
globalThis.window = { innerWidth: 760, innerHeight: 520 };
const M = await import(out);
delete globalThis.window;
await unlink(out);
await stop();
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
const { buildings, footprints, groupOf } = await layGround(M,root);
const api = M.createCutaway(buildings, footprints, groupOf,
  i => buildings[i].name.startsWith('Stephansdom') || M.isStand(buildings[i]), () => 0, () => 0);
const groups = new Map();
buildings.forEach((b, i) => {
  const g = groupOf(i);
  if (!groups.has(g)) groups.set(g, []);
  groups.get(g).push(i);
});

let courts = 0, enclosed = 0;
function check(x, z, zoom, expected) {
  if (footprints.at(x, z).length) {
    assert(!expected, 'missing court ' + expected);
    return;
  }
  const reach = Math.min(75, Math.max(18, 430 / zoom));
  const { court } = M.streetSpace(x, z, reach, footprints, groupOf);
  if (expected) assert.equal(court, groupOf(buildings.findIndex(b => b.id === expected)), expected);
  courts++;
  if (court < 0) return;
  enclosed++;
  for (let i = 0; i < 4; i++) {
    api.update(2, { x, z, zoom, azimuth: i * Math.PI / 2, elevation: 38 * Math.PI / 180, pivot: null });
    assert(!groups.get(court).some(api.isFlat), 'flattened court ' + buildings[court].id);
  }
}

// Pick a point inside even a concave court. Skip filled holes.
for (const b of buildings) for (const ring of b.holes) {
  const indices = earcut(ring.flat());
  let best = 0, point;
  for (let i = 0; i < indices.length; i += 3) {
    const [[x, z], [u, v], [a, c]] = indices.slice(i, i + 3).map(k => ring[k]);
    const area = Math.abs((u - x) * (c - z) - (v - z) * (a - x));
    if (area <= best) continue;
    const centre = [(x + u + a) / 3, (z + v + c) / 3];
    if (footprints.at(...centre).length) continue;
    best = area;
    point = centre;
  }
  if (point) check(...point, 6);
}
// Courts made of separate wings need not appear as holes in the data.
for (const list of groups.values()) {
  if (list.length < 2) continue;
  const points = list.flatMap(i => buildings[i].outer);
  const mid = k => (Math.min(...points.map(p => p[k])) + Math.max(...points.map(p => p[k]))) / 2;
  check(mid(0), mid(1), 6);
}
check(-717.2, -774, 720 / 126.1, 'context-1554');
check(-243.8, -992.2, 720 / 122.7, 'context-1925');
assert.equal(M.streetSpace(233, -158, 29, footprints, groupOf).court, -1, 'Singerstraße');
api.update(2, { x: 233, z: -158, zoom: 720 / 49, azimuth: -31 * Math.PI / 180, elevation: 38 * Math.PI / 180, pivot: null });
assert(api.open, 'street cutaway disabled');

const statues = JSON.parse(await readFile('public/data/statues.json'));
let extra = 0, loggia = 0;
for (const r of statues) {
  const wall = r.wall ? buildings.findIndex(b => b.id === r.wall) : footprints.nearest(r.x, r.z, 2.5);
  const owner = M.statueOwner(r, wall, footprints);
  if (wall >= 0) assert.equal(owner, wall);
  if (wall < 0 && owner >= 0) extra++;
  if (r.fixed && (r.y ?? 0) > 2 && r.wall !== 'none' && wall < 0) {
    const nearby = footprints.nearest(r.x, r.z, 8);
    if (nearby >= 0) assert.equal(groupOf(owner), groupOf(nearby), r.id);
  }
  if (/^uni-(loggia-|giebel-|sphinx|victoria)/.test(r.id)) {
    assert.equal(groupOf(owner), groupOf(buildings.findIndex(b => b.id === 'context-1554')), r.id);
    loggia++;
  }
  if (['lessing-judenplatz', 'museum-nike', 'uni-kastalia', 'stubenring-brunnenadler'].includes(r.id))
    assert.equal(owner, -1, r.id);
}
assert.equal(loggia, 11);
console.log({ courts, enclosed, statues: statues.length, extra, loggia });
process.stdout.write('', () => process.exit());
