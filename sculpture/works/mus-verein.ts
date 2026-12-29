import type { Work } from '../lib/work.ts';
import { add, bodice, chiton, cloth, crisp, diadem, garland, gown, hanging, headFrame, himation, hipCloth, kithara, laurel, lerp, MARBLE, CAST, mirror, mul, norm, openScroll, overfold, palm, pipe, sheet, shawl, skirt, spots, stand, sweep, tail, tresses, veil, woman, wreath, lad, frame, scroll, X, type Fig, type Pose, type Sculpt, type Side, type V3, bare, drape, hoop, strand } from './mus-lib.ts';

/** Marble figures of the loggia and stone figures on the parapets of the Musikverein, after the photographs in reference/landmarks/musikverein. */
const loggia = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void) => stand(s, { tone: MARBLE, h: 2.12, slab: [0.66, 0.62, 0.13], cell: 0.0225, tris: 30000, far: 500 }, o, f);
const roof = (s: Sculpt, h: number, o: Pose, f: (c: Fig, C: number) => void) => stand(s, { tone: CAST, h, slab: [0.86, 0.78, 0.12], cell: 0.0255, tris: 15000, far: 480 }, o, f);

/** crowned woman blowing a pair of pipes, a sheet of music in the folds of her mantle */
const pipes = (s: Sculpt) => loggia(s, woman({
  hair: 'long', head: { yaw: 10, pitch: 3 }, side: -5, pelvis: [0.035, 0.95, 0], footL: [0.12, 0.07, -0.01], footR: [-0.11, 0.08, 0.12],
  handL: [0.075, 1.46, 0.2], elbowL: [0.9, -1, 0.1], holdL: [0.3, -0.75, 0.7], handR: [-0.03, 1.43, 0.22], elbowR: [-0.9, -1, 0.1], holdR: [-0.2, -0.75, 0.7], gripRadius: 0.012,
}), (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 19, amp: 0.05, seed: 5, top: 0.4, wide: 0.86 }); chiton(c, C, { sleeves: true, seed: 3, soft: true }); hipCloth(c, C, 1, { y: 1.12, hem: 0.3, low: 0.62, seed: 4, tail: 0, slim: true, folds: 10, amp: 0.04 });
  diadem(c, headFrame(c), 0.045, true); const m = add(c.j.head, add(mul(c.j.look, 0.115), mul(c.j.headUp, -0.05))), g = c.j.gripL, h = c.j.gripR;
  pipe(s, m, add(m, mul(norm([g[0] - m[0], g[1] - m[1], g[2] - m[2]]), 0.33))); pipe(s, m, add(m, mul(norm([h[0] - m[0], h[1] - m[1], h[2] - m[2]]), 0.33)));
  crisp(s, 0.02, () => sheet(s, add(lerp(g, h, 0.6), [-0.02, -0.24, -0.01]), [0.96, 0.05, -0.2], [0.05, 0.97, 0.2], 0.13, 0.2));
});
/** laurel-crowned poet wrapped in his mantle, a flute in the lowered hand */
const poet = (s: Sculpt) => loggia(s, {
  hair: 'wavy', female: false, locks: { vol: 1.2 }, traits: { hollow: -0.4, nose: 1.08, chin: 1.05, lips: 1.1 }, girth: 1.04, muscle: 0.7, head: { yaw: -8, pitch: -2 }, side: 4, pelvis: [-0.03, 0.95, 0], footR: [-0.12, 0.07, -0.02], footL: [0.12, 0.08, 0.13], kneeL: [0.2, 0, 1],
  handR: [-0.32, 0.93, 0.12], elbowR: [-1, 0, -0.6], holdR: [0.1, 0.9, 0.42], gripRadius: 0.017, handL: [0.12, 1.17, 0.15], elbowL: [1, -0.5, -0.1], palmL: { palm: [-0.4, 0.1, -0.9], dir: [-0.9, 0.2, 0.1], curl: 0.8 },
}, (c, C) => {
  gown(c, C, { hem: 0.04, folds: 15, seed: 4, wide: 0.86 });
  const { j } = c, N = j.neck, o = (x: number, y: number, z: number, rx: number, rz: number) => hoop([x, y, z], rx, rz, 0, 360, 16);
  himation(c, C, 1, { hem: 0.2, y0: 1.04, y1: 0.18, seed: 6, low: -0.06, w: 1.35, back: 0.2, n: 6 });
  // the mantle is closed below the neck and covers both shoulders and the bent left arm
  bare(c, [-1], () => drape(s, [o(N[0], N[1] - 0.012, N[2] + 0.004, 0.088, 0.084), o(N[0], N[1] - 0.05, N[2] + 0.004, 0.155, 0.112), o(N[0] + 0.01, 1.36, 0.005, 0.225, 0.145), o(0.015, 1.2, 0.02, 0.232, 0.172), o(0.02, 1.06, 0.03, 0.225, 0.18)].reduce((R: V3[][], row) => { row.forEach((q, k) => (R[k] ??= []).push(q)); return R; }, []), { closed: true, folds: 7, amp: 0.022, top: 0.3, seed: 6, hem: 0.03, clear: 0.012, thick: 0.028, cols: 97, fall: 0.3 }));
  shawl(c, C, 1, { over: 0.3, low: 0.62, seed: 3, back: false });
  laurel(c);
  const g = j.gripR; pipe(s, add(g, [0.02, 0.14, 0.06]), add(g, [-0.03, -0.24, -0.1]), 0.017);
});
/** crowned woman with a lyre before the breast */
const lyrist = (s: Sculpt) => loggia(s, woman({
  hair: 'long', head: { yaw: 12, pitch: 2 }, side: 4, pelvis: [-0.03, 0.95, 0], footR: [-0.1, 0.07, -0.01], footL: [0.13, 0.08, 0.13], kneeL: [0.2, 0, 1],
  handL: [0.17, 1.26, 0.2], elbowL: [1, -0.7, -0.1], palmL: { palm: [-0.2, 0.3, -0.9], dir: [-0.8, 0.5, 0.2], curl: 0.6 }, handR: [0.02, 1.32, 0.24], elbowR: [-1, -0.7, 0.2], palmR: { palm: [0.3, 0, -0.9], dir: [0.8, 0.5, 0], curl: 0.55, spread: 0.3 },
}), (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 20, amp: 0.05, seed: 7, top: 0.4, wide: 0.86 }); chiton(c, C, { sleeves: true, seed: 5, soft: true }); hipCloth(c, C, 1, { y: 1.06, hem: 0.26, low: 0.5, seed: 3, tail: 0, slim: true, folds: 11, amp: 0.045 }); shawl(c, C, 1, { over: 0.1, low: 0.62, seed: 4 });
  diadem(c, headFrame(c), 0.045, true); crisp(s, 0.016, () => kithara(s, add(c.j.handL, [0.05, -0.02, 0.03]), 0.34, frame([0.35, 0.1, 1], [0.3, 1, 0.0])));
  tail(c, C, add(c.j.handL, [0.03, -0.05, -0.02]), 0.55, 1, 5);
});

