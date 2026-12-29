import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3 } from '../heroes/iconicKit';
import { palmette } from '../heroes/ringOrnament';
import { archivolt, joints, keystone } from './arkaden/kit';
import { cheek, dormer, face, gate, lid, rears, tent, turn, urn } from './arkaden/block';
import { arches, balcony, belt, cornice, post, row, shield, type Bay } from './arkaden/house';
import { groin, paving, pier, walk, WHITE, type Paint, type Pier, type Stone } from './arkaden/passage';
import { blocks, bracket, clearStamps, stamp } from './palais-ephrussi/kit';
import { crest, cupola } from './arkaden/roofs';
import { backs } from '../heroes/backs';
import { COURTS, EAST, FACES, NORTH, REAR } from './reichsratsstrasse-5-9/plan';

/**
 * Reichsratsstraße 5-9 and Lichtenfelsgasse 1-3, three arcade houses in one front behind the Parliament.
 * Piers, walls, eaves, roofs: city survey and building model (data.wien.gv.at). Fronts after "Rathausplatz 13" on Wikimedia Commons
 * (southern and middle house and the side to Stadiongasse), with heights and axes measured against the surveyed piers; the walk in
 * Lichtenfelsgasse after "Reichsratsstraße 09a". The northern house repeats the southern one, as its visible part shows.
 */
const SW: Pt2 = [-940.5, -337.86];
const SE: Pt2 = [-914.72, -332.72];
const NE: Pt2 = [-898.95, -413.4];
const NW: Pt2 = [-951.0, -423.75];
const WS: Pt2 = [-956.14, -395.82];
const WALL = '#d8d1bc';
const TRIM = '#dcd5c1';
const LOW = '#c6bda6';
const CUT = '#a79f8b';
const SASH = '#6d4434';
const IRON = '#2a2b2d';
const SLATE = 'slate#55585f';
const ZINC = 'metal#8b9a98';
const SPRING = 5.0;
const L = Math.hypot(NE[0] - SE[0], NE[1] - SE[1]);
/** smooth courses in the Reichsratsstraße, vermiculated ones in the Lichtenfelsgasse */
const STONE: Stone = { rough: '#cbc2ab', smooth: '#d5cdb9', trim: '#dad3c1', wood: '#352f2b', course: 0.5 };
const WORM: Stone = { rough: '#d0c9b8', smooth: '#dfdbd1', trim: '#e3dfd6', wood: '#3a4348', course: 0.5 };
const PALE: Paint = { field: '#e2ded5', edge: '#d6d1c6', line: '#ebe8e0', rib: '#eeebe4', arch: '#dcd8ce', panel: '#cfc9bc', motif: '#ebe8e0', plain: true };
const base = { trim: TRIM, sash: SASH, glass: '#3a464d' };
const zone = { spring: SPRING, y1: 8.7, wall: LOW, trim: TRIM, thick: 1.0, key: 'none' as const, keyTop: 8.2, course: 0.5, beads: false, seams: true, ring: 0.42 };

/** small console over the crown of an arch */
const crown = (p: Part, x: number, y: number): void => stamp(p, 'crown', x, y, 0, (q) => { bracket(q, TRIM, 0, -0.05, 0.62, 0, 0.34, 0.4); q.box(TRIM, -0.3, 0.3, 0.6, 0.74, 0, 0.42); q.detail(0.08, () => palmette(q, TRIM, 0, 0.05, 0.3, 0.3, 0.4, 0.05, 5)); });

/** blank panel framed by scrolls between the windows of the top floor */
const tablet = (p: Part, x: number, y: number): void => stamp(p, 'tablet', x, y, 0, (q) => {
  q.box(TRIM, -0.4, 0.4, -0.78, 0.78, 0, 0.05); q.box(WALL, -0.3, 0.3, -0.62, 0.62, 0.05, 0.07);
  q.detail(0.08, () => { for (const s of [-1, 1]) { q.arc(TRIM, s * 0.42, 0.6, 0.05, 0.16, 0, 0.12, 0, Math.PI * 2, 8); q.arc(TRIM, s * 0.42, -0.66, 0.04, 0.13, 0, 0.11, 0, Math.PI * 2, 8); q.limb(TRIM, [s * 0.44, -0.5, 0.05], [s * 0.4, 0.45, 0.05], 0.05, 0.05, 5); } });
  shield(q, TRIM, 0, 0.82, 0.06, 0.6, 0.3); q.box(TRIM, -0.3, 0.3, -0.92, -0.82, 0, 0.12);
});

/** iron-fenced row of balusters with posts and urns over the cornice; `at` places of dormers that interrupt it */
function parapet(p: Part, x0: number, x1: number, at: number[], urns: number[]): void {
  const y = 26.36;
  const cuts = [...at.map((x): Pt2 => [x - 0.95, x + 0.95]), ...urns.map((x): Pt2 => [x - 0.24, x + 0.24])].sort((a, b) => a[0] - b[0]);
  let s = x0;
  for (const [a, b] of [...cuts, [x1, x1] as Pt2]) { if (a - s > 0.35) p.balustrade(TRIM, s, a, y, 0.92, -0.25, 0.27, 0.22); s = b; }
  for (const x of urns) { p.box(TRIM, x - 0.24, x + 0.24, y - 0.1, y + 1.0, -0.45, 0.02, true); urn(p, TRIM, x, y + 1.0, -0.21, 1.25); }
  for (const x of at) dormer(p, TRIM, SASH, ZINC, x, y + 0.1, -0.1, 1.55, 2.6);
}

