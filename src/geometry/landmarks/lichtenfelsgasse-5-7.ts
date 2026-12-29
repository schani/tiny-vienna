import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { mask, palmette } from '../heroes/ringOrnament';
import { archivolt, keystone, tendril } from './arkaden/kit';
import { cheek, face, gate, lid, middle, rears, top, turn, urn } from './arkaden/block';
import { arches, balcony, belt, post, row, shield, type Bay } from './arkaden/house';
import { paving, pier, walk, type Paint, type Stone } from './arkaden/passage';
import { cupola } from './arkaden/roofs';
import { blocks, bracket, clearStamps, stamp, voussoirs } from './palais-ephrussi/kit';
import { backs } from '../heroes/backs';
import { COURTS, FACES, NORTH, REAR } from './lichtenfelsgasse-5-7/plan';

/**
 * Lichtenfelsgasse 5-7, two arcade houses of one design opposite the southern side of the City Hall.
 * Piers, walls, eaves, roofs: city survey and building model (data.wien.gv.at). Fronts after "Ecke Bartensteingasse 15 Lichtenfelsgasse 5"
 * (eastern corner, long front) and "Wien 01 Lichtenfelsgasse a" (western corner) on Wikimedia Commons; heights and axes measured
 * against the surveyed piers. The western side street repeats the eastern one.
 */
const NE: Pt2 = [-968.7, -427.25];
const NW: Pt2 = [-1020.6, -437.45];
const ES: Pt2 = [-974.45, -398.55];
const WS: Pt2 = [-1025.8, -408.6];
const WALL = '#ddd2b8';
const TRIM = '#e2d8c0';
const LOW = '#cfc4aa';
const ROUGH = '#c4b798';
const CUT = '#a99e86';
const SASH = '#e8e5dc';
const OAK = '#4b372b';
const IRON = '#24262a';
const SLATE = 'slate#58504e';
const LEAD = 'metal#59636a';
const SILVER = 'metal#a9b3ba';
const GOLD = '#d9b45c';
const RED = '#8d3a2c';
const SPRING = 5.0;
const L = Math.hypot(NW[0] - NE[0], NW[1] - NE[1]);
const STONE: Stone = { rough: '#d0c5ab', smooth: '#ddd3bb', trim: '#e0d7c1', wood: '#4b372b', course: 0.5 };
const VAULT: Paint = { field: '#d8ccb0', edge: '#6b4c3a', line: '#b0925c', rib: '#e2d8c0', arch: '#d6caae', panel: '#b89f70', motif: '#e2d8c0' };
const base = { trim: TRIM, sash: SASH, glass: '#3a464d' };
const zone = { spring: SPRING, y1: 8.7, wall: LOW, trim: TRIM, thick: 1.0, keyTop: 8.55, course: 0.5, beads: false, ring: 0.3 };

/** draped woman painted in red on a golden field, 2 m high; `s` turns her round */
const painted = (p: Part, x: number, y: number, s: 1 | -1): void => stamp(p, `painted${s}`, x, y, 0, (q) => {
  q.box(GOLD, -0.36, 0.36, 0, 2.05, 0, 0.012);
  for (const [a, b, c, d] of [[-0.42, -0.36, -0.06, 2.11], [0.36, 0.42, -0.06, 2.11], [-0.42, 0.42, -0.06, 0], [-0.42, 0.42, 2.05, 2.11]]) q.box(TRIM, a, b, c, d, 0, 0.05);
  const line = (m: Mat, pts: Pt2[], z: number) => q.prism(m, s > 0 ? pts : pts.map(([u, v]): Pt2 => [-u, v]).reverse(), 0.012, z);
  line(RED, [[-0.2, 0.12], [0.16, 0.1], [0.2, 0.5], [0.15, 0.95], [0.1, 1.2], [-0.12, 1.2], [-0.17, 0.8]], 0.018);
  line(RED, [[-0.14, 1.18], [0.12, 1.18], [0.13, 1.5], [0.05, 1.6], [-0.06, 1.6], [-0.15, 1.48]], 0.018);
  line('#a34a36', [[0.1, 1.5], [0.24, 1.3], [0.12, 1.12], [0.05, 1.2]], 0.021);
  line('#a34a36', [[-0.14, 1.5], [-0.27, 1.66], [-0.2, 1.86], [-0.13, 1.84], [-0.17, 1.68], [-0.06, 1.56]], 0.021);
  q.arc('#a34a36', s * 0.0, 1.74, 0, 0.115, 0.012, 0.021, 0, Math.PI * 2, 10);
  q.detail(0.04, () => { for (const [a, b, c] of [[-0.1, 0.15, -0.06], [0.0, 0.14, 0.02], [0.09, 0.13, 0.07]]) q.limb('#6d2a20', [s * a, b, 0.018], [s * c, 1.15, 0.018], 0.012, 0.008, 4); });
});

