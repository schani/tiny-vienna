import type { FrontMember, FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type V3 } from '../../heroes/iconicKit';
import { festoon, mask, palmette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { all, curl, type Draw, ground, type Hole, sprig } from './laneKit';
import { NONE, place } from './lineKit';

export const pieces: Pieces = {};
type Line = ReturnType<typeof place>;

/** iron balcony whose front swings out in the middle, on two brackets and, if `shell`, a big shell between them */
const swell = (key: string, m: Mat, iron: Mat, w: number, d: number, shell: boolean): Draw => (p, { x0, y }) => stamp(p, `pp swell ${key}${w}${d}${shell}`, x0, y, 0, (q) => {
  const e = w / 2, front = (t: number): [number, number] => { const a = Math.abs(t); return [t * e, d * (a > 0.97 ? 0.3 : a > 0.5 ? 0.72 - 0.06 * Math.cos((a - 0.5) * 12) : 0.78 + 0.22 * Math.cos((a / 0.5) * (Math.PI / 2)))]; };
  const pts = Array.from({ length: 17 }, (_, i) => front(i / 8 - 1)), path = [[-e, 0], ...pts, [e, 0]] as Array<[number, number]>;
  q.run(path, [[-0.12, -0.34], [-0.04, -0.26], [-0.04, -0.2], [0.04, -0.12], [0.04, 0]], m);
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; q.quad(m, [a[0], 0, 0], [a[0], 0, a[1] + 0.04], [b[0], 0, b[1] + 0.04], [b[0], 0, 0]); q.quad(m, [a[0], -0.34, 0], [b[0], -0.34, 0], [b[0], -0.34, b[1] - 0.12], [a[0], -0.34, a[1] - 0.12], 0.7); }
  for (const s of [-1, 1]) {
    const x = s * (e - 0.32); q.box(m, x - 0.14, x + 0.14, -0.55, -0.34, 0, d * 0.72); q.box(m, x - 0.12, x + 0.12, -0.95, -0.5, 0, d * 0.34);
    q.curve(() => { q.ball(m, [x, -0.62, d * 0.55], [0.13, 0.16, 0.16], 7); q.ball(m, [x, -0.98, d * 0.2], [0.11, 0.16, 0.14], 7); });
  }
  if (shell) { q.curve(() => q.lathe(m, [[0.05, -1.25], [0.14, -1.2], [0.1, -1.08], [0.3, -0.85], [0.55, -0.55], [0.72, -0.34]], 0, 0.02, 16, -Math.PI / 2, Math.PI / 2)); q.detail(0.06, () => { for (let k = 0; k < 7; k++) { const a = ((k - 3) * Math.PI) / 7.5; q.limb(m, [Math.sin(a) * 0.12, -1.08, 0.02 + Math.cos(a) * 0.12], [Math.sin(a) * 0.72, -0.37, 0.02 + Math.cos(a) * 0.72], 0.02, 0.06, 5); } }); }
  // rail: bars that belly out, scrolls between them
  const bow = (i: number, y0: number, o: number): V3 => { const [x, z] = path[i]; return [x * (1 + o * 0.03), y0, z + o * 0.07]; };
  for (let i = 0; i + 1 < path.length; i++) { q.limb(iron, bow(i, 0.98, 0.4), bow(i + 1, 0.98, 0.4), 0.028, 0.028, 4); q.detail(0.03, () => { q.limb(iron, bow(i, 0.07, 0.3), bow(i + 1, 0.07, 0.3), 0.016, 0.016, 3); q.limb(iron, bow(i, 0.84, 0.5), bow(i + 1, 0.84, 0.5), 0.014, 0.014, 3); }); }
  q.detail(0.03, () => { for (let i = 1; i + 1 < path.length; i++) {
    q.limb(iron, bow(i, 0.07, 0.3), bow(i, 0.4, 1), 0.012, 0.012, 3); q.limb(iron, bow(i, 0.4, 1), bow(i, 0.98, 0.4), 0.012, 0.012, 3);
    if (i + 2 < path.length) { const [a, b] = [path[i], path[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 0.12) q.on([a[0], a[1] + 0.05], [b[0], b[1] + 0.05], (t, L) => { for (const [h, r] of [[0.28, 0.085], [0.62, 0.1]]) t.arc(iron, L / 2, h, r * 0.8, r, 0, 0.02, i % 2 ? 0.4 : Math.PI, i % 2 ? 5.6 : Math.PI * 2.6, 7); }); }
  } });
});

/** field of a pier: raised frame, an oval in scrolls, leaves above and below */
const oval = (m: Mat, w: number, h: number): Draw => (p, { x0, y }) => stamp(p, `pp oval ${m}${w}${h}`, x0, y, 0.06, (q) => {
  const [a, b] = [w / 2, h / 2];
  for (const s of [-1, 1]) { q.box(m, s * a - 0.04, s * a + 0.04, -b, b, 0, 0.07); q.box(m, -a, a, s * b - 0.04, s * b + 0.04, 0, 0.07, true); }
  q.curve(() => q.ball(m, [0, 0, 0.02], [a * 0.46, b * 0.36, 0.1], 9));
  q.detail(0.05, () => { for (const s of [-1, 1]) { for (const t of [-1, 1]) q.arc(m, s * a * 0.6, t * b * 0.42, a * 0.16, a * 0.27, 0, 0.1, 0, Math.PI * 1.85, 7); } palmette(q, m, 0, b * 0.5, 0.03, a * 0.9, b * 0.36, 0.07, 5); q.ball(m, [0, -b * 0.62, 0.05], [a * 0.3, b * 0.13, 0.06], 7); festoon(q, m, -a * 0.6, a * 0.6, -b * 0.62, 0.05, b * 0.14, 0.04); });
});

// ---------------------------------------------------------------- Milchgasse 1, Petersplatz 8, Tuchlauben 6: where Mozart lived
const W8 = '#cdcbc4', T8 = '#c5c2b9', RED = 'sash#55292a', PLINTH = '#8c9096';
const P8 = place(0, 16.36, [3.05, 6.6, 9.76, 13.3]), M8 = place(1, 27.83, [2.55, 5.9, 8.85, 11.8, 14.75, 17.7, 20.65, 24.95]), K8 = place(2, 1.93, [0.965]), T6 = place(3, 21.67, [3.05, 6.6, 9.42, 12.25, 15.07, 18.62]);
const shopHole = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, hi: 3.4, is: 'shop', m: RED, kind: 'generic', deep: 0.26, ...o });
const mezzanine = (x: number, w: number, n: number): Hole => ({ x, w, lo: 4.05, hi: 6.4, is: 'window', m: RED, sash: [n, 2], deep: 0.24 });
const STONE = { wall: W8, h: 0.53, d: 0.04, gap: 0.045, foot: 1.37, footM: PLINTH, footD: 0.05 };
pieces.ppMozartP = all(ground(16.36, 7.2, [shopHole(3.05, 3.5, { kind: 'bar' }), shopHole(6.6, 1.9, { kind: 'bar' }), shopHole(9.76, 1.9, { kind: 'bar', enter: true }), shopHole(13.3, 3.5, { kind: 'bar' }), mezzanine(3.05, 3.5, 4), mezzanine(6.6, 1.75, 2), mezzanine(9.76, 1.75, 2), mezzanine(13.3, 3.5, 4)], STONE), (p) => {
  // champagne bar at the corner: board under the windows, awning rolled up
  p.box('#26272a', 11.4, 15.2, 3.45, 3.92, 0, 0.26, true); p.text('sash#d8d4c8', 'LeCru', 13.3, 3.55, 0.26, 0.26, 0.015); p.text('#cfcbbf', 'CHAMPAGNE', 6.6, 3.6, 0.16, 0.05, 0.015);
  p.box('#2b2c2f', 5.55, 7.65, 3.47, 3.88, 0, 0.05);
});
/** the gate of the house, its middle at x = 0 */
const portal = (): Part => {
  const p = new Part(), c = 0;
  // glass doors in an old wooden arch
  p.shop('hotel', c - 0.95, c + 0.95, 0.04, 3.42, -0.75, { frame: '#a7957d', unit: [c - 0.95, c + 0.95], seed: 0.4, door: true, arch: 0.95 });
  for (const s of [-1, 1]) p.quad(W8, [c + s * 0.97, 0, s > 0 ? -0.75 : -0.28], [c + s * 0.97, 0, s > 0 ? -0.28 : -0.75], [c + s * 0.97, 2.5, s > 0 ? -0.28 : -0.75], [c + s * 0.97, 2.5, s > 0 ? -0.75 : -0.28], 0.8);
  p.box('#a99982', c - 0.96, c + 0.96, 2.3, 2.5, -0.75, -0.6, true); for (const x of [-0.62, -0.3, 0, 0.3, 0.62]) p.box('metal#9c8f7d', c + x - 0.02, c + x + 0.02, 0.05, 2.3, -0.75, -0.69);
  p.detail(0.05, () => { for (let i = 0; i < 10; i++) { const f = (t: number): number => 2.66 + 0.26 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.5 - 0.25))) ** 0.7, [a, b] = [i / 10, (i + 1) / 10]; p.quad('sash#6d3324', [c - 0.95 + a * 1.9, f(a), -0.62], [c - 0.95 + b * 1.9, f(b), -0.62], [c - 0.95 + b * 1.9, f(b) + 0.14, -0.62], [c - 0.95 + a * 1.9, f(a) + 0.14, -0.62]); } });
  // eye of God in its rays between scrolls, under a swung ledge
  const swing = (t: number): number => { const a = Math.abs(t); return a > 0.58 ? 4.2 + 0.05 * Math.sin((a - 0.58) * 7) : 4.2 + 0.46 * Math.sqrt(1 - (a / 0.58) ** 2) ** 0.8; };
  for (let i = 0; i < 28; i++) { const [a, b] = [i / 14 - 1, (i + 1) / 14 - 1], [u, v] = [c + a * 1.24, c + b * 1.24]; for (const [z, h] of [[0.2, 0.05], [0.28, 0.12]]) { p.quad(T8, [u, swing(a) + h - 0.07, z], [v, swing(b) + h - 0.07, z], [v, swing(b) + h, z], [u, swing(a) + h, z]); p.up(T8, [u, swing(a) + h, z], [v, swing(b) + h, z], [v, swing(b) + h, 0]); p.up(T8, [u, swing(a) + h, z], [v, swing(b) + h, 0], [u, swing(a) + h, 0]); p.quad(T8, [u, swing(a) + h - 0.07, 0], [v, swing(b) + h - 0.07, 0], [v, swing(b) + h - 0.07, z], [u, swing(a) + h - 0.07, z], 0.7); } p.quad(T8, [u, 3.5, 0.03], [v, 3.5, 0.03], [v, swing(b), 0.03], [u, swing(a), 0.03]); }
  p.curve(() => { p.ball(T8, [c, 4.06, 0.08], [0.3, 0.17, 0.12], 10); for (const s of [-1, 1]) { p.ball(T8, [c + s * 0.22, 4.0, 0.08], [0.17, 0.12, 0.1], 8); p.ball(T8, [c + s * 0.4, 3.92, 0.1], [0.1, 0.11, 0.1], 8); p.ball(T8, [c + s * 0.42, 4.04, 0.12], [0.065, 0.075, 0.065], 7); } });
  p.detail(0.04, () => {
    for (let k = 0; k < 15; k++) { const a = Math.PI * (0.06 + (0.88 * k) / 14), r = k % 2 ? 0.5 : 0.58; p.limb(T8, [c + Math.cos(a) * 0.26, 4.1 + Math.sin(a) * 0.17, 0.06], [c + Math.cos(a) * r, 4.1 + Math.sin(a) * r * 0.82, 0.08], 0.018, 0.028, 4); }
    p.ball('#b3afa4', [c, 4.07, 0.2], [0.09, 0.035, 0.02], 7); p.ball('#8f8b80', [c, 4.07, 0.215], [0.03, 0.03, 0.015], 6);
    for (const s of [-1, 1]) { curl(p, T8, c + s * 0.85, 4.02, 0.12, s, 0.04, 0.16); curl(p, T8, c + s * 1.12, 3.4, 0.14, s, 0.04, 0.16); sprig(p, T8, c + s * 0.85, 3.95, -Math.PI / 2, 0.42, 0.18, 0.06, 0.08); sprig(p, T8, c + s * 0.5, 3.78, s > 0 ? 0.25 : Math.PI - 0.25, 0.4, 0.14, 0.05, 0.06); }
    palmette(p, T8, c, 3.62, 0.1, 0.36, 0.34, 0.1, 5);
  });
  // plates: number of the house, name of the lane, the marble for Mozart
  p.box('#20294a', c - 0.21, c + 0.21, 3.12, 3.46, -0.2, 0.12); p.detail(0.02, () => { p.text('#e3e3df', '1', c, 3.25, 0.16, 0.12, 0.004); p.text('#dcdcd8', 'Milchgasse', c, 3.15, 0.05, 0.12, 0.004); });
  p.detail(0.02, () => { for (const [x, t, h] of [[c - 1.68, 'No', 0.17], [c + 1.68, '1', 0.17]] as const) { p.box('#d8d6cf', x - 0.2, x + 0.2, 3.52, 3.82, 0.04, 0.06, true); p.text('#2c2b29', t, x, 3.6, h, 0.06, 0.006, 6, true); } });
  p.box('#4c4d4e', c + 1.24, c + 2.2, 1.98, 2.52, 0, 0.09); p.detail(0.02, () => { for (const [t, y, h] of [['In diesem Hause wohnte', 2.43, 0.045], ['MOZART', 2.33, 0.075], ['im Jahre 1781', 2.25, 0.05], ['und componirte hier seine', 2.17, 0.042], ['Entführung aus dem Serail', 2.06, 0.055]] as const) p.text('metal#b98f52', t, c + 1.72, y, h, 0.09, 0, 6); });
  return p;
};
pieces.ppMozartM = all(ground(27.83, 7.2, [
  shopHole(2.55, 3.1, { kind: 'bar' }), shopHole(7.38, 4.9, { kind: 'gift', enter: true }), { x: 11.8, w: 1.65, hi: 2.93, arch: true, is: 'open', trim: 0.2, td: 0.1, deep: 0.3 }, shopHole(14.75, 1.9, { kind: 'bank' }), shopHole(19.18, 4.9, { kind: 'bank' }), shopHole(24.95, 3.5, { kind: 'bank' }),
  mezzanine(2.55, 3.1, 3), mezzanine(7.38, 4.9, 6), mezzanine(11.8, 1.8, 2), mezzanine(14.75, 1.8, 2), mezzanine(19.18, 4.9, 6), mezzanine(24.95, 3.5, 4)], STONE), (p) => { p.add(portal(), 11.8, 0, 0, 0, 0.85); });
