import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { sitting } from './stephansplatzFigures';
import { mask } from '../../heroes/ringOrnament';
import { corner } from './franziskanerPlatz';
import { lantern, letters, type Hole } from './herrengassePieces';
import { hem, ledge } from './kaerntnerPieces';
import { even, house, pipe, same, shops } from './viertelKit';

/** Ballgasse, Blumenstockgasse and Rauhensteingasse. */

const IRON: Mat = 'iron#26282b';
/** round or square sign on an iron arm, read from both sides */
export function hanging(q: Part, x: number, y: number, w: number, h: number, m: Mat, ink: Mat, lines: string[], round = false, z = 0.3): void {
  q.limb(IRON, [x, y + h / 2 + 0.12, 0], [x, y + h / 2 + 0.12, z + w], 0.022, 0.022, 5); q.limb(IRON, [x, y + h / 2 - 0.35, 0], [x, y + h / 2 + 0.12, z * 0.9], 0.016, 0.016, 4);
  for (const s of [-1, 1]) q.on(s < 0 ? [x - 0.035, z] : [x + 0.035, z + w], s < 0 ? [x - 0.035, z + w] : [x + 0.035, z], (p, l) => { if (round) { p.arc(m, l / 2, y, 0, h / 2, -0.035, 0, 0, Math.PI * 2, 20); p.arc(ink, l / 2, y, h * 0.43, h * 0.46, 0, 0.006, 0, Math.PI * 2, 20); } else p.box(m, 0, l, y - h / 2, y + h / 2, -0.035, 0); lines.forEach((t, i) => { const k = (h * (round ? 0.6 : 0.82)) / lines.length; letters(p, ink, t, l / 2, y + ((lines.length - 1) / 2 - i) * k, k * 0.68, 0.004, w * (round ? 0.72 : 0.86), 0.003); }); });
}

// ---------------------------------------------------------------- Blumenstockgasse 5: lilac grey, the inn Kaiserstadt

const LILAC: Mat = '#c5c2c6', PALE5: Mat = '#cfccc9', XB5 = even(1.75, 23.6, 8), XB3 = even(1.6, 9.8, 4), WIN5: Mat = 'sash#e0ded9';
export const B5 = house({
  key: 'frb5', house: 'r2468788', photos: ['commons:Blumenstockgasse 02.JPG', 'commons:Blumenstockgasse 03.JPG', 'commons:Blumenstockgasse 04.JPG', 'commons:Wien 01 Blumenstockgasse b.jpg'],
  top: 20.35, foot: 4.85, wall: LILAC, trim: PALE5, sashes: WIN5, ground: { course: 0.48, len: 60, deep: 0.03, from: 0.75, to: 4.0, foot: [0.7, 0.06, '#a9a5a3'] },
  sides: [
    {
      edges: [0], names: [[24, 'Cafe Neko', 'cafe']], L: 25.4, x: XB5, bays: [{ x: 1.8, w: 1.7, hi: 3.0, lo: 0.7, kind: 'restaurant', n: 1, m: 'sash#7a5536' }, { x: 5.6, w: 2.1, hi: 3.3, arch: true, kind: 'restaurant', n: 2, doors: [0, 1], m: 'sash#5d3f29' }, { x: 9.0, w: 1.4, hi: 3.0, lo: 0.7, kind: 'restaurant', n: 1, m: 'sash#7a5536' }, { x: 17.9, w: 1.3, hi: 3.0, lo: 0.7, kind: 'restaurant', n: 1, m: 'sash#7a5536' }],
      holes: [{ x: 12.0, w: 1.3, lo: 0.9, hi: 2.95, as: 'sash', m: 'sash#7a5536', ring: 0.08 }, { x: 14.9, w: 1.5, lo: -1, hi: 3.25, arch: true, as: 'door', m: 'sash#4a3626', light: 'glass', ring: 0.18 }, ...same<Hole>([20.7, 23.6], { w: 1.15, lo: 0.9, hi: 2.9, as: 'sash', m: WIN5, ring: 0.1, sill: true })],
      draw: (q) => {
        q.box('#e2ddcf', 3.9, 7.7, 3.55, 4.25, 0.02, 0.16); letters(q, '#3b3733', 'RISTORANTE', 6.0, 4.05, 0.24, 0.165, 1.9, 0.004); letters(q, '#3b3733', 'IL MELOGRANO', 6.0, 3.74, 0.24, 0.165, 2.8, 0.004); q.ball('#8b2d27', [4.35, 3.92, 0.17], [0.16, 0.2, 0.02], 7);
        hanging(q, 8.1, 3.9, 0.95, 0.95, '#1f4a35', '#e0dccf', ['Il', 'Melograno'], true); for (const x of [3.9, 7.4]) { q.box('sash#2e4a3b', x - 0.24, x + 0.24, 1.5, 2.3, 0, 0.16); q.box('#d8d4c4', x - 0.17, x + 0.17, 1.6, 2.15, 0.16, 0.165); }
        const c = 14.9; hem(q, PALE5, { x: c, w: 1.5, lo: 0, hi: 3.25, rise: 0.75 }, 0.2, 0.34, 0.12); pipe(q, 25.3, 19.6, 'metal#7c7f83');
      },
    },
    { edges: [11], L: 11.4, x: XB3, holes: same<Hole>(XB3, { w: 1.15, lo: 1.0, hi: 2.9, as: 'sash', m: WIN5, ring: 0.1, sill: true, bars: true }) },
  ],
  rows: [
    { y: [4.85, 9.0], w: 1.25, lo: 5.4, hi: 7.7, head: 'slab', frieze: 0.18, out: 0.24, frame: 0.15, sash: [2, 3] }, { y: [9.0, 12.6], w: 1.22, lo: 9.55, hi: 11.55, head: 'slab', frieze: 0.12, out: 0.2, frame: 0.15, sash: [2, 3] },
    { y: [12.6, 16.1], w: 1.2, lo: 13.15, hi: 15.0, frame: 0.14, sash: [2, 3] }, { y: [16.1, 20.35], w: 1.15, lo: 16.65, hi: 18.2, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.55, 4.95], d: 0.24, under: 'none' }, { is: 'belt', y: [8.85, 9.05], d: 0.07 }, { is: 'belt', y: [12.45, 12.65], d: 0.09 }, { is: 'belt', y: [15.95, 16.12], d: 0.07 }, { is: 'cornice', y: [19.5, 20.36], d: 0.48, under: 'none' }],
});

