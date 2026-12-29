import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { bend } from '../../heroes/eastKit';
import { leaf as acanthus, spiral, strip } from '../../heroes/palaceKit';
import { festoon, leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { frame } from '../arkaden/kit';
import { ironWing } from '../laenderbank/kit';
import { bevel, bracket, hash, stamp, teeth } from '../palais-ephrussi/kit';

/** Colours and members of the Palais Larisch-Moennich. Heights in metres over the street as measured in the squared-up photographs. */
export const WALL = '#dedacd';
export const TRIM = '#e4e0d4';
export const ROUGH = '#d2cbba';
export const SHADE = '#bdb6a6';
export const SASH = '#2b2a2a';
export const BRONZE = 'metal#6f5f3a';
export const GREEN = 'metal#5fa08e';
export const GOLD = 'metal#d0a03a';
export const ZINC = 'metal#7f908b';

/** heights of the rough bands and of the smooth blocks between them */
export const BANDS: Pt2[] = [[1.5, 2.1], [3.42, 3.88], [4.76, 5.26], [8.08, 8.54]];
export const FIELDS: Pt2[] = [[2.44, 3.38], [3.92, 4.72], [5.3, 6.24], [6.86, 8.04], [8.58, 9.3]];

/** rounded band with a worm-eaten face */
export function worm(q: Part, x0: number, x1: number, y0: number, y1: number, z: number, d: number): void {
  const [nx, ny] = [Math.max(2, Math.round((x1 - x0) / 0.13)), 5];
  const at = (i: number, j: number): V3 => {
    const v = j / ny;
    const swell = Math.sin(Math.PI * Math.min(1, Math.max(0, v))) ** 0.42;
    const rim = i === 0 || i === nx || j === 0 || j === ny;
    return [x0 + ((x1 - x0) * i) / nx, y0 + (y1 - y0) * v, z + d * swell * (rim ? 1 : 0.86 + 0.24 * hash(i * 1.7 + x0, j * 2.3 + y0))];
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) q.quad(ROUGH, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), 0.9 + 0.16 * hash(i + x0, j + y0));
  for (const i of [0, nx]) for (let j = 1; j + 1 < ny; j++) { const [a, b, c]: V3[] = [[at(i, 0)[0], y0, z], at(i, j), at(i, j + 1)]; if (i) q.tri(ROUGH, a, b, c, 0.9); else q.tri(ROUGH, a, c, b, 0.9); }
}

/** smooth block with a sunk margin */
export function field(q: Part, x0: number, x1: number, y0: number, y1: number, z: number, d = 0.05): void {
  if (x1 - x0 < 0.1) return;
  bevel(q, WALL, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z, d, 0.03);
  if (x1 - x0 > 0.5) q.detail(0.03, () => { const e = 0.09; q.box(SHADE, x0 + e, x1 - e, y0 + e, y0 + e + 0.014, z + d, z + d + 0.003); q.box(SHADE, x0 + e, x1 - e, y1 - e - 0.014, y1 - e, z + d, z + d + 0.003); for (const x of [x0 + e, x1 - e - 0.014]) q.box(SHADE, x, x + 0.014, y0 + e, y1 - e, z + d, z + d + 0.003); });
}

/** Greek key */
export function fret(q: Part, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const h = y1 - y0;
  const n = Math.max(1, Math.round((x1 - x0) / (h * 1.5)));
  const w = (x1 - x0) / n;
  const t = h * 0.13;
  // the ground of the pattern lies in the shade
  q.flat('#c6bfb0', x0, x1, y0, y1, z + 0.003);
  q.detail(0.045, () => {
    for (let i = 0; i < n; i++) {
      const x = x0 + i * w;
      const bar = (a: number, b: number, c: number, d: number) => q.box(TRIM, x + a * w, x + b * w, y0 + c * h, y0 + d * h, z, z + 0.018);
      const [u, v] = [t / w, t / h];
      bar(0, 0.92, 0.84, 0.84 + v); bar(0.92 - u, 0.92, 0.16, 0.84); bar(0.3, 0.92 - u, 0.16, 0.16 + v); bar(0.3, 0.3 + u, 0.16, 0.6); bar(0.3, 0.68, 0.6 - v, 0.6); bar(0, u, 0.04, 0.84); bar(-0.08, u, 0.04, 0.04 + v);
    }
  });
}

