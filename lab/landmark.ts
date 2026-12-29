import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { contextRecords } from '../src/geometry/context';
import type { HeroModuleResult } from '../src/geometry/heroTypes';
import { meshes, type Part } from '../src/geometry/heroes/iconicKit';
import type { BuildingRecord, CityData } from '../src/types';

/**
 * One landmark alone, on a level street among plain blocks: ?key=parlament (src/geometry/landmarks/), or ?mod=palaisFerstel&fn=buildFerstel
 * for a part of heroes/. window.look({from, to, fov, sun, night, plain}) draws a view; lab/look.mjs does it from the command line.
 */
const q = new URLSearchParams(location.search);
const [city, roads, meta] = await Promise.all(['innere-stadt', 'roads-detail', 'context-meta'].map((f) => fetch(`/data/${f}.json`).then((r) => r.json())));
const data = city as CityData;
data.buildings = [...data.buildings, ...contextRecords(roads.context, meta)];
const landmarks = import.meta.glob<{ default: (d: CityData) => HeroModuleResult }>('../src/geometry/landmarks/*.ts');
const heroes = import.meta.glob<Record<string, () => Part>>('../src/geometry/heroes/*.ts');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#c9d6e2');
const sun = new THREE.DirectionalLight('#fff3df', 3.2);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(4096);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
const sky = new THREE.HemisphereLight('#cfe0f4', '#8d8577', 1.5);
scene.add(sun, sun.target, sky);

const t0 = performance.now();
let result: HeroModuleResult;
let replaces: string[] = [];
let at: [number, number] | null = null;
const key = q.get('key');
if (key) {
  const info = await fetch(`/src/geometry/landmarks/${key}.json`).then((r) => r.json());
  replaces = info.replaces;
  at = info.at;
  result = (await landmarks[`../src/geometry/landmarks/${key}.ts`]()).default(data);
} else {
  const module = await heroes[`../src/geometry/heroes/${q.get('mod')}.ts`]();
  const group = new THREE.Group();
  group.add(...meshes(module[q.get('fn')!](), data));
  result = { group, emissiveMaterials: [], skipIds: [] };
}
const took = performance.now() - t0;
scene.add(result.group);
result.group.updateMatrixWorld(true);
const box = new THREE.Box3().setFromObject(result.group);
const middle = box.getCenter(new THREE.Vector3());
if (at) [middle.x, middle.z] = at;
const reach = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2;

// the neighbours as plain blocks; what the landmark replaces is drawn only with ?old
const inside = (x: number, z: number) => x > box.min.x - 1 && x < box.max.x + 1 && z > box.min.z - 1 && z < box.max.z + 1;
const gone = (b: BuildingRecord) => replaces.includes(b.id) || result.skipIds.includes(b.id) || !!result.skipPredicate?.(b);
const blocks = (list: BuildingRecord[]) => list.map((b) => {
  const shape = new THREE.Shape(b.outer.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const h of b.holes) if (h.length > 2) shape.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.1, b.h - b.minH), bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b.minH, 0);
  return g;
});
const near = data.buildings.filter((b) => b.outer.length > 2 && Math.hypot(b.outer[0][0] - middle.x, b.outer[0][1] - middle.z) < reach + 90);
const put = (list: BuildingRecord[], color: string, opacity = 1) => {
  if (!list.length) return;
  const m = new THREE.Mesh(mergeGeometries(blocks(list)), new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: opacity < 1, opacity }));
  m.castShadow = m.receiveShadow = opacity === 1;
  scene.add(m);
};
put(near.filter((b) => !gone(b)), '#b9b3a8');
if (q.has('old')) put(near.filter(gone), '#d04030', 0.35);
const unclaimed = near.filter((b) => !gone(b) && inside(b.outer[0][0], b.outer[0][1])).map((b) => `${b.id} ${b.name} ${b.h}`);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2).translate(middle.x, 0.2, middle.z), new THREE.MeshStandardMaterial({ color: '#8e8b85', roughness: 1 }));
ground.receiveShadow = true;
scene.add(ground);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.append(renderer.domElement);
let triangles = 0;
const kinds: Record<string, number> = {};
result.group.traverse((o) => {
  const m = o as THREE.InstancedMesh;
  if (!m.isMesh) return;
  const n = ((m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1);
  triangles += n;
  const mat = m.material as THREE.Material;
  kinds[mat.name || mat.type] = (kinds[mat.name || mat.type] ?? 0) + Math.round(n);
});

interface View { from?: number[]; to?: number[]; az?: number; el?: number; r?: number; fov?: number; sun?: number[]; night?: boolean; plain?: boolean; w?: number; h?: number }
const look = (v: View) => {
  renderer.setSize(v.w ?? 1400, v.h ?? 900);
  const to = new THREE.Vector3(...((v.to as [number, number, number]) ?? [middle.x, (box.max.y + box.min.y) / 2, middle.z]));
  const cam = new THREE.PerspectiveCamera(v.fov ?? 35, (v.w ?? 1400) / (v.h ?? 900), 0.3, 3000);
  if (v.from) cam.position.set(...(v.from as [number, number, number]));
  else {
    // az: compass direction in degrees from which one looks (0 north, 90 east)
    const [az, el] = [((v.az ?? 180) * Math.PI) / 180, ((v.el ?? 25) * Math.PI) / 180];
    const r = v.r ?? reach * 4;
    cam.position.set(to.x + Math.sin(az) * Math.cos(el) * r, to.y + Math.sin(el) * r, to.z - Math.cos(az) * Math.cos(el) * r);
  }
  cam.lookAt(to);
  const [sa, se] = (v.sun ?? [215, 42]).map((d) => (d * Math.PI) / 180);
  sun.target.position.copy(middle);
  sun.target.updateMatrixWorld();
  sun.position.set(middle.x + Math.sin(sa) * Math.cos(se) * 400, middle.y + Math.sin(se) * 400, middle.z - Math.cos(sa) * Math.cos(se) * 400);
  const c = sun.shadow.camera, s = Math.min(reach + 40, 160);
  Object.assign(c, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 900 });
  c.updateProjectionMatrix();
  sun.intensity = v.night ? 0 : 3.2;
  sky.intensity = v.night ? 0.12 : 1.5;
  scene.background = new THREE.Color(v.night ? '#141a26' : '#c9d6e2');
  for (const m of result.emissiveMaterials) m.emissiveIntensity = v.night ? (m.userData.share ?? 1) * 0.9 : 0;
  scene.overrideMaterial = v.plain ? new THREE.MeshStandardMaterial({ color: '#cfcac0', roughness: 1, flatShading: true }) : null;
  renderer.render(scene, cam);
};
Object.assign(window, { look, facts: { took: Math.round(took), triangles, kinds, box: [box.min.toArray(), box.max.toArray()].map((p) => p.map((n) => +n.toFixed(1))), unclaimed } });
look({});
document.body.dataset.ready = '1';
