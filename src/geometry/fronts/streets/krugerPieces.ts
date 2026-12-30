import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { balcony, oriel } from './bayKit';
import { barred, seq } from './domgassePieces';
import { hanging } from './franziskanerLanes';
import { letters, type Hole } from './herrengassePieces';
import { hem, rails } from './kaerntnerPieces';
import { rope } from './singerPieces';
import { sitting } from './stephansplatzFigures';
import { bowed, even, house, same, shops } from './viertelKit';

/** Krugerstraße and the corners of Akademiestraße, after photographs of Commons and Panoramax. */

const IRON: Mat = 'iron#26282b', WHITE: Mat = 'sash#dddbd3', DARK: Mat = 'sash#3c3936';
/** flat relief of tendrils on both sides of a head, in a field over or under a window */
export const stucco = (q: Part, m: Mat, x: number, y: number, w: number): void => stamp(q, `kg stucco${w}${m}`, x, y, 0, (p) => p.detail(0.1, () => { p.ball(m, [0, 0, 0.05], [0.16, 0.2, 0.08], 7); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const v = s * (0.24 + i * 0.22) * w; p.arc(m, v, (i % 2 ? -1 : 1) * 0.05, 0.05, 0.12, 0, 0.06, 0, Math.PI * 1.6, 8); p.ball(m, [v + s * 0.1, (i % 2 ? 1 : -1) * 0.09, 0.03], [0.09, 0.06, 0.04], 5); } }));
/** bow over a wide window with stucco in its field */
export const bowHood = (q: Part, m: Mat, x: number, y: number, w: number, h = 0.5): void => stamp(q, `kg bow${w}${h}${m}`, x, y, 0, (p) => { const o = Array.from({ length: 11 }, (_, i): Pt2 => { const t = -1 + i / 5; return [t * w, 0.22 + (1 - t * t) * h]; }); p.prism(m, [[-w, 0], [w, 0], ...[...o].reverse()], 0, 0.06); rope(p, m, o, 0.2, 0.09); p.detail(0.1, () => { p.ball(m, [0, 0.3, 0.1], [0.18, 0.2, 0.08], 7); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.arc(m, s * (0.3 + i * 0.22) * w, 0.24 + (i === 0 ? 0.08 : 0), 0.05, 0.12, 0.03, 0.1, 0, Math.PI * 1.6, 8); }); });
export const plainRow = (l: ReadonlyArray<readonly [number, number, number, number]>, o: Partial<FrontRow>, each: Array<Partial<FrontRow>> = []): FrontRow[] => l.map(([a, b, lo, hi], i) => ({ y: [a, b], lo, hi, w: 1.2, frame: 0.14, sill: true, sash: [2, 2], ...o, ...each[i] }));

// ---------------------------------------------------------------- no. 3: rough plaster between smooth strips, wide windows in threes, a row of shell roofs on the eaves

const ROUGH3: Mat = '#aca79b', SMOOTH3: Mat = '#d0cdc4', X3 = even(2.35, 20.35, 5);
export const K3r = house({
  key: 'kg3', house: 'w177923883', photos: ['commons:Krugerstrasse 3 Vienna.JPG', 'commons:Krugerstrasse 3 Vienna 1.JPG'],
  top: 24.8, foot: 4.6, wall: ROUGH3, trim: SMOOTH3, base: SMOOTH3, sashes: WHITE, ground: { foot: [0.5, 0.05, '#8f8c85'] },
  sides: [{
    edges: [3, 4], names: [[16.3, 'SHIKI', 'restaurant']], L: 22.7, x: X3, bays: [...shops([2.35, 6.85, 15.85, 20.35], { w: 3.0, hi: 3.0, lo: 0.7, kind: 'restaurant', n: 3, m: DARK })], holes: [{ x: 11.35, w: 2.2, lo: -1, hi: 3.0, as: 'door', m: 'sash#2e2c2b', light: 'glass', ring: 0.1 }],
    draw: (q, L) => {
      q.box('#b9b5ab', 0, L, 3.4, 4.25, 0, 0.08); q.box(IRON, 10.0, 12.7, 3.2, 3.3, 0, 1.0, true); for (let v = 10.1; v < 12.7; v += 0.26) q.box(IRON, v - 0.05, v + 0.05, 2.95, 3.2, 0.92, 1.0);
      for (const x of X3) { q.box(SMOOTH3, x - 1.2, x + 1.2, 12.35, 12.98, 0, 0.06); q.box(SMOOTH3, x - 1.2, x + 1.2, 15.32, 16.98, 0, 0.06); q.box(SMOOTH3, x - 1.2, x + 1.2, 19.32, 20.7, 0, 0.06); for (const s of [-1, 1]) q.box(SMOOTH3, x + s * 1.1 - 0.12, x + s * 1.1 + 0.12, 12.9, 19.4, 0, 0.06); }
      for (const v of [0.12, 4.6, 9.1, 13.6, 18.1, L - 0.12]) { q.box(SMOOTH3, v - 0.12, v + 0.12, 12.4, 20.7, 0, 0.05); q.detail(0.1, () => { q.box(SMOOTH3, v - 0.26, v + 0.26, 11.65, 12.15, 0, 0.16); q.arc(SMOOTH3, v, 11.9, 0.08, 0.2, 0.16, 0.22, 0, Math.PI * 2, 8); }); }
      q.detail(0.1, () => { for (const [i, x] of X3.entries()) { const a = i ? X3[i - 1] + 2.6 : 0.4; for (const y of [11.55, 11.75, 11.95]) { q.box(SMOOTH3, a, x - 0.9, y, y + 0.09, 0, 0.05); q.box(SMOOTH3, x + 0.9, x + 1.9, y, y + 0.09, 0, 0.05); } } });
      q.box(SMOOTH3, 0, L, 12.05, 12.35, 0, 0.12); q.box(SMOOTH3, 0, L, 20.7, 21.25, 0, 0.14); q.detail(0.1, () => { for (let v = 0.25; v < L; v += 0.45) { q.ball(SMOOTH3, [v, 20.97, 0.14], [0.17, 0.17, 0.05], 6); q.arc(SMOOTH3, v + 0.22, 20.97, 0.05, 0.1, 0.13, 0.18, 0, Math.PI * 2, 7); } });
      for (const x of X3) { q.box(SMOOTH3, x - 0.85, x + 0.85, 9.05, 9.2, 0, 0.34, true); for (const s of [-0.6, 0.6]) bracket(q, SMOOTH3, x + s, 8.7, 9.05, 0, 0.26, 0.16); for (const y of [15.65, 19.6]) stucco(q, SMOOTH3, x, y, 1); }
      // shell roofs along the eaves
      for (const x of X3) { const r = 2.0; for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 10, b = ((k + 1) * Math.PI) / 10, p = (t: number, z: number): [number, number, number] => [x + Math.cos(t) * r, 24.75 + Math.sin(t) * 0.75, z]; q.quad('#a9a593', p(a, 0.95), p(b, 0.95), p(b, -0.6), p(a, -0.6)); q.tri('#c4c0b2', [x, 24.75, 0.95], p(a, 0.95), p(b, 0.95)); } q.box(SMOOTH3, x - r, x + r, 24.6, 24.75, 0, 1.0, true); q.detail(0.1, () => { for (let k = 1; k < 9; k++) { const a = (k * Math.PI) / 9; q.box('#8c887a', x + Math.cos(a) * r - 0.03, x + Math.cos(a) * r + 0.03, 24.75, 24.75 + Math.sin(a) * 0.72, 0.95, 0.98); } }); }
    },
  }],
  rows: [
    { y: [4.6, 8.4], w: 2.9, lo: 5.4, hi: 7.4, frame: 0.12, sill: true, sash: [5, 2], wall: SMOOTH3 }, { y: [8.4, 12.4], w: 1.5, lo: 9.2, hi: 11.5, frame: 0.1, sash: [3, 2] }, { y: [12.4, 16.4], w: 1.75, lo: 13.1, hi: 15.2, frame: 0.12, sill: true, sash: [3, 2] }, { y: [16.4, 21.0], w: 1.75, lo: 17.1, hi: 19.2, frame: 0.12, sill: true, sash: [3, 2] }, { y: [21.0, 24.8], w: 2.5, lo: 21.75, hi: 23.55, frame: 0.12, sill: true, sash: [4, 1], wall: SMOOTH3 },
  ],
  members: [{ is: 'belt', y: [4.35, 4.62], d: 0.12 }, { is: 'belt', y: [8.3, 8.5], d: 0.1 }],
});

