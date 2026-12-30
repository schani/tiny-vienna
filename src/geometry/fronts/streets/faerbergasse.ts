import type { Pt2 } from '../../../types';
import type { FrontPlan, FrontRow, Pieces } from '../plan';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { blackletter } from './blackletter';
import { swing } from './hoodKit';
import { all, chance, type Draw, ground, type Hole, IRON, sprig } from './laneKit';
import { NONE, place } from './lineKit';
import { nameplate } from './nameplate';

export const pieces: Pieces = {};
const CAP = 'metal#5f5d59', WHITE = 'sash#d6d6d1';

// ---------------------------------------------------------------- 6: Zum goldenen Stiefel, corner of the Ledererhof; the last part of that side has a record of its own
const G6 = '#a39c8d', C6 = '#d0c9b3', D6 = '#5d5851', F6 = '#85847f', X6 = Array.from({ length: 8 }, (_, k) => 1.25 + k * 2.2), M6 = place(0, 17.91, X6), N6 = place(2, 10.65, [1.6, 3.6, 5.6, 7.6, 9.6]), O6 = place(0, 9.82, [0.95, 2.95, 4.95, 6.95, 8.75]);
/** dark hoods and sills on small brackets */
const dark6 = (p: Part, x: number): void => {
  for (const [y, w, h] of [[8.42, 1.8, 0.2], [11.72, 1.76, 0.2]]) { p.box(G6, x - w / 2 + 0.16, x + w / 2 - 0.16, y - 0.24, y, 0, 0.05); swing(p, D6, CAP, x, y, w, 0, 0.3, 'flat', h); }
  p.detail(0.04, () => { for (let k = 0; k < 9; k++) p.box(D6, x - 0.68 + k * 0.16, x - 0.6 + k * 0.16, 8.3, 8.42, 0.05, 0.11); });
  for (const y of [9.5]) { p.box(D6, x - 0.76, x + 0.76, y, y + 0.13, 0, 0.18, true); for (const s of [-1, 1]) p.box(D6, x + s * 0.55 - 0.06, x + s * 0.55 + 0.06, y - 0.24, y, 0, 0.12, true); }
};
const LOW6 = { wall: C6, foot: 0.85, footM: F6, footD: 0.04 }, arch6 = (x: number, kind: Hole['kind'], door = false): Hole => ({ x, w: 1.12, lo: door ? undefined : 0.92, hi: 3.7, arch: true, is: 'shop', kind, enter: door, m: WHITE, trim: 0.14, tm: '#ddd8c8', td: 0.03, deep: 0.36 });
const hantel = (p: Part, x: number, y: number, w: number, h: number): void => { p.box('sash#dcdcd8', x - w / 2, x + w / 2, y, y + h, 0, 0.2, true); p.text('sash#4a4a4a', 'DIE', x - w * 0.27, y + h * 0.42, w * 0.13, 0.2, 0.004, 5.7); p.text('sash#1f1f20', 'HANTEL', x + w * 0.12, y + h * 0.42, w * 0.13, 0.2, 0.008, 5.9); };
const pipe6 = (p: Part, x: number): void => { p.limb('metal#7b8480', [x, 5.8, 0.12], [x, 15.3, 0.12], 0.055, 0.055, 7); p.limb('metal#c9c7bd', [x, 0.15, 0.12], [x, 5.8, 0.12], 0.06, 0.06, 7); for (const y of [2.6, 7.4, 10.6, 13.6]) p.box('metal#6d706b', x - 0.08, x + 0.08, y, y + 0.06, 0, 0.19); };
pieces.faSix = all(ground(17.91, 5.6, X6.map((x, k) => arch6(x, k < 4 ? 'home' : 'art', k === 6)), LOW6), (p) => { X6.forEach((x) => dark6(p, x)); p.box('sash#dcdcd8', 15.4, 15.5, 4.5, 5.05, 0.1, 1.25, true); for (const s of [-1, 1]) p.on(s > 0 ? [15.5, 1.25] : [15.4, 0.1], s > 0 ? [15.5, 0.1] : [15.4, 1.25], (q, long) => { q.text('sash#4a4a4a', 'DIE', long * 0.24, 4.7, 0.15, 0.003, 0.002, 5.7); q.text('sash#1f1f20', 'HANTEL', long * 0.62, 4.7, 0.15, 0.003, 0.004, 5.9); }); p.limb(IRON, [15.45, 4.9, 0], [15.45, 4.9, 0.12], 0.02, 0.02, 4); });
pieces.faCut = all(ground(0.59, 5.6, [], LOW6), (p) => { p.lathe('#a8a496', [[0.32, 0], [0.31, 0.25], [0.22, 0.95], [0.14, 1.08], [0, 1.12]], 0.3, 0.1, 10); });
pieces.faHof = all(ground(10.65, 5.6, [arch6(1.6, 'home'), arch6(3.75, 'home'), { ...arch6(6.1, 'home'), is: 'window', m: 'sash#4d443b', sash: [2, 3] }, { x: 8.05, w: 1.15, hi: 2.75, is: 'door', m: 'sash#3a322c', trim: 0.1, tm: '#c3bca7', td: 0.03 }, { x: 9.75, w: 0.95, lo: 1.1, hi: 2.6, is: 'window', m: 'sash#4d443b', sash: [2, 2], bars: 'bars' }], LOW6), (p, at) => {
  N6.xs.forEach((x) => dark6(p, x)); hantel(p, 1.75, 4.2, 1.25, 1.2); nameplate('Ledererhof', 0.84, 4.15, 0.5)(p, { ...at, x0: 0.62 }); pipe6(p, 2.62); p.box('metal#6f6d67', 1.3, 1.95, 0.25, 0.62, 0.04, 0.06);
  p.limb(IRON, [7.05, 4.1, 0], [7.05, 4.1, 1.2], 0.02, 0.018, 5); p.arc(IRON, 7.05, 4.0, 0, 0.01, 0, 0.02); for (const s of [-1, 1]) p.on(s > 0 ? [7.08, 1.2] : [7.02, 0.2], s > 0 ? [7.08, 0.2] : [7.02, 1.2], (q, long) => { const n = 20, o = Array.from({ length: n }, (_, k): Pt2 => [long / 2 + Math.cos((k / n) * Math.PI * 2) * 0.48, 3.68 + Math.sin((k / n) * Math.PI * 2) * 0.3]); q.prism('sash#3b5a50', o, -0.02, 0); q.prism('sash#c9d2c4', o.map(([a, b]): Pt2 => [long / 2 + (a - long / 2) * 0.92, 3.68 + (b - 3.68) * 0.9]), 0, 0.004); blackletter(q, 'sash#2d2d2a', 'Tischlerei', long / 2 - 0.36, long / 2 + 0.36, 3.63, 0.12, 0.008); });
});
pieces.faHof2 = all(ground(9.82, 5.6, [{ ...arch6(1.2, 'home'), is: 'window', m: 'sash#4d443b', sash: [2, 3] }, { ...arch6(3.4, 'home'), is: 'window', m: 'sash#4d443b', sash: [2, 3] }, { x: 5.9, w: 2.0, hi: 3.2, rise: 0.4, is: 'gate', m: 'sash#4a4038', trim: 0.16, tm: '#c3bca7', td: 0.04 }, { ...arch6(8.6, 'home'), is: 'window', m: 'sash#4d443b', sash: [2, 3] }], LOW6), (p) => { O6.xs.forEach((x) => dark6(p, x)); pipe6(p, 9.68); });
const rows6: FrontRow[] = [NONE, { y: [5.6, 9.2], w: 1.12, lo: 6.2, hi: 8.05, frame: 0.05, head: 'none', sill: false, sash: [2, 3] }, { y: [9.2, 12.7], w: 1.1, lo: 9.65, hi: 11.4, frame: 0.05, head: 'none', sill: false, sash: [2, 3] }, { y: [12.7, 15.8], w: 1.08, lo: 12.98, hi: 14.4, frame: 0.05, head: 'none', sill: false, sash: [2, 3] }];
const bands6 = (line: number[]): FrontPlan['members'] => [{ is: 'belt', line, y: [5.45, 5.8], d: 0.17 }, { is: 'belt', line, y: [12.68, 12.92], d: 0.14 }, { is: 'cornice', line, y: [15.1, 15.8], d: 0.55, under: 'blocks', step: 0.5, roof: CAP }];
const empty = (n: number): Record<number, Partial<FrontRow>> => Object.fromEntries(Array.from({ length: n }, (_, k) => [k + 1, { at: [] }]));
const STIEFEL: FrontPlan = {
  house: 'context-1708', photos: ['commons:Färbergasse 06.JPG', 'commons:Färbergasse 07.JPG'], shop: -1, open: true, bare: [6, 7, 8], top: 15.8, base: C6, wall: G6, trim: '#8d8679', sashes: WHITE,
  lines: [{ edges: [6], at: M6.at }, { edges: [7], at: [0.5], rows: empty(3) }, { edges: [8], at: N6.at }], rows: rows6,
  members: [M6.put('faSix'), { is: 'piece', name: 'faCut', line: 1, at: -1, y: 0 }, N6.put('faHof'), ...bands6([0, 1, 2])],
};
const STIEFEL2: FrontPlan = { house: 'context-1670', photos: ['commons:Färbergasse 06.JPG'], shop: -1, open: true, bare: [0], top: 15.8, base: C6, wall: G6, trim: '#8d8679', sashes: WHITE, lines: [{ edges: [0], at: O6.at }], rows: rows6, members: [O6.put('faHof2'), ...bands6([0])] };

