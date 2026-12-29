import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { cable, leaf, plate } from '../ornament.ts';
import { D2R, SIDES, TAU, fruits, pose, type V2 } from './park-lib.ts';
import { crisp, figure, fine, folds, gown, headOf, strand } from './museum-lib.ts';
import { bows, throwOver as over } from './rest-lib.ts';
import { catFace } from './rest-tiere.ts';

/** Sculpture of the portal of the Wien in the Stadtpark (Friedrich Ohmann and Josef Hackhofer, 1903-06): vases held by a child, children under a shell on the granite piers, a herm among leaves, masks over the windows. */
const L = '#cfc9ba', GR = '#b1a598', DARK = '#6d6a62';
/** cloth given by the lines it falls along: folds run with them */
const throwOver = (s: Sculpt, cols: V3[][], o: Parameters<typeof over>[2], cell: number) => over(s, cols[0].map((_, i) => cols.map((c) => c[i])), o, cell);
const BABY = { child: true, muscle: 0, headScale: 0.95, neck: -0.05, hair: 'none' } as const;
const h = (i: number, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
/** broad leaf with a midrib, slightly rolled: a piece of stone, not a sheet */
function blade(s: Sculpt, p: V3, d0: V3, n0: V3, l: number, w: number, o: { bend?: number; t?: number; k?: number } = {}) {
  const d = norm(d0), n = norm(sub(n0, mul(d, n0[0] * d[0] + n0[1] * d[1] + n0[2] * d[2]))), x: V3 = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], b = o.bend ?? 0.2, t = o.t ?? 0.02;
  const at = (u: number, v: number, z = 0): V3 => add(add(add(p, mul(d, u * l)), mul(x, v * w * 0.5 * Math.sin(Math.min(1, u * 1.02 + 0.04) ** 0.75 * Math.PI) ** 0.8)), mul(n, z - b * l * u * u + 0.12 * w * v * v));
  s.sheet([-1, -0.5, 0, 0.5, 1].map((v) => [0.02, 0.25, 0.5, 0.75, 0.97].map((u) => at(u, v))), t, { k: o.k ?? 0.004 });
  s.tube([at(0, 0, t * 0.5), at(0.5, 0, t * 0.6), at(0.95, 0, t * 0.3)], [t * 0.55, t * 0.45, t * 0.2], { k: 0.004 });
}

/** round head of a small child: full cheeks, heavy lids, button nose, a cap of curls; `worn` rubs the features down as the rain has */
function babyHead(s: Sculpt, c: V3, up: V3, look: V3, r: number, seed = 1, worn = 0) {
  const u = norm(up), f = norm(sub(look, mul(u, look[0] * u[0] + look[1] * u[1] + look[2] * u[2]))), x: V3 = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], q = 1 - worn;
  const H = (a: number, b: number, d: number): V3 => add(c, add(add(mul(x, a * r), mul(u, b * r)), mul(f, d * r))), B: [V3, V3, V3] = [x, u, f], e3 = (a: number, b: number, d: number): V3 => [a * r, b * r, d * r];
  s.detail(() => {
    s.ell(H(0, 0.12, -0.08), e3(0.93, 0.95, 1.0), { k: 0.006, basis: B }); s.ell(H(0, -0.28, 0.2), e3(0.72, 0.62, 0.7), { k: r * 0.25, basis: B });
    for (const e of SIDES) { s.ell(H(e * 0.36, -0.36, 0.5), e3(0.36, 0.33, 0.34), { k: r * 0.2, basis: B }); s.ell(H(e * 0.33, 0.02, 0.9), e3(0.2, 0.13, 0.13), { k: r * 0.12, basis: B, cut: true }); s.ell(H(e * 0.33, -0.0, 0.76), e3(0.16, 0.115, 0.12), { k: r * 0.03, basis: B }); s.tube([H(e * 0.17, 0.0, 0.88), H(e * 0.33, 0.055, 0.885), H(e * 0.5, -0.01, 0.8)], r * 0.035, { k: r * 0.03 }); s.tube([H(e * 0.12, 0.2, 0.9), H(e * 0.36, 0.26, 0.84), H(e * 0.56, 0.17, 0.7)], r * 0.06, { k: r * 0.12 }); s.ell(H(e * 0.93, -0.05, -0.02), e3(0.09, 0.22, 0.16), { k: r * 0.05, basis: B }); }
    s.ell(H(0, -0.14, 0.93), e3(0.13, 0.11, 0.13 * (0.6 + 0.4 * q)), { k: r * 0.08, basis: B }); s.tube([H(0, 0.1, 0.86), H(0, -0.1, 0.93)], r * 0.07, { k: r * 0.1 });
    s.ell(H(0, -0.41, 0.83), e3(0.19, 0.07, 0.1), { k: r * 0.05, basis: B }); s.ell(H(0, -0.52, 0.8), e3(0.15, 0.065, 0.1), { k: r * 0.05, basis: B }); s.tube([H(-0.2, -0.45, 0.83), H(0, -0.465, 0.94), H(0.2, -0.45, 0.83)], r * 0.028, { k: r * 0.03, cut: true });
    s.ell(H(0, -0.73, 0.62), e3(0.24, 0.17, 0.2), { k: r * 0.12, basis: B });
    for (let i = 0; i < 46; i++) { const y = 1 - (i + 0.5) / 30, a = i * 2.4 + seed, w = Math.sqrt(Math.max(0, 1 - y * y)), dx = Math.sin(a) * w, dz = Math.cos(a) * w; if (dz > 0.1 && y < 0.62) continue; if (y < -0.42) continue; const o = H(dx * 0.95, 0.12 + y * 0.97, -0.08 + dz * 1.02), t = i * 1.3; s.tube(Array.from({ length: 8 }, (_, k): V3 => { const b = t + k * 0.85, g = r * 0.17 * (1 - k / 10); return add(o, add(mul(norm([u[1], -u[0], 0.2]), Math.cos(b) * g), add(mul(u, Math.sin(b) * g * (1 - 0.6 * Math.max(0, y))), mul([dx, y, dz], r * 0.02 * k * 0.4)))); }), r * 0.085, { k: r * 0.04 }); }
  }, 0.0098, 0.8);
}

