import { join } from 'node:path';
import { Vector3 } from 'three';
import type { InKit } from '../src/geometry/dom/insideKit';
import type { Tint, V3 } from '../src/geometry/heroes/churchKit';
import { stands } from '../src/geometry/dom/statues';
import { triangles } from './shape';

/** Paint the three carvings of the St Valentine shrine before clustering.
 * The coordinates below are fractions of the height in each particular
 * scan, before it turns towards the middle of the shrine. */
function polychromy(id: string, x: number, y: number, z: number): Tint {
  const flesh: Tint = 'plain:#ac754d',
    gold: Tint = 'gilt:#deb354',
    lining: Tint = 'plain:#a87933';
  const oval = (cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  // The carved sockets and lip creases retain dark glaze. Locate them
  // in the frontal projection of each scan, clear of the veil and mitre.
  if (id === 'brigitta' && z > 0) {
    if (oval(-0.011, 0.904, 0.011, 0.005) || oval(0.024, 0.905, 0.01, 0.005)) return 'plain:#492918';
    if (oval(0.007, 0.876, 0.012, 0.004)) return 'plain:#733422';
  }
  if (id === 'catherine' && z > 0) {
    if (oval(-0.021, 0.896, 0.009, 0.005) || oval(0.009, 0.893, 0.01, 0.005)) return 'plain:#492918';
    if (oval(-0.01, 0.875, 0.012, 0.004)) return 'plain:#733422';
  }
  if (y < 0.061) return 'wood:#5d341c';
  if (id === 'bishop') {
    if (z > -0.080 && (oval(-0.04, 0.832, 0.048, 0.056) || oval(-0.162, 0.685, 0.028, 0.035) || oval(0.043, 0.582, 0.046, 0.033))) return flesh;
    if (y > 0.89 || (y > 0.18 && x < -0.145) || Math.abs(x + 0.04) < 0.012 || Math.abs(y - 0.765 + Math.abs(x + 0.042) * 0.67) < 0.013)
      return gold;
    if (x > 0.005 && y > 0.605 && y < 0.682) return 'wood:#683618';
    if (y < 0.52 && x > -0.135 && y < 0.43 + x * 0.8) return lining;
    return 'cloth:#392c2a';
  }
  if (id === 'brigitta') {
    if (z > 0 && (oval(0.004, 0.908, 0.045, 0.054) || oval(-0.038, 0.711, 0.038, 0.039) || oval(0.044, 0.693, 0.033, 0.036))) return flesh;
    if (y > 0.854) return 'cloth:#b4996a';
    if (Math.abs(x + 0.028) < 0.012 || Math.abs(x) > 0.116 || y < 0.124) return gold;
    return x < -0.028 ? 'cloth:#3f3935' : lining;
  }
  if (z > 0 && (oval(-0.008, 0.907, 0.044, 0.052) || oval(-0.078, 0.608, 0.03, 0.047) || oval(0.079, 0.632, 0.028, 0.045))) return flesh;
  if (y > 0.963 || Math.abs(x + 0.012 + 0.057 * Math.sin(y * 7)) < 0.016 || y < 0.104) return gold;
  if (y > 0.835) return 'wood:#714123';
  return x < -0.051 || (x > 0.106 && y > 0.25) ? lining : 'cloth:#44252a';
}

export async function paintRetable(k: InKit, root: string) {
  const figures = k.figures.filter((f) => f.of?.includes('/retable#'));
  for (const f of stands(figures)) {
    const mesh = await triangles(join(root, 'public/data/scans', f.scan + '.twg'), 0.003);
    const point = (j: number) => new Vector3().fromArray(mesh.pos, 3 * mesh.index[j]);
    const normal = (j: number) =>
      new Vector3()
        .fromArray(mesh.nor, 3 * mesh.index[j])
        .transformDirection(f.place)
        .toArray() as V3;
    for (let j = 0; j < mesh.index.length; j += 3) {
      const a = point(j),
        b = point(j + 1),
        c = point(j + 2);
      const p = a
        .clone()
        .add(b)
        .add(c)
        .multiplyScalar(1 / 3);
      let t = polychromy(f.scan, p.x, p.y, p.z);
      if (t === 'plain:#ac754d') {
        // A brown wash underneath the cheeks, fingers and chin.
        const n = new Vector3().fromArray(mesh.nor, 3 * mesh.index[j]);
        if (n.y + 0.35 * n.z < -0.12) t = 'plain:#754323';
      }
      const at = (v: Vector3) => v.applyMatrix4(f.place).toArray() as V3;
      k.tri(t, at(a), at(b), at(c), 1, undefined, [normal(j), normal(j + 1), normal(j + 2)]);
    }
  }
  // These three are part of the static shape now. The other copies of
  // those scans elsewhere in the church keep their own materials.
  for (const f of figures) f.inStone = true;
}
