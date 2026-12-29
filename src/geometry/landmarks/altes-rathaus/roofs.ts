import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { roof, roofAt } from '../../heroes/palaceKit';
import { COURT, street, WEST, YARD } from './plan';
import { DECK, EASTERN, NORTHERN, WESTERN } from './survey';

/** Roofs after the laser survey; colours, copper seams and chimneys from the aerial photograph of 2024: brown tiles to Wipplingerstraße, grey ones behind, green sheet between. */
const [BROWN, RED, GREY]: Mat[] = ['tile#6f584a', 'tile#7f5b49', 'tile#5b5a57'];
const [SHEET, PATINA, WALL]: Mat[] = ['seam#87a084', '#7f9d8f', '#a8a397'];
const OUTLINE: Pt2[] = [[67.21, -698.69], [66.24, -698.59], [28.67, -662.46], [28.88, -661.03], WEST.b, street(-0.04), street(58.6), [115.33, -624.86], [101.79, -633.8], [101.17, -632.85], [107.89, -643.21], [116.43, -648.58], [122.23, -655.56]];

/** cross sections [from the street line, height] of the old house along Wipplingerstraße, each between two places s0 and s1 */
const SPANS: Array<{ s: [number, number]; o: Pt2[]; back: Mat[] }> = [
  { s: [-0.95, 11.6], o: [[0.3, 15.3], [-6.5, 21], [-10, 17], [-17.5, 15.3]], back: [BROWN, SHEET] },
  { s: [11.6, 29.3], o: [[0.3, 15.3], [-6.5, 21], [-8.4, 19], [-11.4, 20.9], [-17.7, 15.3]], back: [BROWN, BROWN, BROWN] },
  { s: [29.3, 55.0], o: [[0.3, 15.3], [-6.5, 21], [-9, 18], [-12, 20.9], [-14.8, 15.8]], back: [BROWN, BROWN, BROWN] },
];
const OLD: Array<[V3[], Mat]> = [];
const point = (s: number, [d, y]: Pt2): V3 => { const [x, z] = street(s, d); return [x, z, y]; };
for (const { s: [a, b], o, back } of SPANS) o.slice(1).forEach((q, i) => OLD.push([[point(a, o[i]), point(b, o[i]), point(b, q), point(a, q)], i ? back[i - 1] : BROWN]));
// hipped east end over both ridges, sheet in the valley between them
OLD.push([[point(55, [0.3, 15.3]), point(58.8, [0.3, 15.3]), point(55, [-6.5, 21])], BROWN]);
OLD.push([[point(58.8, [0.3, 15.3]), point(58.4, [-7.6, 15.3]), point(55, [-9, 18]), point(55, [-6.5, 21])], BROWN]);
OLD.push([[point(58.4, [-7.6, 15.3]), point(58.1, [-14.8, 15.3]), point(55, [-12, 20.9]), point(55, [-9, 18])], BROWN]);
OLD.push([[point(58.1, [-14.8, 15.3]), point(55, [-14.8, 15.8]), point(55, [-12, 20.9])], BROWN]);
/** low roof over the light well between the corner and the west wing */
const WELL: V3[] = [[44.25, -667.81, 14.9], [49.03, -664.49, 14.9], [51.2, -667.49, 14.9], [46.39, -670.6, 14.9]];
const FACES = [...WESTERN, WELL, ...NORTHERN, ...DECK, ...EASTERN];
const ALL = [...FACES, ...OLD.map(([f]) => f)];

export function roofs(p: Part) {
  const low = new Set([WESTERN[0], WESTERN[1]]);
  roof(p, WESTERN, 14.9, (f, s) => (s < 0.1 ? undefined : low.has(f) ? RED : GREY), SHEET, WALL, [OUTLINE, COURT, YARD]);
  roof(p, [...NORTHERN, ...DECK, ...EASTERN], 13, (_, s) => (s < 0.1 ? undefined : GREY), SHEET, WALL, [OUTLINE, COURT, YARD]);
  for (const [f, m] of OLD) p.faces([f], () => m, Infinity, WALL);
  p.faces([WELL], () => SHEET, Infinity, WALL);
  // ends of the ridges where the section changes, seen from both sides
  for (const { s, o } of SPANS) for (const e of s) for (let i = 0; i + 1 < o.length; i++) {
    const [a, b] = [point(e, o[i]), point(e, o[i + 1])].map(([x, z, y]): V3 => [x, y, z]);
    const [c, d]: V3[] = [[b[0], 15, b[2]], [a[0], 15, a[2]]];
    p.quad(WALL, a, b, c, d, 0.9); p.quad(WALL, b, a, d, c, 0.9);
  }
  // back of the court's south wing shows over the lower eaves of its neighbour
  p.volume([[58.07, -668.56], [56, -666.2], [65.5, -659.94], [67.33, -662.47]], 8, 9.05, WALL, 'seam#8aa391', []);
  seams(p);
  chimneys(p);
}

