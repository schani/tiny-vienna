import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { mask, palmette } from '../heroes/ringOrnament';
import { face, gate, lid, rears, turn, urn } from './arkaden/block';
import { balcony, belt, cornice, post, row, segment, shield, type Bay } from './arkaden/house';
import { bevel, clearStamps, stamp } from './palais-ephrussi/kit';
import { COURTS, FACES, REAR } from './universitaetsstrasse-5/plan';
import { backs } from '../heroes/backs';
import { GLASS, oriel, portal, ROUGH, SASH, TRIM, WALL } from './universitaetsstrasse-5/oriel';

/**
 * Universitätsstraße 5, tenement palace at the corner of the Ebendorferstraße, with a bay window on atlantes and a portal between banded columns.
 * Steps of the fronts, eaves, roofs: city survey and building model (data.wien.gv.at). Northern front after "Wien 09 Universitätsstraße 005"
 * on Wikimedia Commons and street pictures of 2017 and 2021 (KartaView 153852779, Panoramax 0ba03962 and f726114c), cameras fitted to the survey;
 * the western front is seen only from the side there: its axes are counted from the dormers and its members follow the northern ones.
 */
const NE: Pt2 = [-833.6, -882.9];
const NW: Pt2 = [-859.28, -888.33];
const SW: Pt2 = [-867.45, -847.04];
const LN = Math.hypot(NW[0] - NE[0], NW[1] - NE[1]);
const LW = Math.hypot(SW[0] - NW[0], SW[1] - NW[1]);
const LS = Math.hypot(-841.67 - SW[0], -842.14 - SW[1]);
const SHEET = 'seam#c4b8a2';
const LEAD = 'metal#8d9490';
const EAVE = 24.5;
const base = { trim: TRIM, sash: SASH, glass: GLASS, wall: WALL };

/** corner strip of blocks cut to points, long and short in turn */
function points(p: Part, x: number, side: 1 | -1, y0: number, y1: number, w = 1.0): void {
  const n = Math.round((y1 - y0) / 0.44);
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const l = i % 2 ? w : w * 0.76; const [a, b] = side > 0 ? [x, x + l] : [x - l, x]; bevel(p, TRIM, [[a, y0 + i * h + 0.012], [b, y0 + i * h + 0.012], [b, y0 + (i + 1) * h - 0.012], [a, y0 + (i + 1) * h - 0.012]], 0, 0.15, 0.17); }
}

/** banded ground storey with square windows and cellar lights, bossed storey over it; `free` leaves an opening for the portal or the shop */
function low(p: Part, l: number, xs: number[], o: { door?: number; shop?: number } = {}): void {
  const { shop } = o;
  const hole = shop === undefined ? [] : [{ x: shop, w: 3.7, lo: 0.1, hi: 2.75 }];
  if (shop === undefined) p.box('#cfc2aa', 0, l, 0.1, 1.05, 0, 0.12); else for (const [a, b] of [[0, shop - 1.85], [shop + 1.85, l]]) p.box('#cfc2aa', a, b, 0.1, 1.05, 0, 0.12);
  row(p, 0, l, { ...base, rough: ROUGH, face: 'rough', course: 0.31, len: 2.4, y0: hole.length ? 0.1 : 1.05, y1: 2.75, lo: 1.3, hi: 2.45, frame: 0.08, sill: false, bays: [...xs.map((x, i): Bay => ({ x, w: 0.95, lo: i === o.door ? 1.05 : 1.3 })), ...hole.map((h): Bay => ({ x: h.x, w: h.w, lo: 0.1, hi: 2.75, open: true }))] });
  xs.forEach((x, i) => { if (i === o.door) { p.box('#7a6a58', x - 0.55, x + 0.55, 0.12, 2.42, 0, 0.13); p.detail(0.05, () => { for (const [a, b] of [[0.3, 1.1], [1.25, 2.25]]) p.box('#8a7965', x - 0.4, x + 0.4, a, b, 0.13, 0.16); }); return; } p.box('#2a2d2e', x - 0.38, x + 0.38, 0.42, 0.85, 0.1, 0.13); p.detail(0.04, () => { for (let k = -3; k <= 3; k++) p.box('#565a5a', x + k * 0.1 - 0.01, x + k * 0.1 + 0.01, 0.42, 0.85, 0.12, 0.145); for (let k = -3; k <= 3; k++) p.box('#3c3f40', x + k * 0.13 - 0.01, x + k * 0.13 + 0.01, 1.3, 2.45, -0.08, -0.06); }); });
  belt(p, TRIM, 0, l, 2.7, 3.0, 0.16);
  row(p, 0, l, { ...base, rough: ROUGH, face: 'rough', course: 0.44, len: 1.1, y0: 3.0, y1: 7.05, lo: 3.95, hi: 6.35, frame: 0.18, bays: [...xs.map((x): Bay => ({ x, w: 1.0 })), ...(shop === undefined ? [] : [{ x: shop, w: 1.2 }, { x: shop - 1.5, w: 0.62, bare: true }, { x: shop + 1.5, w: 0.62, bare: true }])] });
  for (const x of xs) {
    p.box(TRIM, x - 0.72, x + 0.72, 3.05, 3.78, 0, 0.09); p.detail(0.05, () => p.box(WALL, x - 0.58, x + 0.58, 3.18, 3.66, 0.09, 0.11));
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.box(TRIM, x + s * 0.68 - 0.17, x + s * 0.68 + 0.17, 4.02 + k * 0.6, 4.3 + k * 0.6, 0, 0.16);
    stamp(p, 'low key', x, 6.3, 0, (q) => { q.prism(TRIM, [[-0.17, 0], [0.17, 0], [0.24, 0.68], [-0.24, 0.68]], 0, 0.24); q.detail(0.07, () => mask(q, TRIM, 0, 0.34, 0.22, 0.42)); for (const s of [-1, 1]) q.prism(TRIM, s > 0 ? [[0.22, 0], [0.62, 0], [0.7, 0.55], [0.29, 0.55]] : [[-0.62, 0], [-0.22, 0], [-0.29, 0.55], [-0.7, 0.55]], 0, 0.13); });
  }
}

