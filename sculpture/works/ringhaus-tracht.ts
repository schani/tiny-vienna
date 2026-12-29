import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { lionRelief } from './palace-lib.ts';
import { SIDES, TAU, cloth, lay, turnTo, val, type Fig, type Side } from './ringhaus-lib.ts';

/** Costume and arms of the figures of the City Hall: plate armour, slashed puffs, aprons, caps, heraldic shields. All in figure units (man of 1.8 m). */
export type HF = (x: number, y: number, z: number) => V3;
type B3 = [V3, V3, V3];
/** frame of the head: x own left, y up, z the look */
export const headFrame = (c: Fig, size = 1): HF & { B: B3 } => {
  const { head, look, headUp } = c.j, x = norm(cross(headUp, look));
  return Object.assign((a: number, b: number, d: number): V3 => add(head, mul(add(add(mul(x, a), mul(headUp, b)), mul(look, d)), size)), { B: [x, headUp, look] as B3 });
};
/** turned solid round the axis `ax` through o: profile [along the axis, radius]; hollow below the first point if `cup` */
export function spun(s: Sculpt, o: V3, ax: V3, P: Array<[number, number]>, k = 0.004) {
  const a = norm(ax), lo = P[0][0], hi = P[P.length - 1][0], R0 = Math.max(...P.map((q) => q[1]));
  s.shape((x, y, z) => {
    const dx = x - o[0], dy = y - o[1], dz = z - o[2], t = dx * a[0] + dy * a[1] + dz * a[2], r = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - t * t));
    let i = 0;
    while (i < P.length - 2 && t > P[i + 1][0]) i++;
    const q = Math.max(0, Math.min(1, (t - P[i][0]) / (P[i + 1][0] - P[i][0]))), sl = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]);
    return Math.max((r - P[i][1] - (P[i + 1][1] - P[i][1]) * q) / Math.sqrt(1 + Math.min(16, sl * sl)), t - hi, lo - t);
  }, add(o, mul(a, (lo + hi) / 2)), Math.hypot(R0, (hi - lo) / 2) * 1.05, { k });
}
/** round plate seen from the side `out` at p */
const disc = (s: Sculpt, p: V3, out: V3, r: number, t = 0.014) => { s.drum(add(p, mul(out, -t)), add(p, mul(out, t)), r, { k: 0.004 }); s.ring(add(p, mul(out, t)), r * 0.92, 0.008, out, { k: 0.003 }); s.ball(add(p, mul(out, t * 1.2)), r * 0.3, { k: 0.004 }); };

