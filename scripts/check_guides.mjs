import { buildSync, stop } from 'esbuild';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const code = buildSync({
  entryPoints: ['src/geometry/guideposts.ts'],
  format: 'cjs',
  platform: 'node',
  bundle: true,
  write: false,
  logLevel: 'silent',
}).outputFiles[0].text;
const mod = { exports: {} };
new Function('module', 'exports', code)(mod, mod.exports);
const sites = JSON.parse(readFileSync('public/data/streetscape.json')).info.filter((t) => t[3] === 'guidepost');
let arrows = 0,
  cycles = 0;
for (const [x, z] of sites) {
  const boards = mod.exports.directions(x, z);
  assert(boards.length);
  for (const { tx, tz, name, yaw, bike, distance } of boards) {
    assert(name.trim() && (!bike || distance.trim()));
    const d = Math.hypot(tx - x, tz - z);
    assert(d > 10 && Math.abs(Math.cos(yaw) * (tx - x) - Math.sin(yaw) * (tz - z) - d) < 1e-6, name);
    arrows++;
  }
  if (boards[0].bike) cycles++;
}
console.log(sites.length, 'guideposts,', cycles, 'cycle posts,', 2 * arrows, 'lettered sides');
await stop();
process.exit(0);