/** cornice on scrolled consoles, one at each side of every window and small blocks between, with a low carved parapet */
function crown(p: Part, l: number, big: number[], urns: number[]): void {
  p.box(TRIM, 0, l, 23.15, 24.35, 0, 0.05);
  p.run([[0, 0], [l, 0]], [[0.05, 23.1], [0.11, 23.16], [0.11, 23.26], [0.05, 23.3]], TRIM);
  for (const x of big) stamp(p, 'eaves console', x, 23.2, 0, (q) => { bracket(q, TRIM, 0, 0, 1.15, 0, 0.72, 0.28); q.detail(0.07, () => palmette(q, TRIM, 0, 0.08, 0.2, 0.24, 0.5, 0.05, 5)); });
  const n = Math.round(l / 0.42);
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) * l) / n; if (big.every((b) => Math.abs(b - x) > 0.26)) p.box(TRIM, x - 0.1, x + 0.1, 24.05, 24.33, 0, 0.55); }
  const s = [...big].sort((a, b) => a - b);
  p.detail(0.07, () => { for (let i = 0; i + 1 < s.length; i++) if (s[i + 1] - s[i] > 1.3 && s[i + 1] - s[i] < 2.4) tendril(p, TRIM, s[i] + 0.3, s[i + 1] - 0.3, 23.72, 0.42, 0.05); });
  p.box(TRIM, 0, l, 24.33, 24.45, 0, 0.75, true);
  p.run([[0, 0], [l, 0]], [[0.75, 24.3], [0.75, 24.55], [0.82, 24.6], [0.98, 24.85], [0.98, 25.0], [0, 25.06]], TRIM);
  p.run([[0, 0], [l, 0]], [[0.96, 24.98], [1.03, 25.0], [1.03, 25.06], [0.85, 25.07]], LEAD);
  p.box(TRIM, 0, l, 25.0, 25.62, -0.25, 0.12); p.run([[0, 0], [l, 0]], [[0.12, 25.56], [0.2, 25.6], [0.2, 25.68], [-0.3, 25.7]], TRIM);
  p.detail(0.05, () => { const k = Math.round(l / 1.6); for (let i = 0; i < k; i++) if (i % 2 === 0) tendril(p, TRIM, (i * l) / k + 0.12, ((i + 1) * l) / k - 0.12, 25.3, 0.34, 0.12); });
  for (const x of urns) urn(p, TRIM, x, 25.66, -0.05, 0.95);
}
/** panel with a small shell at its head beside a window of the top floor */
const blank = (p: Part, x: number, w: number): void => stamp(p, `blank${w}`, x, 0, 0, (q) => { for (const [a, b, c, d] of [[-w / 2, w / 2, 21.4, 21.46], [-w / 2, w / 2, 22.9, 22.96], [-w / 2, -w / 2 + 0.06, 21.4, 22.96], [w / 2 - 0.06, w / 2, 21.4, 22.96]]) q.box(TRIM, a, b, c, d, 0, 0.05); q.detail(0.06, () => palmette(q, TRIM, 0, 22.55, 0, 0.36, 0.3, 0.06, 5)); });

