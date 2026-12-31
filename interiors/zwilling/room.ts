import { ExtrudeGeometry, Shape, TorusGeometry } from 'three';
import { studio, finish, glass, bulb, till, type Finish } from '../kit/east.ts';

export function room() {
  const s = studio('zwilling', 'Zwilling', 'w93793263', 5.8, 3.47, 7.4, 5.62455, 3.3, 0.02);
  const { at, box, round, oval, print, strip, rand, jitter, put, pose } = s;
  const black = finish(0x201f20, 0.32),
    steel = finish(0xd2d4d6, 0.224, 0.79),
    edge = finish(0xf6f6f3, 0.13, 0.89);
  const walnut = 0x6d4430,
    oak = 0xb88757,
    ash = 0x3b3633,
    ivory = 0xf5ead8;
  const enamel = [0xb50a19, 0xd1371a, 0x252728, 0x305763, 0x265f50, 0x8a1b3b].map((c) => finish(c, 0.21, 0.22));
  s.shell(0xeae3d8, 0x92897e, 0xf2ece3, [], []);
  for (let x = -3; x <= 3; x++)
    for (let j = 0; j < 10; j++) box(rand() > 0.45 ? 0xdad6ce : 0xd6d2cb, x * 0.824, 0.004, -0.37 - j * 0.74, 0.821, 0.008, 0.737, 0.001);
  for (const side of [-1, 1]) {
    box(black, 1.56 * side, 3.446, -3.7, 0.051, 0.048, 7.36);
    for (let k = 0; k < 10; k++) {
      const x = side * 1.56,
        z = -0.36 - 0.731 * k,
        rot = side * (k % 3 ? 0.42 : -0.38);
      round(black, x, 3.372, z, 0.022, 0.1);
      at(
        x,
        3.237,
        z,
        0,
        () => {
          round(black, 0, 0, 0, 0.064, 0.179);
          round(bulb, 0, -0.092, 0, 0.052, 0.005);
        },
        0,
        rot,
      );
      s.room.lamps.push({
        kind: 'disc',
        r: 0.05,
        beam: 38,
        lm: 1020,
        at: [x + Math.sin(rot) * 0.112, 3.237 - Math.cos(rot) * 0.112, z],
        to: [Math.sin(rot), -Math.cos(rot), 0],
        color: [1, 0.89, 0.76],
      });
    }
  }
  // Three blade profiles with a honed lower edge. Handles are paired scales around a steel tang.
  function knife(i: number) {
    const length = [0.207, 0.164, 0.185, 0.122][i],
      height = [0.052, 0.033, 0.049, 0.026][i];
    const tip = i === 2 ? 0.68 : 0.05;
    const outline = new Shape();
    outline.moveTo(0, 0);
    outline.lineTo(-0.37 * length, 0);
    outline.bezierCurveTo(-0.79 * length, 0, -0.95 * length, -tip * height, -length, -tip * height);
    outline.bezierCurveTo(-0.84 * length, -height, -0.36 * length, -height, 0, -height);
    outline.closePath();
    put(
      'blade' + i,
      () =>
        new ExtrudeGeometry(outline, {
          depth: 0.0016,
          steps: 1,
          curveSegments: 14,
          bevelEnabled: true,
          bevelSegments: 2,
          bevelSize: 0.0021,
          bevelThickness: 0.00095,
        }).translate(0, 0, -0.0008),
      steel,
      pose(0, 0, 0),
    );
    box(edge, 0.008, -0.012, 0, 0.012, 0.028, 0.016, 0.003);
    box(steel, 0.072, -0.012, 0, 0.116, 0.026, 0.003, 0.001);
    for (const side of [-1, 1]) {
      box(i === 2 ? walnut : black, 0.072, -0.012, side * 0.006, 0.116, 0.025, 0.009, 0.004);
      for (const x of [0.032, 0.072, 0.112]) at(x, -0.012, side * 0.0105, 0, () => round(edge, 0, 0, 0, 0.0036, 0.001, 0.0036, 12), Math.PI / 2);
    }
  }
  function ring(f: Finish, y: number, r: number, t: number) {
    put('rim' + [r, t] + ':', () => new TorusGeometry(r, t, 6, 40), f, pose(0, y, 0, 0, Math.PI / 2));
  }
  function pot(i: number, small: boolean) {
    const f = i === 6 ? steel : enamel[i],
      r = small ? 0.089 : 0.124,
      h = small ? 0.085 : 0.124;
    round(black, 0, 0.003, 0, r * 0.87, 0.006, r * 0.88, 40);
    round(f, 0, h / 2 + 0.003, 0, r * 0.88, h - 0.006, r, 40);
    ring(f, h, r, 0.005);
    for (const side of [-1, 1]) {
      for (const z of [-0.031, 0.031]) box(f, (r + 0.011) * side, h - 0.02, z, 0.042, 0.016, 0.013, 0.006);
      box(f, (r + 0.036) * side, h - 0.02, 0, 0.016, 0.018, 0.071, 0.007);
    }
    round(f, 0, h + 0.01, 0, r, 0.011, r * 0.96, 40);
    for (let k = 0; k < 3; k++) ring(f, h + 0.016, r * (0.82 - 0.11 * k), 0.002);
    round(steel, 0, h + 0.024, 0, 0.012, 0.016, 0.009, 16);
    round(edge, 0, h + 0.036, 0, 0.02, 0.008, 0.022, 24);
    ring(steel, h + 0.04, 0.02, 0.002);
  }
  function base(w: number, d: number, h: number) {
    box(black, 0, 0.064, 0, w - 0.085, 0.112, d - 0.085);
    box(ash, 0, (h + 0.075) / 2, 0, w, h - 0.165, d);
    const n = Math.round(w / 0.56);
    for (let j = 0; j < n; j++) {
      const x = ((j - (n - 1) / 2) * w) / n;
      box(black, x, h / 2 + 0.0375, d / 2 + 0.008, w / n - 0.008, h - 0.17, 0.016);
      box(steel, x, h - 0.164, d / 2 + 0.025, 0.21, 0.012, 0.018);
    }
    box(oak, 0, h - 0.023, 0, w + 0.012, 0.046, d + 0.012, 0.006);
  }
  for (const side of [-1, 1])
    at(2.893 * side, 0, -0.53, (-side * Math.PI) / 2, () => {
      box(ash, 0, 1.626, 0, 1.04, 3.24, 0.012);
      for (const a of [-1, 1]) box(steel, a * 0.464, 1.613, 0.011, 0.009, 3.192, 0.009);
      print('sign', 0, 2.205, 0.008, 0.884, 0.218);
      for (let i = 0; i < 4; i++) {
        const y = 0.662 + i * 0.354;
        box(black, 0, y, 0.064, 0.841, 0.023, 0.116);
        for (let j = -3; j <= 3; j++) {
          box(i % 2 ? black : enamel[0], j * 0.112, y + 0.142, 0.072, 0.104, 0.261, 0.056);
          print('pack' + ((i + 4 + Math.floor(j / 3)) % 4), j * 0.112, y + 0.142, 0.101, 0.099, 0.25);
        }
      }
    });
  function rack(cookware: boolean) {
    base(1.568, 0.474, 0.562);
    box(ash, 0, 1.55, -0.216, 1.568, 1.976, 0.042);
    for (const sign of [-1, 1]) box(black, sign * 0.77, 1.55, 0.198, 0.024, 1.976, 0.024);
    for (let k = 0; k < 5; k++) {
      const y = 0.914 + 0.366 * k;
      box(black, 0, y, 0.002, 1.566, 0.032, 0.409);
      box(bulb, 0, y - 0.02, 0.157, 1.496, 0.008, 0.012);
      strip(0, y - 0.035, 0.163, 1.47, 111);
      if (cookware) {
        for (let j = 0; j < 4; j++)
          at((j - 1.5) * 0.377, y - 0.35, 0.003 + jitter(0.013), jitter(0.26), () => pot((k + Math.floor(j / 2)) % 7, k % 2 === 0));
      } else if (k % 2) {
        for (let j = 0; j < 4; j++)
          for (let l = 0; l < 3; l++) at((j - 1.5) * 0.372 + 0.033, y - 0.26 + l * 0.09, -0.137, 0, () => knife((j + l) % 4));
        for (let j = 0; j < 3; j++) box(steel, 0, y - 0.273 + j * 0.09, -0.164, 1.49, 0.019, 0.063);
      } else {
        for (let j = 0; j < 14; j++) {
          if (rand() < 0.064) continue;
          at((j - 6.5) * 0.105, y - 0.35, 0.07 + jitter(0.029), jitter(0.074), () => {
            box(black, 0, 0.122, 0, 0.096, 0.244, 0.053);
            print('pack' + ((Math.floor(j / 4) + k) % 4), 0, 0.122, 0.0261, 0.092, 0.236);
          });
        }
      }
      for (const x of [-0.56, 0, 0.56]) print('price' + (k % 4), x, y, 0.208, 0.081, 0.04);
    }
    box(black, 0, 2.627, 0.003, 1.566, 0.284, 0.41);
    print('sign', 0, 2.627, 0.209, 1.069, 0.251);
  }
  for (let i = 0; i < 3; i++) {
    for (const side of [-1, 1]) at(2.65 * side, 0.008, -1.87 - 1.59 * i, (-side * Math.PI) / 2, () => rack(side === 1));
    at((i - 1) * 1.62, 0.008, -7.149, 0, () => rack(i !== 1));
  }
  at(-0.48, 0.008, -5.435, 0, () => {
    base(2.99, 0.738, 0.954);
    till(s, -0.847, 0.954, 0);
    print('sign', 0, 0.478, 0.386, 1.34, 0.31);
    for (let j = 0; j < 4; j++) at(-0.112 + j * 0.386, 0.954, 0.117, jitter(0.14), () => pot((j + 4) % 7, true));
  });
  at(0.374, 0.008, -3.136, 0.025, () => {
    base(1.09, 1.96, 0.835);
    for (let j = -1; j <= 1; j++)
      for (let k = -2; k <= 2; k++) at(j * 0.349, 0.835, k * 0.365, jitter(0.12), () => pot((6 + k + Math.abs(j)) % 7, j !== 0));
  });
  // Low cases and a glass ledge for boxed sets. The actual poster in the
  // entrance jamb is reconstructed as a large knife mounted on lit veneer.
  at(-1.818, 0.008, -0.474, 0, () => {
    base(1.843, 0.762, 0.425);
    for (const x of [-0.865, 0.441]) {
      box(steel, x, 1.071, -0.331, 0.024, 1.292, 0.022);
      box(steel, x, 1.127, -0.077, 0.019, 0.024, 0.487);
    }
    box(glass, -0.211, 1.148, -0.059, 1.381, 0.018, 0.582);
    box(steel, -0.211, 1.148, 0.235, 1.381, 0.012, 0.006);
    for (const y of [1.106, 2.535]) {
      box(bulb, -0.211, y, 0.157, 1.337, 0.012, 0.022);
      if (y > 2) {
        box(ash, -0.211, 2.575, 0.152, 1.35, 0.066, 0.144);
        for (const end of [-0.81, 0.39]) round(steel, end, 3.035, 0.157, 0.007, 0.854);
      }
      strip(-0.211, y - 0.021, 0.159, 1.327, 244);
    }
    for (let j = 0; j < 3; j++) {
      const x = -0.673 + j * 0.457;
      at(x, 0.425, 0.146, jitter(0.018), () => {
        // Lined presentation box and three loose blades.
        box(black, 0, 0.035, 0, 0.437, 0.07, 0.377);
        box(0xa01e24, 0, 0.072, 0, 0.417, 0.004, 0.356);
        for (let k = -1; k <= 1; k++) at(0.026, 0.086, k * 0.102, jitter(0.039), () => knife((j + k + 1) % 4), -Math.PI / 2);
        print('price' + j, 0, 0.035, 0.189, 0.104, 0.051);
      });
      at(x, 1.157, -0.036, jitter(0.075), () => {
        if (j === 1) {
          box(walnut, 0, 0.125, 0, 0.202, 0.25, 0.196, 0.014);
          for (let n = -1; n <= 1; n++) {
            box(steel, n * 0.056, 0.25, 0.016, 0.043, 0.005, 0.008);
            box(black, n * 0.056, 0.332, 0.016, 0.033, 0.163, 0.026, 0.012);
            for (const y of [0.283, 0.334, 0.385]) oval(edge, n * 0.056, y, 0.03, 0.004, 0.004, 0.002);
          }
        } else {
          box(black, 0, 0.019, 0, 0.41, 0.038, 0.264);
          at(
            0,
            0.038,
            -0.028,
            0,
            () => {
              box(j ? oak : ash, 0, 0.227, 0, 0.409, 0.454, 0.029);
              for (let k = 0; k < 4; k++) at(0.024, 0.086 + k * 0.101, 0.027, 0, () => knife(k));
            },
            -0.261,
          );
        }
        print('price' + j, 0, -0.01, 0.275, 0.102, 0.049);
      });
    }
    for (let i = 0; i < 3; i++) at(-0.686 + i * 0.439, 0.425, -0.218, jitter(0.021), () => pot(6, true));
    box(ash, 0.713, 1.755, 0.246, 0.382, 2.66, 0.089);
    box({ ...finish(0xd8aa69), glow: [0.095, 0.042, 0.012] }, 0.713, 1.755, 0.293, 0.35, 2.62, 0.005);
    for (let j = 0; j < 19; j++) box(j % 2 ? 0xc8915c : 0xdcb178, 0.559 + j * 0.017, 1.755, 0.296, 0.003, 2.59, 0.001, 0);
    // Reuse the same bevel, rivets and scales at exhibition scale.
    at(0.835, 1.407, 0.362, 0, () => knife(0), 0, -1.53, 5);
    print('sign', 0.713, 2.846, 0.3, 0.333, 0.081);
  });
  at(1.403, 0.008, -0.532, 0, () => {
    base(2.566, 0.849, 0.629);
    print('staub', 0, 0.344, 0.442, 0.331, 0.311);
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.353,
        h = 0.168 + 0.127 * (3 - Math.abs(j));
      box(j % 2 === 0 ? ash : oak, x, 0.629 + h / 2, -0.169, 0.347, h, 0.361);
      at(x, 0.629 + h, -0.166, jitter(0.149), () => pot((j + 3) % 7, false));
      at(x, 0.629, 0.215, jitter(0.173), () => {
        pot(j % 2 === 0 ? 0 : (j + 6) % 7, true);
        if (j % 2 === 0) {
          box(black, 0, 0.033, 0.128, 0.117, 0.064, 0.008);
          print('price' + ((j + 4) % 4), 0, 0.033, 0.1322, 0.115, 0.062);
        }
      });
      print('price' + ((j + 3) % 4), x, 0.579, 0.433, 0.107, 0.051);
    }
    // Red cast iron display behind the left edge of this pane.
    box(0xf1e6d8, 0, 2.662, -0.025, 2.544, 0.607, 0.04);
    print('staub', -0.799, 2.661, -0.0049, 0.505, 0.462);
    for (const i of [-1, 0, 1])
      at(0.432 + i * 0.469, 2.663, 0.0285, 0, () => {
        at(
          0,
          0,
          0,
          0,
          () => {
            round(enamel[0], 0, 0, 0, 0.192, 0.067, 0.157, 48);
            for (let j = 0; j < 4; j++) ring(enamel[0], 0.034, 0.068 + j * 0.025, 0.003);
            round(steel, 0, 0.057, 0, 0.015, 0.046);
            round(edge, 0, 0.085, 0, 0.034, 0.01);
          },
          Math.PI / 2,
        );
      });
    strip(0, 2.21, 0.08, 2.46, 618);
    box(black, 0, 2.273, 0, 2.548, 0.066, 0.074);
    for (const x of [-1.18, 1.18]) round(steel, x, 2.884, 0, 0.005, 1.156);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.351,
        r = (i % 2 ? 0.118 : 0.139) + jitter(0.011);
      at(x, 1.827 + jitter(0.007), 0, (i % 3 === 0 ? Math.PI : 0) + jitter(0.248), () => {
        box(black, 0, 0.257, 0, 0.039, 0.272, 0.027, 0.012);
        box(steel, 0, 0.132, 0, 0.043, 0.067, 0.031, 0.007);
        at(
          0,
          0,
          0,
          0,
          () => {
            round(enamel[i % 3 === 0 ? 0 : i + 3], 0, 0, 0, r * 0.88, 0.049, r, 36);
            round(black, 0, 0.025, 0, r * 0.957, 0.003, r * 0.957, 36);
            ring(steel, 0.026, r, 0.003);
          },
          Math.PI / 2,
        );
        ringHook();
      });
    }
    function ringHook() {
      put('hook', () => new TorusGeometry(0.029, 0.003, 6, 20), steel, pose(0, 0.409, 0));
    }
  });
  return s.room;
}
