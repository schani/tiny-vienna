import { setBreeze } from '../src/render/breeze';
import * as THREE from 'three';
import { buildTrees, bush, curtain, hedge, plantMat, type Trees } from '../src/geometry/trees';
import type { TreeRecord } from '../src/types';
import { Pipeline } from '../src/postprocess/pipeline';
import { createGrove, type Grove } from '../src/render/detail';
import { Atmosphere } from '../src/render/atmosphere';
import type { LightGrid } from '../src/render/lightGrid';
import { G, GRID_CURVE, GRID_TOP } from '../src/render/shading';
import { flora } from '../src/geometry/flora/materials';
import { heaven } from '../src/render/heaven';
import type { Season, Weather } from '../src/render/sky';

/**
 * A few trees on a level street, lit, inked and graded as in the city; lab/trees.mjs takes pictures of them.
 * window.look({ trees, season, clock, weather, from, to, fov } or { zoom, az, el, to }) draws a view: with `from` as on foot, else as on the map.
 */
export interface View {
  /** plain dark ground and backdrop */
  studio?: boolean;
  /** how light the ground and the backdrop of the studio are, 0 to 1 */
  grey?: number;
  /** instead of that of the weather */
  wind?: number;
  trees?: Array<Partial<TreeRecord>>;
  season?: Season;
  weather?: Weather;
  clock?: number;
  from?: [number, number, number];
  to?: [number, number, number];
  fov?: number;
  zoom?: number;
  az?: number;
  el?: number;
  exposure?: number;
  /** a house front of 18 m along the z axis at this x */
  wall?: number;
  lamps?: Array<[number, number, number]>;
  bare?: boolean;
  /** bushes, a hedge and a creeper on the wall */
  plants?: boolean;
  time?: number;
  /** see flora.uDeep */
  deep?: number;
  /** leaves the shadows as they are */
  still?: boolean;
}

const canvas = document.getElementById('c') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const pipeline = new Pipeline(renderer);
const scene = new THREE.Scene();
const sun = new THREE.DirectionalLight(), sky = new THREE.HemisphereLight(), fill = new THREE.DirectionalLight('#b9d4f2');
fill.position.set(340, 260, -300);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(4096);
const atmosphere = new Atmosphere(scene, { sun, sky, fill }, { setSun() {} } as unknown as LightGrid, pipeline, () => {});

// the light of the streets, as the grid of the city would give it for an open square with some lamps
const N = 64, L = 16, BOX = new THREE.Vector4(-64, -64, 128, 128);
const volume = (fillIn: (x: number, y: number, z: number) => [number, number, number, number]) => {
  const d = new Uint8Array(N * N * L * 4);
  for (let k = 0; k < L; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++)
    d.set(fillIn(BOX.x + ((i + 0.5) / N) * BOX.z, GRID_TOP * ((k + 0.5) / L) ** GRID_CURVE, BOX.y + ((j + 0.5) / N) * BOX.w).map((v) => Math.round(THREE.MathUtils.clamp(v, 0, 1) * 255)), ((k * N + j) * N + i) * 4);
  const t = new THREE.Data3DTexture(d, N, N, L);
  t.format = THREE.RGBAFormat;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
};
G.gSky.value = volume((_x, _y, _z) => [0.5, 0.98, 0.5, 0.98]);
G.gSkyBounce.value = volume(() => [0.4, 0.4, 0.4, 1]);
G.gSunBounceA.value = G.gSunBounceB.value = volume((_x, y) => { const v = 0.62 * Math.exp(-y / 60); return [v, v * 0.97, v * 0.92, 1]; });
G.gBox.value = BOX;
{
  const t = new THREE.DataTexture(new Float32Array([0]), 1, 1, THREE.RedFormat, THREE.FloatType);
  t.needsUpdate = true;
  G.gGround.value = t;
}
G.gOn.value = 1;
const setLamps = (lamps: Array<[number, number, number]>) => {
  const light = (x: number, y: number, z: number) => {
    let r = 0, d = new THREE.Vector3();
    for (const [lx, ly, lz] of lamps) {
      const to = new THREE.Vector3(lx - x, ly - y, lz - z), l = to.length(), e = 9 / (l * l + 2) * Math.max(0, 1 - l / 26);
      r += e;
      d.addScaledVector(to.normalize(), e);
    }
    return { r, d: d.lengthSq() ? d.normalize() : d };
  };
  for (const k of ['gLamps', 'gLampDir'] as const) (G[k].value as THREE.Data3DTexture | null)?.dispose();
  G.gLamps.value = volume((x, y, z) => { const { r } = light(x, y, z); return [Math.sqrt(r / 6), Math.sqrt((r * 0.78) / 6), Math.sqrt((r * 0.5) / 6), 1]; });
  G.gLampDir.value = volume((x, y, z) => { const { d } = light(x, y, z); return [d.x * 0.5 + 0.5, d.y * 0.5 + 0.5, d.z * 0.5 + 0.5, 1]; });
};
setLamps([]);

