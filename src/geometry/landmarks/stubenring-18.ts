import type { CityData, Pt2 } from '../../types';
import { plug, risers } from './einzelhaus/snug';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type V3 } from '../heroes/iconicKit';
import { plainRows, roof, roofAt } from '../heroes/palaceKit';
import { crest } from './arkaden/roofs';
import { clearStamps } from './palais-ephrussi/kit';
import { done, hull, parapets, skylight } from './sonder/kit';
import { awning, front, tower, ZINC } from './stubenring-18/fronts';
import { FACES, RINGS } from './stubenring-18/plan';

/**
 * Stubenring 18, corner of Falkestraße. Plan and roofs: city survey, building model and orthophoto of 2025 (data.wien.gv.at). Fronts: a photograph on
 * Wikimedia Commons ("Wien Stubenring 18") laid flat against the survey; author in reference/landmarks/stubenring-18/meta.json.
 * Guessed: the sides to the court and the last metres of Falkestraße, which repeat the rest of the front.
 */
const R = RINGS['3063'];
export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(R[10], R[11], (q, l) => {
    front(q, { l, pairs: [5.95, 10.95, 15.95], half: 1.08, cols: [3.2, 18.7], strips: [1.15, 20.8], doors: [[0.35, 1.7], [4.6, 7.3], [9.6, 12.3], [14.6, 17.3], [19.75, 22.0]], ring: true });
    awning(q, 0.1, 18.4); q.box('#1b1b1d', 19.0, 22.7, 0.2, 4.1, 0.1, 0.3); q.box('glass#2c3439', 19.8, 21.9, 0.35, 3.3, 0.3, 0.33); q.box('#2b2b2e', 18.9, 22.8, 3.5, 4.2, 0.1, 1.0);
  });
  p.on(R[8], R[9], (q, l) => {
    front(q, { l, pairs: [6.5, 10.8], half: 1.07, cols: [3.7, 13.6], strips: [1.55, 15.65], doors: [[0.7, 2.4], [5.1, 7.7], [9.5, 12.1], [14.9, 16.3]], ring: false }); awning(q, 3.4, l - 0.1);
  });
  tower(p, [R[9], R[10]], [833.47, -254.0], 1.85, 0.26);
  // slates; the steep roof over the Ring front has iron points
  const list = (FACES as V3[][]).filter((f) => f.length < 14); const on = (x: number, z: number): number => roofAt(list, x, z);
  roof(p, list, 27.5, (_, k) => (k > 0.05 ? 'slab#655c54' : undefined), 'slab#a7a59f', 'slab#5f564f', [R]);
  // steps between the roofs, and the strips along the walls that the survey leaves open
  risers(p, list, list, [R], '#dbd4c1', 27.5); plug(p, [R], 27.45, 'slab#a7a59f');
  const main = list.filter((f) => Math.max(...f.map((v) => v[2])) > 34.5);
  for (const f of main) f.forEach((a, i) => { const b = f[(i + 1) % f.length]; const e: [Pt2, Pt2] = [[a[0], a[1]], [b[0], b[1]]]; if (Math.abs(a[2] - 34.89) < 0.01 && Math.abs(b[2] - 34.89) < 0.01 && Math.hypot(e[0][0] - e[1][0], e[0][1] - e[1][1]) > 3) { p.on(e[1], e[0], (q, l) => { q.box('#3b3835', -0.15, l + 0.15, 34.6, 34.95, -0.2, 0.25, true); crest(q, l, 34.95); }); } });
  for (const [x, z] of [[836.98, -261.23], [842.65, -269.53]]) p.lathe(ZINC, [[0.28, 34.8], [0.28, 35.3], [0.16, 35.4], [0.16, 36.0], [0.24, 36.1], [0.16, 36.2], [0.3, 36.6], [0.2, 37.0], [0.05, 37.4], [0.01, 37.9]], x, z, 10);
  skylight(p, on, R[8], R[9], 3.5, 4.4, 1.1, 1.7); skylight(p, on, R[8], R[9], 8.0, 8.9, 1.1, 1.7);
  parapets(p, list, on, '#d9d2be', { from: 30, w: 0.25, h: 0.2, least: 1.6 });
  for (const [x, z, w, d, h] of [[822.5, -270.0, 0.8, 2.2, 1.5], [832.4, -268.6, 1.6, 0.8, 1.5], [837.9, -277.4, 0.8, 2.0, 1.5]]) p.chimney(x, z, on(x, z) - 0.4, on(x, z) + h, w, d, 0.6, '#d6cfbd');
  hull(p, R, (q, l) => (l > 3 ? plainRows(q, l, { wall: '#dbd4c1', sash: '#e8e6df', bay: 2.9, rows: [[1.2, 3.2, 1.05], [4.9, 6.6, 1.05], [8.9, 10.9, 1.05], [12.8, 14.8, 1.05], [17, 19, 1.05], [21.6, 23.4, 1.05]], top: 28 }) : q.wall('#dbd4c1', 0, l, 0, 28, [], 0, 0)), [0, 1, 2, 3, 4, 5, 6]);
  hull(p, R, (q, l) => q.wall('#cfc8b6', 0, l, 0, 28, [], 0, 0), [7, 11]);
  return done('stubenring-18', p, data, 'context-3063', 0.35);
};
