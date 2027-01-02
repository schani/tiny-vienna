// Steps the crowd's clock and measures everyone in five views: speed, acceleration, facing against motion, slip of planted feet.
// node scripts/check_walkers.mjs 0 9000 13 opening
// node scripts/check_walkers.mjs 60 4800 40 gait [summer | spring | autumn | winter]
// node scripts/check_walkers.mjs [seconds] [people] [zoom | sweep] [below | arcades | steps]   (from the project folder); sweep zooms in and out all the time
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GROUND, groundFiles, layGround } from './relief.mjs';
import { landmarkWalks } from './walks.mjs';

const [seconds = '60', people = '4800', zoomArg = '40', where = 'centre'] = process.argv.slice(2);
const root = process.cwd();
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
const out = join(tmpdir(), `walkers-${process.pid}.mjs`);
await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `export { loadDogs } from './geometry/life/dogs'; export { loadCitizens, beginCitizenFocus, noteCitizen, citizensNearReady, shapeCitizens } from './geometry/life/citizens'; export * from './geometry/life/people'; export { buildWalkMap } from './geometry/life/walkmap'; export { buildTraffic } from './geometry/life/traffic'; export { poseNow, soleInWorld, stepLength } from './geometry/life/gait';
      export { setLifeView, rng } from './geometry/life/kit'; export { bodyClock, G, GLIDES, POSE, P } from './geometry/life/bodyMesh'; export { SCENE_SPOTS } from './geometry/scenes/folk'; export { belowAt } from './geometry/below';${GROUND}`,
  },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', plugins: [await groundFiles(root)],
});
globalThis.window ??= { innerWidth: 1000, innerHeight: 1000 };
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, data: [] }), set: () => true }), style: {} }), createElementNS: () => ({ style: {} }) };
const M = await import(out);
const json = async (n) => JSON.parse(await readFile(join(root, 'public/data', n)));
const [data, T, statues, ss, rd] = await Promise.all(['innere-stadt.json', 'traffic.json', 'statues.json', 'streetscape.json', 'roads-detail.json'].map(json));
// as in main.ts
await layGround(M, root);
const walks = await landmarkWalks(root);
const grid = M.buildWalkMap(data, T, statues, ss, rd, Object.values(walks));
const traffic = await M.buildTraffic(T, grid);
traffic.fence(grid);
for (const { x, z, r } of Object.values(M.SCENE_SPOTS).flat()) grid.stampCircle(x, z, r, 1);
if (where === 'squares' || where === 'opening') {
  globalThis.createImageBitmap ??= async () => ({ close() {} });
  await M.loadDogs('data/');
}
if (where === 'gait' || where === 'squares') await M.loadCitizens('data/');
if (where === 'opening') {
  const { walkLink } = await import('./check_opening.mjs');
  await walkLink(M);
}
const t0 = performance.now();
const crowd = await M.buildCrowd(T, grid, +people, (o) => traffic.movers(o));
if (where === 'opening') {
  const { opening } = await import('./check_opening.mjs');
  await opening(M, crowd);
  process.exit(0);
}
console.log('built in', Math.round(performance.now() - t0), 'ms', JSON.stringify(crowd.counts()));
// Sample the same day crowd used in the city for rank_sharpness.mjs.
// Record each walker once a second, including outside the camera's view.
if (where === 'footfall') {
  const tracks = [];
  M.setLifeView(() => false, true, 1);
  for (let frame = 0; frame < +seconds * 20; frame++) {
    traffic.update(.05);
    crowd.update(.05);
    if (frame % 20) continue;
    crowd.people().forEach(({ w }, id) => {
      if (w.here) (tracks[id] ??= []).push([+w.x.toFixed(2), +w.z.toFixed(2)]);
    });
  }
  await writeFile(process.argv[6], JSON.stringify(tracks));
  console.log(tracks.filter(Boolean).length, 'pedestrian tracks');
  process.exit(0);
}
if (where === 'squares') {
  const { squares } = await import('./square_counts.mjs');
  squares(M, crowd, traffic, +seconds, ss);
  process.exit(0);
}
if (where === 'gait') {
  const { gait } = await import('./gait.mjs');
  crowd.setSeason(process.argv[6] || 'summer');
  gait(M, crowd, traffic, +seconds);
  process.exit(0);
}

