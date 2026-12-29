import * as THREE from 'three';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import type { Strand } from '../../heroes/hofburgOrnament';

/**
 * Carved ornament on a wall that looks to +z: the strands of the ornament kit, rounded by shading instead of many small faces, and without
 * the faces that look into the wall (`free`: all round). A front of 250 m with a head over every window needs both.
 */
export function carve(p: Part, m: Mat, list: Strand[], per = 1, free = false) {
  p.curve(() => {
    for (const s of list) {
      const wide = Math.max(...s.r);
      // from seven sides on the shading runs smoothly over the edges
      const n = wide < 0.06 ? 5 : Math.min(14, Math.round(wide * 16) + 6);
      const line = new THREE.CatmullRomCurve3(s.pts.map((v) => new THREE.Vector3(...v)));
      const k = (s.pts.length - 1) * per;
      const rows = Array.from({ length: k + 1 }, (_, i) => {
        const c = line.getPoint(i / k);
        const d = line.getPoint(Math.min(1, (i + 0.5) / k)).sub(line.getPoint(Math.max(0, (i - 0.5) / k))).normalize();
        const a = new THREE.Vector3(0, 0, 1).addScaledVector(d, -d.z);
        if (a.lengthSq() < 1e-4) a.set(1, 0, 0);
        a.normalize();
        const b = d.clone().cross(a);
        const t = i / per;
        const j = Math.min(s.pts.length - 2, Math.floor(t));
        const f = t - j;
        const r = s.r[j] + (s.r[j + 1] - s.r[j]) * f * f * (3 - 2 * f);
        return Array.from({ length: n }, (_, q): V3 => {
          const w = ((q + 0.5) / n) * 2 * Math.PI;
          const [u, v] = [Math.cos(w) * r, Math.sin(w) * r];
          return [c.x + a.x * u + b.x * v, c.y + a.y * u + b.y * v, c.z + a.z * u + b.z * v];
        });
      });
      const face = (a: V3, b: V3, c: V3) => {
        const [ux, uy, uz, vx, vy, vz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2], c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const [x, y, z] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
        const l = Math.hypot(x, y, z);
        if (l > 1e-7 && (free || z / l > -0.42)) p.tri(m, a, b, c);
      };
      // open ends are closed
      for (const [i, e] of [[0, 0], [k, s.r.length - 1]]) if (s.r[e] > 0.05) {
        const c = line.getPoint(i / k).toArray();
        for (let q = 0; q < n; q++) face(c, rows[i][i ? q : (q + 1) % n], rows[i][i ? (q + 1) % n : q]);
      }
      for (let i = 0; i < k; i++) for (let q = 0; q < n; q++) {
        const e = (q + 1) % n;
        face(rows[i][q], rows[i][e], rows[i + 1][e]);
        face(rows[i][q], rows[i + 1][e], rows[i + 1][q]);
      }
    }
  });
}
