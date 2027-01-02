import { studio, finish, brass, till } from '../kit/east.ts';
import { cream, chrome, details } from '../kit/west.ts';
import { pane, grain } from '../kit/westFit.ts';
import { black, timber as walnut, cafe } from '../kit/westCafe.ts';
import type { Interior } from '../types.ts';
export function room(): Interior {
  const s = studio('trzesniewski', 'Trześniewski', 'w135593627', 7, 3.87, 4.66, 6.253294, 3.3, 0.02);
  const { box, round, oval, at, print, strip, jitter, rand } = s;
  const { plate, beer, bottle, floor, wall } = cafe(s);
  const { rod, turned, ring } = details(s);
  const timber = { ...walnut, map: 'interiors/trzesniewski/veneer.png', roughness: 0.122, metal: 0.078 };
  const green = finish(0x194638, 0.21),
    brown = finish(0x461c12, 0.22);
  s.shell(0xfffefc, 0x654737, 0xfffdf9, [-2.81, 0.51, 2.78], [-0.71, -3.34], 617);
  floor(7, 4.66, 13, 9, [0x968271, 0xa58d79, 0x9b8872]);
  for (const t of [-1, 1]) wall(t * 3.462, -2.33, 4.64, (-t * Math.PI) / 2, 2.09, timber);
  wall(0, -4.622, 6.91, 0, 2.083, timber);
  // Fork-combed spreads on thin slices of rye. Rows of alternating half flavours.
  function bread(i: number) {
    const color = [0xffcf27, 0xb64e22, 0xdf2612, 0x936042, 0xdbbc62, 0x71432c, 0xd69869, 0xff7311, 0x6ca32b, 0xff8611, 0xffe698, 0xcc1f0b][
      i
    ];
    box(0x763311, 0, 0.009, 0, 0.057, 0.018, 0.108, 0.005);
    box(0xb47842, 0, 0.017, 0, 0.054, 0.011, 0.106);
    for (let k = 0; k < 2; k++) {
      const f = k === 0 && (i % 3 === 1 || i === 9) ? 0xffefcd : color;
      box(f, 0, 0.026, (k - 0.5) * 0.051, 0.056, 0.014, 0.052, 0.005);
      for (let l = -4; l <= 4; l++) box(f, l * 0.0057, 0.033 + jitter(0.001), (k - 0.5) * 0.051, 0.004, 0.004, 0.048, 0.0018);
      for (let l = 0; l < 9; l++) oval(l % 3 ? f : cream, jitter(0.024), 0.035, (k - 0.5) * 0.051 + jitter(0.022), 0.003, 0.002, 0.004, 6);
    }
    if (i === 0 || i === 4)
      for (const z of [-0.025, 0.024]) {
        oval(cream, 0, 0.037, z, 0.024, 0.004, 0.022);
        oval(0xffad1e, 0, 0.041, z, 0.013, 0.003, 0.012);
      }
    if (i === 7 || i === 9)
      for (let l = 0; l < 22; l++) {
        at(jitter(0.021), 0.037, jitter(0.045), jitter(0.9), () => oval(l % 4 ? 0xf86104 : 0xffbd2d, 0, 0, 0, 0.003, 0.002, 0.008, 6));
      }
    if (i % 3 === 2) for (let l = 0; l < 6; l++) oval(0x4e5d22, jitter(0.014), 0.037, jitter(0.028), 0.002, 0.002, 0.004, 6);
  }
  // One counter wall to wall, set back behind the standing room.
  box(brown, 0, 0.522, -1.857, 6.81, 1.028, 0.834);
  for (let j = -6; j <= 6; j++) {
    const x = j * 0.522;
    box(timber, x, 0.559, -1.425, 0.516, 0.923, 0.03, 0.003);
    box(timber, x, 0.538, -1.404, 0.473, 0.849, 0.013, 0.003);
  }
  box(timber, 0, 0.099, -1.391, 6.8, 0.035, 0.037);
  box(timber, 0, 1.005, -1.391, 6.8, 0.054, 0.037);
  box(timber, 0, 1.063, -1.857, 6.856, 0.066, 0.979);
  box(black, 0, 1.108, -1.857, 6.865, 0.024, 0.984);
  box(chrome, 0, 1.133, -1.799, 4.766, 0.026, 0.731);
  pane(s, 0, 1.401, -1.438, 4.76, 0.532);
  pane(s, 0, 1.67, -1.795, 4.76, 0.722, 0, -Math.PI / 2);
  for (const t of [-1, 1]) pane(s, t * 2.38, 1.401, -1.797, 0.721, 0.532, Math.PI / 2);
  for (const y of [1.155, 1.675]) box(chrome, 0, y, -1.43, 4.78, 0.019, 0.02);
  for (const x of [-2.38, -0.79, 0.79, 2.38]) rod(chrome, [x, 1.135, -1.435], [x, 1.671, -1.435], 0.009);
  strip(0, 1.632, -1.494, 4.646, 2188);
  // The front feet stay behind the price rail. The rear of each tray
  // lifts 36 cm so all five rows show above the illustrated tickets.
  const order = [5, 0, 6, 8, 1, 11, 9, 0, 2, 7, 8, 0, 5, 2, 10, 7, 9, 4, 8, 3];
  for (const [j, i] of order.entries()) {
    const x = (j - 9.5) * 0.236;
    const angle = 0.657;
    const z = -1.813 + jitter(0.005);
    const y = 1.355 + jitter(0.005);
    const stand = y + Math.sin(angle) * 0.272 - 1.153;
    box(chrome, x, 1.146 + stand / 2, z - 0.218, 0.218, stand, 0.015);
    at(
      x,
      y,
      z,
      0,
      () => {
        box(chrome, 0, -0.007, 0, 0.232, 0.014, 0.601);
        for (const t of [-1, 1]) box(chrome, t * 0.114, 0.005, 0, 0.004, 0.011, 0.6, 0.001);
        for (let l = 0; l < 5; l++) {
          const u = (l - 2) * 0.118;
          box(chrome, 0, 0.007, u + 0.057, 0.226, 0.015, 0.003, 0.001);
          for (let k = -1; k <= 1; k++) {
            if (l === 0 && rand() < 0.17) continue;
            at(k * 0.072 + jitter(0.002), 0, u + jitter(0.0008), jitter(0.024), () => bread(i));
          }
        }
      },
      angle,
    );
    at(
      x,
      1.207,
      -1.492,
      jitter(0.044),
      () => {
        box(green, 0, 0, 0, 0.155, 0.108, 0.006);
        print('tag' + i, 0, 0, 0.0033, 0.15, 0.105);
      },
      -0.225,
    );
  }
  till(s, -2.862, 1.12, -1.774);
  for (let i = 0; i < 4; i++) beer(2.522 + i * 0.17, 1.12, -1.61 + jitter(0.05));
  // The boxed-out pier separates the green bottles from the Pfiff taps.
  box(timber, 1.084, 1.106, -4.169, 0.86, 2.212, 0.789);
  box(timber, 1.084, 2.902, -4.055, 1.097, 1.394, 0.94);
  for (const [x, z, id] of [
    [1.084, -3.752, 'menu'],
    [-2.812, -4.535, 'drinks'],
  ] as const) {
    box(brown, x, 1.661, z, 0.72, 0.991, 0.028);
    print(id, x, 1.661, z + 0.015, 0.668, 0.944);
  }
  box(timber, 1.084, 2.862, -3.543, 0.516, 0.764, 0.072);
  box(brass, 1.084, 2.862, -3.498, 0.485, 0.734, 0.018);
  print('portrait', 1.084, 2.862, -3.488, 0.455, 0.683);
  for (const [x, w] of [
    [-1.341, 3.641],
    [2.504, 1.769],
  ]) {
    box(timber, x, 0.548, -4.18, w, 1.08, 0.693);
    box(black, x, 1.097, -4.18, w, 0.052, 0.714);
    for (let j = 0; j < 3; j++) {
      const y = 2.115 + j * 0.443;
      box(timber, x, y, -4.344, w, 0.037, 0.381);
      strip(x, y - 0.039, -4.17, w - 0.109, 100 * w);
      for (let k = 0; k < Math.floor(w / 0.123); k++) {
        const X = x - w / 2 + 0.079 + 0.123 * k;
        if (j === 0 && x < 0) {
          if (k % 3 === 0 && k < 27)
            for (let l = 0; l < 5; l++) {
              box(cream, X + 0.105, y + 0.05 + l * 0.063, -4.326, 0.323, 0.062, 0.253);
              print('box', X + 0.105, y + 0.05 + l * 0.063, -4.198, 0.182, 0.054);
            }
        } else if (rand() > 0.07) bottle(X, y + 0.019, -4.297 + jitter(0.036), 1, jitter(0.132));
      }
    }
    for (let k = 0; k < Math.floor(w / 0.281); k++)
      for (let n = 0; n < 7 + (k % 5); n++) plate(x - w / 2 + 0.148 + k * 0.281, 1.123 + n * 0.017, -4.006);
  }
  box(timber, 0, 3.716, -3.82, 6.61, 0.234, 1.456);
  for (let j = 0; j < 4; j++) {
    const x = 1.941 + j * 0.296;
    round(chrome, x, 1.488, -4.328, 0.038, 0.73);
    rod(chrome, [x, 1.81, -4.328], [x, 1.81, -4.064], 0.027);
    round(chrome, x, 1.78, -4.064, 0.023, 0.119);
    round(black, x, 1.921, -4.064, 0.02, 0.164, 0.034);
  }
  // Bell pendants under the white plaster and the dark walnut canopy.
  const polished = finish(0xdbdbde, 0.075, 0.99);
  for (const x of [-2.053, -1.118, -0.137, 1.568, 2.729]) {
    const y = 2.487 + jitter(0.067),
      z = -1.742;
    rod(chrome, [x, y + 0.32, z], [x, 3.87, z], 0.006);
    turned(
      polished,
      x,
      y,
      z,
      [
        [0, 0.163],
        [0.019, 0.164],
        [0.184, 0.16],
        [0.212, 0.15],
        [0.236, 0.123],
        [0.253, 0.068],
        [0.269, 0.051],
        [0.338, 0.046],
        [0.343, 0],
      ],
      48,
    );
    ring(chrome, x, y + 0.015, z, 0.162, 0.006);
    ring(black, x, y + 0.183, z, 0.16, 0.004);
    ring(chrome, x, y + 0.266, z, 0.051, 0.006);
    round({ ...cream, glow: [16, 13, 10] }, x, y - 0.004, z, 0.16, 0.008);
    s.room.lamps.push({ kind: 'disc', at: [x, y - 0.014, z], r: 0.144, to: [0, -1, 0], lm: 620, beam: 50, color: [1, 0.88, 0.74] });
  }
  // Twelve raised letters fixed to the plaster, T at twelve.
  const alphabet: Record<string, number[][]> = {
    T: [
      [0, 2],
      [1, 13],
    ],
    R: [
      [12, 0, 2, 8, 6],
      [7, 14],
    ],
    Z: [[0, 2, 12, 14]],
    E: [
      [2, 0, 12, 14],
      [6, 8],
    ],
    S: [[2, 0, 6, 8, 14, 12]],
    N: [[12, 0, 14, 2]],
    I: [
      [1, 13],
      [0, 2],
      [12, 14],
    ],
    W: [[0, 12, 7, 14, 2]],
    K: [
      [0, 12],
      [2, 6, 14],
    ],
  };
  at(-3.499, 2.831, -2.689, Math.PI / 2, () => {
    for (const [j, letter] of [...'TRZESNIEWSKI'].entries()) {
      const a = (j * Math.PI) / 6,
        x = 0.493 * Math.sin(a),
        y = 0.493 * Math.cos(a);
      for (const path of alphabet[letter])
        for (let k = 1; k < path.length; k++) {
          const u = path[k - 1],
            v = path[k],
            dx = ((v % 3) - (u % 3)) * 0.04,
            dy = (Math.floor(u / 3) - Math.floor(v / 3)) * 0.029;
          at(
            x + ((u % 3) - 1) * 0.04 + dx / 2,
            y + (2 - Math.floor(u / 3)) * 0.029 + dy / 2,
            0.012,
            0,
            () => box(brown, 0, 0, 0, Math.hypot(dx, dy) + 0.012, 0.02, 0.023, 0.002),
            0,
            Math.atan2(dy, dx),
          );
        }
    }
    for (const a of [-0.261, 0.92]) at(0, 0, 0.048, 0, () => box(black, 0, 0.165, 0, 0.017, 0.364, 0.009), 0, a);
    oval(black, 0, 0, 0.023, 0.153, 0.153, 0.021, 32);
    oval(brass, 0, 0, 0.058, 0.017, 0.017, 0.008);
  });
  // Dark green standing tables along the windows, independent of the buffet.
  for (const [x, z] of [
    [-2.254, -0.525],
    [1.79, -0.5],
    [2.736, -0.541],
  ]) {
    round(chrome, x, 0.035, z, 0.258, 0.054);
    round(black, x, 0.563, z, 0.048, 1.01);
    round(brass, x, 1.076, z, 0.43, 0.035);
    round(green, x, 1.099, z, 0.425, 0.011);
    plate(x - 0.154, 1.105, z + 0.067, 0.162);
    for (let i = 0; i < 3; i++) at(x - 0.154 + (i - 1) * 0.071, 1.117, z + 0.067, 0.072, () => bread((i + 4 + Math.round(x)) % 12));
    beer(x + 0.155, 1.105, z + 0.157);
    beer(x + 0.059, 1.105, z - 0.115);
    box(timber, x + 0.229, 1.173, z - 0.062, 0.134, 0.136, 0.113);
    for (let j = 0; j < 13; j++) box(cream, x + 0.229, 1.216 + jitter(0.009), z - 0.088 + j * 0.005, 0.119, 0.153, 0.004, 0);
    print('mark', x + 0.229, 1.177, z - 0.004, 0.127, 0.047);
  }
  // Preserve an unobstructed view across the standing tables.
  for (const t of [-1, 1]) {
    at(t * 3.393, 0, -0.733, (-t * Math.PI) / 2, () => {
      box(timber, 0, 1.056, 0.096, 1.219, 0.042, 0.178);
      box(chrome, 0, 1.08, 0.098, 1.217, 0.008, 0.18);
    });
  }
  for (let j = 0; j < 4; j++) box(brown, 0, 3.866, -0.43 - j, 6.995, 0.008, 0.009, 0);
  for (let j = 0; j < 12; j++) box(black, -1.335, 3.861, -0.71 - j * 0.021, 0.719, 0.016, 0.012, 0);
  for (let l = 0; l < 3; l++)
    for (let j = 0; j < 4 - l; j++) {
      const x = -3.197 + j * 0.218 + l * 0.107,
        y = 1.155 + l * 0.071;
      box(cream, x, y, -2.15, 0.212, 0.071, 0.199);
      print('box', x, y, -2.049, 0.207, 0.062);
    }
  for (const l of s.room.lamps) if (l.kind === 'strip') l.color = [1, 0.847, 0.669];
  grain(s, 'veneer', 1.066);
  const photo = 'https://www.trzesniewski.at/filialen/dorotheergasse';
  s.room.boards = {
    drinks: { photo },
    mark: { photo },
    tag: { photo },
    menu: { photo },
  };
  return s.room;
}
