import * as THREE from 'three';
import { free } from '../render/free';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Level of detail, `userData.lod`: a mesh for views in which a pixel is `over` to `upTo` metres wide; without `upTo` also for shadows. */
export interface Lod { over: number; upTo?: number; block?: string }

/** Merges a static group's plain meshes into one mesh per material, cutting draw calls. */
export function mergeStatic(root: THREE.Object3D): void {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map<string, { mat: THREE.Material; cast: boolean; recv: boolean; name: string; lod?: Lod; fine?: number; geos: THREE.BufferGeometry[] }>();
  const merged: THREE.Mesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || Array.isArray(m.material) || !m.visible) return;
    if (m.geometry.morphAttributes.position) return;
    const attrs = Object.keys(m.geometry.attributes).sort().join(',');
    const key = `${m.material.uuid}|${m.castShadow}|${m.receiveShadow}|${attrs}|${JSON.stringify(m.userData.lod)}|${m.userData.fine}`;
    const rel = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
    const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(rel);
    for (const name of Object.keys(g.morphAttributes)) delete g.morphAttributes[name];
    if (rel.determinant() < 0) flipWinding(g);
    let b = buckets.get(key);
    if (!b) buckets.set(key, (b = { mat: m.material, cast: m.castShadow, recv: m.receiveShadow, name: m.name, lod: m.userData.lod, fine: m.userData.fine, geos: [] }));
    b.geos.push(g);
    merged.push(m);
  });
  for (const m of merged) m.removeFromParent();
  for (const b of buckets.values()) {
    const geo = mergeGeometries(b.geos);
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, b.mat);
    mesh.name = b.name;
    if (b.lod) mesh.userData.lod = b.lod;
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.recv;
    if (b.fine) mesh.userData.fine = b.fine;
    mesh.matrixAutoUpdate = false;
    root.add(mesh);
    mesh.updateMatrix();
    // these were copies made above
    for (const g of b.geos) {
      g.dispose();
      for (const a of Object.values(g.attributes)) free(a.array);
    }
  }
}

function flipWinding(g: THREE.BufferGeometry): void {
  for (const attr of Object.values(g.attributes) as THREE.BufferAttribute[]) {
    const a = attr.array;
    const s = attr.itemSize;
    for (let t = 0; t < attr.count; t += 3) {
      for (let k = 0; k < s; k++) {
        const i1 = (t + 1) * s + k;
        const i2 = (t + 2) * s + k;
        const v = a[i1];
        a[i1] = a[i2];
        a[i2] = v;
      }
    }
  }
}
