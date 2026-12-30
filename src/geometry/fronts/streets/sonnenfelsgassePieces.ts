import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { leaf, mask, palmette, shape, stroke, vase } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { tendril } from '../../landmarks/arkaden/kit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, curl, IRON, sprig, type Draw, type Pt } from './laneKit';
import { coping, stoneBow } from './lugeckPieces';
import { sitting } from './stephansplatzFigures';

/** Things that only houses in Sonnenfelsgasse have. They stand on the plane z = 0 of their front, x in metres from its left end. */

// ---------------------------------------------------------------- 3
/** height of a swung hood over its ends at t from -1 to 1 */
const swell = (t: number, rise: number): number => rise * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(t) / 0.82)));
/** heavy hoods that swing up over a carved field with a head: [middle, half width, foot, rise] */
export const swungHoods = (list: Array<[number, number, number, number]>, m: Mat, field: Mat): Draw => (p) => {
  for (const [x, half, y, rise] of list) stamp(p, `so hood ${m}${half}${rise}`, x, y, 0, (q) => {
    const n = 14, pts = Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1; return [t * half, swell(t, rise)]; }), low = 0.42;
    shape(q, field, [[-half * 0.86, -low], [half * 0.86, -low], ...[...pts].reverse().filter(([u]) => Math.abs(u) <= half * 0.87).map(([u, v]): Pt => [u, v + 0.02])], 0.07);
    for (const s of [-1, 1]) q.box(field, s * half * 0.86 - 0.02, s * half * 0.86 + 0.02, -low, 0, 0, 0.07);
    coping(q, m, pts, 0.09, 0, 0.2); coping(q, m, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.1, 0, 0.36, 0.08); coping(q, 'metal#6f6d66', pts.map(([u, v]): Pt => [u * 1.07, v]), 0.025, 0, 0.39, 0.18);
    mask(q, m, 0, rise * 0.42, 0.08, 0.36);
    q.detail(0.08, () => { for (const s of [-1, 1]) { curl(q, m, s * half * 0.34, rise * 0.3 - 0.04, 0.13, s, 0.06, 0.16); curl(q, m, s * half * 0.62, -0.1, 0.12, -s, 0.06, 0.16); stroke(q, m, [[s * 0.16, rise * 0.1], [s * half * 0.3, -0.16], [s * half * 0.5, -0.22], [s * half * 0.74, -0.24]], 0.05, 0.1); for (const [a, b] of [[0.24, -0.1], [0.45, 0.06], [0.52, -0.3], [0.76, -0.16]]) sprig(q, m, s * half * a, b, s > 0 ? 0.5 + a : Math.PI - 0.5 - a, 0.2, 0.12, 0.07, 0.05); curl(q, m, s * half * 0.93, -0.2, 0.1, s, 0, 0.2); } palmette(q, m, 0, -0.36, 0.07, 0.4, 0.22, 0.05, 5); });
  });
};
/** flat strips with bands of carved strapwork and long drooping capitals; lower ones y0 to y1, upper ones y2 to y3 */
export const strapStrips = (xs: number[], [y0, y1, y2, y3]: [number, number, number, number], w: number, m: Mat, dark: Mat): Draw => (p) => { for (const x of xs) {
  for (const [a, b, carved] of [[y0, y1, true], [y2, y3, false]] as Array<[number, number, boolean]>) stamp(p, `so strip ${m}${a}${b}${w}`, x, a, 0, (q) => {
    const h = b - a, cap = 1.25, r = w / 2; q.box(m, -r - 0.05, r + 0.05, 0, 0.42, 0, 0.13, true); q.box(m, -r, r, 0.42, h, 0, 0.09); q.box(m, -r - 0.08, r + 0.08, h, h + 0.22, 0, 0.2, true); q.box(m, -r - 0.02, r + 0.02, h + 0.22, h + 0.55, 0, 0.12, true);
    // capital: two scrolls, under them a tongue of leaves
    for (const s of [-1, 1]) { curl(q, dark, s * r * 0.72, h - 0.17, 0.16, s, 0.09, 0.27); bracket(q, dark, s * r * 0.5, h - cap, h - 0.12, 0.09, 0.15, 0.1); } q.box(dark, -r * 0.8, r * 0.8, h - 0.12, h - 0.02, 0.09, 0.25);
    q.detail(0.06, () => { for (let k = 0; k < 4; k++) for (const s of [-1, 1]) leaf(q, dark, [0, h - 0.3 - k * 0.22], [s * r * 0.5, h - 0.5 - k * 0.22], 0.12, 0.1, 0.06, 0, true); leaf(q, dark, [0, h - 1.1], [0, h - cap - 0.22], 0.18, 0.1, 0.06, 0, true); });
    if (carved) q.detail(0.05, () => { const top = h - cap - 0.35, foot = 0.95, step = 0.46, k = Math.floor((top - foot) / step); q.box(dark, -r * 0.62, r * 0.62, foot - 0.1, top + 0.1, 0.09, 0.1); for (let i = 0; i < k; i++) { const u = foot + i * step, g = r * 0.42; for (const s of [-1, 1]) stroke(q, m, [[0, u], [s * g, u + step * 0.3], [s * g * 0.6, u + step * 0.62], [0, u + step]], 0.05, 0.125, 2); if (i % 2) q.ball(m, [0, u + step * 0.5, 0.11], [0.06, 0.08, 0.03], 5); } for (let i = 0; i < 4; i++) q.ball(dark, [0, foot - 0.16 - i * 0.09, 0.1], [0.05 - i * 0.008, 0.05, 0.03], 5); });
  });
} };
/** Our Lady on clouds with children, over the double window */
export const cloudLady: Draw = (p, { x0: x, y }) => {
  const m = '#776d5d', q = new Part();
  for (const s of [-1, 1]) { const pts = Array.from({ length: 6 }, (_, i): Pt => { const t = i / 5; return [s * (0.5 + t * 1.02), 1.02 - t * t * 0.62 + Math.sin(t * Math.PI) * 0.12]; }); coping(q, m, s > 0 ? pts : [...pts].reverse(), 0.17, 0, 0.42); curl(q, m, s * 0.52, 1.12, 0.17, -s, 0, 0.4); }
  q.curve(() => { for (let k = 0; k < 15; k++) { const a = (chance(k) - 0.5) * 1.7, b = 0.06 + chance(k, 3) * 0.62 - Math.abs(a) * 0.1; q.ball(m, [a, b, 0.12], [0.2 + chance(k, 5) * 0.1, 0.13, 0.17], 6); } q.lathe(m, [[0, -0.62], [0.1, -0.5], [0.2, -0.32], [0.3, -0.05], [0.32, 0.06]], 0, 0.05, 9); });
  sitting(q, 'madonna', m, 0.05, 0.42, 0.24, 0.92); sitting(q, 'child', m, -0.86, 0.42, 0.28, 0.72, 0.3); sitting(q, 'childTurned', m, 0.86, 0.4, 0.28, 0.72, -0.3);
  q.detail(0.08, () => { for (const s of [-1, 1]) for (let k = 0; k < 5; k++) sprig(q, m, s * (1.0 + k * 0.1), 0.5 - k * 0.12, s > 0 ? -0.7 : Math.PI + 0.7, 0.26, 0.13, 0.04, 0.08); }); p.add(q, x, y, 0);
};
/** door of the cellar between two flat piers with carved heads, under its board */
export const cellarDoor = (m: Mat, dark: Mat): Draw => (p, { x0: x }) => {
  for (const s of [-1, 1]) { const u = x + s * 1.42; p.box(m, u - 0.32, u + 0.32, 0, 0.75, 0, 0.2, true); p.box(m, u - 0.27, u + 0.27, 0.75, 3.55, 0, 0.14); p.box(m, u - 0.17, u + 0.17, 1.0, 3.3, 0.14, 0.165); p.box(m, u - 0.34, u + 0.34, 3.55, 3.68, 0, 0.2, true); p.box(m, u - 0.32, u + 0.32, 3.68, 4.42, 0, 0.17, true); p.detail(0.06, () => { palmette(p, dark, u, 3.78, 0.17, 0.46, 0.5, 0.06, 5); for (const r of [-1, 1]) curl(p, dark, u + r * 0.2, 4.24, 0.1, r, 0.16, 0.25); }); }
  p.box('#b98f3f', x - 1.05, x + 1.05, 3.5, 4.36, 0.02, 0.09); p.box('#8b6a30', x - 1.0, x + 1.0, 3.55, 4.31, 0.09, 0.095); p.box('#c0964a', x - 0.96, x + 0.96, 3.59, 4.27, 0.095, 0.1); p.text('#5d2f26', 'STADTHEURIGER', x, 3.82, 0.24, 0.1, 0.03, 6.4, true);
};
/** wrought arm with a white board curved at its foot, the name on both sides; stands out from the wall */
export const cellarSign: Draw = (p, { x0: x, y }) => {
  p.limb(IRON, [x, y - 1.2, 0.03], [x, y - 1.0, 0.95], 0.022, 0.02, 5); p.limb(IRON, [x, y + 0.42, 0], [x, y + 0.46, 1.55], 0.022, 0.02, 5); const face = new Part();
  const o: Pt[] = [[-0.62, -0.42], [-0.3, -0.36], [0, -0.34], [0.3, -0.36], [0.62, -0.42], [0.62, 0.26], [0.34, 0.4], [0, 0.46], [-0.34, 0.4], [-0.62, 0.26]];
  shape(face, '#26272a', o.map(([a, b]): Pt => [a * 1.06, b * 1.09]), 0.035); shape(face, '#d8d6cf', o, 0.04); face.text('#26272a', 'ZWOELF', 0, 0.16, 0.13, 0.042, 0.004, 6.4, true); face.text('#26272a', 'APOSTELKELLER', 0, -0.17, 0.2, 0.042, 0.004, 6.4, true);
  for (const s of [-1, 1]) p.add(face, x, y, 0.85, (s * Math.PI) / 2);
  p.detail(0.05, () => { const q = new Part(); for (const s of [-1, 1]) { curl(q, IRON, s * 0.32, -0.62, 0.15, s, -0.015, 0.015); curl(q, IRON, s * 0.14, -0.88, 0.1, -s, -0.015, 0.015); curl(q, IRON, s * 0.13, 0.62, 0.11, s, -0.015, 0.015); } for (const a of [0.9, Math.PI / 2, Math.PI - 0.9]) sprig(q, IRON, 0, 0.62, a, 0.3, 0.09, 0, 0.02); p.add(q, x, y, 0.85, Math.PI / 2); });
  p.curve(() => { for (const [a, b] of [[-0.62, 0.8], [-0.7, 0.92], [-0.58, 0.95], [-0.76, 0.84]]) p.ball('metal#b3934a', [x, y + a, b], 0.07, 5); });
};
/** letters of a lit name over the ledge, red cheeks behind white faces */
export const cellarName = (x0: number, x1: number): Draw => (p, { y }) => { const s = 'ZWOELF-APOSTELKELLER', n = s.length; [...s].forEach((c, i) => { const x = x0 + ((x1 - x0) * i) / (n - 1), h = i === 0 || i === 7 ? 0.62 : 0.46; p.text('#7a3a30', c, x, y, h, 0.2, 0.1, 6.4, true); p.text('#dcd9d0', c, x, y, h, 0.302, 0.012, 6.4, true); }); p.box(IRON, x0 - 0.2, x1 + 0.2, y - 0.07, y - 0.03, 0.12, 0.26, true); };

