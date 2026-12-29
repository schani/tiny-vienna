import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { scroll, spiral, strip } from '../../heroes/palaceKit';
import { carve, cartouche } from '../../heroes/hofburgOrnament';
import { leaf, mask, rosette, shape } from '../../heroes/ringOrnament';
import { segment } from '../arkaden/house';
import { stamp } from '../palais-ephrussi/kit';
import { bowl, curls } from '../sonder/bow';
import { extrude } from '../sonder/kit';

/** Members of the two street fronts; heights as measured, the whole is stretched by the scale of the survey at the end. */
export const G = '#c6ccc0';
export const S = '#d0cec3';
export const LIGHT = '#dcdbd0';
export const WOOD = '#5d332c';
export const IRON = '#23262a';
export const SHEET = 'metal#5b6063';
const GL = '#50616a';

/** window: transom with small upright lights over casements; wide ones have three lights */
export function sash(p: Part, w: Win, z = -0.26): void {
  p.pane({ ...w }, z, WOOD, 1, 1, 0.085, GL);
  const [l, r] = [w.x - w.w / 2, w.x + w.w / 2];
  const foot = w.arch ? w.hi - w.w / 2 : w.hi - 0.55;
  p.box(WOOD, l, r, foot - 0.05, foot + 0.05, z, z + 0.08);
  for (const x of w.w > 1.5 ? [w.x - w.w * 0.26, w.x + w.w * 0.26] : [w.x]) p.box(WOOD, x - 0.045, x + 0.045, w.lo, foot, z, z + 0.07);
  const n = Math.round(w.w / 0.2);
  p.detail(0.04, () => { for (let i = 1; i < n; i++) { const x = l + (i * w.w) / n; const top = w.arch ? foot + Math.sqrt(Math.max(0, (w.w / 2) ** 2 - (x - w.x) ** 2)) : w.hi; p.box(WOOD, x - 0.018, x + 0.018, foot, top, z, z + 0.055); } });
}
const sill = (p: Part, w: Win, m = S): void => { p.box(m, w.x - w.w / 2 - 0.2, w.x + w.w / 2 + 0.2, w.lo - 0.14, w.lo, -0.05, 0.16); p.box(m, w.x - w.w / 2 - 0.05, w.x + w.w / 2 + 0.05, w.lo - 0.3, w.lo - 0.14, 0, 0.08); };
const ledge = (p: Part, x: number, half: number, y: number, m = S): void => { p.box(m, x - half, x + half, y - 0.05, y + 0.03, 0, 0.14); p.box(m, x - half + 0.04, x + half - 0.04, y - 0.12, y - 0.05, 0, 0.08); };

/** wall between two heights with all its windows */
const cuts = [4.5, 7.9, 11.75, 15.2, 18.9, 23.0, 24.0];
export function wall(p: Part, x0: number, x1: number, wins: Win[]): void {
  for (let i = 0; i + 1 < cuts.length; i++) p.wall(G, x0, x1, cuts[i], cuts[i + 1], wins.filter((w) => w.lo >= cuts[i] - 0.4 && w.lo < cuts[i + 1] - 0.4), 0, 0.28);
}

