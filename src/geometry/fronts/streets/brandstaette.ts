import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { type Mat, Part } from '../../heroes/iconicKit';
import { festoon, leaf, palmette, rosette, scrollCapital, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { moved } from './amHofPieces';
import { all, curl, type Draw, ground, type Hole, type Pt } from './laneKit';
import { fronts as igel, pieces as piecesIgel } from './roterIgel';
import { fronts as south, pieces as piecesSouth } from './brandstaetteSouth';

/** Brandstätte 10, the Mattoni-Hof: its turret at the corner of Tuchlauben, figures in relief under the cornice. The Roter Igel beside it has a file of its own. */
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, W = '#c6beb1', T = '#cac3b7', LOW = '#bdb5a8', LEDGE = '#a9a296', CAP = 'metal#8b8f8b', WHITE = 'sash#dfddd6', BLACK = 'sash#1d1d1e', PAINT = '#cfccc4', BROWN = 'sash#4d2f22';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long); return { at, long, xs, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
const L = place(0, 26.0, [1.6, 4.8, 8.0, 11.2, 14.4, 17.6, 20.8, 24.0]), R = place(4, 24.22, [1.95, 5.0, 8.05, 11.1, 14.15, 17.2, 20.25, 22.95]), C = place(2, 2.76, [1.38]);
/** at the corner a window under a wide ledge between two pilasters, then one under a gable, and so on */
const wide = (s: typeof L, x: number): boolean => { const k = s.xs.indexOf(x); return (s === L ? s.xs.length - 1 - k : k) % 2 === 0; };
export const pieces: Pieces = { ...piecesIgel, ...piecesSouth };

/** a figure in thin cloth that leans to one side, one arm up, half out of the wall */
const dancer = (p: Part, m: Mat, x: number, y: number, h: number, s: number): void => stamp(p, `bs dancer ${h}${s}`, x, y, 0, (q) => q.curve(() => {
  const u = h / 1.5, at = (a: number, b: number, c = 0.08): [number, number, number] => [a * s * u, b * u, c];
  q.ball(m, at(0.06, 1.36, 0.1), [0.085 * u, 0.105 * u, 0.09], 7); q.limb(m, at(0.05, 1.28), at(0.02, 0.86), 0.115 * u, 0.1 * u, 7); q.limb(m, at(0.02, 0.88), at(-0.04, 0.45), 0.13 * u, 0.1 * u, 7); q.limb(m, at(-0.04, 0.47), at(-0.12, 0.02), 0.09 * u, 0.05 * u, 6); q.limb(m, at(0.05, 0.8), at(0.16, 0.42), 0.09 * u, 0.07 * u, 6); q.limb(m, at(0.16, 0.42), at(0.05, 0.05), 0.065 * u, 0.045 * u, 6);
  q.limb(m, at(0.14, 1.2), at(0.3, 1.36), 0.05 * u, 0.04 * u, 5); q.limb(m, at(0.3, 1.36), at(0.2, 1.52), 0.04 * u, 0.03 * u, 5); q.limb(m, at(-0.07, 1.2), at(-0.24, 0.98), 0.05 * u, 0.04 * u, 5); q.limb(m, at(-0.24, 0.98), at(-0.1, 0.84), 0.04 * u, 0.03 * u, 5);
  q.detail(0.05, () => { stroke(q, m, [[-0.24 * s * u, 1.0 * u], [-0.3 * s * u, 0.7 * u], [-0.2 * s * u, 0.4 * u], [-0.3 * s * u, 0.15 * u]], 0.09, 0.07, 3); });
}));
/** field in a pearl frame with a shell and tendrils */
const field = (p: Part, x: number, y: number, w: number, h: number): void => stamp(p, `bs field ${w}${h}`, x, y, 0, (q) => { const k = w / 2; q.box(T, -k, k, 0, h, 0, 0.05); for (const [a, b, c, d] of [[-k, k, 0, 0.07], [-k, k, h - 0.07, h], [-k, -k + 0.07, 0, h], [k - 0.07, k, 0, h]]) q.box(T, a, b, c, d, 0.05, 0.09); rosette(q, T, 0, h / 2, 0.05, Math.min(w, h) * 0.17); q.detail(0.05, () => { for (const s of [-1, 1]) { stroke(q, T, [[s * 0.12, h * 0.2], [s * k * 0.55, h * 0.3], [s * k * 0.62, h * 0.6], [s * k * 0.3, h * 0.78]], 0.05, 0.09, 3); leaf(q, T, [s * k * 0.55, h * 0.32], [s * k * 0.8, h * 0.18], 0.09, 0.05, 0.05); leaf(q, T, [s * k * 0.6, h * 0.62], [s * k * 0.82, h * 0.8], 0.09, 0.05, 0.05); } }); });
const upper = (s: typeof L): Draw => (p) => {
  const flip = (k: number): number => (k % 2 ? 1 : -1);
  s.xs.forEach((x, k) => {
    const big = wide(s, x);
    // first floor: wide ledge on two pilasters with hanging flowers, or a gable
    stamp(p, `bs first ${big}`, x, 0, 0, (q) => {
      const half = big ? 1.28 : 0.98, y = 14.55; q.box(T, -half + 0.12, half - 0.12, 14.05, y, 0, 0.12); q.detail(0.05, () => { for (let u = -half + 0.3; u < half - 0.25; u += 0.32) palmette(q, T, u + 0.05, 14.1, 0.12, 0.24, 0.32, 0.05, 3); });
      q.box(LEDGE, -half, half, y, y + 0.1, 0, 0.24, true); q.box(LEDGE, -half - 0.1, half + 0.1, y + 0.1, y + 0.24, 0, 0.42, true);
      if (big) q.box(CAP, -half - 0.1, half + 0.1, y + 0.24, y + 0.27, 0, 0.42, true); else { q.prism(T, [[-half - 0.05, y + 0.24], [half + 0.05, y + 0.24], [0, y + 0.72]], 0, 0.2); for (const e of [-1, 1]) q.prism(LEDGE, e > 0 ? [[0, y + 0.72], [half + 0.12, y + 0.24], [half + 0.12, y + 0.36], [0, y + 0.86]] : [[0, y + 0.72], [0, y + 0.86], [-half - 0.12, y + 0.36], [-half - 0.12, y + 0.24]], 0, 0.42); }
      if (big) for (const e of [-1, 1]) { const c = e * 1.0; q.box(T, c - 0.17, c + 0.17, 10.95, 14.05, 0, 0.12); q.box(T, c - 0.22, c + 0.22, 10.95, 11.4, 0, 0.17, true); q.box(T, c - 0.22, c + 0.22, 13.93, 14.05, 0, 0.2, true); q.detail(0.05, () => { for (const v of [13.5, 12.9, 12.3]) { leaf(q, T, [c, v + 0.3], [c, v - 0.05], 0.2, 0.12, 0.06); rosette(q, T, c, v - 0.14, 0.12, 0.07); } }); }
    });
    // second floor: ledge over a carved frieze; figures beside every other window
    stamp(p, 'bs second', x, 0, 0, (q) => { q.box(T, -0.72, 0.72, 18.35, 18.85, 0, 0.09); q.detail(0.05, () => { for (let u = -0.56; u < 0.6; u += 0.16) q.box(T, u - 0.05, u + 0.05, 18.5, 18.75, 0.09, 0.14); }); q.box(LEDGE, -0.86, 0.86, 18.85, 18.97, 0, 0.24, true); q.box(LEDGE, -0.98, 0.98, 18.97, 19.12, 0, 0.44, true); q.box(CAP, -0.98, 0.98, 19.12, 19.15, 0, 0.44, true); });
    if (big) for (const e of [-1, 1]) { dancer(p, T, x + e * 1.05, 15.95, 1.7, e); p.box(T, x + e * 1.05 - 0.24, x + e * 1.05 + 0.24, 15.82, 15.95, 0, 0.16, true); }
    // third floor: garland field over the window; between the windows a carved panel, a dancer above it
    stamp(p, 'bs third', x, 0, 0, (q) => { q.box(T, -0.76, 0.76, 22.55, 22.66, 0, 0.14, true); q.box(T, -0.6, 0.6, 22.72, 23.3, 0, 0.05); festoon(q, T, -0.46, 0.46, 23.18, 0.06, 0.24, 0.07); });
    if (k + 1 < s.xs.length) { const c = (x + s.xs[k + 1]) / 2; field(p, c, 20.62, 1.35, 1.2); p.box(T, c - 0.76, c + 0.76, 21.84, 21.96, 0, 0.15, true); dancer(p, T, c, 21.96, 1.45, flip(k)); }
  });
  for (const x of [0.4, s.long - 0.4]) { p.box(T, x - 0.3, x + 0.3, 20.62, 21.84, 0, 0.05); p.box(T, x - 0.34, x + 0.34, 21.84, 21.96, 0, 0.13, true); }
  p.detail(0.06, () => { for (let x = 0.2; x < s.long; x += 0.36) p.box(T, x - 0.1, x + 0.1, 19.62, 19.8, 0, 0.12); });
};
/** storey over the shops: rough courses, wide windows of three lights and narrow ones in turn, short pilasters between them under the great ledge */
const mezz = (s: typeof L, three: number[]): Draw => all(moved(0, ground(s.long, 4.35, s.xs.map((x, k): Hole => ({ x, w: three.includes(k) ? 1.75 : 1.0, lo: 0.5, hi: 2.95, is: 'window', m: WHITE, sash: three.includes(k) ? [3, 2] : [2, 2], trim: 0.1, tm: T, td: 0.05 })), { wall: LOW, h: 0.36, d: 0.05, gap: 0.045 }), 6.3), (p) => {
  s.xs.forEach((x, k) => { const w = three.includes(k) ? 1.16 : 0.78; for (const e of [-1, 1]) stamp(p, 'bs short', x + e * w, 6.6, 0, (q) => { q.box(T, -0.13, 0.13, 0, 2.95, 0, 0.13); q.box(T, -0.17, 0.17, 2.75, 2.95, 0, 0.19, true); q.detail(0.05, () => { curl(q, T, 0, 2.55, 0.1, 1, 0.1, 0.2); leaf(q, T, [0, 2.45], [0, 2.1], 0.16, 0.13, 0.05); }); }); });
  p.box(LOW, 0, s.long, 9.62, 9.74, 0, 0.12, true); p.detail(0.06, () => { for (let x = 0.3; x < s.long; x += 0.75) for (const u of [-0.08, 0, 0.08]) p.box(LOW, x + u - 0.025, x + u + 0.025, 9.8, 10.15, 0, 0.07); });
});
/** optician: white piers in courses, black boards over tall windows, small cases behind the glass */
const optician = (long: number, wins: Hole[], board: Pt): Draw => (p, at) => { ground(long, 6.3, wins, { wall: PAINT, h: 0.42, d: 0.05, gap: 0.045, foot: 0.75, footM: '#3b3532' })(p, at); p.box('#17181a', board[0], board[1], 4.75, 6.15, 0, 0.12); for (const y of [4.75, 6.1]) p.box('#2d2a24', board[0], board[1], y, y + 0.05, 0.12, 0.15, true); for (const h of wins) { p.box('#17181a', h.x - h.w / 2, h.x + h.w / 2, 2.65, 3.15, -0.2, -0.05); p.box('#17181a', h.x - h.w / 2, h.x + h.w / 2, 0.4, 0.9, -0.2, -0.05); } };
const glasses = (p: Part, x: number, y: number, r: number, z: number): void => { for (const s of [-1, 1]) p.arc('#8d7a45', x + s * r * 1.25, y, r * 0.86, r, z, z + 0.02, 0, Math.PI * 2, 14); p.arc('#8d7a45', x, y + r * 0.1, r * 0.2, r * 0.32, z, z + 0.02, 0, Math.PI, 6); };
const KLEEMANN = (p: Part, x: number): void => { p.text('#8d7a45', 'MELITTA KLEEMANN', x, 5.6, 0.24, 0.12, 0.015, 6.6, true); glasses(p, x, 5.12, 0.17, 0.12); };
/** left to right: white wall with an awning, the gate between two columns, the cleaner's brown boards, the optician at the corner */
pieces.bsFoot0 = (p, at) => {
  ground(19.6, 6.3, [{ x: 1.6, w: 2.2, lo: 0.5, hi: 3.6, is: 'shop', kind: 'cafe', m: BLACK }, { x: 4.4, w: 1.6, lo: 0.04, hi: 3.6, is: 'shop', kind: 'cafe', m: BLACK, enter: true }, { x: 7.4, w: 2.4, lo: 0.5, hi: 3.6, is: 'shop', kind: 'cafe', m: BLACK }, { x: 11.45, w: 1.9, hi: 3.9, is: 'gate', m: 'sash#3f2c22', leaves: 2, fan: 2.75, deep: 0.3 }, { x: 15.1, w: 1.8, lo: 0.04, hi: 3.0, is: 'shop', kind: 'generic', m: BROWN, enter: true }, { x: 17.8, w: 2.6, lo: 0.5, hi: 3.0, is: 'shop', kind: 'generic', m: BROWN }], { wall: PAINT, h: 0.42, d: 0.04, foot: 0.6, footM: '#6d6861' })(p, at);
  for (const x of [10.1, 12.8]) { p.box(PAINT, x - 0.42, x + 0.42, 0, 0.9, 0, 0.62, true); p.column(PAINT, x, 0.3, 0.9, 4.5, 0.25, 12); } p.box(PAINT, 9.6, 13.3, 4.5, 4.75, 0, 0.62, true); p.box(PAINT, 9.7, 13.2, 4.75, 5.25, 0, 0.5); p.box(T, 9.5, 13.4, 5.25, 5.45, 0, 0.72, true);
  p.box(BROWN, 13.6, 19.5, 3.05, 5.9, 0, 0.14); for (const x of [13.65, 16.3, 19.4]) p.box(BROWN, x - 0.12, x + 0.12, 0, 3.05, 0, 0.14); p.box('#d9d6cf', 14.0, 15.3, 3.4, 5.1, 0.14, 0.18); p.box('#8c2626', 14.3, 15.0, 3.75, 4.75, 0.18, 0.2); p.box('#2f2320', 15.9, 19.0, 3.4, 5.1, 0.14, 0.18); p.text('#cfc7ba', 'PUTZEREI', 17.45, 4.35, 0.34, 0.18, 0.02, 7.4); p.text('#cfc7ba', 'FÄRBEREI', 17.45, 3.75, 0.34, 0.18, 0.02, 7.4);
  const q = new Part(); optician(6.4, [{ x: 1.5, w: 1.4, lo: 0.35, hi: 4.6, is: 'shop', kind: 'optician', m: BLACK, deep: 0.2 }, { x: 4.45, w: 1.75, lo: 0.35, hi: 4.6, is: 'shop', kind: 'optician', m: BLACK, deep: 0.2 }], [0.15, 6.0])(q, at); KLEEMANN(q, 3.1); p.add(q, 19.6, 0, 0);
};
pieces.bsFoot4 = (p, at) => {
  optician(4.0, [{ x: 1.95, w: 1.75, lo: 0.35, hi: 4.6, is: 'shop', kind: 'optician', m: BLACK, deep: 0.2 }], [0.2, 3.7])(p, at); KLEEMANN(p, 1.95);
  const q = new Part(); ground(20.22, 6.3, [{ x: 2.9, w: 4.9, lo: 0.04, hi: 4.9, is: 'shop', kind: 'fashion', m: 'sash#8f8f8c', enter: true, deep: 0.3 }, { x: 11.6, w: 4.6, lo: 0.4, hi: 4.4, is: 'shop', kind: 'fashion', m: PAINT, deep: 0.25 }, { x: 17.2, w: 4.4, lo: 0.04, hi: 4.9, is: 'shop', kind: 'fashion2', m: 'sash#8f8f8c', enter: true, deep: 0.3 }], { wall: PAINT, foot: 0.3, footM: '#6d6861' })(q, at);
  q.courses(PAINT, 5.55, 6.35, 0.3, 6.2, 0, 0.05, 0.42, [], 0, 0.045); q.courses(PAINT, 19.5, 20.2, 0.3, 6.2, 0, 0.05, 0.42, [], 0, 0.045); q.detail(0.06, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 11; j++) { const x = 7.0 + i * 0.52 + (j % 2) * 0.26, y = 0.7 + j * 0.4; q.prism('#a5a39d', [[x - 0.14, y], [x, y - 0.17], [x + 0.14, y], [x, y + 0.17]], 0, 0.04); } }); p.add(q, 4.0, 0, 0);
};
/** the turret: door between two white pilasters, a window between scrolls taller than a man, the storeys above in rich frames, the cornice carried round */
pieces.bsTurret = (p, at) => {
  const x = 1.38, l = 2.76; ground(l, 6.3, [{ x, w: 1.35, lo: 0.04, hi: 4.65, is: 'shop', kind: 'optician', m: BLACK, enter: true, deep: 0.25 }], { wall: PAINT })(p, at); p.box('#17181a', 0.7, 2.06, 2.6, 3.1, -0.24, -0.06); p.box('#17181a', 0.66, 2.1, 4.75, 6.12, 0, 0.12); p.text('#8d7a45', 'MK & CO.', x, 5.65, 0.24, 0.12, 0.015, 6.4, true); glasses(p, x, 5.15, 0.18, 0.12);
  for (const s of [-1, 1]) { const c = x + s * 1.03; p.box(PAINT, c - 0.3, c + 0.3, 0.75, 5.1, 0, 0.13); p.box('#4d4038', c - 0.33, c + 0.33, 0, 0.75, 0, 0.17, true); p.box(PAINT, c - 0.2, c + 0.2, 1.2, 4.7, 0.13, 0.16); p.box(PAINT, c - 0.31, c + 0.31, 5.1, 5.2, 0, 0.18, true); scrollCapital(p, PAINT, c, 5.62, 0.15); p.box(PAINT, c - 0.33, c + 0.33, 6.0, 6.3, 0, 0.24, true); }
  const q = new Part(); ground(l, 4.4, [{ x, w: 1.2, lo: 0.4, hi: 3.2, is: 'window', m: 'sash#6b4a34', sash: [2, 2], deep: 0.3 }], { wall: '#8e877b' })(q, at); p.add(q, 0, 6.3, 0);
  for (const s of [-1, 1]) { const c = x + s * 1.02; p.box(LOW, c - 0.27, c + 0.27, 6.55, 6.75, 0, 0.5, true); p.curve(() => { for (const [y, r, z] of [[7.08, 0.32, 0.5], [9.25, 0.42, 0.72]]) { const w = new Part(); w.arc(LOW, 0, 0, 0, r, -0.24, 0.24, 0, Math.PI * 2, 14); w.arc(LOW, 0, 0, 0, r * 0.45, -0.29, 0.29, 0, Math.PI * 2, 10); p.add(w, c, y, z - r, Math.PI / 2); } }); p.prism(LOW, [[c - 0.2, 7.0], [c + 0.2, 7.0], [c + 0.2, 9.4], [c - 0.2, 9.4]], 0, 0.36); p.detail(0.05, () => { for (const u of [-0.12, 0, 0.12]) p.limb(LOW, [c + u, 7.2, 0.37], [c + u, 9.0, 0.4], 0.05, 0.05, 4); leaf(p, LOW, [c, 8.9], [c, 8.2], 0.4, 0.4, 0.08); }); }
  p.box(T, 0, l, 9.68, 9.8, 0, 0.74, true); p.box(T, 0.1, l - 0.1, 9.8, 10.35, 0, 0.6); p.box(T, x - 0.6, x + 0.6, 9.84, 10.3, 0.6, 0.66); p.text('#6f685c', 'MATTONI-HOF', x, 9.99, 0.16, 0.66, 0.015, 6.6, true); for (const s of [-1, 1]) curl(p, T, x + s * 0.82, 10.07, 0.17, s, 0.6, 0.7); p.box(T, -0.05, l + 0.05, 10.35, 10.5, 0, 0.78, true); p.box(LEDGE, -0.1, l + 0.1, 10.5, 10.72, 0, 0.92, true);
  // first floor
  for (const s of [-1, 1]) { const c = x + s * 1.1; p.box(T, c - 0.2, c + 0.2, 10.95, 14.1, 0, 0.13); p.box(T, c - 0.24, c + 0.24, 10.95, 11.35, 0, 0.18, true); p.prism(T, [[c - 0.1, 12.0], [c, 11.65], [c + 0.1, 12.0], [c, 12.35]], 0.13, 0.17); p.box(T, c - 0.24, c + 0.24, 14.35, 14.5, 0, 0.24, true); p.detail(0.05, () => { for (const u of [-0.1, 0, 0.1]) leaf(p, T, [c + u, 14.05], [c + u * 1.3, 14.35], 0.14, 0.13, 0.08, 0, true); }); }
  festoon(p, T, x - 0.85, x - 0.1, 14.25, 0.08, 0.28, 0.08); festoon(p, T, x + 0.1, x + 0.85, 14.25, 0.08, 0.28, 0.08); p.box(T, x - 0.12, x + 0.12, 13.85, 14.4, 0, 0.2); p.box(T, 0, l, 14.5, 14.98, 0, 0.12); p.detail(0.05, () => { palmette(p, T, x, 14.55, 0.12, 0.44, 0.36, 0.07, 7); for (const s of [-1, 1]) stroke(p, T, [[x + s * 0.3, 14.65], [x + s * 0.6, 14.8], [x + s * 0.95, 14.66]], 0.06, 0.12, 3); });
  // second floor: frame of pearls, ledge with teeth
  for (const s of [-1, 1]) p.detail(0.05, () => { for (let y = 15.95; y < 18.6; y += 0.14) p.box(T, x + s * 0.86 - 0.04, x + s * 0.86 + 0.04, y, y + 0.09, 0, 0.07); }); p.box(T, x - 0.95, x + 0.95, 18.62, 18.82, 0, 0.1); p.box(LEDGE, x - 1.12, x + 1.12, 18.82, 18.96, 0, 0.26, true); p.box(LEDGE, x - 1.2, x + 1.2, 18.96, 19.12, 0, 0.42, true);
  // third floor: strips with ornament, the gorge under the cornice full of tendrils
  for (const s of [-1, 1]) { const c = x + s * 1.02; field(p, c, 20.65, 0.52, 1.3); p.box(T, c - 0.32, c + 0.32, 22.0, 22.14, 0, 0.15, true); palmette(p, T, c, 22.35, 0.04, 0.4, 0.5, 0.08, 5); } p.box(T, x - 0.72, x + 0.72, 22.55, 22.68, 0, 0.16, true); festoon(p, T, x - 0.6, x + 0.6, 23.2, 0.06, 0.3, 0.09); rosette(p, T, x, 23.22, 0.08, 0.13);
  // posts with glass balls over it
  for (const s of [-1, 1]) { const c = x + s * 1.05; p.box(PAINT, c - 0.2, c + 0.2, 24.5, 25.05, -0.35, 0.05); p.box(PAINT, c - 0.25, c + 0.25, 25.05, 25.15, -0.4, 0.1, true); p.lathe('metal#4a4f50', [[0.05, 25.15], [0.04, 25.35], [0.12, 25.4]], c, -0.15, 8); p.curve(() => p.ball('lamp#e4e3dc', [c, 25.55, -0.15], 0.17, 10)); } p.box('metal#6f7674', x - 0.85, x + 0.85, 24.95, 25.0, -0.17, -0.12);
};
pieces.bsUp0 = upper(L); pieces.bsUp4 = upper(R); pieces.bsMezz0 = mezz(L, [1, 3, 5, 7]); pieces.bsMezz4 = mezz(R, [0, 2]);
for (const [name, long] of [['bsSide1', 1.51], ['bsSide3', 1.4]] as Array<[string, number]>) pieces[name] = all(ground(long, 6.3, [], { wall: PAINT, h: 0.42, d: 0.05, gap: 0.045, foot: 0.75, footM: '#3b3532' }), moved(0, ground(long, 4.35, [], { wall: LOW, h: 0.36, d: 0.05, gap: 0.045 }), 6.3));
/** green board of the optician across the street side, a pair of gilt glasses under it */
pieces.bsBoard = (p, { x0: x }) => { const q = new Part(); q.box('#2c3a2c', -0.05, 0.05, 6.75, 7.4, 0.35, 2.75); q.limb('metal#2a2c2f', [0, 7.45, 0], [0, 7.45, 2.6], 0.03, 0.03, 5); for (const s of [1, -1]) { const b = new Part(); b.text('#a8914a', 'MELITTA KLEEMANN', 0, 6.97, 0.2, 0.052, 0.012, 6.2, true); glasses(b, 0, 6.45, 0.22, -0.01); q.add(b, 0, 0, 1.55, (s * Math.PI) / 2); } p.add(q, x, 0, 0); };
const MATTONI: FrontPlan = {
  house: 'r1534075', photos: ['commons:Mattonihof-Tuchlauben.jpg'], shop: -1, open: true, bare: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], top: 24.4, wall: W, trim: T, sashes: WHITE, rough: W,
  lines: [{ edges: [8, 9, 10, 11, 12, 13, 14, 15], at: L.at }, { edges: [16], at: [] }, { edges: [17], at: C.at, rows: { 1: { w: 1.15, lo: 11.05, hi: 13.75, arch: true, frame: 0.16 }, 2: { w: 1.2, frame: 0.12 }, 3: { w: 1.15 } } }, { edges: [18], at: [] }, { edges: [19], at: R.at }],
  rows: [
    NONE,
    { y: [10.6, 15.35], w: 1.05, lo: 11.05, hi: 13.85, frame: 0.13, head: 'none', sash: [2, 2], face: 'joints', course: 0.5, len: 1.2, deep: 0.03 },
    { y: [15.35, 20.1], w: 1.05, lo: 15.85, hi: 18.2, frame: 0.12, sill: true, head: 'none', sash: [2, 2], face: 'joints', course: 0.5, len: 1.2, deep: 0.03 },
    { y: [20.1, 24.4], w: 1.0, lo: 20.6, hi: 22.45, frame: 0.1, head: 'none', sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [6.2, 6.55], d: 0.32, m: PAINT }, { is: 'belt', y: [10.35, 10.72], d: 0.5, m: LEDGE }, { is: 'belt', y: [15.3, 15.45], d: 0.16 }, { is: 'belt', y: [15.45, 15.62], d: 0.34, m: LEDGE }, { is: 'belt', y: [19.4, 19.55], d: 0.1 }, { is: 'belt', y: [19.8, 20.0], d: 0.2 }, { is: 'belt', y: [20.0, 20.22], d: 0.36, m: LEDGE }, { is: 'belt', y: [20.4, 20.52], d: 0.1 },
    { is: 'cornice', y: [23.4, 24.4], d: 0.85, under: 'teeth', step: 0.24, roof: CAP },
    L.put('bsFoot0'), L.put('bsMezz0'), L.put('bsUp0'), R.put('bsFoot4'), R.put('bsMezz4'), R.put('bsUp4'), C.put('bsTurret'), { is: 'piece', name: 'bsSide1', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'bsSide3', line: 3, at: -1, y: 0 },
    L.put('bsBoard', 19.75), R.put('bsBoard', 3.95), { is: 'awning', line: 0, at: [L.on(4.6)], w: 8.2, y: 4.3, awning: { m: '#d5d3cc', d: 1.5, drop: 0.6, valance: 0.2 } },
    { is: 'sign', line: 4, at: R.on(4.35), y: 3.6, sign: { w: 1.5, h: 0.5, s: ['MERCER LINE'], m: '#a02a2c', ink: '#efe9df' } },
  ] as FrontMember[],
};
export const fronts: FrontPlan[] = [MATTONI, ...igel, ...south];
