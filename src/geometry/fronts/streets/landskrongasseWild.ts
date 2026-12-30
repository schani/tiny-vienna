import type { FrontPlan, Pieces } from '../plan';
import type { Part, Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { festoon } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { swing } from './hoodKit';
import { all, chance, curl, ground, type Hole } from './laneKit';
import { from, NONE, place } from './lineKit';

/** Three houses of the Wildpretmarkt beside the Landskrongasse: number 6 in slabs of artificial stone, number 5 in brown tiles and glass, number 7 white with arches. */
export const pieces: Pieces = {};
const shop = (x: number, w: number, kind: Hole['kind'], o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.4, hi: 3.0, is: 'shop', kind, m: 'sash#2f3032', deep: 0.2, ...o });
/** a board across the pavement, `wide` metres of it, both faces alike */
const board = (p: Part, x: number, y0: number, y1: number, wide: number, edge: string, draw: (q: Part, l: number) => void, gap = 0.3): void => { for (const e of [1, -1]) p.on(e > 0 ? [x + 0.06, gap + wide] : [x - 0.06, gap], e > 0 ? [x + 0.06, gap] : [x - 0.06, gap + wide], draw); p.box(edge, x - 0.06, x + 0.06, y0, y1, gap, gap + wide, true); p.limb('metal#3a3b3d', [x, y1 - 0.12, 0], [x, y1 - 0.12, gap], 0.022, 0.022, 5); p.limb('metal#3a3b3d', [x, y0 + 0.12, 0], [x, y0 + 0.12, gap], 0.022, 0.022, 5); };

