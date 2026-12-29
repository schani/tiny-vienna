import * as THREE from 'three';
import { risers } from './einzelhaus/snug';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3 } from '../heroes/iconicKit';
import { roof, roofAt } from '../heroes/palaceKit';
import { leaf, palmette, rosette } from '../heroes/ringOrnament';
import { archivolt, spot, tendril } from './arkaden/kit';
import { balcony, belt, cornice, row, shield, type Bay } from './arkaden/house';
import { blocks, bracket, capital, clearStamps, stamp } from './palais-ephrussi/kit';
import { A, COURTS, D2, EBENDORFER4, inRing } from './rathausplatz-2-4/block';
import { backs } from '../heroes/backs';
import { FACES } from './rathausplatz-2-4/plan';

/**
 * Ebendorferstraße 4, the other side of the arcade house Rathausplatz 3, 1880s.
 * Plot, projections and roof: city survey and building model (data.wien.gv.at). Front after "Wien 01 Ebendorferstraße a" on Wikimedia
 * Commons, which shows it at a sharp angle from the south: heights and the places of the four columns are measured in it against the
 * neighbouring house. The storeys over the balcony follow those of Rathausplatz 3, the middle door is guessed.
 */
const WALL = '#b3a38b';
const LOW = '#a1927b';
const TRIM = '#b9a992';
const ROUGH = '#958770';
const SASH = '#6a5745';
const PALE = '#d5d1c5';
const L = 19.56;
const MID = L / 2;
const COLS = [-4.35, -1.45, 1.45, 4.35].map((d) => MID + d);
const SIDES = [2.72, L - 2.72];

/** giant column on a high pedestal, carved drum below, leaf capital; the pillar for a figure and the scroll under the balcony over it */
function giant(p: Part, x: number): void {
  stamp(p, 'giant', x, 0, 0, (q) => {
    const z = 0.62;
    const r = 0.4;
    q.box(TRIM, -0.62, 0.62, 0.1, 0.5, 0, 1.24);
    q.run([[-0.56, 0], [-0.56, 1.18], [0.56, 1.18], [0.56, 0]], [[0.06, 0.5], [0, 0.6], [0, 1.52], [0.07, 1.62], [0.07, 1.78], [-0.1, 1.82]], TRIM);
    q.box(TRIM, -0.56, 0.56, 0.45, 1.8, 0, 1.18);
    q.detail(0.06, () => { q.box(TRIM, -0.4, 0.4, 0.72, 1.42, 1.18, 1.22); q.box(LOW, -0.33, 0.33, 0.79, 1.35, 1.22, 1.225); });
    q.lathe(TRIM, [[r * 1.4, 1.8], [r * 1.42, 1.92], [r * 1.2, 1.97], [r * 1.3, 2.06], [r * 1.14, 2.12], [r * 1.08, 2.16], [r * 1.08, 3.7], [r * 1.2, 3.74], [r * 1.2, 3.86], [r, 3.92], [r, 5.6], [r * 0.95, 7.2], [r * 0.88, 8.5], [r * 0.98, 8.54], [r * 0.98, 8.62], [r * 0.86, 8.66]], 0, z, 22);
    // garlands and leaves on the lowest drum
    q.detail(0.09, () => { for (let i = 0; i < 12; i++) { const a = -1.35 + (i % 6) * 0.54; const y = 2.45 + Math.floor(i / 6) * 0.62 + (i % 2) * 0.22; const w = new Part(); if (i % 2) rosette(w, TRIM, 0, 0, 0, 0.13); else { leaf(w, TRIM, [0, -0.2], [0.1, 0.18], 0.16, 0, 0.07, 0.08); leaf(w, TRIM, [0, -0.2], [-0.1, 0.18], 0.16, 0, 0.07, -0.08); } q.add(w, Math.sin(a) * r * 1.07, y, z + Math.cos(a) * r * 1.07, a); } });
    const c = new Part();
    for (const a of [-Math.PI / 2, 0, Math.PI / 2]) { const w = new Part(); capital(w, TRIM, 0, 0, 0.86, 0.72, 0.36); c.add(w, 0, 0, 0, a); }
    q.lathe(TRIM, [[r * 0.84, 8.62], [r * 0.84, 9.1], [r * 1.15, 9.5]], 0, z, 16);
    q.add(c, 0, 8.64, z);
    q.box(TRIM, -0.52, 0.52, 9.44, 9.58, z - 0.52, z + 0.52, true);
    // piece of entablature over the capital
    q.box(TRIM, -0.42, 0.42, 9.56, 9.86, 0, z + 0.4, true);
    q.run([[-0.42, 0], [-0.42, z + 0.4], [0.42, z + 0.4], [0.42, 0]], [[0, 9.84], [0.05, 9.88], [0.16, 10.0], [0.16, 10.1], [0, 10.14]], TRIM);
    q.box(TRIM, -0.5, 0.5, 9.98, 10.12, 0, z + 0.5);
    q.prism(TRIM, [[-0.2, 10.1], [0.2, 10.1], [0.34, 12.7], [-0.34, 12.7]], 0, 0.42);
    q.box(TRIM, -0.4, 0.4, 12.66, 12.84, 0, 0.6);
    bracket(q, TRIM, 0, 12.8, 13.62, 0, 1.25, 0.6);
    q.detail(0.08, () => { palmette(q, TRIM, 0, 12.95, 0.5, 0.42, 0.42, 0.08, 7); shield(q, TRIM, 0, 11.2, 0.44, 0.42, 0.7); });
  });
}

