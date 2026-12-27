import { add, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { putto, type HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, TAU, curl, figure, flip, lady, turned, type Fig, type Side } from './ring-lib.ts';

/** Figures of the Akademie der bildenden Künste at the Schillerplatz. */
const TERRA = '#a86a42';

const plinth = (s: Sculpt, w = 0.62) => s.slab([0, 0.005, 0], [w, 0.03, w * 0.9], 0.01);
/** cloth over a shoulder and across the hips of a nude figure */
function wrap(s: Sculpt, sg: Side, y: number, long: number, seed: number) {
  s.detail(() => {
    drape(s, flip(sg, [
      [[-0.19, y, 0.08], [0, y - 0.06, 0.16], [0.19, y + 0.02, 0.1], [0.22, y + 0.04, -0.06]],
      [[-0.22, y - 0.18, 0.12], [0, y - 0.24, 0.2], [0.23, y - 0.22, 0.14], [0.28, y - 0.2, -0.06]],
      [[-0.2, y - 0.3, 0.13], [0.02, y - 0.42, 0.2], [0.27, y - long, 0.14], [0.33, y - long - 0.1, -0.06]],
    ]), { folds: 7, amp: 0.045, top: 0.5, seed, hem: 0.03 });
  }, 0.036, 0.8);
}
const stump = (s: Sculpt, x: number, h: number) => s.tube([[x * 0.95, 0.04, -0.1], [x * 1.05, h * 0.5, -0.08], [x, h, -0.04]], [0.12, 0.085, 0.1], { k: 0.02, bump: { size: 0.09, amp: 0.014, long: 2.2 } });

// ---- six marble figures over the portico, 2.35 m
const white = (s: Sculpt) => { s.tone = 'marble'; s.nearTris = 20000; s.farTris = 900; };
const SIX = 1.24;
const gods: Array<(s: Sculpt) => void> = [
  // helmeted warrior in a short cloak, his right hand on a staff
  (s) => figure(s, 0.042, {
    dress: 'nude', muscle: 1.2, girth: 1.08, hat: 'helmet', headScale: 1.1, head: { yaw: 18 }, side: 5, footL: [0.1, 0.07, 0], footR: [-0.18, 0.07, 0.14],
    handR: [-0.32, 0.9, 0.16], elbowR: [-1, 0, -0.4], holdR: [0, 1, 0.05], handL: [0.24, 1.12, 0.22], elbowL: [1, -0.4, -0.1], cloak: { hem: 0.5, wide: 0.34, clasp: 'right' },
  }, ({ j }) => { wrap(s, 1, 1.02, 0.5, 3); s.tube([add(j.gripR, [0, -0.75, 0.02]), add(j.gripR, [0, 0.2, 0])], 0.02, { k: 0.004 }); stump(s, 0.3, 0.6); }),
  // woman pointing to her left
  (s) => lady(s, 0.042, -1, { head: { yaw: 30 }, handL: [0.44, 1.34, 0.2], elbowL: [0.5, -1, 0], palmL: { palm: [0, 1, 0], dir: [0.8, 0.4, 0.2], curl: 0.3 }, handR: [-0.12, 1.02, 0.24], elbowR: [-1, -0.2, -0.2] }, { seed: 3 }),
  // crowned woman gathering her mantle
  (s) => lady(s, 0.042, 1, { hat: 'crown', head: { yaw: 12 }, handL: [0.16, 1.18, 0.24], elbowL: [1, -0.4, 0], handR: [-0.3, 0.86, 0.12], elbowR: [-1, 0, -0.4] }, { seed: 8 }, () => {
    s.detail(() => drape(s, [[[-0.18, 1.45, -0.04], [-0.02, 1.5, -0.1], [0.18, 1.45, -0.04]], [[-0.3, 0.95, -0.12], [0, 0.95, -0.2], [0.32, 1.0, -0.1]], [[-0.32, 0.12, -0.16], [0, 0.1, -0.26], [0.34, 0.12, -0.16]]], { folds: 7, amp: 0.045, seed: 3, hem: 0.03 }), 0.036, 0.8);
  }),
  // muse with raised right hand and a tambourine in the lowered left
  (s) => lady(s, 0.042, 1, { head: { yaw: -20, pitch: -4 }, handR: [-0.36, 1.46, 0.18], elbowR: [-0.7, -0.8, 0], palmR: { palm: [0.5, 0, 1], dir: [-0.3, 1, 0], curl: 0.4 }, handL: [0.34, 0.92, 0.12], elbowL: [1, 0.1, -0.4] }, { seed: 4 }, ({ j }) => {
    s.drum(add(j.gripL, [0.1, 0.02, 0.02]), add(j.gripL, [0.11, 0.05, 0.08]), 0.15, { k: 0.004 });
  }),
  // muse resting a lyre on her shoulder
  (s) => lady(s, 0.042, -1, { head: { yaw: 26, tilt: 12, pitch: 8 }, handL: [0.36, 1.3, 0.2], elbowL: [0.8, -0.7, 0], handR: [0.12, 1.2, 0.3], elbowR: [-0.8, -0.6, 0.2] }, { seed: 6 }, () => {
    for (const e of SIDES) s.tube([[0.24, 1.06, 0.26], [0.24 + e * 0.11, 1.16, 0.25], [0.26 + e * 0.07, 1.4, 0.22], [0.28 + e * 0.12, 1.62, 0.19]], [0.04, 0.036, 0.026, 0.032], { k: 0.01 });
    s.tube([[0.14, 1.57, 0.2], [0.42, 1.58, 0.2]], 0.022, { k: 0.005 });
    for (const e of [-1, 0, 1]) s.tube([[0.24 + e * 0.03, 1.08, 0.27], [0.28 + e * 0.035, 1.57, 0.21]], 0.013, { k: 0.002 });
  }),
  // bearded man leaning on a post
  (s) => figure(s, 0.042, {
    dress: 'nude', muscle: 1.4, girth: 1.12, beard: 'curly', hair: 'curly', hat: 'laurel', headScale: 1.1, head: { yaw: -10 }, side: -8, footL: [0.12, 0.07, 0.12], footR: [-0.12, 0.07, 0],
    handR: [-0.4, 0.98, 0.1], elbowR: [-1, 0, -0.5], handL: [0.24, 0.98, 0.14], elbowL: [1, 0, -0.4],
  }, () => {
    wrap(s, 1, 1.0, 0.45, 5);
    s.slab([-0.42, 0.44, -0.02], [0.3, 0.72, 0.28], 0.02, { k: 0.01 });
    s.ell([-0.42, 0.88, 0], [0.17, 0.14, 0.16], { k: 0.03 });
    s.tube(curl([-0.42, 0.88, 0.16], 0.1, 0, 1.2, 10), 0.03, { k: 0.01 });
  }),
];

// ---- bronze centaurs on the stair cheeks
/** body rearing on the hind legs, breast at the origin's side of +z; a man rises from the withers */
function kentaur(s: Sculpt, sg: Side, o: HumanOpt, extra: (c: Fig) => void) {
  s.tone = '#5f8272';
  s.nearTris = 36000;
  s.farTris = 2600;
  s.piece(() => {
    s.ell([0, 0.12, 0.05], [0.78, 0.16, 1.12], { k: 0.05 });
    for (const [x, z, r] of [[0.45, 0.6, 0.22], [-0.42, -0.5, 0.28], [0.3, -0.75, 0.2], [-0.4, 0.55, 0.2]] as V3[]) s.ell([x, 0.16, z], [r, 0.13, r], { k: 0.05 });
    // broken trunk under the belly
    s.tube([[sg * 0.02, 0.1, 0.2], [0, 0.5, 0.08], [0, 0.95, 0.02]], [0.17, 0.12, 0.13], { k: 0.04, bump: { size: 0.1, amp: 0.014, long: 2.4 } });
    s.tube([[-sg * 0.1, 0.2, 0.4], [-sg * 0.4, 0.42, 0.72]], [0.09, 0.055], { k: 0.03 });
  }, 0.05);
  s.piece(() => {
    const [hip, belly, chest]: V3[] = [[0, 1.0, -0.62], [0, 1.08, -0.15], [0, 1.26, 0.28]];
    s.tube([add(hip, [0, 0.02, -0.08]), hip, belly, chest], [0.27, 0.35, 0.31, 0.32], { k: 0.08 });
    s.tube([[0, 1.26, 0.2], [0, 1.5, 0.3]], [0.3, 0.2], { k: 0.1 });
    for (const e of SIDES) {
      const back = e === sg ? -0.12 : 0.16;
      s.ell([e * 0.19, 0.98, -0.64], [0.19, 0.36, 0.3], { k: 0.06 });
      s.tube([[e * 0.2, 0.86, -0.58], [e * 0.23, 0.62, -0.42 + back * 0.4], [e * 0.22, 0.5, -0.78 + back], [e * 0.22, 0.24, -0.72 + back], [e * 0.22, 0.14, -0.64 + back]], [0.17, 0.12, 0.075, 0.055, 0.07], { k: 0.03 });
      s.tube([[e * 0.22, 0.17, -0.66 + back], [e * 0.22, 0.1, -0.6 + back]], [0.07, 0.095], { k: 0.01 });
      // forelegs lifted
      const up = e === sg ? 0.16 : 0;
      s.ell([e * 0.19, 1.18, 0.32], [0.15, 0.28, 0.2], { k: 0.06 });
      s.tube([[e * 0.2, 1.08, 0.42], [e * 0.22, 0.96 + up, 0.78], [e * 0.22, 0.66 + up, 0.76], [e * 0.22, 0.56 + up, 0.62]], [0.12, 0.085, 0.056, 0.06], { k: 0.03 });
      s.tube([[e * 0.22, 0.58 + up, 0.64], [e * 0.22, 0.48 + up, 0.58]], [0.065, 0.088], { k: 0.01 });
    }
    s.tube([[0, 1.22, -0.92], [0, 1.2, -1.14], [sg * 0.08, 0.86, -1.24], [sg * 0.14, 0.5, -1.12]], [0.06, 0.1, 0.13, 0.05], { k: 0.03, folds: { n: 7, amp: 0.02, twist: 2 } });
    s.at({ pos: [0, 0.22, 0.32], scale: 1.12 }, () => figure(s, 0.045, {
      dress: 'nude', muscle: 1.5, girth: 1.18, headScale: 1.08, footL: [0.08, 0.72, -0.12], footR: [-0.08, 0.72, -0.12], kneeL: [0, -0.2, -1], kneeR: [0, -0.2, -1], ...o,
    }, extra));
  }, 0.045);
}
/** young centaur, right arm thrown up, a boy clinging to his back */
function kentaurJung(s: Sculpt) {
  kentaur(s, 1, {
    hair: 'curly', locks: { fullness: 1.2 }, head: { yaw: 44, pitch: 12 }, side: 8, twist: 10, handR: [-0.3, 2.02, 0.06], elbowR: [-1, 0.2, -0.1], palmR: { palm: [0, 0, 1], dir: [0.2, 1, 0], curl: 0.5 }, handL: [0.42, 1.06, -0.18], elbowL: [1, -0.2, -0.3],
  }, () => {});
  s.at({ pos: [0.2, 1.02, -0.38], ry: 28, scale: 0.95 }, () => putto(s, { wings: false, hair: 'curly', pelvis: [0, 0.42, 0], footL: [0.3, 0.12, 0.1], footR: [-0.28, 0.12, 0.1], handL: [0.12, 0.72, 0.32], handR: [-0.2, 0.7, 0.3], head: { yaw: 20 } }));
}
/** old centaur with a cup in the raised left hand, a pelt over the arm, a child on his back */
function kentaurAlt(s: Sculpt) {
  kentaur(s, -1, {
    hair: 'curly', beard: 'long', age: 0.8, locks: { fullness: 1.2 }, head: { yaw: 14, pitch: 6 }, side: 4, twist: 12, handL: [0.52, 1.48, 0.24], elbowL: [0.7, -0.9, 0], holdL: [0.1, 1, 0], handR: [-0.42, 0.98, 0], elbowR: [-1, 0, -0.4],
  }, ({ j }) => {
    turned2(s, add(j.gripL, [0, 0.02, 0]));
    // pelt with its mane over the forearm
    const e = j.elbowL;
    s.detail(() => {
      s.tube([add(e, [-0.02, 0.05, -0.06]), add(e, [0.06, -0.04, 0.06]), add(e, [0.1, -0.3, 0.12]), add(e, [0.08, -0.62, 0.1])], [0.09, 0.11, 0.12, 0.05], { k: 0.03, bump: { size: 0.08, amp: 0.02, long: 2.4 } });
      s.tube([add(e, [0.1, -0.02, 0.1]), add(e, [0.2, -0.18, 0.16]), add(e, [0.2, -0.42, 0.14])], [0.06, 0.075, 0.03], { k: 0.02, bump: { size: 0.07, amp: 0.016, long: 2.4 } });
    }, 0.036, 0.8);
  });
  s.at({ pos: [-0.2, 1.02, -0.38], ry: -30, scale: 0.95 }, () => putto(s, { wings: false, hair: 'curly', pelvis: [0, 0.42, 0], footL: [0.3, 0.12, 0.1], footR: [-0.28, 0.12, 0.1], handL: [0.14, 0.72, 0.32], handR: [-0.34, 0.5, 0.2], head: { yaw: -20 } }));
}
const turned2 = (s: Sculpt, p: V3) => s.at({ pos: p }, () => turned(s, [[0.04, -0.12], [0.025, -0.06], [0.025, 0.02], [0.08, 0.1], [0.085, 0.18]]));

// ---- brazier between two griffins on the corners of the attic; griffins along +x and +z
function greif(s: Sculpt) {
  // lies toward +z, looks to -z over the brazier
  const m = TERRA;
  s.piece(() => {
    s.slab([0, 0.05, 0.35], [0.5, 0.1, 1.5], 0.03, { m, k: 0.02 });
    s.tube([[0, 0.34, 0.75], [0, 0.42, 0.4], [0, 0.56, 0.02]], [0.2, 0.2, 0.22], { m, k: 0.06 });
    for (const e of SIDES) {
      s.ell([e * 0.15, 0.3, 0.74], [0.12, 0.23, 0.27], { m, k: 0.05 });
      s.tube([[e * 0.18, 0.16, 0.9], [e * 0.2, 0.13, 0.62], [e * 0.2, 0.13, 0.46]], [0.075, 0.06, 0.07], { m, k: 0.02 });
      // one paw on the ground, one lifted
      if (e > 0) s.tube([[0.14, 0.46, -0.02], [0.17, 0.26, -0.16], [0.17, 0.14, -0.22], [0.17, 0.14, -0.34]], [0.1, 0.07, 0.06, 0.07], { m, k: 0.03 });
      else {
        s.tube([[-0.14, 0.5, -0.04], [-0.17, 0.36, -0.24], [-0.17, 0.5, -0.36], [-0.17, 0.56, -0.44]], [0.1, 0.07, 0.055, 0.07], { m, k: 0.03 });
        for (const q of [-1, 0, 1]) s.tube([[-0.17 + q * 0.035, 0.6, -0.45], [-0.17 + q * 0.045, 0.56, -0.53], [-0.17 + q * 0.045, 0.49, -0.53]], [0.03, 0.026, 0.01], { m, k: 0.006 });
      }
    }
    // neck, crest, eagle's head with open beak and ears
    s.tube([[0, 0.58, -0.02], [0, 0.82, -0.08], [0, 0.98, -0.16]], [0.21, 0.14, 0.115], { m, k: 0.04, bump: { size: 0.07, amp: 0.012, long: 1.7 } });
    for (let i = 0; i < 6; i++) s.tube([[0, 0.7 + i * 0.07, 0.08 - i * 0.02], [0, 0.72 + i * 0.075, 0.2 - i * 0.025]], [0.045, 0.012], { m, k: 0.01 });
    s.tube([[0, 1.03, -0.2], [0, 1.0, -0.38], [0, 0.93, -0.45]], [0.1, 0.06, 0.014], { m, k: 0.02 });
    s.tube([[0, 0.95, -0.24], [0, 0.88, -0.36]], [0.05, 0.02], { m, k: 0.01 });
    for (const e of SIDES) {
      s.tube([[e * 0.06, 1.1, -0.14], [e * 0.09, 1.26, -0.1]], [0.04, 0.01], { m, k: 0.01 });
      s.ball([e * 0.075, 1.05, -0.26], 0.022, { m, k: 0.003 });
      s.tube([[e * 0.05, 1.1, -0.28], [e * 0.09, 1.09, -0.2]], 0.018, { m, k: 0.006 });
      // wing rolling forward at its tip
      for (let i = 0; i < 8; i++) {
        const t = i / 7, r = 0.36 - t * 0.2;
        const c: V3 = [e * (0.17 + 0.012 * i), 1.0, 0.52];
        const arc = Array.from({ length: 9 }, (_, k): V3 => { const a = -1.95 + (k / 8) * (4.0 + t * 0.3); return [c[0], c[1] + Math.sin(a) * r * 1.02, c[2] + Math.cos(a) * r]; });
        s.tube([[e * 0.15, 0.6 + t * 0.12, 0.08], [e * 0.18, 0.55 + t * 0.14, 0.24], ...arc], [0.04, ...Array(9).fill(0.042), 0.02], { m, k: 0.008, squash: [[1, 0, 0], 0.7] });
      }
      s.tube([[e * 0.16, 0.62, 0.0], [e * 0.2, 0.68, 0.18], [e * 0.2, 0.62, 0.38]], [0.09, 0.09, 0.04], { m, k: 0.02, bump: { size: 0.06, amp: 0.012, long: 1.5 } });
    }
    s.tube([[0, 0.3, 0.96], [0.04, 0.18, 1.12], [0.05, 0.34, 1.2], [0.03, 0.4, 1.1]], [0.045, 0.035, 0.035, 0.05], { m, k: 0.015 });
  }, 0.036);
}
function dreifuss(s: Sculpt) {
  const m = '#c29c55';
  s.nearTris = 22000;
  s.farTris = 1100;
  s.tone = m;
  turnedAt(s, [[0.2, 0.06], [0.16, 0.14], [0.09, 0.22], [0.1, 0.34], [0.17, 0.42], [0.17, 0.48], [0.08, 0.56], [0.08, 0.72], [0.16, 0.86], [0.24, 1.0], [0.44, 1.14], [0.46, 1.24], [0.5, 1.27], [0.5, 1.33], [0.44, 1.36], [0.3, 1.4], [0.1, 1.44]]);
  s.piece(() => {
    s.slab([0, 0.03, 0], [0.86, 0.06, 0.86], 0.02, { k: 0.01 });
    for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; s.tube([[Math.sin(a) * 0.47, 1.14, Math.cos(a) * 0.47], [Math.sin(a) * 0.485, 1.22, Math.cos(a) * 0.485]], 0.02, { k: 0.003 }); }
    for (let i = 0; i < 3; i++) s.at({ ry: 45 + i * 120 }, () => {
      // leg: lion's foot, back swing, breast and head under the rim
      s.tube([[0, 0.1, 0.44], [0, 0.12, 0.34], [0, 0.34, 0.26], [0, 0.6, 0.3], [0, 0.82, 0.42], [0, 0.98, 0.4]], [0.075, 0.07, 0.06, 0.075, 0.11, 0.1], { k: 0.02 });
      for (const q of SIDES) s.ell([q * 0.035, 0.09, 0.49], [0.03, 0.035, 0.05], { k: 0.006 });
      s.ell([0, 1.04, 0.45], [0.11, 0.12, 0.11], { k: 0.02 });
      s.ell([0, 1.0, 0.55], [0.055, 0.045, 0.05], { k: 0.012 });
      for (let k = 0; k < 9; k++) { const a = -0.6 + (k / 8) * (Math.PI + 1.2); s.ell([Math.cos(a) * 0.12, 1.04 + Math.sin(a) * 0.12, 0.43], [0.045, 0.045, 0.05], { k: 0.01 }); }
      for (const q of SIDES) s.tube([[q * 0.1, 0.5, 0.26], [q * 0.13, 0.66, 0.2], [q * 0.1, 0.8, 0.28]], [0.03, 0.04, 0.02], { k: 0.01 });
    });
  }, 0.034);
  s.at({ pos: [0, 0, 0.72] }, () => greif(s));
  s.at({ pos: [0.72, 0, 0], ry: 90 }, () => greif(s));
}
const turnedAt = (s: Sculpt, line: Array<[number, number]>) => s.piece(() => turned(s, line), 0.036);

