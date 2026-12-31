import { CylinderGeometry, TorusGeometry } from 'three';
import { studio, finish, brass, glass, till, bulb } from '../kit/east.ts';

export function room() {
  const s = studio('world-of-souvenirs', 'World of Souvenirs', 'w185832580', 13.51, 4.76, 7.68, 12.88673, 2.8875);
  const { at, box, oval, round, strip, print, disc, rand, jitter, pose, put } = s;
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
    const step = [0.187, 0.312, 0.267, 0.197][level];
    print(level === 2 ? 'hat' : 'shop', 0, 0.297, 0.397, level === 2 ? 0.722 : 1.151, 0.283);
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
            const height = (j < 3 || j > n - 4) && k === 2 ? 3 : 1;
            for (let l = 0; l < height; l++) at(jitter(0.002), l * 0.106, 0, jitter(0.13), () => cup(i + l));
          } else if (type === 1) {
            if (j % 7 === 3) gift(i);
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
          else bear(j);
        });
        if (k === 0 && j % 4 === 1) print('price' + type, x, y - 0.058, 0.401, 0.113, 0.052);
      }
    }
    if (level === 1 || level === 3) {
      // Open shelf carried on two cables, cleared above the tallest goods.
      const side = level === 1 ? -1 : 1;
      const px = side * (w / 2 - 0.552);
      box(glass, px, 1.847, 0.034, 1.029, 0.012, 0.422);
      for (const end of [-1, 1])
        for (const z of [-0.154, 0.222]) {
          round(iron, px + end * 0.496, 3.302, z, 0.004, 2.916, 0.004, 8);
          round(brass, px + end * 0.496, 1.832, z, 0.013, 0.018);
        }
      for (let j = -2; j <= 2; j++) at(px + j * 0.189, 1.853, 0.049, jitter(0.14), () => gift(j + level + 3));
    }
    strip(0, 2.503, 0.014, w * 0.86, 280 * w);
    box(bulb, 0, 2.534, 0.012, w * 0.88, 0.017, 0.037);
    for (const end of [-1, 1]) round(iron, end * w * 0.411, 3.65, 0.012, 0.003, 2.212, 0.003, 6);
  }
  function shelves(kind: number) {
    box(wine, 0, 0.241, 0.213, 1.945, 0.462, 0.426);
    box(wine, 0, 2.384, 0.031, 1.945, 0.335, 0.062);
    for (const x of [-0.898, 0, 0.898]) box(iron, x, 1.367, 0.017, 0.023, 1.817, 0.034);
    for (let j = 0; j < 6; j++) {
      const y = 0.483 + j * 0.293;
      box(j ? glass : timber, 0, y, 0.219, 1.934, 0.022, 0.43);
      box(iron, 0, y, 0.438, 1.934, 0.014, 0.006);
      for (const x of [-0.887, 0, 0.887]) box(iron, x, y - 0.027, 0.166, 0.017, 0.032, 0.32);
      if (kind === 0 && j === 5) {
        for (let k = -3; k <= 3; k++) at(k * 0.274, y + 0.011, 0.238, jitter(0.08), () => plate(k + 3));
      } else if (kind === 2) {
        for (let k = -3; k <= 3; k++) at(k * 0.268, y + 0.011, 0.196, jitter(0.07), () => cap(3 + k + j));
      } else {
        for (let k = -5; k <= 5; k++) {
          if (rand() < 0.054) continue;
          at(k * 0.172 + jitter(0.003), y + 0.011, 0.302 + jitter(0.023), jitter(0.102), () => {
            if (j === 1 && kind === 0) cup(k + 5);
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
      box(wine, 0, 1.493, 0.015, 0.919, 2.96, 0.03);
      print('city' + (side === 1 ? 1 : 2), 0, 2.137, 0.031, 0.842, 0.665);
      print('shop', 0, 1.572, 0.031, 0.82, 0.224);
    });
  for (let i = 0; i < 6; i++) at((i - 2.5) * 1.97, 0, -7.679, 0, () => shelves(i % 3));
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) at(6.75 * side, 0, -1.973 - i * 1.97, (-side * Math.PI) / 2, () => shelves(i));
  for (const [x, w, k] of [
    [-4.945, 2.842, 1],
    [-2.268, 1.886, 2],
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
  for (const x of [-4.46, -1.86, 0.6, 2.89, 5.18]) at(x, 0, -1.87 + jitter(0.276), jitter(0.6), rack);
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
    print('shop', 0, 0.514, 0.379, 2.106, 0.582);
    for (let i = 0; i < 8; i++) at(-1.648 + i * 0.249, 0.996, 0.208, jitter(0.11), () => gift(i));
  });
  // The postcard wall across the open gallery.
  box(0xf6e7cd, 0, 3.094, -6.19, 13.51, 0.892, 2.98);
  box(glass, 0, 4.058, -4.734, 13.51, 1.036, 0.024);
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
  return s.room;
}
