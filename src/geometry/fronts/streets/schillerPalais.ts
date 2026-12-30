import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import type { FrontMember, FrontRow } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { sprig } from './opernPieces';
import { archway, col, pil, quoin } from './ringPieces';
import { bow, hoodOn, jamb, ringRow } from './schillerPieces';
import { resting, tower } from './towerPieces';
import { even, house, pipe, type Side } from './viertelKit';

/** Palais Eschenbach, built 1870 to 1872 for two societies, Eschenbachgasse 9 and 11: two houses of one plan, the left half newly painted white, the right one still dark. After photographs of Commons, see photos.md. */

const BRICK: Mat = 'clinker#ab7860', FRM: Mat = 'sash#33312e', BRZ: Mat = 'sash#6d5230', BLK: Mat = 'metal#26282a', SHEET: Mat = 'metal#6f757a';
interface Coat { up: Mat; mid: Mat; low: Mat; foot: string }
const NEW: Coat = { up: '#d3cec9', mid: '#cbc5be', low: '#bbb4ac', foot: '#a8a197' }, OLD: Coat = { up: '#cbc0ae', mid: '#b9ac9a', low: '#8f877a', foot: '#a59c8c' };
const TOP = 21.3, ARCH = 4.5;
const glassy = (x: number, w: number, kind: 'art' | 'generic2', o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.55, hi: ARCH, arch: true, as: 'shop', kind, m: BLK, ring: 0, wedge: 0, cols: 2, ...o });
/** arches of the ground floor: moulded rims with a head at the crown, ledges on the piers */
const arcade = (q: Part, c: Coat, L: number, xs: number[], w: number): void => {
  for (const x of xs) { archway(q, c.mid, x, w, ARCH, { rim: 0.32, d: 0.13 }); q.prism(c.mid, [[x - 0.13, ARCH - 0.05], [x + 0.13, ARCH - 0.05], [x + 0.22, ARCH + 0.62], [x - 0.22, ARCH + 0.62]], 0, 0.24); mask(q, c.mid, x, ARCH + 0.3, 0.24, 0.42); }
  const ends = [0, ...xs.flatMap((x) => [x - w / 2, x + w / 2]), L]; for (let i = 0; i < ends.length; i += 2) if (ends[i + 1] - ends[i] > 0.1) { q.box(c.mid, ends[i], ends[i + 1], ARCH - w / 2 - 0.3, ARCH - w / 2 - 0.08, 0, 0.14, true); q.box(c.mid, ends[i], ends[i + 1], ARCH - w / 2 - 0.08, ARCH - w / 2 + 0.02, 0, 0.19, true); }
};
/** second storey: plain pilasters beside the windows, over them the row of rosettes */
const second = (q: Part, c: Coat, L: number, xs: number[]): void => { for (const x of xs) for (const s of [-1, 1]) { q.box(c.mid, x + s * 0.8 - 0.21, x + s * 0.8 + 0.21, 6.85, 9.15, 0, 0.12); q.box(c.mid, x + s * 0.8 - 0.26, x + s * 0.8 + 0.26, 6.85, 7.0, 0, 0.17); q.box(c.mid, x + s * 0.8 - 0.26, x + s * 0.8 + 0.26, 9.12, 9.26, 0, 0.17, true); } q.box(c.mid, 0, L, 9.26, 9.36, 0, 0.12, true); q.box(c.mid, 0, L, 9.36, 9.95, 0, 0.05); ringRow(q, c.up, 0, L, 9.66, 0.42, 0.72, 0.05); };
/** pedestals and balusters under the windows of the main floor */
const parapet = (q: Part, c: Coat, L: number, xs: number[], half: number): void => { const at = [0, ...xs.flatMap((x) => [x - half, x + half]), L]; q.box(c.mid, 0, L, 10.45, 11.42, 0, 0.015); for (let i = 0; i < at.length; i += 2) q.box(c.up, at[i], at[i + 1], 10.45, 11.3, 0, 0.14); q.box(c.up, 0, L, 11.3, 11.42, 0, 0.2, true); for (const x of xs) rails(q, c.up, x - half, x + half, 10.45, 0.86, 0.02, 0.27, 0.2); };
const gabled = (q: Part, c: Coat, xs: number[]): void => { for (const x of xs) { jamb(q, c.up, x, 0.68, 11.42, 14.82, 0.2, 0.09); hoodOn(q, c.up, c.mid, x, 15.62, 1.22, 'g', { out: 0.5, rise: 0.62, drop: 0.7, w: 0.2 }); q.box(c.up, x - 0.86, x + 0.86, 15.08, 15.6, 0, 0.06); sprig(q, c.up, x, 15.33, 1.3, 0.36, 0.07); jamb(q, c.up, x, 0.58, 17.5, 19.32, 0.2, 0.08); for (const s of [-1, 1]) q.box(c.up, x + s * 0.88 - 0.1, x + s * 0.88 + 0.1, 19.0, 19.5, 0, 0.08); q.box(c.up, x - 0.92, x + 0.92, 17.32, 17.5, 0, 0.16, true); } };
/** the middle of the front: tall half columns with an entablature, between them arches in little temples with lying figures */
const temple = (q: Part, c: Coat, L: number, xs: number[], cols: number[]): void => {
  for (const x of cols) { q.box(c.up, x - 0.62, x + 0.62, 10.45, 11.42, 0, 0.74, true); col(q, c.up, x, 0.24, 11.42, 19.45, 0.4, { leafy: true, flutes: true }); }
  for (const x of xs) {
    for (const s of [-1, 1]) { q.box(c.up, x + s * 1.32 - 0.3, x + s * 1.32 + 0.3, 10.45, 11.42, 0, 0.5, true); col(q, c.up, x + s * 1.32, 0.18, 11.42, 15.12, 0.2, { ionic: true, drum: 1.05 }); q.detail(0.08, () => { for (const [u, v] of [[-0.12, 12.3], [0.12, 12.3], [0, 12.05], [-0.1, 11.85], [0.1, 11.85]]) q.ball(c.up, [x + s * 1.32 + u, v, 0.39], [0.08, 0.1, 0.05], 5); }); }
    q.box(c.up, x - 1.12, x - 0.98, 11.42, 13.4, 0, 0.09); q.box(c.up, x + 0.98, x + 1.12, 11.42, 13.4, 0, 0.09); archway(q, c.up, x, 1.96, 14.42, { rim: 0.24, d: 0.12 }); q.prism(c.up, [[x - 0.1, 14.36], [x + 0.1, 14.36], [x + 0.17, 14.98], [x - 0.17, 14.98]], 0, 0.22); mask(q, c.up, x, 14.7, 0.22, 0.36);
    q.box(c.up, x - 1.6, x + 1.6, 15.12, 15.36, 0, 0.36, true); q.box(c.up, x - 1.57, x + 1.57, 15.36, 15.82, 0, 0.33); q.box(c.up, x - 1.66, x + 1.66, 15.82, 15.96, 0, 0.44, true); bow(q, c.up, c.mid, x, 15.96, 1.82, 0.72, 0.6); resting(q, c.up, x, 16.3, 1.82, 0.72, 0.3, 1.02);
  }
  q.box(c.up, 0, L, 19.45, 19.75, 0, 0.34, true); q.box(c.up, 0, L, 19.75, 20.25, 0, 0.3); q.box(c.up, 0, L, 20.25, 20.4, 0, 0.42, true);
};
const quoins = (q: Part, c: Coat, L: number): void => { for (const [x, s] of [[0, 1], [L, -1]] as const) quoin(q, c.up, x, 11.44, 19.95, s, { w: 1.2, h: 0.47, d: 0.09 }); };
const frieze = (q: Part, c: Coat, L: number): void => { q.box(c.up, 0, L, 19.95, 20.1, 0, 0.1, true); q.box(c.up, 0, L, 20.1, 20.4, 0, 0.06); };
/** the storey over the eaves: an arch with a window between two blind ones on every side */
const belvedere = (q: Part, c: Coat, W: number, skew: number, urns: boolean): void => {
  const T = tower(q, 0, W, W, skew), at = (l: number): number[] => [l / 2 - 2.25, l / 2, l / 2 + 2.25]; T.slab(c.up, TOP - 0.02, 22.45, 0.3); T.slab(c.up, 22.45, 22.66, 0.4);
  T.wall(c.up, 22.6, 26.3, 0.2, (l) => [{ x: l / 2, w: 1.25, lo: 22.75, hi: 25.3, arch: true }], FRM);
  T.faces(0.2, (p, l) => { for (const [i, x] of at(l).entries()) { archway(p, c.up, x, 1.25, 25.3, { rim: 0.16, d: 0.08 }); if (i !== 1) { p.box(c.mid, x - 0.6, x + 0.6, 22.75, 24.68, 0, 0.015); for (const s of [-1, 1]) p.box(c.up, x + s * 0.7 - 0.07, x + s * 0.7 + 0.07, 22.66, 24.7, 0, 0.07); } } for (const x of [0.34, l / 2 - 1.12, l / 2 + 1.12, l - 0.34]) pil(p, c.up, x, 0.4, 22.66, 25.75, 0.12, { leafy: true }); });
  T.slab(c.up, 25.75, 26.15, 0.36); T.slab(c.mid, 26.15, 26.5, 0.3); T.faces(0.3, (p, l) => p.detail(0.1, () => { const n = Math.round(l / 0.42); for (let k = 0; k < n; k++) p.box(c.up, ((k + 0.5) * l) / n - 0.1, ((k + 0.5) * l) / n + 0.1, 26.5, 26.7, 0, 0.3); })); T.slab(c.up, 26.7, 26.98, 0.75); T.slab(c.up, 26.98, 27.25, 0.92);
  T.rail(c.up, 27.25, 1.05, 0.12, 3); if (urns) for (const x of [0.05, W - 0.05]) for (const z of [-0.1, -W + 0.1]) q.lathe(c.up, [[0.2, 28.4], [0.22, 28.5], [0.08, 28.58], [0.1, 28.68], [0.3, 28.9], [0.32, 29.1], [0.22, 29.18], [0.26, 29.24], [0.05, 29.4]], x + (skew * -z) / W, z, 10);
};
const rows: FrontRow[] = [
  { y: [6.0, 10.2], lo: 6.86, hi: 9.12, w: 1.18, frame: 0, sill: false, sash: [2, 2], face: 'rough', course: 0.4, len: 1.25, deep: 0.08 },
  { y: [10.2, 16.9], lo: 11.42, hi: 14.82, w: 1.36, frame: 0, sill: false, sash: [2, 2], wall: BRICK },
  { y: [16.9, TOP], lo: 17.5, hi: 19.32, w: 1.16, frame: 0, sill: false, sash: [2, 2], wall: BRICK },
];
const members = (body: number[], posts: number[][]): FrontMember[] => [{ is: 'cornice', y: [6.12, 6.72], d: 0.34, under: 'none' }, { is: 'cornice', y: [9.95, 10.45], d: 0.62, under: 'blocks', step: 0.62 }, { is: 'cornice', y: [20.35, TOP], d: 0.85, under: 'blocks', step: 0.62 }, ...body.map((line, i): FrontMember => ({ is: 'balustrade', y: TOP, h: 0.98, line, z: 0.16, posts: posts[i] }))];
const back = (q: Part, L: number): void => q.box(SHEET, 0, L, TOP + 0.02, 22.3, 0, 0.03);
const temples: NonNullable<Side['rows']> = { 2: { w: 1.96, hi: 14.42, arch: true, sash: [2, 2], sashes: BRZ }, 3: { bays: { 0: null, 1: null, 2: null, 3: null } } };
const lowG = (c: Coat) => ({ course: 0.4, len: 1.25, deep: 0.08, from: 0.55, to: 6.0, foot: [0.55, 0.14, c.foot] as [number, number, string] });
const step = (c: Coat, e: number): Side => ({ edges: [e], L: 0.4, x: [], holes: [], draw: (q, L) => { q.box(c.up, 0, L, 10.45, 11.42, 0, 0.05); q.box(c.up, 0, L, 11.42, 20.3, 0, 0.03); } });

