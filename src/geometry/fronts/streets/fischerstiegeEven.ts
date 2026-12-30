import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { dormer, eaves, fence, figure, GLASS, IRON, LEAD, leaf, ledge, low, RIM, rim, rows, settle, STONE, TILE, WHITE } from './councilKit';
import type { Pt } from './laneKit';
import { NONE, place } from './lineKit';

/** Fischerstiege 4 to 8 and the corner of the Sterngasse, council houses of 1951 to 1953: cream above, rough grey below a stone ledge, small windows in a row over the shops. Axes and heights are read off a photograph straightened along the wall. */
export const pieces: Pieces = {};
const WALL = '#d2ccb9', BASE = '#928b7e', DARK: Mat = 'sash#34343a', RED = '#7c2f2a', PIT = 3.19;
const ups = (first: number): number[] => Array.from({ length: 6 }, (_, k) => first + k * PIT);
const W1 = 1.02, H1 = 1.68, WS = 0.96, HS = 1.56;
/** all above the ledge: six rows, eaves, a dormer over each axis; `cuts`: where the wall is parted so that it can bend */
const upper = (q: Part, long: number, xs: number[], first: number, foot: number, top: number, key: string): void => {
  const wins = rows(q, `${key} up`, xs, ups(first), W1, H1, (g) => { leaf(g, W1, H1); rim(g, W1, H1, 0.15); }), cuts = [0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), long]; for (let i = 0; i + 1 < cuts.length; i++) q.wall(WALL, cuts[i], cuts[i + 1], foot, top, wins.filter((w) => w.x > cuts[i] && w.x < cuts[i + 1]), 0, 0.3); for (const x of xs) stamp(q, 'fi dormer', x, top, 0, (g) => dormer(g, 0));
};
/** the row of small windows with its sill of stone, which breaks off between the groups */
const band = (q: Part, long: number, groups: number[][], lo: number, y0: number, y1: number, key: string, w = WS): void => {
  const xs = groups.flat(), wins = xs.map((x): Win => ({ x, w, lo, hi: lo + HS })), cuts = [0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), long]; for (let i = 0; i + 1 < cuts.length; i++) q.wall(BASE, cuts[i], cuts[i + 1], y0, y1, wins.filter((v) => v.x > cuts[i] && v.x < cuts[i + 1]), 0, 0.32);
  for (const x of xs) stamp(q, `${key} low`, x, lo, 0, (g) => low(g, w, HS, false)); for (const g of groups) for (let i = 0; i < g.length; i++) { const a = i ? (g[i - 1] + g[i]) / 2 : g[i] - w / 2 - 0.12, b = i + 1 < g.length ? (g[i] + g[i + 1]) / 2 : g[i] + w / 2 + 0.12; q.box(STONE, a, b, lo - 0.17, lo - 0.02, -0.16, 0.13, true); q.box(LEAD, a, b, lo - 0.02, lo - 0.008, -0.16, 0.14, true); }
};
const walk = (row: number[], long: number, x: number): number => { const t = Math.min(Math.max(x / long, 0), 1) * (row.length - 1), i = Math.min(Math.floor(t), row.length - 2); return row[i] + (row[i + 1] - row[i]) * (t - i) + 0.2; };
interface Room { a: number; b: number; door?: 'l' | 'r' | 'gate'; m?: Mat; kind?: 'generic' | 'generic2' | 'books' | 'home' | 'art' | 'bags'; shut?: string }
/** ground floor: openings in smooth stone frames set a little back, each on its own height of the sloping pavement */
const street = (q: Part, long: number, rooms: Room[], top: number, y1: number, fall: number[]): void => {
  const g = (x: number): number => walk(fall, long, x), wins = rooms.map((r): Win => ({ x: (r.a + r.b) / 2, w: r.b - r.a, lo: 0, hi: top })), ends = [0, ...rooms.slice(1).map((r, i) => (rooms[i].b + r.a) / 2), long]; for (let i = 0; i + 1 < ends.length; i++) q.wall(BASE, ends[i], ends[i + 1], -1.2, y1, wins.filter((w) => w.x > ends[i] && w.x < ends[i + 1]).map((w) => ({ ...w, lo: -1.2 })), 0, 0.55);
  rooms.forEach((r, k) => {
    const { a, b, m = DARK } = r, y = Math.max(g(a), g(b)), z = -0.4; for (const [u, v] of [[a, a + 0.1], [b - 0.1, b]]) q.box('#b3aea2', u, v, y - 0.6, top, -0.5, 0.02, true); q.box('#b3aea2', a, b, top - 0.1, top, -0.5, 0.02, true); q.box(STONE, a, b, y - 0.8, y + 0.05, -0.55, 0.0, true); const [u, v] = [a + 0.1, b - 0.1], hi = top - 0.1;
    if (r.door === 'gate') { q.box('#26241f', a, b, y, top, -1.7, -1.6, true); for (const [s, t] of [[u, u + 0.02], [v - 0.02, v]]) q.box('#5d564a', s, t, y, hi, -1.6, -0.4, true); fence(q, [[u, y, -0.7], [v, y, -0.7]], hi - y - 0.1, 0.11); q.box(IRON, u, v, y + 0.02, y + 0.5, -0.72, -0.69, true); q.curve(() => q.ball('glow#e6e6a8', [u + 0.32, hi - 0.95, -0.5], [0.15, 0.18, 0.15], 9)); q.box(IRON, u + 0.16, u + 0.48, hi - 0.78, hi - 0.73, -0.66, -0.34, true); return; }
    if (r.shut) { q.box(r.shut, u, v, y, hi, z - 0.06, z, true); q.detail(0.04, () => { for (let h = y + 0.1; h < hi; h += 0.12) q.box(IRON, u, v, h, h + 0.016, z, z + 0.012, true); }); return; }
    const wide = 0.95, [s0, s1] = r.door === 'l' ? [u + wide, v] : r.door === 'r' ? [u, v - wide] : [u, v]; q.shop(r.kind ?? 'generic', s0, s1, y + 0.5, hi - 0.3, z, { frame: m, unit: [k % 2, 1], seed: k + long }); q.box(m, s0, s1, y + 0.05, y + 0.5, z - 0.05, z + 0.05, true); q.box(m, u, v, hi - 0.3, hi, z - 0.05, z + 0.08, true);
    if (r.door) { const c = r.door === 'l' ? u + wide / 2 : v - wide / 2; q.pane({ x: c, w: wide, lo: y + 0.05, hi: hi - 0.3 }, z, m, 1, 0, 0.1, GLASS); q.box('metal#a9a69c', c + 0.3, c + 0.34, y + 0.95, y + 1.4, z + 0.05, z + 0.1, true); }
  });
};
/** letters one after the other from x on; they bend with the wall */
const spell = (q: Part, m: Mat, s: string, x: number, y: number, h: number, step: number): void => { [...s].forEach((c, i) => { if (c !== ' ') q.text(m, c, x + i * step, y, h, 0.004, 0.03); }); };
const arms = (q: Part, x: number, y: number): void => { q.prism(RED, [[x - 0.14, y], [x, y - 0.18], [x + 0.14, y], [x + 0.14, y + 0.2], [x - 0.14, y + 0.2]], 0, 0.03); q.box('#c9c2b4', x - 0.028, x + 0.028, y - 0.12, y + 0.2, 0.03, 0.04, true); q.box('#c9c2b4', x - 0.14, x + 0.14, y + 0.04, y + 0.095, 0.03, 0.04, true); };
const line = (long: number, n = 1): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => [(long * i) / n, 0]);
const crown = (q: Part, l: Pt[], top: number, y: number): void => { q.run(l, eaves(top, 0.58), RIM); q.run(l, [[0.5, top], [0.04, top + 0.55]], TILE); q.run(l, ledge(y - 0.42, 0.42, 0.28), STONE); };

