// node scripts/check_water.mjs — exercise the actual water parcels and the
// mirror's projection without a browser or GPU.
import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const bundle = buildSync({ stdin: { resolveDir: process.cwd(), contents: `
  export { Part } from './src/geometry/heroes/iconicKit';
  export { reeds } from './src/geometry/landmarks/stadtpark-teich/life';
  export { FOUNTAINS } from './src/geometry/scenes/fountainWater';
  export { waterfowl } from './src/geometry/scenes/waterfowl';
  export { within } from './src/geometry/landmarks/water/plan';
  export { buildFountains } from './src/geometry/scenes/fountains';
  export { buildPond } from './src/geometry/scenes/pond';
  export { pools } from './src/geometry/scenes/pools';
  export { WaterView } from './src/render/waterView';
  export { shore } from './src/geometry/landmarks/wienfluss/shore';
  export { margins, boulders } from './src/geometry/landmarks/wienfluss/channel';
  export { streamBed } from './src/render/stream';
  export { waves, POND_EXTINCTION } from './src/render/waves';
  export { G } from './src/render/shading';
  export { sheet } from './src/geometry/landmarks/water/sheet';
  export { flat2, flat3, waterAt } from './src/geometry/landmarks/water/plan';
` }, platform: 'node', bundle: true, format: 'cjs', define: { 'import.meta.url': JSON.stringify(import.meta.url) }, external: ['three'], write: false });
const mod = { exports: {} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, mod, mod.exports);
const { shore, margins, boulders, streamBed, WaterView, waves, G, sheet, flat2, flat3, waterAt } = mod.exports;
// Check the real double-sided tuft. The old shore blades were 7 cm
// wide, with one flat triangle for each half of the seed head.
const tuft = new mod.exports.Part();
mod.exports.reeds(tuft, 0, 0, 0, 0.64, 1.31, 100, 127);
const starts = tuft.tint.map((m, i) => i).filter(i => tuft.pos[i * 9 + 1] === 0 && tuft.pos[i * 9 + 4] === 0);
let blades = 0;
for (const i of starts) {
  const v = tuft.pos, k = i * 9;
  if (tuft.tint[i] === '#646835') continue;
  const width = Math.hypot(v[k] - v[k + 3], v[k + 2] - v[k + 5]);
  assert.ok(width >= 0.0099 && width <= 0.0201);
  blades++;
}
assert.equal(blades, 100);
assert.ok(tuft.tint.includes('#56331e'));
assert.ok(tuft.pos.every(Number.isFinite));
const THREE = require('three');
// Test the geometry that reaches WebGL. Two fountain bowls in an empty
// basin used to pass a test that merely looked for water near the centre.
const { buildPond, pools } = mod.exports;
const pond = buildPond(require('../public/data/innere-stadt.json'));
const { attributes: { position }, index } = pond.mesh.geometry;
for (const { id, x, z, r, ring, y } of pools) {
  let area = 0;
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
    const dx = (j) => position.getX(j) - position.getX(a);
    const dz = (j) => position.getZ(j) - position.getZ(a);
    if (Math.hypot(position.getX(a) - x, position.getZ(a) - z) > r + 0.001) continue;
    for (const j of [a, b, c]) assert.ok(Math.abs(position.getY(j) - y) < 0.001, 'water level ' + id);
    area += (dz(b) * dx(c) - dx(b) * dz(c)) / 2;
  }
  const target = Math.abs(THREE.ShapeUtils.area(ring.map(([x, z]) => new THREE.Vector2(x, z))));
  assert.ok(Math.abs(area - target) < 0.01, 'missing or inverted water ' + id);
}
// A full arc must still be moving downward when it lands. Inspect the
// actual buffers, including the pond jets and the two Rathauspark fans.
const works = require('../public/data/statues.json');
// Compare each running sheet with its known lip, then check that streams
// reach clear water outside the central island, without overrunning the rim.
const bowls = require('../src/geometry/scenes/basins.json');
for (const [id, rim] of [['josefsbrunnen', 1.518], ['leopoldsbrunnen', 1.518], ['donnerbrunnen', 1.52]]) {
  const [[y, ...edge]] = bowls[id];
  const { island, jets } = mod.exports.FOUNTAINS[id];
  assert(rim - y > .02 && rim - y < .09, id + ' freeboard');
  assert.equal(jets.length, id === 'donnerbrunnen' ? 6 : 2);
  for (const { from: [x, h, z], v: [u, v, w] } of jets) {
    const t = (v + Math.sqrt(v * v + 2 * 9.81 * (h - y))) / 9.81;
    const distance = Math.hypot(x + t * u, z + t * w);
    assert(distance > island[2] + .25 && distance < Math.max(...edge) - .1, id + ' jet landing');
  }
}
const streams = mod.exports.buildFountains(works).group.getObjectByName('streams');
const { aSpeed, aPull, aLook, aCorner, aSlot } = streams.geometry.attributes;
const sizes = new Map();
let arcs = 0;
for (let i = 0; i < aLook.count; i++) {
  if (aCorner.getX(i) !== -1) continue;
  const slot = aSlot.getX(i);
  if (aLook.getX(i) === 0 && aCorner.getY(i) === 0) {
    const life = aSpeed.getW(i);
    assert.ok(Number.isFinite(life) && life > 0 && aPull.getY(i) < 0);
    assert.ok(aSpeed.getY(i) + life * aPull.getY(i) < 0, 'cut off stream in slot ' + slot);
    arcs++;
  }
  if (aLook.getX(i) === 2 && aCorner.getY(i) === -1) {
    if (!sizes.has(slot)) sizes.set(slot, []);
    sizes.get(slot).push(2000 * aLook.getY(i));
  }
}
const sources = works.filter(w => mod.exports.FOUNTAINS[w.id]);
assert.equal(arcs, 3 + 30 + 46 + sources.reduce((n, w) => n + (mod.exports.FOUNTAINS[w.id].jets?.length ?? 0), 0));
for (const [slot, mm] of sizes) {
  assert.ok(new Set(mm).size > mm.length / 2 && Math.max(...mm) < 8, 'oversized or identical drops ' + slot);
}
const drops = [...sizes.values()].flat();
assert.ok(drops.filter(d => d >= 2 && d <= 6).length > drops.length * 0.6);
console.log(arcs, 'complete streams and', drops.length, 'drops');
// Follow the flock for a full circuit of the largest swimming patch.
const parkPlan = require('../src/geometry/landmarks/stadtpark-teich/plan.json');
const flock = new THREE.Group(), ducks = mod.exports.waterfowl(flock);
const here = {x: 752, z: 131, zoom: 14};
for (const [season, count] of [['spring', 15], ['summer', 11], ['winter', 0]]) {
  ducks.season(season);
  for (let step = 0; step < 360; step++) {
    ducks.update(0.5, here);
    assert.equal(G.gSwimming.value, count);
    const w = G.gWakes.value;
    for (let j = 0; j < count * 4; j += 4) {
      const x = w[j], z = w[j+1];
      assert.ok(mod.exports.within(x,z,parkPlan.ring) && !mod.exports.within(x,z,parkPlan.island), 'ashore at ' + [x,z]);
      assert.ok(Math.hypot(x-741,z-152) > 4 && Math.hypot(x-757.4,z-121) > 2, 'under spray');
      for (let k = 0; k < j; k += 4) assert.ok(Math.hypot(x-w[k],z-w[k+1]) > (k >= 44 ? 0.22 : j >= 44 ? 0.37 : 0.65), 'collision ' + [j,k]);
    }
  }
}
ducks.season('spring');
ducks.update(0.1, {...here, x: 100});
assert.equal(G.gSwimming.value, 0);
// Feed the renderer unrotated works so the actual impact rings can be
// checked against their stone lips in sculptor's coordinates.
for (const [id, n, y] of [['austriabrunnen', 4, 1.17], ['andromedabrunnen', 1, 0.07], ['elisabeth-brunnen', 2, 0.55], ['elisabeth-schale', 1, 1.76], ['uni-kastalia', 1, -1.11], ['tuchmacher', 4, 1.81]]) {
  const f = mod.exports.buildFountains([{ id, x: 0, y: 0, z: 0, facing: 180 }]);
  const { aLook, aSlot, position } = f.group.getObjectByName('streams').geometry.attributes;
  let rings = 0;
  for (let i = 0; i < position.count; i++) {
    if (aSlot.getX(i) || aLook.getX(i) !== 1) continue;
    const r = aLook.getY(i), x = position.getX(i), z = position.getZ(i);
    assert.ok(Math.abs(position.getY(i) - y - 0.012) < 0.001);
    if (id === 'austriabrunnen') assert.ok(Math.hypot(x,z) > 1.53 && Math.hypot(x,z)+r < 2.35);
    if (id === 'andromedabrunnen') assert.ok(z-r > 0.39 && z+r < 1.25);
    if (id === 'elisabeth-brunnen') assert.ok(Math.abs(x) + r < 1.95 && z - r > 0.02 && z + r < 1.38);
    if (id === 'elisabeth-schale') assert.ok(Math.hypot(x, z) + r < 0.81);
    if (id === 'uni-kastalia') assert.ok(Math.hypot(x, z - 1.25) + r < 0.48);
    if (id === 'tuchmacher') assert.ok(Math.hypot(x, z) + r < 1.0);
    rings++;
  }
  assert.equal(rings, 4 * n, id);
  f.setRunning(false);
  assert.equal(f.group.visible, false);
}
// The two park islands share a slot with the pond. Their landing foam
// stays inside each surveyed ring, clear of the central rock pile.
const park = mod.exports.buildFountains([]).group.getObjectByName('streams');
for (const pool of pools.filter(p => p.id === 4002343498 || p.id === 4002343734)) {
  const {position, aLook} = park.geometry.attributes;
  let hits = 0;
  for (let i = 0; i < position.count; i += 4) {
    if (aLook.getX(i) !== 1) continue;
    const d = Math.hypot(position.getX(i) - pool.x, position.getZ(i) - pool.z);
    if (d > 10) continue;
    assert.ok(d > 1.4 && d + aLook.getY(i) < pool.r - 0.35);
    hits++;
  }
  assert.equal(hits, 23);
}
const tile = waves().image.data;
let energy = 0, moment = 0;
for (let i = 0; i < tile.length; i += 4) {
  energy += ((tile[i] - 128) ** 2 + (tile[i + 1] - 128) ** 2) / 36 ** 2;
  moment += tile[i + 2] / 24;
}
assert.ok(Math.abs(moment / energy - 1) < 0.005);
assert.ok(Math.abs(4 * energy / tile.length - 1) < 0.005);

