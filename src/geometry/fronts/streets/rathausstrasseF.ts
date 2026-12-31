import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, cornerStones, fan, house, openGable, run, type Band, type Side, type Storey } from './rathausKit';
import { S } from './rathausstrasseA';
import { carve } from './ringKit';
import { scaled } from './stadiongasseA';
import type { Dress } from './textilKit';

/** Rathausstraße 11: ochre house with twin windows on both sides, open gables with herms, carved pilasters on the first floor, an owl over the door. */
const M = { wall: '#c1a987', trim: '#c9b292', low: '#a38d70', dark: '#75664f', deep: '#9a8569', foot: '#7d7263', sash: 'sash#3e322a', wood: 'sash#33251c', inner: '#c9c6bd' };
const L = 23.71, PAIRS = [2.95, 20.95], ONE = run(6.45, 17.45, 5), X = [2.03, 3.87, ...ONE, 20.03, 21.87], DOOR = 11.85;
const D3: Dress = { h: 0.58, lo: 13.32, hi: 15.8, f: [0.27, 0.09] }, D3P: Dress = { ...D3, h: 1.5 };
const D4: Dress = { h: 0.56, lo: 18.2, hi: 20.44, f: [0.2, 0.08], pier: { w: 0.18, d: 0.1, cap: 'plain', foot: 0.3 }, top: 21.14, out: 0.36, eave: 1.24 }, D4P: Dress = { ...D4, h: 1.48, eave: 2.14 };
const D5: Dress = { h: 0.52, lo: 22.84, hi: 24.44, f: [0.14, 0.06], pier: { w: 0.16, d: 0.09, cap: 'plain', foot: 0.24 }, top: 24.96, out: 0.3, eave: 1.12 }, D5P: Dress = { ...D5, h: 1.44, eave: 2.02 };
const PAIRED = { 0: { dress: null }, 1: { dress: null }, 7: { dress: null }, 8: { dress: null } };