/** plates that overlap from a to b: n steps, each flaring to its lower edge */
export function lames(s: Sculpt, a: V3, b: V3, r0: number, r1: number, n: number) {
  for (let i = 0; i < n; i++) {
    const p = lerp(a, b, i / n), q = lerp(a, b, (i + 1.12) / n), r = r0 + ((r1 - r0) * i) / n;
    s.limb(p, q, r * 0.93, r * 1.05, { k: 0.003 });
  }
}
const mailBump = { size: 0.045, amp: 0.008 };
/** short skirt of ring mail, scales or studded leather from the waist to `hem`, over the thighs */
export function kilt(c: Fig, cell: number, o: { hem?: number; kind?: 'mail' | 'studs' | 'ribs' | 'plain'; wide?: number } = {}) {
  const { s, j, T } = c, P = j.pelvis, hem = o.hem ?? 0.62, w = o.wide ?? 0.215, kn = lerp(j.kneeL, j.kneeR, 0.5);
  const q = Math.min(1, (P[1] - hem) / Math.max(0.2, P[1] - kn[1])), h: V3 = [P[0] + (kn[0] - P[0]) * q, hem, P[2] + (kn[2] - P[2]) * q], up = T(0, 0.1, 0);
  const kind = o.kind ?? 'mail';
  s.detail(() => {
    s.limb(up, add(h, [0, -0.1, 0]), 0.148, w + 0.015, { k: 0.02, squash: [[0, 0, 1], 0.84], ...(kind === 'mail' ? { bump: mailBump } : { folds: { n: kind === 'ribs' ? 22 : 13, amp: kind === 'ribs' ? 0.014 : 0.024 } }) });
    s.slab(add(h, [0, -0.3, 0]), [1.2, 0.6, 1.2], 0.004, { cut: true, k: 0.003 });
    // points along the lower edge
    const n = kind === 'plain' ? 0 : 24;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p: V3 = [h[0] + Math.sin(a) * w * 0.99, hem, h[2] + Math.cos(a) * w * 0.83]; s.tube([add(p, [0, 0.05, 0]), add(p, [0, -0.012, 0])], [0.027, 0.023], { k: 0.006 }); }
    if (kind === 'studs') for (const v of [0.3, 0.68]) for (let i = 0; i < 14; i++) { const a = ((i + v) / 14) * TAU, r = 0.148 + (w - 0.148) * v + 0.008, p = lerp(up, h, v); s.ball([p[0] + Math.sin(a) * r, p[1], p[2] + Math.cos(a) * r * 0.84], 0.015, { k: 0.003 }); }
  }, cell * 0.8, 0.8);
}
export interface Harness { skirt?: 'mail' | 'studs' | 'ribs' | 'plain' | 'none'; hem?: number; breast?: 'keel' | 'studs' | 'plain'; pauldron?: 'round' | 'mail' | 'wings'; tassets?: boolean; legs?: 'full' | 'knees' | 'none'; gorget?: boolean }
/** plate armour laid over a figure dressed in 'trousers' or 'breeches' */
export function harness(c: Fig, cell: number, o: Harness = {}) {
  const { s, j, T } = c;
  s.detail(() => {
    // breast and back plate with keel, rolled edges at neck, arms and waist
    s.ell(T(0, 0.31, 0.012), [0.182, 0.205, 0.156], { k: 0.012 });
    s.limb(T(0, 0.26, 0.0), T(0, 0.12, 0), 0.158, 0.136, { k: 0.02, squash: [[0, 0, 1], 0.86] });
    const f = (x: number, y: number, d: number) => T(x, y, d + (y > 0.2 ? 0.012 + 0.156 * Math.sqrt(Math.max(0.05, 1 - (x / 0.182) ** 2 - ((y - 0.31) / 0.205) ** 2)) : 0.136 * Math.sqrt(Math.max(0.1, 1 - (x / 0.158) ** 2))));
    if (o.breast !== 'plain' && o.breast !== 'studs') s.tube([f(0, 0.47, 0.0), f(0, 0.38, 0.008), f(0, 0.28, 0.014), f(0, 0.16, 0.006)], [0.012, 0.018, 0.02, 0.014], { k: 0.022 });
    if (o.breast === 'studs') for (let r = 0; r < 3; r++) for (const e of SIDES) s.ell(f(e * (0.045 + (r % 2) * 0.04), 0.45 - r * 0.1, 0.002), [0.018, 0.018, 0.012], { k: 0.003 });
    else for (const e of SIDES) s.tube(spline([f(e * 0.085, 0.5, 0.002), f(e * 0.115, 0.42, 0.004), f(e * 0.135, 0.34, 0.004)], 4), 0.009, { k: 0.005 });
    for (const [y, r, d] of [[0.13, 0.142, 0.014], [0.1, 0.152, 0.017]]) s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * r, y, Math.cos(a) * r * 0.86); }), d, { k: 0.005 });
    if (o.gorget !== false) lames(s, T(0, 0.585, -0.004), T(0, 0.5, 0.004), 0.07, 0.098, 2);
    for (const e of SIDES) {
      const [S, E, A] = e > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
      const out = norm(add(mul(norm(sub(S, j.chest)), 0.6), [e * 0.6, 0.1, 0]));
      if (o.pauldron === 'mail') s.limb(add(S, [0, 0.02, 0]), lerp(S, E, 0.62), 0.076, 0.07, { k: 0.02, bump: mailBump });
      else {
        s.ell(add(S, add(mul(out, 0.012), [0, 0.016, 0])), [0.092, 0.08, 0.094], { k: 0.008 });
        lames(s, lerp(S, E, 0.12), lerp(S, E, 0.62), 0.086, 0.064, 3);
        if (o.pauldron === 'wings') for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36; s.tube([add(S, [-e * 0.02, 0.06, 0.02]), add(S, [e * 0.05 * Math.cos(a), 0.085, 0.09 * Math.sin(a) + 0.02]), add(S, [e * 0.105, 0.0, 0.1 * Math.sin(a)])], 0.013, { k: 0.006 }); }
      }
      // elbow cop with its wing, forearm, flaring gauntlet
      const d = norm(sub(A, E)), u = norm(sub(E, S)), w = norm(cross(u, d));
      s.ball(E, 0.058, { k: 0.006 });
      disc(s, add(E, mul(w, (w[0] * e > 0 ? 1 : -1) * 0.052)), mul(w, w[0] * e > 0 ? 1 : -1), 0.05);
      s.limb(lerp(E, A, 0.12), lerp(E, A, 0.72), 0.05, 0.04, { k: 0.006 });
      s.limb(lerp(E, A, 0.6), lerp(E, A, 0.95), 0.058, 0.04, { k: 0.004 });
      s.ring(lerp(E, A, 0.6), 0.055, 0.008, d, { k: 0.003 });
    }
    if (o.legs !== 'none') for (const e of SIDES) {
      const [K, F] = e > 0 ? [j.kneeL, j.footL] : [j.kneeR, j.footR], P = add(j.pelvis, [e * 0.09, -0.05, 0]);
      const g = norm(sub(F, K)), sd = norm(cross([0, 0, 1], g));
      if (o.legs !== 'knees') s.limb(lerp(P, K, 0.35), lerp(P, K, 0.94), 0.094, 0.07, { k: 0.008 });
      s.ball(add(K, [0, 0, 0.012]), 0.066, { k: 0.006 });
      for (const [t, r] of [[-0.05, 0.068], [0.055, 0.066]]) s.ring(add(K, mul(g, t)), r * 0.92, 0.013, g, { k: 0.004 });
      disc(s, add(K, mul(sd, -0.056)), mul(sd, -1), 0.05); disc(s, add(K, mul(sd, 0.056)), sd, 0.05);
      if (o.legs !== 'knees') { s.limb(lerp(K, F, 0.14), lerp(K, F, 0.55), 0.062, 0.058, { k: 0.008 }); s.limb(lerp(K, F, 0.5), lerp(K, F, 0.98), 0.06, 0.05, { k: 0.008 }); s.tube([lerp(K, F, 0.14), lerp(K, F, 0.5), lerp(K, F, 0.95)].map((p) => add(p, [0, 0, 0.052])), 0.01, { k: 0.012 }); }
    }
  }, cell * 0.72, 0.8);
  if (o.skirt !== 'none') kilt(c, cell, { kind: o.skirt, hem: o.hem });
  if (o.tassets) s.detail(() => {
    for (const e of SIDES) {
      const K = e > 0 ? j.kneeL : j.kneeR, P = add(j.pelvis, [e * 0.095, 0.05, 0]);
      const row = (t: number, w: number) => [-1, -0.5, 0, 0.5, 1].map((q): V3 => { const p = lerp(P, K, t); return add(p, [q * w * 0.5 + e * 0.01, 0, 0.17 - 0.035 * q * q - (e * q > 0 ? 0.02 * q * e : 0)]); });
      s.sheet([row(0, 0.13), row(0.25, 0.17), row(0.5, 0.18), row(0.64, 0.1)], Math.max(0.018, (cell * 1.1) / s.scale), { k: 0.004 });
      s.tube(row(0.22, 0.17).map((p) => add(p, [0, 0, 0.012])), 0.008, { k: 0.004 });
    }
  }, cell * 0.72, 0.8);
}

