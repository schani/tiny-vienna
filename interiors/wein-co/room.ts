import { panels } from '../kit/eastPrint.ts';
import { grain } from '../kit/westFit.ts';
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
  shell(0x766050, 0x625345, 0x352d2a, [], []);
  for (let j = 0; j < 12; j++) {
    box(black, 0, 5.144, -0.36 - j * 0.626, 6.5, 0.012, 0.009, 0);
    if (j % 4 === 0) {
      box(black, 0.815, 5.12, -0.61 - j * 0.626, 1.07, 0.06, 0.33);
      for (let k = -6; k <= 6; k++) box(0x74665a, 0.815, 5.085, -0.61 - j * 0.626 + k * 0.023, 0.97, 0.011, 0.009, 0);
    }
  }
  for (let j = -4; j <= 4; j++) box(black, j * 0.72, 5.144, -3.825, 0.009, 0.012, 7.649, 0);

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
      wine(x + (col - 1) * 0.104 + jitter(0.005), y, z - row * 0.098 + jitter(0.004), i, jitter(0.132));
    }
    ticket(x + 0.055, y, z + 0.091, i);
  }
  table(-1.05, -0.869, 2.948, 1.048, 0.729);
  for (let i = 0; i < 6; i++) group(-2.24 + 0.479 * i, 0.741, -0.448, i, 8 + (i % 2));
  box(oak, -1.066, 0.86, -1.04, 2.796, 0.238, 0.576, 0.006);
  for (let j = 0; j < 5; j++) group(-2.132 + j * 0.514, 0.979, -0.853, (j + 3) % 8, 9);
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
  for (const i of [0, 1, 2]) crate(-2.252 + i * 0.47, 0.012, -0.182, i + 1);
  // The photographed suspended vineyard print hangs above the main table.
  box(black, -0.674, 3.233, -2.491, 1.44, 1.016, 0.054);
  print('vine2', -0.674, 3.233, -2.462, 1.392, 0.955);
  for (const x of [-1.29, -0.057]) rod(black, [x, 3.739, -2.491], [x, 5.15, -2.491], 0.012);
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
      box(black, 0, 1.28, -0.174, 1.386, 2.534, 0.042);
      for (const t of [-1, 1]) box(black, t * 0.664, 1.293, 0, 0.041, 2.562, 0.383);
      for (let j = 0; j < 7; j++) {
        const y = 0.155 + j * 0.399;
        box(black, 0, y, 0.003, 1.296, 0.036, 0.384);
        box(oak, 0, y, 0.203, 1.303, 0.047, 0.016, 0.002);
        if (j > 0) strip(0, y - 0.042, 0.131, 1.247, 109);
        if (j <= 6)
          for (let q = -2; q <= 2; q++) {
            box(cream, q * 0.247, y, 0.214, 0.239, 0.058, 0.005, 0.001);
            print('plaque' + ((index + j + q + 8) % 8), q * 0.247, y, 0.217, 0.15, 0.039);
          }
      }
      const w = [0.79, 1.133, 0.868, 1.03][index % 4],
        h = [0.94, 0.685, 0.747, 0.851][index % 4],
        y = 3.546 + jitter(0.103);
      box(oak, 0, y, -0.091, w + 0.06, h + 0.06, 0.07);
      box(black, 0, y, -0.052, w + 0.02, h + 0.02, 0.013);
      if (index === 0 || index === 5) panels(s, 'vine0', 3, 2, 0, y, -0.044, w, h);
      else print(index % 3 === 1 ? 'campaign' + (((index % 3) + Math.floor(index / 3)) % 3) : 'vine' + (index % 5), 0, y, -0.044, w, h);
      print('plaque' + (index % 8), 0, y - h * 0.405, -0.043, w * 0.91, h * 0.139);
      for (const t of [-1, 1]) box(black, t * w * 0.41, y, -0.166, 0.018, 0.144, 0.079);
    });
    for (let j = 0; j < 7; j++)
      for (let k = -7; k <= 6; k++) {
        if (rand() < 0.013) continue;
        const X = (k + 0.5) * 0.091 + jitter(0.002),
          Z = 0.079 + jitter(0.018);
        wine(x + u * X + v * Z, 0.173 + j * 0.399, z - v * X + u * Z, (j + index + Math.floor((k + 7) / 3)) % 8, yaw);
      }
  }
  for (const t of [-1, 1]) for (let j = 0; j < 5; j++) rack(t * 3.011, -0.732 - j * 1.404, (-t * Math.PI) / 2, j + (t === 1 ? 4 : 0));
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
    turned({ ...finish(0xe4f1ea, 0.014), clear: 0.992 }, x, 1.033, -5.38, [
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
        beam: 23,
        lm: 871,
        color: [1, 0.745, 0.533],
      });
    }
  }
  // Corrugated six-packs, packaging tape, folded ends and region stamps.
  function carton(x: number, y: number, z: number, i: number) {
    at(x, y, z, jitter(0.026), () => {
      box([0xc09c6d, 0xe9e0c9, 0xb38756, 0x643437][i % 4], 0, 0.167, 0, 0.307, 0.334, 0.225);
      box(0xaf7744, 0, 0.335, 0, 0.052, 0.002, 0.226, 0);
      box(0xaf7744, 0, 0.306, 0.113, 0.052, 0.056, 0.002, 0);
      box(0x342619, 0, 0.255, 0.114, 0.077, 0.019, 0.003, 0.002);
      print('plaque' + (i % 8), 0, 0.129, 0.114, 0.206, 0.117);
      for (const t of [-1, 1]) box(0x896944, t * 0.144, 0.168, 0.113, 0.002, 0.296, 0.001, 0);
    });
  }
  for (let j = 0; j < 6; j++) for (let k = 0; k < [3, 2, 1, 1, 2, 2][j]; k++) carton(2.55, 0.012 + k * 0.337, -1.55 - j * 0.251, j);
  for (let j = 0; j < 6; j++) for (let k = 0; k < 1 + (j % 2); k++) carton(-2.44 + j * 0.33, 0.012 + k * 0.337, -4.91, j + 2);
  for (let i = 0; i < 5; i++) for (let j = 0; j < (i === 2 ? 1 : 2); j++) carton(-2.18 + i * 0.338, 0.979 + j * 0.337, -1.222, i);
  for (let k = 0; k < 5; k++) if (k !== 2) for (let i = -1; i <= 1; i++) wine(-2.18 + k * 0.338 + i * 0.094, 1.65, -1.222, k);
  for (let j = 0; j < 4; j++) for (let k = 0; k < (j % 3 ? 2 : 1); k++) carton(-0.905 + j * 0.336, 0.012 + k * 0.337, -0.204, 7 - j);
  for (let k = 0; k < 3; k++) crate(-1.51 + 0.46 * k, 0.012, -2.622, 5 + k);
  for (let j = 0; j < 5; j++) for (let k = 0; k < 2; k++) wine(-2.001 + j * 0.479, 0.741, -0.456 - k * 0.104, 7 - j, 0.12);
  // A second run of stock immediately behind the entrance, on the right.
  rack(1.917, -4.026, -0.29, 12);
  for (const t of [-1, 1]) {
    box(black, t * 3.141, 4.338, -3.82, 0.189, 0.092, 7.61);
    for (let j = 0; j < 6; j++) box(black, t * 3.206, 4.743, -0.54 - j * 1.267, 0.084, 0.702, 0.019);
  }
  // Suspended promotional cards are staggered in height like the wall prints.
  for (const [x, y, z, w, h, i] of [
    [-1.85, 2.397, -0.953, 0.87, 0.556, 4],
    [1.853, 3.21, -1.826, 1.26, 0.757, 1],
    [0.099, 2.12, -1.274, 0.493, 0.317, 0],
  ]) {
    box(oak, x, y, z, w, h, 0.035);
    if (i === 4) panels(s, 'campaign0', 2, 2, x, y, z + 0.019, w - 0.04, h - 0.039);
    else print(i === 1 ? 'campaign1' : 'campaign2', x, y, z + 0.019, w - 0.04, h - 0.039);
    print('plaque' + i, x, y - h * 0.31, z + 0.02, w * 0.73, h * 0.241);
    for (const t of [-1, 1]) rod(black, [x + t * w * 0.394, y + h / 2, z], [x + t * w * 0.394, 5.15, z], 0.009);
  }
  for (const l of s.room.lamps) if (l.kind === 'strip') l.color = [1, 0.79, 0.61];
  grain(s, 'oak', 0.128);
  const photo = 'https://www.weinco.at/filiale/wien-stephansplatz-9311';
  s.room.boards = {
    plaque: { photo },
    campaign: { photo },
    sign: { photo },
  };
  return s.room;
}
