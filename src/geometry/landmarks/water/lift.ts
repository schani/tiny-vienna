import * as THREE from 'three';
import type { CityData } from '../../../types';
import { meshes, type Part } from '../../heroes/iconicKit';
import type { Lift } from './height';

export { liftOf } from './height';

/** no building: neither cut away nor lifted again */
export function settle(mesh: THREE.Mesh, lift: Lift, whole = false): THREE.Mesh {
  const g = mesh.geometry;
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const a = p.array as Float32Array;
  if (whole) {
    g.computeBoundingBox();
    const c = g.boundingBox!.getCenter(new THREE.Vector3());
    const d = lift(c.x, g.boundingBox!.min.y, c.z);
    for (let i = 1; i < a.length; i += 3) a[i] += d;
  } else for (let i = 0; i < a.length; i += 3) a[i + 1] += lift(a[i], a[i + 1], a[i + 2]);
  g.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(p.count), 1));
  mesh.userData.rigid = true;
  return mesh;
}

/** thin ironwork, drawn once for both sides */
let iron: THREE.MeshStandardMaterial | undefined;
export const settled = (p: Part, data: CityData, lift: Lift, thin = false): THREE.Mesh[] =>
  meshes(p, data).map((m) => {
    if (thin) m.material = iron ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide });
    return settle(m, lift);
  });
