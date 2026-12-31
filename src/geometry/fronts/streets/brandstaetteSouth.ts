import interiors from '../../interiors.json';
import { type FrontMember, type FrontPlan, type FrontRow, type FrontWindow, type Pieces, spot } from '../plan';
import type { Mat, Part } from '../../heroes/iconicKit';
import { drawnFigure, type Paints, shape, stroke } from '../../heroes/ringOrnament';
import { moved } from './amHofPieces';
import { all, chance, type Draw, ground, grille, type Hole, IRON, type Pt } from './laneKit';

/** Brandstätte 3 with the picture wall of the great fire, no. 5 at the corner of Bauernmarkt, and Bauernmarkt 3 across the street with its thin upright strips. */
export const pieces: Pieces = {};
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, WHITE = 'sash#dcdad4', BLACK = 'sash#1d1e20';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long); return { at, long, xs, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
const from = (a: number, n: number, step: number): number[] => Array.from({ length: n }, (_, k) => a + k * step);

// ---------------------------------------------------------------- Brandstätte 3: five storeys over a brown foot, on the part that stands out four scenes in scratched plaster
const W3 = '#c4c0b8', GROUND3 = '#9d9a91', DARK3 = '#74726e', LIGHT3 = '#cbc8bf', FOOT3 = '#7a665a', CAP3 = 'metal#4c5456';
const S3 = place(0, 22.77, [2.75, 7.9, 11.4, 14.9, 20.05]), FROM3 = 5.55, TO3 = 17.25, OUT3 = 0.24, Z3 = OUT3 + 0.012;
const fill = (p: Part, m: Mat, x: number, y: number, k: number, s: number, pts: Pt[], z = Z3): void => shape(p, m, pts.map(([a, b]): Pt => [x + a * k * s, y + b * k]), z);
const flame = (p: Part, x: number, y: number, h: number, m: Mat): void => { fill(p, m, x, y, h / 1.25, x % 1 > 0.5 ? 1 : -1, [[0, 0], [-0.12, 0.3], [-0.02, 0.55], [-0.1, 0.85], [0.02, 1.25], [0.05, 0.9], [0.14, 0.65], [0.06, 0.42], [0.2, 0.2], [0.1, 0]], Z3 + 0.004); };
/** town house with a gable, a door and small windows, in one tone with the other in its openings */
const house = (p: Part, x: number, y: number, w: number, h: number, m: Mat, other: Mat): void => { fill(p, m, x, y, 1, 1, [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.68], [w * 0.16, h], [-w * 0.16, h], [-w / 2, h * 0.68]]); p.flat(other, x - 0.07, x + 0.07, y, y + h * 0.3, Z3 + 0.004); for (const u of [-0.28, 0.28]) for (const v of h > 0.8 ? [0.4, 0.62] : [0.45]) p.flat(other, x + u * w - 0.05, x + u * w + 0.05, y + v * h, y + v * h + 0.14, Z3 + 0.004); };
const horse = (p: Part, x: number, y: number, k: number, s: number, m: Mat, line: Mat): void => {
  for (const pts of [[[1.55, 0.6], [2.0, 0.5], [2.35, 0.22], [2.28, 0.15], [1.9, 0.35], [1.4, 0.5]], [[1.4, 0.55], [1.75, 0.28], [1.85, 0], [1.77, 0], [1.6, 0.25], [1.25, 0.5]], [[0.5, 0.6], [0.2, 0.3], [-0.2, 0.1], [-0.15, 0.02], [0.35, 0.2], [0.75, 0.5]], [[0.3, 0.65], [0, 0.4], [-0.35, 0.3], [-0.32, 0.22], [0.1, 0.28], [0.55, 0.5]], [[0.05, 0.85], [-0.3, 0.82], [-0.75, 0.55], [-0.68, 0.48], [-0.3, 0.64], [0.05, 0.66]], [[0, 0.72], [0.25, 0.95], [0.8, 0.92], [1.3, 0.95], [1.55, 1.15], [1.8, 1.35], [1.87, 1.44], [1.95, 1.33], [2.25, 1.12], [2.2, 1.02], [1.95, 1.07], [1.8, 0.9], [1.65, 0.62], [1.3, 0.5], [0.7, 0.5], [0.35, 0.45], [0.05, 0.55]]] as Pt[][]) fill(p, m, x, y, k, s, pts);
  const l = (pts: Pt[]): void => stroke(p, line, pts.map(([a, b]): Pt => [x + a * k * s, y + b * k]), 0.035, Z3 + 0.006, 3); l([[1.35, 0.92], [1.6, 0.98], [2.05, 1.18]]); l([[1.6, 1.12], [1.5, 0.9], [1.55, 0.66]]); l([[0.45, 0.92], [0.4, 0.7], [0.5, 0.52]]);
};
const rider = (p: Part, x: number, y: number, k: number, s: number, m: Mat, other: Mat): void => { horse(p, x, y, k, s, m, other); fill(p, other, x, y, k, s, [[0.75, 0.88], [0.7, 1.4], [0.82, 1.6], [1.05, 1.55], [1.12, 1.1], [1.28, 0.75], [1.16, 0.36], [0.98, 0.36], [1.0, 0.8]], Z3 + 0.008); fill(p, other, x, y, k, s, [[0.83, 1.6], [0.8, 1.8], [0.95, 1.92], [1.1, 1.78], [1.04, 1.6]], Z3 + 0.008); stroke(p, other, [[x + 0.2 * k * s, y + 1.05 * k], [x + 1.1 * k * s, y + 1.28 * k], [x + 2.4 * k * s, y + 1.62 * k]], 0.05, Z3 + 0.01, 2); fill(p, other, x, y, k, s, [[0.55, 0.96], [0.9, 0.98], [0.8, 0.45], [0.62, 0.4]], Z3 + 0.005); };
const ROBES: Paints[] = [{ robe: LIGHT3, cloak: DARK3, skin: LIGHT3, hair: DARK3, line: GROUND3 }, { robe: DARK3, cloak: LIGHT3, skin: LIGHT3, hair: DARK3, line: GROUND3 }];
const table = (p: Part, x: number, y: number, w: number): void => { p.flat(LIGHT3, x - w / 2, x + w / 2, y + 0.42, y + 0.5, Z3 + 0.01); const n = Math.round(w / 0.17); for (let i = 0; i < n; i++) { const a = x - w / 2 + (w * i) / n, b = a + w / n; fill(p, i % 2 ? DARK3 : LIGHT3, 0, 0, 1, 1, [[a, y + 0.42], [a + 0.02, y + 0.1 * chance(i, 5)], [b - 0.03, y + 0.12 * chance(i, 6)], [b, y + 0.42]], Z3 + 0.009); } for (let i = 0; i < 4; i++) p.flat(i % 2 ? LIGHT3 : DARK3, x - w * 0.35 + i * 0.24, x - w * 0.35 + i * 0.24 + 0.16, y + 0.5, y + 0.58 + 0.08 * chance(i, 9), Z3 + 0.01); };
pieces.brMural = (p) => {
  const LO = 7.05, FL = 3.32, words = (s: string, x: number, y: number, h: number): void => p.text(LIGHT3, s, x, y, h, Z3, 0.012, 6.4);
  // the ground, open at the windows
  for (let k = 0; k <= 5; k++) { const y0 = k ? LO + (k - 1) * FL + 1.83 : 6.86, y1 = k < 5 ? LO + k * FL + 0.05 : 23.28; p.flat(GROUND3, FROM3 + 0.02, TO3 - 0.02, y0, y1, OUT3 + 0.004); if (k < 5) { let x = FROM3 + 0.02; for (const c of [...S3.xs.slice(1, 4).map((v): Pt => [v - 0.86, v + 0.86]), [TO3 - 0.02, 0] as Pt]) { p.flat(GROUND3, x, c[0], y1, LO + k * FL + 1.83, OUT3 + 0.004); x = c[1]; } } }
  // short strokes all over the ground, light and dark
  p.detail(0.05, () => { let i = 0; for (let y = 7.05; y < 23.1; y += 0.3) for (let x = FROM3 + 0.25; x < TO3 - 0.4; x += 0.62) { i++; const u = x + chance(i, 1) * 0.35, v = y + chance(i, 2) * 0.2, k = Math.floor((v - LO) / FL), near = S3.xs.slice(1, 4).some((c) => u + 0.3 > c - 1.0 && u < c + 1.0) && v > LO + k * FL - 0.1 && v < LO + k * FL + 1.95; if (near || chance(i, 3) > 0.72) continue; const w = 0.18 + 0.2 * chance(i, 4); p.tri(chance(i, 5) > 0.5 ? DARK3 : LIGHT3, [u, v, Z3 - 0.004], [u + w, v, Z3 - 0.004], [u + w * chance(i, 6), v + 0.06, Z3 - 0.004]); } });
  // 1276: the town burns, a woman raises her arms
  drawnFigure(p, { ...ROBES[1], cloak: LIGHT3, robe: LIGHT3, line: DARK3 }, 9.65, 7.25, Z3 + 0.01, 2.55, 1, true); fill(p, DARK3, 9.65, 7.25, 2.55, -1, [[0.08, 0.8], [0.17, 0.79], [0.25, 0.9], [0.27, 0.98], [0.23, 0.98], [0.2, 0.9], [0.13, 0.74]], Z3 + 0.012);
  for (let x = FROM3 + 0.45, i = 0; x < TO3 - 0.3; x += 0.82, i++) { house(p, x, 9.32, 0.78, 0.72 + 0.3 * chance(i, 11), i % 2 ? DARK3 : LIGHT3, i % 2 ? LIGHT3 : DARK3); for (const u of [-0.2, 0.15]) flame(p, x + u, 9.95 + 0.1 * chance(i, 12), 0.45 + 0.2 * chance(i, 13), i % 2 ? LIGHT3 : DARK3); }
  for (const [x, h] of [[9.2, 1.2], [9.55, 1.6], [9.95, 1.3], [12.75, 1.35], [13.1, 1.75], [13.5, 1.3], [6.0, 1.2], [16.7, 1.1]]) { flame(p, x, 10.3, h, DARK3); flame(p, x + 0.14, 10.3, h * 0.7, LIGHT3); }
  words('1276', 13.15, 8.95, 0.17); words('ZERSTÖRUNG', 13.15, 8.7, 0.15); words('DER BRANDSTÄTTE', 13.15, 8.46, 0.13); words('DURCH FEUER', 13.15, 8.22, 0.15); for (const [a, b, c, d] of [[12.35, 7.35, 13.8, 7.95], [12.45, 7.95, 13.85, 7.3], [12.9, 7.25, 13.6, 8.05]]) p.limb(DARK3, [a, b, Z3], [c, d, Z3], 0.06, 0.05, 4);
  // 1420: two riders with lances
  rider(p, 8.55, 12.3, 1.12, 1, DARK3, LIGHT3); rider(p, 14.25, 12.3, 1.12, -1, LIGHT3, DARK3); words('1420', 9.75, 12.12, 0.15); words('BÜRGERSTECHEN', 9.75, 11.9, 0.13);
  for (const [x, m] of [[6.15, 0], [9.3, 1], [10.0, 0], [12.8, 0], [13.5, 1], [16.5, 1]]) house(p, x, 14.52, 0.6, 0.86, m ? LIGHT3 : DARK3, m ? DARK3 : LIGHT3);
  // 1600: bookseller and money changer at their tables
  for (const [x, k, s] of [[6.3, 0, 1], [9.7, 1, -1], [13.0, 0, 1], [16.4, 1, -1]]) drawnFigure(p, ROBES[k], x, 15.62, Z3 + 0.004, 1.5, s as 1 | -1, false); table(p, 7.6, 15.62, 2.3); table(p, 14.7, 15.62, 2.9); words('1600', 11.4, 16.42, 0.15); words('BUCHLADEN', 11.4, 16.2, 0.13); words('GELDWECHSLER', 11.4, 15.98, 0.13);
  for (const x of [6.2, 9.65, 13.15, 16.6]) for (let i = 0; i < 5; i++) p.limb(i % 2 ? LIGHT3 : DARK3, [x - 0.4 + i * 0.16, 17.55, Z3], [x - 0.2 + i * 0.16, 17.95, Z3], 0.03, 0.03, 4);
  // 1900: the cab
  horse(p, 8.3, 19.0, 1.05, 1, LIGHT3, DARK3); { const x = 13.6, y = 19.1; for (const [u, r] of [[-1.0, 0.34], [1.15, 0.42]]) { p.arc(LIGHT3, x + u, y + r, r * 0.84, r, Z3, Z3 + 0.012, 0, Math.PI * 2, 14); for (let a = 0; a < 6; a++) p.limb(LIGHT3, [x + u, y + r, Z3], [x + u + Math.cos(a * 1.047) * r * 0.86, y + r + Math.sin(a * 1.047) * r * 0.86, Z3], 0.015, 0.015, 4); } fill(p, DARK3, x, y, 1, 1, [[-0.9, 0.55], [1.2, 0.55], [1.35, 0.8], [1.3, 1.25], [0.2, 1.25], [0.1, 0.85], [-0.9, 0.8]], Z3 + 0.006); p.flat(LIGHT3, x + 0.35, x + 1.1, y + 0.82, y + 1.15, Z3 + 0.012); drawnFigure(p, ROBES[1], x - 0.55, y + 0.72, Z3 + 0.01, 1.15, -1, false); stroke(p, LIGHT3, [[x - 0.7, y + 1.3], [x - 1.8, y + 1.35], [x - 2.9, y + 1.25]], 0.04, Z3 + 0.01, 3); }
  words('1900', 11.4, 19.95, 0.14); for (const [x, m] of [[6.2, 1], [9.3, 0], [9.95, 1], [12.8, 1], [16.6, 1]]) house(p, x, 20.75, 0.62, 1.35, m ? LIGHT3 : DARK3, m ? DARK3 : LIGHT3);
};
const show = (x: number, w: number, kind: Hole['kind'], enter = false, o: Partial<Hole> = {}): Hole => ({ x, w, lo: enter ? 0.04 : 0.4, hi: 3.3, is: 'shop', kind, m: BLACK, enter, deep: 0.25, ...o });
pieces.brFoot3 = all(ground(22.77, 6.75, [show(2.6, 4.2, 'fashion'), show(7.2, 3.8, 'fashion', true), { x: 11.4, w: 2.4, hi: 3.3, is: 'gate', m: 'sash#3b322c', leaves: 2, fan: 2.7, deep: 0.3 }, show(15.6, 3.8, 'home', true), show(20.2, 4.2, 'home')], { wall: FOOT3, foot: 0.35, footM: '#4b423d' }), (p) => { p.box('#3a332f', 0.4, 9.2, 3.5, 4.2, 0, 0.12); p.box('#3a332f', 13.6, 22.4, 3.5, 4.2, 0, 0.12); });
const four: FrontWindow = { w: 2.5, sash: [4, 1] };
const N3: FrontPlan = {
  house: 'w93793267', photos: ['commons:Brandstätte 03.JPG', 'commons:Brandstätte 05.JPG'], shop: -1, open: true, bare: [8], top: 24.0, wall: W3, trim: W3, sashes: WHITE, rough: W3,
  lines: [{ edges: [8], at: S3.at, out: [[S3.on(FROM3), S3.on(TO3), OUT3]] }],
  rows: [NONE, ...from(0, 5, 3.32).map((v, k): FrontRow => ({ y: [k ? v + 6.75 : 6.75, k === 4 ? 24.0 : v + 10.07], w: 1.7, lo: v + 7.12, hi: v + 8.88, frame: 0, sill: true, head: 'none', sash: [2, 2], bays: { 0: four, 4: four } }))],
  members: [
    { is: 'belt', y: [6.55, 6.85], d: 0.36, m: '#6a5a50' }, { is: 'cornice', y: [23.3, 24.0], d: 1.15, under: 'none', roof: CAP3 },
    S3.put('brFoot3'), S3.put('brMural'),
  ],
};

