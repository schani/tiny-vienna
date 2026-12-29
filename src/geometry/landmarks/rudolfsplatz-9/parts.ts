import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { leaf, palmette } from '../../heroes/ringOrnament';
import { spiral, strip } from '../../heroes/palaceKit';
import { archivolt } from '../arkaden/kit';
import { blocks, bracket, stamp, voussoirs } from '../palais-ephrussi/kit';

export const STONE = '#c6bca4';
export const PALE = '#cdc4ae';
export const DEEP = '#b0a68f';
export const RUST = '#bfb59d';
export const BRICK = '#cb9c7a';
export const JOINT = '#a98a70';
export const SASH = '#49372e';
export const SHOP = '#626a6e';
export const IRON = 'metal#26282a';
export const ZINC = 'metal#8d979b';
export const SLATE = 'scale#5d6267';

/** lowest edges of the stone bands in the brick of the upper floors */
const BANDS = [...Array.from({ length: 8 }, (_, i) => 11.95 + i * 1.06), 21.95, 22.98];
const LOW = [7.45, 8.56];

/** lines the reveal of an opening in the brick with stone */
function lined(q: Part, o: Win, depth = 0.3): void {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  q.box(STONE, l - 0.01, l + 0.035, o.lo, o.hi, -depth, 0.02); q.box(STONE, r - 0.035, r + 0.01, o.lo, o.hi, -depth, 0.02);
  q.box(STONE, l, r, o.hi - 0.035, o.hi + 0.01, -depth, 0.02); q.box(STONE, l, r, o.lo - 0.02, o.lo + 0.03, -depth, 0.02);
}

/** stone bands, left out where frames stand: `free` are the frames [x0, x1, y0, y1] */
export const ROWS = [...LOW, ...BANDS];
export function bands(q: Part, x0: number, x1: number, free: number[][], ys = ROWS): void {
  for (const y of ys) {
    let runs: Pt2[] = [[x0, x1]];
    for (const [a, b, c, d] of free) if (y + 0.32 > c && y < d) runs = runs.flatMap(([u, v]): Pt2[] => (b <= u || a >= v ? [[u, v]] : [[u, a], [b, v]])).filter(([u, v]) => v - u > 0.05);
    for (const [a, b] of runs) q.box(STONE, a, b, y, y + 0.32, 0, 0.05);
  }
}

const scroll = (q: Part, x: number, y: number, r: number, s: number, z: number, d = 0.08): void => { const o = spiral(x, y, r, s > 0 ? 0.5 : 0, s * 1.4); strip(q, STONE, o, o.map((_, i) => r * 0.5 * (1 - (0.45 * i) / o.length)), z, d); };

/** Ionic head of a flat pilaster */
function ionic(q: Part, x: number, y: number, w: number, z: number): void {
  q.box(STONE, x - w / 2 - 0.05, x + w / 2 + 0.05, y + 0.22, y + 0.29, 0, z + 0.1); q.box(STONE, x - w / 2, x + w / 2, y, y + 0.05, 0, z + 0.05);
  q.box(STONE, x - w / 2, x + w / 2, y + 0.05, y + 0.22, 0, z + 0.04);
  for (const s of [-1, 1]) { q.arc(STONE, x + s * (w / 2 + 0.01), y + 0.12, 0, 0.095, z, z + 0.09, 0, Math.PI * 2, 12); q.detail(0.03, () => q.arc(DEEP, x + s * (w / 2 + 0.01), y + 0.12, 0.045, 0.06, z + 0.09, z + 0.1, 0, Math.PI * 2, 10)); }
}

/** ledge of a window: moulding with small dentils, `half` wide on both sides */
function shelf(q: Part, y: number, half: number, d: number, z = 0): void {
  const h = half - d;
  q.run([[-h, -0.02], [-h, z], [h, z], [h, -0.02]], [[0, y], [0.05, y + 0.02], [0.07, y + 0.09], [d * 0.6, y + 0.12], [d * 0.9, y + 0.15], [d, y + 0.22], [d, y + 0.26], [0, y + 0.3]], PALE);
  q.box(PALE, -h, h, y + 0.02, y + 0.3, -0.02, z + 0.001, true);
  q.detail(0.05, () => { const n = Math.round((h * 2) / 0.13); for (let i = 0; i < n; i++) { const x = -h + ((i + 0.5) * h * 2) / n; q.box(STONE, x - 0.035, x + 0.035, y + 0.03, y + 0.11, z, z + 0.13); } });
}

/** leaf scrolls filling a frieze */
function foliage(q: Part, x0: number, x1: number, y: number, h: number, z: number): void {
  q.detail(0.05, () => {
    const m = (x0 + x1) / 2;
    palmette(q, STONE, m, y - h * 0.45, z, h * 0.8, h * 0.9, 0.06, 5);
    const n = Math.max(1, Math.round((x1 - x0) / 2 / (h * 1.1)));
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const c = m + (s * (i + 0.75) * (x1 - x0)) / 2 / (n + 0.3); scroll(q, c, y, h * 0.36, i % 2 ? s : -s, z, 0.05); leaf(q, STONE, [c - s * h * 0.3, y - h * 0.2], [c + s * h * 0.45, y + h * (i % 2 ? -0.25 : 0.3)], h * 0.3, z, 0.06, s * 0.03); }
  });
}

