import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe, letter, measure } from '../letters.ts';

type P2 = [number, number];
type Pt = (x: number, y: number, z: number) => V3;
type Side = 1 | -1;
const RAD = Math.PI / 180;
const rotY = (p: V3, deg: number): V3 => {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  return [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]];
};

// ------------------------------------------------------------------ masonry
/** outline (front, right, back, left) moved outward by d, corners kept sharp */
const offset = (p: P2[], d: number): P2[] => p.map((q, i) => {
  const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length];
  const n = (u: P2, v: P2) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; };
  const m = n(a, q), o = n(q, b), k = d / Math.max(0.3, 1 + m[0] * o[0] + m[1] * o[1]);
  return [q[0] + (m[0] + o[0]) * k, q[1] + (m[1] + o[1]) * k];
});
const rect = (w: number, z0: number, z1: number): P2[] => [[-w, z1], [w, z1], [w, z0], [-w, z0]];
/** profile of [projection, height, tone of the face below] */
type Prof = Array<[number, number, string?]>;
function moulded(s: Sculpt, line: P2[], prof: Prof, m: string) {
  for (let i = 1; i < prof.length; i++) s.frustum(offset(line, prof[i - 1][0]), offset(line, prof[i][0]), prof[i - 1][1], prof[i][1], prof[i][2] ?? m, i === prof.length - 1);
}
/** the same profile turned round the origin at radius r */
function turned(s: Sculpt, r: number, prof: Prof, m: string, seg = 56) {
  for (let i = 1; i < prof.length; i++) s.lathe([[r + prof[i - 1][0], prof[i - 1][1]], [r + prof[i][0], prof[i][1]]], prof[i][2] ?? m, seg);
}
/** flat convex plate in the xy plane, z0..z1 thick */
const board = (s: Sculpt, pts: P2[], z0: number, z1: number, m?: string) => s.at({ rx: 90 }, () => { const o = pts.map(([x, y]): P2 => [x, -y]); s.frustum(o, o, z0, z1, m); });
/** lath from a to b in the xy plane, w0 wide at a and w1 at b */
const lath = (s: Sculpt, a: P2, b: P2, w0: number, z0: number, z1: number, m?: string, w1 = w0) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [nx, ny] = [-(b[1] - a[1]) / L / 2, (b[0] - a[0]) / L / 2];
  board(s, [[a[0] + nx * w0, a[1] + ny * w0], [a[0] - nx * w0, a[1] - ny * w0], [b[0] - nx * w1, b[1] - ny * w1], [b[0] + nx * w1, b[1] + ny * w1]], z0, z1, m);
};
/** curved band between radii r0, r1 and angles a0, a1 (degrees, 0 = +x) in the xy plane */
const arcBand = (s: Sculpt, c: P2, r0: number, r1: number, a0: number, a1: number, z0: number, z1: number, m?: string, step = 15) => {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / step));
  const p = (r: number, i: number): P2 => { const a = (a0 + ((a1 - a0) * i) / n) * RAD; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) board(s, r0 > 0 ? [p(r0, i), p(r1, i), p(r1, i + 1), p(r0, i + 1)] : [c, p(r1, i), p(r1, i + 1)], z0, z1, m);
};
/** part of a round wall: angles in degrees, 0 = front, 90 = own left */
const bow = (s: Sculpt, r0: number, r1: number, a0: number, a1: number, y0: number, y1: number, m: string, n = 8) => {
  const p = (r: number, i: number): P2 => { const a = (a0 + ((a1 - a0) * i) / n) * RAD; return [Math.sin(a) * r, Math.cos(a) * r]; };
  for (let i = 0; i < n; i++) { const q = [p(r0, i), p(r1, i), p(r1, i + 1), p(r0, i + 1)]; s.frustum(q, q, y0, y1, m); }
};

// ------------------------------------------------------------------ figures
/** H: head frame at life size, T: torso frame (own left, up, front) from the pelvis, F: the figure's front surface at torso (x, y), lifted by d */
type Fig = { s: Sculpt; j: Joints; H: Pt; T: Pt; F: (x: number, y: number, d?: number) => V3 };
const axes = (o: V3, X: V3, Y: V3, Z: V3): Pt => (x, y, z) => add(o, add(add(mul(X, x), mul(Y, y)), mul(Z, z)));
/** a figure as one piece of `cell` (world metres), dressed by `extra` */
function figure(s: Sculpt, cell: number, o: HumanOpt, extra: (c: Fig) => void = () => {}) {
  return s.piece(() => {
    const j = human(s, o);
    const X = norm(sub(j.shoulderL, j.shoulderR));
    const Z = norm(cross(X, norm(sub(j.neck, j.pelvis))));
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
const cloth = (c: Fig, rails: V3[][], o: DrapeOpt = {}, k = 0.75) => c.s.detail(() => drape(c.s, rails, { thick: 0.044, top: 0.4, hem: 0.02, ...o }), (c.s.cell ?? 0.04) * k, 0.8);
/** rails run from own right to own left as seen on side 1; for side -1 they are mirrored */
const flip = (sg: Side, g: V3[][]): V3[][] => (sg > 0 ? g : g.map((r) => r.map(([x, y, z]): V3 => [-x, y, z]).reverse()));
/** point down the arm: 0 shoulder, 1 elbow, 2 wrist */
const onArm = (j: Joints, sg: Side, t: number): V3 => {
  const [S, E, A] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
  return t < 1 ? lerp(S, E, t) : lerp(E, A, t - 1);
};
/** loose sleeve from the shoulder to arm point t */
function sleeve(c: Fig, sg: Side, t: number, r0: number, r1: number, o: DrapeOpt = {}) {
  const path = [0, 0.33, 0.66, 1].map((q) => onArm(c.j, sg, q * t));
  cloth(c, path.map((p, i) => {
    const d = norm(sub(path[Math.min(3, i + 1)], path[Math.max(0, i - 1)]));
    const f = norm(sub([0, 0, 1], mul(d, d[2])));
    const S = cross(d, f), r = r0 + ((r1 - r0) * i) / 3;
    return Array.from({ length: 12 }, (_, k): V3 => add(p, add(mul(S, -Math.sin((k / 6) * Math.PI) * r), mul(f, Math.cos((k / 6) * Math.PI) * r))));
  }), { closed: true, folds: 6, amp: 0.018, fall: 0.4, thick: 0.038, ...o });
}
/** rolled edge of a mantle */
const roll = (c: Fig, pts: V3[], r: number, n = 5) => {
  const p = spline(pts, 5);
  c.s.tube(p, p.map((_, i) => r * (0.7 + 0.5 * Math.sin((i / (p.length - 1)) * 3.1))), { k: 0.014, folds: { n, amp: r * 0.28, twist: 3 } });
};
/** wing of three rows of feathers: root, direction of the leading edge, direction the feathers fall, span, feather length factor */
function feathers(s: Sculpt, root: V3, dir: V3, fall: V3, span: number, n = 8, long = 1, m?: string, wide = 1) {
  const [d, f] = [norm(dir), norm(fall)];
  const out = norm(cross(d, f));
  const arch = (t: number): V3 => add(add(root, mul(d, span * t)), mul(f, -span * 0.2 * Math.sin(t * 2.6)));
  for (const [row, L, lift] of [[0, 0.62, 0], [1, 0.4, 0.028], [2, 0.22, 0.052]] as const)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const a = add(arch(t), mul(out, (lift + 0.009 * (i % 2)) * span * 2));
      const l = span * long * L * (0.55 + 0.75 * t);
      const e = add(a, add(mul(f, l), mul(d, (l / long ** 2) * (0.12 + 0.7 * t * t))));
      s.tube(spline([a, add(lerp(a, e, 0.5), mul(out, 0.02 * span)), e], 2), [0.055, 0.068, 0.07, 0.065, 0.045].map((v) => v * span * wide * (row === 0 ? 1.05 : 0.95)), { m, k: 0.0025, squash: [out, 0.5] });
    }
  s.tube([arch(0), arch(0.3), arch(0.65), arch(1)], [0.075, 0.085, 0.07, 0.045].map((v) => v * span), { m, k: 0.012 });
}
/** long curling leaf from p: d = where it sets off, u = where its tip bends to */
const frond = (s: Sculpt, p: V3, d: V3, u: V3, L: number, r: number, side: V3, m?: string) =>
  s.tube(spline([p, add(p, mul(d, L * 0.45)), add(add(p, mul(d, L * 0.8)), mul(u, L * 0.18)), add(add(p, mul(d, L * 0.95)), mul(u, L * 0.42))], 3), [0.7, 0.95, 1.1, 1.15, 1.1, 1, 0.85, 0.65, 0.45, 0.22].map((v) => v * r), { m, k: 0.006, squash: [side, 1.7] });

// ------------------------------------------------------------------ Vermählungsbrunnen
const WALL = '#b5a998', PALE = '#cdc4b5', SHEET = '#445850', MARBLE = '#c9c6bd', BLACK = '#31383a', URN = '#2c4239';
/** columns [x, z] of the baldachin and the way their piers run; the back pair stands closer together */
const PIERS: Array<{ c: P2; d: P2 }> = [
  { c: [2.0, 1.9], d: [0.794, 0.608] }, { c: [-2.0, 1.9], d: [-0.794, 0.608] },
  { c: [-1.66, -1.9], d: [-0.778, -0.628] }, { c: [1.66, -1.9], d: [0.778, -0.628] },
];
const DRUM = 2.2;
const BASE: Prof = [[0.14, 0], [0.14, 1.42, PALE], [0.17, 1.44, PALE], [0.17, 1.6, PALE], [0.13, 1.69], [0.04, 1.78], [0.02, 1.82], [0, 1.84]];
const DIE: Prof = [[0, 1.84], [0, 3.3], [0.03, 3.32], [0.03, 3.37], [0.09, 3.43], [0.1, 3.5], [0.2, 3.56], [0.23, 3.6], [0.23, 3.68], [0.25, 3.7, SHEET], [0.25, 3.73, SHEET]];
const TOP = 3.73;

/** footprint in the plan, d wider than the basin rims: two round basins, a bowed balustrade in front and behind */
const frontBow = (x: number) => 5.0 - 0.115 * x * x;
const backBow = (x: number) => -(4.05 - 0.07 * x * x);
const plan = (d: number): P2[] => Array.from({ length: 110 }, (_, i): P2 => {
  const a = (i / 110) * 2 * Math.PI;
  const [c, z] = [Math.sin(a), Math.cos(a)];
  for (let r = 9; r > 0; r -= 0.02) {
    const [px, pz] = [c * r, z * r];
    if (Math.hypot(Math.abs(px) - 4.77, pz) < 2.4 + d || (Math.abs(px) < 4.3 + d * 0.5 && pz < frontBow(px) + 0.2 + d && pz > backBow(px) - 0.2 - d)) return [px, pz];
  }
  return [0, 0];
});

/** ram-headed urn on lion paws, 0.9 m high */
function ramUrn(s: Sculpt) {
  const P: P2[] = [[0.12, 0.14], [0.2, 0.17], [0.33, 0.27], [0.395, 0.39], [0.4, 0.46], [0.34, 0.54], [0.22, 0.57]];
  const o = (r: number, k: number): P2[] => Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 6.2832, q = r * (1 - k * [0.11, 0.03, 0, 0.03][i % 4]); return [Math.sin(a) * q, Math.cos(a) * q]; });
  for (let i = 1; i < P.length; i++) s.frustum(o(P[i - 1][0], i > 1 && i < 7 ? 1 : 0.3), o(P[i][0], i < 6 ? 1 : 0.3), P[i - 1][1], P[i][1], URN, false);
  s.lathe([[0.2, 0.55], [0.19, 0.62], [0.24, 0.68], [0.25, 0.71], [0.13, 0.76], [0.1, 0.78], [0, 0.78]], URN, 20);
  s.lathe([[0.1, 0.775], [0.105, 0.8], [0.06, 0.82], [0.055, 0.87], [0, 0.92]], 'gold', 12);
  s.lathe([[0.15, 0], [0.1, 0.08], [0.14, 0.15]], URN, 12);
  s.piece(() => {
    const g = { m: 'gold', k: 0.008 };
    const rim: V3[] = Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 6.2832; return [Math.sin(a) * 0.36, 0.545 - 0.02 * Math.abs(Math.sin(a * 2)), Math.cos(a) * 0.36]; });
    s.tube(rim, 0.026, { ...g, bump: { size: 0.04, amp: 0.01 } });
    for (let i = 0; i < 4; i++) s.at({ ry: 45 + i * 90 }, () => {
      // ram: brow, muzzle hanging down, horns curling past the cheeks
      s.limb([0, 0.56, 0.36], [0, 0.42, 0.47], 0.06, 0.036, g);
      s.ball([0, 0.57, 0.37], 0.066, g);
      for (const x of [-1, 1]) {
        s.tube(spline([[x * 0.03, 0.62, 0.38], [x * 0.1, 0.63, 0.33], [x * 0.13, 0.55, 0.32], [x * 0.1, 0.49, 0.38], [x * 0.075, 0.53, 0.42]], 3), [0.034, 0.034, 0.033, 0.032, 0.031, 0.029, 0.027, 0.025, 0.022, 0.02, 0.018, 0.015, 0.012], { ...g, bump: { size: 0.03, amp: 0.004, wave: true } });
        s.ball([x * 0.035, 0.55, 0.42], 0.012, { m: '#6b4a12', k: 0.002 });
      }
      // paw and shank under the bowl
      s.tube([[0, 0.2, 0.16], [0, 0.17, 0.26], [0, 0.08, 0.27], [0, 0.035, 0.3]], [0.026, 0.036, 0.026, 0.034], g);
      for (const t of [-1, 0, 1]) s.limb([t * 0.026, 0.03, 0.31], [t * 0.034, 0.018, 0.365], 0.021, 0.016, { ...g, k: 0.004 });
    });
  }, 0.021);
}

/** Corinthian capital in dark bronze on a shaft of radius r, from y0, 0.9 m high */
function corinthian(s: Sculpt, r: number, y0: number) {
  s.lathe([[r, y0], [r * 1.12, y0 + 0.03], [r * 1.02, y0 + 0.07], [r * 1.02, y0 + 0.5], [r * 1.35, y0 + 0.76], [0, y0 + 0.76]], BLACK, 20);
  const q = r * 1.75, e = r * 1.3;
  const ab: P2[] = [];
  for (let i = 0; i < 4; i++) for (const [u, w] of [[-q, q], [-q * 0.5, e * 1.06], [0, e], [q * 0.5, e * 1.06]]) { const p = rotY([u, 0, w], i * 90); ab.push([p[0], p[2]]); }
  s.frustum(ab, offset(ab, 0.03), y0 + 0.8, y0 + 0.9, BLACK);
  s.piece(() => {
    const m = { m: BLACK, k: 0.008 };
    for (const [n, off, y1, L] of [[8, 0, 0.36, 0.09], [8, 22.5, 0.6, 0.12]]) for (let i = 0; i < n; i++) s.at({ ry: off + (i * 360) / n }, () => {
      const pts = spline([[0, y0 + 0.05, r * 1.02], [0, y0 + y1 * 0.6, r * 1.14], [0, y0 + y1, r * 1.2 + L * 0.5], [0, y0 + y1 - 0.02, r * 1.2 + L * 1.1], [0, y0 + y1 - 0.09, r * 1.2 + L]], 2);
      s.tube(pts, [0.05, 0.056, 0.058, 0.055, 0.05, 0.042, 0.036, 0.03, 0.024], { ...m, squash: [[0, 0, 1], 0.55], folds: { n: 7, amp: 0.008 } });
    });
    for (let i = 0; i < 4; i++) s.at({ ry: 45 + i * 90 }, () => {
      const c: V3 = [0, y0 + 0.7, q * 1.2];
      s.tube(spline([[0, y0 + 0.42, r * 1.1], [0, y0 + 0.62, r * 1.45], [0, y0 + 0.77, q * 1.05]], 3), [0.028, 0.03, 0.032, 0.034, 0.036, 0.038, 0.04], m);
      s.tube(Array.from({ length: 12 }, (_, k): V3 => { const a = 1.9 - k * 0.6, R = 0.085 * (1 - k * 0.065); return [0, c[1] + Math.sin(a) * R, c[2] + Math.cos(a) * R]; }), Array.from({ length: 12 }, (_, k) => 0.032 - k * 0.0012), m);
    });
    for (let i = 0; i < 4; i++) s.at({ ry: i * 90 }, () => { for (let k = 0; k < 5; k++) s.ball([Math.cos(k * 1.257) * 0.045, y0 + 0.83 + Math.sin(k * 1.257) * 0.045, e * 1.08], 0.03, m); });
  }, 0.036);
}

/** two putti with garlands among clouds in a framed panel 0.5 x 1.1 m, wall at z = 0 */
function puttoPanel(s: Sculpt, v: number) {
  const f = '#b0a594', g = '#a89582', w = 0.27, h = 0.56;
  s.block([0, 0, -0.01], [w * 2, h * 2, 0.03], g);
  for (const q of [-1, 1]) { s.block([q * w, 0, 0.012], [0.04, h * 2 + 0.04, 0.05], f); s.block([0, q * h, 0.012], [w * 2, 0.04, 0.05], f); }
  const sg = v % 2 ? 1 : -1;
  s.piece(() => {
    const o = { m: MARBLE, k: 0.012 };
    for (const [x, y, r] of [[0.02, -0.33, 0.15], [-0.1, -0.24, 0.1], [0.12, -0.2, 0.1], [0.04, -0.46, 0.1], [0.15, 0.06, 0.08], [-0.12, 0.3, 0.06]]) s.ell([sg * x, y, 0.0], [r, r * 0.75, 0.035], { m: g, k: 0.02 });
    s.at({ pos: [sg * -0.05, -0.28, 0.02], ry: sg * 35, scale: 0.44 }, () => human(s, { child: true, tone: MARBLE, hair: 'curly', face: false, girth: 1.15, pelvis: [0, 0.42, 0], lean: 6, footL: [0.12, 0.08, 0.32], footR: [-0.1, -0.04, 0.12], kneeL: [0.3, 0.5, 1], handL: [0.22, 0.86, 0.3], handR: [-0.12, 0.8, 0.34], head: { yaw: sg * 20, pitch: 14 } }));
    s.at({ pos: [sg * 0.1, -0.06, 0.0], ry: sg * -25, scale: 0.42 }, () => human(s, { child: true, tone: MARBLE, hair: 'curly', face: false, girth: 1.15, pelvis: [0, 0.4, 0], footL: [0.12, 0.05, 0.05], footR: [-0.1, 0.1, 0.2], handL: [0.2, 0.85, 0.2], handR: [-0.3, 0.78, 0.22], head: { yaw: -sg * 25, pitch: 10 } }));
    for (let i = 0; i < 3; i++) s.ell([sg * (-0.17 - i * 0.012), 0.06 - i * 0.045, 0.03], [0.065, 0.02, 0.014], { ...o, rz: sg * (30 + i * 12) });
    for (const [x, y] of [[0.05, 0.12], [0.1, 0.05], [0.03, 0.0], [-0.12, -0.16], [0.0, -0.36], [0.07, -0.38], [-0.04, 0.38]]) { s.ring([sg * x, y, 0.06], 0.024, 0.012, [0, 0, 1], o); s.ball([sg * x, y, 0.065], 0.012, o); }
    // cherub's head peeping from the cloud
    s.ball([sg * (v % 3 ? 0.0 : 0.1), -0.43, 0.035], 0.058, o);
    for (const q of [-1, 1]) for (let i = 0; i < 2; i++) s.ell([sg * (v % 3 ? 0.0 : 0.1) + q * (0.075 + i * 0.01), -0.45 - i * 0.03, 0.025], [0.05, 0.02, 0.014], { ...o, rz: q * (20 - i * 30) });
  }, 0.0155);
}