/** cornice below the main floor on small consoles */
const middle = (p: Part, l: number): void => { p.box(WALL, 0, l, 7.0, 7.6, 0, 0.03); p.run([[0, 0], [l, 0]], [[0, 6.95], [0.08, 7.0], [0.08, 7.14]], TRIM); const n = Math.round(l / 0.62); for (let i = 0; i < n; i++) stamp(p, 'mid', ((i + 0.5) * l) / n, 7.2, 0, (q) => { q.prism(TRIM, [[-0.11, 0.05], [0.11, 0.05], [0.11, 0.42], [-0.11, 0.42]], 0, 0.3); q.detail(0.07, () => q.ball(TRIM, [0, 0.08, 0.14], [0.1, 0.09, 0.1], 6)); }); p.run([[0, 0], [l, 0]], [[0, 7.6], [0.36, 7.62], [0.36, 7.8], [0.46, 7.9], [0.56, 8.02], [0.56, 8.14], [0, 8.2]], TRIM); };

/** the three storeys above; main floor between columns under segment gables, next one under straight gables, top one under slabs on consoles */
function high(p: Part, l: number, xs: number[], o: { plain?: number[]; rich?: boolean } = {}): void {
  const bays = (w: number): Bay[] => xs.map((x) => ({ x, w }));
  const g = { ...base, face: 'joints' as const, rough: '#b39d7c', course: 0.46, len: 1.5 };
  middle(p, l);
  row(p, 0, l, { ...g, y0: 8.16, y1: 13.6, lo: 9.1, hi: 11.85, frame: 0.12, sill: false, apron: 'balusters', bays: bays(1.05) });
  for (const x of xs) {
    for (const s of [-1, 1]) stamp(p, 'main column', x + s * 0.88, 8.2, 0, (q) => { q.box(TRIM, -0.2, 0.2, 0, 0.82, 0, 0.36); q.box(TRIM, -0.23, 0.23, 0.76, 0.86, 0, 0.4); q.box(TRIM, -0.15, 0.15, 0.86, 3.75, 0, 0.07); q.column(TRIM, 0, 0.19, 0.86, 3.75, 0.135, 12, 0.32); q.detail(0.07, () => { palmette(q, TRIM, 0, 3.47, 0.3, 0.26, 0.24, 0.05, 5); for (const e of [-1, 1]) q.arc(TRIM, e * 0.14, 3.66, 0.01, 0.07, 0.24, 0.37, 0, Math.PI * 2, 8); }); });
    p.box(TRIM, x - 1.1, x + 1.1, 11.95, 12.32, 0, 0.36); p.detail(0.06, () => palmette(p, TRIM, x, 11.98, 0.36, 0.9, 0.28, 0.05, 9));
    if (o.rich) { p.run([[x - 1.12, 0], [x + 1.12, 0]], [[0.36, 12.3], [0.5, 12.42], [0.56, 12.54], [0.56, 12.62], [0, 12.66]], TRIM); p.prism(TRIM, [[x - 1.25, 12.62], [x + 1.25, 12.62], [x, 13.32]], 0, 0.3); for (const s of [-1, 1]) { const q: Pt2[] = [[x + s * 1.28, 12.6], [x + s * 1.28, 12.72], [x, 13.46], [x, 13.32]]; p.prism(TRIM, s > 0 ? q : q.reverse(), 0, 0.56); } shield(p, TRIM, x, 12.86, 0.3, 0.8, 0.36); } else segment(p, TRIM, x, 12.3, 1.2, 0.56, 0.52);
  }
  belt(p, TRIM, 0, l, 13.55, 13.92, 0.22);
  row(p, 0, l, { ...g, y0: 13.85, y1: 18.45, lo: 14.1, hi: 16.6, frame: 0.16, head: 'gable', frieze: 0.3, gable: 0.52, out: 0.42, bays: bays(1.0) });
  for (const x of xs) for (const s of [-1, 1]) post(p, TRIM, x + s * 0.8, 0.24, 14.0, 16.75, false);
  belt(p, TRIM, 0, l, 18.4, 18.76, 0.24);
  row(p, 0, l, { ...g, y0: 18.7, y1: 22.4, lo: 18.86, hi: 20.9, frame: 0.16, sill: false, bays: bays(1.0) });
  for (const x of xs) stamp(p, 'top hood', x, 21.06, 0, (q) => {
    q.box(TRIM, -0.72, 0.72, 0, 0.5, 0, 0.05); shield(q, TRIM, 0, 0.26, 0.05, 0.72, 0.4);
    for (const s of [-1, 1]) q.prism(TRIM, [[s * 0.72 - 0.1, -0.1], [s * 0.72 + 0.1, -0.1], [s * 0.72 + 0.12, 0.5], [s * 0.72 - 0.12, 0.5]], 0, 0.24);
    q.run([[-0.9, 0], [0.9, 0]], [[0, 0.48], [0.26, 0.5], [0.3, 0.62], [0.42, 0.74], [0.42, 0.82], [0, 0.88]], TRIM); q.detail(0.1, () => { palmette(q, TRIM, 0, 0.84, 0.16, 0.7, 0.34, 0.08, 7); });
  });
  // frieze with panels, deep eaves on paired consoles
  p.run([[0, 0], [l, 0]], [[0, 22.1], [0.06, 22.14], [0.06, 22.26], [0.12, 22.34], [0, 22.38]], TRIM);
  cornice(p, TRIM, 0, l, 22.55, EAVE, 1.15, 1.05);
}