/** three wedges over a straight window, the middle one tallest */
export function keys(q: Part, x: number, y: number, h: number): void {
  stamp(q, `keys${h}`, x, y, 0, (c) => {
    c.box(TRIM, -0.84, 0.84, 0, 0.09, 0, 0.17);
    bevel(c, TRIM, [[-0.16, 0.09], [0.16, 0.09], [0.24, h], [-0.24, h]], 0, 0.19, 0.025);
    for (const s of [-1, 1]) { const o: Pt2[] = [[s * 0.19, 0.09], [s * 0.44, 0.09], [s * 0.6, h * 0.8], [s * 0.27, h * 0.8]]; bevel(c, TRIM, s > 0 ? o : o.reverse(), 0, 0.12, 0.025); }
  });
}

/** window of the two banded storeys; a grille before those next to the street */
export function low(q: Part, o: Win, grille: boolean): void {
  q.pane(o, -0.26, SASH, 2, grille ? 1 : 0, 0.075);
  frame(q, TRIM, o, 0.17, 0.09, 0, false);
  keys(q, o.x, o.hi + 0.2, grille ? 0.72 : 0.66);
  if (!grille) { q.box(TRIM, o.x - o.w / 2 - 0.24, o.x + o.w / 2 + 0.24, o.lo - 0.12, o.lo, -0.28, 0.14); return; }
  stamp(q, `grille${o.w}${o.hi - o.lo}`, o.x, o.lo, -0.1, (c) => ironWing(c, BRONZE, -o.w / 2 + 0.02, o.w / 2 - 0.02, 0.02, o.hi - o.lo - 0.02, 0, 1));
}

/** window to the cellar with crossed bars, between two short scrolled feet that carry the sill */
export function cellar(q: Part, o: Win): void {
  q.pane(o, -0.26, SASH, 2, 1, 0.05);
  q.detail(0.03, () => { const n = 6; for (let i = 0; i <= n; i++) { const x = o.x - o.w / 2 + (o.w * i) / n; q.box(BRONZE, x - 0.01, x + 0.01, o.lo, o.hi, -0.12, -0.1); } for (let y = o.lo + 0.1; y < o.hi; y += 0.2) q.box(BRONZE, o.x - o.w / 2, o.x + o.w / 2, y - 0.01, y + 0.01, -0.12, -0.1); });
  for (const s of [-1, 1]) bracket(q, TRIM, o.x + s * (o.w / 2 + 0.16), 1.82, 2.24, 0.02, 0.26, 0.22);
}

/** string and base courses of the lower floors that every stretch of the front has: [out, up] */
export const SILL: Pt2[] = [[0, 2.14], [0.08, 2.18], [0.1, 2.24], [0.2, 2.27], [0.22, 2.36], [0, 2.42]];
export const KEYBAND: Pt2[] = [[0, 6.26], [0.05, 6.3], [0.12, 6.34], [0.12, 6.7], [0.2, 6.74], [0.2, 6.8], [0, 6.84]];
export const BELT: Pt2[] = [[0, 10.16], [0.05, 10.18], [0.08, 10.28], [0.08, 10.36], [0.2, 10.4], [0.24, 10.52], [0.36, 10.56], [0.38, 10.72], [0.45, 10.8], [0.45, 10.88], [0, 10.98]];
export const STRING: Pt2[] = [[0, 17.7], [0.04, 17.72], [0.04, 17.93], [0.08, 17.95], [0.08, 18.14], [0.13, 18.17], [0.14, 18.3], [0.14, 18.52], [0.24, 18.55], [0.29, 18.65], [0.29, 18.7], [0, 18.76]];
export const CORNICE: Pt2[] = [[0, 21.1], [0.05, 21.12], [0.05, 21.26], [0.1, 21.29], [0.1, 21.34], [0.02, 21.38], [0.02, 21.5], [0.1, 21.52], [0.12, 21.68], [0.18, 21.7], [0.18, 21.98], [0.7, 22.0], [0.72, 22.24], [0.78, 22.28], [0.88, 22.48], [0.9, 22.6]];
export const GUTTER: Pt2[] = [[0.9, 22.6], [0.925, 22.61], [0.925, 22.64], [0, 22.8]];

