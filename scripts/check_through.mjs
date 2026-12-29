// Steps the clock and counts people who stand or walk inside a vehicle, parked or under way, as somebody in the street would see it.
// node scripts/check_through.mjs [seconds] [x,z,r ...]   (from the project folder)
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { landmarkWalks } from './walks.mjs';

const [seconds = '40', ...places] = process.argv.slice(2);
const root = process.cwd();
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
const out = join(tmpdir(), `through-${process.pid}.mjs`);
await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `export * from './geometry/life/people'; export { buildWalkMap } from './geometry/life/walkmap'; export { buildTraffic } from './geometry/life/traffic'; export { buildTrams } from './geometry/life/trams';
      export { setLifeView } from './geometry/life/kit'; export { loadTerrain } from './geometry/terrain'; export { road } from './geometry/life/road'; export { VEHICLES } from './geometry/life/vehicles'; export { SCENE_SPOTS } from './geometry/scenes/folk';`,
  },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
});
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, data: [], width: 1 }), set: () => true }), style: {} }), createElementNS: () => ({ style: {} }) };
const M = await import(out);
const json = async (n) => JSON.parse(await readFile(join(root, 'public/data', n)));
const [data, T, statues, ss, rd] = await Promise.all(['innere-stadt.json', 'traffic.json', 'statues.json', 'streetscape.json', 'roads-detail.json'].map(json));
await M.loadTerrain();
const grid = M.buildWalkMap(data, T, statues, ss, rd, Object.values(await landmarkWalks(root)));
const traffic = await M.buildTraffic(T, grid), trams = await M.buildTrams(T);
traffic.fence(grid);
for (const { x, z, r } of Object.values(M.SCENE_SPOTS).flat()) grid.stampCircle(x, z, r, 1);
const crowd = await M.buildCrowd(T, grid, 4800, (o) => (traffic.movers(o), trams.movers(o)), M.road);
M.road.people = crowd.occupied;

const spots = (places.length ? places : ['184,-300,60']).map((p) => p.split(',').map(Number));
let at = spots[0];
M.setLifeView((x, z, r) => Math.hypot(x - at[0], z - at[1]) < at[2] + r, false, 13);
const DT = 1 / 60;
/** middle, heading, half length, half width of what is drawn */
const box = (r) => {
  if (r.cars) return r.cars.flatMap((c) => {
    const i = c.slot * 16, m = c.mesh.m;
    if (!m[i + 15]) return [];
    const yaw = Math.atan2(m[i + 8], m[i + 10]), on = c.at - (c.front + c.rear) / 2;
    return [[m[i + 12] + Math.sin(yaw) * on, m[i + 14] + Math.cos(yaw) * on, yaw, Math.max(0.5, (c.rear - c.front) / 2), 1.2]];
  });
  if (r.kind === 'fiaker') {
    const h = traffic.horses, C = traffic.coaches;
    const [a, b] = [0, 1].map((k) => { const o = r.slots[k] * 16; return [h.m[o + 12], h.m[o + 14], h.m[o + 8], h.m[o + 10]]; });
    const c = r.slots[2] * 16, m = C.m, yaw = Math.atan2(m[c + 8], m[c + 10]), hy = Math.atan2(a[2], a[3]);
    return [[(a[0] + b[0]) / 2 + Math.sin(hy) * 0.3, (a[1] + b[1]) / 2 + Math.cos(hy) * 0.3, hy, 1.3, 0.7], [m[c + 12] + Math.sin(yaw) * 0.95, m[c + 14] + Math.cos(yaw) * 0.95, yaw, 1.6, 0.8]];
  }
  const v = M.VEHICLES[r.kind], on = (v.front - v.rear) / 2;
  return [[r.x + Math.sin(r.yaw) * on, r.z + Math.cos(r.yaw) * on, r.yaw, (v.front + v.rear) / 2, v.half]];
};
const still = traffic.parked.map((p) => ({ name: `parked ${p.kind}`, id: `${p.x.toFixed(1)},${p.z.toFixed(1)}`, b: [p.x, p.z, p.yaw, (M.VEHICLES[p.kind].front + M.VEHICLES[p.kind].rear) / 2, M.VEHICLES[p.kind].half] }));
const events = new Map();
let shown = 0, inside = 0, looks = 0;
const each = +seconds / spots.length;
for (let n = 0; n < +seconds / DT; n++) {
  const t = n * DT;
  at = spots[Math.min(spots.length - 1, Math.floor(t / each))];
  traffic.update(DT);
  trams.update(DT);
  crowd.update(DT);
  if (n % 6 || t % each < 1) continue;
  const near = (x, z) => Math.hypot(x - at[0], z - at[1]) < at[2] + 12;
  const things = still.filter((s) => near(s.b[0], s.b[1]));
  for (const r of [...traffic.rides(), ...trams.trains()]) if (near(r.x, r.z)) for (const b of box(r)) things.push({ name: `${r.d.v > 0.3 ? 'moving' : 'waiting'} ${r.cars ? 'tram' : r.kind}`, id: `#${r.d.id}`, b, d: r.d });
  looks++;
  crowd.people().forEach(({ w, mode, shown: on }, i) => {
    if (!on || w.seat || Math.hypot(w.x - at[0], w.z - at[1]) > at[2]) return;
    shown++;
    for (const { name, id, b, d } of things) {
      const dx = w.x - b[0], dz = w.z - b[1], s = Math.sin(b[2]), c = Math.cos(b[2]);
      // deeper than an arm's breadth
      const deep = Math.min(b[3] - Math.abs(dx * s + dz * c), b[4] - Math.abs(dx * c - dz * s)) + 0.12;
      if (deep <= 0) continue;
      inside++;
      const key = `${i} ${id}`, e = events.get(key) ?? { who: mode, what: name, id, at: `${w.x.toFixed(1)},${w.z.toFixed(1)}`, from: +t.toFixed(1), looks: 0, deep: 0, walks: 0, why: d?.why };
      e.looks++;
      e.deep = Math.max(e.deep, +deep.toFixed(2));
      e.walks = Math.max(e.walks, +w.speed.toFixed(1));
      e.cells = grid.get(w.x, w.z);
      events.set(key, e);
      break;
    }
  });
}
console.log(`${places.join(' ')}: ${(shown / looks).toFixed(0)} people in view, ${((100 * inside) / shown).toFixed(3)} % of the time inside a vehicle, ${events.size} cases`);
const kinds = {};
for (const e of events.values()) kinds[`${e.who} in ${e.what}`] = (kinds[`${e.who} in ${e.what}`] ?? 0) + 1;
console.log(kinds);
for (const e of [...events.values()].sort((a, b) => b.deep - a.deep).slice(0, 7)) console.log(JSON.stringify(e));
process.exit(events.size ? 1 : 0);
