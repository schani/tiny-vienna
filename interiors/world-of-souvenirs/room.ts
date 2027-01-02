import { panels } from '../kit/eastPrint.ts';
import { fittings, veneer } from '../kit/eastFit.ts';
import { Shape, ExtrudeGeometry, CylinderGeometry, TorusGeometry } from 'three';
import { studio, finish, brass, glass, till, bulb } from '../kit/east.ts';

export function room() {
  const s = studio('world-of-souvenirs', 'World of Souvenirs', 'w185832580', 13.51, 4.76, 7.68, 12.88673, 2.8875);
  const { at, box, oval, round, strip, print, disc, rand, jitter, pose, put } = s;
  const f = fittings(s);
  const wine = 0x751930,
    timber = 0xc6a171,
    ivory = finish(0xfffaf0, 0.21),
    iron = 0x322c29;
  const colors = [0xbe1020, 0xd9a380, 0x254763, 0xf3ac32, 0x7f412f, 0xd98098, 0x576247];
  s.shell(0xf4ebe1, 0x96877c, 0xf9f7ef, [-5.7, -3.76, -1.85, 0.14, 2.19, 4.12, 5.92], [-0.56, -2.14, -4.07, -6.38], 1090);
  for (let j = 0; j < 12; j++)
    for (let i = -10; i <= 10; i++) box(rand() < 0.35 ? 0xe0d7c3 : 0xe4dac9, i * 0.64, 0.005, -0.32 - j * 0.64, 0.637, 0.01, 0.637, 0.001);
  function cup(i: number) {
    const key = i % 2 ? 'gold' + (i % 3) : 'city' + (i % 4);
    round(ivory, 0, 0.004, 0, 0.038, 0.008, 0.04, 18);
    round(ivory, 0, 0.055, 0, 0.04, 0.094, 0.044, 18);
    round(brass, 0, 0.103, 0, 0.044, 0.003, 0.044, 18);
    round(0xddd4bf, 0, 0.105, 0, 0.039, 0.001, 0.039, 18);
    put(
      'cup-' + key,
      () => new CylinderGeometry(0.0443, 0.0406, 0.089, 18, 1, true, -1.42, 2.84),
      { ...ivory, map: 'interiors/world-of-souvenirs/' + key + '.png' },
      pose(0, 0.055, 0),
    );
    put('cup-ear', () => new TorusGeometry(0.028, 0.006, 5, 16, Math.PI).rotateZ(-Math.PI / 2), ivory, pose(0.043, 0.055, 0));
  }
  function plate(i: number) {
    for (const x of [-0.062, 0.062]) box(iron, x, 0.035, 0, 0.011, 0.07, 0.083);
    at(
      0,
      0.135,
      0,
      0,
      () => {
        at(
          0,
          0,
          0,
          0,
          () => {
            round(ivory, 0, 0, 0, 0.101, 0.024, 0.13, 32);
            round(brass, 0, 0.013, 0, 0.131, 0.002, 0.131, 32);
          },
          Math.PI / 2,
        );
        disc('gold' + (i % 3), 0, 0, 0.0141, 0.125);
      },
      -0.102,
    );
  }
  function globe(i: number) {
    round(wine, 0, 0.026, 0, 0.092, 0.052, 0.077, 24);
    round(brass, 0, 0.052, 0, 0.081, 0.006, 0.081, 24);
    round(ivory, 0, 0.06, 0, 0.074, 0.01, 0.074, 24);
    for (let k = -1; k <= 1; k++) {
      const h = k ? 0.047 : 0.11;
      box(k === 0 ? ivory : timber, k * 0.038, 0.065 + h / 2, 0, 0.036, h, 0.045);
      round(k === 0 ? iron : colors[i % 7], k * 0.038, 0.065 + h + 0.027, 0, 0.026, 0.054, 0.001, 4);
    }
    oval(glass, 0, 0.137, 0, 0.103, 0.103, 0.103, 20);
    for (let j = 0; j < 29; j++) {
      const a = j * 2.4,
        r = 0.05 + rand() * 0.033;
      oval(ivory, Math.cos(a) * r, 0.137 + jitter(0.041), Math.sin(a) * r, 0.0019, 0.0019, 0.0019, 6);
    }
  }
  function bear(i: number) {
    const fur = [0xaa6944, 0xdb9958, 0xd6ae91, 0x806356, 0xc89462][i % 5];
    oval(fur, 0, 0.126, 0, 0.084, 0.103, 0.072);
    oval(colors[i % 7], 0, 0.174, 0, 0.09, 0.033, 0.077);
    oval(fur, 0, 0.246, 0.008, 0.105, 0.09, 0.081);
    oval(0xf2d2a0, 0, 0.223, 0.078, 0.052, 0.033, 0.023);
    oval(iron, 0, 0.233, 0.1, 0.016, 0.011, 0.007);
    for (const sign of [-1, 1]) {
      oval(fur, 0.079 * sign, 0.313, 0.008, 0.031, 0.037, 0.021);
      oval(0xd47e67, 0.079 * sign, 0.313, 0.026, 0.017, 0.019, 0.007);
      oval(iron, 0.041 * sign, 0.266, 0.081, 0.008);
      oval(ivory, 0.041 * sign + 0.003, 0.269, 0.088, 0.002);
      oval(fur, 0.09 * sign, 0.128, 0.034, 0.039, 0.063, 0.041);
      oval(fur, 0.061 * sign, 0.046, 0.06, 0.052, 0.046, 0.073);
      oval(0xf2cf9f, 0.061 * sign, 0.046, 0.13, 0.032, 0.029, 0.011);
    }
  }
  function gift(i: number) {
    const f = i % 2 ? wine : iron;
    box(f, 0, 0.093, 0, 0.154, 0.186, 0.063);
    box(brass, 0, 0.177, 0, 0.155, 0.006, 0.064);
    print(i % 3 ? 'gold' + (i % 3) : 'city' + (i % 4), 0, 0.096, 0.0316, 0.141, 0.145);
  }
  function cap(i: number) {
    const f = colors[i % 7];
    oval(f, 0, 0.047, 0, 0.104, 0.078, 0.101);
    oval(f, 0, 0.027, 0.087, 0.102, 0.009, 0.093);
    oval(f, 0, 0.127, 0, 0.011, 0.008, 0.011);
    box(wine, 0, 0.07, 0.095, 0.095, 0.041, 0.012);
    print('hat', 0, 0.07, 0.1011, 0.093, 0.038);
  }
  function display(w: number, level: number) {
    box(wine, 0, 0.274, 0, w, 0.528, 0.789, 0.012);
    box(timber, 0, 0.562, 0, w + 0.008, 0.048, 0.799);
    box(brass, 0, 0.508, 0.397, w, 0.006, 0.004);
    const step = [0.116, 0.312, 0.267, 0.197][level];
    for (const side of [-1, 1]) {
      const span = w * 0.487;
      box(veneer(0x913143), side * w * 0.249, 0.267, 0.401, span, 0.443, 0.012);
      box(brass, side * 0.082, 0.419, 0.413, 0.086, 0.014, 0.012);
    }
    strip(0, 0.496, 0.426, w * 0.93, 91 * w);
    for (let k = 0; k < 3; k++) {
      const z = 0.266 - k * 0.252,
        y = 0.586 + k * step;
      if (k) box(k === 1 ? timber : wine, 0, y - step * 0.5 * k, z, w - 0.044, step * k, 0.244);
      const type = (level + k) % 4;
      const n = Math.floor((w - 0.045) / [0.148, 0.238, 0.307, 0.294][type]);
      for (let j = 0; j < n; j++) {
        const x = ((j - (n - 1) / 2) * (w - 0.06)) / n;
        const i = (j + level * 3) % 7;
        if ((j + level * 2 + k) % 11 === 3) continue;
        at(x + jitter(0.004), y, z + jitter(0.009), jitter(0.097), () => {
          if (type === 0) {
            const height = (j < 3 || j > n - 4) && k === 2 && level !== 0 ? 3 : rand() < 0.65 || level === 0 ? 1 : 2;
            for (let l = 0; l < height; l++) at(jitter(0.002), l * 0.106, 0, jitter(0.13), () => cup(i + l));
          } else if (type === 1) {
            if (j % 4 === 2) musicBox(i);
            else if (j % 7 === 3) gift(i);
            else globe(i);
          } else if (type === 2) {
            if (j % 5 === 2) {
              const count = 3 + Math.floor(rand() * 4);
              for (let l = 0; l < count; l++)
                at(0, 0.041 * l, 0, jitter(0.063), () => {
                  box(l % 2 ? iron : timber, 0, 0.02, 0, 0.219, 0.04, 0.192);
                  box(brass, 0, 0.033, 0.097, 0.214, 0.006, 0.002);
                });
              at(0, 0.041 * count, 0, 0, () => gift(i));
            } else plate(i);
          } else if (j % 4 === 0) cap(i);
          else if (j % 3 === 1) at(0, 0, 0, 0.104, horse, 0, 0, 0.63);
          else at(0, 0, 0, 0, () => bear(j), 0, 0, 0.82 + rand() * 0.21);
        });
        if (k === 0 && j % 4 === 1) print('price' + type, x, y - 0.058, 0.401, 0.113, 0.052);
      }
    }
    if (level === 3) {
      // High ledge below the last two T-shirts.
      f.windowGlass(-0.671, 1.331, 0.176, 1.312, 0.338, -Math.PI / 2);
      for (const x of [-1.293, -0.05]) {
        round(brass, x, 0.958, 0.176, 0.009, 0.745);
        round(brass, x, 1.326, 0.176, 0.028, 0.009);
      }
      box(iron, -0.671, 1.33, 0.345, 1.312, 0.012, 0.007);
      strip(-0.671, 1.301, 0.324, 1.212, 165);
      for (let j = 0; j < 5; j++)
        at(-1.172 + j * 0.25, 1.331, 0.169, jitter(0.191), () => {
          if (j === 2) at(0, 0, 0, 0, horse, 0, 0, 0.618);
          else if (j === 1) cap(1);
          else at(0, 0, 0, 0, () => bear(j), 0, 0, 0.866);
        });
    }
    if (level === 1) {
      // Open shelf carried on two cables, cleared above the tallest goods.
      const px = 0.552 - w / 2;
      f.windowGlass(px, 1.853, 0.034, 1.029, 0.422, -Math.PI / 2);
      for (const end of [-1, 1])
        for (const z of [-0.154, 0.222]) {
          round(iron, px + end * 0.496, 2.264, z, 0.004, 0.84, 0.004, 8);
          round(brass, px + end * 0.496, 1.832, z, 0.013, 0.018);
        }
      for (let j = -2; j <= 2; j++) at(px + j * 0.189, 1.853, 0.146, jitter(0.14), () => gift(j + level + 3));
    }
  }
  function shelves(kind: number) {
    box(wine, 0, 0.241, 0.213, 1.945, 0.462, 0.426);
    box(wine, 0, 2.384, 0.031, 1.945, 0.335, 0.062);
    for (const x of [-0.898, 0, 0.898]) box(iron, x, 1.367, 0.017, 0.023, 1.817, 0.034);
    for (let j = 0; j < 6; j++) {
      const y = 0.483 + j * 0.293;
      if (j) f.windowGlass(0, y + 0.011, 0.219, 1.934, 0.43, -Math.PI / 2);
      else box(timber, 0, y, 0.219, 1.934, 0.022, 0.43);
      box(iron, 0, y, 0.438, 1.934, 0.014, 0.006);
      if (j) for (const x of [-0.887, 0, 0.887]) box(iron, x, y - 0.027, 0.166, 0.017, 0.032, 0.32);
      if (kind === 0 && j === 5) {
        for (let k = -3; k <= 3; k++) at(k * 0.274, y + 0.011, 0.238, jitter(0.08), () => plate(k + 3));
      } else if (kind === 2) {
        for (let k = -3; k <= 3; k++) at(k * 0.268, y + 0.011, 0.196, jitter(0.07), () => cap(3 + k + j));
      } else {
        for (let k = -5; k <= 5; k++) {
          if (rand() < 0.054) continue;
          at(k * 0.172 + jitter(0.003), y + 0.011, 0.302 + jitter(0.051), jitter(0.207), () => {
            if ((j === 1 && kind === 0) || rand() < 0.24) cup(k + 5);
            else gift(j + kind + Math.floor((k + 5) / 3));
          });
        }
      }
      for (const x of [-0.55, 0.487]) print('price' + (j % 4), x, y, 0.442, 0.09, 0.042);
    }
    strip(0, 2.277, 0.318, 1.86, 342);
  }
  for (const side of [-1, 1])
    at(6.75 * side, 0, -0.482, (-side * Math.PI) / 2, () => {
      box(wine, 0, 1.475, 0.015, 0.919, 2.923, 0.03);
      panels(s, 'poster' + (side === 1 ? 1 : 2), 2, 2, 0, 2.137, 0.031, 0.842, 0.665);
      panels(s, 'shop', 4, 1, 0, 1.572, 0.031, 0.82, 0.224);
      for (let j = 0; j < 4; j++) {
        const y = 0.427 + j * 0.261;
        box(timber, 0, y, 0.161, 0.886, 0.026, 0.259);
        for (let k = -2; k <= 2; k++) at(k * 0.169, y + 0.013, 0.174, jitter(0.063), () => (j % 2 ? gift(k + j + 3) : cup(k + j + 4)));
      }
      f.tube(0, 1.405, 0.21, 0.818, 225);
    });
  for (let i = 0; i < 6; i++) at((i - 2.5) * 1.97, 0, -7.679, 0, () => shelves(i % 3));
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) at(6.75 * side, 0, -1.973 - i * 1.97, (-side * Math.PI) / 2, () => shelves(i));
  f.ceiling(680, 26);
  f.camera(-2.4, -1.9);
  f.vent(1.44, -3.3);
  f.speaker(-4.5, -3);
  f.sprinkler(4.7, -2.7);
  // White return over the shopfront. Tracks and valance hide the ends of the hanging rails.
  box(0xf1ebe6, 0, 3.801, -0.487, 13.51, 1.706, 0.974);
  box(wine, 0, 2.815, -0.369, 13.434, 0.266, 0.553);
  box(brass, 0, 2.686, -0.087, 13.51, 0.009, 0.015);
  function rail(x: number, w: number) {
    box(iron, x, 2.501, -0.481, w, 0.033, 0.031);
    for (const sign of [-1, 1]) round(iron, x + sign * w * 0.47, 2.599, -0.481, 0.009, 0.164);
    f.tube(x, 2.631, -0.202, w * 0.95, w * 634);
  }
  function shirt(i: number) {
    const color = [0xc51f2f, 0xfffaf2, 0x192856, 0x36353e, 0xef808d][i % 5];
    put('hook', () => new TorusGeometry(0.035, 0.004, 6, 16, 4.4), brass, pose(0, 0, 0, 0, 0, -1.05));
    round(brass, 0, -0.061, 0, 0.004, 0.064);
    for (const sign of [-1, 1]) at(sign * 0.095, -0.127, 0, 0, () => box(timber, 0, 0, 0, 0.222, 0.02, 0.012), 0, -sign * 0.36);
    put(
      'jersey',
      () => {
        const shape = new Shape();
        shape.moveTo(-0.091, -0.108);
        shape.quadraticCurveTo(0, -0.205, 0.091, -0.108);
        for (const [x, y] of [
          [0.224, -0.154],
          [0.365, -0.306],
          [0.255, -0.387],
          [0.215, -0.353],
          [0.235, -0.761],
          [0.125, -0.778],
          [-0.028, -0.754],
          [-0.177, -0.78],
          [-0.237, -0.764],
          [-0.22, -0.339],
          [-0.269, -0.381],
          [-0.364, -0.282],
          [-0.222, -0.153],
        ])
          shape.lineTo(x, y);
        shape.closePath();
        return new ExtrudeGeometry(shape, { depth: 0.028, bevelSize: 0.009, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 12 });
      },
      color,
      pose(0, 0, -0.014),
    );
    for (const sign of [-1, 1]) {
      oval(color, sign * 0.171, -0.495, 0.017, 0.013, 0.239, 0.013);
      oval(color, sign * 0.199, -0.612, 0.018, 0.009, 0.124, 0.016);
    }
    print(i % 2 ? 'hat' : 'city' + (i % 4), 0, -0.361, 0.023, 0.287, i % 2 ? 0.112 : 0.212);
  }
  function tote(i: number) {
    for (const z of [-0.037, 0.037]) put('handle', () => new TorusGeometry(0.086, 0.009, 7, 24, Math.PI), timber, pose(0, 0.015, z));
    box(i % 2 ? wine : iron, 0, -0.153, 0, 0.317, 0.352, 0.092, 0.016);
    print('gold' + (i % 3), 0, -0.151, 0.0465, 0.295, 0.312);
    box(brass, 0, 0.014, 0.047, 0.309, 0.006, 0.003);
  }
  function horse() {
    const coat = finish(0xeee4d0, 0.66),
      mane = 0x937a63;
    oval(coat, 0, 0.174, 0, 0.147, 0.071, 0.068);
    for (const x of [-0.103, 0.098])
      for (const z of [-0.033, 0.033]) {
        at(
          x,
          0.085,
          z,
          0,
          () => {
            oval(coat, 0, 0, 0, 0.021, 0.084, 0.02);
            round(iron, 0, -0.073, 0, 0.022, 0.027, 0.016);
          },
          0,
          jitter(0.14),
        );
      }
    at(
      0.115,
      0.249,
      0,
      0,
      () => {
        oval(coat, 0, 0, 0, 0.049, 0.102, 0.043);
        for (let i = 0; i < 9; i++) oval(mane, -0.047 + jitter(0.004), 0.076 - i * 0.016, 0, 0.021, 0.035, 0.035, 8);
      },
      0,
      -0.369,
    );
    at(
      0.177,
      0.336,
      0,
      0,
      () => {
        oval(coat, 0, 0, 0, 0.071, 0.043, 0.037);
        oval(0xc8b8aa, 0.063, -0.004, 0, 0.033, 0.032, 0.032);
        for (const z of [-0.024, 0.024]) {
          oval(coat, -0.042, 0.044, z, 0.014, 0.031, 0.009);
          oval(iron, 0.004, 0.011, z * 1.47, 0.006);
        }
        round(wine, 0.039, 0, 0, 0.04, 0.009, 0.04, 12);
      },
      0,
      -0.54,
    );
    oval(mane, -0.152, 0.123, 0, 0.027, 0.101, 0.034);
    oval(wine, 0, 0.213, 0, 0.074, 0.046, 0.078);
    for (const z of [-0.067, 0.067]) oval(brass, 0, 0.188, z, 0.022, 0.027, 0.009);
  }
  function musicBox(i: number) {
    box(veneer(0xa55333), 0, 0.053, 0, 0.19, 0.106, 0.144, 0.01);
    box(brass, 0, 0.099, 0, 0.195, 0.009, 0.146);
    box(wine, 0, 0.105, 0, 0.17, 0.003, 0.124);
    at(
      0,
      0.108,
      -0.068,
      0,
      () => {
        box(timber, 0, 0.071, 0, 0.194, 0.145, 0.023);
        print('city' + (i % 4), 0, 0.071, 0.012, 0.172, 0.129);
      },
      -0.38,
    );
    round(brass, 0, 0.118, 0, 0.054, 0.021);
    at(0, 0.129, 0, 0, horse, 0, 0, 0.24);
    box(brass, 0, 0.082, 0.073, 0.026, 0.032, 0.006);
  }
  function magnets(x: number, z: number, w: number, rows: number) {
    at(x, 2.431, z, jitter(0.14), () => {
      box(iron, 0, -rows * 0.069, 0, w, rows * 0.138, 0.044);
      const n = Math.floor(w / 0.16);
      for (let j = 0; j < rows; j++)
        for (let k = 0; k < n; k++) {
          if (rand() < 0.08) continue;
          at(
            ((k - (n - 1) * 0.5) * w) / n,
            -0.072 - j * 0.138,
            0.023,
            jitter(0.05),
            () => {
              const i = Math.floor(rand() * 12);
              if (i % 3) {
                box(i % 2 ? brass : wine, 0, 0, 0.007, 0.144, 0.116, 0.014);
                print('city' + (i % 4), 0, 0, 0.0145, 0.134, 0.106);
              } else {
                at(0, 0, 0.007, 0, () => round(brass, 0, 0, 0, 0.063, 0.014, 0.063, 18), Math.PI / 2);
                disc('gold' + ((k + j) % 3), 0, 0, 0.0145, 0.059);
              }
            },
            0,
            jitter(0.051),
          );
        }
      for (const sign of [-1, 1]) round(brass, sign * w * 0.44, 0.128, 0, 0.005, 0.256);
    });
  }
  rail(-2.268, 1.87);
  at(-2.787, 0.01, -0.43, 0.18, rack, 0, 0, 1.12);
  round(iron, -2.787, 2.054, -0.43, 0.012, 0.179);
  box(wine, -2.787, 2.226, -0.43, 0.623, 0.201, 0.039);
  panels(s, 'widehat', 2, 1, -2.787, 2.226, -0.409, 0.607, 0.184);
  magnets(-1.858, -0.557, 0.804, 10);
  // Curved wooden umbrella handles. The folded canopies sit in a broad brass bin.
  round(wine, -1.901, 0.254, -0.289, 0.218, 0.488, 0.235);
  for (const y of [0.058, 0.486])
    put('umbrella-lip' + y, () => new TorusGeometry(0.217 + y * 0.036, 0.007, 7, 28), brass, pose(-1.901, y, -0.289, 0, Math.PI / 2));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    at(
      -1.901 + 0.148 * Math.cos(a),
      0.493,
      -0.289 + 0.148 * Math.sin(a),
      a,
      () => {
        const h = 0.34 + jitter(0.055);
        round(colors[i % 7], 0, h / 2, 0, 0.028, h, 0.042, 9);
        round(brass, 0, h - 0.106, 0, 0.041, 0.022);
        round(timber, 0, h + 0.045, 0, 0.013, 0.09);
        put('umbrella', () => new TorusGeometry(0.033, 0.012, 7, 16, Math.PI), timber, pose(-0.033, h + 0.09, 0));
      },
      0,
      -0.051,
    );
  }
  for (const [x, w] of [
    [1.686, 3.027],
    [4.96, 2.737],
    [-4.945, 2.842],
  ])
    rail(x, w);
  for (let j = 0; j < 4; j++) at(0.592 + j * 0.729, 2.501, -0.481, jitter(0.24), () => shirt(j));
  // Short lower rail for tapestry bags.
  box(brass, 1.685, 1.609, -0.284, 2.914, 0.015, 0.015);
  for (const x of [0.23, 3.141]) round(brass, x, 2.145, -0.284, 0.005, 1.072);
  for (let j = 0; j < 7; j++) at(0.473 + j * 0.401, 1.522, -0.284, jitter(0.33), () => tote(j), 0, jitter(0.034));
  magnets(-4.226, -0.472, 1.208, 6);
  magnets(5.71, -0.487, 1.157, 7);
  for (let i = 0; i < 2; i++) at(3.983 + i * 0.726, 2.501, -0.481, jitter(0.18), () => shirt(i + 3));
  for (let j = 0; j < 4; j++) at(-6.094 + j * 0.337, 2.5, -0.481, jitter(0.171), () => tote(j), 0, jitter(0.021), 0.95);
  // The wall below the gallery and its returns are lined with cabinetry.
  for (const side of [-1, 1]) {
    box(veneer(0x782d29), side * 6.711, 3.607, -2.849, 0.087, 2.093, 3.686);
    for (let i = 0; i < 4; i++)
      at(side * 6.604, 3.478, -1.479 - i * 0.895, (-side * Math.PI) / 2, () => {
        box(brass, 0, 0, 0, 0.827, 0.957, 0.039);
        if (i === 0) panels(s, 'goldframe', 2, 2, 0, 0, 0.02, 0.791, 0.921);
        else print('gold' + (i % 3), 0, 0, 0.02, 0.791, 0.921);
      });
  }
  for (const [x, z, yaw] of [
    [-5.287, -2.376, 0.418],
    [2.463, -2.377, -0.398],
    [4.795, -5.617, -0.46],
    [-4.821, -5.62, 0.15],
  ]) {
    at(x, 0, z, yaw, () => {
      box(veneer(0x6f1b22), 0, 1.31, -0.026, 1.955, 2.602, 0.052);
      shelves(x < 0 ? 1 : 0);
      f.tube(0, 2.179, 0.401, 1.912, 492);
      panels(s, 'shop', 4, 1, 0, 2.39, 0.063, 1.159, 0.31);
    });
  }
  // Cloth pennants, following the sag of the wire behind the window.
  for (let i = -14; i <= 14; i++) {
    const x = i * 0.436,
      y = 2.908 - 0.58 * (1 - (i / 14) ** 2);
    at(
      x,
      y,
      -1.169,
      0,
      () => {
        box(iron, 0, 0, 0, 0.442, 0.006, 0.007, 0);
        for (let k = 0; k < 3; k++) box(k === 1 ? ivory : 0xc81129, 0, -0.042 - k * 0.084, 0, 0.374, 0.084, 0.007, 0.001);
      },
      jitter(0.119),
      (0.19 * i) / 14,
    );
  }
  for (const [x, w, k] of [
    [-4.945, 2.842, 1],

    [1.686, 3.027, 0],
    [4.96, 2.737, 3],
  ])
    at(x, 0, -0.479, 0, () => display(w, k));
  // Postcards clipped to the horizontal shelves of a revolving wire stand.
  function rack() {
    round(iron, 0, 0.056, 0, 0.319, 0.092, 0.281);
    round(iron, 0, 0.963, 0, 0.023, 1.724);
    for (let i = 0; i < 8; i++) {
      const y = 0.276 + i * 0.192;
      round(iron, 0, y, 0, 0.274, 0.012, 0.274, 16);
      for (let j = 0; j < 8; j++)
        at(0, y + 0.006, 0, (j * Math.PI) / 4, () => {
          box(ivory, 0, 0.072, 0.246, 0.18, 0.144, 0.025);
          print('city' + ((j + Math.floor(i / 2)) % 4), 0, 0.072, 0.2586, 0.177, 0.138);
          box(iron, 0, 0.028, 0.265, 0.201, 0.003, 0.003, 0);
          for (const a of [-0.092, 0.092]) box(iron, a, 0.049, 0.265, 0.003, 0.103, 0.003, 0);
        });
    }
  }
  for (const x of [-3.56, -1.64, 0.4, 4.491, 5.435]) at(x, 0, -1.87 + jitter(0.276), jitter(0.6), rack);
  for (let i = 0; i < 3; i++) {
    const x = [-4.027, 0.84, 3.898][i];
    at(x, 0, -3.667 + jitter(0.414), jitter(0.07), () => {
      round(wine, 0, 0.374, 0, 0.681, 0.728);
      round(iron, 0, 1.14, 0, 0.045, 0.856);
      for (let j = 0; j < 3; j++) {
        const r = 0.78 - j * 0.172,
          n = 13 - j * 3,
          y = 0.757 + j * 0.368;
        round(timber, 0, y, 0, r, 0.038, r, 48);
        for (let k = 0; k < n; k++)
          at(0, y + 0.019, 0, (k * 2 * Math.PI) / n + jitter(0.015), () => {
            at(0, 0, r - 0.16, jitter(0.14), () => (i === 0 ? cap(k + j) : i === 1 ? bear(k + j) : gift(k + j)));
          });
      }
    });
  }
  at(-1.135, 0, -5.269, 0, () => {
    box(wine, 0, 0.473, 0, 3.891, 0.926, 0.755);
    box(timber, 0, 0.966, 0, 3.95, 0.06, 0.802);
    till(s, 0.744, 0.996, 0.031);
    panels(s, 'shop', 4, 1, 0, 0.514, 0.379, 2.106, 0.582);
    for (let i = 0; i < 8; i++) at(-1.648 + i * 0.249, 0.996, 0.208, jitter(0.11), () => gift(i));
  });
  // The postcard wall across the open gallery.
  box(0xf6e7cd, 0, 3.094, -6.19, 13.51, 0.892, 2.98);
  f.windowGlass(0, 4.058, -4.734, 13.51, 1.036);
  box(iron, 0, 4.585, -4.734, 13.51, 0.018, 0.032);
  for (let i = -7; i <= 7; i++) box(iron, i * 0.942, 4.062, -4.706, 0.021, 1.044, 0.024);
  for (let j = 0; j < 3; j++)
    for (let i = -18; i <= 18; i++) {
      at(
        i * 0.341 + jitter(0.012),
        2.814 + j * 0.263 + jitter(0.005),
        -4.685,
        0,
        () => {
          box(timber, 0, 0, 0, 0.303, 0.234, 0.026);
          print('city' + Math.floor(rand() * 4), 0, 0, 0.0131, 0.292, 0.223);
        },
        0,
        jitter(0.042),
      );
    }
  for (let i = -4; i <= 4; i++) strip(i * 1.45, 2.548, -5.516, 1.28, 670);
  const photo = 'https://erlebe-deine-hauptstadt.wien/content/uploads/2020/07/20230523_104254-scaled.jpg';
  s.room.boards = {
    price: { photo },
    shop: { photo },
    poster1: { photo },
    poster2: { photo },
  };
  return s.room;
}
