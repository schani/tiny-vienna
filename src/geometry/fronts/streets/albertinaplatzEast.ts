import type { Pt2 } from '../../../types';
import { bend } from '../../heroes/eastKit';
import { Part, textWidth, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { cartouche, glazed, hem, high, key, leaves, ledge, pierced, plinth, slope, throat, vase, vitrine, type Gap, type Shop } from './kaerntnerPieces';
import { garland, lying } from './neuerMarktPieces';

/** Houses in Tegetthoffstraße and Gluckgasse, in metres of their front: x from its left end, y above the pavement, the wall at z = 0. */

/** one opening of a ground floor: what is behind it, a board over the glass, an awning is written in the plan */
export interface Bay { x: number; w: number; lo?: number; hi: number; rise?: number; shop: Shop['kind']; panes?: number; door?: number; board?: string; m?: Mat; ink?: Mat; at?: number; bar?: Mat; top?: number }
const gap = (o: Bay): Gap => ({ x: o.x, w: o.w, lo: o.lo ?? 0, hi: o.hi, rise: o.rise });
function fill(p: Part, o: Bay, i: number, z = -0.28): void {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2], bar = o.bar ?? 'metal#2c2a28', seed = (i * 0.37 + 0.13) % 1;
  if (o.rise) { vitrine(p, gap(o), -z, [o.shop, l - 0.4, o.w + 0.8, seed], '#5b5148', bar, o.panes ?? 2); if (o.top) p.box(bar, l, r, o.top - 0.05, o.top + 0.05, z, z + 0.08); }
  else { const n = o.panes ?? Math.max(1, Math.round(o.w / 1.3)), top = o.top ?? o.hi, doors = o.door === undefined ? [] : [o.door]; glazed(p, { kind: o.shop, from: l - 0.3, width: o.w + 0.6, seed }, l, r, Math.max(0.02, o.lo ?? 0), top, z, bar, n, doors); if (o.top) { p.pane({ x: o.x, w: o.w, lo: top + 0.25, hi: o.hi }, z, bar, n * 2, 1, 0.05, '#39434a'); p.box(bar, l, r, top, top + 0.25, z, z + 0.12); } }
  if (o.board) { const y = o.at ?? o.hi + 0.12, h = 0.55; p.box(o.m ?? '#25262a', l - 0.1, r + 0.1, y, y + h, 0.02, 0.1, true); p.text(o.ink ?? '#ebe7dc', o.board, o.x, y + 0.14, Math.min(0.3, (o.w * 0.9) / textWidth(o.board, 1, 6.6)), 0.101, 0, 6.6); }
}
const fills = (p: Part, list: Bay[], z?: number): void => list.forEach((o, i) => fill(p, o, i, z));
/** plaster in courses between openings */
const banded = (p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h: number, wins: Win[], len = 0, d = 0.06): void => p.courses(m, x0, x1, y0, y1, 0, d, h, wins, len, 0.05);
const asWins = (list: Bay[], more = 0.12): Win[] => list.map((o) => ({ x: o.x, w: o.w + more, lo: (o.lo ?? 0) - 1, hi: o.hi + more / 2 }));
const roofline = (p: Part, x0: number, x1: number, y: number, z = 0.75, m: Mat = 'metal#6d6a66'): void => { p.box('metal#565a5a', x0, x1, y, y + 0.1, z - 0.15, z + 0.12); slope(p, x0, x1, y + 0.1, z - 0.1, y + 1.7, z - 2.4, m); };

// ---------------------------------------------------------------- Tegetthoffstraße 3 and 5, Führichgasse 4: two houses of one builder

