import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { balcony } from './bayKit';
import { letters } from './herrengassePieces';
import { cartouche, vase } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { archway, blocks, corbels, DARK, field, OAK, pil, portico, terrace, railing, scrolls, steps, UMBRA, WHITE } from './ringPieces';
import { eaves, even, house, type Side } from './viertelKit';

/** Parkring and Schubertring, after photographs of Commons and KartaView. */

// ---------------------------------------------------------------- Parkring 20 (Johannesgasse 31): brown weathered stone, arches in rustic courses, a portico of four columns, gables and bows in turn, arched top storey

const BROWN: Mat = '#b3a792', BROWN2: Mat = '#bbb09c', X20 = [2.95, 6.2, 9.4, 12.6, 15.9, 19.15, 22.4, 25.6, 28.75], J20 = [3.2, 7.65, 10.7, 13.75, 16.8, 21.25];
const upper20 = (q: Part, L: number, xs: number[], out: number[], skip: number[] = []): void => {
  const S = BROWN2;
  // first floor: balusters under the windows on small consoles
  for (const [i, x] of xs.entries()) { if (!skip.includes(i)) { q.balustrade(S, x - 0.72, x + 0.72, 5.62, 0.85, 0.16, 0.24, 0.2); for (const s of [-1, 1]) { q.box(S, x + s * 0.92 - 0.2, x + s * 0.92 + 0.2, 5.6, 6.5, 0, 0.3, true); bracket(q, S, x + s * 0.92, 5.0, 5.36, 0.12, 0.28, 0.26); } } }
  steps(q, S, 0, L, 9.72, [[0.2, 0.12], [0.16, 0.24], [0.14, 0.36]]); blocks(q, S, 0, L, 9.56, 9.72, 0.1, 0.24, 0.14);
  // parapet of the second floor, balconies at some axes
  for (const [i, x] of xs.entries()) {
    if (out.includes(i)) { for (const s of [-1, 1]) bracket(q, S, x + s * 0.8, 9.1, 10.1, 0, 0.95, 0.32); balcony(q, S, x - 1.12, x + 1.12, 10.38, 1.1, 'stone'); } else q.balustrade(S, x - 0.8, x + 0.8, 10.3, 0.86, 0.14, 0.24, 0.2);
    const a = i ? (xs[i - 1] + x) / 2 : 0; if (i) q.box(S, a - 0.62, a + 0.62, 10.26, 11.22, 0, 0.16, true); for (const s of [-1, 1]) q.box(S, x + s * 1.0 - 0.18, x + s * 1.0 + 0.18, 10.26, 11.26, 0, 0.26, true);
    q.detail(0.12, () => cartouche(q, S, x, 14.5, 0.8, 0.02));
  }
  q.box(S, 0, L, 11.16, 11.3, 0, 0.18, true);
  // top storey: pilasters, sunk panels with a disc, moulded arches
  for (const [i, x] of xs.entries()) { archway(q, S, x, 1.15, 22.75, { rim: 0.2, d: 0.08, key: 0.22 }); for (const s of [-1, 1]) pil(q, S, x + s * 0.98, 0.3, 19.9, 22.95, 0.12); const n = xs[i + 1]; if (n) { const [a, b] = [x + 1.25, n - 1.25]; if (b - a > 0.35) { field(q, S, a, b, 20.2, 21.7); field(q, S, a, b, 21.9, 22.8); q.detail(0.1, () => q.arc(S, (a + b) / 2, 22.35, 0.04, 0.2, 0, 0.07, 0, Math.PI * 2, 10)); } } }
  scrolls(q, S, 0.2, L - 0.2, 23.3, 0.4, 0.02); corbels(q, S, 0, L, 23.6, 24.35, 0.66, 0.92, 0.24); eaves(q, L, 24.98, 0.7, 0.5, -1.2, 'metal#7d8482');
};
const head20 = (n: number, from = 0): Record<string, object> => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, { head: (i + from) % 2 ? 'gable' : 'segment' }]));
export const P20 = house({
  key: 'pk20', house: 'context-289', photos: ['commons:Parkring 20.JPG'],
  top: 24.95, foot: 5.0, wall: BROWN, trim: BROWN2, rough: BROWN, base: BROWN, sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.12, from: 0.95, to: 4.9, foot: [0.95, 0.16, '#a19a8d'] },
  sides: [
    { edges: [7], L: 24.47, x: J20, bays: [0, 1, 2, 4, 5].map((i) => ({ x: J20[i], w: 1.9, hi: 4.35, lo: i % 2 ? 0.05 : 0.5, arch: true, kind: 'home' as const, n: 1, m: DARK, ...(i === 5 ? { board: 'Minotti', bm: 'sash#17181a', ink: '#e6e4dc', bh: 0.4 } : {}) })), holes: [{ x: J20[3], w: 1.9, lo: -1, hi: 4.35, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0 }],
      rows: { 2: { bays: head20(6) } },
      draw: (q, L) => { upper20(q, L, J20, [5]); steps(q, BROWN2, 0, L, 5.0, [[0.12, 0.14], [0.28, 0.08], [0.14, 0.34]]); blocks(q, BROWN2, 0, L, 5.13, 5.3, 0.22, 0.34, 0.18); for (const x of J20) archway(q, BROWN2, x, 1.9, 4.35, { rim: 0.24, d: 0.16, head: true, impost: 0.5 }); for (const v of [18.95, L - 0.45]) pil(q, BROWN2, v, 0.8, 5.6, 9.55, 0.12, { bands: 0.5 }); } },
    { edges: [8], L: 0.64, x: [] },
    { edges: Array.from({ length: 17 }, (_, i) => i + 9), L: 31.46, x: X20, names: [[1.9, 'Minotti', 'home']],
      bays: [0, 1, 2, 6, 7, 8].map((i) => ({ x: X20[i], w: 2.0, hi: 4.35, lo: i % 3 === 1 ? 0.05 : 0.45, arch: true, kind: (i < 3 ? 'home' : 'generic') as 'home' | 'generic', n: 1, m: DARK, ...(i < 3 ? { board: 'Minotti', bm: 'sash#17181a', ink: '#e6e4dc', bh: 0.42 } : {}) })),
      holes: [{ x: X20[4], w: 2.1, lo: -1, hi: 4.3, arch: true, as: 'door', m: 'sash#6b4427', light: 'wood', ring: 0, deep: 0.4 }, ...[3, 5].map((i) => ({ x: X20[i], w: 1.7, lo: 0.9, hi: 4.2, arch: true, as: 'sash' as const, m: DARK, ring: 0 }))],
      rows: { 2: { bays: head20(9) } },
      draw: (q, L) => {
        const S = BROWN2, xs = X20, c = xs[4]; upper20(q, L, xs, [1, 7], [3, 4, 5]);
        for (const i of [0, 1, 2, 6, 7, 8]) archway(q, S, xs[i], 2.0, 4.35, { rim: 0.26, d: 0.16, head: true, impost: 0.52 }); archway(q, S, c, 2.1, 4.3, { rim: 0.26, d: 0.14, head: true }); for (const i of [3, 5]) archway(q, S, xs[i], 1.7, 4.2, { rim: 0.2, d: 0.1 });
        for (const [a, b] of [[0, c - 5.5], [c + 5.5, L]] as Pt2[]) { steps(q, S, a, b, 5.0, [[0.12, 0.14], [0.28, 0.08], [0.14, 0.34]]); blocks(q, S, a, b, 5.13, 5.3, 0.22, 0.34, 0.18); }
        portico(q, S, c, { at: [-4.75, -1.9, 1.9, 4.75], y1: 4.35, top: 5.42, out: 1.0, r: 0.3, half: 5.3, order: { block: 1.55 }, rail: 0.98 }); for (const x of [-1.9, 1.9]) q.box(S, c + x - 0.22, c + x + 0.22, 5.42, 6.42, 0.72, 1.04, true);
        for (const s of [-1, 1]) bracket(q, S, c + s * 0.95, 9.1, 10.1, 0, 0.95, 0.32); balcony(q, S, c - 1.25, c + 1.25, 10.38, 1.1, 'stone');
        for (const v of [0.5, L - 0.5]) pil(q, S, v, 0.85, 5.6, 9.55, 0.14, { bands: 0.5 });
      } },
  ],
  rows: plainRow([[5.0, 10.1, 6.5, 9.2], [10.1, 16.0, 11.45, 14.2], [16.0, 19.6, 16.55, 18.7], [19.6, 24.95, 20.35, 22.75]], { w: 1.25, sash: [2, 2], frame: 0.2, sill: false }, [
    { face: 'rough', course: 0.5, len: 1.0, deep: 0.08, posts: 'columns', head: 'none' }, { face: 'joints', course: 0.42, len: 0.95, deep: 0.02, head: 'gable', rise: 0.5, frieze: 0.62, out: 0.5, carved: true }, { face: 'joints', course: 0.42, len: 0.95, deep: 0.02, head: 'slab', frieze: 0.12, out: 0.2, sill: true }, { w: 1.15, arch: true, frame: 0, sill: true }]),
  members: [{ is: 'cornice', y: [19.05, 19.62], d: 0.42, under: 'teeth' }, { is: 'cornice', y: [23.55, 25.0], d: 0.85, under: 'none' }],
});

