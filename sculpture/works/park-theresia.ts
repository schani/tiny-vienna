import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import type { HumanOpt } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { cable, leaf, scroll } from '../ornament.ts';
import { boot, hanger, sash } from './equestrian.ts';
import { D2R, SIDES, TAU, arc, around, bodice, breeches, buttons, cling, coat, cord, crease, cuff, frill, jabot, lace, laceHem, legOf, loop, man, patch, ribbonWall, running, shoe, sleeve, stud, tress, veil, vest, type Ctx, type Side, type V2 } from './park-lib.ts';

/** Zumbusch's bronzes on the monument to Maria Theresa, apart from the riders. */
const PATINA = '#7ea494', DARK = '#64796f';
const A: HumanOpt = { muscle: 0, handL: [0.34, 0.92, 0], handR: [-0.34, 0.92, 0] };

interface Court { front?: number[]; hem?: number; flare?: number; vestLow?: number; boots?: boolean; laced?: boolean; cuffs?: boolean; jabot?: boolean; amp?: number; w?: number; seed?: number; laps?: boolean; plain?: boolean }
/** coat, long waistcoat, breeches and stockings of the 18th century */
export function court(c: Ctx, o: Court = {}) {
  const { s, T, j } = c, w = o.w ?? 0.2, low = o.vestLow ?? -0.2;
  vest(c, { w: w * 0.92, low, flare: 1.22 });
  if (o.boots) for (const sg of SIDES) {
    const [K] = legOf(j, sg);
    s.limb(lerp(T(sg * 0.09, 0, 0), K, 0.1), K, 0.105, 0.078, { k: 0.02, wrinkle: { n: 5, amp: 0.007, phase: sg } });
    boot(c, sg, 0.9, 0.055, 0.082, { wrinkle: 0.006, top: 0.014, spur: false });
  } else { breeches(c, 0.08); for (const sg of SIDES) shoe(c, sg, { buckle: true }); }
  for (const sg of SIDES) sleeve(c, sg, 0.066, { amp: 0.016, folds: 5, end: 1.55 });
  const G = coat(c, { w, waist: w * 0.93, front: o.front ?? [34, 30, 34, 44], hem: o.hem ?? 0.5, flare: o.flare ?? 0.27, folds: 8, amp: o.amp ?? 0.03, seed: o.seed ?? 4, back: 0.03 });
  c.p(() => {
    for (const e of [0, 1] as const) {
      if (o.laced !== false) lace(c, G, e, { wide: 6, from: 3, r: 0.0085 });
      s.tube(G.slice(2).map((r) => r[e ? r.length - 1 : 0]), 0.018, { k: 0.004 });
      if (!o.plain) for (let i = 0; i < 9; i++) { const R = G[4 + Math.round((i / 8) * (G.length - 9))]; stud(s, R[e ? R.length - 10 : 9], 0.014); }
    }
    s.tube(G[G.length - 1], 0.0175, { k: 0.004 });
    // pocket flaps
    if (!o.plain) for (const e of [0, 1]) { const R = Math.round(G.length * 0.66), N = G[0].length - 1, col = (k: number) => (e ? N - k : k); s.sheet([[13, 17, 21].map((k) => G[R][col(k)]), [13, 17, 21].map((k) => G[R + 2][col(k)])].map((r) => r.map((p) => cling(s, p, 0.01))), 0.02, { k: 0.004 }); }
    buttons(c, 0, 0.36, 0, low + 0.04, o.plain ? 7 : 11, 0.0105);
    for (const q of SIDES) { crease(c, [[q * 0.02, 0.2], [q * 0.08, 0.16], [q * 0.14, 0.17]], 0.011); crease(c, [[q * 0.02, 0.1], [q * 0.07, 0.05], [q * 0.14, 0.05]], 0.011); }
    if (o.laced !== false) for (const q of SIDES) cord(s, [[q * 0.035, 0.34], [q * 0.05, 0.27], [q * 0.032, 0.2], [q * 0.05, 0.13], [q * 0.034, 0.06], [q * 0.05, -0.01], [q * 0.036, -0.08], [q * 0.05, -0.15]].map(([x, y]) => T(x, y, 0.26)), 0.0085);
    if (o.cuffs !== false) for (const sg of SIDES) { cuff(c, sg, 1.4, 1.76, 0.08, { lace: o.laced }); frill(c, sg, 1.78, 0.044, 0.05); }
    if (o.jabot !== false) jabot(c, 0.36, 0.04);
  });
  return G;
}
export const scrollOf = (s: Sculpt, a: V3, b: V3, r = 0.026) => { s.limb(a, b, r, r, { k: 0.002 }); for (const [p, q] of [[a, b], [b, a]]) { const d = norm(sub(p, q)); s.ring(add(p, mul(d, r * 0.8)), r * 0.62, 0.007, d, { k: 0.002 }); } };
export const bookOf = (s: Sculpt, p: V3, basis: [V3, V3, V3], w: number, h: number) => { for (const q of SIDES) s.slab(add(p, add(mul(basis[0], q * w * 0.5), mul(basis[2], 0.008))), [w, h, 0.026], 0.006, { k: 0.004, basis }); s.limb(add(p, mul(basis[1], -h / 2)), add(p, mul(basis[1], h / 2)), 0.012, 0.012, { k: 0.004 }); };
const slabUnder = (s: Sculpt, w = 0.78, d = 0.62) => s.slab([0, -0.035, 0.02], [w, 0.07, d], 0.008, { k: 0.004 });

