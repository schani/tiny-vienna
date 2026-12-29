import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { putto } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { boss, cable, festoon, leaf, moulding, net, plate, scroll, type P2 } from '../ornament.ts';
import { SIDES, D2R, buttons, coat, comb, crease, face, headOf, man, mass, pose, ribbonWall, say, shoe, sleeve, stud, tress, trousers, veil, vest, type Pose, type Posed, type V2 } from './park-lib.ts';
import { onlyNear, archLine, column, pressedAt, relief, ribbon, strip, sweep } from './rest-lib.ts';

/** Grillparzer monument in the Volksgarten: temple front with the seated poet (Kundmann), curved walls with six reliefs (Weyr), architecture by Hasenauer. */
const G = '#b9b6b0', L = '#c9c6bf', M = 'marble', X0 = 2.3, R = 4.1, CZ = 4.1;
const on = (q: number, t: number, r = R): V2 => [q * (X0 + Math.sin(t * D2R) * r), CZ - Math.cos(t * D2R) * r];
const PANELS: [number, number][] = [[4.6, 28.9], [33.3, 56], [61.4, 84]], PLAYS = [['KÖNIG OTTOKAR', 'SAPPHO'], ['DER TRAUM EIN LEBEN', 'MEDEA'], ['DIE AHNFRAU', 'DES MEERES UND DER LIEBE WELLEN']];

function wing(s: Sculpt, q: 1 | -1) {
  const run = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return { p: on(q, t), n: [-q * Math.sin(t * D2R), Math.cos(t * D2R)] as V2 }; });
  const all = run(0, 90, 18);
  sweep(s, all, -0.42, [[0.29, 0.44, 0.62, 0.62], [0.44, 0.58, 0.5, 0.46], [0.58, 0.67, 0.62, 0.64], [0.67, 1.46, 0.0, 0.0], [1.46, 1.53, 0.1, 0.14], [1.53, 1.63, 0.12, 0.05], [1.63, 3.5, 0, 0], [3.5, 3.58, 0.05, 0.05], [3.58, 3.66, 0.07, 0.15], [3.66, 3.76, 0.2, 0.2], [3.76, 3.82, 0.2, 0.28], [3.82, 3.9, 0.28, 0.1]], G);
  // piers of the back between the panels, with their frames
  const mid = [[0, 4.6], [28.9, 33.3], [56, 61.4], [84, 90]];
  for (const [a, b] of mid) sweep(s, run(a, b, 2), -0.05, [[1.63, 1.74, 0.1, 0.08], [1.74, 3.36, 0.075, 0.075], [3.36, 3.42, 0.075, 0.12], [3.42, 3.5, 0.12, 0.12]], G);
  PANELS.forEach(([a, b], i) => {
    sweep(s, run(a, b, 5), -0.05, [[1.63, 1.75, 0.035, 0.035], [3.46, 3.5, 0.03, 0.07]], G); sweep(s, run(a, b, 5), -0.05, [[1.75, 3.46, 0.012, 0.012]], M);
    const t = (a + b) / 2, [x, z] = on(q, t, R - 0.036);
    s.at({ pos: [x, 1.668, z], ry: -q * t }, () => say(s, PLAYS[i][q < 0 ? 0 : 1], [0, 0, 0], 0.052, -(i === 2 && q > 0 ? 1.4 : 0.95), '#a8842e', { depth: 0.003, bend: -R }));
  });
  // legs of the bench: scrolls with a paw
  for (const t of [2.5, 31, 58.5]) { const [x, z] = on(q, t, R - 0.42); s.at({ pos: [x, 0, z], ry: -q * t }, () => s.block([0, 0.44, 0.08], [0.2, 0.3, 0.34], G)); }
  // volute with a lion's paw that ends the bench before the pillar
  s.at({ pos: [q * 6.02, 0.29, 4.34] }, () => {
    const p: P2[] = [[0.0, 0], [0.42, 0], [0.42, 1.22], [0.3, 1.3], [0.14, 1.26], [0.09, 1.12], [0.17, 1.02], [0.24, 0.94], [0.14, 0.82], [-0.06, 0.74], [-0.16, 0.6], [-0.14, 0.42], [-0.02, 0.3], [0.06, 0.2], [-0.12, 0.14], [-0.16, 0.05]];
    plate(s, p.map(([x, y]): P2 => [q * x, y]), -0.2, 0.2, { m: G, far: true, front: null });
    for (const [x, y, r, sg] of [[0.24, 1.14, 0.13, 1], [0.04, 0.55, 0.17, -1]]) scroll(s, [q * x, y, 0.2], [q, 0, 0], [0, 1, 0], r, sg, { m: G, w: 0.05 });
    for (let i = 0; i < 4; i++) boss(s, [-q * (0.12 - i * 0.075), 0.05, 0.17], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.045, 0.07, 0.06], { m: G });
    for (let i = 0; i < 5; i++) leaf(s, [q * (0.1 + i * 0.05), 0.28, 0.2], norm([q * (0.5 - i * 0.2), 1, 0]), [0, 0, 1], 0.36, 0.05, { m: G });
  });
  // end pillar
  s.at({ pos: [q * 6.65, 0, 4.4] }, () => {
    s.stack([{ w: 1.2, d: 1.2, h: 0.36, m: G }, { w: 1.12, d: 1.12, h: 0.5, m: G }, { w: 1.08, d: 1.08, w2: 0.92, d2: 0.92, h: 0.2, m: G }, { w: 0.9, d: 0.9, h: 2.52, m: G }, { w: 0.94, d: 0.94, w2: 1.02, d2: 1.02, h: 0.09, m: G }, { w: 1.06, d: 1.06, h: 0.1, m: G }, { w: 1.06, d: 1.06, w2: 1.12, d2: 1.12, h: 0.06, m: G }], 0);
    // round-headed cap with a mask and foliage
    const top = archLine(0.46, 3.99, 12), base = top.map(([x]): V2 => [x, 3.83]);
    ribbonWall(s, base, top, -0.45, 0.45, G);
    moulding(s, [[-0.46, 3.84], ...[...top].reverse(), [0.46, 3.84]] as P2[], 0.45, [[0.05, 0], [0.05, 0.05], [0.0, 0.07], [-0.05, 0.05], [-0.06, 0]], { m: G });
    onlyNear(s, () => { s.at({ pos: [0, 4.12, 0.45], scale: 0.5 }, () => s.piece(() => { s.ell([0, 0, 0], [0.13, 0.18, 0.1], { k: 0.02 }); for (const e of SIDES) { s.ball([e * 0.05, 0.03, 0.09], 0.024, { k: 0.01, cut: true }); s.ell([e * 0.05, 0.03, 0.08], [0.022, 0.012, 0.014], { k: 0.004 }); s.tube([[0, 0.17, 0.05], [e * 0.13, 0.14, 0.04], [e * 0.19, -0.05, 0.03], [e * 0.15, -0.22, 0.02]], [0.05, 0.055, 0.05, 0.03], { k: 0.02 }); } s.limb([0, 0.05, 0.1], [0, -0.03, 0.12], 0.014, 0.022, { k: 0.01 }); s.ell([0, -0.085, 0.09], [0.04, 0.012, 0.02], { k: 0.008 }); s.ball([0, -0.14, 0.06], 0.05, { k: 0.02 }); }, 0.02)); for (const e of SIDES) for (let i = 0; i < 5; i++) { const a = (i * 32 - 10) * D2R; leaf(s, [e * 0.12, 4.0 + 0.03 * i, 0.46], norm([e * Math.cos(a), Math.sin(a), 0]), [0, 0, 1], 0.24, 0.045, { m: G }); } });
    trophy(s, q);
  });
}
/** lyre, scroll, pan pipes, laurel and ribbons hanging from a nail, flat on the pillar's face */
function trophy(s: Sculpt, q: 1 | -1) {
  s.at({ pos: [0, 2.35, 0.455] }, () => {
    boss(s, [0, 0.86, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.045, 0.045, 0.035], { m: G });
    pressedAt(s, [0, 0, 0], 0, 0.55, (t) => t.at({ scale: 1 }, () => t.piece(() => {
      t.tone = G;
      ribbon(t, [[0, 0.86, 0], [0.03, 0.62, 0.01], [-0.03, 0.4, 0], [0.0, 0.2, 0.01]], 0.05, [0, 0, 1], 0.026);
      ribbon(t, [[-0.14, -0.14, 0], [-0.2, -0.32, 0], [-0.06, -0.42, 0], [0.03, -0.55, 0], [-0.02, -0.7, 0], [0.06, -0.82, 0]], 0.055, [0, 0, 1], 0.026);
      // lyre aslant
      const C = Math.cos(-q * 0.6), S = Math.sin(-q * 0.6), P = (x: number, y: number, z = 0.02): V3 => [x * C - y * S + 0.05 * q, x * S + y * C - 0.05, z];
      for (const e of SIDES) t.tube(spline([P(e * 0.05, -0.2), P(e * 0.16, -0.1), P(e * 0.12, 0.08), P(e * 0.17, 0.22), P(e * 0.24, 0.22)], 4), Array.from({ length: 17 }, (_, i) => 0.03 - 0.0008 * i), { k: 0.004 });
      t.limb(P(-0.17, 0.17, 0.03), P(0.17, 0.17, 0.03), 0.018, 0.018, { k: 0.004 }); t.slab(P(0, -0.21, 0.02), [0.17, 0.09, 0.07], 0.02, { k: 0.01, rz: -q * 34 });
      for (let i = -2; i < 3; i++) t.limb(P(i * 0.028, -0.18, 0.035), P(i * 0.034, 0.17, 0.045), 0.006, 0.006, { k: 0.002 });
      // pan pipes and scroll
      for (let i = 0; i < 6; i++) t.limb([-q * (0.3 - i * 0.04), 0.2 + i * 0.02, 0], [-q * (0.24 - i * 0.04), 0.02 + i * 0.03 - (6 - i) * 0.022, 0], 0.02, 0.02, { k: 0.002 });
      t.limb([-q * 0.26, -0.13, -0.01], [q * 0.28, -0.24, -0.01], 0.05, 0.05, { k: 0.003 });
    }, 0.0135)));
    for (const [bx, by, dx, dy] of [[q * 0.02, 0.05, q * 0.2, 0.42], [-q * 0.05, -0.05, -q * 0.22, -0.28], [q * 0.05, -0.1, q * 0.2, -0.2]]) { cable(s, [[bx, by, 0.01], [bx + dx * 0.5, by + dy * 0.6, 0.03], [bx + dx, by + dy, 0.03]], 0.009, { m: G, n: 5 }); for (let i = 0; i < 9; i++) { const u = 0.15 + i * 0.1, e = i % 2 ? 1 : -1, d = norm([dx, dy, 0]); leaf(s, [bx + dx * u, by + dy * u * 1.05, 0.03], norm(add(d, [-d[1] * e * 1.1, d[0] * e * 1.1, 0.1])), [0, 0, 1], 0.115, 0.026, { m: G }); } }
  });
}