// ---------------------------------------------------------------- no. 5: grey-green, two shallow bays over a long balcony with arched windows, gable between them

const MOSS: Mat = '#c0bdac', MOSS2: Mat = '#cbc8b9';
export const K5r = house({
  key: 'kg5', house: 'w177923884', photos: ['commons:Miethaus Krugerstraße 5, Vienna.jpg'],
  top: 24.6, foot: 4.3, wall: MOSS, trim: MOSS2, base: '#cfcdc4', rough: '#cfcdc4', sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.03, from: 0.9, to: 4.0, foot: [0.9, 0.05, '#a5a39b'] },
  sides: [{
    edges: [14], names: [[12.4, 'KRUGER\'S AMERICAN BAR', 'bar']], L: 17.1, rise: [[4.4, 24.4, 12.15, 28.8]], x: [2.35, 6.2, 8.55, 10.9, 14.75], bays: [{ x: 5.8, w: 3.8, hi: 3.0, lo: 0.4, kind: 'restaurant', n: 3, doors: [1], m: DARK }, { x: 10.4, w: 3.8, hi: 3.0, lo: 0.4, kind: 'restaurant', n: 3, doors: [1], m: DARK }, { x: 14.9, w: 2.8, hi: 3.0, kind: 'art', n: 2, doors: [0], m: DARK }], holes: [{ x: 1.9, w: 1.4, lo: -1, hi: 3.0, as: 'door', m: 'sash#3d3a36', light: 'glass', ring: 0.08 }],
    rows: { 1: { bays: { 0: { w: 2.2, arch: false, sash: [3, 2] }, 4: { w: 2.2, arch: false, sash: [3, 2] } } }, 2: { bays: { 0: null, 4: null } }, 3: { bays: { 0: null, 4: null } }, 4: { bays: { 0: null, 4: null } } },
    draw: (q, L) => {
      const S = MOSS2; for (const c of [2.35, 14.75]) { oriel(q, { c, half: 1.0, out: 0.8, slant: 0.75, y0: 8.3, y1: 20.35, floors: [[9.5, 11.6], [13.4, 15.3], [17.2, 19.1]], wall: MOSS, trim: S, sash: WHITE, w: 1.25, arch: [true], side: 0.55, cols: 2, rows: 2 }); rails(q, IRON, c - 1.5, c + 1.5, 20.65, 0.7, 0.62, 0.13, 0.025); }
      q.box(S, 0.45, L - 0.45, 7.85, 8.1, 0, 1.15, true); q.box(MOSS, 0.45, L - 0.45, 8.1, 9.0, 1.0, 1.15, true); q.box(S, 0.38, L - 0.38, 9.0, 9.14, 0.94, 1.22, true); for (const x of [0.45, L - 0.45]) q.box(MOSS, x - 0.07, x + 0.07, 8.1, 9.0, 0, 1.1, true);
      q.box(S, 4.1, 13.0, 20.35, 20.65, 0, 0.22, true); for (const y of [12.4, 16.2]) q.box(S, 4.1, 13.0, y, y + 0.1, 0, 0.05);
      const g: Pt2[] = [[4.7, 24.5], [12.1, 24.5], [12.1, 27.0], [11.5, 27.1], [11.3, 27.5], ...Array.from({ length: 11 }, (_, i): Pt2 => { const a = (i * Math.PI) / 10; return [8.4 + Math.cos(a) * 2.7, 27.5 + Math.sin(a) * 1.7]; }), [5.5, 27.5], [5.3, 27.1], [4.7, 27.0]]; q.prism(MOSS, g, -0.4, 0.06); rope(q, S, g.slice(2), 0.08, 0.14); for (const x of [6.9, 8.4, 9.9]) q.pane({ x, w: 0.95, lo: 25.3, hi: 27.0 }, 0.1, WHITE, 2, 2, 0.06);
      hanging(q, 4.0, 3.2, 0.5, 0.95, 'sash#d9b51f', '#26241f', ['', 'TAKUMI', 'TONKOTSU', ''], false, 0.25); letters(q, '#e2c25a', 'TAKUMI TONKOTSU', 5.8, 3.3, 0.32, 0.04, 3.4, 0.03, false);
    },
  }],
  rows: plainRow([[4.3, 8.3, 5.0, 7.1], [8.3, 12.5, 9.3, 11.6], [12.5, 16.3, 13.4, 15.3], [16.3, 20.5, 17.2, 19.1], [20.5, 24.6, 21.2, 23.0]], { w: 1.15, frame: 0.07, sash: [2, 2] }, [{ arch: true }, { arch: true }]),
  members: [{ is: 'belt', y: [4.15, 4.35], d: 0.08 }, { is: 'cornice', y: [23.8, 24.62], d: 0.6, under: 'none' }, { is: 'awning', over: [0.55, 1.75], y: 3.2, awning: { m: '#2f4f86', d: 2.2, drop: 0.7, valance: 0.24, s: 'TAKUMI RAMEN', ink: '#d9c98a' } }, { is: 'awning', over: [1.85, 3.15], y: 3.2, awning: { m: '#c9c3b2', d: 2.2, drop: 0.7, valance: 0.24 } }],
});

