/**
 * node scripts/check_statue_shells.mjs [--far] [id ...] > shells.tsv
 * Inspect the largest first-backface and enclosed sky fractions across
 * eight eye-height views. Open hands and grilles have legitimate holes,
 * isolated wall reliefs are open at the back. This ranks candidates for
 * inspection. The niche and collisions with street umbrellas are tested
 * separately, since the umbrella visible through Grillparzer's coat was
 * a false reading of the monument roof in the aerial survey.
 */
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { shellView } from './shell_view.mjs';

const read = name => readFileSync(new URL('../public/data/' + name, import.meta.url));
const works = JSON.parse(read('statues.json'));
const umbrellas = JSON.parse(read('streetscape.json')).umbrellas.filter(u => !u.on);
const ids = new Set(process.argv.slice(2)), far = ids.delete('--far') && read('statues.bin');
const results = [];
await MeshoptDecoder.ready;

function street(r, xyz, lod) {
  const hits = [];
  for (const p of [r, ...r.also ?? []]) {
    const a = (180 - p.facing) * Math.PI / 180, scale = p.scale ?? r.scale ?? 1;
    const offset = p.y ?? r.y ?? 0;
    if (lod.lo[1] * scale + offset > 3.25 || lod.hi[1] * scale + offset < 2) continue;
    const radius = Math.hypot(Math.max(-lod.lo[0], lod.hi[0]), Math.max(-lod.lo[2], lod.hi[2])) * scale;
    for (const u of umbrellas) {
      if (Math.hypot(u.x - p.x, u.z - p.z) > radius + Math.hypot(u.w, u.d) / 2) continue;
      const dx = p.x - u.x, dz = p.z - u.z;
      const x = dx * Math.cos(u.r) - dz * Math.sin(u.r), z = dx * Math.sin(u.r) + dz * Math.cos(u.r);
      const c = scale * Math.cos(a - u.r), s = scale * Math.sin(a - u.r);
      for (let i = 0; i < xyz.length; i += 3) {
        const h = xyz[i + 1] * scale + offset;
        if (h < 2.05 || h > 3.15) continue;
        if (Math.abs(x + c * xyz[i] + s * xyz[i + 2]) < u.w / 2 - 0.04 &&
            Math.abs(z - s * xyz[i] + c * xyz[i + 2]) < u.d / 2 - 0.04) {
          hits.push([u.x, u.z]);
          break;
        }
      }
    }
  }
  return hits;
}

for (const r of works) {
  if (ids.size && !ids.has(r.id)) continue;
  const l = r.lods[far ? 1 : 0];
  if (!l.i) continue;
  const bin = statueBytes(far ? far.subarray(l.off) : read('statues/' + r.id + '.bin'), l);
  const pos = new Int16Array(bin, 0, l.n * 4), xyz = new Float32Array(l.n * 3);
  const indices = new (l.wide ? Uint32Array : Uint16Array)(bin, l.n * 16, l.i);
  for (let i = 0; i < l.n; i++) for (let j = 0; j < 3; j++) xyz[3 * i + j] = pos[4 * i + j] * l.s + l.c[j];
  const extent = Math.hypot(...l.hi.map((v, j) => v - l.lo[j]));
  const target = l.hi.map((v, j) => (v + l.lo[j]) / 2);
  const height = (1.6 - (r.y ?? 0)) / (r.scale ?? 1);
  const distance = 1.27 * extent;
  const fov = 2 * Math.asin(0.55 * extent / Math.hypot(distance, target[1] - height)) * 180 / Math.PI;
  let back = 0, holes = 0, direction = 0, niche = 0;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const eye = [target[0] + distance * Math.sin(a), height, target[2] + distance * Math.cos(a)];
    const v = shellView(xyz, indices, eye, target, { fov });
    if (v.back / v.pixels > back) { back = v.back / v.pixels; direction = i * 45; }
    holes = Math.max(holes, v.largest / Math.max(1, v.pixels + v.holes));
  }
  if (r.id === 'grillparzer-architektur') {
    // This 45 cm square is entirely inside the conch even from the sides.
    for (const x of [-2, 0, 2]) {
      const v = shellView(xyz, indices, [x, 1.6, 9], [0, 4.1, 0.05], { size: 96, fov: 2.8 });
      niche += v.mask.length - v.pixels + v.back;
    }
    // Either side of the plinth, the dado also has to stop every ray.
    for (const x of [-0.8, 0.8]) {
      const v = shellView(xyz, indices, [x, 1.6, 9], [x, 0.9, 0.42], { size: 48, fov: 2 });
      niche += v.mask.length - v.pixels + v.back;
    }
    if (niche) process.exitCode = 1;
  }
  const hits = street(r, xyz, l);
  if (hits.length) process.exitCode = 1;
  results.push({ id: r.id, back, direction, holes, niche, hits });
}
console.log('id\tback_pct\tdegrees\tlargest_hole_pct\tbad_niche_rays\tumbrella_centres');
for (const r of results.sort((a, b) => b.back - a.back))
  console.log([r.id, (100 * r.back).toFixed(2), r.direction, (100 * r.holes).toFixed(2), r.niche, JSON.stringify(r.hits)].join('\t'));
