// Footpaths off the streets into public/data/traffic.json: the changes in reference/landmarks/*/walk.json (stairs, subways, quays), and which ways
// lie on another level than the streets. After scripts/build_traffic.py:   node scripts/merge_ways.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GROUND, groundFiles, layGround } from './relief.mjs';

const root = process.cwd(), file = join(root, 'public/data/traffic.json');
const out = join(tmpdir(), `ways-${process.pid}.mjs`);
await build({
  stdin: { resolveDir: join(root, 'src'), contents: `export { belowAt, loadBelow } from './geometry/below'; export { runsUnder } from './geometry/landmarks/hohe-bruecke/level'; ${GROUND}` },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', plugins: [await groundFiles(root)],
});
// data the models load
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
globalThis.window ??= { innerWidth: 1000, innerHeight: 1000 };
const M = await import(out), { belowAt, loadBelow, runsUnder, groundHeight } = M;
await layGround(M, root);
await loadBelow();
const T = JSON.parse(await readFile(file, 'utf8'));
// each set is written for the network as those before it leave it: the first for that of build_traffic.py
const SETS = [['schottentor', 'donaukanal'], ['arkaden'], ['hohe-bruecke'], ['hofburg'], ['steps'], ['below']];
/** what is in it already */
const merged = (T.waysMerged = T.waysMerged === true ? [...SETS[0]] : (T.waysMerged ?? []));
for (const set of SETS) {
  const { length: nodes } = T.walkNodes, { length: edges } = T.walkEdges, gone = new Set();
  for (const key of set) {
    if (merged.includes(key)) continue;
    const w = JSON.parse(await readFile(join(root, 'reference/landmarks', key, 'walk.json')));
    // the numbers count from the set before, each on its own
    if (w.base && set.length === 1 && (w.base.nodes !== nodes || w.base.edges !== edges)) throw new Error(`${key}: made for a network of ${w.base.nodes} nodes and ${w.base.edges} ways, this one has ${nodes} and ${edges}`);
    const by = T.walkNodes.length - nodes, at = (n) => (n < 0 ? nodes + by - 1 - n : n >= nodes ? n + by : n);
    // ways named by their ends, whatever their number
    for (const [a, b] of w.cut ?? []) {
      const i = T.walkEdges.findIndex((e) => e[0] === a && e[1] === b);
      if (i < 0) throw new Error(`${key}: no way from ${a} to ${b}`);
      gone.add(i);
    }
    (w.removed ?? []).forEach(([a, b], i) => {
      const e = T.walkEdges[w.remove[i]];
      if (e[0] !== a || e[1] !== b) throw new Error(`${key}: way ${w.remove[i]} is another one now`);
    });
    (w.remove ?? []).forEach((i) => gone.add(i));
    T.walkNodes.push(...w.nodes);
    T.walkEdges.push(...w.edges.map(([a, b, ...rest]) => [at(a), at(b), ...rest]));
    merged.push(key);
  }
  T.walkEdges = T.walkEdges.filter((_, i) => !gone.has(i));
}
/** the street there, as the app lays it, and is the ground of the model another? A bridge that carries the street a little higher is not. */
const street = (x, z) => 0.2 + groundHeight(x, z);
const off = (x, z) => { const at = belowAt(x, z); const d = at ? at.y - street(x, z) : 0; return Math.abs(d) > 0.45 && !(at.kind === 'bridge' && d > 0 && d < 1.2); };
/** stairs and ramps are shut on the map of the streets, however low */
const onSteps = (x, z) => belowAt(x, z)?.kind === 'steps';
let low = 0;
const below = new Set();
T.walkEdges.forEach((e) => {
  const pts = e[5];
  let share = 0, n = 0, steps = false;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
    for (let k = 0; k <= m; k++, n++) {
      const [x, z] = [a[0] + ((b[0] - a[0]) * k) / m, a[1] + ((b[1] - a[1]) * k) / m];
      if (off(x, z)) share++;
      steps ||= onSteps(x, z);
    }
  }
  e.length = 6;
  if (e[2] === 0 && (share || steps || runsUnder(pts))) e[6] = 1;
  if (e[6]) low++;
  if (e[6]) below.add(e[0]).add(e[1]);
});
// between two of these, and something is below: covered by the street, a subway or the quay under a bridge
for (const e of T.walkEdges) {
  if (e[6] || e[2] || !below.has(e[0]) || !below.has(e[1])) continue;
  const at = e[5][e[5].length >> 1], mid = belowAt(...at, street(...at) - 2.5);
  if (!mid || mid.y > street(...at) - 1.2) continue;
  e[6] = 1;
  low++;
}
// drives up to a portico: vehicles know only the street, so they keep off
const drives = T.edges.filter((e) => e[2] & 7 && e[7].some(([x, z]) => onSteps(x, z)));
for (const e of drives) e[2] &= ~7;
const cars = T.parkedCars.length;
T.parkedCars = T.parkedCars.filter(([x, z]) => !onSteps(x, z));
console.log(low, 'of', T.walkEdges.length, 'ways off the streets;', drives.length, 'drives closed to traffic,', cars - T.parkedCars.length, 'parked cars taken off them');
await writeFile(file, JSON.stringify(T));
process.exit(0);
