import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { joints } from '../../heroes/eastKit';
import { leaf as blade, volute, scroll, smooth, strip } from '../../heroes/palaceKit';
import { mask, rosette, shape, stroke } from '../../heroes/ringOrnament';

/**
 * Windows, hoods and mouldings of the Bohemian Court Chancellery. Measured with solved cameras in Panoramax 33be409b (2025, CC BY-SA 4.0) and in the frontal
 * "viennaherby_wiensw_judenplatz_2005-01-15" (Flickr, CC BY-SA 2.0); heights are metres over the pavement, the whole house is lifted to the street at the end.
 */
export const BASE: Mat = '#e8e1c8';
export const PINK: Mat = '#ecd6c9';
export const BLUSH: Mat = '#efdcd3';
export const TRIM: Mat = '#e6e4dc';
export const SASH: Mat = '#ccd2d4';
export const SHEET: Mat = 'seam#9aa09f';
export const LEAD: Mat = '#83827d';
export const GOLD: Mat = 'metal#c39a3c';
export const IRON: Mat = '#2c2d2d';
export const TILE: Mat = 'tile#6f4a3d';
export const FOOT = -0.2;
/** underside of the belt, foot of the pink storeys, architrave, top of the main cornice */
export const [BELT, UPPER, ARCH, TOP] = [6.05, 6.72, 15.75, 17.36];

/** flat plate of any outline, counter-clockwise */
export function plate(p: Part, m: Mat, o: Pt2[], z0: number, z1: number) {
  shape(p, m, o, z1);
  o.forEach((a, i) => { const b = o[(i + 1) % o.length]; p.quad(m, [...a, z1], [...a, z0], [...b, z0], [...b, z1], 0.92); });
}

/** casements under a fixed light; `upper` counts the panes of that light */
export function sash(p: Part, w: Win, z: number, transom: number, upper = 1) {
  p.pane({ ...w, hi: transom - 0.05 }, z, SASH, 2, 1, 0.075);
  p.pane({ ...w, lo: transom + 0.05 }, z, SASH, upper, 1, 0.075);
  p.box(SASH, w.x - w.w / 2, w.x + w.w / 2, transom - 0.055, transom + 0.055, z, z + 0.1);
  p.detail(0.05, () => p.box(SASH, w.x - w.w / 2, w.x + w.w / 2, transom + 0.055, transom + 0.085, z, z + 0.13));
}

/** three keystones over a window, the middle one higher and further out */
function keys(p: Part, m: Mat, x: number, y: number, h: number, z: number, s = 1) {
  for (const [a, b, c, e, u, d] of [[-0.42, -0.17, -0.5, -0.2, 0.72, 0.12], [-0.15, 0.15, -0.2, 0.2, 1, 0.17], [0.17, 0.42, 0.2, 0.5, 0.72, 0.12]]) p.prism(m, [[x + a * s, y], [x + b * s, y], [x + e * s, y + h * u], [x + c * s, y + h * u]], z, z + d);
}

