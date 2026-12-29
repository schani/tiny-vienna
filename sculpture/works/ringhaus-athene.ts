import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import { putto } from '../lib/figure.ts';
import { crag } from '../lib/animals.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { mascaron } from './palace-lib.ts';
import { SIDES, TAU, bodice, cloth, figure, plumes, roll, skirt, val, bearing } from './ringhaus-lib.ts';

/** Pallas Athene fountain before the Parliament (Carl Kundmann, Josef Tautenhayn, Hugo Haerdtl, 1898–1902). */
const GILT = '#dba92c';

/** winged Victory, gilt, standing on the origin, 1.8 m to the crown */
function victory(s: Sculpt, cell: number, m: string) {
  s.tone = m;
  figure(s, cell, {
    tone: m, female: true, hair: 'bun', headScale: 1.1, side: -4, head: { yaw: 8, pitch: 4 }, footL: [0.12, 0.05, -0.12], footR: [-0.08, 0.07, 0.1], toes: 6,
    handR: [-0.24, 1.62, 0.26], elbowR: [-1, -0.2, 0.1], holdR: [0.2, 0.2, 1], handL: [0.3, 0.98, 0.2], elbowL: [1, 0, -0.4], holdL: [0.1, 1, 0.2],
  }, (c) => {
    skirt(c, cell, { hem: 0.02, wide: 1.1, folds: 15, amp: 0.055, seed: 4 });
    bodice(c, cell, { sleeves: false });
    // overfold blown back
    s.detail(() => drape(s, [hoop([0, 1.1, 0], 0.15, 0.12, 0, 330, 12), hoop([0, 0.95, 0], 0.2, 0.17, 0, 330, 12), hoop([0, 0.76, 0.01], 0.25, 0.22, 0, 330, 12)], { closed: true, folds: 13, amp: 0.045, top: 0.3, seed: 6, hem: 0.03, thick: 0.028 }), cell * 0.78, 0.8);
    // wreath in the raised hand, palm branch in the other
    const g = c.j.gripR;
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, p: V3 = add(g, [Math.sin(a) * 0.13, 0.13 + Math.cos(a) * 0.13, 0.05]); s.ell(p, [0.03, 0.06, 0.022], { k: 0.006, rz: (-a * 180) / Math.PI + 90 + (i % 2 ? 24 : -24) }); }
    const h = c.j.gripL;
    s.tube([add(h, [0, -0.2, 0]), h, add(h, [0.06, 0.4, 0.02]), add(h, [0.16, 0.72, 0])], [0.02, 0.022, 0.018, 0.012], { k: 0.006 });
    for (let i = 0; i < 9; i++) for (const e of SIDES) { const p = add(h, [0.02 + i * 0.016, 0.22 + i * 0.058, 0.01]); s.tube([p, add(p, [e * 0.07, 0.09, 0.02])], [0.02, 0.008], { k: 0.004 }); }
    for (const e of SIDES) plumes(s, add(c.j.chest, [e * 0.06, 0.08, -0.11]), [e * 0.4, 0.9, -0.12], [e * 0.8, -0.35, -0.3], 1.0, cell, { long: 0.95, n: 8 });
  });
}

