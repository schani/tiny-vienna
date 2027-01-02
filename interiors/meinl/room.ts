import { studio, finish, brass, till } from '../kit/east.ts';
import { fittings, veneer, crystal } from '../kit/eastFit.ts';
import { cream, chrome, details } from '../kit/west.ts';
import { grain } from '../kit/westFit.ts';
import { black, cafe } from '../kit/westCafe.ts';
import type { Interior } from '../types.ts';

export function room(): Interior {
  const s = studio('meinl', 'Julius Meinl', 'r1535239', 9.4, 4.29, 7.41, 8.369671, 3.3, 0.02);
  const { box, round, at, oval, print, strip, rand, jitter } = s,
    { rod, ring, curve } = details(s);
  const { floor, cup, bottle } = cafe(s),
    { windowGlass, tube, sprinkler, speaker } = fittings(s);
  const oak = veneer(0xa36741),
    nut = veneer(0x59352a),
    teal = finish(0x063d41, 0.17),
    pink = finish(0xee2774, 0.3);
  s.shell(0xded1be, 0x8e7354, 0xe6dfd4, [-3.763, -0.04, 1.853, 3.9], [-0.841, -3.608, -6.269], 792);
  for (const l of s.room.lamps) if (l.kind === 'disc') l.beam = 35;
  floor(9.4, 7.41, 15, 12, [0xe1d5bf, 0xd1c4af, 0xded2bf, 0xe8dbc4]);
  const frame = finish(0x332727, 0.27, 0.23);
  // Exposed ductwork and timber lattice below the open ceiling.
  for (let i = 0; i < 6; i++) {
    const z = -0.64 - i * 1.217;
    rod(chrome, [-4.69, 4.087, z], [4.69, 4.087, z], 0.105);
    for (let j = -4; j <= 4; j++)
      at(
        j * 1.041,
        4.087,
        z,
        Math.PI / 2,
        () => {
          round(black, 0, 0, 0, 0.109, 0.016);
        },
        Math.PI / 2,
      );
  }
  for (let j = 0; j < 6; j++)
    for (let i = -4; i < 4; i++) {
      const x = (i + 0.5) * 1.153,
        z = -0.667 - 1.181 * j;
      for (const t of [-1, 1])
        at(x, 3.762, z, t * 0.773, () => {
          box(frame, 0, 0, 0, 0.084, 0.121, 1.655);
          box(black, 0, -0.061, 0, 0.032, 0.006, 1.655, 0.001);
        });
      if (j % 2 && i % 3 === 0) {
        box(cream, x, 3.761, z, 0.506, 0.054, 0.504);
        for (let k = 0; k < 23; k++) at(x, 3.732, z, (k * Math.PI * 2) / 23, () => box(black, 0, 0, 0.143, 0.012, 0.004, 0.124, 0));
      }
    }
  // Two rails visible below the diagonal grid in the café photograph.
  // Set the swivelling lamp heads clear of the beams and ductwork.
  for (const [z, stations] of [
    [-3.39, [-3.326, -2.608, -1.156, -0.384, 1.085, 2.627, 3.38]],
    [-5.39, [-3.763, -2.306, -1.153, -0.04, 1.853]],
  ] as const) {
    box(black, 0, 3.679, z, 9.34, 0.04, 0.047);
    for (const x of stations) {
      if (z > -5)
        s.room.lamps.push({
          kind: 'disc',
          at: [x, 3.449, z + 0.064],
          to: [x < 0 ? 0.17 : -0.17, -1, 0.36],
          beam: 34,
          r: 0.055,
          lm: 1050,
          color: [1, 0.857, 0.681],
        });
      box(frame, x, 3.637, z, 0.078, 0.056, 0.067);
      at(
        x,
        3.611,
        z,
        0,
        () => {
          round(black, 0, -0.071, 0, 0.066, 0.147, 0.057, 18);
          round({ ...cream, glow: [3.7, 3.19, 2.606] }, 0, -0.146, 0, 0.055, 0.005, 0.055, 18);
        },
        z < -5 ? 0.86 : -0.35,
        x < 0 ? 0.17 : -0.17,
      );
    }
  }
  speaker(-2, -1.8);
  sprinkler(2, -2.3);
  function packet(i: number) {
    box(teal, 0, 0.102, 0, 0.166, 0.204, 0.113, 0.012);
    box(teal, 0, 0.222, 0, 0.17, 0.045, 0.058);
    box(brass, 0, 0.228, 0, 0.17, 0.011, 0.06);
    print('coffee' + i, 0, 0.109, 0.057, 0.153, 0.171);
    box(i % 2 ? pink : brass, 0, 0.207, 0.058, 0.169, 0.018, 0.009);
    for (const t of [-1, 1]) at(t * 0.032, 0.224, 0.063, 0, () => oval(i % 2 ? pink : brass, 0, 0, 0, 0.041, 0.016, 0.01), 0, t * 0.361);
  }
  // Glasses and coffee parcels in brass-framed cubbies against teal tiles.
  function backbar(w: number, n: number) {
    box(nut, 0, 1.78, -0.239, w, 3.56, 0.143);
    box(black, 0, 0.524, 0, w, 1.028, 0.686);
    box(chrome, 0, 1.059, 0, w, 0.049, 0.732);
    for (let k = 0; k < n; k++) {
      const x = w * ((k + 0.5) / n - 0.5),
        dx = w / n;
      box(nut, x, 0.536, 0.352, dx - 0.018, 0.953, 0.022);
      box(brass, x, 0.93, 0.366, 0.216, 0.014, 0.019);
      for (let i = -2; i <= 2; i++)
        for (let j = 0; j < 4; j++) box(teal, x + (i * dx) / 5, 1.18 + j * 0.187, -0.147, dx / 5 - 0.003, 0.184, 0.034, 0.001);
      for (let j = 0; j < 3; j++) {
        const y = 1.878 + 0.403 * j;
        box(brass, x, y, 0, dx, 0.025, 0.293);
        box(brass, x - dx * 0.49, y + 0.188, 0, 0.018, 0.38, 0.301);
        tube(x, y + 0.331, 0.119, dx - 0.065, 166);
        if (!j) {
          box({ ...teal, glow: [0.012, 0.34, 0.39] }, x, y + 0.195, -0.134, dx - 0.028, 0.365, 0.01);
          box(brass, x, y + 0.018, 0.145, dx - 0.017, 0.026, 0.01);
        }
        if (j === 1 || k % 3 === 0)
          for (let i = -2; i <= 2; i++) at(x + i * dx * 0.19, y + 0.013, 0.023, jitter(0.036), () => packet((i + k + 2 + j) % 6));
        else
          for (let i = -4; i <= 4; i++)
            at(x + i * dx * 0.104, y + 0.013, 0.02, jitter(0.06), () => {
              round(crystal, 0, 0.004, 0, 0.039, 0.008);
              round(chrome, 0, 0.065, 0, 0.003, 0.12, 0.003, 8);
              round(finish(0xd6e3de, 0.17, 0.4), 0, 0.111, 0, 0.023, 0.011, 0.027, 12);
              round(crystal, 0, 0.163, 0, 0.026, 0.123, 0.042, 20);
              round(chrome, 0, 0.224, 0, 0.042, 0.005, 0.042, 16);
            });
      }
      for (let i = -8; i <= 8; i++) box(nut, x + (i * dx) / 17, 3.305, -0.072, 0.029, 0.48, 0.165);
    }
  }
  at(-1.183, 0, -6.908, 0, () => backbar(6.63, 7));
  at(-4.304, 0, -3.195, Math.PI / 2, () => backbar(5.634, 6));
  // Rounded end of the ribbed café bar. The brass rail follows the return.
  const end = -0.528;
  for (const [y, h, r, f] of [
    [0.123, 0.226, 0.488, black],
    [0.631, 0.839, 0.484, nut],
    [1.076, 0.053, 0.556, brass],
    [1.137, 0.071, 0.565, oak],
  ] as const) {
    box(f, -2.248, y, -2.121, 3.44, h, 2 * r, 0.011);
    round(f, end, y, -2.121, r, h, r, 56);
  }
  for (let i = 0; i < 64; i++) box(oak, -3.922 + i * 0.053, 0.642, -1.63, 0.028, 0.813, 0.032);
  for (let i = 0; i < 28; i++) {
    const a = ((i + 0.5) * Math.PI) / 28;
    at(end, 0.642, -2.121, a, () => box(oak, 0, 0, 0.487, 0.029, 0.813, 0.032));
  }
  rod(brass, [-3.88, 0.282, -1.469], [end, 0.282, -1.469], 0.018);
  curve(brass, 0.018, [end, 0.282, -1.469], [end + 0.461, 0.282, -1.66], [end + 0.652, 0.282, -2.121], [end + 0.461, 0.282, -2.582]);
  for (const a of [0, 0.72, 1.57, 2.36])
    rod(
      brass,
      [end + 0.478 * Math.sin(a), 0.282, -2.121 + 0.478 * Math.cos(a)],
      [end + 0.652 * Math.sin(a), 0.282, -2.121 + 0.652 * Math.cos(a)],
      0.013,
    );
  for (const x of [-3.402, -2.571, -1.802, -0.936]) {
    round(black, x, 0.045, -1.133, 0.249, 0.074);
    round(brass, x, 0.392, -1.133, 0.041, 0.648);
    round(black, x, 0.765, -1.133, 0.229, 0.104, 0.238);
    ring(brass, x, 0.293, -1.133, 0.19, 0.01);
    for (const t of [-1, 1]) rod(brass, [x + t * 0.17, 0.756, -1.011], [x + t * 0.17, 0.94, -0.949], 0.011);
    oval(black, x, 0.959, -0.941, 0.219, 0.102, 0.049, 20);
    round(chrome, x, 1.181, -1.85, 0.169, 0.016);
    cup(x - 0.053, 1.189, -1.869, cream);
    round(crystal, x + 0.088, 1.246, -1.862, 0.031, 0.114, 0.046);
    box(0x492315, x + 0.045, 1.202, -1.753, 0.032, 0.026, 0.037);
  }
  for (let k = 0; k < 4; k++) {
    const x = -2.88 + k * 0.327;
    round(chrome, x, 1.489, -2.356, 0.049, 0.633);
    curve(chrome, 0.041, [x, 1.797, -2.356], [x, 1.87, -2.294], [x, 1.867, -2.203], [x, 1.802, -2.167]);
    round(black, x, 1.777, -2.167, 0.015, 0.058);
    s.disc('seal', x, 1.663, -2.301, 0.063);
  }
  for (const x of [-3.055, -1.507]) {
    print('card', x, 1.418, -2.255, 0.314, 0.421);
    box(teal, x, 1.4, -2.266, 0.325, 0.453, 0.019);
    for (let j = 0; j < 2; j++) at(x + 0.261 + j * 0.189, 1.173, -2.228, jitter(0.069), () => packet(j + 1));
  }
  // Clustered glass globe lamps suspended over the customer side.
  for (const [x, y, z] of [
    [-3.277, 2.759, -1.41],
    [-2.954, 2.446, -1.285],
    [-1.139, 2.477, -2.039],
    [-0.957, 2.681, -2.195],
  ]) {
    rod(brass, [x, 4.289, z], [x, y, z], 0.007);
    round(brass, x, y + 0.139, z, 0.051, 0.092);
    const globe = y > 2.6 ? 0.115 : 0.158;
    oval({ ...cream, glow: y > 2.6 ? [3.9, 2.65, 0.48] : [2.8, 2.76, 1.65] }, x, y, z, globe, globe, globe, 32);
    s.room.lamps.push({ kind: 'ball', at: [x, y - 0.177, z], r: 0.061, lm: 307, color: [1, 0.731, 0.467] });
  }
  // Chilled patisserie counter along the right-hand side of the entry.
  function sweet(i: number) {
    const c = [0xead39c, 0xe88925, 0x961f2a, 0xced584, 0xad723a, 0x51241d][i];
    box(0x9b5026, 0, 0.014, 0, 0.096, 0.028, 0.084, 0.008);
    box(c, 0, 0.036, 0, 0.093, 0.024, 0.081, 0.006);
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4 + jitter(0.31),
        r = (0.012 + jitter(0.002)) * Math.sqrt(j);
      oval(j % 3 ? c : cream, r * Math.sin(a), 0.051, r * Math.cos(a), 0.012, 0.008, 0.01, 8);
    }
  }
  function casework(w: number, n: number) {
    box(teal, 0, 0.384, 0, w, 0.749, 0.835, 0.033);
    box(brass, 0, 0.772, 0, w + 0.012, 0.055, 1.026, 0.021);
    box(teal, 0, 0.841, 0, w, 0.083, 0.869, 0.016);
    windowGlass(0, 1.194, 0.407, w, 0.624);
    windowGlass(0, 1.507, 0, w, 0.822, -Math.PI / 2);
    for (const side of [-1, 1]) {
      box(chrome, side * (w / 2 - 0.008), 1.196, 0.407, 0.016, 0.629, 0.016);
      at(side * (w / 2 - 0.008), 1.194, 0, (side * Math.PI) / 2, () => windowGlass(0, 0, 0, 0.81, 0.624));
    }
    // Low trays of patisserie, then the shelf of small dark bowls with red lids.
    for (const y of [0.893, 1.103]) {
      box(chrome, 0, y, 0, w, 0.021, 0.773);
      tube(0, y + 0.171, 0.319, w - 0.058, 695);
      for (let i = 0; i < n; i++) {
        const x = w * ((i + 0.5) / n - 0.5),
          c = (i + (y > 1 ? 2 : 0)) % 6;
        box(brass, x, y + 0.015, 0, 0.347, 0.009, 0.671);
        for (let j = -1; j <= 1; j++)
          for (let k = -2; k <= 2; k++)
            at(x + j * 0.11, y + 0.02, k * 0.119, jitter(0.061), () => {
              if (i !== 2) return sweet(c);
              // Small green bottles visible through the right half of the glass.
              const green = finish(0x278362, 0.13);
              round(green, 0, 0.045, 0, 0.032, 0.09, 0.033, 12);
              round(green, 0, 0.105, 0, 0.033, 0.03, 0.015, 12);
              round(green, 0, 0.13, 0, 0.015, 0.02, 0.015, 12);
              round(0xa72e25, 0, 0.143, 0, 0.016, 0.011, 0.016, 12);
            });
        print('cake' + c, x, y + 0.036, 0.371, 0.109, 0.047, -0.21);
      }
    }
    box(chrome, 0, 1.295, 0, w, 0.012, 0.77);
    box(chrome, 0, 1.503, 0.408, w, 0.012, 0.012);
    for (const y of [0.897, 1.106, 1.294]) box(finish(0xa4cec9, 0.122, 0.33), 0, y, 0.391, w, 0.011, 0.015, 0.002);
    tube(0, 1.475, -0.199, w - 0.078, 493);
    for (let j = 0; j < Math.floor(w / 0.154); j++) {
      const x = -w / 2 + 0.092 + j * 0.154;
      round(black, x, 1.348, 0.239, 0.044, 0.094, 0.065, 16);
      round(0xbe2334, x, 1.4, 0.239, 0.069, 0.014, 0.069, 16);
      s.disc('seal', x, 1.363, 0.299, 0.025);
    }
  }
  at(2.623, 0, -1.648, 0, () => casework(3.341, 9));
  at(3.738, 0, -3.347, -Math.PI / 2, () => casework(2.43, 6));
  box(cream, 1.773, 2.142, -2.578, 0.733, 4.268, 0.737);
  box(teal, 1.74, 1.722, -1.719, 0.289, 0.427, 0.023);
  print('menu', 1.74, 1.722, -1.706, 0.267, 0.395);
  curve(brass, 0.018, [1.773, 2.79, -2.211], [1.773, 2.91, -2.082], [1.773, 2.91, -1.997], [1.773, 2.805, -1.901]);
  round(brass, 1.773, 2.692, -1.901, 0.133, 0.229, 0.077);
  round({ ...cream, glow: [1.955, 1.56, 0.94] }, 1.773, 2.576, -1.901, 0.127, 0.004);
  s.room.lamps.push({
    kind: 'disc',
    at: [1.773, 2.56, -1.901],
    to: [0, -1, 0.38],
    beam: 33,
    r: 0.083,
    lm: 391,
    color: [1, 0.738, 0.53],
  });
  // The grocery beyond the café has narrow wine and coffee bays.
  for (let i = 0; i < 3; i++)
    at(2.372 + i * 0.866, 0, -6.189, 0, () => {
      box(nut, 0, 1.733, -0.179, 0.856, 3.447, 0.043);
      for (let j = 0; j < 8; j++) {
        const y = 0.157 + 0.4 * j;
        box(oak, 0, y, 0, 0.856, 0.024, 0.35);
        strip(0, y + 0.341, 0.113, 0.756, 78);
        for (let k = 0; k < 4; k++) at((k - 1.5) * 0.19, y + 0.012, 0, jitter(0.068), () => packet((i + j + k) % 6));
      }
    });
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 8; k++) {
      const x = 3.462 + j * 0.125,
        z = -4.955 - 0.007 * k;
      if (j === 0) box(nut, 3.715, 0.198 + k * 0.408, -5.03, 0.746, 0.029, 0.361);
      bottle(x, 0.213 + k * 0.408, z, j + k);
    }
  till(s, -0.56, 1.173, -2.428);
  // Slanted tea and chocolate packets on the wall above the long showcase.
  for (let b = 0; b < 5; b++)
    at(4.492, 0, -0.728 - b * 1.346, -Math.PI / 2, () => {
      box(nut, 0, 1.92, -0.117, 1.327, 3.81, 0.153);
      for (const t of [-1, 1]) box(oak, t * 0.641, 1.98, 0.031, 0.032, 3.637, 0.252);
      for (let j = 0; j < 5; j++) {
        const y = 1.615 + j * 0.39;
        box(nut, 0, y, 0.081, 1.253, 0.035, 0.23);
        box(brass, 0, y, 0.196, 1.253, 0.019, 0.009);
        tube(0, y + 0.339, 0.156, 1.154, 113);
        for (let k = 0; k < 7; k++) {
          const X = (k - 3) * 0.173;
          if (j % 2 === 0)
            at(
              X,
              y + 0.161,
              0.038,
              jitter(0.03),
              () => {
                box(teal, 0, 0, 0, 0.158, 0.279, 0.067);
                print('coffee' + ((k + j + b) % 6), 0, 0.031, 0.034, 0.155, 0.158);
                print('cake' + ((k + b) % 6), 0, -0.079, 0.034, 0.153, 0.058);
              },
              -0.26,
            );
          else at(X, y + 0.018, 0.057, jitter(0.035), () => packet((b + k + j) % 6));
          if (k % 2 === 0) print('cake' + ((k + b) % 6), X, y, 0.202, 0.108, 0.044);
        }
      }
      for (let k = -14; k <= 14; k++) box(oak, k * 0.044, 3.612, 0.043, 0.019, 0.161, 0.146);
    });
  // Cup stacks, polished machines and grinders behind the bar.
  function espresso() {
    box(chrome, 0, 1.387, -0.036, 1.033, 0.606, 0.45, 0.037);
    box(black, 0, 1.341, 0.197, 0.963, 0.346, 0.031);
    for (let k = -2; k <= 2; k++) {
      const x = k * 0.185;
      round(chrome, x, 1.421, 0.266, 0.061, 0.078);
      round(black, x, 1.359, 0.266, 0.014, 0.055);
      box(brass, x, 1.528, 0.198, 0.152, 0.048, 0.023);
      for (let j = -1; j <= 1; j++) oval(teal, x + j * 0.043, 1.529, 0.212, 0.013, 0.013, 0.006, 8);
      for (let j = 0; j < 2; j++) round(cream, x, 1.731 + j * 0.083, 0, 0.047, 0.083, 0.058);
    }
    for (const t of [-1, 1]) {
      const x = t * 0.679;
      box(black, x, 1.251, 0.072, 0.192, 0.336, 0.194, 0.019);
      round(chrome, x, 1.429, 0.072, 0.101, 0.024);
      round(0x482711, x, 1.54, 0.072, 0.071, 0.189, 0.108);
      round(crystal, x, 1.566, 0.072, 0.082, 0.25, 0.127);
      round(black, x, 1.697, 0.072, 0.127, 0.018);
    }
  }
  at(-4.304, 0, -3.28, Math.PI / 2, espresso);
  at(-0.74, 0, -6.91, 0, espresso);
  for (let k = 0; k < 16; k++) {
    const x = -4.154;
    const z = -0.56 - k * 0.147;
    for (let j = 0; j < 4 + (k % 4); j++) round(k % 4 ? cream : teal, x, 1.123 + 0.072 * j, z, 0.04, 0.078, 0.057);
  }
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) round(cream, -2.667 + i * 0.222, 1.092 + 0.021 * j, -6.708, 0.091, 0.018, 0.107);
  for (let i = 0; i < 12; i++) bottle(-3.899 + i * 0.124, 1.084, -7.002, i);
  // Cake boxes on the side wall beside the front window.
  at(-4.566, 0, -0.181, Math.PI / 2, () => {
    box(nut, 0, 1.915, 0, 0.337, 3.814, 0.21);
    for (let i = -3; i <= 3; i++) box(brass, 0.041 * i, 1.91, 0.11, 0.009, 3.64, 0.009);
  });
  for (const [x, y, id] of [
    [-3.65, 2.252, 'card'],
    [3.846, 2.402, 'menu'],
  ] as const) {
    box(teal, x, y, -0.154, 0.409, 0.557, 0.018);
    print(id, x, y, -0.144, 0.361, 0.484);
    for (const t of [-1, 1]) rod(brass, [x + t * 0.152, y + 0.277, -0.154], [x + t * 0.152, 4.29, -0.154], 0.004);
  }
  grain(s, 'east-veneer', 0.1);
  // See Stay Taste's facing view: track heads between the dark ceiling
  // beams, directed onto the coffee packets and brass shelf edges.
  for (const x of [-3.763, -2.306, -1.153, -0.04, 1.853]) {
    s.room.lamps.push({
      kind: 'daySpot',
      at: [x, 3.484, -5.524],
      to: [x < -1 ? 0.36 : -0.3, -1.32, -1.57],
      beam: 24,
      r: 0.06,
      lm: 3300,
      color: [1, 0.828, 0.661],
    });
  }
  return s.room;
}
