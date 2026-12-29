import { works, type Work } from '../lib/work.ts';
import { letter } from '../letters.ts';
import { cable } from '../ornament.ts';
import { plumes } from './museum-lib.ts';
import { add, bearing, cherub, crisp, drape, figure, flesh, frame, headOf, lerp, mul, norm, spline, stand, strand, sub, toes, woman, TAU, type Fig, type Pose, type Sculpt, type Side, type V3 } from './alt-lib.ts';
import { apron, arms, bows, drops, fan, fold, gownL, hang, headcloth, MAN, openCope, ring, robe as shell, robeMap, WOMAN, type Layer, type P2, type Robe } from './alt-robe.ts';

/** Dominican church in the Postgasse: the saints of the front (1631–34, later additions), after the photographs in reference/landmarks/dominikanerkirche and the full-size details in reference/photos/dominikanerkirche. */
const ST = '#d3c9b5', GOLD = '#c9962e';
type Do = (c: Fig, C: number) => void;
/** the kit's robe is hollow; filled, neither its inside nor the body in it costs triangles */
function robe(s: Sculpt, C: number, o: Robe) {
  const m = robeMap(o), y0 = (typeof o.hem === 'number' ? o.hem : Math.max(...(o.hem ?? [[0, m.y0] as P2]).map((h) => h[1]))) + 0.07, y1 = m.y1, c = (m.y0 + y1) / 2;
  const core = (x: number, y: number, z: number) => { const v = Math.max(y0, Math.min(y1 - 0.01, y)), cx = m.at(0, v)[0], cz = m.at(90, v)[2], p = m.at((Math.atan2(x - cx, z - cz) * 180) / Math.PI, v); return Math.max((Math.hypot(x - cx, z - cz) - Math.hypot(p[0] - cx, p[2] - cz) + 0.012) * 0.5, y0 - y, y - y1 + 0.012); };
  s.detail(() => s.shape((x, y, z) => { const a = m.f(x, y, z); return a > 0 || y < y0 ? Math.min(a, a > 0.3 ? a : core(x, y, z)) : a; }, [0, c, 0.01], Math.hypot((y1 - m.y0) / 2 + 0.02, 0.36), { k: o.k ?? 0.012, m: o.m }), C * (o.cell ?? 0.92), 0.8);
  return m.at;
}
const arm = (sg: Side, e = 0.05, y = 1.27): [number, number, number, number, number] => [sg * 84, y, 0.2, 0.3, e];

/** the black mantle: a shell of its own behind the gown, open in front between the bearings a (< 0) and b. eR, eL = how far the elbows push it out; w = breadth at the hem */
function cloak(c: Fig, C: number, o: { a?: number; b?: number; eR?: number; eL?: number; w?: number; hem?: number; hemL?: number; hemR?: number; seed?: number; back?: number; yR?: number; yL?: number } = {}) {
  const q = o.seed ?? 1, a = o.a ?? -62, b = o.b ?? 62, m = (a + b) / 2, half = (b - a) / 2, w = o.w ?? 0.34, h = o.hem ?? 0.05, z = -0.03 - (o.back ?? 0), hl = o.hemL ?? h, hr = o.hemR ?? h, e = (d: number, y: number): [number, number, number, number, number] => [d - m, y, 0.24, 0.3, 0];
  const el = (sg: Side, out: number, y: number): Array<[number, number, number, number, number]> => [[...e(sg * 86, y).slice(0, 4), out] as [number, number, number, number, number], [sg * 88 - m, y - 0.42, 0.3, 0.62, out * 0.85]];
  shell(c.s, C, { turn: () => m, thick: 0.05, cell: 0.88, prof: [[1.5, 0.1, 0.085, 0, -0.01], [1.475, 0.19, 0.115, 0, -0.015], [1.43, 0.25, 0.135, 0, -0.02], [1.3, 0.272, 0.16, 0, z], [1.1, w * 0.86, 0.18, 0, z], [0.6, w * 0.95, 0.205, 0, z - 0.01], [Math.min(h, hl, hr) - 0.01, w, 0.225, 0, z - 0.015]], bumps: [...el(-1, o.eR ?? 0.05, o.yR ?? 1.2), ...el(1, o.eL ?? 0.05, o.yL ?? 1.2)],
    hem: [[-half - 10, hr + 0.03], [-70, hr], [180, h], [70, hl], [half + 10, hl + 0.03]].map(([d, y]) => [d, y] as P2), open: [[1.5, half * 0.7], [1.42, half * 0.86], [1.15, half], [0.6, half * 1.04], [0.0, half * 1.08]],
    layers: [{ folds: [...[-1, 1].flatMap((g) => [fold([[g * (half + 5), 1.3], [g * (half + 8), 0.75], [g * (half + 12), 0.03]], 0.026, 0.034, [0.3, 1]), fold([[g * (half + 17), 1.18], [g * (half + 22), 0.7], [g * (half + 24), 0.03]], 0.036, 0.046, [0.15, 1]), fold([[g * (half + 34), 1.05], [g * (half + 37), 0.6], [g * (half + 41), 0.03]], 0.04, 0.05, [0.1, 1])]), ...drops(half + 48, 360 - half - 48, 6, 1.35, h, { h: 0.045, w: 0.055, seed: q })] }] });
}

/** scapular over the gown, hanging to `low` */
const scap = (o: { w?: number; low?: number; seed?: number; lean?: number } = {}): Layer => { const w = o.w ?? 30, l = o.low ?? 0.16, d = o.lean ?? 0; return { edge: [[-w - 6, 1.56], [w + 6, 1.56], [w + 6, 1.1], [w + d, l], [-w + d, l - 0.02], [-w - 6, 1.1]], lift: 0.013, flare: 0.012, folds: [...drops(-w + 6, w - 6, 4, 1.12, l + 0.02, { h: 0.032, w: 0.034, seed: o.seed ?? 3, lean: d }), ...drops(-w + 8, w - 8, 3, 1.4, 1.02, { h: 0.012, w: 0.02, seed: (o.seed ?? 3) + 4 })] }; };
/** short round cape of the friars; low = its edge on the breast */
const cape = (o: { low?: number; seed?: number; pull?: number } = {}): Layer => { const l = o.low ?? 1.27, q = o.seed ?? 2, p = o.pull ?? 0; return { edge: ring(1.6, (d) => l - 0.045 * Math.cos((d * Math.PI) / 180) + p * Math.sin((d * Math.PI) / 180) + 0.008 * Math.sin(d * 0.09 + q)), lift: 0.014, flare: 0.022, thru: 0.1, folds: [
  ...bows([-78, 1.47], [78, 1.47], 4, { sag: 0.075, gap: 0.042, h: 0.03, w: 0.024, slipA: [-3, -0.028], slipB: [3, -0.028], seed: q, ends: [0.3, 0.3], low: 0.44 }),
  ...fan([-60, 1.47], [-150, l + 0.04], [-50, l], 4, { h: 0.022, w: 0.028, seed: q + 2, ends: [0.2, 0.8] }), ...fan([60, 1.47], [50, l], [150, l + 0.04], 4, { h: 0.022, w: 0.028, seed: q + 5, ends: [0.2, 0.8] }), ...drops(150, 210, 3, 1.4, l, { h: 0.03, w: 0.04, seed: q })] }; };
