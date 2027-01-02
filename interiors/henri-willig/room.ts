import { panels } from '../kit/eastPrint.ts';
import { studio, finish, brass, till, type Finish } from '../kit/east.ts';
import { forms } from '../kit/eastForm.ts';
import { fittings, veneer, crystal } from '../kit/eastFit.ts';
export function room() {
  const s = studio('henri-willig', 'Cheese & More by Henri Willig', 'r2480065', 3.944, 3.176, 8.796, 2.881001, 2.8875, 0.04);
  const { at, box, round, oval, print, pose, disc, jitter, rand, strip } = s;
  const { cord, loft, hoop } = forms(s),
    f = fittings(s);
  const white = finish(0xfffaf1, 0.412),
    oak = veneer(0xdbb080),
    steel = finish(0xb8bfc4, 0.195, 0.843),
    black = finish(0x211f20, 0.348),
    wax = [0xf2aa35, 0x607d26, 0x28252b, 0xa72115, 0x23558d, 0xdb8315, 0xe4cc9a, 0xa0471c, 0xf1bc34, 0xf2d365].map((v) => finish(v, 0.294));
  s.shell(white, 0x635140, white, [], []);
  for (let j = 0; j < 19; j++)
    for (let i = 0; i < 8; i++)
      box((i + j) % 3 ? 0x736152 : 0x57483c, (i - 3.5) * 0.493, 0.006, -0.2315 - j * 0.4628, 0.491, 0.012, 0.461, 0.001);
  for (const a of [-1, 1]) {
    box(black, a * 1.705, 1.578, -0.053, 0.533, 3.13, 0.105);
    for (const z of [-0.569, -2.675, -4.917, -7.214]) {
      box(black, a * 0.829, 3.111, z, 1.497, 0.041, 0.047);
      for (let j = 0; j < 3; j++) {
        const x = a * (0.327 + j * 0.495);
        at(
          x,
          3.089,
          z,
          0,
          () => {
            round(black, 0, -0.079, 0, 0.046, 0.159);
            round({ ...white, glow: [1.71, 1.123, 0.49] }, 0, -0.161, 0, 0.04, 0.005);
          },
          0.13,
          a * 0.28,
        );
        s.room.lamps.push({
          kind: 'disc',
          at: [x + a * 0.048, 2.913, z - 0.019],
          to: [a * 0.36, -1, -0.122],
          r: 0.034,
          lm: 336,
          beam: 31,
          color: [1, 0.818, 0.578],
        });
      }
    }
  }
  function cheese(i: number, label = true) {
    const c = wax[i % 10];
    loft(
      c,
      [
        [0, 0.002, 0.002],
        [0.001, 0.087, 0.087],
        [0.007, 0.099, 0.099],
        [0.017, 0.106, 0.106],
        [0.046, 0.109, 0.109],
        [0.071, 0.106, 0.106],
        [0.083, 0.097, 0.097],
        [0.088, 0.084, 0.084],
        [0.089, 0.001, 0.001],
      ],
      36,
    );
    if (label) {
      hoop(c, 0, 0.047, 0, 0.109, 0.0014);
      at(0, 0.0892, 0, 0, () => disc('' + (i % 10), 0, 0, 0, 0.074), -Math.PI / 2);
    }
  }
  function parcel(i: number) {
    box(0x503523, 0, 0.007, 0, 0.183, 0.014, 0.141);
    at(0, 0.084, -0.009, 0, () => cheese(i), 1.245, 0, 0.756);
    for (const a of [-1, 1]) box(oak, a * 0.087, 0.051, 0, 0.009, 0.102, 0.141);
    box(oak, 0, 0.026, 0.063, 0.169, 0.024, 0.014);
    box(oak, 0, 0.067, -0.064, 0.164, 0.119, 0.013);
    box(crystal, 0, 0.103, 0.073, 0.173, 0.148, 0.001, 0);
    for (const a of [-1, 1])
      cord(
        0xd5a14e,
        0.0015,
        [
          [a * 0.077, 0.018, 0.076],
          [a * 0.024, 0.132, 0.076],
          [0, 0.167, 0.051],
          [a * 0.021, 0.187, 0.056],
          [a * 0.041, 0.183, 0.055],
          [a * 0.039, 0.171, 0.055],
          [0, 0.167, 0.051],
        ],
        22,
      );
  }
  function bottle(i: number) {
    const m = i % 2 ? 0x364421 : 0x532716;
    loft(
      finish(m, 0.136),
      [
        [0, 0.036, 0.036],
        [0.163, 0.037, 0.037],
        [0.192, 0.031, 0.031],
        [0.209, 0.013, 0.013],
        [0.276, 0.013, 0.013],
      ],
      20,
    );
    round(i % 3 ? black : brass, 0, 0.271, 0, 0.014, 0.042, 0.014, 16);
    round(white, 0, 0.09, 0, 0.038, 0.096, 0.038, 20);
    disc('' + (i % 10), 0, 0.091, 0.039, 0.029);
  }
  function bag() {
    box(0xe3bd82, 0, 0.121, 0, 0.185, 0.242, 0.095, 0.005);
    for (const a of [-1, 1])
      cord(0x533020, 0.004, [
        [-0.052, 0.219, 0.049 * a],
        [-0.045, 0.285, 0.028 * a],
        [0, 0.307, 0.019 * a],
        [0.045, 0.285, 0.028 * a],
        [0.052, 0.219, 0.049 * a],
      ]);
    print('name', 0, 0.141, 0.048, 0.179, 0.039);
  }
  function giftWall(i: number) {
    const colors = [0xeec532, 0x8eab38, 0x8ebdcf, 0xb41329, 0xf1b729];
    box(white, 0, 1.517, -0.121, 1.219, 1.888, 0.209);
    for (let k = -1; k <= 1; k++) box(finish(colors[(i + k + 6) % 5], 0.327), k * 0.402, 1.494, -0.003, 0.398, 1.838, 0.022);
    box(white, 0, 0.287, 0.047, 1.214, 0.501, 0.447);
    box(oak, 0, 0.554, 0.061, 1.222, 0.035, 0.466);
    for (let j = 0; j < 5; j++) {
      const y = 0.573 + j * 0.37;
      if (j > 0) {
        box(white, 0, y - 0.026, 0.139, 1.201, 0.052, 0.257);
        box(brass, 0, y - 0.017, 0.269, 1.177, 0.006, 0.004);
      }
      if ((j + i) % 5 === 1) for (let k = -4; k <= 4; k++) at(k * 0.124, y, 0.112 + jitter(0.027), jitter(0.188), () => bottle(i + k + 5));
      else
        for (let k = -2; k <= 2; k++)
          at(k * 0.222, y, 0.136 + jitter(0.015), jitter(0.173), () => {
            const n = k + i + j + 3;
            if (j === 0 && k % 2 === 0) bag();
            else if ((i + j) % 3 === 0) for (let t = 0; t < 3; t++) at(jitter(0.003), 0.089 * t, 0, jitter(0.183), () => cheese(n + t));
            else parcel(n);
          });
    }
    box(white, 0, 2.364, 0.124, 1.206, 0.051, 0.232);
    f.tube(0, 2.319, 0.182, 1.14, 298);
    if (i % 2 === 0) {
      box(black, 0, 2.917, -0.055, 0.949, 0.357, 0.054);
      panels(s, 'landscape', 2, 1, 0, 2.917, -0.027, 0.921, 0.334);
    }
    box(white, 0, 2.624, -0.055, 1.135, 0.217, 0.067);
    panels(s, 'head', 3, 1, 0, 2.624, -0.021, 1.013, 0.148);
  }
  for (const a of [-1, 1]) for (let i = 0; i < 5; i++) at(a * 1.727, 0, -1.723 - i * 1.249, (-a * Math.PI) / 2, () => giftWall(i + (a + 1)));
  for (let k = -1; k <= 1; k++) at(k * 1.243, 0, -8.531, 0, () => giftWall(k + 3));
  at(0.375, 0.012, -6.466, 0, () => {
    box(white, 0, 0.438, 0, 1.741, 0.876, 0.779);
    for (let k = -19; k <= 19; k++) box(0xf1e1d1, k * 0.043, 0.454, 0.392, 0.024, 0.785, 0.027);
    box(oak, 0, 0.919, 0, 1.789, 0.086, 0.842);
    till(s, 0.433, 0.962, 0);
    for (let i = 0; i < 3; i++) at(-0.659 + i * 0.219, 0.962, 0.14, jitter(0.164), () => parcel(i + 1));
  });
  // Suspended stacks are characteristic of the display at Kärntner Straße 12.
  for (const a of [-1, 1])
    at(a * 1.354, 0, -0.411, (-a * Math.PI) / 2, () => {
      for (const b of [-1, 1]) round(steel, b * 0.123, 1.483, 0, 0.004, 2.944);
      for (let k = 0; k < 13; k++) {
        const h = 0.443 + k * 0.131;
        round(crystal, 0, h, 0, 0.132, 0.007);
        at(0, h + 0.004, 0, jitter(0.374), () => cheese(k % 3 === 1 ? 5 : 0, false));
      }
    });
  box(black, 0, 2.607, -0.446, 2.828, 0.534, 0.301);
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 12; k++) at((k - 5.5) * 0.231, 2.348 + j * 0.102, -0.171, jitter(0.182), () => cheese((k + j) % 4 ? 0 : 5, false));
  box(white, 0, 2.17, -0.171, 2.827, 0.329, 0.242);
  for (let i = -2; i <= 2; i++) box(steel, i * 0.573, 2.604, -0.054, 0.013, 0.528, 0.021);
  f.windowGlass(0, 2.605, -0.042, 2.782, 0.522);
  // Entrance photograph rectified to a 612-unit strip. The two E's are
  // golden cheese stacks, with the signature below the horizontal rule.
  const pitch = 2.373 / 612;
  print('wordmark-0', -253.5*pitch, 2.234, -0.049, 105*pitch, 50*pitch);
  for (let i = 0; i < 4; i++)
    print('wordmark-' + (i+1), (-51+i*102)*pitch, 2.234, -0.049, 102*pitch, 50*pitch);
  for (const x of [146, 193])
    for (const y of [-16, 0, 16])
      box(0xd3a052, (x-320)*pitch, 2.234+y*pitch, -0.044, 40*pitch, 13*pitch, 0.012, 0.006);
  box(0xc8a35e, 0, 2.126, -0.045, 2.373, 0.012, 0.009);
  print('name', 0, 2.064, -0.049, 0.425, 0.101);
  at(-0.548, 0.012, -0.51, 0, () => {
    box(white, 0, 0.341, 0, 1.267, 0.682, 0.842);
    box(oak, 0, 0.709, 0, 1.299, 0.054, 0.866);
    for (let k = -2; k <= 2; k++) {
      const i = k + 2;
      at(k * 0.24, 0.736, 0.263 + jitter(0.013), jitter(0.143), () => parcel(i));
      at(k * 0.24, 0.736, -0.024, jitter(0.053), () => {
        const h = [3, 2, 1, 3, 2][i];
        for (let j = 0; j < h; j++) at(jitter(0.007), 0.089 * j, 0, jitter(0.143), () => cheese(i + j + 1));
        at(0, h * 0.089 + 0.102, -0.057, 0, () => cheese(i + 2), 1.321);
      });
      at(k * 0.24, 0.736, -0.31, jitter(0.092), () => {
        if (i % 2 === 0) bag();
        else for (const b of [-1, 1]) at(0.046 * b, 0, 0, 0, () => bottle(i + 2));
      });
    }
    for (let j = -14; j <= 14; j++) box(0xf4e5d6, j * 0.042, 0.282, 0.426, 0.022, 0.51, 0.016);
  });
  f.tube(-0.577, 1.936, -0.229, 1.296, 479);
  // A short return links the glass stacks to the gift shelves.
  for (const a of [-1, 1])
    at(a * 1.828, 0, -0.592, (-a * Math.PI) / 2, () => {
      box(white, 0, 1.45, 0, 0.954, 2.873, 0.152);
      box(black, 0, 1.737, 0.088, 0.883, 1.866, 0.022);
      for (let k = 0; k < 5; k++) {
        const y = 0.84 + k * 0.352;
        box(oak, 0, y, 0.173, 0.847, 0.018, 0.214);
        for (let j = -1; j <= 1; j++)
          at(j * 0.267, y + 0.009, 0.177, 0.082 * j, () => {
            if (k % 2 === 1) parcel(j + k);
            else for (let n = 0; n < 3; n++) at(0, n * 0.089, 0, jitter(0.115), () => cheese((j + k + n + 3) % 10));
          });
      }
      f.tube(0, 2.595, 0.256, 0.789, 316);
    });
  // Painted cast-iron column at the glass.
  round(white, 0.16, 1.033, -0.293, 0.076, 1.973, 0.059);
  for (let j = 0; j < 16; j++) at(0.16, 1.146, -0.293, (j * Math.PI) / 8, () => round(white, 0, 0, 0.067, 0.006, 0.968, 0.006, 10));
  for (const y of [0.126, 0.41, 0.47, 1.728, 1.826, 1.946]) hoop(white, 0.16, y, -0.293, 0.079, 0.014);
  for (let i = 0; i < 12; i++) at(0.16, 1.851, -0.293, (i * Math.PI) / 6, () => oval(white, 0, 0, 0.069, 0.018, 0.092, 0.023));
  const photo = 'https://henriwillig.com/site-henriwillig/assets/files/1520/dcf572dc-3911-47ab-bd7a-c4a07a03b742.jpg';
  s.room.boards = {
    head: { photo },
    name: { photo, sharp: true },
    wordmark: { photo, sharp: true },
  };
  return s.room;
}
