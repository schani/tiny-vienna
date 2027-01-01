// Covered walks of the landmarks for the map of life/walkmap.ts, taken from the models themselves: the floor under a roof that somebody can reach
// from the street, and the piers on it. Into `walks` of src/geometry/landmarks/<key>.json, or src/geometry/heroes/walks.json.
//   node scripts/build_walks.mjs [--look <folder>] key …      (all of PLACES without a key; run it again when piers or floors change)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { grow, openModels } from './walk_models.mjs';

/** landmarks with a walk; points in it where only some of what is open counts */
const PLACES = {
  'rathausplatz-2-4': [[-880, -622.5]], 'reichsratsstrasse-5-9': null, 'reichsratsstrasse-11-13': null, 'reichsratsstrasse-15-17': null, 'stadiongasse-1-3': null, 'rathausstrasse-1': null, 'neues-institutsgebaeude': null, 'friedrich-schmidt-platz-8': null,
  'friedrich-schmidt-platz-2': null, 'lichtenfelsgasse-5-7': null, planungshaus: null,
  rathaus: null, ringturm: null, melkerhof: [[-461, -701], [-479, -729], [-480, -692]], 'altes-rathaus': null, schottenstift: [[-441.8, -711.2], [-414.4, -674.7]],
  staatsoper: [[-99.5, 280], [-20.7, 305.7], [-84.5, 372.3]], 'west/Burgtor': null,
  burgtheater: null, 'iconic/w107222887': null, 'iconic/w110548902': null, 'churches/michaelerkirche': null, hofburg: null,
};
/** points in yards that no way leads to in the model, where the way in is from there */
const YARDS = { rathaus: [[-940, -525]], schottenstift: [[-435, -720]], 'altes-rathaus': [[88, -655], [112, -636], [65, -669]] };
/** the map leads through these, too narrow in the model for a body */
const DOORS = { rathaus: [[-925.5, -599], [-936, -550], [-944, -508], [-955, -457]] };
/** metres that a middle keeps from the wall, room it needs to be more than the strip along a front */
const OFF = 0.3, ROOM = 0.5;
const argv = process.argv.slice(2), look = argv[0] === '--look' ? argv.splice(0, 2)[1] : null;
const root = process.cwd(), keys = argv.length ? argv : Object.keys(PLACES);
const { model, city } = await openModels(root);
const out = join(tmpdir(), `walkmap-${process.pid}.mjs`);
await build({ stdin: { resolveDir: join(root, 'src'), contents: `export { buildWalkMap } from './geometry/life/walkmap'; export { hofburgWalks } from './geometry/heroes/hofburgWays';` }, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { buildWalkMap, hofburgWalks } = await import(out);
const T = JSON.parse(await readFile(join(root, 'public/data/traffic.json'), 'utf8'));
// as it is without any walks
const grid = buildWalkMap(city.data, T, [], null, city.roads);
if (look) await mkdir(look, { recursive: true });

for (const key of keys) {
  // several buildings with yards between them, and walls of ordinary houses: drawn from their plan
  if (key === 'hofburg') {
    if (!look) for (const [name, walks] of Object.entries(hofburgWalks())) await put(join(root, 'src/geometry/heroes/walks.json'), name, walks);
    continue;
  }
  const { w, h, x0, z0, RES, wall, cover, floor, others, stand } = await model(key, YARDS[key]);
  const n = w * h, r = (m) => m / RES, solid = new Uint8Array(n);
  for (let k = 0; k < n; k++) solid[k] = grid.get(x0 + ((k % w) + 0.5) * RES, z0 + (Math.floor(k / w) + 0.5) * RES) & 1;
  const reach = grow(stand, w, h, r(0.4));
  for (let k = 0; k < n; k++) if (wall[k]) reach[k] = 0;
  // what stands free on the floor, and what belongs to the building
  const closed = reach.map((v) => 1 - v), body = new Uint8Array(n), islands = [];
  const roofed = grow(cover, w, h, 0);
  for (const cells of parts(closed, w, h)) {
    const [is, js] = [cells.map((k) => k % w), cells.map((k) => Math.floor(k / w))].map((l) => l.reduce(([a, b], v) => [Math.min(a, v), Math.max(b, v)], [1e9, -1]));
    // (a wall that is reached from behind too, because the model leaves out one between neighbours, is long)
    const free = Math.hypot(is[1] - is[0], js[1] - js[0]) * RES < 12 && !cells.some((k) => others[k]);
    if (free && cells.some((k) => roofed[k])) islands.push(cells); else for (const k of cells) body[k] = 1;
  }
  // hedges and the like that only the map knows are not under a roof
  const by = grow(body, w, h, r(OFF)), eaves = grow(cover, w, h, r(1)), field = new Uint8Array(n);
  for (let k = 0; k < n; k++) field[k] = !by[k] && (reach[k] || !body[k]) && (cover[k] || (solid[k] && eaves[k])) ? 1 : 0;
  // The context block at Melkerhof fills even the open yards. Keep
  // only paving reached through the actual gates, never seed a yard
  // behind a closed door. The roof alone gives three disconnected ways.
  if (key === 'melkerhof') for (let k = 0; k < n; k++)
    if (solid[k] && reach[k] && !by[k]) field[k] = 1;
  // strips along the fronts are too narrow to be of interest
  const core = grow(grow(field.map((v) => 1 - v), w, h, r(ROOM)).map((v) => 1 - v), w, h, r(ROOM + 0.05)), floors = new Uint8Array(n);
  const wanted = PLACES[key]?.map(([x, z]) => Math.floor((z - z0) / RES) * w + Math.floor((x - x0) / RES));
  let area = 0;
  for (const cells of parts(core.map((v, k) => v & field[k]), w, h)) {
    if (look && cells.length * RES * RES >= 6) { const k = cells[cells.length >> 1]; console.log('   ', (x0 + (k % w) * RES).toFixed(1), (z0 + Math.floor(k / w) * RES).toFixed(1), (cells.length * RES * RES).toFixed(0)); }
    if (cells.length * RES * RES < 6 || (wanted && !cells.some((k) => wanted.includes(k)))) continue;
    for (const k of cells) floors[k] = 1;
    area += cells.length * RES * RES;
  }
  // over the margin that the map keeps from the front
  const wide = grow(floors, w, h, r(0.8));
  for (let k = 0; k < n; k++) wide[k] = wide[k] && !by[k] && !body[k] ? 1 : 0;
  const near = grow(floors, w, h, r(0.6)), piers = islands.filter((cells) => cells.some((k) => near[k]));
  // walls of the building that the map does not have, but for DOORS
  const known = grow(solid, w, h, r(0.3)), beside = grow(floors, w, h, r(1)), bare = new Uint8Array(n);
  for (let k = 0; k < n; k++) bare[k] = body[k] && wall[k] && beside[k] && !known[k] ? 1 : 0;
  const shutDoor = (k) => DOORS[key]?.some(([x, z]) => Math.hypot(x0 + (k % w) * RES - x, z0 + Math.floor(k / w) * RES - z) < 9);
  piers.push(...parts(bare, w, h).filter((cells) => cells.length > 5 && !cells.some(shutDoor)));
  const levels = [];
  for (let k = 0; k < n; k += 7) if (floors[k] && reach[k]) levels.push(floor[k]);
  levels.sort((a, b) => a - b);
  const rings = (m, tol, least) => outlines(m, w, h).filter((o) => Math.abs(sum(o)) * RES * RES > least).map((o) => thin(o, tol / RES).map(([i, j]) => [+(x0 + i * RES).toFixed(1), +(z0 + j * RES).toFixed(1)]));
  const one = new Uint8Array(n);
  const walks = {
    // the paving of the city lies at 0.27; nothing lower is seen
    y: +Math.max(0.27, levels[levels.length >> 1] ?? 0.27).toFixed(2),
    open: rings(wide, 0.12, 1.5),
    piers: piers.flatMap((cells) => { for (const k of cells) one[k] = 1; const o = rings(one, 0.12, 0.02); for (const k of cells) one[k] = 0; return o.slice(0, 1); }),
  };
  console.log(key.padEnd(26), `${area.toFixed(0)} m²`, 'floor', levels[0], levels[levels.length >> 1], levels.at(-1), 'rings', walks.open.length, 'piers', walks.piers.length, JSON.stringify(walks).length, 'bytes');
  if (look) await writeFile(join(look, `${key.replace(/\W+/g, '_')}.json`), JSON.stringify({ x0, z0, w, h, RES, walks, wall: Buffer.from(wall).toString('base64') }));
  else {
    const own = !key.includes('/') && !(key in { staatsoper: 1 }), file = join(root, own ? `src/geometry/landmarks/${key}.json` : 'src/geometry/heroes/walks.json');
    await put(file, own ? 'walks' : key, walks);
  }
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