pieces.ppMozartK = all(ground(1.93, 7.2, [shopHole(0.965, 1.4, { kind: 'fashion2', hi: 3.6 })], STONE), (p) => { p.prism(W8, [[0.6, 3.6], [1.33, 3.6], [1.48, 4.15], [0.45, 4.15]], 0, 0.09); });
pieces.ppMozartT = ground(21.67, 7.2, [shopHole(3.05, 3.6, { kind: 'fashion2' }), shopHole(8.01, 4.8, { kind: 'fashion2', enter: true }), shopHole(13.66, 4.8, { kind: 'jewelry', enter: true }), shopHole(18.62, 3.6, { kind: 'jewelry' }), mezzanine(3.05, 3.6, 4), mezzanine(8.01, 4.8, 6), mezzanine(13.66, 4.8, 6), mezzanine(18.62, 3.6, 4)], STONE);

/** what stands on the piers between the axes of one side: brackets, fields with ovals, giant pilasters, reliefs of the attic; `wide`: piers with two of each */
const piers = (l: Line, xs: Array<[number, number]>): Draw => (p) => {
  for (const [x, w] of xs) {
    const two = w > 1.15, at = two ? [-w * 0.25, w * 0.25] : [0];
    p.box(T8, x - w / 2, x + w / 2, 7.74, 11.38, 0, 0.06); p.box(T8, x - w / 2 - 0.06, x + w / 2 + 0.06, 7.49, 7.87, 0, 0.2, true); p.box(T8, x - w / 2 - 0.08, x + w / 2 + 0.08, 11.34, 11.84, 0, 0.42, true);
    for (const u of at) { oval(T8, Math.min(0.66, (w / at.length) * 0.8), 1.5)(p, { x0: x + u, x1: 0, y: 9.62, h: 0, deep: 0, m: T8 }); }
    stamp(p, `pp bracket ${two}`, x, 0, 0, (q) => { for (const u of two ? [-0.32, 0.32] : [-0.17, 0.17]) { q.box(T8, u - 0.1, u + 0.1, 6.72, 7.16, 0, 0.3); q.detail(0.06, () => { q.ball(T8, [u, 6.81, 0.28], [0.1, 0.14, 0.08], 6); q.box(T8, u - 0.05, u + 0.05, 6.85, 7.12, 0.3, 0.33); }); } q.detail(0.06, () => { palmette(q, T8, 0, 6.39, 0.05, 0.5, -0.4, 0.06, 5); festoon(q, T8, -0.34, 0.34, 6.64, 0.06, 0.12, 0.04); }); });
    if (w > 0.7) stamp(p, 'pp attic', x, 0, 0, (q) => { q.box(T8, -0.3, 0.3, 20.3, 22.5, 0, 0.09); q.box(T8, -0.36, 0.36, 22.21, 22.59, 0, 0.24, true); q.detail(0.06, () => { for (const s of [-1, 1]) curl(q, T8, s * 0.2, 22.08, 0.13, s, 0.08, 0.2); mask(q, T8, 0, 21.78, 0.09, 0.34); festoon(q, T8, -0.26, 0.26, 21.53, 0.11, 0.25, 0.07); q.limb(T8, [0, 21.4, 0.12], [0, 20.6, 0.1], 0.1, 0.03, 6); }); });
  }
};
const PIERS: Array<[Line, Array<[number, number]>]> = [
  [P8, [[0.55, 0.9], [5.15, 0.85], [8.18, 0.75], [11.2, 0.85], [15.8, 0.9]]],
  [M8, [[0.42, 0.75], [4.55, 1.15], [7.38, 0.75], [10.32, 0.75], [13.28, 0.75], [16.22, 0.75], [19.18, 0.75], [22.42, 1.3], [27.35, 0.8]]],
  [T6, [[0.5, 0.85], [5.2, 0.85], [8.01, 0.75], [10.83, 0.75], [13.66, 0.75], [16.45, 0.85], [21.15, 0.85]]],
];
for (const [l, xs] of PIERS) pieces[`ppPiers${l.line}`] = piers(l, xs);
pieces.ppBalcony1 = swell('a', T8, 'iron#232427', 3.35, 1.02, true);
pieces.ppBalcony2 = swell('a', T8, 'iron#232427', 3.05, 0.86, false);
/** garlands under the main cornice over the wide windows */
pieces.ppSwags = (p, { x0 }) => stamp(p, 'pp swags', x0, 18.1, 0.02, (q) => q.detail(0.06, () => { for (const k of [-1, 0, 1]) { festoon(q, T8, k * 0.85 - 0.4, k * 0.85 + 0.4, 0.2, 0.03, 0.24, 0.07); q.ball(T8, [k * 0.85 - 0.42, 0.22, 0.05], [0.07, 0.07, 0.05], 6); } }));
/** the corner that is cut off: field with a big cartouche over a smooth pilaster */
pieces.ppCorner = (p) => {
  const c = 0.965; p.box(T8, 0.1, 1.83, 7.74, 11.38, 0, 0.05); p.box(T8, 0, 1.93, 11.34, 11.84, 0, 0.42, true); p.box(T8, 0, 1.93, 7.49, 7.87, 0, 0.2, true);
  p.arc(T8, c, 9.62, 0.5, 0.6, 0.05, 0.16, 0, Math.PI * 2, 28); p.curve(() => p.ball(W8, [c, 9.62, 0.04], [0.51, 0.51, 0.06], 14));
  p.detail(0.05, () => { palmette(p, T8, c, 10.22, 0.06, 0.6, 0.6, 0.1, 7); for (const s of [-1, 1]) for (const t of [-1, 1]) curl(p, T8, c + s * 0.6, 9.62 + t * 0.62, 0.15, s, 0.05, 0.17); mask(p, T8, c, 10.26, 0.1, 0.4); p.ball(T8, [c, 8.88, 0.08], [0.2, 0.14, 0.09], 8); festoon(p, T8, c - 0.5, c + 0.5, 9.05, 0.08, 0.2, 0.05); });
};

