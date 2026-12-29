import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { palmette, rosette } from '../heroes/ringOrnament';
import { archivolt, tendril } from './arkaden/kit';
import { cheek, dormer, face, lid, rears, street, turn } from './arkaden/block';
import { arches, belt, cornice, row, shield, type Bay } from './arkaden/house';
import { GREY, paving, pier, walk, type Stone } from './arkaden/passage';
import { bracket, capital, clearStamps, stamp } from './palais-ephrussi/kit';
import { backs } from '../heroes/backs';
import { COURTS, FACES, REAR, SOUTH } from './friedrich-schmidt-platz-8/plan';

/**
 * Friedrich-Schmidt-Platz 8-9 (Palais Obentraut), arcade house of 1882-83 beside the City Hall.
 * Piers, walls, eaves: city survey and building model (data.wien.gv.at). Fronts after "Friedrich-Schmidt-Platz 8-9 - 4" on Wikimedia
 * Commons, whose heights and axes were measured against the surveyed piers. The western front mirrors the eastern one.
 */
const SW: Pt2 = [-1041, -653.2];
const SE: Pt2 = [-997.2, -644.6];
const E0: Pt2 = [-997.75, -644.75];
const E1: Pt2 = [-992.79, -673.33];
const W0: Pt2 = [-1035.71, -681.81];
const W1: Pt2 = [-1040.65, -653.25];
const WALL = '#d3d0c8';
const TRIM = '#dcd9d1';
const LOW = '#c3bfb5';
const ROUGH = '#b9b4a9';
const SASH = '#4b3a2f';
const SLATE = 'slate#50535a';
const ZINC = 'metal#aab6bd';
const STONE: Stone = { rough: '#bbb6ab', smooth: '#cdc9bf', trim: '#d2cec4', wood: '#3a332d', course: 0.5 };
const SPRING = 5.0;
const base = { trim: TRIM, sash: SASH, glass: '#3a464d' };

/** window with a small column on each side, carved lower third, on a pedestal */
function flank(p: Part, x: number): void {
  stamp(p, 'flank', x, 13.75, 0, (q) => {
    q.box(TRIM, -0.17, 0.17, -0.75, 0.06, 0, 0.42);
    q.column(TRIM, 0, 0.23, 0.05, 2.9, 0.125, 10, 0.26);
    q.lathe(TRIM, [[0.14, 0.2], [0.16, 0.5], [0.15, 0.85], [0.17, 0.9], [0.14, 0.95]], 0, 0.23, 10);
    q.detail(0.08, () => { rosette(q, TRIM, 0, 0.55, 0.36, 0.1); palmette(q, TRIM, 0, 2.62, 0.36, 0.24, 0.24, 0.04, 5); });
    q.box(TRIM, -0.16, 0.16, 2.9, 3.05, 0, 0.42);
  });
}

