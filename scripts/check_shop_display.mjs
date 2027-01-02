// Count complete source instances intersecting the first 60 cm of the
// aperture. Includes supports and glass. A size estimate, not a draw list.
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { Matrix4 } from 'three';

const records = JSON.parse(readFileSync('src/geometry/interiors.json'));
const rows = [];
for (const { slug } of records) {
  const source = slug.startsWith('diglas-') ? 'diglas' : slug;
  const bundle = await build({
    entryPoints: ['interiors/' + source + '/room.ts'],
    platform: 'node',
    bundle: true,
    write: false,
    format: 'esm',
  });
  const { room } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
  const { things } = room();
  const { aperture: a } = JSON.parse(readFileSync('interiors/registry/' + slug + '.json'));
  let raw = 0,
    budget = 0,
    objects = 0;
  const types = new Map();
  for (const { geometry: g, places } of things) {
    g.computeBoundingBox();
    const triangles = (g.index?.count ?? g.attributes.position.count) / 3;
    for (const transform of places ?? [new Matrix4()]) {
      const { min, max } = g.boundingBox.clone().applyMatrix4(transform);
      if (min.x >= a.x1 || max.x <= a.x0 || min.y >= a.y1 || max.y <= a.y0 || min.z >= 0 || max.z < -0.6) continue;
      objects++;
      raw += triangles;
      // Flat cuboids, six-sided tubes and low-poly round sweets.
      const kind = g.type;
      budget += Math.min(triangles, /Box/.test(kind) ? 12 : /Cylinder/.test(kind) ? 24 : 48);
      types.set(kind, (types.get(kind) ?? 0) + triangles);
    }
  }
  rows.push({ slug, objects, raw, budget });
  if (slug === 'altmann') console.error(Object.fromEntries(types));
}
console.table(rows.sort((a, b) => b.raw - a.raw));
