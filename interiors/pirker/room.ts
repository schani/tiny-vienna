import { ExtrudeGeometry, Shape, TorusGeometry } from 'three';
import { brass, studio, till, bulb, finish } from '../kit/east.ts';
import { veneer, crystal } from '../kit/eastFit.ts';

export function room() {
  const s = studio('pirker', 'Pirker', 'r1541660', 9.4, 4, 8.8, 1.9, 3.9);
  const { box, round, oval, at, print, jitter, rand, strip: stripShelf } = s;
  const iron = 0x302b29,
    oak = veneer(0xe7ae65),
    gold = veneer(0xfad085);
  s.shell(0xf8e6cd, 0x99816c, 0xffefd5, [], []);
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
        lm: 1850,
        color: [1, 0.8, 0.58],
      });
    }
  }
  // Oak boards on the left continue through the opening into the back shop.
  for (let i = 0; i < 26; i++)
    for (let j = 0; j < 4; j++)
      box(
        veneer([0xeac89e, 0xdeb989, 0xe3bf94, 0xd6b382][(i + j * 3) % 4]),
        -4.6 + i * 0.2,
        0.007,
        -1.1 - j * 2.2,
        0.199,
        0.014,
        2.199,
        0.001,
      );
  // Independent tiles with exposed grout. Reserve the dark accent for isolated tiles.
  const previous = new Map<string, number>();
  for (let j = 0; j < 62; j++)
    for (let i = 2; i <= 29; i++) {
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
  // Folded edges of the cellophane catch the lights even against dark stock.
  const fold = finish(0xf9f3e7, 0.19, 0.29);
  function biscuit() {
    s.put(
      'heart',
      () => new ExtrudeGeometry(heart, { depth: 0.019, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 10 }),
      0xc58552,
      s.pose(0, 0, 0),
    );
    for (const p of heart.getSpacedPoints(23)) {
      oval(0xffeddb, p.x * 0.87, p.y * 0.87, 0.023, 0.014, 0.014, 0.007, 6);
      oval(fold, p.x * 1.04, p.y * 1.04, 0.017, 0.008, 0.009, 0.009, 6);
    }
    s.put(
      'heart-film',
      () =>
        new ExtrudeGeometry(heart, {
          depth: 0.036,
          bevelThickness: 0.002,
          bevelSize: 0.015,
          bevelSegments: 1,
          curveSegments: 8,
        }),
      crystal,
      s.pose(0, 0, -0.006),
    );
    for (let i = -2; i <= 2; i++)
      at(i * 0.031, 0.011, 0.033, jitter(0.14), () => oval(fold, 0, 0, 0, 0.005, 0.03 + rand() * 0.035, 0.003, 6), 0, jitter(0.44));
    oval(0xfff6de, 0, 0.006, 0.039, 0.047, 0.026, 0.003, 10);
    for (let k = -1; k <= 1; k++) oval(k ? 0xe94332 : 0xf7db94, k * 0.023, 0.009, 0.043, 0.009, 0.009, 0.004, 6);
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
  // Squat packs of iced rounds, taller stacks and narrow spiced loaves.
  // The neck gathers under the tie and opens again into a crimped fan.
  const crease = { ...finish(0xe5d9bc, 0.22), clear: 0.56 };
  const radii = [0.064, 0.061, 0.051, 0.047];
  function bag(shape: number) {
    const h = [0.079, 0.103, 0.122, 0.137][shape],
      r = radii[shape],
      n = shape + 3,
      tie = reds[Math.floor(rand() * reds.length)];
    for (let j = 0; j < n; j++) {
      const y = (h * (j + 0.5)) / n;
      round([0xd69350, 0xf3d3a4, 0xce924c, 0xb57034][(shape + j) % 4], jitter(0.003), y, 0, r, h / n, r * 0.96, 9);
    }
    round(crystal, 0, h / 2, 0, r + 0.006, h, r + 0.005, 9);
    round(crystal, 0, h + 0.022, 0, r + 0.005, 0.044, 0.012, 9);
    round(tie, 0, h + 0.046, 0, 0.019, 0.01, 0.019, 8);
    // A twisted, uneven cuff of film. Only the creases catch the light.
    at(
      0,
      h + 0.049,
      0,
      jitter(0.7),
      () => {
        round(crystal, 0, 0.019, 0, 0.011, 0.038, 0.029 + rand() * 0.017, 7);
        for (let i = 0; i < 3; i++)
          at(
            jitter(0.011),
            0.017,
            jitter(0.013),
            jitter(0.66),
            () => oval(crease, 0, 0, 0, 0.004, 0.013 + rand() * 0.019, 0.006, 6),
            jitter(0.6),
            jitter(0.72),
          );
      },
      jitter(0.56),
      jitter(0.59),
    );
    for (let i = -2; i <= 2; i++) {
      at(
        i * r * 0.42,
        h * 0.61,
        (r + 0.006) * Math.sqrt(1 - (i * 0.42) ** 2),
        0,
        () => oval(crease, 0, 0, 0, 0.003, h * 0.38, 0.002, 6),
        0,
        jitter(0.12),
      );
    }
    for (const a of [-1, 1]) at(a * 0.024, h + 0.046, 0.018, 0, () => oval(tie, 0, 0, 0, 0.024, 0.009, 0.005, 6), 0, a * 0.33);
    oval(0xfff8e0, 0, h * 0.52, r + 0.006, 0.041, 0.032, 0.005, 10);
    print('gift4', 0, h * 0.52, r + 0.012, 0.057, 0.04);
  }
  function packets(n: number, y: number, z: number, spacing: number, scale = 1) {
    for (let j = 0; j < n; j++)
      at(
        (j - (n - 1) / 2) * spacing + jitter(0.009),
        y,
        z + jitter(0.027),
        jitter(0.62),
        () => bag(Math.floor(rand() * 4)),
        jitter(0.128),
        jitter(0.132),
        scale * (0.884 + rand() * 0.136),
      );
  }
  // On the trays most bundles rest on their sides. The ends of the
  // upper packets sit in the valleys between pairs of lower ones.
  function heap(n: number, y: number, z: number, spacing: number) {
    const upon = Math.floor(rand() * (n - 2));
    for (let j = 0; j < n; j++) {
      const x = (j - (n - 1) / 2) * spacing;
      if (j !== upon && j !== upon + 1 && rand() < 0.21) {
        at(x, y, z + jitter(0.021), jitter(1.32), () => bag(Math.floor(rand() * 4)), jitter(0.18), jitter(0.21), 0.903);
        continue;
      }
      const shape = Math.floor(rand() * 4),
        scale = 0.839 + rand() * 0.137;
      const turn = (rand() < 0.35 ? Math.PI : 0) + jitter(0.44);
      at(x + jitter(0.012), y + radii[shape] * scale, z + jitter(0.023), turn, () =>
        at(0, 0, 0.055, 0, () => bag(shape), -Math.PI / 2 + jitter(0.092), jitter(0.49), scale),
      );
    }
    at((upon + 1 - n / 2) * spacing, y + 0.126, z, Math.PI / 2 + jitter(0.81), () =>
      at(0, 0, 0.054, 0, () => bag(2), -1.55 + jitter(0.245), jitter(0.65), 0.91),
    );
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
      bag(k - 7);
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
      if (j > 0 && rand() < 0.018) continue;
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
  box(0xbec3bf, -0.095, 2, -3.74, 0.397, 4, 0.46, 0.028);
  at(-0.16, 0, -2.99, 0.29, () => {
    const post = finish(0x4d4644, 0.23, 0.68);
    round(post, 0, 0.053, 0, 0.436, 0.092);
    round(post, 0, 1.19, 0, 0.032, 2.28);
    for (let i = 0; i < 4; i++)
      at(0, 0, 0, (i * Math.PI) / 2, () => {
        box(post, -0.39, 1.19, 0.39, 0.027, 2.25, 0.027);
        for (const y of [0.798, 1.049, 1.3, 1.551, 2.22]) box(post, 0, y, 0.39, 0.8, 0.02, 0.02);
        if (i === 0) {
          for (const side of [-1, 1])
            at(0.046 + side * 0.021, 2.106, 0.39, 0, () => box(reds[0], 0, 0, 0, 0.016, 0.229, 0.007), 0, side * 0.181);
          at(0.046, 1.935, 0.402, 0.171, biscuit, 0, 0.106, 0.814);
        }
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 6; k++) {
            const x = (k - 2.5) * 0.117 + jitter(0.009),
              y = 0.798 + 0.251 * j,
              h = 0.102 + rand() * 0.061,
              z = 0.401 + (k % 2) * 0.063,
              ribbon = reds[j === 2 ? 1 : rand() < 0.18 ? 3 : 0];
            for (const side of [-1, 1])
              at(
                x + 0.014 * side,
                y - h / 2,
                (0.39 + z) / 2,
                0,
                () => box(ribbon, 0, 0, 0, 0.014, Math.hypot(h, z - 0.39), 0.006),
                -Math.atan2(z - 0.39, h),
                side * 0.098,
              );
            at(x, y - h - 0.048, z, jitter(0.2), biscuit, 0, jitter(0.188), 0.782);
          }
      });
  });
  // Passing through on the left, a second sales room beyond the thick plaster jamb.
  box(0xf3ebdb, -1.11, 1.96, -5.29, 0.44, 3.92, 0.72);
  box(0xf4ecdb, -2.41, 3.36, -5.29, 2.18, 1.28, 0.71);
  box(0x48372d, -1.11, 1.89, -4.92, 0.397, 1.22, 0.044);
  print('chalk', -1.11, 1.89, -4.895, 0.375, 0.46);
  for (const [x, z, a, n] of [
    [-2.994, -2.26, 0.18, 2],
    [-2.81, -7.95, 0, 2],
    [4.239, -2.005, -1.56, 2],
    [1.46, -8.16, 0, 3],
  ]) {
    at(x, 0, z, a, () => {
      for (let i = 0; i < n; i++)
        at((i - (n - 1) / 2) * 1.65, 0, 0, 0, () => {
          box(0xf5e7d2, 0, 1.34, -0.216, 1.648, 2.66, 0.043);
          // Open black-steel end frames, with the thin rails visible from the aisle.
          for (const side of [-1, 1]) {
            box(iron, side * 0.786, 1.359, 0.232, 0.031, 2.718, 0.029);
            box(iron, side * 0.786, 1.359, -0.176, 0.031, 2.718, 0.029);
          }
          for (let k = 0; k <= 5; k++) {
            const y = 0.383 + 0.431 * k;
            box(gold, 0, y, 0, 1.643, 0.031, 0.478);
            if (k === 5) continue;
            row(10, y + 0.016, 0.114, x < 0 ? (k + i) % 4 : 7 + ((k + 3 * i) % 10), 0.154);
            if (k < 3) row(10, y + 0.016, -0.082, (i + 2 * k + 4) % 17, 0.154);
            if (k % 2 === 0 || z === -2.26) s.strip(0, y + 0.382, 0.18, 1.45, 490);
            if (k % 2 === 1) print('gift' + ((i + k) % 7), -0.282, y, 0.242, 0.083, 0.046);
          }
          for (let k = 0; k < 3; k++) crate([0xb13025, 0xe8b535, 0x58873a, 0x295289][(k + i * 2) % 4], (k - 1) * 0.49, 0.012, 0.022);
          if (x < 0 && i === (z === -2.26 ? 1 : 0)) {
            box(iron, 0.405, 1.67, 0.258, 0.49, 0.561, 0.029);
            print('board', 0.405, 1.67, 0.274, 0.46, 0.5);
          }
        });
    });
  }
  at(1.824, 0, -4.97, -0.35, () => {
    box(0xece1ce, 0, 1.985, -0.428, 4.95, 3.97, 0.145);
    // The pale glazed tile band behind the dispensers catches their warm downlights.
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 17; i++)
        box(finish((i + j) % 4 ? 0xf4e5cf : 0xeddcc5, 0.19), (i - 8) * 0.288, 1.064 + j * 0.171, -0.35, 0.286, 0.169, 0.011, 0.002);
    box(gold, 0, 0.99, 0.061, 4.617, 0.05, 0.746, 0.009);
    for (const x of [-1.4, 0.07, 1.535]) {
      box(iron, x, 2.794, -0.06, 1.41, 0.036, 0.59);
      box(0xffedca, x, 2.77, 0.213, 1.37, 0.012, 0.023);
      stripShelf(x, 2.743, 0.213, 1.37, 642);
    }
    for (let i = 0; i < 6; i++)
      at((i - 2.5) * 0.762, 0, 0.07, 0, () => {
        for (const x of [-0.36, 0.36]) box(gold, x, 0.489, 0, 0.039, 0.92, 0.713);
        for (const y of [0.111, 0.411, 0.687, 0.949]) box(gold, 0, y, 0, 0.752, 0.029, 0.719);
        for (const x of [-0.271, 0.271]) round(iron, x, 0.058, 0.254, 0.05, 0.09);
        for (let k = 0; k < 3; k++) {
          const y = [0.126, 0.426, 0.702][k];
          stripShelf(0, y + 0.193, 0.296, 0.61, 154);
          if ((i + k) % 3 === 0) {
            for (const a of [-1, 1]) at(a * 0.158, y, 0.17, 0, () => basket(0.152));
          } else if (k === 1 && i % 2) {
            row(4, y, 0.209, 4);
          } else packets(5, y, 0.204, 0.129, 0.831);
        }
        // Stepped trays of tied packets above the wheeled drawers. The second
        // and third rows stand high enough for their labels to clear the first.
        for (let tier = 0; tier < 3; tier++) {
          const z = 0.267 - tier * 0.209;
          if (tier) box(oak, 0, 1.015 + 0.028 * tier, z, 0.746, tier * 0.056, 0.205);
          heap(5, 1.015 + tier * 0.056, z, 0.146);
        }
        // Filled pull-outs with a low lip and a metal label holder.
        for (const y of [0.126, 0.426, 0.702]) {
          box(gold, 0, y + 0.024, 0.339, 0.67, 0.048, 0.031);
          box(brass, 0, y + 0.024, 0.359, 0.119, 0.048, 0.008, 0.001);
          print('gift' + i, 0, y + 0.024, 0.3635, 0.066, 0.038);
        }
      });
    for (let k = 0; k < 4; k++)
      at((k - 1.5) * 0.509 - 0.008, 1.402, -0.112, 0, () => {
        const h = [0.49, 0.863, 0.96, 1.03][k];
        round(crystal, 0, 0.668, 0, 0.159, 1.079, 0.159, 28);
        round([0x3d2d1e, 0xb77831, 0xc88c56, 0x5c3817][k], 0, 0.128 + h / 2, 0, 0.142, h, 0.142, 24);
        round(iron, 0, 0.071, 0, 0.035, 0.142, 0.153);
        round(iron, 0, 1.193, 0, 0.17, 0.073, 0.17);
        box(iron, 0, 0.658, -0.215, 0.06, 1.066, 0.262);
        print('spice' + k, 0, 1.193, 0.17, 0.232, 0.057);
        round(brass, 0, 0.139, 0, 0.161, 0.013, 0.161, 28);
        round(iron, 0, -0.007, 0, 0.04, 0.021, 0.04, 16);
        box(brass, 0.045, 0.034, 0.047, 0.092, 0.018, 0.023);
        const kernels = [
          [0x372617, 0x684120],
          [0xd6a05b, 0x955820],
          [0xe6a56c, 0x925022],
          [0x42271c, 0x69482e],
        ][k];
        for (let j = 0; j < 220; j++) {
          const a = jitter(1.51);
          oval(kernels[j % 2], 0.143 * Math.sin(a), 0.143 + rand() * (h - 0.024), 0.143 * Math.cos(a), 0.007, 0.012, 0.006, 6);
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
      for (let i = -1; i <= 1; i++) heap(6, 0.777, i * 0.182, 0.155);
    });
  }
  cart(-1.376, -2.946, 0.23);
  cart(-0.69, -1.707, 0.055);
  // Trough and open linen sack flanking the foot of the heart stand.
  at(1.567, 0.013, -3.279, -0.19, () => {
    for (const x of [-0.49, 0.49]) box(oak, x, 0.237, 0, 0.046, 0.474, 0.459);
    box(oak, 0, 0.456, 0, 1.015, 0.034, 0.427);
    for (const z of [-0.219, 0.219]) box(gold, 0, 0.499, z, 1.026, 0.102, 0.025);
    for (const z of [-0.098, 0.098]) heap(6, 0.473, z, 0.147);
  });
  at(0.877, 0.013, -2.635, 0.19, () => {
    const flax = finish(0xd7ac77, 0.83);
    round(flax, 0, 0.282, 0, 0.26, 0.564, 0.318, 16);
    at(0, 0, 0.474, 0, () => {
      basket(0.193);
      packets(3, 0.123, 0, 0.11, 0.79);
    });
    at(
      0,
      0.621,
      -0.115,
      0,
      () => {
        round(flax, 0, 0, 0, 0.309, 0.323, 0.282, 16);
        oval(0x74492d, 0, 0.162, 0, 0.271, 0.024, 0.271);
        for (let k = -1; k <= 1; k++) packets(k ? 2 : 3, 0.163, k * 0.138, 0.151);
      },
      0.938,
    );
  });
  at(0.316, 0.013, -2.288, 0, () => {
    for (let k = 0; k < 5; k++) at(0, k * 0.112, 0, jitter(0.4), () => basket(0.233));
    round(wick, 0, 0.703, 0, 0.219, 0.229, 0.049);
    for (let j = 0; j < 8; j++) hoop(0.218 - j * 0.021, 0.596 + j * 0.028, 0.014);
  });
  at(-1.94, 0.012, -3.75, 0, () => basket(0.335));
  // A shallow bay behind the opening and a narrow wrap station to the right.
  at(-2.97, 0, -5.81, 0.23, () => {
    box(oak, 0, 0.482, 0, 1.59, 0.958, 0.71);
    for (let k = 0; k < 3; k++) crate(reds[k], (k - 1) * 0.487, 0.433, 0.371);
    for (let k = 0; k < 3; k++) heap(9, 0.962, (k - 1) * 0.2, 0.161);
    for (let k = 0; k < 4; k++) {
      box(gold, 0, 1.48 + k * 0.334, -0.142, 1.571, 0.021, 0.258);
      row(9, 1.491 + k * 0.334, -0.14, 4 + k);
    }
    for (const x of [-0.77, 0.77]) box(iron, x, 1.682, -0.269, 0.033, 1.768, 0.039);
  });
  at(3.315, 0, -3.273, -1.31, () => {
    box(gold, 0, 0.51, 0, 0.971, 1.012, 0.524);
    // Exposed end of the packing bench: fluted front, parcel shelf, and
    // baskets and tied gift packets along the returning wall.
    for (let k = -5; k <= 5; k++) box(veneer(k % 2 ? 0xac7344 : 0xbd8754), k * 0.086, 0.51, 0.265, 0.082, 0.98, 0.012);
    for (const x of [-0.463, 0.463]) for (const z of [-0.233, 0.226]) box(iron, x, 1.765, z, 0.026, 1.5, 0.026);
    for (const y of [1.016, 1.399, 1.827, 2.245]) {
      box(oak, 0, y, 0, 0.944, 0.035, 0.504);
      if (y === 2.245) {
        for (const x of [-0.21, 0.21]) at(x, y + 0.018, 0, 0, () => basket(0.183));
      } else {
        heap(5, y + 0.018, 0.094, 0.154);
        row(5, y + 0.018, -0.118, y > 1.5 ? 6 : 10);
      }
    }
  });
  at(0.451, 0.012, -2.88, 0, () => {
    for (let j = 0; j < 4; j++) at(0, j * 0.114, 0, 0, () => basket(0.205));
  });
  box(oak, -1.58, 0.504, -6.43, 1.117, 0.989, 0.626);
  till(s, -1.58, 1, -6.43);
  // Black rail heads over the aisle wash the fronts of the bottle banks.
  for (const [x, z, dx] of [
    [-1.55, -0.74, -0.71],
    [1.18, -3.56, 0.03],
    [3.72, -3.56, -0.6],
  ]) {
    s.room.lamps.push({ kind: 'disc', at: [x, 2.58, z], to: [dx, -1.26, -1.51], beam: 33, r: 0.057, lm: 3200, color: [1, 0.731, 0.451] });
  }
  // The forward track lights the packet fronts and the open oak bins.
  for (const x of [1.18, 3.72])
    s.room.lamps.push({
      kind: 'daySpot',
      at: [x, 2.603, -2.15],
      to: [x > 2 ? -0.95 : 0.06, -2.15, -2.32],
      beam: 31,
      r: 0.054,
      lm: 3150,
      color: [1, 0.775, 0.486],
    });
  // The sales floor panorama shows narrow downlights on the suspended
  // outer rails. Aim the rear pair at the gingerbread displays.
  for (const x of [-1.55, 1.18]) {
    s.room.lamps.push({
      kind: 'daySpot',
      at: [x, 2.59, -6.38],
      to: [x > 0 ? -0.43 : 0.17, -1.04, -1.89],
      beam: 25,
      r: 0.053,
      lm: 2050,
      color: [1, 0.8, 0.58],
    });
    s.room.lamps.push({
      kind: 'daySpot',
      at: [x, 2.59, -3.56],
      to: [x > 0 ? 0.35 : -0.3, -1.31, -1.66],
      beam: 28,
      r: 0.053,
      lm: 1530,
      color: [1, 0.8, 0.58],
    });
  }
  return s.room;
}
