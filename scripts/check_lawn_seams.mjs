// node scripts/check_lawn_seams.mjs [--list]
// Use real mesh colours: a survey boundary inside a lawn is invisible.
// Turf texture and wear are evaluated continuously in world coordinates.
import { buildSync, stop } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mockCanvas } from './walk_models.mjs';

mockCanvas();
const bundle = buildSync({
  stdin: { contents: `
    export { buildStreets } from './src/geometry/streets';
    export { colourLawn, lawnTone } from './src/geometry/lawnColour';
  `, resolveDir: process.cwd() },
  platform: 'node', bundle: true,
  format: 'cjs', define: { 'import.meta.url': JSON.stringify(import.meta.url) },
  external: ['three'], write: false,
});
stop();
const mod = { exports: {} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(createRequire(import.meta.url), mod, mod.exports);
const detail = JSON.parse(readFileSync('public/data/roads-detail.json'));
const points = new Map();
const key = (x, z) => Math.round(100 * x) + ',' + Math.round(100 * z);
detail.surfaces = detail.surfaces.filter(([, m, , , ...rings], id) => {
  if (m !== 'WI') return false;
  for (const ring of rings) for (let j = 0; j < ring.length; j += 2) {
    const k = key(ring[j], ring[j + 1]);
    if (!points.has(k)) points.set(k, new Set());
    points.get(k).add(id);
  }
  return true;
});
for (const k of Object.keys(detail)) if (k !== 'surfaces' && Array.isArray(detail[k])) detail[k] = [];
detail.features = {};
const streets = await mod.exports.buildStreets(detail, { roads: [], trees: [], buildings: [] }, [-5000, -5000, 5000, 5000]);
const shrubs = streets.children.filter(m => m.name === 'shrubs');
const inventory = JSON.parse(readFileSync('src/geometry/lawnShrubs.json'));
assert.equal(shrubs.reduce((sum, mesh) => sum + mesh.count, 0), inventory.plants.length);
for (const mesh of shrubs) {
  assert(mesh.castShadow && mesh.receiveShadow);
  mesh.geometry.computeBoundingBox();
  for (let n = 0; n < mesh.count; n++) {
    const a = mesh.instanceMatrix.array, i = n * 16;
    const [x, y, z] = a.slice(i + 12, i + 15);
    assert(inventory.plants.some(([u, v]) => Math.hypot(x - u, z - v) < 0.01));
    assert(y + a[i + 5] * mesh.geometry.boundingBox.min.y <= 0.35, 'floating shrub');
  }
}
const grass = streets.getObjectByName('surface-grass');
mod.exports.colourLawn(grass);
const { position: p, color: c } = grass.geometry.attributes;
assert(c.getX(0) < 0.94, 'surveyed tint was not applied');
const samples = [];
for (let x = -435; x < -395; x++) for (let z = -40; z < -5; z++) {
  const tone = mod.exports.lawnTone(x, z);
  assert(tone >= -6 && tone <= 7);
  samples.push(tone);
}
assert(Math.max(...samples) - Math.min(...samples) >= 5, 'no variation across Heldenplatz');
const colour = new Map(), joins = new Map(), seams = new Map();
for (let i = 0; i < p.count; i++) {
  const k = key(p.getX(i), p.getZ(i)), ids = points.get(k);
  if (!ids || ids.size < 2) continue;
  const tag = [...ids].join('/');
  joins.set(tag, k);
  const rgb = [c.getX(i), c.getY(i), c.getZ(i)].join(',');
  if (colour.has(k) && colour.get(k) !== rgb) seams.set(tag, k);
  colour.set(k, rgb);
}
for (const [id, xy] of process.argv.includes('--list') ? joins : seams)
  console.log(id, xy.split(',').map(n => n / 100).join(', '), seams.has(id) ? 'different tints' : 'continuous');
console.log(detail.surfaces.length, 'survey lawns,', joins.size, 'touching sets,', seams.size, 'tint seams');
assert(joins.size > 0);
assert.equal(seams.size, 0);
process.exit(0); // The street builder leaves its scheduler port open.
