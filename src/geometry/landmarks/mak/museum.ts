import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import type { Pt2 } from '../../../types';
import { C, N, NG, NW, S, SG, SW, length, side, type Line } from './plan';
import { block, bricks, casement, corner, FOOT, grille, IRON, pick, pierced, plate, RED, row, SHEET, STONE, teeth } from './skin';
import { art, clayCapital, field, frieze, hanging } from './sgraffito';

/**
 * Museum by Heinrich von Ferstel, 1871. Heights and axes measured in the photographs MAK_Außenansicht_Stubenring (middle block) and IMG_8804
 * (pavilion towards the Weiskirchnerstraße); court side from "Wien Innere Stadt … 206" and "… 208".
 */

/** sill string, crown of the ground-floor windows, frieze, moulding over it, string under the windows of the main floor */
const [SILL, CROWN, FRIEZE, BELT, STRING] = [3.05, 7, 8.15, 9, 10.1];
/** moulding that closes the main floor, foot and cornice of the storey above */
const [UPPER, ATTIC, EAVE] = [15.2, 16.25, 21.62];
const HIGH: Win = { x: 0, w: 2.04, lo: 3.25, hi: CROWN, arch: true };

export interface Opt {
  /** corner stones at the left and the right end */
  l?: boolean;
  r?: boolean;
  /** upright joints on the ground floor: fronts one stands before */
  near?: boolean;
  grilles?: boolean;
  blinds?: boolean;
  /** axes with a door instead of a window */
  door?: number;
  /** stretch the portal covers */
  gap?: Pt2;
  frieze?: boolean;
}

/** bossed foot of the building up to the sills, and the ledges on it */
function base(q: Part, len: number, wins: number[], o: Opt) {
  const [a, b] = [o.l === false ? 0 : -0.12, o.r === false ? len : len + 0.12];
  const runs: Pt2[] = (o.gap ? [[a, o.gap[0]], [o.gap[1], b]] : [[a, b]]) as Pt2[];
  const cut = o.door === undefined ? undefined : ({ x: o.door, w: 1.76, lo: 0, hi: 9 } as Win);
  for (const [s, e] of runs) {
    const free: Pt2[] = cut && cut.x > s && cut.x < e ? [[s, cut.x - 1.2], [cut.x + 1.2, e]] : [[s, e]];
    for (const [u, v] of free) {
      q.box(FOOT, u - 0.06, v + 0.06, 0.1, 0.78, 0, 0.24);
      q.quad(FOOT, [u - 0.06, 0.78, 0.24], [v + 0.06, 0.78, 0.24], [v, 0.88, 0.12], [u, 0.88, 0.12]);
      q.flat('#a99d87', u, v, 0.86, 2.2, 0.03);
      q.courses(STONE, u, v, 0.88, 2.2, 0.03, 0.1, 0.44, [], 1.75, 0.05);
      q.run([[u, 0], [v, 0]], [[0.05, 2.18], [0.2, 2.24], [0.2, 2.32], [0.09, 2.46]], STONE);
      q.flat('#a99d87', u, v, 2.44, 3.06, 0.02);
      q.courses(STONE, u, v, 2.47, 3.04, 0.02, 0.06, 0.29, [], 0, 0.035);
      q.run([[u, 0], [v, 0]], [[0, SILL], [0.12, SILL + 0.03], [0.12, SILL + 0.14], [0.02, SILL + 0.2]], STONE);
    }
  }
  // cellar lights in the foot
  for (const x of wins) if (x !== o.door && (!o.gap || x < o.gap[0] - 0.6 || x > o.gap[1] + 0.6)) {
    q.flat('#26241f', x - 0.45, x + 0.45, 0.34, 0.66, 0.246);
    q.detail(0.03, () => { for (let i = 0; i < 7; i++) q.box(IRON, x - 0.4 + i * 0.13, x - 0.38 + i * 0.13, 0.34, 0.66, 0.246, 0.262); });
    for (const y of [0.3, 0.66]) q.box(FOOT, x - 0.5, x + 0.5, y, y + 0.05, 0.2, 0.27);
  }
}

/** carved keystone with leaves */
function keystone(q: Part, x: number, y0: number, y1: number, z: number) {
  const h = y1 - y0;
  q.prism(STONE, [[x - 0.17, y0], [x + 0.17, y0], [x + 0.25, y1], [x - 0.25, y1]], 0, z);
  q.box(STONE, x - 0.29, x + 0.29, y1 - 0.02, y1 + 0.07, 0, z + 0.12);
  q.detail(0.09, () => {
    for (const s of [-1, 1]) for (const [v, w] of [[0.86, 0.4], [0.6, 0.42], [0.36, 0.4]]) leaf(q, STONE, [x + s * 0.02, y0 + (v + 0.05) * h], [x + s * (0.1 + v * 0.12), y0 + (v - 0.18) * h], w, z, 0.07, 0, true);
    leaf(q, STONE, [x, y1 - 0.06], [x, y0 + 0.2 * h], 0.2, z + 0.01, 0.09);
    q.ball(STONE, [x, y0 + 0.1, z + 0.02], [0.15, 0.09, 0.09], 8);
  });
}

