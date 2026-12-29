import type { Work } from '../lib/work.ts';
import { add, cherub, CLAY, crisp, figure, flesh, frame, kithara, lerp, mul, norm, pinions, spots, strand, winglets, SIDES, TAU, X, mirror, type Pose, type Sculpt, type Side, type V3 } from './mus-lib.ts';

/** Terracotta-coloured groups on the gable of the Musikverein (akroteria), after the photographs in reference/landmarks/musikverein: seen only from far below and by night light. */
const boy = (s: Sculpt, cell: number, o: Pose, f: (c: Parameters<typeof flesh>[0]) => void = () => {}) => figure(s, cell, cherub(o), (c) => { flesh(c); f(c); });
/** scroll of a volute: middle p, first radius r, turning n times in the plane of x and y; e = to which side it opens */
const volute = (s: Sculpt, p: V3, r: number, e: Side, t: number, n = 1.6, a0 = -1.6) => strand(s, Array.from({ length: 22 }, (_, i): V3 => { const u = i / 21, a = a0 + u * n * TAU, q = r * (1 - 0.82 * u); return [p[0] + e * Math.cos(a) * q, p[1] + Math.sin(a) * q, p[2]]; }), [t, t * 1.05, t * 0.8, t * 0.55], { k: 0.01, squash: [[0, 0, 1], 1.7] }, 2);

