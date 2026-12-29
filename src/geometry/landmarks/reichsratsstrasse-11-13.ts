import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat } from '../heroes/iconicKit';
import { palmette } from '../heroes/ringOrnament';
import { archivolt, spot, tendril } from './arkaden/kit';
import { cheek, face, lid, rears, street, tent, turn, urn } from './arkaden/block';
import { arches, belt, cornice, niche, row, shield, type Bay } from './arkaden/house';
import { GREY, paving, pier, walk, type Stone } from './arkaden/passage';
import { clearStamps, stamp } from './palais-ephrussi/kit';
import { backs } from '../heroes/backs';
import { COURTS, EAST, FACES, REAR } from './reichsratsstrasse-11-13/plan';

/**
 * Arcade houses Reichsratsstraße 11-13, between Grillparzerstraße and Liebiggasse, 1883-87.
 * Piers, walls, eaves and towers: city survey and building model (data.wien.gv.at). Fronts after "Reichsratsstraße 16" and
 * "Wien 01 Reichsratsstraße b" on Wikimedia Commons; heights and axes measured in the first against the surveyed piers.
 * The front to Liebiggasse and the walls of the courts are not to be seen in either and follow Grillparzerstraße.
 */
const SW: Pt2 = [-864.8, -724.28];
const SE: Pt2 = [-838.93, -718.75];
const NE: Pt2 = [-825.01, -789.49];
const NW: Pt2 = [-851.06, -794.31];
const WALL = '#cbc3b1';
const TRIM = '#d2cbba';
const LOW = '#b3aa98';
const ROUGH = '#a59c8a';
const SASH = '#4d3f36';
const SHEET = 'slate#5e5c5a';
const STONE: Stone = { rough: '#a8a08f', smooth: '#c6beae', trim: '#cbc3b2', wood: '#3c342d', course: 0.36 };
const SPRING = 4.75;
const L = 72.1;
const base = { trim: TRIM, sash: SASH, glass: '#3a464d' };

