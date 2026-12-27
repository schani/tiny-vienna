import { add, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { human, putto } from '../lib/figure.ts';
import { lion } from '../lib/animals.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { TAU, SIDES, acanthus, adler, figure, lady, many, oval, turned } from './ring-lib.ts';

/** Attic and terrace wall of the Albertina, hare of the Bitzinger stand. */
const GREY = '#aea698';
const ATTIC = { facing: 233.3, y: 26.5 };

/** squared pillar, top at h */
const pillar = (s: Sculpt, x: number, z: number, h: number, w: number) => {
  s.slab([x, h / 2, z], [w, h, w], 0.01, { k: 0.004 });
  s.slab([x, 0.06, z], [w * 1.25, 0.12, w * 1.25], 0.015, { k: 0.004 });
  s.slab([x, h - 0.04, z], [w * 1.25, 0.09, w * 1.25], 0.015, { k: 0.004 });
};

/** fringed cloth gathered between two knots */
function swag(s: Sculpt, a: V3, b: V3, sag: number, drop: number, seed: number) {
  const n = 7;
  const row = (t: number, out: number): V3[] => Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1), q = 4 * u * (1 - u);
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - q * (sag * t + drop * t * 0.5) - 0.02 * t, a[2] + (b[2] - a[2]) * u + q * out];
  });
  drape(s, [row(0.1, 0.05), row(0.5, 0.14), row(1, 0.12)], { folds: 4, amp: 0.05, top: 0.8, seed, hem: 0.02, thick: 0.05, clear: false });
  const hem = row(1.02, 0.13);
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 5; k++) {
    const p: V3 = [0, 1, 2].map((c) => hem[i][c] + (hem[i + 1][c] - hem[i][c]) * (k / 5)) as V3;
    s.tube([p, add(p, [0, -0.1, 0.01])], [0.026, 0.02], { k: 0.004 });
  }
}

/** crown with open bows of beads over a jewelled circlet, orb and cross; r = radius at the circlet */
function openCrown(s: Sculpt, r: number) {
  const m = 'gold', o = { m, k: 0.004 };
  s.ring([0, 0.05 * r, 0], r * 0.94, r * 0.05, [0, 1, 0], o);
  s.ring([0, 0.36 * r, 0], r * 1.0, r * 0.045, [0, 1, 0], o);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU, b = ((i + 1) / 24) * TAU;
    const p = (t: number, y: number, q = 0.96): V3 => [Math.sin(t) * r * q, y * r, Math.cos(t) * r * q];
    s.tube([p(a, 0.2), p(b, 0.2)], r * 0.13, { ...o, squash: [[Math.sin(a), 0, Math.cos(a)], 0.35] });
    if (i % 3 === 0) s.slab(p(a, 0.2, 1.03), [0.14 * r, 0.14 * r, 0.05 * r], 0.01, { ...o, ry: (a * 180) / Math.PI });
    else s.ball(p(a, 0.2, 1.03), r * 0.055, o);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.39;
    const p = (q: number, y: number): V3 => [Math.sin(a) * q * r, y * r, Math.cos(a) * q * r];
    const bow = Array.from({ length: 11 }, (_, k): V3 => {
      const t = k / 10;
      return p(1.0 + 0.34 * Math.sin(Math.min(1, t * 1.7) * Math.PI) * (1 - t) - Math.max(0, t - 0.35) * 1.45, 0.38 + 0.86 * Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.62));
    });
    s.tube(bow, r * 0.055, { ...o, squash: [[Math.cos(a), 0, -Math.sin(a)], 1.5] });
    bow.slice(1, -1).forEach((q, k) => s.ball(add(q, mulOut(a, r * (k > 5 ? 0.02 : 0.07), r * (k > 3 ? 0.08 : 0.02))), r * 0.062, o));
    // four-petalled flower at the foot of the bow
    const c = p(1.12, 0.55);
    s.ball(add(c, mulOut(a, r * 0.05, 0)), r * 0.06, o);
    for (let k = 0; k < 4; k++) {
      const f = (k / 4) * TAU;
      s.ell(add(c, [Math.cos(a) * Math.cos(f) * r * 0.13, Math.sin(f) * r * 0.13, -Math.sin(a) * Math.cos(f) * r * 0.13]), [r * 0.1, r * 0.1, r * 0.045], { ...o, ry: (a * 180) / Math.PI });
    }
  }
  s.ball([0, 1.34 * r, 0], r * 0.24, o);
  s.ring([0, 1.34 * r, 0], r * 0.235, r * 0.03, [0, 1, 0], o);
  for (const f of [0, 90, 180, 270]) {
    const [dx, dy] = [Math.round(Math.cos((f * Math.PI) / 180)), Math.round(Math.sin((f * Math.PI) / 180))];
    const c = 1.79 * r;
    s.tube([[0, c, 0], [dx * r * 0.2, c + dy * r * 0.2, 0]], [r * 0.03, r * 0.07], { ...o, squash: [[0, 0, 1], 0.6] });
  }
}
const mulOut = (a: number, d: number, y: number): V3 => [Math.sin(a) * d, y, Math.cos(a) * d];

