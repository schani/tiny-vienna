// Trees and street furniture off the level of the streets: on the quays, on the Mölkerbastei, in the loop of the Schottentor. Writes how far each stands
// below or over the street: `off` of a tree in innere-stadt.json, the list `off` [x, z, metres] in streetscape.json with the things around them.
// After scripts/settle_water.py and whenever a river, the bastion or the loop changes:   node scripts/settle_off.mjs
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd(), dir = join(root, 'src/geometry/landmarks'), out = join(tmpdir(), `off-${process.pid}.mjs`);
const file = (n) => join(root, 'public/data', n), json = async (f) => JSON.parse(await readFile(f, 'utf8'));
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
await build({
  stdin: { resolveDir: join(root, 'src'), contents: `export { belowAt, loadBelow } from './geometry/below'; export { groundHeight, loadTerrain, trueGroundUnder } from './geometry/terrain';` },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
});
const M = await import(out);
const [city, ss] = await Promise.all([json(file('innere-stadt.json')), json(file('streetscape.json'))]);
await M.loadTerrain();
const byId = new Map(city.buildings.map((b) => [b.id, [b]]));
M.trueGroundUnder(await Promise.all((await readdir(dir)).filter((f) => f.endsWith('.json')).map(async (f) => {
  const { replaces, base, cuts } = await json(join(dir, f));
  return { key: f.slice(0, -5), records: (replaces ?? []).flatMap((id) => byId.get(id) ?? []), base, cuts };
})));
await M.loadBelow();
/** 0 on the street; nobody puts a lamp into a subway */
const off = (x, z) => {
  const at = M.belowAt(x, z);
  if (!at || at.kind === 'water' || at.kind === 'wall') return 0;
  const by = at.y - 0.2 - M.groundHeight(x, z);
  return Math.abs(by) > 0.25 ? Math.round(by * 100) / 100 : 0;
};
// the tree register lacks the chestnuts in the priory garden behind the Dominican church; the orthophoto shows their crowns
for (const [x, z, r, h, col] of [[710.5, -279.5, 4.2, 11.8, '#6f9c4b'], [717.2, -273.4, 4.6, 12.4, '#7aa552'], [712.8, -270.6, 3.8, 10.9, '#688f46'], [718.6, -264.2, 4, 11.5, '#74a04e']])
  if (!city.trees.some((t) => t.x === x && t.z === z)) city.trees.push({ x, z, r, h, conifer: false, col });
let trees = 0;
for (const t of city.trees) {
  delete t.off;
  const by = off(t.x, t.z);
  if (by) (t.off = by), trees++;
}
const spots = [];
for (const [key, list] of Object.entries(ss)) {
  if (!Array.isArray(list) || key === 'off' || key === 'sources') continue;
  for (const it of list) {
    // hung lamps have their place at the end of the numbers
    const [x, z] = Array.isArray(it) ? it.filter((v) => typeof v === 'number') : [it.x, it.z];
    if (Number.isFinite(x) && Number.isFinite(z)) spots.push([x, z, off(x, z), key]);
  }
}
const low = spots.filter((s) => s[2]);
// their neighbours on the street as well, or these would follow them down
const near = spots.filter((s) => !s[2] && low.some((l) => Math.hypot(l[0] - s[0], l[1] - s[1]) < 9));
ss.off = [...low, ...near].map(([x, z, by]) => [x, z, by]);
const count = {};
for (const s of low) count[s[3]] = (count[s[3]] ?? 0) + 1;
console.log(trees, 'trees,', low.length, 'things off the street', count, '- and', near.length, 'beside them');
await Promise.all([writeFile(file('innere-stadt.json'), JSON.stringify(city)), writeFile(file('streetscape.json'), JSON.stringify(ss))]);
process.exit(0);
