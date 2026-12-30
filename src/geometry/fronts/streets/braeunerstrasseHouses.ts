import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { crownedShield } from '../../heroes/edgeKit';
import { frame as panel, scroll, scrollwork, shell } from '../../heroes/palaceKit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import { blocks, stamp } from '../../landmarks/palais-ephrussi/kit';
import { each, from, ground, letters, type Hole } from './herrengassePieces';
import { both, evenly, gabled, hung, ledge, number, order, pipe, plate, rocaille, shelf } from './suedwestKit';

/** More houses in the Bräunerstraße and the Habsburgergasse; see braeunerstrassePieces.ts. */

const GOLD = 'metal#c79f45';

// ---------------------------------------------------------------- Bräunerstraße 4–6, house of Steiger's foundation; its right end is the shop of the shoemaker Scheer

export const STE = { wall: '#b99c89', low: '#ae9177', trim: '#7f6f61', foot: '#b3aa9c', sash: 'sash#c9cfc6', length: 22.92, axes: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => 1.35 + 2.82 * k) } as const;
export const SCH = { length: 13.44, axes: [0, 1, 2, 3, 4].map((k) => 1.02 + 2.82 * k) } as const;
const steigerWindow = (q: Part): void => {
  const m = STE.trim, h = 0.6;
  // first floor: ledge on two blocks with a small lozenge between them, brackets with drops, level hood
  ledge(q, m, h + 0.36, 5.06, 0.26); for (const s of both) { q.box(m, s * (h + 0.05) - 0.13, s * (h + 0.05) + 0.13, 4.5, 4.9, 0, 0.13); q.box(m, s * (h + 0.1) - 0.1, s * (h + 0.1) + 0.1, 5.06, 7.6, 0, 0.1); hung(q, m, s * (h + 0.13), 7.2, 7.72, 0.24, 0.17, 0.16); }
  q.box(m, -h + 0.1, h - 0.1, 4.52, 4.88, 0, 0.03); q.detail(0.08, () => { q.prism(m, [[0, 4.56], [0.14, 4.7], [0, 4.84], [-0.14, 4.7]], 0.03, 0.09); });
  q.box(m, -h, h, 7.3, 7.7, 0, 0.06); shelf(q, m, h + 0.42, 7.98, 0.36, 0.26);
  // second: the hood rises a little to the middle
  ledge(q, m, h + 0.3, 9.1, 0.24); for (const s of both) { q.box(m, s * (h - 0.02) - 0.1, s * (h - 0.02) + 0.1, 8.76, 8.94, 0, 0.17); q.box(m, s * (h + 0.09) - 0.09, s * (h + 0.09) + 0.09, 9.1, 11.6, 0, 0.09); hung(q, m, s * (h + 0.12), 11.4, 11.84, 0.22, 0.16, 0.12); }
  q.box(m, -h, h, 11.42, 11.85, 0, 0.05); q.prism(m, [[-h - 0.36, 11.84], [h + 0.36, 11.84], [h + 0.42, 12.02], [h * 0.3, 12.2], [-h * 0.3, 12.2], [-h - 0.42, 12.02]], 0, 0.3); q.prism(m, [[h + 0.46, 12.0], [h + 0.46, 12.09], [h * 0.3, 12.28], [-h * 0.3, 12.28], [-h - 0.46, 12.09], [-h - 0.46, 12.0], [-h * 0.3, 12.19], [h * 0.3, 12.19]], 0, 0.36);
  // third and fourth
  ledge(q, m, h + 0.26, 13.25, 0.22); for (const s of both) q.box(m, s * (h - 0.02) - 0.09, s * (h - 0.02) + 0.09, 12.95, 13.1, 0, 0.15); shelf(q, m, h + 0.3, 15.85, 0.26, 0.24); for (const s of both) q.box(m, s * (h + 0.07) - 0.07, s * (h + 0.07) + 0.07, 13.25, 15.62, 0, 0.08); q.box(m, -h, h, 15.24, 15.62, 0, 0.05);
  ledge(q, m, h + 0.2, 17.0, 0.18);
};
const lowSteiger = (q: Part, length: number, holes: Hole[]): void => {
  ground(q, { length, top: 4.4, wall: STE.low, trim: STE.low, foot: [0.8, 0.05, STE.foot], course: 0.42, len: 99, deep: 0.03, holes });
  q.run([[0, 0], [length, 0]], [[0, 4.08], [0.06, 4.1], [0.1, 4.2], [0.2, 4.3], [0.24, 4.42], [0, 4.5]], STE.trim);
};
const steiger = from((q) => {
  const X = STE.axes, C = X[6], brown = 'sash#4a2f22', m = STE.trim, black = 'sash#1b1f27';
  lowSteiger(q, STE.length, [
    ...[0, 1, 2, 3, 4, 5].map((i): Hole => ({ x: X[i], w: 1.45, lo: i % 2 ? 0.05 : 0.7, hi: 3.3, as: i % 2 ? 'glazed' : 'shop', kind: 'restaurant', m: brown, ring: 0 })),
    { x: C, w: 2.3, lo: -1, hi: 3.62, arch: true, as: 'door', m: black, ring: 0, light: 'wood', wedge: 0.34 }, { x: X[7], w: 1.75, lo: 0.3, hi: 3.3, as: 'shop', kind: 'fashion', m: 'sash#17181a', ring: 0 }]);
  each(q, 'steiger', [...X], steigerWindow);
  // balcony on pairs of brackets
  for (const s of both) for (const k of [1.42, 1.72]) { scroll(q, m, C + s * k, 3.42, 4.6, 0, 0.8, 0.2); q.box(m, C + s * k - 0.12, C + s * k + 0.12, 4.36, 4.62, 0, 0.9); q.detail(0.08, () => rosette(q, '#5f5348', C + s * k, 4.49, 0.9, 0.09)); }
  q.run([[C - 2.15, 0], [C - 2.15, 1.05], [C + 2.15, 1.05], [C + 2.15, 0]], [[-0.4, 4.6], [0, 4.62], [0.05, 4.72], [0.05, 4.84], [0.12, 4.92], [-1.05, 4.94]], m);
  const iron = 'iron#2c4642';
  q.railing(iron, C - 2.05, C + 2.05, 4.94, 0.98, 1.0, 0.42, 0.03); for (const s of both) q.on([C + s * 2.05, s < 0 ? 0.02 : 1.0], [C + s * 2.05, s < 0 ? 1.0 : 0.02], (t, l) => t.railing(iron, 0, l, 4.94, 0.98, 0, 0.25, 0.03)); q.detail(0.12, () => { scrollwork(q, iron, C - 1.35, C + 1.35, 5.1, 5.82, 1.0, 0.36); for (const s of both) scrollwork(q, iron, C + s * 1.7 - 0.28, C + s * 1.7 + 0.28, 5.1, 5.82, 1.0, 0.36); rosette(q, iron, C, 5.46, 1.02, 0.16); for (const s of both) rosette(q, iron, C + s * 1.7, 5.46, 1.02, 0.13); });
  number(q, C - 1.62, 2.98, '6', '#e8e4da', 0.04); number(q, C + 1.55, 3.02, '4', '#e8e4da', 0.04); q.box('#2a2c2e', C - 0.24, C + 0.24, 3.1, 3.46, -0.1, 0.06); letters(q, '#e8e8e4', '6-4', C, 3.22, 0.17, 0.06, 0.4, 0.01);
  letters(q, '#5f5146', "J. G. STEIGER'SCHE STIFTUNG", C - 0.5, 8.14, 0.42, 0.02, 11.4, 0.03);
  q.box('#c9c0b4', (X[4] + X[5]) / 2 - 0.32, (X[4] + X[5]) / 2 + 0.32, 5.7, 6.5, 0, 0.05);
  // board of the clothes shop
  const x = (X[6] + X[7]) / 2 + 0.75; q.limb('iron#222426', [x, 3.75, 0], [x, 3.75, 0.85], 0.02, 0.02, 5); q.box('#2a2d2f', x - 0.04, x + 0.04, 2.95, 3.65, 0.15, 0.85);
});
const scheer = from((q) => {
  const X = SCH.axes, wood = 'sash#5e3222', black = '#17181a', a = X[2] - 0.72, b = X[4] + 0.86;
  lowSteiger(q, SCH.length, [{ x: X[0] + 0.1, w: 1.55, lo: 0.3, hi: 3.3, as: 'shop', kind: 'fashion', m: 'sash#17181a', ring: 0 }, { x: X[1] - 0.25, w: 1.45, lo: 0.3, hi: 3.3, as: 'shop', kind: 'fashion', m: 'sash#17181a', ring: 0 }, { x: X[2] - 0.1, w: 1.45, lo: 0.25, hi: 3.15, as: 'shop', kind: 'shoes', m: wood, ring: 0 }, { x: X[3], w: 1.35, lo: 0.1, hi: 3.15, as: 'glazed', kind: 'shoes', m: wood, ring: 0 }, { x: X[4] - 0.1, w: 1.95, lo: 0.25, hi: 3.15, as: 'shop', kind: 'shoes', m: wood, ring: 0 }]);
  each(q, 'steiger', [...X], steigerWindow);
  for (const [c, w] of [[X[2] - 0.1, 1.45], [X[4] - 0.1, 1.95]]) { panel(q, wood, c - w / 2 - 0.04, c + w / 2 + 0.04, 0.2, 3.22, 0, 0.14, 0.07); q.box(wood, c - w / 2, c + w / 2, 2.42, 2.55, -0.1, 0.06); }
  // the long black board with the arms in gold, rounded in the middle
  const C = (a + b) / 2 - 0.35; q.box(black, a, b, 3.18, 4.12, 0, 0.16); q.run([[a, 0], [a, 0.2], [b, 0.2], [b, 0]], [[0, 4.08], [0.08, 4.14], [0.12, 4.24], [0, 4.28]], black); q.run([[a, 0], [a, 0.16], [b, 0.16], [b, 0]], [[0, 3.12], [0.05, 3.15], [0.05, 3.22], [0, 3.24]], black);
  q.arc(black, C, 4.1, 0, 0.62, 0, 0.3, 0, Math.PI, 16); q.arc('#2c2e30', C, 4.1, 0.6, 0.72, 0, 0.44, 0, Math.PI, 18); crownedShield(q, GOLD, C, 3.36, 0.3, 1.1, '#a3342c'); q.detail(0.08, () => { for (const s of both) { leaf(q, GOLD, [C + s * 0.12, 3.75], [C + s * 0.48, 4.15], 0.3, 0.18, 0.04, s * 0.12, true); leaf(q, GOLD, [C + s * 0.1, 3.5], [C + s * 0.4, 3.35], 0.16, 0.18, 0.04, s * 0.05, true); } });
  const L0 = (a + 0.12 + C - 0.55) / 2, R0 = (C + 0.55 + b - 0.12) / 2; letters(q, GOLD, 'RUDOLF', L0, 3.68, 0.34, 0.165, C - 0.75 - a, 0.02); letters(q, GOLD, '& SÖHNE K. UND K.', L0, 3.36, 0.17, 0.165, C - 0.75 - a, 0.015, false); letters(q, GOLD, 'SCHEER', R0, 3.68, 0.38, 0.165, b - C - 0.85, 0.02); letters(q, GOLD, 'HOF-SCHUHMACHER', R0, 3.36, 0.2, 0.165, b - C - 0.75, 0.015, false);
  // two show cases and the yellow boot
  for (const x of [(X[2] + X[3]) / 2, (X[3] + X[4]) / 2 - 0.18]) { q.box(black, x - 0.3, x + 0.3, 0.85, 2.2, 0, 0.14); plate(q, black, x - 0.36, x + 0.36, 0.78, 0.9, 0.18); q.run([[x - 0.32, 0], [x - 0.32, 0.14], [x + 0.32, 0.14], [x + 0.32, 0]], [[0, 2.18], [0.06, 2.22], [0.08, 2.32], [-0.1, 2.36]], black); q.arc(black, x, 2.32, 0, 0.27, 0, 0.14, 0, Math.PI, 10); q.box('#26282a', x - 0.22, x + 0.22, 1.0, 2.08, 0.14, 0.15); letters(q, GOLD, 'R. SCHEER', x, 1.6, 0.1, 0.15, 0.38, 0.01, false); letters(q, GOLD, '& SÖHNE', x, 1.44, 0.08, 0.15, 0.3, 0.01, false); q.detail(0.05, () => { for (const y of [1.2, 1.88]) rosette(q, GOLD, x, y, 0.15, 0.08); }); }
  { const x = b + 0.06; for (const y of [3.35, 4.05]) q.limb('iron#222426', [x, y, 0], [x, y, 1.05], 0.015, 0.015, 5); q.box('#d6b03c', x - 0.035, x + 0.035, 3.0, 4.2, 0.25, 0.95); for (const s of both) { q.box('#3a2a1c', x + (s > 0 ? 0.035 : -0.045), x + (s > 0 ? 0.045 : -0.035), 3.5, 4.05, 0.5, 0.68); q.box('#3a2a1c', x + (s > 0 ? 0.035 : -0.045), x + (s > 0 ? 0.045 : -0.035), 3.45, 3.56, 0.5, 0.82); } }
});