/** bay with the bowed balconies on three floors: middle x, mezzanine windows at x ± k */
export function balconies(p: Part, x: number, k: number, wide: number): Win[] {
  const wins: Win[] = [-1, 1].flatMap((s): Win[] => [{ x: x + s * k, w: wide, lo: 4.62, hi: 7.2 }, { x: x + s * 1.26, w: 0.98, lo: 8.95, hi: 11.05 }, ...[[11.95, 14.75], [15.55, 18.45], [19.15, 22.3]].map(([lo, hi]): Win => ({ x: x + s * 0.83, w: 0.98, lo, hi }))]);
  for (const w of wins) sash(p, w);
  for (const s of [-1, 1]) {
    // wooden breast of the mezzanine windows
    p.box(WOOD, x + s * k - wide / 2, x + s * k + wide / 2, 4.62, 5.5, -0.26, -0.16);
    for (const e of [-1, 0, 1]) p.box('#6d3f37', x + s * k + e * wide * 0.31 - wide * 0.12, x + s * k + e * wide * 0.31 + wide * 0.12, 4.75, 5.38, -0.16, -0.13);
    sill(p, wins[s < 0 ? 1 : 6]);
    // ornament over the first-floor windows: two eyes and a wavy band
    stamp(p, 'eyes', x + s * 1.26, 11.25, 0, (q) => {
      for (const e of [-1, 1]) { q.arc(S, e * 0.55, 0, 0.09, 0.16, 0, 0.1, 0, Math.PI * 2, 12); q.ball(S, [e * 0.55, 0, 0.04], 0.07, 6); q.box(S, e * 0.62 - 0.08, e * 0.62 + 0.08, -0.38, -0.1, 0, 0.07); }
      strip(q, S, [[-0.42, 0.1], [-0.2, 0.02], [0, 0.12], [0.2, 0.02], [0.42, 0.1]], [0.1, 0.12, 0.16, 0.12, 0.1], 0, 0.09); q.box(S, -0.72, 0.72, 0.16, 0.24, 0, 0.12);
    });
  }
  const floors = [11.9, 15.5, 19.1];
  floors.forEach((y, i) => {
    stamp(p, 'bowl', x, y, 0, (q) => {
      bowl(q, S, [[1.55, 0.6, -0.5], [1.9, 0.92, -0.38], [2.05, 1.08, -0.3], [2.12, 1.14, -0.26], [2.12, 1.14, -0.02], [2.06, 1.08, 0.02]]);
      // sunk lines under the slab
      q.detail(0.05, () => { for (const s of [-1, 1]) q.quad('#a9a99b', [s * 0.4 - 0.1, -0.505, 0.35], [s * 1.0, -0.505, 0.2], [s * 1.0, -0.505, 0.28], [s * 0.4, -0.505, 0.45]); });
      q.box(S, -1.95, 1.95, -0.62, -0.5, 0, 0.12);
      curls(q, IRON, 2.02, 1.03, 0, 0.88);
    });
    if (i) stamp(p, 'balcony console', x, y - 0.5, 0, (q) => {
      extrude(q, S, [[0, -0.62], [0.12, -0.55], [0.28, -0.2], [0.7, -0.08], [0.72, 0.02], [0, 0.02]], -0.17, 0.17);
      strip(q, S, spiral(0, -0.02, 0.1, 0.2, 1.2).map(([u, v]): Pt2 => [u, v]), Array(23).fill(0.04), 0.72, 0.03);
      q.box(S, -0.17, 0.17, -1.75, -0.55, 0, 0.1); mask(q, S, 0, -0.92, 0.1, 0.42);
      for (const u of [-0.1, 0, 0.1]) q.box(S, u - 0.02, u + 0.02, -1.7, -1.22, 0.1, 0.125);
    });
  });
  // the lowest balcony stands on a fluted stem with fans
  stamp(p, 'stem', x, 11.4, 0, (q) => {
    extrude(q, S, [[0, -0.7], [0.18, -0.6], [0.34, -0.25], [0.8, -0.08], [0.82, 0.02], [0, 0.02]], -0.2, 0.2);
    q.arc(S, 0, -0.42, 0.05, 0.14, 0.2, 0.36, 0, Math.PI * 2, 14);
    q.box(S, -0.24, 0.24, -1.75, -0.55, 0, 0.12);
    for (const u of [-0.17, -0.06, 0.06, 0.17]) q.box(S, u - 0.03, u + 0.03, -1.8, -0.6, 0.12, 0.17);
    rosette(q, S, 0, -1.95, 0.02, 0.17, 0.1); leaf(q, S, [0, -2.02], [0, -2.32], 0.16, 0.02, 0.07);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const e = 0.45 + i * 0.17; const o: Pt2[] = [[s * 0.2, -0.95 + i * 0.05], [s * (0.24 + e * 0.12), -0.55], [s * (0.2 + e * 0.5), -0.24], [s * (0.2 + e), -0.12 - i * 0.02]]; strip(q, S, o, [0.1, 0.13, 0.15, 0.06], 0, 0.14); }
    for (const s of [-1, 1]) q.box(S, s * 0.65 - 0.5, s * 0.65 + 0.5, -0.1, 0.0, 0, 0.18);
  });
  return wins;
}

/** eaves over the balcony bays */
export function eaves(p: Part, x0: number, x1: number): void {
  p.box(S, x0 + 0.1, x1 - 0.1, 23.02, 23.1, 0, 0.1);
  const n = Math.round((x1 - x0) / 0.62);
  for (let i = 0; i < n; i++) stamp(p, i % 2 ? 'eaves leaf' : 'eaves corbel', x0 + ((i + 0.5) * (x1 - x0)) / n, 23.4, 0, (q) => {
    if (i % 2) { for (const s of [-1, 1]) leaf(q, S, [0, -0.15], [s * 0.2, 0.18], 0.16, 0.01, 0.08, s * 0.05); q.ball(S, [0, -0.1, 0.03], 0.06, 6); }
    else for (const s of [-1, 1]) scroll(q, S, s * 0.1, -0.24, 0.24, 0, 0.4, 0.1);
  });
  p.run([[x0, 0], [x1, 0]], [[0, 23.62], [0.42, 23.64], [0.5, 23.78], [0.74, 23.86], [0.78, 24.08], [0.84, 24.12], [0.84, 24.2], [0, 24.3]], S);
  for (const [x, s] of [[x0, 1], [x1, -1]]) p.on(s > 0 ? [x, 0] : [x, 0.84], s > 0 ? [x, 0.84] : [x, 0], (q, l) => q.flat(S, 0, l, 23.7, 24.24, 0));
}

