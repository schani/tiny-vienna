import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { shrub } from '../../heroes/palaceKit';
import { COPPER, DARK, GLASS, IRON, L, MARBLE, parapet, rnd, SHEET, STONE, WOOD } from './members';
import { P0, P1, WING, Z0, Z1, Z2, Z3 } from './sides';

/**
 * Roofs, garden court and the terraced round building in it. Shapes and heights from the city's roof model, the rest from its orthophoto of 2025.
 * The walls towards the court are not to be seen in any free photograph; they are drawn plain.
 */

const DECK = 22.07;
const PAVED = '#c9c6bd';
const COURT = '#e3dccb';
const EDGE = '#9c6a57';

/** level face of an outline, seen from above */
export const lid = (p: Part, m: Mat, ring: Pt2[], y: number, holes: Pt2[][] = []) => p.volume(ring, y, y, m, null, holes);
const rect = (x0: number, x1: number, z0: number, z1: number): Pt2[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

/** low hipped roof over a rectangle */
function hip(p: Part, [x0, x1, z0, z1]: number[], y0: number, y1: number, m: Mat) {
  const [w, d] = [x1 - x0, z1 - z0];
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const [a, b]: V3[] = w > d ? [[x0 + d / 2, y1, cz], [x1 - d / 2, y1, cz]] : [[cx, y1, z0 + w / 2], [cx, y1, z1 - w / 2]];
  const c: V3[] = [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]];
  if (w > d) { p.quad(m, c[0], c[1], b, a); p.tri(m, c[1], c[2], b); p.quad(m, c[2], c[3], a, b); p.tri(m, c[3], c[0], a); }
  else { p.tri(m, c[0], c[1], b); p.quad(m, c[1], c[2], a, b); p.tri(m, c[2], c[3], a); p.quad(m, c[3], c[0], b, a); }
  // ridge and hips
  const rib = (s: V3, t: V3) => p.limb(m === COPPER ? '#8bab97' : m === SHEET ? '#59605d' : '#c9ccc9', s, t, 0.05, 0.05, 4);
  rib(a, b);
  for (const [s, t] of (w > d ? [[c[0], a], [c[1], b], [c[2], b], [c[3], a]] : [[c[0], b], [c[1], b], [c[2], a], [c[3], a]]) as [V3, V3][]) rib(s, t);
}

/** skylight lying on a flat or gently falling roof: rise is the height of its far edge over the near one */
function skylight(p: Part, x: number, z: number, y: number, w: number, d: number, ry = 0, rise = 0.12) {
  const q = new Part();
  const [a, b] = [w / 2, d / 2];
  const f = (u: number, v: number, k = 0): V3 => [u, 0.2 + rise * (0.5 - v / d) + k, v];
  for (const [u0, v0, u1, v1] of [[-a, b, a, b], [a, b, a, -b], [a, -b, -a, -b], [-a, -b, -a, b]]) q.quad('#9aa09d', [u0, -0.3, v0], [u1, -0.3, v1], f(u1, v1), f(u0, v0));
  q.quad('sky#8fa9b5', f(-a, b), f(a, b), f(a, -b), f(-a, -b));
  for (const u of [-a + 0.05, 0, a - 0.05]) q.quad('#e5e8e6', f(u - 0.05, b, 0.02), f(u + 0.05, b, 0.02), f(u + 0.05, -b, 0.02), f(u - 0.05, -b, 0.02));
  for (const v of [-b + 0.05, b - 0.05]) q.quad('#e5e8e6', f(-a, v + 0.05, 0.02), f(a, v + 0.05, 0.02), f(a, v - 0.05, 0.02), f(-a, v - 0.05, 0.02));
  p.add(q, x, y, z, ry);
}

