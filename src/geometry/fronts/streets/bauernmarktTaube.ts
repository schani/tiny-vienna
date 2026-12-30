import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import type { Mat, Part } from '../../heroes/iconicKit';
import { leaf, palmette, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { rococoHoods } from './baeckerstrassePieces';
import { all, curl, type Draw, ground, type Hole, type Pt } from './laneKit';
import { coping } from './lugeckPieces';
import { plainDormers } from './tuchlaubenMiddle';

/** Bauernmarkt 1, "Zur Brieftaube": low baroque house that follows the bend of the street, shells under swung hoods, a dark band with the founders' names in gilt letters. */
export const pieces: Pieces = {};
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, W = '#aaa08e', T = '#8d8475', LOW = '#b9b6ad', LEDGE = '#7d776c', BAND = '#3b413f', GILT = 'metal#b5923f', BROWN = 'sash#5b3f35', BLACK = 'sash#1c1b1b', MOSS = 'metal#6d7452';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long); return { at, long, xs, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
const from = (a: number, n: number, step: number): number[] => Array.from({ length: n }, (_, k) => a + k * step);
// Freisingergasse, the blunt corner, then the three stretches on Bauernmarkt
const S = [place(0, 25.79, from(1.7, 8, 3.2)), place(1, 6.83, [1.9, 5.0]), place(2, 1.22, []), place(3, 2.59, []), place(4, 9.79, [1.75, 4.8, 8.0]), place(5, 12.0, [1.35, 4.4, 7.55, 10.65]), place(6, 10.19, [1.5, 4.05, 6.6, 9.0])];

/** hoods that rise to a point over a shell between two scrolls: [middle, foot, half width] */
const pointHoods = (list: Array<[number, number, number]>, m: Mat, wall: Mat): Draw => (p) => { for (const [x, y, half] of list) stamp(p, `bt point ${m}${half}`, x, y, 0, (q) => {
  const pts: Pt[] = [[-1, 0], [-0.72, 0.01], [-0.6, 0.12], [-0.4, 0.17], [-0.2, 0.26], [0, 0.44], [0.2, 0.26], [0.4, 0.17], [0.6, 0.12], [0.72, 0.01], [1, 0]].map(([u, v]): Pt => [u * half, v]);
  coping(q, m, pts, 0.08, 0, 0.2); coping(q, m, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.1, 0, 0.36, 0.07); coping(q, 'metal#6e6d67', pts.map(([u, v]): Pt => [u * 1.06, v]), 0.02, 0, 0.38, 0.17); q.box(wall, -half * 0.78, half * 0.78, -0.4, 0.05, 0, 0.03);
  q.curve(() => q.ball(m, [0, -0.12, 0.04], [0.3, 0.13, 0.09], 9)); palmette(q, m, 0, -0.06, 0.05, 0.42, 0.34, 0.1, 5);
  for (const s of [-1, 1]) { q.prism(m, s > 0 ? [[half * 0.76, -0.5], [half * 0.92, -0.42], [half * 0.96, 0], [half * 0.72, 0]] : [[-half * 0.92, -0.42], [-half * 0.76, -0.5], [-half * 0.72, 0], [-half * 0.96, 0]], 0, 0.17); q.detail(0.06, () => { curl(q, m, s * half * 0.55, -0.12, 0.11, -s, 0.02, 0.12); stroke(q, m, [[s * half * 0.12, -0.3], [s * half * 0.38, -0.34], [s * half * 0.62, -0.26]], 0.07, 0.06, 3); }); }
}); };
/** scrolls under the small windows of the top storey, ears with a curl at their upper corners: [middle, sill, head] */
const scrollFrames = (xs: number[], lo: number, hi: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `bt frame ${m}`, x, 0, 0, (q) => {
  for (const s of [-1, 1]) { q.box(m, s * 0.66 - 0.07, s * 0.66 + 0.07, lo - 0.1, hi + 0.16, 0, 0.05); q.detail(0.06, () => { curl(q, m, s * 0.78, hi + 0.2, 0.09, s, 0.01, 0.08); curl(q, m, s * 0.52, lo - 0.3, 0.1, -s, 0.01, 0.08); leaf(q, m, [s * 0.42, lo - 0.24], [s * 0.04, lo - 0.5], 0.14, 0.02, 0.06, 0.05 * s, true); stroke(q, m, [[s * 0.7, lo - 0.14], [s * 0.74, lo - 0.34], [s * 0.4, lo - 0.46], [s * 0.1, lo - 0.34]], 0.07, 0.04, 3); }); }
  coping(q, m, [[-0.82, hi + 0.12], [-0.4, hi + 0.14], [0, hi + 0.26], [0.4, hi + 0.14], [0.82, hi + 0.12]], 0.07, 0, 0.1); q.box(m, -0.78, 0.78, lo - 0.12, lo, 0, 0.12, true); palmette(q, m, 0, lo - 0.52, 0.02, 0.28, 0.26, 0.06, 3);
}); };

