import * as THREE from 'three';
import { BONE, TINT, WEAR, type Shapes } from './bodyMesh';
import { BUILDS, person, type Build } from './bodies';
import { PartBuilder, SLOT } from './kit';
import { Loft, type Part, type Ring } from './loft';

/** Everything that walks, sits, swims or flies: people in and out of costume, dogs, pigeons, ducks. */

const each = (make: (l: Loft) => void): Shapes => {
  const shape = (lod: 0 | 1 | 2) => {
    const l = new Loft(lod);
    make(l);
    return l.build();
  };
  return { near: shape(0), mid: shape(1), far: shape(2) };
};

const onHead = (b: Build, wear: number, tint: number, n = 14): Part => ({ bone: BONE.HEAD, chain: [b.hip, b.neck, 0, 0], wear, tint, n });
const onTrunk = (b: Build, wear: number, tint: number, n = 14): Part => ({ bone: BONE.TORSO, chain: [b.hip, 0, 0, 0], wear, tint, n });
const onHand = (b: Build, right: boolean, wear: number, tint: number, n = 12): Part => ({
  bone: right ? BONE.HANGS_R : BONE.HANGS_L, chain: [right ? b.shoulderX : -b.shoulderX, b.shoulder, b.elbow, b.wrist], wear, tint, n,
});
const prop = (wear: number, tint: number, n = 12): Part => ({ bone: BONE.PROP, chain: [0, 0, 0, 0], wear, tint, n });

/** blanket, open book and picnic bag of a reader on the lawn */
function blanket(l: Loft, b: Build): void {
  l.box(prop(WEAR.BLANKET, TINT.ACCENT), 1.3, 0.024, 1.8, 0, 0.012, 0.35, 12);
  if (l.lod === 2) return;
  const [y, z] = [b.wrist - 0.08, 0.02];
  for (const s of [-1, 1]) l.box(onHand(b, true, WEAR.BOOK, TINT.PAPER), 0.13, 0.02, 0.19, b.shoulderX - 0.09 + s * 0.067, y + 0.03, z + 0.03, 10);
  l.box(onHand(b, true, WEAR.BOOK, TINT.RED), 0.28, 0.012, 0.2, b.shoulderX - 0.09, y + 0.015, z + 0.03, 10);
}

function flag(l: Loft, b: Build): void {
  // a tour guide's folded umbrella held up by its handle
  const [x, y] = [b.shoulderX, b.wrist - 0.08];
  const at = (h: number, r: number, o: Partial<Ring> = {}): Ring => ({ y: y + h, w: r, f: r, x, z: 0.02, ...o });
  l.tube(onHand(b, true, WEAR.FLAG, TINT.BLACK, 8), [at(-0.12, 0.012), at(0.08, 0.012)]);
  l.tube(onHand(b, true, WEAR.FLAG, TINT.ACCENT, 10), [at(0.08, 0.026), at(0.12, 0.036), at(0.45, 0.026), at(0.66, 0.01)]);
}

