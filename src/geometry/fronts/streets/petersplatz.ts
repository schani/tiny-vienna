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

export const fronts: FrontPlan[] = [MOZART];