/** storeys over the arcade; bays with two lights or one */
function storeys(p: Part, l: number, bays: Bay[], quiet = false): void {
  belt(p, TRIM, 0, l, 8.7, 9.2, 0.22);
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.5, len: 1.7, y0: 9.15, y1: 12.45, lo: 9.35, hi: 11.75, frame: 0.2, post: 0.36, sill: false, bays });
  for (const { x } of bays) tendril(p, TRIM, x - 0.7, x + 0.7, 12.1, 0.3, 0.05);
  belt(p, TRIM, 0, l, 12.4, 12.95, 0.42, true);
  const g = { ...base, wall: WALL, face: 'joints' as const, rough: '#b0aca2', course: 0.42 };
  row(p, 0, l, { ...g, y0: 12.95, y1: 18.1, lo: 13.9, hi: 16.4, frame: 0.1, post: 0.5, sill: false, bays });
  for (const b of bays) {
    const h = b.w / 2;
    const parts = b.parts ?? 1;
    const step = (b.w + 0.5) / parts;
    for (let k = 0; k <= parts; k++) flank(p, b.x - h - 0.25 + k * step);
    p.balustrade(TRIM, b.x - h, b.x + h, 13.0, 0.8, 0.16, 0.26, 0.2);
    p.box(TRIM, b.x - h - 0.5, b.x + h + 0.5, 13.72, 13.86, 0, 0.44);
    const e = h + 0.5;
    p.box(TRIM, b.x - e, b.x + e, 16.78, 17.05, 0, 0.36); p.detail(0.06, () => { for (let k = 0; k < 2 * parts + 1; k++) rosette(p, TRIM, b.x - e + ((k + 0.5) * 2 * e) / (2 * parts + 1), 16.92, 0.36, 0.09); });
    p.run([[b.x - e - 0.1, 0], [b.x + e + 0.1, 0]], [[0.36, 17.02], [0.46, 17.08], [0.56, 17.2], [0.56, 17.26], [0, 17.28]], TRIM);
    const t = parts > 1 ? 0.95 : 0.78;
    p.prism(TRIM, [[b.x - e, 17.26], [b.x + e, 17.26], [b.x, 17.24 + t]], 0, 0.22);
    for (const s of [-1, 1]) { const o: Pt2[] = [[b.x + s * (e + 0.14), 17.26], [b.x + s * (e + 0.14), 17.38], [b.x, 17.36 + t], [b.x, 17.22 + t]]; p.prism(TRIM, s > 0 ? o : o.reverse(), 0, 0.58); }
    shield(p, TRIM, b.x, 17.52, 0.22, 0.8, 0.4);
  }
  belt(p, TRIM, 0, l, 18.05, 18.3, 0.12);
  row(p, 0, l, { ...g, y0: 18.3, y1: 22.45, lo: 18.6, hi: 20.95, frame: 0.2, post: 0.34, head: quiet ? 'slab' : 'crest', frieze: 0.26, gable: 0.6, out: 0.36, bays });
  belt(p, TRIM, 0, l, 22.35, 22.7, 0.18, true);
  row(p, 0, l, { ...g, y0: 22.7, y1: 25.95, lo: 23.35, hi: 25.35, frame: 0.17, post: 0.3, head: 'none', bays });
  for (const { x, w } of bays) for (const s of [-1, 1]) { p.detail(0.05, () => { p.box(TRIM, x + s * (w / 2 + 0.3) - 0.1, x + s * (w / 2 + 0.3) + 0.1, 23.6, 25.6, 0, 0.07); for (const y of [24.0, 24.6, 25.2]) rosette(p, TRIM, x + s * (w / 2 + 0.3), y, 0.07, 0.09); }); }
  cornice(p, TRIM, 0, l, 25.9, 27.3, 1.05, 0.74);
}

/** tall scrolled gable over the cornice, five metres broad, with panels and round lights */
function gableau(p: Part, x: number): void {
  stamp(p, 'big gable', x, 27.3, 0.05, (q) => {
    const tier = (y0: number, y1: number, h: number) => {
      q.box(TRIM, -h, h, y0, y1, -1.2, 0);
      q.run([[-h, 0], [h, 0]], [[0, y1 - 0.2], [0.14, y1 - 0.12], [0.24, y1 - 0.02], [0.24, y1 + 0.06], [0, y1 + 0.1]], TRIM);
    };
    tier(0, 2.7, 2.45); tier(2.75, 4.9, 1.45); tier(4.95, 6.1, 0.95);
    q.prism(TRIM, [[-0.95, 6.1], [0.95, 6.1], [0, 6.6]], -0.4, 0.2); archivolt(q, TRIM, 0, 6.45, [[0.01, 0.42, 0.14], [0.42, 0.55, 0.22]]);
    q.limb('#2d3032', [0, 6.9, 0], [0, 8.2, 0], 0.04, 0.012, 5); q.ball('#2d3032', [0, 7.4, 0], [0.16, 0.16, 0.05], 7);
    for (const s of [-1, 1]) {
      // side scrolls, tall panels between slim pilasters
      q.arc(TRIM, s * 2.0, 3.2, 0.12, 0.5, -0.4, 0.05, 0, Math.PI * 2, 14); q.prism(TRIM, s > 0 ? [[1.4, 2.8], [2.35, 2.8], [1.45, 4.7]] : [[-1.45, 4.7], [-2.35, 2.8], [-1.4, 2.8]], -0.4, 0);
      q.arc(TRIM, s * 1.25, 5.2, 0.06, 0.28, -0.4, 0.04, 0, Math.PI * 2, 12);
      q.urn(TRIM, s * 2.3, 2.8, -0.3, 1.0);
      for (const c of [0.62, 2.2]) q.pilaster(TRIM, s * c, 0.24, 0.25, 2.5, 0, 0.12);
      q.box(TRIM, s * 1.42 - 0.5, s * 1.42 + 0.5, 0.45, 2.25, 0, 0.05); shield(q, TRIM, s * 1.42, 1.35, 0.05, 0.7, 1.5);
      for (const c of [0.62, 1.28]) q.pilaster(TRIM, s * c, 0.2, 2.95, 4.7, 0, 0.1);
      shield(q, TRIM, s * 0.95, 3.8, 0.02, 0.4, 1.3);
    }
    for (const [y, r] of [[1.4, 0.36], [3.85, 0.32], [5.45, 0.24]]) { archivolt(q, TRIM, 0, y, [[r, r + 0.1, 0.1]], 0, 0, Math.PI * 2, 18); q.arc('#2f393f', 0, y, 0.001, r, -0.02, 0.012, 0, Math.PI * 2, 16); }
  });
}