/** round-headed window of the ground floor in toothed jambs under a moulded arch */
export function high(q: Part, x: number, o: Opt, m: Mat = STONE) {
  const w: Win = { ...HIGH, x };
  const [l, r, c] = [x - w.w / 2, x + w.w / 2, w.hi - w.w / 2];
  const back = -0.3;
  if (o.door === x) w.lo = 0.98;
  q.wall('#b3a78f', l, r, w.lo, w.hi, [w], 0.012, 0.4);
  const n = 7;
  for (const s of [-1, 1]) q.flat('#aa9d86', x + s * 1.18 - 0.18, x + s * 1.18 + 0.18, w.lo, c, 0.011);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const [y0, y1] = [w.lo + 0.02 + ((c - 0.32 - w.lo) * i) / n, w.lo + ((c - 0.32 - w.lo) * (i + 1)) / n];
    const k = i % 2 ? 0.44 : 0.72;
    const e = x + (s * w.w) / 2;
    block(q, Math.min(e, e + s * k), Math.max(e, e + s * k), y0, y1 - 0.02, 0.01, 0.08);
  }
  for (const s of [-1, 1]) {
    const e = x + (s * w.w) / 2;
    q.run([[Math.min(e, e + s * 0.5) - 0.03, 0], [Math.max(e, e + s * 0.5) + 0.03, 0]], [[0.09, c - 0.32], [0.09, c - 0.2], [0.17, c - 0.1], [0.17, c - 0.02], [0.02, c]], m);
  }
  q.arc(m, x, c, w.w / 2, w.w / 2 + 0.17, 0, 0.07, 0, Math.PI, 18);
  q.arc(m, x, c, w.w / 2 + 0.17, w.w / 2 + 0.36, 0, 0.12, 0, Math.PI, 18);
  q.arc(m, x, c, w.w / 2 + 0.36, w.w / 2 + 0.44, 0, 0.18, 0, Math.PI, 18);
  keystone(q, x, w.hi - 0.04, w.hi + 0.66, 0.2);
  if (o.door === x) return shopDoor(q, x, w, back);
  q.box(SHEET, l, r, w.lo - 0.02, w.lo + 0.02, back, 0.14);
  casement(q, w, back, 3, !!o.blinds, undefined, 2);
  if (o.grilles) grille(q, w, -0.08);
}

/** glazed door of the museum shop, up five steps */
function shopDoor(q: Part, x: number, w: Win, back: number) {
  const steel = 'metal#2b2f31';
  q.pane(w, back, steel, 2, 1, 0.06, '#3c474c');
  const c = w.hi - w.w / 2;
  q.box(steel, x - 1.02, x + 1.02, 3.2, 3.32, back, back + 0.1);
  q.box(steel, x - 1.02, x + 1.02, c - 0.05, c + 0.05, back, back + 0.1);
  for (const s of [-1, 1]) q.box('metal#c9ccca', x + s * 0.1 - 0.018, x + s * 0.1 + 0.018, 1.8, 2.5, back + 0.12, back + 0.15);
  q.text('glow#e9524a', 'DESIGN', x, 5.72, 0.24, back + 0.09, 0.02);
  q.text('glow#4f7fd0', 'SHOP', x, 5.36, 0.24, back + 0.09, 0.02);
  for (let i = 0; i < 5; i++) q.box('#b4b0a6', x - 1.3 - i * 0.12, x + 1.3 + i * 0.12, 0.1, 0.98 - i * 0.16, -0.32, 0.4 + i * 0.31);
}