/* ------------------------------------------------------------- vase with a child */
function vase(s: Sculpt) {
  s.tone = L; s.nearTris = 46000; s.farTris = 1900;
  const prof: V2[] = [[0.2, 0.02], [0.2, 0.08], [0.24, 0.2], [0.33, 0.45], [0.41, 0.72], [0.435, 0.92], [0.42, 1.1], [0.375, 1.25], [0.3, 1.36], [0.235, 1.42]], R = (y: number) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [a, b] = [prof[i - 1], prof[i]], t = (y - a[1]) / (b[1] - a[1]), q = t * t * (3 - 2 * t); return a[0] + (b[0] - a[0]) * (0.5 * t + 0.5 * q); } return 0.235; };
  s.piece(() => {
    s.drum([0, -0.02, 0], [0, 0.22, 0], 0.205, { k: 0.01 });
    const pts = spline(prof.slice(2).map(([r, y]): V3 => [r, y, 0]), 3), low = pts.filter(([, y]) => y < 1.17), up = pts.filter(([, y]) => y > 1.1 && y < 1.4);
    // slow waves of the fluting, ending in tongues below the smooth shoulder
    s.tube(low.map(([, y]): V3 => [0, y, 0]), low.map(([r]) => r), { k: 0.004, folds: { n: 30, amp: 0.017, twist: 0.45 } }); s.tube(up.map(([, y]): V3 => [0, y, 0]), up.map(([r]) => r - 0.002), { k: 0.004 });
    s.tube(Array.from({ length: 121 }, (_, i): V3 => { const a = (i / 120) * TAU, y = 1.175 + 0.014 * Math.abs(Math.sin(a * 15)); return [Math.sin(a) * (R(y) + 0.003), y, Math.cos(a) * (R(y) + 0.003)]; }), 0.008, { k: 0.008 });
  }, 0.019);
  s.piece(() => {
    // collar of small blocks, the rim, the leafy knob
    s.drum([0, 1.36, 0], [0, 1.5, 0], 0.225, { k: 0.004 }); s.drum([0, 1.49, 0], [0, 1.545, 0], 0.27, { k: 0.004 }); s.drum([0, 1.36, 0], [0, 1.4, 0], 0.262, { k: 0.01 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.at({ pos: [Math.sin(a) * 0.245, 1.44, Math.cos(a) * 0.245], ry: a / D2R }, () => { s.slab([0, 0, 0], [0.06, 0.09, 0.07], 0.01, { k: 0.006 }); for (const e of SIDES) s.tube([[e * 0.035, 0.05, 0.02], [e * 0.05, -0.02, 0.03], [e * 0.02, -0.06, 0.03]], [0.012, 0.018, 0.008], { k: 0.006 }); }); }
    s.ell([0, 1.55, 0], [0.22, 0.05, 0.19], { k: 0.01 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.2; blade(s, [Math.sin(a) * 0.16, 1.57, Math.cos(a) * 0.16], [Math.sin(a), 0.05, Math.cos(a)], [Math.sin(a) * 0.4, 1, Math.cos(a) * 0.4], 0.2, 0.13, { t: 0.024, bend: 0.5 }); }
  }, 0.016);
  // bundle of folded leaves on it, weathered dark, curling over to one side
  s.piece(() => {
    const m = DARK; s.ell([0.02, 1.62, 0], [0.18, 0.1, 0.14], { k: 0.03, m });
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, z = 0.12 - 0.22 * Math.abs(u) + 0.02 * (i % 2); s.tube(spline([[0.02 + u * 0.16, 1.58, z * 0.8], [-0.02 + u * 0.19, 1.74, z], [-0.05 + u * 0.18, 1.9 - 0.03 * u, z * 0.8], [-0.1 + u * 0.13, 2.02 - 0.07 * u - 0.05 * Math.abs(u), z * 0.3 - 0.02]], 3), [0.03, 0.036, 0.042, 0.046, 0.047, 0.046, 0.042, 0.036, 0.028, 0.02], { k: 0.012, m }); }
    for (const z of [0.1, -0.08]) s.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = 1.2 + i * 0.5, r = 0.075 * (1 - i / 17); return [-0.15 + Math.cos(a) * r, 1.93 + Math.sin(a) * r, z]; }), 0.022, { k: 0.01, m });
  }, 0.017);
  // cloth heaped round the foot
  over(s, [[[-0.52, 0.0, 0.2], [-0.3, 0.16, 0.25], [0, 0.17, 0.27], [0.28, 0.1, 0.28]], [[-0.55, 0.0, 0.0], [-0.24, 0.24, 0.08], [0, 0.2, 0.16], [0.3, 0.16, 0.16]], [[-0.5, 0.0, -0.22], [-0.25, 0.16, -0.24], [0, 0.18, -0.26], [0.28, 0.12, -0.26]]], { folds: 7, amp: 0.03, thick: 0.06, seed: 4 }, 0.02);
  s.piece(() => { s.ell([-0.02, 0.02, 0], [0.48, 0.16, 0.28], { k: 0.02 }); s.slab([0, -0.4, 0], [2, 0.8, 2], 0, { cut: true, k: 0.004 }); }, 0.04);
  // child leaning on the vase, one arm laid round it
  s.piece(() => {
    pose(s, { p: [0.61, 0.0, 0.1], up: [-0.12, 1, 0.02], front: [-0.62, 0.05, 0.78], k: 1.02, cell: 0.024, ...BABY, girth: 0.9, look: [-0.78, -0.62, 0.62], handR: [0.29, 0.34, 0.25], elbowR: [0.1, -0.5, 1], palmR: { palm: [-0.5, 0, -0.8], dir: [-1, 0.16, 0.45], curl: 0.35, spread: 0.45 }, handL: [0.52, 0.3, -0.3], elbowL: [1, -0.2, -0.4], footL: [0.66, -0.6, 0.0], footR: [0.52, -0.6, 0.1] }, (q) => babyHead(s, add(q.j.head, mul(q.j.headUp, -0.01)), q.j.headUp, q.j.look, 0.14, 3));
  }, 0.024);
  // mantle from its hips to the foot of the pier, in long folds
  throwOver(s, [[[0.36, 0.02, 0.26], [0.4, -0.35, 0.35], [0.4, -0.8, 0.34], [0.4, -1.25, 0.34]], [[0.58, 0.0, 0.3], [0.6, -0.35, 0.38], [0.6, -0.8, 0.36], [0.6, -1.25, 0.36]], [[0.84, -0.02, 0.16], [0.84, -0.35, 0.24], [0.82, -0.8, 0.22], [0.82, -1.25, 0.22]], [[0.86, -0.04, -0.12], [0.88, -0.35, -0.14], [0.86, -0.8, -0.16], [0.86, -1.25, -0.16]]], { folds: 7, amp: 0.034, thick: 0.05, seed: 11 }, 0.02);
  s.piece(() => s.slab([0.6, -0.68, 0.06], [0.42, 1.14, 0.44], 0.1, { k: 0.02 }), 0.04);
  // leaves and fruit spilling over the coping and hanging before the pier
  s.piece(() => {
    for (let i = 0; i < 17; i++) { const t = i / 16, a = -0.55 + 0.95 * t; blade(s, [a, 0.13 - 0.05 * Math.abs(a + 0.1) + 0.04 * h(i), 0.24 + 0.05 * h(i, 1)], [-0.25 + 0.6 * h(i, 2), -0.75 - 0.3 * h(i, 3), 0.7], [0, 0.65, 0.75], 0.2 + 0.05 * h(i, 4), 0.15, { t: 0.026, bend: 0.35 }); }
    for (const [x, y, z, r] of [[0.02, 0.06, 0.4, 0.05], [0.1, 0.0, 0.42, 0.045], [0.04, -0.03, 0.42, 0.04], [0.14, 0.08, 0.38, 0.042], [0.19, 0.17, 0.32, 0.085]]) s.ball([x, y, z], r, { k: 0.006 });
    const P: V3[] = [[0.2, 0.06, 0.36], [0.27, -0.2, 0.42], [0.28, -0.55, 0.4], [0.31, -0.9, 0.38], [0.29, -1.22, 0.37]], c = spline(P, 6); s.tube(c, c.map((_, i) => 0.05 - 0.0009 * i), { k: 0.01 });
    for (let i = 0; i < 22; i++) { const q = c[Math.min(c.length - 1, Math.floor((i / 22) * c.length))], e = i % 3 - 1; if (i % 5 === 4) { for (let k = 0; k < 4; k++) s.ball(add(q, [0.03 * Math.cos(k * 1.7), -0.025 * k, 0.06]), 0.028, { k: 0.004 }); continue; } blade(s, add(q, [e * 0.03, 0, 0.03]), [e * 0.75, -0.9, 0.25], [e * 0.35, 0.25, 1], 0.17 + 0.05 * h(i, 5), 0.11, { t: 0.024, bend: 0.25 }); }
  }, 0.0185);
}

