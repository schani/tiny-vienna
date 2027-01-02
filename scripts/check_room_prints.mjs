// Find planar artwork large enough to read through a shop pane. Use its
// transformed size and depth, not the dimensions of its source PNG.
// BASISU=/path/to/basisu node scripts/check_room_prints.mjs --pack [slug ...]
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
// --pack rebuilds the selected menus from the same paintings and transforms
// that are inputs to the tracer. Keep imagery and decorative packaging out.
const signs = {
  'eis-greissler': /^(karte|tafel|wort)$/,
  'cafe-europe': /^(food|coffee|panel[0-3]|cast|sign)$/,
  'cafe-am-dom': /^list$/,
  'haas-haas': /^(menu|mark)$/,
  meinl: /^menu$/,
  heindl: /^menu-/,
  heiner: /^price$/,
  manner: /^offer$/,
  pirker: /^(board|chalk)$/,
  zanoni: /^(price|vegan|coffee|ice|mark|card[0-9]+)$/,
  altmann: /^sign$/,
  ellert: /^name$/,
  bucherer: /^(sign|card)$/,
  schoenbichler: /^sign$/,
  vomfass: /^sign$/,
  'henri-willig': /^(name|sign)$/,
  'graben-apotheke': /^sign-/,
};
const rooms = JSON.parse(readFileSync('src/geometry/interiors.json'));
const pack = process.argv.includes('--pack');
const selected = process.argv.slice(2).filter((s) => s !== '--pack');
const pages = [];
for (const { slug } of rooms) {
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
  const { things, aperture } = room(),
    boards = [];
  for (const { geometry: g, surface, places } of things) {
    if (!surface.map || g.type !== 'PlaneGeometry') continue;
    const { width, height } = g.parameters;
    for (const { elements: m } of places ?? []) {
      const w = width * Math.hypot(m[0], m[1], m[2]),
        h = height * Math.hypot(m[4], m[5], m[6]);
      const z = -m[14],
        x = m[12],
        y = m[13];
      const d = Math.hypot(z + 0.5, y - 1.68, Math.max(0, aperture.x0 - x, x - aperture.x1));
      if (z > 3 || w < 0.15 || h < 0.07 || Math.max(w, h) / d < 0.095 || Math.abs(m[9]) > 0.95) continue;
      const id = surface.map.split('/').pop().slice(0, -4);
      if (signs[slug]?.test(id))
        boards.push({
          file: surface.map,
          center: [x - aperture.x0, y, z],
          right: [(m[0] * width) / w, (m[1] * width) / w, (-m[2] * width) / w, w],
          up: [(m[4] * height) / h, (m[5] * height) / h, (-m[6] * height) / h, h],
        });
      pages.push([slug, surface.map.split('/').pop(), ...[x, y, z, w, h].map((v) => +v.toFixed(3))]);
    }
  }
  if (pack && boards.length)
    execFileSync(process.env.PYTHON || 'python3', ['-I', 'scripts/room_signs.py', process.env.BASISU || 'basisu', slug], {
      input: JSON.stringify(boards),
      stdio: ['pipe', 'inherit', 'inherit'],
    });
}
if (!pack) {
  console.log('room\tprint\tx\ty\tdepth\tw\th');
  for (const row of pages.sort((a, b) => a[4] - b[4])) console.log(row.join('\t'));
}