function costumes(l: Loft, b: Build): void {
  const k = (b.top - b.chin) / 0.235;
  const d = b.depth;
  if (l.lod < 2) {
    // powdered wig: brushed back from the forehead, curls over the ears, queue with a ribbon
    const at = (h: number, w: number, f: number, back: number, o: Partial<Ring> = {}): Ring => ({ y: b.chin + h * k, w: w * k, f: f * k, b: back * k, z: 0.012 * k, u: 1, ...o });
    l.tube(onHead(b, WEAR.MOZART, TINT.WHITE), [
      at(0.03, 0.06, -0.03, 0.09, { shade: 0.8 }), at(0.1, 0.08, 0.0, 0.112), at(0.145, 0.085, 0.045, 0.118, { lod: 0 }), at(0.168, 0.086, 0.09, 0.118, { shade: 0.95 }),
      at(0.2, 0.084, 0.102, 0.114, { lod: 0 }), at(0.236, 0.068, 0.084, 0.092), at(0.262, 0.02, 0.026, 0.03),
    ]);
    for (const s of [-1, 1]) for (const [h, z] of [[0.115, -0.005], [0.078, -0.012]])
      l.tube({ ...onHead(b, WEAR.MOZART, TINT.WHITE, 9), axis: 'z', at: [s * 0.088 * k, b.chin + h * k, z] }, [-0.036, -0.03, 0.03, 0.036].map((y, i) => ({ y, w: i % 3 ? 0.021 : 0.012, f: i % 3 ? 0.021 : 0.012, u: 1, lod: i % 3 ? 2 : 0 })));
    l.box(onHead(b, WEAR.MOZART, TINT.BLACK), 0.075, 0.03, 0.02, 0, b.chin + 0.02 * k, -0.115 * k, 3, 0.9);
    l.tube(onHead(b, WEAR.MOZART, TINT.WHITE, 8), [{ y: b.chin - 0.14, w: 0.008, f: 0.008, z: -0.135, u: 0.5 }, { y: b.chin - 0.05, w: 0.024, f: 0.02, z: -0.13, u: 0.7 }, { y: b.chin + 0.02, w: 0.02, f: 0.016, z: -0.112, u: 0.9 }]);
    // jabot, lace cuffs, gold edges and buttons
    l.tube(onTrunk(b, WEAR.MOZART, TINT.WHITE, 10), [
      { y: b.shoulder - 0.17, w: 0.05, f: 0.02, z: 0.132 * d, u: 1, form: (a) => [Math.sin(a * 5) * 0.006, 0.95] }, { y: b.shoulder - 0.08, w: 0.055, f: 0.024, z: 0.12 * d, u: 1, form: (a) => [Math.sin(a * 5) * 0.005, 0.95] },
      { y: b.shoulder + 0.02, w: 0.04, f: 0.022, z: 0.085 * d, u: 1 }, { y: b.neck + 0.01, w: 0.045, f: 0.02, z: 0.055, u: 1 },
    ]);
    for (const [s, bone] of [[-1, BONE.ARM_L], [1, BONE.ARM_R]] as const) {
      const x = s * (b.shoulderX + 0.012);
      const cuff: Part = { bone, chain: [s * b.shoulderX, b.shoulder, b.elbow, b.wrist], wear: WEAR.MOZART, n: 12 };
      l.tube({ ...cuff, tint: TINT.COAT, lined: true }, [{ y: b.wrist + 0.01, w: 0.056, f: 0.062, x, u: 3 }, { y: b.wrist + 0.1, w: 0.062, f: 0.068, x, u: 3 }]);
      l.tube({ ...cuff, tint: TINT.WHITE, lined: true }, [{ y: b.wrist - 0.05, w: 0.05, f: 0.056, x, u: 3, form: (a) => [Math.sin(a * 6) * 0.006, 0.95] }, { y: b.wrist + 0.03, w: 0.035, f: 0.04, x, u: 3 }]);
    }
    if (l.lod === 0) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) l.ball(onTrunk(b, WEAR.MOZART, TINT.GOLD, 6), 0.011, 0.011, 0.007, s * (0.035 + i * 0.004), b.hip + 0.06 + i * 0.075, 0.128 * d + 0.012, i / 4);
    // accordion on the chest
    const box = onTrunk(b, WEAR.ACCORDION, TINT.RED);
    const [ay, az] = [b.hip + 0.27, 0.235];
    for (const s of [-1, 1]) l.box(box, 0.085, 0.36, 0.2, s * 0.17, ay, az, 6, 0.8);
    l.tube({ ...onTrunk(b, WEAR.ACCORDION, TINT.BLACK, 12), axis: 'x', at: [0, ay, az] }, Array.from({ length: 9 }, (_, i) => ({ y: -0.13 + i * 0.0325, w: i % 2 ? 0.155 : 0.17, f: i % 2 ? 0.08 : 0.095, e: 7, u: 0.8, lod: i % 4 ? 0 : 2 })));
    l.box(onTrunk(b, WEAR.ACCORDION, TINT.WHITE), 0.012, 0.32, 0.05, 0.219, ay, az + 0.09, 8, 0.8);
    // white shirt front under a dinner jacket, tie or bow
    l.tube(onTrunk(b, WEAR.SHIRTFRONT, TINT.ACCENT, 8), [
      { y: b.shoulder - 0.27, w: 0.006, f: 0.006, z: 0.118 * d, u: 0.9 }, { y: b.shoulder - 0.23, w: 0.026, f: 0.008, z: 0.122 * d, u: 1 }, { y: b.shoulder - 0.05, w: 0.017, f: 0.008, z: 0.1 * d, u: 1 }, { y: b.shoulder + 0.035, w: 0.02, f: 0.012, z: 0.074 * d, u: 1 },
    ]);
  }
  flag(l, b);
  blanket(l, b);
  if (l.lod === 2) return;
  // chess board between two players
  const z = 0.78;
  l.box(prop(WEAR.CHESS, TINT.WOOD), 0.44, 0.05, 0.44, 0, 0.05, z, 14);
  for (let i = 0; i < 64; i++) if ((i + (i >> 3)) % 2 && l.lod === 0) l.strap(prop(WEAR.CHESS, TINT.PAPER), [[-0.1925 + (i % 8) * 0.055, 0.077, z - 0.219 + (i >> 3) * 0.055], [-0.1925 + (i % 8) * 0.055, 0.077, z - 0.165 + (i >> 3) * 0.055]], 0.054, 0.003);
  const men: Array<[number, number, number, number]> = [[0, 0, 0, 0.05], [2, 0, 0, 0.09], [4, 0, 0, 0.1], [7, 0, 0, 0.06], [1, 1, 0, 0.045], [3, 2, 0, 0.045], [5, 1, 0, 0.045], [6, 3, 0, 0.075], [0, 7, 1, 0.06], [3, 7, 1, 0.1], [5, 6, 1, 0.045], [2, 6, 1, 0.045], [4, 5, 1, 0.045], [6, 7, 1, 0.07], [3, 4, 1, 0.075]];
  for (const [i, j, light, h] of men) {
    const at = (y: number, r: number): Ring => ({ y: 0.076 + y, w: r, f: r, x: -0.1925 + i * 0.055, z: z - 0.1925 + j * 0.055 });
    l.tube(prop(WEAR.CHESS, light ? TINT.PAPER : TINT.BLACK, 7), [at(0, 0.018), at(0.012, 0.016), at(h * 0.6, 0.008), at(h * 0.85, 0.013), at(h, 0.004)]);
  }
}