/** storeys of the southern and northern house: windows on the axes xs, tablets between those of the top floor */
function storeys(p: Part, l: number, xs: number[], tablets: number[]): void {
  belt(p, TRIM, 0, l, 8.62, 9.1, 0.24, true);
  const w = 1.14;
  const at = (v: number): Bay[] => xs.map((x) => ({ x, w: v }));
  row(p, 0, l, { ...base, wall: LOW, rough: CUT, face: 'joints', course: 0.46, y0: 9.05, y1: 12.4, lo: 9.5, hi: 11.65, frame: 0.24, head: 'key', bays: at(w) });
  belt(p, TRIM, 0, l, 12.3, 12.95, 0.42, true);
  const g = { ...base, wall: WALL, face: 'joints' as const, rough: '#b9b19d', course: 0.44 };
  row(p, 0, l, { ...g, y0: 12.9, y1: 18.0, lo: 13.95, hi: 16.4, frame: 0.24, head: 'gable', frieze: 0.34, gable: 0.62, out: 0.44, bays: at(w) });
  belt(p, TRIM, 0, l, 13.55, 13.78, 0.1);
  for (const x of xs) for (const s of [-1, 1]) bracket(p, TRIM, x + s * 0.72, 13.35, 13.72, 0, 0.2, 0.2);
  row(p, 0, l, { ...g, y0: 18.0, y1: 22.2, lo: 18.4, hi: 20.5, frame: 0.22, head: 'broken', frieze: 0.2, gable: 0.52, out: 0.34, bays: at(1.06) });
  belt(p, TRIM, 0, l, 22.1, 22.5, 0.2, true);
  row(p, 0, l, { ...g, y0: 22.4, y1: 25.0, lo: 22.72, hi: 24.45, frame: 0.18, head: 'none', bays: at(0.96) });
  for (const x of xs) { p.box(TRIM, x - 0.78, x + 0.78, 24.64, 24.76, 0, 0.2); p.box(TRIM, x - 0.84, x + 0.84, 24.76, 24.82, 0, 0.26); }
  for (const x of tablets) tablet(p, x, 23.6);
  cornice(p, TRIM, 0, l, 24.98, 26.36, 1.0, 0.7);
}

/** corner bay: pairs of windows between bossed strips, iron balcony below, stone balcony that turns the corner above; `e` = 1 when the corner is on the right */
function corner(p: Part, l: number, x: number, e: 0 | 1): void {
  const pair = (w: number): Bay[] => [{ x: x - 0.95, w }, { x: x + 0.95, w }];
  belt(p, TRIM, 0, l, 8.3, 8.74, 0.24, true);
  row(p, 0, l, { ...base, wall: LOW, rough: CUT, face: 'joints', course: 0.46, y0: 8.7, y1: 12.4, lo: 8.8, hi: 11.7, frame: 0.26, sill: false, head: 'key', bays: pair(1.0) });
  const [b0, b1] = [x - 2.35, x + 2.35];
  balcony(p, { x0: b0, x1: b1, y: 8.76, d: 1.1, m: TRIM, iron: IRON, h: 1.0, at: [b0 + 0.25, x, b1 - 0.25], drop: 1.05 });
  // turned posts carry the upper balcony at the ends of the lower one
  for (const s of [-1, 1]) stamp(p, 'turned', x + s * 2.35, 8.76, 0.75, (q) => { q.box(TRIM, -0.2, 0.2, 0, 0.35, -0.2, 0.2, true); q.lathe(TRIM, [[0.13, 0.35], [0.19, 0.5], [0.11, 0.65], [0.1, 1.2], [0.17, 1.35], [0.2, 1.75], [0.13, 2.3], [0.1, 2.75], [0.15, 2.85], [0.11, 2.95], [0.2, 3.15]], 0, 0, 12); q.box(TRIM, -0.2, 0.2, 3.15, 3.35, -0.2, 0.2, true); });
  for (const s of [-1, 0, 1]) stamp(p, 'console long', x + s * 2.35, 10.85, 0, (q) => { bracket(q, TRIM, 0, 0, 1.75, 0, s ? 0.7 : 1.15, 0.34); q.detail(0.08, () => palmette(q, TRIM, 0, 0.1, 0.3, 0.3, 0.7, 0.07, 5)); });
  const far = e ? -0.05 : l + 0.05;
  const [u, v] = e ? [far + 0.7, l + 1.25] : [-1.25, far - 0.7];
  p.box(TRIM, u, v, 12.55, 12.98, 0, 1.2, true);
  p.run([[u, 0], [u, 1.2], [v, 1.2], [v, 0]], [[0, 12.5], [0.03, 12.6], [0.03, 12.72], [0.12, 12.84], [0.12, 12.98], [0, 13.0]], TRIM);
  p.balustrade(TRIM, u + 0.05, v - 0.05, 12.98, 0.95, 1.05, 0.25, 0.22);
  for (const c of [u + 0.16, x - 2.3, x + 2.3, v - 0.16]) p.box(TRIM, c - 0.17, c + 0.17, 12.98, 13.96, 0.85, 1.24, true);
  const m = e ? u + 0.1 : v - 0.1;
  p.on(e ? [m, 0.1] : [m, 1.0], e ? [m, 1.0] : [m, 0.1], (q, k) => q.balustrade(TRIM, 0, k, 12.98, 0.95, 0, 0.25, 0.2));
  const g = { ...base, wall: WALL, face: 'joints' as const, rough: '#b9b19d', course: 0.44 };
  row(p, 0, l, { ...g, y0: 12.35, y1: 18.1, lo: 13.02, hi: 16.4, frame: 0.12, sill: false, bays: pair(0.95) });
  for (const s of [-1, 0, 1]) { const c = x + s * 1.78; p.box(TRIM, c - 0.3, c + 0.3, 13.0, 13.9, 0, 0.42); stamp(p, 'order', c, 13.9, 0.24, (q) => { q.column(TRIM, 0, 0, 0, 2.62, 0.17, 12, 0.32); q.detail(0.08, () => palmette(q, TRIM, 0, 2.3, 0.18, 0.28, 0.24, 0.05, 5)); q.box(TRIM, -0.24, 0.24, 2.6, 2.74, -0.24, 0.24); }); }
  p.box(TRIM, x - 2.15, x + 2.15, 16.6, 16.95, 0, 0.46);
  p.run([[x - 2.15, 0.46], [x + 2.15, 0.46]], [[0, 16.88], [0.06, 16.92], [0.14, 17.04], [0.14, 17.1], [-0.46, 17.12]], TRIM);
  // segment gable with a cartouche
  stamp(p, 'segment', x, 17.1, 0, (q) => {
    const r = 2.55; const a = Math.asin(1.85 / r); const c = -r * Math.cos(a);
    q.arc(TRIM, 0, c, r - 0.05, r + 0.13, 0, 0.5, Math.PI / 2 - a, Math.PI / 2 + a, 16); q.arc(TRIM, 0, c, r + 0.13, r + 0.22, 0, 0.6, Math.PI / 2 - a, Math.PI / 2 + a, 16);
    shield(q, TRIM, 0, 0.45, 0.1, 1.7, 0.95);
  });
  row(p, 0, l, { ...g, y0: 18.05, y1: 22.2, lo: 18.4, hi: 20.5, frame: 0.2, bays: pair(0.92) });
  p.box(TRIM, x - 1.9, x + 1.9, 18.05, 18.28, 0, 0.36);
  p.run([[x - 1.85, 0], [x + 1.85, 0]], [[0, 20.75], [0.1, 20.8], [0.14, 21.1], [0.34, 21.2], [0.42, 21.32], [0.42, 21.4], [0, 21.45]], TRIM);
  shield(p, TRIM, x, 21.78, 0.1, 1.9, 0.6);
  belt(p, TRIM, 0, l, 22.1, 22.5, 0.2, true);
  row(p, 0, l, { ...g, y0: 22.4, y1: 25.0, lo: 22.72, hi: 24.45, frame: 0.2, bays: pair(0.92) });
  p.box(TRIM, x - 1.75, x + 1.75, 24.66, 24.84, 0, 0.26);
  for (const [a, b] of [[0.03, 1.15], [l - 1.15, l - 0.03]]) for (const [y0, y1] of [[13.0, 18.0], [18.1, 22.0], [22.5, 24.85]]) blocks(p, TRIM, a, b, y0, y1, 0.44, 0, 0.09, { len: 1.1 });
  cornice(p, TRIM, 0, l, 24.98, 26.36, 1.05, 0.7);
  // tall dormer in front of the dome, pedestals for the figures on both sides
  stamp(p, 'tall dormer', x, 26.36, -0.2, (q) => {
    q.box(TRIM, -1.0, 1.0, 0, 3.05, -2.2, 0);
    q.pane({ x: 0, w: 0.95, lo: 0.95, hi: 2.65 }, 0.02, SASH, 2, 2, 0.06, '#3a464d');
    for (const s of [-1, 1]) { q.box(TRIM, s * 0.78 - 0.2, s * 0.78 + 0.2, 0, 0.8, 0, 0.36); q.column(TRIM, s * 0.78, 0.18, 0.8, 2.85, 0.13, 10, 0.26); q.arc(TRIM, s * 1.22, 0.75, 0.08, 0.36, -0.2, 0.1, 0, Math.PI * 2, 12); q.limb(TRIM, [s * 1.35, 0.9, -0.05], [s * 1.02, 2.3, -0.05], 0.12, 0.07, 6); }
    q.run([[-1.05, 0], [1.05, 0]], [[0, 2.85], [0.36, 2.9], [0.4, 3.05], [0.52, 3.16], [0.52, 3.24], [0, 3.28]], TRIM);
    q.prism(TRIM, [[-1.0, 3.2], [1.0, 3.2], [0.55, 4.0], [-0.55, 4.0]], -0.6, 0.25); shield(q, TRIM, 0, 3.62, 0.27, 1.1, 0.85); q.box(TRIM, -0.7, 0.7, 4.0, 4.12, -0.6, 0.34); urn(q, TRIM, 0, 4.1, -0.1, 0.9); for (const s of [-1, 1]) urn(q, TRIM, s * 0.85, 3.26, 0.15, 0.85);
  });
  const y = 26.36;
  for (const c of [0.45, l - 0.45]) p.box(TRIM, c - 0.45, c + 0.45, y - 0.1, y + 0.98, -0.75, 0.05, true);
  for (const [a, b] of [[0.9, x - 1.45], [x + 1.45, l - 0.9]]) if (b - a > 0.4) p.balustrade(TRIM, a, b, y, 0.92, -0.25, 0.27, 0.22);
}

