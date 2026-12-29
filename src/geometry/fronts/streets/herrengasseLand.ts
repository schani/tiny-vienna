import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { corinthian } from '../../heroes/eastKit';
import { bands, frame as panel, scroll } from '../../heroes/palaceKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { balcony } from '../../landmarks/arkaden/house';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import { flatArch } from './josefsplatzPieces';
import { each, from, ground, hood, letters, opening, type Hole } from './herrengassePieces';

/** The two large public buildings of the Herrengasse, on both sides of the Leopold-Figl-Gasse: the house of the Estates (no. 13) and the governor's office (no. 11). */

// ---------------------------------------------------------------- Herrengasse 13, Palais Niederösterreich

export const LAND = { wall: '#dbdbd9', trim: '#cabfac', rough: '#c5b9a5', foot: '#b8ac98', sash: 'sash#e3e4e2', left: [0.243, 0.547, 0.853], right: [0.147, 0.453, 0.757] } as const;
const N = LAND;
/** window under a round arch in the ground floor */
const arched = (x: number, more: Partial<Hole> = {}): Hole => ({ x, w: 1.62, lo: 1.75, hi: 4.85, arch: true, as: 'sash', m: N.sash, cols: 3, bars: false, ring: 0.16, out: 0.07, wedge: 0.8, half: 1.62, ...more });
const landGround = (length: number, holes: Hole[]) => (q: Part): void => {
  ground(q, { length, top: 7.05, wall: N.rough, rough: N.rough, trim: N.trim, foot: [1.5, 0.16, N.foot], course: 0.52, len: 1.25, deep: 0.07, holes });
  q.run([[0, 0], [length, 0]], [[0, 7.0], [0.08, 7.04], [0.1, 7.2], [0.26, 7.34], [0.32, 7.46], [0.32, 7.54], [0, 7.62]], N.trim);
};
/** what the windows of the wings have beside their frames: balusters under the sill, hoods on brackets */
const landWing = (length: number, at: readonly number[], holes: Hole[]) => from((q) => {
  landGround(length, holes)(q);
  const X = at.map((t) => t * length);
  // the strip between the two ledges: posts of stone and balusters under each window
  each(q, 'land strip', X, (p) => { p.flat(N.trim, -0.72, 0.72, 7.6, 8.32, 0.015, 0.7); for (let i = 0; i < 6; i++) p.baluster(N.trim, -0.6 + i * 0.24, 0.1, 7.64, 8.28, 0.085); p.box(N.trim, -0.98, -0.72, 7.6, 8.36, 0, 0.17); p.box(N.trim, 0.72, 0.98, 7.6, 8.36, 0, 0.17); });
  each(q, 'land 1', X, (p) => hood(p, N.trim, 0.9, 11.62, 12.3, { w: 0.2, out: 0.42 }));
  each(q, 'land 2', X, (p) => hood(p, N.trim, 0.84, 16.28, 16.85, { scrolls: false, out: 0.3 }));
});

