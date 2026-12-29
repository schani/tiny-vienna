import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { ionic } from '../../heroes/eastKit';
import { cartouche, carve, garland } from '../../heroes/hofburgOrnament';
import { bands, caryatid, lattice, spiral, strip } from '../../heroes/palaceKit';
import { bas, man, type Pose } from '../sonder/bas';
import { festoon, mask, rosette, shape } from '../../heroes/ringOrnament';
import { hash, stamp } from '../palais-ephrussi/kit';
import { bow, bowl } from '../sonder/bow';
import { cutWall, railing } from '../sonder/kit';

/** Members of the fronts of the Chamber of Commerce; heights in metres over the street. */
export const WALL = '#cfc8ba';
export const LOWER = '#a99d90';
export const PLINTH = '#918a81';
export const TRIM = '#d6d0c3';
export const GREEN = '#6fa595';
export const PALE = '#8fbcae';
export const IRON = '#2c5547';
export const GOLD = 'metal#c9a24a';
const LEAD = '#6d747b';
const SASH = '#ebe8e0';
const DARK = '#4b4743';

/** window with a transom, two casements below */
export function window(p: Part, w: Win, z = -0.24): void {
  p.pane(w, z, SASH, 2, 0, 0.08);
  const y = w.lo + (w.hi - w.lo) * 0.68;
  p.box(SASH, w.x - w.w / 2, w.x + w.w / 2, y - 0.06, y + 0.06, z, z + 0.08);
}
/** green metal lintel with a small pattern, or with a garland on the first floor */
export function lintel(p: Part, x: number, w: number, y0: number, y1: number, z = 0, rich = false): void {
  p.box(GREEN, x - w / 2, x + w / 2, y0, y1, z - 0.24, z + 0.02);
  stamp(p, `lintel${w}${rich}${(y1 - y0).toFixed(2)}`, x, y0, z + 0.02, (q) => q.detail(0.05, () => {
    const h = y1 - y0;
    q.box(PALE, -w / 2, w / 2, h - 0.05, h, 0, 0.03);
    if (rich) { for (const s of [-1, 1]) { const o = Array.from({ length: 9 }, (_, i): Pt2 => [s * (0.08 + i * w * 0.05), h * 0.5 + Math.sin(i * 0.8) * h * 0.16]); strip(q, PALE, o, o.map((_, i) => 0.07 - i * 0.005), 0, 0.02); } q.ball(PALE, [0, h * 0.5, 0.01], [0.07, 0.07, 0.03], 6); return; }
    const n = Math.round(w / 0.16);
    for (let i = 0; i < n; i++) { const c = -w / 2 + ((i + 0.5) * w) / n; q.quad(PALE, [c, h * 0.2, 0.012], [c + 0.055, h * 0.45, 0.012], [c, h * 0.7, 0.012], [c - 0.055, h * 0.45, 0.012]); }
  }));
}
/** plain sill */
const sill = (p: Part, x: number, w: number, y: number, z = 0): void => p.box(TRIM, x - w / 2 - 0.14, x + w / 2 + 0.14, y - 0.13, y, z, z + 0.14);
/** short fluted strip, three grooves */
const flutes = (p: Part, m: Mat, x: number, w: number, y0: number, y1: number, z: number, d: number): void => { p.box(m, x - w / 2, x + w / 2, y0, y1, z, z + d); p.detail(0.05, () => { for (const k of [-1, 0, 1]) p.flat(DARK, x + k * w * 0.28 - w * 0.045, x + k * w * 0.28 + w * 0.045, y0 + 0.08, y1 - 0.14, z + d + 0.004, 1.35); }); };
/** wrought panel: scrolls with gold in the middle */
export function panel(p: Part, x: number, w: number, y0: number, h: number, z: number, small = false): void {
  stamp(p, `panel${w}${h}${small}`, x, y0, z, (q) => {
    q.box('#33473f', -w / 2, w / 2, 0, h, -0.02, 0.01); q.box(IRON, -w / 2, w / 2, 0, 0.06, 0.01, 0.05); q.box(IRON, -w / 2, w / 2, h - 0.06, h, 0.01, 0.05);
    for (const s of [-1, 1]) q.box(IRON, s * w * 0.5 - 0.035, s * w * 0.5 + 0.035, 0, h, 0.01, 0.05);
    q.detail(0.05, () => {
      if (small) {
        q.arc(GOLD, 0, h * 0.42, 0.005, h * 0.16, 0.01, 0.07, 0, Math.PI * 2, 14); q.arc(GOLD, 0, h * 0.42, h * 0.21, h * 0.27, 0.01, 0.05, 0, Math.PI * 2, 18); q.box(IRON, -w / 2, w / 2, h * 0.76, h * 0.81, 0.01, 0.04);
        for (let i = 0; i < 6; i++) q.arc(GOLD, -w / 2 + ((i + 0.5) * w) / 6, h * 0.87, 0.02, 0.045, 0.01, 0.04, 0, Math.PI * 2, 8);
        return;
      }
      for (const s of [-1, 1]) {
        const line = (m: Mat, o: Pt2[], a = 0.05): void => strip(q, m, o, o.map((_, i) => a * (1 - 0.5 * (i / o.length))), 0.012, 0.035);
        line(IRON, spiral(s * w * 0.36, h * 0.5, h * 0.33, s > 0 ? 0.5 : 0, s * 1.4)); line(IRON, spiral(s * w * 0.23, h * 0.4, h * 0.26, s > 0 ? 0 : 0.5, -s * 1.5));
        line(GOLD, [[0, h * 0.72], [s * w * 0.09, h * 0.84], [s * w * 0.15, h * 0.62], [s * w * 0.09, h * 0.42], [s * w * 0.04, h * 0.5]], 0.07); line(GOLD, [[0, h * 0.2], [s * w * 0.08, h * 0.16], [s * w * 0.14, h * 0.3]], 0.06);
        q.ball(GOLD, [s * w * 0.42, h * 0.45, 0.04], [0.06, 0.06, 0.03], 8);
      }
      q.ball(GOLD, [0, h * 0.5, 0.03], [0.07, 0.1, 0.04], 8);
    });
  });
}
/** pierced ornament of the attic: an eye between hooks */
export function eye(p: Part, x: number, y: number, z: number, w = 1.75, h = 0.85): void {
  stamp(p, 'eye', x, y, z, (q) => {
    q.box('#7d766b', -w / 2, w / 2, -h / 2, h / 2, -0.02, 0.006);
    q.detail(0.05, () => {
      const t = 0.09;
      for (const s of [-1, 1]) {
        const arc = Array.from({ length: 11 }, (_, i): Pt2 => { const a = -1 + i * 0.2; return [a * w * 0.36, s * (h * 0.36 * (1 - a * a)) + s * 0.03]; });
        strip(q, TRIM, arc, arc.map(() => t), 0.006, 0.05);
        const outer = arc.map(([a, b]): Pt2 => [a * 1.3, b * 1.1 + s * 0.13]);
        strip(q, TRIM, outer.filter(([a, b]) => Math.abs(b) < h / 2 && Math.abs(a) < w / 2), outer.map(() => t * 0.8), 0.006, 0.05);
        q.box(TRIM, s > 0 ? w * 0.36 : -w / 2, s > 0 ? w / 2 : -w * 0.36, -0.05, 0.05, 0.006, 0.05);
        for (const k of [-1, 1]) { q.box(TRIM, s * w * 0.43 - 0.05, s * w * 0.43 + 0.05, k > 0 ? h * 0.2 : -h * 0.5, k > 0 ? h * 0.5 : -h * 0.2, 0.006, 0.05); q.box(TRIM, s > 0 ? w * 0.28 : -w * 0.43, s > 0 ? w * 0.43 : -w * 0.28, k * h * 0.36 - 0.04, k * h * 0.36 + 0.04, 0.006, 0.05); }
      }
      q.arc(TRIM, 0, 0, 0.005, 0.12, 0.006, 0.07, 0, Math.PI * 2, 12);
    });
    q.box(TRIM, -w / 2 - 0.07, w / 2 + 0.07, h / 2, h / 2 + 0.07, 0, 0.05); q.box(TRIM, -w / 2 - 0.07, w / 2 + 0.07, -h / 2 - 0.07, -h / 2, 0, 0.05);
  });
}
/** wall of the basement and ground floor with its windows; `skip`: axes left to a portal, `door`: axis of a wooden door */
export function base(p: Part, l: number, xs: number[], o: { door?: number; extra?: Win[]; lead?: boolean; top?: number } = {}): void {
  const { door = -1, extra = [], lead = false, top = 7.2 } = o;
  const cw = lead ? 1.55 : 1.2;
  const low = xs.map((x, i): Win => (i === door ? { x, w: 1.25, lo: 0.2, hi: 2.3 } : { x, w: cw, lo: lead ? 0.55 : 0.35, hi: lead ? 1.75 : 2.05 }));
  const up = xs.map((x): Win => ({ x, w: 1.35, lo: 3.95, hi: 6.2 }));
  cutWall(p, (y) => (y < 2.95 ? PLINTH : LOWER), 0, l, -0.6, top, [...low, ...up, ...extra], 0.26, 0, [2.95]);
  const free = (x: number, w: number): boolean => x - w / 2 > 0.02 && x + w / 2 < l - 0.02 && extra.every((e) => Math.abs(e.x - x) > (e.w + w) / 2);
  low.forEach((w, i) => {
    // raised frame with ears, the dark plate over the opening
    for (const s of [-1, 1]) p.box(PLINTH, w.x + s * (w.w / 2 + 0.16) - 0.16, w.x + s * (w.w / 2 + 0.16) + 0.16, w.lo - 0.1, 2.75, 0, 0.06);
    p.box(PLINTH, w.x - w.w / 2 - 0.55, w.x + w.w / 2 + 0.55, w.hi + 0.5, 2.78, 0, 0.09);
    if (i === door) { p.pane({ ...w, lo: 1.5 }, -0.2, '#9a5a2c', 2, 0, 0.1); p.box('#9a5a2c', w.x - w.w / 2, w.x + w.w / 2, 0.2, 1.5, -0.24, -0.16); for (const s of [-1, 1]) p.box('#824a24', w.x + s * 0.3 - 0.2, w.x + s * 0.3 + 0.2, 0.4, 1.35, -0.16, -0.13); p.box(DARK, w.x - 0.4, w.x + 0.4, w.hi + 0.08, w.hi + 0.4, 0, 0.12); return; }
    p.pane(w, -0.22, '#dcd8cd', 2, 0, 0.07);
    if (lead) leadRelief(p, w.x, w.hi + 0.12, i);
    else p.box(DARK, w.x - 0.4, w.x + 0.4, w.hi + 0.18, w.hi + 0.5, 0, 0.12);
    p.detail(0.05, () => {
      const n = Math.round(w.w / 0.15);
      for (let k = 1; k < n; k++) { const x = w.x - w.w / 2 + (k * w.w) / n; const m = lead ? IRON : '#2d3431'; p.box(m, x - 0.012, x + 0.012, w.lo, w.hi - (lead ? 0.3 : 0), -0.07, -0.045); if (k % 2) for (const y of [0.35, 0.65]) p.quad(m, [x - 0.05, w.lo + (w.hi - w.lo) * y, -0.04], [x, w.lo + (w.hi - w.lo) * y - 0.09, -0.04], [x + 0.05, w.lo + (w.hi - w.lo) * y, -0.04], [x, w.lo + (w.hi - w.lo) * y + 0.09, -0.04]); }
      p.box('#2d3431', w.x - w.w / 2, w.x + w.w / 2, w.lo + 0.12, w.lo + 0.16, -0.075, -0.03);
    });
  });
  for (const w of up) { window(p, w, -0.22); p.surround(LOWER, w, 0, 0.1, 0.04, 0.02); p.box(LOWER, w.x - 0.86, w.x + 0.86, w.lo - 0.14, w.lo, 0, 0.16); }
  // joints, the ledge over the plinth and short grooved blocks under the balcony line
  for (let x = 0; x < l; x += 0.5) if (free(x + 0.25, 0.5)) { p.box(PLINTH, x, Math.min(l, x + 0.5), 2.95, 3.05, 0, 0.05); if (xs.every((c) => Math.abs(c - x - 0.25) > 0.92)) for (const y of [3.95, 5.1, 6.25]) p.flat('#8d8276', x, Math.min(l, x + 0.5), y, y + 0.03, 0.006); p.box(LOWER, x, Math.min(l, x + 0.5), 6.38, 6.46, 0, 0.05); }
}
/** the two panels known from photographs: men hauling a stone, men at the harvest; joints in parts of the panel's height */
const TEAMS: Array<{ men: Pose[]; bars: Array<[Pt2, Pt2, number]> }> = [
  { men: [{ head: [0.093, 0.851], neck: [0.248, 0.795], hip: [0.348, 0.57], legs: [[[0.331, 0.553], [0.166, 0.387], [0.182, 0.106]], [[0.364, 0.553], [0.43, 0.338], [0.53, 0.046]]], arms: [[[0.225, 0.775], [0.199, 0.675], [0.073, 0.652]]] }, { head: [0.57, 0.927], neck: [0.656, 0.828], hip: [0.702, 0.586], legs: [[[0.679, 0.57], [0.546, 0.371], [0.579, 0.073]], [[0.728, 0.57], [0.778, 0.338], [0.911, 0.046]]], arms: [[[0.745, 0.851], [0.854, 0.768], [0.944, 0.669]], [[0.596, 0.818], [0.497, 0.735], [0.391, 0.828]]] }, { head: [1.265, 0.762], neck: [1.119, 0.719], hip: [0.977, 0.503], legs: [[[0.977, 0.487], [1.175, 0.338], [1.242, 0.056]], [[0.96, 0.47], [0.993, 0.238], [0.944, 0.046]]], arms: [[[1.152, 0.685], [1.258, 0.503], [1.49, 0.387]], [[1.043, 0.795], [0.944, 0.785], [0.993, 0.669]]] }, { head: [1.755, 0.894], neck: [1.887, 0.834], hip: [2.003, 0.669], legs: [[[2.003, 0.652], [1.838, 0.503], [1.821, 0.222]], [[2.02, 0.636], [1.921, 0.454], [1.868, 0.232]]], arms: [[[1.854, 0.795], [1.838, 0.636], [1.722, 0.536]], [[1.97, 0.884], [2.119, 0.96], [2.046, 0.841]]] }], bars: [[[0.265, 0.851], [0.646, 0.874], 0.012], [[1.291, 0.033], [1.656, 0.404], 0.012], [[1.457, 0.596], [1.639, 0.619], 0.03], [[1.54, 0.57], [1.556, 0.338], 0.016], [[1.391, 0.371], [2.02, 0.205], 0.01]] },
  { men: [{ head: [0.527, 0.878], neck: [0.396, 0.823], hip: [0.238, 0.564], legs: [[[0.229, 0.549], [0.152, 0.305], [0.091, 0.037]], [[0.274, 0.518], [0.381, 0.305], [0.351, 0.037]]], arms: [[[0.412, 0.799], [0.463, 0.61], [0.534, 0.442]], [[0.311, 0.899], [0.159, 0.884], [0.244, 0.762]]] }, { head: [1.03, 0.716], neck: [1.165, 0.625], hip: [1.195, 0.402], legs: [[[1.189, 0.381], [1.128, 0.152], [1.387, 0.128]], [[1.174, 0.366], [1.006, 0.32], [0.976, 0.046]]], arms: [[[1.128, 0.604], [1.128, 0.457], [0.982, 0.39]], [[1.244, 0.64], [1.366, 0.671], [1.28, 0.579]]] }, { head: [1.579, 0.93], neck: [1.524, 0.817], hip: [1.54, 0.61], legs: [[[1.54, 0.595], [1.616, 0.457], [1.662, 0.32]], [[1.524, 0.595], [1.53, 0.335], [1.524, 0.046]]], arms: [[[1.555, 0.829], [1.646, 0.747], [1.768, 0.777]]] }, { head: [1.835, 0.61], neck: [1.988, 0.573], hip: [2.058, 0.381], legs: [[[2.058, 0.381], [1.835, 0.341], [1.957, 0.061]], [[2.043, 0.366], [1.805, 0.32], [1.692, 0.055]]], arms: [[[1.976, 0.564], [2.027, 0.451], [1.799, 0.381]]] }], bars: [[[0.372, 0.549], [0.671, 0.061], 0.014], [[1.768, 0.915], [2.027, 0.817], 0.014], [[2.027, 0.817], [1.915, 0.665], 0.018], [[1.28, 0.259], [1.866, 0.381], 0.016], [[0.671, 0.061], [0.869, 0.046], 0.02]] },
];
/** women beside the back door: from, to and both radii in parts of the panel's height, from the middle of its foot */
const WOMEN: Array<Array<[Pt2, Pt2, number, number]>> = [[[[0.026, 0.937], [0.03, 0.906], 0.037, 0.028], [[0.002, 0.953], [-0.012, 0.916], 0.03, 0.023], [[0.012, 0.878], [-0.007, 0.82], 0.021, 0.028], [[-0.044, 0.808], [0.044, 0.813], 0.037, 0.033], [[-0.007, 0.803], [-0.016, 0.691], 0.059, 0.052], [[-0.016, 0.691], [-0.026, 0.574], 0.054, 0.063], [[-0.044, 0.574], [-0.068, 0.105], 0.047, 0.037], [[-0.012, 0.574], [-0.016, 0.293], 0.047, 0.052], [[0.014, 0.574], [0.026, 0.363], 0.033, 0.033], [[-0.049, 0.785], [-0.077, 0.686], 0.026, 0.021], [[-0.077, 0.686], [0.059, 0.714], 0.021, 0.014], [[0.068, 0.803], [0.129, 0.78], 0.021, 0.014], [[0.124, 0.785], [0.101, 0.386], 0.007, 0.007], [[0.044, 0.232], [0.044, 0.194], 0.054, 0.04], [[0.021, 0.274], [0.073, 0.279], 0.033, 0.023], [[0.04, 0.157], [0.021, 0.105], 0.028, 0.037], [[-0.044, 0.054], [0.101, 0.059], 0.042, 0.042]], [[[-0.06, 0.937], [-0.064, 0.906], 0.037, 0.028], [[-0.036, 0.948], [-0.022, 0.911], 0.03, 0.023], [[-0.046, 0.878], [-0.013, 0.82], 0.021, 0.028], [[-0.05, 0.808], [0.053, 0.808], 0.033, 0.037], [[-0.004, 0.803], [-0.013, 0.691], 0.059, 0.052], [[-0.013, 0.691], [-0.004, 0.574], 0.054, 0.063], [[0.034, 0.574], [0.071, 0.105], 0.047, 0.047], [[-0.008, 0.574], [0.025, 0.152], 0.047, 0.052], [[-0.046, 0.574], [-0.022, 0.316], 0.033, 0.033], [[0.057, 0.785], [0.081, 0.667], 0.026, 0.021], [[0.081, 0.667], [-0.027, 0.738], 0.021, 0.014], [[-0.05, 0.785], [-0.093, 0.597], 0.021, 0.014], [[-0.093, 0.597], [-0.088, 0.527], 0.014, 0.019], [[-0.088, 0.78], [0.085, 0.93], 0.009, 0.009], [[0.057, 0.953], [0.104, 0.902], 0.019, 0.019], [[-0.074, 0.265], [-0.069, 0.241], 0.037, 0.03], [[-0.055, 0.199], [-0.027, 0.094], 0.037, 0.04], [[-0.027, 0.087], [-0.093, 0.129], 0.023, 0.016], [[-0.093, 0.129], [-0.078, 0.03], 0.016, 0.014], [[-0.055, 0.18], [0.001, 0.124], 0.016, 0.014]]];
/** lead relief with working men over a basement window */
function leadRelief(p: Part, x: number, y: number, k: number): void {
  const [w, h] = [1.75, 0.8]; const t = TEAMS[k % 2];
  p.box('#a39a8f', x - w / 2 - 0.16, x + w / 2 + 0.16, y, y + h + 0.3, 0, 0.1);
  p.box(LEAD, x - w / 2, x + w / 2, y + 0.13, y + 0.13 + h, 0.09, 0.104);
  stamp(p, `team${k % 2}`, x - w / 2, y + 0.13, 0.102, (q) => q.detail(0.07, () => { for (const m of t.men) man(q, LEAD, m, 0, 0, h, 0); for (const [a, b, r] of t.bars) bas(q, LEAD, [a[0] * h, a[1] * h], [b[0] * h, b[1] * h], r * h, r * h, 0); if (!(k % 2)) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) q.box(LEAD, 1.5 + j * 0.075 - (i % 2) * 0.02, 1.565 + j * 0.075 - (i % 2) * 0.02, 0.02 + i * 0.055, 0.068 + i * 0.055, 0, 0.02); }));
}
/** standing woman in lead beside the back door */
export function leadWoman(p: Part, x: number, y0: number, w: number, h: number, s: 1 | -1): void {
  p.box('#cfc6b7', x - w / 2 - 0.17, x + w / 2 + 0.17, y0 - 0.17, y0 + h + 0.17, 0, 0.1);
  p.box(LEAD, x - w / 2, x + w / 2, y0, y0 + h, 0.09, 0.114);
  p.detail(0.09, () => { WOMEN[s > 0 ? 0 : 1].forEach(([a, b, u, v], i) => { const [e, f]: Pt2[] = [[x + a[0] * h, y0 + a[1] * h], [x + b[0] * h, y0 + b[1] * h]]; bas(p, LEAD, e, f, u * h, v * h, 0.112, 0.5); if (i > 4 && i < 9) for (const k of [-0.6, 0, 0.6]) bas(p, LEAD, [e[0] + k * u * h, e[1]], [f[0] + k * v * h, f[1]], 0.016, 0.02, 0.112 + 0.45 * Math.min(u, v) * h * Math.sqrt(1 - k * k), 0.8); }); });
}