/** low box of a dormer with one broad window */
const boxy = (p: Part, x: number): void => stamp(p, 'boxy dormer', x, EAVE, -0.5, (q) => { q.box('#cbbda4', -0.85, 0.85, 0, 2.15, -1.2, 0); q.box('#d9ccb3', -0.95, 0.95, 2.1, 2.24, -1.3, 0.12, true); q.pane({ x: 0, w: 1.25, lo: 0.4, hi: 1.95 }, 0.02, '#7b5a48', 2, 0, 0.07, GLASS); for (const s of [-1, 1]) q.box('#d9ccb3', s * 0.74 - 0.09, s * 0.74 + 0.09, 0.3, 2.1, 0, 0.09); q.box('#d9ccb3', -0.85, 0.85, 0.26, 0.4, 0, 0.12); });

function north(p: Part): void {
  const [n0, n1] = [6.35, 18.4];
  // portal axis with paired windows
  face(p, NE, NW, 0, n0, 0.24, (q, l) => {
    const c = 3.3; const xs = [c - 1.13, c + 1.13];
    const g = { ...base, face: 'joints' as const, rough: '#b39d7c', course: 0.46, len: 1.5 };
    q.wall(ROUGH, 0, l, 0.1, 8.2, [{ x: c, w: 2.44, lo: 0.1, hi: 5.4 }], 0, 0.3);
    row(q, 0, c - 2.6, { ...g, face: 'rough', rough: ROUGH, course: 0.44, y0: 0.6, y1: 7.0, lo: 0, hi: 0, bays: [] }); row(q, c + 2.6, l, { ...g, face: 'rough', rough: ROUGH, course: 0.44, y0: 0.6, y1: 7.0, lo: 0, hi: 0, bays: [] });
    const m = new Part(); portal(m, (t) => gate(t, 0, 2.4, 0.1, 5.3, 0.04, '#4b4238', '#5d5246')); q.add(m, c, 0, 0);
    row(q, 0, l, { ...g, y0: 8.16, y1: 13.2, lo: 9.15, hi: 11.9, frame: 0.22, bays: xs.map((x) => ({ x, w: 1.15 })) });
    for (const x of [c - 2.2, c, c + 2.2]) stamp(q, 'portal upper column', x, 8.3, 0, (t) => { t.box(TRIM, -0.26, 0.26, 0, 0.85, 0, 0.62); t.column(TRIM, 0, 0.34, 0.85, 4.1, 0.2, 16, 0.44); t.detail(0.07, () => palmette(t, TRIM, 0, 3.7, 0.5, 0.36, 0.34, 0.06, 5)); t.box(TRIM, -0.3, 0.3, 4.1, 4.3, 0, 0.66); });
    for (const s of [-1, 1]) urn(q, '#b9b19d', c + s * 1.55, 8.35, 0.62, 1.3);
    q.box(TRIM, c - 2.55, c + 2.55, 12.55, 12.95, 0, 0.62, true);
    balcony(q, { x0: c - 2.6, x1: c + 2.6, y: 13.3, d: 1.15, m: TRIM, rail: 'stone', h: 0.85, at: [c - 2.2, c - 0.75, c + 0.75, c + 2.2], drop: 0.42 });
    // interlaced parapet between its posts
    q.detail(0.08, () => { for (let i = 0; i < 10; i++) { const x = c - 2.2 + i * 0.44; for (const [a, b] of [[0.12, 0.72], [0.72, 0.12]]) q.limb(TRIM, [x, 13.3 + a, 1.12], [x + 0.44, 13.3 + b, 1.12], 0.035, 0.035, 5); } });
    row(q, 0, l, { ...g, y0: 13.2, y1: 18.45, lo: 14.1, hi: 16.7, frame: 0.18, bays: xs.map((x) => ({ x, w: 1.1 })) });
    for (const x of [c - 2.2, c, c + 2.2]) post(q, TRIM, x, 0.36, 13.4, 16.85, false);
    q.box(TRIM, c - 2.5, c + 2.5, 16.85, 17.3, 0, 0.3); q.run([[c - 2.55, 0], [c + 2.55, 0]], [[0.3, 17.26], [0.44, 17.36], [0.6, 17.5], [0.6, 17.6], [0, 17.64]], TRIM); q.prism(TRIM, [[c - 2.6, 17.6], [c + 2.6, 17.6], [c, 18.62]], 0, 0.28);
    for (const s of [-1, 1]) { const o: Pt2[] = [[c + s * 2.7, 17.58], [c + s * 2.7, 17.72], [c, 18.8], [c, 18.64]]; q.prism(TRIM, s > 0 ? o : o.reverse(), 0, 0.62); } shield(q, TRIM, c, 17.98, 0.28, 1.3, 0.62);
    // same top storey as over the other axes, on the axes of the pair
    const top = new Part(); topStorey(top, l, xs); q.add(top, 0, 0, 0);
  });
  face(p, NE, NW, n0, n1, 0.24, (q, l) => {
    const xs = [7.4, 10.4, 13.4, 16.4].map((x) => x - n0 + 0.15);
    low(q, l, xs, { door: 0 }); high(q, l, xs);
    balcony(q, { x0: 0.15, x1: l - 0.1, y: 8.24, d: 1.25, m: TRIM, rail: 'stone', h: 0.85, step: 1.5, drop: 0.95 });
  });
  face(p, NE, NW, n1, LN, 0, (q, l) => {
    const c = l / 2 + 0.25;
    low(q, l, [], { shop: c }); high(q, l, []); crown(q, l, c);
    for (const [y0, y1] of [[0.12, 2.68], [3.02, 6.9], [8.24, 13.5], [13.95, 18.36], [18.8, 22.1]]) { points(q, 0.02, 1, y0, y1); points(q, l - 0.02, -1, y0, y1); }
    const m = new Part(); oriel(m); q.add(m, c, 0, 0.02);
    shop(q, c);
  });
  turn(p, NE, NW, n1, -0.01, 0.26, 0.1, EAVE, WALL);
  p.on(NE, NW, (q) => { for (const x of [1.7, 4.2, 6.6, 9.0, 11.4, 13.9, 16.4, 21.9]) boxy(q, x); });
}

