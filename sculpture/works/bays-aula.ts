import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human, type HumanOpt } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';

const ST = '#b9b3a4', DK = '#958f82', RIM = '#cfc7b2', RUST = '#b98a4c';

/** tapering body along a curve, with a comb down its back */
function body(s: Sculpt, c: V3[], r: number[], m: string) {
  const n = 5, p = spline(c, n);
  const at = (i: number) => { const u = (i / (p.length - 1)) * (r.length - 1), k = Math.min(r.length - 2, Math.floor(u)); return r[k] + (r[k + 1] - r[k]) * (u - k); };
  s.tube(p, p.map((_, i) => at(i)), { m, k: 0.02 });
  return { p, at };
}
/** two-lobed tail fin, rays from the root q along d, spread along w */
function fluke(s: Sculpt, q: V3, d: V3, w: V3, size: number, m: string) {
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) {
    const t = i / 4, dir = norm(add(mul(d, 1 - t * 0.55), mul(w, e * (0.15 + t * 0.95))));
    s.tube([q, add(q, mul(dir, size * 0.55)), add(add(q, mul(dir, size * (1 - t * 0.25))), mul(d, -0.12 * size * t))], [0.03, 0.034, 0.014], { m, k: 0.018 });
  }
}
/** leaf of a water plant: root, tip, how far it bows out, half width */
function leaf(s: Sculpt, a: V3, b: V3, bow: V3, w: number, m: string) {
  const mid = add(lerp(a, b, 0.55), bow);
  s.tube([a, mid, b], [w * 0.55, w, 0.012], { m, k: 0.012, squash: [norm([a[0] + 1e-3, 0, a[2] + 0.3]), 0.4] });
}

/**
 * Trough, plinth, rock, shell bowl and wall shell that both fountains share; y from the photographs at 100 pixels to the metre.
 * The wall face lies in z = 0, the back of the niche at -0.8.
 */
