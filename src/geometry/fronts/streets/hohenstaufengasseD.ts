import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, volute } from '../../heroes/palaceKit';
import { festoon, mask } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, FrontRow, Pieces } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { dressAll, type Dress } from './houseKit';
import { bluePlate, S } from './hohenstaufengassePieces';
import { base, none, pil, placed, share } from './ringKit';
import { ledge, number } from './suedwestKit';

/** Hohenstaufengasse 2 with its glazed bay on the corner of Renngasse, and Wipplingerstraße 27, which goes on from it under the same eaves. Each piece stands on the plane z = 0 of its front, metres from its left end. */

const W = { wall: '#b9b6ac', trim: '#bebbb1', low: '#a9a59a', rough: '#aca89d', foot: '#8d8980', sash: 'sash#e1e1db' } as const, T = W.trim;
type Kind = 'pair' | 'one';
const LA = 34.37, XA = [2.9, 7.1, 10.4, 13.6, 16.95, 20.35, 23.65, 27.05, 31.5], LB = 19.36, XB = [2.85, 6.5, 9.68, 12.85, 16.5], LC = 4.1, isPair = (xs: readonly number[], x: number): boolean => x === xs[0] || x === xs[xs.length - 1];
const G = { top: 5.62, wall: W.low, trim: T, rough: W.rough, course: 0.47, len: 99, deep: 0.09, foot: [0.75, 0.12, W.foot] as [number, number, Mat] };
/** dressing of the four storeys; pairs are wider and have a gable, single windows a round hood */
const storeys = (h: number, kind: Kind): Dress[] => [{ half: h, lo: 6.12, hi: 9.2, frame: 0.2, out: 0.1, hood: ['level', 9.92, 0.26], bracket: 0 }, { half: h, lo: 11.98, hi: 14.52, frame: 0.2, out: 0.12, hood: [kind === 'pair' ? 'gable' : 'round', 15.6, 0.46, kind === 'pair' ? 0.9 : 0.62], bracket: 0.85 }, { half: h, lo: 17.36, hi: 19.62, frame: 0.2, out: 0.11, hood: ['level', 20.75, 0.44], bracket: 0, frieze: 'carve', sill: 0.28, feet: true }, { half: h - 0.04, lo: 21.95, hi: 23.75, frame: 0.18, out: 0.1, hood: ['level', 24.35, 0.24], bracket: 0, sill: 0.26, feet: true }];
const dress2 = (q: Part, xs: readonly number[]): void => {
  const one = xs.filter((x) => !isPair(xs, x)), two = xs.filter((x) => isPair(xs, x)); dressAll(q, 'h2 one', T, one, storeys(0.62, 'one')); dressAll(q, 'h2 two', T, two, storeys(1.12, 'pair')); for (const x of two) for (const [a, b] of [[6.12, 9.2], [11.98, 14.52], [17.36, 19.62], [21.95, 23.75]]) q.box(T, x - 0.17, x + 0.17, a, b, -0.02, 0.09);
  // balusters under the noble storey, brackets, heads and festoons under the first
  for (const x of xs) { const h = isPair(xs, x) ? 1.12 : 0.62; stamp(q, `h2 low ${h}`, x, 0, 0, (t) => { t.box(T, -h - 0.36, h + 0.36, 10.82, 11.98, 0, 0.1); t.box('#8f8b81', -h, h, 11.0, 11.72, 0.1, 0.105); const n = Math.round(h * 2 / 0.23); for (let k = 0; k < n; k++) t.lathe(T, [[0.04, 11.0], [0.085, 11.2], [0.04, 11.5], [0.07, 11.72]], -h + ((k + 0.5) * 2 * h) / n, 0.13, 6); ledge(t, T, h + 0.4, 11.94, 0.28);
    ledge(t, T, h + 0.36, 6.08, 0.36); for (const s of [-1, 1]) scroll(t, T, s * (h + 0.1), 5.14, 5.94, 0, 0.3, 0.24); t.detail(0.09, () => { if (h > 1) { panel(t, T, -h + 0.08, h - 0.08, 5.2, 5.86, 0, 0.06, 0.04); festoon(t, T, -0.8, 0, 5.72, 0.06, 0.24, 0.07); festoon(t, T, 0, 0.8, 5.72, 0.06, 0.24, 0.07); } mask(t, T, 0, 5.5, 0.08, h > 1 ? 0.36 : 0.52); }); }); }
};
/** rough blocks of the first storey between the windows */
const rough2 = (q: Part, L: number, xs: readonly number[], gap: (x: number) => number): void => { const e: Pt2[] = [[-9, 0], ...xs.map((x): Pt2 => [x, gap(x)]), [L + 9, 0]]; for (let i = 0; i + 1 < e.length; i++) { const a = i ? e[i][0] + e[i][1] : 0.02, b = i + 2 < e.length ? e[i + 1][0] - e[i + 1][1] : L - 0.02; if (b - a < 0.12) continue; for (let y = 6.08, k = 0; y < 9.8; y += 0.46, k++) q.box(W.rough, a, b, y + 0.03, y + 0.43, 0, 0.1); } };
const arches = (xs: readonly number[], half: (x: number) => number): Hole[] => xs.map((x) => ({ x, w: 2 * half(x), lo: 0.95, hi: 4.55, arch: half(x) < 0.95, as: 'sash', m: W.sash, ring: 0.16, out: 0.07, wedge: half(x) < 0.95 ? 0.5 : 0, cols: half(x) < 0.95 ? 2 : 3, rows: 1, deep: 0.3 }));
const g2 = (x: number, xs: readonly number[]): number => (isPair(xs, x) ? 1.48 : 0.98);
const no2A = base([{ ...G, a: 0, b: 14.7, holes: arches(XA.slice(0, 4), () => 0.85) }, { ...G, a: 14.7, b: 19.2, z: 0.3, holes: [{ x: XA[4], w: 2.0, lo: 0, hi: 4.6, arch: true, as: 'door', m: 'sash#4d3a2c', light: 'glass', ring: 0.26, out: 0.14, wedge: 0.4 }] }, { ...G, a: 19.2, b: LA, holes: arches(XA.slice(5), () => 0.85) }], (q) => { dress2(q, XA); rough2(q, LA, XA, (x) => g2(x, XA)); number(q, XA[4] + 1.5, 3.0, '2', '#26345c', 0.42); q.box('#22262a', XA[7] - 0.75, XA[7] + 0.75, 3.62, 4.0, -0.1, 0.12); letters(q, '#e8e2d2', 'MIKATA', XA[7], 3.81, 0.2, 0.122, 1.2, 0.004); });
const no2B = base([{ ...G, a: 0, b: LB, holes: arches(XB, () => 0.85) }], (q) => { dress2(q, XB); rough2(q, LB, XB, (x) => g2(x, XB)); bluePlate(q, 0.8, 3.6, 0.1, 'Renngasse'); });
/** the corner: arched door between lion heads, a bay of two glazed storeys, a balcony on top of it */
const no2C = base([{ ...G, a: 0, b: LC, holes: [{ x: LC / 2, w: 1.9, lo: 0, hi: 4.2, arch: true, as: 'door', m: 'sash#50392a', light: 'glass', ring: 0.18, out: 0.1, wedge: 0.55 }] }], (q) => {
  const c = LC / 2, h = 1.85, d = 0.95, o: Pt2[] = [[c - h, 0], [c - h, d], [c + h, d], [c + h, 0]]; scroll(q, T, c, 4.0, 5.1, 0.1, 0.5, 0.46); q.detail(0.08, () => mask(q, T, c, 4.3, 0.5, 0.42, true)); for (const s of [-1, 1]) { const x = c + s * (h - 0.3); scroll(q, T, x, 3.9, 5.12, 0.05, 0.85, 0.4); for (const e of [-1, 1] as const) volute(q, T, x + e * 0.05, 4.82, 0.8, 0.18, e, 0.18, 1.4); q.box(T, x - 0.26, x + 0.26, 3.72, 3.92, 0, 0.5); q.detail(0.1, () => mask(q, T, x, 3.5, 0.3, 0.55, true)); q.box(T, x - 0.17, x + 0.17, 3.2, 3.74, 0, 0.32); }
  q.quad(T, [c - h - 0.1, 5.12, 0], [c + h + 0.1, 5.12, 0], [c + h + 0.1, 5.12, d], [c - h - 0.1, 5.12, d], 0.7); q.run(o, [[0, 5.12], [0.1, 5.16], [0.14, 5.34], [0.26, 5.46], [0.26, 5.56], [0, 5.62]], T);
  for (const [y0, sill, top, cor, end] of [[5.6, 6.22, 9.12, 9.86, 10.72], [10.72, 11.7, 14.42, 15.1, 16.06]]) {
    const wins = [-0.76, 0.76].map((u) => ({ x: c + u, w: 1.14, lo: sill, hi: top })); q.box(T, c - h, c + h, y0, sill, 0, d - 0.14); q.on([c - h, d], [c + h, d], (t, L) => { t.wall(T, 0, L, y0, end, wins.map((v) => ({ ...v, x: v.x - c + h })), 0, 0.2); for (const v of wins) t.casement({ ...v, x: v.x - c + h }, -0.16, W.sash, 2, 0); for (const u of [0.2, h, 2 * h - 0.2]) { pil(t, T, u, u === h ? 0.3 : 0.32, sill, top + 0.12, 0.09, 0, { cap: 0.24 }); t.box(T, u - 0.24, u + 0.24, y0 + 0.05, sill, 0, 0.12); } for (const v of wins) { const x = v.x - c + h; t.box('#8f8b81', x - 0.5, x + 0.5, y0 + 0.12, sill - 0.16, 0, 0.005); t.balustrade(T, x - 0.5, x + 0.5, y0 + 0.04, sill - y0 - 0.06, 0.06, 0.2, 0.14); } });
    for (const s of [-1, 1] as const) q.on(s < 0 ? [c - h, 0] : [c + h, d], s < 0 ? [c - h, d] : [c + h, 0], (t, L) => { const v = { x: L / 2, w: 0.46, lo: sill, hi: top }; t.wall(T, 0, L, y0, end, [v], 0, 0.16); t.casement(v, -0.12, W.sash, 1, 0); });
    q.run(o, [[0, sill - 0.1], [0.12, sill - 0.07], [0.12, sill], [0, sill + 0.03]], T); q.run(o, [[0, top + 0.14], [0.06, top + 0.17], [0.06, top + 0.28], [0, top + 0.31]], T); q.run(o, [[0, cor - 0.02], [0.08, cor + 0.02], [0.12, cor + 0.2], [0.34, cor + 0.34], [0.4, cor + 0.58], [0.42, cor + 0.68], [0, cor + 0.78]], T); q.on([c - h, d], [c + h, d], (t, L) => t.dentils(T, 0.02, L - 0.02, cor + 0.02, cor + 0.18, 0.06, 0.2, 0.15, 0.08));
  }
  q.box(T, c - h - 0.3, c + h + 0.3, 15.9, 16.06, 0, d + 0.3); for (const u of [-1.72, 0, 1.72]) q.box(T, c + u - 0.18, c + u + 0.18, 16.06, 17.0, d - 0.36, d); for (const u of [-0.86, 0.86]) q.balustrade(T, c + u - 0.68, c + u + 0.68, 16.06, 0.92, d - 0.18, 0.24, 0.2); for (const s of [-1, 1] as const) q.on(s < 0 ? [c - 1.86, 0] : [c + 1.86, d - 0.3], s < 0 ? [c - 1.86, d - 0.3] : [c + 1.86, 0], (t, L) => t.balustrade(T, 0, L, 16.06, 0.92, -0.14, 0.24, 0.2));
  dressAll(q, 'h2 corner', T, [c], storeys(0.62, 'one').slice(2)); bluePlate(q, 0.5, 2.9, 0.1, 'Hohenstaufen-', 'gasse', 0.82);
});
const blank = base([{ ...G, a: 0, b: 0.38, holes: [] }]);
const Bays = (xs: readonly number[], w: number) => ({ '1': two(xs, w), '2': two(xs, w), '3': two(xs, w), '4': two(xs, w - 0.08) }), two = (xs: readonly number[], w: number): Partial<FrontRow> => { const b = { w, parts: 2, post: 0.34 }; return { bays: { 0: b, [xs.length - 1]: b } }; };
const rows2 = (yTop: number): FrontRow[] => [none, { y: [5.62, 10.7], lo: 6.12, hi: 9.2, w: 1.24, frame: 0, sill: false, wall: W.low }, { y: [10.7, 16.9], lo: 11.98, hi: 14.52, w: 1.24, frame: 0, sill: false, face: 'joints', course: 0.5, len: 1.6 }, { y: [16.9, 21.2], lo: 17.36, hi: 19.62, w: 1.24, frame: 0, sill: false, face: 'joints', course: 0.5, len: 1.6 }, { y: [21.2, yTop], lo: 21.95, hi: 23.75, w: 1.16, frame: 0, sill: false, face: 'joints', course: 0.5, len: 1.6 }];
const N2: FrontPlan = {
  house: 'context-1785', photos: ['commons:Hohenstaufengasse2.jpg'], shop: -1, open: true, top: 26.2, wall: W.wall, trim: T, rough: W.rough, sashes: W.sash,
  lines: [{ edges: [7, 8, 9, 10, 11], at: share(XA, LA), rows: Bays(XA, 2.24) }, { edges: [12], at: [] }, { edges: [13, 14, 15], at: [0.5], rows: { '1': null, '2': null } }, { edges: [16], at: share(XB, LB), rows: Bays(XB, 2.24) }], rows: rows2(26.2),
  members: [...placed(S, [['No2A', 0], ['No2J', 1], ['No2C', 2], ['No2B', 3]]), { is: 'belt', y: [5.6, 5.98], d: 0.18 }, { is: 'cornice', y: [10.0, 10.84], d: 0.62, under: 'teeth' }, { is: 'belt', y: [11.92, 12.04], d: 0.12 }, { is: 'belt', y: [24.62, 24.86], d: 0.16, teeth: true }, { is: 'cornice', y: [24.95, 26.2], d: 1.1, under: 'corbels', step: 0.72, roof: 'metal#80888b' }],
};

