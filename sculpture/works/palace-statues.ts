import { add, type V3 } from '../lib/math.ts';
import { crag } from '../lib/animals.ts';
import { drape } from '../lib/drape.ts';
import { putto, type HumanOpt } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { drop, figure, flip, lady, loincloth, many, place, princeHat, reclining, roll, SIDES, TAU, turned, type Side } from './palace-lib.ts';

/**
 * Figures of the Stadtpalais Liechtenstein, after "Palais Liechtenstein-Portal-Minoritenpl 4", "Wien Palais Liechtenstein Minoritenplatz Wappen"
 * and "Bankgasse 11", and of the Palais Ferstel, after "Cafe Central in Vienna exterior" and "Palais Ferstel Fasade" on Commons.
 */
const STONE = '#ece8dd';

const base = (s: Sculpt) => s.block([0, -0.05, 0.02], [0.56, 0.1, 0.5]);
/** three designs along the parapet; the photograph shows poses, not attributes */
function parapet(s: Sculpt, k: number) {
  s.tone = STONE;
  s.nearTris = 24000;
  s.farTris = 1300;
  s.at({ pos: [0, 0.12, 0], scale: 1.28 }, () => {
    base(s);
    if (k === 0) return lady(s, 0.05, 1, { hair: 'bun', head: { yaw: 24, pitch: -4 }, handR: [-0.3, 1.02, 0.12], elbowR: [-1, 0, -0.3], handL: [0.4, 1.36, 0.16], elbowL: [1, -0.6, 0] }, { fly: 0.4, seed: 3 });
    const raised = k === 1;
    figure(s, 0.05, {
      dress: 'nude', muscle: 1.1, headScale: 1.1, hair: 'curly', beard: raised ? undefined : 'curly', side: raised ? -7 : 6, footL: [0.16, 0.07, 0.12], footR: [-0.1, 0.07, -0.03], toes: 16,
      ...(raised
        ? { head: { yaw: -24, pitch: -8 }, handR: [-0.1, 1.82, 0.06], elbowR: [-1, 0.6, 0], handL: [0.3, 0.98, 0.04], elbowL: [1, 0, -0.4] } as HumanOpt
        : { head: { yaw: 26, pitch: 4 }, handR: [-0.27, 1.02, 0.08], elbowR: [-1, 0, -0.4], handL: [0.1, 1.3, 0.24], elbowL: [1, -0.5, 0.2] } as HumanOpt),
    }, (c) => {
      loincloth(c, raised ? 1 : -1, 0.05, 4 + k);
      s.tube([[0.2, 0, -0.18], [0.19, 0.5, -0.17], [0.17, 0.72, -0.14]], [0.13, 0.1, 0.07], { k: 0.03, bump: { size: 0.09, amp: 0.012 } });
      s.detail(() => drape(s, flip(raised ? 1 : -1, [
        [[-0.2, 1.5, -0.1], [0, 1.5, -0.15], [0.22, 1.46, -0.06]],
        [[-0.26, 1.0, -0.2], [0.02, 1.0, -0.24], [0.34, 1.02, -0.08]],
        [[-0.24, 0.4, -0.22], [0.04, 0.36, -0.26], [0.36, 0.44, -0.08]],
      ]), { folds: 7, amp: 0.05, top: 0.6, seed: 5 + k, thick: 0.035 }), 0.04, 0.8);
    });
  });
}