function dresses(l: Loft, b: Build): void {
  const d = b.depth;
  const skirt = (wear: number, tint: number, n: number): Part => ({ bone: BONE.SKIRT, chain: [b.hipX, b.hip, b.knee, b.ankle], wear, tint, n, open: true, lined: l.lod === 0 });
  const long = (flare: number, folds: number): Ring[] => {
    const fold = (k: number) => (a: number): [number, number] => [Math.cos(a * folds) * k, 0.92 + 0.08 * Math.cos(a * folds)];
    return [
      { y: b.hip + 0.18, w: b.waist + 0.012, f: 0.114 * d, b: 0.104 * d, u: 0 }, { y: b.hip + 0.03, w: b.hips + 0.018, f: 0.122 * d, b: 0.134 * d, u: 0.2, lod: 0 }, { y: b.hip - 0.16, w: b.hips + 0.035 + flare * 0.25, f: 0.14 * d + flare * 0.25, b: 0.15 * d + flare * 0.3, u: 0.7, form: fold(0.004), lod: 1 },
      { y: b.knee, w: b.hips + 0.05 + flare * 0.6, f: 0.165 * d + flare * 0.6, b: 0.18 * d + flare * 0.8, u: 0.8, form: fold(0.01) }, { y: 0.02, w: b.hips + 0.08 + flare, f: 0.2 * d + flare, b: 0.24 * d + flare * 1.5, u: 0.8, form: fold(0.016) },
    ];
  };
  l.tube(skirt(WEAR.GOWN, TINT.BOTTOM, 21), long(0.02, 7));
  l.tube(skirt(WEAR.VEIL, TINT.WHITE, 24), long(0.2, 8));
  flag(l, b);
  blanket(l, b);
  if (l.lod === 2) return;
  const veil = (y: number, w: number, z: number, u: number, gap: number): Ring => ({ y, w, f: 0.09, b: 0.1, z, u, gap, form: (a) => [Math.cos(a * 9) * 0.006, 0.97] });
  l.tube({ ...onHead(b, WEAR.VEIL, TINT.WHITE, 16), lined: true }, [veil(b.hip - 0.05, 0.24, -0.16, 0.2, 1.5), veil(b.shoulder - 0.1, 0.2, -0.09, 0.4, 1.4), veil(b.neck, 0.14, -0.045, 0.8, 1.3), veil(b.top - 0.04, 0.085, -0.02, 1, 1.1), veil(b.top + 0.008, 0.03, -0.03, 1, 1)]);
  // bouquet
  const [x, y] = [b.shoulderX - 0.02, b.wrist - 0.09];
  l.tube(onHand(b, true, WEAR.VEIL, TINT.GREEN, 9), [{ y: y - 0.12, w: 0.014, f: 0.014, x, z: 0.03 }, { y: y + 0.03, w: 0.03, f: 0.03, x, z: 0.04 }, { y: y + 0.08, w: 0.1, f: 0.1, x, z: 0.05, shade: 0.8 }]);
  for (let i = 0; i < (l.lod ? 5 : 13); i++) {
    const a = i * 2.4, r = Math.sqrt(i) * 0.028;
    l.ball(onHand(b, true, WEAR.VEIL, i % 3 ? TINT.ACCENT : TINT.WHITE, 7), 0.031, 0.028, 0.031, x + Math.cos(a) * r, y + 0.115 - r * 0.45, 0.05 + Math.sin(a) * r);
  }
}

