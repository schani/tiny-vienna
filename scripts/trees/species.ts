/** What the trees of the district are like: how they grow, their leaves and their bark. Sizes in metres. */
import type { Habit } from './grow.ts';
import type { Scan, Spray } from './twigs.ts';

type P2 = [number, number];
const herb = (name: string, no: string, base: P2, tip: P2): Scan => ({ file: `${name}/2020_year._Herbarium._${no}.jpg`, base, tip });
const LIME = (no: string) => `Tilia_cordata._img_${no}`, MAPLE = (no: string) => `Acer_platanoides._img_${no}`;
/** leaves on a sheet of ambientCG: foot and tip of each blade, as shares of the sheet */
const sheet = (no: string, ...leaves: Array<[P2, P2]>): Scan[] => leaves.map(([base, tip]) => ({ file: `acg/LeafSet${no}/LeafSet${no}_1K-JPG_Color.jpg`, mask: `acg/LeafSet${no}/LeafSet${no}_1K-JPG_Opacity.jpg`, base, tip, pick: true }));

const TOOTHED = sheet('014', [[0.167, 0.433], [0.167, 0.058]], [[0.494, 0.419], [0.49, 0.031]], [[0.831, 0.423], [0.804, 0.054]], [[0.185, 0.919], [0.181, 0.546]], [[0.519, 0.915], [0.519, 0.531]], [[0.846, 0.908], [0.835, 0.538]]);
const OVAL = sheet('024', [[0.175, 0.314], [0.171, 0.012]], [[0.498, 0.302], [0.5, 0.012]], [[0.829, 0.314], [0.825, 0.012]], [[0.498, 0.642], [0.494, 0.35]]);
const HEART = sheet('004', [[0.231, 0.358], [0.217, 0.042]], [[0.496, 0.367], [0.498, 0.044]], [[0.775, 0.363], [0.79, 0.058]]);
const ELM = sheet('005', [[0.871, 0.775], [0.887, 0.07]], [[0.567, 0.74], [0.556, 0.095]]);
const OAK = sheet('016', [[0.173, 0.442], [0.169, 0.035]], [[0.2, 0.93], [0.183, 0.56]], [[0.49, 0.93], [0.508, 0.573]]);
const BOX = sheet('002', [[0.179, 0.45], [0.185, 0.068]], [[0.5, 0.465], [0.485, 0.08]], [[0.845, 0.45], [0.83, 0.1]], [[0.19, 0.94], [0.206, 0.585]]);
const SHARP = sheet('010', [[0.267, 0.34], [0.196, 0.048]], [[0.74, 0.317], [0.74, 0.048]], [[0.277, 0.817], [0.198, 0.54]]);

