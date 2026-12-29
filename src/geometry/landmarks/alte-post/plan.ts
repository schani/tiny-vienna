import type { Pt2 } from '../../../types';
import type { Mat, V3 } from '../../heroes/iconicKit';
import raw from './roofs.json';

/** Outline of the block in map metres, seen from outside from left to right; eaves from the laser model, axes counted on the photographs where there are any. */

export const WALL: Mat = '#e2dfc8';
export const PALE: Mat = '#ebe8d6';
export const TRIM: Mat = '#c9c5af';
export const HOOD: Mat = '#a8a390';
export const STONE: Mat = '#b9b1a0';
export const SASH: Mat = '#efeee6';
export const GREY: Mat = '#8b8f86';
export const SHEET: Mat = 'seam#9fa9a4';
export const COPPER: Mat = 'seam#8fbf9f';


export interface Front {
  a: Pt2;
  b: Pt2;
  /** eaves */
  h: number;
  /** window axes */
  n: number;
  /** axes with a gateway */
  gates?: number[];
  /** rusticated strip or pilaster at the left and right end */
  ends?: [number, number];
  /** pilasters with capitals instead of flat strips */
  proud?: boolean;
  /** fronts without a photograph are kept simpler */
  plain?: boolean;
  shops?: boolean;
}
export const FRONTS: Front[] = [
  // north, towards the Auwinkel
  { a: [709.4, -499.6], b: [693.7, -502.9], h: 25.45, n: 4, plain: true },
  { a: [693.7, -502.9], b: [690.9, -501.5], h: 25.5, n: 0, plain: true },
  // Postgasse, from north to south
  { a: [690.9, -501.5], b: [670.4, -452.3], h: 25.2, n: 14, gates: [6], ends: [1.3, 1.3] },
  { a: [668.5, -452.7], b: [668.1, -449.4], h: 24.6, n: 1 },
  { a: [667.1, -449.4], b: [666.8, -440.0], h: 25.6, n: 3, ends: [1.0, 0], proud: true },
  { a: [665.65, -439.8], b: [664.4, -410.2], h: 24.9, n: 8, gates: [0, 7], ends: [1.05, 1.05], proud: true },
  { a: [665.4, -409.8], b: [665.0, -400.5], h: 25.5, n: 3, ends: [0, 1.0], proud: true },
  { a: [666.1, -400.5], b: [665.95, -396.4], h: 23.0, n: 1 },
  { a: [668.5, -387.1], b: [674.2, -354.4], h: 22.4, n: 8, gates: [2], ends: [2.3, 0.9] },
  // Barbaragasse
  { a: [674.2, -354.4], b: [723.4, -363.1], h: 22.6, n: 13, gates: [6], ends: [0.9, 0.9], plain: true },
  // Dominikanerbastei, from south to north
  { a: [723.4, -363.1], b: [723.5, -377.1], h: 23.6, n: 4, plain: true, shops: true },
  { a: [723.15, -377.3], b: [723.2, -393.7], h: 22.9, n: 4, plain: true, shops: true },
  { a: [724.2, -395.6], b: [724.1, -407.0], h: 25.4, n: 3, plain: true, proud: true, ends: [0.8, 0.8] },
  { a: [725.2, -407.8], b: [726.4, -437.4], h: 24.95, n: 8, gates: [3, 4], plain: true, proud: true, ends: [0.9, 0.9] },
  { a: [725.4, -437.5], b: [726.2, -450.0], h: 25.0, n: 3, plain: true, proud: true, ends: [0.8, 0.8] },
  { a: [725.6, -450.3], b: [726.9, -477.6], h: 22.6, n: 7, plain: true, shops: true, ends: [0.8, 0.8] },
];
/** short returns where a part stands out from its neighbour */
export const RETURNS: Array<[Pt2, Pt2, number]> = [
  [[670.4, -452.3], [668.5, -452.7], 24.6], [[668.1, -449.4], [667.1, -449.4], 25.6], [[666.8, -440.0], [665.65, -439.8], 24.9], [[664.4, -410.2], [665.4, -409.8], 24.9],
  [[665.0, -400.5], [666.1, -400.5], 25.5], [[723.5, -377.1], [723.15, -377.3], 23], [[723.2, -393.7], [724.2, -395.6], 24], [[724.1, -407], [725.2, -407.8], 24.9],
  [[726.4, -437.4], [725.4, -437.5], 24.95], [[726.2, -450], [725.6, -450.3], 25.0],
];
/** front of the church */
export const CHURCH: [Pt2, Pt2] = [[665.35, -396.4], [666.4, -386.9]];
export const COURTS: Array<{ ring: Pt2[]; top: number; floor: number }> = [
  { ring: [[684.7, -443.6], [711.3, -442.4], [713.0, -440.4], [711.5, -408.7], [709.8, -407.2], [682.8, -408.4], [681.3, -410.2], [682.8, -441.9]], top: 24.7, floor: 0.2 },
  { ring: [[690.7, -369.0], [688.6, -370.6], [687.6, -387.8], [705.0, -389.0], [706.0, -371.6]], top: 21.9, floor: 0.2 },
  { ring: [[691.7, -474.4], [712.6, -473.4], [711.9, -457.7], [691.0, -458.7]], top: 26.8, floor: 7.2 },
];
/** Outline for the roof, so that its rim ends above the fronts; the side towards the neighbour in the north-east is passed at a distance, its party walls go all the way down. */
export const OUTLINE: Pt2[] = [
  ...FRONTS.slice(0, 8).flatMap((f) => [f.a, f.b]), ...CHURCH, ...FRONTS.slice(8).flatMap((f) => [f.a, f.b]), [745, -478] as Pt2, [745, -515] as Pt2, [709.6, -515] as Pt2,
].filter((v, i, all) => !i || Math.hypot(v[0] - all[i - 1][0], v[1] - all[i - 1][1]) > 0.05);
/** Roof faces; what lies on a front is drawn back behind the windows, so that a step of the eaves never stands before the wall. */
export const ROOF: V3[][] = (raw as unknown as V3[][]).map((f) => f.map((v): V3 => {
  let [x, z] = v;
  for (const { a, b } of FRONTS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, w] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const [t, e] = [(x - a[0]) * u + (z - a[1]) * w, (x - a[0]) * -w + (z - a[1]) * u];
    if (t < -0.6 || t > l + 0.6 || Math.abs(e) > 0.4) continue;
    x += w * (0.42 + e); z -= u * (0.42 + e);
  }
  return [x, z, v[2]];
}));