// ---------------------------------------------------------------- Brandstätte 5: smooth house of the fifties, slabs of brown stone below, windows of three lights
const W5 = '#bcb7ad', STONE5 = '#918778', FRAME5 = '#cfcbc2', LEDGE5 = '#78716a', GLASSY = '#5d6b72';
const S5 = [place(0, 20.28, from(2.1, 5, 4.0)), place(1, 15.47, [1.95, 5.75, 9.6, 13.4])];
const vomFass = 1 + interiors.findIndex((r) => r.slug === 'vomfass');
const foot5 = (s: typeof S5[0], enter: number, kinds: Array<Hole['kind']>): Draw => all(ground(s.long, 5.3, s.xs.map((x, k) => show(x, 2.9, kinds[k % kinds.length], k === enter, { hi: 3.6, model: s === S5[0] && k === 1 ? vomFass : 0 })), { wall: STONE5, foot: 0.4, footM: '#5d564e' }), moved(0, ground(s.long, 3.5, s.xs.map((x): Hole => ({ x, w: 2.7, lo: 0.55, hi: 2.35, is: 'window', m: WHITE, sash: [4, 1], trim: 0.09, tm: FRAME5, td: 0.03 })), { wall: STONE5 }), 5.3), (p) => p.detail(0.03, () => { for (const y of [4.25, 5.3, 8.2]) p.flat('#6f665a', 0, s.long, y, y + 0.025, 0.006); s.xs.forEach((x, k) => { const m = (x + (s.xs[k + 1] ?? s.long + 1.5)) / 2; if (m < s.long) p.flat('#6f665a', m - 0.012, m + 0.012, 0.4, 8.8, 0.006); }); }));
pieces.brFoot50 = foot5(S5[0], 3, ['home', 'home', 'gift']); pieces.brFoot51 = foot5(S5[1], 1, ['home', 'home', 'sweets', 'gift']);
const roofRail = (long: number, a: number): Draw => (p) => { p.box(CAP3, a, long, 26.5, 26.56, -0.5, 0.12, true); p.detail(0.05, () => { for (const y of [27.0, 27.45]) p.limb('iron#4d6a5c', [a, y, 0], [long, y, 0], 0.02, 0.02, 4); for (let x = a; x <= long + 0.01; x += 0.17) p.limb('iron#4d6a5c', [x, 26.55, 0], [x, 27.45, 0], 0.009, 0.009, 4); }); };
pieces.brRail50 = roofRail(20.28, 9); pieces.brRail51 = roofRail(15.47, 0);
const glassHood = (m: string, o: object = {}) => ({ m, d: 1.15, drop: 1.0, valance: 0.14, cut: 'straight' as const, ...o });
const N5: FrontPlan = {
  house: 'w185832578', photos: ['commons:Brandstätte 05.JPG'], shop: -1, open: true, bare: [2, 1], top: 26.5, wall: W5, trim: FRAME5, sashes: WHITE, rough: W5,
  lines: [{ edges: [2], at: S5[0].at }, { edges: [1], at: S5[1].at }],
  rows: [NONE, ...from(0, 5, 3.42).map((v, k): FrontRow => ({ y: [8.8 + v, k === 4 ? 26.5 : 12.22 + v], w: 1.75, lo: 9.72 + v, hi: 11.4 + v, frame: 0.1, sill: true, head: 'none', sash: [3, 1] }))],
  members: [
    { is: 'belt', y: [8.65, 8.9], d: 0.22, m: LEDGE5 }, { is: 'belt', y: [26.2, 26.5], d: 0.16 }, S5[0].put('brFoot50'), S5[1].put('brFoot51'), S5[0].put('brRail50'), S5[1].put('brRail51'),
    { is: 'awning', line: 0, at: S5[0].at.map((_, k) => k), w: 3.1, y: 4.75, awning: glassHood(GLASSY) }, { is: 'awning', line: 1, at: [0, 2, 3], w: 3.1, y: 4.75, awning: glassHood(GLASSY) }, { is: 'awning', line: 1, at: [1], w: 3.3, y: 4.85, awning: glassHood('#2f4670', { d: 1.35, s: 'Villeroy & Boch', ink: '#d9dce2', on: 'slope', cheeks: true, valance: 0.24 }) },
  ] as FrontMember[],
};