/** bay with the reliefs and its own small gable */
export function reliefs(p: Part, x: number): Win[] {
  const wins: Win[] = [{ x, w: 1.9, lo: 4.62, hi: 7.2 }, { x, w: 1.8, lo: 8.25, hi: 11.1, arch: true }, { x, w: 1.95, lo: 12.95, hi: 14.8 }, { x, w: 1.95, lo: 16.62, hi: 18.5 }, { x, w: 1.95, lo: 20.45, hi: 22.3 }];
  for (const w of wins) sash(p, w);
  stamp(p, 'reliefs', x, 0, 0, (q) => {
    q.box(WOOD, -0.95, 0.95, 4.62, 5.5, -0.26, -0.16);
    for (const e of [-1, 0, 1]) q.box('#6d3f37', e * 0.6 - 0.24, e * 0.6 + 0.24, 4.75, 5.38, -0.16, -0.13);
    // hood over the balcony door
    segment(q, S, 0, 11.9, 1.05, 0.3, 0.4); q.box(S, -0.9, 0.9, 11.2, 11.3, 0, 0.1);
    carve(q, S, cartouche(0, 11.62, 0.06, 1.2, 0.62));
    for (const s of [-1, 1]) for (const [y, u] of [[12.5, 0.75], [12.62, 1.0]]) q.box(S, s * u - 0.16, s * u + 0.16, y, y + 0.07, 0, 0.06);
    q.arc(S, 0, 10.2, 0.92, 1.12, 0, 0.12, 0, Math.PI, 20);
    // reliefs between the floors: winged beasts below, a cartouche in tendrils above
    for (const [y0, y1] of [[14.95, 16.5], [18.75, 20.32]]) { q.box(LIGHT, -1.15, 1.15, y0, y1, 0, 0.05); ledge(q, 0, 1.3, y1 + 0.02); ledge(q, 0, 1.3, y0); }
    for (const s of [-1, 1]) {
      const m = (o: Pt2[]): Pt2[] => o.map(([u, v]): Pt2 => [u * s, v]);
      strip(q, S, m([[1.0, 15.2], [0.72, 15.35], [0.55, 15.7], [0.62, 16.0], [0.42, 16.2], [0.24, 16.05]]), [0.1, 0.24, 0.32, 0.26, 0.2, 0.08], 0.05, 0.16);
      strip(q, S, m([[0.6, 15.75], [0.8, 16.1], [1.05, 16.3]]), [0.1, 0.26, 0.05], 0.05, 0.12); strip(q, S, m([[0.58, 15.65], [0.85, 15.85], [1.08, 15.95]]), [0.1, 0.22, 0.05], 0.05, 0.1);
      strip(q, S, m(spiral(0.95, 15.32, 0.13, 0, 1.3)), Array(24).fill(0.06), 0.05, 0.08);
      for (const [a, b, c, d] of [[0.1, 18.95, 0.55, 19.15], [0.55, 19.1, 0.95, 18.95], [0.7, 19.2, 1.05, 19.5], [0.72, 19.5, 1.0, 19.85], [0.6, 19.85, 0.85, 20.2], [0.35, 20.05, 0.5, 20.25]]) leaf(q, S, [a * s, b], [c * s, d], 0.2, 0.06, 0.1, 0.04 * s);
      strip(q, S, m([[0.15, 18.95], [0.6, 19.2], [0.75, 19.6], [0.55, 20.1]]), [0.06, 0.1, 0.1, 0.06], 0.05, 0.1);
    }
    q.box(S, -0.4, 0.4, 15.12, 15.2, 0.05, 0.1);
    q.arc(S, 0, 19.55, 0.48, 0.6, 0.05, 0.15, 0, Math.PI * 2, 28); q.curve(() => q.ball(LIGHT, [0, 19.55, 0.04], [0.48, 0.48, 0.08], 14));
    // drip ornament over the top window, sill and scrolls of the attic
    segment(q, G, 0, 22.42, 1.1, 0.12, 0.1);
    for (let i = 0; i < 9; i++) { rosette(q, S, -0.88 + i * 0.22, 22.92, 0.01, 0.11, 0.07); }
    ledge(q, 0, 1.15, 23.32); q.box(S, -0.95, 0.95, 23.32, 23.72, 0, 0.09); q.box(S, -1.05, 1.05, 23.72, 23.84, 0, 0.2);
    for (const s of [-1, 1]) carve(q, S, cartouche(s * 1.05, 24.2, 0.05, 0.5, 0.5));
  });
  // hanging ornaments to both sides
  for (const s of [-1, 1]) stamp(p, 'pendant', x + s * 1.72, 0, 0, (q) => {
    carve(q, S, cartouche(0, 22.55, 0.1, 1.0, 1.0)); mask(q, S, 0, 23.25, 0.1, 0.32);
    q.box(LIGHT, -0.26, 0.26, 20.7, 22.0, 0, 0.09); q.box(S, -0.32, 0.32, 21.95, 22.08, 0, 0.14);
    rosette(q, S, 0, 20.75, 0.09, 0.17, 0.1); leaf(q, S, [0, 20.65], [0, 20.3], 0.18, 0.05, 0.08);
    for (const e of [-1, 1]) { q.box(LIGHT, e * 0.34 - 0.13, e * 0.34 + 0.13, 19.85, 20.2, 0, 0.07); q.box(S, e * 0.34 - 0.07, e * 0.34 + 0.07, 19.92, 20.13, 0.07, 0.1); q.box(LIGHT, e * 0.22 - 0.1, e * 0.22 + 0.1, 19.62, 19.85, 0, 0.07); }
  });
  return wins;
}

