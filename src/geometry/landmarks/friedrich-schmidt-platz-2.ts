import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { palmette } from '../heroes/ringOrnament';
import { cheek, face, gate, lid, rears, turn } from './arkaden/block';
import { arches, balcony, belt, cornice, post, row, segment, shield, type Bay } from './arkaden/house';
import { paving, pier, walk, GREY, type Stone } from './arkaden/passage';
import { cupola } from './arkaden/roofs';
import { bevel, blocks, bracket, clearStamps, stamp } from './palais-ephrussi/kit';
import { backs } from '../heroes/backs';
import { COURTS, FACES, NORTH, REAR } from './friedrich-schmidt-platz-2/plan';

/**
 * Friedrich-Schmidt-Platz 2 (Amerika Haus), arcade house of 1882 at the south-western corner of the City Hall.
 * Piers, walls, eaves, turrets: city survey and building model (data.wien.gv.at). Western front and north-western corner after a street
 * photograph of 2024 (KartaView 2077532073) and "Wien 01 Friedrich-Schmidt-Platz a" on Wikimedia Commons; the axes over the four arches
 * and the eastern front follow the same order.
 */
const NE: Pt2 = [-1038.3, -440.85];
const NW: Pt2 = [-1072.0, -447.45];
const ES: Pt2 = [-1044.05, -412.4];
const WS: Pt2 = [-1076.1, -418.6];
const WALL = '#ded8ca';
const TRIM = '#e0dacc';
const LOW = '#cec5b3';
const ROUGH = '#cbc1ad';
const CUT = '#b7ae9d';
const SASH = '#b9c4c0';
const SLATE = 'slate#5b5654';
const LEAD = 'metal#7f888b';
const SPRING = 4.95;
const L = Math.hypot(NW[0] - NE[0], NW[1] - NE[1]);
const STONE: Stone = { rough: '#cdc3af', smooth: '#d6cebd', trim: '#dad3c3', wood: '#463a31', course: 0.52 };
const base = { trim: TRIM, sash: SASH, glass: '#46585c' };
const TOP = 27.0;

/** strip of long and short blocks swollen like pillows at one edge of a front */
function pillows(p: Part, x: number, side: 1 | -1, y0: number, y1: number, m = ROUGH, w = 1.25, d = 0.13): void {
  const n = Math.round((y1 - y0) / 0.52);
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const l = i % 2 ? w : w * 0.72; const [a, b] = side > 0 ? [x, x + l] : [x - l, x]; bevel(p, m, [[a, y0 + i * h + 0.015], [b, y0 + i * h + 0.015], [b, y0 + (i + 1) * h - 0.015], [a, y0 + (i + 1) * h - 0.015]], 0, d, 0.11); }
}

/** main cornice below, on small consoles */
const middle = (p: Part, l: number): void => { p.flat(LOW, 0, l, 12.3, 13.26, 0); p.run([[0, 0], [l, 0]], [[0, 12.35], [0.08, 12.4], [0.08, 12.5]], TRIM); const n = Math.round(l / 0.55); for (let i = 0; i < n; i++) stamp(p, 'mid console', ((i + 0.5) * l) / n, 12.45, 0, (q) => bracket(q, TRIM, 0, 0, 0.42, 0, 0.4, 0.24)); p.box(TRIM, 0, l, 12.84, 12.92, 0, 0.42, true); p.run([[0, 0], [l, 0]], [[0.42, 12.84], [0.42, 12.95], [0.62, 13.12], [0.62, 13.2], [0, 13.26]], TRIM); };

