import * as THREE from 'three';
import { G, mark } from '../src/render/shading';
import { arrived, fetchScans, SCANS } from '../src/render/scans';
import { Pipeline } from '../src/postprocess/pipeline';
import { Atmosphere } from '../src/render/atmosphere';
import { pavingMaterial } from '../src/geometry/paving';
import { grassTex, gravelTex, soilTex, type SurfaceTex } from '../src/geometry/streetTextures';
import { brickTexture, gravelTexture, laidByHand, ROOF_SPAN, seamTexture, slateTexture, strewn, tileTexture } from '../src/geometry/roofSheets';
import { Turf } from '../src/geometry/turf';
import type { WalkGrid } from '../src/geometry/life/grid';

/**
 * A few metres of street and lawn under the engine's own light and grading, to judge surfaces by: road, kerb, cast asphalt, small setts, slabs,
 * plastered wall on a stone base, brick, path and lawn. ?old: without the scans. window.look({from, to, fov, clock, season, weather}).
 */
const q = new URLSearchParams(location.search);
const canvas = document.querySelector('canvas')!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const pipeline = new Pipeline(renderer);
pipeline.resize(innerWidth, innerHeight, devicePixelRatio);
const scene = new THREE.Scene();
scene.background = new THREE.Color();
scene.fog = new THREE.FogExp2(0xffffff, 0.0002);
const sun = new THREE.DirectionalLight(), sky = new THREE.HemisphereLight(), fill = new THREE.DirectionalLight('#b9d4f2');
fill.position.set(340, 260, -300);
sun.shadow.mapSize.setScalar(4096);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 200 });
sun.shadow.bias = -0.0002;
sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target, sky, fill);
const atmosphere = new Atmosphere(scene, { sun, sky, fill } as never, { setSun() {} } as never, pipeline, () => undefined);

const put = (g: THREE.BufferGeometry, m: THREE.Material, color?: string) => {
  const c = new THREE.Color(color ?? '#ffffff'), n = g.getAttribute('position').count;
  if (!g.getAttribute('color')) g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
};
/** level ground from x0, z0 to x1, z1, texture coordinates in metres (over `metres`) */
const floor = (x0: number, z0: number, x1: number, z1: number, y: number, m: THREE.Material, metres = 1) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([x0, z0, x0, z1, x1, z1, x0, z0, x1, z1, x1, z0].map((v) => v / metres), 2));
  g.computeVertexNormals();
  return put(g, m);
};
const painted = (t: SurfaceTex) => new THREE.MeshStandardMaterial({ map: t.tex, roughness: 0.9 });
const road = pavingMaterial('asphalt');
mark(road, 'G_ROAD');
// x runs along the street, z across: road, kerb, pavement, wall
floor(-20, 0, 6, 6, 0, road);
floor(6, 0, 20, 6, 0, pavingMaterial('sett'));
floor(-20, -3, -1, -0.3, 0.12, pavingMaterial('guss'));
floor(-1, -3, 6, -0.3, 0.12, pavingMaterial('smallsett'));
floor(6, -3, 20, -0.3, 0.12, pavingMaterial('granite'));
{
  // kerb: foot, face, worn edge, top; y of the texture as in streets.ts
  const rows = [[0, 0, -0.12], [0.108, 0, -0.012], [0.12, -0.012, 0], [0.12, -0.3, 0.288]], p: number[] = [], uv: number[] = [];
  for (let i = 1; i < rows.length; i++) {
    const [[y0, z0, v0], [y1, z1, v1]] = [rows[i - 1], rows[i]];
    p.push(-20, y0, z0, 20, y0, z0, 20, y1, z1, -20, y0, z0, 20, y1, z1, -20, y1, z1);
    uv.push(-20, v0, 20, v0, 20, v1, -20, v0, 20, v1, -20, v1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  put(g, pavingMaterial('kerb'));
}
const wall = (back = false) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  if (back) mark(m, 'G_PLASTER', 'G_BACK');
  else mark(m, 'G_PLASTER');
  return m;
};
const stone = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, color: string) => put(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, color);
box(-20, 1.1, -6, -8, 9, -3.05, wall(), '#e8e2d2');
box(-8, 1.1, -6, 2, 9, -3.05, wall(), '#d9c48a');
box(2, 0, -6, 9, 9, -3.05, wall(true), '#a89f90');
box(9, 1.1, -6, 20, 9, -3.05, stone, '#c9bfa8');
box(-20, 0.1, -6, 2, 1.1, -2.97, stone, '#a9a498');
box(9, 0.1, -6, 20, 1.1, -2.97, stone, '#8f8b84');
for (const x of [-16, -12, -5, -1.2, 12]) {
  box(x, 2, -3.2, x + 1.1, 3.9, -3.03, new THREE.MeshStandardMaterial({ color: '#141a20', roughness: 0.15 }), '#ffffff');
  box(x - 0.12, 1.88, -3.2, x + 1.22, 2, -2.88, stone, '#cfc8ba');
  box(x - 0.2, 3.9, -3.2, x + 1.3, 4.05, -2.85, stone, '#cfc8ba');
}
// roofs side by side, 45 degrees steep, 3 m above the ground
const roof = (x: number, t: THREE.Texture, span: number, color: string, lay: (m: THREE.MeshStandardMaterial) => THREE.MeshStandardMaterial, as: 'steep' | 'flat' | 'wall' = 'steep') => {
  const [w, l] = [3.8, 6], [up, back] = as === 'steep' ? [Math.SQRT1_2 * l, Math.SQRT1_2 * l] : as === 'flat' ? [0, l] : [l, 0];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([[x, 3, -30], [x + w, 3, -30], [x + w, 3 + up, -30 - back], [x, 3, -30], [x + w, 3 + up, -30 - back], [x, 3 + up, -30 - back]].flat(), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, w, 0, w, l, 0, 0, w, l, 0, l].map((v) => v / span), 2));
  g.computeVertexNormals();
  put(g, lay(new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.8 })), color);
};
roof(-12, tileTexture(), ROOF_SPAN.tile, '#a5654a', (m) => laidByHand(m, 16, 18));
roof(-8, slateTexture(), ROOF_SPAN.slate, '#74777c', (m) => laidByHand(m, 8, 12));
roof(-4, seamTexture(), ROOF_SPAN.seam, '#8fbfa6', (m) => laidByHand(m, 0, 0, 0.6));
roof(0, seamTexture(), ROOF_SPAN.seam, '#8a8c8c', (m) => laidByHand(m, 0, 0, 0.6));
roof(4, gravelTexture(), ROOF_SPAN.gravel, '#a8a298', strewn, 'flat');
roof(8, brickTexture(), ROOF_SPAN.brick, '#a0634a', (m) => laidByHand(m, 8, 26, 0.3), 'wall');
// park: path, lawn, soil
const lawnTex = grassTex(), pathTex = gravelTex(), soil = soilTex();
const [pathMat, lawnMat, soilMat] = [pathTex, lawnTex, soil].map(painted);
mark(pathMat, 'G_PATH');
mark(lawnMat, 'G_LAWN');
mark(soilMat, 'G_SOIL');
floor(-20, 6, 20, 9, 0.02, pathMat, pathTex.metres);
floor(-20, 9, 12, 60, 0.05, lawnMat, lawnTex.metres);
floor(12, 9, 20, 60, 0.05, soilMat, soil.metres);
const turfGroup = new THREE.Group();
scene.add(turfGroup);
const grid = { surfAt: () => 1, free: () => true, heights: [0], index: () => 0 } as unknown as WalkGrid;
const turf = new Turf(turfGroup, { lawns: [['L', 'g', 0.05, 0, [-20, 9, 12, 9, 12, 60, -20, 60]]], parks: [], plazas: [], roads: [] } as never, grid);
// something that throws a shadow over the lawn
put(new THREE.CylinderGeometry(0.25, 0.32, 7, 14).translate(-6, 3.5, 13), stone, '#5d5348');
box(-1, 0.05, 12, 0.6, 0.5, 12.5, stone, '#7a5a3c');

