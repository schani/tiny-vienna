/**
 * Walks through the State Hall without a picture: from the square through the portal, up the stairs and to the hall's far end, over all
 * places `Rooms` calls free, and compares each of them with the triangles that are drawn.
 *   node scripts/check_dom.mjs prunksaal
 * Reports how much of the hall one gets to, places where something stands in one's way that is not known to, and floors at another height than drawn.
 */
import { Vector3 } from 'three';
import { layout } from '../src/geometry/prunksaal/inside';
import { FLOOR, HallKit } from '../src/geometry/prunksaal/kit';
import { Rooms } from '../src/geometry/prunksaal/ways';

const k = new HallKit(7); k.only = 'frame'; k.at(0, FLOOR, 0, 0, () => layout(k));
const C = 0.1, X0 = -58, Z0 = -19, W = 990, H = 380, cell = (x: number, z: number) => Math.floor((z - Z0) / C) * W + Math.floor((x - X0) / C);
/** heights of what is drawn over each cell */
const over: Array<number[] | undefined> = new Array(W * H);
for (const p of k.all()) if (p.finish !== 'glass') for (let t = 0; t < p.pos.length; t += 9) {
  const P = p.pos, a = [P[t], P[t + 1], P[t + 2]], u = [3, 4, 5].map((i) => P[t + i] - a[i - 3]), v = [6, 7, 8].map((i) => P[t + i] - a[i - 6]);
  if (Math.min(a[1], P[t + 4], P[t + 7]) > FLOOR + 2) continue;
  const n = Math.max(1, Math.ceil(Math.max(Math.hypot(u[0], u[2]), Math.hypot(v[0], v[2]), Math.hypot(u[0] - v[0], u[2] - v[2]), Math.hypot(...u) / 2, Math.hypot(...v) / 2) / 0.07));
  for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const f = i / n, g = j / n, c = cell(a[0] + u[0] * f + v[0] * g, a[2] + u[2] * f + v[2] * g); if (c >= 0 && c < W * H) (over[c] ??= []).push(a[1] + u[1] * f + v[1] * g); }
}
const rooms = new Rooms(), S = 0.15, start = new Vector3(-29.6, 0.24, 12), key = (p: Vector3) => `${Math.round(p.x / S)},${Math.round(p.z / S)},${p.y > 6.2 ? 1 : 0}`;
const seen = new Map<string, Vector3>([[key(start), start]]), queue = [start];
let steep = 0, one = 0;
while (queue.length) {
  const p = queue.shift()!;
  for (const [dx, dz] of [[S, 0], [-S, 0], [0, S], [0, -S]]) {
    const q = new Vector3(p.x + dx, p.y, p.z + dz);
    if ((q.z > 12.3 && p.y < 6) || rooms.free(q, p) !== true) continue;
    q.y = rooms.under(q) ? rooms.floor(q) : 0.24;
    if (Math.abs(q.y - p.y) > 0.35) { steep++; continue; }
    // what lets one in lets one out
    if (rooms.free(p, q) === false) one++;
    if (!seen.has(key(q))) { seen.set(key(q), q); queue.push(q); }
  }
}
const blocked: string[] = [], bare: string[] = [];
for (const p of seen.values()) {
  if (p.z > 9 && p.y < 6.2) continue;
  let hit = 0, floor = 1e9;
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
    if (i * i + j * j > 5) continue;
    for (const y of over[cell(p.x + i * C, p.z + j * C)] ?? []) { if (y > p.y + 0.42 && y < p.y + 1.75) hit++; if (!i && !j && Math.abs(y - p.y) < Math.abs(floor)) floor = y - p.y; }
  }
  if (hit) blocked.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.z.toFixed(1)}`);
  if (Math.abs(floor) > 0.13) bare.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.z.toFixed(1)}: ${floor > 1e8 ? 'nothing' : floor.toFixed(2)}`);
}
if (process.argv.includes('map')) { // for tuning: how far into the way things reach, by region
  const g = new Map<string, string[]>(); for (const b of blocked) { const [x, y, z] = b.split(' ').map(Number), q = `${Math.floor(x / 3) * 3},${Math.floor(z / 2) * 2},${y > 6.2 ? 1 : 0}`; g.set(q, [...(g.get(q) ?? []), `${x}/${z}`]); }
  for (const [q, l] of [...g].sort()) console.log(q, l.length, l.slice(0, 14).join(' '));
  for (const [x0, x1, z0, z1] of [[-9, 0, -14, 0], [-56, -40, -11, 4], [8, 12, 3, 6], [18.5, 21.7, 1, 6]]) for (let z = z0; z < z1; z += C) console.log(z.toFixed(1).padStart(6), Array.from({ length: Math.round((x1 - x0) / C) }, (_, i) => { const l = over[cell(x0 + (i + 0.5) * C, z + C / 2)], f = x1 < -42 ? rooms.floor(new Vector3(x0 + i * C, 0.24, z)) : FLOOR; return l?.some((y) => y > f + 0.42 && y < f + 1.75) ? '#' : rooms.free(new Vector3(x0 + (i + 0.5) * C, f, z + C / 2), new Vector3(x0 + (i + 0.5) * C, f, z + C / 2)) ? '.' : ' '; }).join(''));
}
const reach = (x: number, z: number, up: number) => [...seen.values()].some((p) => Math.hypot(p.x - x, p.z - z) < 0.3 && (p.y > 6.2 ? 1 : 0) === up);
let missed = 0;
for (const [n, x, z, up] of [['passage', -29.6, 2, 0], ['foot of the stairs', -42.4, -8.4, 0], ['landing', -54, -4, 0], ['before the door', -41.8, 0, 1], ['wing of war', -30, 0, 1], ['oval', 0, 5, 1], ['window of the oval', 0, 15.5, 1], ['far end', 37.5, 0, 1]] as Array<[string, number, number, number]>) {
  const found = reach(x, z, up);
  if (!found) missed++;
  console.log(`${found ? 'reached' : 'NOT REACHED'}  ${n}`);
}
console.log(`${seen.size} places, ${steep} steps too high, ${one} ways one cannot go back, ${blocked.length} where something stands, ${bare.length} where the floor is not as drawn`);
for (const [n, l] of [['stands', blocked], ['floor', bare]] as const) for (let i = 0; i < l.length; i += Math.ceil(l.length / 14)) console.log(`  ${n} ${l[i]}`);
process.exit(blocked.length + bare.length + steep + one + missed ? 1 : 0);
