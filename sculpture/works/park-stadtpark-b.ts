import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { letter } from '../letters.ts';
import { D2R, SIDES, TAU, buttons, fruits, lionMask, necktie, pose, ribbonWall, saw, say, coat, crease, legOf, man, mass, revers, rock, shoe, sleeve, trousers, veil, vest, type Ctx, type V2 } from './park-lib.ts';

/** Second part of the Stadtpark. */
const STAND: HumanOpt = { muscle: 0, hair: 'none', handL: [0.34, 0.92, 0], handR: [-0.34, 0.92, 0] };
/** short full beard and moustache by hand, run inside c.f; `long` below the chin */
export function beard(c: Ctx, o: { long?: number; wide?: number; point?: number; n?: number } = {}) {
  const { s, H } = c, L = o.long ?? 0.03, w = o.wide ?? 1;
  s.ell(H(0, -0.1 - L * 0.3, 0.06), [0.05 * w, 0.036 + L * 0.7, 0.04], { k: 0.012 });
  for (const q of SIDES) {
    s.tube([H(q * 0.07, -0.03, 0.008), H(q * 0.064 * w, -0.068, 0.03), H(q * 0.042 * w, -0.1, 0.055)], [0.01, 0.016, 0.02], { k: 0.01 });
    for (let i = 0; i < (o.n ?? 6); i++) { const u = i / (o.n ?? 6); s.tube(spline([H(q * (0.068 - 0.05 * u) * w, -0.05 - 0.02 * u, 0.028 + 0.066 * u), H(q * (0.056 - 0.042 * u) * w, -0.095 - 0.01 * u, 0.056 + 0.04 * u), H(q * (0.036 - 0.028 * u) * w * (1 - (o.point ?? 0.3)), -0.125 - L, 0.072 + 0.016 * u)], 3), [0.006, 0.008, 0.009, 0.0085, 0.007, 0.005, 0.003], { k: 0.004 }); }
    for (const e of [0, 0.007]) s.tube(spline([H(q * 0.004, -0.051 - e, 0.104), H(q * 0.024, -0.058 - e, 0.101), H(q * 0.044, -0.076 - e, 0.084)], 3), [0.006, 0.0085, 0.0095, 0.009, 0.0075, 0.005, 0.003], { k: 0.003 });
  }
}