export interface Twin { wall: Mat; trim: Mat; stone: Mat; white: boolean }
export const T35: Twin = { wall: '#cfcabe', trim: '#d3cfc4', stone: '#bdb4a3', white: true }, F4C: Twin = { wall: '#c9bb9d', trim: '#ccc0a4', stone: '#c4b697', white: false };
/** upper storeys: keys and small consoles over the windows, teeth under the ledges, in the white house double columns between the round hoods */
export function storeys35(p: Part, L: number, axes: number[], o: Twin, x0: number, x1: number, piers: number[]): void {
  const m = o.trim; for (const x of axes) {
    for (const s of [-1, 1]) { bracket(p, m, x + s * 0.66, 9.35, 9.82, 0, 0.3, 0.2); p.box(m, x + s * 0.55 - 0.05, x + s * 0.55 + 0.05, 7.1, 9.3, 0, 0.09); } p.box(m, x - 0.95, x + 0.95, 9.8, 9.93, 0, 0.36, true); p.prism(m, [[x - 0.13, 9.3], [x + 0.13, 9.3], [x + 0.2, 9.78], [x - 0.2, 9.78]], 0, 0.14);
    key(p, m, x, 22.15); p.box(m, x - 0.8, x + 0.8, 10.95, 11.2, 0, 0.3, true); p.dentils(m, x - 0.7, x + 0.7, 10.78, 10.95, 0, 0.22, 0.17, 0.09);
    if (!o.white) for (const s of [-1, 1]) { p.pilaster(m, x + s * 0.88, 0.24, 11.3, 14.1, 0, 0.13, 0.32); p.pilaster(m, x + s * 0.86, 0.2, 15.95, 18.3, 0, 0.08, 0.26); }
    else for (const s of [-1, 1]) { p.box(m, x + s * 0.95 - 0.2, x + s * 0.95 + 0.2, 10.9, 11.95, 0, 0.42, true); mask(p, m, x + s * 0.95, 11.45, 0.42, 0.24, false); p.column(m, x + s * 0.95, 0.24, 11.95, 14.35, 0.13, 8, 0.3); }
  }
  for (const x of piers) { p.box(m, x - 0.32, x + 0.32, 10.75, 11.6, 0, 0.16, true); p.pilaster(m, x, 0.5, 11.6, 17.9, 0, 0.12, 0.6); leaves(p, m, x, 17.9, 0.95, 0.12, 0.66); p.box(m, x - 0.36, x + 0.36, 18.85, 19.3, 0, 0.2, true); p.box(m, x - 0.26, x + 0.26, 19.95, 22.9, 0, 0.08, true); }
  p.dentils(m, x0, x1, 9.95, 10.12, 0, 0.18, 0.24, 0.13); p.dentils(m, x0, x1, 19.12, 19.26, 0, 0.16, 0.22, 0.12); p.dentils(m, x0, x1, 23.3, 23.46, 0, 0.15, 0.24, 0.13); void L;
  roofline(p, x0, x1, 24.7);
}
/** gate under a round arch between two pilasters, a hood on consoles over it */
function gate35(p: Part, x: number, o: Twin, w = 1.7): void {
  const g: Gap = { x, w, lo: 0, hi: 4.2, rise: w / 2 }; hem(p, o.trim, g, 0, 0.22, 0.1); key(p, o.trim, x, 4.4, 0.06); throat(p, o.stone, '#8d8b86', x - w / 2, x + w / 2, 4.2, -0.28, -0.9);
  p.box('sash#46302a', x - w / 2, x + w / 2, 0.02, 3.35, -0.92, -0.86); for (const s of [-1, 1]) { p.box('sash#54392f', x + s * w * 0.25 - 0.3, x + s * w * 0.25 + 0.3, 0.35, 1.3, -0.86, -0.83); p.box('sash#54392f', x + s * w * 0.25 - 0.3, x + s * w * 0.25 + 0.3, 1.5, 3.1, -0.86, -0.83); } p.box('sash#46302a', x - w / 2, x + w / 2, 3.3, 3.45, -0.92, -0.8); p.arc('glass#2e383c', x, 3.42, 0, w / 2, -0.95, -0.88, 0, Math.PI, 12);
}
/** ground floor: `from`, `to`: smooth stone slabs instead of courses there */
export function ground35(p: Part, L: number, o: Twin, list: Bay[], gates: number[], slabs: Pt2 | null): void {
  const doors = gates.map((x): Bay => ({ x, w: 1.7, hi: 4.2, rise: 0.85, shop: 'hotel' })), all = [...list, ...doors]; pierced(p, o.wall, 0, L, -0.5, 6.0, all.map(gap), 0.28); plinth(p, '#a39c8f', 0, L, 0.55, 0.1, all.map(gap).filter((g) => g.lo < 0.4));
  const [a, b] = slabs ? (slabs[0] <= 0 ? [slabs[1], L] : [0, slabs[0]]) : [0, L]; banded(p, o.stone, a, b, 0.6, 5.9, 0.46, asWins(all, 0.4), 1.1, 0.07);
  if (slabs) { const inside = asWins(list.filter((q) => q.x > slabs[0] && q.x < slabs[1]), 0); p.courses('#c2b9a8', slabs[0], slabs[1], -0.4, 6.05, 0, 0.05, 0.62, inside, 1.9, 0.015); }
  ledge(p, o.trim, 0, L, 0, [[0, 5.95], [0.1, 6.02], [0.12, 6.2], [0.3, 6.32], [0.34, 6.44], [0, 6.52]]); fills(p, list); for (const x of gates) gate35(p, x, o);
}
/** round corner of the white house: smooth shaft with rings where the ledges go round, a capital, slabs of travertine at the foot */
export function corner35(p: Part, L: number): void {
  const o = T35, x = L / 2, z = -0.35, R = 0.95, E = 1.35, turn = (m: Mat, a: Pt2[]): void => p.curve(() => p.lathe(m, a, x, z, 14, -E, E));
  p.box('#c2b9a8', 0, L, -0.5, 6.0, -0.5, 0.02); turn('#c2b9a8', [[R - 0.05, -0.5], [R - 0.05, 6.0]]); turn(o.trim, [[R - 0.05, 5.95], [R + 0.1, 6.02], [R + 0.12, 6.2], [R + 0.3, 6.32], [R + 0.34, 6.44], [R, 6.52]]);
  for (let y = 6.55; y < 9.7; y += 0.41) turn(o.wall, [[R - 0.07, y], [R, y + 0.04], [R, y + 0.36], [R - 0.07, y + 0.4]]);
  turn(o.trim, [[R - 0.05, 9.9], [R + 0.12, 9.98], [R + 0.2, 10.2], [R + 0.45, 10.35], [R + 0.5, 10.6], [R, 10.75]]); turn(o.trim, [[R + 0.12, 10.7], [R + 0.12, 11.5], [R, 11.62]]); turn(o.wall, [[R - 0.08, 11.6], [R - 0.1, 17.9]]); for (const a of [-0.8, 0, 0.8]) { const g = new Part(); leaves(g, o.trim, 0, 17.9, 0.95, 0.12, 0.62); p.add(g, x + Math.sin(a) * (R - 0.14), 0, z + Math.cos(a) * (R - 0.14), a); }
  turn(o.trim, [[R - 0.05, 18.85], [R + 0.08, 18.9], [R + 0.1, 19.3], [R + 0.3, 19.5], [R + 0.36, 19.8], [R, 19.95]]); turn(o.wall, [[R - 0.12, 19.9], [R - 0.12, 23.3]]); turn(o.trim, [[R - 0.1, 23.2], [R + 0.05, 23.3], [R + 0.1, 23.6], [R + 0.5, 23.8], [R + 0.85, 24.1], [R + 0.95, 24.5], [R + 0.95, 24.7], [0, 25.1]]);
}