/** portal between two piers of the middle house: columns, entablature, tablet with a small gable between obelisks; x middle of the passage, 1.43 m wide */
function portal(p: Part, x: number): void {
  p.box(LOW, x - 0.75, x + 0.75, 4.2, 8.6, -1.0, 0.3, true);
  for (const s of [-1, 1]) {
    p.box(TRIM, x + s * 0.86 - 0.14, x + s * 0.86 + 0.14, 0.1, 4.2, 0, 0.42); bracket(p, TRIM, x + s * 0.62, 3.75, 4.25, 0.15, 0.42, 0.2);
    stamp(p, 'portal column', x + s * 1.35, 0, 0.46, (q) => { q.box(TRIM, -0.3, 0.3, 0.1, 1.15, -0.46, 0.3); q.column(TRIM, 0, 0, 1.15, 4.75, 0.21, 14, 0.42); q.detail(0.08, () => { for (const y of [2.2, 2.4]) q.lathe(TRIM, [[0.2, y], [0.25, y + 0.03], [0.25, y + 0.1], [0.2, y + 0.13]], 0, 0, 12); palmette(q, TRIM, 0, 4.32, 0.22, 0.34, 0.32, 0.06, 5); }); q.box(TRIM, -0.3, 0.3, 4.72, 4.86, -0.46, 0.3); });
    p.box(TRIM, x + s * 1.3 - 0.36, x + s * 1.3 + 0.36, 4.8, 5.3, 0, 0.72);
    stamp(p, 'obelisk', x + s * 1.35, 5.72, 0.4, (q) => { q.box(TRIM, -0.18, 0.18, 0, 0.42, -0.18, 0.18, true); q.lathe(TRIM, [[0.18, 0.42], [0.05, 1.5], [0.0, 1.6]], 0, 0, 4); q.ball(TRIM, [0, 1.65, 0], 0.09, 6); });
  }
  p.box(TRIM, x - 1.6, x + 1.6, 4.45, 5.3, 0, 0.5);
  p.run([[x - 1.68, 0], [x - 1.68, 0.7], [x + 1.68, 0.7], [x + 1.68, 0]], [[0, 5.26], [0.04, 5.3], [0.16, 5.48], [0.16, 5.6], [-0.7, 5.72]], TRIM);
  p.box(TRIM, x - 0.85, x + 0.85, 5.6, 7.1, 0, 0.42); p.box('#c9c0aa', x - 0.42, x + 0.42, 5.95, 6.75, 0.42, 0.46);
  for (const s of [-1, 1]) { p.box(TRIM, x + s * 0.66 - 0.12, x + s * 0.66 + 0.12, 5.7, 7.0, 0.42, 0.54); p.arc(TRIM, x + s * 1.02, 5.98, 0.08, 0.28, 0, 0.36, 0, Math.PI * 2, 10); }
  p.run([[x - 0.9, 0], [x + 0.9, 0]], [[0.42, 6.98], [0.56, 7.04], [0.64, 7.14], [0.64, 7.2], [0, 7.24]], TRIM);
  p.prism(TRIM, [[x - 0.85, 7.2], [x + 0.85, 7.2], [x, 7.85]], 0, 0.5); shield(p, TRIM, x, 7.45, 0.5, 0.6, 0.45); urn(p, TRIM, x, 7.72, 0.25, 0.7);
}