/** ground floor: brick between stone ledges, sgraffito under the moulding */
function ground(q: Part, len: number, axes: number[], o: Opt, seed: number) {
  const wins = axes.filter((x) => !o.gap || x < o.gap[0] || x > o.gap[1]);
  const holes = wins.map((x): Win => ({ ...HIGH, x, w: HIGH.w + 0.5, hi: HIGH.hi + 0.25, lo: o.door === x ? 0.9 : HIGH.lo }));
  base(q, len, wins, o);
  // the wall is open behind the portal
  q.wall(RED, 0, len, 0, BELT + 0.02, o.gap ? [...holes, { x: (o.gap[0] + o.gap[1]) / 2, w: 2.5, lo: 0, hi: 5 }] : holes, 0, 0.05);
  // pale band across the wall where the arches spring
  const c = CROWN - HIGH.w / 2;
  const [s0, s1] = [o.l === false ? 0 : 0.8, o.r === false ? len : len - 0.8];
  let x = s0;
  for (const w of [...wins, 99]) {
    const e = w === 99 ? s1 : w - 1.5;
    if (e > x) q.flat('#c6a78a', x, e, c - 0.24, c + 0.02, 0.014);
    x = w + 1.5;
  }
  const skip = [...holes.map((h) => ({ ...h, w: h.w + 0.36, hi: h.hi + 0.2 })), { x: len / 2, w: len, lo: c - 0.24, hi: c + 0.02 }];
  if (o.gap) skip.push({ x: (o.gap[0] + o.gap[1]) / 2, w: o.gap[1] - o.gap[0], lo: 0, hi: 9 });
  bricks(q, s0, s1, SILL + 0.2, FRIEZE - 0.06, skip, 'red', o.near ? 5.8 : 0);
  if (o.l !== false) corner(q, 0, 1, SILL + 0.22, BELT - 0.03);
  if (o.r !== false) corner(q, len, -1, SILL + 0.22, BELT - 0.03);
  for (const w of wins) high(q, w, o);
  const [f0, f1] = [o.l === false ? 0 : 1.12, o.r === false ? len : len - 1.12];
  q.run([[f0, 0], [f1, 0]], [[0, FRIEZE - 0.08], [0.06, FRIEZE - 0.05], [0.06, FRIEZE], [0.03, FRIEZE + 0.03]], STONE);
  if (o.frieze === false) { q.flat(RED, f0, f1, FRIEZE, BELT, 0.02); bricks(q, f0, f1, FRIEZE + 0.03, BELT - 0.03, [], 'red', 0, 0.02); } else frieze(q, f0, f1, FRIEZE + 0.03, BELT - 0.03, axes.filter((w) => w > f0 + 0.3 && w < f1 - 0.3), true, seed, 0.02, !o.near);
}

/** low rooms under the frieze, as on the side of the court */
function low(q: Part, len: number, axes: number[], o: Opt, seed: number) {
  const lower = axes.map((x): Win => ({ x, w: 1.3, lo: 3.25, hi: 5.25 }));
  const small = axes.map((x): Win => ({ x, w: 1, lo: 6.72, hi: 7.8 }));
  base(q, len, [], o);
  pierced(q, RED, 0, len, 0, BELT + 0.02, [...lower, ...small].map((w) => ({ ...w, w: w.w + 0.3, lo: w.lo - 0.02, hi: w.hi + 0.15 })), 0, 0.05);
  const [s0, s1] = [o.l === false ? 0 : 0.8, o.r === false ? len : len - 0.8];
  bricks(q, s0, s1, SILL + 0.2, FRIEZE - 0.06, [...lower.map((w) => ({ ...w, w: 1.96, hi: 5.75 })), ...small.map((w) => ({ ...w, w: 1.6, lo: 6.4, hi: 8.1 }))]);
  if (o.l !== false) corner(q, 0, 1, SILL + 0.22, BELT - 0.03);
  if (o.r !== false) corner(q, len, -1, SILL + 0.22, BELT - 0.03);
  for (const w of lower) { plate(q, STONE, w.x - 0.97, w.x + 0.97, 3.25, 5.5, 0.07, [w]); q.hood(STONE, w.x, 0.98, 5.48, 0, 0, 0.28); casement(q, w, -0.25, 2); }
  for (const w of small) { plate(q, STONE, w.x - 0.76, w.x + 0.76, 6.42, 8.04, 0.07, [w]); casement(q, w, -0.25, 2); }
  const [f0, f1] = [o.l === false ? 0 : 1.12, o.r === false ? len : len - 1.12];
  q.run([[f0, 0], [f1, 0]], [[0, FRIEZE - 0.08], [0.06, FRIEZE - 0.05], [0.06, FRIEZE], [0.03, FRIEZE + 0.03]], STONE);
  frieze(q, f0, f1, FRIEZE + 0.03, BELT - 0.03, axes.filter((w) => w > f0 + 0.3 && w < f1 - 0.3), true, seed, 0.02, !o.near);
}

/** consoles under a window, with the ledge they carry */
function ledge(q: Part, x: number, half: number, n: number) {
  q.box(STONE, x - half, x + half, STRING, STRING + 0.26, 0, 0.24);
  q.box(STONE, x - half - 0.05, x + half + 0.05, STRING + 0.2, STRING + 0.27, 0, 0.31);
  q.box(STONE, x - half + 0.08, x + half - 0.08, BELT + 0.68, STRING, 0, 0.05);
  for (let i = 0; i < n; i++) scroll(q, STONE, x - half + 0.2 + (i * (2 * half - 0.4)) / (n - 1), BELT + 0.68, STRING, 0.03, 0.22, 0.19);
}

