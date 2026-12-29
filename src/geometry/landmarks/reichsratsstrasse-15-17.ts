import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { backs } from '../heroes/backs';
import { litSkins, meshes, Part, type Mat } from '../heroes/iconicKit';

import { cheek, face, gate, lid, rears, tent, turn, urn } from './arkaden/block';
import { arches, belt, cornice, row, shield, type Bay } from './arkaden/house';
import { paving, pier, SAND, walk, type Stone } from './arkaden/passage';
import { fitted } from './museums/parts';
import { blocks, bracket, clearStamps, stamp } from './palais-ephrussi/kit';
import { COURTS, EAST, FACES, REAR } from './reichsratsstrasse-15-17/plan';

/**
 * Arcade houses Reichsratsstraße 15-17 between Liebiggasse and Universitätsstraße, 1881-89.
 * Piers, walls, eaves, corner roofs: city survey and building model (data.wien.gv.at). Fronts after "Wien I Reichsratstraße 2024-08-01
 * 5D413499" and "Café Votiv, Vienna" on Wikimedia Commons and street photographs of Universitätsstraße from Panoramax and KartaView;
 * heights measured in the first against the surveyed piers. The front to Liebiggasse is guessed after the other two.
 */
const SW: Pt2 = [-847.47, -812.57];
const SE: Pt2 = [-821.57, -807.17];
const NE: Pt2 = [-807.48, -878.04];
const NW: Pt2 = [-833.66, -882.81];
const WALL = '#c6b088';
const TRIM = '#cbb68f';
const LOW = '#b39d77';
const ROUGH = '#a48f6c';
const SASH = '#6b4231';
const RED = '#8f2b27';
const SLATE = 'slate#5d5b59';
const STONE: Stone = { rough: '#b09b79', smooth: '#d3c3a0', trim: '#d6c6a4', wood: '#4a3a2e', course: 0.52 };
const CAFE: Stone = { ...STONE, wood: RED };
const SPRING = 5.0;
const L = 72.26;
const base = { trim: TRIM, sash: SASH, glass: '#3a464d' };

/** storeys above the ground floor; `figs`: places of the consoles with figures (even) and vases (odd) in the mezzanine */
function storeys(p: Part, l: number, xs: number[], figs: number[], w = 1.0): void {
  belt(p, TRIM, 0, l, 7.98, 8.5, 0.26, true);
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.44, y0: 8.45, y1: 12.1, lo: 9.0, hi: 11.0, frame: 0.3, bays: xs.map((x) => ({ x, w })) });
  for (const x of xs) p.detail(0.06, () => { for (const s of [-1, 1]) for (const y of [9.25, 9.75, 10.25, 10.75]) p.box(TRIM, x + s * (w / 2 + 0.15) - 0.1, x + s * (w / 2 + 0.15) + 0.1, y - 0.17, y + 0.17, 0.1, 0.17); });
  figs.forEach((x, i) => {
    bracket(p, TRIM, x, 8.05, 8.85, 0, 0.62, 0.5);
    p.box(TRIM, x - 0.42, x + 0.42, 8.82, 8.98, 0, 0.72);
    p.box(TRIM, x - 0.5, x + 0.5, 8.98, 11.3, 0, 0.1); p.box(TRIM, x - 0.55, x + 0.55, 11.3, 11.45, 0, 0.26);
    if (i % 2) urn(p, TRIM, x, 8.98, 0.4, 1.9); else p.box(TRIM, x - 0.26, x + 0.26, 8.98, 9.2, 0.1, 0.62);
    shield(p, TRIM, x, 11.75, 0.05, 0.6, 0.45);
  });
  belt(p, TRIM, 0, l, 12.02, 12.55, 0.4, true);
  const g = { ...base, wall: WALL, face: 'joints' as const, rough: '#a08b66', course: 0.42 };
  row(p, 0, l, { ...g, y0: 12.5, y1: 17.1, lo: 13.1, hi: 15.35, frame: 0.2, head: 'broken', frieze: 0.24, gable: 0.7, out: 0.38, bays: xs.map((x) => ({ x, w })) });
  belt(p, TRIM, 0, l, 17.0, 17.3, 0.14);
  row(p, 0, l, { ...g, y0: 17.1, y1: 21.4, lo: 17.65, hi: 19.6, frame: 0.18, head: 'gable', frieze: 0.24, gable: 0.42, out: 0.32, bays: xs.map((x) => ({ x, w })) });
  belt(p, TRIM, 0, l, 21.2, 21.5, 0.16);
  row(p, 0, l, { ...g, y0: 21.4, y1: 24.4, lo: 21.85, hi: 23.45, frame: 0.18, bays: xs.map((x) => ({ x, w })) });
  cornice(p, TRIM, 0, l, 24.35, 25.65, 0.95, 0.66);
}

