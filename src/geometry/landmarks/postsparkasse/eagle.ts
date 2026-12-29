import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';

/** two-headed eagle of the empire with crown and shield, in grey stone on the granite beside the entrance; about 1.5 m high round (x, y) */
export function eagle(p: Part, x: number, y: number, z: number) {
  const m: Mat = '#8f8b82';
  const dark: Mat = '#827e76';
  p.box('#c6bba4', x - 0.86, x + 0.86, y - 0.92, y + 0.95, z, z + 0.06);
  const f = z + 0.06;
  for (const s of [-1, 1]) {
    // wing: arm and three rows of feathers falling from it
    const arm: Pt2[] = [[0.12, 0.2], [0.34, 0.42], [0.52, 0.5], [0.64, 0.44]];
    for (let i = 0; i + 1 < arm.length; i++) p.limb(m, [x + s * arm[i][0], y + arm[i][1], f + 0.04], [x + s * arm[i + 1][0], y + arm[i + 1][1], f + 0.04], 0.075 - i * 0.01, 0.065 - i * 0.012, 7);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const a: Pt2 = [x + s * (0.2 + 0.46 * t), y + 0.28 + 0.2 * Math.sin(t * 2.2)];
      const b: Pt2 = [x + s * (0.3 + 0.48 * t), y - 0.36 + 0.42 * t * t];
      leaf(p, i % 2 ? m : dark, a, b, 0.085, f + 0.005 * (i % 2), 0.05, -s * 0.05);
    }
    for (let i = 0; i < 6; i++) leaf(p, m, [x + s * (0.24 + 0.07 * i), y + 0.36 + 0.02 * i], [x + s * (0.3 + 0.07 * i), y + 0.1 + 0.03 * i], 0.08, f + 0.04, 0.05, 0);
    // leg with sceptre and orb, tail
    p.limb(m, [x + s * 0.16, y - 0.3, f + 0.05], [x + s * 0.34, y - 0.46, f + 0.05], 0.06, 0.04, 6);
    for (let i = 0; i < 3; i++) p.limb(dark, [x + s * 0.34, y - 0.46, f + 0.05], [x + s * (0.36 + 0.06 * i), y - 0.58 + 0.05 * i, f + 0.04], 0.024, 0.012, 5);
    for (let i = 0; i < 3; i++) leaf(p, i % 2 ? dark : m, [x + s * 0.05 * i, y - 0.36], [x + s * (0.05 + 0.13 * i), y - 0.84 + 0.07 * i], 0.1, f + 0.01, 0.05, s * 0.04);
    // neck, head, beak, small crown
    const neck: V3[] = [[x + s * 0.07, y + 0.3, f + 0.05], [x + s * 0.09, y + 0.48, f + 0.06], [x + s * 0.17, y + 0.57, f + 0.06]];
    p.limb(m, neck[0], neck[1], 0.07, 0.05, 7);
    p.limb(m, neck[1], neck[2], 0.052, 0.045, 7);
    p.limb(dark, neck[2], [x + s * 0.27, y + 0.53, f + 0.05], 0.03, 0.006, 5);
    p.box(m, x + s * 0.16 - 0.05, x + s * 0.16 + 0.05, y + 0.61, y + 0.66, f, f + 0.09);
  }
  // shield with a raised rim, chain round it, great crown
  const rim: Pt2[] = [[-0.2, 0.26], [0.2, 0.26], [0.21, 0], [0.15, -0.2], [0, -0.33], [-0.15, -0.2], [-0.21, 0]];
  const ccw = (k: number) => [...rim].reverse().map(([u, v]): Pt2 => [x + u * k, y + v * k]);
  p.prism(m, ccw(1.12), f, f + 0.08);
  p.prism(dark, ccw(0.96), f, f + 0.1);
  p.box(m, x - 0.012, x + 0.012, y - 0.26, y + 0.23, f + 0.1, f + 0.115);
  p.box(m, x - 0.18, x + 0.18, y + 0.02, y + 0.045, f + 0.1, f + 0.115);
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (1 + i / 12);
    p.ball(m, [x + Math.cos(a) * 0.29, y + 0.02 + Math.sin(a) * 0.4, f + 0.04], 0.024, 5);
  }
  p.box(m, x - 0.13, x + 0.13, y + 0.7, y + 0.75, f, f + 0.12);
  p.ball(m, [x, y + 0.8, f + 0.04], [0.12, 0.1, 0.08], 8);
  p.box(m, x - 0.012, x + 0.012, y + 0.88, y + 0.98, f + 0.03, f + 0.055);
  p.box(m, x - 0.04, x + 0.04, y + 0.92, y + 0.945, f + 0.03, f + 0.055);
}