/** low window behind an iron grille; towards the south-east without one */
export function low(p: Part, x: number, z = 0, grille = true) {
  const w: Win = { x, w: 1.3, lo: 0.9, hi: 2.15 };
  p.box(TRIM, x - 0.98, x - 0.65, 0.68, 2.42, z, z + 0.05);
  p.box(TRIM, x + 0.65, x + 0.98, 0.68, 2.42, z, z + 0.05);
  p.box(TRIM, x - 0.65, x + 0.65, 2.15, 2.42, z, z + 0.05);
  p.box(TRIM, x - 0.98, x + 0.98, 0.6, 0.9, z, z + 0.07);
  for (const s of [-1, 1]) p.box(TRIM, x + s * 0.72 - 0.05, x + s * 0.72 + 0.05, 0.9, 2.2, z + 0.05, z + 0.08);
  p.box(TRIM, x - 0.77, x + 0.77, 2.2, 2.27, z + 0.05, z + 0.08);
  keys(p, TRIM, x, 2.18, 0.34, z + 0.03);
  p.pane(w, z - 0.26, SASH, 2, grille ? 3 : 2, 0.07);
  if (!grille) return w;
  // grille: seven uprights with rings and hoops between them at the foot
  p.detail(0.035, () => {
    for (let i = 0; i < 7; i++) p.box(IRON, x - 0.6 + i * 0.2 - 0.011, x - 0.6 + i * 0.2 + 0.011, 0.92, 2.13, z - 0.1, z - 0.078);
    for (const y of [1.32, 1.62, 1.9]) p.box(IRON, x - 0.65, x + 0.65, y - 0.011, y + 0.011, z - 0.09, z - 0.07);
    for (let i = 0; i < 6; i++) p.arc(IRON, x - 0.5 + i * 0.2, 1.12, 0.062, 0.084, z - 0.09, z - 0.072, 0, Math.PI, 7);
    for (let i = 0; i < 3; i++) p.arc(IRON, x - 0.4 + i * 0.4, 1.76, 0.1, 0.122, z - 0.09, z - 0.072, 0, Math.PI * 2, 12);
  });
  return w;
}

/** window of the mezzanine: keystones above, a lappet with curled ends below the sill */
export function mezzanine(p: Part, x: number, z = 0, panel = false) {
  const w: Win = { x, w: 1.3, lo: 3.74, hi: 5.7 };
  for (const s of [-1, 1]) {
    p.box(TRIM, x + s * 0.8 - 0.15, x + s * 0.8 + 0.15, 3.55, 5.7, z, z + 0.05);
    p.box(TRIM, x + s * 0.8 - 0.06, x + s * 0.8 + 0.06, 3.6, 5.72, z + 0.05, z + 0.1);
    // the frame steps out at its upper corners
    p.box(TRIM, x + s * 0.84 - 0.18, x + s * 0.84 + 0.18, 5.45, 5.98, z, z + 0.062);
  }
  p.box(TRIM, x - 0.66, x + 0.66, 5.7, 5.98, z, z + 0.05);
  p.box(TRIM, x - 0.86, x + 0.86, 5.72, 5.82, z + 0.05, z + 0.1);
  p.box(TRIM, x - 1.04, x + 1.04, 5.98, 6.04, z, z + 0.11);
  keys(p, TRIM, x, 5.76, 0.4, z + 0.04);
  p.box(TRIM, x - 0.95, x + 0.95, 3.6, 3.66, z, z + 0.13);
  p.box(LEAD, x - 0.86, x + 0.86, 3.66, 3.74, z - 0.02, z + 0.17);
  sash(p, w, z - 0.24, 5.04);
  if (panel) {
    // flat field with hollowed corners, and a leafy console that carries the belt (left edge of 2e0156e5)
    const c = 0.13, [u, y0, y1] = [0.62, 2.74, 3.42];
    const field = (g: number): Pt2[] => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).flatMap(([a, b]): Pt2[] => { const [px, py] = [x + a * (u - g), (y0 + y1) / 2 + b * ((y1 - y0) / 2 - g)]; const l: Pt2[] = [[px - a * c, py], [px - a * c * 0.95, py - b * c * 0.55], [px - a * c * 0.55, py - b * c * 0.95], [px, py - b * c]]; return a * b > 0 ? l.reverse() : l; });
    plate(p, TRIM, field(0), z, z + 0.05); plate(p, BASE, field(0.06), z + 0.05, z + 0.075);
    scroll(p, TRIM, x, 5.7, 6.3, z + 0.08, 0.3, 0.42);
    p.detail(0.09, () => { for (const [a, b, h] of [[0, 5.62, 0.42], [-0.2, 5.78, 0.32], [0.2, 5.78, 0.32], [-0.3, 5.98, 0.26], [0.3, 5.98, 0.26]]) { const q = new Part(); blade(q, TRIM, 0, 0, 0, h * 0.5, h, 0.12); p.add(q, x + a, b, z + 0.22); } for (const a of [-0.2, 0.2]) p.ball(TRIM, [x + a, 5.82, z + 0.32], [0.09, 0.09, 0.07], 6); });
    return w;
  }
  // lappet
  const half: Pt2[] = [[0, 3.02], [0.2, 3.04], [0.26, 3.2], [0.4, 3.26], [0.5, 3.2], [0.62, 3.22], [0.66, 3.32], [0.8, 3.34], [0.92, 3.28], [1, 3.34], [1, 3.6]];
  plate(p, TRIM, [...half.map(([u, v]): Pt2 => [x + u, v]), ...[...half].reverse().slice(0, -1).map(([u, v]): Pt2 => [x - u, v])], z, z + 0.05);
  p.prism(TRIM, [[x - 0.17, 3.06], [x + 0.17, 3.06], [x + 0.26, 3.5], [x - 0.26, 3.5]], z + 0.05, z + 0.16);
  p.detail(0.06, () => { for (const s of [-1, 1] as const) { volute(p, TRIM, x + s * 0.86, 3.4, z + 0.05, 0.085, s, 0.04, 1.4); volute(p, TRIM, x + s * 0.4, 3.4, z + 0.05, 0.075, s === 1 ? -1 : 1, 0.04, 1.4); } });
  return w;
}

