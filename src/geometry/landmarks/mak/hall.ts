import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { ionic } from '../../heroes/eastKit';
import { rounded, shape, stroke } from '../../heroes/ringOrnament';
import type { Pt2 } from '../../../types';
import { bricks, casement, parapet, pierced, SHEET, teeth } from './skin';

/**
 * Exhibition hall, Weiskirchnerstraße 3 (Ludwig Baumann, 1909). Storeys measured in "Museum Angewandte Kunst.JPG" and "Wien, der Wienfluss,
 * Blick zum MAK-Museum", the entrance in "Mak Seiteneingang mit Mosaik"; river side from there and from the night picture "MAK Plattform".
 */

const BEIGE: Mat = '#c9bb9b';
const LIGHT: Mat = '#d8cdb3';
const BROWN: Mat = '#9a634a';
const GREY: Mat = '#bdb4a0';
const JOINT: Mat = '#8d8169';
const WOOD: Mat = '#6b4a3a';
const SOFFIT: Mat = '#4d433a';

/** block towards the street: garden side, street with its slightly projecting middle, river side, back over the hall */
export const BLOCK: Pt2[] = [[877.31, -124.17], [868.08, -105.82], [876.72, -101.45], [876.53, -101.08], [896.64, -91.34], [896.95, -91.87], [905.58, -87.65], [914.24, -106.25]];
/** hall behind it, two storeys: river side, its corner, north, garden */
export const HALL: Pt2[] = [[914.24, -106.25], [925.5, -129.62], [925.72, -129.46], [930.79, -139.89], [893.34, -157.98], [877.31, -124.17]];

/** bands of smooth stone, broken at the windows */
function banded(q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, wins: Win[], h = 0.42) {
  q.wall(JOINT, x0, x1, y0, y1, wins.filter((o) => o.lo < y1 && o.hi > y0).map((o) => ({ ...o, lo: Math.max(o.lo, y0), arch: o.arch && o.hi < y1 })), 0.006, 0);
  q.courses(m, x0, x1, y0, y1, 0, 0.055, h, wins, 0, 0.05);
}

/** corner stones, alternately long and short, half a hand proud */
function edge(q: Part, x: number, s: 1 | -1, y0: number, y1: number) {
  const n = Math.round((y1 - y0) / 0.4);
  const h = (y1 - y0) / n;
  q.flat('#ad9f82', Math.min(x, x + s * 0.72), Math.max(x, x + s * 0.72), y0, y1, 0.008);
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.72 : 1;
    q.box(BEIGE, Math.min(x - s * 0.06, x + s * w), Math.max(x - s * 0.06, x + s * w), y0 + i * h + 0.02, y0 + (i + 1) * h - 0.02, 0, 0.06);
  }
}

/** two small round-headed windows under one double arch */
function twin(q: Part, x: number, w = 0.66) {
  for (const s of [-1, 1]) {
    const o: Win = { x: x + s * (w / 2 + 0.13), w, lo: 18.3, hi: 20.02, arch: true };
    const c = o.hi - w / 2;
    casement(q, o, -0.22, 2, undefined, WOOD);
    q.arc(LIGHT, o.x, c, w / 2, w / 2 + 0.2, 0, 0.09, 0, Math.PI, 12);
    q.box(LIGHT, x + s * (w + 0.29) - 0.17, x + s * (w + 0.29) + 0.17, c - 0.1, c + 0.02, 0, 0.12);
  }
  q.lathe(LIGHT, [[0.13, 18.3], [0.1, 18.38], [0.09, 19.42], [0.15, 19.56]], x, 0, 8, -Math.PI / 2, Math.PI / 2);
  q.box(LIGHT, x - 0.17, x + 0.17, 19.54, 19.7, 0, 0.17);
}
const tops = (xs: number[], w = 0.66): Win[] => xs.flatMap((x) => [-1, 1].map((s): Win => ({ x: x + s * (w / 2 + 0.13), w, lo: 18.3, hi: 20.02, arch: true })));