/** two boys arm in arm; the left-hand pair has one crouching */
function pair(s: Sculpt, crouch: boolean) {
  s.tone = STONE;
  s.nearTris = 36000;
  s.farTris = 2000;
  s.piece(() => crag(s, [0, 0.05, 0], [0.66, 0.12, 0.38], { seed: crouch ? 3 : 6 }), 0.05);
  const boy = (x: number, ry: number, o: HumanOpt, sg: Side) => s.at({ pos: [x, 0.1, 0], ry, scale: 1.22 }, () => figure(s, 0.04, { child: true, dress: 'nude', hair: 'curly', ...o }, () => {
    s.detail(() => drape(s, flip(sg, [
      [[-0.16, 0.66, 0.02], [-0.04, 0.58, 0.13], [0.1, 0.6, 0.12], [0.18, 0.66, -0.02]],
      [[-0.18, 0.5, 0.02], [-0.04, 0.4, 0.17], [0.12, 0.44, 0.15], [0.22, 0.5, -0.02]],
      [[-0.16, 0.36, 0], [-0.02, 0.24, 0.14], [0.14, 0.28, 0.12], [0.24, 0.3, -0.04]],
    ]), { folds: 5, amp: 0.04, top: 0.6, seed: 4 + sg, thick: 0.028 }), 0.03, 0.8);
  }));
  boy(0.3, -14, { side: 6, head: { yaw: -30, pitch: 4 }, handR: [-0.36, 0.98, 0.06], elbowR: [-1, 0.2, 0], handL: [0.24, 0.62, 0.06], elbowL: [1, 0, -0.3], footL: [0.1, 0.05, 0.08], footR: [-0.09, 0.05, -0.02] }, 1);
  boy(-0.32, 16, crouch
    ? { pelvis: [0, 0.34, -0.1], lean: 22, head: { yaw: 24, pitch: -10 }, footL: [0.1, 0.05, 0.16], footR: [-0.16, 0.05, -0.2], kneeL: [0.3, 0.6, 1], kneeR: [-0.3, -0.2, 1], handL: [0.3, 0.62, 0.24], handR: [-0.12, 0.42, 0.34], elbowL: [1, 0, 0], elbowR: [-1, 0, 0] }
    : { side: -6, head: { yaw: 34, pitch: -6 }, handL: [0.3, 1.02, 0.08], elbowL: [1, 0.2, 0], handR: [-0.22, 0.64, 0.1], elbowR: [-1, 0, -0.3], footL: [0.09, 0.05, -0.02], footR: [-0.1, 0.05, 0.08] }, -1);
}
/** couple lying back to back on the middle of the balcony */
function couple(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 52000;
  s.farTris = 2800;
  s.piece(() => { s.slab([0, 0.05, 0], [2.3, 0.12, 0.7], 0.03, { k: 0.02 }); crag(s, [0, 0.24, -0.04], [0.8, 0.22, 0.3], { seed: 9 }); }, 0.05);
  s.at({ pos: [0.2, 0.26, 0.02], scale: 0.98 }, () => reclining(s, 0.042, 1, { hair: 'curly', handL: [0.5, 0.62, 0.3], elbowL: [1, 0, -0.2], handR: [-0.3, 0.5, 0.16], elbowR: [-1, 0, 0], head: { yaw: 20 } }));
  s.at({ pos: [-0.2, 0.26, 0.02], scale: 0.98 }, () => reclining(s, 0.042, -1, {
    female: false, muscle: 1.3, beard: 'full', hair: 'curly', head: { yaw: 30, pitch: -4 },
    handR: [-0.48, 0.66, 0.3], elbowR: [-1, 0, -0.2], handL: [0.2, 0.9, 0.26], elbowL: [1, 0, 0.4],
  }, undefined, true));
}

