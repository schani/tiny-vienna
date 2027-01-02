// Run from the repository root. --list prints every stopped segment. --models [key …]
// also casts through the finished landmark meshes (one at a time, much slower).
// --invisible compares summer and winter walk cells to the submitted street meshes.
// Require a reason for every stopped stair or building passage. A recorded
// detour must still work. Other OSM and mesh reports are inspection leads.
import { execFileSync } from 'node:child_process';
import { readdir, readFile, unlink } from 'node:fs/promises';
import { build, stop } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { stepSurvey, surveyFloors } from './step_survey.mjs';
import { landmarkWalks } from './walks.mjs';
import { GROUND, groundFiles, layGround } from './relief.mjs';
import { openModels, grow, mockCanvas } from './walk_models.mjs';

const root = process.cwd(),
  out = join(tmpdir(), `gates-${process.pid}.mjs`);
await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `${GROUND}
  export { gateLeaves, RUNS } from './geometry/railings';
  export { Walk } from './walk';
  export { Matrix4, MeshStandardMaterial, MeshBasicMaterial } from 'three';
  export { buildStreetscape, setStreetscapeData, setStreetscapeSurfaces } from './geometry/streetscape';
  export { rectPts } from './geometry/life/walkmap';
  export { gardenTables } from './geometry/cafeLayout';
  export { HUTS } from './geometry/christmas/sites';
  export { furnitureSpace } from './geometry/ground';
  export { plinthPoint, FACE } from './geometry/landmarks/museums/plinth';
  export { blutPoint } from './geometry/blutYard';
  export { porchAt } from './geometry/landmarks/maria-am-gestade/westPlan';
  export { world as bridge } from './geometry/landmarks/hohe-bruecke/plan';
  export { edgeDepth } from './outline';
  export { buildWalkMap, SURF } from './geometry/life/walkmap';
  export { approach } from './geometry/stairwell';
  export { belowAt, belowFree, belowFloor, loadBelow } from './geometry/below';
  export * as ways from './geometry/heroes/hofburgWays';
  export { GATE_FLOOR, RAMPS, toWorld } from './geometry/terrace';`,
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: out,
  plugins: [await groundFiles(root)],
});
globalThis.window = { innerWidth: 1000, innerHeight: 1000 };
const M = await import(out);
delete globalThis.window;
await unlink(out);
const fetch = globalThis.fetch;
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
const { buildings, footprints } = await layGround(M, root);
const read = async (n) => JSON.parse(await readFile(join('public/data', n + '.json'), 'utf8'));
const [data, T, statues, ss, rd] = await Promise.all(['innere-stadt', 'traffic', 'statues', 'streetscape', 'roads-detail'].map(read));
M.correct(data, rd);
// Like main.ts, save the surveyed entrances before loadBelow snapshots the floors.
M.setStreetscapeData(ss, rd);
await M.loadBelow();
globalThis.fetch = fetch;
const all = await landmarkWalks(root);
const clear = M.furnitureSpace(
  (x, z) => footprints.at(x, z).some((i) => buildings[i].h >= 1),
  statues.filter((s) => s.clear).map((s) => ({ x: s.x, z: s.z, r: s.clear })),
);
const grid = M.buildWalkMap(data, T, statues, ss, rd, Object.values(all), false, clear);
const list = process.argv.includes('--list');
const ground = (x, z, y) => {
  const h = grid.height(x, z, 0.2);
  return M.belowFloor(x, z, y) ?? h + M.standingLift(x, h, z);
};
// Reuse the page's substeps, including shoulder probes, deflection and multilevel floors.
// A stop includes sliding more than a shoulder's width off the requested line.
const walker = Object.assign(Object.create(M.Walk.prototype), {
  under: (x, z, p) => M.belowFree(x, z, p.y),
  speed: { multiplyScalar() {} },
});
function trace([x, z], [u, v], carry = false, maxRise = Infinity) {
  // A turn starts at the place the walker actually reached after sliding.
  if (carry) ({ x, z } = walker.at);
  const len = Math.hypot(u - x, v - z);
  if (!len) return;
  const dx = (u - x) / len,
    dz = (v - z) / len;
  const p = carry ? walker.at : (walker.at = { x, z, y: ground(x, z) });
  Object.assign(walker.speed, { x: dx * 18.7, y: dz * 18.7 });
  for (let s = 0; s < len; s += 0.2) {
    const step = Math.min(len - s, 0.2);
    if (!walker.go(grid, step) || Math.hypot(p.x - x - dx * (s + step), p.z - z - dz * (s + step)) > 0.45) {
      const a = p.x + dx * 0.4,
        b = p.z + dz * 0.4,
        f = grid.get(a, b);
      const why = !grid.clearOfPosts(a, b)
        ? 'post'
        : M.belowFree(a, b, p.y) === false
          ? 'level/wall'
          : f & 16
            ? 'water'
            : f & 32
              ? 'parked'
              : f & 1
                ? 'solid'
                : 'shoulder';
      const house = buildings[footprints.nearest(a, b, 0.6)];
      return [why, +p.x.toFixed(2), +p.z.toFixed(2), M.SURF[grid.surfAt(a, b) - 1], house?.id];
    }
    const next = ground(p.x, p.z, p.y);
    if (Math.abs(next - p.y) > maxRise) return ['floor discontinuity', p.x, p.z, p.y, next];
    p.y = next;
  }
}
if (process.argv.includes('--sections')) {
  const { walkSections } = await import('./walk_sections.mjs');
  await walkSections(process.argv[process.argv.indexOf('--sections') + 1], M, grid);
}
let failed = 0;
function gate(name, a, b, closed = false) {
  const result = [trace(a, b), trace(b, a)];
  const bad = result.some((stop) => !!stop !== closed);
  if (bad) failed++;
  if (bad || list) console.log('gate', name, a, b, closed ? 'closed' : 'open', result);
}
for (const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]) {
  const at = t => M.plinthPoint(dx*(M.FACE+t),dz*(M.FACE+t));
  gate('Maria Theresia granite steps', at(1.8), at(0));
  gate('Maria Theresia chain', at(0), at(-1), true);
}
// Both approaches to the Kursalon rise to the same porch. Never start
// the walker on the upper deck to test the ramps.
const drive = (x, z) => {
  const a = 34.5 * Math.PI / 180;
  return [593 + x * Math.cos(a) - z * Math.sin(a), 302 + x * Math.sin(a) + z * Math.cos(a)];
};
for (const z of [27.5, 28, 28.5]) {
  const left = drive(-20,z), right = drive(19,z), high = ground(...drive(0,z));
  if (high - Math.max(ground(...left), ground(...right)) < 2.6 ||
      trace(left,right,false,.4) || trace(right,left,false,.4)) {
    console.error('Kursalon ramp', z, 'failed');
    failed++;
  }
}
gate('Kursalon porch rail', drive(0,28), drive(0,31), true);
// Use the centres of the vaulted passages on the measured Schottengasse front.
gate('Melkerhof southern street gate', [-454.70,-704.76], [-466.25,-698.80]);
gate('Melkerhof northern street gate', [-469.83,-734.08], [-485.83,-725.83]);
gate('Melkerhof inner southern gate', [-475.13,-694.21], [-485.80,-688.71]);
// The centre node is a removable bollard. Leave it in place.
gate('Bäckerstraße under the Dominikanerhof', [685.31, -211.22], [672.59, -219.15]);
grid.winter = true;
gate('Burgtheater when the Vestibül tables are away', [-646.26, -402.88], [-662.9, -406.28]);
grid.winter = false;
// Stubenbastei, south-west from the red guidepost towards the pair of trees.
gate('Stubenbastei', [626.08, -98.06], [621.15, -88.1]);
const ramp = M.RAMPS[1],
  [x, z] = M.toWorld(ramp.from),
  [u, v] = M.toWorld(ramp.to);
