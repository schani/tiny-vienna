import * as THREE from 'three';
import type { GridLamp } from './lightGrid';

const p = new THREE.Vector3();
const m = new THREE.Matrix4();

/** Every glowing lamp body and every lit shop window as a source for the light grid; call once everything stands in place. */
export function cityLamps(ground: THREE.Object3D, glow: THREE.Material | null, shops: THREE.Object3D[], streetAt: (x: number, z: number) => number): GridLamp[] {
  const out: GridLamp[] = [];
  ground.updateMatrixWorld(true);
  ground.traverse((o) => {
    const mesh = o as THREE.InstancedMesh;
    if (!mesh.isInstancedMesh || mesh.material !== glow) return;
    mesh.geometry.computeBoundingSphere();
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      p.copy(mesh.geometry.boundingSphere!.center).applyMatrix4(m).applyMatrix4(mesh.matrixWorld);
      const up = p.y - streetAt(p.x, p.z);
      // tall and hung lamps throw their light down, lanterns all round
      const tall = up > 6.4;
      if (up < 1.2) out.push({ x: p.x, y: p.y, z: p.z, color: '#ffd9a0', power: 0.25, reach: 5 });
      else out.push({ x: p.x, y: p.y - 0.3, z: p.z, color: tall ? '#ffe6c4' : '#ffc27c', power: tall ? 9 : 5.5, reach: tall ? 25 : 18, down: tall });
    }
  });
  // The four marker corners describe the opening and its outward offset.
  for (const s of shops) {
    s.updateMatrixWorld(true);
    const markers: THREE.Object3D[] = [];
    s.traverse((o) => {
      if (o.name !== 'shop-glow') return;
      markers.push(o);
      const mesh = o as THREE.Mesh;
      const pos = mesh.geometry.getAttribute('position');
      const per = mesh.geometry.index ? 4 : 6;
      const box = new THREE.Box3();
      for (let i = 0; i + per <= pos.count; i += per) {
        box.makeEmpty();
        for (let k = 0; k < per; k++) box.expandByPoint(p.fromBufferAttribute(pos, i + k).applyMatrix4(mesh.matrixWorld));
        box.getCenter(p);
        out.push({ x: p.x, y: p.y + 1.7, z: p.z, color: '#ffe2b4', power: 1.5, reach: 7 });
      }
    });
    for (const marker of markers) marker.removeFromParent();
  }
  return out;
}