function front(p: Part): void {
  const base = { wall: WALL, trim: TRIM, sash: SASH, glass: '#3d4a50' };
  const three = (x: number): Bay => ({ x, w: 2.75, parts: 3 });
  const mids = [-2.9, 0, 2.9].map((d) => MID + d);
  // ground floor and mezzanine: bossed strips between groups of three narrow lights
  p.wall(LOW, 0, L, 0.1, 1.3, [...SIDES, mids[0], mids[2]].map((x) => ({ x, w: 1.5, lo: 0.5, hi: 1.0 })), 0, 0.3);
  for (const x of [...SIDES, mids[0], mids[2]]) { p.flat('#24272a', x - 0.75, x + 0.75, 0.5, 1.0, -0.25); p.detail(0.04, () => { for (let i = 1; i < 10; i++) p.box('#4a4d4f', x - 0.75 + i * 0.15 - 0.012, x - 0.75 + i * 0.15 + 0.012, 0.5, 1.0, -0.12, -0.09); }); }
  belt(p, TRIM, 0, L, 1.2, 1.45, 0.14);
  const low = { ...base, wall: LOW, rough: ROUGH, face: 'rough' as const, course: 0.42, post: 0.34, frame: 0.26 };
  const gate: Bay = { x: MID, w: 1.9, lo: 1.41, hi: 4.4, open: true };
  const pair = (x: number): Bay => ({ x, w: 1.6, parts: 2 });
  row(p, 0, L, { ...low, y0: 1.4, y1: 5.4, lo: 1.75, hi: 4.4, bays: [three(SIDES[0]), pair(mids[0]), gate, pair(mids[2]), three(SIDES[1])] });
  row(p, 0, L, { ...low, y0: 5.4, y1: 9.3, lo: 5.85, hi: 8.0, bays: [three(SIDES[0]), pair(mids[0]), pair(MID), pair(mids[2]), three(SIDES[1])] });
  for (const x of SIDES) {
    // keystones with scrolls over the lights, balusters in the band under the cornice
    for (const y of [4.4, 8.0]) for (const d of [-1.03, 0, 1.03]) stamp(p, 'small key', x + d, y - 0.05, 0.03, (q) => { q.prism(TRIM, [[-0.11, 0], [0.11, 0], [0.17, 0.42], [-0.17, 0.42]], 0, 0.16); q.detail(0.08, () => q.arc(TRIM, 0, 0.34, 0.02, 0.12, 0.05, 0.22, 0, Math.PI * 2, 10)); });
    p.box(TRIM, x - 1.75, x + 1.75, 8.42, 8.54, 0, 0.2);
    p.balustrade(TRIM, x - 1.6, x + 1.6, 8.54, 0.62, 0.1, 0.3, 0.16);
    p.balustrade(TRIM, x - 1.5, x + 1.5, 5.0, 0.6, 0.1, 0.3, 0.16);
  }
  door(p, MID);
  belt(p, TRIM, 0, L, 9.22, 10.0, 0.42, true);
  // main floor below the balcony
  row(p, 0, L, { ...base, y0: 9.9, y1: 13.7, lo: 10.3, hi: 12.55, face: 'joints', rough: '#8f816b', course: 0.44, columns: true, post: 0.36, head: 'none', sill: false, bays: [three(SIDES[0]), pair(mids[0]), pair(MID), pair(mids[2]), three(SIDES[1])] });
  // strips of bossed blocks at both ends, through all storeys below the cornice
  for (const [a, b] of [[0, 0.78], [L - 0.78, L]]) p.on([a, 0.05], [b, 0.05], (q, l) => { q.box(LOW, 0, l, 0.1, 25.8, 0, 0.1); blocks(q, ROUGH, 0.01, l - 0.01, 1.5, 9.1, 0.42, 0.1, 0.05, { len: 0.8 }); blocks(q, ROUGH, 0.01, l - 0.01, 10.1, 13.5, 0.42, 0.1, 0.05, { len: 0.8 }); blocks(q, TRIM, 0.01, l - 0.01, 14.1, 25.6, 0.44, 0.1, 0.03, { len: 0.8 }); });
  COLS.forEach((x) => giant(p, x));
  for (const x of [0.95, L - 0.95, SIDES[0] + 1.72, SIDES[1] - 1.72]) { bracket(p, TRIM, x, 11.7, 13.62, 0, 1.0, 0.46); shield(p, TRIM, x, 11.4, 0.1, 0.5, 0.75); }
  balcony(p, { x0: 0.05, x1: L - 0.05, y: 13.85, d: 1.45, m: TRIM, at: [1.9, 3.4, ...COLS.slice(0, 3).flatMap((x) => [x + 0.95, x + 1.95]), L - 3.4, L - 1.9], drop: 0.5, h: 1.0, posts: COLS });
  // three storeys over it
  const up = { ...base, face: 'joints' as const, rough: '#92846d', course: 0.46 };
  const duo = (x: number): Bay => ({ x, w: 2.3, parts: 2 });
  row(p, 0, L, { ...up, y0: 13.6, y1: 18.45, lo: 14.1, hi: 16.7, columns: true, post: 0.36, head: 'broken', gable: 0.8, frieze: 0.24, out: 0.42, sill: false, bays: [duo(SIDES[0]), ...mids.map((x): Bay => ({ x, w: 1.35, head: 'crest' })), duo(SIDES[1])] });
  belt(p, TRIM, 0, L, 18.35, 18.62, 0.16);
  row(p, 0, L, { ...up, y0: 18.5, y1: 22.85, lo: 19.0, hi: 21.0, frame: 0.22, post: 0.32, head: 'crest', gable: 0.5, frieze: 0.3, out: 0.36, bays: [{ ...duo(SIDES[0]), w: 2.1 }, ...mids.map((x): Bay => ({ x, w: 1.25 })), { ...duo(SIDES[1]), w: 2.1 }] });
  for (const x of SIDES) balcony(p, { x0: x - 1.65, x1: x + 1.65, y: 18.72, d: 0.75, m: TRIM, step: 1.4, drop: 0.55, h: 0.85 });
  belt(p, TRIM, 0, L, 22.72, 23.05, 0.24, true);
  row(p, 0, L, { ...up, y0: 23.0, y1: 25.95, lo: 23.45, hi: 25.0, frame: 0.2, post: 0.3, head: 'none', bays: [{ ...duo(SIDES[0]), w: 2.0 }, ...mids.map((x): Bay => ({ x, w: 1.2 })), { ...duo(SIDES[1]), w: 2.0 }] });
  // flat giant pilasters over the columns
  for (const x of COLS) { p.pilaster(TRIM, x, 0.6, 13.9, 18.3, 0, 0.2); p.pilaster(TRIM, x, 0.56, 18.7, 22.7, 0, 0.16); shield(p, TRIM, x, 24.2, 0.05, 0.75, 1.25); }
  cornice(p, TRIM, 0, L, 25.9, 27.6, 1.05, 0.66);
}