// ---------------------------------------------------------------- 5
/** framed fields with a palmette between tendrils; a round one with a wreath: [middle, y, width, height, round] */
export const vineFields = (list: Array<[number, number, number, number, boolean]>, m: Mat, dark: Mat): Draw => (p) => { for (const [x, y, w, h, round] of list) {
  for (const [a, b, c, d] of [[-w / 2, w / 2, -h / 2, -h / 2 + 0.07], [-w / 2, w / 2, h / 2 - 0.07, h / 2], [-w / 2, -w / 2 + 0.07, -h / 2, h / 2], [w / 2 - 0.07, w / 2, -h / 2, h / 2]]) p.box(m, x + a, x + b, y + c, y + d, 0, 0.05, true);
  p.detail(0.07, () => { if (round) { p.arc(dark, x, y, h * 0.2, h * 0.31, 0.01, 0.08, 0, Math.PI * 2, 14); mask(p, dark, x, y, 0.01, h * 0.34); for (const s of [-1, 1]) for (const t of [-1, 1]) p.ball(dark, [x + s * w * 0.36, y + t * h * 0.24, 0.01], [0.06, 0.06, 0.05], 5); } else { palmette(p, dark, x, y - h * 0.26, 0.01, h * 0.6, h * 0.56, 0.06, 7); for (const s of [-1, 1]) { const a = x + s * h * 0.22, b = x + s * w * 0.41; tendril(p, dark, Math.min(a, b), Math.max(a, b), y, h * 0.42, 0.012); } } });
} };

