import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { type Mat, Part, type V3 } from '../../heroes/iconicKit';
import { leaf, mask, palmette, rosette, shape, stroke, vase } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { all, curl, type Draw, ground, type Hole, IRON, type Pt } from './laneKit';
import { coping, garland } from './lugeckPieces';
import { moved } from './amHofPieces';

/** Tuchlauben 3 and 5: the black shop house at the corner of Bognergasse, and the long bent house with the shells beside it. */
export const pieces: Pieces = {};
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, BLACK = 'sash#1b1c1e', GOLD = 'metal#b9995a', PALE = '#e4dfd2';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long); return { at, long, xs, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : spot(at, x / long), y }) };
};
/** the two letters of the house laid over each other */
const letters = (p: Part, x: number, y: number, h: number, z: number, m: Mat): void => { p.text(m, 'L', x - h * 0.16, y, h * 0.86, z, 0.03, 6, true); p.text(m, 'V', x + h * 0.14, y + h * 0.12, h * 0.86, z + 0.012, 0.03, 6, true); };

// ---------------------------------------------------------------- 3: three storeys of black glass, over them pale stone with carved fields, a roof of grey sheet metal with a glass dome at the corner
const STONE3 = '#c1bbb0', FRAME3 = '#d3cfc6', ZINC = '#838b90', WHITE = 'sash#dcdad4';
// left to right: the short side on Seitzergasse, the long one, the corner, Tuchlauben
const P3: Pt[] = [[-92.18, -435.43], [-93.11, -431.67], [-83.09, -411.38], [-79.08, -409.99], [-70.64, -415.44]];
const FOUR = (from: number): number[] => [0, 1, 2, 3].map((k) => from + k * 2.13), S3 = [place(0, 3.87, []), place(1, 22.63, [...FOUR(3.77), ...FOUR(12.48)]), place(2, 4.24, [2.12]), place(3, 10.05, FOUR(1.79))];
/** the corners as the corner front sees them */
const PLAN3: Pt[] = (() => { const [a, b] = [P3[2], P3[3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return P3.map(([x, z]): Pt => [(x - a[0]) * u[0] + (z - a[1]) * u[1], -(x - a[0]) * u[1] + (z - a[1]) * u[0]]); })();
const BOWED: Pt[] = [...PLAN3.slice(0, 3), [0.5, 0.26], [1.3, 0.42], [2.94, 0.42], [3.74, 0.26], ...PLAN3.slice(3)];
/** a line of points moved outwards by d */
const outer = (pts: Pt[], d: number): Pt[] => pts.map(([x, z], i): Pt => { const n = (a: Pt, b: Pt): Pt => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, a = n(pts[Math.max(0, i - 1)], pts[Math.max(1, i)]), b = n(pts[Math.min(i, pts.length - 2)], pts[Math.min(i + 1, pts.length - 1)]), k = d / (1 + a[0] * b[0] + a[1] * b[1]); return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k]; });
const each = (p: Part, pts: Pt[], draw: (s: Part, long: number) => void): void => { for (let i = 0; i + 1 < pts.length; i++) p.on(pts[i], pts[i + 1], draw); };
const LOW3: Record<number, Pt[]> = { 0: [], 1: [2.66, 6.93, 11.1, 15.47, 19.83].map((x): Pt => [x, 3.5]), 2: [[2.12, 1.9]], 3: [[2.92, 3.7], [7.45, 3.6]] };
/** the black part of one side: shop boxes with a board over them, two storeys of wide panes with small lights on top */
const black = (long: number, wins: Pt[], corner = false): Draw => (p, at) => {
  const shops: Hole[] = corner ? [{ x: 2.12, w: 2.8, hi: 3.5, is: 'shop', kind: 'luxury', m: BLACK, enter: true }] : wins.map(([x, w]) => ({ x, w: w + 0.1, lo: 0.42, hi: 3.45, is: 'shop', kind: 'luxury', m: BLACK, deep: 0.12 }));
  ground(long, 4.55, shops, { wall: BLACK })(p, at);
  for (const [y, lo, hi] of [[4.55, 0.95, 3.8], [9.0, 0.75, 3.3]] as V3[]) {
    moved(0, ground(long, y < 5 ? 4.45 : 3.6, wins.map(([x, w]) => ({ x, w, lo, hi, is: 'shop' as const, kind: corner ? 'fashion2' as const : 'luxury' as const, m: BLACK, deep: 0.16 })), { wall: BLACK }), y)(p, at);
    for (const [x, w] of wins) { p.box(BLACK, x - w / 2, x + w / 2, y + hi - 0.62, y + hi - 0.54, -0.16, -0.06); for (const u of w > 3 ? [-0.25, 0.25] : [0]) p.box(BLACK, x + w * u - 0.03, x + w * u + 0.03, y + hi - 0.56, y + hi, -0.16, -0.07); }
  }
  // joints between the sheets of black glass
  p.detail(0.03, () => { for (const y of [4.95, 9.05, 9.6]) p.box('#3a3c3f', 0, long, y, y + 0.02, 0, 0.012, true); });
  if (corner) { p.box(BLACK, 0.05, 4.19, 3.6, 4.4, 0, 0.16, true); for (const y of [3.58, 4.38]) p.box(GOLD, 0.05, 4.19, y, y + 0.05, 0, 0.19, true); p.text(PALE, 'LOUIS VUITTON', 2.12, 3.83, 0.34, 0.165, 0.03, 6.6); letters(p, 2.12, 12.72, 0.62, 0.9, PALE); return; }
  wins.forEach(([x, w], i) => { const k = w / 2 + 0.2; p.box(BLACK, x - k, x + k, 3.5, 4.35, 0, 0.26, true); p.box(BLACK, x - k, x + k, 0, 0.42, 0, 0.22, true); for (const s of [-1, 1]) p.box(BLACK, x + s * (k - 0.07) - 0.07, x + s * (k - 0.07) + 0.07, 0.4, 3.5, 0, 0.22); p.box(GOLD, x - k, x + k, 3.47, 3.5, 0, 0.27, true); if (i % 2) p.text(PALE, 'LOUIS VUITTON', x, 3.78, 0.26, 0.262, 0.02, 6.6); else letters(p, x, 3.72, 0.42, 0.262, PALE); });
  if (wins.length) p.text(PALE, 'LOUIS VUITTON', long > 15 ? 13.4 : 5.6, 12.78, 0.42, 0.44, 0.04, 6.6);
};
/** field between two windows, a flowering stem on it */
const stemField = (p: Part, x: number, y: number, w: number, h: number): void => stamp(p, `tw stem ${w}${h.toFixed(2)}`, x, y, 0, (q) => {
  q.box(FRAME3, -w / 2, w / 2, 0, h, 0, 0.035); for (const s of [-1, 1]) q.box(FRAME3, s * (w / 2 - 0.05) - 0.03, s * (w / 2 - 0.05) + 0.03, 0.05, h - 0.05, 0.035, 0.07);
  q.detail(0.06, () => { stroke(q, FRAME3, [[0, 0.12], [0.05, h * 0.3], [-0.05, h * 0.6], [0, h - 0.2]], 0.05, 0.05, 2); for (const [k, v] of [0.18, 0.4, 0.62, 0.8].entries()) for (const s of [-1, 1]) leaf(q, FRAME3, [0, h * v], [s * w * (k % 2 ? 0.26 : 0.34), h * v + 0.24], 0.17, 0.04, 0.05); rosette(q, FRAME3, 0, h * 0.5, 0.05, 0.13); palmette(q, FRAME3, 0, h - 0.42, 0.04, 0.4, 0.32, 0.05, 5); });
});
const ROWS3: V3[] = [[13.95, 14.5, 17.15], [18.0, 18.75, 21.2], [22.1, 22.9, 25.35]];
const groups = (list: number[][]): Draw => (p) => { for (const xs of list) for (const [, lo, hi] of ROWS3) { const [a, b] = [xs[0] - 0.55, xs[xs.length - 1] + 0.55]; for (let i = 0; i + 1 < xs.length; i++) stemField(p, (xs[i] + xs[i + 1]) / 2, lo, 1.1, hi - lo); for (const x of [a, b]) p.box(FRAME3, x - 0.07, x + 0.07, lo, hi, 0, 0.1); p.box(FRAME3, a - 0.07, b + 0.07, hi, hi + 0.15, 0, 0.12, true); p.box(FRAME3, a - 0.12, b + 0.12, lo - 0.17, lo, 0, 0.16, true); } };
/** small front of sheet metal with a gable and scrolls on the roof */
const zincDormer = (p: Part, x: number, y: number): void => stamp(p, 'tw zinc', x, y, 0, (q) => { q.box(ZINC, -0.72, 0.72, 0, 1.75, -1.6, 0); q.pane({ x: 0, w: 0.86, lo: 0.4, hi: 1.5 }, 0.01, 'sash#5e666b', 2, 2, 0.06); q.box(ZINC, -0.86, 0.86, 1.72, 1.86, -1.6, 0.16, true); q.prism(ZINC, [[-0.86, 1.86], [0.86, 1.86], [0, 2.4]], -1.6, 0.12); q.detail(0.08, () => { for (const s of [-1, 1]) curl(q, ZINC, s * 0.86, 0.5, 0.2, s, -0.2, 0.06); }); });
/** block with a pointed head between two lengths of the rail */
const zincPost = (p: Part, x: number, z: number): void => stamp(p, 'tw post', x, 26.6, z, (q) => { q.box(ZINC, -0.24, 0.24, 0, 1.05, -0.24, 0.14); q.box(ZINC, -0.31, 0.31, 1.05, 1.17, -0.3, 0.2, true); q.prism(ZINC, [[-0.26, 1.17], [0.26, 1.17], [0.14, 1.42], [0, 1.62], [-0.14, 1.42]], -0.2, 0.1); q.detail(0.07, () => { curl(q, ZINC, 0, 0.55, 0.17, 1, 0.14, 0.22); }); });
const roof3 = (long: number, dormers: number[], posts: number[]): Draw => (p) => { for (const x of dormers) zincDormer(p, x, 27.0); for (const x of posts) if (x > 0.2 && x < long - 0.1) zincPost(p, x, 0.45); };
// what runs round all sides, drawn from the corner
pieces.twRound3 = (p) => {
  const ring = PLAN3, q = new Part(); for (const [x, z] of ring) q.limb(BLACK, [x, 0, z - 0.02], [x, 12.4, z - 0.02], 0.045, 0.045, 6);
  q.run(ring, [[0, 12.35], [0.36, 12.6], [0.42, 13.4], [0.42, 13.45]], BLACK); q.run(BOWED, [[0.2, 13.38], [0.9, 13.5], [0.9, 13.55]], BLACK); q.run(BOWED, [[0.3, 13.55], [0.94, 13.55], [1.0, 13.64], [1.0, 13.86], [0.94, 13.95], [-0.45, 13.97]], FRAME3);
  each(q, outer(BOWED, 0.9), (s, long) => { s.box(IRON, 0, long, 14.92, 14.97, -0.025, 0.025); s.box(IRON, 0, long, 14.68, 14.71, -0.012, 0.012); s.box(IRON, 0, long, 14.05, 14.08, -0.012, 0.012); s.detail(0.03, () => { const n = Math.max(1, Math.round(long / 0.17)); for (let i = 0; i <= n; i++) s.box(IRON, (i * long) / n - 0.009, (i * long) / n + 0.009, 13.95, 14.7, -0.009, 0.009); const k = Math.max(1, Math.round(long / 0.25)); for (let i = 0; i < k; i++) s.arc(IRON, ((i + 0.5) * long) / k, 14.815, 0.075, 0.1, -0.006, 0.006, 0, Math.PI * 2, 6); }); });
  q.run(ring, [[0, 25.75], [0.1, 25.85], [0.14, 26.05], [0.42, 26.2], [0.56, 26.42], [0.62, 26.45], [0.62, 26.6], [-0.4, 26.66]], ZINC); q.run(ring, [[-0.3, 26.6], [-0.36, 28.3], [-0.22, 28.38], [-0.12, 28.62], [-0.12, 28.7], [-1.0, 28.78]], ZINC);
  each(q, outer(ring, 0.42), (s, long) => { s.box(ZINC, 0, long, 27.24, 27.52, -0.04, 0.04); s.box(ZINC, 0, long, 27.52, 27.6, -0.08, 0.08, true); s.box(ZINC, 0, long, 26.66, 26.74, -0.05, 0.05, true); s.detail(0.05, () => { const n = Math.round(long / 0.19); for (let i = 0; i < n; i++) s.box(ZINC, ((i + 0.5) * long) / n - 0.035, ((i + 0.5) * long) / n + 0.035, 26.72, 27.26, -0.025, 0.025); }); });
  p.add(q, 0, 0, 0);
};
/** attic over the corner with its two bows, behind it the glass dome */
pieces.twDome3 = (p) => {
  p.box(ZINC, 0.1, 4.14, 28.7, 29.15, -1.6, -0.2); p.box(ZINC, -0.02, 4.26, 29.15, 29.32, -1.6, 0.02, true); for (const s of [-1, 1]) { p.arc(ZINC, 2.12 + s * 0.42, 27.8, 0.26, 0.4, -0.36, -0.16, 0, Math.PI, 10); p.arc('#4b5257', 2.12 + s * 0.42, 27.8, 0, 0.26, -0.34, -0.3, 0, Math.PI * 2, 12); }
  for (const x of [0.05, 4.19]) zincPost(p, x, 0.3);
  const c: Pt = [2.12, -1.35], r = 1.4, n = 8, y0 = 30.0; p.curve(() => p.lathe('glass#8ba0ab', Array.from({ length: n + 1 }, (_, i): Pt => { const a = (i / n) * Math.PI / 2; return [Math.cos(a) * r, y0 + Math.sin(a) * r * 1.05]; }), c[0], c[1], 18)); p.lathe(ZINC, [[r + 0.04, 29.2], [r + 0.04, 29.86], [r + 0.14, 29.92], [r + 0.14, 30.06], [r - 0.02, 30.1]], c[0], c[1], 18);
  for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2, at = (a: number): V3 => [c[0] + Math.cos(t) * Math.cos(a) * (r + 0.02), y0 + Math.sin(a) * (r + 0.02) * 1.05, c[1] + Math.sin(t) * Math.cos(a) * (r + 0.02)]; for (let i = 0; i < 5; i++) p.limb(ZINC, at((i / 5) * Math.PI / 2), at(((i + 1) / 5) * Math.PI / 2), 0.035, 0.035, 4); }
};
for (const [k, s] of S3.entries()) pieces[`twLow3${k}`] = black(s.long, LOW3[k], k === 2);
pieces.twGroups31 = groups([S3[1].xs.slice(0, 4), S3[1].xs.slice(4)]); pieces.twGroups33 = groups([S3[3].xs]);
pieces.twGroups32 = (p) => { for (const [, lo, hi] of ROWS3) { for (const s of [-1, 1]) { p.box(FRAME3, 2.12 + s * 1.05 - 0.09, 2.12 + s * 1.05 + 0.09, lo, hi, 0, 0.09); p.box(FRAME3, 2.12 + s * 0.35 - 0.08, 2.12 + s * 0.35 + 0.08, lo, hi, -0.19, -0.03); } p.box(FRAME3, 0.98, 3.26, hi, hi + 0.18, 0, 0.11, true); p.box(FRAME3, 0.94, 3.3, lo - 0.2, lo, 0, 0.16, true); } };
pieces.twRoof31 = roof3(22.63, [2.4, 6.6, 10.8, 15.0, 19.2], [0.2, 4.5, 8.7, 12.9, 17.1]); pieces.twRoof33 = roof3(10.05, [1.9, 5.0, 8.1], [3.45, 6.55, 9.8]);
const N3: FrontPlan = {
  house: 'w107961906', photos: ['commons:Louis Vuitton Tuchlauben 3-7, 1010 Wien.JPG'], shop: -1, open: true, bare: [8, 9, 10, 11], top: 26.1, wall: STONE3, trim: FRAME3, sashes: WHITE, rough: STONE3,
  lines: S3.map((s, i) => ({ edges: [8 + i], at: s.at, rows: i === 2 ? { 1: { w: 1.95, sash: [3, 1] }, 2: { w: 1.95, sash: [3, 1] }, 3: { w: 1.95, sash: [3, 1] } } : undefined })) as FrontPlan['lines'],
  rows: [NONE, ...ROWS3.map(([y, lo, hi], i): FrontRow => ({ y: [i ? y : 13.45, i < 2 ? ROWS3[i + 1][0] : 26.1], w: 0.98, lo, hi, frame: 0, head: 'none', sash: [2, 1], face: 'joints', course: 0.4, deep: 0.012 }))],
  members: [...S3.map((s, i) => s.put(`twLow3${i}`)), S3[1].put('twGroups31'), S3[2].put('twGroups32'), S3[3].put('twGroups33'), S3[2].put('twRound3'), S3[2].put('twDome3'), S3[1].put('twRoof31'), S3[3].put('twRoof33')],
};

