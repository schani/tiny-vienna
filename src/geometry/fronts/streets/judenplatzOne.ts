import type { FrontPlan, FrontRow, Pieces } from '../plan';
import type { Part } from '../../heroes/iconicKit';
import { nameplate } from './nameplate';
import { swing, tag } from './hoodKit';
import { all, curl, type Draw, ground, type Hole, IRON, lantern, sprig } from './laneKit';
import { NONE, from, place } from './lineKit';

export const pieces: Pieces = {};
const CAP = 'metal#7f8484';

// ---------------------------------------------------------------- 1: Zur Flucht nach Ägypten, with the inn Bieradies
const W1 = '#d1cbba', T1 = '#cfcfc9', B1 = '#c9cbbf', OCHRE = '#aaa07f', S1 = 'sash#dcddda', BOARD = 'sash#1f3a2c', X = from(1.2, 11, 2.43), J = place(0, 26.68, X), F = place(1, 9.67, [2.6, 5.35, 8.05]);
/** frames and hoods of an axis over three storeys; `blind`: no windows in the frames */
const axis = (p: Part, x: number, blind: boolean): void => {
  swing(p, T1, CAP, x, 8.42, 1.78, 0, 0.32, 'flat', 0.22); swing(p, T1, CAP, x, 16.22, 1.72, 0, 0.3, 'flat', 0.2);
  // gable of the second floor on two small brackets
  p.box(T1, x - 0.72, x + 0.72, 12.1, 12.62, 0, 0.03); for (const s of [-1, 1]) tag(p, T1, x + s * 0.62, 12.64, 0.17, 0.5, 0.13);
  p.box(T1, x - 0.95, x + 0.95, 12.62, 12.78, 0, 0.3, true); p.prism(T1, [[x - 0.86, 12.78], [x + 0.86, 12.78], [x, 13.12]], 0, 0.1); for (const s of [-1, 1]) { const q = [[x + s * 0.98, 12.76], [x, 13.16], [x, 13.32], [x + s * 0.98, 12.92]] as Array<[number, number]>; p.prism(T1, s > 0 ? q : [...q].reverse(), 0, 0.32); }
  p.quad(CAP, [x - 1.0, 12.93, 0.33], [x, 13.34, 0.33], [x, 13.36, 0], [x - 1.0, 12.95, 0]); p.quad(CAP, [x, 13.34, 0.33], [x + 1.0, 12.93, 0.33], [x + 1.0, 12.95, 0], [x, 13.36, 0]);
  if (blind) for (const [a, b] of [[5.7, 7.8], [10.05, 11.85], [14.05, 15.7]]) { p.box(T1, x - 0.66, x + 0.66, a, b + 0.12, 0, 0.05); p.box(W1, x - 0.5, x + 0.5, a, b, 0.05, 0.055); p.box(T1, x - 0.84, x + 0.84, a - 0.14, a, 0, 0.16, true); }
};
/** oval board of the brewery on an arm with two scrolls, `out` from the wall */
const oval = (y: number, r: number, out: number): Draw => (p, { x0: x }) => {
  p.limb(IRON, [x, y + r * 1.2, 0], [x, y + r * 1.2, out + r], 0.022, 0.018, 5); p.box(IRON, x - 0.03, x + 0.03, y - 0.2, y + 0.75, 0, 0.05); p.detail(0.04, () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const t = (n: number): [number, number, number] => { const a = (n / 9) * 5.2; return [x, y + r * 0.72 + Math.sin(a) * 0.14 * (1 - n * 0.05), 0.22 + k * 0.34 + Math.cos(a) * 0.14 * (1 - n * 0.05)]; }; p.limb(IRON, t(i), t(i + 1), 0.012, 0.012, 4); } });
  p.add(((q) => { const e = (m: string, s: number, z: number): void => q.curve(() => { for (const f of [-1, 1]) for (let k = 0; k < 20; k++) { const [a, b] = [(k / 20) * Math.PI * 2, ((k + 1) / 20) * Math.PI * 2], P = (c: number): [number, number, number] => [Math.cos(c) * r * 0.76 * s, Math.sin(c) * r * s, z * f]; f > 0 ? q.tri(m, [0, 0, z], P(a), P(b)) : q.tri(m, [0, 0, -z], P(b), P(a)); } }); e('sash#d8d6cc', 1, 0.02); e('sash#3f6b4c', 0.93, 0.024); e('sash#c9b354', 0.66, 0.028);
    for (const f of [0, Math.PI]) q.add(((o) => { o.box('sash#b03a2c', -r * 0.42, r * 0.42, r * 0.5, r * 0.8, 0.028, 0.034); o.box('sash#e2ded0', -r * 0.16, r * 0.16, -r * 0.42, r * 0.36, 0.03, 0.036); o.box('sash#d49a33', -r * 0.13, r * 0.13, -r * 0.38, r * 0.2, 0.036, 0.04); o.text('sash#e2ded0', 'BIERADIES', 0, -r * 0.78, r * 0.17, 0.028, 0.004, 5.6); return o; })(new (p.constructor as new () => Part)()), 0, 0, 0, f);
    return q; })(new (p.constructor as new () => Part)()), x, y, out, Math.PI / 2);
};
/** band over the arches, green board with the name */
const band = (long: number, name: number): Draw => (p) => { p.box(B1, 0, long, 4.28, 5.3, 0, 0.05); p.box('#a39b6c', 0, long, 4.0, 4.16, 0, 0.1, true); p.box(CAP, 0, long, 4.16, 4.2, 0, 0.2); p.box(OCHRE, 0, long, 4.08, 4.16, 0, 0.18, true); p.box(BOARD, name - 1.95, name + 1.95, 4.45, 5.1, 0.05, 0.12); p.text('sash#d9dad4', 'BIERADIES', name, 4.55, 0.45, 0.12, 0.03, 6.6, true); };
const arch1 = (x: number, door: boolean, w = 1.25): Hole => ({ x, w, lo: door ? undefined : 0.8, hi: 3.35, arch: true, is: 'shop', kind: 'restaurant', enter: door, m: 'sash#24402f', trim: 0.17, tm: OCHRE, td: 0.03, deep: 0.38 });
const LOW1 = { wall: B1, foot: 0.6, footM: '#a59c86', footD: 0.03 };
pieces.joJordan = all(ground(26.68, 5.4, X.map((x, k) => arch1(x, [1, 6, 9].includes(k), 1.15)), { ...LOW1, wall: W1 }), band(26.68, 23.6), (p, at) => { X.forEach((x, k) => axis(p, x, k > 8)); lantern(3.75, 0.7, 0.7)(p, { ...at, x0: 21.4 }); oval(4.35, 0.55, 0.85)(p, { ...at, x0: 24.6 }); oval(4.3, 0.42, 0.8)(p, { ...at, x0: 19.4 }); nameplate('Jordangasse', 1.0, 4.6)(p, { ...at, x0: 26.05 }); });
/** green blackboard with the brewer's badge */
const menu = (x: number, w: number): Draw => (p) => { p.box(BOARD, x - w / 2, x + w / 2, 1.05, 2.45, 0, 0.05); p.box('sash#b03a2c', x - 0.13, x + 0.13, 2.22, 2.38, 0.05, 0.07); p.detail(0.02, () => { for (let k = 0; k < 11; k++) p.box('sash#a9b3a4', x - w * 0.4, x + w * (0.1 + 0.28 * ((k * 0.618) % 1)), 2.05 - k * 0.085, 2.075 - k * 0.085, 0.05, 0.052); }); p.limb(IRON, [x, 2.6, 0], [x, 2.6, 0.1], 0.03, 0.03, 5); };
pieces.joFront = all(ground(9.67, 5.4, F.xs.map((x, k) => arch1(x, k === 0)), LOW1), band(9.67, 6.85), menu(0.85, 1.15), menu(4.0, 0.85), menu(6.7, 0.7), menu(9.2, 0.75), (p, at) => {
  F.xs.forEach((x) => axis(p, x, false)); oval(4.35, 0.42, 0.55)(p, { ...at, x0: 4.7 }); oval(4.35, 0.42, 0.55)(p, { ...at, x0: 9.3 }); nameplate('Judenplatz', 1.0, 4.6)(p, { ...at, x0: 0.75 });
  // awning in green stripes over the three arches
  const n = 48, a = 1.3, b = 9.6, c = (b - a) / n; for (let k = 0; k < n; k++) { const m = k % 2 ? 'cloth#d9dcd4' : 'cloth#3f6250', u = a + k * c; p.quad(m, [u, 3.42, 1.35], [u + c, 3.42, 1.35], [u + c, 3.96, 0.08], [u, 3.96, 0.08]); p.quad(m, [u, 3.24, 1.36], [u + c, 3.24, 1.36], [u + c, 3.43, 1.36], [u, 3.43, 1.36]); } p.quad('cloth#8b978d', [a, 3.41, 1.34], [a, 3.95, 0.07], [b, 3.95, 0.07], [b, 3.41, 1.34], 0.7);
});
const ONE: FrontPlan = {
  house: 'context-1700', photos: ['commons:Haus-Judenplatz 1-01.jpg', 'commons:Wien-Innenstadt, Häuser Judenplatz 1 und 2.JPG', 'commons:Wien 01 Jordangasse a.jpg'], shop: -1, open: true, bare: [0, 7], top: 20.1, base: W1, wall: W1, trim: T1, sashes: S1,
  lines: [{ edges: [7], at: J.at, rows: Object.fromEntries([1, 2, 3].map((k) => [k, { bays: { 9: null, 10: null } }])) }, { edges: [0], at: F.at }],
  rows: [
    NONE, { y: [5.4, 8.9], w: 1.02, lo: 5.7, hi: 7.8, frame: 0.14, head: 'none', sill: false, sash: [2, 3] }, { y: [8.9, 13.4], w: 1.0, lo: 10.05, hi: 11.85, frame: 0.13, head: 'none', sill: true, sash: [2, 3] },
    { y: [13.4, 17.05], w: 1.0, lo: 14.05, hi: 15.7, frame: 0.13, head: 'none', sill: true, sash: [2, 3] }, { y: [17.05, 20.1], w: 1.0, lo: 17.55, hi: 18.95, frame: 0.12, head: 'none', sill: false, sash: [2, 3] },
  ],
  members: [J.put('joJordan'), F.put('joFront'), { is: 'belt', y: [5.3, 5.42], d: 0.09 }, { is: 'belt', y: [17.0, 17.14], d: 0.09 }, { is: 'cornice', y: [19.35, 20.1], d: 0.55, under: 'none', roof: CAP }],
};