function wappen(s: Sculpt) {
  s.tone = GREY;
  s.nearTris = 90000;
  s.farTris = 4500;
  s.block([0, 0.11, 0], [5.0, 0.22, 1.1]);
  // two leaning oval shields on a slab of leaves
  s.piece(() => {
    s.slab([0, 1.55, -0.12], [2.3, 2.5, 0.24], 0.1, { k: 0.02 });
    s.slab([0, 0.5, -0.08], [2.9, 0.75, 0.34], 0.12, { k: 0.08 });
    for (const e of SIDES) {
      s.ell([e * 0.52, 1.62, 0.1], [0.56, 0.92, 0.16], { k: 0.01, rz: e * 9 });
      s.at({ pos: [e * 0.52, 1.62, 0.16], rz: e * 9 }, () => s.tube(oval([0, 0, 0], 0.54, 0.9, 0, 1, 40), 0.055, { k: 0.008 }));
    }
    for (const e of SIDES) {
      acanthus(s, [[e * 0.1, 0.75, 0.24], [e * 0.3, 0.55, 0.3], [e * 0.65, 0.5, 0.28]], 0.34);
      acanthus(s, [[e * 0.06, 2.5, 0.2], [e * 0.16, 2.75, 0.26], [e * 0.36, 2.86, 0.22]], 0.3);
    }
  }, 0.045);
  // fields: quarters, bend, eagles
  s.piece(() => {
    for (const e of SIDES) s.at({ pos: [e * 0.52, 1.62, 0.25], rz: e * 9 }, () => {
      s.tube([[0, 0.84, -0.03], [0, 0, 0.02], [0, -0.84, -0.03]], 0.018, { k: 0.003 });
      s.tube([[-0.5, 0.05, -0.05], [0, 0.05, 0.02], [0.5, 0.05, -0.05]], 0.018, { k: 0.003 });
      s.at({ pos: [-0.24, 0.2, -0.02], scale: 0.42 }, () => adler(s, GREY, 2));
      s.at({ pos: [0.24, -0.48, -0.04], scale: 0.36 }, () => adler(s, GREY, 1));
      s.tube([[0.1, 0.62, -0.02], [0.42, 0.2, -0.04]], 0.055, { k: 0.004 });
      s.tube([[0.08, 0.36, 0], [0.3, 0.14, -0.02]], 0.04, { k: 0.004 });
      for (const [x, y] of [[-0.26, -0.18], [-0.14, -0.3], [-0.26, -0.42]]) s.ell([x, y, -0.03], [0.055, 0.07, 0.035], { k: 0.004 });
      s.tube(oval([0.02, -0.1, 0.02], 0.2, 0.25, 0, 1, 20), 0.022, { k: 0.003 });
    });
  }, 0.028);
  // canopy: gathered under the crown, knotted at both sides, fringed, falling to the ground
  s.piece(() => {
    swag(s, [-1.18, 2.95, 0.12], [0, 3.42, 0.12], 0.22, 0.62, 3);
    swag(s, [0, 3.42, 0.12], [1.18, 2.95, 0.12], 0.22, 0.62, 5);
    for (const e of SIDES) {
      s.ball([e * 1.22, 2.98, 0.02], 0.17, { k: 0.03 });
      for (let i = 0; i < 7; i++) {
        const t = (i / 7) * TAU;
        s.tube([[e * 1.22, 3.02, 0.02], [e * 1.24 + Math.cos(t) * 0.16, 3.18 + Math.sin(t) * 0.07, 0.02 + Math.sin(t) * 0.14], [e * 1.27 + Math.cos(t) * 0.2, 3.3 + Math.sin(t) * 0.1, 0.02 + Math.sin(t) * 0.2]], [0.06, 0.09, 0.04], { k: 0.02 });
      }
      drape(s, [
        [[e * 1.02, 2.9, 0.14], [e * 1.2, 2.88, 0.2], [e * 1.4, 2.88, 0]],
        [[e * 1.05, 1.9, 0.1], [e * 1.26, 1.86, 0.22], [e * 1.5, 1.84, 0]],
        [[e * 1.02, 0.7, 0.12], [e * 1.3, 0.62, 0.26], [e * 1.6, 0.66, 0.02]],
      ].map((r) => (e > 0 ? r : [...r].reverse())) as V3[][], { folds: 5, amp: 0.07, top: 0.6, seed: 4 + e, hem: 0.04, thick: 0.07, clear: false });
      s.tube([[e * 1.05, 2.9, 0.22], [e * 1.02, 2.4, 0.26], [e * 1.06, 2.0, 0.24]], 0.035, { k: 0.01 });
    }
    s.tube([[-0.42, 3.5, 0.02], [0, 3.3, 0.18], [0.42, 3.5, 0.02]], [0.2, 0.26, 0.2], { k: 0.04, folds: { n: 6, amp: 0.03 } });
    s.tube([[-1.0, 0.42, 0.3], [-0.4, 0.2, 0.42], [0.3, 0.16, 0.42], [1.0, 0.36, 0.3]], 0.14, { k: 0.03, folds: { n: 6, amp: 0.02, twist: 2 } });
  }, 0.045);
  s.at({ pos: [0, 3.52, 0.02] }, () => s.piece(() => openCrown(s, 0.6), 0.026));
  // lion and curly-headed youth resting beside the shields
  s.at({ pos: [-1.12, 0.22, 0.12], ry: 34, scale: 1.02 }, () => lion(s, { pose: 'sit', turn: 14 }));
  s.at({ pos: [1.36, -0.42, 0.28], ry: 20, scale: 1.3 }, () => human(s, {
    dress: 'nude', hair: 'curly', locks: { fullness: 1.2 }, muscle: 0.7, head: { yaw: 22, pitch: -10 }, pelvis: [0, 0.8, -0.12], lean: 8, side: 6,
    footL: [0.1, 0.5, -0.3], footR: [-0.1, 0.5, -0.3], handL: [-0.1, 0.92, 0.3], elbowL: [1, -0.5, 0.3], handR: [-0.34, 0.92, 0.26], elbowR: [-1, -0.3, 0.2],
  }));
  // Apollo, his lyre on a pillar
  s.at({ pos: [-1.92, 0.22, 0.12], ry: 8, scale: 1.42 }, () => {
    const lyre: V3 = [-0.42, 1.0, 0.14];
    figure(s, 0.042, {
      dress: 'nude', muscle: 0.8, hair: 'long', locks: { fullness: 1.2 }, headScale: 1.1, head: { yaw: 56, pitch: -4 }, side: -5, twist: 10,
      footR: [-0.1, 0.07, 0], footL: [0.17, 0.07, 0.14], handR: [-0.38, 1.06, 0.2], elbowR: [-1, -0.2, -0.3], handL: [0.62, 1.22, 0.2], elbowL: [0.6, -0.8, -0.2],
      palmR: { palm: [0, -1, 0], curl: 0.6 }, palmL: { palm: [0, -0.4, 1], curl: 0.4 },
    }, ({ j }) => {
      s.detail(() => {
        drape(s, [
          [add(j.shoulderR, [0.02, 0.07, 0.03]), add(j.shoulderR, [-0.08, 0.06, 0]), add(j.shoulderR, [-0.04, 0.05, -0.1])],
          [[-0.3, 1.12, -0.02], [-0.42, 1.1, -0.06], [-0.36, 1.1, -0.18]],
          [[-0.34, 0.5, -0.02], [-0.52, 0.46, -0.06], [-0.4, 0.5, -0.2]],
        ], { folds: 5, amp: 0.05, top: 0.6, seed: 4, hem: 0.03 });
        s.ell([0, 0.86, 0.12], [0.08, 0.07, 0.05], { k: 0.02 });
      }, 0.034, 0.8);
      pillar(s, -0.44, 0.06, 0.98, 0.26);
      s.tube([[-0.44, 0.1, 0.24], [-0.5, 0.4, 0.27], [-0.38, 0.6, 0.28], [-0.5, 0.85, 0.24]], 0.035, { k: 0.01 });
      for (const e of SIDES) s.tube([add(lyre, [0, 0.02, 0]), add(lyre, [e * 0.15 - 0.03, 0.12, 0]), add(lyre, [e * 0.1 - 0.1, 0.38, 0]), add(lyre, [e * 0.17 - 0.16, 0.55, 0])], [0.045, 0.042, 0.03, 0.036], { k: 0.01 });
      s.tube([add(lyre, [-0.3, 0.5, 0]), add(lyre, [0.05, 0.56, 0])], 0.026, { k: 0.006 });
      for (const e of [-1, 0, 1]) s.tube([add(lyre, [e * 0.035, 0.06, 0.01]), add(lyre, [e * 0.04 - 0.12, 0.52, 0.01])], 0.012, { k: 0.002 });
    });
  });
  // Minerva with helmet, scale aegis, spear and shield
  s.at({ pos: [1.98, 0.22, 0.05], ry: -8, scale: 1.42 }, () => {
    const spear: V3 = [-0.3, 1.4, 0.22];
    lady(s, 0.042, 1, {
      hat: 'helmet', hair: 'long', head: { yaw: -14, pitch: 6 }, handR: spear, holdR: [0, 1, 0], elbowR: [-0.8, -0.6, -0.2], handL: [0.36, 0.92, 0.06], elbowL: [1, 0, -0.3],
    }, { seed: 5 }, ({ F, j }) => {
      s.tube([[spear[0] - 0.02, 0.06, 0.26], spear, [spear[0] + 0.01, 1.92, 0.2]], 0.017, { k: 0.003 });
      s.tube([[spear[0] + 0.01, 1.9, 0.2], [spear[0] + 0.012, 1.99, 0.2], [spear[0] + 0.015, 2.14, 0.195]], [0.012, 0.035, 0.006], { k: 0.003 });
      s.detail(() => {
        for (let r = 0; r < 4; r++) for (let i = -3; i <= 3; i++) s.ell(F(i * 0.05 + (r % 2) * 0.025, 0.46 - r * 0.055, 0.004), [0.03, 0.035, 0.014], { k: 0.004 });
      }, 0.03, 0.8);
      s.drum([0.42, 0.42, 0.04], [0.47, 0.42, 0.12], 0.36, { k: 0.01 });
      s.ring([0.47, 0.42, 0.12], 0.33, 0.03, [0.5, 0, 0.85], { k: 0.006 });
      drape(s, [[add(j.shoulderL, [-0.08, 0.06, -0.06]), add(j.shoulderL, [0.08, 0.02, -0.06])], [[0.2, 1.0, -0.2], [0.36, 0.95, -0.14]], [[0.16, 0.1, -0.24], [0.42, 0.12, -0.18]]], { folds: 4, amp: 0.05, seed: 6, hem: 0.03 });
    });
  });
}

