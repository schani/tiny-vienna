/**
 * Side-by-side check: reference photo(s) next to the baked sculpture.
 * ?ids=mozart,goethe  &az=-30,0,90 (camera bearings relative to the front)  &el=20   &p=0,1 (photo numbers)  &y0=..&y1=.. (crop height range in m)
 * &at=x,y,z&half=0.4 looks at one spot, half = half the height shown in m;  &size=420 picture size
 */
import * as THREE from 'three';
import { statueMesh } from '../src/geometry/statueMesh';

const q = new URLSearchParams(location.search);
const list = (k: string, d: string) => (q.get(k) ?? d).split(',');
const el = THREE.MathUtils.degToRad(Number(q.get('el') ?? 20));
const W = Number(q.get('size') ?? 420);
const H = W;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

for (const id of list('ids', '')) {
  const meta = await (await fetch(`/.statue-cache/${id}.json`, { cache: 'no-store' })).json();
  const bin = await (await fetch(`/.statue-cache/${id}.bin`, { cache: 'no-store' })).arrayBuffer();
  const h = document.createElement('h3');
  h.textContent = `${id} — ${meta.lods[0].i / 3} tris`;
  const row = document.createElement('div');
  row.className = 'row';
  document.body.append(h, row);
  const photo = q.get('photo') ?? id;
  for (const p of list('p', '0')) {
    const img = new Image();
    img.src = `/reference/photos/${photo}/${p}.jpg`;
    row.append(img);
    await img.decode().catch(() => {});
  }
  const l = meta.lods[Number(q.get('lod') ?? 0)];
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ebe2cf');
  scene.add(statueMesh(bin, l));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: '#d9cdb5' }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const y0 = Number(q.get('y0') ?? Math.max(0, l.lo[1]));
  const y1 = Number(q.get('y1') ?? l.hi[1]);
  const wide = Math.max(l.hi[0] - l.lo[0], l.hi[2] - l.lo[2]);
  const half = q.has('half') ? Number(q.get('half')) : q.has('y1') ? (y1 - y0) * 0.55 : ((y1 - y0) * Math.cos(el) * 0.5 + wide * Math.sin(el) * 0.4) * 1.08;
  const centre = q.has('at') ? new THREE.Vector3(...list('at', '').map(Number)) : new THREE.Vector3((l.lo[0] + l.hi[0]) / 2, (y0 + y1) / 2, (l.lo[2] + l.hi[2]) / 2);
  for (const azs of list('az', '0,-40,90')) {
    const az = THREE.MathUtils.degToRad(Number(azs));
    const cam = new THREE.OrthographicCamera(-half, half, half, -half, -500, 3500);
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    cam.position.copy(centre).addScaledVector(dir, 500);
    cam.lookAt(centre);
    cam.zoom = 1;
    cam.updateProjectionMatrix();
    const sun = new THREE.DirectionalLight('#fff2d4', 2.75);
    sun.position.copy(centre).add(new THREE.Vector3(Math.sin(az - 0.9), 1.0, Math.cos(az - 0.9)).multiplyScalar(60));
    sun.target.position.copy(centre);
    sun.castShadow = true;
    const r = half * 1.8;
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 200 });
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.04;
    const hemi = new THREE.HemisphereLight('#c7e0ff', '#d8c3a3', 0.78);
    scene.add(sun, sun.target, hemi);
    renderer.render(scene, cam);
    scene.remove(sun, sun.target, hemi);
    sun.dispose();
    const c = document.createElement('canvas');
    c.width = W * 2;
    c.height = H * 2;
    c.style.height = `${H}px`;
    c.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
    row.append(c);
  }
}
document.title = 'ready';
document.body.dataset.ready = '1';