/** atlas on a round pillar hung with fruit; the left one props the capital with one arm, the right one with both */
function atlas(s: Sculpt, sg: Side) {
  s.tone = STONE;
  s.nearTris = 48000;
  s.farTris = 2600;
  s.piece(() => {
    for (const e of [-1, 0, 1]) drop(s, [e * 0.3, -0.12 - (e ? 0.1 : 0), 0.38 - Math.abs(e) * 0.12], e ? 0.5 : 0.95, e ? 0.12 : 0.17);
    crag(s, [0, 0.06, 0], [0.42, 0.13, 0.36], { seed: sg > 0 ? 4 : 8 });
  }, 0.045);
  s.at({ pos: [0, 0.1, 0], scale: 1.47 }, () => figure(s, 0.04, {
    dress: 'nude', muscle: 1.5, girth: 1.12, headScale: 1.08, hair: 'curly', beard: 'curly', age: 0.5, traits: { brow: 0.7 },
    ...(sg < 0
      ? { side: -8, lean: 6, head: { yaw: -30, pitch: 18, tilt: -8 }, handR: [-0.12, 1.9, 0.06], elbowR: [-1, 0.5, 0.1], handL: [-0.04, 1.12, 0.24], elbowL: [1, -0.1, 0.3], footL: [0.13, 0.07, 0.16], footR: [-0.09, 0.07, -0.04] }
      : { side: 9, lean: 8, head: { yaw: 26, pitch: 24, tilt: 10 }, handR: [0.02, 1.86, 0.16], elbowR: [-1, 0.6, 0.4], handL: [0.24, 1.88, 0.02], elbowL: [1, 0.5, 0.2], footL: [0.14, 0.07, -0.04], footR: [-0.02, 0.07, 0.2] }) as HumanOpt,
  }, (c) => {
    loincloth(c, sg, 0.04, 6);
    const [x] = c.j.pelvis;
    s.detail(() => {
      drape(s, flip(sg, [
        [[-0.2, 0.92, 0.08], [-0.04, 0.82, 0.2], [0.12, 0.9, 0.18], [0.24, 1.04, 0.02]],
        [[-0.2, 0.7, 0.1], [0.0, 0.56, 0.24], [0.16, 0.7, 0.2], [0.27, 0.86, 0]],
        [[-0.1, 0.5, 0.1], [0.06, 0.32, 0.2], [0.2, 0.44, 0.16], [0.28, 0.6, -0.04]],
      ]).map((r) => r.map((q): V3 => add(q, [x, 0, 0]))), { folds: 6, amp: 0.05, top: 0.7, seed: 7 + sg, thick: 0.03 });
      drape(s, flip(sg, [
        [[0.14, 1.06, 0.08], [0.24, 1.06, 0.0], [0.2, 1.06, -0.12]],
        [[0.2, 0.6, 0.12], [0.32, 0.58, 0.0], [0.24, 0.6, -0.14]],
        [[0.18, 0.12, 0.12], [0.34, 0.1, 0.0], [0.24, 0.14, -0.16]],
      ]), { folds: 6, amp: 0.05, top: 0.5, seed: 11 + sg, clear: false, thick: 0.032 });
    }, 0.032, 0.8);
  }));
}

