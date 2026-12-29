import { works } from '../lib/work.ts';
import { add, bosom, cloth, crisp, even, figure, headOf, hipCloth, lerp, mul, norm, pinions, roll, scaled, shawl, spline, stone, strand, sub, toes, TAU, type Pose, type Sculpt, type V3 } from './alt-lib.ts';

/**
 * Georg Raphael Donner's fountain in the court of the Old Town Hall: the lead relief of Andromeda, measured in "Andromedabrunnen Wien 2"
 * (niche 1.64 m wide). Origin: middle of the niche's foot, on its back wall.
 */
const LEAD = 'altLead';
void LEAD;
const TONE = '#5d6467';
const R = 0.815, SPRING = 2.3;
/** ridged noise of broken stone */
const crag = (x: number, y: number) => {
  const a = Math.abs(Math.sin(x * 5.1 + y * 3.3 + Math.sin(y * 4.7) * 0.8)), b = Math.abs(Math.sin(x * 9.7 - y * 7.9 + Math.sin(x * 6.1) * 1.1)), c = Math.abs(Math.sin(x * 21 + y * 17 + Math.sin(y * 13) * 1.3));
  return 0.55 * a + 0.3 * b + 0.15 * c;
};
const step = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** depth of the rocks at (x, y) */
function ground(x: number, y: number) {
  const c = crag(x, y);
  // slope at the foot, cliff on the left, ledge under the dragon
  const foot = 0.38 * (1 - step(-0.1, 1.15, y)) + 0.1 * (1 - step(0.9, 1.35, y));
  const edge = -0.42 + 0.1 * Math.sin(y * 6) + 0.5 * (1 - step(1.0, 1.5, y));
  const cliff = (1 - step(edge, edge + 0.16, x)) * (1 - step(1.75, 2.25 + 0.12 * Math.sin(x * 9), y)) * 0.13;
  return 0.05 + foot * (0.86 + 0.09 * c) + cliff * (0.7 + 0.35 * c);
}
let seed = 0;
const boulder = (s: Sculpt, p: V3, q: V3, ry: number, rz: number, rx = 0) => stone(s, p, [q[0] * 0.64, q[1] * 0.68, q[2] * 0.72], ++seed, { ry, rz, rx, k: 0.012 });

export const pre = (s: Sculpt) => { s.tone = TONE; s.nearTris = 140000; s.farTris = 5000; };
export function rocks(s: Sculpt) {
  s.piece(() => {
    s.shape((x, y, z) => {
      const side = y < SPRING ? Math.abs(x) - R : Math.hypot(x, y - SPRING) - R;
      const g = ground(x, Math.max(0, y));
      return Math.max((z - g) * 0.62, side, -y, 0.0 - z);
    }, [0, 1.55, 0.2], 1.85, { k: 0.004 });
    // blocks that stand out of the cliff
    const b: Array<[V3, V3, number, number, number]> = [
      [[-0.66, 2.2, 0.06], [0.2, 0.34, 0.1], 10, 18, -8], [[-0.5, 2.08, 0.1], [0.38, 0.2, 0.14], -12, -24, 14], [[-0.68, 1.95, 0.1], [0.3, 0.3, 0.16], 20, 12, 5],
      [[-0.42, 1.93, 0.07], [0.26, 0.26, 0.12], 8, 38, 6], [[-0.7, 1.2, 0.14], [0.26, 0.5, 0.2], 24, 6, 4], [[-0.6, 0.86, 0.2], [0.42, 0.32, 0.26], 14, -16, -10],
      [[-0.42, 0.78, 0.26], [0.4, 0.3, 0.3], -18, 24, -14], [[-0.7, 0.45, 0.28], [0.3, 0.5, 0.26], 20, 14, -10], [[-0.4, 0.42, 0.33], [0.44, 0.34, 0.24], -10, -22, -22],
      // ledge and tilted slab under the dragon
      [[0.2, 1.17, 0.17], [0.6, 0.2, 0.22], -8, -5, 10], [[0.0, 1.0, 0.16], [0.5, 0.24, 0.2], 10, 8, 4], [[0.64, 1.28, 0.16], [0.36, 0.17, 0.24], -20, 12, 20], [[0.7, 1.05, 0.15], [0.26, 0.38, 0.18], -24, 28, 0],
      [[0.5, 0.78, 0.2], [0.62, 0.3, 0.2], -10, -28, -16], [[0.62, 0.42, 0.28], [0.42, 0.36, 0.2], -14, 12, -24], [[0.2, 0.36, 0.32], [0.6, 0.3, 0.2], 6, -8, -30],
      [[-0.55, 0.14, 0.36], [0.5, 0.3, 0.26], 12, 8, -30], [[-0.1, 0.1, 0.4], [0.6, 0.24, 0.2], -6, -6, -34], [[0.45, 0.12, 0.38], [0.6, 0.26, 0.22], 8, 10, -30], [[-0.15, 0.55, 0.28], [0.4, 0.4, 0.22], 14, 20, -20],
    ];
    for (const [p, q, ry, rz, rx] of b) boulder(s, p, q, ry, rz, rx);
    // clouds, low
    for (const [x, y, w, a] of [[-0.42, 2.62, 0.36, -8], [-0.3, 2.5, 0.4, 4], [0.5, 2.62, 0.3, 6], [0.25, 3.0, 0.4, -10], [0.45, 2.85, 0.3, -20], [-0.3, 3.02, 0.24, 26]] as number[][])
      s.ell([x, y, 0.044], [w / 2, 0.035, 0.016], { rz: a, k: 0.03 });
    s.shape((x, y) => -Math.max(y < SPRING ? Math.abs(x) - R : Math.hypot(x, y - SPRING) - R, -y), [0, 1.55, 0.2], 2.2, { cut: true, k: 0.002 });
  }, 0.0185);
}

