import { archCourses } from '../archCourses';
import { blackletter } from './blackletter';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette, shape } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { tendril } from '../../landmarks/arkaden/kit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, curl, IRON, sprig, type Draw, type Pt } from './laneKit';
import { coping, flatArch } from './lugeckPieces';
import { sitting } from './stephansplatzFigures';

/** Things that only houses in Bäckerstraße have. They stand on the plane z = 0 of their front, x in metres from its left end. */

// ---------------------------------------------------------------- 6
/** fluted brackets as keystones of the round arches: [middle, foot, head] */
export const keyBrackets = (list: Array<[number, number, number]>, m: Mat): Draw => (p) => { for (const [x, a, b] of list) { p.prism(m, [[x - 0.15, a], [x + 0.15, a], [x + 0.25, b - 0.12], [x - 0.25, b - 0.12]], 0, 0.2); bracket(p, m, x, a, b - 0.1, 0.1, 0.22, 0.24); p.box(m, x - 0.3, x + 0.3, b - 0.12, b, 0, 0.36, true); p.detail(0.05, () => { for (const u of [-0.12, -0.04, 0.04, 0.12]) p.limb(m, [x + u * 0.8, a + 0.05, 0.21], [x + u * 1.5, b - 0.16, 0.24], 0.025, 0.03, 4); }); } };
/** white ball lamps on scrolled arms */
export const ballLamps = (xs: number[], y: number): Draw => (p) => { for (const x of xs) { p.box('#24473f', x - 0.05, x + 0.05, y - 0.12, y + 0.3, 0, 0.05); p.detail(0.05, () => { for (let i = 0; i < 6; i++) { const f = (t: number): V3 => [x, y + 0.18 + Math.sin(t * Math.PI) * 0.16 - t * 0.12, 0.04 + t * 0.34]; p.limb('#24473f', f(i / 6), f((i + 1) / 6), 0.02, 0.02, 4); } }); p.curve(() => p.ball('glow#f4ecd8', [x, y - 0.1, 0.38], 0.17, 10)); } };
/** green boards under the arches */
export const greenBoards = (list: Array<[number, number, string]>, y: number): Draw => (p) => { for (const [x, w, s] of list) { p.box('#1f4a40', x - w / 2, x + w / 2, y, y + 0.55, -0.2, -0.13); p.text('#d9d3b8', s, x, y + 0.2, Math.min(0.19, (w * 0.9) / (s.length * 0.62)), -0.13, 0.004, 6.4, true); } };

// ---------------------------------------------------------------- 8, Palais Seilern
/** mouldings that swell out between two ledges: [from, to, y0, y1] */
export const swells = (list: Array<[number, number, number, number]>, m: Mat, d = 0.22): Draw => (p) => { for (const [a, b, y0, y1] of list) { const n = 6, f = (k: number): Pt => { const t = k / n; return [y0 + (y1 - y0) * t, d * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88))]; }; for (let k = 0; k < n; k++) { const [[u, z], [v, w]] = [f(k), f(k + 1)]; p.quad(m, [a, u, z], [b, u, z], [b, v, w], [a, v, w]); for (const [x, s] of [[a, -1], [b, 1]]) { const q: V3[] = [[x, u, 0], [x, u, z], [x, v, w], [x, v, 0]]; if (s < 0) p.quad(m, q[0], q[1], q[2], q[3], 0.9); else p.quad(m, q[3], q[2], q[1], q[0], 0.9); } } } };
/** foot of a giant pilaster: fat ribs between two scrolls */
export const ribbedFeet = (list: Array<[number, number]>, y0: number, y1: number, m: Mat): Draw => (p) => { for (const [x, w] of list) { const n = 6, g = w / n; for (let k = 0; k < n; k++) p.curve(() => { const u = x - w / 2 + g * (k + 0.5); p.limb(m, [u * 0.94 + x * 0.06, y0 + 0.08, 0.07], [u, y0 + (y1 - y0) * 0.55, 0.2], g * 0.42, g * 0.5, 6); p.ball(m, [u, y1 - 0.2, 0.2], [g * 0.5, 0.2, 0.16], 6); }); for (const s of [-1, 1]) curl(p, m, x + s * (w / 2 + 0.06), y1 - 0.16, 0.17, s, 0, 0.32); p.box(m, x - w / 2 - 0.1, x + w / 2 + 0.1, y1 - 0.04, y1 + 0.08, 0, 0.3, true); } };
/** hoods with a curved top and small steps at both ends, scrolls that run down beside the window: [middle, foot, half width] */
export const steppedHoods = (list: Array<[number, number, number]>, m: Mat, arms = 0.55): Draw => (p) => { for (const [x, y, half] of list) stamp(p, `ba hood ${m}${half}${arms}`, x, y, 0, (q) => {
  const h = 0.62, pts: Pt[] = [[-half, 0], [-half * 0.72, 0.04], [-half * 0.6, h * 0.42], [-half * 0.36, h * 0.8], [0, h], [half * 0.36, h * 0.8], [half * 0.6, h * 0.42], [half * 0.72, 0.04], [half, 0]];
  coping(q, m, pts, 0.09, 0, 0.2); coping(q, m, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.09, 0, 0.34, 0.08); coping(q, 'metal#6b6c68', pts.map(([u, v]): Pt => [u * 1.06, v]), 0.02, 0, 0.36, 0.17);
  q.prism(m, [[-half * 0.72, -0.12], [half * 0.72, -0.12], [half * 0.6, h * 0.42], [half * 0.36, h * 0.8], [0, h], [-half * 0.36, h * 0.8], [-half * 0.6, h * 0.42]], 0, 0.05); shield(q, m, 0, h * 0.36, 0.05, 0.42, 0.46);
  q.detail(0.07, () => { for (const s of [-1, 1]) { curl(q, m, s * half * 0.42, h * 0.3, 0.12, s, 0.04, 0.13); curl(q, m, s * half * 0.84, -0.14, 0.13, s, 0, 0.14); q.limb(m, [s * half * 0.84, -0.22, 0.07], [s * half * 0.8, -arms, 0.05], 0.055, 0.03, 5); curl(q, m, s * half * 0.8, -arms, 0.08, -s, 0, 0.09); sprig(q, m, s * half * 0.6, h * 0.2, s > 0 ? -0.6 : Math.PI + 0.6, 0.22, 0.12, 0.05, 0.05); } });
}); };
/** half gables that roll up to a scroll towards the middle: [outer end, inner end, y] */
export const rolledArms = (list: Array<[number, number, number]>, m: Mat): Draw => (p) => { for (const [a, b, y] of list) { const s = Math.sign(b - a), pts = Array.from({ length: 9 }, (_, i): Pt => { const t = i / 8; return [a + (b - a) * t, y + 0.75 * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2)]; }), o = s > 0 ? pts : [...pts].reverse(); coping(p, m, o, 0.16, 0, 0.3); coping(p, m, o, 0.08, 0, 0.42, 0.14); curl(p, m, b, y + 0.68, 0.26, s, 0, 0.42); p.prism(m, s > 0 ? [[a, y], [b, y], [b, y + 0.6], [(a + b) / 2, y + 0.3]] : [[b, y], [a, y], [(a + b) / 2, y + 0.3], [b, y + 0.6]], 0, 0.12); } };
/** red letters that lean, each a block */
export const morawa = (x0: number, x1: number): Draw => (p, { y }) => { [...'MORAWA'].forEach((c, i) => { const x = x0 + ((x1 - x0) * i) / 5; p.text('#9c2f2b', c, x, y, 0.62, 0.32, 0.16); p.text('#c23f38', c, x, y, 0.62, 0.482, 0.01); }); p.box(IRON, x0 - 0.3, x1 + 0.3, y + 0.12, y + 0.17, 0.2, 0.3, true); };