/** collar of the cowl rolled round the neck, its bag fallen on the back */
function cowl(c: Fig, C: number, seed = 1) {
  const { s, j } = c, N = j.neck;
  s.detail(() => {
    for (const [r, y, t, tilt] of [[0.088, 0.048, 0.027, 0.036], [0.112, 0.022, 0.029, 0.046], [0.14, -0.012, 0.026, 0.05]]) s.tube(Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * TAU, k = 1 + 0.03 * Math.sin(a * 3 + seed); return add(N, [Math.sin(a) * r * 1.06 * k, y - tilt * Math.cos(a) + 0.004 * Math.sin(a * 5 + seed), Math.cos(a) * r * 0.94 * k + 0.004]); }), t, { k: 0.012 });
    s.tube([add(N, [-0.1, 0.0, -0.07]), add(N, [-0.05, -0.09, -0.15]), add(N, [0, -0.17, -0.185]), add(N, [0.05, -0.09, -0.15]), add(N, [0.1, 0.0, -0.07])], [0.035, 0.045, 0.05, 0.045, 0.035], { k: 0.03 });
    s.tube([add(N, [0, -0.02, -0.12]), add(N, [0.01, -0.14, -0.18]), add(N, [0.02, -0.3, -0.21])], [0.06, 0.055, 0.014], { k: 0.03 });
  }, C * 0.7, 0.8);
}
/** the gown under the mantle, slimmer than the kit's */
const GOWN: Robe['prof'] = MAN.map(([y, a, b, x, z]) => [y, y > 1.3 ? a : a * 0.92, b, x, (z ?? 0) + (y < 1.2 ? 0.008 : 0)] as Robe['prof'][0]);
const SLEEVE = { r: [0.082, 0.074, 0.076] as V3, drop: 0.04, amp: 0.016 };
/** clothing of the friars: gown, scapular, open mantle, cape with cowl */
function habit(c: Fig, C: number, o: { seed?: number; cloak?: Parameters<typeof cloak>[2]; scap?: Parameters<typeof scap>[0]; cape?: Parameters<typeof cape>[0]; bumps?: Robe['bumps']; extra?: Layer[]; prof?: Robe['prof']; gown?: number; n?: number } = {}) {
  const q = o.seed ?? 1;
  for (const e of [-1, 1] as Side[]) arms(c, C, e, { ...SLEEVE, seed: q + e });
  robe(c.s, C, { prof: o.prof ?? GOWN, hem: [[-60, 0.02], [-20, 0.07], [20, 0.06], [60, 0.02], [180, 0.02]], bumps: o.bumps ?? [arm(-1), arm(1)], layers: [gownL({ seed: q + 3, belt: 1.1, n: o.n ?? 19, h: 0.038 }), scap(o.scap), ...(o.extra ?? []), cape(o.cape)] });
  cloak(c, C, { seed: q + 5, ...o.cloak });
  cowl(c, C, q);
}
/** gilded hoop behind the head */
const halo = (c: Fig, r = 0.185) => { const H = headOf(c), p = H(0, 0.09, -0.115), n = norm(sub(H(0, 0.0, 1), H(0, 0, 0))); c.s.detail(() => { c.s.ring(p, r, 0.014, n, { k: 0.002, m: GOLD }); c.s.tube([p, H(0, 0.05, -0.06)], 0.009, { k: 0.004 }); }, 0.012, 0.8); };
const line = (p: V3, d: V3) => { const u = norm(d); return (t: number): V3 => add(p, mul(u, t)); };
/** things turned on an axis: [height along it, radius] */
const turned = (s: Sculpt, p: V3, d: V3, prof: Array<[number, number]>, m?: string) => {
  const u = norm(d), a = prof[0][0], b = prof[prof.length - 1][0], R = Math.max(...prof.map((q) => q[1]));
  s.shape((x, y, z) => { const v: V3 = [x - p[0], y - p[1], z - p[2]], h = v[0] * u[0] + v[1] * u[1] + v[2] * u[2], r = Math.sqrt(Math.max(0, v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - h * h)); let k = 0; while (k < prof.length - 2 && prof[k + 1][0] < h) k++; const [h0, r0] = prof[k], [h1, r1] = prof[k + 1], f = Math.max(0, Math.min(1, (h - h0) / (h1 - h0))), w = (r1 - r0) / (h1 - h0); return Math.max((r - r0 - (r1 - r0) * f) / Math.hypot(1, Math.min(2.5, Math.abs(w))), a - h, h - b); }, add(p, mul(u, (a + b) / 2)), Math.hypot((b - a) / 2, R) + 0.01, { k: 0.003, m });
};

const friar = (o: Pose): Pose => ({ hair: 'tonsure', locks: { vol: 1.1 }, footL: [0.12, 0.07, 0.0], footR: [-0.13, 0.075, 0.12], ...o });
const shoes: Do = (c) => { const { s, j } = c; crisp(s, 0.012, () => { for (const [F, e] of [[j.footL, 1], [j.footR, -1]] as const) void (s.tube([add(F, [0, -0.02, -0.03]), add(F, [e * 0.012, -0.025, 0.06]), add(F, [e * 0.03, -0.04, 0.13])], [0.046, 0.046, 0.034], { k: 0.02 }), s.ell(add(F, [e * 0.034, -0.044, 0.125]), [0.044, 0.027, 0.075], { k: 0.012 }), s.slab(add(F, [e * 0.026, -0.064, 0.075]), [0.088, 0.014, 0.2], 0.006, { k: 0.004 })); }); };

