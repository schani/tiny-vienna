import { works, type Work } from '../lib/work.ts';
import { add, crisp, headOf, lerp, mul, norm, spline, spun, strand, sub, TAU, type Fig, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { kid } from './alt-rathaus.ts';
import { throwOver } from './rest-lib.ts';

/** Former War Ministry, attic: four children in soldiers' hats among captured arms, green bronze (1909-13), after photographs of 2006 and 2018 in reference/photos/stubenring-putti. Metres; origin on top of the ledge in the middle of its 3.95 m, whose front edge lies at z 0.55. +X is right as seen from the Ring. */
const BR = '#547666', C = 0.0235;
type Hat = (c: Fig) => void;
const K = 1.27;
/** frame of the head, enlarged for what is worn over the hair */
const big = (c: Fig) => { const h = headOf(c); return Object.assign((x: number, y: number, z: number) => h(x * K, 0.05 + (y - 0.05) * K, z * K), { x: h.x, u: h.u, f: h.f }); }, k3 = (a: number, b: number, d: number): V3 => [a * K, b * K, d * K];
const boy = (s: Sculpt, q: Parameters<typeof kid>[2], o: Pose, hat: Hat) => kid(s, C, q, { girth: 1.24, headScale: 1.36, hair: 'short', ...o }, (c) => hat(c));

// ---------------------------------------------------------------- on the heads
/** broad felt hat: crown h high, brim r; up(a) = how far the brim is turned up at bearing a (0 = brow, + own left) */
const felt = (up: (a: number) => number, o: { r?: number; h?: number; slouch?: V3; plume?: V3[] } = {}): Hat => (c) => {
  const { s } = c, H = big(c), B: [V3, V3, V3] = [H.x, H.u, H.f], R = o.r ?? 0.215, h = o.h ?? 0.13, q = o.slouch ?? [0, 0, 0], n = 28;
  s.detail(() => {
    s.ell(H(0, 0.075 + h * 0.35, -0.012), k3(0.112, h * 0.72, 0.124), { k: 0.004, basis: B }); s.ell(H(q[0], 0.075 + h * 0.8 + q[1], -0.02 + q[2]), k3(0.1, h * 0.42, 0.105), { k: 0.03, basis: B });
    s.sheet([0, 0.35, 0.7, 1].map((u) => Array.from({ length: n + 1 }, (_, i): V3 => { const a = (i / n) * TAU, r = 0.1 + (R - 0.1) * u * (1 - 0.35 * Math.max(0, up(a)) * 2), y = 0.072 + up(a) * u ** 1.4 * (R - 0.08) * 1.5 + 0.006 * Math.sin(a * 5) * u; return H(Math.sin(a) * r, y, Math.cos(a) * r * 1.06 - 0.012); })), 0.02, { k: 0.006 });
    s.ring(H(0, 0.092, -0.012), 0.112 * K, 0.013 * K, H.u, { k: 0.004 });
    if (o.plume) for (const d of [0, 1]) strand(s, o.plume.map(([x, y, z], i) => H(x, y - d * 0.012 * i, z - d * 0.03)), [0.025, 0.043, 0.043, 0.018], { k: 0.006, bump: { size: 0.035, amp: 0.008, long: 1.6 } });
  }, 0.012 * s.scale, 0.8);
};
/** round helmet with a peak over the brow, comb and a tuft of feathers; peak = its lift, tuft = where the feathers sit */
const burgonet = (o: { peak?: number; tuft: V3[]; sweep?: boolean; cheeks?: boolean }): Hat => (c) => {
  const { s } = c, H = big(c), B: [V3, V3, V3] = [H.x, H.u, H.f], p = o.peak ?? 0.02;
  s.detail(() => {
    s.ell(H(0, 0.062, -0.018), k3(0.113, 0.108, 0.13), { k: 0.004, basis: B }); s.ell(H(0, -0.03, -0.08), k3(0.1, 0.09, 0.062), { k: 0.03, basis: B }); s.ell(H(0, -0.045, 0.12), k3(0.077, 0.108, 0.105), { k: 0.006, basis: B, cut: true });
    s.sheet([0, 0.5, 1].map((u) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((v) => H(v * (0.108 - 0.05 * u * u), 0.055 + p * u * 1.4 + 0.02 * (1 - v * v) * (1 - u), 0.05 + (0.055 + 0.075 * u) * Math.sqrt(1.02 - v * v)))), 0.02, { k: 0.006 });
    s.tube([H(0, 0.09, 0.1), H(0, 0.17, 0.05), H(0, 0.182, -0.03), H(0, 0.13, -0.12), H(0, 0.05, -0.15)], [0.013, 0.023, 0.028, 0.023, 0.013], { k: 0.006 });
    for (const e of [-1, 1]) { s.ball(H(e * 0.112, 0.04, 0.0), 0.026, { k: 0.004 }); if (o.cheeks !== false) s.sheet([0, 0.5, 1].map((u) => [0, 0.5, 1].map((v) => H(e * (0.108 - 0.02 * u), 0.03 - 0.11 * u, -0.02 + 0.07 * v + 0.02 * u))), 0.014, { k: 0.006 }); }
    strand(s, [H(-0.095, -0.07, -0.08), H(0, -0.09, -0.14), H(0.095, -0.07, -0.08)], [0.014, 0.02, 0.014], { k: 0.008 });
    if (o.sweep) for (let i = 0; i < 5; i++) { const w = (i - 2) * 0.022, l = 1 - Math.abs(i - 2) * 0.12; strand(s, o.tuft.map(([x, y, z], k) => H(x + w * (1 + k * 0.5), 0.15 + (y - 0.15) * l, z - i % 2 * 0.012)), [0.028, 0.045, 0.045, 0.03].map((v) => v * (0.8 + 0.2 * l)), { k: 0.008, bump: { size: 0.04, amp: 0.01, long: 1.6 } }); }
    else { const P = H(...o.tuft[0]); strand(s, [H(0, 0.16, -0.02), P], 0.03, { k: 0.01 }); s.ball(P, 0.085, { k: 0.01 }); for (let i = 0; i < 22; i++) { const y = 1 - (2 * i + 1) / 22, a = i * 2.4, h = Math.sqrt(1 - y * y), n: V3 = [Math.cos(a) * h, y, Math.sin(a) * h]; s.ell(add(P, mul(n, 0.082)), [0.03, 0.03, 0.03], { k: 0.005 }); } for (const q of o.tuft.slice(1)) strand(s, [P, lerp(P, H(...q), 0.6), H(...q)], [0.05, 0.05, 0.02], { k: 0.01 }); }
  }, 0.012 * s.scale, 0.8);
};

// ---------------------------------------------------------------- arms and colours
/** cannon barrel from the knob at a to the muzzle at b */
const barrel = (s: Sculpt, a: V3, b: V3, r: number) => { const d = norm(sub(b, a)), L = Math.hypot(...sub(b, a)), p = (t: number) => add(a, mul(d, t * L)); s.piece(() => {
  spun(s, a, d, [[0, 0.02], [0.03, 0.45], [0.06, 0.45], [0.09, 0.2], [0.11, 0.9], [0.14, 1.12], [0.19, 1.12], [0.2, 1], [0.45, 0.94], [0.46, 1.06], [0.5, 1.06], [0.51, 0.88], [0.84, 0.76], [0.85, 0.9], [0.88, 0.9], [0.9, 0.82], [0.96, 1.12], [1, 1.12]].map(([t, q]): [number, number] => [t * L, q * r])); s.tube([p(0.86), p(1.05)], r * 0.62, { k: 0.004, cut: true }); }, r * 0.17); };
/** oval shield: half axes a, b in its own plane, domed or hollow, with rim, foliage and a mask in the middle */
const shield = (s: Sculpt, q: Parameters<Sculpt['at']>[0], a: number, b: number, o: { dome?: number; plain?: boolean } = {}) => s.at(q, () => s.piece(() => {
  const D = o.dome ?? 0.22, at = (u: number, w: number, d = 0): V3 => [Math.sin(w) * a * u, Math.cos(w) * b * u, D * a * (1 - u * u) + d], n = 28;
  s.sheet([0.02, 0.3, 0.6, 0.8, 1].map((u) => Array.from({ length: n + 1 }, (_, i) => at(u, (i / n) * TAU))), a * 0.07, { k: 0.01 });
  for (const [u, r] of [[0.985, 0.05], [0.8, 0.028]]) s.tube(Array.from({ length: n + 1 }, (_, i) => at(u, (i / n) * TAU, a * 0.03)), a * r, { k: 0.008 });
  if (o.plain) return;
  for (let i = 0; i < 16; i++) s.ball(at(0.89, (i / 16) * TAU, a * 0.04), a * 0.035, { k: 0.006 });
  s.ell(at(0, 0, a * 0.03), [a * 0.17, a * 0.2, a * 0.1], { k: 0.02 });
  for (let i = 0; i < 18; i++) { const w = ((i + 0.5 * (i % 2)) / 18) * TAU, g = i % 2 ? 1 : -1, u = i % 2 ? 0.62 : 0.4; strand(s, Array.from({ length: 6 }, (_, k): V3 => { const p = at(u, w, a * 0.035), h = k * 1.05, q = a * 0.13 * (1 - k / 7); return add(p, [Math.cos(h * g + w) * q, Math.sin(h * g + w) * q, 0]); }), [a * 0.05, a * 0.045, a * 0.03], { k: 0.012 }); }
}, Math.min(a, b) * 0.055));
/** colours sunk over the edge of the ledge between x0 and x1, lowest at xm: folds that hang in bows from end to end. top = height at which the cloth starts behind */
const swag = (s: Sculpt, x0: number, x1: number, xm: number, low: number, seed: number, o: { back?: number; ends?: number; z?: number; top?: number } = {}) => s.detail(() => {
  const n = 26, m = 30, e = o.ends ?? 0.06, z = o.z ?? 0.62, T = o.top ?? 0.16, B = o.back ?? 0.1;
  s.sheet(Array.from({ length: m + 1 }, (_, k) => Array.from({ length: n + 1 }, (_, i): V3 => {
    const v = k / m, u = i / n, x = x0 + (x1 - x0) * u, t = x < xm ? (x - x0) / (xm - x0) : (x1 - x) / (x1 - xm), d = Math.sin((t * Math.PI) / 2) ** 0.9;
    const w = Math.max(0, (v - 0.4) / 0.6), y = v < 0.4 ? T + (0.1 - T) * (v / 0.4) + 0.05 * d : 0.1 + 0.05 * d - w * (0.1 + e + (low + 0.05) * d), q = v < 0.4 ? B + (z - 0.06 - B) * Math.sin((v / 0.4) * Math.PI / 2) : z + 0.05 * Math.sin(w * 3) + 0.07 * d * w;
    const a = (v * 4.6 + 0.42 * Math.sin(u * 5.1 + seed) + 0.2 * Math.sin(u * 11 + seed * 2.3)) * TAU, f = (0.052 + 0.02 * Math.sin(u * 7 + seed)) * (0.35 + 0.65 * d) * Math.min(1, v * 4), r = Math.sin(a) + 0.35 * Math.sin(2 * a + 0.6);
    return [x + 0.03 * Math.sin(k * 0.9 + seed) * (1 - d), y + (v < 0.4 ? f * r : f * r * 0.3) - 0.03 * w * Math.sin(u * 17 + seed), q + (v < 0.4 ? f * r * 0.3 : f * r)];
  })), 0.055, { k: 0.012 });
}, 0.036, 0.8);
/** laurel leaves along a bough */
const bough = (s: Sculpt, pts: V3[], l: number, n: number, seed = 1) => s.piece(() => { const p = spline(pts, 8), at = (t: number) => p[Math.round(t * (p.length - 1))]; s.tube(p, l * 0.09, { k: 0.01 }); for (let i = 0; i < n; i++) { const t = i / n, a = at(t), d = norm(sub(at(Math.min(1, t + 0.12)), at(Math.max(0, t - 0.05)))), e = i % 2 ? 1 : -1, o: V3 = norm([e * -d[1] + 0.3 * Math.sin(i * 2.1 + seed), e * d[0], 0.45 + 0.35 * Math.sin(i * 1.3)]); s.tube([a, add(a, add(mul(o, l * 0.35), mul(d, l * 0.35))), add(a, add(mul(o, l * 0.5), mul(d, l * 0.95)))], [l * 0.09, l * 0.17, l * 0.04], { k: 0.012 }); } }, l * 0.1);
const drum = (s: Sculpt, a: V3, b: V3, r: number) => s.piece(() => { const d = norm(sub(b, a)); s.drum(a, b, r, { k: 0.01 }); for (const t of [0.03, 0.2, 0.8, 0.97]) s.ring(lerp(a, b, t), r, r * 0.06, d, { k: 0.01 }); const u = norm([d[1], -d[0], 0.01]), v: V3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], P = (w: number, t: number) => add(lerp(a, b, t), add(mul(u, Math.cos(w) * r * 1.03), mul(v, Math.sin(w) * r * 1.03))); for (let i = 0; i < 12; i++) s.tube([P((i / 12) * TAU, 0.2), P(((i + 0.5) / 12) * TAU, 0.8), P(((i + 1) / 12) * TAU, 0.2)], r * 0.035, { k: 0.008 }); }, r * 0.07);

