import { cuirass } from './jus-dm-lib.ts';
import type { Work } from '../lib/work.ts';
import { TONES } from '../lib/materials.ts';
import { letter } from '../letters.ts';
import { bowCrown, raptor } from './palace-lib.ts';
import { add, cloth, cross, crisp, figure, lerp, mul, norm, spline, strand, sub, SIDES, TAU, headOf, type Fig, type Pose, type Sculpt, type V3 } from './jus-lib.ts';
import { BRONZE, DM, bay, musket, oak } from './jus-dm-lib.ts';

/** Deutschmeister monument: granite steps and pier, the two battle reliefs with the wreath, the trophy with the double eagle at the back. Sizes from the city's laser model and long-lens photographs. */
type P2 = [number, number];
TONES.dmGranit ??= { base: '#a1978e', cav: '#5d5650', top: '#b9b0a6' };
const G = 'dmGranit';

/** outline of the steps, drawn in by d: sides, slanting corners, round bay in front and behind */
const stepped = (d: number): P2[] => {
  const q: P2[] = [[5.2 - d, 2.4 - 0.45 * d], [3.95 - 0.72 * d, 4.0 - 0.95 * d], [2.05 - 0.2 * d, 4.4 - 0.98 * d]];
  for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI, x = Math.cos(a) * (1.95 - 0.2 * d); q.push([x, 4.42 - 0.98 * d + 0.72 * Math.sin(a)]); }
  q.push(...q.slice(0, 3).reverse().map(([x, z]): P2 => [-x, z]));
  const back = q.map(([x, z]): P2 => [-x, -z]);
  return [...back, ...q].map(([x, z]): P2 => [x, z]);
};
const box = (w: number, z0: number, z1: number): P2[] => [[-w, z0], [w, z0], [w, z1], [-w, z1]];
/** middle block with its bays before and behind, g = how far the outline stands out */
const block = (g: number): P2[] => { const f: P2[] = []; for (let i = 0; i <= 14; i++) { const p = bay(1 - (2 * i) / 14, g); f.push([p[0], p[2]]); } return [...f.map(([x, z]): P2 => [-x, -z]), ...f]; };
const sq = (h: number): P2[] => box(h, -h, h);

function pedestal(s: Sculpt) {
  s.tone = G; s.nearTris = 9000;
  for (const [i, d] of [0, 0.58, 1.16, 1.74].entries()) { const y = 0.235 * i; s.frustum(stepped(d), stepped(d), y - (i ? 0 : 0.3), y + 0.2, G); s.frustum(stepped(d - 0.025), stepped(d), y + 0.2, y + 0.235, G); }
  const Y = 0.94;
  for (const e of SIDES) {
    const B = (g: number): P2[] => box(0.6 + g, -1.05 - g, 1.05 + g).map(([x, z]): P2 => [x * e < 0 ? e * 0.8 : x + e * 1.78, z]);
    s.frustum(B(0.1), B(0.08), Y, Y + 0.5, G); s.frustum(B(0.08), B(0.0), Y + 0.5, Y + 0.66, G); s.frustum(B(0), B(-0.04), Y + 0.66, 2.8, G);
    for (const [a, b, y0, y1] of [[-0.04, 0.03, 2.8, 2.84], [0.03, 0.03, 2.84, 2.9], [0.03, -0.01, 2.9, 2.94], [-0.01, -0.01, 2.94, 2.97]]) s.frustum(B(a), B(b), y0, y1, G);
  }
  // base of the bays, the drum behind the reliefs, moulded cover
  s.frustum(block(0.2), block(0.18), Y, 1.42, G); s.frustum(block(0.18), block(0.06), 1.42, 1.58, G); s.frustum(block(0.02), block(-0.08), 1.58, 2.86, G);
  for (const [a, b, y0, y1] of [[-0.08, 0.05, 2.86, 2.93], [0.05, 0.09, 2.93, 2.97], [0.09, 0.09, 2.97, 3.05], [0.09, 0.02, 3.05, 3.1], [-0.12, -0.14, 3.1, 3.3]]) s.frustum(block(a), block(b), y0, y1, G);
  // foot of the pier, spreading below; cornice, two set-backs, tapering shaft
  for (const [a, b, y0, y1] of [[1.02, 1.0, 3.05, 3.32], [1.0, 0.9, 3.32, 3.6], [0.9, 0.84, 3.6, 3.95], [0.84, 0.79, 3.95, 4.55], [0.83, 0.83, 4.55, 4.61], [0.83, 0.91, 4.61, 4.72], [0.93, 0.93, 4.72, 4.86], [0.93, 0.86, 4.86, 4.9], [0.78, 0.76, 4.9, 5.14], [0.76, 0.7, 5.14, 5.24], [0.68, 0.51, 5.24, 7.3], [0.52, 0.52, 7.3, 7.34], [0.52, 0.57, 7.34, 7.41], [0.57, 0.57, 7.41, 7.45], [0.51, 0.51, 7.45, 7.68], [0.55, 0.55, 7.68, 7.72], [0.55, 0.46, 7.72, 7.75]]) s.frustum(sq(a), sq(b), y0, y1, G);
  // chiselled lines
  const onShaft = (y: number) => 0.68 - (0.17 * (y - 5.24)) / 2.06 + 0.002, letters = { depth: 0.012, track: 0.08 };
  for (const [t, y] of [['DIE WIENER', 7.02], ['IHREN', 6.88], ['DEVTSCHMEISTERN', 6.74]] as Array<[string, number]>) letter(s, t, [0, y, onShaft(y)], 0.085, -0.92, BRONZE, letters);
  letter(s, 'FEUERTAUFE', [0, 1.32, bay(0, 0.19)[2] + 0.002], 0.09, -0.86, BRONZE, letters); letter(s, 'BEI ZENTA 1697', [0, 1.17, bay(0, 0.19)[2] + 0.002], 0.09, -0.95, BRONZE, letters);
  s.at({ ry: 180 }, () => { letter(s, 'GRAF SORO', [0, 1.32, bay(0, 0.19)[2] + 0.002], 0.09, -0.8, BRONZE, letters); letter(s, 'BEI KOLIN 1757', [0, 1.17, bay(0, 0.19)[2] + 0.002], 0.09, -0.95, BRONZE, letters); letter(s, '1696 - 1896', [0, 3.2, bay(0, -0.13)[2] + 0.006], 0.12, -0.95, BRONZE, { ...letters, bend: 1.9 }); });
}

