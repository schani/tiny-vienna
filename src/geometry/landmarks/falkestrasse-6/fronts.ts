import type { Pt2 } from '../../../types';
import { carve, cartouche, festoon } from '../../heroes/hofburgOrnament';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/palaceKit';
import { rosette } from '../../heroes/ringOrnament';
import { stamp } from '../palais-ephrussi/kit';
import { bowl, curls } from '../sonder/bow';
import { console_, drop, grooves, rounded, sillOf } from '../sonder/corner';
import { cutWall, extrude, stretches } from '../sonder/kit';

/** Street fronts of Falkestraße 6, heights in metres over the street. */
export const WALL = '#e6dac2';
export const STONE = '#eadfc9';
const LINE = '#b5a88f';
const SASH = '#3b2e27';
const IRON = '#25272a';
const BLIND = '#6a4531';
export const EAVES = 25.35;
const CORNICE: Pt2[] = [[0, 23.95], [0.12, 24.0], [0.16, 24.2], [0.25, 24.28], [0.25, 24.35], [0.85, 24.55], [0.95, 24.6], [0.97, 24.85], [1.1, 25.0], [1.18, 25.2], [1.2, 25.35], [0, 25.4]];

/** dark wooden window; some have their roller blind down */
const dark = (p: Part, w: Win, blind = 0): void => { p.pane(w, -0.24, SASH, w.w > 1.7 ? 3 : 2, 0, 0.1); const y = w.lo + (w.hi - w.lo) * 0.72; p.box(SASH, w.x - w.w / 2, w.x + w.w / 2, y - 0.05, y + 0.05, -0.24, -0.15); if (blind) { p.box(BLIND, w.x - w.w / 2 + 0.05, w.x + w.w / 2 - 0.05, w.hi - (w.hi - w.lo) * blind, w.hi, -0.2, -0.13); p.detail(0.04, () => { for (let k = w.hi - 0.08; k > w.hi - (w.hi - w.lo) * blind; k -= 0.12) p.box('#553526', w.x - w.w / 2 + 0.05, w.x + w.w / 2 - 0.05, k, k + 0.015, -0.13, -0.12); }); } };
/** swelling courses of the two lowest floors */
export function swell(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[] = [], d = 0.13): void {
  const n = Math.round((y1 - y0) / 0.52); const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * h; const o: Pt2[] = [[0, y + 0.02], [d * 0.7, y + 0.06], [d, y + h * 0.3], [d, y + h * 0.7], [d * 0.7, y + h - 0.06], [0, y + h - 0.02]]; let x = x0;
    for (const w of [...wins].filter((v) => v.lo < y + h - 0.05 && v.hi > y + 0.05).sort((a, b) => a.x - b.x)) { if (w.x - w.w / 2 - 0.12 > x + 0.1) extrude(p, WALL, o, x, w.x - w.w / 2 - 0.12); x = w.x + w.w / 2 + 0.12; }
    if (x < x1 - 0.1) extrude(p, WALL, o, x, x1);
  }
}
/** round medal with a long drop of fruit, on the piers beside the tall windows */
const medal = (p: Part, x: number, y: number): void => { stamp(p, 'medal', x, y, 0, (q) => { q.arc(STONE, 0, 0, 0.005, 0.3, 0, 0.1, 0, Math.PI * 2, 18); q.arc(STONE, 0, 0, 0.24, 0.33, 0, 0.14, 0, Math.PI * 2, 18); q.detail(0.05, () => rosette(q, STONE, 0, 0, 0.1, 0.2)); }); drop(p, STONE, x, y - 0.42, 1.9, 0.3); };
const garland = (p: Part, x: number, y: number, w: number): void => stamp(p, `gar${w}`, x, y, 0, (q) => q.detail(0.08, () => { carve(q, STONE, festoon(-w / 2, w / 2, 0.25, 0.1, 0.42, 0.11, 0.25), 1); carve(q, STONE, cartouche(0, 0.05, 0.08, 0.7, 0.7), 1); }));