const figures: Record<string, [Pose, Do]> = {
  // book gripped from above against the hip, left hand lifted open to the side
  albertus: [friar({
    age: 0.35, traits: { nose: 1.05, jaw: 1.08, hollow: -0.1 }, locks: { vol: 1.35 }, head: { yaw: 10, pitch: -6, tilt: 4 }, side: 4, lean: -2, footR: [-0.16, 0.075, 0.15], footL: [0.13, 0.07, 0.0], kneeR: [-0.15, 0, 1],
    handR: [-0.33, 1.17, 0.25], elbowR: [-1, 0.2, -0.3], palmR: { palm: [0.25, -1, -0.15], dir: [0.3, -0.45, 0.8], curl: 0.75 }, handL: [0.47, 1.4, 0.24], elbowL: [0.4, -1, -0.1], palmL: { palm: [-0.35, 0.75, 0.5], dir: [0.75, 0.55, 0.2], curl: 0.2, spread: 0.7 },
  }), (c, C) => {
    const { s, j } = c; shoes(c, C);
    habit(c, C, { seed: 4, cloak: { a: -70, b: 64, eR: 0.05, eL: 0.04, w: 0.35, hemL: -0.06 }, bumps: [arm(-1, 0.03), arm(1, 0.03), [-24, 0.55, 0.13, 0.3, 0.07]], scap: { low: 0.2, seed: 5 }, cape: { low: 1.24, seed: 3 } });
    // mantle thrown over the spread arm, its corner hanging far out; the other side behind the hip
    hang(s, C, add(j.elbowR, [0.0, 0.03, -0.02]), { len: 0.62, w: 0.24, w1: 0.3, ry: -32, seed: 3, amp: 0.03, slant: -0.55, n: 2 });
    s.detail(() => drape(s, [1.1, 1.0, 0.94, 0.85, 0.79, 0.7, 0.64, 0.55].map((y, i): V3[] => { const q = i / 7, z = i % 2 ? 0.035 : -0.02; return [[-0.31 - 0.02 * q, y - 0.03 - 0.1 * q, 0.24], [-0.2, y - 0.015 - 0.06 * q, 0.29 + 0.07 * Math.min(1, q * 2)], [-0.08, y + 0.05 * q, 0.285 + 0.075 * Math.min(1, q * 2)], [0.02 + z, y + 0.02 + 0.14 * q, 0.27 + 0.05 * Math.min(1, q * 2) + z * 0.5]]; }), { folds: 5, amp: 0.028, top: 0.5, thick: 0.03, seed: 6, clear: 0.004, hem: 0.05 }), C * 0.75, 0.8);
    s.at({ pos: [0.29, -0.035, 0.17], rz: -6, rx: -6 }, () => {
      s.detail(() => { turned(s, [0, 0, 0], [0, 1, 0], [[0, 0.1], [0.05, 0.113], [0.14, 0.116], [0.22, 0.094], [0.29, 0.056], [0.335, 0.012]]); s.tube([[-0.12, 0.33, 0], [0, 0.27, 0], [0.12, 0.33, 0]], 0.03, { k: 0.015, cut: true }); }, 0.012, 0.8);
      const ringAt = (y: number, r: number) => Array.from({ length: 13 }, (_, i): V3 => { const a = -1.7 + (i / 12) * 3.4; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
      cable(s, ringAt(0.04, 0.112), 0.007, { n: 5, m: ST }); cable(s, ringAt(0.1, 0.117), 0.007, { n: 5, m: ST }); cable(s, [[0, 0.1, 0.117], [0, 0.17, 0.111], [0, 0.23, 0.092], [0, 0.29, 0.058]], 0.007, { n: 5, m: ST });
      for (let i = -4; i <= 4; i++) { const a = i * 0.34; cable(s, [[Math.sin(a) * 0.114, 0.045, Math.cos(a) * 0.114], [Math.sin(a + 0.17) * 0.117, 0.07, Math.cos(a + 0.17) * 0.117], [Math.sin(a) * 0.118, 0.095, Math.cos(a) * 0.118]], 0.0045, { n: 4, m: ST }); }
    });
    crisp(s, 0.014, () => { const b = frame([-0.35, 0.35, 1], [0.35, 1, 0]), p = add(j.handR, [0.055, -0.13, 0.03]); s.slab(p, [0.2, 0.27, 0.05], 0.006, { k: 0.003, basis: b, m: GOLD }); s.slab(add(p, mul(b[0], 0.006)), [0.2, 0.25, 0.034], 0.002, { k: 0.002, basis: b }); });
  }],
  // monstrance like a sun before the breast, the other arm stretched out and down
  thomas: [friar({
    age: 0.4, girth: 1.12, traits: { nose: 1.08, jaw: 1.12, hollow: -0.3 }, locks: { vol: 1.4 }, head: { yaw: -4, pitch: -8, tilt: -4 }, side: -5, lean: -3, footL: [0.17, 0.075, 0.15], footR: [-0.1, 0.07, 0.0],
    handR: [-0.13, 1.35, 0.33], elbowR: [-1, -0.5, -0.1], holdR: [0.05, 1, 0.12], gripRadius: 0.018, handL: [0.52, 1.1, 0.22], elbowL: [0.5, -0.6, -0.6], palmL: { palm: [-0.1, -1, 0.15], dir: [0.95, -0.12, 0.25], curl: 0.15, spread: 0.35 },
  }), (c, C) => {
    const { s, j } = c; shoes(c, C);
    habit(c, C, { seed: 9, cloak: { a: -58, b: 80, eR: 0.07, eL: 0.04, w: 0.34 }, bumps: [arm(-1, 0.05), arm(1, 0.03), [26, 0.52, 0.13, 0.32, 0.07]], scap: { low: 0.12, seed: 2, lean: 8 }, cape: { low: 1.26, seed: 6 } });
    const g = j.gripR, d: V3 = [0.05, 1, 0.12], P = line(g, d), S = P(0.215);
    crisp(s, 0.011, () => {
      turned(s, g, d, [[-0.13, 0.062], [-0.115, 0.058], [-0.1, 0.022], [-0.05, 0.016], [0, 0.017], [0.06, 0.016], [0.08, 0.028], [0.1, 0.016], [0.14, 0.013]], GOLD);
      const [x, y] = frame([-0.1, 0.05, 1]), n: V3 = norm([-0.1, 0.05, 1]); s.drum(add(S, mul(n, -0.01)), add(S, mul(n, 0.014)), 0.046, { k: 0.003, m: GOLD }); s.ring(S, 0.05, 0.008, n, { k: 0.002, m: GOLD });
      for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))); s.tube([add(S, mul(o, 0.045)), add(S, mul(o, i % 2 ? 0.105 : 0.085))], [0.009, 0.003], { k: 0.002, m: GOLD }); }
    });
  }],
  // ciborium on the right, small figure of the Virgin on the left arm
  hyacinth: [friar({
    age: 0.15, traits: { nose: 1, hollow: -0.2, jaw: 0.98 }, head: { yaw: -8, pitch: -4, tilt: 3 }, side: -3, footL: [0.12, 0.07, 0.08], footR: [-0.13, 0.07, 0.07],
    handR: [-0.21, 1.36, 0.27], elbowR: [-1, -0.5, -0.2], holdR: [0.06, 1, 0.06], gripRadius: 0.018, handL: [0.2, 1.1, 0.29], elbowL: [1, -0.5, -0.2], palmL: { palm: [-0.2, 0.9, 0.1], dir: [-0.7, 0.1, 0.7], curl: 0.75 },
  }), (c, C) => {
    const { s, j } = c; shoes(c, C);
    habit(c, C, { seed: 13, cloak: { a: -54, b: 66, eR: 0.1, eL: 0.07, w: 0.34, hemR: -0.04, hemL: 0.42 }, bumps: [arm(-1, 0.04), arm(1, 0.04)], scap: { low: 0.1, seed: 8 }, cape: { low: 1.25, seed: 8 } });
    hang(s, C, add(j.elbowL, [-0.04, -0.02, 0.05]), { len: 0.55, w: 0.2, w1: 0.13, ry: 40, seed: 7, amp: 0.034 });
    halo(c);
    crisp(s, 0.011, () => { turned(s, j.gripR, [0.06, 1, 0.06], [[-0.15, 0.06], [-0.135, 0.055], [-0.115, 0.022], [-0.05, 0.016], [0.045, 0.017], [0.065, 0.03], [0.08, 0.018], [0.095, 0.026], [0.13, 0.056], [0.185, 0.058], [0.19, 0.062], [0.2, 0.058], [0.225, 0.03], [0.24, 0.01], [0.27, 0.007]], GOLD); });
    // Virgin with the Child, a foot high, standing on the hand
    const p = add(j.handL, [-0.02, 0.055, 0.025]); crisp(s, 0.0105, () => s.at({ pos: p, ry: -8, rz: -6, scale: 0.95 }, () => {
      s.slab([0, 0, 0], [0.12, 0.05, 0.1], 0.006, { k: 0.004 }); s.tube([[0, 0.03, 0], [0.005, 0.12, 0.005], [-0.005, 0.22, 0], [0, 0.29, 0]], [0.05, 0.042, 0.04, 0.026], { k: 0.01, folds: { n: 9, amp: 0.006 } });
      s.tube([[-0.04, 0.25, 0], [-0.052, 0.19, 0.02], [-0.02, 0.17, 0.042]], [0.018, 0.018, 0.012], { k: 0.006 }); s.tube([[0.04, 0.25, 0], [0.058, 0.2, 0.015], [0.04, 0.185, 0.04]], [0.018, 0.018, 0.012], { k: 0.006 });
      s.tube([[0.045, 0.2, 0.035], [0.047, 0.26, 0.03]], [0.02, 0.017], { k: 0.006 }); s.ball([0.045, 0.293, 0.032], 0.017, { k: 0.004 }); s.ell([0, 0.335, 0.004], [0.026, 0.033, 0.028], { k: 0.005 }); s.tube([[-0.024, 0.33, -0.012], [-0.03, 0.29, -0.014], [-0.036, 0.23, -0.02]], [0.012, 0.016, 0.012], { k: 0.006 }); s.tube([[0.024, 0.33, -0.012], [0.03, 0.29, -0.018]], [0.012, 0.014], { k: 0.006 });
      s.ring([0, 0.366, 0], 0.024, 0.007, [0, 1, 0], { k: 0.003 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s.tube([[Math.sin(a) * 0.024, 0.366, Math.cos(a) * 0.024], [Math.sin(a) * 0.03, 0.39, Math.cos(a) * 0.03]], [0.006, 0.003], { k: 0.002 }); }
    }));
  }],
  // finger raised to heaven, open book in the other hand
  vincent: [friar({
    age: 0.45, traits: { nose: 1.12, hook: 0.3, hollow: 0.5 }, head: { yaw: -14, pitch: -2, tilt: 14 }, side: -7, lean: 2, footL: [0.15, 0.075, 0.12], footR: [-0.1, 0.07, 0.02],
    handR: [-0.27, 1.56, 0.24], elbowR: [-0.8, -1, 0], palmR: { palm: [0.5, 0.0, 0.8], dir: [-0.05, 1, 0.1], curl: 0.85 }, handL: [0.29, 1.27, 0.33], elbowL: [1, -0.7, -0.1], palmL: { palm: [-0.3, 0.85, -0.2], dir: [-0.25, 0.4, 0.9], curl: 0.45 },
  }), (c, C) => {
    const { s, j } = c; shoes(c, C);
    habit(c, C, { seed: 17, cloak: { a: -66, b: 60, eR: 0.06, eL: 0.09, w: 0.33, hemR: -0.03 }, bumps: [arm(-1, 0.04), arm(1, 0.04), [24, 0.52, 0.13, 0.3, 0.05]], scap: { low: 0.08, seed: 4, lean: 4 }, cape: { low: 1.27, seed: 11 } });
    halo(c);
    // the raised forefinger
    crisp(s, 0.009, () => { const p = j.handR; s.tube([add(p, [0.005, 0.085, 0.012]), add(p, [-0.004, 0.135, 0.022]), add(p, [-0.006, 0.182, 0.03])], [0.0125, 0.0115, 0.0085], { k: 0.005 }); });
    crisp(s, 0.013, () => { const b = frame([-0.28, 0.72, -0.62], [-0.15, 0.6, 0.75]), p = add(j.handL, [-0.01, 0.075, 0.05]), at = (x: number, y: number, z: number): V3 => add(p, add(add(mul(b[0], x), mul(b[1], y)), mul(b[2], z)));
      s.sheet([-0.5, 0, 0.5].map((y) => [-1, -0.75, -0.45, -0.15, 0, 0.15, 0.45, 0.75, 1].map((t) => at(t * 0.17, y * 0.24, 0.03 * Math.sin(Math.min(1, Math.abs(t) * 1.6) * Math.PI) + 0.012 + Math.abs(t) * 0.035))), 0.03, { k: 0.003 }); for (const e of [-1, 1]) s.sheet([-0.52, 0.52].map((y) => [0, 0.5, 1.04].map((t) => at(e * t * 0.17, y * 0.24, -0.012 + t * 0.035))), 0.014, { k: 0.002 }); });
  }],
  // chalice from which the snake rises; crucifix in the lifted left hand
  bertrand: [friar({
    age: 0.3, traits: { nose: 1.1, hollow: 0.35, long: 1.05, jaw: 0.95 }, head: { yaw: 34, pitch: 0, tilt: 2 }, side: 5, lean: -1, footR: [-0.15, 0.075, 0.13], footL: [0.1, 0.07, 0.03], kneeR: [-0.2, 0, 1],
    handR: [-0.27, 1.09, 0.25], elbowR: [-1, -0.4, -0.5], holdR: [-0.02, 1, 0.08], gripRadius: 0.018, handL: [0.24, 1.29, 0.3], elbowL: [1, -0.35, 0], holdL: [0.55, 0.75, 0.25],
  }), (c, C) => {
    const { s, j } = c; shoes(c, C);
    habit(c, C, { seed: 22, cloak: { a: -72, b: 68, eR: 0.03, eL: 0.07, w: 0.31, hemL: 0.35 }, bumps: [arm(-1, 0.03), arm(1, 0.03), [-24, 0.52, 0.13, 0.3, 0.06]], scap: { low: 0.15, seed: 9, lean: 6 }, cape: { low: 1.24, seed: 14 }, extra: [{ edge: [[-60, 1.05], [-30, 0.92], [-10, 0.05], [-64, 0.03]], lift: 0.0, flare: 0, folds: [fold([[-36, 0.86], [-34, 0.4], [-56, 0.06]], 0.034, 0.04), fold([[-30, 0.62], [-26, 0.32], [-44, 0.05]], 0.03, 0.036), fold([[-24, 0.5], [-20, 0.2], [-30, 0.04]], 0.026, 0.03)] }] });
    hang(s, C, add(j.elbowL, [-0.05, 0.0, 0.05]), { len: 0.76, w: 0.22, w1: 0.16, ry: 40, seed: 5, amp: 0.036, slant: 0.4 });
    crisp(s, 0.011, () => {
      const g = j.gripR, d: V3 = [-0.02, 1, 0.08], P = line(g, d); turned(s, g, d, [[-0.09, 0.052], [-0.075, 0.048], [-0.055, 0.02], [0.03, 0.017], [0.045, 0.026], [0.06, 0.018], [0.075, 0.03], [0.1, 0.05], [0.16, 0.058], [0.166, 0.06]]); s.limb(P(0.15), P(0.175), 0.045, 0.05, { k: 0.002, cut: true });
      strand(s, [P(0.12), add(P(0.19), [0.02, 0, 0.01]), add(P(0.215), [-0.03, 0, 0.02]), add(P(0.255), [0.015, 0, 0.015]), add(P(0.29), [0.05, 0, 0.03]), add(P(0.275), [0.08, 0, 0.045])], [0.01, 0.012, 0.012, 0.011, 0.013, 0.006], { k: 0.003, m: GOLD });
      // crucifix with the body of Christ
      const q = j.gripL, e = norm([0.55, 0.75, 0.25] as V3), n = norm([-0.55, 0.2, 0.85] as V3), x = norm([e[1] * n[2] - e[2] * n[1], e[2] * n[0] - e[0] * n[2], e[0] * n[1] - e[1] * n[0]] as V3), X = (a: number, t: number, z = 0): V3 => add(q, add(add(mul(e, t), mul(x, a)), mul(n, z)));
      s.tube([X(0, -0.1), X(0, 0.31)], 0.013, { k: 0.002 }); s.tube([X(-0.09, 0.21), X(0.09, 0.21)], 0.012, { k: 0.002 }); s.tube([X(0, 0.06, 0.022), X(0.004, 0.12, 0.028), X(0, 0.19, 0.022)], [0.008, 0.014, 0.017], { k: 0.005 }); s.ball(X(0.006, 0.222, 0.026), 0.015, { k: 0.004 }); for (const f of [-1, 1]) s.tube([X(f * 0.012, 0.193, 0.022), X(f * 0.08, 0.215, 0.014)], [0.008, 0.005], { k: 0.003 });
    });
  }],
  // nun with a wreath of roses on the veil and a bunch of them on the arm
  rosa: [woman({
    hair: 'none', head: { yaw: 14, pitch: 4, tilt: 6 }, traits: { nose: 0.98, chin: 0.98, hollow: -0.1 }, side: 4, footL: [0.17, 0.08, 0.12], footR: [-0.09, 0.07, 0.02], kneeL: [0.2, 0, 1],
    handR: [-0.13, 1.09, 0.27], elbowR: [-1, -0.3, -0.3], holdR: [-0.12, 1, 0.08], gripRadius: 0.02, handL: [0.1, 1.33, 0.22], elbowL: [1, -0.55, 0.1], palmL: { palm: [-0.15, 0, -1], dir: [-0.9, 0.3, 0.1], curl: 0.35 },
  }), (c, C) => {
    const { s, j } = c; shoes(c, C); for (const e of [-1, 1] as Side[]) arms(c, C, e, { ...SLEEVE, r: [0.085, 0.08, 0.074], seed: 6 + e });
    robe(s, C, { prof: WOMAN.map(([y, a, b, x, z]) => [y, y > 1.3 ? a : a * 0.92, b, x, z] as Robe['prof'][0]), hem: [[-60, 0.02], [0, 0.05], [40, 0.09], [90, 0.02], [180, 0.02]], bumps: [arm(-1), arm(1), [28, 0.52, 0.13, 0.32, 0.07]], layers: [gownL({ seed: 5, belt: 1.12, n: 18 }), scap({ low: 0.16, seed: 6, w: 28, lean: 5 })] });
    cloak(c, C, { a: -60, b: 70, eR: 0.03, eL: 0.05, w: 0.3, seed: 8, hemL: 0.3 });
    hang(s, C, add(j.elbowL, [-0.05, -0.02, 0.03]), { len: 0.8, w: 0.18, w1: 0.24, ry: 45, seed: 4, amp: 0.036, slant: -0.35 });
    headcloth(c, C, { seed: 5, veil: 1.12, coif: 1.34 }); const H = headOf(c); wreath(s, H, 0.115, 0.108, 0.02, 13);
    roses(s, j.gripR, norm([-0.12, 1, 0.08]), 7);
  }],
};
/** crown of a queen: hoop with stones, high leaves */
function crown(s: Sculpt, H: HF, r: number, y: number, h: number, n = 8, m?: string) { crisp(s, 0.0095, () => { const at = (a: number, q: number, v: number): V3 => H(Math.sin(a) * q, v, Math.cos(a) * (q + 0.008) - 0.008), hoop = (q: number, v: number, t: number) => s.tube(Array.from({ length: 29 }, (_, i) => at((i / 28) * TAU, q, v)), t, { k: 0.003, m });
  s.sheet([0, 0.5, 1].map((v) => Array.from({ length: 29 }, (_, i) => at((i / 28) * TAU, r + 0.008 * v, y + v * h * 0.36))), 0.014, { k: 0.002, m }); hoop(r + 0.004, y, 0.01); hoop(r + 0.012, y + h * 0.36, 0.009);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = a + Math.PI / n, R = r + 0.014; s.tube([at(a, R, y + h * 0.36), at(a, R + 0.008, y + h * 0.8)], [0.016, 0.012], { k: 0.004, m }); s.ball(at(a, R + 0.012, y + h), 0.0165, { k: 0.004, m }); for (const e of [-1, 1]) s.ball(at(a + (e * 0.021) / r, R + 0.01, y + h * 0.78), 0.0135, { k: 0.004, m }); s.ball(at(b, R, y + h * 0.5), 0.0115, { k: 0.004, m }); s.ball(at(a, r + 0.014, y + h * 0.18), 0.009, { k: 0.002, m }); } }); }
