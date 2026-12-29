import type { HumanOpt } from '../lib/figure.ts';
import type { Work } from '../lib/work.ts';
import { add, bearing, chiton, cloth, crisp, figure, hipCloth, lerp, shawl, skirt, spline, type Fig, type Pose, type Sculpt, type Side, type V3 } from './uni-lib.ts';

/** Shared by the jus-*.ts works (Palace of Justice, stock exchange, Palais Hansen, squares near them). The bake key covers only a work's own file: after a change here delete its cached works. */
export * from './uni-lib.ts';

export const D = Math.PI / 180;
export const hash = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
/** figure of a roof or front on its slab; `h` = height of the figure, `slab` = width, depth, height of the slab */
export function stand(s: Sculpt, q: { tone: string; h: number; slab?: [number, number, number]; cell?: number; tris?: number; far?: number }, o: Pose, dress: (c: Fig, cell: number) => void) {
  const [w, d, b] = q.slab ?? [0.66, 0.58, 0.08], cell = q.cell ?? 0.0225 * (q.h / 1.8) ** 0.7;
  s.tone = q.tone; s.nearTris = q.tris ?? 13000; s.farTris = q.far ?? 420;
  s.stack([{ w, d, h: b }], 0);
  s.at({ pos: [0, b - 0.015, 0], scale: q.h / 1.8 }, () => {
    figure(s, cell, { dress: 'nude', muscle: 0.7, headScale: 1.08, toes: 14, footL: [0.12, 0.07, -0.02], footR: [-0.13, 0.07, 0.13], ...o } as HumanOpt, (c) => dress(c, cell));
  });
}
export const woman = (o: Pose): Pose => ({ female: true, hair: 'bun', locks: { vol: 1.15 }, traits: { nose: 1.05, chin: 1.05 }, kneeR: [-0.2, 0, 1], ...o });
/** long dress: pleated skirt and thin cloth on the breast */
export const dress = (c: Fig, cell: number, o: { seed?: number; sleeves?: boolean; hem?: number; amp?: number; folds?: number; soft?: boolean; waist?: number; wide?: number } = {}) => {
  skirt(c, cell, { hem: o.hem ?? 0.03, folds: o.folds ?? 17, amp: o.amp ?? 0.05, seed: o.seed ?? 4, top: 0.4, wide: o.wide });
  chiton(c, cell, { sleeves: o.sleeves ?? true, seed: (o.seed ?? 4) + 1, soft: o.soft ?? true, waist: o.waist });
};
/** cloth from a clasp on the shoulder of side sg down over the hanging arm, its end swinging free */
export function capelet(c: Fig, cell: number, sg: Side, o: { hem?: number; seed?: number; out?: number } = {}) {
  const { s, j } = c, S = sg > 0 ? j.shoulderL : j.shoulderR, E = sg > 0 ? j.elbowL : j.elbowR, H = sg > 0 ? j.handL : j.handR, h = o.hem ?? 0.55, u = o.out ?? 0.05;
  const p = (a: V3, x: number, y: number, z: number): V3 => add(a, [sg * x, y, z]), W = lerp(E, H, 0.55);
  cloth(s, cell, 1, [
    [p(S, -0.13, 0.03, 0.09), p(S, -0.05, 0.075, 0.03), p(S, -0.03, 0.065, -0.05), p(S, -0.1, 0.02, -0.12)],
    [p(S, -0.08, -0.1, 0.12), p(S, 0.05, 0.02, 0.05), p(S, 0.06, 0.0, -0.05), p(S, -0.04, -0.14, -0.15)],
    [p(E, -0.03, 0.02, 0.09), p(E, 0.05, 0.05, 0.03), p(E, 0.07, 0.0, -0.06), p(E, 0.0, -0.05, -0.13)],
    [p(W, -0.04, 0.02, 0.07), p(W, 0.03, 0.05, 0.01), p(W, 0.06, -0.05, -0.05), p(E, 0.03, -0.25, -0.15)],
    [[W[0] - sg * 0.02, (W[1] + h) / 2, W[2] + 0.08], [W[0] + sg * (0.06 + u), (W[1] + h) / 2 - 0.02, W[2] + 0.03], [W[0] + sg * (0.09 + u), (W[1] + h) / 2 + 0.03, W[2] - 0.07], [E[0] + sg * 0.04, (W[1] + h) / 2 + 0.04, E[2] - 0.16]],
    [[W[0] - sg * 0.02, h + 0.06, W[2] + 0.08], [W[0] + sg * (0.07 + u * 1.6), h - 0.03, W[2] + 0.03], [W[0] + sg * (0.1 + u * 1.6), h + 0.08, W[2] - 0.08], [E[0] + sg * 0.04, h + 0.14, E[2] - 0.17]],
  ], { folds: 6, amp: 0.045, top: 0.6, seed: o.seed ?? 5, hem: 0.05, clear: 0.006, drift: 0.8 });
}
/** round fold of a pelt or cloth lying over a forearm */
export const over = (c: Fig, cell: number, sg: Side, o: { over?: number; low?: number; seed?: number; back?: boolean } = {}) => shawl(c, cell, sg, o);
/** zigzag end of a mantle hanging from `at` */
export function tail(c: Fig, cell: number, at: V3, len: number, sg: Side, seed = 4) {
  const p = (x: number, y: number, z: number): V3 => add(at, [sg * x, y, z]);
  cloth(c.s, cell, sg, [
    [p(-0.06, 0.03, 0.05), p(0, 0.05, 0.03), p(0.06, 0.03, -0.04)].map(([x, y, z]): V3 => [x * sg, y, z]),
    [p(-0.08, -len * 0.45, 0.07), p(0.02, -len * 0.5, 0.06), p(0.1, -len * 0.42, -0.05)].map(([x, y, z]): V3 => [x * sg, y, z]),
    [p(-0.08, -len * 0.8, 0.08), p(0.03, -len, 0.07), p(0.14, -len * 0.72, -0.06)].map(([x, y, z]): V3 => [x * sg, y, z]),
  ], { folds: 5, amp: 0.045, top: 0.7, seed, hem: 0.06, clear: false });
}
/** works that stand on several places given as [x, z, y, yaw] */
export type Spot = [number, number, number, number];
export const spots = (list: Spot[]): Pick<Work, 'x' | 'z' | 'y' | 'facing' | 'also'> => {
  const [first, ...also] = list.map(([x, z, y, yaw]) => ({ x, z, y, facing: bearing(yaw) }));
  return { ...first, ...(also.length ? { also } : {}) };
};
/** nude man: flanks and shoulders filled out, sex, collar bones; after figure() */
export function nude(c: Fig, o: { sex?: boolean } = {}) {
  const { s, j, F, T } = c, P = j.pelvis;
  for (const e of [-1, 1]) { s.ell(T(e * 0.098, 0.13, -0.005), [0.05, 0.1, 0.074], { k: 0.05 }); s.ell(T(e * 0.135, 0.36, -0.03), [0.05, 0.11, 0.07], { k: 0.05 }); }
  // groin, line of the belly and edge of the ribs as shallow grooves
  crisp(s, 0.016, () => {
    for (const e of [-1, 1]) s.tube([T(e * 0.13, 0.055, 0.075), T(e * 0.085, -0.01, 0.12), T(e * 0.03, -0.06, 0.125)], 0.011, { cut: true, k: 0.02 });
    s.tube([F(0, 0.3, 0.004), F(0, 0.2, 0.004), F(0, 0.1, 0.004)], 0.008, { cut: true, k: 0.02 });
    for (const e of [-1, 1]) s.tube([F(0, 0.215, 0.004), F(e * 0.045, 0.185, 0.004), F(e * 0.09, 0.125, 0.004)], 0.008, { cut: true, k: 0.02 });
    if (o.sex !== false) { s.ell(add(P, [0, -0.085, 0.118]), [0.021, 0.034, 0.024], { k: 0.012 }); for (const e of [-1, 1]) s.ell(add(P, [e * 0.014, -0.098, 0.1]), [0.021, 0.026, 0.022], { k: 0.012 }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.034 * Math.sqrt(i / 12); s.ball(add(P, [Math.cos(a) * r * 1.2, -0.045 + Math.sin(a) * r * 0.6, 0.122 - r * 0.3]), 0.01, { k: 0.006 }); } }
  });
}
/** broken trunk behind a nude, ending on the slab */
export function stump(s: Sculpt, x: number, z: number, h: number, r = 0.1, seed = 1) {
  const P = (y: number): V3 => [x + Math.sin(y * 5 + seed) * 0.02, y, z + Math.cos(y * 4 + seed) * 0.02];
  s.tube([P(0.05), P(h * 0.25), P(h * 0.6), P(h)], [r * 1.15, r * 0.95, r * 0.9, r * 0.8], { k: 0.03, bump: { size: 0.07, amp: 0.008 }, folds: { n: 7, amp: 0.008, twist: 2 } });
  for (let i = 0; i < 3; i++) { const a = seed + i * 2.2, y = h * (0.35 + 0.22 * i), c = P(y); s.limb(c, add(c, [Math.sin(a) * r * 1.35, 0.06, Math.cos(a) * r * 1.35]), 0.034, 0.028, { k: 0.02 }); }
}
/** young man's body and face */
export const lad = (o: Pose): Pose => ({ hair: 'curly', muscle: 1.35, girth: 1.07, headScale: 1.06, traits: { hollow: -0.5, nose: 1.05, chin: 1.05, lips: 1.1 }, ...o });
export const lockTo = (s: Sculpt, pts: V3[], r: number) => crisp(s, r, () => { const p = spline(pts, 4); s.tube(p, p.map((_, i) => r * (1 - 0.6 * (i / p.length))), { k: 0.004 }); });
export { hipCloth };
export default [];