/** slashed and puffed limb: n puffs from a to b, bands between them */
export function puffs(s: Sculpt, a: V3, b: V3, r: number, n: number, o: { slash?: number; seed?: number; taper?: number } = {}) {
  const d = norm(sub(b, a));
  for (let i = 0; i < n; i++) {
    const q = r * (1 - ((o.taper ?? 0.2) * i) / n), p = (t: number) => lerp(a, b, (i + t) / n);
    s.tube([p(0.02), p(0.3), p(0.62), p(0.98)], [q * 0.72, q * 0.98, q, q * 0.68], { k: 0.012, folds: { n: o.slash ?? 9, amp: q * 0.13, phase: (o.seed ?? 0) + i * 0.4 } });
    s.ring(p(1), q * 0.74, q * 0.14, d, { k: 0.006 });
  }
}
/** short padded breeches of the 16th century */
export function trunkHose(c: Fig, cell: number, low = 0.55, knees = false) {
  const { s, j } = c;
  s.detail(() => {
    for (const e of SIDES) {
      const [K, F] = e > 0 ? [j.kneeL, j.footL] : [j.kneeR, j.footR], P = add(j.pelvis, [e * 0.085, 0.06, 0]);
      s.tube([P, lerp(P, K, 0.25), lerp(P, K, low * 0.75), lerp(P, K, low)], [0.12, 0.142, 0.138, 0.092], { k: 0.02, folds: { n: 13, amp: 0.013, phase: e } });
      s.ring(lerp(P, K, low), 0.086, 0.014, norm(sub(K, P)), { k: 0.006 });
      if (knees) { puffs(s, lerp(P, K, low + 0.04), lerp(K, F, 0.08), 0.1, 2, { slash: 11, seed: e }); s.tube([add(lerp(K, F, 0.14), [e * 0.05, 0, 0.03]), add(lerp(K, F, 0.26), [e * 0.09, 0, 0.04])], [0.02, 0.012], { k: 0.006 }); }
    }
    s.ball(add(j.pelvis, [0, -0.06, 0.13]), 0.045, { k: 0.02 });
  }, cell * 0.72, 0.8);
}
/** doublet: close body with buttons, collar and a short skirt */
export function doublet(c: Fig, cell: number, o: { hem?: number; slash?: boolean; collar?: boolean; open?: boolean } = {}) {
  const { s, j, T } = c, f = (x: number, y: number, d: number) => lay(c, x, y, d);
  s.detail(() => {
    s.tube([T(0, 0.47, -0.005), T(0, 0.33, 0.005), T(0, 0.14, 0)], [0.142, 0.17, 0.138], { k: 0.04, squash: [[0, 0, 1], 0.8], folds: { n: o.slash ? 16 : 9, amp: o.slash ? 0.011 : 0.007 } });
    const hem = o.hem ?? 0.02;
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU, p = T(Math.sin(a) * 0.145, 0.13, Math.cos(a) * 0.12), q = T(Math.sin(a) * 0.19, hem, Math.cos(a) * 0.165); s.tube([p, q], [0.028, 0.044], { k: 0.01, squash: [[Math.sin(a), 0, Math.cos(a)], 0.55] }); }
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.146, 0.135, Math.cos(a) * 0.122); }), 0.015, { k: 0.006 });
    if (o.open) { for (const e of SIDES) s.tube(spline([f(e * 0.03, 0.5, 0.004), f(e * 0.035, 0.36, 0.006), f(e * 0.02, 0.16, 0.006)], 4), 0.012, { k: 0.006 }); }
    else for (let i = 0; i < 5; i++) s.ball(f(0, 0.46 - i * 0.066, 0.0), 0.017, { k: 0.004 });
    if (o.collar !== false) for (const e of SIDES) s.tube(spline([T(0, 0.585, -0.075), T(e * 0.075, 0.57, -0.01), f(e * 0.045, 0.5, 0.012), f(e * 0.02, 0.46, 0.01)], 4), 0.021, { k: 0.008, squash: [[0, 1, 0.3], 0.6] });
  }, cell * 0.72, 0.8);
  void j;
}
/** leather apron hanging from the belt over the legs */
export function apron(c: Fig, cell: number, o: { hem?: number; bib?: boolean; seed?: number; swing?: number } = {}) {
  const { s, j, T } = c, h = o.hem ?? 0.42, P = j.pelvis, w = o.swing ?? 0;
  const kz = Math.max(j.kneeL[2], j.kneeR[2]);
  cloth(s, cell, 1, [
    [T(-0.15, 0.1, 0.04), T(-0.07, 0.09, 0.13), T(0.07, 0.09, 0.13), T(0.15, 0.1, 0.04)],
    [[P[0] - 0.2, P[1] - 0.16, P[2] + 0.06], [P[0] - 0.08, P[1] - 0.18, P[2] + 0.18], [P[0] + 0.08, P[1] - 0.18, P[2] + 0.18], [P[0] + 0.2, P[1] - 0.16, P[2] + 0.06]],
    [[P[0] - 0.23 + w, h + 0.05, P[2] + 0.06], [P[0] - 0.09 + w, h - 0.03, kz + 0.11], [P[0] + 0.1 + w, h - 0.02, kz + 0.11], [P[0] + 0.24 + w, h + 0.07, P[2] + 0.05]],
  ], { folds: 5, amp: 0.026, top: 0.5, seed: o.seed ?? 2, hem: 0.025 });
  s.detail(() => {
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.158, 0.115 + 0.008 * Math.sin(a * 3), Math.cos(a) * 0.136); }), 0.017, { k: 0.006 });
    s.tube([T(0.02, 0.115, 0.145), T(0.045, 0.05, 0.16), T(0.04, -0.04, 0.165)], [0.02, 0.016, 0.01], { k: 0.006 });
  }, cell * 0.7, 0.8);
  if (o.bib) { const f = (x: number, y: number) => lay(c, x, y, 0.012); cloth(s, cell, 1, [[f(-0.08, 0.42), f(0, 0.4), f(0.08, 0.42)], [f(-0.1, 0.26), f(0, 0.25), f(0.1, 0.26)], [f(-0.12, 0.12), f(0, 0.12), f(0.12, 0.12)]], { folds: 3, amp: 0.008, seed: 4, clear: false }); }
}