// ---------------------------------------------------------------- 2: Zum großen Jordan
const W2 = '#d9d8d5', ST = '#a59a83', FR = '#b9ae96', DK = 'sash#26292b', G = place(0, 8.88, [2.75, 6.95]);
/** frame of sandstone round a pair of windows with a post between; `hood`: a frieze and a cornice on it */
const stone = (p: Part, x: number, lo: number, hi: number, top: number, hood: boolean): void => {
  const o = 1.42, i = 1.22; for (const s of [-1, 1]) p.box(FR, x + (s > 0 ? i : -o), x + (s > 0 ? o : -i), lo, hi + 0.18, 0, 0.09); p.box(FR, x - 0.16, x + 0.16, lo, hi, -0.2, 0.05); p.box(FR, x - i, x + i, hi, hi + 0.18, 0, 0.09);
  p.box(ST, x - o - 0.12, x + o + 0.12, lo - 0.13, lo, 0, 0.17, true); p.box(ST, x - o - 0.05, x + o + 0.05, lo - 0.2, lo - 0.13, 0, 0.1);
  if (hood) { p.box(ST, x - o, x + o, hi + 0.18, top - 0.2, 0, 0.07); p.box(FR, x - o, x + o, hi + 0.18, hi + 0.24, 0.07, 0.1); swing(p, ST, 'metal#47443f', x, top - 0.2, 2 * o + 0.36, 0, 0.3, 'flat', 0.2); }
};
pieces.joTwo = all(ground(8.88, 4.45, [
  { x: 2.75, w: 2.55, hi: 3.05, rise: 0.95, is: 'gate', m: 'sash#241d1b', fan: 2.05, leaves: 2, trim: 0.55, tm: '#c4c0b4', td: 0.09, deep: 0.42 },
  { x: 6.35, w: 1.06, hi: 2.75, is: 'shop', kind: 'art', m: DK, enter: true, unit: [5.8, 8.1], deep: 0.28 }, { x: 7.6, w: 1.06, hi: 2.75, is: 'shop', kind: 'art', m: DK, unit: [5.8, 8.1], deep: 0.28 },
], { wall: W2, foot: 0.35, footM: '#bdb8ab', footD: 0.05 }), (p) => {
  const x = 6.975; for (const u of [5.72, 8.23]) p.box(FR, u - 0.1, u + 0.1, 0, 2.75, 0, 0.08); p.box(FR, x - 0.095, x + 0.095, 0, 2.75, -0.2, 0.05); p.box(FR, 5.62, 8.33, 2.75, 2.95, 0, 0.09); p.box(ST, 5.62, 8.33, 3.32, 3.44, 0, 0.09, true); for (const u of [5.7, 8.25]) p.box(FR, u - 0.08, u + 0.08, 2.95, 3.32, 0, 0.06); swing(p, ST, 'metal#47443f', x, 3.44, 3.0, 0, 0.32, 'flat', 0.2);
  // pink mouldings of the old gate, brass plates at its foot
  p.detail(0.05, () => { for (const s of [-1, 1]) for (const c of [0.33, 0.95]) for (const [a, b] of [[0.42, 1.1], [1.22, 1.9]]) { const u = 2.75 + s * c, z = -0.36, m = 'sash#a5645a', w = 0.2; for (const e of [-1, 1]) { p.limb(m, [u + e * w, a + 0.1, z], [u + e * w, b - 0.1, z], 0.016, 0.016, 4); p.limb(m, [u + e * w, a + 0.1, z], [u + e * (w - 0.08), a, z], 0.016, 0.016, 4); p.limb(m, [u + e * w, b - 0.1, z], [u + e * (w - 0.08), b, z], 0.016, 0.016, 4); } for (const y of [a, b]) p.limb(m, [u - w + 0.08, y, z], [u + w - 0.08, y, z], 0.016, 0.016, 4); } }); p.box('metal#8a7443', 1.5, 4.0, 0.05, 0.28, -0.4, -0.35);
  for (const s of [-1, 1]) p.box('#c4c0b4', 2.75 + s * 1.55 - 0.32, 2.75 + s * 1.55 + 0.32, 2.02, 2.14, 0, 0.12, true); p.box('#c9c4b6', 4.95, 5.55, 1.35, 1.95, 0, 0.03); p.box('metal#9b9d9e', 4.42, 4.62, 1.35, 1.72, 0.0, 0.05); p.box('#2b2b2b', 2.56, 2.92, 4.02, 4.32, 0, 0.03); p.box('#e1ded3', 2.58, 2.9, 4.04, 4.3, 0.03, 0.035); p.text('sash#1d1d1f', '2', 2.74, 4.11, 0.17, 0.035, 0.004, 6, true);
  // blocks of sandstone at both ends, the downpipe of the neighbour
  for (let k = 0; k < 38; k++) for (const s of [0, 1]) { const w = k % 2 ? 0.32 : 0.5, a = 0.35 + k * 0.4, m = ['#a89d86', '#b0a48b', '#9f9480', '#aa9b85'][(k * 7 + s * 3) % 4]; if (a + 0.4 < 15.4) p.box(m, s ? 8.88 - w : 0, s ? 8.88 : w, a, a + 0.375, 0, 0.055); }
  p.limb('metal#3b3a38', [0.1, 4.9, 0.14], [0.1, 15.5, 0.14], 0.06, 0.06, 7);
  for (const u of G.xs) { stone(p, u, 4.72, 6.72, 7.5, true); stone(p, u, 8.9, 10.72, 11.5, true); stone(p, u, 13.22, 14.78, 0, false); }
}, (p) => {
  // the baptism in the Jordan in stone, Saint George in his niche above it, the tablet with the inscription below
  const x = 4.88, D = '#6e6a62', E = '#7d776c'; p.box('#8b7b66', x - 0.45, x + 0.45, 7.42, 8.0, 0, 0.05); p.detail(0.02, () => { for (let k = 0; k < 6; k++) p.box('#6a5c4c', x - 0.38, x + 0.38 - (k % 3) * 0.05, 7.88 - k * 0.078, 7.905 - k * 0.078, 0.05, 0.053); });
  p.box(D, x - 0.42, x + 0.42, 8.05, 8.13, 0, 0.26, true); p.box('#5b5750', x - 0.38, x + 0.38, 8.13, 9.3, 0, 0.06); for (const s of [-1, 1]) { p.box(D, x + s * 0.39 - 0.03, x + s * 0.39 + 0.03, 8.13, 9.3, 0, 0.14); p.figure(E, x + s * 0.46, 9.42, 0.1, 0.32); p.lathe(D, [[0.03, 9.28], [0.07, 9.36], [0.07, 9.42]], x + s * 0.46, 0.1, 7); }
  p.figure(E, x + 0.22, 8.4, 0.12, 0.82); p.figure(E, x - 0.2, 8.42, 0.12, 0.6, { seated: true }); p.figure(E, x, 8.24, 0.14, 0.62); p.curve(() => { for (const [a, b, r] of [[-0.28, 8.28, 0.1], [0.05, 8.2, 0.09], [0.26, 8.34, 0.11], [-0.1, 8.24, 0.08]]) p.ball(D, [x + a, b, 0.09], [r, r * 0.7, 0.08], 7); });
  p.detail(0.05, () => { for (const s of [-1, 1]) { curl(p, D, x + s * 0.14, 9.22, 0.12, s, 0.08, 0.17); curl(p, D, x + s * 0.32, 9.3, 0.1, -s, 0.08, 0.17); sprig(p, D, x + s * 0.18, 9.05, -Math.PI / 2 + s * 0.6, 0.24, 0.12, 0.08, 0.06); } });
  p.box('#b39a6c', x - 0.29, x + 0.29, 9.4, 9.98, 0, 0.035); p.arc('#b39a6c', x, 9.98, 0, 0.29, 0, 0.035, 0, Math.PI, 14); p.box('#8d7a58', x - 0.22, x + 0.22, 9.4, 9.98, 0.035, 0.04); p.arc('#8d7a58', x, 9.98, 0, 0.22, 0.035, 0.04, 0, Math.PI, 12); p.lathe(D, [[0.05, 9.28], [0.16, 9.36], [0.16, 9.44], [0.12, 9.46]], x, 0.12, 8); p.figure(E, x, 9.46, 0.12, 0.62);
});
const pairs: Partial<FrontRow> = { parts: 2, post: 0.32, w: 2.44, sash: [2, 2] };
const TWO: FrontPlan = {
  house: 'context-1677', photos: ['commons:Autriche Vienne Judenplatz - panoramio.jpg', 'commons:Wien-Innenstadt, Häuser Judenplatz 1 und 2.JPG'], shop: -1, open: true, bare: [0, 1, 2], top: 16.2, base: W2, wall: W2, trim: FR, sashes: DK,
  lines: [{ edges: [0, 1, 2], at: G.at }],
  rows: [NONE, { ...pairs, y: [4.45, 8.3], lo: 4.72, hi: 6.72, frame: 0, head: 'none', sill: false }, { ...pairs, y: [8.3, 12.6], lo: 8.9, hi: 10.72, frame: 0, head: 'none', sill: false }, { ...pairs, y: [12.6, 16.2], lo: 13.22, hi: 14.78, frame: 0, head: 'none', sill: false }],
  members: [G.put('joTwo'), { is: 'cornice', y: [15.3, 16.2], d: 0.62, under: 'none', roof: 'metal#47443f', m: '#a99d84' }],
};
export const fronts: FrontPlan[] = [ONE, TWO];