// ---------------------------------------------------------------- 10, Palais Nimptsch
/** a woman in a long robe who carries on her head: foot, height */
const maiden = (p: Part, m: Mat, x: number, y: number, z: number, h: number, s: 1 | -1): void => {
  const q = new Part(), k = h / 2.2;
  q.curve(() => { q.lathe(m, [[0.02, 0], [0.31, 0.02], [0.29, 0.35], [0.24, 0.8], [0.23, 1.06], [0.19, 1.24], [0.23, 1.45], [0.25, 1.6], [0.13, 1.72], [0.08, 1.8]], 0, 0, 12); q.ball(m, [0, 1.92, 0.02], [0.13, 0.17, 0.15], 10); q.ball(m, [0, 2.02, -0.02], [0.18, 0.13, 0.18], 9); for (const t of [-1, 1]) { q.ball(m, [t * 0.1, 1.48, 0.17], [0.09, 0.09, 0.08], 7); q.limb(m, [t * 0.25, 1.6, 0.02], [t * 0.33, 1.3, 0.1], 0.085, 0.07, 7); } });
  mask(q, m, 0, 1.92, 0.12, 0.27); q.limb(m, [s * 0.33, 1.3, 0.1], [-s * 0.02, 1.36, 0.28], 0.065, 0.05, 7); q.limb(m, [-s * 0.33, 1.3, 0.1], [-s * 0.2, 1.02, 0.26], 0.065, 0.05, 7);
  q.detail(0.06, () => { for (let i = 0; i < 9; i++) { const a = 0.2 + (i / 8) * (Math.PI - 0.4), c = Math.cos(a), d = Math.sin(a), w = (chance(i, 3) - 0.5) * 0.14; q.limb(m, [c * 0.21, 1.2, d * 0.21], [c * 0.3 + w, 0.05, d * 0.3], 0.028, 0.045, 5); } for (let i = 0; i < 7; i++) { const f = (t: number): V3 => [s * (0.26 - t * 0.5), 1.5 - t * 0.5 + Math.sin(t * 9) * 0.015, 0.2 + Math.sin(t * Math.PI) * 0.06]; q.limb(m, f(i / 7), f((i + 1) / 7), 0.055, 0.055, 5); } for (const t of [-1, 1]) q.limb(m, [t * 0.14, 2.0, -0.02], [t * 0.2, 1.62, 0.06], 0.05, 0.03, 5); });
  p.add(q, x, y, z, s * 0.25, k);
};
/** stone gate with two women under the balcony */
export const maidenGate = (m: Mat, wood: Mat, dark: Mat): Draw => (p, { x0: x }) => {
  const half = 1.15, spring = 2.65, hi = 3.55, out = 2.2, top = 4.55;
  // wall of blocks round a flat arch
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [half, out] : [-out, -half]; for (let y = 0; y < spring; y += 0.53) p.box(m, x + a, x + b, y + 0.015, Math.min(spring, y + 0.515), 0, 0.12); }
  const n = 12, f = (t: number): number => spring + (hi - spring) * Math.sqrt(Math.max(0, 1 - t * t)); for (let k = 0; k < n; k++) { const [t, u] = [(k / n) * 2 - 1, ((k + 1) / n) * 2 - 1]; p.quad(m, [x + t * half, f(t), 0.12], [x + u * half, f(u), 0.12], [x + u * half, top, 0.12], [x + t * half, top, 0.12]); p.quad(m, [x + t * half, f(t), -0.3], [x + u * half, f(u), -0.3], [x + u * half, f(u), 0.12], [x + t * half, f(t), 0.12], 0.75); } for (const s of [-1, 1]) { const [a, b] = s > 0 ? [half, out] : [-out, -half]; p.flat(m, x + a, x + b, spring, top, 0.12); }
  const outline: [number, number][] = Array.from({ length: n + 1 }, (_, k) => {
    const t = 1 - 2 * k / n;
    return [t * half, f(t) - spring];
  });
  archCourses(p, dark, x - out, x + out, 0.12, [{ x, spring, radius: half, outline }],
    [[3.18, 1.29], [3.71, 1.03], [top, 0.8, 0.34]]);
  p.box('#2b2c2b', x - 0.17, x + 0.17, 3.68, 3.95, 0.12, 0.17); p.text('#d9d6cd', '10', x, 3.74, 0.15, 0.17, 0.004);
  // piers with sunk fields, women, blocks over their heads
  for (const s of [-1, 1] as Array<1 | -1>) { const u = x + s * 1.72; p.box(m, u - 0.42, u + 0.42, 0, 0.45, 0, 0.72, true); p.box(m, u - 0.34, u + 0.34, 0.45, 1.75, 0, 0.62); p.detail(0.06, () => { p.box(dark, u - 0.22, u + 0.22, 0.65, 1.55, 0.62, 0.63); festoon(p, m, u - 0.2, u + 0.2, 1.4, 0.64, 0.3, 0.05); }); p.box(m, u - 0.42, u + 0.42, 1.75, 1.95, 0, 0.72, true); maiden(p, m, u, 1.95, 0.4, 2.3, s); p.box(m, u - 0.36, u + 0.36, 4.22, 4.4, 0, 0.7, true); bracket(p, m, u, 4.0, 4.6, 0, 0.5, 0.4); }
  p.box(m, x - out - 0.1, x + out + 0.1, 4.4, 4.58, 0, 0.8, true); void wood;
};
/** oval arms in the middle of an iron rail */
export const railArms = (d: number): Draw => (p, { x0: x, y }) => { p.arc(IRON, x, y, 0.2, 0.25, d - 0.02, d + 0.04, 0, Math.PI * 2, 14); shield(p, IRON, x, y, d, 0.3, 0.36); for (const s of [-1, 1]) curl(p, IRON, x + s * 0.32, y + 0.05, 0.12, s, d - 0.02, d + 0.03); };