const props = new THREE.Group();
const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#9a958b', roughness: 1 }));
ground.receiveShadow = true;
props.add(ground);
const lines = new THREE.GridHelper(80, 80, '#5c6064', '#44474a');
lines.position.y = 0.01;
props.add(lines);
const wall = new THREE.Mesh(new THREE.BoxGeometry(10, 18, 80), new THREE.MeshStandardMaterial({ color: '#cfc4a8', roughness: 1 }));
wall.castShadow = wall.receiveShadow = true;
wall.visible = false;
/** somebody 1.75 m tall, for scale */
const person = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.31, 6, 16).translate(0, 0.875, 0), new THREE.MeshStandardMaterial({ color: '#5b6470', roughness: 1 }));
person.castShadow = person.receiveShadow = true;
props.add(wall, person);
scene.add(props);

const plants = new THREE.Group();
const grew = (g: THREE.BufferGeometry, x: number, y: number, z: number, s: number, turn = 0) => {
  const m = new THREE.Mesh(g, plantMat());
  m.position.set(x, y, z);
  m.scale.setScalar(s);
  m.rotation.y = turn;
  m.castShadow = m.receiveShadow = true;
  plants.add(m);
};
grew(bush('ovate', '#4c6b3a', 31, 70, 0.6), -2.6, 0.7, 1, 0.8);
grew(bush('fan', '#57714a', 33, 70, 0.6, '#c9567a'), -0.8, 0.7, 1.4, 0.8);
grew(bush('ovate', '#647a45', 32, 70, 0.6), 1, 0.7, 1, 0.8);
grew(bush('ovate', '#4c6b3a', 41, 260, 0.34), 2.6, 0.6, 1.2, 0.58);
grew(hedge(5, 0.9, 0.6, '#4c6b3a', 51), 0, 0, -0.6, 1);
for (let k = 0; k < 90; k++) grew(curtain('lobed', '#7f9155', 61 + (k % 5), 16, 0.32), -3.98, 0.4 + ((k * 0.618) % 1) * 5, -3 + ((k * 0.381) % 1) * 5, 1, Math.PI / 2);
plants.visible = false;
props.add(plants);

let trees: Trees | null = null, grove: Grove | null = null, what = '';
const still = new THREE.Scene();
const backdrop = heaven();
const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backdrop);
plane.frustumCulled = false;
const back = new THREE.Scene();
back.add(plane);
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const plant = async (list: Array<Partial<TreeRecord>>, side?: number) => {
  const key = JSON.stringify([list, side]);
  if (key === what) return;
  what = key;
  trees = buildTrees(list.map((t) => ({ x: 0, z: 0, h: 12, r: 4, conifer: false, col: '#70a04e', ...t })), () => 0, (x) => side !== undefined && x < side);
  await trees.load(renderer, '/data/');
  grove = createGrove(trees.group);
};

