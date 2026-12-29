import type { Pt2 } from '../../../types';
import { offset, Part, type V3 } from '../../heroes/iconicKit';
import { court, dormer, plainRows, roof, shrub } from '../../heroes/palaceKit';
import { COURT, LEAD, PARTY, PATH, SASH, SHEET, Y } from './plan';
import faces from './roofs.json';

/** Low mansard of grey sheet metal from the survey, dormers with round heads, planted terrace over the bay, chimneys, the courtyard. */
const TILES = 'slab#b0745a';

export function roofs(): Part {
  const p = new Part();
  const list = faces as unknown as V3[][];
  roof(p, list, Y.eaves - 0.1, (f) => (f[0][2] === 27.24 ? TILES : SHEET), SHEET, '#8f9596');
  // gutter terrace behind the parapet, closed under all roofs
  const inner = offset(PATH, -0.1, false);
  p.volume([...inner, ...PARTY.slice(1, -1)], Y.eaves - 0.4, Y.eaves - 0.02, 'seam#9a9f9d', null, [COURT]);
  const eye = (x: number, z: number, ry: number) => dormer(p, x, 27.05, z, ry, 1.75, 1.75, 3.6, '#a9afae', LEAD, 2, SASH);
  for (const x of [-13.4, -8.1, -2.9, 2.1, 7.5]) eye(x, -2.0, 0);
  for (const z of [-7.9, -11.6, -14.9]) eye(13.35, z, Math.PI / 2);
  // towards the Oppolzergasse a strip of roof lights runs between four dormers
  const [a, b]: Pt2[] = [[13.18, -21.93], [-9.88, -33.29]];
  p.on(a, b, (q, l) => {
    for (const s of [4.4, 11, 17.4, 23]) {
      const d = new Part();
      dormer(d, 0, 0, 0, 0, 1.75, 1.75, 3.4, '#a9afae', LEAD, 2, SASH);
      q.add(d, s, 27.05, 0.35);
    }
    for (let x = 0.8; x < l - 1; x += 1.05) if (![4.4, 11, 17.4, 23].some((s) => Math.abs(s - x) < 1.35)) q.pane({ x, w: 0.95, lo: 26.95, hi: 28.35 }, 0.1, '#767d7c', 1, 1, 0.07, '#4b5c62');
  });
  // plants, a screen and planters on the terrace of the bay
  for (let i = 0; i < 9; i++) {
    const z = -6.9 - i * 1.22;
    p.box('#8b7a67', 16.35, 16.85, 27.24, 27.68, z - 0.45, z + 0.45, true);
    shrub(p, ['#4d6a38', '#5d7a41', '#3f5c33'][i % 3], [16.6, 28.05, z], [0.34, 0.5 + 0.1 * (i % 3), 0.46]);
  }
  p.box('#d9d2c2', 14.2, 16.1, 29.0, 29.08, -13.6, -10.2, true);
  for (const z of [-13.5, -10.3]) p.limb(LEAD, [16.0, 27.24, z], [16.0, 29.0, z], 0.04, 0.04, 5);
  // chimneys and hatches on the ridges, taken from the aerial photograph
  for (const [x, z, w, d, h] of [[-14.4, -21.3, 0.6, 1.4, 32.4], [-14.5, -4.4, 0.55, 0.9, 31.6], [4.6, -12.4, 0.7, 1.7, 32.3], [6.6, -17.6, 0.7, 1.5, 32.2], [-1.2, -23.6, 1.5, 0.6, 32.3], [-6.4, -9.0, 1.5, 0.6, 31.9]]) {
    p.box('#cfc6b5', x - w / 2, x + w / 2, 28, h, z - d / 2, z + d / 2, true);
    p.box('#9f998c', x - w / 2 - 0.08, x + w / 2 + 0.08, h, h + 0.12, z - d / 2 - 0.08, z + d / 2 + 0.08, true);
    const n = Math.round(Math.max(w, d) / 0.45);
    for (let i = 0; i < n; i++) p.lathe('#a5604a', [[0.13, h + 0.1], [0.11, h + 0.5], [0, h + 0.5]], x + (w > d ? ((i + 0.5) / n - 0.5) * w : 0), z + (d > w ? ((i + 0.5) / n - 0.5) * d : 0), 8);
  }
  // courtyard
  const wall = new Part();
  court(wall, COURT, (q, l) => plainRows(q, l, { wall: '#ddd5c5', sash: '#d9d3c6', rows: [[1.3, 3.8, 1.1], [6.6, 8.8, 1.1], [11.8, 14, 1.1], [16.8, 18.8, 1.1], [21.6, 23.1, 1.1]], top: Y.eaves, bay: 2.7, trim: '#e6dfd0' }));
  p.add(wall, 0, 0, 0);
  p.volume(COURT, 0.1, 0.24, 'slab#a8a396', null);
  return p;
}