// ---------------------------------------------------------------- number 6: slabs of pale yellow stone with open joints, six axes, wide windows over the shops under a high band
const SLAB = '#bfb7a4', JOINT = '#a39b88', L6 = 15.6, X6 = [1.45, 3.55, 5.7, 7.85, 10.0, 12.35], TOP6 = 25.2, SASH = 'sash#d8d6cd', GLASS = '#3a4247';
pieces.lwSix = all(ground(L6, 4.1, [shop(2.0, 2.6, 'restaurant'), shop(5.3, 2.9, 'restaurant', { lo: 0.04, enter: true }), { x: 8.1, w: 1.5, hi: 2.9, is: 'door', m: 'sash#4b4239', leaves: 2, deep: 0.35 }, shop(11.4, 3.6, 'generic', { lo: 0.04, enter: true }), shop(14.3, 1.6, 'generic')], { wall: '#aaa292', foot: 0.35, footM: '#6f6a61' }), (p) => {
  const w: Win[] = [...X6.map((x): Win => ({ x, w: 1.3, lo: 4.65, hi: 6.75 })), ...from(0, 6, 1).flatMap((k) => X6.map((x): Win => ({ x, w: 1.16, lo: 8.75 + 2.8 * k, hi: 10.3 + 2.8 * k })))]; p.wall('#b3ab99', 0, 14.1, 4.1, 8.1, w.slice(0, 6), 0, 0.3); p.wall(SLAB, 0, 14.1, 8.1, TOP6, w.slice(6), 0, 0.28);
  w.forEach((v, k) => { p.casement(v, -0.24, SASH, 2, 0, GLASS); p.box(JOINT, v.x - v.w / 2 - 0.06, v.x + v.w / 2 + 0.06, v.lo - 0.05, v.lo, 0, 0.07, true); if (chance(k, 6) > 0.7) p.box('#c9c5b8', v.x - v.w / 2 + 0.06, v.x + v.w / 2 - 0.06, v.hi - 0.9, v.hi - 0.03, -0.19, -0.16); });
  p.detail(0.03, () => { for (let k = 0; k < 6; k++) for (const y of [8.62 + 2.8 * k, 10.42 + 2.8 * k]) p.box(JOINT, 0, 14.1, y, y + 0.016, 0, 0.004); for (const x of [0.4, 2.5, 4.62, 6.78, 8.92, 11.17, 13.6]) for (const [a, b] of [[4.1, 8.1], [8.1, TOP6 - 0.2]]) p.box(JOINT, x - 0.008, x + 0.008, a, b, 0, 0.004); });
  p.box(SLAB, 0, 14.1, 8.0, 8.12, 0, 0.07, true); p.box('metal#6b6f70', -0.02, 14.15, TOP6 - 0.16, TOP6, 0, 0.55, true); p.box('#b3ab99', 0, 14.1, TOP6 - 0.26, TOP6 - 0.16, 0, 0.5, true);
  // pier at the neighbour's, a little back and paler
  p.flat('#c9c3b4', 14.1, L6, 4.1, TOP6, -0.25); p.on([14.1, 0], [14.1, -0.25], (q, l) => q.flat(SLAB, 0, l, 4.1, TOP6, 0));
  // signs and awnings: the restaurant's cream board with a red label, a white half dome over the shop beside the pier, a round black sign
  board(p, 0.55, 3.55, 4.35, 1.25, 'sash#cfc8b4', (q, l) => { q.box('sash#d2cbb8', 0.02, l - 0.02, 3.57, 4.33, 0, 0.012); q.box('sash#8c2226', 0.14, l - 0.14, 3.7, 4.2, 0.012, 0.018); q.detail(0.04, () => q.text('sash#e2d9c8', 'Fino', l / 2, 3.82, 0.28, 0.02, 0, 5.4, true)); });
  p.quad('cloth#6d2433', [0.7, 2.65, 1.5], [6.8, 2.65, 1.5], [6.8, 3.25, 0.03], [0.7, 3.25, 0.03]); p.quad('cloth#5a1d2a', [6.8, 2.62, 1.48], [0.7, 2.62, 1.48], [0.7, 3.22, 0.02], [6.8, 3.22, 0.02]); p.flat('cloth#6d2433', 0.7, 6.8, 2.45, 2.65, 1.5);
  p.curve(() => { const n = 9, c = 11.4, R = 1.85; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const at = (a: number, b: number): [number, number, number] => { const [u, v] = [(Math.PI * a) / n, (Math.PI / 2) * (b / 4)]; return [c - Math.cos(u) * R * Math.cos(v), 2.75 + Math.sin(v) * 1.05, Math.sin(u) * 1.25 * Math.cos(v) + 0.02]; }; p.quad(i % 2 ? 'cloth#c9cbcd' : 'cloth#bfc2c5', at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); } });
  board(p, 13.55, 3.0, 3.1, 0.5, 'metal#2b2b2d', () => undefined); for (const e of [1, -1]) p.on(e > 0 ? [13.63, 1.75] : [13.47, 0.55], e > 0 ? [13.63, 0.55] : [13.47, 1.75], (q, l) => { q.arc('sash#232426', l / 2, 3.05, 0, 0.6, -0.08, 0, 0, Math.PI * 2, 24); q.detail(0.04, () => { q.arc('sash#b9babc', l / 2, 3.05, 0.55, 0.58, 0, 0.006, 0, Math.PI * 2, 24); q.text('sash#cfd0d2', 'SWIZÖL', l / 2, 3.0, 0.2, 0.004, 0, 6); q.text('sash#cfd0d2', '+', l / 2, 3.28, 0.16, 0.004, 0, 6); }); });
});
const SIX: FrontPlan = {
  house: 'w93791680', photos: ['commons:Wien 01 Wildpretmarkt a.jpg', 'commons:Good morning, Vienna (22165600682).jpg'], shop: -1, open: true, bare: [4, 5], top: TOP6, wall: SLAB, trim: JOINT, sashes: SASH, lines: [{ edges: [4, 5], at: [0.5] }], rows: [NONE], members: [place(0, L6, []).put('lwSix')],
};

