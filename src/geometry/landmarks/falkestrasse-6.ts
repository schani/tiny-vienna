import type { CityData, Pt2 } from '../../types';
import { plug, risers } from './einzelhaus/snug';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type V3, type Win } from '../heroes/iconicKit';
import { plainRows, roof, roofAt } from '../heroes/palaceKit';
import { front, long, oriel, round } from './falkestrasse-6/fronts';
import { FACES, RINGS } from './falkestrasse-6/plan';
import { crownOf } from './falkestrasse-6/roof';
import { clearStamps } from './palais-ephrussi/kit';
import { done, hull } from './sonder/kit';

/**
 * Falkestraße 6 with the rooftop extension by Coop Himmelb(l)au, 1983-88. Plan: city survey; the points of the rooftop were read from the surface model and
 * the orthophoto of 2025 (data.wien.gv.at) and from photographs on Wikimedia Commons ("Dachausbau, Falkestraße 6, Vienna 1", "2", "3"); fronts after these and
 * "Falkestraße 05"; authors in reference/landmarks/falkestrasse-6/meta.json. Guessed: the back of the glass body, the sides to the court, the shops.
 */
const R = RINGS['3039'];
const shop = (x: number, w: number, hi = 4.0): Win => ({ x, w, lo: 0.2, hi });
export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(R[2], R[6], (q, l) => { front(q, l, { ends: [1.95, 22.8], mids: [5.3, 8.8, 12.3, 15.8, 19.3], oriel: 1.95, hoods: [8.8, 15.8], blinds: [2, 3, 4], open: [shop(1.95, 2.0), shop(5.3, 1.6), shop(8.8, 1.6), shop(13.4, 3.4, 3.7), shop(17.6, 1.6), shop(20.4, 1.6), shop(23.2, 1.6)] }); oriel(q, 1.95); });
  p.on(R[27], R[0], (q, l) => { front(q, l, { ends: [3.2, 15.1], mids: [6.6, 9.2, 11.8], open: [shop(3.2, 1.7), shop(6.6, 1.6), shop(9.2, 1.9), shop(11.8, 1.6), shop(15.1, 1.7)], door: 2 }); long(q, 5.0, 13.4); });
  round(p, [791.3, -255.06], 1.35, 3.425);
  // tin roof behind a green parapet; the part under the glass body is a terrace
  const list: V3[][] = [
    [[789.0, -253.9, 25.4], [777.3, -234.1, 25.5], [782.33, -230.42, 29.6], [790.6, -243.9, 29.6]], [[806.9, -248.2, 25.2], [799.6, -251.8, 25.4], [797.0, -246.6, 28.6], [803.9, -242.4, 28.6]],
    ...(FACES as V3[][]).filter((f) => Math.min(...f.map((v) => v[2])) > 28 || Math.max(...f.map((v) => v[0])) < 795.4 && f.length === 8), [[803.9, -242.4, 28.6], [797.0, -246.6, 28.6], [794.4, -245.4, 28.25], [795.53, -241.93, 28.25], [801.56, -237.9, 27.0]],
    [[789.0, -253.9, 25.3], [790.6, -255.9, 25.3], [791.9, -256.2, 25.3], [799.6, -251.8, 25.3], [797.0, -246.6, 28.2], [790.6, -243.9, 28.2]],
  ];
  const on = (x: number, z: number): number => roofAt(list, x, z);
  roof(p, list, 25.0, (_, k) => (k > 0.05 ? 'seam#70777a' : undefined), 'slab#a3a29c', PLASTER, [R]);
  // steps between the roofs, and the strips along the walls that the survey leaves open
  risers(p, list, list, [R], PLASTER, 25.0); plug(p, [R], 24.9, 'slab#a3a29c');
  const green = 'metal#2f5f4f'; const rim: Pt2[] = [R[27], R[0], R[1], R[2], R[6]]; p.run(rim, [[0.75, 25.3], [0.72, 25.42], [0.35, 26.0], [0.28, 26.02], [0.2, 25.3]], green);
  crownOf(p);
  for (const [x, z, w, d, h] of [[789.0, -242.0, 0.8, 2.6, 1.2], [791.7, -246.2, 0.8, 2.6, 1.0], [799.5, -245.0, 2.8, 0.8, 1.4], [785.9, -235.2, 0.8, 1.6, 1.3], [795.3, -239.5, 1.1, 1.2, 1.6]]) p.chimney(x, z, on(x, z) - 0.6, on(x, z) + h, w, d, 0.55, '#cfc4b1');
  hull(p, R, (q, l) => (l > 3 ? plainRows(q, l, { wall: '#d8cdb8', sash: '#e4e0d6', bay: 2.9, rows: [5.2, 9.4, 13.9, 17.9, 21.4].map((y): [number, number, number] => [y, y + 2, 1.1]), top: 28 }) : q.wall('#d8cdb8', 0, l, 0, 28, [], 0, 0)), [7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]);
  hull(p, R, (q, l) => q.wall('#cfc4b1', 0, l, 0, 25.6, [], 0, 0), [6, 10, 26]);
  p.volume(RINGS['3038'], 0, 29.96, 'slab#a3a29c', PLASTER);
  return done('falkestrasse-6', p, data, 'context-3039', 0.35);
};
const PLASTER = 'plaster#d9d2c4';