function basin(s: Sculpt, o: { frog?: boolean }) {
  s.nearTris = 80000;
  s.farTris = 9000;
  s.tone = ST;
  // half a stretched octagon: half width, depth
  const oct = (w: number, d: number): Array<[number, number]> => [[-w, -0.02], [w, -0.02], [w, d - 0.75], [w - 0.85, d], [-w + 0.85, d], [-w, d - 0.75]];
  const ring = (rows: Array<[number, number]>, m: string) => { for (let i = 1; i < rows.length; i++) { const [a, b] = [rows[i - 1], rows[i]]; s.frustum(oct(2.1 + a[0], 1.75 + a[0]), oct(2.1 + b[0], 1.75 + b[0]), a[1], b[1], m, i === rows.length - 1); } };
  s.frustum(oct(2.5, 2.3), oct(2.5, 2.3), -0.1, 0.3, DK);
  ring([[0.03, 0.3], [0.03, 0.45], [-0.04, 0.52], [-0.1, 0.62], [-0.07, 0.85], [0.02, 1.12], [0.04, 1.24], [-0.05, 1.36], [-0.06, 1.42], [0.04, 1.47], [0.06, 1.56], [0.02, 1.6]], RIM);
  s.water(oct(1.86, 1.52), 1.615);
  s.block([0, 1.72, -0.18], [2.05, 0.3, 1.24], RIM);
  s.block([0, 1.9, -0.18], [1.85, 0.1, 1.1], RIM);
  // rock with bulrush leaves up its sides and a wreath of them at the foot
  s.piece(() => {
    for (const [y, w] of [[2.05, 0.56], [2.4, 0.6], [2.75, 0.76]]) s.ell([0, y, -0.25], [w, 0.36, w * 0.75], { m: DK, k: 0.06 });
    for (let i = 0; i < 15; i++) {
      const a = -1.75 + i * 0.25, c = Math.sin(a), d = Math.cos(a), h = 0.28 * Math.sin(i * 2.7), t = 0.12 * Math.sin(i * 4.1);
      leaf(s, [c * 0.62, 1.98, -0.22 + d * 0.5], [(c + t) * 0.98, 2.7 + h, -0.18 + d * 0.8], [c * 0.06, 0.16, d * 0.1], 0.12, i % 3 ? DK : ST);
      leaf(s, [c * 0.5, 2.02, -0.2 + d * 0.52], [(c - t) * (1 + 0.1 * Math.sin(i * 1.9)), 2.02 + 0.1 * Math.abs(Math.sin(i * 1.3)), -0.12 + d * 0.64], [0, 0.17, 0], 0.1, ST);
    }
    if (o.frog) {
      s.ell([0.55, 2.2, 0.42], [0.2, 0.09, 0.15], { m: ST, k: 0.02 });
      s.ell([0.6, 2.32, 0.44], [0.075, 0.05, 0.06], { m: ST, k: 0.015 });
    }
  }, 0.026);
  // scalloped shell bowl
  s.piece(() => {
    const nA = 56, R = (a: number) => 1 + 0.035 * Math.cos(a * 9), Y = (a: number, k: number) => 0.045 * k * Math.cos(a * 9);
    const row = (r: number, y: number, k: number) => Array.from({ length: nA + 1 }, (_, i): V3 => { const a = (i / nA) * Math.PI * 2; return [Math.sin(a) * 1.18 * r * (1 + (R(a) - 1) * k), y + Y(a, k), 0.0 + Math.cos(a) * 0.78 * r * (1 + (R(a) - 1) * k)]; });
    s.sheet([row(0.35, 2.92, 0), row(0.62, 2.95, 0.3), row(0.86, 3.02, 0.7), row(1.0, 3.14, 1)], 0.07, { m: ST, k: 0.01 });
    for (let i = 0; i < 27; i++) { const a = (i / 27) * Math.PI * 2; s.tube([[Math.sin(a) * 0.62, 2.88, Math.cos(a) * 0.4], [Math.sin(a) * 1.0, 2.96, Math.cos(a) * 0.66], [Math.sin(a) * 1.17, 3.12, Math.cos(a) * 0.775]], [0.02, 0.035, 0.03], { m: ST, k: 0.012 }); }
  }, 0.022);
  s.water(Array.from({ length: 24 }, (_, i): [number, number] => { const a = (i / 24) * Math.PI * 2; return [Math.sin(a) * 1.04, Math.cos(a) * 0.68]; }), 3.07);
  // shell on the back of the niche, volutes below
  s.piece(() => {
    for (let i = 0; i <= 12; i++) {
      const a = 0.12 + (i / 12) * (Math.PI - 0.24), c = Math.cos(a), q = Math.sin(a);
      s.tube([[c * 0.14, 5.02 + q * 0.06, -0.72], [c * 0.42, 5.06 + q * 0.22, -0.66], [c * 0.68, 5.08 + q * 0.42, -0.52]], [0.03, 0.06, 0.075], { m: ST, k: 0.012 });
    }
    s.ell([0, 5.16, -0.78], [0.66, 0.4, 0.07], { m: ST, k: 0.02 });
    for (const e of [-1, 1]) {
      s.tube(Array.from({ length: 16 }, (_, i): V3 => { const a = i * 0.55, r = 0.17 - i * 0.0085; return [e * (0.24 + Math.cos(a) * r), 4.86 + Math.sin(a) * r, -0.64]; }), 0.035, { m: ST, k: 0.01 });
      s.tube([[e * 0.4, 4.86, -0.66], [e * 0.6, 4.94, -0.62], [e * 0.7, 5.08, -0.6]], [0.05, 0.075, 0.03], { m: ST, k: 0.015 });
      s.tube([[e * 0.06, 4.8, -0.68], [e * 0.16, 4.68, -0.68], [e * 0.3, 4.66, -0.7]], [0.04, 0.04, 0.015], { m: ST, k: 0.015 });
    }
  }, 0.02);
}
/** reeds standing up from the bowl behind the group */
function reeds(s: Sculpt, roots: Array<[number, number, number]>) {
  for (const [x, h, lean] of roots) s.tube([[x, 3.1, -0.36], [x + lean * 0.65, 3.1 + h * 0.55, -0.33], [x + lean, 3.1 + h, -0.4]], [0.04, 0.065, 0.012], { m: ST, k: 0.012, squash: [[0, 0, 1], 0.4] });
}
/** child of 1.08 times adult measure; targets are given at 0.8 */
const putto = (s: Sculpt, pos: V3, ry: number, o: HumanOpt) => {
  const q: HumanOpt = { ...o };
  for (const k of ['pelvis', 'footL', 'footR', 'handL', 'handR'] as const) if (o[k]) q[k] = mul(o[k]!, 0.8 / 1.08);
  s.at({ pos, ry, scale: 1.08 }, () => s.piece(() => { human(s, { child: true, dress: 'nude', hair: 'curly', muscle: 0.3, ...q }); }, 0.015));
};

