import { fold } from './detail';
import * as T from 'three';
import { Batch, pi, shape, random, type Point, V } from './kit';
export type Blade = 'alocasia' | 'banana' | 'fern' | 'pothos' | 'lance' | 'oval' | 'palm' | 'petal';

// At a split duplicate the entire cross section, holding only the midrib
// fixed. This lets each strip fall separately without punching saw teeth
// out of the margin. Lengths below are fractions of the full blade.
export function blade(kind: Blade, variant: number, detailed = false) {
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    rgb: number[] = [];
  const banana = kind === 'banana',
    fern = kind === 'fern',
    heart = kind === 'pothos' || kind === 'alocasia',
    long = kind === 'palm';
  const n = banana ? 22 : fern ? 34 : heart ? 15 : detailed ? 9 : long ? 5 : 4,
    w = banana ? 2 : fern ? 4 : heart ? 4 : 1;
  const R = random(6161 * variant + 43461),
    curl = (banana ? 0.47 : fern ? 0.43 : long ? 0.26 : 0.16) * (0.7 + R() * 0.62),
    twist = R() - 0.5;
  const freq = R() * 11 + 25,
    phase = R() * 6,
    skew = R() - 0.5;
  const rows: number[][] = [];
  for (const side of [-1, 1]) {
    const strip: number[] = [];
    rows.push(strip);
    const tears = new Set<number>();
    if (banana) for (let j = 0; j < variant + (variant > 1 ? 1 : 0); j++) tears.add(3 + Math.floor(R() * (n - 5)));
    let drop = 0,
      prev = -1;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        cut = tears.has(i),
        wave = Math.sin(t * freq + phase + side);
      const width =
        0.001 +
        Math.sin(pi * t) ** (banana ? 0.28 : fern ? 0.68 : heart ? 0.46 : long ? 0.43 : 0.78) *
          (heart ? 1.72 - 1.59 * t : fern ? 0.61 + 0.72 * t : kind === 'petal' ? 0.45 + t : 1);
      for (let row = 0; row <= (cut ? 1 : 0); row++) {
        if (row) {
          prev = -1;
          drop = 0.018 + R() * 0.077;
        }
        const base = pos.length / 3;
        for (let j = 0; j <= w; j++) {
          const f = w >= 4 && j === 1 ? 0.044 : j / w,
            u = side * f,
            edge = f ** 3;
          const dry = variant > 1 && f === 1 && (t > 0.91 || cut || wave > 0.83);
          const x = u * width * (1 + (banana ? 0.042 : 0.015) * edge * wave + skew * 0.07 * side * t - drop * edge * 2);
          const z =
            t +
            (heart ? -0.24 * Math.sin(pi * f * 0.8) * Math.sin(pi * Math.sqrt(t)) * (1 - t) + 0.04 * f * f : 0) +
            (banana ? 0.034 * f * Math.sin(pi * t) : 0) +
            (row ? 0.01 * f : 0);
          const ridge = w >= 4 && j === 0 ? (banana ? 0.006 : 0.003) * (1 - t) : 0;
          const y =
            ridge * Math.min(1, t * 40) -
            curl * t * t * (0.55 + 0.45 * t) +
            Math.abs(x) * ((banana ? 0.091 : 0.057) - 0.053 * f + twist * side * t * 0.17) +
            edge * (fern ? 0.015 : banana ? 0.013 : 0.006) * wave -
            drop * f * f * width;
          pos.push(x + skew * 0.14 * t * t, y, z);
          uv.push((1 + u) / 2, kind === 'pothos' ? 0.58 * t + variant * 0.133 : t);
          const light = (0.63 + 0.37 * Math.sin(t * 2.1)) * (j === 0 ? 1.14 : 1);
          if (dry && banana) rgb.push(0.66, 0.43, 0.34);
          else if (dry) rgb.push(1.34, 0.61, 0.18);
          else rgb.push(light, light, light);
          if (prev >= 0 && j) {
            const a = prev + j - 1,
              d = base + j;
            if (side > 0) idx.push(a, d - 1, d, a, d, a + 1);
            else idx.push(a, d, d - 1, a, a + 1, d);
          }
        }
        if (w >= 4) {
          const a = base + w,
            b = a + 1;
          pos.push(pos[a * 3] * 0.992, pos[a * 3 + 1] - 0.0016, pos[a * 3 + 2]);
          rgb.push(0.54, 0.48, 0.32);
          uv.push((1 + side) / 2, t);
          if (prev >= 0) idx.push(prev + w, a, b, b, prev + w + 1, prev + w);
        }
        strip.push(base, base + w);
        prev = base;
      }
    }
  }
  const g = shape(pos, idx, uv, rgb);
  // Preserve the discontinuities between torn banana strips at every distance.
  if (!banana) g.userData.far = fold(g, rows, fern ? 8 : heart ? 5 : 2);
  return g;
}
export function leaf(
  b: Batch,
  m: T.Material,
  kind: Blade,
  variant: number,
  p: Point,
  yaw: number,
  lift: number,
  roll: number,
  length: number,
  width: number,
  color: number,
  k = 1,
) {
  b.put(
    kind + variant,
    () => blade(kind, variant, b.garden),
    m,
    p,
    new V(width / 2, length, length),
    new T.Quaternion().setFromEuler(new T.Euler(-lift, yaw, roll, 'YXZ')),
    color,
    k,
  );
}