// ---------------------------------------------------------------- Schubertring 2 (Johannesgasse 18): ochre, projecting ends of one axis with bull's eyes over the cornice, cut corner with stone balconies

const OCHRE: Mat = '#c3b69e', OCHRE2: Mat = '#cbbfa9', GREY2: Mat = '#aeaba4';
/** what every side has above the first floor */
const front2 = (q: Part, L: number, xs: number[], wing: boolean): void => {
  const S = OCHRE2; steps(q, S, 0, L, 5.25, [[0.12, 0.16], [0.14, 0.3], [0.1, 0.4]]); steps(q, S, 0, L, 9.95, [[0.14, 0.14], [0.14, 0.26]]); steps(q, S, 0, L, 15.0, [[0.12, 0.12], [0.12, 0.22]]); steps(q, S, 0, L, 19.55, [[0.12, 0.12], [0.12, 0.22]]);
  for (const x of xs) {
    // shells and leaves over the top windows, tendrils in the friezes, hanging leaves under the sills
    stamp(q, 's2 crest', x, 22.75, 0, (p) => { p.arc(S, 0, 0, 0.05, 0.5, 0, 0.08, 0, Math.PI, 9); p.detail(0.1, () => { for (let i = 0; i < 5; i++) { const a = 0.35 + i * 0.62; p.limb(S, [Math.cos(a) * 0.1, Math.sin(a) * 0.1 + 0.05, 0.1], [Math.cos(a) * 0.44, Math.sin(a) * 0.44 + 0.1, 0.06], 0.05, 0.07, 5); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.ball(S, [s * (0.62 + i * 0.1), 0.02 - i * 0.22, 0.05], [0.11, 0.13, 0.06], 5); }); });
    if (!wing) for (const y of [14.55, 19.2]) stucco(q, S, x, y, 0.9); for (const y of [16.0, 20.35]) stamp(q, 's2 drop', x, y, 0, (p) => p.detail(0.1, () => { for (let i = -2; i <= 2; i++) p.ball(S, [i * 0.17, -Math.abs(i) * -0.06 - 0.12, 0.05], [0.1, 0.13, 0.07], 5); }));
  }
  scrolls(q, S, 0.1, L - 0.1, 23.55, 0.5); corbels(q, S, 0, L, 24.0, 24.85, 0.62, 0.86, 0.24);
};
/** end of one axis: strips in courses, bow and gable on scrolls, balusters, bull's eye with a vase on the cornice */
const wing2 = (q: Part, L: number): void => {
  const S = OCHRE2, c = L / 2; front2(q, L, [c], true); for (const s of [-1, 1]) { for (const [y0, y1] of [[5.65, 9.9], [10.3, 14.95], [15.3, 19.5], [19.85, 23.2]] as Pt2[]) pil(q, S, c + s * (L / 2 - 0.42), 0.72, y0, y1, 0.1, { bands: 0.42 }); for (const [y0, y1] of [[8.3, 9.4], [13.2, 14.35]] as Pt2[]) bracket(q, S, c + s * 0.98, y0, y1, 0, 0.32, 0.22); bracket(q, S, c + s * 0.95, 4.65, 5.25, 0, 0.42, 0.26); }
  for (const y of [5.62, 10.25]) { q.balustrade(S, c - 0.85, c + 0.85, y, 0.85, 0.2, 0.24, 0.2); for (const s of [-1, 1]) q.box(S, c + s * 1.02 - 0.17, c + s * 1.02 + 0.17, y, y + 0.92, 0, 0.34, true); }
  stamp(q, 's2 eye', c, 25.6, 0, (p) => { p.box(S, -1.15, 1.15, 0, 0.7, -0.5, 0.2, true); p.box(S, -0.78, 0.78, 0.7, 1.7, -0.5, 0.12, true); p.arc(S, 0, 1.7, 0.42, 0.92, -0.5, 0.2, 0, Math.PI, 14); p.arc(S, 0, 1.62, 0.36, 0.56, 0.1, 0.3, 0, Math.PI * 2, 16); p.arc('#2f3a40', 0, 1.62, 0, 0.37, 0.12, 0.16, 0, Math.PI * 2, 14); for (const s of [-1, 1]) { p.arc(S, s * 0.95, 0.95, 0.03, 0.26, -0.2, 0.18, 0, Math.PI * 2, 10); } vase(p, 'metal#4f5a55', 0, 2.6, -0.15, 0.7); });
};
const rail2 = (q: Part, L: number): void => { const n = Math.max(1, Math.round(L / 2.8)); for (let i = 0; i < n; i++) q.balustrade(OCHRE2, 0.2 + (i * L) / n, ((i + 1) * L) / n - 0.2, 25.55, 0.85, -0.05, 0.26, 0.22); for (let i = 0; i <= n; i++) q.box(OCHRE2, Math.max(0, (i * L) / n - 0.24), Math.min(L, (i * L) / n + 0.24), 25.5, 26.5, -0.2, 0.12, true); };
const bossy: Partial<FrontRow> = { face: 'joints', course: 0.42, len: 60, deep: 0.03 };
const end2 = (edges: number[], L: number, more: Partial<Side> = {}): Side => ({ edges, L, x: [L / 2], rows: { 1: { bays: { 0: { head: 'none' } } }, 2: { bays: { 0: { head: 'segment', frieze: 0.5, rise: 0.45, out: 0.48, w: 1.35 } } }, 3: { bays: { 0: { head: 'gable', rise: 0.42, frieze: 0.42, out: 0.4 } } } }, draw: wing2, ...more });
const s2 = even(1.35, 12.95, 5), j2 = even(1.3, 12.05, 5);
export const S2 = house({
  key: 'sr2', house: 'context-248', photos: ['commons:Johannesgasse 18.JPG', 'kartaview:19544712'],
  top: 25.5, foot: 5.25, wall: OCHRE, trim: OCHRE2, rough: OCHRE, base: GREY2, sashes: UMBRA, ground: { course: 0.95, len: 1.6, deep: 0.012, from: 0, to: 4.6, foot: [0.35, 0.05, '#8f8d88'] },
  sides: [
    end2([4], 4.73, { bays: [{ x: 2.4, w: 2.7, hi: 3.9, lo: 0.05, kind: 'generic', n: 2, doors: [1], m: OAK }], ground: { wall: '#cfccc5' } }),
    { edges: [5, 6, 7], L: 14.34, x: s2, bays: s2.map((x, i) => ({ x, w: 1.65, hi: 4.35, lo: i === 2 ? 0.05 : 0.2, kind: 'home' as const, n: 1, doors: i === 2 ? [0] : [], m: 'metal#8b8f90' })), names: [[7.9, 'DEISL SAUNA', 'home']], ground: { wall: '#cfccc5' },
      draw: (q, L) => { front2(q, L, s2, false); rail2(q, L); const [a, b] = [s2[1] - 1.2, s2[4] + 0.3]; for (const x of [a + 0.35, (s2[1] + s2[2]) / 2, (s2[2] + s2[3]) / 2, b - 0.35]) stamp(q, 's2 console', x, 8.85, 0, (p) => { bracket(p, OCHRE2, 0, 0, 1.35, 0, 1.0, 0.4); mask(p, OCHRE2, 0, 0.12, 0.3, 0.36); }); q.box(OCHRE2, a, b, 10.22, 10.5, 0, 1.2, true); railing(q, OCHRE2, a + 0.1, b - 0.1, 10.5, 1.12, 0.92); for (let i = 1; i < 4; i++) { const x = a + (i * (b - a)) / 4; q.box(OCHRE2, x - 0.15, x + 0.15, 10.5, 11.44, 0.84, 1.18, true); } } },
    end2([8, 9], 4.48, { bays: [{ x: 2.25, w: 2.5, hi: 3.9, lo: 0.2, kind: 'bank', n: 2, m: 'metal#8b8f90' }] }),
    { edges: [10], L: 4.1, x: [2.05], bays: [{ x: 2.05, w: 2.9, hi: 3.7, lo: 0.05, kind: 'bank', n: 3, doors: [1], m: 'metal#8b8f90' }], names: [], rows: { 2: { bays: { 0: { w: 1.35 } } } },
      draw: (q, L) => { front2(q, L, [2.05], true); rail2(q, L); q.box('metal#c8cccd', 0.15, L - 0.15, 4.15, 4.75, 0, 0.12, true); letters(q, '#2b2d30', 'VakifBank', 2.05, 4.45, 0.36, 0.13, 3.0, 0.03, false); for (const [y, d] of [[5.75, 0.95], [10.6, 1.0]] as Pt2[]) { for (const s of [-1, 1]) stamp(q, `s2 console${d}`, 2.05 + s * 1.25, y - 1.5, 0, (p) => { bracket(p, OCHRE2, 0, 0, 1.25, 0, d - 0.15, 0.36); }); balcony(q, OCHRE2, 0.45, L - 0.45, y, d, 'stone'); } for (const s of [-1, 1]) for (const [y0, y1] of [[6.0, 9.9], [10.6, 14.95], [15.3, 19.5], [19.85, 23.2]] as Pt2[]) pil(q, OCHRE2, 2.05 + s * 1.65, 0.6, y0, y1, 0.08, { bands: 0.42 }); } },
    end2([11, 12], 4.47, { bays: [{ x: 2.25, w: 2.5, hi: 3.9, lo: 0.2, kind: 'bank', n: 2, m: 'metal#8b8f90' }] }),
    { edges: [13, 14, 15], L: 13.35, x: j2, bays: j2.filter((_, i) => i !== 2).map((x) => ({ x, w: 1.6, hi: 4.3, lo: 0.3, kind: 'bank' as const, n: 1, m: 'metal#8b8f90' })), holes: [{ x: j2[2], w: 1.9, lo: -1, hi: 4.35, as: 'door', m: OAK, light: 'glass', ring: 0.12 }], draw: (q, L) => { front2(q, L, j2, false); rail2(q, L); } },
    end2([16], 4.54, { bays: [{ x: 2.25, w: 2.3, hi: 3.9, lo: 0.3, kind: 'generic', n: 2, m: 'metal#8b8f90' }] }),
  ],
  rows: plainRow([[5.25, 10.1, 6.6, 9.25], [10.1, 15.1, 11.7, 14.15], [15.1, 19.65, 16.4, 18.75], [19.65, 25.5, 20.7, 22.65]], { w: 1.2, sash: [2, 3], frame: 0.18, sill: true, ...bossy }, [{}, {}, {}, { sash: [2, 2], frame: 0.14 }]),
  members: [{ is: 'cornice', y: [23.95, 25.55], d: 0.85, under: 'none' }],
});

// ---------------------------------------------------------------- Parkring 18, Palais Helfert (Himmelpfortgasse 30): the lighter sister of no. 20 with giant fluted pilasters, shop fronts of glass between rustic piers

const SAND18: Mat = '#c7c1b2', SAND18b: Mat = '#cfcabc', X18 = even(2.35, 24.95, 7), H18 = even(2.2, 20.8, 6);
const upper18 = (q: Part, L: number, xs: number[], ledge: number[], out: number[]): void => {
  const S = SAND18b; steps(q, S, 0, L, 5.2, [[0.14, 0.12], [0.18, 0.24]]); steps(q, S, 0, L, 9.72, [[0.16, 0.12], [0.14, 0.26], [0.12, 0.4]]); blocks(q, S, 0, L, 9.56, 9.72, 0.1, 0.24, 0.14); q.box(S, 0, L, 9.2, 9.56, 0, 0.06);
  for (const [i, x] of xs.entries()) {
    if (!ledge.includes(i)) for (const s of [-1, 1]) { bracket(q, S, x + s * 0.92, 5.62, 6.35, 0, 0.3, 0.26); q.box(S, x - 0.75, x + 0.75, 5.75, 6.2, 0, 0.05); if (s > 0) q.detail(0.1, () => stucco(q, S, x, 5.98, 0.55)); }
    if (out.includes(i)) { for (const s of [-1, 1]) bracket(q, S, x + s * 0.8, 9.1, 10.1, 0, 0.95, 0.32); balcony(q, S, x - 1.12, x + 1.12, 10.38, 1.1, 'stone'); } else { q.balustrade(S, x - 0.8, x + 0.8, 10.24, 0.84, 0.3, 0.24, 0.2); for (const s of [-1, 1]) q.box(S, x + s * 0.98 - 0.17, x + s * 0.98 + 0.17, 10.24, 11.16, 0, 0.42, true); }
    q.detail(0.12, () => cartouche(q, S, x, 14.5, 0.8, 0.02)); q.detail(0.1, () => { for (const s of [-1, 1]) scrolls(q, S, x + s * 0.9 - 0.13, x + s * 0.9 + 0.13, 17.6, 0.5); });
  }
  // giant pilasters over two storeys on pedestals
  for (const v of [0.42, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), L - 0.42]) { q.box(S, v - 0.42, v + 0.42, 10.24, 11.3, 0, 0.26, true); q.box(S, v - 0.48, v + 0.48, 11.3, 11.42, 0, 0.32, true); pil(q, S, v, 0.62, 11.42, 18.9, 0.18, { flutes: true, leafy: true }); }
  for (const [i, x] of xs.entries()) { archway(q, S, x, 1.15, 22.75, { rim: 0.2, d: 0.08, key: 0.22 }); for (const s of [-1, 1]) pil(q, S, x + s * 0.98, 0.3, 19.9, 22.95, 0.12); const n = xs[i + 1]; if (n) { const [a, b] = [x + 1.22, n - 1.22]; if (b - a > 0.35) { field(q, S, a, b, 20.2, 21.5); q.detail(0.1, () => { q.arc(S, (a + b) / 2, 22.2, 0.16, 0.36, 0, 0.08, 0, Math.PI * 2, 12); mask(q, S, (a + b) / 2, 22.1, 0.03, 0.3); }); } } }
  scrolls(q, S, 0.2, L - 0.2, 23.3, 0.4, 0.02); corbels(q, S, 0, L, 23.6, 24.35, 0.66, 0.92, 0.24); eaves(q, L, 25.12, 0.7, 0.5, -1.2, 'metal#8a5a4c');
};
const ledge18 = (q: Part, a: number, b: number, xs: number[]): void => { q.box(SAND18b, a, b, 5.3, 5.56, 0, 0.62, true); for (const x of xs) { for (const s of [-1, 1]) q.box(SAND18b, x + s * 0.88 - 0.24, x + s * 0.88 + 0.24, 5.56, 6.5, 0, 0.36, true); railing(q, 'metal#3c4245', x - 0.62, x + 0.62, 5.56, 0.42, 0.95); } };
export const P18 = house({
  key: 'pk18', house: 'context-279', photos: ['commons:Palais Helfert-Parkring 18.JPG', 'commons:Parkring 18.JPG', 'commons:Palais Helfert Vienna April 2007 001.jpg'],
  top: 25.0, foot: 5.0, wall: SAND18, trim: SAND18b, rough: SAND18, base: SAND18, sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.03, from: 0.6, to: 4.9, foot: [0.6, 0.06, '#b5b0a4'] },
  sides: [
    { edges: [10], L: 27.3, x: X18, bays: [{ x: 3.9, w: 5.2, hi: 3.5, lo: 0.25, kind: 'generic', n: 4, m: DARK }, { x: 9.55, w: 1.5, hi: 3.5, lo: 0.05, kind: 'generic', n: 1, m: DARK }, ...[X18[4] - 0.3, X18[5] - 0.2].map((x, i) => ({ x, w: 2.3, hi: 3.5, lo: 0.05, kind: 'home' as const, n: 2, doors: [i], m: 'metal#8f9494' as Mat })), { x: 24.4, w: 3.9, hi: 3.5, lo: 0.4, kind: 'home', n: 2, m: 'metal#8f9494' }],
      holes: [{ x: X18[3] - 0.5, w: 2.1, lo: -1, hi: 3.5, as: 'door', m: UMBRA, light: 'glass', ring: 0.05 }], rows: { 2: { bays: head20(7, 1) } },
      draw: (q, L) => { upper18(q, L, X18, [2, 3, 4], []); ledge18(q, X18[2] - 1.5, X18[4] + 1.5, [X18[2], X18[3], X18[4]]); q.box('metal#3d474d', 0.8, L - 0.6, 3.52, 3.72, 0, 0.1, true); } },
    { edges: [11], L: 0.63, x: [], draw: (q, L) => eaves(q, L, 25.12, 0.7, 0.5, -1.2, 'metal#8a5a4c') },
    { edges: [12], L: 23.0, x: H18, bays: [{ x: 2.5, w: 3.6, hi: 3.5, lo: 0.4, kind: 'home', n: 2, m: 'metal#8f9494' }], holes: [{ x: 12.1, w: 2.0, lo: -1, hi: 4.0, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2 }, ...[6.4, 9.4, 15.6, 18.4, 21.0].map((x) => ({ x, w: 1.4, lo: 0.9, hi: 3.5, as: 'sash' as const, m: DARK, ring: 0.1 }))], rows: { 2: { bays: head20(6) } },
      draw: (q, L) => { upper18(q, L, H18, [0, 5], [0, 5]); for (const x of [H18[0], H18[5]]) terrace(q, SAND18b, x - 1.3, x + 1.3, 5.62, 1.0, [x - 0.95, x + 0.95], { drop: 0.95, w: 0.36, h: 0.9 }); } },
  ],
  rows: plainRow([[5.0, 10.1, 6.5, 9.2], [10.1, 16.0, 11.45, 14.2], [16.0, 19.6, 16.55, 18.6], [19.6, 25.0, 20.35, 22.75]], { w: 1.25, sash: [2, 2], frame: 0.2, sill: false }, [
    { face: 'rough', course: 0.5, len: 1.0, deep: 0.08, posts: 'columns', head: 'none' }, { face: 'joints', course: 0.42, len: 0.95, deep: 0.02, head: 'gable', rise: 0.5, frieze: 0.62, out: 0.5, carved: true }, { face: 'joints', course: 0.42, len: 0.95, deep: 0.02, sill: true }, { w: 1.15, arch: true, frame: 0, sill: true }]),
  members: [{ is: 'cornice', y: [19.05, 19.62], d: 0.46, under: 'teeth' }, { is: 'cornice', y: [23.55, 25.1], d: 0.85, under: 'none' }],
});