/** gilded arms under a cloth that two boys draw aside */
function arms(s: Sculpt) {
  const g = '#d6b25a';
  s.tone = '#e2dfd6';
  s.nearTris = 60000;
  s.farTris = 3400;
  s.piece(() => {
    // gilded field, broad at the top and pointed below, and the small oval over it
    s.tube([[0, 1.32, 0.02], [0, 0.95, 0.04], [0, 0.55, 0.04], [0, 0.32, 0.02]], [0.44, 0.42, 0.34, 0.16], { m: g, k: 0.03, squash: [[0, 0, 1], 0.42] });
    s.ell([0, 1.72, 0.08], [0.34, 0.2, 0.1], { m: g, k: 0.004 });
    s.tube(oval([0, 1.72, 0.13], 0.37, 0.23), 0.045, { k: 0.01 });
    for (const e of SIDES) {
      s.tube(spline([[e * 0.44, 1.44, 0.1], [e * 0.52, 1.1, 0.08], [e * 0.44, 0.7, 0.08], [e * 0.28, 0.38, 0.1], [e * 0.16, 0.26, 0.12]], 4), 0.075, { k: 0.02, wrinkle: { n: 24, amp: 0.008 } });
      roll(s, [e * 0.62, 1.16, 0.08], 0.15, e > 0 ? 0.3 : 0.2, -e * 1.2, 0.045);
      roll(s, [e * 0.17, 0.2, 0.12], 0.11, e > 0 ? 0.3 : 0.2, e * 1.2, 0.036);
      s.tube([[e * 0.03, 0.2, 0.06], [e * 0.13, 0.08, 0.07], [e * 0.2, -0.04, 0.04]], [0.05, 0.075, 0.02], { m: g, k: 0.01 });
      s.tube([[e * 0.4, 1.46, 0.1], [e * 0.3, 1.5, 0.14], [e * 0.16, 1.48, 0.16]], 0.04, { k: 0.02 });
    }
  }, 0.032);
  // charges in low relief: bars, roundels, an eagle, hanging hunting horn
  s.piece(() => {
    const z = (x: number, y: number) => 0.2 - x * x * 0.4 - Math.max(0, 0.6 - y) * 0.12;
    const bar = (a: [number, number], b: [number, number], r = 0.012) => s.tube([[...a, z(...a)], [...b, z(...b)]], r, { m: g, k: 0.003 });
    for (let i = 0; i < 5; i++) bar([-0.36, 1.32 - i * 0.075], [-0.03, 1.32 - i * 0.075]);
    bar([-0.36, 1.36], [-0.04, 0.98], 0.02);
    bar([0, 1.4], [0, 0.42]); bar([-0.4, 0.92], [0.4, 0.92]);
    bar([0.06, 0.96], [0.22, 1.2]); bar([0.22, 1.2], [0.37, 0.96]);
    s.tube([[0.2, 0.62, z(0.2, 0.6)], [0.2, 0.72, z(0.2, 0.7)], [0.19, 0.82, z(0.2, 0.8)]], [0.03, 0.045, 0.024], { m: g, k: 0.006 });
    for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([[0.2 + e * 0.03, 0.76, z(0.2, 0.8)], [0.2 + e * 0.12, 0.82 - i * 0.05, z(0.3, 0.8)], [0.2 + e * 0.14, 0.74 - i * 0.06, z(0.32, 0.7)]], [0.012, 0.014, 0.006], { m: g, k: 0.003 });
    for (let i = 0; i < 4; i++) bar([-0.3 + i * 0.07, 0.86], [-0.24 + i * 0.05, 0.56], 0.014);
    s.tube([[-0.07, 0.72, z(0, 0.7)], [0, 0.63, z(0, 0.6) + 0.01], [0.07, 0.72, z(0, 0.7)]], [0.014, 0.03, 0.012], { m: g, k: 0.004 });
  }, 0.016);
  s.at({ pos: [0, 1.98, 0.02] }, () => s.piece(() => princeHat(s, 0.24, g), 0.02));
  s.piece(() => drape(s, [
    [[-0.95, 1.9, 0.02], [-0.5, 2.24, 0.02], [0, 2.02, 0.04], [0.5, 2.24, 0.02], [0.95, 1.9, 0.02]],
    [[-1.02, 1.62, 0.04], [-0.5, 1.98, 0.08], [0, 1.9, 0.1], [0.5, 1.98, 0.08], [1.02, 1.62, 0.04]],
    [[-1.0, 1.3, 0.02], [-0.62, 1.6, 0.04], [0, 1.72, -0.02], [0.62, 1.6, 0.04], [1.0, 1.3, 0.02]],
  ], { folds: 13, amp: 0.06, top: 0.6, seed: 5, clear: false, thick: 0.035 }), 0.036);
  for (const e of SIDES) s.at({ pos: [e * 0.72, 1.12, 0.14], ry: -e * 24, scale: 0.86 }, () => {
    const inn: V3 = [-e * 0.3, 0.98, 0.16], out: V3 = [e * 0.28, 0.5, 0.2];
    putto(s, { wings: false, pelvis: [0, 0.34, 0], side: -e * 14, lean: 6, head: { yaw: -e * 26, pitch: 8, tilt: -e * 8 }, footL: e > 0 ? [0.42, 0, 0.16] : [0.06, -0.06, 0.24], footR: e > 0 ? [-0.06, -0.06, 0.24] : [-0.42, 0, 0.16], kneeL: [0.4, 0.4, 1], kneeR: [-0.4, 0.4, 1],
      handL: e > 0 ? out : inn, handR: e > 0 ? inn : out, elbowL: [1, 0, 0], elbowR: [-1, 0, 0] });
  });
}
const oval = (c: V3, a: number, b: number, n = 32): V3[] => Array.from({ length: n + 1 }, (_, i) => [c[0] + Math.cos((i / n) * TAU) * a, c[1] + Math.sin((i / n) * TAU) * b, c[2]]);