// ---------------------------------------------------------------- Bräunerstraße 5, once the city's music school

export const MUK = { wall: '#c4c0be', trim: '#c9c5c2', low: '#bdb9b7', foot: '#9c9792', sash: 'sash#e4ded0', length: 43.21, axes: evenly(43.21, 11, 1.95) } as const;
const muk = from((q) => {
  const { low, trim: m, foot, axes: X, length: L } = MUK, C = X[5], wood = 'sash#5b3a24', cream = '#d8cebb', cr = 'sash#ddd3bf';
  const win = (i: number): Hole => ({ x: X[i], w: 1.5, lo: 1.25, hi: 4.05, arch: true, as: 'sash', m: cr, ring: 0.14, out: 0.05, sill: true, wedge: 0.34 });
  const shop = (i: number, door = false): Hole => ({ x: X[i], w: 1.7, lo: door ? 0.05 : 0.95, hi: 4.1, arch: true, as: door ? 'glazed' : 'shop', kind: 'art', m: 'sash#3b3f42', ring: 0.12, out: 0.05, wedge: 0.34 });
  ground(q, { length: L, top: 5.2, wall: low, trim: m, foot: [0.95, 0.07, foot], course: 0.55, len: 99, deep: 0.05, holes: [shop(0), shop(1), win(2), win(3), win(4), { x: C, w: 2.3, lo: -1, hi: 4.0, rise: 0.75, as: 'door', m: wood, ring: 0.34, out: 0.14 }, win(6), shop(7, true), shop(8), shop(9), shop(10)] });
  // piers stand out under the pedestals and end in a bracket below the belt
  const piers = X.flatMap((x) => (x === C ? [x - 1.86, x + 1.86] : [x - 1.42, x + 1.42]));
  for (const x of piers) { q.box(low, x - 0.28, x + 0.28, 0.95, 4.55, 0, 0.09); q.prism(low, [[x - 0.28, 4.55], [x + 0.28, 4.55], [x + 0.34, 5.18], [x - 0.34, 5.18]], 0, 0.26); }
  q.run([[0, 0], [L, 0]], [[0, 5.14], [0.14, 5.18], [0.18, 5.36], [0.3, 5.44], [0.32, 5.56], [0, 5.64]], '#aaa5a2');
  for (const x of piers) { q.box(m, x - 0.32, x + 0.32, 5.6, 6.5, 0, 0.18); panel(q, m, x - 0.2, x + 0.2, 5.74, 6.36, 0.18, 0.05, 0.02); q.run([[x - 0.33, 0], [x - 0.33, 0.18], [x + 0.33, 0.18], [x + 0.33, 0]], [[0, 6.44], [0.06, 6.48], [0.08, 6.6], [-0.2, 6.64]], m); }
  // gate: shoulders of stone, two carved brackets, the balcony itself is a member
  for (const s of both) { hung(q, cream, C + s * 1.8, 4.3, 5.4, 0.95, 0.44, 0); q.detail(0.12, () => { scrollwork(q, cream, C + s * 1.8 - 0.2, C + s * 1.8 + 0.2, 4.5, 5.2, 0.66, 0.3); leaf(q, cream, [C + s * 1.8, 4.5], [C + s * 1.8, 4.12], 0.4, 0.1, 0.12, 0, true); }); number(q, C + s * 1.85, 3.72, '5', '#e8e5dc', 0.09); q.detail(0.1, () => { rosette(q, '#3a2516', C + s * 0.55, 1.75, -0.24, 0.17); panel(q, wood, C + s * 0.55 - 0.38, C + s * 0.55 + 0.38, 1.05, 2.5, -0.26, 0.06, 0.04); }); }
  q.box('#c8303a', C + 1.62, C + 2.4, 1.35, 2.15, 0.09, 0.2);
  // boards of the piano maker
  for (const i of [7, 8, 9]) { const x = (X[i] + X[i + 1]) / 2; q.box('#1e2022', x - 0.34, x + 0.34, 1.7, 2.35, 0.04, 0.1); letters(q, GOLD, 'KLAVIERE', x, 1.98, 0.12, 0.1, 0.6, 0.01); }
  letters(q, GOLD, 'BLÜTHNER', X[8], 4.72, 0.3, 0.02, 2.6, 0.03);
  pipe(q, L - 0.2, 22);
});
const mukWindow = (q: Part): void => {
  const m = MUK.trim, h = 0.75;
  for (const s of both) { order(q, m, s * (h + 0.32), 0.42, 6.64, 9.9, 0.13, { cap: 0.52 }); order(q, m, s * (h + 0.3), 0.36, 12.3, 14.9, 0.11, { cap: 0.44 }); q.box(m, s * (h + 0.1) - 0.07, s * (h + 0.1) + 0.07, 16.9, 18.95, 0, 0.08); q.box(m, s * (h + 0.3) - 0.17, s * (h + 0.3) + 0.17, 11.55, 12.2, 0, 0.13); }
  q.box(m, -h, h, 9.6, 10.24, 0, 0.05); q.box(m, -h - 0.56, h + 0.56, 9.9, 10.22, 0, 0.16); gabled(q, m, h + 0.72, 10.46, 0.62, 0.42); q.detail(0.1, () => rocaille(q, m, 0.6, 10.62, 0.26, 0.09, false));
  q.box(m, -h, h, 14.6, 15.2, 0, 0.05); q.box(m, -h - 0.5, h + 0.5, 14.9, 15.2, 0, 0.13); shelf(q, m, h + 0.62, 15.52, 0.36, 0.32); q.detail(0.1, () => { for (let i = 0; i < 9; i++) q.box(m, -1.12 + i * 0.28 - 0.06, -1.12 + i * 0.28 + 0.06, 15.08, 15.2, 0.1, 0.22); });
  q.box(m, -h - 0.02, h + 0.02, 11.72, 12.1, 0, 0.04); ledge(q, m, h + 0.56, 12.28, 0.24); ledge(q, m, h + 0.3, 16.88, 0.2);
  q.box(m, -h, h, 18.95, 19.3, 0, 0.04); shelf(q, m, h + 0.36, 19.55, 0.26, 0.24);
};
const mukUp = from((q) => each(q, 'muk', [...MUK.axes], mukWindow));

