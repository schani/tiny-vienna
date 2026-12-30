import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import type { Part, Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { all, chance, ground, type Hole } from './laneKit';
import { from, NONE, place } from './lineKit';
import * as corner from './landskrongasseCorner';
import * as generali from './landskrongasseGenerali';
import * as wild from './landskrongasseWild';

/** Landskrongasse from the Bauernmarkt to the Tuchlauben, house by house after photographs. */
export const pieces: Pieces = { ...generali.pieces, ...corner.pieces, ...wild.pieces };
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);
const shop = (x: number, w: number, kind: Hole['kind'], o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.5, hi: 3.1, is: 'shop', kind, m: 'sash#34373a', deep: 0.18, ...o });

// ---------------------------------------------------------------- Hoher Markt 1, Bauernmarkt 15, Landskrongasse 2: grey plaster over speckled stone, wide windows under a ledge that runs round the house, five storeys of small ones
const GREY = '#a6a197', LOW = '#8f8a83', LEDGE = '#8a867f', TERR = 'marble#c9c7c1', NIGHT = '#3b3b3f', RED = 'sash#9d2730', STEEL = 'sash#77766e';
const LD = 24.45, LE = 7.21, LF = 6.91, LG = 29.73, LH = 35.19, LEDGE_Y: Pt2 = [7.86, 8.36];
const XD = from(2.35, 7, 3.27).map((x) => LD - x).reverse(), XG = from(2.0, 8, 3.68), XH = from(3.2, 8, 4.0).map((x) => x + 0.4);
/** white frame of a small window that opens in two leaves; some stand ajar */
const upper = (k: number): FrontRow => ({ y: [k ? 8.36 + 3.24 * k : 8.36, 8.36 + 3.24 * (k + 1)], w: 1.32, lo: 9.3 + 3.24 * k, hi: 10.78 + 3.24 * k, frame: 0, sill: true, head: 'none', sash: [2, 1] });
const strip = (p: Part, a: number, b: number): void => p.box(RED, a, b, 3.95, 4.42, 0, 0.09, true);
/** slabs of speckled stone from the pavement to under the wide windows, their joints */
const slabs = (p: Part, a: number, b: number, holes: Hole[]): void => p.detail(0.03, () => { for (const y of [1.0, 2.05, 3.1, 4.62]) p.box('#a7a59f', a, b, y, y + 0.012, 0, 0.004); for (let x = a + 1.05; x < b; x += 1.4) if (!holes.some((h) => Math.abs(h.x - x) < h.w / 2 + 0.05)) p.box('#a7a59f', x, x + 0.012, 0.3, 4.8, 0, 0.004); });
const TOWN: Hole[] = XH.map((x, k) => shop(x, 2.9, 'pharmacy', { lo: k === 3 || k === 6 ? 0.04 : 0.35, hi: 2.95, enter: k === 3 || k === 6 }));
pieces.laTown = all(ground(LH, 4.8, TOWN, { wall: TERR, foot: 0.3, footM: '#6d6b68', from: 0 }), (p) => {
  strip(p, 0, LH); slabs(p, 0, LH, TOWN);
  // the letter and the cross of the pharmacy, a box with two faces across the pavement
  const x = 1.15; for (const e of [1, -1]) p.on(e > 0 ? [x + 0.13, 1.35] : [x - 0.13, 0.35], e > 0 ? [x + 0.13, 0.35] : [x - 0.13, 1.35], (q, l) => { q.box('sash#d5d7d6', 0.02, l - 0.02, 2.55, 3.55, 0, 0.012); q.detail(0.05, () => { q.text('sash#c22a2c', 'A', 0.3, 2.72, 0.62, 0.014, 0, 6); q.box('sash#1f7a48', l - 0.5, l - 0.36, 2.72, 3.34, 0.012, 0.016); q.box('sash#1f7a48', l - 0.72, l - 0.14, 2.96, 3.1, 0.012, 0.016); }); });
  p.box('metal#8d9092', x - 0.13, x + 0.13, 2.5, 3.6, 0.35, 1.35, true); for (const y of [2.6, 3.45]) p.box(RED, x - 0.04, x + 0.04, y - 0.04, y + 0.04, 0, 0.36, true);
});
// Bauernmarkt: dark frames of the clothes shop at the Landskrongasse, then tall windows with red panels
const LANE: Hole[] = [shop(1.75, 2.5, 'fashion', { lo: 0.35, hi: 4.3 }), shop(5.0, 2.7, 'fashion', { lo: 0.04, hi: 4.3, enter: true }), shop(8.3, 2.6, 'fashion', { lo: 0.35, hi: 4.3 }), ...from(12.0, 7, 2.55).map((x): Hole => shop(x, 1.6, 'pharmacy', { lo: 0.9, hi: 3.75 }))];
pieces.laLane = all((p) => { p.on([0, 0], [10.15, 0], (q, l) => ground(l, 4.8, LANE.slice(0, 3), { wall: NIGHT, foot: 0.25, footM: '#2a2a2d' })(q, undefined as never)); p.on([10.15, 0], [LG, 0], (q, l) => ground(l, 4.8, LANE.slice(3).map((h) => ({ ...h, x: h.x - 10.15 })), { wall: TERR, foot: 0.3, footM: '#6d6b68' })(q, undefined as never)); }, (p) => {
  strip(p, 10.15, LG); slabs(p, 10.15, LG, LANE);
  for (const h of LANE.slice(3)) { p.box('sash#8c2c33', h.x - 0.8, h.x + 0.8, 1.9, 3.75, -0.15, -0.13); p.box('sash#8c2c33', h.x - 0.8, h.x - 0.25, 0.9, 1.9, -0.15, -0.13); }
  // white board of the clothes shop, upright at the corner, its name in running script
  p.box('sash#d2d2ce', 0.14, 0.44, 0.7, 3.5, 0, 0.05, true); p.detail(0.05, () => { const s: Pt2[] = [[0.2, 1.0], [0.36, 1.1], [0.24, 1.25], [0.36, 1.42], [0.22, 1.55], [0.4, 1.7], [0.2, 1.9], [0.36, 2.05], [0.24, 2.2], [0.42, 2.5], [0.2, 2.45], [0.34, 2.75]]; for (let i = 0; i + 1 < s.length; i++) p.limb('#26262a', [s[i][0], s[i][1], 0.052], [s[i + 1][0], s[i + 1][1], 0.052], 0.016, 0.016, 4); });
});
pieces.laNook = ground(LF, 4.8, [shop(1.9, 2.4, 'fashion', { lo: 0.35, hi: 4.3 }), shop(5.0, 2.4, 'fashion', { lo: 0.35, hi: 4.3 })], { wall: NIGHT, foot: 0.25, footM: '#2a2a2d' });
pieces.laNose = ground(LE, 4.6, [shop(1.8, 2.0, 'art', { lo: 0.7, hi: 3.9 }), shop(5.2, 2.2, 'art', { lo: 0.04, hi: 3.9, enter: true })], { wall: NIGHT, foot: 0.25, footM: '#2a2a2d' });
// Landskrongasse: two shop windows in dark plaster, the house door in a deep recess, four small shops in the grey wall
const HOLES: Hole[] = [shop(2.35, 1.5, 'generic', { lo: 0.1, hi: 3.3 }), shop(5.6, 1.6, 'generic2', { lo: 0.1, hi: 3.3, enter: true }), shop(8.9, 1.6, 'generic', { lo: 0.6, hi: 3.3 }), shop(12.1, 1.7, 'home', { lo: 0.1, hi: 3.3, enter: true }), { x: 14.9, w: 1.7, hi: 3.7, is: 'door', m: 'sash#3b3e42', leaves: 2, deep: 0.9 }];
pieces.laSide = all((p) => { p.on([0, 0], [16.35, 0], (q, l) => ground(l, 4.6, HOLES, { wall: LOW, foot: 0.35, footM: '#77746e' })(q, undefined as never)); p.on([16.35, 0], [LD, 0], (q, l) => ground(l, 4.6, [shop(1.9, 1.75, 'art', { lo: 0.75, hi: 3.55 }), shop(5.35, 2.0, 'art', { lo: 0.75, hi: 3.55 })], { wall: NIGHT, foot: 0.25, footM: '#2a2a2d' })(q, undefined as never)); }, (p) => {
  for (const x of [8.9, 5.6]) p.detail(0.04, () => { for (let y = 2.4; y < 3.25; y += 0.09) p.box('metal#8c8d8b', x - 0.72, x + 0.72, y, y + 0.05, -0.16, -0.1); });
  // edge of the dark plaster, a pilaster in it, gratings of the cellar, plaque over the door
  p.box(NIGHT, 16.35, 16.47, 0, 4.6, 0, 0.04, true); p.box(NIGHT, 19.75, 20.05, 0, 4.6, 0, 0.05, true); for (const x of [18.3, 21.6]) p.box('#1f1f22', x - 0.35, x + 0.35, 0.28, 0.56, 0, 0.012); p.box('metal#5a564c', 14.6, 15.2, 5.0, 5.5, 0, 0.04, true);
});
const TOWNHOUSE: FrontPlan = {
  house: 'context-64', photos: ['commons:Wien 01 Landskrongasse a.jpg', 'commons:Bauernmarkt 20.JPG', 'commons:Hoher Markt Wien 20091006 003.JPG', 'commons:Hoher Markt Wien 20091006 002.JPG', 'commons:Ertlgasse 04.JPG'], shop: -1, open: true, bare: [7, 8, 9, 10, 11], top: 24.98, wall: GREY, trim: LEDGE, sashes: 'sash#dcdcd8',
  lines: [{ edges: [7], at: shares(LD, XD) }, { edges: [8], at: [0.27, 0.73], rows: { 1: { w: 2.0 } } }, { edges: [9], at: [0.27, 0.73], rows: { 1: { w: 2.0 } } }, { edges: [10], at: shares(LG, from(1.75, 9, 3.28)), rows: { 1: { at: shares(LG, XG), w: 2.4 } } }, { edges: [11], at: shares(LH, from(2.3, 10, 3.4)), rows: { 1: { at: shares(LH, XH), w: 2.9 } } }],
  rows: [NONE, { y: [4.6, 8.36], w: 2.05, lo: 4.98, hi: 7.32, frame: 0, sill: true, head: 'none', sash: [3, 1], wall: LOW, sashes: STEEL }, ...from(0, 5, 1).map(upper)],
  members: [
    { is: 'cornice', y: LEDGE_Y, d: 0.62, under: 'none', roof: 'metal#7f8486' }, { is: 'belt', y: [7.68, 7.86], d: 0.16 }, { is: 'cornice', y: [24.6, 24.98], d: 0.75, under: 'none', roof: 'metal#7f8486' }, { is: 'panel', line: 4, at: from(0, 8, 1), w: 3.3, y: [7.42, 7.66], d: 0.02 },
    place(0, LD, []).put('laSide'), place(1, LE, []).put('laNose'), place(2, LF, []).put('laNook'), place(3, LG, []).put('laLane'), place(4, LH, []).put('laTown'),
  ] as FrontMember[],
};

