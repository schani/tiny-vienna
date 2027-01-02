// Audit address pins against surveyed through routes and the front kit's
// carriage gates. Report candidates, since a shop can open inside a passage.
// --list includes all candidates for a visual check against street photos.
import { readFileSync, rmSync } from 'node:fs';
import { openModels } from './walk_models.mjs';
import assert from 'node:assert/strict';

globalThis.Path2D = class {};
const { pois } = JSON.parse(readFileSync('public/data/shops.json'));
const ways = JSON.parse(readFileSync('src/geometry/throughWays.json'));
// Add a marker triangle in the offline bundle only. All the real transforms
// of nested pieces, including the reversal of some rings, apply to it.
const gates = {
  name: 'gate-sill',
  setup(build) {
    build.onLoad({ filter: /\/laneKit\.ts$/ }, ({ path }) => {
      const src = readFileSync(path, 'utf8');
      const key = "if (k.is === 'gate' || k.is === 'door')";
      assert(src.includes(key));
      return {
        loader: 'ts',
        contents: src.replace(key, "if (k.is === 'gate') p.tri('gateSill#123456',[a,0,0],[b,0,0],[a,1,0]); " + key),
      };
    });
  },
};
const { city, load, tmp } = await openModels(process.cwd(), [gates]);
try {
  const m = await load(
    'gate-sills',
    `
    export {drawFront} from './fronts/build';
    export {FRONTS} from './fronts';
    export {PIECES} from './fronts/pieces';
    export {ensureWinding} from './rings';`,
  );
  const buildings = new Map(city.all.map((b) => [b.id, b.outer]));
  const points = pois.map((p) => {
    const ring = buildings.get(p.b);
    const [x, z] = ring[p.e],
      [u, v] = ring[(p.e + 1) % ring.length];
    return { p, x: x + (u - x) * p.t, z: z + (v - z) * p.t };
  });
  const hits = new Map();
  function inspect(id, x, z, u, v, r) {
    const dx = u - x,
      dz = v - z;
    for (const pt of points) {
      const t = Math.max(0, Math.min(1, ((pt.x - x) * dx + (pt.z - z) * dz) / (dx * dx + dz * dz || 1)));
      if (Math.hypot(pt.x - x - t * dx, pt.z - z - t * dz) < r) hits.set(pt.p, id);
    }
  }
  for (const way of ways)
    for (let i = 1; i < way.path.length; i++) inspect('passage ' + way.osm, ...way.path[i - 1], ...way.path[i], way.width / 2);
  let count = 0;
  for (const [id, plan] of m.FRONTS) {
    const outer = buildings.get(id);
    if (!outer) continue;
    const ring = m.ensureWinding(outer, true),
      n = ring.length;
    const part = m.drawFront(plan, ring, (k) => (ring === outer ? k : (n - 2 - k + n) % n), undefined, m.PIECES);
    part?.tint.forEach((mat, i) => {
      if (mat !== 'gateSill#123456') return;
      count++;
      const [x, , z, u, , v] = part.pos.slice(i * 9, i * 9 + 6);
      inspect('gate ' + id, x, z, u, v, 0.12);
    });
  }
  if (process.argv.includes('--list')) for (const [p, id] of hits) console.log(id, p.b, p.e, p.t, p.osm, p.name || p.kind);
  console.log({ pins: points.length, gates: count, ways: ways.length, candidates: hits.size });
  assert(count > 0);
  const bakery = pois.find((p) => p.osm === 'n471037190');
  assert(bakery && bakery.b === 'context-784' && bakery.e === 3 && !hits.has(bakery), 'Parémi must open left of the carriage gate');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
// The offline canvas and geometry bundle retain workers after the last front.
process.exit(0);
