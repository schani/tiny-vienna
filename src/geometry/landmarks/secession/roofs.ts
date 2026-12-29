import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { CUBE, DOOR, LEAD, SHEET, WHITE } from './plan';

/** Roofs behind the parapets: seamed sheet over the hall and its aisles, four long glass roofs that light the exhibition, gravel on the cubes. */

/** the hall's roof falls evenly to both sides from its ridge */
export const hall = (x: number) => 12.6 - 0.277 * Math.abs(x + 0.1);
export const AISLE = 8.66;
const GLAZING = 'glass#a9bab6';
const BAR = '#dfe3df';
const GRAVEL = '#a89c84';

/** saddle of glass on a low upstand: ridge along z at `rx`, glass from the eaves up, closed white gables */
function lantern(p: Part, x0: number, x1: number, z0: number, z1: number, rx: number, foot: (x: number) => number, eave: number, ridge: number, pane: number) {
  for (const [x, s] of [[x0, -1], [x1, 1]] as const) {
    p.on(s < 0 ? [x, z0] : [x, z1], s < 0 ? [x, z1] : [x, z0], (q, l) => {
      q.flat(WHITE, 0, l, foot(x) - 0.05, eave, 0);
      q.box(LEAD, 0, l, eave - 0.05, eave + 0.03, 0, 0.1);
    });
    const n = Math.round((z1 - z0) / pane);
    const at = (t: number, k: number, up = 0): V3 => { const [u, v] = [x + (rx - x) * k, eave + (ridge - eave) * k]; return [u + s * up * 0.5, v + up, z0 + (z1 - z0) * t]; };
    p.up(GLAZING, at(0, 0), at(1, 0), at(1, 1));
    p.up(GLAZING, at(0, 0), at(1, 1), at(0, 1));
    // bars run down the slope, with two purlins under the overlaps of the panes
    for (let i = 0; i <= n; i++) p.limb(BAR, at(i / n, 0, 0.012), at(i / n, 1, 0.012), 0.022, 0.022, 4);
    for (const k of [0.34, 0.67]) p.limb(BAR, at(0, k, 0.008), at(1, k, 0.008), 0.014, 0.014, 4);
  }
  p.limb(LEAD, [rx, ridge + 0.03, z0 - 0.05], [rx, ridge + 0.03, z1 + 0.05], 0.07, 0.07, 6);
  for (const s of [-1, 1]) {
    const z = s > 0 ? z1 : z0;
    const a: V3[] = [[x0, foot(x0) - 0.05, z], [rx, foot(rx) - 0.05, z], [x1, foot(x1) - 0.05, z], [x1, eave, z], [rx, ridge, z], [x0, eave, z]];
const face = (m: string, l: V3[]) => { for (let i = 1; i + 1 < l.length; i++) s > 0 ? p.tri(m, l[0], l[i], l[i + 1]) : p.tri(m, l[0], l[i + 1], l[i]); };
    // low white foot, glass over it between upright bars
    const foots = (x: number) => Math.max(eave, foot(x) + 0.12);
    const n = Math.max(6, 2 * Math.round((x1 - x0) / 1.7));
    const slope = (x: number) => ridge - ((ridge - eave) * Math.abs(x - rx)) / (x < rx ? rx - x0 : x1 - rx);
    for (let i = 0; i < n; i++) {
      const [u, v] = i < n / 2 ? [x0 + ((rx - x0) * i * 2) / n, x0 + ((rx - x0) * (i + 1) * 2) / n] : [rx + ((x1 - rx) * (i - n / 2) * 2) / n, rx + ((x1 - rx) * (i + 1 - n / 2) * 2) / n];
      const [e, f] = [Math.min(foots(u), slope(u)), Math.min(foots(v), slope(v))];
      face(WHITE, [[u, foot(u) - 0.05, z], [v, foot(v) - 0.05, z], [v, f, z], [u, e, z]]);
      face(GLAZING, [[u, e, z], [v, f, z], [v, slope(v), z], [u, slope(u), z]]);
      if (i) p.limb('#4f5a58', [u, e, z + s * 0.02], [u, slope(u), z + s * 0.02], 0.028, 0.028, 4);
    }
    for (const [u, v] of [[a[5], a[4]], [a[4], a[3]]]) p.limb('#4f5a58', [u[0], u[1], z + s * 0.02], [v[0], v[1], z + s * 0.02], 0.045, 0.045, 5);
  }
}

