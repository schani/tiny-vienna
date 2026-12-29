import type { Work } from '../lib/work.ts';
import { add, bare, cloth, crisp, cross, figure, frame, headOf, lerp, mask, mul, norm, spots, strand, sub, TAU, SIDES, type Sculpt, type V3 } from './mus-lib.ts';

/** Duke Heinrich II Jasomirgott on the fountain in the court of the Schottenstift, after 2bacb665 in reference/landmarks/schottenstift. */
const STONE = '#b3aea4', RED = '#93452f', TILE = '#a34a33', GOLD = 'gold', PALE = '#cbbfb2';
/** model of the abbey church with two capped towers, standing on the open hand; its front looks along +z */
function church(s: Sculpt) {
  s.detail(() => {
    const m = '#b8b3a0';
    s.slab([0, 0.012, -0.05], [0.17, 0.024, 0.27], 0.004, { m, k: 0.002 }); s.slab([0, 0.085, -0.09], [0.125, 0.13, 0.17], 0.003, { m, k: 0.002 });
    s.sheet([[[-0.076, 0.143, -0.18], [-0.076, 0.143, -0.01]], [[0, 0.215, -0.18], [0, 0.215, -0.01]], [[0.076, 0.143, -0.18], [0.076, 0.143, -0.01]]], 0.014, { m: TILE, k: 0.002 }); s.slab([0, 0.165, -0.095], [0.07, 0.07, 0.165], 0.01, { m, k: 0.002 });
    s.ell([0, 0.075, -0.178], [0.05, 0.075, 0.045], { m, k: 0.002 });
    for (const e of SIDES) {
      s.slab([e * 0.05, 0.12, 0.03], [0.074, 0.2, 0.074], 0.003, { m, k: 0.002 }); for (const y of [0.09, 0.152, 0.222]) s.slab([e * 0.05, y, 0.03], [0.088, 0.009, 0.088], 0.002, { m, k: 0.002 });
      s.tube([[e * 0.05, 0.232, 0.03], [e * 0.05, 0.256, 0.03], [e * 0.05, 0.275, 0.03], [e * 0.05, 0.302, 0.03]], [0.036, 0.042, 0.022, 0.006], { m: TILE, k: 0.004 });
      for (const y of [0.053, 0.12, 0.186]) { s.slab([e * 0.05, y, 0.068], [0.024, 0.036, 0.02], 0.003, { k: 0.002, cut: true }); s.slab([e * 0.088, y, 0.03], [0.02, 0.036, 0.024], 0.003, { k: 0.002, cut: true }); }
      for (let i = 0; i < 3; i++) s.slab([e * 0.064, 0.09, -0.05 - i * 0.05], [0.016, 0.06, 0.02], 0.003, { k: 0.002, cut: true });
    }
    s.slab([0, 0.11, 0.045], [0.04, 0.16, 0.02], 0.002, { m, k: 0.002 }); s.slab([0, 0.05, 0.055], [0.022, 0.055, 0.02], 0.004, { k: 0.002, cut: true });
  }, 0.0072, 0.8);
}
/** displayed eagle, thin limbs with air between the feathers; P gives the field, about 0.13 wide and 0.2 high */
function redEagle(s: Sculpt, P: (a: number, b: number) => V3) {
  const t = (p: [number, number][], r: number[]) => strand(s, p.map(([a, b]) => P(a, b)), r, { k: 0.002, m: RED });
  t([[0, 0.05], [0, 0.0], [0, -0.05]], [0.009, 0.016, 0.009]); t([[0, 0.045], [-0.004, 0.075], [-0.008, 0.092], [-0.026, 0.09]], [0.009, 0.008, 0.011, 0.003]);
  for (const e of SIDES) {
    t([[e * 0.01, 0.03], [e * 0.03, 0.055], [e * 0.045, 0.085], [e * 0.06, 0.09]], [0.009, 0.0085, 0.0075, 0.004]);
    for (let i = 0; i < 5; i++) { const q = i / 4; t([[e * (0.022 + q * 0.024), 0.04 + q * 0.035], [e * (0.034 + q * 0.028), 0.012 + q * 0.022], [e * (0.034 + q * 0.037), -0.022 + q * 0.026]], [0.0058, 0.0062, 0.003]); }
    t([[e * 0.008, -0.03], [e * 0.028, -0.05], [e * 0.034, -0.072]], [0.008, 0.0058, 0.0045]); for (const c of [-1, 0, 1]) t([[e * 0.034, -0.07], [e * (0.034 + c * 0.012), -0.09]], [0.0042, 0.003]);
    t([[0, -0.05], [e * 0.012, -0.085], [e * 0.018, -0.115]], [0.006, 0.006, 0.003]);
  }
  t([[0, -0.05], [0, -0.09], [0, -0.13]], [0.006, 0.0065, 0.003]);
}
/** gaping sea monster among waves under his feet */
function sea(s: Sculpt) {
  s.lathe([[0, 0], [0.31, 0], [0.335, 0.03], [0.33, 0.06], [0, 0.06]], STONE, 28);
  s.piece(() => {
    s.ell([0, 0.09, 0], [0.33, 0.1, 0.3], { k: 0.02 }); s.slab([0, 0.16, -0.03], [0.44, 0.07, 0.38], 0.03, { k: 0.03 });
    // waves curling over all round
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + 0.2, lo = i % 2, r = lo ? 0.325 : 0.285, p = (t: number, q: number, h: number): V3 => [Math.sin(a + t) * (r + q), h, Math.cos(a + t) * (r * 0.92 + q)]; const h = lo ? 0 : 0.055; strand(s, [p(-0.42, -0.02, 0.035 + h), p(-0.2, 0.0, 0.045 + h), p(0.0, 0.01, 0.075 + h), p(0.13, 0.02, 0.12 + h), p(0.1, 0.055, 0.145 + h), p(0.0, 0.065, 0.125 + h)], [0.012, 0.026, 0.03, 0.024, 0.015, 0.005], { k: 0.008, squash: [[Math.sin(a), 0, Math.cos(a)], 0.75] }); }
    // the fish: brow, thick lips round the open mouth, eyes, fins at the sides, tail turning up behind the shield
    const f: V3 = [0.1, 0.09, 0.27]; s.ell(add(f, [0, 0.03, -0.05]), [0.135, 0.105, 0.14], { k: 0.03 });
    strand(s, [add(f, [-0.115, -0.03, 0.045]), add(f, [-0.075, 0.035, 0.085]), add(f, [0, 0.055, 0.1]), add(f, [0.075, 0.035, 0.085]), add(f, [0.115, -0.03, 0.045])], [0.02, 0.028, 0.031, 0.028, 0.02], { k: 0.01 });
    strand(s, [add(f, [-0.115, -0.03, 0.045]), add(f, [-0.07, -0.055, 0.085]), add(f, [0, -0.06, 0.1]), add(f, [0.07, -0.055, 0.085]), add(f, [0.115, -0.03, 0.045])], [0.02, 0.025, 0.027, 0.025, 0.02], { k: 0.01 });
    s.ell(add(f, [0, -0.008, 0.085]), [0.08, 0.034, 0.07], { k: 0.008, cut: true }); s.ell(add(f, [0, -0.03, 0.05]), [0.045, 0.016, 0.05], { k: 0.008 });
    for (const e of SIDES) { s.ball(add(f, [e * 0.075, 0.095, 0.045]), 0.026, { k: 0.008 }); s.ball(add(f, [e * 0.079, 0.099, 0.067]), 0.011, { k: 0.003, cut: true }); strand(s, [add(f, [e * 0.11, 0.095, 0.03]), add(f, [e * 0.075, 0.13, 0.04]), add(f, [e * 0.035, 0.105, 0.065])], [0.01, 0.017, 0.009], { k: 0.008 }); s.ell(add(f, [e * 0.022, 0.082, 0.088]), [0.013, 0.01, 0.013], { k: 0.005 }); for (let i = 0; i < 4; i++) strand(s, [add(f, [e * 0.12, 0.03 - i * 0.02, -0.02]), add(f, [e * 0.175, 0.04 - i * 0.03, -0.02 - i * 0.01]), add(f, [e * 0.225, 0.035 - i * 0.038, -0.06])], [0.015, 0.019, 0.007], { k: 0.006 }); }
  }, 0.0125);
}
function duke(s: Sculpt) {
  s.tone = STONE; s.nearTris = 62000; s.farTris = 1800;
  sea(s);
  s.at({ pos: [-0.03, 0.17, -0.02], scale: 0.815 }, () => figure(s, 0.0125, {
    dress: 'nude', muscle: 0.3, girth: 1.12, headScale: 1.24, hair: 'long', beard: 'long', age: 0.62, locks: { vol: 0.9, wave: 0.03 }, traits: { nose: 1.2, hook: 0.3, brow: 1.6, hollow: 0.6 }, head: { yaw: -5, pitch: 2 }, side: -3, pelvis: [0.02, 0.96, 0], toes: 24,
    footL: [0.12, 0.07, 0.06], footR: [-0.2, 0.07, 0.1], kneeR: [-0.3, 0, 1], kneeL: [0.12, 0, 1], handR: [-0.33, 1.03, 0.2], elbowR: [-1, -0.2, -0.5], palmR: { palm: [0.05, 1, 0], dir: [-0.35, 0.1, 0.9], curl: 0.3, spread: 0.4 }, handL: [0.32, 0.88, 0.14], elbowL: [1, 0.1, -0.4], palmL: { palm: [-0.2, -0.9, 0.1], dir: [0.05, -0.75, 0.6], curl: 0.35, spread: 0.35 },
  }, (c) => {
    const { j, T } = c, H = headOf(c), P = j.pelvis;
    // goose-bellied breastplate with a keel running down to the peak, engraved border
    s.detail(() => {
      s.ell(T(0, 0.28, 0.03), [0.185, 0.235, 0.165], { k: 0.02 }); s.ell(T(-0.005, 0.15, 0.085), [0.186, 0.185, 0.172], { k: 0.05 }); s.ell(T(-0.01, 0.03, 0.14), [0.085, 0.075, 0.08], { k: 0.05 });
      for (const e of SIDES) strand(s, [T(-0.01, -0.035, 0.2), T(e * 0.08, 0.005, 0.185), T(e * 0.155, 0.075, 0.11), T(e * 0.186, 0.11, 0.0), T(e * 0.13, 0.12, -0.1)], [0.012, 0.0125, 0.012, 0.012, 0.012], { k: 0.005 });
      strand(s, [T(0, 0.46, 0.165), T(0, 0.3, 0.215), T(-0.005, 0.16, 0.258), T(-0.01, 0.04, 0.222)], [0.005, 0.008, 0.009, 0.005], { k: 0.022 });
      // laminated tassets: each plate overlaps the one below, a broad strap along the edge
      for (const e of SIDES) {
        const K = e > 0 ? j.kneeL : j.kneeR, hip = add(P, [e * 0.095, 0.05, 0.01]), n = norm(sub(K, hip)), q = (t: number) => add(hip, mul(n, t));
        
        const strap = [q(-0.01), q(0.05), q(0.13), q(0.22)]; strand(s, [add(strap[0], [e * 0.152, 0.02, 0.02]), add(strap[1], [e * 0.065, 0, 0.158]), add(strap[2], [-e * 0.045, 0, 0.158]), add(strap[3], [-e * 0.095, 0.02, 0.085])], [0.02, 0.023, 0.023, 0.016], { k: 0.005, squash: [[0, 0, 1], 0.55] });
        // cuisse with a slanting edge, knee cop, garter, smooth greave
        const A = e > 0 ? j.footL : j.footR, d = norm(sub(A, K)); s.limb(q(0.24), lerp(hip, K, 0.93), 0.098, 0.079, { k: 0.012 }); strand(s, [add(q(0.3), [e * 0.092, 0.03, 0.03]), add(q(0.33), [0, 0, 0.1]), add(q(0.36), [-e * 0.09, -0.02, 0.03])], 0.0115, { k: 0.008 });
        s.ell(add(K, [0, 0.0, 0.012]), [0.079, 0.07, 0.077], { k: 0.01 }); for (const [t, r] of [[-0.062, 0.076], [0.07, 0.07]]) s.ring(add(K, mul(d, t)), r, 0.0125, d, { k: 0.005 });
        s.limb(lerp(K, A, 0.18), lerp(K, A, 0.5), 0.066, 0.068, { k: 0.02 }); s.limb(lerp(K, A, 0.5), lerp(K, A, 1), 0.066, 0.05, { k: 0.025 }); s.ell(add(A, [e * 0.012, -0.03, 0.06]), [0.048, 0.036, 0.1], { k: 0.03 });
      }
      // sleeves with cuffs
      for (const e of SIDES) { const [S, E, A] = e > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR]; s.limb(S, E, 0.08, 0.075, { k: 0.02, folds: { n: 6, amp: 0.01, twist: 1.4 } }); s.limb(E, lerp(E, A, 0.72), 0.074, 0.052, { k: 0.02, folds: { n: 7, amp: 0.01, twist: 2 } }); const n = norm(sub(A, E)); for (const t of [0.7, 0.8]) s.ring(lerp(E, A, t), 0.047, 0.012, n, { k: 0.006 }); }
    }, 0.0105, 0.8);
    for (const e of SIDES) s.detail(() => {
      const K = e > 0 ? j.kneeL : j.kneeR, hip = add(P, [e * 0.095, 0.05, 0.01]), n = norm(sub(K, hip)), q = (t: number) => add(hip, mul(n, t));
      s.limb(q(-0.02), q(0.25), 0.152, 0.114, { k: 0.02 }); const x = norm(cross([0, 0, 1], n)), z = cross(n, x);
      for (let i = 0; i < 6; i++) { const t = 0.035 + i * 0.041, r = 0.15 - 0.135 * t; s.tube(Array.from({ length: 33 }, (_, k): V3 => { const a = (k / 32) * TAU; return add(q(t + 0.03 * Math.sin(a) * e), add(mul(x, Math.sin(a) * r), mul(z, -Math.cos(a) * r))); }), 0.0105, { k: 0.003, cut: true }); }
    }, 0.0075, 0.8);
    // cloak: closed at the throat, thrown back from the right arm, drawn over the left arm to the wrist, long behind
    const N = j.neck, A = j.shoulderR, B = j.shoulderL, R = j.elbowR, L = j.elbowL, W = lerp(L, j.handL, 0.78);
    s.detail(() => bare(c, [-1], () => {
      cloth(s, 0.0125, 1, [
        [T(-0.012, 0.47, 0.175), add(A, [0.02, 0.08, 0.03]), add(A, [0.05, 0.07, -0.09]), add(N, [0, 0.02, -0.13]), add(B, [-0.05, 0.07, -0.09]), add(B, [-0.02, 0.08, 0.03]), T(0.012, 0.47, 0.175)],
        [T(-0.075, 0.37, 0.2), add(A, [-0.055, -0.02, 0.075]), add(A, [-0.05, -0.05, -0.12]), add(N, [0, -0.2, -0.21]), add(B, [0.05, -0.05, -0.12]), add(B, [0.075, -0.01, 0.055]), T(0.055, 0.34, 0.22)],
        [T(-0.17, 0.22, 0.15), add(R, [-0.05, 0.1, 0.06]), add(R, [0.02, 0.04, -0.13]), [0, 1.06, -0.25], add(L, [0.0, 0.06, -0.12]), add(L, [0.085, 0.05, 0.03]), T(0.16, 0.18, 0.2)],
        [[-0.2, 1.0, -0.02], [-0.3, 0.92, -0.06], [-0.22, 0.86, -0.2], [0, 0.84, -0.26], [0.22, 0.86, -0.18], add(L, [0.11, -0.2, 0.03]), add(W, [0.02, 0.07, 0.06])],
        [[-0.19, 0.62, -0.05], [-0.31, 0.55, -0.1], [-0.22, 0.5, -0.22], [0, 0.5, -0.26], [0.22, 0.52, -0.2], [0.34, 0.6, -0.06], add(W, [0.06, -0.08, 0.02])],
        [[-0.12, 0.06, -0.06], [-0.26, 0.04, -0.12], [-0.2, 0.0, -0.22], [0, 0.0, -0.25], [0.2, 0.0, -0.21], [0.33, 0.04, -0.1], [0.24, 0.1, -0.03]],
      ], { folds: 9, amp: 0.045, top: 0.45, seed: 4, hem: 0.02, clear: 0.008, thick: 0.03 });
    }), 0.012, 0.8);
    // full beard in long waving strands, curls falling from under the hat
    s.detail(() => {
      s.ell(H(0, -0.13, 0.092), [0.082, 0.09, 0.05], { k: 0.02 }); s.ell(H(0, -0.2, 0.1), [0.058, 0.06, 0.038], { k: 0.02 });
      for (let i = -5; i <= 5; i++) { const u = i / 5, f = i * 1.9 + 0.7, w = (q: number) => 0.011 * Math.sin(f + q * 5), z = 0.156 - 0.062 * u * u; strand(s, [H(u * 0.075, -0.052 - 0.03 * (1 - u * u), 0.118 - 0.06 * u * u), H(u * 0.1 + w(0.3), -0.11, z), H(u * 0.098 + w(0.6), -0.16, z + 0.003), H(u * 0.07 + w(1), -0.215 + 0.035 * u * u, z - 0.004), H(u * 0.055 + w(1.4), -0.275 + 0.07 * u * u + 0.012 * (i % 2), z - 0.012)], [0.012, 0.0155, 0.015, 0.013, 0.005], { k: 0.006 }); }
      for (const e of SIDES) strand(s, [H(e * 0.006, -0.03, 0.137), H(e * 0.03, -0.036, 0.134), H(e * 0.054, -0.062, 0.118), H(e * 0.06, -0.09, 0.122)], [0.01, 0.0135, 0.0125, 0.005], { k: 0.005 });
      for (const e of SIDES) for (let i = 0; i < 5; i++) { const b = -0.02 - i * 0.026, w = (t: number) => 0.016 * Math.sin(t * 7 + i * 1.9); strand(s, [H(e * 0.095, 0.055, b), H(e * (0.108 + w(0)), 0.0, b), H(e * (0.105 + w(0.35)), -0.07, b - 0.005), H(e * (0.115 + w(0.7)), -0.14, b - 0.01), H(e * (0.115 + w(1)), -0.2, b)], [0.017, 0.021, 0.021, 0.019, 0.007], { k: 0.004 }); }
    }, 0.0095, 0.8);
    // ducal hat: narrow band, ermine rim cut in scallops with pearls, swelling cap with a strap over it, gilded orb and cross
    s.detail(() => {
      const U = H.u, y = 0.1, Q = (x: number, v: number, w: number) => H(x * 0.88, y + (v - y) * 0.86, -0.012 + (w + 0.012) * 0.88), ring = (h: number, r: number, t: number, m?: string) => s.ring(Q(0, h, -0.012), r * 0.9, t, U, { m, k: 0.004 });
      s.drum(Q(0, y - 0.01, -0.012), Q(0, y + 0.055, -0.012), 0.109, { k: 0.01 }); ring(y, 0.125, 0.011); ring(y + 0.018, 0.127, 0.006);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, p = (d: number, r: number, h: number) => Q(Math.sin(a + d) * r, h, Math.cos(a + d) * r - 0.012); strand(s, [p(-0.314, 0.15, y + 0.066), p(-0.16, 0.156, y + 0.088), p(0, 0.158, y + 0.095), p(0.16, 0.156, y + 0.088), p(0.314, 0.15, y + 0.066)], [0.012, 0.0135, 0.014, 0.0135, 0.012], { k: 0.005 }); s.ball(p(-0.314, 0.155, y + 0.064), 0.017, { k: 0.004 }); s.ball(p(-0.314, 0.172, y + 0.064), 0.007, { k: 0.002, cut: true }); }
      s.tube([Q(0, y + 0.04, -0.012), Q(0, y + 0.08, -0.012)], [0.084, 0.106], { k: 0.02 }); s.ell(Q(0, y + 0.165, -0.012), [0.138, 0.077, 0.137], { k: 0.02, basis: [H.x, H.u, H.f] }); s.drum(Q(0, y + 0.105, -0.012), Q(0, y + 0.18, -0.012), 0.132, { k: 0.03 });
      for (const o of [H.x, H.f]) for (const e of SIDES) strand(s, [0.08, 0.13, 0.19, 0.235, 0.257].map((h, i) => add(Q(0, y + h, -0.012), mul(o, e * [0.127, 0.14, 0.136, 0.094, 0.0][i]))), 0.014, { k: 0.006, squash: [U, 0.8] });
      s.tube([Q(0, y + 0.25, -0.012), Q(0, y + 0.27, -0.012), Q(0, y + 0.29, -0.012), Q(0, y + 0.315, -0.012)], [0.022, 0.014, 0.024, 0.01], { m: GOLD, k: 0.004 }); s.limb(Q(0, y + 0.31, -0.012), Q(0, y + 0.39, -0.012), 0.0095, 0.0095, { m: GOLD, k: 0.002 }); s.limb(Q(-0.03, y + 0.358, -0.012), Q(0.03, y + 0.358, -0.012), 0.0095, 0.0095, { m: GOLD, k: 0.002 });
    }, 0.0098, 0.8);
    const g = add(j.gripR, [0.0, 0.0, 0]); s.at({ pos: add(g, [-0.02, 0.012, 0.0]), ry: -14, scale: 1.12 }, () => church(s));
  }));
  // cartouche leaning at his left leg: frame of scrolls, a lion's mask above, a grotesque below, the red eagle on the pale field
  const Q: V3 = [0.29, 0.5, 0.12], [x, u, z] = frame([0.3, 0.04, 1], [0.03, 1, 0]), at = (a: number, b: number, d: number): V3 => add(Q, add(mul(x, a), add(mul(u, b), mul(z, d))));
  s.piece(() => {
    s.ell(at(0, 0, -0.03), [0.1, 0.17, 0.04], { k: 0.02, basis: [x, u, z] });
    for (const e of SIDES) {
      strand(s, [at(e * 0.03, 0.165, 0.02), at(e * 0.09, 0.15, 0.025), at(e * 0.113, 0.08, 0.02), at(e * 0.105, -0.02, 0.015), at(e * 0.125, -0.09, 0.02), at(e * 0.06, -0.17, 0.02), at(0, -0.2, 0.02)], [0.018, 0.024, 0.021, 0.018, 0.022, 0.018, 0.014], { k: 0.008 });
      strand(s, [at(e * 0.09, 0.15, 0.03), at(e * 0.135, 0.175, 0.02), at(e * 0.14, 0.13, 0.02), at(e * 0.112, 0.125, 0.03)], [0.016, 0.02, 0.016, 0.008], { k: 0.006 });
      for (let i = 0; i < 3; i++) strand(s, [at(e * 0.105, -0.03 - i * 0.03, 0.02), at(e * (0.15 - i * 0.008), -0.02 - i * 0.034, 0.01), at(e * (0.165 - i * 0.012), 0.02 - i * 0.03, 0.0)], [0.014, 0.018, 0.006], { k: 0.006 });
      strand(s, [at(0, -0.2, 0.02), at(e * 0.07, -0.215, 0.03), at(e * 0.1, -0.25, 0.02)], [0.02, 0.024, 0.009], { k: 0.008 });
    }
    s.slab(at(0, -0.3, -0.04), [0.17, 0.22, 0.07], 0.03, { k: 0.02, basis: [x, u, z] });
  }, 0.0115);
  s.piece(() => {
    // field, pointed below
    s.sheet([0.13, 0.05, -0.04, -0.11, -0.165].map((v, i) => [-1, -0.5, 0, 0.5, 1].map((q) => at(q * [0.082, 0.084, 0.076, 0.05, 0.006][i], v, 0.024 + 0.008 * (1 - q * q)))), 0.013, { m: PALE, k: 0.002 });
    redEagle(s, (a, b) => at(a, b + 0.01, 0.036));
  }, 0.0056);
  s.piece(() => { mask(s, at(0, 0.185, 0.035), 0.05, [x, u, z]); for (let i = 0; i < 9; i++) { const a = -2.2 + i * 0.55; strand(s, [at(Math.sin(a) * 0.035, 0.19 + Math.cos(a) * 0.035, 0.03), at(Math.sin(a + 0.3) * 0.065, 0.19 + Math.cos(a + 0.3) * 0.055, 0.025), at(Math.sin(a + 0.1) * 0.088, 0.19 + Math.cos(a + 0.1) * 0.07, 0.01)], [0.012, 0.014, 0.005], { k: 0.004 }); } mask(s, at(0.0, -0.3, 0.015), 0.085, [x, u, z], { sad: true }); }, 0.0088);
}
void crisp; void cloth;
export default [{
  id: 'mus-schottenhof-heinrich', name: 'Duke Heinrich II Jasomirgott', place: 'Schottenhof, fountain in the great court', artist: 'not established', year: '', about: 'The founder of the abbey with the model of its church on his hand, his shield beside him, standing on a gaping sea monster.',
  photo: 'schottenhof-brunnen', close: [1.0, 2.4], ...spots([[-422.67, -731.6, 2.63, 0]]), build: duke,
}] as Work[];
