import { add, mul, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import { putto, type HumanOpt } from '../lib/figure.ts';
import { crag } from '../lib/animals.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { acanthus, banner, bowCrown, cartouche, collar, curl, festoon, figure, flip, gun, kuerass, lady, loincloth, many, mascaron, oval, place, reclining, roll, SIDES, turned, type Fig, type Side } from './palace-lib.ts';

/** Building sculpture of the Palais Daun-Kinsky, after "Fassade Palais Daun-Kinsky 01/02" and "Kinsky z01" on Commons. */
const F = place([-412.95, -608.64], [-424.62, -636.32]);
const MID = 15.1;
const OUT = 0.5;
const TONE = '#e9e6de';

/** giant beside the gate, both feet on a rock; the left one lifts one arm over his head, the right one both */
function giant(s: Sculpt, sg: Side) {
  s.tone = TONE;
  s.nearTris = 48000;
  s.farTris = 2600;
  const pose: HumanOpt = sg < 0
    ? { side: -7, twist: 10, lean: 9, head: { yaw: 28, pitch: 24, tilt: 8 }, handL: [-0.03, 1.79, -0.05], elbowL: [1, 0.35, 0.15], handR: [-0.2, 1.02, -0.14], elbowR: [-1, -0.1, -0.3], footL: [0.02, 0.2, 0.26], kneeL: [0.25, 0.2, 1], footR: [-0.14, 0.14, -0.02], kneeR: [-0.3, 0, 1] }
    : { side: 7, twist: -10, lean: 9, head: { yaw: -30, pitch: 24, tilt: -8 }, handL: [0.05, 1.79, -0.08], elbowL: [1, 0.3, 0.15], handR: [-0.13, 1.78, -0.05], elbowR: [-1, 0.35, 0.2], footR: [0.02, 0.2, 0.28], kneeR: [-0.35, 0.2, 1], footL: [0.2, 0.14, -0.02], kneeL: [0.35, 0, 1] };
  s.at({ scale: 1.19 }, () => figure(s, 0.034, { dress: 'nude', muscle: 1.6, girth: 1.12, headScale: 1.1, hair: 'curly', beard: 'curly', age: 0.5, traits: { brow: 0.8 }, ...pose }, (c) => {
    loincloth(c, sg > 0 ? 1 : -1, 0.034, sg > 0 ? 4 : 7, sg > 0 ? 0.1 : 0.02);
    crag(s, [0, 0.03, 0.06], [0.33, 0.12, 0.3], { seed: 3 + sg });
    crag(s, [sg * -0.04, 0.09, 0.2], [0.2, 0.09, 0.15], { seed: 6 + sg });
    if (sg < 0) s.detail(() => drape(s, [
      [[-0.3, 1.36, -0.12], [-0.22, 1.42, -0.16], [-0.1, 1.44, -0.17]],
      [[-0.36, 1.05, -0.08], [-0.28, 1.05, -0.2], [-0.12, 1.05, -0.2]],
      [[-0.32, 0.72, -0.02], [-0.3, 0.68, -0.18], [-0.12, 0.7, -0.22]],
    ], { folds: 5, amp: 0.05, top: 0.6, seed: 5, thick: 0.03 }), 0.028, 0.8);
  }));
}

/** arms of the counts Kinsky, three wolf's teeth, with the collar of the Golden Fleece, a prince's crown and two boys */
function arms(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 60000;
  s.farTris = 4000;
  s.at({ pos: [0, 0.14, 0], scale: 1.22 }, () => cartouche(s, 0.026, () => {
    for (let i = -8; i <= 8; i++) { const x = i * 0.036, h = 0.36 * Math.sqrt(1 - (x / 0.34) ** 2); s.tube([[x, 0.5 - h, 0.135], [x, 0.5, 0.168 - x * x * 0.4], [x, 0.5 + h, 0.135]], 0.007, { k: 0.004 }); }
    for (const y of [0.7, 0.52, 0.34]) s.tube([[0.31, y - 0.05, 0.1], [0.2, y - 0.055, 0.13], [0.06, y - 0.01, 0.15], [-0.1, y + 0.085, 0.16]], [0.092, 0.076, 0.046, 0.008], { k: 0.004, squash: [[0, 0, 1], 0.7] });
  }));
  s.piece(() => {
    const c = oval([0, 0.72, 0.24], 0.44, 0.62, 0.46, 1.04);
    collar(s, [...c].reverse(), 0.07);
    s.tube([[0, 0.1, 0.27], [0, 0.03, 0.28], [0.03, -0.07, 0.27]], [0.03, 0.045, 0.02], { m: 'gold', k: 0.006 });
  }, 0.018);
  s.at({ pos: [0, 1.4, 0.1] }, () => s.piece(() => {
    bowCrown(s, 0.23, undefined);
    s.ell([0, 0.17, 0], [0.2, 0.17, 0.19], { k: 0.004 });
    for (const e of SIDES) s.ell([e * 0.13, 0.19, 0], [0.15, 0.14, 0.16], { k: 0.004 });
  }, 0.018));
  for (const e of SIDES) {
    s.piece(() => {
      const v = [[e * 0.62, 1.02, 0], [e * 0.86, 0.98, 0.06], [e * 1.12, 0.8, 0.08], [e * 1.24, 0.6, 0.06]] as V3[];
      s.tube(v, [0.1, 0.12, 0.12, 0.09], { k: 0.02 });
      roll(s, [e * 1.1, 0.5, 0.08], 0.16, e > 0 ? 0.05 : 0.45, -e * 1.3, 0.05);
      acanthus(s, [[e * 0.75, 0.9, 0.1], [e * 0.9, 0.78, 0.16], [e * 0.98, 0.6, 0.12]], 0.16);
    }, 0.03);
    s.at({ pos: [e * 0.92, 0.72, 0.16], ry: e * 12, scale: 0.72 }, () => {
      const out = e > 0 ? { handL: [0.3, 1.42, 0.18] as V3, elbowL: [1, 0.2, 0.1] as V3, handR: [-0.36, 1.0, 0.12] as V3, elbowR: [-1, 0, 0] as V3 } : { handR: [-0.18, 0.62, 0.4] as V3, elbowR: [-1, 0, 0.2] as V3, handL: [0.36, 0.9, 0.12] as V3, elbowL: [1, 0, 0] as V3 };
      putto(s, { wings: false, pelvis: [0, 0.6, 0], lean: 5, side: -e * 8, head: { yaw: -e * 20, pitch: 6 }, footL: [e > 0 ? 0.3 : 0.05, 0.2, 0.34], footR: [e > 0 ? -0.05 : -0.42, e > 0 ? 0.12 : 0.02, 0.32], kneeL: [0.3, 0.5, 1], kneeR: [-0.3, 0.5, 1], ...out });
      s.piece(() => drape(s, flip(e, [[[-0.2, 0.62, 0.12], [0.02, 0.68, 0.2], [0.22, 0.64, 0.12]], [[-0.24, 0.5, 0.2], [0.04, 0.5, 0.3], [0.3, 0.44, 0.18]], [[-0.2, 0.32, 0.14], [0.06, 0.26, 0.24], [0.36, 0.16, 0.12]]]), { folds: 6, amp: 0.05, top: 0.5, seed: 3 + e, clear: false, thick: 0.035 }), 0.026);
    });
  }
}

/** women on the half gables: the left one with her arms folded on the breast, the right one helmeted with a bundle of rods */
function gableWoman(s: Sculpt, sg: Side) {
  s.tone = TONE;
  s.nearTris = 45000;
  s.farTris = 2600;
  const o: HumanOpt = sg < 0
    ? { hair: 'long', head: { yaw: 40, pitch: -14 }, handL: [-0.02, 0.72, 0.26], elbowL: [0.6, -0.8, 0.2], handR: [0.1, 0.66, 0.26], elbowR: [-0.8, -0.6, 0.2] }
    : { hat: 'helmet', hair: 'long', head: { yaw: -30, pitch: -8 }, handR: [-0.66, 0.42, 0.24], elbowR: [-0.4, -0.6, -0.3], palmR: { palm: [0, -1, 0.2], curl: 0.2 }, handL: [0.42, 0.66, 0.24], elbowL: [0.6, -0.7, 0], holdL: [0.12, 1, 0] };
  s.at({ scale: 1.12 }, () => reclining(s, 0.034, sg, o, ({ j }) => {
    if (sg > 0) s.detail(() => {
      const p = (t: number) => add(j.gripL, mul([0.12, 1, 0.02], t));
      for (let i = 0; i < 7; i++) { const a = i * 1.05, r = i ? 0.05 : 0, d: V3 = [Math.cos(a) * r, 0, Math.sin(a) * r]; s.tube([add(p(-0.34), d), add(p(0.42), d)], 0.028, { k: 0.004 }); }
      for (const t of [-0.22, 0.12, 0.34]) s.ring(p(t), 0.074, 0.014, [0.12, 1, 0.02], { k: 0.004 });
    }, 0.024);
    s.ell([0, 0.02, 0], [0.42, 0.16, 0.28], { k: 0.05 });
  }));
}

type Attic = { o: HumanOpt; extra?: (c: Fig) => void };
const sword = (c: Fig, at: V3, dir: V3) => c.s.detail(() => {
  const s = c.s, p = (t: number) => add(at, mul(dir, t));
  s.tube([p(-0.09), p(0.05)], 0.02, { k: 0.004 });
  s.ball(p(-0.11), 0.03, { k: 0.004 });
  s.tube([add(p(0.06), [-0.09, 0, 0]), add(p(0.06), [0.09, 0, 0])], 0.018, { k: 0.004 });
  s.tube([p(0.07), p(0.62)], [0.026, 0.02], { k: 0.004 });
}, 0.026);

/** gods and heroes on the attic, from the left */
const ATTIC: Array<Attic | 'lady'> = [
  { o: { dress: 'cuirass', hat: 'helmet', side: 6, head: { yaw: -20, pitch: -6 }, handR: [-0.42, 1.62, 0.16], elbowR: [-1, -0.4, 0], fistR: true, handL: [0.24, 0.98, 0.12], elbowL: [1, 0, -0.4], cloak: { hem: 0.35, side: 'left', clasp: 'right' } }, extra: (c) => sword(c, [0.27, 0.98, 0.1], [0.12, -0.96, -0.24]) },
  'lady',
  { o: { dress: 'cuirass', hair: 'curly', beard: 'full', side: -6, head: { yaw: 16 }, handL: [0.3, 1.06, 0.05], elbowL: [1, 0, -0.5], handR: [-0.3, 1.0, 0.14], elbowR: [-1, 0, -0.3], cloak: { hem: 0.1, wide: 0.34, clasp: 'cord' } } },
  { o: { dress: 'cuirass', hat: 'helmet', side: 5, head: { yaw: 18, pitch: -4 }, handL: [0.2, 1.02, 0.2], elbowL: [1, 0, -0.1], handR: [-0.24, 1.0, 0.18], elbowR: [-1, 0, -0.1], cloak: { hem: 0.08, wide: 0.4, clasp: 'cord' } } },
  { o: { dress: 'robe', hat: 'helmet', side: -5, head: { yaw: -14, pitch: -4 }, handR: [-0.24, 1.4, 0.2], elbowR: [-1, -0.7, 0], handL: [0.26, 0.96, 0.12], elbowL: [1, 0, -0.3], cloak: { hem: 0.12, side: 'left' } } },
  { o: { dress: 'cuirass', hat: 'helmet', side: 5, head: { yaw: -24 }, handL: [-0.06, 1.24, 0.22], elbowL: [1, -0.2, 0.3], handR: [0.08, 1.16, 0.2], elbowR: [-1, -0.2, 0.3], footL: [0.16, 0.07, 0.08], cloak: { hem: 0.3 } } },
];
const ATTIC_AT: Array<[number, number, number]> = [[0.75, 21.1, -0.35], [8.6, 21.45, 0.15], [13, 21.45, 0.15], [17.25, 21.45, 0.15], [21.55, 21.45, 0.15], [29.3, 21.1, -0.35]];
function hero(s: Sculpt, a: Attic | 'lady') {
  s.tone = TONE;
  s.nearTris = 26000;
  s.farTris = 1500;
  s.at({ pos: [0, 0.12, 0], scale: 1.12 }, () => {
    s.block([0, -0.05, 0.02], [0.56, 0.1, 0.5]);
    if (a === 'lady') return lady(s, 0.046, 1, { hair: 'long', head: { yaw: 20, pitch: -6 }, handR: [-0.06, 1.24, 0.22], elbowR: [-1, -0.4, 0.1], handL: [0.46, 1.18, 0.2], elbowL: [1, -0.5, -0.1] }, { fly: 0.5, seed: 4 });
    figure(s, 0.046, { headScale: 1.1, girth: 1.08, footR: [-0.12, 0.07, 0.12], footL: [0.1, 0.07, -0.04], toes: 14, ...a.o }, (c) => {
      s.tube([[0.2, 0, -0.18], [0.18, 0.4, -0.16]], [0.12, 0.09], { k: 0.02 });
      a.extra?.(c);
    });
  });
}

/** trophy of armour, flags and guns between two nude captives; the left one bears a crown */
function trophy(s: Sculpt, crowned: boolean) {
  s.tone = TONE;
  s.nearTris = 80000;
  s.farTris = 4500;
  s.at({ pos: [0, 0.1, -0.05], scale: 0.86 }, () => {
    kuerass(s);
    if (crowned) s.at({ pos: [0, 2.5, 0] }, () => s.piece(() => bowCrown(s, 0.2, undefined, TONE), 0.028));
  });
  s.piece(() => {
    s.ell([0, 0.16, 0], [1.05, 0.28, 0.34], { k: 0.04 });
    for (const e of SIDES) {
      banner(s, [e * 0.2, 0.5, -0.2], [e * 1.1, 1.75, -0.22], 0.7, 4 + e);
      banner(s, [e * 0.15, 0.6, -0.26], [e * 0.72, 2.02, -0.28], 0.6, 8 + e);
      gun(s, [e * 0.45, 0.22, 0.05], [e * 1.2, 0.36, 0.3], 0.1);
      s.ell([e * 0.42, 0.42, 0.28], [0.26, 0.34, 0.09], { k: 0.01, rz: e * 24 });
      s.tube(oval([e * 0.42, 0.42, 0.33], 0.2, 0.27, 0, 1, 18), 0.022, { k: 0.006 });
    }
  }, 0.04);
  for (const e of SIDES) s.at({ pos: [e * 0.92, 0.28, 0.02], ry: e * 28, scale: 0.72 }, () => figure(s, 0.036, {
    dress: 'nude', muscle: 1.2, hair: 'curly', headScale: 1.1, pelvis: [0, 0.28, 0], lean: 12, side: -e * 8, head: { yaw: -e * 40, pitch: -10 },
    footL: [e > 0 ? 0.62 : 0.3, 0.02, 0.3], footR: [e > 0 ? -0.3 : -0.62, 0.02, 0.3], kneeL: [0.4, 1, 0.8], kneeR: [-0.4, 1, 0.8],
    handL: e > 0 ? [0.36, 0.42, 0.2] : [0.42, 0.95, 0.12], handR: e > 0 ? [-0.42, 0.95, 0.12] : [-0.36, 0.42, 0.2],
  }, (c) => s.detail(() => drape(s, [[[-0.2, 0.4, 0.1], [0, 0.42, 0.18], [0.2, 0.4, 0.1]], [[-0.26, 0.25, 0.18], [0, 0.22, 0.3], [0.26, 0.25, 0.18]], [[-0.3, 0.05, 0.16], [0, 0.03, 0.28], [0.3, 0.05, 0.16]]], { folds: 7, amp: 0.05, top: 0.5, seed: 4 + e, thick: 0.03 }), 0.03, 0.8)));
}

/** grotesque mask under a shell, between scrolls: over the windows of the main floor */
function windowMask(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 9000;
  s.farTris = 300;
  s.piece(() => {
    mascaron(s, [0, 0, 0.02], 0.2);
    for (const e of SIDES) {
      s.tube([[e * 0.2, -0.05, 0.04], [e * 0.34, -0.12, 0.05], [e * 0.52, -0.02, 0.05], ...curl([e * 0.62, 0.02, 0.05], 0.1, e > 0 ? 0.5 : 0, -e * 1.3, 10)], [0.022, 0.026, 0.03, ...Array(11).fill(0.026)], { k: 0.01 });
      s.tube(curl([e * 0.3, 0.12, 0.04], 0.07, e > 0 ? 0.6 : 0.9, e * 1), 0.018, { k: 0.008 });
    }
  }, 0.02);
}

/** trophy of arms in relief under the hoods of the second floor */
function windowArms(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 9000;
  s.farTris = 300;
  s.piece(() => {
    for (const e of SIDES) {
      s.tube([[e * 0.08, 0, 0.02], [e * 0.62, 0.22, 0.03]], [0.026, 0.022], { k: 0.006 });
      s.tube([[e * 0.56, 0.2, 0.03], [e * 0.7, 0.26, 0.03]], [0.05, 0.012], { k: 0.004 });
      s.tube([[e * 0.06, 0.04, 0.02], [e * 0.6, 0.04, 0.03]], [0.026, 0.03], { k: 0.006 });
      s.ell([e * 0.3, 0.1, 0.04], [0.16, 0.1, 0.05], { k: 0.008, rz: e * 26 });
      s.ring([e * 0.3, 0.1, 0.075], 0.07, 0.014, [0, 0, 1], { k: 0.004 });
      drape(s, flip(e, [[[0.12, 0.3, 0.02], [0.3, 0.34, 0.03], [0.44, 0.3, 0.02]], [[0.16, 0.2, 0.03], [0.32, 0.22, 0.05], [0.52, 0.18, 0.02]]]), { folds: 5, amp: 0.02, seed: 4 + e, clear: false, thick: 0.02 });
    }
    // helmet with plume
    s.ell([0, 0.2, 0.08], [0.13, 0.13, 0.12], { k: 0.008 });
    s.ell([0.05, 0.14, 0.18], [0.07, 0.07, 0.05], { cut: true, k: 0.004 });
    s.tube([[-0.13, 0.14, 0.12], [0.02, 0.18, 0.21], [0.13, 0.15, 0.12]], 0.018, { k: 0.004 });
    s.tube([[0.04, 0.32, 0.1], [-0.05, 0.42, 0.09], [-0.17, 0.36, 0.07], [-0.21, 0.22, 0.05]], [0.03, 0.055, 0.05, 0.015], { k: 0.008, wrinkle: { n: 9, amp: 0.008 } });
  }, 0.018);
}

/** gaping mask on the end blocks of the attic */
function gaper(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 8000;
  s.farTris = 400;
  s.piece(() => { mascaron(s, [0, 0, 0], 0.27); s.ell([0, -0.13, 0.2], [0.07, 0.06, 0.08], { cut: true, k: 0.01 }); }, 0.022);
}

/** trophies of arms between the triglyphs, acanthus scrolls over the arch and helmets beside it; the origin lies over the middle of the gate */
function gateReliefs(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 42000;
  s.farTris = 1100;
  const at = (x: number, y: number, z: number, build: () => void) => s.at({ pos: [x, y, z] }, () => s.piece(build, 0.014));
  const [y, z] = [0.92, 0.64];
  // palette with brushes
  at(-1.49, y, z, () => {
    s.ell([0, 0, 0.01], [0.19, 0.15, 0.04], { k: 0.004, rz: -20 });
    s.ell([0.07, -0.05, 0.04], [0.035, 0.03, 0.06], { cut: true, k: 0.004 });
    for (const a of [-0.5, -0.2, 0.1]) s.tube([[0.08 + a * 0.05, -0.04, 0.05], [-0.16 + a * 0.1, 0.18 + a * 0.12, 0.05]], [0.01, 0.016], { k: 0.003 });
  });
  // lute over crossed flutes
  at(-0.745, y, z, () => {
    s.ell([-0.03, -0.03, 0.02], [0.13, 0.1, 0.06], { k: 0.004, rz: 35 });
    s.ball([-0.02, -0.02, 0.08], 0.03, { k: 0.003 });
    s.tube([[0.06, 0.04, 0.05], [0.2, 0.16, 0.04]], [0.024, 0.018], { k: 0.004 });
    s.tube([[0.18, 0.14, 0.04], [0.19, 0.2, 0.05]], 0.018, { k: 0.004 });
    s.tube([[-0.21, 0.13, 0.02], [0.2, -0.15, 0.02]], [0.014, 0.022], { k: 0.003 });
    s.tube([[-0.22, -0.02, 0.02], [0.19, -0.05, 0.02]], [0.014, 0.02], { k: 0.003 });
  });
  // quiver-like bundle behind a fluted shield
  at(0, y, z, () => {
    for (const e of SIDES) s.tube([[e * -0.12, -0.17, 0.01], [e * 0.14, 0.2, 0.01]], 0.02, { k: 0.004 });
    s.ell([0, 0, 0.02], [0.15, 0.16, 0.05], { k: 0.004 });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; s.tube([[0, 0, 0.075], [Math.sin(a) * 0.13, Math.cos(a) * 0.14, 0.05]], [0.006, 0.014], { k: 0.003 }); }
    s.ball([0, 0, 0.07], 0.035, { k: 0.004 });
  });
  // round shield with a head, flags behind
  at(0.745, y, z, () => {
    for (const e of SIDES) { s.tube([[e * 0.08, -0.12, 0.01], [e * 0.2, 0.18, 0.02]], [0.012, 0.012], { k: 0.003 }); s.ell([e * 0.16, 0.13, 0.02], [0.05, 0.07, 0.025], { k: 0.006, rz: -e * 24 }); }
    s.ell([0, 0, 0.02], [0.16, 0.16, 0.045], { k: 0.004 });
    s.ring([0, 0, 0.05], 0.125, 0.014, [0, 0, 1], { k: 0.004 });
    mascaron(s, [0, 0, 0.05], 0.062);
  });
  // gauntlet and coronet
  at(1.49, y, z, () => {
    s.ell([0, -0.08, 0.02], [0.18, 0.055, 0.05], { k: 0.004 });
    for (let i = -3; i <= 3; i++) { s.tube([[i * 0.045, -0.06, 0.05], [i * 0.055, 0.1 - Math.abs(i) * 0.012, 0.04 - Math.abs(i) * 0.006]], [0.02, 0.013], { k: 0.004 }); s.ball([i * 0.056, 0.115 - Math.abs(i) * 0.012, 0.04], 0.02, { k: 0.003 }); }
    s.tube([[-0.2, 0.06, 0.02], [0.2, 0.16, 0.02]], 0.014, { k: 0.003 });
  });
  // round shield and helmet between the supports
  s.at({ pos: [-2.83, y, z + 0.52], ry: -42 }, () => s.piece(() => {
    s.ell([0, 0, 0], [0.17, 0.18, 0.05], { k: 0.004 });
    s.ring([0, 0, 0.03], 0.13, 0.014, [0, 0, 1], { k: 0.004 });
    s.ball([0, 0, 0.045], 0.05, { k: 0.01 });
    for (let i = 0; i < 9; i++) { const a = i * 0.7; s.ball([Math.sin(a) * 0.09, Math.cos(a) * 0.09, 0.05], 0.016, { k: 0.004 }); }
  }, 0.014));
  const helmet = () => {
    s.ell([0, 0.02, 0.02], [0.12, 0.13, 0.08], { k: 0.004 });
    s.ell([0.08, -0.02, 0.08], [0.06, 0.05, 0.05], { cut: true, k: 0.004 });
    s.tube([[-0.11, -0.03, 0.06], [0.02, 0.02, 0.1], [0.13, 0.01, 0.07]], 0.014, { k: 0.004 });
    s.tube([[-0.12, -0.09, 0.04], [0, -0.13, 0.07], [0.11, -0.11, 0.05]], [0.026, 0.034, 0.02], { k: 0.006 });
    s.tube([[0.07, 0.15, 0.05], [-0.04, 0.21, 0.05], [-0.15, 0.14, 0.03], [-0.19, 0, 0.02]], [0.022, 0.045, 0.045, 0.012], { k: 0.008, wrinkle: { n: 9, amp: 0.006 } });
  };
  s.at({ pos: [2.83, y, z + 0.52], ry: 42 }, () => s.piece(helmet, 0.014));
  // spandrels: helmet over crossed arms
  for (const e of SIDES) s.at({ pos: [e * 1.5, -0.02, 0.02], scale: 1.35, rz: -e * 16 }, () => s.piece(() => {
    helmet();
    for (const [a, b] of [[-0.2, 0.24], [0.02, 0.3]]) s.tube([[-e * 0.02, -0.06, 0.02], [e * a, -0.34, 0.02], [e * a * 1.1, -0.42, 0.02]], [0.02, 0.026, b * 0.05], { k: 0.004 });
    s.ell([e * 0.12, -0.2, 0.02], [0.09, 0.12, 0.035], { k: 0.005, rz: e * 20 });
  }, 0.019));
  // scrolls along the crown of the arch, rolled blocks in the middle
  s.piece(() => {
    const p = (a: number, r: number, d = 0.36): V3 => [Math.sin(a) * r, Math.cos(a) * r - 1.63, d];
    s.slab([0, 0.17, 0.3], [0.24, 0.24, 0.16], 0.03, { k: 0.01 });
    s.ell([0, 0.2, 0.38], [0.1, 0.07, 0.05], { k: 0.01 });
    for (const e of SIDES) {
      s.tube(spline([p(e * 0.07, 1.88), p(e * 0.14, 1.94), p(e * 0.22, 1.9), p(e * 0.33, 1.81), p(e * 0.45, 1.81), p(e * 0.52, 1.87)], 5), Array.from({ length: 26 }, (_, i) => 0.055 - i * 0.0012), { k: 0.012 });
      s.tube(curl(p(e * 0.17, 1.82), 0.09, e > 0 ? 0.2 : 0.3, e * 1.2, 12), 0.024, { k: 0.006 });
      acanthus(s, [p(e * 0.2, 1.84), p(e * 0.33, 1.88), p(e * 0.47, 1.83)], 0.17);
      acanthus(s, [p(e * 0.42, 1.81), p(e * 0.55, 1.86), p(e * 0.68, 1.79)], 0.13);
      s.tube(curl(p(e * 0.52, 1.86), 0.05, e > 0 ? 0.6 : 0.9, -e * 1.1, 10), 0.016, { k: 0.005 });
    }
  }, 0.018);
}