/** two-handled vase with masks on the posts of the gate */
function vase(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 22000;
  s.farTris = 1000;
  s.piece(() => {
    turned(s, [[0.2, 0], [0.2, 0.06], [0.09, 0.12], [0.07, 0.24], [0.14, 0.3], [0.24, 0.44], [0.27, 0.6], [0.2, 0.72], [0.17, 0.8], [0.26, 0.9], [0.27, 0.95], [0.12, 0.96]]);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, q = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r]; s.tube([q(0.13, 0.28), q(0.21, 0.36), q(0.255, 0.48)], [0.02, 0.032, 0.014], { k: 0.004 }); s.ball(q(0.25, 0.94), 0.034, { k: 0.006 }); }
    for (const e of SIDES) { s.tube(spline([[e * 0.24, 0.5, 0], [e * 0.4, 0.62, 0], [e * 0.36, 0.86, 0], [e * 0.22, 0.88, 0]], 4), 0.028, { k: 0.008 }); s.ell([0, 0.56, e * 0.26], [0.07, 0.09, 0.05], { k: 0.01 }); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; s.tube([[Math.sin(a) * 0.27, 0.62, Math.cos(a) * 0.27], [Math.sin(a + 0.4) * 0.28, 0.54, Math.cos(a + 0.4) * 0.28], [Math.sin(a + 0.78) * 0.27, 0.62, Math.cos(a + 0.78) * 0.27]], 0.022, { k: 0.006 }); }
  }, 0.022);
}