// ---------------------------------------------------------------- Habsburgergasse 10

export const ZEH = { wall: '#d2c6b7', trim: '#cbbeae', sash: 'sash#e4e2dc', length: 16.6, axes: [1.65, 3.6, 7.25, 9.2, 12.95, 14.95], pairs: [2.62, 8.22, 13.95] } as const;
const zehn = from((q) => {
  const { wall, trim: m, length: L, axes: X, pairs: P } = ZEH, w = 3.3;
  // low upper floor: three wide windows between piers with moulded fields
  const big = P.map((x) => ({ x, w, lo: 6.65, hi: 9.15 }));
  for (const b of big) { q.box(ZEH.sash, b.x - 0.08, b.x + 0.08, b.lo, b.hi, -0.25, -0.08); q.box(ZEH.sash, b.x - w / 2, b.x + w / 2, 7.92, 8.0, -0.25, -0.08); }
  blocks(q, wall, 0.02, L - 0.02, 6.4, 9.7, 0.55, 0, 0.03, { len: 99, wins: big.map((b) => ({ ...b, lo: 6, w: w + 0.02 })) });
  for (const x of [(P[0] + P[1]) / 2, (P[1] + P[2]) / 2]) { q.box(wall, x - 0.95, x + 0.95, 6.35, 9.72, 0, 0.12); panel(q, wall, x - 0.5, x + 0.5, 6.7, 9.4, 0.12, 0.05, 0.03); }
  q.run([[0, 0], [L, 0]], [[0, 5.82], [0.1, 5.88], [0.12, 6.02], [0.2, 6.14], [0.2, 6.24], [0, 6.32]], m);
  { const c = 1.0, y = [[0, 9.66], [0.1, 9.72], [0.14, 9.9], [0.28, 10.06], [0.3, 10.22], [0, 10.32]] as Pt2[], line: Pt2[] = [[0, 0]]; for (const x of [(P[0] + P[1]) / 2, (P[1] + P[2]) / 2]) line.push([x - c, 0], [x - c + 0.1, 0.12], [x + c - 0.1, 0.12], [x + c, 0]); line.push([L, 0]); q.run(line, y, m); }
  // rope strips round each pair of axes
  const rope = '#bfb09d'; for (const x of P) for (const s of both) { q.box(rope, x + s * 1.86 - 0.15, x + s * 1.86 + 0.15, 10.35, 22.3, 0, 0.05); q.detail(0.1, () => { const t = new Part(); for (let y = 0; y < 11.9; y += 0.2) t.box(rope, -0.15, 0.15, y + 0.03, y + 0.17, 0.05, 0.09); q.add(t, x + s * 1.86, 10.35, 0); }); }
  for (const x of P) { q.box(rope, x - 2.01, x + 2.01, 22.1, 22.3, 0, 0.07); ledge(q, m, 0, 0, 0); q.run([[x - 1.7, 0], [x + 1.7, 0]], [[0, 19.3], [0.1, 19.34], [0.2, 19.46], [0.2, 19.56], [0, 19.6]], m); }
  // fine joints of the plaster
  q.detail(0.4, () => { for (const x of [(P[0] + P[1]) / 2, (P[1] + P[2]) / 2]) for (const y of [11.0, 13.3, 15.4, 17.6, 19.7]) q.box('#b7aa9a', x - 0.88, x + 0.88, y, y + 0.02, 0, 0.004); });
  each(q, 'zehn', [...X], (t) => {
    ledge(t, m, 0.76, 10.98, 0.2); t.box(m, -0.62, 0.62, 10.5, 10.78, 0, 0.05); ledge(t, m, 0.68, 15.28, 0.18); panel(t, m, -0.52, 0.52, 13.72, 15.02, 0, 0.05, 0.03);
    t.detail(0.1, () => { leaf(t, m, [0, 14.6], [0, 14.05], 0.24, 0, 0.06, 0, true); for (const s of both) rosette(t, m, s * 0.1, 14.65, 0, 0.09); });
    t.arc(m, 0, 17.62, 0, 0.62, 0, 0.03, 0, Math.PI, 14); t.arc(m, 0, 17.62, 0.6, 0.7, 0, 0.09, 0, Math.PI, 16); t.detail(0.1, () => { shell(t, m, 0, 17.72, 0.03, 0.26); for (const s of both) leaf(t, m, [s * 0.12, 17.72], [s * 0.48, 17.82], 0.22, 0.03, 0.06, s * 0.08, true); });
  });
});