// ---------------------------------------------------------------- Ballgasse 4: pale blue plaster with sand coloured frames, brown shutters below

const CHILL: Mat = '#cdced0', SAND4: Mat = '#c3b494', XB4 = even(1.55, 14.65, 6), BROWN: Mat = 'sash#4a2b26';
export const B4 = house({
  key: 'frb4', house: 'r1570358', photos: ['commons:Ballgasse 4-IMG 3022.JPG', 'commons:Ballgasse4.jpg', 'commons:Wien 01 Ballgasse a.jpg'],
  top: 17.9, foot: 4.6, wall: CHILL, trim: SAND4, sashes: 'sash#e2e0da', base: '#d0cbbd', ground: { foot: [0.6, 0.05, '#b8ad96'] },
  sides: [{
    edges: [3], L: 16.2, x: XB4, bays: [...shops([1.5, 4.1], { w: 1.4, hi: 3.0, arch: true, kind: 'home', n: 1, doors: [0], m: BROWN }), { x: 9.5, w: 1.75, hi: 3.15, arch: true, kind: 'art', n: 2, doors: [0], m: BROWN }, { x: 13.6, w: 1.95, hi: 3.2, lo: 0.5, arch: true, kind: 'art', n: 1, m: BROWN }], holes: [{ x: 6.7, w: 1.4, lo: -1, hi: 3.1, arch: true, as: 'door', m: BROWN, light: 'glass', ring: 0.2 }],
    draw: (q) => {
      for (const [x, w] of [[1.5, 1.4], [4.1, 1.4], [9.5, 1.75], [13.6, 1.95]] as Pt2[]) { hem(q, SAND4, { x, w, lo: 0, hi: 3.0 + (w > 1.5 ? 0.17 : 0), rise: w / 2 }, 0, 0.2, 0.06); for (const s of [-1, 1]) q.on(s < 0 ? [x - w / 2 - 0.72, 0.42] : [x + w / 2, 0.06], s < 0 ? [x - w / 2, 0.06] : [x + w / 2 + 0.72, 0.42], (p, l) => { p.box(BROWN, 0, l, 0.12, 2.9, -0.03, 0.03, true); p.detail(0.08, () => { for (const [a, b] of [[0.3, 1.0], [1.15, 1.9], [2.05, 2.75]]) p.box(BROWN, 0.1, l - 0.1, a, b, 0.03, 0.055); }); }); }
      const c = 6.7, o: Pt2[] = Array.from({ length: 13 }, (_, i) => { const t = -1 + i / 6; return [c + t * 1.25, 3.62 + (1 - t * t) * 0.62]; }); q.prism('#d3cbb8', [[c - 1.25, 3.6], [c + 1.25, 3.6], ...[...o].reverse()], 0, 0.08); for (let i = 0; i < 12; i++) q.limb(SAND4, [...o[i], 0.16], [...o[i + 1], 0.16], 0.1, 0.1, 6); ledge(q, SAND4, c - 1.35, c + 1.35, 0, [[0, 3.42], [0.16, 3.5], [0.24, 3.62], [0, 3.66]]);
      hanging(q, 11.6, 3.95, 1.3, 0.5, '#a8772f', '#3a2c1c', ['FRANEK']); sitting(q, 'hygieia', 'metal#b8923f', 11.6, 2.6, 0.95, 0.46, Math.PI / 2); for (const s of [-1, 1]) q.limb(IRON, [11.6, 3.45, 0.95 + s * 0.1], [11.6, 3.7, 0.95 + s * 0.1], 0.008, 0.008, 3); pipe(q, 16.1, 17.3, 'metal#8d9294'); corner(q, SAND4, 16.2, -1, 4.8, 17.0, 0.02, 12);
    },
  }],
  rows: [
    { y: [4.6, 8.4], w: 1.25, lo: 5.15, hi: 7.3, frame: 0.2, sash: [2, 3] }, { y: [8.4, 11.7], w: 1.2, lo: 9.0, hi: 10.75, frame: 0.18, head: 'slab', frieze: 0.12, out: 0.2, sash: [2, 3] },
    { y: [11.7, 14.9], w: 1.18, lo: 12.2, hi: 13.85, frame: 0.18, head: 'slab', frieze: 0.1, out: 0.18, sash: [2, 3] }, { y: [14.9, 17.9], w: 1.1, lo: 15.35, hi: 16.55, frame: 0.14, sill: false, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.5, 4.66], d: 0.07 }, { is: 'cornice', y: [8.0, 8.55], d: 0.24, under: 'none', m: '#bfb090' }, { is: 'belt', y: [15.05, 15.2], d: 0.05 }, { is: 'cornice', y: [17.05, 17.92], d: 0.5, under: 'none', m: '#c6b99c' }],
});

