// Do the models that bring ground of their own meet the street around them? Walks round the rim of every place in src/geometry/below.ts and
// compares what one stands on just inside with the street just outside, as the app lays them. Where a wall, a rail or a house stands between
// them there may be any height; elsewhere more than a kerb is a mistake. Then walks along all footways and lists where the ground under them jumps.
//   node scripts/check_rims.mjs [limit 0.08] [place … | steps | ways]
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GROUND, groundFiles, layGround } from './relief.mjs';
import { landmarkWalks } from './walks.mjs';

const root = process.cwd(), [limit = '0.08', ...only] = process.argv.slice(2), out = join(tmpdir(), `rims-${process.pid}.mjs`);
const json = async (n) => JSON.parse(await readFile(join(root, n), 'utf8'));
await build({
  stdin: { resolveDir: join(root, 'src'), contents: `export { belowAt, belowWall, loadBelow } from './geometry/below'; export { buildWalkMap } from './geometry/life/walkmap'; export { loadSteps } from './geometry/steps'; export { Under } from './geometry/life/under'; ${GROUND}` },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', plugins: [await groundFiles(root)],
});
globalThis.window ??= { innerWidth: 1000, innerHeight: 1000 };
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
const M = await import(out);
const [data, T, statues, ss, rd] = await Promise.all(['innere-stadt', 'traffic', 'statues', 'streetscape', 'roads-detail'].map((n) => json(`public/data/${n}.json`)));
const { footprints } = await layGround(M, root);
await M.loadBelow();
const grid = M.buildWalkMap(data, T, statues, ss, rd, Object.values(await landmarkWalks(root)));
/** the street with its kerbs, and what it is there */
const street = (x, z) => { const y = grid.height(x, z); return y > 1 ? y : y + M.groundHeight(x, z); };
const ROAD = 2;
/** as far inside and outside the edge; as far as a wall may stand from it; what nobody steps down */
const IN = 0.08, OUT = 0.35, WALL = 1.2, STEP = 0.5, DROP = 1.1;
const wide = (r) => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);