/** muse reading a tablet that rests on a cloth-covered pillar */
function lesende(s: Sculpt) {
  s.tone = GREY;
  s.nearTris = 22000;
  s.farTris = 1100;
  s.slab([0.1, 0.05, 0], [1.3, 0.1, 0.9], 0.02);
  s.at({ pos: [-0.16, 0.1, 0], scale: 1.42 }, () => lady(s, 0.045, -1, {
    head: { yaw: 40, pitch: 22 }, twist: 16, handL: [0.42, 1.2, 0.24], elbowL: [0.7, -0.7, 0], handR: [0.18, 1.06, 0.32], elbowR: [-0.9, -0.5, 0.2],
  }, { seed: 4 }, () => {
    pillar(s, 0.5, 0.04, 0.96, 0.3);
    s.slab([0.5, 1.14, 0.12], [0.44, 0.045, 0.32], 0.008, { k: 0.004, rx: -28, rz: 42 });
    drape(s, [[[0.36, 1.0, 0.2], [0.52, 1.02, 0.22], [0.68, 1.0, 0.16], [0.7, 1.0, -0.06]], [[0.38, 0.8, 0.22], [0.54, 0.62, 0.26], [0.72, 0.6, 0.2], [0.74, 0.7, -0.08]], [[0.4, 0.62, 0.22], [0.54, 0.34, 0.26], [0.72, 0.28, 0.2], [0.74, 0.5, -0.08]]], { folds: 5, amp: 0.035, seed: 3, hem: 0.03, clear: false });
  }));
}