/** cocked hat, one corner before the brow, the brim turned up on three sides */
const cocked = (c: Fig) => { const { s } = c, H = headOf(c); s.piece(() => { s.ell(H(0, 0.085, -0.014), [0.09, 0.062, 0.1], { k: 0.012 }); s.sheet([0, 0.5, 1].map((u) => Array.from({ length: 37 }, (_, i) => { const a = (i / 36) * TAU, w = Math.abs(Math.cos(1.5 * a)) ** 1.6, r = 0.1 + u * (0.022 + 0.085 * w); return H(Math.sin(a) * r * 0.95, 0.058 + u * (0.085 * (1 - w) + 0.02), Math.cos(a) * r * 1.05 - 0.014); })), 0.016, { k: 0.005 }); }, 0.0205); };
/** scene on the convex panel: (t, y) = place along the bay and height of the feet */
type Actor = [t: number, y: number, out: number, ry: number, k: number, o: Pose, extra?: (c: Fig) => void];
/** what an imperial soldier's coat needs to read as one: button edge, cross belt, broad cuffs */
const uniform = (c: Fig, near: boolean) => { const { s, F, T, j } = c, out = sub(T(0, 0.2, 1), T(0, 0.2, 0));
  /** the point of the coat's surface in front of a place on the body, d above it */
  const O = (x: number, y: number, d: number): V3 => { let p = F(x, y, 0); for (let n = 0; n < 11 && s.probe(p) < 0; n++) p = add(p, mul(out, 0.006)); for (let n = 0; n < 22 && s.probe(p) > 0.004; n++) p = add(p, mul(out, -0.006)); return add(p, mul(out, d)); };
  const row = [0.47, 0.38, 0.29, 0.2, 0.11, 0.05].map((y) => O(0.012, y, 0.002)), studs = near ? Array.from({ length: 6 }, (_, i) => O(-0.04, 0.1 + i * 0.062, 0.006)) : [], belt = spline([[0.12, 0.48], [0.06, 0.35], [0.0, 0.23], [-0.09, 0.09]].map(([x, y]) => O(x, y, 0.006)), 4);
  crisp(s, near ? 0.0125 : 0.017, () => {
    s.tube(row, 0.008, { k: 0.006 }); for (const p of studs) s.ball(p, 0.0165, { k: 0.003 });
    if (c.j.kneeL[1] < c.T(0, -0.12, 0)[1]) s.tube(belt, 0.022, { k: 0.006 });
    for (const [E, A] of [[j.elbowL, j.handL], [j.elbowR, j.handR]] as Array<[V3, V3]>) { s.limb(lerp(E, A, 0.6), lerp(E, A, 0.84), 0.066, 0.073, { k: 0.008 }); }
  }); };
