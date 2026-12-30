// What stands between knee and head outside the plans of the houses: pedestals, balustrades, garden walls, porches, stairs. Taken from the finished
// models of the landmarks, on the ground as the map lays it, for life/walkmap.ts: whoever walks there would go right through.
// Into src/geometry/life/solids.json, squares of the walk map in runs [row, first, how many, …].
//   node scripts/build_solids.mjs --part 1/3 <folder>     one part of the landmarks into the folder (they need no more than 1 GB each)
//   node scripts/build_solids.mjs --from <folder>         puts together what is in the folder
//   node scripts/build_solids.mjs --check [part of a name …]   lists what one can still walk through
// Run it again when a landmark has got something new around it.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GROUND, groundFiles, layGround } from './relief.mjs';
import { openModels } from './walk_models.mjs';
import { landmarkWalks } from './walks.mjs';

const root = process.cwd(), target = join(root, 'src/geometry/life/solids.json'), argv = process.argv.slice(2), what = argv.shift();
/** squares of 0.5 m, those of a wall in them, by hand between knee and head */
const RES = 0.5, FINE = 0.125, KNEE = 0.45, HEAD = 1.75, LEAST = 3;

if (what === '--from') {
  const rows = new Map(), keys = {};
  // people really go along the ways of the map: through gates that stand shut in a model, under chains
  const { walkEdges } = JSON.parse(await readFile(join(root, 'public/data/traffic.json'), 'utf8')), edge = JSON.parse(await readFile(join(root, 'src/outline.json'), 'utf8')), x0 = Math.min(...edge.map((p) => p[0])), z0 = Math.min(...edge.map((p) => p[1]));
  const way = new Set();
  for (const [, , , , , p] of walkEdges) for (let i = 0; i + 1 < p.length; i++) {
    const n = Math.ceil(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 0.25);
    for (let k = 0; k <= n; k++) for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) {
      const x = p[i][0] + ((p[i + 1][0] - p[i][0]) * k) / n - x0 + a * 0.33, z = p[i][1] + ((p[i + 1][1] - p[i][1]) * k) / n - z0 + b * 0.33;
      way.add(Math.floor(z / RES) * 65536 + Math.floor(x / RES));
    }
  }
  for (const f of (await readdir(argv[0])).filter((f) => /^solids-\d+\.json$/.test(f)).sort()) {
    const { cells, count } = JSON.parse(await readFile(join(argv[0], f), 'utf8'));
    Object.assign(keys, count);
    for (const [i, j] of cells) if (!way.has(j * 65536 + i)) rows.set(j, (rows.get(j) ?? new Set()).add(i));
  }
  // gates of the Rathaus: the map leads through these as well, see build_walks.mjs
  for (const [x, z] of [[-925.5, -599], [-936, -550], [-944, -508], [-955, -457]]) for (const [j, set] of rows) for (const i of set) if (Math.hypot(x0 + (i + 0.5) * RES - x, z0 + (j + 0.5) * RES - z) < 2.6) set.delete(i);
  const runs = [];
  for (const [j, set] of [...rows].sort((a, b) => a[0] - b[0])) {
    const is = [...set].sort((a, b) => a - b);
    for (let s = 0; s < is.length; ) { let e = s; while (is[e + 1] === is[e] + 1) e++; runs.push(j, is[s], e - s + 1); s = e + 1; }
  }
  await writeFile(target, JSON.stringify(runs));
  console.log(Object.keys(keys).length, 'landmarks', Object.values(keys).reduce((a, b) => a + b, 0), 'squares', runs.length / 3, 'runs');
  process.exit(0);
}

const out = join(tmpdir(), `solids-${process.pid}.mjs`);
await build({
  stdin: { resolveDir: join(root, 'src'), contents: `${GROUND} export { buildWalkMap } from './geometry/life/walkmap'; export { belowAt, loadBelow } from './geometry/below';` },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', plugins: [await groundFiles(root)],
});
globalThis.window ??= { innerWidth: 1000, innerHeight: 1000 };
const M = await import(out);
delete globalThis.window;
const real = globalThis.fetch;
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
await layGround(M, root);
await M.loadBelow();
globalThis.fetch = real;
const walks = await landmarkWalks(root), { model, city } = await openModels(root);
const [T, statues, ss] = await Promise.all(['traffic.json', 'statues.json', 'streetscape.json'].map(async (n) => JSON.parse(await readFile(join(root, 'public/data', n), 'utf8'))));
const grid = M.buildWalkMap(city.data, T, statues, ss, city.roads, Object.values(walks), what !== '--check');
const floors = Object.values(walks).flatMap((w) => [...w.open, ...(w.raised ?? [])]).map((r) => ({ r, x0: Math.min(...r.map((p) => p[0])), x1: Math.max(...r.map((p) => p[0])), z0: Math.min(...r.map((p) => p[1])), z1: Math.max(...r.map((p) => p[1])) }));
const within = (r, x, z) => { let c = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };
/** covered walks, stairs, pits and quays have their own walls */
const known = (x, z) => floors.some((f) => x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1 && within(f.r, x, z)) || !!M.belowAt(x, z);