const N9 = even(1.77, 19.45, 6), E9 = [2.1, 6.44, 10.78, 15.12], W9 = 7.65;
export const Esch9 = house({
  key: 'pesch9', house: 'context-412', photos: ['commons:Eschenbachgasse 04.JPG', 'commons:Eschenbachgasse 05.JPG', 'commons:Eschenbachgasse 07.JPG', 'commons:Eschenbachgasse 09.JPG'], top: TOP, foot: 6.0, wall: NEW.low, trim: NEW.mid, rough: NEW.low, base: NEW.low, sashes: FRM, ground: lowG(NEW),
  sides: [
    { edges: [7], L: 21.22, x: N9, holes: N9.map((x) => glassy(x, 1.5, 'art')), draw: (q, L) => { arcade(q, NEW, L, N9, 1.5); second(q, NEW, L, N9); parapet(q, NEW, L, N9, 0.68); gabled(q, NEW, N9); frieze(q, NEW, L); back(q, L); pipe(q, 0.14, 20.2, 'metal#b7b3ad'); } },
    step(NEW, 8),
    { edges: [9], L: 7.63, x: [3.82], holes: [glassy(3.82, 2.15, 'art')], draw: (q, L) => { arcade(q, NEW, L, [3.82], 2.15); second(q, NEW, L, [3.82]); parapet(q, NEW, L, [3.82], 0.68); gabled(q, NEW, [3.82]); quoins(q, NEW, L); frieze(q, NEW, L); belvedere(q, NEW, L, 0.58, false); } },
    { edges: [0], L: W9, x: [3.83], holes: [glassy(3.83, 2.15, 'art', { as: 'glazed', lo: -1 })], draw: (q, L) => { arcade(q, NEW, L, [3.83], 2.15); second(q, NEW, L, [3.83]); parapet(q, NEW, L, [3.83], 0.68); gabled(q, NEW, [3.83]); quoins(q, NEW, L); frieze(q, NEW, L); } },
    step(NEW, 1),
    { edges: [2], L: 17.19, x: E9, rows: temples, names: [[0.3, 'Meyer Kainer', 'art'], [4.3, 'Krobath', 'art']], holes: E9.map((x, i): Hole => (i === 2 ? { x, w: 2.1, lo: -1, hi: ARCH, arch: true, as: 'door', m: 'sash#3a2f28', light: 'glass', ring: 0, wedge: 0, deep: 1.5 } : glassy(x, 2.1, 'art'))), draw: (q, L) => {
      arcade(q, NEW, L, E9, 2.1); second(q, NEW, L, E9); parapet(q, NEW, L, E9, 0.75); temple(q, NEW, L, E9, [4.27, 8.61, 12.95, L]); back(q, L);
      const x = E9[2]; q.box('metal#8b8d8e', x - 1.0, x + 1.0, 2.5, 2.98, -0.04, 0.1, true); q.box('#e4e6e6', x - 0.96, x + 0.96, 2.54, 2.94, 0.1, 0.11); letters(q, '#232425', 'ÖSTERREICHISCHER', x, 2.83, 0.12, 0.11, 1.0, 0.004, false); letters(q, '#232425', 'INGENIEUR- UND ARCHITEKTEN-VEREIN', x, 2.65, 0.12, 0.11, 1.8, 0.004, false);
    } },
  ],
  rows, members: members([0, 5], [[-1, 0.5, 1.5, 2.5, 3.5, 4.5, 6], [-1, 0.5, 1.5, 2.5, 4]]),
});