const base = { tilt: 0.55, droop: 0.35, fold: 0.22, wood: [96, 78, 62] as [number, number, number], thick: 0.0035, order: 'alternate' as const, twigs: 4 };
export const SPRAYS: Record<string, Spray> = {
  tilia: { ...base, scans: [herb('tilia', LIME('003'), [0.523, 0.803], [0.573, 0.02]), herb('tilia', LIME('007'), [0.479, 0.829], [0.489, 0.02]), herb('tilia', LIME('011'), [0.503, 0.768], [0.52, 0.013])], span: 0.28, gap: 0.034, blade: [0.042, 0.075], stalk: 0.022, twigs: 2, green: [73, 89, 42] },
  acer: { ...base, scans: [herb('acer', MAPLE('011'), [0.484, 0.786], [0.513, 0.02]), herb('acer', MAPLE('013'), [0.465, 0.821], [0.423, 0.028])], span: 0.34, order: 'opposite', twigs: 1, gap: 0.07, blade: [0.067, 0.109], stalk: 0.045, tilt: 0.5, droop: 0.4, fold: 0.18, green: [56, 76, 41], transmission: 0.42, thick: 0.004 },
  platanus: { ...base, scans: [{ file: 'platane/Ahornblaettrige_platane.jpg', base: [0.515, 0.735], tip: [0.535, 0], pick: true, inPart: true }, { file: 'platane/Ahornblatt_01_KMJ.jpg', base: [0.506, 0.775], tip: [0.51, 0], pick: true, inPart: true }], span: 0.42, twigs: 1, gap: 0.082, blade: [0.08, 0.135], stalk: 0.035, tilt: 0.7, droop: 0.4, fold: 0.25, green: [60, 80, 45], transmission: 0.39, thick: 0.0045 },
  celtis: { ...base, scans: TOOTHED, slim: 0.79, span: 0.34, twigs: 4, gap: 0.018, blade: [0.055, 0.102], stalk: 0.012, tilt: 0.48, droop: 0.72, green: [36, 52, 34], transmission: 0.31, thick: 0.0028 },
  aesculus: { ...base, scans: TOOTHED, slim: 0.56, late: 0.7, span: 0.46, order: 'opposite', twigs: 0, gap: 0.16, blade: [0.09, 0.15], stalk: 0.08, compound: { kind: 'palm', leaflets: 7, rib: 0 }, tilt: 0.45, droop: 0.6, fold: 0.2, green: [60, 82, 38], thick: 0.006 },
  sophora: { ...base, scans: OVAL, slim: 0.72, span: 0.36, twigs: 0, gap: 0.055, blade: [0.028, 0.042], stalk: 0.02, compound: { kind: 'feather', leaflets: 13, rib: 0.14 }, green: [70, 90, 46], thick: 0.0035 },
  robinia: { ...base, scans: OVAL, slim: 0.85, span: 0.6, twigs: 2, gap: 0.09, blade: [0.03, 0.046], stalk: 0.025, compound: { kind: 'feather', leaflets: 15, rib: 0.17 }, droop: 0.5, green: [86, 104, 58], thick: 0.0032 },
  fraxinus: { ...base, scans: TOOTHED, slim: 0.72, span: 0.44, order: 'opposite', twigs: 0, gap: 0.09, blade: [0.05, 0.08], stalk: 0.03, compound: { kind: 'feather', leaflets: 11, rib: 0.17 }, droop: 0.5, green: [66, 88, 42], thick: 0.005 },
  ulmus: { ...base, scans: ELM, span: 0.46, twigs: 5, gap: 0.028, blade: [0.045, 0.085], stalk: 0.006, tilt: 0.45, droop: 0.3, green: [66, 86, 44], thick: 0.0028 },
  prunus: { ...base, scans: TOOTHED, slim: 0.85, span: 0.28, twigs: 3, gap: 0.024, blade: [0.045, 0.078], stalk: 0.022, droop: 0.6, fold: 0.35, green: [70, 88, 44], wood: [92, 66, 56] },
  quercus: { ...base, scans: OAK, span: 0.3, twigs: 2, gap: 0.03, blade: [0.055, 0.095], stalk: 0.008, tilt: 0.6, green: [66, 84, 42], thick: 0.004 },
  fagus: { ...base, scans: OVAL, span: 0.28, twigs: 2, gap: 0.028, blade: [0.04, 0.07], stalk: 0.01, tilt: 0.4, green: [64, 86, 42], thick: 0.0028 },
  catalpa: { ...base, scans: HEART, span: 0.42, twigs: 1, gap: 0.0825, blade: [0.085, 0.145], stalk: 0.05, tilt: 0.45, droop: 0.5, green: [74, 94, 46], thick: 0.005 },
  betula: { ...base, scans: TOOTHED, slim: 1.15, span: 0.44, twigs: 6, gap: 0.026, blade: [0.035, 0.06], stalk: 0.02, droop: 0.4, green: [74, 94, 46], wood: [74, 54, 46], thick: 0.0022 },
  ginkgo: { ...base, scans: [{ file: 'fan', base: [0.5, 0.98], tip: [0.5, 0.05] }], span: 0.28, twigs: 1, gap: 0.034, blade: [0.04, 0.062], stalk: 0.03, green: [92, 114, 60] },
  pinus: { ...base, scans: [], span: 0.3, order: 'tuft', twigs: 0, gap: 0.01, blade: [0, 0], stalk: 0, needles: { length: 0.088, many: 56, each: 'tuft' }, green: [57, 72, 45], wood: [107, 76, 54], thick: 0.004 },
  taxus: { ...base, scans: [], span: 0.3, twigs: 0, gap: 0.0051, blade: [0, 0], stalk: 0, needles: { length: 0.028, many: 2, each: 'yew' }, green: [43, 73, 53], wood: [69, 41, 28], thick: 0.0028 },
  picea: { ...base, scans: [], span: 0.3, twigs: 0, gap: 0.0042, blade: [0, 0], stalk: 0, needles: { length: 0.018, many: 2, each: 'comb' }, green: [54, 78, 52], wood: [104, 84, 62], thick: 0.0026 },
  /** flowers of cherries, apples and magnolias on twigs without leaves, white: the page gives them their colour */
  bloom: { ...base, scans: [{ file: 'petal', base: [0.5, 0.98], tip: [0.5, 0.03] }], span: 0.3, twigs: 2, gap: 0.0105, blade: [0.011, 0.017], stalk: 0.016, compound: { kind: 'flower', leaflets: 5, rib: 0 }, tilt: 0.9, droop: 0.1, fold: 0.1, green: [232, 228, 226], wood: [84, 64, 56], thick: 0.003 },
  /** the flowers of the horse chestnut, white as well */
  candle: { ...base, scans: [{ file: 'petal', base: [0.5, 0.98], tip: [0.5, 0.03] }], span: 0.26, order: 'candle', twigs: 0, gap: 0.0042, blade: [0.011, 0.017], stalk: 0, compound: { kind: 'flower', leaflets: 5, rib: 0 }, tilt: 0.6, droop: 0.1, fold: 0.1, green: [236, 230, 218], wood: [112, 122, 70], thick: 0.004 },
  /** The open, branching summer panicle of Koelreuteria, just after the chestnut flowers. */
  panicle: { ...base, scans: [{ file: 'petal', base: [0.5, 0.98], tip: [0.5, 0.03] }], span: 0.39, order: 'panicle', twigs: 13, gap: 0.014, blade: [0.007, 0.012], stalk: 0, compound: { kind: 'flower', leaflets: 4, rib: 0 }, tilt: 0.6, droop: 0.12, fold: 0.14, green: [249, 195, 35], wood: [135, 142, 41], thick: 0.003 },
  elm: { ...base, scans: ELM, span: 0.36, twigs: 4, gap: 0.022, blade: [0.06, 0.107], stalk: 0.007, tilt: 0.47, droop: 0.4, green: [43, 65, 44], transmission: 0.33, thick: 0.003 },
  goldenrain: { ...base, scans: TOOTHED, slim: 0.82, span: 0.46, twigs: 0, gap: 0.043, blade: [0.042, 0.074], stalk: 0.025, compound: { kind: 'feather', leaflets: 11, rib: 0.19 }, tilt: 0.5, droop: 0.54, green: [63, 85, 41], thick: 0.004 },
  vitis: { ...base, scans: SHARP, span: 0.5, twigs: 3, gap: 0.05, blade: [0.08, 0.13], stalk: 0.06, tilt: 0.5, droop: 0.5, green: [68, 92, 40], thick: 0.003 },
};

