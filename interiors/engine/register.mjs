import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const base = 'public/data/interiors/';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const shops = read('public/data/shops.json').pois;
const buildings = read('public/data/innere-stadt.json').buildings;
const table = [];
for (const dir of readdirSync(base).sort()) {
  const file = base + dir + '/room.json';
  if (!existsSync(file)) continue;
  const { shop, slug, size, aperture: a } = read(file);
  const p = shops.find((p) => p.b === shop.building && p.name === shop.name);
  if (!p || dir !== slug) throw Error('Cannot match ' + file);
  const ring = buildings.find((b) => b.id === shop.building).outer;
  const point = ring[p.e].map((x, i) => x + (ring[(p.e + 1) % ring.length][i] - x) * p.t);
  table.push({ ...shop, slug, x: point[0], z: point[1], w: a.x1 - a.x0, h: a.y1 - a.y0, sill: a.y0, d: size[2] });
}
writeFileSync('src/geometry/interiors.json', JSON.stringify(table, null, 2) + '\n');