/** storeys above the belt; windows of the main floor stand between columns under segment gables */
function storeys(p: Part, l: number, xs: number[]): void {
  const bays = (w: number): Bay[] => xs.map((x) => ({ x, w }));
  belt(p, TRIM, 0, l, 8.55, 9.0, 0.26, true);
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.46, len: 1.3, y0: 8.95, y1: 12.4, lo: 9.5, hi: 11.55, frame: 0.22, head: 'key', bays: bays(1.1) });
  for (let i = 0; i + 1 < xs.length; i++) shield(p, TRIM, (xs[i] + xs[i + 1]) / 2, 11.7, 0.05, 0.5, 0.6);
  middle(p, l);
  const g = { ...base, wall: WALL, face: 'joints' as const, rough: '#c3bcac', course: 0.44 };
  row(p, 0, l, { ...g, y0: 13.2, y1: 18.0, lo: 14.0, hi: 16.15, frame: 0.12, sill: false, apron: 'balusters', bays: bays(1.05) });
  for (const x of xs) {
    for (const s of [-1, 1]) stamp(p, 'gable column', x + s * 0.86, 13.22, 0, (q) => { q.box(TRIM, -0.2, 0.2, 0, 0.75, 0, 0.36); q.column(TRIM, 0, 0.17, 0.75, 3.15, 0.14, 12, 0.32); q.detail(0.08, () => { q.lathe(TRIM, [[0.15, 1.5], [0.18, 1.53], [0.18, 1.6], [0.15, 1.63]], 0, 0.17, 10); palmette(q, TRIM, 0, 2.86, 0.3, 0.28, 0.26, 0.05, 5); }); q.box(TRIM, -0.2, 0.2, 3.15, 3.4, 0, 0.36); });
    p.box(TRIM, x - 1.05, x + 1.05, 16.4, 16.72, 0, 0.3);
    segment(p, TRIM, x, 16.7, 1.22, 0.55, 0.44);
  }
  row(p, 0, l, { ...g, y0: 18.0, y1: 22.0, lo: 18.45, hi: 20.35, frame: 0.2, head: 'gable', frieze: 0.24, gable: 0.4, out: 0.36, bays: xs.map((x, i) => ({ x, w: 1.0, head: i % 2 ? 'gable' : 'broken' })) });
  belt(p, TRIM, 0, l, 21.95, 22.4, 0.24);
  row(p, 0, l, { ...g, face: 'plain', y0: 22.3, y1: 25.1, lo: 22.7, hi: 24.35, frame: 0.14, bays: bays(0.95) });
  for (let i = 0; i + 1 < xs.length; i++) { const x = (xs[i] + xs[i + 1]) / 2; const w = Math.min(0.62, (xs[i + 1] - xs[i]) / 2 - 0.85); if (w > 0.2) p.box(TRIM, x - w, x + w, 22.75, 24.3, 0, 0.05); }
  cornice(p, TRIM, 0, l, 25.0, TOP, 1.05, 0.66);
}

