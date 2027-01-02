import * as T from 'three';
import { Batch, V, shape, random, pigment, type Point } from './kit';

// Banana pseudostem. Each successive leaf wraps around its neighbours.
// The oldest sheaths dry from the margins and peel away under their own weight.
function sheaths() {
  const p: number[] = [],
    idx: number[] = [],
    rgb: number[] = [],
    R = random(7132);
  for (let i = 0; i < 11; i++) {
    const dry = i < 5,
      a = i * 2.4,
      h = dry ? 0.14 + R() * 0.17 : 0.31 + (i - 5) * 0.03;
    for (let j = 0; j <= 6; j++) {
      const t = Math.min(1, j / 4),
        fall = Math.max(0, (j - 4) / 2);
      for (let k = 0; k <= 6; k++) {
        const u = k / 3 - 1,
          edge = Math.abs(u);
        const theta = a + u * (1.61 - 0.69 * t * t - 0.73 * fall) + 0.23 * t;
        const r = 0.055 - 0.0028 * i - 0.009 * t + 0.006 * edge ** 6 + 0.013 * t * t + 0.026 * fall;
        const y = h * t * (1 - 0.38 * edge ** 3) + 0.004 * R() - 0.092 * fall * fall;
        const n = p.length / 3;
        p.push(Math.sin(theta) * r, y, Math.cos(theta) * r + 0.016 * t);
        const c = new T.Color(dry ? (k % 2 ? 0x99683c : 0x805632) : i > 8 ? 0x8ba04d : 0x748343);
        if (edge === 1 || fall > 0) c.setHex(k === 0 ? 0x654127 : 0xb78a50);
        c.multiplyScalar(0.51 + 0.35 * t + R() * 0.24);
        rgb.push(c.r, c.g, c.b);
        if (j && k) idx.push(n - 8, n - 7, n, n - 8, n, n - 1);
      }
      if (!dry && j === 4) break;
    }
  }
  return shape(p, idx, [], rgb);
}
export function pseudostem(b: Batch, o: Point, h: number, yaw: number) {
  const m = pigment();
  m.vertexColors = true;
  b.put('banana sheaths', sheaths, m, o, new V(h, h, h), new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), yaw), 0xffffff);
}
