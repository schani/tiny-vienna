import { add, mul, norm, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, TAU, type V2 } from './park-lib.ts';
import { bows } from './rest-lib.ts';

/** Six columns by Wander Bertoni on Theodor-Herzl-Platz, from four photographs of the whole square. y counts from the top of the pedestal. */
const M = '#c6c1b6', D2 = Math.PI / 180;
const h = (i: number, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const at = (a: number, r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
/** pedestal of rough courses with sunk joints, smooth plinths over it; returns the height of its top */
function base(s: Sculpt, w: number, courses: number[], steps: [number, number][]) {
  const sq = (g: number): V2[] => [[-g / 2, g / 2], [g / 2, g / 2], [g / 2, -g / 2], [-g / 2, -g / 2]]; let y = 0;
  for (const c of courses) { s.frustum(sq(w), sq(w), y, y + c, '#bdb8ac'); y += c; s.frustum(sq(w - 0.05), sq(w - 0.05), y, y + 0.025, '#8f8a80'); y += 0.025; }
  for (const [g, d] of steps) { s.frustum(sq(g), sq(g), y, y + d - 0.012, M); s.frustum(sq(g), sq(g - 0.024), y + d - 0.012, y + d, M); y += d; }
  return y;
}
/** closed roll of stone round the column, its height and reach waving */
function hoop(s: Sculpt, y: number, r: number, t: number, o: { wave?: number; n?: number; ph?: number; reach?: number; flat?: number; tilt?: number; k?: number; from?: number; to?: number } = {}) {
  const { wave = 0, n = 2, ph = 0, reach = 0, flat = 1, tilt = 0, k = 0.02, from = 0, to = TAU } = o, N = 26;
  s.tube(Array.from({ length: N + 1 }, (_, i) => { const a = from + (i / N) * (to - from); return at(a, r + reach * Math.sin(a * (n + 1) + ph * 2), y + wave * Math.sin(a * n + ph) + tilt * Math.cos(a - ph)); }), Array.from({ length: N + 1 }, (_, i) => t * (1 + 0.18 * Math.sin(i * 1.3 + ph))), { k, squash: [[0, 1, 0], flat] });
}
const shaft = (s: Sculpt, y0: number, y1: number, r0: number, r1: number, n: number, amp = 0.012) => s.tube([[0, y0, 0], [0, (y0 + y1) / 2, 0], [0, y1, 0]], [r0, (r0 + r1) / 2, r1], { k: 0.008, folds: { n, amp } });
/** flutes as sunk grooves */
const flutes = (s: Sculpt, y0: number, y1: number, r0: number, r1: number, n: number, g = 0.012) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; s.tube([at(a, r0 + g * 0.3, y0), at(a, r1 + g * 0.3, y1)], g, { cut: true, k: 0.004 }); } };
const lump = (s: Sculpt, a: number, r: number, y: number, e: V3, k = 0.02) => s.ell(at(a * D2, r, y), e, { k });