// Triangles spanning the channel must retain depth at their centre.
const distances = margins([[0, 0], [10, 0], [10, 8], [0, 8]]);
const left = distances(0, 4), right = distances(10, 4);
assert.equal(Math.min(...left.map((v, i) => (v + right[i]) / 2)), 5);
assert.equal(Math.min(...distances(-2, 4)), -2);
const { data, width, height } = streamBed().image;
for (const { x, z, r } of boulders) {
  const i = Math.floor((x + 0.893 * r - 801) * width / 46);
  const j = Math.floor((z + 0.45 * r - 92) * height / 80);
  let bow = 0;
  for (let x = i - 1; x <= i + 1; x++) for (let y = j - 1; y <= j + 1; y++)
    bow = Math.max(bow, data[(y * width + x) * 4 + 3]);
  assert.ok(bow > 100, 'missing bow foam');
}

for (const name of ['wienfluss', 'donaukanal', 'stadtpark-teich']) {
  const p = require('../src/geometry/landmarks/' + name + '/plan.json');
  const pond = name === 'stadtpark-teich';
  const rings = pond ? [[p.ring, p.island]] : p.water.map(w => w.map(flat2));
  const stream = name === 'wienfluss' && rings.find(([r]) => r.some(([, z]) => z > 300));
  const sides = stream && margins(stream[0]);
  const bank = stream && shore(stream[0], sides, waterAt(p));
  const sheets = rings.map(r => sheet({ rings: r === stream ? [bank.flood] : r, margins: r === stream ? sides : undefined,
    y: pond ? () => 0 : waterAt(p), axis: pond ? undefined : p.axis,
    canal: name === 'donaukanal', piers: pond ? undefined : p.decks.flatMap(d => d.piers.map(flat2)), cell: 14 }));
  for (const m of sheets) assert.equal(m.material.defines.G_POND !== undefined, !!pond, name);
  if (pond) {
    const coefficients = mod.exports.POND_EXTINCTION;
    assert.ok(coefficients[2] > coefficients[0] && coefficients[0] > coefficients[1]);
    for (const k of coefficients) assert.ok(Math.exp(-k * 0.30) < 0.055 && Math.exp(-k * 0.4) < 0.02);
  }
  if (stream) {
    const uv = sheets[rings.indexOf(stream)].geometry.attributes.uv;
    assert.ok(sheets[rings.indexOf(stream)].material.defines.G_STREAM !== undefined);
    // The Stadtpark section is roughly eleven metres across. Find a
    // triangle whose centroid is at least four metres from both banks.
    let middle = 0;
    for (let i = 0; i < uv.count; i += 3) {
      const west = uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2);
      const east = uv.getY(i) + uv.getY(i + 1) + uv.getY(i + 2);
      middle = Math.max(middle, Math.min(west, east) / 3);
    }
    assert.ok(middle > 4);
    // The raised bed must cross the surface on both sides of the
    // surveyed line, leaving dry tongues and flooded hollows.
    for (const [kind, ...floor] of p.floors) if (kind === 1) floor.map(flat3).forEach(bank.apron);
    const shoreMesh = bank.mesh();
    const { position, uv: grade, normal } = shoreMesh.geometry.attributes;
    let dry = 0, flooded = 0;
    for (let i = 0; i < position.count; i++) {
      if (grade.getY(i) > 1) continue;
      const d = Math.min(...sides(position.getX(i), position.getZ(i)));
      if (grade.getX(i) > 0.025 && d > 0.5 && normal.getY(i) > 0.6) dry++;
      if (grade.getX(i) < -0.025 && d < -0.25) flooded++;
    }
    assert.ok(dry > 100 && flooded > 100, 'straight channel or inverted bank');
    console.log(dry, 'dry bank vertices inside the survey,', flooded, 'submerged outside');
  }
  for (const m of sheets) {
    const { position, uv, color, normal } = m.geometry.attributes;
    assert.ok(m.material.defines.G_WATER !== undefined);
    for (let i = 0; i < position.count; i++) {
      if (m.material.defines.G_STREAM !== undefined) assert.ok(Number.isFinite(uv.getX(i) + uv.getY(i)));
      else assert.ok(uv.getX(i) >= 0 && uv.getY(i) > 0);
      assert.ok(color.getX(i) >= 0 && color.getX(i) <= 1 && color.getY(i) >= 0 && color.getY(i) <= 1);
      assert.equal(normal.getY(i), 1);
    }
  }
  console.log(name, sheets.length, 'sheets');
  if (name !== 'wienfluss') continue;
  const eye = new THREE.PerspectiveCamera(62, 1.35, 0.12, 2500);
  eye.position.set(1055.85, 1.8, -467.6);
  eye.lookAt(1070, -10, -431);
  eye.updateMatrixWorld();
  const view = new WaterView();
  const target = new THREE.WebGLRenderTarget(1440, 960);
  let calls = 0;
  function draw(c) {
    calls++;
    const y = (eye.position.y + c.position.y) / 2;
    assert.ok(y < -8 && y > -11);
    const wet = new THREE.Vector3(1066, y - 1, -412);
    assert.ok(wet.project(c).z < -1, 'the riverbed must be clipped');
    assert.ok(new THREE.Vector3(1066, y + 2, -412).project(c).z > -1, 'the bridge must be visible');
  }
  for (let i = 0; i < 3; i++) view.step(eye, sheets, target, 1, draw, () => {});
  assert.equal(calls, 1);
  assert.deepEqual(target.viewport.toArray(), [0, 0, 1440, 960]);
  view.drop();
  // Production drops the CPU array after upload. Keep only run bounds.
  const g = new THREE.BufferGeometry();
  const a = new THREE.BufferAttribute(new Float32Array(9), 3);
  g.setAttribute('position', a);
  a.array = null;
  g.userData.runs = { first: 0, many: 1, all: Float32Array.of(1058, -10.7, -450, 1081, -10.5, -411, 0, 1, 0, 0) };
  new WaterView().step(eye, [new THREE.Mesh(g)], target, 1, draw, () => {});
  assert.equal(calls, 2);
  view.drop();
  assert.equal(G.gPool.value, null);
}

// The renderer imports the frame scheduler, which keeps a MessageChannel open.
process.exit(0);
