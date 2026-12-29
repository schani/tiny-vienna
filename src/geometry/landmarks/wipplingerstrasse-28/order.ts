import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { shell, smooth, spiral, strip } from '../../heroes/palaceKit';
import { festoon, leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { archivolt, frame } from '../arkaden/kit';
import { bricks, escutcheon, headed } from '../einzelhaus/kit';
import { bevel, blocks, bracket, hash, stamp, voussoirs } from '../palais-ephrussi/kit';

/** Colours, levels and members of the red and white house; heights and axes were measured in the photograph of 2019 through a camera fitted to the surveyed plan. */
export const WHITE: Mat = '#ebe7dd';
export const TRIM: Mat = '#e6e2d7';
export const BRICK: Mat = '#9f5e4b';
export const JOINT: Mat = '#754a3f';
export const STONE: Mat = '#b5a488';
export const DARK: Mat = '#a39278';
export const SASH: Mat = '#efece4';
export const GLASS = '#3a4a54';
export const ZINC: Mat = 'metal#7d8a86';
export const SLATE: Mat = 'tile#59595e';
/** half breadth of the windows */
export const HW = 0.54;
export const LEVELS = { cellar: [0.75, 2.95], ground: [3.8, 7.1], mezzanine: [9.35, 11.9], main: [14.45, 17.15], upper: [19.5, 21.95], top: [24.3, 25.9] } as const;
export const win = (x: number, r: readonly [number, number] | readonly number[], w = HW * 2, arch = false): Win => ({ x, w, lo: r[0], hi: r[1], arch });

export const glazing = (p: Part, w: Win, z = -0.3): void => {
  p.pane(w, z, SASH, 2, 0, 0.07, GLASS);
  if (hash(w.x * 1.3, w.lo) < 0.5) for (const s of [-1, 1]) p.flat('#e6e4dc', Math.min(w.x + s * w.w * 0.45, w.x + s * w.w * 0.24), Math.max(w.x + s * w.w * 0.45, w.x + s * w.w * 0.24), w.lo + 0.08, (w.arch ? w.hi - w.w / 2 : w.hi) - 0.08, z + 0.012, 0.88);
};

/** white plaster in the depth of an opening cut in brick */
export const lining = (p: Part, w: Win, depth = 0.28): void => {
  const [l, r, y, t] = [w.x - w.w / 2, w.x + w.w / 2, w.arch ? w.hi - w.w / 2 : w.hi, 0.014];
  p.box(TRIM, l, l + t, w.lo, y, -depth, 0.01); p.box(TRIM, r - t, r, w.lo, y, -depth, 0.01); p.box(TRIM, l, r, w.lo - 0.24, w.lo + 0.03, -depth, 0.03);
  if (w.arch) p.curve(() => p.arc(TRIM, w.x, y, w.w / 2 - t, w.w / 2, -depth, 0.01, 0, Math.PI, 16)); else p.box(TRIM, l, r, w.hi - t, w.hi, -depth, 0.01, true);
};
/** wedge of three stones that steps up over a window: guttae below the outer ones */
export const fan = (p: Part, x: number, y: number, w = HW): void => stamp(p, `fan28${w}`, x, y, 0, (q) => {
  bevel(q, TRIM, [[-0.14, -0.1], [0.14, -0.1], [0.23, 0.62], [-0.23, 0.62]], 0, 0.2, 0.025);
  q.box(TRIM, -0.26, 0.26, 0.6, 0.68, 0, 0.24);
  for (const s of [-1, 1]) for (const [a, b, c, d, t] of w > 0.8 ? [[0.16, 0.42, 0.26, 0.62, 0.5], [0.44, 0.7, 0.65, 1.0, 0.44], [0.72, 0.98, 1.03, 1.36, 0.38]] : [[0.16, 0.36, 0.26, 0.52, 0.52], [0.38, 0.6, 0.55, 0.82, 0.42]]) {
    const o: Pt2[] = [[s * a, 0], [s * b, 0], [s * d, t], [s * c, t]];
    bevel(q, WHITE, s > 0 ? o : o.reverse(), 0, 0.13, 0.025);
  }
});

/** string of little drops beside a window */
export const drops = (p: Part, x: number, y0: number, y1: number, z: number): void => p.detail(0.04, () => { const n = Math.round((y1 - y0) / 0.075); for (let i = 0; i < n; i++) p.box(TRIM, x - 0.05, x + 0.05, y1 - (i + 1) * 0.075 + 0.02, y1 - i * 0.075, z, z + 0.035); });

/** arched window of the ground floor: ring of bossed stones, carved head on the keystone */
export const lowArch = (p: Part, x: number): void => stamp(p, 'low', x, 0, 0, (q) => {
  const y = 7.1 - HW;
  voussoirs(q, WHITE, 0, y, HW + 0.015, HW + 0.44, 4, 0, 0.1, 99, 0.2);
  bevel(q, TRIM, [[-0.11, 7.06], [0.11, 7.06], [0.18, 7.52], [-0.18, 7.52]], 0, 0.2, 0.02);
  mask(q, TRIM, 0, 7.36, 0.17, 0.42);
  for (const s of [-1, 1]) { strip(q, TRIM, spiral(s * 0.19, 7.56, 0.09, s > 0 ? 0.5 : 0, -s * 1.2, 11), Array(12).fill(0.045), 0.1, 0.09); }
  q.box(TRIM, -0.24, 0.24, 7.6, 7.68, 0, 0.2);
});

/** arched window of the main floor: pilasters with drops, scroll brackets, wedge under a segment hood; balusters under the sill */
export const main = (p: Part, x: number): void => stamp(p, 'main', x, 0, 0, (q) => {
  const w: Win = win(0, LEVELS.main, HW * 2, true);
  const y = w.hi - HW;
  archivolt(q, TRIM, 0, y, [[HW, HW + 0.07, 0.05], [HW + 0.07, HW + 0.16, 0.09]], 0, 0, Math.PI, 16);
  // plain face behind arch and hood
  q.wall(TRIM, -0.66, 0.66, 16.3, 17.7, [{ ...w, lo: 16.3 }], 0.03, 0.03);
  for (const s of [-1, 1]) {
    const c = s * 0.8;
    q.box(TRIM, Math.min(s * HW, s * 0.99), Math.max(s * HW, s * 0.99), 14.3, y - 0.12, 0, 0.045);
    q.box(TRIM, c - 0.15, c + 0.15, 14.3, 16.35, 0, 0.1);
    q.run([[c - 0.15, 0], [c + 0.15, 0]], [[0.16, 14.3], [0.16, 14.45], [0.1, 14.52]], TRIM);
    // capital: egg band under a small scroll
    q.run([[c - 0.15, 0], [c + 0.15, 0]], [[0.1, 16.1], [0.15, 16.14], [0.15, 16.2], [0.11, 16.24], [0.11, 16.32], [0.18, 16.38], [0.18, 16.46], [0, 16.48]], TRIM);
    drops(q, c, 15.0, 16.0, 0.1);
    q.detail(0.05, () => { rosette(q, TRIM, c, 15.02, 0.1, 0.07); });
    bracket(q, TRIM, c, 16.46, 17.45, 0.04, 0.42, 0.24);
    q.arc(TRIM, c, 17.18, 0.03, 0.11, 0.4, 0.47, 0, Math.PI * 2, 12);
    palmette(q, TRIM, c, 16.56, 0.24, 0.22, 0.3, 0.06, 5);
    q.box(TRIM, c - 0.2, c + 0.2, 17.42, 17.56, 0, 0.5);
    leaf(q, TRIM, [s * 0.5, 17.0], [s * 0.62, 17.36], 0.5, 0.03, 0.08, s * 0.05, true);
  }
  // wedge stones between arch and hood
  bevel(q, TRIM, [[-0.13, 17.02], [0.13, 17.02], [0.22, 17.72], [-0.22, 17.72]], 0, 0.24, 0.025);
  for (const s of [-1, 1]) { const o: Pt2[] = [[s * 0.17, 17.12], [s * 0.36, 16.98], [s * 0.56, 17.5], [s * 0.27, 17.66]]; bevel(q, TRIM, s > 0 ? o : o.reverse(), 0, 0.13, 0.02); }
  for (const s of [-1, 1]) q.run([[s * 0.8 - 0.24, 0], [s * 0.8 - 0.24, 0.36], [s * 0.8 + 0.24, 0.36], [s * 0.8 + 0.24, 0]], [[0, 17.54], [0.06, 17.58], [0.12, 17.7], [0.12, 17.76], [-0.1, 17.8]], TRIM);
  const arc = (r: number, h: number): Pt2[] => Array.from({ length: 17 }, (_, i): Pt2 => { const u = -1 + i / 8; return [u * r, h * (1 - u * u)]; });
  crest(q, TRIM, 0, 17.74, arc(1.06, 0.6), 0, 0.34, 0.1, TRIM);
  crest(q, TRIM, 0, 17.84, arc(1.16, 0.64), 0, 0.5, 0.1);
  q.detail(0.05, () => { for (let i = 1; i < 12; i++) { const u = -1 + i / 6; q.box(TRIM, u * 1.02 - 0.03, u * 1.02 + 0.03, 17.6 + 0.58 * (1 - u * u), 17.68 + 0.58 * (1 - u * u), 0.12, 0.31); } });
  // sill, parapet with balusters in a panel
  q.run([[-1.08, 0], [-1.08, 0.12], [1.08, 0.12], [1.08, 0]], [[0, 14.0], [0.05, 14.04], [0.1, 14.16], [0.1, 14.24], [0, 14.3]], TRIM);
  for (const s of [-1, 1]) q.box(TRIM, s * 0.86 - 0.2, s * 0.86 + 0.2, 13.0, 14.04, 0, 0.14);
  q.flat(TRIM, -0.7, 0.7, 13.0, 14.04, 0.01, 0.62);
  q.box(TRIM, -0.68, 0.68, 13.0, 13.16, 0, 0.14); q.box(TRIM, -0.68, 0.68, 13.9, 14.04, 0, 0.14);
  pierced(q, -0.66, 0.66, 13.16, 13.9, 0.05);
});

/** pierced stone panel: vases between rings, as on the balcony of the tower */
export function pierced(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, d = 0.08): void {
  const n = Math.max(2, Math.round((x1 - x0) / 0.27));
  const w = (x1 - x0) / n;
  const h = y1 - y0;
  for (let i = 0; i < n; i++) {
    const c = x0 + (i + 0.5) * w;
    stamp(p, `pierced${w.toFixed(3)}${h.toFixed(3)}${d}`, c, y0, z, (q) => {
      const half: Pt2[] = [[0.055, 0], [0.055, 0.06], [0.03, 0.09], [0.085, 0.24], [0.095, 0.4], [0.05, 0.62], [0.035, 0.78], [0.075, 0.9], [0.075, 1]];
      for (let k = 0; k + 1 < half.length; k++) { const [a, b] = [half[k], half[k + 1]].map(([u, v]): Pt2 => [u * w * 3.6, v * h]); q.prism(TRIM, [[-a[0], a[1]], [a[0], a[1]], [b[0], b[1]], [-b[0], b[1]]], 0, d); }
      for (const s of [-1, 1]) { q.arc(TRIM, s * w * 0.5, h * 0.2, w * 0.13, w * 0.3, 0, d * 0.9, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? Math.PI * 1.5 : Math.PI / 2, 7); q.arc(TRIM, s * w * 0.5, h * 0.74, w * 0.1, w * 0.26, 0, d * 0.9, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? Math.PI * 1.5 : Math.PI / 2, 7); }
    });
  }
}

/** window of the upper floor: eared frame, head on the wedge, flat hood, carved cloth under the sill */
export const upper = (p: Part, x: number): void => stamp(p, 'upper', x, 0, 0, (q) => {
  const w = win(0, LEVELS.upper);
  frame(q, TRIM, w, 0.25, 0.1, 0, false);
  for (const s of [-1, 1]) { q.box(TRIM, s * 0.84 - 0.06, s * 0.84 + 0.06, 21.2, 21.6, 0, 0.1); q.box(TRIM, s * 0.8 - 0.09, s * 0.8 + 0.09, 19.3, 19.55, 0, 0.12); }
  bevel(q, TRIM, [[-0.13, 21.86], [0.13, 21.86], [0.2, 22.42], [-0.2, 22.42]], 0, 0.2, 0.02);
  mask(q, TRIM, 0, 22.2, 0.16, 0.42);
  for (const s of [-1, 1]) { strip(q, TRIM, spiral(s * 0.24, 22.32, 0.08, s > 0 ? 0.5 : 0, s * 1.2, 11), Array(12).fill(0.04), 0.08, 0.07); leaf(q, TRIM, [s * 0.3, 22.3], [s * 0.52, 22.26], 0.45, 0.1, 0.05, s * 0.05, true); }
  q.box(TRIM, -0.78, 0.78, 22.18, 22.44, 0, 0.06);
  q.run([[-0.82, 0], [-0.82, 0.1], [0.82, 0.1], [0.82, 0]], [[0, 22.4], [0.04, 22.44], [0.08, 22.5], [0.18, 22.54], [0.2, 22.64], [0, 22.7]], TRIM);
  // sill and apron
  q.run([[-0.82, 0], [-0.82, 0.1], [0.82, 0.1], [0.82, 0]], [[0, 19.3], [0.06, 19.34], [0.08, 19.44], [0.08, 19.5], [-0.1, 19.52]], TRIM);
  q.box(TRIM, -0.72, 0.72, 18.86, 19.32, 0, 0.05);
  escutcheon(q, TRIM, 0, 19.06, 0.05, 0.36, 0.44);
  for (const s of [-1, 1]) { festoon(q, TRIM, Math.min(s * 0.16, s * 0.64), Math.max(s * 0.16, s * 0.64), 19.22, 0.07, 0.17, 0.07); rosette(q, TRIM, s * 0.64, 19.22, 0.05, 0.07); }
});

/** window of the top storey between two upright scrolls */
export const topWin = (p: Part, x: number): void => stamp(p, 'topwin', x, 0, 0, (q) => {
  const w = win(0, LEVELS.top, 0.98);
  q.box(TRIM, -0.92, -0.49, 24.0, 26.1, 0, 0.06); q.box(TRIM, 0.49, 0.92, 24.0, 26.1, 0, 0.06); q.box(TRIM, -0.92, 0.92, 25.9, 26.1, 0, 0.06);
  frame(q, TRIM, w, 0.1, 0.1, 0, false);
  for (const s of [-1, 1]) {
    const c = s * 0.76;
    q.box(TRIM, c - 0.12, c + 0.12, 24.0, 24.5, 0, 0.11);
    bracket(q, TRIM, c, 25.2, 25.98, 0.05, 0.24, 0.22);
    palmette(q, TRIM, c, 25.24, 0.14, 0.26, 0.3, 0.06, 5);
    q.detail(0.05, () => { for (let i = 0; i < 6; i++) q.ball(TRIM, [c + (i % 2 ? 0.025 : -0.025), 25.14 - i * 0.09, 0.08], [0.07 - i * 0.006, 0.055, 0.05], 6); });
  }
  q.run([[-0.94, 0], [-0.94, 0.1], [0.94, 0.1], [0.94, 0]], [[0, 26.02], [0.06, 26.06], [0.1, 26.14], [0.1, 26.2], [0, 26.24]], TRIM);
});

/** upright strip with a shield and hanging fruit in the top storey, over each quoin strip */
export const trophyStrip = (p: Part, x: number): void => stamp(p, 'trophy', x, 0, 0, (q) => {
  q.box(TRIM, -0.5, 0.5, 23.9, 26.3, 0, 0.12);
  escutcheon(q, TRIM, 0, 25.6, 0.12, 0.72, 0.9);
  q.detail(0.06, () => { for (let i = 0; i < 9; i++) q.ball(TRIM, [(i % 3 - 1) * 0.1 * (1 - i / 12), 25.1 - i * 0.07, 0.14], [0.08 - i * 0.004, 0.07, 0.07], 6); });
  leaf(q, TRIM, [0, 24.55], [0, 24.2], 0.5, 0.12, 0.07, 0, true);
  q.box(TRIM, -0.54, 0.54, 23.86, 24.08, 0, 0.18);
});

/** frieze and brackets under the eaves: even pairs, heads over the strips */
export function eaves(p: Part, x0: number, x1: number, heads: number[]): void {
  p.box(TRIM, x0, x1, 26.24, 26.34, 0, 0.1);
  const n = Math.max(1, Math.round((x1 - x0) / 0.74));
  const s = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * s;
    if (heads.some((h) => Math.abs(h - x) < s * 0.95)) continue;
    stamp(p, `mod${i % 2}`, x, 0, 0, (q) => {
      if (i % 2) { bracket(q, TRIM, 0, 26.42, 27.0, 0, 0.5, 0.24); palmette(q, TRIM, 0, 26.44, 0.16, 0.24, 0.24, 0.05, 5); } else q.detail(0.05, () => { q.box(TRIM, -0.2, 0.2, 26.5, 26.86, 0, 0.03); rosette(q, TRIM, 0, 26.68, 0.03, 0.1); });
      q.box(TRIM, -0.13, 0.13, 26.98, 27.2, 0, 0.92); q.box(TRIM, -0.15, 0.15, 27.14, 27.24, 0, 0.98);
      q.detail(0.06, () => q.arc(TRIM, 0, 27.08, 0.02, 0.08, 0.92, 0.96, 0, Math.PI * 2, 8));
    });
  }
  for (const h of heads) for (const e of [-0.27, 0.27]) { headed(p, TRIM, h + e, 26.28, 27.0, 0.5, 0.34, e > 0); p.box(TRIM, h + e - 0.13, h + e + 0.13, 26.98, 27.24, 0, 0.98); }
}
/** outline of the main cornice, seen from its foot */
export const EAVES: Pt2[] = [[0, 27.2], [1.06, 27.22], [1.06, 27.36], [1.12, 27.4], [1.16, 27.52], [1.3, 27.6], [1.36, 27.76], [1.36, 27.82], [0.9, 27.88], [-0.1, 28.0]];
export const BELT: Pt2[] = [[0, 23.02], [0.05, 23.05], [0.05, 23.1], [0.02, 23.14], [0.02, 23.5], [0.08, 23.54], [0.08, 23.62], [0.24, 23.66], [0.28, 23.78], [0.28, 23.84], [0, 23.92]];
/** carved band in the belt: rows of small upright leaves */
export const leafBand = (p: Part, x0: number, x1: number, z: number): void => p.detail(0.05, () => { const n = Math.round((x1 - x0) / 0.17); const s = (x1 - x0) / n; for (let i = 0; i < n; i++) { const c = x0 + (i + 0.5) * s; p.prism(TRIM, [[c - 0.05, 23.18], [c + 0.05, 23.18], [c + 0.06, 23.38], [c, 23.47], [c - 0.06, 23.38]], z + 0.02, z + 0.055); p.box(TRIM, c + s / 2 - 0.012, c + s / 2 + 0.012, 23.18, 23.46, z + 0.02, z + 0.04); } p.box(TRIM, x0, x1, 23.54, 23.6, z + 0.05, z + 0.1); });
/** quoin strip of bossed blocks */
export const quoin = (p: Part, x0: number, x1: number, y0: number, y1: number, z = 0): void => { p.box(WHITE, x0, x1, y0, y1, 0, z + 0.06); const n = Math.round((y1 - y0) / 0.42); for (let i = 0; i < n; i++) { const [a, b] = [y0 + (i * (y1 - y0)) / n, y0 + ((i + 1) * (y1 - y0)) / n]; bevel(p, WHITE, [[x0 + 0.01, a + 0.02], [x1 - 0.01, a + 0.02], [x1 - 0.01, b - 0.02], [x0 + 0.01, b - 0.02]], z + 0.06, 0.07, 0.03); } };

