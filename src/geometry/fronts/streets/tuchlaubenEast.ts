import { type FrontMember, type FrontPlan, type FrontRow, type FrontWindow, type Pieces, spot } from '../plan';
import { type Mat, Part } from '../../heroes/iconicKit';
import { leaf, mask, palmette, rosette, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { all, curl, type Draw, ground, type Hole, type Pt } from './laneKit';

/** Tuchlauben 11, 14, 16 and 17: the Kleeblatthaus with its bowed awnings, the Moser-Hof, the pink house beside it and the one with the orange corner. */
export const pieces: Pieces = {};
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, WHITE = 'sash#dcdcd8', BLACK = 'sash#1f2022';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long); return { at, long, xs, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
const from = (a: number, n: number, step: number): number[] => Array.from({ length: n }, (_, k) => a + k * step);

// ---------------------------------------------------------------- 11, the Kleeblatthaus: jointed grey-green foot, white storeys, a low gable over the five middle windows
const W11 = '#cfd0cc', T11 = '#d4d5d1', G11 = '#c0c3bd', LOW11 = '#a7aea1', LEDGE11 = '#565a5b', HOOD11 = '#343938', MID = 16.2;
// left to right: Steindlgasse, its corner, Kleeblattgasse, the four windows at the corner of Tuchlauben, the step, middle and right part
const S11 = [place(0, 27.58, from(1.75, 10, 2.68)), place(1, 1.91, []), place(2, 26.9, from(1.0, 9, 2.95)), place(3, 11.66, [1.8, 4.5, 7.25, 10.0]), place(4, 0.29, []), place(5, 28.9, [...from(1.9, 5, 3.1), ...from(17.95, 4, 2.95)])];
/** wedges cut into the courses over a window: thin dark lines that spread, the outer two bent: [middle, half width, head, how far they reach] */
const fan = (list: Array<[number, number, number, number]>, m: Mat): Draw => (p) => p.detail(0.03, () => { for (const [x, k, y, h] of list) { const l = (a: Pt, b: Pt): void => p.limb(m, [x + a[0], y + a[1], 0.028], [x + b[0], y + b[1], 0.028], 0.013, 0.013, 4); for (const s of [-1, 1]) { l([s * 0.13, 0], [s * 0.17, h]); l([s * k * 0.62, 0], [s * k * 0.8, h]); l([s * k, 0], [s * (k + 0.22), h * 0.62]); l([s * (k + 0.22), h * 0.62], [s * (k + 0.6), h * 0.62]); } } });
/** show case in a dark green frame on a pier: [middle, foot] */
const cases = (xs: number[], w: number): Draw => (p) => { for (const x of xs) { p.shop('home', x - w / 2 + 0.06, x + w / 2 - 0.06, 1.0, 2.35, 0.07, { frame: 'sash#1f352c' }); for (const s of [-1, 1]) p.box('sash#1f352c', x + s * (w / 2 - 0.03) - 0.045, x + s * (w / 2 - 0.03) + 0.045, 0.92, 2.43, 0, 0.15); for (const y of [0.92, 2.35]) p.box('sash#1f352c', x - w / 2, x + w / 2, y, y + 0.08, 0, 0.15, true); } };
const linen = (xs: number[]): Hole[] => xs.map((x, i) => ({ x, w: 1.5, lo: i % 2 ? 0.3 : 0.04, hi: 2.95, is: 'shop', kind: 'home', m: BLACK, deep: 0.28, enter: i % 2 === 0 }));
const foot11 = (long: number, holes: Hole[], fans: number[]): Draw => all(ground(long, 5.2, holes, { wall: LOW11, h: 0.5, len: 1.25, d: 0.03, foot: 0.7, footM: '#8c8a83' }), (p) => p.wall('#6d7369', 0, long, 0.7, 5.2, holes.map((k) => ({ x: k.x, w: k.w + 2 * (k.trim ?? 0), lo: k.lo ?? 0, hi: k.hi + (k.trim ?? 0), arch: k.arch })), 0.006, 0), fan(fans.map((x): [number, number, number, number] => [x, 0.8, 3.02, 1.05]), '#6d746a'));
const mid11 = (xs: number[]): Draw => fan(xs.map((x): [number, number, number, number] => [x, 0.72, 8.02, 0.62]), '#8f928c');
/** oval of black stone in a frame of scrolls, a child on each side */
pieces.teShield11 = (p, { x0: x, y }) => { const q = new Part(), m = '#c9c8c2'; q.curve(() => { q.ball(m, [0, 0, 0.05], [0.4, 0.5, 0.1], 12); q.ball('metal#1c1d20', [0, 0, 0.1], [0.27, 0.36, 0.1], 12); for (const s of [-1, 1]) { q.ball(m, [s * 0.5, 0.34, 0.12], [0.12, 0.2, 0.11], 7); q.ball(m, [s * 0.5, 0.62, 0.13], 0.1, 7); q.limb(m, [s * 0.5, 0.2, 0.13], [s * 0.62, -0.08, 0.16], 0.075, 0.05, 6); q.limb(m, [s * 0.46, 0.46, 0.16], [s * 0.22, 0.52, 0.16], 0.045, 0.035, 5); } }); for (const s of [-1, 1]) { curl(q, m, s * 0.34, 0.42, 0.13, s, 0, 0.16); curl(q, m, s * 0.24, -0.48, 0.13, -s, 0, 0.16); } palmette(q, m, 0, 0.48, 0.03, 0.4, 0.26, 0.1, 5); p.add(q, x, y, 0); };
const raised = (p: Part, s: string, x: number, h: number, y = 4.33): void => { p.text('#55504f', s, x, y, h, 0.05, 0.1, 6.6, true); p.text('#c9c6c1', s, x, y, h, 0.151, 0.012, 6.6, true); };
pieces.teFoot113 = all(foot11(11.66, linen(S11[3].xs), S11[3].xs), mid11(S11[3].xs), cases([3.15, 5.87, 8.62, 11.2], 0.72), (p) => raised(p, 'THEODOR GUNKEL', 6.9, 0.56));
/** hand of a sign writer: strokes in units of the height, as bold as `r` */
const hand = (p: Part, m: Mat, strokes: Pt[][], x: number, y: number, h: number, z: number, r: number): void => { for (const s of strokes) for (let i = 0; i + 1 < s.length; i++) p.limb(m, [x + s[i][0] * h, y + s[i][1] * h, z], [x + s[i + 1][0] * h, y + s[i + 1][1] * h, z], r, r, 5); };
const FELBER: Pt[][] = [[[0.62, 1.0], [0.3, 0.98], [0.2, 0.5], [0.08, -0.1]], [[0.1, 0.52], [0.5, 0.58]], [[0.42, 0.22], [0.66, 0.34], [0.62, 0.48], [0.5, 0.42], [0.48, 0.1], [0.62, 0.0], [0.78, 0.12]], [[0.78, 0.12], [1.0, 0.9], [0.9, 0.95], [0.84, 0.2], [0.94, 0.02], [1.08, 0.2]], [[1.08, 0.2], [1.32, 0.9], [1.22, 0.96], [1.14, 0.1], [1.26, 0.02], [1.4, 0.2], [1.3, 0.44], [1.18, 0.34]], [[1.5, 0.22], [1.72, 0.34], [1.68, 0.48], [1.57, 0.42], [1.54, 0.1], [1.68, 0.0], [1.84, 0.14]], [[1.84, 0.0], [1.96, 0.46], [2.0, 0.36], [2.18, 0.46]], [[0.3, -0.22], [1.95, -0.06]]];
/** the baker's front in reddish wood: a gilt board with its name, white fields with the round sign of the house of Felber, a canopy of sheet metal, a second gilt board over the window */
const baker = (p: Part, a: number, b: number): void => {
  const wood = '#89603a', dark = '#73502f', gilt = '#b8944e', mid = (a + b) / 2, post = 0.42;
  p.box(wood, a, b, 3.42, 5.1, 0, 0.12); p.box(wood, a, a + post, 0, 3.42, 0, 0.12); p.box(wood, b - post, b, 0, 3.42, 0, 0.12); p.box(wood, a + post, b - post, 2.72, 3.42, 0, 0.12); p.box(dark, a - 0.03, b + 0.03, 5.02, 5.12, 0, 0.2, true); p.box('#8a857b', a, b, 0, 0.42, 0.12, 0.14);
  const frame = (x0: number, x1: number, y0: number, y1: number, m: Mat): void => { p.box(m, x0, x1, y0, y1, 0.12, 0.128); p.detail(0.03, () => { for (const [u, v, e, g] of [[x0 - 0.05, x1 + 0.05, y0 - 0.05, y0], [x0 - 0.05, x1 + 0.05, y1, y1 + 0.05], [x0 - 0.05, x0, y0, y1], [x1, x1 + 0.05, y0, y1]]) p.box(dark, u, v, e, g, 0.12, 0.155, true); }); };
  frame(a + 0.12, b - 0.12, 4.46, 4.94, gilt); p.text('#3b2a1c', 'Der Bäcker', mid, 4.56, 0.34, 0.13, 0.02, 6.2, true);
  frame(a + 0.12, a + post, 3.62, 4.26, '#d3d0c6'); frame(b - post, b - 0.12, 3.62, 4.26, '#d3d0c6'); frame(a + post + 0.18, b - post - 0.18, 3.62, 4.26, '#d3d0c6');
  p.curve(() => { p.arc(wood, mid, 3.94, 0, 0.5, 0.128, 0.17, 0, Math.PI * 2, 22); p.arc('#1d1c1a', mid, 3.94, 0, 0.41, 0.17, 0.18, 0, Math.PI * 2, 22); }); hand(p, '#d8c93e', FELBER, mid - 0.31, 3.84, 0.29, 0.185, 0.013);
  p.box('metal#8d9294', a - 0.05, b + 0.05, 3.4, 3.45, 0.1, 0.95, true); p.detail(0.04, () => { for (const x of [a + 0.2, mid, b - 0.2]) p.limb('metal#6d7274', [x, 3.95, 0.13], [x, 3.45, 0.85], 0.012, 0.012, 4); });
  frame(a + post + 0.1, b - post - 0.1, 2.86, 3.24, gilt); p.text('#5a4326', 'Unser Brot. Tradition', mid, 2.96, 0.2, 0.13, 0.01, 6.0, true);
  for (const x of [a + post / 2, b - post / 2]) for (const [y0, y1] of [[0.55, 1.5], [1.65, 2.6], [2.86, 3.24]]) frame(x - 0.11, x + 0.11, y0, y1, wood);
};
pieces.teFoot115 = all(foot11(28.9, [...linen([1.9, 5.0]), { x: 8.3, w: 3.4, lo: 0.3, hi: 3.25, is: 'shop', kind: 'beauty', m: BLACK, deep: 0.3 }, { x: 11.0, w: 1.6, hi: 3.25, is: 'shop', kind: 'beauty', m: BLACK, enter: true, deep: 0.3 }, { x: 14.4, w: 4.2, lo: 0.3, hi: 3.25, is: 'shop', kind: 'beauty', m: BLACK, deep: 0.3 }, ...linen([18.9]), { x: 23.4, w: 3.0, lo: 0.42, hi: 2.72, is: 'shop', kind: 'sweets', m: 'sash#7c4e27' }, { x: 26.6, w: 2.6, lo: 0.05, hi: 2.72, is: 'shop', kind: 'sweets', m: 'sash#7c4e27', enter: true }], [1.9, 5.0, 18.9]), mid11(S11[5].xs), cases([3.45], 0.72), (p) => {
  raised(p, '& COMP.', 2.1, 0.5); raised(p, 'GUNKEL', 18.95, 0.5); p.box('#2b2c2e', 6.3, 16.75, 3.32, 4.75, 0, 0.16, true); p.box('#dddcd8', 6.45, 16.6, 3.46, 4.62, 0.16, 0.2); p.text('#8b8d8f', 'puredayspa', 13.4, 3.9, 0.34, 0.2, 0.006, 6.6); for (const x of [6.38, 16.67]) p.box('#2b2c2e', x - 0.1, x + 0.1, 0, 3.4, 0, 0.16);
  baker(p, 21.45, 28.45);
});
pieces.teFoot112 = all(foot11(26.9, [...from(1.0, 5, 2.95).map((x, i): Hole => i === 2 ? { x, w: 1.9, hi: 3.3, arch: true, is: 'gate', m: 'sash#4a382c' } : { x, w: 1.5, lo: 0.9, hi: 2.95, is: 'window', m: WHITE, sash: [2, 2] }), ...linen(from(15.75, 4, 2.95))], from(1.0, 9, 2.95)), mid11(S11[2].xs), cases([17.22, 20.17, 23.12], 0.72), (p) => raised(p, 'THEODOR GUNKEL', 21.6, 0.56));
pieces.teFoot110 = all(foot11(27.58, S11[0].xs.map((x, i): Hole => i === 5 ? { x, w: 1.9, hi: 3.3, arch: true, is: 'gate', m: 'sash#4a382c' } : { x, w: 1.5, lo: 0.9, hi: 2.95, is: 'window', m: WHITE, sash: [2, 2] }), S11[0].xs), mid11(S11[0].xs));
pieces.teFoot111 = foot11(1.91, [], []); pieces.teFoot114 = foot11(0.29, [], []);
/** strip with a small leafy capital between two windows of the middle part, a foot block under it: [middle], heights */
const strips = (xs: number[], y0: number, y1: number, m: Mat, foot = 0.5): Draw => (p) => { for (const x of xs) stamp(p, `te strip ${m}${(y1 - y0).toFixed(2)}${foot}`, x, y0, 0, (q) => { const h = y1 - y0; q.box(m, -0.36, 0.36, 0, foot, 0, 0.14); q.box(m, -0.4, 0.4, foot, foot + 0.09, 0, 0.18, true); q.box(m, -0.28, 0.28, foot + 0.09, h - 0.42, 0, 0.1); q.box(m, -0.31, 0.31, h - 0.46, h - 0.41, 0, 0.13, true); q.box(m, -0.3, 0.3, h - 0.38, h - 0.1, 0, 0.13); q.detail(0.05, () => { for (const u of [-0.2, -0.07, 0.07, 0.2]) leaf(q, m, [u, h - 0.38], [u * 1.15, h - 0.12], 0.12, 0.12, 0.06, 0, true); }); q.box(m, -0.38, 0.38, h - 0.1, h, 0, 0.22, true); }); };
const POSTS11 = [0.4, ...from(3.45, 4, 3.1), 15.85];
pieces.teStrips11 = all(strips(POSTS11, 9.3, 16.75, T11), strips(POSTS11, 17.45, 21.05, T11, 0.12));
const straight: FrontWindow = { head: 'slab', frieze: 0.28, out: 0.3 }, gable: FrontWindow = { head: 'gable', frieze: 0.28, rise: 0.4, out: 0.3 }, five = (o: FrontWindow): Record<number, FrontWindow> => ({ 0: o, 1: o, 2: o, 3: o, 4: o });
const N11: FrontPlan = {
  house: 'context-633', photos: ['commons:Haus-Tuchlauben 11-01.jpg', 'commons:Wien 01 Tuchlauben a.jpg'], shop: -1, open: true, bare: [0, 1, 2, 3, 4, 5], top: 21.95, wall: W11, trim: T11, sashes: WHITE, rough: G11,
  lines: S11.map((s, i) => ({ edges: [i], at: s.at, rows: i === 5 ? { 2: { bays: five(gable) } } : undefined })) as FrontPlan['lines'],
  rows: [
    NONE,
    { y: [5.2, 8.7], w: 1.2, lo: 5.55, hi: 7.85, frame: 0.15, head: 'none', sash: [2, 2], face: 'joints', course: 0.5, len: 1.25, deep: 0.03, wall: G11, rough: G11 },
    { y: [8.7, 13.5], w: 1.2, lo: 9.55, hi: 12.1, frame: 0.16, ...straight, sash: [2, 2] },
    { y: [13.5, 17.1], w: 1.15, lo: 14.15, hi: 16.25, frame: 0.14, sill: true, head: 'none', sash: [2, 2], rail: true },
    { y: [17.1, 21.95], w: 1.1, lo: 18.1, hi: 19.95, frame: 0.13, sill: true, head: 'none', sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [5.12, 5.42], d: 0.24, m: LEDGE11 }, { is: 'belt', y: [8.6, 9.0], d: 0.34 }, { is: 'belt', y: [9.0, 9.3], d: 0.12 }, { is: 'cornice', y: [16.75, 17.35], d: 0.42, under: 'teeth', step: 0.2 }, { is: 'cornice', y: [21.1, 21.95], d: 0.55, under: 'none', roof: 'metal#5c6163' },
    { is: 'pediment', line: 5, over: [S11[5].on(0.02), S11[5].on(MID)], y: 21.95, h: 1.75, d: 0.5 },
    ...S11.map((s, i) => s.put(`teFoot11${i}`)), S11[5].put('teStrips11'), S11[2].put('teShield11', 26.2, 3.0),
    ...([[3, S11[3].xs], [5, [1.9, 5.0, 18.9]], [2, from(15.75, 4, 2.95)]] as Array<[number, number[]]>).map(([line, xs]): FrontMember => ({ is: 'awning', line, at: xs.map((x) => S11[line].on(x)), w: 2.0, y: 4.2, awning: { m: HOOD11, d: 0.95, drop: 1.25, valance: 0.18, cut: 'scallops', shape: 'basket' } } as FrontMember)),
    { is: 'awning', line: 5, at: [S11[5].on(14.2)], w: 4.4, y: 3.4, awning: { m: '#aba49c', d: 1.7, drop: 0.95, valance: 0.04, cut: 'straight' } },
  ] as FrontMember[],
};

// ---------------------------------------------------------------- 14, the Moser-Hof: eleven windows wide in dull yellow, carved panels and gables that change from window to window
const W14 = '#cec6af', T14 = '#d0c8b2', S14 = place(0, 29.23, [1.5, 4.05, 6.6, ...from(9.3, 5, 2.655), 22.6, 25.15, 27.75]), BROWN = 'sash#4a3630', CAP14 = 'metal#7c7f7b';
const at14 = (k: number): number => S14.xs[k];
/** carved field over a window without a hood: a head, scrolls and fruit that narrow downwards */
const carved = (p: Part, x: number, y: number): void => stamp(p, 'te carved', x, y, 0, (q) => { q.box(T14, -0.6, 0.6, 1.12, 1.24, 0, 0.24, true); q.prism(T14, [[-0.34, 0.1], [0.34, 0.1], [0.56, 1.12], [-0.56, 1.12]], 0, 0.06); mask(q, T14, 0, 0.72, 0.08, 0.42); for (const s of [-1, 1]) { curl(q, T14, s * 0.42, 0.94, 0.14, s, 0.04, 0.2); curl(q, T14, s * 0.27, 0.28, 0.11, -s, 0.04, 0.17); q.detail(0.06, () => { stroke(q, T14, [[s * 0.46, 0.82], [s * 0.36, 0.56], [s * 0.42, 0.36]], 0.08, 0.1, 3); leaf(q, T14, [s * 0.2, 0.92], [s * 0.36, 1.1], 0.14, 0.06, 0.06); }); } q.detail(0.06, () => { leaf(q, T14, [0, 0.42], [0, 0.0], 0.24, 0.08, 0.08); for (const u of [-0.12, 0, 0.12]) q.ball(T14, [u, 0.4 - Math.abs(u), 0.12], 0.07, 5); }); });
/** bracket with a carved drop, a ledge or an urn over it */
const dropBracket = (p: Part, x: number, y: number, long: number): void => stamp(p, `te drop ${long}`, x, y, 0, (q) => { q.box(T14, -0.21, 0.21, -0.34, 0, 0, 0.26, true); q.detail(0.05, () => { for (const u of [-0.11, 0, 0.11]) q.box(T14, u - 0.03, u + 0.03, -0.28, -0.06, 0.26, 0.29); }); curl(q, T14, 0, -0.5, 0.2, 1, 0.02, 0.24); q.detail(0.06, () => { for (const [k, v] of from(0.66, Math.round(long / 0.2), 0.19).entries()) { q.ball(T14, [k % 2 ? 0.04 : -0.04, -v, 0.09], [0.15 - k * 0.018, 0.1, 0.08], 5); if (k % 2) for (const s of [-1, 1]) leaf(q, T14, [0, -v], [s * 0.24, -v + 0.12], 0.12, 0.05, 0.05); } }); });
/** wide ledge over the middle window of a side part, on two brackets; `urns` on its ends, or a parapet with a flower over it */
const wideLedge = (p: Part, x: number, y: number, urns: boolean): void => { p.box(T14, x - 1.3, x + 1.3, y - 0.12, y, 0, 0.26, true); p.box(T14, x - 1.42, x + 1.42, y, y + 0.16, 0, 0.42, true); p.box(CAP14, x - 1.43, x + 1.43, y + 0.16, y + 0.18, 0, 0.44, true); for (const s of [-1, 1]) { dropBracket(p, x + s * 1.02, y - 0.12, urns ? 0.5 : 1.0); if (urns) p.curve(() => p.lathe(T14, [[0.1, y + 0.18], [0.07, y + 0.26], [0.2, y + 0.42], [0.24, y + 0.6], [0.2, y + 0.68], [0.0, y + 0.7]], x + s * 1.1, 0.18, 9)); } p.detail(0.06, () => { mask(p, T14, x, y - 0.42, 0.06, 0.4); }); };
/** key over an eared opening */
const eared = (list: Array<[number, number, number]>, long: number, m: Mat): Draw => (p) => { for (const [x, k, y] of list) { for (const s of [-1, 1]) { p.box(m, x + s * (k + 0.08) - 0.08, x + s * (k + 0.08) + 0.08, y - long, y - 0.42, 0, 0.07); p.box(m, x + s * (k + 0.13) - 0.13, x + s * (k + 0.13) + 0.13, y - 0.42, y + 0.16, 0, 0.1); } p.box(m, x - k, x + k, y, y + 0.16, 0, 0.1); p.prism(m, [[x - 0.12, y - 0.02], [x + 0.12, y - 0.02], [x + 0.18, y + 0.32], [x - 0.18, y + 0.32]], 0, 0.13); } };
pieces.teDress14 = (p, at) => {
  for (const k of [3, 5, 7]) carved(p, at14(k), 12.35); for (const k of [1, 9]) { wideLedge(p, at14(k), 13.0, false); wideLedge(p, at14(k), 20.1, true); p.box(T14, at14(k) - 1.2, at14(k) + 1.2, 13.2, 13.72, 0, 0.09); rosette(p, T14, at14(k), 13.46, 0.09, 0.17); for (const s of [-1, 1]) { p.box(T14, at14(k) + s * 1.1 - 0.2, at14(k) + s * 1.1 + 0.2, 13.18, 13.75, 0, 0.18); p.box(T14, at14(k) + s * 0.78 - 0.13, at14(k) + s * 0.78 + 0.13, 17.6, 19.6, 0, 0.09); } }
  eared(S14.xs.map((x): [number, number, number] => [x, 0.5, 22.3]), 1.35, T14)(p, at); eared(S14.xs.map((x): [number, number, number] => [x, 0.58, 8.1]), 2.1, T14)(p, at); for (let k = 0; k < 10; k++) { const x = (at14(k) + at14(k + 1)) / 2; p.box(T14, x - 0.26, x + 0.26, 5.7, 8.6, 0, 0.09); p.box(T14, x - 0.31, x + 0.31, 8.42, 8.5, 0, 0.13, true); p.box(T14, x - 0.33, x + 0.33, 8.6, 8.72, 0, 0.17, true); } p.detail(0.06, () => { mask(p, T14, at14(5), 16.7, 0.02, 0.46); for (const k of [0, 2, 4, 6, 8, 10]) mask(p, T14, at14(k), 12.42, 0.1, 0.3); });
  // the side parts stand out a little, between them and at the ends long brackets under the cornice
  for (const x of [0.2, 2.78, 5.33, 7.95, 21.25, 23.87, 26.45, 29.03]) stamp(p, 'te long', x, 24.0, 0, (q) => { q.box(T14, -0.17, 0.17, -0.9, 0, 0, 0.3); q.box(T14, -0.17, 0.17, -0.42, 0, 0.3, 0.72, true); curl(q, T14, 0, -0.3, 0.2, 1, 0.5, 0.78); q.prism(T14, [[-0.15, -1.45], [0.15, -1.45], [0.17, -0.9], [-0.17, -0.9]], 0, 0.16); q.detail(0.05, () => { for (const u of [-0.08, 0.08]) q.box(T14, u - 0.03, u + 0.03, -1.4, -0.5, 0.16, 0.34); }); });
  for (const x of [...from(8.6, 10, 1.33), 1.5, 4.05, 6.6, 22.6, 25.15, 27.75]) p.box(T14, x - 0.16, x + 0.16, 23.72, 24.0, 0, 0.62, true);
};
/** the shops: grey-black panels with six openings, a brown one, the black one under the wide awning */
pieces.teShops14 = all(ground(16.3, 5.5, [...from(1.6, 6, 2.62).map((x, i): Hole => ({ x, w: 1.6, lo: i === 2 ? 0.05 : 0.45, hi: 3.7, is: 'shop', kind: i < 3 ? 'home' : 'generic', m: BLACK, enter: i === 2, deep: 0.25 }))], { wall: '#54585a', h: 0.62, len: 1.31, d: 0.03 }), (p, at) => {
  const q = new Part(); ground(12.93, 5.5, [{ x: 1.0, w: 1.0, hi: 2.9, is: 'door', m: 'sash#3b3634' }, { x: 3.2, w: 2.5, lo: 0.4, hi: 3.7, is: 'shop', kind: 'home', m: BLACK }, { x: 6.7, w: 3.2, lo: 0.4, hi: 3.9, is: 'shop', kind: 'fashion2', m: BLACK }, { x: 9.3, w: 1.6, lo: 0.04, hi: 3.9, is: 'shop', kind: 'fashion2', m: BLACK, enter: true }, { x: 11.6, w: 2.2, lo: 0.4, hi: 3.9, is: 'shop', kind: 'fashion2', m: BLACK }], { wall: '#7d766c' })(q, at); for (const [a, b, c, d] of [[4.85, 5.1, 0, 5.4], [8.3, 8.5, 0, 5.4], [10.1, 10.5, 0, 5.4], [12.7, 12.93, 0, 5.4], [5.1, 12.7, 3.9, 5.4], [5.1, 8.3, 0, 0.38], [10.5, 12.7, 0, 0.38]]) q.box('#1d1d1f', a, b, c, d, 0, 0.05); p.add(q, 16.3, 0, 0);
});
const some = (o: Record<number, FrontWindow>): Record<number, FrontWindow> => o, s14: FrontWindow = { head: 'slab', frieze: 0.42, out: 0.3 }, g14: FrontWindow = { head: 'gable', frieze: 0.42, rise: 0.55, out: 0.34 }, n14: FrontWindow = { head: 'none' };
const N14: FrontPlan = {
  house: 'context-594', photos: ['commons:Haus-Tuchlauben 14-01.jpg'], shop: -1, open: true, bare: [0], top: 24.4, wall: W14, trim: T14, sashes: BROWN, rough: W14,
  lines: [{ edges: [0], at: S14.at }],
  rows: [
    NONE,
    { y: [5.5, 9.3], w: 1.16, lo: 6.0, hi: 8.1, frame: 0, head: 'none', sash: [2, 2], face: 'joints', course: 0.46, deep: 0.035 },
    { y: [9.3, 13.2], w: 1.16, lo: 9.85, hi: 12.2, frame: 0.1, sash: [2, 2], face: 'joints', course: 0.42, deep: 0.035, bays: some({ 0: s14, 1: n14, 2: s14, 3: n14, 4: g14, 5: n14, 6: g14, 7: n14, 8: s14, 9: n14, 10: s14 }) },
    { y: [13.2, 17.3], w: 1.12, lo: 13.95, hi: 16.05, frame: 0.16, sill: true, sash: [2, 2], face: 'joints', course: 0.42, deep: 0.035, bays: some({ 0: s14, 1: g14, 2: s14, 3: s14, 4: g14, 5: n14, 6: g14, 7: s14, 8: s14, 9: g14, 10: s14 }) },
    { y: [17.3, 20.4], w: 1.08, lo: 17.75, hi: 19.4, frame: 0.16, sill: true, sash: [2, 2], bays: some(Object.fromEntries(S14.xs.map((_, k) => [k, k === 1 || k === 9 ? n14 : { head: 'slab', frieze: 0.3, out: 0.28 }]))) },
    { y: [20.4, 24.4], w: 1.0, lo: 20.95, hi: 22.3, frame: 0, sill: true, head: 'none', sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [5.45, 5.65], d: 0.16 }, { is: 'cornice', y: [9.05, 9.75], d: 0.42, under: 'none' }, { is: 'belt', y: [23.25, 23.38], d: 0.08 }, { is: 'cornice', y: [23.98, 24.4], d: 0.95, under: 'none', roof: 'metal#4d5254' },
    S14.put('teShops14'), S14.put('teDress14'),
    { is: 'awning', over: [S14.on(21.2), S14.on(29.1)], y: 5.65, awning: { m: '#1f1f21', d: 1.7, drop: 1.75, valance: 0.32, cheeks: true, on: 'slope', s: 'Agent Provocateur', ink: '#d9d8d4' } },
  ] as FrontMember[],
};

// ---------------------------------------------------------------- 16, plain pink house with windows cut smoothly into the wall, blocks under its cornice
const W16 = '#cbbfb4', T16 = '#d0c5ba', S16 = place(0, 11.5, [1.65, 4.4, 7.15, 9.9]);
const N16: FrontPlan = {
  house: 'context-625', photos: ['commons:Haus-Tuchlauben 14-01.jpg'], shop: -1, open: true, bare: [0], top: 22.5, wall: W16, trim: T16, sashes: WHITE, rough: W16, lines: [{ edges: [0], at: S16.at }],
  rows: [NONE, ...([[4.9, 8.9, 5.7, 8.0], [8.9, 13.0, 9.7, 12.0], [13.0, 16.9, 13.7, 15.9], [16.9, 22.5, 17.6, 19.6]] as Array<[number, number, number, number]>).map(([a, b, lo, hi]): FrontRow => ({ y: [a, b], w: 1.12, lo, hi, frame: 0.05, sill: true, head: 'none', sash: [2, 2] }))],
  members: [
    { is: 'belt', y: [4.75, 4.98], d: 0.14 }, { is: 'belt', y: [20.4, 20.55], d: 0.07 }, { is: 'cornice', y: [21.1, 22.5], d: 0.85, under: 'blocks', step: 0.52, roof: 'metal#5c6163' }, S16.put('teShops16'),
    { is: 'awning', at: [S16.on(3.2), S16.on(8.4)], w: 3.6, y: 3.6, awning: { m: '#cdcbc4', d: 1.4, drop: 0.95, valance: 0.2, stripe: '#b3b1aa' } },
  ] as FrontMember[],
};
pieces.teShops16 = all(ground(11.5, 4.85, [{ x: 2.2, w: 1.9, lo: 0.4, hi: 3.3, is: 'shop', kind: 'antiques', m: 'sash#4a382c' }, { x: 4.3, w: 1.3, hi: 3.3, is: 'shop', kind: 'antiques', m: 'sash#4a382c', enter: true }, { x: 7.0, w: 1.7, hi: 3.2, arch: true, is: 'gate', m: 'sash#4a382c' }, { x: 9.8, w: 2.4, lo: 0.4, hi: 3.3, is: 'shop', kind: 'antiques', m: 'sash#4a382c' }], { wall: W16, foot: 0.6, footM: '#a29a90' }), (p) => { p.box('#4a2f28', 1.4, 4.9, 3.75, 4.5, 0, 0.1, true); p.detail(0.05, () => p.box('#8a6a4a', 1.5, 4.8, 3.83, 4.42, 0.1, 0.11)); });

// ---------------------------------------------------------------- 17: cream walls, grey stone round the windows, the last window on both ends in a wider frame; the orange corner shop
const W17 = '#ccc6b4', T17 = '#b9b8b4', ORANGE = '#bd8448', PINK = '#bfa698', LONG17 = 22.26;
const S17 = [place(0, LONG17, [20.7]), place(1, 13.59, [2.2, 5.9, 8.9, 11.9]), place(2, 8.01, [1.8, 5.35])];
/** pilasters, frieze with a rosette and a ledge round a window: middle, sill, head, foot of the ledge; `wide`: the frame of the end windows with teeth and fluted capitals; `strips` false: brackets instead of pilasters */
const stoneFrame = (p: Part, x: number, lo: number, hi: number, y: number, wide: boolean, strips: boolean): void => stamp(p, `te frame ${(hi - lo).toFixed(2)}${(y - lo).toFixed(2)}${wide}${strips}`, x, lo, 0, (q) => {
  const h = hi - lo, t = y - lo, k = wide ? 0.98 : 0.76, r = wide ? 0.14 : 0.11, m = T17;
  for (const s of [-1, 1]) { q.box(m, s * 0.6 - 0.09, s * 0.6 + 0.09, -0.02, h + 0.14, 0, 0.07); if (strips) { q.box(m, s * k - r, s * k + r, -0.02, h + 0.02, 0, 0.12); q.box(m, s * k - r - 0.03, s * k + r + 0.03, h - 0.02, h + 0.04, 0, 0.15, true); q.box(m, s * k - r, s * k + r, h + 0.04, h + 0.22, 0, 0.13); q.detail(0.05, () => { for (const u of [-1, 1]) curl(q, m, s * k + u * r * 0.85, h + 0.14, 0.07, u, 0.12, 0.19); }); q.box(m, s * k - r - 0.05, s * k + r + 0.05, h + 0.22, h + 0.28, 0, 0.18, true); } else { q.box(m, s * k - 0.08, s * k + 0.08, t - 0.42, t, 0, 0.2); curl(q, m, s * k, t - 0.12, 0.11, s, 0.08, 0.26); curl(q, m, s * k, t - 0.44, 0.08, -s, 0.03, 0.15); } }
  q.box(m, -0.69, 0.69, h, h + 0.14, 0, 0.08, true); q.box(m, -k - 0.1, k + 0.1, h + (strips ? 0.28 : 0.14), t, 0, 0.09); q.detail(0.05, () => { rosette(q, m, 0, (h + 0.28 + t) / 2, 0.09, 0.12); if (wide) for (let u = -k; u < k + 0.02; u += 0.13) q.box(m, u - 0.035, u + 0.035, t - 0.07, t, 0.09, 0.17); });
  q.box(m, -k - 0.16, k + 0.16, t, t + 0.09, 0, 0.2, true); q.box(m, -k - 0.25, k + 0.25, t + 0.09, t + 0.2, 0, 0.32, true); q.box('metal#8b8e8e', -k - 0.26, k + 0.26, t + 0.2, t + 0.22, 0, 0.34, true);
});
/** sill on two small brackets, or a carved field with children between two blocks */
const sill17 = (p: Part, x: number, y: number, k: number, field: boolean): void => stamp(p, `te sill ${k}${field}`, x, y, 0, (q) => {
  const m = T17; q.box(m, -k - 0.08, k + 0.08, -0.12, 0, 0, 0.2, true); if (!field) { q.box(m, -k + 0.02, k - 0.02, -0.34, -0.12, 0, 0.06); for (const s of [-1, 1]) { q.box(m, s * k - 0.08, s * k + 0.08, -0.4, -0.12, 0, 0.13); q.prism(m, [[s * k, -0.56], [s * k + 0.07, -0.4], [s * k - 0.07, -0.4]], 0, 0.08); } return; }
  q.box(m, -k, k, -0.72, -0.12, 0, 0.08); for (const s of [-1, 1]) { q.box(m, s * (k - 0.13) - 0.13, s * (k - 0.13) + 0.13, -0.72, -0.12, 0, 0.14); q.box(m, s * (k - 0.13) - 0.07, s * (k - 0.13) + 0.07, -0.62, -0.22, 0.14, 0.16); } q.detail(0.06, () => { const w = k - 0.34; for (let i = 0; i < 7; i++) { const u = -w + (i * 2 * w) / 6, v = -0.42 + (i % 2 ? 0.08 : -0.06); q.ball(m, [u, v, 0.1], [0.09, 0.1, 0.05], 5); leaf(q, m, [u, v], [u + 0.18 * (i % 2 ? 1 : -1), v + 0.14], 0.12, 0.08, 0.05); } });
});
const dress17 = (list: Array<[number, boolean]>): Draw => (p) => { for (const [x, wide] of list) { const k = wide ? 1.05 : 0.8; stoneFrame(p, x, 4.3, 6.75, 7.5, wide, true); stoneFrame(p, x, 8.85, 11.25, wide ? 12.05 : 11.95, wide, wide); sill17(p, x, 8.85, k, wide); stoneFrame(p, x, 13.35, 15.05, 15.5, false, false); sill17(p, x, 13.35, 0.76, false); } };
/** frieze of tendrils with small heads under teeth, scrolled brackets that carry the eave */
const crown17 = (long: number, a = 0): Draw => (p) => { p.box(T17, a, long, 15.98, 16.04, 0, 0.09, true); p.box(T17, a, long, 16.52, 16.6, 0, 0.12, true); p.detail(0.05, () => { for (let u = a + 0.1; u < long; u += 0.2) p.box(T17, u - 0.05, u + 0.05, 16.6, 16.72, 0, 0.17); }); const n = Math.max(1, Math.round((long - a) / 1.5)); for (let i = 0; i < n; i++) stamp(p, 'te crown', a + ((i + 0.5) * (long - a)) / n, 16.04, 0, (q) => { q.detail(0.06, () => { mask(q, T17, 0, 0.25, 0.03, 0.36); for (const s of [-1, 1]) { stroke(q, T17, [[s * 0.14, 0.12], [s * 0.34, 0.36], [s * 0.54, 0.24], [s * 0.46, 0.12]], 0.06, 0.06, 3); leaf(q, T17, [s * 0.36, 0.3], [s * 0.68, 0.36], 0.14, 0.03, 0.05); leaf(q, T17, [s * 0.3, 0.2], [s * 0.36, 0.05], 0.12, 0.03, 0.05); } }); }); const k = Math.max(1, Math.round((long - a) / 0.92)); for (let i = 0; i < k; i++) stamp(p, 'te eave', a + ((i + 0.5) * (long - a)) / k, 17.1, 0, (q) => { q.box(T17, -0.13, 0.13, -0.34, 0, 0, 0.3, true); q.box(T17, -0.13, 0.13, -0.2, 0, 0.3, 0.72, true); curl(q, T17, 0, -0.2, 0.13, 1, 0.55, 0.76); }); };
const sign17 = (p: Part, x: number, y: number, w: number, h: number, s: string): void => { p.box('#262527', x - w / 2, x + w / 2, y, y + h, 0, 0.09); p.text('#d6d3cb', s, x, y + h * 0.34, Math.min(h * 0.42, (w * 1.12) / s.length), 0.092, 0.006, 6.8, true); };
pieces.teFront170 = all(ground(LONG17, 3.95, [{ x: 20.9, w: 0.95, lo: 0.75, hi: 2.35, is: 'shop', kind: 'optician', m: BLACK }], { wall: ORANGE, foot: 0.35, footM: '#33302d', footD: 0.04 }), dress17([[20.7, false]]), crown17(LONG17, 19.4), (p) => { sign17(p, 20.75, 2.8, 2.1, 0.42, 'LUNETTERIE'); sign17(p, 21.85, 1.55, 0.62, 0.3, 'LUNETTERIE'); });
pieces.teFront171 = all(ground(13.59, 3.95, [{ x: 2.2, w: 1.35, hi: 2.42, arch: true, is: 'door', m: 'sash#7a4a2c', deep: 0.3 }, { x: 4.85, w: 1.15, lo: 0.5, hi: 2.3, is: 'shop', kind: 'cafe', m: 'sash#8c6c5e' }, { x: 6.1, w: 0.75, hi: 2.3, is: 'shop', kind: 'cafe', m: 'sash#8c6c5e' }, { x: 8.35, w: 2.8, lo: 0.6, hi: 2.4, is: 'shop', kind: 'cafe', m: 'sash#8c6c5e' }, { x: 11.9, w: 1.9, hi: 3.25, arch: true, is: 'gate', m: 'sash#43342b', trim: 0.26, tm: T17, ears: true, key: true, deep: 0.3 }], { wall: PINK, foot: 0 }), dress17([[2.2, true], [5.9, false], [8.9, false], [11.9, false]]), crown17(13.59), (p) => {
  // the orange wall ends at the first shop, the gate stands in plaster
  const o: Mat = ORANGE; p.box(o, 0, 1.5, 0, 3.92, 0, 0.03); p.box(o, 2.9, 3.68, 0, 3.92, 0, 0.03); p.box(o, 1.5, 2.9, 2.45, 3.92, 0, 0.03); p.box('#33302d', 0, 1.5, 0, 0.32, 0.03, 0.05); p.box('#33302d', 3.0, 3.6, 0, 0.9, 0.03, 0.09); for (const [a, b, c, d] of [[10.55, 10.75, 0, 3.92], [13.05, 13.59, 0, 3.92], [10.55, 13.59, 3.55, 3.92]]) p.box('#b5b4b1', a, b, c, d, 0, 0.05);
  sign17(p, 1.95, 2.85, 2.2, 0.42, 'LUNETTERIE'); sign17(p, 0.85, 1.5, 0.95, 0.3, 'LUNETTERIE'); p.text('#2c2a2b', 'SPIGA', 9.3, 2.95, 0.52, 0.02, 0.03, 6.2); p.prism('#2a282a', [[6.45, 2.35], [7.15, 2.85], [6.45, 3.35], [5.75, 2.85]], 0, 0.12); p.text('#d6d3cb', 'Le Kiff', 6.45, 2.77, 0.2, 0.122, 0.006, 5.6, true); p.box('#262527', 12.95, 13.25, 2.75, 3.0, 0.05, 0.07); p.text('#d6d3cb', '17', 13.1, 2.8, 0.14, 0.072, 0.004);
});
pieces.teFront172 = all(ground(8.01, 3.95, [{ x: 1.4, w: 1.5, lo: 0.05, hi: 2.5, is: 'shop', kind: 'fashion', m: 'sash#4e5256', enter: true }, { x: 3.1, w: 1.4, lo: 0.25, hi: 2.5, is: 'shop', kind: 'fashion', m: 'sash#4e5256' }, { x: 5.8, w: 2.3, lo: 0.6, hi: 2.45, is: 'shop', kind: 'antiques', m: 'sash#3a2523' }], { wall: '#6b7074' }), dress17([[1.8, false], [5.35, true]]), crown17(8.01), (p) => { p.flat('#aab4b8', 0.55, 3.85, 2.75, 3.75, 0.012); p.box('#4b2a2a', 4.0, 8.01, 2.6, 3.92, 0, 0.06, true); for (const [a, b] of [[4.0, 4.6], [7.0, 8.01]]) p.box('#4b2a2a', a, b, 0, 2.6, 0, 0.06); p.box('#4b2a2a', 4.6, 7.0, 0, 0.55, 0, 0.06); p.text('#c9b98f', 'KAREIS', 5.9, 3.05, 0.36, 0.062, 0.02, 6.6, true); });
const N17: FrontPlan = {
  house: 'context-659', photos: ['commons:Wien 01 Tuchlauben 17 a.jpg'], shop: -1, open: true, bare: [7, 8, 9], top: 17.6, wall: W17, trim: T17, sashes: WHITE, rough: W17,
  lines: S17.map((s, i) => ({ edges: [7 + i], at: s.at })),
  rows: [NONE, { y: [3.95, 8.2], w: 1.05, lo: 4.3, hi: 6.75, frame: 0, head: 'none', sash: [2, 2] }, { y: [8.2, 12.7], w: 1.05, lo: 8.85, hi: 11.25, frame: 0, head: 'none', sash: [2, 2] }, { y: [12.7, 17.6], w: 1.02, lo: 13.35, hi: 15.05, frame: 0, head: 'none', sash: [2, 2] }],
  members: [{ is: 'belt', y: [3.85, 4.08], d: 0.2 }, ...[1, 2].map((line): FrontMember => ({ is: 'cornice', line, y: [17.08, 17.6], d: 0.85, under: 'none', roof: 'metal#6b6f70' })), S17[0].put('teFront170'), S17[1].put('teFront171'), S17[2].put('teFront172')] as FrontMember[],
};
export const fronts: FrontPlan[] = [N11, N14, N16, N17];