const arch = (x: number, w: number, hi: number, rise: number, kind: Hole['kind'], enter = true, o: Partial<Hole> = {}): Hole => ({ x, w, hi, rise, is: 'shop', kind, m: BLACK, enter, deep: 0.3, trim: 0.2, tm: '#c9c7c0', td: 0.05, ...o });
const LOWS: Hole[][] = [
  [arch(2.6, 2.4, 3.3, 0.4, 'gift'), arch(6.6, 2.4, 3.3, 0.4, 'gift', false, { lo: 0.6 }), { x: 10.9, w: 2.5, hi: 3.5, rise: 0.4, is: 'gate', m: 'sash#41332a', leaves: 2, fan: 2.6, trim: 0.24, td: 0.08, tm: '#a7a398' }, arch(15.0, 2.4, 3.3, 0.4, 'food'), arch(19.2, 2.4, 3.3, 0.4, 'food', false, { lo: 0.6 }), arch(23.2, 2.4, 3.3, 0.4, 'jewelry')],
  [arch(1.9, 1.9, 3.3, 0.4, 'jewelry', false, { lo: 0.6 }), arch(5.0, 1.9, 3.3, 0.4, 'jewelry')], [], [arch(1.3, 1.2, 3.3, 0.35, 'fashion2', false, { lo: 0.6 })],
  [1.75, 4.8, 8.0].map((x, k): Hole => ({ x, w: 1.75, hi: 3.45, arch: true, is: 'shop', kind: 'fashion2', m: BLACK, enter: k === 1, lo: k === 1 ? 0 : 0.5, deep: 0.3, trim: 0.14, tm: '#2b2a29', td: 0.05 })),
  [arch(1.9, 2.9, 3.4, 0.55, 'fashion', false, { lo: 0.12, tm: '#d6d5cf' }), { x: 5.05, w: 2.6, hi: 3.0, is: 'shop', kind: 'luxury', m: BLACK, enter: true, deep: 0.29 }, arch(8.45, 1.9, 3.35, 0.45, 'shoes', false, { lo: 0.35 }), ],
  [arch(1.35, 2.0, 3.35, 0.45, 'shoes'), arch(4.9, 2.0, 3.35, 0.45, 'shoes', false, { lo: 0.35 }), arch(8.35, 2.0, 3.35, 0.45, 'shoes', false, { lo: 0.35 })],
];
S.forEach((s, i) => {
  const dark = i === 4;
  pieces[`btLow${i}`] = ground(s.long, 5.2, LOWS[i], { wall: LOW, h: 0.62, d: 0.025, gap: 0.035, foot: 0.4, footM: '#97948b' });
  pieces[`btUp${i}`] = all((p: Part) => { p.box(BAND, 0, s.long, 9.8, 10.42, 0, 0.05); p.box(T, 0, s.long, 9.72, 9.8, 0, 0.1, true); }, pointHoods(s.xs.map((x) => [x, 8.93, 0.92]), T, W), rococoHoods(s.xs.map((x) => [x, 13.32, 0.88, false]), T, W), scrollFrames(s.xs, 14.85, 16.4, T));
  if (dark) pieces.btDark = (p) => { p.box('#2b2a29', 0.4, 9.4, 4.05, 4.75, 0, 0.12); p.box('#383634', 0.3, 9.5, 4.75, 4.85, 0, 0.2, true); };
});
const words = (s: string, m: Mat, x: number, y: number, h: number, z: number, d = 0.02, pitch = 6.4, serif = true): Draw => (p) => p.text(m, s, x, y, h, z, d, pitch, serif);
// "Riedl" on brown and "waldl" on white over the door, the letters of the shoe shops
pieces.btRest = all(words('BÜRGERSPITALFONDE VON EDUARD BÖHM GESTORBEN', GILT, 6.0, 9.97, 0.285, 0.05, 0.015), (p) => {
  p.box('#4a3329', 3.62, 5.02, 3.12, 5.1, 0, 0.32); p.box('#d2d1cb', 5.06, 6.4, 3.12, 5.1, 0, 0.32); p.box('#23211f', 3.56, 6.46, 5.1, 5.2, 0, 0.4, true);
  for (const [s, y, h] of [['Haute', 4.62, 0.15], ['Couture', 4.4, 0.15], ['Anni', 3.78, 0.14], ['Riedl', 3.4, 0.27]] as Array<[string, number, number]>) p.text('#dcd5c6', s, 4.32, y, h, 0.32, 0.008, 6.4); p.text('#1e1e1e', 'waldl', 5.73, 3.5, 0.32, 0.32, 0.008, 6.2);
  for (const x of [5.5, 5.73, 5.96]) for (let k = 0; k < 3; k++) p.prism('#a32a2c', [[x - 0.12, 4.2 + k * 0.13], [x + 0.12, 4.2 + k * 0.13], [x, 4.36 + k * 0.13]], 0.32, 0.33);
  p.text('#d9d7d0', 'MILA', 1.9, 2.92, 0.26, -0.18, 0.02, 6.4);
}, words('SALAMANDER', '#5a3a2f', 9.75, 4.42, 0.46, 0.03, 0.12, 6.4, false));
pieces.btEnd = all(words('AM 19. JULI 1870 UND MARIE BÖHM GESTORBEN', GILT, 5.0, 9.97, 0.265, 0.05, 0.015), (p) => { p.box('#8d8152', 0.42, 2.28, 2.62, 3.05, -0.2, -0.16); p.text('#e2d9b8', 'Think!', 1.35, 2.7, 0.28, -0.16, 0.01, 6.4, true); });
pieces.btDormers = all(plainDormers([3.3, 6.5, 9.4], 18.55, 0.75, W, T, BROWN, 'roof#5f5a55')); pieces.btDormersB = plainDormers([2.9, 6.0, 9.1], 18.55, 0.75, W, T, BROWN, 'roof#5f5a55'); pieces.btDormersC = plainDormers([2.8, 5.3, 7.8], 18.55, 0.75, W, T, BROWN, 'roof#5f5a55');

