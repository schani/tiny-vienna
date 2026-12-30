import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import { blackletter } from './blackletter';
import type { Part } from '../../heroes/iconicKit';
import { basket, swing, tag, volutes } from './hoodKit';
import { all, curl, type Draw, ground, IRON, lantern } from './laneKit';
import { NONE, place } from './lineKit';
import * as two from './drahtgasseTwo';

export const pieces: Pieces = { ...two.pieces };
const CAP = 'metal#6d7170', PALE = 'sash#c3cbd0';

/** street sign of the city: white enamel with a red rim, the name in black letter */
export const nameplate = (s: string, w: number, y: number, h = 0.5, z = 0): Draw => (p, { x0: x }) => { p.box('#a5322c', x - w / 2, x + w / 2, y, y + h, 0, z + 0.03); p.box('#e6e3da', x - w / 2 + 0.03, x + w / 2 - 0.03, y + 0.03, y + h - 0.03, z + 0.03, z + 0.036); blackletter(p, 'sash#1d1d1f', s, x - w * 0.42, x + w * 0.42, y + h * 0.24, h * 0.3, z + 0.038); };

// ---------------------------------------------------------------- 3: Zu den fünf Kronen
const Y3 = '#cfc3a9', S3 = '#c8c1b1', T3 = '#cbbea3', G3 = '#a5a198';
const A3 = place(0, 11.46, [1.5, 3.9, 6.6, 9.4]), F3 = place(1, 11.43, [1.2, 3.35, 5.5, 7.65, 9.8]), C3 = place(2, 4.88, [2.44]), J3 = place(3, 15.25, [1.2, 3.75, 6.3, 8.85, 11.4, 13.95]);
/** straight hoods over the three storeys, hung with small brackets */
const hoods3 = (p: Part, x: number): void => { for (const [y, w] of [[9.42, 1.95], [13.6, 1.85], [16.95, 1.7]]) { swing(p, T3, CAP, x, y, w, 0, 0.32, 'flat', 0.26); for (const s of [-1, 1]) tag(p, T3, x + s * (w / 2 - 0.24), y + 0.02, 0.24, 0.3); } };
const LOW3 = { h: 0.62, d: 0.03, gap: 0.045, foot: 0.75, footM: G3, footD: 0.05 };
pieces.dgLane3 = all(ground(11.46, 4.85, [{ x: 3.9, w: 1.1, lo: 1.4, hi: 3.2, is: 'window', m: PALE, bars: 'bars', trim: 0.14 }, { x: 9.4, w: 1.1, lo: 1.4, hi: 3.2, is: 'window', m: PALE, bars: 'bars', trim: 0.14 }], { wall: Y3, ...LOW3 }), (p) => A3.xs.forEach((x) => hoods3(p, x)));
pieces.dgFront3 = all(ground(11.43, 4.85, [
  { x: 1.3, w: 1.75, hi: 3.75, arch: true, is: 'gate', m: 'sash#473523', trim: 0.34, tm: G3, td: 0.05, deep: 0.4 },
  { x: 5.35, w: 1.5, lo: 0.75, hi: 3.45, arch: true, is: 'shop', kind: 'antiques', m: '#d5d2c8', trim: 0.24, tm: G3, td: 0.06 },
  { x: 8.8, w: 2.6, hi: 3.95, arch: true, is: 'shop', kind: 'home', enter: true, m: '#c9d2d6', trim: 0.2, tm: Y3, td: 0.04, deep: 0.3 },
], { wall: Y3, ...LOW3 }), (p) => {
  // long wedges over the wide arch, name on its dark fan
  for (const s of [-1, 1]) p.prism(Y3, s > 0 ? [[8.98, 4.12], [9.55, 4.02], [9.75, 4.83], [9.02, 4.83]] : [[8.05, 4.02], [8.62, 4.12], [8.58, 4.83], [7.85, 4.83]], 0, 0.06);
  p.arc('sash#23282a', 8.8, 2.65, 0, 1.24, -0.29, -0.2, 0, Math.PI, 20); p.box('sash#c9d2d6', 7.52, 10.08, 2.56, 2.72, -0.29, -0.16, true);
  p.detail(0.02, () => { for (let k = 0; k < 30; k++) { const a = Math.PI * (k / 29), r = 1.2 + 0.06 * Math.sin(k * 5); p.ball(k % 3 ? 'leaf#3c4a30' : 'leaf#56603c', [8.8 + Math.cos(a) * r, 2.65 + Math.sin(a) * r, -0.12], [0.1, 0.08, 0.07], 5); } });
  blackletter(p, 'sash#cfd0c8', 'Kühner', 8.05, 9.5, 3.05, 0.24, -0.19);
  // small arch: the ring of iron with a lantern, over it the middle bracket of the balcony
  p.detail(0.03, () => { p.arc(IRON, 5.35, 2.7, 0.36, 0.4, 0.05, 0.08, 0, Math.PI * 2, 18); for (const s of [-1, 1]) curl(p, IRON, 5.35 + s * 0.5, 2.55, 0.12, s, 0.05, 0.07); });
  for (const [x, w] of [[3.85, 0.42], [5.5, 0.5], [7.15, 0.42]]) { const mid = w > 0.45, y = mid ? 3.62 : 3.95; p.prism(S3, [[x - w * 0.36, y], [x + w * 0.36, y], [x + w / 2, 5.0], [x - w / 2, 5.0]], 0, 0.3); p.box(S3, x - w / 2, x + w / 2, 4.62, 5.0, 0.28, 0.85); p.box(S3, x - w / 2 - 0.05, x + w / 2 + 0.05, 5.0, 5.14, 0, 0.95, true); p.curve(() => { for (const [y1, z, r] of [[4.58, 0.72, 0.16], [y + 0.16, 0.32, 0.13]]) p.limb(S3, [x - w / 2 + 0.02, y1, z], [x + w / 2 - 0.02, y1, z], r, r, 10); p.limb(S3, [x, 4.5, 0.66], [x, y + 0.2, 0.32], w * 0.32, w * 0.27, 6); }); p.detail(0.05, () => { for (let k = 0; k < 3; k++) p.limb(S3, [x + (k - 1) * w * 0.27, 4.5, 0.74], [x + (k - 1) * w * 0.27, y + 0.16, 0.4], 0.04, 0.035, 5); }); }
  p.prism(S3, [[3.3, 5.14], [7.7, 5.14], [7.86, 5.3], [3.14, 5.3]], 0, 1.05); p.box(S3, 3.08, 7.92, 5.3, 5.42, 0, 1.12, true);
  basket(p, IRON, 'metal#b98d3c', 5.5, 5.42, 4.72, 1.02, 0.95);
  // hoods of the first floor with scrolls under them, of the second with a shell in the round ones
  F3.xs.forEach((x, k) => {
    const round = k === 2, r2 = k === 1 || k === 3;
    for (const s of [-1, 1]) { p.box(T3, x + s * 0.92 - 0.07, x + s * 0.92 + 0.07, 5.95, 9.55, 0, 0.05); p.box(T3, x + s * 0.88 - 0.06, x + s * 0.88 + 0.06, 10.9, 13.75, 0, 0.05); tag(p, T3, x + s * 0.86, 9.05, 0.2, 0.42); }
    p.box(T3, x - 0.92, x + 0.92, 9.38, 9.46, 0, 0.05, true); volutes(p, T3, x, 9.44, 1.42, 0.62, 0.01); swing(p, T3, CAP, x, 9.92, 1.95, 0.36, 0.36, round ? 'round' : 'gable', 0.26);
    swing(p, T3, CAP, x, 13.72, 1.86, 0.32, 0.34, r2 ? 'round' : 'gable', 0.24);
    if (r2) p.detail(0.05, () => { for (let i = 0; i < 5; i++) { const t = (i - 2) / 2; p.limb(T3, [x + t * 0.09, 13.52, 0.03], [x + t * 0.24, 13.88 - Math.abs(t) * 0.04, 0.05], 0.03, 0.055, 5); } p.ball(T3, [x, 13.47, 0.04], [0.11, 0.05, 0.04], 6); });
    else swing(p, T3, T3, x, 13.5, 1.3, 0.2, 0.06, 'gable', 0.07);
    swing(p, T3, CAP, x, 16.95, 1.75, 0, 0.32, 'flat', 0.26); for (const s of [-1, 1]) tag(p, T3, x + s * 0.62, 16.97, 0.24, 0.3);
  });
  for (let k = 0; k < 31; k++) p.box(k % 2 ? T3 : '#cabd9f', k % 2 ? 10.88 : 10.78, 11.43, 5.95 + k * 0.42, 6.33 + k * 0.42, 0, 0.06);
});
pieces.dgCorner3 = all(ground(4.88, 4.85, [{ x: 2.5, w: 1.2, lo: 0.85, hi: 3.7, is: 'shop', kind: 'home', m: '#c9c6ba', trim: 0.26, tm: S3, td: 0.06 }], { wall: S3, ...LOW3 }), (p, at) => {
  lantern(5.55, 0.85, 0.85)(p, { ...at, x0: 0.75 }); p.box(IRON, 0.68, 0.82, 4.2, 4.75, 0, 0.09); nameplate('Drahtgasse', 1.05, 5.75)(p, { ...at, x0: 0.72 });
  hoods3(p, C3.xs[0]); p.box('#c9a21d', 0.15, 0.75, 1.0, 1.75, 0, 0.32); p.box('#b8921a', 0.12, 0.78, 1.75, 1.85, 0, 0.35, true);
});
pieces.dgEast3 = all(ground(15.25, 4.85, [
  { x: 2.0, w: 1.1, lo: 0.75, hi: 3.3, is: 'shop', kind: 'antiques', m: 'sash#4b4a43', trim: 0.18 }, { x: 4.4, w: 1.1, hi: 3.3, is: 'door', m: 'sash#4a4436', fan: 2.5, trim: 0.18 }, { x: 6.8, w: 1.1, lo: 0.75, hi: 3.3, is: 'shop', kind: 'antiques', m: 'sash#4b4a43', trim: 0.18 },
  { x: 9.2, w: 1.1, lo: 0.75, hi: 3.3, is: 'shop', kind: 'generic', m: 'sash#4b4a43', trim: 0.18 }, { x: 11.6, w: 1.1, hi: 3.3, is: 'shop', kind: 'generic', enter: true, m: 'sash#4b4a43', trim: 0.18 }, { x: 14.0, w: 1.1, lo: 0.75, hi: 3.3, is: 'shop', kind: 'generic', m: 'sash#4b4a43', trim: 0.18 },
], { wall: S3, ...LOW3 }), (p) => J3.xs.forEach((x, k) => {
  for (const s of [-1, 1]) p.box(T3, x + s * 0.95 - 0.07, x + s * 0.95 + 0.07, 5.95, 17.3, 0, 0.045);
  // the second axis is blind
  if (k === 1) for (const [a, b] of [[6.25, 9.1], [11.15, 13.3], [15.0, 16.55], [17.75, 18.9]]) { p.box(T3, x - 0.7, x + 0.7, a - 0.1, a, 0, 0.12, true); p.box(T3, x - 0.62, x + 0.62, a, b, 0, 0.02); }
  hoods3(p, x);
}));
const slab = (w: number): Partial<FrontRow> => ({ w });
const N3: FrontPlan = {
  house: 'context-1674', photos: ['commons:Drahtgasse3-1.jpg', 'commons:Drahtgasse3-2.jpg', 'commons:Drahtgasse 09.JPG', 'commons:Drahtgasse 05.JPG'], shop: -1, open: true, bare: [2, 3, 4, 5], top: 19.9, base: S3, wall: Y3, trim: T3, sashes: PALE,
  lines: [{ edges: [2], at: A3.at, rows: { 1: slab(1.2), 2: slab(1.15) } }, { edges: [3], at: F3.at }, { edges: [4], at: C3.at, rows: { 1: { ...slab(1.2), wall: S3 }, 2: { ...slab(1.15), wall: S3 }, 3: { wall: S3 }, 4: { wall: S3 } } }, { edges: [5], at: J3.at, rows: { 1: { ...slab(1.2), wall: S3, bays: { 1: null } }, 2: { ...slab(1.15), wall: S3, bays: { 1: null } }, 3: { wall: S3, bays: { 1: null } }, 4: { wall: S3, bays: { 1: null } } } }],
  rows: [
    NONE,
    { y: [4.85, 10.4], w: 1.25, lo: 6.25, hi: 9.1, frame: 0.1, head: 'none', sill: true, apron: 'panel', sash: [2, 3] },
    { y: [10.4, 14.4], w: 1.2, lo: 11.15, hi: 13.3, frame: 0.1, head: 'none', sill: true, sash: [2, 3] },
    { y: [14.4, 17.35], w: 1.05, lo: 15.0, hi: 16.55, frame: 0.09, head: 'none', sill: true, sash: [2, 2] },
    { y: [17.35, 19.9], w: 0.95, lo: 17.8, hi: 18.85, frame: 0.07, head: 'none', sill: true, sash: [2, 2] },
  ],
  members: [
    A3.put('dgLane3'), F3.put('dgFront3'), C3.put('dgCorner3'), J3.put('dgEast3'),
    { is: 'belt', y: [4.75, 5.15], d: 0.17 }, { is: 'belt', y: [14.55, 14.72], d: 0.06, line: [2] }, { is: 'cornice', y: [19.05, 19.9], d: 0.62, under: 'none', roof: CAP },
    { is: 'sign', line: 3, at: J3.on(0.35), y: 5.75, sign: { w: 1.35, h: 0.85, gap: 0.12, s: ['BIO BAR'], m: '#cfe0dc', ink: '#5a8f8a', rim: true, fill: 0.8 } }, { is: 'sign', line: 3, at: J3.on(0.42), y: 4.1, sign: { w: 0.95, h: 0.95, gap: 0.35, s: ['BREZEL', 'GWÖLB'], m: '#23424a', ink: '#c9bd97', shape: 'oval', rim: true, fill: 0.75 } },
  ],
};

