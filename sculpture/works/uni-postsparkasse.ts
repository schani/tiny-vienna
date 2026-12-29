import { works } from '../lib/work.ts';
import { PLACES } from './uni-places.ts';
import { SIDES, TAU, add, bearing, cloth, crisp, figure, lerp, mul, norm, place, spline, type Fig, type Side, type Sculpt, type V3 } from './uni-lib.ts';

/** The two winged women by Othmar Schimkowitz on the attic of the Postsparkasse, cast aluminium. e = 1: southern one, wing at the viewer's right; -1 its mirror image. */
const ALU = '#767b79', C = 0.03, K = 2.06;

function angel(s: Sculpt, e: Side) {
  s.tone = ALU; s.nearTris = 90000; s.farTris = 4200;
  const m = (p: V3): V3 => [p[0] * e, p[1], p[2]];
  const [far, near] = e > 0 ? ['R', 'L'] : ['L', 'R'];
  s.stack([{ w: 1.05, d: 0.72, h: 0.06 }], 0);
  place(s, 0, 0.03, 0, 0, K, () => figure(s, C, {
    female: true, dress: 'nude', muscle: 0.2, hair: 'none', headScale: 1.02, girth: 1.0, traits: { nose: 1.08, long: 1.08, lips: 1.05, chin: 1.08, brow: 0.5 }, head: { yaw: -e * 9, pitch: 2 }, neck: 0.015,
    footL: [0.06, 0.07, 0.05], footR: [-0.06, 0.07, 0.05], toes: 5,
    [`hand${far}`]: m([-0.7, 1.4, 0.1]), [`elbow${far}`]: m([-0.1, -1, -0.1]), [`hold${far}`]: m([-0.25, 0.9, 0.35]), [`hand${near}`]: m([0.33, 1.74, 0.16]), [`elbow${near}`]: m([1, 0.1, -0.1]), [`hold${near}`]: m([0.35, 0.9, 0.2]), gripRadius: 0.024,
  }, (c) => {
    const { j, T, F } = c;
    // robe: a fluted column down to the feet
    const ring = (y: number, rx: number, rz: number): V3[] => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return [Math.sin(a) * rx, y, Math.cos(a) * rz + 0.02]; });
    s.tube([[0, 1.2, 0.01], [0, 0.6, 0.015], [0, 0.06, 0.02]], [0.13, 0.135, 0.14], { k: 0.02 });
    cloth(s, C, 1, [ring(1.32, 0.175, 0.12), ring(1.0, 0.185, 0.145), ring(0.6, 0.18, 0.15), ring(0.25, 0.18, 0.152), ring(0.035, 0.195, 0.165)], { closed: true, folds: 27, amp: 0.02, top: 0.8, seed: 3, hem: 0.012, thick: 0.024, drift: 0 });
    crisp(s, 0.012, () => { for (let i = 0; i < 24; i++) { const a = -1.75 + (i * 3.5) / 23, w = 0.006 * Math.sin(i * 2.7); s.tube([[Math.sin(a) * 0.186, 1.2, Math.cos(a) * 0.135 + 0.022], [Math.sin(a + w) * 0.187, 0.7, Math.cos(a + w) * 0.158 + 0.022], [Math.sin(a) * 0.185, 0.3, Math.cos(a) * 0.158 + 0.022], [Math.sin(a - w) * 0.2, 0.04, Math.cos(a) * 0.172 + 0.022]], [0.007, 0.011, 0.011, 0.013], { k: 0.006 }); } });
    // cape: long panels under both arms with a curled hem
    for (const q of SIDES) {
      const [S, E] = q > 0 ? [j.shoulderL, j.elbowL] : [j.shoulderR, j.elbowR], o = q === -e, X = (p: V3, x: number, y: number, z: number): V3 => [p[0] + q * x, p[1] + y, p[2] + z];
      const M = lerp(S, E, o ? 0.95 : 0.75), y1 = o ? 0.86 : 0.93;
      for (const z of [0.05, -0.07]) cloth(s, C, 1, [
        [X(S, -0.075, 0.055, z), X(S, 0.0, 0.055, z), add(lerp(S, M, 0.5), [0, 0.05, z]), add(M, [0, 0.045, z * 0.8])],
        [[q * 0.12, 1.24, z * 1.7 + 0.02], [q * 0.21, 1.22, z * 1.5 + 0.02], [q * 0.3, 1.22, z * 1.2], [M[0] - q * (o ? 0.02 : -0.03), 1.24, z * 0.6]],
        [[q * 0.135, 1.04, z * 1.9 + 0.02], [q * 0.22, 1.03, z * 1.7 + 0.02], [q * 0.31, 1.03, z * 1.3], [M[0] - q * (o ? 0.05 : -0.02), 1.05, z * 0.6]],
        [[q * 0.14, y1 - 0.03, z * 2 + 0.02], [q * 0.225, y1 - 0.05, z * 1.8 + 0.02], [q * 0.315, y1 - 0.02, z * 1.4], [M[0] - q * (o ? 0.06 : -0.01), y1 + 0.02, z * 0.7]],
      ], { folds: 9, amp: 0.02, top: 0.55, seed: 5 + q + z * 10, hem: 0.022, thick: 0.026, drift: 0.1 });
      s.limb(lerp(S, E, 0.0), lerp(S, E, o ? 0.95 : 0.75), 0.064, 0.068, { k: 0.02, folds: { n: 9, amp: 0.006 } });
    }
    // short front of the cape, gathered into a knotted hem under the breast
    cloth(s, C, 1, [
      [add(j.shoulderR, [0.03, 0.05, 0.05]), F(-0.07, 0.48, 0.02), F(0, 0.46, 0.02), F(0.07, 0.48, 0.02), add(j.shoulderL, [-0.03, 0.05, 0.05])],
      [F(-0.145, 0.32, 0.03), F(-0.07, 0.32, 0.035), F(0, 0.33, 0.035), F(0.07, 0.32, 0.035), F(0.145, 0.32, 0.03)],
      [F(-0.15, 0.17, 0.035), F(-0.08, 0.2, 0.045), F(0, 0.235, 0.045), F(0.08, 0.2, 0.045), F(0.15, 0.17, 0.035)],
    ], { folds: 11, amp: 0.018, top: 0.5, seed: 4, hem: 0.03, thick: 0.026 });
    crisp(s, 0.016, () => {
      const h = spline([F(-0.15, 0.15, 0.05), F(-0.1, 0.19, 0.062), F(-0.05, 0.235, 0.066), F(0, 0.245, 0.068), F(0.05, 0.215, 0.066), F(0.1, 0.185, 0.062), F(0.15, 0.16, 0.05)], 5);
      s.tube(h, h.map((_, i) => 0.0135 + 0.007 * Math.abs(Math.sin(i * 0.85))), { k: 0.005 });
      const t = spline([F(-0.1 * e, 0.2, 0.066), F(-0.115 * e, 0.12, 0.06), F(-0.12 * e, 0.05, 0.062)], 5); s.tube(t, t.map((_, i) => 0.014 + 0.006 * Math.sin(i * 1.5)), { k: 0.005 });
      s.tube([F(-0.085, 0.5, 0.012), F(-0.035, 0.45, 0.022), F(0, 0.44, 0.024), F(0.035, 0.45, 0.022), F(0.085, 0.5, 0.012)], 0.013, { k: 0.005 }); s.ell(F(0, 0.435, 0.035), [0.026, 0.02, 0.014], { k: 0.005 });
    });
    head(c, e);
    for (const [g, d, r] of [[far === 'R' ? j.gripR : j.gripL, m([-0.25, 0.9, 0.35]), 0.118], [near === 'L' ? j.gripL : j.gripR, m([0.35, 0.9, 0.2]), 0.118]] as Array<[V3, V3, number]>) garland(s, g, norm(d), r, e);
  }));
  wing(s, e);
}
/** ring of leaves with small rosettes, held at its lowest point g and rising along d */
function garland(s: Sculpt, g: V3, d: V3, r: number, e: Side) {
  const c = add(g, mul(d, r)), side = norm([d[1], -d[0], 0.15 * e] as V3), n = norm([side[1] * d[2] - side[2] * d[1], side[2] * d[0] - side[0] * d[2], side[0] * d[1] - side[1] * d[0]]);
  const at = (a: number, q = r): V3 => add(c, add(mul(side, Math.cos(a) * q), mul(d, Math.sin(a) * q)));
  crisp(s, 0.012, () => {
    s.ring(c, r, 0.0235, n, { k: 0.003 });
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; for (const [q, u] of [[0.02, 0.012], [-0.02, 0.012]] as Array<[number, number]>) for (const z of SIDES) s.ell(add(at(a + (q > 0 ? 0 : 0.12), r + q * 0.7), mul(n, z * u)), [0.012, 0.012, 0.012], { k: 0.004 }); }
    for (let i = 0; i < 13; i++) for (const z of SIDES) s.ball(add(at((i / 13) * TAU + 0.1), mul(n, z * 0.024)), 0.0085, { k: 0.002 });
  });
}
/** rows of snail curls round the brow, a fillet, two long plaits */
function head(c: Fig, e: Side) {
  const { s, j, F } = c, u = j.headUp, f = j.look, x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]);
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a), mul(u, b)), mul(f, d)));
  s.detail(() => {
    s.ell(H(0, 0.055, -0.02), [0.09, 0.088, 0.104], { k: 0.01 }); s.ell(H(0, -0.03, -0.075), [0.076, 0.08, 0.05], { k: 0.02 });
    for (let row = 0; row < 3; row++) { const n = 15 - row; for (let i = 0; i < n; i++) { const a = -1.75 + (i * 3.5) / (n - 1), y = 0.066 + row * 0.027 - 0.034 * Math.abs(a / 1.75) ** 1.5, r = 0.094 - row * 0.012, p = H(Math.sin(a) * r, y, Math.cos(a) * (r + 0.008) - 0.006); s.ball(p, 0.0155, { k: 0.003 }); s.ball(add(p, mul(norm([p[0] - j.head[0], (p[1] - j.head[1]) * 0.2, p[2] - j.head[2]]), 0.0125)), 0.006, { k: 0.001, cut: true }); } }
    for (const [y, r, t] of [[0.14, 0.071, 0.0125], [0.158, 0.05, 0.01]]) s.tube(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU; return H(Math.sin(a) * r, y, Math.cos(a) * r - 0.012); }), t, { k: 0.004 });
    // plaits falling before the ears onto the cape
    for (const q of SIDES) {
      const p = spline([H(q * 0.088, 0.0, 0.02), H(q * 0.094, -0.07, 0.035), add(j.neck, [q * 0.082, 0.0, 0.075]), F(q * 0.075, 0.42, 0.045), F(q * 0.07, 0.35, 0.055)], 7), n = p.length - 1;
      for (let i = 0; i < n; i++) for (const z of SIDES) s.ell(add(p[i], [z * 0.0085, 0, i % 2 ? 0.004 : -0.002]), [0.014, 0.0115, 0.0125], { k: 0.002 });
      s.tube([p[n], add(p[n], [0, -0.03, 0.002])], [0.012, 0.005], { k: 0.003 });
    }
  }, 0.0125, 0.85); void e;
}
/** the one visible wing: flat relief on a wall slab with a curved top, three layers of quills, joints between the cast plates */
function wing(s: Sculpt, e: Side) {
  const Z = -0.44, top: Array<[number, number]> = [[0.1, 3.02], [0.4, 3.2], [0.75, 3.27], [1.1, 3.22], [1.5, 3.04], [1.85, 2.78], [2.12, 2.46], [2.24, 2.1], [2.32, 1.7]];
  const rim: Array<[number, number]> = [[0.1, 1.0], ...top, [2.38, 1.0]], o = rim.map(([u, v]): [number, number] => [e * u, -v]);
  s.at({ pos: [0, 0, Z - 0.12], rx: 90 }, () => s.frustum(e > 0 ? o : [...o].reverse(), e > 0 ? o : [...o].reverse(), 0, 0.12, '#c3bcac'));
  const P: [number, number] = [0.12, 2.18], deg = Math.PI / 180;
  const clip = (a: number): number => { let best = 9; const [dx, dy] = [Math.cos(a), Math.sin(a)]; const L = top; for (let i = 0; i + 1 < L.length; i++) { const [ax, ay] = [L[i][0] - P[0], L[i][1] - P[1]], [bx, by] = [L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]], det = dx * by - dy * bx; if (Math.abs(det) < 1e-6) continue; const r = (ax * by - ay * bx) / det, t = (ax * dy - ay * dx) / det; if (r > 0 && t >= -0.01 && t <= 1.01) best = Math.min(best, r); } return best; };
  const at = (a: number, r: number, z: number): V3 => [e * (P[0] + Math.cos(a) * r), P[1] + Math.sin(a) * r, Z + z];
  s.piece(() => {
    const n = 34;
    for (let i = 0; i < n; i++) {
      const g = -97 + (i * 160) / (n - 1), a = g * deg, coin = g > -52 && g < 6;
      const reach = g < -52 ? 1.12 + 0.12 * Math.sin((g + 97) * 0.07) : Math.min(clip(a) - 0.05, g < 6 ? 1.18 + (g + 52) * 0.0165 : 9), bow = (g < -40 ? 0.05 : 0.02);
      const w = 0.03 + 0.012 * (reach - 1), p = (t: number): V3 => at(a + bow * Math.sin(t * 3), 0.3 + (reach - 0.3) * t, 0.012 + 0.012 * (i % 2));
      s.tube([p(0), p(0.3), p(0.65), p(1)], [w * 0.7, w, w * 1.05, w * 0.95], { k: 0.006, squash: [[0, 0, 1], 0.6] });
      s.tube([add(p(0.15), [0, 0, 0.022]), add(p(0.95), [0, 0, 0.022])], 0.009, { k: 0.003 });
      if (coin) { const q = at(a, reach, 0.012); s.drum(q, add(q, [0, 0, 0.045]), 0.055, { k: 0.005 }); s.ring(add(q, [0, 0, 0.045]), 0.045, 0.01, [0, 0, 1], { k: 0.003 }); s.ball(add(q, [0, 0, 0.045]), 0.014, { k: 0.003 }); }
    }
    // second layer: shorter quills over the lower ones
    for (let i = 0; i < 20; i++) { const g = -80 + i * 5.2, a = g * deg, r = 0.82 + 0.01 * i, q = (t: number): V3 => at(a, 0.25 + (r - 0.25) * t, 0.042 + 0.008 * (i % 2)); s.tube([q(0), q(0.5), q(1)], [0.02, 0.031, 0.027], { k: 0.005, squash: [[0, 0, 1], 0.6] }); }
    // coverts like scales in rows, above
    for (let row = 5; row >= 0; row--) { const r = 0.42 + row * 0.15, k = 7 + row * 2; for (let i = 0; i < k; i++) { const a = (18 + (i * 68) / (k - 1)) * deg; if (clip(a) < r + 0.09) continue; const p = at(a, r, 0.05 + 0.007 * (5 - row)); s.ell(p, [0.066 + row * 0.004, 0.05, 0.02], { k: 0.004, basis: [[Math.cos(a) * e, Math.sin(a), 0], [-Math.sin(a), Math.cos(a) * e, 0], [0, 0, 1]] }); } }
    // small fan at the shoulder
    for (let i = 0; i < 12; i++) { const a = (-34 + i * 6.4) * deg, q = (t: number): V3 => at(a, 0.12 + 0.42 * t, 0.082); s.tube([q(0), q(0.6), q(1)], [0.016, 0.024, 0.014], { k: 0.004, squash: [[0, 0, 1], 0.7] }); }
    // rim and joints
    s.tube(spline(top.map(([u, v]): V3 => [e * u, v, Z + 0.01]), 4), 0.03, { k: 0.006 });
    for (const [a, b] of [[[0.8, 0.9], [0.86, 3.4]], [[1.5, 1.2], [1.54, 3.2]], [[0.1, 2.08], [2.4, 2.26]]]) s.slab([(e * (a[0] + b[0])) / 2, (a[1] + b[1]) / 2, Z + 0.09], [0.014, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.14], 0.002, { k: 0.002, rz: (-e * Math.atan2(b[0] - a[0], b[1] - a[1])) / deg, cut: true });
    for (const [u, v] of [[0.45, 2.95], [0.95, 3.05], [1.35, 2.85], [1.7, 2.45], [1.2, 1.9], [0.6, 1.55], [1.75, 2.0], [0.4, 2.6]]) s.ball([e * u, v, Z + 0.09], 0.024, { k: 0.004 });
  }, 0.027);
}

const g = { place: 'Postsparkasse, attic', artist: 'Othmar Schimkowitz', year: '1906', fixed: true, series: 'Postsparkasse' };
const spot = (id: string) => { const [x, z, y, yaw] = PLACES[id]; return { x, z, y, facing: bearing(yaw) }; };
export default works(
  { ...g, ...spot('attic-south'), id: 'uni-psk-engel-sued', photo: 'uni-psk-engel-sued', name: 'Winged figure with wreaths', about: 'Guardian of cast aluminium, a wreath in each raised hand; her wing is spread as a relief on the wall beside her.', build: (s) => angel(s, 1) },
  { ...g, ...spot('attic-north'), id: 'uni-psk-engel-nord', photo: 'uni-psk-engel-sued', name: 'Winged figure with wreaths', about: 'Mirror image of the southern guardian on the attic of Otto Wagner’s savings bank.', build: (s) => angel(s, -1) },
);
