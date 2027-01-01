// node scripts/check_parking.mjs [seconds=400] [people=0]
// Count distinct vehicles, not frames. Keep the entire district in sight so jams cannot be culled.
import { scene } from './traffic_scene.mjs';
import { writeFile } from 'node:fs/promises';
const [seconds = '400', people = '0'] = process.argv.slice(2);
const { M, traffic, trams, crowd, T, grid } = await scene(people);
const markings = M.markingGrid(grid);
const groups = {};
function note(group, id, what, p) {
  const stats = groups[group] ??= {};
  const seen = stats[what] ??= new Set();
  if (process.env.DETAIL && what !== 'total' && !seen.has(id)) console.log(group, id, what, p.x.toFixed(1), p.z.toFixed(1), p.d?.why, p.path?.edge[p.d.i]);
  seen.add(id);
}
// Project on a directed segment. On two-way streets the nearer kerb belongs to right-hand traffic.
function project(p, e) {
  const pts = e[7];
  let best = Infinity, dot, off, along;
  for (let j = 1; j < pts.length; j++) {
    const [x, z] = pts[j - 1], dx = pts[j][0] - x, dz = pts[j][1] - z, len = Math.hypot(dx, dz) || 1;
    const s = ((p.x - x) * dx + (p.z - z) * dz) / len;
    const lat = ((p.z - z) * dx - (p.x - x) * dz) / len;
    const d = lat ** 2 + Math.max(0, -s, s - len) ** 2;
    if (d >= best) continue;
    best = d;
    dot = (Math.sin(p.yaw) * dx + Math.cos(p.yaw) * dz) / len;
    off = lat;
    along = Math.min(s, len - s);
  }
  return { best, dot, off, along };
}
const roads = T.edges.filter(e => e[2] & 1);
const near = roads.map(e => {
  const xs = e[7].map(p => p[0]), zs = e[7].map(p => p[1]);
  return [Math.min(...xs)-11, Math.min(...zs)-11, Math.max(...xs)+11, Math.max(...zs)+11];
});
function touches(p, mask) {
  const layer = mask === M.TRACK ? grid : markings;
  const spec = M.VEHICLES[p.kind] ?? M.FIAKER;
  const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
  for (let a = -(spec.rear ?? spec.tail); a < spec.front + 0.35; a += 0.35) {
    const d = Math.min(a, spec.front);
    for (const b of [-spec.half, -spec.half/2, 0, spec.half/2, spec.half])
      if (layer.get(p.x + s*d + c*b, p.z + c*d - s*b) & mask) return true;
  }
  return false;
}
traffic.parked.forEach((p, i) => {
  const count = what => note('parked', i, what, p);
  count('total');
  let closest;
  for (let j = 0; j < roads.length; j++) {
    const [x,z,u,v] = near[j];
    if (p.x < x || p.z < z || p.x > u || p.z > v) continue;
    const q = project(p, roads[j]);
    if (!closest || q.best < closest.best - 1e-6) closest = { ...q, e: roads[j] };
  }
  if (closest && closest.best < 121) {
    const { dot, off, e } = closest;
    if (dot * (e[2] & 8 || off > 0 ? 1 : -1) < -0.91) count('against');
    if (Math.abs(off) < Math.min(e[4]/2, e[3] * (e[2] & 8 ? 1.5 : 3)) && closest.along >= 0) count('inLane');
  }
  if (touches(p, M.NO_PARK)) count('exclusion');
  if (touches(p, M.TRACK)) count('tracks');
  if (touches(p, M.CROSSING)) count('crossing');
});
if (process.env.DUMP) await writeFile(process.env.DUMP, JSON.stringify(traffic.parked));
// Separate momentary angular deviations during a turn from travel the wrong
// way, and check the directed route independently of its smoothed geometry.
const history = new WeakMap();
for (let step = 0; step < +seconds * 30; step++) {
  traffic.update(1/30);
  trams.update(1/30);
  crowd?.update(1/30);
  for (const r of [...traffic.rides(), ...trams.trains()]) {
    const { d, path } = r;
    const type = r.cars ? 'tram' : r.way === 'bus' ? 'bus' : ['fiaker','bike','scooter','van','post'].includes(r.kind) ? r.kind : 'car';
    const count = what => note(type, d.id, what, r);
    count('total');
    const standing = d.wait > 1 && d.why !== 'stand';
    if (d.wait > 60 && !['stand','stop'].includes(d.why)) count('jam');
    if (r.cars) {
      if (standing && markings.get(d.x,d.z) & M.CROSSING) count('noseOnCrossing');
      continue;
    }
    const current = path.edge[d.i], e = T.edges[current];
    if (!e || path.low?.(d.i)) continue;
    const prev = history.get(r) ?? { edge: current, wrong: 0 };
    if (r.way === 'car') {
      if (!(e[2] & 1)) count('forbiddenEdge');
      if (current !== prev.edge && T.noTurns?.[prev.edge]?.includes(current)) count('forbiddenTurn');
    }
    const { dot, off, along } = project(r, e);
    prev.edge = current;
    prev.wrong = along > 4 && dot < 0 && d.v > 0.3 ? prev.wrong + 1 : 0;
    if (prev.wrong >= 30) count('againstForSecond');
    history.set(r, prev);
    // The axle can enter the next street several metres before the rear wheels.
    if (along > 4) {
      if (dot < 0) count('against');
      if (Math.abs(off) > Math.max(e[4]/2, e[3]*1.55) + 0.5 || (!(e[2]&8) && off < -1)) count('offLane');
    }
    if (standing && Math.abs(dot) < 0.71) {
      count('across');
      if (d.wait > 60) count('jamAcross');
    }
    if (standing && touches(r,M.CROSSING)) count('crossing');
    if (grid.get(r.x,r.z) & M.TRACK) count(standing ? 'stoodOnTracks' : 'traversedTracks');
  }
}
for (const [group, stats] of Object.entries(groups)) console.log(group, JSON.stringify(Object.fromEntries(Object.entries(stats).map(([k,s]) => [k,s.size]))));
const badPark = Object.keys(groups.parked ?? {}).some(k => k !== 'total');
const misuse = Object.values(groups).some(g => g.forbiddenEdge || g.forbiddenTurn);
process.exit(badPark || misuse ? 1 : 0);
