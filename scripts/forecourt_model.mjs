// Build the model half of check_forecourts.py. Work on one building per process
// so that the decoded landmarks can be released between sites.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { openModels } from './walk_models.mjs';
import { relief } from './relief.mjs';

const [folder, site] = process.argv.slice(2);
const places = {
  neueBurg: [-401, 52, 72, 'w1105055548'],
  parlament: [-800, -210, 102], burgtheater: [-639, -468, 92],
  staatsoper: [-68, 312, 88, 'w1022714396'],
  albertina: [-153, 178, 76, 'w1039289518'],
  khm: [-609, 263, 116], nhm: [-759, 93, 116],
  universitaet: [-732, -780, 102], rathaus: [-939, -527, 121],
  boerse: [-245, -996, 88], justizpalast: [-947, -38, 88],
};
if (!places[site]) throw Error('Expected one of ' + Object.keys(places).join(', '));
const [cx, cz, radius, record] = places[site];
const root = process.cwd(), { base, ground } = await relief(root);
const { model, tmp } = await openModels(root);
const { tris, ids } = await model(site === 'albertina' ? 'staatsoper' : site, [], true);
const res = 0.25, n = 2 * radius / res, x = cx - radius, z = cz - radius;
const datum = base(record ?? [...ids][0]);
const roof = new Float32Array(n * n).fill(-Infinity);
const street = new Float32Array(n * n);
for (let k = 0; k < n * n; k++) {
  street[k] = ground(x + (k % n + 0.5) * res, z + (Math.floor(k / n) + 0.5) * res) + 0.2 - datum;
}
for (const [a, b, c] of tris) {
  const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2];
  const det = ux * vz - uz * vx;
  if (Math.abs(det) < 1e-7) continue;
  const low = (d, origin) => Math.max(0, Math.ceil((Math.min(a[d], b[d], c[d]) - origin) / res - 0.5));
  const high = (d, origin) => Math.min(n - 1, Math.floor((Math.max(a[d], b[d], c[d]) - origin) / res - 0.5));
  const i0 = low(0, x), i1 = high(0, x), j0 = low(2, z), j1 = high(2, z);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const dx = x + (i + 0.5) * res - a[0], dz = z + (j + 0.5) * res - a[2];
    const u = (dx * vz - dz * vx) / det, v = (ux * dz - uz * dx) / det;
    if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
    const k = j * n + i, h = a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]);
    roof[k] = Math.max(roof[k], h - street[k]);
  }
}
await mkdir(folder, { recursive: true });
await writeFile(join(folder, site + '.json'), JSON.stringify({ x, z, n, res, datum }));
await writeFile(join(folder, site + '.f32'), new Uint8Array(roof.buffer));
await writeFile(join(folder, site + '.street'), new Uint8Array(street.buffer));
await rm(tmp, { recursive: true, force: true });
process.exit(0);