/** roof of a middle block with its raised box, in the frame of the block; `back` is the one on the Börseplatz */
function blockRoof(depth: number, back: boolean): Part {
  const p = new Part();
  const y = L.coping - 0.08;
  const e = 20.75;
  const [z0, z1] = back ? [-19.0, -5.85] : [-18.93, -5.85];
  const box = rect(-13.8, 13.8, z0, z1);
  const rear = back ? -depth + 0.4 : -depth + 0.2;
  // sheet falls a little from the box to the balustrade
  const [o, i]: Pt2[][] = [[[-e, -0.45], [e, -0.45], [e, rear], [-e, rear]], [[-13.8, z1], [13.8, z1], [13.8, z0], [-13.8, z0]]];
  for (let k = 0; k < 4; k++) {
    if (!back && k === 2) continue;
    const n = (k + 1) % 4;
    p.quad(back && k === 0 ? COPPER : SHEET, [o[k][0], y - 0.15, o[k][1]], [o[n][0], y - 0.15, o[n][1]], [i[n][0], y + 0.25, i[n][1]], [i[k][0], y + 0.25, i[k][1]]);
  }
  // raised box: plain fields between flat strips
  for (let k = 0; k < 4; k++) p.on(i[k], i[(k + 1) % 4], (q, l) => {
    q.flat(STONE, 0, l, y - 0.2, 29.2, 0);
    const n = Math.round(l / 2.75);
    for (let j = 0; j <= n; j++) {
      const c = 0.3 + (j * (l - 0.6)) / n;
      q.box(MARBLE, c - 0.28, c + 0.28, y, 29.1, 0, 0.09);
    }
    q.box(MARBLE, 0, l, y, y + 0.7, 0, 0.12);
    q.run([[0, 0], [l, 0]], [[0.05, 28.75], [0.1, 28.95], [0.28, 29.05], [0.3, 29.25], [0, 29.32]], MARBLE);
  });
  p.run(i, [[0.02, 28.7], [0.1, 28.95], [0.28, 29.05], [0.32, 29.25], [-0.5, 29.34]], MARBLE, true);
  parapet(p, [...i, i[0]], 29.3, 30.18, 5.5, 0.45);
  hip(p, [-13.25, 13.25, z0 + 0.55, z1 - 0.55], 29.5, back ? 31.4 : 31.26, back ? COPPER : SHEET);
  const mid = (z0 + z1) / 2;
  const slope = (back ? 1.9 : 1.76) / ((z1 - z0) / 2 - 0.55);
  if (!back) for (const x of [-5.4, 0, 5.4]) for (const s of [-1, 1]) skylight(p, x, mid + s * 2.6, 31.26 - 2.6 * slope, 2.1, 2.5, s > 0 ? 0 : Math.PI, 2.5 * slope);
  else {
    // glazed ridge: a row of standing panes on one side, dark sheet glass on the other
    const at = (z: number) => 31.4 - Math.abs(z - mid) * slope;
    for (const s of [-1, 1]) for (let k = 0; k < 20; k++) {
      const [a, b] = [-7.9 + k * 0.79, -7.9 + (k + 1) * 0.79 - 0.08];
      const [u, v] = [mid + s * 0.15, mid + s * 2.85];
      const f: V3[] = [[a, at(v) + 0.12, v], [b, at(v) + 0.12, v], [b, at(u) + 0.12, u], [a, at(u) + 0.12, u]];
      const m: Mat = s > 0 ? 'sky#a9bac0' : 'sky#53636b';
      if (s > 0) p.quad(m, f[0], f[1], f[2], f[3], 0.9 + 0.2 * rnd(k, 3)); else p.quad(m, f[1], f[0], f[3], f[2], 0.9 + 0.2 * rnd(k, 5));
      p.limb('#dfe2df', [b + 0.04, at(v) + 0.12, v], [b + 0.04, at(u) + 0.14, u], 0.045, 0.045, 4);
    }
    p.box('#dfe2df', -7.9, 7.9, 31.4, 31.6, mid - 0.16, mid + 0.16, true);
  }
  // openings in the lower roof
  const list: number[][] = back
    ? [[-18.2, -13.5, 2, 2.2], [17.9, -13.5, 2, 2.2], [-18.9, -21.2, 1.7, 1.7], [-15.4, -23, 1.6, 1.5]]
    : [[-16.6, -3.3, 2.4, 1.8], [-11, -3.1, 1.8, 1.6], [-5.4, -3.1, 1.8, 1.6], [5.4, -3.1, 1.8, 1.6], [10.6, -3.1, 1.8, 1.6], [16.6, -3.3, 2.4, 1.8], [16.2, -8.1, 1.9, 2], [16.2, -11, 1.9, 1.3], [16.2, -13.3, 1.9, 1.3], [16.2, -16.2, 1.9, 2.1], [-16.3, -16.1, 1.9, 1.9]];
  for (const [x, z, w, d] of list) skylight(p, x, z, y + 0.08, w, d);
  for (const [x, z] of [[-19.3, -8], [19.2, -6.5], [19.4, -19], [-19.5, -20]]) { p.box('#8d9491', x - 0.3, x + 0.3, y, y + 0.9, z - 0.3, z + 0.3, true); p.box(DARK, x - 0.38, x + 0.38, y + 0.9, y + 1, z - 0.38, z + 0.38, true); }
  return p;
}