/** corner bay with one axis: pillow strips on both edges, stone balcony on consoles, columns with trophies beside the window */
function corner(p: Part, l: number, x: number): void {
  belt(p, TRIM, 0, l, 8.55, 9.0, 0.28, true);
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.5, len: 1.4, y0: 8.95, y1: 12.4, lo: 9.5, hi: 11.75, frame: 0.26, bays: [{ x, w: 1.25 }] });
  middle(p, l);
  const g = { ...base, wall: WALL, face: 'joints' as const, rough: '#c3bcac', course: 0.44 };
  row(p, 0, l, { ...g, y0: 13.2, y1: 18.0, lo: 13.35, hi: 16.15, frame: 0.12, sill: false, bays: [{ x, w: 1.35 }] });
  balcony(p, { x0: x - 1.95, x1: x + 1.95, y: 13.3, d: 1.35, m: TRIM, rail: 'stone', h: 0.92, at: [x - 1.5, x + 1.5], drop: 1.55 });
  for (const s of [-1, 1]) { stamp(p, 'corner order', x + s * 1.12, 13.3, 0, (q) => { q.box(TRIM, -0.26, 0.26, 0, 0.9, 0, 0.5); q.column(TRIM, 0, 0.24, 0.9, 3.05, 0.18, 14, 0.4); q.detail(0.08, () => palmette(q, TRIM, 0, 2.68, 0.42, 0.34, 0.32, 0.05, 5)); q.box(TRIM, -0.26, 0.26, 3.05, 3.45, 0, 0.5); }); shield(p, TRIM, x + s * 1.65, 17.0, 0.05, 0.6, 1.0); }
  segment(p, TRIM, x, 16.72, 1.6, 0.72, 0.6);
  row(p, 0, l, { ...g, y0: 18.0, y1: 22.0, lo: 18.45, hi: 20.5, frame: 0.24, head: 'crest', frieze: 0.24, gable: 0.6, out: 0.42, columns: true, bays: [{ x, w: 1.2 }] });
  belt(p, TRIM, 0, l, 21.95, 22.4, 0.24);
  row(p, 0, l, { ...g, face: 'plain', y0: 22.3, y1: 25.1, lo: 22.7, hi: 24.35, frame: 0.18, bays: [{ x, w: 1.2 }] });
  for (const [e, s] of [[0.02, 1], [l - 0.02, -1]] as const) { pillows(p, e, s, 9.05, 12.35); pillows(p, e, s, 13.3, 21.9, TRIM, 0.95, 0.09); pillows(p, e, s, 22.45, 24.95, TRIM, 0.95, 0.09); }
  cornice(p, TRIM, 0, l, 25.0, TOP, 1.1, 0.62);
}

/** stone dormer with scrolls and a crowning shell */
const lucarne = (p: Part, x: number, w: number): void => stamp(p, `lucarne${w}`, x, TOP, -0.35, (q) => {
  const h = w / 2;
  q.box(TRIM, -h, h, -0.2, 2.5, -2.6, 0); q.pane({ x: 0, w: w * 0.5, lo: 0.6, hi: 2.0 }, 0.02, SASH, 2, 0, 0.06, '#46585c');
  for (const s of [-1, 1]) { q.pilaster(TRIM, s * h * 0.78, 0.24, 0.2, 2.2, 0, 0.14); q.arc(TRIM, s * (h + 0.16), 0.5, 0.06, 0.32, -0.4, 0.06, 0, Math.PI * 2, 12); }
  q.run([[-h - 0.05, 0], [h + 0.05, 0]], [[0, 2.2], [0.14, 2.24], [0.3, 2.42], [0.3, 2.52], [0, 2.56]], TRIM);
  q.prism(TRIM, [[-h * 0.8, 2.5], [h * 0.8, 2.5], [h * 0.42, 3.25], [-h * 0.42, 3.25]], -0.5, 0.12); shield(q, TRIM, 0, 2.9, 0.13, h, 0.62);
  q.box(TRIM, -h * 0.55, h * 0.55, 3.22, 3.34, -0.5, 0.22); q.detail(0.08, () => palmette(q, TRIM, 0, 3.32, 0.02, h * 0.9, 0.55, 0.12, 7));
});