/** cartouche with egg, scrolls and leaves that breaks the gables */
function egg(q: Part, x: number, y: number, k: number, z: number): void {
  q.ball(PALE, [x, y, z + 0.08 * k], [0.17 * k, 0.25 * k, 0.14 * k], 10);
  q.detail(0.05, () => {
    for (const s of [-1, 1]) { const o: Pt2[] = [[0.1, 0.5], [0.27, 0.42], [0.33, 0.2], [0.27, -0.05], [0.33, -0.28], [0.48, -0.4]].map(([a, b]): Pt2 => [x + s * a * k, y + b * k]); strip(q, STONE, o, [0.1, 0.13, 0.13, 0.12, 0.13, 0.08].map((w) => w * k), z, 0.12 * k); scroll(q, x + s * 0.44 * k, y - 0.32 * k, 0.12 * k, s, z, 0.1 * k); leaf(q, STONE, [x + s * 0.1 * k, y - 0.25 * k], [x + s * 0.42 * k, y - 0.5 * k], 0.16 * k, z, 0.08, s * 0.05); }
    palmette(q, STONE, x, y + 0.3 * k, z, 0.4 * k, 0.32 * k, 0.12 * k, 5);
  });
}

/** window of the first floor between two pilasters crossed by the bands */
export function low(q: Part, x: number, w: number, sides: Array<-1 | 1>, crossed: boolean): void {
  const o: Win = { x, w, lo: 6.86, hi: 9.26 };
  q.pane(o, -0.24, SASH, 2, 0, 0.09); lined(q, o);
  q.box(STONE, x - w / 2 - 0.02, x + w / 2 + 0.02, 9.26, 9.5, 0, 0.07);
  for (const s of sides) lowPost(q, x + s * (w / 2 + 0.17), 0.32, crossed);
}

/** fluted pilaster of the first floor, `w` wide */
export function lowPost(q: Part, x: number, w: number, crossed: boolean): void {
  const h = w / 2;
  stamp(q, `low${crossed}${w}`, x, 0, 0, (c) => {
    c.box(STONE, -h, h, 6.78, 9.5, 0, 0.09); c.box(PALE, -h - 0.02, h + 0.02, 6.78, 7.38, 0, 0.13); c.box(PALE, -h - 0.03, h + 0.03, 9.3, 9.36, 0, 0.14); c.box(PALE, -h - 0.04, h + 0.04, 9.42, 9.5, 0, 0.16);
    c.detail(0.04, () => { for (const u of [-0.085, 0, 0.085]) c.box(DEEP, u - 0.02, u + 0.02, 7.45, 9.22, 0.088, 0.093); scroll(c, 0, 7.16, 0.075, 1, 0.13, 0.03); scroll(c, 0, 6.98, 0.06, -1, 0.13, 0.03); });
    if (crossed) for (const y of LOW) c.box(STONE, -h - 0.05, h + 0.05, y - 0.02, y + 0.34, 0, 0.17);
  });
}

/** window of the fourth floor: flat bow with shoulders, key up into the frieze, scrolls at the feet */
export function attop(q: Part, x: number): void {
  const o: Win = { x, w: 1.08, lo: 21.36, hi: 23.36 };
  q.pane(o, -0.24, SASH, 2, 0, 0.09); lined(q, o);
  stamp(q, 'attop', x, 0, 0, (p) => {
    const r = 1.35; const t = Math.asin(0.55 / r);
    p.prism(STONE, [[0.56, 23.38], ...Array.from({ length: 7 }, (_, i): Pt2 => { const g = t - (i * 2 * t) / 6; return [Math.sin(g) * r, 23.34 - r + Math.cos(g) * r - 0.1]; }), [-0.56, 23.38]].reverse() as Pt2[], -0.26, 0.05);
    const line: Pt2[] = [[-0.78, 21.36], [-0.78, 23.06], [-0.9, 23.2], [-0.9, 23.42], [-0.5, 23.62], [0, 23.68], [0.5, 23.62], [0.9, 23.42], [0.9, 23.2], [0.78, 23.06], [0.78, 21.36]];
    const rim: Pt2[] = [[-0.55, 21.36], [-0.55, 23.1], [-0.55, 23.2], [-0.55, 23.26], [-0.34, 23.36], [0, 23.4], [0.34, 23.36], [0.55, 23.26], [0.55, 23.2], [0.55, 23.1], [0.55, 21.36]];
    for (let i = 0; i + 1 < line.length; i++) p.prism(PALE, [line[i], rim[i], rim[i + 1], line[i + 1]], 0, 0.1);
    p.prism(PALE, [[-0.13, 23.3], [0.13, 23.3], [0.24, 24.0], [-0.24, 24.0]], 0, 0.2);
    for (const s of [-1, 1]) { scroll(p, s * 0.95, 21.46, 0.13, s, 0.01, 0.1); scroll(p, s * 0.89, 21.74, 0.08, -s, 0.01, 0.09); p.box(STONE, s * 0.84 - 0.05, s * 0.84 + 0.05, 21.4, 21.9, 0, 0.06); }
    p.box(PALE, -0.6, 0.6, 21.26, 21.36, -0.28, 0.12);
  });
}

