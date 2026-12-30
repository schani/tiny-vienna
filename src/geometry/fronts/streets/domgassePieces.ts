import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { hanging } from './franziskanerLanes';
import { corner } from './franziskanerPlatz';
import { letters, type Hole } from './herrengassePieces';
import { shellHood } from './johannesAnna';
import { hem, high, ledge, rails } from './kaerntnerPieces';
import { lattice, rope } from './singerPieces';
import { bowed, even, house, pipe, same, shops } from './viertelKit';

/** Domgasse, Grünangergasse, Schulerstraße and Kumpfgasse: the old quarter behind the choir of the cathedral. */

const IRON: Mat = 'iron#26282b', WHITE: Mat = 'sash#e0ded7';
export const seq = (a: number, b: number): number[] => Array.from({ length: a - b + 1 }, (_, i) => a - i);
/** field with notched corners */
export const field = (q: Part, m: Mat, x: number, w: number, a: number, b: number, z = 0): void => { const h = w / 2, n = Math.min(0.14, (b - a) * 0.3); q.prism(m, [[x - h + n, a], [x + h - n, a], [x + h, a + n], [x + h, b - n], [x + h - n, b], [x - h + n, b], [x - h, b - n], [x - h, a + n]], z, z + 0.014); };
export const barred = (xs: number[], o: Partial<Hole> = {}): Hole[] => same<Hole>(xs, { w: 1.1, lo: 1.1, hi: 2.95, as: 'sash', m: WHITE, ring: 0.12, bars: true, ...o });

/** hood that swings up in the middle and rests on a short frieze */
export const swan = (q: Part, m: Mat, x: number, y: number, w: number): void => stamp(q, `dg swan${w}${m}`, x, y, 0, (p) => { const o = ([[-1, 0.3], [-0.72, 0.32], [-0.5, 0.52], [-0.24, 0.7], [0.24, 0.7], [0.5, 0.52], [0.72, 0.32], [1, 0.3]] as Pt2[]).map(([a, b]): Pt2 => [a * w, b]); p.prism(m, [[-0.78 * w, 0], [0.78 * w, 0], ...[...o].reverse().map(([a, b]): Pt2 => [a * 0.88, b])], 0, 0.07); rope(p, m, o, 0.24, 0.1); p.detail(0.1, () => p.ball(m, [0, 0.34, 0.1], [0.16, 0.18, 0.06], 7)); });

// ---------------------------------------------------------------- Grünangergasse 4, Palais Fürstenberg: weathered brown plaster over dark blocks, two greyhounds over the gate

const UMB: Mat = '#aa9f8b', UMB2: Mat = '#8d8271', FRAME4: Mat = '#b8a783', DARK4: Mat = '#968d7e', X4d = [1.75, 4.65, 7.55, 10.45, 13.35, 16.25, 19.1], X4g = [1.6, 4.4, 7.0, 9.45, 11.9, 14.5, 17.3];
/** hood of the first storey: a bow (0) or a point (1) that breaks out of straight ends, tendrils under it */
const hoodF = (q: Part, x: number, y: number, kind: number, w = 1): void => stamp(q, `dg hood${kind}${w}`, x, y, 0, (p) => {
  const o: Pt2[] = kind ? [[-1, 0.5], [-0.62, 0.52], [-0.5, 0.72], [0, 1.02], [0.5, 0.72], [0.62, 0.52], [1, 0.5]] : [[-1, 0.5], [-0.62, 0.52], [-0.48, 0.74], [-0.22, 0.9], [0.22, 0.9], [0.48, 0.74], [0.62, 0.52], [1, 0.5]]; const s = o.map(([a, b]): Pt2 => [a * w, b]);
  p.prism(UMB2, [[-0.74 * w, 0], [0.74 * w, 0], ...[...s].reverse().map(([a, b]): Pt2 => [a * 0.86, b])], 0, 0.08); rope(p, UMB2, s, 0.22, 0.09); p.detail(0.1, () => { p.ball(UMB2, [0, 0.42, 0.13], [0.18, 0.2, 0.09], 7); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) p.ball(UMB2, [e * (0.3 + i * 0.15) * w, 0.32 - i * 0.04, 0.11], [0.12, 0.09, 0.06], 6); });
});
const apronF = (q: Part, x: number, y: number): void => stamp(q, 'dg apron4', x, y, 0, (p) => p.detail(0.1, () => { for (const s of [-1, 1]) { p.arc(UMB2, s * 0.36, -0.22, 0.08, 0.18, 0, 0.07, 0, Math.PI * 1.7, 9); p.ball(UMB2, [s * 0.14, -0.34, 0.04], [0.14, 0.12, 0.05], 6); } p.ball(UMB2, [0, -0.5, 0.04], [0.1, 0.13, 0.05], 6); }));
/** a hound that sits up on the cornice and looks back */
const hound = (q: Part, x: number, y: number, z: number, s: 1 | -1, m: Mat): void => { const v = (a: number, b: number, c = 0): V3 => [x + s * a, y + b, z + c]; q.limb(m, v(0.55, 0.2), v(-0.05, 0.42), 0.17, 0.15, 7); q.limb(m, v(-0.05, 0.42), v(-0.28, 0.72), 0.14, 0.08, 7); q.limb(m, v(-0.28, 0.72), v(-0.24, 1.02), 0.075, 0.07, 6); q.ball(m, v(-0.2, 1.08), [0.11, 0.1, 0.09], 7); q.limb(m, v(-0.18, 1.08), v(0.12, 1.16), 0.06, 0.03, 6); q.limb(m, v(-0.28, 1.14), v(-0.36, 1.27), 0.03, 0.01, 4); for (const c of [-0.09, 0.09]) { q.limb(m, v(-0.08, 0.35, c), v(-0.4, 0.05, c), 0.055, 0.035, 5); q.limb(m, v(0.5, 0.2, c), v(0.2, 0.02, c), 0.08, 0.04, 5); } q.limb(m, v(0.65, 0.12), v(0.95, 0.1), 0.035, 0.015, 4); };
const lowF = (q: Part, xs: number[], rich: number[]): void => { lattice(q, xs, 1.2, 2.4, 4.75); for (const [i, x] of xs.entries()) { q.pane({ x, w: 1.1, lo: 0.55, hi: 1.75 }, 0.05, 'metal#6b655a', 2, 1, 0.05); if (rich.includes(i)) { for (const s of [-1, 1]) bracket(q, UMB2, x + s * 0.62, 1.2, 2.2, 0, 0.45, 0.24); q.box(UMB2, x - 0.95, x + 0.95, 2.15, 2.38, 0, 0.55, true); } for (let k = -2; k <= 2; k++) q.prism(DARK4, [[x + k * 0.24 - 0.11, 4.95], [x + k * 0.24 + 0.11, 4.95], [x + k * 0.34 + 0.14, 5.65], [x + k * 0.34 - 0.14, 5.65]], 0, 0.09); } };
const holesF = (xs: number[]): Hole[] => same<Hole>(xs, { w: 1.2, lo: 2.4, hi: 4.75, as: 'sash', m: WHITE, ring: 0.1, sill: true });
const upperF = (q: Part, xs: number[]): void => { for (const [i, x] of xs.entries()) { hoodF(q, x, 10.25, i % 2); hoodF(q, x, 14.35, 2, 0.9); apronF(q, x, 7.15); apronF(q, x, 11.95); } };
export const G4 = house({
  key: 'dg4', house: 'r1615597', photos: ['commons:Palais Fürstenberg -Grünangerg -Domgasse.JPG', 'commons:Grünangergasse4.jpg', 'commons:Palais Fürstenberg Portal.jpg'],
  top: 18.5, foot: 6.2, wall: UMB, trim: FRAME4, rough: DARK4, base: DARK4, sashes: WHITE, ground: { course: 0.62, len: 1.2, deep: 0.09, from: 0.6, to: 5.7, foot: [0.55, 0.14, '#7d7568'] },
  sides: [
    {
      edges: seq(9, 1), L: 18.9, x: X4g, holes: [...holesF(X4g.filter((_, i) => i !== 3)), { x: 9.45, w: 2.3, lo: -1, hi: 4.35, arch: true, as: 'door', m: 'sash#b08a58', light: 'glass', ring: 0 }],
      draw: (q, L) => {
        const c = 9.45, S: Mat = '#a39a8a'; lowF(q, X4g.filter((_, i) => i !== 3), [0, 5]); hem(q, S, { x: c, w: 2.3, lo: 0, hi: 4.35, rise: 1.15 }, 0, 0.5, 0.16); for (const s of [-1, 1]) { q.box(S, c + s * 1.4 - 0.26, c + s * 1.4 + 0.26, -0.5, 3.2, 0, 0.16); const x = c + s * 2.05; q.box(S, x - 0.48, x + 0.48, -0.6, 0.55, 0, 1.0); q.column(S, x, 0.52, 0.55, 4.85, 0.31, 12); for (let k = 0; k < 5; k++) q.lathe(S, [[0.36, 0.75 + k * 0.82], [0.41, 0.82 + k * 0.82], [0.41, 1.1 + k * 0.82], [0.36, 1.17 + k * 0.82]], x, 0.52, 12); q.box(S, x - 0.48, x + 0.48, 4.85, 5.2, 0, 1.0, true); hound(q, c + s * 1.85, 6.35, 0.55, s as 1 | -1, '#b5ad9d'); const v = Array.from({ length: 8 }, (_, i): Pt2 => { const t = i / 7; return [c + s * (2.3 - t * 1.7), 5.95 + Math.sin(t * 1.5) * 0.7]; }); rope(q, S, v, 0.5, 0.12); }
        q.run([[c - 2.7, 0], [c - 2.7, 1.0], [c + 2.7, 1.0], [c + 2.7, 0]], [[0, 5.15], [0.05, 5.2], [0.05, 5.45], [0.24, 5.65], [0.24, 5.8], [-0.6, 5.9]], S); q.ball('#b5ad9d', [c, 5.45, 1.06], [0.42, 0.58, 0.16], 10); q.ball('#b5ad9d', [c, 6.25, 0.8], [0.5, 0.3, 0.2], 9); upperF(q, X4g); void L;
      },
    },
    { edges: [0], L: 20.8, x: X4d, holes: holesF(X4d), draw: (q, L) => { lowF(q, X4d, [1, 3, 5]); upperF(q, X4d); corner(q, UMB, 0, 1, 6.6, 17.0, 0.62, 0.42, 0.07); corner(q, UMB, L, -1, 6.6, 17.0, 0.62, 0.42, 0.07); } },
  ],
  rows: [
    { y: [6.2, 11.4], w: 1.25, lo: 7.35, hi: 10.0, frame: 0.17, sill: true, sash: [2, 3] }, { y: [11.4, 15.5], w: 1.2, lo: 12.1, hi: 14.15, frame: 0.17, sill: true, sash: [2, 3] }, { y: [15.5, 18.5], w: 1.1, lo: 15.95, hi: 17.05, frame: 0.13, sill: false, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.75, 6.4], d: 0.34, under: 'none', m: UMB2 }, { is: 'cornice', y: [17.45, 18.52], d: 0.55, under: 'none' }, { is: 'flag', line: 1, at: [-0.42, -0.34], y: 5.6, z: 0.1, flag: { m: ['#a83034', '#dedad2', '#a83034'], pole: 1.5, rise: 45, w: 0.8, h: 1.1 } }],
});

