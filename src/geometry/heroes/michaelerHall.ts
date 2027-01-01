import { garland, helmet, scroll, shell } from './hofburgOrnament';
import { Part, type Tint } from './neueBurg';
import { capitals } from './hofburgLetters';

type P = [number, number, number];
const pi = Math.PI;
const bar = (p: Part, m: Tint, a: P, b: P, r: number) => p.limb(m, a, b, r, r, 5);

/** Two slopes of one carved leaf with a raised fold. */
function leaf(p: Part, a: P, b: P, w: number) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]],
    k = w / Math.hypot(dx, dy);
  const fold = (s: number): P => [a[0] + dx * 0.54 + dy * s * k, a[1] + dy * 0.54 - dx * s * k, (a[2] + b[2]) * 0.5 + (s ? 0.01 : w)];
  p.quad('shade', a, fold(-1), b, fold(0), 0.66);
  p.quad('chalk', a, fold(0), b, fold(1), 1.12);
}

/** The bronze brackets and opal globes visible in Michaelertor dome -
 * September 2017 - 02 (Commons). The high panel behind is flush at its
 * edges. The lantern projects far enough to clear the moulded surround. */
export function pier(p: Part, lines: string[]) {
  p.box('creamShade', -0.579, 0.579, 0.21, 8.47, -0.1, 0.01);
  p.box('sand', -0.455, 0.455, 1.51, 8.02, 0.01, 0.019, false, 0.86);
  for (const y of [1.48, 8.05]) p.box('trim', -0.48, 0.48, y - 0.028, y + 0.028, 0.012, 0.092);
  for (const [y, w, z] of [
    [8.23, 0.598, 0.112],
    [8.34, 0.627, 0.216],
    [8.49, 0.652, 0.258],
  ])
    p.box('chalk', -w, w, y, y + 0.105, -0.06, z);
  for (const s of [-1, 1]) {
    p.box('chalk', s * 0.52 - 0.04, s * 0.52 + 0.04, 1.28, 8.22, 0.01, 0.08);
    p.box('trim', s * 0.461 - 0.018, s * 0.461 + 0.018, 1.47, 8.09, 0.012, 0.094);
    p.strands('iron', [scroll(s * 0.11, 4.85, 0.18, 0.117, pi / 2, s * 1.35, 0.024)]);
  }
  p.box('trim', -0.59, 0.59, 0.21, 1.25, -0.05, 0.145);
  p.box('white', -0.62, 0.62, 1.25, 1.34, -0.06, 0.17);
  p.box('bronze', -0.065, 0.065, 4.38, 5.13, 0.01, 0.145);
  for (const [a, b, r] of [
    [0.11, 0.32, 0.04],
    [0.32, 0.52, 0.028],
  ])
    bar(p, 'iron', [0, 4.92, a], [0, 4.92, b], r);
  bar(p, 'iron', [0, 4.52, 0.12], [0, 4.89, 0.43], 0.028);
  p.lathe(
    'iron',
    [
      [0.195, 4.52],
      [0.19, 4.57],
      [0.075, 4.62],
      [0.026, 4.71],
      [0.022, 4.95],
    ],
    0,
    0.5,
    10,
  );
  p.ball('red', [0, 4.37, 0.5], [0.18, 0.205, 0.18], 12);
  if (lines.length) {
    const top = (u: number): P => [u * 0.492, 3.94 - 0.15 * Math.cos((pi * u) / 2), 0.126];
    const base = (u: number): P => [u * 0.355, 2.39, 0.126];
    for (let k = -5; k < 5; k++) {
      const a = k / 5,
        b = (k + 1) / 5;
      p.quad('sand', base(a), base(b), top(b), top(a));
      bar(p, 'gold', top(a), top(b), 0.014);
    }
    for (const s of [-1, 1]) bar(p, 'gold', top(s), base(s), 0.017);
    p.box('bronze', -0.33, 0.33, 2.18, 2.26, 0.005, 0.184);
    p.box('red', -0.258, 0.258, 2.26, 2.278, 0.173, 0.197);
    p.box('gold', -0.36, 0.36, 2.26, 2.305, 0.04, 0.178);
  }
  for (let i = 0; i < lines.length; i++) {
    for (const [a, b, c, d] of capitals(lines[i], 0, 3.47 - 0.15 * i, 0.057, 0.12, Math.min(0.776, 0.045 * lines[i].length)))
      p.quad('iron', [...a, 0.136], [...b, 0.136], [...c, 0.136], [...d, 0.136]);
  }
}