// ------------------------------------------------------------------ on the head
/** ostrich plume along pts */
export const feather = (s: Sculpt, pts: V3[], r: number) => s.tube(spline(pts, 5), val([0.6, 1, 0.95, 0.35].map((q) => q * r), 5), { k: 0.004, bump: { size: r * 1.1, amp: r * 0.16, long: 1.6 } });
/** wide slashed cap of the lansquenets, tilted to side e, with plumes */
export function baret(c: Fig, H: HF & { B: B3 }, e: Side, plumes = 3) {
  const { s } = c;
  s.detail(() => {
    const C = H(e * 0.025, 0.115, -0.015), n = 11;
    s.ell(C, [0.135, 0.042, 0.13], { k: 0.01, basis: H.B });
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; s.ell(H(e * 0.025 + Math.sin(a) * 0.105, 0.105 - e * Math.sin(a) * 0.022, -0.015 + Math.cos(a) * 0.105), [0.045, 0.024, 0.045], { k: 0.006, basis: H.B }); }
    s.ring(H(0, 0.075, -0.012), 0.092, 0.016, H.B[1], { k: 0.008 });
    for (let i = 0; i < plumes; i++) feather(s, [H(e * 0.04, 0.13, 0.05 - i * 0.03), H(e * (0.1 + i * 0.01), 0.2 - i * 0.02, 0.0 - i * 0.04), H(e * (0.17 + i * 0.01), 0.18 - i * 0.03, -0.06 - i * 0.03), H(e * (0.2 + i * 0.005), 0.08 - i * 0.03, -0.1 - i * 0.02)], 0.032);
  }, 0.02 * s.scale, 0.8);
}
/** iron hat with a sloping brim; `tall` = pointed bell with plumes */
export function kettle(c: Fig, H: HF & { B: B3 }, tall = false) {
  const { s } = c, u = H.B[1];
  s.detail(() => {
    spun(s, H(0, 0, -0.012), u, tall ? [[0.018, 0.172], [0.036, 0.166], [0.08, 0.104], [0.13, 0.088], [0.18, 0.055], [0.235, 0.012]] : [[0.012, 0.166], [0.03, 0.16], [0.07, 0.106], [0.11, 0.098], [0.145, 0.072], [0.168, 0.02]]);
    s.ring(H(0, tall ? 0.026 : 0.02, -0.012), tall ? 0.168 : 0.162, 0.011, u, { k: 0.004 });
    s.ring(H(0, 0.082, -0.012), 0.1, 0.01, u, { k: 0.004 });
    s.tube([H(0, 0.07, 0.095), H(0, tall ? 0.2 : 0.17, 0.03), H(0, tall ? 0.23 : 0.18, -0.05), H(0, 0.09, -0.115)], [0.008, 0.017, 0.017, 0.008], { k: 0.006 });
    if (tall) for (const e of SIDES) feather(s, [H(e * 0.02, 0.19, -0.02), H(e * 0.05, 0.28, 0.0), H(e * 0.1, 0.3, 0.03), H(e * 0.12, 0.25, 0.06)], 0.026);
  }, 0.02 * s.scale, 0.8);
}
/** sallet: smooth bowl drawn out over the nape; visor `open` or shut with a slit */
export function sallet(c: Fig, H: HF & { B: B3 }, shut = false) {
  const { s } = c;
  s.detail(() => {
    s.ell(H(0, 0.055, -0.02), [0.106, 0.122, 0.125], { k: 0.01, basis: H.B });
    s.tube([H(0, 0.02, -0.08), H(0, -0.045, -0.13), H(0, -0.08, -0.185)], [0.1, 0.085, 0.045], { k: 0.02, squash: [H.B[1], 0.8] });
    for (const e of SIDES) s.tube([H(e * 0.1, 0.03, 0.02), H(e * 0.103, -0.03, -0.04), H(e * 0.08, -0.07, -0.12), H(0, -0.1, -0.19)], 0.011, { k: 0.006 });
    s.tube([H(0, 0.11, 0.09), H(0, 0.18, 0.0), H(0, 0.14, -0.1), H(0, 0.02, -0.17)], [0.008, 0.014, 0.014, 0.008], { k: 0.012 });
    if (shut) {
      s.ell(H(0, -0.012, 0.03), [0.1, 0.085, 0.108], { k: 0.006, basis: H.B });
      s.tube([H(0, 0.03, 0.145), H(0, -0.02, 0.165), H(0, -0.08, 0.13)], [0.02, 0.028, 0.02], { k: 0.03 });
      for (const e of SIDES) { s.tube([H(e * 0.012, 0.038, 0.16), H(e * 0.05, 0.036, 0.14), H(e * 0.09, 0.03, 0.09)], 0.009, { k: 0.002, cut: true }); disc(s, H(e * 0.108, 0.02, 0.0), mul(H.B[0], e), 0.026, 0.01); for (let i = 0; i < 4; i++) s.ball(H(e * (0.03 + i * 0.012), -0.03 - (i % 2) * 0.022, 0.146 - i * 0.008), 0.007, { k: 0.001, cut: true }); }
    } else s.tube([H(-0.108, 0.03, 0.03), H(-0.07, 0.085, 0.09), H(0, 0.1, 0.115), H(0.07, 0.085, 0.09), H(0.108, 0.03, 0.03)], [0.02, 0.026, 0.028, 0.026, 0.02], { k: 0.008 });
  }, 0.019 * s.scale, 0.8);
}
/** tall mural or leaf crown, h high */
export function diadem(c: Fig, H: HF & { B: B3 }, h = 0.09, wall = false) {
  const { s } = c, n = 8;
  s.detail(() => {
    s.ring(H(0, 0.085, -0.012), 0.092, 0.016, H.B[1], { k: 0.005 });
    s.ring(H(0, 0.105, -0.012), 0.094, 0.011, H.B[1], { k: 0.005 });
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, q = (r: number, y: number) => H(Math.sin(a) * r, y, -0.012 + Math.cos(a) * r); if (wall) s.limb(q(0.09, 0.09), q(0.1, 0.09 + h), 0.026, 0.027, { k: 0.004 }); else { s.tube([q(0.094, 0.1), q(0.102, 0.1 + h * 0.6), q(0.115, 0.1 + h)], [0.017, 0.022, 0.01], { k: 0.006 }); s.ball(q(0.112, 0.1 + h * 0.62), 0.012, { k: 0.003 }); } }
  }, 0.02 * s.scale, 0.8);
}

