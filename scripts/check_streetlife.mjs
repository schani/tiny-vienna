// Run from the project root. Exercises the real geometry, instance counts
// and shader sources without a city browser. glslangValidator is optional.
// Add --gait to step all 4,394 walkers for one minute at 30 Hz.
// Add --attendance to sample nine sites at the afternoon peak and at night.
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { build, stop } from 'esbuild';

const tmp = await mkdtemp(join(tmpdir(), 'streetlife-'));
const checkGL = !spawnSync('glslangValidator', ['--version']).error;
async function checkShader(m) {
  if (!checkGL) return;
  const vertex = '#define attribute in\n#define varying out\nin vec3 position; in mat4 instanceMatrix; uniform mat4 projectionMatrix, modelViewMatrix, viewMatrix;\n';
  for (const [type, source] of [['vert', vertex + m.vertexShader], ['frag', m.fragmentShader]]) {
    const file = join(tmp, 'shade.' + type);
    const defines = Object.keys(m.defines).map(k => '#define ' + k + ' 1\n').join('');
    await writeFile(file, '#version 300 es\nprecision highp float; precision highp int;\n' + defines + source);
    const result = spawnSync('glslangValidator', [file], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout);
  }
}

async function audit() {
  const out = join(tmp, 'test.mjs');
  await build({
    stdin: { resolveDir: join(process.cwd(), 'src/geometry/life'), contents: `
      export * from './fiaker'; export * from './horses'; export * from './ride';
      export * from './dogs'; export * from './rail'; export { loadCars } from './carModels';
      export * from './vehicles'; export * from './figures'; export * from './bodyMesh';
      export * from './citizens'; export { G as light } from '../../render/shading';
      export { Group, Vector3, OrthographicCamera, PerspectiveCamera } from 'three';` },
    platform: 'node', bundle: true, format: 'esm', outfile: out,
  });
  globalThis.window = { innerWidth: 1000, innerHeight: 800 };
  globalThis.fetch = async u => new Response(await readFile(join('public', u)));
  const M = await import(out);
  await M.loadCitizens('data/');
  await M.shapeCitizens();
  await M.loadHorses();
  globalThis.createImageBitmap = async () => ({});
  await M.loadDogs('data/');
  await M.loadCars();
  assert.ok(M.breeds().length);
  M.keepWarm('summer');
  const kids = new Set();
  for (let k = 0; k < 60; k++) {
    const g = M.guise('child', k / 60, false);
    assert.equal(g.person.kind, 'child');
    assert.notEqual(g.person.name, 'Female_Child_02');
    kids.add(g.person.name);
  }
  assert.ok(kids.size >= 3);
  const bodies = M.bodyShapes(), group = new M.Group();
  // The same photo mesh at the same physical height, in either camera.
  // Simulate the upload boundary without a GPU and check actual batches.
  const map = new M.OrthographicCamera(-495, 495, 330, -330, .1, 1500);
  map.position.set(0, 0, 500);
  const street = new M.PerspectiveCamera(65, 1.5, .1, 500);
  const model = new M.BodyMesh(bodies.man, 1, 'pixel-test', undefined, 'man');
  group.add(model.mesh);
  const slot = model.alloc();
  model.p[M.P.SCALE] = 1;
  model.dress(slot, { mask: 0, who: .52, girth: 0, wide: 0, skin: 0, shoes: 0, hair: 0, bottom: 0, top: 0, accent: 0, coat: 0 });
  model.commit();
  const assets = JSON.parse(await readFile('public/data/people/people.bin').then(b => b.subarray(4, 4 + b.readUInt32LE()).toString()));
  const cast = assets.people.filter(p => p.name !== 'Female_Child_02');
  const bytes = (n, block) => n ? Math.ceil(n / 4) ** 2 * block + bytes(n >> 1, block) : 0;
  const mem = (people, side) => people.length * 2 * bytes(side, 8) + people.filter(p => p.hair).length * bytes(side / 2, 16);
  const old = mem(assets.people, 1024), small = mem(cast, 128), full = mem(cast, 1024);
  console.log('BC texture bytes', { old, small, full, peak: small + full });
  assert.ok(small + full <= old);
  assert.ok((await readFile('public/data/people/locks.webp')).length + (await readFile('public/data/people/overview.webp')).length < 2e6);
  const store = new Map(), uploads = [];
  globalThis.location = new URL('https://example.invalid/');
  globalThis.Worker = class {
    postMessage(q) { queueMicrotask(() => this.onmessage({ data: { sizes: Array.from({ length: q.many }, () => [new Uint8Array()]) } })); }
    terminate() {}
  };
  const gl = new Proxy({
    getExtension: () => ({}), createTexture: () => ({}),
    compressedTexSubImage3D: (...args) => uploads.push(args[4]),
  }, { get: (o, k) => o[k] ?? (() => {}) });
  M.dressCitizens({ getContext: () => gl, resetState() {}, properties: {
    get(t) { if (!store.has(t)) store.set(t, {}); return store.get(t); },
    remove(t) { store.delete(t); },
  } }, 'data/', true);
  await new Promise(resolve => setTimeout(resolve, 350));
  assert.equal(uploads.length, 2 * cast.length + cast.filter(p => p.hair).length);
  const photo = () => group.children.filter(c => c.visible && c.name.startsWith('pixel-test ') && c.name.includes('/') && !c.name.endsWith('shade'));
  for (const px of [18, 30, 49, 75, 104, 150, 200, 250, 380]) {
    const expected = M.PHOTO_PIXELS.findIndex(limit => px > limit);
    map.zoom = 660 * px / (1600 * 1.78);
    map.updateProjectionMatrix();
    map.updateMatrixWorld();
    street.position.z = street.projectionMatrix.elements[5] * 800 * 1.78 / px;
    street.updateMatrixWorld();
    for (const camera of [map, street]) {
      const pixels = M.bodyPixels(camera, 1600, 0, 0, 0, 1.78);
      assert.ok(Math.abs(pixels - px) < 1e-6);
      assert.equal(M.bodyPixels(camera, 800, 0, 0, 0, 1.78), pixels / 2);
      model.sort(camera === map ? null : street.position, camera, 1600, pixels / 1.78);
      assert.deepEqual(photo().map(o => Number(o.name.split('/').pop())), expected === -1 ? [] : [expected]);
    }
  }
  // The 30 m boundary applies even to a small figure. Hold its projected
  // height constant to isolate distance from the ordinary pixel thresholds.
  for (const [range, pixels, levels] of [[30, 63, [2]], [35, 63, [3]], [35, 66 * 1.03, [2, 3]]]) {
    street.position.z = range;
    street.updateMatrixWorld();
    model.sort(street.position, street, 2 * range * pixels / (1.78 * street.projectionMatrix.elements[5]));
    assert.deepEqual(photo().map(o => Number(o.name.split('/').pop())).sort(), levels);
  }
  // A person behind the viewer must never get the closest mesh just
  // because their signed view depth is negative.
  assert.equal(M.bodyPixels(street, 1600, 0, 0, street.position.z + 5, 1.78), 0);
  assert.equal(M.bodyPixels(street, 1600, 30, 0, street.position.z - 3, 1.78), 0);
  for (const edge of M.PHOTO_PIXELS.slice(0, 3)) {
    model.sort(null, map, 1600, edge * 1.03 / 1.78);
    const pair = photo().map(o => o.geometry.getAttribute('iBody').getW(0)).sort((a,b) => a - b);
    assert.equal(pair.length, 2);
    assert.ok(Math.abs(pair[0] - .5) < .001 && Math.abs(pair[1] - 2.5) < .001);
  }
  model.sort(null);
  assert.ok(model.mesh.visible && photo().length === 0);
  const dressed = new Set(), { BEANIE, SCARF, BACKPACK, SHIRTFRONT } = M.WEAR;
  for (const kind of ['man', 'woman', 'child']) {
    const body = new M.BodyMesh(bodies[kind], 1, kind, undefined, kind);
    const i = body.alloc();
    for (const season of ['summer', 'winter', 'spring', 'autumn']) for (const wet of [false, true]) {
      M.keepWarm(season, wet);
      for (const suit of [false, true]) for (let r = 0; r < 64; r++) {
        const who = r / 64, g = M.guise(kind, who, suit);
        for (const { person: { name } } of [g, M.guise(kind, who, suit, false, true)]) {
          assert.doesNotMatch(name, /^(Gardener|Wood|Delivery)_/);
          if (!wet) assert.doesNotMatch(name, /^(Male_Adult_18|Female_Adult_(04|07|14))$/);
          if (season === 'summer') assert.doesNotMatch(name, /^(Male_Adult_(03|04|05|17)|Female_Adult_09|Business_Female_02)$/);
        }
        if (dressed.has(g.person.name)) continue;
        dressed.add(g.person.name);
        for (let bits = 0; bits < 8; bits++) {
          const mask = M.wears(...[BEANIE, SCARF, BACKPACK].filter((_, k) => bits & (1 << k))) | (suit ? 1 << SHIRTFRONT : 0);
          body.dress(i, { who, mask, girth: 0, wide: 0, skin: 0, shoes: 0, hair: 0, bottom: 0, top: 0, accent: 0, coat: 0 });
          assert.equal(body.look[2] >>> 24, g.who);
          const blocked = /^(Male_Adult_1[78]|Wood_Male_01)$/.test(g.person.name);
          assert.equal(body.look[7] & M.wears(BEANIE, SCARF, BACKPACK), mask & M.wears(BEANIE, SCARF, BACKPACK) & ~(blocked ? 1 << BEANIE : 0), g.person.name);
        }
      }
    }
  }
  console.log(dressed.size, 'bodies × 8 accessory combinations');
  assert.equal(dressed.size, 42);
  M.keepWarm('winter');
  for (let i = 0; i < 16; i++) assert.equal(M.guise('child', i / 16, false).person.name, 'Male_Child_01');
  M.keepWarm('summer');
  M.light.gLampOn.value = 1;
  for (const [name, shapes, kind] of [...Object.entries(bodies), ['pigeons', M.pigeonShapes()], ...M.breeds().map(d => [d.breed, d.shapes, d.kind])]) {
    const body = new M.BodyMesh(shapes, 1, name, kind);
    group.add(body.mesh);
    const i = body.alloc();
    body.p[i * M.POSE + M.P.SCALE] = 1;
    body.commit();
    body.sort(null);
    assert.ok(body.mesh.castShadow && body.mesh.customDepthMaterial, name);
    assert.ok(body.mesh.children.some(c => c.visible && c.material.name.startsWith('lamp-shade')), name);
    body.sort(new M.Vector3(0, 1.7, 3));
    assert.ok(group.children.some(c => c.visible && c.name === name + ' 0' && c.castShadow), name);
  }
  const shapes = M.coachShapes();
  for (const lod of [0, 1, 2]) {
    const g = shapes(lod);
    assert.ok(Math.abs(g.boundingBox.min.y) < .035);
    for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
    console.log('coach', lod, g.index.count / 3, 'triangles');
  }
  const fleet = [new M.Herd(2, 'horses'), new M.RideMesh(shapes, 1, 'coaches', undefined, [M.COACH_BASE, 0])];
  for (const k of Object.keys(M.VEHICLES)) if (!k.endsWith('Parked')) fleet.push(M.fleetOf(k, 1, k));
  for (const train of [M.ULF, M.WLB500, M.FLEXITY]) {
    for (const module of new Set(train.modules)) fleet.push(new M.RideMesh(module.shapes(), 1, train.name));
  }
  for (const f of fleet) {
    f.pose(f.take(), 3, .2, 0, 0, 1, false);
    for (const eye of [null, { x: 0, z: 0 }]) {
      f.commit(30, () => true, eye);
      const mesh = f.mesh.isInstancedMesh ? f.mesh : f.mesh.children.find(m => m.visible && m.castShadow);
      assert.ok(mesh.castShadow && mesh.customDepthMaterial && mesh.count === 1);
      for (const suffix of (f === fleet[0] || f === fleet[1]) ? ['contact', 'lamp shade'] : ['lamp shade']) {
        const c = mesh.children.find(m => m.name.endsWith(suffix));
        assert.ok(c?.visible && c.count === mesh.count && c.instanceMatrix === mesh.instanceMatrix, suffix);
        assert.equal(c.geometry.getAttribute('iMove'), mesh.geometry.getAttribute('iMove'));
        if (suffix === 'lamp shade') assert.ok(c.geometry.drawRange.count <= mesh.geometry.drawRange.count || c.geometry.index.count <= mesh.geometry.index.count);
        await checkShader(c.material);
      }
    }
  }
  await checkShader(M.roadShade(fleet[1].mesh, false).material);
  await checkShader(M.realLooks().shade);
  console.log('Child models', [...kids], 'GLSL validation', checkGL);
}
try { await audit(); } catch (e) { console.error(e); process.exitCode = 1; }
finally { stop(); await rm(tmp, { recursive: true, force: true }); }
if (!process.exitCode && process.argv.includes('--gait')) {
  const run = spawnSync(process.execPath, ['scripts/check_walkers.mjs', '60', '4800', '40', 'gait'], { stdio: 'inherit' });
  assert.equal(run.status, 0);
}
if (!process.exitCode && process.argv.includes('--attendance')) {
  for (const hour of ['16', '1']) {
    const run = spawnSync(process.execPath, ['scripts/check_walkers.mjs', '60', '9000', '40', 'squares', hour, 'summer'], { stdio: 'inherit' });
    assert.equal(run.status, 0);
  }
}
process.exit(process.exitCode || 0);