/** plain wall of the court with rows of windows */
function courtWall(q: Part, l: number, y0: number, y1: number, rows: Pt2[]) {
  const n = Math.max(1, Math.round((l - 0.8) / 3.75));
  const at = Array.from({ length: n }, (_, i) => 0.4 + ((i + 0.5) * (l - 0.8)) / n);
  const list = rows.filter(([a, b]) => a > y0 && b < y1);
  let from = y0;
  list.forEach(([lo, hi], j) => {
    const to = j + 1 < list.length ? (hi + list[j + 1][0]) / 2 : y1;
    const wins = at.map((x): Win => ({ x, w: 1.25, lo, hi }));
    q.wall(COURT, 0, l, from, to, wins, 0, 0.25);
    for (const o of wins) {
      q.pane(o, -0.2, WOOD, 2, hi - lo > 1.8 ? 3 : 2, 0.075, GLASS);
      q.box(STONE, o.x - 0.72, o.x + 0.72, lo - 0.1, lo, 0, 0.1);
      q.box(STONE, o.x - 0.72, o.x + 0.72, hi, hi + 0.14, 0, 0.07);
    }
    from = to;
  });
  if (!list.length) q.flat(COURT, 0, l, y0, y1, 0);
  q.box(STONE, 0, l, 10.4, 10.65, 0, 0.12);
}
const ROWS: Pt2[] = [[0.95, 2.7], [3.7, 5.9], [7.7, 9.3], [11.9, 14.2], [15.6, 17.2], [18.6, 20.6]];