function temple(s: Sculpt) {
  const F = 0.42, r = 0.91, y = 3.79, back = -0.85;
  // podium, wall and pilasters
  for (const q of SIDES) {
    s.at({ pos: [q * 1.67, 0, 0] }, () => { for (const [w, d, w2, y0, y1] of [[1.32, 0.08, 1.32, 0.29, 0.44], [1.28, 0.05, 1.2, 0.44, 0.52], [1.2, 0, 1.2, 0.52, 1.36], [1.22, 0.02, 1.3, 1.36, 1.43], [1.32, 0.06, 1.32, 1.43, 1.51]]) { const f = (g: number): V2[] => [[-g / 2, back], [g / 2, back], [g / 2, 0.98 + d], [-g / 2, 0.98 + d]]; s.frustum(f(w), f(w2), y0, y1, G); } });
    s.block([q * 1.59, (1.51 + 5.2) / 2, (F + back) / 2], [1.36, 3.69, F - back], G);
    for (const x of [1.32, 1.98]) { column(s, q * x, 0.72, 0.19, 1.51, 5.2, L, 0.39); s.block([q * x, 3.17, F], [0.34, 3.32, 0.09], G); s.stack([{ w: 0.36, d: 0.14, w2: 0.44, d2: 0.18, h: 0.34, m: G }], 4.83, q * x, F); }
    // impost
    s.block([q * 1.02, 3.72, F + 0.02], [0.24, 0.05, 0.09], G); s.block([q * 1.02, 3.77, F + 0.035], [0.28, 0.05, 0.13], G); s.block([q * 1.02, 3.66, F + 0.01], [0.24, 0.05, 0.06], G);
  }
  // niche: hollow, its cornice, shell with ribs
  const half = (rr: number, n = 12): V2[] => Array.from({ length: n + 1 }, (_, i): V2 => { const a = (i / n) * Math.PI; return [Math.cos(a) * rr, F - Math.sin(a) * rr]; });
  strip(s, half(r), half(r + 0.12), 1.51, y, G);
  strip(s, half(r - 0.03), half(r + 0.1), 3.6, 3.66, G); strip(s, half(r - 0.06), half(r + 0.1), 3.7, 3.79, G); strip(s, half(r - 0.04), half(r + 0.1), 3.66, 3.7, G);
  s.block([0, 1.45, (F + back) / 2 + 0.1], [2.0, 0.12, F - back], G);
  const dome = (a: number, b: number, q: number): V3 => { const p = Math.PI - a, h = Math.sin(b); return [Math.cos(p) * q * Math.cos(b * 0) * Math.sin(Math.PI / 2 - b) , y + Math.sin(p) * q * Math.cos(b), F - h * q]; };
  net(s, Array.from({ length: 9 }, (_, i) => Array.from({ length: 25 }, (_, k) => dome((k / 24) * Math.PI, (1 - i / 8) * 1.5 + 0.0, r))).reverse(), { m: G, far: true, front: null });
  for (let k = 0; k < 11; k++) { const a = ((k + 0.5) / 11) * Math.PI, w = 0.036; for (const e of [-1, 0, 1]) cable(s, Array.from({ length: 9 }, (_, i) => dome(a + e * w * (1 + 0.5 * i / 8), 1.18 - (i / 8) * 1.16, r - 0.004)), (t) => (e ? 0.009 : 0.022) + 0.008 * t, { m: G, n: 5, front: null }); }
  const ringAt = (b: number, n = 25) => Array.from({ length: n }, (_, i) => dome((i / (n - 1)) * Math.PI, b, r - 0.01));
  cable(s, ringAt(1.2), 0.018, { m: G, n: 5 }); cable(s, ringAt(1.32), 0.014, { m: G, n: 5 });
  ringAt(1.26, 17).forEach((p) => boss(s, p, [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.027, 0.027, 0.03], { m: G, n: 6 }));
  // arch: wall over it, archivolt, keystone, branches and rosettes in the corners
  const A = archLine(r, y, 20);
  ribbonWall(s, A, A.map(([x]): V2 => [x, 5.2]), back, F, G);
  for (const [a, b, z] of [[r, r + 0.055, 0.05], [r + 0.055, r + 0.12, 0.075], [r + 0.12, r + 0.2, 0.1]]) ribbonWall(s, archLine(a, y, 20), archLine(b, y, 20), F, F + z, G);
  s.at({ pos: [0, 4.9, F + 0.1] }, () => { s.frustum([[-0.1, -0.1], [0.1, -0.1], [0.1, 0.08], [-0.1, 0.08]], [[-0.15, -0.1], [0.15, -0.1], [0.15, 0.16], [-0.15, 0.16]], -0.2, 0.26, G); for (const q of SIDES) scroll(s, [q * 0.0, 0.17, 0.17], [q, 0, 0], [0, 1, 0], 0.07, 1, { m: G, w: 0.03 }); });
  for (const q of SIDES) {
    s.at({ pos: [q * 0.86, 4.93, F] }, () => { for (const rr of [0.13, 0.1]) cable(s, Array.from({ length: 25 }, (_, i): V3 => [Math.cos((i / 12) * Math.PI) * rr, Math.sin((i / 12) * Math.PI) * rr, 0.012]), 0.016, { m: G, n: 6 }); for (let i = 0; i < 8; i++) leaf(s, [0, 0, 0.015], [Math.cos(i * 0.785), Math.sin(i * 0.785), 0], [0, 0, 1], 0.085, 0.028, { m: G }); boss(s, [0, 0, 0.015], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.024, 0.024, 0.03], { m: G }); });
    const path: V3[] = [[q * 0.3, 5.05, F + 0.03], [q * 0.5, 5.02, F + 0.05], [q * 0.66, 4.9, F + 0.05], [q * 0.84, 4.72, F + 0.04]];
    cable(s, spline(path, 4), 0.012, { m: G, n: 5 });
    for (let i = 0; i < 12; i++) { const t = i / 12, p = lerp(path[Math.min(2, Math.floor(t * 3))], path[Math.min(3, Math.floor(t * 3) + 1)], (t * 3) % 1), e = i % 2 ? 1 : -1; leaf(s, p, norm([q * 0.8 + e * 0.25, -0.35 + e * 0.7, 0.1]), [0, 0, 1], 0.17, 0.035, { m: G }); }
  }
  // entablature
  const band = (w: number, z: number, y0: number, y1: number, w1 = w, z1 = z) => s.frustum([[-w, back], [w, back], [w, z], [-w, z]], [[-w1, back], [w1, back], [w1, z1], [-w1, z1]], y0, y1, G);
  band(2.2, 0.93, 5.2, 5.3); band(2.215, 0.945, 5.3, 5.42); band(2.22, 0.95, 5.42, 5.5, 2.28, 1.01);
  band(2.2, 0.93, 5.5, 5.82); band(2.2, 0.93, 5.82, 5.88, 2.27, 1.0);
  for (let i = -20; i <= 20; i++) s.block([i * 0.11, 5.915, 1.02], [0.06, 0.07, 0.07], G);
  for (const q of SIDES) for (let i = 0; i < 15; i++) s.block([q * 2.29, 5.915, 0.95 - i * 0.12], [0.07, 0.07, 0.06], G);
  band(2.26, 0.99, 5.88, 5.95); band(2.38, 1.12, 5.95, 6.0); band(2.56, 1.3, 6.0, 6.07); band(2.56, 1.3, 6.07, 6.14, 2.62, 1.36);
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.84; cable(s, spline([[x - 0.33, 5.76, 0.95], [x - 0.18, 5.64, 0.98], [x, 5.6, 0.99], [x + 0.18, 5.64, 0.98], [x + 0.33, 5.76, 0.95]], 4), 0.02, { m: G }); festoon(s, spline([[x - 0.33, 5.76, 0.96], [x - 0.18, 5.64, 0.985], [x, 5.6, 1.0], [x + 0.18, 5.64, 0.985], [x + 0.33, 5.76, 0.96]], 4), (t) => 0.03 + 0.025 * Math.sin(t * Math.PI), { m: G, leaf: 0.05, fruit: 0.4 }); }
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.84; for (const e of SIDES) cable(s, [[x + e * 0.03, 5.74, 0.95], [x + e * 0.07, 5.66, 0.96], [x + e * 0.045, 5.56, 0.955]], 0.016, { m: G, n: 5, flat: 0.5 }); boss(s, [x, 5.72, 0.93], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.06, 0.075, 0.06], { m: G }); for (const e of SIDES) boss(s, [x + e * 0.055, 5.76, 0.93], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.035, 0.04, 0.05], { m: G, n: 7 }); }
  // pediment
  const tri = (h: number, x: number, y0: number): V2[] => [[x, y0], [0, y0 + h], [-x, y0]], b0 = (p: V2[]) => p.map(([x]): V2 => [x, 6.14]);
  ribbonWall(s, b0(tri(0.98, 2.4, 6.14)), tri(0.98, 2.4, 6.14), back, 0.98, G);
  const rake = (u: number, v: number, z: number) => ribbonWall(s, [[2.62 - u * 0.2, 6.14 + u], [0, 7.02 + u], [-(2.62 - u * 0.2), 6.14 + u]], [[2.62, 6.14 + v], [0, 7.02 + v], [-2.62, 6.14 + v]], back, z, G);
  rake(-0.02, 0.05, 1.12); rake(0.05, 0.13, 1.28); rake(0.13, 0.2, 1.36);
  for (const q of SIDES) for (let i = 0; i < 21; i++) { const t = (i + 0.7) / 21.5; s.at({ pos: [q * 2.45 * (1 - t), 6.115 + 0.86 * t, 1.05], rz: -q * 19 }, () => s.block([0, 0, 0], [0.06, 0.06, 0.12], G)); }
  s.block([0, 6.36, 1.0], [0.92, 0.2, 0.1], G); s.block([0, 6.36, 1.055], [0.86, 0.15, 0.01], '#8c2f22');
  say(s, 'GRILLPARZER', [0, 6.325, 1.062], 0.075, -0.76, 'gold', { depth: 0.006 });
  putti(s);
}
/** four putti lean on the name tablet and hold up a wreath */
function putti(s: Sculpt) {
  const K = 0.4;
  const one = (x: number, y: number, o: Parameters<typeof putto>[1], rz = 0, k = K) => s.at({ pos: [x, y, 1.03], rz, scale: k }, () => putto(s, { tone: L, wings: false, ...o }));
  s.at({}, () => {
    one(0.36, 6.4, { pelvis: [0.06, 0.36, 0], footL: [0.5, 0.1, 0.18], footR: [0.42, 0.02, 0.24], kneeL: [0.6, 1, 0.5], kneeR: [0.5, 1, 0.6], side: -8, twist: -20, head: { yaw: -30 }, handR: [-0.34, 0.95, 0.12], handL: [0.35, 0.72, 0.2] });
    one(-0.36, 6.4, { pelvis: [-0.06, 0.36, 0], footL: [-0.42, 0.02, 0.24], footR: [-0.5, 0.1, 0.18], kneeL: [-0.5, 1, 0.6], kneeR: [-0.6, 1, 0.5], side: 8, twist: 20, head: { yaw: 30 }, handL: [0.34, 0.95, 0.12], handR: [-0.35, 0.72, 0.2] });
    one(0.82, 6.14, { pelvis: [0, 0.3, 0], footL: [0.75, 0.08, 0.12], footR: [0.62, 0.04, 0.22], kneeL: [0.6, 0.6, 0.6], kneeR: [0.4, 1, 0.6], side: 16, twist: 10, head: { yaw: -50, tilt: 10 }, handR: [-0.42, 0.62, 0.12], handL: [0.36, 0.4, 0.12] }, 0, 0.42);
    one(-0.82, 6.14, { pelvis: [0, 0.3, 0], footL: [-0.62, 0.04, 0.22], footR: [-0.75, 0.08, 0.12], kneeL: [-0.4, 1, 0.6], kneeR: [-0.6, 0.6, 0.6], side: -16, twist: -10, head: { yaw: 50, tilt: -10 }, handL: [0.42, 0.62, 0.12], handR: [-0.36, 0.4, 0.12] }, 0, 0.42);
  });
  const C: V3 = [0, 6.66, 1.04];
  festoon(s, Array.from({ length: 21 }, (_, i): V3 => add(C, [Math.sin((i / 10) * Math.PI) * 0.125, Math.cos((i / 10) * Math.PI) * 0.125, 0])), 0.03, { m: L, leaf: 0.055 });
  cable(s, Array.from({ length: 21 }, (_, i): V3 => add(C, [Math.sin((i / 10) * Math.PI) * 0.125, Math.cos((i / 10) * Math.PI) * 0.125, 0])), 0.024, { m: L });
}