// ---- terracotta figures in the gabled niches
const terra = (s: Sculpt, near = 9000) => { s.tone = TERRA; s.nearTris = near; s.farTris = 500; plinth(s); };
const grosse: Array<(s: Sculpt) => void> = [
  (s) => { terra(s); lady(s, 0.05, 1, { head: { yaw: 10 }, handR: [-0.1, 1.24, 0.22], elbowR: [-1, -0.5, 0], handL: [0.22, 1.0, 0.2], elbowL: [1, -0.2, -0.2] }, { seed: 2 }, () => drape(s, [[[-0.12, 1.66, 0], [0, 1.78, -0.06], [0.12, 1.66, 0]], [[-0.24, 1.4, -0.06], [0, 1.4, -0.16], [0.24, 1.4, -0.06]], [[-0.32, 0.7, -0.1], [0, 0.7, -0.2], [0.32, 0.7, -0.1]]], { folds: 5, amp: 0.03, seed: 4 })); },
  (s) => { terra(s); lady(s, 0.05, 1, { head: { yaw: -16 }, handR: [-0.34, 1.52, 0.16], elbowR: [-0.8, -0.7, 0], handL: [0.26, 0.94, 0.14], elbowL: [1, 0, -0.4] }, { seed: 6 }); },
  // after the Apollo Belvedere
  (s) => { terra(s); figure(s, 0.05, { dress: 'nude', muscle: 0.9, hair: 'bun', headScale: 1.08, head: { yaw: 48 }, side: -5, footR: [-0.08, 0.07, 0.06], footL: [0.18, 0.07, -0.12], handL: [0.5, 1.36, 0.14], elbowL: [0.4, -1, -0.2], handR: [-0.3, 0.88, 0.1], elbowR: [-1, 0, -0.4] }, ({ j }) => {
    drape(s, [[add(j.shoulderR, [0, 0.06, 0.02]), [0, 1.46, 0.02], add(j.shoulderL, [0, 0.06, 0])], [[-0.2, 1.2, -0.14], [0.05, 1.2, -0.18], add(j.elbowL, [0, 0.02, 0.02])], [[-0.2, 0.7, -0.16], [0.1, 0.62, -0.2], add(j.elbowL, [0.02, -0.55, 0])]], { folds: 6, amp: 0.045, seed: 5, hem: 0.03 });
    stump(s, -0.3, 0.66);
  }); },
  // huntress in a short tunic
  (s) => { terra(s); figure(s, 0.05, { female: true, dress: 'tunic', hem: 0.62, hair: 'bun', headScale: 1.1, head: { yaw: 24 }, footR: [-0.12, 0.07, 0.1], footL: [0.12, 0.07, -0.06], handR: [-0.2, 1.42, -0.02], elbowR: [-1, 0, 0.1], handL: [0.3, 0.92, 0.18], elbowL: [1, 0, -0.4], sash: true }, () => stump(s, 0.3, 0.56)); },
];
const kleine: Array<(s: Sculpt) => void> = [
  (s) => { terra(s, 7000); figure(s, 0.056, { dress: 'nude', muscle: 0.7, hair: 'curly', headScale: 1.1, side: 6, head: { yaw: -18 }, footL: [0.1, 0.07, 0], footR: [-0.16, 0.07, 0.12], handR: [-0.24, 0.98, 0.16], elbowR: [-1, 0, -0.4], handL: [0.24, 1.08, 0.2], elbowL: [1, -0.3, 0] }, () => { stump(s, 0.28, 0.6); wrap(s, 1, 1.0, 0.4, 3); }); },
  (s) => { terra(s, 7000); lady(s, 0.056, -1, { head: { yaw: 18, pitch: 8 }, handR: [-0.02, 1.2, 0.2], elbowR: [-1, -0.4, 0], handL: [0.2, 0.96, 0.18], elbowL: [1, 0, -0.2] }, { bare: true, seed: 5 }); },
  (s) => { terra(s, 7000); figure(s, 0.056, { dress: 'nude', muscle: 1.5, girth: 1.15, beard: 'curly', hair: 'curly', headScale: 1.08, side: -8, head: { yaw: 14, pitch: 12 }, footR: [-0.1, 0.07, 0], footL: [0.18, 0.07, 0.12], handR: [-0.2, 0.94, -0.14], elbowR: [-1, 0, -0.5], handL: [0.36, 1.0, 0.1], elbowL: [1, 0, -0.3] }, () => { stump(s, 0.38, 0.9); }); },
];

