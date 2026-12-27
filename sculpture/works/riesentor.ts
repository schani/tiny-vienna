import { lion } from '../lib/animals.ts';
import { drape, type DrapeOpt } from '../lib/drape.ts';
import { human, type HumanOpt } from '../lib/figure.ts';
import { add, lerp, type V3 } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';

/**
 * Carvings of the Riesentor, after "Wien - Riesentor 1" to "11" (Commons) and the engraving in Bermann, 1880.
 * Places are given in the frame of the west front, as in src/geometry/heroes/domWest.ts: x south of the axis, z before the wall, `turn` = degrees toward the south.
 */
const T = (-35 * Math.PI) / 180;
type Spot = { x: number; z: number; y: number; facing: number; scale?: number };
const spot = (x: number, y: number, z: number, turn = 0, scale?: number): Spot => {
  const [u, v] = [-32 - z, 0.8 + x];
  return { x: 219.82 + u * Math.cos(T) + v * Math.sin(T), z: -275.37 - u * Math.sin(T) + v * Math.cos(T), y, facing: (305 - turn + 720) % 360, ...(scale ? { scale } : {}) };
};
/** on the stepped jamb beside shaft i (0 = outermost), o metres before the line of the shafts; s = 1 on the south side */
const jamb = (s: number, i: number, o: number, y: number, scale: number) => {
  const p = Math.hypot(0.235, 0.42);
  return spot(s * (2.42 - 0.235 * i - (0.42 / p) * o), y, 0.85 - 0.42 * i + (0.235 / p) * o, -s * 60.8, scale);
};
const [OLD, BROWN] = ['#a0978a', '#8c8378'];
const base = { place: 'Stephansdom', photo: 'stephansdom-details', fixed: true, series: 'Riesentor', artist: '', year: '13th century' } as const;
const put = (at: Spot[]) => { const [first, ...also] = at; return { ...first, also }; };
const cloth = (s: Sculpt, rails: V3[][], o: DrapeOpt = {}) => drape(s, rails, { thick: 0.04, amp: 0.03, top: 0.35, hem: 0.02, ...o });
const hoopAt = (y: number, a: number, b: number, z = 0.02): V3[] => Array.from({ length: 14 }, (_, i): V3 => { const t = (i / 14) * Math.PI * 2; return [Math.sin(t) * a, y, z + Math.cos(t) * b]; });

/** apostle seen to the waist, leaning over the band of carvings */
const apostle = (id: string, name: string, at: Spot[], pose: HumanOpt, scroll: boolean): Work => ({
  ...base, id, name, about: 'Half-length figure of an apostle at the foot of the arches of the Riesentor.', ...put(at),
  build: (s) => {
    s.tone = OLD;
    s.nearTris = 9000;
    s.farTris = 260;
    s.at({ pos: [0, -0.92, 0] }, () => s.piece(() => {
      const j = human(s, { dress: 'robe', lean: 7, headScale: 1.22, ...pose });
      cloth(s, [
        [add(j.shoulderL, [0, 0.07, 0.06]), add(j.neck, [0, -0.02, -0.1]), add(j.shoulderR, [0, 0.07, 0.06])],
        [add(j.elbowL, [0.06, 0.02, 0.06]), [0, 1.2, -0.24], add(j.elbowR, [-0.06, 0.02, 0.06])],
        [[0.36, 0.86, 0.1], [0, 0.86, -0.26], [-0.36, 0.86, 0.1]],
      ], { folds: 11, amp: 0.035, seed: 4 });
      cloth(s, [[add(j.shoulderR, [0.02, 0.05, 0.1]), add(j.chest, [0, 0.05, 0.17]), add(j.chest, [0.14, -0.08, 0.17])], [[-0.3, 1.1, 0.14], [0, 1.06, 0.23], [0.2, 1.02, 0.22]], [[-0.3, 0.86, 0.15], [0, 0.84, 0.25], [0.26, 0.86, 0.2]]], { folds: 7, amp: 0.035, seed: 7 });
      s.detail(() => {
        if (scroll) {
          const [a, b] = [j.gripL, j.gripR];
          s.sheet([[add(a, [0, 0.09, 0.02]), add(lerp(a, b, 0.5), [0, 0.02, 0.06]), add(b, [0, 0.09, 0.02])], [add(a, [0, -0.09, 0.02]), add(lerp(a, b, 0.5), [0, -0.17, 0.05]), add(b, [0, -0.09, 0.02])]], 0.022);
          for (const p of [a, b]) s.limb(add(p, [0, 0.1, 0.02]), add(p, [0, -0.1, 0.02]), 0.03, 0.03, { k: 0.004 });
        } else {
          s.slab(add(j.handL, [-0.05, 0.1, 0.05]), [0.2, 0.27, 0.07], 0.01, { k: 0.003, rx: -14, ry: -16 });
          s.slab(add(j.handL, [-0.05, 0.1, 0.05]), [0.18, 0.25, 0.085], 0.004, { k: 0.002, rx: -14, ry: -16 });
        }
      }, 0.013);
      s.slab([0, 0.42, 0], [1.6, 1, 1.6], 0, { cut: true });
    }, 0.022));
  },
});