/** pair of round-headed windows between little columns, in a stone frame */
function pair(q: Part, x: number, kind: 'gable' | 'ledge' | 'scrolls', z = 0) {
  const wins = [-1, 1].map((s): Win => ({ x: x + s * 0.64, w: 0.94, lo: 10.42, hi: 12.93, arch: true }));
  const d = z + 0.08;
  plate(q, STONE, x - 1.5, x + 1.5, STRING + 0.24, 13.5, d, wins);
  ledge(q, x, 1.55, 3);
  for (const w of wins) {
    casement(q, w, -0.24, 4);
    const c = w.hi - w.w / 2;
    q.arc(STONE, w.x, c, w.w / 2, w.w / 2 + 0.13, d - 0.02, d + 0.045, 0, Math.PI, 14);
    q.arc(STONE, w.x, c, w.w / 2 + 0.13, w.w / 2 + 0.17, d - 0.02, d + 0.08, 0, Math.PI, 14);
  }
  const c = 12.46;
  for (const [u, r] of [[0, 0.1], [-1.2, 0.07], [1.2, 0.07]]) {
    q.box(STONE, x + u - r * 1.5, x + u + r * 1.5, 10.38, 10.5, d - 0.02, d + r * 1.6);
    q.lathe(STONE, u ? [[r, 10.5], [r * 0.9, c - 0.28], [r * 1.5, c - 0.1]] : [[r * 1.3, 10.5], [r, 10.6], [r * 0.9, c - 0.28], [r * 1.5, c - 0.1]], x + u, d, u ? 5 : 7, -Math.PI / 2, Math.PI / 2);
    q.box(STONE, x + u - r * 1.9, x + u + r * 1.9, c - 0.1, c, d - 0.02, d + r * 1.9);
  }
  for (const s of [-1, 1]) q.box(STONE, x + s * 1.41 - 0.09, x + s * 1.41 + 0.09, 10.4, 13.48, d - 0.02, d + 0.05);
  for (const [u, v] of [[-1.18, 13.12], [0, 13.05], [1.18, 13.12]]) {
    q.arc(STONE, x + u, v, 0.07, 0.11, d, d + 0.03, 0, Math.PI * 2, 10);
  }
  if (kind === 'gable') {
    q.box(STONE, x - 1.53, x + 1.53, 13.42, 13.52, 0, d + 0.09);
    q.hood(STONE, x, 1.62, 13.56, 0, 1, 0.42, 0.82);
    
  } else {
    q.hood(STONE, x, 1.6, 13.56, 0, 0, 0.42);
    q.quad(SHEET, [x - 1.67, 13.785, 0.42], [x + 1.67, 13.785, 0.42], [x + 1.62, 13.86, 0], [x - 1.62, 13.86, 0]);
    if (kind === 'scrolls') for (const s of [-1, 1]) scroll(q, STONE, x + s * 1.68, 12.75, 13.56, 0, 0.36, 0.22);
  }
}

/** single round-headed window of the sides and the court front */
function single(q: Part, x: number) {
  const w: Win = { x, w: 1.24, lo: 10.42, hi: 12.95, arch: true };
  const c = w.hi - w.w / 2;
  plate(q, STONE, x - 0.95, x + 0.95, STRING + 0.24, 13.5, 0.08, [w]);
  ledge(q, x, 1, 2);
  casement(q, w, -0.24, 4);
  q.arc(STONE, x, c, w.w / 2 + 0.02, w.w / 2 + 0.16, 0.06, 0.12, 0, Math.PI, 14);
  for (const s of [-1, 1]) {
    q.box(STONE, x + s * 0.72 - 0.09, x + s * 0.72 + 0.09, 10.4, c - 0.08, 0.06, 0.12);
    q.box(STONE, x + s * 0.74 - 0.13, x + s * 0.74 + 0.13, c - 0.08, c + 0.02, 0.06, 0.17);
    q.arc(STONE, x + s * 0.76, 13.18, 0.05, 0.09, 0.08, 0.11, 0, Math.PI * 2, 8);
  }
  q.hood(STONE, x, 1.12, 13.58, 0, 0, 0.4);
}

