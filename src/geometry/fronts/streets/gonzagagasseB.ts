import type { Pt2 } from '../../../types';
import { statue } from '../../heroes/eastKit';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { base, none, placed, roofed, share } from './ringKit';
import { deep, parapet, pier, window, type Dress } from './textilKit';

/** Gonzagagasse 17 (Eßlinggasse 11) and 19 (Zelinkagasse 8): one front for two houses, pink storeys over white blocks, a portal of four columns with four women on the seam between them. */
const S = 'gonzaga', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const C = { wall: '#c3a696', trim: '#cfccc6', rough: '#cbc8c2', shade: '#aaa7a1', foot: '#bdb096', sash: 'sash#4d5553', dark: 'sash#2b2b2c', pale: 'sash#b4b6b8' } as const;
/** the zero of no. 19 lies higher */
const UP = -0.29;
const up = <X>(r: X): X => (Array.isArray(r) ? r.map(up) : r && typeof r === 'object' ? Object.fromEntries(Object.entries(r).map(([k, v]) => [k, k === 'y' ? (v as number[]).map((n) => n + UP) : k === 'lo' || k === 'hi' ? (v as number) + UP : typeof v === 'object' && k !== 'sash' ? up(v) : v])) : r) as X;
const raise = (f: Pieces[string]): Pieces[string] => (p, a) => { const t = new Part(); f(t, a); p.add(t, 0, UP, 0); };
const at = (q: Part, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, 0, 0, z); };

// ---------------------------------------------------------------- the storeys
const first = (cap: 'leaves' | 'ionic', o: Partial<Dress> = {}): Dress => ({ h: 0.56, lo: 11.55, hi: 13.85, f: [0.08, 0.05], pier: { w: 0.26, d: 0.16, cap }, ap: { y: 10.92, as: 'bal', d: 0.18 }, top: 14.86, out: 0.34, ...o });
const D2 = first('leaves'), D2w = first('leaves', { h: 0.66 }), D2r = first('ionic', { top: 14.5, rise: 0.5, round: true, out: 0.45, field: C.shade });
const third = (o: Partial<Dress> = {}): Dress => ({ h: 0.56, lo: 15.82, hi: 18.05, f: [0.08, 0.05], pier: { w: 0.24, d: 0.14, cap: 'leaves' }, ap: { y: 15.0, as: 'panel', d: 0.2 }, top: 18.98, out: 0.44, rise: 0.58, field: C.shade, ...o });
const D3 = third(), D3r = third({ round: true, rise: 0.5 }), D3w = third({ h: 0.66, ap: { y: 15.0, as: 'bal', d: 0.32 } }), D3wr = { ...D3w, round: true, rise: 0.54 }, D3c = third({ pier: undefined, f: [0.18, 0.08], con: 0.62, fz: 0.26, ap: undefined });
const D4: Dress = { h: 0.52, lo: 20.24, hi: 22.3, f: [0.15, 0.06], top: 22.78, out: 0.2 };
/** round-headed window in the projecting parts of no. 19 */
const arched = (q: Part, x: number, z: number, lo: number, hi: number, top: number, gable: number, ap: number): void => stamp(q, `gz19 arch ${lo}${gable}`, x, 0, z, (t) => {
  const h = 0.62, y = hi - h; t.arc(C.trim, 0, y, h, h + 0.1, 0, 0.08, 0, Math.PI, 12); t.arc(C.trim, 0, y, h + 0.1, h + 0.17, 0, 0.12, 0, Math.PI, 12); for (const s of [-1, 1]) { t.box(C.trim, s * (h + 0.085) - 0.085, s * (h + 0.085) + 0.085, lo, y, 0, 0.09); pier(t, C.trim, s * (h + 0.36), 0.3, lo, hi + 0.12, 0.17, 'leaves'); t.box(C.trim, s * (h + 0.36) - 0.18, s * (h + 0.36) + 0.18, ap, lo, 0, 0.36); } t.box(C.trim, -h - 0.2, h + 0.2, ap, lo - 0.02, 0, 0.04); parapet(t, C.trim, -h - 0.18, h + 0.18, ap, lo, 0.34);
  if (gable) { roofed(t, C.trim, h + 0.2, hi + 0.12, top, { out: 0.45, rise: gable, brackets: 0 }); t.prism(C.shade, [[-0.95, top], [0.95, top], [0, top + gable * 0.9]], 0, 0.12); } else roofed(t, C.trim, h + 0.22, hi + 0.12, top, { out: 0.36, brackets: 0 }); t.detail(0.09, () => { for (const s of [-1, 1]) leaf(t, C.trim, [s * 0.2, hi + 0.06], [s * 0.58, hi - 0.1], 0.2, 0.02, 0.07, 0, true); rosette(t, C.trim, 0, hi + 0.12, 0.08, 0.2); });
});
/** rows of corner blocks, long and short */
const quoin = (q: Part, x: number, dir: 1 | -1, z: number, y0 = 11.0, y1 = 19.7): void => { const n = Math.round((y1 - y0) / 0.44), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const w = k % 2 ? 0.42 : 0.7; q.box(C.trim, dir > 0 ? x : x - w, dir > 0 ? x + w : x, y0 + k * h + 0.035, y0 + (k + 1) * h - 0.035, z, z + 0.08); } };
/** curling band under the cornice */
const tendril = (q: Part, L: number, zs: (x: number) => number): void => q.detail(0.08, () => { const n = Math.round(L / 0.62), s = L / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * s; stamp(q, `gz tendril ${k % 2}`, x, 23.28, zs(x), (t) => { const e = k % 2 ? 1 : -1; rosette(t, C.trim, 0, 0, 0.02, 0.17); leaf(t, C.trim, [-0.3, e * 0.12], [-0.02, -e * 0.16], 0.13, 0.01, 0.05, 0.06, true); leaf(t, C.trim, [0.02, e * 0.16], [0.3, -e * 0.12], 0.13, 0.01, 0.05, -0.06, true); }); } });