/** middle house, 25.9 m broad: single axes at its ends, pairs, three axes in the centre */
function centre(p: Part, l: number, d: number): void {
  const c = l / 2;
  const [e0, e1] = [5.0, l - 5.0];
  const single = [2.47, l - 2.47];
  const two = [7.4, l - 7.4];
  const three = [c - 1.85, c, c + 1.85];
  const part = (x0: number, x1: number, back: number, bays: (w: number) => Bay[], end: boolean) => p.on([x0, -back], [x1, -back], (q, k) => {
    const b = (w: number): Bay[] => bays(w).map((v) => ({ ...v, x: v.x - x0 }));
    belt(q, TRIM, 0, k, 8.62, 9.1, 0.24, true);
    row(q, 0, k, { ...base, wall: LOW, rough: CUT, face: 'joints', course: 0.46, y0: 9.05, y1: 12.4, lo: 9.45, hi: 11.65, frame: 0.22, head: end ? 'key' : 'none', bays: b(end ? 1.1 : 0.85) });
    belt(q, TRIM, 0, k, 12.3, 12.95, 0.42, true);
    const g = { ...base, wall: WALL, face: 'joints' as const, rough: '#b9b19d', course: 0.44 };
    row(q, 0, k, { ...g, y0: 12.9, y1: 18.0, lo: 14.0, hi: 16.2, frame: 0.2, post: 0.36, head: end ? 'broken' : 'none', frieze: 0.24, gable: 0.7, out: 0.42, columns: end, bays: b(end ? 1.05 : 0.88) });
    row(q, 0, k, { ...g, y0: 18.0, y1: 22.2, lo: 18.25, hi: 20.3, frame: 0.2, post: 0.36, head: end ? 'crest' : 'none', frieze: 0.24, gable: 0.6, out: 0.36, bays: b(end ? 1.05 : 0.88) });
    belt(q, TRIM, 0, k, 22.1, 22.5, 0.2, true);
    row(q, 0, k, { ...g, y0: 22.4, y1: 25.0, lo: 22.7, hi: 24.4, frame: 0.18, bays: b(end ? 1.0 : 0.85) });
    cornice(q, TRIM, 0, k, 24.98, 26.36, 0.95, 0.7);
  });
  part(0, e0, d - 0.35, (w) => [{ x: single[0], w }], true);
  part(e1, l, d - 0.35, (w) => [{ x: single[1], w }], true);
  part(e0, e1, d, (w) => [...two.flatMap((x) => [x - 0.62, x + 0.62]), ...three].sort((a, b) => a - b).map((x) => ({ x, w })), false);
  p.on([0, -d], [l, -d], (q) => {
    // heads over the pairs: segment gable below, crest above
    for (const x of two) {
      for (const s of [-1, 0, 1]) post(q, TRIM, x + s * 1.24, 0.24, 13.95, 16.35, true);
      q.box(TRIM, x - 1.5, x + 1.5, 16.35, 16.62, 0, 0.3);
      stamp(q, 'pair gable', x, 16.62, 0, (h) => { h.run([[-1.62, 0], [1.62, 0]], [[0, 0], [0.3, 0.02], [0.44, 0.16], [0.44, 0.22], [0, 0.26]], TRIM); const r = 1.95; const a = Math.asin(1.5 / r); h.arc(TRIM, 0, 0.2 - r * Math.cos(a), r - 0.05, r + 0.16, 0, 0.46, Math.PI / 2 - a, Math.PI / 2 + a, 14); shield(h, TRIM, 0, 0.62, 0.08, 1.4, 0.75); });
      q.run([[x - 1.45, 0], [x + 1.45, 0]], [[0, 20.52], [0.1, 20.58], [0.14, 20.8], [0.34, 20.9], [0.36, 21.02], [0, 21.08]], TRIM); shield(q, TRIM, x, 21.42, 0.08, 1.5, 0.65);
      q.box(TRIM, x - 1.4, x + 1.4, 13.72, 13.88, 0, 0.3);
    }
    // the centre: four upright bands with carved panels between the storeys, crowned by a gable
    for (const y of [17.25, 21.35]) { q.box(TRIM, c - 2.9, c + 2.9, y - 0.45, y + 0.5, 0, 0.08); for (const x of three) shield(q, TRIM, x, y, 0.08, 1.5, 0.75); q.run([[c - 3.0, 0], [c + 3.0, 0]], [[0, y + 0.45], [0.28, y + 0.5], [0.32, y + 0.62], [0, y + 0.68]], TRIM); }
    for (const k of [-1.5, -0.5, 0.5, 1.5]) for (const [y0, y1] of [[13.0, 16.75], [18.0, 20.85]]) post(q, TRIM, c + k * 1.85, 0.42, y0, y1, false);
    // balconies: broad one in the centre on four carved brackets, small ones over the portals
    balcony(q, { x0: c - 3.5, x1: c + 3.5, y: 12.98, d: 1.25, m: TRIM, rail: 'stone', h: 0.92, at: [-2.77, -0.93, 0.93, 2.77].map((k) => c + k), drop: 2.3 });
  });
  for (const x of single) { p.on([0, -d + 0.35], [l, -d + 0.35], (q) => balcony(q, { x0: x - 1.75, x1: x + 1.75, y: 12.98, d: 1.05, m: TRIM, rail: 'stone', h: 0.92, at: [x - 1.15, x + 1.15], drop: 2.4 })); }
  for (const [x, a, b] of [[e0, d, d - 0.35], [e1, d, d - 0.35]]) turn(p, [0, 0], [l, 0], x, a, b, 8.6, 26.3, WALL);
  // roof storey: stone dormers with columns on the ends and in the centre, balusters between
  for (const x of single) stamp(p, 'end dormer', x, 26.36, -d + 0.1, (q) => {
    q.box(TRIM, -1.55, 1.55, 0, 3.6, -1.0, 0); q.pane({ x: 0, w: 1.05, lo: 0.75, hi: 2.75 }, 0.02, SASH, 2, 0, 0.07, '#3a464d');
    for (const s of [-1, 1]) { q.box(TRIM, s * 0.95 - 0.24, s * 0.95 + 0.24, 0, 0.75, 0, 0.44); q.column(TRIM, s * 0.95, 0.22, 0.75, 2.85, 0.15, 12, 0.3); q.arc(TRIM, s * 1.72, 0.7, 0.08, 0.34, -0.4, 0.06, 0, Math.PI * 2, 12); }
    q.run([[-1.6, 0], [1.6, 0]], [[0, 2.85], [0.44, 2.9], [0.5, 3.1], [0.64, 3.2], [0.64, 3.3], [0, 3.34]], TRIM);
    q.prism(TRIM, [[-1.35, 3.3], [1.35, 3.3], [0, 4.15]], -0.6, 0.5); shield(q, TRIM, 0, 3.62, 0.5, 0.8, 0.5); for (const s of [-1, 1]) urn(q, TRIM, s * 1.3, 3.3, 0.2, 0.95);
  });
  p.on([0, -d], [l, -d], (q) => {
    for (const [a, b] of [[e0 + 0.1, c - 3.4], [c + 3.4, e1 - 0.1]]) { const m = (a + b) / 2; q.balustrade(TRIM, a, m - 0.24, 26.36, 0.92, -0.15, 0.27, 0.22); q.balustrade(TRIM, m + 0.24, b, 26.36, 0.92, -0.15, 0.27, 0.22); q.box(TRIM, m - 0.24, m + 0.24, 26.3, 27.36, -0.35, 0.1, true); urn(q, TRIM, m, 27.36, -0.12, 1.2); }
    stamp(q, 'mid dormer', c, 26.36, 0.05, (h) => {
      h.box(TRIM, -3.3, 3.3, 0, 3.0, -0.7, 0);
      for (const x of [-1.85, 0, 1.85]) h.pane({ x, w: 1.05, lo: 0.75, hi: 2.45 }, 0.02, SASH, 2, 0, 0.07, '#3a464d');
      for (const x of [-2.77, -0.93, 0.93, 2.77]) { h.box(TRIM, x - 0.22, x + 0.22, 0, 0.75, 0, 0.42); h.column(TRIM, x, 0.21, 0.75, 2.6, 0.14, 12, 0.28); }
      h.run([[-3.3, 0], [3.3, 0]], [[0, 2.6], [0.42, 2.64], [0.46, 2.8], [0.6, 2.9], [0.6, 3.0], [0, 3.04]], TRIM);
      for (const s of [-1, 1]) { h.arc(TRIM, s * 3.55, 0.75, 0.1, 0.4, -0.4, 0.06, 0, Math.PI * 2, 12); urn(h, TRIM, s * 3.05, 3.0, 0.2, 1.1); }
      h.railing(IRON, -1.9, 1.9, 3.02, 0.9, 0.45, 0.14, 0.03);
      // round window over it, in front of the dome
      h.box(TRIM, -1.0, 1.0, 3.0, 5.3, -0.9, -0.3); h.arc(TRIM, 0, 5.3, 0.01, 1.0, -0.9, -0.3, 0, Math.PI, 14); archivolt(h, TRIM, 0, 5.3, [[0.6, 0.78, 0.1], [0.98, 1.16, 0.22]], -0.3, 0, Math.PI, 14); archivolt(h, TRIM, 0, 5.1, [[0.45, 0.6, 0.12]], -0.3, 0, Math.PI * 2, 18); h.arc('#2f393f', 0, 5.1, 0.001, 0.46, -0.31, -0.28, 0, Math.PI * 2, 16);
      h.pane({ x: 0, w: 0.8, lo: 3.05, hi: 4.3 }, -0.28, SASH, 2, 0, 0.06, '#3a464d');
      for (const s of [-1, 1]) h.arc(TRIM, s * 1.2, 3.55, 0.07, 0.3, -0.7, -0.25, 0, Math.PI * 2, 10);
      urn(h, TRIM, 0, 6.35, -0.6, 0.9);
    });
    // square dome with a flat top behind iron cresting
    const [h0, d0, d1] = [3.35, -0.35, -6.95];
    const k = 9;
    const prof = Array.from({ length: k + 1 }, (_, i): Pt2 => { const t = (i / k) * Math.PI * 0.4; return [Math.cos(t), 32.55 + 4.0 * Math.sin(t)]; });
    q.box('slate#686a70', c - h0, c + h0, 26.3, 32.6, d1, d0, true);
    for (const [y, o] of [[29.4, 0.12], [32.35, 0.26]]) q.run([[c - h0, d1], [c - h0, d0], [c + h0, d0], [c + h0, d1]], [[0, y], [o, y + 0.06], [o, y + 0.24], [0, y + 0.3]], ZINC);
    const zc = (d0 + d1) / 2; const hz = (d0 - d1) / 2;
    const at = (i: number, j: number): V3 => { const [sx, sz] = [[-1, 1], [1, 1], [1, -1], [-1, -1]][j % 4]; return [c + sx * h0 * prof[i][0], prof[i][1], zc + sz * hz * prof[i][0]]; };
    for (let i = 0; i < k; i++) for (let j = 0; j < 4; j++) { q.quad(SLATE, at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)); q.limb(ZINC, at(i, j), at(i + 1, j), 0.13, 0.12, 6); }
    q.quad(ZINC, at(k, 0), at(k, 1), at(k, 2), at(k, 3));
    for (let j = 0; j < 4; j++) { const [a, b] = [at(k, j), at(k, j + 1)]; q.limb(ZINC, a, b, 0.12, 0.12, 6); q.on([a[0], a[2]], [b[0], b[2]], (w, m) => crest(w, m, a[1])); }
    // small steep roofs over the ends
    for (const [a, b] of [[0.15, e0 - 0.1], [e1 + 0.1, l - 0.15]]) { tent(q, SLATE, ZINC, a, b, -5.2, -0.6, 29.9, 3.2, 0.42); const [m, w] = [(a + b) / 2, ((b - a) / 2) * 0.42]; q.on([m - w, -1.95], [m + w, -1.95], (r, t) => crest(r, t, 33.1)); q.on([m + w, -3.85], [m - w, -3.85], (r, t) => crest(r, t, 33.1)); }
  });
}
/** ground floor of the side streets: tall windows between pilasters, a storey of low windows above; `door` = axis of the house door */
function low(p: Part, l: number, xs: number[], door: number): void {
  p.box('#b8b0a0', 0, l, 0.1, 0.95, 0, 0.14);
  row(p, 0, l, { ...base, sash: '#3a342f', wall: LOW, rough: CUT, face: 'joints', course: 0.5, y0: 0.95, y1: 5.2, lo: 1.1, hi: 4.55, frame: 0.14, sill: false, bays: xs.map((x, i) => ({ x, w: i === door ? 1.9 : 1.5, open: i === door, lo: i === door ? 0.95 : 1.1, bare: i === door })) });
  xs.forEach((x, i) => { if (i !== door) for (const s of [-1, 1]) post(p, TRIM, x + s * 1.12, 0.42, 0.95, 4.85, false); });
  belt(p, TRIM, 0, l, 4.8, 5.3, 0.3, true);
  row(p, 0, l, { ...base, wall: LOW, rough: CUT, face: 'joints', course: 0.46, y0: 5.25, y1: 8.7, lo: 6.0, hi: 7.7, frame: 0.2, head: 'key', bays: xs.map((x) => ({ x, w: 0.98 })) });
  for (const x of xs) for (const s of [-1, 1]) bracket(p, TRIM, x + s * 0.6, 5.35, 5.8, 0, 0.26, 0.2);
  const x = xs[door];
  p.wall('#b8b0a0', x - 0.951, x + 0.951, 0.1, 0.96, [{ x, w: 1.9, lo: 0.1, hi: 0.96 }], 0.145, 0.5);
  gate(p, x, 1.9, 0.1, 4.55, -0.3);
  for (const s of [-1, 1]) { p.box(TRIM, x + s * 1.3 - 0.27, x + s * 1.3 + 0.27, 0.1, 1.2, 0, 0.4); p.column(TRIM, x + s * 1.3, 0.2, 1.2, 4.7, 0.19, 12, 0.4); }
  p.box(TRIM, x - 1.7, x + 1.7, 4.7, 5.25, 0, 0.5); p.run([[x - 1.7, 0], [x + 1.7, 0]], [[0.5, 5.2], [0.62, 5.3], [0.7, 5.42], [0.7, 5.5], [0, 5.52]], TRIM);
  p.prism(TRIM, [[x - 1.65, 5.48], [x + 1.65, 5.48], [x, 6.3]], 0, 0.5); shield(p, TRIM, x, 5.82, 0.5, 0.9, 0.5);
}