const K0 = 1.06, q = (x: number, y: number, z: number): V3 => [x / K0, y / K0, z / K0];
const maiden: Pose = {
  female: true, dress: 'nude', pelvis: q(-0.35, 1.15, 0.2), lean: 6, side: 14, twist: -31, headScale: 1.04, girth: 1.04,
  head: { yaw: 74, pitch: 30, tilt: 0 }, hair: 'wavy', locks: { vol: 1.1, fringe: false }, traits: { nose: 1.05, chin: 1.0, lips: 1.1, hollow: -0.6, brow: 0.3, eyes: 0.8 },
  footL: q(0.31, 0.955, 0.3), kneeL: [-0.2, -0.35, 1], footR: q(0.14, 0.665, 0.45), kneeR: [-0.5, 0.05, 1], toes: 40, level: 0.2,
  handL: q(-0.63, 1.46, 0.4), elbowL: [0.2, -1, -0.05], palmL: { palm: [0.1, -0.5, -1], dir: [-0.9, -0.35, 0.0], curl: 0.55, spread: 0.3 },
  handR: q(-0.7, 1.58, 0.35), elbowR: [-0.3, -0.3, -1], palmR: { palm: [0.25, 0.1, -1], dir: [-0.12, -1, 0.12], curl: 0.5, spread: 0.35 },
};