/** porch round a corner arch: two columns with carved drums, entablature with a shield between masks */
function porch(p: Part, c: number): void {
  for (const s of [-1, 1]) stamp(p, 'porch column', c + s * 2.05, 0, 0, (q) => {
    q.box(TRIM, -0.46, 0.46, 0.1, 0.55, 0, 1.0); q.box(TRIM, -0.4, 0.4, 0.55, 1.75, 0, 0.92); q.box(TRIM, -0.46, 0.46, 1.72, 1.92, 0, 1.0);
    const z = 0.5;
    const r = 0.29;
    q.lathe(TRIM, [[r * 1.4, 1.92], [r * 1.4, 2.02], [r * 1.15, 2.08], [r * 1.25, 2.16], [r * 1.06, 2.24], [r * 1.06, 3.5], [r * 1.2, 3.54], [r * 1.2, 3.64], [r, 3.7], [r, 5], [r * 0.88, 6.55], [r * 1.0, 6.6], [r * 0.86, 6.68], [r * 0.86, 7.0], [r * 1.2, 7.2]], 0, z, 18);
    q.detail(0.08, () => { for (let i = 0; i < 8; i++) { const a = -1.2 + (i % 4) * 0.8; const w = new Part(); rosette(w, TRIM, 0, 0, 0, 0.12); q.add(w, Math.sin(a) * r * 1.05, 2.6 + Math.floor(i / 4) * 0.5, z + Math.cos(a) * r * 1.05, a); } });
    for (const a of [-Math.PI / 2, 0, Math.PI / 2]) { const w = new Part(); capital(w, TRIM, 0, 0, 0.6, 0.5, 0.25); q.add(w, 0, 6.66, z, a); }
    q.box(TRIM, -0.42, 0.42, 7.22, 7.34, 0, 0.95);
  });
  p.box(TRIM, c - 2.5, c + 2.5, 7.32, 7.95, 0, 0.88);
  p.run([[c - 2.5, 0], [c - 2.5, 0.88], [c + 2.5, 0.88], [c + 2.5, 0]], [[0, 7.7], [0.08, 7.76], [0.24, 7.96], [0.24, 8.1], [-0.4, 8.16]], TRIM);
  p.box(TRIM, c - 2.4, c + 2.4, 7.94, 8.12, 0, 0.88);
  shield(p, TRIM, c, 8.6, 0.55, 1.5, 0.9);
  for (const s of [-1, 1]) { shield(p, TRIM, c + s * 1.15, 8.5, 0.5, 0.9, 0.6); shield(p, TRIM, c + s * 2.05, 8.5, 0.6, 0.6, 0.65); shield(p, TRIM, c + s * 1.45, 6.9, 0.06, 0.6, 0.55); }
}

/** wall of a corner with one single window in every storey, before the round tower */
function flankwall(p: Part, l: number, x: number): void {
  storeys(p, l, [{ x, w: 1.05 }], true);
  p.balustrade(TRIM, 0.3, l, 13.0, 0.95, 0.95, 0.28, 0.2);
  p.box(TRIM, 0.2, l, 12.75, 13.02, 0, 1.12, true);
  for (const d of [-1.05, 1.05]) { stamp(p, 'term', x + d, 9.2, 0, (q) => { bracket(q, TRIM, 0, -0.1, 0.7, 0, 0.45, 0.42); q.prism(TRIM, [[-0.15, 0.7], [0.15, 0.7], [0.24, 2.3], [-0.24, 2.3]], 0, 0.3); q.box(TRIM, -0.3, 0.3, 2.3, 2.48, 0, 0.5); bracket(q, TRIM, 0, 2.45, 3.55, 0, 0.95, 0.44); }); }
}

