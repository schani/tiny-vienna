import type { Work } from '../lib/work.ts';
import { add, boulders, chiton, cloth, crisp, figure, hipCloth, lad, lerp, mul, norm, nude, roll, skirt, spots, stand, stump, sub, sweep, tail, thighs, tunic, woman, type Fig, type Pose, type Sculpt, type Spot, type V3 } from './jus-lib.ts';

/** Figures of the Palace of Justice: women bearing the roof of the portico, statues above its columns, crouching giants. Subjects are not established, the works go by what is seen. */
const STONE = '#e6e0d4', GOLD = '#e3ad62', OCHRE = '#dfb676', RED = '#c4906c';

// ------------------------------------------------------------------ six women carrying the beams, three types each twice
const caryatid = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void) => stand(s, { tone: STONE, h: 1.83, slab: [0.52, 0.5, 0.06], cell: 0.022 }, woman({ headScale: 1.1, locks: { vol: 1.25 }, ...o }), f);
/** left arm laid to the neck, the right holds the mantle whose edge falls in zigzags */
const bearerA = (s: Sculpt) => caryatid(s, {
  hair: 'curly', head: { yaw: 16, pitch: 8, tilt: 3 }, side: -3, pelvis: [-0.02, 0.95, 0], footL: [0.13, 0.09, 0.12], footR: [-0.09, 0.07, -0.01], kneeL: [0.2, 0, 1],
  handL: [0.1, 1.46, 0.17], elbowL: [1, -0.7, 0.2], palmL: { palm: [-0.4, -0.3, -0.8], dir: [-0.8, 0.5, 0], curl: 0.5 }, handR: [-0.31, 0.98, 0.1], elbowR: [-1, 0, -0.5], palmR: { palm: [0.8, 0, 0.2], dir: [0, -1, 0.2], curl: 0.7 },
}, (c, C) => {
  const { j } = c;
  skirt(c, C, { hem: 0.03, folds: 18, amp: 0.05, seed: 4, top: 0.4, wide: 0.8 }); chiton(c, C, { sleeves: false, seed: 3, soft: true, waist: 0.2 });
  hipCloth(c, C, -1, { y: 1.08, hem: 0.52, low: 0.4, seed: 5, tail: 0, slim: true, folds: 10 }); sweep(c, -1, 1.0, 0.5, 5, C, 0.045);
  tail(c, C, add(j.handR, [0.02, 0.0, 0.02]), 0.62, -1, 4); tail(c, C, add(j.handR, [0.03, 0.02, -0.07]), 0.74, -1, 8);
});
/** right hand on the breast, left on the hip, overfold to the knee */
const bearerB = (s: Sculpt) => caryatid(s, {
  hair: 'curly', head: { yaw: -26, pitch: 0, tilt: -3 }, side: 4, pelvis: [0.03, 0.95, 0], footL: [0.08, 0.07, -0.01], footR: [-0.15, 0.09, 0.13], kneeR: [-0.2, 0, 1],
  handR: [-0.14, 1.41, 0.17], elbowR: [-1, -0.8, 0.1], palmR: { palm: [0.3, 0, -1], dir: [0.8, 0.5, 0], curl: 0.5 }, handL: [0.235, 1.02, 0.02], elbowL: [1, 0.1, -0.1], palmL: { palm: [-0.7, -0.2, 0.5], dir: [-0.6, -0.8, 0.1], curl: 0.5 },
}, (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 19, amp: 0.052, seed: 7, top: 0.4, wide: 0.84 }); chiton(c, C, { sleeves: false, seed: 6, soft: true, waist: 0.2 });
  hipCloth(c, C, 1, { y: 1.1, hem: 0.58, low: 0.62, seed: 3, tail: 0, slim: true, folds: 15, amp: 0.045 });
});
/** right hand at the shoulder, left on the hip, mantle drawn obliquely over the legs */
const bearerC = (s: Sculpt) => caryatid(s, {
  hair: 'bun', head: { yaw: 28, pitch: 1, tilt: 3 }, side: -5, pelvis: [-0.03, 0.95, 0], footL: [0.12, 0.09, 0.13], footR: [-0.08, 0.07, -0.01], kneeL: [0.1, 0, 1],
  handR: [-0.17, 1.47, 0.14], elbowR: [-1, -0.6, 0.3], palmR: { palm: [0.2, -0.4, -0.8], dir: [0.6, 0.7, 0], curl: 0.6 }, handL: [0.22, 1.0, 0.1], elbowL: [1, 0, -0.2], palmL: { palm: [-0.6, -0.2, -0.5], dir: [-0.8, -0.5, 0.3], curl: 0.5 },
}, (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 17, amp: 0.05, seed: 9, top: 0.4, wide: 0.78 }); chiton(c, C, { sleeves: false, seed: 8, soft: true });
  hipCloth(c, C, 1, { y: 1.06, hem: 0.3, low: 0.55, seed: 6, tail: 0, slim: true, folds: 9 }); sweep(c, 1, 1.02, 0.36, 7, C, 0.055);
  tail(c, C, add(c.j.handL, [0.0, -0.02, 0.04]), 0.5, 1, 5);
});

