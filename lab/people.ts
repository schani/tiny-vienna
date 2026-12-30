import * as THREE from 'three';
import '../src/render/shading';
import { choices, dressCitizens, isHere, keepWarm, loadCitizens } from '../src/geometry/life/citizens';
import { BodyMesh, peopleFrom, WEAR } from '../src/geometry/life/bodyMesh';
import { bodyShapes } from '../src/geometry/life/figures';
import { lifeUniforms, rng } from '../src/geometry/life/kit';
import { Party } from '../src/geometry/life/party';
import { outfit } from '../src/geometry/life/wardrobe';
import { Walker, type GestureName } from '../src/geometry/life/walker';
import { heaven } from '../src/render/heaven';
import { Pipeline } from '../src/postprocess/pipeline';
import { Atmosphere } from '../src/render/atmosphere';
import { createLightGrid } from '../src/render/lightGrid';
import { G } from '../src/render/shading';

/** People in winter with a mug of punch, one of each in a row, or ?parties in groups round tables. window.look as in vehicles.ts; `time` lets them live until then. */
const q = new URLSearchParams(location.search);
const canvas = document.querySelector('canvas')!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const pipeline = new Pipeline(renderer), scene = new THREE.Scene();
const sun = new THREE.DirectionalLight(), sky = new THREE.HemisphereLight(), fill = new THREE.DirectionalLight('#b9d4f2');
fill.position.set(340, 260, -300);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(4096);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 50, far: 700 });
scene.add(sun, sun.target, sky, fill);

// two rows of houses along z, 17 m apart, with a gap on one side
const masses = new THREE.Group(), floor = new THREE.Group(), walls: Array<{ outer: Array<[number, number]>; color: string }> = [];
const colors = ['#d9cdb0', '#cfc4b4', '#e2d9c6', '#c9b28e', '#bfc2bd', '#ddd0bd', '#d3c39c'];
let seed = 5;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const side of [-1, 1]) for (let z = -110, k = 0; z < 110; k++) {
  const w = 16 + R() * 12, h = 17 + R() * 7, color = colors[Math.floor(R() * colors.length)];
  if (side < 0 || z > 14 || z + w < -4) {
    const x0 = side > 0 ? 8.5 : -26.5, house = new THREE.Mesh(new THREE.BoxGeometry(18, h, w), new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
    house.position.set(x0 + 9, h / 2, z + w / 2);
    const panes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 2.1, 1.15), new THREE.MeshStandardMaterial({ color: '#2c3238', roughness: 0.15 }), 200);
    let n = 0;
    for (let y = 2.2; y < h - 2; y += 3.9) for (let u = 1.6; u < w - 1; u += 2.7) panes.setMatrixAt(n++, new THREE.Matrix4().makeTranslation(side * 8.5, y, z + u));
    panes.count = n;
    masses.add(house, panes);
    for (const m of [house, panes]) m.castShadow = m.receiveShadow = true;
    walls.push({ outer: [[x0, z], [x0 + 18, z], [x0 + 18, z + w], [x0, z + w]], color });
  }
  z += w;
}
const plate = (w: number, x: number, y: number, color: string) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 400).rotateX(-Math.PI / 2).translate(x, y, 0), new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
  m.receiveShadow = true;
  floor.add(m);
};
plate(400, 0, 0.02, '#8b8780');
plate(11.5, 0, 0.1, '#5d5d5e');
scene.add(masses, floor);

const grid = createLightGrid(renderer, scene, { box: new THREE.Vector4(-100, -130, 200, 260), solid: masses, floor, ground: () => 0, coarsen: () => {}, walls });
grid.setLamps([-40, -16, 8, 32].flatMap((z) => [{ x: 0, y: 7.5, z, reach: 16, color: '#ffdca8', power: 1, down: true }]) as never);
const air = new Atmosphere(scene, { sun, sky, fill }, grid, pipeline, () => {});

