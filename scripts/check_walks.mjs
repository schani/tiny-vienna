// Can one get into the covered walks of the landmarks, and out again? Floods the map of life/walkmap.ts with a body of 0.4 m, as walk.ts tests it,
// and tells for each floor of `walks` how much of it has room for a body and how much is reached from the street.
//   node scripts/check_walks.mjs [key …]
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { landmarkWalks } from './walks.mjs';

const root = process.cwd(), out = join(tmpdir(), `check-walks-${process.pid}.mjs`);
await build({ stdin: { resolveDir: join(root, 'src'), contents: `export { buildWalkMap } from './geometry/life/walkmap';` }, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { buildWalkMap } = await import(out);
const read = async (f) => JSON.parse(await readFile(f, 'utf8')), json = (n) => read(join(root, 'public/data', n));
const [data, T, statues, ss, rd] = await Promise.all(['innere-stadt.json', 'traffic.json', 'statues.json', 'streetscape.json', 'roads-detail.json'].map(json));
const all = await landmarkWalks(root), keys = process.argv.slice(2);
const grid = buildWalkMap(data, T, statues, ss, rd, Object.values(all));
/** step, body, metres of street around */
const R = 0.2, BODY = 0.4, AROUND = 30;
const around = [[0, 0], ...Array.from({ length: 8 }, (_, a) => [BODY * Math.cos((a * Math.PI) / 4), BODY * Math.sin((a * Math.PI) / 4)])];
const within = (r, x, z) => { let c = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };
let bad = 0;
for (const [key, { open }] of Object.entries(all)) {
  if (!open.length || (keys.length && !keys.includes(key))) continue;
  const xs = open.flat().map((p) => p[0]), zs = open.flat().map((p) => p[1]), x0 = Math.min(...xs) - AROUND, z0 = Math.min(...zs) - AROUND;
  // WalkGrid.get includes both summer gardens and winter markets for
  // placement. The walker only sees one season at a time. Inspect each
  // separately and keep seasonal restrictions in the report.
  const survey = (winter) => {
    grid.winter = winter;
    const w = Math.ceil((Math.max(...xs) + AROUND - x0) / R), h = Math.ceil((Math.max(...zs) + AROUND - z0) / R), part = new Int32Array(w * h).fill(-1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (around.every(([a, b]) => grid.canWalk(x0 + i * R + a, z0 + j * R + b))) part[j * w + i] = 0;
    // the largest part is the street
    let id = 0, street = 0, most = 0;
    for (let s = 0; s < part.length; s++) {
      if (part[s]) continue;
      const list = [s];
      part[s] = ++id;
      for (let q = 0; q < list.length; q++) { const k = list[q], i = k % w; for (const [ok, o] of [[i > 0, k - 1], [i < w - 1, k + 1], [k >= w, k - w], [k < w * (h - 1), k + w]]) if (ok && part[o] === 0) (part[o] = id), list.push(o); }
      if (list.length > most) (most = list.length), (street = id);
    }
    return open.map((r) => {
      let area = 0, room = 0, got = 0, x = 0, z = 0;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (within(r, x0 + i * R, z0 + j * R)) { area++; (x += x0 + i * R), (z += z0 + j * R); const p = part[j * w + i]; if (p > 0) room++; if (p === street) got++; }
      return { room, reached: got / (room || 1), area, x: x / area, z: z / area };
    });
  };
  const summer = survey(false), winter = survey(true);
  console.log(key.padEnd(26), summer.map(({room, reached, x, z, area}, i) => {
    const w = winter[i];
    if (Math.max(reached, w.reached) < 0.9) bad++;
    const seasons = reached === w.reached && room === w.room
      ? `room on ${(100 * room / area).toFixed(0)} %, of that reached ${(100 * reached).toFixed(0)} %`
      : `summer ${(100 * reached).toFixed(1)} %, winter ${(100 * w.reached).toFixed(1)} % reached`;
    return `${x.toFixed(0)},${z.toFixed(0)}: ${(area * R * R).toFixed(0)} m², ${seasons}`;
  }).join('\n' + ' '.repeat(27)));
}
console.log(bad ? `${bad} floors not reached` : 'all reached');
process.exit(bad ? 1 : 0);