const l = Math.hypot(u - x, v - z),
  c = (u - x) / l,
  s = (v - z) / l;
for (const slope of [-0.23, 0, 0.23]) {
  const at = (t) => [x + t * (c - s * slope), z + t * (s + c * slope)];
  gate('Goethegasse ' + slope, at(-4), at(slope ? 4 : l));
}
// Follow the mapped route all the way from the café, not just the threshold.
gate('Goethegasse terrace and ramp', [-191.85, 184.75], [-168.07, 187.59]);
for (const [a, b] of M.GATE_FLOOR.piers) {
  const cross = (q) => [0.25 * a[0] + 0.75 * b[0] - q * s, 0.25 * a[1] + 0.75 * b[1] + q * c];
  gate('Goethegasse leaf', cross(-0.9), cross(0.9), true);
}
let previous,
  rise = 0;
for (let t = -7; t < l + 1; t += 0.2) {
  const y = ground(x + t * c, z + t * s, previous);
  rise = Math.max(rise, Math.abs(y - (previous ?? y)));
  previous = y;
}
console.log('Goethegasse maximum floor change over 20 cm', rise.toFixed(3));
if (rise > 0.3) failed++;
for (const [a, b, yaw, w, kind] of M.RUNS.flatMap((r) => r.gates)) {
  const at = (t) => [a + Math.cos(yaw) * t, b - Math.sin(yaw) * t];
  gate(kind, at(-2), at(2), kind === 'shut' || kind === 'raab');
}
for (const [name, way] of Object.entries(M.ways))
  for (const p of [way].flat()) {
    if (p?.spring && name !== 'SCHAUFLERTOR') gate(name, p.a, p.b);
  }