// ---------------------------------------------------------------- ground floor
const G = { top: 6.44, wall: C.rough, trim: C.trim, rough: C.rough, course: 0.44, len: 40, deep: 0.085, foot: [0.42, 0.14, C.foot] as [number, number, Mat], to: 5.32 };
const high = (x: number): Hole => ({ x, w: 1.24, lo: 1.8, hi: 4.25, arch: true, as: 'sash', m: C.sash, ring: 0.05, out: 0.04, wedge: 0.8, half: 1.32, cols: 2, rows: 2 }), long = (x: number): Hole => ({ ...high(x), lo: 0.46, as: 'none', open: true });
const show = (q: Part, x: number, z = 0, w = 1.24, hi = 4.25, lo = 0.46): void => at(q, z, (t) => { const y = hi - w / 2; t.pane({ x, w, lo, hi, arch: true }, -0.27, C.sash, 1, 0, 0.07, '#3d4746'); t.box(C.sash, x - w / 2, x + w / 2, y - 0.1, y + 0.02, -0.27, -0.16); t.box(C.foot, x - w / 2, x + w / 2, -0.5, lo, -0.3, 0.02); });
/** shelf at breast height, open windows of the cellar with a lattice under it */
const shelf = (q: Part, a: number, b: number, z: number, gaps: ReadonlyArray<readonly [number, number]>, cellars: readonly number[]): void => at(q, z, (t) => {
  let x = a; for (const [c, h] of [...gaps, [b + 9, 9]] as const) { const e = Math.min(b, c - h); if (e - x > 0.05) { t.box(C.foot, x, e, 1.6, 1.68, 0, 0.12); t.box(C.foot, x, e, 1.68, 1.8, 0, 0.17); t.box(C.rough, x, e, 0.42, 1.6, 0, 0.085); } x = c + h; }
  for (const c of cellars) { t.box('#232524', c - 0.62, c + 0.62, 0.42, 1.52, 0.09, 0.1); panel(t, 'iron#4c5250', c - 0.62, c + 0.62, 0.42, 1.52, 0.1, 0.05, 0.03); t.detail(0.03, () => { for (let k = -3; k < 5; k++) for (const s of [-1, 1]) { const u = (v: number): number => c - s * 0.62 + s * (k * 0.3 + (v - 0.42) * 1.0); const lo = Math.max(0.42, 0.42 - k * 0.3), hi = Math.min(1.52, 0.42 + 1.24 - k * 0.3); if (hi - lo > 0.1) t.limb('iron#4c5250', [u(lo), lo, 0.12], [u(hi), hi, 0.12], 0.011, 0.011, 4); } }); }
});
/** the corner: big moulded arch between fluted giants with ionic heads */
const cornerArch = (q: Part, x: number, z: number, piers: ReadonlyArray<readonly [number, number]>, door: boolean, dir: 1 | -1): void => at(q, z, (t) => {
  const w = 1.86, hi = 4.5, r = w / 2, y = hi - r; for (const [d, e, o] of [[0, 0.12, 0.06], [0.12, 0.3, 0.11], [0.3, 0.42, 0.17]] as const) t.arc(C.trim, x, y, r + d, r + e, 0, o, 0, Math.PI, 18);
  for (const s of [-1, 1]) { t.box(C.trim, x + s * (r + 0.21) - 0.21, x + s * (r + 0.21) + 0.21, 1.8, y - 0.16, 0, 0.08); t.box(C.trim, x + s * (r + 0.21) - 0.25, x + s * (r + 0.21) + 0.25, y - 0.16, y, 0, 0.17); t.box(C.foot, x + s * (r + 0.21) - 0.24, x + s * (r + 0.21) + 0.24, 1.62, 1.8, 0, 0.17); }
  scroll(t, C.trim, x, hi + 0.02, hi + 0.66, 0.05, 0.3, 0.34); t.box(C.trim, x - 0.24, x + 0.24, hi + 0.66, hi + 0.76, 0, 0.36);
  for (const [c, u] of piers) { t.box(C.foot, c - u / 2 - 0.12, c + u / 2 + 0.12, -0.8, 0.42, 0, 0.34); t.box(C.trim, c - u / 2 - 0.08, c + u / 2 + 0.08, 0.42, 1.62, 0, 0.28); t.box(C.foot, c - u / 2 - 0.13, c + u / 2 + 0.13, 1.62, 1.8, 0, 0.33); pier(t, C.trim, c, u, 1.8, 5.28, 0.17, 'ionic', { flutes: u > 0.6 ? 7 : 4, dark: C.shade, foot: 0.3 }); }
  if (door) { t.pane({ x, w, lo: y - 0.05, hi, arch: true }, -0.32, C.dark, 1, 0, 0.07, '#4a5a5e'); t.box(C.dark, x - r, x + r, y - 0.2, y, -0.32, -0.2); t.box('#26282a', x - r, x + r, 0, y - 0.2, -0.95, -0.9); for (const s of [-1, 1]) t.box(C.rough, s < 0 ? x - r - 0.04 : x + r, s < 0 ? x - r : x + r + 0.04, -0.3, y, -0.9, -0.3); t.pane({ x: x + dir * 0.3, w: 1.1, lo: 0.6, hi: 3.3 }, -0.9, C.dark, 1, 0, 0.08, '#39403f'); for (let k = 0; k < 4; k++) t.box('#a9a59a', x - r - 0.25, x + r + 0.25, -0.8, 0.45 - k * 0.15, k === 0 ? -0.95 : 0.02 + (k - 1) * 0.3, 0.02 + k * 0.3 + (k ? 0 : 0.3)); }
});
/** columns, gate and women of the portal; dir 1: the seam to the neighbour lies to the right */
const portal = (q: Part, x: number, dir: 1 | -1, z: number, no: string): void => {
  const w = 2.42, r = w / 2, hi = 4.62, y = hi - r, inner = x + dir * 1.62, outer = x - dir * 2.02;
  at(q, z, (t) => {
    for (const [d, e, o] of [[0, 0.1, 0.05], [0.1, 0.28, 0.1], [0.28, 0.38, 0.15]] as const) t.arc(C.trim, x, y, r + d, r + e, 0, o, 0, Math.PI, 20);
    for (const s of [-1, 1] as const) { t.box(C.trim, x + s * (r + 0.19) - 0.19, x + s * (r + 0.19) + 0.19, 0.42, y - 0.14, 0, 0.07); t.box(C.foot, x + s * (r + 0.19) - 0.21, x + s * (r + 0.19) + 0.21, -0.6, 0.42, 0, 0.14); t.box(C.trim, x + s * (r + 0.19) - 0.24, x + s * (r + 0.19) + 0.24, y - 0.14, y, 0, 0.16); stamp(t, `gz nymph ${s}`, x + s * 0.98, 4.62, 0.03, (u) => { u.limb(C.trim, [0, -0.1, 0.08], [s * 0.18, 0.36, 0.1], 0.14, 0.12, 6); u.ball(C.trim, [s * 0.2, 0.58, 0.12], [0.09, 0.115, 0.1], 7); u.limb(C.trim, [s * 0.1, 0.3, 0.12], [-s * 0.36, 0.42, 0.12], 0.05, 0.035, 5); u.limb(C.trim, [s * 0.2, 0.34, 0.1], [s * 0.42, 0.06, 0.12], 0.05, 0.04, 5); u.limb(C.trim, [0, -0.08, 0.08], [s * 0.34, -0.5, 0.06], 0.13, 0.05, 6); u.arc(C.trim, -s * 0.42, 0.46, 0.07, 0.12, 0.02, 0.08, 0, Math.PI * 2, 9); u.detail(0.1, () => { leaf(u, C.trim, [s * 0.24, 0.3], [s * 0.62, 0.42], 0.26, 0.02, 0.09, 0.05, true); leaf(u, C.trim, [s * 0.26, 0.1], [s * 0.56, -0.24], 0.24, 0.02, 0.08, 0, true); leaf(u, C.trim, [s * 0.36, -0.46], [s * 0.42, -1.0], 0.2, 0.02, 0.07, 0, true); }); }); }
    scroll(t, C.trim, x, hi + 0.02, hi + 0.66, 0.04, 0.34, 0.36); t.box(C.trim, x - 0.25, x + 0.25, hi + 0.64, hi + 0.74, 0, 0.4);
    // columns with their piece of the ledge, women on slate slabs
    for (const c of [outer, inner]) {
      const slim = c === inner ? 0.36 : 0.44; t.box(C.foot, c - slim - 0.06, c + slim + 0.06, -0.8, 0.5, 0, 0.94); t.box(C.trim, c - slim + 0.04, c + slim - 0.04, 0.5, 1.6, 0, 0.84); t.box(C.shade, c - slim + 0.14, c + slim - 0.14, 0.62, 1.5, 0.84, 0.86); t.box(C.foot, c - slim - 0.04, c + slim + 0.04, 1.6, 1.8, 0, 0.92);
      t.lathe(C.trim, [[0.31, 1.8], [0.31, 1.88], [0.255, 1.96], [0.275, 2.04], [0.235, 2.12], [0.205, 5.02], [0.235, 5.06]], c, 0.5, 14); t.detail(0.05, () => { for (let k = 0; k < 7; k++) { const a = -1.35 + k * 0.45; t.limb(C.shade, [c + Math.sin(a) * 0.236, 2.3, 0.5 + Math.cos(a) * 0.236], [c + Math.sin(a) * 0.21, 4.9, 0.5 + Math.cos(a) * 0.21], 0.016, 0.014, 4); } }); t.box(C.trim, c - 0.3, c + 0.3, 5.18, 5.3, 0, 0.8); for (const s of [-1, 1]) t.arc(C.trim, c + s * 0.24, 5.12, 0, 0.12, 0.24, 0.77, 0, Math.PI * 2, 10); t.box(C.trim, c - 0.22, c + 0.22, 5.04, 5.18, 0.26, 0.74);
      t.box(C.trim, c - 0.27, c + 0.27, 5.3, 5.98, 0, 0.77); const o: Pt2[] = [[c - 0.27, 0], [c - 0.27, 0.77], [c + 0.27, 0.77], [c + 0.27, 0]]; t.run(o, [[0, 5.95], [0.08, 6.0], [0.1, 6.16], [0.24, 6.24], [0.3, 6.44], [0.3, 6.5], [-0.1, 6.54]], C.trim); t.box('metal#7d858a', c - 0.42, c + 0.42, 6.5, 6.82, 0.05, 0.95); statue(t, '#dcdbd7', c, 6.82, 0.5, 1.72, Math.round((x + c) * 3));
    }
    // the gate
    const z1 = -0.42, m: Mat = no === '17' ? C.dark : C.pale; t.pane({ x, w, lo: y + 0.02, hi, arch: true }, z1, m, no === '17' ? 1 : 2, 0, 0.09, '#3c4547'); t.box(m, x - r, x + r, y - 0.2, y + 0.05, z1, z1 + 0.16); t.box(m, x - r, x + r, -0.4, y - 0.18, z1 - 0.06, z1); t.box(m, x - 0.05, x + 0.05, 0, y - 0.2, z1, z1 + 0.08); for (const s of [-1, 1]) { const c = x + s * 0.62; t.arc(m, c, 2.5, 0.38, 0.45, z1, z1 + 0.07, 0, Math.PI, 12); for (const u of [-1, 1]) t.box(m, c + u * 0.415 - 0.035, c + u * 0.415 + 0.035, 0.95, 2.5, z1, z1 + 0.07); t.box(m, c - 0.45, c + 0.45, 0.88, 0.96, z1, z1 + 0.07); rosette(t, m, c, 2.45, z1 + 0.02, 0.3); panel(t, m, c - 0.34, c + 0.34, 1.05, 1.95, z1, 0.05, 0.04); panel(t, m, c - 0.45, c + 0.45, 0.12, 0.8, z1, 0.06, 0.05); if (no === '19') t.box('brass#a68a4c', c - 0.55, c + 0.55, 0.02, 0.48, z1, z1 + 0.02); }
    t.box('#8d877b', x - r, x + r, -1, 0.02, z1 - 0.05, 0.3); t.box('#24336a', x - 0.2, x + 0.2, 4.12, 4.42, z1 + 0.05, z1 + 0.07); t.detail(0.03, () => t.text('#eceae4', no, x, 4.2, 0.17, z1 + 0.072, 0, 6.4, true));
  });
};

