import { works } from '../lib/work.ts';
import { add, bearing, crisp, figure, headOf, lerp, mul, norm, sub, SIDES, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { arms, bows, drops, fold, gownL, hang, MAN, robe, type Fold, type P2 } from './alt-robe.ts';

/** Saint Rupert at the foot of the tower of the Ruprechtskirche, after photographs of 2008–2019. The right hand is lost. */
export function rupert(s: Sculpt) {
  const h = 1.9, k = h / 2.0, C = 0.0195 * k ** 0.7; s.tone = '#c3c0ad'; s.nearTris = 56000; s.farTris = 2600;
  s.at({ pos: [0, 0.075, 0] }, () => s.piece(() => s.slab([0, -0.045, 0], [0.86, 0.12, 0.62], 0.02, { k: 0.01, bump: { size: 0.2, amp: 0.006 } }), 0.03));
  s.at({ pos: [0, 0.02, 0], scale: k }, () => figure(s, C, {
    dress: 'nude', muscle: 0.3, headScale: 1.16, hair: 'short', beard: 'long', age: 0.5, head: { yaw: -12, pitch: 2 }, traits: { nose: 1.12, long: 1.08, hollow: 0.35, brow: 0.6 }, side: 2,
    footL: [0.13, 0.08, 0.1], footR: [-0.14, 0.08, 0.06], kneeL: [0.12, 0, 1], toes: 24,
    handR: [-0.35, 1.36, 0.2], elbowR: [-0.5, -1, -0.1], fistR: true, handL: [0.13, 1.06, 0.25], elbowL: [0.6, -1, -0.3], palmL: { palm: [-0.3, 0.75, -0.5], dir: [-0.95, 0.12, 0.25], curl: 0.45 },
  } as Pose, (c) => {
    const { j, F } = c, H = headOf(c);
    // the right hand is broken off at the wrist
    s.shape((x, y, z) => Math.hypot(x - j.handR[0], y - j.handR[1] - 0.07, z - j.handR[2] - 0.02) - 0.115, add(j.handR, [0, 0.07, 0.02]), 0.13, { k: 0.004, cut: true });
    arms(c, C, 1, { seed: 3, r: [0.088, 0.085, 0.075], drop: 0.03, amp: 0.014 }); arms(c, C, -1, { seed: 6, r: [0.088, 0.08, 0.068], to: 0.8, amp: 0.012, cuff: false });
    s.detail(() => s.tube([lerp(j.elbowR, j.handR, 0.6), lerp(j.elbowR, j.handR, 0.86)], [0.042, 0.038], { k: 0.01, bump: { size: 0.025, amp: 0.006 } }), C * 0.5);
    // cassock; surplice ending in lace scallops; stole with fringes and crosses
    const lace: P2[] = Array.from({ length: 72 }, (_, i) => [-180 + i * 5, 0.655 + 0.017 * (i % 2) + 0.01 * Math.sin(i * 0.5)]);
    robe(s, C, { cell: 0.55, prof: MAN.map(([y, a, b, x, z]) => [y, a * 0.93, b * 0.97, x, z]), bumps: [[-24, 0.42, 0.13, 0.3, 0.03], [20, 0.46, 0.13, 0.32, 0.045]], hem: [[-60, 0.03], [-20, 0.1], [0, 0.04], [24, 0.1], [60, 0.02], [180, 0.02]], layers: [{ folds: [...drops(-70, 70, 7, 0.7, 0.04, { h: 0.026, w: 0.036, seed: 4 }), fold([[34, 0.66], [22, 0.4], [6, 0.1]], 0.03, 0.03, [0.3, 0.8]), fold([[4, 0.66], [-4, 0.4], [-14, 0.1]], 0.03, 0.028, [0.3, 0.8]), ...drops(70, 290, 9, 1.0, 0.04, { h: 0.03, seed: 7 })] }] });
    const alb = robe(s, C, { cell: 0.5, prof: [...MAN.slice(0, 7).map(([y, a, b, x, z]) => [y + (y > 1.4 ? 0.004 : 0), a * 0.97, b * 1.03 + 0.006, x, z] as [number, number, number, number?, number?]), [0.62, 0.262, 0.215, 0, 0.022]], hem: lace, trim: { w: 0.105, size: 0.066, h: 0.014, kind: 'lace' }, layers: [{ folds: [...drops(-90, 90, 13, 1.32, 0.72, { h: 0.028, w: 0.026, seed: 5, out: 0.12 }), ...drops(95, 265, 8, 1.3, 0.7, { h: 0.03, seed: 8 })] }, ...SIDES.map((e) => ({ edge: ([[5, 1.6], [15, 1.6], [17, 1.25], [31, 0.74], [10, 0.715], [6, 1.25]] as P2[]).map(([d, y]): P2 => [d * e, y]), lift: 0.03, flare: 0.006, thru: 0.25, folds: [] as Fold[] }))] });
    crisp(s, 0.01, () => { for (const e of SIDES) { const p = alb(e * 20, 0.8, 0.004), z = norm([p[0] * 0.8, 0, p[2]] as V3), x: V3 = [z[2], 0, -z[0]], b = { k: 0.003, basis: [x, [0, 1, 0], z] as [V3, V3, V3] }; for (const [w, h2, y] of [[0.018, 0.07, 0], [0.058, 0.018, 0.008], [0.032, 0.008, 0.036], [0.032, 0.008, -0.034]]) s.slab([p[0], p[1] + y, p[2]], [w, h2, 0.022], 0.003, b); } });
    // cope: clasped at the breast, thrown back over both forearms, a running wave along its edges
    const edge: P2[] = [[2, 1.6], [3, 1.44], [5, 1.25], [10, 1.13], [24, 1.05], [44, 1.02], [38, 0.7], [35, 0.42], [46, 0.3], [66, 0.24], [90, 0.1], [180, 0.05], [262, 0.08], [282, 0.14], [288, 0.6], [292, 0.99], [306, 0.97], [330, 0.99], [345, 1.07], [354, 1.22], [357, 1.44], [358, 1.6]];
    robe(s, C, { cell: 0.5, prof: [[1.545, 0.085, 0.085, 0, -0.005], [1.505, 0.14, 0.108], [1.46, 0.225, 0.138], [1.36, 0.272, 0.168, 0, 0.004], [1.22, 0.29, 0.185, 0, 0.008], [1.05, 0.285, 0.19, 0, 0.01], [0.8, 0.27, 0.195, 0, 0.012], [0.4, 0.285, 0.215, 0, 0.01], [0.04, 0.31, 0.24, 0, 0.0]], turn: () => 0, bumps: [[-74, 1.2, 0.15, 0.2, 0.09], [80, 1.24, 0.2, 0.3, 0.12]], thick: 0.055, open: [[1.6, 0], [1.44, 1], [1.25, 3], [1.13, 7], [1.05, 17], [0.99, 38], [0.7, 34], [0.4, 31], [0.05, 60]], layers: [{ edge, lift: 0.01, flare: 0.004, trim: { w: 0.068, size: 0.1, h: 0.013, kind: 'wave' }, folds: [
      ...drops(52, 100, 4, 1.05, 0.2, { h: 0.045, w: 0.042, seed: 3 }), ...drops(105, 255, 8, 1.36, 0.08, { h: 0.055, w: 0.055, seed: 4 }), ...drops(262, 290, 3, 1.02, 0.12, { h: 0.04, w: 0.034, seed: 9 }), ...bows([14, 1.42], [86, 1.3], 4, { sag: 0.05, gap: 0.045, h: 0.022, w: 0.026, seed: 2, slipA: [4, -0.05], slipB: [0, -0.05] }), ...bows([274, 1.3], [346, 1.42], 4, { sag: 0.05, gap: 0.045, h: 0.022, w: 0.026, seed: 5, slipA: [0, -0.05], slipB: [-4, -0.05] })] }] });
    // left edge of the cope falling from the forearm, its corner turned
    s.detail(() => { const p = add(lerp(j.elbowL, j.handL, 0.72), [0.0, -0.05, 0.0]), G: V3[][] = [[add(p, [-0.05, 0.06, 0.02]), add(p, [0.02, 0.07, 0.03]), add(p, [0.09, 0.06, 0.0])], [add(p, [-0.045, -0.2, 0.03]), add(p, [0.02, -0.2, 0.045]), add(p, [0.1, -0.2, 0.0])], [add(p, [-0.04, -0.46, 0.03]), add(p, [0.02, -0.48, 0.04]), add(p, [0.12, -0.46, -0.01])], [add(p, [0.0, -0.62, 0.07]), add(p, [0.04, -0.66, 0.02]), add(p, [0.14, -0.62, 0.03])], [add(p, [0.04, -0.72, 0.03]), add(p, [0.08, -0.82, 0.075]), add(p, [0.17, -0.8, 0.0])]]; s.sheet(G, 0.03, { k: 0.01 }); 
      // the wave on it
      for (let i = 0; i < 40; i++) { const t = i / 39, y = 0.02 - t * 0.52, a = i * 0.82; s.ball(add(p, [0.022 + 0.022 * Math.sin(a), y, 0.05 + 0.012 * Math.sin(t * 3)]), 0.0125, { k: 0.008 }); if (i % 4 === 1) s.ball(add(p, [0.022 - 0.02 * Math.sin(a + 0.8), y, 0.052 + 0.012 * Math.sin(t * 3)]), 0.0115, { k: 0.004 }); }
      for (const x of [-0.026, 0.07]) s.tube([0, 0.33, 0.66, 1].map((t) => add(p, [x, 0.03 - t * 0.55, 0.052 - (x > 0 ? 0.012 : 0.004) + 0.012 * Math.sin(t * 3)])), 0.008, { k: 0.004 }); }, C * 0.45);
    // right edge of the cope hanging from the stump of the arm
    hang(s, C, add(j.handR, [0.0, -0.03, -0.03]), { len: 0.92, w: 0.13, w1: 0.2, n: 1.6, amp: 0.034, ry: -38, slant: 0.22, seed: 3 }); hang(s, C, add(j.handR, [0.03, -0.05, -0.1]), { len: 1.18, w: 0.14, w1: 0.2, n: 1.4, amp: 0.034, ry: -50, slant: 0.05, seed: 5 });
    // clasp and two tassels
    crisp(s, 0.011, () => { const b = F(0, 0.46, 0.03); s.slab(b, [0.11, 0.05, 0.03], 0.01, { k: 0.004 }); for (let i = -1; i < 2; i++) s.ball(add(b, [i * 0.035, 0, 0.016]), 0.016, { k: 0.004 }); for (const e of SIDES) { const a = add(b, [e * 0.022, -0.02, 0.01]), m: V3 = [e * 0.024, 1.18, a[2] + 0.028], q: V3 = [e * 0.028, 1.1, m[2] + 0.004]; s.tube([a, lerp(a, m, 0.5), m], 0.009, { k: 0.003 }); s.ball(q, 0.021, { k: 0.006 }); s.limb(q, add(q, [0, -0.06, 0.002]), 0.016, 0.026, { k: 0.006, folds: { n: 9, amp: 0.004 } }); } });
    // salt tub in the crook of the left arm
    s.detail(() => { const a = add(j.handL, [0.02, 0.03, 0.02]), u = norm([0.3, 1, -0.05] as V3), P = (t: number) => add(a, mul(u, t)); s.tube([P(-0.04), P(0.1), P(0.235)], [0.064, 0.082, 0.104], { k: 0.004, folds: { n: 14, amp: 0.002 } }); s.ring(P(0.03), 0.073, 0.009, u, { k: 0.003 }); s.ring(P(0.225), 0.098, 0.013, u, { k: 0.004 }); s.ell(P(0.232), [0.088, 0.03, 0.088], { k: 0.01, bump: { size: 0.03, amp: 0.005 } }); }, C * 0.45);
    // mitre with a cross and its lappets
    s.detail(() => { const o = H(0, 0.066, 0.0), x = sub(H(1, 0, 0), H(0, 0, 0)), y = sub(H(0, 1, 0), H(0, 0, 0)), z = sub(H(0, 0, 1), H(0, 0, 0)), d = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      s.shape((X, Y, Z) => { const v: V3 = [X - o[0], Y - o[1], Z - o[2]], a = d(v, x), b = d(v, y), q = d(v, z), top = 0.215 - 1.05 * Math.max(0, Math.abs(a) - 0.01) ** 1.05 - 6 * a * a, w = 0.025 + 0.092 * Math.sqrt(Math.max(0, 1 - (Math.max(0, b) / 0.235) ** 1.7)), wx = 0.1 + 0.024 * Math.sin(Math.min(1, b / 0.16) * 1.6), r = Math.hypot(a / wx, q / w) - 1; return Math.max(r * 0.05, (b - top) * 0.45, -b, -Math.max((Math.abs(q) - w * 0.24) * 0.8, 0.12 - b)); }, add(o, mul(y, 0.11)), 0.19, { k: 0.004 });
      s.ring(add(o, mul(y, 0.014)), 0.105, 0.013, y, { k: 0.004 }); s.ring(add(o, mul(y, 0.05)), 0.112, 0.006, y, { k: 0.004 }); const m = add(o, add(mul(y, 0.125), mul(z, 0.084))); s.slab(m, [0.016, 0.075, 0.03], 0.004, { k: 0.003, basis: [x, y, z] }); s.slab(add(m, mul(y, 0.008)), [0.055, 0.016, 0.03], 0.004, { k: 0.003, basis: [x, y, z] });
      for (const e of SIDES) s.tube([H(e * 0.04, 0.06, -0.105), H(e * 0.05, -0.06, -0.125), H(e * 0.06, -0.2, -0.135)], [0.022, 0.022, 0.028], { k: 0.004, squash: [z, 0.4] }); }, C * 0.45);
    // boots
    crisp(s, 0.012, () => { for (const f of [j.footL, j.footR]) { const e = f === j.footL ? 1 : -1, a = (e * 24 * Math.PI) / 180, q = (t: number, y: number): V3 => add(f, [Math.sin(a) * t, y, Math.cos(a) * t]); s.tube([q(-0.03, 0.02), q(0.05, -0.005), q(0.13, -0.03), q(0.19, -0.042)], [0.056, 0.056, 0.047, 0.032], { k: 0.012 }); } });
    void hang; void gownL;
  }));
}
export default works({ id: 'rupert-ruprechtskirche', name: 'Saint Rupert', place: 'Ruprechtskirche', artist: 'unknown', year: '18th century', photo: 'ruprecht', x: 321.78, z: -665.55, y: 0.42, facing: bearing(148), fixed: true, close: [1, 3],
  about: 'The first bishop of Salzburg, patron of the oldest church of Vienna and of the salt boatmen of the Danube. He holds a tub of salt; his right hand, which once held the crosier, is lost.', build: rupert });
