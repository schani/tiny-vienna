import { build } from 'esbuild';
import assert from 'node:assert/strict';
// Count the full set of submitted glasshouse meshes, before view frustum
// rejection, at each known camera. Catch a budget overrun even when an
// occluding wall or the chosen view direction conceals it.
const script = await build({
  entryPoints: ['src/geometry/palmenhaus/plants/index.ts'],
  write: false,
  bundle: true,
  format: 'esm',
  platform: 'node',
});
const {
  build: grow,
  update,
  dispose,
} = await import('data:text/javascript;base64,' + Buffer.from(script.outputFiles[0].contents).toString('base64'));
const g = await grow({ checkpoint: async () => {} });
function count(x, y, z, inside = true) {
  update(g, 5, 0, x, y, z, inside);
  let triangles = 0,
    draws = 0,
    instances = 0;
  g.traverseVisible((m) => {
    if (!m.isMesh) return;
    triangles += (m.geometry.index.count / 3) * m.count;
    instances += m.count;
    draws++;
  });
  return { triangles, draws, instances };
}
for (const [name, x, y, z] of [
  ['outside', -53, 2, 4],
  ['outside40', -53, 2, 45.09],
  ['outside120', -53, 2, 125.1],
  ['2 bridge', -51.04, 2.47, -6.08],
  ['3 nursery', -42.3, 2.54, -6.8],
  ['4 banana', -38.15, 2.54, -0.06],
  ['5 glass', -59, 2.54, 0.13],
  ['6 crossing', -50, 5.52, -5.92],
  ['7 overview', -53, 5.6, -3.85],
  ['lounge', -26.86, 2.47, 1.41],
  ['arcade', -23.55, 2.58, 1.73],
  ['dining', -14.79, 2.42, 1.97],
  ['entrance', -12.65, 5.59, 0.73],
  ['counter', -10.9, 2.45, -3.67],
  ['mezzanine', -3.08, 7.91, -0.96],
]) {
  const result = count(x, y, z, !name.startsWith('outside'));
  console.log(name, result);
  assert(result.triangles <= ({ outside: 60000, outside40: 15000, outside120: 0 }[name] ?? 600000));
}
let peak = 0,
  site = [];
for (let x = -69; x <= -2; x++)
  for (let z = -9; z <= 4; z++) {
    const { triangles } = count(x, 2.5, z);
    if (triangles > peak) {
      peak = triangles;
      site = [x, z];
    }
  }
console.log('peak', peak, site);
dispose(g);
assert.equal(g.children.length, 0);
assert(peak <= 600000);
