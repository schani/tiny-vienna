import { panels } from '../kit/eastPrint.ts';
import { TorusGeometry } from 'three';
import { fittings, veneer } from '../kit/eastFit.ts';
import { studio, finish, brass, bulb, till } from '../kit/east.ts';

export function room() {
  const s = studio('feldapotheke', 'Alte Feldapotheke', 'w93793263', 5.39, 3.36, 6.21, 4.78796, 2.8875);
  const { box, round, at, oval, print, rand, jitter, strip } = s;
  const walnut = veneer(0x613521),
    alder = veneer(0xb78454),
    enamel = finish(0xfff8e4, 0.17),
    amber = finish(0x5a2a0b, 0.16),
    stone = finish(0x242327, 0.24);
  const palettes = [0xc9a764, 0xf48454, 0x9f2339, 0x2271aa, 0x588678, 0x819d39];
  s.shell(0xe6dfcc, 0xc5bdb0, 0xfff9ed, [-1.77, -0.42, 0.92, 1.92], [-0.42, -2.77, -4.98], 570);
  for (const x of [-1.29, 1.29])
    for (const z of [-1.87, -4.19]) {
      for (const end of [-1, 1]) round(0x989484, x + end * 0.56, 3.235, z, 0.009, 0.25);
      box(0xaba696, x, 3.09, z, 1.34, 0.045, 0.185);
      box(bulb, x, 3.03, z, 1.326, 0.075, 0.179, 0.013);
      strip(x, 2.966, z, 1.32, 463);
    }
  function bottle(i: number, jar: boolean) {
    const f = jar ? enamel : amber;
    round(f, 0, 0.066, 0, 0.049, 0.132, 0.049, 20);
    round(f, 0, 0.142, 0, 0.049, 0.02, 0.033, 20);
    round(f, 0, 0.159, 0, 0.026, 0.014);
    round(jar ? enamel : stone, 0, 0.176, 0, 0.036, 0.02);
    round(brass, 0, 0.166, 0, 0.036, 0.003);
    box(enamel, 0, 0.076, 0.046, 0.077, 0.045, 0.009, 0.004);
    print('jar' + i, 0, 0.076, 0.0506, 0.075, 0.039);
  }
  function product(i: number, k: number) {
    const c = palettes[i];
    if (k === 0) {
      box(enamel, 0, 0.087, 0, 0.104, 0.174, 0.067, 0.003);
      print(String(i), 0, 0.087, 0.0336, 0.102, 0.171);
    } else if (k === 1) {
      round(enamel, 0, 0.077, 0, 0.044, 0.154);
      round(c, 0, 0.166, 0, 0.041, 0.024);
      round(enamel, 0, 0.19, 0, 0.011, 0.024);
      box(enamel, 0.013, 0.207, 0, 0.055, 0.01, 0.022);
      print(String(i), 0, 0.083, 0.0441, 0.055, 0.096);
    } else {
      round(c, 0, 0.016, 0, 0.031, 0.032);
      round(enamel, 0, 0.09, 0, 0.032, 0.116, 0.048, 20);
      round(enamel, 0, 0.158, 0, 0.048, 0.02, 0.041, 20);
      print(String(i), 0, 0.093, 0.047, 0.06, 0.102);
    }
  }
  const f = fittings(s);
  f.ceiling(291, 25);
  f.vent(0.421, -3.177);
  f.camera(-1.231, -1.068);
  f.speaker(0.037, -5.45);
  f.sprinkler(0.545, -2.087);
  for (let i = -3; i <= 3; i++)
    for (let j = 0; j < 10; j++) box(rand() < 0.44 ? 0xe4daca : 0xded2bd, 0.767 * i, 0.002, -0.31 - j * 0.62, 0.764, 0.004, 0.617, 0.001);
  for (const side of [-1, 1]) {
    at(side * 2.69, 0, -2.814, (-side * Math.PI) / 2, () => {
      box(veneer(0x8c623f), 0, 2.67, 0.084, 5.568, 0.553, 0.168);
      for (const y of [2.446, 2.86]) box(brass, 0, y, 0.172, 5.566, 0.012, 0.008);
      for (let i = -3; i <= 3; i++) box(walnut, i * 0.745, 2.644, 0.176, 0.028, 0.405, 0.016);
      f.tube(0, 2.391, 0.369, 5.12, 427);
    });
    at(side * 1.524, 0, -6.205, 0, () => {
      box(alder, 0, 2.625, 0.169, 1.64, 0.084, 0.322);
      for (let j = -8; j <= 8; j++) box(walnut, j * 0.09, 2.623, 0.361, 0.049, 0.072, 0.075);
      box(walnut, 0, 2.684, 0.216, 1.672, 0.039, 0.428);
      box(brass, 0, 2.693, 0.434, 1.661, 0.009, 0.01);
      for (const sign of [-1, 1]) {
        const x = sign * 0.787;
        for (const y of [0.81, 2.465]) box(alder, x, y, 0.371, 0.084, 0.059, 0.076);
        round(walnut, x, 1.634, 0.384, 0.024, 1.593);
        for (let i = 0; i < 3; i++) round(brass, x, 2.401 - i * 0.019, 0.384, 0.031, 0.008);
      }
    });
  }
  box(walnut, 0, 2.549, -5.997, 1.391, 0.166, 0.415);
  print('sign', 0, 2.548, -5.788, 1.152, 0.159);
  f.tube(0, 2.419, -5.771, 1.31, 294);
  // Tubular steel chairs and consulting table on the right of the L-shaped counter.
  function chair() {
    box(veneer(0x773a20), 0, 0.454, 0, 0.412, 0.044, 0.394, 0.021);
    box(walnut, 0, 0.766, -0.189, 0.411, 0.267, 0.034, 0.016);
    for (const x of [-0.171, 0.171]) {
      for (const z of [-0.154, 0.156]) round(brass, x, 0.221, z, 0.012, 0.427);
      round(brass, x, 0.581, -0.156, 0.012, 0.211);
      box(brass, x, 0.021, 0, 0.024, 0.024, 0.344);
    }
  }
  at(1.528, 0, -3.02, 0, () => {
    round(walnut, 0, 0.021, 0, 0.298, 0.031, 0.267);
    round(brass, 0, 0.374, 0, 0.041, 0.675);
    round(alder, 0, 0.732, 0, 0.403, 0.042);
    s.put('table-trim', () => new TorusGeometry(0.403, 0.0037, 6, 46), brass, s.pose(0, 0.72, 0, 0, Math.PI / 2));
    for (let j = 0; j < 4; j++)
      at(0.008, 0.757 + j * 0.008, 0.097, jitter(0.27), () => {
        box(enamel, 0, 0, 0, 0.193, 0.008, 0.26);
        print('leaflet', 0, 0.0043, 0, 0.188, 0.254, -Math.PI / 2);
      });
    at(0.148, 0.753, -0.123, 0, () => bottle(2, true));
  });
  at(1.51, 0, -3.716, 0, chair);
  at(1.692, 0, -2.368, -2.76, chair);
  // Label drawers, porcelain and amber apothecary vessels.
  // The narrow reveals continue the dispensing furniture to the window.
  for (const side of [-1, 1])
    at(2.69 * side, 0, -0.556, (-side * Math.PI) / 2, () => {
      box(walnut, 0, 1.197, 0.027, 1.068, 2.385, 0.054);
      box(alder, 0, 0.271, 0.135, 1.056, 0.529, 0.162);
      for (let j = -2; j <= 2; j++) {
        box(walnut, j * 0.202, 0.263, 0.22, 0.191, 0.458, 0.008);
        oval(brass, j * 0.202, 0.403, 0.235, 0.015, 0.015, 0.012);
      }
      for (let j = 0; j < 6; j++) {
        const y = 0.551 + j * 0.283;
        box(alder, 0, y, 0.135, 1.056, 0.03, 0.162);
        box(brass, 0, y, 0.22, 1.056, 0.008, 0.007);
        for (let k = -3; k <= 3; k++)
          if (rand() > 0.09)
            at(k * 0.138, y + 0.015, 0.145, jitter(0.127), () => bottle((j + k + 4) % 5, (k + j) % 4 < 1), 0, 0, 0.865 + rand() * 0.238);
      }
      f.tube(0, 2.319, 0.238, 1.014, 238);
    });
  function bank() {
    box(walnut, 0, 1.2595, 0.026, 1.62, 2.509, 0.052);
    box(walnut, 0, 0.418, 0.188, 1.62, 0.836, 0.272);
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 5; j++) {
        const x = i * 0.314,
          y = 0.132 + j * 0.154;
        box(alder, x, y, 0.335, 0.307, 0.146, 0.022);
        box(brass, x, y, 0.351, 0.116, 0.049, 0.01);
        box(enamel, x, y, 0.357, 0.103, 0.035, 0.002);
        print('jar' + ((j + i + 5) % 5), x, y, 0.3585, 0.099, 0.033);
        oval(brass, x, y - 0.044, 0.355, 0.023, 0.009, 0.014);
      }
    for (const sign of [-1, 1]) box(alder, sign * 0.789, 1.677, 0.204, 0.042, 1.682, 0.304);
    for (let i = 0; i < 7; i++) {
      const y = 0.855 + i * 0.272;
      box(walnut, 0, y, 0.21, 1.536, 0.034, 0.316);
      box(alder, 0, y, 0.377, 1.536, 0.036, 0.018);
      if (i > 0) {
        strip(0, y - 0.033, 0.345, 1.49, 182);
        box(brass, 0, y - 0.013, 0.387, 1.53, 0.005, 0.003);
      }
      if (i === 6) break;
      for (let j = 0; j < 12; j++)
        if (rand() > 0.068)
          at(
            (j - 5.5) * 0.126 + jitter(0.003),
            y + 0.017,
            0.238 + jitter(0.034),
            jitter(0.12),
            () => bottle((i + j) % 5, i + (j % 2) === 2 || i === 4),
            0,
            0,
            0.741 + rand() * 0.39,
          );
    }
    box(alder, 0, 2.548, 0.22, 1.65, 0.068, 0.42, 0.011);
    strip(0, 2.485, 0.402, 1.49, 235);
  }
  for (const side of [-1, 1]) {
    at(side * 1.524, 0, -6.205, 0, bank);
    for (let i = 0; i < 2; i++)
      at(side * 2.69, 0, -1.97 - i * 1.68, (-side * Math.PI) / 2, () => {
        box(0xccbaa2, 0, 1.19, 0.035, 1.635, 2.38, 0.07);
        box(walnut, 0, 0.23, 0.173, 1.635, 0.46, 0.206);
        for (let k = 0; k < 7; k++) {
          const y = 0.47 + 0.261 * k;
          f.windowGlass(0, y + 0.01, 0.204, 1.63, 0.268, -Math.PI / 2);
          box(brass, 0, y, 0.34, 1.63, 0.016, 0.006);
          for (let j = 0; j < 13; j++)
            at((j - 6) * 0.124 + jitter(0.003), y + 0.01, 0.25 + jitter(0.02), jitter(0.09), () =>
              product((k + i + Math.floor(j / 4)) % 6, (k + Math.floor(j / 3)) % 3),
            );
        }
      });
  }
  box(alder, 0, 1.23, -6.16, 1.406, 2.46, 0.1);
  box(walnut, 0, 1.25, -6.096, 1.22, 2.38, 0.028);
  box(0xb4aaa0, 0, 1.22, -6.074, 1.145, 2.29, 0.016);
  for (const sign of [-1, 1]) {
    box(walnut, sign * 0.433, 1.22, -5.989, 0.278, 2.291, 0.151);
    for (let i = 0; i < 10; i++) {
      box(alder, sign * 0.433, 0.211 + i * 0.213, -5.896, 0.266, 0.201, 0.036);
      oval(brass, sign * 0.433, 0.211 + i * 0.213, -5.866, 0.026, 0.017, 0.017);
    }
  }
  box(stone, 0, 2.864, -6.16, 0.434, 0.434, 0.1);
  print('clock', 0, 2.864, -6.109, 0.412, 0.412);
  function counter(w: number) {
    box(walnut, 0, 0.328, 0, w, 0.656, 0.631, 0.012);
    f.windowGlass(0, 0.816, 0.308, w, 0.32);
    strip(0, 0.952, 0.289, w - 0.087, 178 * w);
    for (const side of [-1, 1]) box(alder, side * (w / 2 - 0.02), 0.816, 0, 0.04, 0.32, 0.6);
    f.windowGlass(0, 0.998, 0, w, 0.637, -Math.PI / 2);
    for (const y of [0.638, 0.982]) box(brass, 0, y, 0.326, w, 0.019, 0.014);
    for (let j = 0; j < Math.floor(w / 0.135) - 1; j++) at(-w / 2 + 0.151 + j * 0.135, 0.656, 0.147, jitter(0.08), () => product(j % 6, 0));
  }
  at(-0.055, 0, -4.717, 0, () => {
    counter(4.36);
    till(s, 0.779, 0.998, 0);
    print('sign', 0, 0.372, 0.316, 1.69, 0.346);
  });
  at(-1.88, 0, -3.31, Math.PI / 2, () => counter(2.13));
  function garland() {
    const green = [finish(0x0a5929, 0.254, 0.38), finish(0x187535, 0.29, 0.26), finish(0x154528, 0.3, 0.21)];
    for (let i = 0; i <= 113; i++) {
      const t = i / 113;
      const x = -0.691 + 0.189 * Math.sin(4.61 * t) + 0.051 * Math.sin(11 * t),
        y = 2.502 - 1.47 * t,
        z = -0.016 + 0.042 * Math.cos(t * 7);
      const r = 0.034 + 0.022 * Math.sin(t * 17) ** 2;
      oval(green[1], x, y, z, r, r, r, 8);
      for (let j = 0; j < 17; j++) {
        const a = j * 2.4 + i * 0.176;
        at(
          x + r * Math.cos(a),
          y + jitter(0.009),
          z + r * Math.sin(a),
          Math.PI / 2 - a,
          () => {
            oval(rand() < 0.092 ? brass : green[j % 3], 0, 0, 0.024, 0.008, 0.006, 0.058, 6);
          },
          jitter(0.92),
          jitter(1.49),
        );
      }
      if (i % 8 === 1) {
        const a = i * 1.983;
        const bx = x + 0.096 * Math.cos(a),
          bz = z + 0.096 * Math.sin(a);
        oval(i % 3 ? brass : finish(0xc82028, 0.163, 0.54), bx, y, bz, 0.043);
        round(brass, bx, y + 0.043, bz, 0.014, 0.013);
      }
    }
  }
  function tinsel(x: number, y: number, z: number, length: number, col: number) {
    const count = Math.floor(length / 0.003);
    for (let i = 0; i < count; i++) {
      const a = i * 2.4;
      at(
        x + length * (i / count - 0.5),
        y + 0.013 * Math.sin(a),
        z + 0.015 * Math.cos(a),
        jitter(1),
        () => {
          box(i % 5 === 0 ? brass : finish(col, 0.27, 0.54), 0, 0, 0, 0.011, 0.069, 0.003, 0.001);
        },
        jitter(0.91),
        jitter(1.45),
      );
    }
  }
  for (const [x, w, right] of [
    [-1.77, 1.23, 0],
    [1.255, 2.26, 1],
  ])
    at(x, 0, -0.39, 0, () => {
      box(stone, 0, 0.228, 0, w, 0.456, 0.71, 0.011);
      for (let i = -2; i <= 2; i++) {
        box(finish(i % 2 ? 0x302e32 : 0x282729, 0.186, 0.108), (w * i) / 5, 0.232, 0.362, w / 5 - 0.004, 0.405, 0.014, 0.003);
      }
      box(brass, 0, 0.446, 0.37, w, 0.008, 0.004);
      box(enamel, 0, 0.48, 0, w, 0.048, 0.705);
      for (let i = 0; i < Math.floor(w / 0.051); i++) {
        const v = i * 0.051 - w / 2 + 0.03;
        // Only the opaque cores contribute to indirect lighting. iSlatsAt
        // draws the blades themselves, including the wider right-hand faces.
        const core = { ...finish(i % 4 ? 0xf5e1b5 : 0xe8c47f), indirectOnly: true };
        box(core, v, 1.572, -0.333, right && i < 23 ? 0.012 : 0.029, 2.136, 0.023);
      }
      box(stone, 0, 2.804, 0.011, w, 0.064, 0.685);
      box(0xe4d4b1, 0, 2.706, -0.333, w, 0.132, 0.023);
      for (const side of [-1, 1]) {
        box(stone, side * (w / 2 - 0.022), 1.638, -0.307, 0.042, 2.268, 0.023);
        box(stone, side * (w / 2 - 0.014), 1.638, 0.332, 0.028, 2.268, 0.028);
        round(stone, side * w * 0.33, 2.725, 0.124, 0.066, 0.094);
        round(bulb, side * w * 0.33, 2.676, 0.124, 0.054, 0.004);
      }
      strip(0, 2.701, 0.05, w * 0.9, 354);
      for (const side of [-1, 1])
        s.room.lamps.push({
          kind: 'disc',
          at: [x + side * w * 0.33, 2.659, -0.266],
          to: [-side * 0.08, -1, -0.092],
          beam: 22,
          r: 0.044,
          lm: 135,
          color: [1, 0.785, 0.531],
        });
      // A fine chain of warm points along the cornice and three clear stars.
      for (let j = 0; j < Math.floor(w / 0.039); j++) {
        const u = -w / 2 + 0.03 + j * 0.039;
        const len = 0.062 + (0.107 + 0.096 * Math.cos(16 * u)) * rand();
        round(brass, u, 2.77 - len / 2, 0.273, 0.001, len, 0.001, 5);
        oval(j % 3 ? brass : bulb, u, 2.77 - len, 0.273, 0.005, 0.011, 0.005, 8);
      }
      for (const u of [-0.342, 0.023, 0.367]) {
        const h = 2.35 + jitter(0.159);
        round(brass, u * w, (2.771 + h) / 2, 0.232, 0.0015, 2.771 - h, 0.0015, 5);
        for (let j = 0; j < 4; j++)
          at(
            u * w,
            h,
            0.232,
            0.12,
            () => {
              box(j % 2 ? brass : enamel, 0, 0, 0, 0.011, 0.148, 0.009);
              for (const end of [-1, 1]) oval(enamel, 0, end * 0.074, 0, 0.008, 0.013, 0.006);
            },
            0,
            (Math.PI * j) / 4,
          );
      }
      const px = right ? 0.384 : 0.091;
      box(enamel, px, 1.717, -0.148, 0.768, 1.064, 0.018);
      panels(s, right ? 'glow' : 'avene', 2, right ? 4 : 3, px, 1.717, -0.138, 0.762, 1.054);
      for (const side of [-1, 1]) round(brass, px + side * 0.31, 2.5105, -0.148, 0.002, 0.523, 0.002, 6);
      const n = right ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const a = (i - (n - 1) / 2) * (right ? 0.627 : 0.533),
          h = 0.164 + (i === 1 ? 0.273 : 0.073);
        box(right ? brass : enamel, a, 0.504 + h / 2, -0.058, right ? 0.49 : 0.442, h, 0.295, 0.009);
        box(enamel, a, 0.514 + h, -0.058, right ? 0.496 : 0.448, 0.02, 0.298);
        box(brass, a, 0.504 + h - 0.02, 0.091, 0.395, 0.006, 0.004);
        print(right ? '0' : '1', a, 0.5 + h / 2, 0.091, 0.089, 0.144);
        for (let j = -1; j <= 1; j++) {
          at(a + j * 0.134, 0.524 + h, -0.107 + jitter(0.01), jitter(0.116), () => product(right ? 0 : 1, j + 1), 0, 0, 0.987 + jitter(0.123));
          at(
            a + j * 0.13,
            0.524 + h,
            0.018 + jitter(0.008),
            jitter(0.139),
            () => product(right ? 0 : 1, (j + 2) % 3),
            0,
            0,
            0.685 + jitter(0.077),
          );
        }
      }
      for (let j = 0; j < Math.floor(w / 0.139) - 1; j++) {
        if (j % 5 === 2) continue;
        at(-w / 2 + 0.151 + j * 0.139, 0.504, 0.183 + jitter(0.016), jitter(0.16), () => product(right ? j % 2 : 1, j % 3));
      }
      tinsel(0, 0.558, 0.287, w - 0.195, 0xe2ad37);
      if (right) {
        at(-0.967, 0.504, -0.069, 0.062, () => {
          for (let j = 0; j < 3; j++) {
            box(enamel, 0, 0.074 + 0.146 * j, 0, 0.134, 0.146, 0.141);
            print('0', 0, 0.074 + 0.146 * j, 0.071, 0.112, 0.138);
          }
        });
      }
      if (!right) {
        for (let i = 0; i < 3; i++)
          at(-0.437, 1.404 + i * 0.253, -0.099, 0, () => {
            box(enamel, 0, 0, 0, 0.184, 0.184, 0.036);
            print('1', 0, 0, 0.019, 0.134, 0.179);
          });
        round(brass, -0.437, 1.808, -0.128, 0.003, 1.928);
      }
      if (right) {
        garland();
        for (const j of [-1, 0, 1]) {
          const y = 2.187 + jitter(0.21);
          round(brass, j * 0.743, (y + 2.772) / 2, 0.189, 0.002, 2.772 - y, 0.002, 6);
          oval(j ? brass : 0xae2433, j * 0.743, y, 0.189, 0.069);
        }
      }
    });
  const photo = 'https://altefeldapotheke.at/wp-content/uploads/2023/01/altefeldapotheke_4.jpg';
  s.room.boards = {
    sign: { photo },
  };
  return s.room;
}