/** cellar storey of brown stone: window with a segment head, stepped wedge, grille; `lo` its sill */
export const cellar = (p: Part, x: number, lo: number): void => {
  const w = 0.96;
  const n = 10;
  for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k): Pt2 => [x - w / 2 + (w * k) / n, 2.95 - 0.16 * (2 * (k / n) - 1) ** 2]); p.quad(STONE, [...a, 0], [...b, 0], [b[0], 2.95, 0], [a[0], 2.95, 0]); p.quad(DARK, [a[0], a[1], -0.34], [b[0], b[1], -0.34], [...b, 0], [...a, 0], 0.7); }
  p.pane({ x, w, lo, hi: 2.95 }, -0.36, '#3c3b38', 2, 0, 0.06, '#252b2f');
  p.detail(0.03, () => { for (let i = 0; i <= 8; i++) p.limb('#1f2123', [x - 0.44 + i * 0.11, lo, -0.1], [x - 0.44 + i * 0.11, 2.86, -0.1], 0.013, 0.013, 4); for (const y of [lo + 0.3, 1.9, 2.6]) p.box('#1f2123', x - 0.48, x + 0.48, y, y + 0.03, -0.12, -0.08); });
  stamp(p, 'cellar', x, 0, 0, (q) => {
    bevel(q, DARK, [[-0.13, 2.86], [0.13, 2.86], [0.2, 3.38], [-0.2, 3.38]], 0, 0.16, 0.02);
    for (const s of [-1, 1]) { const o: Pt2[] = [[s * 0.16, 2.94], [s * 0.5, 2.82], [s * 0.74, 2.82], [s * 0.74, 3.12], [s * 0.24, 3.2]]; bevel(q, STONE, s > 0 ? o : o.reverse(), 0, 0.08, 0.02, 0.95); }
  });
};
export { blocks, bricks, escutcheon, shell, smooth };
