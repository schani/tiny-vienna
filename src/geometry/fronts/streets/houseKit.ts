import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf } from '../../heroes/ringOrnament';
import { orb } from './minoritenplatzPieces';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { carve, roofed, wedges } from './ringKit';
import { ledge } from './suedwestKit';

/** What stands round the windows of a Viennese house, and bays of several storeys, written as data. */

/** one storey of an axis: heights in metres, `half`: half the width of the opening */
export interface Dress {
  half: number; lo: number; hi: number;
  /** the opening ends in a round arch */
  arch?: boolean;
  /** width of the moulded frame, 0: none; how far it stands out */
  frame?: number; out?: number;
  /** hood over it: kind, upper edge of its ledge, how far it stands out, rise of what lies on it */
  hood?: ['level' | 'gable' | 'round' | 'swung', number, number?, number?];
  /** length of its brackets, 0: none */
  bracket?: number;
  /** in the gable or round hood */
  fill?: 'shell' | 'carve';
  /** between frame and hood */
  frieze?: 'carve' | 'flower' | 'blocks';
  /** wedges over the opening, or one keystone */
  key?: 'wedges' | 'stone';
  /** ledge under it: how far it stands out; `feet`: small brackets under its ends */
  sill?: number; feet?: boolean;
  /** what fills the wall under the sill, down to this height */
  below?: ['carve' | 'panel' | 'balusters', number];
  /** strips beside the frame that carry the hood */
  strips?: boolean;
  /** ornament above everything, height of its middle */
  crown?: number;
}
/** shell in a round field: ribs that spread from its foot */
export const shell = (q: Part, m: Mat, y: number, r: number, h: number, z = 0.1): void => q.detail(0.06, () => { for (let k = 0; k < 7; k++) { const a = Math.PI * (0.08 + (0.84 * k) / 6), c: Pt2 = [Math.cos(a), Math.sin(a)], n: Pt2 = [-c[1] * 0.13, c[0] * 0.13], e = 0.86; q.prism(m, [[0, y], [c[0] * r * e - n[0] * r, y + c[1] * h * e - n[1] * h], [c[0] * r, y + c[1] * h], [c[0] * r * e + n[0] * r, y + c[1] * h * e + n[1] * h]], z, z + 0.07); } orb(q, m, [0, y + 0.04, z + 0.04], [r * 0.2, h * 0.24, 0.07], 6, 3); });
export const dressed = (t: Part, m: Mat, d: Dress): void => {
  const { half: w, lo, hi, frame: f = 0.17, out = 0.09 } = d, spring = d.arch ? hi - w : hi;
  if (f) { if (d.arch) { for (const s of [-1, 1]) t.box(m, s * (w + f / 2) - f / 2, s * (w + f / 2) + f / 2, lo, spring, 0, out); t.arc(m, 0, spring, w, w + f, 0, out, 0, Math.PI, 10); for (const s of [-1, 1]) t.box(m, s * (w + f / 2) - f / 2 - 0.05, s * (w + f / 2) + f / 2 + 0.05, spring - 0.1, spring, 0, out + 0.05); } else panel(t, m, -w - f, w + f, lo, hi + f, 0, f, out); }
  if (d.strips) for (const s of [-1, 1]) { const x = s * (w + f + 0.13); t.box(m, x - 0.1, x + 0.1, lo, hi + f, 0, out * 0.7); t.detail(0.08, () => { t.box(m, x - 0.05, x + 0.05, lo + 0.25, hi - 0.5, out * 0.7, out * 0.7 + 0.03); orb(t, m, [x, hi - 0.25, out * 0.7 + 0.02], [0.07, 0.13, 0.06], 6, 3); }); }
  if (d.sill) { ledge(t, m, w + f + 0.16, lo, d.sill); if (d.feet) for (const s of [-1, 1]) t.box(m, s * (w + f * 0.4) - 0.1, s * (w + f * 0.4) + 0.1, lo - 0.42, lo - 0.1, 0, d.sill * 0.75); }
  if (d.below) { const [kind, y] = d.below, top = lo - 0.12, h = top - y, e = w + f - 0.02; if (kind === 'balusters') { t.balustrade(m, -w - 0.1, w + 0.1, y, h, 0.1, 0.24, 0.16); for (const s of [-1, 1]) t.box(m, s * (w + 0.22) - 0.13, s * (w + 0.22) + 0.13, y, top + 0.02, 0, 0.2); } else { panel(t, m, -e, e, y + 0.04, top - 0.04, 0, 0.06, 0.04); if (kind === 'carve') carve(t, m, 0, (y + top) / 2, e * 0.72, h * 0.5, 0.04, false); } }
  if (d.key === 'wedges') wedges(t, m, w * 0.6, hi - 0.06, 0.42, out + 0.06); if (d.key === 'stone') { t.prism(m, [[-0.11, hi - 0.06], [0.11, hi - 0.06], [0.17, hi + f + 0.2], [-0.17, hi + f + 0.2]], 0, out + 0.12); }
  if (d.hood) {
    const [kind, y, o = 0.36, rise = 0.5] = d.hood, e = w + f + 0.28, y0 = hi + f, b = d.bracket ?? 0.55; roofed(t, m, w + f - 0.14, y0, y, { out: o, brackets: b, ...(kind === 'gable' ? { rise } : kind === 'round' ? { rise, round: true } : {}) });
    if (kind === 'swung') { const up = (x: number): number => rise * (0.12 + 0.88 * Math.max(0, Math.cos((Math.min(1, Math.abs(x) / (e * 0.78)) * Math.PI) / 2)) ** 1.3), n = 8; for (let i = 0; i < n; i++) { const a = e - (2 * e * i) / n, c = e - (2 * e * (i + 1)) / n; t.prism(m, [[a, y - 0.02 + up(a)], [a, y + 0.11 + up(a)], [c, y + 0.11 + up(c)], [c, y - 0.02 + up(c)]], 0, o + 0.02); t.prism('metal#a9b0b3', [[a, y + 0.11 + up(a)], [a, y + 0.13 + up(a)], [c, y + 0.13 + up(c)], [c, y + 0.11 + up(c)]], 0, o + 0.05); t.prism(m, [[a, y - 0.03], [a, y + up(a)], [c, y + up(c)], [c, y - 0.03]], 0, 0.09); } }
    if (d.fill === 'shell') shell(t, m, y + 0.03, w * 0.72, rise * 0.76); if (d.fill === 'carve') carve(t, m, 0, y + rise * 0.38, w * 0.6, rise * 0.55, 0.1, false);
    const c = (y0 + y - 0.2) / 2, h = y - 0.2 - y0; if (d.frieze === 'carve') carve(t, m, 0, c, w * 0.9, h * 0.8, 0.06, false); if (d.frieze === 'flower') t.detail(0.08, () => { for (let k = 0; k < 4; k++) leaf(t, m, [0, c], [Math.cos((k * Math.PI) / 2 + 0.8) * h * 0.55, c + Math.sin((k * Math.PI) / 2 + 0.8) * h * 0.55], h * 0.35, 0.06, 0.06, 0, true); orb(t, m, [0, c, 0.1], [h * 0.16, h * 0.16, 0.05], 6, 3); }); if (d.frieze === 'blocks') for (const s of [-0.62, 0, 0.62]) t.prism(m, [[s * w - 0.09, y0 + 0.02], [s * w + 0.09, y0 + 0.02], [s * w + 0.13, y - 0.22], [s * w - 0.13, y - 0.22]], 0, 0.15);
  }
  if (d.crown) carve(t, m, 0, d.crown, w * 1.1, 0.42, 0.06);
};
/** fills the upper corners of a square opening so that it ends in a round arch */
export const arched = (q: Part, m: Mat, x: number, half: number, hi: number, z0 = -0.14, z1 = 0.02, n = 10): void => { for (let i = 0; i < n; i++) { const p = (k: number): Pt2 => { const a = (Math.PI * k) / n; return [x + Math.cos(a) * half, hi - half + Math.sin(a) * half]; }, [a, b] = [p(i), p(i + 1)]; q.prism(m, [a, [a[0], hi + 0.02], [b[0], hi + 0.02], b], z0, z1); } };
/** the storeys of one kind of axis at the places xs, z: how far the wall stands out there */
export const dressAll = (q: Part, key: string, m: Mat, xs: readonly number[], storeys: Dress[], z = 0): void => { for (const x of xs) stamp(q, `house ${key}`, x, 0, z, (t) => { for (const d of storeys) dressed(t, m, d); }); };

