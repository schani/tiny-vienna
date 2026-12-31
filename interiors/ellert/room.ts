import { IcosahedronGeometry } from 'three';
import { studio, finish, brass, bulb, till, type Finish } from '../kit/east.ts';
import { fittings, veneer } from '../kit/eastFit.ts';
import { forms } from '../kit/eastForm.ts';
export function room() {
  const s = studio('ellert', 'Juweliere Ellert', 'r1527377', 8.96, 3.54, 7.12, 8.807571, 3.3, 0.02);
  const { at, box, round, oval, print, strip, rand, jitter, pose, put } = s;
  const f = fittings(s),
    { hoop, loft, cord } = forms(s);
  const gold = finish(0xffce69, 0.134, 0.92),
    steel = finish(0xe1e2e4, 0.11, 0.905),
    rose = finish(0xeaa388, 0.184, 0.84),
    walnut = veneer(0xae6135),
    black = finish(0x211e21, 0.266),
    ivory = finish(0xffefd5, 0.49);
  const gems = [0xfffbee, 0x113e74, 0x168264, 0x91142e].map((c) => finish(c, 0.094, 0.43));
  s.shell(walnut, 0x928574, 0xfff9eb, [-3.044, -1.946, -0.403, 1.543, 3.11], [-1.3, -3.31, -5.59], 364);
  f.ceiling(378, 26);
  f.camera(-0.496, -1.561);
  f.vent(0.551, -4.312);
  f.speaker(2.075, -2.392);
  function stone(i: number, r: number) {
    round(gold, 0, -r * 0.51, 0, r * 0.573, r * 0.872, r, 10);
    put('stone' + r, () => new IcosahedronGeometry(r, 0), gems[i % 4], pose(0, 0, 0));
    for (let k = 0; k < 5; k++)
      oval(gold, 0.86 * r * Math.sin(k * 1.2566), 0, 0.86 * r * Math.cos(k * 1.2566), r * 0.085, r * 0.43, r * 0.085, 6);
  }
  function tag(i: number) {
    box(ivory, 0, 0.014, 0, 0.081, 0.028, 0.012);
    print('tag' + (i % 4), 0, 0.014, 0.0062, 0.079, 0.026);
  }
  function bust(i: number, h: number) {
    const mat = { ...finish([0xede1cc, 0x624038, 0x262131, 0xf8e8cb, 0xdfc9a7][i % 5], 0.84), ior: 1.18 };
    const metal = [gold, steel, rose][i % 3];
    box(mat, 0, 0.017, 0, 0.264, 0.034, 0.147, 0.012);
    // Sample an oval neck, rounded shoulder and breast, then drape the chain
    // on the same section at each height. No separate triangular shoulder caps.
    const profile = (u: number) => {
      const shoulder = 1 / (1 + Math.exp((u - 0.788) * 36));
      return [
        0.066 + (0.017 + 0.075 * Math.sin((Math.min(1, u / 0.644) * Math.PI) / 2) ** 2) * shoulder,
        0.057 + (0.006 + 0.036 * Math.sin((Math.min(1, u / 0.662) * Math.PI) / 2) ** 2) * shoulder,
        0.022 * (0.64 - u),
      ];
    };
    const sections: [number, number, number, number][] = [];
    for (let k = 0; k <= 40; k++) {
      const u = 0.095 + (0.883 * k) / 40,
        [x, z, c] = profile(u);
      sections.push([u * h, x, z, c]);
    }
    sections.push([h, 0.061, 0.051, -0.008], [h + 0.002, 0.001, 0.001, -0.008]);
    loft(mat, sections, 64);
    const layers = i % 2 ? 1 : 2;
    for (let j = 0; j < layers; j++) {
      const point = (t: number): [number, number, number] => {
        const u = 0.424 + 0.106 * j + (0.528 - 0.106 * j) * Math.abs(t) ** 1.58;
        const [rx, rz, c] = profile(u);
        const angle = t * 1.73;
        const x = (rx + 0.005) * Math.sin(angle),
          y = h * u,
          z = c + (rz + 0.005) * Math.cos(angle);
        return [x, y, z];
      };
      cord(
        metal,
        0.0026,
        Array.from({ length: 25 }, (_, k) => point((k - 12) / 12)),
        52,
      );
      for (let k = -23; k <= 23; k++) {
        const [x, y, z] = point(k / 23);
        const r = i % 3 === 0 ? 0.005 : k % 5 === 0 ? 0.0042 : 0.0028;
        oval(i % 3 === 0 ? finish(0xffead6, 0.177, 0.144) : metal, x, y, z, r, r, r, 8);
      }
    }
    at(0, h * 0.424 - 0.019, 0.1, 0, () => {
      hoop(metal, 0, 0, 0, 0.018, 0.0028, true);
      at(0, 0, 0, 0, () => stone(i + 1, 0.012), Math.PI / 2);
      for (let k = 0; k < 14; k++) oval(gems[0], 0.018 * Math.sin(k * 0.449), 0.018 * Math.cos(k * 0.449), 0.002, 0.00189, 0.00189, 0.00189, 6);
    });
  }
  function ringBox(i: number) {
    box(i % 2 ? black : walnut, 0, 0.022, 0, 0.108, 0.044, 0.091, 0.009);
    box(ivory, 0, 0.046, 0, 0.105, 0.012, 0.084);
    at(
      0,
      0.044,
      -0.045,
      0,
      () => {
        box(black, 0, 0.045, 0, 0.109, 0.091, 0.017);
        box(ivory, 0, 0.045, 0.009, 0.098, 0.078, 0.005);
        print('name', 0, 0.05, 0.0116, 0.075, 0.02);
      },
      -0.355,
    );
    for (const a of [-1, 1]) {
      hoop(a === 1 ? gold : steel, a * 0.02, 0.063, 0.009, 0.018, 0.0028, true);
      at(a * 0.02, 0.08, 0.009, 0, () => stone(i, 0.005));
    }
  }
  function watch(i: number) {
    const m = [steel, gold, rose][i % 3];
    box(ivory, 0, 0.018, 0, 0.133, 0.036, 0.162, 0.008);
    box(ivory, 0, 0.112, -0.031, 0.037, 0.166, 0.041);
    at(
      0,
      0.142,
      0.006,
      0,
      () => {
        oval(0xe7d4bd, 0, 0, -0.01, 0.037, 0.091, 0.037);
        for (let j = 0; j < 26; j++) {
          const a = (j * Math.PI) / 13;
          at(
            0,
            0.09 * Math.sin(a),
            -0.013 + 0.045 * Math.cos(a),
            0,
            () => {
              box(i % 2 ? black : m, 0, 0, 0, 0.032, 0.013, 0.006, 0.002);
              if (i % 2 === 0) box(steel, 0, 0, 0.004, 0.017, 0.011, 0.003, 0.001);
            },
            -Math.atan2(0.045 * Math.sin(a), 0.09 * Math.cos(a)),
          );
        }
        at(0, 0, 0.041, 0, () => round(m, 0, 0, 0, 0.043, 0.017, 0.042, 48), Math.PI / 2);
        hoop(m, 0, 0, 0.051, 0.039, 0.003, true, 56);
        s.disc('face' + (i % 4), 0, 0, 0.05, 0.037);
        for (const [a, l] of [
          [-0.997, 0.03],
          [1.056, 0.021],
          [i * 1.61, 0.034],
        ])
          at(0, 0, 0.051, 0, () => box(l > 0.032 ? rose : m, 0, l / 2, 0, 0.002, l, 0.001, 0.0004), 0, a);
        oval(m, 0, 0, 0.052, 0.003);
        oval(m, 0.044, 0, 0.045, 0.005, 0.004, 0.005);
      },
      -0.293,
    );
  }
  function stand(x: number, w: number, right: boolean) {
    at(x, 0, -0.487, 0, () => {
      box(black, 0, 0.345, 0, w, 0.69, 0.871);
      box(0xdaac73, 0, 0.711, 0, w, 0.042, 0.849);
      for (const sign of [-1, 1]) {
        box(black, sign * (w / 2 - 0.021), 1.59375, 0, 0.042, 1.7235, 0.866);
        box(brass, sign * (w / 2 - 0.021), 1.59375, 0.436, 0.017, 1.7235, 0.008);
      }
      // The black shopfront frames a shallow, suede-lined cabinet. The
      // sales room is visible through the door between the banks of cases.
      const lining = { ...finish(right ? 0x6b4035 : 0x523129, 0.88), ior: 1.12 };
      box(walnut, 0, 1.594, -0.329, w - 0.068, 1.735, 0.048);
      const panels = right ? 4 : 3;
      const step = (w - 0.086) / panels;
      for (let i = 0; i < panels; i++) {
        const u = (i + 0.5 - panels / 2) * step;
        box(lining, u, 1.594, -0.299, step - 0.009, 1.715, 0.015, 0.005);
        if (i) box(brass, u - step / 2, 1.594, -0.299, 0.005, 1.708, 0.009);
      }
      // Both inner returns are visible near the pane at oblique angles.
      for (const a of [-1, 1])
        at(a * (w / 2 - 0.042), 0.732, 0, (-a * Math.PI) / 2, () => {
          const suede = { ...finish(0x653624, 0.837), ior: 1.13 };
          box(suede, 0, 0.86, 0.006, 0.854, 1.72, 0.012);
          for (let k = -7; k <= 7; k++) box(k % 4 === 0 ? brass : walnut, k * 0.056, 0.86, 0.015, 0.009, 1.719, 0.006);
          for (const y of [0.323, 1.198]) {
            box(gold, 0, y, 0.021, 0.433, 0.453, 0.009);
            print('house' + (right ? 2 : x < -1 ? 0 : 1), 0, y, 0.026, 0.425, 0.446);
            if (right) {
              for (let i = 0; i < 35; i++)
                oval(i % 4 ? ivory : gold, 0.117 * Math.sin(i * 0.17952), y + 0.101 * Math.cos(i * 0.17952), 0.034, 0.009);
              at(0, y - 0.113, 0.04, 0, () => stone(2, 0.018), Math.PI / 2);
            } else {
              s.disc('face2', 0, y, 0.028, 0.104);
              hoop(brass, 0, y, 0.032, 0.111, 0.007, true);
              for (const r of [-1.034, 1.12]) at(0, y, 0.034, 0, () => box(gold, 0, 0.042, 0, 0.006, 0.084, 0.004), 0, r);
            }
          }
        });
      const logo = right ? 2 : x < -1 ? 0 : 1;
      at(right ? 0.478 : -0.254, 2.013, -0.367, 0, () => {
        box(brass, 0, 0, 0, 0.483, 0.507, 0.028);
        for (const a of [-1, 1]) round(steel, 0.183 * a, 0.347, 0, 0.0015, 0.192);
        print('house' + logo, 0, 0, 0.0142, 0.476, 0.501);
        if (!right) {
          hoop(gold, 0, 0, 0.032, 0.134, 0.011, true);
          s.disc('face' + (logo + 1), 0, 0, 0.03, 0.129);
          for (const a of [-1.167, 0.91]) at(0, 0, 0.036, 0, () => box(ivory, 0, 0.046, 0, 0.006, 0.092, 0.002), 0, a);
        } else {
          for (let i = 0; i < 41; i++) oval(0xffedd8, 0.146 * Math.sin(i * 0.157), 0.117 * Math.cos(i * 0.157), 0.028, 0.009);
          at(0, -0.128, 0.029, 0, () => stone(3, 0.021), Math.PI / 2);
        }
      });
      box(black, 0, 2.494, 0, w, 0.077, 0.87);
      for (let j = 0; j < 2; j++) {
        const y = 0.732 + 0.64 * j;
        if (j) {
          f.windowGlass(0, y, 0, w - 0.084, 0.802, -Math.PI / 2);
          box(brass, 0, y - 0.008, 0.402, w - 0.084, 0.015, 0.006);
          f.tube(0, y - 0.045, 0.231, w - 0.132, 212 * w);
        }
        const n = Math.floor((w - 0.165) / (right ? 0.355 : 0.223));
        for (let k = 0; k < n; k++) {
          const u = ((k - (n - 1) / 2) * (w - 0.17)) / n;
          const rise = 0.023 + Math.floor(rand() * 5) * 0.032;
          if (!(j && k % 5 === 1))
            at(u, y, -0.131 + jitter(0.034), jitter(0.114), () => {
              box(k % 3 === 1 ? walnut : ivory, 0, rise / 2, 0, right ? 0.322 : 0.186, rise, 0.228);
              at(0, rise, 0, 0, () => (right ? bust(k + j * 3, 0.311 + rand() * 0.108) : watch(k + j)));
            });
          at(u, y, 0.201 + jitter(0.037), jitter(0.102), () => {
            if ((k + j) % 3 === 1) watch(k + 2);
            else if (k % 4 !== 1) ringBox(j + k);
            else at(0, 0, 0, 0, () => bust(k + 5, 0.242), 0, 0, 0.59);
          });
          at(u + 0.034, y, 0.349, jitter(0.08), () => tag(right ? k + j : 3));
        }
      }
      for (const z of [0.316, -0.267]) f.tube(0, 2.422, z, w - 0.121, w * 299);
      box(black, 0, 2.613, 0, w, 0.163, 0.856);
      print('name', 0, 2.606, 0.429, 0.468, 0.127 - 0.003);
    });
  }
  stand(-2.912, 2.886, false);
  stand(-0.419, 1.986, false);
  stand(2.934, 2.844, true);
  // Set the inner walnut door into a recess behind the glass entrance.
  at(1.043, 0, -1.025, 0, () => {
    box(walnut, 0, 1.752, 0, 1.55, 3.504, 0.084);
    box(black, 0, 1.268, 0.049, 0.976, 2.536, 0.029);
    box(walnut, 0, 1.252, 0.071, 0.902, 2.475, 0.028, 0.007);
    for (const side of [-1, 1]) {
      box(brass, side * 0.391, 1.268, 0.086, 0.005, 2.251, 0.003);
      box(walnut, side * 0.495, 1.734, 0.095, 0.055, 3.468, 0.185);
    }
    for (const y of [0.145, 2.391]) box(brass, 0, y, 0.086, 0.787, 0.006, 0.004);
    print('name', 0, 1.675, 0.087, 0.426, 0.114);
    round(brass, 0.316, 1.119, 0.139, 0.014, 0.424, 0.014, 16);
    for (const y of [0.951, 1.287]) box(brass, 0.316, y, 0.111, 0.019, 0.019, 0.065);
    box(brass, 0, 0.066, 0.086, 0.894, 0.099, 0.006);
    f.tube(0, 2.541, 0.252, 0.786, 154);
  });
  // The showroom clock and a shallow sales niche on the walnut partition.
  at(-3.62, 0, -3.752, Math.PI / 2, () => {
    box(walnut, 0, 1.6, 0, 4.972, 3.198, 0.178);
    box(ivory, -0.33, 1.025, 0.096, 1.005, 2.047, 0.023);
    for (const a of [-1, 1]) box(brass, -0.33 + 0.515 * a, 1.036, 0.122, 0.025, 2.069, 0.053);
    f.tube(-0.33, 2.105, 0.148, 1.06, 345);
    s.disc('face0', 1.018, 2.656, 0.113, 0.193);
    hoop(steel, 1.018, 2.656, 0.117, 0.207, 0.016, true);
    for (const [a, l] of [
      [1.1, 0.115],
      [-1.418, 0.167],
    ])
      at(1.018, 2.656, 0.122, 0, () => box(black, 0, l / 2, 0, 0.008, l, 0.005), 0, a);
  });
  function orchids() {
    round(black, 0, 0.082, 0, 0.076, 0.164, 0.098);
    hoop(steel, 0, 0.163, 0, 0.099, 0.004);
    for (let i = 0; i < 8; i++) at(0, 0.162, 0, i * 2.4, () => oval(0x255a19, 0, 0.051, 0.073, 0.033, 0.009, 0.105), -0.657);
    for (const a of [-1, 1]) {
      cord(0x505b23, 0.003, [
        [0.028 * a, 0.15, 0],
        [0.059 * a, 0.334, 0.01],
        [0.09 * a, 0.46, 0.005],
        [0.174 * a, 0.53, -0.012],
      ]);
      for (let j = 0; j < 4; j++)
        at(a * (0.086 + 0.029 * j), 0.461 + j * 0.022, 0.012, jitter(0.693), () => {
          for (let k = 0; k < 5; k++) at(0, 0, 0, 0, () => oval(0xfff9f3, 0, 0.014, 0, 0.015, 0.021, 0.007), 0, k * 1.2566);
          oval(0xc5537c, 0, 0, 0.008, 0.007);
        });
    }
  }
  // Bow-fronted walnut sales desk, padded dark fascia and brushed metal toe.
  at(-2.15, 0, -3.652, 1.283, () => {
    const sections: [number, number, Finish][] = [
      [0.01, 0.147, steel],
      [0.157, 0.45, black],
      [0.607, 0.049, walnut],
      [0.656, 0.288, black],
      [0.944, 0.068, walnut],
    ];
    for (const [y, h, m] of sections) {
      const a = m === walnut ? 1.672 : 1.601,
        b = m === walnut ? 0.715 : 0.646;
      loft(
        m,
        [
          [y, a, b],
          [y + h, a, b],
          [y + h + 0.0005, 0.003, 0.003],
        ],
        84,
      );
    }
    at(-1.024, 1.013, 0.089, 0, orchids);
    till(s, 0.384, 1.013, 0.123);
    for (let k = -2; k <= 2; k++) at(k * 0.276, 1.013, 0.466, jitter(0.13), () => ringBox(k + 3));
  });
  for (const [x, y, z] of [
    [-1.731, 2.116, -2.529],
    [-1.563, 2.247, -3.563],
    [-1.227, 2.018, -4.529],
  ]) {
    round(steel, x, (3.54 + y + 0.326) / 2, z, 0.004, 3.54 - y - 0.326);
    at(x, y, z, 0, () =>
      loft(bulb, [
        [0, 0.094, 0.094],
        [0.033, 0.093, 0.093],
        [0.283, 0.036, 0.036],
        [0.326, 0.031, 0.031],
      ]),
    );
    s.room.lamps.push({ kind: 'ball', at: [x, y - 0.086, z], lm: 286, r: 0.054, color: [1, 0.746, 0.414] });
  }
  for (const z of [-2.037, -3.456, -4.875])
    at(4.43, 0, z, -Math.PI / 2, () => {
      box(walnut, 0, 1.591, 0.025, 1.402, 3.178, 0.05);
      box(black, 0, 1.218, 0.142, 1.397, 1.022, 0.178);
      for (let j = 0; j < 2; j++) {
        const y = 0.843 + j * 0.413;
        box(ivory, 0, y, 0.432, 1.378, 0.031, 0.388);
        for (let k = -3; k <= 3; k++) at(k * 0.178, y + 0.016, 0.435, jitter(0.164), () => watch(k + j + 4));
        f.tube(0, y + 0.342, 0.52, 1.291, 255);
      }
      f.windowGlass(0, 1.211, 0.633, 1.38, 1.049);
    });
  for (let k = -3; k <= 3; k++) {
    const x = k * 1.168;
    box(walnut, x, 1.735, -7.044, 1.162, 3.463, 0.145);
    box(black, x, 1.518, -6.934, 1.071, 1.06, 0.072);
    box(oakColor(), x, 0.49, -6.755, 1.157, 0.976, 0.421);
    for (const a of [-1, 1]) {
      box(walnut, x + 0.287 * a, 0.543, -6.536, 0.565, 0.839, 0.016);
      box(steel, x + 0.058 * a, 0.831, -6.517, 0.059, 0.014, 0.022);
    }
    box(steel, x, 0.064, -6.54, 1.152, 0.109, 0.014);
    for (let j = -1; j <= 1; j++) at(x + j * 0.34, 0.978, -6.716, jitter(0.119), () => bust(k + j + 4, 0.372));
    print('name', x, 1.682, -6.896, 0.723, 0.19);
    f.tube(x, 1.988, -6.533, 1.02, 327);
  }
  function oakColor() {
    return veneer(0xbf7347);
  }
  for (const z of [-1.128, -4.271, -6.034]) {
    box(ivory, 0, 3.29, z, 8.75, 0.18, 0.288);
    box(bulb, 0, 3.367, z + 0.15, 8.762, 0.028, 0.012);
    strip(0, 3.429, z, 8.54, 815);
  }
  for (const t of s.room.things) if (t.surface.glow) t.surface = { ...t.surface, glow: [2.6, 1.86, 1.13] };
  return s.room;
}
