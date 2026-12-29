// Buttresses, columns and walls of the landmarks that stand where the map of the streets is open, because the records do not have them: from the models,
// into `raised` of supports/<key> in src/geometry/heroes/walks.json.
//   node scripts/build_supports.mjs [--look] [key …]     (all of PLACES without a key; run it again when such a model changes)
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { grow, openModels } from './walk_models.mjs';
import { landmarkWalks } from './walks.mjs';

/** landmarks; a box [x0, z0, x1, z1] where only part of one is meant */
const PLACES = { 'churches/minoritenkirche': null, 'palais-lieben-auspitz': null, boerse: null, 'east/Imperial': null, 'east/Künstlerhaus Wien': null };
/** metres that a middle keeps from them */
const OFF = 0.25;
const argv = process.argv.slice(2), look = argv[0] === '--look' && argv.shift(), root = process.cwd(), keys = argv.length ? argv : Object.keys(PLACES);
const { model, city } = await openModels(root), out = join(tmpdir(), `supports-${process.pid}.mjs`);
await build({ stdin: { resolveDir: join(root, 'src'), contents: `export { buildWalkMap } from './geometry/life/walkmap';` }, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { buildWalkMap } = await import(out), T = JSON.parse(await readFile(join(root, 'public/data/traffic.json'), 'utf8'));
// as it is without these
const grid = buildWalkMap(city.data, T, [], null, city.roads, Object.entries(await landmarkWalks(root)).flatMap(([k, w]) => (k.startsWith('supports/') ? [] : [w])));

for (const key of keys) {
  const { w, h, x0, z0, RES, wall, others } = await model(key), n = w * h, box = PLACES[key];
  const bare = new Uint8Array(n);
  for (let k = 0; k < n; k++) {
    const x = x0 + ((k % w) + 0.5) * RES, z = z0 + (Math.floor(k / w) + 0.5) * RES;
    if (wall[k] && !others[k] && !(grid.get(x, z) & 1) && (!box || (x > box[0] && x < box[2] && z > box[1] && z < box[3]))) bare[k] = 1;
  }
  let area = 0;
  for (const cells of parts(bare, w, h)) if (cells.length < 6) for (const k of cells) bare[k] = 0; else area += cells.length * RES * RES;
  const wide = grow(bare, w, h, OFF / RES);
  const raised = outlines(wide, w, h).filter((o) => Math.abs(sum(o)) * RES * RES > 0.1).map((o) => thin(o, 0.12 / RES).map(([i, j]) => [+(x0 + i * RES).toFixed(1), +(z0 + j * RES).toFixed(1)]));
  // does it stand in anybody's way?
  const shut = T.walkEdges.flatMap((e, i) => (!e[6] && e[5].some((a, s) => { const b = e[5][s + 1]; if (!b) return false; const m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3); return Array.from({ length: m }).some((_, k) => { const p = Math.floor((a[0] + ((b[0] - a[0]) * k) / m - x0) / RES), q = Math.floor((a[1] + ((b[1] - a[1]) * k) / m - z0) / RES); return p >= 0 && q >= 0 && p < w && q < h && wide[q * w + p]; }); }) ? [i] : []));
  console.log(key.padEnd(26), `${area.toFixed(1)} m² of walls and supports`, 'rings', raised.length, 'ways across', shut.join(' ') || 'none');
  if (look) for (const r of raised) console.log('   ', Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), 'to', Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1])));
  else await put(join(root, 'src/geometry/heroes/walks.json'), `supports/${key}`, { y: 0.27, open: [], piers: [], raised });
}
process.exit(0);

/** Puts a field into a file, one line of it, and leaves the rest as it is. */
async function put(file, name, value) {
  const text = await readFile(file, 'utf8'), line = `  ${JSON.stringify(name)}: ${JSON.stringify(value)}`;
  const lines = text.trimEnd().split('\n'), at = lines.findIndex((l) => l.startsWith(`  ${JSON.stringify(name)}: `));
  if (at >= 0) lines[at] = line + (lines[at].endsWith(',') ? ',' : '');
  else if (text.trim() === '{}') lines.splice(0, lines.length, '{', line, '}');
  else { const last = lines.length - 2; lines[last] += ','; lines.splice(last + 1, 0, line); }
  JSON.parse(lines.join('\n'));
  await writeFile(file, lines.join('\n') + '\n');
}
/** squares that hang together */
function parts(m, w, h) {
  const seen = new Uint8Array(m.length), all = [];
  for (let s = 0; s < m.length; s++) {
    if (!m[s] || seen[s]) continue;
    const list = [s];
    seen[s] = 1;
    for (let q = 0; q < list.length; q++) {
      const k = list[q], i = k % w;
      for (const [ok, o] of [[i > 0, k - 1], [i < w - 1, k + 1], [k >= w, k - w], [k < (h - 1) * w, k + w]]) if (ok && m[o] && !seen[o]) (seen[o] = 1), list.push(o);
    }
    all.push(list);
  }
  return all;
}
/** outlines and holes, along the sides of the squares */
function outlines(m, w, h) {
  const at = (i, j) => (i >= 0 && j >= 0 && i < w && j < h ? m[j * w + i] : 0), next = new Map(), all = [];
  const add = (a, b, c, d) => { const k = b * (w + 1) + a; next.set(k, [...(next.get(k) ?? []), [c, d]]); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!at(i, j)) continue;
    if (!at(i, j - 1)) add(i, j, i + 1, j);
    if (!at(i + 1, j)) add(i + 1, j, i + 1, j + 1);
    if (!at(i, j + 1)) add(i + 1, j + 1, i, j + 1);
    if (!at(i - 1, j)) add(i, j + 1, i, j);
  }
  for (const [k, ways] of next) while (ways.length) {
    const ring = [[k % (w + 1), Math.floor(k / (w + 1))]];
    for (let p = ways.pop(); p && p[1] * (w + 1) + p[0] !== k; p = next.get(p[1] * (w + 1) + p[0])?.pop()) ring.push(p);
    all.push(ring);
  }
  return all;
}
function sum(o) { let s = 0; for (let i = 0; i < o.length; i++) { const [a, b] = [o[i], o[(i + 1) % o.length]]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
/** leaves out points less than `tol` off the line */
function thin(o, tol) {
  const far = o.reduce((b, p, i) => (Math.hypot(p[0] - o[0][0], p[1] - o[0][1]) > Math.hypot(o[b][0] - o[0][0], o[b][1] - o[0][1]) ? i : b), 0);
  const run = (l) => {
    if (l.length < 3) return l;
    const [a, b] = [l[0], l.at(-1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
    let at = 0, d = tol;
    l.forEach((p, i) => { const e = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / len; if (e > d) (at = i), (d = e); });
    return at ? [...run(l.slice(0, at + 1)).slice(0, -1), ...run(l.slice(at))] : [a, b];
  };
  return [...run(o.slice(0, far + 1)).slice(0, -1), ...run([...o.slice(far), o[0]]).slice(0, -1)];
}
