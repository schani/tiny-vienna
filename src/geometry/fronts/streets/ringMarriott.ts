import type { Mat, Part } from '../../heroes/iconicKit';
import { oriel } from './bayKit';
import { letters } from './herrengassePieces';
import type { Hole } from './herrengassePieces';
import { even, house, type House, type Side } from './viertelKit';

/** Parkring 12a, Hotel Marriott of 1984 with its wings in Weihburggasse, Coburgbastei and Gartenbaupromenade, after photographs of Commons: brown stone below, pale stone above, bays of glass over three storeys, glazed storey on top. */

const FLAG: Mat = '#d3cdc4', BRN: Mat = '#ad9a80', CAGE: Mat = 'metal#cfcabd', NIGHT: Mat = 'metal#2e3a46', FOOT = 10.0, TOP = 26.1;
/** joints of the stone slabs */
const slabs = (q: Part, L: number, ys: number[], y0: number, y1: number, every: number, gaps: Array<[number, number]> = []): void => q.detail(0.05, () => { let a = 0; for (const [u, v] of [...gaps, [L, L]] as Array<[number, number]>) { if (u - a > 0.05) for (const y of ys) q.box('#8f887c', a, u, y - 0.012, y + 0.012, 0, 0.006); a = v; } for (let v = every / 2; v < L; v += every) q.box('#8f887c', v - 0.01, v + 0.01, y0, y1, 0, 0.006); });
/** glass two storeys high in a cage of pale metal: doors and panes below, small lights above, a fan under an arch */
const tall = (q: Part, x: number, w: number, o: { arch?: boolean; hi?: number; kind?: 'hotel' | 'generic' | 'restaurant' | 'cafe' | 'fashion'; door?: number }): void => {
  const { hi = 8.3, kind = 'generic', arch } = o, a = x - w / 2, b = x + w / 2, n = Math.max(2, Math.round(w / 1.05)), u = w / n, z = -0.32;
  for (let k = 0; k < n; k++) q.shop(kind, a + k * u + 0.05, a + (k + 1) * u - 0.05, 0.06, 3.0, z, { frame: CAGE, door: k === o.door, unit: [a, b] });
  q.box(CAGE, a, b, 3.0, 3.18, z - 0.05, z + 0.12, true); q.pane({ x, w, lo: 3.18, hi: 4.25 }, z, CAGE, n, 1, 0.09, '#46545c'); q.box(CAGE, a, b, 4.2, 4.34, z - 0.05, z + 0.1, true); q.pane({ x, w, lo: 4.34, hi, arch }, z, CAGE, n, 3, 0.09, '#3d4b54');
  if (arch) { const r = w / 2, y = hi - r; q.arc(CAGE, x, y, r * 0.42, r * 0.5, z, z + 0.08, 0, Math.PI, 12); for (let k = 1; k < 6; k++) { const t = (k * Math.PI) / 6; q.limb(CAGE, [x + Math.cos(t) * r * 0.46, y + Math.sin(t) * r * 0.46, z + 0.04], [x + Math.cos(t) * r * 0.98, y + Math.sin(t) * r * 0.98, z + 0.04], 0.04, 0.04, 4); } q.box(CAGE, a, b, y - 0.05, y + 0.05, z, z + 0.08); }
};
const open = (x: number, w: number, arch = false, hi = 8.3): Hole => ({ x, w, lo: -1, hi, arch, as: 'none', open: true, ring: 0 });
/** glazed storey over the stone, set back a little, with a flat roof behind */
const glazed = (q: Part, L: number, unit: number, y1 = 28.75): void => {
  const n = Math.round(L / unit), u = L / n, z = -0.55; q.quad('#a39d92', [0, TOP + 0.02, 0.0], [L, TOP + 0.02, 0.0], [L, TOP + 0.02, -1.6], [0, TOP + 0.02, -1.6]);
  for (let k = 0; k < n; k++) { q.pane({ x: (k + 0.5) * u, w: u * 0.62, lo: TOP + 0.15, hi: y1 - 0.12 }, z + 0.35, CAGE, 2, 1, 0.08, '#33414c'); q.box('metal#3b434a', (k + 0.18) * u, (k + 0.82) * u, y1 - 0.12, y1, z - 2.0, z + 0.45, true); for (const s of [0.18, 0.82]) q.version(3, () => q.quad('metal#4b565f', [(k + s) * u, TOP, s < 0.5 ? z : z + 0.35], [(k + s) * u, TOP, s < 0.5 ? z + 0.35 : z], [(k + s) * u, y1, s < 0.5 ? z + 0.35 : z], [(k + s) * u, y1, s < 0.5 ? z : z + 0.35])); q.pane({ x: k * u, w: u * 0.36, lo: TOP + 0.15, hi: y1 - 0.5 }, z, CAGE, 1, 1, 0.07, '#33414c'); }
  q.box('metal#8b8f90', 0, L, y1 - 0.5, y1 - 0.38, z - 3.6, z + 0.04, true);
};
/** wide bays: glass in three faces over three storeys, again over one, small dark window below */
const wide = (q: Part, L: number, xs: number[]): void => {
  for (const x of xs) { oriel(q, { c: x, half: 0.78, out: 0.42, slant: 0.42, y0: 11.55, y1: 18.75, floors: [[11.75, 13.9], [14.1, 16.25], [16.45, 18.6]], wall: CAGE, trim: CAGE, sash: CAGE, w: 1.46, cols: 2, rows: 2, side: 0.42, ledges: false }); oriel(q, { c: x, half: 0.78, out: 0.42, slant: 0.42, y0: 20.6, y1: 24.75, floors: [[20.8, 22.6], [22.8, 24.6]], wall: CAGE, trim: CAGE, sash: CAGE, w: 1.46, cols: 2, rows: 2, side: 0.42, ledges: false }); }
  for (let i = 0; i <= xs.length; i++) { const v = i === 0 ? xs[0] - 1.95 : i === xs.length ? xs[i - 1] + 1.95 : (xs[i - 1] + xs[i]) / 2; for (const s of [-1, 1]) q.box(FLAG, v + s * 0.19 - 0.12, v + s * 0.19 + 0.12, FOOT + 0.2, 24.95, 0, 0.16, true); }
  crown(q, L, xs.map((x) => [x - 1.45, x + 1.45])); glazed(q, L, 2.1);
};
/** belts that both kinds of front share */
const crown = (q: Part, L: number, gaps: Array<[number, number]> = []): void => { q.box(BRN, 0, L, 9.05, FOOT + 0.02, 0, 0.1, true); q.box(FLAG, 0, L, 19.05, 20.05, 0, 0.2, true); q.box(FLAG, 0, L, 24.95, TOP, 0, 0.22, true); slabs(q, L, [1.3, 2.9, 4.5, 6.1, 7.7], -0.6, 9.0, 60, gaps); };
/** narrow panes between deep fins of stone */
const fins = (q: Part, L: number, xs: number[], gaps: Array<[number, number]>): void => {
  for (const x of xs) for (const [y0, y1] of [[10.25, 19.05], [20.05, 24.95]]) { q.box(FLAG, x + 0.98, x + 1.3, y0, y1, 0, 0.3, true); q.box(CAGE, x + 0.92, x + 0.99, y0, y1, 0, 0.12); q.box(FLAG, x - 1.12, x - 0.96, y0, y1, 0, 0.14, true); q.box(CAGE, x - 0.04, x + 0.04, y0, y1, -0.2, 0.05); }
  crown(q, L, gaps); glazed(q, L, 3.0);
};
const awn = (q: Part, x: number, w: number): void => { q.box('cloth#2e6a55', x - w / 2, x + w / 2, 8.5, 8.68, 0.1, 0.42, true); q.box(CAGE, x - w / 2, x + w / 2, 8.68, 8.74, 0.1, 0.36, true); };
const W4 = [2.75, 6.55, 10.3, 14.1], look = { photos: ['commons:Gartenbaupromenade 05.JPG', 'commons:Gartenbaupromenade 06 Nr.2-4 Hotel Marriott.JPG', 'commons:Parkring Mariott.JPG', 'commons:Hotel Marriott Vienna.jpg'], top: TOP, foot: FOOT, wall: FLAG, trim: FLAG, base: BRN, rough: BRN, sashes: CAGE, ground: {}, members: [] } satisfies Partial<House>;
const wideRows: House['rows'] = [{ y: [FOOT, 19.2], lo: 10.35, hi: 18.95, w: 2.75, frame: 0, sill: false, sash: [3, 6] }, { y: [19.2, TOP], lo: 20.1, hi: 24.9, w: 2.75, frame: 0, sill: false, sash: [3, 3] }] as never;
const finRows: Side['rows'] = { 1: { w: 1.85, sash: [2, 4] }, 2: { w: 1.85, sash: [2, 2] } };
/** front with four wide bays */
const four = (edges: number[], L: number, kinds: Array<'hotel' | 'generic' | 'restaurant' | 'cafe' | 'fashion'>, names: string[] = []): Side => ({ edges, L, x: W4.map((x) => (x * L) / 16.83), holes: W4.map((x) => open((x * L) / 16.83, 2.9, true)), draw: (q, l) => { const xs = W4.map((x) => (x * l) / 16.83); wide(q, l, xs); xs.forEach((x, i) => { tall(q, x, 2.9, { arch: true, kind: kinds[i], door: i === 2 ? 1 : undefined }); awn(q, x, 3.0); if (names[i]) letters(q, '#e9e4d8', names[i], x, 3.1, 0.24, -0.18, 2.2, 0.03, false); }); } });
/** long front with fins; below, groups of glass between piers */
const long = (edges: number[], L: number, first: number, seed: number): Side => {
  const n = Math.max(2, Math.round(L / 2.85)), xs = even(L / n / 2, L - L / n / 2, n), g = Math.max(1, Math.round(L / 4.6)), gs = even(L / g / 2, L - L / g / 2, g), w = L / g - 1.15, kinds = ['generic', 'fashion', 'generic', 'cafe', 'generic'] as const;
  return { edges, L, x: xs, rows: finRows, holes: gs.map((x) => open(x, w, false, 8.2)), draw: (q, l) => { fins(q, l, xs, gs.map((x) => [x - w / 2, x + w / 2])); gs.forEach((x, i) => tall(q, x, w, { hi: 8.2, kind: kinds[(i + seed) % 5], door: i % 3 === first ? 1 : undefined })); for (let i = 0; i <= g; i++) { const v = (i * l) / g; for (const s of [-1, 1]) if (v + s * 0.24 > 0.1 && v + s * 0.24 < l - 0.1) q.box(BRN, v + s * 0.24 - 0.17, v + s * 0.24 + 0.17, -0.6, 9.05, 0, 0.14, true); } } };
};
/** pavilion of glass between the parts in Weihburggasse, two storeys higher */
const pavilion = (edges: number[], L: number, top: number): Side => ({ edges, L, x: even(1.3, L - 1.3, Math.max(2, Math.round(L / 2.4))), rows: finRows, holes: [open(L / 2, L - 1.6, false, 8.2)], draw: (q, l) => { crown(q, l, [[0.8, l - 0.8]]); tall(q, l / 2, l - 1.6, { hi: 8.2, kind: 'hotel', door: 2 }); const n = Math.max(2, Math.round(l / 1.3)); for (let k = 0; k < n; k++) q.pane({ x: ((k + 0.5) * l) / n, w: l / n - 0.05, lo: TOP + 0.05, hi: top }, 0.05, CAGE, 1, 2, 0.08, '#33414c'); q.box('metal#8b8f90', 0, l, top, top + 0.16, -0.5, 0.2, true); } });
const plain = (edges: number[], L: number): Side => ({ edges, L, x: [], draw: (q, l) => { crown(q, l); slabs(q, l, [11.6, 13.2, 14.8, 16.4, 18, 21.2, 22.6, 24], FOOT, TOP, 40); } });
export const M911 = house({
  ...look, key: 'mrt', house: 'context-911', atticTrim: [11, 12, 13], atticDepth: { 27: 0.72 }, rows: wideRows,
  sides: [
    plain([2], 2.6), plain([4], 2.55), long([7, 8], 16.58, 1, 0), long([12], 18.3, 0, 2), long([13], 8.4, 1, 3), { ...long([14], 8.48, 0, 4), draw: (q: Part, l: number): void => { long([14], 8.48, 0, 4).draw?.(q, l); letters(q, '#e8dcc0', 'GARTEN CAFE', 2.7, 3.55, 0.3, 0.24, 2.6, 0.04, false); } },
    plain([15], 0.42), plain([16], 1.3), plain([17], 1.3), plain([18], 0.44), long([19], 35.92, 2, 1), pavilion([23], 7.77, 28.2), pavilion([27, 28], 5.48, 28.4), pavilion([32], 7.78, 28.2),
    { ...long([38], 39.82, 1, 2) }, plain([39], 0.44), plain([40], 1.3), plain([41], 1.3), plain([42], 0.42), four([43], 16.83, ['restaurant', 'restaurant', 'hotel', 'hotel']), four([69], 16.83, ['hotel', 'hotel', 'generic', 'generic']), plain([70], 0.42), plain([71], 1.3), plain([72], 1.3), plain([73], 0.44), four([74], 16.54, ['generic', 'generic', 'cafe', 'cafe']), plain([76], 1.59), long([78], 60.43, 1, 1),
  ],
});
/** one bay in blue glass beside the entrance */
const blue = (key: string, id: string, L: number, y1: number): ReturnType<typeof house> => house({
  ...look, key, house: id, top: 29.9, rows: [{ y: [FOOT, 29.9], at: [] }] as never, wall: NIGHT,
  sides: [{ edges: [2], L, x: [], holes: [open(L / 2, L - 0.9, false, 8.2)], draw: (q, l) => { tall(q, l / 2, l - 0.9, { hi: 8.2, kind: 'hotel' }); const w = l - 0.1; q.pane({ x: l / 2, w, lo: FOOT, hi: 26 }, 0.02, NIGHT, 4, 15, 0.05, '#3b4c5c'); oriel(q, { c: l / 2, half: 0.62, out: 0.5, slant: 0.36, y0: 11.55, y1: 24.75, floors: [[11.75, 13.9], [14.1, 16.25], [16.45, 18.6], [18.8, 20.6], [20.8, 22.6], [22.8, 24.6]], wall: CAGE, trim: CAGE, sash: CAGE, w: 1.15, cols: 2, rows: 2, side: 0.36, ledges: false }); q.box(FLAG, 0, l, 24.95, TOP, 0, 0.22, true); q.pane({ x: l / 2, w: l - 0.05, lo: TOP + 0.05, hi: y1 }, 0.04, CAGE, 3, 3, 0.08, '#33414c'); q.box(CAGE, 0, l, y1, y1 + 0.14, -0.3, 0.15, true); } }],
});
const cheek = (e: number, L: number): Side => ({ edges: [e], L, x: [], ground: { wall: BRN }, draw: (q, l) => q.pane({ x: l / 2, w: l - 0.06, lo: FOOT, hi: 31.6 }, 0.03, NIGHT, 3, 19, 0.05, '#3b4c5c') });
export const M2536 = blue('mrtl', 'context-2536', 3.06, 29.4);
export const M2538 = blue('mrtr', 'context-2538', 2.65, 29.4);
export const M2537 = house({
  ...look, key: 'mrtm', house: 'context-2537', top: 31.8, wall: NIGHT, rows: [{ y: [FOOT, 31.8], at: [] }] as never,
  sides: [cheek(3, 2.6), {
    edges: [4], L: 7.01, x: [], holes: [open(3.5, 6.6, false, 9.4)],
    draw: (q, L) => {
      const c = L / 2, z = -0.3; for (let k = 0; k < 6; k++) q.shop('hotel', 0.25 + k * 1.09, 1.25 + k * 1.09, 0.06, 3.0, z, { frame: CAGE, door: k === 2 || k === 3, unit: [0.2, 6.8] }); q.box(CAGE, 0.2, 6.8, 3.0, 3.2, z, z + 0.15, true); q.pane({ x: c, w: 6.6, lo: 3.2, hi: 9.4 }, z, CAGE, 7, 5, 0.09, '#46545c');
      // canopy of glass on trusses, flags over it
      q.box(CAGE, -1.4, L + 1.4, 4.15, 4.3, 0, 5.2, true); q.box(CAGE, -1.4, L + 1.4, 3.45, 3.55, 5.0, 5.2, true); for (let k = 0; k <= 8; k++) { const x = -1.35 + (k * (L + 2.7)) / 8; q.box(CAGE, x - 0.04, x + 0.04, 3.5, 4.2, 5.1, 5.18); if (k < 8) q.limb(CAGE, [x, 3.5, 5.14], [x + (L + 2.7) / 8, 4.2, 5.14], 0.03, 0.03, 4); q.box(CAGE, x - 0.04, x + 0.04, 3.95, 4.15, 0, 5.1); } letters(q, '#a5231f', 'Vienna Marriott Hotel', c, 3.86, 0.42, 5.22, 6.2, 0.05);
      // blue wall with a great fan, two short bays, the round gable of glass
      q.pane({ x: c, w: L - 0.04, lo: FOOT, hi: 25.9 }, 0.02, NIGHT, 9, 15, 0.05, '#3b4c5c'); const r = 3.0, y = 10.2; q.box(CAGE, c - r - 0.2, c + r + 0.2, y - 0.25, y, 0, 0.55, true); q.arc(CAGE, c, y, r - 0.16, r + 0.1, 0.02, 0.5, 0, Math.PI, 26); q.arc('#46545c', c, y, 0, r - 0.1, 0.05, 0.2, 0, Math.PI, 26); q.arc(CAGE, c, y, r * 0.55, r * 0.6, 0.2, 0.28, 0, Math.PI, 22); q.arc(CAGE, c, y, 0, 0.5, 0.2, 0.3, 0, Math.PI, 12); for (let k = 0; k <= 12; k++) { const t = (k * Math.PI) / 12; q.limb(CAGE, [c + Math.cos(t) * 0.5, y + Math.sin(t) * 0.5, 0.24], [c + Math.cos(t) * r, y + Math.sin(t) * r, 0.24], 0.035, 0.035, 4); }
      for (const s of [-1, 1]) oriel(q, { c: c + s * 1.75, half: 0.62, out: 0.5, slant: 0.36, y0: 16.1, y1: 24.75, floors: [[16.45, 18.6], [18.8, 20.6], [20.8, 22.6], [22.8, 24.6]], wall: CAGE, trim: CAGE, sash: CAGE, w: 1.15, cols: 2, rows: 2, side: 0.36, ledges: false }); letters(q, '#b3261f', 'Marriott', c, 19.75, 0.9, 1.05, 3.6, 0.12);
      q.box(FLAG, 0, L, 24.95, TOP, 0, 0.22, true); q.pane({ x: c, w: L - 0.1, lo: TOP + 0.05, hi: 30.3 }, 0.04, CAGE, 7, 5, 0.08, '#33414c'); const R = 3.45, Y = 30.3; q.arc('#3a4954', c, Y, 0, R, -0.1, 0.05, 0, Math.PI, 28); q.arc(CAGE, c, Y, R - 0.08, R + 0.14, -0.6, 0.2, 0, Math.PI, 28); for (const f of [0.33, 0.66]) q.arc(CAGE, c, Y, R * f - 0.04, R * f + 0.04, 0.05, 0.12, 0, Math.PI, 22); for (let k = 0; k <= 12; k++) { const t = (k * Math.PI) / 12; q.limb(CAGE, [c, Y, 0.09], [c + Math.cos(t) * R, Y + Math.sin(t) * R, 0.09], 0.035, 0.035, 4); }
    },
  }, cheek(5, 2.43)],
});
