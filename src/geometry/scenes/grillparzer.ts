import * as THREE from 'three';
import { setShapes } from '../../render/detail';
import { instancedM } from '../kit';
import { rng } from '../life/kit';
import { groundHeight } from '../terrain';
import { hedge, plantMat } from '../trees';

// The box edging in the view towards Grillparzer is the south parterre
// of the rose garden. The central walk ends at the recess between the two beds.
export function grillparzer(group: THREE.Group) {
  const R = rng(20127),
    segments: THREE.Matrix4[] = [];
  function line(u: number, v: number, end: number, to: number, height = 0.43) {
    const dx = end - u,
      dz = to - v,
      length = Math.hypot(dx, dz),
      n = Math.ceil(length / 0.69);
    for (let j = 0; j < n; j++) {
      const k = (j + 0.5) / n,
        a = u + k * dx,
        b = v + k * dz;
      const x = -669.65 + 0.98163 * a - 0.19081 * b,
        z = -267.2 + 0.19081 * a + 0.98163 * b;
      const m = new THREE.Matrix4().makeRotationY(-0.192 - Math.atan2(dz, dx) + (R() < 0.5 ? Math.PI : 0));
      m.scale(new THREE.Vector3(length / (n * 0.68) + 0.06, (height + 0.027 * (R() - 0.5)) / 0.43, 1));
      segments.push(m.setPosition(x, groundHeight(x, z) + 0.323, z));
    }
  }
  for (const v of [-34.6, 32.9, 107.8]) {
    for (const u of [-10, 0, 10]) {
      const r = u ? 2.19 : 3.76,
        n = u ? 23 : 38;
      for (let i = 0; i < n; i++) {
        const a = (2 * Math.PI * i) / n,
          b = (2 * Math.PI * (i + 1)) / n;
        line(0.3 + u + r * Math.sin(a), v + r * Math.cos(a), 0.3 + u + r * Math.sin(b), v + r * Math.cos(b));
      }
    }
    // Convex outer corners and a concave sweep on the side towards the lawn.
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const points = [
          [3, 16.2],
          [10.5, 16.2],
          [11.5, 16],
          [11.8, 15.4],
          [11.8, 5.4],
          [11.5, 5],
          [10.8, 5.2],
        ];
        for (let i = 1; i <= 14; i++) {
          const a = (i * Math.PI) / 28;
          points.push([3.05 + 7.75 * Math.cos(a), 5.2 + 10.25 * Math.sin(a)]);
        }
        points.forEach(([x, z], i) => {
          const [a, b] = points[(i + 1) % points.length];
          line(0.3 + sx * x, v + sz * z, 0.3 + sx * a, v + sz * b, 0.34);
        });
      }
  }
  line(-1.4, 134.5, 1.7, 134.5, 0.56);
  const near = hedge(0.69, 0.43, 0.36, '#456624', 182, 82, 0.18),
    mid = hedge(0.69, 0.43, 0.36, '#456624', 182, 18, 0.36);
  const box = instancedM(group, near, plantMat(), segments, true, 'Grillparzer · Buchs')!;
  setShapes(box, near, hedge(0.69, 0.43, 0.36, '#456624', 182, 7, 0.52), 10, mid, mid, 17);
}