export interface Look { ends: number[]; mids: number[]; blinds?: number[]; open: Win[]; hoods?: number[]; oriel?: number; door?: number }
/** one whole front: tall bays at `ends`, plain axes between them */
export function front(p: Part, l: number, o: Look): void {
  const { ends, mids, blinds = [], open, hoods = [] } = o; const all = [...ends, ...mids].filter((x) => x !== o.oriel);
  const row = (list: number[], w: number, lo: number, hi: number): Win[] => list.map((x) => ({ x, w, lo, hi }));
  const tall = ends.filter((x) => x !== o.oriel);
  const f1 = row([...all, ...(o.oriel !== undefined ? [o.oriel] : [])], 1.25, 5.25, 7.3).map((w) => (w.x === o.oriel ? { ...w, w: 1.9 } : w));
  const [f2, f3, f4] = [row(all, 1.25, 9.35, 12.0), row(all, 1.25, 13.95, 16.2), row(all, 1.25, 17.95, 20.05)];
  const f5 = [...row(mids, 1.25, 21.25, 23.15), ...row(ends, 1.7, 21.1, 23.1)];
  cutWall(p, WALL, 0, l, -0.4, EAVES, [...open, ...f1, ...f2, ...f3, ...f4, ...f5], 0.28);
  swell(p, 0, l, 4.95, 7.95, f1); swell(p, 0, l, 0.7, 4.5, open, 0.1); p.box('#cfc3ab', 0, open[0].x - open[0].w / 2, -0.4, 0.7, 0, 0.14); open.forEach((w, i) => p.box('#cfc3ab', w.x + w.w / 2, open[i + 1] ? open[i + 1].x - open[i + 1].w / 2 : l, -0.4, 0.7, 0, 0.14));
  grooves(p, LINE, 0, l, 9.0, 20.4, 0.52, [...f2, ...f3, ...f4].map((w) => ({ ...w, lo: w.lo - 0.75, hi: w.hi + 0.3 })), 0.18, 0.004);
  const lit = (w: Win, i: number): void => dark(p, w, blinds.includes(i) ? 1 : 0); f1.forEach((w) => dark(p, w)); f2.forEach((w) => dark(p, w)); f3.forEach(lit); f4.forEach((w) => dark(p, w)); f5.forEach((w, i) => dark(p, w, i % 3 === 0 ? 0.45 : 0));
  for (const w of [...f1, ...f2, ...f3, ...f4, ...f5]) p.surround(STONE, w, 0, 0.13, 0.05, 0.02);
  // shuttered shops and doors
  open.forEach((w, i) => { if (i === o.door) { p.pane({ ...w, lo: 2.9 }, -0.28, SASH, 3, 0, 0.1); p.pane({ ...w, lo: 1.1, hi: 2.8 }, -0.28, SASH, 2, 1, 0.14); p.box(SASH, w.x - w.w / 2, w.x + w.w / 2, 0.2, 1.15, -0.28, -0.2); p.box(STONE, w.x - 0.25, w.x + 0.25, w.hi - 0.05, w.hi + 0.5, 0, 0.2); } else if (w.w > 2.9) { p.box('#4a4038', w.x - w.w / 2, w.x + w.w / 2, 0.2, w.hi, -0.32, -0.26); for (let y = 0.5; y < w.hi; y += 0.28) p.box('#39312b', w.x - w.w / 2, w.x + w.w / 2, y, y + 0.03, -0.26, -0.245); } else { p.pane(w, -0.28, SASH, 2, 1, 0.1); p.box(SASH, w.x - w.w / 2, w.x + w.w / 2, 0.2, 0.75, -0.28, -0.2); } p.box(STONE, w.x - w.w / 2 - 0.1, w.x + w.w / 2 + 0.1, w.hi, w.hi + 0.14, 0, 0.1); });
  // aprons and hoods
  f1.forEach((w) => sillOf(p, STONE, w.x, w.w, w.lo)); f2.forEach((w) => { sillOf(p, STONE, w.x, w.w, w.lo); p.detail(0.06, () => p.box(STONE, w.x - 0.6, w.x + 0.6, w.hi + 0.25, w.hi + 0.6, 0, 0.05)); });
  f3.forEach((w) => { sillOf(p, STONE, w.x, w.w, w.lo); for (const s of [-1, 1]) console_(p, STONE, w.x + s * 0.62, 13.05, 13.82, 0.2, 0.2); p.box(STONE, w.x - 0.52, w.x + 0.52, 13.2, 13.75, 0, 0.06); p.detail(0.05, () => { for (const s of [-1, 0, 1]) p.ball(STONE, [w.x + s * 0.3, 13.48, 0.06], [0.13, 0.12, 0.06], 6); }); });
  for (const x of hoods) { p.run([[x - 1.05, 0], [x - 1.05, 0.01], [x + 1.05, 0.01], [x + 1.05, 0]], [[0, 12.45], [0.1, 12.5], [0.3, 12.72], [0.5, 12.8], [0.52, 12.95], [-0.01, 13.0]], STONE); for (const s of [-1, 1]) { console_(p, STONE, x + s * 0.78, 11.95, 12.6, 0.36, 0.2); drop(p, STONE, x + s * 0.78, 11.85, 0.75, 0.16); } }
  f4.forEach((w) => { sillOf(p, STONE, w.x, w.w, w.lo); p.box(STONE, w.x - 0.55, w.x + 0.55, 17.25, 17.83, 0, 0.05); p.arc(STONE, w.x, 17.25, 0.005, 0.55, 0, 0.05, Math.PI, Math.PI * 2, 10); });
  // fifth floor over a frieze of leaves
  p.run([[0, 0], [l, 0]], [[0, 20.5], [0.08, 20.52], [0.1, 20.62], [0.02, 20.66], [0.02, 21.02], [0.2, 21.08], [0.22, 21.2], [0, 21.26]], STONE); p.detail(0.06, () => { for (let x = 0.25; x < l - 0.2; x += 0.3) { p.ball(STONE, [x, 20.84, 0.03], [0.13, 0.11, 0.07], 5); p.ball(STONE, [x + 0.15, 20.8 + 0.07 * Math.sin(x * 9), 0.03], [0.07, 0.07, 0.06], 4); } });
  mids.forEach((x, i) => { p.box(STONE, x - 0.85, x + 0.85, 23.3, 23.42, 0, 0.12); for (const s of [-1, 1]) p.box(STONE, x + s * 0.75 - 0.08, x + s * 0.75 + 0.08, 23.42, 23.75, 0, 0.1); p.box(STONE, x - 0.8, x + 0.8, 23.65, 23.75, 0, 0.1); if (i + 1 < mids.length) { const m = (x + mids[i + 1]) / 2; p.surround(STONE, { x: m, w: 1.0, lo: 21.5, hi: 23.4 }, 0, 0.07, 0.05, 0.01); p.detail(0.07, () => carve(p, STONE, festoon(m - 0.38, m + 0.38, 23.25, 0.05, 0.14, 0.05, 0.1), 1)); } });
  for (const x of ends) { for (const s of [-1, 1]) { p.box(STONE, x + s * 1.35 - 0.3, x + s * 1.35 + 0.3, 21.2, 23.9, 0, 0.05); medal(p, x + s * 1.35, 23.45); } garland(p, x, 23.42, 1.9); }
  for (const x of tall) { const q = new Part(); bowl(q, STONE, [[0.4, 0.15, 19.95], [0.9, 0.5, 20.3], [1.3, 0.75, 20.62], [1.45, 0.85, 20.8], [1.45, 0.85, 21.0]]); curls(q, IRON, 1.36, 0.78, 21.0, 1.0, 11); p.add(q, x, 0, 0); for (const s of [-1, 1]) { console_(p, STONE, x + s * 1.05, 19.6, 20.6, 0.4, 0.26); drop(p, STONE, x + s * 0.95, 19.4, 1.5, 0.26); } stamp(p, 'eye', x, 13.35, 0, (e) => e.detail(0.1, () => carve(e, STONE, cartouche(0, 0, 0.1, 1.15, 1.15), 1))); }
  ledges(p, [[0, 0], [l, 0]]); modillions(p, l);
}
export function ledges(p: Part, path: Pt2[]): void {
  p.run(path, [[0, 4.45], [0.12, 4.5], [0.16, 4.66], [0.3, 4.76], [0.3, 4.9], [0, 4.96]], STONE); p.run(path, [[0, 7.95], [0.14, 8.0], [0.18, 8.15], [0.36, 8.32], [0.38, 8.5], [0.16, 8.56], [0.14, 8.95], [0, 9.0]], STONE); p.run(path, CORNICE, STONE);
}
export function modillions(p: Part, l: number, step = 0.72): void {
  const n = Math.max(1, Math.round(l / step)); p.detail(0.1, () => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) * l) / n; stamp(p, 'mod', x, 0, 0, (q) => { extrude(q, STONE, [[0.2, 24.08], [0.4, 24.1], [0.55, 24.3], [0.82, 24.38], [0.82, 24.55], [0.2, 24.55]], -0.13, 0.13); for (const s of [-1, 0, 1]) q.box(LINE, s * 0.07 - 0.012, s * 0.07 + 0.012, 24.12, 24.4, 0.4, 0.42); }); } const k = Math.round(l / 0.24); for (let i = 0; i < k; i++) p.ball(STONE, [((i + 0.5) * l) / k, 24.12, 0.17], [0.075, 0.09, 0.06], 5); });
}
/** shallow bay window from the first floor to a balcony under the fifth */
export function oriel(p: Part, x: number): void {
  const D = 0.72; const B = 1.62; const M = 1.12; const path: Pt2[] = [[x - B, 0], [x - M, D], [x + M, D], [x + B, 0]];
  stretches(p, path, (q, l, i) => {
    const w: Win[] = i === 1 ? [[9.3, 12.05], [13.95, 16.35], [18.0, 20.0]].map(([lo, hi]) => ({ x: l / 2, w: 1.85, lo, hi })) : [];
    cutWall(q, WALL, 0, l, 8.0, 21.0, w, 0.24); for (const v of w) { dark(q, v); q.surround(STONE, v, 0, 0.12, 0.05, 0.02); sillOf(q, STONE, v.x, v.w - 0.2, v.lo); } if (i !== 1) grooves(q, LINE, 0, l, 9.0, 20.4, 0.52, []);
    if (i === 1) { for (const y of [13.55, 17.4]) q.box(STONE, 0.3, l - 0.3, y - 0.22, y + 0.2, 0, 0.05); q.detail(0.08, () => { carve(q, STONE, cartouche(l / 2, 13.52, 0.06, 1.3, 0.42), 1); carve(q, STONE, cartouche(l / 2, 21.35, 0.12, 0.9, 0.55), 1); }); for (const s of [0.1, l - 0.1]) for (const y of [12.0, 20.3]) drop(q, STONE, s, y, 1.1, 0.18); }
  });
  p.run(path, [[0, 7.95], [0.14, 8.0], [0.18, 8.15], [0.36, 8.32], [0.38, 8.5], [0.1, 8.6], [0, 8.65]], STONE); p.run(path, [[0, 12.55], [0.1, 12.6], [0.3, 12.8], [0.45, 12.86], [0.46, 13.02], [0, 13.1]], STONE); p.run(path, [[0, 20.35], [0.1, 20.4], [0.16, 20.6], [0.38, 20.78], [0.4, 20.95], [0.05, 21.0]], STONE);
  for (const y of [8.05, 20.9]) p.volume(path, y - (y < 9 ? 0.05 : 0), y + (y < 9 ? 0.5 : 0.1), STONE, STONE);
  p.run(path, [[0, 21.0], [0, 21.65], [0.1, 21.7], [0.1, 21.82], [-0.25, 21.84], [-0.25, 21.0]], STONE); for (let i = 0; i < 3; i++) p.on(path[i], path[i + 1], (q, l) => q.railing(IRON, 0, l, 21.84, 0.42, -0.1, 0.1, 0.018)); p.detail(0.06, () => { for (let k = 0; k < 5; k++) p.box('#a5583c', x + 0.15 + k * 0.17, x + 0.3 + k * 0.17, 21.84, 22.0, D - 0.45, D - 0.28, true); for (let k = 0; k < 9; k++) p.ball(k % 3 ? '#4f7040' : '#b8465e', [x + 0.15 + k * 0.1, 22.08 + (k % 2) * 0.05, D - 0.36], 0.08, 5); });
  for (const s of [-1, 1]) { console_(p, STONE, x + s * 1.25, 6.4, 8.0, 0.62, 0.42); stamp(p, 'fern', x + s * 1.25, 6.35, 0.1, (q) => q.detail(0.06, () => leaf(q, STONE, 0, -0.35, 0, 0.42, 0.7, 0.16))); }
}
/** banded round corner */
export function round(p: Part, c: Pt2, r: number, a: number): void {
  rounded(p, c, r, a, (q) => {
    const h = r * 0.76; q.flat(WALL, -h, h, -0.4, EAVES, 0); swell(q, -h, h, 0.7, 4.5, [], 0.1); swell(q, -h, h, 4.95, 7.95); q.box('#cfc3ab', -h, h, -0.4, 0.7, 0, 0.14); for (let y = 9.0; y < 23.7; y += 0.52) q.box(WALL, -h, h, y + 0.04, y + 0.5, 0, 0.05); for (let y = 9.0; y < 23.7; y += 0.52) q.flat(LINE, -h, h, y - 0.015, y + 0.04, 0.004);
    const t = new Part(); modillions(t, h * 2, 0.6); q.add(t, -h, 0, 0); ledges(q, [[-h, 0], [h, 0]]);
  }, 0.24);
}
/** long bowed iron balcony between stone posts with vases, three windows wide */
export function long(p: Part, a: number, b: number): void {
  const m = (a + b) / 2; const w = (b - a) / 2; const n = 14; const path: Pt2[] = Array.from({ length: n + 1 }, (_, i) => { const t = -1 + (2 * i) / n; return [m + t * w, 0.75 + 0.45 * (1 - t * t)]; });
  p.run([[a, 0], ...path, [b, 0]], [[-0.25, 8.05], [-0.05, 8.2], [0.04, 8.45], [0.14, 8.6], [0.14, 8.78], [-0.4, 8.8]], STONE); p.volume([[a, 0], ...path, [b, 0]], 8.2, 8.8, STONE, STONE); for (const x of [a + 0.35, m - w * 0.3, m + w * 0.3, b - 0.35]) console_(p, STONE, x, 6.7, 8.2, 0.8, 0.34);
  stretches(p, path, (q, l) => { q.railing(IRON, 0, l, 8.8, 1.0, -0.08, 0.13, 0.02); q.detail(0.05, () => { q.arc(IRON, l / 2, 9.35, 0.13, 0.16, -0.1, -0.07, 0, Math.PI * 2, 12); q.arc(IRON, l / 2, 9.05, 0.07, 0.1, -0.1, -0.07, 0, Math.PI * 2, 10); }); });
  for (const x of [a + 0.2, b - 0.2]) { p.box(STONE, x - 0.3, x + 0.3, 8.8, 9.85, 0.25, 0.9, true); p.lathe(STONE, [[0.24, 9.85], [0.24, 9.95], [0.12, 10.05], [0.3, 10.4], [0.33, 10.75], [0.22, 10.95], [0.28, 11.05], [0.1, 11.2], [0.01, 11.35]], x, 0.58, 14); }
}