/** round tower on the corner, from a bowl over the first floor to a ribbed dome with a lantern and a spire; `turnTo` faces the diagonal */
function tower(p: Part, x: number, z: number, turnTo: number): void {
  const q = new Part();
  const R = 2.15;
  const n = 12;
  q.lathe(TRIM, [[0.05, 9.3], [0.2, 9.4], [0.3, 9.6], [0.16, 9.8], [0.22, 10.1], [0.34, 10.5], [0.2, 10.9], [0.3, 11.1], [0.9, 11.6], [1.1, 11.9], [1.05, 12.0], [1.7, 12.35], [2.5, 12.7], [3.0, 12.78], [3.0, 13.02], [2.0, 13.03]], 0, 0, 28);
  q.detail(0.08, () => { for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14; q.limb(TRIM, [Math.sin(a) * 0.4, 11.2, Math.cos(a) * 0.4], [Math.sin(a) * 1.08, 11.85, Math.cos(a) * 1.08], 0.035, 0.08, 5); } });
  // balcony round the main floor
  for (let i = -6; i < 6; i++) { const [a, b] = [i, i + 1].map((k) => (k * Math.PI) / 12); q.on([Math.sin(a) * 2.8, Math.cos(a) * 2.8], [Math.sin(b) * 2.8, Math.cos(b) * 2.8], (s, l) => s.balustrade(TRIM, 0, l, 13.02, 0.92, 0, 0.26, 0.2)); }
  const at = (i: number): Pt2 => { const a = ((i - 0.5) * Math.PI * 2) / n; return [Math.sin(a) * R, Math.cos(a) * R]; };
  for (let i = -4; i <= 4; i++) q.on(at(i), at(i + 1), (s, l) => {
    const lit = i % 2 === 0;
    const c = l / 2;
    for (const [y0, y1, lo, hi] of [[12.95, 18.1, 13.95, 16.5], [18.1, 22.45, 18.7, 21.0], [22.45, 27.0, 23.4, 25.5]]) row(s, -0.001, l + 0.001, { ...base, wall: WALL, y0, y1, lo, hi, frame: 0.07, sill: false, bays: lit ? [{ x: c, w: 0.92 }] : [] });
    if (lit) for (const y of [17.45, 22.0]) shield(s, TRIM, c, y - 0.05, 0.02, 0.85, 0.5);
    else { flank(s, c - 0.3); flank(s, c + 0.3); s.box(TRIM, c - 0.32, c + 0.32, 18.5, 21.2, 0, 0.08); shield(s, TRIM, c, 19.9, 0.08, 0.5, 2.2); s.box(TRIM, c - 0.24, c + 0.24, 23.1, 25.7, 0, 0.16); shield(s, TRIM, c, 24.6, 0.16, 0.42, 1.7); }
    if (lit) { s.box(TRIM, 0.08, l - 0.08, 27.75, 29.0, 0.02, 0.09); shield(s, TRIM, c, 28.4, 0.09, 0.8, 0.8); }
  });
  for (const [y, d] of [[12.85, 0.2], [16.8, 0.3], [18.05, 0.35], [21.35, 0.25], [22.4, 0.35], [25.8, 0.25], [26.6, 0.55]]) q.lathe(TRIM, [[R - 0.05, y - 0.12], [R + d * 0.4, y], [R + d, y + 0.16], [R + d, y + 0.28], [R - 0.05, y + 0.32]], 0, 0, 36);
  q.detail(0.09, () => { for (let i = 0; i < 40; i++) { const a = (i * Math.PI) / 20; q.box(TRIM, 0, 0, 0, 0, 0, 0); const w = new Part(); w.box(TRIM, -0.07, 0.07, 26.3, 26.52, 0, 0.16); q.add(w, Math.sin(a) * (R - 0.02), 0, Math.cos(a) * (R - 0.02), a); } });
  q.lathe(TRIM, [[R + 0.02, 26.85], [R + 0.02, 29.2], [R + 0.25, 29.35], [R + 0.25, 29.5], [R - 0.1, 29.6]], 0, 0, 36);
  const prof: Pt2[] = Array.from({ length: 11 }, (_, i): Pt2 => { const t = (i / 10) * Math.PI * 0.4; return [(R - 0.1) * Math.cos(t), 29.55 + 4.6 * Math.sin(t)]; });
  q.lathe(SLATE, prof, 0, 0, 24);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4;
    for (let k = 0; k < 10; k++) for (const e of [-0.09, 0, 0.09]) { const [u, v] = [prof[k], prof[k + 1]]; q.limb(ZINC, [Math.sin(a + e) * u[0], u[1], Math.cos(a + e) * u[0]], [Math.sin(a + e) * v[0], v[1], Math.cos(a + e) * v[0]], 0.1, 0.09, 5); }
    if (i % 2) continue;
    const b = (i * Math.PI) / 4;
    const o = new Part();
    o.arc(ZINC, 0, 0, 0.27, 0.45, -0.5, 0.12, 0, Math.PI * 2, 16); o.arc('#2c363c', 0, 0, 0.001, 0.28, -0.1, 0.03, 0, Math.PI * 2, 14); for (const s of [-1, 1]) o.arc(ZINC, s * 0.34, 0.42, 0.04, 0.16, 0, 0.14, 0, Math.PI * 2, 8);
    q.add(o, Math.sin(b) * 1.95, 31.0, Math.cos(b) * 1.95, b);
  }
  const T = prof[10];
  q.lathe(ZINC, [[T[0] + 0.05, T[1] - 0.05], [T[0] + 0.3, T[1] + 0.3], [T[0] + 0.3, T[1] + 0.5], [T[0], T[1] + 0.65], [0.1, T[1] + 0.7]], 0, 0, 16);
  const y = T[1] + 0.65;
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; q.limb(ZINC, [Math.sin(a) * 0.52, y, Math.cos(a) * 0.52], [Math.sin(a) * 0.52, y + 1.45, Math.cos(a) * 0.52], 0.07, 0.06, 6); }
  q.lathe('#3b4348', [[0.2, y], [0.2, y + 1.5]], 0, 0, 8);
  q.lathe(ZINC, [[0.45, y + 1.35], [0.72, y + 1.5], [0.72, y + 1.62], [0.5, y + 1.7], [0.3, y + 3.0], [0.1, y + 4.7], [0.2, y + 4.8], [0.05, y + 5.0]], 0, 0, 8);
  q.ball(ZINC, [0, y + 5.15, 0], 0.17, 8); q.limb('#2d3032', [0, y + 5.2, 0], [0, y + 6.4, 0], 0.03, 0.012, 5);
  p.add(q, x, 0, z, turnTo);
}