/** drawn for the ground only: on the tree others stand for them */
export const LYING = ['robinia', 'ulmus', 'betula', 'vitis'];

/** Tufts for bushes, hedges and creepers, whose colour comes from the plant; the names are those of the cells in src/geometry/trees.ts. Sizes as shares of a tuft. */
const tuft = { ...base, span: 1, twigs: 0, gap: 1, stalk: 0.03, tilt: 0.7, green: [186, 190, 176] as [number, number, number], thick: 0.004 };
export const TUFTS: Array<[string, number, Spray]> = [
  ['ovate', 120, { ...tuft, scans: OVAL, slim: 0.72, blade: [0.11, 0.17] }],
  ['lobed', 70, { ...tuft, scans: SHARP, blade: [0.15, 0.23] }],
  ['fan', 90, { ...tuft, scans: TOOTHED, slim: 0.95, blade: [0.14, 0.21] }],
  ['feather', 26, { ...tuft, scans: OVAL, slim: 0.72, blade: [0.07, 0.1], compound: { kind: 'feather', leaflets: 11, rib: 0.26 } }],
  ['blossom', 46, { ...tuft, scans: [{ file: 'petal', base: [0.5, 0.98], tip: [0.5, 0.03] }], blade: [0.045, 0.075], fold: 0.1, droop: 0.15, compound: { kind: 'flower', leaflets: 5, rib: 0 }, green: [225, 222, 218] }],
  ['small', 90, { ...tuft, scans: BOX, blade: [0.15, 0.24], stalk: 0.0 }],
];

