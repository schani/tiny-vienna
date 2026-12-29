import { works } from '../lib/work.ts';
import { SIDES, TAU, add, bearing, bosom, chiton, cloth, crisp, figure, folds, helm, lerp, mul, norm, onto, pinions, place, rock, sash, shawl, skirt, spline, staff, spearhead, thighs, tresses, val, wreath, type Fig, type Pose, type Sculpt, type V3 } from './uni-lib.ts';

/** Roofline of the University front: Victory on the point of the gable, sphinxes on its corners, groups before the domes. */
const LIME = '#ded6c6';

function victory(s: Sculpt) {
  s.tone = LIME; s.nearTris = 52000; s.farTris = 1500;
  const C = 0.028;
  s.stack([{ w: 0.86, d: 0.72, h: 0.1 }], 0);
  place(s, 0, 0.08, 0, 0, 1.2, () => figure(s, C, {
    female: true, hair: 'bun', headScale: 1.1, head: { yaw: 14, pitch: -4, tilt: 5 }, traits: { lips: 1.05, long: 1.04 }, side: -3,
    footL: [0.13, 0.07, 0.02], footR: [-0.12, 0.07, 0.2], kneeR: [-0.2, 0, 1],
    handR: [-0.15, 1.9, 0.12], elbowR: [-1, 0.2, 0.1], palmR: { palm: [1, 0, 0.2], dir: [0.25, 1, 0.1], curl: 0.55 },
    handL: [0.17, 1.88, 0.12], elbowL: [1, 0.15, 0.1], palmL: { palm: [-1, 0, 0.2], dir: [-0.25, 1, 0.1], curl: 0.55 },
  }, (c) => {
    const { j, T, F } = c;
    skirt(c, C, { folds: 17, amp: 0.055, top: 0.5, seed: 6, hem: 0.03, wide: 1.12 });
    chiton(c, C, { waist: 0.2, sleeves: false, seed: 3 });
    // overfold blown up in a wave before the hips
    const ring = (y: number, rx: number, rz: number, dip: number): V3[] => Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU; return add(T(Math.sin(a) * rx, y, Math.cos(a) * rz), [0, -dip * Math.sin(a) ** 2, 0]); });
    cloth(s, C, 1, [ring(0.19, 0.15, 0.122, 0), ring(0.08, 0.2, 0.18, 0.03), ring(-0.03, 0.23, 0.21, 0.17)], { closed: true, folds: 13, amp: 0.05, top: 0.4, seed: 7, hem: 0.05, thick: 0.026 });
    // mantle ends flying out on both sides
    for (const e of SIDES) cloth(s, C, e, [
      [T(0.14, 0.12, 0.05), T(0.17, 0.1, -0.02), T(0.13, 0.1, -0.1)],
      [[0.27, 0.86, 0.1], [0.34, 0.84, -0.03], [0.24, 0.84, -0.16]],
      [[0.33, 0.5, 0.13], [0.42, 0.44 + 0.05 * e, -0.03], [0.28, 0.46, -0.2]],
      [[0.38, 0.12, 0.12], [0.47, 0.07, -0.03], [0.31, 0.05, -0.2]],
    ], { folds: 6, amp: 0.055, top: 0.5, seed: 4 + e, hem: 0.05, clear: 0.01, drift: 1.2 });
    folds(s, [[[-0.12, 0.82, 0.2], [-0.14, 0.52, 0.27], [-0.13, 0.25, 0.27], [-0.17, 0.05, 0.28]], [[0.0, 0.8, 0.19], [-0.02, 0.5, 0.22], [0.0, 0.25, 0.23], [-0.02, 0.05, 0.25]], [[0.08, 0.82, 0.18], [0.1, 0.5, 0.2], [0.11, 0.25, 0.2], [0.13, 0.05, 0.23]], [[-0.14, 0.8, 0.17], [-0.04, 0.6, 0.24], [0.08, 0.35, 0.21], [0.18, 0.08, 0.2]]], 0.02);
    // garland-like fold from shoulder to shoulder
    for (let i = 0; i < 2; i++) s.tube(spline([add(j.shoulderR, [0, 0.04, 0.05]), F(-0.08, 0.42 - i * 0.05, 0.014), F(0, 0.36 - i * 0.06, 0.018), F(0.08, 0.42 - i * 0.05, 0.014), add(j.shoulderL, [0, 0.04, 0.05])], 4), 0.016, { k: 0.01 });
    wreath(s, [0.01, 2.0, 0.15], 0.125, [1, 0, 0], [0, 1, 0.1], { n: 15, t: 0.3 });
    // wings half spread, their outline as seen from the street
    for (const e of SIDES) { const W = (l: V3[]) => l.map(([x, y, z]): V3 => [e * x, y, z]); pinions(s, W([[0.07, 1.36, -0.1], [0.2, 1.46, -0.16], [0.38, 1.55, -0.2], [0.55, 1.58, -0.25]]), W([[0.2, 0.96, -0.2], [0.42, 1.0, -0.24], [0.66, 1.12, -0.29], [0.84, 1.36, -0.33], [0.95, 1.69, -0.37]]), 0.021, { n: 11, w: 0.053 }); }
  }));
}

