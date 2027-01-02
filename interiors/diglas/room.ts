import { CylinderGeometry, IcosahedronGeometry } from 'three';
import { studio, finish, brass, till, type Finish } from '../kit/east.ts';
import { forms } from '../kit/eastForm.ts';
import { fittings, veneer, crystal } from '../kit/eastFit.ts';
export function room() {
  const s = studio('diglas', 'Cafe Diglas Wollzeile', 'r1541740', 8.91, 3.919, 9.68, 8.679771, 2.8875, 0.04);
  const { at, box, round, oval, print, put, pose, rand, jitter, strip } = s;
  const { loft, hoop, cord } = forms(s),
    f = fittings(s);
  const mahogany = veneer(0x482118),
    black = finish(0x170f11, 0.172),
    red = finish(0x940e1b, 0.31),
    cream = finish(0xffefcf, 0.614),
    silver = finish(0xe2e1df, 0.156, 0.824);
  const glow = { ...finish(0xffebcc), glow: [1.88, 1.01, 0.38] as [number, number, number] };
  s.shell(cream, 0x705236, cream, [], []);
  for (let i = 0; i < 18; i++)
    for (let j = 0; j < 20; j++)
      box([0xa98463, 0xcaa47c, 0xb89673][(i + j) % 3], (i - 8.5) * 0.495, 0.006, -0.242 - j * 0.484, 0.493, 0.012, 0.482, 0.001);
  for (let i = -1; i <= 1; i++) {
    put(
      'barrel',
      () => new CylinderGeometry(2.083, 2.083, 9.66, 56, 1, true, -0.794, 1.588),
      cream,
      pose(i * 2.97, 1.178, -4.84, 0, -Math.PI / 2),
    );
    // Ribs on the transverse arches, with a narrow lip on both edges.
    for (const z of [-2.946, -5.213, -7.481, -9.419]) {
      for (const a of [-1, 0, 1]) {
        cord(
          a === 0 ? cream : 0xe3c695,
          a === 0 ? 0.095 : 0.027,
          Array.from({ length: 25 }, (_, k) => {
            const u = (k - 12) * 0.0661;
            return [i * 2.97 + 2.083 * Math.sin(u), 1.157 + 2.083 * Math.cos(u), z + a * 0.102];
          }),
          36,
          16,
        );
      }
    }
    for (const z of [-1.062, -4.281, -7.554]) strip(i * 2.97, 3.084, z, 1.231, 278);
  }
  function chandelier(x: number, z: number, j: number) {
    const level = j === 0 ? 2.272 : 2.377;
    at(x, level, z, j * 0.55, () => {
      if (j === 0) {
        // The skirt alternates long and short strings of faceted pendants.
        for (let row = 0; row < 3; row++) {
          const r = 0.237 + row * 0.152,
            n = 32 + row * 16,
            y = 0.048 + row * 0.111;
          hoop(brass, 0, y, 0, r, 0.009, false, 80);
          for (let k = 0; k < n; k++)
            at(0, y, 0, (2 * Math.PI * k) / n, () => {
              const h = 0.213 + (k % 2) * 0.065;
              cord(
                brass,
                0.0014,
                [
                  [0, 0, r],
                  [0, -h, r],
                ],
                5,
              );
              for (let l = 0; l < 6; l++) {
                const c =
                  (l + k) % 7 === 0
                    ? { ...silver, glow: [1.73, 1.22, 0.81] as [number, number, number] }
                    : { ...silver, metal: 0.55, roughness: 0.091 };
                put('cut crystal', () => new IcosahedronGeometry(0.018).scale(1, 1.28, 1), c, pose(0, (-h * l) / 6, r));
              }
              put('prism', () => new IcosahedronGeometry(0.017).scale(1, 2.71, 1), { ...crystal, clear: 0.47 }, pose(0, -h, r));
              if (row === 2 && k % 4 === 0)
                cord(brass, 0.003, [
                  [0, 0.425, 0.049],
                  [0, 0.197, 0.336],
                  [0, 0, r],
                ]);
            });
        }
      }
      round(brass, 0, 0.698, 0, 0.009, 0.447);
      oval(brass, 0, 0.469, 0, 0.087, 0.117, 0.087);
      round(brass, 0, 0.222, 0, 0.023, 0.499);
      oval(brass, 0, -0.029, 0, 0.107, 0.094, 0.107);
      for (let k = 0; k < 8; k++)
        at(0, 0, 0, (k * Math.PI) / 4, () => {
          cord(brass, 0.012, [
            [0, 0.116, 0.014],
            [0, -0.016, 0.221],
            [0, 0.018, 0.355],
            [0, 0.181, 0.393],
          ]);
          round(brass, 0, 0.153, 0.393, 0.066, 0.022, 0.068);
          round(cream, 0, 0.206, 0.393, 0.019, 0.096);
          loft(
            j % 2 ? { ...red, glow: [0.46, 0.016, 0.009] } : glow,
            [
              [0.228, 0.104, 0.104, 0.393, 0.026],
              [0.391, 0.069, 0.069, 0.393, 0.024],
            ],
            80,
            20,
          );
          for (const h of [0.227, 0.389]) hoop(brass, 0, h, 0.393, h < 0.3 ? 0.104 : 0.069, 0.003);
          oval(glow, 0, 0.25, 0.393, 0.034, 0.051, 0.034);
          for (let t = 0; t < 12; t++) {
            const u = t / 11;
            oval(crystal, 0, 0.426 - u * 0.299 - 0.129 * Math.sin(Math.PI * u), 0.09 + 0.291 * u, 0.014, 0.017, 0.014, 8);
          }
          for (let q = -1; q <= 1; q++) {
            const y = -0.094 + q * 0.009;
            cord(
              brass,
              0.0015,
              [
                [0, 0.024, 0.309],
                [q * 0.044, y, 0.3],
              ],
              6,
            );
            put(
              'prism',
              () => new IcosahedronGeometry(0.017, 0).scale(1, 2.71, 1),
              { ...crystal, clear: 0.77 },
              pose(q * 0.044, y - 0.039, 0.3),
            );
          }
        });
    });
    s.room.lamps.push({ kind: 'ball', at: [x, level + 0.038, z], lm: j === 0 ? 843 : 523, r: 0.274, color: [1, 0.638, 0.34] });
  }
  for (const x of [-2.967, 0, 2.967]) {
    // Keep direct warm light at the front without projecting loose crystals.
    strip(x, 3.06, -1.602, 1.08, x ? 523 : 843);
    chandelier(x, -7.92, x ? 3 : 2);
  }
  function chair() {
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        at(a * 0.164, 0.012, b * 0.164, 0, () => round(mahogany, 0, 0.218, 0, 0.016, 0.436, 0.024, 12), -b * 0.054, a * 0.054);
    box(red, 0, 0.472, 0, 0.439, 0.099, 0.422, 0.043);
    at(0, 0.473, 0, Math.PI, () => {
      for (const r of [0.226, 0.18])
        loft(
          red,
          [
            [0, r, r],
            [0.264, r + 0.015, r + 0.015, 0.039],
            [0.386, r + 0.007, r + 0.007, 0.055],
          ],
          36,
          0,
          2.597,
        );
      cord(
        red,
        0.026,
        Array.from({ length: 17 }, (_, i) => [0.209 * Math.sin((i - 8) * 0.162), 0.38, 0.055 + 0.209 * Math.cos((i - 8) * 0.162)]),
      );
      for (const a of [-1, 1])
        cord(red, 0.024, [
          [a * 0.194, 0.012, 0.057],
          [a * 0.211, 0.263, 0.098],
          [a * 0.202, 0.379, 0.113],
        ]);
    });
  }
  function booth(w: number) {
    box(mahogany, 0, 0.215, 0, w, 0.406, 0.615);
    box(red, 0, 0.47, 0, w, 0.105, 0.626, 0.047);
    at(0, 0.829, -0.225, 0, () => box(red, 0, 0, 0, w, 0.61, 0.151, 0.052), -0.095);
    box(mahogany, 0, 1.156, -0.25, w, 0.028, 0.176);
    for (let k = -4; k <= 4; k++) oval(0x710f1f, k * w * 0.103, 0.783, -0.146, 0.012);
  }
  function service() {
    round(cream, 0, 0.01, 0, 0.081, 0.02, 0.087);
    round(cream, 0, 0.058, 0, 0.038, 0.079, 0.052, 36);
    round(0x492311, 0, 0.098, 0, 0.046, 0.002);
    hoop(brass, 0, 0.097, 0, 0.051, 0.002);
    hoop(cream, 0.053, 0.064, 0, 0.021, 0.005, true);
    round(crystal, 0.138, 0.064, 0.03, 0.028, 0.124, 0.035);
    round({ ...crystal, clear: 0.822 }, 0.138, 0.052, 0.03, 0.028, 0.089, 0.031);
    box(silver, -0.111, 0.003, 0.008, 0.009, 0.005, 0.123);
    oval(silver, -0.111, 0.006, -0.061, 0.013, 0.004, 0.029);
  }
  const marble = finish(0xf3dfc7, 0.221);
  const linen = finish(0xfffcf6, 0.88);
  function table(x: number, z: number) {
    at(x, 0, z, 0, () => {
      round(black, 0, 0.042, 0, 0.216, 0.061, 0.158);
      round(brass, 0, 0.383, 0, 0.047, 0.631, 0.043);
      box(mahogany, 0, 0.721, 0, 0.763, 0.057, 0.703, 0.025);
      box(marble, 0, 0.759, 0, 0.77, 0.019, 0.71, 0.009);
      if (z > -0.9) {
        for (let k = -3; k <= 3; k++)
          cord(
            k % 2 ? 0xb2a69d : 0xd2b194,
            0.00092,
            Array.from({ length: 11 }, (_, j) => [(j - 5) * 0.074, 0.7683, k * 0.067 + (j - 5) * 0.019 + jitter(0.017)]),
            16,
          );
      } else {
        box(linen, 0, 0.77, 0, 0.776, 0.003, 0.719, 0.001);
        for (const a of [-1, 1]) {
          box(linen, 0, 0.67, a * 0.358, 0.778, 0.199, 0.007);
          box(linen, a * 0.387, 0.674, 0, 0.007, 0.19, 0.709);
        }
      }
      if (x === -0.612) {
        at(-0.177, 0.769, 0.141, 0.067, service);
        at(-0.186, 0.769, -0.149, -0.076, () => {
          for (let k = 0; k < 6; k++) box(linen, 0, 0.0007 + k * 0.0016, 0, 0.321 - k * 0.001, 0.0015, 0.239, 0.0007);
          print('paper', 0, 0.0098, 0, 0.315, 0.238, -Math.PI / 2);
        });
        return;
      }
      for (const a of [-1, 1]) {
        at(a * 0.152, z > -0.9 ? 0.769 : 0.772, a * 0.14, jitter(0.225), service);
      }
      at(0, z > -0.9 ? 0.769 : 0.772, -0.026, 0.186, () => {
        box(mahogany, 0, 0.119, 0, 0.203, 0.237, 0.019);
        print('shop', 0, 0.123, 0.0097, 0.199, 0.061);
        box(brass, 0, 0.012, 0, 0.223, 0.022, 0.071);
      });
    });
  }
  at(-3.941, 0.012, -1.56, Math.PI / 2, () => booth(2.614));
  table(-3.187, -0.636);
  table(-3.187, -2.133);
  for (const z of [-0.618, -2.124]) at(-2.48, 0, z, -1.591 + jitter(0.162), chair);
  at(-0.621, 0.012, -1.334, 0, () => booth(1.7));
  table(-0.612, -0.579);
  for (const a of [-1, 1]) at(-0.612 + a * 0.701, 0, -0.569, -a * 1.57, chair);
  // A linen-covered corner table facing the window.
  at(-2.975, 0.769, -0.811, -0.435, () => {
    box(mahogany, 0, 0.011, 0, 0.172, 0.021, 0.242);
    print('menu', 0, 0.022, 0, 0.166, 0.235, -Math.PI / 2);
  });
  at(-0.432, 0.769, -0.481, -0.159, () => {
    round(silver, 0, 0.011, 0, 0.086, 0.022, 0.099);
    for (let a = 0; a < 3; a++) {
      box(0x623723, 0, 0.032 + a * 0.022, 0, 0.122, 0.019, 0.062);
      box(a < 2 ? 0xb85416 : 0x411c15, 0, 0.043 + a * 0.022, 0, 0.123, 0.005, 0.063, 0.002);
    }
    oval(0x34140e, 0.018, 0.091, 0, 0.017, 0.006, 0.017);
    for (let k = 0; k < 5; k++) oval(cream, 0.012, 0.028 + k * 0.008, 0.057, 0.026 - k * 0.003, 0.008, 0.024 - k * 0.003);
  });
  for (const a of [-1, 1]) {
    at(a * 4.432, 0, -4.838, (-a * Math.PI) / 2, () => {
      box(mahogany, 0, 1.124, -0.018, 9.662, 2.224, 0.008);
      box(mahogany, 0, 2.257, 0.056, 9.662, 0.071, 0.114);
      box(brass, 0, 2.292, 0.097, 9.662, 0.009, 0.027);
      for (let i = -9; i <= 9; i++) {
        box(veneer(i % 2 ? 0x532719 : 0x592a1c), i * 0.504, 1.722, 0.006, 0.471, 0.968, 0.04);
        box(mahogany, i * 0.504 + 0.248, 1.685, 0.049, 0.029, 1.044, 0.053);
      }
    });
    for (let j = 0; j < 4; j++)
      at(a * 4.395, 0, [-1.902, -4.367, -6.906, -8.984][j], (-a * Math.PI) / 2, () => {
        box(mahogany, 0, 0.625, 0, j === 3 ? 1.319 : 1.69, 1.22, 0.091);
        for (let k = -3; k <= 3; k++)
          box(veneer(k % 2 ? 0x6c3124 : 0x572117), k * (j === 3 ? 0.181 : 0.232), 0.614, 0.054, j === 3 ? 0.168 : 0.218, 1.14, 0.019);
        box(brass, 0, 1.213, 0.062, j === 3 ? 1.328 : 1.709, 0.023, 0.043);
        for (let k = -1; k <= 1; k++) {
          if (j === 3 && k !== 0) continue;
          const x = k * 0.511;
          box(mahogany, x, 1.834, 0.016, 0.471, 0.617, 0.058);
          box(brass, x, 1.834, 0.051, 0.419, 0.566, 0.012);
          box(cream, x, 1.834, 0.06, 0.408, 0.554, 0.006);
          print('print' + ((k + 1 + j) % 3), x, 1.834, 0.064, 0.374, 0.474);
        }
      });
  }
  for (const a of [-1, 1]) {
    at(a * 3.312, 0, -9.632, 0, () => {
      box(mahogany, 0, 1.112, 0, 2.275, 2.198, 0.09);
      for (let k = -2; k <= 2; k++) box(veneer(0x5b281a), k * 0.443, 1.113, 0.053, 0.413, 2.082, 0.015);
      box(brass, 0, 2.234, 0.044, 2.274, 0.023, 0.076);
    });
  }
  table(-3.218, -4.076);
  for (const a of [-1, 1]) at(-3.218, 0, -4.076 + a * 0.656, a === 1 ? Math.PI : 0, chair);
  at(-2.503, 0, -4.071, -1.557, chair);
  at(-3.186, 0, -1.378, 0.107, chair);
  const icing = finish(0xfff2e3, 0.333),
    choc = finish(0x481911, 0.214),
    jam = finish(0xa30728, 0.28),
    sponge = 0xe6b765;
  function cake(i: number) {
    const c = i % 8;
    round(silver, 0, 0.007, 0, 0.078, 0.014, 0.081);
    round(silver, 0, 0.049, 0, 0.037, 0.072, 0.019);
    round(cream, 0, 0.09, 0, 0.144, 0.013, 0.156, 48);
    hoop(brass, 0, 0.097, 0, 0.149, 0.0018);
    if (c === 4 || c === 6) {
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++)
          at(a * 0.071, 0.097, b * 0.067, jitter(0.068), () => {
            if (c === 6) {
              box(sponge, 0, 0.011, 0, 0.064, 0.022, 0.059);
              box(jam, 0, 0.024, 0, 0.064, 0.005, 0.059, 0.002);
              box(icing, 0, 0.045, 0, 0.064, 0.037, 0.059);
              box(0xffdf8c, 0, 0.067, 0, 0.064, 0.008, 0.059, 0.003);
              box(icing, 0, 0.072, 0, 0.063, 0.003, 0.058, 0.001);
              return;
            }
            box(0xf7678a, 0, 0.033, 0, 0.063, 0.066, 0.057, 0.007);
            cord(
              icing,
              0.0011,
              [
                [-0.026, 0.066, -0.021],
                [0.014, 0.067, -0.016],
                [0.019, 0.067, -0.009],
                [-0.017, 0.067, 0.002],
                [-0.019, 0.067, 0.011],
                [0.024, 0.067, 0.017],
              ],
              32,
            );
          });
      return;
    }
    const top = [choc, icing, sponge, 0xf5c967, icing, 0xf5d9a0, choc, 0xffa537][c];
    for (let k = 0; k < 3; k++) {
      round(c === 0 ? choc : sponge, 0, 0.109 + k * 0.025, 0, 0.132, 0.024, 0.132, 48);
      round(k === 2 ? top : k === 1 ? jam : icing, 0, 0.1225 + k * 0.025, 0, 0.133, 0.005, 0.133, 48);
    }
    for (let k = 0; k < 14; k++)
      at(0, 0.176, 0, (k * Math.PI) / 7, () => {
        if (c !== 1) box(c === 0 ? 0x351716 : 0xbc8243, 0, 0, 0.063, 0.001, 0.001, 0.126, 0);
        if (c === 1 || c === 7)
          for (let j = 0; j < 5; j++) oval(c === 1 ? jam : 0xef8216, jitter(0.012), 0.002, 0.026 + j * 0.022, 0.009, 0.008, 0.009, 10);
        else if (c === 5)
          cord(
            choc,
            0.0019,
            [
              [0, 0, 0.006],
              [0.014, 0.002, 0.059],
              [0.007, 0.002, 0.118],
            ],
            8,
          );
        else oval(c === 0 ? choc : icing, 0, 0.006, 0.103, 0.013, 0.008, 0.012);
      });
  }
  function casework(w: number, id: number) {
    box(mahogany, 0, 0.3565, 0, w, 0.689, 0.829, 0.032);
    for (const a of [-1, 1]) {
      box(0x341514, a * w * 0.241, 0.395, 0.423, w * 0.445, 0.438, 0.015);
      box(mahogany, a * w * 0.241, 0.396, 0.436, w * 0.427, 0.407, 0.011);
      for (const b of [-1, 1]) round(brass, a * (w * 0.5 - 0.032), 1.147, b * 0.36, 0.014, 0.861);
      at(a * (w / 2 - 0.014), 1.143, 0, (a * Math.PI) / 2, () => f.windowGlass(0, 0, 0, 0.736, 0.849));
    }
    if (id === 1) {
      box(mahogany, 0, 1.161, -0.391, w, 0.912, 0.047);
      box(cream, 0, 1.162, -0.361, w - 0.042, 0.848, 0.018);
      for (const a of [-1, 1]) box(brass, a * w * 0.237, 1.141, -0.35, 0.009, 0.841, 0.009);
    }
    box(cream, 0, 0.717, 0, w, 0.032, 0.849);
    for (let j = 0; j < (id === 1 ? 2 : 3); j++) {
      const y = 0.733 + j * (id === 1 ? 0.405 : 0.283);
      if (j && id === 1) box(cream, 0, y - 0.009, 0, w - 0.051, 0.018, 0.714);
      else if (j) f.windowGlass(0, y, 0, w - 0.051, 0.714, -Math.PI / 2);
      box(brass, 0, y + 0.006, 0.368, w, 0.012, 0.013);
      const n = Math.floor((w - 0.052) / 0.33);
      for (let k = 0; k < n; k++) {
        const x = ((k - (n - 1) / 2) * (w - 0.059)) / n,
          i = id === 1 ? [1, 4, 6, 0, 1, 4, 6][(k + j * 2) % 7] : (k + j * 2 + id) % 8;
        if (id === 1) round(silver, x, y + 0.04, -0.159, 0.082, 0.08);
        at(x, y + (id === 1 ? 0.08 : 0), -0.159, jitter(0.121), () => cake(i + 2));
        at(x, y, 0.157, jitter(0.125), () => cake(i));
        at(
          x + 0.052,
          y + 0.028,
          0.331,
          jitter(0.064),
          () => {
            box(cream, 0, 0, 0, 0.135, 0.056, 0.004);
            print('' + i, 0, 0, 0.0022, 0.134, 0.055);
          },
          -0.252,
        );
      }
      f.tube(0, y + (id === 1 ? 0.369 : 0.249), 0.285, w - 0.085, 151 * w);
    }
    if (id === 1) box(cream, 0, 1.58, 0, w, 0.021, 0.764);
    else f.windowGlass(0, 1.59, 0, w, 0.764, -Math.PI / 2);
    for (const a of [-1, 1]) box(brass, 0, 1.58, a * 0.375, w, 0.021, 0.015);
    for (const a of [-1, 1])
      at(a * 0.754, 1.591, -0.02, jitter(0.146), () => {
        cake(a < 0 ? 1 : 4);
        // Cloche and turned handle.
        loft(
          crystal,
          [
            [0.094, 0.152, 0.152],
            [0.194, 0.151, 0.151],
            [0.246, 0.126, 0.126],
            [0.281, 0.075, 0.075],
            [0.291, 0.009, 0.009],
          ],
          48,
        );
        hoop(silver, 0, 0.098, 0, 0.153, 0.0025);
        oval(silver, 0, 0.301, 0, 0.018, 0.012, 0.018);
      });
    box(mahogany, 0, 0.373, 0.431, 0.482, 0.138, 0.019);
    print('shop', 0, 0.373, 0.441, 0.464, 0.113);
    for (const a of [-1, 1]) {
      round(brass, a * 0.193, 1.667, 0, 0.006, 0.151);
      box(brass, a * w * 0.237, 0.145, 0.447, w * 0.402, 0.008, 0.005);
    }
    box(mahogany, 0, 1.767, 0, 0.481, 0.133, 0.023);
    print('shop', 0, 1.767, 0.012, 0.463, 0.112);
    if (id !== 1) f.windowGlass(0, 1.154, 0.381, w - 0.024, 0.841);
  }
  at(2.85, 0, -0.742, -0.015, () => casework(2.527, 1));
  at(-0.27, 0, -4.236, 0, () => casework(3.157, 4));
  at(2.847, 0.012, -3.956, -0.311, () => {
    for (const x of [-0.678, 0.678]) for (const z of [-0.446, 0.446]) round(black, x, 0.3015, z, 0.029, 0.603, 0.047);
    box(black, 0, 0.701, 0, 1.645, 0.196, 1.11, 0.062);
    box(black, 0, 0.936, 0, 1.619, 0.282, 1.041, 0.049);
    box(black, 0, 1.097, 0, 1.658, 0.04, 1.075, 0.018);
    box(black, 0, 0.71, 0.66, 1.591, 0.053, 0.21);
    for (let k = 0; k < 52; k++) {
      const x = (k - 25.5) * 0.0278;
      box(cream, x, 0.753, 0.643, 0.027, 0.031, 0.195, 0.002);
      if (k % 7 !== 2 && k % 7 !== 6 && k < 51) box(black, x + 0.0139, 0.778, 0.614, 0.014, 0.029, 0.118, 0.002);
    }
    for (const a of [-1, 1]) box(black, 0.754 * a, 0.788, 0.662, 0.05, 0.133, 0.211);
  });
  for (const a of [-1, 1])
    for (const z of [-5.886, -8.017]) {
      at(a * 3.906, 0.012, z, (-a * Math.PI) / 2, () => booth(1.976));
      table(a * 3.119, z);
      at(a * 2.434, 0, z, a * 1.57, chair);
    }
  box(mahogany, 0, 0.501, -6.499, 3.675, 0.98, 0.775);
  box(cream, 0, 1.016, -6.498, 3.811, 0.052, 0.847);
  till(s, -0.76, 1.042, -6.439);
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.846;
    box(mahogany, x, 1.307, -9.475, 0.831, 2.586, 0.363);
    for (let j = 0; j < 4; j++) {
      const y = 0.995 + 0.368 * j;
      box(mahogany, x, y, -9.109, 0.838, 0.04, 0.369);
      for (let k = -3; k <= 3; k++) {
        const h = 0.144 + rand() * 0.059;
        round([0x56231b, 0x384729, 0xa7541b, 0x22181a][(k + j + 3) % 4], x + k * 0.107, y + 0.02 + h / 2, -9.097, 0.04, h, 0.038, 16);
        round(cream, x + k * 0.107, y + 0.097, -9.097, 0.041, 0.092, 0.041, 16);
        round(brass, x + k * 0.107, y + h + 0.062, -9.097, 0.016, 0.084, 0.013, 16);
      }
      f.tube(x, y + 0.307, -8.966, 0.753, 144);
    }
  }
  for (const a of [-1, 1])
    for (const z of [-0.753, -3.051, -5.683, -8.13]) {
      box(mahogany, 4.369 * a, 1.289, z, 0.143, 2.548, 0.306);
      round(glow, a * 4.155, 2.183, z, 0.119, 0.222, 0.092);
      oval(brass, 4.199 * a, 2.035, z, 0.092);
    }
  for (const a of [-1, 1]) {
    for (const z of [-0.753, -3.051, -5.683, -8.13]) {
      cord(brass, 0.019, [
        [a * 4.323, 1.941, z],
        [a * 4.134, 1.948, z],
        [a * 4.155, 2.041, z],
      ]);
      s.room.lamps.push({ kind: 'ball', at: [4.269 * a, 2.278, z], r: 0.067, lm: 127, color: [1, 0.624, 0.336] });
    }
    for (const z of [-2.946, -7.481])
      at(a * 1.49, 0, z, 0, () => {
        box(cream, 0, 2.042, 0, 0.273, 0.822, 0.375);
        box(mahogany, 0, 0.81, 0, 0.304, 1.596, 0.406);
        box(mahogany, 0, 1.603, 0, 0.337, 0.056, 0.449);
        box(cream, 0, 2.53, 0, 0.393, 0.154, 0.526);
        box(cream, 0, 2.628, 0, 0.276, 0.043, 0.376);
      });
  }
  for (const t of s.room.things) if (t.surface.glow && t.surface.glow[0] > 3) t.surface = { ...t.surface, glow: [1.88, 1.183, 0.707] };
  const photo = 'https://wollzeile.diglas.at/images/interior-wide.webp';
  s.room.boards = {
    shop: { photo },
    0: { photo },
    1: { photo },
    2: { photo },
    3: { photo },
    4: { photo },
    5: { photo },
    6: { photo },
    7: { photo },
    menu: { photo },
  };
  return s.room;
}