// ---------------------------------------------------------------- Gluckgasse 1, corner of Tegetthoffstraße 6

const PALE1: Mat = '#cfccc3', PTRIM: Mat = '#d3d0c8', GRAN: Mat = '#86695f';
/** giant pilasters at the ends and beside the first bays, below in courses, above smooth with a capital; the frieze between ledges */
export function storeys1(p: Part, L: number, axes: number[], piers: number[]): void {
  for (const x of piers) { const n = 13; for (let k = 0; k < n; k++) p.box(PTRIM, x - 0.5, x + 0.5, 9.35 + k * 0.42, 9.35 + k * 0.42 + 0.36, 0, 0.14, true); p.box(PTRIM, x - 0.58, x + 0.58, 8.75, 9.32, 0, 0.18, true); leaves(p, PTRIM, x, 14.85, 0.62, 0.14, 0.86); p.box(PTRIM, x - 0.55, x + 0.55, 17.35, 17.8, 0, 0.17, true); p.box(PTRIM, x - 0.46, x + 0.46, 17.8, 22.5, 0, 0.12, true); leaves(p, PTRIM, x, 22.45, 1.0, 0.12, 0.8); }
  p.box(PTRIM, 0, L, 15.5, 15.62, 0, 0.12); p.detail(0.09, () => { const n = Math.round(L / 0.62), w = L / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * w; if (i % 2) p.box(PTRIM, x - 0.2, x + 0.2, 15.78, 16.42, 0, 0.06); else p.prism(PTRIM, [[x, 15.76], [x + 0.2, 16.1], [x, 16.44], [x - 0.2, 16.1]], 0, 0.06); } });
  p.dentils(PTRIM, 0, L, 8.05, 8.2, 0, 0.2, 0.24, 0.13); p.box(PTRIM, 0, L, 20.05, 20.22, 0, 0.13);
  for (const x of axes) { p.box(PTRIM, x - 0.82, x + 0.82, 8.95, 9.12, 0, 0.12); for (const s of [-1, 1]) { bracket(p, PTRIM, x + s * 0.72, 11.85, 12.35, 0, 0.28, 0.17); bracket(p, PTRIM, x + s * 0.64, 19.05, 19.42, 0, 0.2, 0.14); } p.box(PTRIM, x - 0.55, x + 0.55, 12.95, 13.25, 0, 0.08); p.railing('iron#2a2b2c', x - 0.52, x + 0.52, 5.62, 0.42, 0.06, 0.12, 0.025); }
  roofline(p, 0, L, 25.3, 0.7);
}
export function ground1(p: Part, L: number, list: Bay[]): void {
  const w = asWins(list, 0.3); pierced(p, PALE1, 0, L, -0.5, 4.35, list.map(gap), 0.3); banded(p, PTRIM, 0, L, 0.95, 4.25, 0.47, w, 0, 0.08); plinth(p, GRAN, 0, L, 0.92, 0.12, list.map(gap)); fills(p, list);
}
/** broken round hood with a window of the mezzanine in it, over the wide openings beside the corner */
export function hood1(p: Part, x: number, w: number): void {
  for (const s of [-1, 1]) { const a = s > 0 ? Math.PI * 0.12 : Math.PI * 0.62; p.arc(PTRIM, x, 4.2, w * 0.5, w * 0.5 + 0.26, 0, 0.36, a, a + Math.PI * 0.26, 7); p.box(PTRIM, x + s * w * 0.56 - 0.2, x + s * w * 0.56 + 0.2, 0.95, 4.4, 0, 0.16, true); p.arc(PTRIM, x + s * w * 0.27, 4.72, 0, 0.2, 0, 0.3, 0, Math.PI * 2, 9); } p.box(PTRIM, x - w * 0.72, x + w * 0.72, 4.28, 4.52, 0, 0.32, true);
}
/** middle of the side towards Tegetthoffstraße: balcony of iron, columns and gable round the window on it, figures lying on the gable */
export function middle1(p: Part, x: number): void {
  const m = PTRIM; for (const s of [-1, 1]) { p.box(m, x + s * 1.12 - 0.24, x + s * 1.12 + 0.24, 8.8, 9.7, 0, 0.42, true); p.column(m, x + s * 1.12, 0.24, 9.7, 12.0, 0.17, 10, 0.4); vase(p, m, x + s * 1.55, 13.0, 0.3, 0.95); }
  p.box(m, x - 1.5, x + 1.5, 12.0, 12.45, 0, 0.5, true); p.hood(m, x, 1.55, 12.45, 0, 2, 0.62, 0.62); lying(p, m, x - 0.85, 13.0, 0.35, 1.6, -1, false); lying(p, m, x + 0.85, 13.0, 0.35, 1.6, 1, false); cartouche(p, m, x, 13.35, 1.1, 0.3); p.box(m, x - 0.95, x + 0.95, 15.1, 15.3, 0, 0.2, true); p.hood(m, x, 0.95, 15.3, 0, 1, 0.3, 0.45); p.hood(m, x, 0.85, 19.45, 0, 1, 0.32, 0.5);
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) garland(p, m, x + s * (1.0 + k * 0.5) - 0.2, x + s * (1.0 + k * 0.5) + 0.2, 14.8, 0.06, 0.2, 0.05);
}
/** lit box with the name of the tailor, stands out over the pavement and is read from the street */
export const box1 = (p: Part, x: number): void => { p.box('metal#3a3c3b', x - 1.15, x + 1.15, 4.75, 6.05, 0.5, 0.85, true); p.box('glow#dfe6c6', x - 1.08, x + 1.08, 4.82, 5.98, 0.85, 0.87); p.text('#23302a', 'HERRENMODE', x, 5.62, 0.13, 0.872, 0, 7); p.text('#23302a', 'HÖLLWARTH', x, 5.15, 0.3, 0.872, 0, 6.8, true); for (const s of [-1, 1]) p.box('iron#2a2b2c', x + s * 0.8 - 0.03, x + s * 0.8 + 0.03, 5.3, 5.36, 0, 0.5); };