// ---------------------------------------------------------------- Schulerstraße 16 and Grünangergasse 1, Neuberger Hof: white, gate with golden arms between lions

const SNOW1: Mat = '#cfceca', SNOW2: Mat = '#d5d4d0', X1s = even(1.8, 16.8, 6), X1a = even(1.7, 37.8, 13), X1b = even(1.6, 19.7, 7), X1k = even(1.8, 67.2, 21);
export const G1 = house({
  key: 'dg1', house: 'context-270', photos: ['commons:Gruenangergasse1.jpg', 'commons:Grünangergasse 1 Wien 2009 PD IMG 7247.JPG', 'commons:Wien 01 Grünangergasse a.jpg', 'commons:Wien 01 Kumpfgasse b.jpg'],
  top: 21.7, foot: 5.0, wall: SNOW1, trim: SNOW2, base: '#cbc9c1', sashes: WHITE, ground: { foot: [0.6, 0.05, '#a9a69d'] },
  sides: [
    { edges: [7], names: [[29.7, 'Weibels Wirtshaus', 'restaurant']], L: 69.0, x: X1k, holes: barred(X1k.filter((_, i) => i % 5 !== 2)).concat(same<Hole>(X1k.filter((_, i) => i % 5 === 2), { w: 1.6, lo: -1, hi: 2.9, as: 'door', m: 'sash#4c5350', ring: 0.12 })), rows: { 1: { head: 'none' }, 2: { head: 'none' }, 3: { head: 'none' } } },
    { edges: [8], names: [[4.1, 'First American Bar', 'bar']], L: 18.6, x: X1s, bays: shops(X1s, { w: 1.9, hi: 3.3, lo: 0.6, kind: 'fashion', n: 1, m: 'metal#4c4a46' }) },
    { edges: [0], names: [[4.3, 'Re.', 'fashion']], L: 39.5, x: X1a, holes: barred(X1a.filter((_, i) => i > 4)), bays: shops(X1a.slice(0, 5), { w: 1.6, hi: 2.9, lo: 0.6, kind: 'art', n: 1, m: 'metal#3b3d3d' }), draw: (q, L) => { q.box('#8fa89c', L - 3.0, L - 1.6, 3.7, 4.4, 0.02, 0.06); letters(q, '#33403b', 'Neuberger Hof', L - 2.3, 4.05, 0.2, 0.062, 1.2, 0.003); } },
    { edges: [1], L: 0.41, x: [] },
    {
      edges: [2], L: 4.7, x: [2.35], holes: [{ x: 2.35, w: 2.3, lo: -1, hi: 3.55, arch: true, as: 'door', m: 'sash#22322c', light: 'glass', ring: 0 }],
      draw: (q) => {
        const S: Mat = '#d2d0c9', c = 2.35; hem(q, S, { x: c, w: 2.3, lo: 0, hi: 3.55, rise: 1.15 }, 0, 0.36, 0.14); for (const s of [-1, 1]) { const x = c + s * 1.65; q.pilaster(S, x, 0.5, 0, 3.6, 0, 0.3); q.box(S, x - 0.36, x + 0.36, 3.6, 4.0, 0, 0.45, true); const o: Pt2[] = [[c + s * 2.15, 4.25], [c + s * 2.15, 4.5], [c + s * 1.25, 5.1], [c + s * 1.05, 4.85]]; q.prism(S, s < 0 ? o : o.reverse(), 0, 0.62); }
        const b = Array.from({ length: 11 }, (_, i): Pt2 => { const t = -1 + i / 5; return [c + t * 1.2, 4.85 + (1 - t * t) * 0.35]; }); rope(q, S, b, 0.45, 0.13); q.ball('metal#c09a3f', [c, 4.35, 0.3], [0.3, 0.42, 0.1], 10); q.ball(S, [c, 4.35, 0.22], [0.44, 0.56, 0.1], 10); for (let k = -2; k <= 2; k++) q.ball('metal#8f877a', [c + k * 0.13, 4.92 + (2 - Math.abs(k)) * 0.05, 0.3], 0.075, 6); for (const s of [-1, 1]) { q.ball(S, [c + s * 0.72, 4.3, 0.26], [0.17, 0.28, 0.14], 8); q.ball(S, [c + s * 0.64, 4.62, 0.32], 0.14, 8); q.limb(S, [c + s * 0.7, 4.4, 0.3], [c + s * 0.42, 4.42, 0.36], 0.06, 0.05, 5); q.limb(S, [c + s * 0.78, 4.1, 0.26], [c + s * 0.9, 3.85, 0.28], 0.08, 0.06, 5); }
      },
    },
    { edges: [3], L: 0.5, x: [] },
    { edges: [4], L: 21.3, x: X1b, holes: barred(X1b) },
  ],
  rows: [
    { y: [5.0, 9.4], w: 1.25, lo: 5.9, hi: 8.05, frame: 0.12, sill: true, head: 'slab', frieze: 0.18, out: 0.26, sash: [2, 3] }, { y: [9.4, 13.2], w: 1.22, lo: 10.1, hi: 12.0, frame: 0.12, sill: true, head: 'slab', frieze: 0.14, out: 0.22, sash: [2, 3] }, { y: [13.2, 16.7], w: 1.2, lo: 13.85, hi: 15.6, frame: 0.12, sill: true, head: 'slab', frieze: 0.1, out: 0.18, sash: [2, 3] }, { y: [16.7, 21.7], w: 1.15, lo: 17.4, hi: 18.75, frame: 0.1, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.85, 5.15], d: 0.12, under: 'none' }, { is: 'belt', y: [16.5, 16.72], d: 0.07 }, { is: 'cornice', y: [20.7, 21.72], d: 0.55, under: 'none' }],
});

// ---------------------------------------------------------------- Grünangergasse 3-5: ochre, rough blocks below, hoods by turns pointed and round

