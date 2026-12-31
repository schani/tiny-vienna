import { grain } from '../kit/westFit.ts';
import { studio, finish, brass, bulb } from '../kit/east.ts';
import { chrome, cream, details, mirror } from '../kit/west.ts';
import { glass, pane, ceiling } from '../kit/westFit.ts';
import type { Interior } from '../types.ts';

export function room(): Interior {
  const s = studio('bucherer', 'Bucherer', 'w110548909', 7.2, 3.82, 7.37, 5.567552, 2.8875);
  const { at, box, round, oval, print, strip, shell, jitter, rand } = s;
  const { ring, rod, turned } = details(s);
  const walnut = { ...finish(0xffffff, 0.27), map: 'interiors/bucherer/walnut.png' };
  const leather = finish(0xd8c7a9, 0.57),
    linen = finish(0xf0e6cf, 0.54),
    bronze = finish(0x80603c, 0.21, 0.82),
    onyx = finish(0x232226, 0.23),
    green = finish(0x15503f, 0.51);
  const dials = [0xe1d6ba, 0x122433, 0x183f3a, 0xd9dddc, 0x272528, 0x476e96].map((c) => finish(c, 0.22, 0.23));
  shell(0xab9984, 0x74563c, 0xa28d77, [], []);
  ceiling(s, [-0.95, -3.99, -6.41], 550, 0x716254);
  for (let x = -5; x <= 5; x++)
    for (let j = 0; j < 11; j++)
      box([0xb49e83, 0xbea687, 0xb79b7c][Math.floor(rand() * 3)], x * 0.65, 0.005, -0.334 - j * 0.669, 0.648, 0.01, 0.667, 0.001);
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
  // Velvet necklace forms, a drop and two strings of individually set stones.
  function bust(x: number, y: number, z: number, i: number) {
    const f = i % 2 ? green : onyx;
    box(bronze, x, y + 0.016, z, 0.318, 0.032, 0.248);
    round(f, x, y + 0.084, z, 0.112, 0.105, 0.087);
    oval(f, x, y + 0.22, z, 0.156, 0.173, 0.105, 28);
    oval(f, x, y + 0.303, z, 0.211, 0.085, 0.083, 24);
    turned(
      f,
      x,
      y,
      z,
      [
        [0.308, 0.102],
        [0.389, 0.081],
        [0.446, 0.074],
        [0.463, 0.082],
        [0.476, 0.078],
        [0.486, 0],
      ],
      32,
    );
    for (let k = 0; k < 2; k++)
      for (let j = -23; j <= 23; j++) {
        const t = j / 23,
          xx = x + t * 0.119,
          yy = y + 0.185 + k * 0.039 + t * t * 0.168;
        const zz = z + Math.sqrt(Math.max(0.002, 0.0112 * (1 - ((t * 0.119) / 0.156) ** 2 - ((yy - y - 0.22) / 0.173) ** 2)));
        oval(k ? brass : cream, xx, yy, zz + 0.008, 0.0053, 0.0053, 0.0053, 8);
      }
    oval(brass, x, y + 0.156, z + 0.112, 0.021, 0.032, 0.01);
    oval(i ? dials[5] : dials[2], x, y + 0.156, z + 0.121, 0.015, 0.026, 0.006);
  }
  // Interlace two sets of straps over and under one another at the crossings.
  function weave(x: number, y: number, z: number, n: number, m: number) {
    const step = 0.042;
    box(onyx, x, y, z - 0.012, n * step, m * step, 0.016, 0);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const X = x + (i - (n - 1) / 2) * step,
          Y = y + (j - (m - 1) / 2) * step;
        const a = (i + j) % 2 ? 1 : -1;
        at(X, Y, z, 0, () => box(bronze, 0, 0, 0, 0.019, step + 0.001, 0.003, 0), a * 0.182);
        at(X, Y, z, 0, () => box(brass, 0, 0, 0, step + 0.001, 0.016, 0.003, 0), 0, 0);
        oval(i % 3 ? brass : bronze, X, Y, z + 0.005, 0.004, 0.004, 0.0025, 6);
      }
  }
  // Keep the door interval -1.184..-.084 clear.
  function vitrine(x: number, w: number, n: number) {
    const z = -0.448;
    box(onyx, x, 0.518, z, w, 1.016, 0.766, 0.011);
    box(walnut, x, 0.52, z + 0.393, w - 0.123, 0.793, 0.023, 0.008);
    for (let j = 0; j < n; j++) {
      const X = x + ((j - (n - 1) / 2) * w) / n;
      box(leather, X, 0.51, z + 0.412, w / n - 0.076, 0.746, 0.021, 0.009);
      for (const t of [-1, 1]) box(bronze, X + (t * (w / n - 0.111)) / 2, 0.51, z + 0.424, 0.007, 0.711, 0.003, 0);
    }
    print('sign', x, 0.967, z + 0.385, 0.422, 0.082);
    box(cream, x, 1.049, z, w - 0.014, 0.046, 0.749, 0.009);
    // The outer glazing is supplied by the city at z=0.
    for (const t of [-1, 1]) {
      at(x + (t * w) / 2, 0.513, z, (t * Math.PI) / 2, () => {
        box(walnut, 0, 0, 0.004, 0.71, 0.936, 0.008);
        for (let j = -6; j <= 6; j++) box(bronze, j * 0.051, 0, 0.011, 0.009, 0.879, 0.008, 0.002);
        box(onyx, 0, 0, 0.024, 0.435, 0.146, 0.017);
        print('sign', 0, 0, 0.034, 0.389, 0.092);
      });
    }

    // Walnut and bronze surround a recessed leather back. The door
    // between cabinets retains a clear view into the sales room.
    box(walnut, x, 1.596, z - 0.332, w, 1.079, 0.046);
    const lining = finish(0x81644e, 0.79);
    for (let j = 0; j < n; j++) {
      const X = x + ((j - (n - 1) / 2) * w) / n;
      box(lining, X, 1.596, z - 0.303, w / n - 0.017, 1.033, 0.018, 0.008);
      if (j) box(bronze, X - w / (2 * n), 1.596, z - 0.298, 0.009, 1.036, 0.012);
    }
    for (const t of [-1, 1]) {
      pane(s, x + (t * w) / 2, 1.6, z, 0.73, 1.052, Math.PI / 2);
      for (const q of [-1, 1]) box(bronze, x + t * (w / 2 - 0.008), 1.6, z + q * 0.365, 0.016, 1.054, 0.016);
      box(brass, x, 1.45, z + t * 0.365, w, 0.011, 0.011);
    }
    box(onyx, x, 2.157, z, w, 0.066, 0.771);
    box(brass, x, 2.119, z, w - 0.017, 0.011, 0.756);
    strip(x, 2.088, z + 0.171, w - 0.074, 485);
    strip(x, 1.435, z + 0.267, w - 0.093, 231);
    for (let j = 0; j < n; j++) {
      const X = x + ((j - (n - 1) / 2) * w) / n;
      box(j % 2 ? leather : linen, X, 1.09, z, w / n - 0.044, 0.036, 0.608, 0.009);
      for (let k = -1; k <= 1; k++) at(X + 0.176 * k, 1.108, z + 0.201 + jitter(0.018), jitter(0.154), () => stand(j * 5 + k + 2, 0, true));
      for (let k = 0; k < 2; k++)
        at(X + 0.224 * (k - 0.5), 1.108, z - 0.123, jitter(0.136), () => stand(4 + j * 3 + k, 0.1 + jitter(0.021), false));
      const y = 1.476 + (j % 2) * 0.061;
      box(onyx, X, y, z, w / n - 0.025, 0.042, 0.469, 0.01);
      box(brass, X, y + 0.02, z, w / n - 0.024, 0.006, 0.468);
      for (const t of [-1, 1]) round(bronze, X + t * 0.241, (1.108 + y) / 2, z - 0.012, 0.012, y - 1.108);
      if (j === 0 || j === 2) bust(X, y + 0.023, z - 0.015, j + (x < 0 ? 1 : 0));
      else
        for (let k = -1; k <= 1; k++)
          at(X + 0.183 * k, y + 0.023, z + 0.066 + jitter(0.026), jitter(0.23), () =>
            stand(j * 4 + k, 0.086 + (1 - Math.abs(k)) * 0.153, true),
          );
    }
  }
  vitrine(-2.027, 1.424, 2);
  vitrine(1.425, 2.588, 4);
  for (const x of [-2.38, 0.455, 1.749]) {
    weave(x, 1.263, -0.851, 13, 59);
    for (const t of [-1, 1]) box(bronze, x + t * 0.277, 1.262, -0.854, 0.009, 2.507, 0.035);
    box(brass, x, 2.507, -0.854, 0.561, 0.011, 0.033);
  }
  for (const t of [-1, 1]) {
    const x = t * 2.492;
    round(bronze, x, 0.044, -1.267, 0.219, 0.068);
    round(brass, x, 1.328, -1.267, 0.014, 2.503);
    round({ ...leather, glow: [0.83, 0.502, 0.23] }, x, 2.562, -1.267, 0.284, 0.379, 0.231, 48);
    for (const y of [2.377, 2.742]) ring(brass, x, y, -1.267, y < 2.5 ? 0.284 : 0.232, 0.006);
    round(bulb, x, 2.369, -1.267, 0.252, 0.008);
    s.room.lamps.push({ kind: 'disc', at: [x, 2.353, -1.267], to: [0, -1, 0], beam: 48, lm: 338, r: 0.214, color: [1, 0.643, 0.327] });
  }
  // Silk wall panels between fine gilded battens on the returns.
  for (const t of [-1, 1])
    at(t * 3.414, 0, -0.619, (-t * Math.PI) / 2, () => {
      box(walnut, 0, 1.909, 0, 1.204, 3.817, 0.044);
      for (let k = -10; k <= 10; k++) box(k % 4 ? bronze : brass, 0.055 * k, 1.909, 0.032, 0.014, 3.792, 0.02);
      box(onyx, 0, 1.716, 0.057, 0.868, 1.352, 0.029);
      print('card', 0, 1.233, 0.073, 0.661, 0.241);
      at(
        0,
        1.921,
        0.094,
        0,
        () => {
          round(brass, 0, 0, 0, 0.316, 0.039, 0.316, 64);
          round(dials[t > 0 ? 1 : 2], 0, 0.024, 0, 0.294, 0.012, 0.294, 64);
        },
        Math.PI / 2,
      );
      for (let j = 0; j < 60; j++)
        at(0, 1.921, 0.128, 0, () => box(cream, 0, 0.254, 0, j % 5 ? 0.004 : 0.014, j % 5 ? 0.017 : 0.042, 0.005), 0, (j * Math.PI) / 30);
      for (const a of [-0.947, 0.922]) at(0, 1.921, 0.137, 0, () => box(brass, 0, 0.094, 0, 0.014, 0.227, 0.006), 0, a);
      strip(0, 2.433, 0.229, 0.695, 132);
    });
  // A group of pendants above the consultation table.
  for (let j = -2; j <= 2; j++) {
    const x = 0.28 + j * 0.352,
      z = -3.275 + Math.cos(j) * 0.38,
      y = 2.315 + 0.096 * (j + 2);
    rod(bronze, [x, 3.815, z], [x, y, z], 0.006);
    round(brass, x, y + 0.088, z, 0.042, 0.123);
    oval({ ...cream, glow: [2.9, 1.818, 0.821] }, x, y - 0.053, z, 0.111, 0.126, 0.111, 20);
    ring(brass, x, y - 0.052, z, 0.112, 0.005);
    s.room.lamps.push({ kind: 'ball', at: [x, y - 0.207, z], r: 0.025, lm: 105, color: [1, 0.706, 0.412] });
  }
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
      pane(s, X, 1.757, -6.55, 0.638, 1.492);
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
  for (const X of [-2.231, -1.604]) {
    for (const t of [-1, 1]) for (const q of [-1, 1]) box(walnut, X + t * 0.217, 0.633, -2.29 + q * 0.221, 0.049, 1.246, 0.049);
    box(walnut, X, 1.278, -2.29, 0.524, 0.044, 0.509);
    box(glass, X, 1.535, -2.29, 0.495, 0.465, 0.49);
    box(brass, X, 1.783, -2.29, 0.511, 0.022, 0.513);
    strip(X, 1.739, -2.19, 0.413, 115);
    at(X, 1.3, -2.29, 0.287, () => stand(5, 0.081, false));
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
  at(1.249, 0.01, -2.392, -0.53, () => chair(green));
  at(2.418, 0.01, -3.151, -1.16, () => chair(leather));
  for (let j = 0; j < 4; j++) for (const t of [-1, 1]) box(bronze, t * 3.434, 1.906, -0.28 - j * 1.025, 0.013, 3.789, 0.021);
  grain(s, 'walnut', 0.128);
  return s.room;
}