/** corner bay: bossed strips through all storeys, one broad window */
function corner(p: Part, l: number, x: number): void {
  belt(p, TRIM, 0, l, 7.98, 8.5, 0.28, true);
  const w = 1.25;
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.44, y0: 8.45, y1: 12.1, lo: 9.0, hi: 11.0, frame: 0.36, bays: [{ x, w }] });
  for (const s of [-1, 1]) for (let y = 9.1; y < 11.3; y += 0.44) p.box(TRIM, x + s * (w / 2 + 0.2) - 0.2, x + s * (w / 2 + 0.2) + 0.2, y, y + 0.22, 0.05, 0.2);
  belt(p, TRIM, 0, l, 12.02, 12.55, 0.42, true);
  const rows: [number, number, number, number, Bay['head']][] = [[12.5, 17.1, 13.1, 15.35, 'broken'], [17.1, 21.4, 17.65, 19.6, 'gable'], [21.4, 24.4, 21.85, 23.45, 'none']];
  for (const [y0, y1, lo, hi, head] of rows) row(p, 0, l, { ...base, wall: WALL, face: 'joints', rough: '#a08b66', course: 0.42, y0, y1, lo, hi, frame: 0.22, head, frieze: 0.26, gable: head === 'broken' ? 0.75 : 0.45, out: 0.4, bays: [{ x, w }] });
  belt(p, TRIM, 0, l, 17.0, 17.3, 0.16);
  belt(p, TRIM, 0, l, 21.2, 21.5, 0.18);
  for (const [a, b] of [[0.02, 1.5], [l - 1.5, l - 0.02]]) for (const [y0, y1] of [[12.6, 16.95], [17.35, 21.15], [21.55, 24.1]]) blocks(p, TRIM, a, b, y0, y1, 0.44, 0, 0.11, { len: 1.5 });
  cornice(p, TRIM, 0, l, 24.35, 25.65, 1.0, 0.62);
}

/** shops of Universitätsstraße: wide panes in dark frames under a strip of signs, a small window to every axis above */
function shops(p: Part, l: number, cs: number[], w: number, xs: number[], signs: string[], paint: Mat, door = -1): void {
  p.wall(LOW, 0, l, 0.1, 4.45, cs.map((x) => ({ x, w, lo: 0.1, hi: 4.0 })), 0, 0.5);
  cs.forEach((x, i) => {
    if (i === door) { gate(p, x, w, 0.1, 4.0, -0.4); return; }
    p.box(paint, x - w / 2, x + w / 2, 0.1, 0.65, -0.5, -0.32);
    p.pane({ x, w, lo: 0.65, hi: 3.2 }, -0.42, paint, 3, 0, 0.09, '#2f3b40');
    p.box(paint, x - w / 2, x + w / 2, 3.15, 4.0, -0.45, -0.3);
    const s = signs[i % signs.length];
    if (s) p.detail(0.08, () => fitted(p, '#e8e4da', s, x, 3.4, 0.34, -0.29, 0.03, w - 0.4));
  });
  const edges = [0, ...cs.flatMap((x) => [x - w / 2, x + w / 2]), l];
  for (let i = 0; i < edges.length; i += 2) if (edges[i + 1] - edges[i] > 0.2) blocks(p, ROUGH, edges[i] + 0.02, edges[i + 1] - 0.02, 0.95, 4.4, 0.5, 0, 0.05, { len: 0.8 });
  belt(p, TRIM, 0, l, 4.35, 4.7, 0.14);
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.44, y0: 4.6, y1: 8.0, lo: 5.35, hi: 7.05, frame: 0.18, bays: xs.map((x) => ({ x, w: 1.0 })) });
}

