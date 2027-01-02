import { CylinderGeometry } from 'three';
import { studio, finish, brass, bulb, till } from '../kit/east.ts';
import { forms } from '../kit/eastForm.ts';
import { fittings, veneer, crystal } from '../kit/eastFit.ts';
export function room() {
  const s = studio('vomfass', 'vomFASS', 'w185832578', 4.12, 3.17, 7.814, 2.832629, 2.8875, 0.04);
  const { at, box, round, oval, print, put, pose, rand, jitter } = s;
  const { loft, hoop, cord } = forms(s),
    f = fittings(s);
  const iron = finish(0x202022, 0.275, 0.51),
    teal = finish(0x005e67, 0.368),
    steel = finish(0xc1bdb3, 0.227, 0.786);
  const honey = veneer(0xe6af6a),
    oak = veneer(0xa56c3d),
    birch = veneer(0xffd889);
  const foil = [brass, iron, teal, steel, finish(0xa41022, 0.256, 0.534)];
  const liquor = [0x37131b, 0x991329, 0xd8a128, 0x302a12, 0xb78726, 0xda5822, 0xffde8f, 0x904015, 0x481e10, 0xd6a95b].map((c) =>
    finish(c, 0.121, 0.158),
  );
  s.shell(0xffeaca, 0x603416, 0xffebcc, [-1.47, -0.143, 1.413], [-1.455, -3.503, -5.639, -7.146], 227);
  f.camera(0.763, -0.914);
  f.speaker(-1.477, -4.44);
  f.vent(0.587, -4.842);
  for (let k = 0; k < 43; k++)
    for (let j = 0; j < 4; j++)
      box(
        veneer([0xab7246, 0xd89754, 0xb07945][Math.floor(rand() * 3)]),
        (j - 1.5) * 1.03,
        0.006,
        -0.091 - k * 0.1817,
        1.027,
        0.012,
        0.18,
        0.001,
      );
  box(0x941e26, 0.287, 0.016, -3.023, 1.212, 0.008, 4.026);
  for (const a of [-1, 1]) box(iron, a * 1.738, 1.59, -0.0631, 0.642, 3.152, 0.126);
  function tap() {
    at(0, 0, 0.028, 0, () => round(steel, 0, 0, 0, 0.017, 0.062, 0.016, 16), Math.PI / 2);
    round(brass, 0, 0, 0.059, 0.011, 0.066, 0.014, 16);
    round(iron, 0, -0.032, 0.059, 0.007, 0.004, 0.007, 12);
    at(0, 0.036, 0.059, 0, () => box(iron, 0, 0, 0, 0.046, 0.009, 0.013), 0, jitter(0.404));
  }
  function price(i: number) {
    box(0xffe9ca, 0, 0, 0, 0.098, 0.047, 0.002, 0.001);
    print('tag' + (i % 10), 0, 0, 0.0011, 0.097, 0.046);
  }
  function bottle(i: number, short = false) {
    const h = short ? 0.113 : 0.174,
      b = i % 10,
      m = foil[i % 5];
    loft(
      liquor[b],
      [
        [0, 0.029, 0.029],
        [0.005, 0.035, 0.035],
        [h - 0.031, 0.037, 0.037],
        [h, 0.036, 0.036],
        [h + 0.022, 0.029, 0.029],
        [h + 0.037, 0.013, 0.013],
        [h + 0.092, 0.013, 0.013],
      ],
      28,
    );
    round(m, 0, h + 0.087, 0, 0.014, 0.046, 0.014, 24);
    for (const y of [h + 0.068, h + 0.101]) hoop(brass, 0, y, 0, 0.014, 0.0013, false, 20);
    round(0xf7edce, 0, h * 0.519, 0, 0.0377, 0.081, 0.0377, 28);
    // The paper wraps around the cylinder. Each printed panel follows the same arc.
    put(
      'bottle label',
      () => new CylinderGeometry(0.038, 0.038, 0.08, 24, 1, true, -0.8435, 1.687),
      { ...finish(0xffffff, 0.447), map: 'interiors/vomfass/' + b + '.png' },
      pose(0, h * 0.519, 0),
    );
  }
  function jug(i: number) {
    const b = i % 10;
    loft(
      liquor[b],
      [
        [0, 0.088, 0.088],
        [0.019, 0.121, 0.121],
        [0.118, 0.126, 0.126],
        [0.206, 0.106, 0.106],
        [0.244, 0.046, 0.046],
        [0.247, 0.003, 0.003],
      ],
      48,
    );
    loft(
      crystal,
      [
        [0.244, 0.0465, 0.0465],
        [0.263, 0.033, 0.033],
        [0.324, 0.033, 0.033],
      ],
      48,
    );
    hoop(steel, 0, 0.011, 0, 0.113, 0.006);
    hoop(steel, 0, 0.317, 0, 0.035, 0.005);
    round(0xc79c68, 0, 0.335, 0, 0.029, 0.031, 0.034);
    cord(steel, 0.006, [
      [0.025, 0.297, 0],
      [0.057, 0.287, 0],
      [0.069, 0.248, 0],
      [0.048, 0.234, 0],
    ]);
    at(0, 0.054, 0.122, 0, tap);
    // A clear neck above the contents and a paper band following the shoulder.
    hoop(crystal, 0, 0.255, 0, 0.04, 0.004);
    hoop(crystal, 0, 0.303, 0, 0.034, 0.002);
    put(
      'broad label',
      () => new CylinderGeometry(0.113, 0.129, 0.084, 22, 1, true, -0.364, 0.728),
      { ...finish(0xffffff, 0.48), map: 'interiors/vomfass/' + b + '.png' },
      pose(0, 0.145, 0),
    );
    for (const a of [-1, 1])
      cord(
        steel,
        0.0016,
        [
          [a * 0.028, 0.314, -0.006],
          [a * 0.041, 0.346, 0.012],
          [a * 0.026, 0.354, 0.037],
          [a * 0.018, 0.302, 0.033],
        ],
        12,
      );
  }
  function cask(i: number, vertical = false) {
    const r = 0.223;
    at(
      0,
      0,
      0,
      0,
      () => {
        for (let j = 0; j < 24; j++)
          at(0, 0, 0, (j * Math.PI) / 12, () =>
            loft(
              [oak, birch, honey, honey][(j + i) % 4],
              [
                [-0.294, r, r],
                [-0.229, 0.244, 0.244],
                [-0.022, 0.267, 0.267],
                [0.178, 0.259, 0.259],
                [0.292, r, r],
              ],
              4,
              0,
              0.258,
            ),
          );
        for (const [y, rad] of [
          [-0.266, 0.239],
          [-0.193, 0.258],
          [0.168, 0.266],
          [0.256, 0.241],
        ])
          round(steel, 0, y, 0, rad, 0.032, rad, 36);
        for (const a of [-1, 1]) round(honey, 0, a * 0.289, 0, 0.222, 0.013, 0.222, 48);
        if (!vertical) {
          at(
            0,
            0.297,
            0,
            0,
            () => {
              print('sign', 0, 0.059, 0, 0.272, 0.085);
              at(0, -0.119, 0, 0, tap);
            },
            -Math.PI / 2,
          );
        }
      },
      vertical ? 0 : Math.PI / 2,
    );
  }
  function hamper(i: number) {
    box(oak, 0, 0.008, 0, 0.302, 0.016, 0.204);
    for (const a of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        box(k % 2 ? oak : honey, 0, 0.032 + k * 0.034, a * 0.099, 0.302, 0.028, 0.009);
        box(honey, a * 0.146, 0.032 + k * 0.034, 0, 0.01, 0.028, 0.189);
      }
      for (const b of [-1, 1]) box(oak, a * 0.131, 0.067, b * 0.085, 0.016, 0.105, 0.016);
    }
    if (i === 4 || i === 1) {
      // Cellophane drawn up with a narrow ribbon above the middle bottle.
      at(0, 0, -0.016, 0, () => {
        loft(
          { ...crystal, clear: 0.948 },
          [
            [0.104, 0.056, 0.056, 0, 0.037],
            [0.259, 0.055, 0.056, 0, 0.112],
            [0.318, 0.018, 0.018, 0, 0.154],
            [0.381, 0.057, 0.059, 0, 0.264],
          ],
          84,
          17,
        );
        hoop(brass, 0, 0.32, 0, 0.022, 0.005);
        for (const a of [-1, 1])
          cord(0x9c1532, 0.003, [
            [0, 0.321, 0.023],
            [a * 0.046, 0.344, 0.024],
            [a * 0.055, 0.323, 0.019],
            [a * 0.012, 0.321, 0.024],
            [a * 0.046, 0.263, 0.05],
          ]);
      });
    }
    for (let j = -1; j <= 1; j++) at(0.082 * j, 0.016, -0.016, jitter(0.29), () => bottle(i + j + 1, j !== 0), 0, j * 0.061);
    for (let k = 0; k < 40; k++) {
      const x = jitter(0.116),
        z = 0.052 + jitter(0.017),
        y = 0.096 + rand() * 0.022;
      cord(
        k % 2 ? 0xffdd88 : 0xf5b654,
        0.0019,
        [
          [x - 0.011, y - 0.012, z],
          [x + 0.01, y + 0.004, z + 0.012],
          [x + 0.018, y + 0.012, z - 0.009],
        ],
        7,
        4,
      );
    }
    for (const a of [-1, 1]) at(a * 0.024, 0.101, 0.113, 0, () => hoop(0xb62019, 0, 0, 0, 0.023, 0.005, true), 0, 0.272 * a);
    box(0xc12122, 0, 0.063, 0.106, 0.016, 0.117, 0.005);
    oval(brass, 0, 0.101, 0.119, 0.009);
  }
  // The low window has a single unobstructed door on its right.
  box(teal, -0.537, 2.534, -0.632, 0.485, 0.153, 0.032);
  print('sign', -0.537, 2.534, -0.615, 0.47, 0.139);
  for (const a of [-1, 1]) round(steel, -0.537 + a * 0.192, 2.891, -0.632, 0.002, 0.558);
  for (const a of [-1, 1])
    at(a * 1.966, 0, -0.644, (-a * Math.PI) / 2, () => {
      box(iron, 0, 1.492, 0, 0.922, 2.95, 0.091);
      box(teal, 0, 1.537, 0.053, 0.458, 1.316, 0.023);
      print('sign', 0, 2.076, 0.065, 0.452, 0.142);
      for (let k = 0; k < 3; k++) print('' + (k + (a > 0 ? 5 : 0)), 0, 1.757 - k * 0.339, 0.065, 0.215, 0.266);
    });
  box(iron, -0.534, 0.268, -0.511, 1.286, 0.512, 1.019);
  box(honey, -0.534, 0.537, -0.511, 1.286, 0.026, 1.019);
  at(-0.835, 0.846, -0.603, 0.112, () => cask(0, true));
  at(-0.827, 1.142, -0.602, 0.132, () => hamper(3));
  at(-0.965, 0.55, -0.174, -0.21, () => hamper(4));
  at(-0.485, 0.55, -0.169, 0.151, () => hamper(1));
  for (let i = 0; i < 3; i++) {
    at(-0.237 + i * 0.117, 0.55, -0.139 + jitter(0.031), jitter(0.28), () => bottle(i + 4, i === 2));
    at(-0.237 + i * 0.117, 0.576, -0.051, jitter(0.097), () => price(i + 4), -0.213);
  }
  at(-0.215, 0.55, -0.337, -0.066, () => {
    for (const a of [-1, 1]) box(oak, a * 0.189, 0.127, 0, 0.017, 0.254, 0.152);
    box(birch, 0, 0.263, 0, 0.406, 0.018, 0.156);
    for (let i = 0; i < 4; i++) at((i - 1.5) * 0.096, 0.272, 0, jitter(0.186), () => bottle(6 + i, true), 0, 0, 0.796);
  });
  for (const x of [-0.978, -0.474]) {
    box(birch, x, 0.585, -0.023, 0.108, 0.071, 0.012);
    at(x, 0.588, -0.016, 0, () => price(x < -0.7 ? 1 : 2));
  }
  for (let j = 0; j < 3; j++) {
    const y = 1.072 + j * 0.432;
    box(iron, -0.237, y, -0.69, 0.687, 0.022, 0.464);
    for (let i = 0; i < 2; i++) {
      const b = [3, 6, 2, 5, 1, 0][2 * j + i];
      at(-0.392 + i * 0.307, y + 0.011, -0.694, jitter(0.071), () => jug(b));
      at(-0.392 + i * 0.307, y, -0.454, jitter(0.034), () => price(b));
    }
    f.tube(-0.233, y + 0.367, -0.495, 0.631, 98);
  }
  for (const x of [-0.559, 0.081]) box(iron, x, 1.512, -0.935, 0.024, 1.924, 0.026);
  box(iron, -0.238, 0.793, -0.921, 0.661, 0.46, 0.015);
  for (let j = 0; j < 3; j++) for (const x of [-0.559, 0.081]) box(iron, x, 1.038 + j * 0.432, -0.694, 0.017, 0.044, 0.481);
  for (const x of [-1.048, -0.717]) round(steel, x, 2.624, -0.305, 0.0014, 1.084);
  box(teal, -0.882, 1.862, -0.306, 0.464, 0.458, 0.023);
  print('grill', -0.882, 1.862, -0.294, 0.455, 0.451);
  for (const z of [-1.922, -4.441, -6.863]) {
    box(iron, 0, 3.104, z, 3.969, 0.034, 0.044);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.543;
      at(
        x,
        3.079,
        z,
        jitter(0.681),
        () => {
          round(iron, 0, -0.061, 0, 0.048, 0.129);
          round(bulb, 0, -0.128, 0, 0.039, 0.004);
        },
        jitter(0.413),
        jitter(0.487),
      );
    }
  }
  for (const x of [-1.106, 0.044]) round(iron, x, 2.993, -0.454, 0.009, 0.34);
  box(iron, -0.534, 2.807, -0.454, 1.283, 0.031, 0.037);
  for (let j = 0; j < 4; j++) {
    const x = -1.04 + j * 0.333;
    round(iron, x, 2.697, -0.454, 0.042, 0.189);
    round(bulb, x, 2.601, -0.454, 0.036, 0.005);
    s.room.lamps.push({ kind: 'disc', at: [x, 2.581, -0.454], to: [0, -1, -0.143], beam: 23, r: 0.034, lm: 121, color: [1, 0.783, 0.544] });
  }
  // Three banks of casks on the left and glazed vinegar jars opposite.
  for (let k = 0; k < 3; k++)
    at(-1.686, 0, -1.849 - 1.238 * k, Math.PI / 2, () => {
      for (const a of [-1, 1]) for (const b of [-1, 1]) box(oak, a * 0.593, 1.244, b * 0.325, 0.033, 2.464, 0.04);
      for (let j = 0; j < 4; j++) {
        const y = 0.123 + j * 0.589;
        box(oak, 0, y, 0, 1.23, 0.042, 0.711);
        for (const a of [-1, 1]) at(0.302 * a, y + 0.288, 0, 0, () => cask(k + j + (a + 1) / 2));
      }
      f.tube(0, 2.547, 0.297, 1.18, 273);
    });
  for (let k = 0; k < 3; k++)
    at(1.737, 0, -1.835 - 1.482 * k, -Math.PI / 2, () => {
      for (const a of [-1, 1]) for (const b of [-1, 1]) box(iron, a * 0.716, 1.184, b * 0.264, 0.031, 2.344, 0.034);
      for (let j = 0; j < 4; j++) {
        const y = 0.153 + j * 0.568;
        box(honey, 0, y, 0, 1.474, 0.044, 0.573);
        for (let i = 0; i < 4; i++)
          at((i - 1.5) * 0.357, y + 0.022, 0.009, jitter(0.031), () => {
            const m = finish([0xc95616, 0xdf6911, 0xaf4122, 0xad8b58][j], 0.154);
            loft(
              m,
              [
                [0, 0.121, 0.121],
                [0.044, 0.144, 0.144],
                [0.31, 0.153, 0.153],
                [0.364, 0.148, 0.148],
                [0.398, 0.099, 0.099],
                [0.428, 0.091, 0.091],
              ],
              36,
            );
            round(m, 0, 0.434, 0, 0.104, 0.018, 0.102);
            oval(m, 0, 0.458, 0, 0.039, 0.024, 0.039);
            at(0, 0.084, 0.148, 0, tap);
            put(
              'pot label',
              () => new CylinderGeometry(0.154, 0.15, 0.153, 20, 1, true, -0.405, 0.81),
              { ...finish(0xffffff, 0.48), map: 'interiors/vomfass/' + ((i + j + k) % 10) + '.png' },
              pose(0, 0.223, 0),
            );
            const tie = 0xe5c188;
            hoop(tie, 0, 0.411, 0, 0.101, 0.002);
            cord(
              tie,
              0.0018,
              [
                [0.027, 0.411, 0.098],
                [0.034, 0.389, 0.151],
                [0.055, 0.372, 0.166],
              ],
              10,
            );
            at(0.071, 0.352, 0.165, 0.127, () => price(i + j));
          });
      }
      f.tube(0, 2.407, 0.195, 1.392, 282);
    });
  box(oak, 0.273, 0.495, -5.737, 2.297, 0.966, 0.733);
  box(honey, 0.248, 1.002, -5.737, 2.351, 0.048, 0.807);
  for (let i = -12; i <= 12; i++) box(veneer(i % 2 ? 0x9e5e2f : 0xad6a31), 0.273 + i * 0.091, 0.516, -5.363, 0.08, 0.886, 0.014);
  box(teal, 0.273, 0.529, -5.356, 1.156, 0.426, 0.031);
  print('sign', 0.273, 0.529, -5.338, 1.139, 0.364);
  till(s, 0.887, 1.026, -5.689);
  for (let j = 0; j < 3; j++) at(-0.614 + j * 0.379, 1.026, -5.598, jitter(0.154), () => hamper(j + 1));
  for (let j = 0; j < 6; j++) {
    const y = 0.187 + j * 0.384;
    box(honey, 0, y, -7.557, 3.978, 0.047, 0.482);
    for (let k = 0; k < 33; k++)
      if (rand() > 0.116)
        at(
          (k - 16) * 0.117 + jitter(0.011),
          y + 0.024,
          -7.439 + jitter(0.079),
          jitter(0.298),
          () => bottle(k + j, rand() < 0.367),
          0,
          0,
          0.867 + 0.17 * rand(),
        );
    f.tube(0, y + 0.324, -7.334, 3.821, 333);
  }
  box(teal, 0, 2.661, -7.728, 1.391, 0.446, 0.051);
  print('sign', 0, 2.662, -7.7, 1.371, 0.419);
  // Brandstätte photograph: black track heads above the casks, with
  // the rear row aimed down the three banks of bottles behind the till.
  for (const i of [-2, 0, 2]) {
    const x = i * 0.543;
    s.room.lamps.push({ kind: 'daySpot', at: [x, 2.913, -6.863], to: [i * 0.065, -1.21, -0.91],
      beam: 31, r: 0.039, lm: 1720, color: [1, 0.738, 0.485] });
  }
  return s.room;
}