/** string of beads along pts, a cross at its end */
function beads(s: Sculpt, pts: V3[], r: number, o: { cross?: boolean; m?: string; step?: number } = {}) { crisp(s, 0.009, () => { const p = spline(pts, 10); let d = 0, k = 0; const st = o.step ?? r * 2.3; for (let i = 1; i < p.length; i++) { d += Math.hypot(...sub(p[i], p[i - 1])); if (d >= st) { d = 0; s.ball(p[i], r * (k++ % 6 === 5 ? 1.35 : 1), { k: 0.0025, m: o.m }); } } s.tube(p, r * 0.45, { k: 0.002, m: o.m }); if (o.cross) { const q = p[p.length - 1]; s.tube([q, add(q, [0, -0.085, 0])], r * 0.8, { k: 0.002, m: o.m }); s.tube([add(q, [-0.026, -0.032, 0]), add(q, [0.026, -0.032, 0])], r * 0.8, { k: 0.002, m: o.m }); } }); }
/** the Child on the left arm, in units of the mother; p = his seat */
function child(s: Sculpt, C: number, p: V3, k: number, o: Pose, more?: (c: Fig) => void) { s.at({ pos: add(p, [0, -0.62 * k, 0]), scale: k }, () => figure(s, C * 0.62, cherub({ pelvis: [0, 0.68, 0], ...o }) as Parameters<typeof figure>[2], (c) => { flesh(c); more?.(c); })); }