function athena(s: Sculpt) {
  s.tone = 'marble';
  s.nearTris = 76000;
  s.farTris = 5200;
  const S = 2.62;
  s.stack([{ w: 1.42, d: 1.42, h: 0.12 }], 0);
  s.at({ pos: [0, 0.08, 0], scale: S }, () => {
    const cell = 0.045, fine = 0.04;
    let grip: V3 = [0.45, 1.9, 0.2], palm: V3 = [0, 0, 0], H: V3 = [0, 1.7, 0];
    figure(s, cell, {
      female: true, hair: 'wavy', headScale: 1.14, neck: 0.014, side: -4, head: { yaw: -12, pitch: 3 }, toes: 12, girth: 1.06, traits: { nose: 1.05, brow: 0.3, chin: 1.05, long: 1.04, lips: 1.15, eyes: 1.15, smile: 0.25, hollow: -0.5 },
      footR: [-0.1, 0.07, 0.12], footL: [0.13, 0.07, -0.02], kneeR: [-0.2, 0, 1],
      handR: [-0.4, 1.07, 0.3], elbowR: [-0.5, -1, -0.5], palmR: { palm: [0, 1, 0.15], dir: [-0.5, 0.05, 1], curl: 0.4, spread: 0.3 },
      handL: [0.43, 1.79, 0.14], elbowL: [1, -0.9, 0], holdL: [0.09, 1, -0.03], gripRadius: 0.024,
    }, (c) => {
      const { j, F, T } = c;
      grip = j.gripL; palm = j.gripR; H = j.head;
      bodice(c, cell, { waist: 0.2, sleeves: false });
      // fine pleats to the ground
      skirt(c, fine, { folds: 25, amp: 0.044, top: 0.5, seed: 5, wide: 0.86 });
      // peplos: its hem falls slantwise from the right knee to the left foot
      cloth(s, fine, 1, [
        [[0.0, 1.0, -0.17], [-0.12, 1.0, -0.14], [-0.185, 1.0, -0.02], [-0.13, 1.0, 0.12], [0.01, 1.0, 0.17], [0.13, 1.0, 0.12], [0.185, 1.0, -0.02], [0.12, 1.0, -0.14], [0.01, 1.0, -0.17]],
        [[0.0, 0.62, -0.19], [-0.14, 0.64, -0.17], [-0.22, 0.64, -0.01], [-0.15, 0.64, 0.17], [0.01, 0.6, 0.21], [0.15, 0.56, 0.16], [0.22, 0.55, -0.01], [0.13, 0.58, -0.17], [0.01, 0.6, -0.19]],
        [[0.0, 0.16, -0.21], [-0.15, 0.22, -0.19], [-0.245, 0.27, 0.0], [-0.17, 0.33, 0.2], [0.02, 0.23, 0.25], [0.17, 0.08, 0.2], [0.25, 0.05, 0.0], [0.15, 0.08, -0.19], [0.01, 0.12, -0.21]],
      ], { folds: 15, amp: 0.044, top: 0.7, seed: 3, drift: 5, hem: 0.006 });
      // mantle from under the aegis to the thigh, drawn smooth over the body and gathered at the right hip
      cloth(s, fine, 1, [
        [T(0, 0.33, -0.13), T(-0.11, 0.33, -0.11), T(-0.17, 0.32, 0.0), F(-0.1, 0.3, 0.008), F(0, 0.29, 0.008), F(0.1, 0.3, 0.008), T(0.17, 0.32, 0.0), T(0.11, 0.33, -0.11), T(0.01, 0.33, -0.13)],
        [[0.0, 1.0, -0.18], [-0.13, 1.0, -0.15], [-0.2, 0.99, -0.01], [-0.14, 0.98, 0.14], [0.01, 0.98, 0.18], [0.14, 0.97, 0.13], [0.2, 0.96, -0.02], [0.13, 0.98, -0.15], [0.01, 1.0, -0.18]],
        [[0.0, 0.66, -0.21], [-0.15, 0.7, -0.18], [-0.24, 0.73, 0.0], [-0.17, 0.75, 0.18], [0.01, 0.67, 0.225], [0.16, 0.6, 0.18], [0.24, 0.57, -0.01], [0.15, 0.6, -0.18], [0.01, 0.63, -0.21]],
      ], { folds: 12, amp: 0.04, top: 0.55, seed: 9, drift: 4.4, hem: 0.004 });
      // its ends fall in zigzags from the right hip
      for (const [dx, h, sd] of [[0, 0.46, 4], [0.03, 0.62, 7]]) cloth(s, cell, 1, [
        [[-0.17, 1.06, 0.12 - dx], [-0.2, 1.05, 0.05], [-0.2, 1.05, -0.05]],
        [[-0.215 - dx, 0.84, 0.16 - dx], [-0.255 - dx, 0.82, 0.05], [-0.23 - dx, 0.84, -0.09]],
        [[-0.22 - dx, h + 0.1, 0.18 - dx], [-0.275 - dx, h - 0.03, 0.05], [-0.24 - dx, h + 0.08, -0.11]],
      ], { folds: 5, amp: 0.045, top: 0.5, seed: sd, hem: 0.05, clear: 0.01 });
      // short sleeve of the right arm
      s.detail(() => {
        const a = j.shoulderR, b = lerp(j.shoulderR, j.elbowR, 0.92);
        s.limb(lerp(a, b, 0.05), b, 0.07, 0.082, { k: 0.02, folds: { n: 6, amp: 0.013, twist: 1.2 } });
      }, cell * 0.7, 0.8);
      // wide sleeve hanging from the lifted arm in deep loops
      cloth(s, cell, 1, [
        [add(j.shoulderL, [-0.05, 0.075, 0.03]), add(lerp(j.shoulderL, j.elbowL, 0.4), [0, 0.065, 0.02]), add(lerp(j.shoulderL, j.elbowL, 0.86), [0, 0.06, 0.02])],
        [add(j.shoulderL, [-0.04, -0.06, 0.1]), add(lerp(j.shoulderL, j.elbowL, 0.4), [0, -0.08, 0.09]), add(lerp(j.shoulderL, j.elbowL, 0.86), [0, -0.04, 0.075])],
        [add(j.shoulderL, [0.01, -0.22, 0.1]), add(lerp(j.shoulderL, j.elbowL, 0.42), [0, -0.27, 0.06]), add(lerp(j.shoulderL, j.elbowL, 0.86), [-0.02, -0.15, 0.03])],
        [add(j.shoulderL, [0.02, -0.33, 0.05]), add(lerp(j.shoulderL, j.elbowL, 0.42), [-0.01, -0.4, 0.0]), add(lerp(j.shoulderL, j.elbowL, 0.86), [-0.05, -0.24, -0.02])],
      ], { folds: 5, amp: 0.05, top: 0.8, seed: 7, hem: 0.03 });
      cloth(s, cell, 1, [
        [add(j.shoulderL, [-0.05, 0.07, -0.02]), add(lerp(j.shoulderL, j.elbowL, 0.4), [0, 0.06, -0.02]), add(lerp(j.shoulderL, j.elbowL, 0.86), [0, 0.055, -0.02])],
        [add(j.shoulderL, [-0.04, -0.12, -0.11]), add(lerp(j.shoulderL, j.elbowL, 0.4), [0, -0.12, -0.1]), add(lerp(j.shoulderL, j.elbowL, 0.86), [0, -0.08, -0.07])],
        [add(j.shoulderL, [0.0, -0.5, -0.12]), add(lerp(j.shoulderL, j.elbowL, 0.42), [-0.02, -0.54, -0.09]), add(lerp(j.shoulderL, j.elbowL, 0.86), [-0.06, -0.26, -0.04])],
      ], { folds: 6, amp: 0.036, top: 0.6, seed: 17, hem: 0.03 });
      // ---- the aegis: scaled cape with snakes round its edge and the Gorgon on the breast
      s.detail(() => {
        const m = { m: GILT, k: 0.004 };
        const ts = [-1, -0.8, -0.55, -0.28, 0, 0.28, 0.55, 0.8, 1];
        const [A, B] = [j.shoulderR, j.shoulderL];
        // lies round the neck, over both shoulders and breasts
        const g = drape(s, [
          [add(A, [0.055, 0.075, -0.03]), add(A, [0.085, 0.085, 0.02]), F(-0.07, 0.535, 0.012), F(-0.035, 0.5, 0.012), F(0, 0.485, 0.012), F(0.035, 0.5, 0.012), F(0.07, 0.535, 0.012), add(B, [-0.085, 0.085, 0.02]), add(B, [-0.055, 0.075, -0.03])],
          [add(A, [-0.03, 0.05, -0.02]), add(A, [-0.01, 0.02, 0.075]), F(-0.13, 0.42, 0.012), F(-0.07, 0.41, 0.012), F(0, 0.4, 0.012), F(0.07, 0.41, 0.012), F(0.13, 0.42, 0.012), add(B, [0.01, 0.02, 0.075]), add(B, [0.03, 0.05, -0.02])],
          ts.map((t) => (Math.abs(t) > 0.9 ? add(t < 0 ? A : B, [t * 0.045, -0.07, 0.02]) : F(t * 0.18, 0.335 + 0.02 * t * t, 0.012))),
          ts.map((t) => (Math.abs(t) > 0.9 ? add(t < 0 ? A : B, [t * 0.03, -0.13, 0.055]) : F(t * 0.175, 0.3 - 0.03 * Math.sin(Math.min(1, Math.abs(t) * 1.4) * Math.PI), 0.012))),
        ], { folds: 3, amp: 0.004, thick: 0.02, m: GILT, k: 0.004, cols: 33, rows: 22, seed: 2, fall: 0.1, clear: 0.004 });
        const R = (v: number) => Math.max(0, Math.min(g.length - 1, v)), C = (v: number) => Math.max(0, Math.min(g[0].length - 1, v));
        const N = (r: number, c: number): V3 => norm(cross(sub(g[R(r + 1)][C(c)], g[R(r - 1)][C(c)]), sub(g[R(r)][C(c + 1)], g[R(r)][C(c - 1)])));
        // rows of round scales, each overlapping the next one below
        for (let r = 2; r < 20; r += 3) for (let i = 0; i < 15; i++) {
          const c0 = 2 + i * 2 + ((r / 3) % 2 < 1 ? 0 : 1);
          if (c0 > 31 || (Math.abs(c0 - 16) < 5 && r > 4 && r < 18)) continue;
          const n = N(r, c0), a = g[r][c0], e = g[Math.min(21, r + 2)][c0];
          s.tube([add(a, mul(n, 0.004)), add(lerp(a, e, 0.6), mul(n, 0.013)), add(e, mul(n, 0.016))], [0.011, 0.0165, 0.0125], { ...m, k: 0.001, squash: [n, 0.5] });
        }
        // hems, and the snakes that rise from the lower one
        for (const r of [0, 21]) s.tube(g[r].map((p, i) => add(p, mul(N(r, i), 0.006))), 0.0095, m);
        for (let i = 0; i < 11; i++) {
          const c0 = 2 + Math.round(i * 2.8), a = g[21][c0], n = N(21, c0), e = i % 2 ? 1 : -1;
          const q = (x: number, y: number, z: number) => add(add(a, mul(n, z)), [x * e, y, 0]);
          s.tube(spline([q(-0.02, 0.01, 0.012), q(-0.008, -0.022, 0.018), q(0.018, -0.026, 0.024), q(0.022, 0.0, 0.028), q(0.004, 0.012, 0.03), q(-0.004, 0.028, 0.034)], 4), val([0.009, 0.0105, 0.0105, 0.01, 0.0095, 0.013], 4), { ...m, k: 0.002 });
        }
        // Gorgoneion
        const G = F(0, 0.375, 0.012);
        s.ell(G, [0.06, 0.07, 0.016], m);
        mascaron(s, add(G, [0, 0, 0.008]), 0.052, GILT);
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.26; s.tube([add(G, [Math.cos(a) * 0.045, Math.sin(a) * 0.052, 0.012]), add(G, [Math.cos(a + 0.25) * 0.066, Math.sin(a + 0.25) * 0.075, 0.02]), add(G, [Math.cos(a + 0.1) * 0.084, Math.sin(a + 0.1) * 0.092, 0.014])], [0.012, 0.0115, 0.008], { ...m, k: 0.002 }); }
      }, 0.016, 0.8);
      // mantle down the back
      cloth(s, fine, 1, [
        [add(j.shoulderR, [0.02, 0.07, -0.03]), T(-0.07, 0.53, -0.1), T(0.07, 0.53, -0.1), add(j.shoulderL, [-0.02, 0.07, -0.03])],
        [[-0.18, 1.1, -0.11], [-0.07, 1.1, -0.18], [0.07, 1.1, -0.18], [0.18, 1.1, -0.11]],
        [[-0.2, 0.6, -0.14], [-0.08, 0.6, -0.23], [0.08, 0.6, -0.23], [0.2, 0.6, -0.14]],
        [[-0.22, 0.34, -0.15], [-0.09, 0.2, -0.25], [0.09, 0.14, -0.25], [0.22, 0.1, -0.15]],
      ], { folds: 10, amp: 0.036, top: 0.3, seed: 11 });
    });
    helmet(s, H);
    // spear from beside the free foot past the lifted hand
    const foot: V3 = [0.27, 0.02, 0.2], dir = norm(sub(grip, foot));
    s.piece(() => {
      s.limb(foot, add(foot, mul(dir, 2.25)), 0.0165, 0.0135, { k: 0.002 });
      const t = add(foot, mul(dir, 2.25));
      const on = (d: number): V3 => add(t, mul(dir, d));
      s.tube([on(-0.05), on(0.0), on(0.03)], [0.022, 0.026, 0.017], { m: GILT, k: 0.004 });
      s.tube([on(0.02), on(0.08), on(0.16), on(0.28)], [0.014, 0.034, 0.024, 0.004], { m: GILT, k: 0.004, squash: [[0, 0, 1], 0.42] });
    }, 0.026);
    // the Victory on the open hand
    s.at({ pos: add(palm, [0.0, 0.015, 0.02]), ry: 14, scale: 0.235 }, () => { const t = s.tone; s.ball([0, 0.06, 0], 0.17, { m: GILT }); s.at({ pos: [0, 0.2, 0] }, () => victory(s, 0.019, GILT)); s.tone = t; });
  });
}