/** one axis of the brick front from the second floor to the cornice */
export function axis(q: Part, x: number, balcony: boolean): void {
  const wins: Win[] = [{ x, w: 1.12, lo: balcony ? 10.98 : 11.82, hi: 14.06 }, { x, w: 1.1, lo: 16.5, hi: 18.92 }];
  attop(q, x);
  for (const o of wins) { q.pane(o, -0.24, SASH, 2, 0, 0.09); lined(q, o); }
  stamp(q, `axis${balcony}`, x, 0, 0, (p) => {
    // second floor: fluted pilasters with diamonds, Ionic heads, leaf frieze, broken gable
    for (const s of [-1, 1]) {
      const u = s * 0.76;
      p.box(STONE, u - 0.16, u + 0.16, 10.9, 13.86, 0, 0.1); p.box(PALE, u - 0.19, u + 0.19, 10.9, 11.72, 0, 0.15); p.box(PALE, u - 0.2, u + 0.2, 11.72, 11.8, 0, 0.18);
      ionic(p, u, 13.84, 0.32, 0.1);
      p.detail(0.04, () => { for (const v of [-0.085, 0, 0.085]) p.box(DEEP, u + v - 0.018, u + v + 0.018, 11.86, 13.78, 0.098, 0.103); });
      for (const y of [11.95, 13.01]) { p.box(STONE, u - 0.19, u + 0.19, y, y + 0.32, 0, 0.13); const m: V3 = [u, y + 0.16, 0.21]; const e: V3[] = [[u - 0.13, y + 0.03, 0.13], [u + 0.13, y + 0.03, 0.13], [u + 0.13, y + 0.29, 0.13], [u - 0.13, y + 0.29, 0.13]]; e.forEach((v, i) => p.tri(PALE, v, e[(i + 1) % 4], m)); }
      p.box(STONE, u - 0.15, u + 0.15, 14.13, 14.98, 0, 0.13); p.detail(0.04, () => { for (const v of [-0.07, 0, 0.07]) p.box(PALE, u + v - 0.022, u + v + 0.022, 14.5, 14.92, 0.13, 0.165); });
      // arms of the gable
      const arm: Pt2[] = [[s * 1.18, 15.26], [s * 0.27, 15.62], [s * 0.27, 15.78], [s * 1.18, 15.4]]; const o = s > 0 ? [...arm].reverse() : arm;
      p.prism(PALE, o, 0, 0.32); p.prism(STONE, (s > 0 ? [[0.3, 15.26], [1.02, 15.26], [0.3, 15.58]] : [[-1.02, 15.26], [-0.3, 15.26], [-0.3, 15.58]]) as Pt2[], 0, 0.06);
      // scrolls beside the sill of the next window
      scroll(p, s * 0.86, 16.0, 0.13, s, 0.02, 0.12); p.detail(0.05, () => leaf(p, STONE, [s * 0.86, 16.08], [s * 0.78, 16.38], 0.14, 0.02, 0.08));
    }
    p.box(STONE, -0.62, 0.62, 14.1, 15.0, 0, 0.08); foliage(p, -0.56, 0.56, 14.34, 0.34, 0.08); p.box(PALE, -0.44, 0.44, 14.68, 14.92, 0.08, 0.11);
    p.box(PALE, -0.2, 0.2, 14.62, 14.72, 0.08, 0.115);
    if (!balcony) { p.box(STONE, -0.6, 0.6, 10.9, 11.74, 0, 0.06); p.box(PALE, -0.46, 0.46, 11.1, 11.56, 0.06, 0.09); p.box(PALE, -0.62, 0.62, 11.72, 11.82, -0.28, 0.15); }
    shelf(p, 14.98, 1.16, 0.32);
    // pine cone between scrolls on its foot
    p.box(PALE, -0.16, 0.16, 15.26, 15.44, 0, 0.26); p.lathe(PALE, [[0.09, 15.44], [0.06, 15.54], [0.12, 15.62], [0.14, 15.74], [0.1, 15.92], [0, 16.02]], 0, 0.14, 10);
    p.detail(0.05, () => { for (const s of [-1, 1]) leaf(p, STONE, [s * 0.1, 15.46], [s * 0.26, 15.72], 0.12, 0.12, 0.08, s * 0.04); });
    // third floor: panel, sill, eared frame, tall key, broken round gable
    p.box(STONE, -0.76, 0.76, 15.72, 16.36, 0, 0.09); p.box(PALE, -0.56, 0.56, 15.98, 16.26, 0.09, 0.12); p.box(PALE, -0.82, 0.82, 16.36, 16.5, -0.28, 0.17);
    for (const s of [-1, 1]) {
      p.box(STONE, s * 0.66 - 0.11, s * 0.66 + 0.11, 16.5, 19.2, 0, 0.08); p.box(PALE, s * 0.63 - 0.06, s * 0.63 + 0.06, 16.5, 18.96, 0.08, 0.11);
      for (const y of BANDS.filter((v) => v > 16.9 && v < 18.6)) p.box(STONE, s * 0.7 - 0.17, s * 0.7 + 0.17, y, y + 0.32, 0, 0.13);
      bracket(p, STONE, s * 0.94, 19.2, 19.74, 0, 0.26, 0.19); p.detail(0.05, () => leaf(p, STONE, [s * 0.94, 19.24], [s * 0.94, 18.92], 0.16, 0.02, 0.08));
      const [t0, t1] = [0.62, 1.36];
      p.arc(PALE, 0, 18.99, 1.32, 1.46, 0, 0.34, s > 0 ? t0 : Math.PI - t1, s > 0 ? t1 : Math.PI - t0, 8); p.arc(STONE, 0, 18.99, 1.22, 1.32, 0, 0.26, s > 0 ? t0 : Math.PI - t1, s > 0 ? t1 : Math.PI - t0, 8);
      p.box(PALE, s * 0.88 - 0.34, s * 0.88 + 0.34, 19.72, 19.84, 0, 0.36);
    }
    p.box(STONE, -0.84, 0.84, 18.95, 19.74, 0, 0.07);
    p.prism(PALE, [[-0.15, 18.8], [0.15, 18.8], [0.27, 20.1], [-0.27, 20.1]], 0, 0.24); p.prism(STONE, [[-0.09, 18.86], [0.09, 18.86], [0.17, 20.04], [-0.17, 20.04]], 0.24, 0.29);
    p.box(PALE, -0.3, 0.3, 20.1, 20.18, 0, 0.36); for (const s of [-1, 1]) scroll(p, s * 0.15, 20.34, 0.15, s, 0.02, 0.26); p.ball(PALE, [0, 20.56, 0.16], [0.17, 0.14, 0.14], 9);
  });
}