/** glass tables, chairs and a hut on the round terrace */
function terrace(p: Part) {
  const [y, low] = [25.6, 22.1];
  const arc = (r: number, w: number, n = 20): Pt2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (Math.PI * i) / n; return [Math.cos(a) * r, -30.2 - Math.sin(a) * r * w]; });
  const [outer, inner] = [arc(14.3, 0.79), arc(10, 0.7)];
  const back = -18.93;
  // paved floors: the upper one runs on to the raised box of the front block
  lid(p, PAVED, [[13.8, back], [13.8, -24], [10, -24], ...inner, [-10, -24], [-13.8, -24], [-13.8, back]], y);
  lid(p, PAVED, [[14.3, -28.7], ...outer, [-14.3, -28.7], [-10, -28.7], ...[...inner].reverse(), [10, -28.7]], low);
  // walls: offices with bands of windows under the lower terrace, a glazed storey between the two
  const face = (ring: Pt2[], y0: number, y1: number, draw: (q: Part, l: number, i: number) => void) => ring.slice(0, -1).forEach((a, i) => p.on(a, ring[i + 1], (q, l) => { draw(q, l, i); void y0; void y1; }));
  face([[14.3, -28.7], ...outer, [-14.3, -28.7]], 0, low, (q, l) => {
    const rows: Pt2[] = [[0.6, 3.1], [4.2, 6.7], [7.8, 10.2], [11.6, 14], [15.2, 17.6], [18.7, 21]];
    q.flat(COURT, 0, l, 0, low + 0.1, -0.02);
    for (const [lo, hi] of rows) {
      const w = l - 0.36;
      if (w < 0.5) continue;
      q.pane({ x: l / 2, w, lo, hi }, 0, '#6f7673', 2, 1, 0.07, GLASS);
      q.box(STONE, 0.1, l - 0.1, lo - 0.14, lo, -0.02, 0.12);
      q.box(STONE, 0.1, l - 0.1, hi, hi + 0.12, -0.02, 0.1);
    }
  });
  face([[10, -28.7], ...inner, [-10, -28.7]], low, y, (q, l) => {
    q.flat('#d5cfc2', 0, l, low, y + 0.1, -0.02);
    if (l > 1) q.pane({ x: l / 2, w: l - 0.2, lo: low + 0.15, hi: y - 0.5 }, 0, '#6f7673', 2, 1, 0.06, GLASS);
  });
  const rim = (ring: Pt2[], h: number) => {
    p.run(ring, [[0.06, h - 0.4], [0.06, h + 0.22], [-0.34, h + 0.22], [-0.34, h]], EDGE);
    face(ring, 0, 0, (q, l) => q.detail(0.05, () => { q.box(IRON, 0, l, h + 1.0, h + 1.05, -0.17, -0.12, true); q.flat('glass#8fa3a8', 0, l, h + 0.24, h + 1.0, -0.15); q.on([l, -0.16], [0, -0.16], (b) => b.flat('glass#8fa3a8', 0, l, h + 0.24, h + 1.0, 0)); }));
  };
  rim([[14.3, -28.7], ...outer, [-14.3, -28.7]], low);
  rim([[13.8, -24], [10, -24], ...inner, [-10, -24], [-13.8, -24]], y);
  // hut with planted border and solar roof
  p.volume(rect(-4.2, 4.1, -29.2, -24.5), y, 25.95, '#7b6a50', EDGE);
  p.volume(rect(-2, 4, -28.8, -25.4), y, 27.8, '#8e9491', '#c8c2b4');
  p.on([-2, -25.4], [4, -25.4], (q, l) => { q.pane({ x: l / 2, w: l - 0.6, lo: y + 0.1, hi: 27.4 }, 0.02, '#5f6664', 5, 1, 0.07, GLASS); });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) p.quad('sky#2c3f58', [-1.9 + i * 0.97, 27.95, -25.6 - j * 1.55], [-1 + i * 0.97, 27.95, -25.6 - j * 1.55], [-1 + i * 0.97, 28.05, -27.05 - j * 1.55], [-1.9 + i * 0.97, 28.05, -27.05 - j * 1.55]);
  for (const [x, z, r] of [[-3.3, -26, 0.8], [-3.2, -27.6, 0.6], [-1.2, -24.9, 0.4], [1.6, -24.9, 0.45]]) shrub(p, '#6f7f4c', [x, y + 0.7 + r * 0.4, z], r);
  p.parasol(-3.7, -34, y, 3.4, 2.8, 0.3, '#f1f0ec');
  for (const [x, z, t] of [[3, -34.6, 0.2], [-7.4, -26, 1.5], [7.3, -25.6, 0], [10.4, -21.3, 0.4], [8.6, -21.8, 0]]) {
    const q = new Part();
    q.box('#b8b2a4', -0.9, 0.9, 0.7, 0.75, -0.4, 0.4, true);
    for (const s of [-1, 1]) { q.box('#b8b2a4', s * 0.8 - 0.04, s * 0.8 + 0.04, 0, 0.7, -0.35, 0.35, true); q.box('#8b7a62', -0.9, 0.9, 0.42, 0.47, s * 0.75 - 0.17, s * 0.75 + 0.17, true); q.box('#8b7a62', -0.75, 0.75, 0, 0.42, s * 0.75 - 0.04, s * 0.75 + 0.04, true); }
    p.add(q, x, y, z, t);
  }
}

