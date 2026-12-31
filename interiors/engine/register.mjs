import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const base = 'public/data/interiors/';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const shops = read('public/data/shops.json').pois;
const buildings = read('public/data/innere-stadt.json').buildings;
const table = [];
// Keep the procedural frontage until the in-city views have been reviewed.
const pending = new Set(['diglas', 'cafe-europe', 'trzesniewski', 'zanoni', 'haas-haas']);
for (const dir of readdirSync(base).sort()) {
  if (pending.has(dir)) continue;
  const file = base + dir + '/room.json';
  if (!existsSync(file)) continue;
  const { shop, slug, size, aperture: a, top } = read(file);
  const p = shops.find((p) => p.b === shop.building && p.name === shop.name);
  if (!p || dir !== slug) throw Error('Cannot match ' + file);
  const ring = buildings.find((b) => b.id === shop.building).outer;
  // The source outlines use both winding orders. The approach vector and
  // the sample of pavement elevation must always point into the street.
  const area = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - z * u;
  }, 0);
  const [x0, z0] = ring[p.e],
    [x1, z1] = ring[slug === 'bucherer' ? 14 : (p.e + 1) % ring.length];
  const length = Math.hypot(x1 - x0, z1 - z0);
  const nx = (Math.sign(area) * (z1 - z0)) / length,
    nz = (Math.sign(area) * (x0 - x1)) / length;
  // Use the window centres of the hand-built fronts instead of the POI
  // at the corner. Palais Equitable spans vertices 11 to 14.
  const at = slug === 'vomfass' ? 1 - 6.1 / length : slug === 'bucherer' ? 1 - 2.75 / length : p.t;
  const recess = slug === 'bucherer' ? 0.42 : 0;
  const w = a.x1 - a.x0,
    h = a.y1 - a.y0;
  // The masonry covers the edges of a uniformly enlarged image. Diglas
  // spans a whole side of the building and needs a vertical crop as well.
  const physicalHeight = (top ?? a.y1) - a.y0;
  const scale = Math.max(physicalHeight / h, slug === 'diglas' ? 16.53 / w : 0);
  const projection = [w * scale, h * scale];
  const ratio = projection[0] / w / (projection[1] / h);
  if (!(ratio >= 0.9 && ratio <= 1.1)) throw Error('Distorted projection at ' + slug);
  const close = existsSync(base + dir + '/close/range.gz');
  if (close) {
    const eye = a.y0 + ((1.7 - a.y0) * h) / ((top ?? a.y1) - a.y0);
    // Legacy captures all used a fixed eye at 1.70 metres.
    const row = read(base + dir + '/close/room.json').closeEye ?? 1.7;
    const error = Math.abs(eye - row);
    console.log(slug, 'mapped', eye.toFixed(3), 'captured', row.toFixed(3), 'delta', error.toFixed(3), 'scale x/y', ratio.toFixed(3));
    if (!(error <= 0.1)) throw Error('Close camera row outside the 10 cm tolerance at ' + slug);
  }
  // The opening can be much narrower than the interior of the shop.
  const bounds = [(-size[0] / 2 - a.x0) / w, -a.y0 / h, (size[0] / 2 - a.x0) / w, (size[1] - a.y0) / h];
  table.push({
    ...shop,
    slug,
    close,
    nx,
    nz,
    x: x0 + (x1 - x0) * at - nx * recess,
    z: z0 + (z1 - z0) * at - nz * recess,
    w,
    h,
    sill: a.y0,
    top: top ?? a.y1,
    projection,
    d: size[2],
    bounds,
  });
}
writeFileSync('src/geometry/interiors.json', JSON.stringify(table, null, 2) + '\n');