/** head and shoulders on a pillar that narrows downwards, between two windows */
const herm = (q: Part, x: number, y0: number, y1: number): void => stamp(q, `rathaus 11 herm ${y0}`, x, 0, 0, (t) => { const m = M.trim, h = y1 - y0; t.box(m, -0.26, 0.26, y0 - 0.1, y0 + 0.16, 0, 0.26); t.prism(m, [[-0.13, y0 + 0.16], [0.13, y0 + 0.16], [0.2, y0 + h * 0.6], [-0.2, y0 + h * 0.6]], 0, 0.18); t.ball(m, [0, y0 + h * 0.68, 0.12], [0.24, 0.2, 0.12], 8); t.ball(m, [0, y0 + h * 0.8, 0.1], [0.1, 0.16, 0.1], 7); mask(t, m, 0, y0 + h * 0.87, 0.14, 0.44); t.box(m, -0.26, 0.26, y1 - 0.12, y1, 0, 0.28); t.detail(0.09, () => { for (const v of [0.24, 0.42]) leaf(t, m, [0, y0 + h * v], [0, y0 + h * v + 0.4], 0.24, 0.18, 0.08, 0, true); }); });
/** pilaster with a hanging of fruit in its shaft and a lozenge below */
const hanging = (q: Part, x: number): void => stamp(q, 'rathaus 11 hanging', x, 0, 0, (t) => { const m = M.trim; t.box(m, -0.24, 0.24, 7.72, 8.34, 0, 0.16); t.box(m, -0.28, 0.28, 8.3, 8.42, 0, 0.2); t.box(m, -0.19, 0.19, 8.42, 10.72, 0, 0.12); t.box(m, -0.26, 0.26, 10.72, 10.92, 0, 0.18); t.detail(0.08, () => { t.prism(m, [[0, 8.5], [0.13, 8.82], [0, 9.14], [-0.13, 8.82]], 0.12, 0.17); for (let i = 0; i < 3; i++) { const y = 9.3 + i * 0.44; rosette(t, m, 0, y + 0.12, 0.12, 0.12); for (const u of [-1, 1]) leaf(t, m, [u * 0.02, y], [u * 0.15, y + 0.36], 0.14, 0.12, 0.07, 0, true); } rosette(t, m, 0, 8.02, 0.16, 0.13); }); });
const front = (q: Part): void => {
  const m = M.trim;
  for (const x of [1.18, 2.95, 4.74, ...ONE.flatMap((x) => [x - 0.88, x + 0.88]), 19.16, 20.95, 22.74]) hanging(q, x);
  for (const x of X.filter((v) => v !== ONE[2])) fan(q, m, x, 6.02, 6.62, 0.2);
  // consoles with faces under the main ledge, leaf work between
  const b = [0.35, 1.18, 2.95, 4.74, ...ONE.flatMap((x) => [x - 0.88, x + 0.88]), 19.16, 20.95, 22.74, 23.4];
  consoles(q, m, b, { y: [11.24, 11.86], d: 0.42, w: 0.24, bare: true }); for (const x of b) q.detail(0.09, () => mask(q, m, x, 11.62, 0.36, 0.3));
  for (let i = 0; i + 1 < b.length; i++) if (b[i + 1] - b[i] > 0.9) carve(q, m, (b[i] + b[i + 1]) / 2, 11.5, (b[i + 1] - b[i]) / 2 - 0.2, 0.34, 0.02, false);
  // main storey: herms, sills on small feet, faces beside the frames, open gables
  for (const x of PAIRS) { herm(q, x, 13.3, 15.9); herm(q, x, 18.2, 20.5); q.box(m, x - 0.16, x + 0.16, 22.8, 24.5, 0, 0.1); q.detail(0.09, () => { for (const v of [23.0, 23.6]) leaf(q, m, [x, v], [x, v + 0.54], 0.22, 0.1, 0.08, 0, true); mask(q, m, x, 24.3, 0.1, 0.3); }); }
  for (const [x, h] of [...ONE.map((x): [number, number] => [x, 0.58]), ...PAIRS.map((x): [number, number] => [x, 1.5])]) {
    openGable(q, m, x, h + 0.72, 16.86, 0.5, 0.48, h > 1 ? 0.5 : 0.3); carve(q, m, x, 16.4, h * 0.9, 0.34, 0.05, false); carve(q, m, x, 17.1, h * 0.62, 0.46, 0.3, true);
    q.run([[x - h - 0.36, 0], [x + h + 0.36, 0]], [[0, 12.9], [0.14, 12.94], [0.2, 13.06], [0, 13.1]], m); for (const u of [-1, 1]) { consoles(q, m, [x + u * (h + 0.1)], { y: [12.56, 12.92], d: 0.16, w: 0.2, bare: true }); stamp(q, 'rathaus 11 face', x + u * (h + 0.44), 0, 0, (t) => { t.box(m, -0.12, 0.12, 13.1, 16.2, 0, 0.1); t.detail(0.09, () => { mask(t, m, 0, 14.1, 0.1, 0.36); leaf(t, m, [0, 13.9], [0, 13.4], 0.22, 0.1, 0.08, 0, true); leaf(t, m, [0, 15.7], [0, 15.1], 0.2, 0.1, 0.07, 0, true); }); }); }
    // crest over the storey above, scroll in its frieze, sill
    carve(q, m, x, 21.5, h + 0.34, 0.62, 0.12, true); carve(q, m, x, 20.8, h * 0.8, 0.22, 0.06, false); q.run([[x - h - 0.5, 0], [x + h + 0.5, 0]], [[0, 17.9], [0.16, 17.96], [0.2, 18.1], [0, 18.16]], m); for (const u of [-1, 1]) q.box(m, x + u * (h + 0.3) - 0.14, x + u * (h + 0.3) + 0.14, 17.5, 17.94, 0, 0.1);
  }
  for (const x of X) consoles(q, m, [x], { y: [24.62, 25.12], d: 0.34, w: 0.18, bare: true });
  for (const x of [0.42, L - 0.42]) { cornerStones(q, M.low, x, 0.66, 12.5, 22.0); cornerStones(q, M.low, x, 0.66, 7.8, 10.9); cornerStones(q, M.low, x, 0.66, 22.6, 25.5); }
  consoles(q, m, run(0.3, L - 0.3, 37), { y: [25.86, 26.4], d: 0.62, w: 0.2, bare: true });
};
/** door of the house: frame of sandstone with volutes at its sides, light with a small figure over it, open gable with an owl */
const door = (q: Part): void => at(q, 0, (t) => {
  const m = '#a99a82', x = DOOR, w = 0.82;
  for (const s of [-1, 1]) { t.box(m, x + s * (w + 0.2) - 0.2, x + s * (w + 0.2) + 0.2, -1, 5.3, 0, 0.3); t.box(m, x + s * (w + 0.2) - 0.24, x + s * (w + 0.2) + 0.24, 3.3, 3.5, 0, 0.36); t.detail(0.08, () => { for (const v of [0.6, 1.5, 2.4]) { rosette(t, m, x + s * (w + 0.2), v + 0.3, 0.3, 0.12); leaf(t, m, [x + s * (w + 0.2), v + 0.4], [x + s * (w + 0.2), v + 0.84], 0.2, 0.3, 0.08, 0, true); } mask(t, m, x + s * (w + 0.2), 5.04, 0.3, 0.38); }); consoles(t, m, [x + s * (w + 0.56)], { y: [3.5, 4.9], d: 0.24, w: 0.3 }); }
  t.box(m, x - w, x + w, 3.42, 3.66, -0.3, 0.2); t.box(m, x - w - 0.4, x + w + 0.4, 5.0, 5.62, 0, 0.26); t.box(m, x - 0.14, x + 0.14, 3.66, 3.86, -0.2, 0.12); t.limb(m, [x, 3.86, -0.02], [x, 4.4, -0.02], 0.09, 0.15, 8); t.ball(m, [x, 4.62, 0], [0.12, 0.15, 0.12], 8);
  openGable(t, m, x, w + 0.72, 5.9, 0.74, 0.56, 0.22); const o = 6.12;
  // the owl on a shield
  t.prism(m, [[x - 0.24, o + 0.42], [x - 0.2, o - 0.1], [x, o - 0.26], [x + 0.2, o - 0.1], [x + 0.24, o + 0.42]], 0.1, 0.4); t.ball(m, [x, o + 0.72, 0.3], [0.19, 0.32, 0.17], 9); t.ball(m, [x, o + 1.06, 0.33], [0.17, 0.15, 0.15], 9); t.detail(0.06, () => { for (const s of [-1, 1]) { t.ball(M.dark, [x + s * 0.07, o + 1.08, 0.46], [0.045, 0.045, 0.03], 6); leaf(t, m, [x + s * 0.12, o + 0.95], [x + s * 0.2, o + 0.4], 0.2, 0.32, 0.12, 0, true); } });
  bluePlate(t, x - 1.02, 2.86, 0.31, 'Rathausstraße', '11', 0.42);
});
const BAND: Band = { h: 0.54, d: 0.09, gap: 0.09, m: M.low, dark: M.dark, y: [3.62, 6.86] };
const shops = X.filter((x) => x !== ONE[2]);
const A: Side = {
  edges: [10], L, xs: X, band: BAND,
  rows: { 2: { own: PAIRED, blind: PAIRS.map((x): [number, Dress] => [x, D3P]) }, 3: { own: PAIRED, blind: PAIRS.map((x): [number, Dress] => [x, D4P]) }, 4: { own: PAIRED, blind: PAIRS.map((x): [number, Dress] => [x, D5P]) } },
  base: [{ a: 0, b: L, top: 7.2, wall: M.low, trim: M.low, course: 0, split: 3.44, foot: [0.4, 0.05, M.foot], holes: [
    ...shops.map((x, i): Hole => ({ x, w: 1.08, lo: i === 1 || i === 5 ? -0.1 : 0.62, hi: 2.62, as: i === 1 || i === 5 ? 'glazed' : 'shop', m: M.wood, ring: 0, kind: 'restaurant', unit: x < DOOR ? [0.5, 10] : [13.2, 23.4] })),
    ...shops.map((x): Hole => ({ x, w: 1.1, lo: 3.72, hi: 6.02, as: 'sash', m: M.sash, ring: 0 })), { x: DOOR, w: 1.64, lo: -0.1, hi: 3.42, as: 'door', m: M.wood, ring: 0 }, { x: DOOR, w: 1.64, lo: 3.66, hi: 5.0, as: 'sash', m: M.sash, ring: 0 }] }],
  more: (q) => { front(q); door(q); for (const [t, x] of [['KYMA', 4.85], ['Rokos Bar', 17.8]] as const) { q.box('#5d4a3a', x - 1.7, x + 1.7, 2.72, 3.12, 0, 0.09); letters(q, '#d8cdb4', t, x, 2.92, 0.26, 0.095, 3, 0.02); } },
};
const storeys: Storey[] = [
  { y: [7.14, 12.1], w: 1.12, lo: 8.38, hi: 10.66, wall: M.deep, dress: { h: 0.56, lo: 8.38, hi: 10.66, f: [0.08, 0.05] } },
  { y: [12.1, 17.4], w: 1.16, lo: 13.32, hi: 15.8, dress: D3, face: 'joints', course: 0.5, len: 1.7 },
  { y: [17.4, 22.3], w: 1.12, lo: 18.2, hi: 20.44, dress: D4, face: 'joints', course: 0.5, len: 1.7 },
  { y: [22.3, 27.1], w: 1.04, lo: 22.84, hi: 24.44, dress: D5 },
];
const members: FrontMember[] = [
  { is: 'belt', y: [3.4, 3.6], d: 0.18 }, { is: 'belt', y: [7.02, 7.6], d: 0.26 }, { is: 'belt', y: [10.96, 11.2], d: 0.16 }, { is: 'belt', y: [11.86, 12.26], d: 0.56 }, { is: 'belt', y: [22.04, 22.5], d: 0.26, teeth: true }, { is: 'belt', y: [25.54, 25.8], d: 0.16, teeth: true }, { is: 'cornice', y: [26.36, 27.1], d: 0.86, under: 'none' },
  { is: 'awning', over: [-0.7, 1.9], y: 3.34, z: 0.1, awning: { m: '#c9b98f', stripe: '#d8d3c4', strip: 0.16, d: 1.35, drop: 0.62, valance: 0.22, cut: 'scallops' } }, { is: 'awning', over: [2.1, 3.75], y: 3.34, z: 0.1, awning: { m: '#c9b98f', stripe: '#d8d3c4', strip: 0.16, d: 1.35, drop: 0.62, valance: 0.22, cut: 'scallops' } },
  { is: 'awning', over: [4.55, 8.6], y: 3.34, z: 0.1, awning: { m: '#4d6a55', stripe: '#cfcdc0', strip: 0.16, d: 1.35, drop: 0.62, valance: 0.22, cut: 'scallops' } },
];
/** heights drawn for a taller wall: brought to the eaves of the survey, 25.3 m */
export const n11 = scaled(house(S, 'N11', { id: 'context-1339', photos: ['commons:Rathausstraße 07.JPG'], top: 27.1, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [A] }), 0.934);
