import { studio, finish, brass, bulb, till } from '../kit/east.ts';
import { cream, details } from '../kit/west.ts';
import { vessels } from '../kit/westVessels.ts';
import type { Interior } from '../types.ts';

export function room(): Interior {
  const s = studio('wein-co', 'Wein & Co', 'w110548898', 6.5, 5.15, Math.fround(7.65), 5.3, 4.95, 0.05);
  const { at, box, round, oval, strip, print, shell, jitter, rand } = s;
  const { wine } = vessels(s);
  const { rod, turned } = details(s);
  const oak = { ...finish(0xffffff, 0.42), map: 'interiors/wein-co/oak.png' },
    black = finish(0x242222, 0.33, 0.43);
  const parchment = 0xe2cc9c;
  shell(0xb49985, 0x817365, 0xc4b6a4, [-2.56, -0.23, 2.58], [-0.95, -3.61, -6.36], 1175);
  for (let i = -4; i <= 4; i++)
    for (let j = 0; j < 10; j++)
      box([0xc9c1b6, 0xcac1b2, 0xbfb4a4][Math.floor(rand() * 3)], i * 0.72, 0.006, -0.3825 - 0.765 * j, 0.718, 0.012, 0.763, 0.002);
  // Display tables in the long opening. The recessed entrance is on the right.
  function table(x: number, z: number, w: number, d: number, h: number) {
    box(black, x, (h - 0.063) / 2 + 0.012, z, w - 0.087, h - 0.063, d - 0.087, 0.011);
    box(oak, x, h - 0.026, z, w, 0.076, d, 0.009);
    for (const y of [0.099, h - 0.119]) box(brass, x, y, z + d / 2 - 0.041, w - 0.093, 0.008, 0.007, 0.001);
  }
  function ticket(x: number, y: number, z: number, i: number) {
    at(
      x,
      y + 0.048,
      z,
      jitter(0.045),
      () => {
        box(cream, 0, 0, 0, 0.163, 0.092, 0.007);
        print('label' + i, 0, 0, 0.0037, 0.084, 0.089);
      },
      -0.218,
    );
  }
  function group(x: number, y: number, z: number, i: number, n: number) {
    for (let k = 0; k < n; k++) {
      const row = Math.floor(k / 3),
        col = k % 3;
      wine(x + (col - 1) * 0.113 + jitter(0.007), y, z - row * 0.118 + jitter(0.008), i, jitter(0.132));
    }
    ticket(x + 0.055, y, z + 0.091, i);
  }
  table(-1.05, -0.773, 2.948, 1.243, 0.729);
  for (let i = 0; i < 6; i++) group(-2.24 + 0.479 * i, 0.741, -0.306, i, 4 + ((i * 3) % 5));
  box(oak, -1.066, 0.86, -0.993, 2.796, 0.238, 0.638, 0.006);
  for (let j = 0; j < 5; j++) group(-2.132 + j * 0.514, 0.979, -0.825, (j + 3) % 8, 7 + (j % 3));
  // Closed and open presentation crates with tongue-and-groove sides.
  function crate(x: number, y: number, z: number, i: number) {
    box(oak, x, y + 0.019, z, 0.414, 0.038, 0.31);
    for (const t of [-1, 1]) {
      box(oak, x + 0.197 * t, y + 0.122, z, 0.02, 0.168, 0.31);
      for (let j = 0; j < 3; j++) box(oak, x, y + 0.064 + j * 0.057, z + 0.145 * t, 0.374, 0.052, 0.02);
      for (const u of [-1, 1]) for (const h of [0.064, 0.174]) oval(black, x + t * 0.171, y + h, z + 0.156 * u, 0.004, 0.004, 0.002, 6);
    }
    print('plaque' + i, x, y + 0.121, z + 0.156, 0.224, 0.121);
    for (let k = -1; k <= 1; k++) for (let j = 0; j < 2; j++) wine(x + k * 0.114 + jitter(0.006), y + 0.038, z - 0.054 + j * 0.11, i);
  }
  for (const i of [0, 1, 2]) crate(-2.252 + i * 0.47, 0.012, -0.194, i + 1);
  // The photographed suspended vineyard print hangs above the main table.
  box(black, -0.674, 3.233, -2.491, 1.44, 1.016, 0.054);
  print('vine2', -0.674, 3.233, -2.462, 1.392, 0.955);
  for (const x of [-1.29, -0.057]) rod(black, [x, 3.739, -2.491], [x, 5.15, -2.491], 0.006);
  // A second island behind the window and a free aisle to the service desk.
  table(-0.593, -3.523, 2.235, 1.302, 0.886);
  for (let i = -2; i <= 2; i++) {
    group(-0.59 + i * 0.433, 0.898, -3.05, i + 3, 7);
    if (i % 2 === 0) crate(-0.59 + i * 0.433, 0.898, -3.761, i + 4);
    else group(-0.59 + i * 0.433, 0.898, -3.627, i + 4, 8);
  }
  // Steel wine bays. The labels should all face the aisle, with slight variation.
  function rack(x: number, z: number, yaw: number, index: number) {
    const u = Math.cos(yaw),
      v = Math.sin(yaw);
    at(x, 0, z, yaw, () => {
      box(black, 0, 1.367, -0.174, 1.386, 2.71, 0.042);
      for (const t of [-1, 1]) box(black, t * 0.664, 1.392, 0, 0.041, 2.76, 0.383);
      for (let j = 0; j < 7; j++) {
        const y = 0.155 + j * 0.428;
        box(black, 0, y, 0.003, 1.296, 0.036, 0.384);
        box(oak, 0, y, 0.203, 1.303, 0.047, 0.016, 0.002);
        if (j > 0) strip(0, y - 0.042, 0.131, 1.247, 179);
        if (j < 6)
          for (let q = -2; q <= 2; q++) {
            box(cream, q * 0.247, y, 0.214, 0.228, 0.046, 0.005, 0.001);
            print('plaque' + ((index + j + q + 8) % 8), q * 0.247, y, 0.217, 0.15, 0.039);
          }
      }
      box(black, 0, 3.307, -0.068, 1.264, 0.898, 0.079);
      print('vine' + (index % 5), 0, 3.307, -0.027, 1.197, 0.798);
      print('plaque' + (index % 8), 0, 2.942, -0.026, 0.579, 0.099);
    });
    for (let j = 0; j < 6; j++)
      for (let k = -5; k <= 5; k++) {
        if (rand() < 0.106) continue;
        const X = k * 0.111 + jitter(0.008),
          Z = 0.024 + jitter(0.046);
        wine(x + u * X + v * Z, 0.173 + j * 0.428, z - v * X + u * Z, (j + index + Math.floor((k + 5) / 3)) % 8, yaw);
      }
  }
  for (const t of [-1, 1]) for (let j = 0; j < 4; j++) rack(t * 3.011, -1.629 - j * 1.404, (-t * Math.PI) / 2, j + (t === 1 ? 4 : 0));
  for (let j = 0; j < 4; j++) rack((j - 1.5) * 1.407, -7.413, 0, 8 + j);
  table(1.03, -5.58, 2.785, 0.86, 1.021);
  till(s, 1.53, 1.033, -5.55);
  crate(0.15, 1.033, -5.62, 2);
  for (let i = 0; i < 3; i++) wine(0.507 + i * 0.125, 1.033, -5.553 + jitter(0.047), i * 2);
  // A brass tasting spittoon and two empty stem glasses.
  turned(brass, 2.1, 1.033, -5.568, [
    [0, 0],
    [0, 0.087],
    [0.018, 0.09],
    [0.14, 0.118],
    [0.146, 0.12],
    [0.149, 0.118],
    [0.149, 0.113],
    [0.144, 0.112],
    [0.036, 0.083],
    [0.031, 0.082],
    [0.031, 0],
  ]);
  for (const x of [1.89, 2.29])
    turned({ ...finish(0xe4f1ea, 0.08), clear: 0.95 }, x, 1.033, -5.38, [
      [0, 0],
      [0, 0.04],
      [0.004, 0.04],
      [0.011, 0.004],
      [0.089, 0.004],
      [0.096, 0.026],
      [0.13, 0.045],
      [0.173, 0.044],
      [0.2135, 0.0321],
      [0.214, 0.032],
      [0.214, 0.031],
      [0.2135, 0.0311],
      [0.173, 0.042],
      [0.13, 0.043],
      [0.098, 0.023],
      [0.097, 0],
    ]);
  box(black, 0.02, 4.304, -7.32, 2.64, 0.864, 0.072);
  print('sign', 0.02, 4.302, -7.283, 2.528, 0.692);
  for (const x of [-2.153, 0.013, 2.148]) {
    box(black, x, 4.124, -3.85, 0.045, 0.058, 6.741);
    for (const z of [-0.683, -3.52, -6.993]) rod(black, [x, 4.15, z], [x, 5.15, z], 0.009);
    for (let k = 0; k < 5; k++) {
      const z = -1.04 - 1.4 * k;
      at(
        x,
        4.011,
        z,
        jitter(0.09),
        () => {
          round(black, 0, 0, 0, 0.076, 0.222);
          round(bulb, 0, -0.115, 0, 0.069, 0.008);
        },
        0,
        x * 0.146,
      );
      s.room.lamps.push({
        kind: 'disc',
        at: [x + x * 0.023, 3.851, z],
        r: 0.059,
        to: [x * 0.146, -1, 0],
        beam: 32,
        lm: 453,
        color: [1, 0.745, 0.533],
      });
    }
  }
  return s.room;
}
