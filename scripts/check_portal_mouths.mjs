// Run after check_through_ways.mjs with the same mesh directory. A centre
// ray misses a triangle hanging across a corner of a shop window. Clip
// the actual shop, sign and awning triangles against the full opening.
import { readFileSync, openSync, readSync, closeSync } from 'node:fs';
import { ceiling, springOf } from '../src/geometry/portalSection.ts';
import { join } from 'node:path';

const dir = process.argv[2];
const routes = JSON.parse(readFileSync('src/geometry/throughWays.json'));
const labels = JSON.parse(readFileSync(join(dir, 'passages.json')));
const mouths = [];
for (const [id, way] of routes.entries()) {
  if (way.approved !== true && !process.argv.includes('--audit-all')) continue;
  if (way.barrier === 'grating') continue;
  for (const reverse of [false, true]) {
    if (reverse && (way.joins || way.grille)) continue;
    const [[x, z], [u, v]] = reverse ? way.path.slice().reverse() : way.path;
    const l = Math.hypot(u - x, v - z);
    const half = way.width / 2;
    const crown = ceiling(way);
    const head = way.skylight ? crown - 0.12 : way.finish === 'zwettl' || way.joins || way.arcade ? crown : springOf(way);
    mouths.push({ head, id, name: way.osm + (reverse ? 'b' : 'a'), x, z, dx: (u - x) / l, dz: (v - z) / l, half, crown, clashes: new Set(), blocked: new Set() });
  }
}

function clip(poly, axis, sign, limit) {
  const out = [];
  for (let i = 0; i < poly.length; ++i) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const p = sign * (a[axis] - limit), q = sign * (b[axis] - limit);
    if (p >= 0) out.push(a);
    if ((p >= 0) !== (q >= 0)) out.push(a.map((x, k) => x + (b[k] - x) * p / (p - q)));
  }
  return out;
}

