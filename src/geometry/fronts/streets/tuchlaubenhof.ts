import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { Draw, Pt } from './laneKit';

/**
 * Tuchlaubenhof, Tuchlauben 7 and 7a: two houses of pale ribbed stone with round corners, between them the passage under its glass roof.
 * The walls stand in the pieces, from the corner of the lane round into the passage in one line; places are those of the city's map.
 */
export const pieces: Pieces = {};
const STONE = '#bfbab0', RIB = '#a29c92', PALE = '#cbc7be', NIGHT = 'metal#17181a', SASH = 'sash#d3cfc4', TILE = 'metal#5c6668';
/** middle of the storeys with ornament: [foot of the windows, their head] */
const FLOORS: Pt[] = [[12.95, 15.05], [16.65, 18.75], [20.4, 22.5], [24.15, 26.15]], FOOT = 12.0;
const box = (w: Win, g: number): Win => ({ ...w, w: w.w + 2 * g, lo: w.lo - g, hi: w.hi + g });

/** fine ribs of the stone: shadow lines from edge to edge, open where something else lies on the wall */
const ribs = (s: Part, long: number, y0: number, y1: number, gaps: Win[]): void => s.detail(0.05, () => { for (let y = y0 + 0.1; y < y1; y += 0.2) { let x = 0; for (const g of [...gaps.filter((g) => y > g.lo && y < g.hi).sort((a, b) => a.x - b.x), { x: long, w: 0, lo: 0, hi: 0 }]) { const e = g.x - g.w / 2; if (e - x > 0.03) s.flat(RIB, x, e, y, y + 0.06, 0.008); x = Math.max(x, g.x + g.w / 2); } } });
/** round flutes side by side in a band, closed above by a flat stone */
const flutes = (s: Part, a: number, b: number, y0: number, y1: number): void => { const n = Math.max(1, Math.round((b - a) / 0.3)), w = (b - a) / n; for (let k = 0; k < n; k++) stamp(s, `th flute ${w.toFixed(3)}${(y1 - y0).toFixed(2)}`, a + (k + 0.5) * w, y0, 0, (q) => { const h = y1 - y0, r = w * 0.46, at = (i: number): Pt => { const t = Math.PI * (1 - i / 4); return [Math.cos(t) * r, Math.sin(t) * 0.1]; }; for (let i = 0; i < 4; i++) { const [c, d] = [at(i), at(i + 1)]; q.quad(PALE, [c[0], 0, c[1]], [d[0], 0, d[1]], [d[0], h, d[1]], [c[0], h, c[1]]); q.tri(PALE, [0, h, 0], [c[0], h, c[1]], [d[0], h, d[1]], 1.05); } }); };
const bands = (s: Part, long: number, fields: Pt[]): void => { for (const [y0, y1] of [[5.95, 6.95], [10.95, 11.75]]) for (const [a, b] of fields) flutes(s, a, b, y0, y1); if (long > 1) for (const y of [5.85, 10.85]) for (const [a, b] of fields) s.box(PALE, a - 0.02, b + 0.02, y, y + 0.08, 0, 0.09, true); };