/** storeys over the arcade: two windows over every arch, three small ones under the cornice; `cs` are the middles of the arches */
function storeys(p: Part, l: number, cs: number[], piers: number[]): void {
  const pair = cs.flatMap((c) => [c - 1.6, c + 1.6]);
  belt(p, TRIM, 0, l, 8.5, 9.0, 0.24);
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.37, y0: 8.95, y1: 12.1, lo: 9.1, hi: 11.2, frame: 0.2, head: 'key', sill: false, bays: pair.map((x) => ({ x, w: 1.12 })) });
  for (const x of pair) p.railing('#2b2c2d', x - 0.56, x + 0.56, 9.12, 0.42, -0.06, 0.1, 0.025);
  belt(p, TRIM, 0, l, 12.02, 12.72, 0.42, true);
  row(p, 0, l, { ...base, wall: WALL, face: 'joints', rough: '#a89f8c', course: 0.42, y0: 12.7, y1: 16.95, lo: 13.5, hi: 16.2, frame: 0.18, bays: pair.map((x): Bay => ({ x, w: 1.14, arch: true })) });
  for (const x of pair) p.balustrade(TRIM, x - 0.72, x + 0.72, 12.78, 0.66, 0.14, 0.27, 0.18);
  row(p, 0, l, { ...base, wall: WALL, face: 'joints', rough: '#a89f8c', course: 0.42, y0: 16.95, y1: 21.1, lo: 18.0, hi: 20.35, frame: 0.16, bays: pair.map((x) => ({ x, w: 1.1 })) });
  row(p, 0, l, { ...base, wall: WALL, face: 'joints', rough: '#a89f8c', course: 0.42, y0: 21.1, y1: 24.8, lo: 22.35, hi: 24.35, frame: 0.15, bays: cs.flatMap((c) => [-1.6, 0, 1.6].map((d): Bay => ({ x: c + d, w: 0.86, arch: true }))) });
  for (const c of cs) {
    // carved panels, a niche for a statue under a small gable, a frieze of tendrils
    p.box(TRIM, c - 0.55, c + 0.55, 9.15, 11.6, 0.03, 0.09); shield(p, TRIM, c, 10.4, 0.09, 0.85, 1.9);
    niche(p, TRIM, '#aaa190', c, 13.65, 15.5, 0.74);
    p.prism(TRIM, [[c - 0.75, 16.42], [c + 0.75, 16.42], [c, 16.9]], 0, 0.26);
    p.box(TRIM, c - 2.35, c + 2.35, 16.98, 17.74, 0, 0.07); tendril(p, TRIM, c - 2.2, c + 2.2, 17.36, 0.6, 0.07);
    p.run([[c - 2.45, 0], [c + 2.45, 0]], [[0, 17.7], [0.12, 17.74], [0.18, 17.84], [0, 17.9]], TRIM);
    p.box(TRIM, c - 0.5, c + 0.5, 18.0, 20.4, 0, 0.05); shield(p, TRIM, c, 19.2, 0.05, 0.85, 2.1);
    archivolt(p, TRIM, c, 24.35 - 0.43, [[0.8, 0.9, 0.05]], 0, 0.2, Math.PI - 0.2, 10);
  }
  // giant pilasters between the arches
  for (const x of piers) {
    p.box(TRIM, x - 0.62, x + 0.62, 12.72, 13.5, 0, 0.24); p.run([[x - 0.62, 0], [x + 0.62, 0]], [[0.24, 13.38], [0.32, 13.44], [0.32, 13.54], [0, 13.58]], TRIM);
    p.box(TRIM, x - 0.42, x + 0.42, 13.5, 16.1, 0, 0.16); shield(p, TRIM, x, 14.8, 0.16, 0.6, 2.0);
    p.box(TRIM, x - 0.42, x + 0.42, 16.1, 21, 0, 0.14); p.detail(0.08, () => { for (const d of [-0.25, 0, 0.25]) palmette(p, TRIM, x + d, 20.2, 0.14, 0.34, 0.75, 0.12, 5); }); p.box(TRIM, x - 0.52, x + 0.52, 20.92, 21.1, 0, 0.26);
    p.box(TRIM, x - 0.36, x + 0.36, 22.2, 24.75, 0, 0.1);
  }
  belt(p, TRIM, 0, l, 21.05, 22.2, 0.6, true);
  cornice(p, TRIM, 0, l, 24.75, 25.95, 0.85, 0.62);
  // open-work crest with posts and urns
  const posts = [0.25, ...piers, l - 0.25];
  for (let i = 0; i + 1 < posts.length; i++) crest(p, posts[i], posts[i + 1], 25.98);
  for (const x of posts) { p.box(TRIM, x - 0.24, x + 0.24, 25.95, 27.1, -0.1, 0.34, true); urn(p, TRIM, x, 27.1, 0.12, 1.25); }
}
/** row of volutes that meet in small shells */
function crest(p: Part, a: number, b: number, y: number, z = 0.12): void {
  const n = Math.max(1, Math.round((b - a) / 1.05));
  const w = (b - a) / n;
  p.box(TRIM, a, b, y - 0.03, y + 0.3, z - 0.1, z + 0.1, true);
  for (let i = 0; i < n; i++) stamp(p, `crest${w.toFixed(2)}`, a + (i + 0.5) * w, y + 0.28, z, (q) => {
    for (const s of [-1, 1]) for (const t of [-0.1, 0.1]) { const o = new Part(); o.arc(TRIM, 0, 0, 0.1, 0.2, 0, 0.02, 0, Math.PI * 2, 9); q.add(o, t > 0 ? s * w * 0.28 : s * w * 0.28, 0.16, t, t > 0 ? 0 : Math.PI); }
    q.prism(TRIM, [[-w * 0.2, 0], [w * 0.2, 0], [w * 0.16, 0.42], [0, 0.62], [-w * 0.16, 0.42]], -0.08, 0.08);
    q.detail(0.08, () => palmette(q, TRIM, 0, 0.04, 0.09, w * 0.4, 0.52, 0.06, 5));
  });
}