const open = (list: Pier[]) => list.slice(0, -1).map((a, i) => ({ c: (a.x1 + list[i + 1].x0) / 2, r: (list[i + 1].x0 - a.x1) / 2 }));

function fronts(p: Part): void {
  const gaps = open(EAST);
  const t0 = 7.1; const t1 = L - 7.1;
  const [m0, m1] = [28.1, 54.0];
  const six = (l: number) => Array.from({ length: 6 }, (_, i) => 2.5 + ((l - 5.0) * i) / 5);
  const between = (xs: number[], l: number) => [1.0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), l - 1.0];
  const bay = (q: Part, l: number, c: number, r: number, e: 0 | 1) => { arches(q, 0, l, { ...zone, y1: 8.35, at: [{ x: c, r }] }); crown(q, c, SPRING + r + 0.38); corner(q, l, c, e); };
  face(p, SE, NE, 0, t0, 0.07, (q, l) => bay(q, l, gaps[0].c, gaps[0].r, 0));
  face(p, SE, NE, t1, L, 0, (q, l) => bay(q, l, gaps[12].c - t1, gaps[12].r, 1));
  const three = (x0: number, x1: number, list: number[], d: number) => face(p, SE, NE, x0, x1, d, (q, l) => {
    arches(q, 0, l, { ...zone, at: list.map((i) => ({ x: gaps[i].c - x0, r: gaps[i].r })) });
    for (const i of list) crown(q, gaps[i].c - x0, SPRING + gaps[i].r + 0.38);
    const xs = six(l);
    storeys(q, l, xs, between(xs, l));
    parapet(q, 0.1, l - 0.1, [l * 0.2, l * 0.5, l * 0.8], [l * 0.35, l * 0.65, l - 0.4]);
  });
  three(t0, m0, [1, 2, 3], 0.38);
  three(m1, t1, [9, 10, 11], 0.33);
  // middle house: arches and doorways below
  face(p, SE, NE, m0, m1, 0.35, (q, l) => {
    const mid = [5, 6, 7].map((i) => ({ x: gaps[i].c - m0, r: gaps[i].r }));
    arches(q, 5.0, l - 5.0, { ...zone, at: mid });
    for (const v of mid) crown(q, v.x, SPRING + v.r + 0.38);
    q.on([0, 0.35], [l, 0.35], (w) => { for (const [a, b] of [[0, 5.0], [l - 5.0, l]]) { w.flat(LOW, a, b, SPRING, 8.7, 0); joints(w, CUT, a, b, SPRING + 0.02, 8.6, 0.5, [], 1.0); } for (const i of [4, 8]) portal(w, gaps[i].c - m0); });
    for (const x of [5.0, l - 5.0]) turn(q, [0, 0], [l, 0], x, 0, -0.35, SPRING, 8.7, LOW);
    centre(q, l, 0);
  });
  for (const x of [t0, m0, m1, t1]) turn(p, SE, NE, x, x === t0 || x === t1 ? 0 : -0.02, 0.4, SPRING, 26.3, WALL);
  // Lichtenfelsgasse: six arches with two axes over each
  const g = open(NORTH);
  const l1 = Math.hypot(NW[0] - NE[0], NW[1] - NE[1]);
  const [n0, n1] = [7.1, l1 - 7.2];
  face(p, NE, NW, 0, n0, 0.1, (q, l) => bay(q, l, g[0].c, g[0].r, 0));
  face(p, NE, NW, n1, l1, 0.16, (q, l) => bay(q, l, g[7].c - n1, g[7].r, 1));
  face(p, NE, NW, n0, n1, 0.71, (q, l) => {
    const at = g.slice(1, 7).map(({ c, r }) => ({ x: c - n0, r }));
    arches(q, 0, l, { ...zone, seams: false, rough: '#c9c0aa', at });
    for (const v of at) crown(q, v.x, SPRING + v.r + 0.38);
    const xs = at.flatMap((v) => [v.x - 1.55, v.x + 1.55]);
    storeys(q, l, xs, at.slice(1).map((v, i) => (v.x + at[i].x) / 2));
    parapet(q, 0.1, l - 0.1, at.map((v) => v.x), at.slice(1).map((v, i) => (v.x + at[i].x) / 2));
  });
  for (const x of [n0, n1]) turn(p, NE, NW, x, 0.08, 0.73, SPRING, 26.3, WALL);
  // Stadiongasse and Bartensteingasse: end arch of the walk, then a front without arcade
  const l2 = Math.hypot(SE[0] - SW[0], SE[1] - SW[1]);
  const s0 = l2 - 7.07;
  face(p, SW, SE, s0, l2, 0, (q, l) => { bay(q, l, l - 3.65, 1.74, 1); cheek(q, LOW, STONE.rough, TRIM, 0, l - 5.39, SPRING); });
  face(p, SW, SE, 0, s0, 0.63, (q, l) => { const xs = six(l).map((x) => 1.75 + ((x - 2.5) * (l - 3.5)) / (l - 5)); low(q, l, xs, 0); storeys(q, l, xs, xs.slice(1).map((x, i) => (x + xs[i]) / 2)); parapet(q, 0.1, l - 0.1, [l * 0.2, l * 0.5, l * 0.8], [l * 0.35, l * 0.65]); });
  turn(p, SW, SE, s0, 0, 0.65, 0.1, 26.3, WALL);
  const l3 = Math.hypot(WS[0] - NW[0], WS[1] - NW[1]);
  face(p, NW, WS, 0, 7.1, 0, (q, l) => { bay(q, l, 3.7, 1.74, 0); cheek(q, LOW, STONE.rough, TRIM, 5.44, l, SPRING); });
  face(p, NW, WS, 7.1, l3, 0.12, (q, l) => { const xs = Array.from({ length: 7 }, (_, i) => 1.65 + ((l - 3.3) * i) / 6); low(q, l, xs, 3); storeys(q, l, xs, xs.slice(1).map((x, i) => (x + xs[i]) / 2)); parapet(q, 0.1, l - 0.1, [l * 0.22, l * 0.5, l * 0.78], [l * 0.36, l * 0.64]); });
  turn(p, NW, WS, 7.1, 0, 0.14, 0.1, 26.3, WALL);
}

