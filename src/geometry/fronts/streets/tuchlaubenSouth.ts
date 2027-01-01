import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { type Mat, Part, type V3 } from '../../heroes/iconicKit';
import { leaf, palmette, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { all, curl, type Draw, ground, type Hole, type Pt } from './laneKit';
import { keys } from './amHofPieces';
import { plainHoods } from './tuchlaubenMiddle';

/** Tuchlauben 4: grey house with cream frames, a gable with an oval window over its three middle windows; its other side stands on Petersplatz. */
export const pieces: Pieces = {};
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, W4 = '#c5c3bc', T4 = '#d2cebf', LOW4 = '#cdc9bb', CAP4 = 'metal#777b7b', WHITE = 'sash#dedcd4', DARK = 'sash#25262a';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long); return { at, long, xs, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
// the short side at the lane, Tuchlauben; then Petersplatz from left to right
const F4 = place(1, 29.16, [2.2, 6.1, 10.35, 14.55, 18.75, 23.0, 27.0]), S4 = [place(0, 3.49, [2.0]), F4, place(2, 10.92, [1.9, 5.5, 9.1]), place(3, 11.2, [1.9, 5.6, 9.3]), place(4, 7.08, [1.9, 5.2]), place(5, 2.01, []), place(6, 6.71, [1.8, 4.9])], POST4 = [8.2, 12.45, 16.65, 20.9];
/** apron that swings down in the middle to a drop, a small shell on it: [middle, sill] */
const swungAprons = (list: Pt[], m: Mat): Draw => (p) => { for (const [x, y] of list) stamp(p, `ts apron ${m}`, x, y, 0, (q) => { q.box(m, -0.74, 0.74, -0.24, -0.1, 0, 0.05); for (const s of [-1, 1]) { q.prism(m, s > 0 ? [[0.1, -0.52], [0.34, -0.4], [0.74, -0.44], [0.74, -0.24], [0, -0.24], [0, -0.52]] : [[-0.1, -0.52], [0, -0.52], [0, -0.24], [-0.74, -0.24], [-0.74, -0.44], [-0.34, -0.4]], 0, 0.05); q.detail(0.05, () => stroke(q, m, [[s * 0.7, -0.4], [s * 0.36, -0.36], [s * 0.12, -0.48]], 0.05, 0.06, 3)); } q.detail(0.05, () => { palmette(q, m, 0, -0.58, 0.04, 0.24, 0.2, 0.05, 5); leaf(q, m, [0, -0.54], [0, -0.72], 0.1, 0.03, 0.05); }); }); };
/** two scrolled brackets with flutes under the great ledge */
const twinBrackets = (xs: number[], y0: number, y1: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `ts twin ${m}${(y1 - y0).toFixed(2)}`, x, y0, 0, (q) => { const h = y1 - y0; q.box(m, -0.52, 0.52, 0, h, 0, 0.05); for (const s of [-1, 1]) { const c = s * 0.24; q.box(m, c - 0.17, c + 0.17, h * 0.42, h, 0, 0.2); curl(q, m, c, h - 0.18, 0.15, s, 0.12, 0.34); q.detail(0.05, () => { for (const u of [-0.1, 0, 0.1]) { q.box(m, c + u - 0.03, c + u + 0.03, h * 0.12, h * 0.75, 0.05, u ? 0.23 : 0.25); q.box(m, c + u - 0.025, c + u + 0.025, h * 0.02, h * 0.1, 0.05, 0.1); } }); } }); };
/** oval window in the gable between tendrils and a shell */
pieces.tsOval4 = (p, { x0: x, y }) => { const q = new Part(), n = 24, o = Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; }), at = ([u, v]: Pt, f: number, z: number): V3 => [u * (0.42 + f), v * (0.62 + f), z]; o.forEach((s, i) => { const e = o[(i + 1) % n]; q.tri('glass#33424a', [0, 0, 0.06], at(s, 0, 0.06), at(e, 0, 0.06)); for (const [f, z, g, w] of [[0, 0.06, 0.02, 0.2], [0.02, 0.2, 0.12, 0.22], [0.12, 0.22, 0.17, 0]]) q.quad(T4, at(s, f, z), at(s, g, w), at(e, g, w), at(e, f, z)); }); q.box(WHITE, -0.025, 0.025, -0.6, 0.6, 0.06, 0.1); q.box(WHITE, -0.4, 0.4, -0.025, 0.025, 0.06, 0.1); palmette(q, T4, 0, 0.72, 0.05, 0.7, 0.42, 0.14, 7); for (const s of [-1, 1]) { curl(q, T4, s * 0.56, 0.5, 0.17, s, 0.02, 0.2); curl(q, T4, s * 0.62, -0.42, 0.18, -s, 0.02, 0.2); q.detail(0.07, () => { stroke(q, T4, [[s * 0.6, 0.4], [s * 0.9, 0.2], [s * 1.05, -0.2], [s * 1.5, -0.42], [s * 2.0, -0.36]], 0.12, 0.08); for (const [a, b, c, d] of [[0.9, 0.2, 1.2, 0.42], [1.05, -0.2, 1.4, 0.0], [1.5, -0.42, 1.7, -0.16], [0.7, -0.5, 1.0, -0.7]]) leaf(q, T4, [s * a, b], [s * c, d], 0.2, 0.06, 0.08); }); } p.add(q, x, y, 0); };
const foot = (long: number, holes: Hole[]): Draw => ground(long, 4.35, holes, { wall: LOW4, h: 0.62, d: 0.045, gap: 0.05, foot: 0.45, footM: '#7f7d78' });
const show = (x: number, w: number, enter = false, o: Partial<Hole> = {}): Hole => ({ x, w, lo: enter ? 0.04 : 0.3, hi: 3.3, is: 'shop', kind: 'generic2', m: DARK, enter, deep: 0.25, ...o });
pieces.tsFoot40 = all(foot(3.49, [show(1.55, 2.9, false, { kind: 'cafe', hi: 3.7 })]), (p) => { p.box(DARK, 0.02, 3.05, 3.7, 4.2, 0, 0.12, true); for (const x of [0.07, 3.0]) p.box(DARK, x - 0.05, x + 0.05, 0, 3.7, 0, 0.12); });
pieces.tsFoot41 = all(foot(29.16, [show(2.4, 2.3), { x: 6.1, w: 1.75, hi: 3.3, is: 'door', m: '#26272a', leaves: 2, deep: 0.3 }, show(10.35, 2.2, true), { x: 14.55, w: 1.9, hi: 3.3, is: 'gate', m: 'sash#5b4636', deep: 0.3, leaves: 2 }, show(18.75, 2.2, true), show(23.0, 2.1), show(27.0, 2.1)]), (p) => {
  for (const x of POST4) { for (let y = 0.47; y < 4.2; y += 0.62) p.box(LOW4, x - 0.62, x + 0.62, y, y + 0.57, 0, 0.17); p.box('#7f7d78', x - 0.64, x + 0.64, 0, 0.42, 0, 0.2, true); for (const [a, b, d] of [[4.2, 4.4, 0.24], [4.4, 4.62, 0.38], [4.62, 4.74, 0.48]]) p.box(T4, x - 0.62 - d * 0.3, x + 0.62 + d * 0.3, a, b, 0, d, true); p.box(T4, x - 0.56, x + 0.56, 5.0, 8.7, 0, 0.14); p.box(T4, x - 0.42, x + 0.42, 5.3, 8.4, 0.14, 0.165); p.box(T4, x - 0.62, x + 0.62, 8.72, 9.25, 0, 0.3, true); }
});
const rest = (long: number, xs: number[]): Hole[] => xs.map((x, i): Hole => i === 1 ? show(x, 1.9, true) : { x, w: 1.4, lo: 1.15, hi: 3.2, is: 'window', m: WHITE, sash: [2, 2] });
for (const i of [2, 3, 4, 5, 6]) pieces[`tsFoot4${i}`] = foot(S4[i].long, rest(S4[i].long, S4[i].xs));
S4.forEach((s, i) => { const plain = i === 1 ? s.xs.filter((_, k) => k < 2 || k > 4) : s.xs; pieces[`tsDress4${i}`] = all(plainHoods([...plain.map((x): V3 => [x, 1.95, 12.72]), ...s.xs.map((x): V3 => [x, 1.95, 15.98])], T4, CAP4), keys([...plain.map((x): V3 => [x, 12.15, 12.62]), ...s.xs.map((x): V3 => [x, 15.45, 15.88])], T4), swungAprons(s.xs.map((x): Pt => [x, 13.6]), T4), (p) => { for (const x of s.xs) p.prism(T4, [[x - 0.17, 18.5], [x + 0.17, 18.5], [x + 0.25, 18.95], [x - 0.25, 18.95]], 0, 0.13); }); });
pieces.tsBrackets4 = twinBrackets(POST4, 17.2, 18.95, T4);
export const fronts: FrontPlan[] = [{
  house: 'r17664508', atticDepth: { 1: 0.18 }, photos: ['commons:Wien 01 Tuchlauben 04 a.jpg'], shop: -1, open: true, bare: [12, 11, 10, 21, 20, 19, 18, 17], top: 20.1, wall: W4, trim: T4, sashes: WHITE, rough: LOW4,
  lines: S4.map((s, i) => ({ edges: [[12], [11, 10], [21], [20], [19], [18], [17]][i], at: s.at, rows: i === 1 ? { 2: { bays: { 2: { head: 'gable', frieze: 0.36, rise: 0.42, out: 0.26 }, 3: { head: 'gable', frieze: 0.36, rise: 0.42, out: 0.26 }, 4: { head: 'gable', frieze: 0.36, rise: 0.42, out: 0.26 } } } } : undefined })) as FrontPlan['lines'],
  rows: [
    NONE,
    { y: [4.35, 8.95], w: 1.25, lo: 5.5, hi: 7.95, frame: 0.12, sill: true, head: 'none', sash: [2, 2], face: 'bands', course: 0.62, deep: 0.045, wall: LOW4, rough: LOW4 },
    { y: [8.95, 13.1], w: 1.18, lo: 10.1, hi: 12.1, frame: 0.16, sill: true, head: 'none', apron: 'panel', sash: [2, 2] },
    { y: [13.1, 16.9], w: 1.15, lo: 13.6, hi: 15.4, frame: 0.16, sill: true, head: 'none', sash: [2, 2] },
    { y: [16.9, 20.1], w: 1.12, lo: 17.25, hi: 18.45, frame: 0.16, head: 'none', sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [4.3, 4.68], d: 0.3 }, { is: 'belt', y: [8.85, 9.2], d: 0.2 }, { is: 'belt', y: [16.55, 16.8], d: 0.12 }, { is: 'belt', y: [16.8, 17.1], d: 0.3 }, { is: 'cornice', y: [18.95, 20.1], d: 0.7, under: 'none', roof: CAP4 },
    { is: 'pilaster', line: 1, at: POST4.map((x) => F4.on(x)), w: 0.9, y: [9.2, 16.55], d: 0.16, order: 'ionic' }, { is: 'pediment', line: 1, over: [F4.on(7.6), F4.on(21.5)], y: 20.1, h: 3.5, d: 0.55 },
    ...S4.flatMap((s, i) => [s.put(`tsFoot4${i}`), s.put(`tsDress4${i}`)]), F4.put('tsBrackets4'), F4.put('tsOval4', 14.55, 21.45),
  ] as FrontMember[],
}];