/** corner tower, one side: seven metres of wall with one axis; `oriel` carries the bay window, otherwise an arched window on a frieze */
function tower(p: Part, l: number, x: number, oriel: boolean): void {
  belt(p, TRIM, 0, l, 8.5, 9.0, 0.26);
  const g = { ...base, wall: WALL, face: 'joints' as const, rough: '#a89f8c', course: 0.42 };
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.37, y0: 8.95, y1: 12.1, lo: 9.1, hi: 11.35, head: 'key', sill: false, bays: oriel ? [] : [{ x, w: 1.25 }] });
  row(p, 0, l, { ...g, y0: 12.1, y1: 18.3, lo: 13.6, hi: 16.4, bays: oriel ? [] : [{ x, w: 1.3, arch: true }] });
  row(p, 0, l, { ...g, y0: 18.3, y1: 21.2, lo: 18.45, hi: 20.55, frame: 0.18, bays: [{ x, w: 1.25 }] });
  row(p, 0, l, { ...g, y0: 21.2, y1: 26.0, lo: 22.7, hi: 24.6, frame: 0.18, head: 'gable', frieze: 0.24, gable: 0.42, out: 0.3, bays: [{ x, w: 1.2 }] });
  row(p, 0, l, { ...g, y0: 26.0, y1: 28.4, lo: 26.85, hi: 28.1, frame: 0.14, bays: [{ x, w: 2.2 }] });
  if (!oriel) { p.box(TRIM, x - 1.6, x + 1.6, 16.98, 17.74, 0, 0.07); tendril(p, TRIM, x - 1.5, x + 1.5, 17.36, 0.6, 0.07); p.balustrade(TRIM, x - 0.85, x + 0.85, 12.8, 0.72, 0.16, 0.27, 0.18); }
  belt(p, TRIM, 0, l, 12.02, 12.72, 0.46, true);
  belt(p, TRIM, 0, l, 21.15, 22.35, 0.66, true);
  belt(p, TRIM, 0, l, 25.7, 26.0, 0.16);
  // carved consoles beside the broad window, pilasters at the edges in two orders
  for (const s of [-1, 1]) { shield(p, TRIM, x + s * 1.65, 27.4, 0.04, 0.7, 1.5); }
  for (const e of [0.62, l - 0.62]) {
    p.box(TRIM, e - 0.6, e + 0.6, 12.72, 14.1, 0, 0.24); p.run([[e - 0.6, 0], [e + 0.6, 0]], [[0.24, 13.95], [0.34, 14.02], [0.34, 14.14], [0, 14.2]], TRIM);
    p.box(TRIM, e - 0.45, e + 0.45, 14.1, 21, 0, 0.14); shield(p, TRIM, e, 15.4, 0.14, 0.66, 2.0);
    p.detail(0.08, () => { for (const y of [20.25, 27.55]) for (const d of [-0.28, 0, 0.28]) palmette(p, TRIM, e + d, y, 0.14, 0.36, 0.72, 0.12, 5); });
    p.box(TRIM, e - 0.55, e + 0.55, 20.95, 21.15, 0, 0.27); p.box(TRIM, e - 0.45, e + 0.45, 26.0, 28.35, 0, 0.12); p.box(TRIM, e - 0.55, e + 0.55, 28.25, 28.42, 0, 0.24);
  }
  p.box(TRIM, 0, l, 28.4, 29.3, 0, 0.1);
  belt(p, TRIM, 0, l, 28.38, 28.62, 0.2);
  cornice(p, TRIM, 0, l, 29.2, 30.4, 1.05, 0.55);
  crest(p, 0.3, l - 0.3, 30.42, 0.3);
  for (const e of [0.05, l - 0.05]) { p.box(TRIM, e - 0.3, e + 0.3, 30.4, 31.5, 0, 0.6, true); urn(p, TRIM, e, 31.5, 0.3, 1.4); }
  if (oriel) bow(p, x);
}