function passage(p: Part): void {
  p.on(SE, NE, (q) => {
    EAST.forEach((v) => pier(q, STONE, v, SPRING));
    const set = { stone: STONE, paint: PALE, back: 5.7, spring: SPRING, thick: 1.0 };
    walk(q, { ...set, piers: EAST.slice(0, 5), ends: [0.6, 28.0], behind: (i) => (i === 3 ? 'door' : 'shop'), name: (i) => (i === 1 || i === 2 ? 'Bank' : ''), lamp: (i) => i % 2 === 0 });
    walk(q, { ...set, piers: EAST.slice(5, 9), ends: [32.3, 49.8], behind: (i) => (i === 1 ? 'door' : 'shop'), name: (i) => (i === 2 ? 'Café' : ''), lamp: (i) => i === 1 });
    walk(q, { ...set, piers: EAST.slice(9), ends: [54.0, L - 5.62], paint: (i) => (i === 3 ? WHITE : PALE), behind: (i) => (i === 3 ? 'open' : i === 0 ? 'door' : 'shop'), lamp: (i) => i % 2 === 1 });
    // the narrow bays behind the portals
    for (const [i, a, b] of [[4, 28.0, 32.3], [8, 49.8, 54.0]]) {
      const [x0, x1] = [EAST[i].x1, EAST[i + 1].x0];
      groin(q, PALE, x0, x1, -5.7, -1.5, SPRING, 2.1);
      q.flat(STONE.smooth, a, b, 0.1, SPRING + 2.6, -5.7); q.flat(STONE.smooth, x0, x1, 4.2, SPRING + 0.6, -1.35);
      q.on([x1 + 0.3, -1.42], [x0 - 0.3, -1.42], (w, k) => { w.wall(STONE.smooth, 0, k, 3.9, SPRING + 2.6, [{ x: k / 2, w: x1 - x0, lo: 3.9, hi: 4.2 }], 0, 0.3); w.box(STONE.trim, 0, k, 4.2, 4.4, 0, 0.12); });
      q.pilaster(STONE.trim, (x0 + x1) / 2, 0.9, 0.9, 4.6, -5.7, 0.1); q.box('#4c463f', (x0 + x1) / 2 - 0.32, (x0 + x1) / 2 + 0.32, 1.5, 2.6, -5.7, -5.55);
    }
    q.box(STONE.smooth, 0.6, 1.4, 0.1, 8, -5.85, -5.35, true);
    paving(q, 0, L, 0, 5.7, EAST.filter((_, i) => i % 13).map((v) => (v.x0 + v.x1) / 2), '#cbc5b8', '#8b8982');
  });
  p.on(NE, NW, (q) => {
    const list = NORTH.slice(1);
    NORTH.slice(1).forEach((v) => pier(q, WORM, v, SPRING));
    const n = list.length;
    walk(q, { piers: NORTH, stone: WORM, back: 5.62, spring: SPRING, thick: 1.0, ends: [5.7, 52.4], vault: (i) => i > 0, paint: (i) => (i === n - 1 ? WHITE : PALE), behind: (i) => (i ? (i % 3 === 1 ? 'door' : 'shop') : 'open'), lamp: () => false });
    // round balconies in the arches at the back, lanterns on brackets at the piers, relief ovals in the crowns
    open(NORTH).slice(1).forEach(({ c }) => {
      q.on([c - 3, -5.62], [c + 3, -5.62], (w) => { balcony(w, { x0: 0.85, x1: 5.15, y: 4.75, d: 0.95, m: WORM.trim, iron: IRON, h: 1.0, at: [1.15, 4.85], drop: 0.85 }); });
    });
    NORTH.slice(2, 8).forEach((v) => bracketLamp(q, (v.x0 + v.x1) / 2, -v.d1));
    q.box(WORM.smooth, 51.6, 52.4, 0.1, 8, -5.75, -5.25, true); q.box(WORM.smooth, 5.62, 6.0, 0.1, 8, -6.1, -5.6, true);
    paving(q, 0, 52.9, 0, 5.62, NORTH.slice(1).map((v) => (v.x0 + v.x1) / 2), '#cfcbc2', '#7f8a91');
  });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  passage(p);
  fronts(p);
  const high = (f: V3[]) => Math.max(...f.map((v) => v[2]));
  lid(p, FACES, 25.6, SLATE, 'metal#8b9596', '#9a978f', [[SW, SE, NE, NW, WS], ...COURTS], (f) => high(f) < 32.6);
  p.on(SE, NE, (q) => { const a = new Part(); cupola(a, [3.5, -3.5], 0, { skin: 'slate#6f7f80', rib: ZINC }); cupola(a, [L - 3.5, -3.5], 0, { skin: 'slate#6f7f80', rib: ZINC }); q.add(a, 0, 0, 0); });
  // steep square roof over the western corner
  p.on(NE, NW, (q) => { const [a, b] = [46.5, 51.9]; q.box('#8d8b86', a, b, 26, 31.7, -6.4, -1.0, true); q.run([[a, -6.4], [a, -1.0], [b, -1.0], [b, -6.4]], [[0, 31.4], [0.22, 31.5], [0.22, 31.75], [0, 31.8]], ZINC); tent(q, SLATE, ZINC, a, b, -6.4, -1.0, 31.7, 4.6, 0.4); q.on([48.1, -2.6], [50.3, -2.6], (r, t) => crest(r, t, 36.3)); });
  rears(p, REAR.filter(([ax, az, bx, bz]) => !rim(ax, az, bx, bz)), [[1.3, 3.4], [5.8, 7.7], [9.4, 11.5], [13.9, 16.2], [18.4, 20.4], [22.6, 24.3]], '#d9d2c0', '#cbc3af', '#dcd7cb');
  for (const c of COURTS) p.volume(c, 0, 0.24, '#a29c90', null);
  const group = new THREE.Group();
  group.name = 'reichsratsstrasse-5-9';
  group.add(...backs(meshes(p, data, 'context-1163')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
/** walls of Stadiongasse and Bartensteingasse are fronts of their own */
const rim = (ax: number, az: number, bx: number, bz: number): boolean => [[SW, SE], [NW, WS]].some(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[ax, az], [bx, bz]].every(([x, z]) => Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l < 0.9); });
/** lantern on a scrolled iron arm at the inner side of a pier */
const bracketLamp = (p: Part, x: number, z: number): void => stamp(p, 'arm lamp', x, 3.1, z, (q) => {
  q.box(IRON, -0.09, 0.09, -0.35, 0.35, -0.12, 0); q.limb(IRON, [0, 0.1, -0.05], [0, 0.1, -1.0], 0.03, 0.03, 6); q.on([0, 0], [0, -0.9], (s) => { for (const c of [0.28, 0.6]) s.arc(IRON, c, -0.08, 0.1, 0.13, -0.012, 0.012, 0, Math.PI * 2, 12); });
  q.lathe(IRON, [[0.02, 0.05], [0.14, 0.16], [0.17, 0.24]], 0, -1.0, 6); q.lathe('lamp#e9e2c4', [[0.16, 0.24], [0.2, 0.8]], 0, -1.0, 6); q.lathe(IRON, [[0.24, 0.8], [0.24, 0.85], [0.16, 0.98], [0.06, 1.1], [0.07, 1.2], [0.01, 1.35]], 0, -1.0, 6);
});