const HALF = 2.99, AXES = [-2.38, -1.28, 1.28, 2.38];
/** two pairs of windows in one frame, a stepped field between them: middle */
const group = (s: Part, x: number, lo: number, hi: number): void => stamp(s, `th group ${(hi - lo).toFixed(2)}`, x, lo, 0, (q) => {
  const h = hi - lo; for (const [a, b] of [[-HALF, -2.79], [-1.97, -1.69], [-0.87, -0.65], [0.65, 0.87], [1.69, 1.97], [2.79, HALF]]) q.box(PALE, a, b, 0, h + 0.02, -0.03, 0.06);
  q.box(PALE, -HALF, HALF, h, h + 0.26, 0, 0.06); q.box(PALE, -HALF - 0.08, HALF + 0.08, h + 0.26, h + 0.36, 0, 0.14, true); q.box(PALE, -HALF - 0.14, HALF + 0.14, h + 0.36, h + 0.44, 0, 0.21, true); q.box(PALE, -HALF - 0.1, HALF + 0.1, -0.2, 0, 0, 0.17, true);
  q.box(PALE, -0.65, 0.65, 0, h, 0, 0.03); for (const [w, a, d] of [[0.44, 0.22, 0.07], [0.33, 0.36, 0.11], [0.21, 0.52, 0.15]]) q.box(PALE, -w, w, a, h - a, 0, d, true);
  q.detail(0.05, () => { const n = Math.round(h / 0.16); for (let k = 0; k < n; k++) for (const u of [-0.56, 0.56]) q.box(PALE, u - 0.045 + (k % 2) * 0.03, u + 0.025 + (k % 2) * 0.03, (k + 0.15) * (h / n), (k + 0.85) * (h / n), 0.03, 0.075); });
  AXES.forEach((u) => q.casement({ x: u, w: 0.82, lo: 0, hi: h }, -0.17, SASH, 1, 2));
});
interface Stretch { /** middles of the groups */ groups: number[]; /** single windows in the upper storeys */ single?: number[]; /** large windows of the first floor: [middle, width] */ large: Pt[]; /** shops: [from, to, ware, door] */ shops: Array<[number, number, 'bags' | 'fashion' | 'luxury' | 'jewelry' | 'home' | 'shoes', boolean]>; /** stretch where a portal stands: nothing below the second band */ free?: Pt }
const GROUND = 5.7;
const straight = (o: Stretch): ((s: Part, long: number) => void) => (s, long) => {
  FLOORS.forEach(([lo, hi], k) => {
    const y0 = k ? FLOORS[k - 1][1] + 0.6 : FOOT, y1 = k === 3 ? 26.75 : hi + 0.6, wins: Win[] = [...o.groups.flatMap((g) => AXES.map((u): Win => ({ x: g + u, w: 0.82, lo, hi }))), ...(o.single ?? []).map((x): Win => ({ x, w: 0.95, lo, hi }))].sort((a, b) => a.x - b.x);
    s.wall(STONE, 0, long, y0, y1, wins, 0, 0.2); for (const g of o.groups) group(s, g, lo, hi);
    for (const x of o.single ?? []) { const w: Win = { x, w: 0.95, lo, hi }; s.casement(w, -0.17, SASH, 2, 2); s.surround(PALE, w, 0, 0.16, 0.06); s.box(PALE, x - 0.72, x + 0.72, lo - 0.18, lo, 0, 0.16, true); }
    ribs(s, long, y0, y1, [...o.groups.map((x): Win => ({ x, w: 2 * HALF + 0.24, lo: lo - 0.24, hi: hi + 0.46 })), ...(o.single ?? []).map((x) => box({ x, w: 0.95, lo, hi }, 0.2))]);
  });
  const [f0, f1] = o.free ?? [long, long], spans: Pt[] = o.free ? [[0, f0], [f1, long]] : [[0, long]];
  for (const [a, b] of spans) if (b - a > 0.05) {
    const wins = o.large.filter(([x]) => x > a && x < b).map(([x, w]): Win => ({ x, w, lo: 7.65, hi: 10.25 })); s.wall(PALE, a, b, GROUND, FOOT, wins, 0, 0.5);
    for (const w of wins) { const [u, v] = [w.x - w.w / 2, w.x + w.w / 2]; s.shop('fashion', u, v, w.lo, w.hi, -0.42, { frame: NIGHT, floor: 7.3 }); const n = w.w > 2.3 ? 4 : w.w > 1.5 ? 3 : 2; for (let k = 0; k <= n; k++) { const x = u + (w.w * k) / n; s.box(NIGHT, Math.max(u, x - 0.035), Math.min(v, x + 0.035), w.lo, w.hi, -0.42, -0.35); } for (const y of [w.lo, w.hi - 0.75, w.hi - 0.07]) s.box(NIGHT, u, v, y, y + 0.07, -0.42, -0.35, true); s.box(PALE, u - 0.08, v + 0.08, w.lo - 0.12, w.lo, 0, 0.07, true); }
    // the piers between the windows stand out, the bands are divided at them
    const cuts = [a, ...wins.slice(1).map((w, k) => (wins[k].x + wins[k].w / 2 + w.x - w.w / 2) / 2), b]; bands(s, b - a, cuts.slice(1).map((c, k): Pt => [cuts[k] + 0.24, c - 0.24])); for (const c of cuts.slice(1, -1)) s.box(PALE, c - 0.2, c + 0.2, 7.3, 10.7, 0, 0.07);
  }
  for (const [a, b, ware, door] of o.shops) { s.shop(ware, a, b, 0.1, 4.75, -0.06, { frame: NIGHT, door, unit: [a, b] }); const n = Math.max(1, Math.round((b - a) / 1.5)); for (let k = 0; k <= n; k++) { const x = a + ((b - a) * k) / n; s.box(NIGHT, x - 0.03, x + 0.03, 0.1, 4.75, -0.06, 0.03); } if (door) s.box(NIGHT, a, b, 2.7, 2.78, -0.06, 0.02, true); }
  for (const [a, b] of spans) { let x = a; for (const e of [...o.shops.filter(([u]) => u >= a - 0.01 && u < b).map(([u, v]): Pt => [u, v]), [b, b] as Pt]) { if (e[0] - x > 0.01) s.box(NIGHT, x, e[0], 0.05, 4.8, -0.12, 0.02); x = Math.max(x, e[1]); } }
  for (const [a, b] of spans) if (b - a > 0.05) { s.box(NIGHT, a, b, 4.75, GROUND, -0.1, 0.07); s.box(NIGHT, a, b, 0, 0.1, -0.1, 0.05, true); }
};
/** round corner of short faces; the window of the first floor lies in the middle four of eight */
const round = (p: Part, pts: Pt[], ware: Stretch['shops'][0][2]): void => {
  const n = pts.length - 1; for (let i = 0; i < n; i++) p.on(pts[i], pts[i + 1], (s, long) => {
    s.wall(STONE, 0, long, FOOT, 26.75, [], 0, 0.1); ribs(s, long, FOOT, 26.75, []); const open = i >= 2 && i < n - 2;
    s.wall(PALE, 0, long, GROUND, open ? 7.65 : FOOT, [], 0, 0.1); if (open) s.wall(PALE, 0, long, 10.25, FOOT, [], 0, 0.1); bands(s, long, [[0.01, long - 0.01]]); s.box(NIGHT, 0, long, 4.75, GROUND, -0.1, 0.07); s.box(NIGHT, 0, long, 0, 0.1, -0.1, 0.05, true);
    if (i % 2) s.box(NIGHT, long - 0.03, long + 0.03, 0.1, 4.75, -0.12, 0.03); if (!i) s.box(NIGHT, -0.05, 0.03, 0.1, 4.75, -0.12, 0.03);
  });
  for (let i = 0; i < n; i += 2) p.on(pts[i], pts[i + 2], (s, long) => s.shop(ware, 0, long, 0.1, 4.75, 0.0, { frame: NIGHT, unit: [0, long] }));
  const [a, b] = [pts[2], pts[n - 2]], mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  p.on(a, b, (s, long) => { const z = -0.3; for (const y of [7.65, 10.25]) { s.quad(PALE, [0, y, 0], [long, y, 0], [long, y, z], [0, y, z], 0.8); s.quad(PALE, [0, y, z], [long, y, z], [long, y, 0], [0, y, 0], 0.8); } s.shop('fashion', 0.16, long - 0.16, 7.65, 10.25, z, { frame: NIGHT, floor: 7.3 }); for (const x of [0.19, long / 2, long - 0.19]) s.box(NIGHT, x - 0.035, x + 0.035, 7.65, 10.25, z, z + 0.07); for (const y of [7.65, 9.5, 10.18]) s.box(NIGHT, 0.16, long - 0.16, y, y + 0.07, z, z + 0.07, true); for (const [x, y, e, f] of [[0, 0, 0.16, z], [long - 0.16, z, long, 0]]) s.quad(PALE, [x, 7.65, y], [e, 7.65, f], [e, 10.25, f], [x, 10.25, y], 0.86); });
  // sill and lintel between the pane and the curve
  for (const [y, up] of [[7.65, 1], [10.25, 0.72]] as Pt[]) for (let i = 2; i < n - 2; i++) { const [c, d] = [pts[i], pts[i + 1]], [C, D, M]: V3[] = [[c[0], y, c[1]], [d[0], y, d[1]], [mid[0], y, mid[1]]]; if (up === 1) p.up(PALE, C, D, M); else { p.tri(PALE, C, D, M, up); p.tri(PALE, D, C, M, up); } }
};
/** ledges, bands and the tiled edge of the roof along the whole front */
const ledges = (p: Part, path: Pt[], eave: number): void => {
  p.run(path, [[0, 5.68], [0.1, 5.7], [0.1, 5.82], [0, 5.84]], PALE); p.run(path, [[0, 7.0], [0.08, 7.05], [0.14, 7.12], [0.14, 7.24], [0.08, 7.34], [0, 7.38]], PALE); p.run(path, [[0, 10.62], [0.07, 10.66], [0.07, 10.8], [0, 10.84]], PALE); p.run(path, [[0, 11.78], [0.1, 11.82], [0.15, 11.9], [0.13, 12.02], [0, 12.1]], PALE);
  p.run(path, [[0, 26.7], [0.1, 26.74], [0.14, 26.86], [0.34, 26.98], [0.4, 27.02]], PALE); p.run(path, [[0.4, 27.02], [0.52, 27.1], [0.56, 27.22], [0.5, 27.34], [0.3, eave], [-0.5, eave + 0.35]], TILE);
  p.detail(0.08, () => { for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (s, long) => { const n = Math.max(1, Math.round(long / 0.42)); for (let k = 0; k < n; k++) s.limb(TILE, [((k + 0.5) * long) / n, 27.16, 0.56], [((k + 0.5) * long) / n, eave + 0.02, 0.32], 0.07, 0.07, 5); }); });
};

