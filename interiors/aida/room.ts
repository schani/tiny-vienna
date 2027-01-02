import { panels } from '../kit/eastPrint.ts';
import { grain } from '../kit/westFit.ts';
import { ExtrudeGeometry, Shape } from 'three';
import { studio, finish, brass, bulb } from '../kit/east.ts';
import { chrome, cream, mirror, details } from '../kit/west.ts';
import { glass, pane } from '../kit/westFit.ts';
import type { Interior } from '../types.ts';

export function room(): Interior {
  const s = studio('aida', 'Aida', 'w185195996', 5.8, 3.4, 5.7, 2.21967, 2.8875);
  const { box, round, oval, at, jitter, rand, print, strip, shell } = s;
  const { rod, ring, curve, wrap } = details(s);

  const steel = finish(0xbebcb9, 0.41, 0.52);
  const rose = finish(0xee9db6, 0.23),
    stone = { ...finish(0xffffff, 0.3), map: 'interiors/aida/stone.png' },
    black = finish(0x32292b, 0.24);
  const cocoa = finish(0x52281c, 0.19),
    berry = finish(0xc91c31, 0.17),
    icing = finish(0xff81aa, 0.22);
  const paper = [0xf8b8c9, 0x553026, 0xf9eacb, 0xa02639];
  shell(0xb69b87, stone, 0x978881, [-1.75, 0.1, 1.94], [-0.58, -2.52, -4.85], 339);
  for (let i = -2; i <= 2; i++) box(chrome, i * 1.1, 3.397, -2.85, 0.006, 0.006, 5.7, 0);
  for (let i = 1; i <= 5; i++) box(chrome, 0, 3.397, -i, 5.8, 0.006, 0.006, 0);
  function gift(x: number, y: number, z: number, i: number, k = 1) {
    at(x, y, z, jitter(0.13), () => {
      box(paper[i], 0, 0.118 * k, 0, 0.176 * k, 0.236 * k, 0.084 * k);
      box(brass, 0, 0.225 * k, 0, 0.18 * k, 0.006 * k, 0.088 * k, 0.001);
      print('gift' + i, 0, 0.114 * k, 0.042 * k + 0.0006, 0.17 * k, 0.21 * k);
      box(i % 2 ? rose : brass, -0.071 * k, 0.118 * k, 0, 0.011 * k, 0.238 * k, 0.087 * k, 0.001);
      for (const t of [-1, 1])
        at(
          -0.07 * k,
          0.239 * k,
          0,
          0,
          () => oval(i % 2 ? rose : brass, t * 0.018 * k, 0.009 * k, 0, 0.024 * k, 0.007 * k, 0.009 * k),
          0,
          t * 0.34,
        );
    });
  }
  function pastry(i: number) {
    if (i === 5 || i === 2)
      for (let j = 0; j < 28; j++) {
        const a = (j * Math.PI) / 14;
        round(0xc57c31, 0.039 * Math.sin(a), 0.018, 0.039 * Math.cos(a), 0.0025, 0.021, 0.004, 6);
      }
    if (i === 0 || i === 4)
      for (let j = 0; j < 11; j++) {
        const x = 0.029 * Math.sin(j * 0.64);
        oval(i === 4 ? 0x718444 : 0x3e2016, x, 0.031 + 0.023 * Math.cos(j * 0.64), 0.0478, 0.004, 0.003, 0.0016, 6);
      }
    if (i === 3) for (let j = 0; j < 8; j++) box(0x9d5b39, -0.0315 + j * 0.009, 0.0603, 0, 0.0017, 0.0006, 0.087, 0);

    const f = [cocoa, icing, berry, cream, 0xacbd71, 0xb48358][i];
    if (i === 2 || i === 5) {
      round(0xc68443, 0, 0.014, 0, 0.036, 0.028, 0.044, 20);
      round(f, 0, 0.033, 0, 0.043, 0.011, 0.04, 20);
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4,
          r = 0.011 * Math.sqrt(k);
        oval(i === 2 ? berry : cream, r * Math.cos(a), 0.044 + rand() * 0.004, r * Math.sin(a), 0.012, 0.014, 0.011, 10);
      }
    } else {
      if (i === 3)
        for (let l = 0; l < 5; l++) box(l === 4 ? f : l % 2 ? cream : 0xd39851, 0, 0.006 + 0.012 * l, 0, 0.071, 0.012, 0.093, 0.002);
      if (i !== 3) box(f, 0, 0.03, 0, 0.073, 0.06, 0.095, 0.005);
      for (let k = 0; k < 5; k++)
        oval(i === 1 ? cocoa : cream, 0.012 * Math.cos(k * 1.26), 0.062, 0.012 * Math.sin(k * 1.26), 0.009, 0.008, 0.009, 8);
      oval(i === 4 ? cocoa : berry, 0, 0.071, 0, 0.008, 0.009, 0.008, 10);
    }
  }
  // The stepped, stainless-trimmed counter returns towards the coffee machine.
  function casework(n: number) {
    const w = n * 0.34;
    box(stone, 0, 0.24, 0, w, 0.48, 0.78);
    for (const [y, d, h, f] of [
      [0.08, 0.81, 0.036, chrome],
      [0.167, 0.82, 0.027, rose],
      [0.38, 0.83, 0.04, chrome],
      [0.465, 0.865, 0.067, cream],
    ] as const)
      box(f, 0, y, 0, w + 0.008, h, d);
    // Keep one front sheet per bay. Thin parallel panes shimmer between bake views.
    for (let l = 0; l < 2; l++) {
      const z = -0.058 * l,
        y = 0.5 + l * 0.351;
      box(l ? steel : cream, 0, y - 0.005, z, w, 0.025, 0.74 - 0.12 * l, 0.003);
      // The hidden source lights the food without a second bright line below the shelf.
      strip(0, y + 0.29, z + 0.23, w - 0.06, n * 320);
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) / 2) * 0.34,
          i = (j + l * 3) % 6;
        box(steel, x, y + 0.015, z, 0.326, 0.015, 0.5);
        box(cream, x, y + 0.024, z, 0.316, 0.004, 0.49, 0.001);
        for (let a = -1; a <= 1; a++)
          for (let b = 0; b < 4; b++) {
            if (rand() < 0.044 && b > 1) continue;
            at(x + a * 0.101 + jitter(0.004), y + 0.026, z + 0.18 - 0.117 * b + jitter(0.004), jitter(0.085), () => pastry(i));
          }
        at(
          x + jitter(0.04),
          y + 0.05,
          z + 0.266,
          jitter(0.05),
          () => {
            box(rose, 0, 0, 0, 0.116, 0.06, 0.004, 0.001);
            print('tag' + i, 0, 0, 0.0024, 0.114, 0.058);
          },
          -0.34,
        );
      }
    }
    const yaw = n === 7 ? 0 : 0.56;
    pane(
      s,
      n === 7 ? -0.83 : 1.036 + 0.346 * Math.sin(yaw),
      0.858,
      n === 7 ? -1.024 : -1.594 + 0.346 * Math.cos(yaw),
      w,
      0.746,
      yaw,
      -0.233,
    );
    for (let j = 0; j < n; j++) {
      const x = (j - (n - 1) / 2) * 0.34;
      for (let k = -5; k <= 5; k++) box(black, x + k * 0.026, 0.277, 0.393, 0.014, 0.073, 0.004, 0.001);
      for (const t of [-1, 1]) oval(chrome, x + 0.151 * t, 0.275, 0.395, 0.004, 0.004, 0.002, 6);
    }

    box(steel, 0, 1.228, -0.064, w, 0.036, 0.683);
    box(cream, 0, 1.252, -0.064, w, 0.014, 0.676);
    for (const side of [-1, 1]) at(side * (w / 2 - 0.011), 0.858, 0.346, 0, () => box(steel, 0, 0, 0, 0.022, 0.74, 0.026), -0.233);
  }
  at(-0.83, 0, -1.37, 0, () => casework(7));
  at(1.036, 0, -1.594, 0.56, () => casework(3));
  // The return forms a wedge in plan. Each course meets the two rectangular cases on their end planes.
  function corner(y: number, height: number, front: number, surface: typeof stone | typeof chrome) {
    const outline = new Shape();
    outline.moveTo(0.361, 1.37 - front);
    outline.lineTo(0.604 + 0.531 * front, 1.323 - 0.847 * front);
    outline.lineTo(0.394, 1.658);
    outline.lineTo(0.361, 1.658);
    outline.closePath();
    const geometry = new ExtrudeGeometry(outline, { depth: height, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0);
    s.room.things.push({ geometry, surface });
  }
  corner(0, 0.46, 0.388, finish(0x635753));
  corner(0.46, 0.039, 0.425, cream);
  corner(0.5, 0.012, 0.37, steel);
  corner(0.833, 0.025, 0.27, steel);
  pane(s, 0.574, 0.858, -1.027, 0.428, 0.746, 0.014, -0.233);
  corner(1.21, 0.049, 0.267, cream);
  for (const y of [0.08, 0.167, 0.38]) {
    const front = 0.417;
    rod(y === 0.167 ? rose : steel, [0.36, y, -1.37 + front], [0.604 + 0.531 * front, y, -1.323 + 0.847 * front], 0.014);
  }
  for (const y of [0.512, 0.858])
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3 - i; j++) at(0.432 + j * 0.095, y, -1.144 - i * 0.105, jitter(0.13), () => pastry(y < 0.8 ? 2 : 5));
  box(0x573328, 0.03, 0.006, -0.424, 1.28, 0.012, 0.678, 0);
  at(0.03, 0.0121, -0.424, 0, () => panels(s, 'mat', 3, 2, 0, 0, 0, 1.28, 0.678), -Math.PI / 2);
  for (const [x, y, i] of [
    [-0.23, 1.97, 1],
    [0.06, 2.033, 3],
    [-1.12, 1.98, 4],
  ]) {
    rod(chrome, [x, y + 0.05, -1.155], [x, 2.13, -1.155], 0.002);
    at(
      x,
      y,
      -1.155,
      jitter(0.08),
      () => {
        box(rose, 0, 0, 0, 0.15, 0.108, 0.004);
        print('tag' + i, 0, 0, 0.0026, 0.144, 0.078);
      },
      0,
      jitter(0.18),
    );
  }
  for (const l of s.room.lamps) if (l.kind === 'strip') l.color = [1, 0.506, 0.119];
  for (let i = 0; i < 6; i++) gift(-1.82 + i * 0.228, 1.259, -1.19, [1, 2, 2, 3, 0, 1][i], 0.84 + 0.26 * rand());
  // Domed whole cakes, with piping and chocolate wafers.
  for (let j = 0; j < 3; j++) {
    const x = j === 2 ? 0.945 : -0.275 + 0.396 * j,
      z = j === 2 ? -1.53 : -1.35 - j * 0.044;
    round(chrome, x, 1.27, z, 0.171, 0.022);
    round(j === 1 ? icing : cocoa, x, 1.343, z, 0.145, 0.124, 0.144, 56);
    ring(j === 1 ? icing : cocoa, x, 1.402, z, 0.141, 0.004);
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8,
        X = x + 0.117 * Math.cos(a),
        Z = z + 0.117 * Math.sin(a);
      oval(cream, X, 1.41, Z, 0.021, 0.014, 0.021);
      oval(j === 1 ? berry : 0x421e14, X, 1.426, Z, 0.011, 0.013, 0.01);
    }
    for (let k = 0; k < 48; k++) {
      const a = (k * Math.PI) / 24;
      at(x + 0.146 * Math.sin(a), 1.331, z + 0.146 * Math.cos(a), a, () => {
        oval(j === 1 ? cream : 0x3e190e, 0, 0, 0, 0.008, 0.047, 0.003, 8);
        oval(cream, 0, -0.046, 0, 0.009, 0.005, 0.009, 8);
      });
    }
    round(j === 1 ? cocoa : cream, x, 1.407, z, 0.047, 0.004, 0.047, 32);
    at(x, 1.409, z, 0, () => print('sign', 0, 0.001, 0, 0.077, 0.038, -Math.PI / 2));
    if (j !== 1) {
      round(glass, x, 1.364, z, 0.164, 0.164, 0.16, 48);
      oval(glass, x, 1.447, z, 0.16, 0.035, 0.16, 32);
      oval(chrome, x, 1.49, z, 0.019);
    }
  }
  // Floating shelf, chocolate assortments and a black annular vase with sword leaves.
  box(rose, -0.47, 2.16, -1.46, 3.57, 0.076, 0.62);
  box(stone, -0.47, 2.16, -1.144, 3.56, 0.03, 0.013, 0.001);
  for (const x of [-2.1, -0.65, 1.15]) for (const z of [-1.69, -1.23]) rod(chrome, [x, 2.198, z], [x, 3.4, z], 0.006);
  strip(-0.53, 2.097, -1.41, 3.1, 680);
  for (const x of [-1.89, -1.5, 0.36, 0.77]) {
    box(cocoa, x, 2.375, -1.4, 0.34, 0.35, 0.06);
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        oval([cream, 0xb67342, 0x804532][Math.floor(rand() * 3)], x + i * 0.058, 2.375 + j * 0.058, -1.365, 0.021, 0.021, 0.014);
  }
  for (const x of [-1.192, -0.95, 1.077]) gift(x, 2.198, -1.41, 0, 1.07);
  ring(black, -0.34, 2.473, -1.46, 0.219, 0.057, 0, 64);
  for (let i = -4; i <= 4; i++) {
    const x = -0.34 + i * 0.014;
    rod(i % 2 ? 0x729622 : 0x496218, [x, 2.28, -1.43], [x + 0.054 * i, 3.04 + rand() * 0.32, -1.45 + jitter(0.13)], 0.023, 0.001);
  }
  // Mirrored pilasters, stock and espresso bar.
  box(black, -0.24, 0.5, -5.29, 5.12, 1, 0.78);
  box(chrome, -0.24, 1.03, -5.29, 5.14, 0.06, 0.8);
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.108;
    box(black, x, 2.16, -5.67, 1.099, 2.18, 0.052);
    if (i === 0) continue;
    for (let j = 0; j < 4; j++) {
      const y = 1.34 + j * 0.39;
      strip(x, y - 0.048, -5.275, 0.944, 72);
      box(black, x, y, -5.445, 1.104, 0.042, 0.39);
      for (let k = -2; k <= 2; k++)
        if (rand() > 0.025) gift(x + k * 0.204, y + 0.021, -5.39, (j + i + 4 + (k > 0 ? 1 : 0)) % 4, 0.91 + rand() * 0.18);
    }
  }
  box(chrome, 0.12, 1.37, -5.24, 0.99, 0.62, 0.58, 0.04);
  box(black, 0.12, 1.306, -4.94, 0.91, 0.36, 0.035);
  for (let i = -2; i <= 2; i++) {
    round(chrome, 0.12 + i * 0.161, 1.419, -4.878, 0.049, 0.092);
    for (let j = 0; j < 3; j++) round(cream, 0.12 + i * 0.162, 1.717 + j * 0.074, -5.12, 0.038, 0.074, 0.053);
  }
  print('sign', 0.02, 2.34, -5.64, 0.87, 0.435);
  for (const x of [-2.47, 2.43]) {
    box(mirror, x, 1.7, -2.83, 0.57, 3.4, 0.61);
    for (const y of [0.09, 1.15, 3.25]) box(chrome, x, y, -2.83, 0.582, 0.026, 0.622);
  }
  // Standing ledge, stools, saucers, cups and handles.
  for (const z of [-0.53, -1.53, -3.82, -4.52]) {
    const x = 2.43;
    round(chrome, x, 0.026, z, 0.24, 0.052);
    round(chrome, x, 0.55, z, 0.042, 0.996);
    round(cream, x, 1.07, z, 0.334, 0.044);
    round(cream, x, 1.101, z, 0.094, 0.018);
    round(rose, x, 1.154, z, 0.043, 0.088, 0.064);
    round(cocoa, x, 1.199, z, 0.06, 0.003);
    curve(rose, 0.008, [x + 0.059, 1.187, z], [x + 0.091, 1.168, z], [x + 0.085, 1.143, z], [x + 0.05, 1.133, z]);
    round(chrome, 1.91, 0.021, z, 0.19, 0.042);
    round(chrome, 1.91, 0.37, z, 0.026, 0.656);
    ring(chrome, 1.91, 0.28, z, 0.166, 0.012);
    rod(chrome, [1.744, 0.28, z], [2.076, 0.28, z], 0.009);
    round(rose, 1.91, 0.747, z, 0.186, 0.098, 0.19);
  }
  // The large, dark standing assortments above the pink pelmet.
  for (const [x, y, z] of [
    [0.57, 2.735, -1.556],
    [0.197, 2.477, -1.623],
    [-1.605, 2.735, -1.618],
  ]) {
    box(cocoa, x, y, z, 0.346, 0.367, 0.048);
    for (const t of [-1, 1]) {
      box(brass, x + 0.162 * t, y, z + 0.025, 0.005, 0.342, 0.006);
      box(brass, x, y + 0.169 * t, z + 0.026, 0.328, 0.005, 0.006);
    }
    for (let k = -2; k <= 2; k++)
      for (let l = -2; l <= 2; l++) {
        const X = x + 0.059 * k,
          Y = y + 0.059 * l;
        oval(0x301910, X, Y, z + 0.026, 0.026, 0.026, 0.005, 10);
        oval([cream, 0xb67342, 0x804532, icing][(k + l + 4) % 4], X, Y, z + 0.036, 0.021, 0.021, 0.014);
        oval(brass, X, Y + 0.006, z + 0.05, 0.004, 0.004, 0.002, 8);
      }
  }
  for (const x of [0.57, -1.605]) box(cocoa, x, 2.374, x < 0 ? -1.618 : -1.556, 0.341, 0.352, 0.071);
  box(cocoa, 0.197, 2.245, -1.623, 0.346, 0.094, 0.048);
  // Repeated mirror piers and shelves at the standing tables.
  for (const t of [-1, 1])
    at(t * 2.856, 0, -1.19, (-t * Math.PI) / 2, () => {
      box(mirror, 0, 1.706, 0, 2.343, 3.37, 0.072);
      for (let k = -2; k <= 2; k++) box(chrome, k * 0.538, 1.706, 0.041, 0.014, 3.37, 0.01);
      for (const h of [0.087, 1.27, 2.96]) box(chrome, 0, h, 0.041, 2.343, 0.021, 0.01);
      box(rose, 0, 2.017, 0.112, 1.812, 0.057, 0.148);
      for (let k = -3; k <= 3; k++) gift(k * 0.238, 2.046, 0.119, (k + 4) % 4, 0.904);
      strip(0, 2.419, 0.221, 1.899, 132);
    });
  for (const x of [-0.674, 0.772]) {
    box(chrome, x, 3.384, -1.917, 0.543, 0.032, 0.241);
    for (let k = -5; k <= 5; k++) box(black, x, 3.365, -1.917 + k * 0.019, 0.492, 0.006, 0.009, 0);
  }
  for (const lamp of s.room.lamps)
    if (lamp.kind === 'disc') {
      lamp.beam = 38;
      lamp.color = [1, 0.737, 0.52];
    }
  // Gift cylinders in folded clear wrapping behind the counter cakes.
  for (const [x, z, i] of [
    [-0.807, -1.575, 2],
    [-0.586, -1.594, 1],
    [0.469, -1.339, 3],
    [0.672, -1.493, 0],
    [1.301, -1.718, 2],
  ]) {
    const y = 1.259,
      h = 0.248 + jitter(0.038);
    round(paper[i], x, y + h / 2, z, 0.087, h, 0.087, 32);
    ring(brass, x, y + 0.011, z, 0.087, 0.004);
    ring(brass, x, y + h - 0.008, z, 0.087, 0.004);
    wrap('gift' + i, x, y + h * 0.504, z, 0.0875, 0.173, 2.31, 0);
    round(glass, x, y + h + 0.06, z, 0.093, 0.12, 0.017, 20);
    round(brass, x, y + h + 0.12, z, 0.029, 0.02, 0.028, 24);
    for (let k = 0; k < 11; k++) {
      const a = 2.4 * k;
      rod(
        k % 4 ? glass : brass,
        [x, y + h + 0.127, z],
        [x + 0.071 * Math.cos(a), y + h + 0.23 + jitter(0.029), z + 0.071 * Math.sin(a)],
        0.007,
        0.016,
        5,
      );
    }
    for (const t of [-1, 1])
      curve(
        rose,
        0.005,
        [x, y + h + 0.131, z],
        [x + t * 0.068, y + h + 0.16, z + 0.022],
        [x + t * 0.072, y + h + 0.122, z + 0.044],
        [x, y + h + 0.131, z + 0.026],
      );
  }
  // Two banks of coffee controls, group heads and black portafilter grips.
  box(chrome, 0.12, 1.048, -4.798, 0.922, 0.024, 0.205);
  for (let j = -15; j <= 15; j++) box(black, 0.12 + j * 0.029, 1.061, -4.799, 0.006, 0.002, 0.171, 0);
  for (let j = -2; j <= 2; j++) {
    const x = 0.12 + j * 0.161;
    box(chrome, x, 1.502, -4.916, 0.144, 0.052, 0.021);
    for (let k = -1; k <= 1; k++) oval(k === 0 ? rose : black, x + k * 0.037, 1.502, -4.903, 0.009, 0.009, 0.004, 8);
    round(black, x, 1.36, -4.877, 0.049, 0.024);
    round(chrome, x, 1.322, -4.877, 0.011, 0.058);
    rod(black, [x, 1.36, -4.85], [x + 0.022, 1.343, -4.677], 0.011, 0.021);
    for (let k = 0; k < 3; k++) ring(cream, x + 0.05, 1.719 + k * 0.074, -5.122, 0.024, 0.004, 0, 16);
    round(cream, x, 1.071, -4.816, 0.063, 0.012);
    round(rose, x, 1.114, -4.816, 0.034, 0.072, 0.049);
  }
  box(black, 0.12, 1.594, -4.942, 0.917, 0.097, 0.028);
  print('sign', 0.12, 1.594, -4.926, 0.178, 0.086);
  // Polished nosing and compact downlights above the pastry counter.
  box(chrome, -0.47, 2.197, -1.143, 3.567, 0.009, 0.012);
  for (const x of [-1.861, -1.04, -0.342, 0.518, 1.058]) {
    round(chrome, x, 2.114, -1.322, 0.057, 0.015);
    round(bulb, x, 2.105, -1.322, 0.044, 0.005);
    s.room.lamps.push({ kind: 'disc', at: [x, 2.093, -1.322], r: 0.041, beam: 25, to: [0, -1, 0], lm: 103, color: [1, 0.665, 0.335] });
  }
  grain(s, 'stone', 0.256);
  const photo = 'https://commons.wikimedia.org/wiki/File:Aida_Graben_Vienna_004.JPG';
  s.room.boards = {
    tag: { photo },
    sign: { photo },
  };
  return s.room;
}