/** scenes on the round wall; at(x, y, turn, scale) stands a figure x metres along the wall */
function scene(s: Sculpt, deg: number, kind: 'nativity' | 'magi' | 'presentation') {
  const bg = '#beb6a8', w = 28;
  bow(s, DRUM - 0.05, DRUM + 0.012, deg - w, deg + w, 1.99, 3.12, bg, 10);
  for (const q of [-1, 1]) bow(s, DRUM - 0.05, DRUM + 0.05, deg + q * w - 0.7, deg + q * w + 0.7, 1.97, 3.16, WALL, 1);
  bow(s, DRUM - 0.05, DRUM + 0.05, deg - w, deg + w, 3.11, 3.16, WALL, 10);
  bow(s, DRUM - 0.05, DRUM + 0.05, deg - w, deg + w, 1.96, 2.01, WALL, 10);
  const on = (x: number, y: number, fn: () => void, out = 0) => { const a = deg + (x / DRUM) / RAD; s.at({ pos: [Math.sin(a * RAD) * (DRUM + out), y, Math.cos(a * RAD) * (DRUM + out)], ry: a }, fn); };
  const at = (x: number, y: number, ry: number, o: HumanOpt, h = 0.72, out = 0.03) => on(x, y, () => s.at({ ry, scale: h / 1.8 }, () => s.piece(() => human(s, { tone: MARBLE, dress: 'robe', face: false, ...o }), 0.0195)), out);
  const kneel = (sg: number): HumanOpt => ({ dress: 'tunic', hem: 0.25, pelvis: [0, 0.52, 0], footL: [0.12, 0.07, -0.42], footR: [-0.12, 0.1, 0.34], kneeL: [0.1, -1, 0.4], kneeR: [-0.1, 0.6, 1], lean: 12 * sg });
  const sit: HumanOpt = { pelvis: [0, 0.62, 0], footL: [0.12, 0.07, 0.4], footR: [-0.12, 0.07, 0.46] };
  const child = (x: number, y: number, ry: number, o: HumanOpt) => on(x, y, () => s.at({ ry, scale: 0.24 }, () => s.piece(() => human(s, { child: true, tone: MARBLE, face: false, ...o }), 0.014)), 0.12);
  const F = 2.03;
  if (kind === 'nativity') {
    on(0.1, 2.1, () => s.piece(() => {
      for (const x of [-1, 1]) { s.limb([x * 0.16, -0.05, 0.08], [x * -0.06, 0.12, 0.1], 0.016, 0.016, { m: MARBLE }); }
      s.ell([0, 0.13, 0.08], [0.19, 0.055, 0.07], { m: MARBLE, k: 0.02 });
      for (let i = 0; i < 9; i++) s.limb([-0.17 + i * 0.042, 0.15, 0.13], [-0.2 + i * 0.05, 0.05 + (i % 2) * 0.03, 0.14], 0.011, 0.006, { m: MARBLE, k: 0.004 });
      s.tube([[-0.95, 0.02 - 0.05, 0.03], [-0.5, -0.03, 0.09], [0, -0.05, 0.08], [0.5, -0.03, 0.09], [0.95, -0.03, 0.03]], 0.045, { m: MARBLE, k: 0.02 });
    }, 0.02));
    child(0.1, 2.12, 80, { pelvis: [0, 0.55, 0], lean: -70, footL: [0.1, 0.6, 0.55], footR: [-0.1, 0.62, 0.5], handL: [0.3, 1, 0.2] });
    at(-0.18, F, 50, { ...sit, female: true, hat: 'hood', handL: [0.12, 1.1, 0.34], handR: [-0.1, 1.2, 0.26], head: { yaw: 15, pitch: 18 } }, 0.86);
    at(0.24, 2.36, -20, { beard: 'full', handL: [0.2, 0.95, 0.3], handR: [-0.1, 0.95, 0.3], head: { yaw: -20, pitch: 20 } }, 0.66, 0);
    at(-0.66, F, 82, { dress: 'tunic', pelvis: [0, 0.42, -0.1], lean: 74, footL: [0.1, 0.07, -0.55], footR: [-0.1, 0.07, -0.4], kneeL: [0.1, -1, 0.4], kneeR: [-0.1, -1, 0.4], handL: [0.12, 0.08, 0.72], handR: [-0.12, 0.08, 0.78], head: { pitch: -20 } }, 0.84, 0.07);
    at(0.5, F, -70, { ...kneel(1), beard: 'full', handL: [0.05, 1.05, 0.3], handR: [-0.05, 1.08, 0.3] }, 0.8, 0.07);
    at(0.68, F, -35, { dress: 'tunic', beard: 'full', footL: [0.12, 0.07, 0.12], handL: [-0.02, 1.2, 0.24], handR: [0.04, 1.24, 0.24], head: { yaw: -15, pitch: 22 } }, 0.8, 0.04);
    at(-0.48, 2.22, 40, { child: true, dress: 'tunic', handL: [0.05, 0.86, 0.22], handR: [-0.05, 0.86, 0.22] }, 0.66, 0.02);
    at(-0.86, 2.3, 60, { dress: 'tunic', head: { pitch: 10 } }, 0.62, 0);
    for (const [x, q] of [[-0.28, 1], [-0.1, -1]]) {
      at(x, 2.72, q * 70, { female: true, hair: 'curly', pelvis: [0, 0.6, -0.1], lean: 40, footL: [0.1, 0.4, -0.6], footR: [-0.1, 0.35, -0.5], handL: [0.1, 0.8, 0.6], handR: [-0.1, 0.75, 0.6] }, 0.55, 0);
      on(x - q * 0.12, 3.0, () => s.piece(() => feathers(s, [0, -0.02, 0.02], [-q, 0.5, 0], [-q * 0.6, -1, 0], 0.2, 5, 1, MARBLE), 0.014));
    }
    // ruined stable
    on(0.45, 2.92, () => { s.block([0, 0, 0.02], [0.62, 0.05, 0.05], bg, { rz: 24 }); s.block([0.16, -0.08, 0.02], [0.05, 0.4, 0.05], bg); });
  } else if (kind === 'magi') {
    on(0, 2.06, () => s.piece(() => s.tube([[-0.95, -0.02, 0.03], [-0.4, -0.02, 0.08], [0.3, -0.01, 0.09], [0.95, -0.02, 0.03]], 0.045, { m: MARBLE, k: 0.02 }), 0.022));
    at(-0.42, 2.12, 40, { ...sit, female: true, hat: 'hood', handL: [0.14, 0.98, 0.34], handR: [-0.05, 0.98, 0.3], head: { yaw: 12, pitch: 14 } }, 0.88);
    child(-0.3, 2.36, 60, { pelvis: [0, 0.5, 0], footL: [0.12, 0.2, 0.4], footR: [-0.1, 0.2, 0.36], handL: [0.12, 0.9, 0.4], handR: [-0.2, 0.85, 0.35] });
    at(-0.66, 2.16, 20, { beard: 'full', head: { yaw: 25, pitch: 10 }, handL: [0.15, 1.0, 0.25] }, 0.82, 0);
    at(0.1, F, -78, { ...kneel(2), hair: 'long', beard: 'long', handL: [0.06, 1.0, 0.42], handR: [-0.06, 1.02, 0.44] }, 0.92, 0.08);
    at(0.48, F, -45, { beard: 'full', hat: 'crown', cloak: { hem: 0.05 }, handL: [0.08, 1.05, 0.34], handR: [-0.08, 1.05, 0.34] }, 0.82, 0.02);
    at(0.68, F, -30, { hat: 'widehat', dress: 'tunic', cloak: true, handR: [-0.2, 1.0, 0.3] }, 0.8, 0.04);
    at(0.86, F, -20, { child: true, dress: 'tunic' }, 0.7, 0.05);
    at(-0.86, F, 50, { dress: 'tunic', handR: [-0.3, 1.2, 0.2] }, 0.74, 0.03);
    // palms and roof behind
    on(0.62, 2.9, () => s.piece(() => { for (let i = 0; i < 7; i++) { const a = -1.4 + i * 0.47; s.tube([[0, 0, 0.0], [Math.sin(a) * 0.1, 0.05 + Math.cos(a) * 0.08, 0.02], [Math.sin(a) * 0.2, Math.cos(a) * 0.1 - 0.02, 0.01]], [0.018, 0.022, 0.01], { m: bg, k: 0.006 }); } }, 0.016));
  } else {
    // temple wall with pilasters and swags
    for (const x of [-0.74, -0.38, 0.0, 0.38, 0.74]) {
      on(x, 2.62, () => { for (const q of [-1, 0, 1]) s.block([q * 0.045, 0, 0.005], [0.028, 0.86, 0.03], bg); s.block([0, 0.44, 0.012], [0.16, 0.04, 0.05], bg); });
      on(x + 0.19, 3.0, () => { for (let i = 0; i < 5; i++) { const y = (v: number) => -0.1 * Math.sin((v / 5) * Math.PI); lath(s, [-0.11 + i * 0.044, y(i)], [-0.066 + i * 0.044, y(i + 1)], 0.035, 0, 0.03, bg); } });
    }
    for (let i = 0; i < 3; i++) on(-0.02, 2.04 + i * 0.05, () => s.block([0, 0, 0.06 - i * 0.02], [0.72 - i * 0.12, 0.05, 0.2], MARBLE));
    on(0.42, 2.38, () => { s.block([0, 0, 0.03], [0.62, 0.36, 0.1], MARBLE); s.block([0, 0.19, 0.035], [0.7, 0.04, 0.13], MARBLE); });
    at(0.03, 2.17, -8, { beard: 'long', hat: 'mitre', handR: [-0.26, 0.98, 0.26], handL: [0.12, 0.96, 0.24], head: { pitch: 20, yaw: -20 } }, 0.82, 0.05);
    at(-0.32, F, 68, { ...kneel(1), beard: 'full', handL: [0.14, 1.0, 0.36], handR: [-0.1, 1.0, 0.36] }, 0.96, 0.08);
    child(-0.14, 2.44, 40, { pelvis: [0, 0.5, 0], footL: [0.12, 0.2, 0.36], footR: [-0.1, 0.2, 0.36], handL: [0.2, 0.9, 0.3] });
    at(-0.5, 2.2, 45, { female: true, hat: 'hood', head: { pitch: 14 } }, 0.78, 0);
    at(-0.62, F, 150, { dress: 'tunic', hem: 0.6, handL: [0.05, 1.0, 0.2] }, 0.8, 0.05);
    at(-0.82, F, 30, { female: true, hair: 'curly', handL: [0.05, 1.1, 0.2] }, 0.78, 0.05);
    at(0.68, F, -52, { ...sit, pelvis: [0, 0.4, 0], female: true, hat: 'hood', footL: [0.1, 0.07, 0.62], footR: [-0.1, 0.07, 0.5], lean: -12, handR: [-0.24, 0.62, 0.32], head: { yaw: -10, pitch: -8 } }, 0.86, 0.1);
    child(0.58, 2.06, -160, { handL: [0.2, 0.8, 0.2] });
    at(0.86, 2.16, -40, { beard: 'full', handL: [0.05, 1.0, 0.24], handR: [-0.05, 1.05, 0.24] }, 0.8, 0.02);
    for (const [x, q] of [[0.24, -20], [0.48, 10], [0.62, 30]]) at(x, 2.3, q, { beard: q > 0 ? 'full' : undefined, hair: 'curly', lean: 14 }, 0.6, -0.02);
  }
}

/** one corner of the body in its own frame: column at the origin, z running outward along the pier */
function pier(s: Sculpt, i: number) {
  const inner = rect(0.6, -1.15, 0.55);
  const outer = rect(0.48, 0.4, 1.0);
  moulded(s, inner, BASE, WALL);
  moulded(s, inner, DIE, WALL);
  moulded(s, rect(0.48, 0.4, 2.3), BASE, WALL);
  moulded(s, rect(0.56, 1.45, 2.36), BASE.map(([d, y, m]) => [d, y, m] as [number, number, string?]), PALE);
  moulded(s, outer, DIE, WALL);
  // buttress sweeping down to the urn's pedestal
  const N = 9;
  const at = (k: number): P2 => { const t = (k / N) * 90 * RAD; return [1.6 - 0.62 * Math.cos(t), 3.28 - 1.3 * Math.sin(t)]; };
  for (let k = 0; k < N; k++) { const [z1, y1] = at(k), [z0, y0] = at(k + 1); s.frustum(rect(0.4, 0.8, z0), rect(0.4, 0.8, z1), y0, y1, WALL, k === N - 1); }
  s.block([0, 1.91, 1.3], [0.8, 0.16, 0.7], WALL);
  s.piece(() => {
    const m = { m: WALL, k: 0.012 };
    s.limb([-0.4, 3.18, 1.06], [0.4, 3.18, 1.06], 0.115, 0.115, m);
    for (const x of [-1, 1]) {
      s.ring([x * 0.44, 3.18, 1.06], 0.075, 0.025, [1, 0, 0], m);
      s.tube(Array.from({ length: 8 }, (_, k): V3 => { const p = at(k + 1); return [x * 0.38, p[1] + 0.01, p[0] + 0.012]; }), 0.034, m);
    }
    // acanthus and buds hanging from the scroll
    for (let k = 0; k < 6; k++) { const p = at(k * 0.9 + 1); for (const x of [-1, 0, 1]) s.ell([x * 0.09 * (1 - k * 0.11), p[1] - (x ? 0.03 : 0), p[0] + 0.05], [0.07, 0.1, 0.045], { ...m, m: PALE, rz: x * 32 }); }
    // volutes and leaf of the urn's pedestal
    for (const x of [-1, 1]) s.tube(Array.from({ length: 15 }, (_, k): V3 => { const a = 0.6 + k * 0.72, R = 0.27 * (1 - k * 0.058); return [x * 0.45, 2.16 + Math.sin(a) * R * 0.85, 1.93 + Math.cos(a) * R * 1.3]; }), Array.from({ length: 15 }, (_, k) => 0.034 - k * 0.001), { ...m, m: PALE });
    for (const x of [-1, 1]) for (let k = 0; k < 5; k++) s.ell([x * (0.1 + 0.05 * (k % 3)), 2.36 - k * 0.075, 2.4 + 0.045 * Math.sin(k)], [0.03, 0.075, 0.03], { ...m, m: PALE, rz: x * (-50 + k * 8) });
  }, 0.036);
  const Q: P2[] = [[0.44, 1.84], [0.47, 1.9], [0.5, 2.02], [0.49, 2.18], [0.41, 2.34], [0.4, 2.42], [0.45, 2.46], [0.45, 2.52]];
  for (let k = 1; k < Q.length; k++) s.frustum(rect(0.43, 1.93 - Q[k - 1][0], 1.93 + Q[k - 1][0]), rect(0.43, 1.93 - Q[k][0], 1.93 + Q[k][0]), Q[k - 1][1], Q[k][1], PALE);
  s.block([0, 2.545, 1.93], [0.84, 0.05, 0.84], 'gold');
  s.at({ pos: [0, 2.57, 1.93] }, () => ramUrn(s));
  for (const x of [-1, 1]) s.at({ pos: [x * 0.6, 2.56, -0.03], ry: x * 90 }, () => puttoPanel(s, i + (x > 0 ? 0 : 1)));

  // column
  s.block([0, TOP + 0.04, 0], [0.98, 0.08, 0.98], SHEET);
  s.lathe([[0.48, TOP + 0.08], [0.5, TOP + 0.13], [0.47, TOP + 0.19], [0.39, TOP + 0.21], [0.37, TOP + 0.25], [0.42, TOP + 0.28], [0.42, TOP + 0.33], [0.34, TOP + 0.35], [0, TOP + 0.35]], SHEET, 28);
  const shaft = (r: number): P2[] => Array.from({ length: 96 }, (_, k) => { const a = (k / 96) * 6.2832, q = r * [1, 0.95, 0.925, 0.95][k % 4]; return [Math.sin(a) * q, Math.cos(a) * q]; });
  const L: P2[] = [[0.325, TOP + 0.35], [0.318, 6.0], [0.3, 7.8], [0.27, 9.22]];
  for (let k = 1; k < 4; k++) s.frustum(shaft(L[k - 1][0]), shaft(L[k][0]), L[k - 1][1], L[k][1], '#a69d90', false);
  corinthian(s, 0.27, 9.22);
  // block of entablature
  const E: Array<[number, number]> = [[0.36, 10.12], [0.36, 10.26], [0.39, 10.27], [0.39, 10.38], [0.43, 10.4], [0.43, 10.44], [0.5, 10.52], [0.52, 10.6], [0.72, 10.64], [0.72, 10.78], [0.78, 10.84], [0.85, 10.93], [0.85, 10.99]];
  for (let k = 1; k < E.length; k++) { const q = (r: number) => rect(r, -r, r); s.frustum(q(E[k - 1][0]), q(E[k][0]), E[k - 1][1], E[k][1], k < 4 ? '#b4a48d' : '#9d9080', k === E.length - 1 || k === 1); }
  s.nearOnly(() => { for (let q = 0; q < 4; q++) s.at({ ry: q * 90 }, () => { for (let k = -2; k <= 2; k++) s.block([k * 0.2, 10.59, 0.58], [0.09, 0.08, 0.16], '#9d9080'); }); });
}