/** window of the top storey over the bay */
function crown(p: Part, _l: number, x: number): void {
  p.flat('#3a3f3f', x - 0.52, x + 0.52, 18.86, 20.9, 0.012); p.pane({ x, w: 1.04, lo: 18.86, hi: 20.9 }, 0.02, SASH, 2, 0, 0.07, GLASS); p.surround(TRIM, { x, w: 1.04, lo: 18.86, hi: 20.9 }, 0, 0.18, 0.12, 0);
  p.box(TRIM, x - 0.72, x + 0.72, 21.06, 21.56, 0, 0.05); shield(p, TRIM, x, 21.32, 0.05, 0.72, 0.4); for (const s of [-1, 1]) p.box(TRIM, x + s * 0.72 - 0.1, x + s * 0.72 + 0.1, 20.96, 21.56, 0, 0.24);
  p.run([[x - 0.9, 0], [x + 0.9, 0]], [[0, 21.54], [0.26, 21.56], [0.3, 21.68], [0.42, 21.8], [0.42, 21.88], [0, 21.94]], TRIM); p.detail(0.1, () => palmette(p, TRIM, x, 21.9, 0.16, 0.7, 0.34, 0.08, 7));
}
/** only the storey under the eaves */
function topStorey(p: Part, l: number, xs: number[]): void {
  row(p, 0, l, { ...base, face: 'joints', rough: '#b39d7c', course: 0.46, len: 1.5, y0: 18.7, y1: 22.4, lo: 18.86, hi: 20.9, frame: 0.16, sill: false, bays: xs.map((x) => ({ x, w: 1.0 })) });
  belt(p, TRIM, 0, l, 18.4, 18.76, 0.24);
  for (const x of xs) { p.box(TRIM, x - 0.72, x + 0.72, 21.06, 21.56, 0, 0.05); shield(p, TRIM, x, 21.32, 0.05, 0.72, 0.4); for (const s of [-1, 1]) p.box(TRIM, x + s * 0.72 - 0.1, x + s * 0.72 + 0.1, 20.96, 21.56, 0, 0.24); p.run([[x - 0.9, 0], [x + 0.9, 0]], [[0, 21.54], [0.26, 21.56], [0.3, 21.68], [0.42, 21.8], [0.42, 21.88], [0, 21.94]], TRIM); p.detail(0.1, () => palmette(p, TRIM, x, 21.9, 0.16, 0.7, 0.34, 0.08, 7)); }
  p.run([[0, 0], [l, 0]], [[0, 22.1], [0.06, 22.14], [0.06, 22.26], [0.12, 22.34], [0, 22.38]], TRIM); cornice(p, TRIM, 0, l, 22.55, EAVE, 1.15, 1.05);
}