const list = (l: Line, xs: Array<[number, number]>): FrontMember[] => [
  ...xs.map(([x, w]): FrontMember => ({ is: 'pilaster', line: l.line, at: [l.on(x)], w: w * 0.92, y: [11.84, 18.57], d: 0.16, order: 'corinthian' })),
];
const DOUBLE1 = { w: 3.05, parts: 2, post: 0.42 }, TRIPLE2 = { w: 2.75, parts: 3, post: 0.24, lo: 12.35, hi: 14.26, head: 'segment', rise: 0.63, frieze: 0.3, carved: true, out: 0.42, sill: true } as const, TRIPLE3 = { w: 2.5, parts: 3, post: 0.18, lo: 15.61, hi: 17.55 }, DOUBLE4 = { w: 2.35, parts: 2, post: 0.24 };
const doubles = (ks: number[], o: object): Record<string, object> => Object.fromEntries(ks.map((k) => [k, o]));
const sideRows = (ks: number[], tall: number[] = []): FrontPlan['lines'][number]['rows'] => ({ 1: { bays: doubles(ks, DOUBLE1) }, 2: { bays: { ...doubles(ks, TRIPLE2), ...doubles(tall, { ...TRIPLE2, lo: 11.93, hi: 14.34, sill: false, w: 2.7 }) } }, 3: { bays: { ...doubles(ks, TRIPLE3), ...doubles(tall, { ...TRIPLE3, lo: 15.31 }) } }, 4: { bays: doubles(ks, DOUBLE4) } });
const MOZART: FrontPlan = {
  house: 'r2474005', photos: ['commons:Milchgasse z04.jpg', 'commons:Milchgasse z05.jpg', 'commons:Milchgasse z03.jpg', 'commons:Milchgasse z01.jpg', 'commons:Wien-Innenstadt, die Milchgasse.JPG'], shop: -1, open: true, bare: [0, 1, 2, 3], top: 23.7, base: W8, wall: W8, trim: T8, sashes: RED,
  lines: [{ edges: [3], at: P8.at, rows: sideRows([0, 3], [0, 3]) }, { edges: [2], at: M8.at, rows: sideRows([0, 7]) }, { edges: [1], at: K8.at, rows: { 1: { bays: { 0: null } }, 2: { bays: { 0: null } }, 3: { bays: { 0: null } }, 4: { bays: { 0: null } } } }, { edges: [0], at: T6.at, rows: sideRows([0, 5], [0, 5]) }],
  rows: [
    { ...NONE, y: [0, 7.19] },
    { y: [7.19, 11.59], w: 1.32, lo: 7.91, hi: 10.96, arch: true, frame: 0.16, head: 'none', sill: false, rail: true, sash: [2, 2] },
    { y: [11.59, 15.14], w: 1.3, lo: 12.48, hi: 14.26, frame: 0.17, head: 'gable', frieze: 0.15, rise: 0.36, out: 0.34, sill: true, apron: 'panel', sash: [2, 2] },
    { y: [15.14, 18.53], w: 1.25, lo: 15.61, hi: 17.55, frame: 0.12, head: 'none', sill: true, sash: [2, 2] },
    { y: [18.53, 23.69], w: 1.3, lo: 20.43, hi: 22.08, frame: 0.12, head: 'none', sill: true, sash: [2, 1] },
  ],
  members: [
    P8.put('ppMozartP'), M8.put('ppMozartM'), K8.put('ppMozartK'), T6.put('ppMozartT'),
    { is: 'belt', y: [7.15, 7.53], d: 0.42 }, { is: 'belt', y: [11.38, 11.8], d: 0.3 },
    ...PIERS.flatMap(([l, xs]) => [l.put(`ppPiers${l.line}`), ...list(l, xs)]), K8.put('ppCorner'), { is: 'pilaster', line: 2, at: [0], w: 1.75, y: [11.84, 18.57], d: 0.16, order: 'corinthian' },
    P8.put('ppBalcony1', 3.05, 11.84), P8.put('ppBalcony1', 13.3, 11.84), P8.put('ppBalcony2', 3.05, 15.23), P8.put('ppBalcony2', 13.3, 15.23),
    T6.put('ppBalcony1', 3.05, 11.84), T6.put('ppBalcony1', 18.62, 11.84), T6.put('ppBalcony2', 3.05, 15.23), T6.put('ppBalcony2', 18.62, 15.23),
    ...[[P8, [3.05, 13.3]], [M8, [2.55, 24.95]], [T6, [3.05, 18.62]]].flatMap(([l, xs]) => (xs as number[]).map((x) => (l as Line).put('ppSwags', x))),
    { is: 'cornice', y: [18.57, 19.75], d: 0.72, under: 'teeth', step: 0.28 }, { is: 'cornice', y: [22.84, 23.69], d: 0.55, under: 'none', roof: 'metal#83888a' },
  ],
};