// ---------------------------------------------------------------- Habsburgergasse 6–8

export const SES = { wall: '#dedbd4', low: '#cfcbc2', trim: '#d9d6ce', rough: '#c2bdb3', foot: '#aba59f', sash: 'sash#4d352c', length: 36.19, axes: evenly(36.19, 13, 1.65) } as const;
const sechs = from((q) => {
  const { low, rough, foot, trim: m, axes: X, length: L } = SES, C = X[6], dark = 'sash#2c2422', step = X[1] - X[0], edges = [(X[4] + X[5]) / 2 - 0.1, (X[7] + X[8]) / 2 + 0.1];
  const holes: Hole[] = X.map((x, i) => i === 6 ? { x, w: 1.95, lo: -1, hi: 4.35, as: 'way' as const, m: 'iron#1c1d1f', ring: 0.1, out: 0.05, light: 'glass', deep: 4 } : { x, w: i === 5 || i === 7 ? 1.45 : 1.75, lo: [1, 4, 9, 12].includes(i) ? 0.05 : 0.45, hi: 4.4, as: [1, 4, 9].includes(i) ? 'glazed' as const : 'shop' as const, kind: (i < 3 ? 'jewelry' : i < 6 ? 'fashion' : i < 10 ? 'fashion' : 'florist') as Hole['kind'], m: i < 3 ? 'sash#8c9290' : dark, ring: 0.06, out: 0.03 });
  ground(q, { length: L, top: 5.25, wall: low, trim: m, foot: [0.95, 0.12, foot], course: 0, holes });
  const mid = (a: number, b: number): number => (a + b) / 2, piers = [0.42, ...X.slice(1).map((x, i) => mid(x, X[i])), L - 0.42];
  for (const x of piers) if (Math.abs(x - C) > 0.5) { const w = x < 1 || x > L - 1 ? 0.34 : 0.4; q.box(low, x - w - 0.05, x + w + 0.05, 0.95, 1.2, 0, 0.12); q.detail(0.3, () => { for (let k = 0; k < 4; k++) q.box(k % 2 ? low : rough, x - w, x + w, 1.35 + k * 0.72, 1.35 + k * 0.72 + 0.42, 0, 0.09); }); for (let k = 0; k < 3; k++) q.box(rough, x - w, x + w, 6.45 + k * 0.72, 6.45 + k * 0.72 + 0.4, 0, 0.08); }
  q.run([[0, 0], [edges[0], 0], [edges[0], 0.14], [edges[1], 0.14], [edges[1], 0], [L, 0]], [[0, 4.75], [0.06, 4.78], [0.08, 5.1], [0.2, 5.22], [0.36, 5.42], [0.38, 5.56], [0, 5.74]], m);
  // low storey: square windows with rough keys; in the middle an arch between two ovals with garlands
  const o = X.map((x, i) => ({ i, x, w: i === 6 ? 2.0 : i === 5 || i === 7 ? 1.05 : 1.75, lo: i === 6 ? 6.75 : i === 5 || i === 7 ? 6.75 : 6.65, hi: i === 6 ? 8.55 : 8.7 })), flat = o.filter((w) => w.i < 5 || w.i > 7);
  q.wall(low, 0, edges[0], 5.25, 9.75, flat.filter((w) => w.i < 5), 0, 0.3); q.wall(low, edges[1], L, 5.25, 9.75, flat.filter((w) => w.i > 7), 0, 0.3);
  { const t = new Part(), arch = o[6]; t.wall(low, edges[0], edges[1], 5.25, 9.75, [{ ...arch, arch: true }], 0, 0.4); t.pane({ ...arch, arch: true }, -0.24, SES.sash, 4, 1.2, 0.05, '#39464c'); t.arc(m, C, arch.hi - arch.w / 2, arch.w / 2, arch.w / 2 + 0.24, 0, 0.12, 0, Math.PI, 18); for (const s of both) t.box(m, C + s * (arch.w / 2 + 0.12) - 0.12, C + s * (arch.w / 2 + 0.12) + 0.12, 6.7, arch.hi - arch.w / 2, 0, 0.12); mask(t, m, C, 9.0, 0.12, 0.7); ledge(q, m, 0, 0, 0); t.run([[C - 1.3, 0], [C + 1.3, 0]], [[0, 6.5], [0.2, 6.56], [0.22, 6.68], [0, 6.74]], m); panel(t, m, C - 0.95, C + 0.95, 5.85, 6.45, 0, 0.07, 0.04);
    for (const s of both) { const x = C + s * step; const g = (r: number): Pt2[] => Array.from({ length: 28 }, (_, k): Pt2 => { const a = (k / 28) * Math.PI * 2; return [x + Math.cos(a) * r, 7.6 + Math.sin(a) * r * 1.42]; }); t.prism('sash#39464c', g(0.5), 0, 0.02); const ring = (r0: number, r1: number, z: number, c: Mat): void => { const A = g(r0), B = g(r1); t.curve(() => { for (let k = 0; k < 28; k++) { const n = (k + 1) % 28; t.quad(c, [A[k][0], A[k][1], z], [B[k][0], B[k][1], z], [B[n][0], B[n][1], z], [A[n][0], A[n][1], z]); t.quad(c, [B[k][0], B[k][1], z], [B[k][0], B[k][1], 0], [B[n][0], B[n][1], 0], [B[n][0], B[n][1], z]); t.quad(c, [A[k][0], A[k][1], 0], [A[k][0], A[k][1], z], [A[n][0], A[n][1], z], [A[n][0], A[n][1], 0]); } }); }; ring(0.5, 0.57, 0.05, SES.sash); ring(0.57, 0.8, 0.12, m); for (const k of [-0.17, 0.17]) t.box(SES.sash, x + k - 0.02, x + k + 0.02, 6.95, 8.25, 0, 0.04); for (const y of [7.2, 7.6, 8.0]) t.box(SES.sash, x - 0.45, x + 0.45, y - 0.02, y + 0.02, 0, 0.04);
      festoon(t, m, x - 0.75, x + 0.75, 6.85, 0.05, 0.45, 0.12); for (const k of both) leaf(t, m, [x + k * 0.8, 6.95], [x + k * 0.8, 6.35], 0.28, 0, 0.1, 0, true); festoon(t, m, C + s * 0.5, C + s * 1.55, 9.05, 0.08, 0.35, 0.11); leaf(t, m, [C + s * 1.58, 9.05], [C + s * 1.58, 8.4], 0.3, 0.02, 0.1, 0, true); rosette(t, m, C + s * 1.58, 9.1, 0.05, 0.16); t.prism(rough, [[x - 0.2, 8.72], [x + 0.2, 8.72], [x + 0.28, 9.25], [x - 0.28, 9.25]], 0, 0.1); }
    q.add(t, 0, 0, 0.14); for (const e of edges) q.box(low, e - 0.01, e + 0.01, 5.25, 9.75, 0, 0.14); }
  for (const w of flat) { q.casement(w, -0.2, SES.sash, 2, 0); panel(q, m, w.x - w.w / 2 - 0.1, w.x + w.w / 2 + 0.1, w.lo, w.hi + 0.1, 0, 0.1, 0.05); q.run([[w.x - 1.02, 0], [w.x + 1.02, 0]], [[0, 6.44], [0.16, 6.5], [0.2, 6.6], [0, 6.66]], m); panel(q, m, w.x - 0.8, w.x + 0.8, 5.88, 6.4, 0, 0.07, 0.04); q.detail(0.1, () => { for (const s of both) scroll(q, m, w.x + s * 0.9, 5.95, 6.44, 0, 0.14, 0.14); rosette(q, m, w.x, 6.3, 0.03, 0.1); }); q.prism(rough, [[w.x - 0.32, 8.8], [w.x + 0.32, 8.8], [w.x + 0.46, 9.3], [w.x - 0.46, 9.3]], 0, 0.14); }
  q.detail(0.1, () => { shell(q, m, C, 4.85, 0.24, 0.32); for (const s of both) leaf(q, m, [C + s * 0.3, 4.8], [C + s * 0.95, 4.95], 0.34, 0.24, 0.08, s * 0.1, true); });
  number(q, C - 1.55, 3.75, '8', '#e8e5de', 0.1); number(q, C + 1.55, 3.85, '6', '#e8e5de', 0.1);
  for (const x of [X[8] - 1.38, X[9] - 1.38]) { q.box('#55585c', x - 0.36, x + 0.36, 0.95, 4.3, 0.1, 0.16); const t = new Part(); t.text('#c5cace', 'JAHRESZEITEN', 0, -0.13, 0.27, 0, 0, 6.4); for (let k = 0; k < t.pos.length; k += 3) [t.pos[k], t.pos[k + 1]] = [-t.pos[k + 1], t.pos[k]]; q.detail(0.05, () => q.add(t, x, 2.7, 0.165, 0)); }
  { const x = X[9]; q.box('#2b2d30', x - 0.06, x + 0.06, 4.55, 5.35, 0.3, 1.5); }
  { const x = X[3] + 0.2; q.box('#1d1f21', x - 0.05, x + 0.05, 4.5, 5.4, 0.3, 1.05); }
});
const sechsLow = (i: number) => (q: Part): void => {
  const m = SES.trim, h = 0.62, mid = i >= 5 && i <= 7;
  // first floor: hood that rises over a cartouche; drops under the sill
  for (const s of both) { q.box(m, s * (h + 0.1) - 0.09, s * (h + 0.1) + 0.09, 10.9, 13.5, 0, 0.1); q.detail(0.1, () => leaf(q, m, [s * (h + 0.16), 13.45], [s * (h + 0.16), 12.7], 0.2, 0.1, 0.07, 0, true)); }
  q.box(m, -h - 0.2, h + 0.2, 13.4, 13.95, 0, 0.08); rocaille(q, m, h * 1.1, 13.8, 0.5, 0.08, false);
  if (mid) { q.arc(m, 0, 13.95, 0.42, 0.58, 0, 0.36, 0.15, Math.PI - 0.15, 12); q.arc(m, 0, 13.95, 0, 0.44, 0, 0.1, 0, Math.PI, 12); } else q.prism(m, [[-0.62, 14.32], [-0.62, 14.2], [-0.35, 14.3], [0, 14.62], [0.35, 14.3], [0.62, 14.2], [0.62, 14.32], [0.38, 14.42], [0, 14.76], [-0.38, 14.42]], 0, 0.36);
  crownedShield(q, m, 0, 13.6, 0.1, 0.62); q.detail(0.1, () => { for (const s of both) { q.box(m, s * 0.7 - 0.13, s * 0.7 + 0.13, 10.38, 10.5, 0, 0.09); festoon(q, m, Math.min(0, s * 0.55), Math.max(0, s * 0.55), 10.5, 0.02, 0.14, 0.05); } });
  // second floor: arched window under a broken hood with a head
  q.arc(m, 0, 16.82, h + 0.02, h + 0.17, 0, 0.12, 0, Math.PI, 16); for (const s of both) { q.box(m, s * (h + 0.1) - 0.08, s * (h + 0.1) + 0.08, 15.2, 16.82, 0, 0.12); q.detail(0.1, () => leaf(q, m, [s * 0.92, 17.7], [s * 0.86, 16.7], 0.24, 0.03, 0.08, s * 0.06, true)); }
  q.detail(0.1, () => { mask(q, m, 0, 17.78, 0.12, 0.42); for (const s of both) leaf(q, m, [s * 0.2, 17.75], [s * 0.78, 17.62], 0.26, 0.06, 0.08, s * 0.1, true); });
  for (const s of both) { const o: Pt2[] = [[s * 1.02, 17.92], [s * 1.02, 18.08], [s * 0.72, 18.12], [0, 18.42], [0, 18.26], [s * 0.7, 17.96]]; q.prism(m, s > 0 ? o : o.reverse(), 0, 0.34); }
  ledge(q, m, 0.86, 19.34, 0.18); panel(q, m, -h - 0.12, h + 0.12, 19.34, 20.98, 0, 0.11, 0.05); ledge(q, m, 0.8, 22.82, 0.16);
};
const sechsUp = from((q) => {
  const m = SES.trim, X = SES.axes, out = new Part(); X.forEach((x, i) => stamp(i > 4 && i < 8 ? out : q, `sechs${i > 4 && i < 8}`, x, 0, 0, sechsLow(i))); q.add(out, 0, 0, 0.14);
  for (let i = 0; i + 1 < X.length; i++) { const x = (X[i] + X[i + 1]) / 2, z = i > 4 && i < 7 ? 0.14 : 0; if (i !== 4 && i !== 7) { panel(q, m, x - 0.46, x + 0.46, 10.95, 13.8, z, 0.07, 0.04); if (z) for (const s of both) scroll(q, m, x + s * 0.24, 14.72, 15.3, z, 0.3, 0.3); } }
  const e = [(X[4] + X[5]) / 2 - 0.1, (X[7] + X[8]) / 2 + 0.1], L = SES.length;
  q.run([[0, 0], [e[0], 0], [e[0], 0.14], [e[1], 0.14], [e[1], 0], [L, 0]], [[0, 14.02], [0.12, 14.06], [0.16, 14.2], [0.28, 14.28], [0.3, 14.38], [0, 14.44]], m);
});