// ------------------------------------------------------------------ three statues over the columns
const column = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void) => stand(s, { tone: STONE, h: 2.33, slab: [0.74, 0.66, 0.08], cell: 0.027, tris: 14000, far: 460 }, o, f);
/** long-haired man in a short garment, the left arm drawn across the breast, a cloak falling behind him */
const herald = (s: Sculpt) => column(s, lad({
  hair: 'long', head: { yaw: -10, pitch: 5 }, side: 3, muscle: 1.1, footR: [-0.12, 0.08, 0.12], footL: [0.09, 0.07, -0.03], kneeR: [-0.1, 0, 1], handL: [0.03, 1.16, 0.25], elbowL: [1, -0.5, 0], palmL: { palm: [0, 0.2, -1], dir: [-0.9, 0.3, 0], curl: 0.6 }, handR: [-0.4, 1.22, 0.24], elbowR: [-0.4, -1, -0.2], palmR: { palm: [0.3, 0.8, 0.2], dir: [-0.6, 0.1, 0.8], curl: 0.35 },
}), (c, C) => {
  const { j } = c, L = j.shoulderL, E = j.elbowL;
  tunic(c, C, { hem: 0.66, seed: 4, wide: 0.86, folds: 13, belt: false, sleeve: 0.5 });
  // its lower edge slung up to the bared right thigh
  roll(s, 1, [[-0.2, 0.86, 0.02], [-0.16, 0.78, 0.15], [-0.02, 0.72, 0.21], [0.12, 0.68, 0.17], [0.2, 0.68, 0.04]], 0.03, 4);
  cloth(s, C, 1, [[add(L, [-0.07, 0.07, 0.05]), add(L, [0.02, 0.08, 0.0]), add(L, [-0.02, 0.04, -0.1]), add(j.neck, [0, 0, -0.1])], [add(E, [0.0, 0.03, 0.05]), add(E, [0.08, 0.02, -0.03]), add(E, [0.02, 0.0, -0.18]), [0.0, 1.2, -0.2]], [[0.17, 0.7, 0.12], [0.29, 0.68, 0.02], [0.22, 0.68, -0.18], [-0.02, 0.68, -0.23]], [[0.15, 0.06, 0.14], [0.29, 0.05, 0.02], [0.22, 0.05, -0.19], [-0.04, 0.05, -0.24]]], { folds: 8, amp: 0.05, top: 0.5, seed: 6, hem: 0.02 });
  tail(c, C, add(lerp(j.elbowR, j.handR, 0.4), [0, 0.04, 0]), 0.5, -1, 6); stump(s, 0.17, -0.08, 0.7, 0.09, 3);
});
/** robed figure with both hands laid together before the breast, clouds at its feet */
const prayer = (s: Sculpt) => column(s, woman({
  hair: 'short', girth: 1.02, head: { yaw: 0, pitch: 4 }, footL: [0.08, 0.09, 0.06], footR: [-0.08, 0.09, 0.08], handL: [0.03, 1.2, 0.27], elbowL: [1, -0.5, -0.1], palmL: { palm: [-0.4, -0.2, -0.9], dir: [-1, 0.25, 0], curl: 0.4 }, handR: [-0.03, 1.24, 0.27], elbowR: [-1, -0.5, -0.1], palmR: { palm: [0.4, -0.2, -0.9], dir: [1, 0.25, 0], curl: 0.4 },
}), (c, C) => {
  const { j } = c;
  skirt(c, C, { hem: 0.1, folds: 15, amp: 0.045, seed: 5, top: 0.35, wide: 0.8 }); chiton(c, C, { sleeves: true, seed: 4, soft: true });
  // wide sleeves gathered at the elbow
  for (const [S, E, H, e] of [[j.shoulderL, j.elbowL, j.handL, 1], [j.shoulderR, j.elbowR, j.handR, -1]] as Array<[V3, V3, V3, 1 | -1]>) { s.limb(S, E, 0.075, 0.09, { k: 0.03, folds: { n: 6, amp: 0.012, twist: 2 } }); s.limb(E, lerp(E, H, 0.6), 0.09, 0.07, { k: 0.02, folds: { n: 6, amp: 0.012, twist: 2 } }); tail(c, C, add(lerp(E, H, 0.3), [0, -0.03, 0]), 0.28, e, 5 + e); }
  roll(s, 1, [c.F(-0.14, 0.1, 0.02), c.F(0, 0.06, 0.03), c.F(0.14, 0.1, 0.02)], 0.018, 2);
  s.piece(() => boulders(s, [0, 0.0, 0.03], 0.62, 0.2, 0.52, 6, 8), 0.03);
});
/** robed figure, the right arm across the breast, the left hand raised with open palm */
const speaker = (s: Sculpt) => column(s, woman({
  hair: 'bun', head: { yaw: 5, pitch: 4 }, side: 4, pelvis: [-0.03, 0.95, 0], footR: [-0.09, 0.07, 0], footL: [0.17, 0.09, 0.14], kneeL: [0.2, 0, 1], handR: [0.14, 1.3, 0.24], elbowR: [-1, -0.5, 0.4], palmR: { palm: [-0.2, 0, -1], dir: [0.8, 0.5, 0], curl: 0.35 }, handL: [0.29, 1.4, 0.24], elbowL: [0.9, -1, 0], palmL: { palm: [-0.3, 0, 1], dir: [0.15, 1, 0], curl: 0.2, spread: 0.3 },
}), (c, C) => {
  const E = c.j.elbowL, H = c.j.handL;
  skirt(c, C, { hem: 0.03, folds: 18, amp: 0.05, seed: 8, top: 0.4, wide: 0.82 }); chiton(c, C, { sleeves: true, seed: 6, soft: true }); hipCloth(c, C, 1, { y: 1.05, hem: 0.14, low: 0.12, seed: 4, tail: 0, slim: true, folds: 12 }); sweep(c, 1, 0.98, 0.2, 6, C, 0.045);
  s.limb(E, lerp(E, H, 0.4), 0.08, 0.075, { k: 0.02, folds: { n: 6, amp: 0.012, twist: 2 } }); tail(c, C, add(E, [0.0, 0, 0.03]), 0.4, 1, 4);
});