/** bay window over two storeys: broad front and two slanting sides, on a carved bracket, a balcony on its roof */
function bow(p: Part, x: number): void {
  const o: Pt2[] = [[x - 2.05, 0], [x - 1.2, 1.12], [x + 1.2, 1.12], [x + 2.05, 0]];
  const sides = o.slice(0, -1).map((a, i): [Pt2, Pt2] => [a, o[i + 1]]);
  const around = (prof: Pt2[], m: Mat = TRIM) => p.run(o, prof, m);
  // foot like a shell under the bow
  around([[-1.0, 7.75], [-0.72, 8.0], [-0.3, 8.3], [0.0, 8.5], [0.16, 8.55], [0.16, 8.72], [0.04, 8.8], [0.04, 9.02]]);
  p.detail(0.1, () => { for (const d of [-1.3, -0.65, 0, 0.65, 1.3]) shield(p, TRIM, x + d, 8.15, 0.62 - Math.abs(d) * 0.12, 0.6, 0.55); });
  sides.forEach(([a, b], i) => p.on(a, b, (q, l) => {
    const mid = i === 1;
    const w = mid ? 1.35 : 0.72;
    row(q, 0, l, { ...base, wall: LOW, rough: ROUGH, face: mid ? 'rough' : 'plain', course: 0.37, y0: 9.0, y1: 12.1, lo: 9.1, hi: 11.4, sill: false, frame: 0.16, bays: [{ x: l / 2, w }] });
    row(q, 0, l, { ...base, wall: WALL, y0: 12.1, y1: 17.0, lo: 13.55, hi: mid ? 16.35 : 15.3, sill: false, frame: 0.15, bays: [{ x: l / 2, w, arch: mid }] });
    q.balustrade(TRIM, l / 2 - w / 2 - 0.1, l / 2 + w / 2 + 0.1, 12.8, 0.68, 0.1, 0.26, 0.17);
    if (!mid) { archivolt(q, TRIM, l / 2, 16.1, [[0.24, 0.4, 0.09]], 0, 0, Math.PI * 2, 16); q.arc('#33404a', l / 2, 16.1, 0.001, 0.25, -0.02, 0.012, 0, Math.PI * 2, 14); }
    else for (const s of [0.24, l - 0.24]) q.pilaster(TRIM, s, 0.3, 13.5, 16.6, 0, 0.12);
    q.balustrade(TRIM, 0.12, l - 0.12, 17.62, 0.72, 0.0, 0.28, 0.2);
  }));
  around([[0, 12.0], [0.1, 12.05], [0.2, 12.3], [0.36, 12.45], [0.36, 12.62], [0, 12.72]]);
  around([[0, 16.85], [0.08, 16.9], [0.14, 17.1], [0.34, 17.35], [0.4, 17.55], [0.4, 17.64], [-1.2, 17.66]]);
  p.up(TRIM, [o[0][0], 17.63, 0], [o[1][0], 17.63, 1.12], [o[2][0], 17.63, 1.12]); p.up(TRIM, [o[0][0], 17.63, 0], [o[2][0], 17.63, 1.12], [o[3][0], 17.63, 0]);
  for (const [a, b] of [o[1], o[2]]) p.box(TRIM, a - 0.16, a + 0.16, 17.6, 18.46, b - 0.16, b + 0.16, true);
}

function fronts(p: Part): void {
  const zone = { spring: SPRING, y1: 8.55, wall: LOW, trim: TRIM, rough: ROUGH, thick: 1.0, key: 'shield' as const, keyTop: 8.45, course: 0.37, beads: false };
  const gaps = EAST.slice(0, -1).map((a, i) => ({ c: (a.x1 + EAST[i + 1].x0) / 2, r: (EAST[i + 1].x0 - a.x1) / 2 }));
  // Reichsratsstraße: tower, nine arches, tower
  const [t0, t1] = [7.17, 64.84];
  face(p, SE, NE, 0, t0, -0.2, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: gaps[0].c, r: gaps[0].r, up: 0.3 }] }); tower(q, l, gaps[0].c, true); });
  face(p, SE, NE, t0, t1, 0.33, (q, l) => { const at = gaps.slice(1, -1).map(({ c, r }) => ({ x: c - t0, r })); arches(q, 0, l, { ...zone, at }); storeys(q, l, at.map((v) => v.x), at.slice(0, -1).map((v, i) => (v.x + at[i + 1].x) / 2)); });
  const last = gaps[gaps.length - 1];
  face(p, SE, NE, t1, L, -0.14, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: last.c - t1, r: last.r, up: 0.3 }] }); tower(q, l, last.c - t1, true); });
  for (const x of [t0, t1]) turn(p, SE, NE, x, -0.2, 0.36, SPRING, 26, WALL);
  // side streets: plain ground floor, the end of the walk under the tower
  const side = (a: Pt2, b: Pt2, x0: number, x1: number, lane: Mat) => face(p, a, b, x0, x1, 0.05, (q, l) => {
    const cs = [l / 6, l / 2, (l * 5) / 6];
    street(q, l, cs.flatMap((c) => [c - 1.6, c + 1.6]), { y1: 8.55, wall: LOW, rough: ROUGH, trim: TRIM, sash: SASH, plinth: lane, mez: [5.75, 7.5], gable: true, gate: 3 });
    storeys(q, l, cs, [l / 3, (l * 2) / 3]);
  });
  side(SW, SE, 0, 19.28, '#a69d8c');
  side(NE, NW, 7.17, 26.49, '#a69d8c');
  const end = (a: Pt2, b: Pt2, x0: number, x1: number, c: number, solid: Pt2) => face(p, a, b, x0, x1, -0.02, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: c, r: 1.52, up: 0.3 }] }); tower(q, l, l / 2, false); cheek(q, LOW, ROUGH, TRIM, solid[0], solid[1], SPRING); });
  end(SW, SE, 19.28, 26.65, 22.88 - 19.28, [0, 2.08]);
  end(NE, NW, -0.14, 7.17, 3.8, [5.32, 7.31]);
  turn(p, SW, SE, 19.28, -0.02, 0.06, 0.1, 26, WALL);
  turn(p, NE, NW, 7.17, -0.02, 0.06, 0.1, 26, WALL);
}

