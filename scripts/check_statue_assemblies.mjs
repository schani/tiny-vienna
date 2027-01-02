/** Exercise the actual catalogue, requests, decoder and LOD switch without a browser.
 * Delay the last figure so that a mixed near/far frame is observable if it recurs. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import * as THREE from 'three';

const root = new URL('../public/', import.meta.url);
const records = JSON.parse(readFileSync(new URL('data/statues.json', root)));
const children = records.filter(r => r.partOf);
assert(children.some(r => r.id === 'beethoven-seated' && r.partOf === 'beethoven'));
globalThis.window = { innerHeight: 1024, innerWidth: 1440, devicePixelRatio: 2 };
let waitFor, gate;
globalThis.requestShape = async (url, read) => {
  if (url.endsWith('/' + waitFor + '.bin')) await gate;
  return read(new Response(readFileSync(new URL(url, root))));
};
// Replace the renderer and transport only. Preserve the mesh identity at
// creation so we can distinguish two meshes with the same picking record.
registerHooks({
  load(url, context, next) {
    const file = next(url, context);
    if (!url.endsWith('/src/geometry/statues.ts')) return file;
    const source = file.source.toString().replace(/^import .* from ['"]\..*$/gm, '').replaceAll('import.meta.env.PROD', 'false');
    return { ...file, source: `
      import { statueBytes, statueSwitchPixels } from './statueBytes.ts';
      const need = globalThis.requestShape, due = () => false, release = () => {}, statueReliefs = () => 0;
      const sootyStatueMaterial = {}, statueMaterial = {}, shownStatueMaterial = {};
      function statueMesh(bytes, lod, sink, finish, near) {
        const m = new THREE.Mesh(new THREE.BoxGeometry());
        m.userData.level = near ? 0 : 1;
        m.userData.lod = lod;
        return m;
      }
    ` + source };
  },
});
const { buildStatues, loadStatueRecords } = await import('../src/geometry/statues.ts');
const catalogue = await loadStatueRecords(new Blob([JSON.stringify(records)]));
for (const id of new Set(children.map(r => r.partOf))) {
  const [owner] = catalogue.filter(r => r.id === id);
  const shapes = [owner, ...owner.parts];
  for (const part of owner.parts) {
    assert(!catalogue.some(r => r.id === part.id));
    for (const key of ['x', 'z', 'y', 'scale', 'facing']) assert.equal(part[key], owner[key], key);
    assert(part.fixed && part.lods[1].n && part.lods[0].i <= 270000);
  }
  const scene = buildStatues([owner], () => {});
  const [group] = scene.group.children;
  const view = { zoom: 8, target: group.position, azimuth: 0, elevation: 0 };
  const select = () => scene.select(view, () => false, owner);
  const verify = level => {
    select();
    const visible = group.children.filter(m => m.visible);
    assert.equal(visible.length, shapes.length);
    for (const shape of shapes) assert(visible.some(m => m.userData.record === owner &&
      m.userData.level === level && m.userData.lod === shape.lods[level]));
  };
  async function loaded(count) {
    for (let i = 0; i < 100 && group.children.length < count; i++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(group.children.length, count);
  }
  waitFor = shapes.at(-1).id;
  let release;
  gate = new Promise(resolve => { release = resolve; });
  scene.look([{ x: owner.x, z: owner.z, area: () => true }], 8);
  await loaded(shapes.length);
  assert(scene.here(owner));
  verify(1);
  await loaded(2 * shapes.length - 1);
  verify(1);
  release();
  await loaded(2 * shapes.length);
  verify(0);
  view.zoom = 1;
  verify(1);
  view.camera = new THREE.PerspectiveCamera(60);
  for (const distance of [3, 12, 400, 3]) {
    view.camera.position.copy(group.position).add(new THREE.Vector3(0, 1.65, distance));
    verify(distance === 400 ? 1 : 0);
  }
  console.log(id, shapes.length, 'parts in one selection, simultaneous LOD transitions');
}