/** storeys over the walk; `figs` places of the painted figures */
function storeys(p: Part, l: number, xs: number[], figs: number[]): void {
  belt(p, TRIM, 0, l, 8.65, 9.25, 0.28, true);
  row(p, 0, l, { ...base, wall: LOW, rough: CUT, face: 'joints', course: 0.42, y0: 9.2, y1: 12.1, lo: 9.5, hi: 11.55, frame: 0.12, sill: false, bays: xs.map((x) => ({ x, w: 0.95, arch: true, bare: true })) });
  for (const x of xs) { archivolt(p, TRIM, x, 11.075, [[0.475, 0.58, 0.05], [0.58, 0.68, 0.09]]); for (const s of [-1, 1]) p.box(TRIM, x + s * 0.575 - 0.1, x + s * 0.575 + 0.1, 9.45, 11.08, 0, 0.05); p.detail(0.06, () => palmette(p, TRIM, x, 11.62, 0.03, 0.42, 0.34, 0.08, 5)); }
  figs.forEach((x, i) => painted(p, x, 9.55, i % 2 ? 1 : -1));
  // frieze on consoles below the main floor
  p.box(TRIM, 0, l, 12.0, 12.75, 0, 0.06);
  const n = Math.round(l / 0.52);
  for (let i = 0; i < n; i++) stamp(p, 'frieze console', ((i + 0.5) * l) / n, 12.02, 0, (q) => { bracket(q, TRIM, 0, 0, 0.66, 0, 0.36, 0.2); });
  p.run([[0, 0], [l, 0]], [[0.36, 12.62], [0.4, 12.72], [0.52, 12.84], [0.52, 12.92], [0, 12.98]], TRIM);
  p.box(TRIM, 0, l, 12.66, 12.74, 0, 0.38, true);
  const g = { ...base, wall: WALL, face: 'joints' as const, rough: '#bfb498', course: 0.46 };
  row(p, 0, l, { ...g, y0: 12.95, y1: 17.55, lo: 13.45, hi: 15.9, frame: 0.12, sill: false, bays: xs.map((x) => ({ x, w: 1.0 })) });
  for (const x of xs) {
    stamp(p, 'main window', x, 0, 0, (q) => {
      q.box(TRIM, -0.52, 0.52, 12.98, 13.42, 0, 0.1); tendril(q, TRIM, -0.42, 0.42, 13.2, 0.3, 0.1);
      for (const s of [-1, 1]) { q.box(TRIM, s * 0.82 - 0.22, s * 0.82 + 0.22, 12.96, 13.42, 0, 0.4); q.column(TRIM, s * 0.82, 0.18, 13.42, 15.95, 0.15, 12, 0.34); q.box(TRIM, s * 0.82 - 0.2, s * 0.82 + 0.2, 15.95, 16.45, 0, 0.36); q.detail(0.08, () => palmette(q, TRIM, s * 0.82, 15.62, 0.31, 0.3, 0.28, 0.05, 5)); }
      q.box(TRIM, -0.62, 0.62, 16.02, 16.45, 0, 0.12);
      q.run([[-1.06, 0], [1.06, 0]], [[0.3, 16.4], [0.36, 16.46], [0.48, 16.6], [0.48, 16.66], [0, 16.68]], TRIM);
      q.prism(TRIM, [[-0.85, 16.66], [0.85, 16.66], [0, 17.3]], 0, 0.14);
      for (const s of [-1, 1]) { const o: Pt2[] = [[s * 1.1, 16.64], [s * 1.1, 16.78], [0, 17.6], [0, 17.44]]; q.prism(TRIM, s > 0 ? o : o.reverse(), 0, 0.5); const t: Pt2[] = [[s * 1.14, 16.78], [s * 1.14, 16.81], [0, 17.64], [0, 17.6]]; q.prism(LEAD, s > 0 ? t : t.reverse(), 0, 0.54); }
      shield(q, TRIM, 0, 16.98, 0.14, 0.9, 0.5);
    });
  }
  row(p, 0, l, { ...g, y0: 17.5, y1: 20.75, lo: 17.85, hi: 19.65, frame: 0.18, head: 'none', bays: xs.map((x) => ({ x, w: 0.95 })) });
  for (const x of xs) stamp(p, 'mask hood', x, 19.85, 0, (q) => {
    for (const s of [-1, 1]) bracket(q, TRIM, s * 0.68, -0.35, 0.3, 0, 0.26, 0.18);
    q.run([[-0.85, 0], [0.85, 0]], [[0, 0.12], [0.1, 0.16], [0.26, 0.26], [0.34, 0.36], [0.34, 0.42], [0, 0.45]], TRIM);
    q.detail(0.08, () => { for (const s of [-1, 1]) for (const k of [0.36, 0.66]) q.arc(TRIM, s * k, 0.54, 0.05, 0.13, 0.05, 0.3, 0, Math.PI * 2, 9); });
    keystone(q, TRIM, 0, -0.3, 0.62, 0.24, 0.34, 0, 0.3); q.detail(0.1, () => mask(q, TRIM, 0, 0.3, 0.32, 0.5, false));
  });
  belt(p, TRIM, 0, l, 20.7, 21.2, 0.26, true);
  row(p, 0, l, { ...g, face: 'plain', y0: 21.15, y1: 23.2, lo: 21.35, hi: 23.05, frame: 0.14, bays: xs.map((x) => ({ x, w: 0.9, arch: true, bare: true })) });
  const step = xs.length > 1 ? xs[1] - xs[0] : 3.1;
  for (const x of xs) { archivolt(p, TRIM, x, 22.6, [[0.45, 0.56, 0.05], [0.56, 0.66, 0.1]]); for (const s of [-1, 1]) p.box(TRIM, x + s * 0.55 - 0.1, x + s * 0.55 + 0.1, 21.2, 22.62, 0, 0.05); }
  for (let i = 0; i + 1 < xs.length; i++) blank(p, (xs[i] + xs[i + 1]) / 2, Math.min(1.35, step - 1.75));
  crown(p, l, xs.flatMap((x) => [x - 0.82, x + 0.82]), xs.slice(1).map((x, i) => (x + xs[i]) / 2).filter((_, i) => i % 2 === 0));
}