/** Attic helmet: diadem with volutes, sphinx bearing the tall crest, a winged horse on either side */
function helmet(s: Sculpt, H: V3) {
  s.at({ pos: add(H, [0, 0.036, -0.012]), rx: -4, ry: -12, scale: 1.05 }, () => {
    s.piece(() => {
      const m = { m: GILT, k: 0.006 };
      s.ell([0, 0.052, -0.022], [0.098, 0.112, 0.122], m);
      s.ell([0, -0.03, 0.09], [0.075, 0.075, 0.085], { cut: true, k: 0.006 });
      // brow band rising to a point, curls of its rim, neck guard
      const rim = Array.from({ length: 13 }, (_, i): V3 => { const a = -1.75 + (i / 12) * 3.5; return [Math.sin(a) * 0.104, 0.042 + 0.034 * Math.cos(a * 0.9), Math.cos(a) * 0.128 - 0.022]; });
      s.tube(rim, 0.012, m);
      s.tube(rim.map((p): V3 => [p[0] * 1.03, p[1] + 0.024, p[2] * 1.02]), 0.007, m);
      for (let i = 0; i < 13; i++) { const p = rim[i]; s.tube([add(p, [0, 0.028, 0]), add(p, [p[0] * 0.06, 0.05 + 0.02 * Math.cos((i - 6) * 0.5), 0.006])], [0.01, 0.005], m); }
      for (const e of SIDES) {
        s.tube(Array.from({ length: 12 }, (_, i): V3 => { const a = i * 0.62, r = 0.032 * (1 - i / 14); return [e * 0.11, 0.055 + Math.sin(a) * r, 0.03 + Math.cos(a) * r]; }), 0.0065, m);
        
      }
      s.sheet([[-0.085, -0.04, 0, 0.04, 0.085].map((x): V3 => [x, 0.0, -0.13 + x * x * 5]), [-0.09, -0.045, 0, 0.045, 0.09].map((x): V3 => [x, -0.09, -0.155 + x * x * 5]), [-0.1, -0.05, 0, 0.05, 0.1].map((x): V3 => [x, -0.13, -0.18 + x * x * 5])], 0.014, m);
      // sphinx lying on the crown
      s.tube([[0, 0.19, -0.075], [0, 0.2, 0.0], [0, 0.215, 0.05]], [0.03, 0.028, 0.034], m);
      s.tube([[0, 0.225, 0.055], [0, 0.262, 0.075]], [0.022, 0.018], m);
      s.ell([0, 0.282, 0.08], [0.021, 0.027, 0.024], m);
      s.ell([0, 0.287, 0.068], [0.029, 0.03, 0.022], m);
      for (const e of SIDES) {
        s.tube([[e * 0.022, 0.2, 0.05], [e * 0.024, 0.165, 0.065], [e * 0.024, 0.155, 0.1]], [0.014, 0.011, 0.012], m);
        s.ell([e * 0.028, 0.18, -0.07], [0.016, 0.03, 0.034], m);
        for (let i = 0; i < 4; i++) s.tube([[e * 0.026, 0.225, 0.03], [e * (0.045 + i * 0.006), 0.265 - i * 0.014, 0.0 - i * 0.01], [e * (0.05 + i * 0.008), 0.3 - i * 0.026, -0.05 - i * 0.012]], [0.011, 0.011, 0.005], { ...m, k: 0.002 });
      }
      // crest: a comb of horsehair, highest and widest in front, sweeping down the back
      const crest = spline([[0, 0.31, 0.105], [0, 0.37, 0.085], [0, 0.385, 0.02], [0, 0.365, -0.08], [0, 0.28, -0.18], [0, 0.14, -0.225], [0, -0.02, -0.21], [0, -0.15, -0.19]], 6);
      s.slab([0, 0.392, 0.07], [0.115, 0.016, 0.1], 0.004, { ...m, rx: -12 });
      const w = [0.03, 0.046, 0.044, 0.038, 0.033, 0.027, 0.02, 0.008];
      s.tube(crest, crest.map((_, i) => { const f = i / 6, k = Math.min(6, Math.floor(f)); return w[k] + (w[k + 1] - w[k]) * (f - k); }), { ...m, squash: [[1, 0, 0], 0.85], wrinkle: { n: 34, amp: 0.0035 } });
      const comb = spline([[0, 0.25, 0.062], [0, 0.32, 0.03], [0, 0.32, -0.07], [0, 0.24, -0.15], [0, 0.12, -0.18]], 5);
      s.tube(comb, 0.018, { ...m, squash: [[1, 0, 0], 0.7] });
      s.sheet([crest.slice(4, 32), Array.from({ length: 28 }, (_, i) => comb[Math.min(comb.length - 1, Math.round((i / 27) * (comb.length - 1)))])], 0.026, { ...m, k: 0.004 });
    }, 0.021);
    // winged horses
    s.piece(() => {
      const was = s.tone; s.tone = GILT;
      for (const e of SIDES) {
        const p = (x: number, y: number, z: number): V3 => [e * (0.115 + x), 0.1 + y, z];
        s.tube([p(0.0, 0.02, -0.075), p(0.012, 0.035, -0.02), p(0.018, 0.065, 0.045)], [0.026, 0.025, 0.028], { k: 0.012 });
        s.tube([p(0.018, 0.08, 0.05), p(0.022, 0.13, 0.062), p(0.022, 0.158, 0.075)], [0.024, 0.017, 0.013], { k: 0.01 });
        s.tube([p(0.022, 0.162, 0.074), p(0.022, 0.138, 0.112)], [0.015, 0.009], { k: 0.005 });
        for (const q of [-1, 1]) {
          s.tube([p(0.018 + q * 0.01, 0.05, 0.055), p(0.02 + q * 0.012, 0.06, 0.105), p(0.02 + q * 0.012, 0.025 + q * 0.006, 0.115)], [0.013, 0.009, 0.008], { k: 0.005 });
          s.tube([p(q * 0.012, 0.02, -0.08), p(0.004 + q * 0.012, -0.03, -0.065), p(0.0 + q * 0.012, -0.055, -0.09)], [0.018, 0.011, 0.009], { k: 0.006 });
        }
        for (let i = 0; i < 5; i++) s.tube([p(0.026, 0.07, 0.025), p(0.05, 0.12 - i * 0.012, -0.01 - i * 0.008), p(0.058, 0.17 - i * 0.026, -0.05 - i * 0.012)], [0.012, 0.013, 0.006], { k: 0.003 });
        s.tube([p(0, 0.04, -0.1), p(0, 0.05, -0.135), p(0, 0.0, -0.15)], [0.01, 0.014, 0.005], { k: 0.004 });
        for (let i = 0; i < 5; i++) s.tube([p(0.022, 0.1 + i * 0.016, 0.045 + i * 0.005), p(0.024, 0.092 + i * 0.016, 0.022 + i * 0.006)], [0.009, 0.005], { k: 0.003 });
      }
      s.tone = was;
    }, 0.02);
  });
}