// Begin off the bridge on both streets so the height history selects
// the right level when the two cross.
// The local origin is on the south kerb, beside a row of granite posts.
gate('Hohe Brücke north pavement', M.bridge(-14, -6.6), M.bridge(14, -6.6));
gate('Hohe Brücke south pavement', M.bridge(-14, 4), M.bridge(14, 4));
gate('Blutgasse yard handrail', M.blutPoint(0, -2.5), M.blutPoint(-1, -2.5), true);
gate('Maria am Gestade closed west door', M.porchAt(0, -0.65), M.porchAt(0, -1.75), true);
gate('Maria am Gestade iron fence', M.porchAt(1.55, 3.1), M.porchAt(1.55, 1.65), true);
gate('Tiefer Graben', M.bridge(0, -14), M.bridge(0, 14));
// Burgtor: the five bays of ringFront, pitched along S2 to S.
for (let k = -2; k <= 2; k++) {
  const at = (d) => [-548.25 + 0.6659 * k * 5.45 + 0.746 * d, 56 + 0.746 * k * 5.45 - 0.6659 * d];
  gate('Burgtor ' + k, at(-1), at(19));
}
// Schauflertor is dog-legged. Follow the offset exit through the second room.
const { a, b } = M.ways.SCHAUFLERTOR;
const elbow = [a[0] + 9 * 0.74571, a[1] - 9 * 0.66628];
const exit = [b[0] - 3.05 * 0.66628, b[1] - 3.05 * 0.74571];
gate('Schauflertor hall', a, elbow);
gate('Schauflertor exit', elbow, exit);
for (const g of M.RUNS.flatMap((r) => r.gates))
  for (const [hinge, end] of M.gateLeaves(g)) {
    const [dx, dz] = [end[0] - hinge[0], end[1] - hinge[1]],
      length = Math.hypot(dx, dz);
    const across = (t) => [hinge[0] + dx * 0.75 - (dz * t) / length, hinge[1] + dz * 0.75 + (dx * t) / length];
    gate('across leaf', across(-0.8), across(0.8), true);
  }
// A passing post test checks the narrowest gap, not a raster centre.
let gaps = 0,
  blockedGaps = 0;
const posts = grid.parts.posts ?? [];
for (let i = 0; i < posts.length; i++)
  for (let j = 0; j < i; j++) {
    const [x, z, r] = posts[i],
      [u, v, t] = posts[j],
      len = Math.hypot(x - u, z - v);
    if (len - r - t < 0.9 || len > 2.5) continue;
    const centre = (len + r - t) / 2;
    const at = (q) => [x + ((u - x) * centre - (v - z) * q) / len, z + ((v - z) * centre + (u - x) * q) / len];
    // A pair with another bollard in the middle is not a gap.
    const [cx, cz] = at(0);
    if (
      posts.some(
        ([px, pz, radius], k) =>
          k !== i &&
          k !== j &&
          Math.abs((px - cx) * (u - x) + (pz - cz) * (v - z)) / len < 0.45 + radius &&
          Math.abs((pz - cz) * (u - x) - (px - cx) * (v - z)) / len < 1 + radius,
      )
    )
      continue;
    gaps++;
    const stop = trace(at(-1), at(1)) ?? trace(at(1), at(-1));
    if (stop) {
      blockedGaps++;
      if (list) console.log('post gap', i, j, ...stop);
    }
  }