// ---------------------------------------------------------------- 12
/** the storey that stands out on a flat arch over the gate: from 0 to `w`, `d` deep; its windows [middle, width] */
export const archStorey = (w: number, d: number, y0: number, y1: number, wins: Array<[number, number, number, number]>, m: Mat, trim: Mat, sash: Mat): Draw => (p) => {
  const list = wins.map(([x, u, lo, hi]): Win => ({ x, w: u, lo, hi })), q = new Part(), a = 0.28, b = w - 0.32;
  q.wall(m, 0, w, y0 + 0.9, y1, list, 0, 0.24); q.flat(m, 0, a, y0, y0 + 0.9, 0); q.flat(m, b, w, y0, y0 + 0.9, 0); flatArch(q, m, (a + b) / 2, b - a, y0 + 0.9, 0.78, -d - 0.02, 0, 10);
  for (const o of list) { q.casement(o, -0.18, sash, 2, 3); q.box(trim, o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, o.hi, o.hi + 0.1, 0, 0.05); for (const s of [-1, 1]) q.box(trim, o.x + s * (o.w / 2 + 0.06) - 0.06, o.x + s * (o.w / 2 + 0.06) + 0.06, o.lo, o.hi, 0, 0.05); q.box(trim, o.x - o.w / 2 - 0.22, o.x + o.w / 2 + 0.22, o.lo - 0.16, o.lo, 0, 0.18, true); q.box('metal#7a7f80', o.x - o.w / 2 - 0.24, o.x + o.w / 2 + 0.24, o.lo, o.lo + 0.02, 0, 0.2, true); }
  p.add(q, 0, 0, d); for (const x of [0, w]) { const c: V3[] = [[x, y0, 0], [x, y0, d], [x, y1, d], [x, y1, 0]]; if (x) p.quad(m, c[1], c[0], c[3], c[2], 0.92); else p.quad(m, c[0], c[1], c[2], c[3], 0.92); }
  const s = new Part(); for (const [u, v] of [[0, 0.75], [w - 0.45, w]]) s.courses(m, u, v, y0 + 0.3, y1 - 0.1, 0, 0.04, 0.46, [], 0, 0.04); p.add(s, 0, 0, d);
  p.box(m, 0, w, y1 - 0.02, y1, 0, d, true); p.box(trim, -0.12, w + 0.12, y1, y1 + 0.14, 0, d + 0.14, true); p.quad('metal#5f6263', [-0.12, y1 + 0.14, d + 0.14], [w + 0.12, y1 + 0.14, d + 0.14], [w + 0.12, y1 + 0.42, 0], [-0.12, y1 + 0.42, 0]);
  for (const [x, u] of [[0.32, 0.62], [w - 0.28, 0.5]]) { bracket(p, '#aaa598', x, y0 - 0.55, y0 + 0.02, 0, d * 0.95, u); p.box(trim, x - u / 2 - 0.05, x + u / 2 + 0.05, y0 - 0.02, y0 + 0.1, 0, d + 0.05, true); }
};
/** boards of a gate laid slantwise from the middle line, over its leaves: middle, half width, spring */
export const herringbone = (half: number, spring: number, z: number, m: Mat): Draw => (p, { x0: x }) => p.detail(0.04, () => { const top = (u: number): number => spring + Math.sqrt(Math.max(0, half * half - u * u)) - 0.12; for (const s of [-1, 1]) for (let y = -0.8; y < spring + half; y += 0.24) for (let k = 0; k < 6; k++) { const [a, b] = [(k / 6) * (half - 0.08) + 0.06, ((k + 1) / 6) * (half - 0.08) + 0.02], [u, v] = [y + a * 0.9, y + b * 0.9]; if (u < 0.08 || v > top(b)) continue; p.limb(m, [x + s * a, u, z], [x + s * b, v, z], 0.022, 0.022, 3); } });
/** small pointed door in old stone */
export const oldDoor = (m: Mat, stone: Mat): Draw => (p, { x0: x }) => {
  const w = 0.42, s = 1.55, hi = 2.35, o: Pt[] = [[-w, 0.12], [w, 0.12], [w, s], [w * 0.75, s + 0.42], [0, hi], [-w * 0.75, s + 0.42], [-w, s]]; const g: Pt[] = [[-w, 0], [-w, s], [-w * 0.75, s + 0.42], [0, hi], [w * 0.75, s + 0.42], [w, s], [w, 0]];
  p.prism(m, o.map(([a, b]): Pt => [x + a, b]), 0.03, 0.06); for (let i = 0; i + 1 < g.length; i++) { const [[a, b], [c, d]] = [g[i], g[i + 1]], k = 1.55, up = 0.24; p.quad(stone, [x + a, b, 0.14], [x + a, b, 0], [x + c, d, 0], [x + c, d, 0.14], 0.75); p.quad(stone, [x + a * k, b + (b ? up * 0.8 : 0), 0.14], [x + a, b, 0.14], [x + c, d, 0.14], [x + c * k, d + (d ? up * 0.8 : 0), 0.14]); }
  p.detail(0.05, () => { for (const y of [0.5, 1.4]) p.box(IRON, x - w, x + w * 0.6, y, y + 0.05, 0.06, 0.08); }); p.ball(IRON, [x + 0.28, 1.0, 0.08], 0.035, 5);
};
/** green garland with lamps along a wall */
export const greenRope = (x0: number, x1: number, y: number, lamps: number[]): Draw => (p) => { p.detail(0.06, () => { const n = Math.round((x1 - x0) * 34); for (let k = 0; k < n; k++) { const t = chance(k, 2), x = x0 + (x1 - x0) * t, v = y - Math.abs(Math.sin(t * (x1 - x0) * 1.5)) * 0.22 + (chance(k, 5) - 0.5) * 0.16; sprig(p, ['#3e5238', '#4b6143', '#344630'][k % 3], x, v, chance(k, 7) * 6.3, 0.2, 0.09, 0.05 + chance(k, 9) * 0.16, 0.04); } }); for (const x of lamps) { p.limb(IRON, [x, y - 0.1, 0], [x, y - 0.12, 0.3], 0.016, 0.016, 4); p.lathe('glow#f0dfb4', [[0.06, y - 0.5], [0.09, y - 0.24]], x, 0.3, 6); p.lathe(IRON, [[0.11, y - 0.24], [0.02, y - 0.12]], x, 0.3, 6); p.box(IRON, x - 0.05, x + 0.05, y - 0.53, y - 0.5, 0.25, 0.35); } };

