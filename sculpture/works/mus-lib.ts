import { across, add, bare, hipCloth, sided, sweep, capelet, chlamys, cloth, crisp, cross, figure, fine, flames, folds, frame, headOf, laurel, lerp, lyre, mul, norm, pinions, roll, spline, stand, strand, sub, tail, wreath, SIDES, TAU, type Fig, type Pose, type Sculpt, type Side, type V3 } from './jus-lib.ts';

/** Shared by the mus-*.ts works (Musikverein, Palais Erzherzog Wilhelm, Kursalon, Palais Wertheim, Schottenhof). The bake key covers only a work's own file: after a change here delete its cached works. */
export * from './jus-lib.ts';
export { diadem, headFrame, sword, shield, harness, baret, colours, lames, spun, feather } from './ringhaus-tracht.ts';
export { drape, hoop } from '../lib/drape.ts';
export { overfold, loop } from './ringhaus-lib.ts';

/** weathered marble of the loggia, whitewashed cast stone, terracotta, stone of the Parkring front, grey stone of the Kursalon */
export const MARBLE = '#ded8ca', CAST = '#e3dfd5', CLAY = '#c08562', RING = '#d9cfba', GREY = '#b9b3a4';

/** the same work seen in a mirror: x of every point turned round; `f` builds with side e */
export const both = <T>(f: (e: Side) => T) => [f(1), f(-1)] as const;
export const X = (e: Side, p: V3): V3 => [p[0] * e, p[1], p[2]];

/** chubby child of three or four in its own units (hips 0.68, shoulders 1.17, crown 1.6), after the way of museum-burg.ts: options and flesh */
export const cherub = (o: Pose): Pose => ({ child: true, dress: 'nude', hair: 'wavy', girth: 1.26, muscle: 0, headScale: 1.36, neck: -0.08, toes: 16, footL: [0.12, 0.07, 0.02], footR: [-0.12, 0.07, 0.02], pelvis: [0, 0.68, 0], ...o, locks: { vol: 1.2, ...o.locks }, traits: { hollow: -1, jaw: 0.9, nose: 0.72, long: 0.76, chin: 0.8, eyes: 1.2, lips: 1.1, brow: 0.2, ...o.traits } });
export function flesh(c: Fig) {
  const { s, j, T } = c;
  s.ell(T(0, 0.12, 0.07), [0.135, 0.135, 0.115], { k: 0.04 });
  for (const e of SIDES) { s.ell(add(j.pelvis, [e * 0.055, -0.05, -0.07]), [0.075, 0.08, 0.075], { k: 0.02 }); s.ell(T(e * 0.062, 0.36, 0.085), [0.06, 0.05, 0.04], { k: 0.025 }); }
  for (const [K, F] of [[j.kneeL, j.footL], [j.kneeR, j.footR]] as Array<[V3, V3]>) { s.ell(lerp(K, F, 0.38), [0.066, 0.1, 0.07], { k: 0.04 }); s.ell(add(F, [0, -0.03, 0.045]), [0.042, 0.034, 0.08], { k: 0.025 }); }
  for (const [E, A] of [[j.elbowL, j.handL], [j.elbowR, j.handR]] as Array<[V3, V3]>) s.ball(lerp(E, A, 0.35), 0.052, { k: 0.04 });
  s.ell(add(j.pelvis, [0, -0.09, 0.105]), [0.02, 0.026, 0.022], { k: 0.01 });
  crisp(s, 0.009, () => { s.ball(T(0, 0.1, 0.183), 0.013, { k: 0.006, cut: true }); s.tube([T(-0.13, 0.0, 0.05), T(-0.06, -0.035, 0.135), T(0.06, -0.035, 0.135), T(0.13, 0.0, 0.05)], 0.008, { k: 0.012, cut: true }); s.tube([T(-0.12, 0.225, 0.06), T(0, 0.235, 0.135), T(0.12, 0.225, 0.06)], 0.007, { k: 0.014, cut: true }); });
}
/** pose turned over to the other side */
export function mirror(o: Pose): Pose {
  const q: Record<string, unknown> = { ...o }, m = (v: unknown): unknown => {
    if (Array.isArray(v)) return [-v[0], v[1], v[2]];
    if (v && typeof v === 'object' && ('palm' in v || 'dir' in v)) { const h = v as { palm?: V3; dir?: V3 }; return { ...h, ...(h.palm ? { palm: m(h.palm) } : {}), ...(h.dir ? { dir: m(h.dir) } : {}) }; }
    return v;
  };
  for (const k of ['foot', 'knee', 'hand', 'elbow', 'hold', 'palm', 'fist']) { q[`${k}L`] = m((o as Record<string, unknown>)[`${k}R`]); q[`${k}R`] = m((o as Record<string, unknown>)[`${k}L`]); }
  for (const k of Object.keys(q)) if (q[k] === undefined) delete q[k];
  if (o.pelvis) q.pelvis = m(o.pelvis);
  if (o.side) q.side = -o.side;
  if (o.twist) q.twist = -o.twist;
  if (o.head) q.head = { ...o.head, yaw: -(o.head.yaw ?? 0), tilt: -(o.head.tilt ?? 0) };
  return q as Pose;
}

