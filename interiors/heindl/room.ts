import { panels, cameo } from '../kit/eastPrint.ts';
import { fittings, veneer, crystal as glass } from '../kit/eastFit.ts';
import { ExtrudeGeometry, Shape, TorusGeometry } from 'three';
import { brass, bulb, finish, studio, till } from '../kit/east.ts';

export function room() {
  const s = studio('heindl', 'Heindl', 'w110546361', 6.68, 3.27, 6.6, 6.5611, 3.2, 0.02);
  const { box, at, rand, jitter, shell, strip, oval, print, round } = s;
  const cocoa = veneer(0x5b3224),
    cherry = finish(0xb40e24, 0.24),
    custard = 0xf0c97e;
  shell(0xf7dfb7, 0x766451, 0xd4c7ad, [-2.22, -0.5, 1.53, 2.53], [-0.62, -2.32, -4.1, -5.78], 760);
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 11; j++)
      box([0xbda995, 0xc9b099, 0xbca798][Math.floor(rand() * 3)], i * 0.6, 0.005, -0.3 - j * 0.6, 0.594, 0.01, 0.594, 0.002);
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
  const f = fittings(s);
  f.ceiling(154, 22);
  f.camera(-1.014, -0.725);
  f.vent(0.516, -1.53);
  f.vent(-1.475, -3.326);
  f.speaker(1.396, -5.187);
  f.sprinkler(2.361, -1.363);
  function selection(i: number) {
    box(cherry, 0, 0.027, 0, 0.32, 0.054, 0.194, 0.007);
    box(brass, 0, 0.049, 0, 0.323, 0.005, 0.196, 0.002);
    at(0, 0.054, 0, 0, tray);
    at(
      0,
      0.054,
      -0.098,
      0,
      () => {
        box(cherry, 0, 0.096, 0, 0.319, 0.192, 0.021);
        print('selection', 0, 0.096, 0.011, 0.313, 0.187);
        for (const x of [-0.117, 0.117]) box(brass, x, 0.011, 0.011, 0.036, 0.02, 0.003);
      },
      -0.083 - i * 0.021,
    );
    print('hand', 0, 0.025, 0.098, 0.104, 0.048);
  }
  function hamper(i: number) {
    round(0x965529, 0, 0.052, 0, 0.123, 0.104, 0.172, 24);
    for (let j = 0; j < 7; j++)
      s.put(
        'wicker' + j,
        () => new TorusGeometry(0.126 + j * 0.007, 0.006, 5, 24),
        j % 2 ? custard : brass,
        s.pose(0, 0.01 + j * 0.014, 0, 0, Math.PI / 2),
      );
    s.put('basket', () => new TorusGeometry(0.168, 0.011, 6, 24, Math.PI), 0xd89c59, s.pose(0, 0.093, 0));
    for (const sign of [-1, 1]) at(sign * 0.067, 0.104, -0.044, sign * 0.08, () => pack((i + sign + 1) % 8), 0, -sign * 0.12, 0.85);
    at(0, 0.104, 0.067, 0, () => parcel(i), 0, 0, 0.84);
    for (const sign of [-1, 1])
      s.put(
        'bow',
        () => new TorusGeometry(0.034, 0.012, 6, 20).scale(1, 0.53, 1),
        cherry,
        s.pose(sign * 0.03, 0.267, 0.015, 0, 0, sign * 0.383),
      );
    oval(cherry, 0, 0.267, 0.023, 0.016);
  }
  function smallStack(id: number) {
    const n = 2 + Math.floor(rand() * 4);
    for (let i = 0; i < n; i++)
      at(jitter(0.004), i * 0.039, 0, jitter(0.053), () => {
        box(colors[id], 0, 0.0195, 0, 0.131, 0.039, 0.144);
        box(brass, 0, 0.029, 0, 0.133, 0.005, 0.146, 0.002);
        print(String(id), 0, 0.0394, 0, 0.128, 0.141, -Math.PI / 2);
      });
  }
  function bay() {
    box(cocoa, 0, 1.35, -0.18, 1.49, 2.68, 0.04);
    box(cocoa, 0, 0.24, 0.02, 1.49, 0.46, 0.36);
    box(custard, 0, 2.51, 0.02, 1.49, 0.35, 0.36);
    for (const y of [2.346, 2.672]) box(brass, 0, y, 0.204, 1.486, 0.012, 0.006);
    for (let j = -2; j <= 2; j++) box(cocoa, j * 0.287, 0.234, 0.206, 0.281, 0.399, 0.016);
    if (rand() < 0.438) panels(s, 'sign', 2, 1, 0, 2.51, 0.203, 0.541, 0.261);
    for (const side of [-1, 1]) box(cocoa, side * 0.735, 1.4, 0.02, 0.02, 1.86, 0.36);
    for (let k = 0; k < 6; k++) {
      const y = 0.49 + k * 0.303;
      box(cocoa, 0, y, 0.022, 1.45, 0.04, 0.36);
      box(brass, 0, y, 0.204, 1.44, 0.006, 0.004);
      const start = Math.floor(rand() * 8);
      for (const x of [-0.47, 0, 0.47]) print('price' + (k % 2), x, y, 0.207, 0.086, 0.04);
      if (k % 2 === 1) strip(0, y - 0.038, 0.161, 1.373, 192);
      if (k === 5 && start % 2 === 0) {
        for (let j = -1; j <= 1; j++) at(j * 0.435, y + 0.02, 0.018, jitter(0.14), () => hamper(start + j + 1), 0, 0, 0.918);
        continue;
      }
      if (k === 4 && start % 2) {
        for (let j = -4; j <= 4; j++) at(j * 0.155, y + 0.02, 0.103, jitter(0.18), () => parcel(j));
        continue;
      }
      for (let i = 0; i < 9; i++)
        if (rand() > 0.071)
          at((i - 4) * 0.159 + jitter(0.003), y + 0.02, 0.089 + jitter(0.024), jitter(0.091), () => {
            const id = (start + Math.floor(i / 3)) % 8;
            if (rand() < 0.246) smallStack(id);
            else if (rand() < 0.171) parcel(i);
            else at(0, 0, 0, 0, () => pack(id), 0, 0, 0.763 + rand() * 0.246);
          });
    }
    box(bulb, 0, 2.322, 0.155, 1.39, 0.014, 0.024);
    strip(0, 2.304, 0.18, 1.36, 389);
  }
  for (const side of [-1, 1])
    at(side * 3.33, 0, -0.48, (-side * Math.PI) / 2, () => {
      box(cocoa, 0, 1.56, 0, 0.94, 3.1, 0.02);
      for (let i = -6; i <= 6; i++) box(i % 4 === 0 ? brass : 0x633829, i * 0.071, 1.56, 0.017, 0.059, 3.08, 0.014);
      box(brass, 0, 1.84, 0.03, 0.78, 0.415, 0.012);
      panels(s, 'sign', 2, 1, 0, 1.84, 0.037, 0.75, 0.385);
    });
  for (let i = 0; i < 4; i++) {
    at((i - 1.5) * 1.51, 0, -6.39, 0, bay);
    if (i < 3) for (const sign of [-1, 1]) at(sign * 3.13, 0, -1.72 - i * 1.51, (-sign * Math.PI) / 2, bay);
  }
  function table(w: number, h: number) {
    box(cocoa, 0, h / 2, 0, w, h, 0.72, 0.018);
    box(cherry, 0, h / 2, 0.365, w - 0.05, h - 0.08, 0.01);
    box(brass, 0, h - 0.04, 0.372, w - 0.07, 0.012, 0.004);
    box(brass, 0, 0.049, 0.372, w - 0.07, 0.008, 0.004);
    for (const side of [-1, 1]) {
      box(brass, side * (w / 2 - 0.039), h / 2, 0.372, 0.008, h - 0.088, 0.004);
      box(brass, (side * w) / 2, h - 0.044, 0, 0.008, 0.008, 0.688, 0.002);
    }
    box(custard, 0, h + 0.018, 0, w + 0.02, 0.036, 0.76, 0.012);
  }
  at(-1.35, 0.01, -4.55, 0, () => {
    table(2.75, 0.93);
    print('selection', -0.178, 0.486, 0.374, 0.922, 0.528);

    till(s, 0.83, 0.966, 0);
    for (let k = 0; k < 2; k++) for (let j = 0; j < 5; j++) at(-1.16 + j * 0.326, 0.966, k * 0.21 - 0.08, jitter(0.04), tray);
    f.windowGlass(-0.5, 1.11, 0.321, 1.67, 0.288);
    strip(-0.5, 1.225, 0.245, 1.573, 253);
    f.windowGlass(-0.5, 1.26, 0.05, 1.67, 0.55, -Math.PI / 2);
    for (const x of [-1.328, 0.328]) box(brass, x, 1.11, 0.309, 0.013, 0.288, 0.013);
  });
  box(cherry, 0, 2.52, -6.173, 1.06, 0.5, 0.024);
  panels(s, 'sign', 2, 1, 0, 2.52, -6.16, 1.03, 0.49);
  for (const [x, w] of [
    [-2.13, 2.18],
    [1.62, 3.07],
  ]) {
    box(cherry, x, 2.643, -0.044, w, 0.39, 0.015);
    panels(s, 'ribbon', 6, 1, x, 2.68, -0.036, w, 0.314);
    strip(x, 2.49, -0.25, w * 0.87, 412);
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
  // Sloped notice board on a folding brass easel.
  at(-1.994, 0.01, -1.324, 0.192, () => {
    for (const x of [-0.246, 0.246])
      for (const sign of [-1, 1]) at(x, 0.69, sign * 0.134, 0, () => box(brass, 0, 0, 0, 0.022, 1.406, 0.027), -sign * 0.176);
    at(
      0,
      1.014,
      0.139,
      0,
      () => {
        box(cocoa, 0, 0, 0, 0.609, 0.928, 0.049);
        panels(s, 'menu', 2, 4, 0, 0, 0.025, 0.59, 0.906);
      },
      -0.176,
    );
  });
  for (const side of [-1, 1])
    at(3.134 * side, 0, -3.242, (-side * Math.PI) / 2, () => {
      box(cocoa, 0, 2.937, -0.035, 4.508, 0.483, 0.29);
      for (let i = -17; i <= 17; i++) box(i % 6 ? 0x713d2b : brass, i * 0.128, 2.936, 0.115, 0.019, 0.468, 0.011);
      f.tube(0, 2.712, 0.241, 4.442, 522);
    });
  // Two suspended medallions leave a view of the shop between and around them.
  for (let i = 0; i < 2; i++)
    at(0.94 + i * 1.33, 1.85, -0.35, jitter(0.085), () => {
      for (const x of [-0.15, 0.15]) round(brass, x, 0.863, 0, 0.002, 1.114, 0.002, 6);
      at(0, 0, 0, 0, () => round(brass, 0, 0, 0, 0.368, 0.036, 0.368, 192), Math.PI / 2);
      at(
        0,
        0,
        -0.027,
        0,
        () => {
          round(0xf5cc51, 0, 0, 0, 0.425, 0.016, 0.425, 192);
          round(brass, 0, -0.009, 0, 0.432, 0.002, 0.432, 192);
        },
        Math.PI / 2,
      );
      cameo(s, 'Cameo' + i, 0.0181, 0.352);
    });
  for (const [x, w] of [
    [-2.15, 1.63],
    [1.6, 2.6],
    [0.6, 1.83],
  ])
    at(x, 0.01, x === 0.6 ? -2.3 : -0.434, 0, () => {
      table(w, 0.59);
      if (x !== 0.6) panels(s, 'sign', 2, 1, 0, 0.321, 0.373, 0.63, 0.301);
      for (let k = 0; k < 3; k++) {
        const n = Math.floor(w / 0.17) - k;
        const y = 0.626 + k * 0.2,
          z = 0.23 - k * 0.236;
        if (k === 0 && x < 0) {
          for (let j = -1; j <= 1; j++) at(j * 0.498, y, 0.247, jitter(0.051), () => hamper(j + 3), 0, 0, 0.724);
          for (const j of [-1, 1]) at(0.25 * j, y, 0.225, jitter(0.048), () => parcel(j + 2));
          continue;
        }
        if (k === 0 && x > 1) {
          for (let j = -3; j <= 3; j++) at(j * 0.353, y, 0.261, jitter(0.04), () => selection(j + 3));
          continue;
        }
        if (k === 2 && x === 0.6) {
          box(cherry, 0, y - 0.2, z, w - 0.045, 0.4, 0.22);
          for (let j = -1; j <= 1; j++) at(0.482 * j, y, z, jitter(0.142), () => hamper(j + 3));
          continue;
        }
        if (k) box(cherry, 0, y - k * 0.1, z, w - 0.045, k * 0.2, 0.22);
        for (let j = 0; j < n; j++) {
          const a = (j - (n - 1) / 2) * 0.166;
          at(a, y, z + jitter(0.013), jitter(0.12), () => {
            if (k === 2 && j % 5 < 2) parcel(j);
            else if (k === 1 && j % 5 === 3) smallStack(j % 7);
            else if (k === 1 && x > 1 && j % 6 < 3) {
              // Upright round gift tins.
              at(0, 0.078, 0, 0, () => round(cherry, 0, 0, 0, 0.078, 0.068, 0.078, 36), Math.PI / 2);
              at(0, 0.078, 0, 0, () => cameo(s, 'Cameo' + (j % 2), 0.0341, 0.074));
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
