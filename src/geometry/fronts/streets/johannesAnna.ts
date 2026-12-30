import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { hanging } from './franziskanerLanes';
import { corner, dormers } from './franziskanerPlatz';
import { lantern, letters, opening, type Hole } from './herrengassePieces';
import { festoon, hem, ledge, rails, stony } from './kaerntnerPieces';
import { even, house, pipe, same, shops } from './viertelKit';

/** Annagasse, house by house. */

const IRON: Mat = 'iron#26282b', WHITE: Mat = 'sash#e0ded7';
/** hood with a swung top and a shell under it */
export const shellHood = (q: Part, m: Mat, x: number, y: number, k = 1, key = ''): void => stamp(q, `jo shell${m}${k}${key}`, x, y, 0, (p) => {
  const o = Array.from({ length: 13 }, (_, i): Pt2 => { const t = -1 + i / 6; return [t * 0.95 * k, (0.5 + (Math.abs(t) < 0.62 ? 0.34 * Math.cos((t / 0.62) * (Math.PI / 2)) : 0)) * k]; });
  p.prism(m, [[-0.82 * k, 0], [0.82 * k, 0], ...[...o].reverse().map(([a, b]): Pt2 => [a * 0.86, b])], 0, 0.08); for (let i = 0; i < 12; i++) p.limb(m, [o[i][0], o[i][1], 0.19], [o[i + 1][0], o[i + 1][1], 0.19], 0.085 * k, 0.085 * k, 5);
  p.detail(0.1, () => { for (let i = 0; i < 7; i++) { const a = Math.PI * (0.12 + 0.127 * i); p.limb(m, [0, 0.16 * k, 0.12], [Math.cos(a) * 0.34 * k, (0.16 + Math.sin(a) * 0.42) * k, 0.1], 0.03, 0.06 * k, 4); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.ball(m, [s * (0.42 + i * 0.13) * k, (0.24 - i * 0.05) * k, 0.1], [0.1 * k, 0.08 * k, 0.06], 6); });
});
/** field of stucco with tendrils */
const stucco = (q: Part, m: Mat, x: number, y: number, w: number, h: number): void => stamp(q, `jo stucco${m}${w}${h}`, x, y, 0, (p) => { p.box(m, -w / 2, w / 2, -h / 2, h / 2, 0, 0.035); p.detail(0.08, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.arc(m, s * (0.14 + i * 0.13) * w, (i % 2 ? 0.1 : -0.1) * h, 0.05, 0.11, 0.035, 0.07, 0, Math.PI * 1.6, 8); p.ball(m, [0, 0, 0.05], [0.1, 0.16 * h, 0.06], 6); }); });

// ---------------------------------------------------------------- no. 3, Annahof: ochre, oriels of five sides, arches below

const OCH3: Mat = '#bfae90', OCH3B: Mat = '#c9bda3', OAK3: Mat = 'sash#6b4128', X3 = [1.8, 5.0, 8.3, 11.7, 15.2, 19.0];
function oriel3(q: Part, c: number, y0: number, y1: number, floors: Pt2[]): void {
  const f: Pt2[] = [[c - 1.35, 0], [c - 0.85, 0.95], [c + 0.85, 0.95], [c + 1.35, 0]]; for (let i = 0; i < 3; i++) q.on(f[i], f[i + 1], (p, l) => { p.flat(OCH3B, 0, l, y0, y1, 0); for (const [lo, hi] of floors) { const w = i === 1 ? 1.1 : 0.6; p.pane({ x: l / 2, w, lo, hi }, 0.02, OAK3, i === 1 ? 2 : 1, 2, 0.06); p.surround(OCH3B, { x: l / 2, w, lo, hi }, 0, 0.1, 0.06, 0.1); p.detail(0.1, () => { for (let k = -1; k <= 1; k++) p.arc(OCH3, l / 2 + k * l * 0.27, lo - 0.55, 0.08, 0.14, 0, 0.04, 0, Math.PI * 2, 8); }); } });
  for (const y of [y0, ...floors.slice(1).map(([lo]) => lo - 0.95)]) q.run(f, [[0, y - 0.05], [0.1, y], [0.1, y + 0.16], [0, y + 0.22]], OCH3B); q.run(f, [[-0.9, y0 - 1.3], [-0.55, y0 - 0.9], [-0.15, y0 - 0.35], [0.04, y0 - 0.05], [0, y0]], OCH3B); q.run(f, [[0, y1 - 0.05], [0.16, y1 + 0.05], [0.2, y1 + 0.25], [-0.5, y1 + 0.9], [-0.95, y1 + 1.0]], 'metal#5f6a66');
}
const side3 = (edge: number, L: number, mirror: boolean) => {
  const at = (x: number): number => (mirror ? L - x : x), x = X3.map(at).sort((a, b) => a - b), c = at(11.7), i = x.findIndex((v) => Math.abs(v - c) < 0.1), skip = { bays: { [i]: null } };
  return {
    edges: [edge], L, x, rows: { 2: skip, 3: skip, 4: skip }, bays: [...shops([at(2.2), at(8.0)], { w: 2.1, hi: 3.3, arch: true, kind: 'fastfood', n: 2, doors: [1], m: 'metal#3a3733', z: -0.3 }), ...shops([at(11.7), at(15.2)], { w: 2.1, hi: 3.3, lo: 0.6, arch: true, kind: 'fastfood', n: 1, m: 'metal#3a3733', z: -0.3 })],
    holes: [{ x: at(5.0), w: 1.3, lo: -1, hi: 2.9, arch: true, as: 'door' as const, m: 'sash#4a3626' as Mat, ring: 0.16 }, { x: at(19.0), w: 1.3, lo: 1.0, hi: 3.0, arch: true, as: 'sash' as const, m: OAK3, ring: 0.16 }],
    draw: (q: Part): void => { oriel3(q, c, 8.6, 21.2, [[9.7, 11.7], [13.2, 15.2], [16.7, 18.7]]); for (const v of [2.2, 8.0, 11.7, 15.2]) hem(q, OCH3B, { x: at(v), w: 2.1, lo: 0, hi: 3.3, rise: 1.05 }, 0.02, 0.3, 0.08); if (mirror) { letters(q, '#a5362b', 'BURGER KING', at(9.5), 4.1, 0.42, 0.05, 3.6, 0.06, false); hanging(q, at(6.6), 4.3, 0.8, 0.8, '#d8d2c2', '#a5362b', ['BURGER', 'KING'], true); } else { q.box('#d6d3c9', at(3.6) - 0.05, at(6.4), 3.6, 4.4, 0.05, 0.12); letters(q, '#7b2c26', 'Wienerwald', at(5.0), 4.05, 0.36, 0.125, 2.4, 0.004); } for (const [k, v] of X3.map(at).entries()) if (k !== 3) stucco(q, OCH3B, v, 15.85, 1.3, 0.75); },
  };
};
export const A3 = house({
  key: 'jo03', house: 'r2013464', photos: ['commons:Annagasse Nr.03a 01.jpg', 'commons:Annagasse Nr.03a 02.jpg'],
  top: 25.9, foot: 4.7, wall: OCH3, trim: OCH3B, sashes: OAK3, ground: { foot: [0.6, 0.06, '#9c927f'] },
  sides: [side3(0, 21.1, false), { edges: [1], L: 1.9, x: [] }, { edges: [2], L: 2.75, x: [1.4], holes: [{ x: 1.4, w: 1.7, lo: -1, hi: 3.3, as: 'door', m: 'sash#4a3626', light: 'glass', ring: 0.14 }] }, { edges: [3], L: 1.75, x: [] }, side3(4, 21.1, true)],
  rows: [
    { y: [4.7, 8.2], w: 1.5, lo: 5.2, hi: 7.2, frame: 0.08, sash: [3, 2] }, { y: [8.2, 12.4], w: 1.45, lo: 9.3, hi: 11.5, frame: 0.08, sash: [3, 2] }, { y: [12.4, 15.9], w: 1.35, lo: 13.0, hi: 15.1, frame: 0.08, sash: [2, 2] }, { y: [15.9, 19.7], w: 1.35, lo: 16.5, hi: 18.5, frame: 0.08, sash: [2, 2] }, { y: [19.7, 25.9], w: 1.3, lo: 20.3, hi: 22.1, frame: 0.08, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.6, 4.8], d: 0.08 }, { is: 'belt', y: [8.0, 8.2], d: 0.1 }, { is: 'belt', y: [19.4, 19.6], d: 0.08 }, { is: 'cornice', y: [24.4, 25.92], d: 0.8, under: 'none' }],
});

// ---------------------------------------------------------------- no. 4, Kremsmünsterhof: grey sgraffito, windows in pairs, a wooden bay on scrolls