/** square bracket under the main cornice, foot of it at y = 21.72 */
export const modillion = (c: Part): void => { c.box(TRIM, -0.12, 0.12, 21.76, 21.96, 0.16, 0.62); c.box(TRIM, -0.145, 0.145, 21.94, 22.0, 0.16, 0.66); };

/** all that crowns a line of the front: architrave, teeth, brackets, slab */
export function crown(p: Part, path: Pt2[]): void {
  p.run(path, CORNICE, TRIM); p.run(path, GUTTER, ZINC);
  teeth(p, TRIM, path, 21.53, 21.67, 0.1, 0.2, 0.17);
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => { const n = Math.max(1, Math.round(l / 0.74)); for (let k = 0; k < n; k++) stamp(q, 'modillion', ((k + 0.5) * l) / n, 0, 0, modillion); });
}

/** pilaster of the top floor with a small scrolled head */
export function pilaster(q: Part, x: number, w: number, y0: number, y1: number, d: number, z = 0, flutes = true): void {
  q.box(TRIM, x - w / 2, x + w / 2, y0, y1, z, z + d);
  q.box(TRIM, x - w / 2 - 0.03, x + w / 2 + 0.03, y0, y0 + 0.16, z, z + d + 0.035);
  q.box(TRIM, x - w / 2 - 0.045, x + w / 2 + 0.045, y1 - 0.07, y1, z, z + d + 0.07);
  q.detail(0.05, () => {
    q.box(TRIM, x - w / 2 - 0.02, x + w / 2 + 0.02, y1 - 0.3, y1 - 0.26, z, z + d + 0.03);
    for (const s of [-1, 1]) q.arc(TRIM, x + s * (w / 2 - 0.03), y1 - 0.14, 0, 0.075, z, z + d + 0.055, 0, Math.PI * 2, 10);
    const n = flutes ? 4 : 0; for (let i = 0; i < n; i++) { const u = x - w / 2 + (w * (i + 0.5)) / n; q.box(SHADE, u - w * 0.055, u + w * 0.055, y0 + 0.26, y1 - 0.36, z + d, z + d + 0.003); }
  });
}

/** sunk panel with a moulded rim */
export function panel(q: Part, x0: number, x1: number, y0: number, y1: number, z: number, d = 0.03, w = 0.05): void {
  if (x1 - x0 < 0.15) return;
  q.detail(0.05, () => { q.box(TRIM, x0, x1, y0, y0 + w, z, z + d); q.box(TRIM, x0, x1, y1 - w, y1, z, z + d); q.box(TRIM, x0, x0 + w, y0 + w, y1 - w, z, z + d); q.box(TRIM, x1 - w, x1, y0 + w, y1 - w, z, z + d); });
}

