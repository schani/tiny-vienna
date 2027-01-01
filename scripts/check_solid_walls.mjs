// node scripts/check_solid_walls.mjs
// Build every hand-drawn street front. A blank face must cover its entire
// rectangle even when the storey builder receives no window heights.
import assert from 'node:assert/strict';
import { stop } from 'esbuild';
import { readFileSync, rmSync } from 'node:fs';
import { openModels } from './walk_models.mjs';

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
