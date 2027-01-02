import { Kit } from './kit';
import { returnBench, troughs, benches, trees, centre, floor, type Spot, tables } from './plan';

const brass = 0xd0a05e,
  walnut = 0x583724,
  wine = (k: Kit) => [0x731320, 0x79111e, 0x801724, 0x681321, 0x7a1020][Math.floor(k.random() * 5)];
export function room(k: Kit) {
  for (const [world, z] of troughs) {
    const x = world - centre;
    k.box('stone', 0xb69c79, x, 0.145, z, 0.35, 0.29, 0.3, 0.012);
    k.box('stone', 0x38291c, x, 0.289, z, 0.315, 0.011, 0.271);
    for (const d of [-1, 1]) {
      k.box('stone', 0xc4ae8d, x, 0.296, z + d * 0.142, 0.35, 0.029, 0.018, 0.005);
      k.box('stone', 0xc4ae8d, x + d * 0.166, 0.296, z, 0.018, 0.029, 0.267, 0.005);
    }
  }
  for (const [x, z] of trees) {
    k.cyl('oak', walnut, x, 0.406, z, 0.435, 0.812, 1.3, 32);
    for (const y of [0.06, 0.7, 0.815]) k.hoop(brass, x, y, z, 0.44 + y * 0.16);
    k.cyl('stone', 0x37261b, x, 0.815, z, 0.533, 0.01, 1, 32);
  }
  for (const b of benches) bench(k, b);
  k.around(returnBench.x, returnBench.z, Math.PI / 2, () => bench(k, returnBench));
}
function bench(k: Kit, { x, z, w, side: s, lounge }: (typeof benches)[number]) {
  k.box('oak', walnut, x, 0.215, z, w, 0.34, 0.57);
  k.box('metal', brass, x, 0.395, z, w, 0.036, 0.622);
  k.box('oak', walnut, x, 0.055, z, w - 0.09, 0.11, 0.5);
  k.box('oak', walnut, x, 0.72, z - s * 0.27, w, 0.67, 0.09);
  k.box('metal', brass, x, 1.06, z - s * 0.27, w, 0.02, 0.098);
  const n = Math.round(w / 0.87);
  const tones = [0x6e3626, 0x938975, 0x91502e, 0x82222b, 0x405241, 0x51302b];
  for (let i = 0; i < n; i++) {
    const u = x + w * ((i + 0.5) / n - 0.5);
    const c = lounge ? tones[(i + (s < 0 ? 2 : w > 5 ? 1 : 0)) % tones.length] : wine(k);
    k.box('leather', c, u, 0.434, z + s * 0.04, w / n - 0.003, 0.052, 0.528, 0.02);
    k.box('leather', c, u, 0.741, z - s * 0.186, w / n - 0.003, 0.572, 0.104, 0.044);
  }
}
export function chair(k: Kit, p: Spot) {
  const x = p.x - centre,
    z = p.z,
    s = Math.sign(Math.cos(p.az));
  if (p.kind === 'bench') return;
  if (p.kind === 'stool') {
    k.cyl('leather', 0x531825, x, 0.725, z, 0.171, 0.07, 1, 24);
    k.hoop(0xc4beb0, x, 0.222, z, 0.197);
    k.cyl('metal', 0xd1ccc3, x, 0.683, z, 0.18, 0.032, 1, 24);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.7854,
        u = Math.cos(a),
        v = Math.sin(a);
      k.rod('metal', 0xc9c6bb, x + 0.224 * u, 0.007, z + 0.224 * v, x + 0.135 * u, 0.674, z + 0.135 * v, 0.013);
    }
    return;
  }
  if (x < -10 && z > 0) {
    // The low-backed club chairs in the lounge wrap around the sitter.
    const c =
      x < -12.25 && x > -12.7
        ? s > 0
          ? 0x9c6925
          : 0x791d18
        : [0x47281d, 0x5a3329, 0x60321e, 0x341e16, 0x4e3023][Math.floor(-x * 1.28 + 2 * s) % 5];
    k.box('metal', 0x322c28, x, 0.032, z, 0.49, 0.064, 0.48, 0.012);
    k.box('leather', c, x, 0.228, z, 0.56, 0.345, 0.52, 0.061);
    k.box('leather', c, x, 0.426, z + s * 0.026, 0.45, 0.068, 0.466, 0.023);
    for (const a of [-1, 1]) k.box('leather', c, x + 0.253 * a, 0.546, z + s * 0.021, 0.055, 0.354, 0.478, 0.013);
    k.box('leather', c, x, 0.574, z - s * 0.243, 0.56, 0.414, 0.06, 0.016);
    return;
  }
  const hide = k.lift ? 0x858745 : wine(k);
  k.box('leather', hide, x, p.y - floor - k.lift - 0.028, z, 0.412, 0.056, 0.413, 0.021);
  k.box('oak', walnut, x, 0.391, z, 0.44, 0.042, 0.414, 0.006);
  for (const a of [-1, 1]) {
    const u = x + 0.218 * a;
    for (const b of [-1, 1]) {
      const v = z + 0.19 * s * b;
      k.rod('oak', 0x946e4d, u + 0.015 * a, 0.005, v + 0.033 * s * b, u, 0.411, v, 0.021);
      if (b < 0) {
        k.rod('oak', 0x856046, u, 0.403, v, u, 0.605, v - s * 0.025, 0.022);
        k.rod('oak', 0x856046, u, 0.602, v - s * 0.025, u, 0.86, v - s * 0.079, 0.022);
      }
    }
    k.rod('oak', 0x8b6749, u, 0.598, z - s * 0.221, u, 0.598, z + s * 0.193, 0.019, 0.68);
    k.rod('oak', 0x8b6749, u, 0.401, z + s * 0.19, u, 0.598, z + s * 0.193, 0.017);
    k.rod('metal', brass, u, 0.185, z - 0.202, u, 0.185, z + 0.202, 0.011);
  }
  for (const y of [0.677, 0.843])
    for (const a of [-1, 1]) k.rod('oak', 0x846245, x + 0.215 * a, y, z - s * 0.245, x, y, z - s * 0.27, 0.016);
  k.box('leather', hide, x, 0.76, z - s * 0.244, 0.398, 0.151, 0.028, 0.012);
}
export function table(k: Kit, { x, z, w, d, round }: (typeof tables)[number]) {
  const c = [0x103e2b, 0x362820, 0x211c1a, 0x191815, 0x123529, 0x35261c, 0x241e19, 0x151615, 0xb97e80, 0x548c78][
    Math.floor(k.random() * 10)
  ];
  k.cyl('metal', 0x5f5547, x, 0.018, z, 0.214, 0.036, 0.86, 24);
  k.cyl('metal', 0x4b4136, x, 0.375, z, 0.042, 0.687);
  k.cyl('metal', brass, x, 0.691, z, 0.045, 0.098, 2.8);
  if (round) {
    k.cyl('metal', brass, x, 0.744, z, w / 2, 0.012, 1, 36);
    k.cyl('top', c, x, 0.75, z, w / 2 - 0.009, 0.006, 1, 36);
  } else {
    k.box('metal', x < -10 ? 0x51413a : brass, x, 0.744, z, w, 0.012, d, 0.004);
    k.box('top', x < -10 ? 0x292320 : c, x, 0.75, z, w - 0.019, 0.006, d - 0.019, 0.002);
  }
  // A cleared table, cutlery, condiments, coffee, or the printed card.
  const setting = place(x, z);
  if (setting === 0) return;
  const offset = (k.random() - 0.5) * 0.13;
  if (setting === 1 || setting === 4) {
    const s = setting === 4 || k.random() > 0.5 ? 1 : -1;
    k.box('stone', 0xf3ece1, x + offset - 0.071, 0.756, z + 0.235 * s, 0.152, 0.005, 0.072, 0.002);
    k.rod('metal', 0xc4c1bb, x + offset - 0.132, 0.762, z + 0.236 * s, x + offset - 0.018, 0.762, z + 0.236 * s, 0.004);
    k.cyl('metal', 0xc4c1bb, x + offset - 0.018, 0.763, z + 0.236 * s, 0.012, 0.003);
  }
  if (setting === 2) {
    for (const a of [-1, 1]) {
      k.cyl('glass', 0xcaccaa, x + offset + 0.03 * a, 0.787, z - 0.246, 0.021, 0.067);
      k.cyl('stone', a < 0 ? 0x644531 : 0xe5dfc4, x + offset + 0.03 * a, 0.779, z - 0.246, 0.019, 0.052);
      k.cyl('metal', 0xcbc7c1, x + offset + 0.03 * a, 0.826, z - 0.246, 0.022, 0.012, 0.8);
    }
  }
  if (setting === 3 || setting === 4) {
    const u = x + (k.random() < 0.5 ? -1 : 1) * (0.093 + 0.06 * k.random()),
      v = z - 0.064 + 0.088 * k.random();
    k.cyl('lacquer', 0xe5dcc4, u, 0.761, v, 0.082, 0.016, 1, 24);
    k.cyl('lacquer', 0xf5ead1, u, 0.803, v, 0.036, 0.07, 1.28, 24);
    k.cyl('lacquer', 0x47200e, u, 0.839, v, 0.04, 0.003, 1, 24);
    if (k.random() < 0.4)
      for (let i = 0; i < 5; i++) {
        k.cyl(
          'oak',
          0xb7773b,
          u + 0.077 + 0.046 * k.random(),
          0.754,
          v - 0.065 - 0.036 * k.random(),
          0.001 + 0.002 * k.random(),
          0.002,
        );
      }
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 6,
        b = a + Math.PI / 6;
      k.rod(
        'lacquer',
        0xe5dcc4,
        u + 0.041 + 0.023 * Math.sin(a),
        0.808 + 0.021 * Math.cos(a),
        v,
        u + 0.041 + 0.023 * Math.sin(b),
        0.808 + 0.021 * Math.cos(b),
        v,
        0.005,
      );
    }
    if (setting === 3) k.cyl('glass', 0xcee0dd, u, 0.804, v + 0.134, 0.029, 0.102);
  }
}

export function place(x: number, z: number) {
  const n = Math.sin(x * 52.27 + z * 71.13) * 1719.77;
  return Math.floor((n - Math.floor(n)) * 7);
}