// ---------------------------------------------------------------- Ballgasse 6, Zum alten Blumenstock: old brown plaster over a yellow ground floor

const OLD: Mat = '#a89879', OLD2: Mat = '#a39272', BUTTER: Mat = '#cdc199', FIR: Mat = 'sash#23423a', X6a = [1.9, 5.2, 8.5], X6b = [1.8, 3.05, 6.3, 9.8, 13.2, 16.5];
export const B6 = house({
  key: 'frb6', house: 'r1570361', photos: ['commons:Ballgasse 6-IMG 3008.JPG', 'commons:Ballgasse 11 Nr. 6.JPG', 'commons:Ballgasse6.jpg'],
  top: 18.05, foot: 4.1, wall: OLD, trim: OLD2, sashes: 'sash#e2e0d9', base: BUTTER, ground: { foot: [0.45, 0.06, '#9b917c'] },
  sides: [
    { edges: [3], L: 10.4, x: X6a, holes: same<Hole>(X6a, { w: 1.1, lo: 1.0, hi: 2.85, as: 'sash', m: 'sash#e2e0d9', ring: 0.1, sill: true, bars: true }) },
    {
      edges: [2], names: [[15.6, 'All Reis', 'restaurant']], L: 18.5, x: X6b, holes: [{ x: 2.4, w: 2.5, lo: -1, hi: 3.0, as: 'door', m: FIR, rise: 0.4, ring: 0.16 }], bays: [{ x: 6.3, w: 1.35, hi: 2.85, kind: 'restaurant', n: 1, doors: [0], m: 'sash#3b2a20' }, { x: 9.1, w: 1.3, hi: 2.85, lo: 0.75, kind: 'restaurant', n: 1, m: 'sash#3b2a20' }, { x: 12.2, w: 1.35, hi: 2.85, kind: 'restaurant', n: 1, doors: [0], m: 'sash#3b2a20' }, { x: 15.6, w: 2.2, hi: 2.85, lo: 0.75, kind: 'restaurant', n: 2, m: 'sash#3b2a20' }],
      draw: (q) => {
        letters(q, '#4d4636', 'RESTAURANT BUKOWINA', 2.4, 3.55, 0.24, 0.04, 2.9, 0.04); ledge(q, BUTTER, 0.8, 4.0, 0, [[0, 3.72], [0.14, 3.8], [0.18, 3.9], [0, 3.94]]);
        for (const x of [5.25, 7.35, 8.1, 10.1, 11.2, 13.25]) { q.box(FIR, x - 0.33, x + 0.33, 0.5, 2.8, 0, 0.07); q.detail(0.06, () => { for (let k = 0; k < 9; k++) q.box('#9fae9a', x - 0.24, x + 0.24 - ((k * 7) % 4) * 0.07, 2.5 - k * 0.2, 2.53 - k * 0.2, 0.07, 0.074); }); } hanging(q, 0.5, 3.6, 0.7, 0.7, '#c08a3a', '#4b3a22', [], true);
      },
    },
  ],
  rows: [
    { y: [4.1, 7.9], w: 0.98, lo: 4.75, hi: 6.85, frame: 0.1, sash: [2, 2], bays: { 2: { w: 1.25 }, 3: { w: 1.25 }, 4: { w: 1.25 }, 5: { w: 1.25 } } }, { y: [7.9, 11.3], w: 0.95, lo: 8.75, hi: 10.55, frame: 0.1, head: 'slab', frieze: 0.1, out: 0.22, sash: [2, 3], bays: { 2: { w: 1.2 }, 3: { w: 1.2 }, 4: { w: 1.2 }, 5: { w: 1.2 } } },
    { y: [11.3, 14.6], w: 0.95, lo: 11.9, hi: 13.65, frame: 0.1, head: 'slab', frieze: 0.1, out: 0.2, sash: [2, 3], bays: { 2: { w: 1.2 }, 3: { w: 1.2 }, 4: { w: 1.2 }, 5: { w: 1.2 } } }, { y: [14.6, 18.05], w: 0.9, lo: 15.05, hi: 16.3, frame: 0.1, sash: [2, 2], bays: { 2: { w: 1.15 }, 3: { w: 1.15 }, 4: { w: 1.15 }, 5: { w: 1.15 } } },
  ],
  members: [
    { is: 'cornice', y: [4.0, 4.3], d: 0.14, under: 'none', m: BUTTER }, { is: 'cornice', y: [7.4, 7.95], d: 0.3, under: 'none' }, { is: 'belt', y: [14.5, 14.66], d: 0.06 }, { is: 'cornice', y: [17.2, 18.06], d: 0.45, under: 'none' }, { is: 'pilaster', line: 1, at: [1.5, 2.5, 3.5, 4.5], w: 0.5, y: [4.3, 7.4], d: 0.08, order: 'plain' },
    { is: 'awning', line: 1, over: [1.7, 3.35], y: 3.25, awning: { m: '#a99c86', d: 2.2, drop: 0.55, valance: 0.3, cut: 'scallops', s: 'wein u. bier', ink: '#36594a' } }, { is: 'awning', line: 1, over: [3.4, 5.4], y: 3.25, awning: { m: '#a99c86', d: 2.2, drop: 0.55, valance: 0.3, cut: 'scallops', s: 'zum neuen Blumenstock', ink: '#36594a' } },
  ],
});