export type BodyKind = 'man' | 'woman' | 'child' | 'costume' | 'lady';
export const SKELETONS: Record<BodyKind, Build> = { man: BUILDS.man, woman: BUILDS.woman, child: BUILDS.child, costume: BUILDS.man, lady: BUILDS.woman };

let shapes: Record<BodyKind, Shapes> | null = null;
export const bodyShapes = (): Record<BodyKind, Shapes> =>
  (shapes ??= { man: person(BUILDS.man), woman: person(BUILDS.woman), child: person(BUILDS.child), costume: person(BUILDS.man, costumes), lady: person(BUILDS.woman, dresses) });

// =============================================================================
// ANIMALS
// =============================================================================

/** a loft lying along z: half width, reach up and down around height `h` */
const lying = (z: number, w: number, up: number, down: number, h: number, o: Partial<Ring> = {}): Ring => ({ y: z, w, f: up, b: down, z: h, ...o });

export const DOG = { hip: 0.43, knee: 0.2, ankle: 0.035, x: 0.075, front: 0.19, back: -0.2 };

/** Half a metre at the shoulder. Tints: TOP the coat, BOTTOM belly, legs and muzzle. Wears SHORT_HAIR for hanging, LONG_HAIR for upright ears. */
export const dogShapes = (): Shapes =>
  each((l) => {
    const trunk: Part = { bone: BONE.TORSO, chain: [0, 0, 0, 0], axis: 'z', n: 12, tint: TINT.TOP };
    l.tube(trunk, [
      lying(-0.31, 0.02, 0.03, 0.03, 0.47, { lod: 0 }), lying(-0.29, 0.07, 0.065, 0.075, 0.455), lying(-0.2, 0.09, 0.08, 0.1, 0.445, { lod: 1 }), lying(-0.06, 0.085, 0.085, 0.085, 0.45, { lod: 0 }),
      lying(0.08, 0.1, 0.085, 0.125, 0.45, { lod: 1 }), lying(0.2, 0.1, 0.09, 0.14, 0.455), lying(0.27, 0.075, 0.09, 0.1, 0.475, { lod: 0 }), lying(0.31, 0.04, 0.06, 0.05, 0.49),
    ]);
    const head: Part = { bone: BONE.HEAD, chain: [0, 0.5, 0, 0], z0: 0.22, n: 11, tint: TINT.TOP };
    const tilt = new THREE.Matrix4().makeTranslation(0, 0.5, 0.24).multiply(new THREE.Matrix4().makeRotationX(-0.95));
    l.tube({ ...head, axis: 'z', turn: tilt }, [lying(-0.06, 0.075, 0.08, 0.08, 0, { u: 0.1 }), lying(0.08, 0.062, 0.062, 0.066, 0, { u: 0.6 }), lying(0.2, 0.055, 0.055, 0.055, 0, { u: 1 })]);
    const [hy, hz] = [0.68, 0.36];
    l.tube({ ...head, axis: 'z' }, [
      lying(hz - 0.09, 0.03, 0.03, 0.035, hy, { u: 1, lod: 0 }), lying(hz - 0.06, 0.06, 0.055, 0.055, hy, { u: 1 }), lying(hz, 0.066, 0.062, 0.058, hy, { u: 1, lod: 1 }), lying(hz + 0.045, 0.052, 0.045, 0.055, hy - 0.005, { u: 1, lod: 0 }),
      lying(hz + 0.075, 0.034, 0.018, 0.042, hy - 0.012, { u: 1, tint: TINT.BOTTOM }), lying(hz + 0.14, 0.027, 0.012, 0.032, hy - 0.018, { u: 1 }), lying(hz + 0.162, 0.014, 0.006, 0.02, hy - 0.022, { u: 1 }),
    ]);
    if (l.lod < 2) {
      l.ball({ ...head, tint: TINT.BLACK, n: 8 }, 0.016, 0.012, 0.012, 0, hy - 0.006, hz + 0.158, 1);
      for (const s of [-1, 1]) {
        if (l.lod === 0) l.ball({ ...head, tint: TINT.BLACK, n: 6 }, 0.008, 0.009, 0.006, s * 0.036, hy + 0.018, hz + 0.052, 1);
        l.tube({ ...head, n: 8, wear: WEAR.SHORT_HAIR }, [{ y: hy - 0.07, w: 0.008, f: 0.02, x: s * 0.074, z: hz + 0.005, u: 1 }, { y: hy - 0.02, w: 0.01, f: 0.034, x: s * 0.074, z: hz, u: 1 }, { y: hy + 0.045, w: 0.014, f: 0.024, x: s * 0.05, z: hz - 0.01, u: 1 }]);
        l.tube({ ...head, n: 8, wear: WEAR.LONG_HAIR }, [{ y: hy + 0.03, w: 0.026, f: 0.014, x: s * 0.042, z: hz - 0.02, u: 1 }, { y: hy + 0.08, w: 0.018, f: 0.01, x: s * 0.05, z: hz - 0.02, u: 1 }, { y: hy + 0.125, w: 0.003, f: 0.003, x: s * 0.052, z: hz - 0.014, u: 1 }]);
      }
    }
    // tail
    l.tube({ bone: BONE.TORSO, chain: [0, 0, 0, 0], n: 8, tint: TINT.TOP }, [{ y: 0.46, w: 0.028, f: 0.03, z: -0.29 }, { y: 0.52, w: 0.024, f: 0.024, z: -0.35, lod: 1 }, { y: 0.6, w: 0.02, f: 0.02, z: -0.385, lod: 0 }, { y: 0.7, w: 0.006, f: 0.006, z: -0.375 }]);
    for (const s of [-1, 1])
      for (const fore of [true, false]) {
        const [x, z] = [s * DOG.x * (fore ? 0.9 : 1), fore ? DOG.front : DOG.back];
        const leg: Part = { bone: BONE.PAW, chain: [x, DOG.hip, DOG.knee, DOG.ankle], z0: z, n: 9, tint: TINT.TOP };
        const at = (y: number, w: number, d: number, u: number, o: Partial<Ring> = {}): Ring => ({ y, w, f: d, x, z, u, ...o });
        l.tube(leg, [
          at(DOG.hip + 0.05, 0.03, 0.05, 0), at(DOG.hip, 0.042, fore ? 0.055 : 0.085, 0.4, { lod: 1 }), at(DOG.hip - 0.09, 0.036, fore ? 0.042 : 0.062, 0.95), at(DOG.knee + 0.05, 0.026, 0.032, 1.1, { lod: 1, tint: TINT.BOTTOM }),
          at(DOG.knee, 0.021, 0.025, 1.5), at(DOG.knee - 0.05, 0.018, 0.02, 2, { lod: 0 }), at(DOG.ankle + 0.02, 0.018, 0.02, 2.2, { lod: 1 }), at(0.02, 0.024, 0.036, 3, { z: z + 0.012, lod: 0 }), at(0, 0.02, 0.03, 3, { z: z + 0.012 }),
        ]);
      }
  });

