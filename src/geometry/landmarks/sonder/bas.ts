import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';

/** Low reliefs with figures: bodies of flattened, tapering limbs, their joints read off photographs. */

/** a limb lying on the ground z: from a to b, radii ra and rb, `d` how far it stands out in parts of its radius */
export function bas(p: Part, m: Mat, a: Pt2, b: Pt2, ra: number, rb: number, z: number, d = 0.7): void {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; const [u, v] = l > 1e-5 ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : [1, 0];
  const rows: Array<[number, number]> = [[-ra, 0], [-ra * 0.8, ra * 0.6], [-ra * 0.35, ra * 0.94], [0, ra], [l, rb], [l + rb * 0.35, rb * 0.94], [l + rb * 0.8, rb * 0.6], [l + rb, 0]];
  const ws = [-1, -0.7, 0, 0.7, 1];
  const at = ([s, r]: [number, number], w: number): V3 => [a[0] + u * s - v * w * r, a[1] + v * s + u * w * r, z + r * d * Math.sqrt(Math.max(0, 1 - w * w))];
  p.curve(() => { for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k + 1 < ws.length; k++) p.quad(m, at(rows[i], ws[k]), at(rows[i], ws[k + 1]), at(rows[i + 1], ws[k + 1]), at(rows[i + 1], ws[k])); });
}
/** joints in parts of the panel's height, x from its left edge: head, neck, hip, then legs and arms as chains, tools as thin bars */
export interface Pose { head: Pt2; neck: Pt2; hip: Pt2; legs: Pt2[][]; arms: Pt2[][]; k?: number }
export function man(p: Part, m: Mat, o: Pose, x: number, y: number, h: number, z: number): void {
  const at = ([a, b]: Pt2): Pt2 => [x + a * h, y + b * h]; const k = (o.k ?? 1) * h; const [n, i] = [at(o.neck), at(o.hip)];
  const mid: Pt2 = [(n[0] + i[0]) / 2, (n[1] + i[1]) / 2];
  bas(p, m, n, mid, 0.098 * k, 0.078 * k, z); bas(p, m, mid, i, 0.078 * k, 0.085 * k, z); const e = at(o.head); bas(p, m, e, [e[0] + 0.002, e[1] - 0.03 * h], 0.062 * k, 0.05 * k, z, 1); bas(p, m, n, e, 0.045 * k, 0.04 * k, z);
  for (const c of o.legs) { const [a, b, d] = c.map(at); bas(p, m, a, b, 0.07 * k, 0.047 * k, z); if (d) { bas(p, m, b, d, 0.05 * k, 0.026 * k, z); bas(p, m, d, [d[0] + (d[0] > b[0] ? 0.05 : -0.05) * h, d[1] - 0.005 * h], 0.026 * k, 0.018 * k, z); } }
  for (const c of o.arms) { const [a, b, d] = c.map(at); bas(p, m, a, b, 0.048 * k, 0.036 * k, z); if (d) { bas(p, m, b, d, 0.037 * k, 0.024 * k, z); bas(p, m, d, d, 0.028 * k, 0.028 * k, z); } }
}
