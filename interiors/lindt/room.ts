import { panels } from '../kit/eastPrint.ts';
import { fittings, veneer } from '../kit/eastFit.ts';
import { CylinderGeometry } from 'three';
import { studio, brass, finish, till, bulb } from '../kit/east.ts';

export function room() {
  const s = studio('lindt', 'Lindt', 'w93793263', 5.2, 3.32, 6.72, 4.6802, 2.8875);
  const { at, box, oval, round, strip, print, jitter, rand } = s;
  const f = fittings(s);
  const timber = veneer(0x522d22),
    cream = 0xfff1d7,
    rouge = finish(0xab091b, 0.25);
  const colors = [0xbd0e21, 0x153484, 0xf5ac21, 0x522d24, 0x79a34c, 0x3bbabf, 0xe69889, 0x78317a];
  const foil = colors.map((c) => finish(c, 0.121, 0.41));
  s.shell(cream, 0xc1b49b, 0xfff7e9, [-1.86, -0.41, 1.51], [-0.73, -2.03, -3.5, -5, -6], 780);
  f.ceiling(348, 21);
  f.vent(0.08, -1.29);
  f.vent(-1.238, -4.228);
  f.camera(1.879, -1.61);
  f.speaker(0.437, -3.193);
  f.sprinkler(0.236, -5.877);
  // Walnut pelmet, mouldings and a continuous warm recess above the cases.
  for (const side of [-1, 1])
    at(side * 2.593, 0, -3.114, (-side * Math.PI) / 2, () => {
      box(timber, 0, 2.978, 0.179, 6.192, 0.498, 0.358);
      for (const y of [2.748, 3.213]) box(brass, 0, y, 0.36, 6.19, 0.012, 0.006);
      box(timber, 0, 3.267, 0.403, 6.193, 0.075, 0.09);
      for (let i = 0; i < 27; i++) box(timber, (i - 13) * 0.225, 2.984, 0.365, 0.012, 0.396, 0.014);
      f.tube(0, 2.696, 0.401, 6.13, 966);
      box(timber, -side * 2.746, 1.368, 0.171, 0.683, 2.72, 0.34);
      panels(s, 'red', 3, 1, -side * 2.746, 2.125, 0.342, 0.657, 0.265);
    });
  box(timber, 0, 2.971, -6.466, 5.177, 0.508, 0.505);
  box(brass, 0, 2.759, -6.188, 5.158, 0.016, 0.007);
  f.tube(0, 2.708, -6.143, 4.366, 766);
  panels(s, 'header', 3, 1, 0, 2.997, -6.19, 1.167, 0.467);
  for (let i = -3; i <= 3; i++)
    for (let j = 0; j < 9; j++) box(rand() > 0.5 ? 0xeadccb : 0xe8d9c6, i * 0.742, 0.004, -0.374 - j * 0.746, 0.74, 0.008, 0.744, 0.001);
  // Crimped ends of a wrapper. Two collars with a twist between them, ending
  // in an irregular pleated rim. Axis along Y before turning the parcel.
  function crimp() {
    const g = new CylinderGeometry(0.009, 0.0032, 0.009, 10, 1, true);
    const p = g.attributes.position;
    for (let i = 0; i <= 10; i++) {
      const a = (i * Math.PI) / 5 + 0.76,
        r = i % 2 ? 0.006 : 0.011;
      p.setXYZ(i, r * Math.sin(a), 0.0045 + 0.001 * Math.cos(3 * a), r * Math.cos(a));
    }
    g.computeVertexNormals();
    return g;
  }
  function truffle(i: number, near: boolean) {
    const f = foil[i];
    oval(f, 0, 0, 0, 0.014, 0.014, 0.014, near ? 10 : 8);
    for (const sign of [-1, 1])
      at(
        sign * 0.013,
        0,
        0,
        0,
        () => {
          round(brass, 0, 0.001, 0, 0.005, 0.002, 0.0032, 5);
          s.put('crimp', crimp, f, s.pose(0, 0.0065, 0, rand() * 6));
        },
        0,
        (-sign * Math.PI) / 2,
      );
    if (near) {
      // Thin hot-stamped gold band.
      s.put('foil-band', () => new CylinderGeometry(0.01408, 0.01408, 0.00145, 10, 1, true), brass, s.pose(0, 0, 0));
    }
  }
  function stack(id: number) {
    const height = 2 + Math.floor(rand() * 4);
    for (let k = 0; k < height; k++) {
      at(jitter(0.004), 0.022 + k * 0.044, 0, jitter(0.055), () => {
        box(colors[id], 0, 0, 0, 0.145, 0.044, 0.138);
        box(brass, 0, 0.012, 0.07, 0.135, 0.003, 0.002, 0.001);
        print(String(id), 0, 0.0224, 0, 0.143, 0.135, -Math.PI / 2);
      });
    }
  }
  function carton(i: number, bar = false) {
    const w = bar ? 0.106 : 0.154,
      h = bar ? 0.215 : 0.204,
      d = bar ? 0.017 : 0.058;
    box(bar ? cream : colors[i], 0, h / 2, 0, w, h, d, 0.003);
    print(bar ? 'bar' + (i % 4) : String(i), 0, h / 2, d / 2 + 0.0001, w - 0.004, h - 0.004);
    if (!bar) box(brass, 0, h - 0.006, 0, w + 0.001, 0.003, d + 0.001, 0.001);
  }
  function cabinet(group: number) {
    box(timber, 0, 1.362, 0.025, 1.456, 2.708, 0.05);
    box(timber, 0, 0.292, 0.195, 1.456, 0.568, 0.29);
    box(rouge, 0, 0.281, 0.346, 1.314, 0.357, 0.012);
    panels(s, 'red', 3, 1, 0, 0.281, 0.3521, 0.806, 0.308);
    box(timber, 0, 2.45, 0.186, 1.456, 0.532, 0.272);
    panels(s, 'header', 3, 1, 0, 2.45, 0.323, 1.177, 0.457);
    for (const a of [-1, 1]) {
      box(timber, a * 0.711, 1.38, 0.198, 0.034, 1.608, 0.296);
      box(brass, a * 0.711, 1.38, 0.348, 0.006, 1.608, 0.004);
    }
    for (let i = 0; i <= 5; i++) {
      const y = 0.598 + 0.312 * i;
      box(timber, 0, y, 0.218, 1.388, 0.044, 0.336);
      box(brass, 0, y - 0.01, 0.388, 1.38, 0.006, 0.004);
      if (i) {
        box(bulb, 0, y - 0.025, 0.344, 1.33, 0.006, 0.014);
        strip(0, y - 0.039, 0.36, 1.29, 154);
      }
      if (i === 5) break;
      const bar = (group % 3 === 1 && i % 2 === 0) || i === 2;
      const n = bar ? 11 : 8;
      for (let j = 0; j < n; j++) {
        const x = ((j - (n - 1) / 2) * 1.36) / n;
        const id = (i + group + Math.floor(j / 3)) % 8;
        for (let k = 0; k < 3; k++) {
          if (!k && rand() < 0.16) continue;
          if (!bar && !k && rand() < 0.25) {
            at(x, y + 0.022, 0.267, 0, () => stack(id));
            break;
          }
          at(
            x + jitter(0.002),
            y + 0.022,
            0.318 - k * 0.079 + jitter(0.004),
            jitter(0.062),
            () => carton(id, bar),
            0,
            0,
            k ? 1 : 0.77 + rand() * 0.23,
          );
        }
        if (j % 4 === 1) print('price', x, y, 0.391, 0.078, 0.038);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    if (i !== 1) at((i - 1) * 1.47, 0, -6.71, 0, () => cabinet(2 + i));
    for (const side of [-1, 1]) at(side * 2.59, 0, -1.84 - i * 1.47, (-side * Math.PI) / 2, () => cabinet(i + (side > 0 ? 4 : 0)));
  }
  // Clear recess of coloured foil behind the till.
  box(timber, 0, 1.36, -6.661, 1.472, 2.704, 0.114);
  box(timber, 0, 0.435, -6.431, 1.472, 0.854, 0.346);
  box(timber, 0, 2.56, -6.431, 1.472, 0.304, 0.346);
  strip(0, 2.359, -6.196, 1.332, 390);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.224;
    for (let j = 0; j < 39; j++)
      for (let k = 0; k < 5; k++) {
        const a = x + (k - 2) * 0.043 + jitter(0.001);
        oval(foil[i], a, 0.887 + j * 0.039 + jitter(0.001), -6.405 - jitter(0.003), 0.019, 0.018, 0.018, 8);
      }
    f.windowGlass(x, 1.631, -6.38, 0.22, 1.538);
    box(brass, x + 0.111, 1.631, -6.42, 0.002, 1.538, 0.084);
  }
  function base(w: number, d: number, h: number) {
    box(timber, 0, 0.061, 0, w - 0.074, 0.106, d - 0.074);
    box(timber, 0, h / 2 + 0.038, 0, w, h - 0.152, d, 0.022);
    box(brass, 0, h - 0.032, 0, w + 0.006, 0.012, d + 0.006);
    box(cream, 0, h - 0.013, 0, w + 0.012, 0.026, d + 0.012, 0.01);
    box(brass, 0, 0.141, d / 2 + 0.0015, w - 0.044, 0.009, 0.003, 0.001);
  }
  // Pick and mix. Each cell has its own stock level.
  function bins(n: number, rows: number, raised = false) {
    const w = 0.232 * n,
      d = 0.388;
    base(w, d, 0.78);
    if (!raised) panels(s, 'red', 3, 1, 0, n === 9 ? 0.644 : 0.445, d / 2 + 0.001, n === 9 ? 0.425 : 0.781, n === 9 ? 0.165 : 0.303);
    for (const x of [-0.8, -0.4, 0.4, 0.8]) box(0x2e100b, x, 0.442, d / 2 + 0.001, 0.004, 0.575, 0.002, 0);
    for (let i = 0; i <= n; i++) at((i - n / 2) * 0.232, 0.909, 0, Math.PI / 2, () => f.windowGlass(0, 0, 0, d, 0.258));
    for (const z of [-0.192, 0.192]) {
      f.windowGlass(0, 0.907, z, w, 0.254);
      box(brass, 0, 1.035, z, w, 0.003, 0.004, 0.001);
    }
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.232;
      const shade = [0, 2, 1, 3, 6, 4, 7, 5, 0][(i + (raised ? 2 : 0)) % 9];
      const layers = rows + Math.floor(rand() * 3);
      // Fill the visible face and the sloping top fully. Use a solid foil bed
      // below the free surface in the interior of each bin.
      const depth = 0.033;
      const low = layers - 3;
      box(foil[shade], x, 0.78 + low * 0.015, -0.013, 0.216, low * 0.03, 0.336, 0.009);
      for (let b = 0; b < 11; b++) {
        for (let a = -2; a <= 2; a++) {
          const pile = layers + Math.round(2.6 - Math.abs(b - 5) * 0.57 - Math.abs(a) * 0.53 + rand());
          for (let j = b === 0 ? 0 : low; j < pile; j++) {
            const close = j >= pile - 2 || b === 0;
            at(
              x + a * 0.043 + jitter(0.005),
              0.796 + 0.03 * j + jitter(0.001),
              0.165 - depth * b + jitter(0.0018),
              jitter(1.54),
              () => truffle(rand() < 0.066 ? 2 : shade, close),
              jitter(1.46),
              jitter(1.54),
            );
          }
        }
      }
      at(
        x,
        0.943,
        0.202,
        0,
        () => {
          box(timber, 0, 0, 0, 0.142, 0.065, 0.009);
          print('flavour' + shade, 0, 0, 0.0047, 0.139, 0.061);
        },
        -0.17,
      );
      if (i === (raised ? 1 : n - 2)) {
        round(brass, x, 1.188, -0.172, 0.004, 0.313);
        at(x, 1.379, -0.171, 0, () => round(rouge, 0, 0, 0, 0.115, 0.009, 0.115, 48), Math.PI / 2);
        s.disc('pick', x, 1.379, -0.1663, 0.114);
      }
    }
  }
  at(1.209, 0, -0.32, 0, () => bins(9, 8));
  at(-1.725, 0, -0.444, 0, () => {
    base(1.125, 0.717, 0.613);
    for (let j = -2; j <= 2; j++) box(rouge, j * 0.213, 0.316, 0.363, 0.205, 0.384, 0.008);
    panels(s, 'cream', 3, 1, 0, 0.346, 0.368, 0.8, 0.315);
    for (const x of [-0.411, 0.411]) print('price', x, 0.576, 0.367, 0.116, 0.049);
    for (let k = 0; k < 4; k++) {
      const y = 0.613 + 0.125 * k,
        z = 0.249 - 0.158 * k;
      if (k) box(rouge, 0, y - 0.0625 * k, z, 1.085, 0.125 * k, 0.154);
      for (let j = 0; j < 6; j++)
        at(
          (j - 2.5) * 0.176,
          y,
          z + jitter(0.016),
          jitter(0.13),
          () => (j === 2 && k % 2 ? stack(k) : carton((k + Math.floor(j / 3)) % 4)),
          0,
          0,
          0.817 + rand() * 0.187,
        );
    }
  });
  // The window continues into a raised second row. Clip several folded
  // tasting bags into a small dispenser at one end.
  box(timber, 1.198, 0.13, -0.742, 1.783, 0.244, 0.312);
  at(1.198, 0.252, -0.742, 0, () => bins(8, 7, true));
  for (const x of [0.65, 1.837])
    s.room.lamps.push({ kind: 'disc', at: [x, 2.877, -0.93], to: [0, -0.94, 0.35], beam: 19, lm: 443, r: 0.046, color: [1, 0.864, 0.646] });
  at(0.85, 0, -2.41, -Math.PI / 2, () => {
    bins(8, 7);
    for (const side of [-1, 1]) {
      const x = side * 0.928;
      for (const [r, h, y, f] of [
        [0.193, 0.764, 0.397, timber],
        [0.194, 0.021, 0.7895, rouge],
      ] as const) {
        s.put('end' + r, () => new CylinderGeometry(r, r, h, 32, 1, false, 0, Math.PI), f, s.pose(x, y, 0, side === 1 ? 0 : Math.PI));
      }
      for (let k = -1; k <= 1; k++) at(x + 0.082 * side, 0.8, k * 0.113, (side * Math.PI) / 2, () => carton(2 + k, true));
    }
  });
  at(-0.63, 0, -4.94, 0, () => {
    base(2.54, 0.768, 0.953);
    till(s, -0.746, 0.953, 0.034);
    panels(s, 'header', 3, 1, 0, 0.54, 0.385, 1.145, 0.457);
    for (let j = 0; j < 8; j++) at(-0.294 + j * 0.19, 0.953, 0.233, jitter(0.06), () => carton(j));
  });
  for (const side of [-1, 1])
    at(side * 2.593, 0, -0.523, (-side * Math.PI) / 2, () => {
      box(timber, 0, 1.388, 0, 1.013, 2.76, 0.012);
      for (const x of [-0.456, 0.456]) box(brass, x, 1.388, 0.011, 0.007, 2.633, 0.008);
      panels(s, 'header', 3, 1, 0, 2.206, 0.008, 0.85, 0.347);
      for (let i = 0; i < 4; i++) {
        const y = 0.536 + i * 0.341;
        box(timber, 0, y, 0.101, 0.882, 0.036, 0.19);
        strip(0, y - 0.04, 0.181, 0.81, 82);
        for (let j = -2; j <= 2; j++) at(j * 0.169, y + 0.018, 0.104, jitter(0.051), () => carton((i + 4 + (j > 0 ? 1 : 0)) % 8, i === 2));
      }
    });
  at(-1.725, 0, -0.828, 0, () => {
    box(timber, 0, 1.306, -0.065, 1.114, 2.596, 0.117);
    for (const y of [1.258, 1.599, 1.932]) {
      box(timber, 0, y, 0.158, 1.124, 0.042, 0.33);
      box(brass, 0, y, 0.325, 1.11, 0.009, 0.005);
      f.tube(0, y - 0.043, 0.291, 1.02, 153);
      for (let j = -2; j <= 2; j++) at(j * 0.203, y + 0.021, 0.139, jitter(0.161), () => (j % 2 ? stack(y > 1.8 ? 2 : 3) : carton(j + 2)));
    }
    panels(s, 'red', 3, 1, 0, 2.37, -0.004, 1.023, 0.382);
    f.tube(0, 2.656, 0.129, 1.085, 242);
  });
  // Tasting bags
  at(2.215, 0, -0.769, 0, () => {
    box(timber, 0, 0.677, 0, 0.169, 1.325, 0.341);
    for (let i = 0; i < 14; i++)
      at(
        0,
        1.411 + jitter(0.017),
        0.118 - i * 0.018,
        0,
        () => {
          box(cream, 0, 0, 0, 0.155, 0.207, 0.013);
          panels(s, 'cream', 3, 1, 0, 0.024, 0.0067, 0.146, 0.057);
        },
        -0.101,
      );
  });
  // Suspended cascade of gold drops.
  for (const x of [1.18]) {
    round(brass, x, 3.292, -0.41, 0.34, 0.056);
    for (let i = 0; i < 83; i++) {
      const r = 0.314 * Math.sqrt(i / 83),
        a = i * 2.39996,
        px = x + Math.cos(a) * r,
        pz = -0.41 + Math.sin(a) * r;
      const y = 2.335 - Math.sqrt(0.324 ** 2 - r * r) + jitter(0.046);
      round(brass, px, (3.264 + y) / 2, pz, 0.0011, 3.264 - y, 0.0011, 5);
      oval(i % 9 === 0 ? bulb : brass, px, y, pz, 0.023, 0.037, 0.023);
      round(brass, px, y + 0.057, pz, 0.018, 0.058, 0.004, 12);
      if (i % 2 === 0) {
        const top = 2.348 + Math.sqrt(0.324 ** 2 - r * r);
        oval(brass, px, top, pz, 0.021, 0.047, 0.021);
      }
    }
    s.room.lamps.push({ kind: 'ball', at: [x, 2.46, -0.41], r: 0.093, color: [1, 0.68, 0.32], lm: 551 });
  }
  const photo = 'https://immofokus.at/a/lindt-eroeffnet-flagshipstore-am-stephansplatz';
  s.room.boards = {
    price: { photo },
    header: { photo },
    red: { photo },
    cream: { photo },
    flavour: { photo },
  };
  return s.room;
}