/* ------------------------------------------------------------- children on the granite pier */
/** cloth of the portal: it runs down like water in angular steps, of unequal length */
function rivulets(s: Sculpt, x0: number, x1: number, n: number, y: (u: number) => number, z: (y: number) => number, len: (i: number) => number, seed = 1) {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, w = ((x1 - x0) / n) * (0.55 + 0.35 * h(i, seed)), a = y(u), l = len(i);
    const m = 2 + Math.floor(3 * h(i, seed + 1)); let top = a;
    for (let k = 0; k < m; k++) { const b = top - (l / m) * (0.7 + 0.6 * h(i * 7 + k, seed + 2)), X = x + (h(i * 5 + k, seed + 3) - 0.5) * w * 0.7, W = w * (1 - 0.16 * k) * (0.75 + 0.4 * h(i * 3 + k, seed + 4)); s.slab([X, (top + b) / 2, z((top + b) / 2) + 0.004 * (k % 2)], [W, top - b + 0.02, 0.055 - 0.007 * k], 0.012, { k: 0.007 }); top = b; }
  }
}
function putti(s: Sculpt) {
  s.tone = GR; s.nearTris = 40000; s.farTris = 1700;
  // shell behind their heads, its rays in two rings
  s.piece(() => {
    const c: V3 = [0.36, 0.45, 0.0]; s.ell(c, [0.33, 0.37, 0.09], { k: 0.01 });
    s.tube(Array.from({ length: 29 }, (_, i): V3 => { const a = (i / 28) * TAU; return [c[0] + Math.sin(a) * 0.25, c[1] + Math.cos(a) * 0.29, 0.085]; }), 0.02, { k: 0.01 });
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, P = (r: number, z: number): V3 => [c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r * 1.1, z]; s.tube([P(0.27, 0.075), P(0.31, 0.06)], [0.022, 0.03], { k: 0.01 }); s.tube([P(0.13, 0.1), P(0.23, 0.09)], [0.014, 0.022], { k: 0.007 }); }
  }, 0.019);
  // ledge and the head of the volute under them
  s.piece(() => {
    s.slab([0.02, -0.05, 0.16], [1.02, 0.1, 0.5], 0.012, { k: 0.004 }); s.slab([0.02, -0.14, 0.13], [0.94, 0.08, 0.44], 0.02, { k: 0.01 });
    s.slab([0.02, -0.4, 0.06], [0.94, 0.6, 0.36], 0.01, { k: 0.01 }); s.slab([0.02, -0.82, 0.12], [0.94, 0.42, 0.44], 0.01, { k: 0.01 });
    s.sheet([-0.47, -0.2, 0.05, 0.3, 0.5].map((x) => [[-0.14, 0.27], [-0.35, 0.26], [-0.6, 0.3], [-0.82, 0.42], [-1.0, 0.6]].map(([y, z]): V3 => [x, y, z - 0.05])), 0.1, { k: 0.01 });
    for (const x of [-0.45, 0.48]) s.tube(spline([[x, -0.15, 0.25], [x, -0.36, 0.25], [x, -0.6, 0.29], [x, -0.82, 0.41], [x, -1.0, 0.59]], 4), 0.034, { k: 0.01 });
  }, 0.024);
  const kid = { ...BABY, girth: 0.95 } as const;
  // the taller one looks out, wrapped in the wet cloth; the other lays its head against it with folded arm
  s.piece(() => {
    pose(s, { ...kid, p: [-0.05, 0.25, 0.13], up: [0.04, 1, 0.16], front: [-0.1, 0, 1], k: 0.98, cell: 0.024, look: [-0.05, -0.12, 1], handL: [0.1, 0.36, 0.36], elbowL: [0.6, -0.7, 0.5], fistL: true, handR: [-0.3, 0.35, 0.3], elbowR: [-1, -0.2, 0.4], footL: [0.02, -0.35, 0.05], footR: [-0.14, -0.35, 0.05] }, (q) => babyHead(s, add(q.j.head, mul(q.j.headUp, -0.03)), q.j.headUp, q.j.look, 0.142, 2, 0.6));
    pose(s, { ...kid, p: [0.27, 0.2, 0.15], up: [-0.1, 1, 0.14], front: [0.25, 0, 1], k: 0.95, cell: 0.024, look: [0.02, -0.28, 1], handL: [0.06, 0.56, 0.36], elbowL: [1, -0.1, 0.6], fistL: true, handR: [0.06, 0.3, 0.38], elbowR: [-0.6, -0.8, 0.6], footL: [0.34, -0.38, 0.05], footR: [0.18, -0.38, 0.05] }, (q) => babyHead(s, add(q.j.head, mul(q.j.headUp, -0.03)), q.j.headUp, q.j.look, 0.136, 5, 0.6));
  }, 0.024);
  // cloth from the shoulder of the first over its arm to the ledge, and on in drops down the volute
  throwOver(s, [[[-0.36, 0.62, 0.08], [-0.44, 0.4, 0.2], [-0.46, 0.2, 0.28], [-0.45, 0.02, 0.32]], [[-0.24, 0.72, 0.13], [-0.32, 0.5, 0.31], [-0.33, 0.24, 0.38], [-0.32, 0.02, 0.4]], [[-0.1, 0.68, 0.27], [-0.17, 0.48, 0.36], [-0.17, 0.24, 0.4], [-0.16, 0.02, 0.42]], [[0.05, 0.62, 0.3], [0.0, 0.46, 0.37], [-0.02, 0.22, 0.4], [-0.02, 0.02, 0.41]], [[0.13, 0.57, 0.3], [0.1, 0.4, 0.35], [0.1, 0.2, 0.39], [0.1, 0.02, 0.4]]], { folds: 7, amp: 0.03, thick: 0.05, seed: 6 }, 0.0175);
  s.piece(() => { s.slab([-0.03, 0.14, 0.17], [0.84, 0.32, 0.38], 0.05, { k: 0.03 }); s.slab([0.3, 0.1, 0.18], [0.3, 0.2, 0.44], 0.02, { k: 0.01 }); }, 0.03);
  s.piece(() => {
    rivulets(s, -0.44, 0.1, 6, (u) => 0.5 - 0.3 * Math.abs(u - 0.4), (y) => 0.415 - 0.12 * Math.max(0, y - 0.1), (i) => 0.34 + 0.2 * h(i, 9), 3);
    rivulets(s, -0.46, 0.5, 11, () => 0.03, (y) => (y > -0.1 ? 0.405 : y > -0.18 ? 0.345 : 0.27), (i) => 0.16 + 0.34 * h(i, 8), 5); s.slab([0.0, -0.93, 0.5], [0.84, 0.2, 0.2], 0.05, { k: 0.02 }); rivulets(s, -0.4, 0.42, 7, () => -0.84, () => 0.6, (i) => 0.14 + 0.1 * h(i, 4), 11);
    rivulets(s, 0.14, 0.44, 4, () => 0.22, () => 0.4, (i) => 0.14 + 0.1 * h(i, 9), 7);
    for (let i = 0; i < 4; i++) fruits(s, [[-0.47 + 0.02 * i, 0.5 - i * 0.05, 0.2], [-0.5, 0.36 - i * 0.05, 0.26], [-0.46, 0.2 - i * 0.03, 0.3]], () => 0.05, { n: 5, seed: i });
  }, 0.0185);
}