/** seven bays between two corner bays: windows and members from the first floor to the attic */
export function plain(p: Part, l: number, xs: number[], o: { strips?: boolean; eyes?: number[]; hood?: boolean } = {}): void {
  const { strips = true, eyes = [] } = o;
  const row = (w: number, lo: number, hi: number): Win[] => xs.map((x) => ({ x, w, lo, hi }));
  const [f1, f2, f3, f4] = [row(1.35, 8.35, 11.1), row(1.32, 13.5, 15.6), row(1.25, 17.7, 19.65), row(1.12, 21.5, 23.4)];
  const cut = (rows: Win[], w: number, top: number): Win[] => rows.map((r) => ({ ...r, w, hi: top }));
  p.wall(WALL, 0, l, 7.2, 12.5, cut(f1, 1.35, 11.6), 0, 0.24); p.wall(WALL, 0, l, 12.5, 16.7, cut(f2, 1.32, 15.98), 0, 0.24); p.wall(WALL, 0, l, 16.7, 21.3, cut(f3, 1.25, 20.05), 0, 0.24); p.wall(WALL, 0, l, 21.3, 25.0, cut(f4, 1.12, 23.8), 0, 0.24);
  bands(p, WALL, 0, l, 8.0, 12.2, 0, 0.055, 0.62, xs.map((x) => ({ x, w: 1.62, lo: 7.5, hi: 11.72 })), 0.07);
  for (const w of f1) { window(p, w); lintel(p, w.x, 1.35, 11.12, 11.6, 0, true); p.box(TRIM, w.x - 1.0, w.x + 1.0, 11.96, 12.08, 0, 0.24); p.box(TRIM, w.x - 0.9, w.x + 0.9, 11.72, 11.84, 0, 0.09); p.detail(0.05, () => p.dentils(TRIM, w.x - 0.9, w.x + 0.9, 11.84, 11.96, 0, 0.17, 0.13)); p.surround(TRIM, { ...w, hi: 11.6 }, 0, 0.1, 0.07, 0.02); }
  for (const w of f2) { window(p, w); lintel(p, w.x, 1.32, 15.65, 15.98); sill(p, w.x, 1.32, w.lo); if (o.hood !== false) { p.box(TRIM, w.x - 0.95, w.x + 0.95, 16.4, 16.52, 0, 0.3); p.box(TRIM, w.x - 0.82, w.x + 0.82, 16.26, 16.4, 0, 0.16); } p.box(WALL, w.x - 0.78, w.x + 0.78, 16.0, 16.26, 0, 0.04); for (const s of [-1, 1]) p.box(WALL, w.x + s * 0.72 - 0.06, w.x + s * 0.72 + 0.06, 13.5, 16.0, 0, 0.04); }
  for (const w of f3) { window(p, w); lintel(p, w.x, 1.25, 19.72, 20.05); sill(p, w.x, 1.25, w.lo); for (const s of [-1, 1]) p.box(WALL, w.x + s * 0.69 - 0.06, w.x + s * 0.69 + 0.06, 17.7, 20.1, 0, 0.04); }
  for (const w of f4) { window(p, w); lintel(p, w.x, 1.12, 23.48, 23.8); }
  const d = xs.length > 1 ? xs[1] - xs[0] : l;
  // consoles in threes under the gallery; grooved strips and small blocks above
  for (let i = 0; i <= xs.length; i++) {
    const c = xs[0] + (i - 0.5) * d;
    for (const k of [-1, 0, 1]) { const x = c + k * d * 0.32; if (x < 0.3 || x > l - 0.3) continue; stamp(p, `console${k === 0}`, x, 0, 0, (q) => { q.box(TRIM, -0.17, 0.17, 20.3, 20.92, 0, 0.42); q.box(TRIM, -0.14, 0.14, k ? 19.95 : 20.05, 20.3, 0, 0.24); q.box(TRIM, -0.1, 0.1, k ? 19.8 : 19.9, 20.05, 0, 0.12); }); }
    if (strips && c > 0.35 && c < l - 0.35) { flutes(p, TRIM, c, 0.56, 21.9, 24.2, 0, 0.14); p.box(TRIM, c - 0.34, c + 0.34, 24.2, 24.34, 0, 0.2); }
    if (c > 0.4 && c < l - 0.4) p.box(TRIM, c - 0.36, c + 0.36, 25.1, 25.26, 0.2, 0.5);
  }
  p.box(TRIM, 0, l, 24.36, 24.5, 0, 0.1);
  p.detail(0.05, () => { p.dentils(TRIM, 0, l, 25.06, 25.2, 0.1, 0.26, 0.17); p.dentils(TRIM, 0, l, 20.72, 20.9, 0, 0.16, 0.24); });
  // gallery with its rail
  p.box(TRIM, 0, l, 20.92, 21.28, 0, 0.72); p.railing(GREEN, 0, l, 21.28, 0.95, 0.66, 0.14, 0.022);
  p.detail(0.06, () => {
    for (const x of xs) for (const s of [-1, 1]) { const c = x + s * d * 0.24; p.arc(PALE, c, 21.75, 0.18, 0.24, 0.65, 0.69, 0, Math.PI * 2, 12); }
    for (let i = 0; i <= xs.length; i++) { const c = Math.min(l - 0.35, Math.max(0.35, xs[0] + (i - 0.5) * d)); p.arc(GOLD, c, 21.78, 0.1, 0.17, 0.66, 0.71, 0, Math.PI * 2, 12); p.box(GOLD, c - 0.05, c + 0.05, 21.45, 22.05, 0.67, 0.7); if (i < xs.length) for (let k = 1; k < 9; k++) { const t = k / 9; const x = c + t * d; if (x < l - 0.2) p.ball(GOLD, [x, 22.0 - 1.1 * t * (1 - t), 0.7], 0.045, 5); } }
  });
  p.box(WALL, 0, l, 25.0, 27.8, -0.45, -0.02, true); p.box(TRIM, 0, l, 27.8, 27.95, -0.5, 0.08, true);
  for (const x of eyes) eye(p, x, 26.95, -0.02);
}