export const PIGEON = { hip: 0.085, knee: 0.045, ankle: 0.008, x: 0.022 };
/** a pigeon's wings: SHORT_HAIR folded, LONG_HAIR spread */
export const FOLDED = 1 << WEAR.SHORT_HAIR, SPREAD = 1 << WEAR.LONG_HAIR;

/** 32 cm from beak to tail. Tints: TOP body, BOTTOM head and bars, COAT wings, ACCENT the shimmering neck, SHOES legs. */
export const pigeonShapes = (): Shapes =>
  each((l) => {
    const trunk: Part = { bone: BONE.TORSO, chain: [PIGEON.hip, 0, 0, 0], axis: 'z', n: 11, tint: TINT.TOP };
    const u = 1;
    l.tube(trunk, [
      lying(-0.17, 0.028, 0.003, 0.003, 0.082, { u, tint: TINT.BOTTOM }), lying(-0.145, 0.027, 0.005, 0.006, 0.086, { u, lod: 1, tint: TINT.TOP }), lying(-0.09, 0.026, 0.014, 0.016, 0.1, { u }), lying(-0.04, 0.045, 0.036, 0.036, 0.115, { u, lod: 1 }),
      lying(0.02, 0.055, 0.046, 0.05, 0.126, { u }), lying(0.065, 0.048, 0.045, 0.052, 0.138, { u, lod: 1 }), lying(0.098, 0.022, 0.03, 0.03, 0.15, { u }),
    ]);
    const head: Part = { bone: BONE.HEAD, chain: [PIGEON.hip, 0.15, 0, 0], z0: 0.06, n: 10 };
    l.tube({ ...head, tint: TINT.ACCENT }, [{ y: 0.14, w: 0.036, f: 0.032, z: 0.062, u: 0 }, { y: 0.175, w: 0.024, f: 0.024, z: 0.082, u: 0.5, lod: 1, tint: TINT.BOTTOM }, { y: 0.2, w: 0.02, f: 0.021, z: 0.092, u: 1, lod: 0 }, { y: 0.215, w: 0.0205, f: 0.024, z: 0.097, u: 1 }, { y: 0.232, w: 0.012, f: 0.014, z: 0.096, u: 1 }]);
    if (l.lod < 2) l.tube({ ...head, tint: TINT.BLACK, axis: 'z', n: 6 }, [lying(0.115, 0.006, 0.006, 0.006, 0.212, { u: 1 }), lying(0.138, 0.0015, 0.002, 0.002, 0.206, { u: 1 })]);
    if (l.lod === 0) for (const s of [-1, 1]) l.ball({ ...head, tint: TINT.RED, n: 6 }, 0.003, 0.004, 0.004, s * 0.0185, 0.218, 0.106, 1);
    for (const [s, bone] of [[-1, BONE.LEG_L], [1, BONE.LEG_R]] as const) {
      // folded: a shell along the flank with two dark bars, tips crossing over the tail
      const wing: Part = { ...trunk, wear: WEAR.SHORT_HAIR, tint: TINT.COAT, n: 9 };
      const at = (z: number, w: number, h: number, y: number, x: number, o: Partial<Ring> = {}) => lying(z, w, h, h, y, { x: -s * x, u, ...o });
      l.tube(wing, [
        at(0.06, 0.008, 0.02, 0.14, 0.04), at(0.03, 0.013, 0.036, 0.135, 0.046, { lod: 0 }), at(-0.02, 0.014, 0.036, 0.13, 0.044, { tint: TINT.BOTTOM }), at(-0.034, 0.013, 0.034, 0.127, 0.042, { lod: 0, tint: TINT.COAT }),
        at(-0.052, 0.012, 0.03, 0.122, 0.038, { lod: 0, tint: TINT.BOTTOM }), at(-0.066, 0.011, 0.026, 0.118, 0.034, { tint: TINT.COAT }), at(-0.105, 0.007, 0.014, 0.106, 0.022, { lod: 0, tint: TINT.BOTTOM }), at(-0.155, 0.003, 0.005, 0.096, 0.012),
      ]);
      const open: Part = { bone: BONE.WING, chain: [s * 0.035, 0.155, PIGEON.hip, 0], wear: WEAR.LONG_HAIR, axis: 'x', n: 8, tint: TINT.COAT };
      const span = (x: number, chord: number, z: number, t: number, w: number, o: Partial<Ring> = {}): Ring => ({ y: s * x, w: t, f: chord, b: chord, z, u: w, ...o });
      const ribs = [span(0.02, 0.06, 0.005, 0.01, 0), span(0.13, 0.062, 0.012, 0.007, 0, { lod: 1 }), span(0.2, 0.052, 0.006, 0.005, 0.4, { tint: TINT.BOTTOM }), span(0.28, 0.034, -0.012, 0.003, 1, { lod: 1 }), span(0.335, 0.008, -0.034, 0.002, 1)];
      l.tube({ ...open, at: [0, 0.155, 0] }, ribs);
      if (l.lod === 2) continue;
      const x = s * PIGEON.x;
      const leg: Part = { bone, chain: [x, PIGEON.hip, PIGEON.knee, PIGEON.ankle], z0: -0.0001, n: 6, tint: TINT.SHOES };
      l.tube(leg, [{ y: PIGEON.hip, w: 0.013, f: 0.015, x, u: 0.6, tint: TINT.TOP }, { y: PIGEON.knee + 0.006, w: 0.005, f: 0.006, x, u: 1.2, tint: TINT.SHOES }, { y: PIGEON.knee, w: 0.0035, f: 0.0035, x, u: 1.5 }, { y: PIGEON.ankle, w: 0.003, f: 0.003, x, u: 2.5 }, { y: 0.002, w: 0.004, f: 0.004, x, u: 3 }]);
      for (const a of [-0.5, 0, 0.5]) l.strap({ ...leg }, [[x, 0.003, -0.004], [x + Math.sin(a) * 0.028, 0.003, Math.cos(a) * 0.028]], 0.005, 0.004, 3);
    }
  });

