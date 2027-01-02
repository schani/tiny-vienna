import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const base = 'public/data/interiors/';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const shops = read('public/data/shops.json').pois;
const buildings = read('public/data/innere-stadt.json').buildings;
// Bay assignment in shopfronts.ts can move an opening several metres
// along its wall from the address pin. Offsets are measured from the pin
// to the centre of the glazed unit, positive to the pedestrian's right.
// In particular Graben-Apotheke and Läderach share the same wall.
const along = {
  'aida': 1.571,
  'altmann': -1.272,
  'apple': 4.208,
  'cafe-am-dom': -1.583,
  'cafe-europe': 0.457,
  'dombuchhandlung': 0.98,
  'ellert': 4.285,
  'graben-apotheke': 1.936,
  'heindl': -0.443,
  'laederach': 4.04,
  'lindt': 1.156,
  'meinl': -2.379,
  'schoenbichler': -1.043,
  'world-of-souvenirs': 5.388,
  'zanoni': -2.517,
  'zwilling': 1.96,
};
// Custom elevations use a single straight line across one or more OSM
// edges. Position each capture from the same endpoints as its builder.
// [first vertex, last vertex, centre measured from first, depth of reveal]
const fronts = {
  'eis-greissler': [0, 4, 25.45, -0.05],
  pirker: [17, 18, null, 0.35],
  heiner: [21, 19, 18.19, 0.16],
};
// Match contextRecords in src/geometry/context.ts for outer blocks.
const context = read('public/data/roads-detail.json').context;
function outline(id) {
  if (!id.startsWith('context-')) return buildings.find((b) => b.id === id).outer;
  const rec = context[Number(id.slice(8))];
  return Array.from({ length: (rec.length - 2) / 2 }, (_, k) => [rec[2 + k * 2], rec[3 + k * 2]]);
}
const table = [];
for (const dir of readdirSync(base).sort()) {
  const file = 'interiors/registry/' + dir + '.json';
  if (!existsSync(file)) continue;
  const { shop, slug, size, aperture: a, top, bay, closeEye, lateral } = read(file);
  if (slug === "diglas" && !bay) continue;
  const p = shops.find((p) => p.b === shop.building && p.name === shop.name);
  if (!p || dir !== slug) throw Error('Cannot match ' + file);
  const ring = outline(shop.building);
  // The source outlines use both winding orders. The approach vector and
  // the sample of pavement elevation must always point into the street.
  const area = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - z * u;
  }, 0);
  const front = fronts[slug];
  const [x0, z0] = ring[front ? front[0] : p.e],
    [x1, z1] = ring[front ? front[1] : slug === 'bucherer' ? 14 : (p.e + 1) % ring.length];
  const length = Math.hypot(x1 - x0, z1 - z0);
  const sign = front ? -1 : Math.sign(area);
  const nx = (sign * (z1 - z0)) / length,
    nz = (sign * (x0 - x1)) / length;
  // Use the window centres of the hand-built fronts instead of the POI
  // at the corner. Palais Equitable spans vertices 11 to 14.
  const at = front ? (front[2] === null ? 3.5 / 6 : front[2] / length) : bay ? 1 - (bay[0] + bay[1]) / (2 * length) : slug === 'vomfass' ? 1 - 6.1 / length : slug === 'bucherer' ? 1 - 2.75 / length : p.t;
  const recess = front ? front[3] : bay ? 0.16 : slug === 'bucherer' ? 0.42 : 0;
  const w = a.x1 - a.x0,
    h = a.y1 - a.y0;
  // The masonry covers the edges of a uniformly enlarged image. Diglas
  // spans a whole side of the building and needs a vertical crop as well.
  const physicalHeight = (top ?? a.y1) - a.y0;
  const scale = Math.max(physicalHeight / h, bay ? (bay[1] - bay[0]) / w : slug === 'diglas' ? 16.53 / w : 0);
  const projection = [w * scale, h * scale];
  const ratio = projection[0] / w / (projection[1] / h);
  if (!(ratio >= 0.9 && ratio <= 1.1)) throw Error('Distorted projection at ' + slug);
  const baseWebp = existsSync(base + dir + '/range.webp');
  const fineWebp = existsSync(base + dir + '/detail/range0.webp');
  const fine = fineWebp || existsSync(base + dir + '/detail/range.gz');
  const cards = fine && existsSync(base + dir + '/detail/cards.gz');
  const display = existsSync(base + dir + '/display/goods.gz');
  if (display && fine) throw Error('Two near representations for ' + slug);
  const close = display || fine || existsSync(base + dir + '/close/range.webp') || existsSync(base + dir + '/close/range.gz');
  const depthWebp = baseWebp && (!fine || fineWebp);
  if (close) {
    const eye = a.y0 + ((1.7 - a.y0) * h) / ((top ?? a.y1) - a.y0);
    // Legacy captures all used a fixed eye at 1.70 metres.
    const row = closeEye ?? 1.7;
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
    fine,
    ...(lateral ? { lateral } : {}),
    ...(display ? {display: true} : {}),
    cards,
    ...(depthWebp ? { depthWebp: true } : {}),
    ...(existsSync(base + dir + '/detail/signs.gz') ? { signs: true } : {}),
    nx,
    nz,
    x: x0 + (x1 - x0) * at - nx * recess + nz * (along[slug] ?? 0),
    z: z0 + (z1 - z0) * at - nz * recess - nx * (along[slug] ?? 0),
    w,
    h,
    sill: a.y0,
    top: top ?? a.y1,
    projection,
    bay: bay ?? [],
    d: size[2],
    bounds,
  });
}
writeFileSync('src/geometry/interiors.json', JSON.stringify(table, null, 2) + '\n');