/** cross roof over the middle, ten metres broad, with a three-light stone gable before it */
function gable(p: Part, x: number): void {
  p.prism(SLATE, [[x - 5.05, 26.9], [x + 5.05, 26.9], [x + 0.05, 33.75], [x - 0.05, 33.75]], -0.35, -0.02);
  for (const s of [-1, 1]) p.limb(LEAD, [x + s * 5.1, 27.0, 0], [x, 33.85, 0], 0.13, 0.13, 6);
  stamp(p, 'middle gable', x, TOP, 0.02, (q) => {
    q.box(TRIM, -2.5, 2.5, -0.1, 3.2, -0.6, 0.3);
    for (const c of [-1.5, 0, 1.5]) q.pane({ x: c, w: 0.95, lo: 0.75, hi: 2.45 }, 0.32, SASH, 2, 0, 0.06, '#46585c');
    for (const c of [-2.25, -0.75, 0.75, 2.25]) { q.box(TRIM, c - 0.2, c + 0.2, -0.1, 0.65, 0.3, 0.68); q.column(TRIM, c, 0.48, 0.65, 2.7, 0.14, 12, 0.3); }
    q.run([[-2.55, 0.3], [2.55, 0.3]], [[0, 2.7], [0.36, 2.74], [0.4, 2.94], [0.54, 3.08], [0.54, 3.18], [0, 3.22]], TRIM);
    for (const s of [-1, 1]) { q.arc(TRIM, s * 2.72, 0.55, 0.08, 0.42, -0.2, 0.34, 0, Math.PI * 2, 14); q.arc(TRIM, s * 1.55, 3.62, 0.07, 0.36, -0.2, 0.34, 0, Math.PI * 2, 14); }
    q.box(TRIM, -1.3, 1.3, 3.18, 4.5, -0.6, 0.32); shield(q, TRIM, 0, 3.85, 0.34, 1.7, 1.05);
    q.run([[-1.35, 0.32], [1.35, 0.32]], [[0, 4.4], [0.16, 4.46], [0.26, 4.6], [0.26, 4.68], [-0.9, 4.7]], TRIM);
    q.prism(TRIM, [[-1.3, 4.66], [1.3, 4.66], [0, 5.4]], -0.5, 0.42); q.detail(0.1, () => palmette(q, TRIM, 0, 5.2, 0.2, 0.9, 0.7, 0.14, 7));
  });
}

/** plinth, barred windows with broad keystones, barred low windows on brackets; `door` = axis of a door or −1 */
function low(p: Part, l: number, xs: number[], door: number): void {
  p.box('#c3baa8', 0, l, 0.1, 1.35, 0, 0.14);
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.5, len: 1.3, y0: 1.35, y1: 4.95, lo: 1.6, hi: 4.0, frame: 0.24, bays: xs.map((x, i) => ({ x, w: i === door ? 1.7 : 1.25, open: i === door, bare: i === door, lo: i === door ? 1.35 : 1.6 })) });
  belt(p, TRIM, 0, l, 4.75, 5.05, 0.16);
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.5, len: 1.3, y0: 5.0, y1: 8.6, lo: 5.75, hi: 7.4, frame: 0.18, head: 'slab', frieze: 0.12, out: 0.28, bays: xs.map((x) => ({ x, w: 1.05 })) });
  xs.forEach((x, i) => {
    stamp(p, 'broad key', x, 4.0, 0, (q) => { q.prism(TRIM, [[-0.2, 0], [0.2, 0], [0.3, 0.72], [-0.3, 0.72]], 0, 0.26); for (const s of [-1, 1]) q.prism(TRIM, s > 0 ? [[0.28, 0.1], [0.72, 0.1], [0.86, 0.62], [0.36, 0.62]] : [[-0.36, 0.62], [-0.86, 0.62], [-0.72, 0.1], [-0.28, 0.1]], 0, 0.15); });
    if (i !== door) p.detail(0.04, () => { for (const [y0, y1, w] of [[1.62, 3.98, 1.2], [5.77, 7.38, 1.0]]) { for (let k = 0; k <= 7; k++) p.box('#e4dfd2', x - w / 2 + (k * w) / 7 - 0.013, x - w / 2 + (k * w) / 7 + 0.013, y0, y1, -0.1, -0.075); for (const t of [0.25, 0.75]) p.box('#e4dfd2', x - w / 2, x + w / 2, y0 + (y1 - y0) * t - 0.015, y0 + (y1 - y0) * t + 0.015, -0.11, -0.07); } });
  });
  if (door < 0) return;
  const x = xs[door];
  p.wall('#c3baa8', x - 0.851, x + 0.851, 0.1, 1.36, [{ x, w: 1.7, lo: 0.1, hi: 1.36 }], 0.145, 0.45);
  gate(p, x, 1.7, 0.1, 4.0, -0.3);
}