/** great lyre on the ridge with an eagle on its yoke and a child leaning on either side */
const top = (s: Sculpt) => {
  s.tone = CLAY; s.nearTris = 38000; s.farTris = 900;
  // the foot follows the slopes of the gable and ends in volutes
  s.piece(() => {
    s.slab([0, 0.06, 0], [0.62, 0.32, 0.46], 0.03, { k: 0.01 });
    for (const e of SIDES) { s.slab([e * 0.5, -0.02, 0], [0.86, 0.15, 0.46], 0.02, { k: 0.02, rz: e * -21 }); s.slab([e * 0.5, 0.07, 0], [0.84, 0.05, 0.5], 0.015, { k: 0.006, rz: e * -21 }); volute(s, [e * 0.98, -0.03, 0], 0.17, e, 0.05); s.tube([[e * 0.98, -0.03, -0.1], [e * 0.98, -0.03, 0.1]], 0.035, { k: 0.006 }); strand(s, [[e * 0.88, -0.17, 0.1], [e * 0.72, -0.03, 0.18], [e * 0.52, 0.11, 0.18]], [0.03, 0.045, 0.02], { k: 0.012 }); }
  }, 0.03);
  // lyre 1.35 m high
  s.piece(() => {
    kithara(s, [0, 0.2, 0.02], 1.12);
    s.slab([0, 0.36, 0.0], [0.54, 0.34, 0.24], 0.06, { k: 0.03 }); s.slab([0, 0.55, 0.0], [0.4, 0.08, 0.2], 0.02, { k: 0.02 });
    for (const e of SIDES) { volute(s, [e * 0.27, 0.33, 0.13], 0.12, e, 0.035, 1.5, 1.2); for (let i = 0; i < 3; i++) strand(s, [[0, 0.24 + i * 0.03, 0.15], [e * 0.09, 0.32 + i * 0.05, 0.17], [e * (0.14 - i * 0.03), 0.45 + i * 0.03, 0.15]], [0.02, 0.03, 0.01], { k: 0.01 }); }
    s.ball([0, 0.4, 0.15], 0.05, { k: 0.012 });
  }, 0.026);
  // the bird: body upright on the yoke, neck bowed to its left, wings half open
  const y = 1.3;
  s.piece(() => {
    s.tube([[0, y + 0.02, -0.06], [0, y + 0.16, 0.0], [0, y + 0.33, 0.04], [0, y + 0.44, 0.02]], [0.09, 0.145, 0.145, 0.1], { k: 0.03, bump: { size: 0.05, amp: 0.011 } });
    strand(s, [[0, y + 0.42, 0.02], [-0.02, y + 0.53, 0.02], [-0.07, y + 0.61, 0.05]], [0.1, 0.075, 0.06], { k: 0.03, bump: { size: 0.035, amp: 0.007 } });
    s.ell([-0.09, y + 0.63, 0.08], [0.062, 0.058, 0.075], { k: 0.02 });
    for (const e of SIDES) { s.tube([[e * 0.07, y + 0.14, 0.05], [e * 0.08, y + 0.03, 0.08], [e * 0.08, y - 0.05, 0.05]], [0.06, 0.05, 0.03], { k: 0.02, bump: { size: 0.035, amp: 0.006 } }); for (let i = -1; i < 2; i++) strand(s, [[e * 0.08 + i * 0.03, y - 0.03, 0.05], [e * 0.085 + i * 0.036, y - 0.02, 0.1], [e * 0.085 + i * 0.036, y - 0.075, 0.115]], [0.02, 0.018, 0.008], { k: 0.006 }); }
    for (let i = -2; i <= 2; i++) strand(s, [[i * 0.02, y + 0.05, -0.08], [i * 0.045, y - 0.12, -0.13], [i * 0.06, y - 0.27, -0.12]], [0.03, 0.035, 0.016], { k: 0.01 });
  }, 0.022);
  s.piece(() => {
    strand(s, [[-0.1, y + 0.65, 0.13], [-0.115, y + 0.645, 0.18], [-0.125, y + 0.6, 0.2]], [0.032, 0.024, 0.007], { k: 0.008 }); for (const e of SIDES) s.ell([-0.09 + e * 0.045, y + 0.65, 0.115], [0.011, 0.012, 0.012], { k: 0.004 });
    strand(s, [[-0.03, y + 0.675, 0.07], [-0.09, y + 0.69, 0.11], [-0.14, y + 0.672, 0.1]], 0.012, { k: 0.01 });
  }, 0.013);
  s.piece(() => { for (const e of SIDES) pinions(s, [X(e, [0.09, y + 0.4, -0.03]), X(e, [0.27, y + 0.58, -0.08]), X(e, [0.42, y + 0.52, -0.1]), X(e, [0.5, y + 0.33, -0.1])], [X(e, [0.12, y + 0.0, -0.1]), X(e, [0.26, y - 0.08, -0.13]), X(e, [0.42, y - 0.12, -0.14]), X(e, [0.56, y - 0.02, -0.13])], 0.022, { n: 9, w: 0.043, r: 0.05 }); }, 0.022);
  // the taller child stands at the lyre's left, its arm round the frame; the other sits against it
  s.at({ pos: [0.47, 0.07, 0.1], scale: 0.7, ry: -22 }, () => boy(s, 0.0175, { head: { yaw: -20, pitch: 6, tilt: -8 }, side: 6, footL: [0.12, -0.02, 0.02], footR: [-0.1, 0.07, 0.08], handR: [-0.34, 1.08, 0.12], elbowR: [-0.6, -1, 0], palmR: { palm: [-0.4, 0, -0.8], dir: [-0.9, 0.3, 0], curl: 0.5 }, handL: [0.06, 0.92, 0.26], elbowL: [1, -0.3, 0], palmL: { palm: [-0.4, 0, -0.7], dir: [-0.9, 0.2, 0], curl: 0.6 } }));
  s.at({ pos: [-0.5, -0.18, 0.12], scale: 0.72, ry: 26 }, () => boy(s, 0.0175, { hair: 'curly', locks: { vol: 1.3 }, pelvis: [0, 0.44, 0], footL: [0.12, 0.09, 0.28], footR: [-0.16, -0.04, 0.24], kneeL: [0.3, 1, 0.6], kneeR: [-0.4, 0.8, 0.6], head: { yaw: 16, pitch: 4 }, handL: [0.33, 1.08, 0.08], elbowL: [0.6, -1, 0], palmL: { palm: [0.4, 0, -0.8], dir: [0.9, 0.3, 0], curl: 0.5 }, handR: [-0.1, 0.72, 0.28], elbowR: [-1, 0, 0], palmR: { palm: [0, -1, 0], dir: [0.4, 0, 0.9], curl: 0.5 } }));
};