const AX = [2.9, 6.3, 9.7, 13.8, 17.9, 21.3, 24.7], COLS = [1.2, 4.6, 8, 11.41, 16.19, 19.6, 23, 26.4], BACKED = -1.04, LONG = 27.58;
/** wall behind the columns: three storeys of round-headed windows, their arches on a thin moulding that runs through */
const landMiddle = from((q) => {
  landGround(LONG, [
    ...[0, 1, 5, 6].map((k) => arched(AX[k])),
    ...[2, 4].map((k) => arched(AX[k], { as: 'door', lo: -1, w: 1.55, hi: 4.85, m: 'sash#43312a', light: 'glass' })),
    arched(AX[3], { as: 'way', lo: -1, w: 3.1, hi: 5.45, ring: 0.22, wedge: 0.95, half: 2.38, light: 'glass', m: 'sash#33291f', deep: 9 }),
  ])(q);
  const lights: Array<[number, number, number, number]> = [[8.75, 12.55, 7.55, 13.2], [13.9, 16.95, 13.2, 17.75], [18.15, 19.95, 17.75, 20.95]];
  for (const [lo, hi, y0, y1] of lights) {
    const w = 1.46, spring = hi - w / 2;
    q.wall(N.wall, 0, LONG, y0, y1, AX.map((x): Win => ({ x, w, lo, hi, arch: true })), BACKED, 0.34);
    for (const x of AX) q.casement({ x, w, lo, hi, arch: true }, BACKED - 0.3, N.sash, 2, 0);
    each(q, `land arch${lo}`, AX, (p) => {
      p.arc(N.trim, 0, spring, w / 2, w / 2 + 0.13, BACKED, BACKED + 0.05, 0, Math.PI, 16); p.arc(N.trim, 0, spring, w / 2 + 0.13, w / 2 + 0.24, BACKED, BACKED + 0.1, 0, Math.PI, 16);
      for (const s of [-1, 1]) p.box(N.trim, s < 0 ? -w / 2 - 0.2 : w / 2, s < 0 ? -w / 2 : w / 2 + 0.2, lo, spring - 0.14, BACKED, BACKED + 0.06);
      p.run([[-w / 2 - 0.2, BACKED], [w / 2 + 0.2, BACKED]], [[0, lo - 0.16], [0.13, lo - 0.13], [0.16, lo - 0.04], [0, lo]], N.trim);
    });
    // imposts from arch to arch, cut by the windows
    const cuts = [0, ...AX.flatMap((x) => [x - w / 2, x + w / 2]), LONG];
    for (let i = 0; i < cuts.length; i += 2) q.run([[cuts[i], BACKED], [cuts[i + 1], BACKED]], [[0, spring - 0.15], [0.09, spring - 0.13], [0.12, spring - 0.03], [0, spring]], N.trim);
    if (y1 < 20) q.run([[0, BACKED], [LONG, BACKED]], [[0, y1 - 0.2], [0.12, y1 - 0.16], [0.18, y1 - 0.02], [0.18, y1 + 0.05], [0, y1 + 0.1]], N.trim);
  }
  // floor and ceiling of the open row of columns
  q.quad(N.trim, [0, 7.58, 0.02], [LONG, 7.58, 0.02], [LONG, 7.58, BACKED], [0, 7.58, BACKED], 0.9);
  q.quad(N.trim, [0, 20.95, BACKED], [LONG, 20.95, BACKED], [LONG, 20.95, 0.1], [0, 20.95, 0.1], 0.62);
  for (const [a, b] of [[-0.24, 0.12], [LONG - 0.12, LONG + 0.12]]) q.box(N.wall, a, b, 7.5, 20.95, -1.5, BACKED - 0.002);
  for (const c of COLS) stamp(q, 'land col', c, 0, -0.5, (p) => {
    p.box(N.trim, -0.66, 0.66, 7.56, 8.45, -0.54, 0.6); p.run([[-0.66, 0.6], [0.66, 0.6]], [[0, 8.4], [0.05, 8.42], [0.05, 8.52], [0, 8.54]], N.trim); p.box(N.trim, -0.66, 0.66, 8.42, 8.56, -0.54, 0.62);
    p.lathe(N.trim, [[0.62, 8.56], [0.62, 8.68], [0.55, 8.74], [0.58, 8.82], [0.5, 8.9]], 0, 0, 16);
    corinthian(p, N.trim, 0, 0, 8.86, 20.95, 0.49, false, 16);
  });
  // balusters between the feet of the columns
  for (let i = 0; i + 1 < COLS.length; i++) if (i !== 3) q.balustrade(N.trim, COLS[i] + 0.66, COLS[i + 1] - 0.66, 7.58, 0.94, -0.08, 0.3, 0.2);
  // balcony on four consoles with heads of lions
  const m = N.trim, x = AX[3];
  balcony(q, { x0: x - 3.9, x1: x + 3.9, y: 7.6, d: 1.5, m, rail: 'stone', drop: 0.2, step: 99 });
  for (const e of [-3.45, -2.3, 2.3, 3.45]) stamp(q, 'land lion', x + e, 0, 0, (p) => {
    scroll(p, m, 0, 5.75, 7.42, 0.06, 1.2, 0.5);
    p.detail(0.12, () => { mask(p, m, 0, 6.62, 0.92, 0.62, true); for (let i = 0; i < 9; i++) { const a = -0.5 + (i / 8) * (Math.PI + 1); p.ball(m, [Math.cos(a) * 0.27, 6.66 + Math.sin(a) * 0.29, 0.86], [0.1, 0.12, 0.13], 6); } });
  });
  stamp(q, 'land key', x, 0, 0, (p) => { p.prism(m, [[-0.24, 5.4], [0.24, 5.4], [0.42, 6.9], [-0.42, 6.9]], 0, 0.34); p.detail(0.1, () => { for (const s of [-1, 1]) p.ball(m, [s * 0.2, 6.6, 0.36], [0.14, 0.2, 0.08], 6); }); });
});
/** main ledge with its beam; path along the front is given by the plan's members, here only the heavy brackets */
const attic = (q: Part, a: number, b: number, open: Pt2[], z = -0.85): void => {
  const m = N.trim, y0 = 25.36, y1 = 27.15;
  let x = a;
  for (const [l, r] of [...open, [b, b] as Pt2]) {
    if (l > x) { q.box(m, x, l, y0, y1 - 0.12, z - 0.35, z, true); }
    if (r > l) { q.box(m, l, r, y0, y0 + 0.36, z - 0.3, z - 0.04, true); q.balustrade(m, l, r, y0 + 0.36, y1 - y0 - 0.5, z - 0.17, 0.32, 0.22); }
    x = r;
  }
  q.run([[a, z - 0.4], [a, z], [b, z], [b, z - 0.4]], [[0, y1 - 0.2], [0.1, y1 - 0.14], [0.14, y1 - 0.04], [0.14, y1], [-0.4, y1 + 0.03]], m);
  q.quad(m, [b, y0, z - 0.35], [a, y0, z - 0.35], [a, y1, z - 0.35], [b, y1, z - 0.35]);
};
const row = (a: number, b: number, n: number, gap = 0.42): Pt2[] => Array.from({ length: n }, (_, i) => { const s = (b - a) / n; return [a + i * s + gap / 2, a + (i + 1) * s - gap / 2]; });
const landAttic = from((q) => {
  const m = N.trim, a = 5.0, b = LONG - 5.0, z = -0.55;
  attic(q, 0.1, a, row(0.7, a - 0.3, 2)); attic(q, b, LONG - 0.1, row(b + 0.3, LONG - 0.7, 2));
  for (const [l, r, d] of [[a, a + 1.2, 0.2], [b - 1.2, b, 0.2], [a + 1.2, b - 1.2, 0]] as const) q.box(m, l, r, 25.36, 28.3, z - 1.1, z + d, true);
  const p: Pt2[] = [[a, z - 1.1], [a, z + 0.2], [a + 1.2, z + 0.2], [a + 1.2, z], [b - 1.2, z], [b - 1.2, z + 0.2], [b, z + 0.2], [b, z - 1.1]];
  q.run(p, [[0, 28.0], [0.08, 28.04], [0.12, 28.2], [0.24, 28.32], [0.24, 28.42], [-0.6, 28.48]], m); q.run(p, [[0, 25.36], [0.1, 25.4], [0.1, 25.7], [0, 25.8]], m);
  for (const s of [a + 0.6, b - 0.6]) panel(q, m, s - 0.42, s + 0.42, 26.0, 27.8, z + 0.2, 0.07, 0.05);
  const gold = 'metal#c2963a';
  letters(q, gold, 'DIE STAENDE NIEDER-OESTERREICHS', LONG / 2, 27.35, 0.78, z, b - a - 3.0); letters(q, gold, 'MDCCCXXXVIIII', LONG / 2, 26.35, 0.72, z, 6.4);
});