/* ------------------------------------------------------------- herm among leaves */
function herm(s: Sculpt) {
  s.tone = '#d9ceb4'; s.nearTris = 52000; s.farTris = 2200;
  const W = 0.98, D = 0.78, hs = [0.0, 0.42, 0.86, 1.3, 1.74, 2.16, 2.36];
  for (let i = 0; i + 1 < hs.length; i++) { const a = hs[i], b = hs[i + 1], P = (g: number): V2[] => [[-W / 2 + g, 0 - g], [W / 2 - g, 0 - g], [W / 2 - g, -D + g], [-W / 2 + g, -D + g]]; s.frustum(P(0), P(0), a, b - 0.012); s.frustum(P(0.008), P(0.008), b - 0.012, b, '#9d937d'); }
  // corner block with its moulding at her raised arm, the rough head of the pillar
  s.piece(() => { s.slab([0.36, 2.46, -0.2], [0.3, 0.2, 0.46], 0.01, { k: 0.006 }); s.slab([0.365, 2.4, -0.2], [0.33, 0.04, 0.5], 0.01, { k: 0.006 }); s.slab([0.36, 2.55, -0.2], [0.34, 0.03, 0.5], 0.008, { k: 0.006 }); s.slab([0, 2.7, -0.46], [0.94, 0.72, 0.56], 0.05, { k: 0.02 }); s.ell([0, 2.95, -0.32], [0.5, 0.36, 0.3], { k: 0.05 }); }, 0.03);
  // she stands before the pillar, half within it; face lifted
  const k = 1.27, y0 = 0.72, z0 = -0.05, I = (p: V3): V3 => [(p[0] - 0.02) / k, (p[1] - y0) / k, (p[2] - z0) / k];
  s.at({ pos: [0.02, y0, z0], scale: k }, () => figure(s, 0.024, {
    dress: 'nude', female: true, muscle: 0, girth: 1.0, hair: 'wavy', headScale: 1.1, neck: 0.02, lean: 5, twist: 0, side: 2, head: { yaw: -2, pitch: -22, tilt: -4 },
    footL: [0.085, 0.07, 0.02], footR: [-0.085, 0.07, 0.04], kneeR: [0, 0, 1],
    handL: I([0.3, 2.86, 0.1]), elbowL: [1, -0.5, 0.2], palmL: { palm: [-0.3, 0, 1], dir: [0.12, 1, 0], curl: 0.3, spread: 0.4 },
    handR: I([-0.41, 2.28, 0.14]), elbowR: [-1, -0.1, 0.1], palmR: { palm: [0.15, 0, -1], dir: [0.2, -1, 0.12], curl: 0.35, spread: 0.45 },
    traits: { nose: 1.05, lips: 1.1, jaw: 0.86, brow: 0.75, hollow: -0.3 },
  }, (c) => {
    const { j, T, F } = c, H = headOf(c);
    gown(c, 0.024, { hem: 0.02, wide: 0.78, folds: 17, amp: 0.026, seed: 9, top: 0.5 });
    // small pleats falling from the round neck
    fine(s, 0.017, () => { for (let i = -7; i <= 7; i++) { const x = i * 0.017; strand(s, [T(x * 0.9, 0.52 - 0.012 * Math.abs(i) * 0.3, 0.075), F(x * 1.5, 0.42, 0.004), F(x * 1.8, 0.25, 0.004), F(x * 1.8, 0.05, 0.0)], [0.005, 0.009, 0.01, 0.004], { k: 0.012 }); } });
    folds(s, [0, 1, 2, 3, 4, 5].map((i) => { const x = -0.13 + i * 0.052; return [[x, 0.9, 0.17], [x * 1.05 + 0.01, 0.6, 0.18], [x * 1.1, 0.32, 0.19], [x * 1.2, 0.05, 0.19]] as V3[]; }), 0.017);
    // wide sleeves: the cloth hangs from both forearms
    for (const [A, B, HH, e] of [[j.shoulderL, j.elbowL, j.handL, 1], [j.shoulderR, j.elbowR, j.handR, -1]] as [V3, V3, V3, number][]) { s.limb(lerp(A, B, 0.03), lerp(A, B, 0.95), 0.07, 0.085, { k: 0.02, folds: { n: 7, amp: 0.013, twist: 0.6 } }); void HH; void e; }
    // hair parted in the middle, a ribbon, a bunch of round fruit at each ear
    s.detail(() => {
      for (const e of SIDES) { for (let i = 0; i < 16; i++) { const y = 1 - (i + 0.5) / 8, a = i * 2.4, q = Math.sqrt(1 - y * y); s.ball(H(e * 0.112 + Math.sin(a) * q * 0.03, -0.03 + y * 0.042, 0.035 + Math.cos(a) * q * 0.03), 0.0135, { k: 0.003 }); } }
      strand(s, [H(-0.1, 0.05, 0.02), H(-0.06, 0.085, 0.075), H(0, 0.1, 0.092), H(0.06, 0.085, 0.075), H(0.1, 0.05, 0.02)], 0.0085, { k: 0.004, squash: [H.u, 1.3] });
    }, 0.0078 * k, 0.8);
  }));
  // cloth over the ledge at her left, over the arm at her right
  throwOver(s, [[[0.12, 2.56, 0.12], [0.13, 2.4, 0.17], [0.12, 2.25, 0.16]], [[0.22, 2.6, 0.12], [0.24, 2.42, 0.19], [0.23, 1.95, 0.14]], [[0.32, 2.6, 0.08], [0.33, 2.4, 0.13], [0.31, 1.7, 0.08]]], { folds: 3, amp: 0.026, thick: 0.035, seed: 5 }, 0.017);
  throwOver(s, [[[-0.42, 2.5, 0.05], [-0.44, 2.25, 0.09], [-0.42, 1.98, 0.04]], [[-0.34, 2.56, 0.12], [-0.34, 2.25, 0.16], [-0.32, 1.85, 0.08]], [[-0.24, 2.54, 0.14], [-0.25, 2.2, 0.17], [-0.25, 1.62, 0.1]]], { folds: 4, amp: 0.026, thick: 0.035, seed: 8 }, 0.017);
  s.piece(() => {
    // her robe and mantle melt into the pillar: long flat folds left and right, stone left standing at the feet, lower ends of the cloth
    bows(s, [[[-0.3, 1.9, 0.0], [-0.29, 1.4, 0.015], [-0.26, 0.86, 0.0]], [[-0.24, 1.7, 0.02], [-0.225, 1.3, 0.04], [-0.24, 0.8, 0.02]], [[0.27, 1.75, 0.0], [0.27, 1.3, 0.02], [0.24, 0.84, 0.0]], [[0.21, 1.6, 0.03], [0.21, 1.2, 0.04], [0.19, 0.8, 0.03]]], 0.022, 0.02);
    s.ell([-0.12, 0.73, 0.06], [0.07, 0.05, 0.07], { k: 0.01, bump: { size: 0.04, amp: 0.004 } });
    bows(s, [[[-0.2, 0.7, 0.03], [-0.19, 0.45, 0.04], [-0.13, 0.17, 0.01]], [[0.16, 0.7, 0.05], [0.12, 0.5, 0.06], [0.16, 0.32, 0.03]], [[0.23, 0.68, 0.04], [0.24, 0.5, 0.05], [0.2, 0.36, 0.02]], [[0.04, 0.68, 0.05], [0.07, 0.5, 0.06], [0.05, 0.33, 0.02]]], 0.016, 0.018);
  }, 0.022);
  over(s, [[[-0.26, 0.8, 0.06], [-0.1, 0.8, 0.12], [0.06, 0.8, 0.13], [0.26, 0.8, 0.06]], [[-0.24, 0.55, 0.03], [-0.09, 0.55, 0.07], [0.07, 0.55, 0.08], [0.27, 0.55, 0.04]], [[-0.17, 0.16, 0.0], [-0.08, 0.2, 0.03], [0.09, 0.32, 0.05], [0.24, 0.36, 0.02]]], { folds: 7, amp: 0.024, thick: 0.04, seed: 3 }, 0.017);
  // arch of large leaves round her head
  s.piece(() => {
    const c: V3 = [0.02, 2.72, 0.02]; let n = 0;
    for (const [r, m, z] of [[0.25, 10, -0.12], [0.33, 15, -0.05], [0.4, 17, -0.12]] as [number, number, number][]) for (let i = 0; i < m; i++) { const a = -2.0 + (i / (m - 1)) * 4.0 + 0.1 * (h(n, 2) - 0.5), P: V3 = [c[0] + Math.sin(a) * r * 1.04, c[1] + Math.cos(a) * r * 0.95 + 0.08, c[2] + z]; n++; if (r < 0.35 && a > 0.9 && a < 1.7) continue; blade(s, P, [Math.sin(a) + 1.1 * (h(n) - 0.5), Math.cos(a) + 1.1 * (h(n, 1) - 0.5), 0.35], [Math.sin(a) * 0.3, 0.1, 1], 0.16 + 0.05 * h(n, 3), 0.135 + 0.03 * h(n, 4), { t: 0.024, bend: 0.35 }); }
    for (const a of [-1.3, -0.6, 0.1, 0.75, 1.35]) s.tube(spline([[c[0] + Math.sin(a) * 0.22, c[1] + Math.cos(a) * 0.22, 0], [c[0] + Math.sin(a + 0.1) * 0.36, c[1] + Math.cos(a + 0.1) * 0.36, 0.06], [c[0] + Math.sin(a) * 0.42, c[1] + Math.cos(a) * 0.42, 0.03]], 3), 0.016, { k: 0.006 });
    // leaves falling at both sides, twig at her left knee
    for (const [x, y, dx, dy] of [[-0.44, 2.72, -0.5, -0.8], [-0.36, 2.66, 0.2, -1], [-0.46, 2.6, -0.2, -1], [-0.28, 2.62, 0.5, -0.9], [0.46, 2.74, 0.4, -0.9], [0.42, 2.66, -0.1, -1], [0.47, 2.62, 0.3, -1]]) blade(s, [x, y, 0.06], [dx, dy, 0.25], [0, 0.2, 1], 0.2, 0.13, { t: 0.024 });
    s.tube(spline([[0.24, 1.1, 0.02], [0.28, 1.28, 0.04], [0.31, 1.46, 0.04]], 3), 0.014, { k: 0.006 });
    for (const [x, y, dx, dy] of [[0.23, 1.16, 1, 0.12], [0.25, 1.26, 0.9, 0.5], [0.25, 1.28, -0.9, 0.45], [0.27, 1.36, 0.8, 0.8], [0.27, 1.4, -0.5, 1], [0.29, 1.46, 0.35, 1]]) blade(s, [x, y, 0.045], [dx, dy, 0.18], [0, 0, 1], 0.17, 0.095, { t: 0.02 });
  }, 0.0185);
}