export function andromeda(s: Sculpt) {
  const C = 0.0165;
  s.at({ scale: K0 }, () => figure(s, C, maiden, (c) => {
    const { j, T } = c;
    bosom(c); toes(c, { toe: 40, level: 0.2 });
    // belly and flank
    s.ell(T(0, 0.12, 0.06), [0.1, 0.12, 0.06], { k: 0.05 });
    crisp(s, 0.008, () => { s.ball(T(0, 0.09, 0.122), 0.011, { cut: true, k: 0.006 }); });
    const [K, A, H] = [j.kneeR, j.footR, add(j.pelvis, [-0.1, -0.04, 0.02])];
    const P = j.pelvis;
    // cloth lying over the right thigh: from the hip round to the inner side, down past the knee
    const M = lerp(H, K, 0.5), D = lerp(K, A, 0.15);
    cloth(s, C, 1, [
      [add(P, [0.0315, 0.189, 0.179]), add(H, [0.101, 0.0896, 0.213]), add(M, [0.121, 0.0536, 0.0804]), add(K, [0.107, -0.0402, 0]), add(D, [0.067, -0.067, -0.0402])],
      [add(P, [-0.0525, 0.147, 0.189]), add(H, [0.0224, 0.0896, 0.224]), add(M, [0.0402, 0.147, 0.121]), add(K, [0.0536, 0.067, 0.0804]), add(D, [0.0402, 0.0536, 0.067])],
      [add(P, [-0.137, 0.116, 0.158]), add(H, [-0.0784, 0.056, 0.202]), add(M, [-0.067, 0.134, 0.121]), add(K, [-0.0402, 0.0938, 0.121]), add(D, [-0.0402, 0.0268, 0.121])],
      [add(P, [-0.21, 0.126, 0.042]), add(H, [-0.168, 0, 0.0896]), add(M, [-0.174, -0, 0.067]), add(K, [-0.147, -0.0536, 0.067]), add(D, [-0.121, -0.134, 0.067])],
      [add(P, [-0.2, 0.137, -0.0945]), add(H, [-0.202, -0.112, -0.056]), add(M, [-0.214, -0.188, 0]), add(K, [-0.188, -0.255, -0.0134]), add(D, [-0.161, -0.335, 0])],
    ], { folds: 8, amp: 0.026, top: 0.6, seed: 4, hem: 0.03, drift: 1.1, fall: 0.5, cols: 89, clear: 0.002, rows: 26 });
    // rolled edge and the knot before the belly, its end falling between the thighs
    roll(s, 1, [add(P, [-0.19, 0.13, -0.09]), add(P, [-0.21, 0.12, 0.03]), add(P, [-0.13, 0.09, 0.15]), add(P, [-0.05, 0.13, 0.18]), add(P, [0.02, 0.2, 0.17])], 0.034, 2);
    crisp(s, 0.014, () => {
      const q = add(P, [0.03, 0.2, 0.17]);
      for (let i = 0; i < 4; i++) strand(s, [add(q, [-0.05 + i * 0.015, 0.02 - i * 0.008, 0]), add(q, [0.0 + i * 0.01, -0.03, 0.02]), add(q, [0.0 + i * 0.016, -0.14, 0.05]), add(q, [-0.01 + i * 0.02, -0.27 - i * 0.02, 0.1])], [0.012, 0.02, 0.017, 0.01], { k: 0.008 });
      strand(s, [add(q, [-0.03, 0.02, 0.0]), add(q, [0.01, 0.045, 0.015]), add(q, [0.035, 0.0, 0.015]), add(q, [0.0, -0.03, 0.03])], [0.014, 0.022, 0.022, 0.012], { k: 0.008 });
    });
    // cloth from the right shoulder down behind the arm
    const S = j.shoulderR, E = j.elbowR, W = j.handR;
    cloth(s, C, 1, [
      [add(S, [0.09, 0.075, -0.06]), add(S, [0.06, 0.07, 0.03]), add(S, [0.05, 0.02, 0.085])],
      [add(S, [-0.0, 0.075, -0.05]), add(S, [-0.01, 0.075, 0.03]), add(S, [0.03, -0.05, 0.1])],
      [add(E, [0.02, 0.06, -0.06]), add(lerp(S, E, 0.6), [0.0, 0.03, 0.08]), add(lerp(S, E, 0.5), [0.03, -0.14, 0.12])],
      [add(lerp(E, W, 0.35), [0.0, 0.06, 0.0]), add(E, [0.02, -0.08, 0.1]), add(E, [0.07, -0.28, 0.13])],
      [add(lerp(E, W, 0.35), [0.03, -0.02, 0.04]), add(E, [0.02, -0.24, 0.09]), add(E, [0.09, -0.45, 0.12])],
    ], { folds: 5, amp: 0.03, top: 0.7, seed: 6, hem: 0.03, fall: 0.2, drift: 1 });
    // hair: rolls round the head gathered in a knot behind
    const h = headOf(c);
    crisp(s, 0.0095, () => {
      for (let i = 0; i < 9; i++) for (const e of [-1, 1]) {
        const a = 0.1 + i * 0.27, q = (d: number, r: number, y: number) => h(Math.sin(a + d) * r * e, y - 0.02 * Math.cos(a) * 0 + 0.02 * Math.sin(i * 2.1), Math.cos(a + d) * r * 1.12 - 0.012);
        strand(s, [q(0, 0.066, 0.115), q(0.1, 0.092, 0.095), q(0.26, 0.106, 0.055), q(0.42, 0.098, 0.03), q(0.5, 0.086, 0.045)], [0.01, 0.0165, 0.0185, 0.014, 0.006], { k: 0.005, folds: { n: 3, amp: 0.0035, twist: 5 } });
        if (i % 2) s.ell(q(0.3, 0.108, 0.075), [0.017, 0.015, 0.017], { k: 0.004 });
      }
      for (let i = 0; i < 7; i++) { const a = i * 0.9; strand(s, [h(0, 0.08, -0.1), h(Math.sin(a) * 0.045, 0.085 + Math.cos(a) * 0.045, -0.135), h(Math.sin(a + 0.7) * 0.05, 0.085 + Math.cos(a + 0.7) * 0.05, -0.155), h(Math.sin(a + 1.8) * 0.018, 0.085 + Math.cos(a + 1.8) * 0.018, -0.165)], [0.012, 0.021, 0.02, 0.009], { k: 0.005 }); }
      strand(s, [h(-0.05, -0.04, -0.07), h(-0.055, -0.1, -0.06), h(-0.03, -0.16, -0.03), h(-0.045, -0.2, 0.0)], [0.013, 0.014, 0.011, 0.005], { k: 0.005 });
    });
    // cuffs and chain
    crisp(s, 0.009, () => {
      for (const [e, w] of [[j.elbowL, j.handL], [j.elbowR, j.handR]]) { const d = norm(sub(w, e)), q = lerp(e, w, 0.93); for (const o of [-0.016, 0.0, 0.016]) s.ring(add(q, mul(d, o)), 0.031, 0.0075, d, { k: 0.003 }); }
    });
  }));
  s.piece(() => {
    const link = (p: V3, a: number) => { const x: V3 = [Math.cos(a), 0, Math.sin(a)]; for (const q of [-1, 1]) s.tube([add(p, add(mul(x, q * 0.017), [0, -0.024, 0])), add(p, add(mul(x, q * 0.017), [0, 0.024, 0]))], 0.0075, { k: 0.002 }); for (const q of [-1, 1]) s.tube([add(p, add(mul(x, -0.017), [0, q * 0.024, 0])), add(p, add(mul(x, 0.017), [0, q * 0.024, 0]))], 0.0075, { k: 0.002 }); };
    for (let i = 0; i < 3; i++) link([-0.715, 1.64 + i * 0.04, 0.36 - i * 0.05], i * 1.57 + 0.3);
    for (let i = 0; i < 2; i++) link([-0.6, 1.44 - i * 0.045, 0.4], i * 1.57);
  }, 0.0085);
}