// ---------------------------------------------------------------- Gluckgasse 2, corner of Tegetthoffstraße 4: bank of black stone and glass, pale green above

const LEAF: Mat = '#b7bfb0', MILK: Mat = '#d2d1c8', NIGHT: Mat = 'sky#23211f', STEEL2: Mat = 'metal#242322';
/** two storeys of glass between posts of polished stone, a slanting fascia over them */
export function bank2(p: Part, L: number, piers: number[], doors: number[]): void {
  const shop: Shop = { kind: 'bank', from: 0, width: L, seed: 0.3 }, z = 0.12; p.box(NIGHT, 0, L, -0.5, 0.35, -0.2, z + 0.06);
  for (const x of piers) p.box(NIGHT, Math.max(0, x - 0.3), Math.min(L, x + 0.3), 0.35, 7.5, -0.2, z + 0.1, true);
  for (let i = 0; i + 1 < piers.length; i++) { const [a, b] = [Math.max(0, piers[i] - 0.3) + 0.6, piers[i + 1] - 0.3], w = b - a, n = Math.max(2, Math.round(w / 1.15)); if (w < 0.8) continue;
    glazed(p, shop, a, b, 0.35, 3.3, z - 0.12, STEEL2, n, doors.includes(i) ? [Math.floor(n / 2)] : [], 0.07); p.box(NIGHT, a, b, 3.3, 4.2, -0.2, z); glazed(p, { ...shop, kind: 'hotel', seed: 0.7 }, a, b, 4.2, 6.5, z - 0.12, STEEL2, n, [], 0.07); p.pane({ x: (a + b) / 2, w, lo: 6.5, hi: 7.5 }, z - 0.12, STEEL2, n * 2, 1, 0.05, '#39434a'); p.box(STEEL2, a, b, 6.46, 6.56, z - 0.12, z); }
  fascia2(p, L);
}
const fascia2 = (p: Part, L: number): void => { p.quad(NIGHT, [0, 7.45, 0.2], [L, 7.45, 0.2], [L, 8.65, 0.72], [0, 8.65, 0.72]); p.quad(NIGHT, [0, 7.45, -0.1], [L, 7.45, -0.1], [L, 7.45, 0.2], [0, 7.45, 0.2], 0.6); p.quad('metal#4a4745', [0, 8.65, 0.72], [L, 8.65, 0.72], [L, 8.85, 0], [0, 8.85, 0]); };
/** blue plate with the sign of the bank, standing out from the wall; the name in white letters */
export const name2 = (p: Part, x: number): void => { p.text('metal#d8d9da', 'HYPO TIROL BANK', x, 3.5, 0.5, 0.2, 0.08, 6.8); };
/** end bay that stands out: round balcony of stone on two leafy consoles, garlands under the windows, a small balcony of iron, a gable with a cartouche on the roof */
export function bay2(p: Part, x: number, w: number): void {
  const m = MILK, d = 0.95, n = 10, rim = Array.from({ length: n + 1 }, (_, k): Pt2 => { const t = (2 * k) / n - 1; return [x + (t * w) / 2, 0.35 + d * (1 - Math.abs(t) ** 2.6)]; });
  p.curve(() => p.run([[x - w / 2, 0], ...rim, [x + w / 2, 0]], [[-0.3, 12.55], [-0.06, 12.62], [0.02, 12.75], [0.1, 12.9], [0.1, 13.02], [-0.4, 13.04]], m)); p.prism(m, [[x - w / 2, 12.56], [x + w / 2, 12.56], [x + w / 2, 13.03], [x - w / 2, 13.03]], 0, 0.4);
  for (let k = 0; k < 24; k++) { const t = ((k + 0.5) / 24) * n, i = Math.min(n - 1, Math.floor(t)), [a, b] = [rim[i], rim[i + 1]], q: Pt2 = [a[0] + (b[0] - a[0]) * (t - i), a[1] + (b[1] - a[1]) * (t - i) - 0.08]; p.detail(0.12, () => p.lathe(m, [[0.05, 13.04], [0.085, 13.3], [0.045, 13.62], [0.06, 13.78]], q[0], q[1], 5)); } p.curve(() => p.run([[x - w / 2, 0], ...rim, [x + w / 2, 0]], [[-0.2, 13.78], [0.03, 13.78], [0.05, 13.95], [-0.2, 13.97]], m));
  for (const s of [-1, 1]) { const u = x + s * (w / 2 - 0.3); p.box(m, u - 0.3, u + 0.3, 13.03, 13.98, 0, 0.5, true); bracket(p, m, u, 11.1, 12.58, 0, 0.8, 0.44); leaves(p, m, u, 11.05, 0.8, 0.3, 0.4); }
  garland(p, m, x - 0.6, x + 0.6, 17.05, 0.1, 0.35, 0.1); shield(p, m, x, 16.75, 0.06, 0.4, 0.5); p.box(m, x - 0.85, x + 0.85, 16.25, 17.2, 0, 0.05);
  // iron balcony two storeys up
  const r2 = Array.from({ length: 7 }, (_, k): Pt2 => { const a = Math.PI * (1 - k / 6); return [x + Math.cos(a) * 1.0, 0.05 + Math.sin(a) * 0.62]; }); p.curve(() => p.run(r2, [[-0.35, 20.3], [0, 20.45], [0.04, 20.6], [-0.5, 20.62]], m)); for (const s of [-1, 1]) bracket(p, m, x + s * 0.6, 19.75, 20.4, 0, 0.45, 0.2);
  p.detail(0.05, () => { for (let i = 0; i < 6; i++) { const [a, b] = [r2[i], r2[i + 1]]; for (let k = 0; k < 4; k++) { const t = k / 4, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t - 0.04; p.box('iron#2b2c2d', u - 0.013, u + 0.013, 20.62, 21.5, v - 0.013, v + 0.013, true); } } }); p.curve(() => p.run(r2, [[-0.07, 21.48], [0, 21.48], [0, 21.55], [-0.07, 21.55]], 'iron#2b2c2d'));
  cartouche(p, m, x, 24.0, 1.2, 0.04); for (const s of [-1, 1]) garland(p, m, x + s * 0.95 - 0.35, x + s * 0.95 + 0.35, 24.5, 0.06, 0.3, 0.07);
  // gable over the eaves
  p.box(m, x - 1.15, x + 1.15, 28.1, 28.95, -0.9, 0.35, true); p.arc(m, x, 28.95, 0, 1.15, -0.8, 0.32, 0, Math.PI, 14); p.arc(m, x, 28.95, 1.0, 1.25, -0.85, 0.42, 0, Math.PI, 14); cartouche(p, m, x, 29.0, 1.0, 0.36); for (const s of [-1, 1]) p.arc(m, x + s * 1.3, 28.42, 0, 0.32, -0.5, 0.3, 0, Math.PI * 2, 10); p.pane({ x, w: 0.8, lo: 28.2, hi: 28.85 }, 0.36, 'sash#3a322c', 2, 1, 0.06, '#38424a');
}
export function storeys2(p: Part, L: number, axes: number[], ends: [number, number, number][]): void {
  const inner = axes.filter((x) => !ends.some(([e]) => Math.abs(e - x) < 0.1)); for (const [x, w] of ends) bay2(p, x, w);
  for (const x of axes) { const g: Gap = { x, w: 1.3, lo: 9.4, hi: 11.9, rise: 0.65 }; hem(p, MILK, g, 0, 0.24, 0.08); }
  // strips of white, fields of green between the windows
  for (const x of inner) { for (const s of [-1, 1]) p.box(MILK, x + s * 0.78 - 0.17, x + s * 0.78 + 0.17, 13.1, 23.6, 0, 0.05); for (const [a, b] of [[12.95, 13.55], [15.75, 17.35], [19.55, 21.15], [23.45, 23.8]]) p.box(MILK, x - 0.62, x + 0.62, a, b, 0, 0.05); for (const y of [13.55, 17.35, 21.15]) p.box(MILK, x - 0.78, x + 0.78, y - 0.13, y, 0, 0.16, true); }
  p.box(MILK, 0, L, 23.8, 26.4, 0, 0.06); for (const x of inner) p.box(LEAF, x - 0.6, x + 0.6, 24.3, 25.6, 0.06, 0.075); p.box(MILK, 0, L, 12.5, 12.95, 0, 0.12);
  slope(p, 0, L, 28.1, 0.6, 30.7, -0.9, 'metal#5f5a55');
}
/** the round corner: one arched window, above it a long green field with a cartouche */
export function corner2(p: Part, L: number): void {
  const R = 1.63, E = 0.845, h = R * E, f = new Part(), m = MILK, win: Win = { x: 0, w: 1.55, lo: 9.4, hi: 11.95, arch: true }; high(f, LEAF, -h, h, 8.8, 26.3, [win], 0.28); f.casement(win, -0.22, 'sash#3a322c', 2, 1); hem(f, m, { x: 0, w: 1.55, lo: 9.4, hi: 11.95, rise: 0.775 }, 0, 0.26, 0.09); key(f, m, 0, 12.2);
  f.box(m, -h, h, 12.5, 13.6, 0, 0.1); for (const s of [-1, 1]) f.box(m, s < 0 ? -h : h - 0.3, s < 0 ? -h + 0.3 : h, 13.6, 26.3, 0, 0.08); f.box(m, -h, h, 23.0, 23.3, 0, 0.1); f.box(m, -h, h, 25.7, 26.3, 0, 0.08); cartouche(f, m, 0, 21.7, 1.3, 0.05); garland(f, m, -0.8, 0.8, 22.5, 0.06, 0.4, 0.09); shield(f, m, 0, 24.2, 0.05, 0.5, 0.55);
  f.detail(0.08, () => { for (let y = 14; y < 21; y += 0.3) for (const s of [-1, 1]) f.box(m, s * 0.92 - 0.05, s * 0.92 + 0.05, y, y + 0.16, 0, 0.05); });
  // door of the bank under its blue sign
  glazed(f, { kind: 'bank', from: -2, width: 4, seed: 0.3 }, -h, h, 0.02, 3.2, -0.05, 'metal#b9bbbc', 3, [1], 0.12); f.box(NIGHT, -h, h, 3.2, 4.4, -0.1, 0.12); f.box('#25357a', -0.75, 0.75, 3.05, 4.5, 0.12, 0.26, true); f.box('#eceef0', -0.16, 0.16, 3.4, 4.2, 0.26, 0.265); f.box('#eceef0', -0.4, 0.16, 3.98, 4.2, 0.26, 0.265); f.box('#eceef0', 0.26, 0.42, 4.02, 4.2, 0.26, 0.265); glazed(f, { kind: 'hotel', from: -2, width: 4, seed: 0.7 }, -h, h, 4.4, 7.5, 0, STEEL2, 3, [], 0.07); f.box(NIGHT, -h, h, -0.5, 0.05, -0.1, 0.05);
  bend(p, f, L / 2, -R * Math.cos(E), R, 0, 0.5);
  const q = new Part(); fascia2(q, 2 * h); const c = new Part(); c.add(q, -h, 0, 0); bend(p, c, L / 2, -R * Math.cos(E), R, 0, 0.5);
  const ring = (o: Pt2[], k: Mat = m): void => p.curve(() => p.lathe(k, o.map(([d, y]): Pt2 => [R + d, y]), L / 2, -R * Math.cos(E), 12, -E, E)); ring([[0, 26.2], [0.1, 26.3], [0.14, 26.8], [0.5, 27.1], [0.85, 27.6], [0.9, 28.1], [-0.2, 28.2]]); ring([[0.6, 28.15], [-0.6, 30.7], [-1.5, 30.8]], 'metal#5f5a55');
  for (const s of [-1, 1]) { const u = L / 2 + s * 1.5; p.box('metal#2b2a28', u - 0.13, u + 0.13, 4.55, 5.2, 0.35, 0.61, true); p.box('lamp#ffdf9e', u - 0.1, u + 0.1, 4.62, 5.1, 0.38, 0.62); }
}

