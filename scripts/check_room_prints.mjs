// Find planar artwork large enough to read through a shop pane. Use its
// transformed size and depth, not the dimensions of its source PNG.
// BASISU=/path/to/basisu node scripts/check_room_prints.mjs --pack [slug ...]
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
// Test actual placed surfaces before culling, including distant and tiled
// boards. Packaging, photographs and wood grain use the same print helper.
// Closed inventory of prints that are not boards. A new filename must
// be classified, even on the back wall or too small for the sharp layer.
// Each regexp is anchored and permits only the existing numbered family.
const objects = {
  aida: /^(gift[0-3]|mat)$/,
  altmann: /^(frieze|label)$/,
  apple: /^(panel[0-2]|phone[0-5]|screen[0-5])$/,
  'cafe-am-dom': /^floor$/,
  'cafe-europe': /^syrup[0-3]$/,
  diglas: /^(paper|print[0-2])$/,
  dombuchhandlung: /^cover([0-9]|1[0-7])$/,
  'eis-greissler': /^(corner|karo|panel[0-2]|queue)$/,
  ellert: /^(east-veneer|house[0-2])$/,
  feldapotheke: /^([0-5]|avene|clock|glow|jar[0-4]|leaflet)$/,
  'graben-apotheke': /^pack[0-5]$/,
  'haas-haas': /^name([0-9]|1[01])$/,
  heindl: /^([0-7]|ribbon)$/,
  heiner: /^(box|gift)$/,
  'henri-willig': /^landscape$/,
  laederach: /^(amber|box|pack[0-4])$/,
  lindt: /^([0-7]|bar[0-3])$/,
  manner: /^([0-7]|copper|tile)$/,
  meinl: /^coffee[0-5]$/,
  pirker: /^(gift[0-6]|label|met|spice[0-3])$/,
  schoenbichler: /^[0-5]$/,
  trzesniewski: /^(box|portrait)$/,
  vomfass: /^([012567]|east-veneer)$/,
  'wein-co': /^(label[0-7]|vine[0-4])$/,
  witzky: /^(country|weave[01])$/,
  'world-of-souvenirs': /^(city[0-3]|gold[0-2]|goldframe|hat|widehat)$/,
  zanoni: /^(cup|gift[0-2])$/,
  zwilling: /^pack[0-3]$/,
};
const check = process.argv.includes('--check');
const rooms = JSON.parse(readFileSync('src/geometry/interiors.json'));
const pack = process.argv.includes('--pack');
const selected = process.argv.slice(2).filter((s) => !s.startsWith('--'));
const pages = [];
for (const { slug, signs } of rooms) {
  if (selected.length && !selected.includes(slug)) continue;
  const source = slug.startsWith('diglas-') ? 'diglas' : slug;
  if (source !== slug) continue;
  const bundle = await build({
    entryPoints: ['interiors/' + source + '/room.ts'],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'esm',
  });
  const { room } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
  const { things, aperture, boards: evidence = {} } = room(),
    boards = [];
  for (const { geometry: g, surface, places } of things) {
    if (!surface.map || g.type !== 'PlaneGeometry') continue;
    const id = surface.map.split('/').pop().slice(0, -4).replace(/-\d+$/, '');
    const source = evidence[id] ?? evidence[id.replace(/\d+$/, '')];
    if (!source && !objects[slug]?.test(id))
      throw new Error(slug + '/' + id + ' needs a photo URL in room.boards');
    const { width, height } = g.parameters;
    for (const { elements: m } of places ?? []) {
      const w = width * Math.hypot(m[0], m[1], m[2]),
        h = height * Math.hypot(m[4], m[5], m[6]);
      const z = -m[14],
        x = m[12],
        y = m[13];
      const d = Math.hypot(z + 0.5, y - 1.68, Math.max(0, aperture.x0 - x, x - aperture.x1));
      if (z > 3 || w < 0.15 || h < 0.07 || Math.max(w, h) / d < 0.095 || Math.abs(m[9]) > 0.95) continue;
      if (source?.sharp)
        boards.push({
          file: surface.map,
          painted: source.painted,
          center: [x - aperture.x0, y, z],
          right: [(m[0] * width) / w, (m[1] * width) / w, (-m[2] * width) / w, w],
          up: [(m[4] * height) / h, (m[5] * height) / h, (-m[6] * height) / h, h],
        });
      pages.push([slug, surface.map.split('/').pop(), ...[x, y, z, w, h].map((v) => +v.toFixed(3))]);
    }
  }
  for (const [name, info] of Object.entries(evidence)) {
    if (typeof info?.photo !== 'string' || !/^https:\/\/[^/]+\/\S+$/.test(info.photo))
      throw new Error(slug + '/' + name + ' needs a photo URL in room.boards');
  }
  // Old planes otherwise continue to print across empty space after a
  // backing is moved or removed, even if every remaining board has a photo.
  if (check) {
    const file = 'public/data/interiors/' + slug + '/detail/signs.gz';
    const present = existsSync(file);
    if (present !== Boolean(signs) || present !== Boolean(boards.length))
      throw new Error(slug + ' has inconsistent room boards, sign pack or registry');
    if (present) {
      const data = gunzipSync(readFileSync(file));
      for (let i = 0; i < 12; i++) {
        const plane = boards[i];
        const value = (j) => data.readFloatLE(4 * (24 * i + j));
        if (Boolean(value(7)) !== Boolean(plane)) throw new Error(slug + ' stale sign count');
        if (!plane) continue;
        const coords = [...plane.center, null, ...plane.right, ...plane.up];
        if (coords.some((v, j) => v !== null && Math.abs(v - value(j)) > 1e-5))
          throw new Error(slug + ' misplaced sign ' + plane.file);
      }
    }
  }
  if (pack && boards.length)
    execFileSync(process.env.PYTHON || 'python3', ['-I', 'scripts/room_signs.py', process.env.BASISU || 'basisu', slug], {
      input: JSON.stringify(boards),
      stdio: ['pipe', 'inherit', 'inherit'],
    });
}
if (!pack && !check) {
  console.log('room\tprint\tx\ty\tdepth\tw\th');
  for (const row of pages.sort((a, b) => a[4] - b[4])) console.log(row.join('\t'));
}