const LEAD: Mat = '#737373', BLUSH: Mat = '#c6bcb1', MOSS4: Mat = '#8d8c85', BLOCK4: Mat = '#83847f', X4 = [1.55, 3.15, 6.35, 7.85, 11.0, 12.6];
/** what is scratched between the windows of one storey: a tall oval field on each pier, a field with bows under each window */
function scratched(q: Part, y: Pt2, lo: number, hi: number, sills: Pt2[]): void {
  const piers = [0.45, 4.8, 9.45, 13.85]; q.box(LEAD, 0, 14.3, y[0], y[0] + 0.1, 0, 0.016); q.box(LEAD, 0, 14.3, y[1] - 0.12, y[1], 0, 0.016);
  for (const x of piers) { const w = x < 1 || x > 13 ? 0.55 : 1.1, h = (hi - lo) / 2 + 0.1, c = (lo + hi) / 2, o = Array.from({ length: 20 }, (_, i): Pt2 => { const a = (i * Math.PI) / 10; return [x + Math.cos(a) * w * 0.42, c + Math.sign(Math.sin(a)) * (h - w * 0.42) * Math.min(1, Math.abs(Math.sin(a)) * 2.2) + Math.sin(a) * w * 0.4]; }); q.box(LEAD, x - w / 2, x + w / 2, c - h - 0.04, c + h + 0.04, 0, 0.012); q.prism(MOSS4, o, 0.012, 0.02); q.detail(0.05, () => { for (let i = 0; i < 20; i++) { const [a, b] = [o[i], o[(i + 1) % 20]]; q.limb(BLUSH, [...a, 0.02], [...b, 0.02], 0.025, 0.025, 3); } }); }
  for (const [a, b] of sills) { q.box(LEAD, a, b, y[0] + 0.16, lo - 0.2, 0, 0.012); q.box(MOSS4, a + 0.14, b - 0.14, y[0] + 0.26, lo - 0.3, 0.012, 0.02); for (const s of [a, b]) q.arc(LEAD, s === a ? a + 0.14 : b - 0.14, (y[0] + lo - 0.04) / 2, 0, 0.11, 0.018, 0.024, 0, Math.PI * 2, 10); }
}
export const A4 = house({
  key: 'jo04', house: 'r2375208', photos: ['commons:Annagasse 05.JPG'],
  top: 16.0, foot: 5.05, wall: BLUSH, trim: LEAD, base: BLOCK4, rough: BLOCK4, sashes: WHITE, ground: { course: 0.5, len: 1.05, deep: 0.035, from: 0.95, to: 4.95, foot: [0.9, 0.07, '#aaa59c'] },
  sides: [{
    edges: [0], L: 14.3, x: X4, holes: [{ x: 7.1, w: 2.35, lo: -1, hi: 3.55, arch: true, as: 'door', m: 'sash#2f211b', light: 'glass', ring: 0 }, { x: 12.0, w: 1.15, lo: -1, hi: 2.9, as: 'door', m: 'sash#4d4f4d', light: 'glass', ring: 0.18 }, { x: 3.6, w: 1.4, lo: -1, hi: 3.0, as: 'door', m: 'sash#4d4f4d', light: 'glass', ring: 0.16 }], bays: [{ x: 1.75, w: 1.6, hi: 3.0, lo: 0.8, kind: 'art', n: 1, m: 'metal#d8d5cc' }],
    draw: (q, L) => {
      const S: Mat = '#c7bcae', c = 7.1; hem(q, S, { x: c, w: 2.35, lo: 0, hi: 3.55, rise: 1.17 }, 0, 0.36, 0.12); for (const s of [-1, 1]) { q.box(S, c + s * 1.36 - 0.18, c + s * 1.36 + 0.18, -0.5, 2.4, 0, 0.12); q.box(S, c + s * 1.36 - 0.24, c + s * 1.36 + 0.24, 2.3, 2.45, 0, 0.2); q.lathe(S, [[0.55, -0.4], [0.46, 0.22], [0.2, 0.62], [0, 0.68]], c + s * 1.55, 0.3, 10); } for (const [a, b] of [[0.8, 4.5], [11.2, 12.8]] as Pt2[]) q.box(LEAD, a, b, 3.3, 3.46, 0, 0.22, true);
      scratched(q, [5.1, 8.95], 6.05, 8.35, [[0.85, 3.9], [10.3, 13.35]]); scratched(q, [8.95, 12.5], 9.95, 11.9, [[0.85, 3.9], [5.6, 8.6], [10.3, 13.35]]); scratched(q, [12.5, 15.2], 13.2, 14.7, [[0.85, 3.9], [5.6, 8.6], [10.3, 13.35]]);
      for (const [y, l] of [[8.42, [2.35, 11.8]], [11.97, [2.35, 7.1, 11.8]], [14.76, [2.35, 7.1, 11.8]]] as Array<[number, number[]]>) for (const x of l) q.box(LEAD, x - 1.75, x + 1.75, y, y + 0.16, 0, 0.26, true);
      // bay: three big scrolls, sill of fields, windows on three sides, roof of sheet
      const w = 1.85, d = 0.95; for (const x of [c - 1.45, c, c + 1.45]) bracket(q, LEAD, x, 4.15, 5.15, 0, d * 0.95, 0.42); q.box(LEAD, c - w - 0.08, c + w + 0.08, 5.1, 5.3, 0, d + 0.08, true); const f: Pt2[] = [[c - w, 0], [c - w, d], [c + w, d], [c + w, 0]];
      for (let i = 0; i < 3; i++) q.on(f[i], f[i + 1], (p, l) => { p.flat(BLUSH, 0, l, 5.3, 8.9, 0); const n = i === 1 ? 2 : 1; for (let k = 0; k < n; k++) { const x = (l * (k + 0.5)) / n, u = i === 1 ? 1.45 : 0.7; p.pane({ x, w: u, lo: 6.2, hi: 8.3 }, 0.03, WHITE, i === 1 ? 2 : 1, 4, 0.06); p.box(LEAD, x - u / 2 - 0.08, x + u / 2 + 0.08, 5.42, 6.0, 0, 0.012); p.box(MOSS4, x - u / 2 + 0.06, x + u / 2 - 0.06, 5.52, 5.9, 0.012, 0.02); } for (const x of [0.06, l - 0.06]) p.box(LEAD, x - 0.07, x + 0.07, 5.3, 8.7, 0, 0.02); p.box(LEAD, 0, l, 6.02, 6.14, 0, 0.05); });
      q.run(f, [[0, 8.35], [0.1, 8.42], [0.14, 8.6], [0.3, 8.72], [0.3, 8.85]], LEAD); q.run(f, [[0.3, 8.85], [0.24, 9.05], [-0.1, 9.3], [-0.9, 9.42]], 'metal#9fb0ba'); q.box('#dcd9d1', 9.3, 9.62, 3.35, 3.7, 0.03, 0.06); letters(q, '#2b2c2e', '4', 9.46, 3.52, 0.2, 0.062, 0.3, 0.003); pipe(q, 0.1, 15.4, 'metal#8b8d8b'); void L;
    },
  }],
  rows: [
    { y: [5.05, 8.95], w: 1.38, lo: 6.05, hi: 8.35, frame: 0.05, sill: true, sash: [2, 4], bays: { 2: null, 3: null } }, { y: [8.95, 12.5], w: 1.38, lo: 9.95, hi: 11.9, frame: 0.05, sill: true, sash: [2, 4] }, { y: [12.5, 16.0], w: 1.35, lo: 13.2, hi: 14.7, frame: 0.05, sill: true, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [15.2, 16.02], d: 0.6, under: 'none' }],
});

// ---------------------------------------------------------------- no. 5, Klein-Mariazeller-Hof: yellow with lilac grey stone, a passage under an open loggia

