/** Coarser versions of one shape for scripts/bake_dogs.py: node coarser.mjs in out. In: corners, triangles, wanted triangles x3, places, places on the picture, triangles. */
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptSimplifier as M } from 'meshoptimizer';
await M.ready;
const b = readFileSync(process.argv[2]), a = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
const [n, t, ...want] = new Uint32Array(a, 0, 5);
const at = new Float32Array(a, 20, n * 3), uv = new Float32Array(a, 20 + n * 12, n * 2), index = new Uint32Array(a, 20 + n * 20, t * 3);
const out = [];
for (const w of want) {
  let best = index;
  for (const [flags, weight] of [[[], 0.35], [['Permissive'], 0.2], [['Permissive', 'Prune'], 0.05]]) {
    const [r] = M.simplifyWithAttributes(index, at, 3, uv, 2, [weight, weight], null, Math.min(index.length, w * 3), 0.2, flags);
    if (r.length < best.length) best = r;
    if (best.length <= w * 3.4) break;
  }
  out.push(Uint32Array.of(best.length / 3), best);
}
writeFileSync(process.argv[3], Buffer.concat(out.map((x) => Buffer.from(x.buffer, x.byteOffset, x.byteLength))));