// ------------------------------------------------------------------ the two powers
/** woman enthroned, 1.45 m to the crown of the head in figure units; the free breast stays uncovered by the mantle */
function power(s: Sculpt, sword: boolean) {
  s.tone = 'marble';
  s.nearTris = 26000;
  s.farTris = 1500;
  const cell = 0.042, sg = sword ? 1 : -1;
  // seat: a block of the drum with a moulded foot and low back
  s.stack([{ w: 1.24, d: 1.26, h: 0.12 }, { w: 1.12, d: 1.14, h: 0.05 }], 0);
  s.piece(() => {
    s.slab([0, 0.62, -0.32], [1.0, 0.96, 0.62], 0.03, { k: 0.01 });
    s.slab([0, 1.08, -0.32], [1.08, 0.08, 0.7], 0.02, { k: 0.01 });
    s.slab([0, 0.22, -0.32], [1.08, 0.12, 0.7], 0.02, { k: 0.01 });
  }, 0.05);
  s.at({ pos: [0, 0.15, 0], scale: 1.94 }, () => {
    let hilt: V3 = [0, 0, 0];
    figure(s, cell, {
      female: true, hair: 'bun', headScale: 1.1, locks: { vol: 1.2 }, traits: { nose: 1.05, brow: 0.4, long: 1.06 }, pelvis: [0, 0.6, -0.12], lean: sword ? 2 : 13, twist: sg * 14, side: -sg * 3, toes: 8,
      footR: sword ? [-0.14, 0.07, 0.42] : [-0.12, 0.09, 0.2], footL: sword ? [0.13, 0.09, 0.2] : [0.14, 0.07, 0.42], kneeR: [-0.18, 0.4, 1], kneeL: [0.18, 0.4, 1],
      ...(sword
        ? { head: { yaw: -26, pitch: 0 }, handR: [-0.2, 1.02, 0.5], elbowR: [-1, -0.4, 0], holdR: [0, 1, 0], handL: [0.16, 0.74, 0.26], elbowL: [1, 0.2, -0.5], palmL: { palm: [0, -1, 0.1], dir: [-0.35, -0.1, 1], curl: 0.5 } }
        : { head: { yaw: 8, pitch: 16 }, handR: [-0.05, 0.9, 0.56], elbowR: [-1, -0.4, 0], holdR: [0.3, 0.75, 0.5], gripRadius: 0.013, handL: [0.2, 0.8, 0.44], elbowL: [1, -0.4, 0], palmL: { palm: [-0.3, 1, 0], dir: [-0.4, 0, 1], curl: 0.25 } }),
    }, (c) => {
      const { j, T } = c;
      hilt = j.gripR;
      bodice(c, cell, { sleeves: false, waist: 0.19 });
      const [A, a, B_, b] = [j.kneeR, j.footR, j.kneeL, j.footL];
      const o = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
      // pleated gown between and before the shins
      cloth(s, cell, 1, [
        [[-0.27, 0.56, -0.02], o(A, -0.1, 0.02, -0.02), o(A, 0, 0.0, 0.1), [0, 0.52, 0.24], o(B_, 0, 0.0, 0.1), o(B_, 0.1, 0.02, -0.02), [0.27, 0.56, -0.02]],
        [[-0.29, 0.3, -0.02], o(lerp(A, a, 0.5), -0.12, 0, -0.04), o(lerp(A, a, 0.5), 0, 0, 0.1), [0, 0.3, 0.26], o(lerp(B_, b, 0.5), 0, 0, 0.1), o(lerp(B_, b, 0.5), 0.12, 0, -0.04), [0.29, 0.3, -0.02]],
        [[-0.3, 0.03, 0.0], [a[0] - 0.14, 0.03, a[2] - 0.06], [a[0], 0.06, a[2] + 0.12], [0, 0.03, 0.34], [b[0], 0.06, b[2] + 0.12], [b[0] + 0.14, 0.03, b[2] - 0.06], [0.3, 0.03, 0.0]],
      ], { folds: 21, amp: 0.04, top: 0.4, seed: 6, hem: 0.012 });
      // mantle over the lap, its hem running slantwise from one knee to the other foot
      cloth(s, cell, sg as 1 | -1, ([
        [[-0.2, 0.68, -0.2], [-0.19, 0.74, 0.0], [0, 0.72, 0.06], [0.19, 0.74, 0.0], [0.2, 0.68, -0.2]],
        [[-0.27, 0.55, -0.02], [-0.19, 0.71, 0.18], [0, 0.62, 0.18], [0.2, 0.71, 0.18], [0.29, 0.55, -0.02]],
        [[-0.28, 0.42, 0.06], [-0.16, 0.62, 0.36], [0, 0.48, 0.32], [0.17, 0.62, 0.36], [0.31, 0.38, 0.08]],
        [[-0.3, 0.12, 0.08], [-0.19, 0.24, 0.42], [-0.02, 0.24, 0.36], [0.17, 0.42, 0.42], [0.33, 0.26, 0.12]],
      ] as V3[][]), { folds: 13, amp: 0.045, top: 0.5, seed: 11, hem: 0.03, drift: 1.8 });
      roll(s, sg as 1 | -1, [[-0.21, 0.69, -0.14], [-0.17, 0.74, 0.06], [0, 0.73, 0.12], [0.17, 0.75, 0.05], [0.22, 0.73, -0.12]], 0.034, 2);
      // the mantle rises behind to the shoulder on the side away from the viewer and hangs over the seat
      cloth(s, cell, 1, [
        [o(j.shoulderR, 0.03, 0.07, -0.03), T(-0.06, 0.53, -0.1), T(0.06, 0.53, -0.1), o(j.shoulderL, -0.03, 0.07, -0.03)],
        [[-0.24, 1.0, -0.22], [-0.09, 0.98, -0.32], [0.09, 0.98, -0.32], [0.24, 1.0, -0.22]],
        [[-0.32, 0.6, -0.16], [-0.12, 0.58, -0.46], [0.12, 0.58, -0.46], [0.32, 0.6, -0.16]],
        [[-0.36, 0.2, -0.1], [-0.16, 0.12, -0.5], [0.16, 0.12, -0.5], [0.36, 0.2, -0.1]],
      ], { folds: 12, amp: 0.045, top: 0.35, seed: 9 });
      if (!sword) {
        // tablet of the law on the knee, stylus in the hand
        const q = j.gripL;
        s.slab(o(q, -0.05, 0.035, 0.03), [0.27, 0.055, 0.36], 0.01, { k: 0.003, rx: -18, rz: 6 });
        s.limb(add(j.gripR, [-0.035, -0.09, -0.055]), add(j.gripR, [0.04, 0.1, 0.065]), 0.018, 0.02, { k: 0.003 });
      }
    });
    if (sword) s.piece(() => {
      // upright sword, its point beside the foot
      const x = hilt[0], z = hilt[2], y = hilt[1];
      s.tube([[x, y - 0.1, z], [x, y + 0.09, z]], [0.02, 0.018], { k: 0.003 });
      s.ball([x, y + 0.115, z], 0.034, { k: 0.004 });
      s.tube([[x - 0.02, y - 0.105, z - 0.15], [x, y - 0.115, z], [x - 0.02, y - 0.105, z + 0.15]], [0.026, 0.024, 0.026], { k: 0.004 });
      s.slab([x, (y - 0.1) / 2 + 0.02, z], [0.026, y - 0.14, 0.075], 0.01, { k: 0.003 });
      s.tube([[x + 0.013, y - 0.16, z], [x + 0.013, 0.2, z]], 0.008, { k: 0.003 });
    }, 0.034);
  });
}

