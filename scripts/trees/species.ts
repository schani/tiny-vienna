/** What the trees of the district are like: how they grow, their leaves and their bark. Sizes in metres. */
import type { Habit } from './grow.ts';
import type { Scan, Spray } from './twigs.ts';

const herb = (name: string, no: string, base: [number, number], tip: [number, number]): Scan => ({ file: `${name}/2020_year._Herbarium._${no}.jpg`, base, tip });
const LIME = (no: string) => `Tilia_cordata._img_${no}`;

export const SPRAYS: Record<string, Spray> = {
  tilia: {
    scans: [herb('tilia', LIME('003'), [0.523, 0.803], [0.573, 0.02]), herb('tilia', LIME('007'), [0.479, 0.829], [0.489, 0.02]), herb('tilia', LIME('011'), [0.503, 0.768], [0.52, 0.013])],
    span: 0.5, order: 'alternate', twigs: 4, gap: 0.042, blade: [0.055, 0.095], stalk: 0.035, tilt: 0.55, droop: 0.35, fold: 0.22, green: [73, 89, 42], wood: [96, 78, 62], thick: 0.0035,
  },
};
export type Shape = Omit<Habit, never>;

export const BARKS: Record<string, { from: string; /** metres across and up */ size: [number, number]; tone: [number, number, number]; /** how much of the photograph's own colours stay */ keep: number; contrast?: number; crop?: string }> = {
  furrowed: { from: 'bark_brown_02', size: [0.75, 0.75], tone: [98, 90, 80], keep: 0.35 },
};

export interface Growth { kind: string; form?: string; seed: number; variants: number; habit: Habit }
/** fullest at `at` of its height; `low`, `high`: how blunt it is below and above */
const egg = (at: number, low: number, high: number) => (t: number) => Math.sqrt(Math.max(0, 1 - (t < at ? (at - t) / at : (t - at) / (1 - at)) ** (t < at ? low : high)));

const lime: Omit<Habit, 'h' | 'r' | 'clear' | 'girth'> = {
  shape: egg(0.32, 2.2, 1.9), leader: 0.86, limbs: 17, angle: [58, 18], bend: 0.5, wander: 1.5, reach: 0.62, lobes: 38, lobe: 0.33, gap: 0.34, rise: 0.25,
  shoot: 0.46, dense: 78, flat: 0.55, hang: 0.3, leafage: 0.085,
};
export const MODELS: Growth[] = [
  { kind: 'tilia', seed: 11, variants: 3, habit: { ...lime, h: 12, r: 3.9, clear: 2.6, girth: 0.16 } },
];