/** part of brick: `l`, `r` where corner stones stand */
function brick(q: Part, len: number, xs: number[], l: boolean, r: boolean, only = false) {
  const top = tops(xs);
  if (only) {
    // above the roof of the hall
    q.wall(BROWN, 0, len, 16.4, 21.3, top, 0, 0.24);
    bricks(q, 0, len, 18.3, 21.05, top.map((o) => ({ ...o, w: o.w + 0.4, hi: o.hi + 0.2 })));
    q.box(BEIGE, 0, len, 17.95, 18.28, 0, 0.05);
    for (const x of xs) twin(q, x);
    return;
  }
  const large = xs.map((x): Win => ({ x, w: 1.34, lo: 10.55, hi: 12.9 }));
  const small = xs.map((x): Win => ({ x, w: 1.24, lo: 14.4, hi: 15.72 }));
  const low = xs.map((x): Win => ({ x, w: 1.16, lo: 2.95, hi: 5.5 }));
  pierced(q, BEIGE, 0, len, 0, 9.3, low, 0, 0.26);
  pierced(q, BROWN, 0, len, 9.3, 16.6, [...large, ...small], 0, 0.26);
  q.wall(BROWN, 0, len, 16.6, 21.3, top, 0, 0.24);
  const [s0, s1] = [l ? 0.72 : 0, r ? len - 0.72 : len];
  bricks(q, s0, s1, 10.42, 16.56, [...large.map((o) => ({ ...o, w: 2, lo: 9, hi: 13.75 })), ...small.map((o) => ({ ...o, w: 1.94, lo: 13.6, hi: 16.4 }))]);
  bricks(q, s0, s1, 18.3, 21.05, top.map((o) => ({ ...o, w: o.w + 0.4, hi: o.hi + 0.2 })));
  banded(q, BEIGE, l ? -0.05 : 0, r ? len + 0.05 : len, 2.78, 8.85, low.map((o) => ({ ...o, w: o.w + 0.5, hi: o.hi + 0.62 })));
  if (l) for (const [a, b] of [[10.42, 16.56], [18.28, 21.05]]) edge(q, 0, 1, a, b);
  if (r) for (const [a, b] of [[10.42, 16.56], [18.28, 21.05]]) edge(q, len, -1, a, b);
  q.box(BEIGE, 0, len, 17.95, 18.28, 0, 0.05);
  for (const o of low) {
    q.box(LIGHT, o.x - 0.8, o.x + 0.8, o.lo - 0.16, o.lo, 0, 0.12);
    for (const s of [-1, 1]) q.box(LIGHT, o.x + s * 0.69 - 0.11, o.x + s * 0.69 + 0.11, o.lo, o.hi, 0, 0.07);
    q.box(LIGHT, o.x - 0.8, o.x + 0.8, o.hi, o.hi + 0.28, 0, 0.07);
    q.hood(LIGHT, o.x, 0.86, o.hi + 0.3, 0, 0, 0.26);
    casement(q, o, -0.24, 3, undefined, WOOD);
    // cellar light in the plinth
    q.flat('#24221e', o.x - 0.42, o.x + 0.42, 0.5, 0.88, 0.126);
  }
  for (const o of large) {
    for (const s of [-1, 1]) q.box(LIGHT, o.x + s * 0.83 - 0.16, o.x + s * 0.83 + 0.16, 10.4, 12.9, 0, 0.09);
    q.box(LIGHT, o.x - 0.99, o.x + 0.99, 12.9, 13.45, 0, 0.09);
    q.box(LIGHT, o.x - 0.8, o.x + 0.8, 12.98, 13.05, 0, 0.12);
    casement(q, o, -0.24, 3, undefined, WOOD);
  }
  for (const x of xs) twin(q, x);
  for (const o of small) {
    q.hood(LIGHT, o.x, 1.06, 13.5, 0, 0, 0.3);
    q.box(LIGHT, o.x - 0.95, o.x + 0.95, 13.72, 14.4, 0, 0.07);
    for (const s of [-1, 1]) q.box(LIGHT, o.x + s * 0.785 - 0.165, o.x + s * 0.785 + 0.165, 14.4, 15.72, 0, 0.09);
    q.box(LIGHT, o.x - 0.95, o.x + 0.95, 15.72, 16.12, 0, 0.09);
    q.hood(LIGHT, o.x, 0.98, 16.12, 0, 0, 0.26);
    casement(q, o, -0.24, 2, undefined, WOOD);
  }
}