/** corner bay: rough blocks and two balconies below, a tall arched window between columns above; `e` = 1 corner on the right; `wrap`: the upper balcony goes round it */
function corner(p: Part, l: number, x: number, e: 0 | 1, wrap: boolean, oriel = false): void {
  const pair: Bay[] = [-1.17, 1.17].map((d) => ({ x: x + d, w: 0.98, arch: true, bare: true }));
  belt(p, TRIM, 0, l, 8.5, 8.85, 0.2);
  if (oriel) { bow(p, l, x); return; }
  const wins = pair.map((b) => ({ x: b.x, w: b.w + 0.44, lo: 8.6, hi: 11.2 }));
  row(p, 0, l, { ...base, wall: LOW, y0: 8.7, y1: 12.7, lo: 8.95, hi: 11.45, sill: false, bays: pair });
  blocks(p, ROUGH, 0.02, l - 0.02, 8.9, 11.8, 0.48, 0, 0.06, { wins, len: 1.1 });
  for (const b of pair) { archivolt(p, TRIM, b.x, 10.96, [[0.49, 0.62, 0.07], [0.62, 0.74, 0.12]]); for (const s of [-1, 1]) p.box(TRIM, b.x + s * 0.61 - 0.12, b.x + s * 0.61 + 0.12, 8.85, 10.98, 0, 0.09); stamp(p, 'small key', b.x, 11.4, 0, (q) => keystone(q, TRIM, 0, 0, 0.4, 0.2, 0.3, 0, 0.2)); }
  const w = 2.95;
  balcony(p, { x0: x - w, x1: x + w, y: 8.88, d: 1.25, m: TRIM, iron: IRON, h: 1.0, at: [x - 2.3, x, x + 2.3], drop: 1.3 });
  p.detail(0.1, () => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.box(TRIM, x + s * 2.3 - 0.13 + i * 0.1, x + s * 2.3 - 0.07 + i * 0.1, 6.75, 7.3, 0, 0.16); });
  // consoles in the shape of an S under the upper balcony, trophy on the corner itself
  for (const d of [-2.45, 0, 2.45]) stamp(p, 'swan', x + d, 11.0, 0, (q) => { bracket(q, TRIM, 0, 0, 1.7, 0, 1.0, 0.3); q.arc(TRIM, 0, 0, 0, 0.001, 0, 0, 0, 1, 1); q.detail(0.08, () => { palmette(q, TRIM, 0, 0.1, 0.24, 0.28, 0.6, 0.06, 5); palmette(q, TRIM, 0, 1.0, 0.7, 0.26, 0.4, 0.06, 5); }); });
  const far = e ? 0.15 : l - 0.15;
  const near = e ? l + (wrap ? 1.25 : -0.65) : wrap ? -1.25 : 0.65;
  const [u, v] = e ? [far, near] : [near, far];
  balcony(p, { x0: u, x1: v, y: 12.95, d: 1.25, m: TRIM, iron: IRON, h: 0.95, at: [], sides: !wrap });
  if (wrap) { const m = e ? u + 0.1 : v - 0.1; p.on([m, 0], [m, 1.15], (q, k) => { const a = new Part(); a.railing(IRON, 0, k, 12.97, 0.95, 0, 0.13, 0.03); q.add(a, 0, 0, 0); q.add(a, k, 0, 0, Math.PI); }); }
  const c = e ? l - 0.65 : 0.65;
  shield(p, TRIM, c, 11.6, 0.08, 0.8, 1.9);
  const g = { ...base, wall: WALL };
  // arched window in three lights with columns that carry scrolls
  p.wall(WALL, 0, l, 12.7, 17.55, [{ x, w: 2.1, lo: 13.0, hi: 17.0, arch: true }], 0, 0.35);
  p.pane({ x, w: 2.1, lo: 13.0, hi: 17.0, arch: true }, -0.3, SASH, 3, 0, 0.09, '#3a464d');
  for (const y of [15.05, 16.0]) p.box(SASH, x - 1.04, x + 1.04, y - 0.05, y + 0.05, -0.3, -0.2);
  archivolt(p, TRIM, x, 15.95, [[1.05, 1.2, 0.07], [1.2, 1.36, 0.13]]);
  for (const s of [-1, 1]) {
    p.box(TRIM, x + s * 1.2 - 0.15, x + s * 1.2 + 0.15, 13.0, 15.95, 0, 0.08);
    stamp(p, 'tall column', x + s * 1.72, 12.98, 0.26, (q) => { q.box(TRIM, -0.32, 0.32, 0, 0.9, -0.3, 0.32); q.column(TRIM, 0, 0, 0.9, 4.15, 0.24, 16, 0.55); q.detail(0.09, () => palmette(q, TRIM, 0, 3.62, 0.24, 0.42, 0.42, 0.06, 5)); q.box(TRIM, -0.3, 0.3, 4.15, 4.8, -0.26, 0.28); q.detail(0.06, () => { for (const k of [-0.15, 0, 0.15]) q.box(TRIM, k - 0.035, k + 0.035, 4.25, 4.7, 0.28, 0.33); }); q.run([[-0.32, 0.28], [0.32, 0.28]], [[0, 4.75], [0.12, 4.85], [0.24, 4.98], [0.24, 5.06], [-0.5, 5.08]], TRIM); });
    // broken gable that rolls up beside the window of the next floor
    stamp(p, `roll${s}`, x + s * 1.72, 18.05, 0, (q) => {
      for (let i = 0; i < 7; i++) { const f = (k: number): Pt2 => { const t = k / 7; return [s * (0.5 - 1.05 * t), 0.05 + 1.15 * t * t * (1.6 - 0.6 * t)]; }; const [a, b] = [f(i), f(i + 1)]; const o: Pt2[] = [a, [a[0], a[1] + 0.16], [b[0], b[1] + 0.16], b]; q.prism(TRIM, s > 0 ? o : o.reverse(), 0, 0.62); }
      q.arc(TRIM, -s * 0.5, 1.12, 0.02, 0.24, 0, 0.68, 0, Math.PI * 2, 14); q.arc(TRIM, -s * 0.5, 1.12, 0.0, 0.1, 0, 0.74, 0, Math.PI * 2, 10);
    });
  }
  shield(p, TRIM, x, 17.25, 0.15, 1.7, 0.9); p.detail(0.12, () => mask(p, TRIM, x, 17.3, 0.3, 0.7, false));
  row(p, 0, l, { ...g, y0: 17.5, y1: 20.75, lo: 17.95, hi: 19.75, frame: 0.2, bays: [{ x, w: 1.1 }] });
  stamp(p, 'corner hood', x, 20.0, 0, (q) => { for (const s of [-1, 1]) bracket(q, TRIM, s * 0.8, -0.5, 0.2, 0, 0.34, 0.2); q.run([[-1.05, 0], [1.05, 0]], [[0, 0.1], [0.12, 0.14], [0.36, 0.28], [0.44, 0.38], [0.44, 0.45], [0, 0.48]], TRIM); q.detail(0.1, () => { mask(q, TRIM, 0, 0.35, 0.36, 0.62, false); for (const s of [-1, 1]) q.arc(TRIM, s * 0.55, 0.56, 0.05, 0.15, 0.05, 0.36, 0, Math.PI * 2, 9); }); });
  belt(p, TRIM, 0, l, 20.7, 21.2, 0.3, true);
  row(p, 0, l, { ...g, y0: 21.15, y1: 23.2, lo: 21.35, hi: 23.05, frame: 0.14, bays: [{ x, w: 1.0, arch: true, bare: true }] });
  archivolt(p, TRIM, x, 22.55, [[0.5, 0.62, 0.05], [0.62, 0.74, 0.1]]);
  for (const s of [-1, 1]) blank(p, x + s * 1.5, 1.2);
  strips(p, l);
  crown(p, l, [0.3, x - 0.95, x + 0.95, l - 0.3], []);
  // dormer with its year on the tablet
  stamp(p, 'corner dormer', x, 25.66, 0, (q) => {
    q.box(TRIM, -0.95, 0.95, -0.6, 2.6, -2.4, -0.05); q.pane({ x: 0, w: 0.92, lo: 0.2, hi: 2.15, arch: true }, -0.02, SASH, 2, 0, 0.07, '#3a464d');
    archivolt(q, TRIM, 0, 1.69, [[0.46, 0.6, 0.12]], -0.05); keystone(q, TRIM, 0, 2.1, 2.5, 0.18, 0.3, -0.05, 0.2);
    for (const s of [-1, 1]) { q.column(TRIM, s * 0.76, 0.12, 0, 2.3, 0.12, 12, 0.24); q.arc(TRIM, s * 1.22, 0.32, 0.06, 0.34, -0.5, 0.06, 0, Math.PI * 2, 14); q.arc(TRIM, s * 1.1, 1.0, 0.04, 0.2, -0.5, 0.06, 0, Math.PI * 2, 12); q.prism(TRIM, s > 0 ? [[0.9, 0.5], [1.3, 0.5], [0.92, 1.9]] : [[-0.92, 1.9], [-1.3, 0.5], [-0.9, 0.5]], -0.5, 0); }
    q.run([[-1.0, 0], [1.0, 0]], [[0, 2.3], [0.26, 2.34], [0.3, 2.5], [0.44, 2.6], [0.44, 2.68], [0, 2.7]], TRIM);
    q.box(TRIM, -0.72, 0.72, 2.68, 3.4, -0.5, 0.1); q.box(LOW, -0.5, 0.5, 2.8, 3.25, 0.1, 0.115); q.run([[-0.76, 0], [0.76, 0]], [[0.1, 3.36], [0.26, 3.44], [0.26, 3.52], [-0.5, 3.54]], TRIM);
    q.box(TRIM, -0.4, 0.4, 3.5, 3.85, -0.5, 0.06); q.prism(TRIM, [[-0.55, 3.84], [0.55, 3.84], [0, 4.4]], -0.5, 0.16);
  });
}
/** blocks up both edges of a corner bay */
function strips(p: Part, l: number): void { for (const [a, b] of [[0.03, 1.0], [l - 1.0, l - 0.03]]) for (const [y0, y1] of [[13.0, 20.6], [21.25, 23.05]]) blocks(p, TRIM, a, b, y0, y1, 0.46, 0, 0.07, { len: 1.4 }); }