/** Victory lifting a wreath in her hand of side e, a garland in the other: the corners of the parapet */
const victory = (e: Side) => (s: Sculpt) => {
  const o = woman({
    hair: 'bun', head: { yaw: 14, pitch: 4, tilt: -4 }, side: -6, pelvis: [0.035, 0.95, 0], footL: [0.1, 0.07, -0.02], footR: [-0.13, 0.08, 0.15], kneeR: [-0.15, 0, 1],
    handL: [0.24, 1.97, 0.2], elbowL: [1, 0.1, -0.1], holdL: [-0.6, 0.3, 0.7], gripRadius: 0.018, handR: [-0.2, 1.02, 0.24], elbowR: [-1, 0, -0.4], palmR: { palm: [0.6, 0.2, -0.4], dir: [0.4, -0.8, 0.3], curl: 0.65 },
  });
  roof(s, 2.32, e > 0 ? o : mirror(o), (c, C) => {
    hanging(c, C, { low: 0.5, out: 0.27, up: 0.14 });
    skirt(c, C, { hem: 0.03, folds: 18, amp: 0.054, seed: 4, top: 0.35, wide: 0.9 }); overfold(c, C, { y: 0.93, seed: 5, folds: 15 }); chiton(c, C, { sleeves: false, seed: 5, soft: true, waist: 0.2 });
    const g = e > 0 ? c.j.gripL : c.j.gripR, h = e > 0 ? c.j.handR : c.j.handL, F = (x: number, y: number, d: number) => c.F(x * e, y, d);
    sweep(c, e === 1 ? -1 : 1, 0.98, 0.22, 6, C, 0.045);
    crisp(s, 0.014, () => wreath(s, add(g, X(e, [-0.02, 0.1, 0.02])), 0.105, X(e, [0.9, 0, 0.35]), [0, 1, 0], { n: 15 }));
    garland(s, [add(h, X(e, [0.05, 0.05, 0.02])), add(h, X(e, [0.0, -0.05, 0.05])), add(h, X(e, [-0.05, -0.2, 0.05])), add(h, X(e, [-0.07, -0.38, 0.02])), add(h, X(e, [-0.05, -0.52, 0.0]))], 0.036); void F;
  });
};