// ---------------------------------------------------------------- 14, Zum Goldenen Löwen
/** gate of wedge stones between two columns that carry a ledge */
export const columnGate = (half: number, spring: number, top: number, m: Mat): Draw => (p, { x0: x }) => {
  const r = half + 0.42, wide = half + 0.82; for (let k = 0; k < 9; k++) p.arc(m, x, spring, half, r, 0, 0.12 + (k % 2) * 0.03, (k / 9) * Math.PI + 0.012, ((k + 1) / 9) * Math.PI - 0.012, 3);
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [half, r] : [-r, -half]; for (let y = 0; y < spring - 0.05; y += 0.46) p.box(m, x + a, x + b, y + 0.012, Math.min(spring, y + 0.448), 0, 0.12); p.box(m, x + a - 0.05, x + b + 0.05, spring - 0.14, spring, 0, 0.18, true); }
  const N = 8, f = (t: number): number => spring + Math.sqrt(Math.max(0, r * r - t * t)); for (let k = 0; k < N; k++) for (const s of [-1, 1]) { const a = (k / N) * r, b = ((k + 1) / N) * r, [l, q] = s > 0 ? [a, b] : [-b, -a]; p.quad(m, [x + l, f(l), 0.05], [x + q, f(q), 0.05], [x + q, top, 0.05], [x + l, top, 0.05]); }
  for (const s of [-1, 1]) { const u = x + s * wide; p.box(m, Math.min(x + s * r, u), Math.max(x + s * r, u) + 0.0, 0, top, 0, 0.05); p.box(m, u - 0.32, u + 0.32, 0, 0.55, 0, 0.62, true); p.lathe(m, [[0.27, 0.55], [0.27, 0.65], [0.21, 0.74], [0.2, 1.6], [0.165, top - 0.32], [0.2, top - 0.3], [0.2, top - 0.24], [0.25, top - 0.12]], u, 0.31, 12); p.box(m, u - 0.27, u + 0.27, top - 0.12, top, 0, 0.58, true); }
  p.box(m, x - wide - 0.3, x + wide + 0.3, top, top + 0.18, 0, 0.34, true); p.box(m, x - wide - 0.28, x + wide + 0.28, top + 0.18, top + 0.5, 0, 0.26, true); for (const s of [-1, 1]) p.box(m, x + s * wide - 0.28, x + s * wide + 0.28, top, top + 0.52, 0, 0.6, true); p.box(m, x - wide - 0.38, x + wide + 0.38, top + 0.5, top + 0.62, 0, 0.62, true); p.box(m, x - wide - 0.48, x + wide + 0.48, top + 0.62, top + 0.74, 0, 0.74, true);
  p.box('#8e8a80', x - 0.17, x + 0.17, spring + half + 0.06, spring + half + 0.38, 0.12, 0.19); p.text('#3c3a36', '14', x, spring + half + 0.14, 0.17, 0.19, 0.004);
};
/** Our Lady under an iron parasol between scrolls on the ledge of a window */
export const parasolLady: Draw = (p, { x0: x, y }) => { const m = '#b8a47c'; p.box(m, x - 0.26, x + 0.26, y, y + 0.14, 0, 0.36, true); sitting(p, 'madonna', m, x, y + 0.14, 0.2, 0.62); p.curve(() => p.lathe(IRON, [[0.46, y + 1.34], [0.34, y + 1.5], [0.16, y + 1.62], [0, y + 1.66]], x, 0.2, 10)); p.limb(IRON, [x, y + 1.55, 0], [x, y + 1.6, 0.2], 0.018, 0.018, 4); p.detail(0.05, () => { for (const s of [-1, 1]) for (const [a, b, r] of [[0.48, 0.3, 0.13], [0.72, 0.14, 0.11], [0.95, 0.1, 0.09]]) curl(p, m, x + s * a, y + b, r, s, 0, 0.06); }); };
/** dark red front of the inn with a crown of ivy and a ball lamp: from a to b */
export const innFront = (a: number, b: number, name: string): Draw => (p) => {
  const m = 'sash#5d2229', x = (a + b) / 2, hi = 2.75, z = 0.06; for (const [u, v] of [[a, a + 0.32], [b - 0.32, b]]) { p.box(m, u, v, 0, 3.75, 0, 0.2); p.box(m, u + 0.07, v - 0.07, 0.5, 2.6, 0.2, 0.225); p.box('sash#4c1b21', u + 0.11, v - 0.11, 0.56, 2.54, 0.225, 0.23); }
  p.box('#c9c0b0', a + 0.32, b - 0.32, hi + 0.12, 3.55, 0.05, 0.16); p.text('#3f3b36', name, x, 3.12, 0.24, 0.16, 0.004); p.text('#3f3b36', 'RESTAURANT', x, 2.95, 0.1, 0.16, 0.004); p.box(m, a - 0.06, b + 0.06, 3.7, 3.86, 0, 0.34, true); p.prism(m, [[x - 0.65, 3.86], [x + 0.65, 3.86], [x + 0.5, 4.06], [x + 0.2, 4.18], [x - 0.2, 4.18], [x - 0.5, 4.06]], 0, 0.22); p.box('metal#8d9290', x - 0.7, x + 0.7, 3.86, 3.89, 0, 0.36, true);
  const [l, r] = [a + 0.32, b - 0.32], d = l + (r - l) * 0.6; p.shop('restaurant', l, d, 0.05, hi, z, { frame: m, unit: [l, r], door: true }); p.shop('restaurant', d, r, 0.85, hi, z, { frame: m, unit: [l, r] }); p.box(m, d, r, 0, 0.85, 0, 0.12); for (const u of [l + 0.04, (l + d) / 2, d, r - 0.04]) p.box(m, u - 0.05, u + 0.05, 0, hi, z, 0.17); p.box(m, l, r, hi, hi + 0.12, 0, 0.18, true); p.box(m, l, r, 2.2, 2.27, z, 0.15, true);
  p.detail(0.06, () => { const pts: Pt[] = [[a + 0.16, 0.7], [a + 0.12, 3.8], [x - 0.55, 3.95], [x, 4.3], [x + 0.55, 3.95], [b - 0.12, 3.8], [b - 0.16, 0.7]]; for (let i = 0; i + 1 < pts.length; i++) { const [[u, v], [c, e]] = [pts[i], pts[i + 1]], n = Math.round(Math.hypot(c - u, e - v) * 34); for (let k = 0; k < n; k++) { const t = chance(k, i + 3); sprig(p, ['#3d5136', '#4c6142', '#33452e'][k % 3], u + (c - u) * t + (chance(k, i + 11) - 0.5) * 0.3, v + (e - v) * t + (chance(k, i + 17) - 0.5) * 0.26, chance(k, i + 5) * 6.3, 0.19, 0.12, 0.2 + chance(k, i + 7) * 0.12, 0.04); } } }); p.curve(() => p.ball('glow#f3efe4', [x + 0.1, 4.0, 0.5], 0.2, 10)); p.limb(IRON, [x + 0.1, 4.0, 0.2], [x + 0.1, 4.0, 0.36], 0.02, 0.02, 4);
};