/** round-headed trophy under a small gable over a blind door in the broad pier of a corner */
function aedicule(p: Part, x: number): void {
  for (const s of [-1, 1]) { p.box(TRIM, x + s * 0.95 - 0.2, x + s * 0.95 + 0.2, 0.1, 4.0, 0, 0.22); bracket(p, TRIM, x + s * 0.95, 3.55, 4.25, 0.1, 0.6, 0.26); }
  p.box('#4a3e35', x - 0.75, x + 0.75, 0.1, 3.9, 0, 0.06); p.detail(0.06, () => { for (const s of [-1, 1]) for (const [a, b] of [[0.4, 1.2], [1.4, 2.6], [2.75, 3.6]]) p.box('#5a4c41', x + s * 0.37 - 0.27, x + s * 0.37 + 0.27, a, b, 0.06, 0.1); });
  p.box(TRIM, x - 1.15, x + 1.15, 3.9, 4.35, 0, 0.3); p.run([[x - 1.3, 0], [x + 1.3, 0]], [[0.3, 4.3], [0.5, 4.42], [0.66, 4.56], [0.66, 4.66], [0, 4.7]], TRIM);
  for (const s of [-1, 1]) { post(p, TRIM, x + s * 0.62, 0.24, 4.75, 6.5, false); p.arc(TRIM, x + s * 0.98, 5.05, 0.06, 0.28, 0, 0.2, 0, Math.PI * 2, 10); }
  shield(p, TRIM, x, 5.62, 0.08, 0.95, 1.35);
  p.run([[x - 0.85, 0], [x + 0.85, 0]], [[0, 6.45], [0.2, 6.5], [0.34, 6.64], [0.34, 6.72], [0, 6.74]], TRIM); p.prism(TRIM, [[x - 0.85, 6.72], [x + 0.85, 6.72], [x, 7.25]], 0, 0.2);
  for (const s of [-1, 1]) { const o: Pt2[] = [[x + s * 0.92, 6.72], [x + s * 0.92, 6.82], [x, 7.42], [x, 7.28]]; p.prism(TRIM, s > 0 ? o : o.reverse(), 0, 0.36); }
}