/** middle of the street front: three great windows over the entrance, all in stone */
function middle(q: Part, len: number) {
  const c = len / 2;
  const three = [-5.6, 0, 5.6].map((d) => c + d);
  const six = [-7, -4.2, -1.4, 1.4, 4.2, 7].map((d) => c + d);
  const doors: Win[] = [-5.6, 5.6].map((d): Win => ({ x: c + d, w: 2.5, lo: 2.95, hi: 7.9, arch: true }));
  const gate: Win = { x: c, w: 3.06, lo: 0.6, hi: 6.55, arch: true };
  const big = three.flatMap((x): Win[] => [{ x, w: 2.96, lo: 10.5, hi: 13.1 }, { x, w: 2.96, lo: 13.8, hi: 15.3 }]);
  q.wall(BEIGE, 0, len, 0, 9.3, [...doors, gate], 0, 0.45);
  pierced(q, BEIGE, 0, len, 9.3, 17.4, big, 0, 0.36);
  q.wall(BEIGE, 0, len, 17.4, 21.3, tops(six, 0.62), 0, 0.24);
  banded(q, BEIGE, -0.05, len + 0.05, 2.78, 8.85, [...doors.map((o) => ({ ...o, w: o.w + 0.7, hi: o.hi + 0.35 })), { x: c, w: 5.3, lo: 0, hi: 9 }]);
  for (const o of doors) {
    casement(q, o, -0.34, 4, false, WOOD, 2);
    const y = o.hi - o.w / 2;
    q.arc(LIGHT, o.x, y, 1.25, 1.42, 0, 0.09, 0, Math.PI, 20);
    q.arc(LIGHT, o.x, y, 1.42, 1.6, 0, 0.14, 0, Math.PI, 20);
    for (const s of [-1, 1]) q.box(LIGHT, o.x + s * 1.43 - 0.18, o.x + s * 1.43 + 0.18, o.lo, y, 0, 0.09);
    q.prism(LIGHT, [[o.x - 0.17, o.hi - 0.02], [o.x + 0.17, o.hi - 0.02], [o.x + 0.24, o.hi + 0.5], [o.x - 0.24, o.hi + 0.5]], 0, 0.24);
    q.box(LIGHT, o.x - 1.65, o.x + 1.65, 2.78, 2.95, 0, 0.16);
  }
  entrance(q, c, gate);
  // great windows of three lights in two storeys, a sculpted transom between, pilasters beside them
  for (const x of three) {
    for (const s of [-1, 1]) {
      q.box(LIGHT, x + s * 1.75 - 0.24, x + s * 1.75 + 0.24, 10.42, 15.35, 0, 0.16);
      q.box(LIGHT, x + s * 1.75 - 0.3, x + s * 1.75 + 0.3, 14.98, 15.35, 0, 0.24);
      q.box(LIGHT, x + s * 0.5 - 0.11, x + s * 0.5 + 0.11, 10.5, 15.3, -0.3, 0.06);
    }
    for (const [lo, hi, rows] of [[10.5, 13.1, 3], [13.8, 15.3, 3]]) for (const d of [-1.05, 0, 1.05]) casement(q, { x: x + d, w: d ? 0.86 : 0.78, lo, hi }, -0.3, rows, undefined, WOOD);
    q.box(LIGHT, x - 1.5, x + 1.5, 13.1, 13.8, -0.1, 0.04);
    q.box(LIGHT, x - 1.52, x + 1.52, 13.68, 13.8, 0, 0.12);
    q.detail(0.08, () => { for (let i = -2; i <= 2; i++) { q.arc(BEIGE, x + i * 0.56, 13.4, 0.11, 0.17, 0.03, 0.08, 0, Math.PI * 2, 10); q.ball(BEIGE, [x + i * 0.56, 13.4, 0.05], [0.07, 0.07, 0.04], 6); } });
    q.run([[x - 2.06, 0], [x + 2.06, 0]], [[0, 15.35], [0.14, 15.38], [0.14, 15.52], [0.3, 15.62], [0.36, 15.74], [0, 15.8]], LIGHT);
    teeth(q, LIGHT, x - 2, x + 2, 15.4, 15.5, 0.1, 0.24, 0.2, 0.11);
  }
  // panels with rounds and shields along the frieze
  const n = 11;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * len) / n;
    q.box(LIGHT, x - 0.82, x + 0.82, 16.05, 17.15, 0, 0.05);
    q.box(BEIGE, x - 0.72, x + 0.72, 16.15, 17.05, 0, 0.065);
    q.detail(0.1, () => {
      if (i % 2) { q.arc(LIGHT, x, 16.6, 0.27, 0.38, 0.05, 0.12, 0, Math.PI * 2, 16); q.ball(LIGHT, [x, 16.6, 0.06], [0.15, 0.2, 0.09], 8); }
      else { q.prism(LIGHT, [[x, 16.22], [x + 0.26, 16.45], [x + 0.28, 16.92], [x - 0.28, 16.92], [x - 0.26, 16.45]], 0.05, 0.13); for (const s of [-1, 1]) q.arc(LIGHT, x + s * 0.44, 16.6, 0.05, 0.14, 0.05, 0.11, 0, Math.PI * 2, 10); }
    });
  }
  // little windows on top, sunk panels between them
  for (const x of six) twin(q, x, 0.62);
  const mids = [0.9, ...six.slice(1).map((x) => x - 1.4), len - 0.9];
  for (const x of mids) for (const [a, b, u, v] of [[-0.38, 0.38, 18.42, 18.47], [-0.38, 0.38, 19.42, 19.47], [-0.38, -0.33, 18.47, 19.42], [0.33, 0.38, 18.47, 19.42]]) q.box(LIGHT, x + a, x + b, u, v, 0, 0.05);
  for (const [a, b] of [[9.9, 17], [18.28, 21.05]]) { edge(q, 0, 1, a, b); edge(q, len, -1, a, b); }
}

