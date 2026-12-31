import { studio, finish, brass, glass, bulb } from '../kit/east.ts';
import { chrome, cream, details, mirror } from '../kit/west.ts';
import type { Interior } from '../types.ts';

export function room(): Interior {
  const s = studio('bucherer', 'Bucherer', 'w110548909', 7.2, 3.82, 7.37, 5.567552, 2.8875);
  const { at, box, round, oval, print, strip, shell, jitter, rand } = s;
  const { ring, rod } = details(s);
  const walnut = { ...finish(0xffffff, 0.27), map: 'interiors/bucherer/walnut.png' };
  const leather = finish(0xd8c7a9, 0.57),
    linen = finish(0xf0e6cf, 0.54),
    bronze = finish(0x80603c, 0.21, 0.82),
    onyx = finish(0x232226, 0.23),
    green = finish(0x15503f, 0.51);
  const dials = [0xe1d6ba, 0x122433, 0x183f3a, 0xd9dddc, 0x272528, 0x476e96].map((c) => finish(c, 0.22, 0.23));
  shell(0xe6dbca, 0xa69c8e, 0xfffaf3, [-2.78, -0.93, 1.06, 2.65], [-0.92, -3.09, -5.37, -6.8], 716);
  for (let x = -5; x <= 5; x++)
    for (let j = 0; j < 11; j++)
      box([0xd7cbb9, 0xcec2af, 0xd9d1bf][Math.floor(rand() * 3)], x * 0.65, 0.005, -0.334 - j * 0.669, 0.648, 0.01, 0.667, 0.001);
  // Each bracelet bends over a suede cushion. Watch space has the dial in XY.
  function watch(i: number, close: boolean) {
    const metal = i % 3 === 1 ? brass : chrome,
      r = 0.0215 + (i % 4) * 0.0011,
      face = dials[i % 6],
      ink = i % 6 === 0 || i % 6 === 3 ? onyx : cream;
    box(leather, 0, 0, -0.047, 0.067, 0.113, 0.073, 0.024);
    for (const t of [-1, 1]) {
      for (let k = 0; k < 7; k++) {
        const a = 0.22 * k;
        at(
          0,
          t * (0.025 + 0.031 * Math.sin(a)),
          -0.003 - 0.031 * (1 - Math.cos(a)),
          0,
          () => {
            box(i % 5 === 4 ? onyx : metal, 0, 0, 0, 0.022, 0.0064, 0.0045, 0.001);
            if (close) box(i % 2 === 0 ? brass : chrome, 0, t * 0.001, 0.0024, 0.009, 0.006, 0.001, 0.0003);
          },
          -t * a,
        );
      }
      for (const side of [-1, 1]) box(metal, 0.0113 * side, t * 0.022, 0, 0.004, 0.011, 0.007, 0.001);
    }
    at(
      0,
      0,
      0,
      0,
      () => {
        round(metal, 0, 0, 0, r + 0.002, 0.009, r + 0.002, 36);
        round(face, 0, 0.005, 0, r, 0.001, r, 36);
        round(glass, 0, 0.0076, 0, r, 0.0005, r, 36);
      },
      Math.PI / 2,
    );
    at(r + 0.003, 0, 0, 0, () => round(metal, 0, 0, 0, 0.003, 0.004, 0.003, 12), 0, Math.PI / 2);
    for (let k = 0; k < (close ? 60 : 12); k++) {
      const m = !close || k % 5 === 0;
      at(
        0,
        0,
        0.0058,
        0,
        () => box(ink, 0, r - 0.003, 0, m ? 0.00165 : 0.00038, m ? 0.0038 : 0.0013, 0.0004, 0.0001),
        0,
        (k * Math.PI) / (close ? 30 : 6),
      );
    }
    for (let k = 0; k < 2; k++)
      at(
        0,
        0,
        0.00635 + 0.0004 * k,
        0,
        () => box(ink, 0, k ? 0.007 : 0.005, 0, k ? 0.001 : 0.0015, k ? 0.017 : 0.012, 0.0003, 0.0001),
        0,
        (k ? -0.93 : 0.91) + i * 0.031,
      );
    oval(metal, 0, 0, 0.007, 0.0013, 0.0013, 0.0003, 8);
    if (close) {
      box(cream, 0.013, 0, 0.006, 0.005, 0.004, 0.0004, 0.0001);
      for (const t of [-1, 1]) box(onyx, 0.013 + t * 0.001, 0, 0.0064, 0.00044, 0.0023, 0.0003, 0);
      for (let j = -3; j <= 3; j++) box(ink, j * 0.00112, 0.008, 0.006, 0.00067, 0.0014, 0.0002, 0);
    }
  }
  function stand(i: number, level: number, close: boolean) {
    box(i % 4 ? linen : onyx, 0, 0.014, 0, 0.135, 0.028, 0.127, 0.005);
    box(bronze, 0, 0.038 + level / 2, 0, 0.019, 0.048 + level, 0.019);
    at(0, 0.107 + level, 0.018, 0, () => watch(i, close), -0.24);
    print('card', 0, 0.014, 0.0639, 0.065, 0.022);
  }
  // Two glazed window tables leave the exact door interval -1.184..-.084 clear.
  function vitrine(x: number, z: number, w: number, n: number) {
    at(x, 0, z, 0, () => {
      box(onyx, 0, 0.518, 0, w, 1.016, 0.766, 0.011);
      box(leather, 0, 0.507, 0.393, w - 0.135, 0.831, 0.022, 0.008);
      box(cream, 0, 1.049, 0, w - 0.014, 0.046, 0.749, 0.009);
      for (const t of [-1, 1]) {
        box(bronze, 0, 1.281, t * 0.376, w, 0.017, 0.014);
        box(glass, 0, 1.268, t * 0.365, w, 0.392, 0.006);
        box(glass, t * (w / 2 - 0.005), 1.268, 0, 0.008, 0.392, 0.727);
        for (const u of [-1, 1]) box(bronze, t * (w / 2 - 0.012), 1.269, u * 0.371, 0.018, 0.395, 0.016);
      }
      box(glass, 0, 1.471, 0, w, 0.013, 0.76);
      box(onyx, 0, 1.49, 0, w, 0.028, 0.773);
      strip(0, 1.437, 0.258, w - 0.074, 657);
      for (let j = 0; j < n; j++) {
        const X = ((j - (n - 1) / 2) * (w - 0.031)) / n;
        box(j % 2 ? leather : linen, X, 1.09, 0, (w - 0.031) / n - 0.016, 0.036, 0.608, 0.009);
        for (let k = -1; k <= 1; k++) at(X + 0.174 * k, 1.108, 0.159 + jitter(0.018), jitter(0.154), () => stand(j * 5 + k + 2, 0, true));
        for (let k = 0; k < 2; k++)
          at(X + 0.224 * (k - 0.5), 1.108, -0.123, jitter(0.136), () => stand(4 + j * 3 + k, 0.1 + jitter(0.021), true));
      }
      print('sign', 0, 0.954, 0.385, 0.375, 0.08);
    });
  }
  vitrine(-2.027, -0.552, 1.424, 2);
  vitrine(1.425, -0.552, 2.588, 4);
  // Walnut wall with two pairs of recesses and vertical patterned metal screens.
  box(walnut, 0, 1.909, -7.303, 7.153, 3.817, 0.124);
  for (let k = -7; k <= 7; k++) box(bronze, k * 0.45, 1.92, -7.235, 0.007, 3.78, 0.008);
  for (let k = -1; k <= 1; k++) {
    const x = 2.872 * k;
    box(onyx, x, 1.834, -7.212, 0.438, 3.309, 0.032);
    for (let j = 0; j < 21; j++)
      for (let i = -1; i <= 1; i++) {
        const X = x + 0.135 * i,
          y = 0.34 + j * 0.149;
        at(X, y, -7.19, 0, () => box(j % 2 ? bronze : brass, 0, 0, 0, 0.091, 0.091, 0.011, 0.006), 0, 0.785);
        oval(onyx, X, y, -7.181, 0.023, 0.023, 0.004, 8);
      }
  }
  for (const x of [-1.429, 1.429]) {
    box(linen, x, 1.539, -7.104, 1.738, 3.057, 0.265);
    print('card', x, 2.828, -6.969, 0.653, 0.239);
    for (const t of [-1, 1]) {
      const X = x + 0.368 * t;
      box(bronze, X, 1.757, -6.943, 0.679, 1.535, 0.048);
      box(walnut, X, 1.757, -6.915, 0.635, 1.495, 0.01);
      for (let j = 0; j < 3; j++) {
        const y = 1.089 + 0.464 * j;
        box(cream, X, y, -6.754, 0.629, 0.038, 0.301);
        strip(X, y + 0.368, -6.653, 0.544, 108);
        for (let k = -1; k <= 1; k++) at(X + 0.186 * k, y + 0.019, -6.731, jitter(0.072), () => stand(j * 3 + k + 4, 0.049, false));
      }
      for (const q of [-1, 1]) box(cream, X + 0.315 * q, 1.757, -6.737, 0.024, 1.479, 0.359);
      box(glass, X, 1.757, -6.55, 0.638, 1.492, 0.009);
    }
  }
  function chair(f: typeof green) {
    for (const t of [-1, 1]) {
      for (const q of [-1, 1]) round(bronze, 0.242 * t, 0.225, q * 0.214, 0.013, 0.43, 0.021, 10);
      box(f, 0.253 * t, 0.549, 0, 0.069, 0.296, 0.487, 0.031);
      box(bronze, 0.253 * t, 0.697, 0, 0.07, 0.013, 0.479);
    }
    box(f, 0, 0.449, 0, 0.467, 0.105, 0.467, 0.041);
    box(f, 0, 0.672, -0.228, 0.559, 0.433, 0.082, 0.037);
  }
  for (const x of [-1.49, 1.49]) {
    box(0x7e7265, x, 0.016, -5.316, 2.48, 0.012, 1.964);
    box(walnut, x, 0.795, -5.522, 1.491, 0.098, 0.732);
    box(leather, x, 0.851, -5.522, 1.348, 0.014, 0.635);
    for (const t of [-1, 1]) {
      for (const q of [-1, 1]) box(bronze, x + t * 0.669, 0.381, -5.522 + q * 0.29, 0.036, 0.729, 0.036);
      at(x + 0.363 * t, 0.022, -4.68, Math.PI + t * 0.121, () => chair(leather));
      at(x + t * 0.269, 0.858, -5.522, jitter(0.12), () => stand(t + 4, 0, false));
    }
  }
  // Large wall clock above the lounge, with a recessed dial and polished rim.
  at(-3.409, 2.467, -2.859, Math.PI / 2, () => {
    at(
      0,
      0,
      0,
      0,
      () => {
        round(chrome, 0, 0.071, 0, 0.391, 0.142, 0.382, 64);
        round(onyx, 0, 0.146, 0, 0.347, 0.008, 0.347, 64);
      },
      Math.PI / 2,
    );
    for (let i = 0; i < 60; i++)
      at(0, 0, 0.155, 0, () => box(cream, 0, 0.303, 0, i % 5 ? 0.004 : 0.013, i % 5 ? 0.016 : 0.044, 0.007), 0, (i * Math.PI) / 30);
    for (const a of [-1.095, 0.836]) at(0, 0, 0.164, 0, () => box(brass, 0, 0.114, 0, 0.014, 0.275, 0.009), 0, a);
  });
  // Tall individual glass vitrines between the armchairs and rear displays.
  for (const X of [-2.807, -2.213]) {
    for (const t of [-1, 1]) for (const q of [-1, 1]) box(bronze, X + t * 0.217, 0.633, -4.127 + q * 0.221, 0.032, 1.246, 0.032);
    box(walnut, X, 1.278, -4.127, 0.524, 0.044, 0.509);
    box(glass, X, 1.535, -4.127, 0.495, 0.465, 0.49);
    box(brass, X, 1.783, -4.127, 0.511, 0.022, 0.513);
    strip(X, 1.739, -4.034, 0.413, 115);
    at(X, 1.3, -4.123, 0.287, () => stand(5, 0.081, false));
  }
  // Green lounge at left and dark mirrored display wall at right.
  box(walnut, -3.515, 1.909, -3.523, 0.15, 3.814, 6.951);
  for (const t of [-1, 1]) at(-2.922, 0.01, -2.817 + t * 0.77, t > 0 ? 2.858 : 0.26, () => chair(green));
  box(walnut, -2.944, 0.533, -2.817, 0.606, 0.041, 0.605);
  for (const t of [-1, 1]) for (const q of [-1, 1]) box(bronze, -2.944 + t * 0.273, 0.262, -2.817 + q * 0.273, 0.02, 0.504, 0.02);
  for (let j = 0; j < 4; j++)
    at(3.521, 0, -1.98 - 1.445 * j, -Math.PI / 2, () => {
      box(mirror, 0, 1.909, 0, 1.422, 3.814, 0.094);
      box(onyx, 0, 0.621, 0.224, 1.371, 1.214, 0.365);
      box(glass, 0, 1.514, 0.42, 1.342, 0.571, 0.008);
      box(cream, 0, 1.819, 0.231, 1.371, 0.04, 0.389);
      strip(0, 1.773, 0.33, 1.218, 211);
      for (let k = -2; k <= 2; k++) at(k * 0.231, 1.228, 0.227, jitter(0.18), () => stand(9 + j + k, (j % 2) * 0.044, false));
    });
  // Dark marble pedestal and a low, irregular arrangement of cut flowers.
  round(onyx, 0.25, 0.432, -3.17, 0.202, 0.844, 0.153, 44);
  round(green, 0.25, 0.884, -3.17, 0.705, 0.06, 0.705, 64);
  ring(bronze, 0.25, 0.886, -3.17, 0.706, 0.005);
  round(bronze, 0.25, 0.985, -3.17, 0.102, 0.142, 0.226, 40);
  for (let j = 0; j < 45; j++) {
    const a = j * 2.39996,
      r = 0.056 * Math.sqrt(j),
      x = 0.25 + r * Math.cos(a),
      z = -3.17 + r * Math.sin(a),
      y = 1.371 - 0.45 * r + jitter(0.072);
    rod(0x345029, [0.25, 1.028, -3.17], [x, y, z], 0.005);
    for (let k = 0; k < 3; k++)
      at(
        0.25 + 0.851 * (x - 0.25),
        y - 0.062 - k * 0.018,
        -3.17 + 0.851 * (z + 3.17),
        a + 0.714 * k,
        () => oval(0x335e32, 0, 0, 0, 0.045, 0.011, 0.097, 8),
        jitter(0.44),
      );
    const f = [0xf9ded0, 0xf5f0dd, 0xe8adb4][j % 3];
    for (let k = 0; k < 9; k++) at(x, y, z, k * 2.4, () => oval(f, 0.012, (0.008 * k) / 9, 0.009, 0.014, 0.028, 0.029, 8), 0.44);
  }
  for (const z of [-2.84, -5.14]) {
    box(onyx, 0, 3.787, z, 5.788, 0.039, 0.039);
    for (let i = -3; i <= 3; i++) {
      round(onyx, i * 0.813, 3.676, z, 0.064, 0.174);
      round(bulb, i * 0.813, 3.586, z, 0.048, 0.006);
    }
  }
  return s.room;
}
