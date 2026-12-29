import { works, type Work } from '../lib/work.ts';
import { add, bearing, book, crisp, frame, headOf, mul, norm, pelt, spline, staff, stand, strand, sub, sword, toes, woman, TAU, type Fig, type Pose, type Sculpt, type Side, type V3 } from './alt-lib.ts';
import { apron, bows, crossed, drops, fan, fold, gownL, hang, MAN, openCope, ring, robe, WOMAN, type P2, type Robe } from './alt-robe.ts';

/** Maria am Gestade: the saints of the west porch (Franz Erler, Josef Beyer), after "Westportal 1–5" by Buchhändler and the other photographs of 2010. */
export const PALE = '#d6ccba';
export type Do = (c: Fig, C: number) => void;
import { arms, headcloth } from './alt-robe.ts';
export const saint = (s: Sculpt, o: Pose, f: Do, h = 1.38, tris = 17000) => stand(s, { tone: PALE, h, slab: [0.46 * (h / 1.38), 0.42 * (h / 1.38), 0.035], tris, far: 500 }, { headScale: 1.1, ...o }, f);

/** row of small studs or a braid along a line */
export const braid = (s: Sculpt, pts: V3[], r = 0.012) => crisp(s, r, () => { const p = spline(pts, 7); s.tube(p, r * 0.7, { k: 0.004 }); for (let i = 0; i < p.length; i += 2) s.ball(p[i], r * 1.15, { k: 0.003 }); });

export const front = (o: Pose): Pose => ({ footL: [0.1, 0.07, -0.01], footR: [-0.13, 0.075, 0.12], ...o });

export const HEM: P2[] = [[-60, 0.03], [-30, 0.13], [0, 0.08], [40, 0.04], [180, 0.02]];
/** the mantle lies over the upper arm of side sg */
export const arm = (sg: Side, e = 0.055): [number, number, number, number, number] => [sg * 84, 1.27, 0.2, 0.3, e];

