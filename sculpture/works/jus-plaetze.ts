import type { HumanOpt } from '../lib/figure.ts';
import { drape } from '../lib/drape.ts';
import type { Work } from '../lib/work.ts';
import { TONES } from '../lib/materials.ts';
import { SIDES as BOTH, arc, buttons, coat, cord, crease, man, mass, moustacheOf, on, patch, revers, saw, say, shoe, sleeve, stud, trousers, tress, vest, type Ctx, type Mass } from './jus-tailor.ts';
import { rock } from './park-lib.ts';
import { beard } from './park-stadtpark-b.ts';
import { add, bearing, cloth, crisp, figure, headOf, lerp, mul, norm, spline, strand, sub, SIDES, TAU, type Fig, type Pose, type Sculpt, type V3 } from './jus-lib.ts';

/** Monuments of the small parks beside the Palace of Justice and the stock exchange: Anzengruber, Gabelsberger, Gmeiner. */
TONES.jusGruen ??= { base: '#5f7b76', cav: '#23292a', top: '#86bcb2' };
TONES.jusBraun ??= { base: '#5d6257', cav: '#262823', top: '#8a9a8a' };
TONES.jusDunkel ??= { base: '#6b655a', cav: '#2c2925', top: '#8b8778' };
const TUFF = 'conglomerate', K = 1.22;
/** eye-level portraits: heads and what is on them in cells of half the usual size */
const fineHeads = (s: Sculpt, f: number, fn: () => void) => { const detail = s.detail; s.detail = function <T>(this: Sculpt, g: () => T, cell: number, ao?: number): T { return detail.call(this, g, cell < 0.0145 ? cell * f : cell, ao) as T; } as typeof s.detail; try { fn(); } finally { s.detail = detail; } };

