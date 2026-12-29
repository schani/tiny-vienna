// Footpaths off the streets into public/data/traffic.json: the changes in reference/landmarks/*/walk.json (stairs, subways, quays), and which ways
// lie on another level than the streets. After scripts/build_traffic.py:   node scripts/merge_ways.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd(), file = join(root, 'public/data/traffic.json');
const out = join(tmpdir(), `ways-${process.pid}.mjs`);
await build({
  stdin: { resolveDir: join(root, 'src'), contents: `export { belowAt, loadBelow } from './geometry/below';` },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
});
const { belowAt, loadBelow } = await import(out);
await loadBelow();
const T = JSON.parse(await readFile(file, 'utf8'));
if (!T.waysMerged) {
  const { length: nodes } = T.walkNodes, gone = new Set();
  for (const key of ['schottentor', 'donaukanal']) {
    const w = JSON.parse(await readFile(join(root, 'reference/landmarks', key, 'walk.json')));
    // written for the network as build_traffic.py leaves it, each on its own
    const by = T.walkNodes.length - nodes, at = (n) => (n >= nodes ? n + by : n);
    (w.removed ?? []).forEach(([a, b], i) => {
      const e = T.walkEdges[w.remove[i]];
      if (e[0] !== a || e[1] !== b) throw new Error(`${key}: way ${w.remove[i]} is another one now`);
    });
    w.remove.forEach((i) => gone.add(i));
    T.walkNodes.push(...w.nodes);
    T.walkEdges.push(...w.edges.map(([a, b, ...rest]) => [at(a), at(b), ...rest]));
  }
  T.walkEdges = T.walkEdges.filter((_, i) => !gone.has(i));
  T.waysMerged = true;
}
// without the relief the street is at 0.2 everywhere
const off = (x, z) => { const at = belowAt(x, z); return at && Math.abs(at.y - 0.2) > 0.9; };
let low = 0;
const below = new Set();
T.walkEdges.forEach((e) => {
  const pts = e[5];
  let share = 0, n = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
    for (let k = 0; k <= m; k++, n++) if (off(a[0] + ((b[0] - a[0]) * k) / m, a[1] + ((b[1] - a[1]) * k) / m)) share++;
  }
  e.length = 6;
  if (e[2] === 0 && share > 1) e[6] = 1;
  if (e[6]) low++;
  if (e[6]) below.add(e[0]).add(e[1]);
});
// between two of these, and something is below: covered by the street, a subway or the quay under a bridge
for (const e of T.walkEdges) {
  if (e[6] || e[2] || !below.has(e[0]) || !below.has(e[1])) continue;
  const mid = belowAt(...e[5][e[5].length >> 1], -2.3);
  if (!mid || mid.y > -1) continue;
  e[6] = 1;
  low++;
}
console.log(low, 'of', T.walkEdges.length, 'ways off the streets');
await writeFile(file, JSON.stringify(T));
process.exit(0);
