import * as THREE from 'three';
import { setShapes } from '../../../render/detail';
import { CLOSE } from '../../kit';
import { groundHeight } from '../../terrain';
import { boxwood, bush, plantMat } from '../../trees';
import type { Lift } from './height';
import { noise } from './plan';

/** foot in the middle, half width, height; `bloom`: with flowers */
export interface Shrub { x: number; y: number; z: number; r: number; h: number; bloom?: boolean; clipped?: boolean; tapered?: boolean }

/** Leafy shrubs, all of a place in one draw call (those with flowers in another), each with a turn and a green of its own. */
export function shrubs(list: Shrub[], lift?: Lift): THREE.InstancedMesh[] {
  return [0, 1, 2, 3].flatMap((kind) => {
    const clipped = kind >= 2, tapered = kind === 3, bloom = kind === 1;
    const some = list.filter((s) => (s.tapered ? 3 : s.clipped ? 2 : s.bloom ? 1 : 0) === kind);
    if (!some.length) return [];
    const shape = (sprigs: number, size: number) => clipped ? boxwood(Math.max(tapered ? 64 : 40, sprigs * (tapered ? 4 : 2)), tapered) : bush(bloom ? 'fan' : 'ovate', '#7d9155', 47 + +bloom, sprigs, size, bloom ? '#d0607a' : '');
    const near = shape(170, 0.44);
    const mesh = new THREE.InstancedMesh(near, plantMat(), some.length);
    const [m, turn, c] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Color()];
    const up = new THREE.Vector3(0, 1, 0);
    some.forEach(({ x, y, z, r, h }, i) => {
      // the app adds the ground's height at the foot; the river's own differs from it
      const at = y + h * 0.5 + (lift ? lift(x, y, z) - groundHeight(x, z) : 0);
      const k = noise(x, z);
      mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, at, z), turn.setFromAxisAngle(up, k * 6.28), clipped ? new THREE.Vector3(r, h / 2, r) : new THREE.Vector3(r * (0.95 + 0.25 * k), h * 0.58, r * (1.2 - 0.25 * k))));
      const l = 0.72 + 0.36 * noise(z, x);
      mesh.setColorAt(i, c.setRGB(l * (0.92 + 0.2 * noise(x, 4)), l, l * 0.92));
    });
    // no building's
    near.setAttribute('aBld', new THREE.InstancedBufferAttribute(new Float32Array(some.length), 1));
    const [mid, far] = [shape(26, 0.95), shape(9, 1.5)];
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = 'shrubs';
    setShapes(mesh, near, far, CLOSE, mid);
    return [mesh];
  });
}