// ---------------------------------------------------------------- Tegetthoffstraße 1: white, with columns over two storeys at both ends

const CHALK1: Mat = '#d0cdc6', WTRIM: Mat = '#d4d1cb';
export function house1t(p: Part, L: number, ends: number[], mids: number[]): void {
  const m = WTRIM; for (const x of ends) {
    for (const s of [-1, 1]) { const u = x + s * 1.02; p.box(m, u - 0.42, u + 0.42, 10.45, 11.5, 0, 0.85, true); p.detail(0.1, () => p.prism(m, [[u, 10.65], [u + 0.22, 10.97], [u, 11.3], [u - 0.22, 10.97]], 0.85, 0.9)); p.column(m, u, 0.42, 11.5, 18.0, 0.32, 14, 0.5); leaves(p, m, u, 17.75, 0.95, 0.72, 0.72); p.box(m, u - 0.42, u + 0.42, 18.7, 19.2, 0, 0.82, true); p.column(m, u, 0.3, 20.2, 22.6, 0.24, 10, 0.42); leaves(p, m, u, 22.4, 0.6, 0.5, 0.5); p.box(m, u - 0.36, u + 0.36, 22.95, 23.4, 0, 0.6, true);
      // console rolled up at both ends under the balcony
      bracket(p, m, u, 8.3, 10.1, 0, 0.95, 0.44); for (const [y, z, r] of [[9.75, 0.86, 0.3], [8.4, 0.2, 0.2]]) p.on([u - 0.22, z], [u - 0.22, z - 1], (q) => { q.arc(m, 0, y, 0, r, -0.5, 0.02, 0, Math.PI * 2, 12); }); }
    ledge(p, m, x - 1.62, x + 1.62, 0.95, [[-0.9, 10.02], [-0.05, 10.08], [0.04, 10.2], [0.12, 10.34], [0.12, 10.46], [-0.95, 10.5]]); p.railing('iron#2b2b2c', x - 0.6, x + 0.6, 10.5, 0.95, 0.86, 0.13, 0.03);
    ledge(p, m, x - 1.55, x + 1.55, 0.82, [[-0.8, 19.2], [0.0, 19.22], [0.1, 19.4], [0.3, 19.6], [0.32, 19.8], [-0.85, 20.05]]); ledge(p, m, x - 1.5, x + 1.5, 0.6, [[-0.6, 23.35], [0, 23.38], [0.1, 23.6], [0.4, 23.9], [0.42, 24.18], [-0.65, 24.35]]); p.box(CHALK1, x - 1.4, x + 1.4, 24.2, 25.7, -0.4, 0.35, true); p.box(m, x - 1.5, x + 1.5, 25.7, 25.95, -0.4, 0.5, true);
  }
  for (const x of mids) for (const y of [11.6, 15.6]) { p.box(m, x - 1.5, x + 1.5, y - 0.22, y - 0.02, 0, 0.24, true); for (const s of [-1, 0, 1]) mask(p, m, x + s * 1.25, y - 0.42, 0.06, 0.26, false); p.column(m, x, 0.06, y, y + 2.1, 0.1, 8, 0.24); p.box(m, x - 1.4, x + 1.4, y + 2.35, y + 2.55, 0, 0.18, true); }
  for (const x of mids) p.column(m, x, 0.04, 20.35, 21.75, 0.09, 8, 0.22); p.detail(0.1, () => { for (let x = 0.4; x < L; x += 0.95) if (!ends.some((e) => Math.abs(e - x) < 1.6)) mask(p, m, x, 18.9, 0.08, 0.34, true); });
  // pavilions over both ends, set back a little behind the cornice
  for (const [a, b] of [[0, 4.05], [12.3, L]]) { const c = (a + b) / 2, w: Win = { x: c, w: 1.3, lo: 26.5, hi: 28.3 }; p.wall(CHALK1, a, b, 25.4, 29.5, [w], 0.05, 0.05); p.casement(w, 0.01, 'sash#4b362c', 2, 1); for (const u of [a + 0.35, b - 0.35]) p.box(m, u - 0.3, u + 0.3, 25.4, 28.9, 0.05, 0.2, true); ledge(p, m, a, b, 0.05, [[0, 28.85], [0.1, 28.95], [0.14, 29.15], [0.38, 29.35], [0.4, 29.55], [-0.3, 29.7]]); }
  // ground floor and the low storeys over it
  const list: Bay[] = [{ x: 2.0, w: 2.6, hi: 3.3, shop: 'shoes', panes: 2, door: 0 }, { x: 6.0, w: 3.3, hi: 3.3, shop: 'shoes', panes: 3, board: 'RICHTER', at: 3.36, m: '#27568c' }, { x: 10.1, w: 3.3, hi: 3.3, shop: 'fashion', panes: 3 }, { x: 14.1, w: 2.6, hi: 3.3, shop: 'fashion', panes: 2, door: 1 }];
  pierced(p, CHALK1, 0, L, -0.5, 3.95, list.map(gap), 0.28); plinth(p, '#a19c93', 0, L, 0.4, 0.08, list.map(gap)); fills(p, list); ledge(p, m, 0, L, 0, [[0, 3.86], [0.14, 3.94], [0.22, 4.06], [0, 4.14]]); ledge(p, m, 0, L, 0, [[0, 6.72], [0.16, 6.8], [0.26, 6.96], [0, 7.04]]);
  for (const x of mids) { for (const s of [-1, 1]) { leaves(p, m, x + s * 1.45, 9.35, 0.55, 0.16, 0.3); } p.railing('iron#2b2b2c', x - 1.2, x + 1.2, 7.2, 0.9, 0.1, 0.13, 0.03); }
  p.box('#4d9fc4', 7.5, 8.6, 4.4, 5.9, 0.35, 0.5, true); p.text('#e9eef0', 'SCHUHHAUS', 8.05, 5.05, 0.15, 0.501, 0, 6.6);
}