/** main floor: `hi` is where its brick ends */
function main(q: Part, len: number, pairs: number[], singles: number[], hi: number, kind: 'gable' | 'ledge' | 'scrolls', o: Opt, tall = false) {
  const holes = [...pairs.map((x): Win => ({ x, w: 2.8, lo: 10.2, hi: 13.45 })), ...singles.map((x): Win => ({ x, w: 1.7, lo: 10.2, hi: 13.45 }))];
  if (tall) holes.push(...pairs.map((x): Win => ({ x, w: 2.8, lo: 14.2, hi: 15.8 })));
  pierced(q, RED, 0, len, BELT, hi, holes, 0, 0.05);
  const [s0, s1] = [o.l === false ? 0 : 0.8, o.r === false ? len : len - 0.8];
  const wider = holes.map((h) => ({ ...h, w: h.w + 0.2, lo: h.lo - 0.4, hi: h.hi + (h.lo > 14 ? 0.35 : 0.3) }));
  bricks(q, s0, s1, BELT + 0.66, hi, wider);
  let x = s0;
  for (const h of [...holes.filter((k) => k.lo < 14).sort((a, b) => a.x - b.x), { x: s1 + 5, w: 10 }]) {
    if (h.x - h.w / 2 > x) q.run([[x, 0], [h.x - h.w / 2, 0]], [[0, STRING], [0.07, STRING + 0.05], [0.07, STRING + 0.14], [0, STRING + 0.2]], STONE);
    x = h.x + h.w / 2;
  }
  if (o.l !== false) corner(q, 0, 1, BELT + 0.66, hi);
  if (o.r !== false) corner(q, len, -1, BELT + 0.66, hi);
  for (const w of pairs) pair(q, w, kind);
  for (const w of singles) single(q, w);
  if (tall) for (const w of pairs) mezzanine(q, w);
}

/** twin windows of the top floor in the pavilions, a herm between them */
function mezzanine(q: Part, x: number) {
  const wins = [-1, 1].map((s): Win => ({ x: x + s * 0.62, w: 0.96, lo: 14.4, hi: 15.5 }));
  plate(q, STONE, x - 1.5, x + 1.5, 13.86, 15.86, 0.08, wins);
  q.box(STONE, x - 1.42, x + 1.42, 14.26, 14.38, 0, 0.16);
  for (const w of wins) {
    casement(q, w, -0.22, 3, false);
    q.detail(0.05, () => { for (const [l, r, a, b] of [[w.x - 0.54, w.x + 0.54, 15.52, 15.58], [w.x - 0.55, w.x - 0.49, 14.38, 15.58], [w.x + 0.49, w.x + 0.55, 14.38, 15.58]]) q.box(STONE, l, r, a, b, 0.07, 0.115); });
  }
  q.prism('#dad2bf', [[x - 0.05, 14.4], [x + 0.05, 14.4], [x + 0.095, 14.98], [x - 0.095, 14.98]], 0.06, 0.17);
  q.detail(0.09, () => {
    q.ball('#dad2bf', [x, 15.1, 0.14], [0.13, 0.13, 0.07], 8);
    q.ball('#dad2bf', [x, 15.32, 0.16], [0.065, 0.09, 0.07], 8);
    q.box('#dad2bf', x - 0.12, x + 0.12, 15.42, 15.5, 0.06, 0.22);
  });
  q.box(STONE, x - 1.54, x + 1.54, 15.78, 15.88, 0, 0.2);
  q.hood(STONE, x, 1.6, 15.88, 0, 0, 0.36);
}

/** scrolls and shields under the eaves of a pavilion, a little square field at each corner */
function crownFrieze(q: Part, len: number, axes: number[]) {
  const [y0, y1] = [16.32, 17.28];
  q.flat(STONE, 0, len, 16.12, 17.6, 0);
  q.run([[0, 0], [len, 0]], [[0, y0 - 0.1], [0.05, y0 - 0.07], [0.05, y0 - 0.02], [0.02, y0]], STONE);
  for (const x of [0.5, len - 0.5]) {
    q.flat('#b98d74', x - 0.42, x + 0.42, y0 + 0.04, y1 - 0.04, 0.01);
    q.flat(STONE, x - 0.36, x + 0.36, y0 + 0.1, y1 - 0.1, 0.014);
    q.detail(0.06, () => { for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; leaf(q, '#b98d74', [x, 16.8], [x + Math.cos(a) * 0.3, 16.8 + Math.sin(a) * 0.32], 0.34, 0.016, 0.003, 0, true); } });
  }
  frieze(q, 1.05, len - 1.05, y0, y1, axes, false, 0, 0.012);
}