function relief(s: Sculpt, actors: Actor[], more: (P: (t: number, y: number, d: number) => V3) => void) {
  const P = (t: number, y: number, d: number): V3 => { const p = bay(t, 0.0 - 0.09 * ((y - 1.58) / 1.28) + d); return [p[0], y, p[2]]; }, T = Array.from({ length: 13 }, (_, i) => -0.86 + (i / 12) * 1.72);
  s.piece(() => {
    s.sheet([1.6, 1.9, 2.2, 2.5, 2.8].map((y) => T.map((t) => P(t * (1.0 - 0.06 * ((y - 1.6) / 1.2)), y, 0.01 + 0.012 * Math.sin(t * 9 + y * 5)))), 0.05, { k: 0.01 });
    // frame, and earth on which they fight
    for (const y of [1.62, 2.81]) s.tube(T.map((t) => P(t * (y > 2 ? 0.95 : 1.01), y, 0.04)), 0.028, { k: 0.008 });
    for (const e of SIDES) s.tube([P(e * 0.87, 1.62, 0.04), P(e * 0.82, 2.81, 0.04)], 0.024, { k: 0.008 });
    for (let i = 0; i < 15; i++) { const t = -0.82 + (i / 14) * 1.64; s.ell(P(t, 1.68 + 0.04 * Math.sin(i * 2.3), 0.07), [0.12, 0.07 + 0.02 * Math.sin(i * 1.7), 0.09], { k: 0.04 }); }
    for (let i = 0; i < 26; i++) { const t = -0.8 + ((i * 0.618) % 1) * 1.6, y = 1.82 + 0.34 * ((i * 0.37) % 1); s.ell(P(t, y, 0.02), [0.13, 0.1, 0.055], { k: 0.05 }); } // press of men and smoke behind the foremost
    more(P);
  }, 0.026);
  for (const [t, y0, out, ry, k0, o0, extra] of actors) { const y = y0 < 1.74 ? y0 : 1.74 + (y0 - 1.74) * 0.6, k = k0 * 0.95, three = o0.hat === 'tricorne' || (o0.hat === undefined && !('hat' in o0)), { hat, ...rest } = { hat: undefined as string | undefined, ...o0 }, o = (three || !hat ? rest : { ...rest, hat }) as Pose, p = P(t, y, out), a = (Math.atan2(p[0], 1.9) * 180) / Math.PI; s.at({ pos: p, ry: a + ry, scale: k }, () => figure(s, out > 0.05 ? 0.0205 : 0.024, { dress: 'justaucorps', girth: 1.18, headScale: 1.12, ...o } as Pose, (c) => { if (three) cocked(c); if ((o0.dress ?? 'justaucorps') === 'justaucorps') uniform(c, out > 0.05); extra?.(c); })); }
}
const gunIn = (c: Fig, d: V3, back = 0.5) => { const g = c.j.gripR ?? c.j.handR; musket(c.s, add(g, mul(norm(d), -back)), add(g, mul(norm(d), 0.95)), 1); };
function reliefs(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 130000; s.farTris = 3600;
  // unseen core in the granite drum: its cell sets how coarse the far mesh is
  s.piece(() => s.ell([0, 2.2, 0], [0.2, 0.2, 0.2]), 0.065);
  // Kolin 1757 (rear), after its photograph: the count points the way, one kneels, two storm forward, the wounded lie in front
  const kolin: Actor[] = [
    [-0.02, 1.98, 0.1, -20, 0.52, { hat: 'tricorne', hair: 'wig', head: { yaw: -12, pitch: -2 }, handR: [-0.32, 1.1, 0.34], elbowR: [-1, -0.4, 0], handL: [0.25, 0.92, 0.12], elbowL: [1, 0, -0.4], footL: [0.14, 0.08, -0.06], footR: [-0.12, 0.1, 0.18] } as Pose, (c) => crisp(s, 0.014, () => s.tube([c.j.handR, add(c.j.handR, [-0.12, -0.3, 0.3])], [0.014, 0.008], { k: 0.003 }))],
    [0.1, 1.7, 0.13, -52, 0.5, { hat: undefined, hair: 'wavy', pelvis: [0, 0.5, 0], lean: 16, footL: [0.12, 0.08, 0.28], kneeL: [0.1, 0.5, 1], footR: [-0.12, 0.08, -0.42], kneeR: [0, -1, 0.6], handR: [-0.12, 1.02, 0.42], handL: [0.12, 1.0, 0.6] } as Pose, (c) => gunIn(c, [0.1, 0.3, 1], 0.4)],
    [0.36, 1.78, 0.12, -62, 0.52, { lean: 24, pelvis: [0, 0.88, 0], footL: [0.12, 0.08, 0.4], footR: [-0.12, 0.12, -0.44], handR: [-0.16, 1.06, 0.34], handL: [0.1, 1.1, 0.58], head: { pitch: -6 } } as Pose, (c) => gunIn(c, [0.1, 0.12, 1])],
    [0.24, 2.14, 0.06, -30, 0.46, { lean: 6, handR: [-0.2, 1.16, 0.26], handL: [0.1, 1.38, 0.42], head: { yaw: -14 } } as Pose, (c) => gunIn(c, [0.2, 0.75, 0.6])],
    [0.64, 1.8, 0.08, -24, 0.5, { handR: [-0.14, 1.16, 0.26], handL: [0.06, 0.95, 0.28], footL: [0.12, 0.08, 0.12] } as Pose, (c) => gunIn(c, [-0.5, -0.8, 0.2], 0.7)],
    [0.78, 1.86, 0.05, -10, 0.5, { hat: 'furcap', handR: [-0.2, 1.0, 0.24], handL: [0.2, 1.1, 0.2] } as Pose, undefined],
    [-0.44, 1.76, 0.1, 40, 0.5, { hat: undefined, hair: 'wavy', lean: 20, footL: [0.14, 0.08, 0.34], footR: [-0.14, 0.1, -0.36], pelvis: [0, 0.84, 0], handR: [-0.24, 0.9, 0.4], handL: [0.2, 1.4, 0.36], head: { yaw: 20 } } as Pose, undefined],
    [-0.62, 1.84, 0.06, 20, 0.5, { lean: 4, handR: [-0.2, 1.1, 0.26], handL: [0.12, 1.2, 0.3], head: { yaw: 22 } } as Pose, (c) => gunIn(c, [-0.2, 0.9, 0.3])],
    [-0.78, 1.72, 0.08, 6, 0.5, { hat: 'tricorne', pelvis: [0, 0.42, 0], lean: 14, footL: [0.16, 0.08, 0.36], footR: [-0.16, 0.08, 0.2], handR: [-0.22, 0.7, 0.34], handL: [0.22, 0.6, 0.3] } as Pose, undefined],
    [0.02, 2.24, 0.02, 10, 0.44, { handR: [-0.2, 1.3, 0.2], handL: [0.2, 1.0, 0.2] } as Pose, undefined],
  ];
  const flag = (P: (t: number, y: number, d: number) => V3, t: number, e: number) => { s.tube([P(t, 2.1, 0.05), P(t - e * 0.16, 2.78, 0.07)], 0.012, { k: 0.003 }); cloth(s, 0.018, 1, [[P(t - e * 0.14, 2.7, 0.06), P(t - e * 0.1, 2.5, 0.06), P(t - e * 0.06, 2.34, 0.06)], [P(t + e * 0.02, 2.66, 0.1), P(t + e * 0.04, 2.48, 0.1), P(t + e * 0.06, 2.3, 0.09)], [P(t + e * 0.18, 2.56, 0.07), P(t + e * 0.18, 2.4, 0.07), P(t + e * 0.19, 2.24, 0.07)]], { folds: 5, amp: 0.022, top: 0.9, seed: 4, hem: 0.01, clear: false, thick: 0.016 }); };
  const fallen = (P: (t: number, y: number, d: number) => V3, t: number, e: number) => { const q = (a: number, y: number, d: number) => P(t + e * a, y, d); s.tube([q(0, 1.73, 0.13), q(0.1, 1.77, 0.15), q(0.18, 1.75, 0.14)], [0.055, 0.07, 0.06], { k: 0.02 }); s.ball(q(-0.06, 1.75, 0.15), 0.05, { k: 0.01 }); s.tube([q(0.18, 1.75, 0.14), q(0.29, 1.79, 0.15), q(0.38, 1.68, 0.14)], [0.045, 0.036, 0.024], { k: 0.012 }); s.tube([q(0.18, 1.72, 0.17), q(0.31, 1.72, 0.18), q(0.43, 1.66, 0.16)], [0.045, 0.034, 0.024], { k: 0.012 }); s.tube([q(0.04, 1.78, 0.18), q(0.08, 1.7, 0.22), q(0.15, 1.68, 0.21)], [0.028, 0.024, 0.018], { k: 0.01 }); };
  s.at({ ry: 180 }, () => relief(s, kolin, (P) => { flag(P, 0.42, 1); fallen(P, 0.42, 1); fallen(P, -0.42, -1); fallen(P, -0.1, 1); }));
  // Zenta 1697 (front), after its photograph: a grenadier waits at the left, a musketeer swings his butt, another kneels; a Turk lifts the sabre over the fallen
  const blade = (c: Fig, a: V3, b: V3) => crisp(s, 0.014, () => s.tube([c.j.handR, add(c.j.handR, a), add(c.j.handR, b)], [0.013, 0.018, 0.006], { k: 0.003 })), turk = { hat: 'cap', dress: 'tunic', beard: 'drooping' };
  const zenta: Actor[] = [
    [-0.7, 1.67, 0.12, 24, 0.47, { hat: 'furcap', beard: 'moustache', head: { yaw: 14, pitch: 6 }, footL: [0.2, 0.08, 0.1], footR: [-0.16, 0.08, -0.04], handR: [-0.24, 0.98, 0.18], handL: [0.3, 0.98, 0.24], elbowL: [1, 0, -0.2] } as Pose, (c) => { crisp(s, 0.014, () => s.tube([add(c.j.handL, [0.02, 0.08, 0.03]), add(c.j.handL, [0.05, -0.4, 0.02]), add(c.j.handL, [0.06, -0.86, -0.02])], [0.016, 0.012, 0.006], { k: 0.003 })); }],
    [-0.62, 1.86, 0.03, 20, 0.46, { head: { yaw: 10 }, handR: [-0.2, 1.1, 0.24], handL: [0.14, 1.16, 0.28] } as Pose, undefined],
    [-0.5, 1.8, 0.06, 26, 0.46, { head: { yaw: -8 }, handR: [-0.16, 1.14, 0.28], handL: [0.14, 1.06, 0.3] } as Pose, (c) => gunIn(c, [0.7, 0.2, 0.5], 0.3)],
    [-0.8, 1.86, 0.02, 30, 0.44, { handR: [-0.2, 1.1, 0.24], handL: [0.12, 1.2, 0.3] } as Pose, (c) => gunIn(c, [0.0, 1, 0.1])],
    [-0.27, 1.7, 0.13, 40, 0.53, { hat: undefined, hair: 'wavy', shout: true, head: { yaw: 10, pitch: -14 }, lean: 4, side: 8, twist: 14, pelvis: [-0.02, 0.86, 0], footR: [-0.3, 0.08, -0.44], footL: [0.24, 0.16, 0.24], handR: [-0.34, 1.62, 0.12], elbowR: [-1, 0.3, -0.2], handL: [0.28, 1.4, 0.46], elbowL: [1, -0.5, 0] } as Pose, (c) => { const a = c.j.handR, b = c.j.handL, d = norm(sub(b, a)); musket(s, add(b, mul(d, 0.62)), add(a, mul(d, -0.5)), 1.1); }],
    [-0.02, 1.67, 0.16, 58, 0.52, { hat: 'tricorne', lean: 34, pelvis: [0, 0.52, 0], footR: [-0.14, 0.08, -0.52], kneeR: [0, -1, 0.8], footL: [0.14, 0.08, 0.26], kneeL: [0.1, 0.5, 1], handL: [0.24, 0.6, 0.56], handR: [-0.3, 0.92, 0.2], elbowR: [-1, 0.3, 0], head: { yaw: -16, pitch: 0 } } as Pose, undefined],
    [0.2, 1.84, 0.1, -40, 0.5, { hat: undefined, hair: 'short', beard: 'drooping', dress: 'tunic', shout: true, pelvis: [0, 0.5, 0], lean: -24, footL: [0.14, 0.08, 0.4], footR: [-0.16, 0.08, 0.36], handR: [-0.4, 0.7, -0.2], handL: [0.3, 0.9, 0.3], head: { pitch: -12 } } as Pose, undefined],
    [0.44, 1.86, 0.1, -34, 0.53, { ...turk, shout: true, lean: 6, twist: -10, pelvis: [0, 0.8, 0], footL: [0.2, 0.08, 0.3], footR: [-0.16, 0.08, -0.4], handR: [-0.24, 1.68, 0.06], elbowR: [-1, 0.5, -0.2], handL: [0.34, 0.98, 0.26], elbowL: [1, 0, 0] } as Pose, (c) => { blade(c, [0.1, 0.14, -0.06], [0.32, 0.2, -0.1]); s.tube([c.T(-0.16, 0.05, 0.02), c.T(0, 0.04, 0.16), c.T(0.16, 0.06, 0.02)], 0.035, { k: 0.01 }); }],
    [0.68, 1.72, 0.12, -70, 0.5, { ...turk, lean: 38, pelvis: [0, 0.74, 0], footL: [0.14, 0.08, 0.34], footR: [-0.14, 0.08, -0.32], handR: [-0.2, 0.66, 0.5], handL: [0.24, 0.8, 0.44], head: { yaw: 20 } } as Pose, undefined],
    [0.84, 1.76, 0.07, -46, 0.48, { ...turk, lean: 16, footL: [0.12, 0.08, 0.26], footR: [-0.12, 0.08, -0.24], handL: [0.3, 0.96, 0.32], handR: [-0.24, 1.0, 0.24] } as Pose, (c) => { const g = add(c.j.handL, [0, 0, 0.06]); s.drum(g, add(g, [0.02, 0, 0.03]), 0.2, { k: 0.006 }); s.ball(add(g, [0.02, 0, 0.04]), 0.05, { k: 0.01 }); }],
    [0.6, 2.12, 0.03, -20, 0.44, { ...turk, handR: [-0.2, 1.2, 0.26], handL: [0.1, 1.4, 0.38] } as Pose, (c) => gunIn(c, [-0.35, 0.8, 0.2])],
    [0.74, 2.1, 0.02, -14, 0.44, { ...turk, handR: [-0.2, 1.3, 0.24], handL: [0.2, 1.1, 0.24] } as Pose, undefined],
    [-0.12, 2.2, 0.0, 20, 0.42, { handR: [-0.24, 1.7, 0.1], elbowR: [-1, 0.4, 0], handL: [0.2, 1.1, 0.2] } as Pose, undefined],
    [0.04, 2.14, 0.0, 10, 0.42, { handR: [-0.2, 1.1, 0.24], handL: [0.14, 1.2, 0.3] } as Pose, undefined],
  ];
  relief(s, zenta, (P) => { fallen(P, 0.3, 1); fallen(P, 0.62, -1); fallen(P, 0.1, 1); s.tube([P(0.46, 1.74, 0.15), P(0.56, 2.0, 0.17), P(0.62, 1.72, 0.18)], [0.05, 0.045, 0.03], { k: 0.012 }); s.tube([P(-0.82, 1.7, 0.1), P(-0.74, 1.76, 0.1)], 0.09, { k: 0.03 }); });
  // wreath of 1931 leaning on the steps
  s.at({ pos: [0, 0.5, 4.86], rx: -38 }, () => {
    s.piece(() => {
      const E = (a: number, r = 0, z = 0): V3 => [Math.sin(a) * (0.66 + r), 0.06 + Math.cos(a) * (0.42 + r), z];
      s.tube(Array.from({ length: 41 }, (_, i) => E((i / 40) * TAU)), 0.082, { k: 0.02 });
      s.detail(() => { for (let i = 0; i < 124; i++) { const side = i % 2 ? 1 : -1, a = side * (Math.floor(i / 2) / 62) * Math.PI * 0.97 + Math.PI, w = ((i * 7) % 10) / 9 - 0.5; oak(s, E(a, w * 0.19, 0.1 - 0.2 * w * w), norm(sub(E(a + side * 0.12, w * 0.24), E(a))), norm([Math.sin(a) * w * 1.7, Math.cos(a) * w * 1.7, 1]), 0.17, 0.095); } }, 0.014, 0.8);
      s.sheet([[[-0.52, 0.3, -0.05], [0, 0.42, -0.05], [0.52, 0.3, -0.05]], [[-0.62, 0.05, -0.05], [0, 0.05, -0.05], [0.62, 0.05, -0.05]], [[-0.5, -0.2, -0.05], [0, -0.32, -0.05], [0.5, -0.2, -0.05]]], 0.03, { k: 0.006 });
      // ribbon wound round its foot, two broad ends lying down over the step
      s.ell([0, -0.38, 0.05], [0.13, 0.14, 0.1], { k: 0.02 });
      for (const e of SIDES) cloth(s, 0.02, 1, [[[e * 0.02, -0.42, 0.06], [e * 0.1, -0.4, 0.08], [e * 0.2, -0.36, 0.05]], [[e * 0.16, -0.56, 0.05], [e * 0.3, -0.52, 0.1], [e * 0.44, -0.44, 0.04]], [[e * 0.26, -0.78, 0.0], [e * 0.42, -0.74, 0.06], [e * 0.6, -0.62, 0.0]]].map((r) => (e > 0 ? r : [...r].reverse())) as V3[][], { folds: 4, amp: 0.05, top: 0.6, seed: 5 + e, hem: 0.03, clear: false, thick: 0.02 });
    }, 0.024);
    for (const [t, y, h] of [['IM WELTKRIEGE', 0.19, 0.046], ['1914-1918 FVR DAS', 0.125, 0.034], ['VATERLAND', 0.058, 0.052], ['GEFALLENEN', -0.008, 0.034], ['DEVTSCHMEISTERN', -0.07, 0.044], ['1931', -0.14, 0.044]] as Array<[string, number, number]>) letter(s, t, [0, y, -0.03], h, -0.7, BRONZE, { depth: 0.012 });
  });
}

