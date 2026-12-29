import type { CityData, Pt2 } from '../../types';
import { plug, risers } from './einzelhaus/snug';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type V3, type Win } from '../heroes/iconicKit';
import { plainRows, roof, roofAt } from '../heroes/palaceKit';
import { clearStamps } from './palais-ephrussi/kit';
import { done, hull, skylight } from './sonder/kit';
import { axes, bay, crown, dormer, drum, lamp, rusticated, shops, stoneBalcony, WALL, ZINC } from './stubenring-6/fronts';
import { RINGS } from './stubenring-6/plan';

/**
 * Stubenring 6, corner of Georg-Coch-Platz, with the Café Ministerium. Plan and heights: city survey and building model (data.wien.gv.at). Fronts: photographs
 * on Wikimedia Commons ("Stubenring6", "20260417 Stubenring 6"), the first laid flat against the survey; authors in reference/landmarks/stubenring-6/meta.json.
 * The building model shows one low slope; the steep slate front of the roof with its dormers is after the photograph. Guessed: the sides to the court.
 */
const R = RINGS['2975'];
const C: Pt2 = [899.35, -447.1];
export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  const shop = (x: number, w: number, lo = 0.25): Win => ({ x, w, lo, hi: 5.0 });
  // Ring
  p.on(R[12], R[13], (q, l) => {
    const c = l - 2.95; const xs = [2.55, 5.25, 7.95, 10.65, 13.35]; const open = [shop(2.6, 1.8), shop(5.9, 3.0), shop(9.4, 2.6), shop(12.6, 2.2)];
    axes(q, 0, c - 2.3, xs, [1, 3], open); shops(q, open, '#d9dadb'); rusticated(q, 0, c - 2.3, open); stoneBalcony(q, 4.0, 11.9, [4.2, 6.6, 9.3, 11.7]);
    const b = new Part(); const door = shop(0, 2.0); bay(b, 2.3, { open: [door] }); shops(b, [door], '#5d4a3a'); rusticated(b, -2.3, 2.3, [door]); stoneBalcony(b, -1.6, 1.6, [-1.4, 1.4]); q.add(b, c, 0, 0.12); q.wall(WALL, c + 2.3, l, -0.4, 28, [], 0, 0); for (const s of [-1, 1]) q.box(WALL, c + s * 2.3 - 0.02, c + s * 2.3 + 0.02, 0, 27.6, 0, 0.12);
    q.box('#1d2a4a', 3.2, 12.2, 5.45, 6.2, 0.05, 0.22); q.box('#8c2f2a', c - 1.6, c + 1.6, 5.4, 6.1, 0.18, 0.3);
    for (const x of [4.3, 8.6, 12.9]) dormer(q, x, 2.0, 3); q.box(WALL, -0.5, 0.3, -0.4, 28.1, -0.7, -0.02);
  });
  // square, with the café
  p.on(R[3], R[4], (q, l) => {
    const c = 2.6; const xs = [0, 1, 2, 3, 4, 5, 6].map((i) => 6.0 + i * 2.42); const open = [shop(6.2, 1.9), shop(9.8, 2.2, 0.85), shop(12.8, 1.6, 0.85), shop(15.6, 2.2, 0.85), shop(18.2, 1.5), shop(20.7, 2.0, 0.85)];
    axes(q, c + 2.3, l, xs, [2, 4], open); shops(q, open, '#e8e6e0'); rusticated(q, c + 2.3, l, open); stoneBalcony(q, xs[2] - 1.35, xs[4] + 1.35, [xs[2] - 1.15, xs[2] + 1.2, xs[4] - 1.2, xs[4] + 1.15]);
    const b = new Part(); const door = shop(0, 2.0); bay(b, 2.3, { open: [door] }); shops(b, [door], '#e8e6e0'); rusticated(b, -2.3, 2.3, [door]); stoneBalcony(b, -1.6, 1.6, [-1.4, 1.4]); q.add(b, c, 0, 0.12); q.wall(WALL, 0, c - 2.3, -0.4, 28, [], 0, 0); for (const s of [-1, 1]) q.box(WALL, c + s * 2.3 - 0.02, c + s * 2.3 + 0.02, 0, 27.6, 0, 0.12);
    q.box('#561619', 11.2, 18.3, 5.4, 6.25, 0.05, 0.2); q.text('#c9a24a', 'CAFE MINISTERIUM', 14.75, 5.62, 0.42, 0.2, 0.03); q.box('#8c2f2a', c - 1.4, c + 1.4, 5.4, 6.1, 0.18, 0.3); q.text('#a8322c', 'COIFFEUR', 7.3, 5.5, 0.45, 0.02, 0.06);
    const [a, e] = [8.4, 21.9]; q.quad('#64191e', [a, 4.35, 1.6], [e, 4.35, 1.6], [e, 5.15, 0.1], [a, 5.15, 0.1]); q.quad('#64191e', [e, 4.34, 1.6], [a, 4.34, 1.6], [a, 5.14, 0.1], [e, 5.14, 0.1], 0.6); q.box('#64191e', a, e, 4.1, 4.36, 1.57, 1.6, true); for (const x of [11.3, 14.2, 17.0, 19.4]) lamp(q, x, 3.4);
    for (const x of [13.9, 16.4, 18.9, 21.2]) dormer(q, x, 1.35, 2); q.box(WALL, l - 0.3, l + 0.5, -0.4, 28.1, -0.7, -0.02);
  });
  drum(p, C, 3.75, 0.682, 5.62);
  // bell-shaped zinc dome with a crown of iron
  const line: Pt2[] = [[3.72, 27.6], [3.72, 28.4], [3.5, 28.45], [3.56, 29.2], [3.5, 30.1], [3.25, 30.85], [2.8, 31.55], [2.25, 32.15], [1.85, 32.6], [1.6, 33.1], [1.5, 33.55], [1.54, 33.8], [1.64, 33.85], [1.64, 33.95], [0.01, 34.0]];
  p.curve(() => p.lathe(ZINC, line, C[0], C[1], 48)); p.detail(0.06, () => { for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16; for (let k = 2; k < 11; k++) p.limb('metal#7d8486', [C[0] + Math.sin(a) * line[k][0], line[k][1], C[1] + Math.cos(a) * line[k][0]], [C[0] + Math.sin(a) * line[k + 1][0], line[k + 1][1], C[1] + Math.cos(a) * line[k + 1][0]], 0.028, 0.028, 4); } });
  crown(p, C, 1.54, 33.97); for (const d of [-0.95, 0.95]) { const a = 0.682 + d; const e = new Part(); e.arc(ZINC, 0, 0, 0.26, 0.4, -0.3, 0.3, 0, Math.PI * 2, 14); e.arc('#39444a', 0, 0, 0.005, 0.27, -0.1, 0.12, 0, Math.PI * 2, 14); p.add(e, C[0] + Math.sin(a) * 3.45, 29.35, C[1] + Math.cos(a) * 3.48, a); }
  const list: V3[][] = [
    [[874.02, -444.83, 28.15], [897, -444.4, 28.15], [897, -445.45, 30.7], [874.04, -446.03, 30.7]], [[902.75, -449.1, 28.15], [906.53, -470.14, 28.15], [905.35, -470.36, 30.7], [901.55, -449.3, 30.7]],
    [[874.04, -446.03, 30.7], [897, -445.45, 30.7], [895.8, -450.95, 31.1], [874.05, -451.62, 31.1]], [[901.55, -449.3, 30.7], [905.35, -470.36, 30.7], [899.39, -471.54, 31.1], [895.8, -450.95, 31.1]], [[897, -445.45, 30.7], [901.55, -449.3, 30.7], [895.8, -450.95, 31.1]],
  ];
  const on = (x: number, z: number): number => roofAt(list, x, z);
  roof(p, list, 27.6, (_, k) => (k > 0.5 ? 'slab#5d5a58' : undefined), 'slab#8e8d8a', '#d9d7d0', [R]);
  // steps between the roofs, and the strips along the walls that the survey leaves open
  risers(p, list, list, [R], '#d9d7d0', 27.6); plug(p, [R], 27.5, 'slab#8e8d8a');
  skylight(p, on, R[3], R[4], 6.4, 8.0, 0.3, 0.95); skylight(p, on, R[3], R[4], 9.6, 11.2, 0.3, 0.95);
  for (const [x, z, w, d, h] of [[884.5, -450.6, 2.4, 0.8, 1.3], [893.0, -450.3, 1.6, 0.8, 1.3], [898.4, -458.5, 0.8, 2.4, 1.3], [899.9, -467.0, 0.8, 2.2, 1.3]]) p.chimney(x, z, on(x, z) - 0.4, on(x, z) + h, w, d, 0, '#d2cfc7');
  hull(p, R, (q, l) => plainRows(q, l, { wall: '#d9d6ce', sash: '#e8e6df', bay: 2.8, rows: [[1.2, 3.4, 1.05], [7.1, 9.0, 1.05], [11.2, 13.4, 1.05], [15.5, 17.9, 1.05], [20, 22.2, 1.05], [24.3, 26.3, 1.05]], top: 31 }), [0, 1]);
  hull(p, R, (q, l) => q.wall('#cfccc4', 0, l, 0, 28, [], 0, 0), [2, 13]);
  return done('stubenring-6', p, data, 'context-2975', 0.35);
};