/** tall window of the main storey on its sunk apron */
export function tall(p: Part, x: number, z = 0, apron = true) {
  const w: Win = { x, w: 1.3, lo: 7.72, hi: 10.52 };
  for (const s of [-1, 1]) {
    p.box(TRIM, x + s * 0.78 - 0.13, x + s * 0.78 + 0.13, 7.72, 10.52, z, z + 0.055);
    p.box(TRIM, x + s * 0.86 - 0.055, x + s * 0.86 + 0.055, 7.72, 10.5, z + 0.055, z + 0.11);
    p.box(TRIM, x + s * 0.87 - 0.13, x + s * 0.87 + 0.13, 10.12, 10.8, z, z + 0.075);
    p.box(TRIM, x + s * 0.94 - 0.055, x + s * 0.94 + 0.055, 10.12, 10.8, z + 0.075, z + 0.12);
    // foot blocks beside the sill
    p.box(TRIM, x + s * 0.8 - 0.17, x + s * 0.8 + 0.17, 7.72, 7.95, z, z + 0.12);
  }
  p.box(TRIM, x - 0.74, x + 0.74, 10.52, 10.8, z, z + 0.055);
  p.box(TRIM, x - 0.9, x - 0.32, 10.7, 10.82, z + 0.055, z + 0.12);
  p.box(TRIM, x + 0.32, x + 0.9, 10.7, 10.82, z + 0.055, z + 0.12);
  // the upper moulding dips in the middle under the foot of the hood
  p.detail(0.09, () => stroke(p, TRIM, [[x - 0.34, 10.74], [x - 0.22, 10.7], [x - 0.17, 10.6], [x, 10.57], [x + 0.17, 10.6], [x + 0.22, 10.7], [x + 0.34, 10.74]], 0.09, z + 0.1));
  p.box(LEAD, x - 1.14, x + 1.14, 7.58, 7.66, z, z + 0.27);
  p.box(TRIM, x - 1.08, x + 1.08, 7.48, 7.58, z, z + 0.2);
  p.box(TRIM, x - 1, x + 1, 7.4, 7.48, z, z + 0.11);
  p.box(TRIM, x - 0.65, x + 0.65, 7.66, 7.72, z - 0.2, z + 0.02);
  if (apron) {
    p.box(TRIM, x - 1, x + 1, UPPER + 0.02, 7.4, z, z + 0.05);
    p.detail(0.05, () => { for (const y of [6.92, 7.28]) p.box(TRIM, x - 0.82, x + 0.82, y, y + 0.05, z + 0.05, z + 0.075); for (const s of [-1, 1]) p.box(TRIM, x + s * 0.82 - 0.025, x + s * 0.82 + 0.025, 6.92, 7.33, z + 0.05, z + 0.075); });
  }
  sash(p, w, z - 0.26, 9.12, 2);
  return w;
}

