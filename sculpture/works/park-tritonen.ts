import { add, cross, dot, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { cling } from './equestrian.ts';
import { D2R, SIDES, TAU, headOf, pose, ring2, rock, veil, type V2 } from './park-lib.ts';

/** The four round pools of the Maria-Theresien-Platz with their groups of tritons and naiads in white marble. */
const M = '#eceae4', R = '#8d8577';
/** ribbed scallop: hinge h, direction d to the middle of the rim, n = the hollow side; deep = depth of the bowl, ruff = how far the rim waves */
export function scallop(s: Sculpt, h: V3, d0: V3, n0: V3, l: number, o: { open?: number; ribs?: number; deep?: number; ruff?: number; t?: number; long?: number } = {}) {
  const d = norm(d0), x = norm(cross(d, n0)), n = cross(x, d), A = (o.open ?? 70) * D2R, N = o.ribs ?? 9, C = N * 6 + 1, dp = o.deep ?? 0.25, rf = o.ruff ?? 0.05;
  const rows = [0.04, 0.16, 0.32, 0.48, 0.64, 0.78, 0.9, 1].map((t) => Array.from({ length: C }, (_, i): V3 => {
    const u = (i / (C - 1)) * 2 - 1, a = u * A, e = 1 - 0.1 * u * u, w = Math.cos((i / 6) * TAU), r = l * t * e * (1 + 0.035 * w * t ** 3) * (1 + ((o.long ?? 1) - 1) * Math.cos(a) ** 2);
    const bowl = dp * l * (-Math.sin(Math.min(1, t * 0.92) * Math.PI) * 0.75 * (1 - 0.35 * u * u) + 0.5 * u * u * t);
    return add(h, add(add(mul(d, Math.cos(a) * r), mul(x, Math.sin(a) * r)), mul(n, bowl + rf * l * w * t ** 1.6)));
  }));
  s.sheet(rows, o.t ?? 0.03, { k: 0.006 });
  for (const q of SIDES) s.tube([add(h, mul(x, q * l * 0.13)), h, add(h, mul(d, l * 0.12))], [l * 0.03, l * 0.07, l * 0.05], { k: 0.02 });
}
/** fish tail along points with radii; scales on the side `up`, crest of little fins, leafy fin at the end */
export function tail(s: Sculpt, c0: V3[], r0: number[], up: V3, o: { crest?: V3; fin?: number; w?: number; cell?: number } = {}) {
  const c = spline(c0, 5), N = c.length - 1, rr = (i: number) => { const t = (i / N) * (r0.length - 1), k = Math.min(r0.length - 2, Math.floor(t)); return r0[k] + (r0[k + 1] - r0[k]) * (t - k); };
  s.tube(c, c.map((_, i) => rr(i)), { k: 0.05 });
  const F = (i: number, a: V3) => { const d = norm(sub(c[Math.min(N, i + 1)], c[Math.max(0, i - 1)])), y = norm(sub(a, mul(d, dot(a, d)))); return { d, y, x: cross(y, d) }; };
  s.detail(() => {
    for (let i = 3; i < N - 1; i++) { const { d, y, x } = F(i, up), r = rr(i), m = 9; for (let k = 0; k < m; k++) { const a = ((k + (i % 2) * 0.5) / m - 0.5) * 3.6, q = add(mul(y, Math.cos(a)), mul(x, Math.sin(a))), t = norm(add(d, mul(q, 0.18))), b = norm(cross(q, t)), w = r * 0.27; s.ell(add(c[i], mul(q, r * 0.97)), [w, w * 0.34, w * 1.25], { k: 0.004, basis: [b, cross(t, b), t] } as never); } }
    if (o.crest) for (let i = 2; i < N; i++) { const { d, y } = F(i, o.crest), r = rr(i), p = add(c[i], mul(y, r * 0.93)); s.tube([p, add(p, add(mul(y, r * 0.3), mul(d, r * 0.35))), add(p, add(mul(y, r * 0.34), mul(d, r * 0.8)))], [r * 0.2, r * 0.15, r * 0.05], { k: 0.01 }); }
  }, o.cell ?? 0.016, 0.8);
  // two lobes of the tail fin
  const { d, x } = F(N, up), e = c[N], L = o.fin ?? 0.26;
  for (const q of SIDES) for (let k = 0; k < 4; k++) { const a = q * (0.25 + k * 0.28); const v = add(mul(d, Math.cos(a)), mul(x, Math.sin(a))); s.tube([e, add(e, mul(v, L * 0.55)), add(add(e, mul(v, L)), mul(x, q * L * 0.12))], [L * 0.1, L * 0.12, L * 0.03], { k: 0.012 }); }
}
/** reed blade */
const reed = (s: Sculpt, p: V3, d: V3, l: number, w: number, bend: V3 = [0, -0.2, 0]) => { const x = norm(cross(d, [0.3, 0.1, 1])), n = norm(d); s.sheet([0, 0.35, 0.7, 1].map((t) => [-1, 0, 1].map((q) => add(p, add(add(mul(n, t * l), mul(bend, t * t * l)), add(mul(x, q * w * 0.5 * [0.7, 1, 0.75, 0.1][Math.round(t * 3)]), mul(cross(x, n), Math.abs(q) * w * 0.18)))))), 0.017, { k: 0.004 }); };
/** thick fish with an open mouth, from the mouth back along points */
const fish = (s: Sculpt, c: V3[], r: number, up: V3) => { const p = spline(c, 4), N = p.length - 1; s.tube(p, p.map((_, i) => r * (0.62 + 0.9 * Math.sin(Math.min(1, i / N * 1.15 + 0.12) * Math.PI)) * (1 - 0.35 * (i / N))), { k: 0.015 }); const d = norm(sub(p[0], p[2])), x = norm(cross(up, d)), y = cross(d, x); for (const q of SIDES) s.tube([add(p[1], mul(y, q * r * 0.35)), add(p[0], add(mul(y, q * r * 0.62), mul(d, r * 0.5)))], [r * 0.6, r * 0.32], { k: 0.01 }); for (const q of SIDES) { const a = add(p[4], mul(x, q * r * 0.95)); s.sheet([[add(a, mul(y, r * 0.3)), add(a, mul(y, -r * 0.3))], [add(a, add(mul(x, q * r * 0.7), add(mul(d, -r * 0.7), mul(y, r * 0.75)))), add(a, add(mul(x, q * r * 0.6), add(mul(d, -r * 0.9), mul(y, -r * 0.35))))]], r * 0.16, { k: 0.006 }); s.tube([add(p[3], add(mul(x, q * r * 0.7), mul(y, r * 0.85))), add(p[3], add(mul(x, q * r * 1.06), mul(d, -r * 0.25))), add(p[3], add(mul(x, q * r * 0.7), mul(y, -r * 0.85)))], [r * 0.06, r * 0.12, r * 0.06], { k: 0.006 }); }
  s.limb(add(p[0], mul(d, r * 0.8)), p[0], r * 0.36, r * 0.2, { cut: true, k: 0.008 }); for (const q of SIDES) { s.ball(add(p[2], add(mul(x, q * r * 0.85), mul(y, r * 0.4))), r * 0.2, { k: 0.004 }); } const e = p[N], b = norm(sub(p[N], p[N - 2])); for (const q of SIDES) s.tube([e, add(e, add(mul(b, r * 0.9), mul(x, q * r * 1.0)))], [r * 0.45, r * 0.2], { k: 0.01 }); const f = p.slice(2, N - 1); s.tube(f.map((v) => add(v, mul(y, r * 0.98))), f.map((_, i) => r * (0.1 + 0.2 * Math.sin((i / (f.length - 1)) * Math.PI))), { k: 0.01 }); };
/** wreath of long leaves lying round the hair of a posed head */
const wreath = (s: Sculpt, H: (x: number, y: number, z: number) => V3, y = 0.075, r = 0.1, n = 11, l = 0.075) => { for (let i = 0; i < n * 2; i++) { const a = (Math.floor(i / 2) / n) * TAU, q = i % 2 ? 1 : -1, P = (b: number, h: number, k: number) => H(Math.sin(b) * r * k * 0.93, y + h - 0.025 * Math.cos(b), -0.012 + Math.cos(b) * r * k * 1.08); s.tube([P(a, q * 0.004, 1), P(a + (l / r) * 0.5, q * 0.02, 1.06), P(a + l / r, q * 0.026, 1.02)], [0.008, 0.016, 0.004], { k: 0.003 }); } };
/** hanging locks from points given in head space */
const locks = (s: Sculpt, H: (x: number, y: number, z: number) => V3, from: V3, to: V3[], n = 5, r = 0.012) => { for (let i = 0; i < n; i++) { const o: V3 = [Math.sin(i * 2.4) * 0.018, 0, Math.cos(i * 2.4) * 0.018]; const p = spline([H(from[0] + o[0], from[1], from[2] + o[2]), ...to.map((t, k): V3 => add(add(t, mul(o, 1.2)), [0.012 * Math.sin(k * 2 + i), 0, 0.012 * Math.cos(k * 2.3 + i)]))], 4); s.tube(p, p.map((_, k) => r * (1.2 - 0.8 * (k / (p.length - 1)) ** 2)), { k: 0.004 }); } };
const pool = (s: Sculpt) => {
  s.lathe([[3.9, -0.1], [3.9, 0.16], [3.86, 0.24], [3.78, 0.28], [3.62, 0.28], [3.55, 0.24], [3.52, 0.16], [3.52, -0.05]], '#dcd8cc', 72);
  s.lathe([[4.75, -0.05], [4.75, 0.05], [4.3, 0.06]], '#a89d8c', 24); s.lathe([[4.32, 0.02], [4.3, 0.065], [3.88, 0.09]], '#6f8a45', 48);
  s.water(ring2(3.54, 48), 0.13);
};

/** Edmund Hofmann von Aspernburg's group: triton with an oar holding a great shell before a naiad, a boy with a fish lying in the basin */
function hofmann(s: Sculpt) {
  s.nearTris = 138000; s.farTris = 12000; s.headFocus = 2.2 as never;
  pool(s);
  s.piece(() => { rock(s, [0.03, 0.2, 0.02], [1.12, 0.42, 0.92], { m: R, seed: 3, rough: 0.02, planes: 16 }); }, 0.05);
  s.tone = M;
  s.piece(() => {
    rock(s, [0.05, 0.6, 0.02], [0.92, 0.17, 0.78], { seed: 6, rough: 0.008, planes: 18, k: 0.03 }); rock(s, [0.36, 0.95, -0.12], [0.36, 0.52, 0.4], { seed: 2, rough: 0.012, k: 0.05 }); rock(s, [-0.48, 0.74, -0.34], [0.4, 0.32, 0.32], { seed: 5, rough: 0.012, k: 0.05 }); rock(s, [0.72, 0.72, 0.2], [0.32, 0.22, 0.4], { seed: 8, rough: 0.012, k: 0.04 });
  }, 0.04);
  // basin: a wide scallop below, waved lip toward the pool
  s.piece(() => scallop(s, [0.22, 0.66, 0.42], [-1, 0.2, 0.2], [0.1, 1, 0.15], 1.32, { open: 52, ribs: 8, deep: 0.2, ruff: 0.045, t: 0.05 }), 0.026);
  // the triton leans over, oar in the right hand, the left on the shell
  pose(s, { p: [0.36, 1.44, -0.02], up: [-0.2, 0.97, 0.03], front: [-1, -0.1, 0.12], look: [-0.86, -0.42, 0.22], k: 1.14, cell: 0.0165, muscle: 1.45, girth: 1.06, hair: 'curly', age: 0.3, lean: 6, headScale: 1.0,
    handL: [-0.17, 1.57, 0.36], elbowL: [0.1, -0.3, 1], palmL: { palm: [0.1, -1, 0], dir: [-0.8, -0.45, 0.2], curl: 0.45 }, handR: [-0.26, 2.05, -0.46], elbowR: [0.2, -0.6, -0.8], holdR: [-0.45, 0.85, -0.15], gripRadius: 0.035,
    footL: [0.2, 0.86, 0.5], kneeL: [-1, 0, 0.4], footR: [-0.2, 0.9, -0.05], kneeR: [-1, 0.4, -0.2] }, ({ j, L, D }) => {
    const H = headOf(j); s.piece(() => wreath(s, H, 0.07, 0.108, 9, 0.06), 0.0085);
    // the oar, a strap across the chest
    s.limb(add(j.gripR, mul(norm(D([-0.45, 0.85, -0.15])), 0.2)), L([0.16, 1.36, -0.24]), 0.033, 0.034, { k: 0.004 });
    s.detail(() => { const T = (a: number, y: number, z: number): V3 => add(j.pelvis, [a, y, z]); s.sheet(spline([T(0.16, 0.47, 0.03), T(0.1, 0.36, 0.17), T(-0.04, 0.2, 0.16), T(-0.16, 0.08, 0.06)], 4).map((p) => [add(p, [0.014, 0.014, 0]), add(p, [-0.014, -0.014, 0])]), 0.016, { k: 0.004 }); }, 0.012);
  });
  s.piece(() => {
    tail(s, [[0.38, 1.46, 0.08], [0.2, 1.32, 0.26], [0.04, 1.04, 0.4], [0.1, 0.8, 0.52], [0.34, 0.7, 0.55], [0.56, 0.76, 0.48], [0.64, 0.92, 0.36]], [0.185, 0.18, 0.165, 0.145, 0.115, 0.085, 0.05], [0.2, 0.3, 1], { crest: [-1, -0.2, 0.3], fin: 0.24 });
    tail(s, [[0.36, 1.46, -0.1], [0.12, 1.46, -0.16], [-0.14, 1.28, -0.08], [-0.27, 0.98, 0.04], [-0.36, 0.76, 0.02], [-0.62, 0.7, -0.1], [-0.86, 0.78, -0.12]], [0.185, 0.175, 0.155, 0.13, 0.11, 0.08, 0.045], [-0.5, 0.5, 0.8], { crest: [-0.6, 0.2, 0.9], fin: 0.22 });
    s.limb([0.42, 1.36, -0.02], [0.4, 1.56, -0.02], 0.2, 0.18, { k: 0.06 });
  }, 0.021);
  veil(s, [[[0.2, 1.62, 0.1], [0.32, 1.6, 0.2], [0.46, 1.58, 0.16]], [[0.1, 1.42, 0.34], [0.26, 1.42, 0.36], [0.46, 1.42, 0.26]], [[0.12, 1.24, 0.44], [0.24, 1.14, 0.44], [0.4, 1.02, 0.42]]], { folds: 5, amp: 0.05, seed: 3 }, 0.024);
  // shell under his hand
  s.piece(() => scallop(s, [-0.06, 1.12, 0.36], [-0.4, 0.86, 0.34], [-0.55, 0.35, -0.75], 0.47, { open: 80, ribs: 9, deep: 0.42, ruff: 0.075, t: 0.03 }), 0.019);
  // the naiad, right hand on the mouth of a sea shell, pearls in the left
  pose(s, { p: [-0.5, 1.06, -0.36], up: [0.08, 0.99, 0.06], front: [0.3, 0, 0.95], look: [0.55, -0.42, 0.72], k: 1.08, cell: 0.0165, female: true, dress: 'nude', hair: 'bun', headScale: 1.03, side: 2, age: 0.05, head: { tilt: 4 },
    handR: [-0.52, 1.16, 0.16], elbowR: [-1, -0.2, -0.2], palmR: { palm: [0, -1, 0.1], dir: [0.4, -0.5, 0.75], curl: 0.35 }, handL: [-0.03, 1.5, 0.0], elbowL: [0.4, -1, -0.5], palmL: { palm: [-0.2, 0.75, 0.5], dir: [0.9, 0.3, 0.2], curl: 0.55 },
    footR: [-1.0, 0.74, -0.36], kneeR: [-0.2, 0.4, 1], footL: [-0.92, 0.72, -0.12], kneeL: [0.1, 0.5, 1] }, ({ j, L }) => {
    const H = headOf(j); s.piece(() => { wreath(s, H, 0.07, 0.106, 10, 0.075); locks(s, H, [0.06, -0.06, -0.05], [L([-0.33, 1.72, -0.36]), L([-0.28, 1.6, -0.24]), L([-0.27, 1.5, -0.19])], 6); }, 0.0085);
    s.piece(() => { const p = spline([add(j.handL, [-0.07, 0.02, 0.0]), add(j.handL, [0.0, 0.035, 0.05]), add(j.handL, [0.05, -0.03, 0.1]), add(j.handL, [0.05, -0.12, 0.13])], 5); for (const q of p) s.ball(q, 0.014, { k: 0.002 }); }, 0.01);
  });
  veil(s, [[[-0.72, 1.18, -0.4], [-0.62, 1.2, -0.2], [-0.44, 1.2, -0.15], [-0.28, 1.18, -0.24]], [[-0.86, 1.1, -0.3], [-0.72, 1.12, 0.0], [-0.46, 1.12, 0.06], [-0.24, 1.08, -0.08]], [[-1.0, 0.92, -0.32], [-0.9, 0.86, 0.02], [-0.6, 0.86, 0.14], [-0.3, 0.86, 0.08]], [[-1.04, 0.7, -0.34], [-0.94, 0.64, 0.02], [-0.64, 0.64, 0.16], [-0.34, 0.64, 0.1]]], { folds: 9, amp: 0.05, seed: 6, top: 0.7 }, 0.024);
  s.piece(() => { const m: V3 = [-0.62, 0.98, 0.24], a: V3 = norm([-0.75, 0.05, 0.66]); s.tube([add(m, mul(a, -0.42)), add(m, mul(a, -0.2)), m], [0.05, 0.13, 0.19], { k: 0.02 }); s.ring(m, 0.18, 0.035, a, { k: 0.02 }); s.limb(add(m, mul(a, 0.08)), add(m, mul(a, -0.2)), 0.145, 0.08, { cut: true, k: 0.01 }); }, 0.02);
  // boy on his belly with a fish
  pose(s, { child: true, p: [-0.12, 0.83, 0.66], up: [-0.9, 0.42, 0.05], front: [-0.2, -0.9, 0.15], look: [-0.9, 0.12, 0.3], k: 0.84, cell: 0.0155, hair: 'curly', girth: 1.02, lean: -10,
    handR: [-0.6, 0.92, 0.64], elbowR: [0, -1, -0.5], handL: [-0.52, 0.88, 0.82], elbowL: [0.4, -0.8, 0.6], footL: [0.24, 0.75, 0.72], footR: [0.22, 0.77, 0.58], kneeL: [0, -1, 0.1], kneeR: [0, -1, 0] });
  s.piece(() => fish(s, [[-0.78, 1.1, 0.78], [-0.66, 1.0, 0.76], [-0.54, 0.9, 0.73], [-0.42, 0.82, 0.72]], 0.056, [0.4, 1, 0]), 0.013);
  // sea beast crawling up on the right, reeds, shells and a second boy at the back
  s.piece(() => {
    const b = spline([[0.36, 0.78, 0.46], [0.56, 0.84, 0.52], [0.74, 1.0, 0.5], [0.86, 1.16, 0.46]], 5); s.tube(b, b.map((_, i) => 0.075 + 0.03 * Math.sin((i / (b.length - 1)) * 3)), { k: 0.02, bump: { size: 0.03, amp: 0.004 } } as never); b.slice(3, -1).forEach((q) => s.limb(add(q, [-0.05, 0.05, 0]), add(q, [-0.12, 0.11, 0]), 0.03, 0.008, { k: 0.01 }));
    s.tube([[0.84, 1.12, 0.47], [0.91, 1.26, 0.47], [0.93, 1.34, 0.47]], [0.08, 0.055, 0.032], { k: 0.02 }); s.tube([[0.88, 1.08, 0.47], [0.98, 1.19, 0.48], [1.01, 1.27, 0.48]], [0.068, 0.045, 0.026], { k: 0.012 }); s.limb([0.97, 1.3, 0.48], [0.89, 1.16, 0.47], 0.03, 0.012, { cut: true, k: 0.006 });
    for (const q of [0.4, 0.55]) s.ball([0.8 + 0.02 * q, 1.2, q], 0.028, { k: 0.008 });
    for (const [a, e, f] of [[[0.66, 0.9, 0.6], [0.6, 0.74, 0.76], [0.52, 0.66, 0.8]], [[0.78, 0.98, 0.42], [0.96, 0.82, 0.44], [0.96, 0.66, 0.5]]] as V3[][]) { s.tube([a, e, f], [0.055, 0.042, 0.034], { k: 0.015 }); for (const t of [-1, 0, 1]) s.limb(f, add(f, [t * 0.045, -0.03, 0.06]), 0.02, 0.01, { k: 0.006 }); }
  }, 0.0165);
  s.piece(() => { for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.05 + 0.02 * (i % 6); reed(s, [0.62 + Math.sin(a) * r * 1.5, 0.95, 0.12 + Math.cos(a) * r], norm([0.35 + 0.35 * Math.sin(a * 1.3), 1, 0.25 * Math.cos(a)]), 0.42 + 0.05 * (i % 5), 0.07, [0.3, -0.12, 0.1]); } for (let i = 0; i < 14; i++) { const a = -0.6 + i * 0.17; reed(s, [0.24 + i * 0.05, 0.62, 0.66 - 0.012 * i], norm([Math.sin(a * 2) * 0.7, 0.8, 0.6]), 0.2 + 0.03 * (i % 3), 0.09, [0, -0.5, 0.35]); } }, 0.017);
  s.piece(() => { const c: V3 = [0.6, 1.3, 0.24]; s.ell(c, [0.12, 0.17, 0.11], { k: 0.02 }); for (let i = 0; i < 14; i++) { const a = i * 2.4, y = -0.1 + 0.022 * i, r = 0.1 * Math.sqrt(1 - (y / 0.19) ** 2); s.limb(add(c, [Math.sin(a) * r, y, Math.cos(a) * r]), add(c, [Math.sin(a) * (r + 0.05), y + 0.035, Math.cos(a) * (r + 0.05)]), 0.026, 0.007, { k: 0.01 }); } s.tube([add(c, [0, -0.12, 0]), add(c, [0.06, -0.24, 0.04])], [0.06, 0.02], { k: 0.02 }); }, 0.0165);
  pose(s, { child: true, p: [0.64, 0.84, -0.3], up: [0.05, 0.98, 0.1], front: [0.75, 0, -0.6], look: [0.6, 0.1, -0.75], k: 0.92, cell: 0.0165, hair: 'curly', handL: [0.92, 1.1, -0.5], elbowL: [0.6, -0.5, 0.3], handR: [0.62, 1.08, -0.6], elbowR: [-0.6, -0.5, -0.3], footL: [0.98, 0.6, -0.28], footR: [0.72, 0.6, -0.7], kneeL: [0.8, 0.5, 0], kneeR: [0.1, 0.5, -0.8] }, () => {});
  s.piece(() => fish(s, [[0.94, 1.32, -0.66], [0.84, 1.2, -0.6], [0.74, 1.06, -0.52], [0.7, 0.9, -0.5]], 0.075, [0.5, 0.4, -0.7]), 0.015);
}
/** scaly body of a crocodile along points, a toothed crest on the back, jaws open at the first point */
function croc(s: Sculpt, c0: V3[], r0: number[], up: V3) {
  const c = spline(c0, 6), N = c.length - 1, rr = (i: number) => { const t = (i / N) * (r0.length - 1), k = Math.min(r0.length - 2, Math.floor(t)); return r0[k] + (r0[k + 1] - r0[k]) * (t - k); };
  s.tube(c, c.map((_, i) => rr(i)), { k: 0.02 });
  for (let i = 3; i < N; i++) { const d = norm(sub(c[Math.min(N, i + 1)], c[i - 1])), y = norm(sub(up, mul(d, dot(up, d)))), x = cross(y, d), r = rr(i); for (let k = -3; k <= 3; k++) { const a = k * 0.42 + (i % 2) * 0.21, q = add(mul(y, Math.cos(a)), mul(x, Math.sin(a))), b = Math.abs(k) < 2 ? 1.25 : 0.85; s.ell(add(c[i], mul(q, r * 0.97)), [r * 0.17, r * 0.17 * b, r * 0.24], { k: 0.004, basis: [cross(q, d), q, d] } as never); } }
  const d = norm(sub(c[0], c[2])), y = norm(sub(up, mul(d, dot(up, d)))), x = cross(y, d), r = r0[0], h = c[0];
  s.ell(h, [r * 1.1, r * 1.0, r * 1.2], { k: 0.02, basis: [x, y, d] } as never);
  for (const [g, w, l] of [[0.6, 0.95, 2.7], [-0.42, 0.85, 2.4]]) { const v = norm(add(d, mul(y, g))); s.tube([h, add(h, mul(v, r * l * 0.5)), add(h, mul(v, r * l))], [r * w, r * w * 0.8, r * 0.5], { k: 0.012 }); for (let i = 0; i < 6; i++) for (const q of SIDES) s.limb(add(h, add(mul(v, r * (1.1 + i * 0.36)), mul(x, q * r * (0.5 - i * 0.05)))), add(h, add(add(mul(v, r * (1.1 + i * 0.36)), mul(x, q * r * (0.48 - i * 0.05))), mul(y, -Math.sign(g) * r * 0.42))), r * 0.09, r * 0.02, { k: 0.003 }); }
  for (const q of SIDES) s.ball(add(h, add(mul(y, r * 0.95), mul(x, q * r * 0.62))), r * 0.3, { k: 0.006 });
}
/** turtle 0.55 m long on y=0 looking along +Z, head raised, mouth open */
function turtle(s: Sculpt) {
  s.piece(() => {
    const E = (a: number, b: number, k = 1): V3 => [Math.sin(a) * Math.cos(b) * 0.2 * k, 0.05 + Math.sin(b) * 0.15 * k, Math.cos(a) * Math.cos(b) * 0.25 * k];
    s.ell([0, 0.05, 0], [0.2, 0.15, 0.25], { k: 0.01 }); s.ell([0, 0.045, 0], [0.225, 0.035, 0.275], { k: 0.01 });
    const plate = (c: V3, r: number, n = 6) => { const m = norm([c[0] / 0.04, (c[1] - 0.05) / 0.0225, c[2] / 0.0625]), x = norm(cross([0, 0, 1], m)), y = cross(m, x); s.ell(c, [r, r * 0.92, 0.014], { k: 0.003, basis: [x, y, m] } as never); void n; };
    for (const t of [-1.0, -0.5, 0, 0.5, 1.0]) plate([0, 0.05 + 0.15 * Math.cos(t), 0.25 * Math.sin(t)], 0.052);
    for (const q of SIDES) { for (const t of [-0.9, -0.3, 0.3, 0.9]) plate(E(q * (Math.PI / 2 - t * 0.95), 0.72), 0.05); for (let i = 0; i < 9; i++) plate(E(q * (0.3 + i * 0.32), 0.18), 0.032); }
    s.tube([[0, 0.06, 0.22], [0, 0.11, 0.32], [0, 0.18, 0.37]], [0.055, 0.05, 0.045], { k: 0.02 }); s.ell([0, 0.2, 0.41], [0.05, 0.048, 0.07], { k: 0.012 }); s.tube([[0, 0.215, 0.44], [0, 0.215, 0.5]], [0.034, 0.018], { k: 0.01 }); s.tube([[0, 0.178, 0.44], [0, 0.165, 0.485]], [0.03, 0.017], { k: 0.01 }); s.limb([0, 0.195, 0.51], [0, 0.193, 0.43], 0.013, 0.006, { cut: true, k: 0.004 }); for (const q of SIDES) s.ball([q * 0.04, 0.222, 0.42], 0.013, { k: 0.003 });
    for (const q of SIDES) for (const z of [0.17, -0.18]) { const a: V3 = [q * 0.13, 0.04, z], b: V3 = [q * 0.27, -0.03, z + Math.sign(z) * 0.07]; s.limb(a, b, 0.055, 0.038, { k: 0.02 }); for (let t = -1; t < 2; t++) s.limb(b, add(b, [q * 0.045, -0.012, 0.03 * t]), 0.017, 0.007, { k: 0.006 }); }
    s.tube([[0, 0.03, -0.25], [0.02, 0.0, -0.34]], [0.03, 0.008], { k: 0.012 });
  }, 0.0135);
}
/** Hugo Haerdtl's group: a young triton seen from behind takes the hand of a reclining naiad; crocodile and turtle on the rocks */
function haerdtl(s: Sculpt) {
  s.nearTris = 138000; s.farTris = 12000; s.headFocus = 2.2 as never;
  pool(s);
  s.piece(() => { rock(s, [0.0, 0.18, 0.0], [1.14, 0.42, 0.98], { m: R, seed: 9, rough: 0.02, planes: 17 }); }, 0.05);
  s.tone = M;
  s.piece(() => {
    rock(s, [0, 0.62, 0.0], [1.02, 0.22, 0.88], { seed: 4, rough: 0.008, planes: 18, k: 0.03 }); rock(s, [0.42, 0.95, -0.05], [0.42, 0.42, 0.46], { seed: 2, rough: 0.012, k: 0.05 }); rock(s, [-0.32, 0.95, -0.12], [0.42, 0.44, 0.42], { seed: 6, rough: 0.012, k: 0.05 }); rock(s, [0.55, 0.72, 0.42], [0.44, 0.26, 0.38], { seed: 11, rough: 0.01, k: 0.03 }); rock(s, [-0.05, 0.74, 0.5], [0.4, 0.2, 0.32], { seed: 12, rough: 0.01, k: 0.03 }); rock(s, [-0.8, 0.72, -0.1], [0.22, 0.36, 0.26], { seed: 14, rough: 0.01, k: 0.03 });
    for (let i = 0; i < 7; i++) s.tube([[0.2 + i * 0.1, 0.98 - i * 0.02, 0.5], [0.3 + i * 0.09, 0.8, 0.68 + 0.02 * (i % 2)], [0.22 + i * 0.1, 0.58, 0.82 - i * 0.03]], [0.04, 0.05, 0.03], { k: 0.04 });
  }, 0.036);
  // the triton, his back turned, one leg drawn under him
  pose(s, { p: [0.38, 1.46, 0.0], up: [-0.14, 0.98, -0.08], front: [-0.82, 0, -0.5], look: [-0.9, -0.24, 0.12], k: 1.14, cell: 0.0165, muscle: 1.5, girth: 1.06, hair: 'curly', age: 0.25, headScale: 1.02, lean: 5,
    handL: [-0.24, 1.88, 0.14], elbowL: [0.1, -0.8, 0.8], palmL: { palm: [-0.2, -0.9, -0.2], dir: [-0.9, 0.1, -0.1], curl: 0.55 }, handR: [0.02, 1.52, -0.42], elbowR: [0.3, -0.4, -0.8],
    kneeL: [-1, 0.3, 0.35], footL: [0.52, 1.02, 0.42], kneeR: [-0.9, 0.2, -0.3], footR: [0.06, 0.98, -0.42], toes: 0 }, ({ j }) => {
    s.piece(() => { const E = add(j.elbowL, mul(sub(j.shoulderL, j.elbowL), 0.12)), d = norm(sub(j.shoulderL, j.elbowL)); s.ring(E, 0.062, 0.014, d, { k: 0.004 }); for (let i = 0; i < 12; i++) { const x = norm(cross(d, [0.3, 0.2, 1])), y = cross(d, x), a = (i / 12) * TAU; s.ball(add(E, add(mul(x, Math.cos(a) * 0.066), mul(y, Math.sin(a) * 0.066))), 0.017, { k: 0.003 }); } }, 0.0085);
    s.piece(() => { const H = headOf(j); for (let i = 0; i < 40; i++) { const a = i * 2.4, u = Math.sqrt((i + 0.5) / 40), v = u * 1.75, C = (k: number, o: number, e: number) => H(Math.sin(a + o) * Math.sin(v + e) * 0.09 * k, 0.03 + Math.cos(v + e) * 0.1 * k + (Math.cos(a) > 0.4 && v > 1 ? 0.045 : 0), -0.02 + Math.cos(a + o) * Math.sin(v + e) * 0.107 * k), p = C(0.95, 0, 0), e = C(1.27, 0.12, 0.1), f = C(1.2, 0.5, 0.42); s.tube([p, e, f], [0.02, 0.019, 0.007], { k: 0.004 }); } }, 0.0085);
  });
  // his fish tail behind, its fin standing up on the right
  s.piece(() => { tail(s, [[0.44, 1.42, -0.16], [0.62, 1.2, -0.24], [0.84, 0.92, -0.12], [0.96, 0.76, 0.12], [1.0, 0.92, 0.3], [0.9, 1.22, 0.24]], [0.17, 0.165, 0.14, 0.11, 0.08, 0.045], [0.7, 0.4, 0.4], { crest: [0.7, 0.6, -0.2], fin: 0.02 });
    s.sheet([[[0.86, 1.18, 0.22], [0.9, 1.2, 0.24], [0.96, 1.2, 0.24]], [[0.72, 1.42, 0.2], [0.86, 1.46, 0.26], [1.0, 1.44, 0.2]], [[0.78, 1.6, 0.12], [0.94, 1.62, 0.2], [1.1, 1.68, 0.12]], [[0.92, 1.68, 0.04], [1.02, 1.74, 0.1], [1.14, 1.78, 0.04]]], 0.032, { k: 0.01 }); for (let i = 0; i < 5; i++) s.tube([[0.88 + i * 0.015, 1.22, 0.25], [0.78 + i * 0.05, 1.45, 0.25], [0.84 + i * 0.065, 1.64 + i * 0.02, 0.16]], [0.018, 0.016, 0.008], { k: 0.006 }); }, 0.02);
  // the naiad leans back on her right arm, face to face with him
  pose(s, { p: [-0.36, 1.42, 0.04], up: [-0.42, 0.9, -0.04], front: [0.5, 0.2, 0.84], look: [0.96, 0.16, -0.08], k: 1.08, cell: 0.0165, female: true, dress: 'nude', hair: 'bun', headScale: 1.02, age: 0.02,
    handR: [-0.62, 1.05, 0.06], elbowR: [-0.8, 0, -0.4], palmR: { palm: [0, -1, 0], dir: [-0.3, -0.2, 0.9], curl: 0.2 }, handL: [-0.16, 1.82, 0.2], elbowL: [0.2, -0.8, -0.3], palmL: { palm: [0.2, -0.7, 0.4], dir: [0.8, -0.4, 0.3], curl: 0.5 },
    kneeR: [0.3, 0.6, 1], footR: [-0.08, 0.92, 0.5], kneeL: [0.7, 0.6, 0.7], footL: [0.12, 0.9, 0.34], toes: 6 }, ({ j }) => {
    const H = headOf(j); s.piece(() => { // ivy leaves and loose locks at the nape
      for (let i = 0; i < 15; i++) { const a = -2.2 + i * 0.31, c = H(Math.sin(a) * 0.098, 0.062 + 0.022 * (i % 3), -0.012 + Math.cos(a) * 0.106), o = H(Math.sin(a) * 0.12, 0.07 + 0.022 * (i % 3), -0.012 + Math.cos(a) * 0.13), n = norm(sub(o, c)), y = norm(sub(j.headUp, mul(n, dot(j.headUp, n)))), x = cross(y, n); for (let k = 0; k < 5; k++) { const b = -1.9 + k * 0.95 + i, L = k === 2 ? 0.034 : 0.024; s.limb(o, add(o, add(mul(x, Math.sin(b) * L), mul(y, Math.cos(b) * L))), 0.013, 0.005, { k: 0.004 }); } }
      locks(s, H, [0.02, -0.05, -0.1], [H(0.01, -0.1, -0.125), H(-0.02, -0.15, -0.11), H(0.01, -0.19, -0.12)], 5, 0.011);
    }, 0.0085);
  });
  veil(s, [[[-0.56, 1.46, 0.14], [-0.44, 1.56, 0.22], [-0.3, 1.58, 0.24], [-0.16, 1.55, 0.2], [-0.02, 1.52, 0.1]], [[-0.56, 1.3, 0.24], [-0.42, 1.44, 0.4], [-0.27, 1.38, 0.38], [-0.12, 1.46, 0.42], [0.04, 1.4, 0.28]], [[-0.52, 1.18, 0.3], [-0.36, 1.26, 0.52], [-0.22, 1.18, 0.4], [-0.08, 1.28, 0.52], [0.08, 1.24, 0.38]], [[-0.5, 1.04, 0.32], [-0.33, 1.04, 0.52], [-0.18, 1.0, 0.42], [-0.02, 1.06, 0.52], [0.12, 1.04, 0.42]], [[-0.46, 0.92, 0.3], [-0.3, 0.96, 0.48], [-0.16, 0.9, 0.42], [-0.02, 0.96, 0.5], [0.16, 0.88, 0.42]]], { folds: 7, amp: 0.075, seed: 6, top: 0.9, drift: 0.7 }, 0.022);
  veil(s, [[[0.0, 1.5, 0.22], [0.12, 1.46, 0.16]], [[0.08, 1.24, 0.36], [0.2, 1.2, 0.26]], [[0.08, 0.92, 0.46], [0.26, 0.92, 0.34]]], { folds: 5, amp: 0.07, seed: 2 }, 0.022);
  s.at({ pos: [0.5, 1.03, 0.26], ry: 78, rx: -6 }, () => turtle(s));
  s.piece(() => croc(s, [[-0.46, 1.12, 0.6], [-0.42, 0.94, 0.62], [-0.48, 0.78, 0.64], [-0.66, 0.7, 0.6], [-0.84, 0.76, 0.46], [-0.96, 0.7, 0.24], [-0.9, 0.62, 0.0]], [0.075, 0.1, 0.13, 0.13, 0.105, 0.07, 0.03], [-0.5, 0.6, 0.7]), 0.0145);
  s.piece(() => { for (const [a, e, f] of [[[-0.38, 0.88, 0.68], [-0.24, 0.8, 0.76], [-0.18, 0.7, 0.84]], [[-0.62, 0.7, 0.7], [-0.6, 0.62, 0.84], [-0.52, 0.56, 0.9]]] as V3[][]) { s.tube([a, e, f], [0.055, 0.042, 0.034], { k: 0.015 }); for (const t of [-1, 0, 1]) s.limb(f, add(f, [t * 0.04, -0.03, 0.05]), 0.018, 0.008, { k: 0.006 }); } }, 0.0165);
  s.piece(() => { for (let i = 0; i < 9; i++) reed(s, [-0.66 + 0.03 * i, 0.86, 0.3 + 0.03 * (i % 3)], norm([-0.5 + 0.09 * i, 1, 0.35]), 0.3 + 0.04 * (i % 3), 0.11, [-0.2, -0.3, 0.3]); }, 0.018);
}
/** group before the natural history museum: an old triton with an oar, a naiad reaching up to him, fishes spouting to three sides */
function elder(s: Sculpt) {
  s.nearTris = 138000; s.farTris = 12000; s.headFocus = 2.2 as never;
  pool(s);
  s.piece(() => { rock(s, [0.0, 0.18, 0.0], [1.12, 0.42, 1.0], { m: '#8a745c', seed: 13, rough: 0.02, planes: 17 }); }, 0.05);
  s.tone = M;
  s.piece(() => { rock(s, [0, 0.62, 0.0], [1.0, 0.22, 0.88], { seed: 5, rough: 0.008, planes: 18, k: 0.03 }); rock(s, [-0.28, 0.95, -0.16], [0.44, 0.5, 0.42], { seed: 3, rough: 0.012, k: 0.05 }); rock(s, [0.52, 0.86, -0.12], [0.4, 0.36, 0.42], { seed: 8, rough: 0.012, k: 0.05 }); rock(s, [0.1, 0.74, 0.42], [0.5, 0.24, 0.34], { seed: 10, rough: 0.01, k: 0.03 }); }, 0.036);
  // a great shell laps over the rim below his feet
  s.piece(() => { scallop(s, [-0.12, 0.94, 0.16], [-0.35, -0.1, 1], [0, 1, 0.1], 0.92, { open: 84, ribs: 10, deep: 0.16, ruff: 0.05, t: 0.05 }); }, 0.024);
  pose(s, { p: [-0.26, 1.46, -0.06], up: [-0.06, 0.99, 0.0], front: [0.86, 0, 0.42], look: [0.86, -0.3, 0.3], k: 1.16, cell: 0.0165, muscle: 1.45, girth: 1.1, hair: 'none', age: 0.85, headScale: 1.04,
    handR: [0.02, 1.84, 0.4], elbowR: [-0.6, -0.7, 0.5], holdR: [0.4, 0.92, -0.05], gripRadius: 0.03, handL: [0.02, 1.5, -0.46], elbowL: [-0.3, -0.4, -1], palmL: { palm: [0.3, 0, 1], dir: [0.4, -1, 0], curl: 0.35 },
    kneeR: [0.6, 0.5, 0.8], footR: [-0.2, 0.9, 0.5], kneeL: [1, 0.3, 0], footL: [0.16, 0.86, 0.14], toes: 14 }, ({ j, L }) => {
    const H = headOf(j);
    // long hair and beard in waves
    s.piece(() => {
      for (let i = 0; i < 15; i++) { const a = (i - 7) * 0.0105, l = 0.2 + 0.04 * Math.cos(i * 1.9) - 0.012 * Math.abs(i - 7), w = 0.012 * Math.sin(i * 2.1); const p = spline([H(a * 0.72, -0.066, 0.092 - Math.abs(a) * 0.5), H(a * 0.86 + w, -0.12, 0.112 - Math.abs(a) * 0.45), H(a * 0.8 - w, -0.12 - l * 0.45, 0.118 - Math.abs(a) * 0.4), H(a * 0.55 + w, -0.12 - l, 0.1)], 4); s.tube(p, p.map((_, k) => 0.0165 * (1 - 0.75 * (k / (p.length - 1)) ** 2)), { k: 0.004 }); }
      for (const q of SIDES) { const p = spline([H(q * 0.006, -0.048, 0.112), H(q * 0.03, -0.056, 0.112), H(q * 0.05, -0.085, 0.1), H(q * 0.052, -0.125, 0.1)], 4); s.tube(p, p.map((_, k) => 0.0125 * (1 - 0.6 * k / (p.length - 1))), { k: 0.004 }); }
      s.ell(H(0, 0.062, -0.042), [0.083, 0.075, 0.09], { k: 0.01 });
      for (let i = 0; i < 23; i++) { const a = -1.95 + (3.9 * i) / 22 + Math.PI, x = Math.sin(a), z = Math.cos(a), w = 0.01 * Math.sin(i * 2.6), p = spline([H(x * 0.03, 0.135, 0.0 + z * 0.035), H(x * 0.088, 0.085, -0.02 + z * 0.1), H(x * 0.1 + w, 0.0, -0.025 + z * 0.112), H(x * 0.1 - w, -0.075, -0.03 + z * 0.115), H(x * 0.092 + w, -0.15 - 0.02 * (i % 3), -0.03 + z * 0.115)], 4); s.tube(p, p.map((_, k) => 0.0165 * (1 - 0.6 * (k / (p.length - 1)) ** 3)), { k: 0.004 }); }
      wreath(s, H, 0.075, 0.106, 9, 0.065);
    }, 0.0085);
    // the oar, its blade by his right foot
    s.limb(L([0.13, 2.08, 0.39]), L([-0.36, 1.14, 0.56]), 0.029, 0.029, { k: 0.004 }); s.sheet([[-0.26, 1.34, 0.02], [-0.3, 1.26, 0.055], [-0.37, 1.12, 0.09], [-0.44, 0.99, 0.085], [-0.49, 0.89, 0.04]].map(([x, y, w]) => [L([x + w * 0.88, y - w * 0.46, 0.55]), L([x, y, 0.575]), L([x - w * 0.88, y + w * 0.46, 0.55])]), 0.03, { k: 0.008 });
  });
  // cloth round his hips and thighs, the end thrown over the left shoulder and hanging behind
  veil(s, [[[-0.44, 1.58, 0.1], [-0.3, 1.6, 0.2], [-0.1, 1.58, 0.2], [0.04, 1.54, 0.06]], [[-0.44, 1.44, 0.2], [-0.24, 1.48, 0.34], [0.02, 1.5, 0.34], [0.2, 1.46, 0.12]], [[-0.4, 1.3, 0.24], [-0.16, 1.3, 0.38], [0.14, 1.38, 0.42], [0.32, 1.32, 0.18]], [[-0.4, 1.14, 0.26], [-0.14, 1.12, 0.34], [0.14, 1.18, 0.38], [0.3, 1.12, 0.2]]], { folds: 7, amp: 0.05, seed: 5, top: 1, drift: 0.7, clear: 0.008 }, 0.022);
  veil(s, [[[-0.34, 1.74, 0.0], [-0.44, 1.7, -0.1], [-0.4, 1.64, -0.24]], [[-0.36, 2.02, -0.02], [-0.44, 1.98, -0.12], [-0.36, 1.96, -0.26]], [[-0.24, 2.17, -0.16], [-0.28, 2.14, -0.27], [-0.2, 2.08, -0.33]], [[-0.1, 2.02, -0.2], [-0.12, 1.94, -0.36], [-0.12, 1.84, -0.42]], [[-0.08, 1.7, -0.28], [-0.12, 1.62, -0.44], [-0.2, 1.52, -0.48]], [[-0.1, 1.28, -0.36], [-0.14, 1.2, -0.52], [-0.24, 1.16, -0.54]]], { folds: 5, amp: 0.05, seed: 7 }, 0.022);
  // the naiad, half turned away
  pose(s, { p: [0.47, 1.24, -0.02], up: [0.08, 0.99, -0.05], front: [-0.84, 0, 0.5], look: [-0.86, 0.36, 0.1], k: 1.06, cell: 0.0165, female: true, dress: 'nude', hair: 'bun', headScale: 1.02, age: 0.02,
    handL: [0.24, 1.66, 0.42], elbowL: [0.5, -0.6, 0.8], palmL: { palm: [-0.2, -0.9, 0], dir: [-0.9, 0, 0.1], curl: 0.4 }, handR: [0.06, 1.88, 0.14], elbowR: [0, -0.9, -0.4], palmR: { palm: [0, 0.8, 0.3], dir: [-0.9, 0.3, 0], curl: 0.4 }, kneeL: [-0.3, 1, 0.5], footL: [0.52, 0.82, 0.6], kneeR: [-0.8, 0.6, 0.1], footR: [0.3, 0.82, 0.3], toes: 10 }, ({ j }) => { const H = headOf(j); s.piece(() => { wreath(s, H, 0.07, 0.106, 10, 0.07); locks(s, H, [0.03, -0.05, -0.1], [H(0.02, -0.12, -0.12), H(-0.01, -0.2, -0.11), H(0.02, -0.27, -0.12)], 5, 0.011); }, 0.0085); });
  // two spouting fishes and a turtle
  s.piece(() => { fish(s, [[-0.02, 0.9, 0.98], [-0.02, 0.88, 0.84], [-0.06, 0.82, 0.66], [-0.16, 0.74, 0.48]], 0.105, [0, 1, 0]); fish(s, [[-0.94, 1.1, 0.24], [-0.84, 0.98, 0.18], [-0.74, 0.82, 0.08], [-0.6, 0.72, -0.06]], 0.085, [-0.3, 1, 0]); }, 0.0165);
  s.at({ pos: [0.78, 0.86, 0.3], ry: 68, rx: 4 }, () => turtle(s));
  // at the back his tail, curled in the middle, and a boy lying with a fish
  s.piece(() => { tail(s, [[-0.3, 1.36, -0.24], [-0.1, 1.12, -0.46], [0.16, 0.86, -0.62], [0.42, 0.78, -0.62], [0.52, 0.92, -0.6], [0.4, 1.04, -0.62]], [0.17, 0.165, 0.14, 0.11, 0.08, 0.05], [0.2, 0.6, -0.8], { crest: [0.2, 1, -0.2], fin: 0.02 }); tail(s, [[0.1, 0.92, -0.6], [-0.04, 0.96, -0.72], [-0.08, 0.84, -0.8], [0.0, 0.74, -0.84]], [0.12, 0.1, 0.07, 0.04], [0, 0.6, -0.8], { fin: 0.26 }); }, 0.021);
  pose(s, { child: true, p: [-0.6, 0.86, -0.42], up: [0.62, 0.72, -0.3], front: [0.3, -0.3, -0.9], look: [0.35, 0.1, -0.9], k: 0.86, cell: 0.0155, hair: 'curly', girth: 1.02, handL: [-0.2, 0.96, -0.72], elbowL: [0.4, -0.8, -0.3], handR: [-0.44, 0.88, -0.8], elbowR: [-0.7, -0.5, -0.5], footL: [-0.94, 0.72, -0.34], footR: [-0.9, 0.7, -0.5], kneeL: [0, 0, -1], kneeR: [0, 0.3, -1] });
  s.piece(() => fish(s, [[-0.02, 1.12, -0.82], [-0.14, 1.02, -0.8], [-0.28, 0.9, -0.78], [-0.44, 0.82, -0.74]], 0.066, [-0.4, 0.8, 0]), 0.0145);
}
/** ribbed fish fin: root p, direction d, n its face */
const fan = (s: Sculpt, p: V3, d: V3, n: V3, l: number, open: number, ribs = 11) => scallop(s, p, d, n, l, { open, ribs, deep: -0.12, ruff: 0.02, t: 0.026 });
/** open jaws and eyes for a fish whose mouth is at p, looking along d */
const jaws = (s: Sculpt, p: V3, d0: V3, up: V3, r: number) => { const d = norm(d0), x = norm(cross(up, d)), y = cross(d, x), P = (a: number, b: number, c: number): V3 => add(p, add(mul(d, a * r), add(mul(y, b * r), mul(x, c * r)))); for (const q of SIDES) { s.tube([P(-0.9, q * 0.35, 0), P(0.2, q * 0.52, 0), P(1.1, q * 0.66, 0), P(1.5, q * 0.74, 0)], [r * 0.75, r * 0.6, r * 0.36, r * 0.15], { k: 0.012 }); for (const e of SIDES) { s.tube([P(1.42, q * 0.72, 0), P(0.8, q * 0.54, e * 0.42), P(0.0, q * 0.3, e * 0.62)], r * 0.1, { k: 0.008 }); s.ball(P(-0.5, 0.62, e * 0.72), r * 0.26, { k: 0.004 }); s.ring(P(-0.5, 0.62, e * 0.8), r * 0.26, r * 0.06, add(mul(x, e), mul(y, 0.4)), { k: 0.004 }); } } s.limb(P(0.1, 0, 0), P(1.8, 0, 0), r * 0.12, r * 0.5, { cut: true, k: 0.01 }); };
/** Anton Schmidgruber's group: a laurelled triton with a naiad on his lap who offers him a shell; boys with spouting fishes at both sides. Front = the naiad's back, as on the only photograph */
function lap(s: Sculpt) {
  s.nearTris = 138000; s.farTris = 12000; s.headFocus = 2.2 as never;
  pool(s);
  s.piece(() => { const o = { m: '#6f685c', rough: 0.007, planes: 9, k: 0.02 }; s.slab([0, 0.28, 0], [1.88, 0.54, 1.56], 0.08, { m: '#6f685c', k: 0.04 }); for (const [x, y, z, a, b, c] of [[-0.62, 0.36, 0.66, 0.46, 0.24, 0.22], [0.12, 0.38, 0.7, 0.5, 0.22, 0.2], [0.72, 0.34, 0.62, 0.36, 0.26, 0.26], [-0.4, 0.1, 0.72, 0.66, 0.16, 0.26], [0.5, 0.1, 0.74, 0.62, 0.17, 0.26], [-0.88, 0.26, 0.1, 0.22, 0.34, 0.66], [0.9, 0.24, 0.0, 0.24, 0.34, 0.7], [-0.5, 0.26, -0.68, 0.56, 0.34, 0.24], [0.5, 0.24, -0.7, 0.56, 0.34, 0.24]]) rock(s, [x, y, z], [a, b, c], { ...o, seed: Math.round(20 + x * 9 + z * 5) } as never); }, 0.034);
  s.tone = M;
  s.piece(() => { s.slab([0, 0.65, 0], [1.88, 0.16, 1.56], 0.04, { k: 0.03 }); for (const [x, z, a, c] of [[-0.68, 0.7, 0.36, 0.17], [-0.12, 0.74, 0.4, 0.14], [0.42, 0.72, 0.38, 0.16], [0.8, 0.62, 0.24, 0.24], [-0.9, 0.2, 0.14, 0.44], [-0.88, -0.45, 0.16, 0.4], [0.92, 0.0, 0.14, 0.5], [0.86, -0.56, 0.2, 0.3], [-0.4, -0.72, 0.5, 0.16], [0.4, -0.73, 0.5, 0.16]]) rock(s, [x, 0.65, z], [a, 0.095, c], { seed: Math.round(40 + x * 11 + z * 7), rough: 0.004, planes: 9, k: 0.02 }); for (let i = 0; i < 5; i++) s.tube([[-0.9, 0.6 + i * 0.03, 0.88], [-0.3, 0.62 + 0.028 * i, 0.885], [0.3, 0.6 + 0.03 * i, 0.88], [0.92, 0.62 + 0.026 * i, 0.86]], 0.02, { cut: true, k: 0.01 });
    rock(s, [0.12, 0.98, -0.14], [0.52, 0.42, 0.44], { seed: 3, rough: 0.012, k: 0.05 }); rock(s, [-0.62, 0.82, 0.0], [0.32, 0.22, 0.44], { seed: 9, rough: 0.012, k: 0.04 }); rock(s, [0.68, 0.8, 0.1], [0.3, 0.22, 0.42], { seed: 6, rough: 0.012, k: 0.04 }); rock(s, [-0.42, 0.78, 0.5], [0.42, 0.12, 0.2], { seed: 12, rough: 0.008, k: 0.03 }); rock(s, [-0.06, 1.02, 0.2], [0.34, 0.22, 0.24], { seed: 14, rough: 0.008, k: 0.04 }); }, 0.034);
  // the triton, one arm round her, the other hand held out
  pose(s, { p: [0.16, 1.4, -0.2], up: [0.0, 0.99, -0.03], front: [-0.26, 0, 0.96], look: [-0.55, -0.24, 0.8], k: 1.18, cell: 0.0165, muscle: 1.45, girth: 1.1, hair: 'none', age: 0.8, headScale: 1.12, traits: { nose: 1.1, brow: 1.15 } as never,
    handL: [0.72, 1.72, 0.14], elbowL: [0.5, -0.8, -0.3], palmL: { palm: [-0.1, 0.55, 0.8], dir: [0.8, -0.35, 0.3], curl: 0.35 }, handR: [-0.42, 1.62, -0.02], elbowR: [-0.8, -0.3, -0.6], palmR: { palm: [0.5, 0, 0.8], dir: [0.5, -0.2, 0.6], curl: 0.4 },
    kneeR: [-0.7, 0.8, 0.2], footR: [-0.62, 1.0, 0.04], kneeL: [0.4, 0.5, 0.8], footL: [0.3, 0.92, 0.16], toes: 12 }, ({ j, L }) => {
    const H = headOf(j);
    s.piece(() => {
      for (let i = 0; i < 17; i++) { const a = (i - 8) * 0.0095, l = 0.23 + 0.05 * Math.cos(i * 1.9) - 0.011 * Math.abs(i - 8), w = 0.014 * Math.sin(i * 2.1), p = spline([H(a * 0.74, -0.066, 0.092 - Math.abs(a) * 0.5), H(a * 0.94 + w, -0.12, 0.112 - Math.abs(a) * 0.45), H(a * 0.98 - w, -0.12 - l * 0.35, 0.12 - Math.abs(a) * 0.4), H(a * 0.85 + w * 1.4, -0.12 - l * 0.7, 0.118), H(a * 0.55 - w, -0.12 - l, 0.112)], 4); s.tube(p, p.map((_, k) => 0.0165 * (1 - 0.7 * (k / (p.length - 1)) ** 2)), { k: 0.004 }); }
      for (const q of SIDES) { const p = spline([H(q * 0.006, -0.048, 0.112), H(q * 0.03, -0.056, 0.113), H(q * 0.053, -0.085, 0.102), H(q * 0.056, -0.13, 0.104)], 4); s.tube(p, p.map((_, k) => 0.0135 * (1 - 0.6 * k / (p.length - 1))), { k: 0.004 }); for (let i = 0; i < 4; i++) { const u = spline([H(q * 0.078, 0.01 - i * 0.018, 0.02 + i * 0.008), H(q * 0.088, -0.03 - i * 0.018, 0.03 + i * 0.012), H(q * 0.07, -0.08 - i * 0.014, 0.05 + i * 0.012)], 3); s.tube(u, u.map((_, k) => 0.0135 * (1 - 0.4 * (k / (u.length - 1)))), { k: 0.004 }); } }
      s.ell(H(0, 0.06, -0.034), [0.082, 0.074, 0.092], { k: 0.01 });
      for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, z = Math.cos(a), x = Math.sin(a), f = z > 0.3 ? 0 : 1, w = 0.012 * Math.sin(i * 2.6), p = spline([H(x * 0.04, 0.135, -0.02 + z * 0.045), H(x * 0.086 + w, 0.108, -0.02 + z * 0.098), H(x * 0.098, 0.088 - 0.068 * f, -0.02 + z * 0.108), H(x * 0.094 - w, 0.08 - 0.125 * f, -0.02 + z * 0.108)], 4); s.tube(p, p.map((_, k) => 0.0155 * (1 - 0.5 * (k / (p.length - 1)) ** 2)), { k: 0.004 }); }
      wreath(s, H, 0.094, 0.102, 11, 0.075);
    }, 0.0085);
    void L;
  });
  // cloak on the left shoulder, over the arm and down to the rock
  veil(s, [[[0.4, 2.13, -0.24], [0.33, 2.16, -0.1], [0.24, 2.06, 0.04]], [[0.53, 2.04, -0.22], [0.5, 2.04, -0.02], [0.32, 1.9, 0.09]], [[0.68, 1.88, -0.12], [0.62, 1.84, 0.1], [0.42, 1.66, 0.06]], [[0.72, 1.66, -0.12], [0.62, 1.6, 0.1], [0.42, 1.42, 0.08]], [[0.66, 1.4, -0.16], [0.56, 1.36, 0.06], [0.42, 1.2, 0.08]], [[0.58, 1.12, -0.2], [0.52, 1.08, 0.04], [0.42, 1.04, 0.08]]], { folds: 7, amp: 0.05, seed: 5, top: 1, clear: 0.008 }, 0.021);
  veil(s, [[[0.33, 2.16, -0.1], [0.42, 2.11, -0.24], [0.2, 2.06, -0.34]], [[0.5, 1.9, -0.26], [0.42, 1.86, -0.42], [0.16, 1.82, -0.46]], [[0.52, 1.6, -0.32], [0.36, 1.54, -0.48], [0.06, 1.5, -0.5]], [[0.54, 1.24, -0.4], [0.32, 1.16, -0.58], [-0.04, 1.14, -0.58]], [[0.56, 0.9, -0.5], [0.3, 0.82, -0.7], [-0.1, 0.8, -0.68]]], { folds: 8, amp: 0.055, seed: 7, top: 1 }, 0.023);
  // the naiad from behind; her legs run out into fishes' tails
  pose(s, { p: [-0.2, 1.42, 0.3], up: [0.17, 0.97, -0.1], front: [0.48, 0, -0.88], look: [0.62, 0.14, -0.77], k: 1.13, cell: 0.0165, female: true, dress: 'nude', hair: 'bun', headScale: 1.0, age: 0.02, side: 5,
    handR: [0.28, 1.95, 0.16], elbowR: [0.35, -0.9, 0.35], palmR: { palm: [0, 0.9, 0.1], dir: [0.8, 0.35, -0.1], curl: 0.5 }, handL: [-0.1, 2.02, -0.3], elbowL: [-0.7, -0.2, -0.6], palmL: { palm: [0.6, 0, 0.6], dir: [0.7, 0.2, -0.3], curl: 0.4 }, kneeR: [1, -0.15, 0.3], footR: [0.0, 1.13, 0.5], kneeL: [1, 0.1, -0.1], footL: [0.06, 1.08, 0.14], toes: 0 }, ({ j, L }) => {
    const H = headOf(j);
    s.piece(() => {
      // hair wound in shells round the back of the head with a little crown of shells
      for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, p = spline([H(Math.sin(a) * 0.082, 0.05 + 0.05 * Math.cos(a), -0.01), H(Math.sin(a) * 0.08, 0.035 + 0.075 * Math.cos(a), -0.07), H(Math.sin(a + 0.5) * 0.04, 0.03 + 0.045 * Math.cos(a + 0.5), -0.115)], 3); s.tube(p, 0.0125, { k: 0.004 }); }
      for (const [x, y, r] of [[0, 0.03, 0.036], [-0.05, 0.085, 0.024], [0.05, 0.08, 0.024], [0, -0.035, 0.026]]) { for (let i = 0; i < 9; i++) { const a = i * 0.75, u = r * (1 - i * 0.09); s.ball(H(x + Math.cos(a) * u, y + Math.sin(a) * u, -0.122 - i * 0.003), 0.012, { k: 0.004 }); } }
      for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.33; s.tube([H(Math.sin(a) * 0.095, 0.07, -0.02 + Math.cos(a) * 0.1), H(Math.sin(a) * 0.102, 0.105, -0.02 + Math.cos(a) * 0.106)], [0.013, 0.016], { k: 0.004 }); }
      locks(s, H, [0.02, -0.06, -0.09], [H(0.01, -0.12, -0.1), H(0.03, -0.17, -0.09)], 4, 0.01);
    }, 0.0085);
    // string of shells down her back, a shell bowl in the hand with hanging weed
    s.piece(() => { const p = spline([L([-0.1, 2.05, 0.36]), L([-0.16, 1.96, 0.42]), L([-0.27, 1.86, 0.42]), L([-0.36, 1.76, 0.34])], 5); for (let i = 0; i < p.length; i++) p[i] = cling(s, p[i], 0.004); s.tube(p, 0.007, { k: 0.003 }); for (let i = 0; i < p.length; i += 2) s.ball(p[i], i === 6 ? 0.022 : 0.012, { k: 0.003 }); const b = L([0.33, 2.02, 0.15]); s.ell(b, [0.075, 0.032, 0.06], { k: 0.004 }); s.ell(add(b, [0, 0.022, 0]), [0.062, 0.02, 0.048], { cut: true, k: 0.004 }); for (let i = 0; i < 6; i++) { const q = L([0.28 + i * 0.022, 2.0, 0.2]); s.tube([q, add(q, [0.004 * i, -0.05, 0.01]), add(q, [0.008, -0.1 - 0.02 * (i % 3), 0.004])], [0.009, 0.008, 0.003], { k: 0.003 }); } }, 0.0095);
  });
  s.piece(() => {
    const T = (c: V3[], r: number[], up: V3) => { const p = spline(c, 5), N = p.length - 1; s.tube(p, p.map((_, i) => { const u = (i / N) * (r.length - 1), k = Math.min(r.length - 2, Math.floor(u)); return r[k] + (r[k + 1] - r[k]) * (u - k); }), { k: 0.04 }); void up; return p; };
    // near tail along the seat, its fan standing up at the right
    T([[0.14, 1.2, 0.46], [0.0, 1.17, 0.52], [0.1, 1.09, 0.6], [0.26, 1.08, 0.6], [0.42, 1.1, 0.58]], [0.085, 0.1, 0.1, 0.085, 0.055], [0, 1, 0]);
    // the triton's own tail winding over the front of the rock
    T([[0.5, 0.92, 0.3], [0.52, 0.84, 0.52], [0.3, 0.83, 0.66], [0.1, 0.86, 0.66], [0.0, 1.0, 0.62], [-0.08, 1.14, 0.56], [-0.24, 1.18, 0.58], [-0.36, 1.12, 0.62]], [0.13, 0.13, 0.125, 0.115, 0.105, 0.09, 0.075, 0.05], [0, 1, 0.4]);
    s.detail(() => { fan(s, [0.37, 1.1, 0.58], [0.8, 0.2, 0.12], [0.1, 0, 1], 0.33, 80, 12); fan(s, [-0.34, 1.15, 0.6], [-0.2, -0.95, 0.2], [0.2, 0.2, 1], 0.4, 36, 6); fan(s, [-0.34, 1.13, 0.6], [-0.75, -0.75, 0.05], [-0.3, 0.6, 0.8], 0.46, 22, 4); fan(s, [0.34, 0.8, 0.7], [0.92, -0.25, 0.2], [0, 0.4, 1], 0.36, 28, 5); }, 0.0125, 0.8);
    // cushion of leaves and shells she sits on
    s.ell([-0.2, 1.24, 0.3], [0.27, 0.06, 0.24], { k: 0.03 });
  }, 0.0205);
  s.piece(() => { for (const [x, y, z, a] of [[-0.42, 1.2, 0.36, -0.6], [-0.5, 1.13, 0.42, -1.1], [-0.38, 1.1, 0.5, -1.4], [-0.56, 1.06, 0.3, -0.9]]) reed(s, [x, y, z], [Math.sin(a), 0.25, Math.cos(a) * 0.5], 0.27, 0.15, [0, -0.35, 0]); scallop(s, [-0.36, 1.16, 0.4], [-0.6, 0.6, 0.3], [-0.1, 0.4, 1], 0.24, { open: 70, ribs: 7, t: 0.022 }); }, 0.0125);
  // basket of corals and strings of beads between the two
  s.piece(() => { for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 0.02 * Math.sqrt(i); s.ball([0.1 + Math.cos(a) * r, 1.68 + Math.sin(a) * r * 1.2, 0.12 + 0.02 * Math.sin(i * 1.7)], 0.02 + 0.006 * (i % 3), { k: 0.004 }); } for (const [x0, x1, d] of [[0.02, 0.26, 0.2], [0.05, 0.22, 0.3], [0.1, 0.25, 0.14]]) for (let i = 0; i < 16; i++) { const u = i / 15; s.ball([x0 + (x1 - x0) * u, 1.72 - d * Math.sin(u * Math.PI), 0.19], 0.0135, { k: 0.003 }); } }, 0.0105);
  // boy at the right with a big fish, a second one lying behind on the left
  pose(s, { child: true, p: [0.74, 0.99, 0.18], up: [-0.3, 0.95, 0.0], front: [0.85, 0, 0.5], look: [0.94, -0.06, 0.34], k: 0.86, cell: 0.0145, hair: 'curly', girth: 1.16, headScale: 1.14, handL: [0.96, 1.16, 0.26], elbowL: [0.5, 0, -0.8], handR: [0.6, 0.98, 0.52], elbowR: [-0.5, -0.2, 0.8], kneeR: [1, 0.3, 0.6], footR: [0.96, 0.72, 0.42], kneeL: [1, 0.3, 0], footL: [0.98, 0.76, 0.1] });
  s.piece(() => { fish(s, [[0.93, 1.33, 0.5], [0.84, 1.22, 0.5], [0.72, 1.08, 0.5], [0.58, 0.95, 0.5]], 0.092, [-0.6, 0.6, 0.35]); fish(s, [[-0.84, 1.24, 0.18], [-0.77, 1.14, 0.2], [-0.68, 1.02, 0.2], [-0.52, 0.94, 0.16]], 0.078, [-0.4, 0.4, 0.7]); jaws(s, [0.95, 1.36, 0.5], [0.6, 0.72, 0], [-0.7, 0.6, 0.1], 0.088); jaws(s, [-0.86, 1.27, 0.18], [-0.5, 0.8, 0], [0.7, 0.5, 0.1], 0.075); }, 0.0125);
  pose(s, { child: true, p: [-0.66, 0.94, -0.3], up: [0.66, 0.66, -0.34], front: [-0.7, 0.4, 0.3], look: [-0.9, 0.2, 0.3], k: 0.84, cell: 0.0145, hair: 'curly', girth: 1.16, headScale: 1.14, handL: [-0.6, 1.02, 0.28], elbowL: [0.2, 0.2, 0.9], handR: [-0.72, 1.16, 0.02], elbowR: [-0.6, 0.5, -0.3], kneeL: [-0.6, 0.9, 0.3], footL: [-0.95, 0.8, 0.12], kneeR: [-0.8, 0.6, -0.3], footR: [-0.98, 0.78, -0.3] });
}
void lerp; void ([] as V2[]);
const w = { place: 'Maria-Theresien-Platz', fixed: false, clear: 5, photo: 'tritonen' };
export default works(
  { ...w, id: 'mt-triton-hofmann', name: 'Tritons and Naiads Fountain', artist: 'Edmund Hofmann von Aspernburg', year: '1890', x: -696.0, z: 228.3, facing: 311, about: 'One of four round pools between the two museums. A triton with an oar holds a great shell before a naiad while a boy lies in the basin with a fish.', build: hofmann, jets: [{ from: [-0.86, 1.15, 0.83], v: [-0.12, -0.1, 0.12] }] },
  { ...w, id: 'mt-triton-haerdtl', name: 'Tritons and Naiads Fountain', artist: 'Hugo Haerdtl', year: '1890', photo: 'triton-c', x: -736.0, z: 183.1, facing: 280, about: 'One of four round pools between the two museums. A young triton takes the hand of a naiad crowned with ivy, above a crocodile and a turtle.', build: haerdtl, jets: [{ from: [-0.46, 1.36, 0.66], v: [0.05, 0.3, 0.35] }] },
  { ...w, id: 'mt-triton-elder', name: 'Tritons and Naiads Fountain', artist: 'Edmund Hofmann von Aspernburg (attributed)', year: '1890', photo: 'triton-b', x: -672.5, z: 126.2, facing: 104, about: 'One of four round pools between the two museums. A bearded triton leans on his oar while a naiad reaches up to him; two fishes and a turtle spout into the pool.', build: elder, jets: [{ from: [-0.02, 0.92, 1.1], v: [0, 0.2, 0.5] }, { from: [-1.02, 1.2, 0.28], v: [-1.5, 1.6, 0.4] }, { from: [1.25, 1.07, 0.49], v: [1.5, 1.4, 0.5] }] },
  { ...w, id: 'mt-triton-lap', name: 'Tritons and Naiads Fountain', artist: 'Anton Schmidgruber', year: '1890', photo: 'triton-d', x: -632.4, z: 171.7, facing: 311, about: 'One of four round pools between the two museums. A naiad with two fish tails sits on the lap of a laurelled triton and offers him a shell; boys on either side hold spouting fishes.', build: lap, jets: [{ from: [1.06, 1.5, 0.5], v: [1.2, 1.7, 0.3] }, { from: [-0.93, 1.38, 0.18], v: [-1.1, 1.7, 0.2] }] },
);
