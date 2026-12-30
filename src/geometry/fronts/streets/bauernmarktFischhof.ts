import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import type { Mat, Part } from '../../heroes/iconicKit';
import { leaf, rosette, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { ledge, wavy } from './bauernmarktPieces';
import { all, curl, type Draw, ground, type Hole, type Pt } from './laneKit';

/** Bauernmarkt 22 at the corner of Fischhof, pale strips between fields of rough grey plaster, with the front of the Imperial cinema; Bauernmarkt 6 at the corner of Brandstätte, slabs over brown marble, with the police station. */
export const pieces: Pieces = {};
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, BLACK = 'sash#1d1e1f';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long); return { at, long, xs, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
const from = (a: number, n: number, step: number): number[] => Array.from({ length: n }, (_, k) => a + k * step);

// ---------------------------------------------------------------- 22
const W = '#b2ad9f', ROUGH = '#87847b', CAP = 'metal#5f6664', WHITE = 'sash#d2cfc0', GREY = '#8f9190';
/** single windows, middles of the pairs, half the width of the strip of a single one, places of the windows over the shops */
interface Side { long: number; singles: number[]; groups: number[]; half: number; low: number[]; w: number; quoins: Pt[] }
const PAIR = 0.88, SIDES: Side[] = [
  { long: 33.77, singles: [2.5, 12.2, 15.3, 18.4, 21.5, 31.2], groups: [7.8, 25.95], half: 0.92, low: from(1.36, 14, 2.389), w: 3.2, quoins: [[0.05, 0.95], [32.62, 33.72]] },
  { long: 2.3, singles: [1.15], groups: [], half: 0.98, low: [1.15], w: 2, quoins: [] },
  { long: 23.68, singles: [1.75, 8.2, 10.65, 13.05, 15.5, 21.95], groups: [5.0, 18.7], half: 0.8, low: from(1.25, 10, 2.353), w: 3.0, quoins: [[0.05, 0.75], [22.95, 23.63]] },
  { long: 2.53, singles: [1.265], groups: [], half: 0.98, low: [1.265], w: 2, quoins: [] },
  // towards the Rotgasse the same front once more
  { long: 33.34, singles: [2.4, 12.0, 15.1, 18.2, 21.3, 30.8], groups: [7.6, 25.65], half: 0.92, low: from(1.35, 14, 2.357), w: 3.2, quoins: [[0.05, 0.95], [32.2, 33.29]] },
], P22 = SIDES.map((s, i) => place(i, s.long, [...s.singles, ...s.groups.flatMap((x) => [x - PAIR, x + PAIR])].sort((a, b) => a - b)));
/** field of rough plaster under a window, `k` half its width: scrolls hang into it from above, a small hump with a leaf rises from the lintel below */
const field = (p: Part, x: number, y0: number, y1: number, k: number): void => stamp(p, `bf field ${k}${(y1 - y0).toFixed(2)}`, x, y0, 0, (q) => {
  const h = y1 - y0; q.flat(ROUGH, -k, k, 0, h, 0.012); q.prism(W, [[-k, h], [-k, h - 0.14], [-k * 0.72, h - 0.1], [-k * 0.55, h - 0.22], [-k * 0.3, h - 0.12], [0, h - 0.3], [k * 0.3, h - 0.12], [k * 0.55, h - 0.22], [k * 0.72, h - 0.1], [k, h - 0.14], [k, h]], 0, 0.05);
  q.prism(W, [[-k * 0.55, 0], [k * 0.55, 0], [k * 0.34, 0.14], [0, 0.26], [-k * 0.34, 0.14]], 0, 0.05);
  q.detail(0.06, () => { curl(q, W, 0, h - 0.17, 0.09, 1, 0.03, 0.11); for (const s of [-1, 1]) { stroke(q, W, [[s * 0.12, h - 0.2], [s * k * 0.4, h - 0.12], [s * k * 0.7, h - 0.2]], 0.07, 0.075, 3); leaf(q, W, [0, 0.04], [s * 0.24, 0.24], 0.1, 0.05, 0.05, 0.03, true); } leaf(q, W, [0, 0.04], [0, 0.4], 0.12, 0.05, 0.06, 0, true); });
});
SIDES.forEach((s, i) => {
  pieces[`bfUp${i}`] = (p) => {
    const units = [...s.singles.map((x): Pt => [x, s.half]), ...s.groups.map((x): Pt => [x, s.w / 2])].sort((a, b) => a[0] - b[0]);
    const cuts = [s.quoins[0]?.[1] ?? 0, ...units.flatMap(([x, k]) => [x - k, x + k]), s.quoins[1]?.[0] ?? s.long];
    if (s.quoins.length) for (let k = 0; k + 1 < cuts.length; k += 2) { const [a, b] = [cuts[k] + 0.03, cuts[k + 1] - 0.03]; if (b - a > 0.12) { p.flat(ROUGH, a, b, 9.0, 20.6, 0.012); p.flat(ROUGH, a, b, 21.0, 23.9, 0.012); } }
    // the strips stand out a little at their edges
    for (const [x, k] of units) for (const e of [-1, 1]) p.box(W, x + e * (k - 0.06) - 0.06, x + e * (k - 0.06) + 0.06, 9.0, 23.9, 0, 0.05);
    for (const [x, k] of units) for (const [a, b] of [[11.95, 13.02], [15.8, 16.88], [19.62, 20.5]].slice(0, s.groups.length && k > 1.2 ? 2 : 3)) if (b - a > 0.95 || k < 1.2) field(p, x, a, b - (b < 20 ? 0 : 0.12), k - 0.2);
    for (const [a, b] of s.quoins) p.courses(W, a, b, 8.95, 24.0, 0, 0.04, 0.37, [], 0, 0.035);
    if (!s.quoins.length) for (const e of [0.02, s.long - 0.3]) p.courses(W, e, e + 0.28, 8.95, 24.0, 0, 0.04, 0.37, [], 0, 0.035);
    // over the pairs of the third storey the ledge swings up over a carved field
    const path = s.groups.length ? wavy(s, 20.55, 0.62) : ([[0, 20.55], [s.long, 20.55]] as Pt[]), tan: Pt[] = [[0, 0.42], [0.42, 0.4], [0.4, 0.31], [0.31, 0.45], [0.45, 0]];
    ledge(p, W, path, 0.2, 0.18, 0, ...tan[i]); ledge(p, W, path.map(([x, y]): Pt => [x, y + 0.2]), 0.09, 0.32, 0, ...tan[i]);
    for (const x of s.groups) {
      stamp(p, `bf crest`, x, 19.55, 0, (q) => { q.detail(0.07, () => { for (const e of [-1, 1]) { curl(q, W, e * 0.5, 1.0, 0.13, e, 0.01, 0.12); leaf(q, W, [e * 0.1, 0.95], [e * 0.42, 1.25], 0.16, 0.02, 0.08, 0.04, true); stroke(q, W, [[e * 0.65, 0.95], [e * 1.0, 0.75], [e * 1.35, 0.4]], 0.09, 0.05, 3); } }); q.curve(() => q.ball(W, [0, 1.1, 0.05], [0.16, 0.2, 0.1], 8)); });
      for (const e of [-1, 1]) stamp(p, 'bf drop', x + e * (s.w / 2 - 0.12), 18.6, 0, (q) => { q.box(W, -0.13, 0.13, 1.7, 1.95, 0, 0.22, true); q.detail(0.06, () => { curl(q, W, 0, 1.6, 0.11, e, 0.04, 0.18); for (let k = 0; k < 5; k++) q.ball(W, [0, 1.36 - k * 0.2, 0.07], [0.09 - k * 0.012, 0.1, 0.05], 5); }); });
      for (const e of [-0.72, 0.72]) stamp(p, 'bf panel', x + e, 7.95, 0, (q) => { q.box(W, -0.52, 0.52, 0, 0.56, 0, 0.03); q.detail(0.06, () => { rosette(q, W, 0, 0.28, 0.03, 0.13); for (const s2 of [-1, 1]) { curl(q, W, s2 * 0.3, 0.38, 0.11, s2, 0.03, 0.08); curl(q, W, s2 * 0.34, 0.16, 0.09, -s2, 0.03, 0.08); } }); });
      // scrolls over the pairs right under the eaves
      stamp(p, 'bf top', x, 23.45, 0, (q) => { q.prism(W, [[-1.3, 0], [1.3, 0], [1.1, 0.24], [0.5, 0.32], [0, 0.5], [-0.5, 0.32], [-1.1, 0.24]], 0, 0.08); q.detail(0.06, () => { for (const e of [-1, 1]) { curl(q, W, e * 0.35, 0.2, 0.13, e, 0.06, 0.15); leaf(q, W, [e * 0.5, 0.12], [e * 1.1, 0.2], 0.16, 0.08, 0.07, 0.04, true); } }); });
    }
  };
});
const show = (x: number, w: number, kind: Hole['kind'], enter = false, o: Partial<Hole> = {}): Hole => ({ x, w, lo: enter ? 0.04 : 0.2, hi: 3.25, is: 'shop', kind, m: BLACK, enter, deep: 0.25, ...o });
/** dark strips of glass over the shops */
const strips = (list: Pt[]): Draw => (p) => { for (const [a, b] of list) p.box('#2a2d2e', a, b, 3.5, 3.88, 0, 0.03); };
// left of the restaurant the cinema: a board on three broad pillars, wings of metal strips beside the name
pieces.bfLow0 = all(ground(33.77, 4.25, [show(5.4, 6.4, 'cinema', true, { hi: 3.2, deep: 0.29 }), show(15.4, 9.2, 'cinema', true, { hi: 3.2, deep: 0.29 }), show(26.3, 4.6, 'restaurant'), show(31.1, 4.4, 'restaurant')], { wall: GREY }), strips([[23.7, 28.0], [28.1, 33.6]]), (p) => {
  for (const [a, b] of [[0, 2.2], [8.6, 10.8], [20.0, 23.3]]) p.box('#9b9c98', a, b, 0, 3.3, 0, 0.3); p.box('#9b9c98', 0, 23.3, 3.3, 4.4, 0, 0.34); p.box('#7f807d', 0, 23.36, 4.4, 4.48, 0, 0.42, true);
  p.text('#6d2a26', 'IMPERIAL-KINO', 10.3, 3.46, 0.74, 0.34, 0.12, 6.7);
  for (const [a, b] of [[0.8, 4.6], [16.2, 21.4]]) { const c = (a + b) / 2; for (let k = 0; k < 5; k++) { p.box('#b9b9b3', a, c - 0.45, 3.46 + k * 0.17, 3.53 + k * 0.17, 0.34, 0.42); p.box('#b9b9b3', c + 0.45, b, 3.46 + k * 0.17, 3.53 + k * 0.17, 0.34, 0.42); for (const e of [-1, 1]) p.limb('#b9b9b3', [c + e * 0.45, 3.495 + k * 0.17, 0.38], [c + e * 0.1, 3.6 + k * 0.13, 0.38], 0.035, 0.035, 4); } p.prism('#b9b9b3', [[c - 0.1, 3.4], [c + 0.1, 3.4], [c + 0.13, 4.2], [c, 4.32], [c - 0.13, 4.2]], 0.34, 0.44); }
  p.box('#2c3a55', 21.5, 21.95, 1.3, 1.9, 0.3, 0.32); p.detail(0.05, () => { p.box('#232424', 9.9, 10.5, 1.3, 2.5, 0.3, 0.38); p.box('#5e5f5c', 9.96, 10.44, 1.38, 2.42, 0.38, 0.385); });
});
pieces.bfLow1 = all(ground(2.3, 4.25, [show(1.15, 1.9, 'restaurant', true)], { wall: GREY }), (p) => { p.box('#6b1f22', 0.0, 2.3, 3.36, 4.36, 0, 0.16); });
pieces.bfLow2 = all(ground(23.68, 4.25, [show(2.2, 3.4, 'restaurant'), show(6.4, 3.6, 'restaurant'), { x: 10.3, w: 1.7, hi: 3.0, is: 'door', m: 'sash#3a3a38', leaves: 2, deep: 0.25 }, show(14.0, 3.8, 'home'), show(18.6, 3.8, 'home', true), show(22.2, 2.2, 'home')], { wall: GREY, foot: 0.3, footM: '#6e6f6d' }), strips([[0.3, 8.6], [11.7, 23.4]]));
pieces.bfLow3 = all(ground(2.53, 4.25, [show(1.265, 1.7, 'home')], { wall: GREY, foot: 0.3, footM: '#6e6f6d' }), strips([[0.3, 2.23]]));
// Rotgasse: a row of pale pillars with dark glass set back between them, a black frame at the first one, an entrance to the garage near the end
const ROT = from(1.6, 11, 2.98);
pieces.bfLow4 = all(ground(33.34, 4.25, ROT.map((x, k): Hole => k === 9 ? { x, w: 2.35, lo: 0.04, hi: 3.45, is: 'gate', m: 'sash#3a3a38', leaves: 2, deep: 0.45 } : show(x, 2.35, k < 3 ? 'fashion' : k < 6 ? 'home' : 'generic2', k === 1 || k === 5, { hi: 3.45, deep: 0.5 })), { wall: '#a9a79f', foot: 0.3, footM: '#6e6f6d' }), (p) => {
  p.box('#1f2021', 0.02, 0.4, 0, 3.95, 0, 0.3); p.box('#8f9190', 0, 33.34, 3.62, 3.7, 0, 0.09); p.box('#8f9190', 0, 33.34, 4.08, 4.18, 0, 0.12);
  p.detail(0.05, () => { for (const x of ROT.slice(3)) p.box('#77787a', x - 1.17, x + 1.17, 3.28, 3.34, -0.44, -0.3); });
});
pieces.bfBoard = (p) => { p.text('#cdb98a', 'RESTAURANT', 1.15, 3.98, 0.2, 0.16, 0.02, 6.3, true); p.text('#cdb98a', 'STOLICHNIY', 1.15, 3.68, 0.23, 0.16, 0.02, 6.3, true); p.text('#cdb98a', 'Russische Spezialitäten', 1.15, 3.45, 0.115, 0.16, 0.01, 6.2, true); };
const N22: FrontPlan = {
  house: 'context-211', photos: ['commons:Bauernmkt 22.jpg', 'commons:Wien-Innenstadt, die Rotgasse.JPG', 'commons:Fischhof 02.JPG', 'commons:Wien 01 Rotgasse a.jpg'], shop: -1, open: true, bare: from(0, 30, 1), top: 24.6, wall: W, trim: W, sashes: WHITE, rough: ROUGH,
  lines: [{ edges: from(0, 9, 1), at: P22[0].at }, { edges: [9], at: P22[1].at }, { edges: [10], at: P22[2].at }, { edges: [11], at: P22[3].at }, { edges: from(12, 18, 1), at: P22[4].at }].map((l, i) => ({ ...l, rows: { 1: { at: SIDES[i].low.map((x) => x / SIDES[i].long), ...(i % 2 ? { w: 1.75, sash: [3, 2] as Pt } : {}) }, ...(i % 2 ? Object.fromEntries([2, 3, 4, 5].map((k) => [k, { w: 1.55, sash: [3, 2] as Pt }])) : {}) } })),
  rows: [
    NONE, { y: [4.25, 7.9], w: 1.42, lo: 4.72, hi: 7.0, frame: 0, sill: false, head: 'none', sash: [2, 2] },
    { y: [7.9, 12.4], w: 1.0, lo: 9.3, hi: 11.55, frame: 0, sill: false, head: 'none', sash: [2, 2] }, { y: [12.4, 16.4], w: 1.0, lo: 13.2, hi: 15.4, frame: 0, sill: true, head: 'none', sash: [2, 2] },
    { y: [16.4, 20.5], w: 1.0, lo: 17.05, hi: 19.2, frame: 0, sill: true, head: 'none', sash: [2, 2] }, { y: [20.5, 24.6], w: 1.0, lo: 21.35, hi: 23.3, frame: 0.08, sill: true, head: 'none', sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [7.35, 7.8], d: 0.26 }, { is: 'belt', y: [8.6, 8.95], d: 0.2 }, { is: 'cornice', y: [24.0, 24.6], d: 0.75, under: 'none', roof: CAP },
    ...P22.flatMap((s, i) => [s.put(`bfUp${i}`), s.put(`bfLow${i}`)]), P22[1].put('bfBoard'),
    { is: 'sign', line: 0, at: P22[0].on(33.3), y: 3.9, sign: { w: 0.75, h: 1.25, s: ['RESTAURANT', 'Stolichniy', 'RUSSISCHE', 'SPEZIALITÄTEN'], m: '#b3302f', ink: '#e8d9b0' } },
  ] as FrontMember[],
};

// ---------------------------------------------------------------- 6
const SLAB = '#c5c0b4', JOINT = '#9d988c', MARBLE = '#85776a', BRONZE = 'sash#6b624c', BRASS = 'metal#8f8258', STEEL = 'sash#23282a';
const P6 = [place(0, 16.82, from(2.1, 4, 4.2)), place(1, 3.66, [1.83]), place(2, 37.39, from(2.1, 9, 4.15)), place(3, 19.08, from(2.05, 5, 3.745))];
const LOWS: Array<Array<[Hole['kind'], boolean] | 'gate' | 'grid'>> = [['gate', ['home', true], ['home', false], 'grid'], [], ['grid', ['gift', true], ['gift', false], ['gift', false], 'gate', ['home', true], ['home', false], ['jewelry', true], ['jewelry', false]]];
P6.forEach((s, i) => {
  pieces[`bpUp${i}`] = (p) => {
    // joints of the slabs at the heads and the sills, upright ones between the windows; three brass bars before each window
    p.detail(0.02, () => { for (let k = 0; k < 5; k++) for (const y of [6.72, 8.5]) p.flat(JOINT, 0, s.long, y + k * 3.3 - 0.012, y + k * 3.3 + 0.012, 0.005); for (let k = 0; k <= s.xs.length; k++) { const x = k === 0 ? 0.3 : k === s.xs.length ? s.long - 0.3 : (s.xs[k - 1] + s.xs[k]) / 2; p.flat(JOINT, x - 0.012, x + 0.012, 5.95, 22.7, 0.005); } });
    p.detail(0.03, () => { for (const x of s.xs) for (let k = 0; k < 5; k++) for (const u of [0.1, 0.24, 0.38]) p.box(BRASS, x - 0.72, x + 0.72, 6.8 + k * 3.3 + u, 6.83 + k * 3.3 + u, -0.04, -0.01); });
  };
  if (i === 1 || i === 3) return;
  const n = s.xs.length, step = s.long / n, holes: Hole[] = LOWS[i].map((v, k): Hole => { const x = (k + 0.5) * step, w = step - 0.95; return v === 'gate' ? { x, w: 2.6, hi: 2.75, is: 'gate', m: 'sash#4a4338', leaves: 2, deep: 0.3 } : v === 'grid' ? { x, w, lo: 0.25, hi: 2.75, is: 'open', deep: 0.3 } : { x, w, lo: v[1] ? 0.04 : 0.25, hi: 2.75, is: 'shop', kind: v[0], m: BRONZE, enter: v[1], deep: 0.3 }; });
  pieces[`bpLow${i}`] = all(ground(s.long, 2.95, holes, { wall: MARBLE, foot: 0.25, footM: '#5f564e' }), (p) => {
    const wins = holes.map((h) => ({ x: h.x, w: step - 0.95, lo: 3.05, hi: 5.4 })); p.wall(MARBLE, 0, s.long, 2.95, 5.7, wins, 0, 0.3);
    for (const w of wins) { p.casement(w, -0.24, BRONZE, 3, 1); p.box(BRONZE, w.x - w.w / 2, w.x + w.w / 2, 3.72, 3.8, -0.24, -0.16); p.flat('#4e5a5e', w.x - w.w / 2 + 0.05, w.x + w.w / 2 - 0.05, 3.1, 3.72, -0.17); }
    holes.forEach((h, k) => { if (LOWS[i][k] !== 'grid') return; p.flat('#4b4a45', h.x - h.w / 2, h.x + h.w / 2, 0.25, 2.75, -0.28); p.detail(0.04, () => { for (let y = 0.3; y < 2.7; y += 0.12) p.box('#66645c', h.x - h.w / 2, h.x + h.w / 2, y, y + 0.05, -0.28, -0.24); }); });
    p.detail(0.02, () => { for (let k = 0; k <= n; k++) { const x = Math.min(s.long - 0.5, Math.max(0.02, k * step - 0.47)); for (const y of [1.4, 2.8, 4.2]) p.flat('#6d6157', x, x + (k && k < n ? 0.94 : 0.48), y, y + 0.02, 0.005); } });
  });
});
// sheets of glass in black steel at the corner, a door in the middle
pieces.bpLow1 = (p) => {
  const c = 1.83, h = 1.24, z = -0.12; p.wall(MARBLE, 0, 3.66, 0, 5.7, [{ x: c, w: h * 2, lo: 0, hi: 5.45 }], 0, 0.3); p.detail(0.02, () => { for (const [a, b] of [[0, c - h], [c + h, 3.66]]) for (const y of [1.35, 2.7, 4.05]) p.flat('#6d6157', a, b, y, y + 0.02, 0.005); });
  for (const [a, b] of [[-h, -0.62], [-0.62, 0.44], [0.44, h]]) { p.shop('bank', c + a, c + b, 0.05, 2.33, z, { frame: STEEL, unit: [c - h, c + h], door: a === -0.62 }); p.shop('bank', c + a, c + b, 2.33, 3.78, z, { frame: STEEL, unit: [c - h, c + h] }); p.flat('#a9b1b0', c + a, c + b, 3.78, 5.45, z); }
  for (const u of [-h + 0.03, -0.62, 0.44, h - 0.03]) p.box(STEEL, c + u - 0.035, c + u + 0.035, 0, 5.45, z, z + 0.1); for (const y of [0.0, 2.29, 3.74, 5.38]) p.box(STEEL, c - h, c + h, y, y + 0.07, z, z + 0.1); p.box('#d9d9d2', c - 1.12, c - 0.74, 1.35, 1.95, z + 0.01, z + 0.03);
};
// Kramergasse: a shop in black sheet steel up to the first storey, then the red door of the police station, bronze windows between the pillars above
pieces.bpLow3 = (p, at) => {
  const L = 19.08, doors: Hole[] = [{ x: 2.9, w: 4.6, lo: 0.45, hi: 2.45, is: 'shop', kind: 'fashion', m: STEEL, deep: 0.12 }, { x: 8.4, w: 4.9, lo: 0.45, hi: 2.45, is: 'shop', kind: 'fashion', m: STEEL, deep: 0.12 }, { x: 11.75, w: 1.2, lo: 0.04, hi: 2.45, is: 'shop', kind: 'fashion', enter: true, m: STEEL, deep: 0.12 }];
  const R = 12.55, door: Hole = { x: 14.35 - R, w: 1.05, lo: 0.04, hi: 2.72, is: 'door', m: 'sash#a03026', leaves: 1, deep: 0.35 }, side: Hole = { x: 13.32 - R, w: 0.72, lo: 0.04, hi: 2.72, is: 'window', m: 'sash#d6d5d0', deep: 0.35 }, last: Hole = { x: 17.1 - R, w: 2.5, lo: 0.25, hi: 2.72, is: 'window', m: BRONZE, deep: 0.35 };
  ground(R, 2.95, doors, { wall: '#232425' })(p, at); stamp(p, 'bp red door', R, 0, 0, (q) => ground(L - R, 2.95, [side, door, last], { wall: '#a8a194', foot: 0.25, footM: '#5f564e' })(q, at));
  // the black casing of the shop with three small lights over each pane
  p.box('#232425', 0.25, 12.55, 0, 0.4, 0, 0.14); p.box('#232425', 0.25, 12.55, 2.45, 2.6, 0, 0.14); p.box('#232425', 0.25, 12.55, 3.35, 4.4, 0, 0.14); p.flat('#1b1c1d', 0.3, 12.5, 2.6, 3.35, 0.02);
  for (const x of [0.25, 5.35, 10.95, 12.4]) p.box('#232425', x, x + 0.15, 0, 4.4, 0, 0.14);
  for (let k = 0; k < 9; k++) { const x = 0.55 + k * 1.33; p.flat('#4d565a', x, x + 1.12, 2.68, 3.28, 0.05); for (const [a, b, c, d] of [[-0.03, 1.15, 2.64, 2.69], [-0.03, 1.15, 3.27, 3.32], [-0.03, 0.02, 2.64, 3.32], [1.1, 1.15, 2.64, 3.32]]) p.box('#111213', x + a, x + b, c, d, 0.02, 0.1); }
  const wins = [[2.05, 2.9], [5.8, 3.0], [9.54, 3.0], [13.3, 3.0], [17.0, 3.0]].map(([x, w]) => ({ x, w, lo: 3.05, hi: 5.45 }));
  p.wall('#a8a194', 0, L, 2.95, 5.7, wins, 0, 0.22);
  for (const w of wins) { const a = w.x - w.w / 2, b = w.x + w.w / 2; p.casement(w, -0.16, 'sash#8c8450', 3, 1); p.box('sash#8c8450', a, b, 3.72, 3.8, -0.16, -0.07); p.flat('#75817c', a + 0.05, b - 0.05, 3.1, 3.72, -0.1); for (const x of [a, b]) p.box('metal#8c8450', x - 0.05, x + 0.05, 3.05, 5.45, -0.05, 0.03); }
  // small white lamps on the edge under the slabs
  p.box('#8a8578', 0, L, 5.55, 5.64, 0, 0.12); p.detail(0.05, () => { for (const x of [3.95, 7.7, 11.4, 15.15]) { p.box('#d8d6cc', x - 0.1, x + 0.1, 5.22, 5.36, 0, 0.18); p.ball('lamp#e8e3cf', [x + 0.1, 5.26, 0.2], [0.08, 0.08, 0.08], 6); } });
};
const police = (i: number, x: number): FrontMember => ({ is: 'sign', line: i, at: P6[i].on(x), y: 3.95, sign: { w: 1.25, h: 0.5, s: ['POLIZEI'], m: '#1d3a7c', ink: '#eceef2' } }) as FrontMember;
const N6: FrontPlan = {
  house: 'w107855196', photos: ['commons:Wien 01 Bauernmarkt a.jpg', 'commons:Wien 01 Kramergasse a.jpg'], shop: -1, open: true, bare: [1, 0, 8, 7], top: 23.0, wall: SLAB, trim: '#b4ab94', sashes: 'sash#d6d5d0', rough: SLAB,
  lines: [{ edges: [1], at: P6[0].at }, { edges: [0], at: P6[1].at }, { edges: [8], at: P6[2].at }, { edges: [7], at: P6[3].at }],
  rows: [NONE, ...from(0, 5, 3.3).map((v, k): FrontRow => ({ y: [5.7 + v, k === 4 ? 23.0 : 9.0 + v], w: 1.5, lo: 6.76 + v, hi: 8.48 + v, frame: 0.05, sill: false, head: 'none', sash: [2, 1] }))],
  members: [{ is: 'belt', y: [5.62, 5.8], d: 0.1, m: '#a89f8b' }, { is: 'cornice', y: [22.7, 23.0], d: 0.4, under: 'none', roof: 'metal#6f978a' }, ...P6.flatMap((s, i) => [s.put(`bpUp${i}`), s.put(`bpLow${i}`)]), police(0, 16.4), police(2, 0.5)] as FrontMember[],
};
export const fronts: FrontPlan[] = [N22, N6];