/** muse with a trumpet in the outstretched right hand, a portrait bust beside her */
function posaune(s: Sculpt) {
  s.tone = GREY;
  s.nearTris = 24000;
  s.farTris = 1100;
  s.slab([-0.1, 0.05, 0], [1.3, 0.1, 0.9], 0.02);
  s.at({ pos: [0.12, 0.1, 0], scale: 1.42 }, () => lady(s, 0.045, 1, {
    head: { yaw: -20, pitch: 8 }, handR: [-0.62, 1.32, 0.2], elbowR: [-0.5, -1, 0], holdR: [0.1, 1, 0], handL: [0.34, 0.8, 0.12], elbowL: [0.9, 0, -0.4], holdL: [0.5, 0.3, 0.8],
  }, { seed: 6 }, ({ j }) => {
    const m = '#6f8a80', g = j.gripR;
    s.tube([add(g, [0.06, -0.3, 0]), add(g, [0.05, -0.24, 0]), add(g, [0.03, -0.12, 0]), g, add(g, [-0.1, 0.52, 0])], [0.075, 0.045, 0.026, 0.02, 0.015], { m, k: 0.003 });
    s.tube([add(j.gripL, [-0.05, -0.03, -0.08]), add(j.gripL, [0.06, 0.04, 0.12])], 0.028, { k: 0.004 });
    pillar(s, -0.42, 0.02, 0.62, 0.3);
    drape(s, [[[-0.38, 1.18, 0.16], [-0.28, 1.16, 0.22], [-0.16, 1.12, 0.18]], [[-0.42, 0.8, 0.2], [-0.28, 0.76, 0.26], [-0.14, 0.76, 0.24]], [[-0.34, 0.2, 0.2], [-0.24, 0.16, 0.26], [-0.12, 0.2, 0.26]]], { folds: 5, amp: 0.045, seed: 7, hem: 0.03 });
  }));
  // bearded head on the pillar
  s.at({ pos: [-0.48, -0.62, 0.03], ry: -18, scale: 1.12 }, () => s.piece(() => {
    human(s, { dress: 'nude', beard: 'full', hair: 'curly', headScale: 1.1, face: true, handL: [0.12, 1.1, -0.02], handR: [-0.12, 1.1, -0.02] });
  }, 0.045));
}

