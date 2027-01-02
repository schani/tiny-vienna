import * as T from 'three';
import { Batch, shape, pi, V, pigment } from './kit';
import { paint } from './pattern';

// Attacus atlas. The falcate forewing extends beyond the hooked tip;
// the clear triangular windows, transverse bands and eyespot are colour
// on two separately arched, overlapping pairs of wings.
export async function atlas(b: Batch, x: number, y: number, z: number, yaw: number) {
  const o = new V(x, y, z),
    q = new T.Quaternion().setFromEuler(new T.Euler(-pi / 2, yaw, 0, 'YXZ'));
  const local = (u: number, v: number, w: number) => new V(0.119 * u, -0.119 * v, 0.119 * w).applyQuaternion(q).add(o);
  for (const hind of [false, true]) {
    const m = pigment(
      await paint((r, t, n) => {
        const k = r + 0.044 * Math.sin(10 * t + 1.6) + 0.024 * Math.sin(19 * t);
        const vein = Math.cos(52 * t + 2 * r);
        const grit = n * 24 + 6 * vein + 7 * Math.sin(137 * r + vein * 5);
        const shade = (a: number, b: number, c: number) => [a + grit, b + grit, c + grit];
        const window = Math.max(Math.abs(t - 0.37) * 0.79 + 0.51 * (0.59 - r), r - 0.49);
        if (window < 0.1) return shade(225, 221, 194);
        if (window < 0.13) return shade(41, 27, 29);
        if (!hind && t < 0.38 && r > 0.74) {
          if (Math.hypot((t - 0.123) * 22, (r - 0.91) * 35) < 1) return shade(30, 18, 31);
          if (t > 0.14 && t < 0.25 && r < 0.97) return shade(229, 130, 59);
          return shade(252, 210, 131);
        }
        if (r > 0.962) return shade(237, 185, 107);
        if (hind && r > 0.88 && vein > 0.12) return shade(117, 49, 24);
        if (Math.abs(k - 0.653) < 0.015 || Math.abs(k - 0.196) < 0.017) return shade(250, 217, 187);
        if (Math.abs(k - 0.689) < 0.031) return shade(78, 49, 55);
        if (k < 0.19) return shade(143, 59, 36);
        return shade(182 + vein * 13, 75 + r * 29, 43 + r * 21);
      }, 256),
    );
    const border = new T.CatmullRomCurve3(
      (hind
        ? [
            [0.42, 0.04],
            [0.57, -0.25],
            [0.45, -0.49],
            [0.22, -0.74],
            [0.076, -0.73],
            [0.05, -0.45],
            [0.04, -0.22],
          ]
        : [
            [0.44, 0.28],
            [0.74, 0.36],
            [0.94, 0.27],
            [1, 0.09],
            [0.84, 0.145],
            [0.66, -0.11],
            [0.4, -0.22],
            [0.24, -0.11],
          ]
      ).map(([x, z]) => new V(x, 0, z)),
    );
    for (const side of [-1, 1])
      b.put(
        'atlas' + hind + side,
        () => {
          const pos: number[] = [],
            idx: number[] = [],
            uv: number[] = [];
          for (let j = 0; j <= 72; j++) {
            const t = j / 72,
              p = border.getPoint(t);
            for (let i = 0; i <= 16; i++) {
              const r = i / 16,
                a = pos.length / 3;
              pos.push(
                side * (0.023 + p.x * r),
                -0.11 * r - 0.009 * Math.cos(52 * t) * r - (hind ? 0 : 0.022),
                p.z * r + (hind ? -0.054 : 0.028),
              );
              uv.push(r, t);
              if (i && j) idx.push(a - 18, a - 17, a, a - 18, a, a - 1);
            }
          }
          return shape(pos, idx, uv);
        },
        m,
        o,
        new V(0.119, 0.119, 0.119),
        q,
        0xffffff,
      );
  }
  for (let i = 0; i < 9; i++)
    b.ball(local(0, 0.028, 0.07 - 0.038 * i), 0.007 - 0.00024 * i, 0.0038, 0.005, i % 2 ? 0x993c26 : 0xb46743, q);
  for (const s of [-1, 1]) b.rod(local(0, 0.024, 0.09), local(s * 0.12, 0.09, 0.25), 0.00057, 0x9f542e);
}
