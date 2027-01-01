// node scripts/check_through_ways.mjs <scratch directory> [--reuse]
// Walk the actual rendered corridors in addition to testing the collision
// raster in check_gates. The first hit can be a false rear door, a shop
// added after cutting a front, or an independent wall at the next parcel.
import { BLUT_HOUSE, blutFloor, blutPoint } from '../src/geometry/blutYard.ts';
import { mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
const ways = JSON.parse(readFileSync('src/geometry/throughWays.json')).filter((way) => way.approved === true);
const dir = resolve(process.argv[2]);
const models = ['passages'];
const extra = ['landmarks/dominikanerhof', BLUT_HOUSE];
if (!process.argv.includes('--reuse')) {
  mkdirSync(dir, { recursive: true });
  const ids = [...new Set(ways.flatMap((w) => w.houses))];
  execFileSync(
    process.execPath,
    ['--max-old-space-size=630', 'scripts/check_open_shapes.mjs', dir, '--collect', 'passages', ...extra, ...ids],
    {
      stdio: 'inherit',
    },
  );
  execFileSync('g++', ['-std=c++17', '-O2', 'scripts/open_shapes.cpp', '-o', join(dir, 'scan')], { stdio: 'inherit' });
}
const labels = new Set(JSON.parse(readFileSync(join(dir, 'passages.json'))).map((r) => r[1] || r[0]));
for (const name of [...extra, ...ways.flatMap((w) => w.houses)]) if (!labels.has(name)) throw Error('Missing ' + name);
const rays = [];
const street = {
  path: [
    [684.91, -210.58],
    [672.19, -218.51],
  ],
  osm: '104939933',
};
for (const { path, osm, grille, barrier, finish } of [...ways, street]) {
  if (barrier) {
    const [[x, z], [u, v]] = path,
      l = Math.hypot(u - x, v - z);
    for (const offset of [-0.55, 0, 0.55]) {
      const at = (d) => [u + (d * (u - x) - offset * (v - z)) / l, 0.98, v + (d * (v - z) + offset * (u - x)) / l];
      rays.push({ osm, i: 1, kind: 'gate', a: at(-0.32), b: at(0.32) });
    }
  }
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
      const at = (t, y, s = side) => [x + t * dx - s * dz, y, z + t * dz + s * dx];
      for (const y of [0.75, 1.4, 1.95]) {
        if (finish === 'domherren') {
          const lane = 0.43 + side, shut = side - 0.46;
          rays.push({ osm, i, kind: 'walk', a: at(-0.68, y, lane), b: at(1.2, y, lane) });
          rays.push({ osm, i, kind: 'gate', a: at(-0.35, y, shut), b: at(0.35, y, shut) });
        }
        rays.push({
          osm,
          i,
          kind: 'walk',
          a: at(finish === 'domherren' ? 1.2 : i === 1 ? -0.68 : barrier ? 0.45 : 0, y),
          b: at(i === path.length - 1 ? l + 0.68 : barrier ? l - 0.45 : l, y),
        });
      }
      if (barrier === 'grating' || osm === street.osm) continue;
      for (let t = 0.3; t < l - 0.2; t += 0.5) {
        rays.push({ osm, i, kind: 'roof', a: at(t, 1.85), b: at(t, 6) });
        rays.push({ osm, i, kind: 'floor', a: at(t, 0.45), b: at(t, 0.1) });
      }
    }
  }
}
// The upper gallery and its nine steps turn in the Blutgasse yard.
// Probe at the shared walking height, in the unraised building mesh.
for (const side of [-0.29, 0, 0.29]) {
  for (const [i, [x, z]] of [
    ...Array.from({ length: 9 }, (_, k) => blutPoint(side, -5.1 + ((k + 0.5) * 4.43) / 9)),
    ...Array.from({ length: 18 }, (_, k) => blutPoint(0.1 + k * 0.5, side)),
  ].entries()) {
    const y = blutFloor(x, z);
    if (y === undefined) throw Error('Missing Blutgasse walking surface');
    rays.push({ osm: '345867064', i, kind: 'floor', a: [x, y + 0.045, z], b: [x, y - 0.045, z] });
    rays.push({ osm: '345867064', i, kind: 'walk', a: [x, y + 0.09, z], b: [x, y + 1.95, z] });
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