function poet(s: Sculpt) {
  s.nearTris = 62000; s.farTris = 3500;
  const box = (w: number, z0: number, z1: number, y0: number, y1: number, w1 = w, e = 0, m = G) => s.frustum([[-w / 2, z0], [w / 2, z0], [w / 2, z1], [-w / 2, z1]], [[-w1 / 2, z0], [w1 / 2, z0], [w1 / 2, z1 + e], [-w1 / 2, z1 + e]], y0, y1, m);
  box(1.28, -0.4, 1.36, 0.29, 0.46); box(1.26, -0.4, 1.34, 0.46, 0.56, 1.12, -0.07); box(1.1, -0.4, 1.26, 0.56, 1.36); box(1.1, -0.4, 1.26, 1.36, 1.42, 1.22, 0.06); box(1.24, -0.4, 1.33, 1.42, 1.51); box(1.18, -0.4, 1.3, 1.51, 1.62, 1.08, -0.05); box(1.06, -0.4, 1.24, 1.62, 1.74);
  box(1.0, -0.4, 1.2, 1.74, 2.01, 1.0, 0, M);
  const K = 1.47;
  s.tone = M;
  s.at({ pos: [0, 2.01, 0.42], scale: K }, () => {
    // marble seat with carved sides
    s.block([0, 0.045, -0.16], [0.66, 0.09, 0.62], M); s.block([0, 0.255, -0.17], [0.58, 0.33, 0.54], M); s.block([0, 0.445, -0.16], [0.68, 0.06, 0.62], M);
    for (const q of SIDES) s.at({ pos: [q * 0.29, 0.255, -0.17], ry: q * 90 }, () => { onlyNear(s, () => { for (const [x, y, w, h] of [[0, 0.15, 0.5, 0.02], [0, -0.15, 0.5, 0.02], [0.24, 0, 0.02, 0.3], [-0.24, 0, 0.02, 0.3]]) s.block([x, y, 0.004], [w, h, 0.02], M); }); boss(s, [0, 0.01, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.045, 0.06, 0.04], { m: M, front: null }); for (const e of SIDES) { scroll(s, [e * 0.13, 0.05, 0.004], [e, 0, 0], [0, 1, 0], 0.06, 1, { m: M, front: null }); scroll(s, [e * 0.13, -0.08, 0.004], [e, 0, 0], [0, -1, 0], 0.05, 1, { m: M, front: null }); } });
    s.block([-0.23, 0.035, 0.36], [0.24, 0.07, 0.36], M);
    man(s, 1, {
      muscle: 0, hair: 'none', headScale: 1.12, pelvis: [0, 0.6, -0.1], lean: 19, side: -2, twist: 6, age: 0.6, girth: 1.0, neck: -0.006,
      head: { yaw: 22, pitch: 9, tilt: -13 }, traits: { nose: 1.08, hook: 0.12, long: 1.0, jaw: 1.08, chin: 1.05, lips: 0.85, brow: 1.1, hollow: 0.12, frown: 0.35, smile: -0.45 },
      footR: [-0.23, 0.145, 0.36], kneeR: [-0.35, 0.6, 1], footL: [0.05, 0.075, 0.46], kneeL: [0.25, 0.6, 1], toes: 10, level: 0.95,
      handR: [-0.13, 0.725, 0.27], elbowR: [-1, 0.1, -0.35], palmR: { palm: [0.1, -1, 0.05], dir: [0.45, -0.35, 0.75], curl: 0.45, spread: 0.2 },
      handL: [0.33, 0.64, 0.4], elbowL: [1, 0.1, -0.4], palmL: { palm: [-0.95, 0, -0.2], dir: [-0.1, -0.95, 0.2], curl: 0.4, spread: 0.12 },
    }, (c) => {
      const { j, T } = c;
      vest(c, { w: 0.185, low: -0.02, amp: 0.006 });
      trousers(c, { r: 0.09, amp: 0.012, hem: 0.066 });
      for (const sg of SIDES) shoe(c, sg, { toe: 10 });
      for (const sg of SIDES) sleeve(c, sg, 0.062, { amp: 0.011, folds: 5, end: 1.9 });
      coat(c, { w: 0.184, waist: 0.19, hem: 0.5, flare: 0.28, front: [30, 27, 36, 66], amp: 0.016, folds: 7, seed: 4, at: [0, 0, -0.2] });
      c.p(() => {
        // broad lapels with their notch, buttonholes in the corners
        for (const q of SIDES) {
          s.sheet(([[0.07, 0.505, 0.168, 0.468], [0.066, 0.45, 0.166, 0.42], [0.062, 0.36, 0.146, 0.335], [0.056, 0.27, 0.112, 0.25], [0.05, 0.17, 0.056, 0.165]] as const).map(([a, y, b, w]) => [0, 0.35, 0.7, 1].map((u, i) => face(c, q * (a + (b - a) * u), y + (w - y) * u, [0.012, 0.03, 0.03, 0.018][i]))), 0.024, { k: 0.003 });
          s.tube([face(c, q * 0.12, 0.445, 0.002), face(c, q * 0.146, 0.44, 0.002)], 0.0045, { k: 0.003, cut: true });
        }
        for (const q of SIDES) s.sheet([[T(0, 0.64, -0.082), T(q * 0.062, 0.636, -0.055), T(q * 0.09, 0.61, 0.02), T(q * 0.08, 0.545, 0.105), face(c, q * 0.066, 0.512, 0.02)], [T(0, 0.625, -0.125), T(q * 0.096, 0.622, -0.078), T(q * 0.13, 0.592, 0.022), T(q * 0.125, 0.545, 0.1), face(c, q * 0.108, 0.506, 0.03)], [T(0, 0.565, -0.135), T(q * 0.115, 0.565, -0.08), T(q * 0.162, 0.55, 0.02), T(q * 0.166, 0.525, 0.085), face(c, q * 0.158, 0.505, 0.022)]], 0.024, { k: 0.004 });
        s.ball(T(0, 0.545, 0.115), 0.016, { k: 0.004 });
        for (const q of SIDES) { s.ell(T(q * 0.036, 0.543, 0.11), [0.034, 0.024, 0.016], { k: 0.005, rz: q * 14 }); s.tube([T(q * 0.012, 0.54, 0.115), T(q * 0.034, 0.51, 0.115), T(q * 0.045, 0.485, 0.11)], [0.01, 0.017, 0.013], { k: 0.004 }); }
        // neckcloth wound up to the chin, the points of the shirt collar over it
        const low = T(0, 0.56, 0.0), top = c.H(0, -0.088, -0.022), ax = sub(top, low);
        for (let i = 0; i < 6; i++) s.ring(add(low, mul(ax, i / 5)), 0.062 + 0.002 * i, 0.0165, norm(add(mul(norm(ax), 1), [0.1 * Math.sin(i * 2.3), 0, 0.12])), { k: 0.005 });
        for (const q of SIDES) s.sheet([[c.H(q * 0.036, -0.122, 0.042), c.H(q * 0.066, -0.118, 0.004), c.H(q * 0.07, -0.108, -0.03)], [c.H(q * 0.042, -0.092, 0.05), c.H(q * 0.073, -0.082, 0.004), c.H(q * 0.074, -0.078, -0.03)]], 0.01, { k: 0.003 });
        // V of the waistcoat with its edge, shirt pleats, buttons
        for (const q of SIDES) s.tube([[0.07, 0.5], [0.045, 0.43], [0.004, 0.35]].map(([x, y]) => face(c, q * x, y, 0)), [0.006, 0.008, 0.008], { k: 0.003 });
        s.tube([[0, 0.51], [0, 0.44], [0, 0.37]].map(([x, y]) => face(c, x, y, 0)), 0.004, { k: 0.004, cut: true });
        buttons(c, 0.004, 0.32, 0.004, 0.06, 6, 0.0115);
        for (const [a, b] of [[0.27, 0.3], [0.2, 0.2], [0.13, 0.15], [0.08, 0.05]]) for (const q of SIDES) crease(c, [[q * 0.02, a], [q * 0.07, (a + b) / 2 + 0.012], [q * 0.12, b]], 0.009);
        for (const q of SIDES) for (const h of [0.27, 0.16]) stud(s, face(c, q * (0.155 + (0.27 - h) * 0.2), h, 0.0), 0.017);
      });
      // cloak spread over his lap, falling to the feet
      const kL = j.kneeL, kR = j.kneeR;
      drape(s, [
        [[0.33, 0.6, -0.2], [0.27, 0.7, -0.02], [0.16, 0.74, 0.1], [0, 0.735, 0.14], [-0.14, 0.73, 0.1], [-0.26, 0.68, -0.04], [-0.32, 0.58, -0.18]],
        [[0.37, 0.55, -0.1], [0.3, 0.68, 0.1], [0.2, 0.74, 0.2], [0, 0.68, 0.22], [-0.17, 0.74, 0.2], [-0.32, 0.68, 0.08], [-0.37, 0.52, -0.08]],
        [[0.37, 0.42, 0.0], add(kL, [0.12, -0.04, -0.04]), add(kL, [0.0, 0.085, 0.04]), [0.0, 0.52, 0.34], add(kR, [0.03, 0.085, 0.05]), add(kR, [-0.13, 0, -0.02]), [-0.42, 0.42, 0.04]],
        [[0.36, 0.27, 0.06], add(kL, [0.09, -0.2, 0.06]), add(kL, [-0.02, -0.17, 0.12]), [-0.05, 0.35, 0.44], add(kR, [0.02, -0.17, 0.14]), add(kR, [-0.17, -0.2, 0.08]), [-0.46, 0.27, 0.08]],
        [[0.36, 0.2, 0.1], [0.27, 0.17, 0.44], [0.1, 0.13, 0.56], [-0.05, 0.15, 0.53], [-0.17, 0.24, 0.55], [-0.41, 0.29, 0.44], [-0.52, 0.25, 0.1]],
      ], { folds: 8, amp: 0.034, top: 0.4, thick: 0.03, seed: 5, drift: 1.2, hem: 0.02, fall: 0.35 });
      // the cloth drawn in long bows from the right knee under the left thigh to the hip
      drape(s, [
        [[-0.1, 0.71, 0.24], [-0.09, 0.62, 0.42], [-0.1, 0.44, 0.52], [-0.12, 0.27, 0.56]],
        [[0.03, 0.7, 0.24], [0.05, 0.58, 0.44], [0.05, 0.36, 0.55], [0.03, 0.24, 0.58]],
        [[0.17, 0.75, 0.24], [0.24, 0.62, 0.45], [0.24, 0.4, 0.5], [0.2, 0.3, 0.52]],
        [[0.3, 0.71, 0.12], [0.38, 0.6, 0.26], [0.38, 0.47, 0.32], [0.34, 0.39, 0.34]],
        [[0.31, 0.68, -0.08], [0.4, 0.6, 0.0], [0.42, 0.52, 0.04], [0.42, 0.47, 0.08]],
      ], { folds: 5, amp: 0.034, top: 0.8, thick: 0.028, seed: 8, fall: 0.2, clear: 0.004 });
      c.p(() => {
        for (const a of [[[0.31, 0.64, -0.02], [0.2, 0.76, 0.12], [0.04, 0.75, 0.16], [-0.1, 0.73, 0.14]]] as V3[][]) { const p = spline(a, 5); s.tube(p, p.map((_, i) => 0.02 * (0.4 + 0.6 * Math.sin((i / (p.length - 1)) * Math.PI))), { k: 0.022 }); }
drape(s, [[[-0.17, 0.74, 0.16], [-0.09, 0.79, 0.15], [0.0, 0.78, 0.15], [0.05, 0.74, 0.17]], [[-0.17, 0.7, 0.26], [-0.08, 0.77, 0.27], [0.01, 0.755, 0.27], [0.05, 0.69, 0.27]], [[-0.16, 0.66, 0.36], [-0.09, 0.71, 0.38], [-0.01, 0.68, 0.37], [0.03, 0.62, 0.35]]], { folds: 3, amp: 0.03, top: 0.9, thick: 0.026, seed: 11, fall: 0.1 });
        // slack end over the seat at his left
        drape(s, [[[0.26, 0.63, -0.22], [0.36, 0.6, -0.08], [0.38, 0.55, 0.1]], [[0.33, 0.56, -0.27], [0.43, 0.5, -0.1], [0.43, 0.46, 0.08]], [[0.34, 0.44, -0.28], [0.45, 0.36, -0.12], [0.41, 0.4, 0.06]]], { folds: 4, amp: 0.028, top: 0.7, thick: 0.028, seed: 3, clear: false });
      });
      // half-open book held by its back in the hanging hand
      c.p(() => {
        const g = add(j.handL, [-0.035, -0.115, 0.035]), up: V3 = norm([0.12, 1, -0.25]);
        for (const e of SIDES) { const o: V3 = norm([-0.75 + 0.3 * e, 0, 0.8 + 0.2 * e]); s.sheet([0, 0.5, 1].map((u) => [0, 0.5, 1].map((v): V3 => add(add(g, mul(o, 0.14 * (v - 0.4))), add(mul(up, 0.09 - 0.19 * u), [e * (0.012 + 0.014 * v), 0, e * 0.01])))), 0.013, { k: 0.002 }); }
      });
      // wavy hair brushed back from a high forehead: a close cap, thick S-shaped locks from the brow over the crown, curls standing out over the ears
      const G = 1.12, big = { ...c, H: ((x: number, y: number, z: number) => c.H(x * G, y * G, z * G)) } as typeof c;
      s.detail(() => {
        mass({ ...c, H: ((x: number, y: number, z: number) => c.H(x / G, y / G, z / G)) } as typeof c, { brow: 0.68, temple: 0.66, thick: (t) => 0.012 + 0.012 * Math.min(1, Math.max(0, (t - 45) / 30)), strands: 9, fine: 0.001, locks: 4, deep: 0.003, sweep: 0.2, wave: 0.8, nape: -0.95, burns: -0.4 });
        // [side u, from, to in degrees over the crown, swing, lift, half width]
        const lock = (P: V3[], r: number, tip: number) => tress(big, P, r, 3, false, tip);
        for (const [u, t0, t1, w, up, r] of [[-0.84, 44, 104, 0.16, 0.026, 0.0165], [-0.6, 45, 112, -0.2, 0.034, 0.018], [-0.32, 47, 108, 0.22, 0.042, 0.019], [-0.02, 46, 112, -0.22, 0.044, 0.019], [0.28, 47, 108, 0.22, 0.038, 0.018], [0.56, 44, 112, -0.2, 0.034, 0.018], [0.82, 43, 104, 0.16, 0.026, 0.0165], [-0.74, 88, 150, -0.18, 0.03, 0.018], [-0.46, 92, 156, 0.2, 0.034, 0.019], [-0.16, 90, 158, -0.2, 0.036, 0.019], [0.14, 92, 156, 0.2, 0.034, 0.019], [0.44, 90, 158, -0.2, 0.034, 0.019], [0.72, 88, 150, 0.18, 0.03, 0.018], [-0.5, 136, 188, 0.18, 0.026, 0.018], [-0.18, 138, 194, -0.18, 0.028, 0.018], [0.16, 136, 194, 0.18, 0.028, 0.018], [0.48, 138, 188, -0.18, 0.026, 0.018]] as const) {
          const P: V3[] = []; for (let i = 0; i <= 7; i++) { const k = i / 7, v = Math.max(-0.97, Math.min(0.97, u + w * Math.sin(k * 7.6) * (0.35 + 0.65 * k))); P.push(comb(v, t0 + (t1 - t0) * k, 0.007 + 0.85 * up * Math.sin(Math.min(1, k * 1.1 + 0.06) * Math.PI * 0.85))); }
          lock(P, r, 0.4);
        }
        // sides: bearing from the face, height, both in degrees on the skull; the ends turn up and stand out
        const at = (e: number, az: number, el: number, off: number): V3 => { const q = Math.cos(el * D2R); return [e * Math.sin(az * D2R) * q * (0.074 + off), 0.035 + Math.sin(el * D2R) * (0.088 + off), -0.018 + Math.cos(az * D2R) * q * (0.094 + off)]; };
        for (const e of SIDES) for (const [a0, a1, h0, h1, r] of [[46, 92, 48, 30, 0.016], [52, 104, 34, 12, 0.0165], [60, 112, 20, -6, 0.016], [74, 118, 6, -22, 0.014], [92, 138, 38, 14, 0.0175], [100, 150, 16, -8, 0.0175], [108, 152, -4, -28, 0.016], [116, 156, -20, -42, 0.013], [138, 182, 22, 4, 0.0175], [146, 188, 0, -16, 0.017], [150, 186, -20, -38, 0.015]]) {
          const P: V3[] = []; for (let i = 0; i <= 7; i++) { const k = i / 7, z = (a0 + h0 + (e > 0 ? 40 : 0)) % 7 - 3; P.push(at(e, a0 + (a1 - a0) * k, h0 + (h1 - h0) * k + (14 + z) * Math.sin(k * 7.6 + z * 0.2) * (0.35 + 0.65 * k), 0.007 + 0.027 * Math.sin(Math.min(1, k * 1.05 + 0.06) * Math.PI * 0.8))); }
          lock(P, r, 0.35);
        }
        // side whisker
        tress(big, [[0.071, 0.03, 0.01], [0.074, 0.005, 0.014], [0.07, -0.022, 0.016]], 0.009, 3, true, 0.4);
      }, 0.0046 * s.scale, 0.8);
    });
  });
  s.tone = G;
}