/** glazed shop door of today below the bay, in a frame of grey metal */
function shop(p: Part, x: number): void {
  const grey = 'metal#a3a7a4';
  p.box('#d3cab6', x - 1.95, x + 1.95, 2.62, 3.12, 0, 0.3); for (const s of [-1, 1]) p.box('#d3cab6', x + s * 1.8 - 0.16, x + s * 1.8 + 0.16, 0.1, 2.65, 0, 0.26);
  for (const [a, b] of [[-1.62, -0.5], [-0.5, 0.5], [0.5, 1.62]]) p.pane({ x: x + (a + b) / 2, w: b - a, lo: 0.22, hi: 2.62 }, -0.2, grey, 1, 1, 0.08, '#3d4c50');
  p.box(grey, x - 1.62, x + 1.62, 2.05, 2.15, -0.2, -0.1); p.box('#b8ae9a', x - 1.65, x + 1.65, 0.05, 0.22, -0.4, 0.3, true);
}

function west(p: Part): void {
  const cuts = [0, 13.0, 29.4, LW];
  for (let i = 0; i < 3; i++) face(p, NW, SW, cuts[i], cuts[i + 1], i === 1 ? -0.35 : 0, (q, l) => {
    const n = i === 1 ? 5 : 4;
    const [a, b] = [i === 1 ? 2.05 : 1.95, i === 1 ? l - 2.05 : l - 1.95];
    const xs = Array.from({ length: n }, (_, k) => a + ((b - a) * k) / (n - 1));
    low(q, l, xs); high(q, l, xs, { rich: i === 1 });
    for (const [y0, y1] of [[1.1, 2.68], [3.02, 6.9], [8.24, 13.5], [13.95, 18.36], [18.8, 22.1]]) { points(q, 0.02, 1, y0, y1, 0.8); points(q, l - 0.02, -1, y0, y1, 0.8); }
    if (i === 1) { const [u, v] = [xs[1] - 1.45, xs[3] + 1.45]; balcony(q, { x0: u, x1: v, y: 8.24, d: 1.35, m: TRIM, rail: 'stone', h: 0.85, at: xs.slice(1, 4).flatMap((x) => [x - 0.9, x + 0.9]), drop: 1.5 }); balcony(q, { x0: u, x1: v, y: 13.95, d: 1.2, m: TRIM, rail: 'stone', h: 0.85, at: xs.slice(1, 4).flatMap((x) => [x - 0.9, x + 0.9]), drop: 0.7 }); }
  });
  for (const x of cuts.slice(1, 3)) turn(p, NW, SW, x, -0.36, 0.01, 0.1, EAVE, WALL);
  p.on(NW, SW, (q) => { for (let i = 0; i < 14; i++) boxy(q, 2.9 + 2.78 * i); });
}