/** small gable of the relief bay, with its roof running back by `deep` */
export function smallGable(p: Part, deep: number): void {
  const w: Win = { x: 0, w: 1.4, lo: 23.84, hi: 25.15 };
  p.wall(G, -1.45, 1.45, 23.0, 25.25, [w], 0, 0.28);
  sash(p, { ...w });
  segment(p, G, 0, 25.12, 0.8, 0.16, 0.08);
  const half: Pt2[] = [[1.45, 25.25], [1.4, 25.6], [1.02, 26.05], [0.62, 26.4], [0.5, 26.9], [0.42, 27.05]];
  const o: Pt2[] = [...half.map(([x, y]): Pt2 => [-x, y]), ...[...half].reverse()];
  shape(p, G, o, 0);
  shape(p, G, o.map(([x, y]): Pt2 => [x, y]), 0);
  // coping round the outline
  for (let i = 0; i + 1 < o.length; i++) {
    const [a, b] = [o[i], o[i + 1]];
    p.quad(S, [a[0], a[1], 0.22], [b[0], b[1], 0.22], [b[0], b[1], -deep], [a[0], a[1], -deep]);
    p.quad(S, [a[0], a[1] - 0.12, 0.22], [b[0], b[1] - 0.12, 0.22], [b[0], b[1], 0.22], [a[0], a[1], 0.22]);
    p.quad(S, [b[0], b[1] - 0.12, 0], [b[0], b[1] - 0.12, 0.22], [a[0], a[1] - 0.12, 0.22], [a[0], a[1] - 0.12, 0], 0.8);
  }
  for (const s of [-1, 1]) {
    p.on(s < 0 ? [-1.45, -deep] : [1.45, 0], s < 0 ? [-1.45, 0] : [1.45, -deep], (q, l) => q.flat(G, 0, l, 23.0, 25.25, 0));
    // sheet ramps leading down to the eaves
    strip(p, S, [[s * 1.42, 25.2], [s * 1.5, 24.7], [s * 1.75, 24.35], [s * 2.2, 24.22]], [0.2, 0.2, 0.2, 0.12], -0.02, 0.24);
    strip(p, S, spiral(s * 1.18, 25.42, 0.24, s > 0 ? 0.3 : 0.2, s * 1.4), Array(26).fill(0.1), 0, 0.14);
  }
  mask(p, S, 0, 26.45, 0.08, 0.72);
  for (const s of [-1, 1]) { leaf(p, S, [s * 0.1, 26.0], [s * 0.6, 25.7], 0.24, 0.02, 0.12, 0.06 * s); leaf(p, S, [s * 0.05, 25.95], [s * 0.3, 25.45], 0.2, 0.02, 0.1); }
  p.box(S, -0.55, 0.55, 26.98, 27.12, -0.3, 0.3, true);
}