function schindler(s: Sculpt) {
  const m = '#e9e6de', M = '#f1eee6';
  s.nearTris = 58000; s.farTris = 4500;
  s.stack([{ w: 2.15, d: 2.0, h: 0.22, m: '#cfccc3' }, { w: 1.56, d: 1.62, h: 0.2, m }, { w: 1.44, d: 1.5, h: 0.05, m }, { w: 1.4, d: 1.46, w2: 1.16, d2: 1.22, h: 0.09, m }], 0);
  s.stack([{ w: 1.12, d: 1.18, h: 0.44, m }], 0.56);
  s.block([0, 1.05, 0], [1.2, 0.1, 1.26], m);
  letter(s, 'J.E SCHINDLER', [0.02, 0.78, 0.592], 0.135, 0.9, m, { face: 'roman', depth: 0.018 });
  s.tone = M;
  s.at({ pos: [0.0, 1.08, 0.0] }, () => {
    s.piece(() => {
      rock(s, [0.02, 0.34, -0.14], [0.54, 0.6, 0.44], { seed: 3, rough: 0.018 });
      rock(s, [0.3, 0.42, 0.06], [0.34, 0.56, 0.4], { seed: 8, rough: 0.016 });
      rock(s, [0.34, 0.9, -0.3], [0.32, 0.66, 0.24], { seed: 5, rough: 0.016 });
      rock(s, [0.05, 0.02, 0.18], [0.54, 0.1, 0.44], { seed: 2, rough: 0.012 });
    }, 0.03);
    man(s, 1.24, {
      ...STAND, headScale: 1.08, girth: 1.02, pelvis: [0, 0.72, -0.1], lean: -3, twist: 8, head: { yaw: -22, pitch: 6, tilt: -2 }, age: 0.35, traits: { nose: 1.1, hook: 0.1, hollow: 0, brow: 1.05, frown: 0.3, eyes: 0.95 },
      footR: [-0.17, 0.09, 0.24], kneeR: [-0.2, 0.35, 1], footL: [0.06, 0.36, 0.5], kneeL: [0.22, 0.6, 1], toes: 8, level: 0.5,
      handR: [-0.13, 0.9, 0.2], elbowR: [-1, -0.25, -0.2], palmR: { palm: [0.2, -0.9, 0.2], dir: [0.75, -0.3, 0.5], curl: 0.55, spread: 0.15 },
      handL: [0.48, 0.9, 0.08], elbowL: [0.8, 0.45, -0.3], palmL: { palm: [-0.5, -0.4, -0.7], dir: [0.12, -0.95, 0.2], curl: 0.4, spread: 0.15 },
    }, (c) => {
      const { j, T } = c;
      vest(c, { w: 0.178, low: 0.0 });
      trousers(c, { r: 0.078, end: 0.2, hem: 0.06 });
      for (const sg of SIDES) { const [K, F] = legOf(j, sg); s.limb(lerp(K, F, 0.45), lerp(K, F, 0.97), 0.052, 0.044, { k: 0.01 }); shoe(c, sg, { toe: 8 }); sleeve(c, sg, 0.064, { amp: 0.018, folds: 6, end: 1.82 }); }
      const G = coat(c, { w: 0.2, waist: 0.2, front: [36, 34, 44, 60], hem: 0.5, at: [0, 0, -0.12], flare: 0.27, folds: 7, amp: 0.028, seed: 5 });
      // working coat over the thighs: long over the right knee, thrown up over the left thigh
      veil(s, [
        [T(-0.2, 0.08, 0.02), T(-0.1, 0.05, 0.15), T(0.06, 0.05, 0.15), T(0.19, 0.08, 0.05)],
        [[-0.3, 0.78, 0.12], [-0.17, 0.84, 0.28], [0.06, 0.84, 0.26], [0.3, 0.8, 0.1]],
        [[-0.34, 0.6, 0.26], [-0.2, 0.68, 0.46], [0.04, 0.78, 0.34], [0.36, 0.7, 0.18]],
        [[-0.36, 0.32, 0.22], [-0.22, 0.3, 0.45], [-0.03, 0.52, 0.42], [0.4, 0.58, 0.2]],
        [[-0.34, 0.16, 0.16], [-0.24, 0.14, 0.38], [-0.08, 0.34, 0.4], [0.42, 0.5, 0.16]],
      ], { folds: 7, amp: 0.035, top: 0.5, drift: 1.2, seed: 14, thick: 0.036, clear: 0.004 }, 0.02 * 1.24);
      c.p(() => {
        revers(c, G, { y: 0.12, w: 0.075, notch: 0.24 });
        // soft collar and flowing cravat
        s.ring(T(0, 0.565, 0.004), 0.06, 0.02, sub(T(0, 1, 0.18), T(0, 0, 0)), { k: 0.004 });
        for (const q of SIDES) {
          s.sheet([[T(q * 0.012, 0.6, 0.08), T(q * 0.055, 0.61, 0.045)], [T(q * 0.045, 0.53, 0.115), T(q * 0.09, 0.55, 0.07)]], 0.014, { k: 0.004 });
          s.ell(T(q * 0.036, 0.515, 0.13), [0.038, 0.024, 0.017], { k: 0.005, rz: q * -14 });
          s.tube([T(q * 0.008, 0.51, 0.135), T(q * 0.028, 0.46, 0.15), T(q * 0.05, 0.4, 0.155)], [0.012, 0.022, 0.024], { k: 0.005, folds: { n: 4, amp: 0.004 } } as never);
        }
        s.ball(T(0, 0.52, 0.14), 0.019, { k: 0.004 });
        buttons(c, 0.005, 0.42, 0.005, 0.12, 6, 0.0115);
        for (const [y, r] of [[0.22, 0.012], [0.15, 0.013], [0.09, 0.013]]) crease(c, [[-0.13, y + 0.03], [-0.04, y], [0.05, y + 0.005], [0.13, y + 0.03]], r);
        // bunch of field flowers in the right hand
        const g = add(j.handR, [0.07, -0.01, 0.07]);
        for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.012 + 0.0028 * i, e = add(g, [0.1 + 0.05 * Math.sin(i * 1.7), 0.02 + Math.sin(a) * r, Math.cos(a) * r + 0.02]); s.tube([g, lerp(g, e, 0.6), e], 0.0065, { k: 0.004 }); s.ball(e, 0.015 + 0.004 * (i % 3), { k: 0.004 }); s.ball(add(e, [0.012, 0.01, 0.008]), 0.011, { k: 0.003 }); }
      });
      c.f(() => {
        mass(c, { brow: 0.6, temple: 0.6, thick: (t, u) => 0.01 + 0.012 * Math.max(0, Math.sin((t - 30) * Math.PI / 130)) - 0.003 * Math.abs(u), strands: 13, fine: 0.0018, locks: 5, deep: 0.004, sweep: 0.5, wave: 0.5, nape: -0.9, burns: -0.5, edge: 0.14 });
        beard(c, { long: 0.022, point: 0.35 });
      });
    }, 0.0155);
  });
}
// ------------------------------------------------------------------ Zelinka
/** toga-like cloak thrown round a bust from the own right shoulder over the breast to the left */
export const swathe = (c: Ctx, o: { amp?: number; folds?: number; seed?: number; drop?: number } = {}) => {
  const { s, T } = c, d = o.drop ?? 0;
  s.detail(() => drape(s, [
    [T(-0.1, 0.57, -0.1), T(-0.2, 0.42, -0.16), T(-0.25, 0.15, -0.1)],
    [T(-0.15, 0.575, -0.02), T(-0.275, 0.4, -0.02), T(-0.27, 0.08, 0.0)],
    [T(-0.14, 0.52, 0.09), T(-0.23, 0.32, 0.13), T(-0.17, 0.04, 0.13)],
    [T(-0.05, 0.4 - d, 0.165), T(-0.1, 0.24 - d, 0.2), T(-0.04, 0.05, 0.18)],
    [T(0.07, 0.35 - d, 0.17), T(0.06, 0.22 - d, 0.205), T(0.09, 0.1, 0.18)],
    [T(0.17, 0.42 - d * 0.5, 0.12), T(0.2, 0.3 - d * 0.5, 0.14), T(0.2, 0.18, 0.13)],
    [T(0.23, 0.5, 0.01), T(0.285, 0.42, 0.02), T(0.29, 0.3, 0.03)],
    [T(0.15, 0.55, -0.09), T(0.22, 0.42, -0.14), T(0.24, 0.26, -0.12)],
  ], { folds: o.folds ?? 5, amp: o.amp ?? 0.045, top: 0.85, drift: 0.4, seed: o.seed ?? 3, thick: 0.045, clear: 0.004, fall: 0.2 }), 0.014 * s.scale, 0.8);
};
function zelinka(s: Sculpt) {
  const R = 'redGranite', B = '#6fa392', D = '#55766a';
  s.nearTris = 64000; s.farTris = 5000;
  const oct = (w: number, c: number): V2[] => [[w - c, w], [w, w - c], [w, c - w], [w - c, -w], [c - w, -w], [-w, c - w], [-w, w - c], [c - w, w]];
  const tone = '#b07a68'; void R;
  s.frustum(oct(1.0, 0.02), oct(1.0, 0.02), 0, 0.14, tone);
  s.frustum(oct(0.76, 0.02), oct(0.76, 0.02), 0.14, 0.5, tone);
  for (const [w, w2, y0, y1] of [[0.68, 0.68, 0.5, 0.54], [0.68, 0.585, 0.54, 0.64], [0.55, 0.55, 0.64, 1.0], [0.57, 0.6, 1.0, 1.05], [0.62, 0.62, 1.05, 1.1], [0.62, 0.56, 1.1, 1.13]] as const) s.frustum(oct(w, 0.19), oct(w2, 0.19 * (w2 / w)), y0, y1, tone);
  // bronze pillar, round with a flaring foot
  s.lathe([[0.4, 1.13], [0.4, 1.18], [0.37, 1.2], [0.385, 1.235], [0.34, 1.27], [0.315, 1.34], [0.295, 1.5], [0.285, 1.8], [0.285, 2.12], [0.31, 2.15], [0.31, 2.18], [0.33, 2.2], [0.35, 2.27], [0.36, 2.3], [0.41, 2.34], [0.425, 2.36], [0.425, 2.4], [0.3, 2.43], [0.3, 2.48], [0.275, 2.5], [0.275, 2.58], [0.2, 2.6]], D, 40);
  s.tone = D;
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; s.block([Math.sin(a) * 0.335, 2.225, Math.cos(a) * 0.335], [0.026, 0.03, 0.02], D, { ry: a / D2R }); }
  for (const t of [0, 180]) s.at({ ry: t }, () => {
    // cartouche with its scrolled frame, a lion's mask below
    s.piece(() => {
      const at = (x: number, y: number, d = 0): V3 => { const q = x / 0.29; return [Math.sin(q) * (0.29 + d), y, Math.cos(q) * (0.29 + d)]; };
      const oval = (a: number, b: number, d: number) => Array.from({ length: 25 }, (_, i) => at(Math.sin((i / 24) * TAU) * a, 1.83 + Math.cos((i / 24) * TAU) * b, d));
      s.tube(oval(0.145, 0.19, 0.012), 0.016, { k: 0.004 }); s.tube(oval(0.172, 0.222, 0.004), 0.013, { k: 0.004 });
      for (const q of SIDES) {
        s.tube(spline([at(q * 0.02, 2.1, 0.02), at(q * 0.09, 2.09, 0.03), at(q * 0.13, 2.04, 0.03), at(q * 0.1, 2.0, 0.03)], 4), 0.017, { k: 0.005 });
        s.tube(spline([at(q * 0.21, 2.02, 0.02), at(q * 0.2, 1.9, 0.02), at(q * 0.225, 1.76, 0.02), at(q * 0.2, 1.62, 0.03), at(q * 0.15, 1.58, 0.03), at(q * 0.17, 1.64, 0.035)], 4), 0.015, { k: 0.005 });
        s.tube(spline([at(q * 0.06, 1.44, 0.04), at(q * 0.13, 1.4, 0.05), at(q * 0.19, 1.45, 0.05), at(q * 0.17, 1.52, 0.04), at(q * 0.13, 1.49, 0.05)], 4), 0.015, { k: 0.005 });
      }
      s.ell(at(0, 2.1, 0.03), [0.03, 0.045, 0.03], { k: 0.01 });
      lionMask(s, at(0, 1.5, 0.02), 0.085);
      s.tube([at(-0.1, 1.33, 0.02), at(0, 1.3, 0.03), at(0.1, 1.33, 0.02)], 0.012, { k: 0.004 });
    }, 0.0105);
    for (const [str, y, h, wd] of [['DEM ANDENKEN', 1.955, 0.022, 0.15], ['Dr ANDREAS ZELINKA', 1.905, 0.028, 0.235], ['BÜRGERMEISTERS', 1.86, 0.024, 0.18], ['DER STADT WIEN', 1.82, 0.024, 0.19], ['1861-1868', 1.75, 0.026, 0.13]] as const) say(s, str.toUpperCase(), [0, y, 0.296], h, -wd, '#d9a441', { depth: 0.004, bend: 0.292 });
  });
  // at either side a child above a rope of fruit and flowers reaching the ground
  for (const t of [68, 248, 112, 292]) s.at({ ry: t }, () => {
    if (t === 68 || t === 248) pose(s, { p: [0, 1.86, 0.36], up: [0, 1, 0.12], front: [0, 0, 1], k: 0.42, child: true, hair: 'curly', head: { yaw: -20, pitch: 14 }, handL: [0.07, 1.98, 0.44], elbowL: [1, -0.4, 0.2], handR: [-0.08, 1.93, 0.45], elbowR: [-1, -0.4, 0.2], footL: [0.05, 1.62, 0.4], footR: [-0.05, 1.62, 0.4], cell: 0.0125 });
    s.piece(() => fruits(s, t === 68 || t === 248 ? [[0, 1.78, 0.35], [0.03, 1.6, 0.375], [-0.02, 1.4, 0.39], [0.03, 1.22, 0.46]] : [[-0.06, 1.95, 0.32], [0.02, 1.7, 0.33], [-0.03, 1.4, 0.37], [0.0, 1.22, 0.46]], (u) => 0.045 + 0.045 * u, { n: 46, seed: t }), 0.0135);
    s.piece(() => { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.ell([Math.sin(a) * 0.045, 1.185, 0.5 + Math.cos(a) * 0.045], [0.032, 0.05, 0.032], { k: 0.004 }); } }, 0.0125);
  });
  s.tone = B;
  const K = 1.5;
  s.at({ pos: [0, 2.56 - 1.06 * K, -0.02] }, () => man(s, K, {
    ...STAND, headScale: 1.03, girth: 1.04, twist: -4, head: { yaw: -4, pitch: 3 }, age: 0.4, traits: { nose: 1.08, hook: 0.1, hollow: -0.1, long: 1.02, jaw: 1.02, chin: 1.05, brow: 1.0, lips: 0.95 },
  }, (c) => {
    const { T } = c;
    vest(c, { w: 0.18, low: 0.05 });
    const G = coat(c, { w: 0.21, waist: 0.2, front: [30, 24, 18, 18], hem: 0.8, flare: 0.22, folds: 5, amp: 0.008, clear: false });
    c.p(() => {
      revers(c, G, { y: 0.24, w: 0.08, notch: 0.2 });
      for (const h of [0.545, 0.57, 0.595]) s.ring(T(0, h, 0.004), 0.06, 0.018, sub(T(0, 1, 0.16), T(0, 0, 0)), { k: 0.006 });
      for (const q of SIDES) s.sheet([[T(q * 0.02, 0.615, 0.078), T(q * 0.055, 0.63, 0.045)], [T(q * 0.018, 0.575, 0.09), T(q * 0.062, 0.58, 0.055)]], 0.011, { k: 0.003 });
      necktie(c, 'cravat', 0.42);
    });
    swathe(c, { amp: 0.05 });
    s.detail(() => s.tube(spline([T(-0.16, 0.555, 0.03), T(-0.1, 0.44, 0.15), T(0.02, 0.36, 0.19), T(0.14, 0.42, 0.15), T(0.2, 0.52, 0.04)], 4), 0.026, { k: 0.014, folds: { n: 4, amp: 0.006, twist: 1 } } as never), 0.014 * K, 0.8);
    c.f(() => mass(c, { brow: 0.52, temple: 0.62, thick: (t, u) => 0.012 + 0.016 * Math.max(0, Math.sin((t - 30) * D2R * 1.3)) + 0.012 * Math.abs(u), strands: 9, fine: 0.0024, locks: 4, deep: 0.009, sweep: 0.5, wave: 1.0, nape: -0.95, burns: -0.7, edge: 0.13 }));
    saw(s, 1.06, { x: 0.27, y: 1.3, deg: 64 });
  }, 0.0145));
}
// ------------------------------------------------------------------ Donauweibchen
function weibchen(s: Sculpt) {
  const m = '#ebe9e3', M = '#f3f1ec', w = 0.36;
  s.nearTris = 60000; s.farTris = 5000;
  s.lathe([[1.62, 0], [1.62, 0.3], [1.58, 0.34], [1.4, 0.34], [1.38, 0.3], [1.38, 0.1]], '#cfccc4', 48);
  s.water(1.39, 0.24);
  s.stack([{ w: 1.0, d: 1.0, h: 0.42, m }, { w: 0.94, d: 0.94, w2: 0.78, d2: 0.78, h: 0.1, m }, { w: 0.72, d: 0.72, h: 1.12, m }, { w: 0.76, d: 0.76, h: 0.05, m }, { w: 0.8, d: 0.8, w2: 1.04, d2: 1.04, h: 0.1, m }, { w: 1.06, d: 1.06, h: 0.07, m }, { w: 0.98, d: 0.98, w2: 0.66, d2: 0.66, h: 0.06, m }, { w: 0.64, d: 0.64, h: 0.14, m }], 0.05);
  s.tone = m;
  for (const t of [0, 90, 180, 270]) s.at({ ry: t }, () => {
    for (const q of SIDES) s.block([q * 0.27, 1.13, w + 0.006], [0.03, 0.9, 0.02], m);
    for (const y of [0.7, 1.57]) s.block([0, y, w + 0.006], [0.57, 0.03, 0.02], m);
    s.lathe([[0.02, 0.62], [0.12, 0.64], [0.3, 0.74], [0.38, 0.84], [0.4, 0.9], [0.4, 0.93], [0.35, 0.93], [0.33, 0.86], [0.1, 0.8]], m, 28, 0, w + 0.24);
    s.water(0.34, 0.9, 0, w + 0.24);
    s.piece(() => { lionMask(s, [0, 1.25, w + 0.01], 0.115); s.tube([[0, 1.2, w + 0.06], [0, 1.195, w + 0.13]], 0.016, { k: 0.004 }); }, 0.0145);
  });
  s.tone = M;
  s.at({ pos: [0, 2.11, 0] }, () => man(s, 1.06, {
    ...STAND, female: true, hair: 'long', locks: { wave: 0.014, ends: -0.24, vol: 1.15 }, headScale: 1.06, side: -5, twist: -4, lean: -2, head: { yaw: -38, pitch: 3, tilt: 4 }, traits: { nose: 1.02, hollow: -0.6, chin: 1.02, lips: 1.0 },
    footR: [-0.1, 0.075, -0.04], footL: [0.13, 0.075, 0.1], kneeL: [0.05, 0, 1], toes: 12,
    handL: [0.14, 1.72, -0.12], elbowL: [1, 0.75, 0.1], palmL: { palm: [-0.7, 0.1, 0.7], dir: [-0.8, 0.4, 0.1], curl: 0.5 },
    handR: [-0.14, 1.0, 0.19], elbowR: [-1, 0.0, -0.4], palmR: { palm: [0.1, -0.2, -1], dir: [0.75, -0.6, 0.2], curl: 0.4, spread: 0.25 },
  }, (c) => {
    const { T, j } = c;
    s.slab([0, 0.0, 0.0], [0.6, 0.05, 0.58], 0.008, { k: 0.004 });
    // cloth slung round the hips, held by the right hand, down to the feet
    veil(s, [
      [T(0.12, 0.02, -0.15), T(0.2, -0.02, 0.02), T(0.13, -0.05, 0.14), T(-0.02, 0.0, 0.17), T(-0.13, 0.07, 0.14), T(-0.19, 0.1, 0.0), T(-0.1, 0.08, -0.15)],
      [[0.16, 0.72, -0.18], [0.22, 0.7, 0.04], [0.15, 0.68, 0.19], [-0.0, 0.7, 0.21], [-0.16, 0.7, 0.18], [-0.25, 0.72, 0.0], [-0.14, 0.7, -0.2]],
      [[0.12, 0.36, -0.19], [0.19, 0.4, 0.06], [0.14, 0.42, 0.2], [0.01, 0.36, 0.14], [-0.15, 0.34, 0.16], [-0.25, 0.36, -0.02], [-0.14, 0.34, -0.22]],
      [[0.1, 0.03, -0.2], [0.2, 0.09, 0.02], [0.17, 0.14, 0.13], [0.03, 0.07, 0.11], [-0.14, 0.03, 0.16], [-0.27, 0.03, -0.02], [-0.14, 0.03, -0.24]],
    ], { folds: 9, amp: 0.034, top: 0.4, drift: 0.8, seed: 5, thick: 0.036, clear: 0.002, fall: 0.35 }, 0.0185);
    s.detail(() => {
      // rolled edge over the belly with two fishes in it, end falling from the left hip
      for (const e of [0, 1, 2]) s.tube(spline([T(-0.2, 0.12 - e * 0.03, 0.02), T(-0.13, 0.09 - e * 0.03, 0.14), T(0.0, 0.02 - e * 0.028, 0.185), T(0.12, -0.04 - e * 0.03, 0.17), T(0.21, -0.02 - e * 0.035, 0.05), T(0.15, 0.03 - e * 0.03, -0.12)], 4), 0.026, { k: 0.014, folds: { n: 4, amp: 0.005, twist: 1 } } as never);
      for (const e of [0, 1]) s.tube(spline([T(-0.05 + e * 0.05, 0.06 + e * 0.012, 0.2), T(0.03 + e * 0.05, 0.03 + e * 0.012, 0.215), T(0.1 + e * 0.05, -0.02 + e * 0.012, 0.2), T(0.15 + e * 0.04, -0.05, 0.17)], 3), [0.014, 0.026, 0.03, 0.03, 0.028, 0.024, 0.018, 0.012, 0.022, 0.03], { k: 0.005 });
      s.tube([T(0.2, -0.04, 0.05), T(0.225, -0.14, 0.08), T(0.21, -0.27, 0.08)], [0.03, 0.034, 0.02], { k: 0.012, folds: { n: 4, amp: 0.007 } } as never);
      // shield of the city with a wreath of leaves beside the right foot
      s.at({ pos: [-0.14, 0.2, 0.2], rx: -14, ry: -12, rz: -5 }, () => {
        s.ell([0, 0.0, 0], [0.105, 0.155, 0.02], { k: 0.004 }); s.slab([0, 0.07, 0], [0.2, 0.13, 0.034], 0.01, { k: 0.01 });
        for (let i = 0; i < 9; i++) { const x = -0.1 + i * 0.025; s.ell([x, 0.15 + 0.012 * Math.sin(i * 2), 0.018], [0.017, 0.026, 0.012], { k: 0.004, rz: 40 * Math.sin(i * 1.7) }); }
        s.tube([[-0.08, 0.17, 0.0], [0.0, 0.22, -0.01], [0.06, 0.2, -0.01]], [0.02, 0.028, 0.02], { k: 0.008 });
      });
      // locks over the right shoulder, band round the hair
      for (const e of [0, 1, 2]) s.tube(spline([T(-0.05 - e * 0.012, 0.66, 0.03 - e * 0.02), T(-0.085 - e * 0.012, 0.56, 0.06 - e * 0.02), T(-0.07 - e * 0.02, 0.48, 0.115 - e * 0.02), T(-0.06 - e * 0.02, 0.42, 0.13 - e * 0.02)], 4), [0.016, 0.016, 0.015, 0.015, 0.014, 0.014, 0.013, 0.012, 0.011, 0.01, 0.008, 0.006, 0.004], { k: 0.005, folds: { n: 2, amp: 0.003, twist: 4 } } as never);
    }, 0.0125, 0.8);
    void j;
  }, 0.0145));
}
// ------------------------------------------------------------------ Befreiung der Quelle
function quelle(s: Sculpt) {
  const m = '#ebe8e0', W = '#e6e4df', O = '#c3a272', G = '#b3ab99';
  s.nearTris = 105000; s.farTris = 8000;
  // front wall of the basin between two domed posts, parapets sweeping up on either side
  s.block([0, 0.42, 1.55], [5.2, 0.84, 0.36], m); s.block([0, 0.1, 1.6], [5.3, 0.2, 0.4], m);
  for (const [y, h, d] of [[0.62, 0.07, 0.03], [0.86, 0.1, 0.07], [0.76, 0.03, 0.04]]) s.block([0, y, 1.55 + d / 2], [5.24, h, 0.36 + d], m);
  s.block([0, 0.35, 0.2], [5.4, 0.7, 2.6], G);
  s.water([[-2.6, 0.9], [2.6, 0.9], [2.6, 1.38], [-2.6, 1.38]], 0.78);
  for (const q of SIDES) {
    s.block([q * 2.95, 0.44, 1.35], [0.9, 0.88, 0.75], m); s.block([q * 2.95, 0.9, 1.35], [1.0, 0.09, 0.85], m);
    s.lathe([[0.4, 0.94], [0.4, 1.04], [0.36, 1.06], [0.36, 1.12], [0.33, 1.26], [0.22, 1.36], [0.0, 1.4]], m, 28, q * 2.9, 1.35);
    const ln = Array.from({ length: 11 }, (_, i): V3 => { const t = i / 10; return [q * (3.35 + 1.35 * Math.sin(t * 1.35)), 0.9 + 1.25 * t ** 1.9, 1.35 - 1.9 * t]; });
    for (let i = 0; i < 10; i++) { const [a, b] = [ln[i], ln[i + 1]], o = 0.2, n = norm([b[2] - a[2], 0, a[0] - b[0]]), f = (p: V3, e: number, y: number): V3 => [p[0] + n[0] * e, y, p[2] + n[2] * e];
      s.piece(() => s.sheet([[f(a, 0, -0.2), f(b, 0, -0.2)], [f(a, 0, a[1]), f(b, 0, b[1])]], 0.32, { m, k: 0.01 }), 0.09); void o; }
    s.block([ln[10][0] + q * 0.02, 1.15, -0.62], [0.5, 2.3, 0.5], m); s.block([ln[10][0] + q * 0.02, 2.33, -0.62], [0.6, 0.09, 0.6], m);
  }
  // rocks with the spring running over them
  s.piece(() => {
    const R: Array<[V3, V3, string]> = [[[-0.12, 1.05, 0.42], [0.78, 0.62, 0.5], O], [[0.62, 1.22, 0.5], [0.3, 0.34, 0.28], O], [[0.72, 0.7, 0.62], [0.42, 0.42, 0.3], O], [[-0.75, 0.68, 0.6], [0.4, 0.4, 0.32], O], [[-0.72, 1.05, 0.1], [0.5, 1.1, 0.5], O], [[0.75, 1.0, 0.1], [0.55, 0.95, 0.5], O], [[0.12, 1.95, 0.0], [0.98, 0.62, 0.6], O], [[-1.15, 0.9, -0.1], [0.42, 0.8, 0.5], G], [[1.25, 0.85, -0.15], [0.42, 0.7, 0.5], G], [[-0.45, 0.62, 0.65], [0.3, 0.25, 0.25], G], [[0.55, 0.62, 0.7], [0.32, 0.22, 0.22], G]];
    for (let i = 0; i < 26; i++) { const a = Math.sin(i * 12.9) * 0.5 + 0.5, q = i % 2 ? 1 : -1, x = 1.4 + 1.5 * ((i * 7) % 13) / 12; R.push([[q * x, 0.75 + 0.5 * a * (1 + x * 0.25), 0.55 - 1.3 * a], [0.24 + 0.1 * a, 0.19 + 0.09 * a, 0.22], G]); }
    R.forEach(([p, r, c], i) => rock(s, p, r, { seed: i * 1.7 + 1, rough: 0.011, m: c, k: 0.004, planes: 11 }));
  }, 0.06);
  // the boulder and the two men
  s.at({ pos: [0.0, 2.52, 0.0] }, () => {
    s.piece(() => {
      s.shape((x, y, z) => { const q = [Math.abs(x + 0.02 * Math.sin(y * 7)) - 0.39, Math.abs(y - 0.55) - 0.52, Math.abs(z) - 0.4], o = Math.hypot(...q.map((v) => Math.max(v, 0))) + Math.min(Math.max(...q), 0) - 0.03; return (o + 0.007 * Math.sin(x * 21 + 2 * Math.sin(y * 9 + z * 5)) * Math.sin(y * 24 + z * 13 + 2 * Math.sin(x * 11)) + 0.012 * Math.sin(x * 5 + y * 3) * Math.sin(y * 6 + z * 4)) * 0.75; }, [0, 0.55, 0], 0.85, { m: W, k: 0.02 });
      rock(s, [0.6, 0.02, -0.08], [0.44, 0.3, 0.42], { m: W, seed: 4, rough: 0.015 });
      rock(s, [0.55, 0.45, -0.45], [0.42, 0.6, 0.3], { m: W, seed: 9, rough: 0.015 });
      rock(s, [1.0, -0.26, 0.05], [0.42, 0.26, 0.46], { m: W, seed: 6, rough: 0.01, planes: 9 });
      // water falling in a veil over the edge
      s.shape((x, y, z) => { const w = Math.max(0, 1 - Math.abs(x + 0.02) / 0.42), q = [Math.abs(x - 0.36 - 0.12 * y) - 0.7, Math.abs(y + 0.32) - 0.3, Math.abs(z) - 0.5], o = Math.hypot(...q.map((v) => Math.max(v, 0))) + Math.min(Math.max(...q), 0) - 0.05;
        const fl = Math.sin(x * 62 + 2.2 * Math.sin(x * 13 + y * 2)) * 0.022 + Math.sin(x * 27 + 1) * 0.03, ro = 0.02 * Math.sin(x * 9 + 2 * Math.sin(y * 7)) * Math.sin(y * 11 + z * 6 + x * 3) + 0.03 * Math.sin(x * 4 + 1) * Math.sin(y * 5 + z * 3);
        return (o - (z > 0 ? w * (0.05 + fl) : 0) + ro) * 0.6; }, [0.12, -0.32, 0], 1.3, { m: '#cdb084', k: 0.06 });
    }, 0.032);
    s.tone = W;
    const H = { hair: 'short', muscle: 1.25, girth: 1.08, headScale: 1.02, k: 1.3, cell: 0.0195 } as const;
    // seated with his back to the block, prising it up with both hands
    pose(s, { ...H, p: [0.62, 0.36, 0.04], up: [0.16, 0.96, 0.16], front: [0.9, -0.12, 0.42], look: [0.62, -0.78, 0.2], head: { tilt: 0 }, lean: 24, age: 0.3,
      handR: [0.27, 0.22, 0.47], elbowR: [0.3, -0.2, 0.9], palmR: { palm: [0, 0.95, 0.25], dir: [-0.95, -0.15, 0.1], curl: 0.5 }, handL: [0.36, 0.16, 0.5], elbowL: [1, 0, 0.4],
      footR: [1.2, 0.0, 0.2], kneeR: [0.6, 0.8, 0.05], footL: [1.12, 0.0, -0.2], kneeL: [0.7, 0.7, -0.3] });
    // leaning over the block from behind
    pose(s, { ...H, p: [0.36, 1.12, -0.18], up: [-0.98, 0.04, 0.2], front: [-0.34, -0.93, 0.1], look: [-0.35, -0.92, 0.2], age: 0.2,
      handL: [0.36, 0.72, 0.16], elbowL: [0.5, 0.5, 0.7], handR: [-0.4, 0.72, -0.44], elbowR: [-0.3, 0.6, -0.7],
      footL: [0.7, 0.0, -0.55], footR: [0.35, -0.05, -0.62], kneeL: [0.3, 0.2, 0.6], kneeR: [-0.4, 0.1, 0.4] });
  });
}
// ------------------------------------------------------------------ Vogeltränke, the penguins
/** a penguin 0.5 m tall standing on the origin, bent forward by `bow` degrees, beak raised by `beak` */
function penguin(s: Sculpt, o: { bow?: number; beak?: number; turn?: number; open?: boolean; L: [number, number]; R: [number, number]; seed: number }) {
  const b = (o.bow ?? 0) * D2R, D = '#4a665e', B = '#6f6b55', C = '#5d7a6f';
  const ax = (t: number): V3 => { const a = b * t * 1.1; return [0, 0.04 + 0.37 * (b > 0.01 ? Math.sin(a) / (b * 1.1) : t), -0.03 + 0.37 * (b > 0.01 ? (1 - Math.cos(a)) / (b * 1.1) : 0) + 0.015 * Math.sin(t * 3)]; };
  const rad = (t: number) => 0.082 + 0.02 * Math.sin(Math.min(1, t * 1.25) * Math.PI) - 0.028 * t ** 3;
  s.piece(() => {
    s.tone = C;
    for (let i = 0; i < 8; i++) { const t = i / 8, u = (i + 1) / 8; s.limb(ax(t), ax(u), rad(t), rad(u), { m: C, k: 0.02, bump: { amp: 0.0022, size: 0.022, long: 2 } }); }
    const n = ax(1), hy = (o.turn ?? 0), hp = -(o.beak ?? 0);
    s.at({ pos: [n[0], n[1] + 0.035, n[2] + 0.02 + 0.03 * Math.sin(b)], ry: hy, rx: hp }, () => {
      s.ell([0, 0, 0], [0.05, 0.052, 0.066], { m: B, k: 0.03 }); s.ell([0, 0.012, 0.012], [0.042, 0.042, 0.055], { m: B, k: 0.01 });
      if (o.open) { s.tube([[0, 0.006, 0.05], [0, 0.016, 0.085], [0, 0.018, 0.145]], [0.021, 0.013, 0.004], { m: B, k: 0.008 }); s.tube([[0, -0.016, 0.05], [0, -0.022, 0.08], [0, -0.024, 0.108]], [0.017, 0.01, 0.004], { m: B, k: 0.008 }); }
      else { s.tube([[0, -0.002, 0.05], [0, -0.004, 0.1], [0, -0.014, 0.155]], [0.024, 0.014, 0.004], { m: B, k: 0.012 }); for (const q of SIDES) s.tube([[q * 0.016, -0.009, 0.058], [q * 0.011, -0.011, 0.1]], 0.0022, { cut: true, k: 0.001 }); }
      for (const q of SIDES) { s.ball([q * 0.042, 0.012, 0.03], 0.009, { m: D, k: 0.002 }); s.shape((x, y, z) => Math.abs(Math.hypot(y - 0.012, z - 0.03) - 0.013) - 0.0022 + Math.max(0, Math.abs(x - q * 0.045) - 0.016), [q * 0.044, 0.012, 0.03], 0.025, { cut: true, k: 0.002, m: D }); }
    });
    // edge of the dark back running down beside the pale breast
    const N = 9;
    for (const q of SIDES) s.tube(Array.from({ length: N }, (_, i): V3 => { const t = 0.12 + 0.84 * (i / (N - 1)), c = ax(t), r = rad(t) * 1.0, a = (52 - 16 * Math.sin(t * 3)) * D2R; return [c[0] + q * Math.sin(a) * r, c[1] - Math.sin(b * t) * Math.cos(a) * r, c[2] + Math.cos(b * t) * Math.cos(a) * r]; }), 0.0075, { m: D, k: 0.004 });
    // flippers: [angle away from the body, swing forward]
    for (const q of SIDES) {
      const [out, fwd] = q > 0 ? o.L : o.R, c = ax(0.8), S: V3 = [q * 0.066, c[1], c[2]], u: V3 = norm([q * Math.sin(out * D2R), -Math.cos(out * D2R) * Math.cos(fwd * D2R), Math.cos(out * D2R) * Math.sin(fwd * D2R) + 0.04]), w: V3 = norm(cross(u, [q, 0, 0.2]));
      const P = (t: number, e: number): V3 => { const c = add(S, mul(u, 0.225 * t)), h = 0.042 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.62)) ** 0.8 * (1 - 0.55 * t ** 3); return add(add(c, mul(w, e * h)), [q * 0.022 * Math.sin(t * 2.6), 0, -0.025 * t * t]); };
      s.sheet([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [P(t, -1), P(t, 0), P(t, 1)]), 0.019, { m: D, k: 0.012 });
    }
    for (const q of SIDES) { for (const e of [-1, 0, 1]) s.tube([[q * 0.04, 0.022, 0.03], [q * (0.042 + e * 0.016), 0.018, 0.075], [q * (0.043 + e * 0.022), 0.008, 0.1]], [0.016, 0.011, 0.006], { m: B, k: 0.006 }); }
    for (const e of [-1, 0, 1]) s.tube([[e * 0.02, 0.06, -0.08], [e * 0.03, 0.03, -0.14], [e * 0.04, 0.022, -0.21]], [0.022, 0.014, 0.004], { m: D, k: 0.01 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.tube([[Math.sin(a) * 0.08, 0.075, -0.03 + Math.cos(a) * 0.08], [Math.sin(a) * 0.07, 0.03, -0.03 + Math.cos(a) * 0.07]], [0.012, 0.004], { m: C, k: 0.008 }); }
  }, 0.0085);
}
/** outline on the ground from pixels of the photograph taken over the pond */
const plan = (p: V2[]): V2[] => p.map(([x, y]) => [((x - 585) / (y - 40)) * 1.5, 3.95 - 1540 / (y - 40)]);
const inside = (P: V2[]) => (x: number, z: number) => { let d = 1e9, c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], [bx, bz] = P[i], ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) c = !c; } return c ? -d : d; };
const PAVE = plan([[470, 292], [340, 315], [270, 350], [200, 410], [120, 470], [85, 560], [90, 640], [200, 695], [380, 745], [600, 790], [900, 815], [1010, 790], [1100, 730], [1140, 660], [1060, 600], [990, 530], [930, 450], [920, 400], [850, 350], [780, 320], [690, 292]]);
const POND = plan([[470, 335], [380, 385], [320, 440], [308, 495], [345, 550], [430, 600], [520, 635], [650, 665], [800, 672], [880, 652], [882, 628], [780, 600], [680, 570], [655, 530], [670, 500], [725, 470], [728, 445], [690, 410], [680, 385], [660, 335]]);
function pinguine(s: Sculpt) {
  const st = '#c3bca9', wl = '#6f665a', pave = inside(PAVE), pond = inside(POND);
  s.nearTris = 58000; s.farTris = 3500;
  const F: V2[] = Array.from({ length: 90 }, (_, i) => { const a = i * 2.39996, r = 0.24 * Math.sqrt(i + 0.5); return [Math.cos(a) * r + 0.1 + 0.06 * Math.sin(i * 7.1), Math.sin(a) * r + 0.6 + 0.06 * Math.cos(i * 4.3)]; });
  s.piece(() => s.shape((x, y, z) => {
    let a = 1e9, b = 1e9; for (const [u, v] of F) { const d = Math.hypot(x - u, z - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const w = 0.03 * Math.sin(x * 7 + 2 * Math.sin(z * 5)), g = Math.max(0, 0.022 - (b - a) * 0.6) * 0.8;
    return Math.max(pave(x, z) + w, -(pond(x, z)), y - 0.06 + g - 0.004 * Math.sin(x * 9 + z * 5) * Math.sin(z * 8), -y - 0.12) * 0.8;
  }, [0.2, 0, 0.6], 3.2, { m: st, k: 0.005 }), 0.036);
  const inn = POND.map(([x, z]): V2 => { const c: V2 = [0.0, 0.5], l = Math.hypot(x - c[0], z - c[1]); return [x + ((x - c[0]) / l) * 0.03, z + ((z - c[1]) / l) * 0.03]; });
  s.water(inn as never, 0.015);
  // the curved dry-stone wall, its lobes left and right, and the bronze plate the birds stand on
  const W: V3[] = [[-0.46, 0, -0.78], [-0.36, 0, -0.9], [-0.16, 0, -1.08], [0.08, 0, -1.12], [0.3, 0, -1.0], [0.47, 0, -0.86], [0.54, 0, -0.8]];
  const seg = (x: number, z: number) => { let d = 1e9, u = 0, l = 0; for (let i = 0; i + 1 < W.length; i++) { const [a, , c] = W[i], ex = W[i + 1][0] - a, ez = W[i + 1][2] - c, L = Math.hypot(ex, ez), t = Math.max(0, Math.min(1, ((x - a) * ex + (z - c) * ez) / L / L)), q = Math.hypot(x - a - ex * t, z - c - ez * t); if (q < d) { d = q; u = l + t * L; } l += L; } return [d - 0.115 - 0.05 * Math.min(1, Math.abs(u / 1.15 - 0.5) * 2) ** 2, u]; };
  s.piece(() => s.shape((x, y, z) => { const [d, u] = seg(x, z), r = (y + 0.02) / 0.052, i = Math.floor(r), f = Math.abs(r - i - 0.5) * 2, v = u / 0.13 + (i % 2) * 0.5 + 0.2 * Math.sin(i * 5.1), g = Math.abs(v - Math.floor(v) - 0.5) * 2;
    return Math.max(d + 0.012 * f ** 6 + 0.01 * g ** 10 + 0.008 * Math.sin(Math.floor(v) * 7.7 + i * 3.1), y - 0.3, -y - 0.1) * 0.7; }, [0, 0.12, -0.95], 0.85, { m: wl, k: 0.004 }), 0.013);
  s.piece(() => s.shape((x, y, z) => Math.max(seg(x, z)[0] - 0.005, Math.abs(y - 0.315) - 0.017) * 0.9, [0, 0.31, -0.95], 0.8, { m: '#6d7f74', k: 0.006 }), 0.016);
  s.at({ pos: [-0.44, 0.33, -0.82], ry: 62 }, () => penguin(s, { bow: 4, beak: -4, turn: 6, L: [12, 40], R: [30, 62], seed: 1 }));
  s.at({ pos: [-0.03, 0.33, -1.08], ry: 12 }, () => penguin(s, { bow: 0, beak: 24, turn: 18, open: true, L: [34, 0], R: [38, -8], seed: 2 }));
  s.at({ pos: [0.46, 0.33, -0.87], ry: -68 }, () => penguin(s, { bow: 46, beak: -34, turn: 10, L: [16, 20], R: [58, 30], seed: 3 }));
  s.at({ pos: [0.2, -0.03, 0.2], ry: -72 }, () => penguin(s, { bow: 66, beak: -22, L: [14, -10], R: [16, 0], open: true, seed: 4 }));
}
void ribbonWall; void cross; void mul; void norm; void drape; void TAU; void (0 as unknown as V2);

const w = { place: 'Stadtpark' };
export default works(
  { ...w, id: 'schindler', name: 'Emil Jakob Schindler monument', artist: 'Edmund Hellmer', year: '1895', photo: 'schindler', x: 763.5, z: 183.8, facing: 322,
    about: 'The landscape painter Emil Jakob Schindler rests on a rock with a bunch of field flowers in his hand. He was the father of Alma Mahler.', build: schindler },
  { ...w, id: 'zelinka', name: 'Andreas Zelinka monument', artist: 'Franz Pönninger', year: '1877', photo: 'zelinka', x: 786.8, z: -15.1, facing: 213,
    about: 'Mayor Andreas Zelinka had the Stadtpark, the city’s first public park, laid out in 1862; Pönninger set his bronze bust on a pillar hung with fruit and flowers.', build: zelinka },
  { ...w, id: 'donauweibchen', name: 'Donauweibchen Fountain', artist: 'Hanns Gasser', year: '1862', photo: 'donauweibchen', x: 719.2, z: 213.3, facing: 233,
    about: 'The Danube maiden of the Viennese legend, who warned the fishermen of floods, carries two fishes in the folds of her dress.', build: weibchen,
    jets: [0, 90, 180, 270].map((t) => { const a = t * D2R; return { from: [Math.sin(a) * 0.49, 1.2, Math.cos(a) * 0.49], v: [Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55] }; }) },
  { ...w, id: 'pinguine', name: 'Penguins at the Bird Bath', artist: 'Mario Petrucci', year: '1953', photo: 'pinguine', x: 644.3, z: 177.3, facing: 235, clear: 2.4,
    about: 'Four bronze penguins at a little pond made for the birds of the park to drink from.', build: pinguine,
    jets: [{ from: [0.04, 0.8, -0.95], v: [0.35, 0.5, 0.75] }, { from: [0.02, 0.2, 0.26], v: [-0.2, 0.1, 0.05] }] },
  { ...w, id: 'quelle', name: 'Freeing of the Spring', artist: 'Josef Heu', year: '1903', photo: 'quelle', x: 794.2, z: 139.4, facing: 121, clear: 5,
    about: 'Two men heave a boulder aside to free the spring beneath it. The fountain stands between two flights of steps that climb from the Wien river walk to the park.', build: quelle,
    jets: [{ from: [0.2, 1.75, 0.66], v: [0, 0, 0.35] }, { from: [0.32, 1.7, 0.64], v: [0.05, 0, 0.35] }] },
);