const E11 = [2.27, 6.61, 10.95, 15.29], G11 = even(1.6, 17.4, 6);
export const Esch11 = house({
  key: 'pesch11', house: 'context-395', photos: ['commons:Eschenbachgasse 06.JPG', 'commons:Eschenbachgasse 15.JPG', 'commons:Eschenbachgasse 03.JPG'], top: TOP, foot: 6.0, wall: OLD.low, trim: OLD.mid, rough: OLD.low, base: OLD.low, sashes: FRM, ground: lowG(OLD),
  sides: [
    { edges: [0], L: 17.42, x: E11, rows: temples, holes: E11.map((x, i): Hole => (i === 1 ? { x, w: 2.1, lo: -1, hi: ARCH, arch: true, as: 'door', m: 'sash#2f2620', light: 'glass', ring: 0, wedge: 0, deep: 1.5 } : glassy(x, 2.1, 'generic2'))), draw: (q, L) => {
      arcade(q, OLD, L, E11, 2.1); second(q, OLD, L, E11); parapet(q, OLD, L, E11, 0.75); temple(q, OLD, L, E11, [4.44, 8.78, 13.12]); back(q, L);
      const x = E11[1]; q.box('metal#7f7f7b', x - 1.02, x + 1.02, 2.5, 2.7, -0.04, 0.08, true); q.box('#dfdfda', x - 1.0, x + 1.0, 2.52, 2.68, 0.08, 0.09); letters(q, '#232425', 'ÖSTERREICHISCHER GEWERBEVEREIN', x, 2.6, 0.11, 0.09, 1.9, 0.004, true); letters(q, '#c8352c', 'ö', x - 0.42, 3.0, 0.5, 0.0, 0.5, 0.05, false); letters(q, '#e6e6e2', 'gv', x + 0.2, 3.0, 0.5, 0.0, 0.9, 0.05, false);
    } },
    step(OLD, 1),
    { edges: [2], L: W9, x: [3.83], holes: [glassy(3.83, 2.15, 'generic2')], draw: (q, L) => { arcade(q, OLD, L, [3.83], 2.15); second(q, OLD, L, [3.83]); parapet(q, OLD, L, [3.83], 0.68); gabled(q, OLD, [3.83]); quoins(q, OLD, L); frieze(q, OLD, L); belvedere(q, OLD, L, 1.13, true); letters(q, '#c8352c', 'ö', L - 0.95, 4.35, 0.42, 0.1, 0.4, 0.06, false); letters(q, '#26272a', 'gv', L - 0.45, 4.35, 0.42, 0.1, 0.7, 0.06, false); } },
    { edges: [3], L: 7.58, x: [3.79], holes: [glassy(3.79, 2.15, 'generic2', { as: 'glazed', lo: -1 })], draw: (q, L) => { arcade(q, OLD, L, [3.79], 2.15); second(q, OLD, L, [3.79]); parapet(q, OLD, L, [3.79], 0.68); gabled(q, OLD, [3.79]); quoins(q, OLD, L); frieze(q, OLD, L); letters(q, '#c8352c', 'ö', 0.5, 4.35, 0.42, 0.1, 0.4, 0.06, false); letters(q, '#26272a', 'gv', 1.0, 4.35, 0.42, 0.1, 0.7, 0.06, false); } },
    { ...step(OLD, 4), L: 0.52 },
    { edges: [5], L: 19.06, x: G11, holes: G11.map((x, i) => glassy(x, 1.75, 'generic2', i === 2 ? { as: 'glazed', lo: -1 } : {})), draw: (q, L) => { arcade(q, OLD, L, G11, 1.75); second(q, OLD, L, G11); parapet(q, OLD, L, G11, 0.68); gabled(q, OLD, G11); frieze(q, OLD, L); back(q, L); pipe(q, L - 0.14, 20.2, 'metal#8c867b'); } },
  ],
  rows, members: [...members([0, 5], [[-1, 0.5, 1.5, 2.5, 4], [-1, 0.5, 1.5, 2.5, 3.5, 4.5, 6]]), { is: 'statue', at: [0.5, 1.5, 2.5], y: TOP + 1.05, h: 1.85, z: 0.1, line: 0 }, { is: 'urn', at: [0.5, 1.5, 2.5, 3.5, 4.5], y: TOP + 1.05, h: 0.7, z: 0.16, line: 5 }],
});