// ------------------------------------------------------------------ giants crouching on the attic
const HAIR = { hair: 'wavy', locks: { vol: 1.5 }, muscle: 1.55, girth: 1.12, headScale: 1.16, traits: { nose: 1.1, brow: 1.2, chin: 1.1 } } as const;
const crouch = (s: Sculpt, q: { tone: string; k: number; y: number; tris?: number }, o: Pose, f: (c: Fig, C: number) => void) => {
  s.tone = q.tone; s.nearTris = q.tris ?? 14000; s.farTris = 460;
  const C = 0.021 * q.k ** 0.7;
  s.at({ pos: [0, q.y, 0], scale: q.k }, () => figure(s, C, { dress: 'nude', toes: 12, ...HAIR, ...o } as Pose, (c) => { nude(c, { sex: false }); f(c, C); }));
};
/** cloth strap round the knee and the blunt round end before it */
const kneeBand = ({ s, j }: Fig, e: 1 | -1) => {
  const K = e > 0 ? j.kneeL : j.kneeR, d = norm(sub(K, add(j.pelvis, [e * 0.09, 0, 0])));
  s.drum(add(K, mul(d, -0.06)), add(K, mul(d, 0.085)), 0.08, { k: 0.01 });
  crisp(s, 0.012, () => { s.ring(add(K, mul(d, -0.03)), 0.082, 0.015, d, { k: 0.005 }); s.ring(add(K, mul(d, 0.045)), 0.082, 0.011, d, { k: 0.004 }); });
};
const seat = (s: Sculpt, w: number, y: number, z0: number, z1: number) => s.slab([0, y / 2, (z0 + z1) / 2], [w, y, z1 - z0], 0.03, { k: 0.02 });
/** sits hunched, knees apart, the left arm drawn across under the chin, both fists round an upright post */
const giantA = (s: Sculpt) => crouch(s, { tone: OCHRE, k: 1.4, y: 0 }, {
  pelvis: [0.03, 0.42, -0.26], lean: 16, side: 3, twist: -10, neck: -0.03, head: { yaw: 4, pitch: 2, tilt: 5 }, footL: [0.24, 0.09, 0.12], footR: [-0.2, 0.09, 0.2], kneeL: [0.4, 0.5, 1], kneeR: [-0.15, 0.6, 1],
  handL: [-0.25, 1.04, 0.24], elbowL: [0.6, 0.2, 1], holdL: [0, 1, 0], handR: [-0.25, 0.83, 0.24], elbowR: [-0.7, -1, 0], holdR: [0, 1, 0], gripRadius: 0.045,
} as Pose, (c, C) => {
  seat(s, 0.5, 0.36, -0.46, -0.08); kneeBand(c, 1); kneeBand(c, -1);
  s.slab([-0.25, 0.81, 0.24], [0.085, 0.58, 0.085], 0.012, { k: 0.004 });
  s.slab([0, 0.03, -0.03], [0.78, 0.06, 0.96], 0.01, { k: 0.005 }); void C;
});
/** the same squat, a small barrel hugged against the left shoulder */
const giantB = (s: Sculpt) => crouch(s, { tone: OCHRE, k: 1.4, y: 0 }, {
  pelvis: [-0.03, 0.42, -0.26], lean: 14, side: -3, twist: 8, neck: -0.03, head: { yaw: 6, pitch: 2, tilt: -5 }, footL: [0.22, 0.09, 0.14], footR: [-0.19, 0.22, 0.18], kneeL: [0.35, 0.5, 1], kneeR: [-0.15, 0.8, 1],
  handR: [0.19, 0.93, 0.27], elbowR: [-0.6, 0.1, 1], palmR: { palm: [0.6, 0.5, -0.4], dir: [0.9, 0.3, 0.2], curl: 0.7 }, handL: [0.33, 1.1, 0.19], elbowL: [1, -0.8, 0.1], palmL: { palm: [-0.2, -1, 0], dir: [-0.8, -0.1, 0.5], curl: 0.6 },
} as Pose, (c, C) => {
  seat(s, 0.5, 0.36, -0.46, -0.08); s.slab([-0.19, 0.12, 0.2], [0.24, 0.24, 0.3], 0.02, { k: 0.01 }); kneeBand(c, 1); kneeBand(c, -1);
  const a: V3 = [0.33, 0.84, 0.3], b: V3 = [0.28, 1.05, 0.14], dd = norm(sub(b, a));
  s.drum(a, b, 0.108, { k: 0.004 }); s.drum(add(a, mul(dd, 0.05)), add(b, mul(dd, -0.05)), 0.121, { k: 0.03 });
  crisp(s, 0.012, () => { const d = norm(sub(b, a)); for (const t of [0.12, 0.85]) s.ring(lerp(a, b, t), 0.114, 0.012, d, { k: 0.003 }); for (let i = 0; i < 7; i++) { const u = (i / 7) * 6.283; const x: V3 = [Math.cos(u) * 0.122, 0, Math.sin(u) * 0.122]; s.tube([add(lerp(a, b, 0.2), x), add(lerp(a, b, 0.8), x)], 0.004, { cut: true, k: 0.004 }); } });
  s.slab([0, 0.03, -0.03], [0.78, 0.06, 0.96], 0.01, { k: 0.005 }); void C;
});
const rocky = (s: Sculpt, h: number) => { boulders(s, [0, 0, -0.03], 0.62, h, 0.66, 5, 9); s.slab([0, h * 0.42, -0.04], [0.56, h * 0.8, 0.6], 0.05, { k: 0.04 }); };
/** gilded man squatting on a rock, the brow sunk on his folded forearms */
const goldA = (s: Sculpt) => { crouch(s, { tone: GOLD, k: 1.16, y: 0.25, tris: 12000 }, {
  pelvis: [0, 0.22, -0.16], lean: 30, head: { yaw: 0, pitch: 36 }, footL: [0.13, 0.07, 0.14], footR: [-0.13, 0.07, 0.14], kneeL: [0.35, 0.8, 1], kneeR: [-0.35, 0.8, 1],
  handL: [-0.13, 0.66, 0.36], elbowL: [1, -0.1, 0.4], palmL: { palm: [0, -1, 0], dir: [-1, 0, 0.1], curl: 0.5 }, handR: [0.13, 0.61, 0.4], elbowR: [-1, -0.1, 0.4], palmR: { palm: [0, -1, 0], dir: [1, 0, 0.1], curl: 0.5 },
} as Pose, (c, C) => { cloth(s, C, 1, [[[-0.2, 0.2, -0.2], [-0.1, 0.33, -0.24], [0.1, 0.33, -0.24], [0.2, 0.2, -0.2]], [[-0.26, 0.05, -0.2], [-0.1, 0.06, -0.31], [0.1, 0.06, -0.31], [0.26, 0.05, -0.2]]], { folds: 6, amp: 0.04, top: 0.5, seed: 4, hem: 0.03 }); void c; }); s.piece(() => rocky(s, 0.36), 0.034); };
/** gilded man bent far forward over his knees, one hand propping the head */
const goldB = (s: Sculpt) => { crouch(s, { tone: GOLD, k: 1.16, y: 0.25, tris: 12000 }, {
  pelvis: [0, 0.44, -0.2], lean: 62, twist: 4, neck: -0.02, head: { yaw: 4, pitch: 20 }, footL: [0.12, 0.07, 0.2], footR: [-0.13, 0.07, -0.02], kneeL: [0.2, 0.7, 1], kneeR: [-0.3, 0.4, 1],
  handR: [-0.13, 0.22, 0.42], elbowR: [-1, 0, 0.2], palmR: { palm: [0.6, 0, -0.6], dir: [0.1, -1, 0], curl: 0.5 }, handL: [0.03, 0.34, 0.46], elbowL: [1, 0, 0.3], palmL: { palm: [-0.4, -0.2, -0.8], dir: [-0.7, -0.6, 0], curl: 0.5 },
} as Pose, (c, C) => { cloth(s, C, 1, [[[-0.2, 0.26, -0.24], [-0.1, 0.42, -0.28], [0.1, 0.42, -0.28], [0.2, 0.26, -0.24]], [[-0.25, 0.05, -0.26], [-0.1, 0.06, -0.37], [0.1, 0.06, -0.37], [0.25, 0.05, -0.26]]], { folds: 6, amp: 0.04, top: 0.5, seed: 7, hem: 0.03 }); void c; }); s.piece(() => rocky(s, 0.36), 0.034); };