/** Mallard on the water, 55 cm long; y 0 is the waterline. Slots: A flanks, B head, C back. */
export function duckGeometry(): THREE.BufferGeometry {
  const make = (lod: 0 | 1) => {
    const b = new PartBuilder();
    const add = (draw: (l: Loft, p: Part) => void, o: { slot?: number; color?: string }) => {
      const l = new Loft(lod);
      draw(l, { bone: BONE.PROP, chain: [0, 0, 0, 0], axis: 'z', n: 16 });
      b.add(l.build(), 0, 0, 0, o);
    };
    add((l, p) => l.tube(p, [lying(-0.24, 0.02, 0.012, 0.012, 0.1), lying(-0.19, 0.06, 0.035, 0.05, 0.085), lying(-0.08, 0.1, 0.065, 0.11, 0.06), lying(0.05, 0.105, 0.065, 0.12, 0.06), lying(0.11, 0.09, 0.06, 0.1, 0.065)]), { slot: SLOT.A });
    add((l, p) => l.tube(p, [lying(0.1, 0.093, 0.064, 0.104, 0.066), lying(0.16, 0.068, 0.062, 0.075, 0.08), lying(0.2, 0.03, 0.036, 0.035, 0.09)]), { color: '#4e3024' });
    add((l, p) => l.tube(p, [lying(-0.25, 0.012, 0.006, 0.006, 0.118), lying(-0.17, 0.062, 0.03, 0.02, 0.105), lying(-0.05, 0.1, 0.05, 0.03, 0.09), lying(0.06, 0.094, 0.048, 0.03, 0.088), lying(0.12, 0.05, 0.03, 0.02, 0.09)]), { slot: SLOT.C });
    add((l, p) => l.tube(p, [lying(-0.3, 0.02, 0.005, 0.005, 0.115), lying(-0.22, 0.045, 0.014, 0.016, 0.1), lying(-0.18, 0.05, 0.02, 0.02, 0.09)]), { color: '#d9d5ca' });
    for (const s of [-1, 1]) add((l, p) => l.tube({ ...p, n: 7 }, [lying(-0.13, 0.004, 0.014, 0.014, 0.088, { x: s * 0.098 }), lying(-0.07, 0.006, 0.018, 0.018, 0.084, { x: s * 0.106 }), lying(-0.02, 0.004, 0.014, 0.014, 0.084, { x: s * 0.108 })]), { color: '#33487e' });
    const neck = (l: Loft, p: Part, r: Ring[]) => l.tube({ ...p, axis: 'y', n: 13 }, r);
    add((l, p) => neck(l, p, [{ y: 0.12, w: 0.052, f: 0.05, z: 0.15 }, { y: 0.16, w: 0.04, f: 0.04, z: 0.165 }]), { color: '#4e3024' });
    add((l, p) => neck(l, p, [{ y: 0.158, w: 0.041, f: 0.041, z: 0.165 }, { y: 0.172, w: 0.039, f: 0.039, z: 0.17 }]), { color: '#e4e0d6' });
    add((l, p) => neck(l, p, [{ y: 0.17, w: 0.037, f: 0.037, z: 0.17 }, { y: 0.21, w: 0.034, f: 0.036, z: 0.18 }, { y: 0.245, w: 0.038, f: 0.05, b: 0.044, z: 0.19 }, { y: 0.275, w: 0.032, f: 0.04, z: 0.19 }, { y: 0.29, w: 0.012, f: 0.016, z: 0.188 }]), { slot: SLOT.B });
    add((l, p) => l.tube({ ...p, n: 9 }, [lying(0.225, 0.02, 0.014, 0.014, 0.24), lying(0.26, 0.018, 0.007, 0.007, 0.232), lying(0.29, 0.02, 0.004, 0.004, 0.229), lying(0.298, 0.01, 0.002, 0.002, 0.229)]), { color: '#b39a3a' });
    if (!lod) for (const s of [-1, 1]) add((l, p) => l.ball({ ...p, axis: 'y', n: 7 }, 0.005, 0.006, 0.006, s * 0.035, 0.255, 0.215), { color: '#0d0c0c' });
    return b.build();
  };
  const near = make(0);
  near.userData.far = make(1).userData.far;
  return near;
}

