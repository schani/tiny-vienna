import { panels } from '../kit/eastPrint.ts';
import { fittings, veneer } from '../kit/eastFit.ts';
import { ExtrudeGeometry, Shape, TorusGeometry } from 'three';
import { studio, finish, bulb, till, type Finish } from '../kit/east.ts';

export function room() {
  const s = studio('zwilling', 'Zwilling', 'w93793263', 5.8, 3.47, 7.4, 5.62455, 3.3, 0.02);
  const { at, box, round, oval, print, strip, rand, jitter, put, pose } = s;
  const black = finish(0x201f20, 0.32),
    steel = finish(0xd2d4d6, 0.224, 0.79),
    edge = finish(0xf6f6f3, 0.13, 0.89);
  const walnut = veneer(0x905b42),
    oak = veneer(0xe3ae77),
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
        beam: 24,
        lm: k < 2 ? 1194 : 563,
        at: [x + Math.sin(rot) * 0.112, 3.237 - Math.cos(rot) * 0.112, z],
        to: [Math.sin(rot), -Math.cos(rot), 0],
        color: [1, 0.89, 0.76],
      });
    }
  }
  const f = fittings(s);
  f.ceiling(540, 24);
  f.vent(-0.298, -1.773);
  f.vent(0.622, -5.31);
  f.camera(2.173, -1.208);
  f.speaker(-0.677, -4.316);
  f.sprinkler(-2.011, -4.569);
  const copper = finish(0xc57548, 0.218, 0.69);
  // A small bunch of herbs in a hammered pot.
  function herb() {
    round(copper, 0, 0.076, 0, 0.064, 0.152, 0.093);
    round(ash, 0, 0.152, 0, 0.086, 0.005);
    ring(copper, 0.149, 0.093, 0.005);
    for (let j = 0; j < 17; j++) {
      const h = 0.12 + rand() * 0.182;
      at(
        jitter(0.039),
        0.149,
        jitter(0.04),
        j * 2.399,
        () => {
          round(0x638038, 0, h / 2, 0, 0.002, h, 0.001, 6);
          for (let k = 0; k < 6; k++)
            at(
              0,
              h - k * 0.015,
              0,
              k * 2.46,
              () => {
                oval([0x667c30, 0x3b6327, 0x62853f][(k + j) % 3], 0.029, 0, 0, 0.034, 0.007, 0.018, 8);
              },
              0,
              0.118 + jitter(0.363),
            );
        },
        jitter(0.294),
        jitter(0.38),
      );
    }
  }
  function utensilJar() {
    round(ivory, 0, 0.089, 0, 0.081, 0.178, 0.083);
    round(ash, 0, 0.179, 0, 0.071, 0.003);
    ring(steel, 0.18, 0.079, 0.004);
    for (let i = -2; i <= 2; i++)
      at(
        i * 0.019,
        0.18,
        jitter(0.014),
        jitter(0.65),
        () => {
          const h = 0.162 + jitter(0.022);
          round(i % 2 ? steel : oak, 0, h / 2, 0, 0.007, h, 0.008, 12);
          if (i % 2) {
            for (let j = 0; j < 6; j++)
              put('whisk', () => new TorusGeometry(0.029, 0.0014, 4, 24).scale(1, 2, 1), steel, pose(0, h + 0.056, 0, (j * Math.PI) / 6));
          } else oval(oak, 0, h + 0.044, 0, 0.029, 0.056, 0.008);
        },
        0,
        -i * 0.216,
      );
  }
  function board() {
    box(oak, 0, 0.016, 0, 0.292, 0.032, 0.262, 0.014);
    for (let j = 0; j < 6; j++) box(j % 2 ? walnut : oak, 0, 0.032, j * 0.04 - 0.1, 0.283, 0.002, 0.036, 0.001);
    for (let j = 0; j < 3; j++)
      at(-0.092 + j * 0.074, 0.066, -0.05 + jitter(0.042), jitter(1), () => {
        oval(0xb52614, 0, 0, 0, 0.034, 0.033, 0.033);
        for (let k = 0; k < 5; k++) at(0, 0.032, 0, k * 1.256, () => oval(0x385623, 0.009, 0, 0, 0.012, 0.002, 0.004, 6));
      });
  }
  // The long, brightly lit counter at the left contains open cases below the mounted knives.
  at(-2.061, 0.008, -3.53, Math.PI / 2, () => {
    base(4.37, 0.617, 0.891);
    for (let j = -4; j <= 4; j++) {
      const x = j * 0.479;
      box(ash, x, 0.916, 0, 0.455, 0.05, 0.414);
      box(ivory, x, 0.942, 0, 0.438, 0.004, 0.401);
      for (let i = -1; i <= 1; i++) at(x + 0.038, 0.955, i * 0.119, jitter(0.02), () => knife((i + j + 5) % 4), -Math.PI / 2);
      print('price' + ((j + 4) % 4), x, 0.851, 0.318, 0.104, 0.051);
    }
    for (const x of [-2.128, 0, 2.128]) for (const z of [-0.282, 0.282]) round(steel, x, 1.038, z, 0.011, 0.294);
    f.windowGlass(0, 1.186, 0, 4.369, 0.604, -Math.PI / 2);
    f.tube(0, 1.15, -0.211, 4.194, 561);
  });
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
      panels(s, 'sign', 3, 1, 0, 2.205, 0.008, 0.884, 0.218);
      box(walnut, 0, 2.714, 0.017, 0.846, 0.64, 0.022);
      if (side === 1) {
        for (const x of [-0.192, 0.192])
          at(
            x,
            2.723,
            0.079,
            0,
            () => {
              round(copper, 0, 0, 0, 0.137, 0.094, 0.162, 40);
              round(steel, 0, 0.05, 0, 0.156, 0.006, 0.156, 40);
              ring(copper, 0.056, 0.156, 0.009);
              round(edge, 0, 0.067, 0, 0.022, 0.028, 0.034);
            },
            Math.PI / 2,
          );
      } else {
        for (let j = -1; j <= 1; j++) at(0.048, 2.762 + j * 0.176, 0.057, 0, () => knife(j + 1), 0, 0, 1.89);
      }
      f.tube(0, 3.084, 0.157, 0.838, 224);
      f.tube(0, 2.041, 0.163, 0.825, 143);
      for (let i = 0; i < 4; i++) {
        const y = 0.662 + i * 0.354;
        box(black, 0, y, 0.064, 0.841, 0.023, 0.116);
        for (let j = -3; j <= 3; j++) {
          if (rand() < 0.084) continue;
          const h = 0.18 + rand() * 0.113;
          box(i % 2 || j === 1 ? black : enamel[0], j * 0.112, y + 0.012 + h / 2, 0.072, 0.104, h, 0.056);
          print('pack' + ((i + 4 + Math.floor(j / 3)) % 4), j * 0.112, y + 0.012 + h / 2, 0.101, 0.099, h - 0.011);
        }
      }
    });
  function rack(cookware: boolean) {
    base(1.568, 0.474, 0.562);
    box(ash, 0, 1.521, -0.216, 1.568, 1.918, 0.042);
    for (const sign of [-1, 1]) box(black, sign * 0.77, 1.55, 0.198, 0.024, 1.976, 0.024);
    for (let k = 0; k < 5; k++) {
      const y = 0.914 + 0.366 * k;
      box(black, 0, y, 0.002, 1.566, 0.032, 0.409);
      box(bulb, 0, y - 0.02, 0.157, 1.496, 0.008, 0.012);
      strip(0, y - 0.035, 0.163, 1.47, 181);
      if (cookware) {
        for (let j = 0; j < 4; j++)
          at((j - 1.5) * 0.377, y - 0.352, 0.002 + jitter(0.004), jitter(0.312), () => {
            if (k === 2 && j === 1) at(0, 0, 0, 0, herb, 0, 0, 0.627);
            else if (rand() > 0.094) {
              if (rand() < 0.268) {
                box(walnut, 0, 0.034, 0, 0.301, 0.068, 0.297);
                at(0, 0.068, 0, 0, () => pot((k + j) % 6, true));
              } else pot(rand() < 0.297 ? 6 : (k + Math.floor(j / 2)) % 7, rand() < 0.35);
            }
          });
      } else if (k % 2) {
        for (let j = 0; j < 4; j++)
          for (let l = 0; l < 3; l++) at((j - 1.5) * 0.372 + 0.033, y - 0.26 + l * 0.09, -0.137, 0, () => knife((j + l) % 4));
        for (let j = 0; j < 3; j++) box(steel, 0, y - 0.273 + j * 0.09, -0.164, 1.49, 0.019, 0.063);
      } else {
        for (let j = 0; j < 14; j++) {
          if (rand() < 0.064) continue;
          at(
            (j - 6.5) * 0.105,
            y - 0.35,
            0.07 + jitter(0.029),
            jitter(0.074),
            () => {
              box(black, 0, 0.122, 0, 0.096, 0.244, 0.053);
              print('pack' + ((Math.floor(j / 4) + k) % 4), 0, 0.122, 0.0266, 0.092, 0.236);
            },
            0,
            0,
            0.74 + rand() * 0.26,
          );
        }
      }
      for (const x of [-0.56, 0, 0.56]) print('price' + (k % 4), x, y, 0.208, 0.081, 0.04);
    }
    box(ash, 0, 3.075, -0.146, 1.568, 0.599, 0.134);
    for (let j = -7; j <= 7; j++) box(walnut, j * 0.103, 3.075, -0.073, 0.066, 0.584, 0.012);
    f.tube(0, 2.825, 0.133, 1.494, 146);
    box(black, 0, 2.627, 0.003, 1.566, 0.284, 0.41);
    panels(s, 'sign', 3, 1, 0, 2.627, 0.209, 1.069, 0.251);
  }
  for (let i = 0; i < 3; i++) {
    for (const side of [-1, 1]) at(2.65 * side, 0.008, -1.87 - 1.59 * i, (-side * Math.PI) / 2, () => rack(side === 1));
    at((i - 1) * 1.62, 0.008, -7.149, 0, () => rack(i !== 1));
  }
  at(-0.171, 0.008, -5.435, 0, () => {
    base(2.99, 0.738, 0.954);
    till(s, -0.847, 0.954, 0);
    panels(s, 'sign', 3, 1, 0, 0.478, 0.386, 1.34, 0.31);
    for (let j = 0; j < 4; j++) at(-0.112 + j * 0.386, 0.954, 0.117, jitter(0.14), () => pot((j + 4) % 7, true));
  });
  at(0.374, 0.008, -3.136, 0.025, () => {
    base(1.09, 1.96, 0.835);
    for (let j = -1; j <= 1; j++)
      for (let k = -2; k <= 2; k++)
        at(j * 0.349, 0.835, k * 0.365, jitter(0.098), () => {
          if (j === 0 && k === 1) herb();
          else if (j === -1 && k === 0) utensilJar();
          else if (j === 0 && k === 2) board();
          else if (rand() > 0.128) pot((6 + k + Math.abs(j)) % 7, j !== 0);
        });
  });
  // Low cases and a glass ledge for boxed sets. The actual poster in the
  // entrance jamb is reconstructed as a large knife mounted on lit veneer.
  at(-1.818, 0.008, -0.474, 0, () => {
    base(1.843, 0.762, 0.425);
    for (const x of [-0.865, 0.441]) {
      box(steel, x, 1.071, -0.331, 0.024, 1.292, 0.022);
      box(steel, x, 1.127, -0.077, 0.019, 0.024, 0.487);
    }
    f.windowGlass(-0.211, 1.157, -0.059, 1.381, 0.582, -Math.PI / 2);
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
    for (let i = 0; i < 3; i++) {
      const x = -0.673 + i * 0.457;
      at(
        x,
        0.495,
        -0.044,
        0,
        () => {
          box(walnut, 0, 0.179, 0, 0.435, 0.362, 0.024);
          box(i === 1 ? ivory : ash, 0, 0.18, 0.013, 0.412, 0.344, 0.004);
          if (i === 1) panels(s, 'sign', 3, 1, 0, 0.182, 0.016, 0.369, 0.087);
          else for (let j = -1; j <= 1; j++) at(0.034, 0.192 + 0.093 * j, 0.028, 0, () => knife(j + 1));
          for (const side of [-1, 1]) box(steel, side * 0.143, 0.016, 0.016, 0.053, 0.031, 0.008);
        },
        -0.292 - i * 0.102,
      );
    }
    // Suspended tools behind the clear shelf.
    box(steel, -0.204, 2.351, -0.021, 1.302, 0.023, 0.023);
    for (const x of [-0.831, 0.412]) round(steel, x, 2.461, -0.021, 0.006, 0.198);
    for (let i = -3; i <= 3; i++)
      at(-0.208 + i * 0.172, 2.351, -0.021, jitter(0.357), () => {
        put('ladle-hook', () => new TorusGeometry(0.023, 0.004, 6, 20), steel, pose(0, 0, 0, Math.PI / 2));
        const h = 0.292 + jitter(0.036);
        box(i % 2 ? walnut : steel, 0, -0.092, 0, 0.024, 0.15, 0.02, 0.009);
        round(steel, 0, -(h + 0.163) / 2, 0, 0.007, h - 0.163);
        if (i % 2) oval(copper, 0, -h - 0.065, 0, 0.061, 0.074, 0.028);
        else {
          box(steel, 0, -h - 0.059, 0, 0.081, 0.124, 0.009);
          for (let j = -2; j <= 2; j++) box(ash, j * 0.013, -h - 0.059, 0.005, 0.006, 0.085, 0.002);
        }
      });
    box(ash, 0.713, 1.755, 0.246, 0.382, 2.66, 0.089);
    box({ ...finish(0xd8aa69), glow: [0.095, 0.042, 0.012] }, 0.713, 1.755, 0.293, 0.35, 2.62, 0.005);
    for (let j = 0; j < 19; j++) box(j % 2 ? 0xc8915c : 0xdcb178, 0.559 + j * 0.017, 1.755, 0.296, 0.003, 2.59, 0.001, 0);
    // Reuse the same bevel, rivets and scales at exhibition scale.
    at(0.835, 1.407, 0.362, 0, () => knife(0), 0, -1.53, 5);
    panels(s, 'sign', 3, 1, 0.713, 2.846, 0.3, 0.333, 0.081);
    at(0.669, 1.646, 0.372, 0, () => panels(s, 'sign', 3, 1, 0, 0, 0, 0.194, 0.048), 0, -1.53);
    for (const sign of [-1, 1]) box(edge, 0.713 + sign * 0.179, 1.755, 0.299, 0.009, 2.621, 0.012);
  });
  at(1.403, 0.008, -0.532, 0, () => {
    base(2.566, 0.849, 0.629);
    panels(s, 'staub', 2, 1, 0, 0.344, 0.442, 0.331, 0.311);
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.353,
        h = [0.17, 0.309, 0.514, 0.452, 0.358, 0.257, 0.182][j + 3];
      box(j % 2 === 0 ? ash : oak, x, 0.629 + h / 2, -0.169, 0.347, h, 0.361);
      at(x, 0.629 + h, -0.166, jitter(0.149), () => (j === 2 ? herb() : j === -2 ? utensilJar() : pot(j === 1 ? 0 : (j + 3) % 7, false)));
      at(x, 0.629, 0.215, jitter(0.173), () => {
        if (j === -3) board();
        else pot(j % 2 === 0 ? 0 : (j + 6) % 7, true);
        if (j % 2 === 0) {
          box(black, 0, 0.033, 0.128, 0.117, 0.064, 0.008);
          print('price' + ((j + 4) % 4), 0, 0.033, 0.1322, 0.115, 0.062);
        }
      });
      print('price' + ((j + 3) % 4), x, 0.579, 0.433, 0.107, 0.051);
    }
    // Red cast iron display behind the left edge of this pane.
    box(0xf1e6d8, 0, 2.662, -0.025, 2.544, 0.607, 0.04);
    panels(s, 'staub', 2, 1, -0.799, 2.661, -0.0049, 0.505, 0.462);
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
    strip(0, 2.21, 0.08, 2.46, 869);
    for (const x of [-0.706, 0, 0.706]) panels(s, 'staub', 2, 1, x, [0.784, 0.851, 0.756][x < 0 ? 0 : x > 0 ? 2 : 1], 0.012, 0.152, 0.145);
    box(black, 0, 2.273, 0, 2.548, 0.066, 0.074);
    for (const x of [-1.18, 1.18]) round(steel, x, 2.884, 0, 0.005, 1.156);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.351,
        r = (i % 2 ? 0.118 : 0.139) + jitter(0.011);
      const extension = [0.026, 0.118, 0.035, 0.067, 0.01, 0.085, 0.046][i + 3];
      at(x, 1.827 - extension, 0, (i % 3 === 0 ? Math.PI : 0) + jitter(0.248), () => {
        box(i % 2 ? walnut : black, 0, 0.257 + extension / 2, 0, 0.039, 0.272 + extension, 0.027, 0.012);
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
        at(0, extension, 0, 0, ringHook);
      });
    }
    function ringHook() {
      put('hook', () => new TorusGeometry(0.029, 0.003, 6, 20), steel, pose(0, 0.409, 0));
    }
  });
  const photo = 'https://www.zwilling.com/de/magazin/about-us-stores.html';
  s.room.boards = {
    price: { photo },
    staub: { photo },
    sign: { photo },
  };
  return s.room;
}
