import type { Tint, V3 } from '../heroes/churchKit';
import type { InKit } from './insideKit';

/** Pale stone on the black choir altar. Proportions taken against the 3.5 m
 * panel in the frontal photographs by Bwag and Ricardalovesmonuments. */
const stone: Tint = 'skin:#a39684';
const { sin, cos, PI, abs } = Math;

/** A leaf with a projecting midrib, paired lobes, and a tip that turns back
 * towards the ground. Its axis runs from the stem to the tip, in elevation. */
function frond(k: InKit, [x, y, z]: V3, dx: number, dy: number, w: number, out: number, lobes = 3) {
  const l = Math.hypot(dx, dy),
    rows = lobes * 7 + 4;
  k.net(stone, 8, rows, (i, j) => {
    const u = j / rows,
      v = (i - 4) / 4,
      a = abs(v),
      curl = Math.max(0, (u - 0.76) / 0.24);
    const flute = sin((u * lobes + 0.22) * 2 * PI);
    const b = w * 0.5 * v * (0.47 + 0.53 * sin(PI * u) ** 0.45) * (1 + 0.145 * flute) * (1 - 0.67 * curl);
    const t = u - 0.19 * curl * curl + a * 0.067 * (1 - u) + a * 0.015 * flute;
    const rib = 0.11 * cos(v * PI * 2) + 0.26 * (1 - a) - a * 0.12 + a * 0.085 * flute;
    return [x + dx * t + (dy * b) / l, y + dy * t - (dx * b) / l, z + out * (0.05 + 0.76 * u + 0.27 * curl + rib * sin(PI * u))];
  });
}

/** The spiral is a rolled moulding with a deep channel between turns. */
export function scroll(k: InKit, x: number, y: number, z: number, r: number, s: number) {
  k.ball(stone, [x, y, z], [r, r * 0.84, r * 0.38], 10);
  k.net(
    stone,
    8,
    60,
    (i, j) => {
      const u = j / 60,
        a = PI * (0.58 + 3.85 * u),
        v = (i - 4) / 4,
        R = r * (1.03 - 0.94 * u + v * (0.25 - 0.16 * u));
      return [
        x + s * R * cos(a),
        y + R * sin(a) * 0.88,
        z + r * (0.12 + 0.24 * u + (0.38 - 0.22 * u) * Math.sqrt(1 - v * v) + 0.05 * cos(PI * v * 2)),
      ];
    },
    s < 0,
  );
  k.ball(stone, [x, y, z + r * 0.46], r * 0.13, 8);
}

function flower(k: InKit, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    k.net(stone, 4, 5, (j, h) => {
      const u = h / 5,
        v = j / 2 - 1,
        d = r * (0.1 + 0.9 * u - 0.17 * v * v),
        b = r * v * (0.1 + 0.32 * sin(PI * u * 0.76));
      return [x + d * cos(a) + b * sin(a), y + d * sin(a) - b * cos(a), z + r * (0.15 + 0.31 * sin(u * PI) + 0.12 * v * v)];
    });
  }
  k.ball(stone, [x, y, z + r * 0.43], r * 0.29, 7);
}