/** along a ring: places [x, z, height inside − street, inside, outside] */
function round(ring) {
  const turn = Math.sign(wide(ring)), found = [];
  let [length, walls, drops] = [0, 0, 0];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / STEP));
    if (l < 0.05) return;
    const [ox, oz] = [(turn * (b[1] - a[1])) / l, (-turn * (b[0] - a[0])) / l];
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, [ux, uz, vx, vz] = [x - ox * IN, z - oz * IN, x + ox * OUT, z + oz * OUT];
      length += l / n;
      const rise = M.groundHeight(ux, uz) - M.groundHeight(vx, vz);
      // the slope between the two is none of the edge's
      const o = (M.belowAt(vx, vz)?.y ?? street(vx, vz)) + rise, at = M.belowAt(ux, uz, o + 0.6), y = at?.y ?? street(ux, uz);
      const [lo, hi] = [Math.min(o, y), Math.max(o, y)];
      if (at?.river && y < o - DROP) { drops += l / n; continue; }
      if ([hi, lo].some((h) => M.belowWall(x, z, h, WALL)) || at?.kind === 'water' || footprints.at(vx, vz).length || footprints.at(ux, uz).length || (!grid.free(vx, vz, 1) && !grid.free(x + ox, z + oz, 1))) { walls += l / n; continue; }
      found.push({ x, z, d: y - o, kind: at?.kind ?? 'street', road: !!(grid.get(vx, vz) & ROAD), blocked: !grid.free(vx, vz, 1) });
    }
  });
  return { length, walls, drops, found };
}
/** neighbouring places over the limit as one */
function list(name, { length, walls, drops, found }) {
  // the kerb to a carriageway, a tread of stairs, the top of a parapet
  const meant = (f) => f.kind === 'wall' || Math.abs(f.d) <= (f.road ? 0.2 : f.kind === 'stairs' || f.kind === 'steps' ? 0.25 : +limit);
  const over = found.filter((f) => !meant(f)), runs = [];
  for (const f of over) { const r = runs.at(-1); if (r && Math.hypot(f.x - r.at(-1).x, f.z - r.at(-1).z) < 1.6 && Math.sign(f.d) === Math.sign(r[0].d)) r.push(f); else runs.push([f]); }
  const abs = found.map((f) => Math.abs(f.d)).sort((a, b) => a - b);
  console.log(name.padEnd(20), `rim ${length.toFixed(0)} m, walls ${walls.toFixed(0)}${drops ? `, over a river ${drops.toFixed(0)}` : ''}; open ${found.length * STEP} m: middle ${(abs[abs.length >> 1] ?? 0).toFixed(2)}, most ${(abs.at(-1) ?? 0).toFixed(2)}, over ${limit} and no kerb, tread or parapet: ${over.length * STEP} m`);
  for (const r of runs.sort((a, b) => Math.max(...b.map((f) => Math.abs(f.d))) - Math.max(...a.map((f) => Math.abs(f.d)))).slice(0, 14)) {
    const d = r.map((f) => f.d), [a, b] = [r[0], r.at(-1)];
    console.log(`   ${a.x.toFixed(1)},${a.z.toFixed(1)} … ${b.x.toFixed(1)},${b.z.toFixed(1)}`.padEnd(38), `${(r.length * STEP).toFixed(1)} m`.padStart(7), `${Math.min(...d).toFixed(2)} … ${Math.max(...d).toFixed(2)}`, a.kind, r.some((f) => f.road) ? 'beside the carriageway' : '', r.every((f) => f.blocked) ? 'shut' : '');
  }
}
// canal, river and pond are left out: their upper edge goes with the ground at every point (landmarks/water/height.ts), and from there it is bank or wall
const RIMS = ['schottentor', 'moelkerbastei', 'maria-am-gestade', 'dominikanerkirche', 'hohe-bruecke', 'ruprechtskirche'];
for (const key of RIMS) {
  if (only.length && !only.includes(key)) continue;
  const { cuts } = await json(`src/geometry/landmarks/${key}.json`).catch(() => ({ cuts: [] }));
  const all = cuts.map(round);
  list(key, { length: all.reduce((s, r) => s + r.length, 0), walls: all.reduce((s, r) => s + r.walls, 0), drops: all.reduce((s, r) => s + r.drops, 0), found: all.flatMap((r) => r.found) });
}
// stairs and ramps: where the floor goes over into the open street, a tread high at most
if (!only.length || only.includes('steps')) {
  const heads = JSON.parse((await readFile(join(root, 'public/data/steps.bin'))).subarray(4, 4 + (await readFile(join(root, 'public/data/steps.bin'))).readUInt32LE(0)).toString());
  (await M.loadSteps()).forEach((s, n) => {
    const { key, x: x0, z: z0, res, w, h } = heads[n], found = [];
    const floor = (x, z) => { const l = s.level(x, z); return l?.kind === 'steps' ? l.y : NaN; };
    for (let j = 1; j < h - 1; j += 4) for (let i = 1; i < w - 1; i += 4) {
      const x = x0 + (i + 0.5) * res, z = z0 + (j + 0.5) * res, y = floor(x, z);
      if (y !== y) continue;
      for (const [u, v] of [[res * 2, 0], [-res * 2, 0], [0, res * 2], [0, -res * 2]]) if (s.street(x + u, z + v)) { found.push({ x, z, d: y - street(x + u, z + v), kind: 'steps', road: false, blocked: false }); break; }
    }
    const d = found.map((f) => f.d).sort((a, b) => a - b), q = (p) => (d[Math.floor(p * (d.length - 1))] ?? 0).toFixed(2);
    console.log(`steps/${key}`.padEnd(42), `${found.length} places at the street; lowest floor over it 10/50/90/100 %: ${q(0.1)} ${q(0.5)} ${q(0.9)} ${q(1)}; over 0.4: ${d.filter((v) => v > 0.4).length}, under −0.05: ${d.filter((v) => v < -0.05).length}`);
  });
}
// footways: those off the streets on their own floor, the others on the street
if (!only.length || only.includes('ways')) {
  const under = new M.Under(grid), jumps = [];
  T.walkEdges.forEach(([a, b, kind, , , pts, off], n) => {
    let places = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]], m = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.25));
      for (let k = i ? 1 : 0; k <= m; k++) places.push([p[0] + ((q[0] - p[0]) * k) / m, p[1] + ((q[1] - p[1]) * k) / m]);
    }
    if (off) {
      // where people come from the street the way begins with the stairs (`heads` in life/people.ts), not above the hall below them
      const first = places.slice(0, 25).findIndex((q) => under.meets(...q)), last = places.slice(-25).findLastIndex((q) => under.meets(...q));
      places = places.slice(Math.max(0, first), last < 0 ? undefined : Math.max(0, places.length - 25) + last + 1);
    }
    let last, most = { d: 0 };
    for (const [x, z] of places) {
      const at = off ? null : M.belowAt(x, z), y = off ? under.floor(x, z) : street(x, z);
      const d = off ? (last === undefined ? 0 : y - last) : at && !at.river && kind === 0 ? at.y - y : 0;
      if (Math.abs(d) > (off ? 0.3 : 0.45) && Math.abs(d) > most.d) most = { d: Math.abs(d), text: `${n} [${a},${b}] ${off ? 'floor jumps' : 'street, but the model is'} ${d.toFixed(2)} at ${x.toFixed(1)},${z.toFixed(1)}` };
      last = y;
    }
    if (most.d) jumps.push(most);
  });
  console.log(`ways: ${T.walkEdges.length}, ground jumps or lies elsewhere under ${jumps.length}`);
  for (const { text } of jumps.sort((a, b) => b.d - a.d).slice(0, 40)) console.log('   ' + text);
}
process.exit(0);