// ---------------------------------------------------------------- Petersplatz 6: house of the parish, 17th century
const GY = 18.95, W6 = '#d3d0ca', O6 = '#cdc3b3', L6 = '#aaa192', S6 = '#b3aca0', DARK = 'sash#3f2e28', F6 = place(0, 10.04, [2.49, 5.5, 8.3]);
/** flat shape whose upper edge follows `top` between x0 and x1, from the height y, `d` thick, with a ledge `m` on it */
const profile = (p: Part, wall: Mat, m: Mat, x0: number, x1: number, y: number, top: (x: number) => number, d: number, n = 14): void => {
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n], [u, v] = [top(a), top(b)];
    p.quad(wall, [a, y, 0], [b, y, 0], [b, v, 0], [a, u, 0]); p.quad(wall, [b, y, -d], [a, y, -d], [a, u, -d], [b, v, -d]);
    p.quad(m, [a, u - 0.09, 0.09], [b, v - 0.09, 0.09], [b, v + 0.05, 0.09], [a, u + 0.05, 0.09]); p.quad(m, [a, u + 0.05, 0.09], [b, v + 0.05, 0.09], [b, v + 0.05, -d - 0.04], [a, u + 0.05, -d - 0.04]); p.quad(m, [a, u - 0.09, 0], [b, v - 0.09, 0], [b, v - 0.09, 0.09], [a, u - 0.09, 0.09], 0.75); p.quad(m, [b, v - 0.09, -d - 0.04], [a, u - 0.09, -d - 0.04], [a, u + 0.05, -d - 0.04], [b, v + 0.05, -d - 0.04]);
  }
};
/** field under a window: frame of plaster, a white plate with cut or round corners in it */
const plate6 = (p: Part, x: number, y0: number, y1: number, cut: 'cut' | 'round' | 'notch'): void => {
  p.box(O6, x - 0.86, x + 0.86, y0, y1, 0, 0.05); const [w, h, c] = [0.54, (y1 - y0) * 0.33, (y0 + y1) / 2], k = Math.min(0.24, h * 0.8);
  const o: Array<[number, number]> = cut === 'round' ? Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, q = (v: number): number => Math.sign(v) * Math.abs(v) ** 0.7; return [x + q(Math.cos(a)) * w, c + q(Math.sin(a)) * h]; }) : [[x - w + k, c - h], [x + w - k, c - h], [x + w, c - h + k], [x + w, c + h - k], [x + w - k, c + h], [x - w + k, c + h], [x - w, c + h - k], [x - w, c - h + k]];
  p.prism('#a79e90', o.map(([a, b]) => [x + (a - x) * 1.07, c + (b - c) * 1.12]), 0.04, 0.056); p.prism(W6, o, 0.05, 0.07);
};
/** Saint Peter with the keys in his niche: robe in folds, bearded head; 1.75 m high, his foot at the origin */
const peter = (q: Part, m: Mat): void => {
  q.curve(() => {
    q.lathe(m, [[0.3, 0.02], [0.27, 0.12], [0.24, 0.45], [0.27, 0.72], [0.25, 0.95], [0.29, 1.12], [0.3, 1.3], [0.2, 1.42], [0.09, 1.47], [0.08, 1.52]], 0, 0.02, 14);
    q.limb(m, [0.07, 0.95, 0.12], [0.17, 0.5, 0.26], 0.15, 0.12, 8); q.limb(m, [0.17, 0.5, 0.26], [0.13, 0.1, 0.16], 0.11, 0.07, 8); q.limb(m, [0.13, 0.05, 0.16], [0.17, 0.03, 0.34], 0.06, 0.04, 6); q.limb(m, [-0.12, 0.06, 0.12], [-0.15, 0.03, 0.31], 0.06, 0.04, 6);
    q.limb(m, [-0.28, 1.29, 0.05], [-0.33, 0.98, 0.14], 0.1, 0.085, 8); q.limb(m, [-0.33, 0.98, 0.14], [-0.04, 1.13, 0.31], 0.085, 0.05, 8); q.ball(m, [-0.01, 1.14, 0.32], [0.06, 0.05, 0.05], 6);
    q.limb(m, [0.28, 1.29, 0.05], [0.37, 1.02, 0.12], 0.1, 0.09, 8); q.limb(m, [0.37, 1.02, 0.12], [0.24, 0.86, 0.31], 0.085, 0.05, 8);
    q.ball(m, [0.0, 1.64, 0.06], [0.105, 0.135, 0.12], 10); q.limb(m, [0, 1.58, 0.14], [0.01, 1.42, 0.17], 0.075, 0.03, 7);
  });
  q.detail(0.05, () => {
    // folds that run aslant from the shoulder to the hip and down the robe
    for (let k = 0; k < 5; k++) q.limb(m, [-0.22 + k * 0.03, 1.34 - k * 0.09, 0.24], [0.27, 1.05 - k * 0.09, 0.24], 0.03, 0.04, 5);
    for (let k = 0; k < 7; k++) { const u = (k - 3) / 3.2; q.limb(m, [u * 0.18, 0.78, 0.27 - u * u * 0.12], [u * 0.27 + 0.02, 0.04, 0.3 - u * u * 0.16], 0.03, 0.045, 5); }
    q.box('metal#a58a4e', 0.04, 0.07, 0.98, 1.3, 0.36, 0.38); q.arc('metal#a58a4e', 0.055, 0.93, 0.035, 0.06, 0.355, 0.385, 0, Math.PI * 2, 8); q.box('metal#a58a4e', 0.07, 0.14, 1.22, 1.3, 0.36, 0.38);
    q.box(m, 0.18, 0.4, 0.86, 1.1, 0.25, 0.33); q.arc(m, 0, 1.68, 0.17, 0.19, -0.02, 0, 0, Math.PI * 2, 14);
  });
};
/** winged child that hovers aslant and holds up its arm, looking to the right for s = 1 */
const putto = (q: Part, m: Mat, x: number, y: number, z: number, s: number): void => {
  const P = (a: number, b: number, c: number): V3 => [x + s * a, y + b, z + c];
  q.curve(() => {
    q.limb(m, P(-0.12, -0.12, 0), P(0.04, 0.1, 0.05), 0.085, 0.1, 8); q.ball(m, P(0.09, 0.24, 0.08), [0.08, 0.09, 0.085], 8);
    q.limb(m, P(-0.12, -0.12, 0.02), P(-0.28, -0.22, 0.08), 0.075, 0.055, 7); q.limb(m, P(-0.28, -0.22, 0.08), P(-0.42, -0.33, 0.02), 0.05, 0.035, 6); q.limb(m, P(-0.1, -0.14, 0.05), P(-0.2, -0.32, 0.1), 0.07, 0.05, 7); q.limb(m, P(-0.2, -0.32, 0.1), P(-0.24, -0.47, 0.03), 0.048, 0.03, 6);
    q.limb(m, P(0.09, 0.13, 0.08), P(0.2, 0.16, 0.13), 0.045, 0.038, 6); q.limb(m, P(0.2, 0.16, 0.13), P(0.33, 0.19, 0.12), 0.038, 0.025, 6);
  });
  q.detail(0.05, () => { for (let k = 0; k < 4; k++) q.limb(m, P(-0.04, 0.1, 0), P(-0.2 - k * 0.035, 0.3 - k * 0.07, -0.02), 0.03, 0.012, 5); });
};
pieces.ppParishBase = all(ground(10.04, 3.45, [
  { x: 2.53, w: 1.36, hi: 2.46, is: 'gate', m: 'sash#3a2723', trim: 0.17, tm: '#a49d92', td: 0.06, deep: 0.3 }, { x: 5.45, w: 2.12, lo: 0.42, hi: 2.4, is: 'window', m: DARK, sash: [4, 2], trim: 0.17, tm: '#a49d92', td: 0.06, deep: 0.26, bars: 'mesh' }, { x: 8.24, w: 1.26, hi: 2.4, is: 'gate', m: 'sash#3a2723', trim: 0.17, tm: '#a49d92', td: 0.06, deep: 0.3 },
], { wall: W6, foot: 0.45, footM: '#8f8b84', footD: 0.04 }), (p) => {
  for (const [x, t] of [[2.53, '6'], [8.2, '6A']] as const) { p.box('#d6d4cd', x - 0.17, x + 0.17, 2.72, 2.98, 0, 0.03); p.detail(0.025, () => { for (const e of [-1, 1]) { p.box('#8f3a36', x + e * 0.155 - 0.015, x + e * 0.155 + 0.015, 2.72, 2.98, 0.03, 0.034); p.box('#8f3a36', x - 0.17, x + 0.17, 2.85 + e * 0.115 - 0.015, 2.85 + e * 0.115 + 0.015, 0.03, 0.034); } p.text('#8f3a36', t, x, 2.79, 0.13, 0.03, 0.004); }); }
  p.box('metal#5f8f86', 9.05, 9.32, 1.05, 1.6, 0, 0.14, true);
  // white shield with a pair of flags in red and white over it
  const c = 3.95; p.prism('#dddbd5', [[c - 0.27, 2.72], [c + 0.27, 2.72], [c + 0.3, 3.2], [c, 3.34], [c - 0.3, 3.2]], 0, 0.04); p.detail(0.02, () => { p.text('#a4322f', 'W', c, 3.12, 0.11, 0.04, 0.004); for (let k = 0; k < 6; k++) p.box('#8d8a84', c - 0.2 + (k % 2) * 0.03, c + 0.2 - (k % 3) * 0.03, 2.82 + k * 0.045, 2.84 + k * 0.045, 0.04, 0.043); });
  p.limb('metal#77777a', [c - 0.62, 4.45, 0.38], [c + 0.62, 4.45, 0.38], 0.016, 0.016, 5); p.limb('metal#77777a', [c, 4.35, 0.02], [c, 4.45, 0.38], 0.02, 0.016, 5);
  for (const s of [-1, 1]) for (const [k, m] of [[0, '#a3312f'], [1, '#d8d5ce'], [2, '#a3312f']] as const) for (let j = 0; j < 7; j++) {
    const at = (u: number, v: number): V3 => { const a = 0.62 - u * 0.14 - v * v * (0.36 - u * 0.09); return [c + s * a, 4.44 - v * (1.12 - u * 0.1), 0.38 - v * 0.3 + 0.05 * Math.sin(u * 2.4 + v * 3)]; }, [v, w] = [j / 7, (j + 1) / 7], q: [V3, V3, V3, V3] = [at(k, v), at(k + 1, v), at(k + 1, w), at(k, w)];
    p.quad(m, q[0], q[1], q[2], q[3]); p.quad(m, q[3], q[2], q[1], q[0], 0.85);
  }
});
/** what lies between the windows: ledges, sills, plates, blocks over the ground floor */
pieces.ppParishFields = (p) => {
  for (let k = 0; k < 32; k++) { const y = 0.47 + k * 0.539; for (const [a, b] of [[0, 1.12], [8.94, 10.04]]) { p.box(O6, a, b, y, y + 0.49, 0, 0.09, true); p.box('#b5ab9b', a, b, y + 0.485, y + 0.54, 0, 0.03); } }
  for (let k = 0; k < 10; k++) { const [a, b] = [1.12 + k * 0.78, 1.12 + (k + 1) * 0.78]; p.box(O6, a + 0.02, Math.min(b, 8.92) - 0.02, 3.38, 3.6, 0, 0.08, true); }
  for (const x of [2.49, 5.5, 8.3]) {
    for (const [y0, y1, w, k] of [[3.66, 4.36, 0, 'notch'], [6.9, 8.22, 1, 'cut'], [10.75, 12.0, 2, 'round'], [14.45, 15.5, 3, 'notch']] as const) {
      plate6(p, x, y0, y1, k); const lo = [4.55, 8.4, 12.15, 15.65][w], hi = [6.37, 10.2, 13.9, 17.4][w];
      p.box(S6, x - 0.94, x + 0.94, lo - 0.16, lo - 0.08, 0, 0.2, true); p.box(L6, x - 0.88, x + 0.88, lo - 0.22, lo - 0.15, 0, 0.13);
      p.box(O6, x - 0.86, x - 0.66, lo - 0.08, hi + 0.18, 0, 0.05); p.box(O6, x + 0.66, x + 0.86, lo - 0.08, hi + 0.18, 0, 0.05); p.box(O6, x - 0.86, x + 0.86, hi + 0.08, hi + 0.3, 0, 0.05);
      if (w < 3) { const t = [6.62, 10.46, 14.16][w]; p.box(L6, x - 0.94, x + 0.94, t - 0.08, t, 0, 0.13); p.box(L6, x - 1.0, x + 1.0, t, t + 0.12, 0, 0.24, true); p.up(L6, [x - 1.0, t + 0.12, 0.24], [x + 1.0, t + 0.12, 0.24], [x + 1.0, t + 0.2, 0]); p.up(L6, [x - 1.0, t + 0.12, 0.24], [x + 1.0, t + 0.2, 0], [x - 1.0, t + 0.2, 0]); }
    }
  }
};
pieces.ppPeter = (p, { x0 }) => p.add(((q) => {
  const m = '#aaa294', rock = '#b2aca0';
  // niche: a hollow in a raised frame, a shell for its vault
  q.box(O6, -0.44, 0.44, 4.45, 6.1, 0, 0.12); q.arc(O6, 0, 6.05, 0, 0.44, 0, 0.12, 0, Math.PI, 14);
  q.curve(() => { for (let i = 0; i < 10; i++) { const [a, b] = [Math.PI + (i * Math.PI) / 10, Math.PI + ((i + 1) * Math.PI) / 10], g = (t: number, y: number): V3 => [Math.cos(t) * 0.32, y, 0.125 - Math.sin(t) * -0.02]; q.quad('#85827d', g(a, 4.55), g(b, 4.55), g(b, 6.05), g(a, 6.05)); } });
  q.arc('#8f8b85', 0, 6.05, 0, 0.32, 0.12, 0.135, 0, Math.PI, 12); q.arc('#cfccc5', 0, 6.05, 0.32, 0.4, 0.1, 0.2, 0, Math.PI, 14); for (const s of [-1, 1]) q.box('#cfccc5', s * 0.36 - 0.04, s * 0.36 + 0.04, 4.55, 6.05, 0.1, 0.2);
  q.detail(0.04, () => { for (let k = 0; k < 7; k++) { const a = (Math.PI * (k + 0.5)) / 7; q.limb('#a9a59d', [0, 6.03, 0.15], [Math.cos(a) * 0.29, 6.05 + Math.sin(a) * 0.29, 0.15], 0.012, 0.035, 5); } });
  const f = new Part(); peter(f, m); q.add(f, 0, 4.72, 0.16, 0.18, 0.93);
  // clouds below, the red marble with the verse aslant on them
  q.curve(() => { for (let k = 0; k < 15; k++) { const a = k * 2.4, r = 0.13 + 0.05 * Math.sin(k * 1.9); q.ball(rock, [Math.sin(a) * (0.42 - k * 0.013), 4.62 - k * 0.062, 0.14 + 0.07 * Math.cos(a)], [r * 1.25, r, r], 7); } });
  q.on([-0.42, 0.33], [0.4, 0.37], (t) => { t.quad('#947f73', [0, 3.82, 0], [0.82, 4.1, 0.02], [0.82, 4.52, -0.04], [0, 4.24, -0.06]); t.detail(0.02, () => { for (let k = 0; k < 5; k++) t.quad('#6a5a52', [0.06, 3.9 + k * 0.066, 0.004], [0.74, 4.13 + k * 0.066, 0.02], [0.74, 4.145 + k * 0.066, 0.02], [0.06, 3.915 + k * 0.066, 0.004]); }); });
  // canopy of three bows on roses, two children with the tiara
  const bow = (t: number): number => { const a = Math.abs(t); return a > 0.55 ? 6.86 + 0.13 * Math.sqrt(Math.max(0, 1 - ((a - 0.78) / 0.24) ** 2)) : 7.02 + 0.19 * Math.sqrt(1 - (a / 0.56) ** 2); };
  for (let i = 0; i < 20; i++) { const [a, b] = [i / 10 - 1, (i + 1) / 10 - 1], [u, v] = [a * 0.62, b * 0.62], z = (t: number): number => 0.42 - 0.18 * t * t; q.quad('#c8c4bb', [u, bow(a), z(a)], [v, bow(b), z(b)], [v, bow(b) + 0.07, z(b)], [u, bow(a) + 0.07, z(a)]); q.quad('#bcb7ac', [u, bow(a) + 0.07, z(a)], [v, bow(b) + 0.07, z(b)], [v, bow(b) + 0.09, 0], [u, bow(a) + 0.09, 0]); q.quad('#c8c4bb', [u, bow(a), 0], [v, bow(b), 0], [v, bow(b), z(b)], [u, bow(a), z(a)], 0.6); q.quad(W6, [u, 6.3, 0.06], [v, 6.3, 0.06], [v, bow(b), 0.06], [u, bow(a), 0.06], 0.86); }
  q.curve(() => q.lathe(m, [[0.1, 6.5], [0.13, 6.56], [0.14, 6.68], [0.11, 6.8], [0.04, 6.9], [0, 6.92]], 0, 0.2, 10)); q.detail(0.03, () => { for (const y of [6.56, 6.66, 6.76]) q.lathe('#99907f', [[0.145 - (y - 6.56) * 0.1, y], [0.15 - (y - 6.56) * 0.12, y + 0.03]], 0, 0.2, 10); q.box('metal#8b6a35', -0.008, 0.008, 6.92, 7.03, 0.19, 0.21); q.box('metal#8b6a35', -0.03, 0.03, 6.98, 6.995, 0.19, 0.21); });
  putto(q, m, -0.42, 6.42, 0.24, 1); putto(q, m, 0.42, 6.42, 0.24, -1);
  return q;
})(new Part()), x0, 0, 0);
/** gable: scrolls at the eaves, a bow up to a second ledge, a smaller one on top with stone balls */
pieces.ppParishGable = (p) => {
  const c = 5.2, y = GY, d = 0.4;
  const low = (x: number): number => { const a = Math.abs(x - c); return a < 1.95 ? y + 3.0 : a < 3.45 ? y + 1.72 + 1.28 * (1 - Math.sin(((a - 1.95) / 1.5) * (Math.PI / 2))) : y + 1.72; };
  profile(p, W6, O6, c - 3.75, c - 1.95, y, low, d, 10); profile(p, W6, O6, c + 1.95, c + 3.75, y, low, d, 10); p.box(W6, c - 1.95, c + 1.95, y, y + 3.05, -d, 0, true);
  for (const s of [-1, 1]) {
    const x = c + s * 4.02, r = 0.74; p.arc(W6, x, y + 0.98, 0, r, -d, 0.02, 0, Math.PI * 2, 24); p.box(W6, Math.min(x, x - s * 0.8), Math.max(x, x - s * 0.8), y, y + 1.55, -d, 0); p.box(O6, x - 0.75, x + 0.75, y, y + 0.3, -d, 0.05);
    for (let k = 0; k < 40; k++) { const g = (t: number): [number, number, number] => { const a = t * 0.32, q = 0.7 - t * 0.0165; return [x + s * Math.cos(a) * q, y + 0.98 + Math.sin(a) * q, 0.05]; }, [a, b] = [g(k), g(k + 1)]; p.limb(O6, a, b, 0.055, 0.055, 4); }
    for (const [u, w] of [[1.62, 0.3], [1.02, 0.26]]) { p.box(O6, c + s * u - w / 2, c + s * u + w / 2, y + 0.1, y + 2.95, 0, 0.05); p.detail(0.05, () => { for (const e of [-1, 0, 1]) p.prism(O6, [[c + s * u + e * 0.09 - 0.05, y + 2.78], [c + s * u + e * 0.09, y + 2.6], [c + s * u + e * 0.09 + 0.05, y + 2.78]], 0.05, 0.09); }); }
    p.box(O6, c + s * 1.28 - 0.14, c + s * 1.28 + 0.14, y + 3.4, y + 4.95, 0, 0.05); p.box(O6, c + s * 2.05 - 0.2, c + s * 2.05 + 0.2, y + 3.35, y + 3.75, -0.36, 0.04, true); p.curve(() => { for (const [bx, by] of [[2.05, 3.94], [1.0, 5.32]]) p.ball('#8d877c', [c + s * bx, y + by, -0.16], 0.17, 9); }); p.box(L6, c + s * 1.0 - 0.13, c + s * 1.0 + 0.13, y + 5.02, y + 5.18, -0.3, 0);
    const up = (x1: number): number => { const a = Math.abs(x1 - c) - 1.42; return y + 3.5 + 1.0 * (1 - Math.min(1, Math.max(0, a / 0.5))) ** 2; }; const [e, f] = s > 0 ? [c + 1.42, c + 1.92] : [c - 1.92, c - 1.42]; profile(p, W6, O6, e, f, y + 3.3, up, 0.32, 6);
  }
  p.box(O6, c - 1.95, c + 1.95, y, y + 0.32, 0, 0.06);
  p.box(L6, c - 2.2, c + 2.2, y + 3.0, y + 3.12, -d, 0.16); p.box(L6, c - 2.32, c + 2.32, y + 3.12, y + 3.34, -d - 0.08, 0.32, true); p.box(W6, c - 1.42, c + 1.42, y + 3.3, y + 4.95, -0.32, 0, true);
  p.box(L6, c - 1.55, c + 1.55, y + 4.93, y + 5.05, -0.38, 0.12, true); p.curve(() => p.ball('#8d877c', [c, y + 5.42, -0.16], [0.17, 0.2, 0.17], 9)); p.box(L6, c - 0.14, c + 0.14, y + 5.02, y + 5.24, -0.3, 0);
  p.box(O6, c - 0.72, c + 0.72, y + 3.6, y + 4.7, 0, 0.05); p.prism(W6, [[c - 0.35, y + 3.8], [c + 0.35, y + 3.8], [c + 0.52, y + 3.97], [c + 0.52, y + 4.33], [c + 0.35, y + 4.5], [c - 0.35, y + 4.5], [c - 0.52, y + 4.33], [c - 0.52, y + 3.97]], 0.05, 0.075);
  // window with a swung hood
  p.box(O6, c - 0.7, c + 0.7, y + 0.32, y + 2.1, 0, 0.05); p.pane({ x: c, w: 0.9, lo: y + 0.44, hi: y + 1.7 }, 0.06, DARK, 2, 2);
  for (const s of [-1, 1]) { p.box(O6, c + s * 0.52 - 0.07, c + s * 0.52 + 0.07, y + 0.36, y + 1.8, 0.04, 0.12); } p.box(O6, c - 0.59, c + 0.59, y + 1.7, y + 1.84, 0.04, 0.12); p.box(L6, c - 0.62, c + 0.62, y + 0.34, y + 0.44, 0.04, 0.17, true);
  for (let i = 0; i < 16; i++) { const g = (t: number): number => y + 2.2 + 0.24 * (1 - Math.abs(t)) ** 1.6 + 0.05 * Math.abs(t), [a, b] = [i / 8 - 1, (i + 1) / 8 - 1], [u, v] = [c + a * 0.76, c + b * 0.76]; p.quad(L6, [u, g(a) - 0.08, 0.2], [v, g(b) - 0.08, 0.2], [v, g(b) + 0.06, 0.2], [u, g(a) + 0.06, 0.2]); p.quad(L6, [u, g(a) + 0.06, 0.2], [v, g(b) + 0.06, 0.2], [v, g(b) + 0.08, 0], [u, g(a) + 0.08, 0]); p.quad(L6, [u, g(a) - 0.08, 0], [v, g(b) - 0.08, 0], [v, g(b) - 0.08, 0.2], [u, g(a) - 0.08, 0.2], 0.7); }
  p.detail(0.05, () => { palmette(p, O6, c, y + 1.88, 0.06, 0.5, 0.36, 0.07, 7); });
};
const PARISH: FrontPlan = {
  house: 'w107968780', photos: ['commons:Petersplatz 6 Pfarrhof.jpg', 'commons:Petersplatz 6-6A.jpg', 'commons:Petersplatz 6, Wien.jpg', 'commons:Wien kamienica Peterspl 6.jpg', 'commons:Petersplatz 6 IMG 5720 Fassadendetail.JPG'], shop: -1, open: true, bare: [0], top: GY, base: W6, wall: W6, trim: O6, sashes: DARK,
  lines: [{ edges: [0], at: F6.at }],
  rows: [
    { ...NONE, y: [0, 3.45] },
    { y: [3.45, 6.8], w: 1.26, lo: 4.55, hi: 6.37, frame: 0, head: 'none', sill: false, sash: [2, 2] }, { y: [6.8, 10.65], w: 1.26, lo: 8.4, hi: 10.2, frame: 0, head: 'none', sill: false, sash: [2, 2] },
    { y: [10.65, 14.4], w: 1.24, lo: 12.15, hi: 13.9, frame: 0, head: 'none', sill: false, sash: [2, 2] }, { y: [14.4, GY], w: 1.22, lo: 15.65, hi: 17.4, frame: 0, head: 'none', sill: false, sash: [2, 2] },
  ],
  members: [
    F6.put('ppParishBase'), F6.put('ppParishFields'), F6.put('ppPeter', 6.9), F6.put('ppParishGable'),
    { is: 'belt', y: [17.72, 17.98], d: 0.07 }, { is: 'cornice', y: [18.15, GY], d: 0.55, under: 'none', roof: '#a29a8c' },
  ],
};

