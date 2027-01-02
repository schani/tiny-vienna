import { ExtrudeGeometry, Shape, TorusGeometry } from 'three';
import { brass, studio, till, bulb, finish } from '../kit/east.ts';
import { veneer, crystal } from '../kit/eastFit.ts';

export function room() {
  const s = studio('pirker', 'Pirker', 'r1541660', 9.4, 4, 8.8, 1.9, 3.9);
  const { box, round, oval, at, print, jitter, rand } = s;
  const iron = 0x302b29,
    oak = veneer(0xb88149),
    gold = veneer(0xd8a057);
  s.shell(0xf8eee1, 0x938571, 0xede9df, [], []);
  // Tracks below the suspended section of the ceiling. Each head carries a lamp.
  for (const x of [-3.75, -1.55, 1.18, 3.72]) {
    box(iron, x, 2.91, -4.28, 0.036, 0.043, 8.28);
    for (let j = 0; j < 6; j++) {
      const z = -0.74 - 1.41 * j;
      round(iron, x, 3.46, z, 0.008, 1.08);
      box(iron, x, 2.864, z, 0.064, 0.078, 0.085);
      const a = jitter(0.53);
      at(
        x,
        2.82,
        z,
        0,
        () => {
          round(iron, 0, -0.084, 0, 0.064, 0.177, 0.049);
          round(brass, 0, -0.169, 0, 0.065, 0.009);
          round(bulb, 0, -0.176, 0, 0.053, 0.005);
        },
        0,
        a,
      );
      s.room.lamps.push({
        kind: 'disc',
        at: [x + 0.19 * Math.sin(a), 2.82 - 0.19 * Math.cos(a), z],
        to: [Math.sin(a), -Math.cos(a), 0],
        beam: 49,
        r: 0.053,
        lm: 1090,
        color: [1, 0.8, 0.58],
      });
    }
  }
  // Independent tiles with exposed grout. Reserve the dark accent for isolated tiles.
  const previous = new Map<string, number>();
  for (let j = 0; j < 62; j++)
    for (let i = -29; i <= 29; i++) {
      const neighbour = [
        previous.get([i - 1, j].join()),
        previous.get([i, j - 1].join()),
        previous.get([i + (j % 2 ? 1 : -1), j - 1].join()),
      ];
      const choices = [0, 1, 1, 2, 2, 3].filter((t) => !neighbour.includes(t));
      const tone = choices[Math.floor(rand() * choices.length)];
      previous.set([i, j].join(), tone);
      round(
        [0x51413b, 0xe0c7a8, 0xf5e5cf, 0xbf9168][tone],
        (i + (j % 2) * 0.5) * 0.16166,
        0.006,
        -0.092 - j * 0.14,
        0.0915,
        0.012,
        0.0915,
        6,
      );
    }
  const heart = new Shape();
  heart.moveTo(0, -0.1);
  heart.bezierCurveTo(-0.19, 0.047, -0.062, 0.127, 0, 0.058);
  heart.bezierCurveTo(0.062, 0.127, 0.19, 0.047, 0, -0.1);
  function biscuit() {
    s.put(
      'heart',
      () => new ExtrudeGeometry(heart, { depth: 0.019, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 10 }),
      0x98481f,
      s.pose(0, 0, 0),
    );
    for (const p of heart.getSpacedPoints(33)) {
      oval(0xffeddb, p.x * 0.87, p.y * 0.87, 0.022, 0.008, 0.008, 0.006, 6);
      oval(finish(0xe3ded6, 0.22, 0.54), p.x * 1.04, p.y * 1.04, 0.017, 0.008, 0.009, 0.009, 6);
    }
    for (let k = -1; k <= 1; k++) oval(k ? 0xe94332 : 0xf7db94, k * 0.023, 0.009, 0.023, 0.012, 0.009, 0.004, 8);
  }
  const reds = [0xaa3022, 0x18568d, 0xb62427, 0xe1bc57];
  const wick = veneer(0x996334);
  function hoop(r: number, y: number, t = 0.009) {
    s.put('hoop' + [r, t], () => new TorusGeometry(r, t, 5, 26), wick, s.pose(0, y, 0, 0, Math.PI / 2));
  }
  function basket(r: number) {
    round(wick, 0, r * 0.305, 0, r * 0.78, r * 0.61, r, 24);
    for (let j = 0; j < 6; j++) hoop(r * (0.8 + j * 0.04), r * (0.08 + j * 0.105), r * 0.034);
    for (let k = 0; k < 19; k++)
      at(0, 0, 0, (k * Math.PI * 2) / 19, () =>
        at(0, r * 0.31, r * 0.9, 0, () => round(0xcf9257, 0, 0, 0, r * 0.017, r * 0.645, r * 0.016, 6), 0.33),
      );
    for (let j = 0; j < 7; j++)
      at(0, r * 0.62, 0, j * 0.898, () => oval(j % 2 ? 0xbf7636 : 0x874325, 0, 0.009, r * 0.53, r * 0.205, r * 0.144, r * 0.3, 8));
  }
  function goods(k: number) {
    const amber = [0x432415, 0x652710, 0x743f18, 0x311c11, 0xe09635, 0xb97021],
      cream = 0xffe9c7;
    if (k < 4) {
      const h = [0.167, 0.201, 0.148, 0.227][k],
        r = [0.042, 0.038, 0.056, 0.046][k];
      const oil = finish(amber[k], 0.13);
      const fill = h * (0.78 + 0.22 * rand());
      round(oil, 0, fill / 2, 0, r, fill, r, 14);
      round(finish(0x6a4b31, 0.108), 0, (fill + h) / 2, 0, r, h - fill, r, 14);
      round(brass, 0, 0.006, 0, r + 0.002, 0.012, r + 0.002, 14);
      round(oil, 0, h + 0.022, 0, r, 0.044, 0.019, 14);
      round(oil, 0, h + 0.067, 0, 0.018, 0.049, 0.018, 10);
      round(k % 2 ? brass : iron, 0, h + 0.101, 0, 0.022, 0.027, 0.022, 12);
      print(k === 0 ? 'met' : 'gift' + (k === 1 ? 2 : k === 2 ? 3 : 5), 0, h * 0.53, r + 0.0005, 0.052, 0.068);
    } else if (k < 7) {
      const h = [0.091, 0.13, 0.176][k - 4];
      round(finish(amber[k - 1], 0.18), 0, h / 2, 0, 0.055, h, 0.055, 16);
      round(k === 5 ? iron : brass, 0, h + 0.011, 0, 0.058, 0.022, 0.058, 16);
      print('gift' + (k === 6 ? 6 : k - 4), 0, h * 0.52, 0.0554, 0.074, 0.06);
    } else if (k < 10) {
      const h = 0.116 + (k - 7) * 0.04;
      for (let n = 0; n < 4; n++) round(n % 2 ? 0xc7823c : 0x975426, 0, (h * (n + 0.5)) / 4, 0, 0.061, h / 4, 0.061, 10);
      round(crystal, 0, h * 0.5, 0, 0.068, h, 0.066, 10);
      round(0xf0cf9b, 0, h + 0.023, 0, 0.067, 0.046, 0.016, 10);
      round(reds[k % 4], 0, h + 0.05, 0, 0.027, 0.011);
      for (const a of [-1, 1]) oval(reds[k % 4], a * 0.03, h + 0.052, 0.016, 0.022, 0.011, 0.009, 8);
      round(crystal, 0, h + 0.081, 0, 0.012, 0.05, 0.064, 8);
      print('gift4', 0, h * 0.51, 0.069, 0.074, 0.06);
    } else if (k === 10) {
      round(0x822f21, 0, 0.066, 0, 0.065, 0.132, 0.065, 20);
      for (const y of [0.007, 0.129]) round(brass, 0, y, 0, 0.067, 0.012, 0.067, 20);
      print('gift4', 0, 0.063, 0.0653, 0.074, 0.06);
    } else if (k === 11) {
      for (let n = 0; n < 4; n++) round(n % 2 ? 0x6d3924 : 0xdb994c, 0, 0.014 + n * 0.027, 0, 0.065, 0.027, 0.064, 14);
    } else if (k === 12) basket(0.073);
    else {
      const c = [0x953321, 0xde9f40, 0x743a26, 0xe6c893][k % 4];
      for (let j = 0; j < 1 + (k % 3); j++) {
        box(c, 0, 0.046 + j * 0.092, 0, 0.143, 0.092, 0.123);
        box(brass, 0, 0.084 + j * 0.092, 0, 0.145, 0.005, 0.125, 0.001);
        print('label', 0, 0.045 + j * 0.092, 0.062, 0.108, 0.07);
      }
    }
  }
  function row(n: number, y: number, z: number, start: number, span = 0.161) {
    let item = start;
    for (let j = 0; j < n; j++) {
      if (rand() < 0.06) continue;
      if (j && rand() < 0.26) item = (item + 1) % 17;
      at((j - (n - 1) * 0.5) * span + jitter(0.003), y, z + jitter(0.018), jitter(0.17), () => goods(item));
    }
  }
  function crate(color: number, x: number, y: number, z: number) {
    box(color, x, y + 0.107, z, 0.414, 0.214, 0.37, 0.009);
    box(iron, x, y + 0.216, z, 0.424, 0.032, 0.382);
    box(0x544237, x, y + 0.166, z + 0.19, 0.125, 0.019, 0.013);
  }
  // The centre post and four faces of the rotating heart stand.
  box(0xe2dfd3, 0, 2, -3.65, 0.49, 4, 0.46, 0.028);
  at(-0.115, 0, -2.99, 0.19, () => {
    const post = finish(0x4d4644, 0.23, 0.68);
    round(post, 0, 0.053, 0, 0.436, 0.092);
    round(post, 0, 1.19, 0, 0.032, 2.28);
    for (let i = 0; i < 4; i++)
      at(0, 0, 0, (i * Math.PI) / 2, () => {
        box(post, -0.39, 1.19, 0.39, 0.022, 2.25, 0.023);
        for (const y of [0.81, 1.12, 1.43, 1.75, 2.22]) box(post, 0, y, 0.39, 0.8, 0.02, 0.02);
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 4; k++) {
            const x = (k - 1.5) * 0.183,
              y = 0.81 + 0.313 * j,
              h = 0.079 + rand() * 0.049;
            for (const side of [-1, 1]) box(reds[(j + k) % 3], x + 0.012 * side, y - h / 2, 0.407, 0.01, h, 0.007);
            at(x, y - h - 0.052, 0.409, jitter(0.17), biscuit, 0, jitter(0.065), 0.79);
          }
      });
  });
  // Passing through on the left, a second sales room beyond the thick plaster jamb.
  box(0xf3ebdb, -1.11, 1.96, -5.29, 0.44, 3.92, 0.72);
  box(0xf4ecdb, -2.41, 3.36, -5.29, 2.18, 1.28, 0.71);
  box(0x48372d, -1.11, 1.89, -4.92, 0.397, 1.22, 0.044);
  print('chalk', -1.11, 1.89, -4.895, 0.375, 0.46);
  for (const [x, z, a, n] of [
    [-3.42, -2.16, 0.24, 2],
    [-2.81, -7.95, 0, 2],
    [4.239, -2.005, -1.56, 2],
    [1.46, -8.16, 0, 3],
  ]) {
    at(x, 0, z, a, () => {
      for (let i = 0; i < n; i++)
        at((i - (n - 1) / 2) * 1.65, 0, 0, 0, () => {
          box(0xf5e7d2, 0, 1.34, -0.216, 1.648, 2.66, 0.043);
          for (const u of [-0.793, 0.793]) box(iron, u, 1.373, 0, 0.042, 2.732, 0.468);
          for (let k = 0; k <= 5; k++) {
            const y = 0.383 + 0.431 * k;
            box(gold, 0, y, 0, 1.643, 0.031, 0.478);
            if (k === 5) continue;
            row(10, y + 0.016, 0.114, x < 0 ? (k + i) % 4 : 7 + ((k + 3 * i) % 10), 0.154);
            if (k < 3) row(10, y + 0.016, -0.082, (i + 2 * k + 4) % 17, 0.154);
            if (k === 2 || k === 0) s.strip(0, y + 0.365, 0.18, 1.45, 154);
          }
          for (let k = 0; k < 3; k++) crate([0xb13025, 0xe8b535, 0x58873a, 0x295289][(k + i * 2) % 4], (k - 1) * 0.49, 0.012, 0.022);
          if (x < 0 && i === (z === -2.16 ? 1 : 0)) {
            box(iron, 0.405, 1.67, 0.258, 0.49, 0.561, 0.029);
            print('board', 0.405, 1.67, 0.274, 0.46, 0.5);
          }
        });
    });
  }
  at(1.98, 0, -4.97, -0.35, () => {
    box(0xf1ebe0, 0, 1.985, -0.428, 4.95, 3.97, 0.145);
    for (let i = 0; i < 6; i++)
      at((i - 2.5) * 0.762, 0, 0.07, 0, () => {
        for (const x of [-0.36, 0.36]) box(oak, x, 0.489, 0, 0.039, 0.92, 0.713);
        for (const y of [0.111, 0.411, 0.687, 0.949]) box(gold, 0, y, 0, 0.752, 0.029, 0.719);
        for (const x of [-0.271, 0.271]) round(iron, x, 0.058, 0.254, 0.05, 0.09);
        for (let k = 0; k < 3; k++) {
          const y = 0.126 + k * 0.28;
          if (k === 2) {
            box(oak, 0, y + 0.095, 0.289, 0.67, 0.197, 0.101);
            box(brass, 0, y + 0.124, 0.355, 0.14, 0.028, 0.039);
          } else if ((i + k) % 3 === 0) {
            for (const a of [-1, 1]) at(a * 0.156, y, 0.17, 0, () => basket(0.149));
          } else row(4, y, 0.18, 4 + k);
        }
        row(4, 0.964, 0.213, 7 + (i % 3));
        row(4, 0.964, 0.017, 13 + (i % 4));
      });
    for (let k = 0; k < 4; k++)
      at((k - 1.5) * 0.509, 1.383, -0.081, 0, () => {
        const h = [0.49, 0.863, 0.96, 1.03][k];
        round(crystal, 0, 0.668, 0, 0.159, 1.079, 0.159, 28);
        round([0x3d2d1e, 0xb77831, 0xc88c56, 0x5c3817][k], 0, 0.128 + h / 2, 0, 0.142, h, 0.142, 24);
        round(iron, 0, 0.071, 0, 0.035, 0.142, 0.153);
        round(iron, 0, 1.193, 0, 0.17, 0.073, 0.17);
        box(iron, 0, 0.658, -0.215, 0.06, 1.066, 0.262);
        print('spice' + k, 0, 1.193, 0.17, 0.232, 0.057);
        for (let j = 0; j < 45; j++) {
          const a = jitter(1.13);
          oval(j % 2 ? 0xbc864c : 0x674526, 0.142 * Math.sin(a), 0.131 + rand() * h, 0.142 * Math.cos(a), 0.008, 0.015, 0.008, 6);
        }
      });
    box(iron, -1.78, 1.889, -0.329, 0.62, 0.891, 0.062);
    print('chalk', -1.78, 1.889, -0.295, 0.46, 0.5);
  });
  function cart(x: number, z: number, a: number) {
    at(x, 0, z, a, () => {
      for (const u of [-0.461, 0.461])
        for (const v of [-0.279, 0.279]) {
          box(iron, u, 0.408, v, 0.036, 0.747, 0.037);
          round(iron, u, 0.044, v, 0.05, 0.077);
        }
      for (const y of [0.143, 0.755]) {
        box(oak, 0, y, 0, 1.026, 0.044, 0.642);
        for (const u of [-0.49, 0.49]) box(gold, u, y + 0.042, 0, 0.028, 0.053, 0.631);
      }
      for (const u of [-0.245, 0.245]) at(u, 0.168, 0, 0, () => basket(0.215));
      for (let i = -1; i <= 1; i++) {
        if (i === 0 && z < -2) {
          for (const k of [-1, 1]) at(k * 0.156, 0.777, 0, 0, () => basket(0.123));
        } else row(6, 0.777, i * 0.214, i === 1 ? 11 : 7 + Math.floor(rand() * 3), 0.153);
      }
    });
  }
  cart(-1.376, -2.946, 0.23);
  cart(1.398, -3.09, -0.174);
  cart(-0.63, -1.178, 0.055);
  at(0.58, 0.012, -2.355, 0, () => basket(0.337));
  at(0.951, 0.012, -1.824, 0, () => basket(0.29));
  at(0.276, 0.012, -1.866, 0, () => basket(0.222));
  at(-1.94, 0.012, -3.75, 0, () => basket(0.335));
  // A shallow bay behind the opening and a narrow wrap station to the right.
  at(-2.97, 0, -5.81, 0.23, () => {
    box(oak, 0, 0.482, 0, 1.59, 0.958, 0.71);
    for (let k = 0; k < 3; k++) crate(reds[k], (k - 1) * 0.487, 0.433, 0.371);
    for (let k = 0; k < 3; k++) row(9, 0.962, (k - 1) * 0.2, 7 + k);
    for (let k = 0; k < 4; k++) {
      box(gold, 0, 1.48 + k * 0.334, -0.142, 1.571, 0.021, 0.258);
      row(9, 1.491 + k * 0.334, -0.14, 4 + k);
    }
    for (const x of [-0.77, 0.77]) box(iron, x, 1.682, -0.269, 0.033, 1.768, 0.039);
  });
  at(3.56, 0, -3.414, -1.31, () => {
    box(gold, 0, 0.51, 0, 0.971, 1.012, 0.524);
    row(5, 1.016, 0.081, 14);
    row(5, 1.016, -0.134, 10);
  });
  at(0.451, 0.012, -2.88, 0, () => {
    for (let j = 0; j < 4; j++) at(0, j * 0.114, 0, 0, () => basket(0.205));
  });
  box(oak, -1.58, 0.504, -6.43, 1.117, 0.989, 0.626);
  till(s, -1.58, 1, -6.43);
  // The sales floor panorama shows narrow downlights on the suspended
  // outer rails. Aim the rear pair at the gingerbread displays.
  for (const x of [-1.55, 1.18]) {
    s.room.lamps.push({ kind: 'daySpot', at: [x, 2.59, -6.38], to: [x > 0 ? -0.43 : 0.17, -1.04, -1.89],
      beam: 25, r: 0.053, lm: 2050, color: [1, 0.8, 0.58] });
    s.room.lamps.push({ kind: 'daySpot', at: [x, 2.59, -3.56], to: [x > 0 ? 0.35 : -0.3, -1.31, -1.66],
      beam: 28, r: 0.053, lm: 1430, color: [1, 0.8, 0.58] });
  }
  return s.room;
}