/** crouching sphinx: woman's head and breast, lion's paws, wings swept up; +z = the way she looks */
function sphinx(s: Sculpt) {
  s.tone = LIME; s.nearTris = 40000; s.farTris = 1100;
  const C = 0.028;
  s.stack([{ w: 0.72, d: 2.0, h: 0.1, z: -0.1 } as never], 0);
  s.piece(() => {
    // body with ribs and haunches, forelegs stretched out
    s.tube(spline([[0, 0.42, -0.85], [0, 0.46, -0.5], [0, 0.47, -0.2], [0, 0.52, 0.02]], 4), val([0.22, 0.235, 0.23, 0.17], 4), { k: 0.03 });
    for (const e of SIDES) {
      s.ell([e * 0.19, 0.34, -0.72], [0.13, 0.25, 0.27], { k: 0.04 });
      s.tube([[e * 0.24, 0.3, -0.62], [e * 0.27, 0.19, -0.42], [e * 0.26, 0.16, -0.62]], [0.13, 0.1, 0.075], { k: 0.03 });
      s.tube([[e * 0.26, 0.16, -0.68], [e * 0.27, 0.15, -0.3]], [0.07, 0.075], { k: 0.02 });
      s.tube([[e * 0.18, 0.52, 0.12], [e * 0.2, 0.3, 0.2], [e * 0.19, 0.18, 0.34], [e * 0.19, 0.16, 0.68]], [0.13, 0.105, 0.085, 0.075], { k: 0.03 });
      for (const [x, z] of [[e * 0.27, -0.24], [e * 0.19, 0.74]]) { s.ell([x, 0.155, z], [0.085, 0.07, 0.1], { k: 0.02 }); for (let i = -1.5; i < 2; i++) s.tube([[x + i * 0.036, 0.19, z + 0.03], [x + i * 0.042, 0.15, z + 0.11]], [0.026, 0.024], { k: 0.006 }); }
      for (let i = 0; i < 4; i++) s.tube([[e * 0.2, 0.58, -0.1 - i * 0.09], [e * 0.25, 0.42, -0.07 - i * 0.09], [e * 0.2, 0.28, -0.04 - i * 0.09]], [0.01, 0.017, 0.01], { k: 0.02 });
    }
    s.tube(spline([[0.02, 0.4, -1.04], [0.2, 0.2, -1.06], [0.34, 0.15, -0.8], [0.4, 0.15, -0.5], [0.36, 0.15, -0.36]], 4), val([0.04, 0.034, 0.03, 0.03, 0.05], 4), { k: 0.01 });
  }, C);
  place(s, 0, -0.33, 0.2, 0, 0.86, () => figure(s, C, {
    female: true, dress: 'nude', hair: 'wavy', headScale: 1.2, head: { yaw: 0, pitch: -6 }, traits: { nose: 1.05, chin: 1.05 }, lean: -4, pelvis: [0, 0.9, -0.12],
    handL: [0.23, 0.75, 0.14], handR: [-0.23, 0.75, 0.14], elbowL: [0.6, 0, -1], elbowR: [-0.6, 0, -1], footL: [0.1, 0.6, -0.2], footR: [-0.1, 0.6, -0.2],
  }, (c) => { bosom(c); tresses(c, { n: 5, len: 0.34, r: 0.021 }); collar(c); }));
  for (const e of SIDES) s.piece(() => { const W = (l: V3[]) => l.map(([x, y, z]): V3 => [e * x, y, z]); pinions(s, W([[0.17, 0.66, 0.02], [0.2, 1.1, -0.1], [0.24, 1.38, -0.3], [0.28, 1.5, -0.56]]), W([[0.2, 0.56, -0.5], [0.25, 0.8, -0.78], [0.3, 1.12, -1.0], [0.35, 1.48, -1.14], [0.4, 1.8, -1.2]]), 0.021, { n: 11, w: 0.068, face: [e, 0.1, 0.3] }); }, 0.021);
}
/** band of beads round the neck */
const collar = ({ s, T }: Fig) => s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.088, 0.5 - 0.035 * Math.cos(a), Math.cos(a) * 0.075 + 0.022); }), 0.012, { k: 0.004, bump: { size: 0.024, amp: 0.004 } });