/** storey above the main cornice: windows, pilasters with clay capitals and the drawings between them */
function attic(q: Part, len: number, pairs: number[], singles: number[], seed: number) {
  const [foot, sill, cap, arch] = [ATTIC + 0.25, 17.5, 19.95, 20.36];
  const wins: Win[] = [...pairs.flatMap((x) => [-1, 1].map((s): Win => ({ x: x + s * 0.62, w: 0.96, lo: sill, hi: 19.76, arch: true }))), ...singles.map((x): Win => ({ x, w: 1.26, lo: sill, hi: 19.76, arch: true }))];
  q.wall(STONE, 0, len, ATTIC - 0.1, EAVE - 0.1, wins, 0, 0.34);
  for (const w of wins) {
    casement(q, w, -0.32, 3);
    const c = w.hi - w.w / 2;
    q.arc(STONE, w.x, c, w.w / 2 + 0.03, w.w / 2 + 0.15, 0, 0.07, 0, Math.PI, 14);
    q.arc(STONE, w.x, c, w.w / 2 + 0.15, w.w / 2 + 0.2, 0, 0.11, 0, Math.PI, 14);
    for (const s of [-1, 1]) {
      const e = w.x + s * (w.w / 2 + 0.1);
      q.box(STONE, e - 0.07, e + 0.07, sill, c - 0.09, 0, 0.06);
      q.box(STONE, e - 0.11, e + 0.11, c - 0.09, c + 0.01, 0, 0.11);
    }
  }
  // bays from pilaster to pilaster, and the fields between two bays
  const bays = [...pairs.map((x) => [x, 1.42]), ...singles.map((x) => [x, 0.98])].sort((a, b) => a[0] - b[0]);
  const w = 0.4;
  const cols = [w / 2 + 0.04, ...bays.flatMap(([x, h]) => [x - h - w / 2, x + h + w / 2]), len - w / 2 - 0.04];
  // projecting pedestals under the pilasters, mouldings over and under them
  const step = (y: Pt2[]) => {
    let x = 0;
    for (const c of cols) { if (c - 0.27 > x + 0.02) q.run([[x, 0], [c - 0.27, 0]], y, STONE); q.run([[c - 0.27, 0.09], [c + 0.27, 0.09]], y, STONE); for (const s of [-1, 1]) q.quad(STONE, [c + s * 0.27, y[0][1], s > 0 ? 0.09 : 0], [c + s * 0.27, y[0][1], s > 0 ? 0 : 0.09], [c + s * 0.27, y[y.length - 1][1], s > 0 ? 0 : 0.09], [c + s * 0.27, y[y.length - 1][1], s > 0 ? 0.09 : 0]); x = c + 0.27; }
    if (len > x) q.run([[x, 0], [len, 0]], y, STONE);
  };
  step([[0, ATTIC], [0.1, ATTIC], [0.1, foot - 0.08], [0.04, foot]]);
  step([[0, sill - 0.32], [0.07, sill - 0.26], [0.12, sill - 0.14], [0.12, sill - 0.04], [0, sill]]);
  const red = '#bb7d60';
  for (const c of cols) {
    q.box(STONE, c - 0.23, c + 0.23, foot, sill - 0.3, 0, 0.1);
    q.box(STONE, c - w / 2, c + w / 2, sill, cap, 0, 0.09);
    q.box(STONE, c - w / 2 - 0.05, c + w / 2 + 0.05, sill, sill + 0.12, 0, 0.14);
    q.detail(0.05, () => {
      for (const [a, b, l, z] of [[foot + 0.06, sill - 0.36, 0.17, 0.104], [sill + 0.2, cap - 0.06, 0.14, 0.094]]) {
        for (const s of [-1, 1]) q.flat(red, c + s * l - 0.018, c + s * l + 0.018, a, b, z);
        for (const y of [a, b - 0.036]) q.flat(red, c - l, c + l, y, y + 0.036, z);
      }
    });
    clayCapital(q, c, w, cap, arch, 0.09);
  }
  const cities = ['MILANO', 'VENEZIA', 'FIRENZE', 'ROMA', 'PADUA', 'SIENA', 'WIEN', 'AUGSBURG', 'BASEL', 'ULM'];
  for (let i = 0; i < cols.length; i += 2) {
    const [a, b] = [cols[i] + w / 2 + 0.05, cols[i + 1] - w / 2 - 0.05];
    if (b - a < 0.3) continue;
    if (b - a > 0.8) art(q, a, b, sill + 0.05, cap + 0.3, (i / 2 + seed) % 6, 0.012);
    else hanging(q, (a + b) / 2, b - a, sill + 0.05, cap + 0.3, cities[(i / 2 + seed) % cities.length], 0.012);
    field(q, a, b, foot + 0.05, sill - 0.36, 0.012);
  }
  for (const [x, h] of bays) field(q, x - h + 0.08, x + h - 0.08, foot + 0.05, sill - 0.36, 0.012);
  // architrave, brackets with painted squares between them
  q.run([[0, 0], [len, 0]], [[0.09, arch], [0.12, arch + 0.01], [0.12, arch + 0.15], [0.16, arch + 0.16], [0.16, arch + 0.27], [0.21, arch + 0.31], [0.1, arch + 0.36]], STONE);
  const n = Math.round(len / 0.63);
  q.flat('#3b3a3d', 0, len, arch + 0.36, 21.08, 0.1);
  for (let i = 0; i <= n; i++) {
    const x = (i * len) / n;
    scroll(q, STONE, Math.min(len - 0.1, Math.max(0.1, x)), arch + 0.4, 21.08, 0.1, 0.62, 0.19);
    if (i < n) q.detail(0.05, () => { const c = x + len / n / 2; for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; const v = (r: number, t: number): [number, number, number] => [c + Math.cos(a + t) * r, 20.88 + Math.sin(a + t) * r * 0.94, 0.106]; q.tri('#c8c1b0', v(0.045, -0.5), v(0.12, 0), v(0.045, 0.5)); } });
  }
}