/** everything over the eaves and inside the court */
export function roofs(): Part {
  const p = new Part();
  p.add(blockRoof(24, false), 0, 0, 0);
  p.add(blockRoof(25, true), 0, 0, -96.3, Math.PI);
  const hole: Pt2[] = [[-21.1, -28.7], [21.1, -28.7], [21.1, -66.7], [-21.1, -66.7]];
  // deck of the wings: middle strips beside the court, joined before and behind it
  for (const s of [-1, 1]) {
    const f = (a: number, b: number, z0: number, z1: number, m: Mat, y: number) => lid(p, m, rect(Math.min(s * a, s * b), Math.max(s * a, s * b), z0, z1), y);
    f(21.1, 35.4, -80, -16.1, SHEET, DECK);
    f(14.3, 21.1, -28.7, -24, SHEET, DECK);
    // slope to the gutter behind the cornice
    const q = new Part();
    const on = (z: number, y: number, x: number): V3 => [x, y, z];
    q.quad(SHEET, on(Z1 - 0.05, 18.9, 39.2), on(Z2 + 0.05, 18.9, 39.2), on(Z2 + 0.05, DECK, 35.4), on(Z1 - 0.05, DECK, 35.4));
    q.quad('#b9b3a5', on(Z1, 18.0, 39.2), on(Z2, 18.0, 39.2), on(Z2, 18.92, 39.22), on(Z1, 18.92, 39.22));
    q.quad(COPPER, on(Z1, 17.94, WING + 0.6), on(Z2, 17.94, WING + 0.6), on(Z2, 18.1, 39.2), on(Z1, 18.1, 39.2));
    // seams of the slope every four metres
    for (let i = 1; i < 14; i++) { const z = Z1 + ((Z2 - Z1) * i) / 14; q.limb('#59605d', [39.2, 18.94, z], [35.4, DECK + 0.03, z], 0.03, 0.03, 4); }
    // links: sheet that rises to the deck
    q.quad('seam#8a7466', [21.15, 17.92, -4.9], [P0, 17.92, -4.9], [P0, 19.5, -16.1], [21.15, 19.5, -16.1]);
    q.quad('#b9b3a5', [21.15, 19.4, -16.1], [35.4, 19.4, -16.1], [35.4, DECK, -16.1], [21.15, DECK, -16.1]);
    q.quad(COPPER, [P0, 17.92, Z3 - 0.3], [21.15, 17.92, Z3 - 0.3], [21.15, 18.66, -80], [P0, 18.66, -80]);
    q.quad('#b9b3a5', [35.4, 18.5, -80], [21.15, 18.5, -80], [21.15, DECK, -80], [35.4, DECK, -80]);
    // pavilions
    for (const [a, b, left] of [[Z1, Z0, true], [Z3, Z2, false]] as [number, number, boolean][]) {
      lid(q, SHEET, rect(P0, P1, a, b), 21.95);
      hip(q, [P0 + 0.5, P1 - 0.5, a + 0.5, b - 0.5], 22.05, left ? 23.85 : 23.78, left && s < 0 ? 'seam#e6e7e4' : COPPER);
    }
    // stair heads
    for (const z of [-26.5, -70]) {
      q.volume(rect(24.2, 29.6, z - 2.75, z + 2.75), DECK, 23.1, '#6e7a74', '#a9b5ab');
      hip(q, [24.05, 29.75, z - 2.9, z + 2.9], 23.1, 23.75, COPPER);
    }
    p.add(s > 0 ? q : flipped(q), 0, 0, 0);
    // two rows of small lights and vents
    for (let i = 0; i < 9; i++) p.box('#8b918e', s * 33.6 - 0.25, s * 33.6 + 0.25, DECK, DECK + 0.45, -27.5 - i * 4.8, -27 - i * 4.8, true);
  }
  // rear block stands on the low roof behind the court
  lid(p, SHEET, [[-21.1, -66.7], [21.1, -66.7], [21.1, -71.5], [-21.1, -71.5]].map(([x, z]): Pt2 => [x, z]), DECK);
  p.box('#9aa29e', -13.8, 2.6, DECK, DECK + 1.1, -70.6, -68.6, true);
  p.box('#8b928f', 4, 16.5, DECK, DECK + 0.6, -70.4, -69.4, true);
  for (let i = 0; i < 5; i++) p.lathe('#6f7774', [[0.6, DECK + 1.1], [0.6, DECK + 1.3], [0.1, DECK + 1.32]], -12 + i * 3, -69.6, 10);
  // fans, ducts and the two flues over the wing on the Wipplingerstraße
  for (const z of [-46.6, -49.2]) p.lathe('#96706a', [[0.78, DECK], [0.78, 26.1], [0.7, 26.1], [0.7, 25]], 27.6, z, 16);
  for (const z of [-43.4, -45, -47.4, -50.4, -52.6]) { p.box('#aab0ae', 23.2, 25.6, DECK + 0.4, DECK + 1.9, z - 0.7, z + 0.7, true); p.box('#7f8684', 25.6, 26.8, DECK + 0.8, DECK + 1.4, z - 0.25, z + 0.25, true); }
  for (const x of [22.4, 22.9]) p.limb('#d5d8d6', [x, DECK + 0.45, -71], [x, DECK + 0.45, -53], 0.16, 0.16, 6);
  for (const x of [24.8, 25.3]) p.limb('#d5d8d6', [x, DECK + 0.45, -42.6], [x, DECK + 0.45, -29.4], 0.13, 0.13, 6);
  p.limb('#d5d8d6', [22.9, DECK + 0.45, -53], [26, DECK + 0.45, -53], 0.16, 0.16, 6);
  // court
  for (const [a, b] of [[hole[0], hole[3]], [hole[3], hole[2]], [hole[2], hole[1]], [hole[1], [14.3, -28.7]], [[-14.3, -28.7], hole[0]]] as [Pt2, Pt2][]) p.on(a, b, (q, l) => {
    courtWall(q, l, 0, DECK, ROWS);
    q.box(MARBLE, 0, l, DECK - 0.35, DECK + 0.12, -0.3, 0.22);
  });
  lid(p, '#8b9a63', hole, 0.26);
  const way = (r: number): Pt2[] => Array.from({ length: 21 }, (_, i) => { const a = (Math.PI * i) / 20; return [Math.cos(a) * r, -31.5 - Math.sin(a) * r * 0.8]; });
  lid(p, '#c6b697', [...way(17.4), ...way(15.7).reverse()], 0.3);
  for (const s of [-1, 1]) p.box('#c6b697', s * 20.1 - 0.9, s * 20.1 + 0.9, 0.2, 0.3, -66.5, -29, false);
  for (let i = 0; i < 26; i++) {
    const [x, z] = [-17.5 + 35 * rnd(i, 2), -47 - 17 * rnd(i, 5)];
    if (z > -48 && Math.abs(x) < 6) continue;
    const r = 0.5 + 0.9 * rnd(i, 9);
    shrub(p, ['#6c8046', '#7d8c50', '#5f7441', '#8f8f55'][i % 4], [x, 0.26 + r * 0.7, z], [r, r * 0.85, r]);
  }
  terrace(p);
  return p;
}

/** mirror image in x */
function flipped(p: Part): Part {
  const q = new Part();
  p.tint.forEach((m, i) => {
    const v = [0, 6, 3].map((k): V3 => [-p.pos[i * 9 + k], p.pos[i * 9 + k + 1], p.pos[i * 9 + k + 2]]);
    q.tri(m, v[0], v[1], v[2], p.light[i]);
    q.like(p, i);
  });
  return q;
}
