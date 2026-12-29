import { works } from '../lib/work.ts';
import { add, bearing, crisp, cross, curlLock, lerp, mul, norm, sub, SIDES, TAU, type Fig, type Sculpt, type Side, type V3 } from './alt-lib.ts';
import { breeches, man, mass, shoe, D2R } from './park-lib.ts';
import { arms, bows, drops, fold, hang, robe } from './alt-robe.ts';

/** Siegfried Charoux's second Lessing monument (1961–65), after photographs from both sides. Only the figure on its bronze plate: the stone pedestal with the name is part of the square. */
export function lessing(s: Sculpt) {
  const M = { base: '#454c44' }.base; s.tone = M; s.nearTris = 58000; s.farTris = 2600;
  s.slab([0, 0.03, 0], [1.42, 0.06, 1.16], 0.012, { k: 0.004 });
  // block under the right foot: a square stone with a thinner one laid over it
  s.at({ pos: [-0.52, 0.06, 0.26], ry: -8 }, () => { s.piece(() => { s.slab([0.04, 0.17, 0], [0.4, 0.34, 0.5], 0.014, { k: 0.006 }); s.slab([-0.03, 0.4, 0.02], [0.44, 0.13, 0.6], 0.016, { k: 0.006 }); }, 0.03); });
  const K = 1.94;
  s.at({ pos: [0.06, 0.05, -0.08] }, () => man(s, K, {
    dress: 'nude', muscle: 0.25, girth: 0.94, headScale: 1.05, neck: 0.035, lean: 5, side: -3, twist: -5, pelvis: [0.02, 0.95, 0], head: { yaw: -22, pitch: 21, tilt: -5 }, age: 0.55, hair: 'none',
    traits: { nose: 1.12, long: 1.08, jaw: 0.98, chin: 1.05, cheek: 1.1, brow: 0.6, hollow: 0.25 } as never,
    footL: [0.15, 0.075, 0.0], kneeL: [0.25, 0, 1], footR: [-0.3, 0.315, 0.19], kneeR: [-0.55, 0, 1], toes: 20,
    handR: [-0.03, 1.02, 0.29], elbowR: [-1, -0.1, -0.25], palmR: { palm: [0, 0.95, 0.3], dir: [0.95, 0.02, 0.3], curl: 0.22 },
    handL: [0.215, 0.99, 0.23], elbowL: [1, 0.1, -0.35], palmL: { palm: [-0.35, -0.3, -0.85], dir: [-0.42, -0.85, 0.2], curl: 0.4 },
  }, (c) => {
    const { j, T } = c, F = c as unknown as Fig, C = 0.021;
    breeches(c, 0.075); for (const e of SIDES) shoe(c, e, { toe: 20, buckle: false, square: true, w: 0.046 });
    // soft boots, rolled at the knee; the breeches bulge over them
    s.detail(() => { for (const [K0, A] of [[j.kneeL, j.footL], [j.kneeR, j.footR]] as V3[][]) { const p = (t: number, z = 0): V3 => add(lerp(K0, A, t), [0, 0, z]), d = norm(sub(A, K0)); s.ring(p(0.1, 0.004), 0.068, 0.013, d, { k: 0.014 }); s.tube([p(0.16), p(0.34, -0.016), p(0.6, -0.006), p(0.84), p(0.98, 0.004)], [0.067, 0.071, 0.058, 0.05, 0.055], { k: 0.014 }); s.ring(p(0.17), 0.066, 0.008, d, { k: 0.006 }); for (let i = 0; i < 3; i++) s.ring(p(0.76 + i * 0.07, 0.004), 0.05 + i * 0.001, 0.007, norm(add(d, [0.3 * (i % 2 ? 1 : -1), 0, 0.5])), { k: 0.012 }); } }, C * 0.7);
    const grain = (a: number, y: number) => 0.0014 * Math.sin(y * 90 + 3 * Math.sin(a * 5) + 2.2 * Math.sin(a * 11 + y * 17)) * (0.6 + 0.4 * Math.sin(a * 7 - y * 23));
    const v = (y: number) => T(0, y, 0), S = (y: number, a: number, b: number, dz = 0): [number, number, number, number, number] => { const p = v(y); return [p[1], a, b, p[0], p[2] + dz]; };
    const at = (y: number) => v(y)[1], tr = -5;
    // body of the coat: the waistcoat shows between two long facings that swing away over the hips
    const cut = (e: Side): Array<[number, number]> => ([[7, at(0.5)], [9, at(0.35)], [13, at(0.2)], [15, at(0.1)], [24, at(0.045)], [40, at(0.02)], [62, at(-0.02)], [180, at(-0.04)], [181, 1.8], [6, 1.8]] as Array<[number, number]>).map(([d, y]) => [d * e, y]);
    const face = (e: Side): Array<[number, number]> => ([[7, at(0.49)], [10, at(0.35)], [14, at(0.19)], [17, at(0.08)], [24, at(0.06)], [27, at(0.08)], [27, at(0.2)], [31, at(0.235)], [46, at(0.28)], [50, at(0.37)], [48, at(0.46)], [30, at(0.49)]] as Array<[number, number]>).map(([d, y]) => [d * e, y]);
    robe(s, C, { grain, cell: 0.55, turn: () => tr, prof: [S(0.57, 0.07, 0.07), S(0.54, 0.105, 0.088), S(0.505, 0.185, 0.114), S(0.44, 0.226, 0.138, 0.004), S(0.33, 0.21, 0.152, 0.01), S(0.2, 0.176, 0.142, 0.01), S(0.08, 0.16, 0.132, 0.006), S(-0.02, 0.168, 0.14), S(-0.12, 0.168, 0.135)], layers: [
      { folds: [fold([[0, at(0.44)], [0, at(0.2)], [0, at(-0.02)]], 0.012, 0.007, [1, 1]), ...bows([-14, at(0.08)], [16, at(0.06)], 2, { sag: 0.02, gap: 0.03, h: 0.01, w: 0.014 })] },
      ...SIDES.map((e) => ({ edge: cut(e), lift: 0.02, flare: 0.004, thru: 0.2, folds: [fold([[70 * e, at(0.43)], [52 * e, at(0.3)], [44 * e, at(0.12)]], 0.03, 0.016, [0.2, 0.3]), fold([[88 * e, at(0.36)], [72 * e, at(0.2)], [54 * e, at(0.05)]], 0.03, 0.02, [0.2, 0.5]), fold([[110 * e, at(0.3)], [96 * e, at(0.14)], [80 * e, at(0.0)]], 0.034, 0.018, [0.2, 0.5]), fold([[178 * e, at(0.5)], [179 * e, at(0.0)]], 0.014, 0.008, [1, 1])] })),
      ...SIDES.map((e) => ({ edge: face(e), lift: 0.02, flare: 0.007, thru: 0.4, folds: [] })),
    ] });
    // skirts of the coat, long behind; the raised leg comes out of them
    robe(s, C, { grain, cell: 0.6, turn: () => -34, thick: 0.045, prof: [S(0.09, 0.15, 0.125, -0.012), S(0.02, 0.18, 0.15, -0.012), [at(-0.1), 0.215, 0.165, 0.015, -0.035], [0.65, 0.225, 0.175, 0.02, -0.055], [0.36, 0.235, 0.19, 0.03, -0.07], [0.2, 0.245, 0.2, 0.03, -0.075]], open: [[at(0.09), 16], [at(0.02), 34], [0.8, 72], [0.5, 78], [0.2, 80]], hem: [[-120, 0.36], [-160, 0.3], [140, 0.23], [100, 0.24], [60, 0.27]].map(([a, b]): [number, number] => [a + 34, b]).sort((a, b) => a[0] - b[0]), layers: [{ folds: [...drops(84, 290, 13, 0.86, 0.22, { h: 0.04, w: 0.034, seed: 5, out: 0.05 }), fold([[70, at(0.0)], [86, 0.7], [84, 0.5]], 0.04, 0.03, [0.4, 0.4])] }] });
    // front skirt on his left: held by the hand, hanging in a point over the thigh to the knee
    s.detail(() => s.sheet([[T(-0.03, 0.06, 0.15), T(0.06, 0.05, 0.16), T(0.15, 0.04, 0.12), T(0.2, 0.04, 0.02)], [T(0.0, -0.06, 0.175), T(0.07, -0.08, 0.205), T(0.17, -0.09, 0.15), T(0.225, -0.08, 0.02)], [[0.07, 0.7, 0.2], [0.13, 0.69, 0.215], [0.2, 0.69, 0.14], [0.24, 0.7, 0.0]], [[0.13, 0.5, 0.185], [0.165, 0.49, 0.18], [0.215, 0.5, 0.11], [0.235, 0.5, -0.03]]], 0.03, { k: 0.012 }), C * 0.55);
    crisp(s, 0.013, () => { for (const [a, b, d] of [[T(0.17, 0.03, 0.15), [0.11, 0.76, 0.215], [0.13, 0.53, 0.2]], [T(0.2, 0.0, 0.12), [0.19, 0.74, 0.17], [0.19, 0.53, 0.155]], [T(0.12, 0.03, 0.18), T(0.03, -0.05, 0.195), T(-0.04, -0.04, 0.17)], [T(0.13, 0.0, 0.18), [0.06, 0.8, 0.21], [0.05, 0.72, 0.2]]] as V3[][]) s.tube([a, b, d], [0.012, 0.022, 0.008], { k: 0.022 }); });
    // sleeves with a double cape at the shoulder and broad cuffs
    for (const e of SIDES) { arms(F, C, e, { r: [0.088, 0.073, 0.063], amp: 0.007, n: 6, seed: 5 + e, to: 0.72, cuff: false }); const S0 = e > 0 ? j.shoulderL : j.shoulderR, E = e > 0 ? j.elbowL : j.elbowR, W = e > 0 ? j.handL : j.handR, d = norm(sub(E, S0)), w = norm(sub(W, E));
      s.detail(() => { const p = (t: number) => add(add(S0, [-e * 0.03, -0.01, 0]), mul(d, t)); s.tube([p(-0.01), p(0.06), p(0.105)], [0.086, 0.096, 0.098], { k: 0.012 }); s.tube([p(0.1), p(0.13), p(0.17)], [0.085, 0.092, 0.092], { k: 0.004 }); s.ring(p(0.108), 0.095, 0.007, d, { k: 0.004 }); s.ring(p(0.17), 0.089, 0.007, d, { k: 0.004 });
        const q = (t: number) => lerp(E, W, t); s.tube([q(0.46), q(0.66), q(0.88)], [0.066, 0.073, 0.081], { k: 0.004 }); s.ring(q(0.47), 0.064, 0.009, w, { k: 0.004 }); s.ring(q(0.87), 0.076, 0.009, w, { k: 0.004 }); s.limb(q(0.86), q(1.05), 0.056, 0.066, { k: 0.004, cut: true }); s.limb(q(0.8), q(0.95), 0.04, 0.036, { k: 0.008 }); }, C * 0.5); }
    // points of the waistcoat over the breeches, pocket flaps, creases of the breeches
    s.detail(() => {
      s.sheet([[T(-0.13, 0.06, 0.11), T(-0.06, 0.05, 0.145), T(0.0, 0.05, 0.155)], [T(-0.15, -0.02, 0.12), T(-0.07, -0.04, 0.16), T(0.0, -0.03, 0.17)], [T(-0.13, -0.07, 0.14), T(-0.075, -0.13, 0.17), T(-0.02, -0.05, 0.172)]], 0.022, { k: 0.008 });
      s.sheet([[T(0.0, 0.05, 0.155), T(0.06, 0.05, 0.15), T(0.12, 0.05, 0.12)], [T(0.005, -0.03, 0.172), T(0.07, -0.04, 0.17), T(0.14, -0.03, 0.14)], [T(0.03, -0.07, 0.18), T(0.075, -0.14, 0.18), T(0.14, -0.08, 0.15)]], 0.022, { k: 0.008 });
      const K0 = j.kneeR, hp = T(-0.1, -0.04, 0.05), u = (t: number, a: number, y: number): V3 => add(lerp(hp, K0, t), [0.082 * Math.sin(a), y + 0.008, 0.082 * Math.cos(a)]);
      for (const [a, b, c2, w] of [[u(0.05, 0.2, 0.05), u(0.35, 0.5, 0.045), u(0.65, 0.8, 0.02), 0.014], [u(0.0, 0.5, 0.0), u(0.25, 0.9, -0.01), u(0.5, 1.2, -0.03), 0.015], [u(0.2, -0.1, 0.075), u(0.5, 0.0, 0.08), u(0.8, 0.3, 0.06), 0.012], [u(0.95, -1.0, 0.03), u(0.86, 0.0, 0.05), u(0.8, 1.0, 0.0), 0.012], [u(1.0, -0.6, -0.01), u(0.96, 0.3, 0.01), u(0.9, 1.2, -0.03), 0.012]] as [V3, V3, V3, number][]) s.tube([a, b, c2], [w * 0.4, w, w * 0.35], { k: 0.026 });
    }, C * 0.55);
    // standing collar falling outward, stock and frill
    s.detail(() => {
      for (const e of SIDES) s.sheet([[T(e * 0.0, 0.665, -0.082), T(e * 0.066, 0.66, -0.05), T(e * 0.09, 0.64, 0.015), T(e * 0.052, 0.585, 0.092)], [T(e * 0.0, 0.64, -0.112), T(e * 0.086, 0.634, -0.07), T(e * 0.114, 0.605, 0.02), T(e * 0.086, 0.53, 0.122)], [T(0, 0.572, -0.112), T(e * 0.092, 0.568, -0.074), T(e * 0.126, 0.548, 0.025), T(e * 0.1, 0.505, 0.132)]], 0.024, { k: 0.006 });
      s.limb(T(0, 0.545, 0.0), T(0, 0.6, 0.008), 0.074, 0.066, { k: 0.01, wrinkle: { n: 3, amp: 0.004 } });
      for (const [x0, a, q, d] of [[-0.008, 0.026, 0, 0], [0.014, 0.022, 1.9, 0.012], [0.0, 0.018, 3.6, 0.02]]) s.tube(Array.from({ length: 15 }, (_, n) => { const u = n / 14; return T(x0 + a * (1 - 0.35 * u) * Math.sin(u * 15 + q), 0.556 - u * 0.2, 0.112 + d + 0.05 * Math.sqrt(u) + 0.008 * Math.cos(u * 15 + q)); }), Array.from({ length: 15 }, (_, n) => 0.0125 - 0.004 * Math.abs(n / 7 - 1)), { k: 0.004 });
      for (let i = 0; i < 6; i++) { const y = 0.33 - i * 0.052; s.ball(T(0.018, y, 0.152 - i * 0.003), 0.011, { k: 0.004 }); }
    }, C * 0.42);
    // thinning at the brow, combed back flat, two rolls over each ear, tied at the nape
    c.f(() => mass(c, { brow: 0.62, temple: 0.8, thick: (t, u) => 0.01 + 0.008 * Math.abs(u) ** 2, strands: 13, fine: 0.0028, locks: 7, deep: 0.004, sweep: 0.25, wave: 0.4, nape: -0.75, burns: -0.3, edge: 0.1 }));
    crisp(s, 0.008, () => { const H = c.H; for (const e of SIDES) for (let i = 0; i < 4; i++) curlLock(s, [H(e * (0.068 + i * 0.003), 0.05 - i * 0.024, 0.046 - i * 0.01), H(e * (0.087 + i * 0.004), 0.044 - i * 0.027, 0.01), H(e * (0.09 + i * 0.001), 0.024 - i * 0.027, -0.036), H(e * 0.06, 0.006 - i * 0.026, -0.078)], 0.017); for (let i = 0; i < 4; i++) curlLock(s, [H((i - 1.5) * 0.02, -0.04, -0.1), H((i - 1.5) * 0.024, -0.1, -0.114), H((i - 1.5) * 0.02, -0.16, -0.116), H((i - 1.5) * 0.013, -0.2, -0.11)], 0.015); s.ring(H(0, -0.08, -0.108), 0.03, 0.01, [0, 1, 0.2], { k: 0.004 }); });
  }, 0.019));
  void hang; void cross; void TAU;
}
export default works({ id: 'lessing-judenplatz', name: 'Gotthold Ephraim Lessing', place: 'Judenplatz', artist: 'Siegfried Charoux', year: '1965', photo: 'lessing', x: -11.4, z: -603.3, y: 3.16, facing: bearing(-123), fixed: true, close: [1.4, 5],
  about: 'The poet of “Nathan the Wise”, a play about tolerance. The Nazis melted down the first monument by the same sculptor in 1939; Charoux made this second one, which came to Judenplatz in 1981.', build: lessing });