/** foot of a hood: block, two scrolls back to back, wings that rise from them to level tips */
function wings(p: Part, x: number, z: number) {
  p.box(TRIM, x - 0.24, x + 0.24, 10.8, 10.94, z, z + 0.16);
  p.box(TRIM, x - 0.33, x + 0.33, 10.94, 11.02, z, z + 0.26);
  for (const s of [-1, 1] as const) volute(p, TRIM, x + s * 0.17, 11.16, z, 0.15, s === 1 ? -1 : 1, 0.33, 1.5);
  for (const s of [-1, 1]) {
    const o: Pt2[] = [[0.2, 0.0], [0.34, 0.06], [0.5, 0.16], [0.66, 0.28], [0.8, 0.36], [0.92, 0.39], [1.07, 0.39]].map(([u, v]): Pt2 => [s * u, v]);
    const q = s > 0 ? o : o.reverse();
    crest(p, TRIM, x, 11.06, q, z, 0.27, 0.07);
    crest(p, TRIM, x, 11.13, q, z, 0.36, 0.05);
    crest(p, LEAD, x, 11.18, q, z, 0.38, 0.02);
  }
}

/** open shell on the wings: hollow flutes that bend forward at a scalloped rim */
export function shellHood(p: Part, x: number, z = 0) {
  wings(p, x, z);
  const [ribs, steps, R] = [11, 6, 0.86];
  const n = ribs * steps;
  const at = (i: number, k: number): V3 => {
    const a = Math.PI * (0.06 + (0.88 * i) / n);
    const wave = 0.5 - 0.5 * Math.cos((i / steps) * Math.PI * 2);
    const q = R * k * (1 + 0.07 * wave * k * k) * (0.93 + 0.12 * Math.sin(a));
    return [x + Math.cos(a) * q, 11.3 + Math.sin(a) * q, z + 0.03 + 0.26 * k ** 2.4 + 0.055 * k * wave];
  };
  const K = [0.12, 0.45, 0.72, 0.9, 1];
  p.curve(() => { for (let i = 0; i < n; i++) for (let j = 0; j + 1 < K.length; j++) p.quad(TRIM, at(i, K[j]), at(i, K[j + 1]), at(i + 1, K[j + 1]), at(i + 1, K[j]), 0.9 + j * 0.035); });
  // thickness of the rim and its back
  p.curve(() => { for (let i = 0; i < n; i++) { const [a, b] = [at(i, 1), at(i + 1, 1)]; const [c, d]: V3[] = [[x + (a[0] - x) * 0.97, 11.3 + (a[1] - 11.3) * 0.99, z], [x + (b[0] - x) * 0.97, 11.3 + (b[1] - 11.3) * 0.99, z]]; p.quad(TRIM, a, c, d, b, 0.86); } });
  p.ball(TRIM, [x, 11.33, z + 0.12], [0.15, 0.11, 0.11], 8);
}