// ---------------------------------------------------------------- the two houses, in metres of the map
type World = Pt;
const frame = (o: World, to: World) => { const d = Math.hypot(to[0] - o[0], to[1] - o[1]), u: Pt = [(to[0] - o[0]) / d, (to[1] - o[1]) / d]; return ([x, z]: World): Pt => { const a = x - o[0], b = z - o[1]; return [a * u[0] + b * u[1], -a * u[1] + b * u[0]]; }; };
/** where two walls would meet, and the points of the round corner that starts `t` before it */
const corner = (a: Pt, b: Pt, c: Pt, d: Pt, t: number, n = 8): Pt[] => {
  const u: Pt = [b[0] - a[0], b[1] - a[1]], v: Pt = [d[0] - c[0], d[1] - c[1]], k = ((c[0] - a[0]) * v[1] - (c[1] - a[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]), P: Pt = [a[0] + u[0] * k, a[1] + u[1] * k], lu = Math.hypot(...u), lv = Math.hypot(...v), s: Pt = [P[0] - (u[0] / lu) * t, P[1] - (u[1] / lu) * t], e: Pt = [P[0] + (v[0] / lv) * t, P[1] + (v[1] / lv) * t];
  const cos = (u[0] * v[0] + u[1] * v[1]) / lu / lv, turn = Math.acos(cos), r = t / Math.tan(turn / 2), m: Pt = [s[0] + (u[1] / lu) * r, s[1] - (u[0] / lu) * r], a0 = Math.atan2(s[1] - m[1], s[0] - m[0]); let da = Math.atan2(e[1] - m[1], e[0] - m[0]) - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, i): Pt => { const g = a0 + (da * i) / n; return [m[0] + Math.cos(g) * r, m[1] + Math.sin(g) * r]; });
};
const AWAY = Object.fromEntries([1, 2, 3].map((k) => [k, { y: [-1, -0.9] as Pt, at: [] as number[] }]));
const plan = (house: string, edges: number[], names: string[], line: number, top: number): FrontPlan => ({
  house, photos: ['commons:Tuchlaubenhof, Tuchlauben 7, 7a Wien 1.JPG', 'commons:Wien Innere Stadt Tuchlauben-Hof 959.jpg', 'commons:Wien - Tuchlaubenhof (44657955141).jpg'], shop: -1, open: true, bare: edges, top, wall: STONE, trim: PALE, sashes: SASH,
  lines: edges.map((e) => ({ edges: [e], at: [], rows: AWAY })), rows: [{ y: [-1, -0.9], at: [] }, { y: [0, 10], w: 1, lo: 1, hi: 2 }, { y: [10, 20], w: 1, lo: 11, hi: 12 }, { y: [20, top], w: 1, lo: 21, hi: 22 }] as FrontRow[],
  members: names.map((name): FrontMember => ({ is: 'piece', name, line, at: -1, y: 0 })),
});