/** Small round lights above the doors, in stepped stone rings. */
function eye(p: Part, x: number, y: number, r: number, z: number) {
  const point = (a: number, k: number): P => [x + r * k * Math.cos(a), y + r * k * Math.sin(a), z];
  for (let i = 0; i < 24; i++) p.tri('dark', [x, y, z], point((i * pi) / 12, 1), point(((i + 1) * pi) / 12, 1));
  p.arc('trim', x, y, r, r + 0.098, z - 0.04, z + 0.06, 0, 2 * pi, 24);
  p.arc('white', x, y, r + 0.09, r + 0.15, z - 0.03, z + 0.034, 0, 2 * pi, 24);
  for (let i = 0; i < 8; i++) bar(p, 'bronze', [x, y, z + 0.045], point((i * pi) / 4, 1), 0.019);
  p.arc('bronze', x, y, r * 0.46, r * 0.5, z + 0.015, z + 0.046, 0, pi * 2, 18);
  p.strands('sand', garland(x, y, r + 0.19, z + 0.055, 0.074, -0.14, pi + 0.14, 13));
  const bud = (a: number, k: number): P => [x + (r + 0.19 + k) * Math.cos(a), y + (r + 0.19 + k) * Math.sin(a), z + 0.147];
  for (let j = 0; j < 20; j++) {
    const a = (pi * j) / 19,
      dir = j < 10 ? 0.148 : -0.148;
    for (const s of [-1, 1]) leaf(p, bud(a, 0), bud(a + dir, 0.111 * s), 0.054);
  }
}

function shutter(p: Part, x: number, w: number, h: number) {
  p.box('sash', x - w, x + w, 0.2, h, -0.03, 0.047);
  for (const s of [-1, 1]) {
    const a = x + s * w * 0.5;
    for (const [u, v] of [
      [0.38, 1.4],
      [1.52, h - 0.13],
    ]) {
      p.box('oak', a - w * 0.395, a + w * 0.395, u, v, 0.047, 0.092);
      p.box('sash', a - w * 0.32, a + w * 0.32, u + 0.066, v - 0.066, 0.092, 0.113);
    }
    p.box('chalk', x + s * (w + 0.105) - 0.09, x + s * (w + 0.105) + 0.09, 0.2, h, 0.02, 0.23);
  }
  p.box('trim', x - w - 0.27, x + w + 0.27, h, h + 0.16, 0.015, 0.26);
  p.box('white', x - w - 0.31, x + w + 0.31, h + 0.16, h + 0.234, 0.014, 0.32);
}

/** Recessed pair of barred doors and the scalloped half dome between
 * two tall arches. Positive z points into the rotunda. */
export function apse(p: Part, w: number, h: number) {
  const depth = 1.36;
  const point = (a: number, b: number, k = 0): P => [
    (w - k) * Math.sin(a) * Math.cos(b),
    h + (w - k) * Math.sin(b),
    depth * (1 - Math.cos(a) * Math.cos(b)) + k,
  ];
  for (let i = 0; i < 16; i++) {
    const a = ((i - 8) * pi) / 16,
      b = a + pi / 16;
    for (let j = 0; j < 8; j++) {
      const c = (j * pi) / 16,
        d = c + pi / 16;
      p.quad('lining', point(a, c), point(b, c), point(b, d), point(a, d), 0.87);
      if (i % 2 === 0) bar(p, 'chalk', point(a, c, 0.035), point(a, d, 0.035), 0.05);
    }
    const [x, , z] = point(a, 0),
      [u, , v] = point(b, 0);
    p.quad('lining', [x, 0.2, z], [u, 0.2, v], [u, h, v], [x, h, z], 0.93);
    for (const y of [1, 5.31, h - 0.23, h - 0.08]) bar(p, 'trim', [x, y, z + 0.04], [u, y, v + 0.04], 0.095);
  }
  for (const s of [-1, 1]) {
    const panel = new Part();
    shutter(panel, 0, 0.7, 4.26);
    panel.box('dark', -0.67, 0.67, 0.24, 4.23, 0.113, 0.122);
    for (let i = -4; i <= 4; i++) bar(panel, 'iron', [i * 0.146, 0.25, 0.15], [i * 0.146, 4.21, 0.15], 0.025);
    for (const y of [0.62, 1.72, 3.67]) bar(panel, 'bronze', [-0.68, y, 0.16], [0.68, y, 0.16], 0.036);
    eye(panel, 0, 6.53, 0.62, 0.11);
    eye(panel, 0, 9.13, 0.39, 0.26);
    p.add(panel, s * 0.99, 0, 0.39, -s * 0.39);
  }
  p.strands('chalk', shell(0, h + 0.04, 0.085, 0.67));
}