/** entrance: steps, two Ionic columns, entablature and an arch with a mosaic */
function entrance(q: Part, x: number, o: Win) {
  const STONE: Mat = '#ddd2b8';
  const y = o.hi - o.w / 2;
  q.arc(STONE, x, y, 1.53, 1.62, 0, 0.1, 0, Math.PI, 24);
  q.arc(STONE, x, y, 1.62, 1.8, 0, 0.16, 0, Math.PI, 24);
  q.arc(STONE, x, y, 1.8, 1.97, 0, 0.3, 0, Math.PI, 24);
  q.arc('#efe6cf', x, y, 1.97, 2.02, 0, 0.36, 0, Math.PI, 24);
  for (const s of [-1, 1]) {
    q.box(STONE, x + s * 1.95 - 0.38, x + s * 1.95 + 0.38, 0.1, 0.52, -0.1, 0.72);
    q.lathe(STONE, [[0.32, 0.52], [0.32, 0.6], [0.29, 0.66], [0.26, 0.7], [0.28, 0.76]], x + s * 1.95, 0.32, 16);
    ionic(q, STONE, x + s * 1.95, 0.32, 0.72, 4.5, 0.24, false, 16);
    q.run([[x + s * 1.95 - 0.36, 0], [x + s * 1.95 - 0.36, 0.62], [x + s * 1.95 + 0.36, 0.62], [x + s * 1.95 + 0.36, 0]], [[0, 4.5], [0, 4.68], [0.04, 4.7], [0.04, 4.82], [0.14, 4.94], [0.14, 5], [-0.36, 5.02]], STONE);
    // door leaf of dark wood folded back into the passage
    const d = x + s * 1.47;
    q.quad('#4a3329', [d, 0.62, s > 0 ? -1.3 : -0.1], [d, 0.62, s > 0 ? -0.1 : -1.3], [d, 4.4, s > 0 ? -0.1 : -1.3], [d, 4.4, s > 0 ? -1.3 : -0.1]);
    q.quad(STONE, [x + s * 1.53, 0.6, s > 0 ? -1.5 : 0], [x + s * 1.53, 0.6, s > 0 ? 0 : -1.5], [x + s * 1.53, 5, s > 0 ? 0 : -1.5], [x + s * 1.53, 5, s > 0 ? -1.5 : 0], 0.8);
  }
  q.box(STONE, x - 1.6, x + 1.6, 4.45, 4.72, -0.3, 0.12);
  q.box(STONE, x - 1.6, x + 1.6, 4.72, 5, -0.3, 0.2);
  // glass doors in black steel
  const steel: Mat = 'metal#24282a';
  q.pane({ x, w: 3.06, lo: 0.6, hi: 4.45 }, -1.4, steel, 2, 1, 0.07, '#333d42');
  q.box(steel, x - 1.53, x + 1.53, 2.98, 3.1, -1.4, -1.3);
  for (const s of [-1, 1]) q.box('metal#c4c8c6', x + s * 0.14 - 0.02, x + s * 0.14 + 0.02, 1.2, 2.7, -1.3, -1.26, true);
  q.flat('#f0eee6', x - 0.7, x - 0.24, 1.3, 1.95, -1.33);
  q.quad('#9d968a', [x - 1.53, 0.6, 0.1], [x + 1.53, 0.6, 0.1], [x + 1.53, 0.6, -1.4], [x - 1.53, 0.6, -1.4]);
  q.quad('#6f675b', [x - 1.53, 4.45, -1.4], [x + 1.53, 4.45, -1.4], [x + 1.53, 4.45, -0.3], [x - 1.53, 4.45, -0.3], 0.6);
  for (let i = 0; i < 3; i++) q.box('#b5aa9a', x - 1.5, x + 1.5, 0.05, 0.6 - i * 0.14, -0.1, 0.35 + i * 0.32);
  // mosaic: three figures of the arts before gold hills, the letters of the museum in blue tubes
  const at = (l: Pt2[]) => rounded(l.map(([u, v]): Pt2 => [x + u, y + v]), true, 2);
  const z = -0.2;
  q.arc('#5f6d80', x, y, 0, 1.53, z - 0.02, z, 0, Math.PI, 26);
  const f = (m: Mat, k: number, l: Pt2[]) => shape(q, m, at(l), z + 0.004 + k * 0.003);
  f('#a8842f', 0, [[-1.48, 0.02], [-1.42, 0.5], [-1, 0.62], [-0.55, 0.42], [-0.4, 0.02]]);
  f('#b08c35', 0, [[0.36, 0.02], [0.5, 0.55], [0.95, 0.85], [1.4, 0.5], [1.48, 0.02]]);
  q.arc('#b9a45f', x, y + 0.6, 0.72, 0.8, z, z + 0.005, 0.1, Math.PI - 0.1, 20);
  f('#7d352d', 2, [[-0.62, 0.02], [-0.66, 0.5], [-0.72, 0.95], [-0.5, 1.12], [-0.3, 1], [-0.32, 0.5], [-0.24, 0.02]]);
  f('#3a6847', 3, [[-0.7, 0.62], [-0.5, 0.7], [-0.24, 0.4], [-0.2, 0.05], [-0.42, 0.02], [-0.5, 0.35]]);
  f('#bfae7c', 3, [[-0.18, 0.02], [-0.2, 0.7], [-0.16, 1.12], [0.12, 1.12], [0.17, 0.7], [0.16, 0.02]]);
  f('#4d587c', 2, [[0.24, 0.02], [0.3, 0.55], [0.62, 0.55], [0.6, 0.02]]);
  f('#94694c', 3, [[0.28, 0.5], [0.26, 1], [0.46, 1.08], [0.68, 0.98], [0.62, 0.5]]);
  q.arc('#cdb466', x - 0.02, y + 1.24, 0, 0.18, z, z + 0.014, 0, Math.PI * 2, 14);
  for (const [u, v] of [[-0.48, 1.2], [-0.02, 1.27], [0.46, 1.18]]) { q.arc('#4a3426', x + u, y + v, 0, 0.12, z, z + 0.016, 0, Math.PI * 2, 10); q.arc('#a97f60', x + u, y + v - 0.03, 0, 0.09, z, z + 0.019, 0, Math.PI * 2, 10); }
  stroke(q, '#a97f60', at([[-0.7, 0.95], [-0.9, 0.7], [-0.98, 0.95]]).slice(0, 5), 0.09, z + 0.02, 2);
  for (const s of [-1, 1]) f('#7d553c', 3, [[s * 0.95, 0.02], [s * 0.9, 0.3], [s * 1.08, 0.42], [s * 1.25, 0.2], [s * 1.36, 0.02]].map(([u, v]): Pt2 => [u, v]));
  // folds of the robes, haloes, dark rings round the letters
  q.detail(0.03, () => {
    for (const [m, l] of [['#5a2520', [[-0.6, 0.1], [-0.56, 0.5], [-0.62, 0.9]]], ['#5a2520', [[-0.42, 0.45], [-0.4, 0.75], [-0.46, 0.98]]], ['#27492f', [[-0.5, 0.36], [-0.36, 0.25], [-0.32, 0.05]]], ['#27492f', [[-0.62, 0.62], [-0.42, 0.45], [-0.28, 0.12]]], ['#8f8052', [[-0.1, 0.05], [-0.11, 0.5], [-0.07, 0.95]]], ['#8f8052', [[0.07, 0.05], [0.06, 0.55], [0.03, 1]]], ['#8f8052', [[-0.16, 0.72], [0, 0.66], [0.14, 0.74]]], ['#343d59', [[0.36, 0.05], [0.4, 0.3], [0.44, 0.52]]], ['#6d4a35', [[0.34, 0.92], [0.46, 0.86], [0.6, 0.92]]], ['#6d4a35', [[0.46, 0.86], [0.46, 0.7], [0.45, 0.55]]]] as [Mat, Pt2[]][]) stroke(q, m, l.map(([u, v]): Pt2 => [x + u, y + v]), 0.022, z + 0.022, 2);
  });
  for (const [i, t] of ['M', 'A', 'K'].entries()) q.text('glow#4a5fc0', t, x + (i - 1) * 0.96, y + 0.05, 0.36, z + 0.14, 0.03);
  q.box(SHEET, x - 1.5, x + 1.5, y, y + 0.03, z, 0.26);
}