const ENGEL = 1.62;
/** winged boy holding a scroll, a smaller child at his side */
function knabeRolle(s: Sculpt) {
  s.tone = GREY;
  s.nearTris = 20000;
  s.farTris = 900;
  s.slab([0, 0.05, 0], [1.25, 0.1, 0.8], 0.02);
  s.at({ pos: [0.08, 0.1, 0.04], scale: ENGEL }, () => {
    const j = putto(s, { wings: true, hair: 'curly', head: { yaw: 8 }, side: -6, footL: [0.13, 0.05, 0.08], footR: [-0.1, 0.05, 0], handL: [0.36, 0.42, 0.18], elbowL: [1, -0.2, -0.2], handR: [-0.24, 0.62, 0.12], elbowR: [-1, 0, -0.3] });
    s.piece(() => {
      drape(s, [[add(j.gripL, [-0.06, 0.1, 0]), add(j.gripL, [0.04, 0.1, 0.02])], [add(j.gripL, [-0.12, -0.04, 0.03]), add(j.gripL, [0.02, -0.06, 0.04])], [add(j.gripL, [-0.24, -0.16, 0.04]), add(j.gripL, [-0.1, -0.2, 0.05])], [[0.05, 0.24, 0.16], [0.1, 0.2, 0.18]]], { folds: 2, amp: 0.02, seed: 3, hem: 0.02 });
    }, 0.04);
  });
  s.at({ pos: [-0.36, 0.1, 0.12], ry: 18, scale: 1.12 }, () => putto(s, { wings: false, hair: 'curly', head: { yaw: 20, pitch: -8 }, pelvis: [0, 0.32, 0], footL: [0.16, 0.05, 0.22], footR: [-0.12, 0.05, 0.05], handL: [0.24, 0.5, 0.22], handR: [-0.2, 0.36, 0.2] }));
}
/** boy with drapery and a cornucopia of grapes on his left arm */
function knabeTraube(s: Sculpt) {
  s.tone = GREY;
  s.nearTris = 20000;
  s.farTris = 900;
  s.slab([0, 0.05, 0], [1.25, 0.1, 0.8], 0.02);
  s.at({ pos: [-0.06, 0.1, 0.04], scale: ENGEL }, () => {
    putto(s, { wings: false, hair: 'curly', head: { yaw: 34, pitch: -4 }, side: 6, footL: [0.13, 0.05, 0.02], footR: [-0.1, 0.05, 0.08], handL: [0.32, 0.72, 0.16], elbowL: [1, -0.5, -0.1], handR: [0.18, 0.78, 0.24], elbowR: [-0.8, -0.5, 0.3] });
    s.piece(() => {
      s.tube([[0.16, 0.12, 0.1], [0.32, 0.34, 0.14], [0.36, 0.6, 0.14], [0.36, 0.78, 0.14]], [0.03, 0.06, 0.1, 0.13], { k: 0.01, folds: { n: 9, amp: 0.012, twist: 3 } });
      for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.16 * Math.sqrt(1 - i / 30); s.ball([0.36 + Math.cos(a) * q, 0.84 + i * 0.009, 0.14 + Math.sin(a) * q], 0.044, { k: 0.004 }); }
      for (let i = 0; i < 16; i++) { const a = i * 2.4, t = i / 16; s.ball([0.42 + Math.cos(a) * 0.06 * (1 - t), 0.74 - t * 0.26, 0.22 + Math.sin(a) * 0.05 * (1 - t)], 0.036, { k: 0.004 }); }
      drape(s, [[[-0.22, 0.74, 0.02], [-0.1, 0.76, -0.12], [0.1, 0.76, -0.14]], [[-0.34, 0.44, 0.06], [-0.24, 0.42, -0.12], [0.05, 0.4, -0.18]], [[-0.46, 0.06, 0.14], [-0.36, 0.06, -0.12], [0, 0.04, -0.2]]], { folds: 7, amp: 0.045, top: 0.4, seed: 5, hem: 0.03, clear: false });
    }, 0.036);
  });
}