/** winged child riding a swan toward the ridge, one arm thrown up: the lower ends of the gable; e = the side its bird looks to */
const rider = (e: Side) => (s: Sculpt) => {
  s.tone = CLAY; s.nearTris = 26000; s.farTris = 700;
  s.piece(() => { s.slab([0, 0.05, 0], [1.08, 0.1, 0.56], 0.02, { k: 0.01 }); }, 0.03);
  const P = (x: number, y: number, z: number): V3 => [e * x, y, z];
  s.piece(() => {
    // breast to the side, tail raised behind, the neck bowed back on itself
    s.tube(([[0.42, 0.34, 0.02], [0.2, 0.31, 0.02], [-0.08, 0.3, 0], [-0.32, 0.36, -0.02], [-0.5, 0.48, -0.04]] as V3[]).map((p) => P(...p)), [0.15, 0.2, 0.2, 0.13, 0.04], { k: 0.03, bump: { size: 0.055, amp: 0.012 } });
    strand(s, ([[0.42, 0.34, 0.03], [0.58, 0.46, 0.04], [0.56, 0.68, 0.05], [0.42, 0.8, 0.07], [0.36, 0.72, 0.1]] as V3[]).map((p) => P(...p)), [0.13, 0.085, 0.062, 0.055, 0.05], { k: 0.03, bump: { size: 0.035, amp: 0.006 } });
    s.ell(P(0.35, 0.72, 0.11), [0.052, 0.062, 0.055], { k: 0.015 });
    for (const q of [0, 1, 2]) strand(s, [P(-0.36, 0.38 + q * 0.02, (q - 1) * 0.06), P(-0.52, 0.52 + q * 0.02, (q - 1) * 0.09), P(-0.6, 0.64 + q * 0.01, (q - 1) * 0.08)], [0.04, 0.045, 0.014], { k: 0.01 });
    for (const z of [0.12, -0.12]) { s.tube([P(0.05, 0.16, z), P(0.08, 0.1, z + 0.03)], [0.05, 0.03], { k: 0.02 }); s.slab(P(0.13, 0.105, z + 0.03), [0.16, 0.03, 0.11], 0.012, { k: 0.01 }); }
  }, 0.024);
  s.piece(() => strand(s, [P(0.33, 0.7, 0.14), P(0.3, 0.63, 0.18), P(0.285, 0.57, 0.19)], [0.03, 0.022, 0.01], { k: 0.008 }), 0.013);
  for (const z of SIDES) s.piece(() => pinions(s, [P(0.32, 0.42, z * 0.17), P(0.18, 0.52, z * 0.22), P(-0.04, 0.5, z * 0.23), P(-0.24, 0.44, z * 0.2)], [P(0.2, 0.2, z * 0.2), P(0.0, 0.16, z * 0.22), P(-0.26, 0.22, z * 0.2), P(-0.5, 0.36, z * 0.14)], 0.022, { n: 8, w: 0.045, r: 0.05, face: [0, 0, z] }), 0.022);
  const o = cherub({ pelvis: [0, 0.68, 0], footL: [0.27, 0.2, 0.16], footR: [-0.25, 0.22, 0.2], kneeL: [0.8, 0.3, 1], kneeR: [-0.8, 0.3, 1], side: -4, head: { yaw: 14, pitch: -4 }, handR: [-0.36, 1.42, 0.12], elbowR: [-1, -0.3, 0], palmR: { palm: [0.5, 0, 0.7], dir: [0, 1, 0.1], curl: 0.4, spread: 0.5 }, handL: [0.32, 1.0, 0.16], elbowL: [1, -0.3, 0], palmL: { palm: [0, -0.8, 0.3], dir: [0.7, -0.1, 0.5], curl: 0.6 } });
  s.at({ pos: P(-0.05, 0.03, 0.02), scale: 0.76, ry: e * 24 }, () => figure(s, 0.0185, { ...(e > 0 ? o : mirror(o)), child: true }, (c) => { flesh(c); winglets(c, 0.02, { span: 0.42, up: 0.2 }); }));
};
void add; void crisp; void frame; void lerp; void mul; void norm;

const base = { place: 'Musikverein, gable', artist: 'not established', year: 'about 1869', wall: 'context-2444', fixed: true, photo: 'musikverein-giebel' };
export default [
  { ...base, id: 'mus-giebel-lyra', name: 'Lyre with an eagle and two children', about: 'Crown of the gable: a great lyre with a bird on its yoke and a child leaning on either side.', ...spots([[176.31, 613.94, 29.8, 251.8]]), build: top },
  { ...base, id: 'mus-giebel-schwan-n', name: 'Winged child on a swan', about: 'Winged child riding a swan on the lower end of the gable.', ...spots([[180.08, 602.66, 26.84, 251.8]]), build: rider(-1) },
  { ...base, id: 'mus-giebel-schwan-s', name: 'Winged child on a swan', about: 'Winged child riding a swan on the lower end of the gable.', ...spots([[172.64, 625.26, 26.84, 251.8]]), build: rider(1) },
] as Work[];