/** bronze baldachin on the four blocks: ribs, valance, dome, lantern with cherubs, glory with the dove */
function baldachin(s: Sculpt) {
  const Y = 10.99;
  const C = PIERS.map((p) => p.c);
  const rib: P2[] = [[1.02, Y + 0.12], [1.08, Y + 0.6], [0.98, Y + 1.25], [0.74, Y + 1.95], [0.48, Y + 2.65], [0.33, Y + 3.35], [0.27, Y + 4.05]];
  const curve = spline(rib.map(([t, y]) => [t, y, 0] as V3), 4);
  const on = (c: P2, t: number): V3 => { const p = curve[Math.round(t * (curve.length - 1))]; return [c[0] * p[0], p[1], c[1] * p[0]]; };
  const edge = (i: number, u: number, k = 0.97): V3 => { const a = C[i], b = C[(i + 1) % 4]; return [(a[0] + (b[0] - a[0]) * u) * k, Y + 0.42 + 1.02 * Math.sin(Math.PI * u) ** 0.75, (a[1] + (b[1] - a[1]) * u) * k]; };
  const m = { m: BLACK, k: 0.02 };
  // dome, open at the crown
  s.piece(() => {
    const cols: Array<[number, number]> = [];
    for (let i = 0; i < 4; i++) for (let u = 0; u < 10; u++) cols.push([i, u / 10]);
    cols.push([0, 0]);
    s.sheet([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => cols.map(([i, u]): V3 => {
      const e = edge(i, u, 0.94), h = Math.hypot(e[0], e[2]), q = 0.8 / h;
      const y1 = Y + 2.15;
      return [e[0] * (1 + (q - 1) * k), e[1] + (y1 - e[1]) * Math.sin((k * Math.PI) / 2), e[2] * (1 + (q - 1) * k)];
    })), 0.09, { m: '#272d2f' });
    s.ring([0, Y + 2.15, 0], 0.8, 0.07, [0, 1, 0], m);
  }, 0.062);
  for (let i = 0; i < 4; i++) {
    const c = C[i];
    const out = norm([c[0], 0, c[1]]);
    const side = cross([0, 1, 0], out);
    s.piece(() => {
      s.tube(curve.map((_, k) => on(c, k / (curve.length - 1))), curve.map((_, k) => 0.17 - 0.07 * (k / (curve.length - 1))), { ...m, folds: { n: 6, amp: 0.022 }, squash: [out, 0.8] });
      // scrolls at the foot and under the lantern
      const curl = (o: V3, R: number, a0: number, w: Side) => s.tube(Array.from({ length: 14 }, (_, k): V3 => { const a = a0 + w * k * 0.55, q = R * (1 - k * 0.055); return add(o, add(mul(out, Math.cos(a) * q), [0, Math.sin(a) * q, 0])); }), Array.from({ length: 14 }, (_, k) => 0.085 - k * 0.003), { ...m, squash: [side, 2] });
      curl(add(on(c, 0), add(mul(out, 0.1), [0, 0.08, 0])), 0.23, 1.6, -1);
      curl(add(on(c, 0), add(mul(out, -0.28), [0, 0.12, 0])), 0.15, 1.6, 1);
      curl(add(on(c, 1), add(mul(out, 0.08), [0, -0.12, 0])), 0.17, 1.6, -1);
      // acanthus: leaves lying on the rib, their tips springing free
      for (const [t, L, n, r] of [[0.16, 0.42, 3, 0.05], [0.3, 0.95, 5, 0.058], [0.48, 0.55, 3, 0.05], [0.56, 1.25, 5, 0.058], [0.74, 0.4, 3, 0.045]])
        for (let k = 0; k < n; k++) {
          const q = n > 1 ? (k / (n - 1)) * 2 - 1 : 0;
          const p = add(on(c, t), mul(side, q * 0.1));
          const up = norm(sub(on(c, Math.min(1, t + 0.12)), on(c, t)));
          const d = norm(add(add(mul(up, 0.85), mul(out, 0.42 - 0.25 * Math.abs(q))), mul(side, q * 0.7)));
          frond(s, p, d, norm(add(add(mul(out, 0.9), [0, 0.45, 0]), mul(side, q * 0.5))), L * (1 - 0.22 * Math.abs(q)), r, side, BLACK);
        }
    }, 0.042);
    const j = (i + 1) % 4;
    const along = norm([C[j][0] - c[0], 0, C[j][1] - c[1]]);
    const face = Math.atan2(-along[2], along[0]) / RAD;
    s.piece(() => {
      s.tube(Array.from({ length: 19 }, (_, k) => edge(i, 0.02 + (k / 18) * 0.96, 1.0)), 0.085, { ...m, k: 0.01 });
      const o = cross(along, [0, 1, 0]);
      const f = o[0] * edge(i, 0.5)[0] + o[2] * edge(i, 0.5)[2] > 0 ? o : mul(o, -1);
      for (let k = -3; k <= 3; k++) frond(s, add(edge(i, 0.5, 1.0), mul(along, k * 0.05)), norm(add(add([0, 1 - Math.abs(k) * 0.24, 0], mul(along, k * 0.4)), mul(f, 0.18))), norm(add(f, mul(along, k * 0.5))), 0.42 - 0.045 * Math.abs(k), 0.042, along, BLACK);
      for (const q of [0.2, 0.8]) frond(s, edge(i, q, 1.0), norm(add(mul(along, q < 0.5 ? 1 : -1), [0, 0.35, 0])), [0, 1, 0], 0.55, 0.045, f, BLACK);
    }, 0.042);
    // lappets with tassels
    for (let k = 0; k < 7; k++) {
      const p = edge(i, 0.13 + (k / 6) * 0.74, 1.0);
      s.at({ pos: p, ry: face }, () => {
        const R = k % 2 ? 0.17 : 0.205;
        board(s, [[-R, 0.04], ...[0, 1, 2, 3, 4, 5, 6].map((q): P2 => { const a = Math.PI + (q / 6) * Math.PI; return [Math.cos(a) * R, -0.1 + Math.sin(a) * R * 1.15]; }), [R, 0.04]], -0.02, 0.02, BLACK);
        s.nearOnly(() => arcBand(s, [0, -0.1], R * 0.62, R * 0.78, 180, 360, -0.04, 0.04, '#454d4e', 45));
        s.nearOnly(() => s.lathe([[0, -0.36], [0.03, -0.35], [0.024, -0.25], [0.008, -0.23]].map(([r, y]): P2 => [r, y - (k % 2 ? 0 : 0.03)]), BLACK, 6));
      });
    }
  }
  // lantern
  const L = Y + 2.7;
  s.lathe([[0, L - 0.35], [0.1, L - 0.3], [0.16, L - 0.1], [0.3, L + 0.1], [0.36, L + 0.35], [0.32, L + 0.6], [0.44, L + 0.85], [0.44, L + 1.05]], BLACK, 20);
  const oct = (r: number): P2[] => Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * 6.2832; const q = r * (1 + 0.16 * Math.cos(4 * (a - 0.785))); return [Math.sin(a) * q, Math.cos(a) * q]; });
  for (const [r0, r1, y0, y1] of [[0.5, 0.54, 0.98, 1.06], [0.54, 0.74, 1.06, 1.18], [0.82, 0.84, 1.18, 1.26], [0.84, 0.74, 1.26, 1.3]]) s.frustum(oct(r0), oct(r1), L + y0, L + y1, BLACK);
  for (let i = 0; i < 4; i++) s.at({ ry: i * 90 }, () => s.piece(() => {
    // shell, festoon of fruit
    for (let k = -4; k <= 4; k++) s.limb([0, L + 0.56, 0.42], [Math.sin(k * 0.33) * 0.3, L + 0.62 + Math.cos(k * 0.33) * 0.27, 0.56], 0.03, 0.042, { ...m, k: 0.006 });
    s.ball([0, L + 0.92, 0.54], 0.075, m);
    for (let k = 0; k < 26; k++) { const u = k / 25, a = k * 2.4; s.ball([(u * 2 - 1) * 0.42 + Math.cos(a) * 0.045, L + 0.66 - 0.38 * Math.sin(u * Math.PI) + Math.sin(a) * 0.05, 0.42 + 0.1 * Math.sin(u * Math.PI) + 0.03 * Math.sin(k)], 0.06, { ...m, k: 0.008 }); }
    s.limb([0, L + 0.28, 0.48], [0, L + 0.0, 0.4], 0.09, 0.03, { ...m, folds: { n: 5, amp: 0.015 } });
    // winged cherub's head over the cornice
    s.ell([0, L + 1.6, 0.52], [0.15, 0.18, 0.155], m);
    s.ball([0, L + 1.575, 0.665], 0.036, m);
    for (const x of [-1, 1]) { s.ball([x * 0.07, L + 1.54, 0.62], 0.06, m); s.ball([x * 0.058, L + 1.625, 0.668], 0.024, { m: BLACK, k: 0.004, cut: true }); }
    for (let k = 0; k < 9; k++) { const a = (k / 8) * Math.PI; s.ball([Math.cos(a) * 0.145, L + 1.64 + Math.sin(a) * 0.11, 0.53], 0.06, { ...m, k: 0.006 }); }
    for (const x of [-1, 1]) feathers(s, [x * 0.12, L + 1.48, 0.5], [x, 0.42, -0.12], [x * 0.25, -1, 0.25], 0.5, 6, 0.85, BLACK, 1.35);
  }, 0.03));
  // glory
  s.lathe([[0.42, L + 1.28], [0.3, L + 1.6], [0.12, L + 1.95], [0.07, L + 2.62], [0, L + 2.62]], BLACK, 14);
  const G: P2 = [0, L + 2.92];
  arcBand(s, G, 0, 0.35, 0, 360, -0.05, 0.05, 'gold', 20);
  arcBand(s, G, 0.31, 0.37, 0, 360, -0.065, 0.065, 'gold', 20);
  const ray = (deg: number, r0: number, r1: number, w0: number, w1: number, z = 0.02) => { const a = deg * RAD; lath(s, [G[0] + Math.sin(a) * r0, G[1] + Math.cos(a) * r0], [G[0] + Math.sin(a) * r1, G[1] + Math.cos(a) * r1], w0, -z, z, 'gold', w1); };
  const flame = (deg: number, r1: number) => { let p: P2 | null = null; for (let k = 0; k <= 5; k++) { const r = 0.32 + ((r1 - 0.32) * k) / 5, a = (deg + 5 * Math.sin(k * 2.1 + deg)) * RAD; const q: P2 = [G[0] + Math.sin(a) * r, G[1] + Math.cos(a) * r]; if (p) lath(s, p, q, 0.085 * (1 - (k - 1) * 0.16), -0.022, 0.022, 'gold', 0.085 * (1 - k * 0.17)); p = q; } };
  for (let k = -5; k <= 5; k++) ray(k * 4.4, 0.3, 1.62 - 0.045 * k * k + (k % 2 ? -0.1 : 0), 0.06, 0.085, 0.02 + 0.006 * (k & 1));
  for (const x of [-1, 1]) {
    for (const [d, r] of [[33, 0.95], [44, 1.1], [55, 0.85], [64, 1.12], [76, 0.86], [86, 1.05], [97, 0.8]]) flame(x * d, r);
    for (let k = 0; k < 8; k++) ray(x * (106 + k * 4.6), 0.3, 1.68 - 0.02 * (k - 4) ** 2 - (k % 2 ? 0.14 : 0), 0.055, 0.08, 0.02 + 0.006 * (k & 1));
    for (const d of [150, 160, 170]) flame(x * d, 0.9);
  }
  for (const f of [1, -1]) s.at({ pos: [0, G[1], 0], ry: f > 0 ? 0 : 180 }, () => s.piece(() => {
    const g = { m: '#b98a2c', k: 0.01 };
    s.limb([0, 0.05, 0.1], [0, -0.12, 0.09], 0.055, 0.03, g);
    s.ball([0, 0.13, 0.13], 0.042, g);
    s.limb([0, 0.13, 0.16], [0, 0.11, 0.2], 0.016, 0.006, g);
    for (const q of [-1, 0, 1]) s.limb([0, -0.1, 0.08], [q * 0.05, -0.24, 0.07], 0.024, 0.02, g);
    for (const x of [-1, 1]) feathers(s, [x * 0.03, 0.05, 0.09], [x, 0.4, 0.05], [x * 0.3, -1, 0], 0.32, 6, 0.75, g.m);
  }, 0.018));
  // iron ties
  const tie = (a: P2, b: P2, y: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); s.block([(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], [l, 0.035, 0.035], '#6c6a66', { ry: Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / RAD }); };
  for (let i = 0; i < 4; i++) tie(C[i], C[(i + 1) % 4], 10.55);
  tie(C[0], C[2], 10.5);
  tie(C[1], C[3], 10.5);
}

/** angel in tunic and mantle on the corner of a pier; v = which of the four */
function pierAngel(s: Sculpt, v: number) {
  const pose: HumanOpt[] = [
    // front, own left corner: hand on the breast, blossoming twig held up
    { handR: [0.02, 1.28, 0.2], elbowR: [-1, -0.3, 0.1], palmR: { palm: [0, 0, -1], dir: [1, 0.15, 0.1] }, handL: [0.42, 1.36, 0.22], elbowL: [1, -0.9, 0], holdL: [0.35, 0.8, 0.3], footL: [0.15, 0.07, 0.16], footR: [-0.11, 0.07, -0.05], kneeL: [0.1, 0, 1], side: -4, twist: 8, head: { yaw: -42, pitch: -6, tilt: 4 } },
    // front, own right corner: twig stretched out low
    { handR: [-0.46, 0.98, 0.34], elbowR: [-0.6, -0.8, -0.5], holdR: [-0.5, 0.1, 0.85], handL: [0.3, 1.0, 0.1], elbowL: [1, -0.2, -0.6], footR: [-0.15, 0.07, 0.17], footL: [0.11, 0.07, -0.05], side: 4, twist: -10, head: { yaw: -30, pitch: 4 } },
    // back, own left of the crossing: open hand raised, the other gathering the mantle
    { handR: [-0.44, 1.36, 0.2], elbowR: [-0.8, -0.9, 0], palmR: { palm: [0.2, 0.2, 1], dir: [-0.2, 1, 0.1], curl: 0.7, spread: 0.6 }, handL: [0.0, 1.06, 0.24], elbowL: [1, -0.4, 0.1], footL: [0.13, 0.07, 0.13], footR: [-0.12, 0.07, -0.04], side: 5, twist: -6, head: { yaw: 45, pitch: 2 } },
    // back corner: flowers held away from the body
    { handL: [0.5, 1.02, 0.26], elbowL: [0.6, -0.6, -0.6], holdL: [0.7, 0.35, 0.6], handR: [0.03, 1.27, 0.2], elbowR: [-1, -0.4, 0.1], palmR: { palm: [0, 0, -1], dir: [1, 0.2, 0.1] }, footL: [0.14, 0.07, 0.15], footR: [-0.12, 0.07, -0.04], side: -5, twist: 10, head: { yaw: -35, pitch: 4 } },
  ];
  const long = v === 2;
  const sg: Side = v === 1 ? -1 : 1;
  s.at({ pos: [0, TOP, 0.62] }, () => {
    s.frustum(rect(0.36, -0.28, 0.33), rect(0.34, -0.27, 0.31), 0, 0.1, MARBLE);
    const j = s.at({ pos: [0, 0.09, 0], scale: 1.07 }, () => figure(s, 0.034, { tone: MARBLE, dress: 'nude', muscle: 0.2, female: true, hair: 'curly', headScale: 1.06, girth: 0.9, ...pose[v] }, (c) => {
      const { j, T, H } = c;
      // curls falling on the neck
      s.detail(() => {
        for (let i = 0; i < 9; i++) {
          const a = (100 + i * 20) * RAD, x = Math.sin(a), z = Math.cos(a), L = 0.13 + 0.03 * (i % 3);
          s.tube(Array.from({ length: 9 }, (_, k): V3 => H(x * 0.088 + Math.sin(k * 1.5 + i) * 0.011, -0.02 - (k / 8) * L, z * 0.092 - 0.012 + Math.cos(k * 1.5 + i) * 0.011)), Array.from({ length: 9 }, (_, k) => 0.026 - k * 0.0014), { k: 0.006 });
        }
      }, 0.013, 0.5);
      const w = j.pelvis;
      // tunic: bodice with sleeves pushed up, skirt caught above the free knee
      cloth(c, [0.5, 0.34, 0.2, 0.13].map((y, i) => hoop([0, 0, 0], [0.155, 0.19, 0.175, 0.15][i], [0.11, 0.145, 0.14, 0.13][i]).map(([x, , z]) => T(x, y - (i ? 0 : 0.05 * Math.cos(Math.atan2(x, z))), z))), { closed: true, folds: 13, amp: 0.022, top: 0.6, seed: 3 + v });
      sleeve(c, 1, 0.72, 0.074, 0.08, { seed: v, thick: 0.038 });
      sleeve(c, -1, 0.72, 0.074, 0.08, { seed: v + 5, thick: 0.038 });
      const hem = long ? 0.06 : 0.34;
      cloth(c, [
        hoop([w[0], 1.1, 0], 0.15, 0.13), hoop([w[0], 0.94, 0.01], 0.205, 0.17), hoop([w[0] * 0.5, 0.66, 0.03], 0.225, 0.21),
        hoop([0, hem, 0.0], 0.27, 0.24).map(([x, y, z]): V3 => [x, long ? y : y + 0.4 * Math.exp(-(((x - sg * 0.13) / 0.12) ** 2)) * Math.max(0, z / 0.24), z]),
      ], { closed: true, folds: 14, amp: 0.045, top: 0.35, drift: 0.7, seed: 6 + v, hem: 0.03 });
      // mantle from one shoulder across the breast, wound round the hips, its end falling behind the other leg
      cloth(c, flip(sg, [
        [T(-0.2, 0.17, 0.02), T(-0.09, 0.22, 0.17), T(0.05, 0.33, 0.18), T(0.15, 0.5, 0.1), T(0.17, 0.56, -0.02)],
        [T(-0.21, 0.06, 0.03), T(-0.1, 0.09, 0.2), T(0.06, 0.18, 0.2), T(0.19, 0.36, 0.12), T(0.24, 0.46, -0.05)],
        [T(-0.22, -0.05, 0.04), T(-0.11, -0.06, 0.22), T(0.07, 0.02, 0.22), T(0.23, 0.2, 0.12), T(0.29, 0.32, -0.08)],
      ]), { folds: 6, amp: 0.034, top: 0.8, seed: 2 + v });
      roll(c, flip(sg, [[T(-0.2, 0.13, -0.02), T(-0.12, 0.13, 0.17), T(0.05, 0.22, 0.2), T(0.18, 0.4, 0.13), T(0.2, 0.54, 0.0)]])[0], 0.034);
      cloth(c, flip(-sg as Side, [
        [[0.05, 1.05, 0.17], [0.17, 1.08, 0.11], [0.23, 1.06, -0.03], [0.14, 1.04, -0.16]],
        [[0.07, 0.72, 0.22], [0.25, 0.72, 0.14], [0.32, 0.72, -0.05], [0.18, 0.72, -0.21]],
        [[0.1, 0.36, 0.2], [0.29, 0.3, 0.15], [0.37, 0.24, -0.06], [0.2, 0.26, -0.25]],
      ]), { folds: 5, amp: 0.055, top: 0.6, seed: 4 + v, hem: 0.06 });
      cloth(c, [
        [[-0.2, 1.0, -0.13], [0, 1.02, -0.2], [0.2, 1.0, -0.13]], [[-0.25, 0.5, -0.17], [0, 0.5, -0.25], [0.25, 0.5, -0.17]], [[-0.27, 0.05, -0.16], [0, 0.04, -0.24], [0.27, 0.05, -0.16]],
      ], { folds: 6, amp: 0.05, top: 0.3, seed: 9 + v });
    }));
    const W = '#b3c0b4';
    s.piece(() => {
      for (const x of [-1, 1]) feathers(s, [x * 0.1, 1.5, -0.16], [x * 0.62, 0.72, -0.42], [x * 0.1, -1, -0.08], 0.5, 7, 3.1, W, 1.35);
    }, 0.03);
    // gilt twig
    if (v !== 2) s.piece(() => {
      const p = add(mul(v === 1 ? j.gripR : j.gripL, 1.07), [0, 0.09, 0]);
      const g = { m: 'gold', k: 0.004 };
      const d: V3 = [[0.35, 0.85, 0.3], [-0.5, 0.1, 0.85], [0, 0, 0], [0.7, 0.35, 0.6]][v] as V3;
      s.limb(add(p, mul(d, -0.14)), add(p, mul(d, 0.2)), 0.013, 0.011, g);
      for (let k = 0; k < 7; k++) s.ell(add(p, add(mul(d, 0.05 + k * 0.025), [Math.cos(k * 2.4) * 0.05, Math.sin(k * 2.4) * 0.03, Math.sin(k * 2.4 + 1) * 0.05])), [0.034, 0.018, 0.026], { ...g, rz: k * 50 });
    }, 0.018);
  });
}

