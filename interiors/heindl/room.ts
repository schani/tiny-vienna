import { ExtrudeGeometry, Shape } from 'three';
import { brass, bulb, finish, studio, till, glass } from '../kit/east.ts';

export function room() {
  const s = studio('heindl', 'Heindl', 'w110546361', 6.68, 3.27, 6.6, 6.5611, 3.2, 0.02);
  const { box, at, rand, jitter, shell, strip, oval, print, round } = s;
  const cocoa = 0x392321,
    cherry = finish(0xb40e24, 0.24),
    custard = 0xf0c97e;
  shell(0xf7dfb7, 0x948578, 0xfff8ed, [-2.22, -0.5, 1.53, 2.53], [-0.62, -2.32, -4.1, -5.78], 760);
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 11; j++)
      box([0xeadacb, 0xe8d9cb, 0xe8d8c8][Math.floor(rand() * 3)], i * 0.6, 0.005, -0.3 - j * 0.6, 0.597, 0.01, 0.597, 0.001);
  const colors = [0xd52325, 0xe7bc6b, 0x6b3430, 0xffebcf, 0x9a192a, 0x94a755, 0xd58452, 0xda6b84];
  function pack(i: number) {
    box(colors[i], 0, 0.09, 0, 0.143, 0.18, 0.07);
    print(String(i), 0, 0.09, 0.0351, 0.139, 0.176);
    box(brass, 0, 0.178, 0, 0.144, 0.004, 0.071, 0.001);
  }
  function parcel(i: number) {
    // A pleated paper cup, two courses of foil-wrapped truffles and a gathered neck.
    round(brass, 0, 0.017, 0, 0.04, 0.034, 0.055, 16);
    for (let k = 0; k < 3; k++)
      for (let j = 0; j < 5; j++) {
        const a = 1.25664 * j + 0.62 * k;
        oval((k + j + i) % 3 ? cherry : brass, 0.033 * Math.cos(a), 0.043 + k * 0.034, 0.033 * Math.sin(a), 0.018, 0.018, 0.018, 8);
      }
    round(glass, 0, 0.075, 0, 0.056, 0.09, 0.055, 9);
    round(glass, 0, 0.142, 0, 0.055, 0.044, 0.017, 9);
    round(cherry, 0, 0.168, 0, 0.02, 0.012, 0.02, 16);
    round(glass, 0, 0.201, 0, 0.018, 0.054, 0.05, 9);
    for (const side of [-1, 1]) at(0.022 * side, 0.17, 0.019, 0, () => oval(brass, 0, 0, 0, 0.025, 0.011, 0.008), 0, 0.42 * side);
  }
  function tray() {
    box(brass, 0, 0.009, 0, 0.292, 0.018, 0.174);
    for (let j = -2; j <= 2; j++)
      for (let k = -1; k <= 1; k++) {
        const x = j * 0.055,
          z = k * 0.055;
        round(cocoa, x, 0.026, z, 0.018, 0.016, 0.025, 12);
        oval([0x874629, 0xffdda5, 0x542613][Math.floor(rand() * 3)], x, 0.04, z, 0.021, 0.018, 0.021);
        for (let l = -1; l <= 1; l++) oval(brass, x + l * 0.006, 0.057 - Math.abs(l) * 0.001, z, 0.0013, 0.001, 0.007, 8);
      }
  }
  function bay() {
    box(cocoa, 0, 1.35, -0.18, 1.49, 2.68, 0.04);
    box(cocoa, 0, 0.24, 0.02, 1.49, 0.46, 0.36);
    box(custard, 0, 2.51, 0.02, 1.49, 0.35, 0.36);
    for (const side of [-1, 1]) box(cocoa, side * 0.735, 1.4, 0.02, 0.02, 1.86, 0.36);
    for (let k = 0; k < 6; k++) {
      const y = 0.49 + k * 0.303;
      box(cocoa, 0, y, 0.022, 1.45, 0.04, 0.36);
      box(brass, 0, y, 0.204, 1.44, 0.006, 0.004);
      const start = Math.floor(rand() * 8);
      for (const x of [-0.47, 0, 0.47]) print('price' + (k % 2), x, y, 0.207, 0.086, 0.04);
      if (k === 4 && start % 2) {
        for (let j = -4; j <= 4; j++) at(j * 0.155, y + 0.02, 0.103, jitter(0.18), () => parcel(j));
        continue;
      }
      for (let i = 0; i < 9; i++)
        at((i - 4) * 0.159 + jitter(0.003), y + 0.02, 0.12 + jitter(0.022), jitter(0.07), () => pack((start + Math.floor(i / 3)) % 8));
    }
    box(bulb, 0, 2.322, 0.155, 1.39, 0.014, 0.024);
    strip(0, 2.304, 0.18, 1.36, 315);
  }
  for (const side of [-1, 1])
    at(side * 3.33, 0, -0.48, (-side * Math.PI) / 2, () => {
      box(cocoa, 0, 1.56, 0, 0.94, 3.1, 0.02);
      for (let i = -6; i <= 6; i++) box(i % 4 === 0 ? brass : 0x633829, i * 0.071, 1.56, 0.017, 0.059, 3.08, 0.014);
      box(brass, 0, 1.84, 0.03, 0.78, 0.415, 0.012);
      print('sign', 0, 1.84, 0.037, 0.75, 0.385);
    });
  for (let i = 0; i < 4; i++) {
    at((i - 1.5) * 1.51, 0, -6.39, 0, bay);
    if (i < 3) for (const sign of [-1, 1]) at(sign * 3.13, 0, -1.72 - i * 1.51, (-sign * Math.PI) / 2, bay);
  }
  function table(w: number, h: number) {
    box(cocoa, 0, h / 2, 0, w, h, 0.72, 0.018);
    box(cherry, 0, h / 2, 0.365, w - 0.05, h - 0.08, 0.01);
    box(brass, 0, h - 0.04, 0.372, w - 0.07, 0.012, 0.004);
    box(custard, 0, h + 0.018, 0, w + 0.02, 0.036, 0.76, 0.012);
  }
  at(-1.35, 0.01, -4.55, 0, () => {
    table(2.75, 0.93);
    till(s, 0.83, 0.966, 0);
    for (let k = 0; k < 2; k++) for (let j = 0; j < 5; j++) at(-1.16 + j * 0.326, 0.966, k * 0.21 - 0.08, jitter(0.04), tray);
    box(glass, -0.5, 1.11, 0.321, 1.67, 0.288, 0.006);
    box(glass, -0.5, 1.26, 0.05, 1.67, 0.01, 0.55);
    for (const x of [-1.328, 0.328]) box(brass, x, 1.11, 0.309, 0.013, 0.288, 0.013);
  });
  box(cherry, 0, 2.52, -6.173, 1.06, 0.5, 0.024);
  print('sign', 0, 2.52, -6.16, 1.03, 0.49);
  for (const [x, w] of [
    [-2.13, 2.18],
    [1.62, 3.07],
  ]) {
    box(cherry, x, 2.68, -0.044, w, 0.316, 0.015);
    print('ribbon', x, 2.68, -0.036, w, 0.314);
    strip(x, 2.49, -0.25, w * 0.87, 300);
    for (const [y, dy, f] of [
      [2.53, -0.16, cherry],
      [2.37, -0.016, brass],
      [2.354, -0.053, finish(0xfff2d7)],
    ] as const) {
      const a = x - w / 2,
        b = x + w / 2;
      const wave = new Shape();
      wave.moveTo(a, y);
      wave.bezierCurveTo(a + w * 0.4, y - 0.23, b - w * 0.36, y + 0.21, b, y);
      wave.lineTo(b, y + dy);
      wave.bezierCurveTo(b - w * 0.36, y + dy + 0.21, a + w * 0.4, y + dy - 0.23, a, y + dy);
      wave.closePath();
      s.room.things.push({
        geometry: new ExtrudeGeometry(wave, { depth: 0.002, bevelEnabled: false, curveSegments: 32 }).translate(0, 0, -0.03),
        surface: f,
      });
    }
  }
  // Two suspended medallions leave a view of the shop between and around them.
  for (let i = 0; i < 2; i++)
    at(0.94 + i * 1.33, 1.85, -0.35, jitter(0.085), () => {
      for (const x of [-0.15, 0.15]) round(brass, x, 0.863, 0, 0.002, 1.114, 0.002, 6);
      at(0, 0, 0, 0, () => round(brass, 0, 0, 0, 0.368, 0.036, 0.368, 80), Math.PI / 2);
      s.disc('Cameo' + i, 0, 0, 0.0181, 0.352);
    });
  for (const [x, w] of [
    [-2.15, 1.63],
    [1.6, 2.6],
    [0.6, 1.83],
  ])
    at(x, 0.01, x === 0.6 ? -2.3 : -0.434, 0, () => {
      table(w, 0.59);
      if (x !== 0.6) print('sign', 0, 0.321, 0.373, 0.63, 0.301);
      for (let k = 0; k < 3; k++) {
        const n = Math.floor(w / 0.17) - k;
        const y = 0.626 + k * 0.2,
          z = 0.23 - k * 0.236;
        if (k) box(cherry, 0, y - k * 0.1, z, w - 0.045, k * 0.2, 0.22);
        for (let j = 0; j < n; j++) {
          const a = (j - (n - 1) / 2) * 0.166;
          at(a, y, z + jitter(0.013), jitter(0.12), () => {
            if ((k === 2 && j % 5 < 2) || (x < 0 && k === 0)) parcel(j);
            else if (k === 1 && x > 1 && j % 6 < 3) {
              // Upright round gift tins.
              at(0, 0.078, 0, 0, () => round(cherry, 0, 0, 0, 0.078, 0.068, 0.078, 36), Math.PI / 2);
              s.disc('Cameo' + (j % 2), 0, 0.078, 0.0341, 0.074);
            } else {
              const id = (k + Math.floor(j / 3) + (x < 0 ? 1 : 0)) % 5;
              pack(id);
              if (k === 2 && (j % 5 === 3 || (x < 0 && j > 2))) at(0, 0.18, 0, 0.044, () => pack(id));
            }
          });
          if (k === 0 && j % 4 === 1) {
            box(cocoa, a, y + 0.04, 0.33, 0.009, 0.08, 0.009);
            box(custard, a, y + 0.065, 0.34, 0.116, 0.057, 0.012);
            print('price' + (j % 3 === 0 ? 1 : 0), a, y + 0.065, 0.3461, 0.114, 0.055);
          }
        }
      }
    });
  return s.room;
}