// ---------------------------------------------------------------- 16
/** hoods swung over a crest of scrolls with fluted brackets at the ends: [middle, foot, half width, a head in it] */
export const rococoHoods = (list: Array<[number, number, number, boolean]>, m: Mat, wall: Mat): Draw => (p) => { for (const [x, y, half, head] of list) stamp(p, `ba rococo ${m}${half}${head}`, x, y, 0, (q) => {
  const rise = 0.46, f = (t: number): number => rise * Math.pow(Math.cos((Math.min(1, Math.abs(t) / 0.72) * Math.PI) / 2), 1.6), pts = Array.from({ length: 13 }, (_, i): Pt => { const t = i / 6 - 1; return [t * half, f(t)]; });
  coping(q, m, pts, 0.07, 0, 0.22); coping(q, m, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.1, 0, 0.36, 0.06); coping(q, 'metal#77766f', pts.map(([u, v]): Pt => [u * 1.06, v]), 0.02, 0, 0.38, 0.16); q.box(wall, -half * 0.8, half * 0.8, -0.38, 0, 0, 0.03);
  for (const s of [-1, 1]) { bracket(q, m, s * half * 0.86, -0.42, 0, 0, 0.22, 0.22); q.detail(0.04, () => { for (const u of [-0.07, 0, 0.07]) q.limb(m, [s * half * 0.86 + u, -0.36, 0.06], [s * half * 0.86 + u, -0.06, 0.23], 0.022, 0.028, 4); }); curl(q, m, s * half * 0.3, rise * 0.45, 0.14, s, 0.02, 0.2); q.detail(0.06, () => { curl(q, m, s * half * 0.5, -0.14, 0.12, -s, 0.02, 0.1); curl(q, m, s * half * 0.22, -0.22, 0.1, s, 0.02, 0.1); for (const [a, b, c] of [[0.36, 0.0, 0.9], [0.62, -0.24, 0.2], [0.12, -0.3, -0.4]]) sprig(q, m, s * half * a, b, s > 0 ? c : Math.PI - c, 0.22, 0.11, 0.03, 0.05); }); }
  if (head) mask(q, m, 0, rise * 0.4, 0.06, 0.34); else palmette(q, m, 0, rise * 0.1, 0.05, 0.36, 0.4, 0.1, 5);
}); };
/** level hood with brackets and a knot of scrolls */
export const knotHoods = (list: Array<[number, number, number]>, m: Mat): Draw => (p) => { for (const [x, y, half] of list) stamp(p, `ba knot ${m}${half}`, x, y, 0, (q) => {
  const pts: Pt[] = [[-half, 0], [-half * 0.6, 0.03], [-half * 0.3, 0.12], [0, 0.16], [half * 0.3, 0.12], [half * 0.6, 0.03], [half, 0]]; coping(q, m, pts, 0.07, 0, 0.18); coping(q, m, pts.map(([u, v]): Pt => [u * 1.04, v]), 0.09, 0, 0.3, 0.06);
  for (const s of [-1, 1]) { bracket(q, m, s * half * 0.84, -0.3, 0, 0, 0.17, 0.2); q.detail(0.06, () => { curl(q, m, s * 0.17, -0.06, 0.1, s, 0.0, 0.1); curl(q, m, s * 0.36, -0.12, 0.07, -s, 0, 0.08); }); } palmette(q, m, 0, -0.24, 0.02, 0.26, 0.26, 0.06, 5);
}); };
/** gate under an arched ledge between blocks */
export const bowGate = (half: number, spring: number, m: Mat): Draw => (p, { x0: x }) => {
  const r = half + 0.34, wide = half + 0.8; p.arc(m, x, spring, half, half + 0.14, 0, 0.12, 0, Math.PI, 16); p.arc(m, x, spring, half + 0.14, r, 0, 0.2, 0, Math.PI, 16); for (const s of [-1, 1]) { const [a, b] = s > 0 ? [half, r] : [-r, -half]; p.box(m, x + a, x + b, 0.6, spring, 0, 0.14); p.box(m, x + a - 0.06, x + b + 0.06, spring - 0.18, spring, 0, 0.26, true); p.box(m, x + a - 0.08, x + b + 0.08, 0, 0.6, 0, 0.3, true); const u = x + s * (wide - 0.18); for (let y = 0.62; y < spring + half + 0.2; y += 0.4) p.box(m, u - 0.26, u + 0.26, y + 0.02, y + 0.38, 0, 0.1); p.box(m, u - 0.32, u + 0.32, 0, 0.6, 0, 0.2, true); }
  p.prism(m, [[x - 0.17, spring + half - 0.05], [x + 0.17, spring + half - 0.05], [x + 0.26, spring + r + 0.22], [x - 0.26, spring + r + 0.22]], 0, 0.3); const y = spring + half + 0.42, pts = Array.from({ length: 15 }, (_, i): Pt => { const t = i / 7 - 1, a = Math.abs(t); return [x + t * (wide + 0.12), y + (a > 0.78 ? 0 : 0.62 * Math.pow(Math.cos((a / 0.78) * (Math.PI / 2)), 0.8))]; }); p.prism(m, [[x - wide, y - 0.3], [x + wide, y - 0.3], ...[...pts].reverse().map(([u, v]): Pt => [x + (u - x) * 0.97, v + 0.02])], 0, 0.1); coping(p, m, pts, 0.12, 0, 0.28); coping(p, m, pts, 0.1, 0, 0.42, 0.1); coping(p, 'metal#8d9192', pts, 0.03, 0, 0.45, 0.2);
  p.box('#d9d6cc', x - 0.16, x + 0.16, spring + 0.2, spring + 0.5, -0.12, -0.07); p.text('#3a3a38', '16', x, spring + 0.28, 0.16, -0.07, 0.004);
};
/** small plates of clubs beside a door: middle, first height */
/** end wall of the Touring Club towards the square: badge and name painted on the pale blue field, `x0` where the wall leaves its neighbour */
export const clubWall = (x0: number, m: Mat, field: Mat): Draw => (p) => {
  const cx = x0 + 3.05, cy = 8.5, PAINT = '#5f7892'; for (const [r, c, z] of [[0.66, '#a99a62', 0.012], [0.6, '#5b7180', 0.018], [0.44, '#c3c0a8', 0.024]] as Array<[number, Mat, number]>) p.arc(c, cx, cy, 0, r, z - 0.004, z, 0, Math.PI * 2, 24);
  shape(p, '#5a7c96', [[cx - 0.3, cy + 0.3], [cx - 0.3, cy - 0.08], [cx, cy - 0.38], [cx + 0.3, cy - 0.08], [cx + 0.3, cy + 0.3]], 0.03); shape(p, '#dcdeda', [[cx - 0.27, cy - 0.12], [cx, cy - 0.35], [cx + 0.27, cy - 0.12], [cx + 0.16, cy + 0.02], [cx + 0.08, cy - 0.04], [cx - 0.03, cy + 0.14], [cx - 0.14, cy - 0.02]], 0.036);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; p.box('#b9ab72', cx + Math.cos(a) * 0.52 - 0.022, cx + Math.cos(a) * 0.52 + 0.022, cy + Math.sin(a) * 0.52 - 0.03, cy + Math.sin(a) * 0.52 + 0.03, 0.02, 0.026); }
  blackletter(p, PAINT, 'Oesterreichischer', x0 + 0.78, x0 + 5.4, 7.0, 0.33, 0.012); blackletter(p, PAINT, 'Touristenklub', x0 + 1.2, x0 + 4.95, 6.38, 0.33, 0.012);
  p.box(m, x0 + 0.6, x0 + 5.57, 10.82, 10.9, 0, 0.08, true); p.box(m, x0 + 0.6, x0 + 5.57, 10.9, 11.0, 0, 0.15, true); p.box(field, x0 + 0.6, x0 + 5.57, 2.95, 3.95, 0, 0.06);
  const GREY = 'metal#7b8791'; p.box(GREY, x0 + 0.55, x0 + 5.6, 2.66, 2.74, 0, 0.3, true); for (const x of [0.6, 2.18, 3.86, 5.5]) p.box(GREY, x0 + x - 0.07, x0 + x + 0.07, 1.1, 2.66, -0.08, 0.07); for (const y of [1.08, 2.56]) p.box(GREY, x0 + 0.53, x0 + 5.57, y, y + 0.1, -0.08, 0.07);
};
export const clubPlates = (xs: number[]): Draw => (p) => { for (const [j, x] of xs.entries()) (['#c5a548', '#d4d6d2', '#c9d3da', '#d9d2cf'] as Mat[]).forEach((m, i) => { const y = 1.15 + i * 0.36; p.box(m, x - 0.2, x + 0.2, y, y + 0.32, 0.1, 0.12); for (let k = 0; k < 3; k++) p.box((j + i) % 3 === 0 ? '#a5423a' : '#4c5a5c', x - 0.15, x + 0.12 - k * 0.06, y + 0.22 - k * 0.08, y + 0.26 - k * 0.08, 0.12, 0.123); }); };

