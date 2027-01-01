// node scripts/check_solid_walls.mjs
// Build every hand-drawn street front. A blank face must cover its entire
// rectangle even when the storey builder receives no window heights.
import assert from 'node:assert/strict';
import { stop } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { sections } from './body_sections.mjs';
import { openModels } from './walk_models.mjs';

// Run after check_open_shapes.mjs (same triangle files and street-connected
// grid). Rebuild the grid and the changed model groups before each run.
// node scripts/check_solid_walls.mjs --bodies <directory>
// To refresh the footprints, collect grid with OPEN_BAKE=1, run this
// with --write, collect grid normally, and verify without --write.
if (process.argv[2] === '--bodies') {
  const dir = resolve(process.argv[3]),
    files = ['dom', 'foot', 'heroes', 'landmarks', 'street', 'statues', 'houses'];
  const models = files.map((file) => JSON.parse(readFileSync(join(dir, file + '.json'), 'utf8')));
  const owner = (k) => {
    const [label, id, , mesh, , , side] = models[Math.floor(k / 1000000)][k % 1000000];
    if (side !== 0) return null;
    return id || label + '/' + mesh;
  };
  const raw = execFileSync(join(dir, 'scan'), ['--inside', ...files], { cwd: dir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const cells = [],
    examples = [],
    counts = {};
  for (const l of raw.trim().split('\n')) {
    const [i, x, z, n, ...s] = l.split(' ').map(Number);
    if (n !== 4) continue;
    const name = owner(s[0]);
    // Require the first surface along BOTH pairs of opposite rays to
    // face outwards and belong to the same object. An open arcade, or
    // a street between two buildings, must not get a new wall across it.
    if (!name || [2, 4, 6].some((k) => owner(s[k]) !== name)) continue;
    cells.push(i);
    examples.push([name, x, z, ...s]);
    counts[name] = (counts[name] ?? 0) + 1;
  }
  writeFileSync(join(dir, 'closed-eyes.json'), JSON.stringify(examples));
  // Opposite banks, or an open-ended row of walls, can catch all
  // four rays. Verify enclosure on the horizontal section itself.
  const requests = examples.flatMap(([, x, z, ...s], i) => [...new Set([s[0], s[2], s[4], s[6]])].map((id) => [i, id, x, z].join(' ')));
  const cuts = requests.length
    ? execFileSync(join(dir, 'scan'), ['--sections', ...files], {
        cwd: dir,
        input: requests.join('\n'),
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      })
    : '';
  const { shapes, open } = sections(examples, cuts);
  writeFileSync(join(dir, 'open-sections.json'), JSON.stringify(open));
  console.log(cells.length, 'four-sided candidates,', open.length, 'open sections,', shapes.length, 'closed sections', counts);
  if (process.argv.includes('--write')) {
    if (!existsSync(join(dir, 'without-sections'))) throw Error('Collect grid with OPEN_BAKE=1 before replacing the section bake');
    writeFileSync('src/geometry/life/meshSolids.json', JSON.stringify(shapes) + '\n');
  } else assert.equal(shapes.length, 0, 'connected positions inside closed bodies: ' + JSON.stringify(shapes.slice(0, 2)));
  process.exit(0);
}

globalThis.Path2D ??= class {};
const high = new Map(), failed = new Map();
let current, count = 0;
const probe = { name: 'check-blank-walls', setup(build) {
  build.onLoad({ filter: /\/kaerntnerPieces\.ts$/ }, ({ path }) => ({
    loader: 'ts',
    contents: readFileSync(path, 'utf8').replace('export function high(', 'function buildHigh(') + `
      export function high(...args) {
        return globalThis.checkWall(true, buildHigh, this, args);
      }`,
  }));
} };
const { load, city, tmp } = await openModels(process.cwd(), [probe]);
try {
  const { FRONTS, PIECES, drawFront, ensureWinding, Part } = await load('fronts', `
    export { FRONTS } from './fronts';
    export { PIECES } from './fronts/pieces';
    export { drawFront } from './fronts/build';
    export { ensureWinding } from './rings';
    export { Part } from './heroes/iconicKit';
  `);
  globalThis.checkWall = (multi, fn, self, args) => {
    const [p, , x0, x1, y0, y1, wins] = multi ? args : [self, ...args];
    if (wins?.length || x1 - x0 < 1e-4 || y1 - y0 < 1e-4) return fn.apply(self, args);
    if (multi) high.set(current, (high.get(current) ?? 0) + 1);
    count++;
    const start = p.pos.length;
    const result = fn.apply(self, args);
    const a = p.pos;
    let area = 0;
    for (let i = start; i < a.length; i += 9) {
      area += Math.abs((a[i + 3] - a[i]) * (a[i + 7] - a[i + 1]) - (a[i + 6] - a[i]) * (a[i + 4] - a[i + 1])) / 2;
    }
    const expected = (x1 - x0) * (y1 - y0);
    if (Math.abs(area - expected) > 0.0001 * (1 + expected)) failed.set(current, (failed.get(current) ?? 0) + 1);
    return result;
  };
  const wall = Part.prototype.wall;
  Part.prototype.wall = function (...args) { return globalThis.checkWall(false, wall, this, args); };
  const byId = new Map(city.all.map(b => [b.id, b]));
  for (const [id, plan] of FRONTS) {
    current = id;
    const { outer } = byId.get(id);
    const ring = ensureWinding(outer, true), n = ring.length;
    drawFront(plan, ring, e => ring === outer ? e : ((n - 2 - e) % n + n) % n, undefined, PIECES).free();
  }
  console.log(FRONTS.size, 'fronts,', count, 'blank wall calls');
  for (const [id, n] of high) console.log(id, 'missing before the empty-window fix:', n, 'missing now:', failed.get(id) ?? 0);
  assert.ok(high.get('r178470') >= 6, 'include all three solid-sided Operngasse 2 oriels');
  assert.deepEqual([...failed], []);
} finally {
  delete globalThis.checkWall;
  stop();
  rmSync(tmp, { recursive: true, force: true });
}
// The bundled paint and font loaders retain timers after the last front.
process.exit(0);