/** Two courses of acanthus, set half a leaf apart, under the scrolls. */
export function capital(k: InKit, x: number, top: number, z: number, round: boolean) {
  k.at(x, top, z, 0, () => k.again(`pock cap ${round ? 1 : 0}`, () => {
    if (round) {
      k.lathe(
        stone,
        [
          [0.263, -0.71],
          [0.3, -0.69],
          [0.3, -0.65],
          [0.256, -0.63],
          [0.28, -0.42],
          [0.34, -0.22],
          [0.39, -0.12],
        ],
        0,
        0,
        32,
      );
      k.box(stone, -0.412, 0.412, -0.096, 0, -0.412, 0.412);
    } else {
      k.box(stone, -0.29, 0.29, -0.63, -0.08, -0.1, 0.018);
      k.box(stone, -0.32, 0.32, -0.65, -0.61, -0.08, 0.05);
      k.box(stone, -0.36, 0.36, -0.09, 0, -0.09, 0.145);
    }
    const face = round ? 0.32 : 0;
    for (const [width, y, h, depth, offset] of [
      [0.212, -0.6, 0.47, 0.174, PI / 8],
      [0.194, -0.638, 0.309, 0.15, 0],
    ]) {
      const leaf = () => {
        frond(k, [0, y, 0], 0, h, width, depth);
        for (const s of [-1, 1])
          for (let j = 0; j < 2; j++) {
            frond(
              k,
              [s * 0.027, y + h * (0.14 + 0.18 * j), depth * (0.31 + 0.21 * j)],
              s * width * (0.45 - 0.075 * j),
              h * 0.35,
              width * 0.39,
              depth * 0.36,
              2,
            );
          }
      };
      if (round) k.ring(8, 0.264, leaf, offset);
      else for (let i = -1; i <= 1; i++) k.at(i * 0.178 + (offset ? 0.064 : 0), 0, 0, 0, leaf);
    }
    for (const s of [-1, 1]) {
      scroll(k, s * (round ? 0.296 : 0.25), -0.18, face + 0.115, 0.103, s);
      frond(k, [s * 0.06, -0.395, face + 0.048], s * 0.157, 0.293, 0.084, 0.092, 2);
    }
    flower(k, 0, -0.102, face + 0.149, 0.081);
    for (let i = -3; i <= 3; i++) k.ball(stone, [i * 0.047, -0.194, face + 0.075], [0.021, 0.039, 0.023], 7);
  }));
}

/** A carved ribbon, turning to show the other face as it falls. */
function ribbon(k: InKit, at: (u: number) => V3, w: number, turns: number) {
  k.net(stone, 5, 96, (i, j) => {
    const u = j / 96,
      [x, y, z] = at(u),
      a = at(u - 0.001),
      b = at(u + 0.001);
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1;
    const t = u * PI * turns,
      v = (i / 5 - 0.5) * w,
      d = v * (0.68 + 0.32 * cos(t));
    return [x + (d * dy) / l, y - (d * dx) / l, z + v * sin(t) + 0.12 * w * cos((i * PI) / 2.5)];
  });
}

export function spandrel(k: InKit, s: number, cap: number) {
  const at = (u: number): V3 => [s * (0.721 + 1.045 * u), cap + 0.276 - 0.492 * u - 0.207 * sin(PI * u), 0.535 + 0.084 * sin(PI * u)];
  k.tube(
    stone,
    Array.from({ length: 26 }, (_, i) => at(i / 25)),
    0.038,
    8,
  );
  for (let i = 0; i < 16; i++) {
    const u = (i + 0.5) / 16,
      [x, y, z] = at(u),
      r = 0.056 + 0.049 * sin(PI * u);
    const a = i * 2.4 + s;
    frond(k, [x, y, z + 0.012], s * 0.145, -0.108 + 0.145 * u, r * 1.82, 0.073, 2);
    for (const v of [-1, 1]) {
      if ((i + v) % 3 !== 0) frond(k, [x, y, z + 0.041], s * r * 1.19, r * (0.93 * v - 0.43 + 0.58 * u), r * 0.93, 0.073, 2);
      const xx = x + s * v * r * 0.41 * (1 - u),
        yy = y + v * r * 0.54,
        radius = r * (0.545 + 0.095 * sin(a + v));
      const p: V3 = [xx, yy, z + 0.058 + 0.021 * cos(a + v)];
      if ((i + v) % 4 === 1) flower(k, ...p, radius * 1.16);
      else {
        k.ball(stone, p, [radius, radius * (0.95 + 0.18 * cos(a)), radius * 0.88], 9);
        if (i % 3) k.ball(stone, [xx + 0.006, yy + 0.008, p[2] + radius * 0.8], radius * 0.16, 6);
      }
    }
  }
  ribbon(
    k,
    (u) => [s * (0.695 + 1.1 * u + 0.017 * sin(PI * 8 * u)), cap + 0.38 - 0.56 * u + 0.048 * sin(PI * 9 * u), 0.54 + 0.036 * cos(PI * 9 * u)],
    0.053,
    10,
  );
  ribbon(k, (u) => [s * (1.754 - 0.124 * u + 0.041 * sin(PI * 4 * u)), cap - 0.19 - 0.224 * u, 0.51 + 0.028 * sin(u * PI * 3)], 0.049, 3);
  flower(k, s * 0.72, cap + 0.31, 0.63, 0.093);
  scroll(k, s * 0.54, cap + 0.04, 0.57, 0.145, -s);
  scroll(k, s * 0.424, cap + 0.43, 0.51, 0.079, s);
  frond(k, [s * 0.51, cap + 0.129, 0.54], -s * 0.18, 0.364, 0.132, 0.123, 2);
  frond(k, [s * 0.57, cap + 0.12, 0.53], -s * 0.26, 0.135, 0.116, 0.104, 2);
  // A pendant tied to the outside of the arch, clear of its moulding.
  flower(k, s * 1.959, cap - 0.53, 0.501, 0.062);
  for (let j = -1; j <= 1; j++) frond(k, [s * 1.955, cap - 0.55, 0.494], s * j * 0.085, -0.25 + 0.063 * abs(j), 0.076, 0.075, 2);
}