const depths = new THREE.DepthTexture(4096, 4096, THREE.UnsignedShortType);
depths.minFilter = depths.magFilter = THREE.NearestFilter;
const map = new THREE.WebGLRenderTarget(4096, 4096, { format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: depths });
const empty = new THREE.Scene(), flat = new THREE.OrthographicCamera();
/** as Stage.castShadows */
const cast = () => {
  sun.position.copy(sun.target.position).addScaledVector(atmosphere.light, 90);
  sun.updateMatrixWorld();
  sun.castShadow = true;
  sun.shadow.map = map;
  empty.onAfterRender = () => {
    renderer.shadowMap.needsUpdate = true;
    (renderer.shadowMap as unknown as { render: (l: THREE.Light[], s: THREE.Object3D, c: THREE.Camera) => void }).render([sun], scene, flat);
  };
  renderer.render(empty, flat);
  sun.shadow.map = { texture: depths } as unknown as THREE.WebGLRenderTarget;
};
renderer.shadowMap.autoUpdate = false;

interface View { from: number[]; to: number[]; fov?: number; clock?: number; season?: string; weather?: string; eyes?: number }
let time = 0;
const look = (v: View, frames = 6) => {
  const cam = new THREE.PerspectiveCamera(v.fov ?? 55, innerWidth / innerHeight, 0.05, 900);
  cam.position.set(...(v.from as [number, number, number]));
  cam.lookAt(...(v.to as [number, number, number]));
  cam.updateMatrixWorld();
  Object.assign(atmosphere, { clock: v.clock ?? 15.5, season: v.season ?? 'summer', weather: v.weather ?? 'clear' });
  G.gLift.value = G.gBlades.value = 1;
  atmosphere.update(0.016, cam, 60, false, true);
  G.gClouds.value = 0;
  sun.target.position.set(v.from[0], 0, v.from[2]);
  sun.target.updateMatrixWorld();
  scene.updateMatrixWorld();
  const d = new THREE.Vector3(v.to[0] - v.from[0], 0, v.to[2] - v.from[2]).normalize();
  for (let i = 0; i < 400; i++) turf.update({ x: v.from[0], z: v.from[2], ahead: [d.x, d.z], pixel: [0, (2 * Math.tan(((v.fov ?? 55) * Math.PI) / 360)) / pipeline.grid.h], high: 1, season: atmosphere.season });
  cast();
  pipeline.setStreet(cam, G.gZenith.value, 0, 0, 0, 0);
  pipeline.setEyes((v.eyes ?? 1) * atmosphere.glare ** -0.4, 0);
  const t = performance.now();
  for (let i = 0; i < frames; i++) pipeline.render((target) => {
    renderer.setRenderTarget(target);
    renderer.render(scene, cam);
  });
  renderer.getContext().finish();
  time = (performance.now() - t) / frames;
  return time;
};
Object.assign(window, { look, arrived, G, SCANS, scene });
if (!q.has('old')) await fetchScans(renderer, '/data/surfaces/');
document.body.dataset.ready = '1';