/** three-sided bow over the arch of the western side: shell below, windows between pilasters and columns through three floors */
function bow(p: Part, l: number, x: number): void {
  const g = { ...base, wall: WALL };
  row(p, 0, l, { ...base, wall: LOW, y0: 8.7, y1: 12.7, lo: 9, hi: 11, bays: [] });
  blocks(p, ROUGH, 0.02, l - 0.02, 8.9, 12.5, 0.48, 0, 0.06, { wins: [{ x, w: 3.7, lo: 8.6, hi: 12.7 }], len: 1.1 });
  for (const [y0, y1, face0] of [[12.7, 17.55, 1], [17.5, 20.75, 1], [21.15, 23.2, 0]] as const) row(p, 0, l, { ...g, y0, y1, lo: y0 + 0.5, hi: y1 - 0.6, face: face0 ? 'joints' : 'plain', rough: '#bfb498', course: 0.46, bays: face0 ? [] : [{ x, w: 1.0, lo: 21.35, hi: 23.05, arch: true, bare: true }] });
  belt(p, TRIM, 0, l, 12.5, 12.98, 0.3); belt(p, TRIM, 0, l, 20.7, 21.2, 0.3, true);
  // shell and consoles that carry it
  const sides: Pt2[] = [[x - 1.95, 0], [x - 1.25, 0.95], [x + 1.25, 0.95], [x + 1.95, 0]];
  const at = (k: number): Pt2[] => sides.map(([u, d]): Pt2 => [x + (u - x) * k, d * k]);
  for (let i = 0; i < 6; i++) { const [a, b] = [at(Math.sin((i / 6) * 1.45) * 0.85 + 0.13), at(Math.sin(((i + 1) / 6) * 1.45) * 0.85 + 0.13)]; const [h, k] = [7.35 + i * 0.2, 7.35 + (i + 1) * 0.2]; for (let j = 0; j < 3; j++) p.quad(TRIM, [a[j][0], h, a[j][1]], [a[j + 1][0], h, a[j + 1][1]], [b[j + 1][0], k, b[j + 1][1]], [b[j][0], k, b[j][1]], 0.8 + i * 0.04); }
  p.detail(0.1, () => { for (let i = -5; i <= 5; i++) p.limb(TRIM, [x + i * 0.05, 7.4, 0.14], [x + i * 0.22, 8.5, 0.98 - Math.max(0, Math.abs(i) - 4) * 0.3], 0.03, 0.09, 5); });
  for (const s of [-1, 1]) bracket(p, TRIM, x + s * 2.0, 6.95, 8.75, 0, 0.75, 0.5);
  const lid2: V3[] = sides.map(([u, d]) => [u, 21.05, d]);
  for (let j = 0; j < 3; j++) {
    p.on(sides[j], sides[j + 1], (q, k) => {
      const mid = j === 1;
      q.box(TRIM, 0, k, 8.5, 9.0, -0.02, 0.1); q.run([[0, 0], [k, 0]], [[0.1, 8.5], [0.24, 8.6], [0.24, 8.78], [0, 8.86]], TRIM);
      q.box(TRIM, 0.1, k - 0.1, 9.0, 9.5, 0, 0.06); if (mid) tendril(q, TRIM, 0.3, k - 0.3, 9.25, 0.36, 0.06);
      row(q, 0, k, { ...base, wall: LOW, rough: CUT, face: 'joints', course: 0.46, y0: 8.86, y1: 12.7, lo: 9.6, hi: 11.75, sill: false, frame: 0.12, bays: [{ x: k / 2, w: mid ? 1.05 : 0.62, arch: true, bare: true }] });
      archivolt(q, TRIM, k / 2, mid ? 11.225 : 11.44, [[mid ? 0.525 : 0.31, mid ? 0.7 : 0.42, 0.08]]);
      for (const s of mid ? [0.28, k - 0.28] : []) post(q, TRIM, s, 0.36, 9.0, 12.2, false);
      q.run([[0, 0], [k, 0]], [[0, 12.25], [0.1, 12.3], [0.14, 12.5], [0.34, 12.7], [0.34, 12.85], [0, 12.98]], TRIM);
      q.box(TRIM, 0, k, 12.95, 13.75, 0, 0.05); if (mid) tendril(q, TRIM, 0.3, k - 0.3, 13.35, 0.5, 0.05);
      row(q, 0, k, { ...g, y0: 12.95, y1: 17.6, lo: 13.8, hi: 16.3, sill: false, frame: 0.1, post: 0.24, bays: [{ x: k / 2, w: mid ? 1.7 : 0.6, parts: mid ? 2 : 1 }] });
      if (mid) for (const s of [0.26, k - 0.26]) q.column(TRIM, s, 0.16, 13.75, 16.4, 0.17, 12, 0.4);
      q.run([[0, 0], [k, 0]], [[0, 16.55], [0.2, 16.6], [0.26, 16.85], [0.44, 17.0], [0.44, 17.1], [0, 17.16]], TRIM); if (mid) shield(q, TRIM, k / 2, 17.35, 0.06, 1.4, 0.6);
      row(q, 0, k, { ...g, y0: 17.55, y1: 20.75, lo: 18.1, hi: 19.85, sill: false, frame: 0.14, post: 0.24, bays: [{ x: k / 2, w: mid ? 1.6 : 0.6, parts: mid ? 2 : 1 }] });
      q.run([[0, 0], [k, 0]], [[0, 20.45], [0.12, 20.5], [0.2, 20.7], [0.4, 20.85], [0.4, 20.98], [0, 21.05]], TRIM);
    });
  }
  p.up(LEAD, lid2[3], lid2[2], lid2[1]); p.up(LEAD, lid2[3], lid2[1], lid2[0]);
  p.on(sides[1], sides[2], (q, k) => q.railing(IRON, 0.05, k - 0.05, 21.06, 0.9, -0.05, 0.13, 0.03));
  archivolt(p, TRIM, x, 22.55, [[0.5, 0.62, 0.05], [0.62, 0.74, 0.1]]);
  for (const s of [-1, 1]) blank(p, x + s * 1.5, 1.2);
  strips(p, l);
  crown(p, l, [0.3, x - 0.95, x + 0.95, l - 0.3], []);
}