function fronts(p: Part): void {
  const zone = { spring: SPRING, y1: 8.75, wall: LOW, trim: TRIM, rough: ROUGH, thick: 1.0, key: 'mask' as const, keyTop: 8.5, course: 0.5, beads: false };
  const gaps = SOUTH.slice(0, -1).map((a, i) => ({ c: (a.x1 + SOUTH[i + 1].x0) / 2, r: (SOUTH[i + 1].x0 - a.x1) / 2 }));
  const [t0, t1] = [7.35, 36.85];
  const L = 44.6;
  face(p, SW, SE, 0, t0, -0.15, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: gaps[0].c, r: gaps[0].r, up: 0.3 }] }); porch(q, gaps[0].c); });
  // storeys of the corner pieces run towards the towers
  const flip = (a: Pt2, b: Pt2, x0: number, x1: number, x: number) => face(p, a, b, x0, x1, -0.15, (q, l) => flankwall(q, l, x));
  flip(SW, SE, 0, t0, 5.0);
  flip(SW, SE, t1, L, L - t1 - 5.0);
  face(p, SW, SE, t1, L, -0.15, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: gaps[5].c - t1, r: gaps[5].r, up: 0.3 }] }); porch(q, gaps[5].c - t1); });
  face(p, SW, SE, t0, t1, 0.1, (q, l) => {
    arches(q, 0, l, { ...zone, at: gaps.slice(1, 5).map(({ c, r }) => ({ x: c - t0, r })) });
    const one = [9.55, 12.75, 31.4, 34.6].map((x): Bay => ({ x: x - t0, w: 1.08 }));
    const two = [16.8, 20.25, 23.75, 27.2].map((x): Bay => ({ x: x - t0, w: 2.3, parts: 2 }));
    storeys(q, l, [...one.slice(0, 2), ...two, ...one.slice(2)]);
    for (const x of [11.15, 33.0]) gableau(q, x - t0);
    for (const x of [15.5, 18.6, 22.0, 25.4, 28.6]) dormer(q, TRIM, SASH, ZINC, x - t0, 27.2, -0.5, 1.5, 2.2);
    for (let i = 0; i < 4; i++) q.balustrade(TRIM, 16.4 + i * 3.35 - t0, 17.85 + i * 3.35 - t0, 27.3, 0.75, 0.0, 0.27, 0.2);
  });
  for (const x of [t0, t1]) turn(p, SW, SE, x, -0.15, 0.12, SPRING, 27.3, WALL);
  // sides: one gable, pairs in the middle
  const side = (a: Pt2, b: Pt2, east: boolean) => {
    const l0 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const X = (x: number) => (east ? x : l0 - x);
    const span = (x: number, y: number): Pt2 => (east ? [x, y] : [l0 - y, l0 - x]);
    const [c0, c1] = span(0, 7.4);
    const mid = 3.85;
    const x = east ? 5.1 : 7.4 - 5.1;
    const m = east ? mid : 7.4 - mid;
    face(p, a, b, c0, c1, -0.1, (q, l) => { arches(q, 0, l, { ...zone, at: [{ x: m, r: 1.53, up: 0.3 }] }); porch(q, m); flankwall(q, l, x); cheek(q, LOW, ROUGH, TRIM, east ? 5.38 : 0, east ? l : l - 5.38, SPRING); });
    const [d0, d1] = span(7.4, l0);
    face(p, a, b, d0, d1, 0.05, (q, l) => {
      const at = (v: number) => X(v) - d0;
      const bays: Bay[] = [{ x: at(9.6), w: 2.3, parts: 2 }, { x: at(13.3), w: 1.08 }, { x: at(16.6), w: 1.08 }, { x: at(19.9), w: 1.08 }, { x: at(23.2), w: 2.3, parts: 2 }, { x: at(26.8), w: 1.08 }].sort((u, v) => u.x - v.x);
      street(q, l, bays.map((v) => v.x), { y1: 8.75, wall: LOW, rough: ROUGH, trim: TRIM, sash: SASH, plinth: '#aba69a', mez: [5.6, 7.5], w: 1.5, gate: 2 });
      storeys(q, l, bays, true);
      gableau(q, at(9.8)); gableau(q, at(23.2));
      for (const v of [13.6, 16.6, 19.6]) dormer(q, TRIM, SASH, ZINC, at(v), 27.2, -0.5, 1.5, 2.2);
    });
    turn(p, a, b, east ? 7.4 : l0 - 7.4, -0.1, 0.06, 0.1, 27.3, WALL);
  };
  side(E0, E1, true);
  side(W0, W1, false);
  tower(p, -998.55, -645.95, 0.6);
  tower(p, -1039.6, -653.85, -0.98);
}

