import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { scroll, swag } from '../../heroes/palaceKit';
import { leaf, mask, palmette, rosette, wreath } from '../../heroes/ringOrnament';
import { archivolt, frame, hooded, joints, keystone } from '../arkaden/kit';
import { arabesque, coursed, escutcheon, headed, pecked } from '../einzelhaus/kit';
import { bevel, blocks, bracket, capital, hash, stamp, voussoirs } from '../palais-ephrussi/kit';

/** Members of the fronts of Heinrichsgasse 2, floor by floor. Heights in metres over the street, read in two photographs with cameras fitted to the plan. */

export const [WALL, TRIM, SMOOTH, FOOT, SASH, IRON]: Mat[] = ['#d9ccb1', '#e0d5bb', '#ddd1b8', '#a19480', '#463a33', '#33383a'];
export const GLASS = '#3b474d';
/** heads and sills */
export const [SHOP, MEZZ, FIRST, SECOND, THIRD, FOURTH]: Pt2[] = [[0.95, 5.1], [6.45, 8.25], [10.28, 12.42], [14.65, 16.85], [18.7, 20.65], [22.55, 24.3]];
/** plinth, springing of the shop arches, frieze, sill course, cornice with the balconies, belt, eaves */
export const [PLINTH, SPRING, FRIEZE, LIP, TEETH, BALCONY, BELT, EAVE] = [1.25, 6.38, 8.72, 9.85, 12.95, 13.72, 21.55, 25.6];

export const glazed = (p: Part, w: Win, z = -0.32): void => {
  p.pane(w, z, SASH, 2, 0, 0.065, GLASS);
  const h = hash(w.x * 2.1, w.lo);
  const top = (w.arch ? w.hi - w.w / 2 : w.hi) - 0.7;
  if (h < 0.6) for (const s of [-1, 1]) p.flat('#e8e4d8', Math.min(w.x + s * w.w * 0.44, w.x + s * w.w * (0.12 + h * 0.4)), Math.max(w.x + s * w.w * 0.44, w.x + s * w.w * (0.12 + h * 0.4)), w.lo + 0.08, top, z + 0.012, 0.86);
};
export const win = (x: number, r: Pt2, w = 1.18, arch = false): Win => ({ x, w, lo: r[0], hi: r[1], arch });

/** quoins: long and short stones in turn, pecked below, smooth with a pointed face above */
export function quoins(p: Part, x0: number, x1: number, y0: number, y1: number, rough: boolean, side = 0): void {
  const n = Math.round((y1 - y0) / 0.4);
  const s = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + i * s + 0.018, y0 + (i + 1) * s - 0.018];
    const cut = i % 2 ? 0.24 : 0;
    const [l, r] = [x0 + (side < 0 ? 0 : cut * (side ? 1 : 0.5)), x1 - (side > 0 ? 0 : cut * (side ? 1 : 0.5))];
    if (rough) pecked(p, WALL, l, r, a, b, 0, 0.09 + 0.02 * hash(i, x0), i);
    else bevel(p, WALL, [[l, a], [r, a], [r, b], [l, b]], 0, 0.1, 0.05, 0.96 + 0.08 * hash(i, x0));
  }
}

/** pillow blocks between the windows of the first floor: every other course has a raised diamond in its middle */
export function pillows(p: Part, x0: number, x1: number, y0: number, y1: number, holes: Win[], big = 1.0): void {
  coursed(x0, x1, y0, y1, 0.4, big, holes, (a, b, c, d, r) => {
    const o: Pt2[] = [[a + 0.012, c + 0.012], [b - 0.012, c + 0.012], [b - 0.012, d - 0.012], [a + 0.012, d - 0.012]];
    if (r % 2) { bevel(p, WALL, o, 0, 0.055, 0.02); return; }
    bevel(p, WALL, o, 0, 0.08, 0.03);
    const [x, y, u, v] = [(a + b) / 2, (c + d) / 2, Math.min(0.2, (b - a) * 0.3), 0.12];
    const t: V3 = [x, y, 0.16];
    const k: V3[] = [[x - u, y - v, 0.08], [x + u, y - v, 0.08], [x + u, y + v, 0.08], [x - u, y + v, 0.08]];
    if (b - a > 0.45) p.detail(0.16, () => k.forEach((q, i) => p.tri(WALL, q, k[(i + 1) % 4], t, [0.8, 0.95, 1.06, 0.95][i])));
  });
}