/** the poet on his rock */
function poet(s: Sculpt) {
  s.at({ pos: [0, 2.84, 0], ry: 4 }, () => man(s, K, { muscle: 0, hair: 'none', headScale: 1.08, girth: 1.16, head: { yaw: -14, pitch: 6 }, age: 0.28, traits: { nose: 1.15, brow: 1.18, frown: 0.45, hollow: 0.1, jaw: 1.05, eyes: 1.0 } as never,
    footL: [0.15, 0.075, 0.06], footR: [-0.14, 0.075, 0.0], toes: 14, handR: [-0.33, 0.9, 0.17], elbowR: [-0.8, -0.1, -1], holdR: [0.05, 0.25, 1], gripRadius: 0.018, handL: [0.12, 0.93, -0.27], elbowL: [1, 0.1, -0.15], palmL: { palm: [0, -0.2, -1], dir: [-0.5, -0.8, 0], curl: 0.6 } } as HumanOpt, (c) => {
    const { T, j, H } = c;
    trousers(c, { r: 0.086, amp: 0.012, end: 0.03 }); for (const q of BOTH) shoe(c, q, { toe: 16, w: 0.05 });
    // long buttoned overcoat, narrow at the shoulder, wide and stiff at the hem
    c.s.detail(() => drape(c.s, [arc(c, 0.58, 0.078, 0.07, 0, -0.008), arc(c, 0.545, 0.115, 0.088, 0, -0.008), arc(c, 0.505, 0.198, 0.112, 0, -0.005), arc(c, 0.43, 0.228, 0.158), arc(c, 0.3, 0.236, 0.19, 0, 0.014), arc(c, 0.12, 0.24, 0.208, 0, 0.022), arc(c, -0.05, 0.25, 0.212, 0, 0.016), arc(c, -0.3, 0.268, 0.22, 0, 0.006), arc(c, -0.55, 0.285, 0.232), arc(c, -0.72, 0.292, 0.238)], { closed: true, clear: false, folds: 8, amp: 0.05, top: 0.12, thick: 0.03, seed: 5, drift: 1.3, hem: 0.02 } as never), 0.0185 * K, 0.8);
    for (const q of BOTH) { sleeve(c, q, 0.074, { amp: 0.017, folds: 5, end: 1.88 }); c.s.ball(add(q > 0 ? j.shoulderL : j.shoulderR, [0, -0.03, 0]), 0.078, { k: 0.06 }); }
    c.p(() => {
      const S = c.s, P = (x: number, y: number, d = 0) => on(c, x, y, d);
      // front edge running down in long soft folds, buttons, lying collar
      S.tube(spline([P(-0.045, 0.52, 0.002), P(-0.04, 0.3, 0.004), P(-0.03, 0.05, 0.004), P(-0.045, -0.25, 0.006), P(-0.06, -0.5, 0.006), P(-0.075, -0.68, 0.004)], 5), 0.012, { k: 0.01 });
      buttons(c, 0.02, 0.49, 0.03, 0.02, 6, 0.016); stud(S, P(-0.12, 0.42, 0.04), 0.013); stud(S, P(-0.13, 0.27, 0.04), 0.013);
      for (const q of BOTH) S.sheet([[T(0, 0.612, -0.082), T(q * 0.062, 0.605, -0.05), T(q * 0.08, 0.578, 0.02), T(q * 0.035, 0.545, 0.1)], [T(0, 0.6, -0.108), T(q * 0.09, 0.585, -0.066), T(q * 0.118, 0.55, 0.02), T(q * 0.055, 0.512, 0.122)], [T(0, 0.55, -0.118), T(q * 0.104, 0.54, -0.07), T(q * 0.14, 0.518, 0.024), T(q * 0.07, 0.478, 0.13)]], 0.02, { k: 0.005 });
      // breast pocket and the big flap at his left hip, the other pocket half hidden behind the cane arm
      patch(c, [[[0.075, 0.4], [0.115, 0.402], [0.155, 0.4]], [[0.072, 0.375], [0.115, 0.366], [0.158, 0.375]], [[0.072, 0.352], [0.115, 0.343], [0.158, 0.35]]], 0.022, 0.008);
      patch(c, [[[0.085, 0.1], [0.135, 0.105], [0.18, 0.1]], [[0.08, 0.06], [0.135, 0.055], [0.185, 0.06]], [[0.078, 0.015], [0.135, 0.005], [0.188, 0.012]]], 0.026, 0.01);
      patch(c, [[[-0.19, 0.1], [-0.145, 0.105], [-0.105, 0.1]], [[-0.192, 0.05], [-0.145, 0.045], [-0.102, 0.05]]], 0.022, 0.006);
      for (const [a, b, d, r] of [[[0.06, 0.42], [0.02, 0.32], [-0.06, 0.26], 0.014], [[0.15, 0.34], [0.08, 0.24], [-0.02, 0.18], 0.014], [[-0.14, 0.36], [-0.09, 0.2], [-0.06, 0.05], 0.015], [[0.13, -0.05], [0.12, -0.3], [0.15, -0.66], 0.02], [[-0.12, 0.0], [-0.13, -0.3], [-0.16, -0.66], 0.02], [[0.03, -0.1], [0.045, -0.35], [0.04, -0.68], 0.016], [[-0.2, -0.05], [-0.2, -0.35], [-0.22, -0.66], 0.016], [[0.2, -0.08], [0.2, -0.3], [0.22, -0.66], 0.016]] as Array<[[number, number], [number, number], [number, number], number]>) crease(c, [a, b, d], r);
      for (const q of BOTH) { const [E, A] = q > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR]; S.ring(lerp(E, A, 0.72), 0.063, 0.012, norm(sub(A, E)), { k: 0.006 }); }
      // cane from the closed hand to the rock
      const g = j.gripR; S.tube([add(g, [0.0, 0.012, -0.07]), add(g, [0, 0.02, 0.0]), add(g, [0, 0.012, 0.05]), add(g, [0.0, -0.05, 0.055])], 0.017, { k: 0.01 }); S.tube([add(g, [0, -0.02, 0.05]), [g[0] - 0.005, 0.0, g[2] + 0.07]], [0.0155, 0.0125], { k: 0.003 });
      // soft hat held behind the back, its crown hanging out at his left hip
      const h: V3 = [0.27, 0.84, -0.19]; S.ell(h, [0.1, 0.06, 0.1], { k: 0.02 }); S.ell(add(h, [0.02, -0.07, 0]), [0.075, 0.08, 0.08], { k: 0.02 }); S.tube(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU; return add(h, [Math.sin(a) * 0.13, 0.035 + 0.02 * Math.cos(2 * a), Math.cos(a) * 0.13]); }), 0.018, { k: 0.02 });
    });
    c.f(() => {
      mass(c, { brow: 0.86, temple: 0.72, thick: (t, u) => 0.006 + 0.007 * Math.abs(u), strands: 15, fine: 0.0018, deep: 0.0022, wave: 0.4, nape: -0.85, burns: -0.42, edge: 0.15 });
      beard(c, { long: 0.075, wide: 1.2, point: 0.12, n: 9 }); moustacheOf(c, { w: 0.05, drop: 0.026, r: 0.0088, n: 5 });
      for (let i = 0; i < 26; i++) { const u = (i / 25) * 2 - 1, r = Math.floor(i % 3) * 0.018; c.s.tube(spline([H(u * 0.07, -0.075 - r * 0.6, 0.045 + 0.05 * (1 - u * u)), H(u * 0.074 + 0.006 * Math.sin(i * 2), -0.115 - r, 0.052 + 0.052 * (1 - u * u)), H(u * 0.06 + 0.012 * Math.sin(i * 3), -0.165 - r * 0.8 - 0.012 * Math.cos(i * 2), 0.05 + 0.044 * (1 - u * u))], 3), [0.006, 0.0085, 0.0095, 0.009, 0.007, 0.0055, 0.003], { k: 0.004 }); }
    });
  }));
}

