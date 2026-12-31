import { studio, finish, brass, bulb, till } from '../kit/east.ts';
import { fittings } from '../kit/eastFit.ts';
import { cream, chrome, details, mirror } from '../kit/west.ts';
import { grain, glass } from '../kit/westFit.ts';
import { black, timber, cafe, marble } from '../kit/westCafe.ts';
import { gelato } from '../kit/westGelato.ts';
import type { Interior } from '../types.ts';

export function room(): Interior {
  const s = studio('cafe-europe', "Café de l'Europe", 'w110548892', 6.76, 3.84, 8.5, 6.297916, 3.3, 0.02);
  const { box, at, print, round, oval, jitter, strip, rand } = s;
  const { rod, curve, turned, ring, wrap } = details(s);
  const { windowGlass, vent, speaker } = fittings(s);
  const { plate, cup, bottle, floor, wall } = cafe(s);
  const { freezer, cones, cups } = gelato(s);
  const granite = { ...finish(0x4c413b, 0.14), map: 'interiors/aida/stone.png' };
  const wine = finish(0x621c18, 0.17),
    amber = finish(0xb95111, 0.146),
    silver = finish(0xcec9bd, 0.26, 0.66);
  s.shell(0xffecd0, 0xbba485, 0xf5e6d8, [-2.83, 2.73], [-0.633, -2.71, -4.99, -7.414], 616);
  floor(6.76, 8.5, 11, 14, [0xe4d4bb, 0xdbc7b0, 0xe6d0b2]);
  for (let i = -4; i <= 4; i++)
    for (let j = 1; j < 14; j++)
      at((i * 6.76) / 11 + 0.307, 0.0082, (-j * 8.5) / 14, 0.785, () => box(black, 0, 0, 0, 0.056, 0.0004, 0.056, 0));
  // Paired ice counters nearly fill the broad right opening. Keep the left door clear.
  for (const t of [-1, 1]) {
    const x = 1.595 + t * 0.779;
    at(x, 0, -0.589, 0, () => freezer(7, t === 1 ? 7 : 0));
    box(bulb, x, 0.628, -0.139, 1.541, 0.022, 0.012);
    box(silver, x, 0.626, -0.144, 1.55, 0.048, 0.009);
    at(x + t * 0.539, 1.532, -0.659, -t * 0.12, () => {
      box(black, 0, 0, 0, 0.285, 0.594, 0.026);
      print(t === 1 ? 'coffee' : 'food', 0, 0, 0.014, 0.268, 0.573);
    });
    for (let i = 0; i < 2; i++) cones(x + t * (0.136 + i * 0.159), 1.234, -0.639, 10 + i * 4, -t * (i * 0.134 - 0.05));
    for (let i = 0; i < 3; i++)
      cups(x - t * (0.101 + i * 0.119), 1.234, -0.688, 9 + Math.floor(rand() * 14), [0x95605a, 0x493c45, 0xfff5dd][i]);
  }
  function syrup(x: number, y: number, z: number, k: number) {
    const f = finish([0xb74509, 0xd9b352, 0x661334, 0xb6a429][k % 4], 0.141);
    turned(
      f,
      x,
      y,
      z,
      [
        [0, 0],
        [0, 0.036],
        [0.011, 0.041],
        [0.205, 0.041],
        [0.231, 0.032],
        [0.253, 0.016],
        [0.322, 0.016],
        [0.325, 0],
      ],
      18,
    );
    round(brass, x, y + 0.324, z, 0.017, 0.028);
    wrap('syrup' + (k % 4), x, y + 0.121, z, 0.0414, 0.104, 2.456, jitter(0.11));
  }
  for (let i = 0; i < 5; i++) syrup(1.393 + i * 0.101, 1.234, -0.85, i);
  box(timber, 1.578, 2.602, -0.82, 2.931, 0.578, 0.103);
  for (let j = 0; j < 4; j++) print('panel' + j, 0.822 + j * 0.504, 2.592, -0.765, 0.497, 0.441);
  for (const t of [-1, 1]) {
    rod(brass, [1.578 + 1.212 * t, 2.887, -0.814], [1.578 + 1.212 * t, 3.84, -0.814], 0.012);
    box(brass, 1.578 + 1.219 * t, 2.616, -0.745, 0.403, 0.471, 0.044);
    at(1.578 + 1.219 * t, 2.396, -0.64, 0, () => {
      round(0xcd883d, 0, 0.101, 0, 0.008, 0.201, 0.087);
      for (let j = 0; j < 3; j++)
        oval([0xffebc1, 0xe44a6d, 0x573123][j], (j - 1) * 0.049, 0.232 + (j === 1 ? 0.068 : 0), 0, 0.07, 0.073, 0.07, 20);
      oval(wine, 0.019, 0.387, 0.013, 0.022);
    });
  }
  box(cream, 1.578, 3.044, -0.81, 1.056, 0.307, 0.095);
  print('cast', 1.578, 3.044, -0.761, 1.027, 0.283);
  strip(1.578, 3.281, -0.514, 2.934, 504);
  // The bag and wafer shelves just inside the window return.
  at(3.291, 0, -0.704, -Math.PI / 2, () => {
    box(timber, 0, 2.302, -0.036, 1.302, 1.931, 0.093);
    box(mirror, 0, 2.299, 0.018, 1.276, 1.854, 0.014);
    for (const t of [-1, 1]) box(timber, t * 0.634, 2.303, 0.091, 0.035, 1.928, 0.184);
    for (let j = 0; j < 5; j++) {
      const y = 1.366 + j * 0.468;
      box(timber, 0, y, 0.101, 1.237, 0.033, 0.147);
      box(brass, 0, y, 0.181, 1.236, 0.025, 0.012);
      if (j === 0) continue;
      strip(0, y - 0.041, 0.167, 1.162, 122);
      for (let i = 0; i < 8; i++) {
        const x = (i - 3.5) * 0.148;
        if (j === 2 || j === 4) cups(x, y - 0.451, 0.103, 17 + Math.floor(rand() * 11), [0x46252d, 0xb8a599, 0xf7e5cb][i % 3]);
        else {
          const h = 0.273 + jitter(0.014);
          round([amber, cream, wine, black][(i + j) % 4], x, y - 0.451 + h / 2, 0.103, 0.051, h, 0.051, 16);
          round(brass, x, y - 0.435 + h, 0.103, 0.054, 0.032, 0.054, 16);
          print('syrup' + (i % 4), x, y - 0.324, 0.155, 0.078, 0.078);
        }
      }
    }
  });
  // Dark granite return with panelling, a pastry cabinet and the cash desk.
  wall(0.597, -4.832, 5.9, -Math.PI / 2, 1.014);
  box(timber, 1.064, 0.507, -4.833, 0.898, 1.002, 5.917);
  box(granite, 1.04, 1.049, -4.832, 1.074, 0.07, 6.012);
  box(brass, 1.046, 0.943, -1.868, 0.883, 0.019, 0.022);
  till(s, 0.944, 1.084, -4.249);
  box(black, 1.051, 1.103, -2.375, 1.036, 0.038, 0.932);
  for (const k of [-1, 1]) box(chrome, 1.05 + 0.498 * k, 1.487, -2.374, 0.019, 0.766, 0.915);
  windowGlass(1.05, 1.486, -1.913, 0.984, 0.748);
  for (let l = 0; l < 3; l++) {
    const y = 1.138 + l * 0.236;
    box(silver, 1.054, y, -2.372, 0.971, 0.018, 0.878);
    strip(1.05, y + 0.198, -2.033, 0.911, 142);
    for (let j = 0; j < 6; j++) {
      const x = 0.661 + j * 0.157,
        i = (j + 2 * l) % 6;
      const f = [0x51241a, 0xf9b232, 0xffecc9, 0xda2432, 0x3c2226, 0xaa5724][i];
      for (let k = 0; k < 5; k++) {
        if (k === 4 && rand() < 0.231) continue;
        at(x, y + 0.009, -2.092 - k * 0.147, jitter(0.076), () => {
          box(0xaf6935, 0, 0.012, 0, 0.109, 0.024, 0.127);
          box(i % 2 ? cream : 0x633821, 0, 0.036, 0, 0.109, 0.024, 0.127);
          box(f, 0, 0.061, 0, 0.11, 0.027, 0.128);
          for (let m = 0; m < 4; m++) oval(cream, -0.031 + m * 0.02, 0.079, -0.024, 0.012, 0.014, 0.012);
          oval(i === 3 || i === 1 ? wine : 0x402018, 0.013, 0.091, 0.016, 0.019, 0.013, 0.018);
        });
      }
      at(
        x,
        y + 0.041,
        -1.975,
        jitter(0.03),
        () => {
          box(cream, 0, 0, 0, 0.115, 0.054, 0.007);
          print('cake' + i, 0, 0, 0.004, 0.112, 0.05);
        },
        -0.25,
      );
    }
  }
  box(granite, 1.05, 1.883, -2.367, 1.04, 0.038, 0.935);
  for (let j = 0; j < 10; j++) plate(0.869, 1.902 + j * 0.018, -2.28, 0.14);
  for (let i = 0; i < 8; i++) syrup(0.785 + (i % 3) * 0.154, 1.084, -3.121 - Math.floor(i / 3) * 0.154, i);
  // The long line of amber bottles and inverted stemware on the right.
  at(3.311, 0, -4.84, -Math.PI / 2, () => {
    box(timber, 0, 0.552, 0.239, 6.844, 1.088, 0.541);
    box(granite, 0, 1.124, 0.249, 6.913, 0.056, 0.561);
    box(mirror, 0, 1.821, 0.013, 6.841, 1.33, 0.034);
    for (let j = -4; j <= 4; j++) box(brass, j * 0.798, 1.819, 0.038, 0.017, 1.33, 0.021);
    for (const y of [1.685, 2.104, 2.534]) {
      box(timber, 0, y, 0.172, 6.863, 0.041, 0.292);
      box(brass, 0, y, 0.326, 6.866, 0.017, 0.017);
      strip(0, y - 0.047, 0.284, 6.795, 580);
      for (let j = 0; j < 59; j++) {
        const x = (j - 29) * 0.114;
        if (y === 2.534) {
          round(amber, x, y + 0.129, 0.209, 0.036, 0.216, 0.035, 14);
          round(amber, x, y + 0.256, 0.209, 0.035, 0.038, 0.013, 14);
          round(amber, x, y + 0.296, 0.209, 0.013, 0.044, 0.013, 14);
          round(brass, x, y + 0.324, 0.209, 0.015, 0.013, 0.015, 12);
        } else {
          round(glass, x, y + 0.076, 0.208, 0.041, 0.11, 0.044, 12);
          oval(glass, x, y + 0.129, 0.208, 0.044, 0.046, 0.044, 12);
          round(silver, x, y + 0.2, 0.208, 0.005, 0.071, 0.005, 8);
          round(glass, x, y + 0.237, 0.208, 0.036, 0.005, 0.036, 12);
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      box(timber, -2.431 + 0.94 * i, 3.267, 0.017, 0.891, 0.842, 0.063);
      print(i % 2 ? 'food' : 'coffee', -2.431 + 0.94 * i, 3.267, 0.05, 0.729, 0.78);
    }
    box(timber, 2.003, 3.245, 0.031, 2.038, 0.495, 0.057);
    print('sign', 2.003, 3.245, 0.061, 1.991, 0.448);
  });
  for (let j = 0; j < 43; j++) bottle(2.997, 1.153, -1.716 - j * 0.143, j % 4, -1.32 + jitter(0.072));
  for (let j = 0; j < 6; j++) {
    for (let k = 0; k < 6; k++) plate(0.919, 1.084 + k * 0.017, -5.214 - j * 0.372, 0.148);
    cup(1.316, 1.084, -5.229 - j * 0.372);
  }
  // Window tables with bentwood chairs and the stair behind.
  function chair(x: number, z: number, yaw: number) {
    at(x, 0, z, yaw, () => {
      round(black, 0, 0.451, 0, 0.222, 0.052);
      for (const t of [-1, 1]) for (const u of [-1, 1]) round(timber, 0.131 * t, 0.22, 0.132 * u, 0.018, 0.43, 0.022, 10);
      for (let i = -7; i <= 7; i++) {
        const a = i * 0.205;
        at(0.206 * Math.sin(a), 0.696, -0.206 * Math.cos(a), -a, () =>
          box(black, 0, 0, 0, 0.046, 0.153 + 0.096 * Math.cos(a), 0.039, 0.013),
        );
        if (i % 3 === 0) round(black, 0.206 * Math.sin(a), 0.551, -0.206 * Math.cos(a), 0.014, 0.163);
      }
    });
  }
  for (let j = 0; j < 4; j++) {
    const z = -0.663 - j * 1.466,
      x = -2.148 + jitter(0.047);
    round(black, x, 0.038, z, 0.268, 0.059);
    round(chrome, x, 0.383, z, 0.053, 0.679);
    round(brass, x, 0.738, z, 0.436, 0.03);
    round(j % 2 ? granite : marble, x, 0.772, z, 0.429, 0.038);
    chair(x + 0.631, z + 0.024, -Math.PI / 2 + jitter(0.111));
    chair(x - 0.634, z - 0.053, Math.PI / 2 + jitter(0.15));
    cup(x + 0.216, 0.791, z + 0.089);
    cup(x - 0.212, 0.791, z - 0.061);
    plate(x - 0.062, 0.791, z + 0.202, 0.114);
    round(0x582722, x - 0.062, 0.845, z + 0.202, 0.081, 0.083);
    for (let n = 0; n < 9; n++)
      oval(cream, x - 0.062 + 0.058 * Math.sin(n * 0.699), 0.889, z + 0.202 + 0.057 * Math.cos(n * 0.699), 0.014, 0.019, 0.014);
    at(x, 0.986, z - 0.226, jitter(0.129), () => {
      box(timber, 0, 0, 0, 0.249, 0.39, 0.029);
      print(j % 2 ? 'food' : 'coffee', 0, 0, 0.016, 0.233, 0.363);
    });
  }
  wall(-3.335, -4.239, 8.341, Math.PI / 2, 1.294);
  // Lit string valance above the tables, reflected in the opposite back bar.
  at(-3.319, 0, -2.946, Math.PI / 2, () => {
    box(mirror, 0, 2.366, 0.006, 5.784, 2.103, 0.027);
    for (let j = -2; j <= 2; j++) {
      const x = j * 1.151;
      for (const t of [-1, 1]) box(timber, x + t * 0.548, 2.409, 0.049, 0.047, 2.203, 0.061);
      box(brass, x, 2.127, 0.061, 1.103, 0.022, 0.021);
      box(timber, x, 1.321, 0.086, 1.111, 0.04, 0.138);
      box(timber, x, 3.544, 0.102, 1.144, 0.172, 0.161);
      for (let k = -38; k <= 38; k++) {
        const h = 1.134 + jitter(0.037) + 0.075 * Math.cos(k * 0.144);
        round(k % 4 ? 0xf9e7c8 : 0xfffbef, x + k * 0.0142, 3.465 - h / 2, 0.148 + 0.016 * Math.sin(k * 0.51), 0.004, h, 0.004, 6);
      }
      strip(x, 3.433, 0.091, 1.054, 123);
    }
  });
  for (let j = 0; j < 4; j++) {
    const z = -0.751 - j * 1.466;
    const x = -2.156;
    turned(glass, x, 0.791, z, [
      [0, 0],
      [0, 0.038],
      [0.008, 0.039],
      [0.014, 0.035],
      [0.077, 0.043],
      [0.142, 0.023],
      [0.149, 0.022],
      [0.149, 0],
    ]);
    for (let k = -2; k <= 2; k++) {
      const X = x + 0.051 * k,
        Y = 1.094 + jitter(0.043),
        Z = z + jitter(0.036);
      rod(0x384920, [x, 0.819, z], [X, Y, Z], 0.002);
      for (let l = 0; l < 7; l++)
        oval(l % 2 ? 0xdca6aa : 0xc8375a, X + 0.017 * Math.sin(0.898 * l), Y, Z + 0.017 * Math.cos(0.898 * l), 0.014, 0.018, 0.014, 8);
      oval(0xeab646, X, Y + 0.009, Z, 0.012);
    }
  }
  for (let i = 0; i < 16; i++) {
    const y = 0.084 + i * 0.163,
      z = -5.887 - i * 0.161;
    box(timber, -2.198, y / 2 + 0.041, z, 1.706, y + 0.079, 0.161, 0);
    box(cream, -2.198, y + 0.085, z, 1.712, 0.012, 0.163);
    if (i % 3 === 0) rod(brass, [-1.39, y + 0.089, z], [-1.39, y + 0.961, z], 0.019);
  }
  box(timber, -2.198, 2.582, -8.432, 1.712, 0.076, 0.125);
  rod(timber, [-1.39, 1.045, -5.887], [-1.39, 3.49, -8.302], 0.044);
  box(mirror, 0, 2.011, -8.437, 2.46, 3.29, 0.045);
  box(timber, -2.214, 3.194, -8.419, 1.749, 1.225, 0.049);
  for (let j = -1; j <= 1; j++) box(brass, -2.214 + j * 0.553, 3.203, -8.382, 0.021, 1.204, 0.018);
  for (let k = -3; k <= 3; k++) box(brass, 0.381 * k, 2.011, -8.406, 0.016, 3.29, 0.019);
  box(0x4c352d, 0, 3.793, -4.25, 4.627, 0.092, 8.49);
  // Keep the nearest chandelier readable through the ice cream window.
  for (const z of [-2.45, -4.55, -6.72]) {
    const front = z > -3;
    const arms = front ? 6 : 12;
    const x = -0.31;
    round(cream, x, 3.733, z, 0.533, 0.028);
    ring(brass, x, 3.716, z, 0.529, 0.013);
    rod(black, [x, 2.513, z], [x, 3.724, z], front ? 0.035 : 0.019);
    for (let j = 0; j < arms; j++) {
      const a = (2 * j * Math.PI) / arms,
        h = front ? 2.755 : 2.652 + (j % 2) * 0.245,
        r = front ? 0.481 : j % 2 ? 0.351 : 0.508;
      const X = x + r * Math.sin(a),
        Z = z + r * Math.cos(a);
      curve(black, front ? 0.041 : 0.018, [x, h, z], [(x + X) / 2, h - 0.184, (z + Z) / 2], [X, h - 0.141, Z], [X, h, Z]);
      round(black, X, h, Z, 0.065, 0.042, 0.071);
      oval(bulb, X, h + 0.094, Z, 0.036, 0.078, 0.036);
      if (front) continue;
      oval(glass, X, h - 0.245, Z, 0.028, 0.081, 0.028);
      rod(brass, [X, h - 0.144, Z], [X, h - 0.216, Z], 0.004);
    }
    if (front) {
      oval(black, x, 2.627, z, 0.245, 0.202, 0.245);
      ring(brass, x, 2.627, z, 0.244, 0.018);
    }
    turned(black, x, 2.382, z, [
      [0, 0],
      [0.044, 0.045],
      [0.098, 0.079],
      [0.223, 0.139],
      [0.327, 0.076],
      [0.401, 0.041],
      [0.46, 0],
    ]);
    s.room.lamps.push({ kind: 'ball', at: [x, 2.981, z], r: 0.111, lm: 1441, color: [1, 0.762, 0.532] });
  }
  for (const z of [-2.656, -5.357]) {
    vent(0.869, z, 3.747);
    speaker(-1.593, z, 3.747);
  }
  grain(s, 'walnut', 0.423);
  grain(s, 'stone', 0.235);
  return s.room;
}