const TAUBE: FrontPlan = {
  house: 'r1362154', photos: ['commons:Bauernm 1.jpg'], shop: -1, open: true, bare: [7, 6, 5, 4, 3, 2, 1], top: 17.6, wall: W, trim: T, sashes: BROWN, rough: W,
  lines: S.map((s, i) => ({ edges: [7 - i], at: s.at })),
  rows: [
    NONE, { y: [5.2, 9.8], w: 1.22, lo: 5.98, hi: 8.35, frame: 0.18, head: 'none', sill: false, sash: [2, 2] }, { y: [9.8, 13.95], w: 1.18, lo: 10.62, hi: 12.8, frame: 0.17, head: 'none', sill: false, sash: [2, 2] }, { y: [13.95, 17.6], w: 1.12, lo: 14.85, hi: 16.4, frame: 0.1, head: 'none', sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [5.15, 5.3], d: 0.16, m: LOW }, { is: 'belt', y: [5.62, 5.9], d: 0.26, m: LEDGE }, { is: 'belt', y: [10.42, 10.56], d: 0.18, m: LEDGE }, { is: 'cornice', y: [16.95, 17.6], d: 0.6, under: 'none', roof: MOSS },
    ...S.flatMap((s, i) => [s.put(`btLow${i}`), s.put(`btUp${i}`)]), S[4].put('btDark'), S[5].put('btRest'), S[6].put('btEnd'), S[4].put('btDormers'), S[5].put('btDormersB'), S[6].put('btDormersC'),
  ],
};
export const fronts: FrontPlan[] = [TAUBE];