/** head among flowers in a frame of two scrolls, on the same wings */
export function flowerHood(p: Part, x: number, z = 0) {
  wings(p, x, z);
  plate(p, TRIM, smooth([[-0.62, 11.42], [-0.3, 11.25], [0, 11.2], [0.3, 11.25], [0.62, 11.42], [0.72, 11.75], [0.56, 12.08], [0.28, 12.2], [0, 12.14], [-0.28, 12.2], [-0.56, 12.08], [-0.72, 11.75], [-0.62, 11.42]], 3).slice(0, -1).map(([u, v]): Pt2 => [x + u, v]), z, z + 0.05);
  for (const s of [-1, 1] as const) {
    const o = smooth([[0.62, 11.42], [0.74, 11.72], [0.6, 12.06], [0.32, 12.2], [0.12, 12.08], [0.14, 11.94], [0.26, 11.92]], 5).map(([u, v]): Pt2 => [x + s * u, v]);
    strip(p, TRIM, o, o.map((_, i) => 0.1 - 0.05 * (i / o.length)), z + 0.03, 0.14);
    volute(p, TRIM, x + s * 0.36, 11.96, z + 0.04, 0.1, s, 0.08, 1.4);
  }
  mask(p, TRIM, x, 11.98, z + 0.09, 0.46);
  p.detail(0.1, () => {
    // fruit and flowers in a heap, a few open roses among them
    [[-0.34, 11.72, 0.1], [0.36, 11.7, 0.1], [-0.2, 11.62, 0.1], [0.2, 11.62, 0.11], [0, 11.68, 0.12], [-0.42, 11.55, 0.09], [0.44, 11.54, 0.09], [-0.26, 11.48, 0.11], [0.26, 11.47, 0.1], [0, 11.52, 0.12], [-0.12, 11.38, 0.1], [0.13, 11.37, 0.1], [-0.38, 11.4, 0.07], [0.39, 11.39, 0.07]].forEach(([u, v, r], i) => { if (i % 4 === 1) rosette(p, TRIM, x + u, v, z + 0.14, r * 1.25, 0.08); p.ball(TRIM, [x + u, v, z + 0.07 + (i % 3) * 0.035], [r, r * (0.85 + (i % 2) * 0.25), r * 0.9], 6); });
    for (const s of [-1, 1]) for (const [u, v, t] of [[0.42, 11.36, 1.1], [0.5, 11.68, 0.7], [0.2, 11.34, 0.5]]) { const q = new Part(); blade(q, TRIM, 0, 0, 0, 0.13, 0.24, 0.1); turnIn(q, -s * t); p.add(q, x + s * u, v, z + 0.08); }
  });
}

/** turns a part in the plane of the wall */
export function turnIn(q: Part, a: number) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  for (let i = 0; i < q.pos.length; i += 3) { const [u, v] = [q.pos[i], q.pos[i + 1]]; q.pos[i] = u * c - v * s; q.pos[i + 1] = u * s + v * c; }
}

/** plain hood of the side streets: a moulding that climbs to a raised middle, a small shield under it */
export function peakHood(p: Part, x: number, z = 0, round = false) {
  const o: Pt2[] = round
    ? [[-1.1, 0], [-0.86, 0], ...Array.from({ length: 11 }, (_, i): Pt2 => { const a = Math.PI * (0.86 - (0.72 * i) / 10); return [Math.cos(a) * 0.93, 0.02 + (Math.sin(a) - Math.sin(Math.PI * 0.14)) * 0.72]; }), [0.86, 0], [1.1, 0]]
    : [[-1.1, 0], [-0.82, 0], [-0.4, 0.3], [-0.26, 0.3], [0, 0.52], [0.26, 0.3], [0.4, 0.3], [0.82, 0], [1.1, 0]];
  crest(p, TRIM, x, 11.38, o, z, 0.2, 0.09, TRIM);
  crest(p, TRIM, x, 11.47, o, z, 0.3, 0.09);
  crest(p, LEAD, x, 11.56, o, z, 0.33, 0.025);
  for (const s of [-1, 1]) scroll(p, TRIM, x + s * 0.88, 10.84, 11.38, z, 0.2, 0.2);
  p.ball(TRIM, [x, 11.36, z + 0.05], [0.2, 0.27, 0.08], 10);
  p.detail(0.1, () => { for (const s of [-1, 1] as const) { volute(p, TRIM, x + s * 0.27, 11.5, z + 0.02, 0.09, s, 0.07, 1.4); volute(p, TRIM, x + s * 0.22, 11.14, z + 0.02, 0.08, s === 1 ? -1 : 1, 0.07, 1.4); } });
}