// ---- terrace wall
const NICHE = { y: 2.86, scale: 1.17 };
const stone = (s: Sculpt) => { s.tone = 'marbleGrey'; s.nearTris = 15000; s.farTris = 700; };
const stuetze = (s: Sculpt, x: number, h: number) => s.tube([[x, 0, -0.08], [x * 1.04, h * 0.5, -0.06], [x, h, -0.02]], [0.1, 0.075, 0.09], { k: 0.02, bump: { size: 0.09, amp: 0.012, long: 2 } });
function krug(s: Sculpt, p: V3) {
  s.at({ pos: p }, () => turned(s, [[0.05, 0], [0.06, 0.02], [0.13, 0.16], [0.12, 0.25], [0.05, 0.31], [0.05, 0.36], [0.075, 0.38]]));
}
function flussFrau(s: Sculpt) {
  stone(s);
  lady(s, 0.05, 1, { head: { yaw: -16, pitch: 8 }, handL: [0.24, 1.16, 0.2], elbowL: [1, -0.6, -0.1], handR: [-0.3, 0.84, 0.16], elbowR: [-1, 0, -0.4] }, { seed: 2 }, () => { stuetze(s, -0.32, 0.5); krug(s, [-0.33, 0.46, 0.04]); });
}
function flussSinnend(s: Sculpt) {
  stone(s);
  lady(s, 0.05, -1, { head: { yaw: 18, pitch: 14, tilt: 8 }, handR: [-0.02, 1.36, 0.22], elbowR: [-0.7, -0.8, 0.2], handL: [0.06, 1.04, 0.24], elbowL: [1, -0.4, 0] }, { seed: 5 }, () => stuetze(s, 0.32, 0.62));
}
function flussKnabe(s: Sculpt) {
  stone(s);
  figure(s, 0.05, {
    dress: 'nude', muscle: 0.5, girth: 0.9, hair: 'curly', headScale: 1.12, head: { yaw: 20, pitch: 10 }, side: -6, footR: [-0.1, 0.07, 0], footL: [0.18, 0.07, 0.12],
    handR: [-0.3, 0.86, 0.12], elbowR: [-1, 0, -0.4], handL: [0.26, 1.14, 0.24], elbowL: [1, -0.6, 0],
  }, ({ j }) => {
    s.detail(() => drape(s, [
      [[-0.2, 1.0, 0.1], [0, 0.92, 0.16], [0.2, 0.98, 0.1], [0.24, 1.02, -0.04]],
      [[-0.22, 0.84, 0.14], [0, 0.74, 0.2], [0.24, 0.78, 0.14], [0.32, 0.8, -0.04]],
      [[-0.22, 0.66, 0.14], [0.02, 0.56, 0.2], [0.28, 0.42, 0.14], [0.36, 0.3, -0.04]],
    ], { folds: 7, amp: 0.04, top: 0.5, seed: 4, hem: 0.03 }), 0.04, 0.8);
    stuetze(s, -0.32, 0.6);
    krug(s, add(j.gripL, [0, -0.1, 0.02]));
  });
}