// ---------------------------------------------------------------- Wipplingerstraße 27: the same grey, gables in a row, heads under a heavy ledge, a smooth hollow cornice

const LD = 19.85, XD = [1.75, 5.05, 8.35, 11.65, 14.9, 18.1], LE = 3.55, LF = 19.15, XF = [1.7, 4.85, 8.0, 11.15, 14.3, 17.45];
const next: Dress[] = [{ half: 0.6, lo: 6.12, hi: 9.05, frame: 0.18, out: 0.09, key: 'stone' }, { half: 0.6, lo: 11.98, hi: 14.45, frame: 0.2, out: 0.12, hood: ['gable', 15.5, 0.46, 0.72], bracket: 0.85, sill: 0.28, feet: true }, { half: 0.58, lo: 17.4, hi: 19.55, frame: 0.18, out: 0.1, hood: ['level', 20.5, 0.38], bracket: 0, frieze: 'blocks', sill: 0.24, feet: true }, { half: 0.54, lo: 21.95, hi: 23.65, frame: 0.05, out: 0.03, sill: 0.26, feet: true }];
const next27 = (q: Part, L: number, xs: readonly number[]): void => { dressAll(q, 'h27', T, xs, next); rough2(q, L, xs, () => 0.84); for (const x of xs) stamp(q, 'h27 heads', x, 0, 0, (t) => { for (const s of [-1, 1]) { scroll(t, T, s * 1.0, 9.0, 9.96, 0, 0.5, 0.28); t.detail(0.1, () => mask(t, T, s * 1.0, 9.2, 0.26, 0.42, true)); } }); };
/** shop windows set far down in the banded wall */
const shops = (xs: readonly number[], door: number): Hole[] => xs.map((x, i) => ({ x, w: 2.3, lo: i === door ? 0 : 0.45, hi: 4.3, as: i === door ? 'glazed' : 'shop', kind: 'home', m: 'metal#4a4a47', ring: 0.14, out: 0.06, deep: 0.3 }));
const no27A = base([{ ...G, a: 0, b: LD, holes: [...shops(XD.slice(1), 9), { x: XD[0], w: 1.8, lo: 0, hi: 4.3, as: 'door', m: 'sash#5b4535', light: 'glass', ring: 0.2, out: 0.1 }] }], (q) => next27(q, LD, XD));
const no27B = base([{ ...G, a: 0, b: LF, holes: shops(XF, 2) }], (q) => { next27(q, LF, XF); letters(q, '#2b2b2b', 'rochebobois', XF[2], 4.72, 0.34, 0.09, 3.2, 0.03, false); });
const no27C = base([{ ...G, a: 0, b: LE, holes: [{ x: LE / 2, w: 2.0, lo: 0, hi: 4.3, as: 'glazed', m: 'metal#4a4a47', ring: 0.18, out: 0.08 }] }], (q) => {
  const c = LE / 2, h = 1.5, d = 0.95, o: Pt2[] = [[c - h, 0], [c - h, d], [c + h, d], [c + h, 0]]; dressAll(q, 'h27', T, [c], next); for (const s of [-1, 1]) scroll(q, T, c + s * 1.15, 9.0, 10.42, 0.05, 0.8, 0.34); q.run(o, [[0, 10.4], [0.08, 10.44], [0.12, 10.6], [0.24, 10.74], [0.24, 10.84], [-0.9, 10.88]], T); q.quad(T, [c - h, 10.41, 0], [c + h, 10.41, 0], [c + h, 10.41, d], [c - h, 10.41, d], 0.7); for (const u of [-1.34, 1.34]) q.box(T, c + u - 0.17, c + u + 0.17, 10.86, 11.86, d - 0.34, d); q.balustrade(T, c - 1.16, c + 1.16, 10.86, 0.95, d - 0.17, 0.26, 0.2); for (const s of [-1, 1] as const) q.on(s < 0 ? [c - h, 0] : [c + h, d - 0.3], s < 0 ? [c - h, d - 0.3] : [c + h, 0], (t, L) => t.balustrade(T, 0, L, 10.86, 0.95, -0.15, 0.26, 0.2));
});
const N27: FrontPlan = {
  house: 'context-1794', photos: ['commons:Hohenstaufengasse2.jpg'], shop: -1, open: true, top: 26.2, wall: W.wall, trim: T, rough: W.rough, sashes: W.sash, lines: [{ edges: [8, 9, 10, 11, 12], at: share(XD, LD) }, { edges: [13], at: [0.5] }, { edges: [14], at: share(XF, LF) }], rows: rows2(26.2).map((r, i) => (i ? { ...r, w: i === 4 ? 1.08 : 1.18, hi: [0, 9.05, 14.45, 19.55, 23.65][i] } : r)),
  members: [...placed(S, [['No27A', 0], ['No27C', 1], ['No27B', 2]]), { is: 'belt', y: [5.6, 5.98], d: 0.18 }, { is: 'cornice', y: [9.95, 10.84], d: 0.8, under: 'teeth' }, { is: 'belt', y: [16.78, 17.02], d: 0.26 }, { is: 'belt', y: [24.3, 24.56], d: 0.18 }, { is: 'cornice', y: [24.75, 26.2], d: 1.15, under: 'none', roof: 'metal#80888b' }],
};
export const frontsD: FrontPlan[] = [N2, N27];
export const hohenstD: Pieces = { hohenstNo2A: no2A, hohenstNo2J: blank, hohenstNo2C: no2C, hohenstNo2B: no2B, hohenstNo27A: no27A, hohenstNo27B: no27B, hohenstNo27C: no27C };