/** woman with a harp-like lyre before her, capped with a fillet */
const south1 = (s: Sculpt) => roof(s, 2.2, woman({
  hair: 'bun', head: { yaw: -14, pitch: 6 }, side: 4, footL: [0.14, 0.08, 0.12], kneeL: [0.2, 0, 1], footR: [-0.09, 0.07, -0.01],
  handL: [0.13, 1.08, 0.26], elbowL: [1, -0.4, 0], palmL: { palm: [-0.7, 0, -0.5], dir: [-0.2, 0.3, 0.9], curl: 0.5 }, handR: [-0.03, 1.3, 0.24], elbowR: [-1, -0.6, 0.1], palmR: { palm: [0.6, 0, -0.6], dir: [0.6, 0.5, 0.4], curl: 0.5, spread: 0.3 },
}), (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 18, amp: 0.05, seed: 6, top: 0.4, wide: 0.88 }); chiton(c, C, { sleeves: true, seed: 2, soft: true }); himation(c, C, 1, { hem: 0.36, seed: 7 }); diadem(c, headFrame(c), 0.06);
  crisp(s, 0.018, () => kithara(s, add(c.j.handL, [-0.05, -0.05, 0.04]), 0.44, frame([-0.4, 0.05, 0.9], [0.05, 1, 0]))); tail(c, C, add(c.j.handL, [0.03, -0.02, -0.03]), 0.6, 1, 3);
});
/** veiled woman reading from an open roll of music */
const south2 = (s: Sculpt) => roof(s, 2.2, woman({
  hair: 'wavy', head: { yaw: 8, pitch: 14 }, side: -4, pelvis: [0.02, 0.95, 0], footR: [-0.14, 0.08, 0.12], footL: [0.09, 0.07, -0.01],
  handL: [0.16, 1.2, 0.3], elbowL: [1, -0.7, 0], palmL: { palm: [-0.3, 0.7, 0.2], dir: [-0.5, 0.4, 0.7], curl: 0.6 }, handR: [-0.17, 1.12, 0.3], elbowR: [-1, -0.7, 0], palmR: { palm: [0.3, 0.7, 0.2], dir: [0.5, 0.3, 0.8], curl: 0.6 },
}), (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 17, amp: 0.052, seed: 3, top: 0.4, wide: 0.86 }); chiton(c, C, { sleeves: true, seed: 6, soft: true }); hipCloth(c, C, -1, { y: 1.05, hem: 0.44, low: 0.36, seed: 5, tail: 0.5, slim: true, folds: 12 }); veil(c, { len: 0.6, seed: 4 }); sweep(c, -1, 1.02, 0.42, 6, C, 0.05);
  const a = add(c.j.handR, [0.03, 0.05, 0.05]), b = add(c.j.handL, [-0.03, 0.05, 0.05]); crisp(s, 0.02, () => openScroll(s, a, b, 0.2, 0.04)); tail(c, C, add(c.j.handL, [0.04, -0.02, -0.05]), 0.55, 1, 7);
});
/** singer, one hand on the breast, a roll in the other */
const north1 = (s: Sculpt) => roof(s, 2.2, woman({
  hair: 'long', head: { yaw: 18, pitch: -3 }, side: -5, pelvis: [0.03, 0.95, 0], shout: true, footR: [-0.13, 0.08, 0.13], footL: [0.09, 0.07, -0.01],
  handR: [0.02, 1.34, 0.18], elbowR: [-1, -0.7, 0.1], palmR: { palm: [0.1, 0, -1], dir: [0.8, 0.3, 0], curl: 0.35, spread: 0.3 }, handL: [0.3, 0.96, 0.14], elbowL: [1, 0, -0.5], holdL: [0.1, 0.35, 1], gripRadius: 0.028,
}), (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 19, amp: 0.05, seed: 9, top: 0.4, wide: 0.88 }); chiton(c, C, { sleeves: true, seed: 4, soft: true }); himation(c, C, 1, { hem: 0.3, seed: 5 }); shawl(c, C, 1, { over: 0.3, low: 0.5, seed: 5, back: false }); laurel(c); tresses(c, { n: 3, len: 0.26 });
  const g = c.j.gripL; crisp(s, 0.026, () => scroll(s, add(g, [-0.02, -0.05, -0.13]), add(g, [0.02, 0.07, 0.19]), 0.028));
});
/** dancer with a palm branch, the mantle lifted from the hip */
const north2 = (s: Sculpt) => roof(s, 2.2, woman({
  hair: 'bun', head: { yaw: -16, pitch: 5 }, side: 5, pelvis: [-0.03, 0.95, 0], footL: [0.15, 0.09, 0.14], kneeL: [0.25, 0, 1], footR: [-0.08, 0.07, -0.01],
  handL: [0.28, 1.08, 0.18], elbowL: [1, -0.1, -0.4], palmL: { palm: [-0.8, 0, 0.1], dir: [0, -0.8, 0.5], curl: 0.6 }, handR: [-0.24, 1.2, 0.24], elbowR: [-1, -0.8, 0], holdR: [0.16, 1, 0.05], gripRadius: 0.017,
}), (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 18, amp: 0.054, seed: 2, top: 0.4, wide: 0.9 }); overfold(c, C, { y: 0.86, seed: 3, folds: 14 }); chiton(c, C, { sleeves: true, seed: 8, soft: true }); sweep(c, 1, 0.98, 0.28, 6, C, 0.05); diadem(c, headFrame(c), 0.06);
  const g = c.j.gripR; palm(s, [add(g, [-0.05, -0.25, 0.0]), g, add(g, [0.04, 0.3, 0.0]), add(g, [-0.05, 0.62, -0.04])], 0.13, [1, 0, 0.1]); tail(c, C, add(c.j.handL, [0, 0.02, 0.02]), 0.7, 1, 4);
});
void add; void bodice; void cloth; void lerp; void lad;