// ------------------------------------------------------------------ river gods and children
/** baroque dolphin along pts (snout first): great head with rolled lips, fins, scales, forked tail */
function dolphin(s: Sculpt, pts: V3[], r: number, cell: number) {
  s.detail(() => {
    const p = spline(pts, 6), N = p.length - 1;
    const w = (t: number) => r * (t < 0.22 ? 0.72 + 1.3 * t : 1.0 - 0.86 * ((t - 0.22) / 0.78) ** 1.25);
    s.tube(p, p.map((_, i) => w(i / N)), { k: 0.02, bump: { size: r * 0.3, amp: r * 0.05, long: 1.2 } });
    const d = norm(sub(p[0], p[3])), u0: V3 = Math.abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0];
    const x = norm(cross(u0, d)), u = cross(d, x);
    const P = (a: number, b: number, c: number): V3 => add(p[1], add(add(mul(x, a * r), mul(u, b * r)), mul(d, c * r)));
    s.ell(P(0, 0.28, 0.1), [0.82 * r, 0.72 * r, 0.8 * r], { k: 0.03 });
    s.tube([P(0, 0.05, 0.5), P(0, 0.0, 1.15), P(0, 0.22, 1.45)], [0.5 * r, 0.3 * r, 0.2 * r], { k: 0.02 });
    s.tube([P(0, -0.35, 0.4), P(0, -0.5, 0.95), P(0, -0.42, 1.25)], [0.4 * r, 0.2 * r, 0.13 * r], { k: 0.015 });
    for (const e of SIDES) {
      s.tube([P(e * 0.2, -0.12, 1.2), P(e * 0.42, -0.2, 0.75), P(e * 0.62, -0.05, 0.3)], [0.1 * r, 0.12 * r, 0.08 * r], { k: 0.01 });
      s.ball(P(e * 0.6, 0.45, 0.42), 0.2 * r, { k: 0.012 });
      s.ball(P(e * 0.74, 0.45, 0.5), 0.11 * r, { k: 0.002 });
      s.tube([P(e * 0.35, 0.82, 0.45), P(e * 0.66, 0.74, 0.3), P(e * 0.82, 0.5, 0.05)], [0.08 * r, 0.12 * r, 0.06 * r], { k: 0.01 });
      // breast fin with ribs
      for (let i = 0; i < 5; i++) s.tube([P(e * 0.7, -0.3, -0.5 - i * 0.07), P(e * (1.25 + 0.05 * i), -0.62 + i * 0.12, -0.8 - i * 0.16), P(e * (1.6 + 0.02 * i), -0.8 + i * 0.22, -1.0 - i * 0.28)], [0.2 * r, 0.17 * r, 0.07 * r], { k: 0.008, squash: [u, 0.55] });
    }
    // comb along the back, forked tail
    for (let i = 3; i < N - 5; i++) { const q = p[i], n = add(mul(u, 1), mul(d, -0.2)); s.tube([add(q, mul(n, w(i / N) * 0.8)), add(q, mul(norm(add(n, mul(d, -0.5))), w(i / N) * 1.35 + 0.02))], [0.16 * r, 0.05 * r], { k: 0.006 }); }
    const e0 = p[N], t = norm(sub(p[N], p[N - 3]));
    for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([e0, add(e0, add(mul(t, r * (0.5 + i * 0.16)), mul(x, e * r * (0.75 - i * 0.2)))), add(e0, add(mul(t, r * (0.85 + i * 0.3)), mul(x, e * r * (1.35 - i * 0.38))))], [0.17 * r, 0.2 * r, 0.07 * r], { k: 0.01 });
  }, cell, 0.8);
}
/** urn lying with its mouth toward +z, water running out */
function urn(s: Sculpt, p: V3, r: number) {
  s.at({ pos: p, rx: 90 }, () => s.piece(() => {
    s.shape((x, y, z) => {
      const q = Math.hypot(x, z), t = (y + r * 1.7) / (r * 2.7);
      const R = r * (t < 0 ? 0.3 : t < 0.55 ? 0.55 + 0.48 * Math.sin((t / 0.55) * 1.57) : t < 0.86 ? 1.03 - 0.52 * ((t - 0.55) / 0.31) ** 1.5 : t < 0.93 ? 0.5 + (t - 0.86) * 3 : 0.72);
      return Math.max((q - R) * 0.7, y - r, -y - r * 1.7);
    }, [0, -r * 0.35, 0], r * 1.8, { k: 0.01 });
    s.drum([0, r * 0.5, 0], [0, r * 1.3, 0], r * 0.42, { cut: true, k: 0.01 });
    for (const y of [-r * 0.1, -r * 0.35]) s.ring([0, y, 0], r * 0.98, r * 0.045, [0, 1, 0], { k: 0.004 });
  }, 0.034));
}
type Pose = Parameters<typeof figure>[2];
/** cloth hanging over the front edge of the block in a cascade: x0..x1 at height y, down to `low` */
const cascade = (s: Sculpt, cell: number, x0: number, x1: number, y: number, z: number, low: number, seed: number, folds = 6) => cloth(s, cell, 1, [
  [0, 0.33, 0.67, 1].map((t): V3 => [x0 + (x1 - x0) * t, y + 0.03 * Math.sin(t * 7 + seed), z - 0.12]),
  [0, 0.33, 0.67, 1].map((t): V3 => [x0 + (x1 - x0) * (t * 1.04 - 0.02), y - 0.04 + 0.03 * Math.sin(t * 7 + seed), z + 0.03]),
  [0, 0.33, 0.67, 1].map((t): V3 => [x0 + (x1 - x0) * (t * 1.1 - 0.05), (y + low) / 2, z + 0.06]),
  [0, 0.33, 0.67, 1].map((t): V3 => [x0 + (x1 - x0) * (t * 1.2 - 0.1), low + 0.06 * Math.cos(t * 5 + seed), z + 0.07]),
], { folds, amp: 0.05, top: 0.8, seed, hem: 0.06, drift: 0.8 });
/**
 * sleeve of cloth round a lying thigh from p to q: rails run round the limb, so that the folds cross it and hang to the front.
 * r = distance from the bone, low = how far the front edge hangs below it
 */
