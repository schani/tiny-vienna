import { CylinderGeometry, Matrix4 } from 'three';
import { studio, finish, glass, brass, bulb, till } from '../kit/east.ts';
import { cream, details } from '../kit/west.ts';
import { vessels } from '../kit/westVessels.ts';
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
  shell(teal, 0xc4b39f, 0xfff5e1, [-0.92, 0.92], [-1.27, -2.63, -4.08, -5.77], 676);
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
  const caseX = (t: number) => (t < 0 ? -1.201 : 0.242);
  // The modern products behind the curved street display glass.
  for (const t of [-1, 1]) {
    const x = caseX(t),
      z = -0.631;
    round(stone, x, 0.233, z, 0.441, 0.466, 0.441, 64);
    round(bronze, x, 0.474, z, 0.443, 0.016, 0.443, 64);
    round(walnut, x, 2.811, z, 0.443, 0.114, 0.443, 64);
    round(cream, x, 2.747, z, 0.428, 0.014, 0.428, 64);
    const geometry = new CylinderGeometry(0.427, 0.427, 2.254, 64, 1, true, -Math.PI * 0.52, Math.PI * 1.04);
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
      strip(x, y + 0.327, z + 0.195, 0.481, 166);
    }
    box(stone, t * 1.792, 1.414, -0.489, 0.286, 2.828, 0.816);
    for (let k = -2; k <= 2; k++) box(brass, t * 1.792 + k * 0.044, 1.438, -0.075, 0.009, 2.442, 0.009);
    for (const a of [-1, 1]) rod(bronze, [x + 0.427 * a, 0.482, z], [x + 0.427 * a, 2.74, z], 0.012);
  }
  // The photographed right-hand campaign covers much of its case. A drawn
  // typographic panel leaves the lower two product shelves visible.
  box(cream, caseX(1), 1.924, -0.184, 0.572, 1.313, 0.014);
  print('sign', caseX(1), 2.417, -0.176, 0.543, 0.155);
  for (let k = 0; k < 3; k++) {
    const x = caseX(1) + 0.177 * (k - 1);
    box(teal, x, 1.707, -0.175, 0.124, 0.554, 0.003, 0.001);
    print('pack' + (1 + k), x, 1.74, -0.173, 0.121, 0.235);
    for (let j = 0; j < 5; j++) oval(k === 1 ? bronze : teal, x + jitter(0.043), 1.95 + j * 0.068, -0.171, 0.022, 0.021, 0.002);
  }
  box(stone, 0, 2.988, -0.621, 3.76, 0.244, 0.824);
  print('sign', 0, 2.991, -0.208, 0.838, 0.229);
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
  // Central clock with a turned brass bezel and carved scrolls.
  box(walnut, 0, 1.42, -6.624, 0.458, 2.81, 0.463);
  box(teal, 0, 1.356, -6.386, 0.381, 1.057, 0.018);
  oval(bronze, 0, 2.296, -6.32, 0.276, 0.276, 0.071, 32);
  oval(cream, 0, 2.296, -6.249, 0.203, 0.203, 0.019, 40);
  ring(brass, 0, 2.296, -6.239, 0.212, 0.016, 0, 48);
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    rod(
      black,
      [0.158 * Math.sin(a), 2.296 + 0.158 * Math.cos(a), -6.232],
      [0.187 * Math.sin(a), 2.296 + 0.187 * Math.cos(a), -6.232],
      0.006,
    );
  }
  for (const t of [-1, 1]) {
    rod(black, [0, 2.296, -6.224], [t * 0.12, 2.381, -6.224], t > 0 ? 0.005 : 0.008);
    curve(
      brass,
      0.006,
      [0, 1.964, -6.339],
      [t * 0.193, 2.02, -6.339],
      [t * 0.236, 1.944, -6.339],
      [t * 0.148, 1.927, -6.339],
      [t * 0.166, 1.969, -6.339],
    );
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
    print('sign', x, 0.661, z + 0.428, 0.734, 0.212);
  }
  return s.room;
}