/** window under the main cornice: eared frame between two thin scrolled strips */
export function top(p: Part, x: number, z = 0, plain = false) {
  const w: Win = { x, w: 1.3, lo: 13.97, hi: 15.4 };
  for (const s of [-1, 1]) {
    p.box(TRIM, x + s * 0.75 - 0.1, x + s * 0.75 + 0.1, 13.8, 15.4, z, z + 0.05);
    p.box(TRIM, x + s * 0.82 - 0.035, x + s * 0.82 + 0.035, 13.8, 15.46, z + 0.05, z + 0.09);
    if (plain) continue;
    p.box(TRIM, x + s * 0.93 - 0.08, x + s * 0.93 + 0.08, 13.5, 15.32, z, z + 0.035);
    volute(p, TRIM, x + s * 0.94, 15.38, z + 0.02, 0.12, s === 1 ? 1 : -1, 0.1, 1.5);
    p.detail(0.06, () => { for (let i = 0; i < 3; i++) p.ball(TRIM, [x + s * 0.94, 15.16 - i * 0.12, z + 0.06], [0.045 - i * 0.008, 0.06, 0.035], 5); });
  }
  p.box(TRIM, x - 0.85, x + 0.85, 15.4, 15.52, z, z + 0.09);
  p.box(TRIM, x - 1.02, x + 1.02, 15.52, 15.58, z, z + 0.14);
  p.box(LEAD, x - 0.86, x + 0.86, 13.86, 13.94, z - 0.02, z + 0.17);
  p.box(TRIM, x - 0.8, x + 0.8, 13.78, 13.86, z, z + 0.12);
  p.box(TRIM, x - 1.01, x + 1.01, 13.48, 13.64, z, z + 0.045);
  sash(p, w, z - 0.24, 14.93);
  return w;
}

/** scroll bracket under the main cornice, plain or with leaves and a tassel of flowers */
export function bracket(p: Part, x: number, z = 0, rich = false) {
  p.box(TRIM, x - 0.17, x + 0.17, 16.0, 16.06, z, z + 0.14);
  scroll(p, TRIM, x, 16.06, 16.82, z, 0.44, 0.25);
  p.detail(0.05, () => { for (const u of [-0.07, 0, 0.07]) p.box(TRIM, x + u - 0.017, x + u + 0.017, 16.1, 16.36, z + 0.1, z + 0.21); });
  if (rich) p.detail(0.09, () => {
    for (const s of [-1, 1]) for (const [u, v, r] of [[0.24, 16.5, 0.13], [0.36, 16.36, 0.11], [0.22, 16.24, 0.1]]) { rosette(p, TRIM, x + s * u, v, z + 0.06, r, 0.09); p.ball(TRIM, [x + s * u, v, z + 0.11], r * 0.35, 5); }
    const q = new Part(); blade(q, TRIM, 0, 0, 0, 0.2, 0.3, 0.12); turnIn(q, Math.PI); p.add(q, x, 16.12, z + 0.05);
  });
}