/** mitres of the mouldings where both fronts meet */
function corner(p: Part): void {
  const at = (a: Pt2, b: Pt2, s: number): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l]; };
  const path = [at(NE, NW, LN - 0.03), NW, at(NW, SW, 0.03)];
  const bar = (y0: number, y1: number, d: number): Pt2[] => { const h = y1 - y0; return [[0, y0], [d * 0.3, y0], [d * 0.34, y0 + h * 0.3], [d * 0.5, y0 + h * 0.36], [d * 0.8, y0 + h * 0.62], [d, y0 + h * 0.68], [d, y0 + h * 0.9], [d * 0.92, y0 + h * 0.94], [0, y1]]; };
  for (const prof of [bar(2.7, 3.0, 0.16), bar(13.55, 13.92, 0.22), bar(18.4, 18.76, 0.24), [[0, 7.6], [0.36, 7.62], [0.36, 7.8], [0.46, 7.9], [0.56, 8.02], [0.56, 8.14], [0, 8.2]], [[0, EAVE - 0.54], [0.92, EAVE - 0.54], [0.92, EAVE - 0.32], [0.99, EAVE - 0.28], [1.15, EAVE - 0.1], [1.15, EAVE], [0, EAVE + 0.05]], [[1.13, EAVE - 0.02], [1.2, EAVE], [1.2, EAVE + 0.05], [1.05, EAVE + 0.06]]] as Pt2[][]) p.run(path, prof, TRIM);
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  north(p);
  west(p);
  // the eaves of both fronts meet in a block over the corner
  lid(p, FACES, 24.4, SHEET, LEAD, '#cbbda4', [[NE, NW, SW], ...COURTS]);
  corner(p);
  // party walls follow the roof
  const party = (a: Pt2, b: Pt2, flip: boolean, tail: Pt2[]) => p.on(a, b, (q, l) => { const o: Pt2[] = [[0, 0], [l, 0], ...tail.map(([x, y]): Pt2 => [l - x, y]), [7.6, 29.1], [1.4, 26.95], [1.38, EAVE], [0, EAVE]]; q.prism('#cfc0a6', flip ? o.map(([x, y]): Pt2 => [l - x, y]).reverse() : o, -0.3, 0); });
  party([-837.25, -864.56], NE, true, [[0, 26.9], [2.3, 27.4]]); party(SW, [-841.67, -842.14], false, [[0, 26.02], [LS - 7.9, 26.02]]);
  rears(p, REAR.slice(1).filter((r) => r[2] !== -833.6), [[1.6, 3.4], [4.2, 6.4], [9.2, 11.6], [14.1, 16.4], [18.9, 20.8]], '#d3c6b0', '#c6b89f', '#6f5546');
  for (const c of COURTS) p.volume(c, 0, 0.24, '#a29c90', null);
  const group = new THREE.Group();
  group.name = 'universitaetsstrasse-5';
  group.add(...backs(meshes(p, data, 'context-1318')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