// ---------------------------------------------------------------- no. 17
const L17 = 22.97, LE = 28.69, RG = 4.95, RP = 18.55, ZR = 0.35, ZP = 0.12, XG = [2.5, 6.15, 8.83, 11.51, 14.19, 16.87, 20.9], RE = 22.2, XE = [...Array.from({ length: 8 }, (_, i) => 1.4 + i * 2.74), 25.4];
const storeys = (q: Part, xs: readonly number[], z: (i: number) => number, d2: (i: number) => Dress | null, d3: (i: number) => Dress | null): void => xs.forEach((x, i) => { const a = d2(i), b = d3(i); if (a) window(q, C.trim, x, a, z(i)); if (b) window(q, C.trim, x, b, z(i)); window(q, C.trim, x, D4, z(i)); });
const no17G = base([{ ...G, a: 0, b: RG, z: ZR, course: 0, holes: [{ x: XG[0], w: 1.86, lo: -0.3, hi: 4.5, arch: true, as: 'none', open: true, ring: 0.02 }] }, { ...G, a: RG, b: RP, holes: [long(XG[1]), long(XG[2]), high(XG[3]), high(XG[4]), high(XG[5])] }, { ...G, a: RP, b: L17, z: ZP, course: 0, holes: [{ x: XG[6], w: 2.42, lo: -0.3, hi: 4.62, arch: true, as: 'none', open: true, ring: 0.02 }] }], (q) => {
  deep(q, C.foot, 0, RG, ZR + 0.14); deep(q, C.foot, RG, RP, 0.14); deep(q, C.foot, RP, L17, ZP + 0.14); cornerArch(q, XG[0], ZR, [[0.52, 0.8], [4.5, 0.5]], true, 1); for (const x of [XG[1], XG[2]]) show(q, x); shelf(q, RG, RP, 0, [[XG[1], 0.7], [XG[2], 0.7]], XG.slice(3, 6)); portal(q, XG[6], 1, ZP, '17');
  storeys(q, XG, (i) => (i === 0 ? ZR : i === 6 ? ZP : 0), (i) => (i === 0 || i === 6 ? D2w : D2), (i) => (i === 0 ? D3wr : i === 6 ? D3w : i % 3 === 1 ? D3r : D3)); quoin(q, 0, 1, ZR); quoin(q, RG, -1, ZR); quoin(q, RP, 1, ZP); quoin(q, L17, -1, ZP); quoin(q, 0, 1, ZR, 20.2, 22.7); tendril(q, L17, (x) => (x < RG ? ZR : x > RP ? ZP : 0)); bluePlate(q, 5.95, 5.02, 0.08, 'Gonzagagasse', undefined, 0.85);
});
const no17E = base([{ ...G, a: 0, b: RE, holes: XE.slice(0, 8).map((x, i) => (i > 4 ? long(x) : high(x))) }, { ...G, a: RE, b: LE, z: ZR, course: 0, holes: [{ x: XE[8], w: 1.86, lo: 0.42, hi: 4.5, arch: true, as: 'none', open: true, ring: 0.02 }] }], (q) => {
  deep(q, C.foot, 0, RE, 0.14); deep(q, C.foot, RE, LE, ZR + 0.14); for (const x of XE.slice(5, 8)) show(q, x); shelf(q, 0, RE, 0, XE.slice(5, 8).map((x) => [x, 0.7] as const), XE.slice(0, 5)); cornerArch(q, XE[8], ZR, [[22.55, 0.5], [23.3, 0.42], [27.32, 0.42], [28.17, 0.8]], false, 1); show(q, XE[8], ZR, 1.86, 4.5, 0.42);
  storeys(q, XE, (i) => (i === 8 ? ZR : 0), (i) => (i === 8 ? D2w : D2), (i) => (i === 8 ? D3w : i % 3 === 1 ? D3r : D3)); quoin(q, RE, 1, ZR); quoin(q, LE, -1, ZR); quoin(q, LE, -1, ZR, 20.2, 22.7); tendril(q, LE, (x) => (x > RE ? ZR : 0));
});
const rows17: FrontRow[] = [none, { ...flat, y: [6.44, 10.25], lo: 7.08, hi: 9.26, w: 1.14, sash: two, wall: C.rough, face: 'rough', course: 0.43, len: 2.74, deep: 0.08 }, { ...flat, y: [10.25, 14.9], lo: 11.55, hi: 13.85, w: 1.12, sash: two, face: 'joints', course: 0.38, len: 40 }, { ...flat, y: [14.9, 19.85], lo: 15.82, hi: 18.05, w: 1.12, sash: two, face: 'joints', course: 0.38, len: 40 }, { ...flat, y: [19.85, 25.7], lo: 20.24, hi: 22.3, w: 1.04, sash: two, face: 'joints', course: 0.38, len: 40 }];
const wideAt = (...k: number[]): FrontPlan['lines'][number]['rows'] => ({ '1': { bays: Object.fromEntries(k.map((i) => [i, { w: 1.34 }])) }, '2': { bays: Object.fromEntries(k.map((i) => [i, { w: 1.32 }])) }, '3': { bays: Object.fromEntries(k.map((i) => [i, { w: 1.32 }])) } });
const ledges: FrontMember[] = [{ is: 'cornice', y: [5.62, 6.5], d: 0.4, under: 'teeth', m: C.trim }, { is: 'belt', y: [6.62, 6.98], d: 0.1, m: C.trim }, { is: 'belt', y: [9.5, 9.62], d: 0.08, m: C.trim }, { is: 'cornice', y: [10.08, 10.92], d: 0.55, under: 'blocks', step: 0.42 }, { is: 'belt', y: [14.88, 15.0], d: 0.1 }, { is: 'cornice', y: [19.74, 20.12], d: 0.28, under: 'none' }, { is: 'belt', y: [22.86, 23.02], d: 0.1 }, { is: 'belt', y: [23.56, 23.78], d: 0.14, teeth: true }, { is: 'cornice', y: [23.95, 25.7], d: 1.02, under: 'corbels', step: 0.72, roof: 'metal#6b7174' }];
/** place on the scale of the axes */
const on = (xs: readonly number[], x: number, L: number): number => { if (x <= xs[0]) return -1 + x / xs[0]; for (let i = 0; i + 1 < xs.length; i++) if (x <= xs[i + 1]) return i + (x - xs[i]) / (xs[i + 1] - xs[i]); return xs.length - 1 + (x - xs[xs.length - 1]) / (L - xs[xs.length - 1]); };
const N17: FrontPlan = {
  house: 'context-1959', photos: ['commons:Gonzagagasse 24.JPG', 'commons:Gonzagagasse 25.JPG', 'commons:Esslinggasse 05.JPG'], shop: -1, open: true, top: 25.7, wall: C.wall, trim: C.trim, rough: C.rough, sashes: C.sash,
  lines: [{ edges: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], at: share(XE, LE), rows: wideAt(8), out: [[on(XE, RE, LE), 9, ZR]] }, { edges: [21], at: share(XG, L17), rows: wideAt(0, 6), out: [[-1, on(XG, RG, L17), ZR], [on(XG, RP, L17), 7, ZP]] }],
  rows: rows17, members: [...placed(S, [['No17E', 0], ['No17G', 1]]), ...ledges],
};