// ------------------------------------------------------------------ seated figures on the porches of the side fronts
const seated = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void) => {
  s.tone = RED; s.nearTris = 13000; s.farTris = 460;
  s.piece(() => { s.slab([0, 0.31, -0.06], [0.6, 0.62, 0.62], 0.03, { k: 0.01 }); s.slab([0, 0.05, 0.06], [0.74, 0.1, 0.86], 0.015, { k: 0.006 }); }, 0.036);
  s.at({ pos: [0, 0.07, 0], scale: 1.28 }, () => figure(s, 0.026, { dress: 'nude', headScale: 1.08, pelvis: [0, 0.52, -0.1], footL: [0.13, 0.08, 0.33], footR: [-0.14, 0.08, 0.22], kneeL: [0.2, 0.2, 1], kneeR: [-0.25, 0.2, 1], ...o } as Pose, (c) => f(c, 0.026)));
};
const muser = (s: Sculpt) => seated(s, woman({ hair: 'bun', lean: 7, head: { yaw: 10, pitch: 10 }, handR: [0.02, 1.02, 0.22], elbowR: [-0.8, -1, 0.3], palmR: { palm: [0.2, 0.6, -0.6], dir: [0.4, 0.8, 0], curl: 0.6 }, handL: [0.1, 0.72, 0.3], elbowL: [1, -0.3, 0], palmL: { palm: [0, -1, 0], dir: [-0.5, -0.1, 0.8], curl: 0.4 } }), (c, C) => { thighs(c, C, { seed: 4, folds: 12, amp: 0.045 }); chiton(c, C, { sleeves: true, seed: 5, soft: true }); });
const watcher = (s: Sculpt) => seated(s, lad({ lean: 2, twist: -8, head: { yaw: -16, pitch: 4 }, handL: [0.3, 1.2, 0.18], elbowL: [1, -0.6, 0], palmL: { palm: [-0.6, 0, 0.5], dir: [-0.1, 1, 0.1], curl: 0.5 }, handR: [-0.2, 0.66, 0.26], elbowR: [-1, 0, -0.3], palmR: { palm: [0, -1, 0], dir: [0.1, -0.2, 1], curl: 0.45 } }), (c, C) => { nude(c, { sex: false }); thighs(c, C, { seed: 7, folds: 11, amp: 0.045, hem: [0.3, 0.26, 0.24, 0.2, 0.2] }); });

