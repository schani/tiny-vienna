// Run from the project root. Exercises the real geometry, instance counts
// and shader sources without a city browser. glslangValidator is optional.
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
      export * from './vehicles'; export * from './figures'; export * from './bodyMesh';
      export * from './citizens'; export { G as light } from '../../render/shading';
      export { Group, Vector3 } from 'three';` },
    platform: 'node', bundle: true, format: 'esm', outfile: out,
  });
  globalThis.window = { innerWidth: 1000, innerHeight: 800 };
  globalThis.fetch = async u => new Response(await readFile(join('public', u)));
  const M = await import(out);
  await M.loadCitizens('data/');
  await M.shapeCitizens();
  await M.loadHorses();
  const kids = new Set();
  for (let k = 0; k < 60; k++) {
    const g = M.guise('child', k / 60, false);
    assert.equal(g.person.kind, 'child');
    assert.notEqual(g.person.name, 'Female_Child_02');
    kids.add(g.person.name);
  }
  assert.ok(kids.size >= 3);
  const bodies = M.bodyShapes(), group = new M.Group();
  M.light.gLampOn.value = 1;
  for (const [name, shapes] of [...Object.entries(bodies), ['pigeons', M.pigeonShapes()]]) {
    const body = new M.BodyMesh(shapes, 1, name);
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
  for (const f of fleet) {
    f.pose(f.take(), 3, .2, 0, 0, 1, false);
    for (const eye of [null, { x: 0, z: 0 }]) {
      f.commit(30, () => true, eye);
      const mesh = f.mesh.isInstancedMesh ? f.mesh : f.mesh.children.find(m => m.visible);
      assert.ok(mesh.castShadow && mesh.customDepthMaterial && mesh.count === 1);
      for (const suffix of ['contact', 'lamp shade']) {
        const c = mesh.children.find(m => m.name.endsWith(suffix));
        assert.ok(c?.visible && c.count === mesh.count && c.instanceMatrix === mesh.instanceMatrix, suffix);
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
process.exit(process.exitCode || 0);
