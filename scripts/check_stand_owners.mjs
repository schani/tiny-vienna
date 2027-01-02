// node scripts/check_stand_owners.mjs
// An unloaded house must survive the arrival of every unrelated section.
import * as THREE from 'three';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { build } from 'esbuild';
import { createRequire } from 'node:module';

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const files = Object.fromEntries(readdirSync('src/geometry/landmarks').filter(f => f.endsWith('.json'))
  .map(f => ['./landmarks/' + f, json('src/geometry/landmarks/' + f)]));
const bundle = await build({ stdin: { resolveDir: process.cwd(), contents: `
  export { landmarkSections, REPLACED } from './src/geometry/heroes';
  export { share, blocks } from './src/geometry/sections';
  export { correct } from './src/geometry/corrections';
  export { contextRecords } from './src/geometry/context';
` }, define: { 'import.meta.glob': 'glob' }, bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
const api = {};
new Function('module','require','glob',bundle.outputFiles[0].text)(api,createRequire(import.meta.url),() => files);
const { landmarkSections, REPLACED, share, blocks, correct, contextRecords } = api.exports;
const city = json('public/data/innere-stadt.json');
correct(city, null);
const records = [...city.buildings,
  ...contextRecords(json('public/data/roads-detail.json').context, json('public/data/context-meta.json'))];
const sections = landmarkSections(), ids = new Set(REPLACED);
const indices = records.flatMap((b, i) => ids.has(b.id) ? [i] : []);
share(sections, records, indices);
const owners = new Map();
for (const s of sections) for (const i of s.records) {
  const b = records[i];
  if (owners.has(b.id)) assert.equal(owners.get(b.id), s.work.id);
  owners.set(b.id, s.work.id);
  assert(s.work.replaces.includes(b.id), b.id);
  if (b.name === 'Neue Aula') assert.equal(s.work.id, 'east/Neue Aula');
}
assert.equal(sections.flatMap(s => s.records).length, indices.length);
assert.equal(owners.get('context-703'), 'east/Neue Aula');
console.log(owners.size, 'stand-ins assigned,', sections.length, 'sections');

// Same 640 rays as the browser's cold jump, relative to the local base.
// Joining the river must leave these walls standing for both shadow passes.
const aula = sections.find(s => s.work.id === 'east/Neue Aula');
const shell = new THREE.Mesh(blocks(aula.records, records, () => ({})), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
const ray = new THREE.Raycaster();
ray.ray.direction.set(-0.173, 0.892, 0.418).normalize();
let shaded = 0;
for (let i = 0; i < 640; i++) {
  const along = (Math.floor(i / 20) + .5) * .25, across = (i % 20 - 9.5) * .25;
  ray.ray.origin.set(512.5 + (along + across) * Math.SQRT1_2, .2, -337 + (along - across) * Math.SQRT1_2);
  if (ray.intersectObject(shell).length) shaded++;
}
console.log(shaded, 'of 640 street points behind temporary walls');
assert(shaded >= 576);
process.exit(0);