/** Mary and Joseph join hands before the high priest */
function wedding(s: Sculpt) {
  const place = (pos: V3, ry: number, scale: number) => ({ at: { pos, ry, scale }, to: (p: V3) => rotY(mul(sub(p, pos), 1 / scale), -ry), dir: (d: V3) => rotY(d, -ry) });
  const cell = 0.034;
  // high priest
  s.at({ pos: [0, 4.56, -0.42], scale: 1.15 }, () => figure(s, cell, {
    tone: MARBLE, dress: 'robe', hair: 'short', beard: 'long', age: 0.8, headScale: 1.06, girth: 0.95, footL: [0.12, 0.07, 0.06], footR: [-0.12, 0.07, 0.03], head: { pitch: 14, yaw: -4 },
    handR: [-0.2, 1.34, 0.3], elbowR: [-1, -0.7, 0.1], palmR: { palm: [0.75, -0.1, 0.5], dir: [0.12, 1, 0.15], curl: 0.35 },
    handL: [0.27, 1.2, 0.33], elbowL: [1, -0.7, 0], palmL: { palm: [-0.6, 0.6, 0.3], dir: [0.1, 0.65, 0.75], curl: 0.4 },
  }, (c) => {
    const { H, T, F, j } = c;
    // tall domed cap with its band
    s.detail(() => {
      s.limb(H(0, 0.07, -0.012), H(0, 0.235, -0.016), 0.108, 0.082, { k: 0.02 });
      s.tube(hoop([0, 0, 0], 0.104, 0.108).concat([[0, 0, 0.108]]).map(([x, , z]) => H(x, 0.075, z - 0.012)), 0.009, { k: 0.006 });
      s.slab(H(0, 0.1, 0.097), [0.09, 0.04, 0.02], 0.008, { k: 0.004 });
    }, 0.013, 0.5);
    // under-tunic, fringed skirt, ephod with bells
    cloth(c, [hoop([0, 0.95, 0], 0.2, 0.17), hoop([0, 0.55, 0.01], 0.225, 0.2), hoop([0, 0.02, 0.02], 0.27, 0.24)], { closed: true, folds: 17, amp: 0.045, top: 0.4, seed: 2 });
    cloth(c, [hoop([0, 1.06, 0], 0.18, 0.16), hoop([0, 0.8, 0.01], 0.235, 0.205), hoop([0, 0.5, 0.02], 0.275, 0.245)], { closed: true, folds: 9, amp: 0.02, top: 0.3, seed: 5, clear: 0.02 });
    cloth(c, [hoop([0, 1.44, 0.0], 0.165, 0.11), hoop([0, 1.26, 0.01], 0.185, 0.145), hoop([0, 1.04, 0.01], 0.175, 0.145), hoop([0, 0.66, 0.03], 0.3, 0.265)], { closed: true, folds: 7, amp: 0.016, top: 0.2, seed: 7, clear: 0.03 });
    s.detail(() => {
      for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832; s.ball([Math.sin(a) * 0.318, 0.625, 0.03 + Math.cos(a) * 0.283], 0.027, { k: 0.003 }); }
      s.tube(hoop([0, 0.675, 0.03], 0.322, 0.287).concat([[0, 0.675, 0.317]]), 0.012, { k: 0.004 });
      s.tube(hoop([0, 1.05, 0.01], 0.205, 0.175).concat([[0, 1.05, 0.185]]), 0.026, { k: 0.006 });
      // breastplate: rows of stones
      for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const p = T(-0.075 + q * 0.05, 0.27 - r * 0.052, 0.198); s.slab(p, [0.04, 0.04, 0.045], 0.006, { k: 0.002 }); }
      for (let q = 0; q < 9; q++) s.ball(F(-0.16 + q * 0.04, 0.0 + 0.015 * (q % 2), 0.004), 0.016, { k: 0.004 });
      for (let q = 0; q < 10; q++) { const a = q * 0.628; s.limb(F(0, -0.13, 0.0), F(Math.sin(a) * 0.075, -0.13 + Math.cos(a) * 0.075, 0.004), 0.007, 0.004, { k: 0.002 }); }
    }, 0.016, 0.6);
    // shoulder pieces over wide sleeves
    for (const q of [1, -1] as const) { sleeve(c, q, 1.05, 0.085, 0.12, { seed: 3 + q, amp: 0.01 }); s.limb(onArm(j, q, 1.3), onArm(j, q, 1.9), 0.052, 0.044, { k: 0.01, bump: { size: 0.05, amp: 0.008, wave: true } }); }
    // beard in waving strands down to the breastplate
    s.detail(() => {
      for (let i = 0; i < 7; i++) {
        const q = (i - 3) / 3;
        const p = spline([H(q * 0.06, -0.09, 0.075 - 0.03 * q * q), H(q * 0.066, -0.18, 0.13 - 0.03 * q * q), T(q * 0.055 + 0.01, 0.42, 0.21 - 0.02 * q * q), T(q * 0.03 + 0.012, 0.29 + 0.03 * q * q, 0.215)], 4);
        s.tube(p.map((v, k): V3 => [v[0] + Math.sin(k * 1.1 + i * 1.7) * 0.008, v[1], v[2] + Math.cos(k * 1.1 + i) * 0.005]), p.map((_, k) => 0.032 - 0.02 * (k / (p.length - 1))), { k: 0.007 });
      }
    }, 0.014, 0.5);
  }));

  // Mary: from her left, stepping toward him, mantle drawn over the head
  const M = place([-0.64, 4.24, 0.2], 58, 1.08);
  s.at(M.at, () => figure(s, cell, {
    tone: MARBLE, female: true, dress: 'gown', hair: 'long', lean: 7, twist: -14, headScale: 1.04, traits: { brow: 0.4 },
    footR: [-0.1, 0.07, -0.16], footL: [0.1, 0.07, 0.12], kneeR: [-0.1, 0, 1], head: { yaw: -4, pitch: 6 },
    handR: M.to([-0.1, 5.5, 0.4]), elbowR: [-0.3, -1, 0], palmR: { palm: M.dir([0.1, -0.7, -0.6]), dir: M.dir([1, 0.05, 0]), curl: 0.2 },
    handL: [0.2, 0.98, 0.18], elbowL: [1, 0, -0.5], palmL: { palm: [-1, 0, 0.2], dir: [-0.1, -0.9, 0.4], curl: 0.6 },
  }, (c) => {
    const { H, T } = c;
    // gown trailing behind her
    cloth(c, [hoop([0, 1.12, 0.02], 0.14, 0.125), hoop([0, 0.92, 0], 0.2, 0.17), hoop([0, 0.5, -0.04], 0.24, 0.25), hoop([0, 0.03, -0.1], 0.31, 0.42)], { closed: true, folds: 13, amp: 0.065, top: 0.3, seed: 4, drift: 0.6 });
    // veil round the face, falling on the shoulders and down the back
    cloth(c, [
      [H(-0.085, -0.12, 0.05), H(-0.098, 0.03, 0.06), H(-0.055, 0.125, 0.045), H(0, 0.142, 0.045), H(0.055, 0.125, 0.045), H(0.098, 0.03, 0.06), H(0.085, -0.12, 0.05)],
      [H(-0.11, -0.13, -0.02), H(-0.12, 0.03, -0.03), H(-0.07, 0.15, -0.04), H(0, 0.168, -0.04), H(0.07, 0.15, -0.04), H(0.12, 0.03, -0.03), H(0.11, -0.13, -0.02)],
      [T(-0.17, 0.52, 0.06), H(-0.12, -0.1, -0.1), H(-0.07, 0.03, -0.14), H(0, 0.05, -0.15), H(0.07, 0.03, -0.14), H(0.12, -0.1, -0.1), T(0.17, 0.52, 0.06)],
      [T(-0.23, 0.4, 0.06), T(-0.22, 0.42, -0.08), T(-0.12, 0.42, -0.18), T(0, 0.42, -0.2), T(0.12, 0.42, -0.18), T(0.22, 0.42, -0.08), T(0.23, 0.4, 0.06)],
    ], { folds: 7, amp: 0.018, top: 0.2, seed: 3, thick: 0.026 }, 0.55);
    // mantle: from the right shoulder down the back to the ground
    cloth(c, [
      [T(-0.2, 0.5, 0.08), T(-0.24, 0.45, -0.08), T(-0.08, 0.44, -0.2), T(0.12, 0.44, -0.18), T(0.23, 0.42, -0.02)],
      [T(-0.25, 0.1, 0.12), T(-0.28, 0.08, -0.08), T(-0.1, 0.05, -0.25), T(0.12, 0.05, -0.24), T(0.27, 0.1, -0.02)],
      [[-0.27, 0.5, 0.14], [-0.32, 0.5, -0.12], [-0.12, 0.45, -0.4], [0.14, 0.45, -0.38], [0.3, 0.5, -0.06]],
      [[-0.27, 0.1, 0.02], [-0.34, 0.03, -0.24], [-0.14, 0.02, -0.62], [0.16, 0.02, -0.58], [0.32, 0.05, -0.12]],
    ], { folds: 7, amp: 0.08, top: 0.5, seed: 6, hem: 0.05, drift: 1 });
    // its other edge drawn across the thighs to the left hand
    cloth(c, [
      [T(-0.2, 0.08, 0.06), T(-0.1, 0.06, 0.18), T(0.06, 0.08, 0.2), T(0.2, 0.1, 0.12)],
      [[-0.24, 0.66, 0.14], [-0.12, 0.58, 0.28], [0.06, 0.66, 0.29], [0.24, 0.8, 0.17]],
      [[-0.25, 0.22, 0.1], [-0.13, 0.12, 0.32], [0.06, 0.32, 0.32], [0.27, 0.42, 0.18]],
    ], { folds: 6, amp: 0.075, top: 0.7, seed: 8, hem: 0.04, drift: 1.5 });
    sleeve(c, -1, 1.7, 0.066, 0.056, { folds: 5, amp: 0.012, seed: 2 });
    sleeve(c, -1, 0.95, 0.085, 0.1, { folds: 6, amp: 0.022, seed: 5 });
    sleeve(c, 1, 1.0, 0.08, 0.1, { folds: 6, amp: 0.022, seed: 7 });
  }));

  // Joseph with the flowering staff
  const J = place([0.72, 4.24, 0.2], -42, 1.12);
  s.at(J.at, () => figure(s, cell, {
    tone: MARBLE, dress: 'robe', hem: 0.12, hair: 'curly', beard: 'full', age: 0.45, lean: 3, twist: 6, headScale: 1.03,
    footR: [-0.1, 0.07, 0.16], footL: [0.12, 0.07, -0.06], head: { yaw: -26, pitch: 5 }, traits: { nose: 1.1 },
    handR: J.to([0.1, 5.46, 0.42]), elbowR: [-0.7, -1, 0.1], palmR: { palm: J.dir([-0.1, 0.85, 0.5]), dir: J.dir([-1, 0.12, 0]), curl: 0.2, spread: 0.4 },
    handL: J.to([0.97, 5.24, 0.62]), elbowL: [1, -0.2, -0.7], holdL: J.dir([0.44, 0.89, 0.02]),
  }, (c) => {
    const { T, F, j } = c;
    cloth(c, [hoop([0, 1.0, 0.0], 0.185, 0.16), hoop([0, 0.6, 0.02], 0.215, 0.19), hoop([0, 0.1, 0.03], 0.26, 0.235)], { closed: true, folds: 14, amp: 0.045, top: 0.4, seed: 2, drift: 0.5 });
    // mantle over the left shoulder, rolled round the waist
    cloth(c, [
      [T(-0.2, 0.2, -0.03), T(-0.16, 0.13, 0.15), T(-0.02, 0.11, 0.2), T(0.13, 0.2, 0.17), T(0.2, 0.42, 0.1), T(0.17, 0.56, 0.0)],
      [T(-0.25, -0.05, -0.03), T(-0.19, -0.1, 0.18), T(-0.02, -0.14, 0.24), T(0.16, -0.06, 0.2), T(0.27, 0.16, 0.1), T(0.27, 0.38, -0.04)],
      [T(-0.28, -0.4, -0.03), T(-0.21, -0.48, 0.2), T(-0.03, -0.42, 0.27), T(0.17, -0.38, 0.23), T(0.31, -0.2, 0.08), T(0.31, 0.02, -0.08)],
      [T(-0.31, -0.66, -0.02), T(-0.23, -0.74, 0.2), T(-0.04, -0.62, 0.28), T(0.17, -0.68, 0.24), T(0.33, -0.6, 0.06), T(0.33, -0.42, -0.12)],
    ], { folds: 8, amp: 0.075, top: 0.7, seed: 5, hem: 0.05, drift: 1.4 });
    roll(c, [T(-0.21, 0.16, -0.05), T(-0.15, 0.1, 0.17), T(0.0, 0.11, 0.21), T(0.14, 0.2, 0.19), T(0.21, 0.4, 0.1), T(0.16, 0.56, -0.02)], 0.06, 6);
    cloth(c, [
      [T(0.2, 0.52, 0.03), T(0.17, 0.52, -0.11), T(0, 0.45, -0.18), T(-0.16, 0.35, -0.13)],
      [T(0.29, 0.1, 0.0), T(0.21, 0.05, -0.2), T(0, 0.0, -0.25), T(-0.24, 0.0, -0.14)],
      [[0.34, 0.3, -0.04], [0.24, 0.12, -0.3], [0, 0.1, -0.34], [-0.29, 0.2, -0.18]],
    ].map((r) => [...r].reverse()) as V3[][], { folds: 7, amp: 0.05, top: 0.3, seed: 7, hem: 0.05 });
    sleeve(c, -1, 1.65, 0.078, 0.082, { folds: 6, amp: 0.02, seed: 3 });
    sleeve(c, 1, 1.4, 0.082, 0.09, { folds: 6, amp: 0.02, seed: 4 });
    // open collar
    s.tube([T(-0.1, 0.52, 0.03), F(-0.045, 0.47, 0.006), F(0, 0.4, 0.006)], 0.018, { k: 0.008 });
    s.tube([T(0.1, 0.52, 0.03), F(0.045, 0.47, 0.006), F(0, 0.4, 0.006)], 0.018, { k: 0.008 });
    void j;
  }));
  s.piece(() => {
    const g = { m: 'gold', k: 0.006 };
    const a: V3 = [0.42, 4.25, 0.6], b: V3 = [1.15, 5.62, 0.63];
    s.limb(a, b, 0.024, 0.021, g);
    s.ball(lerp(a, b, 0.72), 0.035, g);
    for (const [q, d, L] of [[1, [0.75, 0.55, 0.35], 0.22], [0.97, [-0.9, 0.35, 0.25], 0.18], [1.02, [0.15, 0.95, 0.3], 0.16]] as Array<[number, V3, number]>) {
      const p = lerp(a, b, q), n = norm(d), x = norm(cross(n, [0.1, 0, 1])), y = cross(n, x);
      const c = add(p, mul(n, L * 0.45));
      s.limb(p, c, 0.02, 0.03, g);
      for (let k = 0; k < 6; k++) { const r = add(mul(x, Math.cos(k * 1.047)), mul(y, Math.sin(k * 1.047))); s.tube([c, add(c, add(mul(n, L * 0.5), mul(r, L * 0.22))), add(c, add(mul(n, L * 0.75), mul(r, L * 0.52)))], [0.026, 0.034, 0.012], { ...g, squash: [norm(add(r, mul(n, -0.4))), 0.6] }); }
      s.ball(add(c, mul(n, L * 0.4)), 0.022, { m: '#8f6216', k: 0.004 });
    }
  }, 0.02);
}