/** the road mender Hannes resting among his stones */
function hannes(s: Sculpt) {
  const C = 0.0205;
  s.at({ pos: [0.92, 0.32, 1.22], ry: 10, scale: 1.2 }, () => figure(s, C, { dress: 'trousers', hair: 'long', locks: { ends: -0.11, wave: 0.012, vol: 1.2 }, headScale: 1.05, girth: 0.98, age: 0.75, traits: { nose: 1.18, hook: 0.35, hollow: 0.9, chin: 1.05, brow: 1.1 }, pelvis: [0, 0.5, -0.08], lean: 24, side: 2, twist: -6, head: { yaw: -16, pitch: 14, tilt: 4 },
    footR: [-0.44, 0.08, 0.4], kneeR: [-0.45, 0.8, 1], footL: [0.52, 0.09, 0.58], kneeL: [0.5, 0.55, 1], toes: 22, handR: [-0.17, 0.6, 0.44], elbowR: [-0.8, -0.6, -0.4], palmR: { palm: [0.1, -0.6, -0.6], dir: [0.45, -0.85, 0.25], curl: 0.45 }, handL: [0.36, 0.64, 0.32], elbowL: [0.7, -0.4, -0.8], palmL: { palm: [-0.2, -0.9, 0], dir: [-0.1, -0.5, 0.9], curl: 0.6 } } as Pose, (c: Fig) => {
    const { j, F, T } = c, q = { ...c, H: headOf(c) } as unknown as Ctx, H = headOf(c);
    // ragged trousers ending above the ankles, over them the leather apron
    for (const e of SIDES) { const [Kn, A] = e > 0 ? [j.kneeL, j.footL] : [j.kneeR, j.footR], P = T(e * 0.09, -0.02, 0); s.tube([P, lerp(P, Kn, 0.5), Kn, lerp(Kn, A, 0.35), lerp(Kn, A, e > 0 ? 0.82 : 0.66)], [0.105, 0.1, 0.082, 0.083, 0.088], { k: 0.02, folds: { n: 7, amp: 0.013, twist: 1.5 } }); for (let i = 0; i < 6; i++) s.ring(lerp(Kn, A, -0.05 + i * 0.13), 0.083, 0.012, norm(add(sub(A, Kn), [0.12 * Math.sin(i * 2), 0.1, 0.12 * Math.cos(i * 3)])), { k: 0.014 }); s.tube([add(A, [0, 0.02, -0.03]), add(A, [e * 0.02, -0.015, 0.05]), add(A, [e * 0.05, -0.035, 0.15]), add(A, [e * 0.07, -0.035, 0.21])], [0.056, 0.056, 0.055, 0.04], { k: 0.012 }); crisp(s, 0.011, () => { for (let i = 0; i < 3; i++) s.tube([add(A, [e * 0.0 - 0.035, 0.03 - i * 0.012, 0.05 + i * 0.03]), add(A, [e * 0.02, 0.05 - i * 0.012, 0.055 + i * 0.03]), add(A, [e * 0.04 + 0.035, 0.03 - i * 0.012, 0.05 + i * 0.03])], 0.006, { k: 0.003 }); s.tube([add(A, [-0.055, -0.055, -0.05]), add(A, [e * 0.03 - 0.05, -0.062, 0.12]), add(A, [e * 0.075, -0.062, 0.235]), add(A, [e * 0.06 + 0.05, -0.062, 0.12]), add(A, [0.055, -0.055, -0.05])], 0.011, { k: 0.003 }); }); }
    const KR = j.kneeR, KL = j.kneeL;
    cloth(s, C, 1, [[T(-0.15, 0.08, 0.06), T(-0.05, 0.08, 0.14), T(0.06, 0.08, 0.14), T(0.16, 0.08, 0.05)], [add(lerp(T(-0.09, 0, 0), KR, 0.5), [-0.05, 0.12, 0]), add(lerp(T(-0.03, 0, 0), KR, 0.4), [0.1, 0.06, 0.05]), add(lerp(T(0.03, 0, 0), KL, 0.4), [-0.1, 0.06, 0.05]), add(lerp(T(0.09, 0, 0), KL, 0.5), [0.04, 0.12, 0])], [add(KR, [0.02, 0.09, -0.02]), add(KR, [0.17, -0.04, 0.0]), add(KL, [-0.18, -0.02, 0.0]), add(KL, [-0.03, 0.1, -0.02])], [add(KR, [0.11, 0.02, 0.05]), add(KR, [0.22, -0.13, 0.05]), add(KL, [-0.19, -0.1, 0.06]), add(KL, [0.03, 0.05, 0.05])]], { folds: 6, amp: 0.035, top: 0.4, seed: 5, hem: 0.03, clear: 0.01 });
    // shirt open on the thin breast, open coat with rolled ragged sleeves
    drape(s, [arc(q, 0.53, 0.09, 0.075, 62), arc(q, 0.49, 0.168, 0.1, 44), arc(q, 0.38, 0.176, 0.138, 32), arc(q, 0.22, 0.176, 0.148, 34), arc(q, 0.06, 0.186, 0.15, 44), arc(q, -0.06, 0.225, 0.17, 66)], { folds: 8, amp: 0.022, top: 0.3, seed: 7, thick: 0.028, clear: false, hem: 0.03 } as never);
    for (const e of SIDES) { sleeve(q, e, 0.066, { amp: 0.018, folds: 6, end: 1.62 }); const [E, A] = e > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR], d = sub(A, E); s.ball(add(e > 0 ? j.shoulderL : j.shoulderR, [0, -0.012, 0]), 0.076, { k: 0.04 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, x: V3 = [Math.cos(a) * 0.056, Math.sin(a) * 0.04, Math.sin(a) * 0.045]; strand(s, [add(add(E, mul(d, 0.5)), x), add(add(E, mul(d, 0.62)), mul(x, 1.1)), add(add(E, mul(d, 0.68 + 0.07 * (i % 3))), mul(x, 1.15))], [0.017, 0.018, 0.006], { k: 0.01 }); } }
    crisp(s, 0.012, () => {
      for (const e of SIDES) { strand(s, [T(e * 0.03, 0.57, -0.07), T(e * 0.082, 0.55, 0.01), F(e * 0.085, 0.46, 0.022), F(e * 0.075, 0.3, 0.02)], [0.02, 0.026, 0.026, 0.01], { k: 0.008 }); strand(s, [T(e * 0.05, 0.545, 0.05), F(e * 0.05, 0.46, 0.012), F(e * 0.018, 0.38, 0.012)], [0.012, 0.018, 0.008], { k: 0.006 }); }
      for (let i = 0; i < 4; i++) for (const e of SIDES) s.tube([F(e * 0.012, 0.47 - i * 0.03, 0.002), F(e * 0.06, 0.455 - i * 0.034, 0.003)], 0.006, { k: 0.008 });
    });
    // battered hat, brim turned up at the side, a feather in the band
    s.detail(() => {
      const P = (a: number, y: number, r: number): V3 => H(Math.sin(a) * 0.098 * r, 0.06 + y, Math.cos(a) * 0.112 * r - 0.014);
      s.tube([H(0, 0.062, -0.014), H(-0.006, 0.105, -0.026), H(-0.018, 0.135, -0.042)], [0.103, 0.096, 0.07], { k: 0.02, folds: { n: 5, amp: 0.006, twist: 2 } });
      s.sheet([0, 0.5, 1].map((t) => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU, up = 0.07 * Math.max(0, Math.cos(a - 1.5)) + 0.05 * Math.max(0, -Math.cos(a)); return P(a, 0.004 + t * (up - 0.018 * Math.max(0, Math.cos(a + 0.5))) + 0.008 * t * Math.sin(a * 3), 1 + 0.42 * t * (1 - 0.35 * Math.max(0, Math.cos(a - 1.5)))); })), 0.012, { k: 0.004 });
      s.tube(Array.from({ length: 25 }, (_, i) => P((i / 24) * TAU, 0.022, 1.03)), 0.008, { k: 0.004 });
      strand(s, [P(-1.7, 0.02, 1.08), P(-1.8, 0.08, 1.12), P(-2.0, 0.15, 1.1)], [0.01, 0.016, 0.004], { k: 0.004 });
    }, 0.0112, 0.8);
  }));
  // hammer handle on one side, his bundle on the other
  s.piece(() => { s.tube([[0.2, 0.2, 1.72], [0.3, 0.56, 1.5]], 0.026, { k: 0.004 }); s.slab([0.19, 0.18, 1.74], [0.1, 0.09, 0.2], 0.015, { k: 0.006 }); s.ell([1.66, 0.6, 1.16], [0.24, 0.15, 0.19], { k: 0.03 }); s.ell([1.84, 0.56, 1.2], [0.1, 0.1, 0.12], { k: 0.04 }); for (const x of [1.58, 1.74]) s.ring([x, 0.6, 1.16], 0.165, 0.014, [1, 0.1, 0], { k: 0.01 }); }, 0.022);
}
function anzengruber(s: Sculpt) {
  s.nearTris = 96000; s.farTris = 5200;
  // rock of conglomerate, hewn flat on top, its foot spreading into the artificial hill
  s.tone = TUFF;
  s.piece(() => {
    rock(s, [-0.02, 1.62, -0.04], [0.92, 1.72, 0.82], { seed: 3, rough: 0.04, planes: 18, k: 0.08 }); rock(s, [-0.36, 0.72, 0.05], [0.95, 1.15, 0.9], { seed: 5, rough: 0.04, k: 0.12 }); rock(s, [0.42, 1.0, -0.12], [0.66, 1.15, 0.72], { seed: 8, rough: 0.035, k: 0.1 });
    rock(s, [1.32, 0.5, 0.5], [0.72, 0.62, 0.6], { seed: 2, rough: 0.035, k: 0.08 }); rock(s, [0.92, 0.4, 1.0], [0.62, 0.42, 0.5], { seed: 6, rough: 0.03, k: 0.08 }); rock(s, [-1.05, 0.3, 0.35], [0.62, 0.52, 0.66], { seed: 9, rough: 0.035, k: 0.1 }); rock(s, [0.0, 0.1, 1.1], [1.1, 0.3, 0.6], { seed: 4, rough: 0.014, k: 0.12 }); rock(s, [-0.45, 2.35, -0.3], [0.34, 0.62, 0.34], { seed: 7, rough: 0.03, k: 0.08 }); rock(s, [1.95, 0.24, 1.0], [0.42, 0.34, 0.4], { seed: 11, rough: 0.03, k: 0.06 }); rock(s, [0.95, 0.02, 1.6], [0.95, 0.16, 0.4], { seed: 12, rough: 0.01, k: 0.08 });
    s.slab([0, 3.32, 0], [3, 1, 3], 0.01, { cut: true, k: 0.02 });
    // holes and joints of the porous stone
    for (let i = 0; i < 230; i++) { const h = (n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }, a = h(1) * TAU, y = 0.2 + h(2) * 2.6, p: V3 = [Math.sin(a), y, Math.cos(a)]; let r = 1.9; for (let n = 0; n < 60; n++) { const v = s.probe([p[0] * r, y, p[2] * r]); if (v < 0.012) break; r -= Math.max(0.008, v * 0.7); if (r < 0.3) break; } const u = h(3) ** 2; s.ell([p[0] * r, y, p[2] * r], [0.03 + 0.05 * u, 0.024 + 0.035 * h(4) * (0.4 + u), 0.04 + 0.04 * u], { cut: true, k: 0.018 }); }
    s.tube([[-0.9, 0.95, 0.75], [0.0, 0.88, 0.92], [0.9, 0.98, 0.7]], 0.025, { cut: true, k: 0.03 });
  }, 0.045);
  s.tone = 'jusGruen';
  s.block([0, 2.835, 0.0], [0.72, 0.035, 0.66], 'jusGruen');
  fineHeads(s, 0.72, () => { poet(s); hannes(s); });
  s.at({ pos: [1.02, 0.24, 2.02], rx: -30 }, () => { s.block([0, 0.06, 0], [0.86, 0.34, 0.09], '#cfcabd'); s.at({ pos: [0, 0.06, 0.046] }, () => say(s, 'Anzengruber', [0, 0, 0], 0.15, 0.68, '#a08a5a', { face: 'textura', depth: 0.004 } as never)); });
}