// ---------------------------------------------------------------- Fischerstiege 4-8, the middle house: the wall bends inwards by 30 cm
const M = [[150.14, -734.6], [148.96, -726.36], [146.5, -714.24]] as Pt[], LM = Math.hypot(M[2][0] - M[0][0], M[2][1] - M[0][1]), FM = [-0.85, -0.63, -0.4, -0.13, 0.13, 0.39];
const inM = (q: Pt): Pt => { const l = Math.hypot(M[1][0] - M[0][0], M[1][1] - M[0][1]), [ux, uz] = [(M[1][0] - M[0][0]) / l, (M[1][1] - M[0][1]) / l], [x, z] = [q[0] - M[0][0], q[1] - M[0][1]]; return [x * ux + z * uz, -x * uz + z * ux]; };
pieces.feMiddle = (p) => p.on([0, 0], inM(M[2]), (t) => {
  const q = new Part(); upper(q, LM, [2.4, 5.4, 8.4, 11.45, 14.5, 17.65], 7.63, 6.9, 26.1, 'fe'); band(q, LM, [[1.65, 3.15], [5.35, 6.87, 8.4, 9.92, 11.4, 13.0, 14.6], [16.95, 18.65]], 4.55, 4.3, 6.9, 'fe');
  street(q, LM, [{ a: 1.05, b: 3.8, door: 'gate' }, { a: 4.85, b: 7.45, door: 'r', kind: 'books' }, { a: 8.6, b: 11.35, kind: 'bags', m: 'sash#7e3431' }, { a: 12.45, b: 15.1, shut: '#4c3732' }, { a: 16.35, b: 19.45, shut: '#4f4a40' }], 3.05, 4.3, FM);
  crown(q, line(LM, 10), 26.1, 7.24); arms(q, 3.9, 6.45); spell(q, RED, 'WOHNHAUS DER GEMEINDE WIEN ERRICHTET IN DEN JAHREN 1951-1953', 4.32, 6.38, 0.17, 0.203); spell(q, RED, 'LEDERWAREN', 5.85, 3.52, 0.36, 0.53);
  // relief over the gate: three figures with tools and cloth
  const g = new Part(), m = '#b5b0a4'; g.curve(() => { figure(g, m, -0.5, 0.06, 1.1, false, 0.7, 0.03); figure(g, m, 0.02, 0.0, 1.12, true, 0.2); figure(g, m, 0.55, 0.06, 1.1, false, -0.7, -0.03); g.ball(m, [0.02, 0.4, 0.13], [0.26, 0.2, 0.1], 8); g.limb(m, [-0.24, 0.05, 0.06], [-0.27, 1.02, 0.06], 0.045, 0.06, 5); g.limb(m, [0.3, 0.05, 0.06], [0.33, 0.95, 0.06], 0.045, 0.06, 5); g.limb(m, [-0.5, 0.36, 0.12], [0.55, 0.42, 0.12], 0.08, 0.1, 6); }); g.box(m, -0.78, 0.78, -0.05, 0.03, 0, 0.14, true); q.add(g, 2.5, 3.16, 0.0);
  // brackets for flags, number, board of the after-school club, bells
  for (const x of [0.65, 4.42]) { q.limb(IRON, [x, 2.35, 0.03], [x, 3.0, 0.03], 0.03, 0.03, 5); q.limb(IRON, [x, 2.95, 0.03], [x, 3.0, 0.42], 0.026, 0.026, 5); q.limb(IRON, [x, 2.45, 0.03], [x, 2.95, 0.36], 0.018, 0.018, 4); }
  q.box('#23262b', 4.2, 4.56, 1.98, 2.24, 0.01, 0.03, true); q.detail(0.02, () => q.text('#dfe0dc', '4-8', 4.38, 2.05, 0.13, 0.031, 0.002)); q.box('#dedfda', 0.17, 0.98, 0.72, 1.5, 0.01, 0.035, true); q.box('#5d8f45', 0.17, 0.98, 0.72, 0.79, 0.035, 0.038, true); q.text('#2b2b2c', 'HORT', 0.57, 1.28, 0.13, 0.036, 0.003); q.box('metal#3f4145', 4.02, 4.66, 0.55, 0.8, 0.0, 0.1, true); q.box('metal#8d8d88', 4.2, 4.38, 0.18, 0.42, 0.0, 0.03, true);
  settle(q, LM, [FM, FM]); const bow = Array.from({ length: 19 }, (_, i): Pt => { const u = (i + 1) / 20; return [u * LM, -0.302 * 4 * u * (1 - u)]; }); t.add(q.follow(bow, LM), 0, 0, 0);
});