/** Leaves as they lie on the ground, 0.6 m of it in each picture, the kinds in the order of the page (src/geometry/flora/litter.ts). Feathered leaves fall to pieces. */
export const LITTER = ['tilia', 'acer', 'platanus', 'ulmus', 'aesculus', 'sophora', 'quercus', 'catalpa', 'ginkgo', 'betula', 'vitis', 'fraxinus'].map((name): Spray => {
  const s = SPRAYS[name], size = (s.blade[0] + s.blade[1]) / 2;
  return { ...s, span: 0.6, compound: undefined, stalk: s.compound ? 0.004 : s.stalk * 0.8, tilt: 0.35, fold: 0.35, droop: 0.5, green: [150, 150, 150], twigs: Math.round(Math.min(16, (0.15 * 0.36) / (size * size * 0.55 * (s.slim ?? 1)))) };
});

export const BARKS: Record<string, { from: string; /** metres across and up */ size: P2; tone: [number, number, number]; /** how much of the photograph's own colours stay */ keep: number; contrast?: number; /** 0: broad changes of light stay, 1: none */ even?: number; /** knots to be covered: x, y, radius, and the place that covers them */ mend?: Array<[number, number, number, number, number]>; crop?: string }> = {
  furrowed: { from: 'bark_brown_02', size: [0.8, 0.8], tone: [92, 84, 75], keep: 0.35, contrast: 1.15, mend: [[0.17, 0.38, 0.1, 0.36, 0.42], [0.1, 0.74, 0.14, 0.36, 0.68], [0.64, 0.58, 0.14, 0.4, 0.4], [0.84, 0.51, 0.13, 0.38, 0.72], [0.92, 0.89, 0.13, 0.36, 0.25], [0.51, 0.25, 0.08, 0.36, 0.36], [0.63, 0.12, 0.08, 0.36, 0.55]] },
  plane: { from: 'japanese_sycamore', size: [1.25, 2.5], tone: [152, 146, 124], keep: 0.9, even: 0.4, contrast: 1.25 },
  smooth: { from: 'japanese_hackberry_bark', size: [0.6, 1.2], tone: [112, 107, 98], keep: 0.3, even: 0.6 },
  plates: { from: 'japanese_zelkova_bark', size: [1, 1], tone: [104, 92, 80], keep: 0.5 },
  cherry: { from: 'sakura_bark', size: [0.8, 0.8], tone: [94, 78, 70], keep: 0.5 },
  birch: { from: 'sakura_bark', size: [0.8, 0.8], tone: [186, 182, 174], keep: 0.1, contrast: 1.5 },
  pine: { from: 'pine_bark', size: [1.1, 1.1], tone: [104, 90, 80], keep: 0.5 },
  oak: { from: 'jolcham_oak_bark_01', size: [0.55, 1.1], tone: [94, 86, 77], keep: 0.35, contrast: 1.2 },
};

