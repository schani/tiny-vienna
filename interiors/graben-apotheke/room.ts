import { panels } from '../kit/eastPrint.ts';
import { grain } from '../kit/westFit.ts';
import { CylinderGeometry, Matrix4 } from 'three';
import { studio, finish, brass, bulb, till } from '../kit/east.ts';
import { cream, details } from '../kit/west.ts';
import { vessels } from '../kit/westVessels.ts';
import { glass } from '../kit/westFit.ts';
import type { Interior } from '../types.ts';

// The black bear pharmacy. Viewed down the narrow opening between the returns.
export function room(): Interior {
  const s = studio(
    'graben-apotheke',
    'Graben-Apotheke "Zum schwarzen Bären"',
    'r2480129',
    3.98,
    3.61,
    Math.fround(6.9),
    3.176713,
    3.3,
    0.02,
  );
  const { at, box, print, oval, round, shell, strip, rand, jitter } = s;
  const { ring, rod, curve } = details(s);
  const { jar } = vessels(s);
  const walnut = { ...finish(0xffffff, 0.19), map: 'interiors/graben-apotheke/burl.png' };
  const black = finish(0x201817, 0.14),
    bronze = finish(0x936035, 0.37, 0.63),
    stone = finish(0x473831, 0.27);
  const teal = 0x4dafa9;
  shell(teal, 0xc4b39f, 0xcdbda1, [-0.92, 0.92], [-1.27, -2.63, -4.08, -5.77], 352);
  for (let i = 0; i < 22; i++) round(bulb, 0, 3.604, -0.156 - i * 0.312, 0.018, 0.01, 0.018, 10);
  for (const t of [-1, 1]) {
    for (let j = 0; j < 3; j++) box(cream, t * (1.95 - j * 0.037), 3.469 + j * 0.052, -3.451, 0.078, 0.052, 6.898);
    if (t === 1) box(cream, 0, 3.469, -6.866, 3.84, 0.063, 0.061);
  }
  function medicine(i: number, w = 0.083, h = 0.171) {
    box(cream, 0, h / 2, 0, w, h, 0.072, 0.003);
    box([0xb65341, 0x728653, 0x3f92a3][i % 3], 0, h * 0.23, 0, w + 0.001, h * 0.071, 0.073, 0.001);
    print('pack' + i, 0, h * 0.636, 0.0364, w * 0.965, h * 0.581);
  }
  // Leave the city door at x = 0.799..1.588 free of display furniture.
  const caseX = (t: number) => (t < 0 ? -1.201 : 0.29);
  // The modern products behind the curved street display glass.
  for (const t of [-1, 1]) {
    const x = caseX(t),
      z = -0.631;
    round(stone, x, 0.233, z, 0.441, 0.466, 0.441, 64);
    round(bronze, x, 0.474, z, 0.443, 0.016, 0.443, 64);
    round(walnut, x, 2.811, z, 0.443, 0.114, 0.443, 64);
    round(cream, x, 2.747, z, 0.428, 0.014, 0.428, 64);
    const geometry = new CylinderGeometry(0.427, 0.427, 2.254, 112, 1, true, -Math.PI * 0.52, Math.PI * 1.04);
    s.room.things.push({ geometry, places: [new Matrix4().makeTranslation(x, 1.611, z)], surface: glass });
    for (let k = 0; k < 6; k++) {
      const a = (k - 2.5) * 0.162;
      const X = x + 0.429 * Math.sin(a),
        Z = z + 0.429 * Math.cos(a);
      if (k === 0 || k === 5) rod(brass, [X, 0.482, Z], [X, 2.74, Z], 0.005);
    }
    for (let l = 0; l < 5; l++) {
      const y = 0.514 + 0.427 * l;
      round(glass, x, y, z, 0.405, 0.013, 0.405, 48);
      ring(bronze, x, y, z, 0.402, 0.005);
      if (t < 0 && l === 2) {
        for (let k = -2; k <= 2; k++)
          jar(x + Math.sin(0.592 * k) * 0.283, y + 0.0065, z + Math.cos(0.592 * k) * 0.283, (k + 4) % 6, true, k * 0.592);
      } else
        for (let j = -2; j <= 2; j++) {
          const a = j * 0.515;
          at(x + 0.284 * Math.sin(a), y + 0.0065, z + 0.284 * Math.cos(a), a + jitter(0.043), () => {
            if ((j + l + 2) % 3 === 0) {
              round(cream, 0, 0.049, 0, 0.054, 0.098);
              round(0x449f9d, 0, 0.105, 0, 0.055, 0.014);
              print('pack' + l, 0, 0.05, 0.055, 0.077, 0.072);
            } else medicine((l + j + 6) % 6, 0.092, 0.153 + 0.062 * rand());
          });
        }
      for (let j = -1; j <= 1; j++) at(x + 0.136 * j, y + 0.0065, z - 0.096, jitter(0.146), () => medicine((l + 1) % 6, 0.11, 0.251));
      strip(x, y + 0.327, z + 0.195, 0.481, 53);
    }
    box(stone, t * 1.792, 1.414, -0.489, 0.286, 2.828, 0.816);
    for (let k = -2; k <= 2; k++) box(brass, t * 1.792 + k * 0.044, 1.438, -0.075, 0.009, 2.442, 0.009);
    for (const a of [-1, 1]) rod(bronze, [x + 0.427 * a, 0.482, z], [x + 0.427 * a, 2.74, z], 0.012);
  }
  // The photographed right-hand campaign covers much of its case. A drawn
  // typographic panel leaves the lower two product shelves visible.
  box(cream, caseX(1), 1.924, -0.184, 0.572, 1.313, 0.014);
  panels(s, 'herbs', 2, 3, caseX(1), 1.924, -0.176, 0.568, 1.309);
  for (const t of [-1, 1]) rod(brass, [caseX(1) + t * 0.244, 2.575, -0.182], [caseX(1) + t * 0.244, 2.863, -0.217], 0.005);
  box(stone, 0, 2.988, -0.621, 3.76, 0.244, 0.824);
  panels(s, 'sign', 2, 1, 0, 2.991, -0.208, 0.838, 0.229);
  // A luminous turquoise cornice and paired white diffusion panels.
  for (const t of [-1, 1]) {
    box(0x68b9b5, t * 1.869, 3.145, -3.866, 0.219, 0.546, 5.918);
    box(cream, t * 1.753, 3.425, -3.866, 0.033, 0.031, 5.918);
    at(t * 1.674, 3.365, -3.86, Math.PI / 2, () => strip(0, 0, 0, 5.552, 547));
    box(bulb, caseX(t), 2.696, -0.51, 0.464, 0.016, 0.181);
    box(bronze, caseX(t), 0.419, -0.184, 0.496, 0.047, 0.016);
  }
  // Old polished stock presses, rows of brass knobs on the lower drawers.
  function press() {
    box(walnut, 0, 1.412, -0.183, 1.462, 2.804, 0.074);
    box(walnut, 0, 0.515, 0.011, 1.458, 1.01, 0.303);
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 6; j++) {
        const x = i * 0.274,
          y = 0.15 + j * 0.145;
        box(walnut, x, y, 0.18, 0.266, 0.137, 0.031, 0.006);
        box(bronze, x, y + 0.017, 0.197, 0.104, 0.048, 0.006);
        box(cream, x, y + 0.017, 0.201, 0.088, 0.032, 0.002, 0.001);
        oval(brass, x, y - 0.026, 0.212, 0.015);
      }
    for (const t of [-1, 1]) {
      box(walnut, t * 0.689, 1.889, 0.006, 0.081, 1.772, 0.327);
      for (let k = -1; k <= 1; k++) round(bronze, t * 0.689 + k * 0.017, 1.909, 0.173, 0.005, 1.631, 0.005, 8);
      for (const y of [1.078, 2.643]) box(walnut, t * 0.689, y, 0.024, 0.133, 0.071, 0.368);
    }
    for (let l = 0; l < 5; l++) {
      const y = 1.089 + 0.317 * l;
      box(l ? glass : walnut, 0, y, 0.006, 1.292, 0.018, 0.29);
      box(bronze, 0, y, 0.153, 1.292, 0.008, 0.009);
    }
    for (let j = 0; j < 3; j++) box(j === 1 ? bronze : walnut, 0, 2.704 + j * 0.042, 0.008, 1.462, 0.042, 0.376 + j * 0.029);
  }
  for (const t of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const z = -1.924 - j * 1.515;
      at(t * 1.757, 0, z, (-t * Math.PI) / 2, press);
      for (let k = 0; k < 5; k++) {
        const ceramic = (j + k) % 3 !== 0;
        const n = ceramic ? 8 : 10;
        for (let l = 0; l < n; l++) {
          if (rand() < 0.057) continue;
          const Z = z + (l - (n - 1) / 2) * (ceramic ? 0.155 : 0.124),
            X = t * 1.744 + jitter(0.007);
          // Bottle labels follow the face of each cabinet via the yaw argument.
          jar(X, 1.098 + k * 0.317, Z, (l + k) % 6, ceramic, (-t * Math.PI) / 2);
        }
      }
    }
  for (const t of [-1, 1]) {
    const x = t * 0.963;
    at(x, 0, -6.655, 0, press);
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 8; k++) jar(x + (k - 3.5) * 0.155, 1.098 + j * 0.317, -6.64 + jitter(0.025), (k + j) % 6, true);
  }
  // The historic central bay, framed between the two modern street vitrines.
  const X = -0.757,
    Z = -2.418;
  at(X, 0, Z, 0, press);
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 8; k++) {
      if (j >= 3 && k > 1 && k < 6) continue;
      jar(X + (k - 3.5) * 0.155, 1.098 + j * 0.317, Z + 0.042 + jitter(0.016), (j + k) % 6, j !== 0);
    }
  for (let j = 1; j < 6; j++) strip(X, 1.067 + j * 0.317, Z + 0.188, 1.244, 64);
  box(walnut, X, 2.316, Z + 0.201, 0.611, 0.641, 0.114, 0.021);
  at(X, 2.327, Z + 0.261, 0, () => {
    oval(bronze, 0, 0, 0, 0.271, 0.271, 0.059, 48);
    s.disc('clock', 0, 0, 0.06, 0.217);
    oval(brass, 0, 0, 0.079, 0.017, 0.017, 0.008);
  });
  ring(brass, X, 2.327, Z + 0.319, 0.225, 0.014, 0, 64);
  ring(bronze, X, 2.327, Z + 0.305, 0.249, 0.011, 0, 64);
  for (const t of [-1, 1]) {
    rod(black, [X, 2.327, Z + 0.327], [X + t * (t > 0 ? 0.138 : 0.094), 2.421, Z + 0.327], 0.008, 0.003);
    for (const u of [-1, 1]) {
      const dx = X + t * 0.237,
        dy = 2.327 + u * 0.232;
      curve(
        brass,
        0.011,
        [X + t * 0.066, dy + u * 0.062, Z + 0.283],
        [dx, dy + u * 0.049, Z + 0.285],
        [dx + t * 0.044, dy, Z + 0.284],
        [dx, dy - u * 0.063, Z + 0.286],
        [dx - t * 0.032, dy, Z + 0.286],
        [dx, dy + 0.013 * u, Z + 0.286],
      );
      for (let i = 1; i < 6; i++) oval(bronze, dx - t * i * 0.027, dy + u * (0.028 - 0.009 * i), Z + 0.273, 0.014, 0.028, 0.014);
    }
  }
  for (let j = 0; j < 34; j++) {
    const a = (j * Math.PI) / 17;
    oval(brass, X + Math.sin(a) * 0.246, 2.327 + Math.cos(a) * 0.246, Z + 0.314, 0.008);
  }
  for (const t of [-1, 1]) {
    for (let k = 0; k < 2; k++) box(bronze, t * 1.779, 3.193 + k * 0.126, -3.91, 0.05, 0.019, 5.755);
  }
  for (let i = -3; i <= 3; i++)
    for (let j = 0; j < 11; j++)
      box([0x927866, 0xab9480, 0x997e67][(i + j + 3) % 3], i * 0.56, 0.002, -0.314 - j * 0.627, 0.558, 0.004, 0.625, 0.001);
  for (const l of s.room.lamps)
    if (l.kind === 'disc') {
      l.beam = 34;
      l.color = [1, 0.774, 0.53];
    }
  // Glass transaction wings and the two staggered terminals.
  for (const t of [-1, 1]) {
    const x = t * 1.019,
      z = t > 0 ? -2.586 : -4.166;
    box(walnut, x, 0.516, z, 1.009, 1.032, 0.816, 0.017);
    box(black, x, 0.106, z, 1.046, 0.096, 0.835);
    box(glass, x, 1.059, z, 1.101, 0.054, 0.92);
    round({ ...glass, color: [0.34, 0.91, 0.83] }, x - t * 0.416, 1.099, z + 0.371, 0.311, 0.017);
    till(s, x - 0.035, 1.086, z - 0.072);
    for (let j = -1; j <= 1; j++) at(x - 0.278 + 0.106 * j, 1.086, z + 0.291, jitter(0.085), () => medicine((j + 3) % 6, 0.092, 0.144));
    box(walnut, x, 0.585, z + 0.418, 0.858, 0.538, 0.018);
    panels(s, 'sign', 2, 1, x, 0.661, z + 0.428, 0.734, 0.212);
  }
  // Fluted vestibule returns and an inset product notice at the door.
  for (const t of [-1, 1]) {
    at(t * 1.646, 0, -0.486, (-t * Math.PI) / 2, () => {
      for (let j = -5; j <= 5; j++) box(bronze, j * 0.072, 1.414, 0.004, 0.011, 2.792, 0.009, 0.002);
      for (let j = 0; j < 6; j++) box(black, 0, 0.107 + j * 0.526, 0.011, 0.806, 0.01, 0.007, 0);
      if (t === 1) {
        box(brass, 0, 1.654, 0.023, 0.544, 1.024, 0.023);
        box(walnut, 0, 1.654, 0.037, 0.509, 0.99, 0.009);
        panels(s, 'sign', 2, 1, 0, 2.038, 0.043, 0.47, 0.137);
        for (let j = 0; j < 2; j++)
          for (let k = 0; k < 3; k++) print('pack' + (j * 3 + k), (j - 0.5) * 0.229, 1.32 + k * 0.252, 0.043, 0.204, 0.227);
        strip(0, 2.215, 0.114, 0.51, 71);
      }
    });
    const x = caseX(t);
    for (let j = -15; j <= 15; j++) {
      const a = j * 0.098;
      at(x + Math.sin(a) * 0.442, 0.225, -0.631 + Math.cos(a) * 0.442, a, () =>
        box(j % 4 ? black : bronze, 0, 0, 0, 0.009, 0.427, 0.008, 0.002),
      );
    }
    ring(bronze, x, 0.044, -0.631, 0.441, 0.01);
    ring(brass, x, 2.796, -0.631, 0.443, 0.006);
    for (let j = 0; j < 3; j++) box(bronze, t * (0.952 + j * 0.263), 2.988, -0.205, 0.012, 0.226, 0.012);
  }
  for (const y of [2.878, 3.098]) box(brass, 0, y, -0.205, 3.722, 0.012, 0.01);
  for (const x of [-0.95, 0.95]) {
    round(cream, x, 3.591, -0.331, 0.096, 0.038);
    round(bronze, x, 3.558, -0.331, 0.076, 0.029);
    oval(black, x, 3.539, -0.331, 0.061, 0.051, 0.061);
  }
  grain(s, 'burl', 0.128);
  return s.room;
}