/** vase in two tiers: ribbed bowl, drum with leaves hanging over its lip */
function vase(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 26000;
  s.farTris = 900;
  s.piece(() => {
    turned(s, [[0.26, 0], [0.26, 0.05], [0.2, 0.09], [0.15, 0.16], [0.17, 0.22], [0.27, 0.32], [0.34, 0.45], [0.35, 0.53], [0.3, 0.6], [0.2, 0.65], [0.19, 0.7], [0.22, 0.82], [0.27, 0.94], [0.3, 1], [0.3, 1.05], [0.22, 1.09], [0.2, 1.13], [0.1, 1.18], [0.05, 1.2]]);
    const q = (a: number, r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      s.tube([q(a, 0.19, 0.24), q(a, 0.29, 0.34), q(a, 0.35, 0.46), q(a, 0.345, 0.55)], [0.022, 0.036, 0.046, 0.03], { k: 0.006 });
    }
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) / 16) * Math.PI * 2;
      s.tube([q(a, 0.3, 1.02), q(a, 0.31, 0.95), q(a, 0.27, 0.87)], [0.04, 0.05, 0.012], { k: 0.005 });
    }
    s.ring([0, 0.62, 0], 0.29, 0.025, [0, 1, 0], { k: 0.005 });
    for (let i = 0; i < 3; i++) s.at({ ry: i * 120 }, () => {
      mascaron(s, [0, 0.77, 0.19], 0.085);
      festoon(s, q(0.45, 0.22, 0.82), q(1.65, 0.22, 0.82), 0.08, 0.04);
    });
    s.ball([0, 1.24, 0], 0.055, { k: 0.008 });
  }, 0.02);
}