const buffer = Buffer.alloc(40 * 16384);
const floats = new Float32Array(buffer.buffer), words = new Uint32Array(buffer.buffer);
const fd = openSync(join(dir, 'passages.bin'), 'r');
// Group nearby mouths by parcel. Only a street or courtyard door needs
// a closed perimeter. A side link can enter another hall along its axis.
const parcel = new Map();
for (const m of mouths) {
  const way = routes[m.id];
  if (way.arcade || way.joins) continue;
  for (const name of way.houses) {
    if (!parcel.has(name)) parcel.set(name, []);
    parcel.get(name).push(m);
  }
}
const near = labels.map(([, , , name, , mode]) => mode !== 1 && /shop|sign|awning|vordach|letter/i.test(name));
for (;;) {
  const size = readSync(fd, buffer);
  if (!size) break;
  if (size % 40) throw Error('Incomplete triangle');
  for (let i = 0; i < size / 4; i += 10) {
    const owner = words[i + 9];
    const [label, building, , , , mode] = labels[owner];
    if (mode === 1) continue;
    const candidates = near[owner] ? mouths : parcel.get(building || label);
    if (!candidates) continue;
    const x0 = Math.min(floats[i], floats[i+3], floats[i+6]), x1 = Math.max(floats[i], floats[i+3], floats[i+6]);
    const z0 = Math.min(floats[i+2], floats[i+5], floats[i+8]), z1 = Math.max(floats[i+2], floats[i+5], floats[i+8]);
    for (const m of candidates) {
      const r = m.half + 2;
      if (m.clashes.has(owner) || x0 > m.x+r || x1 < m.x-r || z0 > m.z+r || z1 < m.z-r) continue;
      // Test the whole clear rectangle up to the springing, leaving
      // room only for the folded leaves and their metal handles.
      const half = m.half - (near[owner] ? 0.005 : 0.18);
      const y = near[owner] ? m.crown : m.head - 0.04;
      let poly = [i, i+3, i+6].map((k) => {
        const x = floats[k]-m.x, z = floats[k+2]-m.z;
        return [x*m.dz-z*m.dx, floats[k+1], x*m.dx+z*m.dz];
      });
      // 5a has one shut leaf. Shop windows must still clear both halves.
      const limit = !near[owner] && routes[m.id].finish === 'domherren' && m.name.endsWith('a') ? -0.03 : half;
      // The Singerstraße enamel plaque occupies the right-hand reveal.
      const right = near[owner] && routes[m.id].finish === 'singer' && m.name.endsWith('a') ? 3.31 : half;
      for (const [k, a, b] of [[0, -right, limit], [1, 0.32, y], [2, near[owner] ? -2 : -0.65, 0.4]]) {
        poly = clip(clip(poly, k, 1, a), k, -1, b);
        if (!poly.length) break;
      }
      if (poly.length) (near[owner] ? m.clashes : m.blocked).add(owner);
    }
  }
}
closeSync(fd);
let bad = 0;
for (const m of mouths) if (m.clashes.size) {
  bad++;
  console.error(m.id, m.name, [...m.clashes].map((o) => labels[o][1] + '/' + labels[o][3]).join(', '));
}
console.log(mouths.length, 'mouths,', bad, 'overlap shops');
const blocked = mouths.filter((m) => m.blocked.size);
for (const m of blocked) console.error(m.id, m.name, 'blocked', [...m.blocked].map((o) => labels[o][3]).join(', '));
console.log(blocked.length, 'blocked opening rectangles');
if (bad || blocked.length) process.exitCode = 1;
// Surveyed gate axes, independent of the walking centre lines. Front plans
// give distances from the left corner as seen from the street. Test both
// jambs where the lining actually crosses the face, including oblique ways.
const portals = [
  // The rear wall at the bend at Blutgasse 3 is only 2.384 m across.
  // Leave 15 cm at each return for the stone jamb and its foot.
  ['r2253272', [337.32, -160.78], [338.57, -162.81], 2.384, [1.192], 1.042, 3.31],
  // stephansplatz.ts N6, arcade() in stephansplatzPieces.ts. Under the
  // panelled transom the clear opening is rectangular, 2.50 x 3.10 m.
  ['r1541661', [275.7, -298.27], [326.52, -275.11], 55.9, [27.7, 38.35], 1.25, 3.10],
  // N5, portal(1.72, 4.62). Stone surrounds take 75 cm on each side.
  ['r2253273', [319.84, -269.57], [298.22, -227.67], 47.1, [16.39, 30.23], 0.97, 3.57],
  // N4, ordenHall(). Five arches with a separate corner café.
  ['r20567', [298.22, -227.67], [285.81, -203.92], 26.8, [3.1, 7, 10.95, 14.65, 18.5], 0.875, 2.475],
];
let displaced = 0;
for (const [house, [a, b], [u, v], length, axes, radius, top] of portals) {
  const l = Math.hypot(u-a, v-b), c = (u-a)/l, s = (v-b)/l;
  for (const m of mouths) {
    if (!routes[m.id].houses.includes(house)) continue;
    const d = (m.z-b)*c - (m.x-a)*s;
    const at = (m.x-a)*c + (m.z-b)*s;
    if (Math.abs(d)>1.2 || at<0 || at>l) continue;
    const cross = m.dz*c - m.dx*s;
    const centre = at - d*(m.dx*c + m.dz*s)/cross;
    const half = m.half / Math.abs(cross);
    // The front follows the chord of the surveyed edges. Allow 2 cm
    // for the plan's rounded coordinates and the mitre at an edge join.
    if (m.crown <= top+0.02 && axes.some((axis) => Math.abs(centre - axis*l/length)+half <= radius+0.02)) continue;
    console.error(m.name, house, 'outside portal', centre.toFixed(2), 'half-width', half.toFixed(2));
    displaced++;
  }
}
if (displaced) process.exitCode = 1;
