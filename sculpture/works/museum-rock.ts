import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { breeches, buttons, coat, cuff, frill, shawl, shoe, sleeve, vest, type Ctx } from './park-lib.ts';
import { SIDES, TAU, bare, cloth, fine, folds, headOf, pinions, strand, turnTo, type Fig, type Side } from './museum-lib.ts';

/** Tailoring from the Middle Ages to 1800 and the tools of scholars and artists, for the later figures on the two museums. */
export const ctx = (c: Fig): Ctx => ({ s: c.s, j: c.j, H: headOf(c), T: c.T, f: (fn: () => void) => c.s.detail(fn, 0.0125 * c.s.scale, 0.7), p: (fn: () => void) => c.s.detail(fn, 0.011 * c.s.scale, 0.7) }) as unknown as Ctx;

/** slashed and puffed limb: n puffs from a to b, bands between them */
export function puffs(s: Sculpt, a: V3, b: V3, r: number, n: number, o: { slash?: number; seed?: number; taper?: number } = {}) {
  const d = norm(sub(b, a));
  for (let i = 0; i < n; i++) {
    const q = r * (1 - ((o.taper ?? 0.2) * i) / n), p = (t: number) => lerp(a, b, (i + t) / n);
    s.tube([p(0.02), p(0.3), p(0.62), p(0.98)], [q * 0.72, q * 0.98, q, q * 0.68], { k: 0.012, folds: { n: o.slash ?? 9, amp: q * 0.13, phase: (o.seed ?? 0) + i * 0.4 } });
    s.ring(p(1), q * 0.74, q * 0.14, d, { k: 0.006 });
  }
}
/** stock wound round the neck, its frill lying on the breast down to y (never up to the chin of a bowed head) */
export function neckcloth(c: Fig, y = 0.32, w = 0.045) {
  const { s, T, F } = c, n = sub(T(0, 1, 0.12), T(0, 0, 0));
  for (const h of [0.55, 0.578, 0.606]) s.ring(T(0, h, 0.006), 0.06, 0.017, n, { k: 0.007 });
  s.ball(F(0, 0.51, 0.012), 0.024, { k: 0.008 });
  const rows = [0.505, 0.47, 0.43, (0.43 + y) / 2, y].map((h, r) => Array.from({ length: 13 }, (_, i) => { const q = i / 6 - 1; return F(q * w * (0.42 + 0.17 * r), h - 0.012 * Math.abs(q), 0.012 + 0.01 * (1 + Math.cos(i * Math.PI * 0.66)) * Math.min(1, 0.4 + r * 0.3)); }));
  s.sheet(rows, 0.015, { k: 0.003 });
}
/** knee breeches, buckled shoes, waistcoat, open coat with cuffs, frills and jabot */
export function rococo(c: Fig, cell: number, o: { seed?: number; hem?: number; flare?: number; front?: number[]; stock?: boolean; cuffs?: number; amp?: number; long?: number; tail?: boolean; boots?: boolean } = {}) {
  const C = ctx(c), { s } = c, sd = o.seed ?? 4;
  breeches(C);
  for (const e of SIDES) if (!o.boots) shoe(C, e, { buckle: true });
  bare(c, SIDES, () => {
    fine(s, cell * 0.78, () => {
      vest(C, { low: o.long ?? -0.2, amp: 0.007 });
      coat(C, { front: o.front ?? [38, 30, 32, 44], hem: o.hem ?? 0.48, flare: o.flare ?? 0.29, folds: 11, amp: o.amp ?? 0.036, seed: sd, back: o.tail ? 0.08 : 0 });
    });
  });
  for (const e of SIDES) sleeve(C, e, 0.068, { end: 1.86, amp: 0.013, folds: 6 });
  s.detail(() => {
    for (const e of SIDES) { if (o.cuffs !== 0) cuff(C, e, 1.42, 1.8, 0.083 * (o.cuffs ?? 1), { lace: false }); if (!o.stock) frill(C, e, 1.95, 0.044, 0.045); }
    neckcloth(c, o.stock ? 0.4 : 0.31, o.stock ? 0.036 : 0.048);
  }, 0.0165, 0.8);
  s.detail(() => {
    buttons(C, 0.0, 0.31, 0.0, -0.12, 8, 0.012);
    for (const e of SIDES) for (let i = 0; i < 7; i++) { const y = 0.36 - i * 0.075, p = c.F(e * (0.112 + 0.004 * i), y, 0.004); s.ball(p, 0.013, { k: 0.004 }); }
    // pocket flaps
    for (const e of SIDES) { const P = c.j.pelvis, a = c.F(e * 0.15, -0.08, 0.004); void P; s.slab(a, [0.1, 0.045, 0.022], 0.008, { k: 0.006, ry: e * 38, rz: -e * 8 }); }
  }, 0.0145, 0.8);
}
/** long open gown of the Renaissance over a doublet, broad (fur) collar, puffed upper sleeves */
export function schaube(c: Fig, cell: number, o: { hem?: number; seed?: number; fur?: boolean; puff?: boolean; under?: number; w?: number } = {}) {
  const C = ctx(c), { s, j } = c, sd = o.seed ?? 5, h = o.hem ?? 0.3;
  let G: V3[][] = [];
  bare(c, SIDES, () => fine(s, cell * 0.78, () => {
    vest(C, { low: o.under ?? -0.25, amp: 0.012, flare: 1.2 });
    G = coat(C, { front: [44, 34, 28, 30], w: 0.215, waist: 0.205, hem: h, flare: 0.31, folds: 13, amp: 0.042, top: 0.2, seed: sd });
  }));
  for (const e of SIDES) {
    const [S, E, A] = e > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
    if (o.puff !== false) strand(s, [add(S, [0, 0.02, 0]), lerp(S, E, 0.3), lerp(S, E, 0.62), lerp(S, E, 0.8)], [0.09, 0.115, 0.108, 0.085], { k: 0.02, folds: { n: 9, amp: 0.014, phase: e } });
    sleeve(C, e, 0.064, { end: 1.92, amp: 0.013 });
    s.ring(lerp(E, A, 0.9), 0.05, 0.012, norm(sub(A, E)), { k: 0.006 });
  }
  s.detail(() => {
    shawl(C, G, { r0: 1, r1: 6.5, w: 0.088, notch: 0, t: 0.04 });
    s.ring(c.T(0, 0.575, 0.0), 0.062, 0.02, sub(c.T(0, 1, 0.12), c.T(0, 0, 0)), { k: 0.008 });
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = -1.1 + (i / 24) * 2.2; return c.F(Math.sin(a) * 0.12, 0.075, 0.004); }), 0.014, { k: 0.006 });
    if (o.fur) for (const e of SIDES) strand(s, [0, 1, 2, 3, 4].map((i) => c.F(e * (0.1 - 0.008 * i), 0.44 - i * 0.1, 0.012)), 0.032, { k: 0.012, bump: { size: 0.034, amp: 0.008, long: 1.6 } });
  }, 0.018, 0.8);
}
/** hooded cape and habit of a friar: gown, scapular, mantle */
export function scapular(c: Fig, cell: number, o: { hem?: number; w?: number; seed?: number } = {}) {
  const { j, F } = c, w = o.w ?? 0.12, z = Math.max(j.kneeL[2], j.kneeR[2]) + 0.13, x = (j.footL[0] + j.footR[0]) / 2, h = o.hem ?? 0.2;
  cloth(c.s, cell, 1, [[F(-w * 0.7, 0.5, 0.02), F(0, 0.47, 0.02), F(w * 0.7, 0.5, 0.02)], [F(-w, 0.3, 0.025), F(0, 0.29, 0.02), F(w, 0.3, 0.025)], [F(-w, 0.05, 0.03), F(0, 0.05, 0.03), F(w, 0.05, 0.03)], [[x - w, 0.6, z - 0.03], [x, 0.6, z], [x + w, 0.6, z - 0.03]], [[x - w * 1.1, h, z - 0.02], [x, h, z + 0.02], [x + w * 1.1, h, z - 0.02]]], { folds: 4, amp: 0.022, top: 0.25, seed: o.seed ?? 3, hem: 0.012 });
}
/** short gathered cape round the shoulders with a hood fallen on the back */
export function capelet(c: Fig, cell: number, o: { low?: number; seed?: number; hood?: boolean } = {}) {
  const { s, j } = c, N = j.neck, A = j.shoulderR, B = j.shoulderL, l = o.low ?? 0.2, e = (p: V3, x: number, y: number, z: number): V3 => add(p, [x, y, z]);
  cloth(s, cell, 1, [
    [e(N, -0.05, 0.0, 0.085), e(N, -0.09, 0.03, 0.0), e(N, 0, 0.05, -0.085), e(N, 0.09, 0.03, 0), e(N, 0.05, 0, 0.085)],
    [c.F(-0.06, 0.42, 0.03), e(A, -0.03, 0.055, 0.03), e(N, 0, -0.06, -0.15), e(B, 0.03, 0.055, 0.03), c.F(0.06, 0.42, 0.03)],
    [c.F(-0.05, 0.52 - l, 0.035), e(A, -0.09, -l * 0.6, 0.04), e(N, 0, -l * 1.1, -0.19), e(B, 0.09, -l * 0.6, 0.04), c.F(0.05, 0.52 - l, 0.035)],
  ], { folds: 8, amp: 0.022, top: 0.25, seed: o.seed ?? 4, hem: 0.012 });
  if (o.hood !== false) s.piece(() => { for (const [r, y, z, t] of [[0.105, 0.0, -0.05, 0.036], [0.125, -0.05, -0.085, 0.036], [0.1, -0.1, -0.13, 0.036]]) s.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = Math.PI * (0.42 + (i / 12) * 1.16); return add(N, [Math.sin(a) * r, y + 0.02 * Math.cos(a), Math.cos(a) * r * 0.8 + z + 0.05]); }), t, { k: 0.02 }); }, cell * 0.8);
}
/** doublet with slashed upper sleeves and short padded breeches, hose, a cloak from the shoulders if wanted */
export function hose(c: Fig, cell: number, o: { low?: number; seed?: number } = {}) {
  const { s, j } = c, C = ctx(c), low = o.low ?? 0.55;
  for (const e of SIDES) {
    const [K, F] = e > 0 ? [j.kneeL, j.footL] : [j.kneeR, j.footR], P = add(j.pelvis, [e * 0.085, 0.05, 0]);
    s.tube([P, lerp(P, K, 0.25), lerp(P, K, low * 0.75), lerp(P, K, low)], [0.12, 0.146, 0.138, 0.09], { k: 0.02, folds: { n: 11, amp: 0.015, phase: e } });
    s.ring(lerp(P, K, low), 0.086, 0.015, norm(sub(K, P)), { k: 0.006 }); s.ring(lerp(K, F, 0.14), 0.057, 0.012, norm(sub(K, F)), { k: 0.006 });
    shoe(C, e, { square: true });
  }
  bare(c, SIDES, () => fine(s, cell * 0.78, () => { vest(C, { low: -0.09, amp: 0.012, flare: 1.18 }); }));
  for (const e of SIDES) { const [S, E, A] = e > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR]; puffs(s, add(S, [0, 0.015, 0]), lerp(S, E, 0.92), 0.098, 2, { seed: e, slash: 9 }); sleeve(C, e, 0.06, { end: 1.93, amp: 0.012 }); void A; }
  s.detail(() => { buttons(C, 0, 0.5, 0, 0.12, 8, 0.012); s.tube(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU; return c.T(Math.sin(a) * 0.176, 0.06, Math.cos(a) * 0.158 + 0.01); }), 0.016, { k: 0.006 }); s.ring(c.T(0, 0.575, 0), 0.063, 0.021, sub(c.T(0, 1, 0.12), c.T(0, 0, 0)), { k: 0.008 }); }, 0.0165, 0.8);
}
/** flat linen collar lying on the shoulders, or with `bands` two tabs of a cleric */
export function collar(c: Fig, o: { r?: number; bands?: boolean } = {}) {
  const { s, j, F } = c, N = j.neck, r = o.r ?? 0.15;
  s.detail(() => {
    if (o.bands) { s.ring(add(N, [0, 0.045, 0.008]), 0.062, 0.017, c.j.headUp, { k: 0.006 }); for (const e of SIDES) s.sheet([0.0, 0.5, 1].map((t) => [-1, 1].map((q) => F(e * (0.022 + 0.006 * t) + q * 0.016, 0.52 - t * 0.12, 0.012))), 0.014, { k: 0.004 }); return; }
    s.sheet([0, 0.5, 1].map((t) => Array.from({ length: 21 }, (_, i): V3 => { const a = 0.12 + (i / 20) * (TAU - 0.24), q = 0.066 + (r - 0.066) * t, p: V3 = [N[0] + Math.sin(a) * q * 1.12, 0, N[2] + Math.cos(a) * q * 0.95]; const front = Math.cos(a) > 0.5; return front ? add(F(p[0] - N[0], 0.53 - t * 0.1, 0), [0, 0, 0.012]) : [p[0], N[1] + 0.045 - t * (Math.cos(a) < -0.3 ? 0.06 : 0.02), p[2]]; })), 0.017, { k: 0.005 });
  }, 0.016, 0.8);
}
/** the front edges and clasp of a cope as raised bands with bosses */
export function orphrey(c: Fig, lines: V3[][], r = 0.024) {
  c.s.detail(() => { for (const l of lines) { strand(c.s, l, r, { k: 0.008, squash: [[0, 0, 1], 0.5] }); for (let i = 0; i + 1 < l.length; i++) for (const t of [0.2, 0.6]) c.s.ball(add(lerp(l[i], l[i + 1], t), [0, 0, r * 0.5]), r * 0.55, { k: 0.004 }); } }, 0.0155, 0.8);
}
// ---- tools
type B3 = [V3, V3, V3];
const at3 = (p: V3, b: B3) => (x: number, y: number, z: number): V3 => add(p, add(mul(b[0], x), add(mul(b[1], y), mul(b[2], z))));
export function hammer(s: Sculpt, g: V3, d: V3, L = 0.34, w = 0.14, h = 0.06) { const u = norm(d), x = norm(cross(u, [0, 0.2, 1])); s.tube([add(g, mul(u, -L * 0.35)), add(g, mul(u, L * 0.65))], 0.0145, { k: 0.003 }); s.slab(add(g, mul(u, L * 0.65)), [w, h, h], 0.008, { k: 0.004, basis: [x, u, cross(x, u)] }); }
export function mallet(s: Sculpt, g: V3, d: V3) { const u = norm(d), at = (t: number): V3 => add(g, mul(u, t)); s.tube([at(-0.08), at(0.08)], 0.016, { k: 0.003 }); s.tube([at(0.08), at(0.12), at(0.19), at(0.235)], [0.045, 0.062, 0.07, 0.055], { k: 0.006 }); }
export function chisel(s: Sculpt, g: V3, d: V3) { const u = norm(d); s.limb(add(g, mul(u, -0.1)), add(g, mul(u, 0.12)), 0.0125, 0.011, { k: 0.003 }); }
export function compasses(s: Sculpt, g: V3, d: V3, L = 0.3, spread = 0.09, x: V3 = [1, 0, 0]) { const u = norm(d); s.ball(g, 0.024, { k: 0.004 }); for (const e of SIDES) s.tube([g, add(g, add(mul(u, L), mul(x, e * spread)))], [0.014, 0.005], { k: 0.004 }); s.tube([add(g, mul(u, -0.02)), add(g, mul(u, -0.07))], 0.012, { k: 0.003 }); }
export function palette(s: Sculpt, p: V3, b: B3) { const P = at3(p, b); s.sheet([0.08, 1].map((q) => Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU, r = q * (1 - 0.22 * Math.exp(-((a - 1.2) ** 2) * 6)); return P(Math.cos(a) * 0.17 * r, Math.sin(a) * 0.125 * r, 0); })), 0.018, { k: 0.004 }); for (let i = 0; i < 7; i++) s.ball(P(-0.12 + Math.cos(i * 0.5 + 0.8) * 0.02 + i * 0.03, 0.075 - Math.abs(i - 2) * 0.012, 0.014), 0.018, { k: 0.006 }); for (let i = 0; i < 4; i++) s.tube([P(0.02 + i * 0.012, -0.05, 0.02), P(-0.1 + i * 0.03, -0.27, 0.05 + i * 0.01)], [0.006, 0.01], { k: 0.003 }); }
export function telescope(s: Sculpt, a: V3, b: V3) { const at = (t: number) => lerp(a, b, t), n = norm(sub(b, a)); s.drum(at(0), at(0.36), 0.028, { k: 0.003 }); s.drum(at(0.34), at(0.7), 0.035, { k: 0.003 }); s.drum(at(0.68), at(1), 0.042, { k: 0.003 }); for (const [t, r] of [[0.02, 0.03], [0.35, 0.036], [0.69, 0.043], [0.98, 0.045]]) s.ring(at(t), r, 0.007, n, { k: 0.003 }); s.drum(at(0.985), at(1.03), 0.034, { k: 0.003, cut: true }); }
/** flowering plant from the hand: stalk with leaves and `kind` of bloom */
export function plant(s: Sculpt, g: V3, d: V3, L = 0.34, kind: 'tulip' | 'bells' | 'star' | 'fern' = 'star', seed = 1) {
  const u = norm(d), x = norm(cross(u, [0, 0, 1])), z = cross(x, u), at = (t: number, a = 0, r = 0): V3 => add(add(g, mul(u, t * L)), add(mul(x, Math.cos(a) * r), mul(z, Math.sin(a) * r)));
  s.tube([at(-0.3), at(0.3, seed, 0.012), at(1)], [0.009, 0.008, 0.007], { k: 0.003 });
  for (let i = 0; i < (kind === 'fern' ? 11 : 6); i++) { const t = 0.12 + (i / (kind === 'fern' ? 11 : 6)) * 0.75, a = kind === 'fern' ? (i % 2) * Math.PI : i * 2.4 + seed, l = (kind === 'fern' ? 0.13 : 0.1) * (1 - 0.5 * t); s.tube([at(t), at(t + 0.1, a, l * 0.55), at(t + 0.1, a, l)], [0.007, 0.024, 0.005], { k: 0.004, squash: [u, 0.45] }); }
  if (kind === 'tulip') for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s.tube([at(1), at(1.14, a, 0.034), at(1.3, a, 0.024)], [0.014, 0.024, 0.006], { k: 0.004 }); }
  if (kind === 'bells') for (const e of SIDES) { const b = at(1.0, e > 0 ? 0 : Math.PI, 0.06); s.tube([at(0.92), at(1.08, e > 0 ? 0 : Math.PI, 0.035), b], 0.007, { k: 0.003 }); s.tube([b, add(b, [0, -0.035, 0]), add(b, [0, -0.07, 0])], [0.014, 0.024, 0.036], { k: 0.004, cut: true }); }
  if (kind === 'star') { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; s.tube([at(1), at(1.06, a, 0.035), at(1.04, a, 0.07)], [0.01, 0.018, 0.005], { k: 0.003 }); } s.ball(at(1.05), 0.02, { k: 0.004 }); }
}
export function skull(s: Sculpt, p: V3, r: number, b: B3) { const P = at3(p, b), q = r / 0.09; s.ell(P(0, 0.02 * q, -0.015 * q), [r * 0.86, r * 0.9, r * 1.08], { k: 0.006, basis: b }); s.ell(P(0, -0.045 * q, 0.05 * q), [r * 0.55, r * 0.5, r * 0.45], { k: 0.018, basis: b }); for (const e of SIDES) { s.ell(P(e * 0.033 * q, -0.008 * q, 0.085 * q), [0.021 * q, 0.02 * q, 0.028 * q], { k: 0.006, basis: b, cut: true }); s.tube([P(e * 0.03 * q, -0.04 * q, 0.075 * q), P(e * 0.072 * q, -0.03 * q, 0.04 * q), P(e * 0.075 * q, -0.02 * q, 0)], 0.011 * q, { k: 0.008 }); } s.ell(P(0, -0.035 * q, 0.095 * q), [0.011 * q, 0.017 * q, 0.02 * q], { k: 0.004, basis: b, cut: true }); s.tube([P(-0.035 * q, -0.075 * q, 0.08 * q), P(0, -0.078 * q, 0.1 * q), P(0.035 * q, -0.075 * q, 0.08 * q)], 0.006 * q, { k: 0.003, cut: true }); }
/** model of a domed church (byzantine) or a two-towered minster on a plate */
export function churchModel(s: Sculpt, p: V3, h: number, kind: 'dome' | 'towers' | 'palace', ry = 0) {
  s.at({ pos: p, ry, scale: h }, () => s.detail(() => {
    s.slab([0, 0.03, 0], [0.78, 0.06, 0.78], 0.01, { k: 0.004 });
    if (kind === 'dome') { s.slab([0, 0.2, 0], [0.6, 0.32, 0.6], 0.01, { k: 0.004 }); s.drum([0, 0.34, 0], [0, 0.55, 0], 0.24, { k: 0.004 }); s.ell([0, 0.55, 0], [0.26, 0.24, 0.26], { k: 0.004 }); s.ring([0, 0.55, 0], 0.255, 0.02, [0, 1, 0], { k: 0.004 }); s.ball([0, 0.82, 0], 0.04, { k: 0.01 }); s.tube([[0, 0.8, 0], [0, 0.95, 0]], 0.018, { k: 0.004 }); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.ell([x * 0.24, 0.34, z * 0.24], [0.17, 0.13, 0.17], { k: 0.006 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.slab([Math.sin(a) * 0.25, 0.45, Math.cos(a) * 0.25], [0.05, 0.1, 0.05], 0.01, { k: 0.004, cut: true }); } for (const x of [-0.17, 0, 0.17]) s.slab([x, 0.16, 0.31], [0.09, 0.18, 0.06], 0.03, { k: 0.004, cut: true }); }
    else if (kind === 'towers') { s.slab([0, 0.24, -0.05], [0.34, 0.4, 0.66], 0.01, { k: 0.004 }); s.tube([[0, 0.42, 0.24], [0, 0.42, -0.36]], 0.19, { k: 0.004 }); for (const e of SIDES) { s.slab([e * 0.23, 0.32, 0.24], [0.22, 0.58, 0.24], 0.01, { k: 0.004 }); s.tube([[e * 0.23, 0.58, 0.24], [e * 0.23, 0.98, 0.24]], [0.13, 0.012], { k: 0.004 }); for (const y of [0.25, 0.47]) s.slab([e * 0.23, y, 0.37], [0.07, 0.14, 0.05], 0.02, { k: 0.004, cut: true }); } s.slab([0, 0.14, 0.3], [0.12, 0.2, 0.08], 0.05, { k: 0.004, cut: true }); s.ring([0, 0.36, 0.28], 0.07, 0.015, [0, 0, 1], { k: 0.004 }); }
    else { s.slab([0, 0.26, 0], [0.66, 0.42, 0.5], 0.008, { k: 0.004 }); s.slab([0, 0.48, 0], [0.74, 0.05, 0.58], 0.01, { k: 0.004 }); s.drum([0, 0.5, 0], [0, 0.66, 0], 0.17, { k: 0.004 }); s.ell([0, 0.66, 0], [0.18, 0.19, 0.18], { k: 0.004 }); s.drum([0, 0.82, 0], [0, 0.92, 0], 0.045, { k: 0.004 }); s.ball([0, 0.95, 0], 0.035, { k: 0.004 }); for (let i = 0; i < 6; i++) s.drum([-0.26 + i * 0.104, 0.07, 0.29], [-0.26 + i * 0.104, 0.42, 0.29], 0.024, { k: 0.004 }); s.tube([[-0.24, 0.51, 0.26], [0, 0.62, 0.26], [0.24, 0.51, 0.26]], 0.025, { k: 0.004 }); s.slab([0, 0.47, 0.29], [0.7, 0.05, 0.1], 0.008, { k: 0.004 }); }
  }, 0.0135, 0.8));
}
/** broad-brimmed hat turned up at one side, with a plume */
export function plumedHat(c: Fig, sg: Side, o: { r?: number; plume?: boolean } = {}) {
  const { s } = c, H = headOf(c), r = o.r ?? 0.2;
  s.detail(() => {
    s.tube([H(0, 0.06, -0.01), H(0, 0.12, -0.012), H(0, 0.185, -0.015)], [0.104, 0.1, 0.083], { k: 0.012 });
    s.sheet([0.092, r * 0.75, r].map((q, k) => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU, up = Math.max(0, sg * Math.sin(a)) ** 2; return H(Math.sin(a) * (q - up * k * 0.035), 0.075 + 0.012 * Math.sin(a * 2 + 1) * k + up * k * 0.052, -0.012 + Math.cos(a) * q * 1.03); })), 0.02, { k: 0.008 });
    s.ring(H(0, 0.088, -0.012), 0.102, 0.013, H.u, { k: 0.005 });
    if (o.plume !== false) for (let i = 0; i < 2; i++) strand(s, [H(sg * 0.1, 0.11, 0.05 - i * 0.03), H(sg * 0.13, 0.18, -0.04 - i * 0.03), H(sg * 0.1, 0.17, -0.15 - i * 0.02), H(sg * 0.06, 0.08, -0.23 - i * 0.02)], [0.02, 0.036, 0.034, 0.012], { k: 0.005, bump: { size: 0.034, amp: 0.006, long: 1.6 } });
  }, 0.0155, 0.8);
}
/** bird of prey sitting upright, h high, front +Z: folded wings, scaled breast, hooked beak, claws */
export function raptor(s: Sculpt, p: V3, h: number, cell: number, o: { turn?: number; look?: number } = {}) {
  s.at({ pos: p, scale: h, ry: o.turn ?? 0 }, () => {
    const L = ((o.look ?? 30) * Math.PI) / 180, f: V3 = [Math.sin(L), 0, Math.cos(L)], x: V3 = [Math.cos(L), 0, -Math.sin(L)], H = (a: number, b: number, d: number): V3 => [x[0] * a + f[0] * d, 0.88 + b, 0.03 + x[2] * a + f[2] * d];
    s.piece(() => {
      strand(s, [[0, 0.1, -0.05], [0, 0.32, 0.02], [0, 0.55, 0.05], [0, 0.74, 0.03], [0, 0.86, 0.03]], [0.09, 0.17, 0.185, 0.115, 0.085], { k: 0.02 });
      s.ell(H(0, 0.0, 0.01), [0.085, 0.082, 0.1], { k: 0.02, ry: o.look ?? 30 }); strand(s, [H(0, 0.02, 0.08), H(0, 0.015, 0.15), H(0, -0.025, 0.19), H(0, -0.07, 0.18)], [0.04, 0.034, 0.022, 0.006], { k: 0.012 });
      for (const e of SIDES) { strand(s, [H(e * 0.035, 0.05, 0.09), H(e * 0.07, 0.045, 0.05), H(e * 0.075, 0.02, 0.0)], [0.016, 0.02, 0.01], { k: 0.01 }); s.limb([e * 0.08, 0.2, 0.05], [e * 0.085, 0.05, 0.08], 0.075, 0.03, { k: 0.02 }); for (const q of [-1, 0, 1]) strand(s, [[e * 0.085, 0.045, 0.08], [e * 0.085 + q * 0.04, 0.04, 0.13], [e * 0.085 + q * 0.055, 0.0, 0.16]], [0.022, 0.02, 0.008], { k: 0.008 }); }
      for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) { const a = ((i + (r % 2) * 0.5) / 5 - 0.5) * 1.9, y = 0.7 - r * 0.085, R = 0.13 + 0.06 * Math.sin(((0.76 - y) / 0.5) * 2.2); s.tube([[Math.sin(a) * R, y, 0.045 + Math.cos(a) * R], [Math.sin(a) * (R + 0.012), y - 0.075, 0.045 + Math.cos(a) * (R + 0.012)]], [0.032, 0.012], { k: 0.006 }); }
      s.slab([0, 0.0, -0.13], [0.16, 0.26, 0.04], 0.01, { k: 0.01, rx: 18 });
      for (const e of SIDES) pinions(s, [[e * 0.1, 0.7, 0.05], [e * 0.2, 0.68, 0.02], [e * 0.23, 0.55, -0.04]], [[e * 0.17, 0.2, 0.08], [e * 0.16, 0.05, -0.04], [e * 0.08, -0.02, -0.14]], cell / h, { n: 6, w: 0.045, face: [e, 0, 0.45], r: 0.05 });
    }, cell);
    s.detail(() => { for (const e of SIDES) { s.ball(H(e * 0.066, 0.02, 0.055), 0.018, { k: 0.004 }); } s.tube([H(-0.03, -0.005, 0.11), H(0, -0.012, 0.17), H(0.03, -0.005, 0.11)], 0.005, { k: 0.003, cut: true }); }, cell * 0.75, 0.8);
  });
}
export { folds, turnTo };
export default [];