// ------------------------------------------------------------------ the empress
/** rope of laurel: a core with leaves in threes lying along it */
function swag(s: Sculpt, path: V3[], r: (t: number) => number, n: V3, m: string) {
  cable(s, path, (t) => r(t) * 0.8, { n: 6, m });
  for (let i = 1; i < path.length; i++) {
    const t = i / (path.length - 1), d = norm(sub(path[i], path[i - 1])), x = norm(cross(n, d)), R = r(t);
    for (const u of [-1, 0, 1]) leaf(s, add(path[i - 1], add(mul(x, u * R * 0.75), mul(n, R * (u ? 0.35 : 0.8)))), norm(add(d, mul(x, u * 0.5))), n, R * 2.4, R * 0.75, { m });
  }
}
function empress(s: Sculpt) {
  s.nearTris = 115000; s.farTris = 9000; s.tone = PATINA;
  s.at({ scale: 3.62 }, () => {
    // ---- throne: lion's legs, carved apron with festoons, high back between posts with pine cones
    s.piece(() => {
      const m = DARK;
      s.slab([0, 0.5, -0.12], [0.66, 0.1, 0.62], 0.012, { m, k: 0.006 });
      s.slab([0, 0.445, -0.12], [0.6, 0.035, 0.57], 0.01, { m, k: 0.006 });
      s.slab([0, 0.56, -0.1], [0.62, 0.07, 0.58], 0.03, { m, k: 0.01 });
      for (const q of SIDES) {
        for (const z of [0.16, -0.4]) {
          s.tube(spline([[q * 0.3, 0.45, z], [q * 0.325, 0.36, z + 0.015], [q * 0.3, 0.22, z], [q * 0.29, 0.1, z], [q * 0.3, 0.035, z + 0.02]], 3), [0.045, 0.06, 0.062, 0.055, 0.046, 0.038, 0.034, 0.032, 0.033, 0.036, 0.04, 0.044, 0.046], { m, k: 0.01 });
          for (let i = -1; i < 2; i++) s.ell([q * 0.3 + i * 0.024, 0.022, z + 0.055], [0.017, 0.022, 0.032], { m, k: 0.005 });
        }
        s.slab([q * 0.3, 0.92, -0.42], [0.075, 0.9, 0.075], 0.006, { m, k: 0.004 });
        for (const y of [0.62, 1.0, 1.3, 1.36]) s.slab([q * 0.3, y, -0.42], [0.095, 0.025, 0.095], 0.006, { m, k: 0.003 });
        s.ell([q * 0.3, 1.43, -0.42], [0.036, 0.055, 0.036], { m, k: 0.006, folds: { n: 9, amp: 0.004 } } as never);
        s.ball([q * 0.3, 1.49, -0.42], 0.016, { m, k: 0.008 });
        // arm rest under the mantle
        s.tube(spline([[q * 0.3, 0.8, -0.4], [q * 0.32, 0.8, -0.15], [q * 0.32, 0.76, 0.1], [q * 0.32, 0.68, 0.17], [q * 0.32, 0.55, 0.15]], 3), 0.034, { m, k: 0.008 });
        // the hollows of the carved posts
        for (const y of [0.78, 0.88, 1.1, 1.2]) s.ring([q * 0.3, y, -0.46], 0.02, 0.006, [0, 0, 1], { m, k: 0.002 });
      }
      const back: V2[] = [[-0.27, 0.6], [0.27, 0.6], [0.27, 1.26], [0.2, 1.3], [0.12, 1.38], [0, 1.42], [-0.12, 1.38], [-0.2, 1.3], [-0.27, 1.26]];
      s.slab([0, 0.92, -0.42], [0.56, 0.66, 0.045], 0.008, { m, k: 0.004 });
      s.at({ pos: [0, 0, -0.42] }, () => { s.slab([0, 1.28, 0], [0.4, 0.1, 0.045], 0.03, { m, k: 0.008 }); s.ell([0, 1.33, 0], [0.13, 0.085, 0.03], { m, k: 0.01 }); s.tube(spline(back.slice(2).map(([x, y]): V3 => [x, y, 0]), 3), 0.018, { m, k: 0.006 }); });
    }, 0.0175);
    // outside of the back: double eagle in a laurel wreath between scrolls
    s.at({ pos: [0, 0.95, -0.444], ry: 180 }, () => {
      const m = DARK;
      s.piece(() => {
        s.ell([0, -0.005, 0.004], [0.05, 0.075, 0.018], { m, k: 0.008 });
        for (const q of SIDES) {
          s.tube(spline([[q * 0.01, 0.05, 0.01], [q * 0.03, 0.09, 0.016], [q * 0.055, 0.09, 0.016], [q * 0.075, 0.075, 0.01]], 3), [0.014, 0.013, 0.013, 0.013, 0.014, 0.015, 0.014, 0.01, 0.006, 0.004], { m, k: 0.005 });
          for (let i = 0; i < 8; i++) { const a = (62 - i * 19) * D2R, l = 0.12 - 0.004 * i; s.limb([q * 0.045, 0.035, 0.006], [q * (0.045 + Math.cos(a) * l), 0.03 + Math.sin(a) * l, 0.006], 0.013, 0.007, { m, k: 0.003 }); }
          s.tube([[q * 0.02, -0.06, 0.008], [q * 0.05, -0.1, 0.012], [q * 0.075, -0.11, 0.012]], [0.012, 0.009, 0.01], { m, k: 0.004 });
        }
        for (let i = 0; i < 5; i++) s.limb([0, -0.06, 0.004], [(i - 2) * 0.026, -0.145, 0.006], 0.012, 0.009, { m, k: 0.003 });
        s.slab([0, -0.005, 0.022], [0.05, 0.065, 0.014], 0.006, { m, k: 0.003 });
        s.ell([0, 0.115, 0.01], [0.028, 0.02, 0.014], { m, k: 0.004 });
      }, 0.0085);
      swag(s, Array.from({ length: 33 }, (_, i): V3 => [Math.sin((i / 32) * TAU) * 0.185, Math.cos((i / 32) * TAU) * 0.185, 0.008]), () => 0.017, [0, 0, 1], m);
      for (const q of SIDES) for (const p of SIDES) { scroll(s, [q * 0.215, p * 0.25, 0.006], [1, 0, 0], [0, 1, 0], 0.045, q * p, { m, w: 0.012, turns: 1.4, a0: q > 0 ? Math.PI : 0 }); cord(s, [[q * 0.17, p * 0.25, 0.01], [q * 0.08, p * 0.285, 0.01], [0, p * 0.27, 0.01]], 0.009); }
    });
    // apron of the seat: swags of laurel and scales at the sides
    for (const q of SIDES) {
      const P = (t: number, d: number): V3 => [q * 0.335, 0.44 - d, 0.13 - 0.5 * t];
      for (const [a, b, d] of [[0, 0.5, 0.1], [0.5, 1, 0.1], [0.05, 0.95, 0.24]]) swag(s, Array.from({ length: 13 }, (_, i) => { const t = a + ((b - a) * i) / 12, u = (i / 12) * 2 - 1; return P(t, 0.02 + d * (1 - u * u)); }), (t) => 0.012 + 0.016 * Math.sin(t * Math.PI), [q, 0, 0], DARK);
      for (let i = 0; i < 7; i++) scroll(s, [q * 0.334, 0.5, 0.12 - i * 0.075], [0, 0, -q], [0, 1, 0], 0.022, -q, { m: DARK, w: 0.007, turns: 1.1 });
    }
    // ---- the figure
    man(s, 1, {
      ...A, female: true, girth: 0.98, headScale: 1.13, pelvis: [0, 0.66, -0.12], lean: -2, twist: -4, head: { yaw: -2, pitch: 3 }, hair: 'bun', age: 0.18,
      traits: { nose: 1.06, hook: 0.25, hollow: -0.9, jaw: 1.04, chin: 1.12, lips: 0.95, brow: 0.8, long: 1.03 },
      footL: [0.14, 0.08, 0.44], kneeL: [0.2, 0.5, 1], footR: [-0.1, 0.08, 0.5], kneeR: [-0.2, 0.5, 1], toes: 8,
      handR: [-0.54, 0.9, 0.42], elbowR: [-0.7, -0.6, -0.3], palmR: { palm: [0.15, 1, 0.25], dir: [-0.72, -0.05, 0.68], curl: 0.22, spread: 0.35 },
      handL: [0.13, 0.9, 0.26], elbowL: [1, -0.35, -0.2], holdL: [0.62, 0.72, -0.12], gripRadius: 0.012,
    }, (c) => {
      const { j, T } = c;
      // pointed stays, gown gathered below them
      bodice(c, 0.158, 0.128, { folds: 6, amp: 0.003, y: 0.06 });
      const G = drape(s, [
        [[-0.24, 0.76, -0.2], [-0.17, 0.8, 0.0], [-0.05, 0.79, 0.07], [0.06, 0.79, 0.07], [0.17, 0.8, 0.0], [0.24, 0.76, -0.2]],
        [[-0.36, 0.7, -0.1], [-0.25, 0.8, 0.14], [-0.07, 0.78, 0.22], [0.08, 0.78, 0.22], [0.25, 0.79, 0.14], [0.36, 0.7, -0.1]],
        [[-0.42, 0.55, 0.0], [-0.31, 0.68, 0.34], [-0.1, 0.71, 0.45], [0.13, 0.7, 0.42], [0.31, 0.66, 0.32], [0.42, 0.55, 0.0]],
        [[-0.44, 0.34, 0.04], [-0.37, 0.4, 0.42], [-0.12, 0.44, 0.57], [0.15, 0.42, 0.53], [0.36, 0.4, 0.4], [0.44, 0.34, 0.04]],
        [[-0.46, 0.04, 0.1], [-0.4, 0.03, 0.46], [-0.14, 0.03, 0.62], [0.16, 0.03, 0.6], [0.4, 0.03, 0.46], [0.46, 0.04, 0.1]],
      ], { folds: 11, amp: 0.05, top: 0.3, drift: 0.7, seed: 3, thick: 0.034, hem: 0.02, clear: 0.006 });
      // train and mantle: over the right thigh and down to the socle, and slipping over its edge in front
      const cl = (rows: V3[][], o: object) => { let g: V3[][] = []; s.detail(() => { g = drape(s, rows, { thick: 0.036, clear: 0.01, ...o }); }, 0.0175 * s.scale, 0.8); return g; };
      const M = cl([
        [T(0.02, 0.555, -0.1), T(0.1, 0.565, -0.03), T(0.145, 0.53, 0.05), T(0.11, 0.42, 0.125)],
        [T(0.04, 0.42, -0.17), T(0.2, 0.46, -0.08), T(0.26, 0.4, 0.04), T(0.17, 0.3, 0.16)],
        [[0.2, 1.0, -0.36], [0.37, 0.98, -0.18], [0.41, 0.93, 0.02], [0.33, 0.86, 0.19]],
        [[0.3, 0.72, -0.36], [0.46, 0.7, -0.16], [0.49, 0.68, 0.08], [0.33, 0.81, 0.26]],
        [[0.36, 0.56, -0.4], [0.49, 0.52, -0.16], [0.5, 0.52, 0.14], [0.4, 0.68, 0.34]],
        [[0.36, 0.45, -0.38], [0.5, 0.36, -0.1], [0.51, 0.3, 0.24], [0.41, 0.42, 0.45]],
        [[0.37, 0.42, -0.34], [0.52, 0.29, 0.0], [0.55, 0.12, 0.34], [0.42, 0.06, 0.55]],
      ], { folds: 7, amp: 0.06, top: 0.35, seed: 11, drift: 1.8 });
      // tip of the train on the socle beside the throne
      cl([[[0.36, 0.34, 0.1], [0.42, 0.36, 0.26], [0.36, 0.38, 0.4]], [[0.43, 0.14, -0.02], [0.5, 0.14, 0.22], [0.43, 0.16, 0.45]], [[0.5, 0.0, -0.14], [0.64, -0.01, 0.12], [0.5, 0.0, 0.48]]], { folds: 5, amp: 0.045, seed: 9 });
      const N = cl([
        [[-0.05, 0.86, 0.06], [-0.18, 0.88, 0.02], [-0.3, 0.88, -0.1], [-0.33, 0.9, -0.3]],
        [[0.02, 0.84, 0.25], [-0.2, 0.85, 0.2], [-0.4, 0.78, 0.0], [-0.4, 0.74, -0.26]],
        [[0.14, 0.77, 0.42], [-0.12, 0.77, 0.45], [-0.42, 0.66, 0.24], [-0.47, 0.55, -0.14]],
        [[0.2, 0.5, 0.56], [-0.02, 0.48, 0.62], [-0.4, 0.38, 0.46], [-0.5, 0.3, 0.0]],
        [[0.2, 0.16, 0.6], [-0.04, 0.13, 0.67], [-0.4, 0.05, 0.56], [-0.54, 0.02, 0.08]],
        [[0.12, -0.1, 0.63], [-0.1, -0.13, 0.69], [-0.36, -0.02, 0.62], [-0.56, 0.0, 0.14]],
      ], { folds: 8, amp: 0.05, top: 0.35, seed: 6, drift: 1.4, hem: 0.03 });
      // right half of the mantle falling behind the arm
      cl([
        [T(-0.13, 0.5, -0.09), T(-0.06, 0.55, -0.11), T(0.05, 0.56, -0.12)],
        [T(-0.25, 0.3, -0.15), T(-0.12, 0.3, -0.21), T(0.06, 0.3, -0.21)],
        [[-0.36, 0.8, -0.22], [-0.2, 0.8, -0.36], [0.1, 0.8, -0.36]],
        [[-0.42, 0.62, -0.16], [-0.3, 0.6, -0.36], [0.1, 0.62, -0.37]],
      ], { folds: 5, amp: 0.035, seed: 2 });
      c.p(() => {
        // border of the mantle and the broad brocade of the gown
        running(s, N.map((r) => r[1]).slice(5), N.map((r) => r[7]).slice(5), { r: 0.0075 });
        running(s, M.map((r) => r[M[0].length - 2]).slice(3), M.map((r) => r[M[0].length - 8]).slice(3), { r: 0.0075 });
        laceHem(c, G, { wide: 3, r: 0.0075 });
        // flounced sleeves to the elbow
        for (const sg of SIDES) {
          const [S, E] = sg > 0 ? [j.shoulderL, j.elbowL] : [j.shoulderR, j.elbowR], F = sg > 0 ? j.handL : j.handR;
          around(s, [lerp(S, E, 0.0), lerp(S, E, 0.4), lerp(S, E, 0.8), lerp(E, F, 0.02)], [0.062, 0.07, 0.066, 0.062], { folds: 7, amp: 0.012, top: 0.6, seed: 3 + sg, thick: 0.022, clear: false });
          for (const [t, r, l] of [[-0.12, 0.074, 0.06], [0.08, 0.082, 0.07], [0.24, 0.085, 0.07]]) {
            const d = norm(sub(F, E)), x = norm(cross(d, [0.13, 0.99, 0])), y = cross(x, d), p = lerp(E, F, t);
            s.sheet([0, 0.5, 1].map((u) => Array.from({ length: 29 }, (_, i): V3 => { const a = (i / 28) * TAU, R = r * (0.72 + 0.36 * u) * (1 + 0.13 * u * Math.sin(a * 7 + t * 20)); return add(p, add(add(mul(x, Math.cos(a) * R), mul(y, Math.sin(a) * R)), mul(d, l * u + 0.01 * Math.sin(a * 7 + 1)))); })), 0.013, { k: 0.003 });
          }
        }
        // ruffled neckline, bows on the stomacher
        const nk = Array.from({ length: 19 }, (_, i): V3 => { const a = (-105 + (210 * i) / 18) * D2R; return cling(s, T(Math.sin(a) * 0.115, 0.43 + 0.075 * (Math.abs(a) / 1.83) ** 1.5, 0.02 + Math.cos(a) * 0.14), 0.004); });
        nk.forEach((p, i) => { s.ell(p, [0.016, 0.017, 0.014], { k: 0.005 }); if (i) s.ell(add(lerp(p, nk[i - 1], 0.5), [0, -0.014, 0.003]), [0.013, 0.012, 0.012], { k: 0.005 }); });
        for (const [y, r] of [[0.365, 0.05], [0.29, 0.034], [0.23, 0.028], [0.18, 0.022]]) {
          for (const q of SIDES) { s.ell(cling(s, T(q * r * 0.62, y + 0.006, 0.24), 0.008), [r * 0.62, r * 0.4, 0.013], { k: 0.005, rz: q * 14 }); s.tube([T(0, y, 0.24), T(q * r * 0.5, y - r * 0.9, 0.24)].map((p) => cling(s, p, 0.008)), [0.006, 0.009], { k: 0.004 }); }
          s.ball(cling(s, T(0, y, 0.24), 0.012), r * 0.3, { k: 0.004 });
        }
        for (const q of SIDES) cord(s, [T(q * 0.095, 0.4, 0.2), T(q * 0.075, 0.28, 0.24), T(q * 0.035, 0.12, 0.24)], 0.007);
        // chain of pearls over the right shoulder
        const ch = spline([T(-0.1, 0.55, -0.02), T(-0.135, 0.5, 0.08), T(-0.12, 0.38, 0.2), T(-0.07, 0.24, 0.24), T(0.0, 0.12, 0.24)], 9);
        for (const p of ch) s.ball(cling(s, p, 0.004), 0.0125, { k: 0.002 });
        // sceptre and the rolled document
        const g = j.gripL, d = norm([0.62, 0.72, -0.12]);
        s.limb(add(g, mul(d, -0.13)), add(g, mul(d, 0.5)), 0.0105, 0.0085, { k: 0.002 });
        for (const [t, r] of [[-0.13, 0.017], [0.3, 0.014], [0.42, 0.016], [0.5, 0.019], [0.53, 0.013]]) s.ball(add(g, mul(d, t)), r, { k: 0.004 });
        s.limb(add(g, mul(d, 0.53)), add(g, mul(d, 0.63)), 0.013, 0.004, { k: 0.004 });
        scrollOf(s, add(g, [-0.19, 0.0, 0.05]), add(g, [0.02, -0.02, 0.05]), 0.032);
        s.sheet([[add(g, [-0.17, 0.02, 0.07]), add(g, [0.0, 0.0, 0.07])], [add(g, [-0.17, -0.04, 0.12]), add(g, [0.0, -0.05, 0.11])]], 0.009, { k: 0.002 });
      });
      c.f(() => {
        // hair drawn up from the brow, rows of curls at the side, two locks on the shoulder, a little crown
        for (const q of SIDES) {
          for (let i = 0; i < 3; i++) tress(c, [[q * 0.02 * (i + 0.4), 0.1 - 0.012 * i, 0.06 - 0.006 * i], [q * (0.026 + 0.022 * i), 0.125 - 0.014 * i, 0.02], [q * (0.02 + 0.022 * i), 0.115 - 0.01 * i, -0.05]], 0.016, 4, false, 0.7);
          for (const [y, z, r] of [[0.045, 0.012, 0.017], [0.012, -0.006, 0.018], [-0.022, -0.026, 0.018], [0.06, -0.03, 0.018], [0.024, -0.05, 0.018]]) { s.limb(c.H(q * 0.076, y, z + 0.016), c.H(q * 0.082, y - 0.006, z - 0.018), r, r, { k: 0.004 }); s.ring(c.H(q * 0.085, y, z + 0.018), r * 0.6, 0.004, sub(c.H(0, 0, 1), c.H(0, 0, 0)), { k: 0.002 }); }
          for (const o of [0, 0.028]) s.tube(spline([c.H(q * 0.066, -0.05, -0.05 + o), c.H(q * 0.082, -0.1, -0.05 + o), c.H(q * 0.088, -0.16, -0.03 + o), c.H(q * 0.09, -0.22 + o, -0.005 + o)], 4), 0.0155, { k: 0.004, folds: { n: 2, amp: 0.005, twist: 5 } } as never);
        }
        const O = (a: number, r: number, y: number) => c.H(Math.sin(a) * r, 0.108 + y, -0.025 + Math.cos(a) * r);
        s.tube(Array.from({ length: 17 }, (_, i) => O((i / 16) * TAU, 0.052, 0.012)), 0.0075, { k: 0.003 });
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; s.limb(O(a, 0.053, 0.014), O(a, 0.055, 0.03), 0.0095, 0.005, { k: 0.003 }); s.ball(O(a, 0.056, 0.034), 0.0075, { k: 0.002 }); s.ball(O(a + 0.39, 0.055, 0.024), 0.006, { k: 0.002 }); }
      });
    }, 0.0165);
  });
}