/** basins, balustrades, iron gate and the steps round it all */
function surround(s: Sculpt) {
  // rim: outward side of the round basins, between the piers
  const prof: P2[] = [[2.5, 0], [2.5, 0.12], [2.42, 0.17], [2.32, 0.24], [2.33, 0.32], [2.4, 0.42], [2.42, 0.54], [2.38, 0.66], [2.29, 0.73], [2.28, 0.8], [2.36, 0.86], [2.42, 0.93], [2.42, 1.0], [2.38, 1.03]];
  for (const q of [-1, 1]) {
    const n = 30, A = 118;
    const p = (r: number, i: number): P2 => { const a = (90 * q + (-A + (2 * A * i) / n)) * RAD; return [4.77 * q + Math.sin(a) * r, Math.cos(a) * r]; };
    for (let i = 0; i < n; i++) {
      const o = (r: number): P2[] => [p(r, i), p(r, i + 1)];
      for (let k = 1; k < prof.length; k++) s.frustum(o(prof[k - 1][0]), o(prof[k][0]), prof[k - 1][1], prof[k][1], k > 12 ? PALE : '#bfb5a4', false);
      const top = [p(2.08, i), p(2.08, i + 1), p(2.38, i + 1), p(2.38, i)];
      s.frustum(top, top, 0.99, 1.03, PALE);
      s.frustum(o(2.08), o(2.08), 0, 1.03, PALE, false);
    }
    s.water([...Array.from({ length: 24 }, (_, i) => p(2.12, 2 + (i / 23) * (n - 4))), [1.5 * q, -1.9 * q], [1.5 * q, 1.9 * q]], 0.8);
    // shell on a rock with dolphins' bodies wound round it
    s.at({ pos: [4.55 * q, 0.6, 0], ry: 90 * q }, () => {
      s.piece(() => {
        const m = { m: '#a08268', k: 0.05 };
        s.limb([0, 0.1, 0], [0, 0.95, 0], 0.42, 0.34, m);
        for (let i = 0; i < 9; i++) { const a = i * 0.7; s.ell([Math.sin(a) * 0.38, 0.35 + 0.22 * (i % 3), Math.cos(a) * 0.36], [0.17, 0.2, 0.15], m); }
        for (const x of [-1, 1]) s.tube(spline([[x * 0.1, 0.3, 0.45], [x * 0.38, 0.45, 0.35], [x * 0.46, 0.7, 0.05], [x * 0.25, 0.92, -0.2]], 3), [0.16, 0.17, 0.16, 0.15, 0.14, 0.12, 0.1, 0.09, 0.08, 0.07], { ...m, k: 0.03 });
      }, 0.055);
      const N = 48;
      const o = (r: number): P2[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * 6.2832, k = r * (1 + 0.07 * Math.abs(Math.sin(a * 5))); return [Math.sin(a) * k * 1.12, Math.cos(a) * k * 0.92]; });
      const S: P2[] = [[0.36, 0.9], [0.6, 0.97], [0.8, 1.07], [0.88, 1.17]];
      for (let i = 1; i < 4; i++) s.frustum(o(S[i - 1][0]), o(S[i][0]), S[i - 1][1], S[i][1], '#c3ac90', false);
      s.frustum(o(0.88), o(0.8), 1.17, 1.19, '#c3ac90', false);
      s.frustum(o(0.8), o(0.8), 1.1, 1.13, 'water');
    });
  }
  for (const [f, X, gate] of [[frontBow, 3.35, 0.97], [backBow, 3.4, 0]] as Array<[(x: number) => number, number, number]>) for (const q of [-1, 1]) {
    const at = (t: number): V3 => { const x = q * (gate + (X - gate) * t); return [x, 0, f(x)]; };
    const K = 5;
    for (let i = 0; i < K; i++) {
      const [a, b] = [at(i / K), at((i + 1) / K)];
      const c = mul(add(a, b), 0.5), l = Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.02, ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]) / RAD;
      for (const [y, h, d] of [[0.06, 0.12, 0.36], [0.15, 0.06, 0.28], [0.86, 0.05, 0.26], [0.92, 0.09, 0.36]]) s.block([c[0], y, c[2]], [l, h, d], PALE, { ry });
      const post = (t: number, w: number) => { const p = at(t); s.block([p[0], 0.5, p[2]], [w, 0.72, 0.27], PALE, { ry }); };
      if (i === 0) post(gate ? 0.11 : 0.06, gate ? 0.5 : 0.36);
      if (i === K - 1) post(0.95, 0.24);
    }
    for (let i = 0; i < 6; i++) { const p = at((gate ? 0.28 : 0.2) + i * 0.115); s.lathe([[0.07, 0.18], [0.07, 0.24], [0.05, 0.26], [0.095, 0.42], [0.085, 0.5], [0.04, 0.64], [0.045, 0.72], [0.075, 0.76], [0.075, 0.84]], PALE, 8, p[0], p[2]); }
  }
  // wrought-iron gate like a cobweb
  s.nearOnly(() => s.at({ pos: [0, 0.08, frontBow(0) - 0.02] }, () => {
    const I = '#22282a', z = 0.012;
    const L = (a: P2, b: P2, w = 0.02) => lath(s, a, b, w, -z, z, I);
    for (const y of [0.02, 0.2]) L([-0.95, y], [0.95, y], 0.03);
    for (const x of [-0.95, 0, 0.95]) L([x, 0], [x, x ? 0.84 : 1.06], 0.035);
    const top = (x: number) => 0.8 + 0.22 * Math.exp(-((x / 0.42) ** 2)) + 0.02 * Math.cos(x * 6);
    for (let i = 0; i < 14; i++) { const x = -0.95 + i * 0.1357; L([x, top(x)], [x + 0.1357, top(x + 0.1357)], 0.03); }
    const c: P2 = [0, 0.86];
    for (let i = 0; i < 9; i++) { const a = (-170 + i * 20) * RAD; L([c[0] + Math.cos(a) * 0.06, c[1] + Math.sin(a) * 0.06], [c[0] + Math.cos(a) * 0.46, c[1] + Math.sin(a) * 0.46], 0.014); }
    for (const r of [0.16, 0.26, 0.36, 0.46]) for (let i = 0; i < 9; i++) { const p = (k: number, d: number): P2 => { const a = (-180 + (i + k) * 20) * RAD; return [c[0] + Math.cos(a) * (r - d), c[1] + Math.sin(a) * (r - d)]; }; L(p(0, 0), p(0.5, 0.02), 0.013); L(p(0.5, 0.02), p(1, 0), 0.013); }
    for (const x of [-1, 1]) for (const [cx, cy, r, a0, w] of [[0.7, 0.62, 0.16, 90, 1], [0.66, 0.34, 0.12, -60, -1], [0.86, 0.42, 0.08, 120, 1], [0.38, 0.3, 0.08, 200, 1]])
      for (let k = 0; k < 10; k++) { const p = (i: number): P2 => { const a = (a0 + w * i * 42) * RAD, q = r * (1 - i * 0.07); return [x * (cx + Math.cos(a) * q), cy + Math.sin(a) * q]; }; L(p(k), p(k + 1), 0.018); }
    for (let i = 0; i < 14; i++) L([-0.9 + i * 0.138, 0.03], [-0.83 + i * 0.138, 0.19], 0.014);
  }));
}

function vermaehlungsbrunnen(s: Sculpt) {
  s.nearTris = 150000;
  s.farTris = 40000;
  s.tone = MARBLE;
  s.frustum(plan(0.62), plan(0.62), 0, 0.1, '#9d968a');
  s.frustum(plan(0.3), plan(0.3), 0.1, 0.22, '#bdb4a5');
  // stone bollards joined by chains
  const posts: P2[] = [[-8.8, 1.6], [-7.2, 4.1], [-4.6, 5.9], [-1.8, 6.8], [1.3, 6.9], [4.2, 6], [6.7, 4.3], [8.7, 1.9], [8.7, -1.2], [7.1, -3.7], [4.3, -5.0], [1.4, -5.8], [-1.4, -5.8]];
  posts.forEach(([x, z], i) => {
    s.lathe([[0.2, 0], [0.19, 0.78], [0.16, 0.8], [0.16, 0.84], [0.14, 0.92], [0.07, 0.98], [0, 1.0]], '#b9b1a3', 12, x, z);
    const b = posts[i + 1];
    if (!b) return;
    const l = Math.hypot(b[0] - x, b[1] - z) - 0.36;
    s.nearOnly(() => s.at({ pos: [(x + b[0]) / 2, 0.72, (z + b[1]) / 2], ry: Math.atan2(-(b[1] - z), b[0] - x) / RAD }, () => {
      const p = (k: number): P2 => [l * (k / 8 - 0.5), -0.32 * (1 - (k / 4 - 1) ** 2)];
      for (let k = 0; k < 8; k++) lath(s, p(k), p(k + 1), 0.04, -0.015, 0.015, '#3a3a38');
    }));
  });
  s.at({ pos: [0, 0.22, 0] }, () => {
    surround(s);
    turned(s, DRUM, BASE, WALL);
    turned(s, DRUM, DIE, WALL);
    // rounds under the group, covered with sheet at their edges
    s.lathe([[2.45, TOP], [1.6, TOP + 0.02], [1.56, TOP + 0.24], [1.62, TOP + 0.26], [1.62, TOP + 0.3], [1.2, TOP + 0.31], [1.2, 4.2], [1.26, 4.21], [1.26, 4.24], [0, 4.24]], '#a89d8d', 48);
    s.lathe([[0.58, 4.24], [0.55, 4.28], [0.55, 4.5], [0.6, 4.52], [0.6, 4.56], [0, 4.56]], '#a89d8d', 32, 0, -0.42);
    // dedication on slate
    const w = 29;
    bow(s, DRUM - 0.05, DRUM + 0.015, -w, w, 1.98, 3.12, '#66707a', 12);
    for (const q of [-1, 1]) bow(s, DRUM - 0.05, DRUM + 0.05, q * w - 0.8, q * w + 0.8, 1.95, 3.17, WALL, 1);
    for (const y of [1.95, 3.12]) bow(s, DRUM - 0.05, DRUM + 0.05, -w, w, y, y + 0.05, WALL, 12);
    inscribe(s, ['DIVO-IOSEPHO-E-DAVIDICA-STIRPE', 'DEIPARAE-VIRGINIS-VIRO', 'CHRISTI-SERVATORIS-NUTRITIO', 'PRAESENTISSIMO-AUSTRIAE-PATRONO', 'NUNCUPATUM-LEOPOLDO-&-IOSEPHO-AUGG-', 'VOTUM', 'CAROLUS-VI-ROM-IMP-ET-HISPAN-REX', 'A-PATRE-AC-FRATRE-ADUMBRATUM-OPUS', 'AERE-AC-MARMORE-DE-INTEGRO-EXSTRUENS', 'M-L-'].map((t, i) => [t, 0.066, 3.045 - i * 0.1, -2.05]), DRUM + 0.017, 'gold', { bend: DRUM + 0.017, fat: 0.018 });
    letter(s, 'CURA SUPREM-AEDIF-CAES-PRAEF- GUNDAC-COM-AB-ALTHANN-AN-1732', [0, 2.035, DRUM + 0.017], 0.038, -2.05, 'gold', { bend: DRUM + 0.017, fat: 0.02 });
    scene(s, -90, 'nativity');
    scene(s, 90, 'magi');
    scene(s, 180, 'presentation');
    PIERS.forEach(({ c, d }, i) => s.at({ pos: [c[0], 0, c[1]], ry: Math.atan2(d[0], d[1]) / RAD }, () => { pier(s, i); pierAngel(s, i); }));
    baldachin(s);
    wedding(s);
  });
}

// ------------------------------------------------------------------ Ankeruhr
const PLASTER = '#d6cebf', GRANITE = '#b5a69c', NIGHT = '#26292e', PATINA = '#6fa593', SAND = '#b3a18d', INK = '#1c1e22', LEAF = '#4d5f56';
/** underside of the bridge above the street, half its span, half its depth */
const UNDER = 9.1, SPAN = 5.0, DEEP = 2.7;
/** face with brow, eyes, nose and mouth about 0.3 m high, looking along +Z */
function mask(s: Sculpt, m: string, o: { eyes?: string; grin?: boolean } = {}) {
  const k = { m, k: 0.02 };
  s.ell([0, 0, 0], [0.105, 0.145, 0.11], k);
  s.ell([0, -0.1, 0.03], [0.065, 0.06, 0.07], k);
  for (const x of [-1, 1]) {
    s.ball([x * 0.042, 0.02, 0.092], 0.03, { m, k: 0.008, cut: true });
    s.ball([x * 0.042, 0.017, 0.078], 0.024, { m: o.eyes ?? m, k: 0.003 });
    s.limb([x * 0.016, 0.052, 0.112], [x * 0.076, 0.05, 0.084], 0.014, 0.01, { m, k: 0.01 });
    s.ball([x * 0.055, -0.035, 0.078], 0.03, k);
  }
  s.limb([0, 0.045, 0.108], [0, -0.028, 0.136], 0.013, 0.023, { m, k: 0.008 });
  s.limb([-0.034, o.grin ? -0.062 : -0.072, 0.092], [0, -0.076, 0.107], 0.012, 0.014, { m, k: 0.004 });
  s.limb([0.034, o.grin ? -0.062 : -0.072, 0.092], [0, -0.076, 0.107], 0.012, 0.014, { m, k: 0.004 });
}
/** flat spiral in the xy plane */
const spiral = (s: Sculpt, c: V3, R: number, w: number, a0: number, turns: number, sg: number, m: string, z = 0.04) => {
  const n = Math.round(turns * 9);
  const p = (i: number): P2 => { const a = a0 * RAD + sg * (i / 9) * 6.2832, r = R * (1 - (0.82 * i) / n); return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) lath(s, p(i), p(i + 1), w, c[2] - z / 2, c[2] + z / 2, m);
};
/** quad between two lines, drawn on both sides; each line runs a -> b at depth z */
const splay = (s: Sculpt, a0: P2, a1: P2, za: number, b0: P2, b1: P2, zb: number, m: string) =>
  s.at({ rx: 90 }, () => s.frustum([[a0[0], -a0[1]], [a1[0], -a1[1]]], [[b0[0], -b0[1]], [b1[0], -b1[1]]], za, zb, m, false));
const disc = (s: Sculpt, c: P2, r: number, z0: number, z1: number, m: string, n = 20) => board(s, Array.from({ length: n }, (_, i): P2 => { const a = (i / n) * 6.2832; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; }), z0, z1, m);

/** narrow serif letters of the clock */
const sign = (s: Sculpt, str: string, p: V3, h: number, m: string, depth: number, track = 0.05) => letter(s, str, p, h, measure(str, h, { face: 'antiqua', track }) * 0.8, m, { face: 'antiqua', track, depth });

/** the body between the two houses, open below */
function bridge(s: Sculpt) {
  const long: P2[] = rect(SPAN, -DEEP, DEEP);
  s.frustum(long, long, 0.38, 1.6, PLASTER);
  for (const q of [-1, 1]) {
    s.block([0, 0.8, q * (DEEP - 0.25)], [SPAN * 2, 1.6, 0.5], PLASTER);
    s.block([q * (SPAN - 0.12), 0.25, 0], [0.24, 0.5, DEEP * 2 - 1], PLASTER);
  }
  moulded(s, long, [[0.02, 1.55], [0.1, 1.6], [0.12, 1.68], [0.12, 1.72]], '#c9c1b2');
  // rooms behind the windows, roof, copper edge
  s.frustum(rect(SPAN, -1.9, 1.75), rect(SPAN, -1.9, 1.75), 1.7, 5.6, '#26332f');
  s.frustum(rect(SPAN, -2.6, 2.6), rect(SPAN, -2.6, 2.6), 5.5, 5.62, NIGHT);
  s.frustum(rect(SPAN, -2.75, 2.75), rect(SPAN, -1.6, 1.6), 5.62, 5.92, PATINA);
  s.block([0, 6.1, 0], [3.36, 0.9, 4.6], PATINA);
  for (const q of [-1, 1]) for (const x of [-1, 1]) {
    s.at({ pos: [x * 3.53, 5.74, q * 2.72], ry: q > 0 ? 0 : 180 }, () => {
      const o: P2[] = Array.from({ length: 10 }, (_, i): P2 => [Math.sin(i * 0.6283) * 0.13, Math.cos(i * 0.6283) * 0.13]);
      s.at({ pos: [-1.47, 0, 0], rz: -90 }, () => s.frustum(o, o, 0, 2.94, q > 0 ? PATINA : '#3f5c52', false));
    });
    for (const u of [2.75, 4.2]) s.at({ pos: [x * u, 5.77, q * 2.84], ry: q > 0 ? 0 : 180, scale: 0.8 }, () => s.piece(() => {
      mask(s, q > 0 ? PATINA : '#3f5c52');
      for (let i = 0; i < 9; i++) { const a = i * 0.698; s.ball([Math.sin(a) * 0.15, Math.cos(a) * 0.15, 0], 0.05, { k: 0.01, m: q > 0 ? PATINA : '#3f5c52' }); }
    }, 0.035));
  }
}

/** side bays towards Hoher Markt: x runs from the clock to the house, sg = side */
function frontBay(s: Sculpt, sg: Side) {
  const X = (a: number, b: number) => [sg * (a + b) / 2, Math.abs(b - a)] as const;
  const slab = (a: number, b: number, y0: number, y1: number, z0: number, z1: number, m: string) => { const [c, w] = X(a, b); s.block([c, (y0 + y1) / 2, (z0 + z1) / 2], [w, y1 - y0, z1 - z0], m); };
  slab(2.0, SPAN, 1.72, 2.65, 1.7, 2.62, GRANITE);
  slab(2.0, SPAN, 2.65, 2.7, 1.7, 2.66, '#9c8f87');
  slab(2.0, SPAN, 4.24, 5.05, 1.7, 2.6, GRANITE);
  slab(2.0, SPAN, 5.05, 5.12, 1.7, 2.7, NIGHT);
  slab(2.0, SPAN, 5.12, 5.45, 1.7, 2.6, NIGHT);
  slab(2.0, SPAN, 5.45, 5.6, 1.7, 2.78, '#7d7068');
  // frieze of scrolls and bosses
  s.nearOnly(() => { for (let i = 0; i < 7; i++) { spiral(s, [sg * (2.35 + i * 0.4), 5.28, 2.61], 0.1, 0.03, i * 180, 1.4, i % 2 ? 1 : -1, '#4a5156', 0.03); disc(s, [sg * (2.55 + i * 0.4), 5.28], 0.035, 2.6, 2.63, '#4a5156', 8); } });
  // two dark colonnettes, a window between them
  for (const u of [2.72, 4.1]) {
    const x = sg * u;
    s.lathe([[0.16, 2.7], [0.15, 4.08], [0, 4.08]], INK, 16, x, 2.38);
    s.lathe([[0.15, 4.08], [0.24, 4.13], [0.24, 4.2], [0.2, 4.24]], '#7d7068', 16, x, 2.38);
  }
  slab(2.9, 3.92, 2.68, 2.74, 2.0, 2.3, INK);
  // gold curtain in long folds
  const fold = (z: number): P2[] => [...Array.from({ length: 13 }, (_, i): P2 => [sg * (2.56 - (i / 12) * 0.52), z + (i % 2 ? 0.05 : 0) + 0.02 * Math.sin(i * 2)]), [sg * 2.04, 2.1], [sg * 2.56, 2.1]];
  const f0 = fold(2.3), f1 = fold(2.26);
  s.frustum(sg > 0 ? f0 : [...f0].reverse(), sg > 0 ? f1 : [...f1].reverse(), 2.7, 4.24, 'gold');
  // rose bush in a pot before a ribbed gold ground
  for (let i = 0; i < 8; i++) s.block([sg * (4.29 + i * 0.075), 3.46, 2.12 + (i % 2) * 0.03], [0.075, 1.56, 0.1], 'gold');
  const c = sg * 4.56;
  s.at({ pos: [c, 2.7, 2.36] }, () => {
    s.frustum(rect(0.17, -0.12, 0.14), rect(0.25, -0.16, 0.2), 0, 0.3, 'gold');
    s.frustum(rect(0.13, 0.12, 0.165), rect(0.18, 0.15, 0.205), 0.04, 0.26, LEAF);
    s.piece(() => {
      s.limb([0, 0.25, 0], [0, 1.25, -0.02], 0.12, 0.05, { m: '#2b2a22', k: 0.04 });
      for (let i = 0; i < 26; i++) {
        const y = 0.36 + (i / 25) * 0.98, r = 0.2 * Math.sin(Math.min(1, (1.44 - y) * 1.5) * 1.57), a = i * 2.4;
        const p: V3 = [Math.sin(a) * r, y, 0.03 + Math.abs(Math.cos(a)) * 0.13];
        if (i % 3 === 2) s.ell(p, [0.07, 0.045, 0.04], { m: '#3a3a2c', k: 0.006, rz: a * 57 });
        else { s.ball(p, 0.055, { m: i % 2 ? 'gold' : '#a27a2a', k: 0.004 }); s.ring([p[0], p[1], p[2] + 0.045], 0.026, 0.012, [0, 0, 1], { m: 'gold', k: 0.003 }); }
      }
    }, 0.026);
  });
}