/** ground floor of the side streets: tall openings with a broad keystone, low windows with a hood above; `door` its house door */
function low(p: Part, l: number, xs: number[], door: number): void {
  p.box('#beb399', 0, l, 0.1, 0.95, 0, 0.12);
  const wins = xs.map((x) => ({ x, w: 1.75, lo: 0.6, hi: 4.55 }));
  row(p, 0, l, { ...base, sash: '#3a302a', wall: LOW, y0: 0.95, y1: 5.1, lo: 1.0, hi: 4.1, sill: false, bays: xs.map((x, i) => ({ x, w: i === door ? 1.9 : 1.35, bare: true, open: i === door, lo: i === door ? 0.95 : 1.0, parts: 1 })) });
  blocks(p, ROUGH, 0.02, l - 0.02, 1.0, 5.0, 0.46, 0, 0.08, { wins, len: 1.05 });
  xs.forEach((x, i) => {
    for (const s of [-1, 1]) for (let y = 1.05; y < 3.9; y += 0.92) p.box(TRIM, x + s * (i === door ? 1.12 : 0.85) - 0.17, x + s * (i === door ? 1.12 : 0.85) + 0.17, y, y + 0.46, 0, 0.13);
    stamp(p, 'stone key', x, 4.05, 0, (q) => { q.prism(TRIM, [[-0.28, 0], [0.28, 0], [0.42, 0.85], [-0.42, 0.85]], 0, 0.24); for (const s of [-1, 1]) q.prism(TRIM, s > 0 ? [[0.32, 0.05], [0.8, 0.05], [0.92, 0.7], [0.46, 0.7]] : [[-0.46, 0.7], [-0.92, 0.7], [-0.8, 0.05], [-0.32, 0.05]], 0, 0.14); });
  });
  belt(p, TRIM, 0, l, 5.0, 5.35, 0.18);
  row(p, 0, l, { ...base, wall: LOW, rough: CUT, face: 'joints', course: 0.42, y0: 5.3, y1: 8.7, lo: 5.85, hi: 7.65, frame: 0.2, head: 'none', bays: xs.map((x) => ({ x, w: 0.95 })) });
  for (const x of xs) stamp(p, 'low hood', x, 7.85, 0, (q) => { q.run([[-0.8, 0], [0.8, 0]], [[0, 0], [0.12, 0.06], [0.24, 0.16], [0.24, 0.24], [0, 0.28]], TRIM); q.detail(0.08, () => { palmette(q, TRIM, 0, 0.02, 0.24, 0.5, 0.42, 0.08, 7); for (const s of [-1, 1]) q.arc(TRIM, s * 0.5, 0.36, 0.05, 0.12, 0, 0.2, 0, Math.PI * 2, 9); }); });
  const x = xs[door];
  p.wall('#beb399', x - 0.951, x + 0.951, 0.1, 0.96, [{ x, w: 1.9, lo: 0.1, hi: 0.96 }], 0.125, 0.45);
  gate(p, x, 1.9, 0.1, 4.1, -0.3, OAK);
}