/** head and shoulders of a bust in finer cells than the park figures */
const bust = (s: Sculpt, k: number, y: number, cut: number, o: HumanOpt, side: { x: number; y: number; deg: number } | undefined, dress: (c: Ctx) => void, hair: Mass | undefined, head: ((c: Ctx) => void) | undefined, half: number, depth: [number, number], slope = false) => fineHeads(s, 0.55, () => s.at({ pos: [0, y - cut * k, 0] }, () => man(s, k, { muscle: 0.2, hair: 'none', handL: [0.34, 0.92, -0.02], handR: [-0.34, 0.92, -0.02], ...o }, (c) => {
  s.limb(c.T(0, 0.15, 0), c.T(0, 0.42, -0.005), 0.13, 0.13, { k: 0.03 }); for (const q of BOTH) s.limb(c.T(q * 0.08, 0.15, 0), c.T(q * 0.13, 0.42, -0.01), 0.08, 0.075, { k: 0.03 });
  dress(c); c.f(() => { if (hair) mass(c, hair); head?.(c); });
  if (slope) for (const q of BOTH) s.at({ pos: [q * 0.165, 1.5, 0], rz: -q * 40 }, () => s.slab([q * 0.13, 0.25, 0], [0.34, 0.5, 1.2], 0.015, { cut: true, k: 0.02 }));
  saw(s, cut, side); for (const q of BOTH) s.slab([q * (half + 0.5), 1.3, 0], [1.0, 1.6, 1.2], 0.02, { cut: true, k: 0.01 }); s.slab([0, 1.3, depth[0] - 0.5], [1.6, 0.62, 1], 0.02, { cut: true, k: 0.01 }); s.slab([0, 1.18, depth[1] + 0.5], [1.6, 0.62, 1], 0.02, { cut: true, k: 0.01 });
}, 0.0135)));

