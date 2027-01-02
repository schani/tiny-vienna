// A long fountain, a relief and a seated figure can have the same bounding
// radius but entirely different footprints. Intersect the packed close mesh
// with the slab between a walker's shins and head. Store the convex outline
// in statue coordinates so that placing or turning a statue turns its base.
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';

const statues = JSON.parse(readFileSync('public/data/statues.json'));
await MeshoptDecoder.ready;
const plans = {};
function hull(points) {
  const sorted = [...points.values()].sort(([a, b], [x, z]) => a - x || b - z);
  function half(list) {
    const path = [];
    for (const p of list) {
      while (path.length >= 2) {
        const [x, z] = path.at(-2),
          [u, v] = path.at(-1);
        if ((u - x) * (p[1] - z) > (v - z) * (p[0] - x)) break;
        path.pop();
      }
      path.push(p);
    }
    path.pop();
    return path;
  }
  return [...half(sorted), ...half(sorted.reverse())];
}
for (const { id, lods, scale = 1, y = 0.2 } of statues) {
  const lod = lods[0];
  const low = (0.55 - y) / scale,
    high = (2.05 - y) / scale;
  if (!lod.i || lod.lo[1] > high || lod.hi[1] < low) continue;
  const data = statueBytes(readFileSync('public/data/statues/' + id + '.bin'), lod);
  const pos = new Int16Array(data, 0, lod.n * 4);
  const idx = new (lod.wide ? Uint32Array : Uint16Array)(data, lod.n * 16, lod.i);
  const points = new Map();
  const put = (x, z) => {
    x = Math.round(x * 100);
    z = Math.round(z * 100);
    points.set(x * 100000 + z, [x / 100, z / 100]);
  };
  for (let i = 0; i < idx.length; i++) {
    const a = 4 * idx[i],
      b = 4 * idx[i % 3 === 2 ? i - 2 : i + 1];
    const ya = pos[a + 1] * lod.s + lod.c[1],
      yb = pos[b + 1] * lod.s + lod.c[1];
    if (Math.max(ya, yb) < low || Math.min(ya, yb) > high) continue;
    const x = pos[a] * lod.s + lod.c[0],
      z = pos[a + 2] * lod.s + lod.c[2];
    if (ya >= low && ya <= high) put(x, z);
    for (const y of [low, high]) {
      if (ya > y === yb > y) continue;
      const t = ((y - ya) / (yb - ya)) * lod.s;
      put(x + (pos[b] - pos[a]) * t, z + (pos[b + 2] - pos[a + 2]) * t);
    }
  }
  const ring = hull(points);
  if (ring.length >= 3) plans[id] = ring;
}
const file = 'src/geometry/life/statueFeet.json';
const json = JSON.stringify(plans) + '\n';
if (process.argv.includes('--check')) {
  if (json !== readFileSync(file, 'utf8')) throw Error('Rebuild ' + file);
} else writeFileSync(file, json);
console.log(Object.keys(plans).length, 'statue profiles from', statues.length, 'records');
