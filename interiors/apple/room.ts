import { Shape, ShapeGeometry } from 'three';
import { panels } from '../kit/eastPrint.ts';
import { studio, finish } from '../kit/east.ts';
import { forms } from '../kit/eastForm.ts';
import { fittings, veneer } from '../kit/eastFit.ts';
export function room() {
  const s = studio('apple', 'Apple', 'w108559406', 12.417, 3.941, 14.724, 11.114369, 2.8875, 0.04);
  const { at, box, round, oval, print, rand, jitter, strip } = s;
  const { cord, hoop } = forms(s),
    f = fittings(s);
  const maple = veneer(0xe3b57e),
    side = veneer(0xc5945f);
  const wall = finish(0xe9ded0, 0.75),
    white = finish(0xf9f7f3, 0.453),
    silver = finish(0xd4d3d3, 0.24, 0.627),
    black = finish(0x111115, 0.24, 0.24),
    graphite = finish(0x555456, 0.293, 0.648);
  const steel = [0xe9c397, 0xbcbcc3, 0x524f53, 0x999aa1, 0xb7938a, 0x424249].map((c) => finish(c, 0.186, 0.802));
  const cases = [0x161f34, 0xb82c31, 0x384d64, 0x858380, 0xe7aa7f, 0x6f4037, 0xf2eee8, 0x256475, 0xe06352, 0xc59785, 0x202027, 0x333547];
  s.shell(wall, 0xa49988, white, [], []);
  for (let k = 0; k < 12; k++)
    for (let j = 0; j < 14; j++)
      box([0xdad7cf, 0xdfdcd3, 0xddd9d1][(k + j) % 3], (k - 5.5) * 1.0346, 0.006, -0.526 - j * 1.0516, 1.033, 0.012, 1.05, 0.001);
  // Continuous backlit membrane with inset aluminium lighting channels.
  const ceiling = { ...white, glow: [0.76, 0.703, 0.633] as [number, number, number] };
  for (let k = -3; k <= 3; k++) {
    const x = k * 1.7735;
    box(ceiling, x, 3.908, -7.362, 1.741, 0.052, 14.721, 0);
    if (k < 3) {
      box(graphite, x + 0.88675, 3.909, -7.362, 0.032, 0.047, 14.72, 0);
      for (let j = 0; j < 19; j++) round({ ...white, glow: [1.75, 1.39, 1.078] }, x + 0.88675, 3.881, -0.491 - j * 0.759, 0.015, 0.009);
    }
    for (let j = 0; j < 5; j++) at(x, 3.844, -1.467 - j * 2.94, Math.PI / 2, () => strip(0, 0, 0, 2.779, 1767));
  }
  for (const a of [-1, 1]) {
    box(wall, 5.88 * a, 1.931, -0.192, 0.646, 3.837, 0.383);
    for (const z of [-4.643, -11.436])
      at(4.893 * a, 0.012, z, 0, () => {
        for (let j = 1; j < 8; j++) box(wall, 0, 0.242 + j * 0.483, 0, 0.659, 0.482, 0.658, 0.002);
        box(wall, 0, 0.276, 0, 0.659, 0.414, 0.658, 0.002);
        box(silver, 0, 0.034, 0, 0.663, 0.068, 0.661);
      });
  }
  function maker(y: number, z: number, scale: number) {
    // Inset polished badge. Its leaf and the bite remain separate curves.
    at(
      0,
      y,
      z,
      Math.PI,
      () => {
        s.put(
          'badge',
          () => {
            const p = new Shape();
            p.moveTo(0, 0.52);
            p.bezierCurveTo(-0.52, 0.91, -0.852, 0.317, -0.62, -0.246);
            p.bezierCurveTo(-0.33, -0.934, -0.25, -0.545, 0, -0.586);
            p.bezierCurveTo(0.29, -0.565, 0.342, -0.932, 0.653, -0.222);
            p.bezierCurveTo(0.33, -0.111, 0.316, 0.236, 0.579, 0.385);
            p.bezierCurveTo(0.428, 0.657, 0.231, 0.616, 0, 0.52);
            return new ShapeGeometry(p, 12);
          },
          graphite,
          s.pose(0, 0, 0),
        );
        at(0.105, 0.806, 0, 0, () => oval(graphite, 0, 0, 0, 0.086, 0.211, 0.005), 0, -0.741);
      },
      0,
      0,
      scale,
    );
  }
  function lead(z: number) {
    cord(
      white,
      0.0022,
      [
        [0, 0.009, -0.019],
        [0.019, 0.005, -0.062],
        [0.062, 0.003, -0.094],
        [0.054, 0.003, -z + 0.039],
        [0.044, 0.001, -z],
      ],
      19,
    );
  }
  function phone(i: number) {
    const frame = steel[i % 6],
      w = i % 3 === 0 ? 0.078 : 0.07,
      h = i % 3 === 0 ? 0.158 : 0.145;
    box(white, 0, 0.006, 0, 0.063, 0.012, 0.042, 0.005);
    box(white, 0, 0.016, -0.046, 0.051, 0.032, 0.078, 0.005);
    lead(0.347);
    at(
      0,
      0.012,
      0.004,
      0,
      () => {
        box(frame, 0, h / 2, 0, w, h, 0.008, 0.0039);
        box(black, 0, h / 2, 0.00405, w - 0.001, h - 0.001, 0.0007, 0.0003);
        print('phone' + (i % 6), 0, h / 2, 0.0045, w - 0.005, h - 0.009);
        box(black, 0, h - 0.006, 0.0048, 0.023, 0.005, 0.0007, 0.0003);
        oval(graphite, 0.009, h - 0.006, 0.0053, 0.0014);
        for (const a of [-1, 1]) box(frame, w * 0.5 * a, h * 0.666, 0, 0.001, 0.016, 0.003, 0.0004);
        for (let j = 0; j < 6; j++) oval(black, -w * 0.27 + j * 0.0024, 0.0001, 0.001, 0.0006);
        box(frame, -w * 0.287, h - 0.016, -0.0048, 0.023, 0.024, 0.002, 0.001);
        for (const a of [-1, 1]) {
          oval(black, -w * 0.286 + a * 0.004, h - 0.016 + a * 0.004, -0.006, 0.005, 0.005, 0.001);
          oval(0x1f3352, -w * 0.286 + a * 0.004, h - 0.016 + a * 0.004, -0.007, 0.003, 0.003, 0.001);
        }
        maker(h * 0.523, -0.00425, 0.0094);
      },
      -1.09 + jitter(0.013),
    );
  }
  function mac(i: number) {
    const m = i % 3 === 2 ? graphite : silver;
    box(m, 0, 0.007, 0, 0.316, 0.014, 0.219, 0.006);
    box(black, 0, 0.014, -0.046, 0.276, 0.001, 0.094, 0.0004);
    for (let j = 0; j < 6; j++)
      for (let k = -7; k <= 7; k++) {
        if (j === 0 && Math.abs(k) < 3) continue;
        box(0x29292c, k * 0.018, 0.015, 0.003 - j * 0.016, 0.016, 0.002, 0.014, 0.0008);
        box(white, k * 0.018, 0.0162, 0.002 - j * 0.016, 0.0023, 0.0004, 0.0007, 0);
      }
    box(0x242426, 0, 0.015, 0.003, 0.083, 0.002, 0.013);
    box(graphite, 0, 0.014, 0.061, 0.127, 0.0007, 0.077, 0);
    box(m, 0, 0.0146, 0.061, 0.125, 0.0007, 0.075, 0);
    for (const a of [-1, 1]) for (let j = 0; j < 14; j++) box(0x858383, 0.145 * a, 0.0145, -0.083 + j * 0.006, 0.009, 0.0003, 0.002, 0);
    at(
      0,
      0.013,
      -0.106,
      0,
      () => {
        box(m, 0, 0.101, 0, 0.316, 0.201, 0.006, 0.003);
        box(black, 0, 0.101, 0.003, 0.313, 0.199, 0.001);
        print('screen' + (i % 6), 0, 0.103, 0.0037, 0.304, 0.186);
        oval(black, 0, 0.197, 0.004, 0.003, 0.002, 0.0004);
        maker(0.102, -0.0033, 0.023);
      },
      -0.266 + jitter(0.043),
    );
    cord(white, 0.0024, [
      [-0.158, 0.009, -0.091],
      [-0.181, 0.008, -0.104],
      [-0.186, 0.004, -0.163],
      [-0.152, 0.002, -0.315],
    ]);
  }
  function pad(i: number) {
    box(white, 0, 0.013, -0.011, 0.143, 0.026, 0.107, 0.009);
    at(
      0,
      0.023,
      0.04,
      0,
      () => {
        box(steel[i % 6], 0, 0.091, 0, 0.264, 0.182, 0.008, 0.003);
        maker(0.091, -0.0042, 0.014);
        box(black, 0, 0.091, 0.004, 0.261, 0.18, 0.001);
        print('screen' + (i % 6), 0, 0.091, 0.0047, 0.248, 0.158);
      },
      -0.95,
    );
    lead(0.316);
  }
  function table(x: number, z: number, turn: number, type: number) {
    // The reference has six stations on each long edge. The centre slot hides power.
    at(x, 0.012, z, turn, () => {
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          box(side, a * 1.421, 0.396, b * 0.573, 0.128, 0.792, 0.124, 0.009);
          box(graphite, a * 1.421, 0.005, b * 0.573, 0.115, 0.01, 0.113, 0.001);
        }
      box(side, 0, 0.821, 0, 2.97, 0.117, 1.27, 0.016);
      for (const a of [-1, 1]) box(maple, 0, 0.888, a * 0.323, 2.971, 0.017, 0.625, 0.007);
      box(0x64452d, 0, 0.881, 0, 2.49, 0.003, 0.02, 0);
      for (const a of [-1, 1]) box(maple, a * 1.363, 0.888, 0, 0.244, 0.017, 0.021, 0.001);
      for (const a of [-1, 1])
        for (let k = 0; k < 6; k++) {
          const id = (k + type * 2 + (a + 1)) % 6;
          at((k - 2.5) * 0.451, 0.8965, a * (type === 0 ? 0.347 : 0.316), a === 1 ? 0 : Math.PI, () => {
            if (type === 0) phone(id);
            else if (type === 1) mac(id);
            else pad(id);
            if (k === 1 || k === 4)
              at(type === 1 ? 0.184 : 0.101, 0, 0.052, 0, () => {
                box(white, 0, 0.002, 0, 0.051, 0.004, 0.042, 0.001);
                print('tag' + type, 0, 0.0042, 0, 0.05, 0.041, -Math.PI / 2);
              });
          });
        }
    });
  }
  for (const a of [-1, 1]) {
    for (let k = 0; k < 3; k++) table(a > 0 ? 2.082 : -2.836, -1.52 - k * 2.83, 0, (k + (a > 0 ? 0 : 1)) % 3);
    table(a * 2.756, -10.266, Math.PI / 2, a > 0 ? 2 : 0);
  }
  // The Forum piers frame open stair passages, visible to either side of the screen.
  for (const a of [-1, 1]) {
    at(a * 5.127, 0.012, -13.253, 0, () => {
      for (let i = 0; i < 5; i++) {
        const y = 0.161 * (i + 1);
        box(wall, 0, y / 2, -i * 0.29, 1.738, y, 0.289);
        box(silver, 0, y - 0.011, -i * 0.29 + 0.145, 1.732, 0.012, 0.005);
      }
      for (const b of [-1, 1]) {
        cord(graphite, 0.024, [
          [b * 0.77, 0.982, 0.179],
          [b * 0.77, 1.03, -0.001],
          [b * 0.77, 1.716, -1.296],
        ]);
        for (let j = 0; j < 2; j++) round(graphite, b * 0.77, 0.591 + j * 0.641, -j * 1.16, 0.016, 0.866);
      }
    });
  }
  // Recessed oak accessory bays, including a grid of sample cases on pegs.
  function bay(id: number) {
    const pale = id === 2 || id === 3;
    box(wall, 0, 0.278, 0.033, 2.257, 0.531, 0.173);
    box(pale ? maple : black, 0, 1.445, 0.028, 2.181, 1.688, 0.062);
    for (const a of [-1, 1]) box(side, a * 1.115, 1.445, 0.164, 0.047, 1.688, 0.328);
    for (const y of [0.572, 2.318]) box(maple, 0, y, 0.177, 2.256, 0.055, 0.354);
    f.tube(0, 2.267, 0.237, 2.105, 232);
    if (id === 2) {
      for (let j = 0; j < 5; j++)
        for (let k = 0; k < 12; k++) {
          const x = (k - 5.5) * 0.172,
            y = 0.806 + j * 0.312,
            c = cases[((k % 3) + 3 * j) % 12];
          box(silver, x, y + 0.089, 0.107, 0.011, 0.012, 0.097);
          box(c, x, y, 0.128, 0.093, 0.175, 0.022, 0.01);
          box(black, x - 0.021, y + 0.059, 0.139, 0.032, 0.035, 0.003, 0.001);
          oval(0x99918a, x, y, 0.139, 0.008, 0.01, 0.001);
        }
    } else if (id === 3) {
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 8; k++)
          at((k - 3.5) * 0.261, 0.901 + j * 0.489, 0.171, 0, () => {
            box(graphite, 0, 0.118, -0.054, 0.029, 0.021, 0.122);
            hoop(cases[(j * 4 + k) % 12], 0, 0.035, 0, 0.099, 0.013, true);
            for (const a of [-1, 1]) oval(cases[(j * 4 + k) % 12], a * 0.091, -0.031, 0, 0.037, 0.062, 0.047);
          });
    } else if (id === 0 && s.pose(0, 0, 0).elements[12] < 0) {
      // Watches and straps in the shallow illuminated niche nearest the door.
      box({ ...white, glow: [0.363, 0.327, 0.27] }, 0, 1.713, 0.067, 2.173, 1.114, 0.014);
      for (let k = -4; k <= 4; k++) {
        const x = k * 0.229;
        at(x, 1.746, 0.099, k * 0.034, () => {
          box(silver, 0, 0.16, -0.018, 0.024, 0.026, 0.032);
          box(cases[k + 5], 0, 0, 0, 0.087, 0.522, 0.028, 0.014);
          box(steel[(k + 6) % 6], 0, 0, 0.017, 0.16, 0.185, 0.036, 0.016);
          box(black, 0, 0, 0.039, 0.147, 0.169, 0.011, 0.005);
          for (let n = 0; n < 12; n++)
            at(0, 0, 0.046, 0, () => box(n % 3 === 0 ? white : graphite, 0, 0.058, 0, 0.004, 0.014, 0.002, 0.0008), 0, (n * Math.PI) / 6);
          for (const r of [-0.892, 0.982, k * 1.64])
            at(0, 0, 0.049, 0, () => box(r === k * 1.64 ? 0xff643c : white, 0, 0.022, 0, 0.004, 0.048, 0.002), 0, r);
          oval(silver, 0.084, 0.043, 0.025, 0.009, 0.014, 0.011);
        });
      }
      for (let j = 0; j < 3; j++) {
        const y = 0.704 + j * 0.164;
        box(side, 0, y, 0.181, 2.16, 0.021, 0.231);
        for (let k = -3; k <= 3; k++) box(white, k * 0.299, y + 0.061, 0.158, 0.278, 0.094, 0.158, 0.008);
      }
    } else {
      for (let i = -1; i <= 1; i++) panels(s, 'panel' + (i + 1), 2, 2, i * 0.702, 1.825, 0.061, 0.682, 0.722);
      for (let j = 0; j < 2; j++) {
        const y = 0.634 + j * 0.373;
        box(maple, 0, y, 0.169, 2.176, 0.02, 0.218);
        for (let k = -6; k <= 6; k++) {
          if (rand() < 0.08) continue;
          box(white, k * 0.158, y + 0.131, 0.171, 0.141, 0.239, 0.098);
          print('phone' + ((k + 6 + j) % 6), k * 0.158, y + 0.131, 0.221, 0.084, 0.181);
        }
      }
    }
  }
  for (const a of [-1, 1]) for (let j = 0; j < 5; j++) at(a * 6.148, 0, -1.774 - j * 2.288, (-a * Math.PI) / 2, () => bay(j));
  // Shallow stone window reveals on the far sides of the floor.
  for (const a of [-1, 1]) {
    box(wall, a * 5.925, 1.936, -0.492, 0.527, 3.844, 0.214);
    for (let j = 0; j < 7; j++) box(0xdad6cd, a * 5.642, 0.277 + j * 0.546, -0.492, 0.035, 0.545, 0.214, 0);
  }
  // Forum screen and low cubes at the back.
  box(black, 0, 1.901, -14.49, 7.294, 3.376, 0.285);
  box(white, 0, 1.901, -14.342, 7.11, 3.214, 0.016);
  print('forum', 0, 1.901, -14.332, 7.109, 3.213);
  for (const a of [-1, 1]) {
    box(wall, a * 3.941, 1.939, -14.387, 0.563, 3.834, 0.611);
    for (let j = -1; j <= 1; j++) {
      const x = a * 1.348 + j * 0.768;
      box(side, x, 0.212, -12.953, 0.702, 0.404, 0.696, 0.012);
      box(maple, x, 0.426, -12.953, 0.705, 0.027, 0.701);
      box(0x472716, x, 0.262, -12.604, 0.157, 0.039, 0.003, 0.001);
    }
  }
  for (const l of s.room.lamps) l.color = [1, 0.917, 0.823];
  for (const t of s.room.things) if (/(screen|phone|forum)/.test(t.surface.map ?? '')) t.surface = { ...t.surface, glow: [0.095, 0.11, 0.125] };
  const photo = 'https://www.apple.com/newsroom/2018/02/apple-opens-its-first-store-in-austria-saturday/';
  s.room.boards = {
    forum: { photo },
    tag: { photo },
  };
  return s.room;
}
