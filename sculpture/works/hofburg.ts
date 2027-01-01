import { add, cross, dot, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { crag, horse, type HorseJoints } from '../lib/animals.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe, letter } from '../letters.ts';

type V2 = [number, number];
type O2 = V2[];
/** chamfered rectangle outline, half sizes w,d, corner cut c */
const oct = (w: number, d: number, c: number): O2 => [
  [-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c], [-w, -d + c],
];

// ---- figures
type Pt = (x: number, y: number, z: number) => V3;
type Side = 1 | -1;
/** H: head frame at life size, T: torso frame (own left, up, front) from the pelvis, F: the figure's front surface at torso (x, y), lifted by d */
type Fig = { s: Sculpt; j: Joints; H: Pt; T: Pt; F: (x: number, y: number, d?: number) => V3 };
const axes = (o: V3, X: V3, Y: V3, Z: V3): Pt => (x, y, z) => add(o, add(add(mul(X, x), mul(Y, y)), mul(Z, z)));

/** a clothed or nude figure as one piece of `cell` (world metres), dressed by `extra` */
function figure(s: Sculpt, cell: number, o: HumanOpt, extra: (c: Fig) => void) {
  return s.piece(() => {
    const j = human(s, o);
    const X = norm(sub(j.shoulderL, j.shoulderR));
    const Y0 = norm(sub(j.neck, j.pelvis));
    const Z = norm(cross(X, Y0));
    const T = axes(j.pelvis, X, cross(Z, X), Z);
    const hs = o.headScale ?? 1;
    const H0 = axes(j.head, norm(cross(j.headUp, j.look)), j.headUp, j.look);
    const F = (x: number, y: number, d = 0) => {
      let z = 0.45;
      for (let i = 0; i < 40; i++) {
        const v = s.probe(T(x, y, z));
        if (v < 0.002) break;
        z -= v * 0.8;
        if (z < 0) { z = 0; break; }
      }
      return T(x, y, z + d);
    };
    extra({ s, j, T, F, H: (x, y, z) => H0(x * hs, y * hs, z * hs) });
    return j;
  }, cell);
}
/** cloth in its own finer piece */
const cloth = (s: Sculpt, cell: number, rails: V3[][], o: DrapeOpt = {}) => s.detail(() => drape(s, rails, { thick: 0.03, top: 0.35, ...o }), cell, 0.8);
/** closed cloth round a path of centres: sleeves, trouser legs */
function around(s: Sculpt, path: V3[], radii: number[], o: DrapeOpt = {}) {
  return drape(s, path.map((p, i) => {
    const d = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
    const f0 = sub([0, 0, 1], mul(d, d[2]));
    const F = norm(len(f0) < 0.1 ? sub([1, 0, 0], mul(d, d[0])) : f0);
    const S = cross(d, F);
    return Array.from({ length: 12 }, (_, k): V3 => add(p, add(mul(S, -Math.sin((k / 6) * Math.PI) * radii[i]), mul(F, Math.cos((k / 6) * Math.PI) * radii[i]))));
  }), { closed: true, folds: 7, amp: 0.012, thick: 0.03, fall: 0.5, ...o });
}
/** point down the arm: 0 shoulder, 1 elbow, 2 wrist */
const onArm = (j: Joints, sg: Side, t: number): V3 => {
  const [S, E, A] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
  return t < 1 ? lerp(S, E, t) : lerp(E, A, t - 1);
};
/** flat band of half width w along pts, its face turned to `out` */
function ribbon(s: Sculpt, pts: V3[], w: number, out: V3 | ((p: V3) => V3), t = 0.016, k = 0.004) {
  const p = spline(pts, 4);
  s.sheet([-1, 1].map((e) => p.map((v, i): V3 => add(v, mul(norm(cross(norm(sub(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)])), typeof out === 'function' ? out(v) : out)), e * w)))), t, { k });
}
/** string of beads along pts */
function beads(s: Sculpt, pts: V3[], r: number, gap = 2.05) {
  const p = spline(pts, 10);
  let left = 0;
  for (let i = 1; i < p.length; i++) {
    const L = len(sub(p[i], p[i - 1]));
    for (; left < L; left += r * gap) s.ball(lerp(p[i - 1], p[i], left / L), r, { k: 0.003 });
    left -= L;
  }
}
/** folds of varying strength lying on the front of the body, through torso points (x, y) */
const crease = (c: Fig, pts: Array<[number, number]>, r = 0.014, k = 0.014) => {
  const p = spline(pts.map(([x, y]) => [x, y, 0] as V3), 4).map(([x, y]) => c.F(x, y, -r * 0.35));
  c.s.tube(p, p.map((_, i) => r * (0.4 + 0.6 * Math.sin((0.1 + 0.8 * (i / (p.length - 1))) * Math.PI))), { k });
};
// ---- crisp instruments and masonry
/** run fn with +Y pointing from a to b */
const along = (s: Sculpt, a: V3, b: V3, fn: (L: number) => void) => {
  const d = norm(sub(b, a));
  s.at({ pos: a, rx: (Math.acos(d[1]) * 180) / Math.PI, ry: (Math.atan2(d[0], d[2]) * 180) / Math.PI }, () => fn(len(sub(b, a))));
};
/** flat convex plate in the xy plane, z0..z1 thick */
const board = (s: Sculpt, pts: O2, z0: number, z1: number, m?: string) => s.at({ rx: 90 }, () => { const o = pts.map(([x, y]): [number, number] => [x, -y]); s.frustum(o, o, z0, z1, m); });
/** straight lath of width w in the xy plane */
const lath = (s: Sculpt, a: [number, number], b: [number, number], w: number, z0: number, z1: number, m?: string) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [nx, ny] = [(-(b[1] - a[1]) / L) * w * 0.5, ((b[0] - a[0]) / L) * w * 0.5];
  board(s, [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]], z0, z1, m);
};
/** curved band between radii r0, r1 and angles a0, a1 (degrees, 0 = +x) in the xy plane */
const arcBand = (s: Sculpt, c: [number, number], r0: number, r1: number, a0: number, a1: number, z0: number, z1: number, m?: string) => {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 15));
  const p = (r: number, i: number): [number, number] => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) board(s, r0 > 0 ? [p(r0, i), p(r1, i), p(r1, i + 1), p(r0, i + 1)] : [c, p(r1, i), p(r1, i + 1)], z0, z1, m);
};
/** graduated sector: two arms from the apex and a divided arc */
const sector = (s: Sculpt, c: [number, number], r: number, a0: number, a1: number, w: number, t: number, ticks = 9) => {
  const at = (a: number, q: number): [number, number] => [c[0] + Math.cos((a * Math.PI) / 180) * q, c[1] + Math.sin((a * Math.PI) / 180) * q];
  for (const a of [a0, a1]) lath(s, c, at(a, r), w, 0, t);
  arcBand(s, c, r - w * 1.5, r, a0, a1, 0, t);
  for (let i = 1; i < ticks; i++) { const a = a0 + ((a1 - a0) * i) / ticks; lath(s, at(a, r - w * 0.75), at(a, r), w * 0.14, t, t + 0.008, 'graniteGrey'); }
};
/** spoked wheel in the xy plane */
const wheel = (s: Sculpt, r: number, w: number, t: number, spokes: number) => {
  arcBand(s, [0, 0], r - w, r, 0, 360, 0, t);
  arcBand(s, [0, 0], r - w * 1.25, r - w * 0.8, 0, 360, -0.012, t + 0.012);
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 6.2832 + 0.3; lath(s, [0, 0], [Math.cos(a) * (r - w), Math.sin(a) * (r - w)], w * 0.5, t * 0.15, t * 0.85); }
  arcBand(s, [0, 0], 0, w * 0.9, 0, 360, -0.03, t + 0.03);
};
/** telescope of drawn tubes; radii from the eyepiece to the lens */
const scope = (s: Sculpt, a: V3, b: V3, r: number[]) => along(s, a, b, (L) => {
  const p: O2 = [[0, 0]];
  r.forEach((q, i) => {
    const [y0, y1] = [(i / r.length) * L, ((i + 1) / r.length) * L];
    p.push([q * 1.16, y0], [q * 1.16, y0 + 0.035], [q, y0 + 0.035], [q, y1]);
  });
  p.push([r[r.length - 1] * 1.25, L], [r[r.length - 1] * 1.25, L + 0.05], [r[r.length - 1] * 0.8, L + 0.05], [r[r.length - 1] * 0.8, L - 0.02], [0, L - 0.02]);
  s.lathe(p, s.tone, 14);
});
/** gilded copper globe on its frame: r radius, c centre, plate seams, axis tilted by `tilt` degrees toward its left */
function globe(s: Sculpt, c: V3, r: number, tilt: number, red: boolean) {
  const G = '#c9973a', seam = '#94702c', line = '#a5402a';
  s.piece(() => s.ball(c, r, { m: G }), 0.075);
  // hoop round the sphere at latitude `lat` of the present frame
  const hoopLine = (lat: number, h: number, m: string) => {
    const a = (lat * Math.PI) / 180, e = h / r;
    s.lathe([[Math.cos(a - e) * r * 1.001, Math.sin(a - e) * r * 1.001], [Math.cos(a) * (r + 0.007), Math.sin(a) * (r + 0.007)], [Math.cos(a + e) * r * 1.001, Math.sin(a + e) * r * 1.001]], m, 56);
  };
  s.at({ pos: c, rz: tilt }, () => {
    for (const lat of [-52, -26, 0, 26, 52]) hoopLine(lat, 0.007, seam);
    // plate edges, staggered from zone to zone
    const z = [-52, -26, 0, 26, 52];
    for (let q = 0; q < 4; q++) for (let i = 0; i < 12; i++) {
      const a = ((i + (red ? 0 : (q % 2) * 0.5)) / 12) * 6.2832;
      const pt = (lat: number, da: number): V3 => { const v = (lat * Math.PI) / 180; return [Math.sin(a + da) * Math.cos(v) * (r + 0.005), Math.sin(v) * (r + 0.005), Math.cos(a + da) * Math.cos(v) * (r + 0.005)]; };
      for (let k = 0; k < 4; k++) { const [u, v] = [z[q] + k * 6.5, z[q] + (k + 1) * 6.5]; along(s, pt(u, 0), pt(v, 0), (L) => s.block([0, L / 2, 0], [0.012, L, 0.012], seam)); }
    }
  });
  if (red) {
    // equator, tropic and the ladder-like zodiac band in red
    s.at({ pos: c, rz: -16, rx: 14 }, () => { hoopLine(-4, 0.0085, line); });
    s.at({ pos: c, rz: 38, rx: 24 }, () => hoopLine(20, 0.006, line));
    s.at({ pos: c, rz: -14, rx: 32 }, () => {
      for (const lat of [-9.5, -7]) hoopLine(lat, 0.007, line);
      for (let i = 0; i < 120; i++) { const a = (i / 120) * 6.2832, v = (-8.25 * Math.PI) / 180; s.block([Math.sin(a) * Math.cos(v) * (r + 0.003), Math.sin(v) * r, Math.cos(a) * Math.cos(v) * (r + 0.003)], [0.022, 0.04, 0.012], line, { ry: (a * 180) / Math.PI }); }
    });
    s.at({ pos: c, rz: -52, rx: 10 }, () => { for (const lat of [-9, -7]) hoopLine(lat, 0.006, line); });
  }
  // gilt rafters it rests on, pillar behind the figure
  const q = red ? 0.36 : 0.58;
  const f: V3 = [c[0], c[1] - r * 0.32, c[2] + r * 0.96];
  for (const sx of [-1, 1]) along(s, f, add(f, [sx * r * q, -r * q * 0.68, -r * q * 0.4]), (L) => s.block([0, L / 2, 0], [0.05, L, 0.07], '#d2a544'));
  s.lathe([[0.42, 0], [0.4, 0.3], [0.34, c[1] - r * 0.8], [0, c[1] - r * 0.8]], 'marble', 14, c[0], c[2]);
}
/** flat ring lying in the xz plane */
const arcBand2 = (s: Sculpt, r0: number, r1: number, n: number, m?: string) => s.lathe([[r0, -0.02], [r1, -0.02], [r1, 0.03], [r0, 0.03], [r0, -0.02]], m, n);
/** wide short sleeve falling open from the upper arm down to arm point t */
function sleeveFall(c: Fig, sg: Side, t: number) {
  around(c.s, [-0.05, t * 0.45, t * 0.8, t].map((q) => onArm(c.j, sg, q)), [0.056, 0.064, 0.078, 0.088], { folds: 5, amp: 0.026, top: 0.3, seed: 4 + sg, clear: false });
}
/** pierced scrollwork: spirals of a flat band, each [x, y, r, start angle, turn] */
const scrolls = (s: Sculpt, list: Array<[number, number, number, number, Side]>, w: number, z0: number, z1: number) => {
  for (const [x, y, r, a, d] of list) for (let i = 0; i < 9; i++) {
    const p = (k: number): [number, number] => { const q = r * (1 - k * 0.085), v = ((a + d * k * 48) * Math.PI) / 180; return [x + Math.cos(v) * q, y + Math.sin(v) * q]; };
    lath(s, p(i), p(i + 1.1), w * (1.1 - i * 0.05), z0, z1);
  }
};
/** end of a mantle blown clear of the back at side sg: from the shoulder out and down to height y */
const billow = (c: Fig, sg: Side, out: number, y: number, seed = 3) => {
  const S = sg > 0 ? c.j.shoulderL : c.j.shoulderR;
  const g: V3[][] = [
    [add(S, [-sg * 0.1, 0.06, -0.1]), add(S, [sg * 0.02, 0.07, -0.12]), add(S, [sg * 0.08, 0.03, -0.13])],
    [add(S, [-sg * 0.06, -0.14, -0.17]), add(S, [sg * out * 0.6, -0.04, -0.23]), add(S, [sg * out, -0.02, -0.15])],
    [add(S, [-sg * 0.04, -0.34, -0.17]), add(S, [sg * out * 0.55, -0.27, -0.25]), add(S, [sg * (out + 0.05), -0.28, -0.14])],
    [[S[0] - sg * 0.05, y, -0.17], [S[0] + sg * out * 0.35, y + 0.05, -0.25], [S[0] + sg * out * 0.75, y + 0.14, -0.17]],
  ];
  cloth(c.s, 0.03, sg > 0 ? g : g.map((r) => [...r].reverse()), { folds: 5, amp: 0.05, top: 0.6, seed, hem: 0.05, thick: 0.034 });
};
/** draped woman of the library roofline on her own plinth: gown, mantle wound round the hips with its end falling at side sg */
function roofWoman(s: Sculpt, x: number, ry: number, sg: Side, o: HumanOpt, extra: (c: Fig) => void) {
  s.at({ pos: [x, 0, 0], ry }, () => {
    s.block([0, 0.045, 0], [0.86, 0.09, 0.62], 'marble');
    s.at({ pos: [0, 0.09, 0], scale: 1.12 }, () => figure(s, 0.0405, {
      female: true, tone: 'marble', headScale: 1.16, toes: 16, side: sg * 7, traits: { brow: 0.4 },
      footL: sg > 0 ? [0.09, 0.07, -0.02] : [0.15, 0.07, 0.14], footR: sg > 0 ? [-0.15, 0.07, 0.14] : [-0.09, 0.07, -0.02],
      ...o,
    }, (c) => {
      const { s, F } = c;
      const X = (g: V3[][]) => (sg > 0 ? g : g.map((r) => r.map(([a, b, q]): V3 => [-a, b, q]).reverse()));
      const cl = (g: V3[][], q: DrapeOpt) => cloth(s, 0.03, X(g), { thick: 0.032, hem: 0.03, ...q });
      // gown to the ground
      const w = c.j.pelvis[0];
      cloth(s, 0.03, [
        hoop([w, 1.16, 0.0], 0.15, 0.115, 0, 330, 12), hoop([w, 0.95, 0.0], 0.195, 0.155, 0, 330, 12),
        hoop([w * 0.5, 0.55, 0.02], 0.2, 0.18, 0, 330, 12), hoop([0, 0.03, 0.02], 0.25, 0.225, 0, 330, 12),
      ], { closed: true, folds: 17, amp: 0.045, top: 0.25, seed: 8 + x, hem: 0.02, drift: 0.6 });
      // mantle round the hips, drawn up toward side sg, the free leg pressing through
      cl([
        [[-0.18, 0.98, -0.16], [-0.24, 0.93, 0.0], [-0.14, 0.88, 0.18], [0.05, 0.97, 0.21], [0.2, 1.08, 0.11], [0.17, 1.06, -0.16]],
        [[-0.21, 0.62, -0.2], [-0.28, 0.58, 0.03], [-0.17, 0.52, 0.29], [0.05, 0.68, 0.25], [0.25, 0.86, 0.14], [0.21, 0.72, -0.21]],
        [[-0.23, 0.1, -0.24], [-0.31, 0.1, 0.03], [-0.19, 0.14, 0.32], [0.04, 0.38, 0.27], [0.27, 0.64, 0.15], [0.24, 0.22, -0.24]],
      ], { folds: 8, amp: 0.06, top: 0.6, seed: 5 + x, drift: 2.4 });
      const roll = spline(X([[[-0.25, 0.95, 0.0], [-0.14, 0.89, 0.2], [0.05, 0.98, 0.23], [0.19, 1.08, 0.14], [0.22, 1.1, -0.04]]])[0], 5);
      s.tube(roll, roll.map((_, i) => 0.035 + 0.02 * Math.sin((i / (roll.length - 1)) * 3)), { k: 0.015, folds: { n: 5, amp: 0.011, twist: 3 } });
      cl([[[0.13, 1.1, 0.14], [0.21, 1.11, 0.06], [0.19, 1.08, -0.08]], [[0.15, 0.74, 0.2], [0.27, 0.74, 0.09], [0.23, 0.72, -0.12]], [[0.13, 0.36, 0.2], [0.27, 0.26, 0.09], [0.23, 0.36, -0.13]]], { folds: 4, amp: 0.045, top: 0.6, seed: 3, hem: 0.06 });
      // girdle under the breast, creases of the bodice
      const g = Array.from({ length: 9 }, (_, i) => F(-0.12 + i * 0.03, 0.255, 0.004));
      s.tube(g, 0.016, { k: 0.006 });
      for (const [a, b] of [[-0.13, -0.02], [-0.07, 0.0], [0.07, 0.01], [0.13, 0.03]]) crease(c, [[a, 0.47], [(a + b) / 2, 0.36], [b, 0.27]], 0.016);
      extra(c);
    }));
  });
}
// ---- bronze ornament and seated virtues of the Emperor Francis monument
/** fan of pointed leaves in the xy plane, standing on the origin */
const palmette = (s: Sculpt, w: number, h: number, n: number, z0: number, z1: number, m?: string) => {
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, a = t * 1.35;
    const L = h * (1 - 0.38 * Math.abs(t) ** 1.5), q = (h * 0.62) / n;
    const d: [number, number] = [Math.sin(a) * (w / h) * 0.95, Math.cos(a) * 0.86 + 0.14], e: [number, number] = [Math.cos(a), -Math.sin(a)];
    const p = (u: number, v: number): [number, number] => [d[0] * u * L + e[0] * v * q, d[1] * u * L + e[1] * v * q];
    board(s, [p(0.12, 0.35), p(0.12, -0.35), p(0.7, -1), p(0.93, -0.75), p(1, 0), p(0.93, 0.75), p(0.7, 1)], z0, z1 - Math.abs(t) * (z1 - z0) * 0.3, m);
  }
  arcBand(s, [0, h * 0.1], 0, h * 0.14, 0, 360, z0, z1 * 1.15, m);
};
/** seated woman in gown and mantle on a block, 1.45 m to the crown */
function virtue(s: Sculpt, m: string, o: HumanOpt, veil: boolean, extra: (c: Fig, cl: (g: V3[][], q: DrapeOpt) => void) => void) {
  figure(s, 0.05, {
    female: true, tone: m, girth: 1.06, headScale: 1.1, traits: { brow: 0.5 }, pelvis: [0, 0.58, -0.12], lean: 0,
    footR: [-0.11, 0.07, 0.38], kneeR: [-0.2, 0.35, 1], footL: [0.14, 0.07, 0.3], kneeL: [0.22, 0.35, 1], toes: 10, ...o,
  }, (c) => {
    const { s, j, F } = c;
    const cl = (g: V3[][], q: DrapeOpt) => cloth(s, 0.04, g, { m, thick: 0.03, ...q });
    s.slab([0, 0.235, -0.18], [0.56, 0.47, 0.42], 0.03, { m, k: 0.03 });
    // gown: folds sagging from shoulder to shoulder, girdle, short sleeves
    cl([
      [add(j.shoulderR, [-0.02, 0.07, 0.0]), F(-0.07, 0.47, 0.01), F(0, 0.42, 0.012), F(0.07, 0.47, 0.01), add(j.shoulderL, [0.02, 0.07, 0.0])],
      [F(-0.17, 0.36, 0.008), F(-0.08, 0.34, 0.014), F(0, 0.31, 0.02), F(0.08, 0.34, 0.014), F(0.17, 0.36, 0.008)],
      [F(-0.14, 0.2, 0.01), F(-0.07, 0.19, 0.014), F(0, 0.185, 0.016), F(0.07, 0.19, 0.014), F(0.14, 0.2, 0.01)],
    ], { folds: 11, amp: 0.02, top: 0.7, seed: 3 });
    for (const [x, y] of [[0.13, 0.33], [0.11, 0.26]]) crease(c, [[-x, y + 0.1], [0, y], [x, y + 0.1]], 0.015);
    const g = spline([F(-0.15, 0.185, 0.0), F(-0.07, 0.17, 0.016), F(0.07, 0.17, 0.016), F(0.15, 0.185, 0.0)], 4);
    s.tube(g, 0.022, { m, k: 0.006 });
    for (const sg of [-1, 1] as Side[]) around(s, [-0.05, 0.25, 0.5, 0.72].map((q) => onArm(j, sg, q)), [0.062, 0.076, 0.088, 0.096], { m, folds: 6, amp: 0.022, top: 0.4, seed: 5 + sg, clear: false });
    // gown to the feet between and beside the shins
    cl([
      [[-0.27, 0.5, 0.18], [-0.1, 0.5, 0.26], [0.08, 0.5, 0.24], [0.29, 0.5, 0.16]],
      [[-0.27, 0.28, 0.24], [-0.11, 0.28, 0.36], [0.05, 0.27, 0.24], [0.15, 0.28, 0.32], [0.3, 0.27, 0.18]],
      [[-0.29, 0.02, 0.24], [-0.12, 0.05, 0.42], [0.03, 0.02, 0.3], [0.15, 0.05, 0.36], [0.32, 0.02, 0.18]],
    ], { folds: 14, amp: 0.032, top: 0.4, seed: 6, hem: 0.015 });
    // mantle across the lap, gathered high on her left and falling in steps over her right shin
    cl([
      [[-0.25, 0.68, -0.14], [-0.18, 0.72, 0.03], [0.0, 0.7, 0.1], [0.18, 0.73, 0.03], [0.26, 0.7, -0.12]],
      [[-0.34, 0.5, 0.02], [-0.26, 0.63, 0.24], [-0.02, 0.56, 0.22], [0.24, 0.64, 0.22], [0.35, 0.54, 0.02]],
      [[-0.37, 0.36, 0.1], [-0.27, 0.53, 0.41], [-0.02, 0.38, 0.3], [0.22, 0.54, 0.38], [0.37, 0.38, 0.12]],
      [[-0.38, 0.05, 0.08], [-0.27, 0.2, 0.4], [-0.02, 0.09, 0.31], [0.2, 0.26, 0.38], [0.39, 0.06, 0.1]],
    ], { folds: 11, amp: 0.045, top: 0.5, seed: 11, hem: 0.03, drift: 1.6 });
    const r = spline([[-0.24, 0.69, -0.06], [-0.15, 0.71, 0.09], [0.02, 0.69, 0.15], [0.17, 0.74, 0.08], [0.24, 0.74, -0.08]], 5);
    s.tube(r, r.map((_, i) => 0.03 + 0.016 * Math.sin((i / (r.length - 1)) * 5)), { m, k: 0.014, folds: { n: 5, amp: 0.01, twist: 3 } });
    // mantle down the back and over the seat
    const N = j.neck;
    const b: V3[][] = [
      [add(j.shoulderR, [-0.05, 0.07, 0.03]), add(N, [-0.07, 0.03, -0.12]), add(N, [0.07, 0.03, -0.12]), add(j.shoulderL, [0.05, 0.07, 0.03])],
      [add(j.shoulderR, [-0.13, -0.18, -0.06]), [-0.12, 0.95, -0.32], [0.12, 0.95, -0.32], add(j.shoulderL, [0.13, -0.18, -0.06])],
      [[-0.37, 0.6, -0.14], [-0.14, 0.55, -0.42], [0.14, 0.55, -0.42], [0.37, 0.6, -0.14]],
      [[-0.42, 0.03, -0.04], [-0.18, 0.03, -0.44], [0.18, 0.03, -0.44], [0.42, 0.03, -0.04]],
    ];
    if (veil) b[0] = [c.H(-0.1, -0.02, 0.05), c.H(-0.07, 0.13, 0.0), c.H(0.07, 0.13, 0.0), c.H(0.1, -0.02, 0.05)], b.splice(1, 0, [add(j.shoulderR, [-0.08, 0.05, 0.07]), add(N, [-0.08, 0.04, -0.15]), add(N, [0.08, 0.04, -0.15]), add(j.shoulderL, [0.08, 0.05, 0.07])]);
    cl(b, { folds: 13, amp: 0.045, top: 0.35, seed: 9, hem: 0.015 });
    extra(c, cl);
  });
}
// ---- beasts
/** rounded strand along the curve through pts, its radius running through the given ones */
const flow = (s: Sculpt, pts: V3[], radii: number[], o: Parameters<Sculpt['tube']>[2], per = 3) => {
  const p = spline(pts, per);
  s.tube(p, p.map((_, i) => { const t = (i / (p.length - 1)) * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(t)); return radii[k] + (radii[k + 1] - radii[k]) * (t - k); }), o);
};
/** frame at p looking along f with u roughly up */
const aim = (p: V3, f: V3, u: V3): [Pt, [V3, V3, V3]] => {
  const F = norm(f), X = norm(cross(u, F)), U = cross(F, X);
  return [axes(p, X, U, F), [X, U, F]];
};
/** roaring lion's head: broad muzzle, fangs, tongue, wrinkled brow, ears laid back, mane of wavy locks */
function lionHead(s: Sculpt, p: V3, f: V3, u: V3, open: number, cell: number) {
  const [H, basis] = aim(p, f, u);
  const [X, U, F] = basis;
  s.detail(() => {
    s.ell(H(0, 0, 0), [0.125, 0.12, 0.14], { k: 0.04, basis });
    s.ell(H(0, -0.03, -0.08), [0.17, 0.17, 0.14], { k: 0.05, basis });
    s.limb(H(0, 0.005, 0.08), H(0, 0.02, 0.19), 0.084, 0.076, { k: 0.025, squash: [U, 0.85] });
    s.limb(H(0, 0.074, 0.07), H(0, 0.05, 0.21), 0.036, 0.034, { k: 0.03 });
    s.ell(H(0, 0.05, 0.245), [0.044, 0.026, 0.02], { k: 0.006, basis });
    // jaw dropped on its hinge
    s.limb(H(0, -0.08, 0.02), H(0, -0.09 - open * 0.09, 0.15), 0.078, 0.066, { k: 0.02, squash: [U, 0.7] });
    s.ell(H(0, -0.062 - open * 0.045, 0.16), [0.062, 0.014 + 0.042 * open, 0.13], { k: 0.006, cut: true, basis });
    s.limb(H(0, -0.09 - open * 0.05, 0.08), H(0, -0.075 - open * 0.075, 0.19), 0.028, 0.02, { k: 0.006, squash: [U, 0.5] });
    for (const x of [-1, 1]) {
      s.ell(H(x * 0.037, -0.005, 0.212), [0.042, 0.034, 0.04], { k: 0.008, basis });
      s.ball(H(x * 0.021, 0.042, 0.262), 0.0135, { k: 0.003, cut: true });
      s.ball(H(x * 0.08, 0.042, 0.128), 0.027, { k: 0.014, cut: true });
      s.ball(H(x * 0.07, 0.042, 0.104), 0.0195, { k: 0.003 });
      s.tube([H(x * 0.118, 0.055, 0.062), H(x * 0.086, 0.077, 0.108), H(x * 0.036, 0.072, 0.14)], [0.013, 0.02, 0.015], { k: 0.012 });
      s.limb(H(x * 0.038, -0.025, 0.215), H(x * 0.036, -0.08, 0.212), 0.015, 0.006, { k: 0.004 });
      s.limb(H(x * 0.032, -0.09 - open * 0.085, 0.18), H(x * 0.032, -0.05 - open * 0.075, 0.19), 0.014, 0.006, { k: 0.004 });
      s.ell(H(x * 0.115, 0.1, -0.04), [0.036, 0.046, 0.024], { k: 0.01, basis });
    }
    for (let L = 0; L < 3; L++) for (let i = 0; i < 15; i++) {
      const a = ((i + L * 0.5) / 15) * 6.2832, r = 0.122 + L * 0.026;
      const at = (t: number, w: number) => H(Math.cos(a) * (r + 0.05 * Math.sin(t * 2.2)) - Math.sin(a) * w, Math.sin(a) * (r + 0.05 * Math.sin(t * 2.2)) + Math.cos(a) * w - 0.01, 0.03 - L * 0.06 - t * (0.16 + L * 0.03));
      flow(s, [at(0, 0), at(0.33, 0.026), at(0.66, -0.02), at(1, 0.018)], [0.02, 0.031, 0.03, 0.009], { k: 0.006 }, 2);
    }
  }, cell, 0.7);
  return { H, X, U, F };
}
/** broad paw with four clawed toes */
const paw = (s: Sculpt, p: V3, f: V3, u: V3, r: number, cell: number) => {
  const [H, basis] = aim(p, f, u);
  s.ell(H(0, 0, r * 0.3), [r, r * 0.68, r * 1.1], { k: r * 0.4, basis });
  s.detail(() => { for (const q of [-1.5, -0.5, 0.5, 1.5]) { s.tube([H(q * r * 0.5, r * 0.25, r * 0.5), H(q * r * 0.54, r * 0.34, r * 1.1), H(q * r * 0.55, -r * 0.1, r * 1.6)], [r * 0.28, r * 0.36, r * 0.28], { k: r * 0.07 }); s.limb(H(q * r * 0.55, -r * 0.05, r * 1.7), H(q * r * 0.55, -r * 0.5, r * 1.95), r * 0.16, r * 0.07, { k: r * 0.05 }); } }, cell);
};
/** long horse's head with eyes, nostrils, open lips and forelock, arched neck, mane of waving locks falling to side sg */
function horseHead(s: Sculpt, h: HorseJoints, sg: Side, cell: number) {
  const f = norm(sub(h.muzzle, h.poll));
  const x = norm(cross(h.up, h.forward));
  const X = norm(sub(x, mul(f, dot(x, f))));
  const u = cross(f, X);
  const poll = add(h.poll, add([0, 0.06, 0], mul(u, 0.05)));
  // along the face, sideways, out of the bridge of the nose
  const H = (a: number, b: number, c: number): V3 => add(poll, add(add(mul(f, a * 0.66), mul(X, b * 1.2)), mul(u, c * 1.2)));
  s.tube([add(h.withers, add(mul(h.up, -0.16), mul(h.forward, 0.12))), add(lerp(h.withers, poll, 0.6), [0, 0.03, 0.02]), H(0.08, 0, -0.04)], [0.25, 0.185, 0.13], { k: 0.08, squash: [X, 0.8] });
  s.detail(() => {
    s.limb(H(0.02, 0, -0.01), H(0.5, 0, 0), 0.13, 0.104, { k: 0.04, squash: [X, 0.8] });
    s.limb(H(0.45, 0, 0), H(0.95, 0, 0), 0.1, 0.072, { k: 0.03, squash: [X, 0.88] });
    for (const b of [-1, 1]) {
      s.ell(H(0.3, b * 0.085, 0.045), [0.034, 0.034, 0.034], { k: 0.012 });
      s.ball(H(0.32, b * 0.102, 0.04), 0.028, { k: 0.003 });
      s.tube([H(0.24, b * 0.09, 0.05), H(0.3, b * 0.11, 0.068), H(0.38, b * 0.095, 0.05)], 0.017, { k: 0.006 });
      s.tube([H(0.45, b * 0.075, 0.02), H(0.68, b * 0.066, 0.02), H(0.86, b * 0.06, 0.03)], 0.015, { k: 0.014 });
      s.ell(H(0.95, b * 0.05, 0.035), [0.042, 0.046, 0.042], { k: 0.012 });
      s.ball(H(0.99, b * 0.07, 0.04), 0.025, { k: 0.006, cut: true });
      s.ell(H(0.24, b * 0.055, -0.07), [0.06, 0.13, 0.11], { k: 0.03 });
      s.limb(H(1.1, b * 0.06, -0.025), H(0.86, b * 0.078, -0.035), 0.013, 0.009, { k: 0.005, cut: true });
      s.tube([H(-0.08, b * 0.055, 0.02), H(-0.2, b * 0.075, 0.035), H(-0.36, b * 0.06, 0.055)], [0.038, 0.044, 0.012], { k: 0.01 });
    }
    s.ell(H(1.0, 0, -0.055), [0.06, 0.045, 0.055], { k: 0.015 });
    for (let i = 0; i < 5; i++) { const q = (i - 2) / 2; s.tube([H(-0.1, q * 0.025, 0.05), H(0.12, q * 0.055, 0.105), H(0.36, q * 0.07 + 0.012 * (i % 2), 0.1), H(0.58, q * 0.05, 0.085)], [0.024, 0.027, 0.02, 0.008], { k: 0.006 }); }
    // mane
    const c = add(lerp(h.withers, poll, 0.55), [0, 0.12, -0.05]);
    const crest = spline([h.withers, lerp(h.withers, c, 0.55), c, add(poll, [0, 0.07, -0.03])], 13);
    const locks: V3[][] = [];
    for (const b of [-1, 1]) for (let i = 0; i < 26; i++) {
      const k = Math.min(crest.length - 1, (i / 25) * (crest.length - 1)), c0 = lerp(crest[Math.floor(k)], crest[Math.ceil(k)], k % 1);
      const l = (b === sg ? 0.5 : 0.3) * (0.8 + 0.35 * Math.abs(Math.sin(i * 2.3))) * (i > 21 ? 0.6 : 1), w = 0.05 * Math.sin(i * 1.9 + b);
      // each point laid on the neck
      locks.push([[0.02, -0.1, 0], [0.09, 0.02, 0.01], [0.14, 0.35, 0.05 + w], [0.15, 0.7, 0.03 - w], [0.16, 1, 0.09 + w]].map(([o, y, z]) => {
        const p = add(c0, add(mul(X, b * o), add([0, -y * l, 0], mul(h.forward, z))));
        return add(p, mul(X, b * Math.max(0, 0.042 - s.probe(p))));
      }));
    }
    for (const p of locks) flow(s, p, [0.034, 0.042, 0.044, 0.034, 0.012], { k: 0.008 }, 2);
  }, cell, 0.8);
}