// ---------------------------------------------------------------- Ballgasse 8, hostel of the joiners: the lane bends in front of it

const MIST: Mat = '#c9cac3', X8a = even(1.5, 12.7, 5), X8b = even(1.4, 12.5, 5), WIN8: Mat = 'sash#dfded8';
export const B8 = house({
  key: 'frb8', house: 'w170278538', photos: ['commons:Ballgasse 8-IMG 3002.JPG', 'commons:Ballgasse 15.JPG', 'commons:Wien Innere Stadt Ballgasse 8 949.jpg'],
  top: 16.65, foot: 4.3, wall: MIST, trim: '#cfcfc8', rough: MIST, sashes: WIN8, ground: { course: 0.55, len: 60, deep: 0.025, from: 0.5, to: 4.2, foot: [0.45, 0.05, '#a6a79f'] },
  sides: [
    {
      edges: [1], L: 14.3, x: X8a, holes: [{ x: 12.0, w: 2.35, lo: -1, hi: 3.0, as: 'door', m: 'sash#1f3a30', rise: 0.55, ring: 0 }, ...same<Hole>([1.6, 4.3, 7.0], { w: 1.15, lo: 0.85, hi: 2.6, as: 'sash', m: 'sash#2e3130', ring: 0.08, bars: true })], bays: [],
      draw: (q) => {
        const S: Mat = '#b3aa9b', c = 12.0; for (const s of [-1, 1]) q.box(S, c + s * 1.32 - 0.15, c + s * 1.32 + 0.15, -0.5, 2.6, 0, 0.12); for (let i = 0; i < 8; i++) { const a = -1 + i / 4, b = a + 0.25; q.prism(S, [[c + a * 1.45, 2.55 + (1 - a * a) * 0.5], [c + b * 1.45, 2.55 + (1 - b * b) * 0.5], [c + b * 1.5, 2.85 + (1 - b * b) * 0.5], [c + a * 1.5, 2.85 + (1 - a * a) * 0.5]], 0, 0.12); } q.box(S, c - 0.18, c + 0.18, 2.95, 3.4, 0, 0.17);
        q.box('#bab6ab', c - 1.15, c + 1.15, 3.45, 4.05, 0, 0.05); letters(q, '#7c4a3f', 'Der', c, 3.92, 0.13, 0.052, 0.4, 0.003); letters(q, '#7c4a3f', 'Bürgerlichen Tischler Herberg', c, 3.72, 0.15, 0.052, 2.0, 0.003); letters(q, '#7c4a3f', '1772', c, 3.54, 0.11, 0.052, 0.5, 0.003); q.box('#c8c6bd', c - 0.2, c + 0.2, 4.12, 4.42, 0.02, 0.06); letters(q, '#25272a', '8', c, 4.27, 0.18, 0.062, 0.3, 0.003);
        lantern(q, 5.7, 2.6); q.arc('#c4b9a0', 8.7, 2.2, 0, 0.42, 0, 0.05, 0, Math.PI * 2, 18); letters(q, '#5b4a35', 'CA CONTEMPORARY', 8.7, 2.2, 0.13, 0.052, 0.6, 0.003);
      },
    },
    { edges: [0], L: 13.9, x: X8b, holes: [{ x: 2.6, w: 1.2, lo: -1, hi: 2.6, as: 'door', m: 'sash#24382f', ring: 0.08 }, { x: 4.6, w: 1.2, lo: -1, hi: 2.6, as: 'door', m: 'sash#24382f', ring: 0.08 }, ...same<Hole>([7.2, 9.8, 12.4], { w: 1.05, lo: 0.95, hi: 2.6, as: 'sash', m: 'sash#2e3130', ring: 0.08, bars: true })], draw: (q) => { lantern(q, 8.5, 2.6);  } },
  ],
  rows: [
    { y: [4.3, 7.45], w: 1.15, lo: 4.85, hi: 6.55, face: 'joints', course: 0.55, len: 60, frame: 0.1, sash: [2, 3] }, { y: [7.45, 10.5], w: 1.12, lo: 8.0, hi: 9.7, frame: 0.1, sash: [2, 3] }, { y: [10.5, 13.4], w: 1.1, lo: 11.0, hi: 12.6, frame: 0.1, sash: [2, 3] }, { y: [13.4, 16.65], w: 1.05, lo: 13.8, hi: 15.15, frame: 0.09, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.2, 4.36], d: 0.06 }, { is: 'belt', y: [7.3, 7.5], d: 0.1 }, { is: 'cornice', y: [15.85, 16.66], d: 0.42, under: 'none' }],
});