// ---------------------------------------------------------------- no. 19: the same house in the mirror, with segments on the first floor and round-headed windows in its projecting parts
const L19 = 23.51, LZ = 28.07, YG = XG.map((x) => 22.97 - x + 0.1).reverse(), QP = 4.4, QR = 18.1, YZ = [2.95, ...Array.from({ length: 8 }, (_, i) => 7.35 + i * 2.72)], QZ = 5.9; YG[6] = 20.75;
const storeys19 = (q: Part, xs: readonly number[], z: (i: number) => number, big: readonly number[]): void => xs.forEach((x, i) => { if (big.includes(i)) { arched(q, x, z(i), 11.55, 14.05, 14.86, 0, 10.92); arched(q, x, z(i), 15.82, 18.2, 19.02, 0.58, 15.0); } else { window(q, C.trim, x, D2r, z(i)); window(q, C.trim, x, D3c, z(i)); } window(q, C.trim, x, D4, z(i)); });
const no19G = base([{ ...G, a: 0, b: QP, z: ZP, course: 0, holes: [{ x: YG[0], w: 2.42, lo: -0.3, hi: 4.62, arch: true, as: 'none', open: true, ring: 0.02 }] }, { ...G, a: QP, b: QR, holes: [{ ...high(YG[1]), rows: 3 }, high(YG[2]), high(YG[3]), high(YG[4]), high(YG[5])] }, { ...G, a: QR, b: L19, z: ZR, course: 0, holes: [{ x: YG[6], w: 1.86, lo: -0.3, hi: 4.5, arch: true, as: 'none', open: true, ring: 0.02 }] }], (q) => {
  deep(q, C.foot, 0, QP, ZP + 0.14); deep(q, C.foot, QP, QR, 0.14); deep(q, C.foot, QR, L19, ZR + 0.14); portal(q, YG[0], -1, ZP, '19'); shelf(q, QP, QR, 0, [], YG.slice(2, 6)); cornerArch(q, YG[6], ZR, [[18.55, 0.5], [L19 - 0.52, 0.8]], true, -1);
  storeys19(q, YG, (i) => (i === 0 ? ZP : i === 6 ? ZR : 0), [0, 6]); quoin(q, 0, 1, ZP); quoin(q, QP, -1, ZP); quoin(q, QR, 1, ZR); quoin(q, L19, -1, ZR); for (const x of [QR + 0.35, L19 - 0.35]) at(q, ZR, (t) => pier(t, C.trim, x, 0.5, 20.14, 22.8, 0.07)); tendril(q, L19, (x) => (x < QP ? ZP : x > QR ? ZR : 0)); at(q, ZR, (t) => bluePlate(t, L19 - 0.75, 5.62, 0.02, 'Gonzagagasse', undefined, 0.85));
});
const no19Z = base([{ ...G, a: 0, b: QZ, z: ZR, course: 0, holes: [{ x: YZ[0], w: 1.86, lo: 0.42, hi: 4.5, arch: true, as: 'none', open: true, ring: 0.02 }] }, { ...G, a: QZ, b: LZ, holes: YZ.slice(1).map(high) }], (q) => {
  deep(q, C.foot, 0, QZ, ZR + 0.14); deep(q, C.foot, QZ, LZ, 0.14); cornerArch(q, YZ[0], ZR, [[0.52, 0.8], [1.35, 0.42], [4.7, 0.42], [5.5, 0.5]], false, 1); show(q, YZ[0], ZR, 1.86, 4.5, 0.42); shelf(q, QZ, LZ, 0, [], YZ.slice(1));
  storeys19(q, YZ, (i) => (i === 0 ? ZR : 0), [0]); quoin(q, 0, 1, ZR); quoin(q, QZ, -1, ZR); quoin(q, LZ, -1, 0); for (const x of [0.35, QZ - 0.35]) at(q, ZR, (t) => pier(t, C.trim, x, 0.5, 20.14, 22.8, 0.07)); tendril(q, LZ, (x) => (x < QZ ? ZR : 0)); at(q, ZR, (t) => bluePlate(t, 0.75, 5.62, 0.02, 'Zelinkagasse', undefined, 0.85));
});
const round19 = (...k: number[]): FrontPlan['lines'][number]['rows'] => ({ '1': { bays: Object.fromEntries(k.map((i) => [i, { w: 1.34 }])) }, '2': { bays: Object.fromEntries(k.map((i) => [i, { w: 1.24, arch: true, hi: 14.05 }])) }, '3': { bays: Object.fromEntries(k.map((i) => [i, { w: 1.24, arch: true, hi: 18.2 }])) } });
const N19: FrontPlan = {
  house: 'context-2291', photos: ['commons:Gonzagagasse 26.JPG', 'commons:Gonzagagasse 25.JPG', 'commons:Gonzagagasse 24.JPG'], shop: -1, open: true, top: 25.7 + UP, wall: C.wall, trim: C.trim, rough: C.rough, sashes: C.sash,
  lines: [{ edges: [15, 16, 17], at: share(YG, L19), rows: up(round19(0, 6)), out: [[-1, on(YG, QP, L19), ZP], [on(YG, QR, L19), 7, ZR]] }, { edges: [0, 1, 2, 3, 4, 5, 6, 7, 8], at: share(YZ, LZ), rows: up(round19(0)), out: [[-1, on(YZ, QZ, LZ), ZR]] }],
  rows: rows17.map((r, i) => (i ? up(r) : r)), members: [...placed(S, [['No19G', 0], ['No19Z', 1]]), ...up(ledges)],
};
export const frontsB: FrontPlan[] = [N17, N19];
export const gonzagaB: Pieces = { gonzagaNo17G: no17G, gonzagaNo17E: no17E, gonzagaNo19G: raise(no19G), gonzagaNo19Z: raise(no19Z) };
