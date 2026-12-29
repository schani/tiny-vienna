// Where a model leaves the ground open under its roof, against the map of life/walkmap.ts: floor that one can reach from the street with a
// body of 0.4 m, and what of it the map takes for solid. node scripts/survey_walks.mjs <out folder> [landmark or heroes/module:only …]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { deflateSync, crc32 } from 'node:zlib';
import { join } from 'node:path';
import { openModels } from './walk_models.mjs';
import { landmarkWalks } from './walks.mjs';

const [out, ...keys] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const { model, city } = await openModels(process.cwd());
const file = join(out, 'grid.mjs');
await build({ stdin: { resolveDir: join(process.cwd(), 'src'), contents: `export { buildWalkMap } from './geometry/life/walkmap';` }, bundle: true, format: 'esm', platform: 'node', outfile: file, logLevel: 'error' });
const { buildWalkMap } = await import(file);
const T = JSON.parse(await readFile('public/data/traffic.json', 'utf8'));
const walks = Object.values(await landmarkWalks(process.cwd()));
const grid = buildWalkMap(city.data, T, [], null, city.roads, walks);

function png(name, w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const part = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, c]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head.set([8, 2, 0, 0, 0], 8);
  return writeFile(name, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(raw)), part('IEND', Buffer.alloc(0))]));
}
for (const key of keys) {
  const t0 = performance.now();
  const m = await model(key).catch((e) => console.log(key, 'FAILED', String(e).slice(0, 160)));
  if (!m) continue;
  const { w, h, x0, z0, RES, wall, cover, reach, floor } = m, rgb = Buffer.alloc(w * h * 3, 235);
  let open = 0, shut = 0, high = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i, x = x0 + (i + 0.5) * RES, z = z0 + (j + 0.5) * RES, solid = grid.get(x, z) & 1;
    let c = solid ? [205, 200, 195] : [240, 240, 240];
    if (cover[k] && reach[k]) { solid ? shut++ : open++; c = solid ? [235, 110, 90] : [120, 200, 130]; if (floor[k] > 0.4) high++; }
    else if (reach[k] && solid) c = [250, 215, 150];
    if (wall[k]) c = solid ? [60, 60, 60] : [40, 60, 200];
    rgb.set(c, k * 3);
  }
  console.log(key.padEnd(28), `covered and within reach: free ${(open * RES * RES).toFixed(0)} m², solid on the map ${(shut * RES * RES).toFixed(0)} m², floor over 0.4: ${(high * RES * RES).toFixed(0)} m²`, Math.round(performance.now() - t0), 'ms', x0.toFixed(0), z0.toFixed(0), w, h);
  await png(join(out, `${key.replace(/\W+/g, '_')}.png`), w, h, rgb);
}
process.exit(0);