let depths: THREE.WebGLRenderTarget | null = null;
const cast = (list: THREE.Object3D[]) => {
  still.children = list;
  // as the stage does it: the depth itself is what the shaders read
  if (!depths) {
    const { x, y } = sun.shadow.mapSize, d = new THREE.DepthTexture(x, y, THREE.UnsignedIntType);
    d.minFilter = d.magFilter = THREE.NearestFilter;
    depths = new THREE.WebGLRenderTarget(x, y, { format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: d });
  }
  sun.shadow.map = depths;
  still.onAfterRender = () => {
    renderer.shadowMap.needsUpdate = true;
    (renderer.shadowMap as unknown as { render: (l: THREE.Light[], s: THREE.Object3D, c: THREE.Camera) => void }).render([sun], still, flat);
  };
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(null);
  renderer.render(still, flat);
  sun.shadow.map = { texture: depths.depthTexture } as unknown as THREE.WebGLRenderTarget;
};

const look = async (v: View) => {
  flora.uDeep.value = v.deep ?? 2.6;
  await plant(v.trees ?? [{ s: 'tilia' }], v.wall);
  pipeline.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
  renderer.setPixelRatio(1);
  const { w, h, samples } = pipeline.grid;
  const foot = !!v.from, to = new THREE.Vector3(...(v.to ?? [0, 5, 0]));
  atmosphere.season = v.season ?? 'summer';
  atmosphere.weather = v.weather ?? 'clear';
  atmosphere.clock = v.clock ?? 14.5;
  setLamps(v.lamps ?? []);
  trees!.setSeason(atmosphere.season);
  grove!.repack();
  wall.visible = v.wall !== undefined;
  wall.position.set((v.wall ?? 0) + (v.wall! < 0 ? -5 : 5), 9, 0);
  person.position.set(to.x + 1.2, 0, to.z + 1.2);
  person.visible = !v.bare;
  plants.visible = !!v.plants;

  let camera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
  const zoom = v.zoom ?? 8;
  if (foot) {
    camera = new THREE.PerspectiveCamera(v.fov ?? 62, w / h, 0.1, 2500);
    camera.position.set(...v.from!);
    camera.lookAt(to);
  } else {
    const half = 330 / zoom, az = ((v.az ?? -38) * Math.PI) / 180, el = ((v.el ?? 34) * Math.PI) / 180;
    camera = new THREE.OrthographicCamera((-half * w) / h, (half * w) / h, half, -half, 1, 4000);
    camera.position.set(to.x + Math.sin(az) * Math.cos(el) * 1500, to.y + Math.sin(el) * 1500, to.z + Math.cos(az) * Math.cos(el) * 1500);
    camera.lookAt(to);
  }
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  atmosphere.time = v.time ?? 3;
  atmosphere.update(0, camera, foot ? 8 : zoom, false, true);
  if (v.wind !== undefined) G.gWind.value = v.wind;
  setBreeze(atmosphere.time, G.gWind.value, 0);
  lines.visible = !!v.studio;
  (ground.material as THREE.MeshStandardMaterial).color.set(v.studio ? '#26282a' : '#9a958b');
  if (v.studio && v.grey) (ground.material as THREE.MeshStandardMaterial).color.setScalar(v.grey);
  G.gTime.value = v.time ?? 3;
  G.gClouds.value = 0;
  // the stage keeps the mist of its far camera out of the map
  if (!foot) (scene.fog as THREE.FogExp2).density = 0;

  // as the stage aims its sun
  const r = foot ? 150 : Math.min(690, 35 * 2 ** (Math.ceil(Math.log2(((Math.hypot((330 / zoom) * (w / h), 330 / zoom / Math.sin(((v.el ?? 34) * Math.PI) / 180)) + 25) * 1.12) / 35) * 2) / 2));
  const middle = foot ? new THREE.Vector3(v.from![0], 0, v.from![2]) : to;
  sun.target.position.copy(middle);
  sun.target.updateMatrixWorld();
  sun.position.copy(middle).addScaledVector(atmosphere.light, 620);
  sun.updateMatrixWorld();
  Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 50, far: 1400 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00008;
  sun.shadow.normalBias = 0.04 + r * 0.0004;
  const all = () => true, sharp = ((h / pipeline.grid.ratio) * Math.min(1.4, samples * pipeline.grid.ratio) * zoom) / 660;
  grove!.shades.select(foot ? { zoom: 12, shade: true, sharpness: 12, texels: sun.shadow.mapSize.y / (2 * r), key: 'a', inside: all } : { zoom, shade: true, sharpness: sharp, texels: sun.shadow.mapSize.y / (2 * r), key: 'a', inside: all });
  if (!v.still) cast([sun, sky, fill, props, grove!.shades.group]);

  const groups: THREE.Object3D[] = [trees!.group];
  if (foot) {
    const near = (yes: boolean) => (x: number, z: number, r: number, cell?: boolean) => {
      const away = Math.hypot(x - v.from![0], z - v.from![2]);
      return cell ? (yes ? away - r < 38 : away + r >= 38) : away < 38 === yes;
    };
    grove!.select({ zoom: 5, sharpness: 9, key: 'b', inside: near(false) });
    grove!.shades.select({ zoom: 20, sharpness: 60, key: 'c', inside: near(true) });
    groups.push(grove!.shades.group);
  } else grove!.select({ zoom, sharpness: sharp, key: 'd', inside: all });

  if (foot) {
    pipeline.setStreet(camera as THREE.PerspectiveCamera, G.gZenith.value, 0, 0, 3, 1);
    pipeline.setEyes(v.exposure ?? 1.2, 0);
  } else {
    pipeline.setStreet(null, G.gZenith.value, 0, 0, 3, 1);
    pipeline.setView(zoom, ((v.el ?? 34) * Math.PI) / 180, 660 / zoom, { x: 0, y: 0 }, 3, camera);
    pipeline.setEyes(1, 0);
  }
  scene.children = [sun, sky, fill, props, trees!.litter, ...groups];
  scene.updateMatrixWorld();
  let calls = 0, triangles = 0;
  // three sends what has changed once per picture: the shadows were the first
  renderer.info.render.frame++;
  pipeline.render((target) => {
    renderer.setRenderTarget(target);
    renderer.autoClear = false;
    renderer.setClearColor(v.studio ? (v.grey ? new THREE.Color().setScalar(v.grey) : new THREE.Color(0.05, 0.055, 0.06)) : (scene.background as THREE.Color), 1);
    if (v.studio) (scene.fog as THREE.FogExp2).density = 0;
    renderer.clear();
    const { background } = scene;
    scene.background = null;
    const s = backdrop.uniforms;
    s.uWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    s.uEye.value.copy(camera.position);
    s.uTowards.value.copy(atmosphere.light);
    s.uSunColor.value.copy(G.gSunLight.value);
    s.gZenith.value.copy(G.gZenith.value);
    s.gHorizon.value.copy(G.gHorizon.value);
    s.uPower.value = G.gSkyPower.value;
    s.uTime.value = 0;
    s.uCover.value = 0.2;
    s.uNight.value = atmosphere.look.night;
    renderer.info.autoReset = false;
    renderer.info.reset();
    if (foot) {
      // the sky before what lives, as in the city
      const all = scene.children;
      scene.children = [sun, sky, fill, props, trees!.litter];
      renderer.render(scene, camera);
      if (!v.studio) renderer.render(back, flat);
      scene.children = [sun, sky, fill, ...groups];
      renderer.render(scene, camera);
      scene.children = all;
    } else renderer.render(scene, camera);
    ({ calls, triangles } = renderer.info.render);
    scene.background = background;
    renderer.autoClear = true;
  });
  return { calls, triangles, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries };
};

/** milliseconds the graphics card works on a picture, without the shadows; other programs only ever make it slower */
const time = async (v: View, n = 16) => {
  await look(v);
  const gl = renderer.getContext() as WebGL2RenderingContext, clock = gl.getExtension('EXT_disjoint_timer_query_webgl2'), all: number[] = [];
  if (!clock) return NaN;
  for (let i = 0; i < n; i++) {
    const q = gl.createQuery()!;
    gl.beginQuery(clock.TIME_ELAPSED_EXT, q);
    await look({ ...v, still: true });
    gl.endQuery(clock.TIME_ELAPSED_EXT);
    do await new Promise(requestAnimationFrame);
    while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE));
    all.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
    gl.deleteQuery(q);
  }
  return all.sort((a, b) => a - b)[n >> 2];
};
Object.assign(window, { look, time, renderer });
document.body.dataset.ready = '1';