/** small carving in the band over the capitals; authored about a metre long */
const carving = (id: string, name: string, about: string, at: Spot[], build: (s: Sculpt) => void, near = 4200): Work => ({
  ...base, id, name, about, ...put(at),
  build: (s) => { s.tone = OLD; s.nearTris = near; s.farTris = 140; build(s); },
});
/** toes on the forepaws of a beast, whose feet end at z */
const paws = (s: Sculpt, z0: number, z1: number) => { for (const z of [z0, z1]) for (const x of [-1, 1]) for (let i = -1; i <= 1; i++) s.ell([x * 0.17 + i * 0.05, 0.055, z], [0.032, 0.05, 0.07], { k: 0.01 }); };
/** curled strands of a mane and brows over deep eyes */
const locks = (s: Sculpt, h: V3) => {
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + r * 0.26;
      const q = 0.2 + r * 0.05;
      const c = add(h, [Math.cos(a) * q, Math.sin(a) * q - r * 0.05, 0.02 - r * 0.1]);
      s.tube([c, add(c, [Math.cos(a) * 0.06, Math.sin(a) * 0.06, -0.06]), add(c, [Math.cos(a + 0.7) * 0.08, Math.sin(a + 0.7) * 0.08 - 0.04, -0.13])], [0.05, 0.048, 0.018], { k: 0.01 });
    }
  for (const x of [-1, 1]) {
    s.ell(add(h, [x * 0.07, 0.075, 0.14]), [0.05, 0.026, 0.04], { k: 0.012 });
    s.ball(add(h, [x * 0.075, 0.035, 0.145]), 0.026, { k: 0.004 });
  }
};
const BAND = 4.04;
const slot = (s: number, i: number, scale = 0.25) => jamb(s, i, 0.14, BAND, scale);

/** head on a short console */
const head = (id: string, name: string, at: Spot[], o: HumanOpt): Work => ({
  ...base, id, name, about: 'One of the heads in a row over the porch of the Riesentor.', ...put(at),
  build: (s) => {
    s.tone = BROWN;
    s.nearTris = 5000;
    s.farTris = 120;
    s.at({ pos: [0, -1.62, 0.02] }, () => s.piece(() => {
      human(s, { headScale: 1.3, dress: 'robe', ...o });
      s.slab([0, 0.7, 0], [2, 1.5, 2], 0, { cut: true });
      s.slab([0, 1.4, -0.72], [2, 1.4, 1.2], 0, { cut: true });
    }, 0.03));
    s.block([0, 0.27, 0], [0.42, 0.1, 0.4]);
  },
});
const ROW = 8.72;