// ---------------------------------------------------------------- 11
/** scrolls that rise to a palmette over a ledge: [middle, foot, half width, height] */
export const scrollCrests = (list: Array<[number, number, number, number]>, m: Mat): Draw => (p) => { for (const [x, y, w, h] of list) stamp(p, `so crest ${m}${w}${h}`, x, y, 0, (q) => {
  q.prism(m, [[-w, 0], [w, 0], [w * 0.62, h * 0.22], [w * 0.34, h * 0.62], [0, h * 0.8], [-w * 0.34, h * 0.62], [-w * 0.62, h * 0.22]], 0, 0.05);
  for (const s of [-1, 1]) { curl(q, m, s * w * 0.78, h * 0.2, h * 0.2, s, 0.03, 0.14); curl(q, m, s * w * 0.34, h * 0.58, h * 0.17, -s, 0.03, 0.15); q.limb(m, [s * w * 0.68, h * 0.34, 0.09], [s * w * 0.4, h * 0.42, 0.11], h * 0.07, h * 0.06, 5); q.limb(m, [s * w * 0.4, h * 0.42, 0.11], [s * w * 0.12, h * 0.16, 0.11], h * 0.06, h * 0.05, 5); }
  shield(q, m, 0, h * 0.32, 0.05, h * 0.42, h * 0.5); q.detail(0.08, () => { palmette(q, m, 0, h * 0.66, 0.06, h * 0.62, h * 0.4, 0.08, 7); for (const s of [-1, 1]) for (const [a, b, c] of [[0.52, 0.24, 1.0], [0.24, 0.72, 0.9], [0.86, 0.32, 0.4]]) sprig(q, m, s * w * a, h * b, s > 0 ? c : Math.PI - c, h * 0.3, h * 0.16, 0.05, 0.05); });
}); };
/** strings of flowers hanging beside a window */
export const flowerDrops = (xs: number[], y0: number, y1: number, m: Mat): Draw => (p) => { for (const x of xs) { curl(p, m, x, y1 - 0.12, 0.15, 1, 0, 0.12); p.detail(0.06, () => { const n = Math.round((y1 - y0 - 0.3) / 0.15); for (let k = 0; k < n; k++) p.ball(m, [x + (k % 2 ? 0.03 : -0.03), y1 - 0.36 - k * 0.15, 0.03], [0.085, 0.085, 0.06], 5); }); } };
/** ivy that falls over an edge: a mass of small leaves round points of a line */
const ivy = (p: Part, x0: number, x1: number, y: number, long: number, z: (x: number) => number, n: number): void => { const ms = ['#46543a', '#53633f', '#3b4833', '#5f6d48']; for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * chance(k, 2), t = chance(k, 7), hang = long * (0.55 + 0.45 * Math.sin(chance(Math.floor(x * 4), 9) * 6)), v = y - t * t * hang; const a = -Math.PI / 2 + (chance(k, 4) - 0.5) * 2.4; sprig(p, ms[k % 4], x, v, a, 0.2, 0.19, z(x) + chance(k, 5) * 0.09, 0.05); } };
/** the stone gate under its swelling balcony with vases and ivy */
export const ivyGate = (m: Mat, half: number, spring: number, hi: number, floor: number): Draw => (p, at) => {
  const { x0: x } = at, wide = half + 0.5;
  for (const s of [-1, 1]) { const u = x + s * (half + 0.24); p.box(m, u - 0.32, u + 0.32, 0, 0.62, 0, 0.4, true); p.box(m, u - 0.24, u + 0.24, 0.62, spring + 0.1, 0, 0.24); p.box(m, u - 0.3, u + 0.3, spring + 0.1, spring + 0.24, 0, 0.32, true); p.detail(0.05, () => { for (let k = 0; k < 9; k++) p.ball(m, [u, 1.0 + k * 0.19, 0.24], [0.1 - (k % 3) * 0.02, 0.1, 0.05], 5); }); curl(p, m, u, spring + 0.0, 0.17, s, 0.22, 0.34); }
  p.arc(m, x, hi - half * 1.25, half * 1.25, half * 1.25 + 0.3, 0, 0.2, 0.64, Math.PI - 0.64, 12);
  for (const s of [-1, 1]) { const n = 5; for (let k = 0; k < n; k++) { const f = (t: number): number => hi - half * 1.25 + Math.sqrt(Math.max(0, (half * 1.25 + 0.28) ** 2 - t * t)), a = (k / n) * wide, b = ((k + 1) / n) * wide, [l, r] = s > 0 ? [a, b] : [-b, -a]; p.quad(m, [x + l, Math.min(f(l), floor - 0.5), 0.14], [x + r, Math.min(f(r), floor - 0.5), 0.14], [x + r, floor - 0.3, 0.14], [x + l, floor - 0.3, 0.14]); } curl(p, m, x + s * half * 0.72, floor - 0.62, 0.24, s, 0.14, 0.5); }
  p.prism(m, [[x - 0.2, hi], [x + 0.2, hi], [x + 0.3, floor - 0.35], [x - 0.3, floor - 0.35]], 0, 0.42);
  stoneBow(half + 0.35, 0.95, m)(p, { ...at, y: floor }); for (const s of [-1, 1]) vase(p, m, x + s * (half + 0.42), floor + 1.0, 0.22, 0.78);
  const out = (u: number): number => 0.95 * Math.sqrt(Math.max(0, 1 - ((u - x) / (half + 0.35)) ** 2)) + 0.06; p.detail(0.07, () => { ivy(p, x - half - 0.15, x - 0.3, floor + 1.08, 1.25, out, 190); ivy(p, x + 0.35, x + half + 0.15, floor + 1.08, 1.3, out, 190); });
};