const line = (p: Part, m: Mat, a: Pt2, b: Pt2, w: number, lift = 0.05) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(2, Math.round(l / 1.2));
  const [u, v] = [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)];
  const at = (i: number, s: number): V3 => { const [x, z] = [a[0] + ((b[0] - a[0]) * i) / n + u * s, a[1] + ((b[1] - a[1]) * i) / n + v * s]; const c = roofAt(ALL, x, z); return [x, c, z]; };
  for (let i = 0; i < n; i++) {
    const o = [at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1)];
    if (o.some((q) => q[1] < 14)) continue;
    const mid = [0, 1].map((k): V3 => { const q = at(i + k, 0); return [q[0], Math.max(q[1], (o[k ? 1 : 0][1] + o[k ? 2 : 3][1]) / 2) + lift + 0.05, q[2]]; });
    for (const q of o) q[1] += lift;
    p.up(m, o[0], o[1], mid[1]); p.up(m, o[0], mid[1], mid[0]); p.up(m, mid[0], mid[1], o[2]); p.up(m, mid[0], o[2], o[3]);
  }
};
/** position in the aerial photograph, ten points to the metre */
const px = (u: number, v: number): Pt2 => [27.9 + u / 10, -708 + v / 10];
/** hips, valleys and fire walls covered with sheet copper */
function seams(p: Part) {
  for (const [a, b, c, d, w] of [[387, 100, 387, 188, 0.9], [138, 335, 255, 408, 0.7], [245, 232, 338, 318, 0.4], [335, 240, 345, 320, 0.6], [440, 385, 372, 338, 0.4], [540, 300, 540, 364, 0.6], [605, 270, 562, 328, 0.4], [778, 408, 724, 488, 0.4]]) line(p, PATINA, px(a, b), px(c, d), w);
  // small copper hatches in the slopes
  for (const [u, v] of [[265, 212], [200, 280], [440, 142], [525, 205], [622, 278], [785, 405], [880, 470], [118, 492], [180, 528], [288, 450], [400, 352], [552, 372], [582, 365], [495, 660], [420, 632]]) {
    const [x, z] = px(u, v); const y = roofAt(ALL, x, z); if (y < 14) continue;
    const q = new Part(); q.box('#a3b9a8', -0.35, 0.35, -0.5, 0.42, -0.3, 0.3, true); q.box(PATINA, -0.42, 0.42, 0.42, 0.48, -0.37, 0.37, true); p.add(q, x, y, z, -0.57);
  }
}

/** rendered chimney stacks with a slab and pots */
function chimneys(p: Part) {
  const list: Array<[number, number, number, number]> = [[405, 160, 1.9, 0], [320, 238, 1.5, 0], [260, 300, 2.3, 0], [435, 222, 1.7, 1], [460, 275, 2.4, 1], [517, 288, 2.5, 1], [598, 345, 1.1, 1], [683, 412, 1.7, 0], [743, 455, 1.7, 0], [735, 585, 1.4, 1], [707, 652, 1.1, 1], [730, 654, 1.1, 1], [852, 548, 1.3, 0], [205, 430, 1.5, 0], [233, 514, 1.1, 1], [458, 396, 1.6, 1], [425, 425, 1.2, 1], [537, 600, 1.2, 1], [592, 636, 1.2, 1], [525, 660, 2.6, 1], [570, 688, 1.6, 1], [600, 706, 1.4, 1], [375, 588, 1.2, 1], [445, 630, 1.6, 0], [688, 714, 1.1, 1], [680, 787, 1.2, 1], [740, 815, 1.2, 1], [765, 830, 1.4, 1], [792, 790, 1.4, 1], [170, 382, 1.6, 0], [325, 572, 0.9, 1], [745, 632, 1, 1]];
  list.forEach(([u, v, w, along], i) => {
    const [x, z] = px(u, v);
    const y = roofAt(ALL, x, z);
    if (y < 14) return;
    const top = Math.max(y + 1.5, 21.4) + (i % 3) * 0.22;
    const q = new Part();
    q.box('#cdc4b3', -w / 2, w / 2, y - 1, top, -0.33, 0.33, true, 0.94 + (i % 4) * 0.02); q.box('#aca598', -w / 2 - 0.07, w / 2 + 0.07, top, top + 0.1, -0.4, 0.4, true);
    const n = Math.max(1, Math.round(w / 0.62));
    for (let k = 0; k < n; k++) { const c = -w / 2 + ((k + 0.5) * w) / n; q.box('#7d4a38', c - 0.15, c + 0.15, top + 0.1, top + 0.42, -0.15, 0.15); q.box('#6f4031', c - 0.2, c + 0.2, top + 0.42, top + 0.48, -0.21, 0.21, true); }
    p.add(q, x, 0, z, (along ? -0.574 : 0.75) + ((i * 5) % 7) * 0.006);
  });
}
