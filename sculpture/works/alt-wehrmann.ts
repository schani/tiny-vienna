import { works } from '../lib/work.ts';
import { add, bearing, crisp, cross, figure, frame, lerp, mul, norm, sub, SIDES, TAU, type Sculpt, type V3 } from './alt-lib.ts';
import { headFrame } from './ringhaus-tracht.ts';

/** Wehrmann in Eisen (Josef Müllner, 1915): limewood knight covered with iron nails, after photographs of 2005 and 2020. 500,000 nails cannot be meshes; the plates have a hammered skin, and rows of large heads mark the edges as in the photographs. */
export function wehrmann(s: Sculpt) {
  const IRON = '#392e28', WOOD = '#57483c'; s.tone = IRON; s.nearTris = 60000; s.farTris = 2200; const h = 2.72, k = h / 1.9, C = 0.0185 * k ** 0.6;
  // slab of bronze-coloured earth under the feet
  s.piece(() => { s.slab([0, 0.05, 0], [1.02, 0.1, 0.78], 0.02, { k: 0.01 }); s.ell([0.02, 0.1, 0.04], [0.44, 0.05, 0.3], { k: 0.03, bump: { size: 0.09, amp: 0.012 } }); }, 0.03);
  // skin of nail heads: irregular bumps, the same on every plate
  const peb = (x: number, y: number, z: number) => { const a = Math.sin(196 * x + 82 * y + 27 * z), b = Math.sin(-114 * x + 181 * y + 61 * z + 1.3), c = Math.sin(38 * x - 92 * y + 192 * z + 2.1), d = Math.sin(126 * x + 153 * y - 108 * z + 0.7); return 0.00055 * (a * b + b * c + c * d + d * a) * 1.1; };
  const EL = (c: V3, r: V3, k = 0.01) => s.shape((x, y, z) => { const u = (x - c[0]) / r[0], v = (y - c[1]) / r[1], w = (z - c[2]) / r[2], q = Math.hypot(u, v, w), g = Math.hypot(u / r[0], v / r[1], w / r[2]); return (q < 1e-6 ? -Math.min(...r) : (q * (q - 1)) / g) - peb(x, y, z); }, c, Math.max(...r) + 0.01, { k });
  const TB = (P: V3[], R: number[], k = 0.008) => { const c = P.reduce<V3>((a, v) => add(a, mul(v, 1 / P.length)), [0, 0, 0]), rad = Math.max(...P.map((v, i) => Math.hypot(...sub(v, c)) + R[i])) + 0.01; s.shape((x, y, z) => { let b = 1e9; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], e = sub(P[i + 1], a), v: V3 = [x - a[0], y - a[1], z - a[2]], h = Math.max(0, Math.min(1, (v[0] * e[0] + v[1] * e[1] + v[2] * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2))), hs = h * h * (3 - 2 * h); b = Math.min(b, Math.hypot(v[0] - e[0] * h, v[1] - e[1] * h, v[2] - e[2] * h) - R[i] - (R[i + 1] - R[i]) * hs); } return b * 0.95 - peb(x, y, z); }, c, rad, { k }); };
  s.at({ pos: [0, 0.12, 0], scale: k }, () => figure(s, C, {
    dress: 'nude', muscle: 0.2, girth: 0.96, hair: 'none', headScale: 0.92, side: 3, twist: 4, pelvis: [-0.01, 1.01, 0], head: { yaw: -8, pitch: 6 }, neck: 0.03,
    footR: [-0.125, 0.08, 0.07], kneeR: [-0.05, 0, 1], footL: [0.13, 0.08, -0.04], kneeL: [0.12, 0, 1], toes: 26,
    handR: [-0.25, 0.92, 0.17], elbowR: [-0.7, 0.05, -0.6], holdR: [-1, 0.13, -0.1], gripRadius: 0.026, handL: [0.25, 0.875, 0.2], elbowL: [0.7, 0.05, -0.6], holdL: [-1, 0.13, -0.1],
  }, (c) => {
    const { j, T } = c, H = headFrame(c, 1), B = 0.62;
    // breastplate: a deep barrel drawn in at the waist, its upper rim cut straight
    s.detail(() => { const prof: Array<[number, number, number, number]> = [[0.575, 0.085, 0.085, 0], [0.555, 0.12, 0.1, 0], [0.52, 0.16, 0.12, 0.004], [0.44, 0.196, 0.158, 0.014], [0.34, 0.205, 0.188, 0.022], [0.24, 0.194, 0.184, 0.022], [0.165, 0.158, 0.14, 0.012], [0.125, 0.146, 0.126, 0.008]];
      s.shape((x, y, z) => { const u = y - j.pelvis[1], X = x - j.pelvis[0], a = Math.max(0, Math.min(prof.length - 1.001, prof.findIndex((p) => p[0] < u) - 1)), i = Math.floor(a < 0 ? 0 : a), p = prof[i], q = prof[Math.min(prof.length - 1, i + 1)], f = Math.max(0, Math.min(1, (p[0] - u) / (p[0] - q[0] || 1))), g = f * f * (3 - 2 * f), m = (n: number) => p[n] + (q[n] - p[n]) * g, r = Math.hypot(X / m(1), (z - m(3)) / m(2)); return Math.max((r - 1) * Math.min(m(1), m(2)) * 0.85 - peb(x, y, z), u - 0.565, 0.125 - u); }, T(0, 0.35, 0.01), 0.42, { k: 0.008 });
      // belt of tassets: a wide band with an arch over the mail
      s.shape((x, y, z) => { const u = y - j.pelvis[1], X = x - j.pelvis[0], t = Math.max(0, Math.min(1, (0.13 - u) / 0.23)), a = 0.15 + 0.044 * Math.sqrt(t), b = 0.13 + 0.056 * Math.sqrt(t), r = Math.hypot(X / a, (z - 0.012) / b), shell = Math.max((r - 1) * 0.13, (0.84 - r) * 0.13); const arch = Math.max(Math.abs(X) - 0.075, u - 0.02) < 0 || Math.hypot(X, u - 0.005) < 0.075 ? 1 : 0; const cut = z > 0.05 ? Math.hypot(X, Math.max(0, u + 0.005)) - 0.074 : 1; void arch; return Math.max(shell - peb(x, y, z), u - 0.135, -0.105 - u, z > 0.02 ? -cut : -1); }, T(0, 0.02, 0.01), 0.3, { k: 0.006 }); }, C * B);
    // rolled edge of the arch, seam of the breast, row of large nails at the side
    crisp(s, 0.011, () => { const P = (a: number): V3 => { const X = 0.076 * Math.sin(a), u = Math.cos(a) > 0 ? -0.005 + 0.076 * Math.cos(a) : -0.005 + 0.1 * Math.cos(a), t = Math.max(0, Math.min(1, (0.13 - u) / 0.23)), A = 0.15 + 0.044 * Math.sqrt(t), D = 0.13 + 0.056 * Math.sqrt(t); return T(X, u, 0.012 + D * Math.sqrt(Math.max(0, 1 - (X / A) ** 2)) + 0.004); }; s.tube(Array.from({ length: 17 }, (_, i) => P(-2.4 + (i / 16) * 4.8)), 0.011, { k: 0.004 });
      s.tube([T(0.0, 0.53, 0.128), T(0, 0.44, 0.174), T(0, 0.34, 0.206), T(0, 0.24, 0.2), T(0, 0.165, 0.157)], 0.005, { k: 0.01 });
      for (let i = 0; i < 6; i++) s.ball(T(0.085, 0.27 - i * 0.026, 0.185 - i * i * 0.0012), 0.0085, { k: 0.002 });
      for (let i = 0; i < 3; i++) { s.slab(T(-0.028 + i * 0.03, 0.095, 0.156), [0.016, 0.05, 0.018], 0.004, { k: 0.003 }); s.ball(T(-0.028 + i * 0.03, 0.128, 0.15), 0.009, { k: 0.003 }); }
      // strap and buckle on his right breast
      s.tube([T(-0.13, 0.5, 0.11), T(-0.135, 0.43, 0.14), T(-0.13, 0.36, 0.165)], 0.017, { k: 0.005, squash: [[0, 0.2, 1], 0.5] }); s.slab(T(-0.132, 0.42, 0.158), [0.05, 0.036, 0.024], 0.005, { k: 0.004 }); });
    // mail in the arch: small scales
    s.detail(() => { s.ell(T(0, -0.04, 0.03), [0.12, 0.09, 0.115], { k: 0.01 }); for (let r = 0; r < 6; r++) for (let i = -4; i <= 4; i++) { const x = (i + (r % 2) * 0.5) * 0.02, y = 0.045 - r * 0.02; s.ball(T(x, y, 0.03 + 0.112 * Math.sqrt(Math.max(0.05, 1 - (x / 0.13) ** 2 - ((y + 0.04) / 0.11) ** 2))), 0.0115, { k: 0.003 }); } }, C * 0.5);
    // great helm: a cylinder widening upward with a low flat bowl and a sight slit under its rim
    s.detail(() => { const u = H.B[1], a = H(0, -0.135, 0.0), b = H(0, 0.085, 0.004); TB([a, lerp(a, b, 0.5), b], [0.088, 0.094, 0.108], 0.004); TB([H(0, -0.2, 0), H(0, -0.12, 0)], [0.115, 0.095], 0.012); s.shape((x, y, z) => { const v = sub([x, y, z], H(0, 0.112, -0.004)), q = v[0] * u[0] + v[1] * u[1] + v[2] * u[2], r = Math.hypot(v[0] - u[0] * q, v[1] - u[1] * q, v[2] - u[2] * q); return Math.max(q - 0.052 * Math.sqrt(Math.max(0, 1 - (r / 0.13) ** 2)) - 0.004, -q - 0.008, r - 0.122 - peb(x, y, z)) * 0.85; }, H(0, 0.125, 0), 0.18, { k: 0.004 });
      for (let i = 0; i < 9; i++) { const t = (i / 8 - 0.5) * 2.3; if (i < 8) { const t1 = ((i + 1) / 8 - 0.5) * 2.3; s.limb(H(Math.sin(t) * 0.109, 0.088, Math.cos(t) * 0.109), H(Math.sin(t1) * 0.109, 0.088, Math.cos(t1) * 0.109), 0.0135, 0.0135, { k: 0.002, cut: true }); } } }, C * 0.55);
    crisp(s, 0.011, () => { s.tube([H(0, 0.076, 0.109), H(0, -0.03, 0.099), H(0, -0.135, 0.09)], 0.007, { k: 0.006 }); s.ring(H(0, -0.13, 0), 0.091, 0.008, H.B[1], { k: 0.005 }); });
    for (const e of SIDES) { const S0 = e > 0 ? j.shoulderL : j.shoulderR, E = e > 0 ? j.elbowL : j.elbowR, W = e > 0 ? j.handL : j.handR, G = e > 0 ? j.gripL : j.gripR, d = norm(sub(E, S0)), w = norm(sub(W, E)), P = (t: number) => lerp(S0, E, t), Q = (t: number) => lerp(E, W, t);
      s.detail(() => {
        // pauldron: a large cupped plate reaching over the breast, upper arm with a flanged elbow, smooth vambrace
        EL(add(S0, [e * 0.012, -0.03, 0.004]), [0.09, 0.115, 0.1], 0.008); EL(add(S0, [-e * 0.045, -0.005, 0.055]), [0.075, 0.1, 0.07], 0.02); { const n = norm([-e, 0.1, 0.55] as V3), o = add(S0, [-e * 0.068, 0.012, 0.062]); s.ring(o, 0.082, 0.012, n, { k: 0.008 }); } s.ring(add(P(0.36), [e * 0.008, 0, 0]), 0.088, 0.011, d, { k: 0.005 });
        TB([P(0.35), P(0.7), P(0.9)], [0.072, 0.07, 0.074], 0.006); s.ring(P(0.74), 0.075, 0.012, d, { k: 0.005 }); EL(E, [0.082, 0.084, 0.084], 0.012); s.ring(P(0.93), 0.084, 0.013, d, { k: 0.006 }); EL(add(E, mul(norm([e, -0.1, 0.2] as V3), 0.055)), [0.05, 0.07, 0.07], 0.012);
        TB([Q(0.1), Q(0.5), Q(1.0)], [0.072, 0.075, 0.082], 0.01); s.ring(Q(0.17), 0.075, 0.01, w, { k: 0.005 });
        // mitten gauntlet closed round the sword
        EL(lerp(W, G, 0.75), [0.082, 0.07, 0.082], 0.012); for (let i = 0; i < 4; i++) { const z = norm([0.04, 0, 1] as V3); s.tube([add(G, [e * 0 + (i - 1.5) * 0.031, 0.044, 0.03]), add(G, [(i - 1.5) * 0.031, 0.018, 0.064]), add(G, [(i - 1.5) * 0.031, -0.03, 0.058])], [0.019, 0.02, 0.018], { k: 0.005, bump: { size: 0.017, amp: 0.002 } }); void z; } s.ring(Q(0.93), 0.082, 0.01, w, { k: 0.005 });
      }, C * B); }
    // legs: cuisse, knee cap with side wing, greave with a seam, pointed shoe of lames
    for (const e of SIDES) { const K = e > 0 ? j.kneeL : j.kneeR, F = e > 0 ? j.footL : j.footR, U = add(j.pelvis, [e * 0.095, -0.02, 0]), a = (e * 26 * Math.PI) / 180, f: V3 = [Math.sin(a), 0, Math.cos(a)], sd: V3 = [f[2] * e, 0, -f[0] * e], P = (t: number) => lerp(U, K, t), Q = (t: number, z = 0) => add(lerp(K, F, t), mul(f, z));
      s.detail(() => { TB([P(0.05), P(0.4), P(0.75), P(0.96)], [0.104, 0.098, 0.082, 0.072], 0.008); s.ring(P(0.8), 0.082, 0.01, norm(sub(K, U)), { k: 0.005 }); EL(add(K, mul(f, 0.018)), [0.07, 0.078, 0.074], 0.008); s.ell(add(K, mul(sd, 0.066)), [0.022, 0.05, 0.045], { k: 0.012 }); s.ring(add(K, [0, -0.06, 0]), 0.069, 0.008, norm(sub(F, K)), { k: 0.005 });
        TB([Q(0.12), Q(0.34, -0.014), Q(0.6, -0.008), Q(0.86), Q(0.98)], [0.067, 0.077, 0.063, 0.051, 0.057], 0.01);
        const sh = (t: number, y: number): V3 => add(add(F, mul(f, t)), [0, y, 0]); TB([sh(-0.045, -0.02), sh(0.03, -0.004), sh(0.1, -0.028), sh(0.17, -0.044), sh(0.225, -0.05)], [0.056, 0.058, 0.054, 0.044, 0.02], 0.012); for (let i = 0; i < 5; i++) s.ring(sh(0.045 + i * 0.028, -0.014 - i * 0.009), 0.056 - i * 0.003, 0.0075, norm(add(f, [0, -0.3, 0])), { k: 0.006 }); }, C * B);
      crisp(s, 0.01, () => { s.tube([add(Q(0.14), mul(f, 0.067)), add(Q(0.4), mul(f, 0.071)), add(Q(0.7), mul(f, 0.06)), add(Q(0.95), mul(f, 0.053))], 0.005, { k: 0.008 }); s.tube([add(P(0.2), mul(sd, 0.1)), add(P(0.5), mul(sd, 0.096)), add(P(0.9), mul(sd, 0.082))], 0.0055, { k: 0.008 }); }); }
    // the sword held level: a broad bare wooden blade between the hands, square pommel at his right
    s.detail(() => { const a = j.gripR, b = j.gripL, d = norm(sub(b, a)), z = norm(cross(d, [0, 1, 0])), y = cross(z, d), n: V3 = z[2] < 0 ? mul(z, -1) : z, P = (t: number): V3 => add(a, mul(d, t)), L = Math.hypot(...sub(b, a)); s.slab(P(L * 0.52), [L * 1.0, 0.082, 0.05], 0.006, { k: 0.004, basis: [d, y, n], m: WOOD }); s.tube([P(-0.1), P(0.06)], 0.026, { k: 0.004 }); s.slab(P(-0.135), [0.06, 0.085, 0.07], 0.014, { k: 0.006, basis: [d, y, n] }); s.slab(P(L + 0.02), [0.14, 0.074, 0.045], 0.006, { k: 0.004, basis: [d, y, n] });
      // tassel of mail that hangs over the blade
      for (let r = 0; r < 9; r++) for (let i = 0; i < 3; i++) s.ball(add(P(0.115 + (i - 1) * 0.017 + (r % 2) * 0.008), [0, 0.05 - r * 0.018, 0.034 + 0.004 * Math.sin(r)]), 0.0125, { k: 0.003 }); }, C * 0.5);
    void frame; void TAU;
  }));
}
export default works({ id: 'wehrmann-in-eisen', name: 'Iron Soldier (Wehrmann in Eisen)', place: 'Under the arcades of the Felderhaus', artist: 'Josef Müllner', year: '1915', photo: 'wehrmann-in-eisen', x: -976.0, z: -644.5, y: 1.46, facing: bearing(-11.1), fixed: true, close: [1.2, 4],
  about: 'A knight of limewood. In the First World War people gave money for widows and orphans and were allowed to drive an iron nail into him; about half a million nails became his skin.', build: wehrmann });