function monument(s: Sculpt) {
  s.nearTris = 70000; s.tone = G;
  // two steps that fill the bay
  for (const [y0, y1, z] of [[0, 0.15, 4.95], [0.15, 0.29, 4.6]]) { const t = [90, 75, 60, 45, 30, 15, 0], w = [...t.map((a) => on(-1, a)), ...t.reverse().map((a) => on(1, a))]; strip(s, w, w.map(([x]): V2 => [x, z]), y0, y1, G); }
  for (const q of SIDES) wing(s, q);
  temple(s);
}

export const AT = { x: -696.4, z: -129.8, facing: 10 };
// ------------------------------------------------------------------ Weyr's reliefs
type Fig = Pose & { c?: (q: Posed) => void };
/** scene on panel i of wing q: x -0.87 .. 0.87, y 0 .. 1.71; `low` lies flat behind, `high` stands out */
function scene(s: Sculpt, q: 1 | -1, i: number, low: (t: Sculpt) => void, high: (t: Sculpt) => void) {
  const [a, b] = PANELS[i], t = (a + b) / 2, [x, z] = on(q, t, R - 0.012);
relief(s, [-0.87, 0.87, 0, 1.71], [{ fn: (u) => { u.tone = M; low(u); }, deep: 0.05, soft: 0.07 }, { fn: (u) => { u.tone = M; high(u); }, deep: 0.17, soft: 0.28, z0: -0.02 }], { p: [x, 1.75, z], ry: -q * t, R, cell: 0.0095, m: M });
}
const fig = (t: Sculpt, o: Fig) => pose(t, { tone: M, cell: 0.03, hair: 'short', face: true, ...o }, o.c);
const cl = (t: Sculpt, rows: V3[][], o: Parameters<typeof veil>[2] = {}, cell = 0.015) => veil(t, rows, { thick: 0.024, folds: 5, hem: 0.012, ...o, amp: (o.amp ?? 0.022) * 1.35 }, cell);
/** wall lines, steps and mouldings of the background */
const lines = (t: Sculpt, L: V2[][], r = 0.012) => t.piece(() => { for (const l of L) t.tube(l.map(([x, y]): V3 => [x, y, 0]), r, { k: 0.003 }); }, 0.014);
const slab = (t: Sculpt, x: number, y: number, w: number, h: number, d: number, z = 0, rz = 0) => t.slab([x, y, z], [w, h, d], 0.006, { k: 0.003, rz });
const bow = (x: number, y: number, r: number, a0 = 0, a1 = 180, n = 12): V2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / n) * D2R; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const bush = (s: Sculpt, q: 1 | -1, i: number, P: [number, number, number][]) => { const [a, b] = PANELS[i], t = (a + b) / 2, [x, z] = on(q, t, R - 0.03); s.at({ pos: [x, 1.75, z], ry: -q * t }, () => P.forEach(([u, v, an], k) => { const d: V3 = norm([Math.cos(an * D2R), Math.sin(an * D2R), 0.25]), zz = R - Math.sqrt(R * R - u * u); cable(s, [[u, v, zz], add([u, v, zz], mul(d, 0.17))], 0.006, { m: M, n: 4 }); for (let j = 0; j < 6; j++) { const e = j % 2 ? 1 : -1, w = 0.2 + j * 0.14; leaf(s, add([u, v, zz], mul(d, 0.17 * w)), norm(add(d, [-d[1] * e * (0.9 + 0.1 * (k % 3)), d[0] * e, 0.15])), [0, 0, 1], 0.075, 0.017, { m: M }); } })); };