// ---------------------------------------------------------------- 5: pale house in three straight lengths, brown windows in pairs under shells and swung hoods, the gate with vases, the Virgin beside it
const W5 = '#cdc9c2', T5 = '#d2cec6', LEAD5 = '#8a9197', BROWN = 'sash#5b3b2b', WOOD5 = 'sash#4a2c1e', D5 = 0.7, H5 = 1.62;
// the strip towards no. 3, then the three lengths, then the short side at no. 7
const S5 = [place(0, 2.08, [0.68]), place(1, 9.2, [1.9, 6.2]), place(2, 10.28, [1.62, 5.14, 8.66]), place(3, 19.6, [2.7, 8.0, 12.6, 17.3]), place(4, 0.98, [])];
type Crown = 'shell' | 'point' | 'swung' | 'round';
const CROWN: Record<Crown, Pt[]> = {
  shell: [[-1, 0], [-0.97, 0.1], [-0.88, 0.2], [-0.76, 0.27], [-0.64, 0.285], [-0.5, 0.25], [-0.4, 0.34], [-0.27, 0.42], [-0.13, 0.455], [0, 0.465]],
  point: [[-1, 0], [-0.85, 0.03], [-0.68, 0.1], [-0.5, 0.21], [-0.36, 0.33], [-0.3, 0.42], [-0.2, 0.43], [-0.1, 0.48], [0, 0.51]],
  swung: [[-1, 0], [-0.8, 0.03], [-0.6, 0.1], [-0.4, 0.2], [-0.2, 0.34], [-0.08, 0.45], [0, 0.5]],
  round: [[-1, 0], [-0.95, 0.12], [-0.82, 0.25], [-0.62, 0.37], [-0.35, 0.45], [0, 0.48]],
};
/** hood over a pair of windows with its carved field, over it a framed panel of tendrils up to the next sill: middle, foot of the ledge, foot of the next sill */
const crownHood = (p: Part, x: number, y: number, top: number, kind: Crown): void => stamp(p, `tw hood ${kind}${(top - y).toFixed(2)}`, x, y, 0, (q) => {
  const m = T5, half = CROWN[kind].map(([u, v]): Pt => [u * H5, v * H5]), pts: Pt[] = [...half, ...half.slice(0, -1).reverse().map(([u, v]): Pt => [-u, v])], h = top - y;
  q.box(m, -H5 + 0.08, H5 - 0.08, -0.2, -0.12, 0, 0.12, true); q.box(m, -H5, H5, -0.12, 0, 0, 0.27, true); shape(q, m, [[-H5 * 0.97, 0], [H5 * 0.97, 0], ...[...pts].reverse().slice(1, -1)], 0.05);
  coping(q, m, pts, 0.1, 0, 0.2); coping(q, m, pts, 0.09, 0, 0.32, 0.09); coping(q, LEAD5, pts, 0.03, 0, 0.35, 0.17);
  q.detail(0.08, () => {
    if (kind === 'shell') palmette(q, m, 0, 0.05, 0.08, 0.98, 0.56, 0.12, 9); else { palmette(q, m, 0, 0.16, 0.07, 0.42, 0.38, 0.09, 5); q.ball(m, [0, 0.14, 0.1], [0.13, 0.12, 0.09], 6); }
    for (const s of [-1, 1]) { const o = kind === 'swung' ? 0.4 : 0.62; stroke(q, m, [[s * 0.26, 0.08], [s * o, 0.2], [s * (o + 0.3), 0.06]], 0.06, 0.09); leaf(q, m, [s * o, 0.16], [s * (o + 0.24), 0.2], 0.12, 0.06, 0.06); }
  });
  // the panel: a flat frame, tendrils on both sides of the crown
  for (const s of [-1, 1]) { q.box(m, s * 1.42 - 0.045, s * 1.42 + 0.045, 0.55, h - 0.16, 0, 0.045); q.detail(0.06, () => { const at = (u: number, v: number): Pt => [s * u, h - 0.24 - v]; stroke(q, m, [at(1.28, 0.42), at(1.1, 0.12), at(0.84, 0.2), at(0.9, 0.4), at(1.02, 0.32)], 0.045, 0.05, 3); stroke(q, m, [at(0.84, 0.2), at(0.6, 0.06), at(0.42, 0.16), at(0.5, 0.26)], 0.04, 0.05, 3); for (const [a, b, c, d] of [[1.1, 0.14, 1.22, 0.02], [0.84, 0.2, 0.74, 0.36], [0.62, 0.07, 0.5, 0], [1.26, 0.4, 1.3, 0.58]]) leaf(q, m, at(a, b), at(c, d), 0.1, 0.035, 0.05, 0, true); }); }
  q.box(m, -1.465, 1.465, h - 0.2, h - 0.12, 0, 0.045);
});
const KINDS: Record<number, [Crown[], Crown[]]> = { 1: [['shell', 'point'], ['swung', 'round']], 2: [['shell', 'point', 'shell'], ['swung', 'round', 'swung']], 3: [['shell', 'point', 'shell', 'point'], ['swung', 'round', 'swung', 'round']] };
/** wooden frames before the wall round a pair of windows, sill under both, flat strips at their sides: middle, sill, head, end of the strips */
const pairDress = (p: Part, x: number, lo: number, hi: number, end: number): void => stamp(p, `tw pair ${(hi - lo).toFixed(2)}${(end - lo).toFixed(2)}`, x, lo, 0, (q) => {
  const h = hi - lo; for (const c of [-D5, D5]) { for (const s of [-1, 1]) q.box(BROWN, c + s * 0.655 - 0.045, c + s * 0.655 + 0.045, -0.02, h + 0.05, 0, 0.05); q.box(BROWN, c - 0.7, c + 0.7, h - 0.02, h + 0.07, 0, 0.06, true); q.box(BROWN, c - 0.7, c + 0.7, -0.07, 0.02, 0, 0.06, true); }
  q.box(T5, -H5, H5, -0.2, -0.09, 0, 0.21, true); q.box(LEAD5, -H5 - 0.02, H5 + 0.02, -0.09, -0.07, 0, 0.23, true); q.box(T5, -H5 + 0.08, H5 - 0.08, -0.28, -0.2, 0, 0.12); for (const s of [-1, 1]) q.box(T5, s * 1.52 - 0.05, s * 1.52 + 0.05, -0.07, end - lo, 0, 0.04);
});
/** two small carved panels under the first windows */
const lowPanels = (p: Part, x: number, y: number): void => stamp(p, 'tw low', x, y, 0, (q) => { for (const c of [-0.72, 0.72]) { q.box(T5, c - 0.62, c + 0.62, 0, 0.44, 0, 0.03); for (const v of [0.03, 0.41]) q.box(T5, c - 0.6, c + 0.6, v - 0.025, v + 0.025, 0.03, 0.055); q.detail(0.06, () => { for (const s of [-1, 1]) { stroke(q, T5, [[c, 0.12], [c + s * 0.2, 0.3], [c + s * 0.36, 0.18], [c + s * 0.48, 0.28]], 0.04, 0.045, 3); leaf(q, T5, [c + s * 0.2, 0.26], [c + s * 0.26, 0.12], 0.09, 0.03, 0.04, 0, true); } }); } });
/** curled leaves that carry the great cornice, smaller ones between them */
const leafConsoles = (long: number): Draw => (p) => { const n = Math.round(long / 1.02); for (let i = 0; i <= n; i++) { const x = 0.2 + (i * (long - 0.4)) / n; stamp(p, 'tw console', x, 15.92, 0, (q) => { const z: Pt[] = [[0, 0.02], [0.1, 0.12], [0.16, 0.3], [0.34, 0.5], [0.5, 0.68]]; for (let k = 0; k + 1 < z.length; k++) { const [a, b] = [z[k], z[k + 1]]; q.quad(T5, [-0.13, a[1], a[0]], [0.13, a[1], a[0]], [0.13, b[1], b[0]], [-0.13, b[1], b[0]]); for (const s of [-1, 1]) { const f: [V3, V3, V3, V3] = [[s * 0.13, a[1], 0], [s * 0.13, a[1], a[0]], [s * 0.13, b[1], b[0]], [s * 0.13, b[1], 0]]; q.quad(T5, ...(s < 0 ? f : [f[1], f[0], f[3], f[2]] as [V3, V3, V3, V3])); } } q.detail(0.07, () => { q.ball(T5, [0, 0.26, 0.22], [0.15, 0.1, 0.1], 6); for (const s of [-1, 1]) leaf(q, T5, [0, 0.12], [s * 0.2, 0.34], 0.14, 0.12, 0.08); }); }); if (i < n) { const c = x + (long - 0.4) / n / 2; p.detail(0.07, () => { for (const s of [-1, 1]) leaf(p, T5, [c, 16.16], [c + s * 0.26, 16.42], 0.17, 0.02, 0.07); leaf(p, T5, [c, 16.12], [c, 16.44], 0.15, 0.03, 0.07); }); } } };
/** wooden dormers under hipped roofs of old tiles */
const hipDormers = (xs: number[], y: number, back: number): Draw => (p) => { for (const x of xs) stamp(p, 'tw hip', x, y, -back, (q) => {
  const wood = '#6d4c37', tile = 'tile#7d6250', k = 0.62, h = 1.35, e = 0.28; q.box('#a39c8f', -k, k, 0, h, -2.2, -0.06); q.pane({ x: 0, w: 0.98, lo: 0.32, hi: 1.22 }, -0.05, 'sash#6d4c37', 2, 2, 0.06); for (const s of [-1, 1]) q.box(wood, s * (k - 0.07) - 0.08, s * (k - 0.07) + 0.08, 0, h, -0.1, 0.02); q.box(wood, -k, k, h - 0.12, h, -0.1, 0.03); q.box(wood, -k, k, 0.2, 0.32, -0.1, 0.04, true);
  const [a, b, z0, t] = [-k - e, k + e, 0.32, h + 0.72], y0 = h - 0.1; q.quad(tile, [a, y0, z0], [b, y0, z0], [0.06, t, -0.55], [-0.06, t, -0.55]); q.quad(tile, [b, y0, z0], [b, y0, -2.4], [0.06, t, -2.4], [0.06, t, -0.55]); q.quad(tile, [a, y0, -2.4], [a, y0, z0], [-0.06, t, -0.55], [-0.06, t, -2.4]); q.box(wood, a, b, y0 - 0.07, y0, -2.2, z0 - 0.02, true); q.quad(wood, [a, y0 - 0.07, -2.2], [b, y0 - 0.07, -2.2], [b, y0 - 0.07, z0 - 0.02], [a, y0 - 0.07, z0 - 0.02]);
}); };
/** gate between two narrowing pillars set at an angle, vases on them; the ledge between swings up and breaks into two scrolls over a cartouche with garlands */
pieces.twGate5 = (p, { x0: x }) => {
  const m = T5, g = new Part();
  for (const s of [-1, 1]) {
    const q = new Part(), taper = (w0: number, w1: number, y0: number, y1: number, d0: number, d1: number): void => { const [a, b, c, d]: Pt[] = [[-w0, d0], [w0, d0], [w1, d1], [-w1, d1]]; q.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]); q.quad(m, [-w0, y0, -0.4], [-w0, y0, d0], [-w1, y1, d1], [-w1, y1, -0.4]); q.quad(m, [w0, y0, d0], [w0, y0, -0.4], [w1, y1, -0.4], [w1, y1, d1]); };
    q.box(m, -0.27, 0.27, 0, 0.5, -0.4, 0.27); q.box(m, -0.23, 0.23, 0.5, 0.6, -0.4, 0.22, true); taper(0.15, 0.24, 0.6, 2.8, 0.13, 0.24); q.box(m, -0.3, 0.3, 2.8, 2.88, -0.4, 0.3, true); q.box(m, -0.22, 0.22, 2.88, 3.25, -0.4, 0.2); q.box(m, -0.34, 0.34, 3.25, 3.36, -0.4, 0.33, true); q.box(m, -0.26, 0.26, 3.36, 3.5, -0.4, 0.25); q.box(m, -0.32, 0.32, 3.5, 3.6, -0.4, 0.31, true); taper(0.24, 0.31, 3.6, 3.98, 0.22, 0.3);
    q.detail(0.07, () => { for (const [y, h] of [[2.9, 0.32], [3.62, 0.34]]) { palmette(q, m, 0, y, 0.24, 0.34, h, 0.08, 5); for (const t of [-1, 1]) leaf(q, m, [t * 0.06, y], [t * 0.24, y + h], 0.13, 0.25, 0.07); } });
    q.run([[-0.32, -0.3], [-0.32, 0.3], [0.32, 0.3], [0.32, -0.3]], [[-0.02, 3.98], [0.06, 4.04], [0.08, 4.14], [0.24, 4.24], [0.28, 4.34], [-0.3, 4.4]], m); q.box(m, -0.22, 0.22, 4.38, 4.62, -0.2, 0.22, true); q.curve(() => vase(q, m, 0, 4.6, 0.02, 1.05)); for (const t of [-1, 1]) stroke(q, m, [[t * 0.16, 5.0], [t * 0.34, 5.12], [t * 0.3, 5.4], [t * 0.2, 5.46]], 0.07, 0.05);
    g.add(q, s * 1.93, 0, 0.1, s * 0.5);
    const pts: Pt[] = [[1.62, 4.12], [1.3, 4.1], [1.08, 4.18], [0.88, 4.38], [0.66, 4.68], [0.42, 4.88], [0.2, 4.9], [0.06, 4.8]].map(([u, v]): Pt => [s * u, v]), l = s < 0 ? pts : [...pts].reverse(); coping(g, m, l, 0.1, 0, 0.26, -0.1); coping(g, m, l, 0.1, 0, 0.42); coping(g, LEAD5, l, 0.025, 0, 0.45, 0.1); curl(g, m, s * 0.24, 4.66, 0.15, -s, 0.1, 0.4);
    g.curve(() => garland(g, m, [[s * 0.4, 4.45], [s * 0.7, 4.02], [s * 1.0, 3.72], [s * 1.35, 3.84], [s * 1.45, 3.5]], 0.24, 0.1));
  }
  g.box(m, -1.62, 1.62, 4.0, 4.12, 0, 0.1); g.prism(m, [[-0.24, 3.3], [0.24, 3.3], [0.4, 4.3], [-0.4, 4.3]], 0, 0.22); g.curve(() => g.ball(m, [0, 3.98, 0.24], [0.46, 0.27, 0.09], 12)); mask(g, m, 0, 4.42, 0.2, 0.36); for (const s of [-1, 1]) coping(g, m, (s > 0 ? [[0.02, 3.56], [0.3, 3.62], [0.46, 3.82], [0.6, 4.08]] : [[-0.6, 4.08], [-0.46, 3.82], [-0.3, 3.62], [-0.02, 3.56]]) as Pt[], 0.08, 0.1, 0.34); coping(g, m, [[-0.6, 4.08], [-0.42, 4.16], [-0.2, 4.28], [0, 4.24], [0.2, 4.28], [0.42, 4.16], [0.6, 4.08]], 0.07, 0.1, 0.32); g.prism(m, [[-0.02, 3.56], [0.3, 3.62], [0.46, 3.82], [0.6, 4.1], [0.2, 4.3], [-0.2, 4.3], [-0.6, 4.1], [-0.46, 3.82], [-0.3, 3.62]], 0.1, 0.26); for (const s of [-1, 1]) { curl(g, m, s * 0.5, 4.16, 0.13, s, 0.16, 0.36); curl(g, m, s * 0.22, 3.6, 0.12, -s, 0.16, 0.36); leaf(g, m, [s * 0.1, 3.7], [0, 3.4], 0.16, 0.22, 0.08); }
  g.box('#2f2320', -0.17, 0.17, 3.02, 3.34, -0.14, 0.02); g.text('#c9b98f', '5', 0, 3.1, 0.18, 0.022, 0.004, 6, true); g.detail(0.05, () => { for (const s of [-1, 1]) for (const [u, r] of [[0.32, 0.13], [0.6, 0.11], [0.86, 0.08]]) g.arc(GOLD, s * u, 3.12 - u * u * 0.32, r - 0.025, r, -0.2, -0.16, 0, Math.PI * 2, 10); });
  p.add(g, x, 0, 0);
};
/** the Virgin on the globe among children's heads in an oval hollow: middle of the oval */
pieces.twVirgin5 = (p, { x0: x, y }) => {
  const m = '#d6d2c8', q = new Part(), n = 30, a = 0.7, b = 1.4, o = Array.from({ length: n }, (_, i): Pt => { const t = (i / n) * Math.PI * 2; return [Math.cos(t), Math.sin(t)]; }), at = ([u, v]: Pt, f: number, z: number): V3 => [u * (a + f), v * (b + f), z];
  o.forEach((s, i) => { const e = o[(i + 1) % n]; q.tri('#bfbab0', [0, 0, 0.012], at(s, 0, 0.03), at(e, 0, 0.03)); for (const [f, z, g, w] of [[0, 0.03, 0.02, 0.17], [0.02, 0.17, 0.1, 0.2], [0.1, 0.2, 0.16, 0]]) q.quad(m, at(s, f, z), at(s, g, w), at(e, g, w), at(e, f, z)); });
  q.curve(() => { // cloth in folds from the globe to the shoulders, leaning a little
    const robe: Array<[number, number, number, number]> = [[-0.82, 0.12, 0.24, 0.13], [-0.6, 0.08, 0.27, 0.15], [-0.3, 0.0, 0.23, 0.16], [0.02, 0.02, 0.18, 0.16], [0.26, 0.0, 0.18, 0.17], [0.46, -0.02, 0.2, 0.17], [0.6, -0.03, 0.09, 0.18]], K = 11;
    for (let i = 0; i + 1 < robe.length; i++) for (let k = 0; k < K; k++) { const pt = ([v, u, r, z]: [number, number, number, number], j: number): V3 => { const f = (j / K) * Math.PI, w = r * (1 + (i < 3 ? 0.13 : 0.05) * (j % 2 ? 1 : -1)); return [u - Math.cos(f) * w, v, z * 0.4 + Math.sin(f) * w * 0.85]; }; q.quad(m, pt(robe[i], k), pt(robe[i], k + 1), pt(robe[i + 1], k + 1), pt(robe[i + 1], k)); }
    q.limb(m, [0.16, 0.44, 0.12], [0.34, 0.0, 0.1], 0.08, 0.13, 6); q.limb(m, [0.34, 0.0, 0.1], [0.24, -0.5, 0.12], 0.13, 0.06, 6); q.limb(m, [-0.16, 0.05, 0.24], [0.2, -0.3, 0.26], 0.06, 0.09, 6);
    q.ball(m, [-0.04, 0.77, 0.2], [0.095, 0.125, 0.1], 8); q.limb(m, [-0.18, 0.5, 0.2], [0.04, 0.36, 0.34], 0.065, 0.05, 6); q.limb(m, [0.14, 0.5, 0.2], [0.1, 0.44, 0.34], 0.065, 0.05, 6); q.limb(m, [0.06, 0.38, 0.33], [0.1, 0.62, 0.34], 0.05, 0.03, 6); q.ball('metal#b9995a', [0.16, -0.92, 0.13], [0.24, 0.2, 0.13], 10);
    for (const [u, v, r] of [[-0.42, 0.98, 0.09], [0.24, 1.0, 0.09], [0.42, 0.92, 0.09], [0.5, 0.05, 0.09], [-0.42, -0.92, 0.1], [-0.2, -1.12, 0.1], [0.2, -1.28, 0.1]]) { q.ball(m, [u, v, 0.12], r, 7); for (const s of [-1, 1]) leaf(q, m, [u, v - 0.06], [u + s * 0.2, v + 0.05], 0.13, 0.08, 0.06); }
    for (const [u, v] of [[-0.44, 0.2], [0.42, -0.3]]) { q.ball(m, [u, v, 0.13], [0.09, 0.15, 0.09], 7); q.ball(m, [u - 0.02, v + 0.22, 0.14], 0.075, 7); q.limb(m, [u, v - 0.1, 0.14], [u + 0.05, v - 0.38, 0.14], 0.055, 0.03, 5); q.limb(m, [u, v + 0.1, 0.15], [u + 0.18, v + 0.26, 0.17], 0.035, 0.025, 5); }
  });
  q.arc(GOLD, -0.04, 0.8, 0.19, 0.215, 0.12, 0.14, 0, Math.PI * 2, 16); q.detail(0.03, () => { for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2; q.ball(GOLD, [-0.04 + Math.cos(t) * 0.2, 0.8 + Math.sin(t) * 0.2, 0.14], 0.022, 4); } }); for (const s of [-1, 1]) curl(q, m, s * 0.24, -1.5, 0.1, -s, 0.04, 0.2); q.ball(m, [0, 1.62, 0.08], [0.07, 0.1, 0.07], 6);
  p.add(q, x, y, 0);
};
/** ground floor of black boxes: [middle, width, whether there is a door], the board over all of them */
const darkShops = (long: number, list: Array<[number, number, boolean]>, kind: Hole['kind'], wall: Mat, span: Pt | null, gate?: number): Draw => (p, at) => {
  ground(long, 4.1, [...list.map(([x, w, enter]): Hole => ({ x, w, lo: enter ? 0.05 : 0.35, hi: 3.25, is: 'shop', kind, m: BLACK, enter, deep: 0.1 })), ...(gate ? [{ x: gate, w: 2.8, hi: 3.4, rise: 0.92, is: 'gate', m: WOOD5, trim: 0.24, tm: T5, td: 0.14, deep: 0.26, leaves: 2, parts: [0.38, 0.8] } as Hole] : [])], { wall, foot: wall === W5 ? 0.35 : 0, footM: '#a8a49c' })(p, at);
  const boards: Pt[] = span ? [span] : list.map(([x, w]): Pt => [x - w / 2 - 0.12, x + w / 2 + 0.12]); for (const [a, b] of boards) { p.box(BLACK, a, b, 3.27, 3.86, 0, 0.2, true); p.box(BLACK, a - (span ? 0 : 0.05), b + (span ? 0 : 0.05), 3.86, 3.98, 0, 0.32, true); }
  for (const [x, w] of list) for (const s of [-1, 1]) for (const [u, z] of [[0.05, 0.18], [0.12, 0.13]]) p.box(BLACK, x + s * (w / 2 + u) - 0.045, x + s * (w / 2 + u) + 0.045, 0, 3.27, 0, z);
};
pieces.twShops50 = darkShops(2.08, [[0.62, 0.9, false], [1.52, 0.66, false]], 'luxury', BLACK, [0, 2.1]);
pieces.twShops51 = all(darkShops(9.2, [[1.55, 2.3, false], [4.6, 1.7, true], [7.5, 2.5, false]], 'luxury', BLACK, [-0.1, 9.2]), (p) => { p.text('#d8c69a', 'LOUIS VUITTON', 4.6, 3.42, 0.3, 0.202, 0.03, 6.6); letters(p, 1.55, 3.38, 0.4, 0.202, '#d8c69a'); letters(p, 7.6, 3.38, 0.4, 0.202, '#d8c69a'); });
pieces.twShops52 = all(darkShops(10.28, [[1.7, 2.6, false], [4.9, 2.0, true], [8.0, 2.8, false]], 'bags', '#2a2624', [0, 9.75]), (p) => p.text('#d9d5cb', 'BOTTEGA VENETA', 4.9, 3.46, 0.22, 0.202, 0.02, 6.4));
pieces.twShops53 = all(darkShops(19.6, [[7.45, 3.2, false], [12.0, 3.4, true], [16.8, 3.4, false]], 'fashion', W5, null, 2.7), (p) => { for (const x of [7.45, 12.0, 16.8]) p.text('#d9d5cb', 'VALENTINO', x, 3.46, 0.22, 0.202, 0.02, 6.4); });
for (const i of [1, 2, 3]) {
  const { xs, long } = S5[i], [low, high] = KINDS[i];
  pieces[`twDress5${i}`] = all((p) => xs.forEach((x, k) => { pairDress(p, x, 5.0, 7.2, 7.45); pairDress(p, x, 9.45, 11.65, 11.85); pairDress(p, x, 13.75, 15.75, 15.8); crownHood(p, x, 7.66, 9.22, low[k]); crownHood(p, x, 12.06, 13.52, high[k]); if (i !== 3 || k) lowPanels(p, x, 4.24); }), leafConsoles(long), hipDormers(xs, 18.1, 0.3));
}
// the great cornice in one piece over the three lengths
const P5: Pt[] = [[-69.5, -413.7], [-61.49, -418.23], [-52.81, -423.74], [-37.22, -435.62]];
pieces.twCornice5 = (p) => { const [a, b] = [P5[0], P5[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], path = P5.map(([x, z]): Pt => [(x - a[0]) * u[0] + (z - a[1]) * u[1], -(x - a[0]) * u[1] + (z - a[1]) * u[0]]); p.run(path, [[0, 15.8], [0.08, 15.84], [0.08, 15.92], [0, 15.94]], T5); p.run(path, [[0, 16.5], [0.62, 16.56], [0.64, 16.72], [0.74, 16.8], [0.76, 16.92], [0.88, 17.06], [0.9, 17.22]], T5); p.run(path, [[0.9, 17.22], [0.98, 17.24], [0.98, 17.32], [0.9, 17.34], [-0.3, 17.62]], 'metal#7b8083'); };
// teeth down the corner
pieces.twTeeth5 = (p) => { for (let y = 4.2; y < 15.7; y += 0.36) p.box(T5, -0.03, 0.2, y, y + 0.22, 0, 0.05, true); };
/** the narrow windows of the strip in wide brown frames, a small shield in stucco over two of them */
/** end of the house towards the passage of the Tuchlaubenhof, below the ledge */
pieces.twEnd5 = (p) => { p.wall(W5, 0, 0.98, 0, 4.1, []); p.box('#a7a297', 0, 0.98, 0, 0.3, 0, 0.03); };
pieces.twStrip5 = (p) => { for (const [lo, hi] of [[5.05, 7.2], [9.45, 11.5], [13.8, 15.6]]) { for (const s of [-1, 1]) p.box(BROWN, 0.68 + s * 0.47 - 0.07, 0.68 + s * 0.47 + 0.07, lo - 0.12, hi + 0.12, 0, 0.06); for (const y of [lo - 0.14, hi]) p.box(BROWN, 0.14, 1.22, y, y + 0.14, 0, 0.07, true); } for (const y of [7.85, 12.1]) stamp(p, 'tw shield', 0.9, y, 0, (q) => { q.curve(() => q.ball('#a8a294', [0, 0.2, 0.03], [0.13, 0.18, 0.06], 7)); for (const s of [-1, 1]) { curl(q, '#a8a294', s * 0.17, 0.3, 0.07, s, 0, 0.07); curl(q, '#a8a294', s * 0.15, 0.06, 0.06, -s, 0, 0.06); } palmette(q, '#a8a294', 0, 0.36, 0, 0.28, 0.14, 0.05, 5); }); };
const pairAt = (s: { xs: number[]; long: number }): number[] => s.xs.flatMap((x) => [(x - D5) / s.long, (x + D5) / s.long]);
const N5: FrontPlan = {
  house: 'w107971611', photos: ['commons:Tuchlauben 5 Version 1.jpg', 'commons:Tuchlauben 5 Version 2.jpg'], shop: -1, open: true, bare: [15, 0, 1, 2, 3], top: 17.3, wall: W5, trim: T5, sashes: BROWN, rough: W5,
  lines: S5.map((s, i) => ({ edges: [[15], [0], [1], [2], [3]][i], at: s.at, rows: i === 0 ? { 1: { w: 0.8, sash: [1, 3] }, 2: { w: 0.8, lo: 9.45, hi: 11.5, sash: [1, 3] }, 3: { w: 0.8, lo: 13.8, hi: 15.6, sash: [1, 3] } } : i < 4 ? { 1: { at: pairAt(s) }, 2: { at: pairAt(s) }, 3: { at: pairAt(s) } } : undefined })) as FrontPlan['lines'],
  rows: [NONE, { y: [4.1, 9.2], w: 1.24, lo: 5.0, hi: 7.2, frame: 0, head: 'none', sash: [2, 3] }, { y: [9.2, 13.5], w: 1.24, lo: 9.45, hi: 11.65, frame: 0, head: 'none', sash: [2, 3] }, { y: [13.5, 17.3], w: 1.24, lo: 13.75, hi: 15.75, frame: 0, head: 'none', sash: [2, 3] }],
  members: [
    { is: 'belt', y: [4.0, 4.14], d: 0.14 }, { is: 'cornice', line: 0, y: [17.1, 17.3], d: 0.1, under: 'none' }, { is: 'cornice', line: 4, y: [16.5, 17.3], d: 0.5, under: 'none' },
    S5[0].put('twShops50'), S5[0].put('twStrip5'), S5[1].put('twCornice5'), S5[1].put('twTeeth5'), ...[1, 2, 3].flatMap((i) => [S5[i].put(`twShops5${i}`), S5[i].put(`twDress5${i}`)]), S5[3].put('twGate5', 2.7), S5[3].put('twVirgin5', 5.3, 7.1), S5[4].put('twEnd5'),
    { is: 'sign', line: 2, at: spot(S5[2].at, 3.3 / 10.28), y: 3.6, sign: { w: 1.5, h: 0.36, s: ['BOTTEGA VENETA'], m: '#1d1c1c', ink: '#d9d5cb' } }, { is: 'sign', line: 3, at: spot(S5[3].at, 5.6 / 19.6), y: 3.6, sign: { w: 1.2, h: 0.36, s: ['VALENTINO'], m: '#1d1c1c', ink: '#d9d5cb' } },
  ] as FrontMember[],
};
export const fronts: FrontPlan[] = [N3, N5];