const paul: [Pose, Do] = [front({
  hair: 'wavy', locks: { recede: 1, vol: 1.1 }, beard: 'long', age: 0.55, head: { yaw: 14, pitch: -6 }, traits: { nose: 1.15, hook: 0.5, brow: 0.8, hollow: 0.3 },
  handR: [-0.25, 1.0, 0.23], elbowR: [-0.8, -0.2, -0.6], holdR: [0.02, 1, 0.05], gripRadius: 0.022, handL: [0.12, 1.3, 0.22], elbowL: [0.7, -1, 0], holdL: [0.1, 1, 0.1],
}), (c, C) => {
  const { s, j } = c; toes(c); arms(c, C, 1, { seed: 3 }); arms(c, C, -1, { seed: 3 });
  robe(s, C, { prof: MAN, hem: HEM, bumps: [arm(-1), arm(1, 0.03), [-30, 0.52, 0.13, 0.3, 0.035]], layers: [gownL({ seed: 3, belt: 1.2 }), crossed(-1, { seed: 2, low: 0.3, hem: 0.16, edge: 14 })] });
  hang(s, C, add(j.elbowR, [0.0, -0.05, 0.06]), { len: 0.72, w: 0.12, ry: -60, seed: 2, amp: 0.03 });
  const g = j.gripR; sword(s, add(g, [0, 0.03, 0]), [0.03, -1, 0.0], 0.96, [1, 0, 0], { w: 0.052 }); crisp(s, 0.012, () => { s.tube([add(g, [-0.13, -0.075, 0.012]), add(g, [0, -0.06, 0]), add(g, [0.13, -0.075, 0.012])], [0.02, 0.016, 0.02], { k: 0.003 }); s.ball(add(g, [0, 0.085, 0]), 0.028, { k: 0.004 }); });
  crisp(s, 0.014, () => book(s, add(j.gripL, [0.0, 0.02, 0.035]), 0.13, 0.2, 0.045, frame([-0.2, 0.1, 1], [0.05, 1, 0])));
}];
const peter: [Pose, Do] = [front({
  hair: 'curly', beard: 'curly', age: 0.6, head: { yaw: -22, pitch: 4 }, traits: { nose: 1.05, brow: 0.9 }, footR: [-0.1, 0.07, -0.01], footL: [0.14, 0.075, 0.12],
  handR: [-0.07, 1.4, 0.2], elbowR: [-0.8, -1, 0.1], holdR: [0.3, 1, 0.2], gripRadius: 0.016, handL: [0.0, 1.15, 0.25], elbowL: [0.8, -0.6, 0.1], palmL: { palm: [0.1, 0.35, -1], dir: [-0.9, 0.2, 0.1], curl: 0.6 },
}), (c, C) => {
  const { s, j } = c; toes(c); arms(c, C, -1, { seed: 3 }); arms(c, C, 1, { seed: 3 });
  robe(s, C, { prof: MAN, hem: HEM.map(([d, y]) => [-d, y] as P2).reverse(), bumps: [arm(1), arm(-1, 0.04), [28, 0.52, 0.13, 0.3, 0.035]], layers: [gownL({ seed: 7, belt: 1.16 }), crossed(1, { seed: 5, low: 0.36, hem: 0.14, edge: 16, sag: 0.1 })] });
  hang(s, C, add(j.handL, [0.1, -0.02, -0.02]), { len: 0.62, w: 0.13, ry: 25, seed: 4, amp: 0.03 });
  crisp(s, 0.014, () => book(s, add(j.handL, [-0.09, 0.05, 0.03]), 0.15, 0.2, 0.05, frame([-0.35, 0.25, 1], [0.1, 1, 0])));
  // two keys in the fist, their bits up
  const g = j.gripR; crisp(s, 0.011, () => { for (const e of [-1, 1]) { const d = norm([e * 0.22 + 0.05, 1, 0.12]), b = add(g, mul(d, 0.15)); s.tube([add(g, mul(d, -0.1)), b], 0.011, { k: 0.002 }); s.ring(add(g, mul(d, -0.135)), 0.03, 0.01, [0, 0.1, 1], { k: 0.002 }); s.slab(add(b, [e * 0.026, -0.03, 0]), [0.05, 0.055, 0.018], 0.003, { k: 0.002 }); } });
}];
const baptist: [Pose, Do] = [front({
  hair: 'long', locks: { vol: 1.25, wave: 0.02 }, beard: 'short', head: { yaw: -4, pitch: -4 }, traits: { hollow: 0.5 }, footL: [0.15, 0.07, 0.13], footR: [-0.1, 0.07, 0.0],
  handR: [-0.02, 1.34, 0.21], elbowR: [-1, -0.35, 0], palmR: { palm: [0.1, 0, -1], dir: [0.95, 0.12, 0.1], curl: 0.45 }, handL: [0.24, 1.27, 0.21], elbowL: [0.6, -1, 0], palmL: { palm: [-0.7, 0.1, 0.5], dir: [-0.1, 0.95, 0.2], curl: 0.5 },
}), (c, C) => {
  const { s, j } = c; toes(c);
  // the coat of hair shows at the breast and under the mantle
  pelt(s, Array.from({ length: 13 }, (_, i): V3 => { const a = -1.5 + i * 0.25; return [Math.sin(a) * 0.23, 0.27 + 0.025 * Math.sin(i * 2), 0.03 + Math.cos(a) * 0.2]; }), 0.026);
  pelt(s, [c.F(-0.13, 0.47, 0.01), c.F(-0.06, 0.43, 0.012), c.F(0.02, 0.42, 0.014), c.F(0.09, 0.45, 0.012)], 0.02);
  robe(s, C, { prof: MAN.map(([y, a, b, x, z]) => (y > 1.42 ? [y, a * 0.9, b * 0.86, x, z] : [y, a * 0.95, b * 0.97, x, z]) as Robe['prof'][0]), hem: 0.28, bumps: [arm(1, 0.06), [30, 0.52, 0.13, 0.3, 0.05]], layers: [{ folds: drops(-180, 180, 14, 1.1, 0.25, { h: 0.012 }) }, crossed(1, { seed: 9, low: 0.42, hem: 0.3, edge: -6, sag: 0.12, bows: 5 })] });
  robe(s, C, { prof: [[1.0, 0.13, 0.11], [0.7, 0.17, 0.13, 0, 0.01], [0.3, 0.2, 0.17, 0, 0.02], [0.16, 0.21, 0.18, 0, 0.02]], hem: 0.18, layers: [{ folds: drops(-180, 180, 42, 0.8, 0.17, { h: 0.02, w: 0.02, seed: 5 }) }] });
  hang(s, C, add(j.elbowL, [0.01, -0.02, 0.05]), { len: 0.75, w: 0.13, ry: 50, seed: 5, amp: 0.032 });
  // medal with the Lamb
  const m = add(j.handL, [-0.045, 0.06, 0.05]), n = norm([-0.25, 0.1, 1] as V3), [x, y] = frame(n), P = (a: number, b: number, d = 0): V3 => add(m, add(add(mul(x, a), mul(y, b)), mul(n, d)));
  crisp(s, 0.01, () => { s.drum(P(0, 0, -0.012), P(0, 0, 0.01), 0.088, { k: 0.003 }); s.ring(m, 0.085, 0.012, n, { k: 0.003 }); s.tube([P(-0.035, -0.005, 0.018), P(0.035, 0, 0.018)], 0.022, { k: 0.006, bump: { size: 0.015, amp: 0.003 } }); s.tube([P(0.035, 0.01, 0.022), P(0.055, 0.035, 0.026)], [0.015, 0.012], { k: 0.005 }); for (const q of [-0.03, -0.012, 0.018, 0.034]) s.tube([P(q, -0.01, 0.02), P(q * 1.2, -0.05, 0.016)], 0.007, { k: 0.003 }); s.tube([P(-0.01, -0.03, 0.028), P(0.0, 0.07, 0.018)], 0.006, { k: 0.002 }); });
}];
export const nun = (seed: number, coif = 1.33, len = 1.1) => (c: Fig, C: number) => headcloth(c, C, { seed, veil: len, coif });
const teresa: [Pose, Do] = [front(woman({
  hair: 'none', head: { yaw: 24, pitch: -8 }, traits: { nose: 1.05, chin: 1, hollow: 0.1 }, footR: [-0.12, 0.08, 0.12],
  handR: [0.05, 1.36, 0.22], elbowR: [-1, -0.7, 0.1], palmR: { palm: [0.2, 0.3, -1], dir: [0.6, 0.8, 0.1], curl: 0.7 }, handL: [0.02, 1.14, 0.25], elbowL: [1, -0.4, 0.2], palmL: { palm: [0, 0.2, -1], dir: [-1, 0.05, 0.1], curl: 0.5 },
})), (c, C) => {
  const { s, j } = c; arms(c, C, -1, { seed: 3, r: [0.09, 0.085, 0.078], drop: 0.04 }); arms(c, C, 1, { seed: 4, r: [0.09, 0.085, 0.078], drop: 0.04 });
  // gown, scapular in front, white mantle
  robe(s, C, { prof: WOMAN, bumps: [arm(-1), arm(1), [-28, 0.5, 0.12, 0.28, 0.035]], layers: [gownL({ seed: 4, belt: 1.1 }), { edge: [[-34, 1.56], [34, 1.56], [38, 1.1], [30, 0.14], [-30, 0.12], [-38, 1.1]], lift: 0.012, flare: 0.01, folds: drops(-30, 30, 4, 1.1, 0.12, { h: 0.03, seed: 8 }) }, openCope(-52, 50, { seed: 6, a1: -40, b1: 34, hem: 0.12 }), apron(1, { seed: 4, y: 1.08, low: 0.66, point: 0.34, far: 30, h: 0.036 })] });
  hang(s, C, add(j.handL, [0.13, -0.02, -0.01]), { len: 0.66, w: 0.11, ry: 20, seed: 3, amp: 0.03 });
  nun(4)(c, C);
  // the burning heart in her hand
  const p = add(j.handR, [0.05, 0.1, 0.0]); crisp(s, 0.013, () => { for (const e of [-1, 1]) s.ball(add(p, [e * 0.016, 0.01, 0]), 0.026, { k: 0.008 }); s.tube([p, add(p, [0, -0.045, 0])], [0.03, 0.008], { k: 0.008 }); for (let i = 0; i < 3; i++) strand(s, [add(p, [(i - 1) * 0.012, 0.025, 0]), add(p, [(i - 1) * 0.022, 0.055, 0.006]), add(p, [(i - 1) * 0.01, 0.09 - Math.abs(i - 1) * 0.02, 0])], [0.01, 0.012, 0.004], { k: 0.004 }); });
}];
const jerome: [Pose, Do] = [front({
  hair: 'none', beard: 'long', age: 0.8, head: { yaw: 8, pitch: 2 }, traits: { nose: 1.2, hook: 0.6, hollow: 0.6, brow: 0.9 }, footL: [0.12, 0.07, 0.1], footR: [-0.12, 0.07, 0.04],
  handR: [-0.02, 1.27, 0.24], elbowR: [-1, -0.5, 0.1], palmR: { palm: [0.1, 0.1, -1], dir: [0.9, 0.2, 0.1], curl: 0.6 }, handL: [0.29, 0.86, 0.2], elbowL: [0.8, 0, -0.6], holdL: [0.04, 1, 0.05], gripRadius: 0.02,
}), (c, C) => {
  const { s, j } = c, H = headOf(c); arms(c, C, -1, { seed: 3, r: [0.09, 0.085, 0.078], drop: 0.04 }); arms(c, C, 1, { seed: 4 });
  robe(s, C, { prof: MAN, bumps: [arm(-1, 0.03), arm(1, 0.03)], layers: [gownL({ seed: 5, belt: 1.02, n: 19 }), { edge: ring(1.6, (d) => 0.42 + 0.02 * Math.sin(d * 0.06)), lift: 0.022, flare: 0.012, trim: { w: 0.1, size: 0.05, h: 0.014 }, folds: [...drops(-180, 180, 17, 1.0, 0.44, { h: 0.036, seed: 9, out: 0.1 })] }, { edge: ring(1.6, (d) => 1.13 + 0.03 * Math.cos(d * 0.05) - (Math.abs(d) < 20 ? 0.03 : 0)), lift: 0.03, flare: 0.014, folds: [...fan([-14, 1.42], [-150, 1.2], [-20, 1.14], 5, { h: 0.022, w: 0.03, seed: 2, ends: [0.3, 0.6] }), ...fan([14, 1.42], [20, 1.14], [150, 1.2], 5, { h: 0.022, w: 0.03, seed: 5, ends: [0.3, 0.6] })] }] });
  // girdle with its ends, buttons of the cape
  crisp(s, 0.012, () => { for (const [x, e] of [[-0.03, 0.62], [0.02, 0.56]]) s.tube([[x, 1.04, 0.215], [x * 1.4, 0.85, 0.235], [x * 1.1, e, 0.255]], [0.02, 0.018, 0.024], { k: 0.004, squash: [[0, 0, 1], 0.5] }); for (let i = 0; i < 5; i++) s.ball([0.012 + i * 0.004, 1.42 - i * 0.055, 0.158 + i * 0.011], 0.013, { k: 0.003 }); });
  // hood under the broad hat of the cardinal, its cords
  headcloth(c, C, { seed: 4, coif: false, veil: 1.3, open: 58 });
  s.detail(() => { const p = H(0, 0.105, -0.005), u = norm(sub(H(0, 0.2, 0.012), p)); s.shape((x, y, z) => { const h = (x - p[0]) * u[0] + (y - p[1]) * u[1] + (z - p[2]) * u[2], r = Math.sqrt(Math.max(0, (x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2 - h * h)), m = 0.012 - 0.22 * r * r + 0.004 * Math.sin(Math.atan2(x - p[0], z - p[2]) * 3); return Math.max(Math.abs(h - m) - 0.015, r - 0.192) * 0.9; }, p, 0.22, { k: 0.004 }); s.limb(p, add(p, mul(u, 0.062)), 0.104, 0.082, { k: 0.02 }); s.ring(add(p, mul(u, 0.022)), 0.108, 0.011, u, { k: 0.004 }); s.ring(add(p, mul(u, 0.02)), 0.187, 0.008, u, { k: 0.004 }); }, C * 0.6, 0.8);
  // the trumpet of the Last Judgment, bell upward
  const g = j.gripL, d = norm([0.05, 1, 0.04] as V3), P = (t: number) => add(g, mul(d, t)); crisp(s, 0.013, () => { s.tube([P(-0.16), P(-0.05), P(0.2), P(0.36), P(0.43), P(0.455)], [0.02, 0.017, 0.022, 0.03, 0.05, 0.07], { k: 0.003 }); s.ring(P(0.468), 0.078, 0.009, d, { k: 0.003 }); s.ring(P(0.24), 0.026, 0.008, d, { k: 0.003 }); s.ring(P(-0.15), 0.022, 0.009, d, { k: 0.003 }); s.limb(P(0.53), P(0.45), 0.075, 0.03, { k: 0.004, cut: true }); });
}];
/** small Gothic church on the hand, 0.3 high */
function church(s: Sculpt, p: V3, ry: number) {
  crisp(s, 0.012, () => s.at({ pos: p, ry, rz: 4, rx: -6 }, () => {
    s.slab([0, 0.01, 0], [0.2, 0.02, 0.13], 0.004, { k: 0.002 }); s.slab([0.025, 0.07, 0], [0.13, 0.11, 0.085], 0.003, { k: 0.002 });
    s.shape((x, y, z) => Math.max((y - 0.125 + Math.abs(z) * 1.35 - 0.06) * 0.6, Math.abs(x - 0.025) - 0.066, 0.118 - y), [0.025, 0.15, 0], 0.1, { k: 0.002 });
    s.slab([-0.065, 0.11, 0], [0.06, 0.2, 0.066], 0.003, { k: 0.002 }); s.shape((x, y, z) => Math.max((Math.abs(x + 0.065) + Math.abs(z) + (y - 0.29) * 0.42 - 0.002) * 0.55, 0.205 - y), [-0.065, 0.25, 0], 0.07, { k: 0.002 });
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const x = -0.02 + i * 0.035; s.slab([x, 0.06, e * 0.047], [0.01, 0.1, 0.016], 0.002, { k: 0.002 }); if (i < 3) s.limb([x + 0.0175, 0.05, e * 0.045], [x + 0.0175, 0.09, e * 0.045], 0.008, 0.008, { k: 0.002, cut: true }); }
    s.limb([-0.098, 0.05, 0], [-0.098, 0.075, 0], 0.014, 0.012, { k: 0.002, cut: true }); s.ball([-0.098, 0.135, 0], 0.013, { k: 0.002, cut: true });
  }));
}
const leopold: [Pose, Do] = [front({
  hair: 'long', locks: { vol: 1.1, wave: 0.016 }, beard: 'curly', head: { yaw: -8, pitch: 2 }, age: 0.4, traits: { nose: 1.1 }, footL: [0.13, 0.07, 0.1], footR: [-0.13, 0.07, 0.09],
  handR: [-0.32, 1.02, 0.2], elbowR: [-0.8, -0.3, -0.5], holdR: [0.55, 0.8, 0.2], gripRadius: 0.018, handL: [0.14, 1.27, 0.24], elbowL: [0.9, -0.8, 0], palmL: { palm: [0.1, 0.6, 0.6], dir: [-0.6, 0.7, 0.2], curl: 0.5 },
}), (c, C) => {
  const { s, j } = c, H = headOf(c); arms(c, C, -1, { seed: 3 }); arms(c, C, 1, { seed: 4 });
  robe(s, C, { prof: MAN, bumps: [arm(-1, 0.03), arm(1), [-20, 0.5, 0.14, 0.3, 0.03]], layers: [gownL({ seed: 6, belt: 1.0 }), { edge: ring(1.6, 0.26), lift: 0.022, flare: 0.012, trim: { w: 0.1, size: 0.05, h: 0.014 }, folds: [fold([[52, 1.12], [20, 0.86], [-12, 0.6], [-22, 0.36]], 0.044, 0.046, [0.5, 0.6]), fold([[56, 1.0], [38, 0.74], [16, 0.5], [8, 0.34]], 0.04, 0.042, [0.5, 0.6]), fold([[40, 1.14], [0, 0.98], [-32, 0.78], [-46, 0.5]], 0.036, 0.034, [0.4, 0.5]), ...drops(24, 80, 3, 0.8, 0.34, { h: 0.036, seed: 3 }), ...bows([-46, 1.4], [44, 1.26], 3, { sag: 0.07, gap: 0.06, h: 0.024, w: 0.028, seed: 3 })] }, openCope(-58, -18, { a1: -46, b1: 34, seed: 9, hem: 0.1, trim: { w: 0.075, size: 0.055, h: 0.014 } })] });
  // collar of ermine
  s.detail(() => { for (let i = 0; i < 16; i++) { const a = -2.4 + i * 0.32; s.ball([Math.sin(a) * 0.135, 1.475 - 0.02 * Math.cos(a), 0.012 + Math.cos(a) * 0.1], 0.04, { k: 0.02, bump: { size: 0.03, amp: 0.004 } }); } }, C * 0.6, 0.8);
  // ducal hat: hoop with leaves, cap and bow with a small orb
  s.detail(() => { const p = H(0, 0.085, -0.005), u = norm(sub(H(0, 0.2, 0.0), p)); s.ring(p, 0.103, 0.017, u, { k: 0.004 }); s.ring(add(p, mul(u, 0.02)), 0.103, 0.01, u, { k: 0.004 }); s.limb(add(p, mul(u, 0.01)), add(p, mul(u, 0.075)), 0.088, 0.052, { k: 0.02 }); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8, x = H(Math.sin(a) * 0.112, 0.125, -0.005 + Math.cos(a) * 0.112); s.ball(x, 0.023, { k: 0.008 }); s.ball(add(x, mul(u, 0.022)), 0.014, { k: 0.006 }); } s.tube([H(-0.1, 0.12, 0), H(-0.06, 0.19, 0), H(0, 0.215, 0), H(0.06, 0.19, 0), H(0.1, 0.12, 0)], 0.012, { k: 0.004 }); s.ball(H(0, 0.235, 0), 0.02, { k: 0.004 }); }, C * 0.55, 0.8);
  church(s, add(j.handL, [0.03, 0.035, 0.02]), 62);
  const g = j.gripR, d = norm([0.55, 0.8, 0.2] as V3), P = (t: number) => add(g, mul(d, t)); crisp(s, 0.012, () => { staff(s, P(-0.1), P(0.34), 0.016); for (const t of [-0.09, 0.06, 0.2, 0.33]) s.ball(P(t), 0.025, { k: 0.004 }); s.slab(P(0.375), [0.07, 0.05, 0.05], 0.008, { k: 0.004 }); });
}];
const anne: [Pose, Do] = [front(woman({
  hair: 'none', age: 0.5, head: { yaw: -22, pitch: -12, tilt: -5 }, traits: { hollow: 0.3, nose: 1.05 }, footL: [0.13, 0.08, 0.12], footR: [-0.1, 0.08, 0.0], kneeL: [0.15, 0, 1], side: 3,
  handR: [-0.24, 1.47, 0.17], elbowR: [-0.7, -1, 0.1], palmR: { palm: [0.55, 0.1, 0.8], dir: [0.05, 1, 0.12], curl: 0.15, spread: 0.3 }, handL: [0.02, 1.3, 0.22], elbowL: [1, -0.5, 0.1], palmL: { palm: [0, 0, -1], dir: [-0.95, 0.25, 0.1], curl: 0.45 },
})), (c, C) => {
  const { s, j } = c; arms(c, C, -1, { seed: 3 }); arms(c, C, 1, { seed: 4, r: [0.09, 0.085, 0.078], drop: 0.04 });
  robe(s, C, { prof: WOMAN, bumps: [arm(-1), arm(1), [28, 0.52, 0.13, 0.3, 0.05]], layers: [gownL({ seed: 11, belt: 1.12, n: 18 }), openCope(-62, 56, { seed: 4, a1: -55, b1: 60, hem: 0.1 }), apron(-1, { seed: 7, y: 1.16, low: 0.4, point: 0.24, h: 0.044 })] });
  hang(s, C, add(j.elbowR, [0.02, -0.02, 0.05]), { len: 0.95, w: 0.11, ry: -45, seed: 6, amp: 0.03 }); hang(s, C, add(j.elbowL, [-0.04, -0.03, 0.07]), { len: 0.72, w: 0.11, ry: 35, seed: 2, amp: 0.03 });
  nun(6)(c, C);
}];
/** stalk of lilies from the fist g in the direction d */
export function lilies(s: Sculpt, g: V3, d: V3, len = 0.24, back = 0.16, n = 5) {
  const u = norm(d), [x, y] = frame(u); crisp(s, 0.011, () => { s.tube([add(g, mul(u, -back)), add(g, mul(u, len * 0.5)), add(g, mul(u, len))], 0.009, { k: 0.002 });
    for (let i = 0; i < n; i++) { const a = i * 2.4, t = add(g, mul(u, len * (0.45 + (0.55 * i) / n))), o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), q = norm(add(mul(o, 0.9), mul(u, 0.7))), b = add(t, mul(q, 0.045)); s.tube([t, b], 0.006, { k: 0.002 }); const [p, r] = frame(q); s.limb(b, add(b, mul(q, 0.03)), 0.01, 0.02, { k: 0.004 }); for (let k = 0; k < 6; k++) { const e = (k * TAU) / 6, w = add(mul(p, Math.cos(e)), mul(r, Math.sin(e))), z = add(b, mul(q, 0.03)); s.tube([add(z, mul(w, 0.012)), add(add(z, mul(q, 0.018)), mul(w, 0.03)), add(add(z, mul(q, 0.012)), mul(w, 0.048))], [0.01, 0.011, 0.004], { k: 0.004 }); } }
    for (let i = 0; i < 5; i++) { const a = i * 2.1 + 1, t = add(g, mul(u, -back * 0.6 + (len + back) * 0.12 * i)), o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))); s.tube([t, add(add(t, mul(u, 0.05)), mul(o, 0.03)), add(add(t, mul(u, 0.07)), mul(o, 0.065))], [0.005, 0.012, 0.004], { k: 0.003 }); } });
}
const joseph: [Pose, Do] = [front({
  hair: 'long', locks: { vol: 1.1, wave: 0.014 }, beard: 'short', head: { yaw: -10, pitch: -4 }, traits: { nose: 1.05, hollow: 0.3 }, footL: [0.14, 0.075, 0.13], footR: [-0.11, 0.07, 0.02], side: -3,
  handR: [-0.05, 1.36, 0.2], elbowR: [-1, -0.45, 0], palmR: { palm: [0.15, 0, -1], dir: [0.9, 0.35, 0.1], curl: 0.3 }, handL: [0.15, 1.26, 0.23], elbowL: [0.9, -0.8, 0], holdL: [0.25, 1, 0.1], gripRadius: 0.016,
}), (c, C) => {
  const { s, j } = c; toes(c); arms(c, C, -1, { seed: 3 }); arms(c, C, 1, { seed: 4 });
  robe(s, C, { prof: MAN, hem: HEM.map(([d, y]) => [-d, y] as P2).reverse(), bumps: [arm(-1), arm(1), [26, 0.52, 0.13, 0.32, 0.045]], layers: [gownL({ seed: 13, belt: 1.14 }), openCope(-60, 58, { seed: 8, a1: -58, b1: 66, hem: 0.08 }), apron(-1, { seed: 3, y: 1.2, low: 0.32, point: 0.12, h: 0.046 })] });
  hang(s, C, add(j.elbowL, [0.0, -0.02, 0.06]), { len: 0.72, w: 0.13, ry: 40, seed: 8, amp: 0.034 }); hang(s, C, add(j.elbowR, [0.02, -0.02, 0.05]), { len: 0.88, w: 0.1, ry: -45, seed: 5, amp: 0.028 });
  lilies(s, j.gripL, [0.25, 1, 0.1], 0.17);
}];
export const figures = { paul, peter, baptist, teresa, jerome, leopold, anne, joseph };
const near: Record<string, number> = { leopold: 24000, jerome: 22000 }, by = 'Franz Erler, Josef Beyer';
const saintWork = (key: string, name: string, about: string, x: number, z: number, y: number, yaw: number, h: number): Work => ({ id: `gestade-${key}`, name, place: 'Maria am Gestade', artist: by, year: '1897–1903', about, x, z, y, facing: bearing(yaw), photo: 'maria-am-gestade', fixed: true, build: (s) => saint(s, ...figures[key as keyof typeof figures], h, near[key] ?? 18000) });
export default works(
  saintWork('paul', 'Saint Paul', 'Paul with sword and book on the left pier of the west porch.', 10.8, -760.83, 3.35, -100, 1.42),
  saintWork('peter', 'Saint Peter', 'Peter with the keys on the right pier of the west porch.', 10.27, -757.68, 3.35, -100, 1.42),
  saintWork('baptist', 'Saint John the Baptist', 'John in his coat of hair shows a medal with the Lamb of God.', 11.02, -760.46, 3.33, -38, 1.36),
  saintWork('teresa', 'Saint Teresa of Ávila', 'The Spanish nun holds a burning heart.', 11.41, -760.16, 3.33, -38, 1.36),
  saintWork('jerome', 'Saint Jerome', 'Jerome in the hat of a cardinal, with the trumpet of the Last Judgment.', 11.8, -759.86, 3.33, -38, 1.36),
  saintWork('leopold', 'Saint Leopold', 'Margrave Leopold III in the ducal hat carries the model of a church.', 10.6, -757.96, 3.33, -161, 1.36),
  saintWork('anne', 'Saint Anne', 'Anne, the mother of Mary, lifts her hand.', 11.07, -758.12, 3.33, -161, 1.36),
  saintWork('joseph', 'Saint Joseph', 'Joseph holds a branch of lilies.', 11.53, -758.27, 3.33, -161, 1.36),
);