/** giant pilaster with a leaf capital on its own pedestal, from the balcony floor to the belt */
export function giant(p: Part, x: number): void {
  const w = 0.6;
  p.box(TRIM, x - w / 2 - 0.08, x + w / 2 + 0.08, BALCONY, 14.35, 0, 0.18);
  p.run([[x - w / 2 - 0.08, 0], [x + w / 2 + 0.08, 0]], [[0.18, 14.24], [0.24, 14.28], [0.24, 14.36], [0.1, 14.44], [0.16, 14.52], [0.1, 14.62]], TRIM);
  p.box(TRIM, x - w / 2, x + w / 2, 14.35, 20.15, 0, 0.1);
  stamp(p, 'h2cap', x, 20.1, 0, (q) => { capital(q, TRIM, 0, 0, 0.72, w, 0.1); for (const s of [-1, 1]) scroll(q, TRIM, s * 0.33, 0.44, 0.72, 0.1, 0.14, 0.12); });
}

/** second floor under a gable on two carved brackets, or under a carved trophy */
export function second(p: Part, w: Win, gable: boolean, bare = false): void {
  glazed(p, w);
  if (w.arch) {
    const y = w.hi - w.w / 2;
    archivolt(p, TRIM, w.x, y, [[w.w / 2, w.w / 2 + 0.1, 0.05], [w.w / 2 + 0.1, w.w / 2 + 0.24, 0.1]]);
    keystone(p, TRIM, w.x, w.hi - 0.04, w.hi + 0.34, 0.17, 0.26, 0, 0.17);
    for (const s of [-1, 1]) {
      const c = w.x + s * (w.w / 2 + 0.14);
      p.box(TRIM, c - 0.13, c + 0.13, w.lo - 0.1, y - 0.1, 0, 0.07);
      p.run([[c - 0.15, 0], [c + 0.15, 0]], [[0.07, y - 0.16], [0.13, y - 0.1], [0.15, y], [0, y + 0.02]], TRIM);
      rosette(p, TRIM, w.x + s * (w.w / 2 + 0.24), w.hi - 0.02, 0, 0.085);
    }
  } else frame(p, TRIM, w, 0.17, 0.1);
  if (gable) hooded(p, TRIM, w.x, w.arch ? 17.0 : 16.95, 0.98, 0.6, { frieze: 0.38, drop: w.arch ? 0.46 : 0.72, gable: 0.5, out: 0.42 });
  else if (!bare) stamp(p, 'h2trophy', w.x, 17.72, 0, (q) => {
    // helmet, shield, banners and boughs
    escutcheon(q, TRIM, 0, -0.02, 0.05, 0.62, 0.72); mask(q, TRIM, 0, 0.3, 0.12, 0.3);
    for (const s of [-1, 1]) { palmette(q, TRIM, s * 0.42, -0.1, 0.02, 0.34, 0.5, 0.1, 7); q.limb(TRIM, [s * 0.1, -0.42, 0.06], [s * 0.6, 0.42, 0.08], 0.03, 0.025, 6); swag(q, TRIM, s > 0 ? 0.16 : -0.6, s > 0 ? 0.6 : -0.16, 0.06, 0.05, 0.24, 0.045, 5); rosette(q, TRIM, s * 0.56, 0.36, 0.05, 0.1); }
  });
  if (gable && !w.arch) { p.box(TRIM, w.x - 0.76, w.x + 0.76, 13.9, 14.46, 0, 0.05); stamp(p, 'h2panel', w.x, 14.18, 0.05, (q) => arabesque(q, TRIM, 0, 0, 0, 1.3, 0.42, 0.04)); }
}
export function third(p: Part, w: Win): void {
  glazed(p, w);
  frame(p, TRIM, w, 0.22, 0.09);
  bevel(p, TRIM, [[w.x - 0.09, w.hi + 0.02], [w.x + 0.09, w.hi + 0.02], [w.x + 0.14, w.hi + 0.3], [w.x - 0.14, w.hi + 0.3]], 0, 0.16, 0.025);
  for (const s of [-1, 1]) p.box(TRIM, w.x + s * 0.9 - 0.05, w.x + s * 0.9 + 0.05, w.hi - 0.3, w.hi + 0.24, 0, 0.05);
}
export function fourth(p: Part, w: Win, blind = false): void {
  if (blind) p.flat(SMOOTH, w.x - w.w / 2, w.x + w.w / 2, w.lo, w.hi, -0.1); else glazed(p, w);
  frame(p, TRIM, w, 0.2, 0.08);
  bevel(p, TRIM, [[w.x - 0.08, w.hi], [w.x + 0.08, w.hi], [w.x + 0.12, w.hi + 0.24], [w.x - 0.12, w.hi + 0.24]], 0, 0.14, 0.02);
}
/** upright strip of carving between the windows of the top floor */
export const strip4 = (p: Part, x: number): void => stamp(p, 'h2strip', x, 23.5, 0, (q) => { q.box(TRIM, -0.27, 0.27, -1.1, 1.1, 0, 0.05); for (const s of [-1, 1]) { q.box(TRIM, s * 0.25 - 0.025, s * 0.25 + 0.025, -1.1, 1.1, 0.05, 0.08); q.box(TRIM, -0.27, 0.27, s * 1.07 - 0.03, s * 1.07 + 0.03, 0.05, 0.09); } arabesque(q, TRIM, 0, 0, 0.05, 0.4, 1.96, 0.045); });