// ---- no. 7, left of the passage: from the seam to no. 5 round the corner to the back of the passage
const A = frame([-37.64, -436.51], [-29.38, -441.76]), A0: Pt = [0, 0], A1 = A([-29.38, -441.76]), A2 = A([-29.98, -444.59]), A3 = A([-64.49, -472.31]);
const ARC_A = corner(A0, A1, A2, A3, 2.5), LA = Math.hypot(ARC_A[8][0] - A3[0], ARC_A[8][1] - A3[1]);
const MIU = (s: Part, x: number, y: number, h: number, z: number): void => s.text('glow#c9a75c', 'MIU MIU', x, y, h, z, 0.03, 8.5);
const pair = (g: number, w = 2.5): Pt[] => [[g - 2.03, w], [g + 2.03, w]];
pieces.thLeft = (p) => {
  const end = A([-59.87, -478.31]);
  p.on(A0, ARC_A[0], (s, l) => { straight({ groups: [l / 2 - 0.1], large: pair(l / 2 - 0.1), shops: [[0.12, 3.1, 'bags', false], [3.2, 5.8, 'bags', true], [5.9, l, 'bags', false]] })(s, l); MIU(s, 1.6, 4.32, 0.17, 0.02); MIU(s, 4.5, 4.32, 0.17, 0.02); });
  round(p, ARC_A, 'bags'); p.on(ARC_A[2], ARC_A[5], (s, l) => MIU(s, l / 2, 5.05, 0.34, 0.2));
  p.on(ARC_A[8], A3, (s, l) => straight({ groups: [4.3, 12.6, 20.9, 29.2, 37.5], large: [4.3, 12.6, 20.9, 29.2, 37.5].flatMap((g) => pair(g)), shops: [[0.1, 4.2, 'bags', false], [4.3, 8.3, 'jewelry', true], [8.4, 12.5, 'jewelry', false], [12.6, 16.7, 'fashion', true], [16.8, 20.9, 'fashion', false], [21.0, 25, 'shoes', true], [25.1, 29.2, 'shoes', false], [29.3, 33.4, 'home', true], [33.5, 37.5, 'home', false], [37.6, l - 0.2, 'home', false]] })(s, l));
  ledges(p, [A0, ...ARC_A, A3], 27.8);
  // the wall at the end: a wide low arch over the way through, four windows in each storey
  p.on(A3, end, (s, l) => {
    const c = l / 2, wins: Win[] = [c - 2.3, c - 1.1, c + 1.1, c + 2.3].map((x) => ({ x, w: 0.95, lo: 0, hi: 0 }));
    FLOORS.forEach(([lo, hi], k) => { const list = wins.map((w): Win => ({ ...w, lo, hi })), y0 = k ? FLOORS[k - 1][1] + 0.6 : FOOT, y1 = k === 3 ? 26.75 : hi + 0.6; s.wall(STONE, 0, l, y0, y1, list, 0, 0.2); for (const w of list) { s.casement(w, -0.17, SASH, 2, 2); s.surround(PALE, w, 0, 0.13, 0.06); } s.box(PALE, c - 3.05, c + 3.05, lo - 0.18, lo, 0, 0.16, true); s.box(PALE, c - 3.05, c + 3.05, hi + 0.16, hi + 0.3, 0, 0.18, true); ribs(s, l, y0, y1, [{ x: c, w: 6.2, lo: lo - 0.2, hi: hi + 0.32 }]); });
    const n = 14, half = 3.15, y = (u: number): number => 7.1 + 2.9 * Math.sqrt(Math.max(0, 1 - (u / half) ** 2)); s.wall(PALE, 0, l, 5.3, 7.1, [], 0, 0.3); s.wall(PALE, 0, c - half, 7.1, FOOT); s.wall(PALE, c + half, l, 7.1, FOOT);
    for (let i = 0; i < n; i++) { const [u, v] = [-half + (2 * half * i) / n, -half + (2 * half * (i + 1)) / n], [a, b] = [y(u), y(v)]; s.quad(PALE, [c + u, a, 0], [c + v, b, 0], [c + v, FOOT, 0], [c + u, FOOT, 0]); s.quad(PALE, [c + u, a, -0.4], [c + v, b, -0.4], [c + v, b, 0], [c + u, a, 0], 0.8); s.quad('warm#4a4f50', [c + u, 7.1, -0.38], [c + v, 7.1, -0.38], [c + v, b, -0.38], [c + u, a, -0.38]); s.quad(PALE, [c + u, a + 0.02, 0.09], [c + v, b + 0.02, 0.09], [c + v * 1.07, b + 0.28, 0.09], [c + u * 1.07, a + 0.28, 0.09]); if (i && i % 2 === 0) s.box(NIGHT, c + u - 0.035, c + u + 0.035, 7.1, a, -0.38, -0.3); }
    s.box(NIGHT, c - half, c + half, 8.55, 8.63, -0.38, -0.31); s.box(PALE, c - half, c + half, 7.0, 7.12, -0.4, 0.12, true); flutes(s, c - 3.3, c + 3.3, 10.95, 11.75);
    // the way through below it, white walls with doors at its back
    for (const x of [0, l - 0.7]) s.box(PALE, x, x + 0.7, 0, 5.3, -3.2, 0); s.flat('#c4c1b8', 0.7, l - 0.7, 0, 5.3, -3.2); s.quad('#d5d2c9', [0.7, 5.3, 0], [l - 0.7, 5.3, 0], [l - 0.7, 5.3, -3.2], [0.7, 5.3, -3.2], 0.7); for (const x of [c - 1.6, c + 1.6]) { s.shop('fashion', x - 0.85, x + 0.85, 0.05, 3.3, -3.1, { frame: NIGHT, door: true }); s.box(NIGHT, x - 0.95, x + 0.95, 3.3, 3.42, -3.2, -3.05, true); } s.up('#8e8c86', [0.7, 0.03, 0], [l - 0.7, 0.03, 0], [l - 0.7, 0.03, -3.2]); s.up('#8e8c86', [0.7, 0.03, 0], [l - 0.7, 0.03, -3.2], [0.7, 0.03, -3.2]);
    s.box(NIGHT, 0.7, 1.75, 3.55, 4.15, -0.1, 0.12); s.text('#e2ddd0', 'BAMPINI', 1.22, 3.77, 0.15, 0.12, 0.01, 6.6);
  });
  ledges(p, [A3, end], 27.8);
};
/** cylinders of light on long cords in the middle of the passage */
pieces.thLamps = (p) => p.on(ARC_A[8], A3, (s) => { for (const [k, x] of [2.5, 9.5, 16.5, 23.5, 30.5, 37.5].entries()) stamp(s, 'th lamp', x, 8.9 + (k % 2) * 0.25, 3.9, (q) => { q.curve(() => { q.lathe('lamp#f1dfc6', [[0.36, 0.06], [0.36, 2.62]], 0, 0, 16); q.lathe('lamp#f1dfc6', [[0, 0.05], [0.36, 0.06]], 0, 0, 16); }); for (const y of [0, 0.82, 1.68, 2.56]) q.lathe('#26241f', [[0.36, y], [0.41, y], [0.41, y + 0.12], [0.36, y + 0.12]], 0, 0, 16); q.lathe('#26241f', [[0.38, 2.68], [0, 2.72]], 0, 0, 16); q.limb('#26241f', [0, 2.7, 0], [0, 15.8, 0], 0.012, 0.012, 4); }); });

