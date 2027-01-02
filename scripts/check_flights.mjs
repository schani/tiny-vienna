// Measure the flight at 41 points across its width, on the relief used in the page.
// node scripts/check_flights.mjs [--before]  (--before: the old Neue Burg on level paving)
// Frame: origin, turn, centre, outside edge, half width, landing, number of rises.
// Negative outside edge for flights facing the back of a building.
import { readFile } from 'node:fs/promises';
import { relief } from './relief.mjs';
import { inflateRawSync } from 'node:zlib';
const { ground, base } = await relief(process.cwd());
const bytes = await readFile('public/data/steps.bin'), n = 4 + bytes.readUInt32LE(0);
const body = inflateRawSync(bytes.subarray(n)), maps = new Map();
let at = 0;
for (const head of JSON.parse(bytes.subarray(4, n))) {
  const { w, h, key } = head, cells = new Uint16Array(body.buffer, body.byteOffset + at, w * h);
  at += cells.byteLength;
  for (let i = w; i < cells.length; i++) cells[i] += cells[i - w];
  maps.set(key, { ...head, cells });
}
const feet = JSON.parse(await readFile('src/geometry/heroes/neueBurgFeet.json'));
const burg = [-379.86, 72.92, Math.atan2(0.66628, 0.74571)];
const museum = Math.atan2(0.66562, 0.74629);
const before = process.argv.includes('--before');
const rows = [
  ['neueBurg', burg, 0, 58.8, 10.4, 2.2, 13, 'garden'],
  ['neueBurg', burg, -40.3, 50, 2.7, 2.2, 13, 'west'],
  ['neueBurg', burg, 40.3, 50, 2.7, 2.2, 13, 'east'],
  ['neueBurg', burg, 0, -23.44, 9.4, 2.2, 12, 'square'],
  ['khm', [-622.196, 247.351, museum + Math.PI], 0, 26.5, 9.7, 1.2, 6],
  ['nhm', [-746.135, 107.431, museum], 0, 26.5, 9.7, 1.2, 6],
  ['universitaet', [-732, -780, Math.PI / 2 - 11.2107 * Math.PI / 180], 0.39, 70.18, 8, 3.02, 17],
  ['burgtheater', [-637.853, -467.637, Math.atan2(-0.9816, -0.1911)], 0, before ? 38 : 40.52, 11, 0.659, ...(before ? [3] : [9, '', 0.153, 0.42])],
  ['dominikanerkirche', [659.748, -312.345, Math.atan2(-0.782872, -0.622183)], 0, 6, 3, 2.6, 13],
  ['west/Akademie der bildenden Künste', [-350.25, 492.5, Math.atan2(17.8, -53.5)], 0, 4.94, (Math.hypot(53.5, 17.8) - 5.1) / 16 * 1.42, 1.9, 10],
  ['parlament', [-800.203, -210.275, 78.809 * Math.PI / 180], 0, 29.36, 23, 0.55, 9, '', 0.2, 0.37],
  ['boerse', [-271.935, -1035.24, -2.538903544589597], 0, 5.86, 11, 1.8, 17, '', 0.15, 0.36],
  ['boerse', [-271.935, -1035.24, -2.538903544589597], 0, -102.24, 11, 1.8, 17, '', 0.15, 0.34],
  ['justizpalast', [-916.16, -65.805, 2.296178844979287], 0, 13.89, 6, 0.80, 13, '', 0.15, 0.42],
];
const cm = (v) => Math.round(v * 100);
for (const [key, [x, z, a], u, v, width, top, count, name, fixed, run] of rows) {
  const m = maps.get(key), own = base(m?.record ?? 'w1105055548');
  const c = Math.cos(a), s = Math.sin(a);
  const point = (l, d) => [x + (u + l) * c + (v - Math.sign(v) * d) * s, z - (u + l) * s + (v - Math.sign(v) * d) * c];
  const street = (l, d = 0) => ground(...point(l, d)) + 0.2 - own;
  const offsets = Array.from({ length: 41 }, (_, i) => (i / 20 - 1) * width);
  const measured = name && !before;
  const foot = measured ? (feet[name][0] + feet[name][1]) / 2 : key === 'khm' || key === 'nhm' ? 0.15 : 0.2;
  const rise = fixed ?? (top - foot) / (measured ? Math.round((top - foot) / 0.154) : count);
  const first = offsets.map((l) => {
    // Flights that continue below grade lose lower courses on the uphill side.
    if (!before && key.startsWith('west/')) {
      const y = top - 9 * (0.173 - (l / width + 1) * 0.0055);
      return y - street(l) + Math.min(0, street(l) - 0.2) * Math.max(0, (0.36 - y) / 0.16);
    }
    const lowest = fixed ? top - (count - 1) * rise : foot + rise;
    for (let i = 0; i < count; i++) {
      const exposed = lowest + i * rise - street(l, i * (run ?? 0));
      if (exposed > 0.001 || !fixed) return exposed;
    }
    return 0;
  });
  const route = [];
  if (m && !before) for (let i = -20; i <= 220; i++) {
    const [X, Z] = point(0, i * 0.05), I = Math.floor((X - m.x) / m.res), J = Math.floor((Z - m.z) / m.res);
    const cell = I < 0 || J < 0 || I >= m.w || J >= m.h ? 0 : m.cells[J * m.w + I];
    if (cell === 2 && route.length) break;
    if (cell > 2 && cell !== route.at(-1)) route.push(cell);
    if (cell >= 2010 + cm(top) - 1) break;
  }
  const issues = first.filter((d) => d > 0.2001 || d < 0.0799 || Math.abs(d - rise) > 0.05);
  console.log(key, name ?? '', ...point(0, 0).map((q) => q.toFixed(1)), 'rise cm', cm(rise), 'first', cm(Math.min(...first)), cm(Math.max(...first)), 'outside tolerance', issues.length, '/41', ...(before ? [] : ['map cm', route.map((v) => v - 2010).join(',')]));
}
process.exit(0);