export default works(
  apostle('dom-apostel-buch', 'Apostel mit Buch', [jamb(1, 0, 0.12, 4.44, 0.62), jamb(1, 2, 0.12, 4.44, 0.62), jamb(1, 4, 0.12, 4.44, 0.62), jamb(-1, 1, 0.12, 4.44, 0.62), jamb(-1, 3, 0.12, 4.44, 0.62)],
    { hair: 'wavy', beard: 'full', age: 0.6, handL: [0.12, 1.16, 0.24], elbowL: [1, -0.6, 0], palmL: { palm: [0, 0.3, -1], dir: [-0.5, 0.8, 0.3], curl: 0.4 }, handR: [-0.16, 1.3, 0.24], elbowR: [-1, -0.6, 0], palmR: { palm: [0.4, 0, 1], dir: [0, 1, 0.2], curl: 0.1 }, head: { yaw: 14, pitch: 14 } }, false),
  apostle('dom-apostel-rolle', 'Apostel mit Schriftrolle', [jamb(-1, 0, 0.12, 4.44, 0.62), jamb(-1, 2, 0.12, 4.44, 0.62), jamb(-1, 4, 0.12, 4.44, 0.62), jamb(1, 1, 0.12, 4.44, 0.62), jamb(1, 3, 0.12, 4.44, 0.62)],
    { hair: 'bob', age: 0.3, handL: [0.2, 1.14, 0.26], elbowL: [1, -0.5, 0], holdL: [0, 1, 0], handR: [-0.2, 1.22, 0.26], elbowR: [-1, -0.5, 0], holdR: [0, 1, 0], head: { yaw: -12, pitch: 12 } }, true),
  {
    ...base, id: 'dom-tympanon', name: 'Tympanon des Riesentors', about: 'Christ in the mandorla, held by two angels, in the field over the door of the Riesentor.', ...put([spot(0, 4.43, -1.4, 0, 0.6)]),
    build: (s) => {
      s.tone = OLD;
      s.nearTris = 26000;
      s.farTris = 900;
      // almond of two arcs
      const R = 1.72;
      s.piece(() => {
        for (const x of [-1, 1]) {
          const p: V3[] = [];
          for (let i = 0; i <= 12; i++) { const a = -0.62 + (i / 12) * 1.24; p.push([x * (Math.cos(a) * R - R + 0.66), 0.98 + Math.sin(a) * R, 0.1]); }
          s.tube(p, 0.05, { k: 0.01 });
        }
      }, 0.03);
      // Christ on the rainbow, blessing, the book on his knee
      s.at({ pos: [0, 0.1, -0.02] }, () => s.piece(() => {
        const j = human(s, { pelvis: [0, 0.66, 0.04], dress: 'nude', muscle: 0, hair: 'long', beard: 'short', headScale: 1.15, footL: [0.09, 0.14, 0.26], footR: [-0.09, 0.14, 0.26], kneeL: [0.35, 0, 1], kneeR: [-0.35, 0, 1], handR: [-0.32, 1.22, 0.2], elbowR: [-1, -0.8, 0], palmR: { palm: [0, 0, 1], dir: [0, 1, 0], curl: 0.2 }, handL: [0.24, 0.9, 0.34], elbowL: [1, -0.4, 0], palmL: { palm: [0, 0, -1], dir: [0, 1, 0], curl: 0.4 } });
        cloth(s, [hoopAt(1.36, 0.17, 0.12), hoopAt(1.1, 0.2, 0.15), hoopAt(0.86, 0.21, 0.17)], { closed: true, folds: 10, amp: 0.025, seed: 9 });
        for (const [E, H] of [[j.elbowL, j.handL], [j.elbowR, j.handR]]) cloth(s, [[add(E, [0, 0.08, 0.02]), add(H, [0, 0.03, -0.05])], [add(E, [0, -0.12, 0.02]), add(H, [0, -0.1, -0.04])], [add(E, [0, -0.24, 0.02]), add(H, [0, -0.18, -0.03])]], { folds: 4, amp: 0.02 });
        // cloth over the knees, falling between them to the feet
        cloth(s, [
          [[-0.24, 0.84, 0.02], [-0.12, 0.84, 0.2], [0.12, 0.86, 0.2], [0.25, 0.84, 0.02]],
          [[-0.34, 0.66, 0.24], [-0.17, 0.72, 0.44], [0.17, 0.72, 0.44], [0.34, 0.66, 0.24]],
          [[-0.34, 0.5, 0.36], [-0.16, 0.54, 0.54], [0.16, 0.54, 0.54], [0.34, 0.5, 0.36]],
          [[-0.26, 0.18, 0.22], [-0.12, 0.2, 0.36], [0.12, 0.16, 0.36], [0.28, 0.2, 0.22]],
        ], { folds: 9, amp: 0.045, drift: 0.4, seed: 3 });
        cloth(s, [[add(j.shoulderL, [0, 0.06, 0.06]), add(j.chest, [0, 0, 0.17])], [[0.28, 1.02, 0.17], [-0.06, 1.0, 0.2]], [[0.3, 0.84, 0.22], [-0.24, 0.8, 0.2]]], { folds: 6, amp: 0.03, seed: 5 });
        s.ring(add(j.head, [0, 0.04, -0.07]), 0.22, 0.03, [0, 0, 1], { k: 0.01 });
        s.slab([0.25, 1.0, 0.38], [0.18, 0.25, 0.06], 0.01, { k: 0.003, rx: -8 });
        s.tube([[-0.56, 0.56, 0.02], [0, 0.44, 0.02], [0.56, 0.56, 0.02]], 0.06, { k: 0.02 });
      }, 0.024));
      // angels bowing to him, their wings raised along the arch
      for (const x of [-1, 1])
        s.at({ pos: [x * 1.12, 0, -0.04], ry: -x * 38, scale: 0.8 }, () => s.piece(() => {
          const j = human(s, { pelvis: [0, 0.94, -0.02], lean: 20, dress: 'robe', hair: 'curly', headScale: 1.2, footL: [0.12, 0.08, 0.1], footR: [-0.12, 0.08, -0.06], handL: [0.2, 1.24, 0.44], elbowL: [1, -0.5, 0], handR: [-0.2, 1.1, 0.44], elbowR: [-1, -0.5, 0], palmL: { palm: [-0.6, 0, 1], dir: [0, 0.7, 0.7] }, palmR: { palm: [0.6, 0, 1], dir: [0, 0.7, 0.7] } });
          cloth(s, [hoopAt(1.1, 0.18, 0.15), hoopAt(0.7, 0.24, 0.2), hoopAt(0.04, 0.32, 0.27, -0.02)], { closed: true, folds: 12, amp: 0.035, seed: 5 });
          for (const e of [-1, 1])
            for (let q = 0; q < 8; q++) {
              const u = q / 7;
              const c = add(j.neck, [e * (0.06 + u * 0.34), 0.02 + Math.sin(u * 2.4) * 0.2, -0.16 - u * 0.06]);
              s.tube([c, add(c, [e * 0.05, -0.3 - u * 0.06, -0.06]), add(c, [e * (0.08 + u * 0.05), -0.78 + u * 0.12, -0.06])], [0.045, 0.052, 0.018], { k: 0.003, squash: [[0, 0, 1], 0.4] });
            }
        }, 0.026));
    },
  },
  carving('dom-fries-loewe', 'Löwe im Fries', 'Striding lion in the carved band over the capitals of the Riesentor.', [slot(-1, 5), slot(-1, 3), slot(1, 4), slot(1, 1)], (s) =>
    s.at({ ry: 90 }, () => s.piece(() => {
      lion(s, { pose: 'stand', turn: -40, tone: OLD });
      paws(s, 0.52, 0.72);
    }, 0.032))),
  carving('dom-fries-mann', 'Kauernder Mann im Fries', 'Crouching man in the carved band over the capitals of the Riesentor.', [slot(-1, 4, 0.28), slot(-1, 1, 0.28), slot(1, 2, 0.28), slot(1, 5, 0.28)], (s) =>
    s.at({ ry: 38 }, () => s.piece(() => {
      human(s, { pelvis: [0, 0.3, -0.14], lean: 26, dress: 'tunic', hair: 'bob', headScale: 1.5, footL: [0.14, 0.08, 0.14], footR: [-0.14, 0.08, 0.04], kneeL: [0.5, 0.6, 1], kneeR: [-0.5, 0.6, 1], handL: [0.2, 0.92, 0.5], elbowL: [1, 0, 0], handR: [-0.24, 0.42, 0.42], elbowR: [-1, 0, 0] });
    }, 0.034))),
  carving('dom-fries-tauben', 'Zwei Vögel im Fries', 'Two birds with raised wings in the carved band over the capitals of the Riesentor.', [slot(1, 3, 0.27), slot(-1, 2, 0.27)], (s) => {
    for (const [x, r, h] of [[-0.42, 24, 0], [0.42, -14, 0.03]])
      s.at({ pos: [x, h, 0.04], ry: r }, () => s.piece(() => {
        s.tube([[0, 0.3, -0.18], [0, 0.42, 0.02], [0, 0.62, 0.12], [0, 0.78, 0.12]], [0.1, 0.2, 0.13, 0.07], { k: 0.04 });
        s.ball([0, 0.84, 0.15], 0.095, { k: 0.03 });
        s.limb([0, 0.83, 0.2], [0, 0.79, 0.32], 0.04, 0.012, { k: 0.01 });
        for (const e of [-1, 1]) {
          s.ball([e * 0.065, 0.87, 0.2], 0.022, { k: 0.004 });
          for (let q = 0; q < 6; q++) s.tube([[e * 0.14, 0.5 - q * 0.02, 0], [e * (0.3 + q * 0.012), 0.66 - q * 0.05, -0.06], [e * (0.42 - q * 0.02), 0.74 - q * 0.11, -0.12]], [0.05, 0.045, 0.02], { k: 0.004, squash: [[0, 0, 1], 0.5] });
          s.limb([e * 0.07, 0.28, 0.02], [e * 0.08, 0.06, 0.06], 0.045, 0.03, { k: 0.02 });
          for (let q = -1; q <= 1; q++) s.limb([e * 0.08, 0.04, 0.06], [e * 0.08 + q * 0.06, 0.02, 0.18], 0.026, 0.014, { k: 0.01 });
        }
        for (let q = 0; q < 14; q++) s.ell([Math.sin(q * 2.4) * 0.13, 0.32 + (q / 14) * 0.26, 0.12 + Math.cos(q * 2.4) * 0.05], [0.05, 0.05, 0.03], { k: 0.006 });
        for (let q = -1; q <= 1; q++) s.limb([0, 0.3, -0.16], [q * 0.08, 0.16, -0.42], 0.05, 0.025, { k: 0.01 });
      }, 0.026));
  }),
  carving('dom-fries-sirene', 'Flügelwesen im Fries', 'Winged beast with a human head in the carved band over the capitals of the Riesentor.', [slot(1, 0, 0.27), slot(-1, 0, 0.27)], (s) => {
    s.piece(() => {
      s.tube([[-0.62, 0.34, -0.02], [-0.3, 0.46, 0], [0.12, 0.42, 0.04], [0.34, 0.5, 0.1]], [0.11, 0.18, 0.19, 0.12], { k: 0.04 });
      s.tube([[-0.6, 0.36, 0], [-0.82, 0.56, 0], [-0.66, 0.8, 0.02], [-0.52, 0.68, 0.04]], [0.07, 0.055, 0.05, 0.06], { k: 0.02 });
      for (const [x, z] of [[-0.46, 0.08], [-0.3, -0.08], [0.18, 0.12], [0.34, -0.04]]) {
        s.tube([[x, 0.34, z], [x - 0.08, 0.2, z + 0.05], [x + 0.03, 0.06, z + 0.06]], [0.09, 0.055, 0.045], { k: 0.03 });
        for (let q = -1; q <= 1; q++) s.ball([x + 0.07 + q * 0.03, 0.045, z + 0.08 + q * 0.035], 0.03, { k: 0.008 });
      }
      for (let q = 0; q < 7; q++) s.tube([[0.08 - q * 0.03, 0.54, 0.14], [-0.06 - q * 0.05, 0.78 - q * 0.02, 0.1], [-0.12 - q * 0.075, 0.98 - q * 0.075, 0.04]], [0.05, 0.05, 0.02], { k: 0.004, squash: [[0, 0, 1], 0.5] });
      s.at({ pos: [0.42, -1.07, 0.16], ry: 22 }, () => human(s, { headScale: 1.7, dress: 'nude', hair: 'cropped', girth: 0.5, pelvis: [0, 1.45, 0], footL: [0.02, 1.4, 0], footR: [-0.02, 1.4, 0], handL: [0.02, 1.4, -0.05], handR: [-0.02, 1.4, -0.05] }));
    }, 0.03);
  }, 5000),
  head('dom-kopf-baertig', 'Bärtiger Kopf', [-5.42, -3.13, 0.53, 2.97, 5.4].map((x) => spot(x, ROW, 1.74, 0, 0.72)), { hair: 'bob', beard: 'full', age: 0.7 }),
  head('dom-kopf-jung', 'Kopf', [-4.34, -1.91, 4.24].map((x) => spot(x, ROW, 1.74, 0, 0.72)), { hair: 'curly', age: 0.2 }),
  carving('dom-kragtier', 'Liegendes Tier', 'Crouching beast in the row of heads over the porch of the Riesentor.', [spot(-0.82, 8.6, 1.74, 0, 0.3), spot(1.7, 8.6, 1.74, 0, 0.3)], (s) =>
    s.at({ ry: 78, pos: [-0.2, 0, 0.2] }, () => s.piece(() => { lion(s, { pose: 'lie', turn: -50, tone: BROWN, female: true }); }, 0.034))),
  carving('dom-loewe-liegend', 'Liegender Löwe', 'Crouching lion under a slab, beside the arch of the Riesentor.', [spot(-4.98, 4.42, 1.84, 0, 0.62), spot(4.94, 4.42, 1.84, 180, 0.62)].map((p, i) => (i ? spot(4.94, 4.42, 1.98, 180, 0.62) : p)), (s) =>
    s.at({ ry: -90 }, () => s.piece(() => {
      const { head: h } = lion(s, { pose: 'lie', turn: 18, tone: BROWN });
      locks(s, h);
      paws(s, 1.06, 1.06);
      for (const x of [-1, 1]) for (let i = 0; i < 5; i++) s.tube([[x * 0.1, 0.5, 0.2 - i * 0.12], [x * 0.24, 0.36, 0.24 - i * 0.12], [x * 0.22, 0.16, 0.2 - i * 0.11]], 0.022, { k: 0.03 });
    }, 0.026)), 11000),
  {
    ...base, id: 'dom-figur-spruchband', name: 'Figur mit Spruchband', about: 'Curly-headed figure with a band that bears the number 700, in the northern corner niche of the porch.', ...put([spot(-5.24, 6.76, 1.93, -28, 0.76)]),
    build: (s) => {
      s.tone = '#aca28f';
      s.nearTris = 26000;
      s.farTris = 600;
      s.piece(() => s.ell([0, -0.02, 0], [0.42, 0.13, 0.32], { k: 0.02 }), 0.04);
      s.at({ pos: [0, 0.06, 0] }, () => s.piece(() => {
        const j = human(s, { dress: 'robe', hair: 'curly', headScale: 1.2, head: { yaw: 16, tilt: 8, pitch: -4 }, handR: [-0.24, 1.2, 0.26], elbowR: [-1, -0.5, 0], holdR: [0, 1, 0], handL: [0.26, 1.24, 0.24], elbowL: [1, -0.5, 0], holdL: [0.2, 1, 0], footL: [0.14, 0.08, 0.16], footR: [-0.13, 0.08, 0.02] });
        cloth(s, [hoopAt(1.06, 0.2, 0.17), hoopAt(0.7, 0.27, 0.24), hoopAt(0.04, 0.38, 0.3)], { closed: true, folds: 11, amp: 0.05, seed: 6 });
        cloth(s, [[[0.36, 1.06, 0.1], [0.1, 1, 0.24], [-0.2, 1, 0.22], [-0.36, 1.04, 0.06]], [[0.36, 0.84, 0.18], [0.1, 0.72, 0.33], [-0.18, 0.7, 0.32], [-0.38, 0.82, 0.12]], [[0.4, 0.5, 0.18], [0.14, 0.42, 0.36], [-0.14, 0.52, 0.36], [-0.4, 0.62, 0.12]]], { folds: 6, amp: 0.06, drift: 0.5, seed: 9 });
        s.detail(() => {
          const row = (dy: number): V3[] => [[-0.42, 1.24 + dy, 0.2], [-0.26, 1.2 + dy, 0.3], [-0.02, 1.18 + dy, 0.33], [0.2, 1.24 + dy, 0.31], [0.32, 1.34 + dy, 0.27]];
          s.sheet([row(0.09), row(-0.09)], 0.026);
          s.limb([-0.42, 1.34, 0.2], [-0.42, 1.14, 0.2], 0.035, 0.035, { k: 0.005 });
          s.limb([0.33, 1.43, 0.27], [0.33, 1.25, 0.27], 0.035, 0.035, { k: 0.005 });
          // 700
          const D = '#5d513f';
          s.tube([[-0.24, 1.255, 0.325], [-0.15, 1.25, 0.342], [-0.2, 1.13, 0.335]], 0.0135, { m: D, k: 0 });
          for (const x of [-0.05, 0.09]) s.ring([x, 1.19 + Math.max(0, x) * 0.14, 0.352], 0.046, 0.0135, [0.05, 0, 1], { m: D, k: 0 });
        }, 0.012);
        void j;
      }, 0.022));
    },
  },
  {
    ...base, id: 'dom-figur-sitzend', name: 'Sitzende Figur', about: 'Seated figure with crossed legs in a small niche of the porch, often called the judge.', ...put([spot(-3.37, 7.24, 1.82, 0, 0.62)]),
    build: (s) => {
      s.tone = OLD;
      s.nearTris = 14000;
      s.farTris = 380;
      s.block([0, 0.24, -0.12], [0.6, 0.48, 0.4]);
      s.piece(() => {
        const j = human(s, { pelvis: [0, 0.58, -0.04], dress: 'tunic', hair: 'bob', headScale: 1.25, footL: [-0.1, 0.34, 0.42], footR: [-0.1, 0.08, 0.32], kneeL: [0.8, 0.2, 1], kneeR: [-0.3, 0, 1], handR: [-0.1, 0.72, 0.34], elbowR: [-1, 0, 0], handL: [0.16, 0.78, 0.34], elbowL: [1, 0, 0] });
        cloth(s, [[add(j.shoulderL, [0, 0.07, 0.04]), add(j.neck, [0, -0.02, -0.1]), add(j.shoulderR, [0, 0.07, 0.04])], [add(j.elbowL, [0.05, 0, 0.04]), [0, 0.9, -0.24], add(j.elbowR, [-0.05, 0, 0.04])], [[0.34, 0.5, 0.1], [0, 0.48, -0.24], [-0.34, 0.5, 0.1]]], { folds: 9, amp: 0.035, seed: 3 });
      }, 0.024);
    },
  },
  {
    ...base, id: 'dom-greif', name: 'Greif', about: 'Griffin in a square recess of the porch.', ...put([spot(3.42, 7.42, 1.74, 0, 0.47)]),
    build: (s) => {
      s.tone = OLD;
      s.nearTris = 14000;
      s.farTris = 320;
      s.at({ ry: 90 }, () => s.piece(() => {
        const { head: h } = lion(s, { pose: 'stand', turn: 0, tone: OLD, female: true });
        // beak and tufted ears
        s.tube([add(h, [0, 0.02, 0.12]), add(h, [0, 0, 0.28]), add(h, [0, -0.1, 0.34])], [0.1, 0.07, 0.02], { k: 0.02 });
        for (const x of [-1, 1]) {
          s.limb(add(h, [x * 0.08, 0.12, 0]), add(h, [x * 0.12, 0.26, -0.06]), 0.045, 0.015, { k: 0.01 });
          for (let q = 0; q < 8; q++) s.tube([[x * 0.2, 0.92, 0.28 - q * 0.03], [x * 0.24, 1.14 - q * 0.02, 0.06 - q * 0.05], [x * 0.22, 1.24 - q * 0.07, -0.2 - q * 0.05]], [0.06, 0.06, 0.02], { k: 0.005, squash: [[1, 0, 0], 0.5] });
        }
      }, 0.028));
    },
  },
  {
    ...base, id: 'dom-samson', name: 'Samson mit dem Löwen', about: 'Man kneeling on a lion and forcing its jaws, traditionally Samson, in a recess of the porch.', ...put([spot(4.96, 7, 1.84, 0, 0.54)]),
    build: (s) => {
      s.tone = OLD;
      s.nearTris = 22000;
      s.farTris = 480;
      s.at({ ry: 90, pos: [-0.06, 0, -0.04] }, () => s.piece(() => {
        const { head: h } = lion(s, { pose: 'lie', tone: OLD });
        s.at({ pos: [0, 0.38, -0.16] }, () => {
          const j = human(s, { pelvis: [0, 0.36, -0.02], lean: 30, dress: 'tunic', hair: 'long', headScale: 1.15, footL: [0.24, 0, -0.3], footR: [-0.24, 0, -0.3], kneeL: [0.6, 0, 1], kneeR: [-0.6, 0, 1], handL: [0.1, h[1] - 0.3, 0.86], elbowL: [1, 0, 0], handR: [-0.1, h[1] - 0.38, 0.86], elbowR: [-1, 0, 0], fistL: true, fistR: true });
          cloth(s, [[add(j.shoulderL, [0.02, 0.06, 0]), add(j.neck, [0, 0, -0.1]), add(j.shoulderR, [-0.02, 0.06, 0])], [[0.24, 0.66, -0.12], [0, 0.72, -0.24], [-0.24, 0.66, -0.12]], [[0.34, 0.3, -0.34], [0, 0.36, -0.52], [-0.34, 0.3, -0.34]]], { folds: 9, amp: 0.04, seed: 12 });
        });
      }, 0.026));
    },
  },
);