const ARCADES = [[-865, -635, 45, 'Rathausplatz 2–4'], [-825, -770, 50, 'Reichsratsstraße'], [-60, 320, 70, 'Oper'], [-1020, -440, 60, 'Friedrich-Schmidt-Platz'], [-945, -527, 45, 'Arkadenhof'], [-541, 50, 35, 'Burgtor'], [85, -655, 35, 'Altes Rathaus'], [-440, -700, 40, 'Schottenstift'], [-620, -470, 70, 'Burgtheater'], [-244, -246, 25, 'Looshaus'], [131, -248, 25, 'Haas-Haus'], [-325, -140, 65, 'Hofburg'], [-287, -75, 40, 'Schweizerhof']];
const STEPS = [[-790, -210, 65, 'Parlament'], [-668, -768, 45, 'Universität'], [-735, -782, 45, 'Arkadenhof der Universität'], [-636, 232, 40, 'KHM'], [-732, 122, 40, 'NHM'], [-910, -70, 40, 'Justizpalast'], [-216, -950, 30, 'Börse'], [-350, 484, 35, 'Akademie'], [-400, 60, 45, 'Neue Burg']];
const views = where === 'arcades' ? ARCADES : where === 'steps' ? STEPS : where === 'below' ? [[-600, -860, 45, 'Schottentor'], [-555, -690, 40, 'Mölkerbastei'], [465, -745, 60, 'Schwedenplatz'], [760, 150, 60, 'Wien'], [860, 30, 50, 'Stadtpark'], [-104, -739, 35, 'Hohe Brücke'], [332, -680, 40, 'Ruprechtskirche']] : [[-11, -290, 28, 'Graben'], [60, -40, 28, 'Kärntner Straße'], [195, -290, 28, 'Stephansplatz'], [-60, 335, 28, 'Oper'], [-255, -205, 28, 'Michaelerplatz']];
const inside = (x, z, r) => views.some(([vx, vz, vr]) => Math.hypot(x - vx, z - vz) < vr + r);
const zoomAt = (t) => (zoomArg === 'sweep' ? 1.2 * 20 ** (0.5 - 0.5 * Math.cos(t * 1.1)) : +zoomArg);
/** pixels a metre takes up on a phone 852 points high, at two pixels a point */
const pixels = (zoom) => (zoom * 852 * 2) / 660;
const dt = 1 / 60;
const spreads = [], drops = [], speeds = [], gains = [], angles = [], slips = [], turns = [];
const last = new Map();
let bounds = 0, slipPixels = 0, stepPixels = 0, bounce = 0, jumps = 0, inWalls = 0, touching = 0, seen = 0, pops = 0, spent = 0, frames = 0, walking = 0;
const worst = [], leaps = [], walled = {}, sunk = {};
let lows = 0;
/** in which arcade is one? */
const floors = Object.entries(walks).flatMap(([key, { open }]) => open.map((r) => [key, r, Math.min(...r.map((p) => p[0])), Math.max(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[1]))]));
const under = (x, z) => floors.find(([, r, x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1 && r.reduce((c, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !c : c; }, false))?.[0];
const covered = {}, adrift = {};
let lost = 0;
/** people of the street where the model of a stairway, a bastion or a pit has its ground elsewhere: in the air or in the earth */
const offGround = (x, z) => { const at = M.belowAt(x, z), y = grid.height(x, z); return at && !at.river && y < 1 && Math.abs(at.y - y - M.groundHeight(x, z)) > 0.45; };
for (let n = 0; n < +seconds / dt; n++) {
  const zoom = zoomAt(n * dt), px = pixels(zoom);
  M.setLifeView(inside, zoom < 2.1, zoom);
  traffic.update(dt);
  const a = process.cpuUsage();
  crowd.update(dt);
  const b = process.cpuUsage(a);
  if (n > 60) (spent += (b.user + b.system) / 1000), frames++;
  const all = crowd.people();
  const now = [];
  all.forEach(({ w, mode, low, shown }, i) => {
    const on = shown && views.some(([x, z, r]) => Math.hypot(w.x - x, w.z - z) < r);
    const b = last.get(i);
    if (!on) {
      // gone from the middle of a view
      if (b && b.here === 1 && w.here === 0) pops++;
      return void last.delete(i);
    }
    seen++;
    now.push(w);
    if (!w.seat && !crowd.open(low, w.x, w.z, 1 | 16 | 32)) inWalls++, (walled[`${low ? 'low' : 'street'} ${Math.round(w.x / 4) * 4} ${Math.round(w.z / 4) * 4}`] ??= 0), walled[`${low ? 'low' : 'street'} ${Math.round(w.x / 4) * 4} ${Math.round(w.z / 4) * 4}`]++;
    if (low) lows++;
    else if (!w.seat && n % 10 === 0 && offGround(w.x, w.z)) lost += 10, (adrift[`${Math.round(w.x / 4) * 4} ${Math.round(w.z / 4) * 4}`] ??= 0), adrift[`${Math.round(w.x / 4) * 4} ${Math.round(w.z / 4) * 4}`]++;
    else if (n % 30 === 0) { const key = under(w.x, w.z); if (key) covered[key] = (covered[key] ?? 0) + 0.5 / +seconds; }
    const at = w.slot * M.POSE, raw = w.mesh.p;
    const p = M.poseNow(raw, at, w.limbs), [x, z, yaw] = [p[M.P.X], p[M.P.Z], Math.atan2(p[M.P.SIN], p[M.P.COS])];
    const glides = raw[at + M.P.FADE] >= M.GLIDES;
    const phase = glides && raw[at + M.G.PHASE] + (raw[at + M.G.SPEED] * ((Math.fround(M.bodyClock.value) - raw[at + M.G.SINCE] + 1024) % 1024)) / raw[at + M.G.STEP];
    const inAir = (k) => (glides ? (phase + k) % 2 > 1.2 : w.feet.swing === k);
    const soles = [0, 1].map((k) => M.soleInWorld(p, 0, w.limbs, !!k));
    const me = { x, z, yaw, y: p[M.P.Y], low, v: 0, here: w.here, plant: [null, null], soles };
    if (b) {
      const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz);
      me.v = d / dt;
      if (d > 0.1) jumps++;
      const up = Math.abs(me.y - b.y);
      if (up > 0.2) leaps.push([i, +up.toFixed(2), b.low, low, +x.toFixed(1), +z.toFixed(1)]);
      if (!w.seat && mode !== 'stand') {
        speeds.push(me.v);
        if (b.v !== undefined && b.had) gains.push(Math.abs(me.v - b.v) / dt);
        if (me.v > 0.1) {
          walking++;
          const off = Math.atan2(dx, dz) - yaw;
          angles.push(Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) * 57.3);
        }
        turns.push(Math.abs(Math.atan2(Math.sin(yaw - b.yaw), Math.cos(yaw - b.yaw))) / dt);
        if (me.v > 1.85) worst.push([i, mode, +me.v.toFixed(2)]);
      }
      me.had = true;
      if (!w.seat) for (const k of [0, 1]) {
        const far = Math.hypot(soles[k][0] - b.soles[k][0], soles[k][2] - b.soles[k][2]);
        if (far > 0.14) bounds++;
        stepPixels = Math.max(stepPixels, far * px);
        bounce = Math.max(bounce, Math.abs(soles[k][1] - b.soles[k][1]) * px);
      }
      if (!w.seat) drops.push(p[M.P.DROP] * 100);
      if (!w.seat && p[M.P.DROP] > 0.3) (sunk[`${low} ${Math.round(x)} ${Math.round(z)}`] ??= [0, 0]), (sunk[`${low} ${Math.round(x)} ${Math.round(z)}`][0]++), (sunk[`${low} ${Math.round(x)} ${Math.round(z)}`][1] = +p[M.P.DROP].toFixed(2));
      if (!w.seat && me.v > 0.1) spreads.push((Math.hypot(soles[0][0] - soles[1][0], soles[0][2] - soles[1][2]) / w.size) * 100);
      if (!w.seat) for (const k of [0, 1]) {
        const planted = !inAir(k);
        const was = b.plant[k];
        if (planted) {
          const s = soles[k];
          me.plant[k] = was ?? { x: s[0], z: s[2], slip: 0 };
          me.plant[k].slip = Math.max(me.plant[k].slip, Math.hypot(s[0] - me.plant[k].x, s[2] - me.plant[k].z));
          slipPixels = Math.max(slipPixels, me.plant[k].slip * px);
        } else if (was) slips.push(was.slip * 100);
      }
    }
    last.set(i, me);
  });
  if (n % 30 === 0) for (let i = 0; i < now.length; i++) for (let k = 0; k < i; k++) if (Math.hypot(now[i].x - now[k].x, now[i].z - now[k].z) < 0.36) touching++;
}
const q = (a, p) => (a.sort((x, y) => x - y), a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : NaN);
const line = (name, a, unit) => console.log(name.padEnd(26), `median ${q(a, 0.5).toFixed(2)}  95 % ${q(a, 0.95).toFixed(2)}  99 % ${q(a, 0.99).toFixed(2)}  most ${q(a, 1).toFixed(2)} ${unit}  (${a.length})`);
console.log(`zoom ${zoomArg}: ${seconds} s, ${(seen / (seconds / dt)).toFixed(0)} people in view, ${((100 * walking) / Math.max(1, speeds.length)).toFixed(0)} % of the movers walking`);
line('speed', speeds, 'm/s');
line('acceleration', gains, 'm/s²');
line('turning', turns, 'rad/s');
line('facing against motion', angles, '°');
line('feet apart, walking', spreads, 'cm');
line('pelvis below upright', drops, 'cm');
line('slip of a planted foot', slips, 'cm');
console.log(`within 20°: ${((100 * angles.filter((x) => x <= 20).length) / angles.length).toFixed(2)} %; jumps over 10 cm a frame: ${jumps}; vanished in view: ${pops}`);
console.log(`soles moving over 14 cm a frame: ${bounds}; on a phone's screen: longest move of a sole in a frame ${stepPixels.toFixed(1)} px, most slip ${slipPixels.toFixed(1)} px, most up or down in a frame ${bounce.toFixed(1)} px`);
console.log(`in walls or furniture: ${((100 * inWalls) / seen).toFixed(3)} % of the time; pairs closer than 36 cm per half second: ${(touching / (seconds * 2)).toFixed(2)}`);
console.log(`crowd.update ${(spent / frames).toFixed(2)} ms of processor a frame`, worst.slice(0, 5));
console.log(`off the streets ${((100 * lows) / seen).toFixed(0)} %; up or down over 20 cm a frame: ${leaps.length}`, JSON.stringify(leaps.slice(0, 12)));
console.log('on average in arcades and passages:', JSON.stringify(Object.fromEntries(Object.entries(covered).map(([k, v]) => [k, +v.toFixed(1)]))));
console.log('hips over 30 cm too low:', JSON.stringify(Object.entries(sunk).sort((a, b) => b[1][0] - a[1][0]).slice(0, 14)));
console.log(`in the air or in the earth: ${((100 * lost) / seen).toFixed(3)} % of the time`, JSON.stringify(Object.entries(adrift).sort((a, b) => b[1] - a[1]).slice(0, 8)));
console.log('most in walls:', JSON.stringify(Object.entries(walled).sort((a, b) => b[1] - a[1]).slice(0, 8)));
process.exit(0);