// ------------------------------------------------------------------ the four advisers
const adviser = (name: string, build: (s: Sculpt) => void) => (s: Sculpt) => { s.nearTris = 52000; s.farTris = 4000; s.tone = PATINA; s.at({ scale: 1 }, () => build(s)); void name; };
const K = 1.62;

const kaunitz = adviser('Kaunitz', (s) => man(s, K, {
  ...A, hair: 'long', locks: { wave: 0.014, ends: -0.2, vol: 1.15 }, headScale: 1.1, girth: 1, side: -2, lean: 2, head: { yaw: 8, pitch: 6 }, age: 0.4, traits: { nose: 1.15, hook: 0.35, hollow: 0.25, long: 1.05, chin: 1.05, brow: 0.95 },
  footR: [-0.17, 0.075, 0.2], kneeR: [-0.25, 0.1, 1], footL: [0.14, 0.075, -0.03], toes: 20,
  handR: [-0.36, 0.95, 0.14], elbowR: [-0.8, 0.0, -0.6], holdR: [-0.85, 0.1, 0.35], gripRadius: 0.026,
  handL: [0.2, 1.1, 0.16], elbowL: [1, -0.1, -0.2], palmL: { palm: [-0.6, -0.1, -0.8], dir: [-0.5, -0.55, 0.65], curl: 0.45, spread: 0.2 },
}, (c) => {
  const { T, j } = c;
  slabUnder(s);
  for (const sg of SIDES) shoe(c, sg, { toe: 20, buckle: true });
  // robe of the Golden Fleece to the ankles over an underrobe
  drape(s, [loop([0, 0.4, 0.04], 0.24, 0.23), loop([-0.01, 0.06, 0.05], 0.27, 0.26)], { closed: true, folds: 11, amp: 0.025, top: 0.6, thick: 0.03, clear: false });
  for (const sg of SIDES) sleeve(c, sg, 0.064, { amp: 0.016, folds: 6, end: 1.85 });
  const R = drape(s, [arc(c, 0.52, 0.12, 0.09), arc(c, 0.42, 0.185, 0.145), arc(c, 0.25, 0.185, 0.165, 0, 0.01), arc(c, 0.08, 0.19, 0.175, 0, 0.02), loop([-0.01, 0.62, 0.05], 0.245, 0.235), loop([-0.02, 0.14, 0.07], 0.315, 0.3)], { closed: true, folds: 8, amp: 0.04, top: 0.1, thick: 0.03, seed: 5, drift: 0.5, hem: 0.01 });
  // mantle with short wide sleeves
  const G = coat(c, { w: 0.212, waist: 0.225, front: [34, 40, 52, 62], hem: 0.1, flare: 0.345, folds: 8, amp: 0.045, back: 0.07, seed: 9 });
  const E: V3[][][] = [];
  s.detail(() => { for (const sg of SIDES) { const [S, e, h] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR]; E.push(around(s, [lerp(S, e, 0.0), lerp(S, e, 0.5), add(e, [0, -0.02, 0]), add(lerp(e, h, 0.42), [0, -0.06, -0.02])], [0.072, 0.08, [0.092, 0.09], [0.1, 0.14]], { folds: 5, amp: 0.018, top: 0.4, seed: 7 + sg, clear: false, thick: 0.035 })); } }, 0.021 * K, 0.8);
  c.p(() => {
    laceHem(c, R, { wide: 4, r: 0.0085 });
    for (const e of [0, 1] as const) { lace(c, G, e, { wide: 6, from: 3, r: 0.0085 }); s.tube(G.slice(2).map((r) => r[e ? r.length - 1 : 0]), 0.018, { k: 0.004 }); }
    for (const g of E) { const r = g.length - 1; running(s, g[r], g[r - 2], { r: 0.0085 }); s.tube(g[r], 0.0165, { k: 0.004 }); }
    // chain of the Fleece, neckcloth with a bow
    for (const h of [0.555, 0.585]) s.ring(T(0, h, 0.006), 0.058, 0.017, sub(T(0, 1, 0.12), T(0, 0, 0)), { k: 0.007 });
    for (const q of SIDES) { s.ell(T(q * 0.03, 0.53, 0.115), [0.03, 0.017, 0.013], { k: 0.005, rz: q * 14 }); s.tube([T(q * 0.01, 0.525, 0.12), T(q * 0.03, 0.47, 0.145)], [0.01, 0.018], { k: 0.004 }); }
    const ch = spline([T(-0.145, 0.5, 0.05), T(-0.11, 0.38, 0.22), T(0, 0.3, 0.26), T(0.11, 0.38, 0.22), T(0.145, 0.5, 0.05)], 6);
    ch.forEach((p, i) => { const q = cling(s, p, 0.008); if (i % 2) s.ball(q, 0.021, { k: 0.003 }); else s.ell(q, [0.016, 0.016, 0.013], { k: 0.003 }); });
    s.ell(cling(s, T(0, 0.255, 0.26), 0.008), [0.018, 0.03, 0.012], { k: 0.003 });
    const g = j.gripR, d = norm([-0.85, 0.1, 0.35]);
    scrollOf(s, add(g, mul(d, -0.1)), add(g, mul(d, 0.13)), 0.03);
    s.sheet([[add(g, [-0.1, 0.02, 0.05]), add(g, [0.04, 0.02, 0.0])], [add(g, [-0.1, -0.1, 0.1]), add(g, [0.03, -0.09, 0.05])]], 0.01, { k: 0.002 });
    for (const [x, w] of [[-0.04, 0.09], [0.05, 0.12]]) crease(c, [[x, 0.3], [x + 0.01, 0.12], [x + w * 0.3, -0.1]], 0.013);
  });
}, 0.0145));

