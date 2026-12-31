import { CatmullRomCurve3, PlaneGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import type { Finish, Studio } from './east.ts';

type Point = [number, number, number];
// Cross-sections are height, radii, optional fore/aft displacement and fold depth.
type Section = [number, number, number, number?, number?];
export function forms(s: Studio) {
  const { put, pose } = s;
  function hoop(f: Finish, x: number, y: number, z: number, r: number, wire: number, vertical = false, n = 40) {
    put('hoop' + [r, wire, n], () => new TorusGeometry(r, wire, 6, n), f, pose(x, y, z, 0, vertical ? 0 : Math.PI / 2));
  }
  function cord(f: Finish, r: number, points: Point[], n = 24, sides = 6) {
    put(
      'cord' + [r, n, sides, ...points],
      () => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), n, r, sides),
      f,
      pose(0, 0, 0),
    );
  }
  function loft(f: Finish, sections: Section[], n = 48, folds = 0, arc = Math.PI * 2, repeat = 1) {
    put(
      'loft' + [n, folds, arc, repeat, JSON.stringify(sections)],
      () => {
        const g = new PlaneGeometry(1, 1, n, sections.length - 1);
        const { position: p, uv } = g.attributes;
        sections.forEach(([y, rx, rz, z = 0, depth = 0], j) => {
          for (let k = 0; k <= n; k++) {
            const a = (k / n - 0.5) * arc,
              t = 1 + depth * (Math.cos(folds * a) + 0.27 * Math.sin(2 * folds * a));
            const i = (sections.length - 1 - j) * (n + 1) + k;
            p.setXYZ(i, Math.sin(a) * rx * t, y, z + Math.cos(a) * rz * t);
            uv.setXY(i, (k / n) * repeat, (y - sections[0][0]) * repeat * 0.5);
          }
        });
        g.computeVertexNormals();
        return g;
      },
      f,
      pose(0, 0, 0),
    );
  }
  return { hoop, cord, loft };
}