// ---------------------------------------------------------------- 7
/** the ledge over the gate rises in an arch: middle at x0, half width, height of the ledge, rise */
export const risenLedge = (half: number, y: number, rise: number, m: Mat): Draw => (p, { x0: x }) => { const n = 16, pts = Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1, a = Math.abs(t); return [x + t * half, y + (a > 0.8 ? 0 : rise * Math.sqrt(1 - (a / 0.8) ** 2))]; }); coping(p, m, pts, 0.13, 0, 0.24); coping(p, m, pts, 0.1, 0, 0.36, 0.12); coping(p, 'metal#77797a', pts, 0.02, 0, 0.38, 0.22); for (let i = 0; i < n; i++) { const [[a, u], [b, v]] = [pts[i], pts[i + 1]]; if (u > y || v > y) p.quad(m, [a, y - 0.02, 0.06], [b, y - 0.02, 0.06], [b, v, 0.06], [a, u, 0.06]); } };
/** planks with rows of nails and a small arched door in a gate: half width, spring */
export const plankGate = (half: number, spring: number, z: number, m: Mat, dark: Mat): Draw => (p, { x0: x }) => {
  const top = (u: number): number => spring + Math.sqrt(Math.max(0, half * half - u * u)); p.detail(0.03, () => { for (let k = 1; k < 9; k++) { const u = -half + (k * half * 2) / 9; p.box(dark, x + u - 0.012, x + u + 0.012, 0.05, top(u) - 0.05, z, z + 0.012); } for (let k = 0; k < 40; k++) { const u = -half + ((k % 8) + 0.5) * (half / 4), y = 0.5 + Math.floor(k / 8) * 0.62; if (y < top(u) - 0.1) p.ball(IRON, [x + u, y, z + 0.02], 0.03, 4); } });
  const w = 0.42, c = x + 0.28; p.box(dark, c - w, c + w, 0.1, 1.55, z + 0.01, z + 0.03); p.arc(dark, c, 1.55, 0, w, z + 0.01, z + 0.03, 0, Math.PI, 12); p.arc(m, c, 1.55, w, w + 0.09, z, z + 0.08, 0, Math.PI, 12); for (const s of [-1, 1]) p.box(m, c + s * (w + 0.045) - 0.045, c + s * (w + 0.045) + 0.045, 0.1, 1.55, z, z + 0.08); p.box(m, x - 0.04, x + 0.04, 2.0, spring + half - 0.05, z, z + 0.08);
};