/* ------------------------------------------------------------- mask on the keystone */
function mask(s: Sculpt) {
  s.tone = L; s.nearTris = 15000; s.farTris = 500;
  s.frustum([[-0.23, 0.14], [0.23, 0.14], [0.23, -0.02], [-0.23, -0.02]], [[-0.4, 0.2], [0.4, 0.2], [0.4, -0.02], [-0.4, -0.02]], 0, 1.05);
  s.piece(() => {
    s.ell([0, 0.56, 0.09], [0.31, 0.4, 0.15], { k: 0.03 }); catFace(s, [0, 0.55, 0.08], -4, 8, 0.8, { male: true, open: 0.3 });
    // shaggy locks: parted over the brow, thrown out and down at both sides
    for (let q = 2; q >= 0; q--) for (let i = 0; i < 15; i++) {
      const a = -2.35 + ((i + 0.5 * (q % 2)) / 14.5) * 4.7, R0 = 0.13 + 0.05 * q, x = Math.sin(a), y = Math.cos(a), w = i % 2 ? 1 : -1, z = 0.235 - 0.05 * q, l = 0.1 + 0.03 * Math.abs(x), P = (t: number, c: number): V3 => [x * (R0 + l * t) + c * y * w * 0.03, 0.57 + y * (R0 + l * t) * 1.12 - c * x * w * 0.03 - 0.1 * t * t * Math.abs(x), z + 0.035 * Math.sin(t * 2.6)];
      s.tube(spline([P(0, 0), P(0.35, 0.9), P(0.7, 0.5), P(1, -0.8), P(0.9, -1.6)], 3), [0.016, 0.021, 0.025, 0.028, 0.029, 0.029, 0.028, 0.026, 0.023, 0.02, 0.016, 0.013, 0.009], { k: 0.003 });
    }
    for (let i = -4; i <= 4; i++) { const l = 0.2 + 0.07 * h(i + 5); s.tube(spline([[i * 0.042, 0.4, 0.27], [i * 0.04 + 0.01, 0.27, 0.27], [i * 0.037, 0.36 - l, 0.22]], 3), [0.022, 0.026, 0.026, 0.025, 0.022, 0.018, 0.012], { k: 0.007 }); }
  }, 0.0125);
}