/** Franz Xaver Gabelsberger, inventor of German shorthand */
function gabelsberger(s: Sculpt) {
  s.nearTris = 42000; s.farTris = 2600;
  const G = '#6d7072', g = '#c2a24e';
  s.block([0, 0.0, 0], [0.94, 0.24, 0.8], '#a8a49b'); s.block([0, 0.2, 0], [0.84, 0.2, 0.7], G); s.block([0, 0.32, 0], [0.42, 0.05, 0.36], '#4c4e50'); s.block([0, 1.12, 0], [0.5, 1.56, 0.44], G);
  s.at({ pos: [0, 0, 0.221] }, () => { for (const [t, y, h, w] of [['FRANZ XAVER', 1.64, 0.043, 0.27], ['GABELSBERGER', 1.565, 0.056, 0.42], ['1789 - 1849', 1.495, 0.036, 0.22], ['DEM SCHÖPFER UND MEISTER', 1.405, 0.026, 0.41], ['STENOGRAPHISCHER KUNST', 1.36, 0.026, 0.37], ['GEWIDMET VON SEINEN', 0.79, 0.02, 0.3], ['VEREHRERN', 0.755, 0.02, 0.16]] as Array<[string, number, number, number]>) say(s, t, [0, y, 0], h, w, g, { face: 'roman', depth: 0.003 }); });
  s.tone = 'jusBraun';
  bust(s, 1.3, 1.9, 1.39, { girth: 1.05, headScale: 1.06, head: { yaw: 0, pitch: -3 }, age: 0.35, traits: { nose: 1.06, jaw: 1.14, chin: 1.12, brow: 1.05, frown: 0.32, hollow: -0.3, lips: 1.0, eyes: 1.12, smile: -0.05 } as never }, undefined, (c) => {
    const { T } = c;
    // high stock closed to the chin, two short bands, coat with very broad turned-back collar
    for (const y of [0.545, 0.565, 0.585, 0.605]) s.ring(T(0, y, 0.004), 0.066, 0.0165, [0, 1, 0.14], { k: 0.008 });
    vest(c, { w: 0.18, low: 0.1, amp: 0.006 } as never);
    const G2 = coat(c, { w: 0.215, waist: 0.2, hem: 0.85, flare: 0.24, front: [56, 48, 40, 40], amp: 0.008, folds: 4, seed: 4 });
    void G2;
    c.p(() => {
      for (const q of BOTH) { s.sheet([[on(c, q * 0.003, 0.545, 0.012), on(c, q * 0.019, 0.545, 0.012)], [on(c, q * 0.004, 0.52, 0.012), on(c, q * 0.024, 0.52, 0.012)], [on(c, q * 0.005, 0.485, 0.012), on(c, q * 0.028, 0.488, 0.012)]], 0.009, { k: 0.002 });
        s.sheet([[T(0, 0.655, -0.085), T(q * 0.066, 0.655, -0.055), T(q * 0.088, 0.632, 0.012), T(q * 0.076, 0.55, 0.1), T(q * 0.07, 0.4, 0.142), T(q * 0.085, 0.27, 0.152)], [T(0, 0.642, -0.115), T(q * 0.096, 0.64, -0.072), T(q * 0.122, 0.608, 0.014), T(q * 0.116, 0.525, 0.112), T(q * 0.118, 0.39, 0.155), T(q * 0.13, 0.27, 0.156)], [T(0, 0.56, -0.142), T(q * 0.128, 0.55, -0.085), T(q * 0.17, 0.53, 0.015), T(q * 0.178, 0.455, 0.118), T(q * 0.168, 0.36, 0.15), T(q * 0.17, 0.27, 0.14)]], 0.024, { k: 0.005 }); s.tube(spline([T(q * 0.128, 0.55, -0.085), T(q * 0.17, 0.53, 0.015), T(q * 0.178, 0.455, 0.118), T(q * 0.168, 0.36, 0.15), T(q * 0.17, 0.27, 0.14)], 4), 0.012, { k: 0.004 }); }
      crease(c, [[-0.03, 0.42], [-0.05, 0.34], [-0.05, 0.25]], 0.008); crease(c, [[0.045, 0.4], [0.03, 0.33], [0.045, 0.25]], 0.008);
    });
  }, { brow: 0.56, temple: 0.52, thick: (t, u) => 0.008 + 0.012 * Math.max(0, Math.sin((t - 38) * 0.021)) * (1 - 0.5 * u * u) + 0.008 * Math.abs(u), strands: 10, fine: 0.0024, locks: 4, deep: 0.007, sweep: 0.35, wave: 0.9, nape: -0.9, burns: -0.95, edge: 0.13 }, (c) => {
    // forelock swept up over the brow to his left, side locks, whiskers to the jaw
    tress(c, [[-0.03, 0.098, 0.074], [-0.005, 0.128, 0.077], [0.03, 0.136, 0.058], [0.055, 0.118, 0.03]], 0.026, 5, false, 0.5); tress(c, [[-0.05, 0.088, 0.066], [-0.045, 0.118, 0.06], [-0.03, 0.135, 0.03], [-0.02, 0.138, -0.01]], 0.022, 4, false, 0.5); tress(c, [[0.035, 0.09, 0.076], [0.058, 0.108, 0.058], [0.08, 0.09, 0.03], [0.088, 0.055, 0.012]], 0.022, 4, false, 0.4); tress(c, [[0.066, 0.075, 0.055], [0.084, 0.06, 0.036], [0.086, 0.032, 0.032], [0.078, 0.012, 0.04]], 0.015, 4, true, 0.35);
    for (const q of BOTH) c.s.tube(spline([c.H(q * 0.076, 0.01, 0.018), c.H(q * 0.078, -0.03, 0.026), c.H(q * 0.07, -0.066, 0.036)], 4), [0.009, 0.0105, 0.011, 0.011, 0.011, 0.0105, 0.0095, 0.008, 0.005], { k: 0.01, wrinkle: { n: 5, amp: 0.0012 } } as never);
    c.s.ball(c.H(0, -0.106, 0.105), 0.004, { cut: true, k: 0.006 });
  }, 0.2, [-0.15, 0.2], true);
}