/** upright panel filled with candelabra leaves */
export function candelabra(q: Part, x: number, w: number, y0: number, y1: number, z: number): void {
  panel(q, x - w / 2, x + w / 2, y0, y1, z, 0.03, 0.035);
  const [e, h] = [w * 0.42, w * 0.8];
  const n = Math.max(1, Math.round((y1 - y0 - 0.16) / h));
  const s = (y1 - y0 - 0.16) / n;
  q.detail(0.05, () => {
    q.box(TRIM, x - 0.012, x + 0.012, y0 + 0.08, y1 - 0.08, z, z + 0.02);
    for (let i = 0; i < n; i++) {
      const y = y0 + 0.08 + i * s;
      if (i % 3 === 2) { rosette(q, TRIM, x, y + s * 0.5, z + 0.01, e * 0.9, 0.05); continue; }
      for (const k of [-1, 1]) { leaf(q, TRIM, [x, y + s * 0.08], [x + k * e, y + s * 0.62], 0.52, z, 0.05, k * 0.25, true); leaf(q, TRIM, [x, y + s * 0.4], [x + k * e * 0.8, y + s * 0.95], 0.5, z, 0.045, k * -0.25, true); }
      leaf(q, TRIM, [x, y + s * 0.45], [x, y + s], 0.36, z, 0.05, 0, true);
    }
  });
}

/** shield with crown between leaves, h high round (x, y) */
export function arms(q: Part, x: number, y: number, z: number, h: number, wide = 1): void {
  stamp(q, `arms${wide}`, x, y, z, (c) => {
    c.ball(TRIM, [0, -0.04, 0.05], [0.24, 0.34, 0.13], 12);
    c.detail(0.06, () => {
      const rim = Array.from({ length: 19 }, (_, i): Pt2 => { const a = (i / 18) * Math.PI * 2; return [Math.cos(a) * 0.27, -0.04 + Math.sin(a) * 0.37]; });
      strip(c, TRIM, rim, rim.map(() => 0.07), 0.06, 0.06);
      // crown
      c.box(TRIM, -0.2, 0.2, 0.36, 0.41, 0.02, 0.15);
      for (let i = -2; i < 3; i++) { c.limb(TRIM, [i * 0.08, 0.4, 0.09], [i * 0.105, 0.52, 0.1], 0.018, 0.013, 5); c.ball(TRIM, [i * 0.105, 0.535, 0.1], 0.026, 6); }
      for (const s of [-1, 1]) {
        const curl = spiral(s * 0.4 * wide, 0.24, 0.15, s > 0 ? 0.5 : 0, s * 1.4); strip(c, TRIM, curl, curl.map((_, i) => 0.075 - (0.035 * i) / curl.length), 0.01, 0.08);
        const foot = spiral(s * 0.36 * wide, -0.27, 0.14, s > 0 ? 0.5 : 0, -s * 1.4); strip(c, TRIM, foot, foot.map((_, i) => 0.075 - (0.035 * i) / foot.length), 0.01, 0.08);
        leaf(c, TRIM, [s * 0.2, 0.08], [s * 0.62 * wide, 0.04], 0.36, 0, 0.1, s * 0.1); leaf(c, TRIM, [s * 0.18, 0.24], [s * 0.5 * wide, 0.48], 0.32, 0, 0.09, -s * 0.12); leaf(c, TRIM, [s * 0.16, -0.24], [s * 0.52 * wide, -0.46], 0.32, 0, 0.09, s * 0.12); leaf(c, TRIM, [s * 0.05, -0.36], [s * 0.18, -0.54], 0.4, 0, 0.07);
      }
      c.ball(TRIM, [0, -0.02, 0.17], [0.09, 0.13, 0.03], 7);
    });
  }, 0, h);
}