const base = { place: 'Freyung 4', year: '1713–1719', photo: 'palais-kinsky', fixed: true };
const work = (w: Omit<Work, 'place' | 'year' | 'photo' | 'fixed' | 'artist' | 'about' | 'name'> & { name: string; about?: string; artist?: string }): Work => ({
  artist: 'Workshop of Lucas von Hildebrandt', about: 'Part of the front that Johann Lucas von Hildebrandt built for Count Wirich Philipp von Daun.', ...base, ...w,
});
const AXES = [2.56, 6.54, 10.9, 15.1, 19.35, 23.5, 27.4];
const lie = (x: number) => (x > 7.95 && x < 22.2 ? OUT : 0);

export default works(
  work({ id: 'kinsky-atlas-left', name: 'Atlas at the gate, left', ...F(MID - 2.3, 2.55, 1.3), build: (s) => giant(s, -1) }),
  work({ id: 'kinsky-atlas-right', name: 'Atlas at the gate, right', ...F(MID + 2.3, 2.55, 1.3), build: (s) => giant(s, 1) }),
  work({ id: 'kinsky-gable-left', name: 'Woman on the gate, left', ...F(MID - 2.05, 7.72, 1.05), build: (s) => gableWoman(s, -1) }),
  work({ id: 'kinsky-gable-right', name: 'Woman on the gate, right', ...F(MID + 2.05, 7.72, 1.05), build: (s) => gableWoman(s, 1) }),
  work({ id: 'kinsky-arms', name: 'Arms of the Kinsky', ...F(MID, 9.55, OUT + 0.12), build: arms }),
  ...ATTIC.map((a, i) => work({ id: `kinsky-attic-${i + 1}`, name: `Attic figure ${i + 1}`, ...F(...ATTIC_AT[i]), build: (s) => hero(s, a) })),
  work({ id: 'kinsky-trophy-left', name: 'Trophy, left', ...F(4.55, 21.1, -0.35), build: (s) => trophy(s, true) }),
  work({ id: 'kinsky-trophy-right', name: 'Trophy, right', ...F(25.5, 21.1, -0.35), build: (s) => trophy(s, false) }),
  work({ id: 'kinsky-mask', name: 'Mask over a window', ...many(AXES.filter((x) => x !== MID).map((x) => F(x, 9.85, lie(x) + 0.1))), build: windowMask }),
  work({ id: 'kinsky-window-arms', name: 'Arms over a window', ...many(AXES.map((x) => F(x, 14.95, lie(x) + 0.1))), build: windowArms }),
  work({ id: 'kinsky-gate-reliefs', name: 'Trophies of arms on the gate', ...F(MID, 4.9, OUT + 0.06), build: gateReliefs }),
  work({ id: 'kinsky-vases', name: 'Vase on the gate', ...many([-3.53, 3.53].map((d) => F(MID + d, 7.04, 1.3))), build: vase }),
  work({ id: 'kinsky-gaper', name: 'Mask on the attic', ...many([0.75, 29.3].map((x) => F(x, 20.6, 0.1))), build: gaper }),
);