export function roofs(p: Part) {
  const slope = (x0: number, x1: number, z0: number, z1: number) => {
    const [a, b, c, d]: V3[] = [[x0, hall(x0), z0], [x1, hall(x1), z0], [x1, hall(x1), z1], [x0, hall(x0), z1]];
    p.up(SHEET, a, b, c);
    p.up(SHEET, a, c, d);
  };
  slope(-8.4, -0.1, -27.8, -9.7);
  slope(-0.1, 8, -27.6, -10);
  slope(-10.3, -0.1, -36.75, -27.8);
  slope(-0.1, 10.7, -37, -27.6);
  // white walls under the edges of the hall's roof, a gutter along them
  for (const [a, b] of [[[4.7, -10], [8, -10]], [[8, -10], [8, -27.6]], [[8, -27.6], [10.7, -27.6]], [[10.7, -27.6], [10.7, -30.5]], [[-8.4, -9.7], [-4.8, -9.7]], [[-8.4, -27.8], [-8.4, -9.7]], [[-10.3, -27.8], [-8.4, -27.8]], [[-10.3, -30.4], [-10.3, -27.8]]] as Array<[Pt2, Pt2]>)
    p.on(a, b, (q, l) => {
      q.quad(WHITE, [0, 8.5, 0], [l, 8.5, 0], [l, hall(b[0]) - 0.01, 0], [0, hall(a[0]) - 0.01, 0]);
      const g = 0.04;
      q.quad(LEAD, [0, hall(a[0]) - 0.14, g], [l, hall(b[0]) - 0.14, g], [l, hall(b[0]) + 0.02, g], [0, hall(a[0]) + 0.02, g]);
      q.quad(LEAD, [0, hall(a[0]) + 0.02, g], [l, hall(b[0]) + 0.02, g], [l, hall(b[0]) + 0.02, -0.12], [0, hall(a[0]) + 0.02, -0.12]);
      q.quad(LEAD, [0, hall(a[0]) - 0.14, 0], [l, hall(b[0]) - 0.14, 0], [l, hall(b[0]) - 0.14, g], [0, hall(a[0]) - 0.14, g]);
    });
  p.limb(LEAD, [-0.1, 12.62, -36.8], [-0.1, 12.62, -12.2], 0.05, 0.05, 6);
  const flat = (m: string, r: Pt2[], y: number) => p.volume(r, y - 0.05, y, m, null);
  flat('seam#a4aaa8', [[-15.2, -9.6], [-8.4, -9.6], [-8.4, -27.8], [-10.4, -27.8], [-10.3, -30.1], [-15.1, -30.15]], AISLE);
  flat('seam#a4aaa8', [[8, -10], [15.28, -10], [15.2, -30.4], [10.74, -30.4], [10.75, -27.6], [8, -27.6]], AISLE);
  for (const [x0, x1] of [CUBE.l, CUBE.r]) {
    // the outer rear corner steps back beside the aisle
    const [i, o, k] = x0 < 0 ? [x1, x0, 1] : [x0, x1, -1];
    flat(GRAVEL, [[i, 0], [o, 0], [o, -8.4], [o + k * 0.75, -8.4], [o + k * 0.75, -10.05], [i, -10.05]], CUBE.top - 0.3);
  }
  flat(LEAD, [[DOOR.x0, 0], [DOOR.x1, 0], [DOOR.x1, DOOR.z], [DOOR.x0, DOOR.z]], DOOR.top - 0.12);
  lantern(p, -13.15, -9.33, -26.38, -13.36, -11.2, () => AISLE, 9.35, 10.6, 0.62);
  lantern(p, 9.25, 13.03, -26.28, -13.15, 11.14, () => AISLE, 9.25, 10.73, 0.62);
  lantern(p, -4, 4.1, -25.46, -14.88, 0.03, hall, 11.85, 15.29, 0.62);
  lantern(p, -6.45, 6.53, -35.4, -28.41, 0.04, hall, 11.09, 15.29, 0.62);
}
