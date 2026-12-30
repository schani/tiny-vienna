import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { type Mat, Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { blackletter } from './blackletter';
import { all, curl, type Draw, ground, type Hole, IRON, type Pt } from './laneKit';

/** Tuchlauben 13 and 15: the cream house whose middle swells out over a deep shop front, the yellow corner house with green copper bowls over its shops. */
export const pieces: Pieces = {};
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, WHITE = 'sash#dcdcd8', BLACK = 'sash#1f2022';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long); return { at, long, xs, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};

// ---------------------------------------------------------------- 13
const W13 = '#d3d1c9', T13 = '#d6d4cd', LOW13 = '#b9b5ad', GREY13 = '#8b8d8f', CAP13 = 'metal#4b5257';
// The outline in the city's model is that of the ground floor: a shop that stands out at the left, a recess, the corner. The storeys above run on in one line.
// Places as seen along the wall of the recess (its left end is 0): the seam to no. 11, the end of the part that stands out, the corner of Kleeblattgasse.
const SEAM: Pt = [-7.66, 2.52], STEP: Pt = [0.06, 1.4], CORNER: Pt = [10.74, 0.19];
const RIGHT = Math.hypot(CORNER[0] - STEP[0], CORNER[1] - STEP[1]), dir: Pt = [(CORNER[0] - STEP[0]) / RIGHT, (CORNER[1] - STEP[1]) / RIGHT];
/** x along the wall from the step to the corner, z before it */
const out = ([x, z]: Pt): Pt => [STEP[0] + dir[0] * x - dir[1] * z, STEP[1] + dir[1] * x + dir[0] * z];
const BOW = ([[0, 0], [0, 0.3], [0.42, 0.3], [1.72, 0.74], [2.02, 0.82], [4.02, 0.82], [4.32, 0.74], [5.62, 0.3], [6.04, 0.3], [6.04, 0]] as Pt[]).map(out);
const UP13: Pt[] = [SEAM, ...BOW, CORNER], FLAT13: Pt[] = [SEAM, STEP, CORNER];
interface Wall13 { a: Pt; b: Pt; /** strips in courses */ strips: Pt[]; /** windows of the four storeys: [middle, width] */ wins: Pt[][] }
const trio = (x: number, w: number, s: number): Pt[] => [[x - s, w], [x, w], [x + s, w]], duo = (x: number, w: number, s: number): Pt[] => [[x - s, w], [x + s, w]];
const L13 = Math.hypot(SEAM[0] - STEP[0], SEAM[1] - STEP[1]), WALLS13: Wall13[] = [
  { a: SEAM, b: STEP, strips: [[0, 2.1], [L13 - 1.35, L13 - 0.1]], wins: [duo(4.25, 1.05, 0.95), [[4.25, 1.9]], [[4.25, 1.9]], trio(4.25, 0.58, 0.98)] },
  { a: BOW[0], b: BOW[1], strips: [], wins: [] }, { a: BOW[1], b: BOW[2], strips: [[0, 0.42]], wins: [] },
  { a: BOW[2], b: BOW[3], strips: [], wins: [[], [[0.72, 0.66]], [[0.72, 0.66]], [[0.72, 0.56]]] }, { a: BOW[3], b: BOW[4], strips: [], wins: [] },
  { a: BOW[4], b: BOW[5], strips: [], wins: [duo(1, 0.98, 0.52), [[1, 1.4]], [[1, 1.4]], duo(1, 0.56, 0.52)] }, { a: BOW[5], b: BOW[6], strips: [], wins: [] },
  { a: BOW[6], b: BOW[7], strips: [], wins: [[], [[0.61, 0.66]], [[0.61, 0.66]], [[0.61, 0.56]]] }, { a: BOW[7], b: BOW[8], strips: [[0, 0.42]], wins: [] }, { a: BOW[8], b: BOW[9], strips: [], wins: [] },
  { a: BOW[9], b: CORNER, strips: [[0.1, 0.42], [3.3, 4.75]], wins: [duo(1.85, 1.0, 0.78), [[1.85, 1.8]], [[1.85, 1.8]], trio(1.85, 0.56, 0.9)] },
];
const ROWS13: Array<{ y: Pt; lo: number; hi: number }> = [{ y: [8.6, 12.9], lo: 9.6, hi: 11.95 }, { y: [12.9, 17], lo: 13.75, hi: 15.95 }, { y: [17, 20.9], lo: 17.7, hi: 19.9 }, { y: [20.9, 24.45], lo: 21.35, hi: 23.55 }];
const upper13: Draw = (p) => {
  for (const w of WALLS13) p.on(w.a, w.b, (s, long) => ROWS13.forEach((r, k) => {
    const list = (w.wins[k] ?? []).map(([x, wide]) => ({ x, w: wide, lo: r.lo, hi: r.hi })); s.wall(W13, 0, long, r.y[0], r.y[1], list, 0, 0.2);
    for (const v of list) {
      s.casement(v, -0.17, WHITE, v.w > 1.6 ? 4 : v.w > 0.9 ? 2 : 1, 2); const [a, b] = [v.x - v.w / 2, v.x + v.w / 2];
      s.box(T13, Math.max(0.02, a - 0.12), Math.min(long - 0.02, b + 0.12), v.lo - 0.12, v.lo, 0, 0.13, true);
      if (k === 1 || k === 2) { const f = Math.min(0.17, a - 0.02, long - b - 0.02); s.box(T13, a - f, a, v.lo, v.hi + 0.17, 0, 0.045); s.box(T13, b, b + f, v.lo, v.hi + 0.17, 0, 0.045); s.box(T13, a, b, v.hi, v.hi + 0.17, 0, 0.045); s.box('#b9b8b2', a + 0.02, b - 0.02, v.hi - 0.24, v.hi, -0.15, -0.09); }
      if (k === 0) s.detail(0.04, () => { for (let y = v.hi - 0.05; y > v.hi - 0.75; y -= 0.09) s.box('#77746d', a + 0.03, b - 0.03, y - 0.05, y, -0.14, -0.1); });
    }
    // the first and the last storey are in courses all over, those between only at their edges
    for (const [a, b] of k === 0 || k === 3 ? [[0.02, long - 0.02] as Pt] : w.strips) if (long > 0.4 && b - a > 0.2) s.courses(W13, a, b, r.y[0] + (k === 3 ? 0.5 : 0.25), r.y[1] - (k === 3 ? 0.55 : 0.3), 0, 0.045, 0.46, list, 0, 0.05);
  }));
  const run = (path: Pt[], prof: Pt[], m: Mat): void => p.run(path, prof.map(([o, y]): [number, number] => [o, y]), m);
  run(UP13, [[0, 12.5], [0.1, 12.62], [0.1, 12.8], [0.34, 12.95], [0.34, 13.06], [0, 13.2]], T13); run(UP13, [[0, 13.2], [0.07, 13.22], [0.07, 13.62], [0, 13.64]], T13);
  run(UP13, [[0, 20.62], [0.08, 20.68], [0.08, 20.84], [0, 20.88]], T13); run(UP13, [[0, 21.0], [0.14, 21.1], [0.14, 21.22], [0, 21.28]], T13);
  run(UP13, [[0, 23.85], [0.07, 23.9], [0.07, 24.0], [0, 24.03]], T13); run(UP13, [[0, 24.05], [0.18, 24.22], [0.5, 24.34], [0.56, 24.36]], T13); run(UP13, [[0.56, 24.36], [0.56, 24.5], [0, 24.62]], CAP13);
  p.box(W13, CORNER[0] - 0.12, CORNER[0], 8.6, 24.5, -0.05, CORNER[1] - 0.004); p.box(LOW13, CORNER[0] - 0.12, CORNER[0], 4.4, 8.6, -0.05, 0.176);
  // roof between this line and the one behind, underside over the recess
  const back = (i: number): [number, number, number] => [UP13[i][0], 25.25, Math.min(UP13[i][1] - 0.4, 0)];
  for (let i = 0; i + 1 < UP13.length; i++) if (Math.abs(UP13[i][0] - UP13[i + 1][0]) > 0.05) { const [a, b] = [UP13[i], UP13[i + 1]]; p.quad(CAP13, [a[0], 24.6, a[1]], [b[0], 24.6, b[1]], back(i + 1), back(i)); if (i) p.quad(T13, [a[0], 8.6, -0.05], [b[0], 8.6, -0.05], [b[0], 8.6, b[1]], [a[0], 8.6, a[1]], 0.8); }
  run([STEP, ...BOW, CORNER], [[0, 8.6], [0.08, 8.62], [0.12, 8.78], [0.2, 8.92], [0.2, 9.0], [0, 9.08]], T13); run([SEAM, STEP], [[0, 8.4], [0.1, 8.5], [0.14, 8.7], [0.36, 8.86], [0.36, 8.94]], T13); run([SEAM, STEP], [[0.36, 8.94], [0.36, 9.0], [0, 9.2]], CAP13);
};
/** the part that stands out: black portal of the cinema's shop, grey stone, the narrow glass front beside it; two windows above */
const low13: Draw = (p) => {
  p.on(SEAM, STEP, (s, long) => {
    ground(long, 4.75, [{ x: 2.35, w: 2.5, lo: 0.04, hi: 3.0, is: 'shop', kind: 'books', m: BLACK, enter: true, deep: 0.3 }, { x: 5.95, w: 2.9, lo: 0.04, hi: 3.45, is: 'shop', kind: 'fashion', m: BLACK, enter: true, deep: 0.25 }], { wall: '#a8a19f' })(s, { x0: 0, y: 0 } as never);
    s.box('#55575a', 0, 4.3, 3.9, 4.75, 0, 0.05); s.box('#55575a', 0, 0.75, 0, 3.9, 0, 0.05); s.box('#232326', 0.75, 4.2, 2.45, 3.95, 0, 0.32); s.box('#232326', 0.75, 1.08, 0, 2.45, 0, 0.3); s.box('#232326', 3.62, 4.2, 0, 2.45, 0, 0.3);
    for (const [t, y] of [['ACTORS', 2.98], ['STUDIO', 2.62]] as Array<[string, number]>) s.text('#e6e6e4', t, 1.45, y, 0.27, 0.32, 0.02, 6.6);
    s.arc('#cfcfce', 3.5, 3.15, 0, 0.62, 0.32, 0.46, 0, Math.PI * 2, 24); s.arc('#8f9092', 3.5, 3.15, 0.6, 0.64, 0.3, 0.47, 0, Math.PI * 2, 24); s.text('#b0383c', 'Actors', 3.5, 3.18, 0.26, 0.46, 0.015, 6.6, true); s.text('#55575a', 'STUDIO', 3.5, 2.86, 0.16, 0.46, 0.012, 6.6);
    s.box('#1c1c1e', 4.4, long - 0.06, 3.45, 3.8, 0, 0.3); s.text('#e6e6e4', 'LIMAA', 5.95, 3.54, 0.18, 0.3, 0.015, 6.6);
    // the shop's board stands out from the corner over the recess
    const wins = [{ x: 2.35, w: 1.7, lo: 5.65, hi: 7.7 }, { x: 5.75, w: 1.7, lo: 5.65, hi: 7.7 }]; s.wall(LOW13, 0, long, 4.75, 8.45, wins, 0, 0.2);
    for (const v of wins) { s.casement(v, -0.16, 'sash#a9a59b', 3, 2); s.box(LOW13, v.x - 0.98, v.x + 0.98, 5.52, 5.65, 0, 0.12, true); } for (const [a, b] of [[0, 0.7], [3.75, 4.3], [7.1, long]]) s.box(LOW13, a, b, 4.8, 8.2, 0, 0.05); s.box(LOW13, 0, long, 8.0, 8.2, 0, 0.08, true);
  });
  p.box(LOW13, STEP[0] - 0.4, STEP[0], 0, 8.45, 0, STEP[1] - 0.01); p.box('#1a1a1c', STEP[0], STEP[0] + 0.14, 3.7, 5.15, 0.12, 1.5); { const q = new Part(); q.box('#1a1a1c', 0, 1.15, 3.75, 5.1, 0, 0.1); q.text('#e6e6e4', 'LIMAA', 0.57, 3.95, 0.24, 0.1, 0.015, 6.6); q.detail(0.03, () => { for (const x of [0.36, 0.5, 0.64, 0.78]) q.box('#e6e6e4', x - 0.015, x + 0.015, 4.4, 4.85, 0.1, 0.11); q.box('#e6e6e4', 0.36, 0.78, 4.6, 4.63, 0.1, 0.11); }); p.add(q, STEP[0] + 0.02, 0, 1.42); }
};
/** the recess: glass from the floor to the awning, three windows above, the wall runs on over the niche of the door */
const recess13: Draw = (p) => {
  p.wall(LOW13, 0, 10.74, 4.45, 8.65, [{ x: 0.95, w: 1.0, lo: 5.7, hi: 7.7 }, { x: 2.6, w: 1.0, lo: 5.7, hi: 7.7 }, { x: 5.0, w: 1.0, lo: 5.7, hi: 7.7 }, { x: 8.0, w: 1.75, lo: 5.7, hi: 7.7 }], 0.18, 0.14);
  for (const [x, w] of [[0.95, 1], [2.6, 1], [5.0, 1], [8.0, 1.75]]) { p.casement({ x, w, lo: 5.7, hi: 7.7 }, 0.05, 'sash#a9a59b', w > 1.2 ? 3 : 2, 2); p.box(LOW13, x - w / 2 - 0.12, x + w / 2 + 0.12, 5.57, 5.7, 0.18, 0.29, true); }
  p.box(LOW13, 0.02, 10.74, 4.35, 4.5, 0, 0.26, true); p.box(LOW13, 0, 10.74, 8.0, 8.16, 0.18, 0.25, true);
  p.box('#8f8f8c', 0.7, 1.2, 7.1, 7.55, 0.1, 0.62); // the cooler in the window
  const post = (x: number): void => p.box('metal#2a2c2f', x - 0.05, x + 0.05, 0, 4.35, -0.08, 0.06); p.shop('fashion2', 0.1, 6.5, 0.12, 4.3, -0.05, { frame: 'metal#2a2c2f', unit: [0, 3.2] as Pt, door: false }); for (const x of [0.06, 2.2, 4.35, 6.54, 9.6, 10.68]) post(x); p.box('metal#2a2c2f', 0, 6.58, 2.75, 2.85, -0.07, 0.05); p.box('#3a3b3d', 0, 6.58, 0, 0.12, -0.08, 0.06, true);
  // niche of the door beside the glass, its ceiling, the glazed corner
  const steel = 'metal#2a2c2f', glass = (a: Pt, b: Pt, door: boolean): void => p.on(a, b, (s, long) => { s.shop('fashion2', 0.05, long - 0.05, 0.1, 4.3, -0.04, { frame: steel, unit: [0, long] as Pt, door }); s.box(steel, 0, long, 2.75, 2.85, -0.04, 0.04); s.box('#3a3b3d', 0, long, 0, 0.1, -0.05, 0.05, true); for (const x of [0.03, long - 0.03]) s.box(steel, x - 0.03, x + 0.03, 0, 4.35, -0.05, 0.05); });
  glass([6.585, 0], [8.83, -1.28], true); p.on([8.83, -1.28], [9.55, 0], (s, long) => s.wall(LOW13, 0, long, 0, 4.4)); glass([9.55, 0], [10.74, 0], false); glass([10.74, 0], [11.31, -0.6], false);
  p.tri('#c9c7c1', [6.585, 4.38, 0], [8.83, 4.38, -1.28], [9.55, 4.38, 0]); p.tri('#7d7b76', [6.585, 0.03, 0], [9.55, 0.03, 0], [8.83, 0.03, -1.28]);
  p.box('#e8e7e4', 5.2, 6.4, 3.0, 3.35, 0.0, 0.03); p.text('#3a3b3d', 'HANRO', 5.8, 3.07, 0.2, 0.03, 0.012, 6.6);
};
pieces.tnFront13 = all(upper13, low13, recess13);
/** grey floor under the flat roof, set back behind the cornice */
pieces.tnAttic13 = (p) => { p.wall('#a9adb0', -4.5, 8.6, 24.7, 27.5, [-3, -0.4, 2.2, 4.8, 7.2].map((x) => ({ x, w: 1.6, lo: 25.5, hi: 27.0 })), -0.9, 0.2); for (const x of [-3, -0.4, 2.2, 4.8, 7.2]) p.casement({ x, w: 1.6, lo: 25.5, hi: 27.0 }, -1.05, 'sash#6d747a', 2, 1); p.box('#a9adb0', 8.4, 8.6, 24.7, 27.5, -4.5, -0.9); p.box('#a9adb0', -4.5, -4.3, 24.7, 27.5, -4.5, -0.9); p.box(CAP13, -4.8, 9.1, 27.5, 27.68, -4.6, -0.4, true); };
const lane = (long: number, xs: number[], doors: number[]): Draw => ground(long, 4.45, xs.map((x, i): Hole => doors.includes(i) ? { x, w: 1.6, hi: 3.0, is: 'door', m: 'sash#4a4038', leaves: 2, fan: 2.35 } : { x, w: 1.3, lo: 1.1, hi: 3.1, is: 'window', m: WHITE, sash: [2, 2] }), { wall: LOW13, foot: 0.6, footM: '#87857f' });
const SIDE13 = [place(6, 7.53, [1.9, 5.4]), place(8, 40.3, Array.from({ length: 13 }, (_, k) => 1.9 + k * 3.04))];
pieces.tnLane0 = ground(7.53, 4.45, [{ x: 2.0, w: 2.9, lo: 0.3, hi: 3.5, is: 'shop', kind: 'fashion2', m: 'metal#2a2c2f' }, { x: 5.5, w: 1.5, lo: 1.1, hi: 3.1, is: 'window', m: WHITE, sash: [2, 2] }], { wall: LOW13, foot: 0.6, footM: '#87857f' });
pieces.tnLane1 = lane(40.3, SIDE13[1].xs, [3, 9]);
/** green oval of the inn round the corner on an iron arm, the small board under the arm */
pieces.tnBeisl = (p, { x0: x }) => { const q = new Part(); for (const y of [5.55, 4.3]) q.limb(IRON, [0, y, 0], [0, y, 1.75], 0.025, 0.02, 5); q.limb(IRON, [0, 4.3, 0.06], [0, 5.55, 0.06], 0.02, 0.02, 4); q.detail(0.03, () => { for (const z of [0.3, 0.55, 0.8]) q.limb(IRON, [0, 5.5, z], [0, 5.05, z - 0.18], 0.014, 0.014, 4); }); for (const s of [1, -1]) { const b = new Part(); b.arc('#2f6a45', 0, 0, 0, 0.52, 0, 0.05, 0, Math.PI * 2, 24); b.arc('#c9c8bb', 0, 0, 0.47, 0.5, 0.05, 0.06, 0, Math.PI * 2, 24); b.text('#eceae0', 'Gösser', 0, 0.02, 0.2, 0.05, 0.01, 6.6, true); b.text('#eceae0', 'KERN BEISL', 0, -0.2, 0.12, 0.05, 0.01, 6.6); q.add(b, 0, 4.95, 1.3, (s * Math.PI) / 2); const c = new Part(); c.box('#c98f3c', -0.42, 0.42, 0, 0.26, 0, 0.03); c.text('#3a2a18', 'KERN BEISL', 0, 0.07, 0.12, 0.03, 0.01, 6.6); q.add(c, 0, 4.34, 0.5, (s * Math.PI) / 2); } p.add(q, x, 0, 0); };
const REC = [place(0, 1.32, []), place(1, 6.585, []), place(2, 2.59, []), place(3, 1.47, []), place(4, 1.19, [])];
/** the walls of these edges stand in the pieces */
const AWAY = Object.fromEntries([1, 2, 3, 4, 5].map((k) => [k, { y: [-1, -0.9] as Pt, at: [] as number[] }]));
const N13: FrontPlan = {
  house: 'context-680', photos: ['commons:Wohn- und Geschäftshaus Tuchlauben 13, Vienna.jpg'], shop: -1, open: true, bare: [15, 16, 17, 18, 19, 20, 21, 28, 30], top: 24.5, wall: W13, trim: T13, sashes: WHITE, rough: W13,
  lines: [...[22, 23, 24, 25, 26].map((e) => ({ edges: [e], at: [] as number[], rows: AWAY })), { edges: [27], at: [] }, { edges: [28], at: SIDE13[0].at }, { edges: [29], at: [] }, { edges: [30], at: SIDE13[1].at }, ...[15, 16, 17, 18, 19, 20, 21].map((e) => ({ edges: [e], at: [] as number[], rows: AWAY }))] as FrontPlan['lines'],
  rows: [
    NONE,
    { y: [4.45, 8.7], w: 1.25, lo: 5.7, hi: 7.7, frame: 0, sill: true, head: 'none', sash: [2, 2], wall: LOW13 },
    { y: [8.7, 12.9], w: 1.2, lo: 9.6, hi: 11.9, frame: 0, sill: true, head: 'none', sash: [2, 2], face: 'joints', course: 0.46, deep: 0.04 },
    { y: [12.9, 17], w: 1.2, lo: 13.75, hi: 15.95, frame: 0.15, sill: true, head: 'none', sash: [2, 2] },
    { y: [17, 20.9], w: 1.2, lo: 17.7, hi: 19.9, frame: 0.15, sill: true, head: 'none', sash: [2, 2] },
    { y: [20.9, 24.5], w: 1.1, lo: 21.35, hi: 23.5, frame: 0, sill: true, head: 'none', sash: [2, 2], face: 'joints', course: 0.46, deep: 0.04 },
  ],
  members: [
    ...[[8.6, 9.05, 0.2], [12.62, 13.12, 0.3], [20.95, 21.25, 0.14]].map(([a, b, d]): FrontMember => ({ is: 'belt', line: [5, 6, 7, 8], y: [a, b], d } as FrontMember)), { is: 'cornice', line: [5, 6, 7, 8], y: [24.05, 24.5], d: 0.56, under: 'none', roof: CAP13 },
    REC[1].put('tnFront13'), REC[1].put('tnAttic13'), SIDE13[0].put('tnLane0'), SIDE13[1].put('tnLane1'), SIDE13[0].put('tnBeisl', 0.35),
    { is: 'awning', line: 1, at: [3.3 / 6.585], w: 6.4, y: 4.3, awning: { m: '#cdbfbd', d: 0.9, drop: 0.35, valance: 0.28, s: 'HANRO', ink: '#3b3437' } },
  ] as FrontMember[],
};