function fronts(p: Part): void {
  const zone = { spring: SPRING, y1: 8.05, wall: LOW, trim: TRIM, rough: ROUGH, thick: 1.0, key: 'mask' as const, keyTop: 8.0, course: 0.44, beads: false };
  const gaps = EAST.slice(0, -1).map((a, i) => ({ c: (a.x1 + EAST[i + 1].x0) / 2, r: (EAST[i + 1].x0 - a.x1) / 2 }));
  const [t0, t1] = [7.45, 64.75];
  const last = gaps[gaps.length - 1];
  face(p, SE, NE, 0, t0, -0.02, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: gaps[0].c, r: gaps[0].r }] }); corner(q, l, gaps[0].c); });
  face(p, SE, NE, t0, t1, 0.3, (q, l) => { const at = gaps.slice(1, -1).map(({ c, r }) => ({ x: c - t0, r })); arches(q, 0, l, { ...zone, at }); storeys(q, l, at.flatMap((v) => [v.x - 1.6, v.x + 1.6]), at.map((v) => v.x)); });
  face(p, SE, NE, t1, L, -0.02, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: last.c - t1, r: last.r }] }); corner(q, l, last.c - t1); });
  for (const x of [t0, t1]) turn(p, SE, NE, x, -0.02, 0.32, SPRING, 25.6, WALL);
  // Universitätsstraße: end arch of the walk, then shops under eight axes
  const ax = (l: number, n: number) => Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n);
  face(p, NE, NW, -0.02, 7.4, 0, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: 3.75, r: 1.92 }] }); corner(q, l, l / 2 + 0.05); cheek(q, LOW, ROUGH, TRIM, 5.67, l, SPRING); });
  face(p, NE, NW, 7.4, 26.61, 0.3, (q, l) => { shops(q, l, ax(l, 4), 3.7, ax(l, 8), ['RESTAURANT', 'VOTIV', 'WERKZEUG', 'MASCHINEN'], '#3b3f41', -1); storeys(q, l, ax(l, 8), []); });
  turn(p, NE, NW, 7.4, 0, 0.32, 0.1, 25.6, WALL);
  // Liebiggasse
  face(p, SW, SE, 0, 19.05, 0.3, (q, l) => { shops(q, l, ax(l, 4), 2.6, ax(l, 8), [''], '#4a3a2e', 1); storeys(q, l, ax(l, 8), []); });
  face(p, SW, SE, 19.05, 26.48, 0, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: 22.75 - 19.05, r: 1.92 }] }); corner(q, l, l / 2 - 0.05); cheek(q, LOW, ROUGH, TRIM, 0, 1.78, SPRING); });
  turn(p, SW, SE, 19.05, 0, 0.32, 0.1, 25.6, WALL);
  // sign of the café at the corner, square to the wall
  face(p, NE, NW, 0.75, 0.95, -0.1, (q) => { q.box('metal#5a2c33', 0, 0.16, 5.9, 6.75, 0, 2.5, true); for (const x of [-0.005, 0.165]) q.on(x < 0 ? [x, 0.05] : [x, 2.45], x < 0 ? [x, 2.45] : [x, 0.05], (s, l) => { s.flat('#c2455e', 0, l, 5.96, 6.69, 0.004); s.detail(0.1, () => fitted(s, '#f0ece4', 'VOTIV', l / 2, 6.12, 0.42, 0.01, 0.02, l - 0.3)); }); });
}

