import type { Pt2 } from '../../../types';
import { offset, Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { bars, glazing } from './ships';

/**
 * Schiffstation Wien City with the restaurant Motto am Fluss, by fasch&fuchs, 2010: a long white hull of steel on slanting legs beside the
 * lower quay, a wooden deck level with the street, a glass hall under a folded white roof, covered ramps to both bridges.
 * Plan from the air photograph, heights from photographs (the laser scan is older than the building).
 */
const WHITE: Mat = '#e2e3df', WOOD: Mat = '#9a8d7c', RAIL: Mat = 'metal#c9cdcd', RED: Mat = '#c62f2c';
const DECK: Pt2[] = [[519.4, -682.6], [551.1, -685.6], [602.8, -671.1], [621.2, -657.4], [637.3, -639.6], [634.4, -637], [615, -649.2], [600.6, -654.4], [586.1, -661.1], [560.6, -676.7], [550.3, -677.8], [524.8, -678.3]];
const ROOF: Pt2[] = [[558.1, -678.3], [580.6, -671.9], [603.9, -662.8], [619.4, -654.4], [615, -649.2], [600.6, -654.4], [586.1, -661.1], [560.6, -676.7]];
const HALL: Pt2[] = [[554, -682.4], [602, -668.8], [618, -656.6], [613.5, -651.6], [600, -656.6], [585.4, -663.4], [560.4, -678.4]];
const [FLOOR, TOP] = [0.34, 4.3];

/** height of a roof edge: the ramps' roofs fall towards the street */
const slab = (p: Part, ring: Pt2[], y: (q: Pt2, i: number) => number, d: number, m: Mat) => {
  const n = ring.length;
  const top = ring.map((q, i): V3 => [q[0], y(q, i), q[1]]);
  const mid: V3 = [ring.reduce((s, q) => s + q[0] / n, 0), top.reduce((s, q) => s + q[1] / n, 0) + 0.12, ring.reduce((s, q) => s + q[1] / n, 0)];
  top.forEach((a, i) => {
    const b = top[(i + 1) % n];
    p.up(m, a, b, mid);
    const [u, v]: V3[] = [[a[0], a[1] - d, a[2]], [b[0], b[1] - d, b[2]]];
    p.quad(m, u, v, b, a);
    p.quad(m, v, u, a, b);
  });
};
export function station(p: Part, quay: number) {
  // hull: deck of planks in a white band
  p.volume(DECK, FLOOR - 1.25, FLOOR, WOOD, WHITE);
  p.volume(offset(DECK, -0.25, true), FLOOR - 1.27, FLOOR - 1.26, '#4c5154', null);
  // planks run across: thin shadows
  const north = DECK.slice(0, 5);
  p.detail(0.03, () => north.slice(0, -1).forEach((a, i) => {
    const b = north[i + 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = 0.6; t < l; t += 0.6) {
      const q: Pt2 = [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
      const o: Pt2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const e = 3.6;
      p.quad('#6f6558', [q[0] + 0.02 * o[1], FLOOR + 0.012, q[1] - 0.02 * o[0]], [q[0] + o[0] * e, FLOOR + 0.012, q[1] + o[1] * e], [q[0] + o[0] * e - 0.03 * o[1], FLOOR + 0.012, q[1] + o[1] * e + 0.03 * o[0]], [q[0] - 0.02 * o[1], FLOOR + 0.012, q[1] + 0.02 * o[0]]);
    }
  }));
  // arrival hall below, dark glass behind white legs in pairs
  p.volume(HALL, quay - 0.6, quay + 0.12, '#8b8d8a', '#5b6062');
  glazing(p, HALL, quay + 0.1, FLOOR - 1.25, { wall: '#5b6062', sill: 0.1, head: 0.2, step: 2.1, post: '#4a5052', glass: 'glass#2b3a42' });
  const legs = (a: Pt2, b: Pt2, lo: number, hi: number, inset: number, step: number, r: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(l / step));
    const o: Pt2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const at = (t: number, y: number, d: number): V3 => [a[0] + ((b[0] - a[0]) * t) / n + o[0] * d, y, a[1] + ((b[1] - a[1]) * t) / n + o[1] * d];
    for (let i = 0; i < n; i++) for (const s of [0.08, 0.92]) p.limb(WHITE, at(i + 0.5, lo, inset), at(i + s, hi, inset * 0.4), r, r, 8);
  };
  for (let i = 1; i < 3; i++) legs(DECK[i], DECK[i + 1], quay, FLOOR - 1.2, 1.4, 6.5, 0.17);
  legs(DECK[0], DECK[1], quay, FLOOR - 1.2, 1.4, 8, 0.17);
  legs(DECK[3], DECK[4], quay, FLOOR - 1.2, 1.4, 8, 0.17);
  // restaurant and its roof, a flat fold higher in the middle
  glazing(p, offset(ROOF, -0.75, true), FLOOR, TOP - 0.15, { wall: WHITE, sill: 0.08, head: 0.2, step: 1.9, post: '#c9cccb', w: 0.09 });
  slab(p, ROOF, (_, i) => TOP + [0.1, 0.35, 0.45, 0.1, 0, 0.3, 0.3, 0][i], 0.55, WHITE);
  p.lathe('metal#aeb4b5', [[0.7, TOP + 0.3], [0.7, TOP + 1.1], [0.5, TOP + 1.2], [0, TOP + 1.2]], 603.2, -657.2, 14);
  p.lathe('metal#aeb4b5', [[0.45, TOP + 0.3], [0.45, TOP + 0.8], [0, TOP + 0.85]], 586, -664.8, 12);
  // roofs over the ramps, on slanting legs in pairs
  slab(p, [[523.3, -681.1], [550.3, -681.3], [550.3, -677.8], [524.8, -678.3]], (q) => 3.3 + (q[0] - 523) * 0.03, 0.42, WHITE);
  slab(p, [[619.4, -654.4], [633.7, -638.9], [630.6, -638], [615, -649.2]], (q) => 4.2 - Math.max(0, q[0] - 617) * 0.055, 0.42, WHITE);
  legs([550, -678.2], [525, -678.6], FLOOR, 3, 0.2, 8, 0.12);
  legs([525, -680.9], [550, -681], FLOOR, 3, 0.2, 8, 0.12);
  legs([619.2, -654], [633, -639.2], FLOOR, 3.4, 0.2, 7, 0.12);
  legs([630.4, -638.5], [615.4, -649.4], FLOOR, 3.4, 0.2, 7, 0.12);
  // name on the roof of the western ramp, towards the street
  const sign = new Part();
  sign.text(RED, 'SCHIFFSTATION', 7.4, 0, 1, 0, 0.1, 6.6);
  sign.text('#dfe2e1', 'CITY', 17.4, 0, 1.2, 0, 0.1, 6.6);
  sign.box('#8d9290', 1, 20, -0.12, -0.04, -0.03, 0.08, true);
  p.add(sign, 527, 4.02, -678.1, 0);
  // slanting steel rail with netting along the water
  const edge = DECK.slice(0, 5).map(([x, z]): V3 => [x, FLOOR, z]);
  bars(p, edge, 1.12, RAIL, 1.6, 4);
  bars(p, [[519.6, FLOOR, -682.4], [524.8, FLOOR, -678.3]], 1.12, RAIL, 1.6, 4);
  // tables on the deck
  p.detail(0.16, () => {
    for (let i = 0; i < 34; i++) {
      const t = i / 34;
      const [a, b] = [DECK[1], DECK[2]];
      const x = a[0] + (b[0] - a[0]) * t + 1.4 + (i % 2) * 0.55, z = a[1] + (b[1] - a[1]) * t + 1.5 + (i % 2) * 1.6;
      p.lathe('#e9e7e0', [[0.36, FLOOR + 0.72], [0.36, FLOOR + 0.75], [0, FLOOR + 0.75]], x, z, 10);
      p.limb('#6b7072', [x, FLOOR, z], [x, FLOOR + 0.72, z], 0.03, 0.03, 4);
      for (const s of [-1, 1]) {
        p.box('#c8c2b4', x + s * 0.62 - 0.2, x + s * 0.62 + 0.2, FLOOR + 0.42, FLOOR + 0.46, z - 0.2, z + 0.2, true);
        p.box('#c8c2b4', x + s * 0.82 - 0.02, x + s * 0.82 + 0.02, FLOOR + 0.42, FLOOR + 0.85, z - 0.2, z + 0.2, true);
      }
    }
  });
  for (let i = 0; i < 3; i++) p.parasol(553.8 + i * 2.6, -680.6 + i * 0.75, FLOOR, 2.7, 2.7, 0.28);
  for (const x of [521, 523.4, 525.8]) {
    p.limb('metal#c5c9c9', [x, 0.2, -676.6], [x, 6, -676.6], 0.05, 0.04, 6);
    for (const s of [1, -1]) p.quad(RED, s > 0 ? [x, 2.4, -676.6] : [x + 0.8, 2.4, -676.6], s > 0 ? [x + 0.8, 2.4, -676.6] : [x, 2.4, -676.6], s > 0 ? [x + 0.8, 5.8, -676.6] : [x, 5.8, -676.6], s > 0 ? [x, 5.8, -676.6] : [x + 0.8, 5.8, -676.6]);
  }
}