/** Die Ahnfrau: the ancestress rises behind the bier, Jaromir on his knees before her */
function ahnfrau(s: Sculpt) {
  scene(s, -1, 2, (t) => {
    lines(t, [[[-0.86, 1.52], ...bow(-0.66, 1.3, 0.24, 130, 0), [-0.42, 0.7]], bow(-0.66, 1.3, 0.18, 130, 0), [[-0.6, 0.95], ...bow(-0.52, 1.18, 0.09, 180, 0), [-0.43, 0.95]], bow(-0.06, 1.3, 0.17, 180, 0), bow(-0.06, 1.3, 0.13, 180, 0), [[0.12, 1.1], [0.42, 1.06], [0.42, 0.6]], [[0.12, 1.16], [0.42, 1.14]], bow(0.7, 1.14, 0.14, 90, 0), [[0.7, 1.52], [0.6, 1.4], [0.58, 1.16]], [[0.84, 1.14], [0.84, 0.5]]]);
    t.piece(() => { t.tube([[-0.36, 0.62, 0], [-0.36, 1.18, 0]], [0.085, 0.075], { k: 0.003 }); t.ell([-0.36, 1.24, 0], [0.11, 0.06, 0.1], { k: 0.01 }); slab(t, -0.36, 1.31, 0.27, 0.06, 0.2); lines(t, bow(-0.36, 1.31, 0.0, 0, 90) && [[[-0.46, 1.34], [-0.42, 1.55], [-0.3, 1.7]]]); t.tube([[-0.78, 0.55, 0], [-0.78, 0.86, 0]], 0.055, { k: 0.003 }); slab(t, -0.78, 0.89, 0.16, 0.05, 0.2); slab(t, -0.78, 0.52, 0.16, 0.05, 0.2); slab(t, -0.77, 1.1, 0.14, 0.3, 0.06); t.tube([[-0.32, 1.7, 0], [-0.32, 1.6, 0]], 0.012, {}); t.tube([[-0.32, 1.6, 0], [-0.32, 1.54, 0], [-0.32, 1.48, 0]], [0.03, 0.085, 0.03], { k: 0.01 }); }, 0.015);
    // steps
    t.piece(() => { for (let i = 0; i < 3; i++) slab(t, 0.1 - i * 0.05, 0.36 - i * 0.075, 1.5 - i * 0.05, 0.07, 0.1 + i * 0.09); }, 0.018);
    for (const [x, y, k, yaw] of [[0.55, 0.78, 0.36, 40], [0.74, 0.76, 0.36, -20]]) fig(t, { p: [x, y, 0.02], k, look: [-1, -0.1, 0.8], girth: 1.1, dress: 'tunic', beard: yaw > 0 ? 'full' : undefined, handR: [x - 0.03, y + 0.14, 0.1], handL: [x + 0.02, y + 0.13, 0.1], footL: [x + 0.05, y - 0.33, 0], footR: [x - 0.05, y - 0.33, 0] });
  }, (t) => {
    // bier with the cloth and the dagger
    t.piece(() => { slab(t, -0.36, 0.41, 0.46, 0.3, 0.32); slab(t, -0.36, 0.58, 0.54, 0.05, 0.42); slab(t, -0.36, 0.26, 0.52, 0.05, 0.4); t.ell([-0.4, 0.67, 0.06], [0.17, 0.06, 0.12], { k: 0.02 }); t.ell([-0.44, 0.73, 0.08], [0.07, 0.05, 0.06], { k: 0.01 }); }, 0.016);
    cl(t, [[[-0.42, 0.7, 0.2], [-0.22, 0.73, 0.2]], [[-0.38, 0.6, 0.27], [-0.16, 0.6, 0.27]], [[-0.34, 0.46, 0.27], [-0.17, 0.44, 0.27]], [[-0.27, 0.36, 0.27], [-0.18, 0.33, 0.27]]], { folds: 4 });
    // ancestress
    fig(t, { p: [-0.05, 0.92, 0.02], up: [-0.1, 1, 0], k: 0.66, female: true, dress: 'gown', hair: 'long', look: [-0.15, 0.05, 1], shout: true, handR: [-0.24, 0.92, 0.16], elbowR: [-1, 0, 0], handL: [0.25, 1.5, 0.08], elbowL: [0.8, -0.6, 0], palmL: { palm: [0, 0, 1], dir: [0.7, 0.7, 0], curl: 0.3 }, footL: [0.08, 0.32, 0.05], footR: [-0.05, 0.3, 0.12], kneeR: [-0.1, 0, 1], c: (q) => { const H = headOf(q.j); q.j && t.sheet([[H(-0.09, 0.08, 0.02), H(0, 0.14, 0.02), H(0.09, 0.08, 0.02)], [H(-0.13, -0.03, 0), H(0, 0.1, -0.1), H(0.13, -0.03, 0)], [H(-0.2, -0.25, 0.02), H(0, -0.2, -0.14), H(0.2, -0.25, 0.02)]], 0.03, { k: 0.01 }); } });
    cl(t, [[[0.02, 1.26, 0.02], [0.12, 1.34, 0.04], [0.24, 1.46, 0.04]], [[0.04, 1.08, 0], [0.16, 1.12, 0.02], [0.27, 1.3, 0.02]], [[0.05, 0.9, -0.02], [0.14, 0.92, 0], [0.22, 1.05, 0]]], { folds: 4 });
    cl(t, [[[-0.14, 1.26, 0.04], [-0.24, 1.12, 0.08]], [[-0.2, 1.1, 0.02], [-0.38, 1.02, 0.02]], [[-0.24, 0.94, 0], [-0.42, 1.06, -0.02]]], { folds: 3 });
    cl(t, [[[-0.17, 0.9, 0.14], [-0.03, 0.9, 0.2], [0.1, 0.88, 0.1]], [[-0.15, 0.64, 0.17], [-0.01, 0.62, 0.23], [0.13, 0.6, 0.12]], [[-0.16, 0.3, 0.2], [0.02, 0.28, 0.26], [0.17, 0.3, 0.14]]], { folds: 7, amp: 0.026 });
    // Jaromir
    fig(t, { p: [0.25, 0.51, 0.18], up: [0.04, 1, 0], front: [-0.35, 0, 1], k: 0.62, dress: 'tunic', hair: 'curly', look: [0.35, -0.35, 0.8], girth: 1.08, handL: [0.35, 0.92, 0.3], elbowL: [1, 0.05, 0.1], handR: [0.15, 0.88, 0.34], elbowR: [-1, -0.2, 0.2], footR: [0.1, 0.13, 0.02], kneeR: [-0.1, -1, 0.6], footL: [0.56, 0.19, 0.24], kneeL: [0.0, 0.3, 1] });
    cl(t, [[[0.36, 0.83, 0.05], [0.46, 0.76, 0.06]], [[0.4, 0.62, 0.02], [0.53, 0.62, 0.02]], [[0.42, 0.44, 0], [0.54, 0.5, 0]]], { folds: 3 });
    cl(t, [[[0.12, 0.5, 0.0], [0.38, 0.5, 0.0]], [[0.2, 0.3, 0], [0.5, 0.34, 0]], [[0.28, 0.17, 0], [0.62, 0.23, 0]]], { folds: 4 });
    // lion of the base, urn, skull and palms in front
    t.piece(() => { slab(t, -0.77, 0.2, 0.22, 0.2, 0.3); t.ell([-0.76, 0.4, 0.05], [0.1, 0.09, 0.11], { k: 0.02, rz: -14 }); t.ell([-0.67, 0.49, 0.1], [0.075, 0.07, 0.1], { k: 0.02 }); t.ell([-0.615, 0.47, 0.13], [0.045, 0.04, 0.06], { k: 0.012 }); for (const x of [-0.7, -0.63]) t.limb([x, 0.4, 0.1], [x + 0.02, 0.32, 0.17], 0.03, 0.03, { k: 0.01 }); }, 0.016);
    t.piece(() => { t.tube([[-0.38, 0.05, 0.2], [-0.38, 0.11, 0.2], [-0.38, 0.19, 0.2], [-0.38, 0.23, 0.2]], [0.05, 0.085, 0.08, 0.05], { k: 0.008 }); t.ring([-0.38, 0.245, 0.2], 0.075, 0.012, [0, 1, 0.2], { k: 0.004 }); t.ball([-0.3, 0.1, 0.28], 0.05, { k: 0.004 }); t.slab([-0.29, 0.055, 0.3], [0.05, 0.04, 0.05], 0.01, { k: 0.01 }); for (const e of SIDES) t.ball([-0.3 + e * 0.02, 0.1, 0.33], 0.014, { k: 0.002, cut: true }); for (let i = 0; i < 4; i++) t.ball([-0.46 + i * 0.035, 0.07 + 0.02 * (i % 2), 0.28], 0.026, { k: 0.003 }); }, 0.012);
  });
  bush(s, -1, 2, [[-0.5, 0.06, 185], [-0.56, 0.04, 178], [-0.46, 0.1, 160], [-0.66, 0.05, 200], [-0.2, 0.05, 5]]);
}
/** Der Traum ein Leben: Rustan asleep on the bed, the god of dreams above him shows the battle in the clouds */
function traum(s: Sculpt) {
  scene(s, -1, 1, (t) => {
    // round-headed frame
    t.piece(() => { for (const e of SIDES) for (let i = 0; i < 5; i++) { const a = (90 - i * 18 - 9) * D2R; slab(t, e * (0.22 + Math.cos(a) * 0.62 + 0.09), 1.1 + Math.sin(a) * 0.55 + 0.1, 0.3, 0.14, 0.26, 0, -e * (i * 18 + 9)); } }, 0.02);
    lines(t, [[[-0.26, 1.5], [0.42, 1.66]], [[-0.3, 1.45], [-0.05, 1.5], [0.42, 1.61]], [[-0.06, 1.5], [-0.06, 1.15]], [[-0.3, 1.48], [-0.3, 1.2]], [[-0.55, 1.5], [-0.55, 1.2]], [[0.04, 1.2], [0.14, 1.58]], [[0.08, 1.18], [0.18, 1.56]], ...[0, 1, 2, 3].map((i): V2[] => [[-0.24 + i * 0.035, 1.42], [-0.24 + i * 0.035, 1.25]]), ...[0, 1, 2].map((i): V2[] => [[-0.26, 1.27 + i * 0.055], [-0.11, 1.29 + i * 0.055]])], 0.01);
    t.piece(() => { for (const [x, y, r] of [[0.1, 0.92, 0.09], [0.26, 0.9, 0.12], [0.42, 0.96, 0.1], [0.56, 1.05, 0.09], [0.62, 1.2, 0.06], [0.0, 1.0, 0.06], [0.34, 1.02, 0.08]]) t.ell([x, y, 0], [r * 1.3, r, 0.1], { k: 0.05 }); }, 0.02);
    fig(t, { p: [0.26, 1.27, 0.06], k: 0.36, look: [-0.2, -0.05, 1], dress: 'tunic', hair: 'curly', handL: [0.36, 1.31, 0.05], elbowL: [1, 0, 0], handR: [0.17, 1.3, 0.12], elbowR: [-1, 0, 0], footL: [0.3, 0.95, 0], footR: [0.2, 0.95, 0.05] });
    fig(t, { p: [0.08, 1.12, 0.1], up: [0.35, 1, 0], k: 0.32, female: true, dress: 'tunic', hair: 'bun', look: [0.8, 0.5, 0.4], handL: [0.24, 1.25, 0.14], handR: [0.22, 1.18, 0.14], footL: [0.02, 0.9, 0.05], footR: [-0.08, 0.86, 0.05], kneeL: [0.8, 0, 0.6], kneeR: [0.5, 0, 0.6] });
  }, (t) => {
    // bedstead with its rail
    t.piece(() => { slab(t, 0.02, 0.38, 1.05, 0.2, 0.34); slab(t, 0.02, 0.5, 1.1, 0.04, 0.4); slab(t, 0.02, 0.27, 1.1, 0.04, 0.4); slab(t, 0.41, 0.34, 0.1, 0.52, 0.34); t.ball([0.41, 0.66, 0.1], 0.05, { k: 0.006 }); slab(t, -0.42, 0.68, 0.32, 0.03, 0.12, 0.05, -34); for (let i = 0; i < 4; i++) slab(t, -0.5 + i * 0.08, 0.6 - i * 0.02, 0.02, 0.2 - i * 0.03, 0.08); }, 0.016);
    // sleeper
    fig(t, { p: [0.02, 0.63, 0.12], up: [-1, 0.42, 0], front: [0.25, 0.85, 0.5], k: 0.62, dress: 'breeches', hair: 'curly', look: [0.15, 0.95, 0.35], girth: 1.02, handR: [-0.24, 0.98, 0.06], elbowR: [-0.4, 1, 0.2], handL: [-0.38, 0.7, 0.28], elbowL: [-0.2, -0.6, 1], footL: [0.27, 0.12, 0.3], kneeL: [0.6, 0.8, 0.4], footR: [0.34, 0.54, 0.04], kneeR: [0.3, 1, 0] });
    cl(t, [[[-0.1, 0.62, 0.26], [0.1, 0.6, 0.27], [0.28, 0.54, 0.24]], [[-0.1, 0.42, 0.28], [0.1, 0.4, 0.28], [0.27, 0.42, 0.25]], [[-0.1, 0.24, 0.28], [0.06, 0.2, 0.28], [0.2, 0.32, 0.25]]], { folds: 5 });
    // god of dreams with torch
    fig(t, { p: [-0.55, 0.78, 0.05], up: [0.15, 1, 0.05], front: [0.3, 0, 1], k: 0.58, hair: 'curly', look: [0.35, -0.05, 1], muscle: 0.6, handL: [-0.16, 1.14, 0.1], elbowL: [0, -0.6, 0.4], palmL: { palm: [0, -1, 0.3], dir: [1, 0.15, 0], curl: 0.2 }, handR: [-0.73, 0.72, 0.14], elbowR: [-1, 0, 0.1], footL: [-0.5, 0.42, 0.1], footR: [-0.66, 0.42, 0.12], kneeL: [0.5, 0.2, 1], kneeR: [-0.4, 0, 1], c: (q) => { for (const e of SIDES) { const H = headOf(q.j); t.sheet([[H(e * 0.05, 0.12, 0), H(e * 0.12, 0.15, -0.02), H(e * 0.21, 0.17, -0.03)], [H(e * 0.06, 0.07, 0), H(e * 0.12, 0.08, -0.02), H(e * 0.2, 0.12, -0.03)]], 0.03, { k: 0.01 }); } } });
    cl(t, [[[-0.7, 0.84, 0.16], [-0.55, 0.82, 0.2], [-0.4, 0.8, 0.14]], [[-0.72, 0.66, 0.2], [-0.55, 0.64, 0.24], [-0.38, 0.62, 0.18]], [[-0.7, 0.5, 0.16], [-0.56, 0.44, 0.2], [-0.4, 0.42, 0.18]]], { folds: 5 });
    cl(t, [[[-0.38, 1.1, 0.02], [-0.28, 1.12, 0.03], [-0.16, 1.15, 0.03]], [[-0.32, 0.98, 0], [-0.22, 0.98, 0], [-0.1, 1.04, 0]]], { folds: 3 });
    t.piece(() => { t.tube([[-0.78, 0.5, 0.05], [-0.73, 0.78, 0.12], [-0.7, 1.0, 0.1], [-0.68, 1.16, 0.08]], [0.014, 0.018, 0.024, 0.03], { k: 0.004 }); t.ball([-0.68, 1.21, 0.08], 0.04, { k: 0.01 }); t.ball([-0.74, 1.25, 0.06], 0.03, { k: 0.01 }); t.ball([-0.62, 1.27, 0.06], 0.03, { k: 0.01 }); }, 0.012);
    // jar on its foot
    t.piece(() => { t.tube([[-0.71, 0.1, 0.16], [-0.71, 0.2, 0.16], [-0.71, 0.4, 0.16], [-0.71, 0.55, 0.16]], [0.07, 0.115, 0.14, 0.09], { k: 0.01 }); t.ring([-0.71, 0.6, 0.16], 0.09, 0.018, [0, 1, 0], { k: 0.006 }); slab(t, -0.7, 0.09, 0.22, 0.06, 0.2, 0.1); }, 0.015);
    cl(t, [[[-0.62, 0.25, 0.2], [-0.5, 0.26, 0.2]], [[-0.6, 0.15, 0.24], [-0.44, 0.17, 0.24]], [[-0.58, 0.07, 0.2], [-0.4, 0.08, 0.2]]], { folds: 3 });
    // hooded old man with the oar
    fig(t, { p: [0.58, 0.6, 0.12], front: [-0.5, 0, 1], k: 0.55, look: [-0.5, -0.25, 0.8], hair: 'long', age: 0.8, muscle: 0.3, handL: [0.68, 0.72, 0.26], elbowL: [1, 0, 0], handR: [0.55, 0.75, 0.32], elbowR: [-1, -0.2, 0.2], footL: [0.66, 0.13, 0.08], footR: [0.53, 0.12, 0.2], c: (q) => { const H = headOf(q.j); t.sheet([[H(-0.09, 0.06, 0.05), H(0, 0.135, 0.05), H(0.09, 0.06, 0.05)], [H(-0.12, -0.06, 0), H(0, 0.1, -0.1), H(0.12, -0.06, 0)], [H(-0.17, -0.22, 0), H(0, -0.16, -0.14), H(0.17, -0.22, 0)]], 0.03, { k: 0.01 }); } });
    cl(t, [[[0.44, 0.72, 0.2], [0.58, 0.74, 0.27], [0.72, 0.72, 0.18]], [[0.44, 0.48, 0.2], [0.58, 0.46, 0.27], [0.72, 0.46, 0.18]], [[0.46, 0.16, 0.22], [0.58, 0.18, 0.28], [0.72, 0.18, 0.18]]], { folds: 7, amp: 0.025 });
    cl(t, [[[0.7, 1.0, 0.05], [0.76, 0.9, 0.05]], [[0.73, 0.75, 0.04], [0.8, 0.7, 0.03]], [[0.74, 0.5, 0.03], [0.8, 0.52, 0.02]]], { folds: 3 });
    t.piece(() => { t.limb([0.68, 0.74, 0.26], [0.74, 0.28, 0.24], 0.012, 0.012, { k: 0.003 }); slab(t, 0.75, 0.23, 0.045, 0.14, 0.03, 0.23, 6); }, 0.012);
  });
}
/** Ottokar kneels to Rudolf, the falling curtain of the tent uncovers him */
function ottokar(s: Sculpt) {
  scene(s, -1, 0, (t) => {
    lines(t, [[[-0.86, 1.62], [-0.55, 1.35], [-0.5, 1.05]], [[-0.8, 1.05], [-0.8, 0.45]], [[0.62, 1.25], [0.86, 1.25]], [[0.62, 1.18], [0.86, 1.18]], [[-0.86, 0.38], [0.86, 0.38]], [[-0.86, 0.3], [0.86, 0.3]]]);
    for (const [x, y, k] of [[-0.72, 0.74, 0.4], [-0.52, 0.72, 0.38], [-0.34, 0.76, 0.38]]) fig(t, { p: [x, y, 0], k, dress: 'tunic', hat: 'helmet', look: [1, 0, 0.5], handL: [x + 0.12, y + 0.12, 0.1], handR: [x - 0.08, y + 0.16, 0.1], footL: [x + 0.05, y - 0.35, 0], footR: [x - 0.05, y - 0.35, 0] });
    t.piece(() => { for (const x of [-0.8, -0.62, -0.43]) t.limb([x, 0.5, 0.03], [x + 0.03, 1.42, 0.03], 0.011, 0.011, {}); }, 0.013);
  }, (t) => {
    // curtain drawn up on both sides
    cl(t, [[[-0.24, 1.68, 0.1], [0.1, 1.7, 0.14], [0.8, 1.68, 0.1]], [[-0.24, 1.52, 0.12], [0.16, 1.5, 0.2], [0.8, 1.58, 0.12]], [[-0.22, 1.4, 0.1], [0.2, 1.34, 0.18], [0.78, 1.52, 0.1]]], { folds: 7, amp: 0.035 });
    cl(t, [[[-0.24, 1.62, 0.06], [-0.05, 1.6, 0.08]], [[-0.22, 1.2, 0.05], [-0.08, 1.18, 0.07]], [[-0.24, 0.7, 0.05], [-0.02, 0.75, 0.06]]], { folds: 4, amp: 0.03 });
    // throne
    t.piece(() => { slab(t, 0.74, 0.6, 0.2, 0.52, 0.24); slab(t, 0.74, 1.0, 0.18, 0.4, 0.08); t.ball([0.66, 1.23, 0.04], 0.03, {}); t.ball([0.82, 1.23, 0.04], 0.03, {}); slab(t, 0.3, 0.25, 1.1, 0.07, 0.3); slab(t, 0.25, 0.17, 1.3, 0.07, 0.4); }, 0.018);
    // Rudolf
    fig(t, { p: [0.36, 0.77, 0.12], front: [-0.6, 0, 1], k: 0.61, dress: 'robe', hair: 'bob', beard: undefined, hat: 'crown', look: [-0.7, -0.25, 0.7], traits: { nose: 1.3, hook: 0.6 }, handR: [0.16, 0.92, 0.28], elbowR: [-0.7, -0.3, 0], handL: [0.42, 0.86, 0.3], elbowL: [1, 0, 0], footL: [0.43, 0.3, 0.12], footR: [0.28, 0.3, 0.18] });
    cl(t, [[[0.46, 1.18, 0.05], [0.54, 1.12, 0.05]], [[0.5, 0.8, 0.04], [0.64, 0.76, 0.03]], [[0.5, 0.36, 0.04], [0.72, 0.36, 0.03]]], { folds: 5, amp: 0.03 });
    t.piece(() => { t.limb([0.14, 0.94, 0.3], [0.1, 1.34, 0.28], 0.012, 0.006, { k: 0.002 }); t.limb([0.1, 0.99, 0.3], [0.18, 1.0, 0.3], 0.012, 0.012, { k: 0.003 }); }, 0.011);
    // Ottokar on his knees
    fig(t, { p: [-0.12, 0.51, 0.18], up: [0.12, 1, 0], front: [0.8, 0, 0.7], k: 0.62, dress: 'tunic', hair: 'wavy', beard: 'full', look: [0.8, -0.15, 0.7], handR: [0.06, 0.74, 0.32], elbowR: [-0.5, -0.8, 0.4], handL: [0.1, 0.78, 0.2], elbowL: [0.3, -0.8, 0], footL: [0.12, 0.24, 0.08], kneeL: [1, 0.6, 0.3], footR: [-0.4, 0.21, 0.2], kneeR: [0.7, -1, 0.3] });
    cl(t, [[[-0.2, 0.88, 0.08], [-0.05, 0.86, 0.2]], [[-0.32, 0.62, 0.1], [-0.1, 0.55, 0.3]], [[-0.46, 0.36, 0.1], [-0.16, 0.3, 0.32]], [[-0.68, 0.18, 0.1], [-0.3, 0.16, 0.32]]], { folds: 6, amp: 0.03 });
    t.piece(() => { t.ring([-0.5, 0.14, 0.3], 0.06, 0.016, [0.2, 1, 0.5], { k: 0.004 }); for (let i = 0; i < 6; i++) t.ball([-0.5 + Math.cos(i) * 0.06, 0.17, 0.3 + Math.sin(i) * 0.05], 0.014, { k: 0.003 }); }, 0.011);
  });
}
/** Sappho finds Phaon with Melitta */
function sappho(s: Sculpt) {
  scene(s, 1, 0, (t) => {
    lines(t, [[[-0.62, 1.4], [-0.62, 0.3]], [[-0.5, 1.4], [-0.5, 0.3]], [[-0.66, 1.42], [-0.46, 1.42]], [[0.42, 1.55], [0.42, 0.4]], [[0.56, 1.55], [0.56, 0.4]], [[0.38, 1.57], [0.86, 1.57]], [[-0.86, 0.3], [0.86, 0.3]], [[0.3, 0.74], [0.86, 0.74]]]);
    fig(t, { p: [-0.42, 0.76, 0], k: 0.42, female: true, dress: 'gown', hair: 'bun', look: [1, 0, 0.5], handL: [-0.28, 0.88, 0.1], footL: [-0.37, 0.4, 0], footR: [-0.47, 0.4, 0] });
    fig(t, { p: [0.72, 0.72, 0], k: 0.4, dress: 'tunic', look: [-1, 0, 0.5], handR: [0.58, 0.84, 0.1], footL: [0.77, 0.37, 0], footR: [0.67, 0.37, 0] });
  }, (t) => {
    // Phaon holds Melitta
    fig(t, { p: [0.0, 0.76, 0.08], front: [0.5, 0, 1], k: 0.6, dress: 'tunic', hair: 'curly', look: [0.9, -0.2, 0.5], handL: [0.2, 0.95, 0.26], elbowL: [0.4, -0.4, 0.4], handR: [-0.14, 0.82, 0.2], elbowR: [-1, 0, 0], footL: [0.1, 0.27, 0.06], footR: [-0.18, 0.27, 0.08], kneeR: [-0.2, 0, 1] });
    cl(t, [[[-0.1, 1.12, 0.03], [-0.18, 1.02, 0.03]], [[-0.16, 0.85, 0.02], [-0.32, 0.8, 0.02]], [[-0.18, 0.5, 0.01], [-0.36, 0.56, 0]]], { folds: 4 });
    fig(t, { p: [0.18, 0.72, 0.2], up: [-0.12, 1, 0], front: [-0.6, 0, 1], k: 0.55, female: true, dress: 'gown', hair: 'bun', look: [-0.6, 0.1, 0.8], handR: [0.0, 1.05, 0.28], elbowR: [-0.4, -0.6, 0.6], handL: [0.3, 0.72, 0.28], elbowL: [1, 0, 0], footL: [0.3, 0.28, 0.1], footR: [0.18, 0.26, 0.22] });
    cl(t, [[[0.08, 0.76, 0.34], [0.22, 0.74, 0.36], [0.32, 0.72, 0.24]], [[0.1, 0.5, 0.34], [0.26, 0.48, 0.38], [0.38, 0.5, 0.24]], [[0.1, 0.26, 0.32], [0.3, 0.24, 0.36], [0.48, 0.28, 0.22]]], { folds: 7, amp: 0.028 });
    // Sappho steps in with raised hand
    fig(t, { p: [0.5, 0.72, 0.1], up: [0.08, 1, 0], front: [-0.8, 0, 0.8], k: 0.58, female: true, dress: 'gown', hair: 'bun', hat: 'laurel', look: [-1, 0, 0.6], handR: [0.34, 1.12, 0.2], elbowR: [-0.4, -1, 0], palmR: { palm: [-1, 0, 0.3], dir: [0, 1, 0], curl: 0.2 }, handL: [0.66, 0.78, 0.16], elbowL: [1, 0, 0], footL: [0.58, 0.26, 0.06], footR: [0.42, 0.24, 0.16] });
    cl(t, [[[0.42, 0.78, 0.24], [0.62, 0.78, 0.16]], [[0.4, 0.5, 0.26], [0.68, 0.52, 0.16]], [[0.4, 0.24, 0.24], [0.74, 0.26, 0.14]]], { folds: 6, amp: 0.026 });
    // girl crouching in front, lyre and altar at the left
    fig(t, { p: [0.62, 0.24, 0.32], up: [-0.3, 1, 0.1], front: [-0.6, 0, 1], k: 0.42, female: true, dress: 'tunic', hair: 'long', look: [-0.8, 0.3, 0.6], handR: [0.4, 0.34, 0.42], handL: [0.72, 0.1, 0.42], footL: [0.76, 0.05, 0.4], footR: [0.42, 0.05, 0.42], kneeL: [0.5, 0.6, 1], kneeR: [-0.8, 0.8, 0.6] });
    t.piece(() => { slab(t, -0.6, 0.32, 0.24, 0.4, 0.22); slab(t, -0.6, 0.54, 0.3, 0.05, 0.28); slab(t, -0.6, 0.13, 0.3, 0.06, 0.28); for (const e of SIDES) t.tube([[-0.6 + e * 0.03, 0.58, 0.16], [-0.6 + e * 0.1, 0.66, 0.16], [-0.6 + e * 0.07, 0.8, 0.16], [-0.6 + e * 0.12, 0.88, 0.16]], 0.015, { k: 0.004 }); t.limb([-0.7, 0.83, 0.17], [-0.5, 0.83, 0.17], 0.01, 0.01, {}); for (let i = -1; i < 2; i++) t.limb([-0.6 + i * 0.025, 0.6, 0.17], [-0.6 + i * 0.025, 0.83, 0.17], 0.005, 0.005, {}); }, 0.012);
  });
  bush(s, 1, 0, [[-0.4, 0.06, 80], [-0.42, 0.1, 120], [-0.36, 0.08, 50], [-0.42, 0.24, 95], [-0.4, 0.26, 60], [-0.42, 0.4, 90]]);
}
/** Medea stands apart, Jason and Kreusa with the children turn from her */
function medea(s: Sculpt) {
  scene(s, 1, 1, (t) => {
    lines(t, [[[-0.1, 1.5], [-0.1, 0.36]], [[0.0, 1.5], [0.0, 0.36]], [[0.62, 1.5], [0.62, 0.36]], [[0.72, 1.5], [0.72, 0.36]], [[-0.16, 1.53], [0.86, 1.53]], [[-0.16, 1.6], [0.86, 1.6]], [[-0.86, 0.34], [0.86, 0.34]], [[-0.86, 0.26], [0.86, 0.26]]]);
    fig(t, { p: [0.75, 0.72, 0], k: 0.42, female: true, dress: 'gown', hair: 'bun', look: [-1, 0, 0.5], handR: [0.62, 0.86, 0.1], footL: [0.8, 0.36, 0], footR: [0.7, 0.36, 0] });
  }, (t) => {
    fig(t, { p: [-0.4, 0.73, 0.12], front: [-0.2, 0, 1], k: 0.62, female: true, dress: 'gown', hair: 'long', look: [-0.5, -0.05, 1], handR: [-0.55, 1.2, 0.16], elbowR: [-1, 0.5, 0.1], handL: [-0.24, 1.18, 0.16], elbowL: [1, 0.4, 0.1], footL: [-0.3, 0.24, 0.06], footR: [-0.46, 0.22, 0.18] });
    cl(t, [[[-0.68, 1.26, 0.04], [-0.42, 1.34, 0.0], [-0.12, 1.24, 0.04]], [[-0.74, 0.96, 0.03], [-0.42, 1.0, -0.02], [-0.08, 0.96, 0.03]], [[-0.68, 0.6, 0.02], [-0.42, 0.6, -0.02], [-0.12, 0.62, 0.02]]], { folds: 6, amp: 0.034 });
    cl(t, [[[-0.52, 0.8, 0.24], [-0.4, 0.8, 0.28], [-0.27, 0.8, 0.22]], [[-0.54, 0.5, 0.25], [-0.4, 0.48, 0.3], [-0.24, 0.5, 0.22]], [[-0.58, 0.22, 0.24], [-0.4, 0.2, 0.3], [-0.2, 0.22, 0.2]]], { folds: 7, amp: 0.028 });
    // Jason in helmet and cloak
    fig(t, { p: [0.2, 0.74, 0.1], front: [-0.4, 0, 1], k: 0.6, dress: 'cuirass', hat: 'helmet', beard: 'short', look: [-1, 0, 0.6], handR: [0.0, 1.0, 0.24], elbowR: [-0.6, -0.8, 0], palmR: { palm: [-1, 0, 0.2], dir: [-0.3, 1, 0], curl: 0.15 }, handL: [0.4, 0.94, 0.2], elbowL: [1, -0.3, 0], footL: [0.3, 0.26, 0.04], footR: [0.1, 0.24, 0.16] });
    cl(t, [[[0.3, 1.14, 0.0], [0.38, 1.08, 0.03]], [[0.34, 0.8, 0], [0.44, 0.76, 0.02]], [[0.34, 0.34, 0], [0.46, 0.36, 0.02]]], { folds: 4 });
    // Kreusa with a child at her skirt
    fig(t, { p: [0.5, 0.69, 0.16], front: [-0.4, 0, 1], k: 0.56, female: true, dress: 'gown', hair: 'bun', look: [-0.7, -0.4, 0.8], handR: [0.4, 0.62, 0.32], elbowR: [-0.7, -0.4, 0.2], handL: [0.36, 0.95, 0.26], elbowL: [0.8, -0.6, 0.3], footL: [0.56, 0.24, 0.08], footR: [0.45, 0.22, 0.2] });
    cl(t, [[[0.4, 0.74, 0.28], [0.62, 0.74, 0.2]], [[0.42, 0.48, 0.3], [0.66, 0.48, 0.2]], [[0.42, 0.22, 0.28], [0.7, 0.24, 0.18]]], { folds: 6, amp: 0.026 });
    for (const [x, y, k, l] of [[0.34, 0.42, 0.4, -0.5], [0.66, 0.4, 0.38, 0.4]]) fig(t, { p: [x, y, 0.3], k, child: true, hair: 'curly', look: [l, 0.5, 0.7], handL: [x + 0.12, y + 0.14, 0.36], handR: [x - 0.1, y + 0.16, 0.38], footL: [x + 0.05, y - 0.2, 0.3], footR: [x - 0.06, y - 0.2, 0.34] });
  });
}
/** Hero finds Leander drowned on the shore */
function meeres(s: Sculpt) {
  scene(s, 1, 2, (t) => {
    lines(t, [[[-0.63, 1.35], [-0.63, 0.8]], [[-0.55, 1.33], [-0.55, 0.8]], [[-0.66, 1.37], [-0.5, 1.34]], [[0.3, 0.93], [0.58, 0.93], [0.58, 0.68], [0.8, 0.68]], [[0.32, 1.1], [0.32, 0.72]], [[0.12, 1.3], [0.2, 1.36], [0.28, 1.3], [0.12, 1.3]], [[0.13, 1.29], [0.13, 1.2]], [[0.17, 1.29], [0.17, 1.2]], [[0.22, 1.29], [0.22, 1.2]], [[0.27, 1.29], [0.27, 1.2]], [[-0.86, 0.6], [-0.1, 0.6]], [[-0.86, 1.6], [-0.4, 1.5], [-0.1, 1.55]]], 0.01);
    t.piece(() => { for (let i = 0; i < 4; i++) slab(t, 0.16 + i * 0.03, 0.62 + i * 0.045, 0.46 - i * 0.07, 0.035, 0.12 - i * 0.02); }, 0.015);
    for (const [x, l] of [[-0.58, 0.6], [-0.49, -0.6]]) fig(t, { p: [x, 0.96, 0], k: 0.25, female: true, dress: 'gown', hair: 'long', look: [l, -0.2, 0.7], handL: [x + 0.03, 1.05, 0.05], handR: [x - 0.03, 1.05, 0.05], footL: [x + 0.03, 0.75, 0], footR: [x - 0.03, 0.75, 0], face: false });
  }, (t) => {
    // Hero
    fig(t, { p: [-0.04, 0.83, 0.12], up: [0.03, 1, -0.05], front: [0.1, 0, 1], k: 0.6, female: true, dress: 'gown', hair: 'long', look: [0.2, -0.3, 0.9], handR: [-0.04, 1.34, 0.1], elbowR: [-0.8, 1, 0], handL: [0.09, 1.16, 0.2], elbowL: [1, -0.1, 0.1], footL: [0.06, 0.4, 0.06], footR: [-0.1, 0.34, 0.2], kneeL: [0.4, 0, 1] });
    cl(t, [[[-0.18, 0.92, 0.2], [-0.04, 0.94, 0.27], [0.1, 0.9, 0.2]], [[-0.14, 0.66, 0.24], [0.0, 0.64, 0.3], [0.17, 0.64, 0.2]], [[-0.12, 0.38, 0.24], [0.02, 0.38, 0.3], [0.22, 0.42, 0.18]]], { folds: 8, amp: 0.028 });
    cl(t, [[[-0.14, 1.12, 0.02], [-0.2, 1.24, 0.02]], [[-0.26, 1.02, 0], [-0.31, 1.18, 0]], [[-0.3, 0.92, 0], [-0.37, 1.1, 0]]], { folds: 3 });
    cl(t, [[[0.1, 1.06, 0.03], [0.17, 1.16, 0.03]], [[0.16, 0.94, 0], [0.26, 1.0, 0]], [[0.18, 0.8, 0], [0.27, 0.86, 0]]], { folds: 3 });
    // old temple servant on one knee
    fig(t, { p: [-0.52, 0.46, 0.16], up: [0.75, 0.75, 0.15], front: [0.6, -0.5, 0.8], k: 0.56, dress: 'tunic', hair: 'cropped', look: [0.85, -0.5, 0.4], handL: [-0.22, 0.32, 0.32], elbowL: [0.2, -0.5, 1], handR: [-0.4, 0.3, 0.36], elbowR: [-0.5, -0.3, 1], footL: [-0.42, 0.12, 0.1], kneeL: [0.9, 0.3, 0.3], footR: [-0.68, 0.08, 0.2], kneeR: [0.2, 0.4, 1] });
    // rocks and breakers
    t.piece(() => { for (const [x, y, a, b] of [[0.5, 0.42, 0.3, 0.12], [0.72, 0.5, 0.14, 0.16], [0.3, 0.42, 0.2, 0.08], [0.1, 0.2, 0.5, 0.08], [0.55, 0.12, 0.36, 0.1], [-0.6, 0.06, 0.26, 0.05], [0.8, 0.3, 0.1, 0.12]]) t.ell([x, y, 0.02], [a, b, 0.14], { k: 0.05 }); t.tube([[0.62, 0.62, 0.12], [0.7, 0.66, 0.16], [0.8, 0.62, 0.16], [0.84, 0.54, 0.1]], [0.03, 0.045, 0.04, 0.03], { k: 0.02 }); for (let i = 0; i < 7; i++) t.tube([[0.6 + i * 0.03, 0.62 - i * 0.01, 0.13], [0.58 + i * 0.035, 0.5, 0.18], [0.62 + i * 0.035, 0.38, 0.16]], [0.012, 0.016, 0.01], { k: 0.012 }); }, 0.018);
    // Leander
    fig(t, { p: [0.33, 0.32, 0.26], up: [-1, -0.32, 0], front: [0.1, 0.6, 0.9], k: 0.6, hair: 'curly', muscle: 0.8, look: [-0.7, 0.2, 0.7], handL: [0.4, 0.07, 0.42], elbowL: [0.3, -1, 0.6], handR: [-0.2, 0.4, 0.3], elbowR: [-0.5, 1, 0.2], footL: [0.78, 0.25, 0.3], footR: [0.8, 0.33, 0.22], kneeL: [0, 0.3, 1], kneeR: [0, 1, 0.5] });
    cl(t, [[[0.24, 0.42, 0.26], [0.26, 0.3, 0.38], [0.3, 0.2, 0.36]], [[0.4, 0.44, 0.26], [0.42, 0.33, 0.38], [0.44, 0.22, 0.36]], [[0.56, 0.38, 0.22], [0.56, 0.28, 0.34], [0.56, 0.18, 0.32]]], { folds: 4, amp: 0.024 });
  });
  const P: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) P.push([-0.72 + 0.03 * (i % 3), 0.5 + i * 0.06, 60 + ((i * 47) % 70)], [-0.42 + 0.045 * i, 0.08 + 0.05 * ((i * 5) % 6), 20 + ((i * 53) % 130)], [-0.8 + 0.02 * i, 0.32 + 0.02 * i, 70 + ((i * 31) % 60)]);
  bush(s, 1, 2, P);
}

