// Run with node scripts/check_brasserie.mjs. Does not need a canvas or the city.
import { checkGuests } from './check_room_guests.mjs';
import { build } from 'esbuild';
import assert from 'node:assert/strict';
const { outputFiles } = await build({
  stdin: {
    contents: `export * from './src/geometry/palmenhaus/brasserie/index';
    export {place} from './src/geometry/palmenhaus/brasserie/dining';
    export {centre,floor,tables,trees,level,loft,troughs} from './src/geometry/palmenhaus/brasserie/plan';`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const room = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
const { centre, floor, seats, free, tables, trees, posts } = room;
assert.equal(seats.length, 150);
for (const [x, z] of [
  [-27.14, 3.4],
  [-30.27, -1.68],
])
  assert.equal(free(x, z), false, 'climber roots');
for (const [x, z] of room.troughs) assert.equal(free(x, z), false, 'bamboo container blocks the route');
const arrangements = tables.map(({ x, z }) => room.place(x, z));
assert.equal(new Set(arrangements).size, 7);
assert.ok(arrangements.filter((s) => s === 0).length >= 4, 'keep some tables clear');
for (const { x, y, z, kind, az } of seats) {
  assert.equal(free(x, z), false, kind + ' obstructs the aisle');
  assert.equal(y, floor + room.level(x - centre, z) + (kind === 'stool' ? 0.76 : 0.46));
  if (kind === 'stool') assert.ok(Math.cos(az) < 0);
  else assert.ok(tables.some((t) => Math.abs(x - centre - t.x) < 0.01 && Math.abs(z + 0.7 * Math.cos(az) - t.z) < 0.1));
  for (const [u, v] of trees) assert.ok(Math.hypot(u - x + centre, v - z) > 0.82, 'chair too close to trunk');
}
for (const [i, a] of seats.entries())
  for (const b of seats.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.49, 'two places overlap');
const reached = new Set(),
  queue = [[0, 50]];
for (const [i, j] of queue) {
  const id = i + ',' + j;
  if (reached.has(id) || j > 50 || free(centre + i / 10, j / 10) === false) continue;
  reached.add(id);
  queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
}
for (const [x, z] of [
  [0, 0],
  [0, -4.5],
  [-9.65, 2],
  [9.65, 2],
  [-14, -2],
  [-14, 1.3],
  [14, -2],
  [11.1, 2.5],
  [14, 2.5],
  ...posts.filter((p) => p.kind === 'waiter').map((p) => [p.x - centre, p.z]),
])
  assert.ok(reached.has(Math.round(10 * x) + ',' + Math.round(10 * z)), 'unreachable from garden ' + [x, z]);
let last = floor;
for (let i = -460; i < 90; i++) {
  const y = free(centre + 11.13, i / 100);
  assert.ok(y !== false && y >= last && y - last < 0.01, 'stair continuity at ' + i);
  last = y;
}
assert.equal(last, floor + room.loft);
const group = await room.build({ checkpoint: async () => {} });
const contact = group.userData.contact;
let released = false;
contact.addEventListener('dispose', () => (released = true));
const visibility = (x, z) =>
  contact.image.data[Math.floor((z + 10) * 24) * contact.image.width + Math.floor((x + 16) * 24)];
assert.ok(visibility(0, 1.5) > 240, 'unobstructed entrance');
for (const t of tables) assert.ok(visibility(t.x, t.z) < 24, 'contact directly below pedestal');
room.update(group, 123, 1);
let instances = 0,
  triangles = 0,
  bytes = 0;
const [near, far] = group.children;
assert.ok(near.visible && !far.visible);
for (const mesh of near.children) {
  const { geometry: g, count } = mesh;
  assert.ok(mesh.isInstancedMesh);
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  if (g.index) assert.ok(g.index.array.every((v) => v < g.attributes.position.count));
  // Both perimeter fans must face out and fully cover the end discs.
  if (g.type === 'CylinderGeometry' && !g.groups.length) {
    const n = g.parameters.radialSegments,
      p = g.attributes.position,
      idx = g.index.array;
    assert.equal(idx.length, 12 * n - 12);
    for (const top of [true, false]) {
      let area = 0;
      const start = 6 * n + (top ? 0 : 3 * (n - 2));
      for (let j = start; j < start + 3 * (n - 2); j += 3) {
        const a = idx[j],
          b = idx[j + 1],
          c = idx[j + 2];
        const normal =
          (p.getZ(b) - p.getZ(a)) * (p.getX(c) - p.getX(a)) - (p.getX(b) - p.getX(a)) * (p.getZ(c) - p.getZ(a));
        assert.ok(top ? normal > 0 : normal < 0);
        area += Math.abs(normal) * 0.5;
      }
      const radius = top ? g.parameters.radiusTop : g.parameters.radiusBottom;
      assert.ok(Math.abs(area - n * 0.5 * radius ** 2 * Math.sin((2 * Math.PI) / n)) < 1e-5);
    }
  }
  instances += count;
  triangles += (count * (g.index?.count ?? g.attributes.position.count)) / 3;
  bytes += mesh.instanceMatrix.array.byteLength + mesh.instanceColor.array.byteLength + (g.index?.array.byteLength ?? 0);
  for (const a of Object.values(g.attributes)) bytes += a.array.byteLength;
}
console.log({
  seats: seats.length,
  tables: tables.length,
  area: reached.size / 100,
  batches: near.children.length,
  instances,
  triangles,
  bytes,
});
// Leave 420k for planting and 10k for cards, panels and labels.
assert.ok(triangles <= 270000);
room.update(group, 124, 0, centre, 3, 32);
assert.ok(!near.visible && far.visible);
const farTriangles = far.children.reduce((sum, m) => sum + (m.count * m.geometry.index.count) / 3, 0);
assert.ok(farTriangles < triangles * 0.25 && far.children.length <= 20);
console.log({ gardenBatches: far.children.length, gardenTriangles: farTriangles });
room.update(group, 125, 0, centre, 3, 180);
assert.ok(!near.visible && !far.visible);
room.update(group, 126, 0, centre, 3, 5);
assert.ok(near.visible && !far.visible);
room.dispose(group);
assert.equal(group.children.length, 0);
assert.ok(released);
await checkGuests(room);