/** the hall: big windows below, high ones above, balustrade on top */
function flank(q: Part, len: number, xs: number[], pitch: number, plain = false) {
  const w = Math.min(3.3, pitch - 1.7);
  const low = xs.map((x): Win => ({ x, w, lo: 3.2, hi: 6.9 }));
  const high = xs.map((x): Win => ({ x, w, lo: 9.5, hi: 13.9 }));
  const cellar = xs.map((x): Win => ({ x, w: 1.1, lo: 0.75, hi: 1.55 }));
  pierced(q, GREY, 0, len, 0, 16.7, [...low, ...high, ...cellar], 0, 0.32);
  q.box('#a8a090', -0.1, len + 0.1, 0.1, 0.5, 0, 0.2);
  banded(q, GREY, 0, len, 2.2, 7.9, low.map((o) => ({ ...o, w: o.w + 0.5, hi: o.hi + 0.4 })), 0.5);
  for (const o of cellar) { q.flat('#2a2c2b', o.x - 0.55, o.x + 0.55, 0.75, 1.55, -0.3); q.detail(0.03, () => { for (let i = 0; i < 6; i++) q.box('#4b4d4a', o.x - 0.45 + i * 0.18, o.x - 0.42 + i * 0.18, 0.75, 1.55, -0.12, -0.09); }); }
  for (const o of [...low, ...high]) {
    const tall = o.lo > 9;
    for (const s of [-1, 1]) q.box(LIGHT, o.x + s * (w / 2 + 0.13) - 0.13, o.x + s * (w / 2 + 0.13) + 0.13, o.lo, o.hi, 0, 0.08);
    q.box(LIGHT, o.x - w / 2 - 0.26, o.x + w / 2 + 0.26, o.hi, o.hi + 0.32, 0, 0.1);
    q.box(LIGHT, o.x - w / 2 - 0.3, o.x + w / 2 + 0.3, o.lo - 0.16, o.lo, 0, 0.16);
    const n = w > 2.6 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const c = (w - (n - 1) * 0.2) / n;
      const x = o.x - w / 2 + c / 2 + i * (c + 0.2);
      casement(q, { x, w: c, lo: o.lo, hi: tall ? o.lo + 2.8 : o.hi }, -0.28, tall ? 3 : 4, tall ? false : undefined, WOOD);
      if (tall) casement(q, { x, w: c, lo: o.lo + 3, hi: o.hi }, -0.28, 2, false, WOOD);
      if (i) q.box(LIGHT, x - c / 2 - 0.2, x - c / 2, o.lo, o.hi, -0.3, 0);
    }
    if (tall) q.box(LIGHT, o.x - w / 2, o.x + w / 2, o.lo + 2.8, o.lo + 3, -0.3, -0.02);
  }
  // piers of the upper floor
  const at = [...xs.map((x) => x - pitch / 2), xs[xs.length - 1] + pitch / 2].filter((x) => x > 0.35 && x < len - 0.35);
  if (!plain) for (const x of at) {
    q.box(LIGHT, x - 0.34, x + 0.34, 8.7, 9.3, 0, 0.16);
    q.box(LIGHT, x - 0.28, x + 0.28, 9.3, 14.4, 0, 0.1);
    q.box(LIGHT, x - 0.36, x + 0.36, 14.1, 14.45, 0, 0.18);
  }
  parapet(q, GREY, 0.1, len - 0.1, 16.1, 17.25, -0.28, 3, 0.6);
}

