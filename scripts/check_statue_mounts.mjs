// Check wall-mounted works against their building footprint. At the Equitable
// corners the base and the canopy need separate anchors. Elsewhere a street
// canopy or a projecting cornice can also be the support. List for inspection.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';

await MeshoptDecoder.ready;
const read = name => readFileSync(new URL('../public/data/' + name, import.meta.url));
const buildings = new Map(JSON.parse(read('innere-stadt.json')).buildings.map(b => [b.id, b.outer]));
let tested = 0, review = 0, failed = 0;
for (const work of JSON.parse(read('statues.json'))) {
  const wall = buildings.get(work.wall);
  if (!work.fixed || !wall) continue;
  const lod = work.lods[0];
  const points = new Int16Array(statueBytes(read('statues/' + work.id + '.bin'), lod), 0, lod.n * 4);
  for (const at of [work, ...(work.also ?? [])]) {
    const a = (at.facing ?? work.facing ?? 0) * Math.PI / 180, sin = Math.sin(a), cos = Math.cos(a);
    const scale = at.scale ?? work.scale ?? 1;
    // Project the actual wall segments into the local sculpture frame.
    const corners = wall.map(([x, z]) => [
      ((at.x - x) * cos + (at.z - z) * sin) / scale,
      ((x - at.x) * sin - (z - at.z) * cos) / scale,
    ]);
    const edges = corners.map(([x, z], i) => {
      const [u, v] = corners[(i + 1) % corners.length];
      return { x, z, dx: u - x, dz: v - z, len: Math.hypot(x - u, z - v) };
    }).filter(e => e.len > 0 && Math.max(e.x, e.x + e.dx) >= lod.lo[0] && Math.min(e.x, e.x + e.dx) <= lod.hi[0]);
    const pair = /^equitable-eck/.test(work.id);
    const anchored = pair ? [false, false] : [false];
    for (let i = 0; i < points.length && !anchored.every(Boolean); i += 4) {
      const y = lod.c[1] + lod.s * points[i + 1];
      if (pair && y > 0.18 && y < 4.44) continue;
      const band = pair && y > 0.18 ? 1 : 0;
      if (anchored[band]) continue;
      const x = lod.c[0] + lod.s * points[i], z = lod.c[2] + lod.s * points[i + 2];
      anchored[band] = edges.some(e => {
        const t = (x - e.x) / e.dx;
        return t >= 0 && t <= 1 && e.z + t * e.dz >= z - 0.01 && e.z + t * e.dz <= lod.hi[2];
      });
    }
    tested++;
    if (!anchored.every(Boolean)) {
      if (pair) failed++;
      review++;
      console.log(work.id, at.x, at.z, pair ? anchored : 'review projecting support');
    }
  }
}
console.log(tested, 'wall placements,', review, 'for review,', failed, 'unattached corner fixtures');
if (!tested || failed) process.exitCode = 1;