/** Hermann Gmeiner, founder of the SOS Children's Villages */
function gmeiner(s: Sculpt) {
  s.nearTris = 40000; s.farTris = 2400;
  const m = '#cfc0a0', d = '#8d8b84';
  s.block([0, -0.02, 0], [1.3, 0.12, 1.2], d); s.block([0, 0.12, 0], [0.58, 0.18, 0.54], '#9d9789'); s.block([0, 0.25, 0], [0.4, 0.1, 0.37], m); s.block([0, 0.6, 0], [0.43, 0.6, 0.4], m);
  const sq = (h: number, k: number): Array<[number, number]> => [[-h, -k], [h, -k], [h, k], [-h, k]]; s.frustum(sq(0.215, 0.2), sq(0.235, 0.22), 0.9, 0.925, m); s.block([0, 1.08, 0], [0.47, 0.31, 0.44], m); s.frustum(sq(0.235, 0.22), sq(0.21, 0.195), 1.235, 1.255, m); s.block([0, 1.38, 0], [0.42, 0.25, 0.39], m);
  s.at({ pos: [0, 0, 0.221] }, () => { for (const [t, y] of [['HERMANN', 1.155], ['GMEINER', 1.005]] as const) say(s, t, [0, y, 0], 0.115, 0.43, '#c4b492', { face: 'sans', depth: 0.02 }); });
  s.tone = 'jusDunkel';
  bust(s, 1.42, 1.5, 1.445, { girth: 1.0, headScale: 1.05, head: { yaw: 0, pitch: 2 }, age: 0.62, traits: { nose: 1.14, jaw: 1.12, chin: 0.92, brow: 1.0, frown: 0.1, hollow: -0.35, lips: 0.95, eyes: 0.78, smile: 1.1, long: 0.98 } as never }, undefined, (c) => {
    const { T } = c;
    // open shirt collar with long points, shoulders cut square just below it
    c.p(() => { for (const q of BOTH) s.sheet([[T(0, 0.65, -0.09), T(q * 0.068, 0.645, -0.05), T(q * 0.086, 0.606, 0.022), T(q * 0.036, 0.52, 0.112)], [T(0, 0.636, -0.118), T(q * 0.096, 0.625, -0.064), T(q * 0.12, 0.58, 0.024), T(q * 0.085, 0.505, 0.112)], [T(0, 0.6, -0.125), T(q * 0.108, 0.588, -0.07), T(q * 0.145, 0.545, 0.022), T(q * 0.122, 0.465, 0.11)]], 0.02, { k: 0.004 }); });
    for (const q of BOTH) c.s.tube([T(q * 0.022, 0.51, 0.075), T(q * 0.045, 0.56, 0.05), T(q * 0.06, 0.62, 0.0)], [0.012, 0.014, 0.012], { k: 0.02 });
  }, { brow: 0.62, temple: 0.5, thick: (t, u) => 0.006 + 0.012 * u * u + 0.005 * Math.max(0, Math.sin((t - 40) * 0.017)), strands: 17, fine: 0.002, locks: 5, deep: 0.003, sweep: 0.5, wave: 0.5, nape: -1.0, burns: -0.45, edge: 0.34 }, (c) => {
    const { H } = c;
    tress(c, [[0.055, 0.096, 0.02], [0.076, 0.07, 0.022], [0.084, 0.034, 0.01], [0.08, -0.004, -0.014]], 0.018, 4, false, 0.5);
    // deep folds beside nose and mouth, pouches under the eyes
    for (const q of BOTH) { c.s.tube([H(q * 0.024, -0.022, 0.098), H(q * 0.041, -0.045, 0.087), H(q * 0.044, -0.072, 0.077)], [0.002, 0.0034, 0.002], { cut: true, k: 0.006 }); c.s.ell(H(q * 0.063, 0.02, 0.022), [0.012, 0.034, 0.034], { k: 0.012 }); c.s.ell(H(q * 0.04, -0.03, 0.062), [0.018, 0.014, 0.017], { k: 0.012 }); }
    for (const y of [0.05, 0.062, 0.074]) c.s.tube([H(-0.036, y - 0.003, 0.0845), H(0, y, 0.0925), H(0.036, y - 0.003, 0.0845)], 0.0013, { cut: true, k: 0.005 });
  }, 0.135, [-0.12, 0.125]);
}
void cord; void revers; void lerp;