function fronts(p: Part): void {
  const gaps = NORTH.slice(0, -1).map((a, i) => ({ c: (a.x1 + NORTH[i + 1].x0) / 2, r: (NORTH[i + 1].x0 - a.x1) / 2 }));
  const zone = { spring: SPRING, y1: 8.6, wall: LOW, trim: TRIM, rough: ROUGH, thick: 1.0, key: 'mask' as const, keyTop: 8.4, course: 0.5, ring: 0.42 };
  const [n0, n1] = [5.72, 28.15];
  for (const [a, b, d] of [[0, n0, -0.12], [n1, L, -0.12]]) face(p, NE, NW, a, b, d, (q, l) => {
    // the pier below is one block with the wall
    q.flat(LOW, 0, l, 0.1, 8.6, 0); q.box('#c3baa8', 0, l, 0.1, 1.05, 0, 0.12);
    blocks(q, ROUGH, 0.05, l - 0.05, 1.1, 8.5, 0.52, 0, 0.06, { wins: [{ x: l / 2, w: 2.9, lo: 0, hi: 7.3 }], len: 1.4 });
    pillows(q, 0.02, 1, 1.1, 8.5); pillows(q, l - 0.02, -1, 1.1, 8.5);
    aedicule(q, l / 2); corner(q, l, l / 2);
  });
  face(p, NE, NW, n0, n1, 0.13, (q, l) => {
    const at = gaps.map(({ c, r }) => ({ x: c - n0, r }));
    arches(q, 0, l, { ...zone, at });
    storeys(q, l, at.flatMap((v) => [v.x - 1.5, v.x + 1.5]));
    // balcony over the two arches in the middle
    balcony(q, { x0: l / 2 - 5.4, x1: l / 2 + 5.4, y: 13.3, d: 1.3, m: TRIM, rail: 'stone', h: 0.92, step: 1.5, drop: 1.0 });
    for (const x of [l / 2 - 7.5, l / 2 + 7.5]) lucarne(q, x, 1.9);
    gable(q, 16.7 - n0);
  });
  for (const x of [n0, n1]) turn(p, NE, NW, x, -0.14, 0.15, 0.1, TOP, WALL);
  const seven = (l: number) => Array.from({ length: 7 }, (_, i) => 1.75 + ((l - 3.4) * i) / 6);
  const side = (a: Pt2, b: Pt2, east: boolean, d: number) => {
    const l0 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [c0, c1] = east ? [l0 - 7.15, l0 + 0.12] : [-0.12, 7.15];
    face(p, a, b, c0, c1, d, (q, l) => {
      const x = east ? l - 3.75 : 3.75;
      arches(q, 0, l, { ...zone, at: [{ x, r: 1.68 }] }); corner(q, l, east ? l - 3.65 : 3.65);
      cheek(q, LOW, ROUGH, TRIM, east ? 0 : 5.43, east ? l - 5.43 : l, SPRING);
      const pierX: Pt2 = east ? [l - 2.07, l] : [0, 2.07];
      q.box(LOW, ...pierX, 0.1, SPRING, -0.5, 0); q.box('#c3baa8', ...pierX, 0.1, 1.05, 0, 0.12); blocks(q, ROUGH, pierX[0] + 0.03, pierX[1] - 0.03, 1.1, 4.8, 0.52, 0, 0.06, { len: 1 }); belt(q, TRIM, ...pierX, 4.75, 4.97, 0.14);
      pillows(q, 0.02, 1, 5.1, 8.5); pillows(q, l - 0.02, -1, 5.1, 8.5); pillows(q, east ? l - 0.02 : 0.02, east ? -1 : 1, 1.1, 4.7);
    });
    const [e0, e1] = east ? [0, c0] : [c1, l0];
    face(p, a, b, e0, e1, d + 0.3, (q, l) => {
      const xs = seven(l);
      low(q, l, xs, east ? 2 : -1); storeys(q, l, xs);
      const [u, v] = [xs[2] - 0.6, xs[5] + 0.6];
      balcony(q, { x0: u, x1: v, y: 13.3, d: 1.2, m: TRIM, rail: 'stone', h: 0.92, step: 1.5, drop: 0.9 });
      // the balcony swells in its middle
      const c = (u + v) / 2; for (let i = 0; i < 6; i++) { const [f, g] = [i, i + 1].map((k): Pt2 => { const t = (k / 6) * Math.PI; return [c - Math.cos(t) * 1.3, 1.16 + Math.sin(t) * 0.55]; }); q.up(TRIM, [c, 13.3, 1.1], [f[0], 13.3, f[1]], [g[0], 13.3, g[1]]); q.on(f, g, (w, k) => { w.box(TRIM, 0, k, 13.02, 13.32, -0.1, 0.03); w.balustrade(TRIM, 0, k, 13.3, 0.92, -0.1, 0.25, 0.18); }); q.quad(TRIM, [c, 12.5, 0.8], [c, 12.5, 0.8], [g[0], 13.03, g[1]], [f[0], 13.03, f[1]], 0.8); }
      for (const x of [xs[1] + 0.4, (xs[3] + xs[2]) / 2 + 1.6, xs[5] + 0.2]) lucarne(q, x, 1.9);
    });
    turn(p, a, b, east ? c0 : c1, d, d + 0.32, 0.1, TOP, WALL);
  };
  side(ES, NE, true, 0.05);
  side(NW, WS, false, 0.1);
}