const thighWrap = (s: Sculpt, cell: number, p: V3, q: V3, r: number, low: [number, number], seed: number, folds = 8) => {
  const ring = (t: number): V3[] => { const c = lerp(p, q, t), d = low[0] + (low[1] - low[0]) * t; return [add(c, [0, r * 0.3, -r]), add(c, [0, r, -r * 0.4]), add(c, [0, r * 0.95, r * 0.45]), add(c, [0, r * 0.1, r * 1.05]), add(c, [0, -d, r * 1.15])]; };
  // columns along the thigh, rows round it
  const rings = [0, 0.33, 0.67, 1].map(ring);
  cloth(s, cell, 1, [0, 1, 2, 3, 4].map((k) => rings.map((g) => g[k])), { folds, amp: 0.05, top: 0.55, seed, hem: 0.05, drift: 1.5 });
};
/** old river god sitting on the block, legs toward side sg: the nearer leg stretched out, the far knee drawn up */
function riverGod(s: Sculpt, sg: 1 | -1, o: Pose, seed = 5) {
  const cell = 0.045, O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const near = O(0.8, -0.03, 0.22), far = O(0.62, 0.0, -0.08);
  figure(s, cell, {
    dress: 'nude', muscle: 1.7, girth: 1.16, headScale: 1.12, age: 0.6, hair: 'curly', beard: 'curly', hat: 'laurel', locks: { vol: 1.7 }, traits: { brow: 1.1, nose: 1.1 },
    pelvis: [0, 0.27, 0.02], side: -sg * 20, lean: -2, twist: sg * 12, head: { yaw: -sg * 46, pitch: 4, tilt: -sg * 2 }, toes: 4,
    footL: sg < 0 ? near : far, footR: sg < 0 ? far : near, kneeL: sg < 0 ? O(0.2, 1, 0.6) : O(-0.1, 1, 0), kneeR: sg < 0 ? O(-0.1, 1, 0) : O(0.2, 1, 0.6), ...o,
  }, ({ j }) => {
    const K = sg < 0 ? j.kneeL : j.kneeR, P: V3 = [j.pelvis[0], j.pelvis[1], j.pelvis[2] + 0.02];
    thighWrap(s, cell, add(P, O(-0.06, 0.02, 0.05)), lerp(P, K, 0.74), 0.135, [0.3, 0.14], seed, 9);
    // the part drawn up over the lap to the far hip
    cloth(s, cell, sg, [
      [[-0.19, 0.3, -0.06], [-0.13, 0.36, 0.06], [0.0, 0.38, 0.1], [0.16, 0.4, 0.03], [0.26, 0.42, -0.08]],
      [[-0.2, 0.2, 0.06], [-0.13, 0.24, 0.16], [0.02, 0.28, 0.19], [0.2, 0.32, 0.12], [0.32, 0.34, 0.02]],
      [[-0.19, 0.08, 0.12], [-0.12, 0.08, 0.22], [0.04, 0.12, 0.26], [0.22, 0.18, 0.24], [0.36, 0.2, 0.16]],
    ], { folds: 7, amp: 0.045, top: 0.8, seed: seed + 5, drift: 2 });
    cascade(s, cell, sg * 0.02, sg * 0.42, 0.26, 0.26, -0.12, seed + 2, 5);
  });
}
/** young river goddess leaning over to the god; the far knee comes forward under the cloth, the other leg is stretched out bare */
function riverMaid(s: Sculpt, sg: 1 | -1, o: Pose, seed: number) {
  const cell = 0.045, O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const long = O(0.86, -0.06, 0.12), tuck = O(-0.06, -0.02, 0.24);
  figure(s, cell, {
    female: true, headScale: 1.1, hair: 'bun', locks: { vol: 1.5 }, traits: { lips: 1.1, smile: 0.3, hollow: -0.6, brow: 0.4 }, pelvis: [0, 0.27, 0], side: -sg * 27, lean: 8, twist: sg * 6, head: { yaw: -sg * 62, pitch: 4, tilt: sg * 4 }, toes: 3,
    footL: sg > 0 ? long : tuck, footR: sg > 0 ? tuck : long, kneeL: sg > 0 ? O(0.2, 1, 0.4) : O(0.1, 0.5, 1), kneeR: sg > 0 ? O(0.1, 0.5, 1) : O(0.2, 1, 0.4), ...o,
  }, ({ j }) => {
    const [L, Q] = sg > 0 ? [j.kneeL, j.kneeR] : [j.kneeR, j.kneeL], P = j.pelvis, H = sg > 0 ? j.handL : j.handR, E = sg > 0 ? j.elbowL : j.elbowR;
    const q = (p: V3, x: number, y: number, z: number): V3 => [p[0] * sg + x, p[1] + y, p[2] + z];
    // lap cloth: over both hips, round the forward knee and down before the block
    cloth(s, cell, sg, [
      [q(P, -0.19, 0.0, -0.06), q(P, -0.12, 0.13, -0.02), q(P, 0.0, 0.16, 0.02), q(lerp(P, L, 0.3), 0, 0.14, -0.02), q(lerp(P, L, 0.5), 0.02, 0.1, -0.06)],
      [q(Q, -0.16, 0.0, -0.14), q(Q, -0.1, 0.12, -0.04), q(Q, 0.02, 0.13, 0.0), q(Q, 0.16, 0.07, -0.06), q(lerp(P, L, 0.5), 0.04, 0.02, 0.1)],
      [q(Q, -0.18, -0.14, 0.03), q(Q, -0.09, 0.0, 0.12), q(Q, 0.03, 0.01, 0.13), q(Q, 0.17, -0.08, 0.08), q(lerp(P, L, 0.5), 0.05, -0.14, 0.15)],
      [q(Q, -0.2, -0.34, 0.02), q(Q, -0.1, -0.3, 0.1), q(Q, 0.04, -0.3, 0.11), q(Q, 0.2, -0.34, 0.07), q(lerp(P, L, 0.5), 0.1, -0.34, 0.16)],
    ], { folds: 9, amp: 0.05, top: 0.8, seed, hem: 0.05, drift: 2.6 });
    roll(s, sg, [[-0.18, 0.3, -0.08], [-0.13, 0.4, 0.0], [0.0, 0.42, 0.07], [0.14, 0.41, 0.04], [0.24, 0.36, -0.04]], 0.034, seed);
    // scarf over the stretched arm, hanging in loops on both sides of it
    const W = lerp(E, H, 0.62);
    for (const z of [0.07, -0.06]) cloth(s, cell, sg, [
      [q(E, -0.02, 0.055, z * 0.3), q(lerp(E, W, 0.5), 0, 0.055, z * 0.3), q(W, 0.05, 0.05, z * 0.3)],
      [q(E, -0.04, -0.1, z), q(lerp(E, W, 0.5), 0, -0.12, z * 1.2), q(W, 0.06, -0.09, z)],
      [q(E, -0.02, -0.26, z), q(lerp(E, W, 0.5), 0.02, z > 0 ? -0.36 : -0.5, z * 1.3), q(W, 0.08, -0.26, z)],
    ], { folds: 5, amp: 0.045, top: 0.7, seed: seed + 3 + z * 20, hem: 0.05, clear: 0.01 });
  });
}
/** stepped marble bench of the group */
const bench = (s: Sculpt) => {
  s.stack([{ w: 5.3, d: 1.5, h: 0.12 }], 0);
  s.piece(() => {
    s.slab([0.0, 0.34, -0.12], [2.9, 0.46, 1.1], 0.015, { k: 0.004 });
    s.slab([0.0, 0.59, -0.12], [3.0, 0.07, 1.18], 0.015, { k: 0.004 });
    s.slab([0.0, 0.15, -0.12], [3.0, 0.07, 1.18], 0.015, { k: 0.004 });
  }, 0.05);
};
/** jug lying on the bench with its mouth to the front and one handle */
function jug(s: Sculpt, x: number, e: 1 | -1) {
  urn(s, [x, 0.92, 0.3], 0.3);
  s.piece(() => s.tube(spline([[x + e * 0.2, 1.1, 0.34], [x + e * 0.36, 1.18, 0.3], [x + e * 0.4, 1.05, 0.14], [x + e * 0.27, 0.98, 0.02]], 4), 0.045, { k: 0.02 }), 0.034);
}
function riversFront(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 46000; s.farTris = 2600;
  bench(s);
  jug(s, 0.02, 1);
  s.at({ pos: [-0.72, 0.34, 0.02], scale: 1.94 }, () => {
    const g: V3 = [-0.47, 0.55, 0.16], d = norm([0.8, 0.46, -0.32] as V3);
    riverGod(s, -1, { handR: g, elbowR: [-0.5, 0.5, -1], holdR: d, gripRadius: 0.024, handL: [0.5, 0.47, 0.1], elbowL: [0.7, -0.1, -0.6], palmL: { palm: [0, -1, 0.2], dir: [0.7, -0.4, 0.5], curl: 0.7 } });
    // rudder oar resting on the raised knee, its blade beside the head
    s.piece(() => {
      const on = (t: number) => add(g, mul(d, t));
      s.limb(on(-0.28), on(0.5), 0.022, 0.025, { k: 0.004 });
      s.tube([on(-0.33), on(-0.28), on(-0.24)], [0.04, 0.036, 0.024], { k: 0.006 });
      s.tube([on(0.36), on(0.5), on(0.72), on(0.8)], [0.03, 0.085, 0.09, 0.08], { k: 0.008, squash: [[-0.3, 0, -1], 0.3] });
    }, 0.042);
  });
  s.at({ pos: [0.98, 0.34, 0.02], scale: 1.88 }, () => riverMaid(s, 1, { handL: [0.42, 0.47, 0.3], elbowL: [0.6, -0.3, -0.7], palmL: { palm: [-0.1, 1, 0.5], dir: [0.8, -0.35, 0.5], curl: 0.45 }, handR: [-0.6, 0.66, -0.34], elbowR: [-0.6, -0.2, -1], palmR: { palm: [0, 0, -1], dir: [-1, -0.2, 0], curl: 0.4 } }, 4));
}
function riversBack(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 46000; s.farTris = 2600;
  bench(s);
  jug(s, -0.02, -1);
  s.at({ pos: [0.76, 0.34, 0.02], scale: 1.94 }, () => riverGod(s, 1, { age: 0.35, beard: 'full', handL: [0.45, 0.52, 0.16], elbowL: [0.5, 0.5, -1], palmL: { palm: [0, -1, 0], dir: [0.8, -0.4, 0.4], curl: 0.5 }, handR: [-0.5, 0.47, 0.1], elbowR: [-0.7, -0.1, -0.6], palmR: { palm: [0, -1, 0.2], dir: [-0.7, -0.4, 0.5], curl: 0.7 }, head: { yaw: -30, pitch: 6 } }, 8));
  s.at({ pos: [-0.98, 0.34, 0.02], scale: 1.88 }, () => riverMaid(s, -1, { handR: [-0.38, 0.62, 0.32], elbowR: [-0.7, -0.6, -0.4], palmR: { palm: [0.2, 0.6, 0.8], dir: [-0.6, 0.6, 0.4], curl: 0.4 }, handL: [0.4, 0.44, 0.34], elbowL: [0.6, -0.6, -0.5], palmL: { palm: [0.5, -0.4, -0.7], dir: [0.75, 0.3, 0.3], curl: 0.35 }, head: { yaw: 36, pitch: 8 } }, 7));
}
/** boy riding a dolphin that rears its tail behind him; `e` = side it looks to, `spear` = trident in his hand */
function dolphinBoy(s: Sculpt, e: 1 | -1, spear: boolean) {
  s.tone = 'marble'; s.nearTris = 24000; s.farTris = 1100;
  s.lathe([[0.62, 0], [0.62, 0.05], [0.5, 0.09], [0.42, 0.12]], 'marble', 20);
  s.piece(() => {
    dolphin(s, ([[0.5, 0.26, 0.26], [0.2, 0.3, 0.2], [-0.18, 0.34, 0.02], [-0.44, 0.52, -0.16], [-0.42, 0.9, -0.26], [-0.2, 1.16, -0.24]] as V3[]).map(([x, y, z]): V3 => [x * e, y, z]), 0.25, 0.026);
    for (let i = 0; i < 9; i++) { const a = i * 0.7; s.tube([[Math.sin(a) * 0.2, 0.08, Math.cos(a) * 0.2], [Math.sin(a) * 0.42, 0.18, Math.cos(a) * 0.4], [Math.sin(a + 0.3) * 0.5, 0.1, Math.cos(a + 0.3) * 0.46]], [0.08, 0.07, 0.04], { k: 0.03 }); }
  }, 0.042);
  s.piece(() => {
    for (let i = 0; i < 9; i++) { const a = (-70 + i * 17) / 57.3, r = 0.52 + 0.03 * Math.sin(i * 2); s.tube([[0, 0.12, -0.3], [Math.sin(a) * r * 0.6, 0.12 + Math.cos(a) * r * 0.6, -0.42], [Math.sin(a) * r, 0.12 + Math.cos(a) * r, -0.36]], [0.045, 0.075, 0.07], { k: 0.012, squash: [[0, 0, 1], 0.6] }); }
    s.tube(Array.from({ length: 16 }, (_, i): V3 => { const a = i * 0.55, r = 0.2 * (1 - i / 19); return [e * (0.52 - Math.cos(a) * r), 0.3 + Math.sin(a) * r, 0.0 - i * 0.004]; }), 0.05, { k: 0.01 });
  }, 0.036);
  s.at({ pos: [e * -0.02, 0.06, 0.05], ry: e * 38, scale: 1.05 }, () => {
    const j = s.piece(() => putto(s, {
      girth: 1.2, locks: { vol: 1.2 }, pelvis: [0, 0.62, 0], lean: 10, side: e * 6, footL: [0.26, 0.2, 0.22], footR: [-0.26, 0.2, 0.22], kneeL: [0.7, 0.4, 1], kneeR: [-0.7, 0.4, 1], head: { yaw: e * 14, pitch: 6 },
      ...(spear ? { handL: [0.34, 1.0, 0.24], elbowL: [1, -0.3, 0], holdL: [0, 1, 0.05], handR: [-0.2, 0.72, 0.32] } : e > 0 ? { handL: [0.5, 1.02, 0.3], elbowL: [0.4, -1, 0], palmL: { palm: [0, -1, 0], dir: [0.8, 0.1, 0.5], curl: 0.3 }, handR: [-0.16, 0.72, 0.34] } : { handR: [-0.5, 1.02, 0.3], elbowR: [-0.4, -1, 0], palmR: { palm: [0, -1, 0], dir: [-0.8, 0.1, 0.5], curl: 0.3 }, handL: [0.16, 0.72, 0.34] }),
    }), 0.03);
    if (spear) s.piece(() => { const g = j.gripL; s.limb(add(g, [0, -0.6, -0.03]), add(g, [0, 0.5, 0.03]), 0.02, 0.018, { k: 0.003 }); for (const q of [-1, 0, 1]) s.tube([add(g, [0, 0.48, 0.03]), add(g, [q * 0.07, 0.54, 0.03]), add(g, [q * 0.07, 0.68, 0.035])], [0.02, 0.018, 0.01], { k: 0.004 }); }, 0.026);
  });
}