export default [
  { id: 'jus-anzengruber', name: 'Ludwig Anzengruber', place: 'Schmerlingplatz', artist: 'Johann Scherpe', year: '1905', photo: 'jus-anzengruber', x: -1045.3, z: -126.4, facing: bearing(-66), clear: 2.6, about: 'The playwright of Viennese folk theatre stands on a rock; below him rests the stone breaker Hannes, the village philosopher from his comedy “Die Kreuzelschreiber”.', build: anzengruber },
  { id: 'jus-gabelsberger', name: 'Franz Xaver Gabelsberger', place: 'Schmerlingplatz', artist: 'Rudolf Schmidt', year: '1966', photo: 'jus-gabelsberger', x: -873.8, z: -119.8, facing: bearing(-9), clear: 1.2, about: 'Inventor of the shorthand in which parliament, just across the street, was once recorded.', build: gabelsberger },
  { id: 'jus-gmeiner', name: 'Hermann Gmeiner', place: 'Hermann-Gmeiner-Park', artist: 'Paul Peschke', year: '1993', photo: 'jus-gmeiner', x: -228.4, z: -900.3, facing: bearing(124), clear: 1.4, about: 'Founder of the SOS Children’s Villages, in the park behind the stock exchange that bears his name.', build: gmeiner },
] satisfies Work[];