/** steel of the glass roof over the passage: rafters in pairs up to a ridge, thin bars along them, ties across */
pieces.thGlass = (p) => p.on(ARC_A[8], A3, (s, l) => {
  const w = 7.75, foot = 27.1, rise = 2.1, m = 'metal#5f6b70', n = Math.round((l + 1) / 1.6), at = (t: number): Pt => [t * w, foot + rise * (1 - Math.abs(2 * t - 1))];
  s.detail(0.07, () => { for (let k = 0; k <= n; k++) { const x = -1 + ((l + 1) * k) / n; for (const [a, b] of [[0, 0.5], [0.5, 1]]) { const [u, v] = [at(a), at(b)]; s.limb(m, [x, u[1], u[0]], [x, v[1], v[0]], 0.05, 0.05, 4); } if (k % 2 === 0) { s.limb(m, [x, foot + 0.05, 0], [x, foot + rise * 0.55, w / 2], 0.02, 0.02, 4); s.limb(m, [x, foot + rise * 0.55, w / 2], [x, foot + 0.05, w], 0.02, 0.02, 4); s.limb(m, [x, foot + rise * 0.55, w / 2], [x, foot + rise, w / 2], 0.02, 0.02, 4); } } });
  // panes between the rafters, laid on the bars
  for (let k = 0; k < n; k++) for (const [a, b] of [[0, 0.5], [0.5, 1]]) { const [x0, x1] = [-1 + ((l + 1) * k) / n + 0.03, -1 + ((l + 1) * (k + 1)) / n - 0.03], [u, v] = [at(a), at(b)]; s.quad('clear#cfdde2', [x0, u[1] + 0.07, u[0]], [x0, v[1] + 0.07, v[0]], [x1, v[1] + 0.07, v[0]], [x1, u[1] + 0.07, u[0]]); }
  s.detail(0.05, () => { for (const t of [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1]) { const u = at(t), r = t === 0 || t === 0.5 || t === 1 ? 0.06 : 0.025; s.limb(m, [-1, u[1] + 0.04, u[0]], [l, u[1] + 0.04, u[0]], r, r, 4); } });
});