/** frames of an ordinary axis that the stone bands run up to */
export const frames = (x: number): number[][] => [[x - 0.92, x + 0.92, 7.2, 9.6], [x - 0.95, x + 0.95, 11.9, 14.4], [x - 1.16, x + 1.16, 14.6, 15.6], [x - 0.8, x + 0.8, 15.7, 18.9], [x - 1.12, x + 1.12, 18.95, 20.6], [x - 0.78, x + 0.78, 21, 23.6]];

/** two arched windows one above the other in a stone field with pilasters, balustrade and broken gable; the figures that carry the upper gable are left to the sculptures */
export function aedicule(q: Part, x: number, balcony: boolean): void {
  const [a, b]: Win[] = [{ x, w: 1.4, lo: balcony ? 10.98 : 11.84, hi: 14.24, arch: true }, { x, w: 1.4, lo: 16.44, hi: 19.16, arch: true }];
  q.wall(STONE, x - 1.32, x + 1.32, 10.9, 15.2, [a], 0.07, 0.36); q.wall(STONE, x - 1.32, x + 1.32, 15.2, 20.4, [b], 0.07, 0.36);
  for (const s of [-1, 1]) q.quad(STONE, ...((s < 0 ? [[x - 1.32, 10.9, 0], [x - 1.32, 10.9, 0.07], [x - 1.32, 20.4, 0.07], [x - 1.32, 20.4, 0]] : [[x + 1.32, 10.9, 0.07], [x + 1.32, 10.9, 0], [x + 1.32, 20.4, 0], [x + 1.32, 20.4, 0.07]]) as [V3, V3, V3, V3]));
  for (const o of [a, b]) { const y = o.hi - 0.7; q.pane({ x, w: 1.4, lo: o.lo, hi: y - 0.05 }, -0.24, SASH, 2, 1, 0.09); q.pane({ ...o, lo: y - 0.05 }, -0.24, SASH, 2, 1, 0.09); q.box(SASH, x - 0.7, x + 0.7, y - 0.1, y + 0.04, -0.26, -0.15); }
  stamp(q, `aedicule${balcony}`, x, 0, 0.07, (p) => {
    for (const [y, top, foot, head] of [[13.54, 15.0, 10.9, 0.42], [18.46, 20.12, 15.5, 0.75]]) {
      archivolt(p, STONE, 0, y, [[0.7, 0.86, 0.05], [0.86, 0.94, 0.09]]);
      for (const s of [-1, 1]) {
        p.box(STONE, s * 0.79 - 0.09, s * 0.79 + 0.09, foot, y - 0.12, 0, 0.05); p.box(PALE, s * 0.8 - 0.12, s * 0.8 + 0.12, y - 0.12, y, 0, 0.09);
        p.detail(0.04, () => { p.arc(PALE, s * 0.76, y + 0.76, 0.05, 0.13, 0, 0.05, 0, Math.PI * 2, 14); p.ball(PALE, [s * 0.76, y + 0.76, 0.03], 0.045, 7); leaf(p, STONE, [s * 0.6, y + 0.82], [s * 0.22, y + 0.92], 0.12, 0, 0.06, s * 0.02); });
        const u = s * 1.1;
        p.box(STONE, u - 0.19, u + 0.19, foot, y + head, 0, 0.12); p.box(PALE, u - 0.13, u + 0.13, y - 1.2, y + head - 0.08, 0.12, 0.14); p.box(PALE, u - 0.22, u + 0.22, foot, foot + 0.85, 0, 0.17); p.box(PALE, u - 0.23, u + 0.23, foot + 0.85, foot + 0.93, 0, 0.2);
        ionic(p, u, y + head, 0.38, 0.12);
        p.box(STONE, u - 0.2, u + 0.2, y + head + 0.29, top + 0.02, 0, 0.18);
        p.detail(0.04, () => { for (const v of [-0.09, 0, 0.09]) p.box(PALE, u + v - 0.03, u + v + 0.03, y + head + 0.42, top - 0.06, 0.18, 0.22); for (const v of [-0.12, -0.06, 0, 0.06, 0.12]) p.box(PALE, u + v - 0.018, u + v + 0.018, y + head + 0.34, y + head + 0.38, 0.18, 0.21); });
      }
      p.box(PALE, -0.08, 0.08, y + 0.72, y + 1.0, 0, 0.16); p.detail(0.05, () => p.ball(PALE, [0, y + 0.86, 0.17], [0.07, 0.08, 0.05], 8));
      p.box(STONE, -0.88, 0.88, y + 1.02, top + 0.02, 0, 0.04); p.box(PALE, -0.66, 0.66, y + 1.14, top - 0.1, 0.04, 0.08); p.box(PALE, -0.34, 0.34, y + 1.08, y + 1.16, 0.04, 0.09); p.box(PALE, -0.34, 0.34, top - 0.12, top - 0.04, 0.04, 0.09);
    }
    // between the floors: ledge, pedestals, balusters
    shelf(p, 15.02, 1.46, 0.42);
    p.box(PALE, -1.4, 1.4, 15.3, 15.42, 0, 0.36);
    for (const s of [-1, 1]) { p.box(STONE, s * 1.12 - 0.25, s * 1.12 + 0.25, 15.42, 16.26, 0, 0.36); p.box(PALE, s * 1.12 - 0.29, s * 1.12 + 0.29, 16.26, 16.4, 0, 0.4); p.box(PALE, s * 1.12 - 0.15, s * 1.12 + 0.15, 15.56, 16.12, 0.36, 0.38); }
    p.box(PALE, -0.87, 0.87, 16.24, 16.4, 0.1, 0.38); for (let i = 0; i < 6; i++) p.baluster(PALE, -0.7 + i * 0.28, 0.24, 15.42, 16.24, 0.1);
    // upper ledge, set forward over the figures, with arms of the round gable and the egg between
    shelf(p, 20.12, 1.46, 0.3);
    for (const s of [-1, 1]) {
      p.box(PALE, s * 1.12 - 0.3, s * 1.12 + 0.3, 20.12, 20.2, 0, 0.4); p.box(PALE, s * 1.12 - 0.36, s * 1.12 + 0.36, 20.2, 20.44, 0, 0.5);
      const [t0, t1] = s > 0 ? [0.5, 1.12] : [Math.PI - 1.12, Math.PI - 0.5];
      p.arc(PALE, 0, 19.55, 1.6, 1.78, 0, 0.5, t0, t1, 9); p.arc(STONE, 0, 19.55, 1.48, 1.6, 0, 0.38, t0, t1, 9); p.detail(0.05, () => p.arc(STONE, 0, 19.55, 1.42, 1.48, 0, 0.3, t0, t1, 9));
    }
    p.prism(STONE, [[-1.2, 20.42], [1.2, 20.42], [0.8, 20.95], [-0.8, 20.95]], 0, 0.05);
    egg(p, 0, 21.0, 1.05, 0.3);
    p.detail(0.05, () => { for (const s of [-1, 1]) leaf(p, STONE, [s * 0.3, 20.5], [s * 0.86, 20.62], 0.2, 0.05, 0.1, s * 0.04); });
    if (!balcony) { p.box(PALE, -0.87, 0.87, 11.68, 11.84, 0.02, 0.32); for (let i = 0; i < 6; i++) p.baluster(PALE, -0.7 + i * 0.28, 0.17, 10.9, 11.68, 0.1); for (const s of [-1, 1]) { p.box(PALE, s * 1.12 - 0.25, s * 1.12 + 0.25, 10.9, 11.7, 0, 0.3); p.box(PALE, s * 1.12 - 0.28, s * 1.12 + 0.28, 11.7, 11.84, 0, 0.34); } }
  });
}

