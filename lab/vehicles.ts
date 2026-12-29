import * as THREE from 'three';
import '../src/render/shading';
import { rideView, type Fleet } from '../src/geometry/life/ride';
import { FLEXITY, ULF, WLB500 } from '../src/geometry/life/rail';
import { RideMesh } from '../src/geometry/life/ride';
import { COACH_BASE, coachShapes, PAIR, POLE } from '../src/geometry/life/fiaker';
import { BONNETS, COACHES, fleetOf, HORSES, VEHICLES, type VehicleKind } from '../src/geometry/life/vehicles';
import { dressCitizens, loadCitizens } from '../src/geometry/life/citizens';
import { peopleFrom } from '../src/geometry/life/bodyMesh';
import { Crew, type Ridden } from '../src/geometry/life/crew';
import { held, loadCars, refine } from '../src/geometry/life/carModels';
import { lifeUniforms } from '../src/geometry/life/kit';
import { Herd, loadHorses } from '../src/geometry/life/horses';
import { heaven } from '../src/render/heaven';
import { Pipeline } from '../src/postprocess/pipeline';
import { Atmosphere } from '../src/render/atmosphere';
import { createLightGrid } from '../src/render/lightGrid';
import { G } from '../src/render/shading';

/**
 * A few vehicles on a street of plain houses under the engine's own light: ?cars=golf,suv&... window.look({cam, to, fov, hour, season, weather, w, h})
 * draws a view and resolves when it stands.
 */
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

const cars = (q.get('cars') ?? 'golf').split(','), fleets: Fleet[] = [];
const GAP = 6.6, spots: Record<string, number[]> = {};
await loadCars();
await loadHorses();
const moving = q.get('moving') !== null;
const TRAINS: Record<string, typeof ULF> = { flexity: FLEXITY, ulf: ULF, wlb: WLB500 };
await loadCitizens('./data/');
const crew = new Crew(1, { bike: 2, moto: 2, scooter: 2 });
scene.add(crew.group);
if (moving) dressCitizens(renderer, '/data/');
cars.forEach((name, k) => {
  if (TRAINS[name]) {
    // the front at z = 12, straight along the street
    const { modules, bellows } = TRAINS[name], x = Number(q.get('x') ?? 0) + k * 3;
    let at = 12;
    modules.forEach((m, n) => {
      const f = new RideMesh(m.shapes(), 1, `${name}${n}`), mid = m.onRails && name === 'ulf' ? (n ? at : at - m.len) : at - m.len / 2;
      f.dress(f.take(), [], 0, name === 'wlb' ? 18 : name === 'ulf' ? 14 : 17);
      f.pose(0, x, 0.11, mid, 0, 1, false);
      f.move(0, 0, 0, Number(q.get('doors') ?? 0) * 0.99, 0);
      if (bellows && n) {
        const b = new RideMesh(bellows(), 1, `fold${n}`);
        b.dress(b.take(), [], 0, 0);
        b.pose(0, x, 0.11, at, 0, 1, false);
        scene.add(b.mesh);
        fleets.push(b);
      }
      at -= m.len;
      scene.add(f.mesh);
      fleets.push(f);
    });
    return;
  }
  if (name === 'fiaker') {
    // the middle of the pair at z = 3
    const horses = new Herd(2, 'horses'), coach = new RideMesh(coachShapes(), 1, 'coach'), look = Number(q.get('paint') ?? 0), pace = q.get('walk') === null ? 0 : 1;
    HORSES[look % HORSES.length].forEach((c, n) => {
      horses.dress(horses.take(), [...c, BONNETS[look % BONNETS.length]]);
      horses.pose(n, (n ? -PAIR : PAIR), 0.11, 3, 0, 1, false);
      horses.move(n, n * 0.37 + Number(q.get('gait') ?? 0.1), 1.6, 0, pace);
    });
    coach.dress(coach.take(), COACHES[look % COACHES.length], 3);
    coach.pose(0, 0, 0.11, 3 - POLE - COACH_BASE, 0, 1, false);
    crew.drive(0, coach, 0, 0, 0);
    for (const f of [horses, coach]) fleets.push(f), scene.add(f.mesh);
    return;
  }
  const v = VEHICLES[name as VehicleKind], fleet = fleetOf(name as VehicleKind, 8, name, undefined, moving);
  const i = fleet.take(), z = (k - (cars.length - 1) / 2) * GAP;
  fleet.dress(i, v.colors[Number(q.get('paint') ?? k * 3) % v.colors.length], k * 3 + 1, 1);
  (fleet as unknown as { looks: Float32Array[] }).looks[0][3] = (k * 0.618 + Number(q.get('seed') ?? 0.1)) % 1;
  fleet.pose(i, -4.2, 0.11, z, 0, 1, false);
  fleet.move(i, 0.4, Number(q.get('steer') ?? 0), 0, moving ? Number(q.get('brake') ?? 0) : 0);
  spots[name] = [-4.2, z];
  if (moving && ['bike', 'moto', 'scooter'].includes(name)) crew.ride(name as Ridden, i, fleet, 0, 0, 0.4);
  if (moving && v.seat) crew.steer(k, fleet, i, v.seat, 0, 0, true);
  scene.add(fleet.mesh);
  fleets.push(fleet);
});
const s = heaven();
const cover = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), s);
sheet.frustumCulled = false;
cover.add(sheet);

interface View { cam: number[]; to: number[]; fov?: number; hour?: number; season?: string; weather?: string; w?: number; h?: number; lod?: number }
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
  G.gLift.value = 1;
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
  rideView.eye = v.lod === undefined ? { x: camera.position.x, z: camera.position.z } : null;
  renderer.info.autoReset = false;
  rideView.zoom = v.lod === undefined ? 9 : [30, 12, 5, 1][v.lod];
  for (const f of fleets) f.commit(rideView.zoom, () => true);
  crew.commit();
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
    renderer.render(cover, flat);
    renderer.render(scene, camera);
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
  return { triangles: renderer.info.render.triangles, held, brightness: pipeline.brightness, shade };
};
Object.assign(window, { look, spots, THREE, scene });
for (const f of fleets) f.commit(9, () => true, { x: 0, z: 0 });
for (const m of new Set(cars.map((n) => VEHICLES[n as VehicleKind]?.model).filter(Boolean))) refine(m!);
await new Promise((r) => setTimeout(r, moving ? 4000 : 600));
document.body.dataset.ready = '1';