/** stone balcony of the first floor on two consoles with women's heads */
export function stoneBalcony(p: Part): void {
  p.run([[-1.6, 0], [-1.6, 1.15], [1.6, 1.15], [1.6, 0]], [[-0.4, 7.72], [0, 7.75], [0.06, 7.86], [0.06, 8.02], [0.14, 8.1], [0.14, 8.2], [-1.0, 8.24]], S);
  p.quad(S, [-1.6, 7.74, 0], [1.6, 7.74, 0], [1.6, 7.74, 1.15], [-1.6, 7.74, 1.15], 0.75); p.quad(S, [-1.7, 8.22, 1.2], [1.7, 8.22, 1.2], [1.7, 8.22, 0], [-1.7, 8.22, 0]);
  for (const s of [-1, 1]) {
    p.box(S, s * 1.18 - 0.2, s * 1.18 + 0.2, 6.35, 7.75, 0, 0.32); extrude(p, S, [[0.3, 6.9], [0.6, 7.3], [0.98, 7.55], [1.0, 7.75], [0.3, 7.75]], s * 1.18 - 0.2, s * 1.18 + 0.2);
    mask(p, S, s * 1.18, 7.15, 0.5, 0.62);
    for (const u of [-0.12, 0, 0.12]) p.box(S, s * 1.18 + u - 0.035, s * 1.18 + u + 0.035, 5.85, 6.75, 0.02, 0.36);
    for (const e of [-1, 1]) leaf(p, S, [s * 1.18, 5.85], [s * 1.18 + e * 0.24, 5.5], 0.2, 0.05, 0.14, 0.05 * e);
    leaf(p, S, [s * 1.18, 5.85], [s * 1.18, 5.35], 0.2, 0.08, 0.14);
    // corner posts of the parapet
    p.box(S, s * 1.5 - 0.17, s * 1.5 + 0.17, 8.22, 8.95, 0.78, 1.14, true); p.lathe(S, [[0.02, 0], [0.24, 0.05], [0.24, 0.3], [0.02, 0.34]].map(([a, b]): Pt2 => [a, 8.92 + b]), s * 1.5, 0.95, 10);
    p.box(S, s * 1.52 - 0.12, s * 1.52 + 0.12, 8.22, 8.8, 0, 0.8, true);
  }
  p.railing(IRON, -1.3, 1.3, 8.24, 0.75, 1.0, 0.16, 0.025);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) strip(p, IRON, spiral(-0.98 + i * 0.65 + s * 0.13, 8.6, 0.13, s > 0 ? 0 : 0.5, s * 1.2), Array(23).fill(0.03), 0.99, 0.03);
}