console.log('Bollard gaps', blockedGaps, 'of', gaps, 'stopped');
// Both reservations must survive changes of season, even after loading
// a worker result. Preserve permanent barriers where the footprints overlap.
const cafetables = [];
for (const g of ss.schanigarten)
  if (!g.seen && clear(g.x, g.z))
    M.gardenTables(
      g,
      clear,
      (x, z) => cafetables.push([x, z]),
      () => {},
      () => {},
    );
for (const [kind, items, winter] of [
  ['market', Object.values(M.HUTS).flat(), true],
  ['tables', ss.tables.map(({ x, z }) => [x, z]), false],
  ['parasols', ss.umbrellas.filter((u) => !u.on).map(({ x, z }) => [x, z]), false],
  ['café', cafetables, false],
]) {
  let open = 0,
    solid = 0;
  for (const [x, z] of items) {
    grid.winter = !winter;
    if (!grid.canWalk(x, z)) continue;
    grid.winter = winter;
    if (!grid.canWalk(x, z)) solid++;
    open++;
  }
  grid.winter = false;
  console.log(kind, solid, 'of', open, 'seasonal centres closed when visible');
  if (!open || open !== solid) failed++;
}
const vestibules = JSON.parse(await readFile('src/geometry/life/vestibules.json', 'utf8'));
let shut = 0,
  through = 0;
for (const [x, z, u, v] of vestibules) {
  const d = Math.hypot(u - x, v - z);
  const at = (s) => [x + ((u - x) * s) / d, z + ((v - z) * s) / d];
  const hit = trace(at(-1.15), at(d - 0.95)) ?? trace(at(d - 0.95), at(-1.15));
  if (hit) {
    shut++;
    if (list) console.log('vestibule', x, z, ...hit);
  }
  if (!trace(at(d - 0.95), at(d + 0.6))) {
    through++;
    if (list) console.log('rear door', x, z);
  }
}
console.log('Vestibules', shut, 'of', vestibules.length, 'stopped,', through, 'permeable rear doors');
if (!vestibules.length || shut || through) failed++;
// Check each new passage both ways, including its bends. OSM puts some
// centre nodes on fixed bollards. A single offset must clear the full
// length of a route, including the joins between segments.
const plans = JSON.parse(await readFile('src/geometry/throughWays.json', 'utf8'));
const halls = plans.filter((way) => way.approved === true);
let closedHalls = 0;
for (const { osm, path, grille, barrier, finish } of halls) {
  if (finish === 'domherren') {
    const [[x, z], [u, v]] = path, l = Math.hypot(u - x, v - z);
    const at = (t, s) => [x + (t * (u - x) - s * (v - z)) / l, z + (t * (v - z) + s * (u - x)) / l];
    gate('Stephansplatz 5a shut leaf', at(-0.85, -0.45), at(1.25, -0.45), true);
    gate('Stephansplatz 5a open leaf', at(-0.85, 0.45), at(1.25, 0.45));
  }
  if (barrier) {
    const [a, [x, z], b] = path;
    const d = Math.hypot(a[0] - x, a[1] - z);
    for (const side of [-0.55, 0, 0.55]) {
      const point = t => [x + ((x - a[0]) * t - (z - a[1]) * side) / d, z + ((z - a[1]) * t + (x - a[0]) * side) / d];
      gate('private drive ' + osm, point(-1.4), point(1.4), true);
    }
    for (const [u, v] of [a, b]) {
      const l = Math.hypot(u - x, v - z);
      gate('approach ' + osm, [u, v], [x + 1.3 * (u - x) / l, z + 1.3 * (v - z) / l]);
    }
    continue;
  }
  if (grille) gate('stable yard ' + osm, path.at(-1), grille, true);
  const free = [0, 0.5, -0.5].some((shift) => {
    const points = path.map(([x, z], i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
      return [x - shift * dz / l, z + shift * dx / l];
    });
    return points.every((b, i) => !i || (!trace(points[i - 1], b) && !trace(b, points[i - 1])));
  });
  if (!free) {
    console.log('Stopped hall', osm, path);
    closedHalls++;
  }
}
console.log('Stopped halls', closedHalls, 'of', halls.length);
failed += closedHalls;
console.log('Gate failures', failed);
if (failed) process.exitCode = 1;

