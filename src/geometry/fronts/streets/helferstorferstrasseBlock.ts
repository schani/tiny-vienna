import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, volute } from '../../heroes/palaceKit';
import { leaf } from '../../heroes/ringOrnament';
import type { Pieces } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { orb, tube } from './minoritenplatzPieces';
import { axes, base, carve, dress, pil, roofed, wedges, type Stretch } from './ringKit';
import { ledge } from './suedwestKit';

/** Helferstorferstraße 2 and 4 with Rockhgasse 2, the long house of the Schottenstift from 1873: plain stretches between parts that stand out with giant pilasters, a gable with the arms of the abbey over the corner. */

export const H2 = { wall: '#ccc1ad', trim: '#cfc5b3', rough: '#c8bca6', foot: '#b5b0a4', sash: 'sash#4a3a33', stone: '#d5cfc0' } as const;
const T = H2.trim, FLAT = 16.4 / 6;
/** a stretch of the house: plain axes or those between pilasters (metres from its left end), what is in the openings of the ground floor */
type Door = 'health' | 'healthArch' | 'arch' | 'archDoor' | 'wood' | 'tall' | 'gate' | 'shut';
export interface Part24 { edges: number[]; length: number; plain: number[]; proud: number[]; piers: number[]; low: Door[]; out?: [number, number, number]; walk?: Pt2; more?: (q: Part) => void }

const plain = (q: Part, xs: number[], z: number): void => {
  dress(q, 'h2 plain', xs, (t) => {
    panel(t, T, -0.79, 0.79, 7.66, 10.42, 0, 0.17, 0.09); t.detail(0.2, () => wedges(t, T, 0.4, 10.3, 0.5, 0.14)); ledge(t, T, 0.98, 7.66, 0.24); t.detail(0.2, () => { for (const s of [-1, 1]) t.box(T, s * 0.72 - 0.11, s * 0.72 + 0.11, 7.2, 7.5, 0, 0.18); });
    panel(t, T, -0.77, 0.77, 12.48, 15.0, 0, 0.16, 0.09); roofed(t, T, 0.62, 15.0, 15.74, { out: 0.42, rise: 0.42, round: true, brackets: 0.72 }); carve(t, T, 0, 15.26, 0.5, 0.24, 0.07, false); t.detail(0.2, () => panel(t, T, -0.72, 0.72, 11.86, 12.24, 0, 0.07, 0.05));
    panel(t, T, -0.75, 0.75, 16.8, 18.92, 0, 0.16, 0.09); ledge(t, T, 0.92, 16.8, 0.22); t.detail(0.2, () => { for (const s of [-1, 1]) t.box(T, s * 0.7 - 0.1, s * 0.7 + 0.1, 16.38, 16.64, 0, 0.16); }); t.box(T, -0.75, 0.75, 18.92, 19.3, 0, 0.07); t.prism(T, [[-0.12, 18.9], [0.12, 18.9], [0.17, 19.28], [-0.17, 19.28]], 0, 0.15); t.run([[-1.02, 0], [1.02, 0]], [[0, 19.28], [0.18, 19.31], [0.32, 19.42], [0.32, 19.5], [0, 19.54]], T); upper(t);
  }, z);
};
const upper = (t: Part): void => { panel(t, T, -0.68, 0.68, 20.6, 22.52, 0, 0.15, 0.09); t.detail(0.2, () => { for (const s of [-1, 1]) t.box(T, s * 0.74 - 0.1, s * 0.74 + 0.1, 22.1, 22.52, 0, 0.09); t.prism(T, [[-0.12, 22.4], [0.12, 22.4], [0.17, 22.82], [-0.17, 22.82]], 0, 0.18); }); };
const proud = (q: Part, xs: number[], z: number): void => {
  dress(q, 'h2 proud', xs, (t) => {
    panel(t, T, -0.79, 0.79, 7.66, 10.42, 0, 0.17, 0.09); t.detail(0.2, () => wedges(t, T, 0.4, 10.3, 0.5, 0.14)); ledge(t, T, 0.98, 7.66, 0.24); t.detail(0.2, () => { for (const s of [-1, 1]) t.box(T, s * 0.72 - 0.11, s * 0.72 + 0.11, 7.2, 7.5, 0, 0.18); });
    panel(t, T, -0.77, 0.77, 12.48, 15.0, 0, 0.16, 0.09); roofed(t, T, 0.62, 15.0, 15.74, { out: 0.42, rise: 0.46, brackets: 0.8 }); carve(t, T, 0, 15.26, 0.5, 0.24, 0.07, false); t.detail(0.1, () => { for (let k = 0; k < 6; k++) orb(t, T, [-0.5 + k * 0.2, 12.03, 0.06], [0.07, 0.19, 0.07], 6, 3); }); t.box(T, -0.9, 0.9, 12.24, 12.44, 0, 0.16);
    panel(t, T, -0.75, 0.75, 16.8, 18.92, 0, 0.16, 0.09); ledge(t, T, 0.92, 16.8, 0.22); t.detail(0.2, () => { for (const s of [-1, 1]) t.box(T, s * 0.7 - 0.1, s * 0.7 + 0.1, 16.38, 16.64, 0, 0.16); }); t.run([[-0.98, 0], [0.98, 0]], [[0, 19.2], [0.16, 19.23], [0.28, 19.32], [0.28, 19.4], [0, 19.44]], T); upper(t); carve(t, T, 0, 23.22, 0.95, 0.34, 0.04);
  }, z);
};
/** giant pilaster on its foot, its part of the entablature over it, a strip in the attic */
const pier = (q: Part, xs: number[], z: number): void => { for (const x of xs) { pil(q, T, x, 0.62, 12.6, 19.72, 0.2, z, { flutes: 5, cap: 0.82 }); } dress(q, 'h2 pier', xs, (t) => { t.box(T, -0.4, 0.4, 11.74, 12.62, 0, 0.27); t.box(T, -0.34, 0.34, 19.72, 20.12, 0, 0.27); t.run([[-0.4, 0], [-0.4, 0.2], [0.4, 0.2], [0.4, 0]], [[0, 20.02], [0.12, 20.1], [0.3, 20.34], [0.3, 20.44], [0, 20.5]], T); t.box(T, -0.42, 0.42, 20.6, 23.0, 0, 0.1); t.box(T, -0.48, 0.48, 23.0, 23.14, 0, 0.16); }, z); };