// ---------------------------------------------------------------- numbers 4 and 6: smooth white walls with six rows of windows, thin ribs under the eaves
const WHITE = '#cfcfcb', BUFF = '#b4a88f', STONE = '#b3b2ab';
const row = (k: number, y0: number, top: number): FrontRow => ({ y: [k ? y0 + 0.75 + 3.05 * (k - 1) + 2.35 : y0, k === 5 ? top : y0 + 0.75 + 3.05 * k + 2.35], w: 1.12, lo: y0 + 0.95 + 3.05 * k, hi: y0 + 2.6 + 3.05 * k, frame: 0, sill: true, head: 'none', sash: [2, 1] });
const ribs = (long: number, y: number): ((p: Part) => void) => (p) => { p.box('#c3c2bd', 0, long, y - 0.12, y, 0, 0.95, true); p.box('metal#80868a', 0, long, y, y + 0.05, 0, 1.0, true); p.detail(0.08, () => { for (let x = 0.2; x < long; x += 0.55) p.box('#b9b8b3', x - 0.06, x + 0.06, y - 0.3, y - 0.12, 0, 0.85, true); }); };
const L4 = 7.31, X4 = [1.35, 3.65, 5.95], TOP4 = 25.9;
pieces.laFour = (p) => {
  // shop of two storeys in polished sheet: mirrors above, dark openings between, a shutter below
  const frame = 'metal#a8a9a6'; p.wall('metal#9c9d9b', 0, L4, 0, 6.4, [{ x: 2.2, w: 3.2, lo: 0.1, hi: 2.35 }, { x: 2.2, w: 3.2, lo: 2.75, hi: 4.4 }, { x: 5.6, w: 1.5, lo: 0.04, hi: 4.4 }], 0, 0.25);
  p.box('sash#b9bab6', 0.35, L4 - 0.35, 4.65, 6.1, 0, 0.03); p.box('sash#c9c8c2', 0, L4, 6.1, 6.4, 0, 0.25, true); p.detail(0.03, () => { for (const x of [2.55, 4.75]) p.box('#6f706e', x, x + 0.015, 4.65, 6.1, 0.03, 0.034); });
  p.pane({ x: 2.2, w: 3.2, lo: 2.75, hi: 4.4 }, -0.2, frame, 2, 0, 0.06, '#2c3033'); p.box('metal#b9b9b5', 0.6, 3.8, 0.1, 2.35, -0.2, -0.16); p.detail(0.03, () => { for (let y = 0.16; y < 2.3; y += 0.085) p.box('metal#a2a29e', 0.6, 3.8, y, y + 0.04, -0.16, -0.145); }); p.shop('generic2', 4.85, 6.35, 0.04, 4.4, -0.2, { frame, door: true });
};
pieces.laEaves4 = ribs(L4, TOP4);
const FOUR: FrontPlan = {
  house: 'context-68', photos: ['commons:Wien 01 Landskrongasse a.jpg'], shop: -1, open: true, bare: [1], top: TOP4, wall: WHITE, trim: WHITE, sashes: 'sash#d9d9d5',
  lines: [{ edges: [1], at: shares(L4, X4) }], rows: [NONE, ...from(0, 6, 1).map((k) => row(k, 6.4, TOP4))], members: [place(0, L4, []).put('laFour'), place(0, L4, []).put('laEaves4')],
};
const L6 = 25.65, X6 = from(1.55, 9, 2.82), GATE = X6[7], TOP6 = 25.24;
pieces.laSix = all(ground(L6, 5.9, [shop(3.0, 3.4, 'home', { lo: 0.4, hi: 3.0 }), shop(7.6, 3.4, 'home', { lo: 0.4, hi: 3.0 }), shop(12.2, 3.4, 'restaurant', { lo: 0.04, hi: 3.0, enter: true }), shop(16.7, 3.2, 'restaurant', { lo: 0.4, hi: 3.0 }), { x: GATE, w: 2.2, hi: 5.7, is: 'open', deep: 1.4 }, { x: 24.1, w: 1.9, hi: 3.9, is: 'gate', m: 'sash#5d4a2f', leaves: 2, deep: 0.35 }], { wall: BUFF, foot: 0.3, footM: '#8b867c' }), (p) => {
  p.detail(0.03, () => { for (const [a, b] of [[0, GATE - 1.6], [GATE + 1.6, L6]]) { for (let y = 0.6; y < 5.8; y += 0.32) p.box('#a3977f', a, b, y, y + 0.012, 0, 0.003); } }); for (const [a, b] of [[0, GATE - 1.62], [GATE + 1.62, L6]]) { p.box(STONE, a, b, 5.9, 6.4, 0, 0.12, true); p.box(STONE, a, b, 6.28, 6.4, 0, 0.26, true); }
  // gateway: smooth stone round an opening with a pointed head, a flat gable on top, a red box with the name between them
  const [l, r] = [GATE - 1.62, GATE + 1.62], o: Pt2[] = [[GATE - 1.1, 0], [GATE - 1.1, 5.7], [GATE, 7.05], [GATE + 1.1, 5.7], [GATE + 1.1, 0]];
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4]]) { const [u, v] = [o[a], o[b]]; p.quad(STONE, [u[0], u[1], 0.2], [v[0], v[1], 0.2], [v[0], v[1], -1.4], [u[0], u[1], -1.4]); }
  for (const s of [-1, 1]) { p.box(STONE, s < 0 ? l : GATE + 1.1, s < 0 ? GATE - 1.1 : r, 0, 5.7, 0, 0.2, true); const t: Pt2[] = s < 0 ? [[l, 5.7], [GATE - 1.1, 5.7], [GATE, 7.05], [GATE, 9.35], [l, 9.35]] : [[GATE + 1.1, 5.7], [r, 5.7], [r, 9.35], [GATE, 9.35], [GATE, 7.05]]; p.prism(STONE, t, 0, 0.2); }
  p.prism(STONE, [[l - 0.18, 9.35], [r + 0.18, 9.35], [r + 0.18, 9.55], [GATE, 10.05], [l - 0.18, 9.55]], 0, 0.42); p.box(RED, GATE - 1.25, GATE + 1.25, 7.55, 8.95, 0.2, 0.42, true); p.detail(0.05, () => p.text('sash#d9cfc4', 'HOTEL', GATE, 7.95, 0.58, 0.425, 0.012, 6));
  p.flat('#34302b', GATE - 1.1, GATE + 1.1, 0, 7.05, -1.4); p.shop('hotel', GATE - 1.0, GATE + 1.0, 0.05, 3.0, -1.36, { frame: 'sash#5a5650', door: true }); p.box(STONE, GATE - 1.1, GATE + 1.1, 3.0, 3.3, -1.4, -1.2, true);
});
pieces.laEaves6 = ribs(L6, TOP6);
const SIX: FrontPlan = {
  house: 'context-105', photos: ['commons:Wien 01 Landskrongasse a.jpg'], shop: -1, open: true, bare: [1, 2], top: TOP6, wall: WHITE, trim: WHITE, sashes: 'sash#d9d9d5',
  lines: [{ edges: [1, 2], at: shares(L6, X6), rows: { 1: { bays: { 7: null } } } }], rows: [NONE, ...from(0, 6, 1).map((k): FrontRow => k ? row(k, 5.9, TOP6) : { ...row(0, 5.9, TOP6), lo: 6.95 })], members: [place(0, L6, []).put('laSix'), place(0, L6, []).put('laEaves6')],
};

