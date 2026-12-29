// Steps the clock and measures everything on wheels and rails: speed, acceleration, jerk, sideways motion, jumps, overlaps.
// node scripts/check_traffic.mjs [seconds] [people]   (from the project folder)
// VIEW=x,z,r or VIEW=far   what is being looked at (see below)
// CLEAR=1 also adds the parked cars that are in the way to scripts/ogd/parked-in-way.json and takes them out of traffic.json
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { landmarkWalks } from './walks.mjs';

const [seconds = '95', people = '4800', budget = '70'] = process.argv.slice(2);
const root = process.cwd();
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
const out = join(tmpdir(), `traffic-${process.pid}.mjs`);
await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `export * from './geometry/life/people'; export { buildWalkMap } from './geometry/life/walkmap'; export { buildTraffic } from './geometry/life/traffic'; export { buildTrams } from './geometry/life/trams';
      export { setLifeView } from './geometry/life/kit'; export { loadTerrain } from './geometry/terrain'; export { road, cellOf } from './geometry/life/road'; export { VEHICLES, FIAKER } from './geometry/life/vehicles'; export { edgeDepth } from './outline';`,
  },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
});
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, data: [], width: 1 }), set: () => true }), style: {} }), createElementNS: () => ({ style: {} }) };
const M = await import(out);
const json = async (n) => JSON.parse(await readFile(join(root, 'public/data', n)));
const [data, T, statues, ss, rd] = await Promise.all(['innere-stadt.json', 'traffic.json', 'statues.json', 'streetscape.json', 'roads-detail.json'].map(json));
await M.loadTerrain();
const grid = M.buildWalkMap(data, T, statues, ss, rd, Object.values(await landmarkWalks(root)));
let t0 = performance.now();
const c1 = process.cpuUsage();
const traffic = await M.buildTraffic(T, grid);
const t1 = performance.now();
const c2 = process.cpuUsage(c1);
const trams = await M.buildTrams(T);
console.log('built: traffic', Math.round(t1 - t0), 'ms (cpu', Math.round(c2.user / 1000) + '), trams', Math.round(performance.now() - t1), 'ms');
const crowd = +people ? await M.buildCrowd(T, grid, +people, (o) => (traffic.movers(o), trams.movers(o)), M.road) : null;
if (crowd) M.road.people = crowd.occupied;
// VIEW=x,z,r looks at a circle only, VIEW=far at everything from high up: jams nobody sees are cleared
const view = process.env.VIEW?.split(',').map(Number);
M.setLifeView(view?.length === 3 ? (x, z, r) => Math.hypot(x - view[0], z - view[1]) < view[2] + r : () => true, process.env.VIEW === 'far', 40);