/** window of the health centre: lattice above, white board, picture behind glass */
const health = (q: Part, x: number, w: number, arch: boolean, name: string, foot: string): void => {
  const top = arch ? 4.9 : 4.96, z = -0.18, a = x - w / 2, b = x + w / 2; q.pane({ x, w, lo: 3.8, hi: top, arch }, z, 'sash#d9d8d2', 2, 0, 0.07, '#33424a'); q.box('#d8dcdb', a, b, 3.12, 3.8, z, z + 0.08); letters(q, 'metal#3f8d86', 'HEALTH', x, 3.35, 0.24, z + 0.085, w * 0.55, 0.004, true); q.detail(0.08, () => leaf(q, 'metal#3f8d86', [x - 0.16, 3.56], [x + 0.18, 3.6], 0.12, z + 0.08, 0.02, 0.08, true));
  q.box('#cfd6d9', a, b, 2.86, 3.1, z, z + 0.07); letters(q, '#5b6a72', name, x, 2.98, 0.17, z + 0.075, w * 0.8, 0.003, true); q.shop('pharmacy', a, b, 0.72, 2.86, z, { frame: 'sash#c9ccca', unit: [a, b] }); q.box(foot, a, b, 0.4, 0.72, z, z + 0.05);
  q.detail(0.03, () => { for (let k = -4; k < 5; k++) for (const s of [-1, 1]) { const c = x + k * 0.26, y0 = 3.84, y1 = 4.62, u = c - s * 0.26, v = c + s * 0.26; if (Math.min(u, v) > a && Math.max(u, v) < b) tube(q, 'iron#c9c9c4', [u, y0, z + 0.1], [v, y1, z + 0.1], 0.012, 0.012, 3); } });
};
const hole = (d: Door, x: number): Hole => {
  const round = { x, w: 1.64, lo: 0.4, hi: 4.9, arch: true, ring: 0.05, out: 0.04, wedge: 0.52, half: 1.32, m: 'sash#232323' } as const, square = { x, w: 1.74, lo: 0.4, hi: 4.96, ring: 0.06, out: 0.04, m: 'sash#4a342b' } as const;
  if (d === 'health') return { ...square, as: 'none', open: true }; if (d === 'healthArch') return { ...round, as: 'none', open: true };
  if (d === 'arch') return { ...round, as: 'shop', kind: 'fashion' }; if (d === 'archDoor') return { ...round, lo: 0.02, as: 'glazed', kind: 'fashion' };
  if (d === 'wood') return { ...round, lo: 0, as: 'door', m: 'sash#4a3128' }; if (d === 'gate') return { x, w: 2.3, lo: 0, hi: 5.3, arch: true, as: 'way', ring: 0.16, out: 0.1, wedge: 0.4, half: 1.5 };
  if (d === 'shut') return { ...round, lo: 0, as: 'door', m: 'sash#a89c86' }; return { ...square, w: 1.5, as: 'shop', kind: 'art' };
};
const part = (P: Part24) => {
  const all = [...P.plain, ...P.proud].sort((a, b) => a - b), [f, t, d] = P.out ?? [0, 0, 0], zOf = (x: number): number => (P.out && x > f && x < t ? d : 0);
  const cuts = P.out ? [...(f > 0.05 ? [[0, f, 0]] : []), [f, t, d], ...(t < P.length - 0.05 ? [[t, P.length, 0]] : [])] : [[0, P.length, 0]];
  const run = cuts.map(([a, b, z]): Stretch => ({ a, b, z, top: 6.7, wall: H2.wall, rough: H2.rough, trim: T, course: 0.5, len: 1.4, deep: 0.1, foot: [1.02, 0.12, H2.foot], holes: all.flatMap((x, i) => (x > a && x < b ? [hole(P.low[i], x)] : [])) }));
  return base(run, (q) => {
    plain(q, P.plain, 0); for (const x of P.proud) proud(q, [x], zOf(x)); for (const x of P.piers) pier(q, [x], zOf(x));
    for (const [i, x] of all.entries()) { const k = P.low[i], g = new Part(); if (k === 'health' || k === 'healthArch') health(g, 0, k === 'health' ? 1.74 : 1.64, k === 'healthArch', ['Arbeitsmedizin', 'Arbeitspsychologie', 'Vorsorgezentrum', 'Betriebsarzt'][i % 4], ['#8c3a3f', '#c08a3c', '#4a82a8', '#8c3a3f'][i % 4]); if (k === 'health' || k === 'tall') wedges(g, T, 0.3, 5.0, 0.5, 0.2); if (k === 'tall') { g.box('sash#4a342b', -0.75, 0.75, 3.1, 3.5, -0.2, -0.08); } q.add(g, x, 0, zOf(x)); }
    if (P.walk) { const [a, b] = P.walk, z = zOf((a + b) / 2), D = 1.12, y = 6.5; const g = new Part(); g.run([[a, 0], [a, D - 0.12], [b, D - 0.12], [b, 0]], [[0, y], [0.05, y + 0.05], [0.06, y + 0.16], [0.14, y + 0.2], [0.14, y + 0.34], [0, y + 0.36]], T); g.volume([[a, 0], [a, D - 0.1], [b, D - 0.1], [b, 0]], y, y + 0.35, T, null); g.quad(T, [a, y, 0], [b, y, 0], [b, y, D - 0.1], [a, y, D - 0.1], 0.6); g.balustrade(T, a + 0.1, b - 0.1, y + 0.36, 0.85, D - 0.22, 0.26, 0.2); const n = Math.max(1, Math.round((b - a) / 2.9)); for (let i = 0; i <= n; i++) { const x = a + 0.3 + (i * (b - a - 0.6)) / n; scroll(g, T, x, y - 1.0, y, 0, 0.92, 0.36); g.box(T, x - 0.19, x + 0.19, y + 0.36, y + 1.24, D - 0.42, D - 0.02); } q.add(g, 0, 0, z); }
    P.more?.(q);
  });
};