export interface Growth { kind: string; seed: number; variants: number; habit: Habit }
/** fullest at `at` of its height; `low`, `high`: how blunt it is below and above */
const egg = (at: number, low: number, high: number) => (t: number) => Math.sqrt(Math.max(0, 1 - (t < at ? (at - t) / at : (t - at) / (1 - at)) ** (t < at ? low : high)));
const cone = (blunt: number, foot: number) => (t: number) => Math.min(1, t / foot) ** 0.5 * (1 - t) ** blunt;

type Way = Omit<Habit, 'h' | 'r' | 'clear' | 'girth'>;
/** clouds of leaves on limbs, see grow.ts */
const cloudy = (size: number, flat: number, apart = 1, full = 0.55) => ({ size, flat: flat * 0.95, apart, each: 1.25, full });
const lime: Way = { clouds: cloudy(0.24, 0.66), shape: egg(0.32, 2.2, 1.9), leader: 0.86, limbs: 17, angle: [58, 18], bend: 0.5, wander: 1.3, reach: 0.95, lobes: 38, lobe: 0.33, gap: 0.34, rise: 0.25, shoot: 0.48, dense: 56, flat: 0.55, hang: 0.3, leafage: 0.085 };
const maple: Way = { ...lime, dome: true, clouds: cloudy(0.235, 0.75, 0.92, 0.74), uneven: 0.075, shape: egg(0.43, 2.35, 2.15), leader: 0.72, limbs: 15, angle: [57, 13], bend: 0.35, wander: 1.16, gap: 0.45, hang: 0.18, flat: 0.65, lobes: 40, lobe: 0.32 };
const plane: Way = { ...lime, dome: true, clouds: cloudy(0.24, 0.78, 0.9, 0.76), shape: egg(0.45, 2.3, 2), leader: 0.43, limbs: 13, angle: [58, 15], bend: 0.3, wander: 1.05, reach: 0.93, lobes: 36, lobe: 0.27, uneven: 0.08, flat: 0.4, hang: 0.25, dense: 42, leafage: 0.09 };
const chestnut: Way = { ...lime, clouds: cloudy(0.25, 0.7, 0.94, 0.7), uneven: 0.18, shape: egg(0.42, 2.8, 2.3), leader: 0.72, limbs: 15, angle: [72, 18], bend: 0.35, wander: 1.4, lobes: 36, lobe: 0.35, flat: 0.75, hang: 0.4, dense: 60 };
const feather: Way = { ...lime, clouds: cloudy(0.21, 0.6, 1, 0.6), shape: egg(0.6, 1.9, 2.6), leader: 0.5, limbs: 11, angle: [56, 12], bend: 0.15, wander: 1.6, reach: 0.95, lobes: 25, lobe: 0.31, uneven: 0.26, flat: 0.75, hang: 0.3, dense: 40, leafage: 0.075 };
const vase: Way = { ...lime, clouds: cloudy(0.23, 0.64), uneven: 0.26, shape: egg(0.6, 1.7, 2.3), leader: 0.55, limbs: 13, angle: [46, 12], bend: 0.2, wander: 1.9, lobes: 34, lobe: 0.31, dense: 54, hang: 0.45, flat: 0.6 };
// Hackberries have a continuous rounded outline with hanging outer shoots.
const hackberry: Way = { ...vase, clouds: cloudy(0.27, 0.81, 0.78, 0.99), uneven: 0.09, shape: egg(0.46, 2.3, 2), leader: 0.64, limbs: 16, angle: [58, 13], wander: 1.35, hang: 0.57, dense: 53, leafage: 0.105, gap: 0.42 };
const young: Way = { ...lime, clouds: undefined, shape: egg(0.4, 1.9, 1.7), leader: 0.94, limbs: 13, angle: [50, 24], wander: 1.4, reach: 0.8, lobes: 20, lobe: 0.42, gap: 0.24, shoot: 0.44, dense: 68, flat: 0.45 };
const small: Way = { ...lime, clouds: cloudy(0.34, 0.7, 0.8, 0.85), uneven: 0.26, shape: egg(0.55, 1.9, 2.3), leader: 0.4, limbs: 11, angle: [58, 18], bend: 0.1, wander: 2.4, reach: 0.7, lobes: 34, lobe: 0.36, gap: 0.27, shoot: 0.44, dense: 84, hang: 0.25 };
const column: Way = { ...lime, clouds: undefined, uneven: 0.12, shape: (t) => Math.min(1, t * 4) ** 0.6 * Math.max(0, 1 - t ** 3) ** 0.7, leader: 0.96, limbs: 46, angle: [20, 9], bend: 0.9, wander: 0.9, reach: 0.9, lobes: 46, lobe: 0.5, gap: 0.33, rise: 0.8, shoot: 0.46, dense: 260, flat: 0.1, hang: 0 };
const pine: Way = { ...lime, clouds: cloudy(0.3, 0.36, 1), uneven: 0.32, shape: egg(0.55, 1.6, 2.2), leader: 0.88, limbs: 20, angle: [86, 42], bend: 0.25, wander: 1.8, reach: 0.82, lobes: 26, lobe: 0.34, squash: 0.42, gap: 0.3, rise: 0.7, shoot: 0.42, dense: 92, flat: 0, hang: -0.5, leafage: 0.07 };
const yew: Way = { ...lime, clouds: undefined, shape: egg(0.24, 2.4, 1.35), leader: 0.9, limbs: 34, angle: [72, 26], bend: 0.5, wander: 1.4, reach: 0.72, lobes: 40, lobe: 0.32, gap: 0.27, shoot: 0.4, dense: 230, flat: 0.5, hang: 0.25, leafage: 0.08 };
const fir: Way = { ...lime, clouds: undefined, uneven: 0.12, shape: cone(0.86, 0.06), leader: 0.99, limbs: 120, angle: [104, 50], bend: 0.35, wander: 0.4, reach: 0.95, lobes: 130, lobe: 0.22, squash: 0.45, gap: 0.25, rise: -0.1, shoot: 0.28, dense: 1600, flat: 0.8, hang: 0.55, leafage: 0.02, young: 0.05, inside: 4 };