/** Opposite portals of the riding school and imperial apartments. */
export function sidePortal(p: Part, w: number, h: number) {
  p.pane('lining', 0, w, 0.2, h, 0);
  shutter(p, 0, 1.45, 5.86);
  p.box('dark', -0.94, 0.94, 0.22, 4.52, 0.114, 0.123);
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++) p.strands('iron', [scroll(s * (0.25 + k * 0.38), 5.23, 0.15, 0.28, pi / 2, s * 1.37, 0.022)]);
  // Deep portal surrounds and the two inset fields carrying the lintel.
  for (const sign of [-1, 1]) {
    const x = sign * 2.44;
    p.box('sandLight', x - 0.46, x + 0.46, 0.25, h - 0.34, 0.004, 0.018);
    for (const t of [-1, 1]) p.box('trim', x + 0.46 * t - 0.032, x + 0.46 * t + 0.032, 0.27, h - 0.31, 0.016, 0.126);
    p.box('oak', sign * 1.45 - 0.13, sign * 1.45 + 0.13, 0.26, 5.85, 0.147, 0.268);
    p.box('gold', sign * 1.34 - 0.022, sign * 1.34 + 0.022, 0.27, 5.83, 0.264, 0.283);
  }
  p.box('sash', -1.79, 1.79, 5.85, 6.06, 0.155, 0.347);
  p.box('oak', -1.88, 1.88, 6.05, 6.17, 0.18, 0.397);
  p.box('white', -w, w, h - 0.25, h, 0.01, 0.25);
  p.pane('sandLight', 0, w - 0.35, h, h, 0.05, 28);
  p.arc('white', 0, h, w - 0.35, w - 0.13, 0.05, 0.19);
  for (let k = 1; k < 12; k++)
    bar(p, 'gold', [0, h, 0.12], [(w - 0.35) * Math.cos((pi * k) / 12), h + (w - 0.35) * Math.sin((pi * k) / 12), 0.13], 0.029);
  for (const r of [0.75, 1.65, 2.51]) p.arc('sash', 0, h, r - 0.048, r + 0.048, 0.07, 0.16);
  p.arc('oak', 0, h, w - 0.52, w - 0.345, 0.053, 0.18);
  for (const s of [-1, 1]) p.strands('sash', [scroll(s * 0.52, 5.34, 0.22, 0.4, pi / 2, 1.35 * s, 0.043)]);
  for (let k = 0; k < 12; k++) {
    const a = (pi * (k + 0.5)) / 12;
    for (const sign of [-1, 1])
      leaf(
        p,
        [(w - 0.44) * Math.cos(a), h + (w - 0.44) * Math.sin(a), 0.189],
        [(w - 0.44) * Math.cos(a + 0.09 * sign), h + (w - 0.44) * Math.sin(a + 0.09 * sign), 0.19],
        0.064,
      );
  }
}