/** mouldings that run round corners */
const belt = (y: number): Pt2[] => [[0, y - 0.04], [0.06, y], [0.06, y + 0.08], [0.12, y + 0.11], [0.12, y + 0.2], [0.24, y + 0.3], [0.4, y + 0.34], [0.4, y + 0.44], [0.46, y + 0.48], [0.5, y + 0.55], [0.5, y + 0.58], [0, y + 0.68]];
const beltSkin = belt(0).slice(1).map((_, i, a) => (i === a.length - 1 ? SHEET : STONE));
const upper: Pt2[] = [[0, UPPER - 0.03], [0.05, UPPER], [0.05, UPPER + 0.14], [0.1, UPPER + 0.17], [0.1, UPPER + 0.27], [0.2, UPPER + 0.38], [0.44, UPPER + 0.43], [0.44, UPPER + 0.6], [0.5, UPPER + 0.66], [0.58, UPPER + 0.8], [0.58, UPPER + 0.84], [0, UPPER + 1.05]];
const top: Pt2[] = [[0.1, 21.06], [0.82, 21.08], [0.82, 21.28], [0.88, 21.32], [1, 21.48], [1, 21.5]];

export function museum(p: Part) {
  const front = side(C, 0);
  const l = length(front);
  const mid = l / 2;
  const five = [-9.95, -4.98, 0, 4.98, 9.95].map((x) => mid + x);
  // middle block towards the Ring
  p.on(...front, (q) => {
    ground(q, l, five, { near: true, grilles: true, gap: [mid - 2.16, mid + 2.16] }, 0);
    main(q, l, five, [], UPPER, 'gable', {});
    attic(q, l, five, [], 0);
  });
  // its sides: a bay like those of the front, then the wing, then the bays towards the court
  const long = length(side(C, 1));
  const small = (rev: boolean) => { const a = [2.95]; const b = row(10, 8.72, 3.7); return rev ? [a.map((x) => long - x), b.map((x) => long - x)] : [a, b]; };
  for (const [i, rev] of [[1, false], [3, true]] as const) p.on(...side(C, i), (q) => {
    const [a, b] = small(rev);
    attic(q, long, a, b, rev ? 3 : 1);
    q.flat(RED, 0, long, 15, UPPER, 0);
  });
  const cut = (i: number, a: number, b: number): Line => { const [s, e] = side(C, i); const k = (t: number): Pt2 => [s[0] + ((e[0] - s[0]) * t) / long, s[1] + ((e[1] - s[1]) * t) / long]; return [k(a), k(b)]; };
  p.on(...cut(1, 0, 6.2), (q, w) => { ground(q, w, [2.95], { near: true, r: false, door: 2.95 }, 5); main(q, w, [2.95], [], UPPER, 'gable', { r: false }); });
  p.on(...cut(3, long - 6.2, long), (q, w) => { ground(q, w, [w - 2.95], { near: true, l: false }, 6); main(q, w, [w - 2.95], [], UPPER, 'gable', { l: false }); });
  p.on(...cut(1, long - 9, long), (q, w) => { low(q, w, [w - 6.75, w - 3.05], { l: false }, 1); main(q, w, [], [w - 6.75, w - 3.05], UPPER, 'ledge', { l: false }); });
  p.on(...cut(3, 0, 9), (q, w) => { low(q, w, [3.05, 6.75], { r: false }, 3); main(q, w, [], [3.05, 6.75], UPPER, 'ledge', { r: false }); });
  p.on(...side(C, 2), (q, w) => {
    const x = row(7, w / 2 - 11.1, 3.7);
    low(q, w, x, {}, 2);
    main(q, w, [], x, UPPER, 'ledge', {});
    attic(q, w, [], x, 5);
  });
  for (const [r, m] of [[belt(BELT), beltSkin], [upper, upper.slice(1).map((_, i, a) => (i === a.length - 1 ? SHEET : STONE))], [top, STONE]] as [Pt2[], Mat | Mat[]][]) p.run(C, r, m, true);
  for (let i = 0; i < 4; i++) p.on(...side(C, i), (q, w) => { teeth(q, STONE, 0, w, UPPER + 0.28, UPPER + 0.38, 0.05, 0.18, 0.26, 0.145); teeth(q, STONE, 0, w, BELT + 0.21, BELT + 0.3, 0.05, 0.2, 0.26, 0.145); });

  // pavilions
  for (const [r, seed] of [[N, 1], [S, 3]] as [Pt2[], number][]) {
    for (let i = 0; i < 4; i++) p.on(...side(r, i), (q, w) => {
      const wide = w > 20;
      // the inner long side is hidden by the wing but for its top
      if ((r === N && i === 1) || (r === S && i === 3)) {
        q.wall(RED, 0, w, 14, 16.2, [], 0);
        return crownFrieze(q, w, row(6, w / 2 - 11.93, 4.77));
      }
      const x = wide ? row(6, w / 2 - 11.93, 4.77) : [w / 2 - 2.25, w / 2 + 2.25];
      const near = r === S ? i < 2 : i === 0;
      ground(q, w, x, { near, blinds: r === S && i === 1 }, seed + i);
      main(q, w, x, [], 16.2, 'ledge', {}, true);
      crownFrieze(q, w, x);
      if (r === S && i === 1) plaque(q, (x[2] + x[3]) / 2);
      if (r === S && i === 0) banner(q, w - 2.4);
    });
    p.run(r, belt(BELT), beltSkin, true);
    p.run(r, [[0.02, 17.26], [0.08, 17.3], [0.08, 17.42], [0.16, 17.46], [0.16, 17.52], [0.62, 17.6], [0.62, 17.78], [0.68, 17.82], [0.8, 17.98], [0.8, 18]], STONE, true);
    for (let i = 0; i < 4; i++) p.on(...side(r, i), (q, w) => {
      teeth(q, STONE, -0.4, w + 0.4, 17.5, 17.62, 0.1, 0.58, 0.42, 0.17);
      teeth(q, STONE, 0, w, BELT + 0.21, BELT + 0.3, 0.05, 0.2, 0.26, 0.145);
    });
  }

  // wings: five bays each, white balustrade over the moulding
  for (const [k, w] of [NW, SW, NG, SG].entries()) p.on(...w, (q, len) => {
    const x = row(5, len / 2 - 8.96, 4.48);
    const o: Opt = { l: false, r: false, near: k < 2 };
    ground(q, len, x, o, k * 2);
    main(q, len, x, [], UPPER, k < 2 ? 'ledge' : 'scrolls', o);
    q.run([[0, 0], [len, 0]], belt(BELT), beltSkin);
    q.run([[0, 0], [len, 0]], upper, upper.slice(1).map((_, i, a) => (i === a.length - 1 ? SHEET : STONE)));
    { teeth(q, STONE, 0, len, UPPER + 0.28, UPPER + 0.38, 0.05, 0.18, 0.26, 0.145); teeth(q, STONE, 0, len, BELT + 0.21, BELT + 0.3, 0.05, 0.2, 0.26, 0.145); };
    // rainwater pipe in the corner of the pavilion
    const e = k === 0 || k === 3 ? 0.25 : len - 0.25;
    q.limb('#6e7672', [e, 0.3, 0.3], [e, UPPER + 0.4, 0.3], 0.06, 0.06, 8);
  });
}

