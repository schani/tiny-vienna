import { openSync, writeSync, writeFileSync, closeSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Matrix4 } from 'three';
import type { Interior } from '../types';
import { room } from 'shop-model';
import { emitters } from './emitters';

const r: Interior = process.env.REAR_ONLY ? room('rear') : room();
const dir = process.argv[2];
writeFileSync(dir + '/emitters.bin', emitters(r));
const { lamps, size, shop, side } = r;
// Painted lettering uses the signed-distance ink only. Leave the plaster
// and its lighting intact instead of tracing a second, pale rectangle.
const things = r.things.filter(({ surface }) => {
  const name = surface.map?.split('/').pop()?.replace(/\.png$/, '');
  return !name || !r.boards?.[name]?.painted;
});
if (process.env.REAR_ONLY && !things.some(t => t.surface.indirectOnly)) throw Error('Missing display partition');
const slug = process.argv[3] ?? r.slug;
const a = { ...r.aperture };
// A capture can cover just part of a wide frontage. Preserve the complete
// daylight aperture in every set so light transport agrees between windows.
const pairs: Record<string, [number, number]> = {
  diglas: [1.49, 5.32],
  'diglas-centre': [5.81, 11.44],
  'diglas-right': [11.48, 15.28],
};
const bay = pairs[slug];
if (bay) {
  const metre = (a.x1 - a.x0) / 16.53;
  a.x1 = a.x0 + metre * bay[1];
  a.x0 += metre * bay[0];
}
// Several hand-built masonry fronts are taller than the modelled aperture.
// Put the pinholes at the corresponding height of a 1.70 m pedestrian.
const tops: Record<string, number> = { vomfass: 3.6, diglas: 3.3, bucherer: 4.3, trzesniewski: 4.15 };
const top = tops[r.slug];
const closeEye = a.y0 + ((1.7 - a.y0) * (a.y1 - a.y0)) / ((top ?? a.y1) - a.y0);
writeFileSync(dir + '/room.json', JSON.stringify({ size, aperture: a, slug, shop, side, top, closeEye, bay }));
// These printed tags are wider than their lettering is tall. Preserve the
// plane transforms so the shader can draw their ink at screen resolution.
if (slug === 'aida') {
  const cards = [];
  for (const { surface, geometry, places } of things) {
    if (!surface.map?.includes('/tag')) continue;
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox!;
    for (const { elements: m } of places ?? []) {
      cards.push({
        name: surface.map, w: max.x - min.x, h: max.y - min.y,
        center: [m[12] - a.x0, m[13], -m[14]],
        right: [m[0], m[1], -m[2]], up: [m[4], m[5], -m[6]],
      });
    }
  }
  if (cards.length > 24) throw Error('Price tag table overflow');
  writeFileSync(dir + '/cards.json', JSON.stringify(cards));
}
const fd = openSync(dir + '/scene', 'w');
function emit(...n: number[]) {
  if (!n.every(Number.isFinite)) throw Error('Invalid number in scene ' + n);
  writeSync(fd, new Float32Array(n));
}
const maps = [...new Set(things.map((t) => t.surface.map).filter(Boolean))];
emit(...size, a.x0, a.x1, a.y0, a.y1, closeEye, r.aperture.x0, r.aperture.x1, lamps.length, maps.length);
for (const l of lamps)
  emit(
    ['ball', 'disc', 'strip', 'daySpot'].indexOf(l.kind),
    ...l.at,
    l.r,
    ...(l.to ?? [0, -1, 0]),
    Math.cos(((l.beam ?? 60) * Math.PI) / 180),
    ...l.color,
    l.lm,
  );
for (const map of maps) {
  const data = execFileSync(
    'magick',
    [map!, '-background', 'white', '-alpha', 'remove', '-resize', '2048x2048>', '-depth', '8', 'ppm:-'],
    { maxBuffer: 16 << 20 },
  );
  const header = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(data.subarray(0, 128).toString())!;
  emit(+header[1], +header[2]);
  writeSync(fd, data.subarray(header[0].length));
}
let triangles = 0;
for (const { geometry: g, surface: s, places } of things) {
  const a = g.clone();
  if (!a.attributes.normal) a.computeVertexNormals();
  const n = a.attributes.position.count;
  if (!n) continue;
  const index = a.index ? new Uint32Array(a.index.array) : Uint32Array.from({ length: n }, (_, i) => i);
  if (index.length % 3) throw Error('Expected triangles');
  const matrices = places ?? [new Matrix4()];
  if (!matrices.length) continue;
  emit(
    n,
    index.length / 3,
    matrices.length,
    ...s.color,
    s.roughness,
    s.metal ?? 0,
    s.indirectOnly ? -1 : s.clear ?? 0,
    s.ior ?? 1.5,
    ...(s.glow ?? [0, 0, 0]),
    maps.indexOf(s.map),
  );
  const v = new Float32Array(n * 11);
  const { position: p, normal: m, uv, color: c } = a.attributes;
  for (let i = 0; i < n; i++)
    v.set(
      [
        p.getX(i),
        p.getY(i),
        p.getZ(i),
        m.getX(i),
        m.getY(i),
        m.getZ(i),
        uv?.getX(i) ?? 0,
        uv?.getY(i) ?? 0,
        c?.getX(i) ?? 1,
        c?.getY(i) ?? 1,
        c?.getZ(i) ?? 1,
      ],
      11 * i,
    );
  writeSync(fd, v);
  writeSync(fd, index);
  for (const mat of matrices) emit(...mat.elements);
  triangles += (index.length * matrices.length) / 3;
}
emit(0);
closeSync(fd);
writeFileSync(dir + '/triangles', String(triangles));
console.log(slug, triangles, 'triangles', lamps.length, 'lamps');