const HAY: Mat = '#b9a88a', HAY2: Mat = '#af9e80', X35 = even(1.55, 16.75, 7);
export const G35 = house({
  key: 'dg35', house: 'w169186427', photos: ['commons:Grünangergasse 3-5.jpg'],
  top: 24.7, foot: 4.4, wall: HAY, trim: HAY2, rough: HAY, base: '#b5ab99', sashes: WHITE, ground: { course: 0.6, len: 1.1, deep: 0.08, from: 0.6, to: 4.2, foot: [0.55, 0.1, '#9d9484'] },
  sides: [{ edges: [11], L: 18.3, x: X35, holes: [{ x: X35[3], w: 1.7, lo: -1, hi: 3.4, as: 'door', m: 'sash#4a3022', light: 'glass', ring: 0.24, out: 0.16 }, ...same<Hole>(X35.filter((_, i) => i !== 3), { w: 1.25, lo: 0.9, hi: 2.95, arch: true, as: 'sash', m: 'sash#33302c', ring: 0.1, bars: true })], draw: (q) => { const c = X35[3]; q.arc(HAY2, c, 5.75, 0.5, 0.78, 0, 0.22, 0, Math.PI * 2, 18); q.arc('glass#39434a', c, 5.75, 0, 0.5, 0.02, 0.05, 0, Math.PI * 2, 14); const o = Array.from({ length: 9 }, (_, i): Pt2 => { const t = -1 + i / 4; return [c + t * 1.3, 6.7 + (1 - t * t) * 0.6]; }); rope(q, HAY2, o, 0.35, 0.12); for (const s of [-1, 1]) q.pilaster(HAY2, c + s * 1.1, 0.34, 3.7, 6.6, 0, 0.16); q.box(HAY2, c - 1.35, c + 1.35, 3.5, 3.72, 0, 0.32, true); for (const [i, x] of X35.entries()) { hoodOchre(q, x, 11.35, i % 2); hoodOchre(q, x, 15.75, 2); } } }],
  rows: [
    { y: [4.4, 8.6], w: 1.25, lo: 5.1, hi: 7.4, face: 'rough', course: 0.45, len: 0.9, deep: 0.08, frame: 0.1, sill: true, sash: [2, 2], bays: { 3: null } }, { y: [8.6, 12.7], w: 1.25, lo: 9.35, hi: 11.2, frame: 0.16, sill: true, sash: [2, 2] }, { y: [12.7, 16.9], w: 1.22, lo: 13.5, hi: 15.6, frame: 0.16, sill: true, sash: [2, 2] }, { y: [16.9, 20.4], w: 1.2, lo: 17.6, hi: 19.35, frame: 0.16, sill: true, head: 'slab', frieze: 0.16, out: 0.22, sash: [2, 2] }, { y: [20.4, 24.7], w: 1.12, lo: 20.9, hi: 22.3, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [8.0, 8.75], d: 0.34, under: 'none' }, { is: 'cornice', y: [23.3, 24.72], d: 0.8, under: 'corbels', step: 0.9 }],
});
function hoodOchre(q: Part, x: number, y: number, kind: number): void { stamp(q, `dg hoodo${kind}`, x, y, 0, (p) => { const o: Pt2[] = kind === 1 ? [[-1, 0.4], [-0.55, 0.42], [0, 0.95], [0.55, 0.42], [1, 0.4]] : Array.from({ length: 9 }, (_, i): Pt2 => { const t = -1 + i / 4; return [t, 0.4 + (Math.abs(t) < 0.8 ? 0.45 * Math.cos((t / 0.8) * (Math.PI / 2)) : 0)]; }); p.prism(HAY2, [[-0.78, 0], [0.78, 0], ...[...o].reverse().map(([a, b]): Pt2 => [a * 0.88, b])], 0, 0.08); rope(p, HAY2, o, 0.24, 0.1); p.detail(0.1, () => { for (let i = -2; i <= 2; i++) p.ball(HAY2, [i * 0.2, 0.3 - Math.abs(i) * 0.03, 0.12], [0.12, 0.13, 0.07], 6); for (const s of [-1, 1]) bracket(p, HAY2, s * 0.72, -0.25, 0.36, 0, 0.2, 0.14); }); }); }

// ---------------------------------------------------------------- Grünangergasse 6, Zu den sieben Brunnen: sage green, darker frames