export default works(
  {
    id: 'franz-joseph',
    name: 'Kaiser-Franz-Joseph-I.-Denkmal',
    place: 'Burggarten',
    artist: 'Johannes Benk, Josef Tuch',
    year: '1904',
    about: 'The emperor in field uniform and an open greatcoat holds his military baton and gloves in his right hand. His left rests on his sabre. Bronze copy by Tuch of Benk’s stone statue of 1904, made for Wiener Neustadt and set up in the Burggarten in 1957.',
    y: 0.1,
    x: -299.6,
    z: 252.8,
    facing: 100,
    photo: 'franz-joseph',
    clear: 4,
    build: (s) => {
      const st = '#b9ac8a';
      s.nearTris = 94000;
      s.farTris = 6000;
      s.stack([{ w: 1.22, d: 1.18, h: 0.24, m: st }, { w: 1.12, d: 1.08, h: 0.64, m: st }], 0);
      letter(s, 'FRANZ JOSEPH I.', [0, 0.66, 0.5425], 0.095, -0.92, '#5b5340', { fat: 0.004 });
      s.tone = '#58756a';
      const y = 0.88;
      s.frustum(oct(0.53, 0.51, 0.01), oct(0.515, 0.495, 0.01), y, y + 0.17);
      s.at({ pos: [0, y + 0.17, -0.04], scale: 1.44 }, () => figure(s, 0.0265, {
        dress: 'breeches', fineHands: true, girth: 1.06, hair: 'short', beard: 'sideburns', age: 0.6, headScale: 1.04,
        locks: { recede: 0.5, twirl: 0.4, span: 1.2 }, traits: { nose: 1.1, brow: 1.2, hollow: 0.4, frown: 0.3 },
        head: { pitch: 20, yaw: 9 }, lean: 2,
        footL: [0.14, 0.08, 0.19], kneeL: [0.12, 0, 1], footR: [-0.11, 0.08, 0.0], kneeR: [-0.2, 0, 1], toes: 24,
        handR: [-0.29, 0.8, 0.1], elbowR: [-0.5, -0.1, -0.7], holdR: [0.14, 0.81, -0.57], gripRadius: 0.018,
        handL: [0.2, 0.93, 0.175], elbowL: [0.55, -0.1, -0.85], holdL: [-0.1, 0.8, 0.45],
      }, (c) => {
        const { s, j, H, T, F } = c;
        // stump behind the legs, ground rising to it
        s.limb([0.04, 0.0, -0.18], [0.05, 0.4, -0.16], 0.13, 0.075, { k: 0.05, bump: { size: 0.07, amp: 0.008, long: 3 } });
        s.ell([0, -0.01, -0.12], [0.3, 0.045, 0.2], { k: 0.05 });
        // tunic: body, skirt to the upper thigh, girdle, two rows of buttons, standing collar
        drape(s, [hoop(T(0, 0.12, 0), 0.158, 0.135), hoop(T(0, 0.02, 0.0), 0.178, 0.15), hoop(T(0, -0.15, 0.01), 0.19, 0.165)], { closed: true, folds: 5, amp: 0.008, thick: 0.03, seed: 4 });
        for (const [y, x0, x1] of [[0.33, 0.02, 0.12], [0.27, -0.1, 0.09], [0.22, -0.06, 0.12], [0.18, -0.12, 0.04]]) crease(c, [[x0, y], [(x0 + x1) / 2, y - 0.014], [x1, y - 0.004]], 0.011);
        for (const [x, y] of [[0.05, 0.02], [-0.03, 0.03]]) crease(c, [[x, y], [x + 0.05, y - 0.07], [x + 0.09, y - 0.13]], 0.012);
        ribbon(s, Array.from({ length: 13 }, (_, i) => { const a = (-75 + i * 12.5) * Math.PI / 180; return T(Math.sin(a) * 0.17, 0.12, Math.cos(a) * 0.152); }), 0.026, (p) => sub(p, T(0, 0.12, 0)), 0.02);
        s.detail(() => {
          for (const sx of [-1, 1]) {
            for (let i = 0; i < 6; i++) {
              const x = sx * (0.062 + 0.006 * Math.max(0, 4 - i)), y = 0.43 - i * 0.05;
              const p = F(x, y);
              const n = norm(cross(sub(F(x + 0.01, y), F(x - 0.01, y)), sub(F(x, y + 0.01), F(x, y - 0.01))));
              s.drum(sub(p, mul(n, 0.01)), add(p, mul(n, 0.004)), 0.01, { k: 0.001 });
              s.ball(add(p, mul(n, 0.004)), 0.011, { squash: [n, 0.48], k: 0.001 });
            }
            s.ball(F(sx * 0.07, 0.12, 0.004), 0.013, { k: 0.002 });
          }
          s.tube(spline([F(0, 0.47), F(-0.004, 0.3, 0.001), F(0.004, 0.16, 0.001)], 6), 0.005, { k: 0.004 });
          s.limb(T(0, 0.53, 0.01), T(0, 0.585, 0.018), 0.066, 0.066, { k: 0.006 });
          s.ring(T(0, 0.592, 0.02), 0.06, 0.009, [0, 1, 0.12], { k: 0.004 });
          // Golden Fleece at the collar, row of orders on his left breast
          s.ball(F(-0.005, 0.475, 0.004), 0.013, { k: 0.003 });
          s.ell(F(-0.005, 0.445, 0.004), [0.016, 0.022, 0.01], { k: 0.003 });
          for (let i = 0; i < 4; i++) {
            const p = F(0.032 + i * 0.022, 0.455 - i * 0.01, 0.003);
            s.limb(p, add(p, [0, -0.022, 0.001]), 0.0075, 0.0075, { k: 0.002 });
            s.ball(add(p, [0, -0.036, 0.003]), 0.0135, { k: 0.002 });
          }
        }, 0.0065, 0.7);
        // riding boots: shaft to below the knee, wrinkled ankle, heel
        for (const [K, A, sg] of [[j.kneeL, j.footL, 1], [j.kneeR, j.footR, -1]] as Array<[V3, V3, number]>) {
          const top = lerp(K, A, 0.12);
          s.limb(top, lerp(K, A, 0.7), 0.074, 0.056, { k: 0.008 });
          s.limb(lerp(K, A, 0.66), lerp(K, A, 1.02), 0.056, 0.054, { k: 0.01, wrinkle: { n: 5, amp: 0.008, phase: sg } });
          s.ring(top, 0.071, 0.01, norm(sub(K, A)), { k: 0.006 });
          const a = sg * 24 * Math.PI / 180;
          s.limb(add(A, [-Math.sin(a) * 0.03, -0.04, -Math.cos(a) * 0.03]), add(A, [-Math.sin(a) * 0.035, -0.072, -Math.cos(a) * 0.035]), 0.034, 0.03, { k: 0.006 });
          for (const t of [0.25, 0.6]) s.tube([add(lerp(j.pelvis, K, t), [sg * 0.14 * (1 - t * 0.4), 0, 0.05]), add(lerp(j.pelvis, K, t + 0.08), [sg * 0.08, 0, 0.085]), add(lerp(j.pelvis, K, t + 0.2), [sg * 0.03, 0, 0.075])], 0.012, { k: 0.02 });
        }
        // greatcoat hanging open: one cloth from front edge round the back to front edge
        const arc = (y: number, rx: number, rz: number, a: number, z = -0.015, b = a): V3[] => hoop([0, y, z], rx, rz, a, 360 - b, 14);
        s.detail(() => drape(s, [
          arc(1.54, 0.085, 0.08, 40), arc(1.505, 0.155, 0.105, 40), arc(1.43, 0.215, 0.135, 40), arc(1.28, 0.225, 0.165, 38), arc(1.05, 0.215, 0.18, 40, -0.015, 34),
          arc(0.82, 0.255, 0.21, 46, -0.02, 32), arc(0.55, 0.3, 0.245, 48, -0.03, 30), arc(0.24, 0.335, 0.285, 50, -0.04, 30),
        ], { folds: 9, amp: 0.024, top: 0.05, thick: 0.017, clear: false, seed: 7, hem: 0.005 }), 0.014, 0.8);
        // sleeves with deep cuffs
        for (const sg of [1, -1] as const) {
          around(s, [-0.12, 0.08, 0.4, 0.8, 1.05, 1.4, 1.72].map((t) => onArm(j, sg, t)), [0.045, 0.072, 0.074, 0.068, 0.068, 0.062, 0.06], { folds: 5, amp: 0.014, seed: 2 + sg, top: 0.3, clear: false });
          // Turn the cuff inwards to meet the sleeve lining, with the lip proud of the join.
          const arm = (t: number) => onArm(j, sg, t);
          const axis = norm(sub(arm(2), arm(1)));
          s.detail(() => {
            s.drum(arm(1.42), arm(1.87), 0.063, { k: 0.004 });
            s.limb(arm(1.78), arm(1.99), 0.056, 0.035, { k: 0.003 });
            around(s, [1.27, 1.53, 1.76, 1.91].map(arm), [0.072, 0.071, 0.07, 0.072], { folds: 4, amp: 0.002, seed: 5, thick: 0.013, k: 0.003, clear: false });
            s.ring(arm(1.28), 0.077, 0.0038, axis, { k: 0.001 });
          }, 0.007, 0.65);
          for (const t of [0.55, 0.72, 0.88, 1.0]) { const E = onArm(j, sg, t); s.tube([add(E, [sg * 0.066, 0.03, 0.02]), add(E, [sg * 0.03, -0.012, 0.068]), add(E, [-sg * 0.045, 0.012, 0.052])], [0.007, 0.014, 0.006], { k: 0.012 }); }
        }
        // turned-back lapels: broad on the chest, narrowing to the hip, under a wide falling collar
        for (const sx of [-1, 1]) {
          const q = (a: V3[]) => a.map(([x, y, z]): V3 => [sx * x, y, z]);
          s.detail(() => {
            s.sheet([
              q([[0.078, 1.5, 0.098], [0.13, 1.475, 0.115], [0.175, 1.45, 0.1], [0.215, 1.425, 0.062]]),
              q([[0.1, 1.38, 0.148], [0.145, 1.37, 0.168], [0.185, 1.355, 0.155], [0.222, 1.335, 0.115]]),
              q([[0.115, 1.2, 0.17], [0.155, 1.2, 0.192], [0.19, 1.2, 0.175], [0.212, 1.2, 0.15]]),
              q([[0.128, 1.03, 0.168], [0.155, 1.03, 0.19], [0.178, 1.04, 0.182], [0.195, 1.05, 0.165]]),
              q([[0.145, 0.88, 0.17], [0.155, 0.88, 0.182], [0.165, 0.88, 0.182], [0.175, 0.88, 0.178]]),
            ], 0.014, { k: 0.003 });
            s.tube(spline(q([[0.074, 1.5, 0.1], [0.098, 1.38, 0.153], [0.112, 1.2, 0.178], [0.128, 1.03, 0.176], [0.146, 0.86, 0.176]]), 4), 0.006, { k: 0.002 });
            s.ell([sx * 0.19, 1.405, 0.1], [0.015, 0.015, 0.009], { k: 0.002 });
            for (const y of [1.0, 0.87]) {
              const p = q([[0.17, y, 0.183]])[0];
              s.ell(p, [0.014, 0.014, 0.013], { k: 0.001 });
            }
          }, 0.009, 0.8);
        }
        s.detail(() => {
          const col = (y: number, rx: number, rz: number, a: number, z: number) => hoop([0, y, z], rx, rz, a, 360 - a, 14);
          s.sheet([col(1.55, 0.088, 0.085, 30, -0.012), col(1.568, 0.102, 0.1, 32, -0.02), col(1.538, 0.135, 0.12, 36, -0.02), col(1.5, 0.176, 0.14, 44, -0.012)], 0.024, { k: 0.008 });
        }, 0.009, 0.8);
        // kepi: flat-topped, a little narrower above, peak, cap band with strap and rosette
        s.detail(() => {
          const U = j.headUp;
          const t0 = H(0, 0.062, -0.01), t1 = H(0, 0.205, -0.002);
          s.shape((x, y, z) => {
            const p: V3 = sub([x, y, z], t0);
            const h = dot(p, U), L = len(sub(t1, t0));
            const q = sub(p, mul(U, h));
            const r = Math.hypot(q[0], q[1], q[2] / 1.12) - (0.1 - 0.012 * (h / L));
            return Math.max(r, -h - 0.01, h - L) * 0.9;
          }, lerp(t0, t1, 0.5), 0.17, { k: 0.002 });
          s.sheet([[-80, -50, -20, 0, 20, 50, 80].map((a) => H(Math.sin(a * 0.01745) * 0.094, 0.066, Math.cos(a * 0.01745) * 0.104 - 0.01)), [-80, -50, -20, 0, 20, 50, 80].map((a) => H(Math.sin(a * 0.01745) * (0.096 + 0.004 * Math.cos(a * 0.01745)), 0.05 - 0.016 * Math.cos(a * 0.01745) ** 2, Math.cos(a * 0.01745) * 0.158 - 0.01))], 0.012, { k: 0.003 });
          const band = (y: number, r: number, t: number) => s.tube(Array.from({ length: 25 }, (_, i) => H(Math.sin(i * 0.2618) * r, y, Math.cos(i * 0.2618) * r * 1.12 - 0.008)), t, { k: 0.002 });
          band(0.078, 0.1015, 0.0075);
          band(0.108, 0.099, 0.0075);
          band(0.201, 0.09, 0.006);
          s.ball(H(0, 0.172, 0.098), 0.017, { k: 0.003 });
          s.limb(H(0, 0.158, 0.1), H(0, 0.105, 0.104), 0.008, 0.008, { k: 0.002 });
        }, 0.012, 0.7);
        // sabre: knuckle bow above the fist, scabbard down inside the coat, sword knot
        s.detail(() => {
          const g = j.gripL;
          const d = norm([-0.1, 0.8, 0.45] as V3);
          const at = (u: number, v: number): V3 => add(add(g, mul(d, u)), mul(norm([-0.35, -0.45, 0.8]), v));
          s.limb(at(-0.07, 0), at(0.1, 0), 0.018, 0.021, { k: 0.003 });
          s.tube(spline([at(0.1, 0), at(0.12, 0.03), at(0.07, 0.065), at(-0.02, 0.065), at(-0.075, 0.03), at(-0.075, -0.02)], 4), 0.008, { k: 0.002, squash: [d, 0.76] });
          for (const u of [-0.07, 0.094]) s.ring(at(u, 0), 0.022, 0.004, d, { k: 0.001 });
          s.limb(at(-0.07, 0), [0.3, 0.2, -0.12], 0.024, 0.019, { k: 0.004 });
          s.tube(spline([at(-0.06, 0.03), [0.225, 0.86, 0.225], [0.22, 0.79, 0.215]], 4), 0.011, { k: 0.004 });
          for (const [y, r] of [[0.79, 0.018], [0.61, 0.016]]) {
            s.ball([0.22, y, 0.21], r + 0.006, { k: 0.004 });
            s.limb([0.22, y - 0.01, 0.21], [0.222, y - 0.1, 0.208], r, r + 0.011, { k: 0.004, folds: { n: 9, amp: 0.004 } });
          }
          s.limb([0.22, 0.7, 0.208], [0.22, 0.6, 0.208], 0.009, 0.009, { k: 0.003 });
        }, 0.0075, 0.8);
        // The baton extends behind the wrist. Its exposed end is polished by touch.
        // Front and side views on Commons: Kaiser Franz Joseph I..jpg and Wien 01 Burggarten h.jpg.
        const r = j.gripR, e = norm([-0.14, -0.81, 0.57] as V3);
        const shaft = (u: number) => add(r, mul(e, u));
        s.detail(() => {
          s.limb(shaft(-0.237), shaft(0.224), 0.013, 0.013, { k: 0.001 });
          const cap = { m: '#654332', k: 0.001 };
          s.limb(shaft(0.209), shaft(0.245), 0.014, 0.014, cap);
          s.ring(shaft(0.251), 0.0125, 0.0032, e, cap);
        }, 0.005, 0.65);
        // Two folds of leather pinched under the thumb. The empty fingers hang
        // across the baton, with the shorter thumb turned back towards the coat.
        s.detail(() => {
          const at = (x: number, y: number, z: number) => add(r, [x, y, z]);
          const leather = { k: 0.003, squash: [[0.48, 0, 1] as V3, 0.56] as [V3, number] };
          s.tube([at(0.016, 0.027, 0.006), at(0.01, 0.022, 0.034), at(-0.017, -0.007, 0.053)], [0.012, 0.028, 0.031], leather);
          // Flattened fingers overlap where the two gloves hang together.
          for (const [x, y, z] of [[-0.072, -0.081, 0.054], [-0.063, -0.095, 0.067], [-0.046, -0.099, 0.077], [-0.029, -0.081, 0.084]]) {
            const fold = spline([at(0.011, 0.034, 0.029), at(x * 0.44, -0.004, z * 0.8), at(x * 0.86, y * 0.56, z), at(x, y, z - 0.004)], 3);
            s.tube(fold, [0.009, 0.012, 0.013, 0.014, 0.014, 0.014, 0.013, 0.012, 0.011, 0.007], leather);
          }
          s.tube([at(0.012, 0.012, 0.042), at(0.021, -0.022, 0.036), at(0.015, -0.061, 0.039)], [0.015, 0.014, 0.007], leather);
          s.tube([at(-0.019, 0.001, 0.041), at(-0.044, -0.064, 0.052), at(-0.051, -0.115, 0.056)], [0.018, 0.019, 0.01], leather);
        }, 0.0045, 0.75);
      }));
    },
  },
  {
    id: 'herkules',
    name: 'Herkulesbrunnen',
    place: 'Burggarten',
    artist: 'unknown',
    year: 'c. 1770',
    about: 'Lead fountain group of Hercules wrestling the Nemean lion; the water shoots from the lion’s jaws. The figures came from the Esterházypark and were set up in the Burggarten pond in 1948.',
    x: -309.7,
    z: 182.1,
    facing: 340,
    photo: 'herkules',
    clear: 5,
    jets: [{ from: [0.21, 2.3, 0.06], v: [0, 7.4, 0.1], n: 40 }],
    build: (s) => {
      const W = 0.24;
      s.nearTris = 82000;
      s.farTris = 14000;
      // island of tumbled boulders, highest against the cone
      let q = 4711;
      const rnd = () => ((q = (q * 9301 + 49297) % 233280) / 233280);
      s.piece(() => {
        s.ell([0, W - 0.12, 0], [1.75, 0.28, 1.65], { m: '#4d443b', k: 0.05 });
        for (const [n, r0, up] of [[17, 1.6, 0.0], [15, 1.3, 0.1], [12, 1.02, 0.18]]) for (let i = 0; i < n; i++) {
          const a = ((i + rnd() * 0.5) / n) * 6.2832, r = r0 + (rnd() - 0.5) * 0.16, z = 0.17 + rnd() * 0.08;
          crag(s, [Math.cos(a) * r, W + up + 0.01 + rnd() * 0.06, Math.sin(a) * r * 0.95], [z * 1.25, z * 0.85, z], { m: ['#6b5d50', '#5f554b', '#7a6856', '#57524b'][Math.floor(rnd() * 4)], n: 2, seed: i * 7 + n, cell: 0.055, rz: rnd() * 40 - 20 });
        }
      }, 0.055);
      s.water(2.6, W + 0.01);
      const L = '#7f7f7a';
      s.tone = L;
      s.lathe([[1.02, W], [0.98, 0.3], [0.72, 0.68], [0.69, 0.72], [0, 0.72]], '#9c9282', 32);
      s.at({ pos: [0, 0.71, 0], ry: 74 }, () => s.piece(() => {
        // oval ground of the group
        s.ell([0, 0.0, 0.02], [0.5, 0.075, 0.66], { k: 0.02 });
        s.slab([0.05, 0.03, -0.3], [0.7, 0.09, 0.5], 0.04, { k: 0.03 });
        // the lion upright on its haunches
        flow(s, [[0, 0.27, -0.36], [0, 0.34, -0.1], [0, 0.66, 0.08], [0, 0.98, 0.17], [0, 1.22, 0.16]], [0.18, 0.21, 0.22, 0.21, 0.21, 0.215, 0.2, 0.17], { k: 0.08 });
        for (const x of [-1, 1] as Side[]) {
          s.ell([x * 0.19, 0.26, -0.16], [0.125, 0.18, 0.26], { k: 0.05, rx: -18 });
          s.tube([[x * 0.24, 0.3, 0.16], [x * 0.28, 0.2, -0.04], [x * 0.29, 0.11, -0.28], [x * 0.28, 0.09, -0.1], [x * 0.28, 0.09, 0.14]], [0.1, 0.085, 0.055, 0.052, 0.055], { k: 0.03 });
          paw(s, [x * 0.28, 0.085, 0.16], [x * 0.15, 0, 1], [0, 1, 0], 0.075, 0.026);
          // forelegs struck out before the chest
          s.ell([x * 0.17, 0.86, 0.2], [0.11, 0.17, 0.13], { k: 0.05 });
          const low = x < 0 ? 0 : 0.16;
          s.tube([[x * 0.17, 0.82, 0.22], [x * 0.2, 0.55 + low, 0.3], [x * 0.17, 0.42 + low, 0.46], [x * 0.16, 0.4 + low, 0.58]], [0.1, 0.075, 0.058, 0.056], { k: 0.03 });
          paw(s, [x * 0.16, 0.395 + low, 0.6], [0, -0.25, 1], [0, 1, 0.25], 0.07, 0.026);
          for (let i = 0; i < 3; i++) s.tube([[x * 0.215, 0.62 - i * 0.06, 0.08 - i * 0.04], [x * 0.235, 0.55 - i * 0.06, 0.02 - i * 0.03]], 0.014, { k: 0.02 });
        }
        flow(s, [[0, 0.22, -0.32], [0.18, 0.1, -0.5], [0.42, 0.09, -0.42], [0.5, 0.1, -0.16], [0.42, 0.11, 0.06]], [0.05, 0.045, 0.04, 0.038, 0.036, 0.035, 0.034, 0.04, 0.055, 0.03], { k: 0.02 });
        // shaggy mane over neck, chest and shoulders in rows of pointed locks
        s.ell([0, 1.02, 0.18], [0.22, 0.34, 0.2], { k: 0.06 });
        s.detail(() => {
          for (let r = 0; r < 7; r++) {
            const n = 15 - (r > 4 ? 4 : 0), y = 1.27 - r * 0.105;
            for (let i = 0; i < n; i++) {
              const a = ((i + (r % 2) * 0.5) / n - 0.5) * (r > 4 ? 3.4 : 5.4), k = 0.205 + 0.035 * Math.sin((r / 6) * 3);
              const l = 0.17 + 0.09 * Math.abs(Math.sin(i * 2.7 + r * 1.3)), g = 0.04 + 0.035 * Math.sin(i * 4.1 + r);
              const at = (t: number, w: number): V3 => [Math.sin(a + w * (1 + Math.sin(i + r))) * (k + g * Math.sin(t * 2.4)), y - t * l + 0.02 * Math.sin(i * 3.3), 0.17 + Math.cos(a + w) * (k + g * Math.sin(t * 2.4)) * 0.95];
              flow(s, [at(0, 0), at(0.35, 0.12), at(0.7, -0.08), at(1, 0.07)], [0.028, 0.042, 0.036, 0.008], { k: 0.006 }, 2);
            }
          }
        }, 0.025, 0.7);
        // head forced back, jaws open to the sky
        s.at({ pos: [0, 1.36, 0.16], scale: 1.25 }, () => lionHead(s, [0, 0, 0], [0, 0.96, 0.24], [0, 0.24, -0.96], 1.15, 0.025));
        // Hercules astride its back, leaning away with braced legs
        s.at({ pos: [0.03, 0.04, -0.38], scale: 1.1 }, () => {
          human(s, {
            girth: 1.26, muscle: 2.2, hair: 'curly', beard: 'curly', headScale: 1.05, age: 0.35,
            pelvis: [0.04, 0.83, 0.02], lean: -19, twist: 12, side: 4, head: { pitch: 26, yaw: -14 },
            footL: [0.33, 0.04, 0.28], kneeL: [0.35, 0.1, 1], footR: [-0.2, 0.16, -0.24], kneeR: [-0.35, -0.3, 1], toes: 14,
            handR: [-0.12, 1.3, 0.56], elbowR: [-1, -0.6, 0], palmR: { palm: [0.3, -0.5, -0.8], dir: [0.8, 0.35, 0.3], curl: 0.55 },
            handL: [0.12, 1.4, 0.42], elbowL: [1, -0.5, 0], palmL: { palm: [-0.4, -0.6, 0.7], dir: [-0.8, 0.3, 0.3], curl: 0.55 },
          });
        });
      }, 0.032));
    },
  },
  {
    id: 'abraham',
    name: 'Abraham-a-Sancta-Clara-Denkmal',
    place: 'Burggarten gate, Goethegasse / Hanuschgasse',
    artist: 'Hans Schwathe',
    year: '1928',
    about: 'Stone statue of the Augustinian preacher Abraham a Sancta Clara (1644–1709), court preacher in Vienna, famous for his sharp-tongued sermons. He holds a book to his chest and gestures to his listeners.',
    x: -175.8,
    z: 180.8,
    facing: 55,
    photo: 'abraham',
    clear: 3,
    build: (s) => {
      const st = '#cbc4b6';
      s.tone = st;
      s.nearTris = 56000;
      s.farTris = 6000;
      const y = s.stack([
        { w: 1.62, d: 1.55, h: 0.29 },
        { w: 1.0, d: 0.98, h: 0.98 },
        { w: 0.94, d: 0.92, h: 0.15 },
      ], 0);
      const ink = '#8a8272';
      inscribe(s, [['ABRAHAM', 0.082, 1.0], ['A', 0.055, 0.905], ['SANCTA CLARA', 0.082, 0.81, -0.84], ['1644 – 1709', 0.05, 0.66]], 0.4925, ink, { fat: 0.008 });
      s.at({ pos: [0, y, 0], scale: 1.27 }, () => figure(s, 0.0235, {
        dress: 'nude', muscle: 0, girth: 0.98, hair: 'short', beard: 'goatee', age: 0.55, headScale: 1.05,
        traits: { nose: 1.1, hook: 0.35, brow: 1.15, hollow: 0.5, long: 1.05, frown: 0.25 }, locks: { recede: 0.6 },
        head: { yaw: 14, pitch: 0 }, side: -1,
        footL: [0.13, 0.075, 0.11], footR: [-0.1, 0.07, -0.04], toes: 16, kneeL: [0.1, 0, 1],
        handR: [-0.45, 0.965, 0.2], elbowR: [-0.5, -0.3, -0.6], palmR: { palm: [0.4, 0.35, 0.8], dir: [-0.85, -0.1, 0.35], curl: 1.5, spread: 0.05 },
        handL: [0.075, 1.27, 0.2], elbowL: [0.9, -0.7, -0.15], palmL: { palm: [-0.1, -0.05, -1], dir: [-0.9, 0.35, 0.05], curl: 0.35, spread: 0.5 },
      }, (c) => {
        const { s, j, H, T, F } = c;
        // habit: long smooth folds from the belt to the ground, opening over the left foot
        const skirt = drape(s, [
          hoop([0, 1.09, 0.0], 0.142, 0.122), hoop([0, 0.98, 0.0], 0.166, 0.15), hoop([0, 0.6, 0.005], 0.2, 0.185), hoop([0, 0.28, 0.01], 0.228, 0.215), hoop([0, 0.012, 0.015], 0.252, 0.232),
        ], { closed: true, folds: 10, amp: 0.028, top: 0.25, thick: 0.034, seed: 6.4, fall: 0.8 });
        for (const [x0, x1, d] of [[-0.05, -0.09, 0.1], [0.06, 0.09, 0.12], [0.12, 0.17, 0.08]]) {
          const p = spline([[x0, -0.02, 0], [x0, -0.4, 0], [x1, -0.86, 0]] as V3[], 5).map(([x, yy]) => F(x, yy, -0.006));
          s.tube(p, p.map((_, i) => 0.01 + d * 0.13 * (i / p.length)), { k: 0.025 });
        }
        s.limb([0.04, 0.0, -0.02], [0.02, 0.5, -0.02], 0.2, 0.12, { k: 0.02 });
        // sandal under the hem
        s.slab([0.165, 0.014, 0.22], [0.1, 0.028, 0.2], 0.01, { ry: 16, k: 0.006 });
        s.tube([[0.125, 0.05, 0.235], [0.17, 0.095, 0.235], [0.215, 0.05, 0.22]], 0.013, { k: 0.006 });
        // upper body, bloused over the belt
        drape(s, [hoop(T(0, 0.5, 0), 0.17, 0.11), hoop(T(0, 0.36, 0), 0.185, 0.14), hoop(T(0, 0.2, 0.004), 0.17, 0.148), hoop(T(0, 0.13, 0), 0.146, 0.13)], { closed: true, folds: 9, amp: 0.012, top: 0.2, thick: 0.032, seed: 3 });
        s.detail(() => {
          const B = Array.from({ length: 29 }, (_, i): V3 => { const a = (i / 28) * Math.PI * 2; let r = 0.3; for (let k = 0; k < 30; k++) { const v = s.probe([Math.sin(a) * r, 1.09, Math.cos(a) * r]); if (v < 0.002) break; r -= v * 0.8; } return [Math.sin(a) * r, 1.09, Math.cos(a) * r]; });
          s.sheet([B.map((p) => add(p, [0, 0.027, 0])), B.map((p) => add(p, [0, -0.027, 0]))], 0.02, { k: 0.004 });
        }, 0.0145, 0.7);
        // wide sleeves: the right hangs open below the wrist, the left folds up round the bent arm
        const R = (t: number) => onArm(j, -1, t), L = (t: number) => onArm(j, 1, t);
        around(s, [-0.05, 0.3, 0.7, 1.0].map(R), [0.066, 0.076, 0.082, 0.086], { folds: 5, amp: 0.012, seed: 2, clear: false });
        around(s, [-0.05, 0.3, 0.7, 1.0].map(L), [0.066, 0.078, 0.09, 0.096], { folds: 5, amp: 0.012, seed: 8, clear: false });
        const wide = (P: (t: number) => V3, r0: number, r1: number, drop: number, seed: number, t1: number) => drape(s, [0.92, 1.25, 1.55, t1].map((t, i) => {
          const u = i / 3, p = P(t), d = norm(sub(P(1.9), P(1.1)));
          const X = norm(cross([0, 1, 0], d)), U = cross(d, X);
          const r = r0 + (r1 - r0) * u;
          return Array.from({ length: 14 }, (_, k): V3 => {
            const a = (k / 14) * Math.PI * 2;
            const dn = Math.max(0, -Math.cos(a));
            return add(p, add(mul(X, Math.sin(a) * r * 0.82), add(mul(U, Math.cos(a) * r), [0, -drop * u * dn * dn, 0])));
          });
        }), { closed: true, folds: 5, amp: 0.012, thick: 0.03, seed, clear: false });
        wide(R, 0.086, 0.098, 0.17, 3, 1.84);
        wide(L, 0.098, 0.098, 0.16, 5, 1.86);
        // shoulder cape, its lower edge rising toward the arm that holds the book, folds hanging in curves from the hood
        s.detail(() => {
          const e = hoop([0, 0, 0], 0.262, 0.185, 0, 360, 16).map(([x, , z]) => T(x, 0.318 + 0.05 * Math.max(0, x / 0.26) + 0.03 * Math.max(0, -z / 0.18) - 0.012 * Math.max(0, z / 0.18), z + 0.012));
          drape(s, [hoop(T(0, 0.575, -0.01), 0.09, 0.09, 0, 360, 16), hoop(T(0, 0.54, -0.005), 0.165, 0.12, 0, 360, 16), hoop(T(0, 0.455, 0.0), 0.245, 0.162, 0, 360, 16), e], { closed: true, folds: 6, amp: 0.008, thick: 0.026, seed: 5, fall: 0.6 });
          for (const [a, b, r] of [[0.0, 0.0, 0.015], [-0.03, 0.05, 0.012]]) {
            const p = spline([[-0.17, 0.5 - b, 0], [-0.08, 0.44 - b, 0], [a, 0.42 - b, 0], [0.1, 0.45 - b, 0], [0.18, 0.51 - b, 0]] as V3[], 4).map(([x, yy]) => F(x, yy, -0.004));
            s.tube(p, p.map((_, i) => r * (0.4 + 0.6 * Math.sin((i / (p.length - 1)) * Math.PI))), { k: 0.022 });
          }
        }, 0.0175, 0.8);
        // hood thrown back: its double edge lies round the throat and stands up in a point beside the neck
        s.detail(() => {
          const N = 20;
          const edge = (r: number, y: number, up: number, tip: number, z = 0): V3[] => Array.from({ length: N + 1 }, (_, i) => {
            const a = (i / N) * 360, q = a * Math.PI / 180;
            const t = Math.max(0, 1 - Math.abs(a - 78) / 48);
            return T(Math.sin(q) * (r + t * 0.018), y + up * (0.5 - 0.5 * Math.cos(q)) + tip * t, Math.cos(q) * r + z + 0.022);
          });
          s.sheet([edge(0.138, 0.515, 0.02, 0.03), edge(0.12, 0.555, 0.04, 0.05), edge(0.1, 0.568, 0.055, 0.07), edge(0.086, 0.545, 0.05, 0.05), edge(0.078, 0.51, 0.04, 0.0)], 0.017, { k: 0.006 });
          s.tube(edge(0.118, 0.53, 0.035, 0.03, 0.012), 0.0095, { k: 0.008 });
          s.sheet([[T(-0.13, 0.56, -0.08), T(0, 0.59, -0.135), T(0.13, 0.56, -0.08)], [T(-0.115, 0.42, -0.16), T(0, 0.43, -0.2), T(0.115, 0.42, -0.16)], [T(-0.02, 0.24, -0.18), T(0, 0.22, -0.2), T(0.02, 0.24, -0.18)]], 0.03, { k: 0.02 });
        }, 0.0135, 0.8);
        // belt with buckle, its long end curving down the front
        s.detail(() => {
          const q = (x: number, yy: number, d = 0.012) => F(x, yy - j.pelvis[1], d);
          s.slab(q(-0.07, 1.085, 0.008), [0.075, 0.058, 0.02], 0.012, { k: 0.003, rz: -8 });
          s.slab(q(-0.07, 1.085, 0.02), [0.045, 0.03, 0.03], 0.006, { k: 0.003, rz: -8, cut: true });
          ribbon(s, [q(-0.075, 1.09, 0.016), q(-0.05, 1.075, 0.022), q(-0.03, 1.045, 0.014)], 0.02, [0, 0, 1], 0.016);
          ribbon(s, [q(-0.02, 1.09), q(0.0, 0.98), q(0.006, 0.8), q(0.006, 0.62), q(-0.012, 0.52), q(-0.03, 0.47)], 0.016, [0, 0, 1], 0.017);
          // rosary: two strands with a medal and a double loop to his left hip
          for (const x of [0.02, 0.046]) beads(s, [q(x, 1.06, 0.018), q(x + 0.002, 0.95, 0.022), q(x + 0.004 - (x - 0.02) * 0.5, 0.8, 0.02)], 0.0105);
          beads(s, [q(0.055, 1.06, 0.018), q(0.075, 0.94, 0.02), q(0.12, 0.885, 0.018), q(0.17, 0.91, 0.012)], 0.0105);
          beads(s, [q(0.05, 0.98, 0.018), q(0.07, 0.87, 0.02), q(0.12, 0.815, 0.018), q(0.17, 0.85, 0.012)], 0.0105);
          s.limb(q(0.028, 0.79, 0.014), q(0.028, 0.745, 0.014), 0.009, 0.009, { k: 0.003 });
          s.ell(q(0.028, 0.72, 0.014), [0.021, 0.036, 0.012], { k: 0.004 });
        }, 0.0125, 0.7);
        // book held against the breast behind the fingers
        s.detail(() => {
          s.slab(add(j.handL, [0.03, 0.06, -0.03]), [0.15, 0.2, 0.05], 0.006, { rz: 22, rx: -8, ry: 12, k: 0.004 });
          s.slab(add(j.handL, [0.03, 0.06, -0.03]), [0.156, 0.19, 0.034], 0.004, { rz: 22, rx: -8, ry: 12, k: 0.002, cut: false });
        }, 0.016, 0.7);
        // hair brushed up from the brow and out over the ears in thick wavy strands
        s.detail(() => {
          const lock = (p: V3[], r: number) => { const q = spline(p, 4); s.tube(q, q.map((_, i) => r * (0.6 + 0.45 * Math.sin((0.15 + 0.8 * (i / (q.length - 1))) * Math.PI))), { k: 0.004 }); };
          s.ell(H(0, 0.09, -0.02), [0.082, 0.062, 0.085], { k: 0.012 });
          for (let i = 0; i < 13; i++) {
            const u = (i - 6) / 6, f = u * u, w = 0.012 * Math.sin(i * 2.3), h = 0.013 * Math.sin(i * 1.7), d = 0.03 * (1 - f);
            lock([H(u * 0.071, 0.088 - f * 0.024, 0.084 - f * 0.03), H(u * 0.082 + w, 0.13 - f * 0.026 + h, 0.088 - f * 0.035), H(u * 0.093 + d - w, 0.155 - f * 0.045 + h, 0.045 - f * 0.01), H(u * 0.095 + d * 1.6 + w, 0.146 - f * 0.05 - h, -0.02), H(u * 0.09 + d - w, 0.115 - f * 0.05, -0.085), H(u * 0.075, 0.05, -0.11)], 0.0145 + 0.006 * Math.abs(Math.sin(i * 2.9)));
          }
          for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) {
            const d = i * 0.021, e = 0.006 * Math.sin(i * 2.1 + sx);
            lock([H(sx * 0.072, 0.082 - d, 0.056 - i * 0.008), H(sx * (0.094 + e), 0.09 - d, 0.05 - i * 0.008), H(sx * (0.11 - i * 0.003), 0.066 - d * 0.95, 0.018 - i * 0.006), H(sx * (0.106 - i * 0.004 - e), 0.044 - d * 0.85, -0.03), H(sx * 0.084, 0.02 - d * 0.7, -0.078)], 0.0175);
          }
        }, 0.0125, 0.7);
      }));
    },
  },
  {
    id: 'franz-ii',
    name: 'Kaiser-Franz-I.-Denkmal',
    place: 'In der Burg',
    artist: 'Pompeo Marchesi',
    year: '1846',
    about: 'Emperor Francis II/I in a toga, his arm stretched out over the courtyard. Seated virtues (Peace, Faith, Strength, Justice) guard the corners; the inscription quotes his will: “Amorem meum populis meis”.',
    x: -366.9,
    z: -161.9,
    facing: 136,
    photo: 'franz-ii',
    clear: 9,
    build: (s) => {
      const gr = '#8d8b86';
      const grD = '#7b7772';
      const cu = '#556b62';
      const dk = '#3a4643';
      s.tone = gr;
      s.nearTris = 150000;
      s.farTris = 22000;
      const quarter = (fn: (r: number) => void) => { for (const r of [0, 90, 180, 270]) s.at({ ry: r }, () => fn(r)); };
      const corner = (fn: (x: number, z: number) => void) => { for (const x of [-1, 1]) for (const z of [-1, 1]) fn(x, z); };
      // dark granite base with projecting corners, meander band between its mouldings
      s.stack([{ w: 9.3, h: 0.88, m: grD }], 0);
      corner((x, z) => s.stack([{ w: 3.35, h: 0.88, m: grD }], 0, x * 3.12, z * 3.12));
      const mid = [{ w: 9.0, h: 0.12 }, { w: 8.72, h: 0.52, m: dk }, { w: 9.0, h: 0.1 }];
      s.stack(mid, 0.88);
      corner((x, z) => s.stack([{ w: 3.2, h: 0.12 }, { w: 3.0, h: 0.52, m: dk }, { w: 3.2, h: 0.1 }], 0.88, x * 3.1, z * 3.1));
      const key = (x: number, z: number, w: number) => {
        const P: O2 = [[0.03, 0.12], [0.03, 0.9], [0.44, 0.9], [0.44, 0.36], [0.2, 0.36], [0.2, 0.62]];
        for (const f of [0, 1]) for (let i = 0; i + 1 < P.length; i++) {
          const q = (p: [number, number]): [number, number] => (f ? [x - w / 2 + (1 - p[0]) * w, 1.04 + (1 - p[1]) * 0.44] : [x - w / 2 + p[0] * w, 1.04 + p[1] * 0.44]);
          lath(s, q(P[i]), q(P[i + 1]), 0.05, z, z + 0.025, gr);
        }
      };
      const stud = (x: number, z: number) => s.at({ pos: [x, 1.26, z], rx: 90 }, () => s.frustum([[-0.18, -0.18], [0.18, -0.18], [0.18, 0.18], [-0.18, 0.18]], [[-0.03, -0.03], [0.03, -0.03], [0.03, 0.03], [-0.03, 0.03]], 0, 0.07, gr));
      quarter(() => {
        for (const x of [-1, 1]) { for (const q of [-1.22, 0, 1.22]) stud(x * 3.1 + q, 4.6); for (const q of [-0.61, 0.61]) key(x * 3.1 + q, 4.6, 0.74); }
        for (const q of [-0.62, 0.62]) stud(q, 4.36);
        for (const q of [-1.16, 0, 1.16]) key(q, 4.36, 0.76);
      });
      // socle with the inscription, corner pedestals of the virtues
      const y1 = 1.62;
      s.stack([{ w: 7.3, h: 0.14 }, { w: 7.1, w2: 6.95, h: 0.1 }, { w: 6.9, h: 0.72 }, { w: 7.05, h: 0.1 }, { w: 6.2, h: 0.13 }, { w: 5.7, h: 0.13 }], y1);
      corner((x, z) => s.stack([{ w: 2.2, h: 0.14 }, { w: 2.1, w2: 1.8, h: 0.14 }, { w: 1.74, h: 0.78 }, { w: 1.8, w2: 2.0, h: 0.1 }, { w: 2.04, h: 0.1 }, { w: 1.86, h: 0.07 }, { w: 1.72, d: 1.72, h: 0.06, m: cu }], y1, x * 3.12, z * 3.12));
      letter(s, 'AMOREM · MEVM · POPVLIS · MEIS', [0, y1 + 0.66, 3.45], 0.25, 4.35, '#33332f', { depth: 0.03, fat: 0.02 });
      letter(s, '· TESTAM · CAP · XIIII', [1.35, y1 + 0.42, 3.45], 0.085, undefined, '#33332f', { depth: 0.02, fat: 0.02 });
      s.at({ ry: 180 }, () => inscribe(s, [['IMP . FRANCISCO . I . PIO . IVSTO . FORTI . PACIFICO', 0.13, y1 + 0.78, -4.2], ['PATRI . PATRIAE . AVGVSTO . PARENTI', 0.13, y1 + 0.58], ['FERDINANDVS . I . AVSTRIAE . IMP . MDCCCXXXXVI', 0.13, y1 + 0.38, -4.2]], 3.45, '#33332f', { depth: 0.02, fat: 0.018 }));
      // octagonal pedestal
      const yS = y1 + 1.32;
      const O = (r: number) => Array.from({ length: 8 }, (_, i): [number, number] => [(Math.sin(((i + 0.5) / 8) * 6.2832) * r) / Math.cos(Math.PI / 8), (Math.cos(((i + 0.5) / 8) * 6.2832) * r) / Math.cos(Math.PI / 8)]);
      const oc = (r0: number, r1: number, h0: number, h1: number, m = gr) => s.frustum(O(r0), O(r1), yS + h0, yS + h1, m);
      for (const [r0, r1, a, b] of [[2.3, 2.3, 0, 0.12], [1.72, 1.64, 0.12, 0.72], [1.74, 1.74, 0.72, 0.8], [1.72, 1.52, 0.8, 1.02], [1.54, 1.54, 1.02, 1.1], [1.37, 1.37, 1.1, 3.42], [1.46, 1.46, 3.42, 3.5]]) oc(r0, r1, a, b);
      oc(1.38, 1.38, 3.5, 3.9, dk);
      for (const [r0, r1, a, b] of [[1.46, 1.5, 3.9, 3.97], [1.5, 1.78, 3.97, 4.17], [1.82, 1.82, 4.17, 4.32], [1.86, 1.88, 4.32, 4.4], [1.12, 1.12, 4.4, 4.62], [0.92, 0.84, 4.62, 4.98]]) oc(r0, r1, a, b);
      s.tone = cu;
      const side = (fn: (i: number) => void) => { for (let i = 0; i < 8; i++) s.at({ ry: i * 45 }, () => fn(i)); };
      side((i) => {
        // sunk bronze field between granite strips
        s.block([0, yS + 2.26, 1.375], [0.86, 2.16, 0.02], dk);
        for (const x of [-1, 1]) s.block([x * 0.49, yS + 2.26, 1.39], [0.13, 2.32, 0.07], gr);
        for (const y of [1.14, 3.38]) s.block([0, yS + y, 1.39], [1.1, 0.09, 0.07], gr);
        // leaf frieze bound with crossed ribbons, cresting of palmettes and scrolls
        for (const x of [-0.42, 0, 0.42]) for (const q of [-1, 1]) lath(s, [x - 0.09, yS + 3.7 - q * 0.17], [x + 0.09, yS + 3.7 + q * 0.17], 0.045, 1.38, 1.445, cu);
        for (let k = 0; k < 3; k++) s.at({ pos: [-0.5 + k * 0.5, yS + 4.4, 1.8] }, () => palmette(s, 0.22, 0.3 + (k === 1 ? 0.07 : 0), 5, 0, 0.05, cu));
        s.at({ pos: [0, yS + 4.4, 1.79] }, () => {
          scrolls(s, [[-0.25, 0.12, 0.09, -90, 1], [0.25, 0.12, 0.09, 270, -1], [-0.63, 0.11, 0.08, -90, 1], [0.63, 0.11, 0.08, 270, -1]], 0.036, 0, 0.05);
          s.block([0, 0.02, 0.025], [1.5, 0.05, 0.05], cu);
        });
      });
      for (let i = 0; i < 8; i++) s.at({ ry: i * 45 + 22.5 }, () => s.at({ pos: [0, yS + 4.4, 1.93] }, () => palmette(s, 0.34, 0.52, 7, 0, 0.07, cu)));
      // laurel festoons with ribbons, scrolls and rosettes round the foot; leaves of the frieze
      const R = 1.86;
      side(() => {
        for (const x of [-1, 1] as Side[]) {
          scrolls(s, [[x * 0.27, yS + 0.52, 0.17, x > 0 ? 150 : 30, x > 0 ? -1 : 1], [x * 0.57, yS + 0.5, 0.13, x > 0 ? 20 : 160, x], [x * 0.17, yS + 0.16, 0.1, x > 0 ? 180 : 0, x]], 0.06, 1.62, 1.8);
          for (const [px, py, rz] of [[0.42, 0.56, -20], [0.7, 0.5, -55], [0.36, 0.3, -120]]) s.at({ pos: [x * px, yS + py, 1.68], rz: x * rz }, () => palmette(s, 0.16, 0.2, 5, 0, 0.09, cu));
        }
      });
      for (const h of [0, 1]) s.piece(() => {
        s.tone = cu;
        for (let i = h * 4; i < h * 4 + 4; i++) s.at({ ry: i * 45 }, () => {
          const sag = spline([[-0.84, yS + 0.42, R - 0.06], [-0.42, yS + 0.24, R + 0.12], [0, yS + 0.34, R + 0.1], [0.42, yS + 0.24, R + 0.12], [0.84, yS + 0.42, R - 0.06]], 7);
          s.tube(sag, sag.map((_, k) => 0.075 + 0.03 * Math.abs(Math.sin((k / (sag.length - 1)) * 6.2832))), { k: 0.02 });
          sag.forEach((p, k) => { for (const a of [-1.1, -0.2, 0.7, 1.6]) s.ell(add(p, [((k + a * 3) % 2) * 0.02, Math.sin(a) * 0.09, Math.cos(a) * 0.09]), [0.075, 0.034, 0.034], { k: 0.006, rz: (a > 0.2 ? 30 : -30) * (k > sag.length / 2 ? -1 : 1) }); });
          s.drum([0, yS + 0.52, R - 0.16], [0, yS + 0.52, R + 0.06], 0.1, { k: 0.02 });
          s.ball([0, yS + 0.52, R + 0.07], 0.045, { k: 0.01 });
        });
      }, 0.05);
      s.piece(() => {
        s.tone = cu;
        for (let i = 0; i < 8; i++) s.at({ ry: i * 45 }, () => { for (let k = 0; k < 14; k++) for (let q = 0; q < 4; q++) s.ell([-0.54 + k * 0.083 + (q % 2) * 0.04, yS + 3.57 + q * 0.088, 1.41], [0.06, 0.036, 0.055], { k: 0.006, rz: (q + k) % 2 ? 35 : -35 }); });
      }, 0.062);
      // reliefs: one standing figure to each side
      const rel: Array<{ o: HumanOpt; war?: boolean; x?: (c: Fig) => void }> = [
        { o: { female: true, hair: 'curly', head: { yaw: -30 }, handR: [0.08, 1.12, 0.24], handL: [0.3, 0.86, 0.1] }, x: ({ s }) => s.ball([-0.27, 0.17, -0.02], 0.13, { k: 0.01 }) },
        { o: { hair: 'curly', head: { yaw: -25 }, handR: [-0.24, 0.82, 0.1], handL: [0.24, 0.84, 0.1] }, war: true },
        { o: { female: true, hair: 'bun', head: { yaw: 40 }, handR: [-0.06, 1.0, 0.24], handL: [0.3, 1.24, 0.12] }, x: ({ s }) => { s.ell([0, 0.96, 0.17], [0.13, 0.08, 0.09], { k: 0.01 }); for (let k = 0; k < 9; k++) s.ball([0.3 + 0.07 * Math.sin(k * 2.4), 1.32 + k * 0.035, 0.05], 0.045, { k: 0.015 }); } },
        { o: { hair: 'curly', beard: 'full', head: { yaw: 20 }, handR: [-0.27, 1.0, 0.14], handL: [0.1, 1.0, 0.24] } },
        { o: { female: true, hair: 'bun', head: { yaw: -20 }, handR: [-0.28, 1.3, 0.1], handL: [0.1, 1.05, 0.24] } },
        { o: { hair: 'curly', head: { yaw: 25 }, handR: [-0.06, 1.05, 0.24], handL: [0.28, 0.85, 0.08] } },
        { o: { female: true, hair: 'curly', head: { yaw: 25 }, handR: [-0.28, 0.85, 0.1], handL: [0.06, 1.15, 0.24] } },
        { o: { hat: 'helmet', head: { yaw: 40 }, handR: [-0.29, 0.8, 0.08], handL: [0.3, 1.2, 0.08] }, war: true, x: ({ s }) => { s.limb([0.27, 0.05, 0.02], [0.27, 1.72, 0.02], 0.018, 0.018, { k: 0.004 }); s.sheet([[[0.12, 1.66, -0.01], [0.32, 1.66, -0.01]], [[0.14, 1.2, 0.0], [0.33, 1.24, -0.02]]], 0.03, { k: 0.008 }); s.slab([0.18, 0.2, -0.01], [0.26, 0.4, 0.08], 0.02, { k: 0.01 }); } },
      ];
      side((i) => {
        const { o, war, x } = rel[i];
        s.at({ pos: [0, yS + 1.2, 1.36], scale: 1.09 }, () => figure(s, 0.058, {
          tone: '#50625c', girth: 1.04, headScale: 1.08, elbowR: [-1, -0.3, -0.2], elbowL: [1, -0.3, -0.2],
          footR: [-0.09, 0.07, 0.03], footL: [0.13, 0.07, 0.06], side: i % 2 ? 4 : -4, toes: 25, ...o,
        }, (c) => {
          const { s, j } = c;
          s.slab([0, 0.015, 0.02], [0.74, 0.03, 0.2], 0.005, { k: 0.005 });
          const cl = (g: V3[][], q: DrapeOpt) => cloth(s, 0.04, g, { thick: 0.03, clear: false, ...q });
          const low = war ? 0.62 : 0.05;
          cl([
            [add(j.shoulderR, [-0.02, 0.06, 0.02]), [0, 1.42, 0.12], add(j.shoulderL, [0.02, 0.06, 0.02])],
            [[-0.19, 1.05, 0.05], [0, 1.03, 0.14], [0.19, 1.05, 0.05]],
            [[-0.21, 0.85, 0.05], [0, 0.85, 0.16], [0.21, 0.85, 0.05]],
            [[-0.24, low, 0.03], [-0.02, low, 0.17], [0.25, low, 0.05]],
          ], { folds: 9, amp: 0.045, top: 0.4, seed: i + 2, hem: 0.02 });
          cl([
            [add(j.shoulderL, [0.02, 0.09, 0.04]), add(j.shoulderL, [0.07, 0.06, 0.02])],
            [[-0.04, 1.12, 0.155], [0.2, 1.2, 0.1]],
            [[-0.21, 0.88, 0.09], [0.08, 0.93, 0.18], [0.21, 1.0, 0.09]],
            [[-0.25, war ? 0.7 : 0.3, 0.1], [0.06, war ? 0.72 : 0.45, 0.21], [0.25, war ? 0.55 : 0.62, 0.12]],
          ], { folds: 7, amp: 0.055, top: 0.6, seed: i + 5, drift: 1.8, hem: 0.03 });
          x?.(c);
        }));
      });
      // Faith and Peace in front, Justice and Strength behind
      const yV = y1 + 1.39;
      const seat = (x: number, z: number, ry: number, o: HumanOpt, veil: boolean, extra: Parameters<typeof virtue>[4]) => s.at({ pos: [x * 3.12, yV, z * 3.12], ry, scale: 1.88 }, () => virtue(s, cu, o, veil, extra));
      seat(-1, 1, 8, {
        hair: 'long', head: { pitch: -12, yaw: -6 }, handR: [0.06, 1.0, 0.18], elbowR: [-1, -0.5, 0], palmR: { palm: [0, 0, -1], dir: [1, 0.35, 0], curl: 0.35 },
        handL: [-0.05, 0.93, 0.21], elbowL: [1, -0.5, 0], palmL: { palm: [0, 0, -1], dir: [-1, 0.15, 0], curl: 0.35 },
      }, true, ({ s, H }) => {
        s.limb([0.1, 0.9, 0.2], [0.17, 1.22, 0.26], 0.018, 0.018, { k: 0.004 });
        s.limb([0.08, 1.15, 0.25], [0.23, 1.11, 0.25], 0.018, 0.018, { k: 0.004 });
        for (let k = 0; k < 4; k++) { const a = k * 0.785; s.detail(() => s.limb(H(-Math.cos(a) * 0.03, 0.2 - Math.sin(a) * 0.03, 0.06), H(Math.cos(a) * 0.03, 0.2 + Math.sin(a) * 0.03, 0.06), 0.011, 0.011, { k: 0.003 }), 0.026); }
        s.limb(H(0, 0.1, 0.06), H(0, 0.19, 0.06), 0.014, 0.012, { k: 0.003 });
      });
      seat(1, 1, -4, {
        hair: 'wavy', head: { yaw: 8, pitch: -4 }, handR: [-0.38, 0.9, 0.2], elbowR: [-1, -0.2, -0.5], palmR: { palm: [0.3, -1, 0], dir: [-0.2, -0.1, 1], curl: 0.45 },
        handL: [0.42, 0.82, 0.4], elbowL: [1, -0.4, -0.5], palmL: { palm: [0, 1, 0.1], dir: [0.6, -0.1, 1], curl: 0.3 },
      }, false, ({ s, j, H }) => {
        // diadem, wound sword, olive branch, fruits
        const d = Array.from({ length: 13 }, (_, i): V3 => { const a = -1.7 + (i / 12) * 3.4; return H(Math.sin(a) * 0.1, 0.1 + Math.cos(a) * 0.035, Math.cos(a) * 0.1 - 0.02); });
        s.tube(d, 0.016, { k: 0.004 });
        const g = add(j.handR, [-0.01, -0.03, 0.05]);
        s.limb(add(g, [0.02, -0.76, 0.02]), add(g, [0, 0.02, 0]), 0.03, 0.036, { k: 0.004, folds: { n: 3, amp: 0.006 } });
        s.limb(add(g, [-0.1, 0.02, 0.01]), add(g, [0.1, 0.02, -0.01]), 0.016, 0.016, { k: 0.004 });
        s.limb(add(g, [0, 0.02, 0]), add(g, [0, 0.17, 0]), 0.018, 0.014, { k: 0.004 });
        s.ball(add(g, [0, 0.19, 0]), 0.026, { k: 0.004 });
        const b = spline([add(j.handL, [-0.02, 0.03, 0.06]), add(j.handL, [0.12, 0.05, 0.16]), add(j.handL, [0.28, 0.0, 0.24])], 6);
        s.detail(() => {
          s.tube(b, 0.013, { k: 0.003 });
          b.forEach((p, i) => { for (const q of [-1, 1]) s.ell(add(p, [0.02, q * 0.018, -q * 0.035]), [0.046, 0.013, 0.02], { k: 0.003, ry: -30 + q * 40, rz: q * 20 + i * 3 }); });
        }, 0.026);
        for (let i = 0; i < 9; i++) s.ball([-0.36 + 0.05 * Math.sin(i * 2.4), 0.05 + 0.02 * (i % 4), 0.24 + 0.05 * Math.cos(i * 2.4)], 0.036, { k: 0.008 });
      });
      seat(-1, -1, 176, {
        hair: 'wavy', head: { yaw: 0, pitch: 4 }, handR: [-0.32, 0.72, 0.2], elbowR: [-1, 0, -0.5], palmR: { palm: [0, -1, 0], dir: [0, -0.2, 1], curl: 0.4 },
        handL: [0.27, 0.99, 0.26], elbowL: [1, -0.5, -0.2], palmL: { palm: [0, -1, -0.2], dir: [-0.5, -0.3, 1], curl: 0.8 },
      }, false, ({ s, j, H }) => {
        // tall diadem, scales, tablet cylinder
        const d = [0.075, 0.13].map((y) => Array.from({ length: 13 }, (_, i): V3 => { const a = -1.75 + (i / 12) * 3.5; return H(Math.sin(a) * 0.105, y + Math.cos(a) * 0.02, Math.cos(a) * 0.1 - 0.02 + (y - 0.075) * 0.2); }));
        s.sheet(d, 0.022, { k: 0.006 });
        const g = add(j.handL, [-0.03, -0.05, 0.07]);
        s.limb(add(g, [-0.13, -0.05, 0]), add(g, [0.13, -0.05, 0]), 0.011, 0.011, { k: 0.003 });
        for (const x of [-0.12, 0.12]) { s.drum(add(g, [x, -0.29, 0]), add(g, [x, -0.265, 0]), 0.06, { k: 0.01 }); for (const q of [-0.045, 0.045]) s.limb(add(g, [x + q, -0.27, 0]), add(g, [x, -0.05, 0]), 0.006, 0.006, { k: 0.002 }); }
        s.drum([0.3, 0.6, 0.2], [0.3, 0.84, 0.2], 0.1, { k: 0.01 });
      });
      seat(1, -1, 184, {
        hair: 'bun', head: { yaw: -10, pitch: 0 }, handR: [-0.35, 0.68, 0.2], elbowR: [-1, -0.1, -0.6], palmR: { palm: [0.5, -1, 0], dir: [0, -0.5, 1], curl: 0.8 },
        handL: [0.24, 0.72, 0.26], elbowL: [1, 0, -0.4], palmL: { palm: [0, -1, 0], dir: [-0.4, -0.1, 1], curl: 0.3 },
      }, false, (c) => {
        // oak wreath, knotted club, shield behind the arm
        for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832; c.s.ell(c.H(Math.sin(a) * 0.1, 0.085, Math.cos(a) * 0.11 - 0.015), [0.026, 0.026, 0.014], { k: 0.004, ry: (a * 180) / Math.PI, rz: i % 2 ? 30 : -30 }); }
        const g = add(c.j.handR, [0, -0.02, 0.05]);
        const p: V3[] = [add(g, [0.02, 0.1, -0.12]), g, add(g, [-0.03, -0.3, 0.2]), add(g, [-0.05, -0.58, 0.36])];
        c.s.tube(p, [0.022, 0.026, 0.042, 0.055], { k: 0.006, bump: { size: 0.09, amp: 0.008 } });
        c.s.at({ pos: [0.36, 0.72, -0.14], rz: -8 }, () => c.s.ell([0, 0, 0], [0.05, 0.36, 0.3], { k: 0.01 }));
      });
      // the emperor: tunic and toga, sceptre in the bend of his left arm
      const yT = yS + 4.98;
      s.lathe([[0.9, yT], [0.88, yT + 0.06], [0.78, yT + 0.13], [0, yT + 0.13]], cu, 28);
      s.at({ pos: [0, yT + 0.12, 0], scale: 2.3 }, () => figure(s, 0.05, {
        tone: cu, hair: 'short', age: 0.6, girth: 1.02, headScale: 1.08, head: { yaw: -6, pitch: 8 }, traits: { brow: 1.1 },
        footL: [0.13, 0.07, 0.0], footR: [-0.13, 0.07, 0.12], toes: 18, side: -4,
        handR: [-0.52, 1.36, 0.3], elbowR: [-0.7, -0.8, -0.1], palmR: { palm: [0.1, 0.9, 0.3], dir: [-0.9, 0.1, 0.45], curl: 0.2, spread: 0.6 },
        handL: [0.3, 1.0, 0.18], elbowL: [1, -0.3, -0.5], holdL: [0.15, 1, 0.02], gripRadius: 0.018,
      }, (c) => {
        const { s, j, H, F } = c;
        const m = cu;
        const cl = (g: V3[][], q: DrapeOpt) => cloth(s, 0.04, g, { m, thick: 0.03, ...q });
        // tunic with its neck folds
        cl([hoop([0, 1.45, 0], 0.13, 0.1, 0, 330, 12), hoop([0, 1.2, 0], 0.2, 0.14, 0, 330, 12), hoop([0, 0.95, 0], 0.2, 0.155, 0, 330, 12), hoop([0, 0.55, 0.02], 0.23, 0.19, 0, 330, 12), hoop([0, 0.1, 0.03], 0.26, 0.22, 0, 330, 12)], { closed: true, folds: 13, amp: 0.034, top: 0.3, seed: 4, hem: 0.02 });
        for (const [x, y] of [[0.05, 0.5], [0.075, 0.46], [0.1, 0.42]]) crease(c, [[-x, y + 0.05], [0, y], [x, y + 0.05]], 0.013);
        // wide sleeve of the outstretched arm
        around(s, [-0.1, 0.35, 0.8, 1.2, 1.5].map((q) => onArm(j, -1, q)), [0.07, 0.085, 0.105, 0.115, 0.12], { m, folds: 8, amp: 0.032, top: 0.3, seed: 7, clear: false });
        cl([
          [onArm(j, -1, 0.5), onArm(j, -1, 1.0), onArm(j, -1, 1.45)].map((p) => add(p, [0, -0.07, 0])),
          [add(onArm(j, -1, 0.4), [0.03, -0.16, 0]), add(onArm(j, -1, 0.95), [0.01, -0.2, 0]), add(onArm(j, -1, 1.4), [0, -0.17, 0])],
        ], { folds: 4, amp: 0.03, top: 0.5, seed: 3, clear: false });
        // toga: skirt from the right hip across to the left arm, hem running up to the left
        cl([
          [[-0.2, 1.06, -0.12], [-0.24, 0.98, 0.04], [-0.1, 0.94, 0.19], [0.1, 1.06, 0.22], [0.27, 1.12, 0.12], [0.3, 1.1, -0.06]],
          [[-0.24, 0.66, -0.14], [-0.29, 0.6, 0.05], [-0.13, 0.57, 0.27], [0.09, 0.66, 0.25], [0.29, 0.74, 0.14], [0.31, 0.7, -0.08]],
          [[-0.26, 0.17, -0.16], [-0.3, 0.16, 0.05], [-0.15, 0.14, 0.3], [0.07, 0.24, 0.26], [0.27, 0.34, 0.15], [0.3, 0.26, -0.1]],
        ], { folds: 12, amp: 0.045, top: 0.5, seed: 12, drift: 2.2, hem: 0.02 });
        // sinus: deep loops from the left shoulder under the right arm and back
        cl([
          [add(j.shoulderL, [-0.05, 0.09, 0.05]), add(j.shoulderL, [0.04, 0.09, 0.02]), add(j.shoulderL, [0.1, 0.05, -0.03])],
          [F(-0.02, 0.33, 0.03), F(0.09, 0.32, 0.04), add(j.shoulderL, [0.1, -0.12, 0.1])],
          [[-0.21, 1.06, 0.12], [-0.02, 1.0, 0.24], [0.24, 1.12, 0.17]],
          [[-0.27, 0.92, 0.1], [-0.07, 0.8, 0.28], [0.27, 0.98, 0.17]],
          [[-0.29, 0.82, 0.08], [-0.1, 0.64, 0.29], [0.28, 0.9, 0.17]],
        ], { folds: 8, amp: 0.042, top: 0.6, seed: 5, drift: 1.2 });
        const u = spline([add(j.shoulderL, [-0.03, 0.1, 0.05]), F(0.03, 0.36, 0.04), F(-0.09, 0.27, 0.035), [-0.23, 1.05, 0.08], [-0.26, 1.0, -0.06]], 6);
        s.tube(u, u.map((_, i) => 0.032 + 0.012 * Math.sin(i * 0.5)), { m, k: 0.014, folds: { n: 5, amp: 0.01, twist: 3 } });
        const v = spline([add(j.shoulderL, [0.02, 0.09, 0.06]), F(0.07, 0.3, 0.05), [0.0, 1.0, 0.26], [-0.18, 0.88, 0.2]], 6);
        s.tube(v, v.map((_, i) => 0.026 + 0.01 * Math.sin(i * 0.6)), { m, k: 0.016, folds: { n: 4, amp: 0.009, twist: 2 } });
        // the end over the left forearm to below the knee, and down the back
        cl([
          [add(j.shoulderL, [0.02, 0.09, 0.04]), add(j.shoulderL, [0.1, 0.06, 0.0]), add(j.shoulderL, [0.09, 0.05, -0.1])],
          [[0.24, 1.12, 0.2], [0.38, 1.12, 0.08], [0.33, 1.14, -0.12]],
          [[0.26, 0.8, 0.22], [0.41, 0.78, 0.08], [0.35, 0.8, -0.14]],
          [[0.26, 0.4, 0.2], [0.4, 0.3, 0.07], [0.35, 0.36, -0.15]],
        ], { folds: 7, amp: 0.045, top: 0.5, seed: 9, hem: 0.05 });
        cl([
          [add(j.shoulderR, [-0.04, 0.06, -0.04]), add(j.neck, [0, 0.02, -0.13]), add(j.shoulderL, [0.04, 0.09, -0.04])],
          [[-0.25, 1.05, -0.14], [0, 1.05, -0.23], [0.3, 1.08, -0.14]],
          [[-0.28, 0.6, -0.16], [0, 0.6, -0.29], [0.35, 0.62, -0.16]],
          [[-0.28, 0.12, -0.16], [0, 0.1, -0.31], [0.34, 0.14, -0.16]],
        ], { folds: 11, amp: 0.045, top: 0.4, seed: 14, drift: 1.4, hem: 0.03 });
        const g = j.gripL;
        along(s, add(g, [-0.03, -0.2, 0]), add(g, [0.07, 0.5, 0.02]), (L) => s.lathe([[0, 0], [0.016, 0], [0.016, L], [0.028, L + 0.02], [0.016, L + 0.035], [0.036, L + 0.075], [0.026, L + 0.12], [0.01, L + 0.13], [0.018, L + 0.15], [0, L + 0.17]], m, 10));
        for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.2832; s.ell(H(Math.sin(a) * 0.095, 0.082 + (i % 2) * 0.014, Math.cos(a) * 0.11 - 0.015), [0.03, 0.013, 0.01], { m, k: 0.003, ry: (a * 180) / Math.PI, rz: a > 3.14 ? 35 : -35 }); }
      }));
    },
  },
  {
    id: 'quadriga',
    name: 'Minerva-Quadriga',
    place: 'Prunksaal of the National Library, Josefsplatz',
    artist: 'Lorenzo Mattielli',
    year: '1726',
    about: 'Minerva, goddess of wisdom, drives a four-horse chariot over Envy and Ignorance on the attic of Fischer von Erlach’s court library. The horses wear purple and gold caparisons.',
    x: -235.31,
    z: -17.52,
    y: 28.6,
    facing: 53,
    scale: 1,
    photo: 'quadriga',
    clear: 0,
    build: (s) => {
      const band = '#4d2b45';
      s.tone = 'marble';
      s.nearTris = 150000;
      s.farTris = 24000;
      // set back so that only the overthrown man reaches over the edge
      s.at({ pos: [0, 0, -0.62] }, () => {
        s.stack([{ w: 12.7, d: 2.5, h: 0.1, m: 'marbleGrey' }], 0, 0, 1.55);
        s.stack([{ w: 9.2, d: 3.2, h: 0.1, m: 'marbleGrey' }], 0, 0, -1.3);
        const y0 = 0.1;
        // broken ground under the hooves, tufts of leaves along the edge
        const tuft = (x: number, z: number, r: number, k: number) => { for (let i = 0; i < 4; i++) s.at({ pos: [x + (i - 1.5) * r * 0.5, y0, z + 0.06 * Math.sin(i * 2 + k)], ry: (i - 1.5) * 28, rx: -10 }, () => palmette(s, r * 0.8, r * (0.85 + 0.3 * Math.sin(i * 1.7 + k)), 5, 0, 0.05)); };
        for (const [x, z, r] of [[-2.6, 2.45, 0.34], [-0.72, 2.0, 0.42], [-0.1, 2.15, 0.46], [0.62, 2.0, 0.42], [2.5, 2.4, 0.32]]) tuft(x, z, r, x);
        s.piece(() => { for (const [x, z, a, b, c, i] of [[-3.3, 1.3, 0.75, 0.16, 0.9, 1], [-1.5, 1.6, 0.6, 0.13, 0.8, 2], [1.6, 1.6, 0.6, 0.13, 0.8, 3], [3.4, 1.3, 0.75, 0.16, 0.9, 4], [0, 1.6, 0.7, 0.14, 0.6, 5]]) crag(s, [x, y0 + 0.02, z], [a, b, c], { n: 4, seed: i, cell: 0.075 }); }, 0.08);
        // the team fans out: outer pair rearing, inner pair stepping with the outward foreleg raised
        const team: Array<{ x: number; z: number; ry: number; rear: boolean }> = [{ x: -3.05, z: 0.35, ry: -28, rear: true }, { x: -1.42, z: 0.75, ry: -15, rear: false }, { x: 1.55, z: 0.75, ry: 17, rear: false }, { x: 3.15, z: 0.35, ry: 30, rear: true }];
        for (const t of team) s.at({ pos: [t.x, y0, t.z], ry: t.ry, scale: t.rear ? 1.32 : 1.42 }, () => {
          const g: Side = t.x > 0 ? 1 : -1;
          s.piece(() => {
            const h = horse(s, t.rear
              ? { pose: 'levade', pitch: 34, neck: 1.0, nose: 58, turn: g * 16, girth: 1.2, tail: 'flow', hoofFL: g > 0 ? [0.32, 1.12, 1.02] : [0.1, 0.92, 1.12], hoofFR: g > 0 ? [-0.1, 0.92, 1.12] : [-0.32, 1.12, 1.02] }
              : { pose: 'walk', neck: 0.98, nose: 64, turn: g * 26, girth: 1.2, tail: 'down', hoofFL: g > 0 ? [0.2, 0.5, 0.95] : [0.17, 0, 0.62], hoofFR: g > 0 ? [-0.17, 0, 0.62] : [-0.2, 0.5, 0.95] });
            horseHead(s, h, g, 0.034);
            const X = norm(cross(h.up, h.forward));
            const P = axes(h.seat, X, h.up, h.forward);
            // chest, shoulder and haunch muscles, veins of the belly
            for (const x of [-1, 1]) {
              s.ell(add(h.chest, add(mul(X, x * 0.12), mul(h.forward, 0.02))), [0.14, 0.2, 0.12], { k: 0.05 });
              s.tube([P(x * 0.25, -0.12, 0.42), P(x * 0.3, -0.4, 0.5), P(x * 0.24, -0.62, 0.56)], [0.07, 0.11, 0.07], { k: 0.06 });
              s.tube([P(x * 0.2, 0.0, -0.45), P(x * 0.31, -0.24, -0.62), P(x * 0.26, -0.5, -0.56)], [0.09, 0.13, 0.09], { k: 0.07 });
            }
            // broad purple girth cloth with gold borders, hanging over both flanks
            for (const x of [-1, 1] as Side[]) {
              const top = [0.24, 0, -0.26].map((z) => P(0, 0.05, z)), a = [0.26, 0, -0.28].map((z) => P(x * 0.27, -0.08, z)), b = [0.27, 0, -0.29].map((z) => P(x * 0.42, -0.42, z)), c = [0.25, 0, -0.27].map((z) => add(P(x * 0.44, -0.6, z), [0, -0.34, 0]));
              const rails = [top, a, b, c];
              cloth(s, 0.034, x > 0 ? rails : rails.map((r) => [...r].reverse()), { m: band, folds: 3, amp: 0.022, top: 0.05, seed: 3, thick: 0.034 });
              const edge = (z: number, d: number) => [[0, 0.05], [x * 0.27, -0.08], [x * 0.42, -0.42]].map(([u, v]) => P(u, v, z)).concat([add(P(x * 0.44, -0.6, z - d), [0, -0.35, 0])]);
              s.detail(() => {
                for (const [z, d] of [[0.27, 0.02], [-0.29, -0.02]]) {
                  const p = spline(edge(z, d), 6).map((q): V3 => { const o = P(0, -0.35, z), n = norm(sub(q, o)); return add(q, mul(n, Math.max(0, 0.035 - Math.max(0, s.probe(q))))); });
                  s.tube(p, 0.03, { m: 'gold', k: 0.004 });
                }
                const hem = [0.27, 0, -0.29].map((z) => add(P(x * 0.45, -0.6, z * 0.95), [0, -0.35, 0]));
                s.tube(hem, 0.03, { m: 'gold', k: 0.004 });
                for (let i = 0; i <= 10; i++) { const p = lerp(hem[0], hem[2], i / 10); s.limb(p, add(p, [0, -0.09, 0]), 0.014, 0.02, { m: 'gold', k: 0.003 }); }
              }, 0.034);
            }
            // breast strap
            s.detail(() => ribbon(s, [P(-0.36, -0.36, 0.22), add(h.chest, add(mul(X, -0.24), mul(h.forward, 0.12))), add(h.chest, mul(h.forward, 0.27)), add(h.chest, add(mul(X, 0.24), mul(h.forward, 0.12))), P(0.36, -0.36, 0.22)], 0.035, h.up, 0.02), 0.03);
            if (t.rear) s.slab([0, 0.05, -0.4], [0.7, 0.1, 0.9], 0.04, { k: 0.05 });
          }, 0.056);
        });
        // triumphal seat: moulded base, grotesque mask with volutes, shell and acanthus on its front
        s.stack([{ w: 2.5, d: 1.9, h: 0.22 }, { w: 2.2, d: 1.7, h: 0.1 }, { w: 1.9, w2: 1.5, d: 1.5, d2: 1.25, h: 1.0 }, { w: 1.62, d: 1.35, h: 0.1 }, { w: 1.75, d: 1.45, h: 0.09 }], y0, 0, -0.75);
        const yM = 1.0, zM = 0.12;
        s.piece(() => {
          s.slab([0, 0.55, -0.2], [1.5, 1.15, 0.5], 0.12, { k: 0.06 });
          s.ell([0, yM, zM], [0.3, 0.38, 0.2], { k: 0.04 });
          s.detail(() => {
            for (const x of [-1, 1]) {
              s.tube([[x * 0.05, yM + 0.13, zM + 0.21], [x * 0.14, yM + 0.2, zM + 0.2], [x * 0.25, yM + 0.15, zM + 0.11]], [0.035, 0.05, 0.03], { k: 0.02 });
              s.ball([x * 0.12, yM + 0.09, zM + 0.19], 0.06, { cut: true, k: 0.02 });
              s.ball([x * 0.12, yM + 0.085, zM + 0.155], 0.045, { k: 0.004 });
              s.ell([x * 0.16, yM - 0.05, zM + 0.16], [0.085, 0.075, 0.07], { k: 0.03 });
              // moustache and locks of the beard, curling hair
              flow(s, [[x * 0.02, yM - 0.09, zM + 0.24], [x * 0.13, yM - 0.13, zM + 0.21], [x * 0.24, yM - 0.07, zM + 0.13], [x * 0.3, yM - 0.14, zM + 0.1]], [0.03, 0.045, 0.035, 0.012], { k: 0.01 });
              for (let i = 0; i < 4; i++) flow(s, [[x * (0.04 + i * 0.075), yM - 0.25 + i * 0.05, zM + 0.17 - i * 0.03], [x * (0.09 + i * 0.09), yM - 0.4 + i * 0.05, zM + 0.2 - i * 0.03], [x * (0.03 + i * 0.12), yM - 0.54 + i * 0.07, zM + 0.16 - i * 0.02], [x * (0.1 + i * 0.13), yM - 0.64 + i * 0.09, zM + 0.18 - i * 0.02]], [0.05, 0.055, 0.045, 0.015], { k: 0.01 });
              for (let i = 0; i < 4; i++) flow(s, [[x * (0.1 + i * 0.05), yM + 0.3 - i * 0.06, zM + 0.1], [x * (0.2 + i * 0.05), yM + 0.42 - i * 0.12, zM + 0.09], [x * (0.33 + i * 0.03), yM + 0.33 - i * 0.13, zM + 0.06], [x * (0.31 + i * 0.03), yM + 0.24 - i * 0.12, zM + 0.1]], [0.045, 0.055, 0.045, 0.02], { k: 0.01 });
              // volute framing the mask
              const v = Array.from({ length: 14 }, (_, k): V3 => { const a = (200 - k * 42) * 0.01745, q = 0.24 * (1 - k * 0.06); return [x * (0.58 - Math.cos(a) * q), yM + 0.12 - Math.sin(a) * q, zM - 0.02 + k * 0.006]; });
              s.tube([[x * 0.72, 0.18, zM + 0.02] as V3, [x * 0.86, 0.5, zM - 0.02] as V3, ...v], [0.05, 0.075, ...v.map((_, k) => 0.075 - k * 0.0025)], { k: 0.012 });
              for (let i = 0; i < 3; i++) flow(s, [[x * (0.35 + i * 0.16), 0.12, zM + 0.1], [x * (0.4 + i * 0.18), 0.34, zM + 0.14], [x * (0.5 + i * 0.18), 0.46 - i * 0.05, zM + 0.2]], [0.05, 0.075, 0.015], { k: 0.012 });
            }
            s.limb([0, yM + 0.12, zM + 0.2], [0, yM - 0.02, zM + 0.29], 0.035, 0.055, { k: 0.02 });
            for (const x of [-1, 1]) s.ball([x * 0.045, yM - 0.035, zM + 0.25], 0.036, { k: 0.012 });
            s.ell([0, yM - 0.17, zM + 0.2], [0.11, 0.055, 0.1], { cut: true, k: 0.012 });
            s.tube([[-0.12, yM - 0.2, zM + 0.16], [0, yM - 0.245, zM + 0.21], [0.12, yM - 0.2, zM + 0.16]], 0.028, { k: 0.01 });
            // shell on the crown
            for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.7; flow(s, [[0, yM + 0.3, zM + 0.12], [Math.sin(a) * 0.17, yM + 0.33 + Math.cos(a) * 0.15, zM + 0.17], [Math.sin(a) * 0.33, yM + 0.32 + Math.cos(a) * 0.29, zM + 0.1]], [0.025, 0.04, 0.05], { k: 0.008 }); }
          }, 0.036);
        }, 0.06);
        // Minerva enthroned: crested helmet, aegis, spear, shield with the Gorgon's head
        s.at({ pos: [0, y0 + 1.49, -0.72], scale: 1.36 }, () => {
          const spear = figure(s, 0.046, {
            female: true, hair: 'long', girth: 1.08, headScale: 1.12, traits: { brow: 0.5 }, pelvis: [0, 0.58, -0.12], lean: -3, side: 3, head: { yaw: -14, pitch: 4 },
            footR: [-0.15, 0.07, 0.34], kneeR: [-0.25, 0.35, 1], footL: [0.17, 0.12, 0.26], kneeL: [0.3, 0.35, 1], toes: 14,
            handR: [-0.5, 1.42, 0.14], elbowR: [-1, -0.5, 0], holdR: [0, 1, 0], gripRadius: 0.024,
            handL: [0.42, 0.92, 0.2], elbowL: [1, 0, -0.4], palmL: { palm: [0, -1, 0], dir: [0.4, -0.2, 1], curl: 0.5 },
          }, (c) => {
            const { s, j, F, H } = c;
            const cl = (g: V3[][], q: DrapeOpt) => cloth(s, 0.036, g, { thick: 0.032, ...q });
            s.slab([0, 0.23, -0.2], [0.66, 0.46, 0.44], 0.04, { k: 0.03 });
            // helmet with peak and plumed crest
            s.detail(() => {
              s.ell(H(0, 0.075, -0.02), [0.112, 0.1, 0.13], { k: 0.01 });
              s.tube([H(-0.1, 0.075, 0.03), H(-0.05, 0.1, 0.115), H(0.05, 0.1, 0.115), H(0.1, 0.075, 0.03)], [0.012, 0.02, 0.02, 0.012], { k: 0.008 });
              flow(s, [H(0, 0.17, 0.09), H(0, 0.25, 0.03), H(0, 0.24, -0.1), H(0, 0.13, -0.19), H(0, 0.02, -0.21)], [0.03, 0.045, 0.05, 0.045, 0.02], { k: 0.012, squash: [norm(sub(H(1, 0, 0), H(0, 0, 0))), 0.55], folds: { n: 6, amp: 0.008, twist: 0 } });
            }, 0.03);
            // gown, scaled aegis with its snaky rim
            cl([
              [add(j.shoulderR, [-0.02, 0.07, 0]), F(-0.06, 0.45, 0.01), F(0.06, 0.45, 0.01), add(j.shoulderL, [0.02, 0.07, 0])],
              [F(-0.17, 0.3, 0.01), F(-0.06, 0.3, 0.02), F(0.06, 0.3, 0.02), F(0.17, 0.3, 0.01)],
              [F(-0.15, 0.16, 0.01), F(-0.05, 0.15, 0.02), F(0.05, 0.15, 0.02), F(0.15, 0.16, 0.01)],
            ], { folds: 9, amp: 0.018, top: 0.6, seed: 3 });
            s.detail(() => {
              for (let r = 0; r < 4; r++) for (let i = 0; i < 8 - r; i++) { const x = (i - (7 - r) / 2) * 0.042; s.ell(F(x, 0.45 - r * 0.045 - Math.abs(x) * 0.1, 0.012), [0.024, 0.03, 0.012], { k: 0.004 }); }
            }, 0.03);
            for (const g of [-1, 1] as Side[]) around(s, [-0.05, 0.3, 0.6, 0.85].map((q) => onArm(j, g, q)), [0.062, 0.078, 0.092, 0.1], { folds: 6, amp: 0.024, top: 0.4, seed: 5 + g, clear: false });
            // skirt over the knees and the mantle across them
            cl([
              [[-0.27, 0.5, 0.18], [-0.1, 0.5, 0.24], [0.1, 0.5, 0.22], [0.3, 0.5, 0.16]],
              [[-0.3, 0.28, 0.2], [-0.14, 0.28, 0.32], [0.04, 0.27, 0.2], [0.18, 0.28, 0.28], [0.33, 0.27, 0.16]],
              [[-0.32, -0.04, 0.2], [-0.15, 0.03, 0.38], [0.03, -0.02, 0.26], [0.18, 0.06, 0.32], [0.35, -0.04, 0.16]],
            ], { folds: 13, amp: 0.035, top: 0.4, seed: 6, hem: 0.02 });
            cl([
              [[-0.25, 0.68, -0.14], [-0.18, 0.72, 0.03], [0.0, 0.7, 0.1], [0.18, 0.73, 0.03], [0.28, 0.72, -0.12]],
              [[-0.36, 0.5, 0.02], [-0.28, 0.63, 0.24], [-0.02, 0.56, 0.22], [0.27, 0.64, 0.22], [0.4, 0.56, 0.02]],
              [[-0.38, 0.4, 0.1], [-0.3, 0.52, 0.36], [-0.02, 0.38, 0.28], [0.27, 0.52, 0.34], [0.42, 0.36, 0.1]],
              [[-0.4, 0.22, 0.06], [-0.3, 0.3, 0.38], [-0.05, 0.14, 0.31], [0.26, 0.12, 0.36], [0.45, -0.02, 0.08]],
            ], { folds: 10, amp: 0.045, top: 0.5, seed: 11, hem: 0.04, drift: 1.6 });
            // mantle blown up behind her left shoulder
            cl([
              [add(j.shoulderR, [0.04, 0.07, -0.08]), add(j.neck, [0.02, 0.05, -0.13]), add(j.shoulderL, [0.06, 0.12, -0.08]), add(j.shoulderL, [0.24, 0.2, -0.12]), add(j.shoulderL, [0.4, 0.1, -0.1])],
              [add(j.shoulderR, [0.0, -0.25, -0.14]), [0.02, 1.05, -0.32], add(j.shoulderL, [0.12, -0.1, -0.25]), add(j.shoulderL, [0.32, -0.06, -0.26]), add(j.shoulderL, [0.46, -0.1, -0.16])],
              [[-0.32, 0.55, -0.24], [0, 0.55, -0.42], [0.3, 0.6, -0.36], [0.46, 0.72, -0.24], [0.52, 0.8, -0.12]],
              [[-0.38, 0.02, -0.2], [0, 0.02, -0.44], [0.32, 0.1, -0.38], [0.48, 0.3, -0.22], [0.52, 0.45, -0.12]],
            ], { folds: 11, amp: 0.055, top: 0.5, seed: 9, hem: 0.03 });
            // round shield standing at her side, Medusa's head ringed with snakes
            s.at({ pos: [0.52, 0.62, 0.26], ry: 24, rx: -10 }, () => {
              s.ell([0, 0, 0], [0.3, 0.34, 0.06], { k: 0.01 });
              s.detail(() => {
                s.tube(Array.from({ length: 25 }, (_, i): V3 => [Math.sin((i / 24) * 6.2832) * 0.29, Math.cos((i / 24) * 6.2832) * 0.33, 0.015]), 0.022, { k: 0.006 });
                s.ell([0, -0.01, 0.06], [0.1, 0.125, 0.08], { k: 0.012 });
                for (const x of [-1, 1]) { s.ball([x * 0.04, 0.02, 0.125], 0.022, { k: 0.008, cut: true }); s.ball([x * 0.04, 0.018, 0.115], 0.016, { k: 0.002 }); s.tube([[x * 0.015, 0.045, 0.135], [x * 0.045, 0.06, 0.125], [x * 0.08, 0.04, 0.1]], 0.012, { k: 0.008 }); }
                s.limb([0, 0.03, 0.13], [0, -0.025, 0.15], 0.012, 0.02, { k: 0.008 });
                s.ell([0, -0.065, 0.13], [0.036, 0.016, 0.03], { k: 0.005, cut: true });
                for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.2832; flow(s, [[Math.sin(a) * 0.09, Math.cos(a) * 0.11, 0.06], [Math.sin(a + 0.25) * 0.15, Math.cos(a + 0.25) * 0.17, 0.09], [Math.sin(a - 0.1) * 0.19, Math.cos(a - 0.1) * 0.21, 0.07], [Math.sin(a + 0.15) * 0.24, Math.cos(a + 0.15) * 0.26, 0.08]], [0.026, 0.026, 0.02, 0.01], { k: 0.005 }); }
              }, 0.028);
            });
          }).gripR;
          along(s, [spear[0] - 0.03, -0.05, spear[2] - 0.02], [spear[0] + 0.02, 1.88, spear[2] + 0.02], (L) => {
            s.lathe([[0, 0], [0.022, 0], [0.018, L], [0, L]], 'marbleGrey', 8);
            s.lathe([[0.018, L], [0.035, L + 0.02], [0.018, L + 0.05], [0.045, L + 0.1], [0.028, L + 0.2], [0, L + 0.3]], 'gold', 8);
          });
        });
        // overthrown at her right: nude man on his back over the edge, legs toward the horse, a snake coiled round his torch
        s.at({ pos: [-4.55, y0, 1.9], ry: 128, scale: 1.48 }, () => figure(s, 0.046, {
          girth: 1.24, muscle: 2, hair: 'curly', beard: 'full', headScale: 1.06, age: 0.5, pelvis: [0, 0.42, 0.1], lean: -97, twist: 12, head: { pitch: -48, yaw: 14 },
          footR: [-0.2, 0.1, 0.62], kneeR: [-0.2, 1, 0.4], footL: [0.18, 0.62, 0.85], kneeL: [0.1, 1, 0.2], toes: 5,
          handR: [-0.52, -0.02, -0.72], elbowR: [-1, 0.2, 0], palmR: { palm: [0, -1, 0], dir: [-0.4, -0.5, -0.7], curl: 0.4 },
          handL: [0.42, 0.86, -0.72], elbowL: [1, 0.3, 0.2], holdL: [0.05, 1, -0.05], gripRadius: 0.03,
        }, ({ s, j }) => {
          crag(s, [0, 0.12, -0.15], [0.42, 0.2, 0.5], { n: 5, seed: 12, cell: 0.05 });
          cloth(s, 0.034, [
            [add(j.pelvis, [-0.22, 0.05, -0.06]), add(j.pelvis, [0, 0.17, -0.02]), add(j.pelvis, [0.22, 0.05, -0.02])],
            [add(j.pelvis, [-0.27, -0.12, 0.06]), add(j.pelvis, [0, 0.13, 0.12]), add(j.pelvis, [0.26, -0.08, 0.1])],
            [add(j.pelvis, [-0.34, -0.38, 0.12]), add(j.pelvis, [-0.02, -0.02, 0.22]), add(j.pelvis, [0.32, -0.34, 0.14])],
          ], { folds: 6, amp: 0.04, top: 0.5, seed: 4, hem: 0.04 });
          const g = j.gripL;
          s.limb(add(g, [0, -0.14, 0]), add(g, [0.02, 0.46, -0.03]), 0.024, 0.036, { k: 0.008 });
          s.detail(() => {
            const p = Array.from({ length: 23 }, (_, i): V3 => { const a = i * 0.8; return add(g, [Math.cos(a) * 0.055 + 0.01, 0.02 + i * 0.022, Math.sin(a) * 0.055 - 0.015]); });
            s.tube(p, p.map((_, i) => 0.027 - Math.abs(i - 11) * 0.0008), { k: 0.004 });
            s.ell(add(p[22], [0.02, 0.035, 0.02]), [0.036, 0.026, 0.05], { k: 0.01 });
          }, 0.03);
        }));
        // at her left: half-nude woman fallen back on her elbow, arm thrown up with the end of her mantle
        s.at({ pos: [4.85, y0, 1.9], ry: -102, scale: 1.48 }, () => figure(s, 0.046, {
          female: true, girth: 1.12, hair: 'long', headScale: 1.08, pelvis: [0, 0.2, 0.0], lean: -44, side: -6, twist: 14, head: { pitch: -34, yaw: 10 },
          footL: [0.12, 0.09, 0.86], kneeL: [0.3, 1, 0], footR: [-0.12, 0.09, 0.78], kneeR: [-0.1, 1, 0.1], toes: 6,
          handL: [0.38, 0.06, -0.46], elbowL: [0.6, -0.4, -1], palmL: { palm: [0, -1, 0], dir: [0.6, 0, -0.5], curl: 0.2 },
          handR: [-0.3, 1.24, 0.02], elbowR: [-1, 0.1, 0.5], palmR: { palm: [0.4, 0, -1], dir: [0.1, 1, 0.1], curl: 0.3 },
        }, ({ s, j }) => {
          crag(s, [0.05, 0.06, -0.32], [0.5, 0.12, 0.42], { n: 5, seed: 5, cell: 0.05 });
          const cl = (g: V3[][], q: DrapeOpt) => cloth(s, 0.036, g, { thick: 0.032, ...q });
          cl([
            [[-0.24, 0.24, -0.14], [-0.12, 0.37, -0.02], [0.08, 0.38, -0.02], [0.26, 0.24, -0.1]],
            [[-0.34, 0.12, 0.2], [-0.14, 0.42, 0.3], [0.12, 0.42, 0.32], [0.36, 0.12, 0.22]],
            [[-0.34, 0.06, 0.52], [-0.13, 0.36, 0.56], [0.12, 0.36, 0.6], [0.34, 0.06, 0.5]],
            [[-0.3, 0.04, 0.78], [-0.1, 0.17, 0.74], [0.12, 0.17, 0.78], [0.3, 0.04, 0.74]],
          ], { folds: 9, amp: 0.045, top: 0.6, seed: 8, hem: 0.03, drift: 1.4 });
          const g = j.handR;
          cl([
            [add(g, [-0.03, 0.05, -0.02]), add(g, [0.05, 0.04, -0.04])],
            [add(g, [-0.16, -0.22, 0.08]), add(g, [0.02, -0.24, 0.02])],
            [add(j.shoulderR, [-0.24, 0.0, -0.02]), add(j.shoulderR, [-0.02, 0.09, -0.1])],
            [[-0.42, 0.26, -0.22], [-0.2, 0.3, -0.42]],
            [[-0.4, 0.04, -0.04], [-0.2, 0.05, -0.36]],
          ], { folds: 5, amp: 0.05, top: 0.4, seed: 5, hem: 0.03 });
        }));
      });
    },
  },
  {
    id: 'atlas-himmel',
    name: 'Atlas mit der Himmelskugel',
    place: 'Roof of the National Library, Josefsplatz',
    artist: 'Lorenzo Mattielli',
    year: '1726',
    about: 'Atlas shoulders the gilded celestial globe among astronomical instruments on the library roofline, flanked by Astronomy and Astrology.',
    x: -222.53,
    z: 9.91,
    y: 28.1,
    facing: 53,
    scale: 1.4,
    photo: 'atlas-himmel',
    clear: 0,
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 86000;
      s.farTris = 15000;
      globe(s, [0, 2.4, -1.12], 1.15, 6, true);
      s.block([0.05, 0.06, 0.12], [1.05, 0.12, 0.86], 'marble');
      s.at({ pos: [0, 0.12, 0.08], scale: 1.26 }, () => figure(s, 0.036, {
        girth: 1.26, muscle: 2, hair: 'curly', beard: 'curly', age: 0.5, headScale: 1.1, neck: -0.02, traits: { brow: 1.2, frown: 0.5 },
        pelvis: [-0.02, 0.6, -0.1], lean: 8, head: { pitch: 34, yaw: 5 },
        footR: [-0.21, 0.08, 0.2], kneeR: [-0.25, 0.25, 1], footL: [0.36, 0.11, 0.0], kneeL: [-0.1, 0.35, 1], toes: 16,
        handR: [-0.37, 1.53, 0.05], elbowR: [-1, -0.45, 0.25], palmR: { palm: [0, 0.15, -1], dir: [0.02, 1, -0.05], curl: 0.05, spread: 0.7 },
        handL: [0.37, 1.53, 0.05], elbowL: [1, -0.45, 0.25], palmL: { palm: [0, 0.15, -1], dir: [-0.02, 1, -0.05], curl: 0.05, spread: 0.7 },
      }, (c) => {
        const { s, j } = c;
        // rock seat, squared stone before the knee
        s.slab([0, 0.25, -0.2], [0.5, 0.5, 0.34], 0.06, { k: 0.05 });
        s.slab([0.1, 0.05, 0.25], [0.3, 0.1, 0.26], 0.015, { k: 0.01 });
        s.slab([0.11, 0.24, 0.23], [0.19, 0.34, 0.19], 0.02, { k: 0.01, ry: 12, rz: -3 });
        // cloth over the lap: a thick roll from the right hip round the belly, folds falling between and beside the thighs
        const cl = (g: V3[][], q: DrapeOpt) => cloth(s, 0.027, g, { thick: 0.032, ...q });
        cl([
          [[-0.24, 0.68, -0.1], [-0.2, 0.74, 0.06], [-0.04, 0.72, 0.13], [0.1, 0.74, 0.1]],
          [[-0.34, 0.5, -0.04], [-0.27, 0.62, 0.18], [-0.08, 0.6, 0.22], [0.06, 0.66, 0.2]],
          [[-0.38, 0.3, 0.02], [-0.33, 0.52, 0.32], [-0.14, 0.52, 0.34], [0.0, 0.5, 0.24]],
        ], { folds: 6, amp: 0.035, top: 0.7, seed: 4, hem: 0.03 });
        const roll = spline([[-0.25, 0.66, -0.06], [-0.17, 0.76, 0.1], [-0.02, 0.72, 0.17], [0.07, 0.76, 0.16], [0.17, 0.77, 0.06], [0.2, 0.72, -0.08]], 5);
        s.tube(roll, roll.map((_, i) => 0.032 + 0.016 * Math.sin((i / (roll.length - 1)) * 6)), { k: 0.014, folds: { n: 5, amp: 0.01, twist: 3 } });
        s.ball([0.06, 0.755, 0.18], 0.042, { k: 0.015 });
        cl([[[0.0, 0.56, 0.16], [0.08, 0.6, 0.18]], [[-0.03, 0.34, 0.14], [0.06, 0.36, 0.16]], [[-0.06, 0.06, 0.1], [0.03, 0.05, 0.14]]], { folds: 3, amp: 0.03, seed: 2 });
        // its end drawn up behind the back, over the left shoulder and hanging from the arm to the ground
        cl([
          [add(j.shoulderL, [-0.05, 0.09, 0.08]), add(j.shoulderL, [0.05, 0.1, 0.04]), add(j.shoulderL, [0.12, 0.07, -0.08])],
          [[0.18, 0.94, 0.13], [0.26, 0.93, 0.09], [0.33, 0.95, -0.06]],
          [[0.23, 0.78, 0.08], [0.31, 0.75, 0.05], [0.36, 0.77, -0.08]],
        ], { folds: 3, amp: 0.032, top: 0.7, seed: 7, hem: 0.03 });
        cl([
          [add(j.shoulderR, [-0.1, 0.06, -0.12]), [-0.12, 1.1, -0.24], [0.12, 1.12, -0.24], add(j.shoulderL, [0.14, 0.06, -0.12])],
          [[-0.3, 0.7, -0.2], [-0.14, 0.7, -0.36], [0.16, 0.7, -0.36], [0.36, 0.7, -0.16]],
          [[-0.42, 0.04, -0.12], [-0.18, 0.04, -0.42], [0.2, 0.04, -0.4], [0.48, 0.05, -0.14]],
        ], { folds: 9, amp: 0.05, top: 0.4, seed: 9, hem: 0.03 });
      }));
      // his right: wheel on a foot with its axle, sextant, short telescope on a post, charts
      s.at({ pos: [-0.98, 0.43, 0.16], ry: -22, rz: 6 }, () => {
        wheel(s, 0.3, 0.06, 0.07, 8);
        along(s, [0, 0, -0.12], [0, 0, 0.42], (L) => s.lathe([[0, 0], [0.032, 0], [0.028, L], [0.036, L], [0.036, L + 0.03], [0, L + 0.03]], 'marble', 10));
      });
      s.lathe([[0.24, 0], [0.22, 0.05], [0.12, 0.08], [0.06, 0.16], [0, 0.17]], 'marble', 14, -0.98, 0.16);
      s.at({ pos: [-0.56, 1.14, -0.02], ry: -12 }, () => sector(s, [0, 0], 0.74, 205, 290, 0.075, 0.06, 13));
      s.at({ pos: [-0.56, 1.14, 0.06], ry: -12 }, () => { lath(s, [0.03, 0.06], [-0.36, -0.52], 0.06, 0, 0.035); lath(s, [-0.05, -0.33], [-0.31, -0.26], 0.05, -0.03, 0.02); });
      s.at({ pos: [-0.5, 0, -0.1], ry: -10 }, () => { board(s, [[-0.09, 0], [0.09, 0], [0.06, 1.1], [-0.06, 1.1]], -0.05, 0.06); s.block([0, 1.14, 0], [0.18, 0.14, 0.14]); });
      scope(s, [-0.42, 1.16, 0.1], [-1.34, 1.5, 0.2], [0.05, 0.062, 0.078]);
      s.at({ pos: [-0.62, 0, 0.22], ry: -14, rx: -20 }, () => { arcBand(s, [0.18, 0.02], 0, 0.52, 95, 170, 0, 0.03); for (const r of [0.3, 0.44]) arcBand(s, [0.18, 0.02], r - 0.008, r, 96, 169, 0.03, 0.036, 'graniteGrey'); });
      // his left: long telescope with its finder on an easel, quadrant, pierced disc on a baluster, chart, roll and books
      scope(s, [0.32, 0.92, 0.32], [1.42, 1.42, 0.36], [0.052, 0.064, 0.082, 0.09]);
      along(s, [0.5, 1.13, 0.34], [0.96, 1.34, 0.36], (L) => s.lathe([[0, 0], [0.024, 0], [0.022, L], [0.03, L], [0.03, L + 0.03], [0, L + 0.03]], 'marble', 8));
      s.block([0.66, 1.13, 0.34], [0.05, 0.1, 0.05], 'marble', { rz: 25 });
      s.at({ pos: [0.8, 0, 0.18], ry: 8 }, () => {
        lath(s, [-0.21, 0], [-0.02, 0.94], 0.075, 0, 0.09);
        lath(s, [0.19, 0], [0.05, 0.94], 0.075, 0, 0.09);
        lath(s, [-0.12, 0.42], [0.14, 0.42], 0.05, 0.02, 0.07);
        board(s, [[-0.09, 0.72], [0.12, 0.72], [0.09, 1.0], [-0.07, 1.0]], -0.02, 0.12);
        s.block([0.02, 1.03, 0.06], [0.2, 0.06, 0.18]);
      });
      s.at({ pos: [1.32, 1.12, -0.04], ry: 14, rz: 8 }, () => { sector(s, [0, 0], 0.72, 188, 268, 0.07, 0.055, 11); lath(s, [-0.42, -0.06], [-0.12, -0.44], 0.06, 0.005, 0.05); });
      s.at({ pos: [1.2, 0.52, 0.22], rx: 28, rz: -8 }, () => {
        const c = 7;
        arcBand2(s, 0.19, 0.24, c * 3);
        for (let i = 0; i < c; i++) { const a = (i / c) * 6.2832; s.block([Math.sin(a) * 0.125, 0, Math.cos(a) * 0.125], [0.035, 0.035, 0.14], 'marble', { ry: (a * 180) / Math.PI }); }
        s.lathe([[0.075, -0.02], [0.075, 0.03], [0, 0.03]], 'marble', 12);
      });
      s.lathe([[0.17, 0], [0.17, 0.04], [0.08, 0.07], [0.045, 0.13], [0.075, 0.2], [0.09, 0.26], [0.04, 0.34], [0.055, 0.4], [0.03, 0.5], [0, 0.52]], 'marble', 14, 1.2, 0.22);
      s.at({ pos: [0.9, 0, 0.36], ry: 16 }, () => { for (let i = 0; i < 4; i++) s.block([i * 0.05 - 0.02, 0.15, -i * 0.015], [0.032, 0.3 - i * 0.012, 0.24], i % 2 ? 'marbleGrey' : 'marble', { rz: -6 }); });
      s.at({ pos: [0.56, 0, 0.04], ry: 10, rx: -8 }, () => { board(s, [[-0.1, 0], [0.24, 0], [0.2, 0.72], [-0.13, 0.74]], 0, 0.03); arcBand(s, [0.05, 0.5], 0.1, 0.112, 0, 360, 0.03, 0.036, 'graniteGrey'); });
      along(s, [0.66, 0.05, 0.16], [0.6, 0.86, 0.1], (L) => s.lathe([[0, 0], [0.05, 0], [0.05, L], [0.03, L], [0.03, L - 0.03], [0, L - 0.03]], 'marble', 10));
      // Astrology shading her eyes, hand on a tablet with the zodiac
      roofWoman(s, -2.5, 6, 1, {
        hair: 'bun', head: { yaw: 42, pitch: -14 }, handL: [0.4, 1.74, 0.12], elbowL: [1, -0.4, 0.1], palmL: { palm: [-0.6, -0.8, 0], dir: [-0.85, -0.25, 0.2], curl: 0.5 },
        handR: [-0.31, 0.93, 0.1], elbowR: [-1, 0, -0.5], palmR: { palm: [0, -1, 0], dir: [-0.1, -0.4, 1], curl: 0.6 },
      }, (c) => {
        const g = [0, 1, 2, 3, 4].map((i): V3[] => { const u = i / 4; return [-1, 1].map((e): V3 => [-0.36 - 0.05 * Math.sin(u * 3), 0.36 + u * 0.56, 0.06 + e * 0.12]); });
        c.s.sheet(g, 0.07, { k: 0.006 });
        for (let i = 0; i < 4; i++) c.s.ring([-0.44 - 0.02 * Math.sin(i), 0.44 + i * 0.13, 0.06], 0.035, 0.012, [1, 0, 0], { k: 0.004 });
        sleeveFall(c, -1, 0.5);
        sleeveFall(c, 1, 0.7);
      });
      // Astronomy with a spyglass, her left hand on a turned staff
      roofWoman(s, 2.5, -6, -1, {
        hair: 'bun', head: { yaw: -48, pitch: -16 }, handR: [-0.34, 1.84, 0.12], elbowR: [-1, -0.5, 0.2], holdR: [-0.6, 0.1, 0.8], gripRadius: 0.03,
        handL: [0.36, 0.96, 0.14], elbowL: [1, 0, -0.4], palmL: { palm: [0, -1, 0], dir: [0.1, -0.5, 1], curl: 0.8 },
      }, (c) => {
        const g = c.j.gripR;
        const d = norm([-0.75, 0.3, 0.6] as V3);
        c.s.limb(add(g, mul(d, -0.12)), add(g, mul(d, 0.13)), 0.026, 0.034, { k: 0.004 });
        for (const [y, r] of [[0.03, 0.055], [0.13, 0.038], [0.3, 0.05], [0.52, 0.062], [0.7, 0.045], [0.82, 0.04]]) c.s.ell([0.4, y, 0.2], [r, 0.09, r], { k: 0.012 });
        c.s.limb([0.4, 0.0, 0.2], [0.4, 0.9, 0.2], 0.03, 0.03, { k: 0.01 });
        sleeveFall(c, -1, 0.6);
        sleeveFall(c, 1, 0.6);
      });
    },
  },
  {
    id: 'atlas-erde',
    name: 'Gäa mit der Erdkugel',
    place: 'Roof of the National Library, Josefsplatz',
    artist: 'Lorenzo Mattielli',
    year: '1726',
    about: 'The gilded terrestrial globe on the library roofline, borne by the earth goddess Gaia, flanked by Geometry and Geography.',
    x: -258.24,
    z: -37.31,
    y: 28.1,
    facing: 53,
    scale: 1.4,
    photo: 'atlas-erde',
    clear: 0,
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 86000;
      s.farTris = 15000;
      globe(s, [-0.05, 2.36, -1.12], 1.15, -9, false);
      s.block([0.05, 0.05, 0.14], [0.98, 0.1, 0.86], 'marble');
      s.at({ pos: [0, 0.1, 0.06], scale: 1.18 }, () => figure(s, 0.034, {
        female: true, girth: 1.08, hair: 'bun', headScale: 1.2, traits: { brow: 0.4 }, tone: 'marble',
        pelvis: [0, 0.56, -0.1], lean: 4, side: -3, head: { pitch: 20, yaw: -14 },
        footR: [-0.17, 0.08, 0.2], kneeR: [-0.2, 0.3, 1], footL: [0.17, 0.08, 0.3], kneeL: [0.16, 0.3, 1], toes: 12,
        handR: [-0.47, 1.4, 0.16], elbowR: [-1, -0.7, 0.2], holdR: [-0.8, 0.3, 0.3], gripRadius: 0.012,
        handL: [0.5, 0.66, 0.24], elbowL: [1, 0.1, -0.4], palmL: { palm: [-0.2, -1, 0.1], dir: [0.45, -0.25, 1], curl: 0.55 },
      }, (c) => {
        const { s, j, F } = c;
        s.slab([0, 0.24, -0.2], [0.54, 0.48, 0.36], 0.06, { k: 0.05 });
        const cl = (g: V3[][], q: DrapeOpt) => cloth(s, 0.027, g, { thick: 0.03, ...q });
        // shift from the right shoulder down to the left hip, over the right breast
        cl([
          [add(j.shoulderR, [-0.06, 0.06, -0.04]), add(j.shoulderR, [0.0, 0.08, 0.04]), add(j.shoulderR, [0.08, 0.08, 0.05])],
          [F(-0.17, 0.36, 0.01), F(-0.1, 0.36, 0.014), F(0.0, 0.34, 0.012)],
          [F(-0.16, 0.2, 0.012), F(-0.03, 0.19, 0.016), F(0.09, 0.2, 0.012)],
          [F(-0.16, 0.05, 0.016), F(0.0, 0.03, 0.02), F(0.14, 0.05, 0.014)],
        ], { folds: 8, amp: 0.024, top: 0.5, seed: 5, drift: 0.8 });
        around(s, [-0.05, 0.4, 0.75, 1.0].map((q) => onArm(j, -1, q)), [0.07, 0.088, 0.11, 0.125], { folds: 6, amp: 0.03, top: 0.3, seed: 4, clear: false });
        // girdle roll
        const g = spline([F(-0.17, 0.06, 0.01), F(-0.08, 0.03, 0.02), F(0.05, 0.03, 0.02), F(0.17, 0.08, 0.01)], 5);
        s.tube(g, 0.026, { k: 0.012, folds: { n: 5, amp: 0.008, twist: 3 } });
        // skirt over the lap: full to the ground on the right, drawn back over the left knee
        cl([
          [[-0.25, 0.64, -0.12], [-0.2, 0.7, 0.04], [0.0, 0.67, 0.11], [0.19, 0.7, 0.04], [0.25, 0.64, -0.1]],
          [[-0.35, 0.48, 0.0], [-0.27, 0.63, 0.22], [-0.03, 0.56, 0.24], [0.22, 0.64, 0.24], [0.34, 0.52, 0.02]],
          [[-0.38, 0.34, 0.12], [-0.27, 0.54, 0.41], [-0.02, 0.4, 0.33], [0.17, 0.56, 0.4], [0.33, 0.42, 0.18]],
          [[-0.4, 0.05, 0.1], [-0.27, 0.13, 0.36], [-0.06, 0.05, 0.2], [0.05, 0.34, 0.16], [0.29, 0.2, 0.02]],
        ], { folds: 12, amp: 0.042, top: 0.5, seed: 11, hem: 0.03, drift: 1.2 });
        // half boot of the bare left leg
        const A = j.footL;
        s.ring(add(A, [0, 0.16, -0.05]), 0.052, 0.014, [0, 1, 0], { k: 0.005 });
        // veil from the bun over both shoulders, falling behind the seat and over the left arm
        const N = j.neck;
        cl([
          [add(N, [-0.1, 0.14, -0.15]), add(N, [0.02, 0.17, -0.18]), add(N, [0.12, 0.12, -0.13])],
          [add(j.shoulderR, [-0.08, 0.09, -0.1]), add(N, [0, -0.06, -0.2]), add(j.shoulderL, [0.08, 0.11, -0.06])],
          [[-0.34, 0.8, -0.12], [0, 0.76, -0.33], [0.36, 0.84, -0.04]],
          [[-0.46, 0.35, -0.08], [0, 0.36, -0.42], [0.45, 0.44, -0.06]],
          [[-0.46, 0.04, -0.04], [0, 0.04, -0.42], [0.44, 0.05, -0.06]],
        ], { folds: 10, amp: 0.05, top: 0.35, seed: 8, hem: 0.03, thick: 0.034 });
        cl([
          [add(N, [0.1, 0.1, -0.09]), add(j.shoulderL, [0.02, 0.1, -0.05]), add(j.shoulderL, [0.1, 0.08, -0.08])],
          [add(j.shoulderL, [-0.06, 0.05, 0.09]), add(j.shoulderL, [0.05, 0.05, 0.08]), add(j.shoulderL, [0.13, -0.02, -0.04])],
          [add(j.shoulderL, [-0.05, -0.16, 0.1]), add(j.shoulderL, [0.06, -0.15, 0.08]), add(j.shoulderL, [0.15, -0.2, -0.05])],
          [add(j.shoulderL, [-0.02, -0.34, 0.08]), add(j.shoulderL, [0.08, -0.33, 0.06]), add(j.shoulderL, [0.16, -0.36, -0.06])],
        ], { folds: 4, amp: 0.034, top: 0.6, seed: 6, hem: 0.04 });
        cl([
          [add(N, [-0.1, 0.1, -0.1]), add(j.shoulderR, [0.03, 0.1, -0.02]), add(j.shoulderR, [0.08, 0.09, 0.03])],
          [add(j.shoulderR, [-0.12, -0.06, -0.12]), add(j.shoulderR, [-0.05, -0.1, -0.04]), add(j.shoulderR, [0.0, -0.1, 0.03])],
          [[-0.36, 0.72, -0.1], [-0.29, 0.7, 0.0], [-0.2, 0.72, 0.07]],
        ], { folds: 4, amp: 0.032, top: 0.6, seed: 9 });
        // curled lock on the right shoulder, stylus with its quill
        const lock = spline([add(N, [-0.05, 0.1, -0.03]), add(N, [-0.11, 0.04, 0.05]), add(j.shoulderR, [0.03, 0.07, 0.08]), add(j.shoulderR, [0.02, 0.0, 0.12])], 5);
        s.tube(lock, 0.022, { k: 0.008, folds: { n: 3, amp: 0.008, twist: 5 } });
        const q = j.gripR;
        s.limb(add(q, [0.05, -0.02, -0.01]), add(q, [-0.2, 0.05, 0.05]), 0.013, 0.006, { k: 0.003 });
        s.sheet([[add(q, [-0.04, 0.03, 0.02]), add(q, [-0.12, 0.075, 0.03])], [add(q, [-0.04, 0.0, 0.02]), add(q, [-0.2, 0.045, 0.05])]], 0.01, { k: 0.004 });
        // tied book on its edge under the left hand
        s.slab([0.5, 0.42, 0.24], [0.17, 0.36, 0.27], 0.012, { k: 0.004, ry: -10 });
        s.slab([0.44, 0.42, 0.25], [0.02, 0.4, 0.3], 0.006, { k: 0.002, ry: -10 });
        s.slab([0.56, 0.42, 0.23], [0.02, 0.4, 0.3], 0.006, { k: 0.002, ry: -10 });
        for (const y of [0.32, 0.52]) s.slab([0.5, y, 0.24], [0.185, 0.025, 0.285], 0.005, { k: 0.002, ry: -10 });
      }));
      // her right: pierced quadrant, set square, astrolabe with its rule, level
      s.at({ pos: [-1.32, 1.3, -0.12], ry: -8 }, () => {
        sector(s, [0, 0], 0.62, 240, 333, 0.09, 0.07, 12);
        scrolls(s, [[0.13, -0.31, 0.11, 100, 1], [0.27, -0.24, 0.1, 10, -1], [0.08, -0.17, 0.06, 200, 1]], 0.035, 0.01, 0.055);
      });
      s.at({ pos: [-0.95, 0, 0.0], ry: 4 }, () => { lath(s, [-0.07, 1.34], [0.52, 1.0], 0.07, 0, 0.06); lath(s, [-0.07, 1.34], [0.14, 0.92], 0.07, 0, 0.06); lath(s, [0.12, 0.95], [0.52, 1.0], 0.07, 0, 0.06); board(s, [[0.02, 0.6], [0.32, 0.6], [0.3, 1.0], [0.1, 1.0]], -0.02, 0.05); });
      s.at({ pos: [-0.86, 0.45, 0.16], ry: -6, rx: -6 }, () => {
        arcBand(s, [0, 0], 0, 0.45, 0, 360, 0, 0.03, 'marbleGrey');
        arcBand(s, [0, 0], 0.36, 0.45, 0, 360, 0.02, 0.075);
        for (let i = 0; i < 36; i++) { const a = i * 0.1745; lath(s, [Math.cos(a) * 0.38, Math.sin(a) * 0.38], [Math.cos(a) * 0.44, Math.sin(a) * 0.44], 0.009, 0.075, 0.079, 'marbleGrey'); }
        arcBand(s, [-0.02, -0.02], 0.15, 0.17, 0, 360, 0.03, 0.07);
        for (let i = 0; i < 12; i++) { const a = i * 0.5236; board(s, [[-0.02, -0.02], [-0.02 + Math.cos(a - 0.17) * 0.09, -0.02 + Math.sin(a - 0.17) * 0.09], [-0.02 + Math.cos(a) * 0.14, -0.02 + Math.sin(a) * 0.14], [-0.02 + Math.cos(a + 0.17) * 0.09, -0.02 + Math.sin(a + 0.17) * 0.09]], 0.03, 0.075); }
        scrolls(s, [[-0.05, 0.25, 0.085, 0, 1], [0.12, 0.23, 0.075, 180, -1], [-0.06, -0.27, 0.075, 0, -1], [0.12, -0.24, 0.07, 180, 1], [-0.27, 0.06, 0.06, -90, 1]], 0.026, 0.03, 0.07);
      });
      s.at({ pos: [-0.52, 0, 0.26], ry: -6, rx: -6 }, () => {
        lath(s, [-0.09, 0.0], [0.03, 0.95], 0.13, 0, 0.05);
        for (let i = 0; i < 12; i++) lath(s, [-0.13 + i * 0.0095, 0.08 + i * 0.075], [-0.09 + i * 0.0095, 0.075 + i * 0.075], 0.01, 0.05, 0.056, 'graniteGrey');
        lath(s, [0.04, 0.66], [-0.03, 0.0], 0.06, 0.08, 0.13); lath(s, [0.04, 0.66], [0.26, 0.02], 0.06, 0.08, 0.13); lath(s, [0.0, 0.22], [0.19, 0.22], 0.045, 0.09, 0.12);
        arcBand(s, [0.04, 0.66], 0, 0.055, 0, 360, 0.07, 0.14);
      });
      // her left: pierced triangle, horn, wheel, crumpled map, sector scale, blocks
      s.at({ pos: [0.76, 0, -0.06], ry: 6 }, () => {
        lath(s, [0.0, 1.4], [-0.32, 1.02], 0.11, 0, 0.07); lath(s, [0.0, 1.4], [0.3, 0.98], 0.11, 0, 0.07); lath(s, [-0.34, 1.02], [0.32, 0.98], 0.11, 0, 0.07);
        scrolls(s, [[-0.03, 1.13, 0.07, 0, 1], [0.09, 1.11, 0.055, 180, -1]], 0.025, 0.01, 0.05);
        board(s, [[-0.2, 0.5], [0.2, 0.5], [0.16, 1.02], [-0.16, 1.02]], -0.04, 0.05);
      });
      along(s, [0.72, 0.96, 0.08], [1.36, 1.22, 0.2], (L) => s.lathe([[0, 0], [0.05, 0], [0.055, 0.04], [0.045, 0.06], [0.06, L * 0.45], [0.075, L * 0.47], [0.065, L * 0.5], [0.09, L * 0.75], [0.13, L * 0.9], [0.21, L], [0.2, L + 0.02], [0.12, L * 0.9], [0, L * 0.78]], 'marble', 18));
      s.at({ pos: [1.04, 0.64, 0.12], ry: 14, rx: -5 }, () => wheel(s, 0.38, 0.085, 0.08, 8));
      s.piece(() => {
        const m = [0, 1, 2, 3, 4].map((i): V3[] => [0, 1, 2, 3].map((k): V3 => [0.6 + k * 0.115 + 0.012 * Math.sin(i * 2.1), 0.36 + i * 0.1 + 0.015 * Math.sin(k * 3), 0.32 + 0.028 * Math.sin(i * 1.9 + k * 2.3) - k * 0.02]));
        s.sheet(m, 0.04, { k: 0.008 });
        s.slab([0.78, 0.5, 0.24], [0.32, 0.36, 0.12], 0.02, { k: 0.01, rz: 4 });
      }, 0.028);
      s.at({ pos: [0.6, 0.6, 0.42], ry: 6, rx: -12 }, () => {
        arcBand(s, [0, 0], 0, 0.62, 279, 322, 0, 0.05);
        for (let i = 1; i < 9; i++) { const a = ((279 + i * 4.8) * Math.PI) / 180; lath(s, [Math.cos(a) * 0.16, Math.sin(a) * 0.16], [Math.cos(a) * 0.6, Math.sin(a) * 0.6], 0.009, 0.05, 0.056, 'graniteGrey'); }
        arcBand(s, [0, 0], 0.49, 0.5, 280, 321, 0.05, 0.058, 'graniteGrey');
        arcBand(s, [0, 0], 0, 0.075, 0, 360, -0.01, 0.07);
      });
      s.block([1.16, 0.2, 0.26], [0.27, 0.24, 0.2], 'marble', { ry: 12, rz: 4 });
      s.block([1.12, 0.045, 0.26], [0.72, 0.09, 0.42], 'marble', { ry: -3 });
      s.block([0.84, 0.17, 0.16], [0.34, 0.34, 0.16], 'marble');
      // Geometry lifting a ring, set square in the other hand
      roofWoman(s, -2.45, 8, 1, {
        hair: 'bun', head: { yaw: 10, pitch: 2 }, handL: [0.42, 1.8, 0.1], elbowL: [1, -0.6, 0.1], palmL: { palm: [-0.7, 0.2, 0.6], dir: [-0.2, 1, 0.1], curl: 0.75 },
        handR: [-0.3, 1.02, 0.2], elbowR: [-1, -0.3, -0.5], holdR: [0.5, 0.75, 0.3], gripRadius: 0.014,
      }, (c) => {
        const g = c.j.gripR, l = c.j.handL;
        c.s.ring(add(l, [-0.05, 0.13, 0.05]), 0.038, 0.011, [0.3, 0.1, 1], { k: 0.003 });
        for (const [a, b] of [[[-0.12, -0.13, -0.03], [0.17, 0.05, 0.05]], [[0.17, 0.05, 0.05], [0.13, -0.17, 0.06]], [[0.13, -0.17, 0.06], [-0.12, -0.13, -0.03]]] as [V3, V3][]) c.s.limb(add(g, a), add(g, b), 0.014, 0.014, { k: 0.003 });
        sleeveFall(c, -1, 0.75);
        sleeveFall(c, 1, 0.85);
        billow(c, -1, 0.22, 0.82);
      });
      // Geography, arms crossed before her with the dividers, foot on a stone
      roofWoman(s, 2.45, -8, -1, {
        hair: 'bun', head: { yaw: -16, pitch: 6 }, footL: [0.16, 0.2, 0.16], kneeL: [0.25, 0.2, 1],
        handR: [0.13, 1.13, 0.24], elbowR: [-1, -0.4, 0.1], palmR: { palm: [-0.1, -0.7, -0.6], dir: [1, -0.25, 0.1], curl: 0.4 },
        handL: [0.16, 0.95, 0.27], elbowL: [1, -0.1, -0.4], holdL: [-0.4, 0.8, 0.2], gripRadius: 0.014,
      }, (c) => {
        const g = c.j.gripL;
        c.s.slab([0.17, 0.07, 0.17], [0.2, 0.14, 0.26], 0.03, { k: 0.02 });
        for (const q of [[0.1, -0.3, 0.04], [-0.02, -0.31, 0.05]] as V3[]) c.s.limb(add(g, [-0.03, 0.06, 0.0]), add(g, q), 0.013, 0.007, { k: 0.003 });
        sleeveFall(c, -1, 0.9);
        sleeveFall(c, 1, 0.85);
        billow(c, -1, 0.2, 0.42, 6);
      });
    },
  },
  {
    id: 'schweizerhof',
    name: 'Schweizerhof-Brunnen',
    place: 'Schweizerhof, Hofburg, under the arcade',
    artist: 'unknown',
    year: 'unknown',
    about: 'Wall fountain in an arcade bay beside the Schweizertor: a bellied stone trough with canted corners and a double-headed eagle on its front, crowned by a low wrought-iron railing. Inside, water runs from a dragon’s head set in a rock.',
    x: -321.4,
    z: -98.6,
    facing: 134,
    photo: 'schweizerhof',
    clear: 3,
    jets: [{ from: [0.02, 1.27, 0.46], v: [0, 0, 0.35], n: 9 }],
    build: (s) => {
      const st = '#ddd3bf';
      const pl = '#efe3bf';
      const I = 'iron';
      s.tone = st;
      s.nearTris = 110000;
      // one bay of the courtyard arcade: back wall with the vault line, two piers on moulded bases, the low arch
      s.block([0, 2.05, 0.02], [6.2, 4.1, 0.04], '#f0e8d2');
      for (const q of [-1, 1]) {
        s.stack([[1.34, 0.62, 0.3], [1.3, 0.6, 0.05], [1.22, 0.56, 0.06], [1.24, 0.57, 0.05], [1.14, 0.52, 0.05], [1.1, 0.5, 2.0], [1.1, 0.5, 1.33], [1.16, 0.54, 0.1], [1.22, 0.58, 0.08]].map(([w, d, h], n) => ({ w, d, h, m: n > 5 ? pl : n > 4 ? '#e9e0c8' : st })), 0, q * 2.5, 0.27);
      }
      {
        const N = 20;
        const arc = (n: number, r: number): [number, number] => { const a = (n / N) * Math.PI; return [Math.cos(a) * (1.95 + r), 2.5 + Math.sin(a) * (0.78 + r)]; };
        for (let n = 0; n < N; n++) {
          const [a, b, c, d] = [arc(n, 0), arc(n + 1, 0), arc(n + 1, 0.09), arc(n, 0.09)];
          board(s, [a, b, [b[0], 3.84], [a[0], 3.84]], 0.04, 0.47, pl);
          board(s, [a, b, c, d], 0.46, 0.5, '#e6d6a4');
        }
        s.block([0, 3.89, 0.27], [3.9, 0.1, 0.5], st);
        s.block([0, 3.98, 0.28], [3.9, 0.08, 0.54], st);
        const v = (n: number, r: number): [number, number] => { const a = (n / N) * Math.PI; return [Math.cos(a) * (1.5 + r), 2.05 + Math.sin(a) * (0.95 + r)]; };
        for (let n = 0; n < N; n++) board(s, [v(n, 0), v(n + 1, 0), v(n + 1, 0.05), v(n, 0.05)], 0.04, 0.065, '#ddd2b6');
      }
      s.block([0.02, 1.86, 0.05], [0.2, 0.13, 0.03], '#4a3a2a');
      // trough: stepped plinth, waisted body swelling below the rim, front corners cut
      const [W, D, C] = [1.5, 1.14, 0.44];
      const O = (o: number): O2 => { const c = C + o * 0.41; return [[-W - o, 0.04], [-W - o, D + o - c], [-W - o + c, D + o], [W + o - c, D + o], [W + o, D + o - c], [W + o, 0.04]]; };
      const prof: Array<[number, number]> = [[0, 0], [0.14, 0], [0.15, -0.015], [0.31, -0.02], [0.33, 0.005], [0.365, 0], [0.39, -0.03], [0.42, -0.055], [0.52, -0.085], [0.62, -0.085], [0.71, -0.055], [0.78, -0.03], [0.83, -0.045], [0.86, -0.075], [0.9, -0.07], [0.93, -0.02], [0.945, 0.005], [0.985, 0.005], [1, -0.01]];
      const ledge = 0.17;
      const inner = O(-ledge);
      for (let n = 1; n < prof.length; n++) {
        const [a, b] = [O(prof[n - 1][1]), O(prof[n][1])];
        for (let e = 0; e < 5; e++) s.frustum([a[e], a[e + 1], inner[e + 1], inner[e]], [b[e], b[e + 1], inner[e + 1], inner[e]], prof[n - 1][0], prof[n][0], st, n === prof.length - 1);
      }
      s.water(inner, 0.87);
      /** front of the trough at height y */
      const face = (y: number) => {
        for (let n = 1; n < prof.length; n++) if (y <= prof[n][0]) return D + prof[n - 1][1] + ((y - prof[n - 1][0]) / (prof[n][0] - prof[n - 1][0])) * (prof[n][1] - prof[n - 1][1]);
        return D;
      };
      // rock with the dragon's head spouting
      s.piece(() => {
        const r = '#ac9466';
        s.slab([0.02, 1.14, 0.24], [0.6, 0.72, 0.3], 0.05, { m: r, k: 0.02, rz: 2 });
        for (const [x, y, z, w, h, d, a] of [[-0.2, 1.42, 0.28, 0.26, 0.2, 0.26, 12], [0.14, 1.44, 0.26, 0.34, 0.17, 0.26, -7], [-0.24, 1.1, 0.33, 0.18, 0.44, 0.2, -5], [0.24, 1.12, 0.33, 0.2, 0.4, 0.2, 8], [0.0, 0.98, 0.36, 0.42, 0.26, 0.2, 3], [-0.3, 0.9, 0.36, 0.3, 0.2, 0.26, 14], [0.3, 0.9, 0.35, 0.28, 0.2, 0.26, -12]])
          s.slab([x, y, z], [w, h, d], 0.035, { m: x > 0 ? '#bba576' : r, k: 0.018, rz: a, ry: a * 2 });
        for (const [x, y, a] of [[-0.12, 1.33, 14], [0.1, 1.05, -20], [0.2, 1.3, 30]]) s.slab([x, y, 0.44], [0.3, 0.018, 0.05], 0.008, { cut: true, k: 0.012, rz: a });
      }, 0.024);
      s.piece(() => {
        const o = { m: 'bronze', k: 0.008 };
        s.limb([0.02, 1.34, 0.36], [0.02, 1.32, 0.44], 0.058, 0.052, o);
        s.limb([0.02, 1.31, 0.42], [0.02, 1.285, 0.48], 0.045, 0.036, o);
        for (const q of [-1, 1]) {
          s.limb([0.02 + q * 0.035, 1.37, 0.4], [0.02 + q * 0.055, 1.42, 0.38], 0.018, 0.007, o);
          s.ball([0.02 + q * 0.03, 1.345, 0.47], 0.015, o);
          s.tube([[0.02 + q * 0.05, 1.34, 0.4], [0.02 + q * 0.075, 1.31, 0.42], [0.02 + q * 0.06, 1.28, 0.43]], 0.012, o);
        }
        s.limb([0.02, 1.262, 0.45], [0.02, 1.25, 0.47], 0.03, 0.028, { m: 'bronze', k: 0.006 });
      }, 0.0125);
      // double-headed eagle under one crown, wings raised, the shield on its breast, feet spread on the plinth
      s.piece(() => {
        const R = (x: number, y: number, d = 0): V3 => [x, y, face(Math.max(0, Math.min(1, y))) + d];
        const o = { k: 0.008 };
        // tail fan standing on the ground
        for (let n = -4; n <= 4; n++) s.tube([R(n * 0.012, 0.27, 0.035), R(n * 0.026, 0.13, 0.05), R(n * 0.037, 0.022, 0.045)], [0.03, 0.026, 0.02], o);
        s.limb(R(0, 0.68, 0.06), R(0, 0.36, 0.075), 0.082, 0.105, { k: 0.02, squash: [[0, 0, 1], 0.75] });
        for (const q of [-1, 1]) {
          const Q = (x: number, y: number, d = 0) => R(q * x, y, d);
          // necks parting, heads turned outward with open hooked beaks
          s.tube([Q(0.035, 0.6, 0.075), Q(0.07, 0.715, 0.09), Q(0.13, 0.795, 0.08)], [0.07, 0.052, 0.04], { k: 0.012 });
          s.ell(Q(0.155, 0.805, 0.085), [0.048, 0.036, 0.036], { k: 0.014 });
          s.tube([Q(0.18, 0.812, 0.085), Q(0.225, 0.803, 0.08), Q(0.252, 0.778, 0.075)], [0.025, 0.019, 0.009], o);
          s.tube([Q(0.18, 0.787, 0.08), Q(0.226, 0.774, 0.075)], [0.016, 0.008], o);
          s.ball(Q(0.16, 0.818, 0.12), 0.009, { k: 0.002 });
          for (let i = 0; i < 6; i++) for (let n = 0; n < 3; n++) { const [x, y] = [0.018 + n * 0.034 + Math.max(0, i - 2) * 0.017 + (i % 2) * 0.012, 0.535 + i * 0.038 - n * 0.008]; s.ell(Q(x, y, 0.142 - n * 0.016 - Math.abs(x - i * 0.012) * 0.12), [0.017, 0.023, 0.012], { k: 0.003 }); }
          // wing: arm, long primaries fanned from tip to flank, two rows of coverts over them
          const root: V2 = [0.13, 0.6];
          const tips: V2[] = [[0.485, 0.815], [0.5, 0.735], [0.493, 0.65], [0.465, 0.565], [0.415, 0.485], [0.345, 0.415], [0.265, 0.36], [0.2, 0.33]];
          s.sheet([0, 0.35, 0.7, 0.97].map((u) => tips.map(([x, y]) => Q(root[0] + (x - root[0]) * u, root[1] + (y - root[1]) * u, 0.022))), 0.036, { k: 0.01 });
          tips.forEach(([x, y], n) => {
            const at = (u: number, d: number) => Q(root[0] + (x - root[0]) * u, root[1] + (y - root[1]) * u + (n < 5 ? Math.sin(u * Math.PI) * -0.018 : 0), d);
            s.tube([at(0.35, 0.03), at(0.7, 0.036), at(1, 0.028)], [0.036, 0.043, 0.032], { ...o, k: 0.004, squash: [[0, 0, 1], 0.62] });
            if (n < 7) s.tube([at(0.24, 0.054), at(0.45, 0.06), at(0.7, 0.056)], [0.03, 0.036, 0.026], { ...o, k: 0.004, squash: [[0, 0, 1], 0.62] });
          });
          for (let n = 0; n < 5; n++) { const [x, y] = tips[n + 1]; s.tube([Q(root[0] + (x - root[0]) * 0.12, root[1] + 0.03 + (y - root[1]) * 0.12, 0.07), Q(root[0] + (x - root[0]) * 0.42, root[1] + 0.02 + (y - root[1]) * 0.42, 0.072)], [0.03, 0.024], { ...o, k: 0.004, squash: [[0, 0, 1], 0.7] }); }
          s.tube([Q(0.12, 0.62, 0.06), Q(0.175, 0.68, 0.07), Q(0.25, 0.7, 0.066), Q(0.37, 0.745, 0.055), Q(0.485, 0.825, 0.04)], [0.036, 0.04, 0.036, 0.03, 0.02], { k: 0.012 });
          // feathered thigh, shank, three toes and a spur
          s.limb(Q(0.13, 0.34, 0.05), Q(0.19, 0.235, 0.055), 0.058, 0.042, { k: 0.015 });
          for (let n = 0; n < 4; n++) s.ell(Q(0.125 + n * 0.022, 0.325 - n * 0.032, 0.105 - n * 0.006), [0.02, 0.024, 0.012], { k: 0.004 });
          s.limb(Q(0.19, 0.24, 0.05), Q(0.31, 0.165, 0.045), 0.027, 0.02, o);
          for (const [x, y] of [[0.435, 0.165], [0.42, 0.13], [0.37, 0.115]]) s.tube([Q(0.31, 0.165, 0.04), Q((0.31 + x) / 2 + 0.01, (0.165 + y) / 2 + 0.018, 0.045), Q(x, y, 0.03)], [0.018, 0.017, 0.008], { k: 0.005 });
          s.limb(Q(0.3, 0.165, 0.04), Q(0.262, 0.135, 0.035), 0.014, 0.007, { k: 0.005 });
          // ribbon of the crown curling back
          s.tube([Q(0.12, 0.855, 0.05), Q(0.16, 0.89, 0.06), Q(0.215, 0.9, 0.055), Q(0.25, 0.885, 0.05), Q(0.232, 0.862, 0.05)], [0.018, 0.02, 0.021, 0.018, 0.013], o);
        }
        // shield with a bar across
        s.slab(R(0, 0.415, 0.15), [0.208, 0.16, 0.05], 0.018, { k: 0.004 });
        s.ell(R(0, 0.335, 0.145), [0.104, 0.075, 0.027], { k: 0.004 });
        s.slab(R(0, 0.385, 0.174), [0.2, 0.062, 0.016], 0.006, { k: 0.002 });
        // crown: band, five leaves, arches
        s.sheet([[-0.13, -0.065, 0, 0.065, 0.13].map((x) => R(x, 0.845 + 0.02 * Math.cos(x * 12), 0.05 + 0.035 * Math.cos(x * 11))), [-0.145, -0.07, 0, 0.07, 0.145].map((x) => R(x, 0.965, 0.045 + 0.035 * Math.cos(x * 10)))], 0.05, { k: 0.008 });
        s.tube([-0.135, -0.07, 0, 0.07, 0.135].map((x) => R(x, 0.852 + 0.02 * Math.cos(x * 12), 0.075 + 0.035 * Math.cos(x * 11))), 0.017, { k: 0.004 });
        for (let n = -2; n <= 2; n++) { const x = n * 0.056; s.tube([R(x, 0.875, 0.08 + 0.035 * Math.cos(x * 11)), R(x * 1.05, 0.93, 0.085 + 0.035 * Math.cos(x * 11)), R(x * 1.08, 0.97, 0.075 + 0.03 * Math.cos(x * 11))], [0.012, 0.017, 0.009], { k: 0.004 }); }
        s.limb(R(-0.1, 0.975, 0.045), R(0.1, 0.975, 0.045), 0.034, 0.034, { k: 0.012 });
      }, 0.0115);
      // wrought-iron railing: spear posts and knob posts in turn, ogees, scrolls, rosettes and sprigs between them
      const iron = { m: I, k: 0.003 };
      const post = (x: number, spear: boolean) => {
        if (spear) {
          s.limb([x, 0, 0], [x, 0.15, 0], 0.02, 0.018, iron);
          s.limb([x, 0.15, 0], [x, 0.59, 0], 0.014, 0.012, iron);
          for (const [y, r] of [[0.02, 0.03], [0.155, 0.03], [0.5, 0.024], [0.585, 0.02]]) s.drum([x, y - 0.012, 0], [x, y + 0.012, 0], r, iron);
          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.tube([[x, 0.615, 0], [x + dx * 0.022, 0.632, dz * 0.022], [x + dx * 0.038, 0.624, dz * 0.038]], [0.012, 0.011, 0.007], iron);
          s.limb([x, 0.62, 0], [x, 0.7, 0], 0.018, 0.0065, iron);
        } else {
          s.limb([x, 0, 0], [x, 0.15, 0], 0.012, 0.012, iron);
          s.drum([x, 0.142, 0], [x, 0.162, 0], 0.024, iron);
          s.limb([x, 0.15, 0], [x, 0.37, 0], 0.0095, 0.008, iron);
          s.limb([x, 0.4, 0], [x, 0.57, 0], 0.013, 0.0095, iron);
          for (const q of [-1, 1]) s.tube([[x, 0.4, 0], [x + q * 0.028, 0.425, 0], [x + q * 0.042, 0.41, 0]], [0.012, 0.011, 0.007], iron);
          s.drum([x, 0.56, 0], [x, 0.578, 0], 0.024, iron);
          s.ball([x, 0.607, 0], 0.03, iron);
          s.ball([x, 0.638, 0], 0.015, iron);
        }
      };
      const rosette = (x: number, y: number, r: number) => {
        for (let n = 0; n < 5; n++) { const a = n * 1.2566 + 0.3; s.ell([x + Math.sin(a) * r * 0.58, y + Math.cos(a) * r * 0.58, 0.004], [r * 0.44, r * 0.44, 0.011], { m: I, k: 0.002 }); }
        s.ball([x, y, 0.012], r * 0.28, { m: I, k: 0.002 });
      };
      /** half a panel: u runs from the spear post (0) to the knob post (0.36) */
      const half = (x0: number, q: Side, k: number) => {
        const L = (pts: Array<[number, number]>, r = 0.0095) => s.tube(spline(pts.map(([u, y]): V3 => [x0 + q * u * k, y, 0]), 3), r, iron);
        L([[0.35, 0.555], [0.31, 0.485], [0.23, 0.42], [0.17, 0.355], [0.09, 0.255], [0.04, 0.15], [0.03, 0.01]]);
        L([[0.23, 0.42], [0.212, 0.5], [0.165, 0.56], [0.095, 0.57], [0.03, 0.535]]);
        L([[0.02, 0.5], [0.075, 0.515], [0.135, 0.505], [0.15, 0.455], [0.105, 0.42], [0.065, 0.45], [0.09, 0.483], [0.112, 0.462]]);
        L([[0.02, 0.44], [0.07, 0.41], [0.15, 0.425], [0.215, 0.425]], 0.0085);
        L([[0.03, 0.3], [0.04, 0.37], [0.085, 0.39], [0.12, 0.355], [0.095, 0.315], [0.06, 0.34], [0.085, 0.36]], 0.0085);
        L([[0.02, 0.15], [0.07, 0.05], [0.17, 0.012], [0.28, 0.035], [0.345, 0.14]]);
        L([[0.27, 0.23], [0.225, 0.215], [0.15, 0.205], [0.1, 0.145], [0.13, 0.065], [0.2, 0.045], [0.265, 0.08], [0.272, 0.15], [0.225, 0.2]], 0.0085);
        rosette(x0 + q * 0.186 * k, 0.13, 0.05);
        L([[0.352, 0.16], [0.335, 0.25], [0.29, 0.31], [0.262, 0.34]], 0.0075);
        L([[0.345, 0.2], [0.31, 0.265], [0.285, 0.25]], 0.008);
        rosette(x0 + q * 0.262 * k, 0.345, 0.042);
      };
      const run = (a: [number, number], b: [number, number], ry: number, n: number, ends: [boolean, boolean]) =>
        s.at({ pos: [(a[0] + b[0]) / 2, 1, (a[1] + b[1]) / 2], ry }, () => s.piece(() => {
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let i = 0; i <= n; i++) {
            const x = -l / 2 + (i * l) / n;
            if ((i || ends[0]) && (i < n || ends[1])) post(x, true);
            if (i < n) { post(x + l / n / 2, false); half(x, 1, l / n / 0.72); }
            if (i) half(x, -1, l / n / 0.72);
          }
        }, 0.0125));
      const r = O(-0.075);
      run(r[2], r[3], 0, 3, [true, true]);
      run(r[1], r[2], -45, 1, [true, false]);
      run(r[3], r[4], 45, 1, [false, true]);
      run([r[0][0], 0.09], r[1], -90, 1, [true, false]);
      run(r[4], [r[5][0], 0.09], 90, 1, [false, true]);
    },
  },
);
