// Nobody who stands on the square may be taken for somebody inside a hall: no place of the city's walking map lies under `covers` of a hall
// (src/geometry/dom/plan.ts, src/geometry/prunksaal/ways.ts), and every place where one walks in the hall does. No step within a hall
// may lead to a place that counts as the street: there one sees the hollow shell of the outside (a strip of 10 cm in the choir did that).
//   node scripts/check_insides.mjs
import { mkdtemp, readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { landmarkWalks } from './walks.mjs';

const root = process.cwd(), outfile = join(await mkdtemp(join(tmpdir(), 'insides-')), 'a.mjs');
await build({ stdin: { resolveDir: join(root, 'src'), contents: `export { buildWalkMap } from './geometry/life/walkmap'; export { Plan } from './geometry/dom/plan'; export { Rooms } from './geometry/prunksaal/ways'; export { LIBRARY } from './geometry/prunksaal/place'; export { Matrix4, Vector3 } from 'three';` }, bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error', loader: { '.json': 'json' } });
const { buildWalkMap, Plan, Rooms, LIBRARY, Matrix4, Vector3 } = await import(outfile);
const json = async (n) => JSON.parse(await readFile(join(root, 'public/data', n), 'utf8'));
const [data, T, statues, ss, rd] = await Promise.all(['innere-stadt.json', 'traffic.json', 'statues.json', 'streetscape.json', 'roads-detail.json'].map(json));
const grid = buildWalkMap(data, T, statues, ss, rd, Object.values(await landmarkWalks(root)));
const halls = [
  { name: 'cathedral', at: new Matrix4().makeRotationY((-35 * Math.PI) / 180).setPosition(219.82, 0, -275.37), ways: new Plan([]), box: [-36, 78, -36, 36], door: (p) => p.x < -30 },
  { name: 'library', at: new Matrix4().makeRotationY(LIBRARY.turn).setPosition(LIBRARY.x, 0, LIBRARY.z), ways: new Rooms(), box: [-60, 45, -22, 22], door: (p) => p.z > 8.5 && p.z < 12.5 },
];
let bad = 0;
for (const { name, at, ways, box: [x0, x1, z0, z1], door } of halls) {
  const wrong = []; let street = 0, hall = 0;
  for (let x = x0; x < x1; x += 0.15) for (let z = z0; z < z1; z += 0.15) {
    const p = new Vector3(x, 1.7, z), w = p.clone().applyMatrix4(at);
    if (door(p)) continue;
    const covered = ways.covers(p);
    if (grid.canWalk(w.x, w.z)) { street++; if (covered) wrong.push(['street under the roof', x, z, w.x, w.z]); }
    for (const y of [1.7, 9]) if (ways.free(p, new Vector3(x, y, z)) === true) { hall++; if (!covered) wrong.push(['hall without roof', x, z, w.x, w.z]); }
  }
  // steps of 5 cm to all sides from everywhere in the hall
  const on = (x, y, z) => ways.free(new Vector3(x, y, z), new Vector3(x, y, z)) === true, STEP = 0.05;
  for (const y of [1.7, 9]) for (let x = x0; x < x1; x += STEP) for (let z = z0; z < z1; z += STEP) {
    const from = new Vector3(x, y, z);
    if (door(from) || !ways.covers(from) || !on(x, y, z)) continue;
    for (const [dx, dz] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) {
      const to = new Vector3(x + dx, y, z + dz);
      if (door(to) || ways.covers(to) || ways.free(to, from) !== true) continue;
      const w = to.clone().applyMatrix4(at);
      wrong.push(['step out of the hall', to.x, to.z, w.x, w.z]);
    }
  }
  console.log(`${name}: ${street} places of the street, ${hall} of the hall, ${wrong.length} wrong`);
  for (const [what, ...n] of wrong.slice(0, 60)) console.log(`  ${what}: local ${n.slice(0, 2).map((v) => v.toFixed(2))}, city ${n.slice(2).map((v) => v.toFixed(1))}`);
  if (!street || !hall) { console.log('  nothing to compare'); bad++; }
  bad += wrong.length;
}
process.exit(bad ? 1 : 0);
