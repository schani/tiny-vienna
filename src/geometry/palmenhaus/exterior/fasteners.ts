import * as THREE from 'three';
import { wingSection } from './layout';

/** Rivets follow the flange along its own length. Two fasteners in a row,
 * every 12 cm, with the domed head proud of the enamel by 16 mm. */
export function fasteners() {
  const matrices: THREE.Matrix4[] = [];
  const center = new THREE.Vector3(32.425, 5.5, 1);
  for (let i = 1; i < wingSection.length; i++) {
    const [z, y] = wingSection[i - 1], [b, h] = wingSection[i];
    const d = Math.hypot(b - z, h - y), n = Math.round(d / 0.12);
    const up = (z - b) / d, front = (h - y) / d;
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      for (const x of [32.15, 32.7]) for (const side of [-1, 1]) {
        const m = new THREE.Matrix4().makeRotationX(Math.atan2(front, up));
        m.setPosition(x + side * 0.071 - center.x, y + (h - y) * t + up * 0.258 - center.y, z + (b - z) * t + front * 0.258 - center.z);
        matrices.push(m);
      }
    }
  }
  const heads = new THREE.SphereGeometry(0.019, 7, 3, 0, 2 * Math.PI, 0, Math.PI / 2);
  const bolts = new THREE.InstancedMesh(heads, new THREE.MeshStandardMaterial({ color: '#92ac92', roughness: 0.64 }), matrices.length);
  matrices.forEach((m, i) => bolts.setMatrixAt(i, m));
  bolts.castShadow = bolts.receiveShadow = true;
  const lod = new THREE.LOD();
  lod.name = 'Nieten';
  lod.position.copy(center);
  lod.addLevel(bolts, 0);
  lod.addLevel(new THREE.Group(), 23, 0.15);
  return lod;
}