/** Dürer's hare, 1.2 m at the back, facing +z */
function hase(s: Sculpt) {
  const m = '#3fae86', dark = '#2c7d61';
  s.nearTris = 22000;
  s.farTris = 1500;
  const fur = { size: 0.075, amp: 0.012, long: 2.6 };
  s.piece(() => {
    for (const e of SIDES) s.tube([[e * 0.12, 0.52, -0.95], [e * 0.16, 0.66, -0.55], [e * 0.2, 0.58, 0], [e * 0.2, 0.56, 0.3]], [0.42, 0.56, 0.5, 0.42], { m, k: 0.08, bump: fur });
    s.ell([0, 0.64, 0.32], [0.58, 0.56, 0.4], { m, k: 0.1 });
    for (const e of SIDES) {
      s.ell([e * 0.5, 0.42, -0.6], [0.26, 0.42, 0.52], { m, k: 0.06 });
      s.tube([[e * 0.56, 0.12, -0.75], [e * 0.6, 0.09, -0.3], [e * 0.58, 0.08, -0.02]], [0.12, 0.1, 0.085], { m, k: 0.03 });
      s.tube([[e * 0.25, 0.4, 0.36], [e * 0.24, 0.14, 0.56], [e * 0.2, 0.09, 0.84]], [0.16, 0.12, 0.095], { m, k: 0.04 });
      for (let i = -1; i <= 1; i++) s.tube([[e * 0.2 + i * 0.05, 0.085, 0.84], [e * 0.2 + i * 0.06, 0.06, 0.95]], [0.045, 0.036], { m, k: 0.008 });
    }
    s.ball([0, 0.36, -1.38], 0.16, { m, k: 0.05, bump: fur });
    // ruff
    for (let i = 0; i < 54; i++) {
      const q = i % 27, t = -1.8 + (3.6 * q) / 26 + (i > 26 ? 0.07 : 0), low = i > 26 ? 0.3 : 0, r = (q % 2 ? 0.52 : 0.46) + low * 0.25;
      s.tube([[Math.sin(t) * r * 0.75, 1.02 - low, 0.36 + Math.cos(t) * 0.22], [Math.sin(t) * r, 0.78 - low, 0.36 + Math.cos(t) * 0.36], [Math.sin(t + 0.05) * r * 0.98, 0.5 - low + (q % 3) * 0.05, 0.34 + Math.cos(t) * 0.36]], [0.05, 0.055, 0.012], { m, k: 0.03 });
    }
  }, 0.034);
  // head bent a little, ears wide and upright
  s.at({ pos: [0, 1.2, 0.52], rx: 8, scale: 1.32 }, () => s.piece(() => {
    s.tube([[0, -0.2, -0.2], [0, 0.04, -0.06], [0, 0.02, 0.12], [0, -0.1, 0.3]], [0.26, 0.29, 0.24, 0.15], { m, k: 0.05, bump: { size: 0.05, amp: 0.006, long: 2.4 } });
    s.tube([[0, 0.24, -0.02], [0, 0.17, 0.18], [0, 0.0, 0.38]], [0.1, 0.095, 0.075], { m, k: 0.05 });
    for (const e of SIDES) {
      s.ell([e * 0.2, 0.1, 0.12], [0.075, 0.085, 0.09], { m, k: 0.03 });
      s.ell([e * 0.235, 0.1, 0.15], [0.035, 0.05, 0.055], { m: dark, k: 0.004 });
      s.tube([[e * 0.15, 0.17, 0.2], [e * 0.22, 0.2, 0.12], [e * 0.23, 0.15, 0.03]], [0.02, 0.026, 0.016], { m, k: 0.01 });
      s.ell([e * 0.09, -0.1, 0.36], [0.1, 0.085, 0.09], { m, k: 0.02 });
      s.ell([e * 0.04, -0.005, 0.455], [0.022, 0.014, 0.02], { m: dark, k: 0.004, rz: e * 30 });
    }
    s.tube([[-0.05, 0.02, 0.43], [0, 0.0, 0.46], [0.05, 0.02, 0.43]], 0.028, { m, k: 0.01 });
    s.tube([[0, -0.03, 0.46], [0, -0.12, 0.45]], 0.01, { m: dark, k: 0.003 });
    s.ell([0, -0.2, 0.3], [0.09, 0.06, 0.1], { m, k: 0.02 });
    for (const e of SIDES) {
      const w = [0.09, 0.19, 0.24, 0.2, 0.1, 0.02], h = [0.16, 0.32, 0.52, 0.72, 0.88, 0.96];
      const out = e < 0 ? 0.78 : 0.24, turn = e < 0 ? 0.55 : -0.25;
      const c = h.map((y, i): V3 => [e * (0.12 + out * (y - 0.18) * (1 - (y - 0.18) * 0.25)), y, -0.12 - 0.12 * (i / 5)]);
      s.sheet(c.map((p, i) => [-1, -0.5, 0, 0.5, 1].map((u): V3 => [p[0] + u * w[i], p[1] - Math.abs(u) * 0.03, p[2] + (u * u - 0.7) * w[i] * 0.55 + u * w[i] * turn])), 0.04, { m, k: 0.03 });
      s.sheet(c.slice(1, 5).map((p, i) => [-0.62, 0, 0.62].map((u): V3 => [p[0] + u * w[i + 1], p[1], p[2] + (u * u - 0.62) * w[i + 1] * 0.55 + u * w[i + 1] * turn + 0.022])), 0.014, { m: dark, k: 0.02 });
    }
  }, 0.026));
}