/** corner bay of three windows behind two pairs of columns; `arch`: curved cornice on caryatids (Stubenring), otherwise an oval window in a gable */
export function risalit(p: Part, l: number, arch: boolean, door = -1): void {
  const c = l / 2;
  const xs = [c - 3.2, c, c + 3.2];
  base(p, l, xs, { door });
  const R = 4.35;
  const f1 = xs.map((x): Win => ({ x, w: 1.4, lo: 7.9, hi: 11.1 }));
  p.wall(WALL, 0, l, 7.2, 12.5, f1.map((w) => ({ ...w, hi: 11.6 })), 0, 0.24);
  bands(p, WALL, 0, l, 8.0, 12.2, 0, 0.055, 0.62, xs.map((x) => ({ x, w: 1.66, lo: 7.5, hi: 11.72 })), 0.07);
  for (const w of f1) { window(p, w); lintel(p, w.x, 1.4, 11.12, 11.6, 0, true); p.surround(TRIM, { ...w, hi: 11.6 }, 0, 0.1, 0.07, 0.02); }
  // piers, and the recess with the two middle floors
  const back = -0.5;
  for (const [a, b] of [[0, c - R], [c + R, l]]) { p.flat(WALL, a, b, 12.5, 21.0, 0); bands(p, WALL, a, b, 13.9, 20.2, 0, 0.06, 0.63, [], 0.08); p.box(TRIM, a, b, 12.7, 13.75, 0, 0.09); p.box(TRIM, a, b, 20.25, 20.5, 0, 0.12); p.box(TRIM, a - 0, b, 20.5, 20.95, 0, 0.2); }
  for (const s of [-1, 1]) { const x = c + s * R; p.quad(WALL, ...(s < 0 ? [[x, 12.5, 0], [x, 12.5, back], [x, 21, back], [x, 21, 0]] : [[x, 12.5, back], [x, 12.5, 0], [x, 21, 0], [x, 21, back]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]], 0.88); }
  const [f2, f3] = [xs.map((x): Win => ({ x, w: 1.25, lo: 13.2, hi: 15.6 })), xs.map((x): Win => ({ x, w: 1.25, lo: 17.45, hi: 19.65 }))];
  p.wall(WALL, c - R, c + R, 12.5, 16.6, f2.map((w) => ({ ...w, hi: 15.98 })), back, 0.2); p.wall(WALL, c - R, c + R, 16.6, 21.0, f3.map((w) => ({ ...w, hi: 20.05 })), back, 0.2);
  for (const w of [...f2, ...f3]) { window(p, w, back - 0.2); lintel(p, w.x, 1.25, w.hi + 0.06, w.hi + 0.4, back); }
  p.detail(0.05, () => p.dentils(TRIM, c - R, c + R, 20.45, 20.7, back, back + 0.2, 0.26));
  p.quad(WALL, [c - R, 20.95, back], [c + R, 20.95, back], [c + R, 20.95, 0], [c - R, 20.95, 0], 0.6);
  // parapet with iron panels, columns in pairs with their own entablature
  for (const [a, b] of [[c - R, c - 3.95], [c - 2.45, c - 0.75], [c + 0.75, c + 2.45], [c + 3.95, c + R]]) p.box(TRIM, a, b, 12.7, 13.75, back, 0.12);
  for (const x of xs) { panel(p, x, 1.4, 12.75, 0.95, 0.02, true); p.box(TRIM, x - 0.75, x + 0.75, 12.5, 12.75, back, 0.05); }
  for (const s of [-1, 1]) {
    const m = c + s * 1.6;
    for (const k of [-1, 1]) ionic(p, '#bdb09f', m + k * 0.4, -0.12, 13.75, 19.2, 0.31);
    p.box(TRIM, m - 0.85, m + 0.85, 19.2, 19.5, back, 0.2); p.box(TRIM, m - 0.8, m + 0.8, 19.5, 20.25, back, 0.14); p.box(TRIM, m - 0.9, m + 0.9, 20.25, 20.5, back, 0.24); p.box(TRIM, m - 0.82, m + 0.82, 20.5, 20.95, back, 0.18);
  }
  // bowed balconies
  for (const x of xs) stamp(p, 'bow', x, 0, back, (q) => { bowl(q, TRIM, [[0.35, 0.2, 16.65], [0.75, 0.62, 17.05], [0.84, 0.74, 17.15], [0.84, 0.74, 17.32]]); railing(q, IRON, bow(0.8, 0.7), 17.32, 0.95, 0.13, 0.02); railing(q, GOLD, bow(0.81, 0.71), 17.85, 0.14, 0.13, 0.035); });
  // third floor
  const f4 = xs.map((x): Win => ({ x, w: 1.1, lo: 21.75, hi: 23.4 }));
  p.wall(WALL, 0, l, 21.0, 25.0, f4.map((w) => ({ ...w, hi: 23.8 })), 0, 0.24);
  for (const w of f4) { window(p, w); lintel(p, w.x, 1.1, 23.48, 23.8); p.railing(GREEN, w.x - 0.95, w.x + 0.95, 21.42, 0.36, 0.16, 0.14, 0.02); p.detail(0.05, () => { for (const k of [-0.6, 0, 0.6]) p.ball(GOLD, [w.x + k, 21.6, 0.17], 0.05, 6); }); }
  for (const [a, b] of [[0, c - R], [c + R, l]]) { p.box(WALL, a, b, 21.3, 24.3, 0, 0.16); p.box(TRIM, a, b, 24.3, 24.5, 0, 0.24); }
  if (arch) crown(p, l, c, R); else gable(p, l, c);
}
/** third floor and attic towards the square */
function gable(p: Part, l: number, c: number): void {
  for (const s of [-1, 1]) for (const k of [-1, 1]) {
    const x = c + s * 1.6 + k * 0.42;
    flutes(p, TRIM, x, 0.52, 21.8, 23.6, 0, 0.2); p.box(TRIM, x - 0.28, x + 0.28, 23.6, 24.5, 0, 0.32); p.detail(0.05, () => { const o = spiral(x, 24.05, 0.2, 0.25, 1.4); strip(p, TRIM, o, o.map(() => 0.05), 0.32, 0.03); p.arc(TRIM, x, 23.7, 0.02, 0.08, 0.32, 0.36, 0, Math.PI * 2, 8); });
  }
  for (const s of [-1, 1]) p.box(TRIM, c + s * 1.6 - 0.85, c + s * 1.6 + 0.85, 24.5, 24.75, 0, 0.42);
  p.box(TRIM, c - 2.5, c + 2.5, 24.75, 25.0, 0, 0.36);
  p.detail(0.05, () => p.dentils(TRIM, 0, l, 25.06, 25.2, 0.1, 0.26, 0.17));
  p.box(WALL, 0, l, 25.0, 28.1, -0.5, 0, true); p.box(TRIM, 0, l, 28.1, 28.26, -0.55, 0.1, true);
  for (const s of [-1, 1]) eye(p, c + s * 3.75, 27.15, 0.0);
  // round gable
  const y = 28.0;
  p.arc(WALL, c, y, 0.005, 2.4, -0.6, 0.16, 0, Math.PI, 26); p.box(WALL, c - 2.4, c + 2.4, 26.1, y, 0, 0.16);
  p.arc(TRIM, c, y, 2.2, 2.52, -0.65, 0.34, 0, Math.PI, 26); p.arc(TRIM, c, y, 2.52, 2.66, -0.65, 0.46, 0, Math.PI, 26);
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [c + 2.2, c + 3.1] : [c - 3.1, c - 2.2]; p.box(TRIM, a, b, y - 0.1, y + 0.1, -0.6, 0.34); p.box(TRIM, a, b, y + 0.1, y + 0.24, -0.6, 0.46); p.box(WALL, s > 0 ? a : b - 0.45, s > 0 ? a + 0.45 : b, 26.1, y - 0.1, 0, 0.2); }
  p.box(TRIM, c - 0.28, c + 0.28, y + 1.35, y + 2.4, 0.16, 0.42);
  const ell = (a: number, b: number): Pt2[] => Array.from({ length: 28 }, (_, i) => [c + Math.cos((i * Math.PI) / 14) * a, 28.05 + Math.sin((i * Math.PI) / 14) * b]);
  shape(p, TRIM, ell(1.22, 0.92), 0.24); shape(p, '#8d867a', ell(1.02, 0.74), 0.245); shape(p, 'sky#5a7086', ell(0.94, 0.67), 0.25);
  const o = ell(1.22, 0.92); o.forEach((a, i) => { const b = o[(i + 1) % 28]; p.quad(TRIM, [...a, 0.16], [...b, 0.16], [...b, 0.24], [...a, 0.24], 0.85); });
  for (const [k, h] of [[-0.45, 0.58], [0, 0.66], [0.45, 0.58]]) p.box(SASH, c + k - 0.025, c + k + 0.025, 28.05 - h, 28.05 + h, 0.25, 0.28);
  for (const [k, w] of [[-0.25, 0.86], [0.2, 0.88]]) p.box(SASH, c - w, c + w, 28.05 + k - 0.025, 28.05 + k + 0.025, 0.25, 0.28);
  p.detail(0.08, () => { carve(p, TRIM, [...garland(c, 28.1, 1.68, 0.26, 0.13, -0.35, 1.35, 9), ...garland(c, 28.1, 1.68, 0.26, 0.13, Math.PI - 1.35, Math.PI + 0.35, 9)]); p.ball(TRIM, [c, 26.75, 0.2], [0.36, 0.24, 0.14], 8); for (const s of [-1, 1]) p.ball(TRIM, [c + s * 0.36, 26.95, 0.2], [0.18, 0.2, 0.1], 7); });
}
/** curved cornice on two pairs of women, towards the Ring */
function crown(p: Part, l: number, c: number, R: number): void {
  const B = 2.75;
  // height of the cornice over its level at the ends
  const rise = (x: number): number => { const t = Math.abs(x - c); return t < B ? 1.05 + 0.75 * (1 - (t / B) ** 2) : t < R + 0.2 ? 1.05 * (0.5 + 0.5 * Math.cos((Math.PI * (t - B)) / (R + 0.2 - B))) : 0; };
  const xs = Array.from({ length: 45 }, (_, i) => (i * l) / 44);
  const prof: Pt2[] = [[0.0, 24.85], [0.14, 24.95], [0.2, 25.2], [0.56, 25.36], [0.66, 25.6], [0.78, 25.7], [0.78, 25.88], [0, 26.0]];
  for (let i = 0; i < 44; i++) {
    const [a, b] = [xs[i], xs[i + 1]]; const [u, v] = [rise(a), rise(b)];
    for (let k = 0; k + 1 < prof.length; k++) p.quad(TRIM, [a, prof[k][1] + u, prof[k][0]], [b, prof[k][1] + v, prof[k][0]], [b, prof[k + 1][1] + v, prof[k + 1][0]], [a, prof[k + 1][1] + u, prof[k + 1][0]]);
    p.quad(WALL, [a, 25.0, 0], [b, 25.0, 0], [b, 25.0 + v, 0], [a, 25.0 + u, 0]);
    // attic above it
    p.quad(WALL, [a, 25.9 + u, 0], [b, 25.9 + v, 0], [b, 28.45, 0], [a, 28.45, 0]);
  }
  for (const s of [-1, 1]) {
    const m = c + s * 1.6;
    p.box(TRIM, m - 0.85, m + 0.85, 21.3, 21.75, 0, 0.42);
    for (const k of [-1, 1]) stamp(p, `kary${k}`, m + k * 0.38, 21.75, 0.24, (q) => caryatid(q, '#b5a896', 0, 0, 0, 2.55, 0, k as 1 | -1));
    p.box(TRIM, m - 0.85, m + 0.85, 24.36, 24.5, 0, 0.5); p.box(TRIM, m - 0.8, m + 0.8, 24.5, 24.8, 0, 0.42); p.detail(0.05, () => p.dentils(TRIM, m - 0.8, m + 0.8, 24.66, 24.8, 0.42, 0.5, 0.12));
    // shell and trophies under the falling curve
    p.detail(0.08, () => { for (let i = 0; i < 7; i++) { const t = 0.15 + i * 0.21; const o: Pt2[] = [[c + s * 2.7, 24.55], [c + s * (2.7 + Math.cos(t) * 0.6), 24.55 + Math.sin(t) * 0.55], [c + s * (2.7 + Math.cos(t) * 1.15), 24.55 + Math.sin(t) * 0.95]]; strip(p, TRIM, o, [0.05, 0.1, 0.15], 0, 0.07); } });
  }
  // block over the figures with a panel, its middle hollow
  p.box(TRIM, c - 2.45, c + 2.45, 24.8, 25.55, 0, 0.36); p.box(TRIM, c - 0.75, c + 0.75, 24.36, 24.8, 0, 0.3);
  shape(p, TRIM, [[c - 2.45, 25.55], [c + 2.45, 25.55], ...Array.from({ length: 9 }, (_, i): Pt2 => { const x = c + 2.45 - (i * 4.9) / 8; return [x, 24.92 + rise(x)]; })], 0.36);
  p.flat('#b9b1a2', c - 2.1, c + 2.1, 25.5, 25.56, 0.365); for (const s of [-1, 1]) p.flat('#b9b1a2', c + s * 2.1 - 0.03, c + s * 2.1 + 0.03, 25.0, 25.56, 0.365);
  // attic with festoons, step for the seated group and the golden globe
  p.box(WALL, 0, l, 25.0, 28.45, -0.5, -0.02, true); p.box(TRIM, 0, l, 28.45, 28.62, -0.55, 0.12, true);
  p.box(TRIM, c - 2.6, c + 2.6, 28.62, 28.8, -0.5, 0.36); p.ball(GOLD, [c, 29.32, 0], 0.52, 14);
  p.detail(0.08, () => { for (const s of [-1, 1]) { festoon(p, TRIM, s > 0 ? c + 0.9 : c - 2.9, s > 0 ? c + 2.9 : c - 0.9, 28.5, 0.16, 0.42, 0.16); p.limb(TRIM, [c + s * 2.95, 28.55, 0.2], [c + s * 2.95, 27.65, 0.18], 0.17, 0.05, 7); } });
}
/** canted corner: door windows with balconies over one another, the double eagle and an inscription */
export function chamfer(p: Part, l: number): void {
  const c = l / 2;
  cutWall(p, (y) => (y < 2.95 ? PLINTH : LOWER), 0, l, -0.6, 7.2, [{ x: c, w: 1.35, lo: 3.95, hi: 6.2 }], 0.26, 0, [2.95]); window(p, { x: c, w: 1.35, lo: 3.95, hi: 6.2 }, -0.22);
  p.box(PLINTH, 0, l, 2.95, 3.05, 0, 0.05); p.box(LOWER, c - 0.85, c + 0.85, 3.8, 3.95, 0, 0.16);
  const rows: Array<[number, number, number, number]> = [[7.2, 12.5, 7.9, 11.1], [12.5, 21.0, 17.4, 19.65], [21.0, 25.0, 21.3, 23.4]];
  rows.forEach(([a, b, lo, hi], i) => { const w = { x: c, w: 1.4, lo, hi }; p.wall(WALL, 0, l, a, b, [{ ...w, hi: hi + 0.42 }], 0, 0.24); window(p, w); lintel(p, c, 1.4, hi + 0.06, hi + 0.42, 0, i === 0); });
  bands(p, WALL, 0, l, 8.0, 12.2, 0, 0.055, 0.62, [{ x: c, w: 1.66, lo: 7.5, hi: 11.72 }], 0.07); bands(p, WALL, 0, l, 13.9, 20.2, 0, 0.06, 0.63, [{ x: c, w: 1.9, lo: 12.5, hi: 20.3 }], 0.08);
  p.box(TRIM, c - 1.1, c + 1.1, 12.05, 12.3, 0, 0.2);
  // inscription, eagle and bowed balcony
  p.box(TRIM, c - 0.85, c + 0.85, 13.3, 16.0, 0, 0.12); p.box('#d9d3c6', c - 0.55, c + 0.55, 13.7, 15.4, 0.12, 0.17); p.detail(0.05, () => { for (let i = 0; i < 6; i++) p.box(GOLD, c - 0.36 + 0.05 * (i % 3), c + 0.36 - 0.05 * (i % 2), 15.1 - i * 0.2, 15.17 - i * 0.2, 0.17, 0.176); });
  p.detail(0.08, () => { carve(p, TRIM, cartouche(c, 16.25, 0.2, 0.7, 0.8)); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const t = -0.3 + i * 0.32; const o: Pt2[] = [[c + s * 0.35, 16.35], [c + s * (0.35 + Math.cos(t) * 0.35), 16.35 + Math.sin(t) * 0.3], [c + s * (0.35 + Math.cos(t) * 0.62), 16.3 + Math.sin(t) * 0.55]]; strip(p, TRIM, o, [0.1, 0.12, 0.05], 0.1, 0.09); } });
  p.box(TRIM, c - 0.2, c + 0.2, 16.6, 16.95, 0, 0.3);
  stamp(p, 'bow', c, 0, 0, (q) => { bowl(q, TRIM, [[0.35, 0.2, 16.65], [0.75, 0.62, 17.05], [0.84, 0.74, 17.15], [0.84, 0.74, 17.32]]); railing(q, IRON, bow(0.8, 0.7), 17.32, 0.95, 0.13, 0.02); railing(q, GOLD, bow(0.81, 0.71), 17.85, 0.14, 0.13, 0.035); });
  for (const s of [-1, 1]) for (const k of [0.95, 1.4]) p.box(TRIM, c + s * k - 0.15, c + s * k + 0.15, 20.0, 20.92, 0, 0.45);
  p.box(TRIM, -0.1, l + 0.1, 20.92, 21.28, 0, 0.72); p.railing(GREEN, -0.05, l + 0.05, 21.28, 0.95, 0.66, 0.14, 0.022); p.detail(0.06, () => { for (const s of [-1, 1]) p.arc(GOLD, c + s * 1.15, 21.76, 0.08, 0.24, 0.66, 0.71, 0, Math.PI * 2, 14); for (let k = 0; k < 9; k++) p.ball(GOLD, [c - 0.8 + k * 0.2, 21.9 - 0.02 * (16 - (k - 4) ** 2), 0.7], 0.05, 5); });
  p.detail(0.05, () => p.dentils(TRIM, 0, l, 25.06, 25.2, 0.1, 0.26, 0.17));
  // attic with a hollow line between two blocks
  p.box(WALL, 0, l, 25.0, 26.9, -0.4, -0.02, true); for (const s of [-1, 1]) { p.box(WALL, s < 0 ? -0.1 : l - 0.55, s < 0 ? 0.55 : l + 0.1, 26.9, 28.4, -0.5, 0.02, true); }
  p.box(TRIM, c - 0.55, c + 0.55, 26.9, 27.3, -0.4, 0.04, true);
}
/** the ship of commerce over the middle of the Ring front: hull, golden stem, oars, waves; the children beside it are figures of their own */
export function ship(p: Part, x: number, y: number): void {
  p.box(TRIM, x - 1.9, x + 1.9, y - 0.35, y - 0.2, -0.05, 0.4); p.box(GOLD, x - 1.75, x + 1.75, y - 0.2, y - 0.04, 0, 0.44);
  p.detail(0.06, () => { for (let i = 0; i < 14; i++) { const o = spiral(x - 1.6 + i * 0.246, y + 0.06, 0.09, 0, 1); strip(p, GOLD, o, o.map(() => 0.05), 0.38, 0.05); } });
  // hull of seven ribs, broad above
  const rib = (t: number): Array<[number, number, number]> => Array.from({ length: 9 }, (_, i) => { const a = -1 + i * 0.25; const w = 0.35 + 0.85 * Math.sin(t * 1.9); return [x + a * w, y + t * 1.75, 0.1 + (1 - a * a) * (0.35 + 0.45 * t)]; });
  p.curve(() => { for (let k = 0; k < 7; k++) { const [a, b] = [rib(k / 7), rib((k + 1) / 7)]; for (let i = 0; i < 8; i++) p.quad('#dcd7cb', a[i], a[i + 1], b[i + 1], b[i]); } });
  for (let k = 0; k < 7; k++) { const f = (t: number): [number, number, number] => [x, y + t * 2.1, 0.5 + 0.5 * t + 0.12]; p.limb(GOLD, f(k / 7), f((k + 1) / 7), 0.12, 0.13, 7); }
  const top = rib(1); for (let i = 0; i < 8; i++) p.limb(GOLD, top[i], top[i + 1], 0.06, 0.06, 6);
  mask(p, GOLD, x, y + 2.35, 1.0, 0.5); p.ball(GOLD, [x, y + 2.35, 0.95], [0.22, 0.3, 0.2], 9); p.box(GOLD, x - 0.16, x + 0.16, y + 2.6, y + 2.85, 0.8, 1.1);
  for (const s of [-1, 1]) {
    p.limb(TRIM, [x + s * 0.7, y + 1.3, 0.5], [x + s * 1.35, y + 0.35, 0.3], 0.05, 0.05, 5); p.prism(TRIM, [[x + s * 1.2, y + 0.65], [x + s * 1.75, y + 0.2], [x + s * 1.65, y + 0.02], [x + s * 1.0, y + 0.02]].sort((a, b) => Math.atan2(a[1] - y - 0.25, a[0] - x - s * 1.4) - Math.atan2(b[1] - y - 0.25, b[0] - x - s * 1.4)) as Pt2[], 0.22, 0.34);
    p.box(TRIM, x + s * 3.05 - 0.85, x + s * 3.05 + 0.85, y - 0.3, y - 0.1, -0.05, 0.4);
    p.detail(0.08, () => { festoon(p, TRIM, s > 0 ? x + 0.95 : x - 2.3, s > 0 ? x + 2.3 : x - 0.95, y + 1.35, 0.4, 0.45, 0.16); festoon(p, TRIM, s > 0 ? x + 2.4 : x - 3.9, s > 0 ? x + 3.9 : x - 2.4, y + 1.05, 0.3, 0.6, 0.16); p.limb(TRIM, [x + s * 3.95, y + 1.1, 0.3], [x + s * 3.95, y + 0.1, 0.28], 0.16, 0.05, 7); });
  }
}
/** main door on the Ring: columns before a hollow, clock window, inscribed stone on the balcony; plane z = 0 is the front of the porch, `back` the wall */
export function porch(p: Part, l: number, back: number): void {
  const c = l / 2;
  const ROSE = '#a8988f';
  p.box('#5c5653', 0, 2.55, 0.15, 0.62, back, 0.1); p.box('#5c5653', l - 2.55, l, 0.15, 0.62, back, 0.1); p.box('#8b857d', 2.55, l - 2.55, -0.4, 0.3, back - 0.3, 0.05);
  for (const s of [-1, 1]) for (const k of [2.95, 1.95]) { const x = c + s * k; p.box(TRIM, x - 0.42, x + 0.42, 0.62, 0.78, -0.75, 0.05); p.lathe('#b3a59b', [[0.36, 0.78], [0.37, 1.0], [0.3, 5.05], [0.33, 5.1], [0.31, 5.2], [0.41, 5.38]], x, -0.37, 16); p.detail(0.05, () => { for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.35; p.quad('#7f746c', [x + Math.sin(a - 0.05) * 0.375, 1.02, -0.37 + Math.cos(a - 0.05) * 0.375], [x + Math.sin(a + 0.05) * 0.375, 1.02, -0.37 + Math.cos(a + 0.05) * 0.375], [x + Math.sin(a + 0.05) * 0.31, 5.0, -0.37 + Math.cos(a + 0.05) * 0.31], [x + Math.sin(a - 0.05) * 0.31, 5.0, -0.37 + Math.cos(a - 0.05) * 0.31]); } }); p.box(TRIM, x - 0.42, x + 0.42, 5.38, 5.55, -0.8, 0.05); }
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [c + 1.5, l] : [0, c - 1.5]; p.box(TRIM, a, b, 5.55, 6.3, back, 0); p.box(TRIM, a, b, 6.3, 6.42, back, 0.08); p.box(TRIM, a, b, 6.42, 7.05, back, 0.02); p.detail(0.05, () => { p.dentils(TRIM, a, b, 6.2, 6.3, 0, 0.06, 0.11); for (const k of [2.95, 1.95]) flutes(p, TRIM, c + s * k, 0.36, 6.5, 7.0, 0.02, 0.1); }); }
  p.box(TRIM, -0.15, l + 0.15, 7.05, 7.2, back, 0.3); p.box('#bdb5a8', -0.3, l + 0.3, 7.2, 7.5, back, 0.45);
  p.detail(0.06, () => { for (const x of [c - 0.95, c, c + 0.95]) { p.quad('#8d8378', [x, 7.04, back + 0.2], [x + 0.4, 7.04, back / 2], [x, 7.04, -0.15], [x - 0.4, 7.04, back / 2]); } });
  // wall behind the columns, the door in it
  const d: Win = { x: c, w: 3.3, lo: 0.3, hi: 5.15 };
  p.on([0, back], [l, back], (q) => {
    q.wall(ROSE, 0, l, 0.2, 7.05, [d], 0, 0.3);
    q.box('#3c3834', c - 1.65, c + 1.65, 4.85, 5.15, -0.3, 0.05); q.detail(0.04, () => { for (let i = 0; i < 22; i++) q.box('#5d564f', c - 1.58 + i * 0.146, c - 1.5 + i * 0.146, 4.9, 5.1, 0.05, 0.07); });
    // Mercury on the keystone
    q.prism(TRIM, [[c - 0.45, 5.2], [c + 0.45, 5.2], [c + 0.72, 6.95], [c - 0.72, 6.95]], 0, 0.16); mask(q, '#5b504a', c, 6.15, 0.2, 0.85); q.lathe('#5b504a', [[0.42, 6.35], [0.44, 6.45], [0.3, 6.7], [0.02, 6.8]], c, 0.22, 12); for (const s of [-1, 1]) q.ball('#5b504a', [c + s * 0.4, 6.6, 0.22], [0.09, 0.2, 0.07], 7);
    const [z, xs] = [-0.24, [c - 1.65, c - 1.5, c - 0.95, c, c + 0.95, c + 1.5, c + 1.65]];
    const G = '#2f6351';
    q.pane({ x: c, w: 3.3, lo: 3.7, hi: 4.85 }, z, G, 1, 0, 0.08); q.pane({ x: c - 1.3, w: 0.7, lo: 0.5, hi: 3.2 }, z, G, 1, 0, 0.06); q.pane({ x: c + 1.3, w: 0.7, lo: 0.5, hi: 3.2 }, z, G, 1, 0, 0.06);
    q.pane({ x: c - 0.48, w: 0.94, lo: 0.9, hi: 3.2 }, z, G, 1, 0, 0.07); q.pane({ x: c + 0.48, w: 0.94, lo: 0.6, hi: 3.2 }, z, '#6e4326', 1, 0, 0.12); q.box(G, c - 0.95, c, 0.3, 0.9, z, z + 0.07);
    for (const x of xs) q.box(G, x - 0.045, x + 0.045, 0.3, 4.85, z, z + 0.12); for (const y of [0.5, 3.24, 3.7]) q.box(G, c - 1.65, c + 1.65, y - 0.06, y + 0.06, z, z + 0.16);
    q.box('#3d352b', c - 1.65, c + 1.65, 3.3, 3.64, z, z + 0.03); q.detail(0.05, () => { for (const s of [-1, 1]) { rosette(q, '#8a7a52', c + s * 1.22, 3.47, z + 0.05, 0.17); for (let i = 0; i < 4; i++) rosette(q, '#8a7a52', c + s * (0.32 + i * 0.17), 3.47, z + 0.04, 0.075); } lattice(q, '#4a4034', c - 0.92, c - 0.04, 0.95, 3.15, z + 0.02, 4); });
    q.box('#c4b27c', c - 0.2, c + 0.2, 3.32, 3.62, z + 0.03, z + 0.09); q.text('#3a3428', '10', c + 0.06, 3.44, 0.1, z + 0.09, 0.01);
    q.detail(0.03, () => { for (const s of [-1, 1]) for (const [y0, y1] of [[0.6, 3.15], [3.8, 4.8]]) for (let y = y0 + 0.13; y < y1 - 0.1; y += 0.24) for (const k of [-1, 1]) { const o = spiral(c + s * 1.225 + k * 0.12, y, 0.1, k > 0 ? 0.5 : 0, k * 1.2, 12); strip(q, G, o, o.map(() => 0.03), z + 0.03, 0.03); } });
    // green glass clock
    const y = 4.28;
    q.arc('#17402c', c, y, 0.005, 0.44, z + 0.05, z + 0.12, 0, Math.PI * 2, 28); q.arc(G, c, y, 0.43, 0.49, z + 0.05, z + 0.17, 0, Math.PI * 2, 28); q.arc('#93a3a8', c, y, 0.005, 0.2, z + 0.12, z + 0.125, 0, Math.PI * 2, 18);
    q.detail(0.05, () => { for (let i = 0; i < 12; i++) q.arc('glow#4fae6c', c + Math.sin((i * Math.PI) / 6) * 0.33, y + Math.cos((i * Math.PI) / 6) * 0.33, 0.005, 0.06, z + 0.12, z + 0.135, 0, Math.PI * 2, 9); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 4; strip(q, G, [[c + Math.cos(a) * 0.48, y + Math.sin(a) * 0.48], [c + Math.cos(a) * 0.62, y + Math.sin(a) * 0.56]], [0.03, 0.03], z + 0.05, 0.04); } });
    strip(q, '#1e2623', [[c - 0.02, y - 0.05], [c - 0.2, y - 0.16]], [0.05, 0.02], z + 0.14, 0.02); strip(q, '#1e2623', [[c, y - 0.06], [c + 0.13, y + 0.25]], [0.04, 0.015], z + 0.16, 0.02);
  });
  // stone with the name, pedestals for the bronzes
  p.box('#bdb5a8', -0.1, l + 0.1, 7.5, 7.66, 0.0, 0.36);
  const o: Pt2[] = [[c - 1.95, 7.66], [c + 1.95, 7.66], [c + 1.95, 8.55], ...Array.from({ length: 9 }, (_, i): Pt2 => { const a = 1 - i * 0.25; return [c + a * 1.5, 8.62 + 0.3 * (1 - a * a)]; }), [c - 1.95, 8.55]];
  p.prism('#c9c2b6', o, 0.05, 0.3); p.text('#3b3733', 'KAMMER', c, 8.42, 0.17, 0.3, 0.012); p.text('#3b3733', 'DER', c, 8.28, 0.08, 0.3, 0.012); p.text('#3b3733', 'GEWERBLICHEN WIRTSCHAFT', c, 8.07, 0.14, 0.3, 0.012); p.text('#3b3733', 'FÜR', c, 7.94, 0.08, 0.3, 0.012); p.text('#3b3733', 'WIEN', c, 7.74, 0.15, 0.3, 0.012);
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [l - 0.35, l + 0.1] : [-0.1, 0.35]; p.box('#bdb5a8', a, b, 7.66, 8.6, -0.2, 0.36); p.box('#bdb5a8', s > 0 ? l : -0.1, s > 0 ? l + 0.1 : 0, 7.5, 8.45, back, 0.3); }
}
/** back door in the Biberstraße between two lead reliefs, under a cornice on grooved blocks */
export function backDoor(p: Part, x: number): Win {
  const w: Win = { x, w: 2.2, lo: 0.25, hi: 5.0 };
  const G = '#2f6351';
  for (const s of [-1, 1]) { p.box('#cfc6b7', x + s * 1.3 - 0.2, x + s * 1.3 + 0.2, 2.3, 5.4, 0, 0.12); p.box(PLINTH, x + s * 1.75 - 0.65, x + s * 1.75 + 0.65, 0, 2.3, 0, 0.16); leadWoman(p, x + s * 1.95, 2.55, 0.72, 2.55, s as 1 | -1); }
  p.box('#cfc6b7', x - 2.5, x + 2.5, 5.0, 5.4, 0, 0.14); p.box('#cfc6b7', x - 2.5, x + 2.5, 5.4, 6.55, 0, 0.1); p.box('#cfc6b7', x - 2.6, x + 2.6, 5.4, 5.5, 0, 0.2);
  for (let i = 0; i < 6; i++) { const c = x - 2.1 + i * 0.84; flutes(p, '#d6cebf', c, 0.36, 5.75, 6.45, 0.1, 0.08); p.box('#d6cebf', c - 0.2, c + 0.2, 6.55, 6.72, 0, 0.5); }
  p.box('#d6cebf', x - 2.7, x + 2.7, 6.72, 6.9, 0, 0.7); p.box('#d6cebf', x - 2.8, x + 2.8, 6.9, 7.08, 0, 0.82);
  const z = -0.3;
  p.pane({ ...w, lo: 3.5 }, z, G, 1, 0, 0.1); p.pane({ ...w, lo: 1.25, hi: 3.4 }, z, G, 2, 0, 0.1); p.box(G, x - 1.1, x + 1.1, 0.25, 1.25, z, z + 0.08); p.box(G, x - 1.1, x + 1.1, 3.38, 3.52, z, z + 0.18); p.box(G, x - 0.05, x + 0.05, 0.25, 3.4, z, z + 0.14);
  for (const s of [-1, 1]) { p.box(G, x + s * 1.02 - 0.08, x + s * 1.02 + 0.08, 0.25, 5, z, z + 0.12); const e = Array.from({ length: 14 }, (_, i): Pt2 => [x + s * 0.5 + Math.cos((i * Math.PI) / 7) * 0.27, 0.72 + Math.sin((i * Math.PI) / 7) * 0.16]); shape(p, '#5a4438', e, z + 0.09); }
  p.detail(0.03, () => {
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const c = x + s * (0.22 + k * 0.2); const o = Array.from({ length: 25 }, (_, i): Pt2 => [c + 0.045 * Math.sin(i * 1.05 + k * Math.PI), 1.3 + i * 0.079]); strip(p, G, o, o.map(() => 0.025), z + 0.05, 0.02); if (k < 3) { rosette(p, G, c + 0.1 * s, 3.28, z + 0.06, 0.08); rosette(p, G, c + 0.1 * s, 1.32, z + 0.06, 0.08); } }
    for (const d of [[[x - 0.5, 4.25], [x, 4.6]], [[x, 4.6], [x + 0.5, 4.25]], [[x + 0.5, 4.25], [x, 3.9]], [[x, 3.9], [x - 0.5, 4.25]], [[x - 0.72, 3.5], [x - 0.72, 5]], [[x + 0.72, 3.5], [x + 0.72, 5]]] as Pt2[][]) strip(p, G, d, [0.04, 0.04], z + 0.05, 0.04);
  });
  p.box('#1f3b7a', x - 0.2, x + 0.2, 3.95, 4.25, z + 0.09, z + 0.12); p.text('#f2f2ee', '1', x - 0.1, 4.05, 0.13, z + 0.12, 0.004);
  p.box('#8b857d', x - 1.2, x + 1.2, -0.5, 0.25, -0.4, 0.14);
  return w;
}