// ---------------------------------------------------------------- 15
/** round gate of wedge stones: lion on the keystone, tendrils in the corners, broken gable with a pine cone between two stars */
export const lionGate = (half: number, spring: number, m: Mat, dark: Mat): Draw => (p, { x0: x }) => {
  const r1 = half + 0.44, top = spring + r1 + 0.12, wide = r1 + 0.14, n = 9;
  for (let k = 0; k < n; k++) { const [a, b] = [(k / n) * Math.PI + 0.012, ((k + 1) / n) * Math.PI - 0.012]; p.arc(m, x, spring, half, r1, 0, 0.15, a, b, 3); }
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [half, r1] : [-r1, -half]; for (let y = 0.5; y < spring - 0.1; y += 0.58) p.box(m, x + a, x + b, y, Math.min(y + 0.56, spring - 0.02), 0, 0.15); p.box(m, x + a - (s > 0 ? 0 : 0.1), x + b + (s > 0 ? 0.1 : 0), 0, 0.5, 0, 0.24, true); p.curve(() => p.lathe(m, [[0.27, 0], [0.23, 0.35], [0.13, 0.55], [0, 0.62]], x + s * (half + 0.36), 0.32, 8)); }
  // corners over the arch
  const N = 7; for (const s of [-1, 1]) for (let k = 0; k < N; k++) { const a = (k / N) * r1, b = ((k + 1) / N) * r1, f = (t: number): number => spring + Math.sqrt(Math.max(0, r1 * r1 - t * t)), [l, r] = s > 0 ? [a, b] : [-b, -a]; p.quad(m, [x + l, f(l), 0.06], [x + r, f(r), 0.06], [x + r, top, 0.06], [x + l, top, 0.06]); }
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [r1, wide] : [-wide, -r1]; p.box(m, x + a, x + b, spring, top, 0, 0.12); p.detail(0.05, () => { const u = x + s * (r1 - 0.28), v = top - 0.32; p.arc(dark, u, v, 0.09, 0.14, 0.06, 0.1, 0, Math.PI * 2, 9); curl(p, dark, u - s * 0.3, v + 0.06, 0.12, -s, 0.06, 0.11); curl(p, dark, u + s * 0.06, v - 0.32, 0.12, s, 0.06, 0.11); for (const c of [2.6, 3.6, 4.4, 5.2]) sprig(p, dark, u, v, s > 0 ? c : Math.PI - c, 0.27, 0.12, 0.06, 0.05); }); }
  p.prism(m, [[x - 0.2, spring + half - 0.04], [x + 0.2, spring + half - 0.04], [x + 0.29, top], [x - 0.29, top]], 0, 0.26); mask(p, dark, x, top - 0.36, 0.26, 0.5, true);
  p.box(m, x - wide, x + wide, top, top + 0.16, 0, 0.16); p.box(m, x - wide - 0.06, x + wide + 0.06, top + 0.16, top + 0.28, 0, 0.3, true); p.box(m, x - wide - 0.18, x + wide + 0.18, top + 0.28, top + 0.42, 0, 0.46, true); p.box('metal#5f6468', x - wide - 0.2, x + wide + 0.2, top + 0.42, top + 0.45, 0, 0.48, true);
  const y = top + 0.45; for (const s of [-1, 1]) { const [e, i] = [x + s * (wide + 0.02), x + s * wide * 0.52], pts: Pt[] = s > 0 ? [[i, y + 0.78], [e, y]] : [[e, y], [i, y + 0.78]]; coping(p, m, pts, 0.16, 0, 0.24); coping(p, m, pts, 0.1, 0, 0.38, 0.15); coping(p, 'metal#5f6468', pts, 0.03, 0, 0.41, 0.25); p.prism(m, s > 0 ? [[i, y], [e, y], [i, y + 0.75]] : [[e, y], [i, y], [i, y + 0.75]], 0, 0.06); curl(p, m, x + s * 0.66, y + 0.2, 0.18, s, 0, 0.13); stroke(p, m, [[x + s * 0.24, y + 0.1], [x + s * 0.45, y + 0.06], [x + s * 0.92, y + 0.09], [x + s * 1.1, y + 0.05]], 0.07, 0.07); for (let k = 0; k < 6; k++) sprig(p, dark, x + s * 0.62, y + 0.78, (k / 3) * Math.PI + 0.52, 0.16, 0.06, 0, 0.03); }
  shield(p, m, x, y + 0.27, 0.02, 0.4, 0.5); p.box(m, x - 0.23, x + 0.23, y + 0.52, y + 0.6, 0, 0.24, true); p.curve(() => { p.ball(m, [x, y + 0.88, 0.12], [0.19, 0.29, 0.17], 10); }); p.detail(0.04, () => { for (let k = 0; k < 22; k++) { const h = k / 22, a = (k * 2.4) % Math.PI, r = 0.185 * Math.sin(Math.PI * (0.16 + h * 0.8)); sprig(p, dark, x + Math.cos(a) * r, y + 0.64 + h * 0.46, Math.PI / 2, 0.08, 0.09, 0.12 + Math.sin(a) * r, 0.03); } });
};
/** white bands round a basket-arched opening of the ground floor and a slanted iron lattice before it: [middle, width, foot, crown] */
export const basketBars = (list: Array<[number, number, number, number]>, m: Mat): Draw => (p) => { for (const [x, w, lo, hi] of list) {
  const rise = 0.42, f = (t: number): number => hi - rise * (1 - Math.sqrt(1 - Math.min(1, t * t) * 0.92)), n = 10, g = 0.2, z = 0.02;
  for (let i = 0; i < n; i++) { const [s, t] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1], a = x + (s * w) / 2, b = x + (t * w) / 2, k = (w / 2 + g) / (w / 2); p.quad(m, [a, f(s), z], [b, f(t), z], [x + (t * w * k) / 2, f(t) + g, z], [x + (s * w * k) / 2, f(s) + g, z]); }
  for (const s of [-1, 1]) p.box(m, Math.min(x + (s * w) / 2, x + s * (w / 2 + g)), Math.max(x + (s * w) / 2, x + s * (w / 2 + g)), lo, f(1) + g * 0.98, 0, z);
  p.detail(0.03, () => { const s = 0.17, W = w + 0.12, a = x - W / 2, b = x + W / 2, top = (u: number): number => f(((u - x) / W) * 2) + 0.04; for (let c = -(hi - lo); c < W; c += s) for (const d of [0, 1]) { const line = (t: number): V3 => [d ? b - c - t : a + c + t, lo + t, 0.12 + d * 0.01]; let t0 = Math.max(0, -c), t1 = Math.min(hi - lo + 0.04, W - c); while (t1 > t0 && line(t1)[1] > top(line(t1)[0])) t1 -= 0.05; if (t1 - t0 > 0.08) p.limb(IRON, line(t0), line(t1), 0.01, 0.01, 3); } });
  for (const u of [x - w / 2 - 0.06, x + w / 2 + 0.06]) p.box(IRON, u - 0.014, u + 0.014, lo, f(1), 0.1, 0.14); p.box(IRON, x - w / 2 - 0.06, x + w / 2 + 0.06, lo - 0.015, lo + 0.015, 0.1, 0.14);
} };

// ---------------------------------------------------------------- 17
/** corbels of the square bay over the gate, a shell between them */
export const shellCorbels = (x: number, w: number, y: number, d: number, m: Mat): Draw => (p) => {
  for (const s of [-1, 1]) bracket(p, m, x + s * (w / 2 - 0.2), y - 0.95, y - 0.08, 0, d * 0.95, 0.26); p.box(m, x - w / 2 - 0.04, x + w / 2 + 0.04, y - 0.12, y + 0.02, 0, d + 0.06, true); p.box(m, x - w / 2 + 0.02, x + w / 2 - 0.02, y - 0.32, y - 0.12, 0, d * 0.5, true);
  p.curve(() => { const R = 0.34; for (let k = 0; k < 9; k++) { const a = (k / 8) * Math.PI; p.limb(m, [x, y + 0.2, d + 0.02], [x + Math.cos(a) * R * 0.8, y + 0.24 + Math.sin(a) * R * 1.15, d + 0.05], 0.03, 0.06, 5); } p.ball(m, [x, y + 0.18, d + 0.04], [0.12, 0.07, 0.07], 6); });
};
