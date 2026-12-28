import * as THREE from 'three';
import { free } from '../render/free';

/** Level of detail, `userData.lod`: a mesh for views in which a pixel is `over` to `upTo` metres wide; without `upTo` also for shadows. */
export interface Lod { over: number; upTo?: number; block?: string }

interface Bucket { first: THREE.Mesh; list: THREE.Mesh[] }

/** Merges a static group's plain meshes into one mesh per material, cutting draw calls. */
export function mergeStatic(root: THREE.Object3D): void {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map<string, Bucket>();
  /** how many meshes still need an array */
  const uses = new Map<THREE.TypedArray, number>();
  const arraysOf = (g: THREE.BufferGeometry) => [...Object.values(g.attributes), ...(g.index ? [g.index] : [])].map((a) => a.array);
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    for (const a of arraysOf(m.geometry)) uses.set(a, (uses.get(a) ?? 0) + 1);
    if ((m as THREE.InstancedMesh).isInstancedMesh || Array.isArray(m.material) || !m.visible) return;
    if (m.geometry.morphAttributes.position) return;
    const attrs = Object.keys(m.geometry.attributes).sort().join(',');
    const key = `${m.material.uuid}|${m.castShadow}|${m.receiveShadow}|${attrs}|${JSON.stringify(m.userData.lod)}|${m.userData.fine}|${m.userData.rigid}`;
    const b = buckets.get(key);
    if (b) b.list.push(m);
    else buckets.set(key, { first: m, list: [m] });
  });
  for (const { list } of buckets.values()) for (const m of list) m.removeFromParent();
  for (const { first, list } of buckets.values()) {
    const mesh = new THREE.Mesh(joined(list, inv, uses, arraysOf), first.material);
    mesh.name = first.name;
    if (first.userData.lod) mesh.userData.lod = first.userData.lod;
    mesh.castShadow = first.castShadow;
    mesh.receiveShadow = first.receiveShadow;
    if (first.userData.rigid) mesh.userData.rigid = true;
    if (first.userData.fine) mesh.userData.fine = first.userData.fine;
    mesh.matrixAutoUpdate = false;
    root.add(mesh);
    mesh.updateMatrix();
  }
}

/** numbers above which an array goes at once; smaller ones may be stock that the next building uses as well */
const LARGE = 60000;

function joined(list: THREE.Mesh[], inv: THREE.Matrix4, uses: Map<THREE.TypedArray, number>, arraysOf: (g: THREE.BufferGeometry) => THREE.TypedArray[]): THREE.BufferGeometry {
  const count = (g: THREE.BufferGeometry) => (g.index ?? g.getAttribute('position')).count;
  const total = list.reduce((n, m) => n + count(m.geometry), 0);
  const out = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(list[0].geometry.attributes) as Array<[string, THREE.BufferAttribute]>) {
    // building numbers come as floats and as short numbers
    const Kind = (name === 'aBld' ? Uint16Array : a.array.constructor) as new (n: number) => THREE.TypedArray;
    out.setAttribute(name, new THREE.BufferAttribute(new Kind(total * a.itemSize), a.itemSize, a.normalized));
  }
  const rel = new THREE.Matrix4(), nm = new THREE.Matrix3();
  let from = 0;
  for (const m of list) {
    const g = m.geometry, n = count(g), index = g.index?.array;
    rel.multiplyMatrices(inv, m.matrixWorld);
    nm.getNormalMatrix(rel);
    const e = rel.elements, f = nm.elements;
    // a mirrored shape has its triangles the other way round
    const turned = rel.determinant() < 0;
    for (const [name, { array, itemSize: s, normalized }] of Object.entries(g.attributes) as Array<[string, THREE.BufferAttribute]>) {
      const { array: to, itemSize, normalized: same } = out.getAttribute(name) as THREE.BufferAttribute;
      if (itemSize !== s || same !== normalized) throw new Error(`${m.name}: ${name} differs`);
      for (let i = 0; i < n; i++) {
        const c = turned && i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i;
        const p = (index ? index[c] : c) * s, q = (from + i) * s;
        if (name === 'position') {
          const x = array[p], y = array[p + 1], z = array[p + 2];
          to[q] = e[0] * x + e[4] * y + e[8] * z + e[12];
          to[q + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
          to[q + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        } else if (name === 'normal') {
          const x = array[p], y = array[p + 1], z = array[p + 2];
          const a = f[0] * x + f[3] * y + f[6] * z, b = f[1] * x + f[4] * y + f[7] * z, d = f[2] * x + f[5] * y + f[8] * z;
          const len = Math.sqrt(a * a + b * b + d * d) || 1;
          to[q] = normalized ? Math.round((a / len) * 127) : a / len;
          to[q + 1] = normalized ? Math.round((b / len) * 127) : b / len;
          to[q + 2] = normalized ? Math.round((d / len) * 127) : d / len;
        } else for (let k = 0; k < s; k++) to[q + k] = array[p + k];
      }
    }
    from += n;
    for (const a of arraysOf(g)) {
      const left = uses.get(a)! - 1;
      uses.set(a, left);
      if (!left && a.length > LARGE) free(a);
    }
  }
  return out;
}