type Row = [id: string, name: string, about: string, place: string, at: [number, number, number, number], build: (s: Sculpt) => void, photo: string];
const L = 'loggia', P = 'parapet', w = 'White figure on the parapet, its attribute only made out from below.';
const rows: Row[] = [
  ['floete', 'Woman with pipes', 'Crowned woman blowing pipes, one of the three marble figures before the arches of the loggia.', L, [178.56, 609.45, 10.6, 251.8], pipes, 'loggia-0'],
  ['dichter', 'Laurel-crowned singer', 'Figure with a laurel wreath, wrapped in a mantle, one of the three marble figures before the arches of the loggia.', L, [177.01, 614.17, 10.6, 251.8], poet, 'loggia-1'],
  ['leier', 'Woman with a lyre', 'Crowned woman holding a lyre on her arm, one of the three marble figures before the arches of the loggia.', L, [175.45, 618.89, 10.6, 251.8], lyrist, 'loggia-2'],
  ['sued-vorn', 'Musician with a lyre', w, P, [178.9, 646.7, 20.4, 341.8], south1, 'dach'],
  ['sued-hinten', 'Woman reading a roll of music', w, P, [211.1, 657.3, 20.4, 341.8], south2, 'dach'],
  ['nord-vorn', 'Singer', w, P, [197.65, 589.75, 20.4, 161.8], north1, 'dach'],
  ['nord-hinten', 'Woman with a palm branch', w, P, [229.85, 600.35, 20.4, 161.8], north2, 'dach'],
];
const base = { artist: 'not established', year: 'about 1869', wall: 'context-2444', fixed: true };
const V = 'Winged Victory holding a wreath over the corner of the building.';
export default [
  ...rows.map(([id, name, about, place, at, build, photo]): Work => ({ ...base, id: `mus-verein-${id}`, name, about, place: `Musikverein, ${place}`, photo: photo === 'dach' ? 'musikverein-dach' : `musikverein-${photo}`, ...spots([at]), build })),
  { ...base, id: 'mus-verein-viktoria-l', name: 'Victory with a wreath', about: V, place: 'Musikverein, parapet', photo: 'musikverein-viktoria', ...spots([[172.95, 644.63, 20.4, 296.8], [217.31, 659.23, 20.4, 26.8]]), build: victory(1) } as Work,
  { ...base, id: 'mus-verein-viktoria-r', name: 'Victory with a wreath', about: V, place: 'Musikverein, parapet', photo: 'musikverein-viktoria', ...spots([[191.63, 587.88, 20.4, 206.8], [235.99, 602.48, 20.4, 116.8]]), build: victory(-1) } as Work,
];