const madonna: Do = (c, C) => {
  const { s, j } = c; shoes(c, C); arms(c, C, -1, { seed: 4, r: [0.078, 0.07, 0.06], to: 0.3, drop: 0.01 }); s.detail(() => { const E = j.elbowR, S = j.shoulderR, d = norm(sub(E, S)); for (const [q, r, w] of [[0.62, 0.066, 0.034], [0.82, 0.07, 0.036], [1.0, 0.066, 0.032]]) s.ring(lerp(S, E, q), r, w, norm(add(d, [0.18 * Math.sin(q * 9), 0.1, 0.2 * Math.cos(q * 7)])), { k: 0.014 }); }, C * 0.7, 0.8); arms(c, C, 1, { seed: 5, r: [0.085, 0.078, 0.066] });
  robe(s, C, { prof: WOMAN.map(([y, a, b, x, z]) => [y, a * (y > 1.3 ? 0.97 : y > 1.0 ? 0.84 : 0.93), b * (y > 1.0 && y < 1.2 ? 0.92 : 1), x, z] as Robe['prof'][0]), hem: [[-60, 0.02], [0, 0.04], [40, 0.08], [90, 0.02], [180, 0.02]], bumps: [arm(-1, 0.03), arm(1, 0.04), [24, 0.55, 0.13, 0.3, 0.075], [-40, 0.9, 0.16, 0.3, 0.02]], layers: [
    { folds: [...drops(-80, 80, 11, 1.12, 0.03, { h: 0.04, w: 0.032, seed: 3 }), ...drops(90, 270, 8, 1.1, 0.03, { h: 0.035, seed: 4 }), ...drops(-46, 46, 9, 1.42, 1.19, { h: 0.016, w: 0.014, seed: 5, ends: [0.4, 0.8] }), fold([[-110, 1.18], [-40, 1.165], [0, 1.155], [40, 1.165], [110, 1.18]], 0.014, 0.016, [1, 1])] },
    // mantle drawn from the right hip up under the Child, falling in long folds between the knees
    { edge: [[-96, 1.24], [-50, 1.2], [0, 1.08], [44, 0.97], [84, 1.06], [98, 0.5], [70, 0.42], [40, 0.52], [6, 0.6], [-14, 0.3], [-34, 0.08], [-96, 0.1]], lift: 0.024, flare: 0.016, folds: [
      ...bows([-88, 1.2], [74, 1.03], 6, { sag: 0.05, gap: 0.03, h: 0.044, w: 0.025, slipA: [4, -0.03], slipB: [-2, -0.045], low: 0.62, seed: 3, ends: [0.6, 0.6] }), fold([[-84, 1.0], [-50, 0.74], [-8, 0.58], [30, 0.6]], 0.036, 0.055, [0.5, 0.3]), fold([[-80, 0.86], [-56, 0.5], [-30, 0.12]], 0.038, 0.06, [0.4, 0.9]), fold([[-64, 0.9], [-38, 0.5], [-18, 0.34]], 0.034, 0.055, [0.3, 0.8]), fold([[-92, 0.8], [-74, 0.4], [-60, 0.1]], 0.036, 0.045, [0.3, 1]), fold([[20, 0.86], [2, 0.72], [-20, 0.52], [-26, 0.2]], 0.03, 0.036, [0.3, 0.8])] }] });
  cloak(c, C, { a: -72, b: 72, eR: 0.05, eL: 0.09, w: 0.31, hem: 0.16, hemR: 0.26, hemL: 0.3, seed: 12 });
  hang(s, C, add(j.elbowL, [-0.02, -0.04, 0.03]), { len: 0.72, w: 0.16, w1: 0.2, ry: 40, seed: 3, amp: 0.034, slant: -0.3 });
};
/** the praying nuns: gown, scapular, black mantle, wimple and veil, cut at the knees; dy = height of the knees */
const KNEE = 0.43;
const nun = (o: { seed: number; a?: number; b?: number; roses?: boolean }): Do => (c, C) => {
  const { s } = c; for (const e of [-1, 1] as Side[]) arms(c, C, e, { ...SLEEVE, r: [0.076, 0.07, 0.064], drop: 0.02, amp: 0.018, seed: o.seed + e });
  robe(s, C, { prof: [...WOMAN.slice(0, 7).map(([y, a, b, x, z]) => [y, a * (y > 1.3 ? 1 : 0.95), b, x, z] as Robe['prof'][0]), [0.7, 0.215, 0.19, 0, 0.02], [KNEE, 0.25, 0.23, 0, 0.035]], hem: KNEE + 0.01, bumps: [arm(-1, 0.03), arm(1, 0.03), [-24, 0.56, 0.13, 0.2, 0.05], [26, 0.56, 0.13, 0.2, 0.05], [180, 0.42, 0.26, 0.34, 0.24]], layers: [gownL({ seed: o.seed, belt: 1.12, y1: KNEE, n: 17, h: 0.036 }), scap({ low: KNEE + 0.02, seed: o.seed + 2, w: 27 })] });
  cloak(c, C, { a: o.a ?? -58, b: o.b ?? 58, eR: 0.03, eL: 0.03, w: 0.35, hem: KNEE, seed: o.seed + 6, back: 0.02 });
  headcloth(c, C, { seed: o.seed, veil: o.roses ? 1.2 : 1.33, coif: 1.36, open: o.roses ? 52 : 46 }); if (o.roses) wreath(s, headOf(c), 0.108, 0.115, 0.015, 15);
};
const kneel = (o: Pose): Pose => woman({ hair: 'none', footL: [0.12, KNEE + 0.06, -0.42], footR: [-0.12, KNEE + 0.06, -0.42], kneeL: [0.1, -0.4, 1], kneeR: [-0.1, -0.4, 1], ...o });
function kneeling(s: Sculpt, key: 'catherine' | 'folded') {
  const h = 1.52, k = h / (1.8 - KNEE), cell = 0.0225 * k ** 0.7, L = key === 'catherine'; s.tone = ST; s.nearTris = 24000; s.farTris = 420;
  // flat bed of stone below the knees
  s.stack([{ w: 0.5, d: 0.46, h: 0.06 }], 0);
  s.at({ pos: [0, 0.05 - KNEE * k, 0], scale: k, ry: L ? 22 : -8 }, () => figure(s, cell, { dress: 'nude', muscle: 0.4, headScale: 1.12, toes: 8, ...(L ? kneel({
    head: { yaw: 34, pitch: -4, tilt: 0 }, traits: { nose: 1.08, chin: 1, hollow: 0.1 }, handR: [-0.47, 0.99, 0.13], elbowR: [-0.8, -0.3, -0.7], palmR: { palm: [0.2, 0.5, 0.85], dir: [-0.6, -0.7, 0.35], curl: 0.35, spread: 0.3 }, handL: [-0.02, 1.33, 0.23], elbowL: [1, -0.35, 0.2], palmL: { palm: [-0.1, 0, -1], dir: [-1, 0.12, 0.05], curl: 0.35 },
  }) : kneel({
    head: { yaw: -20, pitch: -16, tilt: 6 }, traits: { nose: 1.04, chin: 1, hollow: 0.1 }, handR: [-0.022, 1.34, 0.29], elbowR: [-0.8, -1, -0.1], palmR: { palm: [1, 0, 0], dir: [0.06, 0.95, 0.15], curl: 0.03 }, handL: [0.022, 1.34, 0.29], elbowL: [0.8, -1, -0.1], palmL: { palm: [-1, 0, 0], dir: [-0.06, 0.95, 0.15], curl: 0.03 },
  })) } as Parameters<typeof figure>[2], (c) => {
    nun({ seed: L ? 4 : 9, b: L ? 66 : 58, a: L ? -70 : -58, roses: L })(c, cell);
    if (L) beads(s, [[-0.02, 1.3, 0.225], [0.0, 1.16, 0.215], [0.01, 1.0, 0.232], [0.0, 0.88, 0.245]], 0.011, { cross: true });
  }));
}
/** two spread wings of an angel; up = how steeply they stand */
function wings(c: Fig, C: number, o: { up?: number; span?: number; sides?: Side[] } = {}) { for (const e of o.sides ?? [-1, 1] as Side[]) plumes(c.s, c.T(e * 0.07, 0.4, -0.12), norm([e * 0.75, o.up ?? 0.55, -0.5]), norm([e * 0.25, -1, -0.25]), o.span ?? 0.62, C * 0.8, { lift: 0.06 }); }
/** lump of cloud or rock the figures of the rear gable stand on */
const cloud = (s: Sculpt, w: number, h: number) => { s.tone = ST; s.stack([{ w, d: w * 0.8, h: 0.07 }], 0); s.piece(() => { for (let i = 0; i < 9; i++) { const a = i * 2.4, q = w * 0.27 * Math.sqrt((i + 0.4) / 9) * 1.5; s.ell([Math.sin(a) * q, 0.07 + h * (0.42 - 0.22 * (q / w)), Math.cos(a) * q * 0.75], [w * 0.21, h * 0.5, w * 0.2], { k: 0.05, rough: 0.008 }); } }, 0.028); };
const angelic = (c: Fig, C: number, seed: number) => {
  const { s } = c; toes(c); arms(c, C, -1, { seed, to: 0.5, drop: 0.03 }); arms(c, C, 1, { seed: seed + 1, to: 0.5, drop: 0.03 });
  robe(s, C, { prof: WOMAN.map(([y, a, b, x, z]) => [y, a * 0.97, b, x, z] as Robe['prof'][0]), hem: [[-60, 0.1], [0, 0.12], [40, 0.22], [90, 0.08], [180, 0.04]], bumps: [arm(-1, 0.03), arm(1, 0.03), [26, 0.55, 0.13, 0.3, 0.075]], layers: [gownL({ seed, belt: 1.16, n: 17, h: 0.042 }), { edge: ring(1.14, (d) => 0.86 + 0.05 * Math.sin(d * 0.05 + seed)), lift: 0.02, flare: 0.024, folds: drops(-180, 180, 14, 1.12, 0.86, { h: 0.034, w: 0.03, seed: seed + 3 }) }, apron(seed % 2 ? 1 : -1, { seed: seed + 5, y: 0.98, low: 0.52, point: 0.4, h: 0.044 })] });
};