// ---------------------------------------------------------------- Ledererhof 9: Brezlgwölb, a house that stands alone
const Y9 = '#d4cab5', W9 = '#cbc8c0', GREEN9 = 'sash#1f302b', A9 = place(0, 9.75, [1.35, 3.3, 7.1]), M9 = place(1, 9.05, [2.15, 4.75, 7.2]), R9 = place(2, 5.8, [3.3]), B9 = place(3, 8.31, [2.3, 5.9]);
/** apron with a cartouche between two strips, from the window above down to the hood below */
const apron9: Draw = (p, { x0: x, y }) => { for (const s of [-1, 1]) p.box(W9, x + s * 0.72 - 0.1, x + s * 0.72 + 0.1, y, y + 0.98, 0, 0.07); p.box(W9, x - 0.62, x + 0.62, y, y + 0.14, 0, 0.05, true); p.prism(W9, [[-0.42, 0.42], [-0.34, 0.34], [-0.3, 0.25], [0.3, 0.25], [0.34, 0.34], [0.42, 0.42], [0.42, 0.66], [0.34, 0.74], [0.3, 0.83], [-0.3, 0.83], [-0.34, 0.74], [-0.42, 0.66]].map(([a, b]) => [x + a, y + b] as [number, number]), 0, 0.035); };
/** oval of bronze with a half figure, a gilt lantern on an arm before it */
const medal = (child: boolean): Draw => (p, { x0: x, y }) => {
  const D = 'metal#33363a', q = (a: number, r: number): [number, number] => [x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.58];
  p.curve(() => {
    for (let k = 0; k < 24; k++) { const [a, b] = [(k * Math.PI) / 12, ((k + 1) * Math.PI) / 12]; for (const [r0, z0, r1, z1] of [[1.0, 0, 1.0, 0.1], [1.0, 0.1, 0.86, 0.13], [0.86, 0.13, 0.8, 0.05]]) { const [i, j, m, n] = [q(a, r0), q(b, r0), q(b, r1), q(a, r1)]; p.quad(D, [...i, z0], [...j, z0], [...m, z1], [...n, z1]); } p.tri(D, [x, y, 0.05], [...q(a, 0.8), 0.05], [...q(b, 0.8), 0.05]); }
    p.ball(D, [x - 0.02, y + 0.2, 0.1], [0.09, 0.115, 0.09], 9); p.ball(D, [x - 0.03, y + 0.25, 0.08], [0.125, 0.12, 0.08], 9); p.ball(D, [x, y - 0.12, 0.06], [0.25, 0.25, 0.12], 10); p.limb(D, [x - 0.2, y - 0.02, 0.1], [x + 0.08, y - 0.2, 0.17], 0.06, 0.045, 6);
    if (child) { p.ball(D, [x + 0.14, y + 0.08, 0.15], [0.06, 0.07, 0.06], 7); p.ball(D, [x + 0.14, y - 0.08, 0.14], [0.09, 0.13, 0.08], 7); } else { p.ball(D, [x - 0.01, y + 0.1, 0.14], [0.07, 0.1, 0.05], 7); p.limb(D, [x + 0.22, y - 0.05, 0.1], [x + 0.04, y - 0.06, 0.18], 0.055, 0.04, 6); }
  });
  const G = 'metal#b98d3c', u = x + 0.33, z = 0.52; p.detail(0.04, () => { p.limb(IRON, [u, y - 0.5, 0], [u, y - 0.42, z], 0.014, 0.012, 4); curl(p, IRON, u, y - 0.58, 0.07, 1, 0.02, 0.05); });
  p.lathe(G, [[0.02, y - 0.42], [0.07, y - 0.36]], u, z, 6); p.lathe('glow#efd9a0', [[0.065, y - 0.36], [0.105, y - 0.1]], u, z, 6); p.lathe(G, [[0.12, y - 0.1], [0.07, y - 0.02], [0.03, y + 0.02], [0, y + 0.1]], u, z, 6);
};
/** green shutter with an oval board, turned back against the wall */
const wing = (x: number, w: number, big: boolean): Draw => (p) => { p.box(GREEN9, x - w / 2, x + w / 2, 0.06, 2.62, 0.03, 0.1); for (const y of [0.3, 1.0, 2.3]) p.box('sash#192823', x - w / 2, x + w / 2, y, y + 0.09, 0.1, 0.115); p.box('metal#8f8a5c', x - w * 0.36, x + w * 0.36, 1.12, 2.2, 0.1, 0.11); p.box('sash#25403a', x - w * 0.33, x + w * 0.33, 1.15, 2.17, 0.11, 0.12); if (big) { p.text('sash#cfcaae', 'BREZEL', x, 1.86, 0.13, 0.12, 0.004); p.text('sash#cfcaae', 'GWÖLB', x, 1.68, 0.13, 0.12, 0.004); for (const [k, t] of ['GANZTAGIG', 'WARME', 'KÜCHE'].entries()) p.text('sash#cfcaae', t, x, 1.5 - k * 0.12, 0.07, 0.12, 0.003); } };
pieces.dgNineSide = all(ground(9.75, 4.0, [{ x: 1.35, w: 1.0, hi: 2.45, is: 'door', m: 'sash#4b2f22', trim: 0.14, tm: Y9 }, { x: 3.4, w: 0.8, lo: 0.95, hi: 2.45, is: 'window', m: 'sash#d5d4ce', trim: 0.1, tm: W9, shutters: GREEN9 }], { wall: Y9, foot: 0.7, footM: '#b3aca0', footD: 0.03 }), (p) => {
  for (const [a, b] of [[8.75, 10.55], [12.0, 13.4]]) { const x = 7.1; for (const s of [-1, 1]) p.box(W9, x + s * 0.7 - 0.06, x + s * 0.7 + 0.06, a, b, 0, 0.04); for (const y of [a - 0.06, b - 0.06]) p.box(W9, x - 0.76, x + 0.76, y, y + 0.12, 0, 0.04); p.box(W9, x - 0.95, x + 0.95, b + 0.3, b + 0.5, 0, a < 9 ? 0.28 : 0.02, true); }
  for (const x of A9.xs) swing(p, W9, CAP, x, 7.36, 1.6, 0, 0.28, 'flat', 0.24); for (const x of A9.xs.slice(0, 2)) swing(p, W9, CAP, x, 10.92, 1.6, 0, 0.28, 'flat', 0.24);
  for (let k = 0; k < 24; k++) p.box(k % 2 ? W9 : '#cfccc4', 9.25, 9.75, 4.3 + k * 0.4, 4.3 + k * 0.4 + 0.365, 0, 0.05);
  // the inn's little house of stone with its roof, on the pavement
  p.box('#c3bdb0', 8.0, 8.62, 0, 1.5, 0.25, 0.8); p.box('#bfb9ab', 7.92, 8.7, 0, 0.16, 0.18, 0.88); p.box('#c9c3b6', 7.95, 8.67, 1.5, 2.2, 0.2, 0.85); p.prism('metal#6b4a36', [[7.8, 2.18], [8.82, 2.18], [8.31, 2.62]], 0.12, 0.93); p.box('sash#25403a', 8.08, 8.54, 1.58, 2.05, 0.85, 0.87); p.text('sash#cfcaae', 'BREZEL', 8.31, 1.84, 0.1, 0.87, 0.003); p.text('sash#cfcaae', 'GWÖLB', 8.31, 1.66, 0.1, 0.87, 0.003); p.box('#6fa38c', 8.1, 8.52, 0.6, 1.3, 0.8, 0.82);
});
pieces.dgNine = all(ground(9.05, 4.0, [
  { x: 2.0, w: 1.45, hi: 2.62, is: 'shop', kind: 'restaurant', enter: true, m: GREEN9, trim: 0.12, tm: W9, td: 0.05, deep: 0.3 }, { x: 4.75, w: 0.95, lo: 1.05, hi: 2.6, is: 'window', m: 'sash#d5d4ce', sash: [2, 3], trim: 0.13, tm: W9, td: 0.05 }, { x: 7.0, w: 1.1, hi: 2.62, is: 'shop', kind: 'restaurant', enter: true, m: GREEN9, trim: 0.12, tm: W9, td: 0.05, deep: 0.3 },
], { wall: Y9, h: 0.33, d: 0.03, gap: 0.03, foot: 0.8, footM: '#b3aca0', footD: 0.05 }), wing(0.98, 0.5, false), wing(3.2, 0.8, true), wing(8.05, 0.8, true), (p, at) => {
  for (const x of [0.4, 8.65]) for (let k = 0; k < 24; k++) p.box(k % 2 ? W9 : '#cfccc4', x - 0.4, x + 0.4, 4.3 + k * 0.4, 4.3 + k * 0.4 + 0.365, 0, 0.05);
  M9.xs.forEach((x) => { swing(p, W9, CAP, x, 7.36, 1.75, 0, 0.3, 'flat', 0.26); swing(p, W9, CAP, x, 10.92, 1.72, 0, 0.3, 'flat', 0.24); apron9(p, { ...at, x0: x, y: 7.72 }); apron9(p, { ...at, x0: x, y: 11.12 }); for (const [y, h] of [[7.14, 0.16], [10.74, 0.13]]) p.box('#c9b98f', x - 0.42, x + 0.42, y, y + h, 0.02, 0.05); });
  medal(true)(p, { ...at, x0: 3.45, y: 6.15 }); medal(false)(p, { ...at, x0: 5.98, y: 6.0 }); nameplate('Ledererhof', 1.0, 4.95, 0.55, 0.05)(p, { ...at, x0: 0.58 }); p.box('#33363a', 0.4, 0.8, 4.52, 4.85, 0, 0.08); p.box('#e6e3da', 0.42, 0.78, 4.54, 4.83, 0.08, 0.085); p.text('sash#1d1d1f', '9', 0.6, 4.6, 0.2, 0.086, 0.003);
  // boxes of flowers on a low grille under the window
  p.box('metal#2a2f2c', 3.75, 5.85, 0.95, 1.1, 0.02, 0.32); p.detail(0.04, () => { for (let k = 0; k < 9; k++) { p.limb(IRON, [3.8 + k * 0.25, 0.3, 0.3], [3.8 + k * 0.25, 0.98, 0.3], 0.01, 0.01, 4); if (k % 2) curl(p, IRON, 3.8 + k * 0.25, 0.64, 0.12, k % 4 ? 1 : -1, 0.29, 0.31); } for (let k = 0; k < 34; k++) p.ball(k % 7 === 3 ? 'leaf#8c3a40' : k % 2 ? 'leaf#48583a' : 'leaf#5d6e47', [3.8 + (k * 0.618 % 1) * 2.0, 1.14 + (k * 0.37 % 1) * 0.16, 0.08 + (k * 0.23 % 1) * 0.24], [0.11, 0.09, 0.09], 5); });
});
pieces.dgNineBack = ground(5.8, 4.0, [], { wall: Y9, foot: 0.7, footM: '#b3aca0', footD: 0.03 });
pieces.dgNineRear = ground(8.31, 4.0, [], { wall: Y9, foot: 0.7, footM: '#b3aca0', footD: 0.03 });
const L9: FrontPlan = {
  house: 'context-1675', photos: ['commons:Ledererhof 9 Ansicht 1.JPG', 'commons:Ledererhof 9 Ansicht 2.jpg', 'commons:Ledererhof9.jpg'], shop: -1, open: true, bare: [1, 2, 3, 4], top: 14.6, base: Y9, wall: Y9, trim: W9, sashes: 'sash#c9c8c1',
  lines: [{ edges: [1], at: A9.at, rows: { 1: { w: 0.95 }, 2: { w: 0.95, bays: { 2: null } }, 3: { w: 0.95, bays: { 2: null } } } }, { edges: [2], at: M9.at }, { edges: [3], at: R9.at }, { edges: [4], at: B9.at }],
  rows: [NONE, { y: [4.0, 7.75], w: 1.1, lo: 4.72, hi: 7.0, frame: 0.12, head: 'none', sill: true, sash: [2, 4] }, { y: [7.75, 11.1], w: 1.1, lo: 8.85, hi: 10.6, frame: 0.12, head: 'none', sill: true, sash: [2, 3] }, { y: [11.1, 14.6], w: 1.05, lo: 12.1, hi: 13.4, frame: 0.12, head: 'none', sill: true, sash: [2, 2] }],
  members: [
    A9.put('dgNineSide'), M9.put('dgNine'), R9.put('dgNineBack'), B9.put('dgNineRear'), { is: 'belt', line: [1], y: [3.95, 4.32], d: 0.16 }, { is: 'cornice', y: [13.75, 14.6], d: 0.62, under: 'none', roof: CAP },
    { is: 'sign', line: 1, at: M9.on(0.2), y: 3.05, sign: { w: 0.75, h: 0.75, gap: 0.3, s: ['BREZEL', 'GWÖLB'], m: '#23424a', ink: '#c9bd97', shape: 'oval', rim: true, fill: 0.75 } },
  ],
};

export const fronts: FrontPlan[] = [N3, L9, ...two.fronts];