/** boy sitting on the neck of a dolphin that spouts into the bowl */
function leftFountain(s: Sculpt) {
  basin(s, { frog: true });
  s.piece(() => {
    // tail up behind him on his right, body round under him, head down in front
    const { p, at } = body(s, [[-0.12, 5.02, -0.42], [-0.3, 4.78, -0.42], [-0.4, 4.4, -0.38], [-0.3, 3.95, -0.32], [-0.02, 3.62, -0.24], [0.1, 3.58, 0.05], [0.12, 3.5, 0.32]], [0.05, 0.08, 0.13, 0.19, 0.24, 0.27, 0.24], ST);
    fluke(s, p[0], norm([0.25, 1, 0.1]), [1, -0.2, 0.2], 0.26, ST);
    for (let i = 3; i < p.length - 12; i += 2) s.ball(add(p[i], [-at(i) * 0.95, at(i) * 0.25, 0]), 0.03, { m: ST, k: 0.02 });
    // open jaws, stained by the water
    s.tube([[0.12, 3.58, 0.34], [0.12, 3.56, 0.52], [0.12, 3.44, 0.68]], [0.22, 0.2, 0.09], { m: ST, k: 0.03 });
    s.tube([[0.12, 3.36, 0.34], [0.12, 3.26, 0.48], [0.12, 3.2, 0.6]], [0.18, 0.14, 0.1], { m: RUST, k: 0.02 });
    for (const e of [-1, 1]) { s.ball([0.12 + e * 0.17, 3.7, 0.42], 0.055, { m: ST, k: 0.015 }); for (let i = 0; i < 4; i++) leaf(s, [0.12 + e * 0.2, 3.5, 0.22], [0.12 + e * (0.52 - i * 0.05), 3.3 + i * 0.16, 0.12], [0, 0.03, 0.04], 0.045, ST); }
    reeds(s, [[-0.62, 0.62, -0.1], [-0.48, 0.82, -0.06], [-0.76, 0.4, -0.14], [0.6, 0.55, 0.1], [0.74, 0.36, 0.14], [0.48, 0.7, 0.04]]);
  }, 0.02);
  putto(s, [0.04, 3.1, -0.06], 12, {
    pelvis: [0, 0.94, -0.02], lean: 14, side: 6, head: { yaw: -14, pitch: 26, tilt: -10 },
    footL: [0.42, 0.34, 0.2], footR: [-0.36, 0.3, 0.22], kneeL: [0.9, 0.2, 1], kneeR: [-0.9, 0.2, 1], toes: 25,
    handR: [-0.12, 0.86, 0.52], elbowR: [-1, -0.2, -0.1], palmR: { palm: [0, -1, 0.2], dir: [0.3, -0.2, 1], curl: 0.4 },
    handL: [0.6, 1.0, 0.24], elbowL: [0.9, 0.1, -0.4], palmL: { palm: [0, -1, 0], dir: [1, -0.1, 0.3], curl: 0.3 },
  });
}