/** stone attic over the corner parts: two windows between panels with trophies */
export function attic(q: Part, x: number, x0: number, x1: number): void {
  const wins = [-1, 1].map((s): Win => ({ x: x + s * 0.62, w: 0.76, lo: 21.4, hi: 23.2 }));
  q.wall(STONE, x0, x1, 20.95, 24.1, wins, 0, 0.3);
  for (const o of wins) q.pane(o, -0.24, SASH, 1, 0, 0.085);
  const p2 = (c: number, w: number): void => { q.box(STONE, c - w / 2, c + w / 2, 21.24, 23.66, 0, 0.15); q.box(PALE, c - w / 2 - 0.03, c + w / 2 + 0.03, 23.5, 23.56, 0, 0.19); q.box(PALE, c - w / 2 - 0.05, c + w / 2 + 0.05, 23.6, 23.68, 0, 0.22); q.box(PALE, c - w / 2 - 0.03, c + w / 2 + 0.03, 21.24, 21.4, 0, 0.19); };
  for (const u of [-1.2, 0, 1.2]) p2(x + u, 0.34);
  for (const u of [-2.18, 2.18]) p2(x + u, 0.24);
  for (const c of [x0 + 0.2, x1 - 0.2]) p2(c, 0.36);
  for (const s of [-1, 1]) {
    foliage(q, x + s * 0.62 - 0.34, x + s * 0.62 + 0.34, 23.4, 0.28, 0.01); foliage(q, x + s * 1.7 - 0.3, x + s * 1.7 + 0.3, 23.4, 0.28, 0.01);
    stamp(q, 'trophy', x + s * 1.7, 22.28, 0, (c) => {
      for (const [a, b, d, e] of [[-0.36, 0.36, -0.94, -0.9], [-0.36, 0.36, 0.9, 0.94], [-0.36, -0.32, -0.9, 0.9], [0.32, 0.36, -0.9, 0.9]]) c.box(PALE, a, b, d, e, 0, 0.05);
      c.box(DEEP, -0.32, 0.32, -0.9, 0.9, 0, 0.012);
      c.prism(STONE, [[-0.18, -0.2], [0.18, -0.2], [0, 0.34]], 0.03, 0.1); c.box(STONE, -0.22, 0.22, -0.5, -0.24, 0.03, 0.09); c.ball(STONE, [0, -0.02, 0.1], [0.05, 0.08, 0.04], 7);
      c.detail(0.04, () => { for (const v of [-1, 1]) { scroll(c, v * 0.2, 0.42, 0.09, v, 0.03, 0.06); scroll(c, v * 0.22, -0.62, 0.09, -v, 0.03, 0.06); scroll(c, v * 0.25, 0.02, 0.07, v, 0.03, 0.05); leaf(c, STONE, [v * 0.1, 0.42], [v * 0.24, 0.66], 0.12, 0.03, 0.06); leaf(c, STONE, [v * 0.06, -0.6], [v * 0.16, -0.8], 0.1, 0.03, 0.05); } palmette(c, STONE, 0, 0.42, 0.03, 0.22, 0.24, 0.07, 5); });
    });
  }
}