export function dragon(s: Sculpt) {
  // body: neck out of the head up and over, breast, coil behind, tail
  s.piece(() => {
    scaled(s, [[0.1, 1.56, 0.26], [0.17, 1.7, 0.25], [0.24, 1.76, 0.22], [0.31, 1.66, 0.2], [0.3, 1.5, 0.19], [0.36, 1.34, 0.17], [0.42, 1.26, 0.14]], [0.072, 0.085, 0.095, 0.105, 0.135, 0.12, 0.08], 0.034);
    scaled(s, [[0.36, 1.45, 0.13], [0.12, 1.72, 0.07], [0.19, 1.83, 0.1], [0.33, 1.8, 0.1], [0.46, 1.72, 0.09], [0.55, 1.78, 0.08], [0.5, 1.89, 0.08], [0.37, 1.92, 0.075], [0.27, 1.98, 0.07], [0.28, 2.07, 0.068], [0.3, 2.14, 0.064], [0.24, 2.185, 0.062], [0.175, 2.165, 0.058], [0.17, 2.13, 0.056]], [0.05, 0.075, 0.085, 0.09, 0.09, 0.085, 0.075, 0.062, 0.05, 0.042, 0.035, 0.028, 0.02, 0.01], 0.031);
  }, 0.0125);
  // head, turned to the left with the jaws open
  s.piece(() => {
    const f = norm([-0.9, -0.25, 0.42]), u = norm([-0.25, 0.95, 0.12]), x: V3 = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
    const O: V3 = [0.13, 1.57, 0.29], K = 1.3;
    const P = (a: number, b: number, d: number): V3 => add(O, mul(add(add(mul(x, a), mul(u, b)), mul(f, d)), K));
    const B: [V3, V3, V3] = [x, u, f];
    s.ell(P(0, 0.03, -0.01), [0.062, 0.058, 0.075], { k: 0.02, basis: B });
    // upper snout with a hooked tip, nostrils, wrinkles
    s.tube([P(0, 0.035, 0.03), P(0, 0.032, 0.09), P(0, 0.03, 0.14), P(0, 0.012, 0.165)], [0.055, 0.045, 0.042, 0.026], { k: 0.012 });
    for (const e of [-1, 1]) {
      s.ball(P(e * 0.025, 0.055, 0.142), 0.019, { k: 0.007 }); s.ball(P(e * 0.03, 0.054, 0.16), 0.008, { k: 0.004, cut: true });
      s.ell(P(e * 0.042, 0.068, 0.045), [0.024, 0.022, 0.028], { k: 0.007, basis: B }); s.ball(P(e * 0.055, 0.062, 0.052), 0.015, { k: 0.003 });
      s.tube([P(e * 0.03, 0.09, 0.075), P(e * 0.055, 0.094, 0.04), P(e * 0.06, 0.075, 0.0)], [0.009, 0.014, 0.01], { k: 0.005 });
      for (let i = 0; i < 3; i++) s.tube([P(e * 0.012, 0.078 - i * 0.004, 0.085 + i * 0.018), P(e * 0.042, 0.055, 0.09 + i * 0.018)], 0.0065, { k: 0.005 });
      // ears like leaves
      s.tube([P(e * 0.05, 0.05, -0.03), P(e * 0.095, 0.075, -0.06), P(e * 0.12, 0.08, -0.1)], [0.022, 0.032, 0.006], { k: 0.008, squash: [f, 0.45] });
      s.tube([P(e * 0.045, 0.0, -0.02), P(e * 0.088, -0.015, -0.045), P(e * 0.1, -0.03, -0.075)], [0.016, 0.022, 0.005], { k: 0.008, squash: [f, 0.45] });
      // upper fangs
      for (const [z, l] of [[0.14, 0.034], [0.11, 0.02], [0.085, 0.02]]) s.tube([P(e * 0.028, 0.004, z), P(e * 0.029, 0.004 - l, z + 0.004)], [0.0075, 0.003], { k: 0.002 });
    }
    // lower jaw hanging open, tongue
    s.tube([P(0, -0.01, 0.0), P(0, -0.075, 0.05), P(0, -0.1, 0.1), P(0, -0.095, 0.135)], [0.045, 0.036, 0.034, 0.022], { k: 0.012, squash: [u, 0.6] });
    for (const e of [-1, 1]) { s.tube([P(e * 0.03, -0.05, 0.05), P(e * 0.03, -0.076, 0.1), P(e * 0.018, -0.078, 0.14)], 0.009, { k: 0.004 }); s.tube([P(e * 0.022, -0.075, 0.13), P(e * 0.023, -0.045, 0.133)], [0.007, 0.003], { k: 0.002 }); }
    s.tube([P(0, -0.03, 0.03), P(0, -0.06, 0.08), P(0, -0.062, 0.12)], [0.02, 0.018, 0.01], { k: 0.005 });
    // pipe that spouts the water
    s.tube([P(0, -0.02, 0.06), [0.0, 1.5, 0.37], [0.045, 1.5, 0.34]].map((p) => p as V3), 0.012, { k: 0.002 });
  }, 0.0082);
  // bat wings: arm, fingers, skin hanging between them
  const wing = (root: V3, arm: V3[], tips: V3[], low: V3[], z: number) => s.piece(() => {
    const A = even(arm, 0.045);
    s.tube(A, A.map((_, i) => 0.024 - 0.012 * (i / A.length)), { k: 0.006 });
    const rows = [0, 0.3, 0.6, 0.85, 1].map((t) => spline(tips, 5).map((p, i, a): V3 => {
      const q = i / (a.length - 1), o = curveAt(low, q), b = lerp(o, p, 1 - t), sag = 0.022 * Math.abs(Math.sin(q * Math.PI * (tips.length - 1))) * Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.8);
      return [b[0], b[1], b[2] - sag + z * t];
    }));
    s.sheet(rows, 0.014, { k: 0.004 });
    for (let k = 0; k < tips.length; k++) { const q = k / (tips.length - 1), a = tips[k], b = curveAt(low, q); strand(s, [a, add(lerp(a, b, 0.5), [0, 0, 0.012]), add(b, [0, 0, 0.004])], [0.013, 0.01, 0.006], { k: 0.005 }); }
    void root;
  }, 0.0105);
  const curveAt = (a: V3[], q: number): V3 => { const u = q * (a.length - 1), k = Math.min(a.length - 2, Math.floor(u)); return lerp(a[k], a[k + 1], u - k); };
  wing([0.36, 1.56, 0.3], [[0.38, 1.45, 0.24], [0.33, 1.58, 0.3], [0.44, 1.7, 0.32], [0.6, 1.735, 0.32], [0.72, 1.71, 0.3], [0.8, 1.63, 0.26]], [[0.34, 1.58, 0.29], [0.44, 1.69, 0.31], [0.57, 1.73, 0.31], [0.69, 1.715, 0.3], [0.8, 1.62, 0.25]], [[0.42, 1.44, 0.24], [0.52, 1.42, 0.24], [0.63, 1.44, 0.23], [0.73, 1.38, 0.21], [0.8, 1.32, 0.17]], 0);
  wing([0.02, 1.68, 0.1], [[0.08, 1.64, 0.12], [0.02, 1.76, 0.12], [-0.08, 1.9, 0.1], [-0.2, 2.06, 0.08], [-0.3, 2.2, 0.06]], [[0.02, 1.7, 0.11], [-0.05, 1.85, 0.1], [-0.15, 2.0, 0.09], [-0.3, 2.2, 0.06]], [[-0.02, 1.6, 0.08], [-0.13, 1.66, 0.07], [-0.24, 1.8, 0.06], [-0.37, 2.1, 0.05]], 0);
  // paws with webs and claws
  const paw = (el: V3, w: V3, toes: V3[]) => s.piece(() => {
    s.tube([el, lerp(el, w, 0.5), w], [0.05, 0.036, 0.034], { k: 0.012, bump: { size: 0.026, amp: 0.004 } });
    for (const t of toes) { strand(s, [w, add(lerp(w, t, 0.55), [0, 0.018, 0.012]), t], [0.026, 0.02, 0.017], { k: 0.012 }); const d = norm(sub(t, w)); s.tube([t, add(t, add(mul(d, 0.022), [0, -0.012, 0.0])), add(t, add(mul(d, 0.03), [0, -0.04, 0.0]))], [0.012, 0.009, 0.003], { k: 0.004 }); }
    for (let i = 0; i + 1 < toes.length; i++) s.sheet([[w, add(lerp(toes[i], toes[i + 1], 0), [0, 0, -0.004])], [w, lerp(lerp(toes[i], toes[i + 1], 0.5), w, 0.25)], [w, add(toes[i + 1], [0, 0, -0.004])]], 0.013, { k: 0.006 });
  }, 0.0105);
  paw([0.31, 1.36, 0.27], [0.19, 1.31, 0.34], [[0.02, 1.29, 0.35], [0.05, 1.23, 0.4], [0.13, 1.2, 0.42]]);
  paw([0.44, 1.38, 0.24], [0.42, 1.31, 0.32], [[0.37, 1.24, 0.35], [0.42, 1.22, 0.36], [0.47, 1.23, 0.35]]);
}