const of = (kind: string, seed: number, variants: number, way: Way, h: number, r: number, clear: number, girth: number, more: Partial<Way> = {}): Growth => ({ kind, seed, variants, habit: { ...way, h, r, clear, girth, ...more } });
/** larger ones with larger steps, or they would weigh too much */
export const MODELS: Growth[] = [
  of('lime', 11, 3, lime, 9.5, 2.6, 2.3, 0.11, { gap: 0.28, lobes: 28, lobe: 0.38 }), of('lime', 212, 3, lime, 13, 4, 2.7, 0.18), of('lime', 13, 2, lime, 20, 6, 3.6, 0.32, { gap: 0.48, lobes: 60, lobe: 0.27, dense: 42, shoot: 0.56 }),
  of('maple', 21, 3, maple, 9.5, 2.6, 2.4, 0.11, { gap: 0.36, lobes: 28, lobe: 0.38 }), of('maple', 22, 3, maple, 13, 4, 2.7, 0.18), of('maple', 23, 3, maple, 19, 6, 3.6, 0.32, { gap: 0.6, lobes: 64, lobe: 0.26, dense: 42, shoot: 0.56 }),
  of('plane', 31, 2, plane, 11, 3, 3, 0.15, { gap: 0.38, lobes: 30, lobe: 0.35, leader: 0.6, limbs: 10, dense: 50 }), of('plane', 32, 3, plane, 16, 5.2, 3.4, 0.28, { gap: 0.51, shoot: 0.52 }), of('plane', 33, 3, plane, 26, 9.5, 5, 0.52, { gap: 0.82, lobes: 58, lobe: 0.21, dense: 32, shoot: 0.62, limbs: 11 }),
  // very old ones, whose trunk parts low down into a few massive stems
  of('old', 141, 2, { ...plane, dome: false, uneven: 0.2, shape: egg(0.48, 2.3, 2.3), leader: 0.16, limbs: 7, angle: [44, 8], bend: 0.15, wander: 1.5, reach: 1, clouds: cloudy(0.2, 0.62, 1, 0.75) }, 22, 9, 2.6, 0.62, { gap: 0.72, lobes: 58, lobe: 0.22, dense: 32, shoot: 0.62 }),
  of('chestnut', 41, 3, chestnut, 9.5, 2.7, 2.3, 0.13, { gap: 0.32, lobes: 26, lobe: 0.4 }), of('chestnut', 42, 3, chestnut, 14.5, 5.2, 2.8, 0.27, { gap: 0.44, dense: 50, shoot: 0.52 }),
  of('feather', 51, 3, feather, 9.5, 2.8, 2.4, 0.11, { gap: 0.3, lobes: 24, lobe: 0.38, dense: 46 }), of('feather', 352, 3, feather, 15, 5, 3.2, 0.24, { gap: 0.44 }), of('feather', 53, 1, feather, 25, 9.5, 4.5, 0.45, { gap: 0.72, lobes: 56, lobe: 0.22, dense: 30, shoot: 0.62, limbs: 15 }),
  of('vase', 61, 3, vase, 8.5, 2.2, 2.2, 0.09, { gap: 0.26, lobes: 26, lobe: 0.4 }), of('vase', 62, 2, vase, 12.5, 4, 2.6, 0.17),
  of('young', 71, 4, young, 6.2, 1.3, 1.9, 0.045),
  of('small', 81, 3, small, 5, 2.1, 1.4, 0.075), of('small', 82, 2, small, 8, 3.4, 1.9, 0.13, { gap: 0.32, lobes: 44, dense: 72, limbs: 13, clouds: cloudy(0.27, 0.66, 0.85, 0.8) }),
  of('column', 491, 2, column, 18, 2.2, 1.6, 0.24, { gap: 0.36 }),
  of('pine', 101, 3, pine, 11, 2.9, 3, 0.16),
  of('yew', 111, 2, yew, 7.5, 2.5, 0.4, 0.13),
  of('fir', 121, 2, fir, 9.8, 2.4, 0.5, 0.12),
  of('clipped', 131, 2, { ...lime, clouds: undefined, leader: 0.7, limbs: 12, angle: [75, 25], lobes: 0, box: true, gap: 0.24, shoot: 0.36, dense: 150, hang: 0.05, flat: 0.2, leafage: 0.06 }, 5.6, 1.7, 2.5, 0.09),
  of('blackPine', 141, 1, pine, 8, 2.3, 2.2, 0.12, { tiers: { widths: [1, 0.93, 0.78, 0.56, 0.25], lean: 0 }, leader: 0.88, gap: 0.21, dense: 82 }),
  of('blackPine', 142, 1, pine, 13, 2.8, 5.5, 0.21, { tiers: { widths: [1, 0.78, 1, 0.87], lean: 0.018 }, leader: 0.77, gap: 0.24, dense: 75 }),
  of('blackPine', 143, 1, pine, 14, 4, 6.4, 0.27, { tiers: { widths: [0.69, 0.98, 1, 0.9], lean: 0.083 }, leader: 0.76, gap: 0.31, dense: 39 }),
  of('hackberry', 351, 3, hackberry, 8.5, 2.2, 2.2, 0.09, { gap: 0.34 }), of('hackberry', 152, 2, hackberry, 12.5, 4, 2.6, 0.17),
];
