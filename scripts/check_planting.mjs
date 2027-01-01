// node scripts/check_planting.mjs — guard the foot views of planters and water gardens.
import { buildSync, stop } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Group, Vector3 } from 'three';
import { mockCanvas } from './walk_models.mjs';

mockCanvas();
const require = createRequire(import.meta.url);
const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
  export { bush, boxwood } from './src/geometry/trees';
  export { pelargonium, plantTerrace } from './src/geometry/scenes/pelargoniums';
`,
  },
  platform: 'node',
  bundle: true,
  format: 'cjs',
  define: { 'import.meta.url': JSON.stringify(import.meta.url) },
  external: ['three'],
  write: false,
});
stop();
const mod = { exports: {} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, mod, mod.exports);
const { bush, boxwood, pelargonium, plantTerrace } = mod.exports;

// Inventory of all users, including generators of street and landmark parcels.
// Keep rooftop plants and the Mozart clef distinct from pedestrian shrubs.
const sites = new Set([
  'flowerbeds.ts',
  'greens.ts',
  'ground.ts',
  'roofDeck.ts',
  'streetscape.ts',
  'scenes/elisabeth.ts',
  'scenes/roses.ts',
  'landmarks/water/shrubs.ts',
  'landmarks/donaukanal.ts',
  'landmarks/ruprechtskirche/ivy.ts',
  'landmarks/stadtpark-teich.ts',
  'landmarks/wienfluss.ts',
]);
for (const name of readdirSync('src/geometry', { recursive: true })) {
  if (!name.endsWith('.ts')) continue;
  const code = readFileSync('src/geometry/' + name, 'utf8');
  if (/^import .*\b(bush|shrubs)\b.*(trees|water\/shrubs)'/m.test(code)) assert.ok(sites.has(name), 'check the reach and twig sizes of ' + name);
}
const samples = [
  ['landmark', bush('small', '#ffffff', 31, 150, 0.42), 0.62],
  ['bank', bush('ovate', '#7d9155', 47, 170, 0.44), 1.06],
  ['planter', bush('fan', '#57714a', 33, 70, 0.6, '#c9567a'), 0.56],
  ['pots', bush('ovate', '#57714a', 41, 260, 0.34), 0.58],
  ['bed', bush('ovate', '#57714a', 71, 64, 0.42), 0.45],
  ['clipped', boxwood(340), 0.4],
];
for (const [name, g, r] of samples) {
  const { position: p, uv } = g.attributes;
  const pt = (i) => new Vector3().fromBufferAttribute(p, i);
  const tips = new Set(),
    ends = [],
    key = (v) =>
      v
        .toArray()
        .map((x) => x.toFixed(5))
        .join(',');
  let greatest = 0;
  for (let i = 0; i < p.count; i += 6) {
    if (uv.getX(i) === uv.getX(i + 1)) {
      tips.add(key(pt(i + 2)));
      continue;
    }
    greatest = Math.max(greatest, pt(i).distanceTo(pt(i + 1)) * r);
    ends.push(key(pt(i).lerp(pt(i + 2), 0.5)));
  }
  // No leaf spans more than one third of the photographed tuft.
  assert.ok(greatest / 3 < 0.11, name + ' stretched leaf');
  assert.ok(ends.length && tips.size >= ends.length, name + ' stem count');
  for (const v of ends)
    if (!tips.has(v)) {
      const target = new Vector3(...v.split(',').map(Number));
      assert.ok(
        [...tips].some((t) => target.distanceTo(new Vector3(...t.split(',').map(Number))) < 0.00003),
        name + ' detached shoot'
      );
    }
  console.log(name, ends.length, 'attached shoots, max tuft cm', Math.round(greatest * 100));
}
const g = pelargonium(true);
g.computeBoundingBox();
assert.ok(g.boundingBox.min.y < 0 && g.boundingBox.max.y < 0.32);
const bowl = JSON.parse(readFileSync('public/data/statues.json', 'utf8')).find((r) => r.id === 'elisabeth-blumenschale');
const group = new Group(),
  set = plantTerrace(group, [bowl, ...bowl.also.map((a) => ({ ...bowl, ...a }))]);
assert.equal(group.children[0].count, 6 * 7 + 4 * 11 + 4 * 60);
set('winter');
assert.equal(group.children[0].visible, false);
set('summer');
assert.equal(group.children[0].visible, true);
process.exit(0); // The frame scheduler keeps a MessageChannel open.
