import { works } from '../lib/work.ts';
import { add, bearing, coif, crisp, figure, headOf, lerp, mul, norm, pinions, plate, SIDES, TAU, type Pose, type Sculpt, type Side, type V3 } from './alt-lib.ts';
import { brawn } from './alt-atlas.ts';
import { hang, robe, bows, drops, fold, ribbon, swath, tubeCloth } from './alt-robe.ts';
import { recline } from './alt-hofkanzlei.ts';

/** Attic group of the telegraph office (1870-73): the winged genius of the telegraph on the globe with letter and lightning, two women at Morse telegraphs, a cable from pedestal to pedestal. After two photographs of 1980 or so and three of 2010-2015; measured against the 8.4 m plinth. */
const STONE = '#a99a86', LIGHT = '#cfc6b6';
const put = (s: Sculpt, m: string, fn: () => void) => { const t = s.tone; s.tone = m; fn(); s.tone = t; };
/** patches of land: longitude, latitude, half width, half height in degrees; 0 faces the street */
const LAND: Array<[number, number, number, number]> = [[18, 12, 17, 14], [26, -8, 11, 20], [32, -22, 7, 12], [14, 48, 16, 9], [2, 58, 9, 6], [40, 52, 18, 13], [58, 40, 20, 14], [48, 22, 9, 12], [70, 20, 8, 14], [-58, 40, 17, 12], [-74, 52, 16, 12], [-46, -8, 12, 15], [-52, -30, 6, 16], [-66, 14, 8, 7], [100, 20, 30, 24], [-120, 20, 24, 30], [170, 0, 30, 26]];
export function globe(s: Sculpt, c: V3, r: number, C: number) {
  s.detail(() => s.shape((x, y, z) => {
    const v: V3 = [x - c[0], y - c[1], z - c[2]], d = Math.hypot(...v) || 1e-6, lo = (Math.atan2(v[0], v[2]) * 180) / Math.PI, la = (Math.asin(v[1] / d) * 180) / Math.PI;
    const rag = 2.6 * Math.sin(lo * 0.31 + la * 0.17) + 2.2 * Math.sin(la * 0.43 - lo * 0.23 + 1) + 1.4 * Math.sin(lo * 0.9 + 2 * Math.sin(la * 0.7)); let e = 9;
    for (const [a, b, w, h] of LAND) { let u = lo - a; if (u > 180) u -= 360; if (u < -180) u += 360; e = Math.min(e, Math.hypot(u / (w + rag * 0.6), (la - b) / (h + rag * 0.6))); }
    const land = 0.016 * Math.max(0, Math.min(1, (1 - e) * 9)); let grid = 9; for (const m of [-60, -30, 0, 30, 60]) grid = Math.min(grid, Math.abs(la - m)); grid = Math.min(grid, Math.abs(((lo + 555) % 30) - 15) * Math.cos((la * Math.PI) / 180));
    return (d - r - land + (e > 1 ? 0.004 * Math.exp(-((grid / 1.1) ** 2)) : 0)) * 0.9;
  }, c, r + 0.04, { k: 0.01 }), C * 0.62);
}
/** square pedestal with cornice and foot; Morse telegraph with its reel on it */
function desk(s: Sculpt, sg: Side) {
  const x = sg * 1.3 + 0.03, z = 0.2;
  s.piece(() => { s.slab([x, 0.36, z], [0.66, 0.66, 0.62], 0.012, { k: 0.004 }); s.slab([x, 0.02, z], [0.68, 0.06, 0.64], 0.008, { k: 0.004 }); s.slab([x, 0.665, z], [0.72, 0.05, 0.68], 0.018, { k: 0.008 }); s.slab([x, 0.715, z], [0.8, 0.055, 0.75], 0.008, { k: 0.004 }); }, 0.024);
  s.at({ pos: [x - sg * 0.2, 0.745, z - 0.04], ry: sg < 0 ? 8 : -58 }, () => s.detail(() => {
    s.slab([0, 0.05, 0], [0.34, 0.1, 0.24], 0.01, { k: 0.004 }); s.slab([0, 0.13, -0.02], [0.2, 0.08, 0.16], 0.008, { k: 0.006 });
    s.drum([0, 0.34, -0.06], [0, 0.34, 0.035], 0.19, { k: 0.004 }); s.ring([0, 0.34, 0.036], 0.172, 0.014, [0, 0, 1], { k: 0.004 }); s.ring([0, 0.34, 0.04], 0.06, 0.01, [0, 0, 1], { k: 0.004 }); s.ball([0, 0.34, 0.055], 0.026, { k: 0.004 }); s.tube([[0, 0.34, 0.05], [0.0, 0.2, 0.06], [0, 0.12, 0.05]], [0.02, 0.022, 0.03], { k: 0.006 });
    for (const e of SIDES) s.tube([[e * 0.1, 0.16, 0.05], [e * 0.1, 0.24, 0.05]], 0.014, { k: 0.004 });
  }, 0.017));
  // the key under her hand
  s.detail(() => { const kx = x + sg * 0.16; s.slab([kx, 0.758, z + 0.16], [0.24, 0.035, 0.12], 0.005, { k: 0.004 }); s.tube([[kx - 0.1, 0.8, z + 0.16], [kx, 0.812, z + 0.16], [kx + 0.1, 0.8, z + 0.16]], 0.013, { k: 0.004 }); s.ball([kx + sg * 0.1, 0.815, z + 0.16], 0.026, { k: 0.004 }); }, 0.015);
}
/** woman at the telegraph; sg = side to which her legs lie */
export function clerk(s: Sculpt, sg: Side) {
  const X = (x: number, y: number, z: number): V3 => [sg * x, y, z], h = 2.05, near = X(0.85, 0.07, 0.16), far = X(0.63, 0.08, -0.06), tilt = sg < 0 ? 26 : 24;
  s.at({ pos: [sg * 2.32, 0.0, -0.06] }, () => recline(s, sg, { h, tone: STONE, close: true, pose: { side: -sg * 13, twist: -sg * 6, lean: 6, head: { yaw: -sg * 34, pitch: tilt, tilt: -sg * 6 }, headScale: 1.12, traits: { nose: 1.1, chin: 1.08, lips: 1.05 }, footL: sg > 0 ? near : far, footR: sg > 0 ? far : near, kneeL: sg > 0 ? [0.2, 0.5, 0.8] : [-0.35, 1, 0.1], kneeR: sg > 0 ? [0.35, 1, 0.1] : [-0.2, 0.5, 0.8], hair: 'bun' } as Partial<Pose>,
    up: { hand: X(-0.5, 0.45, 0.1), elbow: X(-0.5, -0.6, -0.3), palm: { palm: [0, -1, 0.1], dir: X(-0.9, -0.1, 0.35), curl: 0.35 } }, down: { hand: X(-0.3, 0.475, 0.27), elbow: X(0.5, -1, 0.4), palm: { palm: X(-0.1, -0.7, -0.4), dir: X(-0.95, 0.1, 0.1), curl: 0.7 } },
    more: (c, C) => { const { j } = c; coif(c, { vol: 1.15, band: true, curl: sg});
      crisp(s, C * 0.45, () => { for (const [E, G] of [[j.elbowL, j.handL], [j.elbowR, j.handR]] as Array<[V3, V3]>) s.ring(lerp(E, G, 0.93), 0.034, 0.008, norm(add(G, mul(E, -1))), { k: 0.004 }); });
      // mantle over the thighs: folds that run from the lap over both knees and fall to the plinth between and behind them
      { const p = j.pelvis, near = sg > 0 ? j.kneeL : j.kneeR, far = sg > 0 ? j.kneeR : j.kneeL, fn = sg > 0 ? j.footL : j.footR; const W = (q: V3[]): V3[] => (sg > 0 ? q : [...q].reverse());
        hang(s, C, add(lerp(p, far, 0.6), X(0.0, 0.08, 0.05)), { len: 0.3, w: 0.26, w1: 0.42, n: 3.6, amp: 0.04, seed: 5, ry: sg * 20, rx: -14, slant: sg * 0.5 }); hang(s, C, add(far, X(0.05, 0.02, 0.05)), { len: 0.34, w: 0.12, w1: 0.34, n: 3.2, amp: 0.035, seed: 8, ry: sg * 30, slant: sg * 0.7 });
        swath(s, C, W([add(p, X(-0.17, 0.1, 0.05)), add(p, X(-0.05, 0.09, 0.165)), add(p, X(0.12, 0.1, 0.19)), add(far, X(-0.08, 0.09, 0.09)), add(far, X(0.03, 0.08, 0.05))]), [0, 1, 0.4], [0, 1, 0.5], sg > 0 ? [0.07, 0.11, 0.15, 0.17, 0.12] : [0.12, 0.17, 0.15, 0.11, 0.07], { n: 3, amp: 0.018, seed: 4 + sg });
        void near; void fn; }
      // hem spread on the plinth
      s.detail(() => { for (let i = 0; i < 9; i++) { const a = 0.12 + i * 0.1, z = 0.17 + 0.05 * Math.sin(i * 2.3); s.tube([X(a - 0.05, 0.1, 0.1), X(a, 0.035, z), X(a + 0.05 + 0.03 * Math.sin(i), 0.02, z + 0.05)], [0.04, 0.032, 0.012], { k: 0.012 }); } }, C * 0.7);
    } }));
  // strip of paper from her hand to the plinth
  const x = sg * 1.74, z = 0.52; put(s, LIGHT, () => s.at({ pos: [x, 0, z], ry: sg * 12 }, () => plate(s, [[-0.022, 0.0], [0.022, 0.0], [0.024, 0.87], [-0.02, 0.87]], 0, 0.012)));
}
export function genius(s: Sculpt) {
  const k = 2.2, C = 0.0225 * k ** 0.7, O: V3 = [-0.1, 0, -0.06], U = (x: number, y: number, z: number): V3 => [(x - O[0]) / k, y / k, (z - O[2]) / k];
  globe(s, [0.0, 0.54, 0.02], 0.55, C);
  s.at({ pos: O, scale: k }, () => figure(s, C, { dress: 'nude', muscle: 1.0, girth: 1.0, headScale: 1.1, hair: 'curly', locks: { vol: 1.1 }, traits: { nose: 1.05, chin: 1.05, lips: 1.1 }, pelvis: U(-0.1, 1.31, -0.08), lean: -2, side: -3, twist: 4, head: { yaw: 8, pitch: 12, tilt: 4 }, toes: 12,
    footR: U(-0.62, 0.1, 0.46), kneeR: [-0.25, 0.4, 1], footL: U(0.55, 0.5, 0.4), kneeL: [0.3, 0.9, 0.8], handR: U(-0.6, 3.52, 0.12), elbowR: [-1, 0, 0.35], palmR: { palm: [0.1, 1, 0.1], dir: [1, 0.08, 0.05], curl: 0.05 }, handL: U(0.5, 2.1, 0.36), elbowL: [0.7, -0.6, -0.5], holdL: [1, 0.05, 0.12], gripRadius: 0.026 } as Pose, (c) => {
    const { j } = c, H = headOf(c); brawn(c, {});
    // thick locks round the face down to the neck
    crisp(s, C * 0.34, () => {
      const o0 = c.j.head, line = (a: number) => a < 0.8 ? 0.1 - 0.05 * (a / 0.8) ** 2 : a < 1.25 ? 0.05 - 0.13 * ((a - 0.8) / 0.45) : -0.08;
      s.shape((x, y, z) => { const d: V3 = [x - o0[0], y - o0[1], z - o0[2]], D = (v: V3) => d[0] * v[0] + d[1] * v[1] + d[2] * v[2], X = D(H.x), Y = D(H.u), Z = D(H.f) + 0.014, a = Math.atan2(X, Z), e = Y - line(Math.abs(a)), low = Math.max(0, 0.04 - Y), n = Math.hypot(X / (0.102 + low * 0.12), Math.max(0, Y - 0.045) / 0.108, Z / 0.119), w = a * 0.11, q = 1 - Math.max(0, Y - 0.1) * 8;
        const curl = Math.sin(w * 78 + 1.5 * Math.sin(Y * 70)) * Math.sin(Y * 84 + 1.5 * Math.sin(w * 70)), fine = Math.sin(w * 230 + 4 * curl + Y * 60); return Math.max((n - 1) * 0.1 - 0.012 * Math.min(1, 0.4 + Math.abs(a)) - 0.017 * curl * q - 0.003 * fine, (-e - 0.014 * curl) * 0.75, 0.8 - n) * 0.6; }, H(0, 0.03, -0.01), 0.2, { k: 0.003 });
      });
    // bands at wrist and calves
    crisp(s, C * 0.45, () => { for (const [a, b, r] of [[lerp(j.elbowR, j.handR, 0.42), norm(add(j.handR, mul(j.elbowR, -1))), 0.047], [lerp(j.elbowL, j.handL, 0.5), norm(add(j.handL, mul(j.elbowL, -1))), 0.045], [lerp(j.kneeR, j.footR, 0.5), norm(add(j.footR, mul(j.kneeR, -1))), 0.059], [lerp(j.kneeL, j.footL, 0.5), norm(add(j.footL, mul(j.kneeL, -1))), 0.059]] as Array<[V3, V3, number]>) for (const d of [0, 0.017]) s.ring(add(a, mul(b, d)), r, 0.0062, b, { k: 0.003 }); });
    // cloth across the hips, its end between the legs in zigzag folds
    const p = j.pelvis; swath(s, C, [add(p, [-0.2, 0.06, -0.06]), add(p, [-0.17, 0.05, 0.1]), add(p, [-0.03, 0.045, 0.165]), add(p, [0.1, 0.02, 0.2]), add(p, [0.17, -0.04, 0.26])], [0, 1, 0.3], [0, 0.7, 0.8], [0.14, 0.17, 0.16, 0.14, 0.12], { n: 3.6, amp: 0.022, seed: 3 });
    tubeCloth(s, C, add(p, [-0.09, 0.0, 0.0]), lerp(p, j.kneeR, 0.45), lerp(p, j.kneeR, 0.62), { r: [0.112, 0.1, 0.092], amp: 0.012, long: 7, twist: 1.4, seed: 4, cuff: false });
    { const T = (q: number, y: number, z: number): V3 => add(lerp(add(p, [-0.09, 0, 0]), j.kneeR, q), [0, y, z]); hang(s, C, T(0.3, 0.02, 0.09), { len: 0.16, w: 0.16, w1: 0.24, n: 3, amp: 0.03, seed: 3, ry: -30, slant: 0.4 }); }
    hang(s, C, add(p, [0.03, 0.02, 0.21]), { len: 0.25, w: 0.1, w1: 0.3, n: 3.4, amp: 0.045, seed: 5, slant: 0.5, rx: -28 }); hang(s, C, add(p, [0.12, 0.0, 0.25]), { len: 0.18, w: 0.1, w1: 0.2, n: 2.4, amp: 0.035, seed: 8, slant: 0.3, rx: -20 });
    // mantle: a great loop behind his right side, over the back and down beside the left leg
    for (const [r, q, w] of [[0.0, 3, 0.19], [0.055, 5, 0.17]] as const) swath(s, C, [add(p, [-0.2, 0.02, -0.02]), add(p, [-0.34 - r, 0.14, -0.07]), add(p, [-0.36 - r, 0.32, -0.11]), add(p, [-0.27 - r, 0.46, -0.14]), add(p, [-0.12, 0.5, -0.17])], [0.5, 0, 1], [0.9, -0.3, 0.9], [0.12, w, w * 1.05, w, 0.14], { n: 3.2, amp: 0.028, seed: q });
    swath(s, C, [add(p, [-0.12, 0.44, -0.17]), add(p, [0.06, 0.34, -0.18]), add(p, [0.2, 0.18, -0.15]), add(p, [0.27, 0.02, -0.06])], [0, 1, 0], [0.3, 1, 0], [0.2, 0.24, 0.22, 0.2], { n: 3.6, amp: 0.026, seed: 9 });
    const g = U(0.72, 1.12, 0.02); hang(s, C, g, { len: 0.49, w: 0.14, w1: 0.28, n: 3.2, amp: 0.06, seed: 6, ry: 25, slant: 0.4 }); hang(s, C, add(g, [0.03, -0.02, 0.09]), { len: 0.46, w: 0.1, w1: 0.2, n: 2.4, amp: 0.05, seed: 11, ry: 40, slant: -0.3 });
    // lightning: a bundle of twisted flames, sharp at both ends
    crisp(s, C * 0.4, () => { const G = j.gripL, u = norm([1, 0.05, 0.12] as V3), v: V3 = [0, 1, 0], w: V3 = [-0.12, 0, 1]; for (let i = 0; i < 5; i++) { const E = (q: number) => Math.sqrt(Math.max(0, 1 - q * q)), P = (t: number): V3 => { const q = 0.027 * E(t / 0.27), b = (i / 5) * TAU + t * 13; return add(add(add(G, mul(u, t)), mul(v, Math.cos(b) * q)), mul(w, Math.sin(b) * q)); }; const T = Array.from({ length: 19 }, (_, n) => -0.27 + n * 0.03); s.tube(T.map(P), T.map((t) => 0.0145 * E(t / 0.29) + 0.004), { k: 0.0015 }); } s.tube([-0.31, -0.24, 0, 0.24, 0.33].map((t) => add(G, mul(u, t))), [0.004, 0.017, 0.02, 0.018, 0.004], { k: 0.002 }); s.ring(G, 0.034, 0.008, u, { k: 0.003 }); });
  }));
  // letter with sealed flap on the flat hand, iron props down to the head
  s.at({ pos: [-0.24, 3.68, 0.16], ry: -6, rz: -3 }, () => { plate(s, [[-0.23, -0.15], [0.23, -0.15], [0.23, 0.15], [-0.23, 0.15]], -0.022, 0.022); plate(s, [[-0.222, 0.145], [0, -0.03], [0.222, 0.145]].map(([a, b]) => [a, b]) as Array<[number, number]>, 0.022, 0.034); plate(s, [[-0.222, -0.142], [0.222, -0.142], [0, 0.03]], 0.022, 0.026); s.piece(() => s.ball([0, -0.012, 0.034], 0.024, { k: 0.004 }), 0.016); });
  put(s, '#4d4a45', () => s.nearOnly(() => { for (const e of SIDES) { const x0 = -0.2 + e * 0.022; s.frustum([[x0 - 0.008, 0.035], [x0 + 0.008, 0.035], [x0 + 0.008, 0.05], [x0 - 0.008, 0.05]], [[x0 - 0.008, 0.12], [x0 + 0.008, 0.12], [x0 + 0.008, 0.135], [x0 - 0.008, 0.135]], 3.1, 3.56); } }));
  // wings, half opened
  const f: V3 = [0, 0, 1]; for (const e of SIDES) { const v = (x: number, y: number, z: number): V3 => [e * x - 0.12, y, z]; const A = [v(0.2, 2.2, -0.36), v(0.5, 2.74, -0.5), v(0.86, 2.82, -0.58), v(1.12, 2.5, -0.62), v(1.17, 2.1, -0.64)], T = [v(0.42, 1.05, -0.42), v(0.6, 0.92, -0.5), v(0.8, 0.9, -0.56), v(0.98, 1.05, -0.6), v(1.1, 1.3, -0.63)]; pinions(s, A, T, C * 0.44, { n: 10, w: 0.07, face: f }); s.detail(() => s.sheet([A.map((q) => add(q, [0, -0.02, -0.07])), T.map((q, i) => add(lerp(q, A[i], 0.12), [0, 0, -0.07]))], 0.05, { k: 0.02 }), C * 0.75); }
}
export function rope(s: Sculpt) {
  const n = 121, P: V3[] = Array.from({ length: n }, (_, i) => { const t = (i / (n - 1)) * 2 - 1, x = 1.72 * t; return [x + 0.03, 0.46 - 0.405 * (1 - Math.abs(t) ** 2.3), Math.abs(x) > 1.62 ? 0.5 : 0.62]; });
  // three strands laid round each other: a three-lobed section that turns along the line, as an exact mesh
  let run = 0; for (let i = 0; i + 1 < n; i++) { const A = P[i], B = P[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), sec = (d: number): Array<[number, number]> => Array.from({ length: 15 }, (_, q) => { const a = (q / 15) * TAU, r = 0.036 + 0.027 * Math.sqrt(Math.abs(Math.sin((3 * a - d * 30) / 2))); return [Math.cos(a) * r, Math.sin(a) * r]; }); s.at({ pos: A, rz: (-Math.atan2(B[0] - A[0], B[1] - A[1]) * 180) / Math.PI }, () => s.frustum(sec(run), sec(run + L), 0, L * 1.02, STONE, i === 0 || i === n - 2)); run += L; }
  crisp(s, 0.015, () => { for (const e of SIDES) s.tube([[e * 1.7 + 0.03, 0.46, 0.53], [e * 1.74 + 0.03, 0.54, 0.45], [e * 1.7 + 0.03, 0.6, 0.3]], [0.05, 0.05, 0.04], { k: 0.01 }); });
}
export function telegraf(s: Sculpt) {
  s.tone = STONE; s.nearTris = 150000; s.farTris = 4200;
  genius(s); for (const sg of SIDES) { desk(s, sg); clerk(s, sg); } rope(s);
  s.tone = STONE; s.nearTris = 150000; s.farTris = 4200;
}
void robe; void bows; void drops; void fold; void ribbon;
export default works({ id: 'telegrafenzentrale-gruppe', name: 'Genius of the Telegraph', place: 'Börseplatz 1', artist: 'not established', year: '1873', photo: 'telegrafenzentrale', x: -256.33, z: -885.41, y: 30.12, facing: bearing(124.5), fixed: true,
  about: 'On top of the old telegraph office a winged youth sits on the globe. He holds up a letter and carries lightning in his hand. Two women work at Morse telegraphs, and a thick cable joins their desks.', build: telegraf });