// ---------------------------------------------------------------- Petersplatz 9: Hotel Wandl
const W9 = '#d5d1c7', B9 = '#cfcabe', T9 = '#c3bdb0', BRONZE = 'metal#8a713f', BLIND = 'sash#66392b', F9 = place(0, 18.6, [2.75, 6.75, 9.3, 11.85, 15.85]);
pieces.ppWandlBase = all(ground(18.6, 6.95, [
  { x: 1.55, w: 2.3, hi: 3.35, is: 'shop', m: BRONZE, kind: 'jewelry', enter: true, deep: 0.3 }, { x: 6.2, w: 2.15, hi: 3.3, is: 'shop', m: BRONZE, kind: 'restaurant', deep: 0.3 }, { x: 9.3, w: 2.1, hi: 3.35, is: 'open', deep: 0.3 }, { x: 12.45, w: 2.15, hi: 3.3, is: 'shop', m: BRONZE, kind: 'hotel', deep: 0.3 }, { x: 16.95, w: 2.4, hi: 3.45, is: 'shop', m: BRONZE, kind: 'gift', enter: true, deep: 0.3 },
  ...[[1.75, 2.5], [6.5, 1.85], [9.3, 1.85], [12.1, 1.85], [16.7, 2.3]].map(([x, w]): Hole => ({ x, w, lo: 4.35, hi: 4.35 + (w > 2 ? 1.7 : 1.62), arch: w <= 2, rise: w > 2 ? 0.7 : undefined, is: 'window', m: BRONZE, sash: [2, 1], deep: 0.3 })),
], { wall: B9, h: 0.44, len: 1.1, d: 0.05, gap: 0.035, foot: 0.5, footM: '#b3aea3', footD: 0.07 }), (p) => {
  const c = 9.3;
  p.shop('hotel', c - 1.05, c + 1.05, 0.04, 3.35, -0.5, { frame: BRONZE, unit: [c - 1.05, c + 1.05], seed: 0.3, door: true });
  for (const x of [-1.02, 0, 1.02]) p.box(BRONZE, c + x - 0.04, c + x + 0.04, 0.04, 3.3, -0.5, -0.4); p.box(BRONZE, c - 1.05, c + 1.05, 2.35, 2.6, -0.5, -0.38, true); p.box('#8d8980', c - 1.05, c + 1.05, 0, 0.05, -0.5, 0.05, true);
  // steel canopy with the name standing on it
  p.prism('metal#9fa1a1', [[4.7, 3.78], [13.9, 3.78], [14.35, 3.9], [14.35, 4.02], [4.25, 4.02], [4.25, 3.9]], 0, 1.05); p.box('metal#b4b6b6', 4.2, 14.4, 4.0, 4.08, 0, 1.1, true); p.quad('metal#8b8d8d', [4.7, 3.78, 0], [13.9, 3.78, 0], [13.9, 3.78, 1.05], [4.7, 3.78, 1.05], 0.8);
  p.text('metal#a5a6a4', 'HOTEL WANDL', c, 4.1, 0.62, 0.8, 0.1, 6.6); p.detail(0.02, () => { for (let k = 0; k < 9; k++) p.limb('metal#77797a', [5.6 + k * 0.92, 4.2, 0.78], [5.6 + k * 0.92, 4.2, 0.05], 0.01, 0.01, 4); });
  p.box('#20294a', 7.75, 8.05, 3.32, 3.58, 0, 0.04); p.detail(0.02, () => p.text('#e3e3df', '9', 7.9, 3.38, 0.14, 0.04, 0.004)); p.box('#77736b', 11.0, 11.3, 1.4, 2.1, 0, 0.04); p.box('#4a4b4b', 14.55, 15.05, 1.35, 1.95, 0, 0.09);
  // tub with a bush at the right end
  p.box('#5a5750', 14.2, 14.9, 0, 0.62, 0.35, 1.0, true); p.curve(() => { for (let k = 0; k < 7; k++) p.ball(k % 2 ? '#4d6237' : '#5b6f40', [14.55 + 0.24 * Math.sin(k * 2.4), 0.85 + 0.09 * (k % 3), 0.68 + 0.22 * Math.cos(k * 2.4)], [0.24, 0.22, 0.24], 7); });
});
/** deep plain frames that stand out like boxes, low rails, red-brown blinds let down by different lengths */
pieces.ppWandlFrames = (p) => {
  const floors = [[7.42, 10.3], [11.3, 13.85], [14.8, 17.05], [18.3, 20.3]];
  floors.forEach(([lo, hi], f) => F9.xs.forEach((x, k) => {
    const wide = k === 0 || k === 4, w = wide ? 2.3 : 1.62, t = 0.17, d = f === 3 ? 0.1 : 0.24, [a, b] = [x - w / 2, x + w / 2];
    for (const s of [-1, 1]) { const e = x + s * (w / 2 + t / 2); p.box(T9, e - t / 2, e + t / 2, lo - 0.05, hi + t, 0, d); } p.box(T9, a - t, b + t, hi, hi + t, 0, d, true); p.box(T9, a - t - 0.06, b + t + 0.06, lo - 0.2, lo - 0.04, 0, d + 0.12, true);
    if (!wide && f < 3) { p.box(T9, a - 0.24, b + 0.24, hi + 0.38, hi + 0.5, 0, 0.3, true); p.box(T9, a - 0.17, b + 0.17, hi + t, hi + 0.38, 0, 0.12); p.box(T9, a - 0.3, b + 0.3, hi + 0.5, hi + 0.58, 0, 0.38, true); }
    const v = Math.abs(Math.sin(k * 5.3 + f * 2.9)), down = v < 0.4 ? 0 : (hi - lo) * (v - 0.3) * 0.85; if (down) { p.box(BLIND, a, b, hi - down, hi, -0.14, -0.1); p.detail(0.03, () => { for (let y = hi - down + 0.06; y < hi; y += 0.11) p.box('sash#523024', a, b, y, y + 0.02, -0.1, -0.09); }); }
    if (f < 3) { p.box('iron#2a2b2c', a, b, lo + 0.8, lo + 0.83, 0.02, 0.05); p.box('iron#2a2b2c', a, b, lo + 0.06, lo + 0.08, 0.02, 0.04); p.detail(0.025, () => { for (let u = a + 0.07; u < b; u += 0.115) p.box('iron#2a2b2c', u - 0.008, u + 0.008, lo + 0.02, lo + 0.8, 0.027, 0.043); }); }
  }));
  // three arched lights over the middle of the top floor, small ones at the sides
  for (const x of F9.xs.slice(1, 4)) { p.arc(T9, x, 21.9, 0.86, 1.1, 0, 0.1, 0, Math.PI, 16); p.box(T9, x - 0.95, x + 0.95, 21.1, 21.6, 0, 0.06); }
  p.box(T9, 5.6, 13.0, 21.78, 21.9, 0, 0.1, true);
};
const WANDL: FrontPlan = {
  house: 'w93793264', photos: ['commons:Petersplatz 9.jpg', 'commons:Wien 01 Petersplatz a.jpg'], shop: -1, open: true, bare: [23], top: 24.8, base: B9, wall: W9, trim: T9, sashes: 'sash#4a3029',
  lines: [{ edges: [23], at: F9.at }],
  rows: [
    { ...NONE, y: [0, 6.95] },
    ...[[6.95, 10.95, 7.42, 10.3], [10.95, 14.5, 11.3, 13.85], [14.5, 17.85, 14.8, 17.05], [17.85, 20.95, 18.3, 20.3]].map(([a, b, lo, hi]) => ({ y: [a, b] as [number, number], w: 1.62, lo, hi, frame: 0, head: 'none' as const, sill: false, sash: [2, 1] as [number, number], bays: { 0: { w: 2.3 }, 4: { w: 2.3 } } })),
    { y: [20.95, 24.8], w: 1.7, lo: 21.9, hi: 22.76, arch: true, frame: 0, head: 'none', sill: false, sash: [2, 1], bays: { 0: { w: 1.6, lo: 22.4, hi: 23.1, arch: false, frame: 0.1 }, 4: { w: 1.6, lo: 22.4, hi: 23.1, arch: false, frame: 0.1 } } },
  ],
  members: [F9.put('ppWandlBase'), F9.put('ppWandlFrames'), { is: 'belt', y: [6.8, 7.1], d: 0.2 }, { is: 'belt', y: [17.75, 18.0], d: 0.18 }, { is: 'belt', y: [21.0, 21.12], d: 0.07 }, { is: 'cornice', y: [24.05, 24.8], d: 0.6, under: 'none', roof: 'metal#8a8d8c' }],
};

