import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { carve, leaf, lion, type Strand } from '../../heroes/hofburgOrnament';
import { corinthian } from '../../heroes/eastKit';

/** Before the building: base of the Radetzky monument and two fountains, each with a column for an eagle. Rider and eagles stand in sculptures.json. */

const GRANITE: Mat = '#4c3b34';
const DARK: Mat = '#40312b';
const PALE: Mat = '#b5b3a8';
const BRONZE: Mat = 'metal#3f4a41';
const GREEN: Mat = '#b3b6a8';

/** closed moulding round a block of half sizes a, b */
const round = (p: Part, m: Mat, a: number, b: number, o: Pt2[]) => p.run([[-a, b], [a, b], [a, -b], [-a, -b]], o, m, true);

/** base of the monument: long side along x, the rider looks to +x */
function radetzky(p: Part) {
  round(p, GRANITE, 3.9, 2.55, [[0, 0.2], [0, 0.62], [-0.3, 0.64], [-0.3, 1.05], [-0.62, 1.08], [-0.62, 1.55], [-0.8, 1.6], [-0.88, 1.8], [-1.05, 1.9]]);
  p.box(GRANITE, -2.85, 2.85, 1.85, 4.75, -1.5, 1.5, true);
  round(p, GRANITE, 2.85, 1.5, [[0, 4.5], [0.1, 4.55], [0.12, 4.75], [0.36, 4.86], [0.4, 5.05], [0.42, 5.12], [0.1, 5.2], [-0.05, 5.55], [-0.08, 5.8], [-0.35, 5.85]]);
  p.box(DARK, -2.5, 2.5, 5.75, 5.85, -1.15, 1.15, true);
  // bronze reliefs on the long sides, tablets at the ends
  for (const s of [-1, 1]) {
    const q = new Part();
    q.box(BRONZE, -2.1, 2.1, 2.35, 4.15, 0, 0.05);
    for (const [x0, x1, y0, y1] of [[-2.1, 2.1, 2.25, 2.38], [-2.1, 2.1, 4.12, 4.25], [-2.2, -2.08, 2.25, 4.25], [2.08, 2.2, 2.25, 4.25]]) q.box(BRONZE, x0, x1, y0, y1, 0, 0.12);
    p.add(q, 0, 0, s * 1.5, s > 0 ? 0 : Math.PI);
    const e = new Part();
    e.box(BRONZE, -0.75, 0.75, 2.75, 4.15, 0, 0.06);
    for (const t of [-1, 1]) e.box(BRONZE, t * 0.8 - 0.06, t * 0.8 + 0.06, 2.7, 4.2, 0, 0.1);
    e.box(BRONZE, -0.86, 0.86, 4.15, 4.27, 0, 0.12);
    e.box(BRONZE, -0.86, 0.86, 2.63, 2.75, 0, 0.12);
    if (s > 0) {
      e.text('metal#b49a5a', 'RADETZKY', 0, 3.55, 0.24, 0.06, 0.02, 6.4, true);
      // eagle with spread wings over a wreath at the foot
      const l: Strand[] = [{ pts: [[0, 1.95, 0.25], [0, 2.3, 0.35], [0, 2.75, 0.3], [0, 2.95, 0.38]], r: [0.14, 0.3, 0.2, 0.06], n: 10 }];
      for (const t of [-1, 1]) for (let i = 0; i < 6; i++) l.push(leaf([[t * 0.15, 2.55 - i * 0.03, 0.3], [t * (0.7 + 0.06 * i), 2.85 - i * 0.13, 0.45], [t * (1.5 - 0.12 * i), 2.5 - i * 0.16, 0.25]], 0.15));
      carve(e, BRONZE, l, 1);
    }
    p.add(e, s * 2.85, 0, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2);
  }
}

/** fountain: steps, round basin, pedestal with masks, column of green stone */
function fountain(p: Part) {
  p.lathe(PALE, [[3.5, 0.2], [3.5, 0.36], [3.1, 0.38], [3.1, 0.54], [2.6, 0.56]], 0, 0, 36);
  p.lathe(PALE, [[2.35, 0.56], [2.35, 0.7], [2.2, 0.76], [2.2, 1.5], [2.32, 1.56], [2.34, 1.7], [2.05, 1.72], [2.02, 1.3], [0, 1.3]], 0, 0, 36);
  p.lathe('glass#51666a', [[2.02, 1.52], [0.8, 1.52]], 0, 0, 30);
  p.lathe(PALE, [[1.25, 1.3], [1.25, 1.75], [1.1, 1.9], [0.95, 2.0], [0.9, 2.9], [1.02, 3.0], [1.05, 3.15], [0.8, 3.2]], 0, 0, 8);
  for (let i = 0; i < 4; i++) {
    const q = new Part();
    carve(q, BRONZE, lion(0, 2.45, 0.86, 0.3), 1);
    q.limb(BRONZE, [0, 2.32, 1.05], [0, 2.26, 1.3], 0.035, 0.03, 6);
    p.add(q, 0, 0, 0, (i * Math.PI) / 2 + Math.PI / 4);
  }
  p.box(PALE, -0.62, 0.62, 3.2, 3.5, -0.62, 0.62, true);
  corinthian(p, GREEN, 0, 0, 3.5, 9, 0.36, false, 18);
}

export function forecourt(p: Part) {
  const q = new Part();
  radetzky(q);
  const f = new Part();
  fountain(f);
  p.add(q, 940.4, 0, -428.4, SOUTH);
  for (const [x, z] of FOUNTAINS) p.add(f, x, 0, z, 0.2);
}
/** the rider looks west across the Ring, turned like the front behind him */
const SOUTH = Math.PI - 0.172;
export const FOUNTAINS: Pt2[] = [[945.1, -456.4], [935.9, -402.2]];
export const TOP: V3 = [940.4, 5.85, -428.4];