// ---------------------------------------------------------------- 9
/** niche of a saint in a frame of black scrollwork, and the scrolls on the double window beside it: both stand between y0 and y1 */
export const oldNiche: Draw = (p, { x0: x, y }) => {
  const m = '#56504a'; p.box('#5d5851', x - 0.42, x + 0.42, y, y + 1.55, 0, 0.05); p.arc('#5d5851', x, y + 1.55, 0, 0.42, 0, 0.05, 0, Math.PI, 12); p.flat('#a7aeb0', x - 0.28, x + 0.28, y + 0.14, y + 1.5, 0.055); p.arc('#a7aeb0', x, y + 1.5, 0, 0.28, 0.04, 0.056, 0, Math.PI, 10); sitting(p, 'madonna', '#8d8778', x, y + 0.2, 0.0, 0.55);
  for (const s of [-1, 1]) p.box(m, x + s * 0.36 - 0.05, x + s * 0.36 + 0.05, y, y + 1.55, 0.05, 0.13); p.arc(m, x, y + 1.55, 0.31, 0.41, 0.05, 0.13, 0, Math.PI, 12); p.box(m, x - 0.5, x + 0.5, y - 0.1, y + 0.04, 0, 0.2, true); mask(p, m, x, y + 2.05, 0.05, 0.3);
  p.detail(0.05, () => { for (const s of [-1, 1]) { for (const [v, r] of [[0.15, 0.13], [0.55, 0.1], [0.95, 0.12], [1.35, 0.1], [1.72, 0.12]]) curl(p, m, x + s * 0.5, y + v, r, s, 0, 0.1); curl(p, m, x + s * 0.2, y - 0.26, 0.12, s, 0, 0.1); } });
};
/** broken crest of scrolls over a ledge, long scrolls down both sides: half width, foot of the crest, sill */
export const blackCrest = (half: number, y0: number, sill: number): Draw => (p, { x0: x }) => {
  const m = '#57514a'; for (const s of [-1, 1]) { curl(p, m, x + s * half * 0.86, y0 + 0.2, 0.2, s, 0, 0.22); p.limb(m, [x + s * half * 0.8, y0 + 0.34, 0.1], [x + s * half * 0.3, y0 + 0.12, 0.1], 0.08, 0.06, 5); curl(p, m, x + s * half * 0.26, y0 + 0.2, 0.13, -s, 0, 0.16); }
  p.ball(m, [x, y0 + 0.24, 0.08], [0.16, 0.24, 0.1], 7); leaf(p, m, [x, y0 + 0.4], [x, y0 + 0.72], 0.2, 0.04, 0.08);
  p.detail(0.06, () => { const u = x + half + 0.2; curl(p, m, u, y0 - 0.75, 0.13, 1, 0, 0.12); curl(p, m, u + 0.1, sill + 0.24, 0.2, 1, 0, 0.14); for (let i = 0; i < 6; i++) { const f = (t: number): V3 => [u - 0.06 + t * t * 0.14, y0 - 0.85 + (sill + 0.44 - y0 + 0.85) * t, 0.06]; p.limb(m, f(i / 6), f((i + 1) / 6), 0.05, 0.05, 5); } });
};