/** Military trophies below the gallery. */
export function trophy(p: Part, hand: number) {
  // Pike bundles, draped standards and a cuirass with overlapping lappets.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = s * (0.66 + j * 0.31),
        h = 1.38 - 0.17 * j;
      bar(p, 'sand', [-s * (0.19 + 0.21 * j), -1.17 + 0.097 * j, 0.041], [x, h, 0.053], 0.039);
      p.limb('chalk', [x, h, 0.06], [x + 0.117 * s, h + 0.19, 0.06], 0.077, 0.003, 6);
      leaf(p, [s * 0.27, 0.23, 0.129], [x, h, 0.085], 0.121);
    }
    // The cloth hangs from the pike, with wider folds and a dipped
    // hem towards the free corner. Follow the folds with the braid.
    const flag = (f: number, v: number): P => {
      const ripple = Math.sin(5.5 * pi * f + 0.7 * v + hand * 0.35);
      return [
        s * (0.17 + 1.17 * f + 0.11 * v - 0.13 * Math.sin(pi * v)),
        0.24 + 1.03 * f - v * (0.51 + 0.28 * Math.sin(pi * f)) + 0.061 * v * ripple,
        0.154 + 0.074 * ripple + 0.046 * v,
      ];
    };
    for (let j = 0; j < 22; j++) {
      const a = j / 22,
        b = (j + 1) / 22;
      for (let k = 0; k < 4; k++) {
        const c = k / 4,
          d = (k + 1) / 4;
        p.quad('putty', flag(a, c), flag(b, c), flag(b, d), flag(a, d), 0.88 + 0.116 * Math.sin(5.5 * pi * a + 0.7 * c + hand * 0.35));
      }
      const hem = (f: number, d: number): P => {
        const [x, y, z] = flag(f, 1);
        return [x, y + d, z + 0.015];
      };
      p.quad('chalk', hem(a, 0), hem(a, 0.044), hem(b, 0.044), hem(b, 0));
    }
    p.strands('trim', [scroll(0.53 * s, -0.35, 0.273, 0.227, pi / 2, s * 1.12, 0.048)]);
    for (let k = 0; k < 7; k++)
      leaf(p, [s * (0.34 + 0.066 * k), -0.88 + 0.138 * k, 0.236], [s * (0.61 + 0.055 * k), -0.82 + 0.16 * k, 0.249], 0.067);
  }
  // A tilted drum, diagonal tension cords and the rim above the shield.
  const drum = (a: number, v: number): P => [
    hand * (0.63 + 0.241 * Math.cos(a) + 0.16 * v),
    0.18 + 0.103 * Math.sin(a) - 0.34 * v,
    0.294 + 0.064 * Math.sin(a),
  ];
  for (let k = 0; k < 16; k++) {
    const a = (k * pi) / 8,
      b = ((k + 1) * pi) / 8;
    p.tri('trim', [hand * 0.63, 0.18, 0.289], drum(a, 0), drum(b, 0));
    if (k >= 8) {
      p.quad('putty', drum(a, 0), drum(a, 1), drum(b, 1), drum(b, 0), 0.77);
      bar(p, 'chalk', drum(a, k % 2), drum(b, 1 - (k % 2)), 0.014);
    }
    for (const v of [0, 1]) bar(p, 'trim', drum(a, v), drum(b, v), 0.023);
  }
  p.ball('sand', [0.132 * hand, -0.295, 0.184], [0.473, 0.469, 0.094], 12);
  p.ball('trim', [0.132 * hand, -0.295, 0.243], [0.414, 0.414, 0.086], 12);
  for (const s of [-1, 1]) {
    const rib = (x: number, y: number, z: number): P => [x * s, y, z];
    p.quad('chalk', rib(0, 0.49, 0.367), rib(0.397, 0.418, 0.252), rib(0.249, -0.095, 0.32), rib(0, -0.153, 0.48), s < 0 ? 0.73 : 1);
    for (let k = 0; k < 4; k++) leaf(p, rib(0.081 * k, 0.031, 0.417), rib(0.113 * k, -0.41 + 0.042 * k, 0.405), 0.082);
  }
  p.strands('trim', helmet(hand * 0.045, 0.436, 0.242, 0.92));
  for (let j = 0; j < 15; j++) {
    const a = pi * (1 + j / 14);
    const rim = (angle: number, r: number): P => [0.132 * hand + r * Math.cos(angle), -0.295 + r * Math.sin(angle), 0.339];
    for (const s of [-1, 1]) leaf(p, rim(a, 0.404), rim(a + (j < 7 ? 0.194 : -0.194), 0.417 + 0.064 * s), 0.037);
  }
}

/** Alternating links hang in perpendicular planes, with a closed eye at each end. */
export function chain(p: Part, x: number, z: number, lo: number, hi: number) {
  const n = Math.max(1, Math.round((hi - lo) / 0.136)),
    step = (hi - lo) / n;
  for (let j = 0; j < n; j++) {
    const link = (k: number): P => {
      const t = (k * pi) / 4,
        d = 0.043 * Math.sin(t);
      return [x + (j % 2 ? d : 0), lo + step * (j + 0.5 + 0.64 * Math.cos(t)), z + (j % 2 ? 0 : d)];
    };
    for (let k = 0; k < 8; k++) p.limb('iron', link(k), link(k + 1), 0.012, 0.012, 4);
  }
}