const liechtenstein = adviser('Liechtenstein', (s) => man(s, K, {
  ...A, hair: 'queue', headScale: 1.1, girth: 1.03, twist: 8, lean: -1, head: { yaw: 20, pitch: 6 }, age: 0.75, traits: { nose: 1.15, hook: 0.3, hollow: 0.1, long: 1.03, jaw: 1.08, brow: 1.1, smile: -0.4, lips: 0.85 },
  footL: [0.13, 0.075, -0.02], footR: [-0.16, 0.075, 0.14], toes: 20,
  handR: [-0.42, 0.93, 0.1], elbowR: [-0.8, 0.1, -0.5], holdR: [-0.62, -0.55, 0.42], gripRadius: 0.02,
  handL: [0.2, 1.08, 0.28], elbowL: [1, -0.1, -0.4], palmL: { palm: [0, 1, 0.1], dir: [-0.3, 0.1, 0.9], curl: 0.55, spread: 0.1 },
}, (c) => {
  const { T, j } = c;
  slabUnder(s);
  court(c, { boots: true, front: [30, 26, 34, 52], hem: 0.56, flare: 0.27, vestLow: -0.12, seed: 8 });
  c.p(() => {
    sash(c, 0.1, 0.192, 4, 0.02, 0.004);
    // order's ribbon from the right shoulder, tassels, sword
    patch(c, [[[-0.17, 0.46], [-0.11, 0.5]], [[-0.05, 0.3], [0.0, 0.35]], [[0.1, 0.13], [0.15, 0.18]]], 0.014, 0.012);
    for (const q of [0, 1]) { const p = [T(0.13, 0.1, 0.16), T(0.16, -0.02, 0.2), T(0.17 + q * 0.035, -0.13 - q * 0.04, 0.21)].map((v) => cling(s, v, 0.012)); s.tube(p, [0.016, 0.017, 0.02], { k: 0.005 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; s.limb(add(p[2], [Math.cos(a) * 0.014, 0, Math.sin(a) * 0.014]), add(p[2], [Math.cos(a) * 0.022, -0.08, Math.sin(a) * 0.022]), 0.009, 0.009, { k: 0.002 }); } }
    hanger(s, T(0.23, 0.0, 0.0), [0.2, -0.88, -0.5], 0.84, [0, 0.4, 1], { basket: true });
    // baton
    const g = j.gripR, d = norm([-0.62, -0.55, 0.42]);
    s.limb(add(g, mul(d, -0.1)), add(g, mul(d, 0.34)), 0.021, 0.021, { k: 0.003 });
    for (const t of [-0.1, -0.06, 0.29, 0.34]) s.ring(add(g, mul(d, t)), 0.022, 0.008, d, { k: 0.003 });
    // cocked hat pressed under the arm
    const h = add(j.handL, [0.0, 0.075, 0.03]);
    s.at({ pos: h, ry: 20, rx: 62, rz: 8 }, () => {
      s.ell([0, 0, 0.0], [0.085, 0.075, 0.1], { k: 0.006 });
      const N = 30, S = [0, 0.5, 1].map((t) => Array.from({ length: N + 1 }, (_, i): V3 => { const a = (i / N) * TAU, u = Math.abs(Math.cos(1.5 * a)) ** 1.5; return [Math.sin(a) * (0.085 + (0.02 + 0.1 * u) * t), -0.035 + 0.1 * (1 - 0.6 * u) * t, Math.cos(a) * (0.1 + (0.02 + 0.1 * u) * t)]; }));
      s.sheet(S, 0.016, { k: 0.004 }); s.tube(S[2], 0.011, { k: 0.004 });
    });
  });
}, 0.0145));

const haugwitz = adviser('Haugwitz', (s) => man(s, K, {
  ...A, hair: 'long', locks: { wave: 0.018, ends: -0.2, vol: 1.35 }, headScale: 1.1, girth: 1.02, lean: 1, head: { yaw: -3, pitch: 7 }, age: 0.6, traits: { nose: 1.12, hook: 0.1, hollow: 0.35, long: 1.06, jaw: 0.98, brow: 1.05 },
  footL: [0.15, 0.075, 0.12], footR: [-0.12, 0.075, -0.02], kneeL: [0.2, 0.05, 1], toes: 20,
  handR: [-0.04, 1.2, 0.225], elbowR: [-1, -0.45, 0.0], palmR: { palm: [0.1, -0.1, -1], dir: [0.95, 0.12, 0.05], curl: 0.3, spread: 0.15 },
  handL: [0.36, 0.93, 0.16], elbowL: [0.8, 0.1, -0.5], palmL: { palm: [-0.5, -0.7, 0], dir: [0.15, -0.6, 0.6], curl: 0.5, spread: 0.15 },
}, (c) => {
  const { T, j } = c;
  slabUnder(s);
  court(c, { front: [26, 34, 42, 50], hem: 0.42, flare: 0.3, vestLow: -0.26, seed: 6, jabot: false });
  c.p(() => {
    // lace falling in steps from the neck
    for (const h of [0.555, 0.585]) s.ring(T(0, h, 0.006), 0.058, 0.017, sub(T(0, 1, 0.12), T(0, 0, 0)), { k: 0.007 });
    for (let i = 0; i < 5; i++) { const y = 0.52 - i * 0.052, w = 0.034 + 0.003 * i; s.sheet([0, 1].map((u) => Array.from({ length: 11 }, (_, k): V3 => { const q = k / 5 - 1; return cling(s, T(q * w * (0.7 + 0.5 * u), y - 0.05 * u - 0.006 * Math.cos(k * 2.2) * u, 0.24), 0.006 + 0.02 * u + 0.008 * u * Math.cos(k * 2.2)); })), 0.0125, { k: 0.003 }); }
  });
  veil(s, [[[0.24, 0.92, -0.06], [0.35, 0.9, 0.06], [0.4, 0.88, 0.2]], [[0.24, 0.7, -0.16], [0.4, 0.74, 0.0], [0.46, 0.72, 0.17]], [[0.2, 0.4, -0.2], [0.38, 0.42, -0.08], [0.45, 0.46, 0.1]], [[0.18, 0.06, -0.24], [0.34, 0.05, -0.14], [0.42, 0.06, 0.02]]], { folds: 5, amp: 0.05, seed: 4, top: 0.4 }, 0.021 * K);
}, 0.0145));

const swieten = adviser('van Swieten', (s) => man(s, K, {
  ...A, hair: 'long', locks: { wave: 0.016, ends: -0.19, vol: 1.3 }, headScale: 1.1, girth: 1.12, side: 2, head: { yaw: -10, pitch: 6 }, age: 0.6, traits: { nose: 1.1, hook: 0.1, hollow: -0.5, jaw: 1.12, chin: 1.08, long: 1.02, brow: 1.0 },
  footL: [0.13, 0.075, -0.02], footR: [-0.14, 0.075, 0.13], toes: 20,
  handL: [0.13, 1.14, 0.29], elbowL: [1, -0.5, -0.1], palmL: { palm: [0, 1, 0], dir: [-0.8, 0.05, 0.6], curl: 0.4, spread: 0.15 },
  handR: [-0.06, 1.2, 0.3], elbowR: [-1, -0.4, 0.1], palmR: { palm: [0, -1, 0.1], dir: [0.85, -0.05, 0.4], curl: 0.35, spread: 0.2 },
}, (c) => {
  const { j } = c;
  slabUnder(s);
  court(c, { front: [30, 30, 36, 46], hem: 0.42, flare: 0.29, vestLow: -0.24, seed: 3, laced: false, w: 0.21 });
  c.p(() => bookOf(s, add(lerp(j.handL, j.handR, 0.4), [0.06, 0.0, 0.09]), [norm([1, 0.05, 0]), norm([0, 0.45, 0.9]), norm([0, 0.9, -0.45])], 0.11, 0.2));
}, 0.0145));

// ------------------------------------------------------------------ the men in the niches
interface Peer { x: number; z: number; ry?: number; k?: number; o: HumanOpt; dress: (c: Ctx) => void }
const G0 = 1.5;
/** half round group: men one behind the other, each cut off at the wall */
const group = (peers: Peer[], tris = 60000) => (s: Sculpt) => {
  s.nearTris = tris; s.farTris = 5000; s.tone = DARK;
  for (const p of peers) s.at({ pos: [p.x, 0, p.z], ry: p.ry ?? 0 }, () => man(s, G0 * (p.k ?? 1), { ...A, headScale: 1.08, ...p.o }, p.dress, 0.0215));
};
/** Hungarian dress: laced dolman, sash, tight trousers in boots, pelisse with a fur edge */
function hussar(c: Ctx, seed = 5) {
  const { s, T, j } = c;
  vest(c, { w: 0.19, low: -0.12, flare: 1.15 });
  for (const sg of SIDES) { const [K_] = legOf(j, sg); s.limb(lerp(T(sg * 0.09, 0, 0), K_, 0.1), K_, 0.1, 0.07, { k: 0.02 }); boot(c, sg, 0.82, 0.05, 0.07, { spur: false }); sleeve(c, sg, 0.062, { amp: 0.013, folds: 5, end: 1.88 }); }
  const G = coat(c, { w: 0.215, waist: 0.205, front: [46, 48, 56, 66], hem: 0.5, flare: 0.29, folds: 7, amp: 0.035, seed });
  c.p(() => {
    for (const e of [0, 1]) for (const [i, p] of G.slice(2).map((r) => r[e ? r.length - 1 : 0]).entries()) for (let n = 0; n < 5; n++) s.ball(add(p, [0.02 * Math.sin(i * 3 + n * 2.1), 0.02 * Math.sin(i * 5 + n * 1.7), 0.012 + 0.012 * Math.cos(i * 2 + n * 2.6)]), 0.021 + 0.004 * (n % 2), { k: 0.008 });
    for (let i = 0; i < 8; i++) { const y = 0.42 - i * 0.04; cord(s, [T(-0.1, y + 0.008, 0.24), T(-0.05, y, 0.26), T(0.05, y, 0.26), T(0.1, y + 0.008, 0.24)], 0.0075); for (const q of [-0.1, 0, 0.1]) stud(s, T(q, y, 0.24), 0.011); }
    sash(c, 0.08, 0.195, 4, 0.018);
    for (const h of [0.56, 0.59]) s.ring(T(0, h, 0.004), 0.06, 0.017, sub(T(0, 1, 0.12), T(0, 0, 0)), { k: 0.006 });
  });
}
/** gown wrapped round the hips of a man in waistcoat and shirt */
const wrap = (c: Ctx) => veil(c.s, [[c.T(-0.2, 0.14, 0.05), c.T(-0.06, 0.12, 0.2), c.T(0.1, 0.16, 0.2), c.T(0.22, 0.24, 0.02)], [[-0.27, 0.75, 0.02], [-0.1, 0.72, 0.24], [0.12, 0.74, 0.22], [0.27, 0.78, 0.0]], [[-0.29, 0.22, 0.0], [-0.1, 0.18, 0.25], [0.14, 0.18, 0.22], [0.29, 0.22, -0.02]]], { folds: 7, amp: 0.045, top: 0.5, seed: 4 }, 0.022 * c.s.scale);
const wig: HumanOpt = { hair: 'long', locks: { wave: 0.014, ends: -0.2, vol: 1.25 } };

const groupFront = group([
  { x: -0.56, z: 0.02, ry: 22, o: { ...wig, girth: 1.02, head: { yaw: 6, pitch: 6 }, age: 0.6, traits: { nose: 1.1, long: 1.04 }, handL: [0.02, 1.2, 0.3], elbowL: [1, -0.5, -0.1], palmL: { palm: [0, 1, 0], dir: [-0.6, 0, 0.8], curl: 0.4 }, handR: [-0.08, 1.14, 0.28], elbowR: [-1, -0.4, 0], palmR: { palm: [0.4, 0.2, -0.8], dir: [0.9, 0.1, 0.2], curl: 0.4 } }, dress: (c) => { court(c, { front: [30, 32, 38, 46], hem: 0.46, seed: 5 }); c.p(() => bookOf(c.s, add(c.j.handL, [-0.06, 0.03, 0.08]), [norm([1, 0, 0.1]), norm([0, 0.5, 0.86]), norm([0, 0.86, -0.5])], 0.1, 0.18)); } },
  { x: 0.55, z: 0.04, ry: -48, o: { hair: 'queue', head: { yaw: -16, pitch: 2 }, age: 0.4, traits: { nose: 1.3, hook: 0.4, long: 1.02 }, handR: [-0.12, 1.08, 0.24], elbowR: [-1, -0.2, -0.2], palmR: { palm: [0.2, -0.1, -1], dir: [0.9, -0.2, 0.2], curl: 0.4 }, handL: [0.33, 0.93, 0.1], elbowL: [0.7, 0.1, -0.7] }, dress: (c) => { court(c, { front: [30, 30, 34, 44], hem: 0.5, seed: 7 }); wrap(c); c.p(() => sash(c, 0.13, 0.2, 4, 0.02)); } },
  { x: 0.02, z: -0.32, ry: 6, k: 1.02, o: { ...wig, head: { yaw: 14, pitch: 4 }, age: 0.7, traits: { nose: 1.1, hollow: 0.3 } }, dress: (c) => { court(c, { hem: 0.4, laced: false, plain: true }); } },
]);
const groupBack = group([
  { x: 0.52, z: 0.04, ry: -28, o: { hair: 'queue', beard: 'moustache', head: { yaw: -8, pitch: 4 }, age: 0.5, traits: { nose: 1.15 }, handR: [-0.22, 1.06, 0.16], elbowR: [-1, 0, -0.2], fistR: true, handL: [0.3, 0.98, 0.16], elbowL: [1, 0, -0.5] }, dress: (c) => { hussar(c); c.p(() => hanger(c.s, c.T(0.23, 0.0, 0.0), [0.2, -0.9, -0.3], 0.8, [0, 0.4, 1], { basket: true })); } },
  { x: -0.54, z: 0.04, ry: 26, o: { hair: 'queue', head: { yaw: 8, pitch: 3 }, age: 0.35, traits: { nose: 1.1, hook: 0.2 }, handR: [-0.33, 0.95, 0.1], elbowR: [-1, 0, -0.5], handL: [0.12, 1.16, 0.26], elbowL: [1, -0.3, -0.1], holdL: [-0.5, 0.8, 0.2] }, dress: (c) => { court(c, { boots: true, front: [26, 22, 30, 46], hem: 0.5, vestLow: -0.12 }); c.p(() => { sash(c, 0.1, 0.195, 4, 0.019); const g = c.j.gripL, d = norm([-0.5, 0.8, 0.2]); c.s.limb(add(g, mul(d, -0.12)), add(g, mul(d, 0.24)), 0.02, 0.02, { k: 0.003 }); }); } },
  { x: 0.0, z: -0.32, k: 1.02, o: { hair: 'queue', beard: 'moustache', head: { yaw: -10, pitch: 2 }, age: 0.7 }, dress: (c) => hussar(c, 8) },
]);
const groupKhm = group([
  { x: -0.62, z: 0.02, ry: 20, o: { hair: 'long', beard: 'moustache', head: { yaw: 10, pitch: 4 }, age: 0.6, traits: { nose: 1.1, jaw: 1.1 }, girth: 1.08, handR: [-0.3, 0.98, 0.12], handL: [0.2, 1.05, 0.22], elbowL: [1, 0, -0.3] }, dress: (c) => { hussar(c, 3); const G = coat(c, { w: 0.24, waist: 0.255, front: [50, 60, 84, 96], hem: 0.12, flare: 0.36, folds: 7, amp: 0.045, back: 0.05 }); c.p(() => { for (const e of [0, 1] as const) lace(c, G, e, { wide: 6, from: 3 }); }); } },
  { x: 0.58, z: 0.05, ry: -22, o: { ...wig, head: { yaw: -14, pitch: 5 }, age: 0.4, footR: [0.16, 0.075, 0.12], footL: [0.1, 0.075, -0.03], kneeR: [-0.05, 0, 1], handR: [-0.04, 1.2, 0.24], elbowR: [-1, -0.4, 0], palmR: { palm: [0, -0.1, -1], dir: [0.95, 0.1, 0.05], curl: 0.3 } }, dress: (c) => { court(c, { front: [26, 26, 40, 66], hem: 0.52, laced: false, vestLow: -0.16 }); } },
  { x: -0.15, z: -0.26, ry: 4, k: 1.03, o: { hair: 'queue', head: { yaw: 8, pitch: 4 }, age: 0.5 }, dress: (c) => { court(c, { hem: 0.44, plain: true, laced: false }); } },
  { x: 0.2, z: -0.08, ry: -4, k: 0.86, o: { hair: 'long', locks: { wave: 0.012, ends: -0.22, vol: 1.0 }, head: { yaw: -4, pitch: 2 }, age: 0.65, traits: { nose: 1.15, hollow: 0.4 } }, dress: (c) => { court(c, { hem: 0.3, plain: true, laced: false, vestLow: -0.22 }); } },
]);
const groupNhm = group([
  { x: -0.6, z: 0.0, ry: 24, o: { ...wig, head: { yaw: 8, pitch: 6 }, age: 0.6, handL: [0.06, 1.14, 0.27], elbowL: [1, -0.4, 0], handR: [-0.08, 1.18, 0.27], elbowR: [-1, -0.4, 0] }, dress: (c) => { court(c, { hem: 0.3, laced: false, plain: true, vestLow: -0.24 }); c.p(() => bookOf(c.s, add(c.j.handL, [-0.05, 0.04, 0.06]), [norm([1, 0, 0.1]), norm([0, 0.5, 0.86]), norm([0, 0.86, -0.5])], 0.09, 0.17)); } },
  { x: 0.56, z: 0.04, ry: -30, o: { hair: 'queue', girth: 1.08, head: { yaw: -6, pitch: 8 }, age: 0.55, traits: { nose: 1.15, jaw: 1.1, lips: 1.15 }, handR: [-0.1, 1.0, 0.36], elbowR: [-1, 0, -0.2], palmR: { palm: [0, -1, 0], dir: [0.6, -0.2, 0.8], curl: 0.3 } }, dress: (c) => { court(c, { hem: 0.46 }); } },
  { x: -0.2, z: -0.3, ry: 8, o: { hair: 'long', locks: { wave: 0.01, ends: -0.16, vol: 0.9 }, head: { yaw: 6, pitch: 3 }, age: 0.7 }, dress: (c) => { court(c, { hem: 0.2, plain: true, laced: false, vestLow: -0.24 }); } },
  { x: 0.24, z: -0.3, ry: -6, o: { hair: 'queue', head: { yaw: -10, pitch: 5 }, age: 0.3, traits: { nose: 1.25, hook: 0.2, jaw: 1.05 } }, dress: (c) => { court(c, { hem: 0.46, plain: true, laced: false }); } },
  { x: 0.05, z: 0.22, ry: -4, k: 0.66, o: { hair: 'queue', headScale: 1.35, girth: 0.92, head: { yaw: 12, pitch: -6 }, traits: { hollow: -0.8, nose: 0.85, jaw: 0.85 }, handR: [-0.12, 1.12, 0.26], elbowR: [-1, -0.3, 0], handL: [0.1, 1.1, 0.26], elbowL: [1, -0.3, 0] }, dress: (c) => { court(c, { hem: 0.55, vestLow: -0.14, plain: true }); c.p(() => { const p = add(lerp(c.j.handL, c.j.handR, 0.5), [0, 0.02, 0.07]); c.s.sheet([[add(p, [-0.13, 0.1, 0.03]), add(p, [0.13, 0.1, 0.03])], [add(p, [-0.13, -0.08, -0.01]), add(p, [0.13, -0.08, -0.01])]], 0.012, { k: 0.002 }); }); } },
], 70000);

// ------------------------------------------------------------------ four virtues on the cornice
const virtue = (o: HumanOpt, extra: (c: Ctx) => void, seed: number) => (s: Sculpt) => {
  s.nearTris = 30000; s.farTris = 2500; s.tone = PATINA;
  s.block([0, 0.36, -0.28], [0.9, 0.72, 0.5], '#6d5a52');
  man(s, 1.42, {
    ...A, female: true, hair: 'bun', headScale: 1.1, pelvis: [0, 0.6, -0.14], footL: [0.12, 0.075, 0.26], footR: [-0.12, 0.075, 0.3], kneeL: [0.2, 0.6, 1], kneeR: [-0.2, 0.6, 1], ...o,
  }, (c) => {
    const { T, j } = c;
    bodice(c, 0.158, 0.135, { folds: 11, amp: 0.012, y: 0.08 });
    for (const sg of SIDES) { const [S, E] = sg > 0 ? [j.shoulderL, j.elbowL] : [j.shoulderR, j.elbowR]; around(s, [S, lerp(S, E, 0.5), lerp(S, E, 0.95)], [0.066, 0.075, 0.08], { folds: 6, amp: 0.016, seed: seed + sg, clear: false }); }
    const f = lerp(j.footL, j.footR, 0.5), kn = lerp(j.kneeL, j.kneeR, 0.5);
    drape(s, [
      hoop(T(0, 0.09, 0), 0.15, 0.14), hoop([0, 0.66, 0.0], 0.24, 0.24), hoop([kn[0] * 0.8, 0.5, kn[2] * 0.62], 0.28, 0.3), hoop([f[0], 0.05, f[2] * 0.7], 0.3, 0.27),
    ], { closed: true, folds: 10, amp: 0.045, top: 0.25, seed, drift: 0.8, hem: 0.015, thick: 0.055 });
    veil(s, [[T(0.06, 0.56, -0.09), T(0.15, 0.52, -0.02), T(0.13, 0.42, 0.13)], [T(0.12, 0.2, -0.17), T(0.26, 0.2, -0.05), T(0.18, 0.12, 0.17)], [[0.2, 0.7, -0.2], [0.34, 0.66, 0.0], [0.1, 0.66, 0.24]], [[0.24, 0.3, -0.1], [0.38, 0.28, 0.12], [0.2, 0.34, 0.36]]], { folds: 6, amp: 0.035, seed: seed + 3, thick: 0.05 }, 0.022 * 1.42);
    c.p(() => { s.tube([...arc(c, 0.22, 0.16, 0.155), arc(c, 0.22, 0.16, 0.155)[0]].map((p) => cling(s, p, 0.002)), 0.014, { k: 0.004, folds: { n: 3, amp: 0.003, twist: 4 } } as never); extra(c); });
  }, 0.0185);
};
const thinking = virtue({ lean: 14, head: { yaw: 6, pitch: 16, tilt: -8 }, handR: [-0.1, 1.24, 0.27], elbowR: [-0.6, -1, 0.3], palmR: { palm: [0.1, 0.5, -0.8], dir: [0.2, 0.9, 0.0], curl: 0.5 }, handL: [0.12, 0.82, 0.3], elbowL: [0.8, -0.7, -0.2], footR: [-0.13, 0.2, 0.36] }, (c) => { const g = add(c.j.handL, [0.02, 0.02, 0.05]); c.s.limb(add(g, [0.05, 0.12, 0]), add(g, [-0.2, -0.75, 0.12]), 0.016, 0.012, { k: 0.002 }); c.s.limb(add(g, [-0.06, 0.03, 0.03]), add(g, [0.1, 0.02, -0.03]), 0.012, 0.012, { k: 0.003 }); }, 3);
const reading = virtue({ lean: 4, head: { yaw: -14, pitch: 14 }, footL: [0.12, 0.1, 0.62], handL: [0.12, 0.9, 0.33], elbowL: [0.8, -0.8, -0.2], palmL: { palm: [-0.2, 0.9, 0.2], dir: [-0.4, 0.1, 0.9], curl: 0.35 }, handR: [-0.16, 0.9, 0.31], elbowR: [-0.8, -0.8, -0.2], palmR: { palm: [0.2, 0.9, 0.2], dir: [0.4, 0.1, 0.9], curl: 0.35 } }, (c) => bookOf(c.s, add(lerp(c.j.handL, c.j.handR, 0.5), [0, 0.035, 0.07]), [[1, 0, 0], norm([0, 0.45, 0.9]), norm([0, 0.9, -0.45])], 0.13, 0.22), 7);
const resting = virtue({ lean: 0, head: { yaw: 16, pitch: 8 }, handL: [0.2, 0.84, 0.24], handR: [-0.2, 0.86, 0.26], elbowR: [-0.8, -0.7, -0.3], elbowL: [0.8, -0.7, -0.3] }, (c) => { for (let i = 0; i < 7; i++) c.s.tube([add(c.j.handR, [0, -0.02, 0.04]), add(c.j.handR, [0.04 * (i - 3), 0.12 + 0.02 * (i % 2), 0.1])], [0.008, 0.013], { k: 0.003 }); }, 11);
const strong = virtue({ lean: -2, head: { yaw: -10, pitch: 2 }, handR: [-0.3, 0.92, 0.26], elbowR: [-0.8, -0.8, -0.3], holdR: [0, 1, 0.05], gripRadius: 0.018, handL: [0.3, 0.86, 0.14], elbowL: [0.7, -0.7, -0.5] }, (c) => {
  const { s, j } = c, g = j.gripR;
  s.slab(add(g, [0.0, -0.36, 0.02]), [0.05, 0.66, 0.02], 0.006, { k: 0.003 }); s.limb(add(g, [-0.11, -0.05, 0]), add(g, [0.11, -0.05, 0]), 0.014, 0.014, { k: 0.004 }); s.limb(add(g, [0, -0.05, 0]), add(g, [0, 0.09, 0]), 0.014, 0.014, { k: 0.004 }); s.ball(add(g, [0, 0.1, 0]), 0.026, { k: 0.004 });
  const p = add(j.handL, [0.1, -0.2, 0.02]); s.ell(p, [0.05, 0.27, 0.2], { k: 0.004 }); s.ring(p, 0.2, 0.014, [1, 0, 0], { k: 0.004 });
  c.f(() => { s.ell(c.H(0, 0.062, -0.022), [0.09, 0.088, 0.108], { k: 0.004 }); s.tube(spline([c.H(-0.08, 0.05, 0.05), c.H(0, 0.078, 0.1), c.H(0.08, 0.05, 0.05)], 4), 0.012, { k: 0.004 }); s.tube(spline([c.H(0, 0.15, 0.06), c.H(0, 0.2, 0.02), c.H(0, 0.205, -0.06), c.H(0, 0.16, -0.14), c.H(0, 0.06, -0.19), c.H(0, -0.03, -0.17)], 3), 0.027, { k: 0.006, folds: { n: 5, amp: 0.004 } } as never); });
}, 5);
void ribbonWall; void ({} as Side);

const w = { place: 'Maria-Theresien-Platz', artist: 'Kaspar von Zumbusch', year: '1888', photo: 'maria-theresia', fixed: true };
const f = (yaw: number) => +(((180 - yaw) % 360 + 360) % 360).toFixed(1);
export default works(
  { ...w, id: 'mt-empress', name: 'Maria Theresa', x: -684.46, z: 176.7, y: 14.16, facing: f(131.7), about: 'The empress on her throne holds out her right hand to her people; in her left are the sceptre and the Pragmatic Sanction, the law by which she inherited.', build: empress },
  { ...w, id: 'mt-kaunitz', name: 'Chancellor Kaunitz', x: -681.7, z: 174.24, y: 4.6, facing: f(131.7), about: 'Wenzel Anton Prince Kaunitz, state chancellor for almost forty years, in the robe of the Golden Fleece.', build: kaunitz },
  { ...w, id: 'mt-swieten', name: 'Gerard van Swieten', x: -686.92, z: 173.94, y: 4.6, facing: f(221.7), about: 'The Dutch physician of Maria Theresa, who reformed the university and the teaching of medicine.', build: swieten },
  { ...w, id: 'mt-liechtenstein', name: 'Prince Wenzel of Liechtenstein', x: -687.22, z: 179.16, y: 4.6, facing: f(311.7), about: 'Joseph Wenzel, Prince of Liechtenstein, who rebuilt the Austrian artillery with his own money.', build: liechtenstein },
  { ...w, id: 'mt-haugwitz', name: 'Count Haugwitz', x: -682.0, z: 179.46, y: 4.6, facing: f(41.7), about: 'Friedrich Wilhelm Count Haugwitz, who gave the monarchy a common administration and taxes for the nobility too.', build: haugwitz },
  { ...w, id: 'mt-group-front', name: 'Bartenstein, Starhemberg and Mercy', x: -683.15, z: 175.54, y: 6.2, facing: f(131.7), about: 'Three diplomats of Maria Theresa in the arch behind Kaunitz.', build: groupFront },
  { ...w, id: 'mt-group-back', name: 'Lacy, Hadik and Nádasdy', x: -685.77, z: 177.86, y: 6.2, facing: f(311.7), about: 'Three generals of Maria Theresa; the Hungarian Hadik once took Berlin for a day.', build: groupBack },
  { ...w, id: 'mt-group-khm', name: 'Grassalkovich, Brukenthal, Riegger and Martini', x: -683.3, z: 178.01, y: 6.2, facing: f(41.7), about: 'Administrators and jurists of Maria Theresa in the arch behind Haugwitz.', build: groupKhm },
  { ...w, id: 'mt-group-nhm', name: 'Eckhel, Pray, Gluck, Haydn and Mozart', x: -685.62, z: 175.39, y: 6.2, facing: f(221.7), about: 'Scholars and musicians, with Mozart still a boy, in the arch behind van Swieten.', build: groupNhm },
  { ...w, id: 'mt-justice', name: 'Justice', x: -684.33, z: 174.4, y: 12.52, facing: f(176.7), about: 'One of the four virtues of the empress at the corners of the cornice.', build: thinking },
  { ...w, id: 'mt-wisdom', name: 'Wisdom', x: -686.76, z: 176.57, y: 12.52, facing: f(266.7), about: 'One of the four virtues of the empress at the corners of the cornice.', build: reading },
  { ...w, id: 'mt-mildness', name: 'Mildness', x: -684.59, z: 179.0, y: 12.52, facing: f(356.7), about: 'One of the four virtues of the empress at the corners of the cornice.', build: resting },
  { ...w, id: 'mt-strength', name: 'Strength', x: -682.16, z: 176.83, y: 12.52, facing: f(86.7), about: 'One of the four virtues of the empress at the corners of the cornice.', build: strong },
);
