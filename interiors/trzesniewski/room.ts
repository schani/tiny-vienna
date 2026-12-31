import { panels } from '../kit/eastPrint.ts';
import { studio, finish, brass, till } from '../kit/east.ts';
import { cream, chrome, details } from '../kit/west.ts';
import { pane, grain } from '../kit/westFit.ts';
import { black, timber, cafe } from '../kit/westCafe.ts';
import type { Interior } from '../types.ts';
export function room(): Interior {
  const s = studio('trzesniewski', 'Trześniewski', 'w135593627', 7, 3.87, 4.66, 6.253294, 3.3, 0.02);
  const { box, round, oval, at, print, strip, jitter, rand } = s;
  const { plate, beer, pendant, bottle, floor, wall } = cafe(s);
  const { rod } = details(s);
  const green = finish(0x194638, 0.21),
    brown = finish(0x461c12, 0.22);
  s.shell(0xeee4d2, 0x654737, 0xcbb99e, [-2.81, 0.51, 2.78], [-0.71, -3.34], 243);
  floor(7, 4.66, 13, 9, [0x968271, 0xa58d79, 0x9b8872]);
  for (const t of [-1, 1]) wall(t * 3.462, -2.33, 4.64, (-t * Math.PI) / 2, 2.09);
  wall(0, -4.622, 6.91, 0, 2.083);
  // Fork-combed spreads on thin slices of rye. Rows of alternating half flavours.
  function bread(i: number) {
    const color = [0xe9c56f, 0x9a5436, 0xca4921, 0x936042, 0xbaa28a, 0x937058, 0xd69869, 0xe97f58, 0x98b66c, 0xe48d46, 0xe1c99e, 0xb73517][
      i
    ];
    box(0x763311, 0, 0.009, 0, 0.057, 0.018, 0.108, 0.005);
    box(0xb47842, 0, 0.017, 0, 0.054, 0.011, 0.106);
    for (let k = 0; k < 2; k++) {
      const f = k === 0 && i % 3 === 1 ? 0xf4d589 : color;
      box(f, 0, 0.026, (k - 0.5) * 0.051, 0.056, 0.014, 0.052, 0.005);
      for (let l = -4; l <= 4; l++) box(f, l * 0.0057, 0.033 + jitter(0.001), (k - 0.5) * 0.051, 0.004, 0.004, 0.048, 0.0018);
      for (let l = 0; l < 9; l++) oval(l % 3 ? f : cream, jitter(0.024), 0.035, (k - 0.5) * 0.051 + jitter(0.022), 0.003, 0.002, 0.004, 6);
    }
    if (i % 4 === 0) {
      oval(cream, 0, 0.037, 0, 0.024, 0.004, 0.022);
      oval(0xffad1e, 0, 0.041, 0, 0.013, 0.003, 0.012);
    }
    if (i % 3 === 2) for (let l = 0; l < 6; l++) oval(0x4e5d22, jitter(0.014), 0.037, jitter(0.028), 0.002, 0.002, 0.004, 6);
  }
  // One counter wall to wall, set back behind the standing room.
  box(brown, 0, 0.522, -1.857, 6.81, 1.028, 0.834);
  wall(0, -1.414, 6.815, 0, 1.03);
  box(timber, 0, 1.063, -1.857, 6.856, 0.066, 0.979);
  box(black, 0, 1.108, -1.857, 6.865, 0.024, 0.984);
  box(chrome, 0, 1.133, -1.799, 4.766, 0.026, 0.731);
  pane(s, 0, 1.401, -1.438, 4.76, 0.532);
  pane(s, 0, 1.67, -1.795, 4.76, 0.722, 0, -Math.PI / 2);
  for (const t of [-1, 1]) pane(s, t * 2.38, 1.401, -1.797, 0.721, 0.532, Math.PI / 2);
  for (const y of [1.155, 1.675]) box(chrome, 0, y, -1.43, 4.78, 0.019, 0.02);
  for (const x of [-2.38, -0.79, 0.79, 2.38]) rod(chrome, [x, 1.135, -1.435], [x, 1.671, -1.435], 0.009);
  strip(0, 1.632, -1.494, 4.646, 2188);
  for (let j = 0; j < 20; j++) {
    const x = (j - 9.5) * 0.236,
      i = j % 12;
    box(chrome, x, 1.152, -1.818, 0.231, 0.012, 0.619);
    for (let l = 1; l < 5; l++) box(chrome, x, 1.158 + l * 0.021, -1.592 - l * 0.115, 0.227, 0.042 * l, 0.114, 0.001);
    for (let k = -1; k <= 1; k++)
      for (let l = 0; l < 5; l++) {
        if (l === 4 && rand() < 0.26) continue;
        at(x + k * 0.069 + jitter(0.003), 1.158 + l * 0.042, -1.592 - l * 0.115 + jitter(0.002), jitter(0.043), () => bread(i));
      }
    at(
      x,
      1.188,
      -1.495,
      jitter(0.044),
      () => {
        box(green, 0, 0, 0, 0.112, 0.065, 0.004);
        print('tag' + i, 0, 0, 0.0024, 0.109, 0.061);
      },
      -0.24,
    );
  }
  till(s, -2.862, 1.12, -1.774);
  for (let i = 0; i < 4; i++) beer(2.522 + i * 0.17, 1.12, -1.61 + jitter(0.05));
  // The boxed-out pier separates the green bottles from the Pfiff taps.
  box(timber, 1.084, 1.821, -4.169, 0.86, 3.642, 0.789);
  box(timber, 1.084, 3.023, -4.055, 1.097, 1.635, 0.94);
  for (const [x, z, id] of [
    [1.084, -3.752, 'menu'],
    [-2.812, -4.535, 'drinks'],
  ] as const) {
    box(brown, x, 1.661, z, 0.72, 0.991, 0.028);
    print(id, x, 1.661, z + 0.015, 0.668, 0.944);
  }
  box(brown, 1.083, 2.913, -3.572, 0.595, 0.845, 0.036);
  print('mark', 1.083, 2.933, -3.553, 0.561, 0.197);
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
  box(timber, 0.148, 3.641, -4.028, 6.354, 0.191, 1.087);
  for (let j = 0; j < 4; j++) {
    const x = 1.941 + j * 0.296;
    round(chrome, x, 1.488, -4.328, 0.038, 0.73);
    rod(chrome, [x, 1.81, -4.328], [x, 1.81, -4.064], 0.027);
    round(chrome, x, 1.78, -4.064, 0.023, 0.119);
    round(black, x, 1.921, -4.064, 0.02, 0.164, 0.034);
  }
  for (const x of [-2.763, -1.721, -0.45, 0.848, 2.67]) pendant(x, 2.492 + jitter(0.084), -1.783, chrome, 550);
  // The shop name takes the place of the twelve clock numerals.
  at(-3.397, 2.797, -2.54, Math.PI / 2, () => {
    box(0xeee4d2, 0, 0, 0, 1.23, 1.23, 0.042);
    for (let j = 0; j < 12; j++) {
      const a = ((j + 1) * Math.PI) / 6;
      print('hr' + j, 0.472 * Math.sin(a), 0.472 * Math.cos(a), 0.022, 0.112, 0.112);
    }
    for (const a of [-0.63, 1.083]) at(0, 0, 0.038, 0, () => box(black, 0, 0.147, 0, 0.017, 0.316, 0.009), 0, a);
    oval(black, 0, 0, 0.049, 0.087, 0.087, 0.023);
  });
  // Dark green standing tables along the windows, independent of the buffet.
  for (const [x, z] of [
    [-2.254, -0.525],
    [1.905, -0.5],
    [2.89, -0.541],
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
  // Framed sandwich chart and drinks notices hung clear of the door.
  for (const [x, y, w, h] of [
    [-2.177, 2.021, 0.909, 0.717],
    [2.538, 1.964, 0.576, 0.823],
  ]) {
    box(timber, x, y, -0.179, w, h, 0.032);
    if (x < 0) panels(s, 'guide', 2, 2, x, y, -0.162, 0.88, 0.686);
    else print('drinks', x, y, -0.162, 0.546, 0.787);
    for (const t of [-1, 1]) rod(chrome, [x + t * w * 0.394, y + h / 2, -0.179], [x + t * w * 0.394, 3.87, -0.179], 0.004);
  }
  for (const t of [-1, 1])
    at(t * 3.38, 0, -0.764, (-t * Math.PI) / 2, () => {
      box(timber, 0, 2.668, 0, 1.29, 0.958, 0.073);
      panels(s, 'guide', 2, 2, 0, 2.668, 0.038, 1.184, 0.878);
      for (let j = 0; j < 2; j++) {
        box(timber, 0, 1.243 + j * 0.387, 0.06, 1.222, 0.031, 0.198);
        for (let i = 0; i < 4; i++)
          for (let n = 0; n < 3 + j; n++) {
            const x = (i - 1.5) * 0.293,
              y = 1.293 + j * 0.387 + n * 0.069;
            box(cream, x, y, 0.058, 0.276, 0.069, 0.18);
            print('box', x, y, 0.149, 0.252, 0.063);
          }
      }
    });
  at(3.385, 0, -2.987, -Math.PI / 2, () => {
    for (let l = 0; l < 3; l++) {
      const y = 1.177 + l * 0.492;
      box(timber, 0, y, 0.098, 1.452, 0.034, 0.222);
      strip(0, y + 0.399, 0.244, 1.324, 91);
      for (let k = -5; k <= 5; k++)
        for (let j = 0; j < 3; j++) round(cream, k * 0.118, y + 0.062 + j * 0.089, 0.109, 0.048, 0.089, 0.041, 16);
    }
    for (const t of [-1, 1]) {
      box(brown, t * 0.496, 2.897, 0, 0.895, 1.121, 0.05);
      print(t < 0 ? 'menu' : 'drinks', t * 0.496, 2.897, 0.026, 0.735, 1.033);
    }
  });
  for (let j = 0; j < 4; j++) box(brown, 0, 3.866, -0.43 - j, 6.995, 0.008, 0.009, 0);
  for (let j = 0; j < 12; j++) box(black, -1.335, 3.861, -0.71 - j * 0.021, 0.719, 0.016, 0.012, 0);
  for (let j = -2; j <= 2; j++) {
    const x = -1.579 + j * 0.334;
    box(brown, x, 1.768, -4.513, 0.321, 0.551, 0.05);
    print('tag' + (j + 3), x, 1.768, -4.487, 0.297, 0.182);
  }
  for (let l = 0; l < 3; l++)
    for (let j = 0; j < 4 - l; j++) {
      const x = -3.197 + j * 0.218 + l * 0.107,
        y = 1.155 + l * 0.071;
      box(cream, x, y, -2.15, 0.212, 0.071, 0.199);
      print('box', x, y, -2.049, 0.207, 0.062);
    }
  for (const l of s.room.lamps) if (l.kind === 'strip') l.color = [1, 0.733, 0.412];
  grain(s, 'walnut', 0.128);
  return s.room;
}
