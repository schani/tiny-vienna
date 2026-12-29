import type { Work } from '../lib/work.ts';
import { add, cloth, crisp, cherub, cross, flesh, frame, lerp, mul, norm, spots, stand, strand, stump, sub, winglets, CLAY, SIDES, TAU, type Fig, type Pose, type Sculpt, type V3 } from './mus-lib.ts';

/** Terracotta children making music on the parapets of the Musikverein, after the photographs in reference/landmarks/musikverein. The child stands 1.6 m high in its own units, hips at 0.7, shoulders at 1.19. */
const DY = -0.02, SKULL = 1.36 / 1.08;
const child = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void, wing: { up?: number; drop?: number } = {}) => stand(s, { tone: CLAY, h: 1.5, slab: [0.6, 0.52, 0.08], cell: 0.0195, tris: 14000, far: 380 }, cherub(o), (c, C) => { flesh(c); winglets(c, C, { span: 0.44, ...wing }); f(c, C); });
/** skirting cloth slung round the hips with its end flying to side e */
const loin = (c: Fig, C: number, e: 1 | -1, seed = 3) => { const P = c.j.pelvis, q = (x: number, y: number, z: number): V3 => add(P, [x, y, z]); cloth(c.s, C, e, [
  [[0.14, 0.02, -0.1], [-0.02, 0.0, -0.13], [-0.15, 0.02, -0.04], [-0.12, 0.0, 0.09], [0.0, -0.02, 0.13], [0.12, 0.05, 0.1], [0.17, 0.08, 0.0]].map((v) => q(...(v as V3))),
  [[0.16, -0.07, -0.11], [-0.02, -0.09, -0.145], [-0.17, -0.07, -0.05], [-0.14, -0.09, 0.1], [0.0, -0.11, 0.145], [0.13, -0.03, 0.12], [0.19, 0.0, 0.0]].map((v) => q(...(v as V3))),
], { folds: 7, amp: 0.032, top: 0.8, seed, hem: 0.03, fall: 0.3 }); cloth(c.s, C, e, [[q(0.1, 0.08, 0.1), q(0.16, 0.09, 0.05), q(0.18, 0.07, -0.02)], [q(0.12, -0.12, 0.13), q(0.2, -0.12, 0.07), q(0.22, -0.1, -0.03)], [q(0.11, -0.28, 0.13), q(0.2, -0.36, 0.07), q(0.25, -0.24, -0.04)]], { folds: 4, amp: 0.035, top: 0.6, seed: seed + 3, hem: 0.05, clear: 0.004 }); };
/** shallow drum: middle p, axis a, radius r, height h, cords in zigzag */
const drum = (s: Sculpt, p: V3, a: V3, r: number, h: number) => {
  const n = norm(a), x = norm(cross(n, Math.abs(n[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])), y = cross(n, x), at = (t: number, q: number, z: number): V3 => add(p, add(add(mul(x, Math.cos(t) * q), mul(y, Math.sin(t) * q)), mul(n, z)));
  crisp(s, 0.014, () => { s.drum(at(0, 0, -h / 2), at(0, 0, h / 2), r, { k: 0.003 }); for (const e of SIDES) { s.ring(at(0, 0, e * h * 0.46), r * 1.01, 0.014, n, { k: 0.004 }); s.drum(at(0, 0, e * (h / 2 + 0.012)), at(0, 0, e * (h / 2 - 0.006)), r * 0.93, { k: 0.003, cut: true }); } });
  crisp(s, 0.007, () => { for (let i = 0; i < 14; i++) s.tube([at((i / 14) * TAU, r * 1.03, (i % 2 ? 1 : -1) * h * 0.4), at(((i + 1) / 14) * TAU, r * 1.03, (i % 2 ? -1 : 1) * h * 0.4)], 0.0065, { k: 0.003 }); });
};
const stick = (s: Sculpt, g: V3, d: V3, a: number, b: number, knob = 0.022) => crisp(s, 0.011, () => { const n = norm(d), e = add(g, mul(n, b)); s.tube([add(g, mul(n, -a)), e], [0.011, 0.012], { k: 0.003 }); if (knob) s.ball(e, knob, { k: 0.004 }); });
/** body of a lute or fiddle: middle p, up the neck u, out of the belly f */
const lute = (s: Sculpt, p: V3, u: V3, f: V3, o: { w: number; h: number; d: number; neck: number; waist?: boolean }) => {
  const y = norm(u), x = norm(cross(y, f)), z = cross(x, y), B: [V3, V3, V3] = [x, y, z], at = (a: number, b: number, c: number) => add(p, add(add(mul(x, a), mul(y, b)), mul(z, c)));
  if (o.waist) { s.ell(at(0, -o.h * 0.26, 0), [o.w * 0.5, o.h * 0.3, o.d * 0.5], { k: 0.02, basis: B }); s.ell(at(0, o.h * 0.24, 0), [o.w * 0.4, o.h * 0.26, o.d * 0.46], { k: 0.02, basis: B }); }
  else { s.ell(at(0, -o.h * 0.1, -o.d * 0.12), [o.w * 0.5, o.h * 0.42, o.d * 0.7], { k: 0.01, basis: B }); s.tube([at(0, o.h * 0.1, 0), at(0, o.h * 0.5, 0)], [o.w * 0.36, o.w * 0.12], { k: 0.02, squash: [z, 0.6] }); }
  s.slab(at(0, 0, o.d * 0.72), [o.w * 1.4, o.h * 1.3, o.d * 0.62], 0.01, { k: 0.004, basis: B, cut: true });
  crisp(s, 0.011, () => {
    s.tube([at(0, o.h * 0.36, o.d * 0.22), at(0, o.h * 0.5 + o.neck, o.d * 0.22)], [0.02, 0.017], { k: 0.005 });
    s.tube([at(0, o.h * 0.5 + o.neck, o.d * 0.2), at(0, o.h * 0.5 + o.neck + 0.05, -0.01), at(0, o.h * 0.5 + o.neck + 0.075, -0.05)], [0.022, 0.024, 0.016], { k: 0.004 }); for (const e of SIDES) for (const q of [0.01, 0.04]) s.limb(at(0, o.h * 0.5 + o.neck + q, 0), at(e * 0.045, o.h * 0.5 + o.neck + q, -0.005), 0.008, 0.01, { k: 0.003 });
    s.ring(at(0, o.h * 0.08, o.d * 0.4), o.w * 0.12, 0.007, z, { k: 0.003 }); s.limb(at(-0.03, -o.h * 0.24, o.d * 0.42), at(0.03, -o.h * 0.24, o.d * 0.42), 0.009, 0.009, { k: 0.003 });
    for (const q of [-0.012, 0.012]) s.tube([at(q, -o.h * 0.24, o.d * 0.46), at(q * 0.7, o.h * 0.5 + o.neck, o.d * 0.36)], 0.0055, { k: 0.002 });
  });
};
const mouth = (c: Fig) => add(c.j.head, add(mul(c.j.look, 0.115 * SKULL), mul(c.j.headUp, -0.05 * SKULL)));

/** lute held slantwise, its neck past the left shoulder */
const laute = (s: Sculpt) => child(s, {
  head: { yaw: 18, pitch: 2, tilt: 8 }, side: -4, footL: [0.14, 0.07, 0.07], handL: [0.24, 1.13, 0.22], elbowL: [1, -0.6, 0], palmL: { palm: [-0.5, 0, 0.3], dir: [-0.5, 0.6, 0.3], curl: 0.8 }, handR: [-0.05, 0.92, 0.23], elbowR: [-1, -0.3, 0.1], palmR: { palm: [0.1, 0, -1], dir: [0.9, 0.0, 0], curl: 0.5 },
}, (c) => { lute(s, [0.03, 0.9 + DY, 0.2], [0.6, 0.78, 0.08], [0, 0, 1], { w: 0.23, h: 0.3, d: 0.13, neck: 0.22 }); stump(s, -0.12, -0.12, 0.42, 0.075, 2); });
/** flute in the right hand, the left propped on the hip */
const floete = (s: Sculpt) => child(s, {
  head: { yaw: -6, pitch: -6 }, side: 5, footL: [0.16, 0.07, 0.05], handR: [-0.1, 1.27, 0.24], elbowR: [-1, -0.5, 0], holdR: [0.4, 0.55, -0.7], gripRadius: 0.014, handL: [0.19, 0.83, 0.07], elbowL: [1, 0.1, -0.2], palmL: { palm: [-1, 0, 0.1], dir: [-0.2, -0.6, 0.7], curl: 0.5 },
}, (c) => { const m = mouth(c), g = c.j.gripR, d = norm(sub(g, m)); crisp(s, 0.014, () => { const e = add(m, mul(d, 0.42)); s.tube([m, lerp(m, e, 0.8), e], [0.012, 0.016, 0.034], { k: 0.003 }); for (const t of [0.3, 0.6, 0.9]) s.ring(lerp(m, e, t), 0.018 + t * 0.006, 0.006, d, { k: 0.003 }); }); stump(s, 0.12, -0.12, 0.36, 0.07, 5); });
/** drummer on one leg, the beater swung over the head */
const trommel = (s: Sculpt) => child(s, {
  hair: 'curly', locks: { vol: 1.35 },  head: { yaw: 16, pitch: 6 }, side: 6, pelvis: [-0.02, 0.68, 0], footR: [-0.1, 0.07, -0.02], footL: [0.19, 0.19, 0.14], kneeL: [0.4, 0, 1], handR: [-0.3, 1.52, 0.08], elbowR: [-1, 0.2, 0], holdR: [0.35, 0.9, 0.2], gripRadius: 0.012, handL: [0.3, 0.93, 0.13], elbowL: [1, 0.3, -0.3], palmL: { palm: [-0.7, -0.4, 0.2], dir: [-0.1, -0.7, 0.6], curl: 0.6 },
}, (c, C) => { drum(s, [0.27, 0.8 + DY, 0.2], [0.35, 0.75, 0.5], 0.15, 0.14); stick(s, c.j.gripR, [0.45, 0.85, 0.2], 0.05, 0.26); s.slab([0.2, 0.07, 0.17], [0.17, 0.14, 0.24], 0.03, { k: 0.01 }); stump(s, -0.1, -0.15, 0.45, 0.08, 1); strand(s, [c.F(-0.12, 0.4, 0.004), c.F(0, 0.27, 0.006), [0.17, 0.86 + DY, 0.12]], 0.016, { k: 0.006 }); void C; });
/** double pipes in both hands before the mouth */
const schalmei = (s: Sculpt) => child(s, {
  hair: 'curly', locks: { vol: 1.35 },  head: { yaw: -14, pitch: 4 }, side: -3, footR: [-0.14, 0.07, 0.09], handL: [0.05, 1.2, 0.29], elbowL: [1, -0.6, 0], holdL: [-0.1, 0.75, -0.7], handR: [-0.13, 1.18, 0.28], elbowR: [-1, -0.6, 0], holdR: [0.1, 0.75, -0.7], gripRadius: 0.013,
}, (c, C) => { const m = mouth(c); for (const g of [c.j.gripL, c.j.gripR]) { const d = norm(sub(g, m)), e = add(m, mul(d, 0.38)); crisp(s, 0.013, () => { s.tube([m, lerp(m, e, 0.85), e], [0.011, 0.015, 0.026], { k: 0.003 }); s.ring(lerp(m, e, 0.2), 0.016, 0.006, d, { k: 0.003 }); }); } loin(c, C, 1, 4); stump(s, 0.13, -0.13, 0.4, 0.07, 3); }, { up: 0.2 });
/** cymbals struck wide apart */
const becken = (s: Sculpt) => child(s, {
  hair: 'curly', locks: { vol: 1.35 },  head: { yaw: 8, pitch: -4 }, side: 3, footL: [0.17, 0.07, 0.06], footR: [-0.12, 0.07, -0.03], shout: true, handL: [0.36, 1.27, 0.24], elbowL: [0.8, -1, 0], palmL: { palm: [-0.9, 0, 0.2], dir: [0.2, 0.8, 0.4], curl: 0.8 }, handR: [-0.38, 1.06, 0.22], elbowR: [-0.8, -1, 0], palmR: { palm: [0.9, 0.2, 0.2], dir: [-0.2, 0.7, 0.5], curl: 0.8 },
}, (c, C) => { for (const [H, a] of [[c.j.handL, [-0.9, 0.05, 0.35]], [c.j.handR, [0.9, 0.3, 0.35]]] as Array<[V3, V3]>) { const n = norm(a), p = add(H, add(mul(n, 0.045), [0, 0.05, 0.02])); crisp(s, 0.013, () => s.drum(add(p, mul(n, -0.01)), add(p, mul(n, 0.018)), 0.145, { k: 0.004 })); s.ell(add(p, mul(n, -0.004)), [0.062, 0.062, 0.04], { k: 0.012, basis: frame(n) }); s.ell(add(p, mul(n, 0.02)), [0.05, 0.05, 0.022], { k: 0.01, basis: frame(n), cut: true }); } loin(c, C, -1, 6); stump(s, -0.13, -0.12, 0.38, 0.07, 4); });
/** fiddler, the bow drawn high */
const geige = (s: Sculpt) => child(s, {
  head: { yaw: 26, pitch: 8, tilt: 14 }, side: -5, footL: [0.13, 0.07, 0.08], handL: [0.32, 1.17, 0.27], elbowL: [0.7, -1, 0.1], palmL: { palm: [-0.4, 0.5, 0], dir: [-0.5, 0.6, 0.2], curl: 0.9 }, handR: [-0.05, 1.27, 0.33], elbowR: [-1, -0.1, 0.2], holdR: [0.6, 0.75, 0.3], gripRadius: 0.01,
}, (c) => { const d: V3 = norm([0.72, -0.12, 0.62]); lute(s, add([0.12, 1.24 + DY, 0.14], mul(d, 0.05)), d, [-0.25, 1, 0.1], { w: 0.17, h: 0.27, d: 0.07, neck: 0.1, waist: true }); const g = c.j.gripR, u = norm([0.62, 0.75, 0.22] as V3); crisp(s, 0.009, () => { strand(s, [add(g, mul(u, -0.05)), add(g, add(mul(u, 0.18), [-0.02, 0.02, 0])), add(g, mul(u, 0.44))], [0.011, 0.01, 0.008], { k: 0.002 }); s.tube([add(g, [0.03, -0.02, 0]), add(g, mul(u, 0.43))], 0.0065, { k: 0.002 }); }); stump(s, -0.12, -0.13, 0.44, 0.075, 6); });
/** tambourine held out, the other arm thrown up */
const tamburin = (s: Sculpt) => child(s, {
  head: { yaw: 22, pitch: 2 }, side: -7, pelvis: [0.02, 0.68, 0], footR: [-0.18, 0.12, 0.12], kneeR: [-0.4, 0, 1], footL: [0.1, 0.07, -0.02], handR: [-0.28, 1.5, 0.14], elbowR: [-1, 0, 0.1], palmR: { palm: [0.6, 0, 0.6], dir: [0.2, 0.9, 0.2], curl: 0.4, spread: 0.6 }, handL: [0.37, 1.04, 0.23], elbowL: [1, -0.6, 0], palmL: { palm: [0, 0.6, 0.4], dir: [0.6, 0.1, 0.6], curl: 0.7 },
}, (c, C) => { const n = norm([-0.45, 0.35, 0.85] as V3), p = add(c.j.gripL, add(mul(n, 0.02), [0.05, 0.08, 0.03])); drum(s, p, n, 0.155, 0.055); crisp(s, 0.012, () => { const x = norm(cross(n, [0, 1, 0])), y = cross(n, x); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.ball(add(p, add(mul(x, Math.cos(a) * 0.17), mul(y, Math.sin(a) * 0.17))), 0.014, { k: 0.003 }); } }); s.slab([-0.18, 0.045, 0.12], [0.15, 0.09, 0.2], 0.03, { k: 0.01 }); loin(c, C, 1, 8); stump(s, 0.1, -0.14, 0.4, 0.075, 2); });
/** curled horn at the mouth */
const horn = (s: Sculpt) => child(s, {
  hair: 'curly', locks: { vol: 1.35 },  head: { yaw: 12, pitch: -10 }, side: 4, footL: [0.12, 0.07, -0.02], footR: [-0.16, 0.07, 0.08], handR: [-0.08, 1.3, 0.27], elbowR: [-1, -0.3, 0], palmR: { palm: [0.6, 0.2, -0.3], dir: [0.4, 0.5, 0.6], curl: 0.8 }, handL: [0.24, 1.22, 0.3], elbowL: [1, -0.5, 0], palmL: { palm: [-0.7, 0.3, 0], dir: [-0.2, 0.6, 0.6], curl: 0.8 },
}, (c, C) => { const m = mouth(c), p = (x: number, y: number, z: number): V3 => add(m, [x, y, z]); crisp(s, 0.013, () => { strand(s, [m, p(0.01, -0.05, 0.1), p(0.06, -0.14, 0.2), p(0.16, -0.15, 0.25), p(0.25, -0.05, 0.24), p(0.27, 0.09, 0.2)], [0.011, 0.015, 0.022, 0.032, 0.042, 0.062], { k: 0.003 }); const e = p(0.272, 0.1, 0.197); s.ring(e, 0.062, 0.011, norm([0.1, 1, -0.3]), { k: 0.004 }); s.ball(p(0.274, 0.125, 0.19), 0.05, { k: 0.004, cut: true }); }); loin(c, C, -1, 5); stump(s, 0.13, -0.13, 0.36, 0.07, 1); });