/** trophy at the back: double eagle over helmet and round shield, two portrait medallions among oak leaves, furled flags and gun barrels */
function trophy(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 60000; s.farTris = 3000;
  s.at({ ry: 180, pos: [0, 3.3, -1.32] }, () => {
    const Z = 0.02;
    s.at({ pos: [0, 1.03, -0.12], scale: 0.86 }, () => raptor(s, 0.034, { heads: 2, span: 1.22, rise: 1.15 }));
    s.piece(() => {
      s.slab([0, 0.3, -0.08], [1.9, 0.6, 0.4], 0.06, { k: 0.04 }); s.slab([0, 0.75, -0.16], [1.5, 0.6, 0.3], 0.1, { k: 0.05 }); s.slab([0, 0.0, 0.1], [2.0, 0.06, 0.62], 0.02, { k: 0.01 });
      // furled flags lying across, their folds and spear points
      for (const [a, b, r, i] of [[[0.2, 0.86, 0.1], [1.06, 1.0, 0.02], 0.13, 1], [[-0.2, 0.86, 0.1], [-1.06, 1.02, 0.02], 0.13, 2], [[0.25, 0.72, 0.16], [1.0, 0.72, 0.08], 0.12, 3], [[-0.25, 0.72, 0.16], [-1.05, 0.68, 0.1], 0.12, 4]] as Array<[V3, V3, number, number]>) { const m = add(lerp(a, b, 0.5), [0, 0.05, 0.04]); s.tube(spline([a, m, b], 5), Array.from({ length: 11 }, (_, k) => r * (0.75 + 0.4 * Math.sin(k * 0.9 + i))), { k: 0.02, folds: { n: 7, amp: 0.02, twist: 5 } }); const d = norm(sub(b, a)); s.tube([b, add(b, mul(d, 0.12)), add(b, mul(d, 0.2))], [0.03, 0.045, 0.005], { k: 0.004, squash: [[0, 0, 1], 0.4] }); }
      for (const e of SIDES) { s.tube([[e * 0.2, 0.62, 0.2], [e * 0.95, 0.5, 0.12], [e * 1.12, 0.46, 0.1]], [0.06, 0.05, 0.058], { k: 0.01 }); s.ring([e * 0.95, 0.5, 0.12], 0.055, 0.014, [e, -0.15, -0.1], { k: 0.004 }); s.tube([[e * 0.25, 0.7, 0.28], [e * 1.15, 0.55, 0.2]], 0.022, { k: 0.004 }); cloth(s, 0.024, 1, [[[e * 0.66, 1.06, 0.1], [e * 0.8, 1.08, 0.12], [e * 0.92, 1.02, 0.06]], [[e * 0.66, 0.8, 0.2], [e * 0.82, 0.78, 0.22], [e * 0.98, 0.76, 0.12]], [[e * 0.7, 0.52, 0.14], [e * 0.86, 0.46, 0.18], [e * 1.0, 0.5, 0.08]]].map((r) => (e > 0 ? r : [...r].reverse())) as V3[][], { folds: 5, amp: 0.045, top: 0.7, seed: 5, hem: 0.05, clear: false, thick: 0.026 }); }
    }, 0.036);
    // round shield of the Teutonic Order with the eagle in the middle of its cross
    s.at({ pos: [0, 0.44, 0.34], rx: -8 }, () => s.piece(() => {
      const R = 0.43, dome = (x: number, y: number) => 0.09 * (1 - (x * x + y * y) / (R * R));
      s.sheet(Array.from({ length: 9 }, (_, i) => Array.from({ length: 25 }, (_, k): V3 => { const r = (0.02 + (i / 8) * 0.98) * R, a = (k / 24) * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r; return [x, y, dome(x, y)]; })), 0.035, { k: 0.006 });
      s.ring([0, 0, 0.012], R, 0.024, [0, 0, 1], { k: 0.006 });
      s.detail(() => {
        for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; s.ball([Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93, dome(R * 0.93, 0) + 0.02], 0.012, { k: 0.002 }); }
        for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = (r: number, w: number): V3 => [x * r + y * w, y * r + x * w, dome(x * r, y * r) + 0.028]; s.tube([p(0.1, 0), p(0.24, 0), p(0.33, 0)], [0.042, 0.042, 0.045], { k: 0.004, squash: [[0, 0, 1], 0.35] }); for (const q of SIDES) s.tube([p(0.27, 0), p(0.33, q * 0.045), p(0.29, q * 0.09)], [0.02, 0.022, 0.01], { k: 0.004, squash: [[0, 0, 1], 0.6] }); s.tube([p(0.3, 0), p(0.39, 0)], [0.026, 0.01], { k: 0.004 }); }
        s.slab([0, 0, 0.11], [0.24, 0.22, 0.035], 0.02, { k: 0.006 });
        s.ell([0, -0.01, 0.13], [0.025, 0.06, 0.014], { k: 0.006 }); s.ball([0, 0.065, 0.132], 0.017, { k: 0.004 }); for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([[e * 0.02, 0.03, 0.13], [e * (0.05 + 0.012 * i), 0.05 - i * 0.022, 0.134], [e * (0.095 - 0.008 * i), 0.035 - i * 0.032, 0.13]], [0.008, 0.01, 0.005], { k: 0.003 });
      }, 0.012, 0.8);
    }, 0.02));
    // closed helmet with bars, crown above it
    s.at({ pos: [0, 0.94, 0.3] }, () => s.piece(() => {
      s.ell([0, 0.1, 0], [0.125, 0.15, 0.145], { k: 0.02 }); s.tube([[0, 0.02, 0.01], [0, -0.07, 0.02]], [0.1, 0.13], { k: 0.02 }); s.ring([0, -0.09, 0.02], 0.13, 0.022, [0, 1, 0], { k: 0.008 });
      s.detail(() => { s.ell([0, 0.09, 0.14], [0.085, 0.05, 0.07], { k: 0.01, cut: true }); for (let i = -3; i <= 3; i++) s.tube([[i * 0.024, 0.145, 0.125], [i * 0.028, 0.09, 0.165], [i * 0.026, 0.035, 0.13]], 0.0085, { k: 0.002 }); s.tube([[-0.1, 0.15, 0.09], [0, 0.16, 0.145], [0.1, 0.15, 0.09]], 0.014, { k: 0.004 }); s.tube([[-0.1, 0.03, 0.09], [0, 0.02, 0.15], [0.1, 0.03, 0.09]], 0.014, { k: 0.004 }); s.tube([[0, 0.16, 0.13], [0, 0.26, 0.02], [0, 0.18, -0.12]], 0.013, { k: 0.006 }); }, 0.0105, 0.8);
      s.at({ pos: [0, 0.25, 0], scale: 1 }, () => s.detail(() => bowCrown(s, 0.125, undefined, BRONZE), 0.0105, 0.8));
      cuirass(s);
    }, 0.02));
    // medallions of the first and the last master of the regiment
    for (const e of SIDES) s.at({ pos: [e * 0.78, 0.44, 0.12], ry: e * 38, rz: e * 9 }, () => s.piece(() => {
      const R = 0.42; s.drum([0, 0, -0.03], [0, 0, 0.012], R, { k: 0.006 }); s.ring([0, 0, 0.01], R, 0.028, [0, 0, 1], { k: 0.006 });
      s.detail(() => {
        for (let i = 0; i < 56; i++) { const a = (i / 56) * TAU; s.ball([Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, 0.016], 0.0115, { k: 0.002 }); }
        const f = -e; // both look toward the shield; bust in low relief, seen from the side
        s.ell([0, 0.06, 0.012], [0.115, 0.145, 0.05], { k: 0.02 }); s.tube([[f * 0.095, 0.1, 0.035], [f * 0.14, 0.045, 0.035], [f * 0.105, 0.03, 0.035]], [0.016, 0.02, 0.012], { k: 0.012 });
        s.tube([[f * 0.085, 0.005, 0.03], [f * 0.112, -0.01, 0.034], [f * 0.09, -0.03, 0.03], [f * 0.105, -0.055, 0.03], [f * 0.06, -0.08, 0.03]], [0.014, 0.014, 0.012, 0.02, 0.02], { k: 0.012 }); s.ell([f * 0.07, 0.075, 0.055], [0.016, 0.008, 0.008], { k: 0.004 }); s.tube([[f * 0.05, 0.105, 0.05], [f * 0.1, 0.1, 0.045]], 0.009, { k: 0.006 });
        s.tube([[-f * 0.02, -0.02, 0.012], [-f * 0.04, -0.16, 0.014]], [0.075, 0.09], { k: 0.03 }); s.tube([[-f * 0.24, -0.27, 0.0], [-f * 0.05, -0.18, 0.02], [f * 0.18, -0.25, 0.0]], [0.09, 0.12, 0.08], { k: 0.04 });
        if (e > 0) for (let i = 0; i < 26; i++) { const u = (i % 13) / 12, w = Math.floor(i / 13), p: V3 = [-f * (0.015 + 0.06 * w + 0.03 * Math.sin(i * 2)) + f * 0.07 * (1 - u) * (1 - w), 0.19 - 0.36 * u, 0.045]; s.ring(p, 0.026, 0.012, norm([0.2 * Math.sin(i), 0.2, 1]), { k: 0.004 }); } // long wig of Franz Ludwig
        else { s.ring([-f * 0.035, 0.05, 0.055], 0.026, 0.009, [0, 0, 1], { k: 0.004 }); s.tube([[f * 0.115, -0.012, 0.045], [f * 0.075, -0.02, 0.055], [f * 0.03, -0.045, 0.05]], [0.013, 0.017, 0.008], { k: 0.004 }); for (let i = 0; i < 9; i++) s.tube([[f * (0.05 - i * 0.018), 0.19 - i * 0.004, 0.035], [-f * (0.03 + i * 0.012), 0.17 - i * 0.02, 0.05], [-f * (0.075 + i * 0.005), 0.12 - i * 0.02, 0.035]], 0.009, { k: 0.004 }); } // archduke Eugen: moustache, short hair
        for (let i = 0; i < 6; i++) s.tube([[-f * (0.16 - i * 0.05), -0.24 + 0.02 * i, 0.085], [-f * (0.12 - i * 0.06), -0.33, 0.07]], 0.01, { k: 0.006 });
      }, 0.0115, 0.8);
    }, 0.022));
    // oak leaves between them
    s.piece(() => { for (let i = 0; i < 64; i++) { const e = i % 2 ? 1 : -1, u = Math.floor(i / 2) / 31, a = i * 2.4, p: V3 = [e * (0.36 + 0.13 * Math.sin(u * 7) + 0.05 * Math.sin(a)), 0.06 + u * 0.95, 0.3 - 0.14 * u + 0.03 * Math.cos(a)]; oak(s, p, norm([e * (0.4 + 0.6 * Math.sin(a)), Math.cos(a * 1.3), 0.35]), norm([0.3 * Math.sin(a), 0.3, 1]), 0.17, 0.09); } }, 0.016);
    void Z;
  });
  // frieze of oak leaves round the head of the pier
  s.piece(() => { for (let k = 0; k < 4; k++) s.at({ ry: k * 90 }, () => { for (let i = 0; i < 22; i++) { const u = (i + 0.5) / 22 - 0.5, q = i % 2; oak(s, [u * 1.02, 7.52 + q * 0.09, 0.525], norm([u < 0 ? 1 : -1, q ? -0.55 : 0.55, 0.15]), [0, 0, 1], 0.14, 0.075); } s.tube([[-0.5, 7.565, 0.52], [0, 7.565, 0.525], [0.5, 7.565, 0.52]], 0.02, { k: 0.004 }); }); }, 0.017);
}
void cross; void strand;

export default [
  { ...DM, id: 'jus-dm-sockel', name: 'Deutschmeister Monument', about: 'Raised by Viennese citizens for the 200 years of their house regiment, the Hoch- und Deutschmeister No. 4. In 1906 it was unveiled before the barracks.', clear: 5.4, build: pedestal },
  { ...DM, id: 'jus-dm-reliefs', name: 'Reliefs of the Deutschmeister Monument', about: 'The regiment at Zenta in 1697 and at Kolin in 1757; before them the wreath of 1931 for the dead of the First World War.', fixed: true, build: reliefs },
  { ...DM, id: 'jus-dm-adler', name: 'Imperial Eagle of the Deutschmeister Monument', about: 'Double eagle over the shield of the Teutonic Order with portraits of Franz Ludwig of Palatinate-Neuburg and Archduke Eugen, first and last master of the regiment.', fixed: true, build: trophy },
] satisfies Work[];