/** oriel on three floors over the entrance, plan with slanting sides */
const PLAN: Pt2[] = [[-2.45, 0], [-1.36, 0.92], [1.36, 0.92], [2.45, 0]];
export function oriel(p: Part): void {
  for (let i = 0; i < 3; i++) p.on(PLAN[i], PLAN[i + 1], (q, l) => {
    const [x, w] = [l / 2, i === 1 ? 0.98 : 0.84];
    const ws: Win[] = [{ x, w, lo: 8.95, hi: 11.0, arch: true }, { x, w, lo: 12.85, hi: 14.85 }, { x, w, lo: 16.72, hi: 18.75 }];
    q.wall(G, 0, l, 8.1, 11.75, [ws[0]], 0, 0.26); q.wall(G, 0, l, 11.75, 15.2, [ws[1]], 0, 0.26); q.wall(G, 0, l, 15.2, 19.3, [ws[2]], 0, 0.26);
    ws.forEach((o) => sash(q, o, -0.25));
    sill(q, ws[0]); sill(q, ws[1]); ledge(q, x, w / 2 + 0.16, 16.62);
    // frame, hood and head over the arched window
    q.arc(S, x, 11.0 - w / 2, w / 2 + 0.04, w / 2 + 0.24, 0, 0.09, 0, Math.PI, 18); for (const s of [-1, 1]) q.box(S, x + s * (w / 2 + 0.14) - 0.1, x + s * (w / 2 + 0.14) + 0.1, 9.0, 11.0 - w / 2, 0, 0.09);
    segment(q, S, x, 11.72, w / 2 + 0.36, 0.34, 0.32);
    if (i === 1) mask(q, S, x, 11.4, 0.1, 0.5); else rosette(q, S, x, 11.45, 0.05, 0.22, 0.12);
    for (const s of [-1, 1]) { leaf(q, S, [x + s * 0.12, 11.4], [x + s * 0.55, 11.5], 0.2, 0.03, 0.1, 0.05 * s); leaf(q, S, [x + s * 0.12, 11.3], [x + s * 0.48, 11.15], 0.18, 0.03, 0.1, -0.05 * s); strip(q, S, spiral(x + s * (w / 2 + 0.34), 11.64, 0.13, 0.25, s * 1.3), Array(24).fill(0.07), 0.05, 0.2); }
    q.box(S, x - 0.26, x + 0.26, 12.25, 12.62, 0, 0.12); q.box(S, x - 0.33, x + 0.33, 12.5, 12.6, 0, 0.18);
    // relief field between second and third floor
    q.box(LIGHT, x - w / 2 - 0.05, x + w / 2 + 0.05, 15.05, 16.1, 0, 0.04); carve(q, S, cartouche(x, 15.65, 0.06, w * 0.95, 0.75)); ledge(q, x, w / 2 + 0.18, 16.18); q.dentils(S, x - w / 2 - 0.02, x + w / 2 + 0.02, 15.06, 15.18, 0.04, 0.1, 0.12);
    if (i === 1) for (const s of [-1, 1]) {
      // brackets under the little balcony, sitting children beside the second-floor window
      for (let k = 0; k < 3; k++) strip(q, S, [[x + s * (0.72 + k * 0.13), 17.7 + k * 0.1], [x + s * (0.78 + k * 0.13), 18.5], [x + s * (1.0 + k * 0.1), 18.98], [x + s * 1.3, 19.2]], [0.06, 0.12, 0.13, 0.08], 0, 0.12);
      strip(q, S, [[x + s * 0.75, 13.0], [x + s * 0.78, 13.35], [x + s * 0.7, 13.62]], [0.2, 0.2, 0.1], 0, 0.14); q.ball(S, [x + s * 0.72, 13.7, 0.09], 0.09, 7); q.box(S, x + s * 0.98 - 0.36, x + s * 0.98 + 0.36, 12.82, 12.88, 0, 0.06);
    }
  });
  // foot ledge and head cornice; roof of sheet up to the wall
  p.run(PLAN, [[-0.3, 7.7], [0.04, 7.7], [0.06, 7.85], [0.2, 7.92], [0.26, 8.08], [0.34, 8.12], [0.34, 8.2], [0, 8.3]], S);
  p.run(PLAN, [[0, 18.95], [0.05, 18.98], [0.08, 19.3], [0.22, 19.38], [0.28, 19.55], [0.34, 19.6], [0.34, 19.68], [-0.2, 19.72]], S);
  for (const s of [-1, 1]) { const [a, b, c]: V3[] = [[s * 1.36, 19.7, 1.2], [s * 2.75, 19.7, 0], [s * 1.36, 20.35, 0]]; if (s > 0) p.tri(SHEET, a, b, c); else p.tri(SHEET, b, a, c); p.quad(SHEET, [s * 1.36, 19.7, 1.2], [s * 1.36, 19.7, 0], [s * 1.36, 20.35, 0], [s * 1.36, 20.35, 0]); }
  p.flat(S, -1.4, 1.4, 19.3, 19.7, 1.0); p.quad(S, [-1.4, 19.72, 1.2], [1.4, 19.72, 1.2], [1.4, 19.72, 0], [-1.4, 19.72, 0]);
  p.box(S, -1.5, 1.5, 19.4, 19.75, 0.9, 1.28);
  for (const s of [-1, 1]) { p.box(S, s * 1.2 - 0.16, s * 1.2 + 0.16, 19.75, 20.2, 0.1, 1.2, true); for (let k = 0; k < 2; k++) strip(p, S, spiral(s * 1.2, 20.25, 0.17, s > 0 ? 0.1 : 0.4, s * 1.3), Array(24).fill(0.1), 1.2, 0.06); }
  p.railing(IRON, -1.05, 1.05, 19.76, 0.62, 1.1, 0.15, 0.022); for (const s of [-1, 0, 1]) strip(p, IRON, spiral(s * 0.62, 20.08, 0.2, 0.1, 1.5), Array(28).fill(0.03), 1.1, 0.03);
  // under it: a bowl on two sweeping supports, a great shield in the middle
  const foot: Pt2[] = [[-1.05, 0.02], [-0.8, 0.3], [0.8, 0.3], [1.05, 0.02]];
  for (let i = 0; i < 3; i++) p.quad(S, [foot[i][0], 7.0, foot[i][1]], [foot[i + 1][0], 7.0, foot[i + 1][1]], [PLAN[i + 1][0], 7.72, PLAN[i + 1][1]], [PLAN[i][0], 7.72, PLAN[i][1]], 0.9);
  for (const s of [-1, 1]) {
    extrude(p, S, [[0, 5.3], [0.16, 5.4], [0.3, 6.3], [0.1, 7.2], [0, 7.2]], s * 1.15 - 0.2, s * 1.15 + 0.2);
    for (let k = 0; k < 3; k++) strip(p, S, [[s * (0.95 + k * 0.14), 5.35], [s * (1.0 + k * 0.16), 6.3], [s * (1.25 + k * 0.24), 7.0], [s * (1.9 + k * 0.28), 7.6]], [0.14, 0.18, 0.2, 0.12], 0.02 + (2 - k) * 0.05, 0.22);
    strip(p, S, spiral(s * 1.05, 7.95, 0.24, s > 0 ? 0.6 : 0.9, s * 1.5), Array(28).fill(0.12), 1.05, 0.14);
    leaf(p, S, [s * 1.1, 7.6], [s * 1.7, 7.35], 0.3, 0.8, 0.16, 0.1 * s);
  }
  const c = new Part();
  c.curve(() => c.ball(S, [0, 0, 0], [0.62, 0.5, 0.22], 16)); c.arc(S, 0, 0, 0.6, 0.74, -0.05, 0.12, 0, Math.PI * 2, 28);
  for (let i = 0; i < 5; i++) c.box(S, -0.17 + i * 0.075, -0.13 + i * 0.075, 0.02, 0.24, 0.18, 0.25);
  for (const s of [-1, 1]) { strip(c, S, spiral(s * 0.55, 0.42, 0.2, s > 0 ? 0.5 : 0, -s * 1.4), Array(26).fill(0.09), 0.02, 0.14); leaf(c, S, [s * 0.4, -0.45], [s * 0.95, -0.2], 0.26, 0, 0.12, 0.08 * s); }
  p.add(c, 0, 8.0, 1.05);
}