const Y = 25.95, F = 131.6;
type Row = [id: string, name: string, about: string, photo: string, place: string, at: Spot[], build: (s: Sculpt) => void];
const bearer = 'One of six women who carry the beams of the portico roof; three types, each twice.', col = 'One of three statues over the columns of the portico; whom they stand for is not established.';
const rows: Row[] = [
  ['traegerin-1', 'Caryatid with mantle', bearer, 'traegerin', 'attic of the portico', [[-907.84, -63.08, Y, F], [-916.85, -73.24, Y, F]], bearerA],
  ['traegerin-2', 'Caryatid with hand on the hip', bearer, 'traegerin', 'attic of the portico', [[-908.86, -64.23, Y, F], [-917.87, -74.39, Y, F]], bearerB],
  ['traegerin-3', 'Caryatid looking aside', bearer, 'traegerin', 'attic of the portico', [[-911.52, -67.23, Y, F], [-914.19, -70.24, Y, F]], bearerC],
  ['portikus-1', 'Man with a cloak', col, 'portikus', 'portico', [[-909.98, -65.92, 13.6, F]], herald],
  ['portikus-2', 'Robed figure with folded hands', col, 'portikus', 'portico', [[-912.64, -68.92, 13.6, F]], prayer],
  ['portikus-3', 'Robed figure with raised hand', col, 'portikus', 'portico', [[-915.31, -71.93, 13.6, F]], speaker],
  ['gold-1', 'Gilded crouching man', 'Man crouching on a rock, one of four gilded figures on the corners of the front attic.', 'gold', 'front attic', [[-905.28, -59.94, Y, F], [-920.68, -77.3, Y, F]], goldA],
  ['gold-2', 'Gilded man bent forward', 'Man bent over his knees on a rock, one of four gilded figures on the corners of the front attic.', 'gold', 'front attic', [[-905.42, -55.74, Y, 41.6], [-924.87, -77.68, Y, 221.6]], goldB],
  ['riese-1', 'Giant with a post', 'Crouching giant on the attic of the rear front; two types alternate.', 'riese', 'rear attic', [[-972.72, -4.03, 25.7, 311.6], [-981.81, -14.28, 25.7, 311.6]], giantA],
  ['riese-2', 'Giant with a barrel', 'Crouching giant on the attic of the rear front; two types alternate.', 'riese', 'rear attic', [[-975.17, -6.8, 25.7, 311.6], [-984.26, -17.05, 25.7, 311.6]], giantB],
  ['seite-1', 'Seated woman', 'Terracotta figure on the middle of a side front.', 'seite', 'side fronts', [[-912.78, 4.3, 17.6, 41.6], [-985.36, -77.56, 17.6, 221.6]], muser],
  ['seite-2', 'Seated man', 'Terracotta figure on the middle of a side front.', 'seite', 'side fronts', [[-909.74, 1.61, 17.6, 41.6], [-982.32, -80.25, 17.6, 221.6]], watcher],
];
export default rows.map(([id, name, about, , place, at, build]): Work => ({ id: `jus-palast-${id}`, name, about, place: `Justizpalast, ${place}`, artist: '', year: 'about 1881', photo: `jus-palast-${id}`, wall: 'context-1025', fixed: true, ...spots(at), build }));