/** rose seen from outside: bud in rolled petals */
function rose(s: Sculpt, p: V3, n: V3, r: number, seed = 0, m?: string) { const [x, y] = frame(n); s.ball(p, r * 0.8, { k: 0.004, m }); for (let i = 0; i < 5; i++) { const a = seed + (i / 5) * TAU, o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))); s.ell(add(p, add(mul(o, r * 0.55), mul(norm(n), r * 0.1))), [r * 0.55, r * 0.5, r * 0.4], { k: 0.0025, m }); } s.ball(add(p, mul(norm(n), r * 0.75)), r * 0.32, { k: 0.002, m, cut: true }); s.ball(add(p, mul(norm(n), r * 0.62)), r * 0.24, { k: 0.002, m }); }
type HF = ReturnType<typeof headOf>;
/** wreath of roses round the head */
function wreath(s: Sculpt, H: HF, r: number, y: number, t: number, n: number) { crisp(s, 0.0095, () => { const at = (a: number, d = 0): V3 => H(Math.sin(a) * (r + d), y + 0.012 * Math.cos(a) - 0.02 * Math.max(0, -Math.cos(a)), Math.cos(a) * (r + 0.012 + d) - 0.008), o = H(0, y, 0); s.tube(Array.from({ length: 25 }, (_, i) => at((i / 24) * TAU)), t * 0.55, { k: 0.004 }); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; rose(s, at(a, 0.004), norm(sub(at(a, 0.05), o)), t, i); } }); }
/** bunch of roses held upright */
function roses(s: Sculpt, g: V3, d: V3, n: number) { crisp(s, 0.0105, () => { const [x, y] = frame(d); s.tube([add(g, mul(d, -0.13)), add(g, mul(d, 0.12))], [0.012, 0.016], { k: 0.004 }); for (let i = 0; i < n; i++) { const a = i * 2.4, q = 0.022 + 0.018 * Math.sqrt(i), h = 0.28 - 0.024 * i, o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), p = add(g, add(mul(d, h), mul(o, q + 0.015 * (i > 2 ? 1 : 0)))); s.tube([add(g, mul(d, 0.05)), add(g, add(mul(d, h * 0.6), mul(o, q * 0.6))), p], 0.006, { k: 0.003 }); rose(s, p, norm(add(mul(o, 0.8), add(mul(d, 0.5), [0, 0, 0.4]))), 0.031, i); }
  for (let i = 0; i < 8; i++) { const a = i * 2.1 + 1, o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), h = 0.08 + 0.024 * i, p = add(g, add(mul(d, h), mul(o, 0.02))); s.tube([p, add(p, add(mul(o, 0.03), mul(d, 0.012))), add(p, add(mul(o, 0.06), mul(d, 0.004)))], [0.006, 0.017, 0.003], { k: 0.003, squash: [d, 0.45] }); } }); }