/** boy driving a gilt trident into the jaws of a sea beast */
function rightFountain(s: Sculpt) {
  basin(s, {});
  s.piece(() => {
    const { p, at } = body(s, [[0.2, 5.04, -0.4], [0.32, 4.78, -0.42], [0.58, 4.42, -0.36], [0.66, 4.0, -0.3], [0.56, 3.6, -0.18], [0.2, 3.36, 0.05], [-0.12, 3.42, 0.16]], [0.05, 0.1, 0.17, 0.21, 0.24, 0.26, 0.24], ST);
    fluke(s, p[0], norm([-0.3, 1, 0.1]), [1, 0.3, 0.2], 0.24, ST);
    for (let i = 3; i < p.length - 10; i += 2) s.ball(add(p[i], [at(i) * 0.95, at(i) * 0.25, 0]), 0.03, { m: ST, k: 0.02 });
    // head thrown back at the left, jaws wide open
    s.ball([-0.24, 3.52, 0.2], 0.24, { m: ST, k: 0.04 });
    s.tube([[-0.34, 3.6, 0.2], [-0.4, 3.82, 0.24], [-0.36, 4.0, 0.28]], [0.17, 0.12, 0.06], { m: ST, k: 0.03 });
    s.tube([[-0.18, 3.6, 0.3], [-0.06, 3.76, 0.36], [0.0, 3.86, 0.38]], [0.14, 0.1, 0.05], { m: ST, k: 0.03 });
    for (let i = 0; i < 4; i++) { s.limb([-0.33 + 0.01 * i, 3.72 + i * 0.07, 0.31], [-0.27, 3.71 + i * 0.07, 0.35], 0.016, 0.005, { m: RIM, k: 0.004 }); s.limb([-0.11 + i * 0.03, 3.72 + i * 0.04, 0.36], [-0.17 + i * 0.03, 3.76 + i * 0.04, 0.36], 0.015, 0.005, { m: RIM, k: 0.004 }); }
    for (let i = 0; i < 6; i++) { const a = 2.0 + i * 0.42; leaf(s, [-0.32, 3.5, 0.12], [-0.3 + Math.cos(a) * 0.42, 3.52 + Math.sin(a) * 0.36, 0.0], [0, 0, 0.05], 0.05, ST); }
    s.tube([[-0.2, 3.3, 0.32], [0.05, 3.2, 0.5], [0.2, 3.18, 0.44]], [0.11, 0.09, 0.05], { m: RUST, k: 0.03 });
    for (let i = 0; i < 4; i++) leaf(s, [0.66, 3.75, -0.2], [0.92 - i * 0.03, 3.4 + i * 0.17, -0.1], [0.03, 0, 0.04], 0.05, ST);
    reeds(s, [[-0.62, 0.7, -0.06], [-0.5, 0.9, 0.0], [-0.74, 0.42, -0.1]]);
  }, 0.02);
  const hi: V3 = [0.5, 5.3, 0.18], lo: V3 = [-0.02, 3.98, 0.4], d = norm(sub(hi, lo));
  const grip = add(lo, mul(d, 0.78));
  const L = (p: V3): V3 => { const q = sub(p, [0.2, 3.1, -0.04]); const a = (14 * Math.PI) / 180; return mul([q[0] * Math.cos(a) + q[2] * Math.sin(a), q[1], -q[0] * Math.sin(a) + q[2] * Math.cos(a)], 1 / 0.8); };
  putto(s, [0.2, 3.1, -0.04], -14, {
    pelvis: [0.08, 0.98, -0.06], lean: 16, side: -20, head: { yaw: -26, pitch: 24, tilt: -8 },
    footL: [0.5, 0.2, 0.32], footR: [-0.12, 0.42, 0.24], kneeL: [0.5, 0.3, 1], kneeR: [-0.5, 0.4, 1], toes: 15,
    handL: L(grip), holdL: d, elbowL: [0.9, 0.2, 0.3],
    handR: L(add(lo, mul(d, 0.46))), holdR: d, elbowR: [-0.8, -0.5, 0.2],
  });
  s.piece(() => {
    s.limb(hi, lo, 0.016, 0.018, { m: 'gold', k: 0.004 });
    const w = norm([1, -0.4, 0.05] as V3);
    for (const e of [-1, 0, 1]) {
      const b = add(lo, mul(w, e * 0.1));
      s.tube([add(lo, mul(w, e * 0.02)), b, sub(b, mul(d, 0.2))], [0.014, 0.016, 0.008], { m: 'gold', k: 0.004 });
      for (const q of [-1, 1]) s.limb(sub(b, mul(d, 0.2)), add(sub(b, mul(d, 0.14)), mul(w, q * 0.03)), 0.007, 0.004, { m: 'gold', k: 0.003 });
    }
  }, 0.012);
}

const common = { place: 'Neue Aula, Dr.-Ignaz-Seipel-Platz', artist: 'unknown', year: '', facing: 121.7, clear: 2 } as const;
export default works(
  {
    ...common,
    id: 'delphin-links',
    name: 'Wall fountain: Boy with Dolphin',
    about: 'In the left corner niche of the Neue Aula a boy rides a dolphin that spouts into a shell bowl on a rock of rushes. A frog sits at its foot.',
    x: 532.03,
    z: -295.72,
    photo: 'delphin-links',
    build: leftFountain,
  },
  {
    ...common,
    id: 'delphin-rechts',
    name: 'Wall fountain: Boy with Trident',
    about: 'In the right corner niche of the Neue Aula a boy drives a gilt trident at the open jaws of a sea beast above a shell bowl.',
    x: 542.66,
    z: -312.91,
    photo: 'delphin-rechts',
    build: rightFountain,
  }
);