/** double door between the two middle columns, with a fanlight and a carved head */
function door(p: Part, x: number): void {
  p.box('#40352b', x - 0.95, x + 0.95, 0.1, 3.35, -0.5, -0.34);
  p.wall(LOW, x - 0.951, x + 0.951, 0.1, 1.42, [{ x, w: 1.9, lo: 0.1, hi: 1.42 }], 0.01, 0.36);
  p.pane({ x, w: 1.9, lo: 3.35, hi: 4.4 }, -0.3, '#40352b', 4, 1, 0.07, '#2e3a40');
  p.box('#4b3e33', x - 0.95, x + 0.95, 3.25, 3.42, -0.34, -0.24);
  p.detail(0.05, () => {
    for (const s of [-1, 1]) for (const [a, b] of [[0.35, 1.0], [1.15, 2.4], [2.52, 3.12]]) { p.box('#4b3e33', x + s * 0.48 - 0.36, x + s * 0.48 + 0.36, a, b, -0.34, -0.3); p.box('#594a3c', x + s * 0.48 - 0.26, x + s * 0.48 + 0.26, a + 0.1, b - 0.1, -0.3, -0.27); }
    p.box('metal#b59a5c', x + 0.08, x + 0.13, 1.25, 1.6, -0.34, -0.22);
  });
  for (const s of [-1, 1]) p.box(TRIM, x + s * 1.07 - 0.12, x + s * 1.07 + 0.12, 0.1, 4.55, 0, 0.14);
  p.box(TRIM, x - 1.19, x + 1.19, 4.4, 4.62, 0, 0.16);
  tendril(p, TRIM, x - 0.9, x + 0.9, 4.86, 0.34, 0.03);
  shield(p, TRIM, x, 5.0, 0.1, 1.1, 0.95);
}