const PH = 'dominikanerkirche', here = 'Dominican Church';
const W = (key: string, name: string, about: string, x: number, z: number, y: number, h: number, slab: V3, tris = 30000, text?: { t: string[]; h: number; y: number; z: number; w: number }): Work => ({ id: `prediger-${key}`, name, place: here, artist: 'unknown', year: '17th century', about, x, z, y, facing: bearing(231.5), photo: PH, fixed: true, wall: PH, build: (s) => { const [o, f] = figures[key]; stand(s, { tone: ST, h, slab, tris, far: 460 }, { headScale: 1.16, ...o }, f); if (text) s.at({ pos: [0, text.y, text.z], rx: -12.7 }, () => text.t.forEach((l, i) => letter(s, l, [0, ((text.t.length - 1) / 2 - i) * text.h * 1.4, 0], text.h, -text.w, '#6d6456'))); } });
const at = (key: string, name: string, about: string, x: number, z: number, y: number, yaw: number, build: (s: Sculpt) => void): Work => ({ id: `prediger-${key}`, name, place: here, artist: 'unknown', year: '17th century', about, x, z, y, facing: bearing(yaw), photo: PH, fixed: true, wall: PH, build });
function queen(s: Sculpt) {
  stand(s, { tone: ST, h: 1.86, slab: [0.56, 0.44, 0.03], tris: 50000, far: 620 }, woman({
    hair: 'long', locks: { vol: 1.05, wave: 0.014 }, headScale: 1.14, head: { yaw: 6, pitch: 6, tilt: 6 }, traits: { nose: 1.02, chin: 1, hollow: -0.2, lips: 1 }, side: -5, footR: [-0.1, 0.07, 0.03], footL: [0.17, 0.08, 0.13], kneeL: [0.12, 0, 1],
    handR: [-0.42, 1.0, 0.28], elbowR: [-0.8, -0.2, -0.6], palmR: { palm: [0.3, -0.75, 0.3], dir: [-0.5, -0.35, 0.75], curl: 0.7 }, handL: [0.17, 1.12, 0.27], elbowL: [1, -0.5, -0.2], palmL: { palm: [-0.2, 0.95, 0.05], dir: [-0.55, 0.05, 0.8], curl: 0.35 },
  }), (c, C) => {
    madonna(c, C); const H = headOf(c); crown(s, H, 0.094, 0.1, 0.13);
    child(s, C, add(c.j.handL, [0.035, 0.13, -0.03]), 0.45, {
      headScale: 1.3, head: { yaw: -14, pitch: 4, tilt: -8 }, footL: [0.1, 0.2, 0.12], footR: [-0.06, 0.13, 0.14], kneeL: [0.5, 0.2, 1], kneeR: [-0.2, 0.2, 1], handR: [-0.38, 1.2, 0.08], elbowR: [-0.6, -0.8, 0.3], palmR: { palm: [-0.6, 0, -0.6], dir: [-0.4, 0.9, 0], curl: 0.2 }, handL: [0.42, 0.92, 0.26], elbowL: [0.9, -0.6, 0], palmL: { palm: [-0.2, 0.95, 0.1], dir: [0.4, 0.2, 0.8], curl: 0.6 },
    }, (k) => { crown(s, headOf(k), 0.125, 0.12, 0.13, 6); const g = add(k.j.handL, [0.03, 0.14, 0.05]); crisp(s, 0.02, () => { s.ball(g, 0.1, { k: 0.004, m: GOLD }); s.ring(g, 0.102, 0.012, [0, 1, 0], { k: 0.002, m: GOLD }); s.tube([add(g, [0, 0.09, 0]), add(g, [0, 0.29, 0])], 0.018, { k: 0.003, m: GOLD }); s.tube([add(g, [-0.075, 0.21, 0]), add(g, [0.075, 0.21, 0])], 0.018, { k: 0.003, m: GOLD }); }); });
    // the rosary she offers, gilded
    const h = add(c.j.handR, [-0.035, -0.045, 0.06]); beads(s, [h, add(h, [-0.05, -0.08, 0.01]), add(h, [-0.045, -0.18, 0.015]), add(h, [0.0, -0.23, 0.02]), add(h, [0.04, -0.17, 0.02]), add(h, [0.035, -0.07, 0.01]), add(h, [0.01, 0.0, 0.01])], 0.0125, { m: GOLD }); beads(s, [add(h, [0, -0.215, 0.02]), add(h, [0.002, -0.25, 0.02]), add(h, [0.004, -0.285, 0.02])], 0.0125, { m: GOLD, cross: true, step: 0.02 });
  });
}
const rearMadonna = (s: Sculpt) => { cloud(s, 0.72, 0.26); s.at({ pos: [0, 0.2, 0] }, () => { stand(s, { tone: ST, h: 1.72, slab: [0.36, 0.32, 0.02], tris: 20000, far: 420 }, woman({
  hair: 'none', headScale: 1.12, head: { yaw: -6, pitch: 8 }, side: 5, footL: [0.12, 0.07, 0.02], footR: [-0.13, 0.08, 0.12], handR: [-0.55, 1.12, 0.2], elbowR: [-0.5, -0.7, -0.4], palmR: { palm: [0.1, 0.8, 0.5], dir: [-0.95, 0.05, 0.25], curl: 0.3 }, handL: [0.2, 1.14, 0.27], elbowL: [1, -0.5, -0.2], palmL: { palm: [-0.2, 0.95, 0.05], dir: [-0.55, 0.05, 0.8], curl: 0.35 },
}), (c, C) => { madonna(c, C); headcloth(c, C, { seed: 3, coif: false, veil: 1.3, open: 60 }); child(s, C, add(c.j.handL, [0.06, 0.13, -0.03]), 0.4, { headScale: 1.3, head: { yaw: 10 }, footL: [0.1, 0.2, 0.12], footR: [-0.08, 0.13, 0.14], kneeL: [0.5, 0.2, 1], kneeR: [-0.2, 0.2, 1], handR: [-0.24, 0.98, 0.26], elbowR: [-0.8, -0.6, 0], handL: [0.36, 1.3, 0.2], elbowL: [0.8, -0.8, 0] }); }); }); };
const rearAngel = (s: Sculpt, staffed: boolean) => { cloud(s, 0.6, 0.2); s.at({ pos: [0, 0.14, 0] }, () => stand(s, { tone: ST, h: 1.5, slab: [0.32, 0.28, 0.02], tris: 16000, far: 360 }, woman({
  hair: 'long', locks: { vol: 1.3, wave: 0.02 }, headScale: 1.14, footL: [0.12, 0.07, 0.02], ...(staffed ? { head: { yaw: -16, pitch: -4 }, side: -6, footR: [-0.2, 0.16, -0.2], kneeR: [-0.3, 0, 1], handR: [-0.36, 1.06, 0.22], elbowR: [-1, -0.2, -0.4], holdR: [-0.42, 1, 0.05], gripRadius: 0.018, handL: [0.24, 1.1, 0.24], elbowL: [1, -0.2, -0.2], palmL: { palm: [-0.5, 0, -0.8], dir: [-0.8, 0.1, 0.3], curl: 0.4 } }
    : { head: { yaw: 20, pitch: -4 }, side: 6, footR: [-0.12, 0.08, 0.14], handL: [0.14, 1.2, 0.26], elbowL: [1, 0.15, -0.1], palmL: { palm: [-0.2, 0, -1], dir: [-0.9, 0.2, 0.1], curl: 0.35 }, handR: [-0.3, 0.92, 0.2], elbowR: [-1, -0.2, -0.4], palmR: { palm: [0.5, -0.4, 0.4], dir: [0, -0.9, 0.4], curl: 0.4 } }),
}), (c, C) => { angelic(c, C, staffed ? 4 : 7); wings(c, C, staffed ? { up: 1.5, span: 0.74 } : { up: 0.2, span: 0.6 }); if (staffed) { const g = c.j.gripR, d = norm([-0.42, 1, 0.05] as V3); crisp(s, 0.014, () => { s.tube([add(g, mul(d, -0.3)), add(g, mul(d, 1.05))], 0.015, { k: 0.003 }); s.ball(add(g, mul(d, 1.06)), 0.026, { k: 0.004 }); }); } })); };