/** mantle round the hips and over the shoulder of side sg: gathered at that hip, folds fanning out over the free leg, a broad band over the breast, the end down the back; y1 = lowest point of the edge */
export function himation(c: Fig, cell: number, sg: Side, o: { hem?: number; y0?: number; y1?: number; seed?: number; breast?: boolean; low?: number; w?: number; back?: number; n?: number; arms?: Side[] } = {}) {
  const h = o.hem ?? 0.36, sd = o.seed ?? 4, { S, T: t } = sided(c, sg), y0 = o.y0 ?? 1.0;
  hipCloth(c, cell, sg, { y: 1.03, hem: h, low: h + 0.06, seed: sd, tail: 0, slim: true, folds: 13, amp: 0.045 });
  sweep(c, sg, y0, o.y1 ?? h - 0.02, o.n ?? 8, cell, 0.052);
  if (o.breast !== false) bare(c, o.arms ?? [1, -1], () => across(c, cell, sg, { folds: 7, amp: 0.05, seed: sd + 1, w: o.w ?? 1.15, low: o.low ?? 0.02 }));
  const b = o.back ?? 0.3;
  cloth(c.s, cell, sg, [
    [add(S, [0.02, 0.06, -0.04]), t(0.05, 0.54, -0.1), t(-0.06, 0.5, -0.11), t(-0.13, 0.38, -0.11)],
    [t(0.2, 0.28, -0.14), t(0.07, 0.3, -0.17), t(-0.08, 0.24, -0.17), t(-0.17, 0.16, -0.12)],
    [t(0.23, -0.1, -0.17), t(0.08, -0.12, -0.2), t(-0.1, -0.12, -0.2), t(-0.2, -0.1, -0.15)],
    [[0.24, b + 0.06, -0.18], [0.08, b, -0.23], [-0.1, b + 0.04, -0.23], [-0.22, b + 0.12, -0.17]],
  ], { folds: 9, amp: 0.045, top: 0.6, seed: sd + 5, drift: 1.4 });
}