/** The long primaries overlap a second, shorter row of coverts. */
export function wing(k: InKit, s: number, y: number) {
  for (const row of [0, 1])
    for (let i = 0; i < 8; i++) {
      const q = i / 7,
        length = (0.66 - 0.34 * q) * (1 - row * 0.46);
      k.net(
        stone,
        8,
        12,
        (j, h) => {
          const u = h / 12,
            v = (j - 4) / 4,
            t = u * (1 - 0.094 * v * v),
            width = 0.054 * (0.3 + 0.7 * sin(PI * u * 0.93) ** 0.52);
          return [
            s * (0.058 + t * length),
            y + 0.139 - 0.045 * q + t * (0.232 - 0.223 * q) + 0.023 * sin(PI * t) + v * width,
            0.552 + 0.051 * row + 0.052 * sin(PI * u) - 0.005 * i + 0.017 * (1 - abs(v)) + 0.012 * cos(v * PI * 2),
          ];
        },
        s > 0,
      );
    }
}

/** Small black dentils in the shadow below the pale consoles and rosettes. */
export function cornice(k: InKit, black: Tint, x0: number, x1: number, y0: number, y1: number, z: number, n: number) {
  for (let i = 0; i < 4 * n; i++) {
    const u = (i + 0.5) / (4 * n),
      x = x0 + (x1 - x0) * u,
      y = y0 + (y1 - y0) * u;
    k.box(black, x - 0.019, x + 0.019, y - 0.179, y - 0.115, z - 0.085, z + 0.008);
  }
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      x = x0 + (x1 - x0) * u,
      y = y0 + (y1 - y0) * u;
    flower(k, x, y, z, 0.066);
    const a = x0 + ((x1 - x0) * i) / n,
      b = y0 + ((y1 - y0) * i) / n;
    if (x0 === 0 && x1 < 0 && i === 0) continue;
    k.box(stone, a - 0.054, a + 0.054, b - 0.083, b + 0.081, z - 0.114, z + 0.012);
    frond(k, [a, b + 0.067, z + 0.012], 0, -0.151, 0.095, 0.045, 2);
    if (i === n - 1 || (i === 0 && abs(x0) > 1)) {
      for (const s of [-1, 1]) frond(k, [a, b + 0.075, z + 0.023], s * 0.069, -0.194, 0.089, 0.064, 2);
      scroll(k, a, b - 0.064, z + 0.054, 0.046, 1);
    }
  }
}