// ---------------------------------------------------------------- side of Hoher Markt 4: ochre plaster, long rows of narrow windows with brown frames
const OCHRE = '#c5b492', L8 = 18.27, X8 = from(1.2, 10, 1.76), TOP8 = 25.28;
pieces.laOchre = all(ground(L8, 4.7, [shop(2.6, 3.4, 'generic', { lo: 0.3 }), shop(6.9, 3.6, 'gift', { lo: 0.3 }), { x: 10.4, w: 1.5, hi: 2.9, is: 'door', m: 'sash#4c3a30', leaves: 2, deep: 0.35 }, shop(13.2, 2.6, 'generic2', { lo: 0.04, enter: true }), shop(16.4, 2.6, 'generic2', { lo: 0.3 })], { wall: '#b9b7b0', foot: 0.3, footM: '#807d77' }), (p) => { p.box('#a5a39c', 0, L8, 3.35, 3.5, 0, 0.35, true); p.box(OCHRE, 0, L8, 4.62, 4.72, 0, 0.08, true); ribs(L8, TOP8)(p);
  // brown shutters that roll down before some of the windows
  for (let k = 0; k < 7; k++) X8.forEach((x, i) => { const c = chance(i + k * 13, 4); if (c > 0.6) p.box('#6a4d40', x - 0.5, x + 0.5, 7.05 + 2.88 * k - (c > 0.85 ? 1.5 : 0.7), 7.04 + 2.88 * k, -0.1, -0.05, true); });
});
const OCHRES: FrontPlan = {
  house: 'context-369', photos: ['commons:Wien 01 Landskrongasse a.jpg'], shop: -1, open: true, bare: [1], top: TOP8, wall: OCHRE, trim: OCHRE, sashes: 'sash#d8d6cf',
  lines: [{ edges: [1], at: shares(L8, X8) }], rows: [NONE, ...from(0, 7, 1).map((k): FrontRow => ({ y: [4.7 + 2.88 * k, k === 6 ? TOP8 : 4.7 + 2.88 * (k + 1)], w: 1.05, lo: 5.5 + 2.88 * k, hi: 7.05 + 2.88 * k, frame: 0, sill: true, head: 'none', sash: [2, 1] }))], members: [place(0, L8, []).put('laOchre')],
};
export const fronts: FrontPlan[] = [TOWNHOUSE, FOUR, SIX, OCHRES, ...generali.fronts, ...corner.fronts, ...wild.fronts];