/** Perseus on Pegasus, half sunk in the back wall */
export function perseus(s: Sculpt) {
  const Z = 0.066;
  const v = (x: number, y: number, z = 0): V3 => [x, y, Z + z];
  s.piece(() => {
    // trunk of the horse
    s.tube([v(-0.13, 2.55), v(-0.02, 2.5), v(0.12, 2.46), v(0.25, 2.43)], [0.083, 0.086, 0.075, 0.08], { k: 0.03 });
    s.ell(v(-0.15, 2.52, 0.0), [0.075, 0.09, 0.075], { k: 0.03 }); s.ell(v(0.27, 2.42, 0.01), [0.09, 0.085, 0.07], { k: 0.03 });
    s.tube([v(-0.13, 2.56), v(-0.09, 2.66, 0.02), v(-0.065, 2.74, 0.035)], [0.07, 0.055, 0.042], { k: 0.02 });
    // forelegs drawn up, hind legs stretched back
    const leg = (p: V3[], r: number[]) => { s.tube(p, r, { k: 0.012 }); const [a, b] = [p[p.length - 2], p[p.length - 1]], d = norm(sub(b, a)); s.ball(a, r[r.length - 2] * 1.25, { k: 0.006 }); s.tube([b, add(b, mul(d, 0.032))], [0.016, 0.024], { k: 0.003 }); };
    leg([v(-0.16, 2.5, 0.02), v(-0.265, 2.46, 0.04), v(-0.34, 2.44, 0.04), v(-0.385, 2.36, 0.03)], [0.05, 0.03, 0.017, 0.013]);
    leg([v(-0.1, 2.48, 0.05), v(-0.145, 2.45, 0.075), v(-0.19, 2.37, 0.07), v(-0.18, 2.29, 0.06)], [0.05, 0.034, 0.018, 0.013]);
    leg([v(0.27, 2.42, 0.03), v(0.3, 2.335, 0.045), v(0.4, 2.325, 0.03), v(0.52, 2.285, 0.02)], [0.075, 0.045, 0.021, 0.013]);
    leg([v(0.2, 2.38, 0.0), v(0.22, 2.29, 0.01), v(0.32, 2.26, 0.0), v(0.44, 2.215, -0.005)], [0.06, 0.036, 0.018, 0.011]);
  }, 0.0095);
  s.piece(() => {
    // head turned to the viewer
    const q = v(-0.085, 2.77, 0.045);
    s.tube([q, add(q, [-0.02, -0.055, 0.035]), add(q, [-0.035, -0.115, 0.045])], [0.036, 0.029, 0.019], { k: 0.008 });
    s.ball(add(q, [-0.036, -0.122, 0.05]), 0.018, { k: 0.006 });
    for (const e of [-1, 1]) { s.tube([add(q, [e * 0.022, 0.025, 0.0]), add(q, [e * 0.03, 0.062, 0.0])], [0.012, 0.004], { k: 0.004 }); s.ball(add(q, [-0.014 + e * 0.022, -0.018, 0.04]), 0.008, { k: 0.003 }); s.ball(add(q, [-0.036 + e * 0.01, -0.122, 0.067]), 0.004, { k: 0.002, cut: true }); s.tube([add(q, [e * 0.022, -0.0, 0.025]), add(q, [e * 0.014 - 0.025, -0.08, 0.045])], 0.005, { k: 0.003 }); }
    for (let i = 0; i < 9; i++) { const t = i / 8, p = lerp(add(q, [0.02, 0.035, 0]), v(-0.02, 2.6, 0.045), t); strand(s, [p, add(p, [0.02 + 0.02 * t, 0.012, 0.012]), add(p, [0.045 + 0.015 * Math.sin(i * 2), -0.02, 0.01])], [0.009, 0.012, 0.004], { k: 0.004 }); }
    strand(s, [add(q, [0, 0.03, 0.02]), add(q, [-0.015, 0.0, 0.045]), add(q, [-0.028, -0.03, 0.05])], [0.012, 0.012, 0.004], { k: 0.004 });
    // tail streaming behind
    for (let i = 0; i < 4; i++) strand(s, [v(0.35, 2.47, 0), v(0.42, 2.5 - i * 0.012, -0.006), v(0.5, 2.47 - i * 0.014, -0.012), v(0.6 + 0.02 * Math.sin(i * 3), 2.49 - i * 0.018, -0.014)], [0.02, 0.02, 0.014, 0.004], { k: 0.005 });
    // breast strap and rein
    strand(s, [v(-0.17, 2.6, 0.06), v(-0.1, 2.61, 0.08), v(-0.02, 2.6, 0.085)], 0.006, { k: 0.003 }); strand(s, [add(q, [-0.02, -0.1, 0.05]), v(-0.06, 2.63, 0.085), v(0.05, 2.63, 0.08)], 0.005, { k: 0.003 });
  }, 0.0072);
  s.piece(() => {
    pinions(s, [v(-0.17, 2.55, -0.01), v(-0.2, 2.66, -0.006), v(-0.3, 2.74, -0.012), v(-0.44, 2.83, -0.02)], [v(-0.2, 2.42, -0.012), v(-0.26, 2.53, -0.016), v(-0.38, 2.68, -0.018), v(-0.47, 2.79, -0.02)], 0.0085, { n: 9, w: 0.016 });
    pinions(s, [v(0.04, 2.5, 0.085), v(0.06, 2.6, 0.09), v(0.2, 2.64, 0.06), v(0.42, 2.63, 0.0)], [v(0.1, 2.4, 0.075), v(0.2, 2.44, 0.06), v(0.37, 2.54, 0.02), v(0.53, 2.6, -0.01)], 0.0085, { n: 10, w: 0.018 });
  }, 0.0085);
  // the rider: winged helmet, arm with the sword raised, cloak
  s.at({ pos: [0.05, 2.245, 0.09], ry: -38, scale: 0.3 }, () => figure(s, 0.0072, {
    dress: 'nude', muscle: 1.3, pelvis: [0, 1.2, 0], side: 6, lean: 6, twist: 6, hair: 'short', headScale: 1.1, head: { yaw: 10, pitch: 12 }, traits: { nose: 1.1 },
    handR: [-0.42, 2.12, 0.36], elbowR: [-0.3, 0.3, -0.6], holdR: [-0.55, 0.7, -0.05], handL: [0.1, 1.42, 0.4], elbowL: [1, -0.4, 0], fistL: true,
    footL: [0.3, 0.32, -0.12], kneeL: [0.5, 0.1, 1], footR: [-0.35, 0.4, 0.2], kneeR: [-0.3, 0, 1],
  }, (c) => {
    const g = c.j.gripR, d = norm([-0.7, 0.62, -0.1] as V3), h = headOf(c);
    s.tube([add(g, mul(d, -0.1)), add(g, mul(d, 0.12)), add(g, mul(d, 0.62)), add(g, mul(d, 0.8))], [0.03, 0.032, 0.03, 0.014], { k: 0.005 });
    s.tube([add(add(g, mul(d, 0.09)), [-0.07, -0.08, 0]), add(add(g, mul(d, 0.09)), [0.07, 0.08, 0])], 0.024, { k: 0.005 });
    s.ell(h(0, 0.05, -0.02), [0.112, 0.105, 0.125], { k: 0.008 });
    for (const e of [-1, 1]) for (let i = 0; i < 3; i++) strand(s, [h(e * 0.1, 0.06, -0.01), h(e * (0.19 + i * 0.01), 0.12 - i * 0.035, -0.05), h(e * (0.29 - i * 0.03), 0.2 - i * 0.07, -0.08)], [0.026, 0.03, 0.012], { k: 0.006 });
    hipCloth(c, 0.03, 1, { y: 1.28, hem: 0.95, low: 0.9, seed: 3, tail: 0, slim: true, folds: 9 });
  }));
}
void shawl; void TAU; void scaled;

export default works({
  id: 'andromedabrunnen', name: 'Andromeda-Brunnen', place: 'Altes Rathaus, Wipplingerstraße 8', artist: 'Georg Raphael Donner', year: '1741',
  about: 'Lead relief in the court of the Old Town Hall: Andromeda chained to the rock, behind her the sea dragon that spouts the water, above them Perseus on Pegasus.',
  x: 77.1, z: -663.31, y: 1.1, facing: 124.7, photo: 'altes-rathaus-andromeda', fixed: true,
  build: (s) => { pre(s); rocks(s); andromeda(s); dragon(s); perseus(s); },
});