const places = (await readFile(join(root, 'src/geometry/heroes.ts'), 'utf8')).match(/const PLACES[^]*?\n};/)[0];
const all = [...(await readdir(join(root, 'src/geometry/landmarks'))).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort(), ...[...places.matchAll(/^ {2}'?([^':]+)'?: \[/gm)].map((m) => m[1]).filter((k) => !k.startsWith('stephansdom'))];
const part = what === '--part' ? argv.shift().split('/').map(Number) : [1, 1], folder = what === '--part' ? argv.shift() : null;
const keys = all.filter((k) => !argv.length || argv.some((a) => k.includes(a))).filter((_, i) => i % part[1] === part[0] - 1);
/** records that stand for the base of a model that replaces others as well */
const RECORD = { 'west/Akademie der bildenden Künste': 'context-161' };
const cells = [], count = {};
for (const key of keys) {
  let m;
  try { m = await model(key, [], true); } catch (e) { console.log(key, 'not built:', String(e).slice(0, 120)); continue; }
  const base = M.baseOf(RECORD[key] ?? [...m.ids][0] ?? ''), hit = new Map();
  for (const t of m.tris) {
    const lo = Math.min(t[0][1], t[1][1], t[2][1]), hi = Math.max(t[0][1], t[1][1], t[2][1]);
    if (lo > 8 || hi < -6) continue;
    const [a, b, c] = t, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    // floors and slopes one can walk on are no walls
    if (l < 1e-9 || Math.abs(n[1]) / l > 0.75) continue;
    // nothing of it at this height over the ground of its middle, give or take a slope
    const g = M.groundHeight((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3) + 0.2 - base, wide = Math.max(Math.hypot(...u), Math.hypot(...v)), slack = 0.05 + Math.min(1.5, wide * 0.1);
    if (lo > g + HEAD + slack || hi < g + KNEE - slack) continue;
    const p = cut(cut(t, g + KNEE - slack, 1), g + HEAD + slack, -1);
    for (let k = 1; k + 1 < p.length; k++) {
      const [A, B, C] = [p[0], p[k], p[k + 1]], many = Math.max(1, Math.ceil(Math.max(far(A, B), far(A, C), far(B, C)) / (FINE * 0.8)));
      for (let e = 0; e <= many; e++) for (let f = 0; f + e <= many; f++) {
        const s = e / many, r = f / many, x = A[0] + (B[0] - A[0]) * s + (C[0] - A[0]) * r, z = A[2] + (B[2] - A[2]) * s + (C[2] - A[2]) * r, id = Math.floor(x / FINE) * 65536 + Math.floor(z / FINE) + 32768;
        let q = hit.get(id);
        if (q === 0) continue;
        if (q === undefined) {
          const px = (Math.floor(x / FINE) + 0.5) * FINE, pz = (Math.floor(z / FINE) + 0.5) * FINE;
          hit.set(id, (q = !grid.free(px, pz, 1 | 16 | 32) || known(px, pz) ? 0 : { px, pz, y: M.groundHeight(px, pz) + 0.2 - base, on: false }));
          if (!q) continue;
        }
        const y = A[1] + (B[1] - A[1]) * s + (C[1] - A[1]) * r;
        if (y > q.y + KNEE && y < q.y + HEAD) q.on = true;
      }
    }
  }
  const by = new Map();
  for (const q of hit.values()) if (q && q.on) { const i = Math.floor((q.px - grid.ox) / RES), j = Math.floor((q.pz - grid.oz) / RES), k = j * 65536 + i; by.set(k, (by.get(k) ?? 0) + 1); }
  const got = [...by].filter(([, n]) => n >= LEAST).map(([k]) => [k % 65536, Math.floor(k / 65536)]);
  if (!got.length) continue;
  count[key] = got.length;
  cells.push(...got);
  // where: clumps of squares
  const left = new Set(got.map(([i, j]) => j * 65536 + i)), clumps = [];
  for (const s of left) {
    const list = [s];
    left.delete(s);
    for (let q = 0; q < list.length; q++) for (const d of [1, -1, 65536, -65536, 65537, 65535, -65537, -65535]) if (left.delete(list[q] + d)) list.push(list[q] + d);
    clumps.push([list.length, grid.ox + ((s % 65536) + 0.5) * RES, grid.oz + (Math.floor(s / 65536) + 0.5) * RES]);
  }
  clumps.sort((a, b) => b[0] - a[0]);
  console.log(`${key.padEnd(26)} ${got.length} squares: ${clumps.slice(0, 6).map(([n, x, z]) => `${n} at ${x.toFixed(0)},${z.toFixed(0)}`).join('; ')}`);
}
if (folder) await writeFile(join(folder, `solids-${part[0]}.json`), JSON.stringify({ cells, count }));
console.log(`${keys.length} models, ${cells.length} squares to walk through`);
process.exit(0);

function far(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
/** part of a polygon over (side 1) or under (side -1) a height */
function cut(p, y, side) {
  const r = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], da = (a[1] - y) * side, db = (b[1] - y) * side;
    if (da >= 0) r.push(a);
    if (da >= 0 !== db >= 0) { const t = da / (da - db); r.push([a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]); }
  }
  return r;
}
