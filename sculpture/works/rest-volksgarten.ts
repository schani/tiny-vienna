import { add, cross, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { boss, cable, leaf, scroll } from '../ornament.ts';
import { D2R, SIDES, TAU, type V2 } from './park-lib.ts';
import { sweep } from './rest-lib.ts';
import { catFace } from './rest-tiere.ts';

/** Fountain in the rose garden of the Volksgarten: marble bowl on four dolphins in a pool of four lobes, whose outline is measured on the orthophoto */
const ST = '#d9c9ab', SW = '#d8d3c7', B = '#4c5a55', W0 = 0.24;
const pt = (a: number, r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];

function pool(s: Sculpt) {
  s.nearTris = 9000; s.farTris = 1500;
  const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n: number): V2[] => Array.from({ length: n + 1 }, (_, i): V2 => { const a = (a0 + ((a1 - a0) * i) / n) * D2R; return [cx + Math.sin(a) * r, cz + Math.cos(a) * r]; });
  // quarter by quarter: big lobe towards the viewer, step, small lobe at the side
  const R0 = arc(7.25, 0, 3.7, 0, 180, 20);
  const right: V2[] = [[4.65, 4.95], [6.45, 5.1], [6.9, 4.5], [7.2, 3.78]], P: V2[] = [...arc(0, 3.66, 4.74, 0, 76, 13), ...right, ...R0.slice(1, -1), ...right.map(([x, z]): V2 => [x, -z]).reverse(), ...arc(0, -3.66, 4.74, 104, 256, 26), ...right.map(([x, z]): V2 => [-x, -z]), ...R0.slice(1, -1).map(([x, z]): V2 => [-x, z]).reverse(), ...right.map(([x, z]): V2 => [-x, z]).reverse(), ...arc(0, 3.66, 4.74, -76, 0, 13)];
  const Q = P.filter((p, i) => i === 0 || (i < P.length - 1 && Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.05)), n = Q.length;
  const path = Q.map((p, i) => { const a = Q[(i + n - 1) % n], b = Q[(i + 1) % n], u = norm([p[0] - a[0], 0, p[1] - a[1]]), v = norm([b[0] - p[0], 0, b[1] - p[1]]), m = norm(add(u, v)), k = 1 / Math.max(0.5, m[0] * u[0] + m[2] * u[2]); return { p, n: [m[2] * k, -m[0] * k] as V2 }; });
  // outward normals: away from the middle
  const sg = path[3].n[0] * path[3].p[0] + path[3].n[1] * path[3].p[1] > 0 ? 1 : -1; for (const q of path) q.n = [q.n[0] * sg, q.n[1] * sg];
  const ring = [...path, path[0]];
  sweep(s, ring, -0.2, [[-0.3, 0.07, 0.24, 0.24], [0.07, 0.33, 0.17, 0.17], [0.33, 0.37, 0.18, 0.25], [0.37, 0.47, 0.26, 0.26], [0.47, 0.52, 0.26, 0.2]], SW);
  // water in five pieces, so that every one is convex
  const water = (p: V2[]) => s.water(p, W0);
  water(arc(0, 3.66, 4.7, -106, 106, 24)); water(arc(0, -3.66, 4.7, 74, 286, 24)); water(arc(7.25, 0, 3.66, -5, 185, 20)); water(arc(-7.25, 0, 3.66, 175, 365, 20)); water([[7.1, 5.0], [7.1, -5.0], [-7.1, -5.0], [-7.1, 5.0]].map(([x, z]): V2 => [x * 0.93, z]));
  for (const e of SIDES) water([[6.5, 4.5], [7.3, 3.75], [7.3, -3.75], [6.5, -4.5]].map(([x, z]): V2 => [x * e, z * e]));
  // reeds and lily pads
  s.nearOnly(() => { const h = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 9973; return v - Math.floor(v); };
    [[-2.6, -3.9], [2.2, -5.0], [5.4, 1.2], [-5.6, 1.6], [4.1, 3.2], [-1.0, 5.2], [-7.6, -1.0]].forEach(([x, z], g) => { for (let i = 0; i < 26; i++) { const a = h(i, g) * TAU, r = 0.55 * Math.sqrt(h(i, g + 9)), l = 0.7 + 0.5 * h(i, g + 3), d: V3 = [Math.cos(a) * 0.18, l, Math.sin(a) * 0.18], p: V3 = [x + Math.cos(a) * r, W0 - 0.05, z + Math.sin(a) * r]; cable(s, [p, add(p, mul(d, 0.6)), add(p, [d[0] * 1.5, d[1], d[2] * 1.5])], (t: number) => 0.007 * (1 - 0.8 * t), { m: '#5f7a3c', n: 3, front: null }); } });
    for (let i = 0; i < 40; i++) { const g = i % 4, [x, z] = [[-4.6, 3.6], [6.6, -1.8], [1.6, 6.6], [-7.8, 1.4]][g]; const a = h(i, 1) * TAU, r = 0.9 * Math.sqrt(h(i, 2)); boss(s, [x + Math.cos(a) * r, W0 + 0.004, z + Math.sin(a) * r], [1, 0, 0], [0, 0, 1], [0, 1, 0], [0.13, 0.12, 0.008], { m: '#6f8a45', n: 7, front: null }); } });
}
/** dolphin head down, tail coiled over its back; stands on the frame's z axis with the snout outward */
function dolphin(s: Sculpt) {
  const P = spline([[0, 0.13, 0.5], [0, 0.15, 0.4], [0, 0.24, 0.33], [0.01, 0.34, 0.37], [0.02, 0.41, 0.47], [0.02, 0.52, 0.545], [0.01, 0.645, 0.5], [0, 0.69, 0.395], [-0.03, 0.62, 0.3], [-0.05, 0.52, 0.31], [-0.06, 0.47, 0.37]], 5), N = P.length - 1;
  const R = P.map((_, i) => { const t = i / N; return t < 0.2 ? 0.098 - 0.02 * (t / 0.2) : t < 0.7 ? 0.078 + 0.012 * Math.sin(((t - 0.2) / 0.5) * Math.PI) : 0.078 * (1 - ((t - 0.7) / 0.3) * 0.72); });
  s.piece(() => {
    s.tube(P, R, { k: 0.008 });
    // brow, gaping beak, lower jaw, gill fins
    s.ell([0, 0.15, 0.53], [0.105, 0.095, 0.11], { k: 0.02 }); s.tube(spline([[0, 0.2, 0.55], [0, 0.17, 0.64], [0, 0.115, 0.69], [0, 0.13, 0.735]], 4), Array.from({ length: 13 }, (_, i) => 0.066 - 0.0035 * i), { k: 0.012, squash: [[1, 0, 0], 1.3] }); s.tube([[0, 0.06, 0.52], [0, 0.035, 0.6], [0, 0.045, 0.665]], [0.055, 0.045, 0.028], { k: 0.012, squash: [[1, 0, 0], 1.35] });
    s.ell([0, 0.085, 0.66], [0.055, 0.021, 0.09], { cut: true, k: 0.008 });
    for (const e of SIDES) { s.ball([e * 0.082, 0.175, 0.585], 0.021, { k: 0.004 }); s.ring([e * 0.083, 0.175, 0.585], 0.027, 0.007, [1, 0, 0.3 * e], { k: 0.003 }); s.tube(spline([[e * 0.05, 0.235, 0.57], [e * 0.09, 0.215, 0.6], [e * 0.098, 0.17, 0.62]], 3), 0.012, { k: 0.005 });
      for (let i = 0; i < 4; i++) s.tube(spline([[e * 0.085, 0.13 + i * 0.02, 0.49], [e * (0.13 + i * 0.006), 0.1 + i * 0.045, 0.43], [e * (0.16 + i * 0.004), 0.06 + i * 0.062, 0.37]], 3), [0.026, 0.026, 0.024, 0.02, 0.014, 0.01, 0.006], { k: 0.005, squash: [[1, 0, 0], 0.55] }); s.tube(spline([[e * 0.05, 0.03, 0.5], [e * 0.12, 0.02, 0.45], [e * 0.17, 0.03, 0.4]], 3), 0.016, { k: 0.01 }); }
    // leafy tail
    for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; s.tube(spline([[-0.055, 0.475, 0.36], [-0.06 + 0.07 * Math.sin(a), 0.4 - 0.03 * Math.cos(a), 0.3 - 0.03 * i], [-0.05 + 0.16 * Math.sin(a), 0.37 + 0.05 * i, 0.215 - 0.012 * i]], 3), [0.022, 0.027, 0.03, 0.028, 0.02, 0.013, 0.005], { k: 0.006 }); }
  }, 0.0115);
  // scales: two sets of spirals crossing
  s.nearOnly(() => { const n0 = 8, n1 = N - 6, F = (i: number) => { const t = norm(sub(P[Math.min(N, i + 1)], P[Math.max(0, i - 1)])), x = norm(cross([1, 0, 0], t)); return [x, cross(t, x)] as [V3, V3]; };
    for (const q of SIDES) for (let k = 0; k < 6; k++) cable(s, Array.from({ length: n1 - n0 + 1 }, (_, j) => { const i = n0 + j, [x, y] = F(i), a = (k / 6) * TAU + q * j * 0.21; return add(P[i], add(mul(x, Math.cos(a) * (R[i] + 0.0005)), mul(y, Math.sin(a) * (R[i] + 0.0005)))); }), 0.0034, { m: B, n: 3, front: null }); });
}
function fountain(s: Sculpt) {
  s.nearTris = 90000; s.farTris = 4500;
  const oct = (r: number): V2[] => Array.from({ length: 8 }, (_, i): V2 => { const a = ((i + 0.5) / 8) * TAU, R = r / Math.cos(Math.PI / 8); return [Math.sin(a) * R, Math.cos(a) * R]; });
  const lay = (Y: [number, number, number][], m: string) => { for (const [i, [y, r, r1]] of Y.entries()) if (Y[i + 1]) s.frustum(oct(r1), oct(Y[i + 1][1]), y, Y[i + 1][0], m); };
  s.at({ pos: [0, W0 - 0.04, 0] }, () => {
    lay([[-0.2, 0.75, 0.75], [0.06, 0.75, 0.78], [0.1, 0.78, 0.76], [0.14, 0.72, 0.7], [0.36, 0.7, 0.78], [0.42, 0.85, 0.87], [0.62, 0.87, 0.84], [0.74, 0.73, 0.71], [0.79, 0.7, 0.68], [1.0, 0.68, 0.7], [1.03, 0.75, 0.77], [1.09, 0.78, 0.74], [1.12, 0.72, 0.72]], ST);
    // bronze frieze: a mask between scrolls on each of the eight sides
    lay([[0.79, 0.7, 0.7], [0.8, 0.715, 0.695], [0.985, 0.695, 0.715], [0.995, 0.7, 0.7]], B);
    for (let r = 0; r < 8; r++) s.at({ ry: r * 45 }, () => {
      const y = 0.892, z = 0.7;
      s.nearOnly(() => { for (const e of SIDES) { scroll(s, [e * 0.15, y - 0.005, z + 0.008], [e, 0, 0], [0, 1, 0], 0.062, 1, { m: B, front: null, w: 0.011, turns: 1.5 }); scroll(s, [e * 0.232, y + 0.02, z + 0.006], [-e, 0, 0], [0, -1, 0], 0.036, 1, { m: B, front: null, w: 0.008, turns: 1.3 }); for (const [dx, dy, a] of [[0.075, 0.06, 0.6], [0.08, -0.065, -0.5], [0.21, -0.06, 0.2], [0.255, -0.03, -0.9]]) leaf(s, [e * dx, y + dy * 0.6, z + 0.006], norm([e, a, 0]), [0, 0, 1], 0.06, 0.019, { m: B, front: null, lift: 0.01 }); boss(s, [e * 0.15, y - 0.005, z + 0.008], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.017, 0.017, 0.016], { m: B, front: null, n: 6 }); } });
      s.tone = B; s.detail(() => { s.ell([0, y + 0.004, z + 0.028], [0.042, 0.056, 0.036], { k: 0.01 }); s.tube([[0, y + 0.02, z + 0.06], [0, y - 0.006, z + 0.074]], [0.008, 0.012], { k: 0.006 }); for (const e of SIDES) { s.ell([e * 0.017, y + 0.014, z + 0.064], [0.01, 0.006, 0.006], { cut: true, k: 0.004 }); s.tube([[e * 0.006, y + 0.028, z + 0.062], [e * 0.03, y + 0.026, z + 0.052]], 0.006, { k: 0.004 }); for (let i = 0; i < 4; i++) s.tube(spline([[e * 0.012 * i, y + 0.055, z + 0.035], [e * (0.04 + 0.006 * i), y + 0.045 - 0.012 * i, z + 0.03], [e * (0.055 + 0.004 * (i % 2)), y - 0.005 - 0.02 * i, z + 0.022]], 3), 0.0105, { k: 0.003 }); } for (let i = 0; i < 5; i++) s.tube([[(i - 2) * 0.012, y - 0.028, z + 0.054], [(i - 2) * 0.017, y - 0.075 + 0.006 * Math.abs(i - 2), z + 0.03]], [0.01, 0.005], { k: 0.003 }); }, 0.0065, 0.75);
    });
    // core of stone with a wreath, fluted flare over it
    s.lathe([[0.5, 1.12], [0.47, 1.15], [0.36, 1.24], [0.3, 1.36], [0.29, 1.42], [0.29, 1.5], [0.33, 1.52], [0.33, 1.56], [0.29, 1.58], [0.3, 1.68], [0.36, 1.8], [0.44, 1.86]], ST, 40);
    s.nearOnly(() => { cable(s, Array.from({ length: 41 }, (_, i) => pt((i / 40) * TAU, 0.3, 1.46)), 0.036, { m: B, n: 7, front: null, ridge: { n: 3, amp: 0.2, turn: 14 } }); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; cable(s, [pt(a, 0.302, 1.6), pt(a, 0.315, 1.7), pt(a, 0.375, 1.8)], 0.014, { m: ST, n: 5, front: null }); } });
    s.tone = B; for (let r = 0; r < 4; r++) s.at({ pos: [0, 1.12, 0], ry: r * 90 }, () => dolphin(s));
    // bowl: gadroons below, bronze frieze with lions and garlands, marble rim with slanting flutes
    s.lathe([[0.4, 1.86], [0.62, 1.89], [0.82, 1.97], [0.92, 2.07], [0.9, 2.12], [0.97, 2.13], [1.02, 2.14]], ST, 56); s.lathe([[1.0, 2.13], [1.02, 2.16], [1.09, 2.22], [1.19, 2.31]], B, 56); s.lathe([[1.19, 2.3], [1.23, 2.31], [1.3, 2.34], [1.325, 2.385], [1.3, 2.43], [1.22, 2.45], [1.16, 2.44], [1.12, 2.38], [0.1, 2.3]], ST, 64); s.water(1.14, 2.405);
    s.nearOnly(() => {
      for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU, b = a + 0.1; cable(s, [pt(b, 0.46, 1.878), pt(b - 0.02, 0.64, 1.9), pt(a + 0.05, 0.82, 1.972), pt(a, 0.915, 2.06), pt(a - 0.02, 0.9, 2.105)], (t: number) => 0.022 + 0.042 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.72), { m: ST, n: 6, front: null }); }
      for (let i = 0; i < 96; i++) { const a = (i / 96) * TAU; cable(s, [pt(a, 1.245, 2.32), pt(a + 0.012, 1.31, 2.348), pt(a + 0.026, 1.325, 2.39), pt(a + 0.036, 1.29, 2.434)], 0.018, { m: ST, n: 5, front: null }); }
      // palmettes on the bronze band
      for (let i = 0; i < 40; i++) { const a = ((i + 0.5) / 40) * TAU, n = norm([Math.sin(a), -0.75, Math.cos(a)]); for (const e of [-1, 0, 1]) leaf(s, pt(a + e * 0.018, 1.05, 2.17), norm([Math.cos(a) * e * 0.7 + Math.sin(a) * 0.65, 0.85, -Math.sin(a) * e * 0.7 + Math.cos(a) * 0.65]), n, e ? 0.1 : 0.135, 0.03, { m: B, front: null, lift: 0.012 }); }
    });
    for (let r = 0; r < 8; r++) {
      const a = (r + 0.5) * 45 * D2R;
      s.detail(() => catFace(s, pt(a, 1.2, 2.23), a / D2R, 12, 0.42, { male: true, open: 0.35 }), 0.0095, 0.75);
      // garland of leaves and roses, its ends hanging beside the lion
      const q: V3[] = Array.from({ length: 15 }, (_, i) => { const t = i / 14, b = a + 0.1 + t * (45 * D2R - 0.2), d = Math.sin(t * Math.PI); return pt(b, 1.215 - 0.03 * d, 2.26 - 0.15 * d); });
      s.nearOnly(() => {
        cable(s, q, (t: number) => 0.027 + 0.026 * Math.sin(t * Math.PI), { m: B, n: 6, front: null });
        q.forEach((p, i) => { if (!i || i === 14) return; const o = norm([p[0], -0.2, p[2]]), t = norm(sub(q[i + 1], q[i - 1])), R = 0.03 + 0.027 * Math.sin((i / 14) * Math.PI); for (const e of [-1, 0, 1]) { const n = norm(add(o, mul(cross(t, o), e * 1.1))); leaf(s, add(p, mul(n, R * 0.8)), norm(add(mul(t, i < 7 ? 1 : -1), mul(n, 0.35))), n, 0.062, 0.021, { m: B, front: null, lift: 0.01 }); } if (i % 2) boss(s, add(p, mul(o, R)), norm(cross([0, 1, 0], o)), [0, 1, 0], o, [0.021, 0.021, 0.016], { m: B, n: 6, front: null }); });
        for (const e of SIDES) { const b = a + e * 0.115; cable(s, [pt(b, 1.215, 2.28), pt(b, 1.215, 2.2), pt(b, 1.2, 2.07)], (t: number) => 0.022 + 0.013 * Math.sin(t * 2.6), { m: B, n: 6, front: null }); for (let i = 0; i < 6; i++) for (const w of SIDES) leaf(s, pt(b + w * 0.012, 1.235, 2.26 - i * 0.032), norm([Math.cos(b) * w * 0.5, -1, -Math.sin(b) * w * 0.5]), pt(b, 1, 0.1), 0.058, 0.02, { m: B, front: null, lift: 0.012 }); boss(s, pt(b, 1.235, 2.285), norm([Math.cos(b), 0, -Math.sin(b)]), [0, 1, 0], pt(b, 1, 0), [0.028, 0.028, 0.02], { m: B, n: 7, front: null }); }
      });
    }
    // bronze stem of leaves, upper bowl, vase and crown
    s.lathe([[0.2, 2.36], [0.2, 2.45], [0.13, 2.48], [0.11, 2.52], [0.12, 2.6], [0.085, 2.72], [0.062, 2.82], [0.06, 2.88], [0.1, 2.9], [0.1, 2.925], [0.13, 2.95], [0.27, 2.97], [0.36, 3.03], [0.375, 3.08], [0.34, 3.115], [0.3, 3.13], [0.3, 3.17], [0.38, 3.2], [0.405, 3.22], [0.4, 3.24], [0.33, 3.245], [0.3, 3.22], [0.06, 3.2]], B, 36); s.water(0.32, 3.235);
    s.lathe([[0.045, 3.2], [0.04, 3.26], [0.075, 3.31], [0.098, 3.36], [0.09, 3.395], [0.05, 3.41], [0.045, 3.44], [0.062, 3.45], [0.066, 3.52], [0.05, 3.53], [0, 3.53]], B, 24);
    s.nearOnly(() => { const F = { m: B, front: null };
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; leaf(s, pt(a, 0.125, 2.49), norm([Math.sin(a) * -0.12, 1, Math.cos(a) * -0.12]), pt(a, 1, 0.1), 0.17, 0.045, { ...F, lift: 0.03 }); leaf(s, pt(a + 0.35, 0.09, 2.66), norm([Math.sin(a) * -0.1, 1, Math.cos(a) * -0.1]), pt(a + 0.35, 1, 0.1), 0.16, 0.032, { ...F, lift: 0.03 }); }
      for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; leaf(s, pt(a, 0.17, 2.955), norm([Math.sin(a), 0.55, Math.cos(a)]), norm([Math.sin(a) * 0.5, -1, Math.cos(a) * 0.5]), 0.22, 0.05, { ...F, lift: 0.02 }); boss(s, pt(a, 0.378, 3.085), norm([Math.cos(a), 0, -Math.sin(a)]), [0, 1, 0], pt(a, 1, 0), [0.022, 0.026, 0.018], { ...F, n: 6 }); }
      for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; boss(s, pt(a, 0.395, 3.243), pt(a, 1, 0), norm([Math.cos(a), 0, -Math.sin(a)]), [0, 1, 0], [0.012, 0.015, 0.012], { ...F, n: 5 }); }
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; cable(s, [pt(a, 0.05, 3.27), pt(a, 0.083, 3.31), pt(a, 0.099, 3.36), pt(a, 0.085, 3.4)], 0.014, { ...F, n: 5 }); boss(s, pt(a, 0.06, 3.535), pt(a, 1, 0), norm([Math.cos(a), 0, -Math.sin(a)]), [0, 1, 0], [0.012, 0.013, 0.03], { ...F, n: 5 }); } });
  });
}
const all = { place: 'Volksgarten', x: -682.6, z: -200.2, facing: 188, photo: 'volksgartenbrunnen' };
export default works({
  ...all, id: 'volksgartenbrunnen', name: 'Volksgartenbrunnen', year: '1866', about: 'Marble bowl on four dolphins; lion masks and garlands of bronze.', clear: 1, build: fountain,
  jets: [
    ...Array.from({ length: 8 }, (_, r) => { const a = (r + 0.5) * 45 * D2R; return { from: pt(a, 1.36, 2.38), v: pt(a, 0.75, 0) }; }),
    ...Array.from({ length: 4 }, (_, r) => { const a = r * 90 * D2R; return { from: pt(a, 0.7, 1.4), v: pt(a, 2.3, 0.3) }; }),
    ...Array.from({ length: 6 }, (_, r) => { const a = (r / 6) * TAU; return { from: pt(a, 0.04, 3.76), v: pt(a, 0.42, 2.6) }; }), { from: [0, 3.76, 0], v: [0, 3.4, 0] },
  ],
}, { ...all, id: 'volksgartenbrunnen-becken', name: 'Pool of the Volksgarten fountain', about: 'Pool of four lobes with a rim of light stone.', clear: 11.3, build: pool });
