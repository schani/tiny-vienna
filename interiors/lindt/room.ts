import { CylinderGeometry } from 'three';
import { studio, brass, glass, finish, till, bulb } from '../kit/east.ts';

export function room() {
  const s = studio('lindt', 'Lindt', 'w93793263', 5.2, 3.32, 6.72, 4.6802, 2.8875);
  const { at, box, oval, round, strip, print, jitter, rand } = s;
  const timber = finish(0x46281e, 0.29),
    cream = 0xfff1d7,
    rouge = finish(0xab091b, 0.25);
  const colors = [0xbd0e21, 0x153484, 0xf5ac21, 0x522d24, 0x79a34c, 0x3bbabf, 0xe69889, 0x78317a];
  const foil = colors.map((c) => finish(c, 0.21, 0.49));
  s.shell(cream, 0xc1b49b, 0xfff7e9, [-1.86, -0.41, 1.51], [-0.73, -2.03, -3.5, -5, -6], 780);
  for (let i = -3; i <= 3; i++)
    for (let j = 0; j < 9; j++) box(rand() > 0.5 ? 0xeadccb : 0xe8d9c6, i * 0.742, 0.004, -0.374 - j * 0.746, 0.74, 0.008, 0.744, 0.001);
  // Folded foil either side of a sphere. A short waist followed by a flared fan.
  function truffle(i: number) {
    oval(foil[i], 0, 0, 0, 0.016, 0.016, 0.016, 8);
    for (const side of [-1, 1])
      at(
        side * 0.013,
        0,
        0,
        0,
        () => {
          round(brass, 0, 0.002, 0, 0.005, 0.004, 0.004, 6);
          round(foil[i], 0, 0.009, 0, 0.004, 0.01, 0.014, 7);
        },
        0,
        (-side * Math.PI) / 2,
      );
  }
  function carton(i: number, bar = false) {
    const w = bar ? 0.106 : 0.154,
      h = bar ? 0.215 : 0.204,
      d = bar ? 0.017 : 0.058;
    box(bar ? cream : colors[i], 0, h / 2, 0, w, h, d, 0.003);
    print(bar ? 'bar' + (i % 4) : String(i), 0, h / 2, d / 2 + 0.0001, w - 0.004, h - 0.004);
    if (!bar) box(brass, 0, h - 0.006, 0, w + 0.001, 0.003, d + 0.001, 0.001);
  }
  function cabinet(group: number) {
    box(timber, 0, 1.362, 0.025, 1.456, 2.708, 0.05);
    box(timber, 0, 0.292, 0.195, 1.456, 0.568, 0.29);
    box(rouge, 0, 0.281, 0.346, 1.314, 0.357, 0.012);
    print('red', 0, 0.281, 0.3521, 0.806, 0.308);
    box(timber, 0, 2.45, 0.186, 1.456, 0.532, 0.272);
    print('header', 0, 2.45, 0.323, 1.177, 0.457);
    for (const a of [-1, 1]) {
      box(timber, a * 0.711, 1.38, 0.198, 0.034, 1.608, 0.296);
      box(brass, a * 0.711, 1.38, 0.348, 0.006, 1.608, 0.004);
    }
    for (let i = 0; i <= 5; i++) {
      const y = 0.598 + 0.312 * i;
      box(timber, 0, y, 0.218, 1.388, 0.044, 0.336);
      box(brass, 0, y - 0.01, 0.388, 1.38, 0.006, 0.004);
      if (i) {
        box(bulb, 0, y - 0.025, 0.344, 1.33, 0.006, 0.014);
        strip(0, y - 0.039, 0.36, 1.29, 77);
      }
      if (i === 5) break;
      const bar = group % 3 === 1 || i === 2;
      const n = bar ? 11 : 8;
      for (let j = 0; j < n; j++) {
        const x = ((j - (n - 1) / 2) * 1.36) / n;
        const id = (i + group + Math.floor(j / 3)) % 8;
        for (let k = 0; k < 3; k++) {
          if (!k && rand() < 0.074) continue;
          at(x + jitter(0.002), y + 0.022, 0.318 - k * 0.079 + jitter(0.004), jitter(0.04), () => carton(id, bar));
        }
        if (j % 4 === 1) print('price', x, y, 0.391, 0.078, 0.038);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    if (i !== 1) at((i - 1) * 1.47, 0, -6.71, 0, () => cabinet(2 + i));
    for (const side of [-1, 1]) at(side * 2.59, 0, -1.84 - i * 1.47, (-side * Math.PI) / 2, () => cabinet(i + (side > 0 ? 4 : 0)));
  }
  // Clear recess of coloured foil behind the till.
  box(timber, 0, 1.36, -6.661, 1.472, 2.704, 0.114);
  box(timber, 0, 0.435, -6.431, 1.472, 0.854, 0.346);
  box(timber, 0, 2.56, -6.431, 1.472, 0.304, 0.346);
  strip(0, 2.359, -6.196, 1.332, 390);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.224;
    for (let j = 0; j < 39; j++)
      for (let k = 0; k < 5; k++) {
        const a = x + (k - 2) * 0.043 + jitter(0.001);
        oval(foil[i], a, 0.887 + j * 0.039 + jitter(0.001), -6.405 - jitter(0.003), 0.019, 0.018, 0.018, 8);
      }
    box(glass, x, 1.631, -6.38, 0.22, 1.538, 0.004);
    box(brass, x + 0.111, 1.631, -6.42, 0.002, 1.538, 0.084);
  }
  function base(w: number, d: number, h: number) {
    box(timber, 0, 0.061, 0, w - 0.074, 0.106, d - 0.074);
    box(timber, 0, h / 2 + 0.038, 0, w, h - 0.152, d, 0.022);
    box(brass, 0, h - 0.032, 0, w + 0.006, 0.012, d + 0.006);
    box(cream, 0, h - 0.013, 0, w + 0.012, 0.026, d + 0.012, 0.01);
    box(brass, 0, 0.141, d / 2 + 0.0015, w - 0.044, 0.009, 0.003, 0.001);
  }
  // Pick and mix. Each cell has its own stock level.
  function bins(n: number, rows: number) {
    const w = 0.232 * n,
      d = 0.388;
    base(w, d, 0.78);
    print('red', 0, 0.468, d / 2 + 0.001, Math.min(w - 0.04, 0.79), 0.306);
    for (let i = 0; i <= n; i++) box(glass, (i - n / 2) * 0.232, 0.909, 0, 0.004, 0.258, d);
    for (const z of [-0.192, 0.192]) box(glass, 0, 0.907, z, w - 0.004, 0.254, 0.004);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.232;
      const shade = [0, 2, 1, 3, 6, 4, 7, 5, 0][i % 9];
      const layers = rows + Math.floor(rand() * 2);
      for (let j = 0; j < layers; j++)
        for (let a = -1; a <= 1; a++)
          for (let b = 0; b < 9; b++) {
            if (j === layers - 1 && (b < 4 || rand() < 0.28)) continue;
            at(
              x + a * 0.068 + jitter(0.004),
              0.797 + 0.034 * j + jitter(0.001),
              0.164 - b * 0.041 + jitter(0.002),
              jitter(0.44),
              () => truffle(shade),
              jitter(0.16),
              jitter(0.12),
            );
          }
      at(
        x,
        0.997,
        0.202,
        0,
        () => {
          box(timber, 0, 0, 0, 0.142, 0.065, 0.009);
          print('flavour' + shade, 0, 0, 0.0047, 0.139, 0.061);
        },
        -0.17,
      );
      if (i === 1 || i === n - 2) {
        round(brass, x, 1.188, -0.172, 0.004, 0.313);
        at(x, 1.379, -0.171, 0, () => round(rouge, 0, 0, 0, 0.115, 0.009, 0.115, 48), Math.PI / 2);
        s.disc('pick', x, 1.379, -0.1663, 0.114);
      }
    }
  }
  at(1.209, 0, -0.32, 0, () => bins(9, 5));
  at(-1.725, 0, -0.444, 0, () => {
    base(1.125, 0.717, 0.613);
    print('cream', 0, 0.346, 0.36, 0.8, 0.315);
    for (let k = 0; k < 4; k++) {
      const y = 0.613 + 0.125 * k,
        z = 0.249 - 0.158 * k;
      if (k) box(rouge, 0, y - 0.0625 * k, z, 1.085, 0.125 * k, 0.154);
      for (let j = 0; j < 6; j++) at((j - 2.5) * 0.176, y, z + jitter(0.016), jitter(0.13), () => carton((k + Math.floor(j / 3)) % 4));
    }
  });
  at(0.85, 0, -2.41, -Math.PI / 2, () => {
    bins(8, 5);
    for (const side of [-1, 1]) {
      const x = side * 0.928;
      for (const [r, h, y, f] of [
        [0.193, 0.764, 0.397, timber],
        [0.194, 0.021, 0.7895, rouge],
      ] as const) {
        s.put('end' + r, () => new CylinderGeometry(r, r, h, 32, 1, false, 0, Math.PI), f, s.pose(x, y, 0, side === 1 ? 0 : Math.PI));
      }
      for (let k = -1; k <= 1; k++) at(x + 0.082 * side, 0.8, k * 0.113, (side * Math.PI) / 2, () => carton(2 + k, true));
    }
  });
  at(-0.63, 0, -4.94, 0, () => {
    base(2.54, 0.768, 0.953);
    till(s, -0.746, 0.953, 0.034);
    print('header', 0, 0.54, 0.385, 1.145, 0.457);
    for (let j = 0; j < 8; j++) at(-0.294 + j * 0.19, 0.953, 0.233, jitter(0.06), () => carton(j));
  });
  for (const side of [-1, 1])
    at(side * 2.593, 0, -0.523, (-side * Math.PI) / 2, () => {
      box(timber, 0, 1.388, 0, 1.013, 2.76, 0.012);
      for (const x of [-0.456, 0.456]) box(brass, x, 1.388, 0.011, 0.007, 2.633, 0.008);
      print('header', 0, 2.206, 0.008, 0.85, 0.347);
      for (let i = 0; i < 4; i++) {
        const y = 0.536 + i * 0.341;
        box(timber, 0, y, 0.101, 0.882, 0.036, 0.19);
        strip(0, y - 0.04, 0.181, 0.81, 82);
        for (let j = -2; j <= 2; j++) at(j * 0.169, y + 0.018, 0.104, jitter(0.051), () => carton((i + 4 + (j > 0 ? 1 : 0)) % 8, i === 2));
      }
    });
  // Suspended cascade of gold drops.
  for (const x of [1.18, -1.73]) {
    round(brass, x, 3.292, -0.41, 0.34, 0.056);
    for (let i = 0; i < 83; i++) {
      const r = 0.314 * Math.sqrt(i / 83),
        a = i * 2.39996,
        px = x + Math.cos(a) * r,
        pz = -0.41 + Math.sin(a) * r;
      const y = 2.335 - Math.sqrt(0.324 ** 2 - r * r) + jitter(0.046);
      round(brass, px, (3.264 + y) / 2, pz, 0.0011, 3.264 - y, 0.0011, 5);
      oval(i % 9 === 0 ? bulb : brass, px, y, pz, 0.023, 0.037, 0.023);
      round(brass, px, y + 0.057, pz, 0.018, 0.058, 0.004, 12);
      if (i % 2 === 0) {
        const top = 2.348 + Math.sqrt(0.324 ** 2 - r * r);
        oval(brass, px, top, pz, 0.021, 0.047, 0.021);
      }
    }
    s.room.lamps.push({ kind: 'ball', at: [x, 2.46, -0.41], r: 0.093, color: [1, 0.68, 0.32], lm: 314 });
  }
  return s.room;
}