function fronts(p: Part): void {
  const gaps = NORTH.slice(0, -1).map((a, i) => ({ c: (a.x1 + NORTH[i + 1].x0) / 2, r: (NORTH[i + 1].x0 - a.x1) / 2 }));
  const [n0, n1] = [7.05, 45.85];
  const bay = (q: Part, l: number, c: number, r: number, e: 0 | 1, wrap: boolean, oriel = false) => {
    arches(q, 0, l, { ...zone, y1: 8.6, rough: ROUGH, key: 'none', at: [{ x: c, r }] });
    voussoirs(q, TRIM, c, SPRING, r + 0.04, r + 0.46, 7, 0.02, 0.17);
    stamp(q, 'corner key', c, SPRING + r - 0.02, 0, (k) => { k.prism(TRIM, [[-0.2, 0], [0.2, 0], [0.3, 0.75], [-0.3, 0.75]], 0, 0.36); bracket(k, TRIM, 0, 0.5, 1.75, 0, 0.75, 0.36); k.detail(0.08, () => palmette(k, TRIM, 0, 0.1, 0.36, 0.34, 0.5, 0.06, 5)); });
    corner(q, l, c, e, wrap, oriel);
  };
  face(p, NE, NW, 0, n0, 0.16, (q, l) => bay(q, l, gaps[0].c, gaps[0].r, 0, true));
  face(p, NE, NW, n1, L, 0.15, (q, l) => bay(q, l, gaps[7].c - n1, gaps[7].r, 1, false));
  face(p, NE, NW, n0, n1, 0.7, (q, l) => {
    const at = gaps.slice(1, 7).map(({ c, r }) => ({ x: c - n0, r }));
    arches(q, 0, l, { ...zone, rough: STONE.rough, key: 'mask', at });
    for (const { x, r } of at) voussoirs(q, TRIM, x, SPRING, r + 0.04, r + 0.44, 9, 0.02, 0.13, r + 0.72);
    const xs = at.flatMap((v) => [v.x - 1.57, v.x + 1.57]);
    storeys(q, l, xs, xs.slice(1).map((x, i) => (x + xs[i]) / 2));
  });
  for (const x of [n0, n1]) turn(p, NE, NW, x, 0.13, 0.72, SPRING, 25.6, WALL);
  // Bartensteingasse on the east, the street on the west: end arch of the walk, then seven axes
  const el = Math.hypot(NE[0] - ES[0], NE[1] - ES[1]);
  const seven = (l: number) => Array.from({ length: 7 }, (_, i) => 1.75 + ((l - 3.5) * i) / 6);
  const e0 = el - 7.2;
  face(p, ES, NE, e0, el + 0.16, -0.17, (q, l) => { bay(q, l, l - 3.68 - 0.16, 1.67, 1, true); cheek(q, LOW, ROUGH, TRIM, 0, l - 5.51, SPRING); });
  face(p, ES, NE, 0, e0, 0.14, (q, l) => { low(q, l, seven(l), 3); storeys(q, l, seven(l), []); });
  turn(p, ES, NE, e0, -0.17, 0.16, 0.1, 25.6, WALL);
  const wl = Math.hypot(WS[0] - NW[0], WS[1] - NW[1]);
  face(p, NW, WS, -0.15, 7.2, 0.05, (q, l) => { bay(q, l, 3.68 + 0.15, 1.67, 0, false, true); cheek(q, LOW, ROUGH, TRIM, 5.5, l, SPRING); });
  face(p, NW, WS, 7.2, wl, 0.3, (q, l) => { low(q, l, seven(l), 3); storeys(q, l, seven(l), []); });
  turn(p, NW, WS, 7.2, 0.05, 0.32, 0.1, 25.6, WALL);
}