const DT = 1 / 60;
/** boxes of one ride: middle, heading, half length, half width */
const boxes = (r) => {
  if (r.cars) return r.cars.flatMap((c) => {
    const i = c.slot * 16, m = c.mesh.m;
    if (!m[i + 15]) return [];
    const len = Math.max(0.5, (c.rear - c.front) / 2), yaw = Math.atan2(m[i + 8], m[i + 10]), on = c.at - (c.front + c.rear) / 2;
    return [[m[i + 12] + Math.sin(yaw) * on, m[i + 14] + Math.cos(yaw) * on, yaw, len, 1.2]];
  });
  if (r.kind === 'fiaker') {
    const h = r.meshes;
    const [a, b] = [0, 1].map((k) => [h.horses.m[r.slots[k] * 16 + 12], h.horses.m[r.slots[k] * 16 + 14], h.horses.m[r.slots[k] * 16 + 8], h.horses.m[r.slots[k] * 16 + 10]]);
    const c = r.slots[2] * 16, m = h.coaches.m, yaw = Math.atan2(m[c + 8], m[c + 10]);
    const hy = Math.atan2(a[2], a[3]);
    return [[(a[0] + b[0]) / 2 + Math.sin(hy) * 0.3, (a[1] + b[1]) / 2 + Math.cos(hy) * 0.3, hy, 1.4, 0.8], [m[c + 12] + Math.sin(yaw) * 0.95, m[c + 14] + Math.cos(yaw) * 0.95, yaw, 1.7, 0.85]];
  }
  const v = M.VEHICLES[r.kind], on = (v.front - v.rear) / 2;
  return [[r.x + Math.sin(r.yaw) * on, r.z + Math.cos(r.yaw) * on, r.yaw, (v.front + v.rear) / 2, v.half]];
};
const depth = (p, q) => {
  const dx = q[0] - p[0], dz = q[1] - p[1];
  let least = Infinity;
  for (const yaw of [p[2], p[2] + Math.PI / 2, q[2], q[2] + Math.PI / 2]) {
    const ax = Math.sin(yaw), az = Math.cos(yaw);
    const on = (b) => b[3] * Math.abs(Math.sin(b[2]) * ax + Math.cos(b[2]) * az) + b[4] * Math.abs(Math.cos(b[2]) * ax - Math.sin(b[2]) * az);
    least = Math.min(least, on(p) + on(q) - Math.abs(dx * ax + dz * az));
  }
  return least;
};
const most = {};
const note = (kind, what, v, r, t) => {
  const k = (most[kind] ??= {});
  if (!(k[what]?.v > v)) k[what] = { v: +v.toFixed(3), at: `${(r.x).toFixed(0)},${(r.z).toFixed(0)} t${t.toFixed(1)} #${r.d.id} ${r.d.why}` };
};
/** planted hooves of a pair, as places along the way */
const slips = [];
const hooves = (r) => [0, 1].flatMap((k) => {
  const m = traffic.horses.m, g = traffic.horses.moves, o = r.slots[k] * 16, i = r.slots[k] * 4;
  const [x, S, trot] = [g[i], g[i + 1], g[i + 2]], down = 0.62 + (0.44 - 0.62) * trot;
  return [0, 1, 2, 3].map((leg) => {
    const right = leg % 2, u = (((x + (leg > 1 ? right * 0.5 : right * 0.5 + 0.25 + 0.25 * trot)) % 1) + 1) % 1;
    const z = (down * S) / 2 - u * S;
    return { on: u > 0.01 && u < down - 0.01, x: m[o + 12] + m[o + 8] * z, z: m[o + 14] + m[o + 10] * z };
  });
});
const whose = (x, z) => { const o = crowd.people().filter((p) => p.shown && Math.abs(p.w.x - x) < 0.2 && Math.abs(p.w.z - z) < 0.2)[0]; return o ? `${o.mode} walks ${o.w.speed.toFixed(1)}${grid.free(o.w.x, o.w.z) ? '' : ' on the road'}` : 'nobody shown'; };
const last = new Map(), hits = new Map(), ran = new Map(), stuck = new Map(), long = new Map();
let gone = 0, came = 0, spent = 0, slowest = 0, statics = new Map();
const inWay = new Set();
const parked = traffic.parked.map((p) => [p.x, p.z, p.yaw, M.VEHICLES[p.kind] ? (M.VEHICLES[p.kind].front + M.VEHICLES[p.kind].rear) / 2 : 2, M.VEHICLES[p.kind]?.half ?? 0.9]);
const slots = (r) => r.kind === 'fiaker' && (r.meshes ??= { horses: traffic.horses, coaches: traffic.coaches });
const begun = performance.now();
let n = 0;
for (; n < +seconds / DT; n++) {
  if (performance.now() - begun > +budget * 1000) break;
  const t = n * DT;
  const c0 = process.cpuUsage();
  traffic.update(DT);
  trams.update(DT);
  const c = process.cpuUsage(c0), ms = (c.user + c.system) / 1000;
  spent += ms;
  slowest = Math.max(slowest, ms);
  crowd?.update(DT);
  const all = [...traffic.rides(), ...trams.trains()];
  const seen = new Set();
  if (process.env.WATCH) for (const r of all) if (process.env.WATCH.split(',').includes(String(r.d.id)) && t >= +process.env.FROM && t < +process.env.FROM + 3 && n % 12 === 0) console.log(t.toFixed(2), 'v', r.d.v.toFixed(2), 'a', r.d.a.toFixed(2), 'mine', (r.path.cum[r.d.claimed] - r.d.s).toFixed(1), r.d.why, JSON.stringify(r.d.lead), 'box', r.path.box[r.d.claimed + 1], 'plan', r.path.plan[r.d.i].toFixed(1), 'pause', r.d.pause.toFixed(1), 'next', JSON.stringify(r.d.next()), 'i', r.d.i, 'n', r.path.n, r.path.closed, r.stand, (() => { const b = M.road.bodies.get(r.d.lead?.id); return b && `lead v${b.v.toFixed(1)} a${b.a.toFixed(1)} ${b.x.toFixed(1)},${b.z.toFixed(1)} own ${(() => { const j = r.d.claimed + 1; for (const c of r.d.need(j)) if (M.road.owner(c) === b.id) { const q = M.road.sample(c); return [q, b.freed, b.i, b.claimed, b.path.x[q].toFixed(0), b.path.z[q].toFixed(0), 'cell', (Math.floor(c / 16384) - 8192) / 2, (c % 16384 - 8192) / 2]; } })()} me ${r.d.x.toFixed(1)},${r.d.z.toFixed(1)} ${b.why}`; })());
  for (const r of all) {
    slots(r);
    const kind = r.cars ? 'tram' : r.kind, id = r.d.id;
    seen.add(id);
    const p = last.get(id);
    const yaw = r.cars ? Math.atan2(r.fx, r.fz) : r.yaw;
    const feet = kind === 'fiaker' ? hooves(r) : [];
    if (p && r.d.v > 0.3) feet.forEach((f, k) => {
      if (!f.on || !p.feet[k].on) return;
      const slip = Math.hypot(f.x - p.feet[k].x, f.z - p.feet[k].z) / DT / r.d.v;
      slips.push(slip);
      if (process.env.SLIP && slip > 0.5 && slips.length % 400 === 0 && t < 20) console.log('slip', t.toFixed(2), id, k, slip.toFixed(2), r.d.v.toFixed(2), r.d.s - r.d.was, JSON.stringify(r.gait), r.trot, JSON.stringify([...traffic.horses.moves.slice(r.slots[k >> 2] * 4, r.slots[k >> 2] * 4 + 4)]), r.slots, all.filter((q) => q !== r && q.kind === 'fiaker' && q.slots[0] === r.slots[0]).length);
    });
    if (!p) came++;
    else {
      const dx = r.x - p.x, dz = r.z - p.z, v = Math.hypot(dx, dz) / DT;
      note(kind, 'speed', v, r, t);
      note(kind, 'step in speed', Math.abs(v - p.v), r, t);
      let dy = yaw - p.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      note(kind, 'turn °/s', (Math.abs(dy) / DT) * 57.3, r, t);
      // the rear axle must follow the body
      const at = r.cars ? 0 : kind === 'fiaker' ? 0 : M.VEHICLES[kind].axle - M.VEHICLES[kind].base;
      if (kind !== 'fiaker') {
        const my = (yaw + p.yaw) / 2 + (Math.abs(yaw - p.yaw) > 3 ? Math.PI : 0);
        const ex = r.x + Math.sin(yaw) * at - p.x - Math.sin(p.yaw) * at, ez = r.z + Math.cos(yaw) * at - p.z - Math.cos(p.yaw) * at;
        note(kind, 'sideways m/s', Math.abs(ex * Math.cos(my) - ez * Math.sin(my)) / DT, r, t);
      }
      note(kind, 'accel', r.d.a, r, t);
      note(kind, 'braking', -r.d.a, r, t);
      if (r.d.s !== p.s && r.d.v !== p.dv) {
        note(kind, 'jerk', Math.abs(r.d.a - p.a) * 30, r, t);
      }
      p.moving = v;
    }
    last.set(id, { x: r.x, z: r.z, yaw, v: p ? p.moving : r.d.v, moving: p?.moving ?? r.d.v, a: r.d.a, dv: r.d.v, s: r.d.s, feet });
    if (r.d.wait > 60 && !(r.d.next()?.kind === 'stand')) stuck.set(id, `${kind} ${r.x.toFixed(0)},${r.z.toFixed(0)} ${r.d.wait.toFixed(0)} s ${r.d.why} box${r.path.box[r.d.i]}`);
    if (r.d.clamps) long.set(id, `${kind} ×${r.d.clamps} ${r.x.toFixed(0)},${r.z.toFixed(0)}`);
  }
  for (const id of last.keys()) if (!seen.has(id)) last.delete(id), gone++;
  if (crowd && n % 6 === 0) { const PP = crowd.people(); for (const r of all) {
    const f = r.d, H = (globalThis.HIST ??= new Map()), h = H.get(f) ?? new Map(); H.set(f, h);
    PP.forEach((p, i) => { const dx = p.w.x - f.x, dz = p.w.z - f.z; if (Math.abs(dx) > 12 || Math.abs(dz) > 12) return void h.delete(i); const on = dx * f.fx + dz * f.fz - f.frame.front, off = dx * f.fz - dz * f.fx; const l = h.get(i) ?? []; h.set(i, l); l.push(`t${t.toFixed(1)} v${f.v.toFixed(2)} a${f.a.toFixed(1)} ${f.why} person ${f.person === Infinity ? '-' : (f.person - f.s).toFixed(1)} | ${p.shown ? '' : 'hid '}${p.mode}${p.low ? ' low' : ''} on ${on.toFixed(2)} off ${off.toFixed(2)} v ${p.w.speed.toFixed(2)} at ${p.w.x.toFixed(1)},${p.w.z.toFixed(1)} ${grid.free(p.w.x, p.w.z) ? '' : 'road '}${M.road.on(p.w.x, p.w.z) ? 'UNDER ' : ''}${M.road.owner(M.cellOf(p.w.x, p.w.z)) === f.id ? 'claimed' : ''}${(() => { const A = M.road.aside(p.w.x, p.w.z); if (A === null) return ' aside null'; const at = (d) => [p.w.x + Math.sin(A) * d, p.w.z + Math.cos(A) * d]; return ` aside ${A.toFixed(2)} yaw ${p.w.yaw.toFixed(2)} free ${[0.3, 0.6].map((d) => +crowd.open(false, ...at(d), 1 | 16 | 8 | 32))} bars ${+M.road.bars(p.w.x, p.w.z, ...at(0.9))} own ${M.road.owner(M.cellOf(...at(0.9)))}/${f.id}`; })()}`); if (l.length > 40) l.shift(); });
  } }
  if (n % 60 === 0 && !(process.env.QUIET)) {
    let left = 0;
    for (const [cell, tag] of M.road.taken) {
      const id = Math.floor(tag / 65536), j = tag % 65536, b = M.road.bodies.get(id);
      if (b && j >= b.freed && j <= b.claimed && b.held[j]?.includes(cell)) continue;
      if (left++ < 3) console.log('ground left behind', t.toFixed(1), id, b && [j, b.freed, b.i, b.claimed, !!b.held[j]], b ? '' : 'gone');
    }
    if (left) console.log('left', left);
  }
  if (n % 6) continue;
  const list = all.map((r) => ({ r, kind: r.cars ? 'tram' : r.kind, boxes: boxes(r) }));
  for (let i = 0; i < list.length; i++) {
    const A = list[i];
    for (let j = i + 1; j < list.length; j++) {
      const B = list[j];
      if (Math.abs(A.r.x - B.r.x) > 45 || Math.abs(A.r.z - B.r.z) > 45) continue;
      for (const p of A.boxes) for (const q of B.boxes) {
        const d = depth(p, q);
        if (d < 0.03) continue;
        const key = `${A.kind}#${A.r.d.id} × ${B.kind}#${B.r.d.id}`;
        if (!(hits.get(key)?.d > d)) hits.set(key, { d, at: `${p[0].toFixed(0)},${p[1].toFixed(0)} t${t.toFixed(1)} rim ${M.edgeDepth(p[0], p[1]).toFixed(0)}` });
      }
    }
    for (const p of A.boxes) {
      for (const q of parked) if (Math.abs(p[0] - q[0]) < 12 && Math.abs(p[1] - q[1]) < 12) {
        const d = depth(p, q);
if (d > 0.04) inWay.add(q);
        if (d > 0.05 && !(parseFloat(statics.get(`${A.kind} ${q[0].toFixed(0)},${q[1].toFixed(0)}`)) > d)) statics.set(`${A.kind} ${q[0].toFixed(0)},${q[1].toFixed(0)}`, `${d.toFixed(2)} m, at ${p[0].toFixed(1)},${p[1].toFixed(1)} heading ${(p[2] * 57.3).toFixed(0)}, parked ${(q[2] * 57.3).toFixed(0)} len ${(q[3] * 2).toFixed(1)}`);
      }
      if (crowd && A.r.d.v > 0.4) for (let a = -p[3]; a <= p[3]; a += 0.5) for (const o of [-1, 0, 1]) {
        const x = p[0] + Math.sin(p[2]) * a + Math.cos(p[2]) * o * (p[4] - 0.2), z = p[1] + Math.cos(p[2]) * a - Math.sin(p[2]) * o * (p[4] - 0.2);
        if (crowd.occupied(x, z, 0.2)) {
          const key = `${A.kind}#${A.r.d.id}`;
          if (!ran.has(key)) { let q = -1, m = 9; crowd.people().forEach((p, i) => { const d = Math.hypot(p.w.x - x, p.w.z - z); if (d < m && !p.low) m = d, q = i; }); console.log('HIT ' + key + ' half ' + A.r.d.frame.half + ' depth ' + (p[4] - Math.abs(o * (p[4] - .2))).toFixed(2) + ' person ' + q + '\n   ' + (globalThis.HIST.get(A.r.d)?.get(q) ?? ['-']).slice(-22).join('\n   ')); }
          if (!ran.has(key)) ran.set(key, `${x.toFixed(1)},${z.toFixed(1)} t${t.toFixed(1)} v${A.r.d.v.toFixed(1)} ${a > p[3] - 0.8 ? 'front' : a < 0 ? 'rear' : 'side'} ${whose(x, z)}`);
        }
      }
    }
  }
}
console.log(`${(n * DT).toFixed(0)} s, ${(spent / n).toFixed(2)} ms a frame, slowest ${slowest.toFixed(1)}, came ${came}, gone ${gone}`);
console.table(Object.fromEntries(Object.entries(most).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([w, x]) => [w, x.v]))])));
for (const w of ['step in speed', 'braking', 'jerk', 'sideways m/s', 'turn °/s']) for (const [k, v] of Object.entries(most)) if (v[w]?.v > { 'step in speed': 0.4, braking: 4, jerk: 10, 'sideways m/s': 0.15, 'turn °/s': 60 }[w]) console.log(w, k, v[w].v, v[w].at);
slips.sort((a, b) => a - b);
console.log('hoof slip, share of the speed: median', slips[slips.length >> 1]?.toFixed(3), '95 %', slips[Math.floor(slips.length * 0.95)]?.toFixed(3), 'most', slips[slips.length - 1]?.toFixed(2), 'of', slips.length);
const show = (name, m) => console.log(name, m.size, [...m].slice(0, 25).map(([k, v]) => `\n  ${k}: ${typeof v === 'object' ? `${v.d.toFixed(2)} m at ${v.at}` : v}`).join(''));
show('overlaps', new Map([...hits].sort((a, b) => b[1].d - a[1].d)));
show('into parked', statics);
show('people hit', ran);
show('waiting over 60 s', stuck);
// who stands in whose way
const names = new Map([...traffic.rides(), ...trams.trains()].map((r) => [r.d.id, r]));
for (const [id, r] of names) {
  const { d } = r;
  if (d.wait < 30 || d.next()?.kind === 'stand') continue;
  const to = Math.min(d.path.n - 1, d.force > d.claimed ? d.force : d.claimed + 1), by = new Map();
  for (let j = d.claimed + 1; j <= to; j++) for (const c of d.need(j)) if (M.road.owner(c) && M.road.owner(c) !== id) by.set(M.road.owner(c), [...(by.get(M.road.owner(c)) ?? []), j]);
  console.log(`  ${id} ${r.kind ?? `tram ${r.ref}`} ${d.x.toFixed(0)},${d.z.toFixed(0)} waits ${d.wait.toFixed(0)} s, ${d.why}, at ${d.i}, has to ${d.claimed}, wants to ${to}, box ${!!d.path.box[d.i]}/${!!d.path.box[d.claimed + 1]}:`, [...by].map(([o, js]) => { const b = M.road.bodies.get(o); return `${o} ${names.get(o)?.kind ?? 'tram'} (${b?.x.toFixed(0)},${b?.z.toFixed(0)} v ${b?.v.toFixed(1)} waits ${b?.wait.toFixed(0)}) from ${js[0]}`; }).join('; '),
    d.why === 'person' ? crowd.people().map((p) => { const dx = p.w.x - d.x, dz = p.w.z - d.z; return { p, on: dx * d.fx + dz * d.fz, off: dx * d.fz - dz * d.fx }; }).filter((o) => o.on > 0 && o.on < d.frame.front + 4 && Math.abs(o.off) < 2.2).map((o) => `${o.p.shown ? '' : 'hidden '}${o.p.mode} ${o.on.toFixed(1)} ahead ${o.off.toFixed(1)} aside, front ${d.frame.front.toFixed(1)} half ${d.frame.half}, walks ${o.p.w.speed.toFixed(1)}${grid.free(o.p.w.x, o.p.w.z) ? '' : ' on the road'}`).join('; ') : '');
}
show('hard stops', long);
console.log(JSON.stringify(traffic.counts()), JSON.stringify(trams.counts()));

if (process.env.CLEAR) {
  const list = join(root, 'scripts/ogd/parked-in-way.json');
  const known = JSON.parse(await readFile(list, 'utf8').catch(() => '[]'));
  const spots = [...inWay].map((q) => [+q[0].toFixed(1), +q[1].toFixed(1)]);
  await writeFile(list, JSON.stringify([...known, ...spots]));
  const before = T.parkedCars.length;
  T.parkedCars = T.parkedCars.filter((c) => !spots.some((q) => Math.hypot(q[0] - c[0], q[1] - c[1]) < 1.1));
  await writeFile(join(root, 'public/data/traffic.json'), JSON.stringify(T));
  console.log('cleared', before - T.parkedCars.length);
}
// the page's code leaves a message channel open
process.exit();