// ---------------------------------------------------------------- Rauhensteingasse 1, corners of Weihburggasse and Blumenstockgasse

const LINEN: Mat = '#c8c4bb', LINEN2: Mat = '#cdc9c0', XR1 = even(1.4, 21.4, 8), XW1 = even(1.7, 15.0, 6), XB1 = even(1.6, 23.4, 8);
const carved1 = (q: Part, xs: number[]): void => { for (const x of xs) { q.arc(LINEN2, x, 11.35, 0.42, 0.62, 0, 0.12, 0, Math.PI, 12); q.ball(LINEN2, [x, 11.5, 0.08], [0.2, 0.18, 0.1], 7); q.detail(0.12, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q.ball(LINEN2, [x + s * (0.28 + k * 0.16), 11.42 - k * 0.05, 0.06], [0.1, 0.08, 0.06], 5); }); } };
const slim = (xs: number[]): Hole[] => same<Hole>(xs, { w: 1.2, lo: 0.85, hi: 3.2, as: 'sash', m: 'sash#3a3e40', ring: 0.06, out: 0.03 });
export const R1 = house({
  key: 'frr1', house: 'r2468791', photos: ['commons:Haus-Rauhensteingasse 1-01.jpg', 'commons:Rauhensteingasse 1-IMG 3031.JPG', 'commons:Weihburggasse and Rauhensteingasse, Vienna.jpg'],
  top: 19.3, foot: 4.2, wall: LINEN, trim: LINEN2, rough: LINEN, sashes: 'sash#d9d7d0', ground: { course: 0.46, len: 60, deep: 0.045, from: 0.6, to: 4.0, foot: [0.55, 0.06, '#a19c93'] },
  sides: [
    { edges: [6, 5, 4], L: 16.5, x: XW1, bays: shops([XW1[0], XW1[1], XW1[2], XW1[3]], { w: 1.9, hi: 3.3, lo: 0.5, kind: 'fashion2', n: 1, m: 'metal#383b3d' }), holes: [{ x: XW1[4] - 0.2, w: 1.5, lo: -1, hi: 3.3, arch: true, as: 'door', m: 'sash#47362a', light: 'glass', ring: 0.18 }], draw: (q, L) => { letters(q, '#a8332e', 'Dornbirner Sparkasse', L - 2.6, 3.72, 0.4, 0.05, 4.6, 0.06); carved1(q, XW1); } },
    { edges: [3], L: 1.25, x: [] },
    { edges: [2, 1], names: [[17.7, 'Kleiderreinigung', 'home']], L: 22.8, x: XR1, bays: [{ x: 1.9, w: 2.4, hi: 3.3, lo: 0.4, kind: 'bank', n: 2, doors: [0], m: 'metal#8b8e8f' }], holes: [...slim([XR1[1] + 0.4, XR1[2], XR1[3], XR1[5], XR1[6], XR1[7]]), { x: XR1[4], w: 1.9, lo: -1, hi: 3.3, as: 'door', m: 'sash#4d3326', light: 'glass', ring: 0.16 }], draw: (q) => { letters(q, '#a8332e', 'Dornbirner Sparkasse', 2.9, 3.72, 0.4, 0.05, 4.4, 0.06); carved1(q, XR1); q.box('#a8332e', 5.6, 6.3, 4.6, 5.3, 0.5, 0.56, true); letters(q, '#ece8de', 'S', 5.95, 4.95, 0.5, 0.565, 0.5, 0.01); q.limb(IRON, [5.95, 5.0, 0], [5.95, 5.0, 0.5], 0.025, 0.025, 4); } },
    { edges: [0], L: 25.0, x: XB1, holes: [...slim(XB1.filter((_, i) => i !== 3)), { x: XB1[3], w: 1.5, lo: -1, hi: 3.2, as: 'door', m: 'sash#4d3326', ring: 0.14 }], draw: (q) => carved1(q, XB1) },
  ],
  rows: [
    { y: [4.2, 8.0], w: 1.2, lo: 4.75, hi: 6.95, face: 'bands', course: 0.46, deep: 0.045, frame: 0.04, sill: true, sash: [2, 2] }, { y: [8.0, 12.45], w: 1.22, lo: 8.75, hi: 11.0, frame: 0.14, sill: true, apron: 'panel', sash: [2, 3] },
    { y: [12.45, 15.65], w: 1.18, lo: 12.95, hi: 14.8, frame: 0.14, sash: [2, 3] }, { y: [15.65, 19.3], w: 1.12, lo: 16.0, hi: 17.45, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [7.6, 8.1], d: 0.26, under: 'none' }, { is: 'belt', y: [12.3, 12.5], d: 0.12 }, { is: 'cornice', y: [18.1, 19.32], d: 0.62, under: 'corbels', step: 0.9 }],
});