/** arched window and doorway under the oriel */
export function portal(p: Part): void {
  p.arc(S, 0, 6.2, 1.0, 1.2, 0, 0.12, 0, Math.PI, 20); for (const s of [-1, 1]) p.box(S, s * 1.1 - 0.1, s * 1.1 + 0.1, 4.75, 6.2, 0, 0.12);
  p.box(S, -1.45, 1.45, 4.42, 4.62, 0, 0.4); p.box(S, -1.35, 1.35, 4.3, 4.42, 0, 0.28);
  mask(p, S, 0, 3.92, 0.12, 0.6); for (const s of [-1, 1]) for (const [a, b, c, d] of [[0.2, 3.9, 0.75, 4.1], [0.2, 3.75, 0.7, 3.6], [0.25, 4.1, 0.6, 4.28]]) leaf(p, S, [s * a, b], [s * c, d], 0.24, 0.02, 0.14, 0.06 * s);
}

/** horseshoe gable over the oriel, standing at the middle of the front */
export function horseshoe(p: Part, deep: number): void {
  const [cy, r, R] = [24.3, 2.28, 3.05];
  const a0 = -0.43;
  const zg = -0.5;
  // ring wall with its reveal
  p.arc(G, 0, cy, r, R, zg - 0.1, 0, 0.45, Math.PI - 0.45, 40);
  p.arc(G, 0, cy, r, r + 0.12, zg, 0.001, a0, Math.PI - a0, 44);
  for (const s of [-1, 1]) {
    const inner = Array.from({ length: 9 }, (_, i): Pt2 => { const a = 0.45 - ((0.45 - a0) * i) / 8; return [s * Math.cos(a) * r, cy + Math.sin(a) * r]; });
    shape(p, G, [[s * 4.15, 22.98], [s * 4.15, 24.42], [s * 3.75, 24.52], [s * 3.35, 24.8], [s * 3.02, 25.2], [s * Math.cos(0.45) * R, cy + Math.sin(0.45) * R], ...inner, [s * 2.07, 22.98]], 0);
    // S-shaped coping from the eaves to the hood
    strip(p, S, [[s * 4.2, 24.4], [s * 3.75, 24.5], [s * 3.35, 24.78], [s * 3.02, 25.2], [s * 2.8, 25.6]], [0.2, 0.22, 0.24, 0.24, 0.2], -0.05, 0.34);
    // heavy ring ending in scrolls
    strip(p, S, spiral(s * 2.55, 22.95, 0.34, s > 0 ? 0.3 : 0.2, s * 1.5), Array(28).fill(0.16), 0, 0.26);
    strip(p, S, [[s * 2.62, 23.3], [s * 2.3, 22.75], [s * 2.6, 22.35], [s * 3.0, 22.2]], [0.12, 0.2, 0.16, 0.05], 0, 0.2);
    for (const [a, b, c, d] of [[2.7, 22.9, 3.15, 23.1], [2.6, 22.75, 3.05, 22.6]]) leaf(p, S, [s * a, b], [s * c, d], 0.22, 0.02, 0.12, 0.05 * s);
    // pier between the lights, block on its head
    p.box(G, s * 1.22 - 0.2, s * 1.22 + 0.2, 23.3, 26.5, zg - 0.02, -0.08); p.box(S, s * 1.22 - 0.26, s * 1.22 + 0.26, 26.1, 26.25, zg, 0.12); p.box(S, s * 1.22 - 0.24, s * 1.22 + 0.24, 26.55, 27.0, -0.1, 0.42);
  }
  p.arc(S, 0, cy, r + 0.12, r + 0.42, 0, 0.13, a0 - 0.05, Math.PI - a0 + 0.05, 44); p.arc(S, 0, cy, r + 0.2, r + 0.32, 0.13, 0.22, a0 - 0.05, Math.PI - a0 + 0.05, 44);
  p.box(G, -2.1, 2.1, 22.98, 23.36, zg - 0.1, 0); p.box(S, -2.05, 2.05, 23.3, 23.38, zg, 0.1);
  for (const w of [{ x: 0, w: 2.1, lo: 23.36, hi: 26.5 }, { x: -1.72, w: 1.2, lo: 23.36, hi: 26.2 }, { x: 1.72, w: 1.2, lo: 23.36, hi: 26.2 }]) { p.pane(w, zg, WOOD, w.w > 2 ? 3 : 2, 3, 0.06, GL); }
  // arched band between the middle light and the lunette
  p.arc(G, 0, 23.55, 1.95, 2.25, zg, -0.12, Math.PI / 2 - 0.54, Math.PI / 2 + 0.54, 12);
  // hood in two halves, key with a shell
  for (const [u, v] of [[0.5, 1.33], [Math.PI - 1.33, Math.PI - 0.5]]) { p.arc(S, 0, cy, 2.95, 3.3, -0.1, 0.55, u, v, 14); p.arc(SHEET, 0, cy, 3.3, 3.36, -deep, 0.6, u, v, 14); p.arc(S, 0, cy, 2.75, 2.95, 0, 0.32, u, v, 14); }
  p.arc(S, 0, 25.3, 2.2, 2.5, -0.1, 0.66, Math.PI / 2 - 0.33, Math.PI / 2 + 0.33, 8); p.arc(SHEET, 0, 25.3, 2.5, 2.55, -deep, 0.7, Math.PI / 2 - 0.36, Math.PI / 2 + 0.36, 8);
  p.box(G, -0.75, 0.75, 26.6, 27.55, -0.5, 0.1);
  carve(p, S, cartouche(0, 27.05, 0.2, 1.2, 0.85)); for (const s of [-1, 1]) leaf(p, S, [s * 0.2, 26.7], [s * 0.75, 26.45], 0.26, 0.12, 0.14, 0.08 * s);
  // barrel roof running back
  p.curve(() => { for (let i = 0; i < 20; i++) { const [a, b] = [(i * Math.PI) / 20, ((i + 1) * Math.PI) / 20]; const at = (t: number, z: number): V3 => [Math.cos(t) * R, cy + Math.sin(t) * R, z]; p.quad(SHEET, at(a, -0.05), at(b, -0.05).map((v) => v) as V3, at(b, -deep), at(a, -deep)); p.quad(SHEET, at(b, -0.05), at(a, -0.05), at(a, -deep), at(b, -deep)); } });
  // storey behind the little balcony: half-round posts and three windows
  const ws: Win[] = [{ x: 0, w: 1.0, lo: 19.95, hi: 22.3 }, { x: -1.9, w: 0.56, lo: 20.65, hi: 22.1 }, { x: 1.9, w: 0.56, lo: 20.65, hi: 22.1 }];
  ws.forEach((w) => sash(p, w));
  for (const s of [-1, 1]) { p.lathe(G, [[0.3, 20.2], [0.3, 22.85], [0.2, 23.0], [0, 23.02]], s * 1.05, 0.02, 14, -Math.PI / 2, Math.PI / 2); p.box(S, s * 1.95 - 0.5, s * 1.95 + 0.5, 22.4, 22.5, 0, 0.14); p.box(S, s * 1.95 - 0.38, s * 1.95 + 0.38, 20.55, 20.64, 0, 0.12); }
  p.box(S, -0.7, 0.7, 22.42, 22.56, 0, 0.16);
}
export const oriWins: Win[] = [{ x: 0, w: 1.0, lo: 19.95, hi: 22.3 }, { x: -1.9, w: 0.56, lo: 20.65, hi: 22.1 }, { x: 1.9, w: 0.56, lo: 20.65, hi: 22.1 }];