/** segment-headed hood of the six windows in a row: small brackets, frieze, slab, arch that touches its neighbours */
export function hood(q: Part, x: number): void {
  stamp(q, 'hood', x, 0, 0, (c) => {
    for (const s of [-1, 1]) { bracket(c, TRIM, s * 1.06, 15.72, 16.24, 0.03, 0.22, 0.2); c.box(TRIM, s * 1.06 - 0.13, s * 1.06 + 0.13, 11.9, 15.72, 0, 0.055); c.detail(0.05, () => { leaf(c, TRIM, [s * 1.06, 15.72], [s * 1.06, 15.4], 0.5, 0.05, 0.06); c.box(TRIM, s * 1.06 - 0.16, s * 1.06 + 0.16, 15.6, 15.66, 0, 0.09); }); }
    c.box(TRIM, -0.92, 0.92, 15.78, 16.22, 0, 0.05);
    c.run([[-1.36, 0], [1.36, 0]], [[0, 16.2], [0.08, 16.22], [0.1, 16.28], [0.27, 16.32], [0.28, 16.4], [0.33, 16.45], [0.33, 16.48], [0, 16.5]], TRIM);
    const [r, a] = [1.57, 0.44]; const y = 17.34 - r;
    c.arc(TRIM, 0, y, r - 0.24, r - 0.1, 0, 0.22, a, Math.PI - a, 14); c.arc(TRIM, 0, y, r - 0.1, r, 0, 0.34, a, Math.PI - a, 14);
    // low gable of two leaves in the field
    c.detail(0.05, () => { for (const s of [-1, 1]) { strip(c, TRIM, [[s * 0.95, 16.53], [s * 0.5, 16.62], [s * 0.14, 16.84]], [0.07, 0.08, 0.06], 0, 0.07); leaf(c, TRIM, [s * 0.16, 16.56], [s * 0.68, 16.56], 0.22, 0, 0.06, s * 0.05); } palmette(c, TRIM, 0, 16.54, 0.02, 0.34, 0.42, 0.07, 5); festoon(c, TRIM, -0.34, 0.34, 16.12, 0.07, 0.14, 0.04); });
  });
}

/** great hood of the windows beside tower and piers: long scrolled brackets, slab broken over them, deep arch over a shield */
export function great(q: Part, x: number): void {
  stamp(q, 'great', x, 0, 0, (c) => {
    for (const s of [-1, 1]) {
      const u = s * 1.14;
      c.box(TRIM, u - 0.17, u + 0.17, 15.2, 16.5, 0, 0.07);
      bracket(c, TRIM, u, 15.42, 16.46, 0.05, 0.42, 0.28);
      const [a, b] = s < 0 ? [-1.6, -0.76] : [0.76, 1.6];
      c.box(TRIM, a + 0.12, b - 0.12, 16.44, 16.56, 0, 0.46);
      c.run([[a + 0.1, 0], [a + 0.1, 0.44], [b - 0.1, 0.44], [b - 0.1, 0]], [[0, 16.52], [0.05, 16.54], [0.08, 16.62], [0.14, 16.66], [0.14, 16.74], [-0.1, 16.77]], TRIM); c.box(TRIM, a + 0.1, b - 0.1, 16.5, 16.76, 0, 0.5);
      c.detail(0.05, () => { leaf(c, TRIM, [u, 16.2], [u, 15.62], 0.4, 0.34, 0.09); leaf(c, TRIM, [u, 15.4], [u, 14.86], 0.36, 0.06, 0.09); c.arc(TRIM, u, 16.24, 0, 0.11, 0.06, 0.5, 0, Math.PI * 2, 10); });
    }
    const [r, a] = [1.92, 0.515]; const y = 17.72 - r;
    c.arc(TRIM, 0, y, r - 0.3, r - 0.12, 0, 0.42, a, Math.PI - a, 16); c.arc(TRIM, 0, y, r - 0.12, r - 0.02, 0, 0.56, a, Math.PI - a, 16); c.arc(TRIM, 0, y, r - 0.02, r, 0, 0.58, a, Math.PI - a, 16);
    arms(c, 0, 16.42, 0.02, 1.06, 1.25);
  });
}

/** window of the piano nobile with its frame; `lo` 11.9 or down to a balcony */
export function tall(q: Part, o: Win, b = 0.2): void {
  q.pane({ ...o, hi: o.hi - 0.32 }, -0.26, SASH, 2, 0, 0.085); q.box(SASH, o.x - o.w / 2, o.x + o.w / 2, o.hi - 0.34, o.hi, -0.3, -0.2);
  frame(q, TRIM, o, b, 0.12, 0, false);
}

