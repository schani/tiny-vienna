import { panels } from '../kit/eastPrint.ts';
import { BoxGeometry, CircleGeometry, CylinderGeometry } from 'three';
import { studio, brass, finish, bulb, till } from '../kit/east.ts';
import { fittings, veneer, crystal } from '../kit/eastFit.ts';
import { forms } from '../kit/eastForm.ts';
export function room() {
  const s = studio('cafe-am-dom', 'Café am Dom', 'w110546361', 5.1, 3.38, 8.76, 3.059811, 3.3, 0.02);
  const { at, box, round, oval, print, pose, put, jitter, rand, strip } = s;
  const { hoop, cord, loft } = forms(s),
    f = fittings(s);
  const lacquer = { ...finish(0xc64419, 0.59), ior: 1.19 },
    velvet = finish(0x971f25, 0.722),
    mahogany = veneer(0x612719),
    trim = finish(0xc4823d, 0.29, 0.662);
  const marble = finish(0xedd5af, 0.238),
    white = finish(0xfff2d9, 0.187),
    silver = finish(0xe0d9d2, 0.172, 0.841);
  s.shell(lacquer, 0x704d31, lacquer, [-0.76, 0.76], [-0.72, -2.72, -5.041, -7.502], 245);
  // Alternating terracotta and charcoal diamonds in the hexagonal mosaic.
  // A full bed of grout lies just under the glazed faces. Work in metres so both
  // diagonals have the same slope, independent of the offset hexagon rows.
  box(0x784d32, 0, 0.0057, -4.38, 5.1, 0.0114, 8.759, 0);
  const tiles = [0xb77c50, 0xbd8656, 0xc58a58, 0xcc905c, 0x3c3128, 0x343129, 0x9b472c, 0xac512f];
  const pitch = 0.0204,
    step = pitch * Math.sqrt(0.75);
  for (let j = 0; j < 495; j++)
    for (let i = -124; i < 124; i++) {
      const x = (i + 0.5 * (j % 2)) * pitch,
        z = -0.012 - j * step;
      const a = (x + z + 16.2) % 0.9,
        b = (x - z + 16.2) % 0.9;
      const t = a < 0.058 || b < 0.058 ? 4 : a > 0.844 || b > 0.844 ? 6 : 0;
      const color = t === 4 && (i + 2 * j) % 5 === 0 ? ((i + j) % 3 === 0 ? 0x211d1a : 0x1d524f) : tiles[t + Math.floor(rand() * (t ? 2 : 4))];
      put('tessera', () => new CircleGeometry(0.01138, 6, Math.PI / 6), color, pose(x, 0.012, z, 0, -Math.PI / 2));
    }
  box(mahogany, 0.928, 0.0125, -0.39, 0.986, 0.001, 0.238, 0);
  at(0.928, 0.0131, -0.39, 0, () => panels(s, 'floor', 2, 1, 0, 0, 0, 0.984, 0.236), -Math.PI / 2);
  for (const a of [-1, 1]) {
    box(lacquer, 2.04 * a, 1.558, -0.058, 1.019, 3.092, 0.116);
    box(lacquer, 1.892 * a, 3.241, -4.383, 1.314, 0.272, 8.75);
    box(bulb, 1.231 * a, 3.282, -4.383, 0.008, 0.024, 8.745);
    box(brass, 1.218 * a, 3.148, -4.383, 0.034, 0.042, 8.745);
    for (const z of [-0.963, -2.986, -5.009, -7.032]) at(a * 1.152, 3.252, z, Math.PI / 2, () => strip(0, 0, 0, 1.944, 816));
  }
  box(finish(0xffdb9d, 0.69), 0, 3.376, -4.383, 2.465, 0.008, 8.745);
  f.camera(1.768, -0.917, 3.103);
  f.speaker(-1.511, -2.261, 3.103);
  f.vent(1.922, -4.025, 3.103);
  function globe(x: number, y: number, z: number) {
    oval(bulb, x, y, z, 0.106, 0.106, 0.106, 24);
    const v = pose(x, y, z - 0.117).elements;
    s.room.lamps.push({ kind: 'ball', at: [v[12], v[13], v[14]], lm: 238, r: 0.089, color: [1, 0.669, 0.37] });
  }
  function bench(w: number) {
    box(mahogany, 0, 0.206, 0, w, 0.388, 0.581);
    box(brass, 0, 0.102, 0.297, w, 0.016, 0.017);
    box(velvet, 0, 0.453, 0.099, w, 0.112, 0.477, 0.047);
    box(brass, 0, 0.436, 0.337, w, 0.007, 0.005, 0.002);
    const cover = { ...finish(0xffffff, 0.722), map: 'interiors/cafe-am-dom/brocade.png' };
    put(
      'brocade' + w,
      () => {
        const g = new BoxGeometry(w, 0.627, 0.182),
          uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 4.5, uv.getY(i) * 3);
        return g;
      },
      cover,
      pose(0, 0.828, -0.191, 0, -0.089),
    );
    for (let i = 0; i <= Math.floor(w / 0.247); i++)
      for (let j = 0; j < 2; j++) {
        const x = -w / 2 + 0.064 + i * 0.242 + j * 0.104;
        if (x > w / 2 - 0.026) continue;
        oval(0x641722, x, 0.685 + j * 0.216, -0.084 - j * 0.019, 0.014, 0.014, 0.009);
      }
    box(trim, 0, 1.155, -0.217, w, 0.023, 0.198);
  }
  function chair(tall = false) {
    const h = tall ? 0.758 : 0.453;
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        at(
          a * 0.162,
          0.012,
          b * 0.161,
          0,
          () => {
            round(mahogany, 0, h * 0.5, 0, 0.013, h, 0.022, 12);
            round(trim, 0, 0.021, 0, 0.016, 0.042, 0.016, 12);
          },
          -0.053 * b,
          0.052 * a,
        );
    if (tall) hoop(trim, 0, 0.311, 0, 0.214, 0.013);
    round(mahogany, 0, h, 0, 0.214, 0.062, 0.223);
    round(velvet, 0, h + 0.066, 0, 0.221, 0.07, 0.217);
    hoop(trim, 0, h + 0.099, 0, 0.213, 0.004);
    at(0, h, 0, Math.PI, () => {
      for (const a of [-1, 1]) round(mahogany, 0.16 * a, 0.122, 0.142, 0.016, 0.233);
      const rise = tall ? 0.143 : 0;
      for (const r of [0.223, 0.194])
        loft(
          velvet,
          [
            [0.138, r, r],
            [0.169, r + 0.008, r + 0.008],
            [0.439 + rise, r + 0.021, r + 0.021, 0.026],
            [0.463 + rise, r + 0.013, r + 0.013, 0.026],
          ],
          36,
          0,
          2.32,
        );
      for (const a of [-1, 1])
        cord(velvet, 0.016, [
          [a * 0.191, 0.14, 0.084],
          [a * 0.198, 0.282, 0.096],
          [a * 0.201, 0.457 + rise, 0.116],
        ]);
      for (const y of [0.14, 0.459 + rise])
        cord(
          trim,
          0.014,
          Array.from({ length: 17 }, (_, i) => {
            const a = (i - 8) * 0.145,
              r = y > 0.4 ? 0.222 : 0.208;
            return [Math.sin(a) * r, y, Math.cos(a) * r + (y > 0.4 ? 0.026 : 0)];
          }),
        );
    });
  }
  function coffee() {
    box(silver, 0, 0.006, 0, 0.314, 0.012, 0.193, 0.006);
    box(white, -0.045, 0.013, 0, 0.178, 0.002, 0.166, 0.001);
    round(white, -0.049, 0.019, 0, 0.068, 0.011, 0.076, 48);
    at(-0.049, 0.024, 0, 0, () => {
      loft(
        white,
        [
          [0, 0.029, 0.029],
          [0.012, 0.03, 0.03],
          [0.031, 0.046, 0.046],
          [0.067, 0.052, 0.052],
          [0.069, 0.049, 0.049],
          [0.0695, 0.047, 0.047],
        ],
        56,
      );
      round(0xb1652f, 0, 0.064, 0, 0.048, 0.004, 0.048, 56);
      hoop(trim, 0, 0.061, 0, 0.0515, 0.001);
      at(-0.051, 0.037, 0, 0, () => hoop(white, 0, 0, 0, 0.021, 0.005, true));
      for (const a of [-1, 1]) at(0.008 * a, 0.066, 0, a * 0.57, () => oval(0xffebce, 0, 0, 0, 0.011, 0.002, 0.024, 24));
      cord(0xffebce, 0.0015, [
        [0, 0.067, -0.016],
        [0, 0.067, 0.004],
        [0, 0.067, 0.029],
      ]);
    });
    at(0.097, 0.012, -0.036, 0, () => {
      round(crystal, 0, 0.051, 0, 0.027, 0.102, 0.033, 32);
      hoop(silver, 0, 0.104, 0, 0.032, 0.0014);
      round({ ...crystal, clear: 0.87 }, 0, 0.043, 0, 0.026, 0.068, 0.03);
    });
    at(0.079, 0.017, 0.061, 0.16, () => {
      box(silver, 0, 0, 0, 0.104, 0.003, 0.007, 0.001);
      oval(silver, -0.056, 0.002, 0, 0.019, 0.003, 0.012);
    });
  }
  function cake() {
    round(white, 0, 0.007, 0, 0.084, 0.014, 0.098, 48);
    hoop(brass, 0, 0.015, 0, 0.087, 0.001);
    const chocolate = finish(0x482115, 0.274);
    for (let i = 0; i < 3; i++) {
      box(0x623920, -0.011, 0.025 + i * 0.021, 0, 0.106, 0.018, 0.046, 0.003);
      box(i === 2 ? chocolate : 0xb15c19, -0.011, 0.036 + i * 0.021, 0, 0.107, 0.004, 0.047, 0.001);
    }
    for (const a of [-1, 1]) box(chocolate, -0.011, 0.047, a * 0.025, 0.109, 0.064, 0.004, 0.002);
    oval(chocolate, -0.021, 0.083, 0, 0.016, 0.005, 0.016, 24);
    for (let i = 0; i < 6; i++) oval(white, 0.056, 0.019 + i * 0.009, 0, 0.026 - i * 0.003, 0.008, 0.027 - i * 0.003);
    for (let i = 0; i < 19; i++) oval(0x452017, jitter(0.051), 0.015, 0.039 + jitter(0.007), 0.001 + rand() * 0.001);
  }
  function table(x: number, z: number, hero = false) {
    at(x, 0.012, z, 0, () => {
      round(mahogany, 0, 0.024, 0, 0.204, 0.048, 0.162);
      round(trim, 0, 0.383, 0, 0.051, 0.691, 0.039);
      for (const h of [0.07, 0.124, 0.666]) hoop(brass, 0, h, 0, 0.049, 0.009);
      round(mahogany, 0, 0.715, 0, 0.304, 0.051, 0.342, 56);
      round(brass, 0, 0.752, 0, 0.36, 0.023, 0.361, 72);
      round(marble, 0, 0.7745, 0, 0.361, 0.022, 0.361, 72);
      at(-0.116, 0.786, 0.067, jitter(0.35), coffee);
      if (hero) {
        at(-0.203, 0.786, -0.15, 0, () => {
          loft(
            finish(0x2e5539, 0.163),
            [
              [0, 0.034, 0.034],
              [0.073, 0.037, 0.037],
              [0.118, 0.019, 0.019],
              [0.134, 0.019, 0.019],
            ],
            32,
          );
          hoop(brass, 0, 0.13, 0, 0.019, 0.002);
          for (let k = 0; k < 5; k++) {
            const x = Math.sin(k * 2.4) * 0.051,
              z = Math.cos(k * 2.4) * 0.043,
              y = 0.237 + rand() * 0.084;
            cord(
              0x3b5a28,
              0.0018,
              [
                [0, 0.109, 0],
                [x * 0.3, 0.167, z * 0.3],
                [x, y, z],
              ],
              12,
            );
            for (let i = 0; i < 10; i++)
              at(x, y, z, i * 0.628, () => oval(k % 2 ? 0xc63424 : 0xffcc6a, 0, 0, 0.012, 0.009, 0.005, 0.017), -0.27);
            oval(0xba6a1e, x, y + 0.004, z, 0.009);
          }
        });
        at(0.182, 0.787, 0.206, -0.26, () => {
          box(silver, 0, 0.002, 0, 0.118, 0.003, 0.008, 0.001);
          for (let i = -1; i <= 1; i++) box(silver, -0.075, 0.003, i * 0.005, 0.036, 0.002, 0.002, 0.0004);
        });
      }
      if (hero || rand() > 0.47) at(0.165, 0.785, 0.081, jitter(0.446), cake);
      at(0.065, 0.785, -0.181, jitter(0.309), () => {
        box(trim, 0, 0.009, 0, 0.216, 0.018, 0.09);
        box(mahogany, 0, 0.158, 0, 0.198, 0.281, 0.013);
        print('list', 0, 0.158, 0.0067, 0.193, 0.268);
      });
    });
  }
  at(-1.558, 0.012, -0.746, Math.PI / 2, () => bench(1.229));
  table(-0.739, -0.468, true);
  at(-0.513, 0, -1.149, 0.116, () => chair());
  for (const a of [-1, 1])
    at(a * 2.234, 0, -3.663, (-a * Math.PI) / 2, () => {
      bench(4.477);
      box(0x691e16, 0, 1.533, -0.298, 4.373, 0.714, 0.023);
      for (let i = -54; i <= 54; i++) oval(i % 3 ? 0xc58a70 : 0xefd0b8, i * 0.0397, 1.523, -0.248, 0.029, 0.351, 0.042, 10);
      for (const y of [1.189, 1.882]) box(brass, 0, y, -0.205, 4.381, 0.023, 0.124);
      strip(0, 1.822, -0.164, 4.194, 332);
      for (let i = -2; i <= 2; i++) {
        box(brass, i * 0.894, 2.283, -0.258, 0.134, 0.134, 0.112);
        globe(i * 0.894, 2.283, -0.114);
      }
    });
  for (let j = 0; j < 3; j++)
    for (const a of [-1, 1]) {
      const z = -2.19 - j * 1.434;
      table(a * 1.543, z);
      at(a * 0.881, 0, z + jitter(0.094), (a * Math.PI) / 2 + jitter(0.215), () => chair());
    }
  // Bar with a brass foot rail and faceted green table lamps.
  // Curved return at the left end of the bar.
  at(-1.487, 0.012, -6.596, 0, () => {
    put('return', () => new CylinderGeometry(0.36, 0.36, 1.002, 56, 1, false, -Math.PI, Math.PI), mahogany, pose(0, 0.501, 0));
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 15;
      at(-0.374 * Math.sin(a), 0.482, 0.374 * Math.cos(a), -a, () => box(veneer(0xb6623a), 0, 0, 0, 0.071, 0.891, 0.026));
    }
    for (const y of [0.141, 0.862, 0.983]) hoop(brass, 0, y, 0, 0.397, 0.016);
    put('top', () => new CylinderGeometry(0.472, 0.472, 0.071, 72, 1, false, -Math.PI, Math.PI), marble, pose(0, 1.045, -0.003));
    cord(
      trim,
      0.013,
      Array.from({ length: 29 }, (_, i) => [-0.471 * Math.sin((i * Math.PI) / 28), 1.02, 0.471 * Math.cos((i * Math.PI) / 28)]),
      42,
    );
  });
  box(mahogany, 0.344, 0.519, -6.596, 3.662, 1.01, 0.76);
  for (let k = -19; k <= 19; k++) box(veneer(k % 2 ? 0x97482a : 0xb6623a), 0.34 + k * 0.093, 0.488, -6.198, 0.087, 0.908, 0.036);
  for (const y of [0.153, 0.874, 0.995]) box(brass, 0.34, y, -6.156, 3.675, 0.032, 0.054);
  box(marble, 0.384, 1.057, -6.599, 3.742, 0.071, 0.944, 0.032);
  box(trim, 0.34, 1.035, -6.115, 3.78, 0.031, 0.028);
  cord(trim, 0.026, [
    [-1.453, 0.226, -6.175],
    [-1.371, 0.226, -5.991],
    [-0.25, 0.226, -5.978],
    [1.998, 0.226, -5.991],
    [2.178, 0.226, -6.175],
  ]);
  for (let i = 0; i < 4; i++) at(-0.866 + i * 0.787, 0, -5.652 + jitter(0.047), Math.PI + jitter(0.18), () => chair(true));
  function lamp() {
    round(brass, 0, 0.024, 0, 0.11, 0.046);
    loft(
      finish(0x285331, 0.218),
      [
        [0.044, 0.091, 0.091],
        [0.197, 0.09, 0.09],
        [0.238, 0.078, 0.078],
        [0.264, 0.043, 0.043],
      ],
      20,
    );
    for (const y of [0.064, 0.228]) hoop(brass, 0, y, 0, y < 0.1 ? 0.091 : 0.082, 0.005);
    round(brass, 0, 0.318, 0, 0.01, 0.127);
    loft(
      { ...bulb, glow: [2.7, 1.84, 0.91] },
      [
        [0.353, 0.205, 0.205, 0, 0.024],
        [0.574, 0.104, 0.104, 0, 0.03],
      ],
      180,
      60,
    );
    hoop(brass, 0, 0.353, 0, 0.206, 0.004);
    hoop(brass, 0, 0.574, 0, 0.104, 0.004);
    const v = pose(0, 0.326, 0).elements;
    s.room.lamps.push({ kind: 'ball', at: [v[12], v[13], v[14]], lm: 112, r: 0.054, color: [1, 0.674, 0.333] });
  }
  for (const x of [-1.185, 1.792]) at(x, 1.093, -6.419, 0, lamp);
  till(s, 0.938, 1.093, -6.496);
  box(trim, -0.311, 1.245, -6.331, 0.449, 0.298, 0.031);
  print('menu', -0.311, 1.245, -6.315, 0.438, 0.277);
  box(mahogany, 0, 0.502, -8.414, 5.084, 0.98, 0.667);
  box(marble, 0, 1.025, -8.381, 5.08, 0.063, 0.728);
  for (let k = -3; k <= 3; k++) {
    box(finish(0xb2a599, 0.088, 0.934), k * 0.706, 1.993, -8.715, 0.687, 1.832, 0.047);
    box(brass, k * 0.706 - 0.347, 2.002, -8.611, 0.022, 1.827, 0.246);
  }
  for (let j = 0; j < 3; j++) {
    const y = 1.526 + j * 0.476;
    box(trim, 0, y, -8.461, 4.936, 0.034, 0.458);
    strip(0, y + 0.078, -8.279, 4.795, 1140);
    f.tube(0, y - 0.037, -8.263, 4.859, 744);
    for (let k = -21; k <= 21; k++) {
      if (rand() < 0.086) continue;
      const h = 0.157 + rand() * 0.089;
      at(k * 0.113 + jitter(0.008), y + 0.017, -8.432 + jitter(0.06), jitter(0.325), () => {
        const b = finish([0x364331, 0x833828, 0xca6320, 0x39302c, 0x64552d][Math.floor(rand() * 5)], 0.164);
        loft(
          b,
          [
            [0, 0.043, 0.043],
            [h, 0.041, 0.041],
            [h + 0.037, 0.017, 0.017],
            [h + 0.102, 0.016, 0.016],
          ],
          16,
        );
        round(brass, 0, h + 0.107, 0, 0.017, 0.022);
        round(rand() > 0.5 ? white : velvet, 0, h * 0.486, 0, 0.044, 0.096, 0.043, 16);
        box(brass, 0, h * 0.48, 0.044, 0.044, 0.012, 0.002, 0.001);
      });
    }
  }
  for (let j = -5; j <= 5; j++) globe(j * 0.441, 2.943, -7.993);
  for (const z of [-8.115, -8.075]) box(brass, 0, 1.481, z, 4.411, 0.012, 0.019);
  for (const x of [-2.16, 0, 2.16]) box(brass, x, 1.519, -8.176, 0.016, 0.014, 0.241);
  for (let k = -18; k <= 18; k++) {
    const x = k * 0.119;
    round(crystal, x, 1.441, -8.095, 0.003, 0.101);
    round(crystal, x, 1.498, -8.095, 0.036, 0.006);
    oval(crystal, x, 1.346, -8.095, 0.042, 0.059, 0.042);
  }
  box(silver, -0.862, 1.231, -8.336, 1.034, 0.349, 0.456, 0.046);
  for (let k = -3; k <= 3; k++) round(white, -0.865 + k * 0.118, 1.444, -8.353, 0.034, 0.077, 0.048);
  // Light power comes from the analytic lamps. The 12-sample tracer also
  // sees the opal glass in glossy bounces. Keep its radiance warm and low.
  for (const t of s.room.things) if (t.surface.glow) t.surface = { ...t.surface, glow: [1.36, 0.704, 0.246] };
  for (const a of [-1, 1])
    for (const z of [-1.19, -3.383, -5.568, -7.714]) at(1.381 * a, 2.994, z, Math.PI / 2, () => strip(0, 0, 0, 2.07, 632));
  for (const lamp of s.room.lamps) if (lamp.kind !== 'disc') lamp.color = [1, 0.566, 0.247];
  return s.room;
}