/** gable over the corner: abbey arms between two bearded men with crossed arms, 1873 */
const gable = (q: Part, C: number, y: number): void => {
  const t = new Part(), m: Mat = H2.stone, pt = (o: Pt2[], s: number): Pt2[] => (s > 0 ? o : o.map(([a, b]): Pt2 => [-a, b]).reverse());
  t.box(m, -2.7, 2.7, 0, 1.0, -0.9, 0.05, true); t.box('metal#8a99a3', -2.78, 2.78, 1.0, 1.08, -0.95, 0.12, true); for (const s of [-1, 1]) { t.box(m, s * 1.28 - 0.32, s * 1.28 + 0.32, 0, 1.02, 0, 0.42); t.box('metal#8a99a3', s * 1.28 - 0.36, s * 1.28 + 0.36, 1.02, 1.1, 0, 0.46); panel(t, m, s * 1.28 - 0.24, s * 1.28 + 0.24, 0.2, 0.85, 0.42, 0.05, 0.03); } panel(t, m, -0.85, 0.85, 0.3, 0.75, 0.05, 0.06, 0.04);
  t.box(m, -1.65, 1.65, 1.08, 3.95, -0.7, -0.05, true); t.arc(m, 0, 2.9, 0.92, 1.1, -0.05, 0.1, 0, Math.PI, 14); for (const s of [-1, 1]) t.box(m, s * 1.01 - 0.09, s * 1.01 + 0.09, 1.7, 2.9, -0.05, 0.1); t.box('#cdb27a', -0.62, 0.62, 1.25, 1.62, -0.05, 0.02); letters(t, '#5d4520', 'MDCCCLXXIII', 0, 1.44, 0.2, 0.025, 1.05, 0.01, true);
  // the arms with two mitres
  orb(t, m, [0, 2.55, 0.02], [0.42, 0.55, 0.12], 10, 6); t.detail(0.12, () => { for (const s of [-1, 1]) { leaf(t, m, [s * 0.4, 2.0], [s * 0.62, 2.75], 0.26, 0.02, 0.1, s * 0.14, true); leaf(t, m, [s * 0.35, 3.0], [s * 0.72, 3.3], 0.22, 0.02, 0.1, s * 0.1, true); t.prism(m, pt([[0.08, 3.18], [0.42, 3.18], [0.46, 3.4], [0.25, 3.66], [0.04, 3.4]], s), 0, 0.12); volute(t, m, s * 0.5, 1.88, 0.02, 0.14, s === 1 ? 1 : -1, 0.08); } });
  for (const s of [-1, 1]) {
    // man: legs, cloth, chest, arms crossed, bearded head, block on it
    const L = (a: [number, number, number], b: [number, number, number], r: number, e: number): void => tube(t, m, [s * 1.28 + a[0] * s, a[1], a[2] + 0.2], [s * 1.28 + b[0] * s, b[1], b[2] + 0.2], r, e, 7), B = (c: [number, number, number], r: [number, number, number]): void => orb(t, m, [s * 1.28 + c[0] * s, c[1], c[2] + 0.2], r, 8, 5);
    L([-0.1, 1.1, 0], [-0.1, 1.6, 0.03], 0.075, 0.09); L([-0.1, 1.6, 0.03], [-0.08, 2.05, 0], 0.1, 0.14); L([0.12, 1.1, 0.08], [0.13, 1.6, 0.12], 0.07, 0.09); L([0.13, 1.6, 0.12], [0.08, 2.05, 0], 0.1, 0.14); L([-0.06, 2.08, 0.03], [0.1, 1.5, 0.14], 0.17, 0.08); B([0, 2.12, 0], [0.22, 0.15, 0.16]); B([0, 2.45, 0.01], [0.25, 0.34, 0.17]); L([-0.26, 2.62, 0], [-0.2, 2.36, 0.16], 0.085, 0.07); L([0.26, 2.62, 0], [0.2, 2.36, 0.16], 0.085, 0.07); L([-0.24, 2.38, 0.14], [0.16, 2.46, 0.2], 0.07, 0.055); L([0.24, 2.4, 0.14], [-0.16, 2.44, 0.21], 0.07, 0.055); B([0, 2.92, 0.04], [0.13, 0.17, 0.14]); B([0, 2.79, 0.1], [0.1, 0.13, 0.09]); t.box(m, s * 1.28 - 0.18, s * 1.28 + 0.18, 3.07, 3.16, 0.04, 0.4);
    t.box(m, s * 1.28 - 0.26, s * 1.28 + 0.26, 3.16, 3.8, -0.05, 0.34); t.box(m, s * 1.28 - 0.36, s * 1.28 + 0.36, 3.8, 3.95, -0.05, 0.46);
    // great scroll that leans against the side
    t.prism(m, pt([[1.65, 1.08], [2.5, 1.08], [2.55, 1.5], [2.35, 1.95], [2.05, 2.15], [1.9, 2.5], [1.85, 3.0], [1.95, 3.3], [1.65, 3.5]], s), -0.55, -0.12); volute(t, m, s * 2.2, 1.55, -0.12, 0.46, s === 1 ? 1 : -1, 0.14); volute(t, m, s * 1.82, 3.25, -0.12, 0.2, s === 1 ? 1 : -1, 0.1);
    t.prism(m, pt([[2.0, 3.95], [2.0, 4.13], [0, 4.85], [0, 4.67]], s), -0.75, 0.62); t.prism('metal#8a99a3', pt([[2.04, 4.13], [2.04, 4.19], [0, 4.93], [0, 4.85]], s), -0.8, 0.68);
  }
  t.prism(m, [[-1.9, 3.95], [1.9, 3.95], [0, 4.7]], -0.7, 0.05); t.prism(m, [[-0.13, 3.75], [0.13, 3.75], [0.22, 4.3], [-0.22, 4.3]], 0, 0.3); q.add(t, C, y, -0.15);
};