// ---------------------------------------------------------------- the lower neighbour towards the Salzgries
const LN = 16.48, FN = [-0.77, -0.56, -0.35, -0.14, 0.08, 0.29];
pieces.feLower = (p) => {
  const q = new Part(); upper(q, LN, [2.2, 5.3, 8.4, 11.5, 14.6], 7.64, 6.6, 26.2, 'fe'); band(q, LN, [Array.from({ length: 9 }, (_, k) => 2.2 + 1.55 * k)], 4.27, 4.05, 6.6, 'fe'); street(q, LN, [{ a: 1.6, b: 4.6, kind: 'generic2', door: 'r' }, { a: 5.9, b: 9.1, kind: 'home', door: 'l' }, { a: 11.3, b: 15.0, shut: '#6d3431' }], 2.7, 4.05, FN); crown(q, line(LN), 26.2, 6.97);
  // red board of the tailor
  q.box('#a52b2b', 11.15, 15.12, 2.74, 3.98, 0.02, 0.1, true); q.text('#e9e7e2', 'ÄNDERUNGSSCHNEIDEREI', 13.13, 3.45, 0.225, 0.1, 0.012, 5.7); q.text('#e9e7e2', 'PUTZEREIÜBERNAHME', 13.13, 3.02, 0.225, 0.1, 0.012, 5.7); p.add(settle(q, LN, [FN, FN]), 0, 0, 0);
};

