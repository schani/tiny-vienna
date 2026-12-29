import { add, lerp, mul, norm, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { boss, cable, leaf } from '../ornament.ts';
import { D2R, SIDES, TAU, ctxOf, pose, type Ctx, type V2 } from './park-lib.ts';
import { onlyNear, dotted, throwOver } from './rest-lib.ts';

/** Madonna of the Marienbrücke: Mary with the Child on a rock under an arch of roses, a pleading woman at her feet */
const B = '#5d6360', BD = '#4a504d', GR = '#b39f90', TOP = 2.44;
const h = (i: number, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

/** open garden rose looking along n */
function rose(s: Sculpt, p: V3, n: V3, r: number, seed: number) {
  const N = norm(n), X = norm(Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [N[2], 0, -N[0]]), Y: V3 = [N[1] * X[2] - N[2] * X[1], N[2] * X[0] - N[0] * X[2], N[0] * X[1] - N[1] * X[0]], F = { m: B, front: null };
  const at = (a: number, q: number, d: number): V3 => add(p, add(add(mul(X, Math.cos(a) * q), mul(Y, Math.sin(a) * q)), mul(N, d)));
  boss(s, p, X, Y, N, [r * 0.86, r * 0.86, r * 0.62], { ...F, n: 10 });
  for (let k = 0; k < 5; k++) { const a0 = seed + k * 1.26; cable(s, [0, 1, 2, 3].map((i) => at(a0 + i * 0.46, r * (0.88 - 0.02 * i), r * (0.12 + 0.1 * Math.sin(i)))), r * 0.17, { ...F, n: 4 }); }
  cable(s, Array.from({ length: 13 }, (_, i) => at(seed + i * 0.78, r * (0.68 - i * 0.05), r * (0.4 + i * 0.018))), r * 0.1, { ...F, n: 4 });
}
const foliage = (s: Sculpt, p: V3, d: V3, n: V3, l: number) => { for (const [e, q] of [[0, 1], [0.9, 0.75], [-0.9, 0.75]] as const) { const x: V3 = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]]; leaf(s, add(p, mul(d, e ? l * 0.25 : l * 0.3)), norm(add(d, mul(x, e))), n, l * q * 0.8, l * q * 0.27, { m: B, front: null, lift: l * 0.12 }); } };

