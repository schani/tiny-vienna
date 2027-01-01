// node scripts/check_landmark_plaster.mjs
// An unprefixed colour in iconicKit gets the stone normal. Check named
// finishes and the material actually hit by the eye on Sonnenfelsgasse.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build, stop } from 'esbuild';
import { mockCanvas } from './walk_models.mjs';

const dir = 'src/geometry';
let users = 0;
const tagged = [], untagged = [];
for (const path of readdirSync(dir, { recursive: true })) {
  if (!path.endsWith('.ts')) continue;
  const source = readFileSync(join(dir, path), 'utf8');
  if (!/from ['"][^'"]*\/iconicKit['"]/.test(source)) continue;
  users++;
  // Street fronts have their own material dispatcher. Plain colours
  // there already mean plaster. A generic WALL can be stone or render.
  if (path.startsWith('fronts/')) continue;
  if (/\b(?:plaster|stucco|putz|limewash)\s*(?::\s*(?:Mat|string))?\s*[:=]\s*['"]#/i.test(source)) untagged.push(path);
  if (source.includes('plaster#')) tagged.push(path);
}
console.log(users, 'iconicKit importers. Explicit painted finishes in', tagged.sort());
assert.deepEqual(untagged, []);

mockCanvas();
const tmp = mkdtempSync(join(tmpdir(), 'landmark-plaster-'));
try {
  const outfile = join(tmp, 'wall.mjs');
  await build({ stdin: { resolveDir: join(process.cwd(), dir), contents: `
    import { meshes } from './heroes/iconicKit';
    import { buildNeueAula } from './heroes/neueAula';
    import { Raycaster, Vector3 } from 'three';
    const house = meshes(buildNeueAula(), { buildings: [] });
    export function hit(y) {
      const ray = new Raycaster(new Vector3(512.5, y, -337), new Vector3(0.4, 0, 0.94).normalize());
      return ray.intersectObjects(house)[0]?.object.material.defines;
    }` }, bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error' });
  const { hit } = await import(outfile);
  assert.ok('G_PLASTER' in hit(2.1), 'paint on the grooved ground floor');
  assert.ok(!('G_PLASTER' in hit(1)), 'stone plinth');
} finally {
  rmSync(tmp, { recursive: true, force: true });
  stop();
}
// The renderer imported by the kit keeps a MessageChannel open.
process.exit(0);