function passage(p: Part): void {
  p.on(SE, NE, (q) => {
    EAST.forEach((v) => pier(q, STONE, v, SPRING));
    walk(q, { piers: EAST, stone: STONE, paint: GREY, back: 5.72, spring: SPRING, thick: 0.95, lift: (i) => (i === 0 || i === EAST.length - 2 ? 0.3 : 0), ends: [0, L], behind: (i) => (i === 3 || i === 8 ? 'door' : 'shop') });
    // strips that narrow the two ends of the walk
    for (const [a, b] of [[0.02, 0.95], [L - 0.95, L - 0.02]]) q.box(STONE.smooth, a, b, 0.1, 8.5, -5.8, -5.12, true);
    paving(q, 0, L, 0, 5.72, EAST.map((v) => (v.x0 + v.x1) / 2), '#c9c2b4', '#8d857a');
  });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  passage(p);
  fronts(p);
  lid(p, FACES, 24.6, SHEET, '#8f8c85', '#b5ad9d', [[SW, SE, NE, NW], ...COURTS], (f) => !(f.length < 5 && f.every((v) => v[2] > 30.4) && f.some((v) => v[2] > 32.05)));
  // flat tents inside the crests of the towers
  face(p, SE, NE, 0, 7.17, 0, (q, l) => tent(q, SHEET, 'metal#777b7c', 0.1, l - 0.1, -7.0, -0.1, 30.45, 1.6));
  face(p, SE, NE, 64.84, L, 0, (q, l) => tent(q, SHEET, 'metal#777b7c', 0.1, l - 0.1, -7.0, -0.1, 30.45, 2.2));
  // inner sides of the towers over the roofs
  for (const [a, b] of [[0, 7.17], [64.84, L]]) { const c = [spot(SE, NE, a, -7.17), spot(SE, NE, b, -7.17), spot(SE, NE, b, 0), spot(SE, NE, a, 0)]; for (const [m, n] of a === 0 ? [[1, 0], [2, 1]] : [[1, 0], [0, 3]]) p.on(c[m], c[n], (q, l) => { q.flat(WALL, 0, l, 25.5, 30.4, 0); q.box(TRIM, 0, l, 30.1, 30.45, 0, 0.3); }); }
  for (const x of [10.25, 16.7, 23.1, 29.5, 35.9, 42.2, 48.7, 55.2, 61.5].flatMap((c) => [c - 1.6, c + 1.6])) face(p, SE, NE, x - 1, x + 1, 1.35, (q) => stamp(q, 'attic', 1, 26.1, 0, (s) => { s.box('seam#8b8d8a', -0.75, 0.75, 0, 2.1, -1.8, 0); s.pane({ x: 0, w: 1.1, lo: 0.7, hi: 1.75 }, 0.02, SASH, 2, 0, 0.05, '#3a464d'); s.box('metal#777b7c', -0.85, 0.85, 2.1, 2.2, -1.8, 0.14, true); }));
  rears(p, REAR, [[1.3, 3.4], [5.4, 7.4], [9.2, 11.2], [13.4, 15.8], [17.9, 20.1], [22, 23.8]], '#d8d0be', '#cbc2ae', '#d9d4c8');
  for (const c of COURTS) p.volume(c, 0, 0.24, '#a29c90', null);
  const group = new THREE.Group();
  group.name = 'reichsratsstrasse-11-13';
  group.add(...backs(meshes(p, data, 'context-1304')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