const place = (x: number, z: number) => ({ x, z, ...ATTIC });
const attic = { place: 'Albertina', artist: 'unknown', year: '19th c.', photo: 'albertina', fixed: true };
const niche = { place: 'Albrechtsrampe', artist: 'Johann Meixner', year: '1869', photo: 'danubius', fixed: true };

export default works(
  { ...attic, id: 'albertina-wappen', name: 'Crowned arms with Apollo and Minerva', about: 'Two oval shields under a crowned canopy on the attic of the terrace front.', ...place(-169.53, 137.32), build: wappen },
  { ...attic, id: 'albertina-lesende', name: 'Muse with tablet', about: 'Attic figure of the terrace front.', ...place(-174.2, 131.05), build: lesende },
  { ...attic, id: 'albertina-posaune', name: 'Muse with trumpet', about: 'Attic figure of the terrace front.', ...place(-164.87, 143.59), build: posaune },
  { ...attic, id: 'albertina-knabe-rolle', name: 'Winged boy with scroll', about: 'Attic figure of the terrace front.', ...place(-177.1, 127.32), build: knabeRolle },
  { ...attic, id: 'albertina-knabe-traube', name: 'Boy with cornucopia', about: 'Attic figure of the terrace front.', ...place(-162.12, 147.44), build: knabeTraube },
  { ...niche, id: 'albertina-fluss-frau', name: 'River maiden with jug', about: 'One of the marble rivers in the niches beside the Danubius fountain.', ...NICHE, ...many([{ x: -123.43, z: 208.86, facing: 181.7, ...NICHE }, { x: -101.65, z: 198.58, facing: 107.7, ...NICHE }]), build: flussFrau },
  { ...niche, id: 'albertina-fluss-sinnend', name: 'Pensive river maiden', about: 'One of the marble rivers in the niches beside the Danubius fountain.', ...many([{ x: -120.08, z: 208.96, facing: 181.7, ...NICHE }, { x: -100.57, z: 195.21, facing: 107.7, ...NICHE }]), build: flussSinnend },
  { ...niche, id: 'albertina-fluss-knabe', name: 'River youth with jug', about: 'One of the marble rivers in the niches beside the Danubius fountain.', ...many([{ x: -116.73, z: 209.06, facing: 181.7, ...NICHE }, { x: -99.5, z: 191.84, facing: 107.7, ...NICHE }]), build: flussKnabe },
  { id: 'bitzinger-hase', name: 'Green hare', place: 'Würstelstand Bitzinger', artist: 'after Albrecht Dürer', year: '21st c.', about: 'Enlarged hare after Dürer’s watercolour in the Albertina, on the roof of the sausage stand.', photo: 'bitzinger', fixed: true, x: -110.73, z: 223.01, y: 4.02, facing: 70.1, build: hase },
);