// ---- places
const FRONT = 18.4;
const lower: Array<[number, number, number]> = [[-310.7, 503.69, FRONT], [-319.45, 500.77, FRONT], [-329.04, 499.81, FRONT], [-335.12, 497.79, FRONT], [-341.2, 495.76, FRONT], [-347.28, 493.74, FRONT], [-353.37, 491.72, FRONT], [-359.45, 489.69, FRONT], [-365.53, 487.67, FRONT], [-371.61, 485.64, FRONT], [-379.88, 480.9, 18.9], [-388.17, 478.06, 18.9]];
const every = (n: number, k: number, y: number, scale: number) => {
  const [first, ...also] = lower.filter((_, i) => i % n === k).map(([x, z, facing]) => ({ x, z, y, facing, scale }));
  return { ...first, also };
};
/** corners of the four blocks; the griffins lie along the two walls that meet there */
const blocks: Array<Array<[number, number]>> = [
  [[-325.94, 511.24], [-311.89, 515.9], [-308.22, 505.11], [-322.27, 500.45]],
  [[-341.45, 557.84], [-327.4, 562.49], [-323.73, 551.7], [-337.78, 547.04]],
  [[-394.34, 487.84], [-380.77, 492.34], [-377.32, 482.21], [-390.9, 477.71]],
  [[-410.28, 534.69], [-396.23, 539.35], [-392.56, 528.56], [-406.61, 523.9]],
];
const corners = blocks.flatMap((ring) => ring.map((p, i) => {
  const [a, b] = [ring[(i + 1) % 4], ring[(i + 3) % 4]];
  const dir = (q: [number, number]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  // +z of the work along the wall from which +x is a quarter turn to the left
  const [u, v] = [dir(a), dir(b)];
  const z = u[0] * v[1] - u[1] * v[0] > 0 ? v : u;
  return { x: p[0], z: p[1], y: 31.32, facing: (180 - (Math.atan2(z[0], z[1]) * 180) / Math.PI + 360) % 360 };
}));

const w = { place: 'Schillerplatz', artist: 'unknown', year: '1877', photo: 'akademie', fixed: true };
const six: Array<[number, number]> = [[-342.32, 494.03], [-345.36, 493.02], [-348.4, 492.01], [-351.44, 491], [-354.48, 489.99], [-357.52, 488.97]];
const [corner, ...rest] = corners;
export default works(
  ...gods.map((build, i) => ({ ...w, id: `akademie-portikus-${i + 1}`, name: 'Portico figure', about: 'One of the six marble figures over the portico of the Akademie der bildenden Künste.', x: six[i][0], z: six[i][1], y: 9.35, facing: FRONT, scale: SIX, build: (s: Sculpt) => { white(s); plinth(s, 0.7); build(s); } })),
  { ...w, id: 'akademie-kentaur-jung', name: 'Young centaur', artist: 'Edmund Hofmann von Aspernburg', year: '19th c.', about: 'Bronze group beside the stairs.', x: -343.12, z: 491.18, y: 2.3, facing: FRONT, build: kentaurJung },
  { ...w, id: 'akademie-kentaur-alt', name: 'Old centaur', artist: 'Edmund Hofmann von Aspernburg', year: '19th c.', about: 'Bronze group beside the stairs.', x: -355.17, z: 487.18, y: 2.3, facing: FRONT, build: kentaurAlt },
  { ...w, id: 'akademie-greifen', name: 'Brazier with griffins', about: 'Terracotta on the corners of the attics.', ...corner, also: rest, build: dreifuss },
  ...grosse.map((build, i) => ({ ...w, id: `akademie-nische-${i + 1}`, name: 'Terracotta figure', about: 'Terracotta in the niches of the Schillerplatz front, after antique statues.', ...every(4, i, 13.83, 1.08), build })),
  ...kleine.map((build, i) => ({ ...w, id: `akademie-obere-nische-${i + 1}`, name: 'Terracotta figure', about: 'Terracotta in the upper niches of the Schillerplatz front, after antique statues.', ...every(3, i, 20.73, 0.78), build })),
);