function passage(p: Part): void {
  p.on(SW, SE, (q) => {
    SOUTH.forEach((v) => pier(q, STONE, v, SPRING));
    walk(q, { piers: SOUTH, stone: STONE, paint: GREY, back: 5.55, spring: SPRING, thick: 1.0, lift: (i) => (i === 0 || i === 5 ? 0.3 : 0), ends: [0.6, 43.7], behind: (i) => (i === 1 || i === 4 ? 'door' : 'shop'), lamp: (i) => i % 2 === 0 });
    for (const [a, b] of [[0.6, 1.5], [43.0, 43.9]]) q.box(STONE.smooth, a, b, 0.1, 8, -5.7, -5.2, true);
    paving(q, 0.2, 44.0, 0, 5.55, SOUTH.map((v) => (v.x0 + v.x1) / 2), '#c9c4b9', '#8f8a80');
  });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  passage(p);
  fronts(p);
  lid(p, FACES, 26.2, SLATE, 'metal#8b9596', SLATE, [[SW, SE, E1, W0], ...COURTS], (f) => !(f.length < 5 && f.some((v) => v[2] > 34)) && !(f.length < 7 && f.every((v) => v[2] > 30.5) && f.every((v) => v[2] < 30.6)));
  rears(p, REAR, [[1.3, 3.4], [5.4, 7.4], [9.3, 11.5], [13.9, 16.1], [18.5, 20.7], [23.2, 25.0]], '#dcd6c8', '#cfc8b8', '#d9d4c8');
  for (const c of COURTS) p.volume(c, 0, 0.24, '#a29c90', null);
  const group = new THREE.Group();
  group.name = 'friedrich-schmidt-platz-8';
  group.add(...backs(meshes(p, data, 'context-1332')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