export default works({
  id: 'grillparzer', name: 'Grillparzer-Denkmal', place: 'Volksgarten', artist: 'Carl Kundmann, Rudolf Weyr, Carl von Hasenauer', year: '1889',
  about: 'The dramatist Franz Grillparzer sits in a niche, a half-open book in his hand. The curved walls show scenes from six of his plays.',
  ...AT, photo: 'grillparzer', clear: 9, build: poet,
}, {
  id: 'grillparzer-architektur', name: 'Architektur des Grillparzer-Denkmals', place: 'Volksgarten', artist: 'Carl von Hasenauer, Rudolf Weyr', year: '1889', about: 'Temple front with the name between four putti, curved walls with benches.',
  ...AT, photo: 'grillparzer', fixed: true, build: monument,
}, ...([['links', 'Die Ahnfrau, Der Traum ein Leben, König Ottokars Glück und Ende', [ahnfrau, traum, ottokar]], ['rechts', 'Sappho, Medea, Des Meeres und der Liebe Wellen', [sappho, medea, meeres]]] as const).map(([k, plays, f]) => ({
  id: `grillparzer-reliefs-${k}`, name: 'Reliefs am Grillparzer-Denkmal', place: 'Volksgarten', artist: 'Rudolf Weyr', year: '1889', about: `Scenes from ${plays}.`,
  ...AT, photo: 'grillparzer', fixed: true, build: (s: Sculpt) => { s.nearTris = 75000; f.forEach((g) => g(s)); },
})));
