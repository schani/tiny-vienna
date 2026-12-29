import type { Pt2 } from '../../../types';
import { corinthian } from '../../heroes/eastKit';
import { carve, cartouche } from '../../heroes/hofburgOrnament';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { stamp } from '../palais-ephrussi/kit';
import { bowl, curls } from '../sonder/bow';
import { badge, console_, drop, grooves, ringRail, rounded, sash, sillOf } from '../sonder/corner';
import { crownWall, curve, profile } from '../sonder/gable';
import { cutWall, pyramid } from '../sonder/kit';

/** Fronts of Stubenring 6, heights in metres over the street. */
export const WALL = '#e4e2dc';
export const STONE = '#ebe9e4';
const LINE = '#b3b0a8';
const ROUGH = '#d9d6cf';
const IRON = '#1f2123';
export const ZINC = 'metal#6f7678';
export const EAVES = 28.12;

const LEDGE: Record<string, Pt2[]> = {
  shop: [[0, 6.45], [0.12, 6.5], [0.16, 6.65], [0.24, 6.72], [0.24, 6.85], [0, 6.92]],
  first: [[0, 9.75], [0.08, 9.8], [0.14, 9.95], [0.2, 10.0], [0.2, 10.15], [0, 10.2]],
  second: [[0, 14.05], [0.08, 14.1], [0.12, 14.3], [0.3, 14.45], [0.32, 14.65], [0, 14.72]],
  fourth: [[0, 23.0], [0.08, 23.05], [0.12, 23.3], [0.35, 23.55], [0.55, 23.65], [0.57, 23.9], [0, 24.0]],
  roof: [[0, 27.3], [0.1, 27.35], [0.14, 27.6], [0.38, 27.8], [0.42, 28.0], [0.5, 28.05], [0.5, 28.22], [0, 28.25]],
};
const belt = (p: Part, x0: number, x1: number, o: Pt2[]): void => p.run([[x0, 0], [x1, 0]], o, STONE);

/** hood that swings up in the middle and rolls out at its ends, a shield under it */
const wavy = (p: Part, x: number, y: number): void => stamp(p, 'wavy', x, y, 0, (q) => {
  const o: Pt2[] = [[-0.98, 0], [-0.8, 0.02], [-0.62, 0.16], [-0.5, 0.42], [-0.32, 0.62], [0, 0.72], [0.32, 0.62], [0.5, 0.42], [0.62, 0.16], [0.8, 0.02], [0.98, 0]];
  for (let i = 0; i + 1 < o.length; i++) { const [a, b] = [o[i], o[i + 1]]; const t = 0.15; const d = 0.4; q.quad(STONE, [a[0], a[1], d], [b[0], b[1], d], [b[0], b[1] + t, d], [a[0], a[1] + t, d]); q.quad(STONE, [a[0], a[1] + t, d], [b[0], b[1] + t, d], [b[0], b[1] + t + 0.05, 0], [a[0], a[1] + t + 0.05, 0]); q.quad(STONE, [a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], d], [a[0], a[1], d], 0.78); }
  for (const s of [-1, 1]) q.box(STONE, s > 0 ? 0.55 : -0.72, s > 0 ? 0.72 : -0.55, -0.45, 0.02, 0, 0.2);
  q.detail(0.08, () => { carve(q, STONE, cartouche(0, 0.02, 0.05, 0.95, 0.85)); q.ball(STONE, [0, 0.05, 0.08], [0.22, 0.26, 0.09], 8); });
});
/** knot of leaves over a straight window with ears */
const eared = (p: Part, w: Win): void => { p.surround(STONE, w, 0, 0.13, 0.07, 0.02); for (const s of [-1, 1]) p.box(STONE, w.x + s * (w.w / 2 + 0.2) - 0.09, w.x + s * (w.w / 2 + 0.2) + 0.09, w.hi - 0.35, w.hi + 0.12, 0, 0.07); stamp(p, 'knot', w.x, w.hi + 0.32, 0, (q) => q.detail(0.06, () => { rosette(q, STONE, 0, 0.02, 0.05, 0.2); for (const s of [-1, 1]) { q.limb(STONE, [s * 0.18, 0.06, 0.05], [s * 0.48, -0.08, 0.03], 0.08, 0.03, 5); q.ball(STONE, [s * 0.5, -0.06, 0.04], [0.08, 0.08, 0.05], 5); } })); };