const YEL5: Mat = '#ccbb93', LILA5: Mat = '#bfbdbf', X5 = even(1.6, 28.9, 10);
export const A5 = house({
  key: 'jo05', house: 'r2013466', photos: ['commons:Annagasse 07.JPG', 'commons:Annagasse Nr.05 01.jpg', 'commons:Annagasse 09.JPG'],
  top: 19.0, foot: 4.75, wall: YEL5, trim: LILA5, base: '#cfc09b', sashes: WHITE, ground: { course: 0.6, len: 60, deep: 0.03, from: 0.8, to: 4.5, foot: [0.75, 0.07, '#a19d96'] },
  sides: [{
    edges: [0], L: 30.5, x: X5, rise: [[25.22, 19.29, 27.09, 23.67], [21.46, 23.87, 23.67, 19.25], [19.29, 19.2, 21.46, 23.74], [9.51, 23.79, 11.67, 19.24], [7.36, 19.3, 9.51, 23.81], [3.65, 23.79, 5.79, 19.28], [1.53, 19.34, 3.65, 23.81]], holes: [{ x: 15.25, w: 3.3, lo: -1, hi: 3.75, as: 'way', deep: 12, m: '#b5a582', rise: 0.85, ring: 0.22 }, ...same<Hole>([X5[0], X5[2], X5[6], X5[8]], { w: 1.15, lo: 1.5, hi: 3.2, as: 'sash', m: WHITE, ring: 0.16, bars: true })], bays: [...shops([X5[1], X5[3]], { w: 1.8, hi: 2.95, kind: 'restaurant', n: 1, doors: [0], m: 'sash#2e2a26' }), { x: X5[7], w: 2.0, hi: 3.0, lo: 0.6, kind: 'optician', n: 2, doors: [1], m: 'metal#d3d1ca' }, { x: X5[9], w: 1.9, hi: 3.0, lo: 0.6, kind: 'antiques', n: 1, m: 'metal#3b3f41' }],
    draw: (q, L) => {
      // loggia over the passage
      const c = 15.25; q.box('#c4b184', c - 1.75, c + 1.75, 4.4, 8.6, 0.005, 0.012); for (const s of [-1, 1]) { q.pilaster(LILA5, c + s * 2.0, 0.5, 4.75, 8.6, 0, 0.34); q.box(LILA5, c + s * 2.0 - 0.34, c + s * 2.0 + 0.34, 8.55, 8.85, 0, 0.5); q.arc(LILA5, c + s * 1.25, 6.7, 0.16, 0.26, 0.012, 0.06, 0, Math.PI * 2, 12); } opening(q, { x: c, w: 1.3, lo: 4.95, hi: 7.4, as: 'none', ring: 0.14, out: 0.06 }, LILA5, 0.01); q.pane({ x: c, w: 1.3, lo: 4.95, hi: 7.4 }, 0.02, WHITE, 2, 3, 0.07);
      const r = Array.from({ length: 13 }, (_, i): Pt2 => { const a = Math.PI - (i * Math.PI) / 12; return [c + Math.cos(a) * 2.3, 8.85 + Math.sin(a) * 0.95]; }); q.prism(LILA5, [[c - 2.3, 8.8], [c + 2.3, 8.8], ...[...r].reverse()], 0, 0.36); for (let i = 0; i < 12; i++) q.limb(LILA5, [...r[i], 0.45], [...r[i + 1], 0.45], 0.13, 0.13, 6); q.ball(LILA5, [c, 9.3, 0.5], [0.34, 0.42, 0.16], 9); q.ball(LILA5, [c, 9.9, 0.45], [0.2, 0.18, 0.12], 7); q.detail(0.12, () => { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) q.ball(LILA5, [c + s * (0.4 + k * 0.2), 9.25 - k * 0.08, 0.42], [0.16, 0.2, 0.1], 6); });
      stony(q, LILA5, c - 1.9, c + 1.9, 4.5, 0.6, [], 0.2);
      for (const x of X5) if (Math.abs(x - c) > 2.2) { shellHood(q, LILA5, x, 8.0, 0.95); q.box(LILA5, x - 0.85, x + 0.85, 4.95, 5.3, 0, 0.09); } hanging(q, X5[3] + 1.6, 4.6, 1.35, 0.9, '#2f4f82', '#e3e1da', ['Restaurant', 'MORRIS', 'CAFE BAR']); hanging(q, 18.2, 4.7, 1.5, 0.6, '#dfe2dd', '#2e7f64', ['AUDILOGIK']); pipe(q, 0.12, 18.2, 'metal#8d9196'); pipe(q, L - 0.12, 18.2, 'metal#8d9196');
    },
  }],
  rows: [
    { y: [4.75, 9.3], w: 1.3, lo: 5.55, hi: 7.85, frame: 0.18, sill: true, face: 'joints', course: 0.6, len: 60, sash: [2, 4], bays: { 4: null, 5: null } }, { y: [9.3, 13.2], w: 1.28, lo: 10.05, hi: 12.1, frame: 0.18, sill: true, face: 'joints', course: 0.6, len: 60, sash: [2, 3], head: 'slab', frieze: 0.14, out: 0.22 }, { y: [13.2, 19.0], w: 1.25, lo: 13.8, hi: 15.75, frame: 0.18, face: 'joints', course: 0.6, len: 60, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [4.55, 4.95], d: 0.24, under: 'none' }, { is: 'cornice', y: [12.95, 13.35], d: 0.2, under: 'none' }, { is: 'cornice', y: [17.6, 19.02], d: 0.7, under: 'none' }],
});

// ---------------------------------------------------------------- no. 6, Herzogenburgerhof: pale grey, shells in the hoods, scored blocks below