/** steep slated roof over the eastern corner with ribs, a cresting of leaves and a small pyramid */
function helm(p: Part): void {
  p.on(NE, NW, (q) => {
    const [a, b, z0, z1, y0, y1] = [0.35, 6.3, -6.4, -0.45, 25.6, 31.9];
    const [cx, cz, h] = [(a + b) / 2, (z0 + z1) / 2, (b - a) / 2];
    const n = 8;
    // concave foot, then nearly straight
    const w = (t: number): number => h * (1 - 0.42 * t - 0.09 * Math.sin(t * Math.PI));
    const at = (t: number, j: number): V3 => { const [sx, sz] = [[-1, 1], [1, 1], [1, -1], [-1, -1]][j % 4]; return [cx + sx * w(t), y0 + (y1 - y0) * t, cz + sz * w(t)]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const [t, s] = [i / n, (i + 1) / n]; q.quad(SLATE, at(t, j), at(t, j + 1), at(s, j + 1), at(s, j)); q.limb(LEAD, at(t, j), at(s, j), 0.17, 0.15, 6); }
    const m = w(1);
    q.box(LEAD, cx - m - 0.1, cx + m + 0.1, y1, y1 + 0.75, cz - m - 0.1, cz + m + 0.1, true);
    for (let j = 0; j < 4; j++) { const [u, v] = [at(1, j), at(1, j + 1)]; q.on([u[0], u[2]], [v[0], v[2]], (r, l) => { r.run([[0, 0.1], [l, 0.1]], [[0, y1 + 0.6], [0.16, y1 + 0.72], [0.16, y1 + 0.84], [0, y1 + 0.9]], LEAD); r.detail(0.06, () => { for (let k = 0.15; k < l; k += 0.24) r.box('metal#79848b', k - 0.05, k + 0.05, y1 + 0.1, y1 + 0.55, 0.1, 0.16); for (let k = 0; k <= 4; k++) palmette(r, LEAD, (k * l) / 4, y1 + 0.85, 0.1, 0.34, 0.4, 0.08, 5); }); }); }
    const k = m + 0.05;
    const tip: V3 = [cx, y1 + 2.5, cz];
    const c: V3[] = [[cx - k, y1 + 0.85, cz + k], [cx + k, y1 + 0.85, cz + k], [cx + k, y1 + 0.85, cz - k], [cx - k, y1 + 0.85, cz - k]];
    c.forEach((v, j) => { q.tri(LEAD, v, c[(j + 1) % 4], tip); q.limb(LEAD, v, tip, 0.08, 0.05, 5); });
    q.lathe(LEAD, [[0.4, y1 + 2.0], [0.42, y1 + 2.4], [0.2, y1 + 2.5], [0.12, y1 + 2.9], [0.26, y1 + 3.2], [0.1, y1 + 3.45], [0.2, y1 + 3.75], [0.05, y1 + 4.0], [0.012, y1 + 6.0]], cx, cz, 10);
  });
}

function passage(p: Part): void {
  p.on(NE, NW, (q) => {
    NORTH.forEach((v, i) => pier(q, i < 2 || i > 6 ? { ...STONE, rough: ROUGH } : STONE, v, SPRING));
    walk(q, { piers: NORTH, stone: STONE, paint: VAULT, back: 5.5, spring: SPRING, thick: 1.0, ends: [0.1, 52.7], behind: (i) => (i === 0 || i === 3 || i === 7 ? 'door' : 'shop'), lamp: (i) => i % 2 === 1 });
    paving(q, 0, L, 0, 5.5, NORTH.map((v) => (v.x0 + v.x1) / 2), '#c6bfb0', '#8b857a');
  });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  passage(p);
  fronts(p);
  lid(p, FACES, 24.9, 'metal#6d777c', 'metal#8b9596', '#a39b88', [[ES, NE, NW, WS], ...COURTS], (f) => { const [x, z] = middle(f); return top(f) < 32.2 && !(top(f) > 29.6 && f.length < 9 && Math.hypot(x + 972.4, z + 424.6) < 3.9); });
  helm(p);
  p.on(NE, NW, (q) => { const a = new Part(); cupola(a, [L - 3.35, -3.5], 0, { skin: SILVER, rib: SILVER, body: LEAD, r: 2.9, base: 25.2, foot: 30.7, rise: 5.2, eyes: false }); q.add(a, 0, 0, 0); });
  rears(p, REAR.filter((r) => !rim(r)), [[1.3, 3.4], [5.8, 7.7], [9.4, 11.5], [13.6, 15.9], [17.9, 19.7], [21.5, 23.1]], '#dcd4c0', '#cfc6b0', '#dcd7cb');
  for (const c of COURTS) p.volume(c, 0, 0.24, '#a29c90', null);
  const group = new THREE.Group();
  group.name = 'lichtenfelsgasse-5-7';
  group.add(...backs(meshes(p, data, 'context-1169')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
/** the two side streets are fronts of their own */
const rim = ([ax, az, bx, bz]: number[]): boolean => [[ES, NE], [NW, WS]].some(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[ax, az], [bx, bz]].every(([x, z]) => Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l < 0.9); });