/** rough staggered blocks of a corner strip */
export function quoins(q: Part, x0: number, x1: number, y0: number, y1: number, step = 0.62): void {
  const n = Math.round((y1 - y0) / step);
  q.box(WALL, x0, x1, y0, y1, 0, 0.07);
  for (let i = 0; i < n; i++) { const [a, b] = [y0 + ((i + 0.08) * (y1 - y0)) / n, y0 + ((i + 0.92) * (y1 - y0)) / n]; const e = i % 2 ? 0.1 : 0.02; worm(q, x0 + e, x1 - e, a, b, 0.07, 0.09); }
}

/** column of the first floor: base, sleeve carved with leaves and masks, fluted shaft, leaf capital */
export function column(q: Part, x: number, z: number, y0: number, y1: number): void {
  stamp(q, 'column', x, 0, z, (c) => {
    const r = 0.36;
    c.box(TRIM, -0.5, 0.5, y0, y0 + 0.12, -0.5, 0.5, true);
    c.lathe(TRIM, [[0.48, y0 + 0.12], [0.5, y0 + 0.18], [0.47, y0 + 0.25], [0.41, y0 + 0.28], [0.41, y0 + 0.33], [0.45, y0 + 0.38], [0.4, y0 + 0.45], [0.39, y0 + 0.5], [0.4, y0 + 0.9], [0.39, 13.6], [0.44, 13.64], [0.45, 13.72], [0.4, 13.78], [r, 13.82]], 0, 0, 24);
    // carved sleeve
    c.detail(0.05, () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; acanthus(c, TRIM, 0, y0 + 0.5, 0.39, 0.3, 0.34, 0.07, a, 0, 0); }
      // heads, scrolls and garlands wrapped round the sleeve
      const s = new Part(); const g = (Math.PI * 2 * 0.4) / 4;
      for (let i = 0; i < 4; i++) { const u = (i - 1.5) * g; mask(s, TRIM, u, y0 + 1.12, 0, 0.3); palmette(s, TRIM, u, y0 + 1.32, 0, 0.34, 0.28, 0.06, 5); festoon(s, TRIM, u + 0.08, u + g - 0.08, y0 + 1.5, 0.02, 0.2, 0.05); for (const k of [-1, 1]) { const o = spiral(u + k * 0.17, y0 + 0.98, 0.09, k > 0 ? 0.5 : 0, k * 1.3); strip(s, TRIM, o, o.map((_, j) => 0.045 - (0.02 * j) / o.length), 0, 0.045); leaf(s, TRIM, [u + k * 0.06, y0 + 0.96], [u + k * 0.24, y0 + 0.68], 0.5, 0, 0.05, k * 0.15); } rosette(s, TRIM, u + g / 2, y0 + 1.05, 0, 0.09, 0.04); }
      bend(c, s, 0, 0, 0.4, Math.PI / 4, 0.2);
    });
    // flutes
    const n = 20; const [a0, a1] = [13.82, y1 - 0.98];
    const at = (k: number, d: number, y: number): V3 => { const a = (k / n) * Math.PI * 2; const s = r - (y > 14 ? 0.045 : 0) - d; return [Math.sin(a) * s, y, Math.cos(a) * s]; };
    for (let i = 0; i < n; i++) for (const [f, g, d, e] of [[i - 0.14, i + 0.14, 0, 0], [i + 0.14, i + 0.32, 0, 0.035], [i + 0.32, i + 0.68, 0.035, 0.035], [i + 0.68, i + 0.86, 0.035, 0]]) c.quad(TRIM, at(f, d, a0), at(g, e, a0), at(g, e, a1), at(f, d, a1), d && e ? 0.86 : 1);
    // capital: two rings of leaves, corner scrolls, hollow slab
    const [b, t] = [y1 - 0.98, y1];
    c.lathe(TRIM, [[0.32, b], [0.37, b + 0.03], [0.37, b + 0.09], [0.31, b + 0.12], [0.31, b + 0.5], [0.4, t - 0.18]], 0, 0, 20);
    c.detail(0.05, () => {
      for (let i = 0; i < 8; i++) { acanthus(c, TRIM, 0, b + 0.1, 0.31, 0.26, 0.34, 0.13, (i / 8) * Math.PI * 2, 0, 0); acanthus(c, TRIM, 0, b + 0.14, 0.31, 0.26, 0.56, 0.17, ((i + 0.5) / 8) * Math.PI * 2, 0, 0); }
      for (let i = 0; i < 4; i++) { const a = ((i + 0.5) / 4) * Math.PI * 2; const u = (d: number, y: number): V3 => [Math.sin(a) * d, y, Math.cos(a) * d]; c.limb(TRIM, u(0.36, b + 0.52), u(0.52, t - 0.18), 0.05, 0.06, 7); c.ball(TRIM, u(0.54, t - 0.22), 0.085, 8); }
    });
    c.box(TRIM, -0.45, 0.45, t - 0.14, t, -0.45, 0.45, true);
    for (const [u, v] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) c.ball(TRIM, [u * 0.46, t - 0.08, v * 0.46], 0.075, 7);
  });
}