if (process.argv.includes('--invisible')) {
  mockCanvas();
  globalThis.window = { innerWidth: 1000, innerHeight: 1000, devicePixelRatio: 1 };
  const { invisible } = await import('./invisible.mjs');
  await invisible(M, data, T, statues, ss, rd, Object.values(all), grid, clear, list);
}
// The city's surface survey classifies each hit. The shipped graph includes
// the supplementary arcade and quay walks as well as ordinary OSM footways.
const stops = JSON.parse(await readFile(new URL('./route_stops.json', import.meta.url), 'utf8'));
// A disabled row restores the original wall. Only accept the exact OSM
// pairs that stopped with that wall present. Split routes have one record
// per arm (#1, #2, in plan order). Approval reinstates the open-route test.
const closures = JSON.parse(await readFile(new URL('./unapproved_stops.json', import.meta.url), 'utf8'));
for (const [id, key] of Object.entries(closures)) {
  const [osm, arm = 1] = key.split('#');
  const plan = plans.filter((way) => way.osm === osm)[Number(arm) - 1];
  if (!plan) throw Error('Unknown through way ' + key);
  if (plan.approved !== true) stops[id] = 'Awaiting visual review of ' + key;
}
const pending = new Set(Object.keys(stops));
function survey(label, ways) {
  let count = 0,
    stopped = 0,
    beside = 0;
  const causes = {};
  for (const [id, pts] of ways) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i];
      if (M.edgeDepth(...a) < 0 || M.edgeDepth(...b) < 0) continue;
      count++;
      const stop = trace(a, b) ?? trace(b, a);
      if (!stop) continue;
      stopped++;
      causes[stop[0]] = (causes[stop[0]] ?? 0) + 1;
      // Is this a wall or is a line within the same footway clear?
      // A shifted line is evidence only when a body fits at both ends.
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const alternative = [0.5, -0.5, 1, -1].find((offset) => {
        const shift = ([x, z]) => [x + ((a[1] - b[1]) * offset) / d, z + ((b[0] - a[0]) * offset) / d];
        const p = shift(a),
          q = shift(b);
        return !trace(p, q) && !trace(q, p);
      });
      if (alternative) beside++;
      if (label === 'steps' || label === 'building_passage') {
        if (!pending.delete(id) || (stops[id] === 'Clear within one metre' && !alternative)) {
          console.error('New stop', label, id, a, b, stop, alternative ?? 'no parallel route');
          process.exitCode = 1;
        }
      }
      if (list) console.log(label, id, ...stop, alternative ?? 'no parallel route');
    }
  }
  console.log(label, stopped, 'of', count, 'segments stopped', causes, 'clear nearby', beside);
}
survey(
  'walkEdges',
  T.walkEdges.flatMap((e, i) => (e[2] ? [] : [[i, e[5]]])),
);
// Read original tags too. Keep the OSM way/node ID so a failure can be
// checked against the mapped entrance, independent of graph simplification.
const osm = JSON.parse(
  execFileSync(
    'python3',
    [
      '-I',
      '-c',
      `
import math,json,xml.etree.ElementTree as ET
nodes,gates,ways,doors={},{},[],set()
for _,e in ET.iterparse('scripts/raw_osm_wide.xml'):
 if e.tag not in ('node','way'): continue
 t={a.get('k'):a.get('v') for a in e.findall('tag')}
 i=e.get('id')
 if e.tag=='node':
  nodes[i]=[round((float(e.get('lon'))-16.37)*111195*math.cos(math.radians(48.2061)),2),round((48.2061-float(e.get('lat')))*111195,2)]
  if t.get('entrance') and t['entrance'] not in ('no','service','emergency','exit') and t.get('access') not in ('no','private'): doors.add(i)
  if t.get('barrier') in ('gate','entrance') or t.get('entrance')=='yes': gates[i]=t.get('barrier','entrance')
 elif t.get('highway') in ('footway','pedestrian','steps','path','living_street') or t.get('tunnel')=='building_passage':
  if t.get('foot')!='no' and t.get('access') not in ('private','no') and t.get('area')!='yes' and not t.get('layer','0').startswith('-'):
   ids=[n.get('ref') for n in e.findall('nd')]
   for a,b in zip(ids,ids[1:]):
    if a in nodes and b in nodes:
     k=a if a in gates else b
     ways.append([gates.get(k,t.get('tunnel',t.get('highway'))),i+'/'+k,[nodes[a],nodes[b]],t.get('indoor')=='yes',t.get('highway')=='steps',a in doors,b in doors])
 e.clear()
print(json.dumps(ways))
`,
    ],
    { maxBuffer: 32 << 20 },
  ),
);
// A gate or entrance tag can hide a steps way in the route statistics.
const flights = osm.filter((e) => e[4]);
if (stepSurvey(flights.map((e) => e.slice(1)), ss, M, trace, list, ground)) process.exitCode = 1;