// ---------------------------------------------------------------- 8: plain house of the fifties with loggias, over the shops a coat of arms, beside the door Das Nest in terracotta
const Y8 = '#c6bb9f', ST8 = '#75706a', A8 = place(0, 26.37, [2.95, 7.1, 11.0, 20.4, 23.9]), AL = 'sash#b9b7ae', L8: Pt2 = [13.4, 17.4];
const dark8 = (x: number, w: number, kind: Hole['kind'], enter = false): Hole => ({ x, w, lo: enter ? undefined : 0.62, hi: 3.25, is: 'shop', kind, enter, m: 'sash#4d4b47', deep: 0.2 });
/** Mother with two children in a shallow box */
const nest = (p: Part, x: number, y: number): void => {
  const m = '#a87560', h = 1.15; p.box('#8f8c84', x - 0.36, x + 0.36, y - 0.04, y + h + 0.08, 0, 0.03); p.box('#6f6c66', x - 0.31, x + 0.31, y, y + h + 0.03, 0.03, 0.035);
  p.box(m, x - 0.24, x + 0.24, y, y + 0.12, 0.03, 0.14); p.detail(0.02, () => { for (let k = 0; k < 2; k++) p.box('#8a5c4a', x - 0.2, x + 0.2, y + 0.03 + k * 0.045, y + 0.045 + k * 0.045, 0.14, 0.142); });
  p.ball(m, [x + 0.02, y + 0.92, 0.12], [0.075, 0.095, 0.08], 10); mask(p, m, x + 0.02, y + 0.92, 0.17, 0.15); p.ball(m, [x, y + 0.7, 0.05], [0.17, 0.16, 0.08], 9); p.ball(m, [x + 0.02, y + 0.36, 0.04], [0.26, 0.22, 0.09], 9);
  for (const s of [-1, 1]) { p.limb(m, [x + s * 0.14, y + 0.78, 0.07], [x + s * 0.28, y + 0.9, 0.08], 0.05, 0.045, 7); p.limb(m, [x + s * 0.28, y + 0.9, 0.08], [x + s * 0.06, y + 1.06, 0.08], 0.045, 0.035, 7); } p.limb(m, [x - 0.2, y + 1.0, 0.06], [x + 0.2, y + 1.04, 0.06], 0.07, 0.07, 7);
  for (const [a, b, s] of [[-0.12, 0.5, 1], [0.12, 0.56, -1]]) { p.ball(m, [x + a, y + b + 0.13, 0.15], [0.055, 0.06, 0.055], 8); p.ball(m, [x + a, y + b, 0.13], [0.07, 0.1, 0.06], 8); p.limb(m, [x + a, y + b - 0.06, 0.14], [x + a + s * 0.06, y + b - 0.24, 0.15], 0.05, 0.035, 6); p.limb(m, [x + a + s * 0.03, y + b + 0.05, 0.16], [x + a + s * 0.1, y + b + 0.09, 0.17], 0.025, 0.02, 5); }
  p.limb(m, [x - 0.24, y + 0.24, 0.1], [x + 0.2, y + 0.18, 0.12], 0.07, 0.06, 7);
};
pieces.faEight = (p, at) => {
  const long = 26.37, [a, b] = L8, holes: Hole[] = [dark8(3.2, 4.6, 'home'), dark8(7.05, 1.0, 'home', true), dark8(9.0, 2.3, 'home'), { x: 11.55, w: 1.5, hi: 2.75, is: 'door', m: 'sash#5b4a3a', leaves: 2, trim: 0.1, tm: '#8d877d', td: 0.03, deep: 0.4 }, dark8(15.1, 2.6, 'cafe'), dark8(17.4, 1.2, 'cafe', true), dark8(20.0, 2.8, 'cafe'), dark8(23.9, 3.2, 'cafe')];
  ground(long, 3.95, holes, { wall: ST8, h: 0.62, len: 1.1, d: 0.012, gap: 0.012, foot: 0.4, footM: '#5f5b55', footD: 0.02 })(p, at); p.box('#8a8272', 0, long, 3.95, 4.15, 0, 0.12, true); p.box('#5f5b55', 0, long, 4.15, 4.18, 0, 0.15, true); p.box('sash#8fa34a', 5.7, 6.4, 0.5, 3.2, 0, 0.05);
  // upper wall with the three loggias; the lowest is closed with glass
  const wins = A8.xs.flatMap((x, k): Win[] => [[5.25, 7.0], [8.2, 9.8], [11.0, 12.4]].map(([lo, hi]) => ({ x, w: k ? 1.2 : 2.3, lo, hi })));
  for (const [u, v] of [[0, a], [b, long]]) p.wall(Y8, u, v, 4.15, 13.3, wins.filter((w) => w.x > u && w.x < v), 0, 0.26); for (const w of wins) { p.casement(w, -0.2, AL, w.w > 2 ? 3 : 2, 0); p.box('#8b8577', w.x - w.w / 2 - 0.05, w.x + w.w / 2 + 0.05, w.lo - 0.07, w.lo, -0.18, 0.1, true); }
  p.wall(Y8, a, b, 4.15, 13.3, [{ x: (a + b) / 2, w: b - a - 0.3, lo: 4.9, hi: 7.35 }, { x: (a + b) / 2, w: b - a - 0.3, lo: 8.0, hi: 10.2 }, { x: (a + b) / 2, w: b - a - 0.3, lo: 10.85, hi: 12.65 }], 0, 1.25);
  const [l, r] = [a + 0.15, b - 0.15], n = 6, c = (r - l) / n; for (let k = 0; k < n; k++) p.pane({ x: l + (k + 0.5) * c, w: c, lo: 4.9, hi: 7.35 }, -0.12, AL, 1, 0); p.box(AL, l, r, 6.6, 6.68, -0.14, -0.05);
  for (const [lo, hi] of [[8.0, 10.2], [10.85, 12.65]]) { p.flat('#b6ab91', l, r, lo, hi, -1.25, 0.75); for (const x of [l + 0.95, r - 0.95]) { p.pane({ x, w: 1.45, lo: lo + 0.05, hi: hi - 0.25 }, -1.2, WHITE, 2, 0); } p.box('sash#c9cdca', (l + r) / 2 - 0.03, (l + r) / 2 + 0.03, lo, hi - 0.3, -1.2, -0.1); }
  for (const y of [4.95, 8.0, 10.85]) { p.box('#a99f88', a + 0.05, b - 0.05, y - 0.14, y, -0.05, 0.1, true); p.limb(IRON, [l, y + 0.95, 0.02], [r, y + 0.95, 0.02], 0.022, 0.022, 5); p.limb(IRON, [l, y + 0.1, 0.02], [r, y + 0.1, 0.02], 0.014, 0.014, 4); p.detail(0.03, () => { const m = Math.round((r - l) / 0.13); for (let k = 0; k <= m; k++) p.limb(IRON, [l + ((r - l) * k) / m, y + 0.1, 0.02], [l + ((r - l) * k) / m, y + 0.95, 0.02], 0.008, 0.008, 3); }); }
  // shield of brown stone between two windows
  const x = 7.15, y = 7.62; p.prism('#5b4a3d', [[x - 0.3, y + 0.42], [x - 0.3, y - 0.1], [x - 0.2, y - 0.34], [x, y - 0.46], [x + 0.2, y - 0.34], [x + 0.3, y - 0.1], [x + 0.3, y + 0.42]], 0, 0.08); p.box('#7a6655', x - 0.16, x + 0.16, y - 0.16, y + 0.12, 0.08, 0.11); p.detail(0.02, () => { for (let k = 0; k < 4; k++) p.box('#5b4a3d', x - 0.13, x + 0.13, y - 0.12 + k * 0.06, y - 0.095 + k * 0.06, 0.11, 0.115); p.text('#8a7563', 'EIGENHEIM', x, y + 0.27, 0.075, 0.08, 0.01, 5.5); p.text('#8a7563', '1956', x, y - 0.32, 0.075, 0.08, 0.01, 5.7); });
  nest(p, 12.72, 1.35); p.box('sash#dcdad2', 10.35, 10.65, 2.9, 3.15, 0, 0.03); p.text('sash#1d1d1f', '8', 10.5, 2.94, 0.17, 0.03, 0.003); p.box('sash#8e2f2a', 13.45, 13.53, 3.0, 3.85, 0.1, 0.85, true); for (const s of [-1, 1]) p.on(s > 0 ? [13.53, 0.85] : [13.45, 0.1], s > 0 ? [13.53, 0.1] : [13.45, 0.85], (q, w) => { q.text('sash#d9a08e', 'CATS', w / 2, 3.45, 0.17, 0.003, 0.003, 5.7); q.text('sash#d9a08e', 'CAFE', w / 2, 3.15, 0.17, 0.003, 0.003, 5.7); });
  p.limb('metal#8a8c86', [0, 13.12, 0.62], [long, 13.12, 0.62], 0.07, 0.07, 7); p.detail(0.08, () => { for (let k = 0; k < 90; k++) { const u = 0.4 + chance(k, 3) * 25.4; if (chance(Math.floor(u / 3), 5) > 0.35) sprig(p, k % 2 ? '#4f5d3f' : '#66704d', u, 13.25, 0.7 + chance(k, 4) * 1.7, 0.45, 0.16, 0.35, 0.05); } });
};
const EIGHT: FrontPlan = {
  house: 'context-1709', photos: ['commons:Färbergasse 07.JPG', 'commons:Das Nest (Mutter mit Kindern), Färbergasse 8.jpg'], shop: -1, open: true, bare: [0], top: 13.3, base: ST8, wall: Y8, trim: '#a99f88', sashes: AL,
  lines: [{ edges: [0], at: A8.at }],
  rows: [NONE],
  members: [A8.put('faEight'), { is: 'cornice', y: [12.95, 13.3], d: 0.6, under: 'none', roof: 'metal#8a8c86' }],
};