/** stone baluster rail between piers, seen from both sides */
export function rail(q: Part, x0: number, x1: number, y0: number, y1: number, z: number, d: number, n: number): void {
  q.box(TRIM, x0, x1, y0, y0 + 0.18, z - d / 2, z + d / 2, true);
  q.box(TRIM, x0, x1, y1 - 0.16, y1, z - d / 2 - 0.04, z + d / 2 + 0.04, true);
  for (let i = 0; i < n; i++) stamp(q, `bal${y1 - y0}`, x0 + ((i + 0.5) * (x1 - x0)) / n, y0, z, (c) => { const h = y1 - y0 - 0.34; c.lathe(TRIM, ([[0.085, 0], [0.085, 0.08], [0.05, 0.12], [0.11, 0.3], [0.115, 0.4], [0.05, 0.62], [0.045, 0.72], [0.075, 0.78], [0.05, 0.84], [0.085, 0.92], [0.085, 1]] as Pt2[]).map(([r, v]): Pt2 => [r, 0.18 + v * h]), 0, 0, 10); });
}

/** pierced panel of the parapet: ring in the middle, quarter rings, crossed bars; both faces */
export function pierced(q: Part, x: number, w: number, y0: number, y1: number, z: number): void {
  stamp(q, `pierced${w}`, x, (y0 + y1) / 2, z, (c) => {
    const [e, f] = [w / 2, (y1 - y0) / 2];
    const one = (d: Part): void => {
      for (const s of [-1, 1]) {
        d.arc(TRIM, s * e * 0.5, 0, f * 0.34, f * 0.5, -0.05, 0.05, 0, Math.PI * 2, 14);
        for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const m = Math.hypot(e * 0.5, f); const t = f * 0.46; const [u, v] = [(a * e * 0.5) / m, (b * f) / m]; const k = 0.045; const o: Pt2[] = [[s * e * 0.5 + u * t - v * k, v * t + u * k], [s * e * 0.5 + u * t + v * k, v * t - u * k], [s * e * 0.5 + u * m + v * k, v * m - u * k], [s * e * 0.5 + u * m - v * k, v * m + u * k]]; d.prism(TRIM, o, -0.05, 0.05); }
      }
      for (const u of [-e, 0, e]) d.arc(TRIM, u, 0, f * 0.3, f * 0.44, -0.045, 0.045, u < 0 ? -Math.PI / 2 : u > 0 ? Math.PI / 2 : 0, u < 0 ? Math.PI / 2 : u > 0 ? Math.PI * 1.5 : Math.PI * 2, 12);
    };
    one(c); const back = new Part(); one(back); c.add(back, 0, 0, 0, Math.PI);
  });
}