/** Short swags on the predella and attic, with a rosette over each tie. */
function shortSwag(k: InKit, x0: number, x1: number, y: number, z: number, drop: number, r: number) {
  const at = (u: number): V3 => [x0 + (x1 - x0) * u, y - 4 * drop * u * (1 - u), z + 0.036 * sin(u * PI)];
  k.tube(
    stone,
    Array.from({ length: 14 }, (_, i) => at(i / 13)),
    r * 0.41,
    7,
  );
  for (let i = 0; i < 10; i++) {
    const u = (i + 0.5) / 10,
      [x, v, d] = at(u);
    const size = r * (0.58 + 0.42 * sin(PI * u));
    frond(k, [x, v, d], (x1 - x0) * (0.067 - 0.15 * u), -size * 1.65, 1.29 * size, 0.81 * size, 2);
    frond(k, [x, v, d], (x1 - x0) * 0.095, 0.049, 1.32 * size, 0.96 * size, 2);
    if (i % 3 === 0) flower(k, x, v, d + 0.7 * size, size * 0.89);
    else k.ball(stone, [x, v, d + 0.7 * size], [size * 0.65, size * 0.76, 0.6 * size], 8);
  }
  ribbon(k, (u) => [x0 + (x1 - x0) * u, y + 0.061 * sin(PI * 6 * u) - 0.15 * drop * sin(PI * u), z + 0.016 * cos(PI * 6 * u)], 0.032, 6);
  for (const x of [x0, x1]) {
    if (r > 0.06) {
      if (x === x0 && abs(x) > 0.9) continue;
      scroll(k, x, y, z + 0.06, 0.067, Math.sign(x));
      for (const s of [-1, 1]) frond(k, [x, y - 0.014, z + 0.037], s * 0.11, -0.28, 0.088, 0.087, 2);
    } else flower(k, x, y, z + 0.045, r * 0.97);
  }
}

export function swag(k: InKit, x0: number, x1: number, y: number, z: number, drop: number, r: number) {
  k.one('festoon', () => shortSwag(k, x0, x1, y, z, drop, r));
}

/** A carved stalk and overlapping lobed leaves, wrapped onto the black
 * marble itself. The winding follows the lower two collars of the shaft. */
export function vine(k: InKit, y: number, radius: number) {
  k.again(`pock vine ${y.toFixed(3)} ${radius}`, () => {
    const tint: Tint = 'marble:#464747';
  for (let q = 0; q < 3; q++) {
    const at = (u: number, a: number, d: number): V3 => {
      const phi = (u + q / 3) * 2 * PI + a,
        r = radius + d;
      return [sin(phi) * r, y + 0.56 * u, cos(phi) * r];
    };
    k.tube(
      tint,
      Array.from({ length: 65 }, (_, i) => at(i / 64, 0, 0.005)),
      0.011,
      7,
    );
    for (let i = 0; i < 20; i++) {
      const u = (i + 0.4) / 21,
        sign = i % 2 ? 1 : -1;
      k.net(
        tint,
        8,
        12,
        (j, h) => {
          const v = j / 4 - 1,
            t = h / 12;
          const w = sin(t * PI) ** 0.56 * (0.88 + 0.16 * cos(t * PI * 6)) + 0.08;
          const height = Math.max(0, Math.min(1, u + sign * (t * 0.142 - w * v * 0.076)));
          // Vary the height independently of the angle along the stalk.
          const a = 0.372 * t + v * w * 0.103 - (height - u) * 2 * PI;
          return at(height, a, 0.006 + (0.029 + 0.008 * cos(v * 5) + 0.007 * sin(t * 12)) * w);
        },
        sign < 0,
      );
      if (i % 5 === 1) for (let b = 0; b < 6; b++) k.ball(tint, at(u - 0.016 * b, 0.092 * (b % 3), 0.013), 0.016, 7);
    }
  }
  });
}

/** Four spreading leaves and a small flower on the pedestal. */
export function finial(k: InKit, x: number, y: number, z: number, r: number) {
  k.at(x, y, z, 0, () => k.again(`pock finial ${r.toFixed(3)}`, () => {
    for (const s of [-1, 1]) {
      frond(k, [0, 0, 0], s * r * 0.76, 0, r * 0.63, 0.046, 2);
      frond(k, [0, 0, 0], 0, s * r * 1.26, r * 0.76, 0.042, 2);
    }
    flower(k, 0, 0, 0.048, r * 0.48);
  }));
}