// ---------------------------------------------------------------- number 5: brown tiles on the side that shows, bands of glass in thin dark frames, shrubs on the roof
const TILE = 'marble#4a302b', TILE2 = '#3c2723', STEEL = 'sash#2b2523', L5 = 10.27, S5 = 3.99, TOP5 = 25.8, BANDS = from(4.7, 7, 3.02);
pieces.lwFive = (p) => {
  p.wall(TILE, 0, L5, 3.55, TOP5, BANDS.map((lo): Win => ({ x: L5 / 2, w: L5 - 0.3, lo, hi: lo + 1.95 })), 0, 0.16);
  BANDS.forEach((lo, k) => { const v: Win = { x: L5 / 2, w: L5 - 0.3, lo, hi: lo + 1.95 }; p.pane(v, -0.13, STEEL, 8, 0, 0.055, '#454c52'); p.box(STEEL, 0.15, L5 - 0.15, lo + 0.62, lo + 0.68, -0.13, -0.07, true); for (let i = 0; i < 8; i++) if (chance(i + k * 8, 5) > 0.62) p.box('#8d8478', 0.2 + (i * (L5 - 0.3)) / 8, 0.12 + ((i + 1) * (L5 - 0.3)) / 8, lo + 1.95 - 0.5 - chance(i, k) * 0.7, lo + 1.92, -0.12, -0.1); p.box(TILE2, 0, L5, lo - 0.08, lo, 0, 0.05, true); });
  p.detail(0.03, () => { for (let k = 0; k < 7; k++) { const y = BANDS[k] - 0.55; p.box(TILE2, 0, L5, y, y + 0.012, 0, 0.004); for (let x = 0.6; x < L5; x += 0.62) p.box(TILE2, x, x + 0.012, BANDS[k] - 1.02, BANDS[k] - 0.08, 0, 0.004); } });
  for (let k = 0; k < 3; k++) p.shop((['cafe', 'hotel', 'restaurant'] as const)[k], 0.2 + k * 3.3, 3.4 + k * 3.3, 0.06, 3.15, -0.25, { frame: STEEL, door: k === 1, seed: 0.2 + k * 0.3 }); p.box(TILE, 0, L5, 3.15, 3.55, -0.3, 0.04, true); for (const x of [0.1, 3.45, 6.75, L5 - 0.1]) p.box(TILE, x - 0.1, x + 0.1, 0, 3.2, -0.3, 0.02, true);
  p.box('metal#33302e', 0, L5, TOP5 - 0.1, TOP5 + 0.02, -0.3, 0.1, true); for (let k = 0; k < 8; k++) p.plant(0.7 + k * 1.26 + chance(k) * 0.4, -0.8, TOP5, 1.2 + chance(k, 2) * 0.5, 0.9, chance(k, 3), 5, 4, 0.9 + chance(k, 4) * 0.9);
  // sign of the inn with cup, cutlery and plate, the word for the hotel under it
  board(p, 0.8, 3.75, 4.75, 1.5, 'metal#33383a', (q, l) => { q.box('sash#c3d2ca', 0.03, l - 0.03, 3.78, 4.72, 0, 0.012); q.detail(0.04, () => { q.text('sash#5d7f78', 'das', l / 2 - 0.2, 4.5, 0.12, 0.014, 0, 5.4); q.text('sash#5d7f78', 'Stadthaus', l / 2, 4.25, 0.19, 0.014, 0, 5.4); q.arc('sash#2f6f78', l / 2, 4.0, 0, 0.12, 0.012, 0.018, 0, Math.PI * 2, 14); for (const s of [-1, 1]) { q.box('sash#2f6f78', l / 2 + s * 0.2 - 0.012, l / 2 + s * 0.2 + 0.012, 3.88, 4.12, 0.012, 0.018); q.arc('sash#2f3b3c', l / 2 + s * 0.45, 3.99, 0, 0.08, 0.012, 0.018, Math.PI, Math.PI * 2, 8); } }); });
  board(p, 1.6, 3.2, 3.5, 1.5, 'sash#1f1f20', (q, l) => { q.box('sash#232324', 0.02, l - 0.02, 3.21, 3.49, 0, 0.012); q.detail(0.04, () => q.text('sash#b9b6ac', 'HOTEL', l / 2, 3.27, 0.17, 0.014, 0, 7)); });
};
pieces.lwFiveSide = (p) => { p.flat(TILE, 0, S5, 0, TOP5, 0); p.detail(0.03, () => { for (let y = 1.5; y < TOP5; y += 1.51) p.box(TILE2, 0, S5, y, y + 0.014, 0, 0.004); for (let x = 0.6; x < S5; x += 0.62) p.box(TILE2, x, x + 0.012, 0, TOP5, 0, 0.004); }); p.box('metal#33302e', 0, S5, TOP5 - 0.1, TOP5 + 0.02, -0.3, 0.06, true); };
const FIVE: FrontPlan = {
  house: 'context-655', photos: ['commons:Wien 01 Wildpretmarkt a.jpg', 'commons:Good morning, Vienna (22165600682).jpg'], shop: -1, open: true, bare: [2, 3], top: TOP5, wall: TILE2, trim: TILE2, sashes: STEEL, lines: [{ edges: [2], at: [0.5] }, { edges: [3], at: [0.5] }], rows: [NONE], members: [place(0, S5, []).put('lwFiveSide'), place(1, L5, []).put('lwFive')],
};