function passage(p: Part): void {
  p.on(SE, NE, (q) => {
    EAST.forEach((v) => pier(q, STONE, v, SPRING));
    const n = EAST.length;
    const set = { paint: SAND, back: 5.7, spring: SPRING, thick: 0.95 };
    walk(q, { ...set, piers: EAST, stone: STONE, ends: [0, L], only: (i) => i < n - 4, behind: (i) => (i === 2 || i === 5 ? 'door' : 'shop'), lamp: (i) => i % 3 === 1 });
    // red shop fronts of the café in the northern bays
    walk(q, { ...set, piers: EAST.slice(n - 4), stone: CAFE, ends: [(EAST[n - 4].x0 + EAST[n - 4].x1) / 2, L], glass: '#3a2f2c', behind: (i) => (i === 1 ? 'door' : 'shop'), name: (i) => (i === 1 ? 'VOTIV' : ''), lamp: () => false });
    for (const [a, b] of [[0.02, 0.8], [L - 0.8, L - 0.02]]) q.box(STONE.smooth, a, b, 0.1, 8, -5.8, -5.3, true);
    paving(q, 0, 52, 0, 5.7, EAST.map((v) => (v.x0 + v.x1) / 2).filter((x) => x < 52), '#c9c0ae', '#8d8478');
    // chequered floor of the café
    q.box('#8f959b', 52, L, 0, 0.292, -5.7, 0);
    const t = 0.33;
    q.detail(0.1, () => { for (let i = 0; i * t < L - 52; i++) for (let j = 0; j * t < 5.6; j++) if ((i + j) % 2) q.quad('#5a5f66', [52 + i * t, 0.296, -j * t], [Math.min(L, 52 + (i + 1) * t), 0.296, -j * t], [Math.min(L, 52 + (i + 1) * t), 0.296, -(j + 1) * t], [52 + i * t, 0.296, -(j + 1) * t]); });
  });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  passage(p);
  fronts(p);
  lid(p, FACES, 24.6, SLATE, '#8f8c85', '#b0a184', [[SW, SE, NE, NW], ...COURTS], (f) => !f.every((v) => v[2] > 32.4));
  // steep roof with a flat top over the southern corner
  face(p, SE, NE, 0, 7.45, 0, (q, l) => { tent(q, SLATE, 'metal#7b7f80', 0.35, l - 0.2, -7.2, -0.35, 25.6, 8.2, 0.22); for (const x of [l * 0.42, l * 0.58]) q.limb('metal#55595b', [x, 33.7, -3.7], [x, 35.2, -3.7], 0.04, 0.015, 5); });
  for (let i = 0; i < 9; i++) face(p, SE, NE, 9.6 + i * 6.38, 12 + i * 6.38, 1.7, (q, l) => stamp(q, 'skylight', l / 2, 26.9, 0, (s) => { s.box('seam#84878a', -0.6, 0.6, 0, 1.5, -1.5, 0); s.pane({ x: 0, w: 0.95, lo: 0.3, hi: 1.3 }, 0.02, '#8f9496', 2, 0, 0.05, '#3a464d'); s.box('metal#7b7f80', -0.7, 0.7, 1.5, 1.6, -1.5, 0.12, true); }));
  rears(p, REAR, [[1.3, 3.4], [5.0, 7.0], [9.0, 11.0], [13.1, 15.3], [17.6, 19.6], [21.8, 23.4]], '#d6ccb4', '#cabfa6', '#ded9cc');
  for (const c of COURTS) p.volume(c, 0, 0.24, '#a29c90', null);
  const group = new THREE.Group();
  group.name = 'reichsratsstrasse-15-17';
  group.add(...backs(meshes(p, data, 'context-1314')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