/** wall of the three upper floors with fine joints */
export function plaster(p: Part, x0: number, x1: number, wins: Win[]): void {
  joints(p, '#c4b492', x0, x1, BALCONY + 0.3, 20.7, 0.39, wins, 0);
  joints(p, '#c4b492', x0, x1, BELT + 0.85, 24.5, 0.39, wins, 0);
}

/** carved bracket with a mask in its foot, h high, under the wide balcony */
export const console2 = (p: Part, x: number): void => stamp(p, 'h2console', x, 11.72, 0, (q) => {
  headed(q, TRIM, 0, 0.62, 1.25, 0.95, 0.42);
  bracket(q, TRIM, 0, 0.1, 0.72, 0, 0.46, 0.36);
  mask(q, TRIM, 0, 0.34, 0.36, 0.42);
  swag(q, TRIM, -0.2, 0.2, 0.16, 0.3, 0.16, 0.05, 5);
  q.box(TRIM, -0.24, 0.24, 0.6, 0.68, 0, 0.6);
});
/** bearded mask on the keystone of a first-floor window */
export const beard = (p: Part, x: number): void => stamp(p, 'h2beard', x, 12.3, 0, (q) => { bevel(q, TRIM, [[-0.16, 0], [0.16, 0], [0.24, 0.98], [-0.24, 0.98]], 0, 0.16, 0.03); mask(q, TRIM, 0, 0.4, 0.17, 0.52, true); bracket(q, TRIM, 0, 0.6, 0.98, 0.1, 0.36, 0.36); });