void add; void cable; void leaf; void plate; void crisp;
const Z = { place: 'Stadtpark', artist: 'Workshop of Friedrich Ohmann', year: '1906', fixed: true, photo: 'wienfluss' };
export default works(
  { ...Z, id: 'wienportal-vase', name: 'Vase with a child', about: 'One of the vases on the walls where the Wien comes out of its tunnel.', x: 650.9, z: 358.6, y: 1.25, facing: 105, also: [{ x: 673.9, z: 328.1, y: 0.8, facing: 50 }, { x: 676, z: 381, y: 1.25, facing: 308 }, { x: 702, z: 349.3, y: 1.25, facing: 308 }], build: vase },
  { ...Z, id: 'wienportal-kinder', name: 'Children under a shell', about: 'Granite group on the pier at the mouth of the tunnel of the Wien; the cloth runs down like water.', x: 650.15, z: 367.08, y: -1.5, facing: 32.7, also: [{ x: 671.66, z: 379.81, y: -1.5, facing: 40.8 }], build: putti },
  { ...Z, id: 'wienportal-herme', name: 'Herm among leaves', about: 'Pillar of the portal of the Wien, carved from its courses.', x: 652.8, z: 394.6, y: 0.2, facing: 335, build: herm },
  { ...Z, id: 'wienportal-maske', name: 'Mask on a keystone', about: 'Over the barred window in the foot of the pavilion.', x: 647.45, z: 364.05, y: -0.86, facing: 128, wall: 'wienfluss', also: [{ x: 672.85, z: 384.2, y: -0.86, facing: 308 }], build: mask },
);