const begin = (s: Sculpt) => { s.tone = BR; s.nearTris = 30000; s.farTris = 1100; };

// ---------------------------------------------------------------- the four groups, from north to south
/** crouching under a slouch hat, the right hand on the hilt of a sword, a lion's skin and a shield behind him */
const hut = (s: Sculpt) => {
  begin(s); swag(s, -2.0, -0.35, -1.6, 0.4, 3, { ends: 0.14, top: 0.34 });
  s.piece(() => { s.ell([-0.62, 0.36, -0.12], [0.52, 0.46, 0.42], { k: 0.05 }); s.ell([-1.5, 0.1, 0.25], [0.4, 0.16, 0.3], { k: 0.05 }); }, 0.06);
  boy(s, { p: [-0.78, 0.2, 0.02], h: 3.35, ry: -4 }, { pelvis: [0, 0.46, -0.02], side: -16, lean: 10, twist: -4, head: { yaw: -10, pitch: 10, tilt: 5 }, footR: [-0.33, 0.12, 0.2], kneeR: [-0.35, 0.7, 1], footL: [0.02, 0.06, 0.26], kneeL: [0.6, 0.6, 1], handR: [-0.55, 0.7, 0.24], elbowR: [-0.5, -0.2, -1], holdR: [-0.08, 1, 0], gripRadius: 0.022, handL: [0.24, 0.72, 0.02], elbowL: [1, 0.3, -0.5], palmL: { palm: [0, -1, 0], dir: [0.8, -0.2, 0.4], curl: 0.4 } } as Pose,
    felt((a) => -0.1 + 0.34 * Math.max(0, Math.cos(a - 1.1)) - 0.2 * Math.max(0, Math.cos(a + 1.6)), { h: 0.15, slouch: [-0.015, 0.02, -0.01], plume: [[0.09, 0.14, 0.05], [0.05, 0.25, 0.02], [-0.03, 0.27, -0.04], [-0.1, 0.22, -0.08]] }));
  // sword
  s.piece(() => { const g: V3 = [-1.92, 1.5, 0.46], d = norm([0.13, -1, 0.02]), P = (t: number) => add(g, mul(d, t)); s.tube([P(-0.2), P(0.18)], 0.045, { k: 0.01 }); s.tube([P(-0.2), add(P(-0.28), [-0.05, 0, 0]), add(P(-0.31), [-0.14, 0, 0])], [0.055, 0.07, 0.05], { k: 0.015 }); s.tube([add(P(0.2), [-0.2, 0.02, 0]), P(0.2), add(P(0.2), [0.2, -0.02, 0])], [0.05, 0.04, 0.05], { k: 0.01 }); s.tube([P(0.2), P(1.25), P(1.42)], [0.07, 0.055, 0.02], { k: 0.01, squash: [[0, 0, 1], 0.45] }); }, 0.03);
  // drum under his arm, lion's skin over it
  drum(s, [-0.42, 1.12, -0.35], [-0.05, 1.5, 0.12], 0.42);
  s.piece(() => {
    s.tube([[-0.1, 1.7, -0.1], [0.05, 1.3, 0.26], [0.05, 0.7, 0.48], [-0.02, 0.12, 0.62]], [0.3, 0.46, 0.5, 0.3], { k: 0.05, squash: [[0, 0, 1], 0.55] });
    for (let i = 0; i < 92; i++) { const t = (i * 0.618) % 1, y = 1.62 - 1.55 * ((i + 0.5) / 92), w = 0.56 * Math.sin(Math.PI * (0.2 + 0.66 * (1 - y / 1.75))), u = (t - 0.5) * 2, x = 0.05 + u * w, z = 0.3 + 0.36 * (1 - (y - 0.1) / 1.5) + 0.16 * Math.cos(u * 1.4), c = 0.06 * Math.sin(i * 2.3); strand(s, [[x, y + 0.13, z - 0.05], [x + c * 0.4 + u * 0.03, y, z + 0.035], [x + c + u * 0.07, y - 0.13, z + 0.03], [x + c * 0.4 + u * 0.1, y - 0.25, z - 0.01]], [0.035, 0.052, 0.045, 0.012], { k: 0.014 }); }
    for (const [x, y, z, e] of [[-0.36, -0.1, 0.72, -0.12], [0.62, 0.12, 0.6, 0.25], [0.15, -0.08, 0.74, 0.02]]) { s.tube([[x - e * 0.9, y + 0.42, z - 0.14], [x - e * 0.2, y + 0.16, z - 0.03], [x, y, z]], [0.1, 0.08, 0.085], { k: 0.03 }); for (let k = -1; k < 2; k++) { s.tube([[x + k * 0.06, y, z + 0.05], [x + k * 0.075 + e * 0.1, y - 0.08, z + 0.07]], [0.045, 0.035], { k: 0.012 }); s.tube([[x + k * 0.075 + e * 0.1, y - 0.08, z + 0.07], [x + k * 0.08 + e * 0.16, y - 0.15, z + 0.05]], [0.02, 0.005], { k: 0.004 }); } }
  }, 0.034);
  shield(s, { pos: [1.08, 0.78, 0.08], ry: -30, rz: -12, rx: -10 }, 0.74, 0.68, { dome: 0.28 });
  s.piece(() => { for (const [a, b, d] of [[0.55, 0.3, 0.5], [0.85, 0.12, 0.46], [1.2, 0.1, 0.4]]) strand(s, [[a - 0.35, b + 0.12, d - 0.35], [a, b + 0.1, d - 0.12], [a + 0.45, b, d - 0.2]], [0.12, 0.15, 0.08], { k: 0.05, folds: { n: 4, amp: 0.02, twist: 1 } }); }, 0.04);
};
/** bent forward under a feathered helmet, right hand on a round shield, a gun on the left shoulder */
const helm = (s: Sculpt) => {
  begin(s); swag(s, 0.1, 1.8, 0.98, 0.42, 8, { top: 0.3 });
  s.piece(() => { s.ell([0.2, 0.2, -0.1], [0.95, 0.26, 0.4], { k: 0.05 }); s.ell([0.62, 0.36, 0.12], [0.3, 0.3, 0.26], { k: 0.05 }); }, 0.06);
  boy(s, { p: [1.18, 0.16, 0.2], h: 3.15, ry: -14 }, { pelvis: [0, 0.68, 0], side: -8, lean: 15, twist: 4, head: { yaw: -20, pitch: 14, tilt: -6 }, footL: [0.1, 0.05, -0.04], kneeL: [0.3, 0, 1], footR: [-0.24, 0.3, -0.04], kneeR: [-0.5, 0.2, 1], handR: [-0.47, 0.82, 0.16], elbowR: [-0.6, 0.2, -0.8], palmR: { palm: [0, -1, 0.1], dir: [-0.9, -0.2, 0.2], curl: 0.45, spread: 0.3 }, handL: [0.36, 1.0, 0.14], elbowL: [1, -0.8, 0], fistL: true } as Pose,
    burgonet({ peak: 0.03, tuft: [[0, 0.25, -0.01], [-0.125, 0.235, 0.03]] }));
  // gun behind the neck, its butt in the left hand; a flag rolled round it falls behind the hip
  s.piece(() => { const a: V3 = [2.0, 2.18, 0.28], b: V3 = [0.72, 2.62, -0.6]; s.tube([a, lerp(a, b, 0.2), lerp(a, b, 0.32), lerp(a, b, 0.8), b], [0.12, 0.09, 0.055, 0.045, 0.045], { k: 0.012 }); s.ring(lerp(a, b, 0.62), 0.055, 0.02, norm(sub(b, a)), { k: 0.006 }); }, 0.032);
  throwOver(s, [[[1.45, 2.32, -0.25], [1.7, 2.28, -0.12], [1.95, 2.18, 0.0]], [[1.52, 1.8, -0.28], [1.76, 1.75, -0.1], [2.0, 1.7, -0.02]], [[1.5, 1.2, -0.25], [1.75, 1.15, -0.06], [1.98, 1.1, -0.05]], [[1.42, 0.5, -0.25], [1.66, 0.62, -0.1], [1.86, 0.72, -0.12]]], { folds: 4, amp: 0.06, thick: 0.06, seed: 5, clear: false, hem: 0.08 }, 0.036);
  // round shield on another one, both leaning against the heap
  shield(s, { pos: [-0.26, 1.18, -0.06], ry: 8, rz: 22, rx: -6 }, 0.72, 0.62, { dome: 0.12, plain: true });
  shield(s, { pos: [-0.04, 1.12, 0.2], ry: 10, rz: 24, rx: -8 }, 0.6, 0.52, { dome: 0.3 });
  // cartouche with a rolled head at the inner side
  s.at({ pos: [-1.18, 0.72, 0.0], ry: 16, rz: 10, rx: -8 }, () => s.piece(() => {
    const at = (u: number, v: number, d = 0): V3 => [u * 0.62 * Math.sqrt(1 - 0.55 * v * v), v * 0.78, 0.16 * u * u + 0.1 * v * v + d]; s.sheet([-1, -0.6, -0.2, 0.2, 0.6, 1].map((v) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => at(u, v))), 0.07, { k: 0.02 });
    s.tube(Array.from({ length: 29 }, (_, i) => { const w = (i / 28) * TAU; return at(Math.sin(w) * 1.0, Math.cos(w) * 1.0, 0.03); }), 0.055, { k: 0.02 });
    strand(s, Array.from({ length: 14 }, (_, i): V3 => { const w = -0.4 + i * 0.5, r = 0.24 * (1 - i / 17); return [-0.18 + Math.cos(w) * r, 0.82 + Math.sin(w) * r, 0.18]; }), [0.1, 0.09, 0.07, 0.05], { k: 0.02, squash: [[0, 0, 1], 2.2] });
    for (let i = 0; i < 7; i++) strand(s, [at(-0.05 + i * 0.02, -0.7 + i * 0.05, 0.05), at((i - 3) * 0.12, -0.2 + 0.06 * Math.sin(i), 0.08), at((i - 3) * 0.23, 0.42 - 0.05 * Math.abs(i - 3), 0.05)], [0.03, 0.06, 0.02], { k: 0.02 });
  }, 0.036));
  bough(s, [[-1.35, 0.5, 0.5], [-0.95, 0.22, 0.62], [-0.55, -0.05, 0.68], [-0.2, -0.14, 0.7]], 0.36, 17, 2);
  bough(s, [[-1.3, 0.2, 0.55], [-1.0, -0.05, 0.68], [-0.6, -0.2, 0.7]], 0.32, 12, 5);
  // horn across the foot of the heap, its bell up to the child's knee
  s.piece(() => { const p: V3[] = [[-0.5, 0.16, 0.5], [0.0, 0.26, 0.6], [0.5, 0.42, 0.6], [0.86, 0.62, 0.56], [1.0, 0.72, 0.54]]; strand(s, p, [0.06, 0.1, 0.15, 0.21, 0.32], { k: 0.01, folds: { n: 9, amp: 0.016, twist: 2 } }); const d = norm(sub(p[4], p[3])); s.ring(p[4], 0.3, 0.05, d, { k: 0.01 }); s.tube([add(p[4], mul(d, 0.2)), add(p[4], mul(d, -0.12))], [0.26, 0.15], { k: 0.01, cut: true }); }, 0.032);
  barrel(s, [1.35, 0.32, 0.3], [2.32, -0.66, 0.62], 0.11);
  s.piece(() => { spun(s, [1.86, -0.08, 0.66], [0.1, -1, 0.2], [[0, 0.24], [0.04, 0.24], [0.06, 0.18], [0.22, 0.17], [0.32, 0.1], [0.37, 0.02]]); }, 0.032);
};
/** standing with legs apart, both arms over the pike on his shoulders, among wreath, barrels and an oval shield */
const pike = (s: Sculpt) => {
  begin(s); swag(s, -1.85, 0.95, -0.6, 0.42, 13);
  s.piece(() => s.ell([0.1, 0.2, -0.15], [1.2, 0.2, 0.4], { k: 0.05 }), 0.06);
  boy(s, { p: [-1.3, 0.16, 0.34], h: 3.2, ry: -4 }, { pelvis: [0, 0.68, 0], side: -3, lean: 3, twist: -6, head: { yaw: -14, pitch: 14, tilt: 9 }, footR: [-0.2, 0.05, 0.06], kneeR: [-0.3, 0, 1], footL: [0.27, 0.05, 0.02], kneeL: [0.5, 0.1, 1], handR: [-0.62, 1.13, 0.03], elbowR: [-0.3, -1, -0.3], fistR: true, handL: [0.44, 1.19, 0.02], elbowL: [0.7, -1, 0], fistL: true } as Pose,
    felt((a) => -0.12 + 0.62 * Math.max(0, Math.cos(a + 0.9)) ** 1.5 - 0.1 * Math.max(0, Math.cos(a - 1.6)), { h: 0.14, slouch: [0.01, 0.01, -0.01], plume: [[-0.08, 0.13, 0.08], [-0.1, 0.23, 0.09], [-0.17, 0.27, 0.06], [-0.24, 0.24, 0.0]] }));
  s.piece(() => { const a: V3 = [-3.05, 2.42, 0.3], b: V3 = [0.62, 2.62, 0.24]; s.tube([a, b], 0.04, { k: 0.01 }); s.tube([lerp(a, b, 0.02), lerp(a, b, -0.05), lerp(a, b, -0.13)], [0.05, 0.085, 0.01], { k: 0.01, squash: [[0, 0, 1], 0.4] }); s.ring(lerp(a, b, 0.03), 0.045, 0.02, norm(sub(b, a)), { k: 0.006 }); }, 0.03);
  // barrel upright at the corner, the wreath hung on it
  barrel(s, [-2.02, -0.75, 0.34], [-2.18, 1.85, 0.05], 0.22);
  for (const g of [0, 1]) bough(s, Array.from({ length: 12 }, (_, i): V3 => { const w = -1.2 + g * Math.PI + (i / 11) * 3.3; return [-2.98 + 0.56 * Math.cos(w), 0.42 + 0.56 * Math.sin(w), 0.18]; }), 0.3, 26, g);
  s.piece(() => s.ring([-2.98, 0.42, 0.18], 0.56, 0.085, [0, 0, 1]), 0.034);
  s.piece(() => { strand(s, [[-2.62, 0.86, 0.2], [-2.42, 0.92, 0.3], [-2.1, 0.86, 0.38], [-1.92, 0.78, 0.2]], [0.07, 0.09, 0.09, 0.06], { k: 0.02, folds: { n: 4, amp: 0.012 } }); strand(s, [[-2.62, 0.0, 0.24], [-2.4, -0.22, 0.38], [-2.1, -0.4, 0.5]], [0.05, 0.1, 0.06], { k: 0.02, folds: { n: 4, amp: 0.012 } }); }, 0.034);
  // empty cuirass behind the shield
  s.at({ pos: [0.12, 1.42, -0.1], rz: -20, rx: -4 }, () => s.piece(() => {
    s.ell([0, 0, 0], [0.5, 0.56, 0.36], { k: 0.03 }); s.ell([0, 0.36, 0], [0.46, 0.3, 0.3], { k: 0.06 }); s.ell([0, 0.72, 0], [0.2, 0.22, 0.18], { k: 0.02, cut: true }); for (const e of [-1, 1]) { s.ell([e * 0.52, 0.32, 0], [0.16, 0.2, 0.18], { k: 0.02, cut: true }); s.ell([e * 0.18, 0.26, 0.28], [0.18, 0.13, 0.07], { k: 0.05 }); }
    s.ring([0, 0.56, 0], 0.21, 0.04, [0, 1, 0.05], { k: 0.012 }); s.tube([[0, 0.4, 0.33], [0, 0, 0.39], [0, -0.4, 0.33]], 0.02, { k: 0.02, cut: true });
  }, 0.036));
  shield(s, { pos: [0.36, 0.78, 0.3], ry: 6, rz: -10, rx: -4 }, 0.92, 0.66, { dome: 0.2 });
  barrel(s, [0.35, 0.5, -0.45], [1.66, 0.42, 0.34], 0.27);
};
/** leaning back on a gun carriage, the right hand on its wheel, a plumed helmet and armour at his other side */
const rad = (s: Sculpt) => {
  begin(s); swag(s, -0.75, 2.0, 1.0, 0.42, 21, { ends: 0.1, top: 0.62 });
  s.piece(() => { s.ell([0.75, 0.3, -0.15], [1.1, 0.34, 0.42], { k: 0.06 }); s.ell([-1.35, 0.3, -0.05], [0.75, 0.32, 0.4], { k: 0.06 }); s.tube([[0.3, 0.5, -0.1], [1.05, 1.0, -0.3]], [0.2, 0.24], { k: 0.05 }); }, 0.06);
  boy(s, { p: [0.84, 0.42, -0.02], h: 3.15, ry: 16 }, { pelvis: [0, 0.66, -0.02], side: -5, lean: -5, twist: -10, head: { yaw: 34, pitch: 9, tilt: 3 }, footR: [-0.05, 0.05, 0.16], kneeR: [-0.1, 0.4, 1], footL: [0.17, 0.12, 0.06], kneeL: [0.5, 0.4, 1], handR: [-0.56, 0.82, 0.22], elbowR: [-0.7, -0.4, -0.6], palmR: { palm: [0.2, -1, 0], dir: [-0.5, -0.5, 0.6], curl: 0.55, spread: 0.25 }, handL: [0.3, 0.72, 0.04], elbowL: [1, 0.2, -0.6], palmL: { palm: [0, -1, 0], dir: [0.6, -0.4, 0.5], curl: 0.5 } } as Pose,
    burgonet({ peak: 0.045, sweep: true, tuft: [[0, 0.13, -0.1], [0, 0.25, -0.13], [0.01, 0.34, -0.1], [0.02, 0.36, -0.03]] }));
  // wheel
  s.at({ pos: [0.02, 1.25, 0.36], ry: -26, rx: -6 }, () => s.piece(() => {
    s.ring([0, 0, 0], 0.8, 0.085, [0, 0, 1], { k: 0.01 }); s.ring([0, 0, 0.055], 0.84, 0.04, [0, 0, 1], { k: 0.01 }); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.2; s.tube([[Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.03], [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.01], [Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0]], [0.055, 0.04, 0.055], { k: 0.012 }); }
    spun(s, [0, 0, -0.16], [0, 0, 1], [[0, 0.16], [0.12, 0.19], [0.26, 0.17], [0.3, 0.12], [0.42, 0.11], [0.44, 0.13], [0.48, 0.12], [0.5, 0.04]]);
  }, 0.03));
  // helmet with its plume over a breastplate
  s.at({ pos: [1.5, 1.42, 0.1], ry: 14, scale: 1.12 }, () => s.piece(() => {
    s.ell([0, -0.16, 0], [0.4, 0.3, 0.3], { k: 0.04 }); s.ell([0, -0.52, 0], [0.34, 0.3, 0.27], { k: 0.06 }); s.ring([0, -0.42, 0], 0.34, 0.035, [0, 1, 0], { k: 0.012 }); for (let i = 0; i < 9; i++) { const a = ((i - 4) / 9) * 3.4; s.tube([[Math.sin(a) * 0.35, -0.44, Math.cos(a) * 0.29], [Math.sin(a) * 0.4, -0.64, Math.cos(a) * 0.34], [Math.sin(a) * 0.42, -0.82, Math.cos(a) * 0.36]], [0.06, 0.07, 0.065], { k: 0.01, squash: [[Math.sin(a), 0, Math.cos(a)], 0.5] }); } for (const e of [-1, 1]) s.ell([e * 0.16, -0.1, 0.24], [0.17, 0.13, 0.08], { k: 0.04 }); s.tube([[0, 0.05, 0.3], [0, -0.35, 0.33]], 0.018, { k: 0.015, cut: true }); s.ell([0.02, 0.44, 0.0], [0.36, 0.33, 0.38], { k: 0.02 }); s.ell([0.04, 0.24, 0.32], [0.24, 0.25, 0.22], { k: 0.015, cut: true }); for (const e of [-1, 1]) s.sheet([0, 0.5, 1].map((u) => [0, 0.5, 1].map((v): V3 => [0.02 + e * (0.34 - 0.08 * u), 0.36 - 0.44 * u, -0.05 + 0.3 * v + 0.05 * u])), 0.05, { k: 0.015 });
    s.sheet([0, 1].map((u) => [-1, -0.5, 0, 0.5, 1].map((v): V3 => [0.02 + v * (0.35 - 0.06 * u), 0.42 + 0.08 * u + 0.05 * (1 - v * v), 0.16 + (0.2 + 0.2 * u) * Math.sqrt(1.05 - v * v)])), 0.05, { k: 0.015 }); s.ring([0, 0.1, 0], 0.32, 0.05, [0, 1, 0.1], { k: 0.02 });
    for (let i = 0; i < 6; i++) strand(s, [[0.02, 0.72 - i * 0.03, 0.1 - i * 0.09], [0.06 + (i % 2) * 0.05, 1.0 - i * 0.02, 0.06 - i * 0.09], [0.16 + (i % 2) * 0.08, 1.08 - i * 0.05, 0.16 - i * 0.1]], [0.07, 0.1, 0.05], { k: 0.014, bump: { size: 0.08, amp: 0.016, long: 1.5 } });
  }, 0.034));
  // drum and fluted shield at the inner side, torn colours falling from them over the edge
  drum(s, [-1.95, 1.3, -0.38], [-1.74, 1.38, 0.2], 0.42);
  shield(s, { pos: [-1.08, 1.26, 0.0], ry: 8, rx: -8, rz: 14 }, 0.48, 0.5, { dome: 0.4 });
  for (const [a, b, h] of [[-2.1, -0.7, 0.62], [-2.12, -0.95, 0.42], [-2.0, -0.55, 0.36]]) bough(s, [[b, 0.84, 0.42], [b - 0.12, 0.95 + h * 0.8, 0.4], [(a + b) / 2, 1.05 + h, 0.34], [a + 0.12, 0.95 + h * 0.75, 0.34], [a, 0.8, 0.36]], 0.34, 20, h * 9);
  throwOver(s, [[[-2.08, 0.98, 0.18], [-1.7, 0.92, 0.36], [-1.2, 0.86, 0.38], [-0.7, 0.8, 0.36]], [[-2.05, 0.62, 0.42], [-1.7, 0.55, 0.52], [-1.2, 0.5, 0.55], [-0.72, 0.5, 0.52]], [[-2.02, 0.2, 0.6], [-1.65, 0.1, 0.68], [-1.2, 0.05, 0.68], [-0.8, 0.12, 0.62]]], { folds: 6, amp: 0.085, thick: 0.06, seed: 31, clear: false, hem: 0.09 }, 0.036);
  s.piece(() => { for (let i = 0; i < 9; i++) { const x = -2.0 + i * 0.155, y = [0.08, 0.0, -0.1, -0.26, -0.16, -0.06, -0.3, -0.2, 0.05][i], d = 0.05 * Math.sin(i * 1.9); strand(s, [[x - d, 0.62, 0.5], [x - d * 0.4, 0.22, 0.68], [x + d, y, 0.7]], [0.08, 0.12, 0.12], { k: 0.06, squash: [[0, 0, 1], 0.7], folds: { n: 3, amp: 0.02 } }); } }, 0.036);
};

const Z = { place: 'Stubenring 1', artist: 'unknown', year: '1913', y: 35.15, fixed: true, photo: 'stubenring-putti' };
const about = 'One of the four bronze children who play soldier with captured arms on the roof edge of the former War Ministry.';
const W = (id: string, name: string, x: number, z: number, facing: number, build: Work['build']): Work => ({ ...Z, id: `stubenring-putto-${id}`, name, about, x, z, facing, build } as Work);
export default works(
  W('hut', 'Child with a sword and a lion’s skin', 961.01, -458.22, 280.2, hut),
  W('helm', 'Child with a helmet and a gun', 958.78, -445.82, 280.2, helm),
  W('pike', 'Child with a pike', 951.46, -404.56, 279.8, pike),
  W('rad', 'Child at a cannon’s wheel', 949.32, -392.14, 279.8, rad),
);
