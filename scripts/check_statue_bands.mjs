// node scripts/check_statue_bands.mjs
// A shallow bevel at the foot of a tall flat pier catches light and breaks
// the rain streaks. Screen the shipped geometry for horizontal joins like
// the 11 cm strip under the Grillparzer piers. Inspect hits against photos.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';

await MeshoptDecoder.ready;
const read = path => readFileSync(new URL('../public/data/' + path, import.meta.url));
const records = JSON.parse(read('statues.json'));
let hits = 0;
for (const { id, lods: [lod] } of records) {
  const mesh = statueBytes(read('statues/' + id + '.bin'), lod);
  const { n, i, s } = lod;
  const pos = new Int16Array(mesh, 0, n * 4);
  const normal = new Int8Array(mesh, n * 8, n * 4);
  const color = new Uint8Array(mesh, n * 12, n * 4);
  const index = new (lod.wide ? Uint32Array : Uint16Array)(mesh, n * 16, i);
  const piers = new Map(), bevels = [];
  for (let j = 0; j < i; j += 3) {
    let a = index[j] * 4, b = index[j + 1] * 4, c = index[j + 2] * 4;
    const up = normal[a + 1] / 127;
    // Pale masonry with a constant inclination across the face.
    if (color[a] < 124 || Math.abs(color[a + 2] - color[a]) > 58 || up < -0.015 || up > 0.32) continue;
    if (normal[a + 1] !== normal[b + 1] || normal[a + 1] !== normal[c + 1]) continue;
    if (pos[a + 1] !== pos[b + 1]) {
      if (pos[b + 1] === pos[c + 1]) [a, b, c] = [b, c, a];
      else if (pos[c + 1] === pos[a + 1]) [a, b, c] = [c, a, b];
      else continue;
    }
    const y = pos[a + 1], h = (pos[c + 1] - y) * s;
    if (Math.hypot(pos[a] - pos[b], pos[a + 2] - pos[b + 2]) * s < 0.09) continue;
    const x = (pos[a] + pos[b]) * s / 2, z = (pos[a + 2] + pos[b + 2]) * s / 2;
    if (h > 0.5 && up < 0.015) {
      if (!piers.has(y)) piers.set(y, []);
      piers.get(y).push({ x, z, a });
    }
    if (h < -0.055 && h > -0.22 && up > 0.09) bevels.push({ x, z, y, a });
  }
  for (const { x, z, y, a } of bevels) {
    // Coincident edge centres to within 12 mm, same stone and facing.
    const match = piers.get(y)?.some(({ x: u, z: v, a: b }) =>
      Math.hypot(x - u, z - v) <= 0.012 && Math.abs(color[a] - color[b]) <= 14 &&
      Math.abs(normal[a] - normal[b]) <= 10 && Math.abs(normal[a + 2] - normal[b + 2]) <= 10);
    if (match) {
      console.log(id, [lod.c[0] + x, lod.c[1] + s * y, lod.c[2] + z].map(v => v.toFixed(3)).join(', '));
      hits++;
    }
  }
}
console.log(records.length, 'near meshes,', hits, 'suspicious pier edges');
if (hits) process.exitCode = 1;