const B = 'context-1131';
const w = { place: 'Parlament', year: '1902', photo: 'parlament-athene', wall: B };
export default works(
  { ...w, id: 'parlament-athene', name: 'Pallas Athene', artist: 'Carl Kundmann', about: 'The goddess of wisdom stands before the Parliament with a spear in her left hand and a gilt Victory on her right. Theophil Hansen designed the fountain; the figures were carved after his death.', x: -783.23, z: -206.92, y: 10.05, facing: bearing(78.8), close: [2.8, 7.5], build: athena },
  { ...w, id: 'parlament-vollzug', name: 'Executive power', artist: 'Josef Tautenhayn', year: '1900', about: 'Seated woman with the sword, beside the column of Pallas Athene.', x: -783.55, z: -205.33, y: 5, facing: bearing(14), fixed: true, build: (s: Sculpt) => power(s, true) },
  { ...w, id: 'parlament-gesetz', name: 'Legislative power', artist: 'Josef Tautenhayn', year: '1900', about: 'Seated woman with the tablet of the law, beside the column of Pallas Athene.', x: -782.92, z: -208.51, y: 5, facing: bearing(143), fixed: true, build: (s: Sculpt) => power(s, false) },
  { ...w, id: 'parlament-donau-inn', name: 'Danube and Inn', artist: 'Hugo Haerdtl', about: 'River gods of the Pallas Athene fountain, leaning on one urn.', x: -780.98, z: -206.47, y: 2.69, facing: bearing(78.8), fixed: true, build: riversFront },
  { ...w, id: 'parlament-elbe-moldau', name: 'Elbe and Moldau', artist: 'Hugo Haerdtl', about: 'River gods on the back of the Pallas Athene fountain.', x: -785.49, z: -207.36, y: 2.69, facing: bearing(258.8), fixed: true, build: riversBack },
  { ...w, id: 'parlament-delphin-sued', name: 'Boy on a dolphin', artist: 'Hugo Haerdtl', about: 'Over the side shells of the Pallas Athene fountain.', x: -783.79, z: -204.07, y: 2.5, facing: bearing(348.8), fixed: true, build: (s: Sculpt) => dolphinBoy(s, 1, false) },
  { ...w, id: 'parlament-delphin-nord', name: 'Boy on a dolphin', artist: 'Hugo Haerdtl', about: 'Over the side shells of the Pallas Athene fountain.', x: -782.67, z: -209.76, y: 2.5, facing: bearing(168.8), fixed: true, build: (s: Sculpt) => dolphinBoy(s, -1, true) },
);