// ------------------------------------------------------------------ arms
export type Charge = 'eagle' | 'eagle2' | 'lion' | 'cross' | 'bars' | 'bindenschild' | 'panther';
/** shield standing with its middle at p, face to f; w x h; charges in relief */
export function shield(s: Sculpt, cell: number, p: V3, f: V3, up: V3, w: number, h: number, charge: Charge, shape: 'heater' | 'tartsche' | 'oval' = 'heater') {
  const [X, Y, Z] = turnTo(f, up);
  const half = (v: number) => shape === 'oval' ? Math.sqrt(Math.max(0, 1 - v * v)) : shape === 'tartsche' ? (v < -0.35 ? Math.sqrt(Math.max(0, 1 - ((v + 0.35) / 0.65) ** 2)) : 1 - 0.1 * Math.sin((v + 0.35) * 2.2)) : v < 0.15 ? Math.max(0, 1 - ((0.15 - v) / 1.15) ** 2.1) : 1;
  /** u, v in -1..1 on the face, d off it */
  const at = (u: number, v: number, d: number): V3 => add(p, add(add(mul(X, (u * w) / 2), mul(Y, (v * h) / 2)), mul(Z, d + 0.05 * w * (1 - u * u))));
  const t = Math.max(0.022, (cell * 0.95) / s.scale);
  s.detail(() => {
    s.sheet(Array.from({ length: 15 }, (_, i) => { const v = 1 - (i / 14) * 1.99; const q = Math.max(0.04, half(v)); return [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((u) => at(u * q, v, 0)); }), t, { k: 0.003 });
    const rim: V3[] = [];
    for (let i = 0; i <= 16; i++) { const v = 1 - (i / 16) * 2; rim.push(at(half(v) * 0.985, v, 0.006)); }
    for (let i = 16; i >= 0; i--) { const v = 1 - (i / 16) * 2; rim.push(at(-half(v) * 0.985, v, 0.006)); }
    rim.push(rim[0]);
    s.tube(rim, t * 0.72, { k: 0.004 });
    const q = t * 0.5 + 0.004, m = s.tone;
    const P = (x: number, y: number, d: number): V3 => at((x * 2) / (w / h) * 1.0, y * 2, q + d);
    if (charge === 'cross') { s.tube([at(0, 0.92, q), at(0, 0, q), at(0, -0.9, q)], w * 0.1, { k: 0.003, squash: [Z, 0.6] }); s.tube([at(-0.94, 0.2, q), at(0, 0.2, q), at(0.94, 0.2, q)], w * 0.1, { k: 0.003, squash: [Z, 0.6] }); }
    else if (charge === 'bindenschild') s.sheet([0.36, 0.1, -0.16].map((v) => [-1, -0.5, 0, 0.5, 1].map((u) => at(u * half(v) * 0.95, v, q * 1.5))), t * 1.1, { k: 0.003 });
    else if (charge === 'bars') { for (const u of [-0.7, -0.35, 0, 0.35, 0.7]) s.tube([at(u, 0.92, q), at(u, 0, q), at(u, 0.15 - Math.sqrt(1 - Math.abs(u)) * 1.12, q)], w * 0.068, { k: 0.003, squash: [Z, 0.8] }); }
    else if (charge === 'lion' || charge === 'panther') {
      // the relief stands on 0.14 .. 0.85 and +-0.25; fitted into the field
      const k = 0.92 / 0.72;
      lionRelief(s, (x, y, d) => add(at(((x + 0.0) * k * h * 1.0) / (w * 0.5) * 0.92, ((y - 0.47) * k) * 1.9, q), mul(Z, d * 0.9 + 0.006)), m);
    } else eagle(s, P, charge === 'eagle2', w / h);
  }, cell * 0.66, 0.8);
}
/** heraldic eagle filling a field of height 1, y up from -0.5 to 0.5 */
export function eagle(s: Sculpt, P: (x: number, y: number, d: number) => V3, two: boolean, a: number, z = 1) {
  const k = Math.min(1, a / 0.75), h = Math.min(0.02, 0.02), t = (p: V3[], r: number[]) => s.tube(spline(p, 4), spline(r.map((q): V3 => [Math.max(q * k * 0.62, z < 1 ? 0.016 : 0) * z, 0, 0]), 4).map((q) => q[0]), { k: 0.004 * z });
  const Q = (x: number, y: number, d = h) => P(x * k, y * 0.92 + 0.06, d * 0.35);
  t([Q(0, 0.2), Q(0, 0.05), Q(0, -0.12), Q(0, -0.2)], [0.05, 0.085, 0.06, 0.035]);
  for (const e of two ? SIDES : [-1]) {
    t([Q(e * 0.01, 0.16), Q(two ? e * 0.05 : 0, 0.25), Q(two ? e * 0.055 : -0.005, 0.32)], [0.06, 0.04, 0.045]);
    t([Q((two ? e * 0.07 : -0.02), 0.325), Q((two ? e * 0.12 : -0.075), 0.32), Q((two ? e * 0.13 : -0.09), 0.29)], [0.03, 0.02, 0.008]);
  }
  for (const e of SIDES) {
    t([Q(e * 0.04, 0.12), Q(e * 0.13, 0.2), Q(e * 0.2, 0.28), Q(e * 0.27, 0.27)], [0.06, 0.055, 0.045, 0.02]);
    for (let i = 0; i < 6; i++) { const q = i / 5, x = 0.09 + q * 0.17, y = 0.15 + q * 0.09; t([Q(e * x, y), Q(e * (x + 0.02 + q * 0.03), y - 0.14 - 0.06 * Math.sin(q * 2.6)), Q(e * (x + 0.005 + q * 0.045), y - 0.24 - 0.1 * Math.sin(q * 2.6))], [0.034, 0.036, 0.018]); }
    t([Q(e * 0.03, -0.1), Q(e * 0.1, -0.16), Q(e * 0.12, -0.25)], [0.04, 0.022, 0.018]);
    for (const c of [-1, 0, 1]) t([Q(e * 0.12, -0.25), Q(e * (0.12 + c * 0.035), -0.31)], [0.016, 0.006]);
    t([Q(0, -0.18), Q(e * 0.04, -0.3), Q(e * 0.055, -0.42)], [0.035, 0.03, 0.01]);
  }
  t([Q(0, -0.18), Q(0, -0.32), Q(0, -0.46)], [0.035, 0.034, 0.01]);
}
/** sword from the pommel at p along d; l = whole length */
export function sword(s: Sculpt, p: V3, d0: V3, l: number, side: V3, o: { sheath?: boolean; w?: number } = {}) {
  const d = norm(d0), x = norm(sub(side, mul(d, side[0] * d[0] + side[1] * d[1] + side[2] * d[2]))), at = (t: number, q = 0) => add(add(p, mul(d, t * l)), mul(x, q)), w = o.w ?? 0.036;
  s.ball(p, 0.028, { k: 0.004 });
  s.tube([at(0), at(0.16)], 0.018, { k: 0.004 });
  s.tube([at(0.17, -0.105), at(0.165, -0.05), at(0.17), at(0.165, 0.05), at(0.17, 0.105)], [0.019, 0.013, 0.016, 0.013, 0.019], { k: 0.005 });
  s.tube([at(0.17), at(0.6), at(0.92), at(1)], [w, w * 0.92, w * 0.8, 0.018], { k: 0.003, squash: [cross(d, x), o.sheath ? 0.8 : 0.7] });
}
/** colours hanging from a pole; pole from a to b, cloth from the upper third, blown to `out` */
export function colours(c: Fig, cell: number, a: V3, b: V3, out: V3, w: number, h: number, seed = 1) {
  const { s } = c, d = norm(sub(b, a)), p = (t: number) => add(b, mul(d, -t));
  s.detail(() => { s.tube([a, b], 0.021, { k: 0.004 }); s.tube([b, add(b, mul(d, 0.05)), add(b, mul(d, 0.15))], [0.022, 0.036, 0.008], { k: 0.004 }); }, cell * 0.75, 0.8);
  const o = norm(out), q = (t: number, u: number, sag: number, z: number): V3 => add(add(p(t), mul(o, u)), [0, -sag, z]);
  cloth(s, cell, 1, [
    [q(0.03, 0, 0, 0), q(h * 0.35, 0, 0, 0), q(h * 0.7, 0, 0, 0), q(h, 0, 0, 0)],
    [q(0.05, w * 0.36, w * 0.3, 0.05), q(h * 0.36, w * 0.34, w * 0.32, -0.02), q(h * 0.7, w * 0.3, w * 0.3, 0.05), q(h, w * 0.26, w * 0.25, 0)],
    [q(0.1, w * 0.62, w * 0.78, 0), q(h * 0.4, w * 0.56, w * 0.8, 0.06), q(h * 0.74, w * 0.5, w * 0.76, -0.02), q(h, w * 0.42, w * 0.66, 0.05)],
    [q(0.16, w * 0.72, w * 1.3, 0.04), q(h * 0.46, w * 0.66, w * 1.35, -0.03), q(h * 0.78, w * 0.58, w * 1.25, 0.04), q(h, w * 0.5, w * 1.1, 0)],
  ], { folds: 5, amp: 0.05, top: 0.35, seed, hem: 0.03, clear: 0.01 });
}
export default [];