// ---------------------------------------------------------------- number 7: piers in courses, a row with blind balusters, a row of arches under round hoods, corbels under the eaves
const W = '#cfccc3', TRIM = '#cac7be', DEEP = '#bdb9ae', L7 = 13.11, X7 = [1.85, 5.0, 8.15, 11.28], EAVES = 25.45, BROWN = 'sash#5b4a40', R7: Pt2[] = [[8.95, 11.2], [13.0, 15.2], [16.95, 19.15], [21.0, 23.0]];
pieces.lwSeven = (p) => {
  const low: Win[] = [{ x: 2.35, w: 2.3, lo: 0.05, hi: 3.55 }, { x: 2.35, w: 1.9, lo: 4.55, hi: 6.55 }, { x: 6.56, w: 2.3, lo: 0.05, hi: 3.55 }, { x: 6.56, w: 1.9, lo: 4.55, hi: 6.55 }, { x: 10.77, w: 2.3, lo: 0.05, hi: 3.55 }, { x: 10.77, w: 1.9, lo: 4.55, hi: 6.55 }]; p.wall(W, 0, L7, 0, 7.4, low, 0, 0.35);
  low.forEach((v, k) => { if (k % 2) p.casement(v, -0.3, BROWN, 3, 0, GLASS); else p.shop((['fashion2', 'home', 'jewelry'] as const)[k / 2], v.x - 1.15, v.x + 1.15, 0.05, 3.55, -0.3, { frame: 'sash#6f8791', door: k === 2, seed: 0.3 + k * 0.1 }); });
  // courses of the piers
  p.detail(0.04, () => { for (let y = 0.7; y < 7.0; y += 0.52) for (const [a, b] of [[0, 1.2], [3.5, 5.41], [7.71, 9.62], [11.92, L7]]) p.box(TRIM, a + 0.03, b - 0.03, y, y + 0.46, 0, 0.05, true); }); p.box('#8d8a82', 0, L7, 0, 0.5, 0, 0.02); p.box(TRIM, 0, L7, 3.75, 4.1, 0, 0.12, true);
  p.wall(W, 0, L7, 7.4, EAVES, X7.flatMap((x) => R7.map(([lo, hi], k): Win => ({ x, w: 1.28, lo, hi, arch: k === 2 }))), 0, 0.26);
  for (const x of X7) { R7.forEach(([lo, hi], k) => p.casement({ x, w: 1.28, lo, hi, arch: k === 2 }, -0.22, BROWN, 2, 0, GLASS)); stamp(p, 'lw axis', x, 0, 0, (q) => {
    for (const [k, [lo, hi]] of R7.entries()) { const top = k === 2 ? hi - 0.64 : hi; for (const s of [-1, 1]) q.box(TRIM, s < 0 ? -0.82 : 0.64, s < 0 ? -0.64 : 0.82, lo, top, 0, 0.06, true); q.box(TRIM, -0.9, 0.9, lo - 0.13, lo, 0, 0.15, true); if (k !== 2) q.box(TRIM, -0.82, 0.82, hi, hi + 0.17, 0, 0.06, true); }
    // round hoods with a shell over the second row, the arch above them, garlands below the top row
    q.detail(0.06, () => { for (const s of [-1, 1]) { q.box(TRIM, s * 0.86 - 0.09, s * 0.86 + 0.09, 14.9, 15.5, 0.02, 0.2, true); curl(q, TRIM, s * 0.86, 14.86, 0.09, s, 0.02, 0.16); q.box(TRIM, s * 0.86 - 0.08, s * 0.86 + 0.08, 10.9, 11.6, 0.02, 0.16, true); } for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + (0.8 * i) / 6); q.limb(TRIM, [0, 15.56, 0.05], [Math.cos(a) * 0.5, 15.56 + Math.sin(a) * 0.4, 0.05], 0.03, 0.06, 4); } festoon(q, TRIM, -0.55, 0.55, 20.75, 0.06, 0.34, 0.055); });
    swing(q, TRIM, TRIM, 0, 15.5, 2.1, 0.72, 0.36, 'arc'); q.box(TRIM, -1.0, 1.0, 11.6, 11.72, 0, 0.3, true); q.arc(TRIM, 0, 18.51, 0.64, 0.84, 0, 0.07, 0, Math.PI, 14); q.box(TRIM, -0.11, 0.11, 19.08, 19.5, 0, 0.13, true);
    // blind balusters under the second row
    q.detail(0.05, () => { for (let i = 0; i < 6; i++) q.limb(TRIM, [-0.6 + i * 0.24, 12.0, 0.07], [-0.6 + i * 0.24, 12.75, 0.07], 0.075, 0.05, 6); });
  }); }
  for (const x of [0.28, ...[0, 1, 2].map((k) => (X7[k] + X7[k + 1]) / 2), L7 - 0.28]) p.box(TRIM, x - 0.24, x + 0.24, 11.9, 12.85, 0, 0.12, true);
  for (const [a, b, d] of [[6.95, 7.1, 0.12], [7.55, 7.85, 0.1], [8.3, 8.5, 0.2], [8.5, 8.62, 0.34], [11.74, 11.92, 0.22], [12.82, 12.95, 0.2], [20.0, 20.14, 0.14], [20.14, 20.3, 0.28], [24.0, 24.14, 0.12], [24.78, 24.95, 0.42], [24.95, 25.25, 0.72], [25.25, EAVES, 0.82]]) p.box(b === EAVES ? 'metal#8f989c' : TRIM, 0, L7, a, b, 0, d, true);
  p.detail(0.07, () => { for (let x = 0.4; x < L7; x += 0.95) { p.box(TRIM, x - 0.13, x + 0.13, 24.14, 24.78, 0, 0.3, true); p.ball(TRIM, [x, 24.2, 0.28], [0.12, 0.1, 0.1], 5); } for (let x = 0.3; x < L7; x += 0.42) p.box(DEEP, x - 0.07, x + 0.07, 8.16, 8.3, 0, 0.18, true); });
};
const SEVEN: FrontPlan = {
  house: 'context-626', photos: ['commons:Wien 01 Wildpretmarkt a.jpg', 'commons:Good morning, Vienna (22165600682).jpg'], shop: -1, open: true, bare: [7], top: EAVES, wall: W, trim: TRIM, sashes: BROWN, lines: [{ edges: [7], at: [0.5] }], rows: [NONE], members: [place(0, L7, []).put('lwSeven')],
};
export const fronts: FrontPlan[] = [SIX, FIVE, SEVEN];