const FROST6: Mat = '#c8c7c2', BONE6: Mat = '#bdb8ab', X6 = even(1.55, 14.85, 6);
export const A6 = house({
  key: 'jo06', house: 'r2375216', photos: ['commons:Annagasse 08.JPG'],
  top: 17.95, foot: 4.5, wall: FROST6, trim: BONE6, sashes: 'sash#d8d6cd', ground: { course: 0.42, len: 1.0, deep: 0.02, from: 0.95, to: 4.3, foot: [0.85, 0.07, '#a29d92'] },
  sides: [{
    edges: [0], L: 16.45, x: X6, holes: [{ x: X6[3], w: 1.9, lo: -1, hi: 3.45, arch: true, as: 'door', m: 'sash#6a4128', light: 'wood', ring: 0 }, ...same<Hole>([X6[0], X6[1]], { w: 1.05, lo: 1.2, hi: 2.95, as: 'sash', m: 'sash#d8d6cd', ring: 0.14, sill: true }), { x: X6[4] - 0.3, w: 1.0, lo: -1, hi: 2.4, as: 'door', m: 'sash#4f3526', ring: 0.08 }], bays: [{ x: X6[5], w: 1.85, hi: 3.05, lo: 0.85, kind: 'gift', n: 1, m: 'metal#a8a294' }],
    draw: (q) => {
      const S: Mat = '#8d8372', c = X6[3]; hem(q, S, { x: c, w: 1.9, lo: 0, hi: 3.45, rise: 0.95 }, 0, 0.34, 0.14); for (const s of [-1, 1]) { q.box(S, c + s * 1.13 - 0.18, c + s * 1.13 + 0.18, -0.5, 2.5, 0, 0.14); bracket(q, BONE6, c + s * 1.35, 3.5, 4.2, 0, 0.42, 0.26); } ledge(q, BONE6, c - 1.75, c + 1.75, 0, [[0, 4.12], [0.42, 4.28], [0.55, 4.5], [0, 4.56]]); festoon(q, BONE6, c - 1.1, c + 1.1, 4.0, 0.3, 0.14); mask(q, BONE6, c, 3.75, 0.14, 0.32); for (const x of [X6[0], X6[1], X6[5]]) { ledge(q, BONE6, x - 0.95, x + 0.95, 0, [[0, 3.32], [0.16, 3.4], [0.22, 3.52], [0, 3.56]]); }
      for (const x of X6) { shellHood(q, BONE6, x, 8.45, 1); q.box(BONE6, x - 0.8, x + 0.8, 4.85, 5.3, 0, 0.07); stucco(q, FROST6, x, 9.95, 1.4, 0.5); stucco(q, FROST6, x, 14.15, 1.3, 0.4); } for (const x of [0.3, 16.15]) q.box('#cfcdc7', x - 0.26, x + 0.26, 4.8, 16.6, 0, 0.09);
    },
  }],
  rows: [
    { y: [4.5, 9.65], w: 1.22, lo: 5.6, hi: 8.3, frame: 0.14, sill: true, sash: [2, 3] }, { y: [9.65, 13.8], w: 1.2, lo: 10.4, hi: 12.6, frame: 0.14, sill: true, head: 'slab', frieze: 0.24, out: 0.26, sash: [2, 3] }, { y: [13.8, 17.95], w: 1.12, lo: 14.55, hi: 15.95, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.4, 4.8], d: 0.22, under: 'none' }, { is: 'belt', y: [9.55, 9.68], d: 0.06 }, { is: 'cornice', y: [17.05, 17.96], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- no. 7, Mailberger Hof: yellow and grey, dark windows under great shells

const YEL7: Mat = '#cec6a9', GREY7: Mat = '#b3aea6', DARK7: Mat = 'sash#2f3a38', X7 = even(1.6, 18.8, 7);
export const A7 = house({
  key: 'jo07', house: 'r2013467', photos: ['commons:Annagasse 09.JPG', 'commons:Annagasse 16.JPG'],
  top: 12.1, foot: 4.55, wall: YEL7, trim: GREY7, sashes: DARK7, base: '#c9c5b5', ground: { course: 0.42, len: 60, deep: 0.03, from: 0.85, to: 3.9, foot: [0.8, 0.06, '#a5a095'] },
  sides: [{
    edges: [7], L: 20.4, x: X7, holes: [{ x: X7[3], w: 2.3, lo: -1, hi: 3.45, arch: true, as: 'way', deep: 10, m: '#b7b0a0', ring: 0 }, { x: X7[6], w: 1.2, lo: -1, hi: 2.5, arch: true, as: 'door', m: DARK7, ring: 0.14 }], bays: shops([X7[0], X7[1], X7[2] - 0.2, X7[4] + 0.2, X7[5]], { w: 1.2, hi: 3.05, lo: 0.6, kind: 'restaurant', n: 1, m: 'metal#54585a' }),
    draw: (q) => {
      const c = X7[3], S = GREY7; hem(q, S, { x: c, w: 2.3, lo: 0, hi: 3.45, rise: 1.15 }, 0, 0.4, 0.14); for (const s of [-1, 1]) { q.box(S, c + s * 1.35 - 0.2, c + s * 1.35 + 0.2, -0.5, 2.35, 0, 0.14); q.lathe(S, [[0.42, -0.4], [0.36, 0.16], [0.16, 0.5], [0, 0.55]], c + s * 1.5, 0.26, 9); lantern(q, c + s * 1.75, 2.7); } ledge(q, S, c - 1.75, c + 1.75, 0, [[0, 3.95], [0.36, 4.1], [0.5, 4.3], [0, 4.4]]); letters(q, '#4a453d', 'MAILBERGER-HOF', c, 3.78, 0.22, 0.15, 2.4, 0.02); q.ball('metal#a98b48', [c, 4.75, 0.3], [0.2, 0.3, 0.16], 8); for (const s of [-1, 1]) q.ball('metal#a98b48', [c + s * 0.3, 4.75, 0.26], [0.22, 0.12, 0.06], 6);
      for (const x of X7) shellHood(q, GREY7, x, 7.75, 1.12); for (const x of [X7[0], X7[1], X7[2], X7[4], X7[5]]) q.detail(0.12, () => { for (let k = -2; k <= 2; k++) q.box(GREY7, x + k * 0.22 - 0.06, x + k * 0.22 + 0.06, 3.35, 3.62, 0, 0.12); });
      dormers(q, 'a7', even(2.6, 17.8, 6), 12.35, { w: 1.25, h: 1.35, back: 2.6, wall: '#c9b98f', roof: '#5c5348', sash: DARK7, rows: 2, gable: 0.55 }, -0.75); pipe(q, 0.1, 11.6, 'metal#8b8f8c'); hanging(q, 19.4, 7.2, 0.45, 3.6, '#2b2d2f', '#d9d6cc', [...'MAILBERGERHOF'], false, 0.2);
    },
  }],
  rows: [
    { y: [4.55, 9.0], w: 1.25, lo: 5.2, hi: 7.6, frame: 0.12, sill: true, sash: [2, 3] }, { y: [9.0, 12.1], w: 1.15, lo: 9.45, hi: 10.85, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.4, 4.8], d: 0.24, under: 'none' }, { is: 'cornice', y: [11.25, 12.12], d: 0.45, under: 'none' }, { is: 'flag', at: [4.4], y: 5.7, z: 0.1, flag: { m: ['#4a3038'], pole: 2.4, rise: 42, w: 1.25, h: 2.9, s: 'HOTEL', ink: '#d8cfc6' } }],
});

// ---------------------------------------------------------------- no. 8, Täuberlhof by Hildebrandt: cream bands, hoods that run on in waves, vases over the gate

const CREAM8: Mat = '#cdc8bb', CREAM8B: Mat = '#d2cdc1', X8 = even(1.5, 15.4, 6);
export const A8 = house({
  key: 'jo08', house: 'r2375213', photos: ['commons:Annagasse 10.JPG'],
  top: 22.8, foot: 6.4, wall: CREAM8, trim: CREAM8B, sashes: 'sash#d6d4cc', ground: { course: 0.55, len: 60, deep: 0.03, from: 0.6, to: 6.1, foot: [0.5, 0.06, '#aca698'] },
  sides: [{
    edges: [0], L: 16.9, x: X8, holes: [{ x: X8[3], w: 1.9, lo: -1, hi: 4.0, arch: true, as: 'door', m: 'sash#26332f', light: 'glass', ring: 0.12 }], bays: [{ x: X8[5] - 0.3, w: 1.75, hi: 2.75, kind: 'restaurant', n: 2, doors: [0, 1], m: 'metal#a98b48', board: undefined }, ...shops([X8[0], X8[1]], { w: 1.35, hi: 2.7, lo: 0.7, kind: 'restaurant', n: 1, m: 'metal#54585a' })],
    draw: (q, L) => {
      for (const x of X8) if (x !== X8[3]) { const w = { x, w: 1.1, lo: 4.05, hi: 5.5 }; q.pane(w, 0.03, 'sash#d6d4cc', 2, 3, 0.06); q.surround(CREAM8B, w, 0, 0.12, 0.06, 0.12); bracket(q, CREAM8B, x, 5.65, 6.25, 0, 0.2, 0.26); }
      const c = X8[3]; for (const s of [-1, 1]) { q.on([c + s * 1.35 - 0.2, 0.1], [c + s * 1.35 + 0.2, s > 0 ? 0 : 0.2], (p, l) => p.pilaster(CREAM8B, l / 2, 0.4, 0, 4.3, 0, 0.2)); q.box(CREAM8B, c + s * 1.35 - 0.34, c + s * 1.35 + 0.34, 4.3, 4.75, 0, 0.55); q.lathe(CREAM8B, [[0.14, 4.75], [0.1, 4.9], [0.28, 5.2], [0.3, 5.35], [0.14, 5.5], [0.1, 5.65], [0, 5.72]], c + s * 1.4, 0.32, 10); const o: Pt2[] = [[c + s * 1.1, 4.7], [c + s * 1.1, 4.9], [c + s * 0.12, 5.3], [c + s * 0.12, 5.1]]; q.prism(CREAM8B, s < 0 ? o : o.reverse(), 0, 0.38); } mask(q, CREAM8B, c, 4.35, 0.1, 0.4); q.box(CREAM8B, c - 1.2, c + 1.2, 4.6, 4.75, 0, 0.3);
      // the belt over the first storey swings up over every window
      const pts: Pt2[] = [[0, 10.75]]; for (const x of X8) pts.push([x - 0.95, 10.75], [x - 0.6, 10.95], [x - 0.25, 11.4], [x + 0.25, 11.4], [x + 0.6, 10.95], [x + 0.95, 10.75]); pts.push([L, 10.75]); for (let i = 0; i + 1 < pts.length; i++) q.limb(CREAM8B, [...pts[i], 0.16], [...pts[i + 1], 0.16], 0.12, 0.12, 6);
      for (const [i, x] of X8.entries()) { stucco(q, CREAM8B, x, 10.75, 0.75, 0.75); q.detail(0.12, () => { for (const s of [-1, 1]) q.arc(CREAM8B, x + s * 0.42, 11.72, 0.06, 0.2, 0.05, 0.2, 0, Math.PI * 2, 10); }); if (i % 2) shellHood(q, CREAM8B, x, 14.75, 0.95); else { stucco(q, CREAM8B, x, 14.95, 0.8, 0.5); q.prism(CREAM8B, [[x - 0.95, 15.3], [x + 0.95, 15.3], [x, 15.8]], 0, 0.26); } }
      hanging(q, 16.4, 2.9, 1.0, 0.34, '#d6cfae', '#5c3a28', ['Neue Neue']); lantern(q, X8[5] + 0.95, 3.3);
    },
  }],
  rows: [
    { y: [6.4, 11.8], w: 1.25, lo: 7.4, hi: 10.2, frame: 0.12, sill: true, face: 'joints', course: 0.55, len: 60, sash: [2, 4] }, { y: [11.8, 16.0], w: 1.2, lo: 12.3, hi: 14.55, frame: 0.12, sill: true, sash: [2, 3] }, { y: [16.0, 19.2], w: 1.15, lo: 16.6, hi: 18.3, frame: 0.12, head: 'slab', frieze: 0.1, out: 0.18, sash: [2, 3] }, { y: [19.2, 22.8], w: 1.1, lo: 19.7, hi: 21.1, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [6.2, 6.75], d: 0.26, under: 'none' }, { is: 'belt', y: [15.95, 16.1], d: 0.05 }, { is: 'cornice', y: [21.8, 22.82], d: 0.6, under: 'none' }],
});

// ---------------------------------------------------------------- no. 10, Nádasdysches Haus: plain grey white, the Sole

const CHALK10: Mat = '#c9c6bf', X10 = even(1.65, 13.45, 5);
export const A10 = house({
  key: 'jo10', house: 'r2375210', photos: ['commons:Annagasse 11.JPG'],
  top: 19.15, foot: 4.0, wall: CHALK10, trim: '#cfccc5', sashes: 'sash#d5d3ca', ground: { foot: [0.55, 0.05, '#a9a59c'], course: 0.5, len: 60, deep: 0.02, from: 0.6, to: 3.9 },
  sides: [{
    edges: [0], L: 15.1, x: X10, bays: [{ x: 3.6, w: 2.4, hi: 2.9, lo: 0.6, kind: 'restaurant', n: 2, m: 'sash#3a4a3c' }, { x: 7.4, w: 2.0, hi: 2.9, kind: 'restaurant', n: 2, doors: [0, 1], m: 'sash#3a4a3c' }, { x: 11.2, w: 2.4, hi: 2.9, lo: 0.6, kind: 'restaurant', n: 2, m: 'sash#3a4a3c' }], holes: [{ x: 1.2, w: 1.1, lo: -1, hi: 2.7, as: 'door', m: 'sash#4b4138', ring: 0.1 }],
    draw: (q) => { letters(q, '#c9b536', 'RISTORANTE SOLE', 9.5, 3.42, 0.5, 0.05, 6.2, 0.09); hanging(q, 5.4, 4.7, 1.0, 1.0, '#1f4a30', '#d6c945', ['SOLE', 'RISTORANTE']); for (const x of X10) { stucco(q, CHALK10, x, 11.65, 1.2, 0.3); stucco(q, CHALK10, x, 14.95, 1.2, 0.3); } },
  }],
  rows: [
    { y: [4.0, 7.35], w: 1.2, lo: 4.6, hi: 6.55, frame: 0.12, sash: [2, 3] }, { y: [7.35, 11.95], w: 1.18, lo: 8.75, hi: 10.95, frame: 0.12, sash: [2, 3] }, { y: [11.95, 15.2], w: 1.15, lo: 12.35, hi: 14.3, frame: 0.12, sash: [2, 3] }, { y: [15.2, 19.15], w: 1.1, lo: 15.55, hi: 17.0, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [7.15, 7.85], d: 0.34, under: 'none' }, { is: 'belt', y: [3.9, 4.05], d: 0.06 }, { is: 'cornice', y: [18.1, 19.16], d: 0.6, under: 'corbels', step: 0.5 }],
});

// ---------------------------------------------------------------- no. 12, Milosch-Haus: white, hoods straight, pointed and swung by turns

const WHITE12: Mat = '#cfd0d1', X12 = even(1.6, 16.9, 7);
export const A12 = house({
  key: 'jo12', house: 'w177923881', photos: ['commons:Annagasse 12.JPG'],
  top: 16.0, foot: 4.25, wall: WHITE12, trim: '#d4d4d3', sashes: 'sash#d9d8d3', ground: { foot: [0.65, 0.05, '#adadab'] },
  sides: [{
    edges: [0], L: 18.5, x: X12, holes: [{ x: X12[3] + 0.1, w: 1.55, lo: -1, hi: 3.2, arch: true, as: 'door', m: 'sash#2a302e', light: 'glass', ring: 0.18, out: 0.1 }], bays: [{ x: X12[0] + 0.1, w: 1.9, hi: 3.0, lo: 0.7, kind: 'jewelry', n: 1, m: 'metal#2c3832' }, { x: X12[1] + 0.2, w: 1.25, hi: 2.95, kind: 'jewelry', n: 1, doors: [0], m: 'metal#2c3832' }, { x: X12[2] + 0.1, w: 1.1, hi: 2.75, lo: 0.8, kind: 'jewelry', n: 1, m: 'metal#2c3832' }, { x: X12[4] + 0.1, w: 1.2, hi: 2.8, kind: 'bar', n: 1, doors: [0], m: 'metal#2c3832' }, ...shops([X12[5], X12[6]], { w: 1.2, hi: 2.75, lo: 0.7, kind: 'bar', n: 1, m: 'metal#2c3832' })],
    draw: (q, L) => {
      const c = X12[3] + 0.1; const o = Array.from({ length: 11 }, (_, i): Pt2 => { const t = -1 + i / 5; return [c + t * 1.2, 3.62 + Math.cos(t * Math.PI) * 0.14]; }); for (let i = 0; i < 10; i++) q.limb('#c9c8c5', [...o[i], 0.16], [...o[i + 1], 0.16], 0.11, 0.11, 6); for (const s of [-1, 1]) q.lathe('#b5b2aa', [[0.34, -0.4], [0.28, 0.1], [0.12, 0.4], [0, 0.44]], c + s * 1.1, 0.2, 8);
      q.box('#26292a', X12[1] - 0.75, X12[1] + 1.15, 3.2, 3.62, 0, 0.1); letters(q, '#c9c6bd', 'synergy silver', X12[1] + 0.2, 3.42, 0.28, 0.105, 1.7, 0.006); hanging(q, X12[2] - 0.75, 3.9, 0.95, 0.65, '#2b2325', '#c4413a', ['synergy', 'silver']); hanging(q, X12[4] + 0.9, 3.4, 0.7, 0.6, '#dedbd0', '#7a2f33', ['WEIN', 'botschaft']); lantern(q, X12[1] + 1.35, 3.5);
      for (const x of X12) q.box('#d4d4d3', x - 0.7, x + 0.7, 4.55, 4.85, 0, 0.05); for (const x of [0.3, ...X12.slice(1).map((v, i) => (v + X12[i]) / 2), L - 0.3]) q.box('#d3d4d5', x - 0.26, x + 0.26, 5.0, 15.0, 0, 0.045); pipe(q, L - 0.1, 15.3, 'metal#8a8e90');
    },
  }],
  rows: [
    { y: [4.25, 8.55], w: 1.22, lo: 5.1, hi: 7.45, frame: 0.14, head: 'slab', frieze: 0.2, out: 0.26, sash: [2, 3], bays: { 3: { head: 'gable', rise: 0.34 }, 4: { head: 'gable', rise: 0.34 }, 5: { head: 'gable', rise: 0.34 } } }, { y: [8.55, 12.3], w: 1.2, lo: 9.15, hi: 11.25, frame: 0.14, head: 'slab', frieze: 0.18, out: 0.24, sash: [2, 3], bays: { 2: { head: 'segment', rise: 0.3 }, 3: { head: 'segment', rise: 0.3 }, 4: { head: 'segment', rise: 0.3 } } }, { y: [12.3, 16.0], w: 1.15, lo: 12.7, hi: 14.25, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.1, 4.45], d: 0.24, under: 'none' }, { is: 'cornice', y: [15.15, 16.02], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- no. 14, Zum blauen Karpfen: a frieze of children, the carp under a gable, sgraffito up to the eaves

const PAPER14: Mat = '#d3ccc3', STONE14: Mat = '#c2bcb0', RUST14: Mat = '#9b8470', GILT14: Mat = '#a98a45', CLAY14: Mat = '#a19585', X14 = [1.31, 3.26, 5.16];
/** candelabrum of tendrils between the windows, with a medallion where `m` */
const candle = (q: Part, x: number, y: number, h: number, medal: boolean): void => stamp(q, `jo candle${h}${medal}`, x, y, 0, (p) => {
  const r = 0.012; if (medal) { p.arc(RUST14, 0, 0, 0, 0.2, 0, 0.012, 0, Math.PI * 2, 16); p.ball('#cfc4b7', [0, 0, 0.012], [0.07, 0.17, 0.008], 7); } else for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.arc(RUST14, Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0, 0.045, 0, r, 0, Math.PI * 2, 6); }
  p.detail(0.06, () => { for (const s of [-1, 1]) { p.box(RUST14, -0.014, 0.014, s > 0 ? 0.22 : -h, s > 0 ? h : -0.22, 0, r); for (let k = 0; k < 3; k++) { const v = s * (0.3 + k * (h - 0.34) * 0.36), w = 0.19 - k * 0.05; for (const t of [-1, 1]) { p.arc(RUST14, t * w * 0.55, v, w * 0.3, w * 0.48, 0, r, 0, Math.PI * 1.7, 9); p.ball(RUST14, [t * w, v + s * 0.07, r], [0.035, 0.05, 0.006], 5); } } p.ball(RUST14, [0, s * h, r], [0.05, 0.07, 0.006], 5); } });
});
export const A14 = house({
  key: 'jo14', house: 'r2375214', photos: ['commons:Annagasse Zum blauen Karpfen.jpg', 'commons:Annagasse 13.JPG', 'commons:Annagasse 14.JPG'],
  top: 15.65, foot: 4.75, wall: PAPER14, trim: STONE14, base: STONE14, sashes: WHITE, ground: { course: 0.62, len: 1.5, deep: 0.015, from: 0.6, to: 3.2, foot: [0.55, 0.06, '#aca79c'] },
  sides: [{
    edges: [0], L: 6.5, x: X14, holes: [...same<Hole>([1.24, 5.25], { w: 1.05, lo: -1, hi: 2.75, as: 'door', m: 'sash#1f4736', ring: 0 }), { x: 3.24, w: 1.25, lo: 0.8, hi: 2.75, as: 'sash', m: WHITE, ring: 0.1, sill: true, bars: true }],
    draw: (q, L) => {
      for (const x of [0.35, 2.2, 4.25, 6.12]) { q.box(STONE14, x - 0.34, x + 0.34, 2.85, 3.2, 0, 0.14); q.box(STONE14, x - 0.4, x + 0.4, 3.12, 3.24, 0, 0.18); } ledge(q, STONE14, 0, L, 0, [[0, 3.22], [0.12, 3.3], [0.18, 3.5], [0.18, 3.66], [0, 3.72]]); for (const x of [2.1, 4.35]) lantern(q, x, 2.1);
      // children at their games on a golden ground
      q.box('#7d6a58', 0.08, L - 0.08, 3.74, 4.68, 0, 0.05); q.box(GILT14, 0.55, L - 0.55, 3.78, 4.62, 0.05, 0.055); for (const x of [0.32, L - 0.32]) q.lathe(CLAY14, [[0.05, 3.8], [0.12, 3.95], [0.06, 4.15], [0.13, 4.35], [0.05, 4.6]], x, 0.12, 8);
      q.detail(0.08, () => { for (let i = 0; i < 15; i++) { const x = 0.8 + i * 0.35, k = (i * 7) % 5, y = 3.86 + (k % 3) * 0.05, h = 0.4 + (k % 2) * 0.1, a = (((i * 5) % 7) - 3) * 0.05; q.limb(CLAY14, [x, y + 0.18, 0.1], [x + a, y + h * 0.95, 0.12], 0.075, 0.06, 6); q.ball(CLAY14, [x + a * 1.4, y + h + 0.08, 0.13], 0.07, 7); for (const s of [-1, 1]) { q.limb(CLAY14, [x + s * 0.03, y + 0.2, 0.1], [x + s * (0.06 + (k % 3) * 0.03), y, 0.12 + (k % 2) * 0.04], 0.045, 0.032, 5); q.limb(CLAY14, [x + a, y + h * 0.88, 0.12], [x + a + s * 0.16, y + h * (k % 2 ? 1.1 : 0.62), 0.15], 0.034, 0.025, 5); } } });
      ledge(q, CLAY14, 0, L, 0, [[0, 4.7], [0.14, 4.8], [0.26, 4.95], [0, 5.02]]);
      // the carp between two windows, gable with leaves over them
      const c = 3.24; q.box(STONE14, 0.95, 5.5, 5.05, 8.05, 0, 0.1); for (const x of [1.72, 4.76]) { const w = { x, w: 1.22, lo: 5.45, hi: 7.2 }; q.pane(w, 0.115, WHITE, 2, 3, 0.06); q.surround(STONE14, w, 0.1, 0.08, 0.05, 0.1); }
      q.box('#7a6654', c - 0.6, c + 0.6, 5.5, 7.2, 0.1, 0.13); q.box(GILT14, c - 0.62, c + 0.62, 6.4, 6.75, 0.13, 0.16); q.ball('metal#4d5a63', [c - 0.04, 6.57, 0.2], [0.36, 0.1, 0.07], 9); const t: Pt2[] = [[c + 0.28, 6.57], [c + 0.5, 6.46], [c + 0.46, 6.57], [c + 0.5, 6.68]]; q.prism('metal#4d5a63', t, 0.17, 0.2); q.detail(0.08, () => { for (let k = 0; k < 10; k++) q.ball(CLAY14, [c + ((k % 5) - 2) * 0.2, k < 5 ? 6.95 : 6.05 - Math.abs((k % 5) - 2) * -0.08, 0.15], [0.1, 0.09, 0.05], 6); q.box(CLAY14, c - 0.3, c + 0.3, 5.58, 5.8, 0.13, 0.2); });
      letters(q, '#7d6a55', 'Zum blauen Karpfen.', c, 7.6, 0.2, 0.102, 2.6, 0.004); for (const x of [1.02, 5.45]) q.box(STONE14, x - 0.12, x + 0.12, 5.05, 7.95, 0.1, 0.16);
      ledge(q, STONE14, 0.6, 5.88, 0.1, [[0, 7.95], [0.16, 8.03], [0.26, 8.16], [0, 8.2]]); q.prism('#8a745f', [[0.9, 8.18], [5.58, 8.18], [c, 8.82]], 0, 0.12); for (const s of [-1, 1]) { const o: Pt2[] = [[c + s * 2.72, 8.16], [c + s * 2.72, 8.3], [c, 9.0], [c, 8.84]]; q.prism(STONE14, s < 0 ? o : o.reverse(), 0, 0.36); } q.detail(0.08, () => { for (let k = -4; k <= 4; k++) q.ball(CLAY14, [c + k * 0.27, 8.32 + (4 - Math.abs(k)) * 0.035, 0.13], [0.12, 0.08 + (4 - Math.abs(k)) * 0.02, 0.05], 6); });
      // sgraffito
      for (const x of [0.4, 6.1]) candle(q, x, 6.55, 0.62, false); for (const x of [0.36, 2.28, 4.21, 6.14]) { candle(q, x, 9.95, 0.85, true); candle(q, x, 13.2, 0.72, false); } q.detail(0.06, () => { for (const x of X14) for (const y of [11.0, 14.32]) for (let k = -3; k <= 3; k++) q.ball(RUST14, [x + k * 0.13, y + (3 - Math.abs(k)) * 0.05, 0.004], [0.06, 0.05, 0.008], 5); });
      q.box('#a38b77', 0, L, 11.45, 12.0, 0, 0.02); q.detail(0.08, () => { for (let k = 0; k < 13; k++) { const x = 0.25 + k * 0.5; q.arc('#cfc4b7', x, 11.72, k % 4 === 2 ? 0.0 : 0.1, 0.17, 0.02, 0.032, 0, Math.PI * 2, 12); q.ball('#cfc4b7', [x + 0.25, 11.72, 0.024], [0.07, 0.1, 0.01], 5); } }); q.box(RUST14, 0, L, 14.75, 14.95, 0, 0.015); q.detail(0.05, () => { for (let k = 0; k < 26; k++) q.box(PAPER14, 0.05 + k * 0.25, 0.17 + k * 0.25, 14.8, 14.9, 0.015, 0.02); });
      dormers(q, 'a14', [1.6, 3.25, 4.9], 15.9, { w: 1.45, h: 1.35, back: 2.6, wall: '#cdc8bd', roof: '#4b4c4b', sash: WHITE, rows: 1, gable: 0.85 }, -0.45);
    },
  }],
  rows: [
    { y: [4.75, 8.95], at: [] }, { y: [8.95, 12.2], w: 1.02, lo: 9.05, hi: 10.8, frame: 0.09, sill: true, sash: [2, 3] }, { y: [12.2, 15.65], w: 1.0, lo: 12.5, hi: 14.05, frame: 0.09, sill: true, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [8.8, 9.02], d: 0.14, under: 'none' }, { is: 'cornice', y: [12.0, 12.4], d: 0.24, under: 'none' }, { is: 'cornice', y: [14.95, 15.66], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- no. 16, Hotel Römischer Kaiser: rose plaster full of white stucco

const PINK16: Mat = '#cfb2a2', TAN16: Mat = '#c3b294', SUGAR: Mat = '#cbc2b4', X16 = even(1.25, 12.25, 6);
export const A16 = house({
  key: 'jo16', house: 'r2375209', photos: ['commons:Annagasse Hotel Römischer Kaiser 1.jpg', 'commons:Annagasse 15.JPG'],
  top: 20.0, foot: 4.5, wall: PINK16, trim: TAN16, sashes: WHITE, ground: { foot: [0.7, 0.05, '#b5a796'] },
  sides: [{
    edges: [0], L: 13.5, x: X16, holes: [{ x: 6.75, w: 1.7, lo: -1, hi: 3.25, arch: true, as: 'none', open: true, ring: 0.22, out: 0.1 }], bays: shops([1.6, 3.9, 9.6, 11.9], { w: 1.45, hi: 3.05, lo: 0.75, kind: 'hotel', n: 1, m: 'metal#dcd8cc' }),
    draw: (q, L) => {
      const c = 6.75; opening(q, { x: c, w: 1.7, lo: -0.05, hi: 3.25, arch: true, as: 'door', m: WHITE, light: 'glass', ring: 0 }, TAN16, 0); q.shop('hotel', c - 0.75, c + 0.75, 0.05, 2.3, -0.24, { frame: WHITE, door: true }); for (const x of [1.6, 3.9, 9.6, 11.9]) { for (const s of [-1, 1]) q.box(TAN16, x + s * 0.82 - 0.09, x + s * 0.82 + 0.09, 0.6, 3.05, 0, 0.07); q.box(TAN16, x - 0.95, x + 0.95, 3.05, 3.25, 0, 0.1); }
      for (const x of [3.0, 10.7]) letters(q, 'metal#a8854a', 'HOTEL RÖMISCHER KAISER', x, 3.8, 0.34, 0.04, 4.9, 0.04, false); for (const s of [-1, 1]) bracket(q, TAN16, c + s * 1.15, 3.3, 4.25, 0, 0.8, 0.3);
      // balcony with a solid front full of leaves
      q.run([[c - 1.7, 0], [c - 1.7, 0.6], [c - 0.8, 0.95], [c + 0.8, 0.95], [c + 1.7, 0.6], [c + 1.7, 0]], [[-0.6, 4.2], [0.02, 4.24], [0.1, 4.36], [0, 4.46], [0, 5.05], [0.1, 5.12], [0.1, 5.24], [-0.14, 5.26], [-0.14, 4.46]], TAN16); q.detail(0.08, () => { for (let k = -4; k <= 4; k++) q.arc(SUGAR, c + k * 0.18, 4.75, 0.05, 0.1, 0.93, 0.98, 0, Math.PI * 1.6, 8); });
      for (const [i, x] of X16.entries()) { shellHood(q, TAN16, x, 7.35, 0.88); stucco(q, SUGAR, x, 8.75, 1.2, 0.8); stucco(q, SUGAR, x, 12.35, 1.2, 0.7); stucco(q, SUGAR, x, 15.75, 1.1, 0.5); if (i < 1 || i > 4) q.box(SUGAR, x - 0.6, x + 0.6, 4.6, 4.85, 0, 0.05); }
      hanging(q, 13.2, 6.6, 0.75, 4.4, '#dcd8cc', '#a8854a', [...'HOTEL'], false, 0.25); lantern(q, 12.95, 3.0); pipe(q, L - 0.02, 19.2, 'metal#a08a7c');
    },
  }],
  rows: [
    { y: [4.5, 8.2], w: 1.15, lo: 5.05, hi: 7.15, frame: 0.12, sash: [2, 3] }, { y: [8.2, 12.0], w: 1.12, lo: 9.3, hi: 11.3, frame: 0.12, head: 'slab', frieze: 0.12, out: 0.2, sash: [2, 3] }, { y: [12.0, 15.4], w: 1.12, lo: 12.85, hi: 14.75, frame: 0.12, head: 'slab', frieze: 0.1, out: 0.18, sash: [2, 3] }, { y: [15.4, 20.0], w: 1.08, lo: 16.1, hi: 17.6, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.3, 4.5], d: 0.08 }, { is: 'belt', y: [8.16, 8.3], d: 0.09 }, { is: 'cornice', y: [18.85, 20.02], d: 0.65, under: 'none' }, { is: 'flag', at: [1.6], y: 5.4, z: 0.4, flag: { m: ['#9c2636'], pole: 2.7, rise: 40, w: 1.35, h: 2.9, s: 'HOTEL', ink: '#d9b45c' } }],
});

// ---------------------------------------------------------------- no. 18: pale green between white strips, brown windows

const MINT18: Mat = '#c0c9be', CHALK18: Mat = '#d0d0cc', BRN18: Mat = 'sash#5d443a', X18 = even(1.6, 21.5, 8);
export const A18 = house({
  key: 'jo18', house: 'r2375211', photos: ['commons:Annagasse 16.JPG', 'commons:Annagasse 12.JPG'],
  top: 23.7, foot: 4.75, wall: CHALK18, trim: CHALK18, sashes: BRN18, base: '#bdc6bb', ground: { course: 0.5, len: 60, deep: 0.03, from: 0.65, to: 4.0, foot: [0.6, 0.05, '#a4a9a0'] },
  sides: [{
    edges: [0], L: 23.1, x: X18, holes: [{ x: X18[4], w: 1.8, lo: -1, hi: 3.3, arch: true, as: 'door', m: 'sash#2b3a34', light: 'glass', ring: 0 }], bays: [...shops([X18[0], X18[1], X18[2]], { w: 1.15, hi: 2.9, lo: 0.75, kind: 'restaurant', n: 1, m: 'metal#d9d6cc' }), { x: X18[5], w: 1.25, hi: 3.0, kind: 'fashion', n: 1, doors: [0], m: 'metal#d9d6cc' }, { x: X18[6], w: 1.35, hi: 3.1, lo: 0.4, kind: 'fashion', n: 1, m: 'metal#d9d6cc' }, { x: X18[7] - 0.1, w: 1.9, hi: 3.2, kind: 'art', n: 2, doors: [1], m: 'metal#d9d6cc' }],
    draw: (q, L) => {
      const S: Mat = '#7f7565', c = X18[4]; hem(q, S, { x: c, w: 1.8, lo: 0, hi: 3.3, rise: 0.9 }, 0, 0.3, 0.12); for (const s of [-1, 1]) { q.box(S, c + s * 1.06 - 0.16, c + s * 1.06 + 0.16, -0.5, 2.4, 0, 0.12); q.pilaster(S, c + s * 1.42, 0.3, 0, 3.65, 0, 0.22); } ledge(q, S, c - 1.8, c + 1.8, 0.1, [[0, 3.6], [0.24, 3.75], [0.42, 3.98], [0, 4.06]]);
      const strips = [0.3, ...X18.slice(1).map((v, i) => (v + X18[i]) / 2), L - 0.3]; for (const [i, x] of strips.entries()) { const w = i && i < strips.length - 1 ? 0.42 : 0.16; for (const [a, b] of [[5.2, 8.35], [9.0, 12.0], [12.65, 15.5], [16.1, 18.8], [19.4, 21.8]]) q.box(MINT18, x - w, x + w, a, b, 0, 0.025); }
      for (const x of [X18[0], X18[1], X18[2], X18[5], X18[6], X18[7] - 0.1]) q.box(CHALK18, x - 0.16, x + 0.16, 3.2, 3.7, 0, 0.14); hanging(q, L - 0.45, 7.0, 0.7, 4.2, '#dcd8cc', '#a8854a', [...'HOTEL'], false, 0.25); lantern(q, L - 0.45, 3.2); for (const x of X18) q.box('#c6c6c1', x - 0.62, x + 0.62, 8.45, 8.75, 0.02, 0.07);
    },
  }],
  rows: [
    { y: [4.75, 8.4], w: 1.15, lo: 5.35, hi: 7.4, frame: 0.12, head: 'slab', frieze: 0.18, out: 0.26, sash: [2, 3], bays: { 3: { head: 'gable', rise: 0.32 }, 4: { head: 'segment', rise: 0.3 }, 5: { head: 'gable', rise: 0.32 } } }, { y: [8.4, 12.1], w: 1.12, lo: 9.05, hi: 11.05, frame: 0.12, head: 'slab', frieze: 0.18, out: 0.24, sash: [2, 3], bays: { 1: { head: 'segment', rise: 0.28 }, 4: { head: 'segment', rise: 0.28 } } },
    { y: [12.1, 15.6], w: 1.1, lo: 12.7, hi: 14.6, frame: 0.12, head: 'slab', frieze: 0.14, out: 0.2, sash: [2, 3], bays: { 2: { head: 'segment', rise: 0.26 }, 5: { head: 'segment', rise: 0.26 } } }, { y: [15.6, 18.9], w: 1.08, lo: 16.1, hi: 17.9, frame: 0.12, sash: [2, 3] }, { y: [18.9, 23.7], w: 1.05, lo: 19.4, hi: 20.9, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.45, 4.9], d: 0.24, under: 'none', m: CHALK18 }, { is: 'cornice', y: [22.2, 23.72], d: 0.75, under: 'none' }],
});

// ---------------------------------------------------------------- no. 11, Zur schwarzen Katze, corner of Seilerstätte: grey, brown box windows, fields between the storeys

const FOG: Mat = '#c5c3bd', FOG2: Mat = '#b7b4ac', BROWN11: Mat = 'sash#4b3b35', X11a = even(1.7, 30.8, 10), X11s = even(1.6, 19.2, 8);
export const A11 = house({
  key: 'jo11', house: 'r2013465', photos: ['commons:Seilerstätte 28 Schwarze Katze.jpg', 'commons:Annagasse Haus der Musik.jpg'],
  top: 17.75, foot: 4.4, wall: FOG, trim: FOG2, sashes: BROWN11, rough: FOG, ground: { course: 0.55, len: 1.3, deep: 0.025, from: 0.6, to: 4.2, foot: [0.55, 0.06, '#a19e96'] },
  sides: [
    { edges: [2], L: 32.5, x: X11a, holes: X11a.map((x, i): Hole => (i === 5 ? { x, w: 1.7, lo: -1, hi: 3.1, as: 'door', m: BROWN11, light: 'glass', ring: 0.16 } : { x, w: 1.2, lo: 1.0, hi: 2.95, as: 'sash', m: BROWN11, ring: 0.12, sill: true, bars: true })), draw: (q) => { for (const x of [X11a[1] + 1.6, X11a[3] + 1.6]) { q.limb(IRON, [x, 3.4, 0], [x, 3.4, 0.4], 0.02, 0.02, 4); q.ball('glow#e3c58d', [x, 3.25, 0.45], 0.2, 9); } } },
    {
      edges: [1], L: 20.8, x: X11s, holes: [{ x: X11s[3] + 0.7, w: 1.8, lo: -1, hi: 3.3, arch: true, as: 'door', m: 'sash#5a3b2a', light: 'wood', ring: 0.2, out: 0.12 }], bays: [{ x: 4.3, w: 5.4, hi: 3.0, lo: 0.6, kind: 'gift', n: 4, doors: [3], m: 'metal#c7c5bd' }, { x: 15.6, w: 7.6, hi: 3.3, lo: 0.5, kind: 'home', n: 5, doors: [2], m: 'sash#6b2325', z: -0.05 }],
      draw: (q) => {
        letters(q, '#a5392f', 'PAPIER LAMMER', 4.3, 3.6, 0.56, 0.06, 5.0, 0.08, false); const r: Mat = 'sash#6b2325'; q.box(r, 11.7, 19.5, 3.3, 4.25, 0, 0.24, true); ledge(q, r, 11.7, 19.5, 0.24, [[0, 4.15], [0.12, 4.24], [0.24, 4.4], [0, 4.45]]); q.detail(0.1, () => { for (let k = 0; k < 13; k++) q.box(['#7fa79c', '#b6b05c', '#6d8f98', '#c9c3a6'][(k * 7) % 4], 11.95 + k * 0.57, 12.42 + k * 0.57, 3.5 + (k % 3) * 0.05, 3.95 + (k % 2) * 0.08, 0.24, 0.25); }); for (const x of [11.85, 19.35]) q.box(r, x - 0.12, x + 0.12, -0.5, 3.3, 0, 0.18);
        const c = X11s[3] + 0.7, S = FOG2; for (const s of [-1, 1]) { q.pilaster(S, c + s * 1.25, 0.34, 0, 3.5, 0, 0.24); } const o = Array.from({ length: 13 }, (_, i): Pt2 => { const t = -1 + i / 6; return [c + t * 1.6, 3.85 + (Math.abs(t) < 0.5 ? 0.55 * Math.cos(t * Math.PI) ** 0.6 : 0)]; }); for (let i = 0; i < 12; i++) q.limb(S, [...o[i], 0.28], [...o[i + 1], 0.28], 0.12, 0.12, 6);
        corner(q, FOG2, 0, 1, 4.7, 16.6, 0.8, 0.55, 0.05); corner(q, FOG2, 20.8, -1, 4.7, 16.6, 0.8, 0.55, 0.05);
      },
    },
  ],
  rows: [
    { y: [4.4, 9.1], w: 1.3, lo: 5.3, hi: 8.05, frame: 0.12, sill: true, head: 'slab', frieze: 0.2, out: 0.26, sash: [2, 3] }, { y: [9.1, 13.1], w: 1.25, lo: 10.0, hi: 12.1, frame: 0.12, sill: true, apron: 'panel', head: 'slab', frieze: 0.18, out: 0.24, sash: [2, 3] }, { y: [13.1, 17.75], w: 1.2, lo: 13.85, hi: 15.5, frame: 0.12, sill: true, apron: 'panel', sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.3, 4.75], d: 0.26, under: 'none' }, { is: 'cornice', y: [16.65, 17.76], d: 0.8, under: 'none' }],
});

// ---------------------------------------------------------------- no. 20, Haus der Musik: scored blocks below, swung hoods, round balconies at the corner

const BEIGE20: Mat = '#c8c0b6', BEIGE20B: Mat = '#cec7be', SASH20: Mat = 'sash#d5d1c9', X20a = even(1.8, 35.5, 11), X20s = [1.6, 4.6, 7.6, 10.7, 15.2, 20.0, 23.1, 26.2, 29.3, 34.0, 38.4, 43.6, 49.4], X20k = [1.8, 5.0, 8.2];
const swing20 = (q: Part, x: number, y: number): void => stamp(q, 'jo swing20', x, y, 0, (p) => { const o: Pt2[] = [[-1.0, 0.42], [-0.7, 0.45], [-0.45, 0.72], [0, 0.86], [0.45, 0.72], [0.7, 0.45], [1.0, 0.42]]; p.prism(BEIGE20B, [[-0.8, 0], [0.8, 0], [0.8, 0.42], [0.42, 0.68], [0, 0.8], [-0.42, 0.68], [-0.8, 0.42]], 0, 0.08); for (let i = 0; i < 6; i++) p.limb(BEIGE20B, [...o[i], 0.2], [...o[i + 1], 0.2], 0.085, 0.085, 5); p.detail(0.1, () => { p.ball(BEIGE20B, [0, 0.4, 0.12], [0.18, 0.2, 0.08], 7); for (const s of [-1, 1]) p.ball(BEIGE20B, [s * 0.36, 0.24, 0.1], [0.14, 0.09, 0.05], 6); }); });
/** half round balcony of iron on a stone foot */
const round20 = (q: Part, x: number, y: number): void => { const f = Array.from({ length: 9 }, (_, i): Pt2 => { const a = Math.PI - (i * Math.PI) / 8; return [x + Math.cos(a) * 1.35, 0.05 + Math.sin(a) * 1.05]; }); q.run(f, [[-0.95, y - 0.85], [-0.6, y - 0.6], [-0.15, y - 0.25], [0.05, y - 0.12], [0.08, y], [-1.0, y + 0.02]], BEIGE20B); for (let i = 0; i < 8; i++) q.on(f[i], f[i + 1], (p, l) => rails(p, IRON, 0, l, y, 0.95, 0, 0.15, 0.04)); };
const plain20 = (xs: number[]): Hole[] => same<Hole>(xs, { w: 1.15, lo: 1.2, hi: 3.0, as: 'sash', m: SASH20, ring: 0.1, sill: true });
export const A20 = house({
  key: 'jo20', house: 'w177923887', photos: ['commons:Annagasse Haus der Musik.jpg', 'commons:HDM Außenansicht hoch.JPG', 'commons:Annagasse 16.JPG'],
  top: 21.3, foot: 4.1, wall: BEIGE20, trim: BEIGE20B, rough: BEIGE20, sashes: SASH20, ground: { course: 0.58, len: 1.35, deep: 0.02, from: 0.6, to: 4.0, foot: [0.55, 0.06, '#a59d93'] },
  sides: [
    { edges: [4], L: 10.1, x: X20k, holes: plain20(X20k) },
    {
      edges: [3, 2], L: 52.3, x: X20s, holes: [...plain20([X20s[0], X20s[2], X20s[3], X20s[5]]), { x: X20s[4], w: 2.8, lo: -1, hi: 3.55, as: 'way', deep: 8, m: '#b9ab98', rise: 0.8, ring: 0 }], bays: [{ x: X20s[1], w: 1.9, hi: 3.1, lo: 0.6, kind: 'music', n: 1, m: 'metal#5b6366' }, { x: X20s[6], w: 2.2, hi: 3.1, lo: 0.6, kind: 'music', n: 2, m: 'metal#a9aaa5' }, { x: X20s[8], w: 2.6, hi: 3.3, kind: 'music', n: 2, doors: [0, 1], m: 'metal#2f6a96' }, { x: X20s[10] - 0.9, w: 2.8, hi: 3.5, kind: 'tech', n: 2, doors: [0], m: 'metal#2f6a96', board: 'SENNHEISER', bh: 0.5, ink: '#d6e2ea' }, { x: X20s[12], w: 2.0, hi: 2.9, lo: 0.8, kind: 'gift', n: 1, m: 'metal#5b6366' }],
      draw: (q, L) => {
        const c = X20s[4], S = BEIGE20B; hem(q, S, { x: c, w: 2.8, lo: 0, hi: 3.55, rise: 0.8 }, 0, 0.3, 0.14); for (const s of [-1, 1]) { q.box(S, c + s * 1.75 - 0.24, c + s * 1.75 + 0.24, -0.5, 3.6, 0, 0.3); q.arc(S, c + s * 1.35, 4.35, 0, 0.42, 0, 0.42, 0, Math.PI * 2, 14); const o: Pt2[] = [[c + s * 2.3, 3.7], [c + s * 2.3, 3.95], [c + s * 1.3, 4.78], [c + s * 1.0, 4.3], [c + s * 1.5, 3.7]]; q.prism(S, s < 0 ? o : o.reverse(), 0, 0.4); }
        for (const [k, t] of ['HAUS', 'DER', 'MUSIK'].entries()) letters(q, 'metal#c0a04e', t, c - 1.75, 7.0 - k * 0.5, 0.42, 0.06, 1.7, 0.07, false); for (const y of [4.3, 9.35]) round20(q, X20s[12], y); for (const x of X20s) swing20(q, x, 12.2); corner(q, S, L, -1, 4.4, 20.0, 0.9, 0.6, 0.05); hanging(q, 0.4, 7.2, 0.55, 5.6, '#d5d8dc', '#3a6da3', [...'HAUSDERMUSIK'], false, 0.25);
      },
    },
    { edges: [1, 0], L: 37.3, x: X20a, holes: plain20(X20a.filter((_, i) => i !== 4)), bays: [{ x: X20a[4], w: 1.6, hi: 3.0, kind: 'hotel', n: 1, doors: [0], m: 'metal#54585a' }], draw: (q) => { for (const x of X20a) swing20(q, x, 12.2); corner(q, BEIGE20B, 0, 1, 4.4, 20.0, 0.9, 0.6, 0.05); hanging(q, 1.1, 8.6, 0.55, 5.6, '#d5d8dc', '#3a6da3', [...'HAUSDERMUSIK'], false, 0.25); } },
  ],
  rows: [
    { y: [4.1, 8.35], w: 1.25, lo: 4.95, hi: 7.1, face: 'rough', course: 0.58, len: 1.35, deep: 0.02, frame: 0.12, sill: true, head: 'slab', frieze: 0.12, out: 0.2, sash: [2, 3] }, { y: [8.35, 13.2], w: 1.25, lo: 9.6, hi: 12.05, frame: 0.12, sill: true, sash: [2, 3] }, { y: [13.2, 17.0], w: 1.22, lo: 13.85, hi: 15.9, frame: 0.12, sill: true, apron: 'carved', head: 'slab', frieze: 0.16, out: 0.24, sash: [2, 3] }, { y: [17.0, 21.3], w: 1.18, lo: 17.75, hi: 19.35, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.0, 4.2], d: 0.08 }, { is: 'cornice', y: [8.0, 8.85], d: 0.26, under: 'none' }, { is: 'cornice', y: [20.2, 21.32], d: 0.75, under: 'corbels', step: 0.62 }],
});

