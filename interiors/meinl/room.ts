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
  s.shell(0xded1be, 0x8e7354, 0x7f7168, [-3.763, -0.04, 1.853, 3.9], [-0.841, -3.608, -6.269], 512);
  floor(9.4, 7.41, 15, 12, [0xb6a18b, 0xb59c82, 0xb09a85, 0xc1a98e]);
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
      for (const t of [-1, 1]) at(x, 3.762, z, t * 0.773, () => box(nut, 0, 0, 0, 0.07, 0.147, 1.655));
      if (j % 2 && i % 3 === 0) {
        box(cream, x, 3.761, z, 0.506, 0.054, 0.504);
        for (let k = 0; k < 23; k++) at(x, 3.732, z, (k * Math.PI * 2) / 23, () => box(black, 0, 0, 0.143, 0.012, 0.004, 0.124, 0));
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
        tube(x, y + 0.331, 0.119, dx - 0.065, 99);
        if (j === 1 || k % 3 === 0)
          for (let i = -2; i <= 2; i++) at(x + i * dx * 0.19, y + 0.013, 0.023, jitter(0.036), () => packet((i + k + 2 + j) % 6));
        else
          for (let i = -4; i <= 4; i++)
            at(x + i * dx * 0.104, y + 0.013, 0.02, jitter(0.06), () => {
              round(crystal, 0, 0.004, 0, 0.039, 0.008);
              round(chrome, 0, 0.065, 0, 0.003, 0.12, 0.003, 8);
              round(crystal, 0, 0.163, 0, 0.026, 0.123, 0.042, 20);
            });
      }
      for (let i = -8; i <= 8; i++) box(nut, x + (i * dx) / 17, 3.305, -0.072, 0.029, 0.48, 0.165);
    }
  }
  at(-1.183, 0, -6.908, 0, () => backbar(6.63, 7));
  at(-4.304, 0, -3.195, Math.PI / 2, () => backbar(5.634, 6));
  // Rounded end of the ribbed café bar. The brass rail follows the return.
  const end = -0.764;
  for (const [y, h, r, f] of [
    [0.123, 0.226, 0.488, black],
    [0.631, 0.839, 0.484, nut],
    [1.076, 0.053, 0.556, brass],
    [1.137, 0.071, 0.565, oak],
  ] as const) {
    box(f, -2.366, y, -1.471, 3.204, h, 2 * r, 0.011);
    round(f, end, y, -1.471, r, h, r, 56);
  }
  for (let i = 0; i < 60; i++) box(oak, -3.922 + i * 0.053, 0.642, -0.98, 0.028, 0.813, 0.032);
  for (let i = 0; i < 28; i++) {
    const a = ((i + 0.5) * Math.PI) / 28;
    at(end, 0.642, -1.471, a, () => box(oak, 0, 0, 0.487, 0.029, 0.813, 0.032));
  }
  rod(brass, [-3.88, 0.282, -0.819], [-0.766, 0.282, -0.819], 0.018);
  for (const x of [-3.402, -2.611, -1.791, -1.018]) {
    round(black, x, 0.045, -0.483, 0.249, 0.074);
    round(brass, x, 0.392, -0.483, 0.041, 0.648);
    round(black, x, 0.765, -0.483, 0.229, 0.104, 0.238);
    ring(brass, x, 0.293, -0.483, 0.19, 0.01);
    for (const t of [-1, 1]) rod(brass, [x + t * 0.17, 0.756, -0.361], [x + t * 0.17, 0.94, -0.299], 0.011);
    oval(black, x, 0.959, -0.291, 0.219, 0.102, 0.049, 20);
    round(chrome, x, 1.181, -1.2, 0.169, 0.016);
    cup(x - 0.053, 1.189, -1.219, cream);
    round(crystal, x + 0.088, 1.246, -1.212, 0.031, 0.114, 0.046);
    box(0x492315, x + 0.045, 1.202, -1.103, 0.032, 0.026, 0.037);
  }
  for (let k = 0; k < 4; k++) {
    const x = -2.88 + k * 0.327;
    round(chrome, x, 1.489, -1.706, 0.049, 0.633);
    curve(chrome, 0.041, [x, 1.797, -1.706], [x, 1.87, -1.644], [x, 1.867, -1.553], [x, 1.802, -1.517]);
    round(black, x, 1.777, -1.517, 0.015, 0.058);
    s.disc('seal', x, 1.663, -1.651, 0.063);
  }
  for (const x of [-3.055, -1.507]) {
    print('card', x, 1.418, -1.605, 0.314, 0.421);
    box(teal, x, 1.4, -1.616, 0.325, 0.453, 0.019);
    for (let j = 0; j < 2; j++) at(x + 0.261 + j * 0.189, 1.173, -1.578, jitter(0.069), () => packet(j + 1));
  }
  // Clustered glass globe lamps suspended over the customer side.
  for (const [x, y, z] of [
    [-3.277, 2.759, -1.41],
    [-2.954, 2.446, -1.285],
    [-1.136, 2.344, -1.335],
    [-0.858, 2.638, -1.481],
    [0.296, 2.831, -4.079],
  ]) {
    rod(brass, [x, 4.289, z], [x, y, z], 0.007);
    round(brass, x, y + 0.139, z, 0.051, 0.092);
    oval({ ...cream, glow: [3.8, 2.83, 1.183] }, x, y, z, 0.166, 0.166, 0.166, 32);
    s.room.lamps.push({ kind: 'ball', at: [x, y - 0.177, z], r: 0.061, lm: 307, color: [1, 0.731, 0.467] });
  }
  // Chilled patisserie counter along the right-hand side of the entry.
  function sweet(i: number) {
    const c = [0xead39c, 0xe88925, 0x961f2a, 0xced584, 0xad723a, 0x51241d][i];
    box(0x9b5026, 0, 0.014, 0, 0.096, 0.028, 0.084, 0.008);
    box(c, 0, 0.036, 0, 0.093, 0.024, 0.081, 0.006);
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4,
        r = 0.012 * Math.sqrt(j);
      oval(j % 3 ? c : cream, r * Math.sin(a), 0.051, r * Math.cos(a), 0.012, 0.008, 0.01, 8);
    }
  }
  function casework(w: number, n: number) {
    box(teal, 0, 0.456, 0, w, 0.896, 0.835);
    for (let i = 0; i < Math.floor(w / 0.067); i++) box(nut, -w / 2 + 0.039 + i * 0.067, 0.454, 0.421, 0.053, 0.761, 0.018);
    box(brass, 0, 0.909, 0, w + 0.01, 0.075, 0.887);
    box(teal, 0, 0.979, 0, w, 0.065, 0.873);
    windowGlass(0, 1.311, 0.407, w, 0.599);
    windowGlass(0, 1.614, 0, w, 0.822, -Math.PI / 2);
    for (const y of [1.022, 1.277]) {
      box(chrome, 0, y, 0, w, 0.021, 0.773);
      tube(0, y + 0.217, 0.316, w - 0.037, 437);
      for (let i = 0; i < n; i++) {
        const x = w * ((i + 0.5) / n - 0.5),
          c = (i + (y > 1.2 ? 2 : 0)) % 6;
        box(brass, x, y + 0.015, 0, 0.347, 0.009, 0.671);
        for (let j = -1; j <= 1; j++) for (let k = -2; k <= 2; k++) at(x + j * 0.11, y + 0.02, k * 0.119, jitter(0.061), () => sweet(c));
        print('cake' + c, x, y + 0.031, 0.371, 0.109, 0.047, -0.21);
      }
    }
    tube(0, 1.594, -0.193, w - 0.078, 314);
    for (let j = 0; j < Math.floor(w / 0.188); j++) at(-w / 2 + 0.098 + j * 0.188, 1.616, -0.062, jitter(0.07), () => packet(j % 6));
  }
  at(2.832, 0, -0.63, 0, () => casework(2.903, 8));
  at(3.736, 0, -2.807, -Math.PI / 2, () => casework(3.454, 9));
  box(cream, 2.754, 2.142, -1.623, 0.703, 4.268, 0.737);
  print('menu', 2.754, 2.305, -1.253, 0.51, 0.755);
  at(2.748, 2.909, -1.202, 0, () => {
    round(brass, 0, 0, 0, 0.124, 0.169, 0.063);
    round(cream, 0, -0.086, 0, 0.11, 0.004);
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
  till(s, -0.65, 1.173, -1.821);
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
  for (let k = 0; k < 5; k++) {
    const x = 1.633 + k * 0.451;
    round(teal, x, 1.698, -0.402, 0.068, 0.162);
    round(0x962028, x, 1.784, -0.402, 0.073, 0.014);
    s.disc('seal', x, 1.703, -0.333, 0.041);
  }
  for (const l of s.room.lamps)
    if (l.kind === 'disc') {
      l.beam = 35;
      l.lm = 792;
    }
  grain(s, 'east-veneer', 0.1);
  // See Stay Taste's facing view: track heads between the dark ceiling
  // beams, directed onto the coffee packets and brass shelf edges.
  for (const x of [-3.763, -2.306, -1.153, -0.04, 1.853]) {
    s.room.lamps.push({ kind: 'daySpot', at: [x, 3.64, -5.39], to: [x < -1 ? 0.36 : -0.3, -1.32, -1.57],
      beam: 24, r: 0.06, lm: 3300, color: [1, 0.828, 0.661] });
  }
  return s.room;
}