function passage(p: Part): void {
  p.on(NE, NW, (q) => {
    NORTH.slice(1, -1).forEach((v) => pier(q, STONE, v, SPRING));
    // the corner piers are walls towards the walk
    const ends = [NORTH[0], NORTH[4]];
    ends.forEach((v, i) => { q.on([v.x1, -1.0], [v.x0 + 0.1, -1.0], (w, k) => { w.flat(STONE.smooth, 0, k, 0.1, SPRING + 2.8, 0); for (const x of [0.5, k - 0.5]) w.pilaster(STONE.trim, x, 0.5, 0.2, SPRING, 0, 0.1); shield(w, STONE.trim, k / 2, 3.4, 0.03, 1.3, 1.8); }); const x = i ? v.x0 : v.x1; q.on(i ? [x, -1.5] : [x, 0.1], i ? [x, 0.1] : [x, -1.5], (w, k) => { w.flat(STONE.smooth, 0, k, 0.1, SPRING, 0); w.box(STONE.trim, 0, k, SPRING - 0.2, SPRING, 0, 0.08); }); });
    walk(q, { piers: NORTH, stone: STONE, paint: GREY, back: 5.35, spring: SPRING, thick: 1.0, ends: [5.7, 28.2], behind: (i) => (i === 1 ? 'door' : 'shop'), lamp: (i) => i % 2 === 1 });
    // vaults of the corner bays run on as plain barrels
    for (const [a, b, s] of [[0.9, 5.85, 0], [28.0, 33.4, 1]]) {
      const n = 12; for (let i = 0; i < n; i++) { const f = (k: number): [number, number] => { const t = (k / n) * Math.PI; return [SPRING + Math.sin(t) * 2.2, -1.0 - 4.35 * (0.5 - Math.cos(t) / 2)]; }; const [u, v] = [f(i), f(i + 1)]; q.quad(GREY.field, [a, u[0], u[1]], [b, u[0], u[1]], [b, v[0], v[1]], [a, v[0], v[1]], 0.95); q.quad(GREY.field, [b, u[0], u[1]], [a, u[0], u[1]], [a, v[0], v[1]], [b, v[0], v[1]], 0.95); }
      q.flat(STONE.smooth, s ? a : 0.9, s ? 33.4 : b, 0.1, SPRING + 0.1, -5.35); for (const x of [a + 1.3, b - 1.3]) q.pilaster(STONE.trim, x, 0.5, 0.2, SPRING, -5.35, 0.12);
    }
    paving(q, 0.3, L - 0.3, 0.1, 5.35, NORTH.slice(1, -1).map((v) => (v.x0 + v.x1) / 2), '#c9c2b4', '#8d877c');
  });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  passage(p);
  fronts(p);
  lid(p, FACES, 26.7, SLATE, LEAD, '#8b8880', [[ES, NE, NW, WS], ...COURTS], (f) => f.every((v) => v[2] < 36) && !f.every((v) => v[2] > 30.8 && v[2] < 31));
  p.on(NE, NW, (q) => { const a = new Part(); for (const x of [3.3, L - 3.3]) cupola(a, [x, -3.4], 0, { skin: SLATE, rib: LEAD, body: TRIM, r: 2.85, base: 26.9, foot: 31.0, rise: 5.4 }); q.add(a, 0, 0, 0); });
  rears(p, REAR.filter((r) => !rim(r)), [[1.6, 3.6], [5.7, 7.4], [9.5, 11.5], [14.0, 16.2], [18.4, 20.4], [22.6, 24.4]], '#dcd5c6', '#cfc8b8', '#dcd7cb');
  for (const c of COURTS) p.volume(c, 0, 0.24, '#a29c90', null);
  const group = new THREE.Group();
  group.name = 'friedrich-schmidt-platz-2';
  group.add(...backs(meshes(p, data, 'context-1180')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
/** the two side streets are fronts of their own */
const rim = ([ax, az, bx, bz]: number[]): boolean => [[ES, NE], [NW, WS]].some(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[ax, az], [bx, bz]].every(([x, z]) => Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l < 1.2); });