export function hall(p: Part) {
  const f = (r: Pt2[], i: number): [Pt2, Pt2] => [r[i], r[(i + 1) % r.length]];
  BLOCK.forEach((_, i) => p.on(...f(BLOCK, i), (q, len) => {
    if (len < 1.5) return q.flat(BEIGE, 0, len, 0, 21.3, 0);
    if (i === 3) return middle(q, len);
    const five = (o: number, s: number) => Array.from({ length: 5 }, (_, k) => o + s * k * 3.8);
    if (i === 7) return brick(q, len, Array.from({ length: 11 }, (_, k) => len / 2 + (k - 5) * 3.7), false, false, true);
    if (i === 0) return brick(q, len, five(len - 2.6, -1), true, true);
    if (i === 6) return brick(q, len, five(2.6, 1), true, true);
    brick(q, len, i === 1 ? [2.95, 6.7] : [len - 6.7, len - 2.95], i === 1, i === 5);
  }));
  // plinth, ledges and belts right round the block
  const way = (s: number): Pt2 => { const l = Math.hypot(BLOCK[4][0] - BLOCK[3][0], BLOCK[4][1] - BLOCK[3][1]); return [0, 1].map((k) => BLOCK[3][k] + ((BLOCK[4][k] - BLOCK[3][k]) * (l / 2 + s)) / l) as Pt2; };
  p.run([way(1.62), ...BLOCK.slice(4), ...BLOCK.slice(0, 4), way(-1.62)], [[0.12, 0.05], [0.12, 2.6], [0.17, 2.64], [0.17, 2.74], [0, 2.8]], '#bdb097');
  for (const [r, m] of [
    [[[0, 8.86], [0.08, 8.9], [0.08, 9.05], [0.2, 9.14], [0.32, 9.2], [0.32, 9.32], [0.4, 9.42], [0.05, 9.52]], LIGHT],
    [[[0.05, 9.52], [0.05, 10.26], [0.14, 10.3], [0.14, 10.42], [0, 10.46]], BEIGE],
    [[[0.02, 16.58], [0.05, 16.6], [0.05, 17.3], [0.12, 17.36], [0.12, 17.46], [0.28, 17.56], [0.42, 17.6], [0.42, 17.78], [0.5, 17.88], [0, 17.96]], LIGHT],
  ] as [Pt2[], Mat][]) p.run(BLOCK, r, m, true);
  // wide eaves on rafters
  p.run(BLOCK, [[0, 20.96], [0.12, 21], [0.12, 21.1], [0, 21.12]], LIGHT, true);
  p.run(BLOCK, [[0, 21.2], [1.62, 21.2]], SOFFIT, true);
  p.run(BLOCK, [[1.62, 21.14], [1.7, 21.14], [1.7, 21.34], [1.78, 21.42], [1.78, 21.56], [1.74, 21.58]], ['#8b8069', LIGHT, LIGHT, LIGHT, SHEET], true);
  p.run(BLOCK, [[1.74, 21.58], [0.4, 21.75]], SHEET, true);
  BLOCK.forEach((_, i) => p.on(...f(BLOCK, i), (q, len) => {
    if (len < 1.5) return;
    const n = Math.round(len / 0.72);
    for (let k = 0; k <= n; k++) { const x = Math.min(len - 0.08, Math.max(0.08, (k * len) / n)); q.box('#5d5145', x - 0.08, x + 0.08, 20.98, 21.2, 0.1, 1.6); }
  }));
  // hall
  const spread = (len: number, n: number, pitch: number) => Array.from({ length: n }, (_, k) => len / 2 + (k - (n - 1) / 2) * pitch);
  p.on(HALL[0], HALL[1], (q, len) => flank(q, len, spread(len, 4, 6), 6));
  p.on(HALL[1], HALL[2], (q, len) => q.flat(GREY, 0, len, 0, 16.7, 0));
  p.on(HALL[2], HALL[3], (q, len) => flank(q, len, spread(len, 2, 4.9), 4.9));
  p.on(HALL[3], HALL[4], (q, len) => flank(q, len, spread(len, 8, 4.95), 4.95));
  p.on(HALL[4], HALL[5], (q, len) => flank(q, len, spread(len, 7, 5), 5, true));
  for (const [r, m] of [
    [[[0, 7.95], [0.1, 8], [0.1, 8.2], [0.26, 8.32], [0.26, 8.46], [0, 8.56]], LIGHT],
    [[[0, 14.5], [0.08, 14.54], [0.08, 14.9], [0.14, 14.94], [0.14, 15.3], [0.3, 15.42], [0.6, 15.48], [0.6, 15.66], [0.7, 15.8], [0.7, 15.86], [-0.2, 16.12]], LIGHT],
  ] as [Pt2[], Mat][]) p.run(HALL, r, m);
}