// ---------------------------------------------------------------- the monastery in Gluckgasse 4: grey plaster, windows that are only drawn

const ASH: Mat = '#aaa79f', SAND: Mat = '#a5a196', FRAME: Mat = '#ada48f';
function blind4(p: Part, o: Gap, sash = false): void { p.flat(sash ? 'glass#39434a' : '#a09c93', o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, -0.16); if (sash) p.pane({ x: o.x, w: o.w, lo: o.lo, hi: o.hi }, -0.15, 'sash#4e3630', 2, 2, 0.06); hem(p, FRAME, o, 0, 0.17, 0.05); p.box(FRAME, o.x - o.w / 2 - 0.17, o.x - o.w / 2, o.lo, o.hi - (o.rise ?? 0), 0, 0.05); p.box(FRAME, o.x + o.w / 2, o.x + o.w / 2 + 0.17, o.lo, o.hi - (o.rise ?? 0), 0, 0.05); p.box('#6b665f', o.x - o.w / 2 - 0.25, o.x + o.w / 2 + 0.25, o.lo - 0.1, o.lo, 0, 0.12, true); }
/** one of the two blocks: courses below, two storeys above */
export function block4(p: Part, L: number, xs: number[], open: number[]): void {
  const rows: Pt2[] = [[2.0, 4.6], [6.35, 8.6], [9.85, 11.7]], gaps = rows.flatMap(([lo, hi], k) => xs.map((x, i) => ({ x, w: k ? 1.0 : 1.15, lo, hi, rise: k ? 0.5 : 0.57, sash: k > 0 && open.includes(i) }))), bands: Pt2[] = [[-0.5, 5.6], [5.6, 9.4], [9.4, 12.5]];
  bands.forEach(([a, b], k) => pierced(p, ASH, 0, L, a, b, gaps.filter((g) => g.lo > a && g.hi < b), 0.17)); gaps.forEach((g) => blind4(p, g, g.sash)); p.courses('#adaaa2', 0, L, 0.95, 5.3, 0, 0.03, 0.45, gaps.filter((g) => g.lo < 3).map((g) => ({ x: g.x, w: g.w + 0.5, lo: 0, hi: g.hi + 0.25 })), 1.4, 0.03); p.box('#a19c92', 0, L, -0.5, 0.9, 0, 0.09); for (const x of xs) p.box(FRAME, x - 0.75, x + 0.75, 0.9, 1.9, 0, 0.05);
  ledge(p, SAND, 0, L, 0, [[0, 5.32], [0.06, 5.4], [0.08, 5.62], [0.17, 5.74], [0, 5.84]]); ledge(p, SAND, 0, L, 0, [[0, 9.38], [0.07, 9.44], [0.07, 9.56], [0, 9.62]]); ledge(p, ASH, 0, L, 0, [[0, 11.95], [0.12, 12.1], [0.32, 12.3], [0.4, 12.42], [0.4, 12.55], [0, 12.7]]);
}
/** wall before the yard, W long, with the gate: stands free, so it has a back and a top */
export function yard4(p: Part, W: number): void {
  const w: Gap = { x: 3.2, w: 1.25, lo: 1.75, hi: 4.35, rise: 0.62 }, v: Gap = { x: 12.6, w: 1.1, lo: 1.95, hi: 4.35, rise: 0.55 }, g: Gap = { x: 8.2, w: 2.35, lo: 0, hi: 4.55, rise: 1.17 }, up: Gap[] = [{ x: 3.3, w: 1.05, lo: 6.4, hi: 8.5, rise: 0.52 }, ...[7.2, 8.2, 9.2].map((x): Gap => ({ x, w: 0.86, lo: 6.4, hi: 8.5, rise: 0.43 })), { x: 12.3, w: 0.95, lo: 6.4, hi: 8.45, rise: 0.47 }];
  pierced(p, ASH, 0, W, -0.5, 5.6, [w, g, v], 0.17); pierced(p, ASH, 0, W, 5.6, 9.35, up, 0.17); for (const o of [w, v, ...up]) blind4(p, o); for (const o of [w, v]) p.box(FRAME, o.x - o.w / 2 - 0.17, o.x + o.w / 2 + 0.17, 0.75, o.lo - 0.1, 0, 0.05); p.box('#a19c92', 0, g.x - 1.6, -0.5, 0.75, 0, 0.08); p.box('#a19c92', g.x + 1.6, W, -0.5, 0.75, 0, 0.08);
  p.box(ASH, 0, W, -0.5, 9.35, -0.5, -0.45, true); p.box('#8a857c', -0.02, W + 0.02, 9.35, 9.45, -0.6, 0.14, true); ledge(p, SAND, 0, W, 0, [[0, 5.32], [0.06, 5.4], [0.08, 5.62], [0.17, 5.74], [0, 5.84]]);
  hem(p, FRAME, g, 0, 0.26, 0.12); for (const s of [-1, 1]) { p.box(FRAME, g.x + s * 1.3 - 0.13, g.x + s * 1.3 + 0.13, 0, 3.4, 0, 0.12); p.box(SAND, g.x + s * 1.75 - 0.07, g.x + s * 1.75 + 0.07, 0.75, 5.3, 0, 0.06); } const d: Mat = 'sash#40292c'; p.box(d, g.x - 1.17, g.x + 1.17, 0.02, 3.4, -0.3, -0.16); p.arc(d, g.x, 3.38, 0, 1.17, -0.3, -0.15, 0, Math.PI, 14);
  for (const s of [-1, 1]) { const u = g.x + s * 0.58; for (const [a, b] of [[0.3, 1.0], [1.15, 2.9]]) { p.box('sash#4d3336', u - 0.42, u + 0.42, a, b, -0.16, -0.13); p.box(d, u - 0.32, u + 0.32, a + 0.1, b - 0.1, -0.13, -0.115); } } p.box('sash#4d3336', g.x - 1.17, g.x + 1.17, 3.25, 3.42, -0.16, -0.08); for (let k = 1; k < 8; k++) { const a = (k * Math.PI) / 8; p.limb('sash#5a3d40', [g.x + Math.cos(a) * 0.25, 3.45 + Math.sin(a) * 0.25, -0.14], [g.x + Math.cos(a) * 1.0, 3.45 + Math.sin(a) * 1.0, -0.14], 0.03, 0.05, 4); } p.box('#e4e2da', g.x + 1.55, g.x + 1.8, 4.5, 4.72, 0.06, 0.08); p.text('#2b2b2b', '4', g.x + 1.67, 4.55, 0.13, 0.081); p.box('#dddcd6', g.x - 0.75, g.x - 0.45, 1.5, 1.75, -0.115, -0.105);
  for (const x of [0, W]) p.quad(ASH, ...((x ? [[x, -0.5, 0], [x, -0.5, -0.5], [x, 9.35, -0.5], [x, 9.35, 0]] : [[x, -0.5, -0.5], [x, -0.5, 0], [x, 9.35, 0], [x, 9.35, -0.5]]) as [V3, V3, V3, V3]));
}
export const boardText = (p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number): void => p.text(m, s, x, y, h, z, 0.05, 6.6);
