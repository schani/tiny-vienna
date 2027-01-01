// node scripts/check_through_ways.mjs <scratch directory> [--reuse]
// Walk the actual rendered corridors in addition to testing the collision
// raster in check_gates. The first hit can be a false rear door, a shop
// added after cutting a front, or an independent wall at the next parcel.
import { mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
const ways = JSON.parse(readFileSync('src/geometry/throughWays.json'));
const dir = resolve(process.argv[2]);
const models = ['passages'];
if (!process.argv.includes('--reuse')) {
  mkdirSync(dir, { recursive: true });
  const ids = [...new Set(ways.flatMap((w) => w.houses))];
  execFileSync(process.execPath, ['--max-old-space-size=630', 'scripts/check_open_shapes.mjs', dir, '--collect', 'passages', ...ids], {
    stdio: 'inherit',
  });
  execFileSync('g++', ['-std=c++17', '-O2', 'scripts/open_shapes.cpp', '-o', join(dir, 'scan')], { stdio: 'inherit' });
}
const labels = new Set(JSON.parse(readFileSync(join(dir, 'passages.json'))).map((r) => r[1] || r[0]));
for (const name of ways.flatMap((w) => w.houses)) if (!labels.has(name)) throw Error('Missing ' + name);
const rays = [];
for (const { path, osm, grille } of ways) {
  if (grille) {
    const [x, z] = path.at(-1);
    rays.push({ osm, i: path.length, kind: 'gate', a: [x, 0.98, z], b: [grille[0], 0.98, grille[1]] });
  }
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i],
      l = Math.hypot(u - x, v - z);
    const dx = (u - x) / l,
      dz = (v - z) / l;
    for (const side of [-0.38, 0, 0.38]) {
      const at = (t, y) => [x + t * dx - side * dz, y, z + t * dz + side * dx];
      for (const y of [0.75, 1.4, 1.95]) {
        rays.push({ osm, i, kind: 'walk', a: at(i === 1 ? -0.68 : 0, y), b: at(i === path.length - 1 ? l + 0.68 : l, y) });
      }
      for (let t = 0.3; t < l - 0.2; t += 0.5) {
        rays.push({ osm, i, kind: 'roof', a: at(t, 1.85), b: at(t, 6) });
        rays.push({ osm, i, kind: 'floor', a: at(t, 0.45), b: at(t, 0.1) });
      }
    }
  }
}
// In --visible the result retains unobstructed rays. Back=1 with
// depth zero isolates the forward segment, without the rim survey.
const input = rays.map(({ a, b }, i) => [0, i, 0, ...b, ...a, 1, 1, 0, 1].join(' ')).join('\n');
const raw = execFileSync(join(dir, 'scan'), ['--visible', ...models], { input, encoding: 'utf8', cwd: dir });
const clear = new Set(
  raw
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((l) => +l.split(' ')[1]),
);
const failed = new Map();
for (const [j, r] of rays.entries())
  if (clear.has(j) !== (r.kind === 'walk')) {
    const key = r.osm + ' ' + r.i + ' ' + r.kind;
    failed.set(key, (failed.get(key) ?? 0) + 1);
  }
for (const [k, n] of failed) console.log(k, n);
console.log(ways.length, 'halls,', rays.length, 'rays,', failed.size, 'failed groups');
if (failed.size) process.exitCode = 1;