/** the world in layers: strata, broken rock, crystals, seed, ornament, a ribbed ball on top */
function layers(s: Sculpt) {
  const y0 = base(s, 1.12, [0.42, 0.2], [[1.12, 0.14], [0.84, 0.2]]);
  s.at({ pos: [0, y0, 0] }, () => {
    s.piece(() => { s.tube([[0, -0.03, 0], [0, 0.5, 0], [0, 1.0, 0]], [0.27, 0.26, 0.26], { k: 0.02 });
      for (let i = 0; i < 5; i++) { const y = 0.2 + i * 0.185, ph = i * 1.9; for (const [r, t] of [[0.2, 0.1], [0.27, 0.095], [0.33, 0.085], [0.365, 0.072]]) hoop(s, y, r, t, { wave: 0.04 * (r / 0.36), n: 2, ph, reach: 0.012, tilt: 0.03 * (r / 0.36), flat: 0.72, k: 0.012 }); }
    }, 0.018);
    s.piece(() => { s.tube([[0, 0.98, 0], [0.01, 1.15, 0], [-0.01, 1.38, 0], [0, 1.6, 0]], [0.36, 0.3, 0.215, 0.14], { k: 0.012, rough: 0.02 }); for (let i = 0; i < 170; i++) { const v = h(i), a = h(i, 1) * TAU, r = 0.355 - v * 0.195; s.ell(at(a, r, 1.02 + v * 0.56), [0.025 + 0.035 * h(i, 2), 0.02 + 0.03 * h(i, 3), 0.032], { k: 0.004, rz: h(i, 4) * 90, ry: a / D2 }); } }, 0.014);
    // crystals: sharp prisms leaning together
    s.piece(() => { s.tube([[0, 1.5, 0], [0, 1.8, 0], [0, 2.2, 0]], [0.13, 0.11, 0.09], { k: 0.004 });
      for (let i = 0; i < 6; i++) hoop(s, 1.62 + i * 0.035, 0.14 + 0.01 * (i % 2), 0.014, { from: 0.4 + 0.1 * i, to: 2.0 + 0.05 * i, k: 0.003, flat: 0.8, tilt: 0.03 });
    }, 0.0125);
    for (let i = 0; i < 22; i++) { const low = i < 13, a = i * 2.39996, r = low ? 0.1 : 0.06, y = low ? 1.5 + 0.12 * h(i) : 1.7 + 0.12 * h(i), w = (low ? 0.085 : 0.07) * (0.8 + 0.5 * h(i, 1)), l = low ? 0.26 + 0.24 * h(i, 2) : 0.3 + 0.2 * h(i, 2), o = low ? 0.13 * h(i, 3) + 0.02 : -0.02, c = at(a, r, 0), T = at(a + 0.2, r + o, 0), M1 = at(a + 0.05, r + o * 0.8 + 0.03, 0), q = (p: V3, g: number): V2[] => [0, 1, 2, 3].map((k): V2 => { const b = a + 0.4 + (k * TAU) / 4; return [p[0] + Math.sin(b) * g, p[2] + Math.cos(b) * g]; });
      s.frustum(q(c, w * 0.7), q(M1, w), y - 0.06, y + l * 0.38, M); s.frustum(q(M1, w), q(T, 0.004), y + l * 0.38, y + l, M); }
    s.piece(() => {
      s.tube([[0, 2.12, 0], [0, 2.26, 0], [0, 2.46, 0], [0, 2.66, 0], [0, 2.78, 0]], [0.09, 0.145, 0.168, 0.15, 0.11], { k: 0.01 });
      // the opened seed: lens with lips and kernels, on two sides
      for (const e of [0.5, 0.5 + Math.PI]) { for (const [w, t] of [[0.62, 0.02], [0.42, 0.015]]) for (const q of SIDES) s.tube(Array.from({ length: 9 }, (_, i) => { const v = i / 8; return at(e + q * w * Math.sin(v * Math.PI), 0.162, 2.24 + v * 0.44); }), t, { k: 0.008 }); for (let i = 0; i < 5; i++) s.ell(at(e + 0.12 * Math.sin(i * 2), 0.17, 2.34 + i * 0.06), [0.035, 0.022, 0.025], { k: 0.006, ry: e / D2 }); }
      for (let i = 0; i < 7; i++) s.tube([at(3.0 + i * 0.09, 0.17, 2.3), at(3.0 + i * 0.09, 0.168, 2.6)], 0.008, { cut: true, k: 0.004 });
      // ornament: bands, volutes, waves
      s.tube([[0, 2.72, 0], [0, 3.02, 0]], [0.13, 0.12], { k: 0.006 }); for (const y of [2.73, 2.96]) hoop(s, y, 0.142, 0.017, { k: 0.005 });
      for (let i = 0; i < 6; i++) { const a = i * (TAU / 6); s.tube(Array.from({ length: 12 }, (_, k) => { const g = k * 0.62, r = 0.043 * (1 - k / 14); return at(a + (Math.cos(g) * r) / 0.14, 0.142, 2.845 + Math.sin(g) * r); }), 0.01, { k: 0.003 }); }
      s.tube([[0, 3.0, 0], [0, 3.24, 0]], [0.11, 0.1], { k: 0.006 }); for (let i = 0; i < 4; i++) hoop(s, 3.03 + i * 0.05, 0.125 - i * 0.006, 0.02, { wave: 0.018, n: 3, ph: i * 1.6, k: 0.006, flat: 0.8 });
      for (let i = 0; i < 6; i++) { const a = i * (TAU / 6); s.tube([at(a, 0.115, 3.2), at(a, 0.142, 3.26), at(a, 0.13, 3.3)], [0.045, 0.035, 0.008], { k: 0.01 }); }
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; s.ell(at(a, 0.055, 3.4), [0.05, 0.14, 0.075], { k: 0.006, ry: a / D2 }); }
    }, 0.0105);
  });
}
/** fluted stump of a Doric column out of which a soft spiral grows */
function antagonism(s: Sculpt) {
  const y0 = base(s, 1.08, [0.38, 0.26], [[1.02, 0.16], [0.8, 0.15]]);
  s.at({ pos: [0, y0, 0] }, () => {
    s.piece(() => { s.tube([[0, -0.02, 0], [0, 0.6, 0], [0, 1.2, 0]], [0.33, 0.285, 0.235], { k: 0.01 }); flutes(s, 0, 1.13, 0.33, 0.24, 26, 0.0135);
      for (const [y, t] of [[0.95, 0.03], [1.03, -0.04], [1.07, 0.02]]) hoop(s, y, 0.262, 0.0105, { tilt: t, ph: 0.8, k: 0.004 });
      for (let i = 0; i < 64; i++) { const a = (i / 32) * TAU + (i > 31 ? 0.1 : 0); s.ell(at(a, 0.243, 1.16 + (i > 31 ? 0.055 : 0) + 0.025 * h(i)), [0.03, 0.024, 0.026], { k: 0.006, rz: h(i, 2) * 180, ry: a / D2 }); }
      // little relief of plants at the foot
      for (let i = 0; i < 7; i++) s.tube([at(0.5 + i * 0.05, 0.325, 0.05), at(0.45 + i * 0.07, 0.325, 0.16 + 0.05 * Math.sin(i * 2)), at(0.4 + i * 0.09, 0.318, 0.24 + 0.04 * Math.sin(i * 3))], [0.012, 0.014, 0.007], { k: 0.005 });
    }, 0.0155);
    s.piece(() => {
      s.tube([[0, 1.24, 0], [0, 1.8, 0], [0, 2.4, 0], [0, 2.8, 0]], [0.24, 0.19, 0.12, 0.05], { k: 0.03 });
      // the roll climbs in eight turns that grow together
      const P: V3[] = [], R: number[] = [], T = 6.5; for (let i = 0; i <= T * 18; i++) { const u = i / (T * 18), a = u * T * TAU, r = 0.235 * (1 - u) ** 0.75 + 0.02; const y = 1.36 + 1.44 * (1 - (1 - u) ** 1.25) + 0.03 * Math.sin(a * 0.5 + 1) * (1 - u); const w = 1 + 0.2 * Math.sin(a * 1.37 + 1); P.push([Math.sin(a) * r * w, y + 0.02 * Math.sin(a * 2.3), Math.cos(a) * r]); R.push((0.115 * (1 - u) ** 0.55 + 0.04) * (1 + 0.14 * Math.sin(a * 1.7))); }
      s.tube(P, R, { k: 0.028 }); s.ell([0.0, 2.86, 0.0], [0.1, 0.075, 0.1], { k: 0.03 }); s.ell([0.02, 1.38, 0], [0.3, 0.11, 0.29], { k: 0.04 });
    }, 0.02);
  });
}
/** ruins below, a veiled head without a whole face above */
function mourning(s: Sculpt) {
  const y0 = base(s, 0.98, [0.4, 0.33], [[0.86, 0.13], [0.72, 0.2]]);
  s.at({ pos: [0, y0, 0] }, () => {
    s.piece(() => { const b = (x: number, y: number, z: number, w: number, hh: number, d: number, ry = 0) => s.slab([x, y, z], [w, hh, d], 0.008, { k: 0.004, ry });
      b(0, 0.06, 0, 0.62, 0.14, 0.6); b(-0.02, 0.36, 0, 0.44, 0.56, 0.46); b(0.06, 0.46, 0.05, 0.46, 0.3, 0.4, 4); b(-0.05, 0.62, -0.03, 0.52, 0.06, 0.5, -3); b(0.24, 0.66, 0.14, 0.3, 0.045, 0.22, 12); b(0.2, 0.22, 0.2, 0.26, 0.06, 0.2, -6); b(0.22, 0.42, 0.2, 0.24, 0.05, 0.2, 5);
      for (const [x, y, z] of [[0.18, 0.32, 0.26], [0.27, 0.33, 0.16], [0.2, 0.53, 0.25], [0.29, 0.52, 0.12], [0.16, 0.13, 0.28], [0.26, 0.12, 0.22]]) s.drum([x, y - 0.055, z], [x, y + 0.055, z], 0.05, { k: 0.004 });
      for (let i = 0; i < 6; i++) s.tube([[-0.2 + i * 0.035, 0.16, 0.232], [-0.2 + i * 0.035, 0.5, 0.232]], 0.009, { cut: true, k: 0.003 }); s.drum([-0.12, 0.36, -0.2], [-0.12, 0.36, -0.28], 0.075, { k: 0.004 }); s.drum([-0.21, 0.42, 0.05], [-0.28, 0.42, 0.05], 0.05, { k: 0.004 });
    }, 0.0145);
    s.piece(() => {
      // heap of limbs and stones, a big ball on its ledge
      s.tube([[0, 0.66, 0], [0, 0.95, 0]], [0.23, 0.2], { k: 0.01 }); for (let i = 0; i < 46; i++) { const a = h(i) * TAU, v = h(i, 1); s.tube(spline([at(a, 0.23, 0.7 + v * 0.22), at(a + 0.25, 0.265, 0.72 + v * 0.22 + 0.04 * h(i, 2)), at(a + 0.5, 0.235, 0.69 + v * 0.24)], 3), 0.022 + 0.016 * h(i, 3), { k: 0.008 }); }
      s.ell([0.25, 0.79, 0.15], [0.105, 0.09, 0.1], { k: 0.008 }); s.ell([0.23, 0.91, 0.12], [0.055, 0.06, 0.055], { k: 0.01 }); s.ell([0.18, 0.99, 0.1], [0.05, 0.045, 0.045], { k: 0.01 }); s.ell([0.33, 0.86, 0.1], [0.045, 0.04, 0.045], { k: 0.01 });
    }, 0.0135);
    s.piece(() => {
      s.tube([[0, 0.94, 0], [0, 1.45, 0]], [0.205, 0.185], { k: 0.006 }); flutes(s, 1.0, 1.4, 0.203, 0.188, 20, 0.0125);
      s.slab([0, 1.45, 0], [0.4, 0.1, 0.4], 0.012, { k: 0.004 }); s.slab([0, 1.56, 0], [0.42, 0.12, 0.42], 0.012, { k: 0.004 }); s.slab([0, 1.67, 0], [0.46, 0.11, 0.46], 0.012, { k: 0.004 });
      for (const [y, p] of [[1.505, 0], [1.615, 2]]) for (let r = 0; r < 4; r++) { const a = r * 90; const f = (u: number, d: number): V3 => { const q = a * D2; return [Math.cos(q) * u + Math.sin(q) * 0.222, y + d, -Math.sin(q) * u + Math.cos(q) * 0.222]; }; s.tube(spline([f(-0.22, 0), f(-0.08, 0.025 * Math.sin(p + r)), f(0.06, -0.02), f(0.22, 0.01)], 4), 0.012, { cut: true, k: 0.004 }); }
    }, 0.0135);
    // the head: a tall gourd, hood open towards the middle of the square
    s.at({ pos: [0, 1.7, 0], ry: 62 }, () => s.detail(() => {
      s.tube([[0, 0.0, 0], [0, 0.25, 0], [0, 0.6, 0], [0, 0.92, 0], [0, 1.05, 0]], [0.165, 0.185, 0.215, 0.195, 0.14], { k: 0.03 }); s.ell([0, 1.05, 0], [0.145, 0.135, 0.145], { k: 0.03 });
      s.ell([0, 0.82, 0.2], [0.125, 0.25, 0.1], { cut: true, k: 0.02 });
      for (const e of SIDES) for (let i = 0; i < 4; i++) bows(s, [[[e * 0.02, 1.12 + i * 0.012, 0.13 - i * 0.03], [e * (0.12 + i * 0.012), 1.0 + i * 0.01, 0.15 - i * 0.035], [e * (0.17 + i * 0.014), 0.76, 0.17 - i * 0.045], [e * (0.13 + i * 0.012), 0.5 - i * 0.05, 0.2 - i * 0.03], [e * 0.03, 0.4 - i * 0.08, 0.25]]], 0.027, 0.008);
      for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.034; s.tube([[x, 0.05, Math.sqrt(0.165 ** 2 - x * x)], [x * 0.95, 0.4 + 0.05 * Math.sin(i), Math.sqrt(0.2 ** 2 - x * x)]], 0.0085, { cut: true, k: 0.006 }); }
      // back of the cloth, a few long ridges
      for (let i = 0; i < 6; i++) { const a = (115 + i * 26) * D2; s.tube(spline([at(a, 0.17, 0.02), at(a, 0.19, 0.3), at(a, 0.215, 0.6), at(a, 0.19, 0.93), at(a, 0.1, 1.1)], 4), 0.016, { k: 0.007 }); }
      // what is left of the face: slabs of brow, nose, lips and chin
      for (const [y, w, d, t, x] of [[1.0, 0.13, 0.05, 0.028, 0.0], [0.945, 0.17, 0.085, 0.03, 0.01], [0.89, 0.12, 0.06, 0.03, -0.015], [0.83, 0.15, 0.1, 0.03, 0.015], [0.775, 0.09, 0.115, 0.034, 0.0], [0.71, 0.13, 0.08, 0.03, 0.0], [0.655, 0.1, 0.09, 0.03, 0.01], [0.6, 0.11, 0.06, 0.035, 0.0]]) s.slab([x, y, 0.12 + d / 2], [w, t, d + 0.05], 0.007, { k: 0.004, ry: x * 400 });
      s.ell([0, 0.8, 0.13], [0.055, 0.2, 0.05], { k: 0.01 });
    }, 0.0085, 0.8));
  });
}
/** stout: two legs, folded cloth, double hams, a squashed mask, a bundle of pipes bound with bandages */
function matter(s: Sculpt) {
  const y0 = base(s, 1.2, [0.42, 0.3], [[1.14, 0.18], [0.8, 0.16]]);
  s.at({ pos: [0, y0, 0] }, () => {
    s.piece(() => {
      for (const e of SIDES) { s.tube([[e * 0.12, -0.02, 0], [e * 0.125, 0.35, 0], [e * 0.13, 0.65, 0]], [0.155, 0.15, 0.16], { k: 0.012, squash: [[1, 0, 0], 0.85] }); s.tube([[e * 0.1, -0.02, -0.12], [e * 0.1, 0.65, -0.12]], 0.13, { k: 0.02 }); }
      for (let i = 0; i < 4; i++) s.slab([0.02 * Math.sin(i * 2), 0.64 + i * 0.058, 0], [0.66 - 0.06 * (i % 2), 0.066, 0.6 - 0.05 * (i % 2)], 0.012, { k: 0.008, ry: 5 * Math.sin(i * 3), rz: 3 * Math.cos(i * 2) });
      for (const [a, b] of [[-0.5, 0.35], [0.2, 0.9], [2.4, 3.2], [3.6, 4.4]]) s.tube([at(a, 0.33, 0.74), at((a + b) / 2, 0.31, 0.56), at(b, 0.33, 0.7)], [0.05, 0.065, 0.05], { k: 0.014, squash: [[0, 0, 1], 0.6] });
    }, 0.0175);
    s.piece(() => {
      for (const t of [0, Math.PI]) { for (const e of SIDES) { s.ell([e * 0.155, 1.0, Math.cos(t) * 0.12], [0.175, 0.185, 0.2], { k: 0.008 }); s.ell([e * 0.165, 1.32, Math.cos(t) * 0.12], [0.185, 0.25, 0.22], { k: 0.008 }); } s.ell([0.2 * Math.cos(t), 1.11, 0.16 * Math.cos(t)], [0.11, 0.1, 0.1], { k: 0.012 }); }
      s.tube([[0, 0.85, 0], [0, 1.56, 0]], 0.2, { k: 0.01 });
      // mask pressed flat between the blocks: eyes, nose and lips on two sides
      s.slab([0, 1.79, 0], [0.5, 0.46, 0.48], 0.06, { k: 0.02 });
      for (const r of [0, 180]) s.at({ ry: r + 12 }, () => {
        for (const e of SIDES) { s.tube(spline([[e * 0.03, 1.93, 0.27], [e * 0.1, 1.98, 0.28], [e * 0.2, 1.95, 0.25], [e * 0.26, 1.86, 0.18]], 4), 0.026, { k: 0.008 }); s.ell([e * 0.12, 1.9, 0.25], [0.055, 0.042, 0.045], { k: 0.006 }); s.ring([e * 0.12, 1.9, 0.275], 0.055, 0.013, [0, 0, 1], { k: 0.005 }); s.ell([e * 0.23, 1.8, 0.18], [0.07, 0.06, 0.08], { k: 0.012 }); }
        s.tube([[0, 1.95, 0.25], [0.01, 1.86, 0.3], [0.0, 1.8, 0.32]], [0.03, 0.04, 0.052], { k: 0.012 });
        for (const [y, z, t] of [[1.725, 0.29, 0.036], [1.665, 0.28, 0.04]]) s.tube(spline([[-0.2, y - 0.02, 0.22], [-0.09, y + 0.022, z], [0, y - 0.004, z + 0.012], [0.09, y + 0.022, z], [0.2, y - 0.02, 0.22]], 4), [0.012, ...Array(15).fill(t), 0.012], { k: 0.006 });
        s.slab([0.02, 1.6, 0.2], [0.42, 0.05, 0.16], 0.015, { k: 0.008, rz: 3 });
      });
      for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.1; s.tube([at(a, 0.235, 2.0), at(a, 0.24, 2.3), at(a, 0.235, 2.7)], [0.088, 0.09, 0.088], { k: 0.004 }); } s.drum([0, 2.02, 0], [0, 2.7, 0], 0.22, { k: 0.01 });
      for (let i = 0; i < 9; i++) hoop(s, 2.6 + (i % 5) * 0.07, 0.315, 0.026, { tilt: 0.05 * Math.sin(i * 2.4), ph: i * 1.7, wave: 0.012, n: 3, k: 0.008, flat: 1.2 });
      s.drum([0, 2.6, 0], [0, 2.93, 0], 0.29, { k: 0.02 }); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.27 * Math.sqrt((i + 0.5) / 14); s.ell(at(a, r, 2.94), [0.07, 0.035 + 0.02 * h(i), 0.06], { k: 0.015 }); }
    }, 0.0165);
  });
}
/** Apollo's fluted column, burst open in the middle by growing, swelling forms */
function apollo(s: Sculpt) {
  const y0 = base(s, 1.14, [0.24, 0.24, 0.24], [[0.98, 0.2]]);
  s.at({ pos: [0, y0, 0] }, () => {
    s.piece(() => {
      // crumpled skin lying round the foot
      for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU, r = 0.36 + 0.05 * Math.sin(i * 2.3); s.sheet([[at(a - 0.35, 0.24, 0.2 + 0.05 * h(i)), at(a, 0.26, 0.24), at(a + 0.35, 0.24, 0.17)], [at(a - 0.32, r, 0.13 + 0.07 * h(i, 1)), at(a, r + 0.04, 0.16 + 0.09 * h(i, 2)), at(a + 0.32, r, 0.1)], [at(a - 0.3, r + 0.08, 0.02), at(a, r + 0.13, 0.05 + 0.05 * h(i, 3)), at(a + 0.3, r + 0.07, 0.015)]], 0.04, { k: 0.018 }); }
      s.tube([[0, 0, 0], [0, 0.7, 0], [0, 1.5, 0]], [0.265, 0.245, 0.215], { k: 0.01 }); flutes(s, 0.18, 1.42, 0.26, 0.218, 18, 0.0175);
    }, 0.0165);
    s.piece(() => {
      s.tube([[0, 1.4, 0], [0, 2.1, 0], [0, 2.7, 0]], [0.23, 0.225, 0.19], { k: 0.02 });
      // rolls over the capital, then ears, eyes, breasts and fruit pushing out on every side
      for (let i = 0; i < 6; i++) hoop(s, 1.46 + i * 0.05, 0.25 + 0.02 * Math.sin(i * 2), 0.052, { from: i * 1.3, to: i * 1.3 + 2.9, wave: 0.035, n: 2, ph: i, k: 0.012, flat: 0.8 });
      for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1.76 + (i / 26) * 0.84, r = 0.225; const t = i % 4; if (t === 0) { s.ell(at(a, r + 0.03, y), [0.105, 0.11, 0.1], { k: 0.01 }); s.ring(at(a, r + 0.105, y), 0.058, 0.014, at(a, 1, 0), { k: 0.006 }); } else if (t === 1) s.tube(spline([at(a - 0.55, r, y - 0.1), at(a - 0.2, r + 0.07, y - 0.02), at(a + 0.15, r + 0.075, y + 0.06), at(a + 0.5, r, y + 0.03)], 4), 0.056, { k: 0.01 }); else if (t === 2) for (const q of SIDES) s.tube(Array.from({ length: 7 }, (_, k) => at(a + q * 0.42 * Math.sin((k / 6) * Math.PI), r + 0.035, y - 0.13 + k * 0.043)), 0.032, { k: 0.008 }); else { s.ell(at(a, r + 0.02, y), [0.075, 0.12, 0.07], { k: 0.01, rz: 25 }); s.tube([at(a - 0.3, r + 0.05, y + 0.1), at(a + 0.3, r + 0.05, y + 0.07)], 0.024, { k: 0.008 }); } }
      // broken abacus with a big gourd hanging from its corner
      s.slab([0.03, 2.68, 0], [0.5, 0.075, 0.46], 0.012, { k: 0.008, rz: -3, ry: 14 }); s.slab([-0.02, 2.61, 0.02], [0.44, 0.06, 0.4], 0.012, { k: 0.008, rz: 4, ry: -8 }); lump(s, 235, 0.27, 2.55, [0.13, 0.15, 0.13]); lump(s, 60, 0.24, 2.5, [0.1, 0.13, 0.1]); s.tube([at(1.05, 0.24, 2.6), at(1.05, 0.25, 2.8), at(1.05, 0.22, 2.95)], [0.09, 0.055, 0.06], { k: 0.02 });
    }, 0.0155);
    s.piece(() => {
      s.tube([[0, 2.68, 0], [0, 3.2, 0], [0, 3.68, 0]], [0.18, 0.168, 0.152], { k: 0.008 }); flutes(s, 2.76, 3.6, 0.178, 0.156, 16, 0.0125);
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; s.ell(at(a, 0.158, 3.63), [0.017, 0.03, 0.017], { k: 0.003 }); } hoop(s, 3.69, 0.162, 0.024, { k: 0.006 }); hoop(s, 3.75, 0.172, 0.026, { k: 0.006, wave: 0.006 });
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; s.ell(at(a, 0.09, 3.87), [0.085, 0.1, 0.09], { k: 0.008 }); } s.ell([0, 3.97, 0], [0.095, 0.075, 0.095], { k: 0.01 });
    }, 0.0135);
  });
}
/** pillar of a woman's body, bound and draped */
function hellas(s: Sculpt) {
  const y0 = base(s, 1.02, [0.22, 0.22, 0.22], [[0.96, 0.18], [0.62, 0.1]]);
  s.at({ pos: [0, y0, 0] }, () => {
    s.piece(() => {
      s.tube([[0, -0.01, 0], [0, 0.07, 0], [0, 0.15, 0]], [0.25, 0.27, 0.22], { k: 0.01 });
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; s.sheet([[at(a - 0.45, 0.17, 0.14), at(a, 0.17, 0.15), at(a + 0.45, 0.17, 0.14)], [at(a - 0.4, 0.26, 0.17), at(a, 0.29, 0.2 + 0.03 * h(i)), at(a + 0.4, 0.26, 0.18)], [at(a - 0.35, 0.29, 0.25), at(a, 0.31, 0.25 + 0.05 * h(i, 2)), at(a + 0.35, 0.29, 0.25)]], 0.055, { k: 0.022 }); }
      s.tube([[0, 0.12, 0], [0, 0.45, 0], [0, 0.8, 0], [0, 1.0, 0]], [0.18, 0.175, 0.18, 0.19], { k: 0.015, folds: { n: 9, amp: 0.012 } });
      // swag between two breasts-like knots, front and back
      for (const r of [0, 180]) s.at({ ry: r }, () => { for (let i = 0; i < 4; i++) s.tube(spline([[-0.17, 0.84 - i * 0.015, 0.1], [-0.1, 0.72 - i * 0.05, 0.19], [0, 0.66 - i * 0.075, 0.215 - i * 0.004], [0.1, 0.72 - i * 0.05, 0.19], [0.17, 0.84 - i * 0.015, 0.1]], 4), 0.021, { k: 0.012 }); for (const e of SIDES) { s.ell([e * 0.12, 0.93, 0.09], [0.12, 0.125, 0.12], { k: 0.012 }); s.tube([[e * 0.16, 0.8, 0.12], [e * 0.17, 0.5, 0.12], [e * 0.16, 0.26, 0.13]], [0.03, 0.026, 0.02], { k: 0.012 }); } });
    }, 0.0145);
    s.piece(() => {
      s.tube([[0, 1.0, 0], [0, 1.25, 0], [0, 1.5, 0], [0, 1.72, 0], [0, 1.95, 0], [0, 2.3, 0], [0, 2.55, 0]], [0.18, 0.19, 0.195, 0.155, 0.17, 0.155, 0.165], { k: 0.02 });
      for (let i = 0; i < 6; i++) hoop(s, 1.04 + i * 0.038, 0.18, 0.02, { tilt: 0.035 * Math.sin(i * 2), ph: i, wave: 0.012, n: 2, k: 0.008 });
      // mask of cloth over the hips; heavy folds slung round them
      s.at({ ry: 8 }, () => { for (const e of SIDES) { s.tube(spline([[0, 1.24, 0.19], [e * 0.045, 1.33, 0.215], [e * 0.085, 1.44, 0.2], [e * 0.05, 1.54, 0.19], [0, 1.57, 0.19]], 4), 0.019, { k: 0.006 }); s.ell([e * 0.05, 1.45, 0.2], [0.022, 0.04, 0.02], { k: 0.005 }); } s.tube([[0, 1.55, 0.19], [0, 1.42, 0.225], [0, 1.3, 0.225], [0, 1.2, 0.2]], [0.018, 0.024, 0.026, 0.01], { k: 0.006 }); });
      for (let i = 0; i < 6; i++) hoop(s, 1.36 + i * 0.055, 0.2, 0.026, { from: 0.55, to: TAU - 0.55, tilt: -0.1 + 0.015 * i, ph: 0.4 + i * 0.1, wave: 0.014, n: 3, k: 0.012, flat: 1.15 }); for (let i = 0; i < 3; i++) hoop(s, 1.62 + i * 0.03, 0.17, 0.024, { from: -1.2, to: 1.2, tilt: 0.05, k: 0.012 });
      for (const e of SIDES) { s.ell([e * 0.115, 1.86, 0.13], [0.125, 0.115, 0.15], { k: 0.012 }); s.ell([e * 0.14, 1.865, 0.27], [0.025, 0.025, 0.025], { k: 0.012 }); s.ell([e * 0.1, 1.8, -0.11], [0.12, 0.13, 0.1], { k: 0.02 }); s.tube([[e * 0.09, 1.98, 0.08], [e * 0.08, 2.2, 0.09], [e * 0.085, 2.34, 0.08]], [0.07, 0.075, 0.075], { k: 0.012 }); }
      s.tube(spline([[-0.2, 2.05, 0.05], [-0.12, 1.99, 0.14], [0.0, 1.97, 0.16]], 4), 0.016, { k: 0.008 });
      for (let i = 0; i < 7; i++) hoop(s, 2.32 + (i % 4) * 0.055, 0.183, 0.023, { tilt: 0.045 * Math.sin(i * 2.2), ph: i * 1.9, wave: 0.01, n: 3, k: 0.008, flat: 1.15 });
      for (const [a, r] of [[70, 0.12], [190, 0.12], [300, 0.12]]) lump(s, a, r, 2.62, [0.16, 0.115, 0.16], 0.012); s.tube([at(1.1, 0.24, 2.52), at(1.3, 0.2, 2.62), at(1.9, 0.02, 2.71)], [0.02, 0.03, 0.02], { k: 0.012 });
    }, 0.0145);
  });
}
const here = { place: 'Theodor-Herzl-Platz', artist: 'Wander Bertoni', photo: 'bertoni', clear: 1.5, facing: 128 };
const col = (fn: (s: Sculpt) => void, near = 26000) => (s: Sculpt) => { s.tone = M; s.nearTris = near; s.farTris = 800; fn(s); };
export default works(
  { ...here, id: 'bertoni-antagonismen', name: 'Säule der Antagonismen', about: 'Out of a fluted stump grows a soft spiral.', x: 576.74, z: 100.19, build: col(antagonism, 20000) },
  { ...here, id: 'bertoni-trauer', name: 'Trauer der Ruinen', about: 'A veiled head without a whole face stands on fragments of buildings.', x: 573.71, z: 97.77, build: col(mourning) },
  { ...here, id: 'bertoni-apollo', name: 'Apollo gegen Dionysos', about: 'Swelling forms burst the strict fluted column.', x: 570.74, z: 95.59, build: col(apollo) },
  { ...here, id: 'bertoni-hellas', name: 'Überraschung für Hellas', about: 'Layers of rock, crystal, seed and ornament one above the other.', x: 581.16, z: 94.17, build: col(layers, 30000) },
  { ...here, id: 'bertoni-materie', name: 'Triumph der Materie', about: 'Hams, a squashed mask and a bundle of pipes bound with bandages.', x: 577.96, z: 91.95, build: col(matter) },
  { ...here, id: 'bertoni-welten', name: 'Weltensäule', about: 'A bound and draped body as a pillar.', x: 574.84, z: 89.59, build: col(hellas) },
);