// ---- no. 7a, right of the passage: the back wing, the gate, round the corner to the street, round the next into the lane
const B = frame([-19.32, -448.03], [-13.4, -451.91]), Bin = B([-40.84, -463.18]), Bout = B([-22.84, -448.79]), B0: Pt = [0, 0], B1 = B([-13.4, -451.91]), B2 = B([-12.45, -454.72]), B3 = B([-30.18, -474.56]);
const ARC_B = corner(Bin, Bout, B0, B1, 2.4), ARC_C = corner(B0, B1, B2, B3, 2.4), Bback = B([-59.87, -478.31]);
pieces.thRight = (p) => {
  p.on(Bback, Bin, (t, l) => { const s = new Part(); straight({ groups: [4.4, 12.4, 20.3], large: [4.4, 12.4, 20.3].flatMap((g) => pair(g)), shops: [[0.2, 4.4, 'luxury', false], [4.5, 8.3, 'luxury', true], [8.4, 12.4, 'fashion', false], [12.5, 16.3, 'fashion', true], [16.4, 20.3, 'home', false], [20.4, l - 0.1, 'home', true]] })(s, l); ledges(s, [[0, 0], [l, 0]], 27.0); s.box(PALE, l - 0.05, l, 0, 26.75, -0.4, -0.004); s.box(PALE, 0, 0.05, 0, 26.75, -0.4, -0.004); t.add(s, 0, 0, 0.2); });
  p.on(Bin, ARC_B[0], (s, l) => { const g = [9.1, 17.0]; straight({ groups: g, single: [1.75, 3.45], large: g.flatMap((x) => pair(x, 2.4)), free: [0, 5.2], shops: [[5.3, 9.1, 'fashion', false], [9.2, 13, 'fashion', true], [13.1, 17, 'fashion', false], [17.1, l, 'fashion', false]] })(s, l); s.text('#e9e7e2', 'EMPORIO ARMANI', l - 3.2, 5.06, 0.24, 0.07, 0.03, 6.8, true); gate(s, 2.6); });
  round(p, ARC_B, 'fashion');
  p.on(ARC_B[8], ARC_C[0], (s, l) => { straight({ groups: [l / 2], large: [[l / 2 - 1.75, 2.6], [l / 2 + 1.75, 2.6]], shops: [[0, l / 2 - 1.3, 'fashion', false], [l / 2 - 1.2, l / 2 + 1.2, 'fashion', true], [l / 2 + 1.3, l, 'fashion', false]] })(s, l); s.text('#eeece8', 'EMPORIO', l / 2 - 1.75, 4.98, 0.42, 0.07, 0.04, 6.8, true); s.text('#eeece8', 'ARMANI', l / 2 + 1.75, 4.98, 0.42, 0.07, 0.04, 6.8, true); eagle(s, l / 2, 4.92, 1.15); });
  round(p, ARC_C, 'fashion'); p.on(ARC_C[8], B3, (s, l) => straight({ groups: [4.2, 12.3, 20.4], large: [4.2, 12.3, 20.4].flatMap((g) => pair(g)), shops: [[0, 4.2, 'fashion', false], [4.3, 8.2, 'fashion', false], [8.3, 12.3, 'home', false], [12.4, 16.3, 'home', true], [16.4, 20.4, 'home', false], [20.5, l - 0.2, 'home', false]] })(s, l));
  ledges(p, [Bin, ...ARC_B, ...ARC_C, B3], 27.0);
};
/** eagle of flat bars with spread wings */
const eagle = (s: Part, x: number, y: number, w: number): void => { const m = '#eeece8'; for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const a = 0.05 + i * 0.07, top = y + 0.52 - i * 0.085; s.prism(m, k > 0 ? [[x + a * 0.4, top - 0.1], [x + (w / 2) * (1 - i * 0.17), top], [x + (w / 2) * (1 - i * 0.17) - 0.05, top - 0.06], [x + a * 0.4, top - 0.16]] : [[x - a * 0.4, top - 0.16], [x - (w / 2) * (1 - i * 0.17) + 0.05, top - 0.06], [x - (w / 2) * (1 - i * 0.17), top], [x - a * 0.4, top - 0.1]], 0.07, 0.11); } s.box(m, x - 0.05, x + 0.05, y, y + 0.46, 0.07, 0.12); s.box(m, x - 0.05, x + 0.12, y + 0.46, y + 0.54, 0.07, 0.12); };
/** stone gate of the house in the passage: door between two lights, the board with its name, a round window over it in a roped arch */
const gate = (s: Part, x: number): void => {
  const w = 3.3, crown = 8.4, spring = crown - w / 2, l = 5.2; s.wall(PALE, 0, l, 0, FOOT, [{ x, w, lo: 0, hi: crown, arch: true }], 0, 0.45); s.courses(PALE, 0, l, 0.1, 10.6, 0, 0.03, 0.42, [{ x, w: w + 0.9, lo: 0, hi: crown + 0.45, arch: true }], 0.8, 0.02); flutes(s, 0.4, l - 0.4, 10.95, 11.75);
  s.arc(PALE, x, spring, w / 2, w / 2 + 0.42, 0, 0.1, 0, Math.PI, 18); s.detail(0.06, () => { for (let i = 0; i < 26; i++) { const a = (Math.PI * (i + 0.5)) / 26, r = w / 2 + 0.32; s.ball(PALE, [x + Math.cos(a) * r, spring + Math.sin(a) * r, 0.11], [0.1, 0.1, 0.07], 5); } }); for (const k of [-1, 1]) s.box(PALE, x + k * (w / 2 + 0.21) - 0.24, x + k * (w / 2 + 0.21) + 0.24, 0, spring, 0, 0.08);
  const z = -0.4; s.flat(PALE, x - w / 2, x + w / 2, 0, crown, z - 0.01); // field behind it all; the arch in front cuts it off
  s.box('#8d8a72', x - w / 2, x + w / 2, 4.05, 5.15, z, z + 0.16); s.text('#35332c', 'TUCHLAUBENHOF', x, 4.46, 0.27, z + 0.16, 0.02, 6.6); s.box(PALE, x - w / 2, x + w / 2, 3.85, 4.05, z, z + 0.24, true); s.box(PALE, x - w / 2, x + w / 2, 5.15, 5.35, z, z + 0.24, true);
  for (const k of [-1, 1]) { const v: Win = { x: x + k * 0.46, w: 0.7, lo: 5.65, hi: 7.7 }; s.flat('warm#4a4f50', v.x - 0.35, v.x + 0.35, v.lo, v.hi, z + 0.02); s.box(SASH, v.x - 0.35, v.x - 0.29, v.lo, v.hi, z, z + 0.09); s.box(SASH, v.x + 0.29, v.x + 0.35, v.lo, v.hi, z, z + 0.09); for (const y of [v.lo, 7.0, v.hi - 0.07]) s.box(SASH, v.x - 0.35, v.x + 0.35, y, y + 0.07, z, z + 0.09); const u = x + k * 1.18; s.flat('warm#3e3a34', u - 0.28, u + 0.28, 0.6, 3.6, z + 0.02); s.box(PALE, x + k * 0.8 - 0.09, x + k * 0.8 + 0.09, 0, 3.85, z, z + 0.2); }
  s.box('#2d2723', x - 0.71, x + 0.71, 0.05, 2.75, z, z + 0.05); for (const k of [-1, 1]) for (const [a, b] of [[0.25, 1.0], [1.15, 2.55]]) s.box('#3a322c', x + k * 0.35 - 0.24, x + k * 0.35 + 0.24, a, b, z + 0.05, z + 0.08); s.flat('warm#3e3a34', x - 0.71, x + 0.71, 2.8, 3.8, z + 0.02); s.box(NIGHT, x - 0.24, x + 0.24, 3.45, 3.8, z + 0.1, z + 0.14); s.text('#e2ddd0', '7A', x, 3.53, 0.18, z + 0.14, 0.01);
};
/** its back in the Seitzergasse stands in seitzergasse.ts; line 9 is the wall that begins at the church */
const withBack = (f: FrontPlan): FrontPlan => ({ ...f, photos: [...f.photos!, 'commons:Seitzergasse Wien 2022-08-08 01.jpg', 'commons:BAWAG Vienna Aug 2006.jpg', 'commons:Wien I Seitzergasse 6 2024-08-01 JM 5D413587.jpg'], members: [...f.members!, { is: 'piece', name: 'sgBack', line: 9, at: -1, y: 0 }] });
export const fronts: FrontPlan[] = [withBack(plan('r6526923', [6, 7, 8, 9, 10, 11, 12, 13, 21, 22, 23], ['thLeft', 'thLamps', 'thGlass'], 0, 27.8)), plan('w353076268', [8, 7, 6, 5, 4, 3, 2, 1, 0], ['thRight'], 4, 27.0)];