function frame(s: Sculpt) {
  // granite drum with a bowed front, bronze trough on it
  const plan = (w: number, d: number, bulge: number): V2[] => [[-w, -0.4], [-w, d], ...Array.from({ length: 13 }, (_, i): V2 => { const a = (i / 12) * 2 - 1; return [a * w * 0.97, d + bulge * (1 - a * a)]; }), [w, d], [w, -0.4]].reverse() as V2[];
  const lay = (a: [number, number, number], b: [number, number, number], y0: number, y1: number, m: string) => s.frustum(plan(...a), plan(...b), y0, y1, m);
  lay([0.86, 0.24, 0.24], [0.86, 0.24, 0.24], 0, 0.1, GR); lay([0.86, 0.24, 0.24], [0.68, 0.14, 0.2], 0.1, 0.2, GR); lay([0.63, 0.14, 0.18], [0.63, 0.14, 0.18], 0.2, 0.76, GR);
  for (const [a, b, y0, y1] of [[0.635, 0.65, 0.74, 0.77], [0.65, 0.695, 0.77, 0.9], [0.7, 0.725, 0.9, 0.935], [0.725, 0.725, 0.935, 0.97]] as const) lay([a, 0.14 + (a - 0.63) * 0.8, 0.185], [b, 0.14 + (b - 0.63) * 0.8, 0.19], y0, y1, B);
  onlyNear(s, () => { for (let i = 0; i < 31; i++) { const a = ((i + 0.5) / 31) * 2 - 1, n = norm([a * 0.62, 0, 1]), z = (y: number) => 0.165 + 0.32 * (y - 0.77) + 0.187 * (1 - a * a); const x = a * 0.655; cable(s, [[x - 0.018, 0.893, z(0.9)], [x - 0.015, 0.82, z(0.82)], [x, 0.785, z(0.785)], [x + 0.015, 0.82, z(0.82)], [x + 0.018, 0.893, z(0.9)]], 0.0045, { m: B, n: 4, front: null }); boss(s, [x, 0.845, z(0.845)], norm([n[2], 0, -n[0]]), [0, 1, 0], n, [0.01, 0.038, 0.01], { m: B, n: 6, front: null }); } });
  // tablet bent over the bow
  const Rb = 0.63 ** 2 / 2 / 0.18 + 0.09; s.detail(() => s.sheet([0.67, 0.6, 0.45, 0.31, 0.26].map((y, i) => Array.from({ length: 9 }, (_, k): V3 => { const w = i === 0 || i === 4 ? 0.36 : 0.42, x = ((k - 4) / 4) * w; return [x, y, 0.33 - (x * x) / 2 / Rb]; })), 0.022, { k: 0.002 }), 0.012, 0.9);
  dotted(s, 'HEILIGE MARIA', [0, 0.545, 0.3425], 0.095, 0.72, '#7c857f', { face: 'sans', depth: 0.006, bend: Rb }); dotted(s, '-BITTE FÜR UNS-', [0, 0.4, 0.3425], 0.075, 0.6, '#7c857f', { face: 'sans', depth: 0.006, bend: Rb });
  for (const e of SIDES) {
    // piers with chains of eggs down their edges
    s.at({ pos: [e * 0.745, 0, -0.1] }, () => {
      s.block([0, 0.13, 0], [0.34, 0.26, 0.36], BD); s.frustum([[-0.17, 0.18], [0.17, 0.18], [0.17, -0.18], [-0.17, -0.18]], [[-0.13, 0.14], [0.13, 0.14], [0.13, -0.14], [-0.13, -0.14]], 0.26, 0.33, BD);
      s.block([0, 1.2, 0], [0.26, 1.76, 0.26], BD); s.block([0, 1.2, 0.13], [0.11, 1.66, 0.022], BD); s.block([0, 2.1, 0], [0.3, 0.06, 0.3], BD);
      onlyNear(s, () => { for (const q of SIDES) { for (let i = 0; i < 15; i++) { const y = 0.47 + i * 0.108; boss(s, [q * 0.093, y, 0.132], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.019, 0.034, 0.016], { m: B, n: 7, front: null }); cable(s, Array.from({ length: 9 }, (_, k): V3 => [q * 0.093 + Math.cos((k / 8) * TAU) * 0.028, y + Math.sin((k / 8) * TAU) * 0.047, 0.133]), 0.0045, { m: B, n: 4, front: null }); } cable(s, [[q * 0.127, 0.35, 0.131], [q * 0.127, 2.05, 0.131]], 0.006, { m: B, n: 4, front: null }); cable(s, [[q * 0.06, 0.35, 0.141], [q * 0.06, 2.05, 0.141]], 0.006, { m: B, n: 4, front: null }); } });
    });
    // bushes of rose leaves on the piers
    s.detail(() => { s.ell([e * 0.76, 2.21, -0.06], [0.12, 0.13, 0.12], { k: 0.02 }); s.tube([[e * 0.7, 2.28, -0.07], [e * 0.6, 2.44, -0.08]], [0.05, 0.015], { k: 0.02 }); }, 0.03, 0.7);
    onlyNear(s, () => { for (let i = 0; i < 58; i++) { const y = 0.97 - (i / 58) * 1.75, a = i * 2.39996, r = Math.sqrt(1 - Math.min(0.95, y * y)), n: V3 = norm([Math.cos(a) * r, y, Math.sin(a) * r]); if (n[2] < -0.75) continue; const p: V3 = [e * 0.76 + n[0] * 0.14 - e * Math.max(0, n[1]) * 0.05, 2.21 + n[1] * 0.16, -0.06 + n[2] * 0.14]; foliage(s, p, norm([n[0] * 0.5 + (h(i) - 0.5), -1, n[2] * 0.4]), norm([n[0], n[1] + 0.35, n[2] + 0.2]), 0.1 + 0.03 * h(i, 3)); } });
  }
  // the arch: flat bar, a rose tree winding up each side of it
  const Y0 = 2.1, Y1 = 4.3, A = 0.56, H = 0.52, bar = (t: number): V3 => { if (t < 0) return [0, 0, 0]; const L = Y1 - Y0; if (t < L) return [-A, Y0 + t, -0.1]; const u = (t - L) / 1.74; return [-A * Math.cos(u * Math.PI), Y1 + H * Math.sin(u * Math.PI), -0.1]; };
  const T = 1.74 + (Y1 - Y0), P = Array.from({ length: 41 }, (_, i) => bar((i / 40) * T)), all = [...P, [A, Y0, -0.1] as V3];
  cable(s, all, 0.034, { m: B, n: 4, flat: 0.6, front: null, far: true, up: [0, 0, 1] });
  onlyNear(s, () => { for (const e of SIDES) {
    const m = (p: V3): V3 => [p[0] * e, p[1], p[2]], half = (T - 0.87) , W = Array.from({ length: 30 }, (_, i): V3 => { const t = 0.2 + (i / 29) * (half - 0.26), p = bar(t), w = Math.sin(i * 0.85); const out: V3 = p[1] > Y1 ? norm([p[0], p[1] - Y1, 0]) : [-1, 0, 0]; return m(add(add(p, mul(out, 0.045 + 0.04 * w)), [0, 0, 0.03 + 0.03 * Math.cos(i * 0.85)])); });
    cable(s, spline(W, 2), 0.0115, { m: B, n: 5, front: null }); 
    for (let i = 0; i < 9; i++) { const t = 0.42 + i * ((half - 0.5) / 8.2), p = bar(t), out: V3 = p[1] > Y1 ? norm([p[0], p[1] - Y1, 0]) : [i % 2 ? -0.5 : 0.5, 0, 0], q = m(add(p, add(mul(out, 0.03), [0, 0, 0.05]))); rose(s, q, norm([out[0] * e * 0.35, 0.1, 1]), 0.058 + 0.006 * h(i, 9), i * 1.7);
      for (let k = 0; k < 3; k++) { const a = i * 2.1 + k * 2.2, d = norm([Math.cos(a), Math.sin(a), 0.15]); foliage(s, add(q, add(mul(d, 0.045), [0, 0, -0.02])), d, norm([d[0] * 0.3, d[1] * 0.3, 1]), 0.095); }
      foliage(s, m(add(bar(t + 0.13), [0.02, 0, 0.04])), norm([(i % 2 ? 1 : -1) * 0.8, 0.6, 0]), [0, 0, 1], 0.09); }
  } });
}
function rock(s: Sculpt) {
  s.piece(() => {
    const O = { k: 0.07, rough: 0.012 };
    s.ell([0, 1.2, -0.12], [0.56, 0.4, 0.36], O); s.ell([0.06, 1.6, -0.14], [0.5, 0.42, 0.34], O); s.ell([0.02, 2.02, -0.12], [0.44, 0.34, 0.3], O); s.ell([0.0, 2.29, -0.05], [0.43, 0.18, 0.33], O); s.slab([0, 0.98, -0.04], [1.1, 0.1, 0.52], 0.05, O);
    // run of the stone: lumps and washed ridges
    for (const [a, r] of [[[[-0.42, 2.12, 0.06], [-0.2, 2.32, 0.2], [0.06, 2.34, 0.22], [0.26, 2.2, 0.18]], 0.055], [[[-0.4, 2.0, 0.1], [-0.18, 2.13, 0.2], [0.1, 2.16, 0.22], [0.3, 2.08, 0.16]], 0.04], [[[0.1, 2.3, 0.2], [0.32, 2.2, 0.12], [0.42, 1.95, 0.08], [0.48, 1.6, 0.1]], 0.05], [[[-0.56, 1.25, 0.12], [-0.3, 1.08, 0.26], [0.05, 1.05, 0.3], [0.35, 1.12, 0.25], [0.52, 1.35, 0.12]], 0.055], [[[0.2, 2.1, 0.16], [0.36, 1.86, 0.14], [0.42, 1.6, 0.16]], 0.035]] as [V3[], number][]) s.tube(spline(a, 4), r, { k: 0.06 });
  }, 0.024);
}
/** long loose hair from the crown down */
function strands(c: Ctx, runs: V3[][], r: number, n: number, w: number) { const { s } = c; for (const q of runs) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, p = spline(q.map((v, k): V3 => add(v, [u * w * (1 + 0.25 * k), Math.sin(i * 2 + k) * 0.006, -Math.abs(u) * w * 0.5 + 0.007 * Math.sin(k * 1.9 + i)])), 5); s.tube(p, p.map((_, k) => r * (0.6 + 0.5 * Math.sin((k / p.length) * 3)) * (1 - 0.6 * (k / p.length) ** 5)), { k: 0.004 }); } }
function pleading(s: Sculpt) {
  pose(s, {
    p: [0.12, 1.4, 0.13], up: [-0.68, 0.7, 0.2], front: [-0.45, -0.3, 1], k: 1.07, cell: 0.017, female: true, muscle: 0.1, girth: 1.0, hair: 'none', look: [0.5, 0.78, 0.62], age: 0.15, lean: 20,
    traits: { nose: 1.0, lips: 1.0, eyes: 0.8, frown: 0.5, smile: -0.4 },
    handR: [-0.47, 1.8, 0.45], elbowR: [-0.1, -1, 0.35], palmR: { palm: [0.1, 0.5, -0.8], dir: [0.1, 0.9, -0.15], curl: 0.6 }, handL: [0.5, 1.93, 0.36], elbowL: [0, -0.7, 0.3], palmL: { palm: [-0.1, 0.8, 0.5], dir: [0.95, 0.12, 0.1], curl: 0.3, spread: 0.35 },
    footR: [0.22, 1.14, 0.34], kneeR: [-1, 0.25, 0.75], footL: [0.12, 1.08, 0.1], kneeL: [-1, -0.25, 0.35], toes: 10,
  }, (q) => {
    const c = ctxOf(s, q), { H } = c;
    // hollow back and belly folded over the thighs
    c.p(() => { for (let i = 0; i < 3; i++) s.tube([c.T(-0.08, 0.1 + i * 0.035, 0.1), c.T(0, 0.085 + i * 0.035, 0.125), c.T(0.08, 0.1 + i * 0.035, 0.1)], 0.012, { k: 0.02 }); });
    s.detail(() => {
      s.ell(H(0, 0.05, -0.025), [0.092, 0.102, 0.108], { k: 0.012 });
      const h0 = c.j.head; strands(c, [
        [H(0.01, 0.13, 0.03), H(-0.07, 0.11, 0.03), H(-0.1, 0.02, 0.02), add(h0, [-0.12, -0.16, 0.05]), add(h0, [-0.1, -0.28, 0.06])],
        [H(0.01, 0.135, -0.02), H(-0.06, 0.12, -0.05), H(-0.09, 0.03, -0.07), add(h0, [-0.16, -0.17, -0.02]), add(h0, [-0.17, -0.33, 0.02])],
        [H(0.0, 0.13, 0.03), H(0.07, 0.11, 0.02), H(0.095, 0.02, 0.0), add(h0, [0.05, -0.14, 0.02]), add(h0, [0.05, -0.22, 0.05])],
        [H(0.0, 0.12, -0.07), H(0.0, 0.05, -0.11), H(-0.03, -0.06, -0.1), add(h0, [-0.08, -0.3, -0.02]), add(h0, [-0.1, -0.38, 0.0])],
      ], 0.0135, 5, 0.055);
    }, 0.0065 * s.scale, 0.75);
  });
  // her cloak blown out behind the stretched arm, its edge standing up over it
  throwOver(s, [
    [[-0.3, 2.02, 0.08], [-0.14, 2.14, 0.17], [0.08, 2.14, 0.19], [0.3, 2.04, 0.19], [0.52, 1.88, 0.2], [0.66, 1.72, 0.22]],
    [[-0.26, 1.93, 0.12], [-0.12, 2.0, 0.18], [0.08, 2.0, 0.2], [0.3, 1.92, 0.21], [0.52, 1.79, 0.22], [0.71, 1.64, 0.23]],
    [[-0.1, 1.8, 0.14], [0.02, 1.8, 0.19], [0.16, 1.78, 0.22], [0.34, 1.73, 0.23], [0.54, 1.64, 0.24], [0.75, 1.52, 0.25]],
    [[-0.02, 1.6, 0.2], [0.12, 1.58, 0.25], [0.25, 1.57, 0.24], [0.38, 1.55, 0.24], [0.56, 1.52, 0.22], [0.76, 1.46, 0.24]],
    [[-0.08, 1.4, 0.3], [0.08, 1.36, 0.34], [0.26, 1.34, 0.32], [0.42, 1.4, 0.25], [0.56, 1.45, 0.19], [0.74, 1.39, 0.22]],
    [[-0.02, 1.22, 0.34], [0.12, 1.16, 0.36], [0.28, 1.17, 0.31], [0.4, 1.28, 0.22], [0.5, 1.38, 0.14], [0.6, 1.42, 0.12]],
  ], { folds: 5, amp: 0.024, thick: 0.028, top: 0.5, hem: 0.02, clear: 0.01, seed: 3, drift: 2.4 }, 0.016);
  // the other end hangs over the edge at the left and runs under the knees
  throwOver(s, [
    [[-0.36, 1.82, 0.12], [-0.5, 1.74, 0.16], [-0.66, 1.7, 0.2], [-0.76, 1.62, 0.26]], [[-0.4, 1.62, 0.16], [-0.56, 1.58, 0.24], [-0.74, 1.54, 0.28], [-0.88, 1.48, 0.3]], [[-0.42, 1.4, 0.16], [-0.56, 1.36, 0.26], [-0.68, 1.34, 0.27], [-0.78, 1.36, 0.24]], [[-0.34, 1.18, 0.2], [-0.46, 1.14, 0.3], [-0.56, 1.15, 0.28], [-0.62, 1.2, 0.2]], [[-0.18, 1.04, 0.24], [-0.26, 1.0, 0.33], [-0.36, 1.0, 0.31], [-0.44, 1.05, 0.22]],
  ], { folds: 4, amp: 0.026, thick: 0.03, top: 0.5, hem: 0.022, clear: 0.01, seed: 8, drift: 2.4 }, 0.016);
}
/** swallow-tail fall of a hem: runs down from a to b, folding to and fro, wide w */
function cascade(s: Sculpt, a: V3, b: V3, side: V3, out: V3, w: number, n: number, seed: number) {
  s.detail(() => { const row = (v: number) => Array.from({ length: n * 2 + 1 }, (_, i): V3 => { const u = i / (n * 2), z = i % 2 ? 1 : 0, y = lerp(a, b, v * (0.25 + 0.75 * u)); return add(add(y, mul(side, w * (0.2 + 0.8 * v) * ((i % 2 ? 0.1 : 0.9) + 0.12 * Math.sin(i * 2 + seed)))), mul(out, 0.02 + 0.03 * z + 0.012 * u)); }); s.sheet([0, 0.25, 0.5, 0.75, 1].map((v) => row(v)), 0.022, { k: 0.006 }); }, 0.013, 0.7);
}
function madonna(s: Sculpt) {
  s.at({ pos: [-0.01, TOP - 0.01, -0.03], scale: 1.13 }, () => {
    pose(s, {
      p: [0.02, 0.94, 0], up: [0.02, 1, -0.02], front: [-0.04, 0, 1], k: 1, cell: 0.017, female: true, muscle: 0, girth: 0.96, hair: 'none', headScale: 1.02, look: [-0.03, -0.1, 1], age: 0.12, side: 3,
      traits: { nose: 0.95, lips: 0.95, eyes: 1.05, jaw: 0.95 },
      footR: [-0.05, 0.075, 0.17], kneeR: [-0.15, 0, 1], footL: [0.12, 0.07, -0.02], kneeL: [0.2, 0, 1], toes: 8,
      handR: [0.2, 1.31, 0.29], elbowR: [-1, -0.75, 0.15], palmR: { palm: [0.3, 0.1, -0.95], dir: [0.9, 0.35, 0.1], curl: 0.4, spread: 0.15 }, handL: [0.27, 1.045, 0.2], elbowL: [1, -0.6, -0.2], palmL: { palm: [-0.5, 0.8, 0.2], dir: [-0.3, 0.2, 0.9], curl: 0.4 },
    }, (q) => {
      const c = ctxOf(s, q), { H } = c;
      s.detail(() => { s.ell(H(0, 0.045, -0.02), [0.084, 0.094, 0.098], { k: 0.01 });
        strands(c, SIDES.map((e) => [H(e * 0.012, 0.112, 0.068), H(e * 0.056, 0.082, 0.066), H(e * 0.082, 0.02, 0.04), H(e * 0.086, -0.07, 0.035), H(e * 0.09, -0.18, 0.05)]), 0.0105, 5, 0.032); }, 0.0058 * s.scale, 0.75);
    });
    // gown down to the feet, heavy tubular folds beside the relaxed right leg
    const G = (y: number, rx: number, rz: number, cx: number, cz: number, knee = 0): V3[] => Array.from({ length: 13 }, (_, i): V3 => { const a = (-180 + i * 30) * D2R, kn = knee * Math.max(0, Math.cos(a + 0.35)) ** 3; return [cx + Math.sin(a) * (rx + kn), y, cz + Math.cos(a) * (rz + kn)]; });
    throwOver(s, [G(1.34, 0.17, 0.125, 0.02, 0.0), G(1.14, 0.155, 0.135, 0.02, 0.01), G(0.95, 0.2, 0.17, 0.02, 0.0), G(0.72, 0.2, 0.17, 0.02, 0.01, 0.045), G(0.5, 0.19, 0.165, 0.02, 0.02, 0.075), G(0.26, 0.21, 0.18, 0.03, 0.0, 0.03), G(0.05, 0.29, 0.215, 0.05, -0.03)], { folds: 11, amp: 0.02, thick: 0.03, top: 0.15, hem: 0.02, clear: 0.006, seed: 5, drift: 0.7, fall: 0.8 }, 0.0155);
    // mantle: drawn from the right hip across the front to under the Child, its edge rising to the left hip
    throwOver(s, [
      [[0.12, 1.12, -0.2], [-0.12, 1.12, -0.19], [-0.24, 1.1, -0.03], [-0.17, 1.1, 0.16], [0.02, 1.14, 0.21], [0.2, 1.16, 0.18], [0.27, 1.14, 0.04]],
      [[0.14, 0.85, -0.25], [-0.14, 0.86, -0.24], [-0.29, 0.86, -0.04], [-0.21, 0.88, 0.2], [0.0, 0.92, 0.245], [0.19, 0.95, 0.2], [0.29, 0.93, 0.02]],
      [[0.16, 0.5, -0.29], [-0.14, 0.52, -0.28], [-0.33, 0.56, -0.06], [-0.24, 0.66, 0.2], [-0.03, 0.74, 0.265], [0.16, 0.8, 0.225], [0.3, 0.74, 0.02]],
      [[0.18, 0.12, -0.34], [-0.13, 0.14, -0.33], [-0.31, 0.3, -0.09], [-0.27, 0.47, 0.15], [-0.08, 0.58, 0.27], [0.13, 0.68, 0.24], [0.31, 0.58, 0.02]],
    ], { folds: 9, amp: 0.022, thick: 0.03, top: 0.3, hem: 0.024, clear: 0.008, seed: 12, drift: 1.6, fall: 0.5 }, 0.0155);
    cascade(s, [-0.2, 1.05, 0.15], [-0.25, 0.22, 0.17], [-1, 0, 0.1], [-0.2, 0, 1], 0.17, 6, 1); cascade(s, [0.1, 1.08, 0.25], [0.13, 0.5, 0.25], [1, 0, 0.1], [0.1, 0, 1], 0.12, 5, 4);
    // veil over the head, running into the mantle on the shoulders
    throwOver(s, [
      [[-0.115, 1.5, 0.05], [-0.1, 1.63, 0.075], [-0.06, 1.745, 0.075], [0.0, 1.785, 0.075], [0.06, 1.745, 0.075], [0.1, 1.63, 0.075], [0.115, 1.5, 0.05]],
      [[-0.16, 1.46, 0.0], [-0.13, 1.62, 0.01], [-0.085, 1.77, 0.0], [0.0, 1.82, -0.01], [0.085, 1.77, 0.0], [0.125, 1.62, 0.01], [0.14, 1.46, 0.0]],
      [[-0.2, 1.43, -0.06], [-0.13, 1.58, -0.09], [-0.085, 1.7, -0.13], [0.0, 1.74, -0.15], [0.085, 1.7, -0.13], [0.12, 1.58, -0.09], [0.17, 1.43, -0.06]],
      [[-0.23, 1.38, -0.1], [-0.14, 1.44, -0.14], [-0.075, 1.5, -0.17], [0.0, 1.52, -0.18], [0.075, 1.5, -0.17], [0.13, 1.44, -0.14], [0.2, 1.38, -0.1]],
    ], { folds: 6, amp: 0.012, thick: 0.022, top: 0.5, hem: 0.014, clear: 0.004, seed: 2 }, 0.0125);
    // over the right arm: falls from the shoulder in a deep bag below the elbow
    throwOver(s, [
      [[-0.06, 1.5, 0.09], [-0.12, 1.5, 0.03], [-0.13, 1.48, -0.07], [-0.08, 1.46, -0.15]],
      [[-0.1, 1.4, 0.19], [-0.22, 1.42, 0.06], [-0.24, 1.38, -0.08], [-0.14, 1.32, -0.19]],
      [[-0.07, 1.32, 0.27], [-0.27, 1.28, 0.16], [-0.32, 1.24, -0.04], [-0.17, 1.16, -0.21]],
      [[-0.04, 1.25, 0.3], [-0.26, 1.13, 0.26], [-0.38, 1.08, 0.02], [-0.2, 1.0, -0.22]],
      [[-0.1, 1.2, 0.27], [-0.24, 1.02, 0.22], [-0.35, 0.96, 0.03], [-0.21, 0.88, -0.22]],
    ], { folds: 6, amp: 0.026, thick: 0.03, top: 0.5, hem: 0.022, clear: 0.008, seed: 21, drift: 2 }, 0.0155);
    // left shoulder and sleeve under the Child
    throwOver(s, [
      [[0.07, 1.5, 0.05], [0.13, 1.49, -0.03], [0.1, 1.46, -0.14]], [[0.2, 1.4, 0.1], [0.25, 1.38, -0.04], [0.16, 1.32, -0.19]], [[0.27, 1.22, 0.14], [0.33, 1.2, -0.04], [0.19, 1.14, -0.22]], [[0.27, 1.06, 0.18], [0.35, 1.02, -0.03], [0.2, 0.96, -0.23]], [[0.23, 0.92, 0.17], [0.32, 0.84, -0.02], [0.2, 0.8, -0.23]],
    ], { folds: 5, amp: 0.026, thick: 0.028, top: 0.5, hem: 0.022, clear: 0.006, seed: 31, drift: 1.6 }, 0.0155);
    // the Child leans on her breast, arm round her neck
    pose(s, {
      p: [0.25, 1.17, 0.2], up: [-0.22, 1, -0.06], front: [-0.8, 0, 0.3], k: 0.5, cell: 0.017, child: true, muscle: 0, girth: 1.12, hair: 'none', headScale: 1.16, look: [-0.55, 0.05, 0.85],
      handR: [0.0, 1.36, 0.2], elbowR: [-0.2, -0.6, 0.8], handL: [0.08, 1.45, 0.12], elbowL: [-0.3, 0.3, -1], footR: [0.1, 1.0, 0.34], kneeR: [-1, 0.6, 0.5], footL: [0.21, 0.94, 0.3], kneeL: [-1, 0.2, 0.4], toes: 5,
    }, (q) => { const c = ctxOf(s, q), { H } = c; s.detail(() => { s.ell(H(0, 0.05, -0.03), [0.106, 0.108, 0.122], { k: 0.01 }); for (let i = 0; i < 34; i++) { const u = ((i * 0.618) % 1) * 2 - 1, t = (30 + (i / 34) * 180) * D2R, w = Math.sqrt(1 - u * u * 0.9), p = H(u * 0.112, 0.05 + Math.sin(t) * 0.116 * w, -0.03 + Math.cos(t) * 0.13 * w); s.tube(Array.from({ length: 6 }, (_, k): V3 => add(p, [Math.cos(i + k) * 0.017, Math.sin(i + k) * 0.017, 0.003 * k])), 0.0125, { k: 0.004 }); } }, 0.0052, 0.75); });
  });
}
const here = { place: 'Marienbrücke', x: 504.2, z: -737.3, y: 1.31, facing: 119, photo: 'marienmadonna', clear: 0 };
export default works({
  ...here, id: 'marienbruecke-madonna', name: 'Madonna of the Marienbrücke', about: 'Mary with the Child on the parapet of the bridge.',
  build: (s: Sculpt) => { s.nearTris = 46000; s.farTris = 1300; s.tone = B; madonna(s); },
}, {
  ...here, id: 'marienbruecke-rosenbogen', name: 'Madonna of the Marienbrücke, rose arch and pleading woman', about: 'A woman in distress stretches out her arm at the foot of the rock; roses climb over the arch.',
  build: (s: Sculpt) => { s.nearTris = 62000; s.farTris = 1800; s.tone = B; frame(s); rock(s); pleading(s); },
});