// ---------------------------------------------------------------- Bauernmarkt 3: rough grey plaster between thin upright strips, slabs in broad courses below, a balcony on two struts at the corner
const W9 = '#a7a198', FIN = '#b8b4ac', STONE9 = '#a1988b', EAVE9 = '#8f8a82';
const S9 = [place(0, 23.81, [2.6, 5.7, 8.75, 11.85, 14.9, 18.0, 21.2]), place(1, 4.73, [2.36]), place(2, 37.8, from(1.7, 14, 2.64))];
const small = (k: number): boolean => k % 2 === 1;
const FINS: number[][] = [S9[0].xs.flatMap((x, k) => small(k) ? [x - 0.95, x + 0.95] : [x - 1.4, x + 1.4]), [0.95, 3.78], S9[2].xs.flatMap((x, k) => k ? [x - 1.32] : [x - 1.1])];
S9.forEach((s, i) => {
  pieces[`brStrips9${i}`] = (p) => {
    for (const x of FINS[i]) p.box(FIN, x - 0.13, x + 0.13, 7.95, 23.7, 0, 0.13);
    // band of short upright flutes over the ledge, ribs under the eaves
    p.box(STONE9, 0, s.long, 7.15, 7.25, 0, 0.16, true); p.detail(0.05, () => { for (let x = 0.06; x < s.long - 0.04; x += 0.13) p.box(STONE9, x, x + 0.075, 7.25, 7.85, 0, 0.1); for (let x = 0.1; x < s.long; x += 0.2) p.box(EAVE9, x, x + 0.09, 23.72, 23.82, 0, 0.72); }); p.box(STONE9, 0, s.long, 7.85, 7.95, 0, 0.13, true);
  };
});
const slab = (long: number, holes: Hole[], top: Hole[]): Draw => all(ground(long, 4.45, holes, { wall: STONE9, h: 0.5, d: 0.03, gap: 0.035, foot: 0.3, footM: '#6b655c' }), moved(0, ground(long, 2.6, top, { wall: STONE9, h: 0.5, d: 0.03, gap: 0.035 }), 4.45));
const pane9 = (x: number, w: number): Hole => ({ x, w, lo: 0.42, hi: 1.95, is: 'window', m: WHITE, sash: [w > 1.2 ? 2 : 1, 1], trim: 0.06, tm: '#8c847a', td: 0.05 });
pieces.brFoot90 = slab(23.81, [show(2.6, 3.4, 'fashion'), { x: 5.9, w: 1.5, hi: 2.9, is: 'door', m: 'sash#4a4541', leaves: 2 }, show(9.0, 3.4, 'food', true), show(13.4, 3.6, 'fashion2'), show(18.9, 4.6, 'fashion2')], S9[0].xs.map((x, k) => pane9(x, small(k) ? 0.95 : 1.9)));
pieces.brFoot91 = all(slab(4.73, [show(2.36, 2.3, 'fashion2', true, { hi: 3.25 })], [pane9(2.36, 1.05)]), (p) => { p.box('#a8a6a2', 1.05, 3.67, 3.25, 4.1, 0, 0.3); });
// the way through to the yard, a deep dark opening, lies seven metres from the corner
pieces.brFoot92 = slab(37.8, [show(1.75, 2.4, 'fashion2'), show(4.6, 2.4, 'fashion2'), { x: 8.3, w: 2.8, hi: 4.1, is: 'gate', m: 'sash#2c2a28', leaves: 2, fan: 2.9, deep: 0.3 }, show(12.2, 3.4, 'home', true), show(16.4, 3.6, 'home'), show(20.7, 3.4, 'jewelry', true), show(25.0, 3.6, 'fashion'), show(29.4, 3.4, 'fashion', true), show(33.9, 3.8, 'fashion')], S9[2].xs.map((x) => pane9(x, 0.95)));
pieces.brBalcony9 = (p, { x0: x }) => { p.box(STONE9, x - 1.35, x + 1.35, 7.1, 7.28, 0, 0.95, true); grille(p, x - 1.3, x + 1.3, 7.3, 8.25, 0.9); for (const s of [-1, 1]) { p.prism('#c4c0b8', [[x + s * 1.42 - 0.11, 7.1], [x + s * 1.42 + 0.11, 7.1], [x + s * 1.42 + 0.11, 8.4], [x + s * 1.42 - 0.11, 8.4]], 0, 1.05); for (let k = 0; k < 4; k++) p.box('#c4c0b8', x + s * 1.42 - 0.11, x + s * 1.42 + 0.11, 6.9 - k * 0.35, 7.12 - k * 0.35 + 0.15, 0, 0.8 - k * 0.2); p.limb(IRON, [x + s * 1.3, 7.3, 0], [x + s * 1.3, 8.25, 0.9], 0.02, 0.02, 4); } };
const N9: FrontPlan = {
  house: 'w93793268', photos: ['commons:Wien 01 Brandstätte b.jpg'], shop: -1, open: true, bare: [0, 1, 2], top: 24.4, wall: W9, trim: '#8c847a', sashes: WHITE, rough: W9,
  lines: S9.map((s, i) => ({ edges: [i], at: s.at, rows: i === 1 ? { 1: { lo: 7.4, hi: 9.85, w: 1.05 } } : undefined })) as FrontPlan['lines'],
  rows: [NONE, ...from(0, 5, 3.2).map((v, k): FrontRow => ({ y: [7.05 + v, k === 4 ? 24.4 : 10.25 + v], w: 1.0, lo: 8.1 + v, hi: 9.85 + v, frame: 0.05, sill: true, head: 'none', sash: [1, 1], bays: Object.fromEntries(S9[0].xs.map((_, j) => [j, {}])) }))],
  members: [{ is: 'cornice', y: [23.8, 24.4], d: 0.85, under: 'none', m: EAVE9, roof: CAP3 }, ...S9.flatMap((s, i) => [s.put(`brFoot9${i}`), s.put(`brStrips9${i}`)]), S9[1].put('brBalcony9', 2.36), { is: 'awning', line: 0, at: [S9[0].on(18.9)], w: 5.0, y: 4.35, awning: { m: '#d6d5d1', d: 1.0, drop: 0.55, valance: 0.4, cut: 'straight', cheeks: true } }, { is: 'awning', line: 2, at: [S9[2].on(3.2)], w: 5.4, y: 4.35, awning: { m: '#d6d5d1', d: 1.0, drop: 0.55, valance: 0.4, cut: 'straight', cheeks: true } }] as FrontMember[],
};
// every other window on Bauernmarkt is wide
N9.lines[0].rows = Object.fromEntries([1, 2, 3, 4, 5].map((k) => [k, { bays: Object.fromEntries(S9[0].xs.map((_, j) => [j, small(j) ? {} : { w: 1.9, sash: [2, 1] as [number, number] }])) }]));
for (const r of N9.rows) delete r.bays;
export const fronts: FrontPlan[] = [N3, N5, N9];