await loadCitizens('/data/');
keepWarm('winter');
const shapes = bodyShapes(), meshes = { man: new BodyMesh(shapes.man, 60, 'people-man', undefined, 'man'), woman: new BodyMesh(shapes.woman, 60, 'people-woman', undefined, 'woman') };
for (const m of Object.values(meshes)) scene.add(m.mesh);
dressCitizens(renderer, '/data/');
const rnd = rng(Number(q.get('seed') ?? 4)), everyone: Walker[] = [], parties: Array<[Party, number]> = [];
const person = (kind: 'man' | 'woman', x: number, z: number, yaw: number, holds: GestureName, who: number, mug: number) => {
  const mesh = meshes[kind], i = mesh.alloc(), w = new Walker(mesh, i, kind, 0.945 + rnd() * 0.1, rnd), look = outfit(rnd, kind, 'street', 'winter');
  look.mask = (look.mask & ~(1 << WEAR.CARRIER)) >>> 0;
  mesh.dress(i, { ...look, who, mug });
  Object.assign(w, { x, z, yaw, y: 0, gesture: holds });
  everyone.push(w);
  return { w, holds };
};
// everybody who is out in winter, side by side with a mug, and behind them groups round tables
if (!q.has('parties')) (['woman', 'man'] as const).forEach((kind, row) => { const n = choices(kind); for (let k = 0; k < n; k++) person(kind, (k - (n - 1) / 2) * 0.75, -row * 2.5, 0, k % 3 ? 'mug' : 'warm', (k + 0.18) / n, 1 + (k % 3)); });
else for (let t = 0; t < 4; t++) {
  const x = (t % 2) * 3 - 1.5, z = -Math.floor(t / 2) * 3, n = 2 + (t % 3), guests = Array.from({ length: n }, (_, k) => {
    const a = t + (k / n) * 5.5, kind = (k + t) % 2 ? 'man' : 'woman', c = choices(kind), holds = (['warm', 'mug', 'pockets', 'mug'] as const)[(k + t) % 4];
    return person(kind, x + Math.sin(a) * 0.8, z + Math.cos(a) * 0.8, a + Math.PI, holds, (((t * 3 + k) % c) + 0.18) / c, holds === 'pockets' ? 0 : 1 + ((t + k) % 3));
  });
  parties.push([new Party(guests, rnd), n]);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.045, 24).translate(x, 1.14, z), new THREE.MeshStandardMaterial({ color: '#a97c4e' })), post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.2, 1.1, 16).translate(x, 0.6, z), new THREE.MeshStandardMaterial({ color: '#4a4038' }));
  for (const m of [top, post]) m.castShadow = m.receiveShadow = true;
  scene.add(top, post);
}
let time = 0;
const step = (dt: number) => {
  time += dt;
  for (const [p, n] of parties) for (let k = 0; k < n; k++) p.attend(k, time);
  for (const w of everyone) { w.show(dt, () => 0.1); w.mesh.put(w.slot); }
  for (const m of Object.values(meshes)) m.send();
};
for (let k = 0; k < 40; k++) step(0.1);
const s = heaven();
const cover = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), s);
sheet.frustumCulled = false;
cover.add(sheet);

interface View { cam: number[]; to: number[]; fov?: number; hour?: number; season?: string; weather?: string; w?: number; h?: number; time?: number }
const wait = () => new Promise((r) => requestAnimationFrame(r));
const look = async (v: View) => {
  const { w = 1100, h = 640 } = v;
  Object.assign(canvas.style, { width: `${w}px`, height: `${h}px` });
  pipeline.resize(w, h, 1);
  const camera = new THREE.PerspectiveCamera(v.fov ?? 55, w / h, 0.08, 1500);
  camera.position.set(...(v.cam as [number, number, number]));
  camera.lookAt(...(v.to as [number, number, number]));
  camera.updateMatrixWorld();
  Object.assign(air, { clock: v.hour ?? 13, season: v.season ?? 'summer', weather: v.weather ?? 'clear' });
  for (let k = 0; k < 2; k++) air.update(0.5, camera, 14, false, true);
  (scene.fog as THREE.FogExp2).density = 0.00055;
  G.gHaze.value = 0;
  grid.step(0.1, true);
  G.gOn.value = 1;
  lifeUniforms.uNight.value = THREE.MathUtils.smoothstep(air.look.night, 0.2, 0.7);
  sun.target.position.set(camera.position.x, 0, camera.position.z);
  sun.target.updateMatrixWorld();
  sun.position.copy(sun.target.position).addScaledVector(air.light, 300);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  renderer.info.autoReset = false;
  if (v.time !== undefined) while (time < v.time) step(1 / 30);
  peopleFrom(camera.position);
  Object.assign(s.uniforms.uWorld.value, new THREE.Matrix4().multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse));
  s.uniforms.uEye.value.copy(camera.position);
  s.uniforms.uTowards.value.copy(air.light);
  s.uniforms.uSunColor.value.copy(G.gSunLight.value);
  s.uniforms.gZenith.value.copy(G.gZenith.value);
  s.uniforms.gHorizon.value.copy(G.gHorizon.value);
  s.uniforms.uPower.value = G.gSkyPower.value;
  s.uniforms.uNight.value = air.look.night;
  pipeline.setStreet(camera, G.gZenith.value, 0, 0, 1, 1);
  const draw = () => pipeline.render((target) => {
    renderer.setRenderTarget(target);
    renderer.autoClear = false;
    renderer.setClearColor(0, 0);
    renderer.clear();
    const { background } = scene;
    scene.background = null;
    renderer.render(scene, camera);
    renderer.render(cover, flat);
    scene.background = background;
    renderer.autoClear = true;
  });
  pipeline.setEyes(1, 0);
  draw();
  pipeline.measure();
  for (let k = 0; k < 6; k++) await wait();
  const shade = pipeline.brightness ? THREE.MathUtils.clamp((0.12 / pipeline.brightness) ** 0.8, 1, 2.6) : 1;
  renderer.info.reset();
  pipeline.setEyes(THREE.MathUtils.lerp(shade, 1, air.look.night) * air.glare ** -0.4, 0);
  draw();
  renderer.setRenderTarget(null);
  return { triangles: renderer.info.render.triangles, brightness: pipeline.brightness, shade };
};
Object.assign(window, { look, THREE, scene });
for (let k = 0; k < 400; k++) { if (Array.from({ length: 46 }, (_, i) => isHere(i + 1)).every(Boolean)) break; await new Promise((r) => setTimeout(r, 100)); }
document.body.dataset.ready = '1';