// ---------------------------------------------------------------- no. 11, Hotel Zur Wiener Staatsoper: a round bay on two figures over a porch of black iron

const VANILLA: Mat = '#ccc5b5', VANILLA2: Mat = '#d5cfc1', X11 = [1.0, 2.6, 10.45, 12.05];
export const K11 = house({
  key: 'kg11', house: 'w177923882', photos: ['commons:Krugerstrasse 11.jpg', 'commons:Hotel Modern, Krugerstraße 11, Vienna.jpg'],
  top: 25.6, foot: 4.5, wall: VANILLA, trim: VANILLA2, rough: VANILLA, sashes: DARK, ground: { course: 0.5, len: 60, deep: 0.05, from: 0.7, to: 4.2, foot: [0.7, 0.07, '#a49f94'] },
  sides: [{
    edges: seq(4, 0), L: 13.05, x: X11, holes: [{ x: 6.52, w: 1.9, lo: -1, hi: 3.0, as: 'door', m: 'sash#2b2725', light: 'glass', ring: 0.16 }, ...same<Hole>([2.0, 11.05], { w: 2.3, lo: 1.0, hi: 3.3, as: 'sash', m: DARK, cols: 3, ring: 0.12 })], rows: { 1: { at: [2.0 / 13.05, 6.52 / 13.05, 11.05 / 13.05], w: 2.3, sash: [3, 1] } },
    draw: (q) => {
      const c = 6.52, S = VANILLA2, FL: Pt2[] = [[9.0, 11.1], [12.4, 14.5], [15.9, 17.9], [19.2, 21.0], [22.2, 24.0]]; const foot = bowed(q, { c, half: 2.35, r: 2.75, y0: 8.3, y1: 24.7, floors: FL, wall: VANILLA, sash: DARK, n: 3, pier: 0.62, rows: 2 });
      foot.slice(1).forEach((b, i) => q.on(foot[i], b, (p, l) => { for (const [lo, hi] of FL) { p.box(S, -0.02, l + 0.02, lo - 0.62, lo - 0.46, 0, 0.12); p.box(S, -0.02, l + 0.02, hi + 0.22, hi + 0.4, 0, 0.2); stucco(p, S, l / 2, lo - 0.28, 0.7); } p.box(S, -0.05, l + 0.05, 8.05, 8.35, -0.4, 0.14, true); p.box(S, -0.05, l + 0.05, 24.5, 24.9, -0.4, 0.3, true); })); for (const p of foot.slice(1, 3)) for (const [lo, hi] of FL) q.column(S, p[0], p[1] + 0.06, lo - 0.1, hi + 0.2, 0.13, 8);
      for (let k = 0; k < 7; k++) { const a = (k * Math.PI) / 6, b = Math.min(Math.PI, a + Math.PI / 6); q.tri(S, [c, 7.2, 0.1], [c + Math.cos(b) * 2.4, 8.1, Math.sin(b) * 1.45], [c + Math.cos(a) * 2.4, 8.1, Math.sin(a) * 1.45]); } for (const s of [-1, 1]) { q.box(S, c + s * 1.55 - 0.34, c + s * 1.55 + 0.34, 4.2, 4.55, 0, 0.75, true); q.prism(S, [[c + s * 1.55 - 0.2, 3.85], [c + s * 1.55 + 0.2, 3.85], [c + s * 1.55 + 0.33, 4.2], [c + s * 1.55 - 0.33, 4.2]], 0, 0.6); mask(q, S, c + s * 1.55, 4.05, 0.6, 0.34); if (s < 0) sitting(q, 'brow', '#d0ccc2', c - 1.5, 4.32, 0.42, 1.76, 0.15, true); else sitting(q, 'raised', '#d0ccc2', c + 1.58, 4.58, 0.38, 1.3, -0.12, false, 0.72); q.box(S, c + s * 1.55 - 0.36, c + s * 1.55 + 0.36, 7.3, 8.1, 0, 0.75, true); }
      for (const [x, w] of [[1.8, 1.9], [11.25, 1.9]]) { for (const y of [11.35, 14.75]) bowHood(q, S, x, y, w * 0.68, 0.42); stucco(q, S, x, 18.35, 1.5); stucco(q, S, x, 8.55, 1.5); balcony(q, S, x - 1.75, x + 1.75, 12.3, 0.55, 'iron'); }
      // porch
      for (const x of [c - 1.15, c + 1.15]) { q.box(IRON, x - 0.05, x + 0.05, -0.4, 3.5, 1.4, 1.5, true); q.box(IRON, x - 0.03, x + 0.03, 0, 3.5, 0, 1.45); } q.box(IRON, c - 1.25, c + 1.25, 3.05, 3.95, 1.35, 1.5, true); q.box(IRON, c - 1.25, c + 1.25, 3.9, 4.0, 0, 1.5, true); letters(q, '#c9b27a', 'Zur Wiener', c, 3.72, 0.24, 1.51, 1.7, 0.005, false); letters(q, '#c9b27a', 'Staatsoper', c, 3.34, 0.36, 1.51, 2.1, 0.005, false); for (const s of [-1, 1]) for (const y of [0.6, 1.4, 2.2]) q.detail(0.08, () => q.arc(IRON, c + s * 1.15, y, 0.2, 0.24, 1.42, 1.46, 0, Math.PI * 2, 10));
      const top = Array.from({ length: 13 }, (_, i): Pt2 => { const a = (i * Math.PI) / 12; return [c + Math.cos(a) * 2.3, 25.5 + Math.sin(a) * 1.35]; }); q.prism(VANILLA, [[c - 2.3, 24.9], [c + 2.3, 24.9], ...top], -0.2, 0.9); rope(q, S, top, 0.92, 0.12); mask(q, S, c, 25.75, 0.95, 0.8);
      ['#c8313a', '#e0b93a', '#355f9e', '#d9d6cc', '#b8343c'].forEach((m, i) => q.on([c - 1.1 + i * 0.55, 1.5], [c - 1.0 + i * 0.55, 2.2], (p) => { p.limb('metal#b9a36a', [0, 4.0, 0], [0.7, 4.9, 0], 0.018, 0.014, 4); p.box(m as Mat, 0.32, 0.72, 4.1, 4.72, -0.01, 0.01, true); }));
    },
  }],
  rows: plainRow([[4.5, 8.2, 5.4, 7.3], [8.2, 11.9, 9.0, 11.0], [11.9, 15.4, 12.4, 14.5], [15.4, 18.8, 16.0, 17.9], [18.8, 22.0, 19.4, 21.1], [22.0, 25.6, 22.5, 24.2]], { w: 1.15, frame: 0.12, sash: [2, 1] }, [{ face: 'bands', course: 0.5, deep: 0.05 }, {}, {}, {}, {}, { arch: true }]),
  members: [{ is: 'cornice', y: [8.0, 8.35], d: 0.24, under: 'none' }, { is: 'belt', y: [18.65, 18.85], d: 0.1 }, { is: 'cornice', y: [24.75, 25.62], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- no. 13: white with a round corner, the post office under a yellow band

const CHINA: Mat = '#d0cecb', CHINA2: Mat = '#d6d4d1', POST: Mat = 'sash#d9b51f', X13 = even(1.9, 30.1, 11), X13l = even(1.6, 18.1, 6);
const post = (q: Part, a: number, b: number): void => { q.box(POST, a, b, 3.72, 4.36, 0, 0.1, true); };
const edgeWall = (edge: number, L: number, win: boolean): Parameters<typeof house>[0]['sides'][number] => ({ edges: [edge], L, x: win ? [L / 2] : [], draw: (q: Part): void => post(q, -0.02, L + 0.02) });
export const K13 = house({
  key: 'kg13', house: 'w177923885', photos: ['pmx:81c31965', 'pmx:97e7ee6f', 'commons:Wien 01 Krugerstraße a.jpg'],
  top: 26.1, foot: 4.7, wall: CHINA, trim: CHINA2, rough: CHINA, sashes: 'sash#57534d', ground: { course: 0.42, len: 60, deep: 0.06, from: 0.9, to: 4.7, foot: [0.95, 0.05, '#c6c4be'] },
  sides: [
    { edges: [7, 6], L: 32.0, x: X13, holes: [...same<Hole>(X13.filter((_, i) => i < 10 && i !== 4), { w: 1.7, lo: 1.05, hi: 3.45, as: 'sash', m: 'sash#b9b5a4', cols: 3, rows: 3, ring: 0 }), { x: X13[4], w: 1.8, lo: -1, hi: 3.4, arch: true, as: 'door', m: 'sash#4a4038', light: 'glass', ring: 0.18 }, { x: 30.2, w: 1.8, lo: -1, hi: 3.4, as: 'glazed', kind: 'books', m: POST, cols: 2 }], draw: (q) => { post(q, 21.5, 32.02); q.arc('#2b2b2b', 29.6, 4.04, 0.12, 0.17, 0.1, 0.115, Math.PI * 0.5, Math.PI * 2, 12); q.limb('#2b2b2b', [29.62, 3.88, 0.11], [29.98, 4.14, 0.11], 0.025, 0.02, 4); hanging(q, 26.4, 3.25, 0.42, 0.85, 'sash#d9b51f', '#26241f', ['', 'POST', ''], false, 0.2); for (const x of X13.filter((_, i) => i < 10 && i !== 4)) q.box('metal#2f2e2c', x - 0.7, x + 0.7, 0.15, 0.75, 0.03, 0.07); for (const [i, x] of X13.entries()) if (i < 10) stucco(q, CHINA2, (x + X13[i + 1]) / 2, 10.9, 1); } },
    edgeWall(5, 1.7, true), edgeWall(4, 1.35, false), edgeWall(3, 1.25, true), edgeWall(2, 1.1, false), edgeWall(1, 1.2, false),
    { edges: [0], L: 19.7, x: X13l, holes: barred(X13l, { w: 1.2, hi: 3.2, bars: false, m: 'sash#57534d' }), draw: (q) => post(q, -0.02, 1.2) },
  ],
  rows: plainRow([[4.7, 8.5, 5.3, 7.5], [8.5, 12.4, 9.6, 11.8], [12.4, 16.0, 13.2, 15.3], [16.0, 19.6, 16.8, 18.8], [19.6, 26.1, 20.4, 22.3]], { w: 1.15, frame: 0.06, sash: [2, 2] }, [{ face: 'bands', course: 0.42, deep: 0.06 }, { frame: 0.12, head: 'slab', frieze: 0.16, out: 0.24 }, { frame: 0.12 }, { frame: 0.12 }, { frame: 0.1 }]),
  members: [{ is: 'cornice', y: [8.35, 8.85], d: 0.34, under: 'none' }, { is: 'belt', y: [19.45, 19.65], d: 0.1 }, { is: 'cornice', y: [24.9, 26.12], d: 0.7, under: 'none' }],
});

// ---------------------------------------------------------------- no. 15: pink, arched shop windows, white frames, hoods by turns straight and pointed

const ROSE: Mat = '#ccaea2', ROSE2: Mat = '#cfc9b8', X15 = [1.75, 4.65, 7.55, 10.45], X15l = even(1.7, 24.0, 8);
export const K15 = house({
  key: 'kg15', house: 'r2375212', photos: ['pmx:97e7ee6f', 'pmx:81c31965', 'pmx:68556e1f'],
  top: 20.7, foot: 4.4, wall: ROSE, trim: ROSE2, base: ROSE, sashes: 'sash#e2e2df', ground: { foot: [0.9, 0.04, '#c9aa9d'] },
  sides: [
    { edges: [0], L: 25.7, x: X15l, holes: barred(X15l.slice(0, 6), { w: 1.1, hi: 2.9, arch: true, bars: false }).concat({ x: X15l[7] - 0.6, w: 1.5, lo: -1, hi: 3.1, arch: true, as: 'door', m: 'sash#e0dfda', ring: 0.18 }) },
    {
      edges: [1], L: 12.2, x: X15, bays: X15.map((x, i) => ({ x, w: 1.5, hi: 3.1, lo: i ? 0.45 : 0, arch: true, kind: 'fashion' as const, n: 1, doors: i ? [] : [0], m: 'sash#7a5a34' as Mat })),
      draw: (q, L) => { for (const x of X15) { hem(q, ROSE2, { x, w: 1.5, lo: 0, hi: 3.1, rise: 0.75 }, 0, 0.3, 0.07); } const b = [0, ...X15.flatMap((x) => [x - 1.05, x + 1.05]), L]; for (let i = 0; i < b.length; i += 2) q.box(ROSE2, b[i], b[i + 1], 2.28, 2.42, 0, 0.09); letters(q, '#6d625a', 'SHIKI', 6.4, 3.95, 0.28, 0.02, 4.4, 0.02, false); q.box(ROSE2, 0, 0.28, 2.42, 4.2, 0, 0.03); q.on([0.35, 0.1], [0.35, 0.8], (p, l) => p.arc('metal#a9adb0', l / 2, 3.25, 0, 0.36, -0.08, 0.08, 0, Math.PI * 2, 18)); hanging(q, L - 0.6, 3.35, 0.1, 0.1, ROSE, ROSE, [''], false, 0.02); },
    },
  ],
  rows: plainRow([[4.4, 8.3, 5.1, 7.2], [8.3, 11.9, 8.9, 10.8], [11.9, 15.2, 12.4, 14.2], [15.2, 20.7, 15.8, 17.5]], { w: 1.08, frame: 0.16, sash: [2, 3] }, [{ head: 'slab', frieze: 0.22, out: 0.24 }, { head: 'gable', frieze: 0.2, rise: 0.36, out: 0.26 }, { head: 'slab', frieze: 0.12, out: 0.2 }, {}]),
  members: [{ is: 'cornice', y: [4.25, 4.6], d: 0.22, under: 'none' }, { is: 'belt', y: [8.2, 8.36], d: 0.07 }, { is: 'belt', y: [11.8, 11.95], d: 0.07 }, { is: 'belt', y: [15.1, 15.25], d: 0.07 }, { is: 'cornice', y: [19.6, 20.72], d: 0.6, under: 'corbels', step: 0.5 }],
});

// ---------------------------------------------------------------- no. 17: warm sandstone colour, rough arches, gate with two balconies one over the other

const CAMEL: Mat = '#bfad92', CAMEL2: Mat = '#c6b59b', X17 = even(1.55, 21.75, 8);
export const K17 = house({
  key: 'kg17', house: 'r2375215', photos: ['commons:Krugerstrasse 17.jpg', 'pmx:97e7ee6f'],
  top: 24.4, foot: 5.0, wall: CAMEL, trim: CAMEL2, rough: CAMEL, sashes: 'sash#d3cfc4', ground: { course: 0.52, len: 1.0, deep: 0.1, from: 0.7, to: 4.7, foot: [0.7, 0.12, '#9f9079'] },
  sides: [{
    edges: [6], names: [[3.4, 'fortyfour and more', 'fashion'], [12.9, 'ORTH BLAU', 'fashion2']], L: 23.3, x: X17, bays: X17.filter((_, i) => i !== 4).map((x) => ({ x, w: 1.8, hi: 3.9, lo: 0.4, arch: true, kind: 'fashion' as const, n: 1, m: 'sash#26352f' as Mat })), holes: [{ x: X17[4], w: 1.9, lo: -1, hi: 4.0, arch: true, as: 'door', m: 'sash#4a3225', light: 'wood', ring: 0 }],
    draw: (q) => { const c = X17[4], S = CAMEL2; for (const x of X17) { hem(q, S, { x, w: 1.8, lo: 0, hi: 3.9, rise: 0.9 }, 0, 0.3, 0.13); mask(q, S, x, 4.15, 0.12, 0.4); } for (const y of [5.3, 9.75]) { for (const s of [-1, 1]) bracket(q, S, c + s * 1.2, y - 1.15, y - 0.25, 0, 0.9, 0.34); balcony(q, S, c - 1.7, c + 1.7, y, 1.05, 'stone'); } for (const s of [-1, 1]) { { const x = c + s * 1.12; q.box(S, x - 0.2, x + 0.2, 9.75, 9.95, 0, 0.4, true); q.prism(S, [[x - 0.13, 9.95], [x + 0.13, 9.95], [x + 0.3, 10.85], [x - 0.3, 10.85]], 0, 0.3); mask(q, S, x, 10.42, 0.3, 0.3); mask(q, S, x, 10.1, 0.3, 0.2); sitting(q, 'raised', S, x, 10.78, 0.26, 0.9, s * -0.12, s > 0, 0.95); } } q.box(S, c - 1.5, c + 1.5, 12.5, 12.75, 0, 0.5, true); q.prism(S, [[c - 1.6, 12.75], [c + 1.6, 12.75], [c, 13.5]], 0, 0.52); mask(q, S, c, 13.02, 0.54, 0.36); q.box(S, c - 1.75, c + 1.75, 4.55, 5.0, 0, 0.9, true); for (let v = c - 1.6; v < c + 1.7; v += 0.32) q.box(S, v - 0.08, v + 0.08, 4.2, 4.55, 0, 0.7); for (const [i, x] of X17.entries()) if (i !== 4) bowHood(q, S, x, 12.3, 0.95, 0.42); for (const x of X17) stucco(q, S, x, 9.25, 1); for (let i = 0; i < 7; i++) stucco(q, S, (X17[i] + X17[i + 1]) / 2, 21.3, 0.8); hanging(q, X17[5] + 1.45, 3.6, 0.8, 0.5, '#2f4238', '#d8d2c0', ['Michael', 'Schwab'], false, 0.2); },
  }],
  rows: plainRow([[5.0, 9.0, 5.8, 7.9], [9.0, 13.4, 9.85, 12.1], [13.4, 17.0, 14.2, 16.1], [17.0, 20.4, 17.6, 19.3], [20.4, 24.4, 20.9, 22.1]], { w: 1.2, frame: 0.14, sash: [2, 2] }, [{ face: 'rough', course: 0.5, len: 1.0, deep: 0.08, head: 'gable', frieze: 0.12, rise: 0.4, out: 0.3 }, {}, { head: 'slab', frieze: 0.22, out: 0.32 }, { head: 'slab', frieze: 0.14, out: 0.2 }, { sill: false }]),
  members: [{ is: 'cornice', y: [8.8, 9.15], d: 0.26, under: 'none' }, { is: 'belt', y: [13.25, 13.45], d: 0.1 }, { is: 'cornice', y: [22.9, 24.42], d: 0.9, under: 'corbels', step: 0.7 }],
});

// ---------------------------------------------------------------- no. 4: white, wide windows at both ends, bows of stucco over every window

const FROST: Mat = '#cecfce', FROST2: Mat = '#d6d6d4', X4 = [2.2, 5.9, 8.55, 11.2, 13.85, 16.5, 20.6], W4 = { 0: { w: 2.3, sash: [4, 2] as [number, number] }, 6: { w: 2.3, sash: [4, 2] as [number, number] } };
export const K4 = house({
  key: 'kg4', house: 'w185316421', photos: ['commons:Krugerstr4.jpg'],
  top: 26.4, foot: 4.4, wall: FROST, trim: FROST2, rough: FROST, sashes: 'sash#e0e0dc', ground: { course: 0.6, len: 60, deep: 0.05, from: 0.7, to: 4.1, foot: [0.6, 0.06, '#aeadaa'] },
  sides: [{
    edges: [1, 0], names: [[19.3, 'MUSIK MÜLLER', 'music']], L: 23.0, x: X4, bays: [{ x: 4.6, w: 7.4, hi: 3.2, lo: 0.5, kind: 'restaurant', n: 5, doors: [2], m: DARK }, { x: 17.4, w: 9.2, hi: 3.2, lo: 0.4, kind: 'gift', n: 6, doors: [3], m: 'metal#2b2b2c' }], holes: [{ x: 10.6, w: 2.0, lo: -1, hi: 3.2, arch: true, as: 'door', m: 'sash#4b3a2d', light: 'glass', ring: 0.26, out: 0.12 }],
    draw: (q) => { const S = FROST2; q.ball(S, [10.6, 3.75, 0.2], [0.55, 0.42, 0.16], 9); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) q.arc(S, 10.6 + s * (0.65 + i * 0.3), 3.65 - i * 0.1, 0.07, 0.18, 0, 0.12, 0, Math.PI * 1.7, 8); hanging(q, 6.1, 4.9, 0.8, 1.7, '#2f6148', '#e8e4d4', ['Al Caminetto', '', 'da Mario'], false, 0.3);
      for (const [i, x] of X4.entries()) { const w = i % 6 ? 0.92 : 1.5; bowHood(q, S, x, 11.5, w, 0.5); bowHood(q, S, x, 15.55, w, 0.45); bowHood(q, S, x, 19.35, w, 0.36); stucco(q, S, x, 8.85, i % 6 ? 1 : 1.7); if (i % 6 === 0) rails(q, IRON, x - 1.2, x + 1.2, 4.95, 0.65, 0.12, 0.13, 0.025); else rails(q, IRON, x - 0.75, x + 0.75, 4.95, 0.65, 0.12, 0.13, 0.025); stucco(q, S, x, 24.1, 1.3); } },
  }],
  rows: plainRow([[4.4, 8.4, 5.0, 7.5], [8.4, 12.4, 9.25, 11.4], [12.4, 16.4, 13.25, 15.4], [16.4, 20.2, 17.2, 19.2], [20.2, 26.4, 21.0, 22.8]], { w: 1.25, frame: 0.14, sash: [2, 2] }, [{ face: 'bands', course: 0.6, deep: 0.05, w: 1.5, sill: false, bays: W4 }, { bays: W4 }, { bays: W4 }, { bays: W4 }, { bays: W4 }]),
  members: [{ is: 'cornice', y: [8.1, 8.55], d: 0.22, under: 'none' }, { is: 'belt', y: [12.3, 12.45], d: 0.07 }, { is: 'belt', y: [20.05, 20.25], d: 0.08 }, { is: 'cornice', y: [25.0, 26.42], d: 0.8, under: 'corbels', step: 0.55 }, { is: 'awning', over: [4.0, 6.55], y: 3.95, awning: { m: '#1f1f21', d: 1.6, drop: 0.7, valance: 0.3, s: 'Musik Müller', ink: '#d8d6cf' } }, { is: 'awning', over: [-0.3, 2.4], y: 3.95, awning: { m: '#c9c3b3', d: 1.5, drop: 0.65, valance: 0.25 } }],
});

// ---------------------------------------------------------------- no. 8: white with red ornaments, middle part on four consoles with half columns

const CHALK8: Mat = '#cfccc6', CHALK8B: Mat = '#d7d5cf', RUST: Mat = '#a5695e', X8 = [1.3, 3.0, 5.6, 7.75, 9.9, 12.5, 14.2];
export const K8 = house({
  key: 'kg8', house: 'w185316422', photos: ['commons:Krugerstr8.jpg', 'commons:Krugerstrasse 8.jpg'],
  top: 26.9, foot: 4.2, wall: CHALK8, trim: CHALK8B, rough: CHALK8, sashes: 'sash#d9d7d0', ground: { course: 0.7, len: 60, deep: 0.05, from: 0.6, to: 4.0, foot: [0.5, 0.06, '#8d5a50'] },
  sides: [{
    edges: [8, 7], names: [[7.4, 'Gallery Avatar', 'art']], L: 15.5, x: X8, bays: [{ x: 9.6, w: 6.6, hi: 3.3, lo: 0.5, kind: 'restaurant', n: 5, doors: [2], m: 'sash#4b3127' }, { x: 14.3, w: 1.6, hi: 3.3, lo: 0.5, kind: 'restaurant', n: 1, m: 'sash#4b3127' }], holes: [{ x: 2.0, w: 1.9, lo: -1, hi: 3.3, arch: true, as: 'door', m: 'sash#2f2824', light: 'glass', ring: 0.16 }, { x: 4.7, w: 1.4, lo: -1, hi: 3.0, as: 'door', m: 'sash#4b3127', light: 'glass', ring: 0.1 }], rows: { 1: { at: [2.15, 5.0, 7.75, 10.5, 13.35].map((x) => x / 15.5), w: 1.75, sash: [2, 2], sashes: 'sash#5b3a2c' } },
    draw: (q) => {
      const c = 7.75, S = CHALK8B; q.box(S, 4.0, 11.5, 8.55, 8.85, 0, 1.0, true); for (const x of [4.35, 6.6, 8.9, 11.15]) { bracket(q, S, x, 7.3, 8.55, 0, 0.9, 0.42); q.box(RUST, x - 0.17, x + 0.17, 7.55, 7.95, 0.62, 0.8); } balcony(q, S, 4.0, 11.5, 8.85, 1.0, 'stone'); for (const x of [2.15, 13.35]) balcony(q, S, x - 1.4, x + 1.4, 8.85, 0.45, 'stone');
      for (const x of [4.45, 6.68, 8.82, 11.05]) { q.pilaster(S, x, 0.46, 8.85, 12.3, 0, 0.26); q.column(S, x, 0.36, 9.0, 12.2, 0.17, 9); } q.box(S, 4.1, 11.4, 12.3, 12.75, 0, 0.55, true); q.prism(S, [[6.4, 12.75], [9.1, 12.75], [7.75, 13.65]], 0, 0.5); q.prism(CHALK8, [[6.8, 12.85], [8.7, 12.85], [7.75, 13.42]], 0.5, 0.52);
      q.detail(0.1, () => { for (const x of [4.15, 11.35]) for (let y = 13.0; y < 25.6; y += 0.42) { q.ball(RUST, [x - 0.12, y, 0.05], [0.09, 0.13, 0.05], 5); q.ball(RUST, [x + 0.12, y + 0.2, 0.05], [0.09, 0.13, 0.05], 5); } for (const x0 of [2.15, 13.35]) for (let k = -4; k <= 4; k++) q.ball(RUST, [x0 + k * 0.25, 12.2 - Math.cos((k / 4) * 1.5) * 0.22, 0.09], [0.13, 0.09, 0.06], 5); for (let k = -5; k <= 5; k++) q.ball(RUST, [c + k * 0.62, 12.52, 0.57], [0.16, 0.1, 0.05], 5); });
      for (const x of [2.15, 13.35]) bowHood(q, S, x, 16.6, 1.5, 0.45); for (const x of [5.6, 7.75, 9.9]) stucco(q, S, x, 16.9, 0.9); q.box(CHALK8, 3.9, 11.6, 26.4, 28.1, -0.4, 0.12, true); q.box(S, 3.7, 11.8, 27.5, 28.15, -0.5, 0.75, true); q.detail(0.1, () => { for (let v = 4.0; v < 11.6; v += 0.5) q.box(RUST, v - 0.14, v + 0.14, 26.95, 27.45, 0.12, 0.2); for (const [a, b] of [[0.2, 3.7], [11.9, 15.3]]) for (let v = a; v < b; v += 0.5) q.box(RUST, v - 0.13, v + 0.13, 25.1, 25.6, 0.02, 0.12); for (const [a, b] of [[0.5, 14.9]]) for (const x of [a, b]) for (let k = 0; k < 9; k++) q.ball(RUST, [x + Math.sin(k) * 0.14, 21.4 + k * 0.36, 0.04], [0.11, 0.12, 0.05], 5); }); hanging(q, 6.4, 5.6, 0.8, 1.0, '#5a5c58', '#c9474a', ['', 'Stadtboden', ''], false, 0.2); q.box('#8c3a33', 6.4, 12.9, 3.42, 3.6, 0, 0.5, true);
    },
  }],
  rows: plainRow([[4.2, 8.6, 4.9, 7.8], [8.6, 13.0, 9.15, 11.7], [13.0, 17.4, 14.3, 16.4], [17.4, 21.0, 18.2, 20.1], [21.0, 26.9, 21.7, 23.6]], { w: 1.15, frame: 0.12, sash: [2, 2] }, [{ face: 'bands', course: 0.7, deep: 0.04 }, {}, { arch: true }, {}, { arch: true }]),
  members: [{ is: 'belt', y: [4.05, 4.25], d: 0.09 }, { is: 'belt', y: [17.3, 17.45], d: 0.08 }, { is: 'belt', y: [20.9, 21.05], d: 0.08 }, { is: 'cornice', y: [25.6, 26.92], d: 0.6, under: 'none' }],
});

// ---------------------------------------------------------------- no. 12, Akademiestraße 2: cream, bays towards Akademiestraße, the corner a round tower on a carved foot, white awnings

const OAT: Mat = '#c9c4b8', OAT2: Mat = '#d1cdc2', OATS: Mat = 'sash#dcd9cf', X12a = [1.0, 2.2, 5.5, 9.3, 13.2, 16.2], X12k = [1.6, 4.4, 7.6, 11.0, 13.6, 16.2, 18.4];
/** plate with a garland between two windows */
export const garland = (q: Part, x: number, y: number, w = 1): void => stamp(q, `kg garland${w}`, x, y, 0, (p) => { p.box(OAT2, -0.62 * w, 0.62 * w, -0.6, 0.55, 0, 0.05); p.detail(0.1, () => { p.arc(OAT2, 0, 0, 0.2, 0.33, 0.05, 0.12, 0, Math.PI * 2, 12); p.ball(OAT2, [0, 0, 0.07], [0.2, 0.24, 0.06], 7); for (let k = -5; k <= 5; k++) p.ball(OAT2, [k * 0.11 * w, -0.2 - 0.32 * Math.cos((k / 5) * 1.5), 0.1], [0.09, 0.08, 0.06], 5); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.ball(OAT2, [s * 0.55 * w, -0.1 - k * 0.14, 0.08], [0.06, 0.08, 0.05], 5); }); });
const bay12 = (q: Part, c: number): void => { oriel(q, { c, half: 0.9, out: 0.9, slant: 0.65, y0: 8.3, y1: 20.1, floors: [[9.4, 11.4], [13.1, 15.0], [16.9, 18.7]], wall: OAT, trim: OAT2, sash: OATS, w: 1.15, side: 0.5, rows: 2, more: (p, l) => { for (const y of [12.35, 16.1]) garland(p, l / 2, y, 0.9); } }); balcony(q, OAT2, c - 0.9, c + 0.9, 8.6, 1.1, 'stone'); for (let k = 0; k < 4; k++) q.box(OAT2, c - 1.4 + k * 0.28, c + 1.4 - k * 0.28, 7.9 - k * 0.22, 8.12 - k * 0.22, 0, 0.92 - k * 0.22, true); mask(q, OAT2, c, 7.2, 0.24, 0.55); };
const lean = { m: '#d3d1cb' as Mat, d: 1.5, drop: 1.5, valance: 0.24, s: 'EVELYN Z.', ink: '#2c2b2a' as Mat }, shopE = { w: 1.8, hi: 3.7, lo: 0.7, kind: 'fashion' as const, n: 1, m: 'metal#cbc8c0' as Mat };
export const K12 = house({
  key: 'kg12', house: 'w103163615', photos: ['commons:Akademiestraße 02a.jpg', 'commons:Wien 01 Krugerstraße a.jpg', 'pmx:0fbf1fc7'],
  top: 25.6, foot: 4.6, wall: OAT, trim: OAT2, rough: OAT, sashes: OATS, ground: { course: 0.52, len: 60, deep: 0.05, from: 1.0, to: 4.4, foot: [1.0, 0.06, '#aaa69a'] },
  sides: [
    {
      edges: [10, 9], names: [[11, 'NÜD Coffee&Art', 'cafe']], L: 18.8, x: X12a, bays: shops([8.7, 12.3, 16.0], shopE), holes: [{ x: 5.0, w: 1.8, lo: -1, hi: 3.7, arch: true, as: 'door', m: 'sash#4a4640', light: 'glass', ring: 0.3, out: 0.14 }, { x: 1.7, w: 1.3, lo: 1.0, hi: 3.3, as: 'sash', m: OATS, ring: 0.1 }], rows: { 2: { bays: { 3: null } }, 3: { bays: { 3: null } }, 4: { bays: { 3: null } } },
      draw: (q) => { bay12(q, 9.3); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) q.arc(OAT2, 5.0 + s * (0.5 + i * 0.32), 4.35 - i * 0.12, 0.08, 0.2, 0, 0.14, 0, Math.PI * 1.7, 8); q.ball(OAT2, [5.0, 4.45, 0.18], [0.42, 0.5, 0.16], 8); for (const x of [1.6, 5.5, 13.2, 16.2]) for (const y of [12.35, 16.1]) garland(q, x, y, x === 1.6 ? 1.6 : 1); for (const x of [3.5, 7.2, 11.4, 14.7]) q.box(OAT2, x - 0.35, x + 0.35, 8.6, 19.6, 0, 0.05); },
    },
    {
      edges: [8], names: [[2.8, 'Bella Donna', 'fashion']], L: 4.7, x: [], draw: (q) => {
        const c = 2.35, FL: Pt2[] = [[9.4, 11.4], [13.1, 15.0], [16.9, 18.7]], foot = bowed(q, { c, half: 2.15, r: 2.35, y0: 8.3, y1: 19.7, floors: FL, wall: OAT, sash: OATS, n: 3, pier: 0.45, rows: 2 });
        foot.slice(1).forEach((b, i) => q.on(foot[i], b, (p, l) => { for (const y of [12.35, 16.1]) garland(p, l / 2, y, 0.85); p.box(OAT2, -0.06, l + 0.06, 8.05, 8.35, -0.5, 0.16, true); p.box(OAT2, -0.06, l + 0.06, 19.6, 20.0, -0.5, 0.2, true); p.box(OAT2, -0.06, l + 0.06, 20.0, 20.8, -0.14, 0.06, true); p.detail(0.1, () => { for (let v = 0.2; v < l; v += 0.27) p.lathe(OAT2, [[0.05, 8.35], [0.09, 8.55], [0.045, 8.85], [0.07, 9.1]], v, 0.05, 6); }); p.box(OAT2, -0.04, l + 0.04, 9.1, 9.24, -0.05, 0.14, true); }));
        for (const p of foot) q.column(OAT2, p[0], Math.max(0.15, p[1] - 0.12), 20.8, 23.3, 0.11, 8); const ring = Array.from({ length: 13 }, (_, i): Pt2 => { const a = (i * Math.PI) / 12; return [c - Math.cos(a) * 2.5, Math.sin(a) * 1.75]; }); ring.slice(1).forEach((b, i) => { q.on(ring[i], b, (p, l) => p.box('#c9cdc9', -0.02, l + 0.02, 23.3, 23.5, -0.1, 0.02)); q.tri('#b9c0bd', [ring[i][0], 23.5, ring[i][1]], [b[0], 23.5, b[1]], [c, 24.3, 0]); q.tri(OAT2, [b[0], 23.3, b[1]], [ring[i][0], 23.3, ring[i][1]], [c, 23.35, 0]); }); q.pane({ x: c, w: 1.5, lo: 20.1, hi: 22.9 }, 0.02, OATS, 2, 3, 0.08);
        for (let k = 0; k < 5; k++) { const f = 1 - k * 0.2; ring.slice(1).forEach((b, i) => q.on([c + (ring[i][0] - c) * f * 0.9, ring[i][1] * f * 0.8], [c + (b[0] - c) * f * 0.9, b[1] * f * 0.8], (p, l) => p.box(OAT2, -0.02, l + 0.02, 7.85 - k * 0.24, 8.1 - k * 0.24, -0.4, 0, true))); }
      },
    },
    { edges: [7], names: [[6.5, 'Shannon Cosmetics', 'beauty'], [15.9, 'Tea plus', 'cafe']], L: 19.8, x: X12k, bays: shops([2.0, 5.4], shopE), holes: [{ x: 8.8, w: 1.6, lo: -1, hi: 3.5, as: 'door', m: 'sash#2f4a3c', light: 'glass', ring: 0.12 }, { x: 11.4, w: 1.6, lo: -1, hi: 3.5, as: 'door', m: 'sash#2f4a3c', light: 'glass', ring: 0.12 }, ...same<Hole>([14.4, 17.4], { w: 1.4, lo: 1.1, hi: 3.5, as: 'sash', m: OATS, ring: 0.1 })], rows: { 2: { bays: { 2: null } }, 3: { bays: { 2: null } }, 4: { bays: { 2: null } } }, draw: (q) => { bay12(q, 7.6); hanging(q, 0.35, 5.3, 1.3, 0.75, '#2d3b63', '#d9d6c8', ['HOTEL', 'RÖMISCHER', 'KAISER'], false, 0.2); for (const [i, x] of X12k.entries()) if (i !== 2) for (const y of [12.35, 16.1]) garland(q, x, y, 1); } },
  ],
  rows: plainRow([[4.6, 8.3, 5.4, 7.2], [8.3, 12.7, 9.4, 11.5], [12.7, 16.5, 13.1, 15.1], [16.5, 19.8, 16.9, 18.8], [19.8, 25.6, 20.8, 22.7]], { w: 1.1, frame: 0.1, sash: [2, 2] }, [{ face: 'bands', course: 0.52, deep: 0.05 }]),
  members: [{ is: 'cornice', y: [8.1, 8.45], d: 0.28, under: 'none' }, { is: 'belt', y: [19.65, 19.85], d: 0.1 }, { is: 'cornice', y: [24.3, 25.62], d: 0.7, under: 'none' }, { is: 'awning', line: 0, at: [2.84, 3.77, 4.93], w: 2.2, y: 4.25, awning: lean }, { is: 'awning', line: 2, at: [0.14, 1.31], w: 2.2, y: 4.25, awning: lean }],
});

// ---------------------------------------------------------------- nos. 14 and 16, Akademiestraße 1: smooth and white over a row of arches

const SNOW: Mat = '#d2d2d0', SNOW2: Mat = '#d8d8d6', X14k = even(1.7, 26.3, 10), X14a = even(1.55, 14.1, 6);
const arches14 = (q: Part, xs: number[], L: number): void => { for (const x of xs) { hem(q, SNOW2, { x, w: 1.55, lo: 0, hi: 3.7, rise: 0.78 }, 0, 0.2, 0.06); q.box(SNOW2, x - 0.13, x + 0.13, 3.65, 4.05, 0, 0.11); } void L; };
const shopA = { w: 1.55, hi: 3.7, lo: 0.15, arch: true, kind: 'fashion' as const, n: 1, m: 'metal#29292b' as Mat };
export const K14 = house({
  key: 'kg14', house: 'r2449053', photos: ['pmx:d6858ca8', 'pmx:0fbf1fc7', 'commons:Wohnhaus 29328 in A-1010 Wien.jpg'],
  top: 25.1, foot: 4.8, wall: SNOW, trim: SNOW2, sashes: 'sash#e2e2df', ground: { foot: [0.4, 0.04, '#a9a9a6'] },
  sides: [
    { edges: [0, 1, 2], L: 28.0, x: X14k, bays: shops(X14k.filter((_, i) => i !== 5), shopA), holes: [{ x: X14k[5], w: 1.7, lo: -1, hi: 3.8, arch: true, as: 'door', m: 'sash#3e3a36', light: 'glass', ring: 0 }], draw: (q, L) => arches14(q, X14k, L) },
    { edges: [3], L: 1.0, x: [] },
    { edges: [4], names: [[1.4, 'SKY FRAME', 'art']], L: 5.4, x: [2.7], bays: shops([2.7], shopA), draw: (q, L) => arches14(q, [2.7], L) },
    { edges: [5, 6], L: 15.6, x: X14a, bays: shops(X14a, shopA), draw: (q, L) => { arches14(q, X14a, L); for (const x of X14a.slice(0, 5)) letters(q, '#e2e0da', 'Sartorio', x, 3.05, 0.2, 0.0, 0.9, 0.004); } },
  ],
  rows: plainRow([[4.8, 9.0, 5.7, 7.9], [9.0, 12.8, 9.7, 11.8], [12.8, 16.4, 13.5, 15.4], [16.4, 19.8, 17.1, 18.9], [19.8, 25.1, 20.5, 22.1]], { w: 1.25, frame: 0.18, sash: [2, 3] }),
  members: [{ is: 'cornice', y: [4.6, 5.0], d: 0.22, under: 'none' }, { is: 'belt', y: [19.7, 19.85], d: 0.08 }, { is: 'cornice', y: [23.9, 25.12], d: 0.65, under: 'none' }],
});