/** bowed iron balcony on a stone bowl */
function ironBow(p: Part, x: number, y: number, a: number, b: number, consoles: number[] = [], tips = false): void {
  const q = new Part(); if (consoles.length) bowl(q, STONE, [[a * 0.92, b * 0.86, y - 0.3], [a, b, y - 0.16], [a, b, y]]); else bowl(q, STONE, [[0.35, 0.16, y - 0.75], [a * 0.68, b * 0.6, y - 0.52], [a * 0.92, b * 0.92, y - 0.24], [a, b, y - 0.14], [a, b, y]]);
  curls(q, IRON, a - 0.08, b - 0.07, y, 1.0, Math.max(7, Math.round(a * 4.2))); if (tips) for (const s of [-1, 1]) q.lathe(IRON, [[0.05, y], [0.05, y + 1.1], [0.11, y + 1.2], [0.06, y + 1.35], [0.09, y + 1.45], [0.01, y + 1.75]], s * a * 0.8, b * 0.55, 8);
  p.add(q, x, 0, 0); for (const k of consoles) console_(p, STONE, x + k, y - 1.05, y - 0.26, b * 0.75, 0.3);
}
/** long balcony with stone balusters on consoles */
export function stoneBalcony(p: Part, a: number, b: number, posts: number[], y = 10.15, d = 1.15): void {
  p.run([[a, 0], [a, d], [b, d], [b, 0]], [[-0.1, y - 0.35], [0, y - 0.3], [0.08, y - 0.16], [0.16, y - 0.12], [0.16, y], [-0.3, y + 0.02]], STONE); p.box(STONE, a, b, y - 0.32, y - 0.02, 0, d - 0.02, true);
  p.balustrade(STONE, a + 0.1, b - 0.1, y, 1.05, d - 0.16, 0.24, 0.24); for (const x of posts) { p.box(STONE, x - 0.19, x + 0.19, y, y + 1.12, d - 0.36, d + 0.04, true); p.ball(STONE, [x, y + 1.27, d - 0.16], [0.17, 0.18, 0.17], 8); console_(p, STONE, x, y - 1.1, y - 0.33, d * 0.8, 0.34); }
  for (const x of [a + 0.13, b - 0.13]) p.on(x < (a + b) / 2 ? [x - 0.13, 0] : [x + 0.13, d - 0.3], x < (a + b) / 2 ? [x - 0.13, d - 0.3] : [x + 0.13, 0], (q, l) => q.balustrade(STONE, 0.05, l, y, 1.05, -0.14, 0.24, 0.24));
}
/** regular axes; `wide`: which of them carry the iron balconies */
export function axes(p: Part, x0: number, x1: number, xs: number[], wide: number[], open: Win[]): void {
  const row = (w: number, lo: number, hi: number, arch = false): Win[] => xs.map((x) => ({ x, w, lo, hi, arch }));
  const [f1, f2, f5] = [row(1.08, 7.15, 9.05), row(1.1, 11.2, 13.55, true), row(0.92, 24.35, 26.45, true)];
  const f3 = xs.map((x, i): Win => ({ x, w: 1.1, lo: wide.includes(i) ? 14.75 : 15.55, hi: 18.05 })); const f4 = xs.map((x, i): Win => ({ x, w: 1.1, lo: wide.includes(i) ? 19.4 : 20.05, hi: 22.25 }));
  cutWall(p, (y) => (y > 6.6 && y < 9.8 ? ROUGH : WALL), x0, x1, -0.4, EAVES, [...open, ...f1, ...f2, ...f3, ...f4, ...f5], 0.26, 0, [6.7, 9.8]);
  grooves(p, LINE, x0, x1, 6.95, 9.7, 0.46, f1, 0.08); grooves(p, LINE, x0, x1, 10.3, 14.0, 0.5, f2, 0.22); grooves(p, LINE, x0, x1, 14.9, 22.9, 0.5, [...f3, ...f4].map((w) => ({ ...w, lo: w.lo - 0.2, hi: w.hi + (w.hi < 19 ? 1.7 : 0.7) })), 0.32);
  p.detail(0.05, () => { let k = 0; for (let y = 7.0; y < 9.6; y += 0.46) for (let x = x0 + 0.3 + (k++ % 2) * 0.35; x < x1 - 0.3; x += 0.72) if (!f1.some((w) => Math.abs(w.x - x) < 0.95)) pyramid(p, ROUGH, x, y + 0.23, 0.66, 0.4, 0.003, 0.075); });
  for (const w of [...f1, ...f2, ...f3, ...f4, ...f5]) sash(p, w);
  for (const w of f1) { p.surround(STONE, w, 0, 0.11, 0.06, 0.02); sillOf(p, STONE, w.x, w.w, w.lo); p.box(STONE, w.x - 0.1, w.x + 0.1, 9.05, 9.6, 0, 0.14); }
  for (const w of f2) { p.arc(STONE, w.x, w.hi - w.w / 2, w.w / 2, w.w / 2 + 0.2, 0, 0.12, 0, Math.PI, 12); p.box(STONE, w.x - 0.13, w.x + 0.13, w.hi - 0.02, w.hi + 0.42, 0, 0.2); p.detail(0.06, () => { for (const s of [-1, 1]) { p.limb(STONE, [w.x + s * 0.25, 13.85, 0.05], [w.x + s * 0.72, 13.35, 0.04], 0.1, 0.04, 5); drop(p, STONE, w.x + s * 0.85, 13.6, 0.55, 0.16); } }); }
  f3.forEach((w, i) => { p.surround(STONE, w, 0, 0.12, 0.07, 0.02); if (wide.includes(i)) return; sillOf(p, STONE, w.x, w.w, w.lo); wavy(p, w.x, 18.75); p.box(STONE, w.x - 0.75, w.x + 0.75, 14.72, 15.4, 0, 0.05); p.detail(0.05, () => { for (let k = -1; k <= 1; k++) for (const s of [-1, 1]) p.limb(LINE, [w.x + k * 0.45 - s * 0.16, 14.85, 0.06], [w.x + k * 0.45 + s * 0.16, 15.28, 0.06], 0.025, 0.025, 4); }); });
  f4.forEach((w, i) => { eared(p, w); if (!wide.includes(i)) sillOf(p, STONE, w.x, w.w, w.lo); });
  for (const i of wide) { ironBow(p, xs[i], 14.72, 1.6, 1.05, [-0.95, 0.95], true); ironBow(p, xs[i], 19.35, 1.0, 0.8); }
  for (const w of f5) { p.arc(STONE, w.x, w.hi - w.w / 2, w.w / 2, w.w / 2 + 0.16, 0, 0.09, 0, Math.PI, 12); for (const s of [-1, 1]) p.box(STONE, w.x + s * 0.54 - 0.08, w.x + s * 0.54 + 0.08, w.lo, w.hi - w.w / 2, 0, 0.09); stamp(p, 'top', w.x, w.hi + 0.32, 0, (q) => q.detail(0.05, () => { q.arc(STONE, 0, 0, 0.09, 0.17, 0, 0.1, 0, Math.PI * 2, 10); for (const s of [-1, 1]) q.limb(STONE, [s * 0.15, 0.05, 0.05], [s * 0.4, -0.18, 0.03], 0.07, 0.03, 5); })); p.box(STONE, w.x - 0.7, w.x + 0.7, 24.05, 24.3, 0, 0.1); }
  // strips between the arched windows, with a knob under the gutter
  const cuts = [xs[0] - (xs[1] - xs[0]) / 2, ...xs.map((x, i) => x + ((xs[i + 1] ?? x + (xs[1] - xs[0])) - x) / 2)].filter((x) => x > x0 + 0.2 && x < x1 - 0.2);
  for (const x of cuts) { p.box(STONE, x - 0.24, x + 0.24, 24.05, 26.9, 0, 0.07); p.box(STONE, x - 0.17, x + 0.17, 26.75, 27.75, 0, 0.32); p.ball(STONE, [x, 27.05, 0.3], [0.13, 0.13, 0.1], 6); drop(p, STONE, x, 26.6, 0.4, 0.3, 0.06); }
  for (const k of ['shop', 'first', 'second', 'fourth', 'roof']) belt(p, x0, x1, LEDGE[k]);
}
/** bay through all floors between two columns, its own gable over the gutter; x = 0 is its middle */
export function bay(p: Part, half: number, o: { double?: boolean; niches?: boolean; open?: Win[]; gate?: number }): void {
  const { double = false, open = [] } = o; const IN = 1.55; const three = (lo: number, hi: number, w = 0.52, c = 1.2, arch = false): Win[] => [{ x: 0, w: c, lo, hi, arch }, ...[-1, 1].map((s) => ({ x: s * (c / 2 + w / 2 + 0.24), w, lo: lo + (arch ? 0 : 0), hi: arch ? hi - 0.35 : hi, arch }))];
  const two = (w: number, lo: number, hi: number, arch: boolean): Win[] => (double ? [-0.92, 0.92] : [0]).map((x) => ({ x, w, lo, hi, arch }));
  const [f1, f2, f3, f4, f5] = [two(1.25, 7.15, 9.05, false), two(1.3, 11.0, 13.6, true), three(14.75, 18.1), three(19.4, 22.25), three(24.3, 26.6, 0.5, 1.15, true)];
  const all = [...open, ...f1, ...f2, ...f3, ...f4, ...f5];
  cutWall(p, (y) => (y > 6.6 && y < 9.8 ? ROUGH : WALL), -half, half, -0.4, 27.6, all, 0.26, 0, [6.7, 9.8]); for (const w of [...f1, ...f2, ...f3, ...f4, ...f5]) { sash(p, w, -0.22, '#eceae3', w.w > 0.8 ? 2 : 1); }
  grooves(p, LINE, -half, half, 6.95, 9.7, 0.46, f1, 0.08); grooves(p, LINE, -half, half, 10.3, 14.0, 0.5, f2, 0.22); for (const [a, b] of [[-half, -IN - 0.1], [IN + 0.1, half]]) grooves(p, LINE, a, b, 14.9, 22.4, 0.5, []);
  for (const w of [...f1, ...f3, ...f4]) p.surround(STONE, w, 0, 0.1, 0.06, 0.02); for (const w of [...f2, ...f5]) { p.arc(STONE, w.x, w.hi - w.w / 2, w.w / 2, w.w / 2 + 0.14, 0, 0.1, 0, Math.PI, 12); for (const s of [-1, 1]) p.box(STONE, w.x + s * (w.w / 2 + 0.06) - 0.06, w.x + s * (w.w / 2 + 0.06) + 0.06, w.lo, w.hi - w.w / 2, 0, 0.09); }
  for (const s of [-1, 1]) { p.box(STONE, s * (IN + 0.05) - 0.06, s * (IN + 0.05) + 0.06, 14.8, 22.6, 0, 0.08); drop(p, STONE, s * (double ? 1.85 : 1.1), 13.6, 1.6, 0.26); }
  // columns through two floors, broken entablature with a carved frieze
  const cols = o.niches ? [2.15, 3.95] : [half - 0.42]; const [e0, e1] = o.niches ? [1.72, 4.4] : [half - 0.86, half];
  for (const s of [-1, 1]) {
    for (const k of cols) { p.box(STONE, s * k - 0.42, s * k + 0.42, 14.5, 15.0, 0, 0.62); corinthian(p, STONE, s * k, 0.2, 15.0, 22.3, 0.34, true, 12); console_(p, STONE, s * k, 13.1, 14.1, 0.4, 0.5); p.detail(0.05, () => { for (let y = 15.6; y < 21; y += 0.5) p.lathe(LINE, [[0.345, y], [0.345, y + 0.03]], s * k, 0.2, 12, -Math.PI / 2, Math.PI / 2); }); }
    const [a, b] = s < 0 ? [-e1, -e0] : [e0, e1];
    p.run([[a, 0], [a, 0.55], [b, 0.55], [b, 0]], [[0, 22.3], [0.04, 22.35], [0.04, 22.55], [-0.02, 22.6], [-0.02, 23.15], [0.08, 23.2], [0.2, 23.4], [0.42, 23.55], [0.48, 23.7], [0.48, 23.92], [-0.55, 24.02]], STONE); p.box(STONE, a, b, 22.3, 23.6, 0, 0.53, true); p.run([[a, 0], [a, 0.5], [b, 0.5], [b, 0]], [[0, 14.05], [0.05, 14.1], [0.1, 14.3], [0.2, 14.45], [0.2, 14.62], [-0.5, 14.66]], STONE); p.box(STONE, a, b, 14.1, 14.6, 0, 0.48, true);
    p.detail(0.06, () => { const n = Math.max(2, Math.round((b - a) / 0.5)); for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) * (b - a)) / n; p.arc(STONE, x, 22.87, 0.08, 0.17, 0.53, 0.6, 0, Math.PI * 2, 10); p.ball(STONE, [x + 0.24, 22.87, 0.53], [0.08, 0.1, 0.05], 5); } });
    if (o.niches) {
      const x = s * 3.05; p.arc('#c9c6bf', x, 17.3, 0.005, 0.36, 0, 0.012, 0, Math.PI, 12); p.box('#c9c6bf', x - 0.36, x + 0.36, 15.2, 17.3, 0, 0.012); p.arc(STONE, x, 17.3, 0.36, 0.48, 0, 0.12, 0, Math.PI, 12); for (const t of [-1, 1]) p.box(STONE, x + t * 0.42 - 0.06, x + t * 0.42 + 0.06, 15.1, 17.3, 0, 0.12); p.box(STONE, x - 0.55, x + 0.55, 14.95, 15.2, 0, 0.4);
      // drapery vase of the niche
      p.lathe(STONE, [[0.2, 15.2], [0.2, 15.35], [0.14, 15.5], [0.24, 15.9], [0.29, 16.3], [0.25, 16.6], [0.17, 16.75], [0.23, 16.95], [0.1, 17.2], [0.01, 17.3]], x, 0.14, 12); stamp(p, 'mascaron', x, 21.2, 0, (q) => q.detail(0.08, () => { carve(q, STONE, cartouche(0, 0, 0.06, 0.9, 1.0)); drop(q, STONE, 0, -0.5, 1.2, 0.34); }));
    }
  }
  // shield over the fourth floor, big arch of the attic and the frontispiece
  p.detail(0.08, () => carve(p, STONE, cartouche(0, 23.05, 0.08, 2.1, 1.1))); p.box(STONE, -1.5, 1.5, 22.5, 22.62, 0, 0.14); p.box(STONE, -1.75, 1.75, 23.95, 24.2, 0, 0.16);
  p.arc(STONE, 0, 25.35, 1.75, 1.95, 0, 0.16, 0, Math.PI, 20); for (const s of [-1, 1]) p.box(STONE, s * 1.85 - 0.1, s * 1.85 + 0.1, 24.0, 25.35, 0, 0.16);
  crownWall(p, STONE, 0, 2.5, 27.55, profile([[0, 31.5], ...curve([0.01, 31.5], [1.28, 31.1], true, 5), [1.3, 29.7], ...curve([1.3, 29.65], [2.5, 28.45], false, 8)]), { wins: [{ x: 0, w: 1.3, lo: 28.75, hi: 30.45 }], deep: 1.1, lip: 0.2, rim: 0.2, n: 50 }); sash(p, { x: 0, w: 1.3, lo: 28.75, hi: 30.45 }, -0.2, '#eceae3', 2);
  p.run([[-0.85, 0], [0.85, 0]], [[0, 30.55], [0.1, 30.6], [0.18, 30.75], [0, 30.81]], STONE); p.detail(0.08, () => { carve(p, STONE, cartouche(0, 27.55, 0.12, 1.9, 1.5)); badge(p, STONE, 0, 27.5, 1.0, 0.85); for (const s of [-1, 1]) { p.limb(STONE, [s * 0.75, 27.7, 0.14], [s * 1.5, 26.9, 0.1], 0.13, 0.04, 6); drop(p, STONE, s * 1.65, 28.5, 0.5, 0.3); } });
  p.run([[-half, 0], [half, 0]], LEDGE.shop, STONE); p.run([[-half, 0], [half, 0]], LEDGE.first, STONE); p.run([[-half, 0], [half, 0]], LEDGE.second, STONE);
  // balconies: stone, then a broad iron one, then a small one
  ironBow(p, 0, 14.72, double ? 1.95 : 1.55, 1.0, [], false); ironBow(p, 0, 19.35, 1.0, 0.85);
}
/** round corner */
export function drum(p: Part, c: Pt2, r: number, a: number, half: number): void {
  rounded(p, c, r, a, (q) => {
    const door: Win = { x: 0, w: 2.1, lo: 0.25, hi: 5.0 }; const side = [-1, 1].map((s): Win => ({ x: s * 2.55, w: 0.85, lo: 0.25, hi: 2.75 }));
    bay(q, half, { double: true, niches: true, open: [door, ...side] });
    q.pane({ ...door, lo: 3.6 }, -0.25, '#2b3b3a', 1, 0, 0.12); q.pane({ ...door, hi: 3.5 }, -0.25, '#2b3b3a', 2, 0, 0.14); q.box('#2b3b3a', -1.05, 1.05, 3.45, 3.65, -0.25, -0.1); for (const w of side) { q.pane(w, -0.25, '#3b4a48', 1, 1, 0.12); q.surround(STONE, w, 0, 0.12, 0.06, 0.02); }
    rusticated(q, -half, half, [door, ...side]);
    for (const s of [-1, 1]) { oval(q, s * 2.55, 4.2); lamp(q, s * 2.55 - 0.95, 3.6); lamp(q, s * 2.55 + 0.95, 3.6); }
    q.box('#1f3a5c', -2.05, -1.35, 3.05, 3.4, 0.05, 0.1); q.box('#8b2a24', 3.5, 3.9, 8.0, 9.0, 0.25, 0.9, true);
    // balcony of the second floor
    const e = half - 0.75; q.run([[-e, 0], [-e, 0.75], [e, 0.75], [e, 0]], [[-0.1, 9.8], [0, 9.85], [0.08, 9.99], [0.16, 10.03], [0.16, 10.15], [-0.4, 10.17]], STONE); q.box(STONE, -e, e, 9.83, 10.13, 0, 0.74, true); q.balustrade(STONE, -e + 0.1, e - 0.1, 10.15, 1.05, 0.6, 0.24, 0.24); for (const x of [-e + 0.15, -2.2, 0, 2.2, e - 0.15]) { q.box(STONE, x - 0.18, x + 0.18, 10.15, 11.27, 0.4, 0.8, true); console_(q, STONE, x, 9.05, 9.82, 0.55, 0.34); }
    q.run([[-half, 0], [half, 0]], LEDGE.roof.map(([u, y]): Pt2 => [u, y + 0.15]), STONE);
  }, 0.4);
}
/** blocks of the shop floor */
export function rusticated(p: Part, x0: number, x1: number, wins: Win[]): void {
  grooves(p, LINE, x0, x1, 0.9, 5.1, 0.42, wins, 0.05, 0.008); const e = [x0, ...[...wins].filter((w) => w.lo < 0.5).sort((a, b) => a.x - b.x).flatMap((w) => [w.x - w.w / 2, w.x + w.w / 2]), x1]; for (let i = 0; i < e.length; i += 2) if (e[i + 1] - e[i] > 0.1) p.box('#c3c1bb', e[i], e[i + 1], -0.4, 0.9, 0, 0.08);
  p.run([[x0, 0], [x1, 0]], [[0, 5.05], [0.06, 5.1], [0.1, 5.2], [0, 5.26]], STONE);
}
/** oval light in a moulded frame between two scrolled bearers */
const oval = (p: Part, x: number, y: number): void => stamp(p, 'oval', x, y, 0, (q) => {
  const e = (u: number, v: number): Pt2[] => Array.from({ length: 24 }, (_, i) => [Math.cos((i * Math.PI) / 12) * u, Math.sin((i * Math.PI) / 12) * v]);
  const ring = (a: Pt2[], b: Pt2[], z0: number, z1: number): void => a.forEach((g, j) => { const n = (j + 1) % 24; q.quad(STONE, [...a[n], z0], [...b[n], z1], [...b[j], z1], [...g, z0]); });
  ring(e(0.36, 0.5), e(0.42, 0.56), 0.02, 0.16); ring(e(0.42, 0.56), e(0.55, 0.7), 0.16, 0.12); ring(e(0.55, 0.7), e(0.6, 0.75), 0.12, 0); const g = e(0.36, 0.5); for (let j = 1; j + 1 < 24; j++) q.tri('#2e3337', [...g[0], 0.02], [...g[j], 0.02], [...g[j + 1], 0.02]);
  q.detail(0.06, () => { for (const s of [-1, 1]) { q.box(STONE, s * 0.72 - 0.1, s * 0.72 + 0.1, -0.35, 0.3, 0, 0.16); q.ball(STONE, [s * 0.72, 0.42, 0.08], [0.13, 0.17, 0.11], 6); q.ball(STONE, [s * 0.72, -0.42, 0.08], [0.15, 0.13, 0.11], 6); } badge(q, STONE, 0, 0.88, 0.7, 0.5); });
});
/** white globe on an iron arm */
export const lamp = (p: Part, x: number, y: number): void => stamp(p, 'globe', x, y, 0, (q) => { q.limb(IRON, [0, -0.5, 0.05], [0, 0.35, 0.05], 0.035, 0.035, 6); const n = 8; const at = (i: number): [number, number, number] => { const t = Math.PI * (1 - i / n); return [0, 0.35 + Math.sin(t) * 0.22, 0.05 + 0.18 + Math.cos(t) * 0.18]; }; for (let i = 0; i < n; i++) q.limb(IRON, at(i), at(i + 1), 0.025, 0.025, 5); q.limb(IRON, [0, 0.35, 0.41], [0, 0.18, 0.41], 0.05, 0.08, 6); q.ball('lamp#fff4dc', [0, 0.02, 0.41], 0.17, 10); });
/** shops: big windows with white frames over a low wall */
export function shops(p: Part, list: Win[], frame: Mat): void {
  for (const w of list) { const n = Math.max(1, Math.round(w.w / 1.2)); p.pane({ ...w, lo: 3.4 }, -0.28, frame, n, 0, 0.1); p.pane({ ...w, hi: 3.3 }, -0.28, frame, n, 0, 0.1); p.box(frame, w.x - w.w / 2, w.x + w.w / 2, 3.25, 3.45, -0.28, -0.14); if (w.lo > 0.5) p.box(STONE, w.x - w.w / 2 - 0.06, w.x + w.w / 2 + 0.06, w.lo - 0.13, w.lo, -0.2, 0.1); }
}
/** iron crown of the dome */
export function crown(p: Part, c: Pt2, r: number, y: number): void {
  for (let i = 0; i < 12; i++) { const [a, b] = [(i * Math.PI) / 6, ((i + 1) * Math.PI) / 6]; p.on([c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r], [c[0] + Math.sin(b) * r, c[1] + Math.cos(b) * r], (q, l) => { ringRail(q, '#4b5052', 0, l, y, 1.0, 0); q.box('#4b5052', -0.02, 0.02, y, y + 1.12, -0.02, 0.02, true); }); }
}
/** boxy dormer with a flat zinc lid in the steep front of the roof */
export function dormer(p: Part, x: number, w: number, lights: number): void {
  const [y0, y1, z] = [28.3, 30.35, -0.45]; const m: Mat = '#77777a';
  p.box(m, x - w / 2 - 0.16, x - w / 2, y0 - 0.2, y1 + 0.1, -2.2, z); p.box(m, x + w / 2, x + w / 2 + 0.16, y0 - 0.2, y1 + 0.1, -2.2, z); p.box(ZINC, x - w / 2 - 0.45, x + w / 2 + 0.45, y1 + 0.05, y1 + 0.24, -2.6, z + 0.35, true); p.box('#e8e6e0', x - w / 2, x + w / 2, y0 - 0.2, y0, -0.8, z);
  p.pane({ x, w, lo: y0, hi: y1 + 0.05 }, z - 0.12, '#eceae4', lights, 0, 0.1);
}