// ---------------------------------------------------------------- Rauhensteingasse 3, Ballgasse 1, Blumenstockgasse 2

const CLAY: Mat = '#cbc3b3', CLAY2: Mat = '#d0c9ba', X3a = even(1.7, 26.5, 9), X3b = even(1.8, 38.2, 13), X3c = even(1.6, 14.0, 5), X3d = even(1.5, 20.1, 7);
const low3 = (xs: number[]): Hole[] => same<Hole>(xs, { w: 1.1, lo: 0.95, hi: 2.95, as: 'sash', m: 'sash#34383a', ring: 0.05, out: 0.03 });
export const R3 = house({
  key: 'frr3', house: 'r1570360', photos: ['commons:Haus-Rauhensteingasse 3-01.jpg', 'commons:Rauhensteingasse 1-IMG 3034.JPG', 'commons:Wien 01 Rauhensteingasse a.jpg', 'commons:Wien 01 Blumenstockgasse b.jpg'],
  top: 16.5, foot: 4.7, wall: CLAY, trim: CLAY2, base: '#cdc8bc', sashes: 'sash#dedcd4', ground: { course: 0.5, len: 60, deep: 0.03, from: 0.9, to: 4.2, foot: [0.85, 0.05, '#9c958c'] },
  sides: [
    {
      edges: [8], L: 28.2, x: X3a, bays: [{ x: X3a[0], w: 1.5, hi: 3.1, lo: 0.6, kind: 'men', n: 1, m: 'metal#2f3234' }, { x: X3a[1], w: 1.4, hi: 3.1, kind: 'men', n: 1, doors: [0], m: 'metal#2f3234' }, { x: X3a[2], w: 1.5, hi: 3.1, lo: 0.6, kind: 'men', n: 1, m: 'metal#2f3234' }, ...shops([X3a[5], X3a[6], X3a[7]], { w: 1.4, hi: 3.0, lo: 0.7, kind: 'watches', n: 1, m: 'metal#2f3234' })], holes: [{ x: X3a[4] - 0.6, w: 2.1, lo: -1, hi: 3.35, as: 'door', m: 'sash#6b3b25', ring: 0 }, ...low3([X3a[8]])],
      draw: (q) => { const S: Mat = '#a59b8b', c = X3a[4] - 0.6; for (const s of [-1, 1]) q.box(S, c + s * 1.22 - 0.19, c + s * 1.22 + 0.19, -0.5, 3.4, 0, 0.16); q.box(S, c - 1.42, c + 1.42, 3.35, 3.8, 0, 0.18, true); ledge(q, S, c - 1.45, c + 1.45, 0.16, [[0, 3.75], [0.12, 3.84], [0.18, 3.98], [0, 4.02]]); letters(q, '#5b4a42', 'ALEXANDER', X3a[1], 3.75, 0.36, 0.05, 2.4, 0.05); q.on([0.7, 0.35], [0.7, 0.95], (p, l) => { p.box('#d9d6ce', 0, l, 5.3, 8.4, -0.1, 0.1, true); [...'ALEXANDER'].forEach((t, i) => letters(p, '#2d2e30', t, l / 2, 8.12 - i * 0.32, 0.22, 0.103, 0.4, 0.003, false)); }); hanging(q, X3a[5] + 1.5, 4.0, 0.7, 0.7, '#d9d6cd', '#33302c', [], true); },
    },
    { edges: [7], L: 40.0, x: X3b, bays: [{ x: X3b[0], w: 1.9, hi: 3.0, lo: 0.6, kind: 'men', n: 1, m: 'metal#2f3234' }, { x: X3b[11], w: 1.3, hi: 2.9, kind: 'restaurant', n: 1, doors: [0], m: 'sash#4a2d24' }], holes: [...low3(X3b.slice(1, 11).filter((_, i) => i !== 4)), { x: X3b[5], w: 1.7, lo: -1, hi: 3.0, as: 'door', m: 'sash#4d3a2c', ring: 0.14 }, ...low3([X3b[12]])], draw: (q) => { hanging(q, X3b[10] + 1.4, 2.6, 0.75, 0.85, '#6b2925', '#e3ddcf', [], true, 0.12); for (const i of [9, 10, 11]) lantern(q, X3b[i] + 1.5, 2.3); } },
    { edges: [6], L: 6.15, x: [1.6, 4.5], holes: low3([1.6, 4.5]) },
    { edges: [5], L: 1.15, x: [] }, { edges: [4], L: 1.6, x: [] },
    { edges: [3], L: 15.6, x: X3c, holes: [...low3([X3c[0], X3c[2], X3c[4]]), { x: X3c[1], w: 1.2, lo: -1, hi: 2.8, as: 'door', m: 'sash#5a3a28', ring: 0.1 }, { x: X3c[3], w: 1.2, lo: -1, hi: 2.8, as: 'door', m: 'sash#5a3a28', ring: 0.1 }], draw: (q) => { for (const i of [0, 2, 3]) lantern(q, X3c[i] + 1.5, 2.3); q.box('#d6d1c4', X3c[2] - 1.9, X3c[2] + 1.9, 3.2, 3.7, 0.05, 0.12); letters(q, '#4a4138', 'GIGERL', X3c[2], 3.45, 0.26, 0.125, 3.2, 0.004); } },
    { edges: [2, 1], L: 21.6, x: X3d, rise: [[17.11, 15.07, 19.3, 17.16]], holes: low3(X3d) },
    { edges: [0], L: 8.7, x: [1.6, 4.4, 7.1], rise: [[2.88, 22.64, 8.7, 16.37]], holes: low3([1.6, 4.4, 7.1]) },
  ],
  rows: [
    { y: [4.7, 8.5], w: 1.2, lo: 5.3, hi: 7.5, frame: 0.15, apron: 'panel', sash: [2, 3] }, { y: [8.5, 12.0], w: 1.18, lo: 9.1, hi: 11.0, frame: 0.15, head: 'slab', frieze: 0.12, out: 0.2, sash: [2, 3] }, { y: [12.0, 16.5], w: 1.12, lo: 12.6, hi: 14.15, frame: 0.13, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.5, 4.9], d: 0.24, under: 'none' }, { is: 'belt', y: [8.35, 8.55], d: 0.07 }, { is: 'cornice', y: [15.45, 16.52], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- Rauhensteingasse 4: swung hoods with masks, the baker's

const OAT: Mat = '#c6c0b2', OAT2: Mat = '#d0cabd', WOOD4: Mat = 'sash#3f271d', X4a = [1.6, 4.3, 6.95], X4b = [1.75, 5.05];
const hoods4 = (q: Part, xs: number[]): void => { for (const x of xs) { const o: Pt2[] = Array.from({ length: 11 }, (_, i) => { const t = -1 + i / 5; return [x + t * 0.86, 8.55 + Math.cos(t * Math.PI) * 0.12]; }); for (let i = 0; i < 10; i++) q.limb(OAT2, [...o[i], 0.14], [...o[i + 1], 0.14], 0.08, 0.08, 5); q.box(OAT2, x - 0.75, x + 0.75, 8.0, 8.45, 0, 0.05); mask(q, OAT2, x, 8.25, 0.06, 0.3); q.detail(0.12, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q.ball(OAT2, [x + s * (0.3 + k * 0.15), 8.22 - k * 0.04, 0.07], [0.1, 0.08, 0.05], 5); }); } };
export const R4 = house({
  key: 'frr4', house: 'w170277879', photos: ['commons:Rauhensteingasse 4-IMG 3039.JPG', 'commons:Haus-Rauhensteingasse 4-01.jpg'],
  top: 17.5, foot: 4.75, wall: OAT, trim: OAT2, base: '#d0ccc1', sashes: 'sash#e0ded7', ground: { foot: [0.8, 0.06, '#aaa598'] },
  sides: [
    { edges: [0], L: 6.85, x: X4b, rise: [[1.55, 15.97, 6.9, 18.75]], holes: [{ x: 1.75, w: 1.15, lo: -1, hi: 3.0, as: 'door', m: 'sash#3b3f41', ring: 0.16 }, { x: 5.0, w: 1.9, lo: -1, hi: 3.15, arch: true, as: 'door', m: WOOD4, light: 'wood', ring: 0.22 }], draw: (q) => { hoods4(q, X4b); pipe(q, 6.75, 17, 'metal#8c908f'); } },
    { edges: [1], L: 8.35, x: X4a, rise: [[0.88, 19.23, 8.3, 15.39]], holes: [{ x: 1.75, w: 2.2, lo: -1, hi: 3.2, arch: true, as: 'door', m: WOOD4, light: 'wood', ring: 0.24, out: 0.08 }, { x: 4.4, w: 1.15, lo: -1, hi: 3.0, as: 'door', m: WOOD4, light: 'glass', ring: 0.16 }], bays: [{ x: 6.95, w: 1.75, hi: 3.35, lo: 0.6, kind: 'sweets', n: 1, m: WOOD4 }], draw: (q) => { hoods4(q, X4a); lantern(q, 5.7, 2.6); } },
  ],
  rows: [
    { y: [4.75, 9.0], w: 1.2, lo: 5.55, hi: 7.8, frame: 0.16, sash: [2, 3] }, { y: [9.0, 12.4], w: 1.18, lo: 9.6, hi: 11.5, frame: 0.16, apron: 'panel', sash: [2, 3] }, { y: [12.4, 17.5], w: 1.15, lo: 12.95, hi: 14.7, frame: 0.15, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [4.5, 4.95], d: 0.24, under: 'none' }, { is: 'belt', y: [12.25, 12.4], d: 0.06 }, { is: 'cornice', y: [16.5, 17.52], d: 0.5, under: 'none' }],
});