const slot = (o: Win): { x: number; y: number; r: number } => ({ x: o.x, y: o.hi - o.w / 2, r: o.w / 2 + 0.44 });
/** ground floor of heavy blocks with round arches, each with wedge stones and a long key */
export function arches(q: Part, x0: number, x1: number, wins: Win[], depth: number[] = []): void {
  const edges = [x0, ...wins.slice(1).map((o, i) => (o.x - o.w / 2 + wins[i].x + wins[i].w / 2) / 2), x1];
  wins.forEach((o, i) => q.wall(RUST, edges[i], edges[i + 1], -0.3, 6.24, [o], 0, depth[i] ?? 0.42));
  blocks(q, RUST, x0, x1, 0.98, 6.2, 0.435, 0, 0.1, { arches: wins.map(slot), wins: wins.map((o) => ({ x: o.x, w: o.w + 0.08, lo: 0, hi: o.hi - o.w / 2 })), len: 1.25 });
  for (const o of wins) {
    const [r, y] = [o.w / 2, o.hi - o.w / 2];
    voussoirs(q, RUST, o.x, y, r, r + 0.42, 9, 0, 0.12);
    q.prism(PALE, [[o.x - 0.17, o.hi - 0.06], [o.x + 0.17, o.hi - 0.06], [o.x + 0.29, o.hi + 1.06], [o.x - 0.29, o.hi + 1.06]], 0, 0.27); q.box(PALE, o.x - 0.33, o.x + 0.33, o.hi + 1.06, o.hi + 1.14, 0, 0.31);
    // jamb stones, long and short in turn
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const w = k % 2 ? 0.2 : 0.34; const c = o.x + s * (r + w / 2 + 0.005); q.box(RUST, c - w / 2, c + w / 2, 1.01 + k * 0.435, 1.39 + k * 0.435, 0, 0.14); }
  }
  const lo = [x0, ...wins.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2]), x1];
  for (let i = 0; i < lo.length; i += 2) if (lo[i + 1] - lo[i] > 0.05) { q.box(RUST, lo[i], lo[i + 1], -0.3, 0.86, 0, 0.18); q.box(PALE, lo[i], lo[i + 1], 0.86, 0.96, 0, 0.15); }
  // faceted studs in the course over the piers
  for (let i = 0; i + 1 < wins.length; i++) { const x = edges[i + 1]; for (const y of [5.12, 5.56, 5.99]) { const e: V3[] = [[x - 0.17, y - 0.13, 0.1], [x + 0.17, y - 0.13, 0.1], [x + 0.17, y + 0.13, 0.1], [x - 0.17, y + 0.13, 0.1]]; e.forEach((v, k) => q.tri(PALE, v, e[(k + 1) % 4], [x, y, 0.21])); } }
}

