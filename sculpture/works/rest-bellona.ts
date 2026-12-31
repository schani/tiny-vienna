import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { cable, leaf } from '../ornament.ts';
import { D2R, SIDES, TAU, ctxOf, pose, ribbonWall, type V2 } from './park-lib.ts';
import { onlyNear, throwOver } from './rest-lib.ts';
import { catFace } from './rest-tiere.ts';

/** Wall fountain in the yard of the old arsenal: Bellona, goddess of war, on a barrel over a lion's skin. The niche is built out in front of the wall, as the model's wall has no hollow. */
const ST = '#cdc3b4', NI = '#a99c8c', FZ = 0.86;
const arch = (r: number, y0: number, ys: number, n = 24, e = 1): V2[] => [[-r, y0], ...Array.from({ length: n + 1 }, (_, i): V2 => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * r, ys + Math.sin(a) * r * e]; }), [r, y0]];
function build(s: Sculpt) {
  s.nearTris = 92000; s.farTris = 4200; s.tone = ST;
  // niche: cheeks and vault as a wall between two arches, back, moulded frame with a waving ribbon, keystone
  const ys = 2.36, inn = arch(1.08, 0.6, ys), out = arch(1.36, 0.6, ys, 24, 1.02);
  ribbonWall(s, inn, out, 0, FZ, '#e9e5dc'); ribbonWall(s, arch(0.01, 0.6, ys), arch(1.1, 0.6, ys), 0, 0.04, NI);
  ribbonWall(s, arch(1.075, 0.6, ys), arch(1.085, 0.6, ys), 0, FZ - 0.01, NI);
  ribbonWall(s, arch(1.07, 0.6, ys), arch(1.365, 0.6, ys, 24, 1.02), FZ, FZ + 0.05, ST);
  for (const [a, b] of [[1.08, 1.115], [1.31, 1.375]]) ribbonWall(s, arch(a, 0.6, ys), arch(b, 0.6, ys, 24, 1.01), FZ + 0.05, FZ + 0.085, ST);
  onlyNear(s, () => {
    const line = arch(1.21, 0.66, ys, 60), L: V3[] = []; const dense = line.flatMap((p, i) => (i === 0 || i === line.length - 2 ? Array.from({ length: 24 }, (_, k): V2 => { const q = line[i + 1]; return [p[0] + (q[0] - p[0]) * (k / 24), p[1] + (q[1] - p[1]) * (k / 24)]; }) : [p]));
    dense.forEach((p, i) => { const a = dense[Math.max(0, i - 1)], b = dense[Math.min(dense.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = 0.055 * Math.sin(i * 0.5); L.push([p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w, FZ + 0.052 + 0.012 * Math.cos(i * 0.5)]); });
    L.forEach((q, i) => { if (i % 6 === 3 && i > 3 && i < L.length - 4) { const d = norm(sub(L[i + 2], L[i - 2])), sg = i % 12 === 3 ? 1 : -1; leaf(s, q, add(d, mul([-d[1], d[0], 0], 0.45 * sg)), [0, 0, 1], 0.15, 0.036, { m: ST }); } });
    cable(s, L, 0.024, { m: ST, n: 6, flat: 0.45, front: null, up: [0, 0, 1] }); cable(s, L.map((p, i): V3 => [p[0], p[1], p[2] + 0.004]), 0.008, { m: ST, n: 4, front: null });
  });
  s.frustum([[-0.17, FZ + 0.17], [0.17, FZ + 0.17], [0.17, 0.5], [-0.17, 0.5]], [[-0.17, FZ + 0.17], [0.17, FZ + 0.17], [0.17, 0.5], [-0.17, 0.5]], 3.7, 3.78, ST);
  s.frustum([[-0.1, FZ + 0.12], [0.1, FZ + 0.12], [0.1, 0.5], [-0.1, 0.5]], [[-0.155, FZ + 0.15], [0.155, FZ + 0.15], [0.155, 0.5], [-0.155, 0.5]], 3.37, 3.7, ST);
  for (const e of SIDES) { s.block([e * 1.24, 0.3, 0.46], [0.29, 0.6, 0.92], ST); s.block([e * 1.24, 0.62, 0.46], [0.31, 0.07, 0.96], ST); }
  // basin: belly under a rounded rim
  const half = (g: number, back = 0.0): V2[] => [...Array.from({ length: 25 }, (_, i): V2 => { const a = (i / 24) * Math.PI, c = Math.cos(a), q = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.75 * (1.06 + g), 0.55 + q ** 0.85 * (0.98 + g)]; }), [-1.06 - g, back], [1.06 + g, back]];
  { const prof: V2[] = [[0, -0.12], [0.07, -0.09], [0.1, -0.035], [0.25, -0.005], [0.4, -0.02], [0.52, -0.05], [0.55, 0.01], [0.6, 0.035], [0.645, 0.02], [0.66, -0.02]]; for (let i = 0; i + 1 < prof.length; i++) { const A = half(prof[i][1]), B = half(prof[i + 1][1]), a1 = half(-0.13), n = 25; for (let k = 0; k + 1 < n; k++) { const f = (P: V2[], Q: V2[]): V2[] => [P[k], P[k + 1], Q[k + 1], Q[k]]; s.frustum(f(A, a1), f(B, a1), prof[i][0], prof[i + 1][0], ST); } } s.frustum(half(-0.12), half(-0.12), 0.05, 0.1, ST); }
  s.piece(() => {
    crest(s);
    // rock with the ledge she sits on
    for (const [p, r, k] of [[[-0.2, 0.75, 0.5], [0.85, 0.42, 0.36], 0.06], [[0.45, 0.72, 0.5], [0.65, 0.4, 0.4], 0.06], [[0, 1.1, 0.28], [0.9, 0.3, 0.26], 0.06], [[0.05, 1.45, 0.24], [0.5, 0.5, 0.24], 0.06]] as [V3, V3, number][]) s.ell(p, r, { k });
    s.slab([0, 0.72, 0.42], [2.1, 0.62, 0.66], 0.05, { k: 0.06 }); s.slab([-0.42, 0.98, 0.5], [0.95, 0.2, 0.62], 0.06, { k: 0.05, rz: -6 });
    for (const [a, b] of [[[-0.8, 0.95, 0.8], [-0.35, 0.8, 0.86]], [[-0.25, 1.0, 0.86], [-0.05, 0.75, 0.84]], [[0.6, 0.85, 0.84], [0.85, 0.7, 0.8]]] as [V3, V3][]) s.tube([a, b], [0.03, 0.02], { cut: true, k: 0.05 });
    barrel(s); shieldAndArms(s); colours(s); goddess(s); pelt(s);
  }, 0.024);
}
/** shield with the cross of Vienna between two dolphins, tails over the rim */
function crest(s: Sculpt) {
  s.at({ pos: [0.06, 0.36, 1.5], rx: -4 }, () => s.piece(() => {
    s.shape((x, y, z) => { const w = 0.145 * (y > -0.02 ? 1 : Math.sqrt(Math.max(0.0001, 1 - ((y + 0.02) / 0.19) ** 2))), d = Math.max(Math.abs(x) - w, y - 0.14, -0.21 - y); return Math.max(d, Math.abs(z - 0.045) - 0.035); }, [0, 0, 0.04], 0.3, { k: 0.012 });
    s.slab([0, -0.01, 0.085], [0.045, 0.3, 0.02], 0.004, { k: 0.004 }); s.slab([0, 0.02, 0.085], [0.27, 0.042, 0.02], 0.004, { k: 0.004 });
    for (const q of SIDES) {
      s.tube([[q * 0.05, 0.28, 0.0], [q * 0.05, 0.24, 0.08], [q * 0.05, 0.17, 0.1]], 0.03, { k: 0.006 });
      // dolphin: tail up on the rim, body down, head by the shield's foot
      const p = spline([[q * 0.17, 0.42, 0.0], [q * 0.26, 0.4, 0.07], [q * 0.29, 0.25, 0.1], [q * 0.25, 0.08, 0.1], [q * 0.21, -0.04, 0.1], [q * 0.22, -0.13, 0.09]], 5); s.tube(p, p.map((_, i) => 0.088 - 0.04 * Math.abs(i / p.length - 0.35)), { k: 0.02 });
      s.tube([[q * 0.13, 0.44, 0.02], [q * 0.18, 0.44, 0.05]], [0.05, 0.07], { k: 0.02 });
      s.tube([[q * 0.21, -0.13, 0.1], [q * 0.16, -0.2, 0.12], [q * 0.13, -0.25, 0.12]], [0.065, 0.045, 0.025], { k: 0.015 }); s.ball([q * 0.19, -0.13, 0.165], 0.014, { k: 0.004 }); s.tube([[q * 0.17, -0.12, 0.16], [q * 0.22, -0.1, 0.165]], 0.012, { k: 0.008 });
      for (let i = 0; i < 5; i++) s.tube([[q * (0.21 - i * 0.004), 0.3 - i * 0.075, 0.185], [q * 0.27, 0.27 - i * 0.075, 0.205], [q * (0.34 - i * 0.012), 0.3 - i * 0.075, 0.17]], [0.003, 0.007, 0.003], { cut: true, k: 0.012 });
      const c = spline([[q * 0.33, 0.12, 0.05], [q * 0.4, 0.02, 0.06], [q * 0.38, -0.13, 0.06], [q * 0.26, -0.2, 0.05], [q * 0.12, -0.26, 0.05], [0, -0.27, 0.06]], 4); s.tube(c, 0.03, { k: 0.01 }); s.ball([q * 0.3, 0.1, 0.04], 0.05, { k: 0.02 });
    }
  }, 0.0135));
}
function barrel(s: Sculpt) {
  const c: V3 = [0.09, 1.46, 0.62]; s.piece(() => {
    s.drum(add(c, [0, 0, -0.5]), add(c, [0, 0, 0.12]), 0.275, { k: 0.02 }); s.ring(add(c, [0, 0, 0.13]), 0.262, 0.02, [0, 0, 1], { k: 0.008 }); s.ring(add(c, [0, 0, 0.13]), 0.19, 0.012, [0, 0, 1], { k: 0.008 });
    s.tube([add(c, [-0.02, 0.05, 0.1]), add(c, [-0.02, 0.05, 0.3])], [0.085, 0.095], { k: 0.01 }); s.ring(add(c, [-0.02, 0.05, 0.31]), 0.088, 0.03, [0, 0, 1], { k: 0.006 }); s.drum(add(c, [-0.02, 0.05, 0.22]), add(c, [-0.02, 0.05, 0.5]), 0.058, { cut: true, k: 0.004 });
  }, 0.015);
}
function shieldAndArms(s: Sculpt) {
  // oval shield, the cross on it, leaning on the wall
  s.at({ pos: [0.6, 1.98, 0.34], rz: -13, ry: 14, rx: -10 }, () => s.detail(() => {
    s.ell([0, 0, 0], [0.245, 0.42, 0.075], { k: 0.01 }); const E = Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * TAU; return [Math.cos(a) * 0.238, Math.sin(a) * 0.41, 0.015]; }); s.tube(E, 0.016, { k: 0.006 });
    for (const x of [-0.028, 0.028]) s.tube([-0.36, -0.18, 0, 0.18, 0.36].map((y): V3 => [x, y, 0.078 * Math.sqrt(1 - (y / 0.425) ** 2) + 0.002]), 0.0085, { k: 0.006 });
    for (const y of [-0.02, 0.05]) s.tube([-0.2, -0.1, 0, 0.1, 0.2].map((x): V3 => [x, y, 0.078 * Math.sqrt(1 - (x / 0.25) ** 2) + 0.002]), 0.0085, { k: 0.006 });
  }, 0.0125));
  s.piece(() => {
    // quiver with arrows, scrolled targe, axe with its crescent and mace
    s.tube([[0.72, 1.25, 0.35], [0.78, 1.62, 0.32]], [0.07, 0.055], { k: 0.01 }); s.ball([0.79, 1.72, 0.32], 0.045, { k: 0.02 }); s.tube([[0.79, 1.72, 0.32], [0.8, 1.83, 0.31]], [0.035, 0.01], { k: 0.01 });
    s.ell([0.86, 1.42, 0.42], [0.11, 0.16, 0.05], { k: 0.02, rz: -20 }); for (const [x, y, d] of [[0.94, 1.32, 1], [0.8, 1.55, -1]]) s.tube(Array.from({ length: 12 }, (_, i): V3 => { const a = i * 0.6 * d, r = 0.065 - i * 0.0045; return [x + Math.cos(a) * r, y + Math.sin(a) * r, 0.47]; }), 0.017, { k: 0.008 });
    s.tube([[0.8, 1.45, 0.36], [0.93, 1.78, 0.33]], 0.022, { k: 0.008 }); s.ball([0.945, 1.78, 0.33], 0.05, { k: 0.01 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; s.ball([0.945 + Math.cos(a) * 0.05, 1.78 + Math.sin(a) * 0.05, 0.36], 0.02, { k: 0.006 }); }
    s.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = (70 + i * 27) * D2R; return [0.86 + Math.cos(a) * 0.065, 1.79 + Math.sin(a) * 0.065, 0.35]; }), [0.006, 0.014, 0.02, 0.024, 0.026, 0.024, 0.02, 0.014, 0.006], { k: 0.006 });
    s.tube([[0.88, 1.5, 0.46], [1.0, 1.66, 0.42]], [0.035, 0.045], { k: 0.008, squash: [[0, 0, 1], 0.4] }); for (let i = 0; i < 5; i++) for (const e of SIDES) { const p: V3 = lerp([0.89, 1.52, 0.47], [1.0, 1.66, 0.43], i / 4); s.tube([p, add(p, e > 0 ? [0.05, 0.0, 0] : [-0.01, 0.055, 0])], 0.008, { k: 0.004 }); }
  }, 0.0135);
}
/** banner on its staff, gathered below; club and leaves at its foot */
function colours(s: Sculpt) {
  s.tube([[-0.8, 2.55, 0.3], [-0.55, 1.7, 0.35]], 0.024, { k: 0.01 }); s.ball([-0.815, 2.61, 0.3], 0.04, { k: 0.006 }); s.piece(() => { s.tube([[-0.8, 2.55, 0.3], [-0.77, 2.42, 0.31], [-0.75, 2.37, 0.31]], [0.03, 0.065, 0.075], { k: 0.01 }); }, 0.014);
  throwOver(s, [
    [[-0.77, 2.44, 0.34], [-0.75, 2.42, 0.36], [-0.71, 2.38, 0.34]],
    [[-0.79, 2.08, 0.36], [-0.62, 2.1, 0.42], [-0.44, 2.1, 0.36]],
    [[-0.76, 1.72, 0.38], [-0.55, 1.74, 0.5], [-0.32, 1.9, 0.42]],
    [[-0.68, 1.42, 0.42], [-0.45, 1.45, 0.55], [-0.28, 1.65, 0.48]],
    [[-0.52, 1.2, 0.5], [-0.35, 1.25, 0.58], [-0.24, 1.4, 0.52]],
  ], { folds: 6, amp: 0.04, thick: 0.05, clear: false, top: 0.2, drift: 1.2, hem: 0.03 }, 0.017);
  s.piece(() => { s.tube([[-0.72, 1.46, 0.6], [-0.5, 1.28, 0.64]], [0.045, 0.03], { k: 0.01 }); s.ball([-0.73, 1.47, 0.6], 0.06, { k: 0.01 }); for (let i = 0; i < 7; i++) { const a = i * 0.9; s.ball([-0.73 + Math.cos(a) * 0.05, 1.47 + Math.sin(a) * 0.05, 0.62], 0.019, { k: 0.006 }); } for (let i = 0; i < 6; i++) s.tube([[-0.62 - 0.02 * i, 1.24, 0.6], [-0.72 - 0.03 * (i % 2), 1.3 + 0.02 * i, 0.6], [-0.8, 1.27 + 0.025 * i, 0.58]], [0.01, 0.024, 0.005], { k: 0.005, squash: [[0, 0, 1], 0.5] }); }, 0.014);
}
function goddess(s: Sculpt) {
  pose(s, {
    p: [0.02, 1.93, 0.42], up: [0.05, 1, -0.06], front: [-0.22, 0, 1], k: 0.98, cell: 0.018, female: true, muscle: 0, girth: 1.04, headScale: 1.04, hair: 'none', look: [-0.62, -0.12, 0.76], side: -4,
    traits: { nose: 1.05, jaw: 1.02, lips: 0.95, chin: 1.02, eyes: 0.95 },
    handR: [-0.27, 1.99, 0.56], elbowR: [-1, 0.25, -0.1], palmR: { palm: [0.2, -1, 0.1], dir: [-0.25, -0.75, 0.6], curl: 0.5 }, handL: [0.6, 2.33, 0.42], elbowL: [0.7, -0.7, -0.1], palmL: { palm: [0, -0.8, -0.6], dir: [0.5, -0.5, 0.6], curl: 0.7 },
    footR: [-0.42, 1.24, 0.92], footL: [0.42, 1.28, 0.7], kneeR: [0.5, 0.5, 1], kneeL: [0.7, 0.4, 1], toes: 22,
  }, (q) => {
    const c = ctxOf(s, q), { H, T, W } = c, j = q.j;
    // corselet with a scalloped edge, mask on the breast
    s.tube([T(0, 0.47, 0.0), T(0, 0.33, 0.012), T(0, 0.2, 0.0), T(0, 0.12, 0.0)], [0.13, 0.145, 0.122, 0.13], { k: 0.03, squash: [[0, 0, 1], 0.82] });
    c.p(() => {
      const ring = (y: number, r: number, wave: number, dz = 0): V3[] => Array.from({ length: 37 }, (_, i): V3 => { const a = (i / 36) * TAU; return T(Math.sin(a) * r * 1.02, y + wave * Math.abs(Math.sin(a * 4)), Math.cos(a) * r * 0.86 + dz); });
      s.tube(ring(0.185, 0.138, 0.022), 0.009, { k: 0.006 }); s.tube(ring(0.13, 0.146, 0.024), 0.011, { k: 0.006 }); s.ring(T(0, 0.525, 0.005), 0.066, 0.008, [0, 1, 0.3], { k: 0.006 });
      // mask of Medusa in its plate
      const M = (x: number, y: number, d = 0): V3 => { let p = T(x, y, 0.3); for (let i = 0; i < 12; i++) { const v = s.probe(p); if (v < 0.002) break; p = add(p, mul(sub(T(0, 0, 0), T(0, 0, 1)), v * 0.8)); } return add(p, mul(sub(T(0, 0, 1), T(0, 0, 0)), d)); };
      const edge = Array.from({ length: 31 }, (_, i): V3 => { const a = (i / 30) * TAU, r = 1 + 0.16 * Math.cos(a * 5); return M(Math.sin(a) * 0.105 * r * (1 - 0.35 * Math.max(0, -Math.cos(a))), 0.41 + Math.cos(a) * 0.075 * r - 0.012, 0.003); }); s.tube(edge, 0.009, { k: 0.004 });
      s.ell(M(0, 0.392, 0.002), [0.034, 0.042, 0.022], { k: 0.01 }); for (const e of SIDES) { s.ball(M(e * 0.01, 0.4, 0.014), 0.0052, { cut: true, k: 0.004 }); s.tube([M(e * 0.012, 0.42, 0.008), M(e * 0.04, 0.435, 0.004), M(e * 0.05, 0.41, 0.004)], 0.0065, { k: 0.004 }); } s.tube([M(-0.01, 0.376, 0.012), M(0.01, 0.376, 0.012)], 0.004, { cut: true, k: 0.004 });
    });
    // short sleeves turned back above the elbow
    for (const [a, b] of [[j.shoulderR, j.elbowR], [j.shoulderL, j.elbowL]]) { s.tube([a, lerp(a, b, 0.35), lerp(a, b, 0.62)], [0.066, 0.076, 0.084], { k: 0.02 }); s.ring(lerp(a, b, 0.63), 0.074, 0.018, norm(sub(b, a)), { k: 0.008 }); for (let i = 0; i < 6; i++) { const u = i * 1.05, n = norm(sub(b, a)), x = norm([n[1], -n[0], 0]), z: V3 = [0, 0, 1], o = add(mul(x, Math.cos(u)), mul(z, Math.sin(u))); s.tube([add(lerp(a, b, 0.12), mul(o, 0.074)), add(lerp(a, b, 0.6), mul(o, 0.088))], [0.004, 0.009], { cut: true, k: 0.014 }); } }
    c.f(() => {
      // hair parted under the rim, knot at the nape
      for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube(spline([H(e * (0.015 + i * 0.012), 0.066, 0.092 - i * 0.004), H(e * (0.06 + i * 0.004), 0.045 - i * 0.004, 0.072 - i * 0.012), H(e * 0.084, 0.01 - i * 0.004, 0.02 - i * 0.012), H(e * 0.07, -0.03, -0.05), H(e * 0.02, -0.055 - i * 0.012, -0.092)], 4), 0.012, { k: 0.004 });
      s.ell(H(0, -0.065, -0.1), [0.04, 0.05, 0.035], { k: 0.012 }); for (let i = 0; i < 3; i++) s.tube([H(0.01 * (i - 1), -0.09, -0.1), H(0.018 * (i - 1), -0.15, -0.095), H(0.012 * (i - 1), -0.2, -0.085)], [0.014, 0.012, 0.005], { k: 0.005 });
    });
    c.f(() => {
      const X = norm(sub(H(1, 0, 0), H(0, 0, 0))), Y = norm(sub(H(0, 1, 0), H(0, 0, 0))), Z = norm(sub(H(0, 0, 1), H(0, 0, 0))), B: [V3, V3, V3] = [X, Y, Z], k = Math.hypot(...sub(H(1, 0, 0), H(0, 0, 0)));
      s.ell(H(0, 0.1, -0.018), [0.098 * k, 0.086 * k, 0.112 * k], { k: 0.004, basis: B }); s.ell(H(0, 0.04, -0.05), [0.09 * k, 0.075 * k, 0.07 * k], { k: 0.01, basis: B }); s.tube([H(0, 0.14, -0.015), H(0, 0.2, -0.02)], [0.05, 0.022], { k: 0.03 });
      // peak and band, a scroll over the brow
      const br = (a: number, r: number, y: number) => H(Math.sin(a) * 0.1 * r, y + 0.012 * Math.cos(a), Math.cos(a) * 0.118 * r - 0.012);
      s.tube([-1.9, -1.4, -0.9, -0.45, 0, 0.45, 0.9, 1.4, 1.9].map((a) => br(a, 1.06 + 0.13 * Math.max(0, Math.cos(a)), 0.078 - 0.01 * Math.max(0, Math.cos(a)))), [0.009, 0.012, 0.016, 0.019, 0.021, 0.019, 0.016, 0.012, 0.009], { k: 0.006, squash: [Y, 0.6] });
      s.tube(Array.from({ length: 25 }, (_, i) => br((i / 24) * TAU, 1.0, 0.1)), 0.0065, { k: 0.004 }); for (const e of SIDES) { s.tube(spline([H(0, 0.165, 0.075), H(e * 0.03, 0.125, 0.1), H(e * 0.062, 0.112, 0.082), H(e * 0.07, 0.135, 0.06), H(e * 0.052, 0.14, 0.072)], 4), 0.0065, { k: 0.004 }); s.ball(H(e * 0.098, 0.05, -0.02), 0.014, { k: 0.005 }); }
    });
    // tall socket with ostrich plumes curling forward
    c.f(() => { s.tube(spline([H(0, 0.155, -0.02), H(0, 0.235, -0.02), H(0, 0.29, 0.005), H(0, 0.312, 0.045)], 4), 0.03, { k: 0.01 }); for (let i = 0; i < 5; i++) { const e = (i - 2) / 2; s.tube(spline([H(e * 0.014, 0.17, -0.035), H(e * 0.04, 0.26, -0.06), H(e * 0.045, 0.325, -0.05), H(e * 0.035, 0.335, -0.005), H(e * 0.025, 0.3, 0.015)], 5), Array.from({ length: 21 }, (_, k) => 0.022 + 0.012 * Math.sin(k * 0.16)), { k: 0.005 }); for (let k = 0; k < 6; k++) s.tube([H(e * 0.05, 0.2 + k * 0.022, -0.075), H(e * 0.06 + 0.012 * e, 0.215 + k * 0.022, -0.055)], 0.006, { cut: true, k: 0.006 }); } });
    // greaves, sandals
    { const a = j.kneeR, b = j.footR, d = norm(sub(b, a)); s.tube([lerp(a, b, 0.05), lerp(a, b, 0.4), lerp(a, b, 0.86)], [0.07, 0.065, 0.047], { k: 0.012 }); c.p(() => { for (const t of [0.12, 0.8]) s.ring(lerp(a, b, t), t < 0.5 ? 0.07 : 0.05, 0.011, d, { k: 0.005 }); const f = add(lerp(a, b, 0.36), W(add([-0.4, 1.22, 0.86], [0, 0, 0])) ? mul(norm([0, 0.1, 1]), 0.058) : [0, 0, 0]); s.ell(f, [0.024, 0.045, 0.012], { k: 0.006 }); s.tube([lerp(a, b, 0.2), lerp(a, b, 0.75)].map((p) => add(p, [0, 0.01, 0.062])), 0.007, { k: 0.008 }); for (const t of [0.97, 1.04]) s.ring(lerp(a, b, t), 0.047, 0.009, norm(add(d, [0, 0.2, 0.5])), { k: 0.004 }); }); }
  });
  // skirt clinging to the right thigh, its hem drawn across below the knee; an end falls between the knees
  throwOver(s, [
    [[-0.17, 2.02, 0.4], [-0.12, 2.04, 0.55], [0.03, 2.05, 0.6], [0.17, 2.03, 0.56], [0.24, 1.97, 0.4]],
    [[-0.26, 1.86, 0.45], [-0.17, 1.92, 0.7], [0.0, 1.91, 0.78], [0.16, 1.88, 0.7], [0.3, 1.82, 0.48]],
    [[-0.31, 1.7, 0.52], [-0.2, 1.78, 0.86], [0.0, 1.76, 0.95], [0.1, 1.7, 0.8], [0.18, 1.7, 0.6]],
    [[-0.35, 1.54, 0.6], [-0.27, 1.6, 0.94], [-0.09, 1.6, 1.0], [0.04, 1.58, 0.84], [0.12, 1.6, 0.62]],
    [[-0.37, 1.44, 0.66], [-0.31, 1.48, 0.95], [-0.17, 1.5, 0.99], [-0.04, 1.55, 0.86], [0.04, 1.6, 0.68]],
  ], { folds: 7, amp: 0.02, thick: 0.03, top: 0.35, hem: 0.018, clear: 0.012, seed: 4, drift: 2.2 }, 0.0165);
  throwOver(s, [[[0.02, 1.83, 0.86], [0.09, 1.82, 0.84], [0.15, 1.8, 0.78]], [[0.06, 1.68, 0.92], [0.14, 1.68, 0.92], [0.2, 1.68, 0.86]], [[0.03, 1.56, 0.92], [0.12, 1.57, 0.95], [0.21, 1.6, 0.9]]], { folds: 4, amp: 0.026, thick: 0.03, clear: false, seed: 11, hem: 0.02 }, 0.0155);
  // mantle over the left knee down to the lion's head
  throwOver(s, [
    [[0.2, 1.95, 0.5], [0.34, 1.98, 0.42], [0.46, 1.92, 0.36]], [[0.19, 1.86, 0.74], [0.38, 1.89, 0.7], [0.56, 1.78, 0.5]], [[0.27, 1.7, 0.9], [0.45, 1.74, 0.9], [0.63, 1.64, 0.62]], [[0.3, 1.5, 0.9], [0.46, 1.54, 0.95], [0.65, 1.5, 0.72]], [[0.29, 1.3, 0.86], [0.47, 1.38, 0.96], [0.73, 1.34, 0.74]], [[0.3, 1.22, 0.88], [0.6, 1.27, 0.92], [0.85, 1.18, 0.72]],
  ], { folds: 5, amp: 0.03, thick: 0.034, top: 0.4, hem: 0.022, clear: false, seed: 7, drift: 2.4 }, 0.0165);
  // the part laid over the left arm, its lower edge across the shield
  throwOver(s, [
    [[0.2, 2.46, 0.42], [0.22, 2.3, 0.5], [0.24, 2.12, 0.48], [0.25, 1.98, 0.42]],
    [[0.33, 2.42, 0.44], [0.34, 2.27, 0.54], [0.35, 2.12, 0.55], [0.34, 2.01, 0.5]],
    [[0.45, 2.39, 0.44], [0.45, 2.26, 0.53], [0.46, 2.13, 0.54], [0.47, 2.03, 0.49]],
    [[0.55, 2.4, 0.44], [0.55, 2.28, 0.5], [0.55, 2.16, 0.49], [0.56, 2.08, 0.45]],
  ], { folds: 4, amp: 0.026, thick: 0.034, clear: false, seed: 2, top: 0.6, hem: 0.02 }, 0.0155);
}
/** lion's skin: head and paws hanging over the rock, tail in the middle */
function pelt(s: Sculpt) {
  throwOver(s, [[[-0.25, 1.26, 0.74], [0.0, 1.24, 0.82], [0.24, 1.28, 0.84], [0.4, 1.34, 0.84]], [[-0.22, 1.12, 0.86], [0.02, 1.1, 0.94], [0.22, 1.12, 0.94], [0.36, 1.18, 0.96]], [[-0.12, 1.0, 0.9], [0.04, 0.99, 0.96], [0.2, 1.0, 0.96], [0.34, 1.05, 0.98]]], { folds: 5, amp: 0.026, thick: 0.034, clear: false, seed: 5, top: 0.5, hem: 0.03, drift: 2 }, 0.018);
  s.piece(() => { const t = spline([[-0.2, 1.14, 0.92], [-0.16, 1.0, 0.95], [-0.02, 0.98, 0.95], [0.02, 0.86, 0.92], [-0.03, 0.78, 0.9], [-0.03, 0.7, 0.93]], 4); s.tube(t, 0.023, { k: 0.01 }); for (let i = 0; i < 5; i++) s.tube([[-0.03, 0.74, 0.92], [-0.05 + i * 0.012, 0.7, 0.95], [-0.04 + i * 0.008, 0.645, 0.94]], [0.016, 0.02, 0.005], { k: 0.005 }); }, 0.0145);
  catFace(s, [0.47, 1.17, 0.86], 12, 38, 0.56, { male: true, roll: -4 });
  s.detail(() => { for (let k = 1; k >= 0; k--) for (let i = 0; i < 15; i++) { const a = (i / 14) * 4.6 - 2.3 + 0.2 * k, r = 0.13 + 0.05 * k, u: V3 = [Math.sin(a), Math.cos(a), 0]; const p: V3 = add([0.47, 1.17, 0.88 - 0.04 * k], mul(u, r)); s.tube(spline([p, add(p, add(mul(u, 0.06), [0.01, 0, 0.03])), add(p, add(mul(u, 0.12), [0.03 * Math.sin(i * 2), -0.03, 0.01]))], 3), [0.03, 0.034, 0.034, 0.03, 0.022, 0.014, 0.006], { k: 0.005 }); } }, 0.0125, 0.8);
  s.piece(() => { s.tube([[0.36, 1.1, 0.86], [0.33, 0.95, 0.94]], [0.08, 0.075], { k: 0.02 }); s.tube([[0.66, 1.16, 0.84], [0.72, 1.12, 0.92]], [0.06, 0.06], { k: 0.02 }); }, 0.018);
  s.detail(() => { for (const [x, y, z, k, q] of [[0.32, 0.96, 0.95, 1, 0], [0.73, 1.12, 0.9, 0.8, 0.5]]) { s.ell([x, y, z], [0.085 * k, 0.085 * k, 0.06], { k: 0.02 }); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 0.045 * k, a = (px: number, py: number): V3 => [x + px + py * q, y - py, z]; s.tube([add(a(u * 0.7, 0.02), [0, 0, 0.035]), add(a(u * 1.15, 0.085 * k), [0, 0, 0.055]), add(a(u * 1.25, 0.135 * k), [0, 0, 0.03])], [0.027 * k, 0.031 * k, 0.025 * k], { k: 0.007 }); s.tube([add(a(u * 1.25, 0.14 * k), [0, 0, 0.045]), add(a(u * 1.3, 0.18 * k), [0, 0, 0.03])], [0.011 * k, 0.004], { k: 0.003 }); } } }, 0.0115);
}
export default works({
  id: 'bellonabrunnen', name: 'Bellonabrunnen', place: 'Am Hof 10, courtyard', artist: 'unknown', year: '18th century',
  about: 'Bellona, the Roman goddess of war, sits on a barrel among captured arms in the courtyard of the old city arsenal.',
  x: -115.9, z: -658.3, facing: 311.5, fixed: true, photo: 'bellonabrunnen', build,
});