/** roof of the model with two box dormers and the middle one with a round head */
function lid(p: Part): void {
  const mine = FACES.filter((f) => inRing(f.reduce((s, v) => s + v[0], 0) / f.length, f.reduce((s, v) => s + v[1], 0) / f.length, EBENDORFER4));
  const [a, b] = [spot(D2, A, 31.45, 0.28), spot(D2, A, 51.01, 0.28)];
  roof(p, mine as V3[][], 25.4, 'slate#5a5552', 'seam#8d8c86', '#a19a8c', [[a, b, ...EBENDORFER4.slice(3)] as Pt2[], ...COURTS]);
  // walls to the neighbours and the yard, down from every edge of the roof but the one behind the front
  risers(p, mine as V3[][], mine as V3[][], [[[30.8, 0], [51.7, 0], [51.7, -60], [30.8, -60]].map(([x, d]) => spot(D2, A, x, d))], '#a19a8c', 1);
  p.on(spot(D2, A, 31.45, -0.7), spot(D2, A, 51.01, -0.7), (q) => {
    for (const x of [3.6, MID, L - 3.6]) stamp(q, 'dormer', x, 27.4, 0, (s) => {
      s.box(TRIM, -0.85, 0.85, 0, 1.95, -2.6, 0); s.pane({ x: 0, w: 1.0, lo: 0.5, hi: 1.8 }, 0.02, PALE, 2, 0, 0.06, '#3d4a50');
      for (const e of [-1, 1]) s.box(TRIM, e * 0.68 - 0.13, e * 0.68 + 0.13, 0.3, 1.9, 0, 0.12);
      s.run([[-0.9, 0], [0.9, 0]], [[0, 1.88], [0.14, 1.92], [0.24, 2.04], [0.24, 2.1], [0, 2.14]], TRIM);
      archivolt(s, TRIM, 0, 2.1, [[0.01, 0.62, 0.06], [0.62, 0.8, 0.2]]); rosette(s, TRIM, 0, 2.4, 0.06, 0.2);
      s.quad('metal#83897f', [-0.95, 2.1, 0.1], [0.95, 2.1, 0.1], [0.95, 2.35, -2.8], [-0.95, 2.35, -2.8]);
    });
  });
  for (const [x, z] of [[-896.5, -659.5], [-893, -671.5]]) p.chimney(x, z, roofAt(FACES, x, z) - 0.4, roofAt(FACES, x, z) + 1.4, 1.5, 0.6, 1.38, '#a89c88');
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(spot(D2, A, 31.45, 0.28), spot(D2, A, 51.01, 0.28), front);
  // bare flanks above the lower neighbours and where the front stands forward
  for (const [s, y] of [[31.45, 26.5], [51.01, 26.5]]) { const [u, v] = [spot(D2, A, s, 0.28), spot(D2, A, s, -1.0)]; for (const [m, n] of [[u, v], [v, u]]) p.quad(WALL, [m[0], 0.1, m[1]], [n[0], 0.1, n[1]], [n[0], y + 0.6, n[1]], [m[0], y + 0.6, m[1]], 0.92); }
  lid(p);
  const group = new THREE.Group();
  group.name = 'ebendorferstrasse-4';
  group.add(...backs(meshes(p, data, 'context-1258')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