// ---------------------------------------------------------------- 18
/** tall cartouches: an oval in scrolls, ribbons under it: [middle, head] */
export const cartouches = (xs: number[], y: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `ba cart ${m}`, x, y, 0, (q) => { q.box(m, -0.42, 0.42, -0.14, 0, 0, 0.16, true); q.box(m, -0.3, 0.3, -0.5, -0.14, 0, 0.08); q.arc(m, 0, -1.05, 0.26, 0.4, 0, 0.13, 0, Math.PI * 2, 14); q.curve(() => q.ball(m, [0, -1.05, 0.02], [0.24, 0.3, 0.1], 9)); for (const s of [-1, 1]) { curl(q, m, s * 0.36, -0.62, 0.13, s, 0, 0.14); curl(q, m, s * 0.3, -1.5, 0.12, -s, 0, 0.12); } q.prism(m, [[0, -2.15], [0.2, -1.7], [0.12, -1.4], [-0.12, -1.4], [-0.2, -1.7]], 0, 0.09); q.detail(0.05, () => { for (let k = 0; k < 5; k++) q.ball(m, [0, -1.55 - k * 0.12, 0.1], [0.07 - k * 0.008, 0.06, 0.04], 5); }); }); };
/** upright fields of tendrils: [middle, width, foot, head] */
export const tendrilFields = (list: Array<[number, number, number, number]>, m: Mat, ground: Mat): Draw => (p) => { for (const [x, w, a, b] of list) { p.box(ground, x - w / 2, x + w / 2, a, b, 0, 0.015); const q = new Part(); tendril(q, m, 0.05, b - a - 0.05, 0, w * 0.8, 0); p.detail(0.06, () => { for (let k = 0; k < Math.round((b - a) / 0.3); k++) { const y = a + 0.2 + k * 0.3, s = k % 2 ? 1 : -1; curl(p, m, x + s * w * 0.18, y, w * 0.2, s, 0.015, 0.09); sprig(p, m, x - s * w * 0.12, y, s > 0 ? 2.6 : 0.5, w * 0.4, w * 0.22, 0.02, 0.06); sprig(p, m, x - s * w * 0.1, y + 0.12, s > 0 ? 3.6 : -0.4, w * 0.34, w * 0.2, 0.02, 0.06); } }); } };
/** door of the inn between flat posts under a gable; and the house door under a round hood with iron tendrils in its glass */
export const inigoDoor: Draw = (p, { x0: x }) => { const m = '#d6d4cc'; for (const s of [-1, 1]) p.box(m, x + s * 0.86 - 0.2, x + s * 0.86 + 0.2, 0, 2.55, 0, 0.14); p.box(m, x - 1.1, x + 1.1, 2.55, 3.35, 0, 0.2); p.box('#c9c6ba', x - 0.98, x + 0.98, 2.62, 3.28, 0.2, 0.24); p.text('#b57a2e', 'INIGO', x, 2.86, 0.32, 0.24, 0.012, 6.4, true); p.prism(m, [[x - 1.25, 3.35], [x + 1.25, 3.35], [x, 3.95]], 0, 0.16); coping(p, m, [[x - 1.3, 3.35], [x, 3.98], [x + 1.3, 3.35]], 0.12, 0, 0.32); p.box(m, x - 1.28, x + 1.28, 3.33, 3.43, 0, 0.3, true); };
export const ironDoor = (half: number, hi: number): Draw => (p, { x0: x }) => {
  const m = '#c2bdb1', top = hi + 0.55; for (const s of [-1, 1]) { p.box(m, x + s * (half + 0.26) - 0.26, x + s * (half + 0.26) + 0.26, 0, hi, 0, 0.16); bracket(p, m, x + s * (half + 0.3), hi - 0.1, top, 0, 0.42, 0.24); } p.box(m, x - half - 0.52, x + half + 0.52, hi, top, 0, 0.14); p.box(m, x - half - 0.72, x + half + 0.72, top, top + 0.16, 0, 0.56, true); const R = (half + 0.72) * 1.12, c = top + 0.16 + 0.62 - R; const a = Math.acos(Math.min(1, (half + 0.72) / R)); p.prism(m, Array.from({ length: 13 }, (_, i): Pt => { const t = a + ((Math.PI - 2 * a) * i) / 12; return [x + Math.cos(t) * (R - 0.02), c + Math.sin(t) * (R - 0.02)]; }), 0, 0.12); p.arc(m, x, c, R, R + 0.14, 0, 0.5, a, Math.PI - a, 14);
  p.detail(0.03, () => { const z = -0.14; for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const b = 0.06 + k * 0.13; for (let i = 0; i < 7; i++) { const f = (t: number): V3 => [x + s * (0.04 + Math.sin(t * 1.5) * b * 1.05), 0.25 + t * (hi - 0.5) * (1 - k * 0.11), z]; p.limb(IRON, f(i / 7), f((i + 1) / 7), 0.014, 0.012, 3); } curl(p, IRON, x + s * (0.02 + b * 0.95), 0.25 + (hi - 0.5) * (1 - k * 0.11), 0.07, s, z - 0.01, z + 0.012); } }); p.box('#2c4275', x - 0.2, x + 0.2, hi + 0.12, hi + 0.42, 0.14, 0.18); p.text('#dedfe0', '18', x, hi + 0.19, 0.17, 0.18, 0.004);
};

// ---------------------------------------------------------------- 22
/** round hoods over the small upper windows joined by a moulding that swings from one to the next: axes, foot, half width */
export const wavingLedge = (xs: number[], x0: number, x1: number, y: number, half: number, m: Mat): Draw => (p) => { const pts: Pt[] = [[x0, y]]; for (const x of xs) for (let i = 0; i <= 8; i++) { const t = i / 4 - 1; pts.push([x + t * half, y + 0.55 * Math.cos((t * Math.PI) / 2)]); } pts.push([x1, y]); coping(p, m, pts, 0.1, 0, 0.16); coping(p, m, pts, 0.08, 0, 0.26, 0.09); };
/** wrought sign of three wreaths on a long bar over the letters of the inn */
export const innBar = (x0: number, x1: number, y: number): Draw => (p) => { p.box(IRON, x0, x1, y, y + 0.05, 0.3, 0.35); for (const x of [x0, x1]) p.limb(IRON, [x, y + 0.02, 0], [x, y + 0.02, 0.33], 0.02, 0.02, 4); p.detail(0.05, () => { for (let k = 0; k < 3; k++) { const x = x0 + ((x1 - x0) * (k + 0.5)) / 3; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; sprig(p, IRON, x + Math.cos(a) * 0.26, y + 0.42 + Math.sin(a) * 0.26, a + 1.9, 0.2, 0.1, 0.32, 0.03); } p.arc(IRON, x, y + 0.42, 0.23, 0.28, 0.31, 0.34, 0, Math.PI * 2, 14); p.ball('metal#a8863c', [x, y + 0.42, 0.33], [0.1, 0.1, 0.04], 6); for (const s of [-1, 1]) curl(p, IRON, x + s * 0.5, y + 0.16, 0.12, s, 0.31, 0.34); } }); p.text(IRON, 'GASTSTÄTTE PFUDL', (x0 + x1) / 2, y - 0.5, 0.36, 0.32, 0.03, 6.4, true); };
/** lanterns with glass on the wall beside the windows */
export const wallLanterns = (xs: number[], y: number): Draw => (p) => { for (const x of xs) { p.box(IRON, x - 0.03, x + 0.03, y - 0.1, y + 0.3, 0, 0.04); p.limb(IRON, [x, y + 0.24, 0], [x, y + 0.28, 0.24], 0.016, 0.016, 4); p.lathe('glow#f1e3bd', [[0.07, y - 0.22], [0.11, y + 0.1]], x, 0.24, 6); p.lathe(IRON, [[0.14, y + 0.1], [0.05, y + 0.24], [0, y + 0.3]], x, 0.24, 6); p.lathe(IRON, [[0, y - 0.28], [0.08, y - 0.22]], x, 0.24, 6); } };