export const land = {
  herrengasseLandLeft: landWing(10.51, N.left, N.left.map((t) => arched(t * 10.51))),
  herrengasseLandRight: landWing(10.92, N.right, N.right.map((t) => arched(t * 10.92))),
  herrengasseLandSide: landWing(16.84, [0.1, 0.3, 0.5, 0.7, 0.89], [0.1, 0.3, 0.5, 0.7, 0.89].map((t) => arched(t * 16.84))),
  herrengasseLandEnd: from((q) => landGround(1.85, [])(q)),
  herrengasseLandCheek: from((q) => { landGround(1.2, [])(q); }),
  herrengasseLandMiddle: landMiddle, herrengasseLandAttic: landAttic,
  herrengasseLandRailLeft: from((q) => attic(q, 0.05, 10.5, row(0.9, 10.2, 4))),
  herrengasseLandRailRight: from((q) => attic(q, 0.4, 10.87, row(0.7, 10.0, 4))),
};

// ---------------------------------------------------------------- Herrengasse 11, Niederösterreichische Statthalterei

export const GOV = { wall: '#d5cfc8', trim: '#d9d4cc', foot: '#cbc4b9', clay: '#b98a5c', clayDark: '#7d6043', sash: 'sash#e2e4e4', pad: 2.72 } as const;
const G = GOV;
const govAxes = (length: number, n: number, [a, b]: Pt2): number[] => Array.from({ length: n }, (_, k) => a + ((length - a - b) * k) / (n - 1));
/** round hood that ends in two short level pieces; r: its radius, y: where the arch springs */
function crown(p: Part, y: number, r: number, d: number): void {
  const m = G.trim, e = r + 0.34;
  for (const [i, o, t] of [[0, 0.1, d * 0.55], [0.1, 0.2, d * 0.85], [0.2, 0.29, d]]) p.arc(m, 0, y, r + i, r + o, 0, t, 0.05, Math.PI - 0.05, 16);
  for (const s of [-1, 1]) { const q: Pt2[] = s < 0 ? [[-e, 0], [-e, d - 0.02], [-r + 0.02, d - 0.02], [-r + 0.02, 0]] : [[r - 0.02, 0], [r - 0.02, d - 0.02], [e, d - 0.02], [e, 0]]; p.run(q, [[-0.1, y - 0.18], [-0.04, y - 0.14], [0, y - 0.04], [0.02, y + 0.06], [0.02, y + 0.13], [-0.3, y + 0.15]], m); }
}
/** bracket of fired clay with a head on it */
function clay(p: Part, x: number, y0: number, y1: number, d: number, w = 0.2): void {
  scroll(p, G.clay, x, y0, y1, 0, d, w);
  p.detail(0.09, () => p.ball(G.clay, [x, y1 - (y1 - y0) * 0.36, d * 0.8], [w * 0.42, (y1 - y0) * 0.16, d * 0.35], 6));
}
/** ornament of the windows on the axes X */
function govWindows(q: Part, X: number[]): void {
  const h = 0.75;
  each(q, 'gov 1', X, (p) => {
    crown(p, 9.55, 0.98, 0.42);
    for (const s of [-1, 1]) {
      // strips of clay with leaves and fruit beside the window, a capital above, a small bracket below
      p.box(G.clay, s * 1.14 - 0.1, s * 1.14 + 0.1, 7.1, 9.0, 0, 0.09); clay(p, s * 1.14, 8.95, 9.4, 0.32, 0.24); clay(p, s * 1.14, 6.42, 6.86, 0.2);
      p.detail(0.07, () => { for (let i = 0; i < 8; i++) p.ball(G.clay, [s * 1.14 + (i % 2 ? 0.035 : -0.035), 7.22 + i * 0.235, 0.1], [0.075, 0.1, 0.05], 4); });
    }
    p.run([[-1.36, 0], [1.36, 0]], [[0, 6.84], [0.12, 6.87], [0.2, 6.95], [0.2, 7.03], [0, 7.07]], G.trim);
  });
  each(q, 'gov 2', X, (p) => {
    crown(p, 14.62, 0.98, 0.36);
    for (const s of [-1, 1]) clay(p, s * 1.12, 13.78, 14.46, 0.27, 0.22);
    p.box(G.clayDark, -1.0, 1.0, 11.38, 11.72, 0, 0.05); panel(p, G.clay, -1.06, 1.06, 11.34, 11.76, 0, 0.05, 0.08);
    p.detail(0.08, () => { for (let i = 0; i < 8; i++) rosette(p, G.clay, -0.84 + i * 0.24, 11.55, 0.05, 0.09); });
    p.run([[-1.12, 0], [1.12, 0]], [[0, 11.78], [0.1, 11.8], [0.16, 11.88], [0.16, 11.96], [0, 12.0]], G.trim);
  });
  each(q, 'gov 3', X, (p) => { crown(p, 19.42, 0.96, 0.3); p.box(G.trim, -h - 0.3, h + 0.3, 16.72, 16.94, 0, 0.07); });
}
/** belts, clay bands and corner stones that go along a wall of this length; ends: corner stones on the left, on the right */
function govBands(q: Part, L: number, ends: [boolean, boolean]): void {
  const step = 0.2, n = Math.round(L / step);
  q.box(G.clayDark, 0, L, 16.3, 16.62, 0, 0.05);
  q.detail(0.1, () => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) * L) / n; q.box(G.clay, x - 0.06, x + 0.06, 16.3, 16.62, 0.05, 0.11); } });
  q.run([[0, 0], [L, 0]], [[0, 16.6], [0.14, 16.62], [0.16, 16.7], [0, 16.76]], G.clay);
  q.box(G.clayDark, 0, L, 5.62, 6.1, 0, 0.07);
  q.detail(0.1, () => { const k = Math.round(L / 0.34); for (let i = 0; i < k; i++) { const x = ((i + 0.5) * L) / k; q.arc(G.clay, x, 5.7, 0.06, 0.13, 0.07, 0.1, 0, Math.PI, 5); } });
  // courses at the corners, all of one length
  for (const [on, a, b] of [[ends[0], 0.02, 1.16], [ends[1], L - 1.16, L - 0.02]] as const) if (on) for (const [y0, y1] of [[6.45, 16.28], [16.78, 21.2]]) { const k = Math.round((y1 - y0) / 0.545), s = (y1 - y0) / k; for (let i = 0; i < k; i++) bevel(q, G.trim, [[a, y0 + i * s + 0.02], [b, y0 + i * s + 0.02], [b, y0 + (i + 1) * s - 0.05], [a, y0 + (i + 1) * s - 0.05]], 0, 0.12, 0.03); }
  // brackets with lions' heads and sunk panels in the main ledge
  const k = Math.round(L / 1.7);
  for (let i = 0; i < k; i++) {
    const x = ((i + 0.5) * L) / k, w = L / k;
    stamp(q, 'gov bracket', x, 0, 0, (p) => { scroll(p, G.trim, 0, 21.32, 22.95, 0.02, 0.62, 0.36); p.box(G.trim, -0.25, 0.25, 22.72, 22.98, 0, 0.72); p.detail(0.12, () => { p.ball(G.clay, [0, 22.34, 0.6], [0.15, 0.2, 0.12], 7); p.ball(G.clay, [0, 22.24, 0.7], [0.08, 0.08, 0.08], 5); }); });
    if (i + 1 < k) panel(q, G.trim, x + 0.36, x + w - 0.36, 21.62, 22.72, 0, 0.09, 0.06);
  }
}
/** a stretch of the ground floor: windows under flat arches, moulding, plinth of blocks with the bars of the cellar between */
function govGround(q: Part, a: number, b: number, X: number[], ends: [boolean, boolean]): void {
  const p = new Part(), L = b - a, m = G.wall, w = 1.5, lo = 1.86, hi = 4.4;
  const wins = X.map((x): Win => ({ x: x - a, w, lo, hi })), slots = X.map((x): Win => ({ x: x - a, w: 1.06, lo: -1, hi: 1.02 }));
  p.wall(m, 0, L, -1, 1.3, slots, 0, 0.4); p.wall(m, 0, L, 1.3, 5.65, wins, 0, 0.34);
  for (const { x } of wins) {
    p.casement({ x, w, lo, hi }, -0.24, G.sash, 2, 3); flatArch(p, m, x, w / 2, hi, 0.3, -0.24, 0);
    p.box('#2b2a28', x - 0.53, x + 0.53, -1, 1.02, -0.42, -0.4); p.detail(0.04, () => { for (let i = 0; i < 6; i++) p.box('iron#25272a', x - 0.42 + i * 0.168, x - 0.4 + i * 0.168 + 0.01, 0, 0.86, -0.14, -0.11); p.box('iron#25272a', x - 0.53, x + 0.53, 0.78, 0.82, -0.15, -0.1); });
    // bowed frame and keystone
    p.prism(G.trim, [[x - 0.15, hi - 0.02], [x + 0.15, hi - 0.02], [x + 0.25, 5.2], [x - 0.25, 5.2]], 0, 0.2); p.box(G.trim, x - 0.3, x + 0.3, 5.1, 5.26, 0, 0.25); p.box(G.trim, x - 0.09, x + 0.09, 4.6, 5.0, 0.2, 0.24);
  }
  const cut = wins.map((o): Win => ({ ...o, w: w + 0.66, hi: hi + 0.42, lo: 1.5 }));
  bands(p, m, ends[0] ? 1.16 : 0, ends[1] ? L - 1.16 : L, 1.86, 5.3, 0, 0.055, 0.43, cut, 0.045);
  for (const [on, c] of [[ends[0], 0.02], [ends[1], L - 1.14]] as const) if (on) for (let i = 0; i < 8; i++) { const y = 1.9 + i * 0.425; if (i % 2) for (const [u, v] of [[0, 0.52], [0.6, 1.12]]) bevel(p, G.trim, [[c + u, y + 0.015], [c + v, y + 0.015], [c + v, y + 0.41], [c + u, y + 0.41]], 0, 0.15, 0.05); else bevel(p, G.trim, [[c, y + 0.015], [c + 1.12, y + 0.015], [c + 1.12, y + 0.41], [c, y + 0.41]], 0, 0.12, 0.03); }
  // blocks between the bars, on a step
  const cuts = [0, ...slots.flatMap((s) => [s.x - s.w / 2, s.x + s.w / 2]), L];
  for (let i = 0; i < cuts.length; i += 2) { const [u, v] = [cuts[i], cuts[i + 1]]; if (v - u < 0.2) continue; p.box(G.foot, u, v, -1, 0.4, 0, 0.2); const n = Math.max(1, Math.round((v - u - 0.3) / 0.6)), s = (v - u - 0.24) / n; for (let k = 0; k < n; k++) bevel(p, G.foot, [[u + 0.12 + k * s + 0.02, 0.42], [u + 0.12 + (k + 1) * s - 0.02, 0.42], [u + 0.12 + (k + 1) * s - 0.02, 1.02], [u + 0.12 + k * s + 0.02, 1.02]], 0, 0.14, 0.05); }
  p.run([[0, 0], [L, 0]], [[0, 1.04], [0.2, 1.08], [0.22, 1.2], [0.14, 1.28], [0.18, 1.36], [0.14, 1.46], [0.05, 1.54], [0, 1.56]], G.trim);
  p.run([[0, 0], [L, 0]], [[0, 5.24], [0.06, 5.26], [0.06, 5.38], [0.12, 5.42], [0.12, 5.54], [0.16, 5.6], [0, 5.64]], G.trim);
  q.add(p, a, 0, 0);
}
/** porch in the middle: two columns and two pillars before three arches, a balcony on them */
function govPorch(q: Part, x: number, s: number): void {
  const m = G.trim, a = x - s * 1.5, b = x + s * 1.5, z = -0.5;
  const doors = [-1, 0, 1].map((k): Hole => ({ x: 1.5 * s + k * s * 0.94, w: k ? 1.1 : 2.3, lo: -1, hi: k ? 3.6 : 4.95, arch: true, as: k ? 'none' : 'way', ring: 0.3, out: 0.1, deep: 8, light: 'glass', m: 'sash#2f2a27' }));
  const p = new Part(), L = b - a;
  p.wall(G.wall, 0, L, -1, 5.65, doors.filter((d) => d.as === 'way'), 0, 0.3); for (const d of doors) if (d.as === 'way') opening(p, d, m);
  // doors under round heads with ribbed frames beside the gate, one step up
  for (const d of doors) if (d.as === 'none') {
    const r = d.w / 2, c = d.hi - r, M = 'sash#4b2f26', lo = 0.3;
    p.flat(M, d.x - r, d.x + r, lo, c, 0.012); p.arc(M, d.x, c, 0, r, 0, 0.012, 0, Math.PI, 14); p.box(G.foot, d.x - r - 0.34, d.x + r + 0.34, -1, lo, 0, 0.3, true);
    for (const [y0, y1] of [[lo + 0.12, 1.05], [1.17, 2.0], [2.12, c - 0.04]]) panel(p, M, d.x - r + 0.1, d.x + r - 0.1, y0, y1, 0.012, 0.07, 0.04); p.arc(M, d.x, c + 0.06, r - 0.22, r - 0.13, 0.012, 0.05, 0.1, Math.PI - 0.1, 12); p.box(M, d.x - 0.03, d.x + 0.03, c, c + r - 0.14, 0.012, 0.05); p.detail(0.05, () => p.ball('metal#a8905a', [d.x + r - 0.08, 1.25, 0.07], 0.04, 6));
    for (const [u, v, w] of [[0, 0.08, 0.13], [0.24, 0.32, 0.13]]) { p.arc(m, d.x, c, r + u, r + v, 0, w, 0, Math.PI, 16); for (const e of [-1, 1]) p.box(m, d.x + (e < 0 ? -r - v : r + u), d.x + (e < 0 ? -r - u : r + v), lo, c, 0, w); }
    p.arc(m, d.x, c, r + 0.08, r + 0.24, 0, 0.05, 0, Math.PI, 16); for (const e of [-1, 1]) p.box(m, d.x + (e < 0 ? -r - 0.24 : r + 0.08), d.x + (e < 0 ? -r - 0.08 : r + 0.24), lo, c, 0, 0.05);
    p.detail(0.07, () => { for (const e of [-1, 1]) for (let y = lo + 0.06; y < c; y += 0.13) p.box(m, d.x + (e < 0 ? -r - 0.23 : r + 0.09), d.x + (e < 0 ? -r - 0.09 : r + 0.23), y, y + 0.075, 0.05, 0.1); for (let k = 0; k < 17; k++) { const t = (k * Math.PI) / 17 + 0.05; p.arc(m, d.x, c, r + 0.09, r + 0.23, 0.05, 0.1, t, t + 0.09, 1); } });
  }
  q.add(p, a, 0, z);
  for (const [u, back] of [[a, false], [b, true]] as const) { const c: V3[] = [[u, -1, z], [u, -1, 0], [u, 5.65, 0], [u, 5.65, z]]; q.quad(G.wall, ...((back ? c.reverse() : c) as [V3, V3, V3, V3]), 0.8); }
  q.quad(G.wall, [a, 5.36, z], [b, 5.36, z], [b, 5.36, 0.75], [a, 5.36, 0.75], 0.6);
  for (const e of [-1.44, 1.44]) { const u = x + e * s; q.box(m, u - 0.36, u + 0.36, -1, 5.3, 0, 0.62); q.box(G.foot, u - 0.44, u + 0.44, -1, 1.3, 0, 0.72); q.run([[u - 0.4, 0], [u - 0.4, 0.66], [u + 0.4, 0.66], [u + 0.4, 0]], [[0, 1.24], [0.06, 1.28], [0.06, 1.42], [0, 1.5]], m); q.run([[u - 0.36, 0], [u - 0.36, 0.62], [u + 0.36, 0.62], [u + 0.36, 0]], [[0, 4.72], [0.05, 4.78], [0.05, 4.9], [0.14, 5.1], [0.14, 5.28], [0, 5.3]], m); }
  for (const e of [-0.5, 0.5]) stamp(q, 'gov column', x + e * s, 0, 0.36, (g) => { g.box(G.foot, -0.42, 0.42, -1, 1.3, -0.42, 0.42, true); g.box(m, -0.47, 0.47, 1.22, 1.4, -0.47, 0.47, true); g.box(m, -0.5, 0.5, 0, 0.35, -0.5, 0.5, true); g.lathe(m, [[0.4, 1.4], [0.4, 1.5], [0.34, 1.56], [0.36, 1.64], [0.3, 1.7]], 0, 0, 14); corinthian(g, m, 0, 0, 1.66, 5.36, 0.28, false, 14); });
  // beam and balcony
  const f: Pt2[] = [[a, 0], [a, 0.76], [b, 0.76], [b, 0]];
  q.run(f, [[-0.7, 5.34], [0, 5.36], [0.02, 5.5], [0.04, 5.62], [0.02, 5.64], [0.02, 6.08], [0.16, 6.2], [0.3, 6.32], [0.3, 6.44], [0, 6.48]], m); q.quad(m, [a, 6.47, 0.8], [b, 6.47, 0.8], [b, 6.47, 0], [a, 6.47, 0]);
  q.box(G.clayDark, a + 0.05, b - 0.05, 5.66, 6.04, 0.7, 0.79);
  const posts = [-1.42, -0.5, 0.5, 1.42].map((e) => x + e * s);
  posts.forEach((u, i) => { q.box(m, u - 0.26, u + 0.26, 6.46, 7.4, 0.42, 0.92, true); if (i) q.balustrade(m, posts[i - 1] + 0.26, u - 0.26, 6.46, 0.92, 0.68, 0.27, 0.2); });
  for (const u of [posts[0], posts[3]]) q.box(m, u - 0.12, u + 0.12, 6.46, 7.36, 0, 0.45, true);
}
const govFront = from((q) => {
  const L = 45.15, X = govAxes(L, 13, [G.pad, G.pad]), s = X[1] - X[0], c = X[6], a = c - 1.5 * s, b = c + 1.5 * s;
  govGround(q, 0, a, X.slice(0, 5), [true, false]); govGround(q, b, L, X.slice(8), [false, true]); govPorch(q, c, s);
  govWindows(q, X); govBands(q, L, [true, true]);
});
const govSide = from((q) => { const L = 18.86, X = govAxes(L, 5, [2.6, 2.4]); govGround(q, 0, L, X, [true, false]); govWindows(q, X); govBands(q, L, [true, false]); });
export const gov = { herrengasseGovFront: govFront, herrengasseGovSide: govSide };