/** painted copper figure from the parade */
function parader(s: Sculpt, x: number, y: number, z: number, ry: number, o: HumanOpt, extra: (c: Fig) => void = () => {}) {
  s.at({ pos: [x, y, z], ry, scale: 1.22 }, () => figure(s, 0.034, o, extra));
}

/** clock towards Hoher Markt */
function clockFront(s: Sculpt) {
  const C: P2 = [0, 3.4];
  const G = (y0: number, y1: number, x0: number, x1: number, z0: number, z1: number, m: string) => { for (const q of [-1, 1]) s.block([(q * (x0 + x1)) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], m); };
  const on = (r: number, deg: number, c = C): P2 => [c[0] + Math.cos(deg * RAD) * r, c[1] + Math.sin(deg * RAD) * r];
  // corbelled ledge the basilisk lies on
  s.frustum(rect(2.06, 2.6, 3.2), rect(2.2, 2.6, 3.62), 0.02, 0.5, PLASTER);
  s.block([0, 0.55, 3.13], [4.44, 0.1, 1.06], '#a49a8c');
  s.block([0, 1.1, 2.86], [4.1, 1.0, 0.4], '#4a4a48');
  s.block([0, 1.64, 3.1], [4.5, 0.16, 1.0], '#3a3c3d');
  // housing
  s.block([0, 3.85, 2.55], [4.1, 4.3, 0.5], '#2f4a44');
  s.block([0, 6.75, 2.45], [2.9, 1.7, 0.9], '#5d7f74');
  G(1.72, 2.36, 1.46, 2.06, 2.7, 3.35, PATINA);
  // horseshoe rim and the dark funnel inside it
  const a0 = -230, a1 = 50;
  arcBand(s, C, 1.96, 2.1, a0, a1, 2.75, 3.5, PATINA, 10);
  for (let i = 0; i < 28; i++) { const u = a0 + i * 10, v = u + 10; splay(s, on(1.62, u), on(1.62, v), 2.86, on(1.96, u), on(1.96, v), 3.46, u > -150 && v < -30 ? PATINA : NIGHT); }
  for (const q of [-1, 1]) {
    const e = on(1.96, 50), f = on(1.62, 50);
    splay(s, [q * 1.06, 5.95], [q * f[0], f[1]], 2.86, [q * 1.42, 5.95], [q * e[0], e[1]], 3.46, NIGHT);
    lath(s, [q * 1.42, 5.98], [q * on(2.03, 50)[0], on(2.03, 50)[1]], 0.12, 2.75, 3.5, PATINA);
  }
  s.block([0, 5.1, 2.82], [2.9, 1.9, 0.04], INK);
  s.block([0, 5.93, 3.12], [2.84, 0.09, 0.6], NIGHT);
  s.piece(() => { for (const q of [-1, 1]) for (const [x, y, z] of [[1.24, 5.8, 3.36], [1.3, 5.02, 3.4], [1.62, 4.46, 3.42], [1.78, 3.78, 3.42], [1.7, 2.98, 3.42], [1.28, 2.42, 3.44]]) s.ball([q * x, y, z], 0.1, { m: 'gold', k: 0.002 }); }, 0.045);
  // minute scale
  s.block([0, 5.22, 2.9], [2.08, 0.64, 0.1], '#d8d4c6');
  ['0', '15', '30', '45', '60'].forEach((t, i) => sign(s, t, [-0.84 + i * 0.42, 5.37, 2.95], 0.23, INK, 0.008));
  s.nearOnly(() => {
    for (const y of [5.0, 5.18]) s.block([0, y, 2.955], [1.7, 0.02, 0.012], INK);
    for (let i = 0; i <= 12; i++) s.block([-0.84 + i * 0.14, i % 3 ? 5.09 : 5.11, 2.955], [i % 3 ? 0.014 : 0.03, i % 3 ? 0.18 : 0.23, 0.012], INK);
  });

  // turning face of mosaic: twelve shields round the arms
  const D: P2 = [0, 3.3];
  disc(s, D, 1.62, 2.8, 2.88, '#8f7434', 40);
  arcBand(s, D, 1.53, 1.58, 0, 360, 2.88, 2.895, '#2b3f78', 12);
  s.nearOnly(() => {
    for (let i = 0; i < 12; i++) {
      const c = on(1.2, 15 + i * 30, D);
      disc(s, c, 0.31, 2.88, 2.892, '#a9bccb', 14);
      disc(s, c, 0.27, 2.892, 2.9, '#4b443f', 14);
      s.at({ pos: [c[0], c[1], 2.9] }, () => {
        board(s, [[-0.17, 0.18], [-0.18, -0.02], [-0.11, -0.15], [0, -0.22], [0.11, -0.15], [0.18, -0.02], [0.17, 0.18]], 0, 0.02, '#756b62');
        const L = (a: P2, b: P2, w = 0.035) => lath(s, a, b, w, 0.02, 0.05, 'gold');
        const R = (x: number, y: number, r: number, u = 0, v = 360) => arcBand(s, [x, y], r - 0.03, r, u, v, 0.02, 0.05, 'gold', 45);
        const B = (x: number, y: number, r: number) => disc(s, [x, y], r, 0.02, 0.06, 'gold', 7);
        [
          () => { L([0, -0.13], [0, 0.12]); for (const q of [-1, 1]) L([0, 0.1], [q * 0.13, 0.14], 0.06); R(0, 0.02, 0.07); R(0, -0.07, 0.055); },
          () => { B(0, 0.02, 0.08); B(0, 0.11, 0.05); L([-0.09, -0.12], [0.09, -0.12], 0.06); },
          () => { L([0, -0.12], [0, 0.0]); B(0, 0.05, 0.08); L([-0.07, -0.13], [0.07, -0.13]); },
          () => { B(-0.07, 0.08, 0.055); B(0.07, 0.08, 0.055); B(0, -0.07, 0.055); },
          () => { L([-0.1, -0.05], [0.05, 0.06], 0.06); B(0.08, 0.09, 0.04); B(-0.1, 0.08, 0.03); B(0.08, -0.08, 0.03); },
          () => { R(0, 0, 0.1, 180, 360); L([-0.085, 0], [-0.1, 0.13]); L([0.085, 0], [0.1, 0.13]); L([-0.09, 0.09], [0.09, 0.09], 0.02); L([-0.06, -0.14], [0.06, -0.14]); },
          () => { B(0, 0, 0.1); L([-0.09, 0.06], [-0.1, -0.1]); L([0.09, 0.06], [0.1, -0.1]); },
          () => { B(0, -0.04, 0.09); L([-0.11, -0.09], [0.11, -0.09], 0.05); },
          () => { R(0, 0, 0.12); B(0, 0, 0.04); },
          () => { L([-0.1, -0.11], [0.08, 0.09]); L([0.1, -0.11], [-0.08, 0.09]); L([-0.12, 0.05], [-0.04, 0.13], 0.06); L([0.12, 0.05], [0.04, 0.13], 0.06); },
          () => { R(0, 0, 0.12); for (let k = 0; k < 4; k++) L([Math.cos(k * 0.785) * -0.13, Math.sin(k * 0.785) * -0.13], [Math.cos(k * 0.785) * 0.13, Math.sin(k * 0.785) * 0.13], 0.025); },
          () => { L([0, -0.13], [0, 0.13]); R(0, 0.09, 0.05); R(0, -0.03, 0.09, 200, 340); },
        ][i]();
      });
    }
    for (let i = 0; i < 28; i++) { const c = on(0.82, i * 12.86, D); disc(s, c, 0.05, 2.88, 2.91, i % 2 ? 'gold' : '#c89a3c', 6); }
    s.block([0, 3.3, 2.9], [1.0, 1.24, 0.05], '#7a5a1e');
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) s.block([-0.31 + i * 0.31, 3.75 - k * 0.27, 2.935], [0.28, 0.24, 0.03], i === 1 ? '#c9c7c2' : '#7a2f2b');
    s.block([0, 3.615, 2.94], [0.9, 0.09, 0.035], '#c9c7c2');
    // double eagle
    board(s, [[-0.09, 3.18], [-0.11, 2.95], [0, 2.78], [0.11, 2.95], [0.09, 3.18]], 2.92, 2.99, 'gold');
    for (const q of [-1, 1]) {
      for (let k = 0; k < 5; k++) lath(s, [q * 0.09, 3.14 - k * 0.05], [q * (0.4 - k * 0.045), 3.26 - k * 0.12], 0.05, 2.92, 2.97, 'gold', 0.03);
      lath(s, [q * 0.03, 3.16], [q * 0.1, 3.32], 0.05, 2.92, 2.98, 'gold');
      lath(s, [q * 0.1, 3.32], [q * 0.19, 3.3], 0.045, 2.92, 2.98, 'gold', 0.015);
      lath(s, [q * 0.06, 2.9], [q * 0.2, 2.76], 0.04, 2.92, 2.97, 'gold');
    }
  });
  // shield with the hour, its point on the minute scale
  s.at({ pos: [-0.3, 4.68, 3.28] }, () => {
    board(s, [[-0.17, 0.12], [-0.2, -0.12], [-0.12, -0.24], [0.12, -0.24], [0.2, -0.12], [0.17, 0.12], [0.06, 0.2], [0, 0.32], [-0.06, 0.2]], -0.03, 0.03, '#20232c');
    for (let i = -1; i <= 1; i++) { s.block([i * 0.075, -0.05, 0.035], [0.035, 0.26, 0.012], '#e6e3da'); for (const y of [-0.17, 0.07]) s.block([i * 0.075, y, 0.035], [0.06, 0.02, 0.013], '#e6e3da'); }
    s.piece(() => { for (const q of [-1, 1]) for (let i = 0; i < 4; i++) s.ell([q * (0.2 + i * 0.035), -0.02 - i * 0.02 - (i % 2) * 0.02, 0.01 - i * 0.008], [0.036, 0.19 - i * 0.022, 0.03], { m: 'gold', k: 0.004, rz: q * (-6 - i * 5) }); }, 0.022);
    s.limb([0, -0.2, -0.05], [0, -0.45, -0.2], 0.02, 0.02, { m: INK });
  });

  // duke and duchess of the third hour, the next figure still under the rim
  parader(s, -0.5, 2.0, 3.16, 18, { tone: '#7b6650', skin: '#7b6650', female: true, dress: 'gown', cloth: '#41513f', hair: 'none', footR: [-0.08, 0.07, 0.12], handR: [-0.24, 0.86, 0.12], handL: [0.33, 1.06, 0.26], elbowL: [0.4, -1, -0.2], head: { yaw: 14, pitch: 8 } }, (c) => {
    const { H } = c;
    cloth(c, [hoop([0, 1.36, 0], 0.17, 0.13), hoop([0, 1.0, 0], 0.17, 0.15), hoop([0, 0.5, 0], 0.22, 0.19), hoop([0, 0.03, 0], 0.27, 0.25)], { closed: true, folds: 9, amp: 0.03, top: 0.25, m: '#41513f' });
    cloth(c, [[[-0.18, 1.42, 0.04], [-0.22, 1.4, -0.1], [0, 1.42, -0.17], [0.18, 1.42, -0.1]], [[-0.27, 0.8, 0.05], [-0.28, 0.8, -0.14], [0, 0.8, -0.23], [0.24, 0.8, -0.14]], [[-0.32, 0.05, 0.05], [-0.34, 0.05, -0.18], [0, 0.05, -0.32], [0.28, 0.05, -0.18]]], { folds: 5, amp: 0.03, m: '#38473a' });
    s.detail(() => {
      s.ell(H(0, 0.05, -0.02), [0.1, 0.105, 0.115], { m: '#54503f', k: 0.01 });
      for (const q of [-1, 1]) { s.ring(H(q * 0.105, -0.01, -0.01), 0.04, 0.012, norm(sub(H(1, 0, 0), H(0, 0, 0))), { m: '#d8d5c8', k: 0.003 }); for (let i = 0; i < 6; i++) s.ball(H(q * (0.085 - i * 0.006), -0.08 - i * 0.045, 0.06 + i * 0.018), 0.017, { m: '#d8d5c8', k: 0.003 }); }
    }, 0.015, 0.5);
    s.ring([-0.24, 0.72, 0.2], 0.095, 0.024, [0.3, 0, 1], { m: '#2b2f28', k: 0.004 });
  });
  parader(s, -0.06, 2.02, 3.02, 12, { tone: '#8a6f58', dress: 'robe', cloth: '#5a4a46', hair: 'none', beard: 'full', hairTone: '#5b4636', handR: [-0.3, 1.1, 0.22], handL: [0.28, 0.98, 0.26], head: { yaw: -18, pitch: 4 } }, (c) => {
    const { H } = c;
    s.detail(() => {
      s.ell(H(0, 0.075, -0.02), [0.108, 0.115, 0.118], { m: '#dedcd4', k: 0.02 });
      for (const q of [-1, 1]) s.tube([H(q * 0.09, 0.02, -0.02), H(q * 0.1, -0.1, -0.02), H(q * 0.1, -0.24, 0.02)], [0.045, 0.05, 0.03], { m: '#dedcd4', k: 0.02 });
      s.tube([H(-0.08, -0.05, -0.09), H(0, -0.12, -0.12), H(0.08, -0.05, -0.09)], 0.07, { m: '#dedcd4', k: 0.03 });
    }, 0.018, 0.5);
    cloth(c, [[[0.22, 1.05, 0.12], [0.3, 1.02, 0.14], [0.36, 1.0, 0.1]], [[0.22, 0.75, 0.16], [0.29, 0.72, 0.2], [0.36, 0.76, 0.12]], [[0.24, 0.5, 0.15], [0.29, 0.44, 0.18], [0.33, 0.5, 0.12]]], { folds: 2, amp: 0.02, m: '#dedcd4' });
  });
  parader(s, 1.24, 2.1, 2.96, 50, { tone: '#8a6f58', dress: 'robe', cloth: '#6b2f3a', beard: 'full', hairTone: '#8d867c', handL: [0.12, 1.1, 0.26], handR: [-0.12, 1.0, 0.26] }, (c) => {
    cloth(c, [[[-0.2, 1.42, 0.06], [-0.22, 1.42, -0.1], [0, 1.44, -0.18], [0.22, 1.42, -0.1], [0.2, 1.42, 0.06]], [[-0.27, 0.8, 0.1], [-0.3, 0.8, -0.14], [0, 0.8, -0.26], [0.3, 0.8, -0.14], [0.27, 0.8, 0.1]], [[-0.28, 0.08, 0.1], [-0.32, 0.08, -0.16], [0, 0.08, -0.3], [0.32, 0.08, -0.16], [0.28, 0.08, 0.1]]], { folds: 7, amp: 0.035, m: '#b5822c' });
  });
  // figures passing behind the side windows
  parader(s, -3.4, 2.02, 2.02, 40, { tone: '#9a9384', dress: 'robe', cloth: '#5b6461', hat: 'hood', handL: [0.12, 1.12, 0.28], handR: [-0.14, 1.16, 0.26] });
  parader(s, 3.38, 2.02, 2.02, -10, { tone: '#7b6550', dress: 'cuirass', cloth: '#a37a34', beard: 'full', hair: 'curly', hairTone: '#4b3d31', handL: [0.14, 1.12, 0.26], handR: [-0.2, 1.05, 0.24] });

  // sun
  s.block([0, 6.58, 2.85], [2.42, 1.4, 0.12], '#2b1a16');
  G(5.95, 7.4, 1.2, 1.42, 2.6, 3.3, GRANITE);
  s.nearOnly(() => {
    const S: P2 = [0, 6.32];
    for (let i = 0; i < 44; i++) {
      const a = ((i + 0.5) / 44) * 360;
      let p = on(0.22, a, S);
      for (let k = 1; k <= 5; k++) { const q = on(0.22 + k * 0.095, a + 4 * Math.sin(k * 1.9), S); if (q[1] > 5.92) lath(s, p, q, 0.036 - k * 0.003, 2.92, 2.95, 'gold'); p = q; }
      // arrows beyond the rays
      let r = 0.76;
      while (r < 1.6) { const q = on(r + 0.08, a, S); if (Math.abs(q[0]) > 1.17 || q[1] > 7.24 || q[1] < 5.95) break; r += 0.08; }
      if (r > 0.8) { lath(s, on(0.76, a, S), on(r, a, S), 0.014, 2.92, 2.94, 'gold'); lath(s, on(0.74, a, S), on(0.86, a, S), 0.055, 2.92, 2.95, 'gold', 0.02); }
    }
  });
  s.at({ pos: [0, 6.32, 2.93], scale: 1.6 }, () => s.piece(() => { s.ell([0, -0.01, 0.01], [0.142, 0.145, 0.075], { m: 'gold', k: 0.03 }); mask(s, 'gold', { grin: true }); }, 0.018));

  // copper arch with interlaced gold rings
  const A: P2 = [0, 5.32];
  const rise = (x: number) => A[1] + Math.sqrt(2.65 ** 2 - x * x);
  for (let i = 0; i < 12; i++) { const [a, b] = [-1.56 + i * 0.26, -1.3 + i * 0.26]; board(s, [[a, rise(a) - 0.45], [b, rise(b) - 0.45], [b, rise(b)], [a, rise(a)]], 2.35, 3.55, PATINA); }
  s.nearOnly(() => {
    for (let i = 0; i < 9; i++) {
      const big = i % 2 === 0, c = 90 + (i - 4) * 7;
      const e = (t: number): P2 => { const u = c + Math.cos(t) * (big ? 5.2 : 6.2), r = 2.43 + Math.sin(t + (i - 4) * 0.12) * (big ? 0.13 : 0.1); return on(r, u, A); };
      for (let k = 0; k < 16; k++) lath(s, e(k * 0.3927), e((k + 1) * 0.3927), 0.03, 3.55, 3.575, 'gold');
    }
  });
  s.piece(() => { for (let i = 0; i < 9; i++) { const u = 90 + (i - 4) * 7; const b = (r: number, d: number, q: number) => { const p = on(r, u + d, A); s.ball([p[0], p[1], 3.56], q, { m: 'gold', k: 0.002 }); }; b(2.43, 0, i % 2 ? 0.055 : 0.07); if (i < 8) b(2.57, 3.5, 0.035); } for (const u of [55.8, 124.2]) { const p = on(2.43, u, A); s.ball([p[0], p[1], 3.56], 0.04, { m: 'gold' }); } }, 0.03);
  // pylons ending in curling leaves; a child with a butterfly, Death with the hourglass
  G(5.1, 5.95, 1.44, 2.06, 2.6, 3.42, PATINA);
  for (const q of [-1, 1] as const) {
    s.at({ pos: [q * 1.75, 5.95, 3.02] }, () => {
      s.frustum(rect(0.31, -0.38, 0.36), rect(0.31, -0.34, 0.3), 0, 0.95, PATINA);
      s.piece(() => {
        const m = { m: PATINA, k: 0.02 };
        for (const [x, y, R, t] of [[0.04, 0.78, 0.09, 30], [-0.12, 0.46, 0.075, 200], [0.16, 0.5, 0.08, 0]]) {
          s.tube(Array.from({ length: 13 }, (_, k): V3 => { const a = t * RAD + k * 0.75, r = R * (1 - k * 0.065); return [x + Math.cos(a) * r, y + Math.sin(a) * r, 0.3]; }), Array.from({ length: 13 }, (_, k) => 0.036 - k * 0.0008), m);
          s.tube(spline([[x + (x > 0 ? 0.08 : -0.08), y, 0.3], [x * 1.1, y - 0.3, 0.33], [x * 0.7, 0.02, 0.36]], 3), [0.04, 0.045, 0.045, 0.042, 0.04, 0.036, 0.03], { ...m, k: 0.035 });
        }
        s.ell([0, 0.97, 0], [0.33, 0.12, 0.33], m);
      }, 0.034);
      for (const [x, y] of [[-0.21, 0.96], [0.2, 1.02]]) { spiral(s, [x, y, 0.32], 0.15, 0.05, x < 0 ? 0 : 180, 1.6, x < 0 ? 1 : -1, PATINA, 0.12); splay(s, [x - 0.07, y - 0.12], [x + 0.07, y - 0.12], 0.36, [x * 0.9 - 0.04, 0.05], [x * 0.9 + 0.04, 0.05], 0.38, PATINA); }
      if (q < 0) s.at({ pos: [0.02, 0.98, 0.05], ry: -25, scale: 0.68 }, () => {
        const j = figure(s, 0.022, { child: true, tone: PATINA, hair: 'curly', girth: 1.1, pelvis: [0, 0.42, 0], footL: [0.14, 0.05, 0.25], footR: [-0.14, 0.05, 0.2], lean: -4, handL: [0.42, 1.5, 0.12], elbowL: [1, 0, 0.2], handR: [-0.5, 0.72, 0.2], head: { yaw: 25, pitch: -28 } });
        s.piece(() => { const b = add(j.handL, [0.02, 0.14, 0]); for (const x of [-1, 1]) { s.ell(add(b, [x * 0.09, 0.05, 0]), [0.1, 0.065, 0.016], { m: 'gold', rz: x * 30 }); s.ell(add(b, [x * 0.06, -0.03, 0]), [0.055, 0.04, 0.014], { m: 'gold', rz: x * -30 }); } s.limb(add(b, [0, -0.07, 0]), add(b, [0, 0.07, 0]), 0.018, 0.012, { m: 'gold' }); }, 0.02);
      });
      else s.at({ pos: [0, 0.62, 0.05], ry: 10, scale: 0.78 }, () => {
        const j = figure(s, 0.022, { tone: PATINA, hair: 'bald', girth: 0.85, age: 1, muscle: 1.5, traits: { hollow: 1, nose: 0.4 }, pelvis: [0, 0.5, -0.05], footL: [0.14, 0.07, 0.25], footR: [-0.14, 0.07, 0.25], handR: [-0.02, 1.66, 0.0], elbowR: [-1, 0.7, 0], handL: [0.24, 0.92, 0.32], elbowL: [1, -0.4, 0], holdL: [0, 1, 0], gripRadius: 0.03, head: { pitch: 6 } });
        s.piece(() => { for (const x of [-1, 1]) { const e = add(j.head, add(mul(j.look, 0.082), [x * 0.035, 0.0, 0])); s.ball(e, 0.02, { m: '#22302b' }); } s.limb(add(j.head, add(mul(j.look, 0.09), [-0.035, -0.085, 0])), add(j.head, add(mul(j.look, 0.09), [0.035, -0.085, 0])), 0.012, 0.012, { m: '#22302b' }); }, 0.014);
        const g = j.gripL;
        s.at({ pos: [g[0], g[1] - 0.12, g[2] + 0.03] }, () => { s.lathe([[0, 0], [0.07, 0], [0.07, 0.025], [0.05, 0.03], [0.05, 0.1], [0.012, 0.16], [0.05, 0.22], [0.05, 0.29], [0.07, 0.295], [0.07, 0.32], [0, 0.32]], 'gold', 12); for (let i = 0; i < 3; i++) s.block([Math.sin(i * 2.1) * 0.06, 0.16, Math.cos(i * 2.1) * 0.06], [0.014, 0.28, 0.014], NIGHT); });
        s.ring(add(j.head, [0, 0.03, -0.09]), 0.13, 0.016, [0, 0, 1], { m: 'gold' });
      });
    });
  }

  // carpet of gold and green squares
  s.block([0, 1.32, 3.62], [2.42, 1.06, 0.05], '#a8842e');
  for (const q of [-1, 1]) lath(s, [q * 1.2, 1.82], [q * 1.24, 2.5], 0.05, 3.5, 3.56, 'gold');
  const N = 8, w = 2.42 / N;
  const green = new Set([0, 3, 4, 7, 9, 10, 13, 14, 17, 18, 21, 22]);
  for (let r = 0; r < 3; r++) for (let i = 0; i < N; i++) {
    const g = green.has(r * N + i), x = -1.21 + (i + 0.5) * w, y = 1.68 - r * 0.29;
    s.block([x, y, 3.655], [w - 0.05, 0.24, 0.02], g ? '#2f4d44' : 'gold');
    s.nearOnly(() => { for (let k = 0; k < 4; k++) s.block(g ? [x, y - 0.08 + k * 0.053, 3.668] : [x - 0.09 + k * 0.06, y, 3.668], g ? [w - 0.08, 0.02, 0.012] : [0.022, 0.2, 0.012], g ? '#5c8574' : '#ffd76a'); });
  }
  s.nearOnly(() => { for (let i = 0; i <= N; i++) s.block([-1.21 + i * w, 1.38, 3.665], [0.03, 0.9, 0.04], 'gold'); for (let r = 0; r < 4; r++) s.block([0, 1.83 - r * 0.29, 3.668], [2.44, 0.03, 0.04], 'gold'); });
  s.block([0, 0.68, 3.63], [2.4, 0.3, 0.04], '#8a6a22');
  for (let i = 0; i < N; i++) {
    const x = -1.21 + (i + 0.5) * w;
    s.nearOnly(() => { for (const q of [-1, 1]) spiral(s, [x + q * 0.055, 0.8, 3.66], 0.055, 0.02, 90, 1.2, q, 'gold', 0.03); lath(s, [x, 0.74], [x, 0.56], 0.02, 3.65, 3.67, 'gold'); });
    board(s, [[x - w / 2, 0.52], [x - w / 2 + 0.01, 0.36], [x - w / 4, 0.3], [x, 0.33 - (i % 2) * 0.03], [x + w / 4, 0.3], [x + w / 2 - 0.01, 0.36], [x + w / 2, 0.52]], 3.62, 3.67, 'gold');
  }
  for (let i = 0; i <= N; i++) { const c: P2 = [-1.21 + i * w, 0.58]; disc(s, c, 0.095, 3.64, 3.69, 'gold', 12); disc(s, c, 0.045, 3.69, 3.71, 'gold', 8); lath(s, [c[0], 0.68], [c[0], 0.95], 0.05, 3.64, 3.68, 'gold', 0.02); }

  // basilisk lying behind the carpet: head and paw on one side, back, leg and claws on the other
  s.piece(() => {
    const m = { m: PATINA, k: 0.05 }, y = 0.6;
    s.limb([-0.9, y + 0.5, 3.2], [-1.55, y + 0.52, 3.24], 0.4, 0.4, { ...m, bump: { size: 0.12, amp: 0.03 } });
    s.ell([-1.72, y + 0.62, 3.28], [0.42, 0.32, 0.38], m);
    s.ell([-2.0, y + 0.46, 3.3], [0.32, 0.18, 0.32], m);
    s.tube(spline([[-2.3, y + 0.42, 3.36], [-2.05, y + 0.33, 3.62], [-1.7, y + 0.4, 3.66], [-1.4, y + 0.3, 3.6]], 4), 0.055, { m: '#1f342e', k: 0.008, cut: true });
    for (let i = 0; i < 16; i++) s.ell([-1.62 + (i % 4) * 0.11, y + 0.78 - Math.floor(i / 4) * 0.11, 3.55 - Math.floor(i / 4) * 0.004 - (i % 4) * 0.012], [0.055, 0.05, 0.04], { ...m, k: 0.008 });
    for (const z of [3.02, 3.58]) { const q = z > 3.3 ? 1 : -1; s.ell([-1.78, y + 0.76, z], [0.17, 0.13, 0.1], m); s.ell([-1.8, y + 0.74, z + q * 0.075], [0.11, 0.07, 0.05], { m: 'gold', k: 0.004 }); s.ell([-1.8, y + 0.74, z + q * 0.118], [0.035, 0.05, 0.016], { m: INK, k: 0.002 }); }
    for (const z of [3.16, 3.42]) s.ball([-2.22, y + 0.6, z], 0.05, { ...m, k: 0.02 });
    // fore paw
    s.limb([-1.3, y + 0.28, 3.55], [-1.8, y + 0.14, 3.62], 0.14, 0.11, { ...m, bump: { size: 0.1, amp: 0.024 } });
    for (let i = 0; i < 4; i++) { const p: V3 = [-2.12 - 0.03 * Math.sin(i), y + 0.09, 3.36 + i * 0.1]; s.limb([-1.8, y + 0.15, 3.52 + i * 0.03], p, 0.075, 0.06, { ...m, k: 0.02 }); s.limb(p, add(p, [-0.1, -0.05, 0.01]), 0.055, 0.016, { m: 'gold', k: 0.004 }); }
    // hind part
    s.limb([1.0, y + 0.55, 3.2], [1.75, y + 0.5, 3.22], 0.4, 0.36, { ...m, bump: { size: 0.13, amp: 0.035 } });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) s.ell([1.2 + i * 0.1, y + 0.72 - r * 0.16, 3.52 - 0.03 * r + r * 0.06], [0.055, 0.09, 0.03], { ...m, k: 0.008 });
    s.tube(spline([[1.95, y + 0.55, 3.25], [2.05, y + 0.35, 3.45], [1.7, y + 0.22, 3.58], [1.3, y + 0.2, 3.56]], 3), [0.2, 0.19, 0.17, 0.16, 0.15, 0.14, 0.14, 0.14, 0.13, 0.12], { ...m, bump: { size: 0.1, amp: 0.024 } });
    for (let i = 0; i < 3; i++) { const p: V3 = [1.98 + 0.05 * i, y + 0.09, 3.42 + i * 0.1]; s.limb([1.8, y + 0.2, 3.5], p, 0.08, 0.06, { ...m, k: 0.02 }); s.limb(p, add(p, [0.09, -0.05, 0.03]), 0.055, 0.016, { m: 'gold', k: 0.004 }); }
  }, 0.045);
}