export default works(
  W('albertus', 'Saint Albert the Great', 'The Dominican scholar presses a gilded book to his hip.', 667.01, -320.81, 23.0, 2.95, [0.86, 0.72, 0.07]),
  W('thomas', 'Saint Thomas Aquinas', 'Thomas, author of the hymns for Corpus Christi, holds a golden monstrance.', 653.14, -303.35, 23.0, 2.95, [0.86, 0.72, 0.07]),
  W('hyacinth', 'Saint Hyacinth', 'The apostle of Poland saves the ciborium and a figure of the Virgin from the Tatars.', 663.02, -316.13, 23.46, 2.2, [0.6, 0.5, 0.05], 30000, { t: ['S.HYACINTHVS'], h: 0.056, y: -0.16, z: 0.187, w: 0.41 }),
  W('vincent', 'Saint Vincent Ferrer', 'The preacher points to heaven, an open book in his hand.', 656.79, -308.31, 23.46, 2.2, [0.6, 0.5, 0.05], 30000, { t: ['S.VINCENTIVS'], h: 0.056, y: -0.16, z: 0.187, w: 0.41 }),
  W('bertrand', 'Saint Louis Bertrand', 'A snake rises from the chalice in which the missionary was given poison.', 666.16, -319.83, 9.09, 2.65, [0.7, 0.58, 0.06], 30000, { t: ['S.LVDOVICVS', 'BERTRANDVS'], h: 0.044, y: -0.151, z: 0.226, w: 0.52 }),
  W('rosa', 'Saint Rose of Lima', 'The first saint of the Americas wears a wreath of roses.', 653.9, -304.41, 9.09, 2.65, [0.7, 0.58, 0.06], 30000, { t: ['S.ROSA DE', 'S.MARIA'], h: 0.044, y: -0.151, z: 0.226, w: 0.52 }),
  at('madonna', 'Madonna of the Rosary', 'The church is dedicated to the Queen of the Rosary; crowned, she holds out the beads, the Child carries the orb.', 659.67, -312.41, 10.77, 231.5, queen),
  at('nun-north', 'Saint Catherine of Siena', 'Kneeling Dominican nun with a wreath on her veil, one hand on her breast.', 660.29, -314.15, 10.98, 231.5, (s) => kneeling(s, 'catherine')),
  at('nun-south', 'Praying Dominican nun', 'She kneels with folded hands, the mantle drawn over her veil.', 658.11, -311.41, 10.98, 231.5, (s) => kneeling(s, 'folded')),
  at('rear-madonna', 'Madonna with the Child', 'On the gable above the Dominikanerbastei.', 698.16, -281.18, 34.84, 51.5, rearMadonna),
  at('rear-angel-north', 'Angel with a staff', 'On the gable above the Dominikanerbastei.', 700.24, -283.8, 33.12, 51.5, (s) => rearAngel(s, true)),
  at('rear-angel-south', 'Angel', 'On the gable above the Dominikanerbastei.', 696.07, -278.56, 33.12, 51.5, (s) => rearAngel(s, false)),
);