// ---------------------------------------------------------------- 15: the yellow corner house, every storey with another dress of its windows
const W15 = '#bdae88', T15 = '#c2b48f', LOW15 = '#b8a982', RED15 = 'sash#4f2f2a', COPPER15 = 'metal#74877e', PALE15 = '#c9c6bc';
const S15 = [place(0, 27.38, Array.from({ length: 9 }, (_, k) => 1.6 + k * 3.03)), place(1, 2.09, [1.045]), place(2, 12.22, [1.55, 4.6, 7.65, 10.7])];
/** scrolled bracket with leaves beside the arched windows, its ledge above */
const scroll15 = (xs: number[], y: number): Draw => (p) => { for (const x of xs) for (const s of [-1, 1]) stamp(p, 'tn scroll', x + s * 0.92, y, 0, (q) => { q.box(T15, -0.17, 0.17, -0.55, 0, 0, 0.12); curl(q, T15, 0, -0.17, 0.17, 1, 0.1, 0.36); q.box(T15, -0.19, 0.19, -0.02, 0.05, 0, 0.4, true); q.detail(0.05, () => { for (const u of [-0.09, 0, 0.09]) q.limb(T15, [u, -0.18, 0.34], [u, -0.62, 0.13], 0.04, 0.03, 4); leaf(q, T15, [0, -0.4], [0, -0.74], 0.24, 0.1, 0.06); }); }); };
/** flat strip with a leafy capital on both sides of a window, a panel in it */
const strips15 = (xs: number[], y0: number, y1: number): Draw => (p) => { for (const x of xs) for (const s of [-1, 1]) stamp(p, `tn strip ${(y1 - y0).toFixed(2)}`, x + s * 0.86, y0, 0, (q) => { const h = y1 - y0; q.box(T15, -0.17, 0.17, 0, h, 0, 0.09); q.box(T15, -0.2, 0.2, 0, 0.14, 0, 0.12, true); q.detail(0.04, () => { for (const u of [-0.1, 0.1]) q.box(T15, u - 0.02, u + 0.02, 0.25, h - 0.5, 0.09, 0.11); }); q.box(T15, -0.19, 0.19, h - 0.42, h - 0.37, 0, 0.13, true); for (const u of [-0.12, 0, 0.12]) leaf(q, T15, [u * 0.8, h - 0.37], [u * 1.2, h - 0.08], 0.14, 0.1, 0.07, 0, true); q.box(T15, -0.24, 0.24, h - 0.07, h, 0, 0.18, true); }); };
/** woman's head on a tapering post beside the windows of the third floor */
const herms15 = (xs: number[], y0: number, y1: number): Draw => (p) => { for (const x of xs) for (const s of [-1, 1]) stamp(p, 'tn herm', x + s * 0.84, y0, 0, (q) => { const h = y1 - y0; q.prism(T15, [[-0.12, 0], [0.12, 0], [0.18, h - 0.75], [-0.18, h - 0.75]], 0, 0.1); q.box(T15, -0.2, 0.2, h - 0.8, h - 0.72, 0, 0.15, true); mask(q, T15, 0, h - 0.46, 0.08, 0.36); q.detail(0.06, () => { for (const u of [-1, 1]) curl(q, T15, u * 0.13, h - 0.7, 0.07, u, 0.05, 0.16); leaf(q, T15, [0, h - 0.8], [0, h - 1.2], 0.2, 0.1, 0.05); }); q.box(T15, -0.24, 0.24, h - 0.14, h, 0, 0.26, true); }); };
/** wedges, a rosette or tendrils above and below the openings */
const small15 = (xs: number[]): Draw => (p) => { for (const x of xs) stamp(p, 'tn small', x, 0, 0, (q) => {
  for (const [y, h] of [[14.62, 0.42], [18.58, 0.42]]) q.prism(T15, [[-0.12, y], [0.12, y], [0.18, y + h], [-0.18, y + h]], 0, 0.13);
  rosette(q, T15, 0, 10.72, 0.17, 0.05); q.detail(0.05, () => { for (const y of [7.02, 11.98, 16.06]) for (const s of [-1, 1]) { stroke(q, T15, [[0, y], [s * 0.2, y + 0.07], [s * 0.4, y - 0.05], [s * 0.56, y + 0.05]], 0.05, 0.04, 3); leaf(q, T15, [s * 0.2, y + 0.05], [s * 0.34, y + 0.12], 0.08, 0.03, 0.03); leaf(q, T15, [s * 0.4, y - 0.05], [s * 0.52, y - 0.1], 0.08, 0.03, 0.03); } });
}); };
/** brackets close together under the great cornice, a leafy drop between them */
const great15 = (long: number): Draw => (p) => { const n = Math.max(2, Math.round(long / 0.68)); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * long) / n; stamp(p, 'tn great', x, 0, 0, (q) => { q.box(T15, -0.14, 0.14, 24.05, 24.5, 0, 0.2); q.box(T15, -0.14, 0.14, 24.42, 24.72, 0, 0.55); q.detail(0.05, () => { q.arc(T15, 0, 24.36, 0, 0.13, 0.2, 0.3, 0, Math.PI * 2, 8); leaf(q, T15, [0, 24.1], [0, 23.72], 0.2, 0.08, 0.06); }); }); if (k + 1 < n) p.detail(0.06, () => { const m = x + long / n / 2; rosette(p, T15, m, 24.38, 0.1, 0.03); }); } p.box(T15, 0, long, 23.55, 23.64, 0, 0.1, true); };
/** ribbed bowl of green copper over an opening */
const bowl = (p: Part, x: number, y: number, w: number, h: number): void => stamp(p, `tn bowl ${w}`, x, y, 0, (q) => { const n = 9, k = 4, at = (i: number, j: number, f = 1): [number, number, number] => { const a = Math.PI * (i / n), b = (Math.PI / 2) * (j / k); return [-Math.cos(a) * Math.cos(b) * (w / 2) * f, Math.sin(b) * h * f, Math.sin(a) * Math.cos(b) * 0.85 * f]; }; q.curve(() => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const [A, B, C, D] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; q.quad(COPPER15, A, B, C, D); q.quad('#3f5a51', B, A, D, C, 0.7); } }); for (let i = 0; i < n; i++) { const [A, B] = [at(i, 0), at(i + 1, 0)]; q.quad(COPPER15, [A[0], -0.16, A[2]], [B[0], -0.16, B[2]], B, A, 0.9); q.quad('#3f5a51', [B[0], -0.16, B[2]], [A[0], -0.16, A[2]], A, B, 0.6); } q.detail(0.04, () => { for (let i = 1; i < n; i++) for (let j = 0; j < k; j++) q.limb(COPPER15, at(i, j, 1.01), at(i, j + 1, 1.01), 0.018, 0.018, 4); }); });
const frames15 = (xs: number[], w = 1.6): Draw => (p) => { for (const x of xs) { for (const s of [-1, 1]) p.box(PALE15, x + s * (w / 2 + 0.11) - 0.12, x + s * (w / 2 + 0.11) + 0.12, 0, 3.0, 0, 0.09); p.box(PALE15, x - w / 2 - 0.23, x + w / 2 + 0.23, 2.98, 3.2, 0, 0.09); } };
const foot15 = (long: number, holes: Hole[], m: Mat = LOW15): Draw => ground(long, 3.72, holes, { wall: m, h: 0.4, d: 0.035, foot: 0.45, footM: '#8f8a7c' });
const flowers = (x: number): Hole => ({ x, w: 1.6, lo: 0.04, hi: 2.98, is: 'shop', kind: 'florist', m: BLACK, enter: true, deep: 0.25 });
pieces.tnFoot151 = all(foot15(2.09, [{ ...flowers(1.045), w: 1.35 }]), frames15([1.045], 1.35), (p) => bowl(p, 1.045, 2.15, 1.5, 0.95));
pieces.tnFoot152 = all(foot15(12.22, [flowers(1.55), flowers(4.35), { x: 8.95, w: 5.0, lo: 0.04, hi: 3.25, is: 'shop', kind: 'cafe', m: 'sash#2f2a27', enter: true, deep: 0.25 }]), frames15([1.55, 4.35]), (p) => {
  for (const x of [1.55, 4.35]) bowl(p, x, 2.15, 1.75, 0.95); p.courses('#a9a69c', 5.9, 6.42, 0, 3.7, 0, 0.07, 0.4, [], 0, 0.04); p.courses('#a9a69c', 11.48, 12.2, 0, 3.7, 0, 0.07, 0.4, [], 0, 0.04); p.box('#2f2a27', 6.42, 11.48, 3.25, 3.72, 0, 0.06); p.box('#2f2a27', 6.42, 11.48, 2.5, 2.6, -0.2, 0.02, true);
});
pieces.tnFoot150 = foot15(27.38, S15[0].xs.map((x, i): Hole => i === 5 ? { x, w: 1.7, hi: 3.15, arch: true, is: 'gate', m: 'sash#4b3527', leaves: 2, trim: 0.16, tm: T15, key: true } : i === 8 ? flowers(x) : { x, w: 1.25, lo: 0.95, hi: 2.95, is: i > 5 ? 'shop' : 'window', kind: 'home', m: RED15, sash: [2, 2] }));
S15.forEach((s, i) => { pieces[`tnDress15${i}`] = all(scroll15(s.xs, 6.62), strips15(s.xs, 7.55, 10.95), strips15(s.xs, 11.95, 15.1), herms15(s.xs, 16.2, 19.25), small15(s.xs), great15(s.long)); });
/** the old street sign: black Gothic letters on a cream plate */
pieces.tnPlate15 = (p, { x0: x }) => { p.box('#3b3428', x - 0.39, x + 0.39, 3.92, 4.52, 0, 0.05); p.box('#d9d0b4', x - 0.35, x + 0.35, 3.96, 4.48, 0.05, 0.06); blackletter(p, '#2a241c', 'I Stadt', x - 0.2, x + 0.2, 4.33, 0.11, 0.063); blackletter(p, '#2a241c', 'Kleeblatt', x - 0.32, x + 0.32, 4.14, 0.15, 0.063); blackletter(p, '#2a241c', 'Gasse', x - 0.17, x + 0.17, 4.0, 0.1, 0.063); };
const N15: FrontPlan = {
  house: 'context-678', photos: ['commons:Wohn- und Geschäftshaus Tuchlauben 13, Vienna.jpg', 'commons:Wien 01 Tuchlauben 17 a.jpg'], shop: -1, open: true, bare: [1, 2, 3], top: 24.95, wall: W15, trim: T15, sashes: RED15, rough: W15,
  lines: [{ edges: [1], at: S15[0].at }, { edges: [2], at: S15[1].at }, { edges: [3], at: S15[2].at }],
  rows: [
    NONE,
    { y: [3.72, 6.65], w: 1.2, lo: 3.95, hi: 5.6, rise: 0.2, frame: 0.12, head: 'none', sash: [2, 2], face: 'bands', course: 0.4, deep: 0.05, wall: LOW15, rough: LOW15 },
    { y: [6.65, 11.25], w: 1.18, lo: 7.7, hi: 10.2, frame: 0.1, head: 'none', sash: [2, 2], face: 'joints', course: 0.36, deep: 0.035 },
    { y: [11.25, 15.6], w: 1.18, lo: 12.2, hi: 14.55, frame: 0.1, head: 'none', sash: [2, 2], face: 'joints', course: 0.36, deep: 0.035 },
    { y: [15.6, 20.0], w: 1.15, lo: 16.35, hi: 18.5, frame: 0.1, head: 'none', sash: [2, 2], face: 'joints', course: 0.36, deep: 0.035 },
    { y: [20.0, 24.95], w: 1.12, lo: 20.45, hi: 22.5, frame: 0.18, sill: true, head: 'slab', frieze: 0.25, out: 0.26, sash: [2, 2], face: 'joints', course: 0.36, deep: 0.035 },
  ],
  members: [
    { is: 'belt', y: [3.6, 3.8], d: 0.14 }, { is: 'belt', y: [6.62, 6.95], d: 0.42 }, { is: 'belt', y: [7.3, 7.42], d: 0.1 }, { is: 'belt', y: [11.12, 11.45], d: 0.34 }, { is: 'belt', y: [15.35, 15.72], d: 0.34 },
    { is: 'cornice', y: [24.6, 24.95], d: 0.7, under: 'none', roof: 'metal#6b4d42' },
    ...S15.flatMap((s, i) => [s.put(`tnFoot15${i}`), s.put(`tnDress15${i}`), ...s.xs.map((x): FrontMember => ({ is: 'pediment', line: i, over: [s.on(x - 1.0), s.on(x + 1.0)], y: 19.25, h: 0.55, d: 0.32 } as FrontMember))]),
    S15[0].put('tnPlate15', 26.96), { is: 'awning', line: 2, at: [S15[2].on(8.95)], w: 5.2, y: 3.35, awning: { m: '#b5622c', d: 1.7, drop: 0.55, valance: 0.22 } },
  ] as FrontMember[],
};
export const fronts: FrontPlan[] = [N13, N15];