/** clock towards Bauernmarkt, drawn looking along +Z */
function clockBack(s: Sculpt) {
  const Z = 3.0;
  const G = (y0: number, y1: number, x0: number, x1: number, z0: number, z1: number, m: string) => { for (const q of [-1, 1]) s.block([(q * (x0 + x1)) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], m); };
  // side bays
  G(1.72, 2.6, 2.0, SPAN, 1.8, 2.62, SAND);
  G(4.4, 5.1, 2.0, SPAN, 1.8, 2.6, SAND);
  G(5.1, 5.2, 2.0, SPAN, 1.8, 2.68, SAND);
  G(5.2, 5.62, 2.0, SPAN, 1.8, 2.6, SAND);
  G(2.6, 4.4, 4.86, SPAN, 1.8, 2.6, SAND);
  G(2.6, 4.4, 2.07, 4.86, 1.86, 1.96, '#5d7488');
  for (const q of [-1, 1]) {
    for (const x of [2.45, 3.12, 3.78, 4.45]) s.block([q * x, 3.5, 1.98], [0.05, 1.8, 0.06], '#8d8f8c');
    for (const y of [2.85, 4.12]) s.block([q * 3.46, y, 1.98], [2.8, 0.05, 0.06], '#8d8f8c');
    for (const [u, turn] of [[2.72, 0], [4.17, 180]]) s.at({ pos: [q * u, 2.6, 2.36] }, () => {
      s.block([0, 0.08, -0.1], [0.42, 0.24, 0.66], SAND);
      s.block([0, 1.72, -0.1], [0.36, 0.18, 0.62], SAND);
      s.lathe([[0, 1.5], [0.12, 1.5], [0.19, 1.56], [0.19, 1.64]], SAND, 14);
      s.at({ pos: [0, 0.18, 0], ry: turn, scale: 0.79 }, () => human(s, { child: true, tone: '#c9b7a1', hair: 'bob', girth: 1.05, footL: [0.09, 0.07, 0.04], footR: [-0.09, 0.07, 0.0], handL: [0.2, 0.92, -0.16], handR: [-0.2, 0.92, -0.16], elbowL: [1, 0, -0.3], elbowR: [-1, 0, -0.3], head: { pitch: 2 } }));
    });
  }
  // stone round the clock, half columns in the piers
  s.block([0, 3.7, 2.45], [4.14, 4.0, 0.5], SAND);
  G(1.72, 5.85, 1.42, 1.54, 2.6, Z + 0.05, SAND);
  G(1.72, 5.85, 1.96, 2.08, 2.6, Z + 0.05, SAND);
  G(1.72, 2.35, 1.54, 1.96, 2.6, Z + 0.05, SAND);
  G(5.1, 5.85, 1.54, 1.96, 2.6, Z + 0.05, SAND);
  for (const q of [-1, 1]) {
    s.lathe([[0.2, 2.35], [0.2, 5.1]], SAND, 20, q * 1.75, 2.8);
    s.nearOnly(() => { for (const y of [2.45, 4.98]) for (let k = -2; k <= 2; k++) s.block([q * 1.75 + k * 0.075, y, 2.99 - Math.abs(k) * 0.03], [0.035, 0.24, 0.04], '#cbb8a0'); });
  }
  s.block([0, 2.0, 2.8], [2.84, 0.6, 0.36], SAND);
  s.block([0, 5.32, 2.8], [2.84, 1.1, 0.36], SAND);
  s.block([0, 5.5, 2.96], [1.1, 0.45, 0.16], SAND);
  s.block([0, 5.76, 2.97], [1.2, 0.07, 0.22], NIGHT);
  s.block([0, 5.83, 2.9], [2.9, 0.06, 0.3], '#8b7a68');
  s.block([0, 1.95, 2.96], [1.1, 0.45, 0.16], SAND);
  // face
  s.block([0, 3.55, 2.72], [2.5, 2.5, 0.06], '#17211f');
  for (const q of [-1, 1]) { s.block([q * 1.23, 3.55, 2.8], [0.06, 2.52, 0.12], 'gold'); s.block([0, 3.55 + q * 1.23, 2.8], [2.52, 0.06, 0.12], 'gold'); }
  s.at({ pos: [0, 3.55, 2.75] }, () => {
    const at = (r: number, deg: number): P2 => [Math.sin(deg * RAD) * r, Math.cos(deg * RAD) * r];
    disc(s, [0, 0], 1.13, 0, 0.04, '#25407c', 36);
    arcBand(s, [0, 0], 1.12, 1.16, 0, 360, 0, 0.08, 'gold', 15);
    disc(s, [0, 0], 0.74, 0.04, 0.05, '#5b656c', 32);
    arcBand(s, [0, 0], 0.72, 0.76, 0, 360, 0.04, 0.09, 'gold', 15);
    s.nearOnly(() => { for (let i = 0; i < 60; i++) if (i % 5) lath(s, at(0.65, i * 6), at(0.72, i * 6), 0.022, 0.05, 0.065, INK); });
    for (const v of [[[-0.74, 0], [0.74, 0]], [[0, -0.74], [0, 0.74]]] as P2[][]) lath(s, v[0], v[1], 0.018, 0.05, 0.065, '#33383b');
    for (let h = 1; h <= 12; h++) { const c = at(0.94, h * 30); disc(s, c, 0.18, 0.04, 0.06, '#59636a', 18); arcBand(s, c, 0.175, 0.205, 0, 360, 0.04, 0.1, 'gold', 24); sign(s, String(h), [c[0], c[1], 0.06], 0.2, INK, 0.008); }
    // hands: a pointing hand and an arrow at ten past three
    for (const [deg, L] of [[95, 0.5], [60, 0.78]]) { lath(s, [0, 0], at(L - 0.1, deg), 0.07, 0.1, 0.13, 'gold', 0.03); lath(s, at(L - 0.12, deg), at(L, deg), 0.12, 0.1, 0.13, 'gold', 0.005); }
    s.piece(() => { s.ell([0, 0, 0.13], [0.09, 0.08, 0.04], { m: 'gold' }); for (let k = 0; k < 4; k++) s.limb([0.02, 0.04 - k * 0.028, 0.15], [0.12, 0.03 - k * 0.03, 0.15], 0.018, 0.016, { m: 'gold', k: 0.004 }); }, 0.02);
  });
  // gable
  const top: P2 = [0, 4.98];
  const seg = (r: number, half: number, y0: number, z0: number, z1: number, m: string) => { for (const q of [-1, 1]) { const p = (d: number): P2 => [top[0] + q * Math.sin(d * RAD) * r, top[1] + Math.cos(d * RAD) * r]; const n = 6, d0 = Math.asin(0.4 / r) / RAD, d1 = Math.asin(half / r) / RAD; for (let i = 0; i < n; i++) { const a = p(d0 + ((d1 - d0) * i) / n), b = p(d0 + ((d1 - d0) * (i + 1)) / n); board(s, q > 0 ? [[a[0], y0], [b[0], y0], b, a] : [[b[0], y0], [a[0], y0], a, b], z0, z1, m); } } };
  seg(2.7, 1.44, 5.85, 2.2, 2.92, SAND);
  s.block([0, 6.38, 2.55], [0.84, 1.08, 0.72], SAND);
  for (const [r0, r1, z] of [[2.52, 2.62, 3.0], [2.6, 2.72, 3.1]]) for (const q of [-1, 1]) arcBand(s, top, r0, r1, 90 - q * 9, 90 - q * 32.5, 2.6, z, SAND, 5);
  for (const [r, w] of [[0.42, 3.0], [0.5, 3.1]]) arcBand(s, [0, 7.36], r, r + 0.09, 200, 340, 2.6, w, SAND, 15);
  for (const q of [-1, 1]) arcBand(s, top, 2.7, 2.92, 90 - q * 8, 90 - q * 33, 2.3, 3.06, PATINA, 5);
  s.piece(() => {
    for (const q of [-1, 1]) {
      const g = Array.from({ length: 9 }, (_, i): V3 => { const a = (9 + i * 2.8) * RAD; return [q * Math.sin(a) * 2.8, top[1] + Math.cos(a) * 2.8, 3.06]; });
      s.tube(g, g.map((_, i) => 0.15 - i * 0.008), { m: PATINA, k: 0.02, bump: { size: 0.07, amp: 0.02 } });
      g.forEach((p, i) => { for (const d of [-0.05, 0.06]) s.ball([p[0], p[1] + d, p[2] + 0.12 - i * 0.006], 0.032, { m: 'gold', k: 0.003 }); });
      for (let i = 0; i < 9; i++) s.ball([q * (0.24 + 0.055 * (i % 3)), 7.5 - Math.floor(i / 3) * 0.07, 3.14], 0.042, { m: 'gold', k: 0.004 });
    }
  }, 0.034);
  // anchor
  s.block([0, 7.42, 3.16], [0.15, 0.94, 0.1], 'gold');
  s.block([0, 7.9, 3.16], [0.36, 0.07, 0.12], 'gold');
  s.piece(() => {
    const g = { m: 'gold', k: 0.01 };
    s.ring([0, 8.12, 3.16], 0.12, 0.028, [0, 0, 1], g);
    s.limb([0, 7.92, 3.16], [0, 8.02, 3.16], 0.06, 0.04, g);
    s.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = (200 + i * 11.67) * RAD; return [Math.cos(a) * 0.4, 7.36 + Math.sin(a) * 0.38, 3.18]; }), Array.from({ length: 13 }, (_, i) => 0.032 + 0.026 * Math.sin((i / 12) * Math.PI)), g);
    for (const q of [-1, 1]) s.ell([q * 0.4, 7.27, 3.18], [0.05, 0.12, 0.035], { ...g, rz: q * -18 });
    for (let i = 0; i < 8; i++) for (const x of [-1, 1]) s.ring([x * 0.035, 7.08 + i * 0.1, 3.215], 0.03, 0.011, [0, 0, 1], g);
  }, 0.028);
  sign(s, 'DER ANKER', [0, 6.28, 2.92], 0.35, 'gold', 0.05, 0.1);
  // corbels and the year
  for (const q of [-1, 1]) {
    s.block([q * 1.74, 0.92, 2.8], [0.9, 1.36, 0.36], PLASTER);
    for (let k = 0; k < 5; k++) s.block([q * 1.74 + (k - 2) * 0.18, 0.88, 2.99], [0.11, 1.28, 0.05], PLASTER);
    s.block([q * 1.74, 1.64, 2.86], [1.06, 0.18, 0.56], '#c9c1b2');
  }
  s.block([0, 0.95, 2.72], [2.4, 0.82, 0.1], SAND);
  s.block([0, 0.97, 2.78], [2.12, 0.54, 0.06], INK);
  sign(s, 'MCMXIV', [0, 0.97, 2.81], 0.25, 'gold', 0.015, 0.2);
  // eagles on curling leaves
  for (const q of [-1, 1] as const) s.at({ pos: [q * 1.74, 5.85, 2.72] }, () => {
    const dark = '#42685c';
    s.frustum(rect(0.33, -0.36, 0.34), rect(0.28, -0.3, 0.28), 0, 0.95, dark);
    s.piece(() => {
      const m = { m: dark, k: 0.02 };
      for (const [x, y, R, t] of [[0.0, 1.0, 0.1, 30], [0.12, 0.62, 0.09, 200]]) {
        s.tube(Array.from({ length: 13 }, (_, k): V3 => { const a = t * RAD + k * 0.75, r = R * (1 - k * 0.065); return [x + Math.cos(a) * r, y + Math.sin(a) * r, 0.28]; }), Array.from({ length: 13 }, (_, k) => 0.036 - k * 0.0008), m);
        s.tube(spline([[x, y - R, 0.28], [x * 1.2, y - 0.4, 0.31], [x * 0.8 + 0.05, 0.02, 0.34]], 3), [0.04, 0.045, 0.045, 0.042, 0.04, 0.036, 0.03], { ...m, k: 0.035 });
      }
    }, 0.036);
    for (const [x, y] of [[-0.21, 0.98], [0.2, 0.92]]) spiral(s, [x, y, 0.3], 0.15, 0.05, x < 0 ? 0 : 180, 1.6, x < 0 ? 1 : -1, dark, 0.12);
    s.at({ pos: [0, 0.98, 0.05], ry: q * 30 }, () => s.piece(() => {
      const m = { m: PATINA, k: 0.05 };
      s.limb([0, 0.3, 0], [0, 0.72, 0.03], 0.2, 0.15, { ...m, bump: { size: 0.06, amp: 0.014 } });
      s.limb([0, 0.8, 0.04], [0, 0.98, 0.03], 0.11, 0.09, m);
      s.ell([q * 0.03, 1.03, 0.04], [0.11, 0.085, 0.09], m);
      s.tube([[q * 0.1, 1.04, 0.05], [q * 0.17, 1.03, 0.06], [q * 0.2, 0.96, 0.065]], [0.045, 0.036, 0.01], { ...m, k: 0.01 });
      for (const z of [-0.04, 0.12]) s.ball([q * 0.07, 1.05, z], 0.017, { m: 'gold', k: 0.002 });
      for (const x of [-1, 1]) { for (let i = 0; i < 5; i++) s.tube([[x * (0.19 - i * 0.018), 0.76 - i * 0.02, -0.02 - i * 0.05], [x * (0.23 - i * 0.02), 0.42, 0.02 - i * 0.05], [x * (0.15 - i * 0.02), 0.02 - i * 0.02, -0.04 - i * 0.05]], [0.05, 0.06, 0.022], { m: '#34544a', k: 0.006 }); s.limb([x * 0.09, 0.2, 0.08], [x * 0.09, 0.02, 0.12], 0.07, 0.04, m); }
      s.limb([0, 0.25, -0.12], [0, -0.12, -0.24], 0.11, 0.07, m);
    }, 0.036));
  });
}