const SAGE6: Mat = '#a2a698', SAGE6B: Mat = '#7f8378', X6 = [2.0, 5.2, 8.4, 11.5];
export const G6 = house({
  key: 'dg6', house: 'w169186429', photos: ['commons:Gruenangergasse6.jpg', 'commons:Grünangergasse 6-IMG 2990.JPG'],
  top: 13.95, foot: 4.1, wall: SAGE6, trim: SAGE6B, rough: SAGE6, sashes: WHITE, ground: { course: 0.45, len: 60, deep: 0.05, from: 0.5, to: 3.9, foot: [0.45, 0.07, '#7e8073'] },
  sides: [{ edges: [0], L: 13.4, x: X6, holes: [{ x: 1.9, w: 1.5, lo: -1, hi: 3.0, arch: true, as: 'door', m: IRON, ring: 0.16 }, { x: 8.0, w: 1.7, lo: -1, hi: 3.1, arch: true, as: 'door', m: 'sash#2f4638', light: 'wood', ring: 0.2 }], bays: [{ x: 5.0, w: 1.5, hi: 2.9, lo: 0.8, arch: true, kind: 'art', n: 1, m: 'metal#3c4a40' }, { x: 11.3, w: 1.6, hi: 2.9, lo: 0.7, arch: true, kind: 'art', n: 1, m: 'metal#3c4a40' }], draw: (q, L) => { corner(q, SAGE6B, 0, 1, 4.4, 8.6, 0.3, 0.45, 0.04); pipe(q, L - 0.1, 13.3, 'metal#8d9184'); } }],
  rows: [
    { y: [4.1, 8.9], w: 1.25, lo: 5.1, hi: 7.2, frame: 0.2, sill: true, head: 'gable', frieze: 0.3, rise: 0.36, out: 0.28, carved: true, face: 'bands', course: 0.42, deep: 0.04, sash: [2, 3], bays: { 0: { head: 'slab' }, 3: { head: 'slab' } } }, { y: [8.9, 11.8], w: 1.2, lo: 9.4, hi: 10.95, frame: 0.18, sill: true, head: 'slab', frieze: 0.12, out: 0.24, sash: [2, 3], bays: { 1: { head: 'gable', rise: 0.32 }, 2: { head: 'gable', rise: 0.32 } } }, { y: [11.8, 13.95], w: 1.1, lo: 12.05, hi: 13.0, frame: 0.12, sill: false, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [3.95, 4.2], d: 0.09 }, { is: 'belt', y: [8.75, 8.95], d: 0.09 }, { is: 'cornice', y: [13.25, 13.97], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- Grünangergasse 8, Kipflhaus: cream, the baker's arms with croissants between two windows

const BUN: Mat = '#cdc4ae', BUN2: Mat = '#bcb097', X8 = [1.55, 4.15, 6.6, 9.0, 11.6, 14.3, 17.2];
export const G8 = house({
  key: 'dg8', house: 'r1570349', photos: ['commons:Kipflhaus.JPG', 'commons:Gruenangergasse8.jpg'],
  top: 15.6, foot: 4.2, wall: BUN, trim: BUN2, base: '#cbc6ba', sashes: WHITE, ground: { course: 0.55, len: 60, deep: 0.03, from: 0.6, to: 3.9, foot: [0.55, 0.06, '#a8a193'] },
  sides: [{
    edges: [7, 6, 5, 4, 3, 2], names: [[10.4, 'AISAWAN', 'beauty']], L: 19.9, x: X8, holes: [{ x: 7.8, w: 2.2, lo: -1, hi: 3.3, arch: true, as: 'door', m: 'sash#5a2f22', light: 'wood', ring: 0.26, out: 0.1 }, ...barred([1.55, 4.15, 11.6, 14.3, 17.2], { m: 'sash#4c3a30', w: 1.2, hi: 2.8 })],
    draw: (q) => { const c = 7.8; for (const s of [-1, 1]) bracket(q, BUN2, c + s * 1.7, 3.4, 4.35, 0, 0.45, 0.3); const o = Array.from({ length: 11 }, (_, i): Pt2 => { const t = -1 + i / 5; return [c + t * 2.2, 4.45 + Math.cos(t * Math.PI) * 0.1]; }); rope(q, BUN2, o, 0.36, 0.15); for (const y of [5.6, 7.1]) { q.ball(BUN2, [c, y, 0.04], [0.32, 0.36, 0.08], 9); q.detail(0.1, () => { for (const s of [-1, 1]) { q.arc(BUN2, c + s * 0.3, y + 0.24, 0.05, 0.14, 0, 0.09, 0, Math.PI * 1.7, 9); q.ball(BUN2, [c + s * 0.32, y - 0.18, 0.05], [0.14, 0.1, 0.05], 6); } q.arc(BUN2, c, y - 0.02, 0.09, 0.18, 0.1, 0.15, Math.PI * 1.1, Math.PI * 1.9, 8); }); } for (const x of X8) field(q, BUN2, x, 1.1, 8.62, 9.0); for (const x of X8) { q.arc(BUN2, x, 12.05, 0.0, 0.02, 0, 0.02, 0, Math.PI, 4); field(q, '#c5bba3', x, 1.0, 11.9, 12.2); } },
  }],
  rows: [
    { y: [4.2, 8.5], w: 1.25, lo: 5.2, hi: 7.3, frame: 0.15, sill: true, head: 'slab', frieze: 0.18, out: 0.26, sash: [2, 3] }, { y: [8.5, 11.8], w: 1.22, lo: 9.2, hi: 10.85, frame: 0.14, sill: true, head: 'slab', frieze: 0.14, out: 0.22, sash: [2, 3] }, { y: [11.8, 15.6], w: 1.15, lo: 12.4, hi: 13.7, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.05, 4.25], d: 0.07 }, { is: 'cornice', y: [14.55, 15.62], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- Grünangergasse 10, Zum grünen Anker: white with sand coloured frames, the Georgian inn

const CHALK10: Mat = '#cfcdc6', SAND10: Mat = '#bfb39a', X10a = even(1.6, 16.0, 6), X10b = even(1.7, 27.0, 10), WOOD10: Mat = 'sash#5b3a28';
export const G10 = house({
  key: 'dg10', house: 'w169186441', photos: ['commons:Gruenangergasse10.jpg', 'commons:Grünangergasse 10-IMG 2987.JPG'],
  top: 18.35, foot: 4.5, wall: CHALK10, trim: SAND10, sashes: WHITE, ground: { foot: [0.6, 0.05, '#aca796'] },
  sides: [
    { edges: [10], L: 17.6, x: X10a, bays: shops([9.4, 12.6, 15.6], { w: 1.9, hi: 2.7, lo: 0.8, kind: 'restaurant', n: 2, m: WOOD10 }), holes: barred([1.8, 4.8]) },
    { edges: [9], names: [[20.3, 'Ma Creperie', 'restaurant']], L: 28.7, x: X10b, bays: shops([2.2, 5.2, 8.2], { w: 2.1, hi: 2.75, lo: 0.8, kind: 'restaurant', n: 2, m: WOOD10 }), holes: [{ x: 14.4, w: 1.9, lo: -1, hi: 3.2, arch: true, as: 'door', m: 'sash#2f2b27', light: 'glass', ring: 0.24 }, ...barred([11.3, 17.6, 20.8, 23.9, 27.0])], draw: (q) => { q.box(SAND10, 12.7, 16.1, 3.75, 4.3, 0, 0.09); for (const s of [-1, 1]) bracket(q, SAND10, 14.4 + s * 1.45, 3.1, 3.8, 0, 0.24, 0.22); hanging(q, 9.8, 5.2, 0.95, 1.9, '#a5333a', '#ece6dc', ['', '', 'TIFLIS']); letters(q, 'metal#8a5a34', 'RESTAURANT', 5.2, 3.5, 0.36, 0.05, 3.2, 0.05, false); } },
  ],
  rows: [
    { y: [4.5, 9.0], w: 1.25, lo: 5.5, hi: 7.7, frame: 0.24, sill: true, head: 'key', frieze: 0.24, out: 0.2, sash: [2, 3] }, { y: [9.0, 12.5], w: 1.22, lo: 9.6, hi: 11.3, frame: 0.2, sill: true, head: 'slab', frieze: 0.18, out: 0.2, sash: [2, 3] }, { y: [12.5, 15.5], w: 1.2, lo: 13.0, hi: 14.55, frame: 0.18, sill: true, head: 'slab', frieze: 0.1, out: 0.16, sash: [2, 3] }, { y: [15.5, 18.35], w: 1.12, lo: 15.85, hi: 16.95, frame: 0.14, sill: false, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.35, 4.6], d: 0.07 }, { is: 'cornice', y: [8.7, 9.1], d: 0.24, under: 'none' }, { is: 'cornice', y: [17.5, 18.37], d: 0.48, under: 'none' }, { is: 'awning', line: 0, over: [2.7, 5.4], y: 3.4, awning: { m: '#8d2f33', d: 1.4, drop: 0.5, valance: 0.22 } }],
});

// ---------------------------------------------------------------- Domgasse 1, corners of Strobelgasse and Schulerstraße: beige, arched windows between the shops and a cornice on corbels

const FAWN: Mat = '#b9b1a0', FAWN2: Mat = '#a99f8c', PALE1: Mat = '#c9c4b5', X1l = [2.2, 5.6, 8.1, 10.6, 13.1, 16.1], W1l = [2.3, 1.5, 1.5, 1.5, 1.5, 2.3], X1u = [2.9, 4.9];
const corbel1 = (q: Part, a: number, b: number, y = 7.42): void => q.detail(0.12, () => { for (let v = a + 0.2; v < b; v += 0.5) bracket(q, FAWN2, v, y, y + 0.5, 0, 0.36, 0.17); });
const arched1 = (q: Part, xs: number[], ws: number[], L: number): void => { for (const [i, x] of xs.entries()) { const w = ws[i], up = w / 2; hem(q, FAWN2, { x, w, lo: 4.75, hi: 7.0, rise: up }, 0, 0.18, 0.08); q.box(FAWN2, x - w / 2 - 0.2, x + w / 2 + 0.2, 4.55, 4.75, 0, 0.12); } corbel1(q, 0, L); };
/** woven frames of plain bands, as on the narrow side */
const knot = (q: Part, x: number, y: number, k: number): void => { const m = FAWN2; for (const s of [-1, 1]) { q.box(m, x - 0.75, x + 0.75, y + s * 0.62 * k - 0.05, y + s * 0.62 * k + 0.05, 0, 0.045); q.box(m, x + s * 0.75 - 0.05, x + s * 0.75 + 0.05, y - 0.62 * k, y + 0.62 * k, 0, 0.045); q.box(m, x - 0.4, x + 0.4, y + s * 0.9 * k - 0.05, y + s * 0.9 * k + 0.05, 0, 0.035); q.box(m, x + s * 0.4 - 0.05, x + s * 0.4 + 0.05, y - 0.9 * k, y + 0.9 * k, 0, 0.035); q.box(m, x + s * 1.0 - 0.05, x + s * 1.0 + 0.05, y - 0.3 * k, y + 0.3 * k, 0, 0.04); q.box(m, x - 1.0, x + 1.0, y + s * 0.3 * k - 0.05, y + s * 0.3 * k + 0.05, 0, 0.04); } };
const aprons1 = (q: Part, xs: number[], ws: number[]): void => q.detail(0.1, () => { for (const [i, x] of xs.entries()) for (const y of [8.6, 12.35, 15.95]) { const w = ws[i] - 0.1; q.box(FAWN2, x - w / 2, x + w / 2, y - 0.22, y + 0.22, 0, 0.03); for (let v = -w / 2 + 0.16; v < w / 2; v += 0.27) q.ball(FAWN, [x + v, y, 0.035], [0.1, 0.15, 0.03], 5); } });
const lamps1 = (q: Part, xs: number[]): void => { for (const x of xs) { q.limb(IRON, [x, 3.7, 0], [x, 3.7, 0.45], 0.02, 0.02, 4); q.lathe('glow#eee3c4', [[0.08, 3.25], [0.13, 3.58]], x, 0.45, 6); q.lathe(IRON, [[0.15, 3.58], [0.03, 3.74]], x, 0.45, 6); } };
const wide1 = { 0: { w: 2.3, sash: [4, 3] as [number, number] }, 5: { w: 2.3, sash: [4, 3] as [number, number] } };
export const D1 = house({
  key: 'dgd1', house: 'w169186437', photos: ['commons:Domgasse 1.jpg', 'commons:Domgasse 05.JPG', 'commons:Domgasse 02.JPG'],
  top: 23.25, foot: 4.4, wall: FAWN, trim: FAWN2, base: PALE1, sashes: WHITE, ground: { foot: [0.75, 0.06, '#a8957c'] },
  sides: [
    {
      edges: [1], L: 7.9, x: [], bays: [{ x: 1.7, w: 1.7, hi: 3.3, lo: 0.7, kind: 'restaurant', n: 2, m: 'sash#7a5637' }, { x: 4.4, w: 1.7, hi: 3.4, kind: 'restaurant', n: 2, doors: [0], m: 'sash#7a5637' }], rows: { 1: { at: X1u.map((x) => x / 7.9), w: 1.35, sash: [2, 3] } },
      draw: (q, L) => {
        const c = 3.9, O: Mat = '#a8966f'; arched1(q, X1u, [1.35, 1.35], L); lamps1(q, [3.0, 6.0]); letters(q, '#2c2a28', 'SCHNITZEL ONE', 4.4, 3.95, 0.34, 0.03, 3.4, 0.02);
        // glazed bay over four storeys between thin timbered posts
        q.on([c - 1.75, 0], [c - 1.75, 0.95], (p, l) => high(p, O, 0, l, 8.35, 21.4, [9.0, 12.5, 16.0, 19.0].map((y) => ({ x: l / 2, w: 0.55, lo: y, hi: y + 1.95 })), 0.12)); q.on([c + 1.75, 0.95], [c + 1.75, 0], (p, l) => high(p, O, 0, l, 8.35, 21.4, [9.0, 12.5, 16.0, 19.0].map((y) => ({ x: l / 2, w: 0.55, lo: y, hi: y + 1.95 })), 0.12));
        q.on([c - 1.75, 0.95], [c + 1.75, 0.95], (p, l) => { const wins = [9.0, 12.5, 16.0, 19.0].map((y) => ({ x: l / 2, w: 2.9, lo: y, hi: y + 1.95 })); high(p, O, 0, l, 8.35, 21.4, wins, 0.14); for (const w of wins) { p.pane(w, -0.12, WHITE, 5, 2, 0.07); p.box(O, 0, l, w.lo - 0.22, w.lo - 0.06, 0, 0.1); p.box(O, 0, l, w.hi + 0.1, w.hi + 0.26, 0, 0.12); field(p, FAWN, l / 2, 2.6, w.lo - 0.62, w.lo - 0.3); } for (const x of [0.12, l - 0.12]) p.column(O, x, 0.06, 8.4, 21.3, 0.09, 7); });
        q.box(O, c - 1.95, c + 1.95, 8.05, 8.4, 0, 1.15, true); for (const s of [-1.5, -0.5, 0.5, 1.5]) bracket(q, FAWN2, c + s, 7.4, 8.05, 0, 0.85, 0.24); q.box(O, c - 1.95, c + 1.95, 21.4, 21.62, 0, 1.15, true); q.prism('metal#6f7a72', [[c - 1.9, 21.62], [c + 1.9, 21.62], [c + 1.6, 21.95], [c - 1.6, 21.95]], 0, 0.9);
      },
    },
    { edges: [0], L: 18.2, x: X1l, bays: X1l.slice(0, 5).map((x, i) => ({ x, w: i ? 1.7 : 2.4, hi: 3.1, lo: 0.8, kind: 'restaurant' as const, n: i ? 1 : 2, m: 'sash#7a5637' as Mat })), holes: [{ x: X1l[5], w: 1.4, lo: -1, hi: 3.0, as: 'door', m: 'sash#6b4a30', ring: 0.1 }], rows: { 1: { bays: wide1 }, 2: { bays: wide1 }, 3: { bays: wide1 }, 4: { bays: wide1 }, 5: { bays: { 0: { w: 2.2, sash: [4, 2] }, 5: { w: 2.2, sash: [4, 2] } } } }, draw: (q, L) => { arched1(q, X1l, W1l, L); aprons1(q, X1l, W1l); lamps1(q, [3.9, 6.85, 9.35, 11.85]); } },
    { edges: [10], L: 1.0, x: [], draw: (q, L) => corbel1(q, 0, L) },
    { edges: [9], L: 8.9, x: [5.2, 7.7], rows: { 1: { at: [7.7 / 8.9], w: 1.4 } }, holes: barred([4.0, 7.2], { w: 1.4, hi: 2.9, m: 'sash#7a5637', bars: false }), draw: (q, L) => { arched1(q, [7.7], [1.4], L); aprons1(q, [5.2, 7.7], [1.3, 1.3]); for (const [y, k] of [[6.0, 0.95], [10.1, 1.25], [13.8, 1.1], [17.2, 1.0], [20.4, 0.8]]) knot(q, 2.2, y, k); } },
  ],
  rows: [
    { y: [4.4, 7.9], w: 1.5, lo: 4.75, hi: 7.0, arch: true, frame: 0, sill: false, sash: [3, 3] }, { y: [7.9, 12.0], w: 1.3, lo: 8.95, hi: 11.0, frame: 0.14, sill: true, head: 'slab', frieze: 0.2, out: 0.28, sash: [2, 3] }, { y: [12.0, 15.6], w: 1.28, lo: 12.7, hi: 14.55, frame: 0.14, sill: true, head: 'slab', frieze: 0.16, out: 0.24, sash: [2, 3] }, { y: [15.6, 19.0], w: 1.25, lo: 16.3, hi: 18.0, frame: 0.12, sill: true, head: 'slab', frieze: 0.12, out: 0.18, sash: [2, 3] }, { y: [19.0, 23.25], w: 1.2, lo: 19.6, hi: 21.1, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.2, 4.42], d: 0.1 }, { is: 'cornice', y: [7.85, 8.3], d: 0.46, under: 'none' }, { is: 'cornice', y: [11.75, 12.02], d: 0.2, under: 'none' }, { is: 'belt', y: [18.85, 19.05], d: 0.09 }, { is: 'cornice', y: [21.9, 23.27], d: 0.8, under: 'corbels', step: 0.6 }],
});

// ---------------------------------------------------------------- Domgasse 5 and Schulerstraße 8, Mozarthaus: white with grey fields, wide double windows, two gates

const LILY: Mat = '#d0ceca', ASHM: Mat = '#a5a4a2', XM = [2.25, 6.2, 9.75, 13.6], XMs = [2.1, 5.75];
const fieldsM = (q: Part, xs: number[], ws: number[]): void => { for (const [i, x] of xs.entries()) for (const [a, b] of [[4.75, 5.3], [8.8, 9.35], [12.75, 13.3], [16.6, 17.05]] as Pt2[]) { const w = ws[i]; q.box(ASHM, x - w / 2 - 0.16, x + w / 2 + 0.16, a - 0.08, b + 0.1, 0, 0.016); if (w > 1.8) for (const s of [-1, 1]) field(q, LILY, x + (s * w) / 4, w / 2 - 0.12, a + 0.02, b - 0.02, 0.016); else field(q, LILY, x, w - 0.1, a + 0.02, b - 0.02, 0.016); } };
export const M5 = house({
  key: 'dgm5', house: 'w169186435', photos: ['commons:Domgasse 5.jpg', 'commons:Domgasse 13.JPG', 'commons:Mozarthaus Domgasse 5 Rückseite.jpg'],
  top: 20.85, foot: 4.4, wall: LILY, trim: ASHM, sashes: 'sash#e0dccd', ground: { foot: [0.75, 0.04, '#c1b5a2'] },
  sides: [
    {
      edges: [8, 7], L: 16.1, x: XM, holes: [{ x: 1.95, w: 2.2, lo: -1, hi: 3.3, arch: true, as: 'way', deep: 8, m: '#b5b0a8', ring: 0 }, { x: 14.0, w: 2.6, lo: -1, hi: 3.25, arch: true, as: 'door', m: 'sash#5f2f26', light: 'wood', ring: 0 }, { x: 6.1, w: 2.0, lo: 1.1, hi: 2.95, as: 'sash', m: 'sash#e0dccd', cols: 4, rows: 3, ring: 0.14 }, { x: 9.3, w: 1.0, lo: 1.1, hi: 2.95, as: 'sash', m: 'sash#e0dccd', ring: 0.12 }, { x: 10.6, w: 1.0, lo: -1, hi: 2.75, as: 'door', m: 'sash#d3cdbd', ring: 0.12 }],
      draw: (q) => { for (const [x, w, h] of [[1.95, 2.2, 3.3], [14.0, 2.6, 3.25]]) { hem(q, ASHM, { x, w, lo: 0, hi: h, rise: w / 2 }, 0, 0.32, 0.1); for (const s of [-1, 1]) q.box(ASHM, x + s * (w / 2 + 0.16) - 0.16, x + s * (w / 2 + 0.16) + 0.16, -0.5, h - w / 2, 0, 0.1); q.box(ASHM, x - 0.16, x + 0.16, h - 0.05, h + 0.5, 0, 0.18); } fieldsM(q, XM, [2.3, 2.0, 1.6, 2.35]); corner(q, ASHM, 0, 1, 4.8, 19.8, 0.7, 0.5, 0.03); q.box('#b9cfc6', 3.45, 4.35, 1.6, 2.3, 0.02, 0.05); letters(q, '#7a2d2a', 'Mozarthaus Vienna', 3.9, 1.78, 0.11, 0.052, 0.8, 0.002); q.on([0.3, 0.15], [0.3, 0.75], (p, l) => p.box('#2f5f93', 0, l, 0.3, 3.2, -0.06, 0.06, true)); q.box('#dcd9cf', 4.3, 5.2, 3.6, 4.15, 0.02, 0.05); letters(q, '#2a2a2a', 'Dom Gasse', 4.75, 3.85, 0.2, 0.052, 0.8, 0.002); },
    },
    { edges: [3], L: 7.9, x: XMs, bays: [{ x: 2.1, w: 1.9, hi: 3.1, arch: true, kind: 'gift', n: 1, m: 'metal#3b4a42' }], holes: [{ x: 5.7, w: 1.5, lo: -1, hi: 3.0, arch: true, as: 'door', m: 'sash#5a4636', light: 'glass', ring: 0.18 }], rows: { 1: { bays: { 0: { w: 1.9 }, 1: { w: 1.7 } } }, 2: { bays: { 0: { w: 1.9 }, 1: { w: 1.7 } } }, 3: { bays: { 0: { w: 1.9 }, 1: { w: 1.7 } } }, 4: { bays: { 0: { w: 1.8 }, 1: { w: 1.6 } } } }, draw: (q) => fieldsM(q, XMs, [1.9, 1.7]) },
  ],
  rows: ([[4.4, 8.6, 5.5, 7.6], [8.6, 12.55, 9.5, 11.6], [12.55, 16.4, 13.45, 15.4], [16.4, 20.85, 17.2, 18.6]] as const).map(([a, b, lo, hi], i): FrontRow => ({ y: [a, b], w: 2.0, lo, hi, frame: 0.12, sill: true, head: i < 3 ? 'slab' : 'none', frieze: 0.14, out: 0.26, sash: [4, i < 3 ? 4 : 3], bays: { 0: { w: 2.3 }, 1: { w: 2.0 }, 2: { w: 1.6 }, 3: { w: 2.35 } } })),
  members: [{ is: 'cornice', y: [4.2, 4.55], d: 0.16, under: 'none' }, { is: 'cornice', y: [19.95, 20.87], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- Domgasse 6, Kleiner Bischofshof: cream, arms with flags and arms between two storeys

const BISQUE: Mat = '#c9c5b9', BISQUE2: Mat = '#b3ad9c', X6d = [1.55, 3.9, 6.9, 10.1, 12.9, 15.5];
export const D6 = house({
  key: 'dgd6', house: 'r1570351', photos: ['commons:Domgasse 6.jpg'],
  top: 20.8, foot: 4.9, wall: BISQUE, trim: BISQUE2, base: '#cbc8bd', sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.035, from: 0.6, to: 4.5, foot: [0.55, 0.06, '#a9a498'] },
  sides: [{
    edges: [4, 5], L: 17.0, x: X6d, holes: [{ x: 6.9, w: 2.5, lo: -1, hi: 3.55, arch: true, as: 'door', m: 'sash#4a3426', light: 'wood', ring: 0.3, out: 0.12 }], bays: [{ x: 1.5, w: 1.4, hi: 2.9, lo: 0.7, kind: 'art', n: 1, m: 'metal#d5d2c8' }, { x: 3.9, w: 1.25, hi: 3.0, kind: 'art', n: 1, doors: [0], m: 'metal#a9a799' }, { x: 10.4, w: 1.7, hi: 3.3, kind: 'gift', n: 2, doors: [0, 1], m: 'metal#d8d5cb' }, { x: 14.0, w: 1.9, hi: 3.2, lo: 0.6, kind: 'gift', n: 1, m: 'metal#d8d5cb' }],
    draw: (q, L) => {
      const S = BISQUE2, c = 6.9; q.ball(S, [c, 8.55, 0.14], [0.46, 0.62, 0.14], 11); q.detail(0.12, () => { for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.36; q.limb(S, [c + s * 0.3, 8.5, 0.08], [c + s * (0.3 + Math.cos(a) * 0.95), 8.5 + Math.sin(a) * 0.85, 0.1], 0.05, 0.03, 4); q.ball(S, [c + s * (0.35 + Math.cos(a) * 0.72), 8.5 + Math.sin(a) * 0.66, 0.09], [0.2, 0.12, 0.05], 6); } } for (let k = -2; k <= 2; k++) q.ball(S, [c + k * 0.16, 9.22 + (2 - Math.abs(k)) * 0.06, 0.16], 0.1, 6); });
      for (const [i, x] of X6d.entries()) for (const y of [7.68, 11.45]) if (i > 0 && i < 4) { if (i !== 2 || y > 9) swan(q, S, x, y, i === 2 ? 1.35 : 0.95); } else { q.box(S, x - 0.74, x + 0.74, y, y + 0.2, 0, 0.06); q.box(S, x - 0.88, x + 0.88, y + 0.2, y + 0.32, 0, 0.24, true); } for (const x of [5.25, 8.6, L - 0.3, 0.3]) q.box('#cdcabf', x - 0.26, x + 0.26, 5.2, 19.5, 0, 0.1); hanging(q, 12.3, 4.1, 0.8, 0.75, '#d8d5c9', '#2d2c2a', ['', 'Chobot.', ''], false, 0.2); ledge(q, S, 9.3, 11.5, 0, [[0, 3.55], [0.2, 3.65], [0.3, 3.85], [0, 3.9]]);
    },
  }],
  rows: [
    { y: [4.9, 8.8], w: 1.2, lo: 5.55, hi: 7.55, frame: 0.14, sill: true, sash: [2, 3], bays: { 2: { w: 2.0, sash: [4, 3], hi: 7.6 } } }, { y: [8.8, 12.6], w: 1.18, lo: 9.5, hi: 11.35, frame: 0.14, sill: true, sash: [2, 3], bays: { 2: { w: 2.0, sash: [4, 3] } } }, { y: [12.6, 16.3], w: 1.15, lo: 13.3, hi: 15.0, frame: 0.12, sill: true, sash: [2, 3], bays: { 2: { w: 1.9, sash: [4, 3] } } }, { y: [16.3, 20.8], w: 1.1, lo: 16.8, hi: 18.2, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.7, 5.05], d: 0.18, under: 'none' }, { is: 'cornice', y: [19.8, 20.82], d: 0.5, under: 'none' }, { is: 'flag', at: [1.45, 1.57], y: 4.3, z: 0.1, flag: { m: ['#a83034', '#dedad2', '#a83034'], pole: 1.5, rise: 45, w: 0.8, h: 1.1 } }],
});

// ---------------------------------------------------------------- Domgasse 8: the low front with its terrace, arches in hewn stone, green doors of the bookshop

const HEWN: Mat = '#bcb29d';
export const D8 = house({
  key: 'dgd8', house: 'w169186433', photos: ['commons:Domgasse 8.jpg', 'commons:Domgasse 16.JPG', 'commons:Domgasse 17.JPG'],
  top: 8.45, foot: 6.0, wall: HEWN, trim: '#c4baa6', rough: HEWN, sashes: WHITE,
  sides: [{
    edges: [13, 14, 15], L: 8.7, x: [], holes: [{ x: 1.9, w: 1.7, lo: -1, hi: 3.9, arch: true, as: 'door', m: 'sash#4b2f22', light: 'glass', ring: 0 }], bays: [{ x: 5.0, w: 2.6, hi: 4.0, arch: true, kind: 'books', n: 3, doors: [1], m: 'sash#2c7a3c' }, { x: 7.8, w: 1.3, hi: 3.7, lo: 0.6, arch: true, kind: 'books', n: 1, m: 'sash#2c7a3c' }],
    draw: (q, L) => {
      const S: Mat = '#c4baa6'; for (const [x, w, h] of [[1.9, 1.7, 3.9], [5.0, 2.6, 4.0], [7.8, 1.3, 3.7]]) hem(q, S, { x, w, lo: 0, hi: h, rise: w / 2 }, 0, 0.3, 0.12); q.detail(0.1, () => { for (let k = 0; k < 13; k++) { const a = 0.25 + k * 0.22; q.ball(S, [5.0 + Math.cos(a) * 1.75, 2.7 + Math.sin(a) * 1.75, 0.12], [0.16, 0.13, 0.09], 6); } for (const [x, y] of [[0.45, 2.6], [0.45, 4.2], [3.3, 4.6], [3.3, 3.2], [6.9, 4.8]]) q.prism(HEWN, [[x - 0.42, y - 0.24], [x + 0.42, y - 0.24], [x + 0.54, y], [x + 0.42, y + 0.24], [x - 0.42, y + 0.24], [x - 0.54, y]], 0, 0.08); });
      q.box('#dcd9ce', 3.55, 3.95, 4.95, 5.3, 0.02, 0.05); letters(q, '#2a2a2a', '8', 3.75, 5.13, 0.22, 0.052, 0.3, 0.002); ledge(q, S, 0, L, 0, [[0, 5.75], [0.3, 5.95], [0.5, 6.2], [0.5, 6.35], [0, 6.42]]);
      q.on([0, -1.72], [L, -1.72], (p, l) => {
        const W: Mat = '#c1b8a5', floors: Pt2[] = [[11.0, 13.0], [14.3, 16.2], [17.5, 19.3]]; p.box(W, 0, l, 8.4, 23.8, -0.1, 0.03); for (const c of [2.55, 6.15]) { p.pane({ x: c, w: 2.0, lo: 8.75, hi: 9.9 }, 0.04, WHITE, 3, 1, 0.07); bowed(p, { c, half: 1.6, r: 2.25, y0: 10.4, y1: 20.3, floors, wall: W, sash: WHITE, n: 3, pier: 0.3, rows: 2 }); for (const [y, d] of [[10.2, 0.72], [16.9, 0.62], [20.3, 0.72]]) p.prism(S, [[c - 1.7, y], [c + 1.7, y], [c + 1.7, y + 0.24], [c - 1.7, y + 0.24]], 0, d); p.detail(0.1, () => { for (const y of [13.65, 16.65]) { p.ball(S, [c, y, 0.66], [0.3, 0.2, 0.06], 7); for (const s of [-1, 1]) p.ball(S, [c + s * 0.4, y, 0.64], [0.16, 0.12, 0.05], 6); } }); p.pane({ x: c, w: 1.6, lo: 21.0, hi: 22.1 }, 0.04, WHITE, 3, 1, 0.07); p.box(S, c - 0.95, c + 0.95, 20.86, 21.0, 0, 0.12); }
        for (const x of [0.45, l - 0.45]) p.pilaster(S, x, 0.6, 10.2, 20.3, 0, 0.14); for (const x of [0.45, 4.35, l - 0.45]) { p.ball(S, [x, 19.9, 0.18], [0.24, 0.3, 0.1], 8); } ledge(p, S, 0, l, 0, [[0, 22.6], [0.3, 22.85], [0.62, 23.2], [0.62, 23.45], [0, 23.7]]);
      });
      // parapet of the terrace with small arches cut in, plants behind it
      q.box(S, 0, L, 6.4, 7.7, -0.3, 0.32, true); q.box(S, 0, L, 7.6, 7.78, -0.4, 0.42, true); q.detail(0.12, () => { for (const g of [1.6, 4.4, 7.2]) for (let k = -3; k <= 3; k++) { q.box('#4d4a42', g + k * 0.3 - 0.07, g + k * 0.3 + 0.07, 6.8, 7.3, 0.32, 0.33); q.arc('#4d4a42', g + k * 0.3, 7.3, 0, 0.07, 0.32, 0.33, 0, Math.PI, 6); } }); for (let i = 0; i < 12; i++) q.ball(i % 3 ? '#4f6a3f' : '#647d4a', [0.6 + (i % 6) * 0.42 + (i > 5 ? 5.2 : 0), 8.0 + (i % 3) * 0.3, -0.3], [0.32, 0.36, 0.25], 6); hanging(q, 8.2, 7.1, 0.95, 0.95, '#2f5a35', '#d7c55e', ['777', 'BÜCHER'], false, 0.5);
    },
  }],
  rows: [{ y: [6.0, 8.45], at: [] }],
  members: [],
});

// ---------------------------------------------------------------- Schulerstraße 6 and Domgasse 3, Zum grünen Nußbaum: low, pale yellow, Café Porta

const LEEK: Mat = '#cdc8b0', X6s = [1.7, 4.6, 7.6, 10.3];
export const S6 = house({
  key: 'dgs6', house: 'w169186439', photos: ['commons:Haus-Schulerstraße 6-01.jpg', 'commons:Mozarthaus Domgasse 5 Rückseite.jpg'],
  top: 12.05, foot: 4.2, wall: LEEK, trim: '#b9ae90', sashes: WHITE, ground: { foot: [0.85, 0.05, '#a19b8d'] },
  sides: [
    { edges: [6], L: 11.8, x: X6s, bays: [{ x: 7.4, w: 1.5, hi: 2.9, lo: 0.7, arch: true, kind: 'bar', n: 1, m: 'metal#4a463c' }], holes: [{ x: 1.7, w: 1.5, lo: -1, hi: 2.9, as: 'door', m: 'sash#77756d', ring: 0.08 }, { x: 4.6, w: 1.0, lo: -1, hi: 2.6, as: 'door', m: 'sash#4d3b2b', ring: 0.14 }, { x: 10.2, w: 1.2, lo: -1, hi: 2.95, arch: true, as: 'door', m: 'sash#4d3b2b', light: 'glass', ring: 0.12 }], draw: (q) => { q.box('#3a2a24', 6.4, 9.6, 3.35, 3.95, 0.02, 0.09); letters(q, '#dcd3bc', 'Café PORTA Bar', 8.0, 3.64, 0.36, 0.092, 2.8, 0.005); mask(q, '#8d8673', 4.6, 3.5, 0.05, 0.5); hanging(q, 11.5, 5.2, 0.8, 0.8, '#3a2a24', '#dcd3bc', ['PORTA', 'Cafe-Bar'], false, 0.2); } },
    { edges: [0], L: 6.1, x: [1.6, 4.5], holes: barred([1.6, 4.5]) },
  ],
  rows: [
    { y: [4.2, 8.1], w: 1.15, lo: 5.0, hi: 6.95, frame: 0.12, sill: true, sash: [2, 3] }, { y: [8.1, 12.05], w: 1.12, lo: 8.75, hi: 10.6, frame: 0.12, sill: true, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [11.35, 12.07], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- Schulerstraße 12: a narrow front in the manner of a Gothic town hall, middle part carried by two shafts, gable with pinnacles

const TILE: Mat = '#d0cdc5', TILE2: Mat = '#c6c2b8', GR12: Mat = 'sash#5d666c', C12 = 5.05;
export const S12 = house({
  key: 'dgs12', house: 'w169186430', photos: ['commons:Schulerstr12.jpg', 'commons:Wien 01 Schulerstraße a.jpg'],
  top: 23.8, foot: 4.0, wall: TILE, trim: TILE2, sashes: GR12, ground: { foot: [0.5, 0.04, '#a5a39c'] },
  sides: [{
    edges: [6, 5, 4, 3, 2], L: 10.1, x: [1.35, C12, 8.75], bays: [{ x: 1.4, w: 1.8, hi: 2.8, lo: 0.5, kind: 'art', n: 1, m: 'metal#4c5357' }, { x: C12, w: 3.0, hi: 2.9, kind: 'hotel', n: 3, doors: [1], m: 'metal#4c5357', z: -0.5 }, { x: 8.7, w: 1.8, hi: 2.8, lo: 0.5, kind: 'art', n: 1, m: 'metal#4c5357' }], rows: { 2: { bays: { 1: null } } },
    draw: (q, L) => {
      const S = TILE2, c = C12; for (const s of [-1, 1]) { const x = c + s * 1.95; bracket(q, S, x, 2.4, 3.9, 0, 0.8, 0.55); q.box(S, x - 0.38, x + 0.38, 3.9, 4.2, 0, 0.85, true); q.column(S, x, 0.5, 4.2, 7.0, 0.2, 10); q.detail(0.1, () => { for (let k = 0; k < 10; k++) q.ball(S, [x + Math.sin(k * 1.1) * 0.2, 4.5 + k * 0.24, 0.5 + Math.cos(k * 1.1) * 0.2], 0.075, 5); }); q.box(S, x - 0.4, x + 0.4, 7.0, 7.4, 0, 0.9, true); }
      q.box(S, c - 2.4, c + 2.4, 7.4, 7.75, 0, 1.0, true); q.box(TILE, c - 2.3, c + 2.3, 7.75, 8.55, 0, 0.9, true); q.detail(0.1, () => { for (let k = -5; k <= 5; k++) q.arc(S, c + k * 0.4, 8.15, 0.1, 0.17, 0.9, 0.95, 0, Math.PI * 2, 9); });
      // twin arches in a niche with a trefoil
      hem(q, S, { x: c, w: 3.2, lo: 8.6, hi: 12.0, rise: 1.6 }, 0, 0.28, 0.24); for (const s of [-1, 1]) { q.pane({ x: c + s * 0.72, w: 1.15, lo: 8.7, hi: 10.75, arch: true }, 0.03, GR12, 2, 1, 0.06); hem(q, S, { x: c + s * 0.72, w: 1.15, lo: 8.7, hi: 10.75, rise: 0.57 }, 0, 0.12, 0.1); } for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + (k * Math.PI * 2) / 3; q.arc(S, c + Math.cos(a) * 0.24, 11.35 + Math.sin(a) * 0.22, 0.12, 0.2, 0, 0.12, 0, Math.PI * 2, 10); }
      for (const s of [-1, 1]) { q.box(S, c + s * 2.0 - 0.14, c + s * 2.0 + 0.14, 12.2, 22.8, 0, 0.22); q.lathe(S, [[0.26, 23.8], [0.3, 24.4], [0.18, 24.6], [0.1, 25.6], [0.14, 25.75], [0, 26.0]], c + s * 2.1, 0.05, 6); q.lathe(S, [[0.22, 23.8], [0.24, 24.2], [0.08, 24.9], [0, 25.1]], c + s * 4.7, 0.0, 6); const g: Pt2[] = [[c + s * 4.9, 23.7], [c + s * 2.3, 23.7], [c + s * 2.3, 24.4], [c + s * 3.4, 25.1], [c + s * 4.6, 24.4]]; q.prism(TILE, s > 0 ? g.reverse() : g, -0.4, 0.05); }
      const r = Array.from({ length: 13 }, (_, i): Pt2 => { const a = (i * Math.PI) / 12; return [c + Math.cos(a) * 2.0, 25.0 + Math.sin(a) * 2.2]; }); q.prism(TILE, [[c - 2.0, 23.7], [c + 2.0, 23.7], ...r], -0.4, 0.1); rope(q, S, r, 0.16, 0.13); q.lathe(S, [[0.2, 27.1], [0.12, 27.4], [0.2, 27.6], [0, 28.1]], c, -0.1, 7); q.detail(0.1, () => { for (let k = -2; k <= 2; k++) q.arc(S, c + k * 0.62, 25.5 - Math.abs(k) * 0.12, 0.12, 0.22, 0.1, 0.17, 0, Math.PI * 2, 9); }); void L;
    },
  }],
  rows: [
    { y: [4.0, 8.0], w: 1.7, lo: 4.7, hi: 7.0, frame: 0.1, sill: true, sash: [2, 1], bays: { 1: { w: 2.9, sash: [3, 1] } } }, { y: [8.0, 12.2], w: 1.3, lo: 8.9, hi: 11.0, frame: 0.1, sill: true, sash: [2, 1] }, { y: [12.2, 15.6], w: 1.2, lo: 12.9, hi: 14.7, frame: 0.1, sill: true, sash: [2, 1], bays: { 1: { w: 2.4, sash: [2, 1] } } }, { y: [15.6, 18.8], w: 1.15, lo: 16.2, hi: 17.8, arch: true, frame: 0.1, sill: true, sash: [2, 1], bays: { 1: { w: 2.3, arch: false, sash: [3, 1] } } }, { y: [18.8, 23.8], w: 1.05, lo: 19.6, hi: 20.8, frame: 0.1, sill: true, sash: [2, 1], bays: { 1: { w: 2.2, sash: [3, 1] } } },
  ],
  members: [{ is: 'awning', over: [0.53, 1.47], y: 3.4, awning: { m: '#2f5e46', d: 1.7, drop: 0.55, valance: 0.32, s: 'HOTEL DOMIZIL', ink: '#e6dfb8' } }, { is: 'belt', y: [7.95, 8.15], d: 0.1 }, { is: 'cornice', y: [23.2, 23.82], d: 0.3, under: 'none' }],
});

// ---------------------------------------------------------------- Schulerstraße 22: white, pairs at both ends, rich round hoods in the third storey

const SUGAR: Mat = '#d0cfcb', SUGAR2: Mat = '#d6d5d1', X22 = [1.55, 2.85, 5.6, 8.2, 10.7, 13.3, 16.05, 17.35];
export const S22 = house({
  key: 'dgs22', house: 'context-346', photos: ['commons:Schulerstr22.jpg'],
  top: 24.85, foot: 4.2, wall: SUGAR, trim: SUGAR2, rough: SUGAR, sashes: WHITE, ground: { foot: [0.6, 0.05, '#a9a7a1'] },
  sides: [{ edges: [11], L: 18.9, x: X22, bays: [...shops([2.2, 5.7, 13.2, 16.7], { w: 2.3, hi: 3.1, lo: 0.6, kind: 'gift', n: 2, m: 'metal#4a4c4c' })], holes: [{ x: 9.45, w: 1.8, lo: -1, hi: 3.3, as: 'door', m: 'sash#4d3a2c', light: 'glass', ring: 0.18 }], draw: (q) => { for (const [x, k] of [[2.2, 1.45], [5.6, 1], [8.2, 1], [10.7, 1], [13.3, 1], [16.7, 1.45]]) { shellHood(q, SUGAR2, x, 16.05, k); q.box(SUGAR2, x - 0.85 * k, x + 0.85 * k, 12.05, 12.25, 0, 0.26, true); mask(q, SUGAR2, x, 11.8, 0.06, 0.32); q.detail(0.1, () => { for (const s of [-1, 1]) q.arc(SUGAR2, x + s * 0.24 * k, 8.75, 0.07, 0.17, 0, 0.06, 0, Math.PI * 1.7, 9); }); } } }],
  rows: [
    { y: [4.2, 8.1], w: 1.0, lo: 4.9, hi: 7.0, face: 'bands', course: 0.5, deep: 0.05, frame: 0.08, sill: true, sash: [2, 2] }, { y: [8.1, 12.9], w: 1.0, lo: 9.2, hi: 11.4, frame: 0.1, sill: true, sash: [2, 2] }, { y: [12.9, 17.4], w: 0.98, lo: 13.7, hi: 15.8, arch: true, frame: 0.12, sill: true, sash: [2, 2] }, { y: [17.4, 20.6], w: 0.95, lo: 17.9, hi: 19.5, frame: 0.1, sill: true, sash: [2, 2] }, { y: [20.6, 24.85], w: 0.95, lo: 21.3, hi: 22.7, frame: 0.1, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [7.6, 8.25], d: 0.32, under: 'corbels', step: 0.8 }, { is: 'belt', y: [12.75, 12.92], d: 0.08 }, { is: 'belt', y: [20.4, 20.62], d: 0.12 }, { is: 'cornice', y: [23.5, 24.87], d: 0.75, under: 'none' }],
});

// ---------------------------------------------------------------- Schulerstraße 24 and Riemergasse 4: white, columns between the windows of the best storeys

const X24r = even(1.6, 25.7, 9), X24s = even(1.7, 10.3, 4);
export const S24 = house({
  key: 'dgs24', house: 'context-341', photos: ['commons:Haus-Riemergasse 4-01.jpg'],
  top: 28.6, foot: 4.6, wall: '#cac7be', trim: '#d1cec6', rough: '#cac7be', sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.05, from: 0.7, to: 4.3, foot: [0.65, 0.07, '#a5a198'] },
  sides: [
    { edges: [13], names: [[5.9, 'Golser Bier & Wein Bar', 'bar'], [13.2, 'Danuta Niestroj', 'fashion']], L: 27.3, x: X24r, bays: shops(X24r.filter((_, i) => i !== 4 && i < 7), { w: 1.7, hi: 3.3, lo: 0.6, kind: 'art', n: 1, m: 'metal#4c4a46' }), holes: [{ x: X24r[4], w: 1.8, lo: -1, hi: 3.5, arch: true, as: 'door', m: 'sash#4a3628', light: 'glass', ring: 0.2 }, ...barred(X24r.slice(7))], draw: (q) => { const [a, b] = [X24r[3] - 1.1, X24r[5] + 1.1]; q.box('#d1cec6', a, b, 9.25, 9.55, 0, 0.95, true); rails(q, IRON, a, b, 9.55, 0.9, 0.9, 0.18, 0.045); } },
    { edges: [14], L: 12.0, x: X24s, bays: shops(X24s, { w: 1.9, hi: 3.3, lo: 0.6, kind: 'fashion', n: 1, m: 'metal#4c4a46' }) },
  ],
  rows: [
    { y: [4.6, 9.0], w: 1.2, lo: 5.5, hi: 7.7, face: 'bands', course: 0.5, deep: 0.05, frame: 0.1, sill: true, sash: [2, 2] }, { y: [9.0, 13.7], w: 1.22, lo: 9.9, hi: 12.3, frame: 0.1, posts: 'columns', head: 'gable', frieze: 0.24, rise: 0.36, out: 0.36, sill: true, sash: [2, 2] }, { y: [13.7, 18.0], w: 1.2, lo: 14.5, hi: 16.7, frame: 0.1, posts: 'columns', head: 'slab', frieze: 0.22, out: 0.32, sill: true, sash: [2, 2] }, { y: [18.0, 22.0], w: 1.15, lo: 18.8, hi: 20.7, frame: 0.16, head: 'slab', frieze: 0.14, out: 0.24, sill: true, sash: [2, 2] }, { y: [22.0, 28.6], w: 1.1, lo: 22.8, hi: 24.5, frame: 0.14, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [8.6, 9.15], d: 0.32, under: 'none' }, { is: 'belt', y: [21.8, 22.05], d: 0.12 }, { is: 'cornice', y: [26.7, 28.62], d: 1.0, under: 'corbels', step: 0.8 }],
});

// ---------------------------------------------------------------- Kumpfgasse 9, Becherlhof: cream, lunettes with reliefs, flower boxes, green door

const CURD: Mat = '#cfc9b6', X9 = even(1.45, 17.55, 7);
export const K9 = house({
  key: 'dgk9', house: 'context-331', photos: ['commons:Becherlhof-Kumpf Gasse Nr.9,Wien Innere Stadt.jpg', 'commons:Haus-Kumpfgasse 9-01.jpg'],
  top: 18.25, foot: 4.7, wall: CURD, trim: '#d3cebf', sashes: WHITE, ground: { foot: [0.75, 0.05, '#bcbab2'] },
  sides: [{
    edges: [0], L: 19.0, x: X9, holes: [{ x: X9[4], w: 1.35, lo: -1, hi: 2.75, as: 'door', m: 'sash#1e4a38', ring: 0.1 }, ...same<Hole>(X9.filter((_, i) => i !== 4), { w: 1.15, lo: 1.1, hi: 2.75, as: 'sash', m: WHITE, ring: 0.1, sill: true })],
    draw: (q) => { for (const [i, x] of X9.entries()) if (i > 1) { q.arc('#c6c4bd', x, 3.1, 0, 0.6, 0, 0.03, 0, Math.PI, 12); q.arc('#d3cebf', x, 3.1, 0.6, 0.72, 0, 0.09, 0, Math.PI, 12); q.detail(0.1, () => { for (let k = -2; k <= 2; k++) q.ball('#d6d3ca', [x + k * 0.19, 3.3 + (2 - Math.abs(k)) * 0.07, 0.05], [0.1, 0.12, 0.05], 6); }); } for (const x of X9) { q.box('#3f5a45', x - 0.55, x + 0.55, 5.3, 5.5, 0.02, 0.28, true); for (let k = 0; k < 7; k++) q.ball(k % 2 ? '#a8434a' : '#4f7345', [x - 0.45 + k * 0.15, 5.6 + (k % 3) * 0.05, 0.16], 0.11, 5); } },
  }],
  rows: [
    { y: [4.7, 8.6], w: 1.15, lo: 5.5, hi: 7.4, frame: 0.12, sill: true, head: 'gable', frieze: 0.12, rise: 0.3, out: 0.22, sash: [2, 3] }, { y: [8.6, 12.0], w: 1.12, lo: 9.2, hi: 11.0, arch: true, frame: 0.12, sill: true, sash: [2, 3] }, { y: [12.0, 15.2], w: 1.1, lo: 12.5, hi: 14.1, frame: 0.1, sill: true, sash: [2, 3] }, { y: [15.2, 18.25], w: 1.05, lo: 15.6, hi: 16.9, frame: 0.1, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.5, 4.85], d: 0.16, under: 'none' }, { is: 'cornice', y: [17.45, 18.27], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- Kumpfgasse 5: pale yellow, corner blocks, hoods by turns round and straight, an old grey shop front

const BUTTER: Mat = '#c9c0a8', BUTTER2: Mat = '#bdb296', X5k = even(1.7, 21.0, 9);
export const K5 = house({
  key: 'dgk5', house: 'context-336', photos: ['commons:Haus-Kumpfgasse 5-01.jpg', 'commons:Haus-Kumpfgasse 3-01.jpg'],
  top: 20.5, foot: 4.6, wall: BUTTER, trim: BUTTER2, base: '#c2b795', sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.045, from: 0.6, to: 4.1, foot: [0.7, 0.06, '#a7a496'] },
  sides: [{
    edges: [0], L: 22.7, x: X5k, bays: [{ x: 13.9, w: 6.2, hi: 3.3, lo: 0.5, kind: 'art', n: 5, doors: [2], m: 'sash#8b8d87' }], holes: [{ x: 2.6, w: 2.7, lo: -1, hi: 3.2, as: 'door', m: 'sash#a9aaa4', ring: 0.0 }, ...barred([6.0, 8.6], { w: 1.2, hi: 3.2, bars: false }), ...barred([18.6], { w: 1.2, hi: 3.2, bars: false }), { x: 20.9, w: 1.2, lo: -1, hi: 3.3, as: 'door', m: 'sash#8f938c', light: 'glass', ring: 0.06 }],
    draw: (q, L) => { q.box('sash#8b8d87', 10.6, 17.2, 3.4, 4.05, 0, 0.2); q.box('sash#8b8d87', 10.5, 17.3, 4.05, 4.2, 0, 0.36, true); for (const x of [10.75, 17.05]) q.pilaster('sash#8b8d87', x, 0.3, 0, 3.4, 0, 0.16); for (const [a, s] of [[0, 1], [L, -1]] as const) corner(q, BUTTER2, a, s, 4.9, 19.4, 0.52, 0.4, 0.05); for (const [i, x] of X5k.entries()) { if (i % 2) { swan(q, BUTTER2, x, 7.78, 0.95); swan(q, BUTTER2, x, 11.52, 0.95); } for (const y of [5.12, 8.82, 12.5]) field(q, BUTTER2, x, 1.05, y - 0.02, y + 0.3); } q.detail(0.1, () => { for (let v = 0.2; v < L; v += 0.34) q.box(BUTTER2, v - 0.08, v + 0.08, 4.28, 4.42, 0, 0.14); }); },
  }],
  rows: ([[4.6, 8.5, 5.55, 7.6], [8.5, 12.2, 9.3, 11.35], [12.2, 15.8, 13.0, 14.8], [15.8, 20.5, 16.6, 18.2]] as const).map(([a, b, lo, hi], i): FrontRow => ({ y: [a, b], w: 1.18, lo, hi, frame: 0.13, sill: true, head: i < 3 ? 'slab' : 'none', frieze: 0.18, out: 0.26, sash: [2, i < 3 ? 3 : 2], bays: i < 2 ? Object.fromEntries([1, 3, 5, 7].map((k) => [k, { head: 'none' as const }])) : {} })),
  members: [{ is: 'cornice', y: [4.42, 4.85], d: 0.26, under: 'none' }, { is: 'belt', y: [15.6, 15.8], d: 0.07 }, { is: 'cornice', y: [19.5, 20.52], d: 0.52, under: 'none' }],
});
