import { ExtrudeGeometry, Shape } from 'three';
import { studio, finish, glass as sheet, brass, bulb } from '../kit/east.ts';
import { chrome, cream, mirror, details } from '../kit/west.ts';
import type { Interior } from '../types.ts';

export function room(): Interior {
  const s = studio('aida', 'Aida', 'w185195996', 5.8, 3.4, 5.7, 2.21967, 2.8875);
  const { box, round, oval, at, jitter, rand, print, strip, shell } = s;
  const { rod, ring, curve } = details(s);
  const glass = { ...sheet, clear: 0.992 };
  const rose = finish(0xee9db6, 0.23),
    stone = { ...finish(0xffffff, 0.3), map: 'interiors/aida/stone.png' },
    black = finish(0x32292b, 0.24);
  const cocoa = finish(0x52281c, 0.19),
    berry = finish(0xc91c31, 0.17),
    icing = finish(0xff81aa, 0.22);
  const paper = [0xf8b8c9, 0x553026, 0xf9eacb, 0xa02639];
  shell(0xd6cabe, stone, 0xece6dd, [-1.75, 0.1, 1.94], [-0.58, -2.52, -4.85], 555);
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
    for (const side of [-1, 1]) box(glass, side * (w / 2 - 0.006), 0.873, -0.03, 0.009, 0.748, 0.73, 0.001);
    for (let l = 0; l < 2; l++) {
      const z = -0.058 * l,
        y = 0.5 + l * 0.351;
      box(l ? glass : cream, 0, y, z, w - 0.024, 0.015, 0.74 - 0.12 * l, 0.002);
      box(chrome, 0, y, z + 0.37 - 0.06 * l, w, 0.023, 0.016);
      box(bulb, 0, y + 0.314, z + 0.245, w - 0.03, 0.012, 0.018);
      strip(0, y + 0.29, z + 0.23, w - 0.06, 1550);
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) / 2) * 0.34,
          i = (j + l * 3) % 6;
        box(chrome, x, y + 0.015, z, 0.326, 0.015, 0.5);
        box(cream, x, y + 0.024, z, 0.316, 0.004, 0.49, 0.001);
        for (let a = -1; a <= 1; a++)
          for (let b = 0; b < 4; b++) {
            if (rand() < 0.12 && b > 1) continue;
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
    at(0, 0.858, 0.346, 0, () => box(glass, 0, 0, 0, w, 0.746, 0.007, 0.001), -0.233);
    box(chrome, 0, 1.228, -0.064, w, 0.036, 0.683);
    box(cream, 0, 1.252, -0.064, w, 0.014, 0.676);
    for (let j = 0; j <= n; j += 2) at((j - n / 2) * 0.34, 0.858, 0.346, 0, () => box(chrome, 0, 0, 0, 0.012, 0.74, 0.018), -0.233);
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
  corner(0.5, 0.012, 0.37, chrome);
  corner(0.844, 0.014, 0.313, glass);
  corner(1.21, 0.049, 0.267, cream);
  for (const y of [0.08, 0.167, 0.38, 0.5, 0.852, 1.23]) {
    const front = y < 0.5 ? 0.417 : 0.37 - (y - 0.5) * 0.15;
    rod(y === 0.167 ? rose : chrome, [0.36, y, -1.37 + front], [0.604 + 0.531 * front, y, -1.323 + 0.847 * front], 0.014);
  }
  for (const y of [0.512, 0.858])
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3 - i; j++) at(0.432 + j * 0.095, y, -1.144 - i * 0.105, jitter(0.13), () => pastry(y < 0.8 ? 2 : 5));
  box({ ...finish(0xffffff, 0.87), map: 'interiors/aida/mat.png' }, 0.03, 0.006, -0.424, 1.28, 0.012, 0.678, 0);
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
  for (const l of s.room.lamps) if (l.kind === 'strip') l.color = [1, 0.63, 0.255];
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
    if (i === 0 || i === 2) continue;
    for (let j = 0; j < 4; j++) {
      const y = 1.34 + j * 0.39;
      box(black, x, y, -5.445, 1.104, 0.042, 0.39);
      for (let k = -2; k <= 2; k++)
        if (rand() > 0.15) gift(x + k * 0.204, y + 0.021, -5.39, (j + i + 4 + (k > 0 ? 1 : 0)) % 4, 0.91 + rand() * 0.18);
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
  return s.room;
}
