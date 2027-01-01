import * as THREE from 'three';
import { setShapes, tintInstance } from '../../../render/detail';
import type { V3 } from '../../heroes/iconicKit';
import { CLOSE } from '../../kit';
import { groundHeight } from '../../terrain';
import { curtain, plantMat } from '../../trees';
import type { Lift } from './height';
import { noise } from './plan';

/** a creeper that hangs over an edge from a to b on the side `out`, `drop` deep; `top`: grown over the coping as well */
export interface Vine { a: V3; b: V3; out: [number, number]; drop: number; top?: boolean }

/** Leafy mats over the river walls, all in one draw call; some strands have turned red, as wild vine does. */
export function creepers(list: Vine[], lift: Lift, garden?: { setAutumn: (autumn: boolean) => void }): THREE.InstancedMesh[] {
  const deciduous: number[] = [];
  const [ms, tones] = [[] as THREE.Matrix4[], [] as THREE.Color[]];
  const [turn, lean] = [new THREE.Quaternion(), new THREE.Quaternion()];
  const [up, side, face] = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)];
  const put = (x: number, y: number, z: number, out: [number, number], back: number, size: number, k: number, red: number) => {
    turn.setFromAxisAngle(up, Math.atan2(out[0], out[1])).multiply(lean.setFromAxisAngle(side, -back)).multiply(lean.setFromAxisAngle(face, (k - 0.5) * 0.7));
    ms.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + lift(x, y, z) - groundHeight(x, z), z), turn, new THREE.Vector3(size * (k > 0.5 ? 1 : -1), size, size)));
    const l = 0.78 + 0.34 * noise(z * 3, x + y);
    if (garden && red > 0.8) deciduous.push(tones.length);
    tones.push(!garden && red > 0.8 ? new THREE.Color(1.5 * l, 0.62 * l, 0.6 * l) : new THREE.Color(l * (0.9 + 0.3 * k), l, l * 0.9));
  };
  for (const { a, b, out, drop, top } of list) {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.round(l / 0.34));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      // longest in the middle, single strands far below the rest
      const deep = garden ? drop - 0.05 * noise(i, l) : drop * (0.3 + 0.4 * Math.sin(Math.PI * t) + 0.5 * noise(a[0] + i, a[2]) ** 2);
      const [x, y, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      // whole strands turn at a time
      const red = noise(i >> 1, a[0] + a[2]);
      if (top) for (const d of [-0.28, -0.02]) put(x + out[0] * d, y + 0.01, z + out[1] * d, out, 1.35, 0.95, noise(i, d + a[0]), red);
      for (let d = 0.1; d < deep; d += 0.33) {
        const k = noise(x * 5 + d, z);
        if (garden) {
          // Persistent ivy covers the masonry. Overlapping shoots stand
          // proud of it in clumps, leaving a shadow under their tips.
          const clump = noise(Math.floor(i / 3), Math.floor(d * 1.4) + a[2]);
          const reach = 0.055 + 0.21 * clump + 0.065 * k;
          const fall = y - d - 0.08 + (k - 0.5) * 0.16;
          put(x + out[0] * reach, fall, z + out[1] * reach, out, 0.58 * (k - 0.25), 0.92 + 0.18 * k, k, 0);
          if (clump > 0.38) {
            const tip = reach + 0.12 + 0.09 * noise(x, d);
            put(x + out[0] * tip + out[1] * 0.14, fall + 0.13, z + out[1] * tip - out[0] * 0.14,
              out, 0.25 - k * 0.68, 0.76 + 0.24 * clump, 1 - k, red - d * 0.025);
          }
          continue;
        }
        // thinner towards the tips
        put(x + out[0] * 0.07, y - d - 0.1, z + out[1] * 0.07, out, 0.08, (1.15 - 0.5 * (d / deep) ** 2) * (0.85 + 0.3 * k), k, red - 0.15 * (d / deep));
      }
    }
  }
  if (!ms.length) return [];
  const shape = (sprigs: number, size: number) => curtain('lobed', '#7f9155', 61, sprigs, size);
  const near = garden ? shape(22, 0.205) : shape(13, 0.3);
  const mesh = new THREE.InstancedMesh(near, plantMat(), ms.length);
  ms.forEach((m, i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, tones[i]); });
  if (garden) {
    let warm = false;
    const patches = deciduous.map((i) => ({ i, green: tones[i], gold: new THREE.Color(1.9, 0.34 + 0.58 * noise(i), 0.14) }));
    garden.setAutumn = (autumn) => {
      if (warm === autumn) return;
      warm = autumn;
      for (const { i, green, gold } of patches) tintInstance(mesh, i, warm ? gold : green);
    };
  }
  // no building's
  near.setAttribute('aBld', new THREE.InstancedBufferAttribute(new Float32Array(ms.length), 1));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.name = 'creepers';
  setShapes(mesh, near, shape(2, 0.62), CLOSE, shape(5, 0.46));
  return [mesh];
}