const D = 0.03;
const seated = (s: Sculpt, o: Pose, l: Parameters<typeof thighs>[2] | null, more: (c: Fig) => void = () => {}) => figure(s, D, { headScale: 1.12, toes: 10, ...o }, (c) => {
  const P = c.j.pelvis;
  s.slab([P[0], (P[1] - 0.1) / 2, P[2] - 0.12], [0.5, P[1] - 0.1, 0.42], 0.05, { k: 0.03 });
  more(c);
  if (l) thighs(c, D, l);
});
const base = (s: Sculpt) => { s.tone = LIME; s.nearTris = 90000; s.farTris = 2400; s.stack([{ w: 3.0, d: 1.0, h: 0.1 }], 0); };

/** Minerva pointing into the distance, a scholar at her knee, a boy with the disc and a Muse lying beside her */
function groupA(s: Sculpt) {
  base(s);
  s.piece(() => { rock(s, [0, 0.4, -0.14], [0.5, 0.42, 0.34], 3); rock(s, [-0.5, 0.2, 0], [0.42, 0.22, 0.34], 6); rock(s, [0.62, 0.17, -0.05], [0.5, 0.2, 0.32], 8); }, D);
  place(s, -0.02, 0.56, -0.02, 12, 1.12, () => figure(s, D, {
    female: true, hair: 'bun', headScale: 1.12, head: { yaw: 34, pitch: -2 }, traits: { nose: 1.05, chin: 1.05 }, pelvis: [0, 0.52, -0.14], side: 3, twist: 8,
    footR: [-0.2, -0.12, 0.34], kneeR: [-0.35, 0.4, 1], footL: [0.2, -0.05, 0.3], kneeL: [0.25, 0.5, 1],
    handL: [0.6, 1.42, 0.24], elbowL: [0.5, -1, 0], palmL: { palm: [0, -1, 0.2], dir: [1, 0.45, 0.2], curl: 0.3, spread: 0.3 }, handR: [-0.4, 0.98, 0.12], elbowR: [-1, -0.4, -0.4], holdR: [-0.32, 1, -0.1], gripRadius: 0.024,
  }, (c) => {
    const { j } = c;
    chiton(c, D, { sleeves: true, seed: 4 }); helm(c, { k: 1.1 }); tresses(c, { n: 3, len: 0.24 });
    thighs(c, D, { hem: [-0.15, -0.1, -0.15, -0.05, -0.12], seed: 6, amp: 0.046, sag: 0.12, lines: 6 });
    shawl(c, D, 1, { over: 0.1, low: 0.45, seed: 5 });
    const g = j.gripR, d = norm([-0.32, 1, -0.1] as V3); crisp(s, 0.024, () => { staff(s, add(g, mul(d, -0.9)), add(g, mul(d, 0.42)), 0.022); spearhead(s, add(g, mul(d, 0.62)), d, 0.22); });
    // round shield leaning on her knee
    s.at({ pos: [0.1, 0.56, 0.46], ry: 6, rx: -22 }, () => s.piece(() => { s.ell([0, 0, 0], [0.24, 0.27, 0.05], { k: 0.004 }); s.ring([0, 0, 0.02], 0.235, 0.028, [0, 0, 1], { k: 0.005 }); s.ell([0, 0, 0.05], [0.07, 0.085, 0.04], { k: 0.012 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; s.tube([[Math.sin(a) * 0.08, Math.cos(a) * 0.09, 0.05], [Math.sin(a + 0.3) * 0.15, Math.cos(a + 0.3) * 0.17, 0.045], [Math.sin(a) * 0.19, Math.cos(a) * 0.21, 0.03]], [0.018, 0.016, 0.009], { k: 0.005 }); } }, 0.026));
  }));
  place(s, -0.86, 0.04, 0.16, -14, 1.02, () => seated(s, {
    dress: 'nude', muscle: 1.1, hair: 'curly', beard: 'full', age: 0.4, head: { yaw: 28, pitch: -10 }, pelvis: [0, 0.5, -0.12], lean: 6, side: 6,
    footR: [-0.3, 0.07, 0.4], kneeR: [-0.35, 0.5, 1], footL: [0.16, 0.07, 0.24], kneeL: [0.2, 0.6, 1], handR: [-0.2, 0.62, 0.36], elbowR: [-1, 0.1, 0], palmR: { palm: [0, -1, 0], dir: [0.4, -0.3, 1], curl: 0.4 }, handL: [0.36, 0.86, 0.12], elbowL: [1, -0.3, -0.4],
  }, { hem: [0.05, 0.1, 0.05, 0.08, 0.05], seed: 9, amp: 0.046, lines: 5 }, (c) => { shawl(c, D, -1, { over: 0.2, low: 0.4, seed: 8 }); }));
  // boy with the disc of the heavens
  place(s, 0.56, 0.06, 0.36, 10, 0.64, () => figure(s, 0.026, {
    child: true, dress: 'nude', hair: 'curly', side: 6, head: { yaw: -20, pitch: -8 }, footL: [0.12, 0.07, 0.02], footR: [-0.12, 0.07, 0.14], handL: [0.24, 1.72, 0.1], elbowL: [1, 0, 0.2], handR: [-0.2, 1.6, 0.16], elbowR: [-1, -0.3, 0],
  }, (c) => {
    s.at({ pos: [0.12, 1.86, 0.06], rx: 6 }, () => { s.ell([0, 0, 0], [0.32, 0.32, 0.045], { k: 0.005 }); s.ring([0, 0, 0.015], 0.31, 0.035, [0, 0, 1], { k: 0.005 }); s.ball([0, 0, 0.03], 0.07, { k: 0.01 }); });
    cloth(s, 0.026, 1, [[add(c.j.pelvis, [-0.2, 0.06, 0.05]), add(c.j.pelvis, [0, 0.0, 0.2]), add(c.j.pelvis, [0.2, 0.1, 0.05])], [add(c.j.pelvis, [-0.22, -0.2, 0.06]), add(c.j.pelvis, [0, -0.28, 0.22]), add(c.j.pelvis, [0.22, -0.12, 0.06])]], { folds: 6, amp: 0.045, top: 0.7, seed: 3 });
  }));
  muse(s, 1.02, 1, { head: { yaw: -30, pitch: -10 } }, 5, 0.06);
}
/** woman lying on the slope, her legs towards side sg */
function muse(s: Sculpt, x: number, sg: 1 | -1, o: Pose, seed: number, z = 0.16) {
  const M = (a: V3): V3 => [a[0] * sg, a[1], a[2]], [n, f] = sg > 0 ? ['R', 'L'] : ['L', 'R'];
  place(s, x, 0.05, z, sg * -4, 0.94, () => figure(s, D, {
    female: true, hair: 'wavy', headScale: 1.12, pelvis: M([-0.12, 0.27, 0]), side: -sg * 14, lean: -2, twist: -sg * 4,
    [`foot${f}`]: M([0.5, 0.06, 0.06]), [`knee${f}`]: M([0.3, 1, 0.3]), [`foot${n}`]: M([0.36, 0.06, 0.28]), [`knee${n}`]: M([0.3, 0.9, 0.6]),
    [`hand${n}`]: M([-0.52, 0.42, 0.06]), [`elbow${n}`]: M([-1, 0.2, -0.4]), [`hand${f}`]: M([0.28, 0.72, 0.26]), [`elbow${f}`]: M([1, -0.4, 0]), ...o,
  } as Pose, (c) => {
    rock(s, M([-0.42, 0.14, -0.04]), [0.3, 0.24, 0.24], seed);
    chiton(c, D, { sleeves: false, seed }); tresses(c, { n: 3, len: 0.2 });
    thighs(c, D, { hem: [0.02, 0.05, 0.03, 0.06, 0.02], seed: seed + 2, amp: 0.044, sag: 0.06, lines: 5, lean: sg });
  }));
}
/** enthroned woman with book and torch between two reclining ones */
function groupB(s: Sculpt) {
  base(s);
  s.piece(() => { rock(s, [0, 0.3, -0.16], [0.48, 0.36, 0.32], 2); }, D);
  place(s, 0, 0.42, 0, 4, 1.12, () => seated(s, {
    female: true, hair: 'bun', head: { yaw: -12, pitch: 4 }, traits: { long: 1.05 }, pelvis: [0, 0.56, -0.12], side: 2,
    footR: [-0.16, -0.05, 0.36], kneeR: [-0.25, 0.4, 1], footL: [0.18, 0.02, 0.24], kneeL: [0.25, 0.4, 1], handR: [-0.36, 0.92, 0.2], elbowR: [-1, 0, -0.4], holdR: [-0.2, 1, 0.08], gripRadius: 0.024, handL: [0.16, 0.78, 0.36], elbowL: [1, -0.1, 0], palmL: { palm: [0, -1, 0], dir: [-0.5, 0, 1], curl: 0.3 },
  }, { hem: [-0.15, -0.05, -0.12, -0.02, -0.12], seed: 4, amp: 0.046, sag: 0.12, lines: 6 }, (c) => {
    const { j } = c, g = j.gripR, d = norm([-0.2, 1, 0.08] as V3);
    chiton(c, D, { sleeves: true, seed: 7 }); sash(c, D, 1, { w: 0.06, seed: 4 }); tresses(c, { n: 3, len: 0.28 });
    crisp(s, 0.024, () => { staff(s, add(g, mul(d, -0.35)), add(g, mul(d, 0.2)), 0.024); s.tube([add(g, mul(d, 0.18)), add(g, mul(d, 0.27))], [0.03, 0.062], { k: 0.005 }); for (let i = 0; i < 6; i++) { const a = i * 2.4; s.tube(spline([add(g, mul(d, 0.28)), add(add(g, mul(d, 0.36)), [Math.sin(a) * 0.045, 0, Math.cos(a) * 0.045]), add(add(g, mul(d, 0.47 + 0.02 * (i % 3))), [Math.sin(a + 1) * 0.03, 0, Math.cos(a + 1) * 0.03])], 3), [0.03, 0.034, 0.034, 0.03, 0.024, 0.016, 0.007], { k: 0.008 }); } });
    s.at({ pos: [0.2, 0.75, 0.4], ry: 12, rx: -58 }, () => crisp(s, 0.02, () => { s.slab([0, 0, 0], [0.26, 0.34, 0.05], 0.006, { k: 0.004 }); s.slab([0.012, 0, 0], [0.26, 0.32, 0.034], 0.003, { k: 0.002 }); }));
  }));
  muse(s, 0.86, 1, { head: { yaw: -34, pitch: -8 } }, 4);
  muse(s, -0.86, -1, { head: { yaw: 22, pitch: 6 }, hair: 'bun', handR: [-0.2, 0.86, 0.24], elbowR: [-1, -0.6, 0] }, 7);
}
void lerp; void onto;

const g = { place: 'University, roofline', year: '1884', artist: '', fixed: true };
const spot = (x: number, z: number, y: number, yaw: number) => ({ x, z, y, facing: bearing(yaw) });
export default works(
  { ...g, ...spot(-669.56, -768.02, 26.47, 79), id: 'uni-victoria', photo: 'uni-victoria', name: 'Victory with the wreath', about: 'Winged Victory on the point of the gable, holding a laurel wreath over her own head with both hands.', build: victory },
  { ...g, ...spot(-671.19, -759.78, 23.82, -11), also: [spot(-667.92, -776.26, 23.82, 169)], id: 'uni-sphinx', photo: 'uni-sphinx', name: 'Sphinx', about: 'Winged sphinxes crouch on the corners of the gable and look outward.', build: sphinx },
  { ...g, ...spot(-656.05, -810.34, 24.91, 79), also: [spot(-678.95, -694.81, 24.91, 79)], id: 'uni-kuppel-minerva', photo: 'uni-kuppel-minerva', name: 'Group before the dome', about: 'A helmeted woman points into the distance among seated and reclining figures, before the dome of the corner pavilion.', build: groupA },
  { ...g, ...spot(-650.32, -839.28, 24.91, 79), also: [spot(-673.21, -723.75, 24.91, 79)], id: 'uni-kuppel-fackel', photo: 'uni-kuppel-fackel', name: 'Group before the dome', about: 'An enthroned woman between two reclining figures, before the dome of the corner pavilion.', build: groupB },
);