// ---------------------------------------------------------------- Petersplatz 10: Zum lustigen Bauerntanz, 18th century
const W10 = '#c0bab0', T10 = '#cfcbc1', WHITE10 = 'sash#d6d4ce', G10 = '#c8c3b8', EY = 15.6, F10 = place(0, 12.69, [1.45, 3.78, 6.15, 8.6, 11.2]);
pieces.ppDanceBase = all(ground(12.69, 4.0, [
  { x: 1.7, w: 0.95, lo: 0.55, hi: 2.45, is: 'shop', m: '#3a3835', kind: 'jewelry', trim: 0.1, tm: T10, td: 0.05 }, { x: 4.3, w: 1.3, hi: 2.5, rise: 0.16, is: 'shop', m: '#2c2b29', kind: 'jewelry', enter: true, trim: 0.16, tm: T10, td: 0.07, deep: 0.35 }, { x: 6.95, w: 1.05, lo: 0.55, hi: 2.45, is: 'shop', m: '#3a3835', kind: 'jewelry', trim: 0.1, tm: T10, td: 0.05 },
  { x: 10.35, w: 2.4, hi: 3.0, arch: true, is: 'gate', m: 'sash#6a4a30', fan: 1.85, trim: 0.24, tm: T10, td: 0.1, key: true, deep: 0.35 },
], { wall: G10, foot: 0.5, footM: '#9d988e', footD: 0.05 }), (p) => {
  p.text('metal#8d8a80', 'STEPHEN WEBSTER', 4.35, 3.2, 0.26, 0.02, 0.05, 6.4); p.detail(0.03, () => { p.prism('metal#8d8a80', [[4.22, 2.98], [4.35, 2.82], [4.48, 2.98], [4.44, 3.1], [4.26, 3.1]], 0.02, 0.06); });
  for (const x of [3.35, 5.25]) { p.lathe('#45423d', [[0.17, 0], [0.22, 0.34], [0.2, 0.36]], x, 0.42, 9); p.curve(() => { for (let k = 0; k < 4; k++) p.ball(k % 2 ? '#3f5230' : '#4a5f38', [x + 0.05 * Math.sin(k * 2), 0.52 + k * 0.24, 0.42 + 0.05 * Math.cos(k * 2)], [0.2 - k * 0.03, 0.2, 0.2 - k * 0.03], 7); }); }
  p.box('#20294a', 8.0, 8.75, 2.95, 3.13, 0, 0.03); p.detail(0.02, () => p.text('#dcdcd8', '1.Petersplatz', 8.375, 3.0, 0.08, 0.03, 0.003)); p.box('#7e7a70', 12.15, 12.35, 1.5, 1.9, 0, 0.03);
});
/** hood that swings up in the middle, with a shell under it; `y` its foot */
const hood10 = (q: Part, y: number, half: number, rise: number, out: number): void => {
  const f = (t: number): number => { const a = Math.abs(t); return y + (a > 0.8 ? 0.04 : rise * Math.cos((a / 0.8) * (Math.PI / 2)) ** 0.8 + 0.04); };
  for (let i = 0; i < 18; i++) { const [a, b] = [i / 9 - 1, (i + 1) / 9 - 1], [u, v] = [a * half, b * half]; for (const [z, h0, h1] of [[out * 0.6, 0, 0.09], [out, 0.09, 0.17]]) { q.quad(T10, [u, f(a) + h0, z], [v, f(b) + h0, z], [v, f(b) + h1, z], [u, f(a) + h1, z]); q.quad(T10, [u, f(a) + h0, 0], [v, f(b) + h0, 0], [v, f(b) + h0, z], [u, f(a) + h0, z], 0.72); q.quad(T10, [u, f(a) + h1, z], [v, f(b) + h1, z], [v, f(b) + h1 + 0.03, 0], [u, f(a) + h1 + 0.03, 0]); } }
  q.detail(0.05, () => { palmette(q, T10, 0, y - 0.02, 0.04, half * 0.62, rise * 0.85, 0.08, 7); for (const s of [-1, 1]) curl(q, T10, s * half * 0.52, y - 0.02, 0.08, s, 0.02, 0.1); });
};
const gable10 = (g: Part): void => {
  const c = 0, y = 0, d = 1.9;
  // gable over the eaves with a round window, a scroll on each side
  g.wall(G10, c - 0.95, c + 0.95, y, y + 1.75, [{ x: c, w: 0.86, lo: y + 0.42, hi: y + 1.6, arch: true }], 0, 0.2); g.pane({ x: c, w: 0.86, lo: y + 0.42, hi: y + 1.6, arch: true }, -0.14, WHITE10, 2, 2);
  g.box(G10, c - 0.95, c + 0.95, y + 1.75, y + 2.0, -0.3, 0, true); for (const s of [-1, 1]) { g.box(T10, c + s * 0.75 - 0.13, c + s * 0.75 + 0.13, y, y + 1.75, 0, 0.07); g.quad(G10, [c + s * 0.95, y - 0.2, s > 0 ? 0 : -d], [c + s * 0.95, y - 0.2, s > 0 ? -d : 0], [c + s * 0.95, y + 1.8, s > 0 ? -d : 0], [c + s * 0.95, y + 1.8, s > 0 ? 0 : -d]); }
  g.arc(T10, c, y + 1.17, 0.43, 0.55, 0, 0.06, 0, Math.PI, 14);
  const bow = (x: number): number => y + 1.85 + 0.5 * Math.sqrt(Math.max(0, 1 - ((x - c) / 1.12) ** 2)); for (let i = 0; i < 14; i++) { const [a, b] = [c - 1.1 + (i * 2.2) / 14, c - 1.1 + ((i + 1) * 2.2) / 14]; g.quad(G10, [a, y + 1.7, 0], [b, y + 1.7, 0], [b, bow(b), 0], [a, bow(a), 0]); g.quad(T10, [a, bow(a) - 0.05, 0.14], [b, bow(b) - 0.05, 0.14], [b, bow(b) + 0.09, 0.14], [a, bow(a) + 0.09, 0.14]); g.quad('metal#6f8077', [a, bow(a) + 0.09, 0.14], [b, bow(b) + 0.09, 0.14], [b, bow(b) + 0.09, -d], [a, bow(a) + 0.09, -d]); g.quad(T10, [a, bow(a) - 0.05, 0], [b, bow(b) - 0.05, 0], [b, bow(b) - 0.05, 0.14], [a, bow(a) - 0.05, 0.14], 0.7); }
  for (const s of [-1, 1]) {
    const w = (t: number): number => y + 1.35 * (1 - t) ** 1.7; for (let i = 0; i < 9; i++) { const [t, r] = [i / 9, (i + 1) / 9], [u, v] = [c + s * (0.95 + t * 1.5), c + s * (0.95 + r * 1.5)], q: [number, number, number, number] = s > 0 ? [u, v, w(t), w(r)] : [v, u, w(r), w(t)]; g.quad(G10, [q[0], y - 0.05, -0.02], [q[1], y - 0.05, -0.02], [q[1], q[3], -0.02], [q[0], q[2], -0.02]); g.quad(T10, [q[0], q[2] - 0.05, 0.1], [q[1], q[3] - 0.05, 0.1], [q[1], q[3] + 0.08, 0.1], [q[0], q[2] + 0.08, 0.1]); g.quad(T10, [q[0], q[2] + 0.08, 0.1], [q[1], q[3] + 0.08, 0.1], [q[1], q[3] + 0.08, -0.3], [q[0], q[2] + 0.08, -0.3]); }
    curl(g, T10, c + s * 1.15, y + 1.62, 0.2, s, -0.1, 0.12);
  }
};
pieces.ppDance = (p) => {
  for (const x of F10.xs) stamp(p, 'pp dance', x, 0, 0, (q) => {
    hood10(q, 6.72, 0.86, 0.3, 0.24); hood10(q, 10.5, 0.86, 0.36, 0.26);
    // ledges with a carved field under the second and third floor
    for (const [y, c] of [[8.15, 1], [11.85, 0]]) { q.box(T10, -0.86, 0.86, y - 0.13, y, 0, 0.2, true); q.box(T10, -0.78, 0.78, y - 0.2, y - 0.13, 0, 0.11); if (c) { q.box(T10, -0.74, 0.74, y - 0.62, y - 0.24, 0, 0.04); q.detail(0.05, () => { q.ball(T10, [0, y - 0.43, 0.04], [0.17, 0.11, 0.06], 8); for (const s of [-1, 1]) { curl(q, T10, s * 0.3, y - 0.42, 0.1, s, 0.03, 0.09); sprig(q, T10, s * 0.38, y - 0.46, s > 0 ? 0.1 : Math.PI - 0.1, 0.3, 0.1, 0.04, 0.04); } }); } }
  });
  // striped wall of the first floor, flat pilasters above
  const free: Array<[number, number]> = [[0.02, 0.66], ...F10.xs.slice(0, 4).map((x, i): [number, number] => [x + 0.79, F10.xs[i + 1] - 0.79]), [12.0, 12.67]];
  for (const [a, b] of free) { for (let k = 0; k < 5; k++) p.box(k % 2 ? W10 : T10, a, b, 4.25 + k * 0.54, 4.25 + k * 0.54 + 0.49, 0, 0.04, true); p.box(G10, a + 0.08, b - 0.08, 8.2, 14.05, 0, 0.05); p.box(T10, a, b, 13.72, 14.35, 0, 0.13, true); p.box(T10, a + 0.05, b - 0.05, 13.55, 13.72, 0, 0.08); p.detail(0.05, () => { if (b - a > 0.6) for (const e of [-1, 0, 1]) p.box(T10, (a + b) / 2 + e * 0.17 - 0.04, (a + b) / 2 + e * 0.17 + 0.04, 13.2, 13.52, 0.05, 0.09); }); }
  const y = EY, g = new Part(); gable10(g); p.add(g, 6.15, EY, 0.24, 0, 1.26);
  // white dormers with small gables, copper beside them
  for (const x of [1.55, 11.0]) { const z = -0.55, h = y + 1.75; p.wall('#d0ccc3', x - 0.6, x + 0.6, y + 0.3, h, [{ x, w: 0.72, lo: y + 0.62, hi: y + 1.62 }], z, 0.14); p.pane({ x, w: 0.72, lo: y + 0.62, hi: y + 1.62 }, z - 0.1, WHITE10, 2, 3); p.prism('#d0ccc3', [[x - 0.68, h], [x + 0.68, h], [x, h + 0.52]], z - 0.1, z + 0.04); for (const s of [-1, 1]) { p.quad('#c4bfb5', [x + s * 0.6, y, s > 0 ? z : z - 1.9], [x + s * 0.6, y, s > 0 ? z - 1.9 : z], [x + s * 0.6, h, s > 0 ? z - 1.9 : z], [x + s * 0.6, h, s > 0 ? z : z - 1.9]); const [a, b] = s > 0 ? [[x, h + 0.6], [x + 0.78, h - 0.02]] : [[x - 0.78, h - 0.02], [x, h + 0.6]]; p.quad('#6f5f55', [a[0], a[1], z + 0.12], [b[0], b[1], z + 0.12], [b[0], b[1], z - 1.9], [a[0], a[1], z - 1.9]); p.quad('#cbc7bd', [a[0], a[1] - 0.1, z + 0.12], [b[0], b[1] - 0.1, z + 0.12], [b[0], b[1], z + 0.12], [a[0], a[1], z + 0.12]); } }
};
const DANCE: FrontPlan = {
  house: 'w93793262', photos: ['commons:Wien 01 Petersplatz a.jpg'], shop: -1, open: true, bare: [5, 6], top: EY, base: G10, wall: W10, trim: T10, sashes: WHITE10,
  lines: [{ edges: [5, 6], at: F10.at }],
  rows: [
    { ...NONE, y: [0, 4.0] }, { y: [4.0, 7.45], w: 1.18, lo: 4.72, hi: 6.5, frame: 0.16, head: 'none', sill: true, sash: [2, 2] },
    { y: [7.45, 11.2], w: 1.18, lo: 8.2, hi: 10.15, frame: 0.16, head: 'none', sill: false, sash: [2, 2] }, { y: [11.2, EY], w: 1.18, lo: 11.9, hi: 13.95, frame: 0.14, head: 'none', sill: false, sash: [2, 2] },
  ],
  members: [F10.put('ppDanceBase'), F10.put('ppDance'), { is: 'belt', y: [3.9, 4.18], d: 0.22 }, { is: 'belt', y: [6.98, 7.12], d: 0.06 }, { is: 'cornice', y: [14.55, EY], d: 0.55, under: 'none', roof: 'metal#6f8077' }],
};

export const fronts: FrontPlan[] = [MOZART, PARISH, WANDL, DANCE];