const six = [0, 1, 2, 3, 4, 5].map((i) => 1.3 + i * FLAT), seven = axes(24.63, 7, 2.3);
/** black board with the name of the shop across a round window */
const forever = (q: Part, xs: number[]): void => { for (const x of xs) { q.box('sash#1d1d1e', x - 0.8, x + 0.8, 2.86, 3.14, -0.17, -0.08); letters(q, '#d9d8d4', 'MAKE UP FOR EVER', x, 3.0, 0.17, -0.078, 1.45, 0.003); } for (const x of [xs[0], xs[2]]) { q.box('#d5d4cf', x - 0.27, x + 0.27, 3.5, 4.04, -0.17, -0.14); q.detail(0.06, () => q.arc('#1d1d1e', x, 3.77, 0.1, 0.19, -0.14, -0.13, 0, Math.PI * 2, 12)); } };
/** rough blocks from the first ledge to the eaves at the ends of a part without pilasters */
const edges = (q: Part, L: number): void => { for (const [a, b] of [[0.02, 0.62], [L - 0.62, L - 0.02]]) for (let y = 11.85; y < 23.2; y += 0.48) if (y < 19.7 || y > 20.5) q.box(H2.rough, a, b, y, y + 0.42, 0, 0.1); };
const ten = Array.from({ length: 10 }, (_, i) => 1.32 + i * 2.727), eleven = Array.from({ length: 11 }, (_, i) => 1.39 + i * 2.6);
export const PARTS: Record<string, Part24> = {
  Far: { edges: [15], length: 27.18, plain: ten, proud: [], piers: [], low: ['arch', 'archDoor', 'arch', 'arch', 'arch', 'archDoor', 'arch', 'arch', 'shut', 'shut'] },
  RockEnd: { edges: [0], length: 5.06, plain: [1.2, 3.86], proud: [], piers: [], low: ['wood', 'wood'] },
  RockMid: { edges: [2], length: 15.71, plain: [], proud: axes(15.71, 6, 1.35), piers: [], low: ['tall', 'tall', 'tall', 'tall', 'tall', 'tall'], more: (q) => edges(q, 15.71) },
  RockLong: { edges: [4], length: 28.78, plain: eleven, proud: [], piers: [], low: ['wood', 'wood', 'wood', 'wood', 'shut', 'shut', 'shut', 'shut', 'shut', 'shut', 'shut'] },
  RockBay: { edges: [5], length: 11.37, plain: [1.55], proud: [5.71, 9.34], piers: [4.02, 6.97, 7.87, 10.87], low: ['shut', 'tall', 'health'], walk: [7.42, 11.67] },
  Corner: { edges: [6], length: 5.56, plain: [], proud: [2.78], piers: [0.72, 4.84], low: ['health'], walk: [-0.3, 5.86], more: (q) => gable(q, 2.78, 25.05) },
  Bay: { edges: [7], length: 8.07, plain: [], proud: [2.03, 5.66], piers: [0.5, 3.5, 4.4, 7.35], low: ['health', 'health'], walk: [-0.3, 3.95] },
  Plain: { edges: [9], length: 16.4, plain: six, proud: [], piers: [], low: ['healthArch', 'healthArch', 'arch', 'archDoor', 'arch', 'wood'], more: (q) => forever(q, six.slice(2, 5)) },
  Middle: { edges: [11, 12, 13], length: 24.63, plain: [], proud: seven, piers: [0.9, ...seven.slice(1).map((x, i) => (x + seven[i]) / 2), 23.73], low: ['tall', 'tall', 'tall', 'gate', 'tall', 'tall', 'tall'], more: (q) => { q.box('#cfd6d6', seven[3] - 1.6, seven[3] - 0.3, 2.95, 3.75, 0.75, 0.79, true); letters(q, 'metal#3f8d86', 'HEALTH', seven[3] - 0.95, 3.52, 0.17, 0.792, 0.7, 0.003, true); for (const [i, s] of ['Vorsorge- und', 'Gesundheitszentrum'].entries()) letters(q, '#4d5a60', s, seven[3] - 0.95, 3.28 - i * 0.17, 0.12, 0.792, 1.15, 0.003, true); for (const e of [-1.5, -0.4]) q.limb('iron#2a2a2a', [seven[3] + e, 3.72, 0], [seven[3] + e, 3.72, 0.77], 0.015, 0.015, 4); } },
};
/** the short walls between the parts */
export const STEPS: Record<string, [number, number]> = { StepA: [8, 0.37], StepB: [10, 0.47], StepC: [14, 0.47], StepD: [1, 0.36], StepE: [3, 0.36] };
export const block: Pieces = { ...Object.fromEntries(Object.entries(PARTS).map(([k, p]) => [`helferstorferBlock${k}`, part(p)])), ...Object.fromEntries(Object.entries(STEPS).map(([k, [, l]]) => [`helferstorferBlock${k}`, base([{ a: 0, b: l, top: 6.7, wall: H2.wall, trim: T, course: 0, foot: [1.02, 0.12, H2.foot], holes: [] }])])) };