/** arched ground floor of the end bays: rough voussoirs over a half-round window, shop window below; width l, middle c */
export function cave(p: Part, l: number, c: number, r = 1.12): void {
  const y = 6.75;
  const shop: Win = { x: c, w: r * 2, lo: SHOP[0], hi: 5.15 };
  const lune: Win = { x: c, w: r * 2, lo: 6.2, hi: y + r, arch: true };
  p.wall(WALL, 0, l, 0, 5.6, [shop], 0, 0.55); p.wall(WALL, 0, l, 5.6, FRIEZE, [lune], 0, 0.45);
  p.box(FOOT, 0, c - r - 0.02, 0, PLINTH, 0, 0.16); p.box(FOOT, c + r + 0.02, l, 0, PLINTH, 0, 0.16);
  for (const [a, b] of [[0.02, c - r - 0.03], [c + r + 0.03, l - 0.02]]) {
    pecked(p, WALL, a, b, PLINTH + 0.02, 1.86, 0, 0.14, 3);
    p.run([[a, 0], [b, 0]], [[0, 1.86], [0.15, 1.88], [0.15, 1.98], [0.06, 2.06]], TRIM);
    const n = 11;
    const s = (y - 2.08) / n;
    for (let i = 0; i < n; i++) if (i % 2) bevel(p, SMOOTH, [[a, 2.08 + i * s + 0.012], [b, 2.08 + i * s + 0.012], [b, 2.08 + (i + 1) * s - 0.012], [a, 2.08 + (i + 1) * s - 0.012]], 0, 0.06, 0.02); else pecked(p, WALL, a, b, 2.08 + i * s + 0.012, 2.08 + (i + 1) * s - 0.012, 0, 0.12, i);
  }
  // wedges that run into the courses beside them
  voussoirs(p, SMOOTH, c, y, r + 0.02, r + 0.92, 5, 0, 0.13, c - 0.03, 0.14);

  keystone(p, TRIM, c, y + r - 0.02, y + r + 0.8, 0.3, 0.46, 0, 0.22);
  blocks(p, WALL, 0.02, l - 0.02, y + r * 0.72, FRIEZE - 0.03, 0.36, 0, 0.07, { arches: [{ x: c, y, r: r + 0.95 }], len: 0.9 });
  p.pane(lune, -0.4, SASH, 3, 0, 0.06, GLASS);
  p.box(TRIM, c - r - 0.02, c + r + 0.02, 5.15, 6.2, -0.3, 0.02); p.run([[c - r - 0.05, 0], [c + r + 0.05, 0]], [[0, 6.0], [0.08, 6.05], [0.12, 6.18], [0, 6.22]], TRIM);
  shopWindow(p, shop, 1);
}
/** large shop pane over a low grey stall board, with a rail across */
export function shopWindow(p: Part, w: Win, cols = 1): void {
  p.box('#c7c5bd', w.x - w.w / 2, w.x + w.w / 2, 0, w.lo + 0.06, -0.5, -0.28);
  p.box('#a9a79f', w.x - w.w / 2 + 0.2, w.x + w.w / 2 - 0.2, 0.42, w.lo - 0.14, -0.28, -0.265);
  p.pane({ ...w, lo: w.lo + 0.06, hi: 3.15 }, -0.42, '#cfcdc6', cols, 1, 0.05, '#46525a');
  p.pane({ ...w, lo: 3.2 }, -0.42, '#cfcdc6', cols, 1, 0.05, '#2c3438');
  p.box('#cfcdc6', w.x - w.w / 2, w.x + w.w / 2, 3.12, 3.23, -0.42, -0.34);
}

/** shop arch of the corner: wide half-round window over a plain panel, wreaths with ribbons in the spandrels */
export function wreathed(p: Part, x: number, y: number, s: number): void {
  p.detail(0.1, () => {
    wreath(p, TRIM, x, y, 0.03, 0.2, 0.045);
    p.limb(TRIM, [x, y - 0.2, 0.05], [x, y - 0.42, 0.04], 0.03, 0.012, 5);
    for (const e of [-1, 1]) if (!s || e === s) { const o = Array.from({ length: 22 }, (_, i): V3 => [x + e * (0.19 + i * 0.03), y + 0.1 + Math.sin(i * 0.62) * 0.06 + i * 0.003, 0.035]); for (let i = 0; i < 21; i++) p.limb(TRIM, o[i], o[i + 1], 0.034 - i * 0.0008, 0.033 - i * 0.0008, 5); for (let i = 0; i < 3; i++) leaf(p, TRIM, [x + e * (0.28 + i * 0.2), y + 0.12], [x + e * (0.36 + i * 0.2), y - 0.04], 0.5, 0.02, 0.05, 0, true); }
  });
}