/** four women with emblems of trade on the brackets of the café's corner */
function trade(s: Sculpt, k: number) {
  s.tone = '#ddd6c2';
  s.nearTris = 26000;
  s.farTris = 1300;
  s.at({ pos: [0, 0.08, 0], scale: 1.18 }, () => {
    s.block([0, -0.03, 0.01], [0.52, 0.08, 0.46]);
    const o: HumanOpt[] = [
      { hair: 'long', head: { yaw: 20, pitch: 10 }, handR: [-0.08, 1.2, 0.24], elbowR: [-1, -0.4, 0], handL: [0.16, 1.08, 0.24], elbowL: [1, -0.3, 0] },
      { hair: 'bun', head: { yaw: -22, pitch: 6 }, handR: [-0.28, 1.02, 0.1], elbowR: [-1, 0, -0.3], handL: [0.24, 1.0, 0.2], elbowL: [1, 0, 0] },
      { hair: 'bun', head: { yaw: 14, pitch: 8 }, handR: [-0.14, 1.34, 0.2], elbowR: [-1, -0.6, 0], handL: [0.28, 0.92, 0.12], elbowL: [1, 0, -0.2] },
      { hair: 'long', head: { yaw: -16, pitch: 4 }, handR: [-0.24, 1.0, 0.18], elbowR: [-1, -0.1, 0], handL: [0.08, 1.3, 0.24], elbowL: [1, -0.6, 0.1] },
    ];
    lady(s, 0.046, k % 2 ? -1 : 1, o[k], { seed: 3 + k }, ({ j }) => {
      const g = [j.handR, j.handL, j.handL, j.handR][k];
      if (k === 0) { s.slab(add(g, [0.1, 0.06, 0.02]), [0.26, 0.34, 0.06], 0.012, { k: 0.006, rz: 12 }); }
      else if (k === 1) for (let i = 0; i < 9; i++) s.tube([add(g, [0, 0, 0]), add(g, [(i % 3 - 1) * 0.04, 0.2, 0.03]), add(g, [(i % 3 - 1) * 0.08, 0.38 - (i % 4) * 0.02, 0.05 + (i % 2) * 0.03])], [0.014, 0.014, 0.024], { k: 0.004 });
      else if (k === 2) { s.tube([add(g, [0, 0.1, 0]), add(g, [0, -0.4, 0.02]), [g[0], 0.06, g[2] + 0.02]], 0.02, { k: 0.004 }); s.ring(add(g, [0, 0.16, 0]), 0.05, 0.014, [0, 0, 1], { k: 0.004 }); for (const e of SIDES) s.tube([[g[0], 0.08, g[2] + 0.03], [g[0] + e * 0.1, 0.12, g[2] + 0.04], [g[0] + e * 0.15, 0.24, g[2] + 0.03]], [0.026, 0.026, 0.012], { k: 0.006 }); }
      else { s.ring(add(g, [0, 0.02, 0.05]), 0.12, 0.018, [0.2, 0, 1], { k: 0.004 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.ball(add(g, [Math.cos(a) * 0.14, 0.02 + Math.sin(a) * 0.14, 0.05]), 0.02, { k: 0.003 }); } }
    });
  });
}

const li = (w: Omit<Work, 'artist' | 'year' | 'photo' | 'fixed' | 'about' | 'place'> & { place?: string }): Work =>
  ({ place: 'Bankgasse 9', artist: 'Workshop of Giovanni Giuliani', year: '1694–1706', photo: 'palais-liechtenstein', fixed: true, about: 'Sculpture of the city palace of the Princes of Liechtenstein.', ...w });
const BL = 55.785, B = place([-527.41, -440.52], [-578.07, -417.17]);
const ML = 56.54, M = place([-505.83, -388.26], [-527.41, -440.52]);
const step = (BL - 1.2) / 13, bx = 0.6 + 6.5 * step, mx = 0.6 + (6.5 * (ML - 1.2)) / 13;
const H5: [number, number] = [-350.7, -479.3], H6: [number, number] = [-346.6, -470.4], K0: [number, number] = [-336.2, -470.7], K1: [number, number] = [-331, -479.1];
const spans = [[H5, H6], [H6, K0], [K0, K1]].map(([a, b]) => ({ at: place(a, b), c: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 }));

export default works(
  ...[0, 1, 2].map((k) => li({ id: `liechtenstein-parapet-${k + 1}`, name: 'Figure on the parapet', ...many([k, k + 3].map((i) => B(0.6 + (i + 4) * step, 28.9, 0))), build: (s: Sculpt) => parapet(s, k) })),
  li({ id: 'liechtenstein-pair-left', name: 'Two boys, left', ...B(bx - 2.85, 7.8, 1.2), build: (s) => pair(s, true) }),
  li({ id: 'liechtenstein-pair-right', name: 'Two boys, right', ...B(bx + 2.85, 7.8, 1.2), build: (s) => pair(s, false) }),
  li({ id: 'liechtenstein-couple', name: 'Couple on the balcony', ...B(bx, 7.8, 1.8), build: couple }),
  li({ id: 'liechtenstein-atlas-left', name: 'Atlas, left', place: 'Minoritenplatz 4', ...M(mx - 2.25, 3.15, 0.72), build: (s) => atlas(s, -1) }),
  li({ id: 'liechtenstein-atlas-right', name: 'Atlas, right', place: 'Minoritenplatz 4', ...M(mx + 2.25, 3.15, 0.72), build: (s) => atlas(s, 1) }),
  li({ id: 'liechtenstein-arms', name: 'Arms of the Liechtenstein', place: 'Minoritenplatz 4', ...many([M(mx, 6.35, 0.92), B(bx, 11.2, 0.55)]), build: arms }),
  li({ id: 'liechtenstein-vases', name: 'Vases on the gate', place: 'Minoritenplatz 4', ...many([-2.25, 2.25].map((d) => M(mx + d, 8.62, 0.8))), build: vase }),
  ...[0, 1, 2, 3].map((k): Work => ({
    id: `ferstel-figure-${k + 1}`, name: 'Figure on the corner', place: 'Herrengasse 14', artist: 'Hanns Gasser', year: '1856–1860', photo: 'palais-ferstel', fixed: true,
    about: 'One of twelve stone figures by Hanns Gasser on the corner of the bank and stock exchange built by Heinrich von Ferstel.',
    ...many(spans.map(({ at, c }, i) => at(c + (((k + i) % 4) - 1.5) * 2.62, 11.75, 0.5))), build: (s: Sculpt) => trade(s, k),
  })),
);
