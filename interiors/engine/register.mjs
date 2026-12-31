import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const base = 'public/data/interiors/';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const shops = read('public/data/shops.json').pois;
const buildings = read('public/data/innere-stadt.json').buildings;
const table = [];
for (const dir of readdirSync(base).sort()) {
  const file = base + dir + '/room.json';
  if (!existsSync(file)) continue;
  const { shop, slug, size, aperture: a, top } = read(file);
  const p = shops.find((p) => p.b === shop.building && p.name === shop.name);
  if (!p || dir !== slug) throw Error('Cannot match ' + file);
  const ring = buildings.find((b) => b.id === shop.building).outer;
  const [x0, z0] = ring[p.e],
    [x1, z1] = ring[(p.e + 1) % ring.length];
  const length = Math.hypot(x1 - x0, z1 - z0);
  // The second opening in the hand-built front at Brandstätte 5.
  const at = slug === 'vomfass' ? 1 - 6.1 / length : p.t;
  const point = ring[p.e].map((x, i) => x + (ring[(p.e + 1) % ring.length][i] - x) * at);
  const w = a.x1 - a.x0,
    h = a.y1 - a.y0;
  const close = existsSync(base + dir + '/close/range.gz');
  if (close) {
    const eye = a.y0 + ((1.7 - a.y0) * h) / ((top ?? a.y1) - a.y0);
    // Legacy captures all used a fixed eye at 1.70 metres.
    const row = read(base + dir + '/close/room.json').closeEye ?? 1.7;
    const error = Math.abs(eye - row);
    console.log(slug, 'mapped', eye.toFixed(3), 'captured', row.toFixed(3), 'delta', error.toFixed(3));
    if (!(error <= 0.1)) throw Error('Close camera row outside the 10 cm tolerance at ' + slug);
  }
  // The opening can be much narrower than the interior of the shop.
  const bounds = [(-size[0] / 2 - a.x0) / w, -a.y0 / h, (size[0] / 2 - a.x0) / w, (size[1] - a.y0) / h];
  table.push({
    ...shop,
    slug,
    close,
    nx: (z1 - z0) / length,
    nz: (x0 - x1) / length,
    x: point[0],
    z: point[1],
    w,
    h,
    sill: a.y0,
    top: top ?? a.y1,
    d: size[2],
    bounds,
  });
}
writeFileSync('src/geometry/interiors.json', JSON.stringify(table, null, 2) + '\n');