/** shop glass in grey metal under a round arch, with a vent strip at half height; `door` with a leaf in the middle */
export function shop(q: Part, o: Win, door = false): void {
  const [l, r, y] = [o.x - o.w / 2, o.x + o.w / 2, o.hi - o.w / 2];
  q.pane({ x: o.x, w: o.w, lo: 0.3, hi: 2.92 }, -0.34, SHOP, door ? 3 : 1, 1, 0.08, '#4a5d60'); q.box(SHOP, l, r, 2.92, 3.16, -0.38, -0.24); q.box(SHOP, l, r, 0.2, 0.34, -0.4, -0.2);
  q.pane({ x: o.x, w: o.w, lo: 3.16, hi: y }, -0.34, SHOP, 1, 1, 0.08, '#4a5d60'); q.pane({ ...o, lo: y }, -0.34, SHOP, 1, 1, 0.08, '#4a5d60');
  q.detail(0.03, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) q.box('#484f53', o.x + s * (o.w / 2 - 0.36) - 0.2, o.x + s * (o.w / 2 - 0.36) + 0.2, 2.96 + i * 0.045, 2.98 + i * 0.045, -0.24, -0.23); });
  if (door) { q.box(SHOP, o.x - 0.5, o.x + 0.5, 2.28, 2.36, -0.36, -0.27); q.limb('metal#c4c8c9', [o.x + 0.3, 1.0, -0.22], [o.x + 0.3, 1.6, -0.22], 0.016, 0.016, 6); }
}

/** fluted console of the main cornice, and the plain block between two */
export function crown(q: Part, x0: number, x1: number): void {
  const n = Math.max(2, Math.round((x1 - x0) / 0.98));
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * step;
    stamp(q, 'console', x, 0, 0, (c) => { bracket(c, STONE, 0, 23.98, 24.62, 0, 0.62, 0.24); c.box(PALE, -0.15, 0.15, 24.6, 24.7, 0, 0.7); c.detail(0.04, () => { for (const u of [-0.06, 0, 0.06]) c.box(DEEP, u - 0.014, u + 0.014, 24.02, 24.4, 0.05, 0.2); }); });
    if (i + 1 < n) stamp(q, 'block', x + step / 2, 0, 0, (c) => { c.box(STONE, -0.13, 0.13, 24.52, 24.68, 0.1, 0.62); c.box(PALE, -0.15, 0.15, 24.66, 24.71, 0.1, 0.65); });
    q.detail(0.05, () => { if (i + 1 < n) foliage(q, x + 0.2, x + step - 0.2, 24.22, 0.24, 0.02); });
  }
  q.detail(0.05, () => { const k = Math.round((x1 - x0) / 0.14); for (let i = 0; i < k; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / k; q.box(PALE, x - 0.04, x + 0.04, 24.4, 24.5, 0, 0.17); } });
}

/** small zinc dormer with side columns and broken gable, standing `z` behind the eaves */
export function dormer(q: Part, x: number, z: number): void {
  stamp(q, 'dormer', x, 0, z, (c) => {
    c.box(ZINC, -0.62, 0.62, 25.1, 25.62, -2.2, 0); c.box(ZINC, -0.68, 0.68, 25.62, 25.7, -0.3, 0.07);
    const o: Win = { x: 0, w: 0.62, lo: 25.72, hi: 26.66 };
    c.wall(ZINC, -0.5, 0.5, 25.62, 26.9, [o], 0, 0.14); c.pane(o, -0.1, '#7d868a', 1, 1, 0.06);
    c.quad(ZINC, [-0.5, 25.6, -2.4], [-0.5, 25.6, 0], [-0.5, 26.9, 0], [-0.5, 26.9, -2.4]); c.quad(ZINC, [0.5, 25.6, 0], [0.5, 25.6, -2.4], [0.5, 26.9, -2.4], [0.5, 26.9, 0]);
    for (const s of [-1, 1]) { c.lathe(ZINC, [[0.09, 25.7], [0.09, 25.78], [0.065, 25.82], [0.06, 26.5], [0.09, 26.56], [0.1, 26.64]], s * 0.52, 0.06, 9); c.box(ZINC, s * 0.52 - 0.11, s * 0.52 + 0.11, 26.64, 26.9, -0.1, 0.18); const a: Pt2[] = [[0.7, 27.02], [0.2, 27.28], [0.2, 27.38], [0.7, 27.12]].map(([u, v]): Pt2 => [s * u, v]); c.prism(ZINC, s > 0 ? a.reverse() : a, -2.6, 0.24); }
    c.box(ZINC, -0.68, 0.68, 26.88, 27.04, -2.6, 0.24); c.prism(ZINC, [[-0.6, 27.04], [0.6, 27.04], [0, 27.34]], -2.6, 0.1);
    c.box(ZINC, -0.17, 0.17, 27.04, 27.5, -0.4, 0.16); c.box(ZINC, -0.22, 0.22, 27.5, 27.56, -0.44, 0.2); c.ball(ZINC, [0, 27.62, -0.1], [0.12, 0.09, 0.12], 8);
    c.box(ZINC, -0.36, 0.36, 26.72, 26.82, 0, 0.05);
  });
}

