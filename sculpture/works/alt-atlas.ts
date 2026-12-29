import { add, crisp, figure, lerp, mul, norm, sub, SIDES, type Fig, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { bows, fold, hang, robe, type Fold } from './alt-robe.ts';

/** heavy muscles of a man who carries: breast, belly, flanks, arms */
export function brawn(c: Fig, o: { k?: number } = {}) {
  const { s, j, T, F } = c, k = o.k ?? 0.016;
  for (const e of SIDES) {
    s.ell(T(e * 0.082, 0.372, 0.068), [0.082, 0.058, 0.05], { k: 0.022 }); s.ell(T(e * 0.05, 0.345, 0.082), [0.05, 0.034, 0.036], { k: 0.02 });
    [0.045, 0.108, 0.165, 0.218].forEach((y, i) => s.ell(F(e * (0.034 + (i === 3 ? 0.004 : 0)), y, -0.014), [0.031, 0.029, 0.026], { k: 0.009 }));
    for (let i = 0; i < 4; i++) s.ell(T(e * (0.128 + i * 0.004), 0.165 + i * 0.04, 0.062 - i * 0.012), [0.02, 0.017, 0.034], { k: 0.012 });
    s.ell(T(e * 0.118, 0.055, 0.045), [0.05, 0.062, 0.066], { k: 0.024 }); s.ell(T(e * 0.14, 0.3, -0.03), [0.04, 0.12, 0.07], { k: 0.03 });
    const S = e > 0 ? j.shoulderL : j.shoulderR, E = e > 0 ? j.elbowL : j.elbowR, H = e > 0 ? j.handL : j.handR, f = norm(sub(lerp(S, H, 0.5), E)), at = (a: V3, b: V3, t: number, d: number): V3 => add(lerp(a, b, t), mul(f, d));
    s.tube([at(S, E, 0.0, -0.012), at(S, E, 0.22, -0.02), at(S, E, 0.42, -0.012)], [0.066, 0.064, 0.04], { k: 0.024 }); s.tube([at(S, E, 0.34, 0.016), at(S, E, 0.58, 0.026), at(S, E, 0.84, 0.014)], [0.034, 0.047, 0.03], { k: 0.014 }); s.tube([at(S, E, 0.4, -0.022), at(S, E, 0.62, -0.03), at(S, E, 0.86, -0.02)], [0.03, 0.041, 0.028], { k: 0.014 });
    s.tube([at(E, H, 0.03, 0.012), at(E, H, 0.24, 0.018), at(E, H, 0.55, 0.004)], [0.034, 0.043, 0.026], { k: 0.014 }); s.tube([at(E, H, 0.02, -0.012), at(E, H, 0.28, -0.016), at(E, H, 0.6, -0.004)], [0.032, 0.038, 0.024], { k: 0.014 });
  }
  crisp(s, 0.012, () => {
    s.tube([T(0, 0.45, 0.12), T(0, 0.36, 0.135), T(0, 0.3, 0.13)].map((p) => p), 0.012, { cut: true, k: 0.02 }); s.tube([F(0, 0.27, 0.01), F(0, 0.15, 0.008), F(0, 0.02, 0.008)], 0.01, { cut: true, k: 0.014 });
    for (const e of SIDES) { s.tube([T(e * 0.012, 0.485, 0.075), T(e * 0.07, 0.492, 0.07), T(e * 0.13, 0.5, 0.035)], 0.014, { k: 0.012 }); s.tube([T(e * 0.02, 0.292, 0.132), T(e * 0.08, 0.3, 0.128), T(e * 0.145, 0.33, 0.09)], 0.01, { cut: true, k: 0.016 }); s.ball(T(e * 0.098, 0.345, 0.114), 0.011, { k: 0.004 }); }
    s.ball(F(0, 0.082, 0.004), 0.012, { cut: true, k: 0.008 });
  });
  void k;
}
/** Half figures that carry: bare to the hips, the cloth knotted there and hanging in a tail before the pillar. */
export interface AtlasOpt { pose: Pose; h: number; tone: string; tris?: number; far?: number; seed?: number; /** bearing of the knot */ knot?: number; /** length of the hanging end */ tail?: number; more?: (c: Fig, C: number) => void; female?: boolean; cell?: number; z?: number; /** lowest point in figure metres */ y0?: number; wide?: number }
export function atlas(s: Sculpt, o: AtlasOpt) {
  const y0 = o.y0 ?? 0.42, k = o.h / (1.84 - y0), C = o.cell ?? 0.0225 * k ** 0.7, q = o.seed ?? 1, K = o.knot ?? 0, w = o.wide ?? 1;
  s.tone = o.tone; s.nearTris = o.tris ?? 26000; s.farTris = o.far ?? 550;
  s.at({ pos: [0, -y0 * k, o.z ?? 0], scale: k }, () => figure(s, C, { dress: 'nude', muscle: 1.5, girth: 1.1, headScale: 1.1, hair: 'curly', beard: 'curly', footL: [0.09, 0.07, -0.05], footR: [-0.09, 0.07, -0.05], ...o.pose } as Pose, (c) => {
    if (!o.female) brawn(c);
    s.shape((x, y) => (y - 0.86) * 0.9, [0, 0.86 - 1.9, 0], 2.0, { k: 0.006, cut: true });
    const a = (d: number) => d + K, B = (p: Array<[number, number]>) => p.map(([d, y]): [number, number] => [a(d), y]);
    const F: Fold[] = [
      // roll at the waist, then folds that all run to the knot
      fold(B([[-180, 1.0], [-90, 1.03], [-20, 0.96], [0, 0.94], [20, 0.96], [90, 1.03], [180, 1.0]]), 0.036, 0.04, [0.9, 0.9]),
      ...bows([a(-128), 1.0], [a(-3), 0.94], 5, { sag: 0.03, gap: 0.032, h: 0.045, w: 0.032, slipA: [6, -0.045], slipB: [0, -0.006], low: 0.45, seed: q, ends: [0.3, 0.9] }),
      ...bows([a(3), 0.94], [a(128), 1.0], 5, { sag: 0.03, gap: 0.03, h: 0.045, w: 0.032, slipA: [0, -0.006], slipB: [-6, -0.045], low: 0.55, seed: q + 3, ends: [0.9, 0.3] }),
      ...bows([a(130), 0.98], [a(230), 0.98], 4, { sag: 0.05, gap: 0.03, h: 0.04, seed: q + 5 }),
    ];
    const at = robe(s, C, { cell: 0.55, prof: [[1.035, 0.13 * w, 0.1], [1.01, 0.172 * w, 0.138, 0, 0.005], [0.94, 0.215 * w, 0.17, 0, 0.012], [0.84, 0.235 * w, 0.18, 0, 0.012], [0.74, 0.2 * w, 0.15, 0, 0.0], [0.68, 0.14 * w, 0.11, 0, -0.01], [0.64, 0.06, 0.05, 0, -0.02]], layers: [{ folds: F }] });
    // knot and its two ends
    const p = at(K, 0.93, 0.0), n = add(p, [0, 0.01, 0.02]);
    crisp(s, C * 0.55, () => { s.ell(n, [0.05, 0.042, 0.04], { k: 0.012 }); s.tube([add(n, [-0.05, 0.05, -0.02]), add(n, [0, 0.03, 0.03]), add(n, [0.05, -0.03, 0.0])], [0.02, 0.026, 0.02], { k: 0.01 }); s.tube([add(n, [-0.06, -0.02, -0.01]), add(n, [-0.02, 0.0, 0.035]), add(n, [0.04, 0.05, -0.01])], [0.018, 0.024, 0.02], { k: 0.008 }); });
    const L = o.tail ?? 0.46; hang(s, C, add(n, [0.02, 0.02, -0.02]), { len: L, w: 0.07, w1: 0.17, n: 1.7, amp: 0.034, seed: q, ry: K * 0.6, slant: 0.3, step: 0.07 }); hang(s, C, add(n, [-0.045, 0.0, -0.035]), { len: L * 0.68, w: 0.06, w1: 0.15, n: 1.6, amp: 0.03, seed: q + 2, ry: K * 0.6 - 12, slant: -0.3, step: 0.06 });
    o.more?.(c, C);
  }));
  void SIDES;
}
export default [];