/** straight pipe with rings, bell at the far end; a = mouthpiece */
export function pipe(s: Sculpt, a: V3, b: V3, r = 0.013, bell = 1.7) {
  const d = norm(sub(b, a)), p = (t: number) => lerp(a, b, t);
  crisp(s, r, () => {
    s.tube([p(0), p(0.12), p(0.85), p(0.95), p(1)], [r * 0.75, r, r * 1.1, r * 1.3, r * bell], { k: 0.003 });
    for (const t of [0.14, 0.45, 0.82]) s.ring(p(t), r * 1.15, r * 0.45, d, { k: 0.003 });
  });
}
/** sheet of music, curling at both ends: c = middle, across u, up v, w × h */
export function sheet(s: Sculpt, c: V3, u: V3, v: V3, w: number, h: number) {
  const n = norm(cross(u, v)), at = (x: number, y: number, z: number): V3 => add(c, add(add(mul(u, x), mul(v, y)), mul(n, z)));
  s.sheet([-0.5, -0.4, 0, 0.4, 0.5].map((y, i) => [-0.5, -0.17, 0.17, 0.5].map((x) => at(x * w, y * h, [0.03, 0.004, 0, 0.004, 0.03][i] + 0.012 * Math.sin(x * 5)))), 0.022, { k: 0.004 });
}
/** long feathered wings hanging from the shoulder blades of a Victory; out = how far they stand off, len = lowest tip above the ground */
export function hanging(c: Fig, cell: number, o: { out?: number; low?: number; up?: number; n?: number; back?: number } = {}) {
  const { s, j } = c, w = o.out ?? 0.3, l = o.low ?? 0.45, u = o.up ?? 0.12, B = o.back ?? 0;
  for (const e of SIDES) {
    const S = e > 0 ? j.shoulderL : j.shoulderR, r: V3 = [S[0] - e * 0.09, S[1] - 0.1, -0.12 + j.chest[2] * 0.5], y = S[1];
    pinions(s,
      [r, [e * (Math.abs(r[0]) + w * 0.42), y + u, -0.2 - B], [e * (Math.abs(r[0]) + w * 0.78), y + u * 0.55, -0.23 - B], [e * (Math.abs(r[0]) + w * 0.95), y - 0.2, -0.24 - B]],
      [[e * 0.07, y - 0.55, -0.17 - B], [e * 0.11, l + 0.28, -0.22 - B], [e * (0.16 + w * 0.25), l + 0.03, -0.26 - B], [e * (0.2 + w * 0.5), l, -0.28 - B], [e * (0.2 + w * 0.8), l + 0.2, -0.27 - B]],
      cell, { n: o.n ?? 11, w: 0.041, face: [0, 0, 1], r: 0.048 });
  }
}
/** short wings of a child, spread level */
export function winglets(c: Fig, cell: number, o: { span?: number; up?: number; back?: number; drop?: number } = {}) {
  const { s, j } = c, w = o.span ?? 0.42, u = o.up ?? 0.1, b = o.back ?? 0.16;
  for (const e of SIDES) {
    const r: V3 = add(j.chest, [e * 0.05, 0.06, -0.12]), at = (x: number, y: number, z = 1): V3 => add(r, [e * x * w, y * w, -b * x * z]), d = o.drop ?? 0;
    pinions(s, [r, at(0.35, 0.24 + u), at(0.7, 0.26 + u - d * 0.2), at(1, 0.12 + u - d)], [at(0.02, -0.4), at(0.4, -0.52 - d * 0.4), at(0.8, -0.4 - d), at(1.2, -0.08 - d * 1.2)], cell * 0.85, { n: 6, w: 0.054, r: 0.046 });
  }
}
/** garland of leaves and fruit along pts */
export function garland(s: Sculpt, pts: V3[], r: number, seed = 1) {
  const p = spline(pts, 6);
  s.tube(p, r * 0.7, { k: 0.008 });
  crisp(s, r * 0.36, () => { for (let i = 0; i < p.length; i++) for (let q = 0; q < 4; q++) { const a = i * 1.9 + q * 1.57 + seed, v: V3 = norm([Math.sin(a), Math.sin(a * 1.31) * 0.6, Math.cos(a)]); if ((i + q) % 3) s.ell(add(p[i], mul(v, r * 0.72)), [r * 0.42, r * 0.42, r * 0.42], { k: 0.004 }); else s.tube([add(p[i], mul(v, r * 0.4)), add(p[i], add(mul(v, r * 0.95), [0, -r * 0.25, 0])), add(p[i], add(mul(v, r * 1.2), [0, -r * 0.8, 0]))], [r * 0.24, r * 0.38, r * 0.1], { k: 0.004 }); } });
}
/** bracelet round the arm of side sg at t of the upper arm */
export const armlet = ({ s, j }: Fig, sg: Side, t = 0.45, r = 0.044) => { const [S, E] = sg > 0 ? [j.shoulderL, j.elbowL] : [j.shoulderR, j.elbowR]; crisp(s, 0.009, () => s.ring(lerp(S, E, t), r, 0.009, norm(sub(E, S)), { k: 0.004 })); };
/** wreath of flowers worn in the hair */
export function blossoms(c: Fig, n = 13, r = 0.1) {
  const H = headOf(c);
  crisp(c.s, 0.014, () => { for (let i = 0; i < n; i++) { const a = -2.5 + (5 * i) / (n - 1), p = H(Math.sin(a) * r, 0.085 - 0.03 * Math.cos(a) + 0.03, Math.cos(a) * r * 1.12); for (let q = 0; q < 5; q++) { const b = q * 1.257 + i; c.s.ball(add(p, [Math.sin(b) * 0.013, Math.cos(b) * 0.013, 0.004]), 0.0095, { k: 0.004 }); } c.s.ball(add(p, mul(H.f, 0.01 * Math.cos(a))), 0.008, { k: 0.003 }); } });
}
void capelet; void chlamys; void cloth; void figure; void fine; void flames; void folds; void frame; void laurel; void lyre; void roll; void stand; void strand; void tail; void wreath; void TAU;
export default [];