/** relief under the bridge: four sphinxes holding the starry globe with its zodiac belt; drawn with +Z down to the street */
function soffit(s: Sculpt) {
  const m0 = '#ddd7cb', R = 1.86;
  s.block([0, 0, -0.02], [9.5, 4.4, 0.06], m0);
  disc(s, [0, 0], R, 0.01, 0.06, m0, 48);
  s.nearOnly(() => {
    for (let i = 0; i < 64; i++) {
      const a = i * 2.39996, r = R * 0.95 * Math.sqrt((i + 0.5) / 64), c: P2 = [Math.cos(a) * r, Math.sin(a) * r];
      if (Math.abs(c[1]) < 0.42) continue;
      const L = 0.05 + 0.035 * (i % 3 === 0 ? 1 : 0);
      for (let k = 0; k < 3; k++) { const b = k * 1.047 + i, d: P2 = [Math.cos(b) * L, Math.sin(b) * L]; lath(s, [c[0] - d[0], c[1] - d[1]], [c[0] + d[0], c[1] + d[1]], 0.026, 0.06, 0.08, m0); }
    }
  });
  s.block([0, 0, 0.06], [R * 2, 0.66, 0.08], m0);
  s.piece(() => {
    const m = { m: m0, k: 0.02 }, z = 0.12;
    // scales, virgin, lion, crayfish, twins
    s.limb([-1.55, 0.2, z], [-1.3, 0.2, z], 0.018, 0.018, m); for (const x of [-1.55, -1.3]) { s.limb([x, 0.2, z], [x, -0.15, z], 0.01, 0.01, m); s.ell([x, -0.18, z], [0.07, 0.03, 0.03], m); }
    s.tube([[-1.05, -0.16, z], [-0.8, -0.17, z], [-0.62, -0.18, z]], [0.07, 0.07, 0.03], m); s.limb([-1.0, -0.12, z], [-1.0, 0.08, z], 0.07, 0.05, m); s.ball([-1.0, 0.17, z], 0.05, m); s.limb([-0.98, 0.06, z], [-0.72, 0.1, z], 0.025, 0.02, m);
    s.limb([-0.3, 0.02, z], [0.08, 0.05, z], 0.08, 0.09, m); s.ball([0.16, 0.1, z], 0.1, m); for (const [a, b] of [[-0.32, -0.4], [-0.24, -0.22], [0.06, 0.0], [0.12, 0.24]]) s.limb([a, 0, z], [b, -0.2, z], 0.04, 0.025, m); s.tube([[-0.36, 0.05, z], [-0.5, 0.0, z], [-0.55, 0.14, z]], 0.02, m);
    s.ell([0.78, -0.02, z], [0.16, 0.07, 0.04], m); for (const q of [-1, 1]) { s.tube([[0.66, q * 0.05, z], [0.54, q * 0.15, z], [0.46, q * 0.07, z]], [0.03, 0.035, 0.015], m); for (let i = 0; i < 3; i++) s.limb([0.72 + i * 0.07, 0, z], [0.74 + i * 0.09, q * 0.17, z], 0.015, 0.01, m); }
    for (const x of [1.24, 1.42]) { s.limb([x, -0.2, z], [x, 0.08, z], 0.05, 0.06, m); s.ball([x, 0.18, z], 0.05, m); }
  }, 0.036);
  for (const mx of [-1, 1]) for (const my of [-1, 1]) {
    const P = (x: number, y: number, z: number): V3 => [mx * x, my * y, z];
    s.piece(() => {
      const m = { m: m0, k: 0.04 };
      // haunch, body, breast, legs
      s.ell(P(3.62, 0.42, 0.04), [0.44, 0.36, 0.15], m);
      s.limb(P(3.4, 0.48, 0.05), P(2.72, 0.85, 0.06), 0.27, 0.25, m);
      s.ball(P(2.55, 1.0, 0.13), 0.13, m);
      s.tube([P(3.55, 0.16, 0.08), P(3.1, 0.1, 0.08), P(2.75, 0.13, 0.08)], [0.13, 0.08, 0.08], m);
      s.tube([P(2.7, 0.95, 0.08), P(2.45, 0.5, 0.09), P(2.05, 0.13, 0.1)], [0.14, 0.1, 0.09], m);
      s.tube([P(2.55, 1.35, 0.08), P(2.1, 1.35, 0.1), P(1.45, 1.62, 0.1)], [0.14, 0.09, 0.08], m);
      // neck, raised face, hair
      s.limb(P(2.62, 1.3, 0.06), P(2.66, 1.62, 0.07), 0.13, 0.1, m);
      s.ell(P(2.66, 1.8, 0.08), [0.16, 0.13, 0.1], m);
      s.tube([P(2.58, 1.86, 0.1), P(2.5, 1.85, 0.12), P(2.48, 1.79, 0.1)], [0.04, 0.035, 0.03], { ...m, k: 0.01 });
      for (let i = 0; i < 7; i++) s.ball(P(2.72 + 0.05 * (i % 3), 1.68 + i * 0.04, 0.12), 0.055, { ...m, k: 0.006 });
      s.tube(spline([P(3.95, 0.3, 0.04), P(4.35, 0.2, 0.05), P(4.42, 0.7, 0.05), P(4.3, 1.0, 0.05)], 3), 0.035, m);
      s.ball(P(4.3, 1.08, 0.06), 0.09, m);
    }, 0.05);
    s.piece(() => {
      const m = { m: m0, k: 0.004 };
      // wing: long feathers sweeping out and curling at the corner
      for (let i = 0; i < 8; i++) {
        const y = 1.86 - i * 0.12;
        s.tube(spline([P(2.95, 1.55 - i * 0.07, 0.07), P(3.5, y - 0.03, 0.09), P(4.1, y - 0.12 + i * 0.03, 0.09), P(4.6 - i * 0.05, 1.45 - i * 0.02, 0.07)], 3), [0.05, 0.07, 0.08, 0.085, 0.085, 0.08, 0.075, 0.07, 0.06, 0.045], m);
      }
      s.tube(Array.from({ length: 11 }, (_, k): V3 => { const a = -1.2 + k * 0.6, r = 0.24 * (1 - k * 0.075); return P(4.42 + Math.cos(a) * r, 1.74 + Math.sin(a) * r, 0.08); }), 0.05, m);
      s.tube([P(2.62, 0.75, 0.13), P(2.85, 1.35, 0.13), P(3.05, 1.75, 0.1)], [0.08, 0.1, 0.08], { ...m, k: 0.02 });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) s.ell(P(2.95 + r * 0.17, 1.7 - i * 0.14 - r * 0.05, 0.13 - r * 0.015), [0.12, 0.06, 0.03], m);
    }, 0.045);
  }
}

/** granite consoles where the bridge meets the houses, each with a head turned to the passage */
function consoles(s: Sculpt) {
  [[-1, 1], [-1, -1], [1, 1], [1, -1]].forEach(([sx, sz], i) => s.at({ pos: [sx * 4.96, 0, sz * 2.2], ry: -sx * 90 }, () => {
    // own frame: wall at z = 0, the passage in front
    s.block([0, -0.13, 0.42], [1.0, 0.26, 0.84], GRANITE);
    s.frustum(rect(0.5, -0.04, 0.2), rect(0.5, -0.04, 0.42), -1.9, -0.26, GRANITE);
    s.frustum(rect(0.42, 0, 0.34), rect(0.45, 0, 0.3), -1.75, -1.45, GRANITE);
    s.at({ pos: [0, -0.68, 0.42], rx: 14, scale: 2.1 }, () => s.piece(() => {
      const m = { m: GRANITE, k: 0.02 };
      mask(s, GRANITE, { grin: i === 1 });
      s.limb([0, -0.1, -0.05], [0, -0.42, -0.08], 0.085, 0.16, m);
      if (i === 0) {
        // long hair, hand lifting a gilt apple to the mouth
        for (const q of [-1, 1]) for (let k = 0; k < 4; k++) s.tube(spline([[q * 0.02, 0.15 - k * 0.012, 0.03 - k * 0.03], [q * (0.12 + k * 0.012), 0.05, 0.02 - k * 0.03], [q * (0.14 + k * 0.01), -0.16, 0.0 - k * 0.02], [q * 0.17, -0.4, 0.0 - k * 0.02]], 3), 0.032, { m: GRANITE, k: 0.006 });
        s.ball([-0.012, -0.11, 0.145], 0.036, { m: 'gold', k: 0.002 });
        s.limb([-0.06, -0.42, 0.06], [-0.03, -0.2, 0.13], 0.045, 0.035, m);
        for (let k = 0; k < 4; k++) s.limb([-0.05 + k * 0.016, -0.2, 0.15], [-0.045 + k * 0.02, -0.11, 0.17], 0.012, 0.01, { m: GRANITE, k: 0.003 });
      } else if (i === 1) {
        // horns, snout, bared teeth
        for (const q of [-1, 1]) { s.tube(spline([[q * 0.05, 0.12, 0.04], [q * 0.09, 0.19, 0.06], [q * 0.12, 0.17, 0.0], [q * 0.13, 0.1, -0.03]], 3), [0.045, 0.044, 0.042, 0.04, 0.037, 0.033, 0.028, 0.022, 0.016, 0.012], { m: GRANITE, k: 0.01 }); for (let k = 0; k < 3; k++) s.tube([[q * 0.11, 0.05 - k * 0.04, 0.02], [q * 0.15, -0.12 - k * 0.05, 0.03], [q * (0.1 - k * 0.02), -0.32, 0.05]], 0.03, { m: GRANITE, k: 0.006 }); }
        s.ell([0, -0.02, 0.15], [0.04, 0.03, 0.03], { m: GRANITE, k: 0.01 });
        for (let k = 0; k < 6; k++) s.slab([-0.035 + k * 0.014, -0.075, 0.112], [0.011, 0.03, 0.012], 0.003, { m: '#cfc3b8', k: 0.001 });
        s.ell([0, -0.14, 0.11], [0.022, 0.04, 0.018], { m: GRANITE, k: 0.004 });
      } else {
        // curls round the face
        for (let k = 0; k < 26; k++) { const a = -2.2 + (k % 13) * 0.367, r = k > 12 ? 0.165 : 0.13; s.ball([Math.sin(a) * r, 0.02 + Math.cos(a) * r * 1.05, k > 12 ? -0.02 : 0.05], 0.042, { m: GRANITE, k: 0.004 }); s.ring([Math.sin(a) * r, 0.02 + Math.cos(a) * r * 1.05, k > 12 ? 0.015 : 0.085], 0.02, 0.011, [0, 0, 1], { m: GRANITE, k: 0.003 }); }
      }
    }, 0.026));
  }));
}

function ankeruhr(s: Sculpt) {
  s.nearTris = 110000;
  s.farTris = 28000;
  s.tone = PLASTER;
  s.at({ pos: [0, UNDER, 0] }, () => {
    bridge(s);
    frontBay(s, 1);
    frontBay(s, -1);
    clockFront(s);
    s.at({ ry: 180 }, () => clockBack(s));
    s.at({ pos: [0, 0.36, 0], rx: 90 }, () => soffit(s));
    consoles(s);
  });
}

export default works(
  {
    id: 'vermaehlungsbrunnen',
    name: 'Vermählungsbrunnen',
    place: 'Hoher Markt',
    artist: 'Joseph Emanuel Fischer von Erlach, Antonio Corradini',
    year: '1732',
    about: 'The high priest joins Mary and Joseph beneath a bronze baldachin, watched by four angels. Emperor Charles VI had it built in bronze and marble to replace an earlier monument by the architect’s father.',
    x: 221,
    z: -531.9,
    facing: 214.5,
    photo: 'vermaehlungsbrunnen',
    clear: 9.5,
    build: vermaehlungsbrunnen,
  },
  {
    id: 'ankeruhr',
    name: 'Ankeruhr',
    place: 'Hoher Markt',
    artist: 'Franz Matsch',
    year: '1911–1917',
    about: 'Clock on a bridge between the two houses of the insurer Der Anker. Twelve figures from Vienna’s history, from Marcus Aurelius to Joseph Haydn, cross the face in turn, one for each hour.',
    x: 272.4,
    z: -518.1,
    facing: 216.5,
    photo: 'ankeruhr',
    build: ankeruhr,
  },
);