/** stone tablet in a little temple front between two windows of the Weiskirchnerstraße */
function plaque(q: Part, x: number) {
  q.box(STONE, x - 0.72, x + 0.72, 3.4, 3.52, 0, 0.2);
  q.box('#d8ccae', x - 0.5, x + 0.5, 3.52, 4.95, 0, 0.05);
  for (const s of [-1, 1]) q.box(STONE, x + s * 0.55 - 0.08, x + s * 0.55 + 0.08, 3.52, 4.95, 0, 0.13);
  q.hood(STONE, x, 0.72, 4.95, 0, 1, 0.26, 0.42);
  q.detail(0.03, () => { for (let i = 0; i < 9; i++) { const h = 0.3 + 0.12 * pick(i, x); q.flat('#8c6f3e', x - h, x + h, 4.72 - i * 0.12, 4.755 - i * 0.12, 0.054); } });
}

/** long white cloth with the letters of the museum, hung from a pole beside the corner */
function banner(q: Part, x: number) {
  const z = 1.15;
  q.box('#b93a2e', x - 0.05, x + 0.05, 15.7, 15.8, 0, z + 0.5, true);
  q.box('#b93a2e', x - 0.05, x + 0.05, 5.5, 5.6, 0, z + 0.5, true);
  // it hangs across the front, seen from both ways along the Ring
  const c = new Part();
  for (const s of [0, 1]) {
    const f = new Part();
    f.flat('#eeeeea', -0.42, 0.42, 5.6, 15.7, 0.012);
    for (const [i, t] of ['M', 'A', 'K'].entries()) f.text('#26282a', t, 0, 14 - i * 3.5, 0.62, 0.016, 0);
    c.add(f, 0, 0, 0, s * Math.PI);
  }
  q.add(c, x, 0, z, Math.PI / 2);
}