/** points on a circle, angles in degrees from straight ahead, negative to the left */
export const round = (cx: number, cz: number, r: number, angles: readonly number[]): Pt2[] => angles.map((a) => [cx + r * Math.sin((a * Math.PI) / 180), cz + r * Math.cos((a * Math.PI) / 180)]);
/** skin between copies of an outline at several heights, each drawn in or out from [cx, cz] */
export const loft = (q: Part, m: Mat, ring: readonly Pt2[], cx: number, cz: number, steps: ReadonlyArray<[y: number, s: number]>): void => q.curve(() => {
  for (let j = 0; j + 1 < steps.length; j++) for (let i = 0; i + 1 < ring.length; i++) { const at = ([x, z]: Pt2, [y, s]: readonly [number, number]): [number, number, number] => [cx + (x - cx) * s, y, cz + (z - cz) * s]; q.quad(m, at(ring[i], steps[j]), at(ring[i + 1], steps[j]), at(ring[i + 1], steps[j + 1]), at(ring[i], steps[j + 1])); }
});
export interface BayFloor {
  y: [number, number]; lo: number; hi: number;
  /** windows by number of the side of the outline: width */
  wins: Record<number, number>;
  arch?: boolean;
  /** only these sides have arched ones */
  round?: number[];
  /** a parapet of balusters or panels under the windows, up to the sill */
  below?: 'balusters' | 'panel' | 'plain';
  /** frame round the panes */
  frame?: number;
  /** no ornament over the windows */
  bare?: boolean;
  /** heavy ledge that closes the storey: height, projection */
  ledge?: [number, number];
  /** further things on a side */
  more?: (t: Part, length: number, side: number) => void;
}
/** bay whose outline `ring` runs left to right before the wall; piers between its windows get a strip with ornament */
export const bay = (q: Part, o: { ring: Pt2[]; wall: Mat; trim: Mat; sash: Mat; floors: BayFloor[]; glass?: string; curved?: boolean; strips?: boolean }): void => {
  const { ring, wall, trim } = o;
  for (const f of o.floors) {
    const [y0, y1] = f.y, [h, d] = f.ledge ?? [0.4, 0.3];
    for (let i = 0; i + 1 < ring.length; i++) q.on(ring[i], ring[i + 1], (t, L) => {
      const w = Math.min(f.wins[i] ?? 0, L - 0.06), wins = w > 0 ? [{ x: L / 2, w, lo: f.lo, hi: f.hi, arch: f.round ? f.round.includes(i) : f.arch }] : [];
      const draw = (): void => t.wall(wall, 0, L, y0, y1, wins, 0, 0.18); if (o.curved) t.curve(draw); else draw();
      for (const v of wins) { t.casement(v, -0.15, o.sash, w > 1.05 ? 2 : 1, 0, o.glass ?? '#33424a'); if (v.arch) { const r = w / 2, m = 0.1; t.arc(trim, L / 2, f.hi - r, r, r + m, 0, 0.06, 0, Math.PI, 10); for (const s of [-1, 1]) t.box(trim, L / 2 + s * (r + m / 2) - m / 2, L / 2 + s * (r + m / 2) + m / 2, f.lo, f.hi - r, 0, 0.06); } else if (f.frame) panel(t, trim, L / 2 - w / 2 - f.frame, L / 2 + w / 2 + f.frame, f.lo, f.hi + f.frame, 0, f.frame, 0.05);
        if (f.below === 'panel') { panel(t, trim, L / 2 - w * 0.4, L / 2 + w * 0.4, y0 + 0.16, f.lo - 0.2, 0.05, 0.05, 0.03); t.detail(0.1, () => t.prism(trim, [[L / 2 - 0.13, (y0 + f.lo) / 2], [L / 2, (y0 + f.lo) / 2 - 0.09], [L / 2 + 0.13, (y0 + f.lo) / 2], [L / 2, (y0 + f.lo) / 2 + 0.09]], 0.05, 0.1)); }
        if (f.below === 'balusters') { t.box('#6f675a', L / 2 - w / 2, L / 2 + w / 2, y0 + 0.1, f.lo - 0.16, 0, 0.01); t.balustrade(trim, L / 2 - w / 2, L / 2 + w / 2, y0 + 0.05, f.lo - y0 - 0.15, 0.1, 0.22, 0.16); }
        t.detail(0.1, () => { if (!f.bare && y1 - h - f.hi > 0.45) carve(t, trim, L / 2, (f.hi + y1 - h) / 2 + 0.06, w * 0.55, Math.min(0.42, (y1 - h - f.hi) * 0.6), 0.03, false); }); }
      if (!wins.length && L > 0.22 && o.strips !== false) { t.box(trim, 0.03, L - 0.03, f.lo, f.hi, 0, 0.06); t.box(trim, 0, L, f.hi, f.hi + 0.13, 0, 0.1); t.box(trim, 0, L, f.lo - 0.02, f.lo + 0.12, 0, 0.09); t.detail(0.1, () => { const s = f.lo + (f.hi - f.lo) * 0.3; orb(t, trim, [L / 2, s + 0.35, 0.07], [L * 0.24, 0.13, 0.05], 6, 3); leaf(t, trim, [L / 2, s + 0.4], [L / 2, s + 0.78], L * 0.4, 0.06, 0.05, 0, true); leaf(t, trim, [L / 2, s + 0.28], [L / 2, s - 0.15], L * 0.4, 0.06, 0.05, 0, true); }); }
      f.more?.(t, L, i);
    });
    if (f.below !== 'balusters') q.run(ring, [[0, y0], [0.05, y0 + 0.01], [0.05, f.lo - 0.14], [0.13, f.lo - 0.1], [0.13, f.lo - 0.02], [0, f.lo]], trim); else q.run(ring, [[0, f.lo - 0.14], [0.2, f.lo - 0.12], [0.2, f.lo - 0.03], [0, f.lo]], trim);
    q.run(ring, [[0, y1 - h], [d * 0.3, y1 - h + 0.02], [d * 0.42, y1 - h * 0.62], [d * 0.85, y1 - h * 0.42], [d, y1 - h * 0.12], [d, y1 - 0.02], [0, y1 + 0.03]], trim);
  }
};
/** cornice of a bay with blocks under it */
export const bayCornice = (q: Part, m: Mat, ring: readonly Pt2[], y0: number, y1: number, d: number, step = 0.55, roof: Mat = 'metal#8c9599'): void => {
  const h = y1 - y0; q.run([...ring], [[0, y0], [d * 0.12, y0 + 0.02], [d * 0.16, y0 + h * 0.5], [d * 0.86, y0 + h * 0.56], [d * 0.9, y0 + h * 0.74], [d, y0 + h * 0.95], [d, y1 - 0.02]], m); q.run([...ring], [[d, y1 - 0.02], [d + 0.03, y1], [0, y1 + 0.12]], roof);
  for (let i = 0; i + 1 < ring.length; i++) q.on(ring[i], ring[i + 1], (t, L) => { const n = Math.max(1, Math.round(L / step)); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * L) / n, g = new Part(); scroll(g, m, 0, y0 + h * 0.08, y0 + h * 0.56, 0, d * 0.74, 0.2); t.add(g, x, 0, 0); } });
};