/** stone dormer of the corner parts: twin round-headed windows, side scrolls, broken gable with a round eye and shell */
export function gable(q: Part, x: number, z: number, back = -1.7): void {
  const wins = [-1, 1].map((s): Win => ({ x: x + s * 0.64, w: 0.68, lo: 25.98, hi: 27.62, arch: true }));
  q.wall(STONE, x - 1.42, x + 1.42, 25.0, 28.4, wins, z, 0.26);
  for (const o of wins) { q.pane({ ...o, hi: 27.28 }, z - 0.2, '#e6e4dc', 2, 1, 0.06); q.pane({ ...o, lo: 27.28 }, z - 0.2, '#e6e4dc', 1, 1, 0.06); }
  stamp(q, `gable${back}`, x, 0, z, (c) => {
    for (const s of [-1, 1]) {
      c.quad(STONE, ...((s < 0 ? [[-1.42, 25, back], [-1.42, 25, 0], [-1.42, 28.4, 0], [-1.42, 28.4, back]] : [[1.42, 25, 0], [1.42, 25, back], [1.42, 28.4, back], [1.42, 28.4, 0]]) as [V3, V3, V3, V3]));
      archivolt(c, PALE, s * 0.64, 27.28, [[0.34, 0.46, 0.06], [0.46, 0.51, 0.09]]); c.prism(PALE, [[s * 0.64 - 0.07, 27.58], [s * 0.64 + 0.07, 27.58], [s * 0.64 + 0.11, 27.9], [s * 0.64 - 0.11, 27.9]], 0, 0.14);
      c.box(PALE, s * 0.64 - 0.44, s * 0.64 + 0.44, 25.86, 25.98, -0.2, 0.1);
      // scroll that props the side
      const o: Pt2[] = [[1.5, 27.1], [1.56, 26.75], [1.72, 26.4], [2.0, 26.15], [2.32, 26.0], [2.45, 25.76]].map(([u, v]): Pt2 => [s * u, v]);
      c.prism(STONE, (s > 0 ? [[1.42, 25.2], [2.5, 25.2], ...[...o].reverse(), [1.42, 27.15]] : [[-1.42, 25.2], [-1.42, 27.15], ...o, [-2.5, 25.2]]) as Pt2[], -0.32, 0.02);
      strip(c, PALE, o, [0.1, 0.11, 0.12, 0.12, 0.11, 0.08], 0.02, 0.07); scroll(c, s * 2.3, 25.66, 0.16, s, 0.02, 0.09); scroll(c, s * 1.6, 27.0, 0.1, -s, 0.02, 0.08);
      const [t0, t1] = s > 0 ? [0.36, 1.12] : [Math.PI - 1.12, Math.PI - 0.36];
      c.arc(PALE, 0, 28.05, 1.52, 1.68, -0.35, 0.4, t0, t1, 9); c.arc(STONE, 0, 28.05, 1.4, 1.52, -0.3, 0.28, t0, t1, 9);
    }
    for (const u of [-1.24, 0, 1.24]) { c.box(STONE, u - 0.15, u + 0.15, 25.55, 28.02, 0, 0.09); c.box(PALE, u - 0.18, u + 0.18, 25.55, 25.7, 0, 0.13); c.box(PALE, u - 0.19, u + 0.19, 27.96, 28.06, 0, 0.14); c.detail(0.05, () => { leaf(c, STONE, [u, 27.72], [u, 27.98], 0.22, 0.09, 0.07); for (const s of [-1, 1]) scroll(c, u + s * 0.09, 27.88, 0.06, s, 0.09, 0.05); }); }
    c.box(PALE, -1.36, 1.36, 28.06, 28.16, 0, 0.09); c.box(PALE, -1.5, 1.5, 28.4, 28.62, back, 0.36); c.box(PALE, -1.44, 1.44, 28.28, 28.4, back, 0.18);
    c.detail(0.05, () => { for (let i = 0; i < 20; i++) c.box(PALE, -1.36 + i * 0.143 - 0.035, -1.36 + i * 0.143 + 0.035, 28.3, 28.39, 0.18, 0.28); });
    c.prism(STONE, [[-1.3, 28.6], [1.3, 28.6], [0.75, 29.2], [-0.75, 29.2]], -0.3, 0.05);
    // middle piece with the eye, small gable, shell
    c.box(STONE, -0.44, 0.44, 28.62, 29.36, -0.35, 0.16); c.arc(PALE, 0, 29.0, 0.2, 0.3, 0.16, 0.24, 0, Math.PI * 2, 18); c.arc('#3f4446', 0, 29.0, 0, 0.2, 0.16, 0.165, 0, Math.PI * 2, 18);
    for (const s of [-1, 1]) { scroll(c, s * 0.5, 28.8, 0.13, s, 0.05, 0.12); c.detail(0.05, () => leaf(c, STONE, [s * 0.46, 28.95], [s * 0.42, 29.3], 0.14, 0.06, 0.1)); }
    c.box(PALE, -0.62, 0.62, 29.36, 29.46, -0.4, 0.34); c.prism(PALE, [[-0.62, 29.46], [0.62, 29.46], [0, 29.76]], -0.4, 0.32);
    c.arc(PALE, 0, 29.62, 0, 0.3, -0.3, 0.2, 0.1, Math.PI - 0.1, 14); c.detail(0.05, () => { for (let i = 1; i < 8; i++) { const t = (i * Math.PI) / 8; c.limb(STONE, [0, 29.64, 0.2], [Math.cos(t) * 0.28, 29.62 + Math.sin(t) * 0.28, 0.21], 0.012, 0.03, 4); } });
  });
}


