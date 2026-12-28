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

export const DOG = { hip: 0.43, knee: 0.2, ankle: 0.03, x: 0.078, front: 0.17, back: -0.2 };
/** a dog's stifle sits higher than its wrist */
const STIFLE = 0.27;

/**
 * 56 cm at the withers. Tints: TOP the coat, BOTTOM chest, belly and muzzle, HAIR the ears, SHOES the feet, ACCENT the collar.
 * Wears SHORT_HAIR for hanging, LONG_HAIR for upright ears, VEIL for a long coat with a plume of a tail.
 */
export const dogShapes = (): Shapes =>
  each((l) => {
    /** hair lies in locks: streaks of light and shade that run back along the body */
    const fur = (rings: Ring[], k = 1): Ring[] => (l.lod ? rings : rings.map((r, i) => ({ ...r, form: (a: number): [number, number] => [Math.sin(a * 9 + i * 1.9) * 0.0014 * k, 0.93 + 0.045 * Math.sin(a * 13 + i * 2.3) + 0.025 * Math.sin(a * 7 - i * 1.1)] })));
    const trunk: Part = { bone: BONE.TORSO, chain: [0, 0, 0, 0], axis: 'z', n: 30, tint: TINT.TOP };
    // croup, tucked-up loin, deep chest down to the elbows, breastbone
    const back: Ring[] = [
      lying(-0.315, 0.012, 0.02, 0.02, 0.47, { lod: 0 }), lying(-0.3, 0.05, 0.045, 0.055, 0.47), lying(-0.265, 0.076, 0.066, 0.085, 0.468, { lod: 1 }), lying(-0.2, 0.086, 0.078, 0.108, 0.462), lying(-0.13, 0.08, 0.08, 0.098, 0.458, { lod: 0 }),
      lying(-0.07, 0.08, 0.08, 0.1, 0.456, { lod: 1 }), lying(0.02, 0.095, 0.08, 0.142, 0.456), lying(0.1, 0.104, 0.086, 0.172, 0.457, { lod: 1 }), lying(0.17, 0.1, 0.1, 0.178, 0.46), lying(0.225, 0.088, 0.092, 0.15, 0.47, { lod: 0 }),
      lying(0.265, 0.066, 0.075, 0.105, 0.475, { lod: 1 }), lying(0.29, 0.03, 0.045, 0.05, 0.47),
    ];
    l.tube(trunk, fur(back));
    if (l.lod < 2) l.tube({ ...trunk, n: 10, tint: TINT.BOTTOM }, [
      lying(-0.16, 0.01, 0.01, 0.02, 0.365, { lod: 0 }), lying(-0.1, 0.045, 0.02, 0.022, 0.374), lying(0.02, 0.058, 0.03, 0.04, 0.355), lying(0.12, 0.06, 0.04, 0.052, 0.337), lying(0.19, 0.056, 0.05, 0.056, 0.345, { lod: 0 }), lying(0.24, 0.05, 0.07, 0.05, 0.385), lying(0.284, 0.034, 0.05, 0.045, 0.435), lying(0.296, 0.008, 0.02, 0.02, 0.45, { lod: 0 }),
    ]);
    // the neck comes forward out of the shoulders
    const head: Part = { bone: BONE.HEAD, chain: [0, 0.5, 0, 0], z0: 0.2, n: 22, tint: TINT.TOP };
    const tilt = new THREE.Matrix4().makeTranslation(0, 0.488, 0.165).multiply(new THREE.Matrix4().makeRotationX(-0.72));
    l.tube({ ...head, axis: 'z', turn: tilt }, fur([lying(-0.03, 0.078, 0.07, 0.1, 0, { u: 0 }), lying(0.05, 0.075, 0.07, 0.092, 0, { u: 0.25, lod: 1 }), lying(0.12, 0.063, 0.062, 0.074, 0, { u: 0.65 }), lying(0.2, 0.056, 0.055, 0.06, 0, { u: 1, lod: 1 }), lying(0.25, 0.05, 0.05, 0.05, 0, { u: 1 })]));
    if (l.lod < 2) l.tube({ ...head, axis: 'z', turn: tilt, tint: TINT.ACCENT }, [lying(0.128, 0.064, 0.063, 0.075, 0, { u: 0.68 }), lying(0.133, 0.0665, 0.066, 0.077, 0, { u: 0.7, lod: 0 }), lying(0.15, 0.0655, 0.0645, 0.0745, 0, { u: 0.78, lod: 0 }), lying(0.156, 0.062, 0.061, 0.07, 0, { u: 0.8 })]);
    // skull, stop, muzzle; the lower jaw by itself
    const [hy, hz] = [0.655, 0.385];
    l.tube({ ...head, axis: 'z' }, [
      lying(hz - 0.1, 0.02, 0.02, 0.03, hy - 0.004, { u: 1, lod: 0 }), lying(hz - 0.08, 0.05, 0.043, 0.05, hy, { u: 1 }), lying(hz - 0.04, 0.066, 0.057, 0.06, hy, { u: 1, lod: 1 }), lying(hz + 0.005, 0.067, 0.056, 0.062, hy, { u: 1 }), lying(hz + 0.035, 0.057, 0.046, 0.058, hy - 0.002, { u: 1, lod: 0 }),
      lying(hz + 0.058, 0.043, 0.027, 0.05, hy - 0.006, { u: 1, lod: 1 }), lying(hz + 0.08, 0.035, 0.017, 0.038, hy - 0.012, { u: 1, tint: TINT.BOTTOM }), lying(hz + 0.125, 0.032, 0.015, 0.034, hy - 0.016, { u: 1, lod: 0 }), lying(hz + 0.15, 0.028, 0.013, 0.03, hy - 0.018, { u: 1 }), lying(hz + 0.166, 0.013, 0.007, 0.016, hy - 0.019, { u: 1 }),
    ]);
    if (l.lod < 2) {
      l.tube({ ...head, axis: 'z', n: 10, tint: TINT.BOTTOM }, [lying(hz + 0.02, 0.034, 0.02, 0.018, hy - 0.046, { u: 1, shade: 0.8 }), lying(hz + 0.09, 0.024, 0.012, 0.013, hy - 0.052, { u: 1, shade: 0.8 }), lying(hz + 0.14, 0.017, 0.008, 0.009, hy - 0.05, { u: 1, shade: 0.75 }), lying(hz + 0.15, 0.006, 0.004, 0.004, hy - 0.049, { u: 1, lod: 0 })]);
      l.ball({ ...head, tint: TINT.BLACK, n: 9 }, 0.0165, 0.012, 0.012, 0, hy - 0.007, hz + 0.163, 1);
      for (const s of [-1, 1]) {
        if (l.lod === 0) {
          l.ball({ ...head, tint: TINT.BLACK, n: 8 }, 0.0085, 0.0095, 0.008, s * 0.036, hy + 0.017, hz + 0.0465, 1);
          // brow and lip
          l.ball({ ...head, n: 7 }, 0.015, 0.008, 0.012, s * 0.034, hy + 0.031, hz + 0.037, 1);
          l.ball({ ...head, n: 7, tint: TINT.BOTTOM }, 0.014, 0.02, 0.036, s * 0.02, hy - 0.034, hz + 0.115, 1);
        }
        const ear: Part = { ...head, n: 9, tint: TINT.HAIR };
        const flap = (y: number, w: number, f: number, x: number, z: number, o: Partial<Ring> = {}): Ring => ({ y: hy + y, w, f, x: s * x, z: hz + z, u: 1, ...o });
        l.tube({ ...ear, wear: WEAR.SHORT_HAIR }, [flap(-0.082, 0.003, 0.008, 0.072, 0.008), flap(-0.066, 0.006, 0.024, 0.075, 0.004, { lod: 0 }), flap(-0.03, 0.007, 0.036, 0.077, -0.004), flap(0.012, 0.008, 0.036, 0.074, -0.016, { lod: 0 }), flap(0.038, 0.012, 0.03, 0.06, -0.024), flap(0.05, 0.008, 0.016, 0.044, -0.026)]);
        l.tube({ ...ear, wear: WEAR.LONG_HAIR }, [flap(0.025, 0.028, 0.016, 0.044, -0.03), flap(0.055, 0.027, 0.013, 0.05, -0.032, { lod: 0 }), flap(0.09, 0.017, 0.009, 0.055, -0.03), flap(0.122, 0.003, 0.003, 0.056, -0.024)]);
      }
    }
    // tail: carried in a low sabre; long-coated dogs have a plume
    const tail: Part = { bone: BONE.TORSO, chain: [0, 0, 0, 0], n: 9, tint: TINT.TOP };
    const sweep: Array<[number, number, number]> = [[0.49, -0.285, 0.026], [0.487, -0.33, 0.023], [0.465, -0.385, 0.019], [0.455, -0.44, 0.015], [0.468, -0.49, 0.011], [0.492, -0.525, 0.004]];
    l.tube({ ...tail, axis: 'z' }, sweep.map(([y, z, r], i) => lying(z, r, r, r, y, { lod: i % 2 ? 1 : 2 })));
    if (l.lod < 2) {
      l.tube({ ...tail, axis: 'z', wear: WEAR.VEIL, n: 11 }, sweep.map(([y, z], i) => { const r = [0.03, 0.04, 0.052, 0.055, 0.042, 0.006][i]; return { ...lying(z, r * 0.6, r * 0.5, r * 1.3, y), form: (a: number): [number, number] => [Math.sin(a * 5 + i) * 0.004, 0.94] }; }));
      const shag = (z: number, w: number, up: number, down: number, h: number): Ring => ({ ...lying(z, w, up, down, h), form: (a) => [Math.sin(a * 7 + z * 40) * 0.007, 0.93 + 0.07 * Math.sin(a * 7 + z * 40)] });
      l.tube({ ...trunk, wear: WEAR.VEIL, n: 26 }, [shag(-0.3, 0.05, 0.05, 0.09, 0.47), shag(-0.24, 0.095, 0.08, 0.14, 0.465), shag(-0.1, 0.095, 0.09, 0.135, 0.458), shag(0.05, 0.11, 0.092, 0.19, 0.457), shag(0.17, 0.118, 0.11, 0.21, 0.462), shag(0.25, 0.1, 0.1, 0.17, 0.48), shag(0.305, 0.05, 0.07, 0.09, 0.48)]);
      l.tube({ ...head, axis: 'z', turn: tilt, wear: WEAR.VEIL, n: 22 }, [{ ...shag(-0.02, 0.085, 0.075, 0.12, 0), u: 0 }, { ...shag(0.08, 0.088, 0.075, 0.115, 0), u: 0.4 }, { ...shag(0.17, 0.076, 0.066, 0.085, 0), u: 0.9 }, { ...shag(0.22, 0.056, 0.05, 0.05, 0), u: 1 }]);
    }
    for (const s of [-1, 1])
      for (const fore of [true, false]) {
        const [x, z] = [s * DOG.x * (fore ? 0.92 : 1), fore ? DOG.front : DOG.back];
        const leg: Part = { bone: BONE.PAW, chain: [x, DOG.hip, fore ? DOG.knee : STIFLE, DOG.ankle], z0: z, n: 11, tint: TINT.TOP };
        const at = (y: number, w: number, d: number, off: number, u: number, o: Partial<Ring> = {}): Ring => ({ y, w, f: d, x, z: z + off, u, ...o });
        l.tube(leg, fur(fore ? [
          // shoulder and upper arm, elbow, forearm, wrist, pastern
          at(0.52, 0.016, 0.035, -0.02, 0, { x: x * 0.75, lod: 0 }), at(0.485, 0.034, 0.062, -0.01, 0, { x: x * 0.88 }), at(0.42, 0.038, 0.066, 0, 0.3, { lod: 1 }), at(0.35, 0.034, 0.052, -0.008, 0.85), at(0.3, 0.028, 0.036, -0.012, 1, { lod: 0 }),
          at(0.24, 0.0225, 0.027, -0.004, 1.15, { lod: 1 }), at(0.175, 0.0205, 0.0225, 0, 1.6), at(0.155, 0.021, 0.022, 0.001, 1.9, { lod: 0, tint: TINT.SHOES }), at(0.115, 0.017, 0.0175, -0.003, 2, { lod: 0, tint: TINT.SHOES }), at(0.06, 0.018, 0.018, 0.002, 2.1, { tint: TINT.SHOES }), at(0.025, 0.019, 0.02, 0.006, 3, { tint: TINT.SHOES, lod: 1 }),
        ] : [
          // haunch, stifle forward, hock back, upright to the foot
          at(0.51, 0.02, 0.05, -0.02, 0, { x: x * 0.7, lod: 0 }), at(0.47, 0.036, 0.08, -0.012, 0, { x: x * 0.86 }), at(0.41, 0.043, 0.09, 0, 0.35, { lod: 1 }), at(0.345, 0.041, 0.076, 0.012, 0.8), at(0.295, 0.035, 0.058, 0.02, 1.1, { lod: 0 }),
          at(0.25, 0.029, 0.042, 0.012, 1.6, { lod: 1 }), at(0.205, 0.0225, 0.03, -0.018, 2), at(0.165, 0.018, 0.024, -0.046, 2, { lod: 0 }), at(0.14, 0.0185, 0.026, -0.06, 2, { lod: 1, tint: TINT.SHOES }), at(0.11, 0.016, 0.018, -0.054, 2, { lod: 0, tint: TINT.SHOES }), at(0.055, 0.0165, 0.0175, -0.034, 2.1, { tint: TINT.SHOES }), at(0.025, 0.018, 0.02, -0.022, 3, { tint: TINT.SHOES, lod: 1 }),
        ], 0.6));
        const to = fore ? 0.006 : -0.022;
        l.tube({ ...leg, axis: 'z', n: 10, tint: TINT.SHOES }, [
          { ...lying(z + to - 0.024, 0.014, 0.012, 0.013, 0.014), x: -x, u: 3 }, { ...lying(z + to, 0.022, 0.019, 0.014, 0.015), x: -x, u: 3, lod: 1 }, { ...lying(z + to + 0.026, 0.027, 0.015, 0.014, 0.015), x: -x, u: 3 }, { ...lying(z + to + 0.046, 0.022, 0.009, 0.012, 0.013), x: -x, u: 3 },
        ]);
        if (l.lod === 0) for (const [i, t] of [[-1.5, 0.036], [-0.5, 0.046], [0.5, 0.046], [1.5, 0.036]]) {
          l.ball({ ...leg, n: 7, tint: TINT.SHOES }, 0.0085, 0.0105, 0.0145, x + i * 0.0145, 0.0115, z + to + t, 3);
          l.ball({ ...leg, n: 5, tint: TINT.BLACK }, 0.0028, 0.003, 0.006, x + i * 0.0145, 0.0075, z + to + t + 0.0145, 3);
        }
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