if (surveyFloors(osm, M, grid, ground, stops, list)) process.exitCode = 1;
for (const kind of new Set(osm.map((e) => e[0])))
  survey(
    kind,
    osm.filter((e) => e[0] === kind).map((e) => e.slice(1)),
  );

if (pending.size) {
  // Keep resolved stops out of the ledger so a later relapse fails.
  console.error('Review obsolete route stops', [...pending]);
  process.exitCode = 1;
}

// Independent reverse test. Rasterise triangles to 10 cm, cut at knee and
// 2.05 m, then require 45 cm clearance on both sides of each ray and
// flood-connected ground. Probe roof boundaries in four directions so a
// solid outline under an arch is found even when OSM lacks a footway.
// Candidates can include private porches or furniture omitted by that mesh.
if (process.argv.includes('--models')) {
  const { model } = await openModels(root);
  const places = (await readFile('src/geometry/heroes.ts', 'utf8')).match(/const PLACES[^]*?\n};/)[0];
  const keys = [
    ...(await readdir('src/geometry/landmarks')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)),
    ...[...places.matchAll(/^ {2}'?([^':]+)'?: \[/gm)].map((m) => m[1]).filter((k) => !k.startsWith('stephansdom')),
  ];
  const filters = process.argv.slice(process.argv.indexOf('--models') + 1).filter((s) => !s.startsWith('--'));
  for (const key of keys.filter((k) => !filters.length || filters.some((f) => k.includes(f)))) {
    const m = await model(key, [], false, 2.05);
    const { wall, stand, cover, w, h, RES, x0, z0 } = m;
    const near = grow(wall, w, h, 0.45 / RES);
    const hits = new Map();
    let rays = 0;
    for (let j = 16; j < h - 16; j++)
      for (let i = 16; i < w - 16; i++) {
        const k = j * w + i;
        if (!cover[k] || !stand[k] || near[k]) continue;
        for (const [di, dj] of [
          [1, 0],
          [0, 1],
          [1, 1],
          [1, -1],
        ]) {
          const step = dj * w + di;
          if (cover[k - step] && cover[k + step]) continue;
          const n = di * dj ? 10 : 14;
          let clear = true;
          for (let q = -n; q <= n; q++)
            if (!stand[k + q * step] || near[k + q * step]) {
              clear = false;
              break;
            }
          if (!clear) continue;
          const at = (q) => [x0 + (i + 0.5 + di * q) * RES, z0 + (j + 0.5 + dj * q) * RES];
          // Only call it an opening when there are jambs on both sides,
          // and clear places to stand in front of and behind the opening.
          const jamb = (side) => {
            for (let q = 5; q <= 60; q++) {
              const x = i - dj * q * side,
                z = j + di * q * side;
              if (x < 1 || x >= w - 1 || z < 1 || z >= h - 1) return false;
              if (wall[z * w + x]) return true;
            }
            return false;
          };
          if (!jamb(1) || !jamb(-1)) continue;
          const free = ([x, z]) => M.belowFree(x, z, ground(x, z)) ?? (grid.canWalk(x, z) && grid.clearOfPosts(x, z));
          if (!free(at(-n)) || !free(at(n))) continue;
          rays++;
          const hit = trace(at(-n), at(n)) ?? trace(at(n), at(-n));
          if (hit) hits.set(Math.round(hit[1] / 2) + ',' + Math.round(hit[2] / 2), hit);
        }
      }
    console.log('mesh', key, rays, 'casts', hits.size, 'candidate locations');
    if (list) for (const hit of hits.values()) console.log('opening', key, ...hit);
  }
}
stop();
// Worker modules install long-lived message channels even in Node.
process.stdout.write('', () => process.exit(process.exitCode ?? 0));