// ---------------------------------------------------------------- Habsburgergasse 7, seminary of the diocese of Eisenstadt

export const SEM = { wall: '#d3cec2', low: '#b0aa9f', trim: '#cbc5b8', stone: '#bdb7ac', foot: '#a19a90', sash: 'sash#e9e7e1', length: 32.43, axes: [3.2, 6.25, 9.3, 12.3, 16.25, 20.2, 23.2, 26.25, 29.2] } as const;
const seminar = from((q) => {
  const { low, trim: m, stone, foot, axes: X, length: L } = SEM, C = X[4], wood = 'sash#6b3f22', iron = 'iron#6e6c66', wins = [0, 1, 2, 3, 5, 6, 7];
  ground(q, { length: L, top: 6.1, wall: low, trim: low, foot: [1.55, 0.12, foot], course: 0.42, len: 99, deep: 0.045, holes: [...wins.map((i): Hole => ({ x: X[i], w: 1.2, lo: 2.55, hi: 4.95, as: 'sash', m: 'sash#dcd9d1', ring: 0 })), { x: C, w: 2.25, lo: 0.5, hi: 4.5, arch: true, as: 'door', m: wood, ring: 0.2, out: 0.08, wedge: 0.34, light: 'glass' }, { x: X[8] + 0.1, w: 1.45, lo: 0.05, hi: 2.75, as: 'door', m: 'sash#4a2a1c', ring: 0 }] });
  q.run([[0, 0], [C - 3.2, 0]], [[0.12, 1.5], [0.12, 1.62], [0.02, 1.78]], low); q.run([[C + 3.2, 0], [X[8] - 0.65, 0]], [[0.12, 1.5], [0.12, 1.62], [0.02, 1.78]], low);
  // gratings before the windows, cellar windows
  each(q, 'sem', wins.map((i) => X[i]), (t) => { t.detail(0.12, () => { for (let k = 0; k < 7; k++) t.box(iron, -0.54 + k * 0.18 - 0.01, -0.54 + k * 0.18 + 0.01, 2.6, 4.9, 0.05, 0.07); for (const y of [2.95, 4.35]) { t.box(iron, -0.6, 0.6, y - 0.15, y - 0.13, 0.05, 0.08); t.box(iron, -0.6, 0.6, y + 0.13, y + 0.15, 0.05, 0.08); for (let k = 0; k < 6; k++) t.arc(iron, -0.45 + k * 0.18, y, 0.05, 0.08, 0.05, 0.08, 0, Math.PI * 2, 8); } }); t.run([[-0.72, 0], [0.72, 0]], [[0, 2.36], [0.1, 2.4], [0.12, 2.52], [0, 2.56]], low); t.box('#6f6b64', -0.52, 0.52, 0.35, 1.2, 0.1, 0.135); t.detail(0.1, () => { for (let k = 0; k < 5; k++) t.box('#35373a', -0.42 + k * 0.17, -0.3 + k * 0.17, 0.45, 1.1, 0.135, 0.14); }); });
  // oval window over the side door
  { const x = X[8] + 0.1, y = 4.25, g = (r: number): Pt2[] => Array.from({ length: 28 }, (_, k): Pt2 => { const a = (k / 28) * Math.PI * 2; return [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 1.25]; }); q.prism(stone, g(1.0), 0, 0.08); q.prism(stone, g(0.9), 0.08, 0.13); q.prism('#33393c', g(0.74), 0.13, 0.135); q.detail(0.1, () => { scrollwork(q, iron, x - 0.44, x + 0.44, 3.65, 4.25, 0.15, 0.3); scrollwork(q, iron, x - 0.44, x + 0.44, 4.25, 4.85, 0.15, 0.3); q.box(iron, x - 0.015, x + 0.015, 3.4, 5.1, 0.14, 0.17); }); q.prism(stone, [[x - 0.13, 5.1], [x + 0.13, 5.1], [x + 0.2, 5.62], [x - 0.2, 5.62]], 0.05, 0.2); }
  // porch of four Doric columns
  for (const s of both) {
    q.box(foot, C + s * 2.55 - 0.72, C + s * 2.55 + 0.72, -1, 1.5, 0, 1.35); q.run([[C + s * 2.55 - 0.72, 0], [C + s * 2.55 - 0.72, 1.35], [C + s * 2.55 + 0.72, 1.35], [C + s * 2.55 + 0.72, 0]], [[0, 1.4], [0.04, 1.42], [0.04, 1.52], [-0.7, 1.54]], stone);
    for (const k of [2.2, 2.92]) { const x = C + s * k; q.lathe(stone, [[0.38, 1.52], [0.38, 1.62], [0.32, 1.72], [0.3, 1.76], [0.31, 2.6], [0.26, 4.85], [0.28, 4.88], [0.27, 4.93], [0.34, 5.05]], x, 0.92, 16); q.box(stone, x - 0.35, x + 0.35, 5.05, 5.16, 0.57, 1.27); q.box(low, x - 0.27, x + 0.27, 1.52, 5.16, 0, 0.12); }
  }
  q.box(stone, C - 3.26, C + 3.26, 5.16, 6.0, 0, 1.2); q.run([[C - 3.26, 0], [C - 3.26, 1.2], [C + 3.26, 1.2], [C + 3.26, 0]], [[0, 5.32], [0.04, 5.34], [0.04, 5.4], [0, 5.42]], stone); q.run([[C - 3.26, 0], [C - 3.26, 1.2], [C + 3.26, 1.2], [C + 3.26, 0]], [[0, 5.92], [0.06, 5.96], [0.1, 6.06], [0.3, 6.12], [0.36, 6.28], [0.4, 6.4], [-1.2, 6.5]], stone);
  q.detail(0.15, () => { for (let k = 0; k < 8; k++) { const x = C - 2.94 + k * 0.84; for (const e of [-0.11, 0, 0.11]) q.box(stone, x + e - 0.04, x + e + 0.04, 5.44, 5.9, 1.2, 1.24); q.box(stone, x - 0.19, x + 0.19, 5.34, 5.4, 1.2, 1.26); q.box(stone, x - 0.18, x + 0.18, 5.94, 6.08, 1.2, 1.46); } });
  for (let k = 0; k < 3; k++) q.box('#aaa59c', C - 1.8, C + 1.8, -1, 0.5 - k * 0.12, 0, 0.5 + k * 0.32);
  for (const s of both) { q.lathe(stone, [[0.24, 6.48], [0.24, 6.56], [0.1, 6.64], [0.09, 6.72], [0.2, 6.86], [0.3, 7.2], [0.33, 7.5], [0.31, 7.66], [0.2, 7.76], [0.14, 7.88], [0.24, 7.96], [0.23, 8.02], [0.12, 8.12], [0, 8.22]], C + s * 2.75, 0.75, 14); q.detail(0.1, () => { festoon(q, stone, C + s * 2.75 - 0.3, C + s * 2.75 + 0.3, 7.5, 1.05, 0.16, 0.06); for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2, t = new Part(); leaf(t, stone, [0, 6.88], [0, 7.3], 0.14, 0.27, 0.04, 0, true); q.add(t, C + s * 2.75, 0, 0.75, a); } }); q.limb('metal#7a5d38', [C + s * 1.45, 1.35, 0.2], [C + s * 1.45, 1.05, 1.05], 0.025, 0.025, 6); q.ball('glow#efe9dc', [C + s * 1.55, 3.3, 0.22], [0.13, 0.13, 0.13], 10); q.box('#26282a', C + s * 1.55 - 0.03, C + s * 1.55 + 0.03, 2.95, 3.2, 0, 0.24); }
  number(q, C, 4.45, '7', '#26345c', 0.14); q.box(GOLD, C - 0.8, C + 0.8, 2.62, 2.72, -0.26, -0.2);
});
const semUp = from((q) => {
  const { trim: m, wall, axes: X } = SEM, C = X[4];
  each(q, 'sem up', X.filter((_, i) => i !== 4), (t) => {
    panel(t, m, -0.78, 0.78, 6.55, 9.05, 0, 0.17, 0.07); t.box(m, -0.72, 0.72, 9.05, 9.45, 0, 0.05); shelf(t, m, 0.95, 9.72, 0.32, 0.28);
    for (const y of [10.45, 14.3, 17.8]) { const n = 8, u = (k: number): number => (2 * k) / n - 1, g = (k: number): number => 0.16 * (1 - u(k) ** 2); t.curve(() => { for (let k = 0; k < n; k++) { const [a, b] = [u(k) * 0.9, u(k + 1) * 0.9], [p, r] = [y - 0.22 + g(k), y - 0.22 + g(k + 1)]; t.quad(m, [a, p, 0.22], [b, r, 0.22], [b, y + g(k + 1), 0.22], [a, y + g(k), 0.22]); t.quad(m, [a, y + g(k), 0.22], [b, y + g(k + 1), 0.22], [b, y + g(k + 1), 0], [a, y + g(k), 0]); t.quad(m, [a, p, 0], [b, r, 0], [b, r, 0.22], [a, p, 0.22], 0.8); } }); for (const s of both) t.box(m, s * 0.9 - 0.01, s * 0.9 + 0.01, y - 0.22, y, 0, 0.22); t.box(m, -0.72, 0.72, y - 0.4, y - 0.2, 0, 0.08); }
    for (const [a, b] of [[10.62, 12.5], [14.47, 16.1], [17.97, 19.5]]) panel(t, m, -0.68, 0.68, a, b, 0, 0.12, 0.05);
  });
  // blind arches between the windows of the top floor
  for (const i of [0, 1, 2, 5, 6, 7]) { const x = (X[i] + X[i + 1]) / 2; panel(q, m, x - 0.62, x + 0.62, 18.1, 19.75, 0, 0.08, 0.03); q.arc(m, x, 19.72, 0.34, 0.42, 0, 0.03, 0, Math.PI, 10); }
  // middle axis
  const t = new Part(); for (const s of both) { t.box(m, s * 1.55 - 0.3, s * 1.55 + 0.3, 6.5, 9.4, 0, 0.12); panel(t, m, s * 1.55 - 0.18, s * 1.55 + 0.18, 6.8, 9.1, 0.12, 0.05, 0.03); }
  t.box(m, -1.85, 1.85, 9.1, 9.75, 0, 0.12); shelf(t, m, 2.05, 10.1, 0.42, 0.34); panel(t, m, -1.35, 1.35, 10.4, 12.75, 0, 0.17, 0.08);
  { const n = 14; t.box(m, -1.35, 1.35, 12.75, 13.1, 0, 0.05); shelf(t, m, 1.62, 13.3, 0.3, 0.24); const u = (k: number): Pt2 => { const a = 0.55 + (k / n) * (Math.PI - 1.1); return [Math.cos(a) * 1.9, 13.3 + (Math.sin(a) - Math.sin(0.55)) * 1.35]; }; const lo = Array.from({ length: n + 1 }, (_, k) => u(k)); t.prism(m, lo, 0, 0.08); for (let k = 0; k < n; k++) t.prism(m, [lo[k], [lo[k][0], lo[k][1] + 0.18], [lo[k + 1][0], lo[k + 1][1] + 0.18], lo[k + 1]].reverse() as Pt2[], 0, 0.36); }
  ledge(t, m, 1.5, 14.4, 0.2); panel(t, m, -1.3, 1.3, 14.4, 16.2, 0, 0.14, 0.06); ledge(t, m, 1.5, 17.9, 0.2); panel(t, m, -1.25, 1.25, 17.9, 19.6, 0, 0.13, 0.06); for (const s of both) t.box(wall, s * 2.35 - 0.35, s * 2.35 + 0.35, 6.5, 22.2, 0, 0.08);
  q.add(t, C, 0, 0.28);
});

export const houses = { braeunerSteiger: steiger, braeunerScheer: scheer, braeunerMuk: muk, braeunerMukUp: mukUp, braeunerZehn: zehn, braeunerSechs: sechs, braeunerSechsUp: sechsUp, braeunerSeminar: seminar, braeunerSeminarUp: semUp };