const W = 251.8, S = 341.8, N = 161.8, y = 20.4;
/** west front from the middle block outwards (the first stands close beside it), south front and north front from the street backwards */
const wn: number[][] = [[186.1, 604.53], [187.19, 601.21], [188.29, 597.88], [189.36, 594.6], [190.44, 591.33]], ws: number[][] = [[178.6, 627.32], [177.5, 630.65], [176.4, 633.98], [175.33, 637.25], [174.25, 640.53]];
const so: number[][] = [[183.51, 648.21], [188.12, 649.73], [192.72, 651.24], [197.28, 652.75], [201.89, 654.26], [206.5, 655.78]], no: number[][] = [[202.25, 591.27], [206.86, 592.78], [211.47, 594.3], [216.03, 595.8], [220.63, 597.32], [225.24, 598.83]];
const kinds: Array<[id: string, name: string, build: (s: Sculpt) => void]> = [
  ['laute', 'Child with a lute', laute], ['floete', 'Child with a flute', floete], ['trommel', 'Child with a drum', trommel], ['schalmei', 'Child with two pipes', schalmei],
  ['becken', 'Child with cymbals', becken], ['geige', 'Child with a fiddle', geige], ['tamburin', 'Child with a tambourine', tamburin], ['horn', 'Child with a horn', horn],
];
/** which child stands where; the lute, the flute, the drummer and the fiddler of the west front and the drums of the south front as on the photographs */
const plan: Array<[number[][], number, number[]]> = [[wn, W, [0, 1, 6, 3, 5]], [ws, W, [0, 3, 2, 7, 4]], [so, S, [1, 3, 7, 6, 2, 3]], [no, N, [4, 5, 1, 2, 0, 6]]];
export default kinds.map(([id, name, build], k): Work => ({
  id: `mus-putto-${id}`, name, about: 'One of the winged children of terracotta making music on the parapet.', place: 'Musikverein, parapet', artist: 'not established', year: 'about 1869', photo: 'musikverein-putten', wall: 'context-2444', fixed: true,
  ...spots(plan.flatMap(([at, yaw, list]) => list.flatMap((n, i) => (n === k ? [[at[i][0], at[i][1], y, yaw] as [number, number, number, number]] : [])))), build,
}));