// ---------------------------------------------------------------- the corner of the Sterngasse
const LC = 14.7, LS = 18.34, FC = [-1.01, -0.83, -0.63, -0.43, -0.26, -0.14], FS = [-0.14, -0.05, 0, 0.02, 0.05, 0.08], TC = 25.9;
pieces.feCorner = (p) => {
  const q = new Part(); upper(q, LC, [1.74, 5.2, 8.65, 12.1], 7.92, 7.0, TC, 'fe'); band(q, LC, [Array.from({ length: 7 }, (_, k) => 2.7 + 1.72 * k)], 4.64, 4.4, 7.0, 'fe'); street(q, LC, [{ a: 3.3, b: 6.0, kind: 'generic', m: 'sash#2f3a55' }, { a: 6.7, b: 10.5, kind: 'home', m: 'sash#2f3a55', door: 'l' }, { a: 11.7, b: 13.9, shut: '#57483a' }], 3.12, 4.4, FC);
  spell(q, RED, 'FURNIERE', 11.3, 3.92, 0.28, 0.36); spell(q, RED, 'PLATTEN', 11.95, 3.42, 0.28, 0.36); p.add(settle(q, LC, [FC, FC]), 0, 0, 0);
};
pieces.feStern = (p) => {
  const q = new Part(); upper(q, LS, [2.5, 5.84, 9.18, 12.52, 15.86], 7.92, 7.0, TC, 'fe'); band(q, LS, [Array.from({ length: 8 }, (_, k) => 2.85 + 1.95 * k)], 4.64, 4.4, 7.0, 'fe wide', 1.2); street(q, LS, [{ a: 2.6, b: 7.0, kind: 'home', door: 'r' }, { a: 8.0, b: 11.4, kind: 'generic' }, { a: 12.6, b: 16.0, kind: 'generic2', door: 'l' }], 3.12, 4.4, FS);
  spell(q, RED, 'WOHNHAUS DER GEMEINDE WIEN', 3.1, 6.38, 0.18, 0.24); spell(q, RED, 'FUNDER', 3.9, 3.62, 0.42, 0.62); q.box('#d9d8d2', 3.35, 5.0, 2.45, 2.85, -0.34, -0.3, true); q.text('#a03030', 'FUNDER', 4.18, 2.55, 0.2, -0.3, 0.01, 6.2);
  q.box('#1f2f55', 0.45, 1.5, 3.12, 3.38, 0.012, 0.035, true); q.detail(0.015, () => q.text('#e8e8e4', '1., Sterngasse', 0.97, 3.205, 0.095, 0.036, 0.002)); p.add(settle(q, LS, [FS, FS]), 0, 0, 0);
};
const E: Pt[] = [[146.5, -714.24], [142.96, -699.97], [157.88, -689.3]];
pieces.feLedges = (p) => { const [ux, uz] = [(E[1][0] - E[0][0]) / LC, (E[1][1] - E[0][1]) / LC], [x, z] = [E[2][0] - E[0][0], E[2][1] - E[0][1]]; crown(p, [[0, 0], [LC, 0], [x * ux + z * uz, -x * uz + z * ux]], TC, 7.35); };

const plan = (house: string, top: number, n: number, members: FrontPlan['members']): FrontPlan => ({ house, photos: ['commons:Fischerstiege 10.JPG', 'commons:Fischerstiege 02.JPG'], shop: -1, open: true, bare: Array.from({ length: n }, (_, i) => i), top, wall: WALL, trim: RIM, sashes: WHITE, lines: Array.from({ length: n }, (_, e) => ({ edges: [e], at: [0.5] })), rows: [NONE], members });
export const fronts: FrontPlan[] = [
  plan('context-2195', 26.1, 2, [place(0, 8.32, []).put('feMiddle')]),
  plan('context-2196', 26.2, 1, [place(0, LN, []).put('feLower')]),
  plan('context-2194', TC, 2, [place(0, LC, []).put('feCorner'), place(1, LS, []).put('feStern'), place(0, LC, []).put('feLedges')]),
];