// ---------------------------------------------------------------- 3: Hiddenkitchen under a plain house of five storeys
const G3 = '#a29889', W3 = '#d2cfc7', B3 = '#8fa0a2', A3 = place(0, 15.05, [1.3, 3.75, 6.2, 8.7, 11.25, 13.75]);
const LET: Record<string, number[][][]> = { h: [[[0, 0], [0, 1.5]], [[0, 0.7], [0.3, 1], [0.6, 0.75], [0.6, 0]]], i: [[[0, 0], [0, 1]], [[0, 1.3], [0, 1.45]]], d: [[[0.6, 0], [0.6, 1.5]], [[0.6, 0.75], [0.3, 1], [0, 0.7], [0, 0.3], [0.3, 0], [0.6, 0.25]]], e: [[[0, 0.52], [0.6, 0.52], [0.55, 0.85], [0.3, 1], [0, 0.7], [0, 0.3], [0.3, 0], [0.58, 0.18]]], n: [[[0, 0], [0, 1]], [[0, 0.7], [0.3, 1], [0.6, 0.75], [0.6, 0]]], k: [[[0, 0], [0, 1.5]], [[0.55, 1], [0, 0.45]], [[0.2, 0.62], [0.6, 0]]], t: [[[0.15, 1.35], [0.15, 0.15], [0.42, 0]], [[0, 1], [0.42, 1]]], c: [[[0.58, 0.82], [0.3, 1], [0, 0.7], [0, 0.3], [0.3, 0], [0.58, 0.18]]] };
/** letters cut from sheet iron, a little way off the wall */
const kitchen: Draw = (p) => {
  const m = 'metal#2b2928', h = 0.36; let x = 8.75; for (const c of 'hiddenkitchen') { const w = c === 'i' ? 0 : c === 't' ? 0.42 : 0.6; for (const l of LET[c]) for (let i = 0; i + 1 < l.length; i++) p.limb(m, [x + l[i][0] * h * 0.72, 3.45 + l[i][1] * h, 0.06], [x + l[i + 1][0] * h * 0.72, 3.45 + l[i + 1][1] * h, 0.06], 0.034, 0.034, 6); x += (w + 0.42) * h * 0.92; }
  for (const [u, s] of [[8.25, -1], [13.95, 1]]) for (let k = 0; k < 6; k++) { const a = -0.8 + k * 0.27, b = a + 0.27; p.limb(m, [u + s * (Math.cos(a) - 0.8) * 0.4, 3.7 + Math.sin(a) * 0.42, 0.06], [u + s * (Math.cos(b) - 0.8) * 0.4, 3.7 + Math.sin(b) * 0.42, 0.06], 0.03, 0.03, 5); }
  // fork at the left, knife at the right
  p.box(m, 8.44, 8.5, 2.35, 3.5, 0.03, 0.07); p.box(m, 8.37, 8.57, 3.45, 3.62, 0.03, 0.07); for (const k of [-1, 0, 1]) p.box(m, 8.47 + k * 0.08 - 0.02, 8.47 + k * 0.08 + 0.02, 3.6, 3.95, 0.03, 0.07); p.prism(m, [[13.52, 2.9], [13.64, 2.9], [13.7, 3.3], [13.68, 4.1], [13.52, 4.25]], 0.03, 0.07); p.box(m, 13.54, 13.64, 2.2, 2.9, 0.03, 0.08);
};
pieces.faThree = all(ground(15.05, 4.05, [{ x: 0.95, w: 0.75, hi: 2.35, is: 'door', m: 'sash#b9b5aa', trim: 0.1, tm: '#c6c2b8', td: 0.03 }, { x: 2.75, w: 0.9, lo: 0.85, hi: 2.5, is: 'window', m: 'sash#4d4a45', sash: [2, 2], bars: 'mesh', trim: 0.13, tm: '#c6c2b8', td: 0.03 }, { x: 5.0, w: 1.25, hi: 2.85, rise: 0.35, is: 'door', m: 'sash#3b2f28', trim: 0.2, tm: '#c6c2b8', td: 0.05, deep: 0.5 }, { x: 7.35, w: 1.25, hi: 2.95, rise: 0.35, is: 'shop', kind: 'restaurant', enter: true, m: 'sash#cfcabd', trim: 0.2, tm: '#c6c2b8', td: 0.05, deep: 0.5 }, { x: 10.05, w: 1.1, lo: 0.75, hi: 2.75, is: 'shop', kind: 'restaurant', m: 'sash#3d3b38', trim: 0.2, tm: '#c6c2b8', td: 0.06 }, { x: 12.75, w: 1.45, lo: 0.75, hi: 2.75, is: 'shop', kind: 'restaurant', m: 'sash#3d3b38', trim: 0.2, tm: '#c6c2b8', td: 0.06 }], { wall: W3, foot: 0.5, footM: '#a5a198', footD: 0.04 }), kitchen, (p) => {
  p.box('sash#cfcabd', 6.1, 6.62, 0.2, 2.5, 0.04, 0.1); for (const [a, b] of [[0.35, 1.2], [1.35, 2.35]]) p.box('sash#bfbaad', 6.17, 6.55, a, b, 0.1, 0.115); p.box('metal#7b7770', 13.4, 13.75, 0.15, 0.55, 0.04, 0.07); p.box('sash#d9d6cd', 5.0 - 0.14, 5.14, 3.12, 3.36, 0, 0.03); p.text('sash#1d1d1f', '3', 5.0, 3.16, 0.16, 0.03, 0.003);
  // reveals painted blue grey, wider at the top and the left
  for (const x of A3.xs) for (const [lo, hi] of [[5.7, 7.95], [9.75, 11.7], [12.95, 14.75], [15.95, 17.45]]) { p.box(B3, x - 0.68, x - 0.52, lo, hi + 0.14, 0, 0.012); p.box(B3, x + 0.52, x + 0.62, lo, hi + 0.14, 0, 0.012); p.box(B3, x - 0.52, x + 0.52, hi, hi + 0.14, 0, 0.012); p.box('metal#8c9698', x - 0.62, x + 0.62, lo - 0.05, lo, 0, 0.12, true); }
  p.box('#8e8577', 0, 15.05, 8.75, 8.83, 0, 0.03, true); p.detail(0.2, () => { for (let k = 0; k < 26; k++) { const x = 0.7 + chance(k, 11) * 13.6, y = [4.9, 8.85, 9.3, 12.2, 12.4, 15.2][k % 6] + chance(k, 12) * 0.25, r = 0.18 + chance(k, 13) * 0.24; p.prism(k % 2 ? '#968c7e' : '#aba194', Array.from({ length: 9 }, (_, i): Pt2 => { const a = (i / 9) * Math.PI * 2, e = r * (0.8 + 0.3 * chance(k * 9 + i, 14)); return [x + Math.cos(a) * e * 1.5, y + Math.sin(a) * e * 0.7]; }), 0, 0.003); } });
});
const THREE: FrontPlan = {
  house: 'context-1706', photos: ['commons:Färbergasse 04.JPG'], shop: -1, open: true, bare: [9], top: 18.5, base: W3, wall: G3, trim: '#a59c8e', sashes: WHITE, lines: [{ edges: [9], at: A3.at }],
  rows: [NONE, ...([[4.05, 8.8, 5.7, 7.95, 3], [8.8, 12.4, 9.75, 11.7, 3], [12.4, 15.5, 12.95, 14.75, 2], [15.5, 18.5, 15.95, 17.45, 2]] as number[][]).map(([a, b, lo, hi, n]): FrontRow => ({ y: [a, b], w: 1.04, lo, hi, frame: 0, head: 'none', sill: false, sash: [2, n] }))],
  members: [A3.put('faThree'), { is: 'belt', y: [3.95, 4.3], d: 0.2 }, { is: 'cornice', y: [18.1, 18.5], d: 0.45, under: 'none', roof: CAP }],
};
// ---------------------------------------------------------------- 4: house of the nineties with a rounded corner that floats over the entrance; the record cuts the corner off along a straight line
const M4 = '#c4c0ba', SL4 = '#86847b', AN = 'metal#4e5154', U4 = place(0, 4.51, []), V4 = place(1, 10.04, []);
/** the outline of the rounded part, from the short side round into the Färbergasse, in metres of the short side */
const along4 = (s: number, o: number): Pt2 => [4.51 + 0.643 * s + 0.766 * o, -0.766 * s + 0.643 * o];
const ring4: Pt2[] = [[2.05, 0], [2.1, 0.62], [3.0, 1.12], [4.1, 1.2], along4(0.3, 1.05), along4(1.6, 1.0), along4(2.9, 0.88), along4(4.2, 0.72), along4(5.5, 0.52), along4(6.8, 0.28), along4(8.0, 0)];
const round4 = (p: Part, y0: number, y1: number, draw: (q: Part, long: number, k: number) => void, m: Mat = M4): void => { p.curve(() => { for (let k = 0; k + 1 < ring4.length; k++) p.on(ring4[k], ring4[k + 1], (q, long) => draw(q, long, k)); }); p.volume(ring4, y1 - 0.02, y1, m, m); p.volume(ring4, y0, y0 + 0.02, m, m); };
const rail4 = (p: Part, ks: number[], y: number): void => { for (const k of ks) p.on(ring4[k], ring4[k + 1], (q, long) => { for (let i = 0; i < 6; i++) q.limb(AN, [0, y + 0.12 + i * 0.16, 0.1], [long, y + 0.12 + i * 0.16, 0.1], i === 5 ? 0.024 : 0.013, i === 5 ? 0.024 : 0.013, 4); q.limb(AN, [0.02, y, 0.1], [0.02, y + 0.92, 0.1], 0.02, 0.02, 4); }); };
pieces.faFour = (p) => {
  // stone slabs up to the second floor, small square windows between them
  const w: Win[] = [{ x: 1.45, w: 0.95, lo: 1.9, hi: 2.95 }, { x: 1.45, w: 0.95, lo: 4.9, hi: 5.95 }]; p.wall(SL4, 0, 4.51, 0, 7.3, w, 0, 0.16); p.courses(SL4, 0, 4.51, 0.3, 7.3, 0, 0.012, 1.4, w, 1.6, 0.014); for (const v of w) p.pane(v, -0.12, AN, 1, 0);
  const u: Win[] = [{ x: 0.75, w: 0.75, lo: 8.7, hi: 10.3 }, { x: 1.55, w: 0.7, lo: 8.7, hi: 10.3 }, { x: 1.0, w: 0.72, lo: 11.9, hi: 13.3 }, { x: 1.0, w: 0.72, lo: 14.7, hi: 16.0 }]; p.wall(M4, 0, 4.51, 7.3, 17.6, u, 0, 0.2); for (const v of u) p.pane(v, -0.14, AN, 1, 0); p.box(AN, 0, 2.1, 17.45, 17.62, -0.3, 0.12, true); p.wall(M4, 0, 4.51, 17.6, 19.8, [{ x: 1.3, w: 0.7, lo: 17.95, hi: 19.2 }], -0.9, 0.2); p.pane({ x: 1.3, w: 0.7, lo: 17.95, hi: 19.2 }, -1.05, AN, 1, 0); p.box(AN, 0, 3.4, 19.75, 19.92, -1.6, -0.78, true); p.wall(M4, 0.4, 4.51, 19.8, 23.4, [], -1.7, 0.2);
  // three storeys of the rounded part: glass at the corner behind rails, a row of slim windows along the street
  const floors: Array<[number, number, number, number, number]> = [[7.3, 10.95, 8.6, 10.3, 1], [10.95, 14.1, 11.75, 13.4, 2], [14.1, 17.3, 14.75, 16.35, 3]];
  for (const [y0, y1, lo, hi, n] of floors) { round4(p, y0, y1, (q, long, k) => { const glass = k >= 1 && k <= n, v: Win[] = glass ? [{ x: long / 2, w: long - 0.06, lo: lo - 0.35, hi: hi + 0.05 }] : k >= 4 && k < 9 ? [0.26, 0.74].map((t) => ({ x: long * t, w: 0.42, lo, hi: hi - 0.1 })) : []; q.wall(M4, 0, long, y0, y1, v, 0, 0.18); for (const a of v) q.pane(a, -0.13, AN, glass ? 2 : 1, 0); if (glass) q.box(M4, 0, long, y1 - 0.35, y1 - 0.15, 0, 0.3, true); }); rail4(p, [1, 2, 3].slice(0, n), lo - 0.35); }
  // roof of glass on ribs over the third storey, terrace and the drum behind it
  for (let k = 1; k < 7; k++) p.on(ring4[k], ring4[k + 1], (q, long) => { q.quad('glass#b9cfca', [0, 16.95, 1.25 - k * 0.1], [long, 16.95, 1.15 - k * 0.1], [long, 17.75, 0], [0, 17.75, 0]); q.quad('glass#b9cfca', [long, 16.94, 1.15 - k * 0.1], [0, 16.94, 1.25 - k * 0.1], [0, 17.74, 0], [long, 17.74, 0]); q.limb(AN, [0.05, 16.9, 1.2 - k * 0.1], [0.05, 17.7, 0.02], 0.028, 0.028, 5); });
  rail4(p, [0, 1, 2, 3, 4, 5, 6], 17.3); const drum: Pt2[] = Array.from({ length: 13 }, (_, k): Pt2 => { const a = Math.PI * (1 - k / 12) - 0.35; return [4.6 + Math.cos(a) * 2.2, -1.5 + Math.sin(a) * 2.1]; });
  p.curve(() => { for (let k = 0; k < 12; k++) p.on(drum[k], drum[k + 1], (q, long) => { for (const [y0, y1] of [[17.3, 20.6], [20.6, 23.6]]) { const v: Win[] = k > 3 && k < 11 ? [{ x: long / 2, w: long - 0.08, lo: y0 + 0.5, hi: y1 - 0.45 }] : []; q.wall(M4, 0, long, y0, y1, v, 0, 0.12); for (const a of v) q.pane(a, -0.08, AN, 1, 0); q.box(AN, 0, long, y1 - 0.12, y1 + 0.04, 0, 0.16); } for (let i = 0; i < 4; i++) q.limb('metal#a9adac', [0, 23.75 + i * 0.22, 0.05], [long, 23.75 + i * 0.22, 0.05], 0.015, 0.015, 4); }); }); p.volume(drum, 23.6, 23.64, AN, AN);
};
pieces.faFourSide = (p) => {
  // glass front of the entrance that lies back under the rounded part, a slab of stone at its far end
  p.wall(SL4, 0, 10.04, 0, 7.3, [{ x: 3.6, w: 6.6, lo: 0.12, hi: 7.0 }], 0, 0.9); for (let k = 0; k < 6; k++) for (const [lo, hi] of [[0.14, 2.5], [2.5, 4.8], [4.8, 6.98]]) p.pane({ x: 0.85 + k * 1.1, w: 1.1, lo, hi }, -0.86, AN, 1, 0); p.box(AN, 0.3, 6.9, 0, 0.14, -0.9, -0.8); p.courses(SL4, 7.0, 10.04, 0.3, 7.3, 0, 0.012, 1.4, [], 1.6, 0.014);
  const v = [8.75, 9.5].flatMap((x): Win[] => [[8.6, 10.2], [11.75, 13.3], [14.75, 16.25], [17.9, 19.4], [20.9, 22.4]].map(([lo, hi]) => ({ x, w: 0.45, lo, hi }))), top = 27.1; p.wall(M4, 0, 10.04, 7.3, 20.3, v, 0, 0.2); p.wall(M4, 2.6, 10.04, 20.3, top, v, 0, 0.2); for (const a of v) p.pane(a, -0.14, AN, 1, 0);
  for (const y of [18.6, 21.6]) for (const x of [4.6, 5.9, 7.2]) { p.box(AN, x - 0.3, x + 0.3, y - 0.7, y + 0.8, 0, 0.03); p.box('#33424a', x - 0.25, x + 0.25, y - 0.65, y + 0.75, 0.03, 0.035); } p.box(AN, 2.6, 10.04, top - 0.12, top + 0.06, -0.3, 0.14, true); p.box(SL4, 10.0, 10.04, 0, 7.3, 0, 0.02);
};
const FOUR: FrontPlan = {
  house: 'context-1702', photos: ['commons:Färbergasse 05.JPG'], shop: -1, open: true, bare: [4, 0], top: 27.2, base: SL4, wall: M4, trim: M4, sashes: AN, clear: 1.4, lines: [{ edges: [4], at: [0.5] }, { edges: [0], at: [0.5] }], rows: [NONE], members: [U4.put('faFour'), V4.put('faFourSide')],
};
export const fronts: FrontPlan[] = [STIEFEL, STIEFEL2, EIGHT, THREE, FOUR];
