import { works } from '../lib/work.ts';
import { letter } from '../letters.ts';
import { cable } from '../ornament.ts';
import { add, bearing, crisp, headOf, lerp, mul, norm, spline, spun, stand, strand, sub, toes, woman, TAU, type Fig, type Sculpt, type Side, type V3 } from './alt-lib.ts';
import { arms, bows, drops, fold, robe, robeMap, type P2, type Robe } from './alt-robe.ts';

/** Stands 5 cm before the wall, the wings in the niche; the top of the console is level with the cornice, as in the photographs. Angel of 1748 with the arms of the Empire and of the City in the corner niche of the fire station Am Hof 9, after the photographs in reference/photos/am-hof-engel. */
const ST = '#cbbba5', CUTS = '#8d7f69';
const cut = (s: Sculpt, pts: V3[], r = 0.004) => cable(s, pts, r, { n: 4, m: CUTS });
const front = (s: Sculpt, x: number, y: number, d = 0.001, z = 0.45): V3 => { for (let i = 0; i < 70; i++) { const v = s.probe([x, y, z]) - d; if (v < 0.0008 || z < 0.01) break; z -= Math.max(0.0008, Math.min(0.03, v * 0.7)); } return [x, y, Math.max(0.01, z)]; };
/** thick wavy hair brushed back from the face, its ends on the nape */
function hair(c: Fig) {
  const { s } = c, H = headOf(c);
  s.detail(() => {
    // waves running from a parting to both sides, the foremost standing up over the brow
    for (const e of [-1, 1]) for (let i = 0; i < 7; i++) {
      const z = 0.07 - i * 0.027, h = 0.132 + 0.012 * Math.sin(i * 0.8), g = i % 2 ? 1 : -1, w = i ? 1 : 0.78, k = i === 1 ? 0.012 : 0;
      strand(s, [H(0.016 + e * 0.006, h, z - 0.012), H(0.016 + e * 0.04, h + 0.016 + k + 0.005 * g, z - 0.004 * i), H(e * 0.076, h - 0.022 + 0.006 * g, z - 0.014 - g * 0.006), H(e * 0.094, h - 0.06, z - 0.036 + g * 0.01), H(e * 0.09, h - 0.09, z - 0.046 - g * 0.008)], [0.012, 0.021 * w, 0.0225 * w, 0.02, 0.01], { k: 0.005, folds: { n: 5, amp: 0.004, twist: 4 } });
    }
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) strand(s, [H(e * 0.082, 0.05 - i * 0.012, 0.05 - i * 0.03), H(e * 0.106, 0.045 - i * 0.012, 0.036 - i * 0.03), H(e * 0.112, 0.018 - i * 0.012, 0.03 - i * 0.03), H(e * 0.095, 0.008 - i * 0.012, 0.045 - i * 0.03)], [0.014, 0.02, 0.018, 0.008], { k: 0.004, folds: { n: 4, amp: 0.003, twist: 6 } });
    // loose curls along the brow
    for (const [x, y, d, l] of [[-0.064, 0.1, -1, 0.034], [-0.038, 0.12, -1, 0.04], [-0.006, 0.13, -1, 0.034], [0.026, 0.126, 1, 0.042], [0.058, 0.108, 1, 0.036]]) strand(s, [H(x - d * 0.014, y + 0.024, 0.058), H(x, y + 0.022, 0.082 - Math.abs(x) * 0.3), H(x + d * l * 0.6, y + 0.004, 0.09 - Math.abs(x) * 0.45), H(x + d * l * 0.35, y - 0.016, 0.092 - Math.abs(x) * 0.4)], [0.013, 0.019, 0.016, 0.005], { k: 0.004, folds: { n: 4, amp: 0.003, twist: 6 } });
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.034; strand(s, [H(x * 0.6, 0.13, -0.09), H(x, 0.07, -0.12), H(x * 1.1 + 0.006, 0.0, -0.115), H(x, -0.07, -0.095), H(x * 1.1, -0.13, -0.08)], [0.024, 0.03, 0.03, 0.027, 0.01], { k: 0.006, folds: { n: 4, amp: 0.004, twist: 5 } }); }
    // over the ears and down the neck
    for (const e of [-1, 1]) for (const [dz, l, q] of [[0, 0.2, 0], [-0.034, 0.23, 1], [-0.066, 0.21, 2]]) strand(s, [H(e * 0.084, 0.045, 0.022 + dz), H(e * 0.102, 0.0, 0.008 + dz), H(e * (0.086 + 0.01 * q), -0.055, -0.006 + dz), H(e * 0.102, 0.055 - l * 0.8, 0.0 + dz), H(e * 0.082, 0.05 - l, 0.008 + dz)], [0.016, 0.026, 0.024, 0.025, 0.008], { k: 0.005, folds: { n: 4, amp: 0.004, twist: 7 } });
  }, 0.0095, 0.8);
}
/** wing: smooth raised shoulder like a limb, big single feathers below it */
function wing(c: Fig, C: number, e: Side) {
  const { s } = c, z = -0.17, P = (x: number, y: number, d = 0): V3 => [e * x, y, z + d];
  s.detail(() => {
    s.tube(spline([P(0.09, 1.33, 0.06), P(0.18, 1.45, 0.03), P(0.265, 1.575, 0.02), P(0.335, 1.625, 0.02), P(0.392, 1.55, 0.02), P(0.415, 1.4, 0.01), P(0.418, 1.22), P(0.408, 1.05)], 4), [0.06, 0.064, 0.068, 0.072, 0.075, 0.078, 0.08, 0.083, 0.086, 0.086, 0.086, 0.084, 0.082, 0.078, 0.075, 0.07, 0.066, 0.062, 0.058, 0.054, 0.05, 0.047, 0.044, 0.042, 0.04, 0.038, 0.036, 0.034, 0.032].slice(0, 29), { k: 0.03, squash: [[0, 0, 1], 0.62] });
    s.sheet([[P(0.1, 1.36), P(0.2, 1.46), P(0.32, 1.58), P(0.4, 1.5)], [P(0.12, 1.2), P(0.22, 1.25), P(0.34, 1.3), P(0.41, 1.3)], [P(0.17, 1.02), P(0.25, 1.02), P(0.34, 1.04), P(0.41, 1.08)]], 0.04, { k: 0.03 });
  }, C * 0.8, 0.8);
  const plume = (a: V3, b: V3, w: number, seed: number) => { const d = sub(b, a), side = norm([d[1], -d[0], 0] as V3), at = (u: number, x: number, o = 0): V3 => add(add(a, mul(d, u)), add(mul(side, x + 0.012 * Math.sin(u * 4 + seed)), [0, 0, 0.018 * Math.sin(u * 3) + o])); s.detail(() => {
    s.sheet(Array.from({ length: 9 }, (_, i) => { const u = i / 8, q = w * Math.min(1, 0.45 + u * 1.6) * Math.sqrt(Math.max(0.02, 1 - Math.max(0, (u - 0.62) / 0.4) ** 2)); return [-1, -0.5, 0, 0.5, 1].map((v) => at(u, v * q, 0.012 * (1 - v * v) + 0.004 * Math.sin(u * 22 + v * 4))); }), 0.022, { k: 0.003 });
    s.tube([at(0, 0, 0.026), at(0.5, 0, 0.028), at(0.95, 0, 0.018)], [0.009, 0.007, 0.004], { k: 0.003 }); }, 0.0105, 0.8);
    for (const g of [-1, 1]) for (let i = 1; i < 6; i++) { const u = 0.14 + i * 0.13, q = w * 0.86; cut(s, [0.12, 0.55, 0.95].map((v) => at(u + 0.06 * v, g * v * q, 0.024 - 0.009 * v)), 0.0028); } };
  for (const [ax, ay, bx, by, w, q, dz] of [[0.35, 1.14, 0.355, 0.86, 0.05, 1, 0.0], [0.27, 1.16, 0.285, 0.84, 0.05, 2, 0.008], [0.4, 1.28, 0.405, 0.94, 0.036, 3, 0.012], [0.3, 1.34, 0.315, 1.07, 0.052, 4, 0.03], [0.22, 1.3, 0.24, 1.1, 0.045, 5, 0.026]]) plume(P(ax, ay, dz), P(bx, by, dz), w, q);
  for (const [ax, ay, bx, by, w, q] of [[0.2, 1.42, 0.185, 1.26, 0.034, 6], [0.265, 1.45, 0.265, 1.27, 0.036, 7], [0.33, 1.45, 0.345, 1.26, 0.036, 8]]) plume(P(ax, ay, 0.035), P(bx, by, 0.05), w, q);
}
/** oblong face of a shield: rows of points from its outline, bulging by `b` */
const board = (s: Sculpt, o: V3, ry: number, rz: number, out: Array<[number, number, number]>, b: number, fn?: (at: (x: number, y: number, d?: number) => V3) => void) => s.at({ pos: o, ry, rz }, () => {
  const half = (y: number): [number, number] => { let k = 0; while (k < out.length - 2 && out[k + 1][0] > y) k++; const [p, q] = [out[k], out[k + 1]], u = Math.max(0, Math.min(1, (p[0] - y) / (p[0] - q[0]))); return [p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]; };
  const at = (x: number, y: number, d = 0): V3 => { const [l, r] = half(y), m = (l + r) / 2, w = (r - l) / 2; return [x, y, b * (1 - Math.min(1, ((x - m) / w) ** 2)) + d]; }, N = 22, y0 = out[0][0], y1 = out[out.length - 1][0];
  s.detail(() => { s.sheet(Array.from({ length: N + 1 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / N, [l, r] = half(y); return Array.from({ length: 9 }, (_, k) => at(l + ((r - l) * k) / 8, y)); }), 0.03, { k: 0.004 });
    for (const g of [0, 1]) s.tube(out.map(([y, l, r]) => [g ? r : l, y, 0.004] as V3), 0.0145, { k: 0.006 }); }, 0.0125, 0.8);
  fn?.(at);
});
function dress(c: Fig, C: number) {
  const { s, j } = c;
  toes(c, { sides: [1, -1] });
  // thin cloth on the breast and the thick roll round the hips: one surface fitted to the body, cut off along a line from the right armpit to the left shoulder
  const P = j.pelvis, Q = lerp(j.shoulderL, j.shoulderR, 0.5), ax = (y: number): V3 => { const u = (y - P[1]) / (Q[1] - P[1]); return [P[0] + (Q[0] - P[0]) * u, y, P[2] + (Q[2] - P[2]) * u]; };
  const out = (o: V3, d: V3, lim: number) => { let q = 0.05; while (q < lim && s.probe(add(o, mul(d, q))) < 0) q += 0.004; return Math.min(q, lim); };
  const prof = [1.49, 1.46, 1.4, 1.33, 1.26, 1.19, 1.12, 1.05, 0.98, 0.9, 0.82].map((y): Robe['prof'][0] => { const o = ax(y), l = out(o, [1, 0, 0], 0.165), q = out(o, [-1, 0, 0], 0.165), f = out(o, [0, 0, 1], 0.15), b = out(o, [0, 0, -1], 0.13); return [y, (l + q) / 2 + 0.007, (f + b) / 2 + 0.007, o[0] + (l - q) / 2, o[2] + (f - b) / 2]; });
  const m = robeMap({ prof, bumps: [[-34, 1.315, 0.07, 0.065, 0.02], [34, 1.315, 0.1, 0.09, 0.03]], layers: [
    { folds: [fold([[-88, 1.235], [-46, 1.275], [-8, 1.345], [26, 1.42], [62, 1.475]], 0.02, 0.026, [0.5, 1]), fold([[-92, 1.195], [-50, 1.232], [-10, 1.295], [26, 1.37], [66, 1.45]], 0.017, 0.021, [0.4, 0.9]), fold([[-60, 1.17], [-20, 1.225], [16, 1.285], [52, 1.39]], 0.014, 0.014, [0.2, 0.8]), fold([[12, 1.36], [36, 1.425], [70, 1.468]], 0.013, 0.015, [0.2, 0.9]),
      fold([[-84, 1.1], [-40, 1.142], [6, 1.19], [60, 1.215]], 0.015, 0.014, [0.6, 0.4]), fold([[14, 1.155], [44, 1.17], [82, 1.165]], 0.013, 0.012, [0.2, 0.7]), fold([[-88, 1.045], [-46, 1.075], [2, 1.1], [44, 1.112], [84, 1.1]], 0.015, 0.018, [0.7, 0.5]), fold([[-10, 1.062], [30, 1.082], [84, 1.068]], 0.014, 0.017, [0.2, 0.8]), ...bows([100, 1.4], [250, 1.2], 4, { sag: 0.04, gap: 0.07, h: 0.018, w: 0.022, seed: 2 })] },
    { edge: [[-120, 1.0], [-84, 1.0], [-46, 1.035], [-6, 1.05], [36, 1.07], [80, 1.085], [130, 1.09], [180, 1.05], [240, 1.0], [240, 0.86], [180, 0.9], [120, 0.93], [84, 0.935], [50, 0.925], [16, 0.905], [-16, 0.872], [-48, 0.85], [-84, 0.835], [-120, 0.86]], lift: 0.042, flare: 0.012, thru: 0.1, folds: [
      fold([[-92, 0.975], [-50, 1.01], [-8, 1.022], [34, 1.04], [84, 1.05]], 0.02, 0.026, [0.9, 0.5]), fold([[-88, 0.9], [-56, 0.945], [-20, 0.985], [24, 0.992], [60, 1.02]], 0.03, 0.05, [0.8, 0.3]), fold([[-60, 0.885], [-24, 0.905], [14, 0.955], [54, 0.968], [90, 0.99]], 0.028, 0.052, [0.4, 0.8]), fold([[2, 0.922], [34, 0.94], [66, 0.945], [100, 0.965]], 0.018, 0.03, [0.3, 0.8]), fold([[-84, 0.862], [-56, 0.868], [-30, 0.882]], 0.016, 0.022, [0.8, 0.3]), ...drops(120, 240, 5, 1.04, 0.9, { h: 0.03, w: 0.03, seed: 5 })] }] });
  s.detail(() => s.shape((x, y, z) => { const l = 1.268 + 0.66 * (x - ax(1.27)[0] + 0.15); return Math.max(m.f(x, y, z), (y - Math.min(l, 1.49)) * 0.8); }, [0, 1.15, 0.01], 0.42, { k: 0.004 }), C * 0.5, 0.8);
  // clasped bunch on the shoulder
  s.detail(() => { const S = j.shoulderL; for (let i = 0; i < 4; i++) strand(s, [add(S, [-0.075 + i * 0.012, 0.0 - i * 0.012, 0.085 - i * 0.008]), add(S, [-0.03 + i * 0.012, 0.045 - i * 0.004, 0.05 - i * 0.012]), add(S, [-0.025 + i * 0.02, 0.05 - i * 0.008, -0.01 - i * 0.004]), add(S, [-0.05 + i * 0.015, 0.02, -0.07])], [0.014, 0.022, 0.022, 0.012], { k: 0.007 }); }, 0.013, 0.8);
  { const n = m.at(-3, 1.128, 0.004); s.detail(() => s.ell(n, [0.017, 0.008, 0.014], { k: 0.006, cut: true }), 0.0095, 0.8); }
  // skirt: a shell round both legs, open over the right one
  robe(s, C, { cell: 0.72, thick: 0.055, turn: (y) => -38 - 6 * Math.max(0, 0.7 - y), prof: [[1.02, 0.158, 0.125, 0.0, 0.01], [0.94, 0.178, 0.14, 0, 0.01], [0.8, 0.186, 0.15, 0, 0.012], [0.6, 0.182, 0.158, 0.008, 0.015], [0.35, 0.182, 0.16, 0.02, 0.015], [0.04, 0.215, 0.185, 0.03, 0.02]],
    bumps: [[38 + 32, 0.7, 0.085, 0.24, 0.03], [38 + 32, 0.53, 0.07, 0.1, 0.026], [38 + 28, 0.33, 0.06, 0.18, 0.03], [38 + 13, 0.42, 0.05, 0.42, -0.034], [38 + 56, 0.4, 0.05, 0.42, -0.034]], hem: [[-60, 0.3], [-30, 0.12], [30, 0.05], [90, 0.03], [180, 0.02], [270, 0.1]], open: [[0.8, 0], [0.72, 6], [0.62, 24], [0.5, 33], [0.3, 38], [0.0, 40]],
    layers: [{ folds: [
      // long folds between the legs
      fold([[38 - 12, 0.92], [38 - 8, 0.6], [38 - 4, 0.3], [38 + 0, 0.04]], 0.026, 0.066, [0.5, 1]), fold([[38 + 3, 0.92], [38 + 2, 0.6], [38 + 8, 0.3], [38 + 12, 0.04]], 0.02, 0.05, [0.5, 0.9]), fold([[38 + 64, 0.95], [38 + 60, 0.5], [38 + 50, 0.05]], 0.028, 0.05, [0.3, 1]), fold([[38 + 84, 0.95], [38 + 80, 0.5], [38 + 74, 0.05]], 0.03, 0.05, [0.3, 1]),
      // cloth drawn round the bent thigh
      fold([[24, 0.86], [-4, 0.79], [-36, 0.66], [-62, 0.5]], 0.024, 0.034, [0.5, 0.9]), fold([[18, 0.93], [-14, 0.88], [-50, 0.78], [-80, 0.62]], 0.026, 0.028, [0.4, 0.8]), fold([[38 + 58, 0.82], [38 + 36, 0.76], [38 + 14, 0.66]], 0.02, 0.014, [0.6, 0.1]), fold([[38 + 48, 0.42], [38 + 30, 0.44], [38 + 14, 0.5]], 0.016, 0.01, [0.5, 0.2]), ...drops(130, 290, 7, 0.95, 0.05, { h: 0.034, w: 0.04, seed: 3 })] }] });
  // thick roll of cloth round the hips, its end falling at the right side
  s.detail(() => {
    s.sheet(Array.from({ length: 7 }, (_, i) => { const v = i / 6; return Array.from({ length: 6 }, (_, k): V3 => { const u = k / 5; return [-0.245 + 0.12 * u + 0.02 * v, 0.915 - 0.2 * v * (1 - 0.45 * u) + 0.03 * u, 0.05 + 0.1 * u + 0.02 * Math.sin(u * 8 + v)]; }); }), 0.03, { k: 0.012 });
  }, C * 0.68, 0.8);
  // sleeve ending in a rolled cuff at the elbow
  arms(c, C, 1, { to: 0.16, r: [0.07, 0.066, 0.07], seed: 4, amp: 0.009, n: 6 });
  s.detail(() => { const E = j.elbowL, d = norm(sub(j.handL, E)), o = add(E, mul(d, 0.045)); s.tube(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * TAU, x = norm([d[1], -d[0], 0] as V3), y: V3 = [0, 0, 1]; return add(o, add(mul(x, Math.cos(a) * 0.06), add(mul(y, Math.sin(a) * 0.058), mul(d, 0.02 * Math.sin(a + 0.6))))); }), 0.0185, { k: 0.008 }); }, 0.013, 0.8);
  // boots of thongs: bands below the knee, a bow, straps to the ankle
  for (const [K, F, all] of [[j.kneeR, j.footR, 1], [j.kneeL, j.footL, 0]] as Array<[V3, V3, number]>) if (all) crisp(s, 0.01, () => {
    const d = sub(F, K), at = (t: number, a: number, r: number): V3 => add(add(K, mul(d, t)), [Math.sin(a) * r, 0, Math.cos(a) * r]);
    const loop = (t0: number, t1: number, r: number, a0 = -2.4, a1 = 2.4) => { const q = Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = a0 + (a1 - a0) * u, p = at(t0 + (t1 - t0) * u, a, 0.1), o = at(t0 + (t1 - t0) * u, a, 0); let w = 0; for (let k = 0; k < 24; k++) { const v = s.probe(lerp(p, o, w)); if (v < 0.002) break; w += (v * 0.8) / 0.1; } return lerp(p, o, Math.min(0.75, w)); }); s.tube(q, r, { k: 0.004 }); return q; };
    loop(0.36, 0.36, 0.011); loop(0.41, 0.41, 0.009); loop(0.66, 0.42, 0.009, -1.9, 1.9); loop(0.42, 0.66, 0.009, -1.9, 1.9); loop(0.92, 0.68, 0.009, -1.7, 1.7); loop(0.68, 0.92, 0.009, -1.7, 1.7);
    const b = at(0.37, 0.1, 0.075); for (const g of [-1, 1]) { s.tube([b, add(b, [g * 0.03, 0.018, 0.006]), add(b, [g * 0.042, -0.004, 0.004]), b], 0.0075, { k: 0.003 }); s.tube([b, add(b, [g * 0.016, -0.035, 0.0]), add(b, [g * 0.022, -0.065, -0.004])], 0.0065, { k: 0.003 }); }
  });
  hair(c); wing(c, C, -1); wing(c, C, 1);
  // shield of the Empire under the right hand: its top rolled forward, the double eagle on its face
  board(s, [-0.33, 0.085, 0.045], 14, 0, [[0.755, -0.12, 0.13], [0.68, -0.1, 0.125], [0.5, -0.098, 0.125], [0.2, -0.105, 0.13], [0.06, -0.1, 0.13], [0.03, -0.07, 0.12], [-0.02, -0.045, 0.1]], -0.014, (at) => {
    s.detail(() => { s.tube([[-0.13, 0.765, 0.02], [0.0, 0.772, 0.028], [0.13, 0.765, 0.02]], [0.028, 0.03, 0.028], { k: 0.008 });
      const t = (p: P2[], r: number[], d = 0.012) => strand(s, p.map(([x, y]) => at(x, y, d)), r, { k: 0.003 });
      // crown, two heads, body, wings, tail, claws
      for (let i = 0; i < 5; i++) t([[0.012 + (i - 2) * 0.013, 0.552], [0.012 + (i - 2) * 0.022, 0.585], [0.012 + (i - 2) * 0.014, 0.612]], [0.011, 0.0125, 0.006]); t([[-0.022, 0.545], [0.046, 0.545]], [0.0125, 0.0125]);
      t([[0.012, 0.43], [0.012, 0.34], [0.012, 0.25]], [0.026, 0.037, 0.022], 0.014);
      for (const e of [-1, 1]) { t([[0.012 + e * 0.012, 0.42], [0.012 + e * 0.034, 0.475], [0.012 + e * 0.03, 0.51]], [0.018, 0.014, 0.015], 0.014); t([[0.012 + e * 0.036, 0.513], [0.012 + e * 0.062, 0.503]], [0.01, 0.004], 0.014);
        t([[0.012 + e * 0.03, 0.4], [0.012 + e * 0.07, 0.44], [0.012 + e * 0.1, 0.47]], [0.02, 0.018, 0.009], 0.014); for (let i = 0; i < 5; i++) t([[0.012 + e * (0.035 + i * 0.014), 0.4 + i * 0.012], [0.012 + e * (0.045 + i * 0.016), 0.33 + i * 0.006], [0.012 + e * (0.04 + i * 0.017), 0.27 + i * 0.016]], [0.01, 0.0115, 0.005]);
        t([[0.012 + e * 0.018, 0.27], [0.012 + e * 0.045, 0.235], [0.012 + e * 0.05, 0.2]], [0.012, 0.009, 0.008]); for (const k of [-1, 0, 1]) t([[0.012 + e * 0.05, 0.2], [0.012 + e * 0.05 + k * 0.015, 0.177]], [0.006, 0.003]); t([[0.012, 0.25], [0.012 + e * 0.018, 0.19], [0.012 + e * 0.032, 0.125]], [0.013, 0.013, 0.006]); }
      t([[0.012, 0.25], [0.012, 0.18], [0.012, 0.11]], [0.013, 0.014, 0.007]); }, 0.0085, 0.8);
    cut(s, Array.from({ length: 17 }, (_, i) => { const a = Math.PI + (i / 16) * Math.PI; return at(0.012 + Math.cos(a) * 0.092, 0.13 + Math.sin(a) * 0.07, 0.017); }));
  });
  // shield of the City under the left hand: long oval with the cross
  board(s, [0.335, 0.09, 0.03], -10, 0, [[0.725, -0.05, 0.05], [0.69, -0.085, 0.085], [0.6, -0.12, 0.128], [0.45, -0.145, 0.158], [0.3, -0.15, 0.165], [0.17, -0.135, 0.145], [0.08, -0.105, 0.1], [0.02, -0.08, 0.075], [-0.03, -0.09, 0.08]], 0.035, (at) => {
    const O = (a: number, k = 1): V3 => at(0.004 + Math.cos(a) * 0.112 * k, 0.315 + Math.sin(a) * 0.235 * k, 0.017); cut(s, Array.from({ length: 41 }, (_, i) => O((i / 40) * TAU)));
    s.detail(() => { const bar = (a: P2, b: P2) => s.sheet(Array.from({ length: 9 }, (_, i) => { const u = i / 8, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, v = Math.abs(b[1] - a[1]) > 0.1; return [-1, 0, 1].map((e) => at(x + (v ? e * 0.02 : 0), y + (v ? 0 : e * 0.02), 0.017)); }), 0.016, { k: 0.002 }); bar([0.004, 0.505], [0.004, 0.125]); bar([-0.098, 0.345], [0.106, 0.345]); }, 0.0085, 0.8);
    s.detail(() => { for (const g of [-1, 1]) strand(s, [at(0.0, 0.66, 0.02), at(g * 0.028, 0.635, 0.022), at(g * 0.045, 0.655, 0.02)], [0.008, 0.01, 0.005], { k: 0.003 }); strand(s, [at(0, 0.655, 0.02), at(0.004, 0.62, 0.022), at(0, 0.58, 0.02)], [0.009, 0.011, 0.004], { k: 0.003 }); }, 0.0085, 0.8);
  });
  // rolled foot of that shield
  s.detail(() => { for (let i = 0; i < 4; i++) { const x = 0.265 + i * 0.03; s.tube(Array.from({ length: 10 }, (_, k): V3 => { const a = 0.7 + (k / 9) * 4.6, r = 0.062 * (1 - k * 0.035); return [x + 0.01 * k * 0.12, 0.0 + Math.sin(a) * r, 0.075 + Math.cos(a) * r]; }), 0.021, { k: 0.005 }); } s.ell([0.31, 0.0, 0.07], [0.06, 0.05, 0.05], { k: 0.01 }); }, 0.0125, 0.8);
}
/** console: moulded half-round slab, heart-shaped field with the year, roll and drop; its top at y = 0 */
function bracket(s: Sculpt) {
  const Z = -0.24, arc = (r: number, d: number, n = 26): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = -Math.PI / 2 + (i / n) * Math.PI; const k = r < 0.21 && d < 0.29 ? 1 + 0.16 * Math.max(0, 1 - Math.abs(a) * 1.6) : 1; return [Math.sin(a) * r, Z + Math.cos(a) * d * k]; });
  // [height, half width, depth]
  const R: Array<[number, number, number]> = [[0, 0.41, 0.52], [-0.035, 0.44, 0.555], [-0.06, 0.445, 0.56], [-0.085, 0.42, 0.53], [-0.1, 0.385, 0.49], [-0.12, 0.375, 0.48], [-0.24, 0.32, 0.42], [-0.36, 0.25, 0.345], [-0.46, 0.195, 0.28], [-0.5, 0.175, 0.255], [-0.53, 0.2, 0.28], [-0.56, 0.19, 0.27], [-0.58, 0.155, 0.23], [-0.66, 0.1, 0.17], [-0.72, 0.045, 0.1], [-0.74, 0.01, 0.03]];
  s.nearTris = Infinity;
  for (let i = 0; i + 1 < R.length; i++) s.frustum(arc(R[i + 1][1], R[i + 1][2]), arc(R[i][1], R[i][2]), R[i + 1][0], R[i][0], ST, i === 0 || i === R.length - 2);
  s.piece(() => s.at({ pos: [0, -0.265, 0.215], rx: 15, scale: 1.17 }, () => {
    // heart-shaped field, a shell above it, leaves at its sides
    const H: P2[] = [[0, 0.105], [-0.06, 0.135], [-0.13, 0.145], [-0.185, 0.115], [-0.2, 0.05], [-0.175, -0.03], [-0.13, -0.105], [-0.07, -0.16], [0, -0.18]], half = [...H], rim = [...half, ...half.slice(1, -1).reverse().map(([x, y]): P2 => [-x, y])], q = spline([...rim, rim[0]].map(([x, y]): V3 => [x, y, 0.012 - 0.9 * x * x]), 4);
    s.sheet(Array.from({ length: 15 }, (_, i) => { const y = 0.14 - (i / 14) * 0.315; let w = 0; for (let k = 0; k + 1 < half.length; k++) { const [a, b] = [half[k], half[k + 1]]; if ((a[1] - y) * (b[1] - y) <= 0 && k > 1) w = Math.max(w, -(a[0] + ((b[0] - a[0]) * (a[1] - y)) / (a[1] - b[1] || 1))); } w = Math.max(0.02, w || 0.13); return Array.from({ length: 11 }, (_, k): V3 => { const x = -w + (2 * w * k) / 10; return [x, Math.min(y, 0.105 + Math.abs(x) * 0.4), 0.0 - 0.9 * x * x]; }); }), 0.03, { k: 0.004 });
    s.tube(q, 0.0125, { k: 0.005 });
    const scallop = (x: number, y: number, z: number, w: number, h: number, tilt: number, r = 0.0125) => { const c = Math.cos(tilt), n = Math.sin(tilt), q = (u: number, v: number, d = 0): V3 => [x + u * w * c + v * h * n, y + v * h * c - u * w * n, z + d]; s.sheet([0, 0.35, 0.7, 0.95].map((v) => [-1, -0.5, 0, 0.5, 1].map((u) => q(u * Math.sqrt(1 - v * v * 0.8), v, -0.01 - 0.012 * (1 - u * u)))), 0.018, { k: 0.004 }); s.tube(spline([q(-0.9, -0.1), q(-1, 0.45), q(-0.62, 0.9), q(0, 1.05), q(0.62, 0.9), q(1, 0.45), q(0.9, -0.1)], 4), r, { k: 0.003 }); };
    scallop(0, 0.115, 0.05, 0.042, 0.092, 0, 0.0125); for (const e of [-1, 1]) { scallop(e * 0.076, 0.112, 0.034, 0.036, 0.078, e * 0.1, 0.012); s.slab([0, 0.095, 0.045], [0.07, 0.034, 0.03], 0.008, { k: 0.004 }); }
    for (const e of [-1, 1]) {
      scallop(e * 0.134, 0.13, 0.006, 0.031, 0.034, e * 0.15, 0.0115); scallop(e * 0.186, 0.13, -0.02, 0.031, 0.05, e * 0.3, 0.0125); scallop(e * 0.228, 0.112, -0.046, 0.02, 0.036, e * 0.6, 0.011);
      for (let i = 0; i < 6; i++) { const u = i / 5, x = 0.215 - 0.11 * u, y = 0.1 - 0.25 * u; s.tube([[e * (x - 0.03), y + 0.035, -0.04 + 0.03 * u], [e * (x + 0.012), y + 0.016, -0.045 + 0.028 * u], [e * (x + 0.028), y - 0.022, -0.055 + 0.026 * u], [e * (x + 0.012), y - 0.045, -0.05 + 0.026 * u]], [0.014, 0.023, 0.021, 0.008], { k: 0.005 }); }
    }
  }), 0.0095);
  // roll lying across below the field
  s.piece(() => s.at({ pos: [0, -0.5, 0.125] }, () => { spun(s, [-0.185, 0, 0], [1, 0, 0], [[0, 0.018], [0.018, 0.024], [0.03, 0.064], [0.066, 0.067], [0.072, 0.05], [0.14, 0.042], [0.15, 0.06], [0.22, 0.06], [0.23, 0.042], [0.29, 0.05], [0.296, 0.067], [0.335, 0.064], [0.345, 0.024], [0.38, 0.016]]); s.slab([0, 0.0, 0.045], [0.04, 0.05, 0.03], 0.008, { k: 0.004 }); s.frustum; }), 0.011);
  s.at({ pos: [0, -0.265, 0.215], rx: 15, scale: 1.17 }, () => letter(s, 'MDCCXLVIII', [0, 0.008, 0.0195], 0.09, 0.33, '#857046', { on: (x: number) => -0.9 * x * x }));
}
function angel(s: Sculpt) {
  const k = 2.3 / 1.8, b = 0.13;
  s.at({ pos: [0, 0, 0] }, () => {
    stand(s, { tone: ST, h: 2.3, slab: [0.76, 0.52, b], tris: 40000, far: 620 }, woman({
      hair: 'short', girth: 1.0, muscle: 0.4, headScale: 1.13, neck: 0.015, head: { yaw: 30, pitch: 8, tilt: 5 }, traits: { nose: 0.98, chin: 1.0, hollow: -0.75, lips: 1.1, long: 0.95 }, side: 5, twist: -3,
      footR: [-0.235, 0.075, 0.13], kneeR: [-0.18, 0, 1], level: 1, footL: [0.045, 0.075, 0.01], kneeL: [0.12, 0, 1], toes: 22,
      handR: [-0.305, 0.895, 0.085], elbowR: [-0.5, -0.2, -1], palmR: { palm: [0.05, -1, 0.1], dir: [-0.55, -0.3, 0.78], curl: 0.75 }, handL: [0.335, 0.86, 0.11], elbowL: [0.6, 0, -1], palmL: { palm: [-0.1, -0.35, -0.9], dir: [0.2, -0.95, 0.15], curl: 0.4, spread: 0.25 },
    }), dress);
  });
  void k; bracket2(s);
}
const bracket2 = (s: Sculpt) => { const n = s.nearTris; s.at({ pos: [0, 0, 0], scale: 1.05 }, () => bracket(s)); s.nearTris = n; };

export default works({ id: 'am-hof-engel', name: 'Angel with two shields', place: 'Fire station, Am Hof 9', artist: 'unknown', year: '1748', about: 'The angel guards the double eagle of the Empire and the cross of Vienna; the console bears the year.', x: -162.13, z: -613.4, y: 5.72, facing: bearing(48), photo: 'am-hof-engel', fixed: true, wall: 'am-hof-engel', build: angel });