/** banded stone storeys from the plinth to the belt */
export function banded(p: Part, x0: number, x1: number, z: number, holes: Win[]) {
  // one wall piece takes one opening on an axis, so the two storeys are drawn apart
  const cut = (y0: number, y1: number) => holes.filter((h) => h.hi > y0 + 0.01 && h.lo < y1 - 0.01).map((h): Win => ({ ...h, lo: Math.max(h.lo, y0), hi: Math.min(h.hi, y1), arch: h.arch && h.hi < y1 }));
  p.wall(BASE, x0, x1, FOOT, 2.88, cut(FOOT, 2.88), z, 0.3);
  p.wall(BASE, x0, x1, 2.88, BELT + 0.1, cut(2.88, BELT + 0.1), z, 0.3);
  const door = holes.filter((h) => h.lo < 0.3);
  let x = x0;
  for (const d of [...door, { x: x1, w: 0, lo: 0, hi: 0 }]) { p.box('#d3d0c7', x, d.x - d.w / 2, FOOT, 0.55, z, z + 0.09); p.box('#d3d0c7', x, d.x - d.w / 2, 0.55, 0.6, z, z + 0.05); x = d.x + d.w / 2; }
  const frames = holes.map((h): Win => (h.lo < 0.3 ? h : h.lo < 2 ? { x: h.x, w: 1.98, lo: 0.55, hi: 2.5 } : { x: h.x, w: 2.06, lo: 3.0, hi: 6.1 }));
  p.courses(BASE, x0, x1, 0.62, BELT, z, 0.045, 0.543, frames, 0, 0.05);
  // shade in the joints
  p.detail(0.05, () => joints(p, '#a19e94', x0, x1, 0.595, BELT - 0.025, 0.543, z, frames.map((f) => ({ ...f, w: f.w - 0.4, lo: f.lo + 0.2, hi: f.hi - 0.25 })), 0.05));
}
/** belt between stone and render; its upper side is covered with sheet */
export const belt = (p: Part, pts: Pt2[]) => {
  p.run(pts, [[0.045, 6], [0.07, 6.06], [0.08, 6.16], [0.17, 6.24], [0.2, 6.32], [0.33, 6.36], [0.35, 6.48], [0.39, 6.52], [0.39, 6.56]], TRIM, true);
  p.run(pts, [[0.41, 6.56], [0.41, 6.58], [0, 6.74]], LEAD, true);
};
/** thin line at the height of the sills */
export const line = (p: Part, x0: number, x1: number, z: number) => p.box(TRIM, x0, x1, 7.5, 7.57, z, z + 0.045);
/** architrave over the top storey, main cornice with its gutter */
export const architrave = (p: Part, pts: Pt2[]) => p.run(pts, [[0, 15.6], [0.05, 15.62], [0.05, 15.72], [0.08, 15.74], [0.08, 15.84], [0.14, 15.9], [0.16, 15.98], [0, 16.02]], TRIM);
export const cornice = (p: Part, pts: Pt2[]) => {
  p.run(pts, [[0, 16.62], [0.07, 16.66], [0.1, 16.76], [0.16, 16.82], [0.5, 16.85], [0.5, 16.88], [0.53, 16.9], [0.53, 17.04], [0.58, 17.08], [0.66, 17.2], [0.7, 17.26], [0.7, 17.3]], TRIM, true);
  p.run(pts, [[0.72, 17.28], [0.78, 17.29], [0.8, 17.38], [0.74, 17.4], [0.1, 17.62]], LEAD, true);
};
/** pale strip up the pink wall, a narrow and a wide step */
export function lesene(p: Part, x: number, w: number, z: number, y1 = 15.62) {
  p.box(BLUSH, x - w / 2, x + w / 2, UPPER, y1, z, z + 0.05);
  p.box(BLUSH, x - w / 2 + 0.12, x + w / 2 - 0.12, UPPER, y1, z + 0.05, z + 0.09);
}
/** rainwater pipe with clamps */
export function pipe(p: Part, x: number, z: number, y1 = 16.9) {
  p.curve(() => { p.limb('metal#8d9294', [x, FOOT + 0.3, z + 0.12], [x, 6, z + 0.12], 0.062, 0.062, 8); p.limb('metal#8d9294', [x, 6, z + 0.12], [x, 6.4, z + 0.5], 0.062, 0.062, 8); p.limb('metal#8d9294', [x, 6.4, z + 0.5], [x, 6.8, z + 0.5], 0.062, 0.062, 8); p.limb('metal#8d9294', [x, 6.8, z + 0.5], [x, 7.2, z + 0.12], 0.062, 0.062, 8); p.limb('metal#8d9294', [x, 7.2, z + 0.12], [x, y1 - 0.8, z + 0.12], 0.062, 0.062, 8); p.limb('metal#8d9294', [x, y1 - 0.8, z + 0.12], [x, y1 + 0.35, z + 0.78], 0.062, 0.062, 8); });
  p.detail(0.06, () => { for (let y = 1.6; y < y1 - 1; y += 1.9) if (y < 5.9 || y > 7.3) p.lathe('metal#74797b', [[0.063, y - 0.025], [0.078, y - 0.02], [0.078, y + 0.02], [0.063, y + 0.025]], x, z + 0.12, 8); });
}
